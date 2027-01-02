// CÓPIA de shared/ranque.js (o Cloudflare Pages não publica a pasta shared/). Não edite aqui: edite o original e rode tools/copiar_shared.sh
// "Cérebro" da RANQUEADA do Mini War: só contas, sem rede, sem tela, sem banco. As regras estão em
// docs/ranqueada/pesquisa_e_projeto.md, seção 6 (os números ficam na tabela CFG logo abaixo e podem ser ajustados).
//
// Quem usa:
//  - o servidor de partidas (server/) e a Edge Function supabase/functions/relatar-partida: calculam o resultado OFICIAL;
//  - o navegador (cópia js/shared_ranque.js, feita por tools/copiar_shared.sh) só para MOSTRAR: ícone, nome do elo, barra,
//    previsão. O navegador nunca calcula nem envia resultado.
//
// Termos: r/rd/sigma = nota escondida (Glicko-2) por fila; PR = pontos visíveis (100 por divisão); idx = degrau 0..21
// (0 = Bronze I ... 20 = Lenda III, 21 = Ápice); elo = 0..7 (Bronze..Ápice).
(function (root, factory) {
  const M = factory();
  if (typeof module === 'object' && module.exports) module.exports = M;
  if (root) root.MW_RANQUE = M;   // navegador (window) e Deno (Edge Function) leem daqui
})(typeof globalThis !== 'undefined' ? globalThis : typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const CFG = {
    versaoRegras: 1,
    // Glicko-2
    R0: 1500, RD0: 350, RD_MIN: 50, SIG0: 0.06, TAU: 0.5, ESCALA: 173.7178, EPS: 0.000001,
    novaR: 1400, novaRD: 300, casualMinPartidas: 20, casualRDMin: 200,
    // PR
    C: 0.05, prAlvoMax: 2600,
    //          Bronze    Prata     Ouro      Platina   Cristal   Mestre    Lenda     Ápice   ([vitória, derrota])
    base: [[25, 12], [24, 14], [22, 17], [20, 19], [20, 20], [19, 21], [18, 22], [16, 22]],
    ganhoMin: 8, ganhoMax: 40, perdaMin: 5, perdaMax: 40, empateMax: 5,
    bonusAteIdx: 14,               // bônus de desempenho só até Cristal III
    // posicionamento
    posPrimeira: 5, posSeguintes: 3, posTeto: 1100, posPisoElosAbaixo: 2, posPisoRMin: 1500,
    // proteção
    imunidade: 3, escudos: 2, quedaPara: 70,
    // temporada e decaimento
    temporadaSemanas: 8, temporada0Semanas: 4, reinicioFator: 0.8, reinicioRDMin: 130,
    decaiIdxMin: 15, decaiDias: 14, decaiPorDia: 25, decaiPiso: 1500, apiceSomeDias: 7,
    // abandono, recusa, honra
    abandonoExtra: 15, abandonoMin: [10, 30, 120, 1440], abandonoHonra: [10, 10, 15, 20],
    recusaMin: [2, 5, 15], recusaHonra: 2,
    honraIni: 100, honraPartida: 1, honraGrupo: 70, honraRanqueada: 50, nivelMin: 10,
    colegaAbandonoFator: 0.5,
    // grupo
    grupoTam: { bomba: [1, 2, 3, 5], batalha: [1, 2, 4], duelo1: [1], duelo3: [1] },
    grupoDifBaixo: 6, grupoDifAlto: 3, grupoAltoIdx: 12, grupoSoloDuplaIdx: 18, grupo5DifFator: 0.75,
    grupoBonusMembro: 15,
    // matchmaking
    tickS: 2, aceitarS: 15, casualDepoisS: 180,
    janelaIni: 75, janelaPorS: 10, janelaMax: 350, janelaAmplaS: 90, janelaAmplaMax: 500,
    chance: [0.35, 0.65], chanceLargaS: 120, chanceLarga: [0.30, 0.70],
    // formatos por fila: [segundos na fila, jogadores por lado]. Plante a Bomba é SEMPRE 5x5 e a Batalha SEMPRE 4x4 (nunca menos).
    formatos: { bomba: [[0, 5]], batalha: [[0, 4]] },
    tctMax: 6, tctMin: 4, tctMinS: 60,
    // horário de ranqueada (hora de Brasília, UTC-3). Duelo fica aberto o dia todo.
    horario: { fuso: -3, util: [19, 23], fimSemana: [14, 23], sempre: ['duelo1', 'duelo3'] },
    // anti-abuso
    mesmoAdvMeio: 4, mesmoAdvZero: 6, x1RevisaoS: 60,
    smurfRazao: 1.6, smurfVitorias: 0.8, smurfRDMin: 150, smurfAte: 20, smurfOlha: 10,
    // mínimos para a partida valer
    minimo: { duelo1: 60, duelo3: 60, batalha: 4 /* rodadas */, bomba: 5 /* rodadas */ },
    anulaAntesS: 120,
  };

  // Filas v2 (cada uma com o seu elo): Plante a Bomba (1ª pessoa, 5x5), Duelo 1ª pessoa e Duelo 3ª pessoa (X1 e Todos contra todos
  // dividem o elo de cada Duelo) e Batalha (estilo "Contra Squad": 3ª pessoa, 4x4, rodadas curtas). O "equipe" antigo virou casual.
  const FILAS = ['bomba', 'duelo1', 'duelo3', 'batalha'];
  /** é uma fila de Duelo (X1 / Todos contra todos)? */
  const ehDuelo = f => f === 'duelo1' || f === 'duelo3';
  /** filas por rodadas (o mínimo para valer é em rodadas, não em segundos) */
  const porRodadas = f => f === 'bomba' || f === 'batalha';
  const ELOS = [
    { id: 'bronze', nome: 'Bronze', cor: '#b0703c' },
    { id: 'prata', nome: 'Prata', cor: '#c8d0d8' },
    { id: 'ouro', nome: 'Ouro', cor: '#f2c230' },
    { id: 'platina', nome: 'Platina', cor: '#3fd1c1' },
    { id: 'cristal', nome: 'Cristal', cor: '#4aa3ff' },
    { id: 'mestre', nome: 'Mestre', cor: '#a25cff' },
    { id: 'lenda', nome: 'Lenda', cor: '#ff4d4d' },
    { id: 'apice', nome: 'Ápice', cor: '#ffd36b' },
  ];
  const ROM = ['I', 'II', 'III'];
  const APICE = 21;

  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const num = (x, d) => (typeof x === 'number' && Number.isFinite(x) ? x : d);

  // ======================================================================================
  // Glicko-2
  // ======================================================================================
  const g = phi => 1 / Math.sqrt(1 + 3 * phi * phi / (Math.PI * Math.PI));
  const E = (mu, muj, phij) => 1 / (1 + Math.exp(-g(phij) * (mu - muj)));

  /** nota padrão de quem nunca jogou a fila. casual = {r, rd, partidas} da casual online (opcional) */
  function notaNova(casual) {
    if (casual && num(casual.partidas, 0) >= CFG.casualMinPartidas && Number.isFinite(casual.r))
      return { r: casual.r, rd: Math.max(num(casual.rd, CFG.RD0), CFG.casualRDMin), sigma: CFG.SIG0 };
    return { r: CFG.novaR, rd: CFG.novaRD, sigma: CFG.SIG0 };
  }

  /**
   * Um período (uma partida) de Glicko-2.
   * @param {{r:number,rd:number,sigma?:number}} jog
   * @param {{r:number,rd:number,s:number,w?:number}[]} ops  oponentes com o resultado s (1 vitória, .5 empate, 0 derrota) e peso w
   * @param {{muE?:number, tau?:number, rdMin?:number}} [opt]  muE = μ usado no E (times: média do próprio time)
   */
  function glicko2(jog, ops, opt = {}) {
    const S = CFG.ESCALA, tau = opt.tau ?? CFG.TAU;
    const sigma = num(jog.sigma, CFG.SIG0);
    const mu = (jog.r - 1500) / S, phi = jog.rd / S;
    const muE = opt.muE ?? mu;
    if (!ops || !ops.length) return inativo(jog, 1);
    let vInv = 0, soma = 0;
    for (const o of ops) {
      const w = o.w ?? 1, muj = (o.r - 1500) / S, phij = o.rd / S, gj = g(phij), ej = E(muE, muj, phij);
      vInv += w * gj * gj * ej * (1 - ej);
      soma += w * gj * (o.s - ej);
    }
    if (vInv <= 0) return { r: jog.r, rd: jog.rd, sigma };
    const v = 1 / vInv, delta = v * soma;
    // volatilidade nova (algoritmo de Illinois)
    const a = Math.log(sigma * sigma), p2 = phi * phi, d2 = delta * delta;
    const f = x => { const ex = Math.exp(x); return ex * (d2 - p2 - v - ex) / (2 * (p2 + v + ex) ** 2) - (x - a) / (tau * tau); };
    let A = a, B;
    if (d2 > p2 + v) B = Math.log(d2 - p2 - v);
    else { let k = 1; while (f(a - k * tau) < 0 && k < 100) k++; B = a - k * tau; }
    let fA = f(A), fB = f(B), it = 0;
    while (Math.abs(B - A) > CFG.EPS && it++ < 200) {
      const C = A + (A - B) * fA / (fB - fA), fC = f(C);
      if (fC * fB <= 0) { A = B; fA = fB; } else fA = fA / 2;
      B = C; fB = fC;
    }
    const sig2 = Math.exp(A / 2);
    const phiStar = Math.sqrt(p2 + sig2 * sig2);
    const phi2 = 1 / Math.sqrt(1 / (phiStar * phiStar) + 1 / v);
    const mu2 = mu + phi2 * phi2 * soma;
    return { r: S * mu2 + 1500, rd: clamp(S * phi2, opt.rdMin ?? CFG.RD_MIN, CFG.RD0), sigma: sig2 };
  }

  /** dias sem jogar a fila: a incerteza cresce (φ = √(φ² + σ²) por dia, até RD0) */
  function inativo(jog, dias = 1) {
    const S = CFG.ESCALA, sigma = num(jog.sigma, CFG.SIG0);
    let phi = jog.rd / S;
    for (let i = 0; i < dias; i++) phi = Math.sqrt(phi * phi + sigma * sigma);
    return { r: jog.r, rd: Math.min(CFG.RD0, phi * S), sigma };
  }

  /** X1: a = jogador, b = adversário, sA = resultado de a (1/.5/0) */
  function glickoDuelo(a, b, sA, opt) {
    return [glicko2(a, [{ r: b.r, rd: b.rd, s: sA }], opt && opt[0]), glicko2(b, [{ r: a.r, rd: a.rd, s: 1 - sA }], opt && opt[1])];
  }

  /** oponente composto de um time: média das notas, RD = √(média dos RD²) */
  function composto(time) {
    const n = time.length || 1;
    return { r: time.reduce((s, p) => s + p.r, 0) / n, rd: Math.sqrt(time.reduce((s, p) => s + p.rd * p.rd, 0) / n) };
  }

  /** times (Bomba/Equipe): sA = resultado do time A. Devolve [novasA, novasB] (na mesma ordem) */
  function glickoTimes(A, B, sA, rdMinDe) {
    const S = CFG.ESCALA, opA = composto(A), opB = composto(B);
    const muA = (opA.r - 1500) / S, muB = (opB.r - 1500) / S;
    const upd = (p, op, muE, s) => glicko2(p, [{ r: op.r, rd: op.rd, s }], { muE, rdMin: rdMinDe ? rdMinDe(p) : undefined });
    return [A.map(p => upd(p, opB, muA, sA)), B.map(p => upd(p, opA, muB, 1 - sA))];
  }

  /** colocação média (1 = melhor) a partir dos pontos; empate de pontos = mesma colocação média */
  function colocacoes(pontos) {
    return pontos.map(x => { let acima = 0, iguais = 0; for (const y of pontos) { if (y > x) acima++; else if (y === x) iguais++; } return acima + (iguais + 1) / 2; });
  }

  /** Todos contra todos: cada um contra os outros N−1, peso min(1, 1,5/(N−1)). jogs[i].pontos = abates/placar */
  function glickoTcT(jogs, rdMinDe) {
    const N = jogs.length, w = Math.min(1, 1.5 / Math.max(1, N - 1));
    return jogs.map((p, i) => glicko2(p, jogs.filter((_, j) => j !== i).map(q => ({ r: q.r, rd: q.rd, w, s: p.pontos > q.pontos ? 1 : p.pontos === q.pontos ? 0.5 : 0 })), { rdMin: rdMinDe ? rdMinDe(p) : undefined }));
  }

  /** metade do efeito (colegas de quem abandonou): μ' = μ + f·(μ' − μ) */
  function efeitoParcial(antes, depois, f) { return { r: antes.r + f * (depois.r - antes.r), rd: depois.rd, sigma: depois.sigma }; }

  /** anti-smurf: nas 10 primeiras partidas, razão de impacto média ≥ 1,6 ou 80%+ de vitórias → RD não baixa de 150 até a 20ª */
  function rdMinSmurf(h) {
    if (!h) return CFG.RD_MIN;
    const n = num(h.partidas, 0); if (n >= CFG.smurfAte) return CFG.RD_MIN;
    const n10 = Math.min(n, CFG.smurfOlha); if (n10 < 3) return CFG.RD_MIN;
    if (num(h.razaoMedia10, 0) >= CFG.smurfRazao || num(h.vitorias10, 0) / n10 >= CFG.smurfVitorias) return CFG.smurfRDMin;
    return CFG.RD_MIN;
  }

  // ======================================================================================
  // Elos e divisões
  // ======================================================================================
  const divisao = pr => clamp(Math.floor(Math.max(0, num(pr, 0)) / 100), 0, APICE);
  const eloDe = idx => Math.floor(clamp(idx, 0, APICE) / 3);
  const subDe = idx => (idx >= APICE ? 0 : (idx % 3) + 1);
  const inicioDiv = idx => clamp(idx, 0, APICE) * 100;
  /** tudo que a tela precisa para mostrar um PR */
  function info(pr) {
    pr = Math.max(0, Math.round(num(pr, 0)));
    const idx = divisao(pr), e = eloDe(idx), el = ELOS[e], apice = idx === APICE;
    return {
      pr, idx, elo: e, id: el.id, eloNome: el.nome, cor: el.cor, sub: subDe(idx), apice,
      nome: apice ? el.nome : el.nome + ' ' + ROM[idx % 3],
      naDiv: apice ? pr - 2100 : pr - idx * 100,               // PR dentro da divisão (barra 0–100)
      barra: apice ? 1 : (pr - idx * 100) / 100,
    };
  }
  const nomeDivisao = pr => info(pr).nome;

  // ======================================================================================
  // PR (pontos visíveis)
  // ======================================================================================
  const rExibe = (r, rd) => r - Math.max(0, rd - 80);
  const prAlvo = (r, rd) => clamp(1.4 * (rExibe(r, rd) - 1000), 0, CFG.prAlvoMax);

  /** bônus de desempenho a partir da razão (impacto / média) */
  function bonusDeRazao(razao) { return razao >= 2 ? 5 : razao >= 1.5 ? 4 : razao >= 1.2 ? 2 : 0; }
  /** nota de impacto (só o servidor calcula, com os números da simulação dele) */
  function impacto(st, fila) {
    st = st || {};
    const k = num(st.abates, 0), as = num(st.assistencias, 0), dano = num(st.dano, 0);
    if (fila === 'bomba') return k + 0.5 * as + 0.01 * dano + num(st.plantou, 0) + 1.5 * num(st.desarmou, 0) + 0.5 * num(st.abriu, 0);
    return k + 0.5 * as + 0.01 * dano - 0.3 * num(st.mortes, 0);
  }
  /** razões de impacto de todos os jogadores da partida (média dos 2 times) */
  function razoes(impactos) {
    const m = impactos.reduce((s, x) => s + x, 0) / (impactos.length || 1);
    return impactos.map(x => (m <= 0 ? 1 : x / m));
  }

  /**
   * Quanto o PR muda (número inteiro, sem proteção). resultado: 'v' vitória, 'd' derrota, 'e' empate.
   * Todos contra todos: passe colocacao (1 = melhor, pode ser .5) e N.
   * @param {{pr:number, r:number, rd:number, resultado?:string, bonus?:number, colocacao?:number, N?:number}} o
   */
  function deltaPR(o) {
    const idx = divisao(o.pr), b = CFG.base[eloDe(idx)];
    const dif = prAlvo(o.r, o.rd) - o.pr, bonus = clamp(num(o.bonus, 0), 0, 5);
    const ganho = bb => clamp(Math.round(b[0] + CFG.C * dif + bb), CFG.ganhoMin, CFG.ganhoMax);
    const perda = bb => clamp(Math.round(b[1] - CFG.C * dif - bb), CFG.perdaMin, CFG.perdaMax);
    if (o.N && o.colocacao) {
      const N = o.N, fr = N > 1 ? (N + 1 - 2 * o.colocacao) / (N - 1) : 0;
      return (fr > 0 ? Math.round(fr * ganho(0)) : fr < 0 ? Math.round(fr * perda(0)) : 0) || 0;
    }
    if (o.resultado === 'v') return ganho(bonus);
    if (o.resultado === 'd') return -perda(bonus);
    return clamp(Math.round(CFG.C * dif), -CFG.empateMax, CFG.empateMax) || 0;
  }

  // ======================================================================================
  // Estado do ranque numa fila/temporada e proteção
  // ======================================================================================
  function ranqueNovo(seguinte) {
    return { pr: 0, prMax: 0, posRest: seguinte ? CFG.posSeguintes : CFG.posPrimeira, escudos: 0, imunidade: 0, partidas: 0, vitorias: 0, derrotas: 0, empates: 0 };
  }

  /** PR ao terminar o posicionamento: teto Platina III, começa na divisão + 50. eloMaxAnt = maior elo da temporada anterior */
  function prPosicionamento(alvo, eloMaxAnt, r) {
    let pr = clamp(alvo, 0, CFG.posTeto);
    if (eloMaxAnt != null && eloMaxAnt >= CFG.posPisoElosAbaixo && num(r, 0) >= CFG.posPisoRMin)
      pr = Math.max(pr, (eloMaxAnt - CFG.posPisoElosAbaixo) * 300);
    return Math.floor(pr / 100) * 100 + 50;
  }

  /**
   * Aplica um ΔPR ao estado com imunidade de promoção, escudos e queda para 70.
   * @returns {{estado:any, eventos:string[]}} eventos: subiu, caiu, subiuElo, caiuElo, escudo, imune, apice
   */
  function aplicarPR(est, delta) {
    const s = { ...est }, ev = [];
    const antes = divisao(s.pr);
    const imuneAgora = s.imunidade > 0;
    if (s.imunidade > 0) s.imunidade--;
    let novo = s.pr + delta;
    const ini = inicioDiv(antes);
    if (delta < 0 && novo < ini) {
      if (antes === 0) novo = Math.max(0, novo);
      else if (imuneAgora) { novo = ini; ev.push('imune'); }
      else if (s.escudos > 0 && antes % 3 === 0 && antes < APICE) { s.escudos--; novo = ini; ev.push('escudo'); }
      else { novo = (antes - 1) * 100 + CFG.quedaPara; s.escudos = 0; }
    }
    novo = Math.max(0, Math.round(novo));
    const depois = divisao(novo);
    if (depois > antes) {
      ev.push('subiu'); s.imunidade = depois === APICE ? 0 : CFG.imunidade;
      s.escudos = depois % 3 === 0 && depois < APICE ? CFG.escudos : 0;
      if (eloDe(depois) > eloDe(antes)) ev.push('subiuElo');
      if (depois === APICE) ev.push('apice');
    } else if (depois < antes) {
      ev.push('caiu'); s.imunidade = 0;
      if (eloDe(depois) < eloDe(antes)) ev.push('caiuElo');
    }
    s.pr = novo; s.prMax = Math.max(num(s.prMax, 0), novo);
    return { estado: s, eventos: ev };
  }

  // ======================================================================================
  // Temporada e decaimento
  // ======================================================================================
  function reinicioTemporada(mmr) { return { r: 1500 + CFG.reinicioFator * (mmr.r - 1500), rd: Math.max(mmr.rd, CFG.reinicioRDMin), sigma: num(mmr.sigma, CFG.SIG0) }; }
  /** PR depois de ficar 'dias' sem jogar (só Mestre+ perde, até Mestre I) */
  function decaimento(pr, dias) {
    if (divisao(pr) < CFG.decaiIdxMin || dias <= CFG.decaiDias) return pr;
    return Math.max(CFG.decaiPiso, pr - CFG.decaiPorDia * Math.floor(dias - CFG.decaiDias));
  }
  const apiceNoPlacar = dias => dias < CFG.apiceSomeDias;
  /** prêmios pelo MAIOR elo da temporada (5 vitórias liberam o básico) */
  const PREMIOS = [
    { elo: -1, texto: 'Emblema da temporada + 500 ouro', vitorias: 5 },
    { elo: 1, texto: 'Borda de perfil prata' },
    { elo: 2, texto: 'Skin de arma da temporada (dourada) + chaveiro' },
    { elo: 3, texto: 'Anúncio de abate da temporada' },
    { elo: 4, texto: 'Efeito de finalização da temporada' },
    { elo: 5, texto: 'Título "Mestre da Temporada"' },
    { elo: 6, texto: 'Asas "Lenda" (exclusivas)' },
    { elo: 7, texto: 'Asas "Ápice" animadas + Hall da Fama' },
  ];
  function premiosDe(prMax, vitorias) { const e = eloDe(divisao(prMax)); return PREMIOS.filter(p => (p.elo < 0 ? num(vitorias, 0) >= p.vitorias : e >= p.elo)); }

  // ======================================================================================
  // Abandono, recusa, honra
  // ======================================================================================
  /** n = quantos abandonos nos últimos 7 dias contando este (1 = primeiro) */
  function punicaoAbandono(n) { const i = clamp(n, 1, 4) - 1; return { pr: -CFG.abandonoExtra, minutos: CFG.abandonoMin[i], honra: -CFG.abandonoHonra[i] }; }
  /** n = quantas recusas nas últimas 24 h contando esta */
  function punicaoRecusa(n) { return { minutos: CFG.recusaMin[clamp(n, 1, 3) - 1], honra: -CFG.recusaHonra }; }
  const honraDepois = (h, mudanca) => clamp(Math.round(num(h, CFG.honraIni) + mudanca), 0, 100);
  /** pode entrar na ranqueada? perfil = {nivel, convidado, honra, punidoAte(ms)} */
  function podeRanqueada(p, agora = Date.now()) {
    if (!p || num(p.nivel, 0) < CFG.nivelMin) return { ok: false, motivo: 'nivel' };
    if (p.convidado) return { ok: false, motivo: 'login' };
    if (num(p.honra, 100) < CFG.honraRanqueada) return { ok: false, motivo: 'honra' };
    if (p.punidoAte && p.punidoAte > agora) return { ok: false, motivo: 'punido', ate: p.punidoAte };
    return { ok: true };
  }

  // ======================================================================================
  // Grupos (party)
  // ======================================================================================
  /** membros = [{idx (divisão na fila), honra}] */
  function podeAgrupar(membros, fila) {
    const n = membros.length, tams = CFG.grupoTam[fila] || [1];
    if (!tams.includes(n)) return { ok: false, motivo: 'tamanho' };
    if (n === 1) return { ok: true, fator: 1 };
    if (membros.some(m => num(m.honra, 100) < CFG.honraGrupo)) return { ok: false, motivo: 'honra' };
    const idxs = membros.map(m => m.idx), mx = Math.max(...idxs), mn = Math.min(...idxs), dif = mx - mn;
    if (mx >= CFG.grupoSoloDuplaIdx && n > 2) return { ok: false, motivo: 'lenda' };
    if (n === 5) return { ok: true, fator: dif > CFG.grupoDifBaixo ? CFG.grupo5DifFator : 1 };
    if (dif > (mx >= CFG.grupoAltoIdx ? CFG.grupoDifAlto : CFG.grupoDifBaixo)) return { ok: false, motivo: 'diferenca' };
    return { ok: true, fator: 1 };
  }
  /** nota do grupo para o matchmaking: puxada para o mais forte + 15 por membro extra */
  function rGrupo(rs) {
    if (!rs.length) return CFG.R0;
    const m = rs.reduce((s, x) => s + x, 0) / rs.length, mx = Math.max(...rs);
    return m + 0.5 * (mx - m) + CFG.grupoBonusMembro * (rs.length - 1);
  }

  // ======================================================================================
  // Matchmaking
  // ======================================================================================
  const janela = t => (t >= CFG.janelaAmplaS ? Math.min(CFG.janelaIni + CFG.janelaPorS * t, CFG.janelaAmplaMax) : Math.min(CFG.janelaIni + CFG.janelaPorS * t, CFG.janelaMax));
  const combinam = (rA, tA, rB, tB) => Math.abs(rA - rB) <= Math.min(janela(tA), janela(tB));
  const chanceVitoria = (mediaA, mediaB) => 1 / (1 + Math.pow(10, (mediaB - mediaA) / 400));
  function equilibrada(E, t) { const [a, b] = t >= CFG.chanceLargaS ? CFG.chanceLarga : CFG.chance; return E >= a && E <= b; }
  /** jogadores por lado na fila de time depois de t segundos */
  function tamanhoTime(fila, t) { let n = 0; for (const [s, k] of CFG.formatos[fila] || []) if (t >= s) n = k; return n; }
  /** Todos contra todos: quantos precisam para começar depois de t s */
  const tctMinimo = t => (t >= CFG.tctMinS ? CFG.tctMin : CFG.tctMax);

  /**
   * Divide bilhetes (grupos ficam juntos) em dois times de 'tam' jogadores testando todas as combinações.
   * bilhetes = [{id, rs:[notas dos jogadores], aparelhos?:[hash]}]. Devolve {A:[ids], B:[ids], custo, E} ou null.
   * Dois bilhetes com o mesmo aparelho nunca ficam em lados opostos.
   */
  function dividirTimes(bilhetes, tam) {
    const n = bilhetes.length, tot = bilhetes.reduce((s, b) => s + b.rs.length, 0);
    if (tot !== 2 * tam || n > 20) return null;
    let best = null;
    const lim = 1 << (n - 1);   // o bilhete 0 fica sempre no time A (metade das combinações são espelho)
    for (let m = 0; m < lim; m++) {
      const mask = (m << 1) | 1;
      let nA = 0, sA = 0, sB = 0, mxA = -1e9, mxB = -1e9, gA = 0, gB = 0;
      for (let i = 0; i < n; i++) {
        const b = bilhetes[i], k = b.rs.length, soma = b.rs.reduce((s, x) => s + x, 0), mx = Math.max(...b.rs);
        if (mask & (1 << i)) { nA += k; sA += soma; if (mx > mxA) mxA = mx; if (k > gA) gA = k; }
        else { sB += soma; if (mx > mxB) mxB = mx; if (k > gB) gB = k; }
      }
      if (nA !== tam) continue;
      if (aparelhoOposto(bilhetes, mask)) continue;
      const custo = Math.abs(sA - sB) + 0.5 * Math.abs(mxA - mxB), desempate = Math.abs(gA - gB);
      if (!best || custo < best.custo - 1e-9 || (Math.abs(custo - best.custo) < 1e-9 && desempate < best.desempate))
        best = { mask, custo, desempate, E: chanceVitoria(sA / tam, sB / tam) };
    }
    if (!best) return null;
    const A = [], B = [];
    bilhetes.forEach((b, i) => ((best.mask & (1 << i)) ? A : B).push(b.id));
    return { A, B, custo: best.custo, E: best.E };
  }
  function aparelhoOposto(bilhetes, mask) {
    const lado = new Map();
    for (let i = 0; i < bilhetes.length; i++) for (const h of bilhetes[i].aparelhos || []) {
      if (!h) continue; const l = (mask & (1 << i)) ? 1 : 2, v = lado.get(h);
      if (v && v !== l) return true; lado.set(h, l);
    }
    return false;
  }
  /** horário da ranqueada: {aberta, proxima (ms)} para a fila no instante 'agora' (ms) */
  function horarioRanqueada(fila, agora = Date.now(), h = CFG.horario) {
    if (h.sempre.includes(fila)) return { aberta: true, proxima: null };
    const loc = new Date(agora + h.fuso * 3600e3);        // "relógio" de Brasília lido com getUTC*
    const faixa = d => (d === 0 || d === 6 ? h.fimSemana : h.util);
    const [a, b] = faixa(loc.getUTCDay()), hr = loc.getUTCHours() + loc.getUTCMinutes() / 60;
    if (hr >= a && hr < b) return { aberta: true, proxima: null, fecha: b };
    for (let k = 0; k < 8; k++) {
      const d = new Date(Date.UTC(loc.getUTCFullYear(), loc.getUTCMonth(), loc.getUTCDate() + k));
      const [a2] = faixa(d.getUTCDay()), ini = d.getTime() + a2 * 3600e3 - h.fuso * 3600e3;
      if (ini > agora) return { aberta: false, proxima: ini, abre: a2 };
    }
    return { aberta: false, proxima: null };
  }

  // ======================================================================================
  // Anti-abuso
  // ======================================================================================
  /** n = esta é a n-ésima partida contra o mesmo adversário nas últimas 24 h */
  function fatorMesmoAdversario(n) { if (n >= CFG.mesmoAdvZero) return { pr: 0, mmr: false }; if (n >= CFG.mesmoAdvMeio) return { pr: 0.5, mmr: true }; return { pr: 1, mmr: true }; }
  const x1ParaRevisao = (duracaoS, danoA, danoB) => duracaoS < CFG.x1RevisaoS && (danoA === 0 || danoB === 0);

  // ======================================================================================
  // Uma partida inteira (o que o servidor / a Edge Function chamam)
  // ======================================================================================
  /**
   * @param {{fila:string, modo?:'x1'|'tct'|'time', vencedor?:'a'|'b'|'empate'|'anulada', duracaoS?:number, rodadas?:number,
   *   jogadores:{id:string, time?:number, pontos?:number, stats?:any, abandonou?:boolean, mmr:any, ranque:any, fatorGrupo?:number,
   *   mesmoAdv?:number, abandonos7d?:number, historico?:any, eloMaxAnt?:number, abandonoCedo?:boolean}[]}} p
   * @returns {{anulada?:boolean, jogadores:any[]}}
   */
  function calcularPartida(p) {
    if (p.vencedor === 'anulada') return { anulada: true, jogadores: p.jogadores.map(j => ({ id: j.id, delta: 0, mmr: j.mmr, ranque: j.ranque, eventos: ['anulada'] })) };
    const fila = p.fila, modo = p.modo || (ehDuelo(fila) ? 'x1' : 'time');
    const js = p.jogadores.map(j => ({ ...j, mmr: j.mmr || notaNova(), ranque: j.ranque || ranqueNovo() }));
    const rdMinDe = j => rdMinSmurf(j.historico);
    let novas, res;   // res[i] = 'v'|'d'|'e' (ou colocação no TcT)
    let col = null;
    if (modo === 'tct') {
      novas = glickoTcT(js.map(j => ({ ...j.mmr, pontos: num(j.pontos, 0) - (j.abandonou ? 1e6 : 0), historico: j.historico })), rdMinDe);
      col = colocacoes(js.map(j => num(j.pontos, 0) - (j.abandonou ? 1e6 : 0)));
      res = col.map(c => (c <= (js.length + 1) / 2 - 1e-9 ? 'v' : c >= (js.length + 1) / 2 + 1e-9 ? 'd' : 'e'));
    } else {
      const sA = p.vencedor === 'a' ? 1 : p.vencedor === 'b' ? 0 : 0.5;
      const A = js.filter(j => (j.time || 0) === 0), B = js.filter(j => (j.time || 0) === 1);
      const [nA, nB] = modo === 'x1' ? glickoDuelo(A[0].mmr, B[0].mmr, sA, [{ rdMin: rdMinDe(A[0]) }, { rdMin: rdMinDe(B[0]) }]).map(x => [x])
        : glickoTimes(A.map(j => ({ ...j.mmr, historico: j.historico })), B.map(j => ({ ...j.mmr, historico: j.historico })), sA, rdMinDe);
      const mapa = new Map(); A.forEach((j, i) => mapa.set(j, nA[i])); B.forEach((j, i) => mapa.set(j, nB[i]));
      novas = js.map(j => mapa.get(j));
      res = js.map(j => (sA === 0.5 ? 'e' : ((j.time || 0) === 0) === (sA === 1) ? 'v' : 'd'));
    }
    // bônus de desempenho: só nas filas de time (Bomba/Batalha)
    let rz = null;
    if (fila === 'bomba' || fila === 'batalha') rz = razoes(js.map(j => impacto(j.stats, fila)));
    const out = js.map((j, i) => {
      const ev = [];
      let mmr = novas[i];
      const mesmo = fatorMesmoAdversario(num(j.mesmoAdv, 1));
      if (!mesmo.mmr) { mmr = { ...j.mmr }; ev.push('mesmoAdversario'); }
      // colegas de quem abandonou cedo: metade do efeito na derrota
      const colegaAband = res[i] === 'd' && !j.abandonou && modo !== 'tct' && js.some(k => k !== j && k.abandonou && k.abandonoCedo && (k.time || 0) === (j.time || 0));
      if (colegaAband) { mmr = efeitoParcial(j.mmr, mmr, CFG.colegaAbandonoFator); ev.push('colegaAbandonou'); }
      mmr.partidas = num(j.mmr.partidas, 0) + 1;
      let rq = { ...j.ranque }, delta = 0, bonus = 0;
      rq.partidas = num(rq.partidas, 0) + 1;
      if (res[i] === 'v') rq.vitorias = num(rq.vitorias, 0) + 1; else if (res[i] === 'd') rq.derrotas = num(rq.derrotas, 0) + 1; else rq.empates = num(rq.empates, 0) + 1;
      if (rq.posRest > 0) {
        rq.posRest--; ev.push('posicionamento');
        if (j.abandonou) ev.push('abandono');
        if (rq.posRest === 0) { rq.pr = prPosicionamento(prAlvo(mmr.r, mmr.rd), j.eloMaxAnt, mmr.r); rq.prMax = Math.max(num(rq.prMax, 0), rq.pr); ev.push('posicionado'); }
      } else {
        const idx = divisao(rq.pr);
        if (rz && idx <= CFG.bonusAteIdx && !j.abandonou) bonus = bonusDeRazao(rz[i]);
        delta = modo === 'tct' ? deltaPR({ pr: rq.pr, r: j.mmr.r, rd: j.mmr.rd, colocacao: col[i], N: js.length })
          : deltaPR({ pr: rq.pr, r: j.mmr.r, rd: j.mmr.rd, resultado: res[i], bonus });
        const f = num(j.fatorGrupo, 1) * mesmo.pr * (colegaAband ? CFG.colegaAbandonoFator : 1);
        if (f !== 1) delta = Math.round(delta * f);
        if (j.abandonou) { delta -= CFG.abandonoExtra; ev.push('abandono'); bonus = 0; }
        const a = aplicarPR(rq, delta); rq = a.estado; ev.push(...a.eventos);
        if (bonus) ev.push('bonus');
      }
      const r = { id: j.id, resultado: res[i], delta, bonus, mmr, ranque: rq, eventos: ev, prAntes: j.ranque.pr, prDepois: rq.pr };
      if (col) r.colocacao = col[i];
      if (j.abandonou) r.punicao = punicaoAbandono(num(j.abandonos7d, 1));
      return r;
    });
    return { jogadores: out };
  }

  /** o relatório tem números possíveis? (o servidor e a Edge Function conferem antes de gravar) */
  function validarRelatorio(rel) {
    const erros = [];
    if (!rel || typeof rel !== 'object') return ['vazio'];
    if (typeof rel.id !== 'string' || !/^[0-9a-f-]{36}$/i.test(rel.id)) erros.push('id');
    if (!FILAS.includes(rel.fila)) erros.push('fila');
    if (!['a', 'b', 'empate', 'anulada'].includes(rel.vencedor) && rel.modo !== 'tct') erros.push('vencedor');
    const js = Array.isArray(rel.jogadores) ? rel.jogadores : [];
    if (js.length < 2 || js.length > 10) erros.push('jogadores');
    const ids = new Set();
    for (const j of js) {
      if (!j || typeof j.id !== 'string' || ids.has(j.id)) { erros.push('jogador'); break; }
      ids.add(j.id);
      const st = j.stats || {};
      for (const k of ['abates', 'mortes', 'assistencias', 'dano']) if (st[k] != null && !(Number.isFinite(st[k]) && st[k] >= 0 && st[k] < 100000)) erros.push('stats:' + k);
    }
    const dur = num(rel.duracaoS, 0), aband = js.some(j => j.abandonou);
    if (rel.vencedor !== 'anulada' && !aband) {
      if (ehDuelo(rel.fila) && dur < CFG.minimo[rel.fila]) erros.push('curta');
      if (porRodadas(rel.fila) && num(rel.rodadas, 0) < CFG.minimo[rel.fila]) erros.push('curta');
    }
    return erros;
  }

  return {
    CFG, FILAS, ELOS, APICE, ROM, clamp, ehDuelo, porRodadas,
    notaNova, glicko2, inativo, glickoDuelo, glickoTimes, glickoTcT, composto, colocacoes, efeitoParcial, rdMinSmurf,
    divisao, eloDe, subDe, inicioDiv, info, nomeDivisao,
    rExibe, prAlvo, deltaPR, bonusDeRazao, impacto, razoes,
    ranqueNovo, prPosicionamento, aplicarPR,
    reinicioTemporada, decaimento, apiceNoPlacar, PREMIOS, premiosDe,
    punicaoAbandono, punicaoRecusa, honraDepois, podeRanqueada,
    podeAgrupar, rGrupo,
    janela, combinam, chanceVitoria, equilibrada, tamanhoTime, tctMinimo, dividirTimes, horarioRanqueada,
    fatorMesmoAdversario, x1ParaRevisao,
    calcularPartida, validarRelatorio,
  };
});

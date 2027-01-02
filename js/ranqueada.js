// Tela da RANQUEADA do Mini War (filas v2: Plante a Bomba, Duelo 1ª pessoa, Duelo 3ª pessoa e Batalha). Classes de CSS com prefixo rk- (ranqueada.css).
// As contas de elo/PR vêm de js/shared_ranque.js (cópia de shared/ranque.js) e servem só para MOSTRAR: o resultado oficial
// é calculado pelo servidor de partidas. O navegador nunca manda resultado.
//
// Sem servidor online ainda: "Procurar" mostra "servidor da ranqueada em breve".
// Modo de teste local: ?rktest=1 (servidor em server/ com RK_TESTE=1, porta 8171; ou ?rkws=ws://...) roda um X1 ranqueado
// de ponta a ponta numa arena simples. ?rkauto=1 aceita e atira sozinho (para os testes com 2 navegadores).
(function () {
  'use strict';
  const R = window.MW_RANQUE;
  if (!R) return;
  const Q = new URLSearchParams(location.search);
  const TESTE = Q.get('rktest') === '1', AUTO = Q.get('rkauto') === '1';
  const WS_URL = Q.get('rkws') || (TESTE ? 'ws://127.0.0.1:8171/ws' : (window.MW_RANQUE_WS || ''));
  const $ = id => document.getElementById(id);
  const L = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

  // cartões da tela. O cartão "duelo" junta as duas filas de Duelo (1ª e 3ª pessoa): um botão alterna qual está valendo.
  const FILAS = [
    { id: 'bomba', nome: 'Plante a Bomba', det: '5x5 · primeira pessoa · vence quem fizer 7 rodadas' },
    { id: 'duelo', nome: 'Duelo', det: 'X1 e Todos contra todos · o mesmo elo' },
    { id: 'batalha', nome: 'Batalha', det: '4x4 · terceira pessoa · rodadas curtas com compra e itens · vence quem fizer 4' },
  ];
  const NOME_FILA = { bomba: 'Plante a Bomba', duelo1: 'Duelo 1ª pessoa', duelo3: 'Duelo 3ª pessoa', batalha: 'Batalha' };
  const filaDe = id => (id === 'duelo' ? 'duelo' + duPv : id);

  // ===================================================================================================
  // Ícones dos elos (SVG próprio, original). elo 0..7, sub 1..3 (0 no Ápice), elo -1 = posicionamento ("?")
  // ===================================================================================================
  const COR2 = ['#6b3a17', '#6f7b86', '#a8740c', '#13857a', '#1b5fb8', '#5a23a8', '#a3121f', '#c98a12'];
  let gid = 0;
  function svgElo(elo, sub, tam) {
    const id = 'rkg' + (++gid), s = tam || 64;
    if (elo < 0) {
      return `<svg class="rk-ic" viewBox="0 0 64 64" width="${s}" height="${s}" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a98a3"/><stop offset="1" stop-color="#3b464e"/></linearGradient></defs>
        <path d="M32 5 L53 13 V31 C53 44 44 53 32 59 C20 53 11 44 11 31 V13 Z" fill="url(#${id})" stroke="#c9d3da" stroke-width="2.5"/>
        <text x="32" y="42" text-anchor="middle" font-size="28" font-weight="700" fill="#eef3f6" font-family="Chakra Petch,sans-serif">?</text></svg>`;
    }
    const c1 = R.ELOS[elo].cor, c2 = COR2[elo];
    const grad = `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>
      <linearGradient id="${id}w" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${c2}"/><stop offset="1" stop-color="${c1}"/></linearGradient>`;
    const esc1 = 'M32 7 L51 14 V31 C51 43 43 51 32 57 C21 51 13 43 13 31 V14 Z';
    const asa = (grande) => grande
      ? `<path d="M15 20 C6 18 1 24 0 32 C5 29 8 30 9 33 C5 35 4 39 5 43 C9 39 12 39 14 40 Z" fill="url(#${id}w)" stroke="#fff6" stroke-width="1"/><path d="M49 20 C58 18 63 24 64 32 C59 29 56 30 55 33 C59 35 60 39 59 43 C55 39 52 39 50 40 Z" fill="url(#${id}w)" stroke="#fff6" stroke-width="1"/>`
      : `<path d="M14 22 C7 21 4 26 4 31 C8 29 11 30 14 33 Z" fill="url(#${id}w)" stroke="#fff5" stroke-width="1"/><path d="M50 22 C57 21 60 26 60 31 C56 29 53 30 50 33 Z" fill="url(#${id}w)" stroke="#fff5" stroke-width="1"/>`;
    const marcas = n => { let o = ''; for (let i = 0; i < n; i++) { const y = 44 - i * 6; o += `<path d="M24 ${y} L32 ${y + 4} L40 ${y}" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" opacity=".95"/>`; } return o; };
    const estrela = (cx, cy, r) => { let p = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; p += (i ? 'L' : 'M') + (cx + Math.cos(a) * rr).toFixed(1) + ' ' + (cy + Math.sin(a) * rr).toFixed(1); } return `<path d="${p}Z" fill="#fff" opacity=".95"/>`; };
    const cristal = `<path d="M32 8 L46 20 L42 44 L32 56 L22 44 L18 20 Z" fill="url(#${id})" stroke="#fff8" stroke-width="2"/><path d="M32 8 L32 56 M18 20 L46 20 M22 44 L42 44 M18 20 L32 30 L46 20 M22 44 L32 30 L42 44" stroke="#ffffff55" stroke-width="1.2" fill="none"/>`;
    const coroa = y => `<path d="M21 ${y} L24 ${y - 9} L29 ${y - 4} L32 ${y - 11} L35 ${y - 4} L40 ${y - 9} L43 ${y} Z" fill="#ffe27a" stroke="#7a4d00" stroke-width="1.2"/>`;
    let corpo = '';
    switch (elo) {
      case 0: corpo = `<circle cx="32" cy="32" r="24" fill="url(#${id})" stroke="#e6b48a" stroke-width="2.5"/><circle cx="32" cy="32" r="17" fill="none" stroke="#ffffff40" stroke-width="2"/>${marcas(sub)}`; break;
      case 1: corpo = `<path d="${esc1}" fill="url(#${id})" stroke="#f3f7fa" stroke-width="2.5"/>${estrela(32, 24, 8)}${marcas(sub)}`; break;
      case 2: corpo = `${asa(false)}<path d="${esc1}" fill="url(#${id})" stroke="#fff1b0" stroke-width="2.5"/>${estrela(32, 24, 7)}${marcas(sub)}`; break;
      case 3: corpo = `${asa(true)}<path d="${esc1}" fill="url(#${id})" stroke="#c9fff7" stroke-width="2.5"/><path d="M32 15 L38 25 L32 35 L26 25 Z" fill="#fff" opacity=".9"/>${marcas(sub)}`; break;
      case 4: corpo = `${asa(true)}${cristal}${marcas(sub)}`; break;
      case 5: corpo = `<path d="M12 52 L52 12 M52 52 L12 12" stroke="#d9dde6" stroke-width="4" stroke-linecap="round"/>${cristal}${coroa(14)}${marcas(sub)}`; break;
      case 6: corpo = `${asa(true)}<path d="${esc1}" fill="url(#${id})" stroke="#ffd0a0" stroke-width="2.5"/><path d="M32 14 C38 22 40 26 36 33 C35 29 33 28 32 26 C31 30 27 31 28 36 C24 31 25 24 32 14 Z" fill="#ffd34d"/>${marcas(sub)}`; break;
      default: corpo = `<g class="rk-apice-luz"><path d="M14 30 C4 24 0 30 0 38 C6 34 10 36 12 40 Z M50 30 C60 24 64 30 64 38 C58 34 54 36 52 40 Z" fill="#fff4c2" opacity=".9"/></g>
        <circle cx="32" cy="34" r="20" fill="url(#${id})" stroke="#fff4c2" stroke-width="2.5"/>${coroa(40)}${estrela(32, 48, 4)}`;
    }
    return `<svg class="rk-ic${elo === 7 ? ' rk-apice' : ''}" viewBox="0 0 64 64" width="${s}" height="${s}" aria-hidden="true"><defs>${grad}</defs>${corpo}</svg>`;
  }
  /** ícone a partir do estado de uma fila (posicionamento = "?") */
  const iconeDe = (q, tam) => (!q || q.posRest > 0 ? svgElo(-1, 0, tam) : (i => svgElo(i.elo, i.sub, tam))(R.info(q.pr)));
  const nomeDe = q => (!q || q.posRest > 0 ? 'Sem elo' : R.info(q.pr).nome);
  const escudoSvg = '<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><path d="M8 1 L14 3.5 V8 C14 11.5 11.5 13.8 8 15 C4.5 13.8 2 11.5 2 8 V3.5 Z" fill="#4aa3ff" stroke="#cfe6ff" stroke-width="1.2"/></svg>';

  // ===================================================================================================
  // Estado (cache no aparelho; o servidor manda o oficial com rk_estado)
  // ===================================================================================================
  const padrao = () => ({ filas: { bomba: R.ranqueNovo(), duelo1: R.ranqueNovo(), duelo3: R.ranqueNovo(), batalha: R.ranqueNovo() }, honra: 100, ativas: null, procurando: null, horario: null, temporada: null });
  const E = Object.assign(padrao(), L.get('mw_rk_cache', {}));
  // filas antigas (antes das filas v2): o Duelo vira Duelo 1ª pessoa; a Equipe virou casual e sai da ranqueada
  if (E.filas.duelo && !E.filas.duelo1) E.filas.duelo1 = E.filas.duelo;
  delete E.filas.duelo; delete E.filas.equipe;
  for (const f of R.FILAS) if (!E.filas[f]) E.filas[f] = R.ranqueNovo();
  let duPv = L.get('mw_rk_pv', '1') === '3' ? '3' : '1';   // Duelo em 1ª ou 3ª pessoa
  const sel = new Set(L.get('mw_rk_sel', ['duelo1']).map(f => (f === 'duelo' ? 'duelo1' : f)).filter(f => R.FILAS.includes(f)));
  if (sel.has('duelo1') && sel.has('duelo3')) sel.delete(duPv === '1' ? 'duelo3' : 'duelo1');
  if (!sel.size) sel.add('duelo' + duPv);
  const modos = new Set(L.get('mw_rk_modos', ['x1']));
  const guardar = () => L.set('mw_rk_cache', { filas: E.filas, honra: E.honra, temporada: E.temporada });
  function temporada() {
    if (E.temporada && E.temporada.nome) return E.temporada;
    return { nome: 'Temporada 0 — Pré-temporada', fim: null };
  }
  function horarioDe(f) { if (E.horario && E.horario[f]) return E.horario[f]; return R.horarioRanqueada(f, Date.now()); }
  const horaTxt = ms => { const d = new Date(ms); const dia = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'][d.getDay()]; return dia + ' ' + String(d.getHours()).padStart(2, '0') + 'h' + (d.getMinutes() ? String(d.getMinutes()).padStart(2, '0') : ''); };

  // lê do Supabase quando há conta (a função mw_meu_ranque vem da migração 0009; sem ela, fica o cache)
  async function lerConta() {
    try {
      const C = window.MWConta; if (!C || !C.sb || !C.user) return;
      const { data, error } = await C.sb.rpc('mw_meu_ranque'); if (error || !data) return;
      if (data.temporada) E.temporada = data.temporada;
      if (typeof data.honra === 'number') E.honra = data.honra;
      for (const f of R.FILAS) if (data.filas && data.filas[f]) E.filas[f] = { ...R.ranqueNovo(), ...data.filas[f] };
      guardar(); if (ov && ov.classList.contains('rk-show')) desenhar();
    } catch (e) { }
  }

  // ===================================================================================================
  // Tela principal
  // ===================================================================================================
  let ov = null, aba = 'filas';
  function montar() {
    if (ov) return;
    ov = h('div', 'rk-ov'); ov.id = 'rkOv'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Ranqueada');
    ov.innerHTML = `<div class="rk-box">
      <div class="rk-top"><div><h2 class="rk-tit">Ranqueada</h2><div class="rk-temp" id="rkTemp"></div></div>
        <div class="rk-honra" id="rkHonra"></div></div>
      <div class="rk-abas" role="tablist"><button type="button" data-a="filas" class="rk-aba">Filas</button><button type="button" data-a="temporada" class="rk-aba">Temporada</button><button type="button" data-a="regras" class="rk-aba">Como funciona</button></div>
      <div class="rk-corpo" id="rkCorpo"></div>
      <div class="rk-pe"><p class="rk-msg" id="rkMsg" role="status"></p><div class="rk-acts"><button type="button" class="rk-btn rk-sec" id="rkVoltar">Voltar</button><button type="button" class="rk-btn" id="rkProcurar">Procurar partida</button></div></div>
    </div>
    <div class="rk-camada" id="rkCamada"></div>`;
    document.body.append(ov);
    ov.querySelectorAll('.rk-aba').forEach(b => b.addEventListener('click', () => { aba = b.dataset.a; desenhar(); }));
    $('rkVoltar').addEventListener('click', fechar);
    $('rkProcurar').addEventListener('click', procurar);
  }
  function abrir() {
    { const pv = L.get('mw_rk_pv', duPv) === '3' ? '3' : '1'; if (pv !== duPv) { const velho = 'duelo' + duPv, tinha = sel.has(velho); duPv = pv; if (tinha) { sel.delete(velho); sel.add('duelo' + pv); } } }
    montar(); ov.classList.add('rk-show'); document.body.classList.add('rk-aberta'); msg(''); desenhar(); lerConta(); if (rede.ok()) rede.enviar({ t: 'rk_estado' }); else if (WS_URL) rede.conectar().then(() => rede.enviar({ t: 'rk_estado' })).catch(() => { }); }
  function fechar() { if (estadoBusca) return; ov.classList.remove('rk-show'); document.body.classList.remove('rk-aberta'); }
  function msg(t, tipo) { const m = $('rkMsg'); if (!m) return; m.textContent = t || ''; m.className = 'rk-msg' + (tipo ? ' rk-' + tipo : ''); }

  function desenhar() {
    if (!ov) return;
    const t = temporada();
    $('rkTemp').textContent = t.nome + (t.fim ? ' · termina em ' + new Date(t.fim + 'T23:59:59').toLocaleDateString('pt-BR') : '');
    $('rkHonra').innerHTML = `<span title="Honra: começa em 100. Sair no meio ou recusar partidas tira honra.">Honra <b>${E.honra}</b></span>`;
    ov.querySelectorAll('.rk-aba').forEach(b => { b.classList.toggle('rk-on', b.dataset.a === aba); b.setAttribute('aria-selected', b.dataset.a === aba ? 'true' : 'false'); });
    $('rkProcurar').hidden = aba !== 'filas';
    const c = $('rkCorpo'); c.textContent = '';
    if (aba === 'filas') desenharFilas(c); else if (aba === 'temporada') desenharTemporada(c); else desenharRegras(c);
  }

  function desenharFilas(c) {
    const grade = h('div', 'rk-cards');
    for (const F of FILAS) {
      const fid = filaDe(F.id), q = E.filas[fid], inf = R.info(q.pr), pos = q.posRest > 0, total = 5;
      const ativa = !E.ativas || E.ativas.includes(fid), hr = horarioDe(fid);
      const card = h('div', 'rk-card' + (sel.has(fid) ? ' rk-sel' : '') + (ativa ? '' : ' rk-off'));
      card.dataset.f = F.id; card.style.setProperty('--rk-cor', pos ? '#9aa7b0' : inf.cor);
      const barra = pos ? ((total - q.posRest) / total) : inf.barra;
      const linha = pos ? `Posicionamento ${total - q.posRest}/${total}` : inf.nome + (inf.apice ? ' · ' + q.pr + ' PR' : ' · ' + inf.naDiv + ' PR');
      const escudos = !pos && q.escudos > 0 ? `<span class="rk-esc" title="Escudos: perder com 0 PR gasta um e você não cai">${escudoSvg.repeat(q.escudos)}</span>` : '';
      const imune = !pos && q.imunidade > 0 ? `<span class="rk-tag" title="Acabou de subir: estas partidas não te derrubam">Protegido ${q.imunidade}</span>` : '';
      const horaLinha = !ativa ? '<span class="rk-tag rk-breve">Em breve</span>' : hr.aberta ? '<span class="rk-tag rk-aberta">Aberta agora</span>' : `<span class="rk-tag">Abre ${hr.proxima ? horaTxt(hr.proxima) : 'às 19h'}</span>`;
      const n = E.procurando && E.procurando[fid] != null ? `<span class="rk-n">${E.procurando[fid]} procurando agora</span>` : '';
      const nome = F.id === 'duelo' ? 'Duelo · ' + (duPv === '3' ? '3ª pessoa' : '1ª pessoa') : F.nome;
      const det = F.id === 'duelo' ? F.det + (duPv === '3' ? ' · dá para trocar para 1ª pessoa na partida' : ' · sempre 1ª pessoa') : F.det;
      card.innerHTML = `<button type="button" class="rk-card-b" aria-pressed="${sel.has(fid)}"><span class="rk-chk" aria-hidden="true"></span>
        <div class="rk-card-ic">${iconeDe(q, 76)}</div>
        <div class="rk-card-t"><b>${esc(nome)}</b><small>${esc(det)}</small></div>
        <div class="rk-elo">${esc(linha)} ${escudos} ${imune}</div>
        <div class="rk-pr" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(barra * 100)}"><i style="width:${Math.round(barra * 100)}%"></i></div>
        <div class="rk-card-i">${horaLinha}${n}<span class="rk-vd">${q.vitorias || 0}V · ${q.derrotas || 0}D</span></div></button>`;
      card.querySelector('.rk-card-b').addEventListener('click', () => { if (sel.has(fid) && sel.size > 1) sel.delete(fid); else sel.add(fid); L.set('mw_rk_sel', [...sel]); desenhar(); });
      if (F.id === 'duelo') {
        // 1ª / 3ª pessoa: cada uma é uma fila com o seu elo
        const pv = h('div', 'rk-modos rk-pv');
        for (const [k, t] of [['1', '1ª pessoa'], ['3', '3ª pessoa']]) {
          const b = h('button', 'rk-modo' + (duPv === k ? ' rk-on' : ''), esc(t)); b.type = 'button'; b.setAttribute('aria-pressed', duPv === k); b.dataset.pv = k;
          b.addEventListener('click', e => { e.stopPropagation(); if (duPv === k) return; const velho = 'duelo' + duPv, tinha = sel.has(velho); duPv = k; L.set('mw_rk_pv', k); if (tinha) { sel.delete(velho); sel.add('duelo' + k); } L.set('mw_rk_sel', [...sel]); desenhar(); });
          pv.append(b);
        }
        card.append(pv);
        const m = h('div', 'rk-modos');
        for (const [k, t] of [['x1', 'X1 (1 contra 1)'], ['tct', 'Todos contra todos']]) {
          const b = h('button', 'rk-modo' + (modos.has(k) ? ' rk-on' : ''), esc(t)); b.type = 'button'; b.setAttribute('aria-pressed', modos.has(k));
          b.addEventListener('click', e => { e.stopPropagation(); if (modos.has(k) && modos.size > 1) modos.delete(k); else modos.add(k); L.set('mw_rk_modos', [...modos]); desenhar(); });
          m.append(b);
        }
        card.append(m);
      }
      grade.append(card);
    }
    c.append(grade);
    c.append(h('p', 'rk-dica', 'Toque nos cartões para escolher <b>uma ou mais filas</b>: a primeira partida que fechar leva. Cada fila tem o <b>seu elo</b>. Plante a Bomba e Duelo 1ª pessoa são sempre em <b>primeira pessoa</b>; Batalha e Duelo 3ª pessoa em <b>terceira pessoa</b>.'));
  }

  function desenharTemporada(c) {
    const t = temporada();
    c.append(h('p', 'rk-dica', `<b>${esc(t.nome)}</b>. O prêmio é pelo <b>maior elo que você alcançar</b> na temporada (em qualquer fila), não pelo elo do último dia. Tudo é visual: nenhum prêmio dá vantagem.`));
    let prMax = 0, vit = 0; for (const f of R.FILAS) { const q = E.filas[f]; if (!q.posRest) prMax = Math.max(prMax, q.prMax || q.pr); vit += q.vitorias || 0; }
    const lista = h('div', 'rk-premios'), ganhos = new Set(R.premiosDe(prMax, vit).map(p => p.texto));
    for (const p of R.PREMIOS) {
      const ok = ganhos.has(p.texto), eloNome = p.elo < 0 ? 'Qualquer elo (5 vitórias)' : R.ELOS[p.elo].nome;
      const it = h('div', 'rk-premio' + (ok ? ' rk-ok' : ''));
      it.innerHTML = `${p.elo < 0 ? svgElo(-1, 0, 40) : svgElo(p.elo, p.elo === 7 ? 0 : 1, 40)}<div><b>${esc(eloNome)}</b><span>${esc(p.texto)}</span></div><em>${ok ? 'Liberado' : 'Bloqueado'}</em>`;
      lista.append(it);
    }
    c.append(lista);
    const trilha = Math.floor(vit / 5);
    c.append(h('p', 'rk-dica', `Trilha de vitórias: a cada <b>5 vitórias ranqueadas</b> a skin da temporada ganha uma melhoria. Você tem <b>${vit}</b> vitória${vit === 1 ? '' : 's'} (${trilha} melhoria${trilha === 1 ? '' : 's'}).`));
  }

  function desenharRegras(c) {
    const el = h('div', 'rk-regras');
    el.innerHTML = `
      <h3>Como sobe e desce</h3>
      <p>Cada fila tem o seu elo: <b>Bronze, Prata, Ouro, Platina, Cristal, Mestre e Lenda</b> (cada um com I, II e III) e o topo, <b>Ápice</b>. Cada divisão tem 100 pontos (PR).</p>
      <div class="rk-escada">${[0, 1, 2, 3, 4, 5, 6, 7].map(e => `<span>${svgElo(e, e === 7 ? 0 : 3, 34)}<small>${R.ELOS[e].nome}</small></span>`).join('')}</div>
      <p>Vitória dá mais ou menos <b>+20</b>, derrota tira mais ou menos <b>−20</b>. Nos elos baixos você ganha mais do que perde (Bronze: +25 / −12). Se você joga melhor do que o seu elo, ganha mais e perde menos até chegar no seu lugar.</p>
      <p>Nos modos de time (Bomba e Batalha), de Bronze a Cristal, quem joga muito bem ganha até <b>+5 de desempenho</b> (ou perde 5 a menos).</p>
      <h3>Primeiras partidas</h3>
      <p>São 4 filas, cada uma com o seu elo: <b>Plante a Bomba</b> (5x5, 1ª pessoa), <b>Duelo 1ª pessoa</b>, <b>Duelo 3ª pessoa</b> (no Duelo, X1 e Todos contra todos contam no mesmo elo) e <b>Batalha</b> (4x4, 3ª pessoa, rodadas curtas). As <b>5 primeiras partidas</b> de cada fila são de posicionamento. Depois delas você recebe o elo (no máximo Platina III).</p>
      <h3>Proteção</h3>
      <p>Depois de subir de divisão, as <b>3 próximas partidas</b> não te derrubam. Ao chegar na divisão I de um elo você ganha <b>2 escudos</b>. Quem cai vai para 70 pontos da divisão de baixo.</p>
      <h3>Regras de conduta</h3>
      <p>Sair no meio = derrota, <b>−15 PR extra</b> e um tempo sem ranqueada (10 min, 30 min, 2 h, 24 h). Não aceitar a partida em 15 s = 2, 5 ou 15 min sem ranqueada. Honra abaixo de 70: só solo. Abaixo de 50: sem ranqueada.</p>
      <p>Sem bots na ranqueada. Só o servidor decide o resultado. Precisa de nível 10 e conta com login.</p>
      <h3>Horário</h3>
      <p><b>Duelo</b> (1ª e 3ª pessoa): aberto o dia todo. <b>Batalha</b> e <b>Bomba</b>: 19h às 23h nos dias úteis e 14h às 23h no fim de semana (horário de Brasília), enquanto o jogo tem poucos jogadores.</p>`;
    c.append(el);
  }

  // ===================================================================================================
  // Rede (servidor de partidas)
  // ===================================================================================================
  let PROTO = null;
  const rede = {
    ws: null, pend: null, fila: [],
    ok() { return this.ws && this.ws.readyState === 1 && this.welcome; },
    conectar() {
      if (this.ok()) return Promise.resolve();
      if (this.pend) return this.pend;
      this.pend = (async () => {
        if (!PROTO) PROTO = await import('./shared_protocol.js');
        let token = null; try { if (window.MWConta && window.MWConta.token) token = await window.MWConta.token(); } catch (e) { }
        await new Promise((ok, erro) => {
          const ws = new WebSocket(WS_URL); ws.binaryType = 'arraybuffer'; this.ws = ws; this.welcome = false;
          const t = setTimeout(() => { erro(new Error('tempo')); try { ws.close(); } catch (e) { } }, 6000);
          ws.onopen = () => ws.send(JSON.stringify({ t: 'hello', v: PROTO.PROTOCOL_VERSION, name: nomeJogador(), ...(persona() ? { ch: persona() } : {}), ...(token ? { token } : {}) }));
          ws.onmessage = ev => { if (typeof ev.data !== 'string') { if (jogo3d.on) jogo3d.S().snap(ev.data); else arena.snap(ev.data); return; } let m; try { m = JSON.parse(ev.data); } catch (e) { return; } if (m.t === 'welcome') { this.welcome = true; this.uid = m.user; clearTimeout(t); clearInterval(this.pingT); this.pingT = setInterval(() => this.enviar({ t: 'ping', ts: Date.now() }), 5000); ok(); } receber(m); };
          ws.onerror = () => { clearTimeout(t); erro(new Error('rede')); };
          ws.onclose = () => { clearTimeout(t); clearInterval(this.pingT); this.welcome = false; if (this.ws !== ws) return; if (jogo3d.on && !jogo3d.fim) { jogo3d.voltar(); return; } if (estadoBusca || arena.on) { pararBusca(); arena.fechar(); msg('A conexão com o servidor caiu.', 'erro'); } };
        });
      })().finally(() => { this.pend = null; });
      return this.pend;
    },
    enviar(m) { if (this.ok()) this.ws.send(JSON.stringify(m)); },
    bin(b) { if (this.ok()) this.ws.send(b); },
  };
  function persona() { try { const S = window.__mw && window.__mw.S; const c = S && (S.charX1 || S.char); if (c && /^[a-z0-9_]{1,16}$/.test(c)) return c; } catch (e) { } return ''; }
  function nomeJogador() { try { const S = window.__mw && window.__mw.S; if (S && S.name) return String(S.name).slice(0, 20); } catch (e) { } return 'Jogador'; }
  async function aparelho() {
    let id = L.get('mw_aparelho', ''); if (!id) { id = (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2)); L.set('mw_aparelho', id); }
    try { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('mw:' + id)); return Array.from(new Uint8Array(b).slice(0, 16), x => x.toString(16).padStart(2, '0')).join(''); } catch (e) { return ''; }
  }

  const ERROS = {
    em_breve: 'O servidor da ranqueada ainda está sendo preparado. Em breve!', login: 'Entre com a sua conta (Google) para jogar a ranqueada.',
    nivel: 'A ranqueada libera no nível 10.', honra: 'Sua honra está abaixo de 50. Jogue partidas casuais completas para recuperar.',
    fechada: 'Esta fila está fora do horário agora.', ja_na_fila: 'Você já está procurando partida.', banco: 'Não deu para ler o seu elo agora. Tente de novo.',
    em_partida: 'Saia da partida atual antes de procurar.', servidor_cheio: 'Servidor cheio agora. Tente de novo em instantes.', conta: 'Conta não encontrada.',
    grupo_tamanho: 'Tamanho de grupo não permitido nesta fila.', grupo_diferenca: 'Diferença de elo muito grande no grupo.', grupo_honra: 'Alguém do grupo tem honra baixa.', grupo_lenda: 'Lenda e Ápice só jogam solo ou em dupla.',
  };

  function receber(m) {
    switch (m.t) {
      case 'rk_estado':
        for (const f of R.FILAS) E.filas[f] = m.filas && m.filas[f] ? { ...R.ranqueNovo(), ...m.filas[f] } : E.filas[f];
        E.honra = m.honra ?? E.honra; E.ativas = m.ativas || null; E.procurando = m.procurando || null; E.horario = m.horario || null;
        guardar(); desenhar(); break;
      case 'rk_erro':
        if (m.code === 'recusou') { msg(`Você não aceitou a partida: ${m.minutos} min sem ranqueada.`, 'erro'); break; }
        if (m.code === 'voltar') { jogo3d.desistirDeVoltar(); break; }
        if (m.code === 'punido') { pararBusca(); msg('Você está sem ranqueada até ' + (m.ate ? new Date(m.ate).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : 'daqui a pouco') + '.', 'erro'); break; }
        pararBusca(); msg(ERROS[m.code] || 'Não deu: ' + m.code, 'erro'); break;
      case 'rk_fila': atualizarBusca(m); break;
      case 'rk_casual': mostrarCasual(); break;
      case 'rk_achou': mostrarAceitar(m); break;
      case 'rk_cancelada': fecharCamada(); if (m.voce) { pararBusca(); } else if (m.volta) { msg('Alguém não aceitou. Você voltou para a fila no mesmo lugar.'); mostrarBusca(); } break;
      case 'rk_saiu': pararBusca(); break;
      case 'rk_partida': fecharCamada(); pararBusca(true); if (!jogo3d.iniciar(m)) arena.abrir(m); break;
      case 'rk_voltou': jogo3d.voltou(m); break;
      case 'err': if (casual.pend) casual.erro(m); break;
      case 'joined': if (casual.pend && !jogo3d.on) jogo3d.iniciarCasual(m); if (jogo3d.on) jogo3d.S().msg(m); else arena.msg(m); break;
      case 'roster': case 'ev': case 'room': case 'rk_prorrogacao': case 'hit': case 'hurt': case 'chat': if (jogo3d.on) jogo3d.S().msg(m); else arena.msg(m); break;
      case 'pong': if (jogo3d.on) jogo3d.S().pong(m); break;
      case 'rk_fim': if (jogo3d.on) { jogo3d.fim = Date.now(); jogo3d.S().msg(m); } else arena.fim(m); break;
      case 'rk_resultado': if (jogo3d.on || jogo3d.esperando) jogo3d.resultado(m); else resultado(m); break;
      case 'rk_sala_fechada': break;
    }
  }

  // ===================================================================================================
  // Procurar / fila / aceitar
  // ===================================================================================================
  let estadoBusca = null;
  async function procurar() {
    if (!WS_URL) { msg('Servidor da ranqueada em breve! Enquanto isso, treine no X1 online ou no Solo contra bots.', 'aviso'); return; }
    if (!sel.size) { msg('Escolha pelo menos uma fila.', 'erro'); return; }
    msg('Conectando…');
    try { await rede.conectar(); } catch (e) { msg('Servidor da ranqueada em breve! (não foi possível conectar agora)', 'aviso'); return; }
    msg('');
    rede.enviar({ t: 'rk_fila', filas: [...sel].join(','), modos: [...modos].join(','), aparelho: await aparelho() });
    estadoBusca = { t0: Date.now(), t: 0, janela: R.janela(0), filas: [...sel] };
    mostrarBusca();
  }
  function pararBusca(silencio) { estadoBusca = null; if (!silencio) fecharCamada(); if (buscaTimer) { clearInterval(buscaTimer); buscaTimer = 0; } }
  let buscaTimer = 0;
  function camada(html, cls) { const c = $('rkCamada'); c.className = 'rk-camada rk-show ' + (cls || ''); c.innerHTML = html; return c; }
  function fecharCamada() { const c = $('rkCamada'); if (c) { c.className = 'rk-camada'; c.innerHTML = ''; } }
  function mostrarBusca() {
    if (!estadoBusca) estadoBusca = { t0: Date.now(), t: 0, janela: R.janela(0), filas: [...sel] };
    const c = camada(`<div class="rk-busca"><div class="rk-radar" aria-hidden="true"><i></i></div><h3>Procurando partida</h3>
      <div class="rk-tempo" id="rkBT">0:00</div><div class="rk-bi" id="rkBI"></div><div class="rk-casual" id="rkCas" hidden>
      <p>Poucos jogadores na ranqueada agora.</p><button type="button" class="rk-btn rk-sec" id="rkCont">Continuar esperando</button></div>
      <button type="button" class="rk-btn rk-sec" id="rkCancelar">Cancelar</button></div>`, 'rk-c-busca');
    c.querySelector('#rkCancelar').addEventListener('click', () => { rede.enviar({ t: 'rk_sair' }); pararBusca(); });
    c.querySelector('#rkCont').addEventListener('click', () => { $('rkCas').hidden = true; });
    if (buscaTimer) clearInterval(buscaTimer);
    buscaTimer = setInterval(() => { if (!estadoBusca) return; const s = Math.floor((Date.now() - estadoBusca.t0) / 1000), el = $('rkBT'); if (el) el.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }, 500);
    atualizarBusca(null);
  }
  function atualizarBusca(m) {
    if (!estadoBusca) return;
    if (m) { if (m.s != null) estadoBusca.t0 = Date.now() - m.s * 1000; if (m.janela) estadoBusca.janela = m.janela; if (m.filas) estadoBusca.filas = m.filas; if (m.procurando) estadoBusca.n = m.procurando; }
    const el = $('rkBI'); if (!el) return;
    el.innerHTML = estadoBusca.filas.map(f => `<span class="rk-tag">${NOME_FILA[f]}${R.ehDuelo(f) ? ' · ' + [...modos].map(x => x === 'x1' ? 'X1' : 'Todos contra todos').join(' + ') : ''}${estadoBusca.n ? ' · ' + estadoBusca.n[f] + ' procurando' : ''}</span>`).join('') +
      `<small>Procurando gente do seu nível: até ±${Math.round(estadoBusca.janela)} de diferença (aumenta com a espera)</small>`;
  }
  function mostrarCasual() { const c = $('rkCas'); if (c) c.hidden = false; }
  let aceitarTimer = 0;
  function mostrarAceitar(m) {
    const prazo = Date.now() + (m.prazo || 15) * 1000;
    const c = camada(`<div class="rk-aceitar"><h3>PARTIDA ENCONTRADA</h3><p>${NOME_FILA[m.fila] || ''} · ${m.modo === 'x1' ? 'X1' : m.modo === 'tct' ? 'Todos contra todos' : m.formato}</p>
      <div class="rk-anel"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" class="rk-anel-f"/><circle cx="50" cy="50" r="44" class="rk-anel-v" id="rkAnel"/></svg><b id="rkAS">15</b></div>
      <div class="rk-acts"><button type="button" class="rk-btn rk-sec" id="rkRec">Recusar</button><button type="button" class="rk-btn rk-grande" id="rkAce">ACEITAR</button></div>
      <small id="rkAceMsg">Não aceitar em 15 s deixa você uns minutos sem ranqueada.</small></div>`, 'rk-c-aceitar');
    try { navigator.vibrate && navigator.vibrate([120, 60, 120]); } catch (e) { }
    bipe();
    const fim = () => { clearInterval(aceitarTimer); aceitarTimer = 0; };
    c.querySelector('#rkAce').addEventListener('click', () => { rede.enviar({ t: 'rk_aceitar', id: m.id, ok: true }); c.querySelector('#rkAce').disabled = true; c.querySelector('#rkRec').disabled = true; $('rkAceMsg').textContent = 'Esperando os outros aceitarem…'; });
    c.querySelector('#rkRec').addEventListener('click', () => { rede.enviar({ t: 'rk_aceitar', id: m.id, ok: false }); fim(); });
    if (aceitarTimer) clearInterval(aceitarTimer);
    aceitarTimer = setInterval(() => {
      const s = Math.max(0, (prazo - Date.now()) / 1000), a = $('rkAnel'), t = $('rkAS');
      if (!a) return fim();
      a.style.strokeDashoffset = String(276.5 * (1 - s / (m.prazo || 15))); t.textContent = String(Math.ceil(s));
      if (s <= 0) fim();
    }, 100);
    if (AUTO) setTimeout(() => { const b = $('rkAce'); if (b && !b.disabled) b.click(); }, 700);
  }
  function bipe() { try { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const a = new A(), o = a.createOscillator(), g = a.createGain(); o.frequency.value = 880; g.gain.value = .08; o.connect(g); g.connect(a.destination); o.start(); o.frequency.setValueAtTime(1320, a.currentTime + .12); o.stop(a.currentTime + .25); setTimeout(() => a.close(), 400); } catch (e) { } }

  // ===================================================================================================
  // Arena do modo de teste (?rktest=1): X1 de verdade no servidor; aqui só um painel simples com radar.
  // No jogo de verdade a partida ranqueada roda no jogo 3D, SEMPRE em primeira pessoa.
  // ===================================================================================================
  const arena = {
    on: false, you: 0, nomes: {}, abates: {}, s: null, fire: false, auto: AUTO, t0: 0, seq: 0, loop: 0, info: null,
    abrir(m) {
      this.on = true; this.info = m; this.nomes = {}; this.abates = {}; this.s = null; this.t0 = Date.now(); this.fire = false;
      const c = camada(`<div class="rk-arena"><div class="rk-ar-top"><b>X1 ranqueado · ${esc(NOME_FILA[m.fila])}</b><span id="rkArT">5:00</span></div>
        <div class="rk-ar-placar" id="rkArP"></div>
        <canvas id="rkArC" width="220" height="220" aria-label="Radar da arena"></canvas>
        <div class="rk-ar-hp"><i id="rkArHp"></i></div>
        <p class="rk-dica">Arena de teste do servidor (campo plano). No jogo de verdade a ranqueada é em <b>primeira pessoa</b>.</p>
        <div class="rk-acts"><button type="button" class="rk-btn rk-sec" id="rkDes">Desistir</button><button type="button" class="rk-btn" id="rkAuto">${this.auto ? 'Parar de atirar' : 'Atirar sozinho'}</button><button type="button" class="rk-btn rk-grande" id="rkFogo">ATIRAR</button></div></div>`, 'rk-c-arena');
      const fogo = c.querySelector('#rkFogo');
      fogo.addEventListener('pointerdown', e => { e.preventDefault(); this.fire = true; }); for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) fogo.addEventListener(ev, () => { this.fire = false; });
      c.querySelector('#rkAuto').addEventListener('click', e => { this.auto = !this.auto; e.target.textContent = this.auto ? 'Parar de atirar' : 'Atirar sozinho'; });
      c.querySelector('#rkDes').addEventListener('click', () => rede.enviar({ t: 'rk_desistir' }));
      clearInterval(this.loop); this.loop = setInterval(() => this.passo(), 33);
      this.placar();
    },
    fechar() { this.on = false; clearInterval(this.loop); this.loop = 0; },
    snap(buf) { if (!this.on || !PROTO) return; const s = PROTO.decodeSnapshot(buf, null); if (s) this.s = s; },
    msg(m) {
      if (!this.on) return;
      if (m.t === 'joined') this.you = m.you;
      if (m.t === 'roster') for (const p of m.l) { this.nomes[p.id] = p.n; if (this.abates[p.id] == null) this.abates[p.id] = p.k || 0; }
      if (m.t === 'ev') for (const e of m.l || []) if (e.k === 'kill') this.abates[e.a] = (this.abates[e.a] || 0) + 1;
      if (m.t === 'room' && m.st === 'playing' && m.tl != null) { this.fimEm = Date.now() + m.tl * 1000; if (m.tl >= 299) for (const k in this.abates) this.abates[k] = 0; }
      if (m.t === 'rk_prorrogacao') { this.fimEm = Date.now() + m.s * 1000; msg('Empate no tempo: o próximo abate vence!'); }
      this.placar();
    },
    placar() {
      const el = $('rkArP'); if (!el) return;
      const q = E.filas[(this.info && this.info.fila) || 'duelo1'];
      el.innerHTML = Object.keys(this.nomes).map(id => `<div class="rk-ar-j${+id === this.you ? ' rk-eu' : ''}">${+id === this.you ? iconeDe(q, 28) : svgElo(-1, 0, 28)}<span>${esc(this.nomes[id])}</span><b>${this.abates[id] || 0}</b></div>`).join('');
    },
    passo() {
      if (!this.on || !PROTO) return;
      const s = this.s; let yaw = 0, pitch = 0, buttons = 0;
      const cv = $('rkArC');
      if (s) {
        const inimigos = [...s.ents.values()].map(PROTO.dequantize).filter(e => e.id !== this.you && e.flags & 1);
        const alvo = inimigos[0];
        if (alvo) { const dx = alvo.x - s.you.x, dz = alvo.z - s.you.z; yaw = Math.atan2(-dx, -dz); pitch = Math.atan2((alvo.y + 1.2) - (s.you.y + 1.55), Math.hypot(dx, dz)); if (this.fire || this.auto) buttons = PROTO.BTN.FIRE; }
        const hp = $('rkArHp'); if (hp) hp.style.width = Math.max(0, Math.min(100, s.you.hp)) + '%';
        if (cv) {
          const x = cv.getContext('2d'), W = cv.width, k = W / 40; x.clearRect(0, 0, W, W);
          x.strokeStyle = 'rgba(255,255,255,.15)'; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * W / 4, 0); x.lineTo(i * W / 4, W); x.moveTo(0, i * W / 4); x.lineTo(W, i * W / 4); x.stroke(); }
          const pt = (px, pz, cor, r) => { x.fillStyle = cor; x.beginPath(); x.arc(W / 2 + px * k, W / 2 + pz * k, r, 0, 7); x.fill(); };
          pt(s.you.x, s.you.z, s.you.flags & 1 ? '#39e6ff' : '#39e6ff55', 7);
          for (const e of inimigos) pt(e.x, e.z, '#ff4d4d', 7);
        }
      }
      const t = $('rkArT'); if (t && this.fimEm) { const r = Math.max(0, Math.round((this.fimEm - Date.now()) / 1000)); t.textContent = Math.floor(r / 60) + ':' + String(r % 60).padStart(2, '0'); }
      rede.bin(PROTO.encodeInput({ seq: this.seq++ & 0xffff, ackTick: 0, viewTick: s ? s.tick : 0, buttons, mx: 0, mz: 0, yaw, pitch, weapon: 0 }));
    },
    fim(m) { this.fimMsg = m; this.fechar(); camada('<div class="rk-busca"><h3>Fim de partida</h3><p>Calculando os pontos no servidor…</p></div>', 'rk-c-busca'); },
  };

  // ===================================================================================================
  // Partida de verdade no jogo 3D (mapa real, primeira pessoa) ligada ao servidor: js/game.js (window.__mw.srv) faz a previsão,
  // a correção e os desenhos; aqui fica só a conexão, a volta depois de cair (até 90 s) e a tela de resultado no fim.
  // A arena simples continua só para o mapa de teste 'arena' (RK_MAPA_TESTE=arena) ou se o jogo 3D não estiver carregado.
  // ===================================================================================================
  const jogo3d = {
    on: false, m: null, tk: '', fim: 0, esperando: false, volta: null,
    S() { return window.__mw && window.__mw.srv; },
    iniciar(m) {
      const S = this.S();
      if (!S || !PROTO || !m.mapa || m.mapa === 'arena' || !window.MW_PLAYER) return false;
      this.m = m; this.tk = m.tk || ''; this.fim = 0; this.esperando = false; this.volta = null;
      if (ov) ov.classList.remove('rk-show'); document.body.classList.remove('rk-aberta'); fecharCamada();
      this.on = true;
      this.res = null;
      const ok = S.start({ modo: m.modo, mapa: m.mapa, fila: m.fila, time: m.time, regras: m.regras }, { P: PROTO, send: o => rede.enviar(o), bin: b => rede.bin(b), ok: () => rede.ok(), onStop: d => this.parou(d), onEndDone: () => this.fimPronto() });
      if (!ok) { this.on = false; return false; }
      return true;
    },
    /** casual ("Procurar partida (servidor)"): mata-mata em equipe ou todos contra todos, sem ranque */
    iniciarCasual(j) {
      const S = this.S(), modo = casual.pend; casual.pend = null; casual.status('');
      if (!S || !PROTO || !window.MW_PLAYER) return false;
      this.m = { casual: true, modo: j.mode }; this.tk = ''; this.fim = 0; this.esperando = false; this.volta = null; this.on = true;
      const ok = S.start({ modo: j.mode || modo, mapa: j.map, regras: { placar: j.mode === 'dm' ? 25 : 50, tempo: 600 } }, { P: PROTO, send: o => rede.enviar(o), bin: b => rede.bin(b), ok: () => rede.ok(), onStop: d => this.parou(d) });
      if (!ok) this.on = false;
      return ok;
    },
    /** o jogador saiu pelo menu: o servidor conta como desistência; esperamos o resultado para mostrar o PR */
    parou(desistiu) {
      if (!this.on) return;
      this.on = false;
      if (this.m && this.m.casual) return;
      this.esperando = true;   // o resultado (PR) ainda vai chegar: mostra quando vier
      if (desistiu || !this.fim) { abrir(); camada('<div class="rk-busca"><h3>Você saiu da partida</h3><p>Calculando os pontos no servidor…</p></div>', 'rk-c-busca'); }
    },
    // O resultado (PR) só aparece depois da finalização e da tela de fim normal (o jogo avisa em onEndDone: passou o tempo
    // da tela de fim ou o jogador tocou "Continuar"). Se o resultado chegar antes, fica guardado; se o jogador continuar
    // antes do resultado chegar, mostra "Calculando os pontos…" até ele chegar.
    resultado(m) {
      const S = this.S();
      this.res = m;
      if (!S || !S.on || S.endDone) this.mostrarRes();
      else { clearTimeout(this.segura); this.segura = setTimeout(() => this.mostrarRes(), 30000); }   // segurança: nunca fica sem mostrar
    },
    fimPronto() {
      if (this.res) { this.mostrarRes(); return; }
      const S = this.S(); if (S && S.on) S.toMenu();
      abrir(); camada('<div class="rk-busca"><h3>Fim de partida</h3><p>Calculando os pontos no servidor…</p></div>', 'rk-c-busca');
    },
    mostrarRes() {
      const m = this.res; if (!m) return; this.res = null; clearTimeout(this.segura);
      const S = this.S();
      this.on = false; this.esperando = false;
      if (S && S.on) S.toMenu();
      abrir(); resultado(m);
    },
    voltar() {
      if (this.m && this.m.casual) { this.on = false; const S = this.S(); if (S && S.on) S.toMenu(); casual.status('A conexão com o servidor caiu.'); return; }
      if (this.volta) return;
      const S = this.S(), t0 = Date.now(); this.volta = { t0 };
      if (S) S.lost(true);
      const tenta = async () => {
        if (!this.on || !this.volta) return;
        if (Date.now() - t0 > 88000) return this.desistirDeVoltar();
        try { await rede.conectar(); rede.enviar({ t: 'rk_voltar', tk: this.tk }); }
        catch (e) { setTimeout(tenta, 2000); }
      };
      setTimeout(tenta, 500);
    },
    voltou(m) { this.volta = null; if (m.tk) this.tk = m.tk; const S = this.S(); if (S) S.lost(false); },
    desistirDeVoltar() {
      if (!this.on) return;
      this.on = false; this.volta = null;
      const S = this.S(); if (S && S.on) S.toMenu();
      abrir(); msg('Não deu para voltar para a partida (ela pode ter acabado).', 'erro');
    },
  };

  // ===================================================================================================
  // Fim de partida: animação do PR, subida/queda de elo, compartilhar
  // ===================================================================================================
  function resultado(m) {
    arena.fechar();
    const v = m.voce, fila = R.FILAS.includes(m.fila) ? m.fila : 'duelo1';
    if (!m.ok || !v) { camada(`<div class="rk-fimp"><h3>Partida sem efeito</h3><p>${m.anulada ? 'A partida foi anulada: ninguém ganhou nem perdeu pontos.' : 'O servidor não conseguiu registrar o resultado. Nada mudou no seu elo.'}</p><div class="rk-acts"><button type="button" class="rk-btn" id="rkOk">Continuar</button></div></div>`, 'rk-c-fim'); $('rkOk').addEventListener('click', () => { fecharCamada(); desenhar(); }); return; }
    const antes = { ...E.filas[fila] }, depois = { ...antes, pr: v.prDepois, posRest: v.posRest, escudos: v.escudos };
    const ev = v.eventos || [];
    if (v.resultado === 'v') depois.vitorias = (antes.vitorias || 0) + 1; else if (v.resultado === 'd') depois.derrotas = (antes.derrotas || 0) + 1; else depois.empates = (antes.empates || 0) + 1;
    depois.prMax = Math.max(antes.prMax || 0, v.prDepois);
    E.filas[fila] = depois; guardar();
    const tit = v.resultado === 'v' ? 'VITÓRIA' : v.resultado === 'd' ? 'DERROTA' : 'EMPATE';
    const pos = ev.includes('posicionamento') && !ev.includes('posicionado');
    const linhas = [];
    if (pos) linhas.push(`Posicionamento ${5 - v.posRest}/5`);
    else if (ev.includes('posicionado')) linhas.push('Posicionamento concluído!');
    if (v.bonus) linhas.push(`+${v.bonus} Desempenho`);
    if (ev.includes('escudo')) linhas.push('Escudo usado: você não caiu');
    if (ev.includes('imune')) linhas.push('Protegido: acabou de subir');
    if (ev.includes('abandono')) linhas.push('Saiu no meio: −15 PR extra');
    if (ev.includes('colegaAbandonou')) linhas.push('Um colega saiu: você perdeu só metade');
    if (ev.includes('mesmoAdversario')) linhas.push('Mesmo adversário muitas vezes hoje: pontos reduzidos');
    const c = camada(`<div class="rk-fimp rk-${v.resultado}"><h3>${tit}</h3><p class="rk-fila-n">${NOME_FILA[fila]}${m.placar ? ' · ' + esc(Object.values(m.placar).join(' x ')) : ''}</p>
      <div class="rk-fim-ic" id="rkFIc">${iconeDe(antes, 96)}</div><div class="rk-fim-nome" id="rkFN">${esc(nomeDe(antes))}</div>
      <div class="rk-pr rk-pr-g"><i id="rkFB"></i></div><div class="rk-delta" id="rkFD">${pos ? '' : (v.delta >= 0 ? '+' : '') + v.delta + ' PR'}</div>
      <div class="rk-sobe" id="rkFS"></div><ul class="rk-linhas">${linhas.map(l => `<li>${esc(l)}</li>`).join('')}</ul>
      <div class="rk-acts"><button type="button" class="rk-btn rk-sec" id="rkShare">Compartilhar</button><button type="button" class="rk-btn" id="rkOk">Continuar</button></div></div>`, 'rk-c-fim');
    c.querySelector('#rkOk').addEventListener('click', () => { fecharCamada(); aba = 'filas'; desenhar(); if (rede.ok()) rede.enviar({ t: 'rk_estado' }); });
    c.querySelector('#rkShare').addEventListener('click', () => compartilhar(tit, fila, depois));
    animarPR(antes, depois, pos, ev);
  }
  function animarPR(a, b, pos, ev) {
    const bar = $('rkFB'), ic = $('rkFIc'), nome = $('rkFN'), sobe = $('rkFS');
    if (!bar) return;
    if (pos || a.posRest > 0) {
      bar.style.width = Math.round((5 - b.posRest) / 5 * 100) + '%';
      if (ev.includes('posicionado')) setTimeout(() => { ic.innerHTML = iconeDe(b, 96); ic.classList.add('rk-pop'); nome.textContent = nomeDe(b); sobe.textContent = 'Seu elo: ' + nomeDe(b) + '!'; }, 600);
      return;
    }
    const ini = a.pr, fim = b.pr, dur = 1400, t0 = performance.now();
    let idxAtual = R.divisao(ini);
    const quadro = now => {
      if (!bar.isConnected) return;
      const k = Math.min(1, (now - t0) / dur), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      // a barra passa pelas divisões no caminho (subiu: enche e recomeça; caiu: esvazia e volta)
      const pr = ini + (fim - ini) * e, idx = R.divisao(Math.max(0, pr));
      const inf = R.info(Math.max(0, Math.round(pr)));
      bar.style.width = Math.round(Math.max(0, Math.min(1, inf.barra)) * 100) + '%';
      if (idx !== idxAtual && !ev.includes('escudo') && !ev.includes('imune')) {
        idxAtual = idx; ic.innerHTML = iconeDe({ pr: inf.pr, posRest: 0 }, 96); ic.classList.remove('rk-pop'); void ic.offsetWidth; ic.classList.add('rk-pop');
        nome.textContent = inf.nome;
      }
      if (k < 1) requestAnimationFrame(quadro);
      else {
        const f = R.info(fim); nome.textContent = f.nome; ic.innerHTML = iconeDe(b, 96); bar.style.width = Math.round(f.barra * 100) + '%';
        if (ev.includes('subiuElo') || ev.includes('apice')) { sobe.textContent = 'Subiu para ' + f.nome + '!'; sobe.className = 'rk-sobe rk-up rk-grande-t'; }
        else if (ev.includes('subiu')) { sobe.textContent = 'Subiu para ' + f.nome + '!'; sobe.className = 'rk-sobe rk-up'; }
        else if (ev.includes('caiu')) { sobe.textContent = 'Caiu para ' + f.nome; sobe.className = 'rk-sobe rk-down'; }
      }
    };
    bar.style.width = Math.round(R.info(ini).barra * 100) + '%';
    setTimeout(() => requestAnimationFrame(quadro), 350);
  }
  function compartilhar(tit, fila, q) {
    const txt = `Mini War · Ranqueada ${NOME_FILA[fila]}: ${tit}! Agora sou ${nomeDe(q)}${q.posRest ? '' : ' (' + R.info(q.pr).naDiv + ' PR)'}. Vem jogar: ${location.origin}`;
    if (navigator.share) navigator.share({ text: txt }).catch(() => { });
    else window.open('https://wa.me/?text=' + encodeURIComponent(txt), '_blank', 'noopener');
  }

  // ===================================================================================================
  // Emblema no perfil
  // ===================================================================================================
  function emblemaPerfil(alvo) {
    if (!alvo || !alvo.parentNode) return;
    let el = document.getElementById('rkPerfil');
    if (!el) { el = h('div', 'rk-perfil'); el.id = 'rkPerfil'; alvo.parentNode.insertBefore(el, alvo.nextSibling); }
    el.innerHTML = R.FILAS.map(f => `<span title="${esc(NOME_FILA[f] + ': ' + nomeDe(E.filas[f]))}">${iconeDe(E.filas[f], 34)}<small>${esc(NOME_FILA[f])}<br><b>${esc(nomeDe(E.filas[f]))}</b></small></span>`).join('') + `<span class="rk-perfil-h"><small>Honra<br><b>${E.honra}</b></small></span>`;
  }

  // "Procurar partida (servidor)" na tela Jogar online: só aparece quando há servidor configurado (por enquanto, só no teste)
  const casual = {
    pend: null,
    status(t) { const el = $('rmStatus'); if (el) el.textContent = t || ''; },
    async procurar(modo) {
      if (!WS_URL || jogo3d.on) return;
      this.status('Conectando ao servidor…');
      try { await rede.conectar(); } catch (e) { this.status('Não deu para conectar ao servidor agora.'); return; }
      this.pend = modo; this.status('Procurando partida…');
      rede.enviar({ t: 'join', mode: modo });
    },
    erro(m) { this.pend = null; this.status(m.code === 'server_full' ? 'Servidor cheio agora. Tente de novo em instantes.' : 'Não deu: ' + m.code); },
  };
  { const box = $('rmSrv'); if (box && WS_URL) { box.hidden = false; $('rmSrvTdm').addEventListener('click', () => casual.procurar('tdm')); $('rmSrvDm').addEventListener('click', () => casual.procurar('dm')); } }

  // botão "Ranqueada" da tela JOGAR (Plante a Bomba). O game.js liga/desliga o botão pelo nível (10).
  const pb = $('pbRank');
  if (pb) pb.addEventListener('click', () => { const ok = TESTE || (window.__mw && window.__mw.rankedOk && window.__mw.rankedOk()); if (ok) abrir(); });
  if (pb && TESTE) pb.disabled = false;
  window.MWRank = { abrir, fechar, svgElo, iconeDe, emblemaPerfil, estado: E, teste: TESTE, get online() { return !!WS_URL; }, get jogo3d() { return jogo3d; }, rede, casual };
  if (TESTE && Q.get('rkabrir') === '1') addEventListener('load', () => setTimeout(abrir, 300));
})();

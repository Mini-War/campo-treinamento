// Testes do "cérebro" da ranqueada (shared/ranque.js). Números de referência: docs/ranqueada/pesquisa_e_projeto.md, seção 6.
import test from 'node:test';
import assert from 'node:assert/strict';
import R from '../../shared/ranque.js';

const perto = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg || ''} esperava ${b} ± ${tol}, veio ${a}`);

test('Glicko-2: exemplo oficial do Glickman (1464,06 / 151,52 / 0,05999)', () => {
  const n = R.glicko2({ r: 1500, rd: 200, sigma: 0.06 }, [{ r: 1400, rd: 30, s: 1 }, { r: 1550, rd: 100, s: 0 }, { r: 1700, rd: 300, s: 0 }]);
  perto(n.r, 1464.06, 0.01, 'r');
  perto(n.rd, 151.52, 0.01, 'rd');
  perto(n.sigma, 0.05999, 0.00001, 'sigma');
});

test('Glicko-2: exemplos da tabela 6.3', () => {
  perto(R.glicko2({ r: 1400, rd: 300 }, [{ r: 1500, rd: 80, s: 1 }]).r, 1594, 1);
  perto(R.glicko2({ r: 1400, rd: 300 }, [{ r: 1500, rd: 80, s: 1 }]).rd, 234, 1);
  perto(R.glicko2({ r: 1400, rd: 300 }, [{ r: 1500, rd: 80, s: 0 }]).r, 1289, 1);
  perto(R.glicko2({ r: 1500, rd: 80 }, [{ r: 1500, rd: 80, s: 1 }]).r, 1517, 1);
  perto(R.glicko2({ r: 1500, rd: 80 }, [{ r: 1500, rd: 80, s: 0 }]).r, 1483, 1);
  perto(R.glicko2({ r: 1500, rd: 80 }, [{ r: 1700, rd: 80, s: 1 }]).r, 1526, 1);
  const t = R.glickoTcT([0, 1, 2, 3, 4, 5].map(i => ({ r: 1500, rd: 80, pontos: 10 - i })));
  perto(t[0].r, 1525, 1, '1º lugar TcT');
  assert.ok(t[5].r < 1500 && t[2].r > 1500 && t[3].r < 1500);
  perto(R.inativo({ r: 1500, rd: 60, sigma: 0.06 }, 30).rd, 83, 1, '30 dias parado');
  assert.equal(R.inativo({ r: 1500, rd: 340, sigma: 0.06 }, 999).rd, 350);
});

test('Glicko-2: RD nunca fica abaixo de 50 nem acima de 350; empate mexe pouco', () => {
  let p = { r: 1500, rd: 60, sigma: 0.06 };
  for (let i = 0; i < 200; i++) p = R.glicko2(p, [{ r: 1500, rd: 50, s: i % 2 }]);
  assert.ok(p.rd >= 50);
  const e = R.glicko2({ r: 1500, rd: 80 }, [{ r: 1500, rd: 80, s: 0.5 }]);
  perto(e.r, 1500, 0.01);
});

test('nota nova: 1400/300; com casual de 20+ partidas usa a casual (RD mínimo 200)', () => {
  assert.deepEqual(R.notaNova(), { r: 1400, rd: 300, sigma: 0.06 });
  assert.deepEqual(R.notaNova({ r: 1650, rd: 90, partidas: 30 }), { r: 1650, rd: 200, sigma: 0.06 });
  assert.equal(R.notaNova({ r: 1650, rd: 90, partidas: 10 }).r, 1400);
});

test('times: oponente composto; todos do time andam na mesma direção; o de RD alto anda mais', () => {
  const A = [{ r: 1500, rd: 80 }, { r: 1600, rd: 80 }, { r: 1400, rd: 250 }], B = [{ r: 1500, rd: 80 }, { r: 1500, rd: 80 }, { r: 1500, rd: 80 }];
  const op = R.composto(A); perto(op.r, 1500, 1e-9); perto(op.rd, Math.sqrt((80 * 80 * 2 + 250 * 250) / 3), 1e-9);
  const [nA, nB] = R.glickoTimes(A, B, 1);
  for (let i = 0; i < 3; i++) { assert.ok(nA[i].r > A[i].r); assert.ok(nB[i].r < B[i].r); }
  assert.ok(nA[2].r - 1400 > nA[0].r - 1500, 'RD alto sobe mais');
});

test('colocações com empate de pontos = colocação média', () => {
  assert.deepEqual(R.colocacoes([10, 7, 7, 3]), [1, 2.5, 2.5, 4]);
});

test('divisões, elos e nomes', () => {
  assert.equal(R.divisao(0), 0); assert.equal(R.divisao(99), 0); assert.equal(R.divisao(100), 1);
  assert.equal(R.divisao(2099), 20); assert.equal(R.divisao(2100), 21); assert.equal(R.divisao(9999), 21);
  assert.equal(R.nomeDivisao(0), 'Bronze I'); assert.equal(R.nomeDivisao(250), 'Bronze III');
  assert.equal(R.nomeDivisao(763), 'Ouro II'); assert.equal(R.nomeDivisao(1550), 'Mestre I'); assert.equal(R.nomeDivisao(1650), 'Mestre II');
  assert.equal(R.nomeDivisao(2350), 'Ápice');
  assert.equal(R.info(763).naDiv, 63); assert.equal(R.info(2350).naDiv, 250);
  assert.equal(R.ELOS.length, 8); assert.ok(!R.ELOS.some(e => /diamante/i.test(e.nome)), 'sem "Diamante" (é a moeda)');
});

test('PR alvo (referências da 6.4)', () => {
  assert.equal(R.prAlvo(1000, 80), 0);
  assert.equal(R.prAlvo(1500, 80), 700);
  assert.equal(R.prAlvo(1750, 80), 1050);
  assert.equal(R.prAlvo(2000, 80), 1400);
  assert.equal(R.prAlvo(2500, 80), 2100);
  assert.equal(R.prAlvo(1500, 180), 560, 'conta incerta mostra um pouco menos');
});

test('ΔPR: tabela pronta da Platina (6.4 item 4)', () => {
  const pr = 1000;
  for (const [dif, v, d] of [[400, 40, -5], [200, 30, -9], [0, 20, -19], [-200, 10, -29], [-400, 8, -39]]) {
    const r = (pr + dif) / 1.4 + 1000;
    assert.equal(R.deltaPR({ pr, r, rd: 80, resultado: 'v' }), v, 'vitória dif ' + dif);
    assert.equal(R.deltaPR({ pr, r, rd: 80, resultado: 'd' }), d, 'derrota dif ' + dif);
  }
});

test('ΔPR: base por elo com dif 0, bônus, empate e Todos contra todos', () => {
  const base = [[25, 12], [24, 14], [22, 17], [20, 19], [20, 20], [19, 21], [18, 22], [16, 22]];
  base.forEach(([v, d], e) => {
    const pr = Math.min(e * 300 + 150, 2200), r = pr / 1.4 + 1000;
    assert.equal(R.deltaPR({ pr, r, rd: 80, resultado: 'v' }), v, R.ELOS[e].nome);
    assert.equal(R.deltaPR({ pr, r, rd: 80, resultado: 'd' }), -d, R.ELOS[e].nome);
  });
  const pr = 1000, r = pr / 1.4 + 1000;
  assert.equal(R.deltaPR({ pr, r, rd: 80, resultado: 'd', bonus: 5 }), -14, 'perdeu sendo o melhor: −19 vira −14');
  assert.equal(R.deltaPR({ pr, r, rd: 80, resultado: 'v', bonus: 4 }), 24);
  assert.equal(R.deltaPR({ pr, r, rd: 80, resultado: 'e' }), 0);
  assert.equal(R.deltaPR({ pr, r: (pr + 400) / 1.4 + 1000, rd: 80, resultado: 'e' }), 5);
  assert.equal(R.deltaPR({ pr, r: (pr - 400) / 1.4 + 1000, rd: 80, resultado: 'e' }), -5);
  // TcT de 6: 1º = vitória cheia, último = derrota cheia, meio = fração
  assert.equal(R.deltaPR({ pr, r, rd: 80, colocacao: 1, N: 6 }), 20);
  assert.equal(R.deltaPR({ pr, r, rd: 80, colocacao: 6, N: 6 }), -19);
  assert.equal(R.deltaPR({ pr, r, rd: 80, colocacao: 3, N: 6 }), Math.round(0.2 * 20));
  assert.equal(R.deltaPR({ pr, r, rd: 80, colocacao: 3.5, N: 6 }), 0);
});

test('bônus de desempenho e impacto', () => {
  assert.equal(R.bonusDeRazao(1.1), 0); assert.equal(R.bonusDeRazao(1.2), 2); assert.equal(R.bonusDeRazao(1.5), 4); assert.equal(R.bonusDeRazao(2.5), 5);
  assert.equal(R.impacto({ abates: 10, assistencias: 2, dano: 1000, mortes: 5 }, 'batalha'), 10 + 1 + 10 - 1.5);
  assert.equal(R.impacto({ abates: 3, plantou: 1, desarmou: 1, abriu: 2 }, 'bomba'), 3 + 1 + 1.5 + 1);
  assert.deepEqual(R.razoes([0, 0]), [1, 1]);
  assert.deepEqual(R.razoes([3, 1]), [1.5, 0.5]);
});

test('proteção: imunidade de promoção, escudos, queda para 70, Bronze I piso 0, Ápice', () => {
  // sobe de Prata III para Ouro I: imunidade 3 + 2 escudos
  let a = R.aplicarPR({ pr: 590, escudos: 0, imunidade: 0, prMax: 590 }, 22);
  assert.equal(a.estado.pr, 612); assert.deepEqual(a.eventos, ['subiu', 'subiuElo']);
  assert.equal(a.estado.imunidade, 3); assert.equal(a.estado.escudos, 2);
  // 3 derrotas grandes com imunidade: fica em 600
  let s = a.estado;
  for (let i = 0; i < 3; i++) { const b = R.aplicarPR(s, -40); s = b.estado; assert.equal(s.pr, Math.max(600, s.pr)); }
  assert.equal(s.pr, 600); assert.equal(s.imunidade, 0); assert.equal(s.escudos, 2);
  // agora gasta os 2 escudos
  let b = R.aplicarPR(s, -17); assert.deepEqual(b.eventos, ['escudo']); assert.equal(b.estado.pr, 600); assert.equal(b.estado.escudos, 1);
  b = R.aplicarPR(b.estado, -17); assert.equal(b.estado.escudos, 0); assert.equal(b.estado.pr, 600);
  // sem escudo: cai para Prata III com 70
  b = R.aplicarPR(b.estado, -17); assert.equal(b.estado.pr, 570); assert.deepEqual(b.eventos, ['caiu', 'caiuElo']);
  // ganhar pontos de novo na mesma divisão não devolve escudos
  let c = R.aplicarPR({ pr: 650, escudos: 0, imunidade: 0 }, 20); assert.equal(c.estado.escudos, 0);
  // divisão II/III não tem escudo: cai direto
  c = R.aplicarPR({ pr: 705, escudos: 2, imunidade: 0 }, -17); assert.equal(c.estado.pr, 670);
  // Bronze I: piso 0
  c = R.aplicarPR({ pr: 5, escudos: 0, imunidade: 0 }, -12); assert.equal(c.estado.pr, 0); assert.deepEqual(c.eventos, []);
  // Ápice: sem imunidade; cai para Lenda III com 70
  c = R.aplicarPR({ pr: 2090, escudos: 0, imunidade: 0 }, 18); assert.ok(c.eventos.includes('apice')); assert.equal(c.estado.imunidade, 0);
  c = R.aplicarPR({ pr: 2105, escudos: 0, imunidade: 0 }, -22); assert.equal(c.estado.pr, 2070);
  // prMax guarda o maior
  c = R.aplicarPR({ pr: 900, prMax: 1000, escudos: 0, imunidade: 0 }, 20); assert.equal(c.estado.prMax, 1000);
});

test('posicionamento: teto Platina III, início da divisão + 50, piso por temporada anterior', () => {
  assert.equal(R.prPosicionamento(763), 750);
  assert.equal(R.prPosicionamento(2000), 1150);
  assert.equal(R.prPosicionamento(0), 50);
  assert.equal(R.prPosicionamento(300, 6, 1700), 1250, 'Lenda na temporada passada com nota alta: não começa abaixo de Cristal');
  assert.equal(R.prPosicionamento(300, 6, 1300), 350, 'nota baixa: sem piso');
  assert.equal(R.ranqueNovo().posRest, 5); assert.equal(R.ranqueNovo(true).posRest, 3);
});

test('temporada, decaimento e prêmios', () => {
  assert.deepEqual(R.reinicioTemporada({ r: 2000, rd: 60, sigma: 0.06 }), { r: 1900, rd: 130, sigma: 0.06 });
  assert.equal(R.decaimento(1400, 100), 1400, 'Cristal não perde');
  assert.equal(R.decaimento(1900, 14), 1900);
  assert.equal(R.decaimento(1900, 16), 1850);
  assert.equal(R.decaimento(1600, 60), 1500, 'para em Mestre I');
  assert.ok(R.apiceNoPlacar(6)); assert.ok(!R.apiceNoPlacar(7));
  assert.equal(R.premiosDe(0, 4).length, 0);
  assert.equal(R.premiosDe(0, 5).length, 1);
  assert.equal(R.premiosDe(1850, 5).length, 7);
});

test('abandono, recusa, honra e requisitos', () => {
  assert.deepEqual(R.punicaoAbandono(1), { pr: -15, minutos: 10, honra: -10 });
  assert.equal(R.punicaoAbandono(2).minutos, 30); assert.equal(R.punicaoAbandono(3).minutos, 120); assert.equal(R.punicaoAbandono(9).minutos, 1440);
  assert.equal(R.punicaoAbandono(4).honra, -20);
  assert.deepEqual(R.punicaoRecusa(1), { minutos: 2, honra: -2 }); assert.equal(R.punicaoRecusa(5).minutos, 15);
  assert.equal(R.honraDepois(100, 1), 100); assert.equal(R.honraDepois(5, -10), 0);
  assert.deepEqual(R.podeRanqueada({ nivel: 9, honra: 100 }), { ok: false, motivo: 'nivel' });
  assert.equal(R.podeRanqueada({ nivel: 10, convidado: true }).motivo, 'login');
  assert.equal(R.podeRanqueada({ nivel: 10, honra: 49 }).motivo, 'honra');
  assert.equal(R.podeRanqueada({ nivel: 10, honra: 80, punidoAte: 2000 }, 1000).motivo, 'punido');
  assert.ok(R.podeRanqueada({ nivel: 12, honra: 50 }).ok);
});

test('grupos: tamanhos, diferença de divisões, Lenda só solo/dupla, honra e r_grupo', () => {
  assert.equal(R.podeAgrupar([{ idx: 3 }, { idx: 3 }], 'duelo1').motivo, 'tamanho');
  assert.equal(R.podeAgrupar([{ idx: 3 }, { idx: 3 }, { idx: 3 }, { idx: 3 }], 'bomba').motivo, 'tamanho');
  assert.ok(R.podeAgrupar([{ idx: 0 }, { idx: 6 }], 'bomba').ok);
  assert.equal(R.podeAgrupar([{ idx: 0 }, { idx: 7 }], 'bomba').motivo, 'diferenca');
  assert.ok(R.podeAgrupar([{ idx: 12 }, { idx: 9 }], 'batalha').ok);
  assert.equal(R.podeAgrupar([{ idx: 13 }, { idx: 9 }], 'batalha').motivo, 'diferenca');
  assert.equal(R.podeAgrupar([{ idx: 18 }, { idx: 17 }, { idx: 17 }], 'bomba').motivo, 'lenda');
  assert.ok(R.podeAgrupar([{ idx: 18 }, { idx: 17 }], 'bomba').ok);
  assert.equal(R.podeAgrupar([{ idx: 3, honra: 60 }, { idx: 3 }], 'bomba').motivo, 'honra');
  assert.equal(R.podeAgrupar([0, 1, 2, 3, 10].map(idx => ({ idx })), 'bomba').fator, 0.75);
  assert.equal(R.podeAgrupar([0, 1, 2, 3, 4].map(idx => ({ idx })), 'bomba').fator, 1);
  assert.equal(R.rGrupo([1500]), 1500);
  assert.equal(R.rGrupo([1400, 1600]), 1500 + 50 + 15);
});

test('matchmaking: janela que abre, chance de vitória, formatos e horário', () => {
  assert.equal(R.janela(0), 75); assert.equal(R.janela(10), 175); assert.equal(R.janela(60), 350); assert.equal(R.janela(89), 350);
  assert.equal(R.janela(90), 500); assert.equal(R.janela(200), 500);
  assert.ok(R.combinam(1500, 0, 1570, 30)); assert.ok(!R.combinam(1500, 0, 1580, 30));
  perto(R.chanceVitoria(1500, 1500), 0.5, 1e-9); perto(R.chanceVitoria(1600, 1500), 0.64, 0.01);
  assert.ok(R.equilibrada(0.6, 0)); assert.ok(!R.equilibrada(0.68, 0)); assert.ok(R.equilibrada(0.68, 120));
  // filas v2: Plante a Bomba é sempre 5x5 e a Batalha sempre 4x4, por mais que a espera seja longa (nunca 4x4/3x3 na Bomba)
  for (const t of [0, 120, 200, 900]) { assert.equal(R.tamanhoTime('bomba', t), 5); assert.equal(R.tamanhoTime('batalha', t), 4); }
  assert.equal(R.tamanhoTime('duelo1', 0), 0); assert.equal(R.tamanhoTime('equipe', 0), 0, 'Equipe saiu da ranqueada (virou casual)');
  assert.deepEqual(R.FILAS, ['bomba', 'duelo1', 'duelo3', 'batalha']);
  assert.ok(R.ehDuelo('duelo1') && R.ehDuelo('duelo3') && !R.ehDuelo('batalha') && !R.ehDuelo('duelo'));
  assert.equal(R.tctMinimo(10), 6); assert.equal(R.tctMinimo(60), 4);
  // 2027-01-04 é segunda-feira. 12h UTC = 9h em Brasília: fechada, abre às 19h (22h UTC)
  const seg = R.horarioRanqueada('batalha', Date.UTC(2027, 0, 4, 12));
  assert.equal(seg.aberta, false); assert.equal(seg.proxima, Date.UTC(2027, 0, 4, 22));
  assert.ok(R.horarioRanqueada('batalha', Date.UTC(2027, 0, 4, 23)).aberta, '20h em Brasília');
  assert.ok(R.horarioRanqueada('duelo1', Date.UTC(2027, 0, 4, 12)).aberta, 'Duelo o dia todo');
  assert.ok(R.horarioRanqueada('duelo3', Date.UTC(2027, 0, 4, 12)).aberta, 'Duelo 3ª pessoa o dia todo');
  assert.ok(R.horarioRanqueada('bomba', Date.UTC(2027, 0, 2, 18)).aberta, 'sábado 15h');
  // sábado 2h da manhã em Brasília → abre sábado 14h
  assert.equal(R.horarioRanqueada('bomba', Date.UTC(2027, 0, 2, 5)).proxima, Date.UTC(2027, 0, 2, 17));
});

test('dividir times: testa as 126 divisões de 10 solos; grupos ficam juntos; mesmo aparelho no mesmo lado', () => {
  const solos = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => ({ id: 'p' + i, rs: [1400 + i * 20] }));
  const d = R.dividirTimes(solos, 5);
  assert.equal(d.A.length + d.B.length, 10);
  // força bruta independente: o melhor custo possível
  let melhor = Infinity;
  for (let m = 0; m < 1024; m++) { if (popcount(m) !== 5) continue; let sa = 0, sb = 0, ma = 0, mb = 0; solos.forEach((s, i) => { if (m >> i & 1) { sa += s.rs[0]; ma = Math.max(ma, s.rs[0]); } else { sb += s.rs[0]; mb = Math.max(mb, s.rs[0]); } }); melhor = Math.min(melhor, Math.abs(sa - sb) + 0.5 * Math.abs(ma - mb)); }
  assert.equal(d.custo, melhor);
  assert.ok(d.E > 0.45 && d.E < 0.55);
  const comGrupo = [{ id: 'g', rs: [1700, 1700, 1700] }, { id: 'a', rs: [1500] }, { id: 'b', rs: [1500] }, { id: 'c', rs: [1600] }, { id: 'd', rs: [1600] }, { id: 'e', rs: [1600] }, { id: 'f', rs: [1600] }, { id: 'h', rs: [1550] }];
  const d2 = R.dividirTimes(comGrupo, 5);
  assert.ok(d2.A.includes('g') || d2.B.includes('g'));
  const lado = d2.A.includes('g') ? d2.A : d2.B; assert.equal(lado.length, 3, 'grupo de 3 + 2 solos');
  const ap = [{ id: 'x', rs: [1500], aparelhos: ['h1'] }, { id: 'y', rs: [1500], aparelhos: ['h1'] }, { id: 'z', rs: [1500] }, { id: 'w', rs: [1500] }];
  const d3 = R.dividirTimes(ap, 2);
  assert.ok((d3.A.includes('x') && d3.A.includes('y')) || (d3.B.includes('x') && d3.B.includes('y')));
  assert.equal(R.dividirTimes([{ id: 'x', rs: [1] }], 5), null);
});
function popcount(m) { let n = 0; while (m) { n += m & 1; m >>= 1; } return n; }

test('anti-abuso: mesmo adversário, X1 suspeito, smurf', () => {
  assert.deepEqual(R.fatorMesmoAdversario(3), { pr: 1, mmr: true });
  assert.deepEqual(R.fatorMesmoAdversario(4), { pr: 0.5, mmr: true });
  assert.deepEqual(R.fatorMesmoAdversario(6), { pr: 0, mmr: false });
  assert.ok(R.x1ParaRevisao(40, 0, 300)); assert.ok(!R.x1ParaRevisao(90, 0, 300)); assert.ok(!R.x1ParaRevisao(40, 50, 300));
  assert.equal(R.rdMinSmurf({ partidas: 8, vitorias10: 7, razaoMedia10: 1 }), 150);
  assert.equal(R.rdMinSmurf({ partidas: 8, vitorias10: 3, razaoMedia10: 1.7 }), 150);
  assert.equal(R.rdMinSmurf({ partidas: 8, vitorias10: 3, razaoMedia10: 1 }), 50);
  assert.equal(R.rdMinSmurf({ partidas: 20, vitorias10: 10, razaoMedia10: 3 }), 50);
});

const veterano = (pr, r = pr / 1.4 + 1000) => ({ mmr: { r, rd: 80, sigma: 0.06, partidas: 50 }, ranque: { ...R.ranqueNovo(), posRest: 0, pr, prMax: pr } });

test('partida inteira: X1', () => {
  const out = R.calcularPartida({ fila: 'duelo1', vencedor: 'a', duracaoS: 200, jogadores: [{ id: 'a', time: 0, ...veterano(1000) }, { id: 'b', time: 1, ...veterano(1000) }] });
  const [a, b] = out.jogadores;
  assert.equal(a.resultado, 'v'); assert.equal(b.resultado, 'd');
  assert.equal(a.delta, 20); assert.equal(b.delta, -19);
  assert.equal(a.prDepois, 1020); assert.equal(b.prDepois, 970, 'estava no início da Platina II: cai para Platina I com 70');
  assert.ok(a.mmr.r > b.mmr.r); assert.equal(a.mmr.partidas, 51);
  assert.equal(a.ranque.vitorias, 1); assert.equal(b.ranque.derrotas, 1);
});

test('partida inteira: posicionamento (5 partidas, elo "?" até o fim, sem bônus/proteção)', () => {
  let a = { mmr: R.notaNova(), ranque: R.ranqueNovo() }, b = { mmr: R.notaNova(), ranque: R.ranqueNovo() };
  for (let i = 0; i < 5; i++) {
    const o = R.calcularPartida({ fila: 'duelo1', vencedor: 'a', duracaoS: 200, jogadores: [{ id: 'a', time: 0, ...a }, { id: 'b', time: 1, ...b }] });
    a = o.jogadores[0]; b = o.jogadores[1];
    assert.equal(a.delta, 0);
    if (i < 4) assert.deepEqual(a.eventos, ['posicionamento']);
  }
  assert.ok(a.eventos.includes('posicionado'));
  assert.equal(a.ranque.posRest, 0);
  assert.ok(a.ranque.pr > b.ranque.pr, 'quem venceu as 5 começa mais alto');
  assert.ok(a.ranque.pr <= 1150, 'teto Platina III');
  assert.equal(a.ranque.pr % 100, 50);
});

test('partida inteira: Equipe com bônus, abandono e colegas de quem abandonou', () => {
  const j = (id, time, st, extra = {}) => ({ id, time, stats: st, ...veterano(1000), ...extra });
  const out = R.calcularPartida({
    fila: 'batalha', vencedor: 'a', duracaoS: 480, jogadores: [
      j('a1', 0, { abates: 20, dano: 2000, mortes: 5 }), j('a2', 0, { abates: 5, dano: 500, mortes: 8 }),
      j('b1', 1, { abates: 18, dano: 1900, mortes: 6 }), j('b2', 1, { abates: 0, dano: 50, mortes: 3 }, { abandonou: true, abandonoCedo: true, abandonos7d: 2 }),
    ],
  });
  const [a1, a2, b1, b2] = out.jogadores;
  assert.ok(a1.bonus >= 4 && a1.delta === 20 + a1.bonus);
  assert.equal(a2.bonus, 0);
  assert.ok(b1.eventos.includes('colegaAbandonou'));
  assert.equal(b1.delta, Math.round(-Math.max(5, 19 - b1.bonus) * 0.5));
  assert.equal(b2.delta, -19 - 15); assert.equal(b2.bonus, 0);
  assert.deepEqual(b2.punicao, { pr: -15, minutos: 30, honra: -10 });
});

test('partida inteira: Todos contra todos (colocação) e mesmo adversário no X1', () => {
  const js = [10, 8, 8, 5, 3, 1].map((pontos, i) => ({ id: 'p' + i, pontos, ...veterano(1000) }));
  const out = R.calcularPartida({ fila: 'duelo1', modo: 'tct', duracaoS: 300, jogadores: js }).jogadores;
  assert.equal(out[0].delta, 20); assert.equal(out[5].delta, -19);
  assert.equal(out[1].colocacao, 2.5); assert.equal(out[1].delta, out[2].delta);
  assert.ok(out[0].mmr.r > out[3].mmr.r);
  const x = R.calcularPartida({ fila: 'duelo1', vencedor: 'a', duracaoS: 200, jogadores: [{ id: 'a', time: 0, mesmoAdv: 6, ...veterano(1000) }, { id: 'b', time: 1, mesmoAdv: 6, ...veterano(1000) }] }).jogadores;
  assert.equal(x[0].delta, 0); assert.equal(x[0].mmr.r, veterano(1000).mmr.r);
  const y = R.calcularPartida({ fila: 'duelo1', vencedor: 'a', duracaoS: 200, jogadores: [{ id: 'a', time: 0, mesmoAdv: 4, ...veterano(1000) }, { id: 'b', time: 1, mesmoAdv: 4, ...veterano(1000) }] }).jogadores;
  assert.equal(y[0].delta, 10);
  const an = R.calcularPartida({ fila: 'duelo1', vencedor: 'anulada', jogadores: [{ id: 'a', ...veterano(500) }, { id: 'b', ...veterano(500) }] });
  assert.ok(an.anulada); assert.equal(an.jogadores[0].ranque.pr, 500);
});

test('validar relatório: recusa números impossíveis e partida curta', () => {
  const id = '11111111-2222-3333-4444-555555555555';
  assert.deepEqual(R.validarRelatorio({ id, fila: 'duelo1', vencedor: 'a', duracaoS: 120, jogadores: [{ id: 'a' }, { id: 'b' }] }), []);
  assert.ok(R.validarRelatorio({ id, fila: 'duelo1', vencedor: 'a', duracaoS: 20, jogadores: [{ id: 'a' }, { id: 'b' }] }).includes('curta'));
  assert.deepEqual(R.validarRelatorio({ id, fila: 'duelo1', vencedor: 'a', duracaoS: 20, jogadores: [{ id: 'a', abandonou: true }, { id: 'b' }] }), []);
  assert.ok(R.validarRelatorio({ id: 'x', fila: 'nada', vencedor: 'a', jogadores: [] }).length >= 3);
  assert.ok(R.validarRelatorio({ id, fila: 'batalha', vencedor: 'a', duracaoS: 500, jogadores: [{ id: 'a', stats: { abates: -1 } }, { id: 'b' }] }).includes('stats:abates'));
  assert.ok(R.validarRelatorio({ id, fila: 'batalha', vencedor: 'a', duracaoS: 500, jogadores: [{ id: 'a' }, { id: 'a' }] }).includes('jogador'));
  // filas v2: Duelo 3ª pessoa vale igual ao 1ª; Batalha precisa de 4 rodadas; as filas antigas (duelo/equipe) não valem mais
  assert.deepEqual(R.validarRelatorio({ id, fila: 'duelo3', vencedor: 'b', duracaoS: 90, jogadores: [{ id: 'a' }, { id: 'b' }] }), []);
  assert.ok(R.validarRelatorio({ id, fila: 'batalha', vencedor: 'a', rodadas: 3, jogadores: [{ id: 'a' }, { id: 'b' }] }).includes('curta'));
  assert.deepEqual(R.validarRelatorio({ id, fila: 'batalha', vencedor: 'a', rodadas: 5, jogadores: [{ id: 'a' }, { id: 'b' }] }), []);
  for (const f of ['duelo', 'equipe']) assert.ok(R.validarRelatorio({ id, fila: f, vencedor: 'a', duracaoS: 500, jogadores: [{ id: 'a' }, { id: 'b' }] }).includes('fila'));
});

test('simulação: jogador bom de verdade sai do Bronze e chega perto do lugar certo', () => {
  // nota real 1750 (lugar certo ≈ Platina II, 1050 PR). Joga contra adversários da própria faixa de PR.
  let rng = 7; const rand = () => ((rng = (rng * 1103515245 + 12345) % 2147483648) / 2147483648);
  let me = { mmr: R.notaNova(), ranque: R.ranqueNovo() }, n = 0;
  while (n < 200) {
    n++;
    const opR = (me.ranque.posRest > 0 ? me.mmr.r : me.ranque.pr / 1.4 + 1000);
    const vence = rand() < R.chanceVitoria(1750, opR);
    const o = R.calcularPartida({ fila: 'duelo1', vencedor: vence ? 'a' : 'b', duracaoS: 200, jogadores: [{ id: 'me', time: 0, ...me }, { id: 'op', time: 1, mmr: { r: opR, rd: 80 }, ranque: { ...R.ranqueNovo(), posRest: 0, pr: 500 } }] });
    me = o.jogadores[0];
  }
  assert.ok(me.mmr.r > 1650 && me.mmr.r < 1850, 'nota perto de 1750: ' + me.mmr.r);
  assert.ok(me.ranque.pr > 850, 'PR subiu: ' + me.ranque.pr);
});

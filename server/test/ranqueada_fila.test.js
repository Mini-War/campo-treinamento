// Fila da ranqueada (server/src/ranqueada/fila.js) com relógio de mentira e jogadores simulados.
import test from 'node:test';
import assert from 'node:assert/strict';
import R from '../../shared/ranque.js';
import { Fila } from '../src/ranqueada/fila.js';

const jog = (uid, r = 1500, extra = {}) => { const o = { r: {}, rd: {}, idx: {} }; for (const f of R.FILAS) { o.r[f] = r; o.rd[f] = 80; o.idx[f] = R.divisao(R.prAlvo(r, 80)); } return { uid, ...o, honra: 100, aparelho: 'ap_' + uid, ...extra }; };
function montar(o = {}) {
  let agora = 1_000_000;
  const ev = { prop: [], partidas: [], canc: [], casual: [], upd: [] };
  const f = new Fila({ now: () => agora, aberta: () => true, filasAtivas: ['duelo1', 'duelo3', 'batalha', 'bomba'], ...o,
    onProposta: p => ev.prop.push(p), onPartida: p => ev.partidas.push(p), onCancelada: (p, m, v, c) => ev.canc.push({ p, m, v, c }), onCasual: b => ev.casual.push(b), onAtualiza: (b, i) => ev.upd.push(i) });
  return { f, ev, passar: s => { for (let i = 0; i < s / 2; i++) { agora += 2000; f.tick(); } }, get agora() { return agora; } };
}

test('X1: dois parecidos fecham logo; aceitar nos 15 s cria a partida', () => {
  const { f, ev, passar } = montar();
  assert.ok(f.entrar({ filas: ['duelo1'], jogadores: [jog('a', 1500)] }).ok);
  assert.ok(f.entrar({ filas: ['duelo1'], jogadores: [jog('b', 1550)] }).ok);
  passar(2);
  assert.equal(ev.prop.length, 1); const p = ev.prop[0];
  assert.equal(p.modo, 'x1'); assert.deepEqual(p.uids.sort(), ['a', 'b']);
  assert.equal(f.bilhetes.size, 0, 'saem da fila enquanto decidem');
  f.responder(p.id, 'a', true); assert.equal(ev.partidas.length, 0);
  f.responder(p.id, 'b', true); assert.equal(ev.partidas.length, 1);
  assert.equal(f.confrontos24h('a', 'b'), 1);
});

test('janela abre com o tempo: 1500 x 1800 só combinam depois de ~23 s', () => {
  const { f, ev, passar } = montar();
  f.entrar({ filas: ['duelo1'], jogadores: [jog('a', 1500)] }); f.entrar({ filas: ['duelo1'], jogadores: [jog('b', 1800)] });
  passar(20); assert.equal(ev.prop.length, 0);
  passar(6); assert.equal(ev.prop.length, 1);
});

test('recusar ou não responder: o culpado é punido e o outro volta NO MESMO LUGAR', () => {
  const { f, ev, passar } = montar();
  f.entrar({ filas: ['duelo1'], jogadores: [jog('a')] });
  const entrouA = [...f.bilhetes.values()][0].entrouEm;
  passar(10);
  f.entrar({ filas: ['duelo1'], jogadores: [jog('b')] });
  passar(2);
  const p = ev.prop[0]; f.responder(p.id, 'a', true);
  passar(16);   // b não respondeu
  assert.equal(ev.canc.length, 1); assert.deepEqual(ev.canc[0].c, ['b']); assert.equal(ev.canc[0].m, 'tempo');
  assert.equal(f.bilhetes.size, 1); assert.equal([...f.bilhetes.values()][0].entrouEm, entrouA, 'a mantém o tempo de espera');
  // recusa direta
  f.entrar({ filas: ['duelo1'], jogadores: [jog('c')] }); passar(2);
  const p2 = ev.prop[1]; f.responder(p2.id, 'c', false);
  assert.equal(ev.canc[1].m, 'recusou'); assert.deepEqual(ev.canc[1].c, ['c']);
});

test('mesmo aparelho nunca se enfrenta; 5 confrontos em 24 h bloqueiam o par', () => {
  const { f, ev, passar } = montar();
  f.entrar({ filas: ['duelo1'], jogadores: [jog('a', 1500, { aparelho: 'h1' })] }); f.entrar({ filas: ['duelo1'], jogadores: [jog('b', 1500, { aparelho: 'h1' })] });
  passar(10); assert.equal(ev.prop.length, 0);
  const g = montar();
  for (let i = 0; i < 5; i++) g.f.anotarConfronto('x', 'y');
  g.f.entrar({ filas: ['duelo1'], jogadores: [jog('x')] }); g.f.entrar({ filas: ['duelo1'], jogadores: [jog('y')] });
  g.passar(10); assert.equal(g.ev.prop.length, 0);
});

test('várias filas ao mesmo tempo: a primeira que fecha leva e o bilhete sai das outras', () => {
  const { f, ev, passar } = montar();
  f.entrar({ filas: ['batalha', 'duelo1'], jogadores: [jog('a')] });
  for (const u of ['b', 'c', 'd', 'e', 'f', 'g', 'h']) f.entrar({ filas: ['batalha'], jogadores: [jog(u, 1500 + u.charCodeAt(0))] });
  f.entrar({ filas: ['duelo1'], jogadores: [jog('z')] });
  passar(2);
  assert.equal(ev.prop.length, 1, 'o X1 a×z fecha (Duelo é conferido primeiro) e "a" sai da fila da Batalha');
  assert.deepEqual(ev.prop[0].uids.sort(), ['a', 'z']);
  assert.ok(![...f.bilhetes.values()].some(b => b.jogadores[0].uid === 'a'));
  // sem o "a" sobram 7 na Batalha: a Batalha é sempre 4x4, então ninguém fecha, por mais que esperem
  passar(300);
  assert.ok(!ev.prop.find(p => p.fila === 'batalha'), 'nunca 3x3');
  f.entrar({ filas: ['batalha'], jogadores: [jog('i', 1550)] });
  passar(4);
  assert.equal(ev.prop.find(p => p.fila === 'batalha').formato, '4x4');
});

test('Duelo 1ª e 3ª pessoa: filas e elos separados; quem procura nas duas fecha na primeira que achar', () => {
  const { f, ev, passar } = montar();
  f.entrar({ filas: ['duelo1'], jogadores: [jog('a')] });
  f.entrar({ filas: ['duelo3'], jogadores: [jog('b')] });
  passar(4); assert.equal(ev.prop.length, 0, '1ª pessoa não enfrenta 3ª pessoa');
  f.entrar({ filas: ['duelo3'], jogadores: [jog('c')] });
  passar(2); assert.equal(ev.prop.length, 1); assert.equal(ev.prop[0].fila, 'duelo3'); assert.deepEqual(ev.prop[0].uids.sort(), ['b', 'c']);
  // a nota usada é a da fila: forte no duelo1, novato no duelo3
  const g = montar();
  const forte = u => ({ ...jog(u), r: { duelo1: 2200, duelo3: 1500, bomba: 1500, batalha: 1500 } });
  g.f.entrar({ filas: ['duelo3'], jogadores: [forte('x')] }); g.f.entrar({ filas: ['duelo3'], jogadores: [jog('y', 1500)] });
  g.passar(2); assert.equal(g.ev.prop.length, 1, 'no Duelo 3ª pessoa os dois têm 1500');
});

test('Batalha: 4x4 com times equilibrados; nunca diminui com a espera; grupos ficam juntos', () => {
  const { f, ev, passar } = montar();
  const rs = [1400, 1450, 1500, 1520, 1540, 1560, 1600, 1650];
  rs.forEach((r, i) => f.entrar({ filas: ['batalha'], jogadores: [jog('p' + i, r)] }));
  passar(2); assert.equal(ev.prop.length, 0, 'janela ainda pequena (75 + 10·t)');
  passar(20);
  assert.equal(ev.prop.length, 1); const p = ev.prop[0];
  assert.equal(p.formato, '4x4'); assert.ok(p.E >= 0.42 && p.E <= 0.58, 'E = ' + p.E);
  const sA = p.uids.filter(u => p.time[u] === 0), sB = p.uids.filter(u => p.time[u] === 1);
  assert.equal(sA.length, 4); assert.equal(sB.length, 4);
  // 6 jogadores: antes fechava 3x3 depois de 90 s; agora espera até ter 8
  const g = montar();
  for (let i = 0; i < 6; i++) g.f.entrar({ filas: ['batalha'], jogadores: [jog('q' + i, 1500)] });
  g.passar(400); assert.equal(g.ev.prop.length, 0);
  // dupla + 6 solos: 4x4 com a dupla no mesmo time
  const h = montar();
  h.f.entrar({ filas: ['batalha'], jogadores: [jog('d1'), jog('d2')] });
  for (let i = 0; i < 6; i++) h.f.entrar({ filas: ['batalha'], jogadores: [jog('s' + i)] });
  h.passar(4);
  const q = h.ev.prop[0]; assert.equal(q.formato, '4x4'); assert.equal(q.time.d1, q.time.d2);
});

test('Plante a Bomba ranqueada: só 5x5 (nunca 4x4 nem 3x3)', () => {
  const { f, ev, passar } = montar();
  for (let i = 0; i < 8; i++) f.entrar({ filas: ['bomba'], jogadores: [jog('b' + i, 1500)] });
  passar(600); assert.equal(ev.prop.length, 0, '8 jogadores não fecham 4x4');
  f.entrar({ filas: ['bomba'], jogadores: [jog('b8', 1500)] }); f.entrar({ filas: ['bomba'], jogadores: [jog('b9', 1500)] });
  passar(4); assert.equal(ev.prop.length, 1); assert.equal(ev.prop[0].formato, '5x5');
});

test('grupo: Duelo só solo; diferença grande recusada; Bomba não aceita grupo de 4', () => {
  const { f } = montar();
  assert.equal(f.entrar({ filas: ['duelo1'], jogadores: [jog('a'), jog('b')] }).motivo, 'grupo_tamanho');
  assert.equal(f.entrar({ filas: ['batalha'], jogadores: [jog('a', 1000), jog('b', 2000)] }).motivo, 'grupo_diferenca');
  assert.equal(f.entrar({ filas: ['bomba'], jogadores: [jog('a'), jog('b'), jog('c'), jog('d')] }).motivo, 'grupo_tamanho');
  assert.ok(f.entrar({ filas: ['bomba'], jogadores: [jog('a'), jog('b'), jog('c')] }).ok);
  assert.equal(f.entrar({ filas: ['duelo1'], jogadores: [jog('a')] }).motivo, 'ja_na_fila');
});

test('Todos contra todos: 6 fecham já; 4 só depois de 60 s', () => {
  const { f, ev, passar } = montar();
  for (let i = 0; i < 4; i++) f.entrar({ filas: ['duelo1'], modos: ['tct'], jogadores: [jog('t' + i, 1500 + i * 10)] });
  passar(50); assert.equal(ev.prop.length, 0);
  passar(12); assert.equal(ev.prop.length, 1); assert.equal(ev.prop[0].formato, 'ffa4');
});

test('horário da ranqueada e filas desligadas; 180 s sem partida oferece casual', () => {
  const { f } = montar({ aberta: fila => fila === 'duelo1', filasAtivas: ['duelo1', 'batalha'] });
  assert.equal(f.entrar({ filas: ['batalha'], jogadores: [jog('a')] }).motivo, 'fechada');
  assert.equal(f.entrar({ filas: ['bomba'], jogadores: [jog('a')] }).motivo, 'em_breve');
  const r = f.entrar({ filas: ['batalha', 'duelo1'], jogadores: [jog('a')] });
  assert.ok(r.ok); assert.deepEqual(r.filas, ['duelo1']);
  const g = montar();
  g.f.entrar({ filas: ['duelo1'], jogadores: [jog('s')] });
  g.passar(178); assert.equal(g.ev.casual.length, 0);
  g.passar(4); assert.equal(g.ev.casual.length, 1);
  assert.ok(g.ev.upd.at(-1).janela === 500 && g.ev.upd.at(-1).s >= 180);
});

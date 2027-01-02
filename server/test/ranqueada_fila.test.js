// Fila da ranqueada (server/src/ranqueada/fila.js) com relógio de mentira e jogadores simulados.
import test from 'node:test';
import assert from 'node:assert/strict';
import R from '../../shared/ranque.js';
import { Fila } from '../src/ranqueada/fila.js';

const jog = (uid, r = 1500, extra = {}) => ({ uid, r: { duelo: r, equipe: r, bomba: r }, rd: { duelo: 80, equipe: 80, bomba: 80 }, idx: { duelo: R.divisao(R.prAlvo(r, 80)), equipe: R.divisao(R.prAlvo(r, 80)), bomba: R.divisao(R.prAlvo(r, 80)) }, honra: 100, aparelho: 'ap_' + uid, ...extra });
function montar(o = {}) {
  let agora = 1_000_000;
  const ev = { prop: [], partidas: [], canc: [], casual: [], upd: [] };
  const f = new Fila({ now: () => agora, aberta: () => true, filasAtivas: ['duelo', 'equipe', 'bomba'], ...o,
    onProposta: p => ev.prop.push(p), onPartida: p => ev.partidas.push(p), onCancelada: (p, m, v, c) => ev.canc.push({ p, m, v, c }), onCasual: b => ev.casual.push(b), onAtualiza: (b, i) => ev.upd.push(i) });
  return { f, ev, passar: s => { for (let i = 0; i < s / 2; i++) { agora += 2000; f.tick(); } }, get agora() { return agora; } };
}

test('X1: dois parecidos fecham logo; aceitar nos 15 s cria a partida', () => {
  const { f, ev, passar } = montar();
  assert.ok(f.entrar({ filas: ['duelo'], jogadores: [jog('a', 1500)] }).ok);
  assert.ok(f.entrar({ filas: ['duelo'], jogadores: [jog('b', 1550)] }).ok);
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
  f.entrar({ filas: ['duelo'], jogadores: [jog('a', 1500)] }); f.entrar({ filas: ['duelo'], jogadores: [jog('b', 1800)] });
  passar(20); assert.equal(ev.prop.length, 0);
  passar(6); assert.equal(ev.prop.length, 1);
});

test('recusar ou não responder: o culpado é punido e o outro volta NO MESMO LUGAR', () => {
  const { f, ev, passar } = montar();
  f.entrar({ filas: ['duelo'], jogadores: [jog('a')] });
  const entrouA = [...f.bilhetes.values()][0].entrouEm;
  passar(10);
  f.entrar({ filas: ['duelo'], jogadores: [jog('b')] });
  passar(2);
  const p = ev.prop[0]; f.responder(p.id, 'a', true);
  passar(16);   // b não respondeu
  assert.equal(ev.canc.length, 1); assert.deepEqual(ev.canc[0].c, ['b']); assert.equal(ev.canc[0].m, 'tempo');
  assert.equal(f.bilhetes.size, 1); assert.equal([...f.bilhetes.values()][0].entrouEm, entrouA, 'a mantém o tempo de espera');
  // recusa direta
  f.entrar({ filas: ['duelo'], jogadores: [jog('c')] }); passar(2);
  const p2 = ev.prop[1]; f.responder(p2.id, 'c', false);
  assert.equal(ev.canc[1].m, 'recusou'); assert.deepEqual(ev.canc[1].c, ['c']);
});

test('mesmo aparelho nunca se enfrenta; 5 confrontos em 24 h bloqueiam o par', () => {
  const { f, ev, passar } = montar();
  f.entrar({ filas: ['duelo'], jogadores: [jog('a', 1500, { aparelho: 'h1' })] }); f.entrar({ filas: ['duelo'], jogadores: [jog('b', 1500, { aparelho: 'h1' })] });
  passar(10); assert.equal(ev.prop.length, 0);
  const g = montar();
  for (let i = 0; i < 5; i++) g.f.anotarConfronto('x', 'y');
  g.f.entrar({ filas: ['duelo'], jogadores: [jog('x')] }); g.f.entrar({ filas: ['duelo'], jogadores: [jog('y')] });
  g.passar(10); assert.equal(g.ev.prop.length, 0);
});

test('várias filas ao mesmo tempo: a primeira que fecha leva e o bilhete sai das outras', () => {
  const { f, ev, passar } = montar();
  f.entrar({ filas: ['equipe', 'duelo'], jogadores: [jog('a')] });
  for (const u of ['b', 'c', 'd', 'e', 'f', 'g', 'h']) f.entrar({ filas: ['equipe'], jogadores: [jog(u, 1500 + u.charCodeAt(0))] });
  f.entrar({ filas: ['duelo'], jogadores: [jog('z')] });
  passar(2);
  assert.equal(ev.prop.length, 1, 'o X1 a×z fecha (Duelo é conferido primeiro) e "a" sai da fila da Equipe');
  assert.deepEqual(ev.prop[0].uids.sort(), ['a', 'z']);
  assert.ok(![...f.bilhetes.values()].some(b => b.jogadores[0].uid === 'a'));
  // sem o "a" sobram 7 na Equipe: 3x3 depois de 90 s
  passar(90);
  const eq = ev.prop.find(p => p.fila === 'equipe');
  assert.equal(eq.formato, '3x3');
});

test('Equipe: 4x4 com times equilibrados; formato diminui com a espera; grupos ficam juntos', () => {
  const { f, ev, passar } = montar();
  const rs = [1400, 1450, 1500, 1520, 1540, 1560, 1600, 1650];
  rs.forEach((r, i) => f.entrar({ filas: ['equipe'], jogadores: [jog('p' + i, r)] }));
  passar(2); assert.equal(ev.prop.length, 0, 'janela ainda pequena (75 + 10·t)');
  passar(20);
  assert.equal(ev.prop.length, 1); const p = ev.prop[0];
  assert.equal(p.formato, '4x4'); assert.ok(p.E >= 0.42 && p.E <= 0.58, 'E = ' + p.E);
  const sA = p.uids.filter(u => p.time[u] === 0), sB = p.uids.filter(u => p.time[u] === 1);
  assert.equal(sA.length, 4); assert.equal(sB.length, 4);
  // 6 jogadores: espera 90 s e fecha 3x3
  const g = montar();
  for (let i = 0; i < 6; i++) g.f.entrar({ filas: ['equipe'], jogadores: [jog('q' + i, 1500)] });
  g.passar(80); assert.equal(g.ev.prop.length, 0);
  g.passar(12); assert.equal(g.ev.prop.length, 1); assert.equal(g.ev.prop[0].formato, '3x3');
  // dupla + 2 solos: 2x2 depois de 150 s, a dupla no mesmo time
  const h = montar();
  h.f.entrar({ filas: ['equipe'], jogadores: [jog('d1'), jog('d2')] });
  h.f.entrar({ filas: ['equipe'], jogadores: [jog('s1')] }); h.f.entrar({ filas: ['equipe'], jogadores: [jog('s2')] });
  h.passar(152);
  const q = h.ev.prop[0]; assert.equal(q.formato, '2x2'); assert.equal(q.time.d1, q.time.d2);
});

test('grupo: Duelo só solo; diferença grande recusada; Bomba não aceita grupo de 4', () => {
  const { f } = montar();
  assert.equal(f.entrar({ filas: ['duelo'], jogadores: [jog('a'), jog('b')] }).motivo, 'grupo_tamanho');
  assert.equal(f.entrar({ filas: ['equipe'], jogadores: [jog('a', 1000), jog('b', 2000)] }).motivo, 'grupo_diferenca');
  assert.equal(f.entrar({ filas: ['bomba'], jogadores: [jog('a'), jog('b'), jog('c'), jog('d')] }).motivo, 'grupo_tamanho');
  assert.ok(f.entrar({ filas: ['bomba'], jogadores: [jog('a'), jog('b'), jog('c')] }).ok);
  assert.equal(f.entrar({ filas: ['duelo'], jogadores: [jog('a')] }).motivo, 'ja_na_fila');
});

test('Todos contra todos: 6 fecham já; 4 só depois de 60 s', () => {
  const { f, ev, passar } = montar();
  for (let i = 0; i < 4; i++) f.entrar({ filas: ['duelo'], modos: ['tct'], jogadores: [jog('t' + i, 1500 + i * 10)] });
  passar(50); assert.equal(ev.prop.length, 0);
  passar(12); assert.equal(ev.prop.length, 1); assert.equal(ev.prop[0].formato, 'ffa4');
});

test('horário da ranqueada e filas desligadas; 180 s sem partida oferece casual', () => {
  const { f } = montar({ aberta: fila => fila === 'duelo', filasAtivas: ['duelo', 'equipe'] });
  assert.equal(f.entrar({ filas: ['equipe'], jogadores: [jog('a')] }).motivo, 'fechada');
  assert.equal(f.entrar({ filas: ['bomba'], jogadores: [jog('a')] }).motivo, 'em_breve');
  const r = f.entrar({ filas: ['equipe', 'duelo'], jogadores: [jog('a')] });
  assert.ok(r.ok); assert.deepEqual(r.filas, ['duelo']);
  const g = montar();
  g.f.entrar({ filas: ['duelo'], jogadores: [jog('s')] });
  g.passar(178); assert.equal(g.ev.casual.length, 0);
  g.passar(4); assert.equal(g.ev.casual.length, 1);
  assert.ok(g.ev.upd.at(-1).janela === 500 && g.ev.upd.at(-1).s >= 180);
});

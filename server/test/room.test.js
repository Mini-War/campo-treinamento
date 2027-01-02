import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Room } from '../src/room.js';
import { RoomManager } from '../src/rooms.js';
import { flatWorld } from '../src/data.js';
import { BTN, decodeSnapshot } from '../../shared/protocol.js';
import { World } from '../../shared/sim/world.js';

const fake = (name = 'p') => { const p = { userId: name, name, msgs: [], bins: [], send(d) { if (typeof d === 'string') this.msgs.push(JSON.parse(d)); else this.bins.push(d); } }; return p; };
const inp = (p, o = {}) => ({ seq: p._s = ((p._s ?? -1) + 1) & 0xffff, ackTick: 0, viewTick: 0, buttons: 0, mx: 0, mz: 0, yaw: 0, pitch: 0, weapon: 0, ...o });
const run = (r, s) => { for (let i = 0; i < Math.round(s * r.tickRate); i++) r.step(); };

test('ciclo da sala: espera -> contagem -> jogando -> fim -> contagem', () => {
  const r = new Room({ mode: 'tdm', map: 't', world: flatWorld(), matchSeconds: 20, rng: () => .5 });
  const a = fake('a'), b = fake('b');
  r.add(a); assert.equal(r.state, 'waiting');
  r.add(b); assert.equal(r.state, 'countdown');
  assert.notEqual(a.team, b.team, 'times equilibrados');
  run(r, 5.1); assert.equal(r.state, 'playing');
  run(r, 20.1); assert.equal(r.state, 'ended');
  run(r, 10.1); assert.equal(r.state, 'countdown');
  r.remove(b); assert.equal(r.state, 'waiting');
  r.remove(a); assert.equal(r.count, 0);
  assert.ok(a.msgs.some(m => m.t === 'joined') && a.msgs.some(m => m.t === 'room' && m.st === 'playing'));
});

test('sala lota e não aceita mais', () => {
  const r = new Room({ mode: 'x1', map: 't', world: flatWorld() });
  assert.equal(r.add(fake()), true); assert.equal(r.add(fake()), true); assert.equal(r.add(fake()), false);
});

test('procurar partida enche a sala antes de abrir outra; código e sala privada; sala vazia é apagada', () => {
  let now = 0;
  const m = new RoomManager({ getWorld: () => flatWorld(), maxRooms: 3, emptyTtlMs: 30000, now: () => now, rng: Math.random });
  const ps = Array.from({ length: 12 }, (_, i) => fake('p' + i));
  const rs = ps.map(p => m.join(p, { mode: 'tdm' }).room);
  assert.equal(new Set(rs.slice(0, 10)).size, 1); assert.notEqual(rs[10], rs[0]);
  const priv = m.join(fake('f'), { mode: 'tdm', priv: true }).room;
  assert.ok(priv.priv && priv.code.length === 4);
  assert.equal(m.join(fake('g'), { room: priv.code.toLowerCase() }).room, priv);
  assert.deepEqual(m.join(fake('h'), { room: 'ZZZZ' }), { err: 'not_found' });
  assert.deepEqual(m.join(fake('i'), { mode: 'dm' }), { err: 'server_full' });   // limite de 3 salas
  for (const p of ps) m.leave(p);
  now = 10000; m.step(); assert.equal(m.rooms.size, 3);
  now = 45000; m.step(); assert.equal(m.rooms.size, 1, 'só a privada (com gente) fica');
});

test('anti-wallhack: inimigo atrás de parede não vai na foto', () => {
  // parede alta entre x=-1 e x=1
  const w = new World({ boxes: [{ minX: -50, maxX: 50, minY: -1, maxY: 0, minZ: -50, maxZ: 50 }, { minX: -1, maxX: 1, minY: 0, maxY: 5, minZ: -20, maxZ: 20 }], spawns: [{ x: 0, y: 0, z: 0 }] });
  const r = new Room({ mode: 'tdm', map: 't', world: w, visEvery: 1 });
  const a = fake('a'), b = fake('b'); r.add(a); r.add(b);
  Object.assign(a.st, { x: -5, z: 0, y: 0 }); Object.assign(b.st, { x: 5, z: 0, y: 0 });
  for (let i = 0; i < 20; i++) r.step();   // passa o tempo de "graça" da visão
  let s = decodeSnapshot(a.bins.at(-1), null);
  assert.equal(s.ents.has(b.id), false, 'escondido');
  b.st.z = 30; a.st.z = 30; r.step();    // os dois saem de trás da parede
  s = decodeSnapshot(a.bins.at(-1), null);
  const base = a.baselines.get(s.baseTick);
  assert.equal(r.players.get(a.id).visible.has(b.id), true, 'visível');
});

test('cadência e munição são do servidor: segurar o gatilho 2 s com fuzil não passa de 30 tiros', () => {
  const r = new Room({ mode: 'tdm', map: 't', world: flatWorld() });
  const a = fake('a'); r.add(a);
  const W = { rate: .1, mag: 30 };
  let shots = 0; const before = r.stats.shots;
  for (let i = 0; i < 60; i++) { r.queueInput(a, inp(a, { buttons: BTN.FIRE })); r.queueInput(a, inp(a, { buttons: BTN.FIRE })); r.step(); }
  shots = r.stats.shots - before;
  assert.ok(shots <= 30 && shots >= 18, 'tiros ' + shots);
  assert.equal(a.mag, 30 - shots);
});

test('entrada repetida ou antiga é ignorada; enxurrada é limitada', () => {
  const r = new Room({ mode: 'tdm', map: 't', world: flatWorld() });
  const a = fake('a'); r.add(a);
  assert.equal(r.queueInput(a, { ...inp(a), seq: 10 }), true);
  assert.equal(r.queueInput(a, { ...inp(a), seq: 10 }), false);
  assert.equal(r.queueInput(a, { ...inp(a), seq: 9 }), false);
  for (let i = 11; i < 40; i++) r.queueInput(a, { ...inp(a), seq: i });
  assert.ok(a.inputs.length <= 12);
  assert.ok(a.ac.flags.input_flood > 0);
});

test('volta no tempo: o tiro acerta onde o alvo estava na tela do atirador', () => {
  const r = new Room({ mode: 'tdm', map: 't', world: new World({ boxes: [{ minX: -50, maxX: 50, minY: -1, maxY: 0, minZ: -50, maxZ: 50 }] }), rng: () => .5 });
  const a = fake('a'), b = fake('b'); r.add(a); r.add(b);
  Object.assign(a.st, { x: 0, z: 0, y: 0 }); Object.assign(b.st, { x: 0, z: -10, y: 0 });
  r.step(); const seen = r.tick;            // o atirador está vendo este momento
  b.st.x = 3; r.step(); r.step(); r.step(); // o alvo já andou 3 m para o lado
  const hp0 = b.hp;
  r.queueInput(a, inp(a, { buttons: BTN.FIRE, viewTick: seen, yaw: 0, pitch: -0.05 }));
  r.step();
  assert.ok(b.hp < hp0, 'acertou no passado');
  // o mesmo tiro sem voltar no tempo erra
  const c = fake('c'), d = fake('d'); const r2 = new Room({ mode: 'tdm', map: 't', world: r.world, rng: () => .5 }); r2.add(c); r2.add(d);
  Object.assign(c.st, { x: 0, z: 0, y: 0 }); Object.assign(d.st, { x: 3, z: -10, y: 0 }); r2.step();
  const hp1 = d.hp; r2.queueInput(c, inp(c, { buttons: BTN.FIRE, viewTick: r2.tick, pitch: -0.05 })); r2.step();
  assert.equal(d.hp, hp1);
});

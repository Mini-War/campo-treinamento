// Etapa 2 do servidor: o jogo 3D joga de verdade no servidor.
//  - a previsão do jogo (shared/sim/player.js no navegador) chega no MESMO lugar que o servidor, no mapa real do X1 (Nácar 1),
//    mesmo com as entradas chegando atrasadas e aos montes;
//  - mandar entradas mais rápido (trapaça de velocidade) não faz andar mais rápido;
//  - X1 ranqueado no Nácar 1 com 2 jogadores por WebSocket, queda da conexão e volta com o bilhete em menos de 90 s.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import WebSocket from 'ws';
import { Room } from '../src/room.js';
import { createGameServer } from '../src/server.js';
import { config } from '../src/config.js';
import { RK_MAPAS } from '../src/ranqueada/servico.js';
import { World } from '../../shared/sim/world.js';
import PLAYER from '../../shared/sim/player.js';
import ARMAS from '../../shared/armas.js';
import { BTN, encodeInput, decodeInput, decodeSnapshot, dequantize, PROTOCOL_VERSION } from '../../shared/protocol.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const mapa = n => JSON.parse(fs.readFileSync(path.join(here, '..', '..', 'shared', 'maps', n + '.json'), 'utf8'));
const fake = (name = 'p') => ({ userId: name, name, msgs: [], bins: [], send(d) { if (typeof d === 'string') this.msgs.push(JSON.parse(d)); else this.bins.push(d); } });
const seqLE = (a, b) => ((b - a + 65536) & 0xffff) < 32768;

/** cliente de mentira que faz o mesmo que o jogo (js/game.js: srvStep/srvReconcile): prevê e corrige */
function cliente(world) {
  return {
    ps: null, pend: [], seq: 0, corr: [], base: null,
    passo(inp) {
      const enc = encodeInput({ ...inp, seq: this.seq++ & 0xffff, ackTick: 0, viewTick: 0, weapon: 0 });
      const dq = decodeInput(new Uint8Array(enc));
      if (this.ps && this.ps.alive) PLAYER.stepPlayer(this.ps, dq, 1 / 30, world, ARMAS.WEAP.rifle, { jumpMul: PLAYER.MOVE.bombJump });
      this.pend.push({ seq: dq.seq, inp: dq });
      return dq;
    },
    foto(buf) {
      const s = decodeSnapshot(buf, null); const y = s.you;
      while (this.pend.length && seqLE(this.pend[0].seq, s.lastSeq)) this.pend.shift();
      const ps = { x: y.x, y: y.y, z: y.z, vy: y.vy, yaw: 0, pitch: 0, ground: !!(y.flags & 64), stance: y.flags & 4 ? 2 : y.flags & 2 ? 1 : 0, alive: !!(y.flags & 1), moveAmt: 0 };
      for (const it of this.pend) PLAYER.stepPlayer(ps, it.inp, 1 / 30, world, ARMAS.WEAP.rifle, { jumpMul: PLAYER.MOVE.bombJump });
      if (this.ps && this.ps.alive && ps.alive) this.corr.push(Math.hypot(this.ps.x - ps.x, this.ps.y - ps.y, this.ps.z - ps.z));
      this.ps = ps;
    },
  };
}

test('previsão do jogo = servidor no mapa real do X1 (Nácar 1), com entradas atrasadas e em rajadas', () => {
  const data = mapa('nacar1');
  const r = new Room({ mode: 'x1', map: 'nacar1', world: new World(data), rng: () => .3, snapRate: 20 });
  const cw = new World(data);   // o "celular" monta o mesmo mapa
  const a = fake('a'), b = fake('b'); r.add(a); r.add(b);
  const c = cliente(cw);
  let rs = 12345; const rnd = () => (rs = (rs * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const fila = [];
  let yaw = 0, mx = 0, mz = 1, btn = 0;
  for (let t = 0; t < 900; t++) {
    if (t % 20 === 0) { yaw += (rnd() - .5) * 2.5; mx = Math.round((rnd() - .5) * 2); mz = rnd() < .8 ? 1 : -1; btn = rnd() < .15 ? BTN.CROUCH : 0; }
    const jump = rnd() < .04 ? BTN.JUMP : 0;
    const inp = c.passo({ buttons: btn | jump, mx, mz, yaw, pitch: 0 });
    // a rede entrega com atraso variável (0 a 4 passos) e às vezes várias de uma vez
    // (a ordem se mantém, como no WebSocket: uma entrada atrasada segura as de trás)
    fila.push({ at: Math.max(fila.length ? fila[fila.length - 1].at : 0, t + Math.floor(rnd() * 5)), inp });
    while (fila.length && fila[0].at <= t) r.queueInput(a, fila.shift().inp);
    const nb = a.bins.length; r.step(); if (a.bins.length > nb) c.foto(a.bins.at(-1));
  }
  for (const f of fila) r.queueInput(a, f.inp);
  for (let i = 0; i < 20; i++) { const nb = a.bins.length; r.step(); if (a.bins.length > nb) c.foto(a.bins.at(-1)); }
  const d = Math.hypot(c.ps.x - a.st.x, c.ps.y - a.st.y, c.ps.z - a.st.z);
  const tele = c.corr.filter(x => x >= 2.5), vis = c.corr.filter(x => x < 2.5), max = Math.max(...vis), dist = Math.hypot(a.st.x - data.spawns[0].x, a.st.z - data.spawns[0].z);
  assert.ok(tele.length <= 1, 'só o "teleporte" do começo da partida (o servidor põe cada um no seu canto): ' + tele.length);
  assert.ok(c.corr.length > 200, 'fotos: ' + c.corr.length);
  assert.ok(d < 1e-3, 'no fim, previsão e servidor no mesmo lugar (diferença ' + d + ' m)');
  assert.ok(max < .01, 'nenhuma correção maior que 1 cm durante 30 s (maior: ' + max.toFixed(5) + ' m)');
  assert.ok(dist > 1, 'andou pelo mapa');
});

test('mandar entradas 2x mais rápido não faz andar 2x mais rápido', () => {
  const r = new Room({ mode: 'x1', map: 't', world: new World({ boxes: [{ minX: -200, maxX: 200, minY: -1, maxY: 0, minZ: -200, maxZ: 200 }], bounds: { x: 200, z: 200 }, spawns: [{ x: 0, y: 0, z: 0 }] }) });
  const a = fake('a'), b = fake('b'); r.add(a); r.add(b);
  Object.assign(a.st, { x: 0, y: 0, z: 0 });
  let seq = 0; const z0 = a.st.z;
  for (let t = 0; t < 90; t++) {
    for (let k = 0; k < 2; k++) r.queueInput(a, { seq: seq++, ackTick: 0, viewTick: 0, buttons: 0, mx: 0, mz: 1, yaw: 0, pitch: 0, weapon: 0 });
    r.step();
  }
  const andou = Math.abs(a.st.z - z0);
  assert.ok(andou <= 7 * 3 * 1.05 + .5, 'andou ' + andou.toFixed(2) + ' m em 3 s (máx. ~21 m)');
  assert.ok(andou >= 7 * 3 * .9, 'andou o normal: ' + andou.toFixed(2));
});

test('troca de arma pela entrada: só arma de bala; cada arma guarda o próprio pente', () => {
  const r = new Room({ mode: 'x1', map: 't', world: new World({ boxes: [{ minX: -50, maxX: 50, minY: -1, maxY: 0, minZ: -50, maxZ: 50 }] }) });
  const a = fake('a'); r.add(a);
  const ids = Object.keys(ARMAS.WEAP);
  let seq = 0; const go = (o) => { r.queueInput(a, { seq: seq++, ackTick: 0, viewTick: 0, buttons: 0, mx: 0, mz: 0, yaw: 0, pitch: 0, weapon: 0, ...o }); r.step(); };
  go({ weapon: ids.indexOf('sniper') }); assert.equal(a.weapon, 'sniper');
  go({ weapon: ids.indexOf('rocket') }); assert.equal(a.weapon, 'sniper', 'foguete não (projétil ainda não está no servidor)');
  for (let i = 0; i < 20; i++) go({ weapon: ids.indexOf('sniper') });
  go({ weapon: ids.indexOf('sniper'), buttons: BTN.FIRE }); const m = a.mag;
  assert.equal(m, ARMAS.WEAP.sniper.mag - 1);
  go({ weapon: ids.indexOf('rifle') }); assert.equal(a.mag, ARMAS.WEAP.rifle.mag);
  go({ weapon: ids.indexOf('sniper') }); assert.equal(a.mag, m, 'a sniper voltou com o pente que tinha');
});

// ---------- servidor de verdade: X1 ranqueado no Nácar 1, queda e volta ----------
const open = url => new Promise((res, rej) => { const ws = new WebSocket(url); ws.binaryType = 'arraybuffer'; ws.q = []; ws.on('message', (d, bin) => { if (bin) ws.snap = d; else ws.q.push(JSON.parse(d.toString())); }); ws.on('open', () => res(ws)); ws.on('error', rej); });
const until = async (f, ms = 5000) => { const t = Date.now(); while (Date.now() - t < ms) { const v = f(); if (v) return v; await new Promise(r => setTimeout(r, 20)); } throw new Error('tempo esgotado'); };
const last = (ws, t) => [...ws.q].reverse().find(m => m.t === t);
async function jogador(port, name) {
  const ws = await open(`ws://127.0.0.1:${port}/ws`);
  ws.send(JSON.stringify({ t: 'hello', v: PROTOCOL_VERSION, name, ch: 'soldado' }));
  await until(() => ws.q.find(m => m.t === 'welcome'));
  return ws;
}

test('X1 ranqueado no Nácar 1: cai a conexão, volta com o bilhete em menos de 90 s e o placar continua', { timeout: 60000 }, async () => {
  const srv = createGameServer({ ...config, port: 0, allowedOrigins: [], maxPerIp: 50, rankTest: true, rankHours: 'sempre', rankTestMap: '', rankTickMs: 100 });
  const port = await srv.listen(0, '127.0.0.1');
  const timers = [];
  try {
    const a = await jogador(port, 'Ana'), b = await jogador(port, 'Beto');
    for (const w of [a, b]) w.send(JSON.stringify({ t: 'rk_fila', filas: 'duelo1', modos: 'x1', aparelho: w === a ? 'ap-a' : 'ap-b' }));
    const ach = await until(() => last(a, 'rk_achou'));
    for (const w of [a, b]) w.send(JSON.stringify({ t: 'rk_aceitar', id: ach.id, ok: true }));
    const pa = await until(() => last(a, 'rk_partida')), pb = await until(() => last(b, 'rk_partida'));
    assert.ok(RK_MAPAS.x1.includes(pa.mapa), 'mapa real do X1 (recorte do Nácar): ' + pa.mapa);
    assert.equal(pa.fila, 'duelo1');
    assert.ok(pa.tk && pa.tk.length === 32 && pa.tk !== pb.tk, 'cada um tem o seu bilhete');
    assert.equal(pa.regras.placar, 5);
    await until(() => last(a, 'joined') && last(b, 'joined'));
    assert.ok(last(a, 'roster').l.every(p => p.ch === 'soldado'), 'personagem vai no roster');
    // o servidor manda ~20 fotos por segundo
    let n = 0; a.on('message', (d, bin) => { if (bin) n++; });
    await new Promise(r => setTimeout(r, 1000));
    assert.ok(n >= 17 && n <= 23, 'fotos por segundo: ' + n);
    // Beto cai
    const room = [...srv.rooms.rooms.values()].find(r => r.rk);
    await until(() => room.state === 'playing', 8000);
    const pB = [...room.players.values()].find(q => q.name === 'Beto'); pB.hp = 63; const onde = { x: pB.st.x, z: pB.st.z };
    b.terminate();
    await until(() => room.players.size === 1);
    assert.equal(room.rkFora.size, 1, 'marcado como fora (tem 90 s)');
    // um estranho não entra com bilhete errado nem com o bilhete do outro sendo outro usuário logado
    const x = await jogador(port, 'Xereta');
    x.send(JSON.stringify({ t: 'rk_voltar', tk: '0'.repeat(32) }));
    assert.equal((await until(() => last(x, 'rk_erro'))).code, 'voltar');
    x.close();
    // Beto volta (nova conexão, visitante novo) com o bilhete
    const b2 = await jogador(port, 'Beto');
    b2.send(JSON.stringify({ t: 'rk_voltar', tk: pb.tk }));
    const v = await until(() => last(b2, 'rk_voltou'));
    assert.equal(v.mapa, pa.mapa); assert.equal(v.time, pb.time);
    await until(() => last(b2, 'joined'));
    assert.equal(room.players.size, 2); assert.equal(room.rkFora.size, 0);
    assert.equal(room.rkFim, null, 'a partida continua');
    const pB2 = [...room.players.values()].find(q => q.name === 'Beto');
    assert.equal(pB2.hp, 63, 'voltou com a vida que tinha (cair não cura)');
    assert.ok(Math.hypot(pB2.st.x - onde.x, pB2.st.z - onde.z) < .5, 'voltou no mesmo lugar (sem teleporte)');
    // o bilhete do Beto não serve para a Ana roubar o lugar (ela é outra conexão, mas o bilhete é dele: entra como ele e derruba a antiga)
    // -> e o resultado continua vindo só do servidor: Ana desiste, Beto vence
    a.send(JSON.stringify({ t: 'rk_desistir' }));
    const fim = await until(() => last(b2, 'rk_fim'), 8000);
    assert.equal(fim.vencedor, pb.time === 0 ? 'a' : 'b');
    a.close(); b2.close();
  } finally { for (const t of timers) clearInterval(t); await srv.close('test'); }
});

test('"Procurar partida (servidor)" casual: mata-mata em equipe e todos contra todos nos mapas que o jogo 3D usa', { timeout: 30000 }, async () => {
  const srv = createGameServer({ ...config, port: 0, allowedOrigins: [], maxPerIp: 50, rankTest: false, rankUrl: '' });
  const port = await srv.listen(0, '127.0.0.1');
  try {
    const ok = ['praia', 'predio', 'navio', 'neve', 'shopping', 'fazenda'];
    const a = await jogador(port, 'A'), b = await jogador(port, 'B'), c = await jogador(port, 'C'), d = await jogador(port, 'D');
    a.send(JSON.stringify({ t: 'join', mode: 'tdm' })); b.send(JSON.stringify({ t: 'join', mode: 'tdm' }));
    const ja = await until(() => last(a, 'joined')), jb = await until(() => last(b, 'joined'));
    assert.equal(ja.room, jb.room, 'os dois na mesma sala'); assert.ok(ok.includes(ja.map), ja.map); assert.notEqual(ja.team, jb.team, 'times equilibrados');
    await until(() => a.q.some(m => m.t === 'room' && m.st === 'countdown'));
    c.send(JSON.stringify({ t: 'join', mode: 'dm' })); d.send(JSON.stringify({ t: 'join', mode: 'dm' }));
    const jc = await until(() => last(c, 'joined')), jd = await until(() => last(d, 'joined'));
    assert.equal(jc.room, jd.room); assert.notEqual(jc.room, ja.room, 'outro modo, outra sala'); assert.equal(jc.mode, 'dm');
    let n = 0; c.on('message', (x, bin) => { if (bin) n++; });
    await new Promise(r => setTimeout(r, 1000));
    assert.ok(n >= 17 && n <= 23, 'casual também ~20 fotos/s: ' + n);
    c.send(JSON.stringify({ t: 'leave' }));
    await until(() => srv.rooms.rooms.get(jc.room).count === 1);
    for (const w of [a, b, c, d]) w.close();
  } finally { await srv.close('test'); }
});

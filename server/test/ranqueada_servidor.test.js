// Ranqueada de ponta a ponta no servidor de verdade, com 2 jogadores simulados (WebSocket):
// fila -> partida encontrada -> aceitar -> X1 na arena -> o servidor decide quem venceu -> PR muda.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import WebSocket from 'ws';
import { createGameServer } from '../src/server.js';
import { config } from '../src/config.js';
import { PROTOCOL_VERSION, encodeInput, decodeSnapshot, dequantize, BTN, parseClientText } from '../../shared/protocol.js';

const open = url => new Promise((res, rej) => { const ws = new WebSocket(url); ws.binaryType = 'arraybuffer'; ws.q = []; ws.on('message', (d, bin) => { if (bin) ws.snap = d; else ws.q.push(JSON.parse(d.toString())); }); ws.on('open', () => res(ws)); ws.on('error', rej); });
const until = async (f, ms = 5000) => { const t = Date.now(); while (Date.now() - t < ms) { const v = f(); if (v) return v; await new Promise(r => setTimeout(r, 20)); } throw new Error('tempo esgotado'); };
const last = (ws, t) => [...ws.q].reverse().find(m => m.t === t);

async function jogador(port, name) {
  const ws = await open(`ws://127.0.0.1:${port}/ws`);
  ws.send(JSON.stringify({ t: 'hello', v: PROTOCOL_VERSION, name }));
  await until(() => ws.q.find(m => m.t === 'welcome'));
  return ws;
}

/** manda entradas 30 vezes por segundo; se atirar=true, mira no inimigo visível e atira */
function controlar(ws, atirar) {
  let seq = 0;
  const h = setInterval(() => {
    let yaw = 0, pitch = 0, buttons = 0;
    if (ws.snap) {
      const s = decodeSnapshot(ws.snap, null);
      if (s) {
        const alvo = [...s.ents.values()].map(dequantize).find(e => e.flags & 1);
        if (alvo && atirar) { const dx = alvo.x - s.you.x, dz = alvo.z - s.you.z; yaw = Math.atan2(-dx, -dz); pitch = Math.atan2((alvo.y + 1.2) - (s.you.y + 1.55), Math.hypot(dx, dz)); buttons = BTN.FIRE; }
      }
    }
    if (ws.readyState === 1) ws.send(encodeInput({ seq: seq++ & 0xffff, ackTick: 0, viewTick: 0, buttons, mx: 0, mz: 0, yaw, pitch, weapon: 0 }));
  }, 33);
  return () => clearInterval(h);
}

test('protocolo: o cliente não consegue mandar resultado, placar ou abate', () => {
  for (const t of ['rk_resultado', 'rk_fim', 'rk_placar', 'rk_venci', 'kill']) assert.equal(parseClientText(JSON.stringify({ t })).ok, false, t);
  assert.equal(parseClientText(JSON.stringify({ t: 'rk_fila', filas: 'duelo1', pontos: 99 })).ok, false, 'campo a mais é recusado');
  assert.equal(parseClientText(JSON.stringify({ t: 'rk_aceitar', id: 'x', ok: true })).ok, true);
});

test('servidor sem RANQUE_URL e sem RK_TESTE: ranqueada desligada responde "em breve"', async () => {
  const srv = createGameServer({ ...config, port: 0, allowedOrigins: [], rankTest: false, rankUrl: '' });
  const port = await srv.listen(0, '127.0.0.1');
  try {
    const a = await jogador(port, 'a');
    a.send(JSON.stringify({ t: 'rk_fila', filas: 'duelo1' }));
    assert.equal((await until(() => last(a, 'rk_erro'))).code, 'em_breve');
    a.close();
  } finally { await srv.close('test'); }
});

test('X1 ranqueado de ponta a ponta: fila, aceitar, partida decidida pelo servidor, PR muda', { timeout: 90000 }, async () => {
  const srv = createGameServer({ ...config, port: 0, allowedOrigins: [], maxPerIp: 50, rankTest: true, rankHours: 'sempre', rankTestMap: 'arena', rankTickMs: 100 });
  const port = await srv.listen(0, '127.0.0.1');
  const paradas = [];
  try {
    const a = await jogador(port, 'Ana'), b = await jogador(port, 'Beto');
    a.send(JSON.stringify({ t: 'rk_estado' }));
    const est = await until(() => last(a, 'rk_estado'));
    assert.equal(est.filas.duelo1.pr, 990, 'modo de teste: conta já posicionada em Platina I, 90 PR');
    a.send(JSON.stringify({ t: 'rk_fila', filas: 'duelo1,batalha', modos: 'x1', aparelho: 'aparelho-a' }));
    b.send(JSON.stringify({ t: 'rk_fila', filas: 'duelo1', modos: 'x1', aparelho: 'aparelho-b' }));
    const achouA = await until(() => last(a, 'rk_achou')), achouB = await until(() => last(b, 'rk_achou'));
    assert.equal(achouA.id, achouB.id); assert.equal(achouA.modo, 'x1'); assert.ok(achouA.prazo >= 14);
    a.send(JSON.stringify({ t: 'rk_aceitar', id: achouA.id, ok: true }));
    b.send(JSON.stringify({ t: 'rk_aceitar', id: achouB.id, ok: true }));
    const pa = await until(() => last(a, 'rk_partida'));
    assert.equal(pa.mapa, 'arena');
    await until(() => last(a, 'joined') && last(b, 'joined'));
    // ninguém entra por código numa sala ranqueada
    const c = await jogador(port, 'Intruso');
    c.send(JSON.stringify({ t: 'join', room: pa.code }));
    assert.equal((await until(() => last(c, 'err'))).code, 'ranqueada');
    c.close();
    // só a Ana atira: ela tem que ganhar 5 a 0
    paradas.push(controlar(a, true), controlar(b, false));
    const fim = await until(() => last(a, 'rk_fim'), 60000);
    assert.equal(fim.vencedor, 'a');
    const ra = await until(() => last(a, 'rk_resultado')), rb = await until(() => last(b, 'rk_resultado'));
    assert.ok(ra.ok, JSON.stringify(ra));
    assert.equal(ra.voce.resultado, 'v'); assert.equal(rb.voce.resultado, 'd');
    assert.ok(ra.voce.delta > 0 && rb.voce.delta < 0, `delta ${ra.voce.delta} / ${rb.voce.delta}`);
    assert.equal(ra.voce.prAntes, 990); assert.ok(ra.voce.prDepois >= 1000); assert.ok(ra.voce.eventos.includes('subiu'));
    assert.equal(ra.placar[Object.keys(ra.placar).find(k => ra.placar[k] === 5)], 5);
    // o banco guardou o novo PR
    a.send(JSON.stringify({ t: 'rk_estado' }));
    await until(() => { const e = last(a, 'rk_estado'); return e && e.filas.duelo1.pr === ra.voce.prDepois; });
    a.close(); b.close();
  } finally { for (const p of paradas) p(); await srv.close('test'); }
});

test('recusar a partida: quem recusou fica punido; o outro volta para a fila', { timeout: 20000 }, async () => {
  const srv = createGameServer({ ...config, port: 0, allowedOrigins: [], maxPerIp: 50, rankTest: true, rankHours: 'sempre', rankTestMap: 'arena', rankTickMs: 100 });
  const port = await srv.listen(0, '127.0.0.1');
  try {
    const a = await jogador(port, 'a'), b = await jogador(port, 'b');
    a.send(JSON.stringify({ t: 'rk_fila', filas: 'duelo1', aparelho: 'x' })); b.send(JSON.stringify({ t: 'rk_fila', filas: 'duelo1', aparelho: 'y' }));
    const p = await until(() => last(a, 'rk_achou'));
    b.send(JSON.stringify({ t: 'rk_aceitar', id: p.id, ok: false }));
    const ca = await until(() => last(a, 'rk_cancelada')), cb = await until(() => last(b, 'rk_cancelada'));
    assert.equal(ca.volta, true); assert.equal(cb.voce, true);
    assert.equal((await until(() => last(b, 'rk_erro'))).minutos, 2);
    b.send(JSON.stringify({ t: 'rk_fila', filas: 'duelo1' }));
    assert.equal((await until(() => [...b.q].reverse().find(m => m.t === 'rk_erro' && m.code === 'punido'))).code, 'punido');
    a.send(JSON.stringify({ t: 'rk_sair' }));
    await until(() => last(a, 'rk_saiu'));
    a.close(); b.close();
  } finally { await srv.close('test'); }
});

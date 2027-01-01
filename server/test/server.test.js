import { test } from 'node:test';
import assert from 'node:assert/strict';
import WebSocket from 'ws';
import { createGameServer } from '../src/server.js';
import { config } from '../src/config.js';
import { PROTOCOL_VERSION, encodeInput, BIN } from '../../shared/protocol.js';

const open = url => new Promise((res, rej) => { const ws = new WebSocket(url); ws.binaryType = 'arraybuffer'; const q = []; ws.q = q; ws.on('message', (d, bin) => q.push(bin ? d : JSON.parse(d.toString()))); ws.on('open', () => res(ws)); ws.on('error', rej); });
const until = async (f, ms = 3000) => { const t = Date.now(); while (Date.now() - t < ms) { const v = f(); if (v) return v; await new Promise(r => setTimeout(r, 20)); } throw new Error('tempo esgotado'); };

test('servidor: saúde, hello, entrar, mandar entrada, receber foto; lixo é recusado; versão errada sai', async () => {
  const srv = createGameServer({ ...config, port: 0, allowedOrigins: ['https://miniwar.com.br'], maxPerIp: 50 });
  const port = await srv.listen(0, '127.0.0.1');
  try {
    const h = await (await fetch(`http://127.0.0.1:${port}/health`)).json();
    assert.equal(h.ok, true);
    const ws = await open(`ws://127.0.0.1:${port}/ws`);
    ws.send(JSON.stringify({ t: 'hello', v: PROTOCOL_VERSION, name: 'teste' }));
    await until(() => ws.q.find(m => m.t === 'welcome'));
    ws.send(JSON.stringify({ t: 'join', mode: 'tdm', map: 'praia' }));
    const j = await until(() => ws.q.find(m => m.t === 'joined'));
    assert.equal(j.mode, 'tdm');
    ws.send(encodeInput({ seq: 1, ackTick: 0, viewTick: 0, buttons: 0, mx: 0, mz: 1, yaw: 0, pitch: 0, weapon: 0 }));
    const snap = await until(() => ws.q.find(m => m instanceof ArrayBuffer));
    assert.equal(new Uint8Array(snap)[0], BIN.SNAPSHOT);
    const before = srv.health().rejected;
    ws.send('isto não é json'); ws.send(new Uint8Array([1, 2, 3])); ws.send(JSON.stringify({ t: 'hack', x: 1 }));
    await until(() => srv.health().rejected >= before + 3);
    // site de outro endereço não conecta
    await assert.rejects(new Promise((res, rej) => { const w = new WebSocket(`ws://127.0.0.1:${port}/ws`, { origin: 'https://site-estranho.com' }); w.on('open', res); w.on('error', rej); }));
    const old = await open(`ws://127.0.0.1:${port}/ws`);
    const closed = new Promise(r => old.on('close', c => r(c)));
    old.send(JSON.stringify({ t: 'hello', v: 999 }));
    assert.equal(await closed, 4002);
    ws.close();
  } finally { await srv.close('test'); }
});

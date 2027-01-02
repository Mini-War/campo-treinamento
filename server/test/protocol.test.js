import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseClientText, encodeInput, decodeInput, INPUT_BYTES, BTN, encodeSnapshot, decodeSnapshot, quantize, diffMask, dequantize, F, PROTOCOL_VERSION } from '../../shared/protocol.js';

test('texto válido passa e campos são copiados', () => {
  const r = parseClientText(JSON.stringify({ t: 'hello', v: PROTOCOL_VERSION, name: 'Ana' }));
  assert.equal(r.ok, true); assert.deepEqual(r.msg, { t: 'hello', v: 1, name: 'Ana' });
  assert.equal(parseClientText('{"t":"join","mode":"tdm","priv":true}').ok, true);
});

test('texto malformado é recusado', () => {
  const bad = ['', 'nada', '[]', 'null', '{"t":"xyz"}', '{"t":"hello"}', '{"t":"hello","v":"1"}', '{"t":"hello","v":1.5}',
    '{"t":"hello","v":1,"extra":1}', '{"t":"join","mode":"voar"}', '{"t":"chat","m":"' + 'a'.repeat(200) + '"}',
    '{"t":"chat","m":"oi\\u0000"}', '{"t":"ping","ts":-1}', '{"t":"join","priv":"sim"}', '{"t":"__proto__"}', '{"t":"toString"}', 'x'.repeat(5000)];
  for (const s of bad) assert.equal(parseClientText(s).ok, false, s.slice(0, 40));
  assert.equal(parseClientText(/** @type {any} */(123)).ok, false);
});

test('entrada binária: ida e volta', () => {
  const i = { seq: 65535, ackTick: 123456, viewTick: 123450, buttons: BTN.FIRE | BTN.JUMP, mx: -1, mz: .5, yaw: 1.2, pitch: -.4, weapon: 3 };
  const b = encodeInput(i); assert.equal(b.byteLength, INPUT_BYTES);
  const d = decodeInput(new Uint8Array(b));
  assert.equal(d.seq, 65535); assert.equal(d.ackTick, 123456); assert.equal(d.viewTick, 123450); assert.equal(d.buttons, i.buttons); assert.equal(d.weapon, 3);
  assert.ok(Math.abs(d.mx + 1) < .01 && Math.abs(d.mz - .5) < .01 && Math.abs(d.yaw - 1.2) < .001 && Math.abs(d.pitch + .4) < .001);
});

test('entrada binária malformada vira null', () => {
  const ok = new Uint8Array(encodeInput({ seq: 1, ackTick: 0, viewTick: 0, buttons: 0, mx: 0, mz: 0, yaw: 0, pitch: 0, weapon: 0 }));
  assert.equal(decodeInput(ok.slice(0, 19)), null);                      // curta
  assert.equal(decodeInput(new Uint8Array([...ok, 0])), null);           // comprida
  const t = ok.slice(); t[0] = 0x55; assert.equal(decodeInput(t), null); // tipo errado
  const bits = ok.slice(); bits[11] = 0xff; assert.equal(decodeInput(bits), null); // botões desconhecidos
  const m = ok.slice(); m[13] = 0x80; assert.equal(decodeInput(m), null); // -128 fora do limite
});

test('foto com diferença (delta) reconstrói o estado e remove quem sumiu', () => {
  const a = quantize({ id: 1, x: 10.5, y: 0, z: -3.25, yaw: 1, pitch: .1, hp: 100, flags: 1, weap: 2 });
  const b = quantize({ id: 2, x: -5, y: 1, z: 4, yaw: 2, pitch: 0, hp: 80, flags: 1, weap: 0 });
  const you = { x: 1, y: 2, z: 3, vy: 0, flags: 1, hp: 100, ammo: 30 };
  const full = decodeSnapshot(encodeSnapshot({ tick: 10, baseTick: 0, lastSeq: 5, you, ents: [{ q: a, mask: diffMask(null, a) }, { q: b, mask: diffMask(null, b) }], gone: [] }), null);
  assert.equal(full.ents.size, 2); assert.deepEqual(full.ents.get(1), a);
  const a2 = { ...a, hp: 70 };
  const mask = diffMask(a, a2); assert.equal(mask, F.HP);
  const buf = encodeSnapshot({ tick: 11, baseTick: 10, lastSeq: 6, you, ents: [{ q: a2, mask }], gone: [2] });
  assert.ok(buf.byteLength < 40, 'delta pequena: ' + buf.byteLength);
  const s = decodeSnapshot(buf, full.ents);
  assert.equal(s.ents.size, 1); assert.equal(s.ents.get(1).hp, 70); assert.equal(s.ents.get(1).x, a.x);
  const e = dequantize(s.ents.get(1)); assert.ok(Math.abs(e.x - 10.5) < .04 && Math.abs(e.z + 3.25) < .04);
  assert.equal(decodeSnapshot(new Uint8Array(buf).slice(0, 35), full.ents), null); // cortada
});

test('bits dos botões do movimento (shared/sim/player.js) são os mesmos do protocolo', async () => {
  const PLAYER = (await import('../../shared/sim/player.js')).default;
  for (const k of Object.keys(PLAYER.BTN)) assert.equal(PLAYER.BTN[k], BTN[k], k);
});

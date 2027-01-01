import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { verifyJwt } from '../src/auth.js';
import { TokenBucket } from '../src/ratelimit.js';

const b64u = b => Buffer.from(b).toString('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
const secret = crypto.randomBytes(32).toString('hex');   // segredo de teste gerado na hora
function sign(claims, key = secret) {
  const h = b64u(JSON.stringify({ alg: 'HS256', typ: 'JWT' })), p = b64u(JSON.stringify(claims));
  return h + '.' + p + '.' + b64u(crypto.createHmac('sha256', key).update(h + '.' + p).digest());
}

test('JWT HS256 válido passa; assinatura errada, expirado e emissor errado falham', async () => {
  const exp = Math.floor(Date.now() / 1000) + 3600;
  const c = await verifyJwt(sign({ sub: 'abc', exp, iss: 'x' }), { secret, issuer: 'x' });
  assert.equal(c.sub, 'abc');
  await assert.rejects(verifyJwt(sign({ sub: 'abc', exp }, 'outro'), { secret }));
  await assert.rejects(verifyJwt(sign({ sub: 'abc', exp: 1000 }), { secret }));
  await assert.rejects(verifyJwt(sign({ sub: 'abc', exp, iss: 'y' }), { secret, issuer: 'x' }));
  await assert.rejects(verifyJwt('a.b', { secret }));
  const none = b64u('{"alg":"none"}') + '.' + b64u(JSON.stringify({ sub: 'a', exp })) + '.';
  await assert.rejects(verifyJwt(none, { secret }));
});

test('balde de fichas limita mensagens por segundo', () => {
  const b = new TokenBucket(10, 20, 0);
  let ok = 0; for (let i = 0; i < 50; i++) if (b.take(1, 0)) ok++;
  assert.equal(ok, 20);
  assert.equal(b.take(1, 100), true);   // 0,1 s depois voltou 1 ficha
  assert.equal(b.take(1, 100), false);
});

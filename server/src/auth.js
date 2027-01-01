// @ts-check
// Confere o "crachá" (JWT) do jogador. Provedor trocável: Supabase, Firebase, ou o nosso próprio, desde que emita JWT.
//  - HS256 com segredo compartilhado (AUTH_JWT_SECRET)
//  - RS256/ES256 com chaves públicas (AUTH_JWKS_URL), guardadas em cache por 10 min
// Nenhum segredo fica no código: tudo vem do .env.
import crypto from 'node:crypto';
import { config } from './config.js';

const b64 = s => Buffer.from(s.replace(/-/g, '+').replace(/_/g, '/'), 'base64');
let jwks = { at: 0, keys: new Map() };

async function keyFor(kid, jwksUrl) {
  if (Date.now() - jwks.at > 600_000 || !jwks.keys.has(kid)) {
    const r = await fetch(jwksUrl, { signal: AbortSignal.timeout(5000) });
    if (!r.ok) throw new Error('jwks ' + r.status);
    const j = await r.json(); const keys = new Map();
    for (const k of j.keys || []) { try { keys.set(k.kid, crypto.createPublicKey({ key: k, format: 'jwk' })); } catch { /* ignora chave estranha */ } }
    jwks = { at: Date.now(), keys };
  }
  return jwks.keys.get(kid);
}

/**
 * Verifica um JWT. Devolve o conteúdo (claims) ou lança erro.
 * @param {string} token
 * @param {{secret?:string,jwksUrl?:string,issuer?:string,audience?:string,now?:number}} opt
 */
export async function verifyJwt(token, opt) {
  const parts = token.split('.');
  if (parts.length !== 3) throw new Error('formato');
  const [h64, p64, s64] = parts;
  const header = JSON.parse(b64(h64).toString('utf8'));
  const claims = JSON.parse(b64(p64).toString('utf8'));
  const data = Buffer.from(h64 + '.' + p64), sig = b64(s64);
  if (header.alg === 'HS256') {
    if (!opt.secret) throw new Error('sem segredo HS256');
    const mac = crypto.createHmac('sha256', opt.secret).update(data).digest();
    if (mac.length !== sig.length || !crypto.timingSafeEqual(mac, sig)) throw new Error('assinatura');
  } else if (header.alg === 'RS256' || header.alg === 'ES256') {
    if (!opt.jwksUrl) throw new Error('sem JWKS');
    const key = await keyFor(header.kid, opt.jwksUrl);
    if (!key) throw new Error('chave desconhecida');
    const ok = crypto.verify('sha256', data, header.alg === 'ES256' ? { key, dsaEncoding: 'ieee-p1363' } : key, sig);
    if (!ok) throw new Error('assinatura');
  } else throw new Error('alg ' + header.alg);
  const now = (opt.now ?? Date.now()) / 1000;
  if (typeof claims.exp !== 'number' || claims.exp < now - 30) throw new Error('expirado');
  if (typeof claims.nbf === 'number' && claims.nbf > now + 30) throw new Error('cedo');
  if (opt.issuer && claims.iss !== opt.issuer) throw new Error('emissor');
  if (opt.audience) { const aud = Array.isArray(claims.aud) ? claims.aud : [claims.aud]; if (!aud.includes(opt.audience)) throw new Error('público'); }
  if (typeof claims.sub !== 'string' || !claims.sub) throw new Error('sem sub');
  return claims;
}

/**
 * Decide quem é o jogador a partir do hello.
 * @returns {Promise<{ok:true,userId:string,guest:boolean}|{ok:false,err:string}>}
 */
export async function authenticate(token) {
  const mode = config.authMode;
  if (mode === 'guest' || (mode === 'optional' && !token)) return { ok: true, userId: 'g_' + crypto.randomBytes(6).toString('hex'), guest: true };
  if (!token) return { ok: false, err: 'login' };
  try {
    const c = await verifyJwt(token, { secret: config.authJwtSecret, jwksUrl: config.authJwksUrl, issuer: config.authIssuer, audience: config.authAudience });
    return { ok: true, userId: 'u_' + c.sub, guest: false };
  } catch (e) { return { ok: false, err: 'login' }; }
}

// "Supabase de mentira" para testes: auth mínima + /rest/v1/rpc e /rest/v1/config no Postgres local (com RLS de verdade).
// Precisa: Postgres local com as migrações (sh supabase/testes/rodar.sh) e 'npm i pg' numa pasta fora do repositório. Uso: node mock.js <pasta do jogo>
// 8080 = site do jogo (arquivos estáticos), 8081 = API.
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const { Pool } = require('pg');
const pool = new Pool({ host: '127.0.0.1', user: 'postgres', password: 'teste', database: 'mwtest' });
const ROOT = process.argv[2];
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const tok = (sub, anon) => b64({ alg: 'HS256', typ: 'JWT' }) + '.' + b64({ sub, role: 'authenticated', is_anonymous: !!anon, exp: Math.floor(Date.now() / 1000) + 3600, aud: 'authenticated' }) + '.x';
const claims = t => { try { return JSON.parse(Buffer.from(t.split('.')[1], 'base64url')) } catch (e) { return null } };
const LOG = [];
async function asUser(c, fn) {
  const cl = await pool.connect();
  try {
    await cl.query('begin');
    if (c) { await cl.query("select set_config('request.jwt.claim.sub',$1,true), set_config('request.jwt.claims',$2,true)", [c.sub, JSON.stringify(c)]); await cl.query('set local role authenticated') }
    else await cl.query('set local role anon');
    const r = await fn(cl); await cl.query('commit'); return r;
  } catch (e) { await cl.query('rollback'); throw e } finally { cl.release() }
}
function session(user) { return { access_token: tok(user.id, user.is_anonymous), token_type: 'bearer', expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, refresh_token: 'r-' + user.id, user } }
const mkUser = (id, anon, meta) => ({ id, aud: 'authenticated', role: 'authenticated', is_anonymous: !!anon, user_metadata: meta || {}, app_metadata: {}, identities: [], created_at: new Date().toISOString() });
http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*'); res.setHeader('Access-Control-Allow-Headers', '*'); res.setHeader('Access-Control-Allow-Methods', '*');
  if (req.method === 'OPTIONS') { res.end(); return }
  let body = ''; for await (const ch of req) body += ch;
  const u = new URL(req.url, 'http://x'), auth = (req.headers.authorization || '').replace('Bearer ', ''), c = claims(auth);
  const json = (code, o) => { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(o)) };
  LOG.push(req.method + ' ' + u.pathname); if (process.env.V) console.log(req.method, u.pathname, body.slice(0, 200));
  try {
    if (u.pathname === '/auth/v1/signup') {   // signInAnonymously
      const id = crypto.randomUUID(); await pool.query('insert into auth.users (id, is_anonymous) values ($1, true)', [id]);
      return json(200, session(mkUser(id, true)));
    }
    if (u.pathname === '/auth/v1/user') return c ? json(200, mkUser(c.sub, c.is_anonymous)) : json(401, { msg: 'no' });
    if (u.pathname === '/auth/v1/logout') { res.writeHead(204); return res.end() }
    if (u.pathname === '/__log') return json(200, LOG);
    if (u.pathname === '/__novo') {   // cria usuário "Google" de teste
      const id = crypto.randomUUID(); await pool.query('insert into auth.users (id) values ($1)', [id]);
      return json(200, session(mkUser(id, false, { full_name: 'Teste Google' })));
    }
    const m = /^\/rest\/v1\/rpc\/(\w+)$/.exec(u.pathname);
    if (m) {
      const args = body ? JSON.parse(body) : {}, ks = Object.keys(args);
      const sql = 'select public.' + m[1] + '(' + ks.map((k, i) => k + ' => $' + (i + 1)).join(', ') + ') r';
      const vals = ks.map(k => typeof args[k] === 'object' && args[k] !== null ? JSON.stringify(args[k]) : args[k]);
      const r = await asUser(c && c.sub ? c : null, cl => cl.query(sql, vals));
      return json(200, r.rows[0].r);
    }
    if (u.pathname === '/rest/v1/config') {
      const rows = [].concat(JSON.parse(body || '[]'));
      await asUser(c, async cl => { for (const x of rows) await cl.query('insert into public.config (usuario, dados, atualizado_em) values ($1,$2,$3) on conflict (usuario) do update set dados = excluded.dados, atualizado_em = excluded.atualizado_em', [x.usuario, JSON.stringify(x.dados), x.atualizado_em]) });
      res.writeHead(201); return res.end();
    }
    json(404, { message: 'nada aqui ' + u.pathname });
  } catch (e) { json(400, { code: e.code || 'P0001', message: e.message }) }
}).listen(8081);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json', '.webmanifest': 'application/manifest+json' };
http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(ROOT, p); if (!f.startsWith(ROOT)) { res.writeHead(403); return res.end() }
  fs.readFile(f, (e, d) => { if (e) { res.writeHead(404); return res.end() } res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d) });
}).listen(8080);
console.log('mock pronto');

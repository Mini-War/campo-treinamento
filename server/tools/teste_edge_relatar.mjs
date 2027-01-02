// Roda a Edge Function supabase/functions/relatar-partida/index.ts no Node (sem Deno, sem Supabase):
// imita Deno.env/Deno.serve e o banco (as 3 funções SQL), manda pedidos e imprime os resultados em JSON.
// Usado por relatar_partida.test.js:  node --experimental-strip-types tools/teste_edge_relatar.mjs
import crypto from 'node:crypto';
const SEG = 'segredo-de-teste-local';
const envs = { MW_SERVIDOR_SEGREDO: SEG, SUPABASE_URL: 'http://banco.falso', SUPABASE_SERVICE_ROLE_KEY: 'chave-falsa-de-teste' };
let handler = null;
globalThis.Deno = { env: { get: k => envs[k] }, serve: fn => { handler = fn; } };
const banco = { partidas: new Set(), mmr: {}, ranque: {}, chamadas: [] };
const perfis = { 'aaaaaaaa-0000-0000-0000-000000000001': { nivel: 12, honra: 100 }, 'aaaaaaaa-0000-0000-0000-000000000002': { nivel: 12, honra: 100 } };
globalThis.fetch = async (url, o) => {
  const nome = url.split('/rpc/')[1], a = JSON.parse(o.body);
  banco.chamadas.push(nome);
  if (o.headers.apikey !== envs.SUPABASE_SERVICE_ROLE_KEY) return new Response('{}', { status: 401 });
  if (nome === 'mw_estado_ranqueada') {
    const out = {}; for (const u of a.usuarios) if (perfis[u]) out[u] = { ...perfis[u], abandonos7d: 0, mmr: banco.mmr[u] || {}, ranque: banco.ranque[u] || {} };
    return new Response(JSON.stringify(out));
  }
  if (nome === 'mw_relatar_partida') {
    if (banco.partidas.has(a.rel.id)) return new Response(JSON.stringify({ ok: true, repetida: true }));
    banco.partidas.add(a.rel.id);
    for (const j of a.calc.jogadores) { (banco.mmr[j.id] ||= {})[a.rel.fila] = j.mmr; (banco.ranque[j.id] ||= {})[a.rel.fila] = j.ranque; }
    return new Response(JSON.stringify({ ok: true }));
  }
  if (nome === 'mw_punir_recusa') return new Response('');
  return new Response('{}', { status: 404 });
};
await import('../../supabase/functions/relatar-partida/index.ts');
async function pedir(corpo, { ts = Date.now(), seg = SEG } = {}) {
  const txt = JSON.stringify(corpo), sig = crypto.createHmac('sha256', seg).update(ts + '.' + txt).digest('hex');
  const r = await handler(new Request('http://x/', { method: 'POST', body: txt, headers: { 'x-mw-ts': String(ts), 'x-mw-assinatura': sig } }));
  return { status: r.status, body: await r.json() };
}
const A = 'aaaaaaaa-0000-0000-0000-000000000001', B = 'aaaaaaaa-0000-0000-0000-000000000002';
const partida = id => ({ id, fila: 'duelo1', modo: 'x1', mapa: 'praia', vencedor: 'a', duracaoS: 200, jogadores: [{ id: 'u_' + A, time: 0, stats: { abates: 5 } }, { id: 'u_' + B, time: 1, stats: { abates: 2 } }] });
const out = {};
out.semAssinatura = (await pedir({ acao: 'estado', usuarios: [A] }, { seg: 'errado' })).status;
out.velho = (await pedir({ acao: 'estado', usuarios: [A] }, { ts: Date.now() - 10 * 60e3 })).status;
out.estado = (await pedir({ acao: 'estado', usuarios: [A, 'lixo'] })).body;
out.curta = (await pedir({ acao: 'relatar', partida: { ...partida('11111111-1111-1111-1111-111111111111'), duracaoS: 10 } })).body;
out.p1 = (await pedir({ acao: 'relatar', partida: partida('11111111-1111-1111-1111-111111111112') })).body;
out.repetida = (await pedir({ acao: 'relatar', partida: partida('11111111-1111-1111-1111-111111111112') })).body;
for (let i = 3; i <= 6; i++) out['p' + i] = (await pedir({ acao: 'relatar', partida: partida('11111111-1111-1111-1111-11111111111' + i) })).body;
out.recusa = (await pedir({ acao: 'recusa', usuario: A, n: 2 })).body;
out.banco = { partidas: banco.partidas.size, ranqueA: banco.ranque[A].duelo1, ranqueB: banco.ranque[B].duelo1 };
console.log(JSON.stringify(out));

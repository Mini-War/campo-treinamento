// Edge Function "relatar-partida" (Supabase, Deno). Quem chama: SÓ o servidor de partidas do Mini War (server/).
// O navegador nunca chama esta função e nunca manda resultado.
//
// Ações (POST com JSON):
//   {acao:'estado',  usuarios:[uuid...]}            -> nível, honra, punição, nota e elo nas 3 filas (para procurar partida)
//   {acao:'relatar', partida:{...relatório...}}    -> confere, calcula com shared/ranque.js e grava tudo numa transação
//   {acao:'recusa',  usuario:uuid, n:int}          -> quem não aceitou a partida fica uns minutos sem ranqueada
//
// Segurança:
//   - cabeçalhos x-mw-ts (hora em ms) e x-mw-assinatura = HMAC-SHA256(segredo, ts + "." + corpo) em hexadecimal.
//     O segredo fica SÓ nos segredos do Supabase (MW_SERVIDOR_SEGREDO) e no .env do servidor. Pedido com mais de 5 min: recusado.
//   - grava com a chave service_role, que o Supabase já coloca em SUPABASE_SERVICE_ROLE_KEY (nunca vai para o código nem para o jogo).
//   - mesmo id de partida duas vezes => {repetida:true}, nada conta de novo (chave única no banco).
// Publicar: supabase functions deploy relatar-partida --no-verify-jwt   (o acesso é pela assinatura acima)
import '../_shared/ranque.js';

// deno-lint-ignore no-explicit-any
const R: any = (globalThis as any).MW_RANQUE;
const env = (k: string) => Deno.env.get(k) ?? '';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

async function hmacHex(segredo: string, texto: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(segredo), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(texto)));
  return Array.from(sig, b => b.toString(16).padStart(2, '0')).join('');
}
function iguais(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

async function rpc(nome: string, args: unknown) {
  const r = await fetch(env('SUPABASE_URL') + '/rest/v1/rpc/' + nome, {
    method: 'POST',
    headers: { 'content-type': 'application/json', apikey: env('SUPABASE_SERVICE_ROLE_KEY'), authorization: 'Bearer ' + env('SUPABASE_SERVICE_ROLE_KEY') },
    body: JSON.stringify(args),
  });
  const t = await r.text();
  if (!r.ok) throw new Error('rpc ' + nome + ' ' + r.status + ' ' + t.slice(0, 200));
  return t ? JSON.parse(t) : null;
}

const semPrefixo = (id: string) => String(id || '').replace(/^u_/, '');
const dias = (em?: string | null) => (em ? Math.max(0, Math.floor((Date.now() - Date.parse(em)) / 86400e3)) : 0);

// deno-lint-ignore no-explicit-any
async function relatar(rel: any) {
  rel.jogadores = (rel.jogadores || []).map((j: any) => ({ ...j, id: semPrefixo(j.id) }));
  const erros: string[] = R.validarRelatorio(rel);
  if (rel.jogadores.some((j: any) => !UUID.test(j.id))) erros.push('conta');
  if (erros.length) return json(400, { ok: false, erros });
  const est = await rpc('mw_estado_ranqueada', { usuarios: rel.jogadores.map((j: any) => j.id) });
  const entrada = rel.jogadores.map((j: any) => {
    const e = est[j.id];
    if (!e) throw new Error('conta desconhecida');
    let mmr = e.mmr[rel.fila] || R.notaNova(e.mmr.casual);
    if (e.mmr[rel.fila]) mmr = { ...R.inativo(mmr, dias(mmr.em)), partidas: mmr.partidas };   // parado: a incerteza cresce
    const ranque = e.ranque[rel.fila] ? { ...e.ranque[rel.fila] } : R.ranqueNovo(!!e.mmr[rel.fila]); // já jogou a fila em outra temporada: 3 partidas de posicionamento
    if (e.ranque[rel.fila]) ranque.pr = R.decaimento(ranque.pr, dias(ranque.em));
    j.mmrAntes = { r: mmr.r, rd: mmr.rd };
    return {
      id: j.id, time: j.time, pontos: j.pontos, stats: j.stats, abandonou: !!j.abandonou, abandonoCedo: !!j.abandonoCedo,
      mmr, ranque, fatorGrupo: j.fatorGrupo, mesmoAdv: j.mesmoAdv, abandonos7d: Number(e.abandonos7d || 0) + 1, historico: j.historico,
    };
  });
  const calc = R.calcularPartida({ fila: rel.fila, modo: rel.modo, vencedor: rel.vencedor, duracaoS: rel.duracaoS, rodadas: rel.rodadas, jogadores: entrada });
  rel.versaoRegras = R.CFG.versaoRegras;
  const gravou = await rpc('mw_relatar_partida', { rel, calc });
  if (gravou && gravou.repetida) return json(200, { ok: true, repetida: true });
  return json(200, {
    ok: true, anulada: !!calc.anulada,
    jogadores: calc.jogadores.map((j: any) => ({ id: j.id, resultado: j.resultado, delta: j.delta, bonus: j.bonus, prAntes: j.prAntes, prDepois: j.prDepois, eventos: j.eventos, posRest: j.ranque.posRest, escudos: j.ranque.escudos })),
  });
}

Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') return json(405, { ok: false });
  const segredo = env('MW_SERVIDOR_SEGREDO');
  if (!segredo || !env('SUPABASE_URL') || !env('SUPABASE_SERVICE_ROLE_KEY')) return json(503, { ok: false, erro: 'configuracao' });
  const corpo = await req.text();
  if (corpo.length > 64 * 1024) return json(413, { ok: false });
  const ts = req.headers.get('x-mw-ts') || '', sig = (req.headers.get('x-mw-assinatura') || '').toLowerCase();
  if (!ts || Math.abs(Date.now() - Number(ts)) > 5 * 60e3) return json(401, { ok: false, erro: 'hora' });
  if (!iguais(await hmacHex(segredo, ts + '.' + corpo), sig)) return json(401, { ok: false, erro: 'assinatura' });
  // deno-lint-ignore no-explicit-any
  let m: any;
  try { m = JSON.parse(corpo); } catch { return json(400, { ok: false, erro: 'json' }); }
  try {
    if (m.acao === 'estado') {
      const us = (m.usuarios || []).map(semPrefixo).filter((u: string) => UUID.test(u)).slice(0, 10);
      return json(200, { ok: true, estado: await rpc('mw_estado_ranqueada', { usuarios: us }) });
    }
    if (m.acao === 'relatar') return await relatar(m.partida || {});
    if (m.acao === 'recusa') {
      const u = semPrefixo(m.usuario); if (!UUID.test(u)) return json(400, { ok: false });
      const p = R.punicaoRecusa(Number(m.n) || 1);
      await rpc('mw_punir_recusa', { usuario: u, minutos: p.minutos, honra: p.honra });
      return json(200, { ok: true, ...p });
    }
    return json(400, { ok: false, erro: 'acao' });
  } catch (e) {
    console.error('relatar-partida', String(e));
    return json(500, { ok: false, erro: 'interno' });
  }
});

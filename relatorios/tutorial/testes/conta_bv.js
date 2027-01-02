// Presente de boas-vindas com conta (Supabase de mentira + Postgres local com 0001-0008)
const { chromium } = require('playwright');const { Pool } = require('pg');
const db = new Pool({ host: '127.0.0.1', user: 'postgres', password: 'teste', database: 'mwbv' });
const CFGJS = "window.MW_SUPABASE={url:'http://localhost:8152',chave:'sb_publishable_teste'};window.MW_LOGIN=true;";
const W = t => new Promise(r => setTimeout(r, t));const ok = (c, t) => console.log((c ? 'OK   ' : 'FALHA') + ' ' + t);
const q = async (s, a) => (await db.query(s, a)).rows;
(async () => {
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });const errs = [];
  async function abrir(storage, url) {
    const ctx = await br.newContext({ viewport: { width: 1280, height: 720 } });
    await ctx.route('**/js/conta_config.js*', r => r.fulfill({ contentType: 'text/javascript', body: CFGJS }));await ctx.route('**/fonts.googleapis.com/**', r => r.abort());
    if (storage) await ctx.addInitScript(s => { if (!sessionStorage.getItem('_init')) { sessionStorage.setItem('_init', '1'); for (const k in s) localStorage.setItem(k, s[k]) } }, storage);
    const pg = await ctx.newPage(); pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED|status of 400/.test(m.text())) errs.push(m.text()) });
    await pg.goto('http://localhost:8151/' + url); return { ctx, pg };
  }
  const espera = async (pg, f, ms = 20000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await pg.evaluate(f)) return true; await W(300) } return false };
  // 1. convidado (conta anônima) responde o questionário
  const { ctx, pg } = await abrir(null, '?intro=1&tut=1');
  await espera(pg, () => !document.getElementById('tGuest').hidden);await pg.click('#tGuest');
  ok(await espera(pg, () => !!document.querySelector('#bvOv.show')), 'questionário apareceu depois de "Jogar como convidado"');
  for (const v of ['rush', 'r', 'neon', 'visual']) { await pg.click('#bvOv .opt[data-v="' + v + '"]'); await W(250) }
  await W(4500);const loc = await pg.evaluate(() => __mw.S.bv.itens);console.log('     itens no aparelho:', JSON.stringify(loc));
  await pg.click('#bvOv .go');await W(500);await pg.click('#tutNo');
  ok(await espera(pg, () => window.MWConta.user && MWConta.pronto && MWConta.pendentes() === 0, 25000), 'sincronizou com a nuvem');
  await pg.evaluate(() => MWConta.sincronizar());await W(2500);
  const uid = await pg.evaluate(() => MWConta.user.id);
  const pf = (await q('select boas_vindas_em from perfis where id=$1', [uid]))[0];
  const inv = await q('select tipo, item from inventario where usuario=$1 order by tipo,item', [uid]);
  ok(pf && pf.boas_vindas_em, 'servidor anotou boas_vindas_em');
  ok(loc.every(([t, i]) => inv.some(x => x.tipo === t && x.item === i)), 'os 4 itens estão no inventário do servidor: ' + inv.map(x => x.tipo + ':' + x.item).join(', '));
  // 2. pedir de novo (alguém mexendo no aparelho): o servidor recusa e o jogo tira o item
  await pg.evaluate(() => __tut.mwEv('boasvindas', { itens: [{ tipo: 'gsk', item: 'magma' }], resp: {} }));await W(4000);
  const inv2 = await q("select item from inventario where usuario=$1 and item='magma'", [uid]);
  ok(inv2.length === 0, 'segundo pedido recusado no servidor (sem magma)');
  ok(!(await pg.evaluate(() => __mw.P.own.gsk.includes('magma'))), 'jogo não ficou com o item do segundo pedido');
  const nmov = (await q("select count(*)::int n from movimentos where usuario=$1 and tipo='boasvindas'", [uid]))[0].n;ok(nmov === 1, '1 movimento boasvindas no extrato (' + nmov + ')');
  // 3. outro aparelho na mesma conta: não mostra o questionário de novo
  const auth = await pg.evaluate(() => localStorage.getItem('mw_auth'));
  const B = await abrir({ mw_auth: auth }, '?tut=1');await W(9000);
  ok(!(await B.pg.evaluate(() => !!document.querySelector('#bvOv.show'))), 'outro aparelho (mesma conta): questionário não aparece');
  ok(await B.pg.evaluate(() => !!(__mw.S.bv && __mw.S.bv.ok)), 'outro aparelho recebeu S.bv.ok da nuvem');
  // 4. sem conta, depois entra: a importação leva os itens e o servidor anota o presente
  const C = await abrir(null, '?tut=1');await espera(C.pg, () => !!document.querySelector('#bvOv.show'));
  for (const v of ['sniper', 'b', 'gelo', 'fin']) { await C.pg.click('#bvOv .opt[data-v="' + v + '"]'); await W(250) }
  await W(4500);const locC = await C.pg.evaluate(() => __mw.S.bv.itens);await C.pg.click('#bvOv .go');await W(500);
  await C.pg.evaluate(() => MWConta.convidado());ok(await espera(C.pg, () => window.MWConta.user && MWConta.pronto, 25000), 'sem conta → convidado: sincronizou');await W(2000);
  const uidC = await C.pg.evaluate(() => MWConta.user.id);const invC = await q('select tipo, item from inventario where usuario=$1', [uidC]);const pfC = (await q('select boas_vindas_em from perfis where id=$1', [uidC]))[0];
  ok(locC.every(([t, i]) => invC.some(x => x.tipo === t && x.item === i)), 'importação levou os 4 itens: ' + invC.map(x => x.tipo + ':' + x.item).join(', '));
  ok(pfC && pfC.boas_vindas_em, 'servidor anotou o presente que veio do aparelho');
  console.log('ERROS', errs.slice(0, 6));await br.close();await db.end();
})();

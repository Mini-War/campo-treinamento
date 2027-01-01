const { chromium } = require('playwright');
const { Pool } = require('pg');
const db = new Pool({ host: '127.0.0.1', user: 'postgres', password: 'teste', database: 'mwtest' });
const CFGJS = "window.MW_SUPABASE={url:'http://localhost:8081',chave:'x',botoes:true};window.MW_LOGIN=true;";
const ok = (c, t) => console.log((c ? 'OK   ' : 'FALHA') + ' ' + t);
const abrirPerfil = pg => pg.evaluate(() => { for (const x of document.querySelectorAll('.ov')) x.classList.remove('show'); document.getElementById('pProf').classList.add('show') });
(async () => {
  const br = await chromium.launch(); const errs = [];
  const ctx = await br.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
  await ctx.route('**/js/conta_config.js*', r => r.fulfill({ contentType: 'text/javascript', body: CFGJS }));
  await ctx.addInitScript(() => { if (!sessionStorage.getItem('_i')) { sessionStorage.setItem('_i', '1'); localStorage.setItem('campoTreino.v1', JSON.stringify({ name: 'Teste', prof: { lvl: 60, gold: 9000, dia: 100 } })) } });
  const pg = await ctx.newPage(); pg.on('pageerror', e => errs.push(e.message)); pg.on('dialog', d => d.accept());
  // 1. sem conta: sem botões de nível; "Zerar meu progresso" zera o aparelho
  await pg.goto('http://localhost:8080/?skipintro=1'); await pg.waitForFunction(() => window.__mw, null, { timeout: 40000 }); await pg.waitForTimeout(1500);
  await abrirPerfil(pg); await pg.waitForTimeout(500);
  ok(!(await pg.isVisible('.lvtest')), 'botões antigos "Nível (teste)" sumiram');
  await pg.screenshot({ path: 'perfil_sem_conta.jpg', quality: 75 });
  await Promise.all([pg.waitForNavigation(), pg.click('#contaBox button:has-text("Zerar")')]);
  await pg.waitForFunction(() => window.__mw, null, { timeout: 40000 });
  const z = await pg.evaluate(() => ({ lvl: __mw.P.lvl, gold: __mw.P.gold, name: __mw.S.name }));
  ok(z.lvl === 1 && z.gold === 300 && z.name === 'Teste', 'sem conta, "Zerar meu progresso": ' + JSON.stringify(z));
  // 2. conta normal: sem painel de teste
  await pg.evaluate(() => MWConta.convidado()); await pg.waitForFunction(() => MWConta.pronto, null, { timeout: 20000 });
  const uid = await pg.evaluate(() => MWConta.user.id);
  await abrirPerfil(pg); await pg.waitForTimeout(500);
  ok(!(await pg.isVisible('.testebox')), 'conta normal não vê o painel de teste');
  ok(await pg.evaluate(async () => { try { await MWConta.sb.rpc('mw_teste', { acao: 'ouro', valor: 999 }).then(r => { if (r.error) throw r.error }); return false } catch (e) { return true } }), 'conta normal chamando mw_teste direto é recusada');
  // 3. dono marca como testadora: painel aparece e funciona
  await db.query('update perfis set testador=true where id=$1', [uid]);
  await pg.evaluate(() => MWConta.sincronizar()); await pg.evaluate(async () => { const { data } = await MWConta.sb.rpc('mw_estado'); MWConta.estado = data });
  await pg.evaluate(() => { document.getElementById('pProf').classList.remove('show') }); await pg.waitForTimeout(100); await abrirPerfil(pg); await pg.waitForTimeout(500);
  ok(await pg.isVisible('.testebox'), 'conta testadora vê o painel de teste');
  await pg.screenshot({ path: 'perfil_testador.jpg', quality: 75 });
  await pg.click('.testebox button:has-text("+10.000 ouro")'); await pg.waitForTimeout(1500);
  await pg.click('.testebox button:has-text("Nível 100")'); await pg.waitForTimeout(1500);
  const p = (await db.query('select nivel, ouro from perfis where id=$1', [uid])).rows[0];
  const l = await pg.evaluate(() => ({ lvl: __mw.P.lvl, gold: __mw.P.gold }));
  ok(p.nivel === 100 && p.ouro === 10300 && l.lvl === 100, 'painel: nível 100 e +10.000 ouro (nuvem ' + JSON.stringify(p) + ', jogo ' + JSON.stringify(l) + ')');
  ok(errs.length === 0, 'erros: ' + JSON.stringify(errs));
  await br.close(); await db.end();
})().catch(e => { console.error(e); process.exit(1) });

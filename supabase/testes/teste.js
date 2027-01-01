// Teste de ponta a ponta do login/nuvem com o "Supabase de mentira" (mock.js).
const { chromium } = require('playwright');
const { Pool } = require('pg');
const db = new Pool({ host: '127.0.0.1', user: 'postgres', password: 'teste', database: 'mwtest' });
const OUT = process.argv[2] || '.';
const CFGJS = "window.MW_SUPABASE={url:'http://localhost:8081',chave:'sb_publishable_teste'};window.MW_LOGIN=true;";
const LOCAL = { name: 'Kairo', prof: { lvl: 7, xp: 50, gold: 5000, dia: 45, games: 12, wins: 5, kills: 80, av: '', own: { chars: [], wing: [], hat: ['bone'], sword: ['ciano', 'verde'], perks: { velo: 1 } }, eq: { wing: '', hat: 'bone', sword: 'verde', perks: ['velo', ''] }, daily: null } };
const ok = (c, t) => console.log((c ? 'OK   ' : 'FALHA') + ' ' + t);
const q = async (s, a) => (await db.query(s, a)).rows;
(async () => {
  const br = await chromium.launch();
  const errs = [];
  async function abrir(ctxOpts, storage, url) {
    const ctx = await br.newContext(ctxOpts);
    await ctx.route('**/js/conta_config.js*', r => r.fulfill({ contentType: 'text/javascript', body: CFGJS }));
    await ctx.addInitScript(s => { if (!sessionStorage.getItem('_init')) { sessionStorage.setItem('_init', '1'); for (const k in s) localStorage.setItem(k, s[k]) } }, storage);
    const pg = await ctx.newPage(); pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()) });
    await pg.goto('http://localhost:8080/' + (url || '?intro=1')); return { ctx, pg };
  }
  // ===== 1. aparelho com progresso antigo, entra como convidado =====
  const A = await abrir({ viewport: { width: 900, height: 420 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, { 'campoTreino.v1': JSON.stringify(LOCAL) });
  const pg = A.pg;
  await pg.waitForSelector('#tGuest:visible', { timeout: 30000 }); await pg.waitForTimeout(800);
  await pg.screenshot({ path: OUT + '/1_inicio_login.jpg', quality: 80 });
  ok(await pg.isVisible('#tGoogle'), 'tela de início mostra "Entrar com Google" e "Jogar como convidado"');
  await pg.click('#tGuest');
  await pg.waitForFunction(() => window.MWConta && MWConta.user && MWConta.pronto, null, { timeout: 20000 });
  const uid = await pg.evaluate(() => MWConta.user.id);
  let p = (await q('select * from perfis where id=$1', [uid]))[0];
  ok(p && p.nivel === 7 && p.ouro === 5000 && p.diamante === 45 && p.nome === 'Kairo', 'convidado: progresso do aparelho foi para a nuvem (nível ' + (p && p.nivel) + ', ouro ' + (p && p.ouro) + ', nome ' + (p && p.nome) + ')');
  const inv = await q('select tipo,item,nivel from inventario where usuario=$1 order by 1,2', [uid]);
  ok(inv.length === 3, 'itens importados: ' + inv.map(i => i.tipo + ':' + i.item + ':' + i.nivel).join(', '));
  ok(p.equipado.hat === 'bone' && p.equipado.sword === 'verde', 'equipado importado: ' + JSON.stringify(p.equipado));
  // ===== 2. "hack": muda ouro no aparelho e joga uma partida: nuvem corrige =====
  await pg.evaluate(() => { __mw.P.gold = 999999; __mw.save(); MWConta.ev('partida', { vitoria: true, abates: 5, extra: 0, modo: 'tdm' }) });
  await pg.waitForFunction(() => __mw.P.gold < 999999, null, { timeout: 10000 });
  const g = await pg.evaluate(() => __mw.P.gold);
  ok(g === 5000 + 40 + 25 + 60, 'ouro inventado no aparelho foi desfeito; partida pagou certo: ' + g + ' (esperado 5125)');
  // compra sem diamantes suficientes: recusada e desfeita no aparelho
  await pg.evaluate(() => { __mw.P.own.hat.push('coroa'); MWConta.ev('compra', { tipo: 'hat', item: 'coroa', nivel: 0 }) });
  await pg.waitForFunction(() => !__mw.P.own.hat.includes('coroa'), null, { timeout: 10000 });
  ok(true, 'compra de coroa (60 diamantes, tinha 45) recusada pelo servidor e tirada do aparelho');
  // compra certa pela loja de verdade (asas? não tem ouro pra 2500... tem 5125: compra "Asas de anjo")
  await pg.evaluate(() => { const P = __mw.P; P.gold -= 2500; P.own.wing.push('anjo'); MWConta.ev('compra', { tipo: 'wing', item: 'anjo', nivel: 0 }) });
  await pg.waitForTimeout(1500);
  p = (await q('select * from perfis where id=$1', [uid]))[0];
  ok(p.ouro === 2625 && (await q("select 1 from inventario where usuario=$1 and item='anjo'", [uid])).length === 1, 'compra válida gravada (ouro na nuvem ' + p.ouro + ')');
  // ===== 3. sem internet: fica na fila e manda depois =====
  await A.ctx.setOffline(true);
  await pg.evaluate(() => MWConta.ev('partida', { vitoria: false, abates: 2, extra: 0, modo: 'tdm' }));
  await pg.waitForTimeout(1500);
  ok(await pg.evaluate(() => MWConta.pendentes()) === 1, 'sem internet: partida ficou na fila do aparelho');
  await A.ctx.setOffline(false); await pg.evaluate(() => dispatchEvent(new Event('online')));
  await pg.waitForFunction(() => MWConta.pendentes() === 0, null, { timeout: 15000 });
  p = (await q('select * from perfis where id=$1', [uid]))[0];
  ok(p.partidas === 14, 'internet voltou: fila enviada (partidas na nuvem ' + p.partidas + ')');
  // ===== 4. teclas e equipar vão para a nuvem =====
  await pg.evaluate(() => { __mw.S.keys.jump = 'KeyK'; __mw.P.eq.wing = 'anjo'; __mw.save(); return MWConta.sincronizar() });
  await pg.waitForTimeout(1500);
  const cf = (await q('select dados from config where usuario=$1', [uid]))[0];
  p = (await q('select * from perfis where id=$1', [uid]))[0];
  ok(cf && cf.dados.keys && cf.dados.keys.jump === 'KeyK', 'tecla de pular mudada foi para a nuvem');
  ok(p.equipado.wing === 'anjo', 'asa equipada foi para a nuvem');
  // perfil com a caixinha da conta
  await pg.evaluate(() => document.querySelector('[data-open="pProf"], #bProf, .mprof') && 0);
  await pg.evaluate(() => { const o = document.getElementById('pProf'); for (const x of document.querySelectorAll('.ov')) x.classList.remove('show'); o.classList.add('show') });
  await pg.waitForTimeout(500);
  await pg.screenshot({ path: OUT + '/2_perfil_convidado.jpg', quality: 80 });
  ok(/convidado/.test(await pg.textContent('#contaBox')), 'Perfil mostra a caixinha "Você é convidado" com Entrar com Google');
  // ===== 5. mesma conta, agora "com Google", em outro aparelho (PC, sem nada salvo) =====
  await pg.close();
  const sess = { access_token: '', token_type: 'bearer', expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, refresh_token: 'r', user: { id: uid, aud: 'authenticated', role: 'authenticated', is_anonymous: false, user_metadata: { full_name: 'Kairo Teste' }, app_metadata: {}, identities: [] } };
  const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
  sess.access_token = b64({ alg: 'HS256' }) + '.' + b64({ sub: uid, role: 'authenticated', is_anonymous: false, exp: sess.expires_at }) + '.x';
  await q('update auth.users set is_anonymous=false where id=$1', [uid]);
  const B = await abrir({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 }, { mw_auth: JSON.stringify(sess) });
  const pb = B.pg;
  await pb.waitForSelector('#tGoogle:visible', { timeout: 30000 });
  await pb.waitForFunction(() => /Jogar como/.test(document.getElementById('tGoogle').textContent), null, { timeout: 15000 });
  await pb.waitForTimeout(500);
  await pb.screenshot({ path: OUT + '/3_inicio_conectado_pc.jpg', quality: 80 });
  ok(true, 'PC novo já conectado: botão mostra "' + (await pb.textContent('#tGoogle')).trim() + '"');
  await pb.click('#tGoogle');
  await pb.waitForFunction(() => window.__mw && __mw.P.lvl === 7 && MWConta.pronto, null, { timeout: 20000 });
  const st = await pb.evaluate(() => ({ lvl: __mw.P.lvl, gold: __mw.P.gold, wing: __mw.P.own.wing, jump: __mw.S.keys.jump, name: __mw.S.name, eq: __mw.P.eq.wing }));
  ok(st.lvl === 7 && st.jump === 'KeyK' && st.name === 'Kairo' && st.wing.includes('anjo') && st.eq === 'anjo', 'PC novo recebeu tudo da nuvem: ' + JSON.stringify(st));
  await pb.evaluate(() => { for (const x of document.querySelectorAll('.ov')) x.classList.remove('show'); document.getElementById('pProf').classList.add('show') });
  await pb.waitForTimeout(600);
  await pb.screenshot({ path: OUT + '/4_perfil_google_pc.jpg', quality: 80 });
  ok(/Conectado com Google/.test(await pb.textContent('#contaBox')), 'Perfil mostra "Conectado com Google" + Sair + Apagar minha conta');
  // ===== 6. apagar a conta =====
  pb.on('dialog', d => d.accept());
  await pb.click('#contaBox button:has-text("Apagar")');
  await pb.waitForTimeout(1500);
  ok((await q('select 1 from perfis where id=$1', [uid])).length === 0, 'Apagar minha conta apagou tudo da nuvem');
  // ===== 7. sem configuração (como está hoje no ar): nada muda =====
  const C = await br.newContext(); const pc = await C.newPage(); pc.on('pageerror', e => errs.push(e.message));
  await pc.goto('http://localhost:8080/?intro=1'); await pc.waitForSelector('#tTap:visible', { timeout: 30000 });
  ok(!(await pc.isVisible('#tGoogle')) && await pc.evaluate(() => !document.querySelector('script[src*="supabase.min"]')), 'sem Project URL: tela igual à de hoje, supabase-js nem é baixado');
  ok(errs.length === 0, 'erros no console: ' + JSON.stringify(errs.slice(0, 5)));
  await br.close(); await db.end();
})().catch(e => { console.error(e); process.exit(1) });

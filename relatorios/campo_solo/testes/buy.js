const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const out={};const errs=[];
 const mk=async(mob)=>{const p=await (await b.newContext(mob?{viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:2}:{viewport:{width:960,height:540},deviceScaleFactor:2})).newPage();p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED/.test(m.text()))errs.push(m.text())});await p.route('**/fonts.googleapis.com/**',r=>r.abort());await p.goto('http://localhost:8116/');await p.waitForTimeout(1200);return p};
 // A) Campo PC
 let p=await mk(false);await p.click('#mPlay');await p.click('#pbCampo');await p.waitForTimeout(2500);await p.click('#loadGo');await p.waitForTimeout(500);
 await p.keyboard.press('KeyB');await p.waitForTimeout(500);out.tabs=await p.$$eval('.btabs button',b=>b.map(x=>x.textContent));await p.screenshot({path:'f_loja_abas_pc.jpg',quality:80});
 await p.click('.btabs button[data-t=pist]');await p.waitForTimeout(300);await p.screenshot({path:'f_loja_pistolas_pc.jpg',quality:80});
 await p.click('.btabs button[data-t=prot]');await p.waitForTimeout(300);await p.click('.pgrp .bt:nth-of-type(3)');await p.waitForTimeout(300);out.campoArmor=await p.evaluate(()=>[window.__game.me.armor,window.__game.me.helmet]);await p.screenshot({path:'f_loja_protecao_pc.jpg',quality:80});
 await p.click('.btabs button[data-t=item]');await p.waitForTimeout(200);out.itemBtn=await p.isVisible('.bitem .btn');
 await p.click('.btabs button[data-t=main]');await p.click('#loadGo');await p.waitForTimeout(300);
 await p.keyboard.press('KeyO');await p.waitForTimeout(400);out.cfgOpen=await p.isVisible('#campoCfg');await p.screenshot({path:'f_opcoes_campo_pc.jpg',quality:80});await p.click('#campoCfgBack');
 await p.close();
 // B) Campo celular
 p=await mk(true);await p.tap('#mPlay');await p.tap('#pbCampo');await p.waitForTimeout(2500);await p.tap('#loadGo');await p.waitForTimeout(600);
 out.shopCtl=await p.evaluate(()=>{const e=document.querySelector('.ctl[data-id=shop]');return e?!e.classList.contains('hide')&&getComputedStyle(e).display!=='none':null});
 await p.evaluate(()=>document.querySelector('.ctl[data-id=shop]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerType:'touch'})));await p.waitForTimeout(600);
 out.mobLoad=await p.isVisible('#load');if(!out.mobLoad){await p.tap('#cbW');await p.waitForTimeout(500);out.mobLoad2=await p.isVisible('#load')}
 await p.screenshot({path:'f_loja_abas_cel.jpg',quality:80});
 await p.tap('.btabs button[data-t=prot]');await p.waitForTimeout(300);await p.screenshot({path:'f_loja_protecao_cel.jpg',quality:80});
 await p.tap('#loadGo');await p.waitForTimeout(300);await p.tap('#cbCfg');await p.waitForTimeout(400);await p.screenshot({path:'f_opcoes_campo_cel.jpg',quality:80});await p.close();
 // C) solo contra bots
 p=await mk(false);await p.evaluate(()=>{window.__game.S.home='bomba'});await p.click('#mPlay');await p.waitForTimeout(300);await p.screenshot({path:'f_tela_plante_solo.jpg',quality:80});await p.click('#pbSolo');await p.waitForTimeout(300);
 out.soloModes=await p.$$eval('#oMode button',b=>b.filter(x=>x.style.display!=='none').map(x=>x.dataset.v));
 await p.click('#oMode [data-v=tdm]');await p.waitForTimeout(200);out.sideVis=await p.isVisible('#oSideW');out.sideTxt=await p.$$eval('#oSide button',b=>b.map(x=>x.textContent));await p.click('#oSide [data-v="1"]');await p.click('#oDiff [data-v=facil]');
 await p.screenshot({path:'f_solo_bots.jpg',quality:80});
 await p.click('#setupGo');await p.waitForTimeout(1500);out.tdm={team:await p.evaluate(()=>window.__game.me.team),char:await p.evaluate(()=>window.__game.me.char)};
 out.swapBtn=await p.isVisible('.sideswap');
 // proteção grátis no mata-mata
 await p.evaluate(()=>{const e=[...document.querySelectorAll('.pgrp .bt')][2];e&&e.click()});await p.waitForTimeout(200);await p.screenshot({path:'f_tdm_lado_protecao.jpg',quality:80});
 await p.click('.sideswap');await p.waitForTimeout(500);out.tdm2={team:await p.evaluate(()=>window.__game.me.team),char:await p.evaluate(()=>window.__game.me.char),btn:await p.textContent('.sideswap')};
 await p.click('#loadGo');await p.waitForTimeout(1200);out.tdmArmor=await p.evaluate(()=>{const g=window.__game;return {me:[g.me.armor,g.me.helmet],bots:g.fighters.filter(f=>f.kind==='bot').map(f=>f.team+':'+f.armor+(f.helmet?'h':''))}});
 await p.close();
 // D) Plante a bomba: colete e capacete na loja
 p=await mk(false);await p.evaluate(()=>{window.__game.S.home='bomba'});await p.click('#mPlay');await p.click('#pbSolo');await p.click('#oMode [data-v=bomba]');await p.click('#oMap [data-v=vespera]');await p.click('#setupGo');await p.waitForTimeout(2500);
 out.bombLoad=await p.isVisible('#load');const m0=await p.evaluate(()=>window.__game.me.money);
 const tiles=await p.$$eval('.bcol .bt b',b=>b.map(x=>x.textContent));out.bombEquip=tiles.filter(t=>/Colete/.test(t));
 await p.evaluate(()=>{const t=[...document.querySelectorAll('.bcol .bt')].find(x=>x.querySelector('b').textContent==='Colete');t&&t.click()});await p.waitForTimeout(200);
 out.bombVest=await p.evaluate(m0=>{const m=window.__game.me;return [m.armor,m.helmet,m0-m.money]},m0);await p.screenshot({path:'f_bomba_colete.jpg',quality:80});await p.close();
 console.log(JSON.stringify(out,null,1));console.log('ERR',errs);await b.close()})();

const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await (await b.newContext({viewport:{width:1000,height:560}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{Object.defineProperty(navigator,'webdriver',{get:()=>false})});
 await p.route('**/fonts.googleapis.com/**',r=>r.abort());await p.route('**/*pages.dev/**',r=>r.abort());await p.goto('http://localhost:8080/');await p.waitForTimeout(3500);
 console.log('tip',await p.isVisible('#swTip'),'S.quality',await p.evaluate(()=>window.__game.S.quality),'pr',await p.evaluate(()=>window.__game.renderer.getPixelRatio()));
 await p.screenshot({path:'ui_tip.jpg',type:'jpeg',quality:70});await p.click('#swTip button');
 await p.evaluate(()=>{const S=window.__game.S;S.fpsShow=true});await p.evaluate(()=>{document.getElementById('sFps').checked=true;document.getElementById('sFps').dispatchEvent(new Event('change'))});
 await p.evaluate(()=>{const g=window.__game;g.S.home='bomba';g.startMatch('local',Object.assign({},g.S.cfg,{mode:'bomba',map:'vespera',diff:'impossivel',size:6,bots:9,fill:1}))});await p.waitForTimeout(3000);
 await p.evaluate(()=>{const l=document.getElementById('load');if(l)l.classList.remove('show');const c=document.getElementById('clsGo');if(c&&c.offsetParent)c.click();window.__game.me.protect=1e9;window.__setPrep(0)});await p.waitForTimeout(3000);
 const lights=await p.evaluate(()=>{let on=0,off=0;window.__game.world.traverse(o=>{if(o.isPointLight||o.isSpotLight){if(o.visible)on++;else off++}});return {on,off,fps:document.getElementById('fpsBox').textContent}});console.log('lights',lights);
 await p.screenshot({path:'ui_fps.jpg',type:'jpeg',quality:70});
 // settings screen
 await p.evaluate(()=>window.__game.toMenu());await p.waitForTimeout(800);
 const opened=await p.evaluate(()=>{document.getElementById('mCfg').click();return 'mCfg'});await p.waitForTimeout(600);
 await p.evaluate(()=>{const el=document.getElementById('sQ');el.scrollIntoView();});await p.waitForTimeout(300);console.log('cfg btn',opened,'note',await p.evaluate(()=>document.getElementById('sQNote').textContent));
 await p.screenshot({path:'ui_cfg.jpg',type:'jpeg',quality:75});
 await p.selectOption('#sQ','alta').catch(e=>console.log('sel err',e.message));await p.waitForTimeout(400);console.log('after alta pr',await p.evaluate(()=>[window.__game.renderer.getPixelRatio(),window.__game.S.quality]));
 console.log('ERR',errs);await b.close()})();

const {chromium}=require('playwright');const L=require('./lib.js');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await (await b.newContext({viewport:{width:960,height:540},deviceScaleFactor:2})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route('**/fonts.googleapis.com/**',r=>r.abort());await p.goto('http://localhost:8116/');await p.waitForTimeout(1200);
 await p.click('#mPlay');await p.click('#pbCampo');await p.waitForTimeout(2500);await p.click('#loadGo');await p.waitForTimeout(500);await p.keyboard.press('KeyP');await p.waitForTimeout(300);
 await p.evaluate(()=>{const g=window.__game,R=g.rngS();g.rngGo();R.mode='tempo';Object.assign(R.c.conta,{count:10,max:3,spd:1,move:0,dist:0})});await p.waitForTimeout(5000);
 const btn=async k=>{const a=await p.evaluate(k=>{const b=window.__game.RNG.btns.find(x=>x.k===k).aabb;return [b.minX-.01,(b.minY+b.maxY)/2,(b.minZ+b.maxZ)/2]},k);await L.aim(p,...a);await L.fire(p);await p.waitForTimeout(400)};
 await btn('mode');console.log('modo',await p.evaluate(()=>window.__game.rngS().mode));
 await L.aim(p,-17.5,1.7,33.5);await p.waitForTimeout(500);await p.screenshot({path:'f_botoes.jpg',quality:82});
 await btn('play');for(let i=0;i<40;i++){if(await p.evaluate(()=>window.__game.RNG.st==='run'&&window.__game.RNG.pool.filter(x=>x.on).length>=2))break;await p.waitForTimeout(300)}
 await L.aim(p,-4,1.3,45);await p.waitForTimeout(300);await p.screenshot({path:'f_treino_rodando.jpg',quality:82});
 for(let i=0;i<60;i++){if(await p.evaluate(()=>window.__game.RNG.st)!=='run')break;const t=await p.evaluate(()=>{const P=window.__game.RNG.pool.find(x=>x.on&&x.g.scale.y>.8);return P?[P.x,P.y+1.2,P.z]:null});if(!t){await p.waitForTimeout(100);continue}await L.aim(p,...t);await L.fire(p)}
 await p.waitForTimeout(500);await p.screenshot({path:'f_resultado.jpg',quality:82});console.log(await p.evaluate(()=>document.getElementById('rngRes').innerText.replace(/\n+/g,' | ')));
 console.log(errs);await b.close()})();

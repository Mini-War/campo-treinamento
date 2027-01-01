const {chromium}=require('playwright');
const L=require('./lib.js');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await (await b.newContext({viewport:{width:960,height:540},deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED/.test(m.text()))errs.push(m.text())});
 await p.route('**/fonts.googleapis.com/**',r=>r.abort());await p.goto('http://localhost:8116/');await p.waitForTimeout(1200);
 await p.click('#mPlay');await p.click('#pbCampo');await p.waitForTimeout(2500);await p.click('#loadGo');await p.waitForTimeout(600);
 await p.keyboard.press('KeyP');await p.waitForTimeout(400);await p.evaluate(()=>window.__game.rngGo());await p.waitForTimeout(800);await p.screenshot({path:'r0.png'});
 // mira no PLAY
 const aim=(x,y,z)=>L.aim(p,x,y,z);
 await aim(-17.6,1.57,31);await p.waitForTimeout(300);await p.screenshot({path:'r1.png'});
 const fire=()=>L.fire(p);
 await fire();const st=await p.evaluate(()=>{const R=window.__game.RNG;return [R.st,R.shots]});console.log('after play shot',st);
 for(let i=0;i<40;i++){if(await p.evaluate(()=>window.__game.RNG.st==='run'&&window.__game.RNG.pool.some(x=>x.on)))break;await p.waitForTimeout(500)}await p.screenshot({path:'r2.png'});
 const info=await p.evaluate(()=>{const R=window.__game.RNG;return {st:R.st,on:R.pool.filter(x=>x.on).map(x=>[x.x.toFixed(1),x.z.toFixed(1)]),hud:document.getElementById('rngHud').innerText}});console.log(JSON.stringify(info));
 // atira em alvos
 for(let i=0;i<10;i++){const t=await p.evaluate(()=>{const P=window.__game.RNG.pool.find(x=>x.on);return P?[P.x,P.y+1.6*P.g.scale.y,P.z]:null});if(!t)break;await aim(...t);await p.waitForTimeout(150);await fire()}
 const info2=await p.evaluate(()=>{const R=window.__game.RNG;return {st:R.st,kills:R.kills,shots:R.shots,hs:R.hitShots,hud:document.getElementById('rngHud').innerText}});console.log(JSON.stringify(info2));
 await p.screenshot({path:'r3.png'});
 console.log('ERR',errs);await b.close()})();

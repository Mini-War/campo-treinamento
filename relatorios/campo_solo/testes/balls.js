const {chromium}=require('playwright');const L=require('./lib.js');const SC=+(process.argv[2]||1);
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await (await b.newContext({viewport:{width:960,height:540},deviceScaleFactor:SC})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route('**/fonts.googleapis.com/**',r=>r.abort());await p.goto('http://localhost:8116/');await p.waitForTimeout(1200);
 await p.click('#mPlay');await p.click('#pbCampo');await p.waitForTimeout(2500);await p.click('#loadGo');await p.waitForTimeout(500);await p.keyboard.press('KeyP');await p.waitForTimeout(300);
 await p.evaluate(()=>{const g=window.__game,R=g.rngS();g.rngGo();R.mode='bolas';Object.assign(R.c.bolas,{max:5,float:0,spd:2,size:1,time:30});g.rngStart()});
 for(let i=0;i<40;i++){if(await p.evaluate(()=>window.__game.RNG.pool.filter(x=>x.on).length>=5))break;await p.waitForTimeout(300)}
 for(let i=0;i<6;i++){const t=await p.evaluate(()=>{const P=window.__game.RNG.pool.find(x=>x.on&&x.ball);return P?[P.x,P.y,P.z]:null});if(!t)break;await L.aim(p,...t);await L.fire(p)}
 console.log('bolas paradas kills',await p.evaluate(()=>window.__game.RNG.kills));
 await p.evaluate(()=>{const g=window.__game,R=g.rngS();g.rngStart();Object.assign(R.c.bolas,{float:2,size:2});g.rngStart()});
 for(let i=0;i<40;i++){if(await p.evaluate(()=>window.__game.RNG.pool.filter(x=>x.on).length>=5))break;await p.waitForTimeout(300)}
 await L.aim(p,6,2.6,45.5);await p.waitForTimeout(300);await p.screenshot({path:SC>1?'f_bolinhas.jpg':'s1_bolinhas.jpg',quality:80});
 console.log(errs);await b.close()})();

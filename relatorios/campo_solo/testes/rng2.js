const {chromium}=require('playwright');const L=require('./lib.js');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await (await b.newContext({viewport:{width:960,height:540},deviceScaleFactor:2})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED/.test(m.text()))errs.push(m.text())});
 await p.route('**/fonts.googleapis.com/**',r=>r.abort());await p.goto('http://localhost:8116/');await p.waitForTimeout(1200);
 await p.evaluate(()=>{const S=window.__game.S;S.rng=null});
 await p.click('#mPlay');await p.click('#pbCampo');await p.waitForTimeout(2500);await p.click('#loadGo');await p.waitForTimeout(600);
 await p.keyboard.press('KeyP');await p.waitForTimeout(400);await p.evaluate(()=>window.__game.rngGo());await p.waitForTimeout(600);
 const btn=async k=>{const a=await p.evaluate(k=>{const b=window.__game.RNG.btns.find(x=>x.k===k).aabb;return [b.minX-.01,(b.minY+b.maxY)/2,(b.minZ+b.maxZ)/2]},k);await L.aim(p,...a);await L.fire(p);await p.waitForTimeout(500)};
 await btn('mode');await btn('spd');const s1=await p.evaluate(()=>{const R=window.__game.rngS();return [R.mode,R.c[R.mode].spd]});console.log('mode/spd',s1);
 await L.aim(p,-17.5,1.9,33.3);await p.waitForTimeout(400);await p.screenshot({path:'f_botoes.jpg',quality:80});
 await btn('menu');await p.waitForTimeout(500);console.log('menu open',await p.isVisible('#rngOv'));await p.screenshot({path:'f_menu_pc.jpg',quality:80});
 await p.click('#rngOpts .opt:nth-child(1) button:nth-child(1)');await p.click('#rngOpts .opt:nth-child(3) button:nth-child(2)');// 10 alvos, velocidade rápido
 await p.click('#rngPlay');await p.waitForTimeout(300);
 for(let i=0;i<40;i++){if(await p.evaluate(()=>window.__game.RNG.st==='run'))break;await p.waitForTimeout(300)}
 let shotN=0;for(let i=0;i<60;i++){const st=await p.evaluate(()=>window.__game.RNG.st);if(st!=='run')break;const t=await p.evaluate(()=>{const P=window.__game.RNG.pool.find(x=>x.on&&x.g.scale.y>.8);return P?[P.x,P.y+1.6,P.z]:null});if(!t){await p.waitForTimeout(150);continue}await L.aim(p,...t);if(i===3)await p.screenshot({path:'f_treino_rodando.jpg',quality:80});await L.fire(p);shotN++}
 await p.waitForTimeout(400);const res=await p.evaluate(()=>{const R=window.__game.RNG;return {st:R.st,kills:R.kills,shots:R.shots,res:R.res,best:window.__game.rngS().best,txt:document.getElementById('rngRes').innerText}});console.log(JSON.stringify(res));
 await p.screenshot({path:'f_resultado.jpg',quality:80});
 // bolinhas flutuando
 await p.evaluate(()=>{const g=window.__game,R=g.rngS();R.mode='bolas';R.c.bolas.max=5;R.c.bolas.float=2;R.c.bolas.spd=2;g.rngStart()});
 for(let i=0;i<40;i++){if(await p.evaluate(()=>window.__game.RNG.pool.filter(x=>x.on).length>=4))break;await p.waitForTimeout(300)}
 await L.aim(p,8,2.6,45);await p.waitForTimeout(300);await p.screenshot({path:'f_bolinhas.jpg',quality:80});
 for(let i=0;i<8;i++){const t=await p.evaluate(()=>{const P=window.__game.RNG.pool.find(x=>x.on&&x.ball);return P?[P.x,P.y,P.z]:null});if(!t)break;await L.aim(p,...t);await L.fire(p)}
 console.log('bolas kills',await p.evaluate(()=>window.__game.RNG.kills));
 // reflexo sem atirar: tudo some
 await p.evaluate(()=>{const g=window.__game,R=g.rngS();g.rngStart();R.mode='reflexo';R.c.reflexo.count=10;R.c.reflexo.spd=2;R.c.reflexo.max=2;g.rngStart()});
 for(let i=0;i<80;i++){if(await p.evaluate(()=>window.__game.RNG.st==='idle'))break;await p.waitForTimeout(300)}
 console.log('reflexo',await p.evaluate(()=>{const R=window.__game.RNG;return [R.st,R.spawned,R.escaped,R.kills,document.getElementById('rngRes').innerText.replace(/\n/g,' | ')]}));
 console.log('ERR',errs);await b.close()})();

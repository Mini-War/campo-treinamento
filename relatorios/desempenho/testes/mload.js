// tempo até o modelo .glb da Véspera aparecer no mapa, na 1ª e na 2ª partida (cache de modelos)
const {chromium}=require('playwright');const PORT=process.argv[2];
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await (await b.newContext({viewport:{width:320,height:180}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route('**/fonts.googleapis.com/**',r=>r.abort());await p.route('**/*pages.dev/**',r=>r.abort());await p.goto('http://localhost:'+PORT+'/');await p.waitForTimeout(2500);const out=[];
 for(let k=0;k<3;k++){const ms=await p.evaluate(()=>new Promise(ok=>{const g=window.__game;g.S.home='bomba';const t0=performance.now();g.startMatch('local',Object.assign({},g.S.cfg,{mode:'bomba',map:'vespera',diff:'impossivel',size:1,bots:0,fill:0}));
   const w=()=>{const V=g.VB;if(V&&V.model&&V.model.parent)ok(Math.round(performance.now()-t0));else setTimeout(w,5)};w()}));out.push(ms);await p.waitForTimeout(1500);await p.evaluate(()=>window.__game.toMenu());await p.waitForTimeout(1500)}
 console.log(PORT,'ms ate o modelo da Vespera aparecer (partidas 1,2,3):',out.join(', '),'ERR',errs);await b.close()})();

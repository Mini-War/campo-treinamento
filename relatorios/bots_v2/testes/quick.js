// partida rápida contra bots, simulando com __game.step; imprime estatísticas e erros
const {chromium}=require('playwright');const [MODE,MAP,DIFF,SECS]=[process.argv[2]||'bomba',process.argv[3]||'vespera',process.argv[4]||'impossivel',+(process.argv[5]||60)];
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await (await b.newContext({viewport:{width:640,height:360}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));p.on('console',m=>{if(m.type()==='error'){if(!/ERR_FAILED/.test(m.text()))errs.push('console: '+m.text())}});
 await p.route('**/fonts.googleapis.com/**',r=>r.abort());await p.goto('http://localhost:8102/');await p.waitForTimeout(1500);
 await p.evaluate(([M,MP,D])=>{const g=window.__game;g.S.home=M==='bomba'||M==='mmb'?'bomba':'outros';g.startMatch('local',Object.assign({},g.S.cfg,{mode:M,map:MP,diff:D,size:5,bots:5,fill:1}))},[MODE,MAP,DIFF]);await p.waitForTimeout(6000);
 await p.evaluate(()=>{document.getElementById('load').classList.remove('show');const c=document.getElementById('clsGo');if(c&&c.offsetParent)c.click()});await p.waitForTimeout(500);
 // tira o jogador do jogo (bots contra bots)
 await p.evaluate(()=>{const g=window.__game;g.me.protect=1e9;g.me.alive=false;g.me.pos.set(0,-80,0);if(window.__setPrep)window.__setPrep(0)});
 const t0=Date.now();for(let i=0;i<SECS;i++){await p.evaluate(()=>window.__game.step(30,1/30));}
 const r=await p.evaluate(()=>{const g=window.__game;return {diff:g.G.diff,TS:g.TS,ZR:g.ZR.n,stat:g.BSTAT,log:g.BOTLOG.filter(l=>/PLANO|EXEC|flash|fumaça|raio|retom|plantada|granada|espera o time/.test(l[2]))}});
 console.log(JSON.stringify(r.stat),'TS',r.TS,'rodada',r.ZR,'tempo real',((Date.now()-t0)/1000).toFixed(1)+'s');for(const l of r.log)console.log(' ',l.join(' | '));console.log('ERR',errs.slice(0,5));await b.close()})();

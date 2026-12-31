const {chromium}=require('playwright');const [PORT,MODE,MAP,DIFF]=[process.argv[2],process.argv[3]||'tdm',process.argv[4]||'neve',process.argv[5]||'dificil'];
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await (await b.newContext({viewport:{width:640,height:360}})).newPage();
 await p.route('**/fonts.googleapis.com/**',r=>r.abort());await p.goto('http://localhost:'+PORT+'/');await p.waitForTimeout(1500);
 await p.evaluate(([M,MP,D])=>{const g=window.__game;g.S.home=M==='bomba'?'bomba':'outros';g.startMatch('local',Object.assign({},g.S.cfg,{mode:M,map:MP,diff:D,size:5,bots:5,fill:1}))},[MODE,MAP,DIFF]);await p.waitForTimeout(6000);
 await p.evaluate(()=>{document.getElementById('load').classList.remove('show');const c=document.getElementById('clsGo');if(c&&c.offsetParent)c.click();const g=window.__game;g.me.protect=1e9;g.me.alive=false;g.me.pos.set(0,-80,0);if(window.__setPrep)window.__setPrep(0)});
 await p.evaluate(()=>window.__game.step(90,1/30));
 const ms=await p.evaluate(()=>{const g=window.__game,L=[];for(let i=0;i<20;i++){const t=performance.now();g.step(30,1/30);L.push((performance.now()-t)/30)}L.sort((a,b)=>a-b);return {med:+L[10].toFixed(3),max:+L[19].toFixed(3),bots:g.fighters.filter(f=>f.bot).length}});
 console.log(PORT,MODE,MAP,DIFF,JSON.stringify(ms));await b.close()})();

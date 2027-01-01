// troca de arma: mede o tempo de JS do quadro da troca (maior quadro nos 8 seguintes), com CPU 4x mais lenta (parecido com celular)
const {chromium}=require('playwright');const [PORT,SCEN,N]=[process.argv[2]||8105,process.argv[3]||'bomba:vespera',+(process.argv[4]||8)];
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--enable-precise-memory-info']});const ctx=await b.newContext({viewport:{width:320,height:180}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route('**/fonts.googleapis.com/**',r=>r.abort());await p.route('**/*pages.dev/**',r=>r.abort());await p.goto('http://localhost:'+PORT+'/');await p.waitForTimeout(2500);const [kind,map]=SCEN.split(':');
 await p.evaluate(([M,MP])=>{const g=window.__game;g.S.home='bomba';g.startMatch('local',Object.assign({},g.S.cfg,{mode:M,map:MP,diff:'impossivel',size:1,bots:0,fill:0}))},[kind,map]);await p.waitForTimeout(3000);
 await p.evaluate(PM=>{const l=document.getElementById('load');if(l)l.classList.remove('show');const c=document.getElementById('clsGo');if(c&&c.offsetParent)c.click();const g=window.__game;g.me.protect=1e9;window.__setPrep(0);if(PM){g.me.main=PM;window.__eq(g.me)}},process.env.MAIN||'rifle');await p.waitForTimeout(6000);
 const cdp=await ctx.newCDPSession(p);if(process.env.THR!=='0')await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
 const info=()=>p.evaluate(()=>{const i=window.__game.renderer.info;return [i.memory.geometries,i.memory.textures,(i.programs||[]).length]});
 const res={};console.log('start',await info());
 for(let k=0;k<N;k++){for(const key of ['Digit2','Digit3','Digit1']){await p.keyboard.press(key);
   const ms=await p.evaluate(()=>new Promise(ok=>{const P=window.__game.PERF;let n=0,m=0,base=[];const f=()=>{const t=P.lu+P.lv+P.lr;if(n>0)m=Math.max(m,t);if(++n<10)requestAnimationFrame(f);else ok(+m.toFixed(1))};requestAnimationFrame(f)}));
   (res[key]=res[key]||[]).push(ms);if(k==0)console.log(key,await p.evaluate(()=>window.__game.FPV.k));await p.waitForTimeout(500)}}
 const idle=await p.evaluate(()=>new Promise(ok=>{const P=window.__game.PERF;let n=0,s=0;const f=()=>{s+=P.lu+P.lv+P.lr;if(++n<30)requestAnimationFrame(f);else ok(+(s/30).toFixed(1))};requestAnimationFrame(f)}));
 for(const k in res){const a=res[k].slice(1);console.log(k,'trocas',JSON.stringify(res[k]),'media(sem 1a)',(a.reduce((x,y)=>x+y,0)/a.length).toFixed(1))}
 console.log('quadro normal',idle,'fim',await info(),'ERR',errs.slice(0,3));await b.close()})();

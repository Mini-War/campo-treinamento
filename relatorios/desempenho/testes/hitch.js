// node hitch.js PORT SCEN SECS : long match, logs JS spikes with what changed (shader programs, textures, geometries), heap over time
const {chromium}=require('playwright');const [PORT,SCEN,SECS]=[process.argv[2]||8105,process.argv[3]||'bomba:vespera',+(process.argv[4]||60)];const W=+(process.env.W||400),H=+(process.env.H||225);
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--enable-precise-memory-info']});const ctx=await b.newContext({viewport:{width:W,height:H}});const p=await ctx.newPage();const errs=[];
 p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
 await p.route('**/fonts.googleapis.com/**',r=>r.abort());await p.route('**/*pages.dev/**',r=>r.abort());await p.goto('http://localhost:'+PORT+'/');await p.waitForTimeout(2500);const [kind,map]=SCEN.split(':');
 await p.evaluate(()=>{const g=window.__game,i=g.renderer.info;window.__H={log:[],heap:[],last:{p:0,t:0,g:0}};const H=window.__H;
   const f=()=>{const P=g.PERF;const pr=(i.programs||[]).length,t=i.memory.textures,ge=i.memory.geometries;const nw=pr>H.last.p?(i.programs||[]).slice(H.last.p).map(q=>q.name+'#'+(q.cacheKey||'').length).join(','):'';const d={p:pr-H.last.p,t:t-H.last.t,g:ge-H.last.g};H.last={p:pr,t,g:ge};
     if(P.lu+P.lv+P.lr>25||d.p>0)H.log.push({t:+(g.time||0).toFixed(1),ms:+(P.lu+P.lv+P.lr).toFixed(0),u:+P.lu.toFixed(0),v:+P.lv.toFixed(0),r:+P.lr.toFixed(0),dp:d.p,dt:d.t,dg:d.g,ev:(H.ev||'')+(nw?' NEW:'+nw:'')});H.ev='';requestAnimationFrame(f)};requestAnimationFrame(f);
   setInterval(()=>H.heap.push([Math.round(performance.now()/1000),+(performance.memory.usedJSHeapSize/1048576).toFixed(1),i.memory.geometries,i.memory.textures,(i.programs||[]).length]),5000)});
 const tag=async s=>p.evaluate(s=>{window.__H.ev+=s+' '},s);
 if(kind!=='menu'){await p.evaluate(([M,MP])=>{const g=window.__game;g.S.home=M==='bomba'?'bomba':'outros';g.startMatch('local',Object.assign({},g.S.cfg,{mode:M,map:MP,diff:'impossivel',size:M==='x1'?1:6,bots:9,fill:1}))},[kind,map]);await tag('start');
 await p.waitForTimeout(3000);await p.evaluate(()=>{const l=document.getElementById('load');if(l)l.classList.remove('show');const c=document.getElementById('clsGo');if(c&&c.offsetParent)c.click();const g=window.__game;g.me.protect=1e9;window.__setPrep(0)});await tag('prep0');}
 let cdp;if(process.env.CPU){cdp=await ctx.newCDPSession(p);await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:500});await cdp.send('Profiler.start')}
 const t0=Date.now();let k=0;
 while(Date.now()-t0<SECS*1000){k++;await p.waitForTimeout(2500);
   const a=['fire','swap','nade','fire','knife','fire','boom'][k%7];await tag(a);
   await p.evaluate(a=>{const g=window.__game,m=g.me;try{if(a==='fire'){window.__fire(true);setTimeout(()=>window.__fire(false),600)}else if(a==='swap'){g.kit&&0;document.dispatchEvent(new KeyboardEvent('keydown',{code:'Digit2'}));setTimeout(()=>document.dispatchEvent(new KeyboardEvent('keydown',{code:'Digit1'})),800)}else if(a==='nade'){g.throwGrenade&&g.throwGrenade(m)}else if(a==='boom'){const T=THREE;window.__boom(new T.Vector3(m.pos.x+4,m.pos.y+.3,m.pos.z+4),null)}else if(a==='knife'){document.dispatchEvent(new KeyboardEvent('keydown',{code:'Digit3'}));setTimeout(()=>document.dispatchEvent(new KeyboardEvent('keydown',{code:'Digit1'})),800)}}catch(e){window.__H.ev+='ERR:'+e.message}},a);
 }
 if(cdp){const {profile}=await cdp.send('Profiler.stop');require('fs').writeFileSync('hitch.cpuprofile',JSON.stringify(profile))}
 const r=await p.evaluate(()=>({log:window.__H.log,heap:window.__H.heap,fps:window.__game.PERF.fps,alive:window.__game.fighters.filter(f=>f.alive).length,round:document.getElementById('round').textContent}));
 console.log(SCEN,'fps',r.fps.toFixed(1),'alive',r.alive,r.round);console.log('HEAP [s,MB,geo,tex,prog]',JSON.stringify(r.heap));console.log('SPIKES',r.log.length);for(const x of r.log)console.log(JSON.stringify(x));console.log('ERR',errs.slice(0,5));await b.close()})();

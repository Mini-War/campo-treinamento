// lixo de memória por quadro: amostra as alocações (inclusive as já recolhidas) por função durante N s de partida
const {chromium}=require('playwright');const fs=require('fs');const [PORT,SCEN,SECS,TAG]=[process.argv[2],process.argv[3]||'bomba:lua',+(process.argv[4]||8),process.argv[5]||'x'];
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--enable-precise-memory-info']});const ctx=await b.newContext({viewport:{width:320,height:180}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route('**/fonts.googleapis.com/**',r=>r.abort());await p.route('**/*pages.dev/**',r=>r.abort());await p.goto('http://localhost:'+PORT+'/');await p.waitForTimeout(2500);const [kind,map]=SCEN.split(':');
 await p.evaluate(([M,MP])=>{const g=window.__game;g.S.home='bomba';g.startMatch('local',Object.assign({},g.S.cfg,{mode:M,map:MP,diff:'impossivel',size:6,bots:9,fill:1}))},[kind,map]);await p.waitForTimeout(3000);
 await p.evaluate(()=>{const l=document.getElementById('load');if(l)l.classList.remove('show');const c=document.getElementById('clsGo');if(c&&c.offsetParent)c.click();const g=window.__game;g.me.protect=1e9;window.__setPrep(0)});await p.waitForTimeout(6000);
 const cdp=await ctx.newCDPSession(p);await cdp.send('HeapProfiler.enable');
 const n0=await p.evaluate(()=>window.__game.PERF.n);
 await cdp.send('HeapProfiler.startSampling',{samplingInterval:4096,includeObjectsCollectedByMajorGC:true,includeObjectsCollectedByMinorGC:true});
 await p.waitForTimeout(SECS*1000);const {profile}=await cdp.send('HeapProfiler.stopSampling');const n1=await p.evaluate(()=>window.__game.PERF.n);
 const self={};let tot=0;const walk=(nd,path)=>{const cf=nd.callFrame;const k=(cf.functionName||'(anon)')+':'+cf.lineNumber;const s=nd.selfSize||0;tot+=s;self[k]=(self[k]||0)+s;for(const c of nd.children||[])walk(c)};walk(profile.head);
 const fr=n1-n0;console.log(TAG,SCEN,'quadros',fr,'alocado total MB',(tot/1048576).toFixed(1),'KB/quadro',(tot/1024/fr).toFixed(1));
 console.log(Object.entries(self).sort((a,b)=>b[1]-a[1]).slice(0,+(process.env.TOP||18)).map(([k,v])=>'  '+(v/1024/fr).toFixed(2)+' KB/q '+k).join('\n'));console.log('ERR',errs.slice(0,3));await b.close()})();

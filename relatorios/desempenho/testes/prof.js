// node prof.js PORT SCEN [secs] [cpuprofile 0/1] [tag] [quality]
// SCEN: menu | campo | bomba:<map> | x1:<map>
const {chromium}=require('playwright');const fs=require('fs');
const [PORT,SCEN,SECS,CPU,TAG,Q]=[process.argv[2]||8105,process.argv[3]||'menu',+(process.argv[4]||10),process.argv[5]==='1',process.argv[6]||'x',process.argv[7]||''];
const GL=(process.env.GL||'swiftshader');
(async()=>{const args=GL==='vk'?['--use-angle=vulkan','--use-vulkan=swiftshader','--enable-unsafe-swiftshader','--enable-features=Vulkan']:['--use-gl=swiftshader','--enable-unsafe-swiftshader'];
 args.push('--enable-precise-memory-info','--js-flags=--expose-gc');
 const b=await chromium.launch({args});const ctx=await b.newContext({viewport:{width:+(process.env.W||640),height:+(process.env.H||360)}});const p=await ctx.newPage();const errs=[];
 p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text())});
 await p.route('**/fonts.googleapis.com/**',r=>r.abort());
 if(Q)await p.addInitScript(q=>{try{const k='campoTreino.v1';const o=JSON.parse(localStorage.getItem(k)||'{}');o.quality=q;o.qv2=1;localStorage.setItem(k,JSON.stringify(o))}catch(e){}},Q);
 const tl0=Date.now();await p.goto('http://localhost:'+PORT+'/');await p.waitForFunction(()=>window.__game&&window.__game.PERF);const tLoad=Date.now()-tl0;await p.waitForTimeout(2500);
 const [kind,map]=SCEN.split(':');const ts=Date.now();
 if(kind==='bomba'||kind==='x1'||kind==='tdm'){await p.evaluate(([M,MP])=>{const g=window.__game;g.S.home=M==='bomba'?'bomba':'outros';g.startMatch('local',Object.assign({},g.S.cfg,{mode:M,map:MP,diff:'impossivel',size:M==='x1'?1:6,bots:9,fill:1}))},[kind,map])}
 else if(kind==='campo'){await p.click('#mPlay');await p.click('#pbCampo');await p.waitForTimeout(2500);if(await p.isVisible('#loadGo'))await p.click('#loadGo')}
 const tStart=Date.now()-ts;
 if(kind!=='menu'){await p.waitForTimeout(3000);await p.evaluate(()=>{const l=document.getElementById('load');if(l)l.classList.remove('show');const c=document.getElementById('clsGo');if(c&&c.offsetParent)c.click();const g=window.__game;g.me.protect=1e9;if(window.__setPrep)window.__setPrep(0)});}
 await p.waitForTimeout(4000);
 const snap=()=>p.evaluate(async()=>{const g=window.__game,r=g.renderer,i=r.info;i.autoReset=false;i.reset();await new Promise(k=>requestAnimationFrame(()=>requestAnimationFrame(k)));const calls0=i.render.calls,tris0=i.render.triangles,fr0=i.render.frame;await new Promise(k=>requestAnimationFrame(k));i.autoReset=true;let lights=0,meshes=0,vis=0,skinned=0;g.scene.traverse(o=>{if(o.isLight)lights++;if(o.isMesh){meshes++;if(o.visible)vis++;if(o.isSkinnedMesh)skinned++}});
   return {calls:calls0,tris:tris0,geo:i.memory.geometries,tex:i.memory.textures,prog:(i.programs||[]).length,lights,meshes,skinned,heapMB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null,pr:r.getPixelRatio(),fighters:g.fighters.length,alive:g.fighters.filter(f=>f.alive).length,mode:g.mode,map:g.mapName}});
 let cdp;if(CPU){cdp=await ctx.newCDPSession(p);await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:200});await cdp.send('Profiler.start')}
 const r=await p.evaluate(secs=>new Promise(ok=>{const P=window.__game.PERF;P.max=0;P.spk=0;P.log=[];const s0={u:P.upd,v:P.vis,h:P.hud,r:P.rnd,n:P.n};const iv=[];let last=performance.now(),long=0;const t0=last;
   const tick=()=>{const n=performance.now();iv.push(n-last);if(n-last>50)long++;last=n;if(n-t0<secs*1000)requestAnimationFrame(tick);else{const N=P.n-s0.n;iv.sort((a,b)=>a-b);const q=k=>+iv[Math.min(iv.length-1,Math.floor(iv.length*k))].toFixed(1);
     ok({jsMax:+P.max.toFixed(1),spikes:P.spk,spLog:P.log.slice(0,6),fps:+(iv.length/((n-t0)/1000)).toFixed(1),p50:q(.5),p95:q(.95),max:q(.999),long,upd:+((P.upd-s0.u)/N).toFixed(2),vis:+((P.vis-s0.v)/N).toFixed(2),hud:+((P.hud-s0.h)/N).toFixed(2),rnd:+((P.rnd-s0.r)/N).toFixed(2),js:+((P.upd-s0.u+P.vis-s0.v+P.hud-s0.h+P.rnd-s0.r)/N).toFixed(2)})}};requestAnimationFrame(tick)}),SECS);
 if(CPU){const {profile}=await cdp.send('Profiler.stop');fs.writeFileSync(`cpu_${TAG}_${SCEN.replace(':','_')}.cpuprofile`,JSON.stringify(profile));
   // self time per function
   const self={},tot=profile.endTime-profile.startTime;const dts={};profile.samples.forEach((id,k)=>{dts[id]=(dts[id]||0)+(profile.timeDeltas[k]||0)});
   for(const nd of profile.nodes){const cf=nd.callFrame;const key=(cf.functionName||'(anon)')+' '+(cf.url||'').split('/').pop()+':'+cf.lineNumber;self[key]=(self[key]||0)+(dts[nd.id]||0)}
   const top=Object.entries(self).sort((a,b)=>b[1]-a[1]).slice(0,30).map(([k,v])=>(v/tot*100).toFixed(1)+'% '+k);fs.writeFileSync(`top_${TAG}_${SCEN.replace(':','_')}.txt`,top.join('\n'))}
 const s=await snap();
 await p.screenshot({path:`shot_${TAG}_${SCEN.replace(':','_')}.jpg`,quality:70,type:'jpeg'});
 console.log(JSON.stringify({scen:SCEN,tag:TAG,GL,Q,tLoad,tStart,...r,...s,err:errs.slice(0,4)}));await b.close()})();

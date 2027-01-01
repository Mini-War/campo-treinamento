// caixas de acerto dos bonecos fora da tela: idade do esqueleto usado por hitParts (precisa ficar < 0,5 s)
const {chromium}=require('playwright');const PORT=process.argv[2];
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await (await b.newContext({viewport:{width:320,height:180}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route('**/fonts.googleapis.com/**',r=>r.abort());await p.route('**/*pages.dev/**',r=>r.abort());await p.goto('http://localhost:'+PORT+'/');await p.waitForTimeout(2500);
 await p.evaluate(()=>{const g=window.__game;g.S.home='bomba';g.startMatch('local',Object.assign({},g.S.cfg,{mode:'bomba',map:'lua',diff:'impossivel',size:6,bots:9,fill:1}))});await p.waitForTimeout(3000);
 await p.evaluate(()=>{const l=document.getElementById('load');if(l)l.classList.remove('show');const c=document.getElementById('clsGo');if(c&&c.offsetParent)c.click();const g=window.__game;g.me.protect=1e9;window.__setPrep(0)});await p.waitForTimeout(5000);
 await p.evaluate(()=>{window.__game.me.yaw+=Math.PI});await p.waitForTimeout(300);
 const r=await p.evaluate(async()=>{const g=window.__game;let mx=0,n=0,off=0,rig=0,fb=0;for(let k=0;k<60;k++){await new Promise(r=>requestAnimationFrame(r));const t=g.time!=null?g.time:null;
   for(const f of g.fighters){if(f===g.me||!f.alive||f.model.type!=='rig')continue;rig++;if(f._offDt!=null&&f._offDt>0)off++;const hb=f.model.hb;if(!hb||g.time-hb.t>=.5){fb++;continue}if(g.time-hb.t>mx)mx=g.time-hb.t;n++}}
   return {rig,off,n,fb,maxAge:+mx.toFixed(3)}});
 console.log(PORT,JSON.stringify(r),'ERR',errs);await b.close()})();

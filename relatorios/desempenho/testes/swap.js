// troca de arma repetida: mede o pico de JS no quadro da troca e o crescimento de geometrias/texturas/programas
const {chromium}=require('playwright');const [PORT,SCEN,N]=[process.argv[2]||8105,process.argv[3]||'bomba:vespera',+(process.argv[4]||8)];
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--enable-precise-memory-info']});const p=await (await b.newContext({viewport:{width:320,height:180}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route('**/fonts.googleapis.com/**',r=>r.abort());await p.route('**/*pages.dev/**',r=>r.abort());await p.goto('http://localhost:'+PORT+'/');await p.waitForTimeout(2500);const [kind,map]=SCEN.split(':');
 await p.evaluate(([M,MP])=>{const g=window.__game;g.S.home='bomba';g.startMatch('local',Object.assign({},g.S.cfg,{mode:M,map:MP,diff:'impossivel',size:1,bots:0,fill:0}))},[kind,map]);await p.waitForTimeout(3000);
 await p.evaluate(()=>{const l=document.getElementById('load');if(l)l.classList.remove('show');const c=document.getElementById('clsGo');if(c&&c.offsetParent)c.click();const g=window.__game;g.me.protect=1e9;window.__setPrep(0)});await p.waitForTimeout(3000);
 const info=()=>p.evaluate(()=>{const i=window.__game.renderer.info;return [i.memory.geometries,i.memory.textures,(i.programs||[]).length,+(performance.memory.usedJSHeapSize/1048576).toFixed(0)]});
 console.log('start',await info());const out=[];
 for(let k=0;k<N;k++){for(const key of ['Digit2','Digit3','Digit1']){await p.evaluate(()=>{const P=window.__game.PERF;P.max=0});await p.keyboard.press(key);await p.waitForTimeout(700);out.push(key.slice(5)+':'+(await p.evaluate(()=>window.__game.PERF.max.toFixed(0))))}
   console.log('cycle',k,await info(),out.splice(0).join(' '),'cur',await p.evaluate(()=>window.__game.me.cur+'/'+window.__game.me.slot))}
 console.log('ERR',errs.slice(0,3));await b.close()})();

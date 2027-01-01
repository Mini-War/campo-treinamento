// sessão longa: menu -> partida -> sair -> menu, várias vezes. Mede se algo cresce (geometrias, texturas, programas, memória, objetos na cena, rAF por quadro, ouvintes de evento)
const {chromium}=require('playwright');const [PORT,N]=[process.argv[2]||8105,+(process.argv[3]||5)];const MAPS=(process.env.MAPS||'vespera,nacar,kepler,ruptura,lua').split(',');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--enable-precise-memory-info','--js-flags=--expose-gc']});const ctx=await b.newContext({viewport:{width:320,height:180}});const p=await ctx.newPage();const errs=[];
 p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
 await p.addInitScript(()=>{let n=0;const r=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>{n++;return r(f)};let fr=0;const tick=()=>{fr++;r(tick)};r(tick);window.__raf=()=>{const o={cb:n,fr};n=0;fr=0;return o};
   const ael=EventTarget.prototype.addEventListener,rel=EventTarget.prototype.removeEventListener;window.__ls=0;EventTarget.prototype.addEventListener=function(...a){window.__ls++;return ael.apply(this,a)};EventTarget.prototype.removeEventListener=function(...a){window.__ls--;return rel.apply(this,a)};
   let iv=0;const si=window.setInterval;window.setInterval=(...a)=>{iv++;return si(...a)};const ci=window.clearInterval;window.clearInterval=x=>{iv--;return ci(x)};window.__iv=()=>iv});
 await p.addInitScript(()=>{try{const k='campoTreino.v1';const o=JSON.parse(localStorage.getItem(k)||'{}');o.quality='alta';o.qv2=1;localStorage.setItem(k,JSON.stringify(o))}catch(e){}});await p.route('**/fonts.googleapis.com/**',r=>r.abort());await p.route('**/*pages.dev/**',r=>r.abort());await p.goto('http://localhost:'+PORT+'/');await p.waitForTimeout(3000);
 const cdp=await ctx.newCDPSession(p);
 const meas=async(tag,secs)=>{await p.evaluate(()=>{window.__raf();const P=window.__game.PERF;P._s=[P.upd,P.vis,P.hud,P.rnd,P.n];P.max=0});await p.waitForTimeout(secs*1000);
   try{await cdp.send('HeapProfiler.collectGarbage')}catch(e){}
   const r=await p.evaluate(()=>{const g=window.__game,P=g.PERF,i=g.renderer.info,s=P._s,n=P.n-s[4],rf=window.__raf();let objs=0;g.scene.traverse(()=>objs++);
     return {fr:n,js:+((P.upd-s[0]+P.vis-s[1]+P.hud-s[2]+P.rnd-s[3])/n).toFixed(2),upd:+((P.upd-s[0])/n).toFixed(2),vis:+((P.vis-s[1])/n).toFixed(2),hud:+((P.hud-s[2])/n).toFixed(2),rnd:+((P.rnd-s[3])/n).toFixed(2),max:+P.max.toFixed(0),rafPerFrame:+(rf.cb/Math.max(1,rf.fr)).toFixed(2),
       geo:i.memory.geometries,tex:i.memory.textures,prog:(i.programs||[]).length,heap:+(performance.memory.usedJSHeapSize/1048576).toFixed(0),objs,sceneCh:g.scene.children.length,listeners:window.__ls,intervals:window.__iv(),fighters:g.fighters.length,dom:document.getElementsByTagName('*').length}});
   console.log(tag.padEnd(16),JSON.stringify(r))};
 await meas('menu0',5);
 for(let c=0;c<N;c++){const map=MAPS[c%MAPS.length];
   await p.evaluate(MP=>{const g=window.__game;g.S.home='bomba';g.startMatch('local',Object.assign({},g.S.cfg,{mode:'bomba',map:MP,diff:'impossivel',size:6,bots:9,fill:1}))},map);await p.waitForTimeout(3000);
   await p.evaluate(()=>{const l=document.getElementById('load');if(l)l.classList.remove('show');const c=document.getElementById('clsGo');if(c&&c.offsetParent)c.click();const g=window.__game;g.me.protect=1e9;window.__setPrep(0)});
   await meas('c'+c+' '+map,+(process.env.SECS||20));
   await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/sair|menu/i.test(x.textContent)&&x.offsetParent);window.__game.toMenu?window.__game.toMenu():null});
   await p.evaluate(()=>{if(!window.__game.toMenu){const e=new KeyboardEvent('keydown',{code:'Escape'});document.dispatchEvent(e)}});
   await p.waitForTimeout(1500);await meas('c'+c+' menu',5)}
 console.log('ERR',errs.slice(0,5));await b.close()})();

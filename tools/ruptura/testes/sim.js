// partida acelerada: congela o desenho e roda a lógica do jogo (update) direto. node sim.js [segundos de jogo] [modo]
const {open}=require('./lib');const SECS=+(process.argv[2]||300),MODE=process.argv[3]||'bomba';
(async()=>{const {b,p,errs}=await open(MODE,'ruptura',{vp:{width:480,height:270}});await p.waitForTimeout(1500);
 await p.evaluate(()=>{window.requestAnimationFrame=cb=>{window.__pend=cb;return 0}});await p.waitForTimeout(300);
 const ev=[];let last='';
 for(let t=0;t<SECS;t+=2){const r=await p.evaluate(()=>{const g=window.__game;g.step(60,1/30);
   const lv=document.getElementById('loadGo');if(lv&&lv.offsetParent)lv.click();
   return {obj:document.getElementById('objHud').innerText,round:document.getElementById('round').textContent,prep:+(+g.prepT).toFixed(0),f:g.fighters.map(f=>(f===g.me?'ME':f.name.slice(-3))+(f.team===g.ZR.atk?'A':'D')+(f.alive?'':'x')+'('+f.pos.x.toFixed(0)+','+f.pos.y.toFixed(0)+','+f.pos.z.toFixed(0)+')').join(' '),end:!!(document.getElementById('end')&&document.getElementById('end').offsetParent)}}).catch(e=>({err:String(e).slice(0,80)}));
   if(r.err){console.log(r.err);break}
   if(r.obj!==last){ev.push(t+'s '+r.obj);last=r.obj}if(t%20===0)console.log(t,'prep',r.prep,r.round.slice(0,40),'|',r.f);if(r.end){console.log('fim de partida');break}}
 console.log('EVENTOS\n'+ev.join('\n'));console.log('ERR',errs);await b.close()})();

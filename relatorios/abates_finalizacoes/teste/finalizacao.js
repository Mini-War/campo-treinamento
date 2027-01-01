// finalização no fim da rodada (Plante a Bomba): mata todo o time inimigo e fotografa a finalização
const {open,start,st}=require('./lib');const K=process.argv[2]||'pc',FINID=process.argv[3]||'arvore',MODE=process.argv[4]||'bomba',MAP=process.argv[5]||'vespera';const O=__dirname+'/../fotos/';require('fs').mkdirSync(O,{recursive:true});
(async()=>{const p=await open(K);await p.evaluate(f=>{window.__game.S.fin=f},FINID);await start(p,MODE,MAP);await p.evaluate(()=>{window.__setPrep(0);window.__game.step(8,1/20);window.__setPrep(0);window.__game.step(70,1/20)});
 console.log(JSON.stringify(await st(p)));
 // mata os inimigos um a um (o último fica perto da câmera para a foto ficar boa)
 const r=await p.evaluate(()=>{const g=window.__game,me=g.me;const en=g.fighters.filter(f=>f.team!==me.team&&f.alive);const last=en[en.length-1];
   // leva o último para a frente do jogador
   const T=window.THREE;let ok=false;for(let i=0;i<16&&!ok;i++){const yaw=me.yaw+i*Math.PI/8,d=new T.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));const o=new T.Vector3(me.pos.x,me.pos.y+1.2,me.pos.z);if(g.rayWorld(o,d,12)>=11.5){const x=me.pos.x+d.x*5,z=me.pos.z+d.z*5;let open_=true;for(let k=0;k<8;k++){const a=k*Math.PI/4;if(g.rayWorld(new T.Vector3(x,me.pos.y+1.2,z),new T.Vector3(Math.sin(a),.3,Math.cos(a)).normalize(),3.5)<3.4)open_=false}if(open_){last.pos.set(x,g.groundAt(x,z,me.pos.y+1,.2),z);me.yaw=yaw;ok=true}}}if(last.bot)last.bot.path=null;
   for(const f of en)g.killFighter(f,me,false,'rifle');return en.length});
 console.log('mortos',r);
 await p.evaluate(()=>{const g=window.__game;for(let i=0;i<40&&g.ZR.phase==='play';i++)g.step(1,1/30)});for(let i=0;i<30;i++){await p.waitForTimeout(150);const s=await st(p);if(s.ea.fin)break}
 await p.evaluate(()=>{window.EfAbate.timeScale=0;window.__freeze=true});
 const T=[.6,1.5,2.4,3.1,3.6,4.4];let cur=(await st(p)).ea.fin;console.log('fin',JSON.stringify(cur));if(!cur){console.log(JSON.stringify(await st(p)));await p.b.close();return}
 for(const t of T){const d=t-(await st(p)).ea.fin.t;if(d>0)await p.evaluate(d=>window.EfAbate.step(d),d);await p.waitForTimeout(500);await p.screenshot({path:O+K+'_fin_'+FINID+'_'+t+'.jpg',quality:80});console.log(t,JSON.stringify((await st(p)).ea.fin))}
 await p.evaluate(()=>{window.EfAbate.timeScale=1;window.__freeze=false});await p.evaluate(()=>window.__game.step(150,1/30));await p.waitForTimeout(1500);console.log(JSON.stringify(await st(p)));
 console.log('ERR',p.errs.slice(0,5));await p.b.close()})();

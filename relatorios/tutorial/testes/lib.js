// utilidades de teste do tutorial
const W=t=>new Promise(r=>setTimeout(r,t));
exports.W=W;
exports.errs=function(p){const e=[];p.on('pageerror',x=>e.push(x.message+' '+(x.stack||'').split('\n')[1]));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED|fonts|ERR_NAME/.test(m.text()))e.push('c:'+m.text())});return e};
exports.step=p=>p.evaluate(()=>MWTut.step);
exports.waitStep=async(p,id,ms=15000)=>{const t0=Date.now();while(Date.now()-t0<ms){const s=await p.evaluate(()=>MWTut.on?MWTut.step:'(off)');if(s===id)return true;await W(150)}return false};
exports.face=(p,x,z,y)=>p.evaluate(([x,z,y])=>{const m=__game.me;m.yaw=Math.atan2(-(x-m.pos.x),-(z-m.pos.z));if(y!=null){const d=Math.hypot(x-m.pos.x,z-m.pos.z);m.pitch=Math.atan2(y-(m.pos.y+1.5),d)}},[x,z,y]);
exports.dist=(p,x,z)=>p.evaluate(([x,z])=>{const m=__game.me.pos;return Math.hypot(m.x-x,m.z-z)},[x,z]);
// anda até (x,z) segurando a tecla (ou o joystick no celular)
exports.walkTo=async(p,x,z,r=1.2,ms=20000,touch=false)=>{const t0=Date.now();
  if(!touch)await p.keyboard.down('KeyW');
  while(Date.now()-t0<ms){await exports.face(p,x,z);if(touch)await p.evaluate(()=>{__tut.stick.x=0;__tut.stick.y=-1});const d=await exports.dist(p,x,z);if(d<r)break;await W(120)}
  if(!touch)await p.keyboard.up('KeyW');else await p.evaluate(()=>{__tut.stick.x=0;__tut.stick.y=0});};
// versão robusta: perto do alvo anda em toques curtos (o teste roda a poucos quadros por segundo)
exports.walkTo=async(p,x,z,r=1.2,ms=25000,touch=false)=>{const t0=Date.now();const set=async v=>{if(touch)await p.evaluate(v=>{__tut.stick.x=0;__tut.stick.y=v?-1:0},v);else if(v)await p.keyboard.down('KeyW');else await p.keyboard.up('KeyW')};
  while(Date.now()-t0<ms){await exports.face(p,x,z);const d=await exports.dist(p,x,z);if(d<r)break;if(d>3){await set(true);await W(150)}else{await set(true);await W(110);await set(false);await W(250)}}
  await set(false)};
// mira pela câmera (3ª pessoa: a câmera fica atrás e ao lado do boneco); 2 passadas para corrigir
exports.aim=async(p,x,y,z)=>{for(let k=0;k<3;k++){await p.evaluate(([x,y,z])=>{const g=__game,m=g.me,c=g.camPos;const yaw=Math.atan2(-(x-c.x),-(z-c.z));const d=Math.hypot(x-c.x,z-c.z);m.yaw=yaw;m.pitch=Math.atan2(y-c.y,d)},[x,y,z]);await W(150)}};

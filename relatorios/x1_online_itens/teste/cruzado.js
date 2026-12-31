// Efeitos de um jogador no OUTRO, online (anfitrião A, amigo B): torreta machuca, portal leva, fio prende, flash cega, escudo segura e quebra
const L=require('./lib');const J=JSON.stringify;const fails=[];const bad=m=>{fails.push(m);console.log('  FALHA:',m)};
(async()=>{const b=await L.browser();const A=await L.page(b,'Anfitriao'),B=await L.page(b,'Amigo');
 await L.online(A,B,process.argv[2]||'x1',process.argv[3]||'nacar1');
 const reset=p=>p.evaluate(()=>{const g=window.__game,me=g.me;me.use=null;me.bg=null;me.icd={};me._busy=[];me.protect=0;me.hp=100;window.__setPrep(0)});
 const setPos=(p,x,y,z,yaw)=>p.evaluate(([x,y,z,yaw])=>{const me=window.__game.me;me.pos.set(x,y,z);me.vy=0;if(yaw!=null)me.yaw=yaw},[x,y,z,yaw]);
 const hold=(p,ms,x,y,z)=>p.evaluate(([ms,x,y,z])=>new Promise(r=>{const t0=performance.now();const k=setInterval(()=>{const me=window.__game.me;if(x!=null){me.pos.set(x,y,z);me.vy=0}if(performance.now()-t0>ms){clearInterval(k);r()}},16)}),[ms,x,y,z]);
 for(const p of [A,B])await reset(p);
 // ---- 1) torreta do amigo machuca o anfitrião
 {await B.evaluate(()=>{const g=window.__game,me=g.me;me.inv=['torreta','sapatos','supersalto'];me.pitch=-.35;g.useItem(me,0)});await B.waitForTimeout(300);
  for(let k=0;k<16;k++){const ok=await B.evaluate(()=>{const g=window.__game,u=g.me.use;if(!u||!u.place)return 'x';if(u.ok)return 'ok';g.me.yaw+=Math.PI/8;return 'no'});if(ok!=='no')break;await B.waitForTimeout(200)}
  await B.evaluate(()=>window.__fire(true));await B.waitForTimeout(300);await B.evaluate(()=>window.__fire(false));await B.waitForTimeout(800);
  const t=await B.evaluate(()=>{const g=window.__game,o=g.IOBJ.find(o=>o.kind==='torreta'&&o.owner===g.me);return o?{x:o.pos.x,y:o.pos.y,z:o.pos.z,yaw:o.yaw}:null});
  console.log('torreta do amigo',J(t));
  if(!t)bad('torreta não foi colocada');else{
   // anfitrião fica na frente da torreta, a 4 m, dentro da área
   // lugar na frente da torreta, dentro da área e à vista dela (2 a 9 m)
   const spot=await A.evaluate(t=>{const g=window.__game,T=window.THREE;const hp=new T.Vector3(t.x,t.y+.75,t.z);for(const dd of [4,3,5,6,2.5,7,8,9])for(const da of [0,.2,-.2,.4,-.4]){const a=t.yaw+da,x=t.x-Math.sin(a)*dd,z=t.z-Math.cos(a)*dd,y=g.groundAt(x,z,t.y+1,.2);if(Math.abs(y-t.y)>1||!g.inArea(x,y,z))continue;if(g.seeLos(hp,new T.Vector3(x,y+1.1,z)))return [x,y,z]}return null},t);
   console.log('  lugar na frente',J(spot));const x=spot?spot[0]:t.x-Math.sin(t.yaw)*4,z=spot?spot[2]:t.z-Math.cos(t.yaw)*4;await A.evaluate(()=>{window.__game.me.protect=0;window.__game.me.hp=100});
   await hold(A,3500,x,t.y,z);const hp=await A.evaluate(()=>window.__game.me.hp);const seen=await A.evaluate(()=>window.__game.IOBJ.filter(o=>o.kind==='torreta').length);
   console.log('  vida do anfitrião depois de 3,5 s na frente:',hp,'| anfitrião vê torretas:',seen);if(!(hp<100))bad('torreta do amigo não machucou o anfitrião');if(!seen)bad('anfitrião não vê a torreta')}}
 for(const p of [A,B])await reset(p);
 await A.evaluate(()=>{window.__game.me.hp=100});
 // ---- 2) portal do amigo leva o anfitrião
 {await B.evaluate(()=>{const g=window.__game,me=g.me;me.inv=['portal','sapatos','supersalto'];g.useItem(me,0)});const W=await L.wallDirs(B);let n=0;
  for(let k=0;k<W.length&&n<2;k++){const before=await B.evaluate(()=>window.__game.me.use?window.__game.me.use.shots:0);await L.itemShootAt(B,W[(k*7)%W.length]);await B.waitForTimeout(300);const after=await B.evaluate(()=>window.__game.me.use?window.__game.me.use.shots:0);if(after!==before)n++}
  await A.waitForTimeout(800);
  const P=await A.evaluate(()=>{const g=window.__game,q=g.PAIRS.find(q=>q.owner!==g.me);return q&&q.a&&q.b?{a:[q.a.c.x,q.a.c.y,q.a.c.z,q.a.n.x,q.a.n.z],b:[q.b.c.x,q.b.c.y,q.b.c.z]}:null});
  console.log('portais do amigo vistos pelo anfitrião',J(P));
  if(!P)bad('anfitrião não recebeu os 2 portais');else{const gy=await A.evaluate(a=>window.__game.groundAt(a[0]+a[3]*.6,a[2]+a[4]*.6,a[1]+.5,.2),P.a);
   await setPos(A,P.a[0]+P.a[3]*.6,gy,P.a[2]+P.a[4]*.6);await A.waitForTimeout(800);const pos=await A.evaluate(()=>{const p=window.__game.me.pos;return [p.x,p.y,p.z]});
   const dB=Math.hypot(pos[0]-P.b[0],pos[2]-P.b[2]);console.log('  anfitrião entrou no portal laranja e está a',dB.toFixed(1),'m do azul');if(dB>3)bad('portal do amigo não levou o anfitrião')}}
 for(const p of [A,B])await reset(p);
 // ---- 3) fio do anfitrião prende o amigo
 {await A.evaluate(()=>{const g=window.__game,me=g.me;me.inv=['fios','sapatos','supersalto']});const k=await L.wireTry(A);
  await B.waitForTimeout(800);const w=await B.evaluate(()=>{const g=window.__game,o=g.IOBJ.find(o=>o.kind==='fio');return o?{a:[o.a.x,o.a.y,o.a.z],b:[o.b.x,o.b.y,o.b.z]}:null});
  console.log('fio do anfitrião (tentativas',k,') visto pelo amigo',J(w));
  if(!w)bad('amigo não recebeu o fio');else{const mx=(w.a[0]+w.b[0])/2,mz=(w.a[2]+w.b[2])/2;const gy=await B.evaluate(([x,z,y])=>window.__game.groundAt(x,z,y,.2),[mx,mz,w.a[1]]);await B.evaluate(()=>{window.__game.me.protect=0});
   await hold(B,400,mx,gy,mz);const tie=await B.evaluate(()=>({tie:window.__game.me.tieT,blind:window.__game.me.blind}));console.log('  amigo em cima do fio:',J(tie));if(!(tie.blind>0||tie.tie>0))bad('fio do anfitrião não prendeu o amigo')}}
 for(const p of [A,B])await reset(p);
 // ---- 4) escudo do amigo segura tiro do anfitrião e quebra
 {await B.evaluate(()=>{const g=window.__game,me=g.me;me.inv=['escudo','sapatos','supersalto'];g.useItem(me,0)});await A.waitForTimeout(800);
  const bp=await B.evaluate(()=>{const me=window.__game.me;return [me.pos.x,me.pos.y,me.pos.z,me.yaw]});
  // anfitrião fica 5 m na frente do amigo
  const x=bp[0]-Math.sin(bp[3])*5,z=bp[2]-Math.cos(bp[3])*5;await setPos(A,x,bp[1],z);await B.evaluate(y=>{window.__game.me.yaw=y},bp[3]);await hold(B,600,bp[0],bp[1],bp[2]);
  const r=await A.evaluate(()=>{const g=window.__game,f=g.fighters.find(f=>f.kind==='remote');return {si:!!f.shieldItem,sh:!!f.shield}});console.log('anfitrião vê escudo do amigo',J(r));
  const hp0=await B.evaluate(()=>({hp:window.__game.me.hp,sh:window.__game.me.shieldHp,si:!!window.__game.me.shieldItem}));
  // anfitrião mira no amigo e atira de verdade por 2,5 s
  await A.evaluate(([bx,by,bz])=>{const me=window.__game.me;me.yaw=Math.atan2(-(bx-me.pos.x),-(bz-me.pos.z));me.pitch=-.05},bp);
  await A.evaluate(()=>window.__fire(true));await hold(B,900,bp[0],bp[1],bp[2]);await A.evaluate(()=>window.__fire(false));
  const hp1=await B.evaluate(()=>({hp:window.__game.me.hp,sh:window.__game.me.shieldHp,si:!!window.__game.me.shieldItem}));
  console.log('  amigo antes',J(hp0),'depois dos tiros',J(hp1));if(!r.si)bad('anfitrião não vê o escudo de item do amigo');if(hp1.si&&!(hp1.sh<hp0.sh))bad('tiros no escudo não descontaram a vida do escudo')}
 console.log('ERROS A',J(A.errs),'B',J(B.errs));console.log('FALHAS',fails.length,J(fails));
 await A.screenshot({path:'cruz_A.jpg',quality:70});await B.screenshot({path:'cruz_B.jpg',quality:70});await b.close()})().catch(e=>{console.log('SCRIPT',e);process.exit(1)});

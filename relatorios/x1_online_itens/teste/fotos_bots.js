// Fotos (portal do anfitrião visto pelo amigo; torreta) e itens dos bots do anfitrião aparecendo para o amigo (Todos contra todos online com bots)
const L=require('./lib');const J=JSON.stringify;const OUT=process.env.OUT||'.';
(async()=>{const b=await L.browser();const A=await L.page(b,'Anfitriao',{hq:true}),B=await L.page(b,'Amigo',{hq:true});
 await L.online(A,B,'ffa6','nacar2');
 for(const p of [A,B])await p.evaluate(()=>{window.__game.me.protect=99});
 // portais do anfitrião
 await A.evaluate(()=>{const g=window.__game,me=g.me;me.inv=['portal','sapatos','supersalto'];me.icd={};g.useItem(me,0)});const W=await L.wallDirs(A);let n=0;
 for(let k=0;k<W.length&&n<2;k++){const s0=await A.evaluate(()=>window.__game.me.use?window.__game.me.use.shots:0);await L.itemShootAt(A,W[(k*5)%W.length]);await A.waitForTimeout(300);if(await A.evaluate(()=>window.__game.me.use?window.__game.me.use.shots:0)!==s0)n++}
 await B.waitForTimeout(800);
 const P=await B.evaluate(()=>{const g=window.__game,q=g.PAIRS.find(q=>q.owner!==g.me);return q&&q.a?[q.a.c.x,q.a.c.y,q.a.c.z,q.a.n.x,q.a.n.z]:null});console.log('amigo vê portal do anfitrião',J(P));
 if(P){await B.evaluate(P=>{const g=window.__game,me=g.me;const x=P[0]+P[3]*4,z=P[2]+P[4]*4;me.pos.set(x,g.groundAt(x,z,P[1]+1,.2),z);me.yaw=Math.atan2(P[3],P[4]);me.pitch=0},P);
   await B.waitForTimeout(1500);await B.screenshot({path:OUT+'/online_portal_do_anfitriao_visto_pelo_amigo.jpg',quality:75})}
 // bots jogam 60 s
 for(const p of [A,B])await p.evaluate(()=>{window.__game.me.protect=999});
 await A.waitForTimeout(60000);
 const h=await A.evaluate(()=>window.__game.IOBJ.filter(o=>o.owner&&o.owner.kind==='bot').map(o=>o.kind+':'+o.owner.name));
 const g=await B.evaluate(()=>window.__game.IOBJ.filter(o=>o.owner&&o.owner.net&&o.owner.net.bot).map(o=>o.kind+':'+o.owner.name));
 console.log('objetos dos bots no anfitrião',J(h));console.log('objetos dos bots vistos pelo amigo',J(g));
 console.log('ERROS A',J(A.errs),'B',J(B.errs));await b.close()})().catch(e=>{console.log('SCRIPT',e);process.exit(1)});

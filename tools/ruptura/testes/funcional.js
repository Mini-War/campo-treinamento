// Testes funcionais do Ruptura com a cápsula real: saltos da especificação, escadas, caracol, grelhas, queda no vazio,
// barreiras da preparação, portais, tábuas, botão do campo, interceptores e caminhos dos bots.
const {open}=require('./lib');const fs=require('fs');
(async()=>{const {b,p,errs}=await open('bomba','ruptura',{vp:{width:480,height:270}});await p.waitForTimeout(2500);
 const R={};
 // ---------- caminhos (navegação) ----------
 R.nav=await p.evaluate(()=>{const g=window.__game,ts=g.TSP,S=g.SITES;const a=g.nearestNode(ts[0][0]),d=g.nearestNode(ts[1][0]);const o={nos:g.nav.mainNodes.length,atqDef:!!(g.astar(a,d)||[]).length};
  for(const s of S){const n=g.nearestNode(s);o[s.n]=[!!(g.astar(a,n)||[]).length,!!(g.astar(d,n)||[]).length,+Math.hypot(n.x-s.x,n.z-s.z).toFixed(2),s.y]}
  const D=window.RUPTURA_DATA;o.links=D.links.map(L=>{const A=g.nearestNode({x:L.a[0],y:L.a[2],z:L.a[1]}),B=g.nearestNode({x:L.b[0],y:L.b[2],z:L.b[1]});return A&&B&&A.c===g.nav.main&&B.c===g.nav.main?1:0}).join('');return o});
 // ---------- movimento com a cápsula (laço do jogo parado) ----------
 await p.evaluate(()=>{const g=window.__game;for(const f of g.fighters)if(f!==g.me){f.alive=false;f.pos.set(0,-50,0);f.bot&&(f.bot.respawn=1e9)}window.__setPrep(0)});await p.waitForTimeout(800);
 await p.evaluate(()=>{window.__raf=window.requestAnimationFrame;window.requestAnimationFrame=cb=>{window.__pend=cb;return 0}});await p.waitForTimeout(300);
 R.saltos=await p.evaluate(()=>{const g=window.__game,V=THREE.Vector3,D=window.RUPTURA_DATA;const mk=()=>({pos:new V(),vy:0,ground:true,stance:0,yaw:0,eye:1.6,fuel:100,phase:0,moveAmt:0,team:-1});
  // corre de a para b; pula na beira (sem chão à frente) ou quando b é mais alto e está perto; tenta escalar (mantle) na borda
  const go=(a,b,jumpUp)=>{const f=mk();f.pos.set(a[0],a[2]+.02,a[1]);let jumped=0;for(let k=0;k<300;k++){const dx=b[0]-f.pos.x,dz=b[1]-f.pos.z,d=Math.hypot(dx,dz);if(d<.35&&Math.abs(f.pos.y-b[2])<.3)return {ok:1,t:+(k/60).toFixed(2),j:jumped};
      const ux=dx/Math.max(d,.01),uz=dz/Math.max(d,.01);f.yaw=Math.atan2(-ux,-uz);let J=false;
      if(f.ground){const ahead=g.groundAt(f.pos.x+ux*.55,f.pos.z+uz*.55,f.pos.y+.3,.1);if(ahead<f.pos.y-1&&d>.8)J=true;if(jumpUp&&b[2]>f.pos.y+.35&&d<2.3)J=true;if(J&&b[2]>f.pos.y+.5&&g.tryMantle(f))J=false}
      if(J)jumped++;g.moveFighter(f,ux*6,uz*6,J,false,1/60);if(f.pos.y<-4)return {ok:0,caiu:1,at:[+f.pos.x.toFixed(1),+f.pos.z.toFixed(1)]}}
    return {ok:0,fim:[+f.pos.x.toFixed(2),+f.pos.y.toFixed(2),+f.pos.z.toFixed(2)]}};
  const out=[];for(const L of D.links){out.push([L.a.join(','),L.b.join(','),go(L.a,L.b,1),go(L.b,L.a,1)])}return out});
 R.caracol=await p.evaluate(()=>{const g=window.__game,V=THREE.Vector3,D=window.RUPTURA_DATA,sp=D.spiral;const f={pos:new V(),vy:0,ground:true,stance:0,yaw:0,eye:1.6,fuel:100,phase:0,moveAmt:0,team:-1};
  const pts=[[sp.x+Math.sin(sp.a0)*(sp.r+.9),sp.z+Math.cos(sp.a0)*(sp.r+.9)]];for(let s_=0;s_<sp.n;s_++){const a=sp.a0+(s_%sp.per)/sp.per*Math.PI*2;pts.push([sp.x+1.15*Math.sin(a),sp.z+1.15*Math.cos(a)])}pts.push([sp.x+Math.sin(sp.a0)*(sp.r+.9),sp.z+Math.cos(sp.a0)*(sp.r+.9)]);
  const run=list=>{f.pos.set(list[0][0],list===pts?0.02:8.02,list[0][1]);f.vy=0;f.ground=true;for(const [x,z] of list.slice(1)){for(let k=0;k<60;k++){const dx=x-f.pos.x,dz=z-f.pos.z,d=Math.hypot(dx,dz);if(d<.25)break;g.moveFighter(f,dx/d*4,dz/d*4,false,false,1/60)}}return +f.pos.y.toFixed(2)};
  const up=run(pts),down=run(pts.slice().reverse());return {sobe:up,desce:down}});
 R.escadas=await p.evaluate(()=>{const g=window.__game,V=THREE.Vector3,D=window.RUPTURA_DATA;const out={};for(const s of D.stairs){const f={pos:new V(),vy:0,ground:true,stance:0,yaw:0,eye:1.6,fuel:100,phase:0,moveAmt:0,team:-1};
   const run=(a,b)=>{f.pos.set(a[0],a[2]+.02,a[1]);f.vy=0;for(let k=0;k<240;k++){const dx=b[0]-f.pos.x,dz=b[1]-f.pos.z,d=Math.hypot(dx,dz);if(d<.3)break;g.moveFighter(f,dx/d*5,dz/d*5,false,false,1/60)}return +f.pos.y.toFixed(2)};
   out[s.id]={sobe:run(s.bot,s.top),desce:run(s.top,s.bot)}}
  // rampas: sobe da base ao topo
  for(const [i,r] of D.ramps.entries()){const f={pos:new V(),vy:0,ground:true,stance:0,yaw:0,eye:1.6,fuel:100,phase:0,moveAmt:0,team:-1};const dx=r.t[0]-r.b[0],dz=r.t[1]-r.b[1],L=Math.hypot(dx,dz);
    f.pos.set(r.b[0]-dx/L*.8,.02,r.b[1]-dz/L*.8);let my=0;for(let k=0;k<200;k++){g.moveFighter(f,dx/L*5,dz/L*5,false,false,1/60);my=Math.max(my,f.pos.y)}out['rampa'+i]=[+my.toFixed(2),+f.pos.x.toFixed(2),+f.pos.z.toFixed(2)]}return out});
 R.grelhas=await p.evaluate(()=>{const g=window.__game,V=THREE.Vector3,D=window.RUPTURA_DATA;const out=[];for(const [x,z,y,dep] of D.grates){const f={pos:new V(),vy:0,ground:true,stance:0,yaw:0,eye:1.6,fuel:100,phase:0,moveAmt:0,team:-1};
   f.pos.set(x,.02,z);for(let k=0;k<60;k++)g.moveFighter(f,0,0,false,false,1/60);const desceu=+f.pos.y.toFixed(2);let subiu=null;
   if(g.tryMantle(f)){for(let k=0;k<80;k++)g.moveFighter(f,0,0,false,false,1/60);subiu=+f.pos.y.toFixed(2)}out.push({desceu,subiu})}return out});
 R.queda=await p.evaluate(()=>{const g=window.__game,V=THREE.Vector3;const f={pos:new V(),vy:0,ground:true,stance:0,yaw:0,eye:1.6,fuel:100,phase:0,moveAmt:0,team:-1};
  // da beira da Porta Arrombada (rasgo) para o vazio
  const L=window.RUPTURA_DATA.links[0];f.pos.set(L.a[0],.02,L.a[1]);let minY=9;for(let k=0;k<240;k++){g.moveFighter(f,-3,1,false,false,1/60);minY=Math.min(minY,f.pos.y)}return {minY:+minY.toFixed(2),fim:+f.pos.y.toFixed(2)}});
 await p.evaluate(()=>{window.requestAnimationFrame=window.__raf;if(window.__pend)window.__raf(window.__pend)});
 // ---------- barreiras da preparação ----------
 await p.evaluate(()=>window.__setPrep(30));await p.waitForTimeout(1500);
 R.barreiras=await p.evaluate(()=>{const g=window.__game,V=THREE.Vector3,D=window.RUPTURA_DATA;const out=[];const on=g.BARS.filter(B=>g.colBoxes.includes(B.b)).length;
  for(const br of D.bars)for(let si=0;si<br.pts.length-1;si++){const [x1,z1]=br.pts[si],[x2,z2]=br.pts[si+1],mx=(x1+x2)/2,mz=(z1+z2)/2,L=Math.hypot(x2-x1,z2-z1),nx=-(z2-z1)/L,nz=(x2-x1)/L;let res={id:br.id+(br.pts.length>2?'#'+si:'')};
    for(const sd of [1,-1]){const sx=mx+nx*sd*1.2,sz=mz+nz*sd*1.2,gy=g.groundAt(sx,sz,br.y+.5,.2);if(gy<br.y-1||g.blockedAt(sx,sz,gy,.45))continue;const f={pos:new V(sx,gy+.02,sz),vy:0,ground:true,stance:0,yaw:0,eye:1.6,fuel:100,phase:0,moveAmt:0,team:-1};
      for(let k=0;k<90;k++)g.moveFighter(f,-nx*sd*6,-nz*sd*6,k===30,false,1/60);const cross=((f.pos.x-mx)*nx+(f.pos.z-mz)*nz)*sd<0;
      const o=new V(sx,gy+1.4,sz),d=new V(-nx*sd,0,-nz*sd),h=g.castPen(o,d,0,null,5);res['lado'+sd]={passou:cross?1:0,tiro:+h.t.toFixed(2),visao:g.los(o,new V(mx-nx*sd*1.2,gy+1.4,mz-nz*sd*1.2))?1:0}}
    out.push(res)}return {ativas:on,de:g.BARS.length,lista:out}});
 await p.evaluate(()=>window.__setPrep(0));await p.waitForTimeout(1500);
 R.barreirasLargada=await p.evaluate(()=>{const g=window.__game;return g.BARS.filter(B=>g.colBoxes.includes(B.b)).length+' ativas, '+g.BARS.filter(B=>B.m&&B.m.visible).length+' visíveis'});
 // ---------- portais (com o próprio jogador, laço do jogo rodando) ----------
 R.portais=[];const NP=await p.evaluate(()=>window.RUPTURA_DATA.portais.length);
 for(let i=0;i<NP;i++){const r=await p.evaluate(i=>{const g=window.__game,P=window.RUPTURA_DATA.portais[i];g.me.alive=true;g.me.protect=0;g.RUP.lock=-1;g.RUP.cd=0;g.me.pos.set(P.ent[0]+P.n[0]*.5,P.ent[2]+.02,P.ent[1]+P.n[1]*.5);g.me.vy=0;return P.id},i);
   await p.waitForTimeout(700);R.portais.push(await p.evaluate(i=>{const g=window.__game,P=window.RUPTURA_DATA.portais[i];const d=Math.hypot(g.me.pos.x-P.dest[0],g.me.pos.z-P.dest[1]);return {id:P.id+(P.volta?' volta':''),chegou:d<1?1:0,y:+g.me.pos.y.toFixed(2),preso:g.blockedAt(g.me.pos.x,g.me.pos.z,g.me.pos.y,.42)?1:0}},i))}
 // portal na preparação: P1 só defesa, P2 só ataque (o jogador é do ataque)
 await p.evaluate(()=>window.__setPrep(30));await p.waitForTimeout(600);
 R.portaisPrep=[];for(let i=0;i<NP;i++){await p.evaluate(i=>{const g=window.__game,P=window.RUPTURA_DATA.portais[i];g.RUP.lock=-1;g.RUP.cd=0;g.me.pos.set(P.ent[0]+P.n[0]*.5,P.ent[2]+.02,P.ent[1]+P.n[1]*.5);g.me.vy=0},i);await p.waitForTimeout(600);
   R.portaisPrep.push(await p.evaluate(i=>{const g=window.__game,P=window.RUPTURA_DATA.portais[i];return P.id+(P.volta?'v':'')+'('+P.prep+'):'+(Math.hypot(g.me.pos.x-P.dest[0],g.me.pos.z-P.dest[1])<1?'passou':'fechado')+' time='+(g.me.team===g.ZR.atk?'ataque':'defesa')},i))}
 await p.evaluate(()=>window.__setPrep(0));await p.waitForTimeout(800);
 // ---------- tábuas da varanda, passagem agachada, botão e campo ----------
 R.varanda=await p.evaluate(()=>{const g=window.__game,V=THREE.Vector3,D=window.RUPTURA_DATA,B=g.RUP.board,o={};const nx=B.ux,nz=B.uz;
  const sx=B.cx+nx*1.2,sz=B.cz+nz*1.2;const walk=(st)=>{const f={pos:new V(sx,8.02,sz),vy:0,ground:true,stance:st,yaw:0,eye:1.6,fuel:100,phase:0,moveAmt:0,team:-1};for(let k=0;k<120;k++)g.moveFighter(f,-nx*3,-nz*3,false,false,1/60);return ((f.pos.x-B.cx)*nx+(f.pos.z-B.cz)*nz)<-.3?1:0};
  o.antes=walk(1);for(let i=0;i<D.varanda.hits;i++)g.rupShot({b:B,holes:[]});o.quebrou=g.colBoxes.includes(B)?0:1;o.agachado=walk(1);o.emPeAutoAgacha=walk(0);
  // botão
  const [bx,bz,by]=D.varanda.botao;g.me.alive=true;g.me.pos.set(bx+D.varanda.nin[0]*1.0,8.02,bz+D.varanda.nin[1]*1.0);const it=g.nearInter(g.me);o.botao=it?it.label:'nenhum';if(it)g.useInter(it);o.campo=g.RUP.field?1:0;
  const [ax,az,cx,cz]=D.varanda.abertura,mx=(ax+cx)/2,mz=(az+cz)/2,n=D.varanda.nin;const p0=new V(mx+n[0]*2,9.5,mz+n[1]*2),d=new V(-n[0],0,-n[1]);const h=g.castPen(p0,d,0,null,5);o.tiroCampo=+h.t.toFixed(2);o.visaoCampo=g.los(p0,new V(mx-n[0]*3,9.5,mz-n[1]*3))?1:0;
  const f={pos:new V(mx+n[0]*1.2,8.02,mz+n[1]*1.2),vy:0,ground:true,stance:0,yaw:0,eye:1.6,fuel:100,phase:0,moveAmt:0,team:-1};for(let k=0;k<90;k++)g.moveFighter(f,-n[0]*6,-n[1]*6,k===20,false,1/60);o.pularMureta=((f.pos.x-mx)*n[0]+(f.pos.z-mz)*n[1])<0?'passou':'segurou';
  o.botaoDeNovo=g.nearInter(g.me)?'aparece':'some';return o});
 R.jatos=await p.evaluate(()=>{const g=window.__game;g.RUP.jets.length;window.__game.rupField(false);const before=g.RUP.jets.map(j=>j.parts[0].visible);
  return {antes:before}});
 // queda no vazio com o jogador de verdade, na rodada
 R.quedaReal=await p.evaluate(async()=>{const g=window.__game,L=window.RUPTURA_DATA.links[0];g.me.alive=true;g.me.hp=100;g.me.protect=0;g.me.pos.set(L.a[0]-6,.02,L.a[1]+1.5);g.me.vy=0;return 1});
 for(let k=0;k<40;k++){await p.evaluate(()=>{const g=window.__game;if(g.me.alive)g.me.pos.x-=.25});await p.waitForTimeout(50)}await p.waitForTimeout(1500);
 R.quedaReal=await p.evaluate(()=>{const g=window.__game;return {vivo:g.me.alive?1:0,y:+g.me.pos.y.toFixed(2)}});
 R.errs=errs;fs.writeFileSync(__dirname+'/func.json',JSON.stringify(R,null,1));console.log(JSON.stringify(R,null,1));await b.close()})();

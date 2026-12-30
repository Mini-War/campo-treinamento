// Fotos do Ruptura: node photo.js [pasta] [nomes...]
const {open}=require('./lib');const fs=require('fs');const OUT=process.argv[2]||__dirname;const ONLY=process.argv.slice(3);
(async()=>{const {b,p,errs}=await open('bomba','ruptura',{vp:{width:480,height:270}});await p.evaluate(()=>window.__setPrep(30));await p.waitForTimeout(9000);
 await p.evaluate(()=>{window.requestAnimationFrame=cb=>{window.__pend=cb;return 0}});await p.waitForTimeout(500);
 const shots=await p.evaluate(()=>{const g=window.__game,D=window.RUPTURA_DATA,S={};const s=n=>D.sites.find(q=>q.n===n).p;
  const A=s('A'),B=s('B'),C=s('C'),V=D.varanda,bt=V.botao,P1=D.portais[0],P2=D.portais[1];const tb=V.tabua;
  S.vista_de_cima={top:1};S.alvo_A={c:[A[0]+6,A[2]+3.2,A[1]+7],t:[A[0],A[2]+.5,A[1]]};S.alvo_B={c:[B[0]-9,B[2]+6,B[1]-12],t:[B[0],B[2],B[1]]};S.alvo_C={c:[C[0]+9,C[2]+4.5,C[1]+7],t:[C[0]+1,C[2]+.5,C[1]-2]};
  {const ux=Math.cos(tb[2]),uz=Math.sin(tb[2]);let sg=1;if(Math.abs(g.groundAt(tb[0]+ux*4,tb[1]+uz*4,9,.2)-8)>.1)sg=-1;S.varanda={c:[tb[0]+ux*4.5*sg-uz*.6,9.5,tb[1]+uz*4.5*sg+ux*.6],t:[tb[0],8.7,tb[1]]};S.varanda_quebrada={...S.varanda,broke:1}}
  S.varanda_mira_B={c:[bt[0]+V.nin[0]*2.5+1,9.6,bt[1]+V.nin[1]*2.5],t:[B[0],0,B[1]]};
  S.portal_P1={c:[P1.ent[0]+P1.n[0]*5,P1.ent[2]+1.8,P1.ent[1]+P1.n[1]*5],t:[P1.ent[0],P1.ent[2]+1.6,P1.ent[1]]};
  S.portal_P2={c:[P2.ent[0]+P2.n[0]*5,P2.ent[2]+1.8,P2.ent[1]+P2.n[1]*5],t:[P2.ent[0],P2.ent[2]+1.6,P2.ent[1]]};
  const bL=D.bars.find(q=>q.id==='Long-Plasma'),bm=[(bL.pts[0][0]+bL.pts[1][0])/2,(bL.pts[0][1]+bL.pts[1][1])/2];{const L=Math.hypot(bL.pts[1][0]-bL.pts[0][0],bL.pts[1][1]-bL.pts[0][1]),nx=-(bL.pts[1][1]-bL.pts[0][1])/L,nz=(bL.pts[1][0]-bL.pts[0][0])/L;let sg=1;if(g.groundAt(bm[0]+nx*6,bm[1]+nz*6,1,.3)<-.5||g.blockedAt(bm[0]+nx*6,bm[1]+nz*6,0,.3))sg=-1;S.preparacao={c:[bm[0]+nx*6*sg,2.6,bm[1]+nz*6*sg],t:[bm[0],1.5,bm[1]]}}
  const bt2=D.bars.find(q=>q.id==='BN'),bm2=[(bt2.pts[0][0]+bt2.pts[1][0])/2,(bt2.pts[0][1]+bt2.pts[1][1])/2];S.preparacao_B={c:[bm2[0]+3,4,bm2[1]+9],t:[bm2[0],1.5,bm2[1]]};
  S.travessia_B={c:[-10.5,3.2,-17],t:[-8.6,0,8]};S.mirante={c:[-36,9,-10],t:[-24,2,-17]};S.poco_X1={c:[D.x1.c[0]+3.5,11.2,D.x1.c[1]+3.5],t:[D.x1.c[0],2,D.x1.c[1]]};
  const sp=D.spiral;S.caracol_E2={c:[sp.x+Math.sin(sp.a0)*5,2,sp.z+Math.cos(sp.a0)*5],t:[sp.x,2.5,sp.z]};
  return S});
 for(const [name,s] of Object.entries(shots)){if(ONLY.length&&!ONLY.includes(name))continue;
  const url=await p.evaluate(([name,s])=>{const g=window.__game,T=THREE,sc=g.world.parent;const cv=window.__cv||(window.__cv=document.createElement('canvas'));cv.width=1280;cv.height=s.top?1900:720;
    const R=window.__R||(window.__R=new T.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:true}));R.setSize(cv.width,cv.height,false);R.outputEncoding=T.sRGBEncoding;
    const teto=[];g.world.traverse(o=>{if(o.userData&&o.userData.teto)teto.push(o)});let cam;const fog=sc.fog;
    if(s.top){for(const o of teto)o.visible=false;cam=new T.OrthographicCamera(-56,56,98,-98,1,400);cam.position.set(0,150,0);cam.up.set(0,0,-1);cam.lookAt(0,0,0);sc.fog=null}
    else{for(const o of teto)o.visible=true;cam=new T.PerspectiveCamera(70,1280/720,.1,300);cam.position.set(...s.c);cam.lookAt(...s.t)}
    if(s.broke)g.rupBoard(true);for(const f of g.fighters)if(f.model&&f.model.g)f.model.g.visible=f.alive;R.render(sc,cam);sc.fog=fog;for(const o of teto)o.visible=true;return cv.toDataURL('image/jpeg',.85)},[name,s]);
  fs.writeFileSync(OUT+'/'+name+'.jpg',Buffer.from(url.split(',')[1],'base64'));console.log('foto',name)}
 console.log(errs);await b.close()})();

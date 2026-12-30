// Teste de colisão do mapa com a cápsula real do jogador (moveFighter do jogo). Uso: node tester.js <mapa> [modo] [passo]
// invisivel: a colisão para antes do desenho (parede invisível). semcolisao: o desenho para antes da colisão (parede sem colisão).
// chao: altura do chão da colisão diferente do desenho. preso: ponto de onde a cápsula não sai. ilhas: pedaços de chão sem ligação.
// Retoma sozinho se o navegador cair (a máquina é dividida com outros testes).
const {open}=require('./lib');const fs=require('fs');
const MAP=process.argv[2]||'ruptura',MODE=process.argv[3]||'bomba',STEP=+(process.argv[4]||2),CH=50;
const REG=(process.env.REG||'').split(',').map(Number);
const SETUP=`(STEP)=>{const REG=${JSON.stringify(REG)},REGF=n=>REG.length<4||(n.x>REG[0]&&n.x<REG[1]&&n.z>REG[2]&&n.z<REG[3]);const g=window.__game,T=THREE,V=T.Vector3;for(const f of g.fighters)if(f!==g.me){f.alive=false;f.pos.set(0,-50,0);f.bot&&(f.bot.respawn=1e9)}
  const meshes=[];g.world.updateMatrixWorld(true);
  g.world.traverse(o=>{if(!o.isMesh||!o.visible)return;let p_=o;while(p_){if(!p_.visible)return;p_=p_.parent}if(o.frustumCulled===false&&!o.isInstancedMesh)return;if(o.name==='deco')return;const m=o.material;if(Array.isArray(m)?false:(m&&m.transparent&&m.opacity<.2&&!m.map))return;
    if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();if(o.geometry.boundingSphere.radius*Math.max(o.scale.x,o.scale.y,o.scale.z)<.2)return;if(m&&m.depthWrite===false&&m.transparent&&!(m.color&&m.opacity>.25))return;meshes.push(o)});
  const sc=g.world.parent;sc.traverse(o=>{if(o.geometry)o.geometry.dispose();const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];for(const m of ms){for(const k of ['map','emissiveMap'])if(m[k])m[k].dispose();m.dispose()}});
  const dirs=[];for(let k=0;k<8;k++){const a=k/8*Math.PI*2;dirs.push(new V(Math.cos(a),0,Math.sin(a)))}
  window.__T={meshes,rc:new T.Raycaster(),dirs,N:g.nav.mainNodes.filter(REGF).filter((n,i)=>i%STEP===0),P:g.nav.mainNodes.filter(REGF).filter((n,i)=>i%(STEP*2)===0),fake:{pos:new V(),vy:0,ground:true,stance:0,yaw:0,eye:1.6,fuel:100,phase:0,moveAmt:0,team:-1}};
  return [window.__T.N.length,window.__T.P.length,meshes.length]}`;
const RAYS=`(i0,CH)=>{const g=window.__game,T=THREE,V=T.Vector3,{meshes,rc,dirs,N}=window.__T,out={invisivel:[],semcolisao:[],chao:[],raios:0};
  const visRay=(o,d,max)=>{rc.set(o,d);rc.far=max;const h=rc.intersectObjects(meshes,false);window.__vh=h[0];return h.length?h[0].distance:max};
  const rb=(o,d,b)=>{let ox=o.x,oz=o.z,dx=d.x,dz=d.z,mn=[b.minX,b.minY,b.minZ],mx=[b.maxX,b.maxY,b.maxZ];if(b.o){const px=o.x-b.cx,pz=o.z-b.cz;ox=px*b.ux+pz*b.uz;oz=pz*b.ux-px*b.uz;dx=d.x*b.ux+d.z*b.uz;dz=d.z*b.ux-d.x*b.uz;mn=[-b.hl,b.minY,-b.ht];mx=[b.hl,b.maxY,b.ht]}
    const oo=[ox,o.y,oz],dd=[dx,d.y,dz];let t0=0,t1=1e9;for(let i=0;i<3;i++){if(Math.abs(dd[i])<1e-8){if(oo[i]<mn[i]||oo[i]>mx[i])return -1}else{let a=(mn[i]-oo[i])/dd[i],c=(mx[i]-oo[i])/dd[i];if(a>c){const k=a;a=c;c=k}if(a>t0)t0=a;if(c<t1)t1=c;if(t0>t1)return -1}}return t0>0?t0:-1};
  const colRay=(o,d,max)=>{let t=max,hb=null;for(const b of g.colBoxes){if(b.maxY<o.y-.01||b.minY>o.y+.01)continue;if(b.maxX<o.x-max-1||b.minX>o.x+max+1||b.maxZ<o.z-max-1||b.minZ>o.z+max+1)continue;const k=rb(o,d,b);if(k>0&&k<t){t=k;hb=b}}window.__hb=hb;return t};
  const tag=b=>b?(b.mt||'?')+(b.o?'o':'a')+(b.nb?'nb':'')+(b.nv?'nv':'')+(b.cl?'cl':''):'-';
  for(const n of N.slice(i0,i0+CH)){
    {const o=new V(n.x,n.y+.6,n.z),dv=visRay(o,new V(0,-1,0),3);const gy=g.groundAt(n.x,n.z,n.y+.1,.01);if(dv<3&&Math.abs((n.y+.6-dv)-gy)>.2)out.chao.push([+n.x.toFixed(2),+n.z.toFixed(2),+gy.toFixed(2),+(n.y+.6-dv).toFixed(2)])}
    for(const h of [.5,1.3]){const o=new V(n.x,n.y+h,n.z);for(const d of dirs){out.raios++;const tc=colRay(o,d,4),tv=visRay(o,d,4),hb=window.__hb,vh=window.__vh;
      const px=-d.z*.12,pz=d.x*.12;
      if(tc<tv-.15&&tc<3.5){const t2=Math.min(visRay(new V(o.x+px,o.y,o.z+pz),d,4),visRay(new V(o.x-px,o.y,o.z-pz),d,4),visRay(new V(o.x,o.y+.12,o.z),d,4),visRay(new V(o.x,o.y-.12,o.z),d,4));if(t2<tc+.2)continue}
      if(tv<tc-.15&&tv<3.5){const t2=Math.min(colRay(new V(o.x+px,o.y,o.z+pz),d,4),colRay(new V(o.x-px,o.y,o.z-pz),d,4),colRay(new V(o.x,o.y+.12,o.z),d,4),colRay(new V(o.x,o.y-.12,o.z),d,4));if(t2<tv+.2)continue}
      if(tc<tv-.15&&tc<3.5)out.invisivel.push([+n.x.toFixed(2),+(n.y+h).toFixed(2),+n.z.toFixed(2),+d.x.toFixed(2),+d.z.toFixed(2),+tc.toFixed(2),+tv.toFixed(2),tag(hb)]);
      else if(tv<tc-.15&&tv<3.5)out.semcolisao.push([+n.x.toFixed(2),+(n.y+h).toFixed(2),+n.z.toFixed(2),+d.x.toFixed(2),+d.z.toFixed(2),+tc.toFixed(2),+tv.toFixed(2),vh?vh.object.name||vh.object.geometry.type:'-'])}}}
  return out}`;
const STUCK=`(i0,CH)=>{const g=window.__game,{dirs,P,fake}=window.__T,out=[];
  for(const n of P.slice(i0,i0+CH)){let ok=0;for(const d of dirs){Object.assign(fake,{vy:0,ground:true,mantle:null,stance:0});fake.pos.set(n.x,n.y+.02,n.z);for(let k=0;k<36;k++)g.moveFighter(fake,d.x*6,d.z*6,false,false,1/60);
    if(Math.hypot(fake.pos.x-n.x,fake.pos.z-n.z)>.5||Math.abs(fake.pos.y-n.y)>.5)ok++}if(!ok)out.push([+n.x.toFixed(2),+n.y.toFixed(2),+n.z.toFixed(2)])}return out}`;
let S=null;
async function start(){if(S)await S.b.close().catch(()=>{});S=await open(MODE,MAP,{vp:{width:480,height:270}});const p=S.p;await p.evaluate(()=>window.__setPrep(0));await p.waitForTimeout(3500);
  await p.evaluate(()=>{window.requestAnimationFrame=()=>0});await p.waitForTimeout(300);return await p.evaluate(`(${SETUP})(${STEP})`)}
async function run(fn,i0){for(let t=0;t<6;t++){try{return await S.p.evaluate(`(${fn})(${i0},${CH})`)}catch(e){console.log('caiu, reabrindo',i0,String(e).slice(0,60));await start()}}throw new Error('desisti')}
(async()=>{const L=await start();const R={invisivel:[],semcolisao:[],chao:[],preso:[],info:{pontos:L[0],presoTestados:L[1],malhas:L[2],raios:0}};
 for(let i=0;i<L[0];i+=CH){const o=await run(RAYS,i);R.invisivel.push(...o.invisivel);R.semcolisao.push(...o.semcolisao);R.chao.push(...o.chao);R.info.raios+=o.raios}
 for(let i=0;i<L[1];i+=CH){R.preso.push(...await run(STUCK,i))}
 R.ilhas=await S.p.evaluate(()=>{const g=window.__game,comp={};for(const n of g.nav.nodes){if(n.c===g.nav.main)continue;(comp[n.c]=comp[n.c]||[]).push(n)}
  return Object.values(comp).filter(l=>l.length>=4).map(l=>{const c=l.reduce((a,n)=>[a[0]+n.x/l.length,a[1]+n.y/l.length,a[2]+n.z/l.length],[0,0,0]);return [l.length,...c.map(v=>+v.toFixed(1))]}).sort((a,b)=>b[0]-a[0]).slice(0,60)});
 R.errs=S.errs;fs.writeFileSync(__dirname+'/rel_'+MAP+'.json',JSON.stringify(R,null,1));
 console.log(JSON.stringify({info:R.info,invisivel:R.invisivel.length,semcolisao:R.semcolisao.length,chao:R.chao.length,preso:R.preso.length,ilhas:R.ilhas.length,errs:S.errs}));
 await S.b.close()})();

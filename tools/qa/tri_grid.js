// grade de triângulos visíveis (mundo) para raios rápidos
window.TG=(function(){const g=window.__game,T=THREE;let P=null,MID=null,MESH=[],grid=null,CS=1,ox=0,oz=0,NX=0,NZ=0,mark=null,stamp=0;
function visibleChain(o){while(o){if(!o.visible)return false;o=o.parent}return true}
function under(o,p){while(o){if(o===p)return true;o=o.parent}return false}
function build(opt){opt=opt||{};const fset=new Set(g.fighters.map(f=>f.model&&f.model.g).filter(Boolean));const isF=o=>{while(o){if(fset.has(o))return true;o=o.parent}return false};
  const tris=[],mids=[];MESH=[];const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),M4=new T.Matrix4(),IM=new T.Matrix4();
  g.world.updateMatrixWorld(true);
  g.world.traverse(o=>{if(!(o.isMesh))return;if(o.isSkinnedMesh)return;if(window.__WG&&under(o,window.__WG))return;if(!visibleChain(o)||isF(o))return;
    const ms=Array.isArray(o.material)?o.material:[o.material];const m=ms[0];if(!m||m.visible===false||m.colorWrite===false)return;if(m.blending===T.AdditiveBlending)return;
    const op=m.transparent?m.opacity:1;if(op<.12)return;
    const isLabel=o.geometry&&o.geometry.type==='PlaneGeometry'&&m.transparent&&m.depthWrite===false&&m.map&&m.map.image&&m.map.image.tagName==='CANVAS'&&Math.abs(o.rotation.x+Math.PI/2)<.01;if(isLabel)return;
    const geo=o.geometry,pos=geo.attributes.position;if(!pos)return;const idx=geo.index,nt=idx?idx.count/3:pos.count/3;
    const id=MESH.length;MESH.push({o,tr:op<.95,op,name:nm(o),area:!!(g.AREA&&g.AREA.meshes.includes(o))});
    const inst=o.isInstancedMesh?o.count:1;
    for(let k=0;k<inst;k++){if(o.isInstancedMesh){o.getMatrixAt(k,IM);M4.multiplyMatrices(o.matrixWorld,IM)}else M4.copy(o.matrixWorld);
      for(let t=0;t<nt;t++){const i0=idx?idx.getX(t*3):t*3,i1=idx?idx.getX(t*3+1):t*3+1,i2=idx?idx.getX(t*3+2):t*3+2;a.fromBufferAttribute(pos,i0).applyMatrix4(M4);b.fromBufferAttribute(pos,i1).applyMatrix4(M4);c.fromBufferAttribute(pos,i2).applyMatrix4(M4);
        tris.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z);mids.push(id)}}});
  P=new Float32Array(tris);MID=new Int32Array(mids);const n=MID.length;
  let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<n;i++)for(let v=0;v<3;v++){const x=P[i*9+v*3],z=P[i*9+v*3+2];if(x<x0)x0=x;if(x>x1)x1=x;if(z<z0)z0=z;if(z>z1)z1=z}
  x0=Math.max(x0,-400);z0=Math.max(z0,-400);x1=Math.min(x1,400);z1=Math.min(z1,400);
  CS=opt.cs||1;ox=x0-1;oz=z0-1;NX=Math.ceil((x1-ox)/CS)+2;NZ=Math.ceil((z1-oz)/CS)+2;const cnt=new Int32Array(NX*NZ);
  const span=i=>{let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(let v=0;v<3;v++){const x=P[i*9+v*3],z=P[i*9+v*3+2];if(x<a0)a0=x;if(x>a1)a1=x;if(z<b0)b0=z;if(z>b1)b1=z}return [Math.max(0,Math.floor((a0-ox)/CS)),Math.min(NX-1,Math.floor((a1-ox)/CS)),Math.max(0,Math.floor((b0-oz)/CS)),Math.min(NZ-1,Math.floor((b1-oz)/CS))]};
  for(let i=0;i<n;i++){const [i0,i1,j0,j1]=span(i);for(let ii=i0;ii<=i1;ii++)for(let jj=j0;jj<=j1;jj++)cnt[jj*NX+ii]++}
  const start=new Int32Array(NX*NZ+1);for(let k=0;k<NX*NZ;k++)start[k+1]=start[k]+cnt[k];const list=new Int32Array(start[NX*NZ]);const fill=start.slice(0,NX*NZ);
  for(let i=0;i<n;i++){const [i0,i1,j0,j1]=span(i);for(let ii=i0;ii<=i1;ii++)for(let jj=j0;jj<=j1;jj++)list[fill[jj*NX+ii]++]=i}
  grid={start,list};mark=new Int32Array(n);stamp=0;return {tris:n,meshes:MESH.length,cells:NX*NZ,refs:list.length}}
function nm(m){let o=m,s=[];while(o&&o!==g.world){if(o.name)s.push(o.name);if(o.userData&&(o.userData.id||o.userData.peca))s.push((o.userData.id||'')+':'+(o.userData.peca||''));o=o.parent}return s.slice(0,3).join('<')||m.geometry.type}
// raio: devolve {t, mesh} da primeira batida; filtro f(meshInfo) opcional
function ray(o,d,max,filt){stamp++;if(stamp>2e9){mark.fill(0);stamp=1}let best=max,bi=-1;const dx=d.x,dz=d.z;
  let x=(o.x-ox)/CS,z=(o.z-oz)/CS,ix=Math.floor(x),iz=Math.floor(z);const sx=dx>0?1:-1,sz=dz>0?1:-1;const tdx=Math.abs(dx)>1e-9?CS/Math.abs(dx):1e30,tdz=Math.abs(dz)>1e-9?CS/Math.abs(dz):1e30;
  let tmx=Math.abs(dx)>1e-9?((dx>0?(ix+1-x):(x-ix))*CS)/Math.abs(dx):1e30,tmz=Math.abs(dz)>1e-9?((dz>0?(iz+1-z):(z-iz))*CS)/Math.abs(dz):1e30;let tc=0;
  for(let it=0;it<5000;it++){if(ix>=0&&iz>=0&&ix<NX&&iz<NZ){const k=iz*NX+ix;for(let q=grid.start[k];q<grid.start[k+1];q++){const i=grid.list[q];if(mark[i]===stamp)continue;mark[i]=stamp;if(filt&&!filt(MESH[MID[i]]))continue;const t=tri(o,d,i);if(t>1e-4&&t<best){best=t;bi=i}}}
    if(best<=tc)break;if(tmx<tmz){tc=tmx;tmx+=tdx;ix+=sx}else{tc=tmz;tmz+=tdz;iz+=sz}if(tc>max)break}
  return bi<0?null:{t:best,m:MESH[MID[bi]],i:bi}}
function tri(o,d,i){const b=i*9,ax=P[b],ay=P[b+1],az=P[b+2],e1x=P[b+3]-ax,e1y=P[b+4]-ay,e1z=P[b+5]-az,e2x=P[b+6]-ax,e2y=P[b+7]-ay,e2z=P[b+8]-az;
  const px=d.y*e2z-d.z*e2y,py=d.z*e2x-d.x*e2z,pz=d.x*e2y-d.y*e2x,det=e1x*px+e1y*py+e1z*pz;if(Math.abs(det)<1e-12)return -1;const inv=1/det,tx=o.x-ax,ty=o.y-ay,tz=o.z-az,u=(tx*px+ty*py+tz*pz)*inv;if(u<0||u>1)return -1;
  const qx=ty*e1z-tz*e1y,qy=tz*e1x-tx*e1z,qz=tx*e1y-ty*e1x,v=(d.x*qx+d.y*qy+d.z*qz)*inv;if(v<0||u+v>1)return -1;return (e2x*qx+e2y*qy+e2z*qz)*inv}
return {build,ray,get MESH(){return MESH}}})();

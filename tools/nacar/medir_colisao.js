// Mede a colisão das peças do catálogo do Nácar na malha da folha Nacar_16_Tripo (esticada para o lpa_m, como no jogo).
// 1) Fatias finas de altura (FY): cada uma vira uma grade de ocupação (contorno + miolo cheio; vão ligado ao lado de fora fica vazio).
// 2) Fatias vizinhas com o mesmo contorno são juntadas numa faixa (onde o formato muda, a faixa fica fina).
// 3) Em cada faixa: giro de menor área, cortes em tiras ao longo do eixo comprido, e cada pedaço cheio da tira vira uma caixa girada (obb).
// Saída: linha "const NACAR_COL2=..." para colar em js/game.js (coordenadas locais da peça: x ao longo de L, z ao longo de P, y a partir da base; ângulo em graus).
// Uso: servidor local na raiz do jogo e  node tools/nacar/medir_colisao.js 8095
const {chromium}=require(process.env.PW||'playwright');
(async()=>{const port=process.argv[2]||'8080';const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 const p=await (await b.newContext({viewport:{width:640,height:360}})).newPage();await p.route('**/fonts.googleapis.com/**',r=>r.abort());p.on('console',m=>{if(m.text().startsWith('CONF'))console.error(m.text())});p.on('pageerror',e=>console.error('ERRO',e.message));
 await p.goto('http://localhost:'+port+'/');await p.waitForTimeout(800);
 await p.evaluate(()=>{const g=window.__game;g.S.home='bomba';g.startMatch('local',{mode:'bomba',map:'nacar',diff:'facil',bots:1})});await p.waitForTimeout(600);
 await p.click('#loadGo',{timeout:3000}).catch(()=>{});if(process.env.CONF)await p.evaluate(()=>{window.__CONF=1});
 await p.waitForFunction(()=>{const g=window.__game;let n=0;g.world.traverse(o=>{if(o.userData&&o.userData.folha)n++});return n>20},null,{timeout:60000});
 const r=await p.evaluate(()=>{const g=window.__game,out={};
  // peça: [largura da tira, altura da fatia, diferença de contorno aceita ao juntar fatias]
  const PCS={A01:[.4,.2,.08],A02:[.45,.25,.08],A03:[.55,.15,.1],A04:[.5,.12,.1],B01:[.4,.25,.1],B02:[.4,.25,.05],B03:[.4,.3,.1],C01:[.4,.3,.12],D02:[.4,.35,.2]};
  const CS=.08,ENC=.04;// ENC: encolhe cada caixa 4 cm (a grade arredonda para fora)
  // grade cheia (contorno + miolo) num giro (cs,sn); devolve {G: cheio, u0,w0,NU,NW}
  function fillGrid(Q,cs,sn,u0,u1,w0,w1){const NU=Math.ceil((u1-u0)/CS)+3,NW=Math.ceil((w1-w0)/CS)+3,G=new Uint8Array(NU*NW);
    for(const q of Q){const u=q[0]*cs+q[2]*sn,w=-q[0]*sn+q[2]*cs;const i=Math.floor((u-u0)/CS)+1,j=Math.floor((w-w0)/CS)+1;if(i>=0&&j>=0&&i<NU&&j<NW)G[i*NW+j]=1}
    const O=new Uint8Array(NU*NW),stk=[0];O[0]=1;while(stk.length){const k=stk.pop(),i=(k/NW)|0,j=k%NW;for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=i+di,c=j+dj;if(a<0||c<0||a>=NU||c>=NW)continue;const kk=a*NW+c;if(O[kk]||G[kk])continue;O[kk]=1;stk.push(kk)}}
    for(let k=0;k<O.length;k++)O[k]=O[k]?0:1;return {G:O,NU,NW,u0,w0}}
  for(const pc in PCS){const grp=g.world.children.find(o=>o.userData&&o.userData.peca===pc&&!o.userData.esp);if(!grp)continue;const m=grp.children.find(o=>o.userData.folha);if(!m)continue;
   const pa=m.geometry.attributes.position,ix=m.geometry.index,nt=ix?ix.count/3:pa.count/3,sx=m.scale.x,sy=m.scale.y,sz=m.scale.z,P=[];
   const v=i=>[pa.getX(i)*sx,pa.getY(i)*sy,pa.getZ(i)*sz];
   for(let t=0;t<nt;t++){const A=v(ix?ix.getX(t*3):t*3),B=v(ix?ix.getX(t*3+1):t*3+1),C=v(ix?ix.getX(t*3+2):t*3+2);
     const L=Math.max(Math.hypot(A[0]-B[0],A[1]-B[1],A[2]-B[2]),Math.hypot(C[0]-B[0],C[1]-B[1],C[2]-B[2]),Math.hypot(A[0]-C[0],A[1]-C[1],A[2]-C[2])),n=Math.min(14,Math.ceil(L/.05));
     for(let i=0;i<=n;i++)for(let j=0;j<=n-i;j++){const a=i/n,b2=j/n,c=1-a-b2;P.push([A[0]*a+B[0]*b2+C[0]*c,A[1]*a+B[1]*b2+C[1]*c,A[2]*a+B[2]*b2+C[2]*c])}}
   let y0=1e9,y1=-1e9,X0=1e9,X1=-1e9,Z0=1e9,Z1=-1e9;for(const q of P){y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1]);X0=Math.min(X0,q[0]);X1=Math.max(X1,q[0]);Z0=Math.min(Z0,q[2]);Z1=Math.max(Z1,q[2])}
   // 1) fatias finas (grade fixa, sem giro)
   const FY=PCS[pc][1],nf=Math.max(1,Math.round((y1-y0)/FY)),F=[];
   for(let k=0;k<nf;k++){const a=y0+(y1-y0)*k/nf,c=y0+(y1-y0)*(k+1)/nf,Q=P.filter(q=>q[1]>=a-.005&&q[1]<=c+.005);F.push({a,c,Q,g:fillGrid(Q,1,0,X0,X1,Z0,Z1).G})}
   // 2) junta fatias com contorno parecido (diferença simétrica pequena)
   const R=[];for(const f of F){const l=R[R.length-1];if(l){let un=0,df=0;for(let k=0;k<f.g.length;k++){const A=l.g[k],B=f.g[k];if(A||B)un++;if(A!==B)df++}
       if(un===0||df<=PCS[pc][2]*un||df*CS*CS<.01){l.c=f.c;l.Q=l.Q.concat(f.Q);for(let k=0;k<f.g.length;k++)if(f.g[k])l.g[k]=1;continue}}
     R.push({a:f.a,c:f.c,Q:f.Q.slice(),g:f.g.slice()})}
   // 3) cada faixa: giro, tiras, caixas
   out[pc]=[];const fr=x=>Math.round(x*100)/100,fu=x=>Math.ceil(x*100)/100;
   for(const B of R){const Q=B.Q;if(Q.length<20)continue;
     let best=null;for(let d=0;d<180;d+=1){const r=d*Math.PI/180,cs=Math.cos(r),sn=Math.sin(r);let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(const q of Q){const u=q[0]*cs+q[2]*sn,w=-q[0]*sn+q[2]*cs;if(u<u0)u0=u;if(u>u1)u1=u;if(w<v0)v0=w;if(w>v1)v1=w}const ar=(u1-u0)*(v1-v0);if(!best||ar<best.ar-1e-6)best={ar,d,u0,u1,v0,v1}}
     let d=best.d;if(best.v1-best.v0>best.u1-best.u0)d=(d+90)%180;const rr=d*Math.PI/180,cs=Math.cos(rr),sn=Math.sin(rr);
     let u0=1e9,u1=-1e9,w0=1e9,w1=-1e9;for(const q of Q){const u=q[0]*cs+q[2]*sn,w=-q[0]*sn+q[2]*cs;if(u<u0)u0=u;if(u>u1)u1=u;if(w<w0)w0=w;if(w>w1)w1=w}
     // a faixa junta várias fatias: usa a união das fatias já cheias (refeita no giro): cheio se cheio em qualquer fatia
     const subs=F.filter(f=>f.a>=B.a-1e-6&&f.c<=B.c+1e-6),grids=subs.map(f=>fillGrid(f.Q,cs,sn,u0,u1,w0,w1));const NU=grids[0].NU,NW=grids[0].NW,G=new Uint8Array(NU*NW);for(const q of grids)for(let k=0;k<G.length;k++)if(q.G[k])G[k]=1;
     const W=PCS[pc][0],ns=Math.max(1,Math.round((u1-u0)/W)),M=[];
     for(let s=0;s<ns;s++){const ia=Math.floor(s*(NU-2)/ns)+1,ib=Math.floor((s+1)*(NU-2)/ns)+1;const occ=new Uint8Array(NW);let any=0;
       for(let i=ia;i<ib;i++)for(let j=0;j<NW;j++)if(G[i*NW+j]){occ[j]=1;any=1}
       if(!any)continue;let j=0;const runs=[];while(j<NW){if(!occ[j]){j++;continue}let k=j;while(k<NW&&occ[k])k++;const l=runs[runs.length-1];if(l&&(j-l[1])*CS<.25)l[1]=k;else runs.push([j,k]);j=k}
       for(const [ja,jb] of runs){let a0=1e9,a1=-1e9;for(let i=ia;i<ib;i++)for(let jj=ja;jj<jb;jj++)if(G[i*NW+jj]){a0=Math.min(a0,i);a1=Math.max(a1,i)}
         if((jb-ja)*CS<.1&&(a1-a0+1)*CS<.1)continue;// migalha
         M.push({s,u:[u0+(a0-1)*CS,u0+a1*CS],w:[w0+(ja-1)*CS,w0+(jb-1)*CS]})}}
     const MM=[];for(const q of M){const l=MM.find(o=>o.s===q.s-1&&Math.abs(o.w[0]-q.w[0])<.09&&Math.abs(o.w[1]-q.w[1])<.09&&q.u[0]-o.u[1]<.1);if(l){l.s=q.s;l.u[1]=q.u[1];l.w=[Math.min(l.w[0],q.w[0]),Math.max(l.w[1],q.w[1])]}else MM.push({s:q.s,u:q.u.slice(),w:q.w.slice()})}
     for(const o of MM){const cu=(o.u[0]+o.u[1])/2,cw=(o.w[0]+o.w[1])/2;
       // ressalto pequeno solto na altura da canela (só faria o boneco parar sem ver o desenho)
       if(B.a-y0>=.25&&B.c-y0<=.6&&(o.u[1]-o.u[0])*(o.w[1]-o.w[0])<.3)continue;out[pc].push([fr(cu*cs-cw*sn),fr(cu*sn+cw*cs),d,fu(Math.max(.05,(o.u[1]-o.u[0])/2-ENC)),fu(Math.max(.05,(o.w[1]-o.w[0])/2-ENC)),fr(B.a-y0),fr(B.c-y0)])}}
   // conferência (CONF=1): raios horizontais de fora para dentro (folga = caixa antes do desenho; entra = desenho antes da caixa)
   if(window.__CONF){const T=THREE,mesh=new T.Mesh(m.geometry,new T.MeshBasicMaterial({side:T.DoubleSide}));mesh.scale.copy(m.scale);mesh.updateMatrixWorld(true);const rc=new T.Raycaster();
    const bxs=out[pc].map(([cx,cz,d,hl,ht,a,c])=>({cx,cz,ux:Math.cos(d*Math.PI/180),uz:Math.sin(d*Math.PI/180),hl,ht,a:a+y0,c:c+y0}));
    const rayB=(o,dx,dz)=>{let t=1e9;for(const b of bxs){if(o.y<b.a||o.y>b.c)continue;const px=o.x-b.cx,pz=o.z-b.cz,lx=px*b.ux+pz*b.uz,lz=pz*b.ux-px*b.uz,ex=dx*b.ux+dz*b.uz,ez=dz*b.ux-dx*b.uz;let t0=0,t1=1e9;for(const [oo,dd,h] of [[lx,ex,b.hl],[lz,ez,b.ht]]){if(Math.abs(dd)<1e-9){if(Math.abs(oo)>h){t0=2e9;break}continue}let a1=(-h-oo)/dd,a2=(h-oo)/dd;if(a1>a2){const k=a1;a1=a2;a2=k}t0=Math.max(t0,a1);t1=Math.min(t1,a2)}if(t0<=t1&&t0<t)t=t0}return t};
    const Rr=Math.max(X1-X0,Z1-Z0)+1;let n=0,nW=0,nP=0,nBi=0,nBt=0,nb=0,wW=0,wP=0;
    const rayM=(o,dx,dz)=>{rc.set(o,new T.Vector3(dx,0,dz));rc.far=3*Rr;const h=rc.intersectObject(mesh)[0];return h?h.distance:1e9};
    for(let ag=0;ag<360;ag+=6){const dx=Math.cos(ag*Math.PI/180),dz=Math.sin(ag*Math.PI/180);for(let off=-Rr/2;off<=Rr/2;off+=.15){const ox=(X0+X1)/2-dx*Rr-dz*off,oz=(Z0+Z1)/2-dz*Rr+dx*off;
      // andar: para onde a primeira caixa da altura do corpo (0,35 a 1,75) encosta (cápsula 0,42 ≈ 3 raios paralelos)
      let tb=1e9;for(let hh=y0+.4;hh<Math.min(y1,y0+1.75);hh+=.1)for(const sd of [-.36,0,.36])tb=Math.min(tb,rayB({x:ox-dz*sd,y:hh,z:oz+dx*sd},dx,dz)+(sd?.21:0));
      if(tb<1e8){n++;const cx=ox+dx*(tb-.42),cz=oz+dz*(tb-.42);let tm=1e9;for(const hh of [.1,.5,.9,1.3,1.6])for(const a2 of [0,-.3,.3]){const c=Math.cos(a2),s_=Math.sin(a2);tm=Math.min(tm,rayM(new T.Vector3(cx,y0+hh,cz),dx*c-dz*s_,dx*s_+dz*c))}
        const gap=tm-.42;if(gap>.3){nW++;wW=Math.max(wW,Math.min(gap,9))}}
      // entra: o desenho fica mais de 0,3 m dentro do corpo parado
      {let tm=1e9;for(const hh of [.7,1.2,1.6])tm=Math.min(tm,rayM(new T.Vector3(ox,y0+hh,oz),dx,dz));if(tm<1e8&&tm<(tb>1e8?3*Rr:tb-.42)-.3+.42-.42){const pen=(tb>1e8?3*Rr:tb)-.42-tm;if(pen>.3){nP++;wP=Math.max(wP,Math.min(pen,9))}}}
      // bala no peito (1,45)
      {const o={x:ox,y:y0+1.45,z:oz};const b1=rayB(o,dx,dz),m1=rayM(new T.Vector3(ox,y0+1.45,oz),dx,dz);if(b1<1e8||m1<1e8){nb++;if(b1<m1-.5)nBi++;if(m1<1e8&&b1>1e8)nBt++}}}}
    console.log('CONF',pc,'andar',n,'folga>.3',nW,'máx',wW.toFixed(2),'| entra>.3',nP,'máx',wP.toFixed(2),'| bala',nb,'no invisível',nBi,'atravessa',nBt,'| caixas',out[pc].length)}}
  return out});
 const line='const NACAR_COL2='+JSON.stringify(r)+';';console.log(line);for(const k in r)console.error(k,r[k].length,'caixas',[...new Set(r[k].map(q=>q[5]+'-'+q[6]))].length,'faixas');await b.close()})();

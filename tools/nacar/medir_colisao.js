// Mede a colisão de peças na malha visível (o desenho que o jogador vê) e gera caixas giradas (obb) em faixas de altura.
//   nacar  : catálogo do Nácar na folha Nacar_16_Tripo (esticada para o lpa_m)  -> linha "const NACAR_COL2=..." de js/game.js
//   vespera: peças sólidas da Véspera (js/vespera_pieces.js, InstancedMesh)     -> linha "const VCOL2=..." de js/game.js
//   <mapa> props: modelos colocados com kProp e colisão (Kepler, caixas da Véspera), cada um no seu lugar -> entra em "const KCOL2=..." de js/game.js
// Método: 1) fatias finas de altura viram grades de ocupação (contorno + miolo cheio; vão ligado ao lado de fora fica vazio);
// 2) fatias vizinhas com o mesmo contorno são juntadas numa faixa (onde o formato muda, a faixa fica fina);
// 3) em cada faixa: giro de menor área, cortes em tiras ao longo do eixo comprido, e cada pedaço cheio da tira vira uma caixa girada.
// Caixas em coordenadas locais da peça: x ao longo de L, z ao longo de P, y a partir da base; ângulo em graus.
// Uso: servidor local na raiz do jogo e  node tools/nacar/medir_colisao.js 8095 nacar|vespera   ou   ... 8095 kepler|vespera props
const {chromium}=require(process.env.PW||'playwright');
(async()=>{const port=process.argv[2]||'8080',MAP=process.argv[3]||'nacar',PROPS=process.argv[4]==='props';const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 const p=await (await b.newContext({viewport:{width:640,height:360}})).newPage();await p.route('**/fonts.googleapis.com/**',r=>r.abort());p.on('pageerror',e=>console.error('ERRO',e.message));
 await p.goto('http://localhost:'+port+'/');await p.waitForTimeout(800);
 await p.evaluate(m=>{const g=window.__game;g.S.home='bomba';g.startMatch('local',{mode:'bomba',map:m,diff:'facil',bots:1})},MAP);await p.waitForTimeout(600);
 await p.click('#loadGo',{timeout:3000}).catch(()=>{});
 if(MAP==='nacar')await p.waitForFunction(()=>{const g=window.__game;let n=0;g.world.traverse(o=>{if(o.userData&&o.userData.folha)n++});return n>20},null,{timeout:60000});
 else{if(PROPS)await p.waitForTimeout(3000);await p.waitForFunction(()=>{const K=window.__game.KPF;return Object.values(K.st).length>3&&!Object.values(K.st).includes(1)},null,{timeout:90000});if(PROPS)await p.waitForTimeout(2000)}
 const r=await p.evaluate(([MAP,PROPS])=>{const g=window.__game,T=THREE,out={};
  const CS=.08,ENC=PROPS?.08:.04;// ENC: encolhe cada caixa 4 cm (a grade arredonda para fora)
  let COL=null;// por coluna da grade (eixos da peça): y mais alto do desenho
  function fillGrid(Q,cs,sn,u0,u1,w0,w1,yTop){const NU=Math.ceil((u1-u0)/CS)+3,NW=Math.ceil((w1-w0)/CS)+3,G=new Uint8Array(NU*NW);
    for(const q of Q){const u=q[0]*cs+q[2]*sn,w=-q[0]*sn+q[2]*cs;const i=Math.floor((u-u0)/CS)+1,j=Math.floor((w-w0)/CS)+1;if(i>=0&&j>=0&&i<NU&&j<NW)G[i*NW+j]=1}
    const O=new Uint8Array(NU*NW),stk=[0];O[0]=1;while(stk.length){const k=stk.pop(),i=(k/NW)|0,j=k%NW;for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=i+di,c=j+dj;if(a<0||c<0||a>=NU||c>=NW)continue;const kk=a*NW+c;if(O[kk]||G[kk])continue;O[kk]=1;stk.push(kk)}}
    // miolo fechado só vira cheio se tem desenho por cima (tampa): anel em volta de um vão aberto (núcleo, corrimão redondo) não enche o meio
    for(let k=0;k<O.length;k++){if(O[k]){O[k]=0;continue}if(G[k]||!COL||yTop==null){O[k]=1;continue}const i=(k/NW)|0,j=k%NW,uu=u0+(i-.5)*CS,ww=w0+(j-.5)*CS,x=uu*cs-ww*sn,z=uu*sn+ww*cs,ci=Math.floor((x-COL.X0)/CS),cj=Math.floor((z-COL.Z0)/CS);
      let top=-1e9;for(let di=-1;di<=1;di++)for(let dj=-1;dj<=1;dj++){const a=ci+di,c=cj+dj;if(a<0||c<0||a>=COL.NX||c>=COL.NZ)continue;top=Math.max(top,COL.mx[c*COL.NX+a])}O[k]=top>yTop+.02?1:0}
    return {G:O,NU,NW,u0,w0}}
  // pontos na superfície dos triângulos (geo + função que leva o vértice para o espaço local da peça)
  function sample(geo,tf){const pa=geo.attributes.position,ix=geo.index,nt=ix?ix.count/3:pa.count/3,P=[],v=new T.Vector3();const V=i=>{v.fromBufferAttribute(pa,i);return tf(v)};
    for(let t=0;t<nt;t++){const A=V(ix?ix.getX(t*3):t*3),B=V(ix?ix.getX(t*3+1):t*3+1),C=V(ix?ix.getX(t*3+2):t*3+2);
      const L=Math.max(Math.hypot(A[0]-B[0],A[1]-B[1],A[2]-B[2]),Math.hypot(C[0]-B[0],C[1]-B[1],C[2]-B[2]),Math.hypot(A[0]-C[0],A[1]-C[1],A[2]-C[2])),n=Math.min(60,Math.ceil(L/.05));
      for(let i=0;i<=n;i++)for(let j=0;j<=n-i;j++){const a=i/n,b2=j/n,c=1-a-b2;P.push([A[0]*a+B[0]*b2+C[0]*c,A[1]*a+B[1]*b2+C[1]*c,A[2]*a+B[2]*b2+C[2]*c])}}
    return P}
  // prm: [largura da tira, altura da fatia, diferença de contorno aceita ao juntar fatias]; base: y da base da peça (null = ponto mais baixo)
  // prm[3]: encolher (padrão ENC); prm[5]: diferença máxima para juntar tiras vizinhas (padrão 0,09); prm[4]: altura máxima da colisão (o que fica acima não colide, ex. holograma)
  function fit(P,prm,base){const res=[],EN=prm[3]!=null?prm[3]:ENC;if(prm[4]!=null){const lim=(base==null?Math.min(...P.map(q=>q[1])):base)+prm[4];P=P.filter(q=>q[1]<=lim)}
   let y0=1e9,y1=-1e9,X0=1e9,X1=-1e9,Z0=1e9,Z1=-1e9;for(const q of P){y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1]);X0=Math.min(X0,q[0]);X1=Math.max(X1,q[0]);Z0=Math.min(Z0,q[2]);Z1=Math.max(Z1,q[2])}
   // 1) fatias finas (grade fixa, sem giro)
   {const NX=Math.ceil((X1-X0)/CS)+1,NZ=Math.ceil((Z1-Z0)/CS)+1,mx=new Float32Array(NX*NZ).fill(-1e9);for(const q of P){const i=Math.floor((q[0]-X0)/CS),j=Math.floor((q[2]-Z0)/CS);if(q[1]>mx[j*NX+i])mx[j*NX+i]=q[1]}COL={X0,Z0,NX,NZ,mx}}
   const yb=base==null?y0:base,FY=prm[1],nf=Math.max(1,Math.round((y1-y0)/FY)),F=[];
   for(let k=0;k<nf;k++){const a=y0+(y1-y0)*k/nf,c=y0+(y1-y0)*(k+1)/nf,Q=P.filter(q=>q[1]>=a-.005&&q[1]<=c+.005);F.push({a,c,Q,g:fillGrid(Q,1,0,X0,X1,Z0,Z1,c).G})}
   // 2) junta fatias com contorno parecido (diferença simétrica pequena)
   const R=[];for(const f of F){const l=R[R.length-1];if(l){let un=0,df=0;for(let k=0;k<f.g.length;k++){const A=l.g[k],B=f.g[k];if(A||B)un++;if(A!==B)df++}
       // a fatia de baixo (até 0,2 m: chapa no chão, base larga) não se junta com o corpo: o boneco sobe nela e para no corpo
       if(l.c-y0>.2&&(un===0||df<=prm[2]*un||df*CS*CS<.01)){l.c=f.c;l.Q=l.Q.concat(f.Q);for(let k=0;k<f.g.length;k++)if(f.g[k])l.g[k]=1;continue}}
     R.push({a:f.a,c:f.c,Q:f.Q.slice(),g:f.g.slice()})}
   // 3) cada faixa: giro, tiras, caixas
   const fr=x=>Math.round(x*100)/100,fu=x=>Math.ceil(x*100)/100;
   for(const B of R){const Q=B.Q;if(Q.length<20)continue;
     let best=null;for(let d=0;d<180;d+=1){const r=d*Math.PI/180,cs=Math.cos(r),sn=Math.sin(r);let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(const q of Q){const u=q[0]*cs+q[2]*sn,w=-q[0]*sn+q[2]*cs;if(u<u0)u0=u;if(u>u1)u1=u;if(w<v0)v0=w;if(w>v1)v1=w}const ar=(u1-u0)*(v1-v0);if(!best||ar<best.ar-1e-6)best={ar,d,u0,u1,v0,v1}}
     let d=best.d;if(best.v1-best.v0>best.u1-best.u0)d=(d+90)%180;const rr=d*Math.PI/180,cs=Math.cos(rr),sn=Math.sin(rr);
     let u0=1e9,u1=-1e9,w0=1e9,w1=-1e9;for(const q of Q){const u=q[0]*cs+q[2]*sn,w=-q[0]*sn+q[2]*cs;if(u<u0)u0=u;if(u>u1)u1=u;if(w<w0)w0=w;if(w>w1)w1=w}
     // a faixa junta várias fatias: usa a união das fatias já cheias (refeita no giro): cheio se cheio em qualquer fatia
     const subs=F.filter(f=>f.a>=B.a-1e-6&&f.c<=B.c+1e-6),grids=subs.map(f=>fillGrid(f.Q,cs,sn,u0,u1,w0,w1,f.c));const NU=grids[0].NU,NW=grids[0].NW,G=new Uint8Array(NU*NW);for(const q of grids)for(let k=0;k<G.length;k++)if(q.G[k])G[k]=1;
     const W=prm[0],ns=Math.max(1,Math.round((u1-u0)/W)),M=[];
     for(let s=0;s<ns;s++){const ia=Math.floor(s*(NU-2)/ns)+1,ib=Math.floor((s+1)*(NU-2)/ns)+1;const occ=new Uint8Array(NW);let any=0;
       for(let i=ia;i<ib;i++)for(let j=0;j<NW;j++)if(G[i*NW+j]){occ[j]=1;any=1}
       if(!any)continue;let j=0;const runs=[];while(j<NW){if(!occ[j]){j++;continue}let k=j;while(k<NW&&occ[k])k++;const l=runs[runs.length-1];if(l&&(j-l[1])*CS<.25)l[1]=k;else runs.push([j,k]);j=k}
       for(const [ja,jb] of runs){let a0=1e9,a1=-1e9;for(let i=ia;i<ib;i++)for(let jj=ja;jj<jb;jj++)if(G[i*NW+jj]){a0=Math.min(a0,i);a1=Math.max(a1,i)}
         if((jb-ja)*CS<.1&&(a1-a0+1)*CS<.1)continue;// migalha
         M.push({s,u:[u0+(a0-1)*CS,u0+a1*CS],w:[w0+(ja-1)*CS,w0+(jb-1)*CS]})}}
     const MM=[];for(const q of M){const MT=prm[5]!=null?prm[5]:.09,l=MM.find(o=>o.s===q.s-1&&Math.abs(o.w[0]-q.w[0])<MT&&Math.abs(o.w[1]-q.w[1])<MT&&q.u[0]-o.u[1]<.1);if(l){l.s=q.s;l.u[1]=q.u[1];l.w=[Math.min(l.w[0],q.w[0]),Math.max(l.w[1],q.w[1])]}else MM.push({s:q.s,u:q.u.slice(),w:q.w.slice()})}
     // tiras vizinhas que se tocam em w: fecha a fenda entre elas (até 0,3 m), senão a bala passa no meio do caixote
     for(const o of MM)for(const o2 of MM){if(o2===o)continue;const ov=Math.min(o.w[1],o2.w[1])-Math.max(o.w[0],o2.w[0]),gp=o2.u[0]-o.u[1];if(ov>.05&&gp>-.2&&gp<.3&&o.u[0]<o2.u[0]){const m_=(o.u[1]+o2.u[0])/2;o.u[1]=Math.max(o.u[1],m_+EN);o2.u[0]=Math.min(o2.u[0],m_-EN)}}// a borda encostada não encolhe (EN de folga para cada lado)
     for(const o of MM){const cu=(o.u[0]+o.u[1])/2,cw=(o.w[0]+o.w[1])/2;
       // ressalto pequeno solto na altura da canela (só faria o boneco parar sem ver o desenho)
       if(B.a-y0>=.25&&B.c-y0<=.6&&(o.u[1]-o.u[0])*(o.w[1]-o.w[0])<.3)continue;
       // poste fino (menos de ~0,2 × 0,2 m): a bala passaria raspando no invisível; fica sem colisão
       if((o.u[1]-o.u[0])*(o.w[1]-o.w[0])<.04)continue;
       // faixa fina: a largura vem do meio da faixa (superfície inclinada, como asa, não vira faixa inteira)
       if(B.c-B.a<=.16){let u0_=1e9,u1_=-1e9,w0_=1e9,w1_=-1e9,n_=0;const ma=B.a+(B.c-B.a)*.2,mc=B.c-(B.c-B.a)*.2;for(const q of Q){if(q[1]<ma||q[1]>mc)continue;const u=q[0]*cs+q[2]*sn,w=-q[0]*sn+q[2]*cs;if(u<o.u[0]||u>o.u[1]||w<o.w[0]||w>o.w[1])continue;n_++;u0_=Math.min(u0_,u);u1_=Math.max(u1_,u);w0_=Math.min(w0_,w);w1_=Math.max(w1_,w)}
         if(n_>=8){o.u=[Math.max(o.u[0],u0_-CS/2),Math.min(o.u[1],u1_+CS/2)];o.w=[Math.max(o.w[0],w0_-CS/2),Math.min(o.w[1],w1_+CS/2)]}}
       const cu2=(o.u[0]+o.u[1])/2,cw2=(o.w[0]+o.w[1])/2;
       // altura da caixa = altura real do desenho dentro dela (aba fina não vira faixa inteira; a bala passa por cima como no desenho)
       let ya=1e9,yc=-1e9;for(const q of Q){const u=q[0]*cs+q[2]*sn,w=-q[0]*sn+q[2]*cs;if(u<o.u[0]||u>o.u[1]||w<o.w[0]||w>o.w[1])continue;if(q[1]<ya)ya=q[1];if(q[1]>yc)yc=q[1]}
       if(!(yc>ya)||yc-ya<.04){ya=B.a;yc=B.c}else{ya=Math.max(B.a,ya-.02);yc=Math.min(B.c,yc+.02)}if(B.a-y0<.05)ya=B.a;// a faixa de baixo sempre vai até o chão
       res.push([fr(cu2*cs-cw2*sn),fr(cu2*sn+cw2*cs),d,fu(Math.max(.05,(o.u[1]-o.u[0])/2-EN)),fu(Math.max(.05,(o.w[1]-o.w[0])/2-EN)),fr(Math.max(0,ya-yb)),fr(yc-yb)])}}
   return res}
  // colunas (para peça fina e inclinada, como a nave A04): grade no giro de menor área; cada célula vira uma caixa da altura de baixo até a de cima do desenho
  // nela (embaixo da asa fica livre até a asa); células vizinhas com alturas parecidas se juntam
  function fitCols(P,cell,tol){let y0=1e9;for(const q of P)y0=Math.min(y0,q[1]);
    let best=null;for(let d=0;d<180;d+=1){const r=d*Math.PI/180,cs=Math.cos(r),sn=Math.sin(r);let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(let i=0;i<P.length;i+=7){const q=P[i],u=q[0]*cs+q[2]*sn,w=-q[0]*sn+q[2]*cs;if(u<u0)u0=u;if(u>u1)u1=u;if(w<v0)v0=w;if(w>v1)v1=w}const ar=(u1-u0)*(v1-v0);if(!best||ar<best.ar)best={ar,d}}
    const d=best.d,r=d*Math.PI/180,cs=Math.cos(r),sn=Math.sin(r);const C=new Map();
    for(const q of P){const u=q[0]*cs+q[2]*sn,w=-q[0]*sn+q[2]*cs,i=Math.floor(u/cell),j=Math.floor(w/cell),k=i+','+j;let c=C.get(k);if(!c){c={i,j,u0:1e9,u1:-1e9,w0:1e9,w1:-1e9,ya:1e9,yc:-1e9,n:0};C.set(k,c)}
      c.n++;if(u<c.u0)c.u0=u;if(u>c.u1)c.u1=u;if(w<c.w0)c.w0=w;if(w>c.w1)c.w1=w;if(q[1]<c.ya)c.ya=q[1];if(q[1]>c.yc)c.yc=q[1]}
    const L=[...C.values()].filter(c=>c.n>=3);for(const c of L){if(c.ya-y0<.3)c.ya=y0;if(c.yc-c.ya<.06)c.yc=c.ya+.06}
    // lado com célula vizinha vai até a divisa (sem fresta entre colunas); lado de fora fica justo no desenho
    {const K=new Set(L.map(c=>c.i+','+c.j));for(const c of L){if(K.has((c.i-1)+','+c.j))c.u0=c.i*cell;if(K.has((c.i+1)+','+c.j))c.u1=(c.i+1)*cell;if(K.has(c.i+','+(c.j-1)))c.w0=c.j*cell;if(K.has(c.i+','+(c.j+1)))c.w1=(c.j+1)*cell}}
    // junta ao longo de u (mesma linha j), alturas parecidas e vizinhas
    L.sort((a,b)=>a.j-b.j||a.i-b.i);const R=[];for(const c of L){const l=R[R.length-1];if(l&&l.j===c.j&&c.i===l.i+1&&Math.abs(l.ya-c.ya)<tol&&Math.abs(l.yc-c.yc)<tol){l.i=c.i;l.u1=Math.max(l.u1,c.u1);l.w0=Math.min(l.w0,c.w0);l.w1=Math.max(l.w1,c.w1);l.ya=Math.min(l.ya,c.ya);l.yc=Math.max(l.yc,c.yc)}else R.push(Object.assign({},c))}
    // linhas vizinhas iguais
    const R2=[];for(const c of R){const l=R2.find(o=>o.j2===c.j-1&&o.ia===c.ia0&&Math.abs(o.u0-c.u0)<cell*.6&&Math.abs(o.u1-c.u1)<cell*.6&&Math.abs(o.ya-c.ya)<tol&&Math.abs(o.yc-c.yc)<tol);c.ia0=Math.floor(c.u0/cell);
      if(l){l.j2=c.j;l.w1=Math.max(l.w1,c.w1);l.u0=Math.min(l.u0,c.u0);l.u1=Math.max(l.u1,c.u1);l.ya=Math.min(l.ya,c.ya);l.yc=Math.max(l.yc,c.yc)}else R2.push(Object.assign({j2:c.j,ia:c.ia0},c))}
    const fr=x=>Math.round(x*100)/100,fu=x=>Math.ceil(x*100)/100,out=[];
    for(const o of R2){const cu=(o.u0+o.u1)/2,cw=(o.w0+o.w1)/2;out.push([fr(cu*cs-cw*sn),fr(cu*sn+cw*cs),d,fu(Math.max(.04,(o.u1-o.u0)/2)),fu(Math.max(.04,(o.w1-o.w0)/2)),fr(o.ya-y0),fr(o.yc-y0)])}
    return out}
  if(MAP==='nacar'){const PCS={A01:[.4,.12,.08,.025],A02:[.45,.25,.08],A03:[.4,.15,.15,.04,null,.03],A04:[.5,.12,.1],B01:[.4,.25,.1],B02:[.4,.12,.05],B03:[.4,.3,.1],C01:[.4,.3,.12],D02:[.4,.35,.2]};
   for(const pc in PCS){const grp=g.world.children.find(o=>o.userData&&o.userData.peca===pc&&!o.userData.esp);if(!grp)continue;const m=grp.children.find(o=>o.userData.folha);if(!m)continue;
     const P_=sample(m.geometry,v=>[v.x*m.scale.x,v.y*m.scale.y,v.z*m.scale.z]);out[pc]=pc==='A04'?fitCols(P_,.25,.1):pc==='A01'?fitCols(P_,.2,.08):fit(P_,PCS[pc])}}
  else if(PROPS){// peças kProp com colisão (Kepler, caixas da Véspera): cada uma medida no lugar, chave fi:nó:x:z
   g.world.updateMatrixWorld(true);for(const grp of g.world.children){const key=grp.userData&&grp.userData.kp;if(!key||out[key])continue;let mesh=null;grp.traverse(o=>{if(o.isMesh&&!mesh)mesh=o});if(!mesh)continue;
     const x=grp.position.x,y=grp.position.y,z=grp.position.z;let L_=fit(sample(mesh.geometry,v=>{v.applyMatrix4(mesh.matrixWorld);return [v.x-x,v.y-y,v.z-z]}),[.4,.25,.1],0);
     // caixinha solta no alto (ponta fina na altura da cabeça, sem nada colado embaixo): sai — o boneco parava sem ver o desenho (QA R3-02)
     L_=L_.filter(q=>{if(q[3]*q[4]*4>=.2||q[5]<1.2)return true;return L_.some(o=>o!==q&&Math.abs(o[6]-q[5])<.06&&Math.hypot(o[0]-q[0],o[1]-q[1])<Math.max(o[3],o[4])+Math.max(q[3],q[4]))});out[key]=L_}}
  else{const PC=window.VESPERA_PIECES,FI={A:31,B:32,C:33,D:34,E:30,F:35},SOL={'sólido':1,'escalada':1,'base V3':1,'núcleo':1,'parede':1,'vão':1},byP={},M4=new T.Matrix4();
   for(const q of PC)(byP[q[1]]=byP[q[1]]||[]).push(q);
   for(const q of PC){const [id,pc,f,x,y,z,giro,L,P_,A_,ob,col,ap]=q;if(!SOL[col]||ap||(pc[0]==='F'&&pc!=='F01')||pc==='B06'||pc==='F06')continue;const key=pc+'|'+L+'|'+P_+'|'+A_;if(out[key])continue;
     const src=g.KPF.nodes[FI[pc[0]]+':'+pc];if(!src)continue;const im=g.world.children.find(o=>o.isInstancedMesh&&o.geometry===src.geometry);if(!im)continue;im.getMatrixAt(byP[pc].indexOf(q),M4);
     const r=giro*Math.PI/180,c=Math.cos(r),s_=Math.sin(r);
     out[key]=fit(sample(src.geometry,v=>{v.applyMatrix4(M4);const dx=v.x-x,dz=v.z-z;return [dx*c-dz*s_,v.y-y,dx*s_+dz*c]}),pc==='B05'?[.4,.2,.06,.04,.85]:col==='núcleo'?[.4,.15,.08,.04,null,.03]:(col==='vão'||col==='parede')?[.5,.3,.12]:[.4,.2,.06],0)}}
  return out},[MAP,PROPS]);
 const name=PROPS?'KCOL2_'+MAP:MAP==='nacar'?'NACAR_COL2':'VCOL2';console.log('const '+name+'='+JSON.stringify(r)+';');for(const k in r)console.error(k,r[k].length,'caixas',[...new Set(r[k].map(q=>q[5]+'-'+q[6]))].length,'faixas');await b.close()})();

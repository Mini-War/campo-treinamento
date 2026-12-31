// granada quicando em parede: AABB e parede girada (obb). Testa versão nova (porta 8102) e, se pedir, a antiga (porta arg)
const {chromium}=require('playwright');const PORT=process.argv[2]||8102,OUT=process.argv[3]||'bank';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await (await b.newContext({viewport:{width:960,height:540}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route('**/fonts.googleapis.com/**',r=>r.abort());await p.goto('http://localhost:'+PORT+'/');await p.waitForTimeout(1500);
 await p.evaluate(()=>{const g=window.__game;g.S.home='outros';g.startMatch('local',Object.assign({},g.S.cfg,{mode:'tdm',map:'praia',size:1,fill:0}))});await p.waitForTimeout(4000);
 const r=await p.evaluate(()=>{const g=window.__game,T=window.THREE,B=g.colBoxes,Y=60;
   const box=(x0,x1,z0,z1,y0,y1)=>({minX:x0,maxX:x1,minY:y0,maxY:y1,minZ:z0,maxZ:z1,mt:'wall'});
   const add=[];add.push(box(-40,40,-40,40,Y-1,Y));// chão
   // sala A (x<0) e sala B (x>0): parede do meio em x=0 com vão em z 5..9
   add.push(box(-.15,.15,-20,5,Y,Y+12),box(-.15,.15,9,30,Y,Y+12));
   // teste 1 (AABB): parede de cima z=11 (x -30..-0.15)
   add.push(box(-30,-.15,11,11.3,Y,Y+12));
   for(const q of add)B.push(q);
   const sim=(p0,dir,sp,up,N)=>{const p=new T.Vector3(...p0),v=new T.Vector3(...dir).normalize().multiplyScalar(sp);v.y+=up;const tr=[[p.x,p.z,p.y]];for(let i=0;i<N;i++){g.stepGrenade(p,v,1/60);if(i%2)tr.push([p.x,p.z,p.y])}return {end:[p.x,p.y,p.z],tr}};
   const t1=sim([-14,Y+1.5,1],[1,0,1],20,7,150);
   for(const q of add.slice(1))B.splice(B.indexOf(q),1);
   // teste 2 (parede girada 45°): joga reto para +z, a parede girada manda para +x pelo vão
   const add2=[box(-.15,.15,-20,6.5,Y,Y+12),box(-.15,.15,9.5,30,Y,Y+12),g.obb(-6,8,Math.PI/4,2.5,.15,Y,Y+12)];for(const q of add2)B.push(q);
   const t2=sim([-6,Y+1.5,-4],[0,0,1],18,6,150);
   // teste 3: rápido contra parede fina (não pode atravessar)
   const thin=box(5,5.05,-20,30,Y,Y+12);B.push(thin);const t3=sim([1,Y+1.5,-10],[1,0,0],45,2,60);
   // teste 4: rolar no chão e parar
   const t4=sim([20,Y+.4,-20],[0,0,1],6,0,240);
   for(const q of add2.concat([thin,add[0]]))B.splice(B.indexOf(q),1);
   return {t1,t2,t3,t4,obb:[-6,8,Math.PI/4,2.5,.15]}});
 const res={t1_fimX:+r.t1.end[0].toFixed(2),t1_fimZ:+r.t1.end[2].toFixed(2),t1_salaB:r.t1.end[0]>0.3,t2_fimX:+r.t2.end[0].toFixed(2),t2_fimZ:+r.t2.end[2].toFixed(2),t2_salaB:r.t2.end[0]>0.3,t3_fimX:+r.t3.end[0].toFixed(2),t3_naoAtravessou:r.t3.end[0]<5,t4_fim:r.t4.end.map(v=>+v.toFixed(2)),t4_parou:Math.hypot(r.t4.tr.at(-1)[0]-r.t4.tr.at(-5)[0],r.t4.tr.at(-1)[1]-r.t4.tr.at(-5)[1])<.01};
 console.log(JSON.stringify(res),'ERR',errs.slice(0,3));
 // foto de cima
 const q=await (await b.newContext({viewport:{width:900,height:520}})).newPage();
 await q.setContent('<canvas id=c width=900 height=520 style="background:#1d2430"></canvas>');
 await q.evaluate(({r,OUT})=>{const c=document.getElementById('c'),x=c.getContext('2d');
   const pan=(ox,oz,s,title,walls,tr,col)=>{const P=(X,Z)=>[ox+X*s,oz-Z*s];x.fillStyle='#fff';x.font='bold 15px sans-serif';x.fillText(title,ox-205,22);
     x.fillStyle='#8892a6';for(const w of walls){x.save();if(w.o){const [cx,cz]=P(w.cx,w.cz);x.translate(cx,cz);x.rotate(-w.a);x.fillRect(-w.hl*s,-w.ht*s,2*w.hl*s,2*w.ht*s)}else{const [a,b2]=P(w[0],w[3]);x.fillRect(a,b2,(w[1]-w[0])*s,(w[3]-w[2])*s)}x.restore()}
     x.fillStyle='#cfe';x.font='13px sans-serif';const [ax,az]=P(-10,-2),[bx,bz]=P(4,-2);x.fillText('Sala A',ax,az);x.fillText('Sala B',bx,bz);
     x.strokeStyle=col;x.lineWidth=3;x.beginPath();tr.forEach((t,i)=>{const [u,v]=P(t[0],t[1]);i?x.lineTo(u,v):x.moveTo(u,v)});x.stroke();
     const [s0,s1]=P(tr[0][0],tr[0][1]),[e0,e1]=P(tr.at(-1)[0],tr.at(-1)[1]);x.fillStyle='#7f7';x.beginPath();x.arc(s0,s1,6,0,7);x.fill();x.fillStyle='#ff5a3a';x.beginPath();x.arc(e0,e1,7,0,7);x.fill()};
   pan(240,330,14,'Parede reta (caixa): quica e entra na sala B',[[-.15,.15,-20,5],[-.15,.15,9,22],[-30,-.15,11,11.3]],r.t1.tr,'#ffd23a');
   pan(690,330,14,'Parede girada 45°: desvia e entra na sala B',[[-.15,.15,-20,6.5],[-.15,.15,9.5,22],{o:1,cx:-6,cz:8,a:Math.PI/4,hl:2.5,ht:.15}],r.t2.tr,'#5ac8ff');
   x.fillStyle='#ddd';x.font='12px sans-serif';x.fillText('verde = de onde jogou · vermelho = onde parou',20,505)},{r,OUT});
 await q.screenshot({path:__dirname+'/'+OUT+'.jpg',type:'jpeg',quality:88});await b.close()})();

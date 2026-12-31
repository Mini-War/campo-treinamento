// vista de cima da estratégia: rastro dos bots (ataque vermelho, defesa azul), bombes, entradas (E), espera (S), segurar (H), flash/fumaça
const {chromium}=require('playwright');const [MAP,DIFF,SECS,OUT,ROUNDSKIP]=[process.argv[2]||'vespera',process.argv[3]||'impossivel',+(process.argv[4]||60),process.argv[5]||'tv',+(process.argv[6]||0)];
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await (await b.newContext({viewport:{width:640,height:360}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
 await p.route('**/fonts.googleapis.com/**',r=>r.abort());await p.goto('http://localhost:8102/');await p.waitForTimeout(1500);
 await p.evaluate(([MP,D])=>{const g=window.__game;g.S.home='bomba';g.startMatch('local',Object.assign({},g.S.cfg,{mode:'bomba',map:MP,diff:D,size:5,bots:5,fill:1}))},[MAP,DIFF]);await p.waitForTimeout(6000);
 await p.evaluate(()=>{document.getElementById('load').classList.remove('show');const c=document.getElementById('clsGo');if(c&&c.offsetParent)c.click()});await p.waitForTimeout(500);
 await p.evaluate(()=>{const g=window.__game;g.me.protect=1e9;g.me.alive=false;g.me.pos.set(0,-80,0);if(window.__setPrep)window.__setPrep(0);
   // dinheiro alto para todos comprarem granadas na rodada seguinte (teste de plano completo)
   window.__tr=[];window.__nd=[]});
 if(ROUNDSKIP){await p.evaluate(()=>{const g=window.__game;for(const f of g.fighters)if(f.bot){f.money=9000;f.nadesKeep={flash:1,smoke:1,gren:1};f.alive=false}});for(let i=0;i<40;i++){await p.evaluate(()=>window.__game.step(30,1/30));const n=await p.evaluate(()=>window.__game.ZR.n);if(n>1)break}}
 const r0=await p.evaluate(()=>window.__game.ZR.n);
 for(let i=0;i<SECS;i++){await p.evaluate(()=>{const g=window.__game;g.step(30,1/30);if(!window.__plan&&g.PLAN&&g.PLAN.R)window.__plan={site:g.PLAN.site,R:g.PLAN.R.map(q=>({sx:q.sx,sz:q.sz,ex:q.ex,ez:q.ez,x:q.x,z:q.z,f:q.flashTo,s:q.smokeTo}))};window.__tr.push(g.fighters.filter(f=>f.bot).map(f=>[f.team,f.alive?1:0,+f.pos.x.toFixed(1),+f.pos.z.toFixed(1),f.id]));for(const q of g.grenades)if(!q._seen){q._seen=1;window.__nd.push([q.k,q.m.position.x,q.m.position.z])}});
   const n=await p.evaluate(()=>window.__game.ZR.n);if(n!==r0)break}
 const r=await p.evaluate(()=>{const g=window.__game,atk=g.ZR.atk||0;const E0=g.SITES.map((s,i)=>(g.siteEntrances(atk)[i]||[]));const E1=g.SITES.map((s,i)=>(g.siteEntrances(1-atk)[i]||[]));
   const N=g.nav.mainNodes.filter((n,i)=>i%2===0).map(n=>[+n.x.toFixed(1),+n.z.toFixed(1),+n.y.toFixed(1)]);
   return {atk,sites:g.SITES.map(s=>[s.n,s.x,s.z,s.r]),E0,E1,N,tr:window.__tr,nd:window.__nd,plan:window.__plan,log:g.BOTLOG.map(l=>l.slice(0,3).join(' | ')),ev:g.BOTLOG.filter(l=>l[1]).map(l=>[l[2],l[3],l[4]]),stat:g.BSTAT,TS:g.TS,bomb:[g.BOMB.st,g.BOMB.site]}});
 console.log(JSON.stringify(r.stat),'TS',r.TS,'bomba',r.bomb,'ERR',errs.slice(0,4));for(const l of r.log.filter(l=>/PLANO|EXEC|flash|fumaça|raio|retom|plantada|chama|espera o time/.test(l)).slice(-30))console.log(' ',l);
 const q=await (await b.newContext({viewport:{width:1000,height:1000}})).newPage();await q.setContent('<canvas id=c width=1000 height=1000 style="background:#141a22"></canvas>');
 await q.evaluate(({r,MAP,DIFF})=>{const c=document.getElementById('c'),x=c.getContext('2d');let mnx=1e9,mxx=-1e9,mnz=1e9,mxz=-1e9;for(const n of r.N){mnx=Math.min(mnx,n[0]);mxx=Math.max(mxx,n[0]);mnz=Math.min(mnz,n[1]);mxz=Math.max(mxz,n[1])}
   const s=900/Math.max(mxx-mnx,mxz-mnz),P=(X,Z)=>[50+(X-mnx)*s,950-(Z-mnz)*s];
   x.fillStyle='rgba(120,135,150,.35)';for(const n of r.N){const [u,v]=P(n[0],n[1]);x.fillRect(u-1,v-1,2.5,2.5)}
   for(const st of r.sites){const [u,v]=P(st[1],st[2]);x.strokeStyle='#ff5a3a';x.lineWidth=3;x.beginPath();x.arc(u,v,st[3]*s,0,7);x.stroke();x.fillStyle='#ff5a3a';x.font='bold 30px sans-serif';x.fillText(st[0],u-10,v+10)}
   const mk=(X,Z,t,col)=>{const [u,v]=P(X,Z);x.fillStyle=col;x.font='bold 13px sans-serif';x.fillText(t,u-4,v+4)};
   for(const L of r.E0)for(const e of L){mk(e.ex,e.ez,'E','#ffb0a0');mk(e.sx,e.sz,'S','#ff8a6a');mk(e.x,e.z,'H','#9fd0ff')}
   const byId={};for(const fr of r.tr)for(const a of fr){(byId[a[4]]=byId[a[4]]||{team:a[0],pts:[]}).pts.push(a)}
   for(const id in byId){const o=byId[id],col=o.team===r.atk?'rgba(255,90,70,.9)':'rgba(80,170,255,.9)';x.strokeStyle=col;x.lineWidth=2;x.beginPath();let first=true,pv=null;for(const a of o.pts){if(!a[1]){first=true;continue}const [u,v]=P(a[2],a[3]);if(pv&&Math.hypot(a[2]-pv[2],a[3]-pv[3])>8)first=true;first?x.moveTo(u,v):x.lineTo(u,v);first=false;pv=a}x.stroke();
     const L=o.pts.filter(a=>a[1]).pop()||o.pts[o.pts.length-1];const [u,v]=P(L[2],L[3]);x.fillStyle=col;x.beginPath();x.arc(u,v,6,0,7);x.fill();if(!o.pts[o.pts.length-1][1]){x.strokeStyle='#fff';x.lineWidth=2;x.beginPath();x.moveTo(u-6,v-6);x.lineTo(u+6,v+6);x.moveTo(u+6,v-6);x.lineTo(u-6,v+6);x.stroke()}}
   for(const n of r.nd){const [u,v]=P(n[1],n[2]);x.fillStyle=n[0]==='flash'?'#fff':n[0]==='smoke'?'#aab':'#fd3';x.beginPath();x.arc(u,v,5,0,7);x.fill()}
   if(r.plan)for(const R of r.plan.R){if(R.f){const [u,v]=P(R.f.x,R.f.z);x.strokeStyle='#fff';x.lineWidth=2;x.strokeRect(u-7,v-7,14,14)}if(R.s){const [u,v]=P(R.s.x,R.s.z);x.strokeStyle='#aab';x.strokeRect(u-7,v-7,14,14)}}
   for(const e of r.ev){const k=/flanco/.test(e[0])?['#c77dff','F']:/cobertura/.test(e[0])?['#5cf08a','C']:/espia/.test(e[0])?['#ffd23a','P']:/rota|roda/.test(e[0])?['#6fd3ff','R']:/flash|raio/.test(e[0])?['#ffffff','✸']:null;if(!k)continue;const [u,v]=P(e[1],e[2]);x.fillStyle=k[0];x.font='bold 15px sans-serif';x.fillText(k[1],u-5,v+5)}
   x.fillStyle='#fff';x.font='bold 20px sans-serif';x.fillText(MAP+' · '+DIFF+' · plano: bombe '+(r.plan&&r.plan.site),20,30);x.font='14px sans-serif';
   x.fillText('vermelho = ataque · azul = defesa · X = morreu · S = ponto de espera · E = entrada · H = onde a defesa segura',20,980);x.fillText('letras: C = foi para a cobertura · P = espiou · F = começou flanco · R = defensor rodou · ✸ = flash/raio-X antes de entrar',20,940);x.fillText('quadrado branco = alvo do flash · cinza = alvo da fumaça · bolinhas: granadas jogadas (branca flash, cinza fumaça, amarela explosiva)',20,960)},{r,MAP,DIFF});
 await q.screenshot({path:__dirname+'/'+OUT+'.jpg',type:'jpeg',quality:85});await b.close()})();

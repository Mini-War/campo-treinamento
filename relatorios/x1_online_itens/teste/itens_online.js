// Teste de TODOS os itens do X1 online, com 2 navegadores (anfitrião A + amigo B) e servidor PeerJS local.
// Uso: node itens_online.js [x1|ffa6] [nacar1]   (PORT=8101 por padrão; PeerJS em 127.0.0.1:9000)
// Para cada item e para cada jogador: usa, confere o efeito no próprio aparelho e no do outro,
// morre no meio do uso, renasce, e confere se os botões voltaram, a recarga e se dá para usar de novo.
const L=require('./lib');const J=JSON.stringify;
const MODE=process.argv[2]||'x1',MAP=process.argv[3]||'nacar1',ONLY=(process.argv[4]||'').split(',').filter(Boolean);
const ITEMS=['sapatos','supersalto','retorno','teleporte','caixavel','fumacas','bombardeio','portal','flashparede','raiox','drone','sentinela','fios','torreta','telefixo','escudo','ancora','pulseira','barreira','estacao'];
const PLACE=['barreira','torreta','estacao','telefixo','caixavel'],GUN=['portal','ancora','raiox','flashparede'],TAB=['fumacas','bombardeio','teleporte'];
const fails=[];const bad=(m)=>{fails.push(m);console.log('  FALHA:',m)};
(async()=>{const b=await L.browser();const A=await L.page(b,'Anfitriao'),B=await L.page(b,'Amigo');
 await L.online(A,B,MODE,MAP);
 for(const p of [A,B]){const s=await L.st(p);console.log(p.nm,J(s));if(s.prep>0)bad(p.nm+' preparação não acabou')}
 // prepara: põe o item no botão 1, recarga zerada, sem proteção, longe de problemas
 const prep=async(p,id)=>{for(let k=0;k<12;k++){if(await p.evaluate(()=>window.__game.me.ground!==false))break;await p.waitForTimeout(250)}return p.evaluate(id=>{const g=window.__game,me=g.me;if(g.DRN.on)g.useItem(me,0);if(me.use&&me.use.place)g.useItem(me,me.use.slot||0);if(window.__game.TAB)document.getElementById('tabX').click();me.use=null;me.bg=null;me.inv=[id,'sapatos','supersalto'].filter((x,i,a)=>a.indexOf(x)===i).slice(0,3);while(me.inv.length<3)me.inv.push(['retorno','ancora','raiox'].find(x=>!me.inv.includes(x)));me.icd={};me._busy=[];me._lastBusy=null;me.protect=0;me.hp=100;window.__setPrep(0);return me.inv.join(',')},id)};
 const remoteView=(p,who)=>p.evaluate(who=>{const g=window.__game,f=g.fighters.find(x=>x.name===who);return {objs:g.IOBJ.filter(o=>o.owner&&o.owner.name===who).map(o=>o.kind).join(','),allObjs:g.IOBJ.map(o=>o.kind+(o.nid?'*':'')).join(','),pairs:g.PAIRS.filter(q=>q.owner&&q.owner.name===who).map(q=>''+(q.a?1:0)+(q.b?1:0)).join(','),smokes:g.smokes.length,vis:f?f.model.g.visible:null,shield:f?!!f.shieldItem:null,inv:f?f.invis:null}},who);
 const useAndDo=async(p,id)=>{
   // olha para a frente e um pouco para baixo
   await p.evaluate(()=>{const g=window.__game;g.me.pitch=-.35});
   if(id==='fios'){await p.evaluate(()=>{const me=window.__game.me;me.inv[0]='fios'});const ok=await L.wireTry(p);return {use:'fios',tries:ok}}
   const r=await p.evaluate(id=>{const g=window.__game;g.useItem(g.me,0);return {use:g.me.use?g.me.use.id+(g.me.use.place?'(place)':''):'',tab:!!g.TAB}},id);
   if(PLACE.includes(id)){await p.waitForTimeout(500);// tenta vários lugares até ficar verde
     for(let k=0;k<16;k++){const ok=await p.evaluate(k=>{const g=window.__game,u=g.me.use;if(!u||!u.place)return 'x';if(u.ok)return 'ok';g.me.yaw+=Math.PI/8;return 'no'},k);if(ok!=='no')break;await p.waitForTimeout(250)}
     await p.evaluate(()=>window.__fire(true));await p.waitForTimeout(400);await p.evaluate(()=>window.__fire(false));await p.waitForTimeout(200)}
   if(GUN.includes(id)){const W=await L.wallDirs(p);if(id==='ancora')W.sort((a,b)=>a[3]-b[3]);
     // como um jogador: atira; se não abriu (mensagem na tela), mira em outra parede
     const need=id==='portal'?2:1;let done=0;for(let k=0;k<W.length&&done<need;k++){const d=W[(k*7)%W.length];const before=await p.evaluate(()=>{const g=window.__game,q=g.PAIRS.find(q=>q.owner===g.me);return (q?(q.a?1:0)+(q.b?1:0):0)+':'+(g.me.use?g.me.use.shots:'x')});
       await L.itemShootAt(p,d);await p.waitForTimeout(350);const after=await p.evaluate(()=>{const g=window.__game,q=g.PAIRS.find(q=>q.owner===g.me);return (q?(q.a?1:0)+(q.b?1:0):0)+':'+(g.me.use?g.me.use.shots:'x')});
       if(after!==before)done++;else r.miss=(r.miss||[]).concat(await p.textContent('#sub'))}}
   if(TAB.includes(id)){await p.evaluate(()=>{const g=window.__game;if(!g.TAB)return;const c=document.querySelector('#tabOv canvas');const r=c.getBoundingClientRect();
       // marca um lugar claro perto do centro
       const ctx=c.getContext('2d');let best=null;for(let k=0;k<400&&!best;k++){const x=200+Math.round(Math.cos(k)*(30+k/4)),y=200+Math.round(Math.sin(k)*(30+k/4));const d=ctx.getImageData(x,y,1,1).data;if(d[0]>100)best=[x,y]}
       best=best||[230,200];c.onclick({clientX:r.left+best[0]/400*r.width,clientY:r.top+best[1]/400*r.height});g.tabConfirm()});await p.waitForTimeout(300)}
   if(id==='drone'){await p.waitForTimeout(300)}
   return r};
 for(const id of (ONLY.length?ONLY:ITEMS)){
  for(const [P,O] of [[B,A],[A,B]]){
   console.log('== '+id+' usado por '+P.nm);
   await prep(P,id);await P.waitForTimeout(300);
   const r=await useAndDo(P,id);await P.waitForTimeout(900);
   const me=await L.st(P),ov=await remoteView(O,P.nm);
   console.log('  uso:',J(r),'| eu:',me.use||'-',me.cd,'btn',me.btn,'| outro vê:',J(ov));
   if(me.btn.split('|')[0]==='-')bad(id+' '+P.nm+': botão sumiu depois de usar');
   // o efeito aparece no outro aparelho?
   if(PLACE.includes(id)&&!ov.objs.includes(id==='barreira'?'barreira':id))bad(id+' '+P.nm+': o outro não vê o objeto ('+ov.allObjs+')');
   if(id==='fios'&&!ov.objs.includes('fio'))bad(id+' '+P.nm+': o outro não vê o fio');
   if(id==='portal'&&ov.pairs!=='11')bad(id+' '+P.nm+': o outro não vê os 2 portais ('+ov.pairs+')');
   if(id==='pulseira'&&ov.vis!==false)bad(id+' '+P.nm+': continua visível para o outro');
   if(id==='escudo'&&!ov.shield)bad(id+' '+P.nm+': o outro não vê o escudo');
   // morre no meio do uso (usa de novo para ficar "em uso" quando dá)
   await prep(P,id);await P.evaluate(()=>{const g=window.__game;g.me.pitch=-.35;g.useItem(g.me,0)});await P.waitForTimeout(250);
   if(id==='portal'){const W=await L.wallDirs(P);if(W.length)await L.itemShootAt(P,W[0])}   // morre com 1 portal aberto
   const mid=await L.st(P);await P.evaluate(()=>{const g=window.__game;g.me.protect=0});await L.kill(P);await P.waitForTimeout(700);
   const dead=await L.st(P);const ok=await L.respawnNow(P);await P.waitForTimeout(1200);
   const back=await P.evaluate(()=>{const g=window.__game,me=g.me;return {alive:me.alive,use:me.use?me.use.id:'',bg:me.bg?me.bg.id:'',placing:document.body.classList.contains('placing'),drone:document.body.classList.contains('droneon'),tab:!!document.getElementById('tabOv'),shield:!!me.shieldItem,invis:me.invis||0,ghost:g.fighters.length,inv:me.inv.join(','),cd:JSON.stringify(me.icd),pairsMine:g.PAIRS.filter(q=>q.owner===me).map(q=>''+(q.a?1:0)+(q.b?1:0)).join(',')}});
   const st2=await L.st(P);
   console.log('  meio:',mid.use||'-','| morto:',dead.alive,dead.btn,'| renasceu:',ok,J(back),'btn',st2.btn);
   if(!back.alive)bad(id+' '+P.nm+': não renasceu');
   if(st2.btn.split('|').some(x=>x==='-'))bad(id+' '+P.nm+': botões sumiram depois de renascer ('+st2.btn+')');
   if(back.use)bad(id+' '+P.nm+': item ainda em uso depois de renascer ('+back.use+')');
   if(back.placing||back.drone||back.tab)bad(id+' '+P.nm+': tela de colocar/drone/tablet ficou presa');
   if(back.shield||back.invis>0)bad(id+' '+P.nm+': escudo/invisível ficou depois de morrer');
   if(id==='portal'&&back.pairsMine==='10')bad(id+' '+P.nm+': meio portal ficou aberto');
   // recarga continua e depois dá para usar de novo
   const c1=await P.evaluate(id=>JSON.stringify(window.__game.me.icd[id]),id);await P.waitForTimeout(1500);const c2=await P.evaluate(id=>JSON.stringify(window.__game.me.icd[id]),id);
   const c1v=JSON.parse(c1||'[0]')[0],c2v=JSON.parse(c2||'[0]')[0];if(c1v>0&&!(c2v<c1v))bad(id+' '+P.nm+': recarga parada ('+c1+' -> '+c2+')');
   await prep(P,id);const again=await useAndDo(P,id);await P.waitForTimeout(500);const st3=await L.st(P);
   const worked=again.use||again.tab||st3.cd.includes('-1')||/[1-9]/.test(JSON.parse(st3.cd)[id]+'');
   console.log('  de novo:',J(again),st3.cd);if(!worked)bad(id+' '+P.nm+': não funcionou de novo depois de renascer');
   // limpa: termina o uso e espera os objetos
   await P.evaluate(()=>{const g=window.__game,me=g.me;if(me.use&&me.use.place){}if(g.DRN.on){}});
  }
 }
 await A.screenshot({path:'fim_A.jpg',quality:70});await B.screenshot({path:'fim_B.jpg',quality:70});
 console.log('ERROS A',J(A.errs),'B',J(B.errs));console.log('FALHAS',fails.length,J(fails));
 await b.close()})().catch(e=>{console.log('SCRIPT',e);process.exit(1)});

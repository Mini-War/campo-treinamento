// pular, refazer, prêmio e presente só uma vez
const {chromium,devices}=require('playwright');const L=require('./lib.js');const W=L.W;const OUT=process.argv[2]||'.';
const ok=(c,t)=>console.log((c?'OK   ':'FALHA')+' '+t);
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const ctx=await b.newContext({viewport:{width:1280,height:720}});const p=await ctx.newPage();const errs=L.errs(p);
 await p.route('**/fonts.googleapis.com/**',r=>r.abort());await p.goto('http://localhost:8150/?tut=1');await W(3000);
 const own=()=>p.evaluate(()=>{const o=__mw.P.own;return ['gsk','wing','hat','sword','fin','anun'].reduce((n,t)=>n+o[t].length,0)});
 const n0=await own();ok(await p.evaluate(()=>!!document.querySelector('#bvOv.show')),'1ª vez: questionário aparece');
 await p.screenshot({path:OUT+'/q1.png'});
 for(const v of ['rush','r','neon','anun']){await p.click('#bvOv .opt[data-v="'+v+'"]');await W(300);if(v==='r')await p.screenshot({path:OUT+'/q3.png'})}
 await W(700);await p.screenshot({path:OUT+'/rev_meio.png'});await W(4000);await p.screenshot({path:OUT+'/rev_fim.png'});
 const n1=await own();const it=await p.evaluate(()=>__mw.S.bv.itens);ok(n1-n0===4,'ganhou 4 itens ('+JSON.stringify(it)+')');
 ok(JSON.stringify(it.map(x=>x[2]))==='["comum","rara","epica","lendaria"]','1 de cada raridade, sem Ápice');
 await p.click('#bvOv .go');await W(600);ok(await p.evaluate(()=>!!document.querySelector('#tutCard.show #tutGo')),'convite do tutorial aparece');
 await p.click('#tutNo');await W(1200);ok(await p.evaluate(()=>!!document.querySelector('#tutCard.show')&&/☰/.test(document.querySelector('#tutCard').textContent)),'pular: guia aponta o ☰ (onde refazer)');
 await p.screenshot({path:OUT+'/pular_menu.png'});await p.click('#tutNext');await W(400);
 ok(await p.evaluate(()=>__mw.S.tut.skip===1&&!MWTut.on),'pular guardado (S.tut.skip)');
 // recarregar: nada aparece de novo e o presente não repete
 await p.reload();await W(4500);ok(await p.evaluate(()=>!document.querySelector('#bvOv.show')&&!document.querySelector('#tutCard.show')),'recarregou: nem questionário nem convite');
 ok(await p.evaluate(()=>MWTut.openQuiz()===false),'questionário não abre de novo (openQuiz = false)');ok(await own()===n1,'itens continuam '+n1+' (sem repetir)');
 // refazer pelo ☰
 await p.click('#mHub');await W(400);await p.screenshot({path:OUT+'/menu_hub_tutorial.png'});await p.click('#mTut');await W(3500);
 ok(await p.evaluate(()=>MWTut.on&&MWTut.step==='olhar'&&__game.mode==='local'),'☰ → Tutorial: começou do início');
 // pular no meio (botão Pular tutorial)
 await p.evaluate(()=>document.querySelector('#tutBox .tskip').click());await W(500);await p.screenshot({path:OUT+'/pular_confirma.png'});
 await p.evaluate(()=>document.getElementById('tutSkipYes').click());await W(2500);
 ok(await p.evaluate(()=>!MWTut.on&&__game.mode==null&&!document.body.classList.contains('tut')),'pular no meio: voltou ao menu');
 await p.evaluate(()=>{const c=document.getElementById('tutNext');if(c)c.click()});await W(300);
 // refazer por Configurações e terminar: prêmio uma vez só
 const g0=await p.evaluate(()=>__mw.P.gold);
 await p.click('#mCfg');await W(500);ok(await p.evaluate(()=>!!document.getElementById('cfgTut')),'Configurações tem "Refazer tutorial"');await p.click('#cfgTut');await W(3500);
 ok(await p.evaluate(()=>MWTut.on),'Configurações → Refazer tutorial: começou');
 const fim=async()=>{await p.evaluate(()=>MWTut._go(15));await W(2500);for(let i=0;i<60&&!await p.$('#tutEnd');i++){await p.evaluate(()=>{for(const f of __game.fighters.filter(f=>f.tut&&f.alive)){f.protect=0;__game.applyDamage(f,300,__game.me,false,'rifle')}});await W(400)}console.log('   luta:',await p.evaluate(()=>JSON.stringify([MWTut.step,MWTut.st&&MWTut.st.kills,__game.fighters.filter(f=>f.tut).map(f=>[f.alive,f.hp,f.protect])])))};
 await fim();const g1=await p.evaluate(()=>__mw.P.gold);ok(g1>=g0+500,'prêmio na 1ª vez que termina (ouro '+g0+' → '+g1+')');
 await p.click('#tutEnd');await W(2000);await p.evaluate(()=>{const c=document.querySelector('#tutCard .acts .btn.g');if(c)c.click()});await W(300);
 await p.click('#mHub');await W(300);await p.click('#mTut');await W(3500);await fim();
 const g2=await p.evaluate(()=>__mw.P.gold);ok(g2===g1&&/já ganhou/.test(await p.evaluate(()=>document.getElementById('tutCard').textContent)),'terminar de novo: sem prêmio repetido (ouro '+g2+')');
 await p.click('#tutEnd');await W(1500);
 console.log('ERR',errs.slice(0,6));await b.close()})();

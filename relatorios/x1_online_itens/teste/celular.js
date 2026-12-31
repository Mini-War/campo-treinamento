// Celular (915x412, toque) online: morre colocando a barreira e com a arma de portais na mão; confere se os botões da tela voltam
const L=require('./lib');const J=JSON.stringify;const OUT=process.env.OUT||'.';const TAG=process.env.TAG||'depois';const fails=[];const bad=m=>{fails.push(m);console.log('  FALHA:',m)};
(async()=>{const b=await L.browser();const A=await L.page(b,'Anfitriao',{mobile:true}),B=await L.page(b,'Amigo',{mobile:true});
 await L.online(A,B,'x1','nacar1');
 const vis=p=>p.evaluate(()=>{const L=[...document.querySelectorAll('.ctl')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&getComputedStyle(e).display!=='none'&&!e.hidden}).map(e=>e.dataset.id);return {n:L.length,ids:L.join(','),placing:document.body.classList.contains('placing'),hot:!!document.querySelector('#hot')&&getComputedStyle(document.querySelector('#hot')).display}});
 const v0=await vis(B);console.log('antes',J(v0));await B.screenshot({path:OUT+'/cel_'+TAG+'_0_antes.jpg',quality:70});
 for(const [id,step] of [['barreira','colocando a barreira'],['portal','com a arma de portais']]){
  await B.evaluate(id=>{const g=window.__game,me=g.me;me.inv=[id,'sapatos','supersalto'];me.icd={};me._busy=[];me.use=null;me.protect=0;window.__setPrep(0);me.pitch=-.35;g.useItem(me,0)},id);await B.waitForTimeout(600);
  if(id==='portal'){const W=await L.wallDirs(B);if(W.length)await L.itemShootAt(B,W[0])}
  const v1=await vis(B);console.log(step,J(v1));if(id==='barreira')await B.screenshot({path:OUT+'/cel_'+TAG+'_1_colocando.jpg',quality:70});
  await L.kill(B);await B.waitForTimeout(800);await L.respawnNow(B);await B.waitForTimeout(1500);
  const v2=await vis(B);console.log('renasceu depois de morrer '+step,J(v2));await B.screenshot({path:OUT+'/cel_'+TAG+'_2_renasceu_'+id+'.jpg',quality:70});
  const miss=v0.ids.split(',').filter(x=>!v2.ids.split(',').includes(x));if(miss.length||v2.placing)bad('morreu '+step+': sumiram os botões '+miss.join(',')+(v2.placing?' (tela de colocar presa)':''))}
 console.log('ERROS A',J(A.errs),'B',J(B.errs));console.log('FALHAS',fails.length,J(fails));await b.close()})().catch(e=>{console.log('SCRIPT',e);process.exit(1)});

// Online com 2 navegadores: anfitrião (A) mata o amigo (B) 2 vezes seguidas; os dois precisam ver o mesmo abate, a mesma finalização (id vem com o abate)
process.env.PORT=process.env.PORT||8114;process.env.PEER=process.env.PEER||'127.0.0.1:9000';
const L=require('./lib_online');const J=JSON.stringify;const O=__dirname+'/../fotos/';const fails=[];const bad=m=>{fails.push(m);console.log('  FALHA:',m)};
(async()=>{const b=await L.browser();const A=await L.page(b,'Anfitriao'),B=await L.page(b,'Amigo',{mobile:true});
 await A.evaluate(()=>{window.__game.S.fin='portal';window.__game.S.kbs='apice'});await B.evaluate(()=>{window.__game.S.fin='arvore'});
 await L.online(A,B,process.argv[2]||'x1',process.argv[3]||'nacar1');
 await A.waitForTimeout(2500);
 const seen=await B.evaluate(()=>{const g=window.__game;return g.fighters.filter(f=>f!==g.me).map(f=>f.name+':'+f.kind+':'+f.fin).join(' ')});console.log('B vê',seen);
 const seenA=await A.evaluate(()=>{const g=window.__game;return g.fighters.filter(f=>f!==g.me).map(f=>f.name+':'+f.kind+':'+f.fin).join(' ')});console.log('A vê',seenA);
 if(!/portal/.test(seen))bad('amigo não recebeu a finalização equipada do anfitrião');
 await A.evaluate(()=>{window.__game.G.limit=2});
 // B morre pelo tiro de A (no cliente de B, como num jogo de verdade), 2 vezes
 const die=()=>B.evaluate(()=>{const g=window.__game,a=g.fighters.find(f=>f.kind==='remote');g.me.protect=0;g.applyDamage(g.me,999,a,true,'rifle');return !!a});
 await die();await B.waitForTimeout(1500);
 const s1=[await A.evaluate(()=>window.EfAbate.state),await B.evaluate(()=>window.EfAbate.state)];console.log('depois do 1º abate A',J(s1[0]),'\n B',J(s1[1]));
 if(s1[0].cnt!==1)bad('contador do anfitrião não foi a 1');
 await L.respawnNow(B);await B.waitForTimeout(800);
 await B.evaluate(()=>{const g=window.__game;g.me.protect=0});await die();
 let fa=null,fb=null;for(let i=0;i<20;i++){await A.waitForTimeout(400);fa=(await A.evaluate(()=>window.EfAbate.state)).fin;fb=(await B.evaluate(()=>window.EfAbate.state)).fin;if(fa&&fb)break}
 console.log('finalização A',J(fa),'\n finalização B',J(fb));
 await A.screenshot({path:O+'online_A.jpg',quality:75});await B.screenshot({path:O+'online_B.jpg',quality:75});
 if(!fa||!fb)bad('finalização não apareceu nos dois');else if(fa.id!=='portal'||fb.id!=='portal')bad('finalização diferente: '+(fa&&fa.id)+' / '+(fb&&fb.id));
 const endA=await A.evaluate(()=>document.getElementById('end').classList.contains('show')),endB=await B.evaluate(()=>document.getElementById('end').classList.contains('show'));console.log('tela final durante a finalização',endA,endB);
 if(endA||endB)bad('tela final apareceu antes da finalização terminar');
 for(let i=0;i<30;i++){await A.waitForTimeout(700);const a=await A.evaluate(()=>document.getElementById('end').classList.contains('show')),bb=await B.evaluate(()=>document.getElementById('end').classList.contains('show'));if(a&&bb)break}
 const e2=[await A.evaluate(()=>document.getElementById('end').classList.contains('show')),await B.evaluate(()=>document.getElementById('end').classList.contains('show'))];console.log('tela final depois',J(e2));if(!e2[0]||!e2[1])bad('tela final não apareceu depois');
 await A.screenshot({path:O+'online_A_fim.jpg',quality:70});
 console.log('ERROS A',J(A.errs),'B',J(B.errs));if(A.errs.length||B.errs.length)bad('erros no console');
 console.log(fails.length?'RESULTADO: '+fails.length+' falha(s)':'RESULTADO: tudo certo');await b.close()})();

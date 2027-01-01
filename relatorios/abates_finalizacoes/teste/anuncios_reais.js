// anúncios reais: abates em sequência rápida
const {open,start,st}=require('./lib');const K=process.argv[2]||'pc',MODE=process.argv[3]||'tdm',MAP=process.argv[4]||'praia';const O=__dirname+'/../fotos/';require('fs').mkdirSync(O,{recursive:true});
const kq=(p,head)=>p.evaluate(head=>{const g=window.__game,me=g.me;for(const f of g.fighters){if(f===me||!f.alive)continue;if(g.teamMode&&0)continue;if(['tdm','bomba','mmb','rei'].includes(g.G.mode)&&f.team===me.team)continue;g.killFighter(f,me,head,'rifle');return f.name}
  const f=g.fighters.find(f=>f!==me&&(f.team!==me.team||g.G.mode==='ffa6'||g.G.mode==='dm'));if(f){f.alive=true;f.hp=100;g.killFighter(f,me,head,'rifle');return f.name+'*'}return ''},head);
(async()=>{const p=await open(K);await start(p,MODE,MAP);
 const shots=[[2,'double'],[3,'triple'],[4,'quadra'],[5,'lendario']];let n=0;
 for(const [want,nm] of shots){while(n<want){await kq(p,n%2===1);n++;await p.waitForTimeout(120)}await p.waitForTimeout(380);await p.screenshot({path:O+K+'_'+MODE+'_'+nm+'.jpg',quality:80});console.log(nm,JSON.stringify((await st(p)).ea));
   // volta o tempo do último abate para não estourar os 4 s com a foto lenta
   await p.evaluate(()=>{})}
 console.log('ERR',p.errs.slice(0,5));await p.b.close()})();

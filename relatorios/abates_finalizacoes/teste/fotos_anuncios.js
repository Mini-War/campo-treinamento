// fotos: contador + cada anúncio (com estilos de raridade), PC ou celular
const {open,start,st}=require('./lib');const K=process.argv[2]||'pc';const O=__dirname+'/../fotos/';
const kq=p=>p.evaluate(()=>{const g=window.__game,me=g.me;for(const f of g.fighters){if(f===me||!f.alive||f.team===me.team)continue;g.killFighter(f,me,false,'rifle');return f.name}return ''});
(async()=>{const p=await open(K);await start(p,'tdm','praia');await p.evaluate(()=>{window.__setPrep(0);window.__game.step(4,1/20)});
 await kq(p);await p.waitForTimeout(150);await kq(p);await p.waitForTimeout(150);await kq(p);await p.waitForTimeout(700);
 await p.screenshot({path:O+K+'_contador.jpg',quality:80});console.log(JSON.stringify((await st(p)).ea));
 const L=[['2','padrao'],['3','raro'],['4','epico'],['ace','lendario'],['lend','apice']];
 for(const [t,s] of L){await p.evaluate(([t,s])=>window.EfAbate.banner(isNaN(+t)?t:+t,s),[t,s]);await p.waitForTimeout(420);await p.screenshot({path:O+K+'_anuncio_'+t+'_'+s+'.jpg',quality:80})}
 console.log('ERR',p.errs.slice(0,5));await p.b.close()})();

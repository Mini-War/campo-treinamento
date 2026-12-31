// duelo 1 contra 1 (Todos contra todos, 2 bots): bot de referência (médio) contra o nível testado. Mede abates, acerto e tempo até o abate
const {chromium}=require('playwright');const [MAP,SECS]=[process.argv[2]||'predio',+(process.argv[3]||240)];const LV=(process.argv[4]||'ufacil,facil,medio,dificil,impossivel').split(',');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const out=[];
 for(const L of LV){const p=await (await b.newContext({viewport:{width:480,height:270}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.route('**/fonts.googleapis.com/**',r=>r.abort());await p.goto('http://localhost:8102/');await p.waitForTimeout(1200);
  await p.evaluate(([MP])=>{const g=window.__game;g.S.home='outros';g.startMatch('local',Object.assign({},g.S.cfg,{mode:'dm',map:MP,diff:'medio',bots:2,fill:1,limit:0,time:0}))},[MAP]);await p.waitForTimeout(5000);
  await p.evaluate((L)=>{document.getElementById('load').classList.remove('show');const g=window.__game;g.me.protect=1e9;g.me.alive=false;g.me.pos.set(0,-80,0);const bs=g.fighters.filter(f=>f.bot);bs[0].bot.dl='medio';bs[0].name='REF';bs[1].bot.dl=L;bs[1].name='TESTE';
    window.__ttk=[];for(const f of bs){f._lastSpawn=0}},L);
  for(let i=0;i<SECS/5;i++)await p.evaluate(()=>{const g=window.__game;g.me.alive=false;g.step(150,1/30)});
  const r=await p.evaluate(()=>{const g=window.__game,bs=g.fighters.filter(f=>f.bot);return bs.map(f=>({n:f.name,k:f.kills,d:f.deaths,tiros:f.bot.shots||0,acertos:f.bot.hitShots||0,dano:Math.round(f.bot.dmg||0)}))});
  const T=r.find(q=>q.n==='TESTE'),R=r.find(q=>q.n==='REF');out.push({nivel:L,abates:T.k,mortes:T.d,acerto:T.tiros?+(T.acertos/T.tiros*100).toFixed(1):0,dano_por_s:+(T.dano/SECS).toFixed(1),ref_acerto:R.tiros?+(R.acertos/R.tiros*100).toFixed(1):0,err:errs.slice(0,2)});
  console.log(JSON.stringify(out[out.length-1]));await p.close()}
 require('fs').writeFileSync(__dirname+'/duel_'+MAP+'.json',JSON.stringify(out,null,1));await b.close()})();

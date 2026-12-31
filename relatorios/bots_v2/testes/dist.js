// distância do arremesso: toque, médio, segurado até o fim, e com Lançador; também a versão antiga (porta 8103)
const {chromium}=require('playwright');const PORT=process.argv[2]||8102,MAPS=(process.argv[3]||'praia,vespera,nacar,kepler').split(',');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const out={};
 for(const MAP of MAPS){const p=await (await b.newContext({viewport:{width:480,height:270}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.route('**/fonts.googleapis.com/**',r=>r.abort());await p.goto('http://localhost:'+PORT+'/');await p.waitForTimeout(1200);
  await p.evaluate(([MP])=>{const g=window.__game;g.S.home='outros';g.startMatch('local',Object.assign({},g.S.cfg,{mode:'tdm',map:MP,size:1,fill:0,gren:true}))},[MAP]);await p.waitForTimeout(5000);
  const r=await p.evaluate(async()=>{document.getElementById('load').classList.remove('show');const g=window.__game,T=window.THREE,m=g.me;if(window.__setPrep)window.__setPrep(0);
    const res={};for(const [nm,pw,lau] of [['toque',0,false],['meio',.5,false],['cheio',1,false],['cheio+lançador',1,true],['padrão antigo',null,false]]){
      let best=0;for(let a=0;a<8;a++){m.protect=1e9;m.alive=true;m.nades={gren:5};m.thr='gren';m.launcher=lau;const yaw=a/8*6.283,pit=.45,d=new T.Vector3(-Math.sin(yaw)*Math.cos(pit),Math.sin(pit),-Math.cos(yaw)*Math.cos(pit));
        const n0=g.grenades.length;g.throwGrenade(m,d,pw);const q=g.grenades[g.grenades.length-1];if(!q||g.grenades.length===n0)continue;const x0=m.pos.x,z0=m.pos.z;let last=null;
        for(let i=0;i<200&&g.grenades.includes(q);i++){last=q.m.position.clone();g.step(1,1/60)}if(last)best=Math.max(best,Math.hypot(last.x-x0,last.z-z0))}
      res[nm]=+best.toFixed(1)}return res});
  out[MAP]=r;console.log(PORT,MAP,JSON.stringify(r),errs.slice(0,2));await p.close()}
 await b.close()})();

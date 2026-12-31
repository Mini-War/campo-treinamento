const {chromium}=require('playwright');const MAP=process.argv[2]||'nacar';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await (await b.newContext({viewport:{width:480,height:270}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
 await p.route('**/fonts.googleapis.com/**',r=>r.abort());await p.goto('http://localhost:8102/');await p.waitForTimeout(1200);
 await p.evaluate(([MP])=>{const g=window.__game;g.S.home='bomba';g.startMatch('local',Object.assign({},g.S.cfg,{mode:'bomba',map:MP,diff:'impossivel',size:5,bots:5,fill:1}))},[MAP]);await p.waitForTimeout(6000);
 await p.evaluate(()=>{document.getElementById('load').classList.remove('show');const c=document.getElementById('clsGo');if(c&&c.offsetParent)c.click();const g=window.__game;g.me.protect=1e9;g.me.alive=false;g.me.pos.set(0,-80,0);if(window.__setPrep)window.__setPrep(0)});
 await p.evaluate(()=>{const g=window.__game;for(const f of g.fighters)if(f.bot){f.money=9000;f.nadesKeep={flash:1,smoke:1};f.alive=false}});
 for(let i=0;i<40;i++){await p.evaluate(()=>window.__game.step(30,1/30));if(await p.evaluate(()=>window.__game.ZR.n>1))break}
 const inv=await p.evaluate(()=>{const g=window.__game;return g.fighters.filter(f=>f.bot&&f.team===(g.ZR.atk||0)).map(f=>f.name+':'+(f.inv||[]).join('/')+':'+JSON.stringify(f.nades))});console.log('itens do ataque',inv);
 // garante um raio-X para o teste e refaz o plano
 await p.evaluate(()=>{const g=window.__game;const a=g.fighters.filter(f=>f.bot&&f.alive&&f.team===(g.ZR.atk||0));if(a[1]){a[1].inv=['raiox'];}g.PLAN.n=-1});
 for(let i=0;i<70;i++){await p.evaluate(()=>window.__game.step(30,1/30));const s=await p.evaluate(()=>window.__game.BSTAT.raiox_entrada||0);if(s)break}
 const r=await p.evaluate(()=>{const g=window.__game;return {st:g.BSTAT,log:g.BOTLOG.filter(l=>/PLANO|EXEC|raio|flash|item do time/.test(l[2])).map(l=>l.slice(0,3).join(' | ')),obj:g.IOBJ.map(o=>o.kind)}});
 console.log(JSON.stringify(r.st));for(const l of r.log)console.log(' ',l);console.log('objetos',r.obj,'ERR',errs.slice(0,3));await b.close()})();

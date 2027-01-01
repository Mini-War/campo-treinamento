// modo todos contra todos (dm): ninguém é aliado -> nomes só na mira; morrer e assistir (espectador) sem erros
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 const p=await (await b.newContext({viewport:{width:800,height:450}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
 await p.route('**/fonts.googleapis.com/**',r=>r.abort());await p.goto('http://localhost:8117/');await p.waitForTimeout(800);
 await p.evaluate(()=>{window.__game.S.home='outros';window.__game.S.quality='eco'});await p.click('#mPlay');await p.click('#mBots');await p.evaluate(()=>{document.querySelector('#oMode [data-v="dm"]').click()});await p.click('#setupGo');await p.waitForTimeout(1500);
 if(await p.isVisible('#loadGo'))await p.click('#loadGo');await p.waitForTimeout(6000);
 const st=()=>p.evaluate(()=>{const g=window.__game;return g.fighters.filter(f=>f!==g.me&&f.label).map(f=>f.name+':'+(f.label.visible?'SIM':'nao')).join(' ')});
 console.log('dm vivo:',await st());
 await p.evaluate(()=>{const g=window.__game;g.applyDamage(g.me,999,null,false,'rifle')});await p.waitForTimeout(5000);
 console.log('dm morto/assistindo:',await st(),'spec?',await p.evaluate(()=>document.body.classList.contains('spec')));
 await p.evaluate(()=>{const g=window.__game;const b=g.fighters.find(f=>f.kind==='bot');for(let i=0;i<5;i++)SOCIAL.emote&&0;});
 console.log('ERR',errs);await b.close()})();

// fotos com a câmera parada na mesma posição: POS=x,y,z node fixshot2.js PORTA mapa etiqueta
const {chromium}=require('playwright');const [PORT,MAP,TAG]=[process.argv[2],process.argv[3],process.argv[4]];
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await (await b.newContext({viewport:{width:640,height:360}})).newPage();
 await p.addInitScript(()=>{try{const k='campoTreino.v1';const o=JSON.parse(localStorage.getItem(k)||'{}');o.quality='alta';o.qv2=1;localStorage.setItem(k,JSON.stringify(o))}catch(e){}});
 await p.route('**/fonts.googleapis.com/**',r=>r.abort());await p.route('**/*pages.dev/**',r=>r.abort());await p.addInitScript(s=>{if(s)window.__POS=s.split(',').map(Number)},process.env.POS||'');await p.goto('http://localhost:'+PORT+'/');await p.waitForTimeout(2500);
 await p.evaluate(MP=>{const g=window.__game;g.S.home='bomba';g.startMatch('local',Object.assign({},g.S.cfg,{mode:'bomba',map:MP,diff:'impossivel',size:1,bots:0,fill:0}))},MAP);await p.waitForTimeout(3000);
 await p.evaluate(()=>{const l=document.getElementById('load');if(l)l.classList.remove('show');const c=document.getElementById('clsGo');if(c&&c.offsetParent)c.click();window.__game.me.protect=1e9;window.__setPrep(0);document.body.classList.add('nohud')});await p.waitForTimeout(7000);
 const P0=await p.evaluate(()=>{const m=window.__game.me;return [m.pos.x,m.pos.y,m.pos.z]});
 for(let k=0;k<4;k++){await p.evaluate(k=>{const g=window.__game;window.__freeze=true;const P=window.__POS||{kepler:[0,1.5,47],vespera:[0.2,0,41.2]}[g.mapName];g.me.pos.set(P[0],P[1],P[2]);g.me.yaw=k*Math.PI/2;g.me.pitch=-.05},k);await p.waitForTimeout(1500);await p.screenshot({path:`fx_${TAG}_${MAP}_${k}.png`})}
 console.log(MAP,TAG,P0.map(v=>v.toFixed(1)));await b.close()})();

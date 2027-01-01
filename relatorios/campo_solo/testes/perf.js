const {chromium}=require('playwright');const PORT=process.argv[2];
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await (await b.newContext({viewport:{width:960,height:540}})).newPage();
 await p.route('**/fonts.googleapis.com/**',r=>r.abort());await p.goto('http://localhost:'+PORT+'/');await p.waitForTimeout(1200);
 await p.click('#mPlay');await p.click('#pbCampo');await p.waitForTimeout(2500);await p.click('#loadGo');await p.waitForTimeout(3000);
 const meas=()=>p.evaluate(()=>new Promise(r=>{const ts=[];let l=performance.now();const f=t=>{ts.push(t-l);l=t;if(ts.length<120)requestAnimationFrame(f);else{ts.sort((a,b)=>a-b);r({med:+ts[60].toFixed(1),avg:+(ts.reduce((a,b)=>a+b)/ts.length).toFixed(1)})}};requestAnimationFrame(f)}));
 const out={spawn:await meas(),spawn2:await meas(),meshes:await p.evaluate(()=>{let n=0,t=0;window.__game.scene.traverseVisible(o=>{if(o.isMesh){n++;const g=o.geometry;t+=g.index?g.index.count/3:(g.attributes.position?g.attributes.position.count/3:0)}});return [n,Math.round(t)]})};
 if(await p.evaluate(()=>!!window.__game.rngGo)){await p.evaluate(()=>{const g=window.__game;g.rngGo();const R=g.rngS();R.mode='tempo';R.c.tempo.max=5;R.c.tempo.move=2;g.rngStart()});await p.waitForTimeout(6000);out.range=await meas()}
 console.log(PORT,JSON.stringify(out));await b.close()})();

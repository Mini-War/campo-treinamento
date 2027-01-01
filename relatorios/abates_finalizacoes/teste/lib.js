const {chromium}=require('playwright');
const PORT=process.env.PORT||8114;
async function open(kind){const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
  const opt=kind==='cel'?{viewport:{width:740,height:360},hasTouch:true,isMobile:true}:kind==='celp'?{viewport:{width:390,height:844},hasTouch:true,isMobile:true}:kind==='tab'?{viewport:{width:900,height:500},hasTouch:true,isMobile:true}:{viewport:{width:1280,height:720}};
  const ctx=await b.newContext(opt);if(kind!=='pc')await ctx.addInitScript(()=>{const mm=window.matchMedia.bind(window);const F=(m,q)=>({matches:m,media:q,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}});window.matchMedia=q=>/pointer:\s*coarse/.test(q)?F(true,q):/pointer:\s*fine/.test(q)?F(false,q):mm(q)});const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
  p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|net::ERR|favicon|fonts/.test(m.text()))p.errs.push('C:'+m.text().slice(0,200))});
  await p.route('**/fonts.googleapis.com/**',r=>r.abort());p.setDefaultTimeout(120000);await p.goto(`http://localhost:${PORT}/`);await p.waitForTimeout(1500);if(process.env.ECO)await p.evaluate(()=>{window.__game.S.quality='eco';dispatchEvent(new Event('resize'))});p.b=b;p.kind=kind;return p}
async function start(p,MODE,MAP){const tap=s=>p.kind==='pc'?p.click(s):p.tap(s);
  await p.evaluate(()=>{window.__game.S.home='outros'});await tap('#mPlay');await tap('#mBots');await p.evaluate(v=>{const S=window.__game.S;S.home=(v==='bomba'||v==='mmb')?'bomba':'outros';document.querySelector('#oMode [data-v="'+v+'"]').click()},MODE);await tap(`#oMap [data-v=${MAP}]`);await tap('#setupGo');await p.waitForTimeout(1500);
  for(let i=0;i<20;i++){if(await p.isVisible('#loadGo').catch(()=>false)){await tap('#loadGo').catch(()=>{})}if(await p.evaluate(()=>window.__game.me.alive&&!document.querySelector('.ov.show')))break;await p.waitForTimeout(700)}
  await p.evaluate(()=>{window.__game.__setPrep&&0;window.__setPrep(0)});await p.waitForTimeout(600)}
const killN=(p,n,head)=>p.evaluate(([n,head])=>{const g=window.__game,me=g.me;let c=0;for(const f of g.fighters){if(c>=n)break;if(f===me||!f.alive)continue;if(g.G&&['tdm','bomba','mmb','rei'].includes(g.G.mode)&&f.team===me.team)continue;g.killFighter(f,me,head,'rifle');c++}return c},[n,head]);
const st=p=>p.evaluate(()=>({ea:window.EfAbate.state,me:[window.__game.me.team,window.__game.me.alive],f:window.__game.fighters.map(f=>f.name.slice(-4)+':'+f.team+(f.alive?'':'x')).join(' '),ZR:window.__game.ZR.phase+':'+window.__game.ZR.t.toFixed(1)}));
module.exports={open,start,killN,st};

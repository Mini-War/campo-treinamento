const {chromium}=require('playwright');
async function open(mode,map,opts={}){const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 const p=await (await b.newContext({viewport:opts.vp||{width:844,height:390}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
 await p.route('**/fonts.googleapis.com/**',r=>r.abort());await p.goto('http://localhost:'+(process.env.PORTA||8080)+'/');await p.waitForTimeout(800);
 await p.evaluate(()=>{window.__game.S.home='outros'});await p.click('#mPlay');await p.click('#mBots');
 await p.evaluate(v=>{const S=window.__game.S;S.home=(v==='bomba'||v==='mmb')?'bomba':'outros';document.querySelector('#oMode [data-v="'+v+'"]').click()},mode);await p.click(`#oMap [data-v=${map}]`);await p.click('#setupGo');await p.waitForTimeout(2500);
 if(await p.isVisible('#loadGo'))await p.click('#loadGo').catch(()=>{});await p.waitForTimeout(1500);return {b,p,errs}}
module.exports={open};

// 3 navegadores online (PeerJS local): A anfitrião, B e C. Chat Time/Todos isolado, emoji visto pelo outro.
const {chromium}=require('playwright');const PORT=8117,URL=`http://localhost:${PORT}/?peer=127.0.0.1:9117`;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--allow-loopback-in-peer-connection','--disable-renderer-backgrounding','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows']});
 const mk=async(name,mobile)=>{const ctx=await b.newContext(mobile?{viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:2}:{viewport:{width:900,height:500},deviceScaleFactor:name==='Ana'?2:1});
  if(mobile)await ctx.addInitScript(()=>{const mm=window.matchMedia.bind(window);const F=(m,q)=>({matches:m,media:q,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}});window.matchMedia=q=>/pointer:\s*coarse/.test(q)?F(true,q):/pointer:\s*fine/.test(q)?F(false,q):mm(q)});
  const p=await ctx.newPage();p.errs=[];p.nm=name;p.mobile=mobile;p.on('pageerror',e=>{p.errs.push(e.message);console.log(name,'ERR',e.message,(e.stack||'').split('\n')[1])});
  p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|net::ERR|favicon|fonts/.test(m.text())){p.errs.push(m.text());console.log(name,'CONSOLE',m.text().slice(0,200))}});
  await p.route('**/fonts.googleapis.com/**',r=>r.abort());await p.route('**/api/rooms**',r=>r.fulfill({contentType:'application/json',body:'{"rooms":[]}'}));
  await p.goto(URL);await p.waitForTimeout(1200);await p.evaluate(n=>{const g=window.__game;g.S.quality='eco';g.S.name=n;g.me.name=n;g.S.home='outros';dispatchEvent(new Event('resize'))},name);return p};
 const clk=(p,s)=>p.mobile?p.tap(s):p.click(s);
 const A=await mk('Ana',false),B=await mk('Beto',false),C=await mk('Caio',true);
 await clk(A,'#mPlay');await clk(A,'#mMP');await clk(A,'#mpHost');await A.waitForTimeout(500);
 await A.evaluate(()=>document.querySelector('#oMode [data-v="tdm"]').click());await clk(A,'#oMap [data-v=praia]').catch(()=>{});await A.selectOption('#oFill','0').catch(()=>{});
 await clk(A,'#setupGo');await A.waitForTimeout(2500);const code=await A.evaluate(()=>window.__game.NET.code);console.log('sala',code);
 for(const p of [B,C]){await clk(p,'#mPlay');await clk(p,'#mMP');await p.fill('#mpCode',code);await clk(p,'#mpJoin');for(let i=0;i<30;i++){await p.waitForTimeout(600);if(await p.evaluate(()=>!!document.querySelector('#lobby.show')||window.__game.mode==='mp'))break}}
 await A.waitForTimeout(1500);
 // times: Ana e Beto vermelho, Caio azul
 const team=p=>p.evaluate(()=>window.__game.me.team);
 console.log('times antes',await team(A),await team(B),await team(C));
 const want={Ana:0,Beto:0,Caio:1};
 for(const p of [A,B,C]){const t=await team(p);if(t!==want[p.nm]){await p.evaluate(t=>{const b=[...document.querySelectorAll('#lobTeams .lobcol button')].find(x=>x.textContent.includes(t?'Azul':'Vermelho'));if(b)b.click()},want[p.nm]);await p.waitForTimeout(800)}}
 await A.waitForTimeout(1500);console.log('times',await team(A),await team(B),await team(C));
 if(await A.isVisible('#lobGo'))await clk(A,'#lobGo');
 for(let i=0;i<50;i++){for(const p of [A,B,C])if(await p.isVisible('#loadGo').catch(()=>false)&&!(await p.isDisabled('#loadGo').catch(()=>true)))await clk(p,'#loadGo').catch(()=>{});
   await A.waitForTimeout(700);const ok=await Promise.all([A,B,C].map(p=>p.evaluate(()=>window.__game.me.alive&&window.__game.mode==='mp'&&!document.querySelector('#load.show'))));if(ok.every(x=>x))break}
 await sleep(2000);console.log('times jogo',await team(A),await team(B),await team(C));
 const logs=async()=>{for(const p of [A,B,C])console.log(' ',p.nm,'vê:',await p.evaluate(()=>[...document.querySelectorAll('#chatLog .cl')].map(e=>e.textContent+(e.querySelector('img.em')?'['+e.querySelector('img.em').alt+']':'')).join(' | ')))};
 // Ana manda no Time (só Beto pode ver) e em Todos; Caio manda no time dele
 await A.keyboard.press('Enter');await A.waitForTimeout(300);await A.keyboard.type('segredo do time vermelho');await A.waitForTimeout(300);
 await A.screenshot({path:__dirname+'/chat_pc.jpg',type:'jpeg',quality:85,timeout:90000});await A.keyboard.press('Enter');await A.waitForTimeout(700);
 await A.keyboard.press('Enter');await A.waitForTimeout(300);await A.keyboard.press('Tab');await A.keyboard.type('oi todo mundo, porra');await A.keyboard.press('Enter');await A.waitForTimeout(900);
 await clk(C,'#socChat');await C.waitForTimeout(500);await C.screenshot({path:__dirname+'/chat_cel.jpg',type:'jpeg',quality:85,timeout:90000});await clk(C,'#chatBox .qk button:nth-child(2)');await C.waitForTimeout(1200);
 await B.keyboard.press('KeyV');await B.waitForTimeout(300);await B.keyboard.press('Digit4');await B.waitForTimeout(1200);
 console.log('--- chat');await logs();
 // emoji: Caio fica na frente da Ana e manda um emoji; Ana vê o balão
 await A.evaluate(()=>{const me=window.__game.me;window.__pinA=setInterval(()=>{me.pitch=-.05},50)});
 const pa=await A.evaluate(()=>{const g=window.__game,me=g.me,c=g.camera,d=new THREE.Vector3();c.getWorldDirection(d);d.y=0;d.normalize();let k=7;for(;k>3;k-=.5){const q=c.position.clone().addScaledVector(d,k);if(!g.blockedAt(q.x,q.z,me.pos.y,.5)&&g.seeLos(c.position,new THREE.Vector3(q.x,me.pos.y+1.4,q.z)))break}const q=c.position.clone().addScaledVector(d,k);return [me.pos.x,me.pos.y,me.pos.z,me.yaw,q.x,q.z]});
 await C.evaluate(pa=>{const me=window.__game.me,dx=-Math.sin(pa[3]),dz=-Math.cos(pa[3]);clearInterval(window.__pinC);window.__pinC=setInterval(()=>{me.pos.set(pa[4],pa[1],pa[5]);me.vy=0;me.yaw=pa[3]+Math.PI},30)},pa);
 await A.evaluate(pa=>{const me=window.__game.me;setInterval(()=>{me.pos.set(pa[0],pa[1],pa[2]);me.yaw=pa[3]},30)},pa);
 await sleep(7000);
 await clk(C,'#socEmo');await C.waitForTimeout(500);await C.screenshot({path:__dirname+'/roda_cel.jpg',type:'jpeg',quality:85,timeout:90000});await clk(C,'#emoWheel .sl[data-i="1"]');
 await A.waitForTimeout(700);await A.screenshot({path:__dirname+'/emoji_visto_pelo_outro.jpg',type:'jpeg',quality:85,timeout:90000});
 console.log('Ana vê balão do Caio:',await A.evaluate(()=>{const g=window.__game;return g.scene.children.filter(o=>o.isSprite&&o.visible&&o.renderOrder===6).length}));
 console.log('Ana vê nome do Caio (inimigo na mira):',await A.evaluate(()=>{const f=window.__game.fighters.find(f=>f.name==='Caio');return f&&f.label&&f.label.visible}));
 // roda no PC (Beto): segura U e mexe o mouse
 await B.keyboard.down('KeyU');await B.waitForTimeout(300);await B.screenshot({path:__dirname+'/roda_pc.jpg',type:'jpeg',quality:85,timeout:90000});await B.keyboard.up('KeyU');await B.waitForTimeout(1000);
 console.log('--- emojis');await logs();
 // spam: 8 mensagens seguidas
 for(let i=0;i<8;i++)await A.evaluate(i=>SOCIAL._say('spam '+i,'a'),i);await A.waitForTimeout(1200);
 console.log('spam chegou no Caio:',await C.evaluate(()=>[...document.querySelectorAll('#chatLog .cl')].filter(e=>/spam/.test(e.textContent)).length));
 console.log('config do chat existe:',await A.evaluate(()=>!!document.getElementById('sChat')&&document.getElementById('sChat').value));
 for(const p of [A,B,C])console.log(p.nm,'ERR',p.errs);
 await b.close()})();

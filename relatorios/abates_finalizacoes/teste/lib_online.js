// Ajudantes para testar X1 / Todos contra todos ONLINE com 2 navegadores reais (anfitrião + amigo)
// Precisa: servidor do jogo em PORT e servidor PeerJS local em 127.0.0.1:9000
const {chromium}=require('playwright');
const PORT=process.env.PORT||8101;
const URL=`http://localhost:${PORT}/?peer=${process.env.PEER||'127.0.0.1:9000'}`;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function browser(){return chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--allow-loopback-in-peer-connection','--disable-renderer-backgrounding','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows']})}
async function page(b,name,opt){opt=opt||{};const ctx=await b.newContext(opt.mobile?{viewport:{width:915,height:412},hasTouch:true,isMobile:true}:{viewport:{width:800,height:420}});
  if(opt.mobile)await ctx.addInitScript(()=>{const mm=window.matchMedia.bind(window);const F=(m,q)=>({matches:m,media:q,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}});window.matchMedia=q=>/pointer:\s*coarse/.test(q)?F(true,q):/pointer:\s*fine/.test(q)?F(false,q):mm(q)});
  const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>{p.errs.push(e.message);console.log(name,'ERR',e.message,(e.stack||'').split('\n')[1])});
  p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|net::ERR|favicon|fonts/.test(m.text())){p.errs.push(m.text());console.log(name,'CONSOLE',m.text().slice(0,200))}});
  await p.route('**/fonts.googleapis.com/**',r=>r.abort());await p.route('**/api/rooms**',r=>r.fulfill({contentType:'application/json',body:'{"rooms":[]}'}));
  await p.goto(opt.url||URL);await p.waitForTimeout(1200);if(!opt.hq)await p.evaluate(()=>{window.__game.S.quality='eco';dispatchEvent(new Event('resize'))});
  await p.evaluate(n=>{const g=window.__game;g.S.name=n;g.me.name=n},name).catch(()=>{});
  p.nm=name;p.mobile=!!opt.mobile;return p}
const clk=(p,sel)=>p.mobile?p.tap(sel):p.click(sel);
// kit: 4 itens (1 de cada raridade) e qual fica de fora
async function setKit(p,kit,ex){await p.evaluate(([k,e])=>{const g=window.__game;g.S.kit4=k.slice();g.S.x1Ex=e},[kit,ex])}
async function goHome(p,h){await p.evaluate(h=>{window.__game.S.home=h},h)}
// anfitrião cria sala online de x1 (ou ffa6) e o amigo entra; devolve o código
async function online(A,B,m,map){m=m||'x1';map=map||'nacar1';
  for(const p of [A,B]){await goHome(p,'x1')}
  await clk(A,'#mPlay');await A.waitForTimeout(400);await clk(A,`#pX1 [data-m=${m}] [data-go=on]`);await A.waitForTimeout(1200);
  await clk(A,'#rmNew');await A.waitForTimeout(500);await clk(A,`#oMap [data-v=${map}]`).catch(()=>{});
  if(m==='ffa6')await A.selectOption('#oFill',process.env.FILL||'0').catch(()=>{});
  await clk(A,'#setupGo');await A.waitForTimeout(2500);
  const code=await A.evaluate(()=>window.__game.NET.code);
  await clk(B,'#mPlay');await B.waitForTimeout(400);await clk(B,`#pX1 [data-m=${m}] [data-go=on]`);await B.waitForTimeout(1200);
  await B.fill('#rmCode',code);await clk(B,'#rmJoin');
  for(let i=0;i<30;i++){await B.waitForTimeout(700);if(await B.evaluate(()=>!!document.querySelector('#lobby.show')))break}
  await A.waitForTimeout(800);if(await A.isVisible('#lobGo'))await clk(A,'#lobGo');
  for(let i=0;i<30;i++){await B.waitForTimeout(500);if(await B.evaluate(()=>window.__game.prepT>0)&&await A.evaluate(()=>window.__game.prepT>0))break}
  for(let i=0;i<40;i++){for(const p of [A,B])if(await p.isVisible('#loadGo').catch(()=>false)&&!(await p.isDisabled('#loadGo').catch(()=>true)))await clk(p,'#loadGo').catch(()=>{});
    await A.waitForTimeout(700);const pa=await A.evaluate(()=>window.__game.prepT),pb=await B.evaluate(()=>window.__game.prepT);if(pa<=0&&pb<=0)break}
  await A.waitForTimeout(1500);return code}
async function offline(A,m,map){m=m||'x1';map=map||'nacar1';await goHome(A,'x1');await clk(A,'#mPlay');await A.waitForTimeout(400);await clk(A,`#pX1 [data-m=${m}] [data-go=bots]`).catch(async()=>{await clk(A,`#pX1 [data-m=${m}] button`)});await A.waitForTimeout(1500);
  if(await A.isVisible('#setupGo').catch(()=>false)){await clk(A,`#oMap [data-v=${map}]`).catch(()=>{});await clk(A,'#setupGo')}await A.waitForTimeout(2500);
  if(await A.isVisible('#loadGo').catch(()=>false))await clk(A,'#loadGo').catch(()=>{});await A.waitForTimeout(1500)}
// estado dos itens visto pelo jogador
const ST=()=>{const g=window.__game,me=g.me,q=s=>document.querySelector(s);const btn=id=>{const b=q('.ctl[data-id="'+id+'"]');return b?(b.hidden?'-':(b.querySelector('span')||{}).textContent||'?')+(b.classList.contains('cdwait')?'(cd)':''):'x'};
  return {mode:g.mode,gm:g.G.mode,alive:me.alive,hp:Math.round(me.hp),prep:+g.prepT.toFixed(1),inv:(me.inv||[]).join(','),use:me.use?me.use.id+(me.use.place?'(place)':''):'',bg:me.bg?me.bg.id:'',
    cd:JSON.stringify(me.icd||{}),busy:(me._busy||[]).map(r=>r.id).join(','),btn:[btn('item'),btn('item2'),btn('item3')].join('|'),chip:(q('#itemChip')||{}).style?q('#itemChip').style.display:'',pairs:g.PAIRS.map(p=>(p.owner===me?'meu':p.owner.name)+':'+(p.a?1:0)+(p.b?1:0)).join(' '),
    pos:[me.pos.x,me.pos.y,me.pos.z].map(v=>+v.toFixed(1)).join(','),others:g.fighters.filter(f=>f!==me).map(f=>f.name+':'+f.kind+':'+(f.alive?1:0)+'@'+[f.pos.x,f.pos.z].map(v=>v.toFixed(1))).join(' '),load:q('#load').classList.contains('show')}};
async function st(p){return p.evaluate(ST)}
// usa item do botão k (0..2) como o jogador faria (aperta o botão de verdade se possível)
async function useBtn(p,k){return p.evaluate(k=>{const g=window.__game;g.useItem(g.me,k);return g.me.use?g.me.use.id:''},k)}
// atira a arma de item (portal/âncora/raio-x) numa direção; yaw relativo
async function itemShootAt(p,dir){return p.evaluate(d=>{const g=window.__game,me=g.me,T=window.THREE;const o=new T.Vector3(me.pos.x,me.pos.y+1.5,me.pos.z);const v=new T.Vector3(d[0],d[1],d[2]).normalize();if(me.use)me.use.cd=0;g.itemShot(me,o,v);return g.PAIRS.length},dir)}
// acha uma direção com parede perto (para portal)
async function wallDirs(p){return p.evaluate(()=>{const g=window.__game,me=g.me,T=window.THREE;const o=new T.Vector3(me.pos.x,me.pos.y+1.5,me.pos.z),L=[];for(let a=0;a<64;a++){const ang=a/64*Math.PI*2,d=new T.Vector3(Math.sin(ang),0,Math.cos(ang));const t=g.rayWorld(o,d,40);if(t>2&&t<25)L.push([+d.x.toFixed(3),0,+d.z.toFixed(3),+t.toFixed(1)])}return L})}
async function kill(p){await p.evaluate(()=>{const g=window.__game;g.applyDamage(g.me,999,null,false,'rifle')})}
async function respawnNow(p){for(let i=0;i<30;i++){await p.waitForTimeout(500);const ok=await p.evaluate(()=>{const b=document.querySelector('#loadGo');return document.querySelector('#load').classList.contains('show')&&b&&!b.disabled});if(ok){await clk(p,'#loadGo').catch(()=>{});await p.waitForTimeout(800);return true}if(await p.evaluate(()=>window.__game.me.alive))return true}return false}
module.exports={goHome,browser,page,setKit,online,offline,st,useBtn,itemShootAt,wallDirs,kill,respawnNow,sleep,URL,PORT};
// fios: leva o jogador para perto de um corredor (parede a <3 m e outra parede na frente) e tenta colocar (a câmera precisa de um quadro para virar)
async function wireTry(p){const C=await p.evaluate(()=>{const g=window.__game,me=g.me,T=window.THREE,A=g.AREA,out=[[me.pos.x,me.pos.y,me.pos.z,me.yaw]];
   for(let n=0;n<3000&&out.length<30;n++){const r=A.r[Math.floor(Math.random()*A.r.length)];const x=r[0]+Math.random()*(r[2]-r[0]),z=r[1]+Math.random()*(r[3]-r[1]);const y=g.groundAt(x,z,r[4]+2,.2);if(!g.inArea(x,y,z))continue;
    const o=new T.Vector3(x,y+1.2,z);for(let a=0;a<8;a++){const ang=a/8*Math.PI*2,d=new T.Vector3(Math.sin(ang),0,Math.cos(ang));const t1=g.rayWorld(o,d,4),t2=g.rayWorld(o,d.clone().negate(),10);if(t1<2.5&&t1>.6&&t1+t2<9){out.push([x,y,z,Math.atan2(-d.x,-d.z)]);break}}}return out});
  const n0=await p.evaluate(()=>window.__game.IOBJ.filter(o=>o.kind==='fio').length);
  for(const c of C)for(const dy of [0,.25,-.25,Math.PI]){await p.evaluate(([x,y,z,yw])=>{const me=window.__game.me;me.pos.set(x,y,z);me.vy=0;me.yaw=yw;me.pitch=-.15},[c[0],c[1],c[2],c[3]+dy]);await p.waitForTimeout(250);
    await p.evaluate(()=>{const g=window.__game;g.useItem(g.me,0)});if(await p.evaluate(()=>window.__game.IOBJ.filter(o=>o.kind==='fio').length)>n0)return 'ok'}
  return 'nao'}
module.exports.wireTry=wireTry;

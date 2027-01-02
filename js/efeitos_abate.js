// Mini War: efeitos de abate (só visual e som, não muda a jogabilidade)
// - contador de abates na tela (celular: em cima no meio; PC/console: embaixo no meio)
// - anúncios DOUBLE KILL / TRIPLE KILL / QUADRA KILL / ACE / LENDÁRIO, com estilo por raridade (cosmético)
// - finalizações: no último abate da rodada (ou da partida) um efeito de 5 s no corpo, visto por todos
// O game.js chama EfAbate.init(api) e os ganchos kill/roundEnd/newRound/matchEnd/frame/reset.
(function(){
'use strict';
const T=window.THREE;
let A=null;                     // api do jogo
const now=()=>performance.now();
const rnd=(a,b)=>a+Math.random()*(b-a);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
const back=x=>{x=clamp(x,0,1);const c=1.9;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const MULTI_MS=4000;            // tempo máximo entre abates para contar como abate múltiplo
const FIN_S=5;                  // duração da finalização
const LAST_MS=3500;             // o abate precisa ter acontecido até 3,5 s antes do fim da rodada/partida

// ---------- estilos do anúncio (raridades; pacotes futuros registram mais com EfAbate.registerBanner) ----------
const BANNERS={
  padrao:{name:'Padrão',rar:'comum',c1:'#fff6c8',c2:'#ffc23a',glow:'#ffb020',fx:0},
  raro:{name:'Gelo',rar:'raro',c1:'#e8fbff',c2:'#46b8ff',glow:'#2a9dff',fx:0},
  epico:{name:'Plasma',rar:'épico',c1:'#ffe6ff',c2:'#b45cff',glow:'#a040ff',fx:1},
  lendario:{name:'Inferno',rar:'lendário',c1:'#fff1c0',c2:'#ff5a1a',glow:'#ff3a00',fx:1},
  apice:{name:'Ápice',rar:'ápice',c1:'#ffffff',c2:'#ff3df0',c3:'#38f5ff',glow:'#ff5cf4',fx:2,rainbow:1}
};
const TIERS={
  2:{t:'DOUBLE KILL',s:'Abate duplo',lv:1},3:{t:'TRIPLE KILL',s:'Abate triplo',lv:2},4:{t:'QUADRA KILL',s:'Abate quádruplo',lv:3},
  ace:{t:'ACE',s:'Você eliminou o time inimigo inteiro',lv:4},lend:{t:'LENDÁRIO',s:'The Legendary',lv:5}
};
// ---------- finalizações (cosméticos; a loja vai escolher qual cada jogador tem) ----------
const FIN={};
const FIN_IDS=()=>Object.keys(FIN);
const validFin=id=>typeof id==='string'&&FIN[id]?id:'';
// cosmético pago: o jogador só usa a finalização / o estilo do anúncio que TEM (comprou, grátis 'padrao' ou conta de teste). A.owns vem do game.js.
const ownFin=id=>{id=validFin(id);return id&&(id==='padrao'||!A||!A.owns||A.owns('fin',id))?id:''};
const ownKbs=id=>typeof id==='string'&&BANNERS[id]&&(id==='padrao'||!A||!A.owns||A.owns('anun',id))?id:'';
// loja v2: a finalização vem da skin da arma do abate (coleção, nível 3 da skin). Sem isso, a avulsa comprada antes; senão a Padrão.
const myFin=w=>{let f='';try{f=A.finFor?validFin(A.finFor(w||A.prim)):''}catch(e){}return f||ownFin(A.S.fin)||'padrao'};

// ---------- estado ----------
const REC=new Map();            // por matador: {n,last,life,round:Set,lifeSet:Set}
let KL=[];                      // últimos abates [{vid,bid,fz,t,x,y,z,head}]
let myCnt=0,myHd=[];            // contador do jogador
let F=null;                     // finalização tocando
let endTok=0;
let dom={};

function rec(id){let r=REC.get(id);if(!r){r={n:0,last:-1e9,life:0,round:new Set(),lifeSet:new Set()};REC.set(id,r)}return r}
function hashId(s){let h=7;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return Math.abs(h)}
function botFin(f){const L=FIN_IDS();return L[hashId(String(f.id||f.name||''))%L.length]}
function finOf(f,w){
  if(!f)return '';
  if(f===A.me)return myFin(w);
  if(f.kind==='bot')return A.S.finBots===false?'padrao':(f.fin=f.fin&&FIN[f.fin]?f.fin:botFin(f));
  return validFin(f.fin)||'padrao';
}

// ---------- tela ----------
const SKULL="url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M12 2C6.9 2 3 5.6 3 10.4c0 2.8 1.3 4.9 3.2 6.1V20a1 1 0 0 0 1 1h1.6v-2h1.4v2h3.6v-2h1.4v2h1.6a1 1 0 0 0 1-1v-3.5c1.9-1.2 3.2-3.3 3.2-6.1C21 5.6 17.1 2 12 2zM8.3 14.2a2.2 2.2 0 1 1 0-4.4 2.2 2.2 0 0 1 0 4.4zm7.4 0a2.2 2.2 0 1 1 0-4.4 2.2 2.2 0 0 1 0 4.4zM12 17l-1.3-2.3h2.6z' fill='black'/%3E%3C/svg%3E\")";
const CSS=`
#eaCnt{position:absolute;left:50%;top:calc(44px + env(safe-area-inset-top));transform:translateX(-50%);display:flex;gap:3px;align-items:center;pointer-events:none;z-index:2;opacity:0;transition:opacity .3s;padding:3px 8px;border-radius:14px;background:linear-gradient(90deg,transparent,rgba(0,0,0,.45),transparent)}
body.desk #eaCnt,body.gpad #eaCnt{top:auto;bottom:calc(var(--eaKb,60px) + 8px + env(safe-area-inset-bottom))}
body.desk.hotbar #eaCnt,body.gpad.hotbar #eaCnt{bottom:calc(20% + 32px)}
#eaCnt.on{opacity:1}
#eaCnt i{width:28px;height:28px;display:block;background:var(--ea2,#ffc23a);-webkit-mask:${SKULL} center/contain no-repeat;mask:${SKULL} center/contain no-repeat;filter:drop-shadow(0 0 3px var(--eag,#ffb020)) drop-shadow(0 1px 1px #000);opacity:.95}
#eaCnt i.hd{background:#ff5a4a;filter:drop-shadow(0 0 5px #ff2a1a)}
#eaCnt i.nw{animation:eaPop .55s cubic-bezier(.2,1.7,.4,1)}
#eaCnt b{font:800 18px "Chakra Petch",sans-serif;color:#ffe27a;text-shadow:0 1px 3px #000;margin-left:4px}
@keyframes eaPop{0%{transform:scale(2.6) rotate(-20deg);opacity:0;filter:drop-shadow(0 0 14px #fff)}60%{transform:scale(.85)}100%{transform:scale(1);opacity:.95}}
body.objmode:not(.desk):not(.gpad) #eaCnt{top:calc(72px + env(safe-area-inset-top))}
#eaBan{position:absolute;left:50%;top:calc(78px + env(safe-area-inset-top));transform:translateX(-50%);text-align:center;pointer-events:none;z-index:2;white-space:nowrap}
body.desk #eaBan,body.gpad #eaBan{top:auto;bottom:calc(var(--eaKb,60px) + 44px + env(safe-area-inset-bottom))}
body.desk.hotbar #eaBan,body.gpad.hotbar #eaBan{bottom:calc(20% + 66px)}
body.objmode:not(.desk):not(.gpad) #eaBan{top:calc(104px + env(safe-area-inset-top))}
body:not(.desk):not(.gpad) #eaBan .t{font-size:clamp(24px,4.6vw,44px)}
body:not(.desk):not(.gpad) #eaCnt i{width:24px;height:24px}
body.eaBanOn:not(.desk):not(.gpad) #msg{transform:translateY(60px)}
@media (orientation:portrait){body:not(.desk):not(.gpad) #eaCnt{top:calc(96px + env(safe-area-inset-top))}body:not(.desk):not(.gpad) #eaBan{top:calc(128px + env(safe-area-inset-top))}}
#eaBan .t{display:block;font:900 italic clamp(28px,5.6vw,60px)/1.05 "Chakra Petch",sans-serif;letter-spacing:.05em;background:linear-gradient(180deg,var(--ea1) 20%,var(--ea2) 85%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 10px var(--eag)) drop-shadow(0 3px 0 rgba(0,0,0,.7));animation:eaSlam .55s cubic-bezier(.2,1.5,.35,1) both}
#eaBan.rb .t{background:linear-gradient(90deg,#fff,var(--ea2),var(--ea3),#fff,var(--ea2));background-size:300% 100%;-webkit-background-clip:text;background-clip:text;animation:eaSlam .55s cubic-bezier(.2,1.5,.35,1) both,eaRb 1.4s linear infinite}
#eaBan .s{display:block;white-space:normal;max-width:92vw;margin:0 auto;font:700 14px "Chakra Petch",sans-serif;color:#fff;letter-spacing:.2em;text-transform:uppercase;text-shadow:0 1px 4px #000;animation:eaFade .5s .2s both}
#eaBan .ln{display:block;height:3px;margin:3px auto 0;width:0;background:linear-gradient(90deg,transparent,var(--ea2),#fff,var(--ea2),transparent);animation:eaLine .6s .1s forwards}
#eaBan.out{transition:opacity .45s,transform .45s;opacity:0;transform:translateX(-50%) scale(1.15)}
#eaBan .sp{position:absolute;left:50%;top:50%;width:6px;height:6px;border-radius:50%;background:var(--ea2);box-shadow:0 0 8px var(--eag);animation:eaSp .9s ease-out forwards}
@keyframes eaSlam{0%{transform:scale(3);opacity:0;letter-spacing:.5em}55%{transform:scale(.92);opacity:1}100%{transform:scale(1);letter-spacing:.05em}}
@keyframes eaFade{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@keyframes eaLine{to{width:min(80vw,420px)}}
@keyframes eaRb{to{background-position:300% 0}}
@keyframes eaSp{from{transform:translate(-50%,-50%);opacity:1}to{transform:translate(calc(-50% + var(--dx)),calc(-50% + var(--dy))) scale(.2);opacity:0}}
#eaFx{position:absolute;inset:0;pointer-events:none;z-index:1;opacity:0;background:radial-gradient(ellipse at center,transparent 45%,var(--eag,#ffb020) 140%)}
#eaFx.on{animation:eaFx .8s ease-out}
@keyframes eaFx{0%{opacity:.85}100%{opacity:0}}
#eaBars::before,#eaBars::after{content:"";position:absolute;left:0;right:0;height:9vh;background:#000;transition:transform .5s;z-index:2}
#eaBars{position:absolute;inset:0;pointer-events:none;z-index:2;display:none}
#eaBars::before{top:0;transform:translateY(-100%)}#eaBars::after{bottom:0;transform:translateY(100%)}
body.eaCam #eaBars{display:block}body.eaCam.eaCamIn #eaBars::before,body.eaCam.eaCamIn #eaBars::after{transform:none}
body.eaCam #cross,body.eaCam #reddot,body.eaCam #scope,body.eaCam #nadePow,body.eaCam #eaCnt,body.eaCam #kcam{visibility:hidden}
body.eaCam .ctl{opacity:.2!important}
body.eaCam #keyHud{visibility:hidden}
@media (max-height:500px){#eaFin b{font-size:22px}#eaFin small{font-size:10px}#eaFin span{font-size:12px}}
body.eaEnd #load,body.eaEnd #end{display:none!important}
#eaCut{position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;z-index:2}#eaCut.on{animation:eaCut .45s ease-out}@keyframes eaCut{0%{opacity:1}100%{opacity:0}}
#eaFin{position:absolute;left:50%;bottom:calc(9vh + 10px + env(safe-area-inset-bottom));transform:translateX(-50%);text-align:center;pointer-events:none;z-index:3;opacity:0;transition:opacity .4s;white-space:nowrap}
#eaFin.on{opacity:1}
#eaFin small{display:block;font:700 12px "Chakra Petch",sans-serif;letter-spacing:.35em;color:#cfe}
#eaFin b{display:block;font:900 italic 30px/1.1 "Chakra Petch",sans-serif;color:var(--fc,#ffd34a);text-shadow:0 0 12px var(--fc,#ffd34a),0 2px 0 #000}
#eaFin span{display:block;font:600 14px "Chakra Petch",sans-serif;color:#fff;text-shadow:0 1px 3px #000}
`;
function el(id,tag,parent){let e=document.getElementById(id);if(!e){e=document.createElement(tag||'div');e.id=id;(parent||document.getElementById('hud')||document.body).appendChild(e)}return e}
function setupDom(){
  if(!document.getElementById('eaCss')){const s=document.createElement('style');s.id='eaCss';s.textContent=CSS;document.head.appendChild(s)}
  dom.cnt=el('eaCnt');dom.ban=el('eaBan');dom.fx=el('eaFx');dom.bars=el('eaBars','div',document.body);dom.fin=el('eaFin','div',document.body);dom.cut=el('eaCut','div',document.body);
  settingsUi();
}
function bstyle(){return BANNERS[ownKbs(A.S.kbs)]||BANNERS.padrao}
function applyVars(e,b){e.style.setProperty('--ea1',b.c1);e.style.setProperty('--ea2',b.c2);e.style.setProperty('--ea3',b.c3||b.c2);e.style.setProperty('--eag',b.glow)}
let cntShown=-1,cntVis=false,kbT=0,kbH=-1;
function drawCnt(fresh){
  const c=dom.cnt;if(!c)return;applyVars(c,bstyle());
  const n=Math.min(myCnt,6);
  if(cntShown!==myCnt){c.textContent='';for(let i=0;i<n;i++){const k=myCnt-n+i;const e=document.createElement('i');if(myHd[k])e.className='hd';if(fresh&&i===n-1)e.classList.add('nw');c.appendChild(e)}
    if(myCnt>6){const b=document.createElement('b');b.textContent='×'+myCnt;c.appendChild(b)}cntShown=myCnt}
}
let banT=null,banT2=null;
function showBanner(tier,style){
  const D=TIERS[tier];if(!D||!dom.ban)return;const b=style||bstyle();const e=dom.ban;
  clearTimeout(banT);clearTimeout(banT2);e.className='';e.textContent='';applyVars(e,b);if(b.rainbow)e.classList.add('rb');
  const t=document.createElement('span');t.className='t';t.textContent=D.t;const ln=document.createElement('span');ln.className='ln';const s=document.createElement('span');s.className='s';s.textContent=D.s;e.append(t,ln,s);
  const sp=(b.fx||0)*6+(D.lv>=4?10:D.lv>=3?4:0);for(let i=0;i<sp;i++){const q=document.createElement('i');q.className='sp';const a=Math.random()*Math.PI*2,r=rnd(70,200);q.style.setProperty('--dx',Math.cos(a)*r+'px');q.style.setProperty('--dy',Math.sin(a)*r*.5+'px');q.style.animationDelay=rnd(0,.25)+'s';e.appendChild(q)}
  void e.offsetWidth;document.body.classList.add('eaBanOn');banT=setTimeout(()=>{e.classList.add('out');banT2=setTimeout(()=>document.body.classList.remove('eaBanOn'),450)},D.lv>=4?2600:1900);
  const fx=dom.fx;if(fx){applyVars(fx,b);fx.classList.remove('on');void fx.offsetWidth;fx.classList.add('on')}
  banSound(D.lv,b);
  if(A.say)A.say(D.t==='LENDÁRIO'?'Lendário!':D.t);
}
// ---------- sons (procedurais, com o sistema de áudio do jogo) ----------
function out(){try{return A.AC&&A.S.sound?A.OUT():null}catch(e){return null}}
function banSound(lv,b){const o=out();if(!o)return;const up=b.rainbow?1.5:b===BANNERS.lendario?.75:1;
  const N=[523,659,784,1047,1319,1568];
  for(let i=0;i<=Math.min(lv,5);i++){A.tn(o,N[i]*up,N[i]*up*1.01,.22,.09,'triangle',i*.075);A.tn(o,N[i]*up*2,N[i]*up*2,.08,.025,'square',i*.075)}
  A.nz(o,.35,.12,'highpass',2500,0,.05,0);
  if(lv>=3){A.tn(o,110,40,.6,.25,'sine',.05);A.nz(o,.5,.2,'lowpass',500,0,.01,.03)}
  if(lv>=4){for(const f of [392,494,587])A.tn(o,f*up,f*up,.9,.05,'sawtooth',.42);A.nz(o,1.1,.08,'bandpass',4000,2,.2,.4)}
  if(lv>=5){for(let i=0;i<6;i++)A.tn(o,1568*up*(1+i*.12),2093*up,.18,.04,'sine',.8+i*.06)}
}
function sp3(p,max){try{if(!A.AC||!A.S.sound)return null;return A.spot(new T.Vector3(p.x,p.y,p.z),{max:max||120})}catch(e){return null}}

// ---------- registro de abates ----------
function kill(vid,vname,vteam,bid,bname,bteam,head,fz){
  if(!A)return;const t=now(),me=A.me;
  const v=A.fighterById(vid),k=A.fighterById(bid);
  if(v&&v.pos)KL.push({vid,bid,vn:vname,bn:bname,fz:validFin(fz)||(k?finOf(k):'padrao'),t,x:v.pos.x,y:v.pos.y,z:v.pos.z,head:!!head});
  if(KL.length>12)KL.shift();
  if(KL.length&&KL[KL.length-1].fz==='robo')loadRobo();
  if(bid&&vid&&bid!==vid&&(!v||!k||!A.teamMode()||v.team!==k.team||A.gm==='dm')){
    const r=rec(bid);r.n=t-r.last<=MULTI_MS?r.n+1:1;r.last=t;r.life++;r.round.add(vid);r.lifeSet.add(vid);
    const tier=tierOf(r,k,bteam);
    if(bid===me.id){myHd[myCnt]=!!head;myCnt++;drawCnt(true);if(tier)showBanner(tier)}
    else if(tier==='ace'||tier==='lend'){try{A.feed((bname||'?')+': '+TIERS[tier].t,'',false,true)}catch(e){}}
  }
  if(vid){const r=REC.get(vid);if(r){r.n=0;r.life=0;r.lifeSet.clear();r.last=-1e9}if(vid===me.id&&!A.roundMode()){myCnt=0;myHd=[];drawCnt()}}
}
function enemiesOf(team){return A.fighters.filter(f=>f.team>=0&&f.team!==team&&(f.kind!=='remote'||f.joined!==false))}
function tierOf(r,k,bteam){
  const gm=A.gm,tm=A.teamMode()&&gm!=='dm'&&gm!=='coop',team=k?k.team:bteam;
  let ace=false,clutch=false;
  if(tm&&team>=0&&gm!=='zombi'&&gm!=='infec'){
    const en=enemiesOf(team);
    if(en.length>=3){
      if(A.roundMode())ace=en.every(f=>r.round.has(f.id));
      else ace=en.every(f=>!f.alive&&r.lifeSet.has(f.id));
      if(ace){const mates=A.fighters.filter(f=>f.team===team&&f!==k);clutch=mates.length>=1&&mates.every(f=>!f.alive)}
      if(ace&&!A.roundMode())r.lifeSet.clear();
    }
  }
  if((ace&&clutch)||r.n>=5||(!A.roundMode()&&r.life>0&&r.life%10===0&&!ace))return 'lend';
  if(ace)return 'ace';
  if(r.n>=2)return Math.min(4,r.n);
  return null;
}
function resetRound(){for(const r of REC.values())r.round.clear();myCnt=0;myHd=[];drawCnt()}

// ---------- ajudantes 3D ----------
let _dot=null;
function dotTex(){if(_dot)return _dot;const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d'),gr=g.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.35,'rgba(255,255,255,.7)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,32,32);_dot=new T.CanvasTexture(c);return _dot}
const IS_LOW=()=>A.isTouch||(A.S.quality==='baixa'||A.S.quality==='eco');
function Parts(F,cap,size){cap=IS_LOW()?Math.round(cap*.6):cap;const g=new T.BufferGeometry(),pos=new Float32Array(cap*3),col=new Float32Array(cap*3);
  g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('color',new T.BufferAttribute(col,3));g.setDrawRange(0,0);
  const m=new T.PointsMaterial({size:size||.18,map:dotTex(),vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,sizeAttenuation:true});
  const pts=new T.Points(g,m);pts.frustumCulled=false;F.g.add(pts);F.own.push(g,m);const P=[];
  return {add(o){if(P.length>=cap)return false;o.life=o.max=o.life||1;o.c=new T.Color(o.color||0xffffff);P.push(o);return true},
    update(dt){let j=0;for(let i=0;i<P.length;i++){const p=P[i];p.life-=dt;if(p.life<=0)continue;p.vy-=(p.grav||0)*dt;const dr=p.drag?Math.max(0,1-p.drag*dt):1;p.vx*=dr;p.vy*=dr;p.vz*=dr;
      if(p.sway){p.vx+=Math.sin(p.life*5+i)*p.sway*dt;p.vz+=Math.cos(p.life*4+i)*p.sway*dt}if(p.fn)p.fn(p,dt);p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.floor!=null&&p.y<p.floor){p.y=p.floor;p.vy*=-.3;p.vx*=.6;p.vz*=.6}
      const k=Math.min(1,p.life/p.max*2.2)*(p.a==null?1:p.a);pos[j*3]=p.x;pos[j*3+1]=p.y;pos[j*3+2]=p.z;col[j*3]=p.c.r*k;col[j*3+1]=p.c.g*k;col[j*3+2]=p.c.b*k;P[j++]=p}
      P.length=j;g.setDrawRange(0,j);g.attributes.position.needsUpdate=true;g.attributes.color.needsUpdate=true}}}
function own(F,o){F.own.push(o);return o}
function mesh(F,geo,mat){own(F,geo);own(F,mat);const m=new T.Mesh(geo,mat);return m}
function addMat(c,o){return new T.MeshBasicMaterial(Object.assign({color:c,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide},o||{}))}
function stdMat(c,o){return new T.MeshStandardMaterial(Object.assign({color:c,roughness:.7,metalness:.05,flatShading:true},o||{}))}

// ---------- finalização: controle ----------
function lastKill(){const t=now();for(let i=KL.length-1;i>=0;i--){const k=KL[i];if(t-k.t>LAST_MS)return null;if(k.bid&&k.bid!==k.vid)return k}return null}
function startFin(k){
  stopFin();if(!A||!k)return false;const def=FIN[k.fz]||FIN.padrao;const v=A.fighterById(k.vid);
  const g=new T.Group();const gy=A.groundAt?A.groundAt(k.x,k.z,k.y+.6,.2):k.y;
  const pos=new T.Vector3(k.x,isFinite(gy)&&Math.abs(gy-k.y)<1.5?gy:k.y,k.z);g.position.copy(pos);A.world.add(g);
  F={id:k.fz,def,k,v,g,pos,own:[],t:0,age:(now()-k.t)/1000,proxy:null,proxyT:Math.max(.05,1.05-(now()-k.t)/1000),st:{},cam:A.S.finCam!==false,cp:null};
  if(v&&v.model&&v.model.g&&!v.model.g.visible&&!v.alive&&v!==A.me){v.model.g.visible=true;F.reshow=true}
  if(v)v.finHold=true;
  try{if(A.camera)pickAngle(A.camera)}catch(e){}
  try{F.inst=def.build(F)||{}}catch(e){console.warn('finalização',e);F.inst={}}
  const lb=dom.fin;if(lb){lb.textContent='';const s=document.createElement('small');s.textContent='FINALIZAÇÃO';const b=document.createElement('b');b.textContent=def.name;const sp=document.createElement('span');sp.textContent=(k.bid===A.me.id?'Você':(k.bn||'?'))+' finalizou '+(k.vid===A.me.id?'você':(k.vn||'?'));lb.append(s,b,sp);lb.style.setProperty('--fc',def.color||'#ffd34a');lb.classList.add('on')}
  if(F.cam){document.body.classList.add('eaCam');setTimeout(()=>{if(F)document.body.classList.add('eaCamIn')},30)}
  return true;
}
function makeProxy(){
  const v=F.v;if(!v||!v.model||!v.model.g)return;const src=v.model.g;
  try{src.updateMatrixWorld(true);const c=T.SkeletonUtils?T.SkeletonUtils.clone(src):src.clone(true);c.visible=true;
    c.traverse(o=>{if(o.isMesh){o.frustumCulled=false}});(src.parent||A.world).add(c);F.proxy=c;F.proxyBase={y:c.position.y,s:c.scale.x,ry:c.rotation.y};
    src.visible=false;if(v.shadow)v.shadow.visible=false}catch(e){console.warn('proxy',e)}
  v.finHold=false;
}
function stopFin(){
  if(!F)return;const f=F;F=null;
  try{if(f.inst&&f.inst.dispose)f.inst.dispose()}catch(e){}
  if(f.g.parent)f.g.parent.remove(f.g);
  if(f.proxy&&f.proxy.parent)f.proxy.parent.remove(f.proxy);
  for(const o of f.own)try{o.dispose()}catch(e){}
  if(f.v){f.v.finHold=false;if(!f.v.alive&&f.proxy&&f.v.model)f.v.model.g.visible=false}
  document.body.classList.remove('eaCam','eaCamIn');if(dom.fin)dom.fin.classList.remove('on');
}
function tickFin(dt){
  if(!F)return;F.t+=dt;
  if(!F.proxy&&F.t>=F.proxyT)makeProxy();
  try{if(F.inst.update)F.inst.update(F.t,dt)}catch(e){console.warn('finalização',e);F.t=99}
  if(F.t>FIN_S-.6&&dom.fin)dom.fin.classList.remove('on');
  if(F.t>FIN_S-.35)document.body.classList.remove('eaCamIn');
  if(F.t>=FIN_S)stopFin();
}
const _c=new T.Vector3(),_d=new T.Vector3(),_w=new T.Vector3();
function cut(){const e=dom.cut;if(!e)return;e.classList.remove('on');void e.offsetWidth;e.classList.add('on')}
function pickAngle(camera){
  const D=F.def,c=_c.set(F.pos.x,F.pos.y+(D.look||.8),F.pos.z);_d.copy(camera.position).sub(c);let a0=Math.atan2(_d.x,_d.z);if(!isFinite(a0))a0=0;
  // escolhe o lado mais aberto (sem parede entre a câmera e o corpo), preferindo o lado de onde a câmera já olhava
  const dist=D.camD||4.3,h=D.camH||1.6;let best=a0,bs=-1e9;
  for(let i=0;i<12;i++){const a=a0+i*Math.PI/6;let sc=0;for(const da of [0,.5,1]){_d.set(Math.sin(a+da*(D.spin||.16)*FIN_S),h/dist,Math.cos(a+da*(D.spin||.16)*FIN_S)).normalize();let fr=dist*1.15;try{fr=Math.min(fr,A.rayWorld(c,_d,dist*1.15+.3))}catch(e){}sc+=fr}
    sc-=Math.min(i,12-i)*.08;if(sc>bs){bs=sc;best=a}}
  F.a0=best}
// lugar livre perto do corpo, do lado oposto da câmera (para o robô ficar de frente para ela)
function freeSpot(F,r){const c=new T.Vector3(F.pos.x,F.pos.y+1,F.pos.z),base=(F.a0||0)+Math.PI;
  for(const da of [.6,-.6,.95,-.95,.3,-.3,1.4,-1.4,0,2,-2]){const a=base+da,d=new T.Vector3(Math.sin(a),0,Math.cos(a));let ok=true;try{ok=A.rayWorld(c,d,r+.6)>=r+.5}catch(e){}if(ok)return new T.Vector3(d.x*r,0,d.z*r)}
  return new T.Vector3(r,0,0)}
function camFin(camera,dt){
  if(!F||!F.cam||F.t>FIN_S-.15)return false;
  const D=F.def,c=_c.set(F.pos.x,F.pos.y+(D.look||.8),F.pos.z);
  if(F.a0==null)pickAngle(camera);
  if(!F.cp){F.cp=camera.position.clone();F.lk=c.clone()}
  const a=F.a0+F.t*(D.spin||.16),dist=D.camD||4.3,h=D.camH||1.6;
  _d.set(Math.sin(a)*dist,h,Math.cos(a)*dist);const L=_d.length();_d.normalize();
  let dd=L;try{const hit=A.rayWorld(c,_d,L+.3);if(hit<L+.2)dd=Math.max(1.3,hit-.35)}catch(e){}
  _w.copy(c).addScaledVector(_d,dd);if(!F.snap){F.snap=1;F.cp.copy(_w);F.lk.copy(c);cut()}else{F.cp.lerp(_w,Math.min(1,dt*4));F.lk.lerp(c,Math.min(1,dt*6))}
  camera.position.copy(F.cp);camera.lookAt(F.lk);
  if(camera.fov<50){camera.fov=60;camera.updateProjectionMatrix()}
  return true;
}

// ---------- finalização: Padrão (sutil) ----------
FIN.padrao={name:'Padrão',rar:'comum',color:'#ffd34a',look:.6,camD:3.8,camH:1.5,build(F){
  const ring=mesh(F,new T.RingGeometry(.3,.335,48),addMat(0xffb020,{opacity:.9,blending:T.NormalBlending}));ring.rotation.x=-Math.PI/2;ring.position.y=.04;F.g.add(ring);
  const pil=mesh(F,new T.CylinderGeometry(.55,.75,6,20,1,true),addMat(0xffc850,{opacity:0}));pil.position.y=3;F.g.add(pil);
  const P=Parts(F,70,.14);let acc=0;
  const s=sp3(F.pos);if(s){A.tn(s,660,660,1.2,.05,'sine',.3);A.tn(s,990,990,1.2,.03,'sine',.42);A.nz(s,1.2,.05,'highpass',3500,0,.4,.3)}
  return {update(t,dt){const k=ease((t-.2)/1.2);ring.scale.setScalar(1+k*5);ring.material.opacity=.9*(1-ease((t-1)/3.5));
    pil.material.opacity=.16*ease((t-.3)/.6)*(1-ease((t-3.2)/1.6));pil.scale.set(1-ease((t-3)/2)*.7,1,1-ease((t-3)/2)*.7);
    acc+=dt*(t<3.8?22:0);while(acc>1){acc--;const a=Math.random()*6.28,r=rnd(.1,.7);P.add({x:Math.cos(a)*r,y:rnd(0,.4),z:Math.sin(a)*r,vx:0,vy:rnd(.6,1.6),vz:0,life:rnd(1,1.8),color:Math.random()<.5?0xffd34a:0xfff3c4,sway:.6})}
    P.update(dt)}}}};

// ---------- finalização: Árvore ----------
FIN.arvore={name:'Árvore da Vida',rar:'épico',color:'#ff8fd0',look:1.6,camD:5.6,camH:1.9,spin:.14,build(F){
  const G=F.g,bark=own(F,stdMat(0x3a200e,{roughness:.9})),vine=own(F,stdMat(0x1f7a22)),leafA=own(F,stdMat(0xe8307f,{emissive:0x400018,emissiveIntensity:.35})),leafB=own(F,stdMat(0x3fae3a,{emissive:0x0a2a08,emissiveIntensity:.3})),flw=own(F,stdMat(0xffc21a,{emissive:0x553300,emissiveIntensity:.4}));
  // tronco em segmentos que crescem um depois do outro
  const segs=[],N=5;let parent=G,h0=.5;const base=new T.Group();base.position.set(.15,0,-.1);G.add(base);parent=base;
  for(let i=0;i<N;i++){const L=.62-i*.05,r0=.26-i*.04,r1=.22-i*.04;const geo=own(F,new T.CylinderGeometry(Math.max(.05,r1),Math.max(.07,r0),L,7));geo.translate(0,L/2,0);
    const s=new T.Group();s.position.y=i?segs[i-1].L:0;s.rotation.z=i?rnd(-.22,.22):0;s.rotation.x=i?rnd(-.18,.18):0;const m=new T.Mesh(geo,bark);s.add(m);s.scale.set(1,.001,1);parent.add(s);segs.push({g:s,L,t0:.35+i*.32});parent=s}
  // galhos
  const br=[];for(let i=0;i<6;i++){const si=2+(i%3),L=rnd(.5,.9);const geo=own(F,new T.CylinderGeometry(.03,.07,L,5));geo.translate(0,L/2,0);const b=new T.Group();b.position.y=segs[si].L*rnd(.4,.9);b.rotation.set(rnd(-.4,.4),i*2.1,(i%2?1:-1)*rnd(.7,1.1));b.add(new T.Mesh(geo,bark));b.scale.setScalar(.001);segs[si].g.add(b);br.push({g:b,t0:1.2+i*.12,L})}
  // copa: bolas de folhas (rosa e verde)
  const lv=[];const ico=own(F,new T.IcosahedronGeometry(1,1));
  const tip=()=>{const p=new T.Vector3();segs[N-1].g.updateMatrixWorld(true);segs[N-1].g.localToWorld(p.set(0,segs[N-1].L,0));G.worldToLocal(p);return p};
  for(let i=0;i<9;i++){const m=new T.Mesh(ico,i%3===2?leafB:leafA);m.scale.setScalar(.001);G.add(m);lv.push({m,t0:1.9+i*.11,r:rnd(.45,.75),off:new T.Vector3(rnd(-.9,.9),rnd(-.2,.6),rnd(-.9,.9)),ph:rnd(0,6)})}
  // cipós enrolando no corpo (crescem com drawRange)
  const vines=[];for(let j=0;j<4;j++){const pts=[];const a0=j*Math.PI/2,r=rnd(.38,.55);for(let i=0;i<=16;i++){const u=i/16,a=a0+u*Math.PI*2.4*(j%2?1:-1);pts.push(new T.Vector3(Math.cos(a)*r*(1-u*.35),.02+u*rnd(.55,.9),Math.sin(a)*r*(1-u*.35)))}
    const geo=own(F,new T.TubeGeometry(new T.CatmullRomCurve3(pts),48,.035,5,false));const m=new T.Mesh(geo,vine);geo.setDrawRange(0,0);G.add(m);vines.push({geo,n:geo.index.count,t0:.15+j*.12})}
  // flores no chão
  const fl=[];const fg=own(F,new T.ConeGeometry(.09,.16,5));for(let i=0;i<10;i++){const m=new T.Mesh(fg,i%2?flw:leafA);const a=i/10*6.28+rnd(-.2,.2),r=rnd(.7,1.4);m.position.set(Math.cos(a)*r,.02,Math.sin(a)*r);m.rotation.x=Math.PI;m.scale.setScalar(.001);G.add(m);fl.push({m,t0:.6+i*.09})}
  const P=Parts(F,150,.16);let acc=0;
  const s=sp3(F.pos);if(s){A.nz(s,2.2,.18,'lowpass',260,0,.4,0);A.tn(s,70,140,2.2,.12,'sine',0);for(let i=0;i<7;i++)A.tn(s,[784,988,1175,1319,1568,1760,2093][i],[784,988,1175,1319,1568,1760,2093][i],.6,.05,'sine',1.6+i*.14)}
  return {update(t,dt){
    const end=1-ease((t-4.3)/.7);
    for(const s of segs){const k=back((t-s.t0)/.45);s.g.scale.set(1,Math.max(.001,k),1)}
    for(const b of br){b.g.scale.setScalar(Math.max(.001,back((t-b.t0)/.5)))}
    const tp=tip();
    for(const l of lv){const k=back((t-l.t0)/.5)*end;l.m.scale.setScalar(Math.max(.001,k*l.r));l.m.position.set(tp.x+l.off.x,tp.y+l.off.y+Math.sin(t*2+l.ph)*.03,tp.z+l.off.z);l.m.rotation.y=t*.3+l.ph}
    for(const v of vines){const k=ease((t-v.t0)/1.1);v.geo.setDrawRange(0,Math.floor(v.n*k/3)*3)}
    for(const f of fl){const k=back((t-f.t0)/.4)*end;f.m.scale.setScalar(Math.max(.001,k))}
    segs[0].g.scale.x=segs[0].g.scale.z=Math.max(.001,end);
    acc+=dt*(t>2&&t<4.5?34:t>.2&&t<2?10:0);
    while(acc>1){acc--;if(t<2){const a=Math.random()*6.28;P.add({x:Math.cos(a)*.5,y:.1,z:Math.sin(a)*.5,vx:Math.cos(a)*.3,vy:rnd(.8,1.6),vz:Math.sin(a)*.3,life:1,color:0x9dff8a})}
      else P.add({x:tp.x+rnd(-1.1,1.1),y:tp.y+rnd(-.2,.5),z:tp.z+rnd(-1.1,1.1),vx:rnd(-.3,.3),vy:rnd(-.2,.1),vz:rnd(-.3,.3),grav:.6,drag:1.5,sway:1.4,life:rnd(1.6,2.6),color:Math.random()<.75?0xff9ad6:0xfff0a8,floor:.03})}
    P.update(dt);
    if(F.proxy&&t>3.4){const k=ease((t-3.4)/1.3);F.proxy.position.y=F.proxyBase.y-k*.5;F.proxy.scale.setScalar(F.proxyBase.s*(1-k*.6))}
  }}}};

// ---------- finalização: Robô ----------
let ROBO=null;            // {scene,anims,scale,minY}
let roboLoading=null,preT=1;
function loadRobo(){if(ROBO||roboLoading||!T.GLTFLoader)return;roboLoading=new Promise(res=>{new T.GLTFLoader().load('models/robot.glb',g=>{const bb=new T.Box3().setFromObject(g.scene),h=bb.max.y-bb.min.y||1;ROBO={scene:g.scene,anims:g.animations,scale:1.7/h,minY:bb.min.y};res()},undefined,()=>res())})}
function droneMesh(F){const g=new T.Group(),body=own(F,stdMat(0x2c3440,{metalness:.6,roughness:.35,flatShading:false})),eye=own(F,addMat(0xff2a2a,{opacity:1,blending:T.NormalBlending})),arm=own(F,stdMat(0x9aa6b4,{metalness:.5}));
  const s=mesh(F,new T.SphereGeometry(.38,14,10),body);s.scale.y=.6;g.add(s);const e=mesh(F,new T.SphereGeometry(.1,10,8),eye);e.position.set(0,-.05,.33);g.add(e);
  const ag=own(F,new T.BoxGeometry(.9,.05,.08)),rg=own(F,new T.CylinderGeometry(.22,.22,.02,14));const rot=[];
  for(let i=0;i<2;i++){const a=new T.Mesh(ag,arm);a.rotation.y=Math.PI/4+i*Math.PI/2;g.add(a)}
  for(let i=0;i<4;i++){const a=Math.PI/4+i*Math.PI/2,r=new T.Mesh(rg,own(F,addMat(0xbfe8ff,{opacity:.35})));r.position.set(Math.cos(a)*.45,.06,Math.sin(a)*.45);g.add(r);rot.push(r)}
  g.userData.rot=rot;g.userData.eye=e;return g}
FIN.robo={name:'Robô Exterminador',rar:'lendário',color:'#ff5a3a',look:1.1,camD:6,camH:2.4,spin:.12,build(F){
  loadRobo();const G=F.g;const side=freeSpot(F,1.8);
  let bot=null,mix=null,acts={},drone=false;
  if(ROBO&&T.SkeletonUtils){bot=T.SkeletonUtils.clone(ROBO.scene);bot.scale.setScalar(ROBO.scale);const w=new T.Group();bot.position.y=-ROBO.minY*ROBO.scale;w.add(bot);bot=w;
    mix=new T.AnimationMixer(bot.children[0]);for(const c of ROBO.anims)acts[c.name]=mix.clipAction(c)}
  else{bot=droneMesh(F);drone=true}
  bot.position.set(side.x,14,side.z);bot.rotation.y=Math.atan2(-side.x,-side.z);G.add(bot);
  const play=(n,once)=>{if(!mix||!acts[n])return;for(const k in acts)if(k!==n)acts[k].fadeOut(.2);const a=acts[n];a.reset();if(once){a.setLoop(T.LoopOnce,1);a.clampWhenFinished=true}a.fadeIn(.2).play()};
  play(drone?'':'Jump',true);
  // jatos
  const jet=mesh(F,new T.ConeGeometry(.16,.9,10,1,true),addMat(0x5ad8ff,{opacity:.8}));jet.rotation.x=Math.PI;jet.position.y=-.35;bot.add(jet);
  // laser de varredura (leque) e raio
  const fan=mesh(F,new T.BufferGeometry(),addMat(0xff2a2a,{opacity:.35}));{const p=new Float32Array(9);fan.geometry.setAttribute('position',new T.BufferAttribute(p,3))}fan.visible=false;fan.frustumCulled=false;G.add(fan);
  const beam=mesh(F,new T.CylinderGeometry(.09,.09,1,10,1,true),addMat(0xff6a3a,{opacity:.9}));beam.visible=false;G.add(beam);
  const orb=mesh(F,new T.SphereGeometry(.18,12,10),addMat(0xffa070,{opacity:.9}));orb.visible=false;G.add(orb);
  const flash=mesh(F,new T.SphereGeometry(1,16,12),addMat(0xffd0a0,{opacity:0}));flash.position.y=.35;G.add(flash);
  const dust=mesh(F,new T.RingGeometry(.3,.5,32),addMat(0xcfd6e0,{opacity:0}));dust.rotation.x=-Math.PI/2;dust.position.set(side.x,.04,side.z);G.add(dust);
  // voxels do corpo
  const VN=IS_LOW()?56:90;const vg=own(F,new T.BoxGeometry(.11,.11,.11)),vm=own(F,new T.MeshStandardMaterial({roughness:.6,metalness:.1}));
  const vox=new T.InstancedMesh(vg,vm,VN);vox.visible=false;vox.frustumCulled=false;G.add(vox);const VX=[];const dm=new T.Object3D();
  const P=Parts(F,140,.13);
  const S_=F.st;let landed=false,blasted=false,scanS=0,tsp=0;
  return {update(t,dt){
    if(mix)mix.update(dt);
    // 1) desce do céu
    const yk=1-ease(t/1.25);bot.position.y=yk*14+(drone?1.6+Math.sin(t*3)*.08:0)+(t>4.3?ease((t-4.3)/.7)*10:0);
    jet.visible=t<1.5||t>4.25;jet.scale.set(1,.6+Math.random()*.6,1);
    if(drone)for(const r of bot.userData.rot)r.rotation.y+=dt*40;
    if(!landed&&t>=1.25){landed=true;if(!drone)play('Idle');const s=sp3(F.pos);if(s){A.tn(s,120,35,.5,.4,'sine');A.nz(s,.45,.35,'lowpass',500)}
      for(let i=0;i<30;i++){const a=Math.random()*6.28;P.add({x:side.x+Math.cos(a)*.3,y:.05,z:side.z+Math.sin(a)*.3,vx:Math.cos(a)*rnd(1.5,3),vy:rnd(.2,.8),vz:Math.sin(a)*rnd(1.5,3),drag:2.5,life:rnd(.6,1),color:0x8a9099})}}
    if(t>1.25&&t<2.2){const k=(t-1.25)/.95;dust.material.opacity=.6*(1-k);dust.scale.setScalar(1+k*4)}else dust.material.opacity=0;
    // 2) varre o corpo com laser
    const eye=new T.Vector3(side.x,drone?bot.position.y:1.45,side.z);
    if(t>1.5&&t<2.9){fan.visible=true;const u=(t-1.5)/1.4,sx=Math.sin(u*Math.PI*3)*.9;const p=fan.geometry.attributes.position.array;
      p[0]=eye.x;p[1]=eye.y;p[2]=eye.z;p[3]=sx-.08;p[4]=.05;p[5]=-.8;p[6]=sx+.08;p[7]=.05;p[8]=.8;fan.geometry.attributes.position.needsUpdate=true;fan.material.opacity=.25+Math.random()*.2;
      if((scanS-=dt)<=0){scanS=.18;const s=sp3(F.pos);if(s)A.tn(s,1800,1400,.06,.05,'square')}
      P.add({x:sx,y:.08,z:rnd(-.6,.6),vx:rnd(-.2,.2),vy:rnd(.3,.8),vz:rnd(-.2,.2),life:.5,color:0xff3a2a})}else fan.visible=false;
    // 3) carrega e dispara
    if(t>2.55&&t<3.05){orb.visible=true;const k=(t-2.55)/.5;orb.position.set(side.x*.82,drone?bot.position.y-.2:1.1,side.z*.82);orb.scale.setScalar(.3+k*1.4+Math.random()*.15);
      if(!S_.ch){S_.ch=1;if(!drone)play('Punch',true);const s=sp3(F.pos);if(s)A.tn(s,200,1600,.5,.08,'sawtooth')}}else orb.visible=false;
    if(!blasted&&t>=3.05){blasted=true;const s=sp3(F.pos);if(s){A.nz(s,.8,.6,'lowpass',900);A.tn(s,160,40,.7,.35,'sine');A.nz(s,.4,.2,'highpass',3000)}
      const tc=F.v&&F.v.team===1?0x3d8bff:F.v&&F.v.team===0?0xff4a3a:0x9a6bff,cols=[tc,tc,0x2b3038,0x5a626e,0xffb36b,0xe8eef5,tc];if(F.proxy)F.proxy.visible=false;vox.visible=true;
      for(let i=0;i<VN;i++){const a=Math.random()*6.28,r=rnd(0,.35);VX.push({p:new T.Vector3(Math.cos(a)*r*.6,rnd(.05,.5),Math.sin(a)*r*1.6),v:new T.Vector3(Math.cos(a)*rnd(1,4)-side.x*.5,rnd(2,6),Math.sin(a)*rnd(1,4)-side.z*.5),r:new T.Vector3(rnd(0,6),rnd(0,6),rnd(0,6)),w:rnd(-10,10)});vox.setColorAt(i,new T.Color(cols[i%cols.length]))}
      if(vox.instanceColor)vox.instanceColor.needsUpdate=true;
      for(let i=0;i<50;i++){const a=Math.random()*6.28,e=rnd(-.3,1.2);P.add({x:0,y:.35,z:0,vx:Math.cos(a)*Math.cos(e)*rnd(2,6),vy:Math.sin(e)*rnd(2,6),vz:Math.sin(a)*Math.cos(e)*rnd(2,6),grav:6,drag:1,life:rnd(.5,1.1),color:Math.random()<.5?0xffb060:0x5ad8ff})}
      if(!drone)setTimeout(()=>{if(F&&F.inst)play(Math.random()<.5?'ThumbsUp':'Dance',false)},500)}
    if(t>3.02&&t<3.3){beam.visible=true;const a=orb.position.clone(),b=new T.Vector3(0,.35,0),L=a.distanceTo(b);beam.position.copy(a).add(b).multiplyScalar(.5);beam.scale.set(1+Math.random()*.6,L,1+Math.random()*.6);beam.lookAt(b.clone().add(G.position));beam.rotateX(Math.PI/2);beam.material.opacity=1-(t-3.02)/.28}else beam.visible=false;
    if(t>3.05&&t<3.6){const k=(t-3.05)/.55;flash.material.opacity=.8*(1-k);flash.scale.setScalar(.5+k*2.2)}else flash.material.opacity=0;
    if(blasted){const sh=1-ease((t-4)/.9);for(let i=0;i<VX.length;i++){const q=VX[i];q.v.y-=9.8*dt;q.p.addScaledVector(q.v,dt);if(q.p.y<.055){q.p.y=.055;q.v.y*=-.35;q.v.x*=.7;q.v.z*=.7;q.w*=.7}q.r.x+=q.w*dt;q.r.z+=q.w*dt*.7;
        dm.position.copy(q.p);dm.rotation.set(q.r.x,q.r.y,q.r.z);dm.scale.setScalar(Math.max(.001,sh));dm.updateMatrix();vox.setMatrixAt(i,dm.matrix)}vox.instanceMatrix.needsUpdate=true;
      if((tsp-=dt)<=0&&t<4.2){tsp=.05;P.add({x:rnd(-.6,.6),y:rnd(.05,.4),z:rnd(-.6,.6),vx:0,vy:rnd(.5,1.5),vz:0,life:.4,color:0x7fe8ff})}}
    if(t>4.3&&!S_.up){S_.up=1;const s=sp3(F.pos);if(s)A.nz(s,.9,.25,'bandpass',700,1,.2)}
    P.update(dt);
  },dispose(){if(mix)mix.stopAllAction();vox.dispose&&vox.dispose()}}}};

// ---------- finalização: Portal alienígena ----------
let _swirl=null;
function swirlTex(){if(_swirl)return _swirl;const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');const gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'#000');gr.addColorStop(.55,'#2a0648');gr.addColorStop(.85,'#9b3cff');gr.addColorStop(1,'rgba(200,120,255,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);
  g.strokeStyle='rgba(230,170,255,.55)';g.lineWidth=3;for(let k=0;k<5;k++){g.beginPath();for(let i=0;i<60;i++){const u=i/60,a=k*1.2566+u*5,r=u*60;const x=64+Math.cos(a)*r,y=64+Math.sin(a)*r;i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}_swirl=new T.CanvasTexture(c);return _swirl}
FIN.portal={name:'Portal Alienígena',rar:'ápice',color:'#c56bff',look:.5,camD:4.6,camH:2.4,spin:.2,build(F){
  const G=F.g;
  const disc=mesh(F,new T.CircleGeometry(1.5,40),new T.MeshBasicMaterial({map:swirlTex(),transparent:true,depthWrite:false,side:T.DoubleSide}));disc.rotation.x=-Math.PI/2;disc.position.y=.035;disc.scale.setScalar(.001);G.add(disc);
  const ring=mesh(F,new T.TorusGeometry(1.5,.06,8,48),addMat(0x9a30ff,{opacity:.95}));ring.rotation.x=Math.PI/2;ring.position.y=.05;ring.scale.setScalar(.001);G.add(ring);
  const col=mesh(F,new T.CylinderGeometry(1.2,1.45,3,28,1,true),addMat(0x9b3cff,{opacity:0}));col.position.y=1.5;G.add(col);
  // tentáculos: correntes de bolinhas (uma malha só)
  const TN=6,SN=IS_LOW()?7:9,tg=own(F,new T.SphereGeometry(1,8,6)),tm=own(F,stdMat(0x1d0630,{emissive:0x6a12c0,emissiveIntensity:.55,flatShading:false,roughness:.35,metalness:.3}));
  const ten=new T.InstancedMesh(tg,tm,TN*SN);ten.frustumCulled=false;G.add(ten);const dm=new T.Object3D();const TD=[];for(let i=0;i<TN;i++)TD.push({a:i/TN*6.28+rnd(-.2,.2),ph:rnd(0,6),L:rnd(1.2,1.7),t0:.5+i*.1});
  const P=Parts(F,140,.17);let acc=0;
  const s=sp3(F.pos);if(s){A.tn(s,58,42,4.2,.16,'sawtooth');A.tn(s,87,60,4.2,.08,'sawtooth');A.nz(s,1.6,.15,'bandpass',500,2,.6,.3);A.nz(s,.9,.2,'bandpass',1400,3,.3,2.2);A.tn(s,400,60,.9,.08,'sine',2.2)}
  return {update(t,dt){
    const open=back((t-.05)/.6)*(1-ease((t-4.3)/.6));disc.scale.setScalar(Math.max(.001,open));ring.scale.setScalar(Math.max(.001,open));disc.rotation.z-=dt*2.2;ring.material.opacity=.7+Math.sin(t*12)*.25;
    col.material.opacity=.18*ease((t-.5)/.6)*(1-ease((t-3.6)/.8));col.rotation.y+=dt;
    const grab=ease((t-1.2)/.7),sink=ease((t-1.9)/1.9),ret=ease((t-3.2)/1.1);
    for(let i=0;i<TN;i++){const d=TD[i],up=ease((t-d.t0)/.6)*(1-ret);
      for(let j=0;j<SN;j++){const u=j/(SN-1);const ba=d.a+Math.sin(t*3+d.ph+u*3)*.35*(1-grab*.6);const r0=1.3*(1-u*.55)-grab*u*.8;const hy=u*d.L*up;
        const wx=Math.sin(t*4+d.ph+u*5)*.15*u;dm.position.set(Math.cos(ba)*Math.max(.1,r0)+wx,hy-sink*1.2*u+.05,Math.sin(ba)*Math.max(.1,r0));dm.scale.setScalar(Math.max(.001,(.15*(1-u*.7))*Math.min(1,up*1.5)));dm.rotation.set(0,0,0);dm.updateMatrix();ten.setMatrixAt(i*SN+j,dm.matrix)}}
    ten.instanceMatrix.needsUpdate=true;
    if(F.proxy){const p=F.proxy,b=F.proxyBase;p.position.y=b.y-sink*1.9;p.rotation.y=b.ry+sink*sink*5;p.scale.setScalar(b.s*(1-sink*.55));if(t>3.9)p.visible=false}
    acc+=dt*(t<4.2?40:0);while(acc>1){acc--;const a=Math.random()*6.28,r=rnd(.2,1.4);P.add({x:Math.cos(a)*r,y:.06,z:Math.sin(a)*r,vx:-Math.sin(a)*1.2,vy:rnd(.5,2.2),vz:Math.cos(a)*1.2,drag:.8,life:rnd(.6,1.3),color:Math.random()<.6?0xc56bff:0x63f7ff,fn:(p,dt)=>{p.vx-=p.x*dt*1.5;p.vz-=p.z*dt*1.5}})}
    if(t>3.8&&!F.st.pop){F.st.pop=1;for(let i=0;i<40;i++){const a=Math.random()*6.28;P.add({x:0,y:.1,z:0,vx:Math.cos(a)*rnd(1,3),vy:rnd(1,4),vz:Math.sin(a)*rnd(1,3),grav:5,life:rnd(.5,1),color:0xe7b0ff})}}
    P.update(dt);
  },dispose(){ten.dispose&&ten.dispose()}}}};

// ---------- finalização: Sopro do Dragão (coleção Dragão) ----------
// dragão low-poly feito em código: chega voando, para no ar, cospe fogo no corpo por ~2 s e vai embora
function dragonMesh(F){
  const g=new T.Group(),red=own(F,stdMat(0xa8180c,{emissive:0x2a0400,emissiveIntensity:.3})),dark=own(F,stdMat(0x7a1410)),belly=own(F,stdMat(0xffb24a,{emissive:0x4a2000,emissiveIntensity:.3})),
    horn=own(F,stdMat(0xfff0c8)),eyeM=own(F,addMat(0xfff27a,{opacity:1,blending:T.NormalBlending})),wingM=own(F,stdMat(0x6e0e08,{side:T.DoubleSide,emissive:0x3a0600,emissiveIntensity:.4}));
  const body=mesh(F,new T.IcosahedronGeometry(.55,0),red);body.scale.set(.8,.75,1.35);g.add(body);
  const bel=mesh(F,new T.IcosahedronGeometry(.45,0),belly);bel.scale.set(.62,.55,1.2);bel.position.set(0,-.18,.05);g.add(bel);
  const neck=new T.Group();neck.position.set(0,.25,.62);g.add(neck);
  const nk=mesh(F,new T.CylinderGeometry(.18,.26,.7,6),red);nk.rotation.x=-.9;nk.position.set(0,.18,.2);neck.add(nk);
  const head=new T.Group();head.position.set(0,.42,.52);neck.add(head);
  const hd=mesh(F,new T.BoxGeometry(.42,.34,.46),red);head.add(hd);
  const snout=mesh(F,new T.BoxGeometry(.32,.2,.38),red);snout.position.set(0,-.04,.38);head.add(snout);
  const jaw=new T.Group();jaw.position.set(0,-.12,.2);head.add(jaw);const jw=mesh(F,new T.BoxGeometry(.28,.08,.44),belly);jw.position.set(0,-.02,.18);jaw.add(jw);
  for(const s of [-1,1]){const h=mesh(F,new T.ConeGeometry(.06,.34,5),horn);h.position.set(s*.13,.27,-.14);h.rotation.x=-.7;h.rotation.z=-s*.25;head.add(h);
    const e=mesh(F,new T.SphereGeometry(.055,6,5),eyeM);e.position.set(s*.16,.08,.16);head.add(e);
    const n=mesh(F,new T.SphereGeometry(.03,5,4),dark);n.position.set(s*.08,.03,.58);head.add(n)}
  const spine=[];for(let i=0;i<5;i++){const sp=mesh(F,new T.ConeGeometry(.07,.2,4),dark);sp.position.set(0,.42-.02*i,.35-i*.28);sp.rotation.x=-.4;g.add(sp);spine.push(sp)}
  // cauda: correntinha de cones que balança
  const tail=[];let par=g;for(let i=0;i<5;i++){const t=new T.Group();t.position.set(0,0,i?-.32:-.62);par.add(t);const c=mesh(F,new T.ConeGeometry(.2-i*.035,.42,5),i===4?dark:red);c.rotation.x=-Math.PI/2;c.position.z=-.14;t.add(c);tail.push(t);par=t}
  const tip=mesh(F,new T.ConeGeometry(.12,.22,3),dark);tip.rotation.x=-Math.PI/2;tip.position.z=-.36;par.add(tip);
  // asas: membrana triangular + osso
  const wings=[];for(const s of [-1,1]){const w=new T.Group();w.position.set(s*.3,.28,.1);g.add(w);
    const sh=new T.Shape();sh.moveTo(0,0);sh.lineTo(1.7,.35);sh.lineTo(1.45,-.25);sh.lineTo(1.05,-.05);sh.lineTo(.8,-.55);sh.lineTo(.45,-.2);sh.lineTo(0,-.55);sh.lineTo(0,0);
    const geo=own(F,new T.ShapeGeometry(sh));const m=new T.Mesh(geo,wingM);m.rotation.x=-Math.PI/2+.55;m.scale.x=s;w.add(m);
    const bone=mesh(F,new T.CylinderGeometry(.035,.05,1.75,5),dark);bone.rotation.z=Math.PI/2;bone.position.set(s*.85,0,-.17);bone.rotation.y=s*-.2;w.add(bone);wings.push({w,s})}
  // pernas
  for(const s of [-1,1])for(const z of [.35,-.35]){const l=mesh(F,new T.CylinderGeometry(.08,.06,.4,5),red);l.position.set(s*.32,-.4,z);g.add(l)}
  g.userData={head,jaw,neck,tail,wings};return g}
FIN.dragao={name:'Sopro do Dragão',rar:'lendário',color:'#ff6a1a',look:1.8,camD:7.8,camH:2.2,spin:.1,build(F){
  const G=F.g,side=freeSpot(F,2.6);const dr=dragonMesh(F);const U=dr.userData;dr.scale.setScalar(1.15);G.add(dr);
  const hov=new T.Vector3(side.x,3.1,side.z),start=new T.Vector3(side.x*6+side.z*4,9,side.z*6-side.x*4),away=new T.Vector3(-side.x*5,12,-side.z*5);
  // fogo: cone que tremula + muitas bolinhas de fogo da boca até o corpo
  const flame=mesh(F,new T.ConeGeometry(.5,1,12,1,true),addMat(0xff7a1a,{opacity:0}));flame.visible=false;G.add(flame);
  const core=mesh(F,new T.ConeGeometry(.22,1,10,1,true),addMat(0xfff0a0,{opacity:0}));core.visible=false;G.add(core);
  const glow=mesh(F,new T.CircleGeometry(1.3,28),addMat(0xff5a0a,{opacity:0}));glow.rotation.x=-Math.PI/2;glow.position.y=.05;G.add(glow);
  const scorch=mesh(F,new T.CircleGeometry(1,24),new T.MeshBasicMaterial({color:0x140804,transparent:true,opacity:0,depthWrite:false}));scorch.rotation.x=-Math.PI/2;scorch.position.y=.03;G.add(scorch);
  const P=Parts(F,260,.3),E=Parts(F,120,.12);let acc=0,eacc=0;const mouth=new T.Vector3(),tgt=new T.Vector3(0,.35,0),tmp=new T.Vector3();
  const s0=sp3(F.pos);if(s0){A.nz(s0,1.4,.12,'bandpass',300,1,0,0);for(let i=0;i<4;i++)A.nz(s0,.3,.18,'lowpass',400,0,.02,.25+i*.35)}
  let roared=false,fired=false;
  return {update(t,dt){
    // voo: chega (0–1,6 s), paira cuspindo fogo (1,6–3,8 s), vai embora (3,8–5 s)
    if(t<1.6){const k=ease(t/1.6);dr.position.lerpVectors(start,hov,k);dr.position.y+=Math.sin(k*Math.PI)*1.2}
    else if(t<3.8){dr.position.copy(hov);dr.position.y+=Math.sin(t*3)*.12}
    else{const k=ease((t-3.8)/1.2);dr.position.lerpVectors(hov,away,k*k)}
    // olha para o corpo enquanto cospe; voando, olha para onde vai
    tmp.set(-dr.position.x,0,-dr.position.z);const yaw=Math.atan2(tmp.x,tmp.z);dr.rotation.y=t>3.8?yaw+Math.PI*ease((t-3.8)/.5):yaw;
    dr.rotation.x=t>1.4&&t<3.8?.35:t>=3.8?-.35:-.15;
    const flap=t>1.6&&t<3.8?Math.sin(t*9)*.45:Math.sin(t*14)*.75;for(const w of U.wings)w.w.rotation.z=w.s*flap;
    for(let i=0;i<U.tail.length;i++)U.tail[i].rotation.y=Math.sin(t*4-i*.7)*.25;
    const breath=t>1.75&&t<3.65;U.jaw.rotation.x=breath?.55+Math.sin(t*30)*.06:.05;U.neck.rotation.x=breath?.55:0;
    if(!roared&&t>1.5){roared=true;const s=sp3(F.pos);if(s){A.tn(s,180,70,.9,.3,'sawtooth');A.tn(s,120,50,.9,.2,'square');A.nz(s,.9,.25,'lowpass',700)}}
    if(!fired&&breath){fired=true;const s=sp3(F.pos);if(s){A.nz(s,1.9,.35,'lowpass',900,0,.05,0);A.nz(s,1.9,.15,'bandpass',2200,1,.05,0)}}
    dr.updateMatrixWorld(true);U.head.localToWorld(mouth.set(0,-.05,.62));G.worldToLocal(mouth);
    if(breath){const L=mouth.distanceTo(tgt);flame.visible=core.visible=true;for(const m of [flame,core]){m.position.copy(mouth).lerp(tgt,.5);m.scale.set(1+Math.random()*.25,L,1+Math.random()*.25);m.lookAt(tmp.copy(tgt).add(G.position));m.rotateX(-Math.PI/2)}
      flame.material.opacity=.6+Math.random()*.25;core.material.opacity=.4;
      acc+=dt*(IS_LOW()?70:120);while(acc>1){acc--;const k=Math.random();P.add({x:mouth.x,y:mouth.y,z:mouth.z,vx:(tgt.x-mouth.x)*rnd(1.6,2.2)+rnd(-.4,.4),vy:(tgt.y-mouth.y)*rnd(1.6,2.2),vz:(tgt.z-mouth.z)*rnd(1.6,2.2)+rnd(-.4,.4),life:rnd(.45,.7),color:k<.3?0xfff0a0:k<.75?0xff7a1a:0xff3a0a,floor:.05})}}
    else{flame.visible=core.visible=false}
    // corpo queimando: brilho no chão, brasas subindo, mancha preta que fica
    const burn=ease((t-1.9)/.4)*(1-ease((t-4.2)/.8));glow.material.opacity=.45*burn*(.8+Math.random()*.2);scorch.material.opacity=.75*ease((t-2)/1)*(1-ease((t-4.5)/.5));scorch.scale.setScalar(.6+ease((t-2)/1.5)*.8);
    eacc+=dt*(t>1.9&&t<4.6?40:0);while(eacc>1){eacc--;E.add({x:rnd(-.5,.5),y:rnd(.05,.6),z:rnd(-.5,.5),vx:rnd(-.2,.2),vy:rnd(1,2.4),vz:rnd(-.2,.2),sway:1.2,life:rnd(.7,1.3),color:Math.random()<.5?0xffa040:0xff5010})}
    if(F.proxy&&t>2.6){const k=ease((t-2.6)/1.6);F.proxy.scale.set(F.proxyBase.s*(1-k*.3),F.proxyBase.s*(1-k*.85),F.proxyBase.s*(1-k*.3));if(t>4.3)F.proxy.visible=false}
    P.update(dt);E.update(dt);
  }}}};

// ---------- tela de configurações: escolhe entre as finalizações e estilos do anúncio que você TEM ----------
// (os outros se compram na Loja → Finalizações / Anúncio de abates; a conta de teste libera tudo pelo Painel de teste)
let cfgSig='';
function cfgFill(){const sf=document.getElementById('sFin'),sk=document.getElementById('sKbs');if(!sf||!sk)return;
  const fins=FIN_IDS().filter(k=>ownFin(k)),kbs=Object.keys(BANNERS).filter(k=>ownKbs(k)),sig=fins.join()+'|'+kbs.join()+'|'+myFin()+'|'+(ownKbs(A.S.kbs)||'padrao');if(sig===cfgSig)return;cfgSig=sig;
  const put=(s,L,names,val)=>{s.textContent='';for(const [v,t] of L.map(k=>[k,names[k].name+' · '+names[k].rar])){const o=document.createElement('option');o.value=v;o.textContent=t;s.appendChild(o)}s.value=val};
  put(sf,fins,FIN,myFin());put(sk,kbs,BANNERS,ownKbs(A.S.kbs)||'padrao')}
function settingsUi(){
  if(document.getElementById('sFin'))return;const anchor=document.getElementById('sVoice');if(!anchor||!anchor.closest('label'))return;const lab=anchor.closest('label');
  const wrap=document.createElement('div');wrap.id='eaCfg';wrap.style.cssText='display:grid;gap:6px;margin:6px 0';
  const mk=(id,txt,on)=>{const l=document.createElement('label');l.style.cssText='display:flex;gap:8px;align-items:center;flex-wrap:wrap';l.textContent=txt+' ';const s=document.createElement('select');s.id=id;s.addEventListener('change',()=>on(s.value));s.addEventListener('focus',cfgFill);l.appendChild(s);wrap.appendChild(l);return s};
  mk('sFin','Finalização:',v=>{v=ownFin(v)||'padrao';A.S.fin=v;A.me.fin=v;A.save();if(v==='robo')loadRobo()});
  mk('sKbs','Estilo do anúncio de abates:',v=>{v=ownKbs(v)||'padrao';A.S.kbs=v;A.save();showBanner(2)});
  const hint=document.createElement('small');hint.className='whint';hint.textContent='Finalização: a skin da arma do abate manda (coleção, nível 3 da skin). Esta escolha vale quando a arma não tem finalização. Estilos do anúncio: Loja → Anúncio de abates.';wrap.appendChild(hint);
  const c=document.createElement('label');c.className='chk';const ci=document.createElement('input');ci.type='checkbox';ci.id='sFinCam';ci.checked=A.S.finCam!==false;ci.addEventListener('change',()=>{A.S.finCam=ci.checked;A.save()});c.append(ci,' Câmera da finalização no fim da rodada');wrap.appendChild(c);
  lab.after(wrap);cfgSig='';cfgFill();
}

// ---------- ganchos chamados pelo game.js ----------
const EA={
  MULTI_MS,FIN_S,BANNERS,TIERS,FIN,
  init(api){A=api;A.me.fin=myFin();try{setupDom()}catch(e){console.warn(e)}},
  valid:validFin,finOf,refreshCfg(){cfgSig='';cfgFill()},
  kill,
  // fim da rodada: devolve quantos segundos a espera depois da rodada precisa ter (0 = sem finalização)
  roundEnd(){const k=lastKill();EA.lastEnd={k:!!k,age:KL.length?Math.round(now()-KL[KL.length-1].t):-1};if(!k)return 0;return startFin(k)?FIN_S+.4:0},
  newRound(){stopFin();resetRound()},
  // fim da partida: devolve em quantos ms mostrar a tela final (0 = agora)
  matchEnd(){if(F)return Math.max(0,(FIN_S-F.t)*1000);const k=lastKill();if(!k||!startFin(k))return 0;document.body.classList.add('eaEnd');const tok=++endTok;setTimeout(()=>{if(tok===endTok)document.body.classList.remove('eaEnd')},FIN_S*1000+80);return FIN_S*1000},
  endShown(){endTok++;document.body.classList.remove('eaEnd')},
  reset(){stopFin();REC.clear();KL=[];resetRound();endTok++;document.body.classList.remove('eaEnd');if(dom.ban)dom.ban.textContent=''},
  // a cada quadro (antes de desenhar). Devolve true se a câmera da finalização está no controle
  frame(dt,camera){if(!A)return false;
    {const mf=myFin();if(A.me.fin!==mf)A.me.fin=mf}
    const vis=!!(A.mode&&A.mode!=='editor'&&myCnt>0&&A.me.alive&&!A.overlayOpen());if(vis!==cntVis){cntVis=vis;dom.cnt&&dom.cnt.classList.toggle('on',vis)}
    if(F&&!A.mode)stopFin();
    if((kbT-=dt)<=0){kbT=.5;const kh=document.getElementById('keyHud');const h=kh&&kh.offsetParent?kh.offsetHeight+6:6;if(h!==kbH){kbH=h;document.body.style.setProperty('--eaKb',h+'px')}cfgFill()}   // fica logo acima das dicas de teclas (PC)
    if(!ROBO&&!roboLoading&&A.mode&&(preT-=dt)<=0){preT=2;if(A.fighters.some(f=>finOf(f)==='robo'))loadRobo()}   // baixa o robô antes de precisar
    tickFin(dt*EA.timeScale);const on=camFin(camera,dt);
    if(on){const m=A.me.model;if(m&&m.g&&m.g.visible&&camera.position.distanceTo(_w.set(A.me.pos.x,A.me.pos.y+1,A.me.pos.z))<4)m.g.visible=false}   // não deixa o próprio boneco tampar a câmera
    return on},
  timeScale:1,step(s){for(let i=0;i<Math.round(s/(1/30));i++)tickFin(1/30)},
  // para testes e para a loja futura
  registerFinisher(id,def){FIN[id]=def},registerBanner(id,def){BANNERS[id]=def},
  banner:(tier,style)=>showBanner(tier,BANNERS[style]||null),
  play(id,f,killer){if(!f)return false;const k={vid:f.id,bid:killer?killer.id:'x',vn:f.name,bn:killer?killer.name:'Teste',fz:validFin(id)||'padrao',t:now()-1200,x:f.pos.x,y:f.pos.y,z:f.pos.z};return startFin(k)},
  stop:stopFin,preload:loadRobo,
  get state(){return {cnt:myCnt,fin:F?{id:F.id,t:+F.t.toFixed(2),proxy:!!F.proxy,cam:F.cam,v:F.k.vid,pos:[F.pos.x,F.pos.y,F.pos.z].map(v=>+v.toFixed(2)),cp:F.cp?[F.cp.x,F.cp.y,F.cp.z].map(v=>+v.toFixed(2)):null}:null,kills:KL.length,robo:!!ROBO,end:EA.lastEnd||null,rec:[...REC].map(([k,r])=>k+':'+r.n+'/'+r.life)}}
};
window.EfAbate=EA;
})();

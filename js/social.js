'use strict';
/* =====================================================================
   Mini War — social na partida
   - Nomes em cima dos bonecos (inimigo só aparece com a mira em cima e sem parede no meio)
   - Chat "Time" e "Todos" (PC: Enter escreve, Tab troca o canal; celular: botão + mensagens prontas)
   - Emojis (roda de emojis: segure U no PC; no celular, botão) + emoji rápido depois de um abate
   - Foto de perfil pequena nas mensagens (placar e abates ficam em game.js: avEl)
   Tudo o que precisa do jogo vem de window.__soc (criado no fim de game.js).
   ===================================================================== */
(function(){
let A=null,T=null,ready=false;
const $=id=>document.getElementById(id);

/* ---------------- emojis (itens cosméticos) ----------------
   tipo:'emote'. Os 8 primeiros são grátis; a loja pode vender mais depois
   (basta pôr um item aqui com gratis:false e o id em P.own.emote). */
const EMOTES=[
  {id:'feliz',tipo:'emote',nome:'Feliz',raridade:'comum',preco:0,moeda:'ouro',gratis:true},
  {id:'risada',tipo:'emote',nome:'Risada',raridade:'comum',preco:0,moeda:'ouro',gratis:true},
  {id:'legal',tipo:'emote',nome:'Estiloso',raridade:'comum',preco:0,moeda:'ouro',gratis:true},
  {id:'bravo',tipo:'emote',nome:'Bravo',raridade:'comum',preco:0,moeda:'ouro',gratis:true},
  {id:'choro',tipo:'emote',nome:'Chorando',raridade:'comum',preco:0,moeda:'ouro',gratis:true},
  {id:'coracao',tipo:'emote',nome:'Coração',raridade:'comum',preco:0,moeda:'ouro',gratis:true},
  {id:'caveira',tipo:'emote',nome:'Caveira',raridade:'comum',preco:0,moeda:'ouro',gratis:true},
  {id:'gg',tipo:'emote',nome:'GG',raridade:'comum',preco:0,moeda:'ouro',gratis:true},
];
const EMO={};for(const e of EMOTES)EMO[e.id]=e;
window.MW_EMOTES=EMOTES;   // para a loja / mochila

// desenho (estilo cartoon, igual para todos os aparelhos — não depende da fonte de emoji do celular)
function face(g,c1,c2){const gr=g.createRadialGradient(52,46,8,64,66,58);gr.addColorStop(0,c1);gr.addColorStop(1,c2);g.beginPath();g.arc(64,66,52,0,7);g.fillStyle=gr;g.fill();g.lineWidth=6;g.strokeStyle='#4a2a06';g.stroke();
  g.beginPath();g.ellipse(46,38,14,8,-.5,0,7);g.fillStyle='rgba(255,255,255,.45)';g.fill()}
function eye(g,x,y,r){g.beginPath();g.ellipse(x,y,r*.75,r,0,0,7);g.fillStyle='#3a1f05';g.fill();g.beginPath();g.arc(x+r*.25,y-r*.35,r*.3,0,7);g.fillStyle='#fff';g.fill()}
function tear(g,x,y,s){g.beginPath();g.moveTo(x,y-10*s);g.quadraticCurveTo(x+8*s,y+2*s,x,y+8*s);g.quadraticCurveTo(x-8*s,y+2*s,x,y-10*s);g.fillStyle='#5fc8ff';g.fill();g.lineWidth=2.5;g.strokeStyle='#1d6fa8';g.stroke()}
const DRAW={
  feliz(g){face(g,'#fff27a','#ffb21e');eye(g,46,56,8);eye(g,82,56,8);g.beginPath();g.moveTo(38,76);g.quadraticCurveTo(64,112,90,76);g.closePath();g.fillStyle='#6a2208';g.fill();g.lineWidth=4;g.strokeStyle='#4a2a06';g.stroke();
    g.beginPath();g.moveTo(44,79);g.quadraticCurveTo(64,86,84,79);g.lineTo(82,84);g.quadraticCurveTo(64,90,46,84);g.fillStyle='#fff';g.fill();g.beginPath();g.ellipse(64,96,11,6,0,0,7);g.fillStyle='#ff6b6b';g.fill();
    g.fillStyle='rgba(255,110,110,.45)';g.beginPath();g.ellipse(32,74,8,5,0,0,7);g.fill();g.beginPath();g.ellipse(96,74,8,5,0,0,7);g.fill()},
  risada(g){face(g,'#fff27a','#ffb21e');g.lineWidth=6;g.strokeStyle='#3a1f05';g.lineCap='round';
    g.beginPath();g.moveTo(36,56);g.lineTo(48,48);g.lineTo(58,56);g.stroke();g.beginPath();g.moveTo(70,56);g.lineTo(80,48);g.lineTo(92,56);g.stroke();
    g.beginPath();g.moveTo(34,70);g.quadraticCurveTo(64,118,94,70);g.closePath();g.fillStyle='#6a2208';g.fill();g.lineWidth=4;g.strokeStyle='#4a2a06';g.stroke();
    g.beginPath();g.moveTo(40,73);g.lineTo(88,73);g.lineTo(84,80);g.lineTo(44,80);g.fillStyle='#fff';g.fill();g.beginPath();g.ellipse(64,98,13,7,0,0,7);g.fillStyle='#ff6b6b';g.fill();
    tear(g,22,62,1.2);tear(g,106,62,1.2)},
  legal(g){face(g,'#fff27a','#ffb21e');g.fillStyle='#15161c';g.beginPath();g.moveTo(26,46);g.lineTo(102,46);g.lineTo(100,54);g.lineTo(96,54);g.quadraticCurveTo(94,72,78,72);g.quadraticCurveTo(66,72,66,56);g.lineTo(62,56);g.quadraticCurveTo(62,72,50,72);g.quadraticCurveTo(34,72,32,54);g.lineTo(28,54);g.closePath();g.fill();
    g.strokeStyle='rgba(120,200,255,.8)';g.lineWidth=3;g.beginPath();g.moveTo(38,52);g.lineTo(46,60);g.moveTo(72,52);g.lineTo(80,60);g.stroke();
    g.lineWidth=5;g.strokeStyle='#4a2a06';g.lineCap='round';g.beginPath();g.moveTo(46,90);g.quadraticCurveTo(70,100,88,84);g.stroke()},
  bravo(g){face(g,'#ff9a6a','#e0301e');g.lineWidth=7;g.strokeStyle='#3a1005';g.lineCap='round';g.beginPath();g.moveTo(32,42);g.lineTo(56,54);g.moveTo(96,42);g.lineTo(72,54);g.stroke();
    eye(g,46,62,7);eye(g,82,62,7);g.beginPath();g.moveTo(42,98);g.quadraticCurveTo(64,78,86,98);g.lineWidth=6;g.stroke();
    g.fillStyle='rgba(255,255,255,.75)';for(const [x,y] of [[104,22],[114,34]]){g.beginPath();g.arc(x,y,6,0,7);g.fill()}},
  choro(g){face(g,'#d9f0ff','#7fb6e8');g.lineWidth=5;g.strokeStyle='#243a55';g.lineCap='round';g.beginPath();g.moveTo(34,48);g.lineTo(54,42);g.moveTo(94,48);g.lineTo(74,42);g.stroke();
    eye(g,46,60,7);eye(g,82,60,7);g.beginPath();g.moveTo(44,100);g.quadraticCurveTo(64,82,84,100);g.lineWidth=6;g.stroke();
    g.fillStyle='#5fc8ff';g.globalAlpha=.9;g.fillRect(40,68,11,40);g.fillRect(77,68,11,40);g.globalAlpha=1;tear(g,45,112,1);tear(g,82,112,1)},
  coracao(g){const hp=()=>{g.beginPath();g.moveTo(64,112);g.bezierCurveTo(10,76,10,22,44,22);g.bezierCurveTo(56,22,62,30,64,38);g.bezierCurveTo(66,30,72,22,84,22);g.bezierCurveTo(118,22,118,76,64,112);g.closePath()};
    const gr=g.createLinearGradient(0,20,0,112);gr.addColorStop(0,'#ff6b8a');gr.addColorStop(1,'#d8123c');hp();g.fillStyle=gr;g.fill();g.lineWidth=6;g.strokeStyle='#6a0a1e';g.stroke();
    g.beginPath();g.ellipse(40,42,10,6,-.7,0,7);g.fillStyle='rgba(255,255,255,.6)';g.fill()},
  caveira(g){g.beginPath();g.arc(64,56,42,Math.PI*.85,Math.PI*.15);g.lineTo(92,92);g.lineTo(36,92);g.closePath();g.fillStyle='#f3f1ea';g.fill();g.lineWidth=6;g.strokeStyle='#2c2a33';g.stroke();
    g.beginPath();g.roundRect?g.roundRect(42,88,44,22,6):g.rect(42,88,44,22);g.fillStyle='#f3f1ea';g.fill();g.stroke();
    g.fillStyle='#2c2a33';g.beginPath();g.ellipse(48,60,11,13,0,0,7);g.fill();g.beginPath();g.ellipse(80,60,11,13,0,0,7);g.fill();g.beginPath();g.moveTo(64,72);g.lineTo(58,84);g.lineTo(70,84);g.fill();
    g.lineWidth=3;g.beginPath();for(const x of [53,64,75]){g.moveTo(x,92);g.lineTo(x,108)}g.stroke();g.beginPath();g.ellipse(50,34,10,6,-.5,0,7);g.fillStyle='rgba(255,255,255,.9)';g.fill()},
  gg(g){const gr=g.createLinearGradient(0,20,0,110);gr.addColorStop(0,'#b07cff');gr.addColorStop(1,'#5a2fc8');g.beginPath();if(g.roundRect)g.roundRect(10,26,108,76,22);else g.rect(10,26,108,76);g.fillStyle=gr;g.fill();g.lineWidth=6;g.strokeStyle='#2a0f66';g.stroke();
    g.font='900 54px "Chakra Petch", Arial, sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=8;g.strokeStyle='#2a0f66';g.strokeText('GG',64,66);g.fillStyle='#ffe45c';g.fillText('GG',64,66);
    g.fillStyle='#fff';for(const [x,y,r] of [[22,22,5],[108,28,4],[112,100,5]]){g.beginPath();g.moveTo(x,y-r*2);g.lineTo(x+r*.6,y-r*.6);g.lineTo(x+r*2,y);g.lineTo(x+r*.6,y+r*.6);g.lineTo(x,y+r*2);g.lineTo(x-r*.6,y+r*.6);g.lineTo(x-r*2,y);g.lineTo(x-r*.6,y-r*.6);g.fill()}},
};
const emoCanvas={},emoURL={},emoTex={};
function emoCv(id){if(emoCanvas[id])return emoCanvas[id];const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
  g.save();g.translate(64,64);g.scale(.92,.92);g.translate(-64,-64);(DRAW[id]||DRAW.feliz)(g);g.restore();emoCanvas[id]=c;return c}
function emoSrc(id){return emoURL[id]||(emoURL[id]=emoCv(id).toDataURL())}
function emoTexture(id){if(!emoTex[id]){const t=new T.CanvasTexture(emoCv(id));emoTex[id]=t}return emoTex[id]}
function emoOwned(id){const e=EMO[id];if(!e)return false;if(e.gratis)return true;const P=A.P;return !!(P&&P.own&&Array.isArray(P.own.emote)&&P.own.emote.includes(id))}
function wheelList(){const S=A.S;let L=Array.isArray(S.emoWheel)?S.emoWheel.filter(emoOwned):[];if(L.length<8)for(const e of EMOTES)if(L.length<8&&emoOwned(e.id)&&!L.includes(e.id))L.push(e.id);return L.slice(0,8)}

/* ---------------- filtro de palavrões (pt-BR, curto) ---------------- */
const BAD=['porra','caralho','krl','crl','merda','puta','puto','putaria','fdp','vsf','vtnc','tnc','pqp','buceta','bct','viado','arrombado','arrombada','otario','otaria','corno','bosta','foder','fuder','fodase','foda-se','cacete','piranha','babaca','cuzao','cuzão','cu','vagabundo','vagabunda','desgracado','desgraçado','retardado'];
const LEET={'0':'o','1':'i','3':'e','4':'a','5':'s','7':'t','@':'a','$':'s'};
function normCh(c){c=c.toLowerCase();if(LEET[c])return LEET[c];const n=c.normalize('NFD').replace(/[\u0300-\u036f]/g,'');return n.length===1?n:c}
const BADRE=new RegExp('(^|[^a-z])('+BAD.map(w=>w.split('').map(normCh).join('').replace(/[-]/g,'[- ]?')).sort((a,b)=>b.length-a.length).join('|')+')(?=$|[^a-z])','g');
function clean(t){const arr=[...t];const n=arr.map(c=>{const r=normCh(c);return r.length===1?r:' '}).join('');let out=arr.slice(),m;BADRE.lastIndex=0;
  while((m=BADRE.exec(n))){const st=m.index+m[1].length;for(let i=st;i<st+m[2].length;i++)if(out[i]!==' ')out[i]='*';if(BADRE.lastIndex===m.index)BADRE.lastIndex++}return out.join('')}
function tidy(t){return String(t==null?'':t).replace(/[\u0000-\u001f\u007f<>]/g,'').replace(/\s+/g,' ').trim().slice(0,80)}

/* ---------------- ajudas ---------------- */
const QUICK=['Vamos A','Vamos B','Preciso de ajuda','Boa!','Recuar','Obrigado','Cuidado!','Vem comigo!'];
const TEAMCOL=['#ff7b6b','#6bc0ff'];
const inMatch=()=>!!A.mode&&A.mode!=='editor';
const teamOn=()=>A.teamMode()&&A.me.team>=0;
function isAlly(f){return f!==A.me&&A.teamMode()&&A.me.team>=0&&f.team===A.me.team}
function nameCol(f){return A.teamMode()&&f.team>=0?TEAMCOL[f.team]:f===A.me?'#ffd23a':'#ffd27a'}
function chatPref(){const v=A.S.chatMode;return v==='off'||v==='team'?v:'all'}

/* ---------------- interface (criada aqui para não mexer no HTML) ---------------- */
const CSS=`
#socBtns{position:fixed;left:calc(10px + env(safe-area-inset-left));top:calc(192px + env(safe-area-inset-top));display:none;flex-direction:column;gap:6px;pointer-events:auto;z-index:4}
body.inmatch #socBtns{display:flex}
#socBtns button{width:38px;height:38px;border-radius:50%;border:2px solid var(--amb,#ffc23a);background:rgba(20,14,4,.6);color:var(--amb,#ffc23a);display:grid;place-items:center;padding:0;cursor:pointer;touch-action:manipulation}
#socBtns button svg{width:22px;height:22px}#socBtns button img{width:28px;height:28px}
#socBtns button.pulse{animation:socPulse .6s ease-in-out infinite alternate;background:rgba(90,60,0,.85)}
@keyframes socPulse{to{transform:scale(1.15);box-shadow:0 0 14px #ffd23a}}
body.desk #socBtns{display:none!important}
#chatBtn{display:none!important}#chatMenu{display:none!important}
#chatLog{position:absolute;left:calc(12px + env(safe-area-inset-left));bottom:150px;width:min(400px,44vw);display:flex;flex-direction:column;gap:2px;pointer-events:none;font-size:13px;font-weight:600;z-index:3}
body:not(.desk) #chatLog{left:calc(128px + env(safe-area-inset-left));top:calc(150px + env(safe-area-inset-top));bottom:auto;width:min(300px,30vw);font-size:12px}
#chatLog .cl{display:flex;align-items:center;gap:4px;background:rgba(0,0,0,.42);padding:2px 7px;border-radius:6px;color:#f4f8fa;text-shadow:0 1px 2px #000;transition:opacity .6s;overflow:hidden;word-break:break-word}
#chatLog .cl.old{opacity:0}#chatLog.open .cl.old{opacity:.85}
#chatLog .cl .ch{font-size:10px;font-weight:800;padding:0 4px;border-radius:4px;background:rgba(255,255,255,.15);flex:none}
#chatLog .cl .ch.t{background:rgba(70,200,120,.35);color:#c9ffd9}
#chatLog .cl b{flex:none}#chatLog .cl span.tx{min-width:0}
#chatLog .cl img.av,#feed img.av,#board img.av{width:16px;height:16px;border-radius:50%;object-fit:cover;background:rgba(255,255,255,.15);flex:none;vertical-align:-3px;margin-right:3px}
#feed img.av{margin:0 3px 0 0}#feed b img.av{margin-left:3px}
img.av.avf{box-shadow:0 0 0 1.5px #ffd23a}
#chatLog .cl img.em{width:26px;height:26px;flex:none}
#chatBox{position:fixed;left:calc(12px + env(safe-area-inset-left));bottom:104px;width:min(420px,46vw);display:none;flex-direction:column;gap:6px;pointer-events:auto;z-index:5;background:rgba(6,16,20,.9);border:1px solid rgba(255,255,255,.15);border-radius:12px;padding:8px}
body:not(.desk) #chatBox{left:auto;right:calc(10px + env(safe-area-inset-right));top:calc(56px + env(safe-area-inset-top));bottom:auto;width:min(440px,52vw)}
body:not(.desk) #chatBox .qk button{padding:6px 8px;font-size:12.5px}
#chatBox.show{display:flex}
#chatBox .row{display:flex;gap:6px;align-items:center}
#chatBox .tab{font:inherit;font-size:13px;font-weight:800;border-radius:8px;padding:6px 12px;border:2px solid rgba(255,255,255,.2);background:#0d1f24;color:#cfe;cursor:pointer}
#chatBox .tab.on{background:#ffd23a;color:#201400;border-color:#ffd23a}#chatBox .tab:disabled{opacity:.35}
#chatBox .hint{margin-left:auto;font-size:11px;color:#9bb}
#chatBox input{flex:1;min-width:0;font:inherit;font-size:15px;padding:8px 10px;border-radius:8px;border:2px solid rgba(255,255,255,.25);background:#081316;color:#fff;outline:none}
#chatBox input:focus{border-color:#ffd23a}
#chatBox .send{font:inherit;font-weight:800;padding:8px 12px;border-radius:8px;border:0;background:#ffd23a;color:#201400;cursor:pointer}
#chatBox .close{font:inherit;font-weight:800;width:34px;height:34px;border-radius:8px;border:2px solid rgba(255,255,255,.2);background:#0d1f24;color:#fff;cursor:pointer}
#chatBox .qk{display:grid;grid-template-columns:1fr 1fr;gap:5px}
#chatBox.typing .qk{display:none}
#chatBox .qk button{font:inherit;font-size:13px;font-weight:700;color:#eaf6f8;background:#0d1f24;border:2px solid rgba(255,255,255,.18);border-radius:8px;padding:7px 8px;text-align:left;cursor:pointer}
#chatBox .qk button:active{background:#ffd23a;color:#201400}
#chatBox .qk kbd{font-size:10px;opacity:.7;margin-right:4px}
body:not(.desk) #chatBox .qk kbd{display:none}
#emoWheel{position:fixed;left:50%;top:50%;width:300px;height:300px;margin:-150px 0 0 -150px;border-radius:50%;display:none;z-index:5;pointer-events:auto;
  background:radial-gradient(circle,rgba(10,20,26,.2) 0 52px,rgba(10,20,26,.78) 53px 146px,transparent 147px);border:0}
#emoWheel.show{display:block}
#emoWheel .sl{position:absolute;width:74px;height:74px;margin:-37px 0 0 -37px;border-radius:50%;display:grid;place-items:center;transition:transform .08s,background .08s;cursor:pointer;touch-action:manipulation}
#emoWheel .sl img{width:60px;height:60px;pointer-events:none}
#emoWheel .sl.on{background:rgba(255,210,58,.3);transform:scale(1.18);box-shadow:0 0 0 3px #ffd23a}
#emoWheel .mid{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:100px;text-align:center;font-size:13px;font-weight:800;color:#fff;text-shadow:0 1px 3px #000;pointer-events:none}
#emoWheel .mid small{display:block;font-size:10px;color:#cde;font-weight:600}
#emoQuick{position:fixed;left:50%;bottom:30%;transform:translateX(-50%);display:none;gap:10px;align-items:center;pointer-events:auto;z-index:5;background:rgba(6,16,20,.7);padding:6px 10px;border-radius:30px;animation:emqIn .25s ease-out}
#emoQuick.show{display:flex}
#emoQuick button{width:52px;height:52px;border-radius:50%;border:2px solid rgba(255,210,58,.6);background:rgba(0,0,0,.35);padding:0;display:grid;place-items:center;cursor:pointer;touch-action:manipulation}
#emoQuick button img{width:42px;height:42px;pointer-events:none}
#emoQuick span{font-size:12px;font-weight:800;color:#ffd23a;white-space:nowrap}
@keyframes emqIn{from{opacity:0;transform:translate(-50%,10px)}}
`;
let logEl,boxEl,inputEl,tabT,tabA,wheelEl,quickEl,btnChat,btnEmo;
function buildUI(){
  const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
  const hud=$('hud')||document.body;
  logEl=document.createElement('div');logEl.id='chatLog';logEl.setAttribute('aria-live','polite');hud.append(logEl);
  boxEl=document.createElement('div');boxEl.id='chatBox';
  boxEl.innerHTML='<div class="row"><button type="button" class="tab" data-c="t">Time</button><button type="button" class="tab" data-c="a">Todos</button><span class="hint"></span><button type="button" class="close" aria-label="Fechar chat">✕</button></div>'+
    '<div class="row"><input type="text" maxlength="80" autocomplete="off" enterkeyhint="send" placeholder="Escreva e aperte Enter…" aria-label="Mensagem"><button type="button" class="send">Enviar</button></div><div class="qk"></div>';
  document.body.append(boxEl);inputEl=boxEl.querySelector('input');[tabT,tabA]=boxEl.querySelectorAll('.tab');
  const qk=boxEl.querySelector('.qk');QUICK.forEach((m,i)=>{const b=document.createElement('button');b.type='button';b.innerHTML='<kbd>'+(i+1)+'</kbd>';b.append(m);b.addEventListener('click',e=>{e.stopPropagation();sendQuick(i)});qk.append(b)});
  tabT.addEventListener('click',()=>setCh('t',1));tabA.addEventListener('click',()=>setCh('a',1));
  boxEl.querySelector('.close').addEventListener('click',()=>openChat(false));
  boxEl.querySelector('.send').addEventListener('click',()=>{sendTyped();if(!A.isTouch)openChat(false)});
  for(const ev of ['pointerdown','touchstart','mousedown'])boxEl.addEventListener(ev,e=>e.stopPropagation());
  wheelEl=document.createElement('div');wheelEl.id='emoWheel';wheelEl.innerHTML='<div class="mid"></div>';document.body.append(wheelEl);
  wheelEl.addEventListener('pointerdown',e=>{e.stopPropagation();const s=e.target.closest('.sl');if(s){WH.sel=+s.dataset.i;wheelPick()}else if(e.target===wheelEl&&A.isTouch)wheelClose()});
  wheelEl.addEventListener('pointermove',e=>{if(document.pointerLockElement)return;const s=e.target.closest('.sl');if(s)wheelHi(+s.dataset.i)});
  quickEl=document.createElement('div');quickEl.id='emoQuick';document.body.append(quickEl);
  quickEl.addEventListener('pointerdown',e=>{e.stopPropagation();const b=e.target.closest('button');if(b){sendEmote(b.dataset.e);quickHide()}});
  const sb=document.createElement('div');sb.id='socBtns';
  sb.innerHTML='<button type="button" id="socChat" aria-label="Chat"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-5 4v-4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/></svg></button><button type="button" id="socEmo" aria-label="Emojis"><img alt=""></button>';
  document.body.append(sb);btnChat=$('socChat');btnEmo=$('socEmo');btnEmo.querySelector('img').src=emoSrc('feliz');
  btnChat.addEventListener('click',e=>{e.stopPropagation();openChat(boxEl.classList.contains('show')?false:'quick')});
  btnEmo.addEventListener('click',e=>{e.stopPropagation();if(WH.open)wheelClose();else wheelOpen(false)});
  for(const b of [btnChat,btnEmo])for(const ev of ['pointerdown','touchstart'])b.addEventListener(ev,e=>e.stopPropagation());
  document.addEventListener('pointerdown',e=>{if(boxEl.classList.contains('show')&&!boxEl.contains(e.target))openChat(false)},true);
  // configurações: chat ligado / só time / desligado
  const cfg=$('cfg'),fps=$('sFps');
  if(cfg&&fps&&!$('sChat')){const l=document.createElement('label');l.className='chk';l.innerHTML='Chat na partida <select id="sChat"><option value="all">Time e Todos</option><option value="team">Só do meu time</option><option value="off">Desligado</option></select>';
    fps.closest('label').after(l);const sel=$('sChat');sel.value=chatPref();sel.addEventListener('change',()=>{A.S.chatMode=sel.value;A.save();if(sel.value==='off'){logEl.textContent=''}})}
}

/* ---------------- chat ---------------- */
let CH='t',CHP='t';let chatOpen=false,chatTyping=false;
const sent=[];
function setCh(c,user){if(user)CHP=c;if(c==='t'&&!teamOn())c='a';CH=c;tabT.classList.toggle('on',c==='t');tabA.classList.toggle('on',c==='a');inputEl.placeholder=c==='t'?'Mensagem para o seu time…':'Mensagem para todos…'}
function openChat(how){
  if(!ready)return;
  if(how&&!inMatch())return;if(how&&chatPref()==='off'){toast('O chat está desligado nas Configurações');return}
  if(!how){if(!chatOpen)return;chatOpen=chatTyping=false;boxEl.classList.remove('show');logEl.classList.remove('open');logEl.style.bottom='';try{inputEl.blur()}catch(e){}
    if(!A.isTouch&&A.me.alive&&!A.overlayOpen()&&inMatch())A.lockMouse();return}
  chatOpen=true;boxEl.classList.add('show');boxEl.classList.toggle('typing',how==='type'&&!A.isTouch);/* PC escrevendo: sem a lista de prontas */logEl.classList.add('open');tabT.disabled=!teamOn();setCh(CHP);
  boxEl.querySelector('.hint').textContent=A.isTouch?'':'Tab troca · Esc fecha';
  if(!A.isTouch)logEl.style.bottom=(104+boxEl.offsetHeight+6)+'px';   // PC: as mensagens ficam em cima da caixa
  if(how==='type'){chatTyping=true;A.clearInput();A.unlock();inputEl.value='';inputEl.focus()}else chatTyping=false;   // mensagens prontas: no PC o mouse continua preso e dá para andar
}
function canSend(){const n=performance.now();while(sent.length&&n-sent[0]>6000)sent.shift();if(sent.length>=4||(sent.length&&n-sent[sent.length-1]<800)){toast('Calma! Espere um pouco para mandar outra mensagem.');return false}sent.push(n);return true}
function sendTyped(){const t=clean(tidy(inputEl.value));inputEl.value='';if(!t)return;if(!canSend())return;say(A.me,CH,t,-1)}
function sendQuick(i){if(!QUICK[i]||!canSend())return;say(A.me,teamOn()?CH:'a',QUICK[i],i);if(A.isTouch||!chatTyping)openChat(false)}
// manda uma mensagem de f (eu ou um bot do anfitrião/offline)
function say(f,ch,text,q){if(ch==='t'&&!(A.teamMode()&&f.team>=0))ch='a';if(q<0)text=clean(tidy(text));if(!text)return;
  const m={t:'cm',id:f.id,ch,m:text,q};show(f,ch,text);
  if(A.mode==='mp')route(m,null,f)}
// online: o anfitrião só entrega mensagem do time para quem é do mesmo time
function route(m,from,sender){const N=A.NET;if(!N.peer)return;
  if(!N.host){if(from==null)A.netSend(m);return}
  for(const [id,c] of N.conns){if(id===from||!c.open)continue;if(m.ch==='t'){const r=A.fighterById(id);if(!r||!sender||r.team!==sender.team)continue}try{c.send(m)}catch(e){}}}
const lastIn=new Map();
function rateOk(id,gap,max){const n=performance.now();let L=lastIn.get(id);if(!L){L=[];lastIn.set(id,L)}while(L.length&&n-L[0]>6000)L.shift();if(L.length>=max||(L.length&&n-L[L.length-1]<gap))return false;L.push(n);return true}
function show(f,ch,text,emo){
  const P=chatPref();if(f!==A.me&&(P==='off'||(P==='team'&&ch!=='t')))return;
  const el=document.createElement('div');el.className='cl';
  const tag=document.createElement('span');tag.className='ch'+(ch==='t'?' t':'');tag.textContent=ch==='t'?'Time':'Todos';
  const nm=document.createElement('b');nm.style.color=nameCol(f);nm.textContent=(f===A.me?'Você':f.name)+':';
  el.append(tag,A.avEl(f),nm);
  if(emo){const im=document.createElement('img');im.className='em';im.src=emoSrc(emo);im.alt=EMO[emo]?EMO[emo].nome:'';el.append(im)}
  else{const tx=document.createElement('span');tx.className='tx';tx.textContent=text;el.append(tx)}
  logEl.append(el);while(logEl.children.length>8)logEl.firstChild.remove();
  setTimeout(()=>el.classList.add('old'),emo?5000:9000);
}
let toastT=0;
function toast(t){const el=$('sub');if(!el)return;el.textContent=t;try{el.style.opacity=1}catch(e){}toastT=performance.now()}

/* ---------------- emojis: balão em cima do boneco ---------------- */
const BUB=new Map();   // fighter -> {sp,t}
const EMO_T=2.5;
function bubble(f,id){let b=BUB.get(f);
  if(!b){const sp=new T.Sprite(new T.SpriteMaterial({map:emoTexture(id),transparent:true,depthWrite:false}));sp.renderOrder=6;sp.visible=false;A.scene.add(sp);b={sp,t:0,sc:null};BUB.set(f,b)}
  if(b.sp.parent!==A.scene)A.scene.add(b.sp);
  b.sp.material.map=emoTexture(id);b.sp.material.needsUpdate=true;b.t=EMO_T;b.sp.visible=true}
const lastEmo=new Map();
function sendEmote(id){if(!ready||!inMatch()||!EMO[id]||!emoOwned(id))return;const f=A.me;if(!f.alive&&A.mode==='mp'&&!A.teamMode()){}
  const n=performance.now();if(n-(lastEmo.get(f)||0)<1200)return;lastEmo.set(f,n);
  A.S.emoLast=id;emote(f,id);if(A.mode==='mp')A.netSend({t:'em',id:f.id,e:id})}
function emote(f,id){if(!f)return;if(f.alive)bubble(f,id);show(f,'a','',id);if(f===A.me&&btnEmo)btnEmo.querySelector('img').src=emoSrc(id)}
function bubbleTick(dt){
  if(!BUB.size)return;const cam=A.camera,fl=A.fighters;
  for(const [f,b] of BUB){
    if(b.t<=0){if(b.sp.visible)b.sp.visible=false;if(!fl.includes(f)){A.scene.remove(b.sp);b.sp.material.dispose();BUB.delete(f)}continue}
    b.t-=dt;const vis=f.alive&&f.model&&f.model.g.visible&&!(f.invis>0)&&b.t>0;b.sp.visible=vis;if(!vis)continue;
    const age=EMO_T-b.t,k=age<.18?age/.18*1.25:age<.3?1.25-(age-.18)/.12*.25:1,fade=b.t<.35?b.t/.35:1;
    const s=1.15*k;b.sp.scale.set(s,s,1);b.sp.material.opacity=fade;
    b.sp.position.set(f.pos.x,f.pos.y+2.95+Math.min(age,.4)*.5+Math.sin(age*5)*.04,f.pos.z);
    if(f===A.me&&cam.position.distanceToSquared(b.sp.position)<2.6)b.sp.visible=false;   // primeira pessoa: o próprio balão não tampa a tela
  }
}

/* ---------------- roda de emojis ---------------- */
const WH={open:false,sel:-1,mx:0,my:0,key:false,t0:0,list:[]};
function wheelOpen(byKey){if(!inMatch()||A.overlayOpen())return;WH.list=wheelList();WH.open=true;WH.key=byKey;WH.sel=-1;WH.mx=WH.my=0;WH.t0=performance.now();
  quickHide();
  wheelEl.querySelectorAll('.sl').forEach(s=>s.remove());const n=WH.list.length;
  WH.list.forEach((id,i)=>{const a=-Math.PI/2+i/n*Math.PI*2,s=document.createElement('div');s.className='sl';s.dataset.i=i;s.style.left=(150+Math.cos(a)*100)+'px';s.style.top=(150+Math.sin(a)*100)+'px';const im=document.createElement('img');im.src=emoSrc(id);im.alt=EMO[id].nome;s.append(im);wheelEl.append(s)});
  wheelHi(-1);wheelEl.classList.add('show');if(A.isTouch)A.clearInput()}
function wheelHi(i){WH.sel=i;wheelEl.querySelectorAll('.sl').forEach(s=>s.classList.toggle('on',+s.dataset.i===i));const id=WH.list[i];
  wheelEl.querySelector('.mid').innerHTML=id?'':(A.isTouch?'Toque num emoji':'Mova o mouse e solte<small>ou clique</small>');if(id){const m=wheelEl.querySelector('.mid');m.textContent=EMO[id].nome}}
function wheelPick(){const id=WH.list[WH.sel];wheelClose();if(id)sendEmote(id)}
function wheelClose(){WH.open=false;wheelEl.classList.remove('show')}
function wheelMove(dx,dy){WH.mx+=dx;WH.my+=dy;const L=Math.hypot(WH.mx,WH.my);if(L>90){WH.mx*=90/L;WH.my*=90/L}if(L<25)return;
  const n=WH.list.length;let a=Math.atan2(WH.my,WH.mx)+Math.PI/2;if(a<0)a+=Math.PI*2;const i=Math.round(a/(Math.PI*2)*n)%n;if(i!==WH.sel)wheelHi(i)}

/* ---------------- emoji rápido depois de um abate ---------------- */
let quickT=0;
function quickShow(){if(!quickEl)return;const fav=[A.S.emoLast,'risada','gg','legal','feliz'].filter((v,i,a)=>v&&emoOwned(v)&&a.indexOf(v)===i).slice(0,3);
  quickEl.textContent='';for(const id of fav){const b=document.createElement('button');b.type='button';b.dataset.e=id;b.setAttribute('aria-label',EMO[id].nome);const im=document.createElement('img');im.src=emoSrc(id);im.alt='';b.append(im);quickEl.append(b)}
  if(!A.isTouch){quickEl.textContent='';const s=document.createElement('span');s.textContent='Aperte '+A.keyName(A.KEYB('emote'))+' para mandar um emoji';const im=document.createElement('img');im.src=emoSrc(fav[0]);im.style.cssText='width:26px;height:26px';quickEl.append(im,s)}
  quickEl.classList.add('show');quickT=3;if(btnEmo)btnEmo.classList.add('pulse')}
function quickHide(){quickT=0;if(quickEl)quickEl.classList.remove('show');if(btnEmo)btnEmo.classList.remove('pulse')}

/* ---------------- bots: de vez em quando mandam algo (discreto) ---------------- */
let botT=0;
function botChance(f,kind){if(!A.isAuthority()||!f||f.kind!=='bot'||f.dummy)return;const n=performance.now();if(n-botT<14000)return;
  if(kind==='kill'&&Math.random()<.14){botT=n;const id=['risada','gg','legal','feliz'][Math.random()*4|0];emote(f,id);if(A.mode==='mp')A.netSend({t:'em',id:f.id,e:id})}
  else if(kind==='died'&&A.teamMode()&&Math.random()<.07){botT=n;say(f,'t',Math.random()<.5?'Cuidado!':'Preciso de ajuda',-1)}}

/* ---------------- nomes em cima dos bonecos ----------------
   Padrão de jogo competitivo (como no Valorant): o nome do INIMIGO só aparece quando a mira está
   em cima dele e não há parede no meio (e some meio segundo depois). Aliados: nome pequeno,
   que aparece até atrás da parede (só aliado). */
const _o=new THREE.Vector3(),_d=new THREE.Vector3(),_v=new THREE.Vector3(),_h=new THREE.Vector3(),_e=new THREE.Vector3();
let tagLast=0;
function styleTag(f,ally){const l=f.label;if(!l||f._tagAlly===ally&&f._tagL===l)return;f._tagAlly=ally;f._tagL=l;
  l.material.depthTest=!ally;l.renderOrder=ally?5:0;if(ally)l.scale.set(1.55,.39,1);else l.scale.set(1.5,.375,1)}
function aimAt(f,eye){
  // ponto do corpo (dos pés à cabeça) mais perto do raio da mira
  _v.set(f.pos.x-_o.x,f.pos.y+1.0-_o.y,f.pos.z-_o.z);let t=_v.dot(_d);if(t<.8||t>65)return false;
  const hy=Math.min(f.pos.y+1.85,Math.max(f.pos.y+.2,_o.y+_d.y*t));_v.y=hy-_o.y;t=_v.dot(_d);
  const perp2=_v.lengthSq()-t*t,r=.55+t*.012;if(perp2>r*r)return false;
  // sem parede no meio (da câmera ou do olho do boneco)
  _h.set(f.pos.x,f.pos.y+(f.stance===2?.45:f.stance===1?1.0:1.45),f.pos.z);if(A.seeLos(_o,_h)||A.seeLos(eye,_h))return true;
  _h.y=f.pos.y+.8;return A.seeLos(_o,_h)||A.seeLos(eye,_h)}
function tagTick(){const tm=performance.now()/1000;if(tm-tagLast<.1)return;tagLast=tm;
  const cam=A.camera,me=A.me,spec=!me.alive?A.SPEC.f:null;cam.getWorldDirection(_d);_o.copy(cam.position);const vw=spec||me;_e.set(vw.pos.x,vw.pos.y+(vw.eye||1.6),vw.pos.z);
  for(const f of A.fighters){if(f===me||!f.label)continue;
    if(f.dummy||f===spec){f.tagOn=false;continue}
    const ally=isAlly(f);styleTag(f,ally);
    if(ally){f.tagOn=true;continue}
    if(f.alive&&f.model.g.visible&&!(f.invis>0)&&aimAt(f,_e))f._tagT=tm+.5;
    f.tagOn=(f._tagT||0)>tm&&f.alive}
}

/* ---------------- teclado e mouse ---------------- */
function onKey(e){
  if(!ready)return;const C=e.code;
  if(chatTyping&&e.target===inputEl){
    e.stopImmediatePropagation();
    if(e.key==='Enter'){e.preventDefault();sendTyped();openChat(false)}
    else if(e.key==='Escape'){e.preventDefault();openChat(false)}
    else if(e.key==='Tab'){e.preventDefault();if(teamOn())setCh(CH==='t'?'a':'t',1)}
    return}
  if(A.keyWait||e.target.tagName==='INPUT'||e.target.tagName==='SELECT'||e.target.tagName==='TEXTAREA')return;
  if(!inMatch()||A.overlayOpen())return;
  if(chatOpen&&!chatTyping){
    if(/^Digit[1-8]$/.test(C)){e.preventDefault();e.stopImmediatePropagation();sendQuick(+C.slice(5)-1);return}
    if(C==='Escape'){e.stopImmediatePropagation();openChat(false);return}
    if(C==='Tab'){e.preventDefault();e.stopImmediatePropagation();if(teamOn())setCh(CH==='t'?'a':'t',1);return}
  }
  if(C===A.KEYB('chatTxt')){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)openChat('type');return}
  if(C===A.KEYB('chat')&&(A.mode==='mp'||C!=='KeyV')){   // offline o V é "olhar em volta"
e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)openChat(chatOpen?false:'quick');return}
  if(C===A.KEYB('emote')){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat&&!WH.open)wheelOpen(true);return}
  if(WH.open&&C==='Escape'){e.stopImmediatePropagation();wheelClose()}
}
function onKeyUp(e){if(!ready)return;if(e.code===A.KEYB('emote')&&WH.open&&WH.key){e.stopImmediatePropagation();
  if(WH.sel>=0)wheelPick();else{const quick=performance.now()-WH.t0<260;wheelClose();if(quick)sendEmote(A.S.emoLast&&emoOwned(A.S.emoLast)?A.S.emoLast:'feliz')}}}
function onMove(e){if(!WH.open)return;if(document.pointerLockElement){e.stopImmediatePropagation();wheelMove(e.movementX||0,e.movementY||0)}}
function onDown(e){if(!WH.open||A.isTouch)return;if(e.target.closest&&e.target.closest('#emoWheel')&&!document.pointerLockElement)return;e.stopImmediatePropagation();e.preventDefault();if(WH.sel>=0)wheelPick();else wheelClose()}

/* ---------------- ligações com o jogo ---------------- */
let inM=null,posT=0;
// celular: botões de chat/emoji logo abaixo do minimapa (ele muda de tamanho e pode ser movido)
function placeBtns(){const mm=$('mm'),sb=$('socBtns');if(!mm||!sb)return;const r=mm.getBoundingClientRect();if(r.width>20&&r.bottom<innerHeight*.6){sb.style.left=Math.max(6,r.left)+'px';sb.style.top=(r.bottom+6)+'px'}else{sb.style.left='';sb.style.top=''}}
function frame(dt){if(!ready)return;
  const im=inMatch();if(im!==inM){inM=im;document.body.classList.toggle('inmatch',im);if(!im){logEl.textContent='';quickHide()}}
  if(!im){if(WH.open)wheelClose();if(chatOpen)openChat(false);return}
  if(A.isTouch&&(posT-=dt)<=0){posT=2;placeBtns()}
  tagTick();bubbleTick(dt);
  if(quickT>0){quickT-=dt;if(quickT<=0||!A.me.alive&&A.isTouch)quickHide()}
  if(WH.open&&(!inMatch()||A.overlayOpen()))wheelClose();
  if(chatOpen&&(!inMatch()||A.overlayOpen()))openChat(false);
}
function onNet(d,from){
  if(d.t==='em'){const id=A.str(d.id,64),f=A.fighterById(id);if(!f||f===A.me||!EMO[d.e])return;
    if(A.NET.host&&from!=null&&id!==from)return;
    if(!rateOk('e'+id,900,5))return;emote(f,d.e);return}
  if(d.t==='cm'){const id=A.str(d.id,64),f=A.fighterById(id);if(!f||f===A.me)return;const ch=d.ch==='t'?'t':'a';
    if(A.NET.host&&from!=null&&id!==from)return;          // ninguém manda mensagem no nome de outro
    if(!rateOk('c'+id,500,6))return;
    const q=A.num(d.q,-1,QUICK.length-1)|0,text=q>=0?QUICK[q]:clean(tidy(d.m));if(!text)return;
    const m={t:'cm',id,ch,m:text,q};
    if(A.NET.host)route(m,from,f);
    if(ch==='t'&&!(A.teamMode()&&f.team>=0&&f.team===A.me.team))return;   // mensagem de time de outro time: não mostra
    show(f,ch,text)}
}
function onKill(bid,vid){if(!ready)return;const me=A.me;
  if(bid===me.id&&vid!==me.id&&inMatch())quickShow();
  if(bid&&bid!==vid)botChance(A.fighterById(bid),'kill');
  const v=A.fighterById(vid);if(v&&v!==me)botChance(v,'died')}
function busy(){return chatOpen||WH.open}
function init(api){if(ready)return;A=api;T=api.T;buildUI();ready=true;
  addEventListener('keydown',onKey,true);addEventListener('keyup',onKeyUp,true);
  document.addEventListener('mousemove',onMove,true);addEventListener('mousedown',onDown,true);
  setCh('t')}
window.SOCIAL={init,frame,onNet,onKill,busy,openChat,emote:sendEmote,EMOTES,clean,
  // para testes
  _say:(t,ch)=>{CH=ch||CH;inputEl.value=t;sendTyped()},_quick:sendQuick,get _wheel(){return WH},_botSay:(f,ch,t)=>say(f,ch,t,-1)};
if(window.__soc)init(window.__soc);
})();

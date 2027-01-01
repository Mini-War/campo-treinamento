// Tela de início do Mini War: logo, barra de carregamento real e "Toque para começar".
// Roda antes do three.js e do game.js (arquivo pequeno, sem dependências).
// Preparada para um passo de login no futuro: veja MWTitle.login abaixo.
'use strict';
(function(){
  const el=document.getElementById('title');if(!el)return;
  const Q=new URLSearchParams(location.search);
  const $=id=>document.getElementById(id);
  const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0&&!matchMedia('(pointer:fine)').matches;
  // login: só aparece com a flag ligada (o login de verdade vem depois, com servidor)
  const loginOn=Q.get('login')==='1'||(()=>{try{return localStorage.getItem('mw_login')==='1'}catch(e){return false}})()||window.MW_LOGIN===true;
  // pular a tela: ?skipintro=1, testes automáticos, ou voltou há pouco tempo nesta mesma aba
  const recent=(()=>{try{const t=+sessionStorage.getItem('mw_title_t');return t>0&&Date.now()-t<20*60e3}catch(e){return false}})();
  const skip=!Q.has('intro')&&(Q.get('skipintro')==='1'||navigator.webdriver===true||recent);
  const API=window.MWTitle={skipped:skip,loginEnabled:loginOn,user:null,
    // ganchos para o futuro login: MWTitle.providers.google = async () => ({id,name}) ; onStart recebe o usuário (ou null = convidado)
    providers:{},onStart:[],start:null};
  if(skip){el.remove();window.__titleOn=false;return}
  window.__titleOn=true;

  // versão: vem do ?v= do game.js (muda a cada publicação)
  {const s=[...document.scripts].find(x=>/game\.js/.test(x.src))||document.querySelector('script[src*="game.js"]');
   const src=s?s.src:'';const m=/[?&]v=(\d{8})(\d{4})?/.exec(src)||/[?&]v=(\d{8})(\d{4})?/.exec(document.querySelector('link[href*="title.css"]')?.href||'');
   $('tVer').textContent=m?'v'+m[1].slice(0,4)+'.'+m[1].slice(4,6)+'.'+m[1].slice(6,8)+(m[2]?'.'+m[2]:''):''}
  $('tTap').textContent=touch?'Toque para começar':'Clique para começar';

  // ---- barra de carregamento ----
  // 1ª parte (35%): arquivos de código (.js) baixados. 2ª parte (65%): modelos e texturas pedidos pelo jogo (THREE.DefaultLoadingManager).
  let shown=0,codeReady=false,assetsDone=false,hooked=false,aL=0,aT=0,t0=performance.now();
  const bar=$('tBarI'),txt=$('tLoadTxt');
  function codeFrac(){let tot=0,done=0;for(const s of document.querySelectorAll('script[src]')){if(/title\.js/.test(s.src))continue;tot++}
    try{for(const e of performance.getEntriesByType('resource'))if(e.initiatorType==='script'&&!/title\.js/.test(e.name)&&e.responseEnd>0)done++}catch(e){}
    return Math.min(1,done/Math.max(tot,10))}
  function hook(){if(hooked||!window.THREE||!THREE.DefaultLoadingManager)return;hooked=true;const M=THREE.DefaultLoadingManager;
    const p0=M.onProgress,l0=M.onLoad,s0=M.onStart;
    M.onStart=function(u,l,t){aL=l;aT=t;if(s0)s0.apply(this,arguments)};
    M.onProgress=function(u,l,t){aL=l;aT=t;if(p0)p0.apply(this,arguments)};
    M.onLoad=function(){aL=aT;if(codeReady)assetsDone=true;if(l0)l0.apply(this,arguments)}}
  function tick(){if(!el.isConnected)return;hook();
    if(!codeReady&&window.__game){codeReady=true;ready()}
    let f=codeReady?.35:.35*codeFrac();
    if(codeReady){f+=aT>0?.65*aL/aT:0;if(aT>0&&aL>=aT&&performance.now()-readyAt>600)assetsDone=true;if(assetsDone)f=1}
    // depois de 25 s carregando, não prende ninguém: considera pronto
    if(codeReady&&performance.now()-t0>25000)f=1;
    shown=Math.max(shown,Math.min(1,f));bar.style.width=(shown*100).toFixed(1)+'%';
    txt.textContent=shown>=1?'Pronto!':codeReady?'Carregando personagens e mapas… '+Math.floor(shown*100)+'%':'Carregando o jogo… '+Math.floor(shown*100)+'%';
    if(shown<1)setTimeout(tick,120)}
  let readyAt=0;
  // o jogo já está pronto para uso: libera o começo (não espera os modelos, assim não demora mais que antes para chegar no menu)
  function ready(){readyAt=performance.now();API.readyAt=readyAt;
    if(loginOn){$('tBtns').hidden=false;$('tGoogle').hidden=false;$('tGuest').focus({preventScroll:true})}
    else $('tTap').hidden=false}
  tick();

  // ---- começar ----
  let started=false;
  function start(user){if(started||!codeReady)return;started=true;API.user=user||null;
    try{sessionStorage.setItem('mw_title_t',String(Date.now()))}catch(e){}
    // destrava o som e, no celular, tela cheia + deitado (se a opção do jogo estiver ligada)
    try{if(window.__startGesture)window.__startGesture()}catch(e){}
    for(const f of API.onStart)try{f(API.user)}catch(e){}
    window.__titleOn=false;el.classList.add('out');setTimeout(()=>el.remove(),380)}
  API.start=start;
  function msg(t){$('tMsg').textContent=t}
  el.addEventListener('click',e=>{if(e.target.closest('a'))return;if(e.target.closest('#tGoogle'))return;
    if(loginOn&&!e.target.closest('#tGuest'))return;start(null)});
  $('tGoogle').addEventListener('click',async e=>{e.stopPropagation();if(!codeReady)return;const g=API.providers.google;
    if(!g){msg('Entrar com Google chega em breve. Por enquanto, jogue como convidado.');return}
    try{msg('Entrando…');const u=await g();if(u)start(u);else msg('Não deu para entrar. Tente de novo ou jogue como convidado.')}catch(err){msg('Não deu para entrar. Tente de novo ou jogue como convidado.')}});
  addEventListener('keydown',function k(e){if(!el.isConnected){removeEventListener('keydown',k,true);return}
    if((e.key==='Enter'||e.key===' ')&&!loginOn){e.preventDefault();e.stopPropagation();start(null)}else if(!e.target.closest||!e.target.closest('#title'))e.stopPropagation()},true);
})();

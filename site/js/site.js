'use strict';
// ======================= CONFIGURAÇÃO =======================
// Endereço do jogo usado em TODOS os botões "Jogar" (e na política de privacidade).
// Hoje o site fica em /site/ dentro do jogo, então o jogo está em "../".
// Quando o site for para a raiz de miniwar.com.br e o jogo para jogar.miniwar.com.br,
// troque só esta linha por:
//   const GAME_URL='https://jogar.miniwar.com.br/';
const GAME_URL='../';
const PRIVACY_URL=GAME_URL+'privacidade.html';
// ============================================================

(function(){
  for(const a of document.querySelectorAll('[data-game]'))a.href=GAME_URL;
  for(const a of document.querySelectorAll('[data-privacy]'))a.href=PRIVACY_URL;
  const yr=document.getElementById('yr');if(yr)yr.textContent=new Date().getFullYear();

  // ---------- instalar no computador (PWA) ----------
  let deferred=null;
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e});
  const dlg=document.getElementById('instDlg');
  for(const b of document.querySelectorAll('[data-install]'))b.addEventListener('click',async()=>{
    if(deferred){deferred.prompt();try{await deferred.userChoice}catch(e){}deferred=null;return}
    if(dlg&&dlg.showModal)dlg.showModal();else location.href=GAME_URL});
  const cl=document.getElementById('instClose');if(cl)cl.addEventListener('click',()=>dlg.close());
  if(dlg)dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});

  // ---------- idioma (pt-BR padrão, inglês opcional) ----------
  const EN={
    'skip':'Skip to content','nav.sides':'Sides','nav.modes':'Modes','nav.maps':'Maps','nav.download':'Download','nav.faq':'FAQ',
    'cta.playShort':'Play','cta.play':'Play now in your browser',
    'hero.soldiers':'Soldiers','hero.vs':'vs','hero.aliens':'Aliens',
    'hero.lead':'A fast, free shooter. Play on your phone or PC, right in the browser, with friends or against bots.',
    'hero.ios':'iPhone: app coming soon. Meanwhile, play in Safari.',
    'store.soon':'Coming soon on','store.pcSmall':'Get it on PC','store.pc':'Install on your computer',
    'sides.h':'Pick your side','sides.sub':'Each side has 5 characters. You start with the first one and unlock the rest as you level up.',
    'sides.blue':'Soldiers','sides.blueTxt':'The blue side. Armor, rifles and lots of tactics to hold the base.',
    'sides.red':'Aliens','sides.redTxt':'The red side. Claws, plasma guns and surprise attacks.',
    'modes.h':'Game modes','modes.sub':'From classic Plant the Bomb to zombie chaos.',
    'm.bomba':'Plant the Bomb','m.bombaT':'Attackers carry the bomb to site A or B; defenders stop it or defuse it. Buy weapons every round. First to 13 wins.',
    'm.x1':'1v1','m.x1T':'You against one. First to 5 kills wins. Each player brings 3 special items.',
    'm.ffa':'Free for all','m.ffaT':'Every player for themselves, up to 6. First to 10 kills wins.',
    'm.tdm':'Team deathmatch','m.tdmT':'Two teams. Each kill is a point. Weapon shop included.',
    'm.zombi':'Zombies','m.zombiT':'Humans vs zombies in rounds. First to win 3 takes it.',
    'm.ctf':'Capture the flag','m.ctfT':'Steal the enemy flag and bring it to your base. 3 captures win.',
    'm.dom':'Domination','m.domT':'Hold points A, B and C. Each point scores 1 per second.',
    'm.rei':'King hunt','m.reiT':'Each team has a king with extra health. Take down the enemy king to win.',
    'm.infec':'Infection','m.infecT':'Everyone starts human. One turns zombie, and whoever they catch turns too.',
    'm.coop':'Survival','m.coopT':'You and your friends against waves of zombies and beasts.',
    'maps.h':'Maps','maps.sub':'Space bases, stations and cities, each with its own shortcuts.',
    'maps.vespera':'Multi-floor building with stairs and vents.','maps.nacar':'Alien city with portals.','maps.kepler':'Space station with tight corridors.',
    'maps.ruptura':'A base with corridors and rooms full of cover.','maps.lua':'A base on the Moon, with craters, rocks and a starry sky.',
    'maps.more':'And more: Beach, Building, Ship, Snow, Mall, Dam, Farm, Subway, Castle and your own map in the editor.',
    'feat.h':'Why play','feat.online':'Online with friends','feat.onlineT':'Create a room and share the 4-letter code (or the WhatsApp link). Public and private rooms.',
    'feat.bots':'Bots in 5 levels','feat.botsT':'From ultra easy to impossible. Bots that take cover, flank and play as a team.',
    'feat.devices':'Phone and PC','feat.devicesT':'On-screen buttons you can move, or keyboard and mouse. Gamepads work too.',
    'feat.light':'Nothing to download','feat.lightT':'Opens in the browser in seconds. Economy graphics mode for older phones.',
    'feat.train':'Training range','feat.trainT':'Dummies that show the damage, to test every weapon and item.',
    'feat.editor':'Map editor','feat.editorT':'Build your own map creative-mode style and play it against bots.',
    'dl.h':'Where to play','dl.web':'Browser','dl.webT':'Phone, tablet or computer. Just open and play.',
    'dl.androidT':'The Google Play app is on its way.','dl.pc':'Computer','dl.pcT':'Install it as an app from Chrome or Edge: it opens in its own window, without the browser bar.',
    'dl.msstore':'Microsoft Store: coming soon.','dl.iosT':'App coming soon. You can already play in Safari: tap Share, then “Add to Home Screen”.',
    'soon':'Coming soon',
    'faq.h':'FAQ','faq.q1':'Is it free?','faq.a1':'Yes. Mini War is free to play.',
    'faq.q2':'Do I need to download anything?','faq.a2':'No. It runs in the browser. If you want, you can install it as an app on your computer or phone.',
    'faq.q3':'Will it run on my phone?','faq.a3':'It runs on most Android phones and iPhones with an up-to-date browser. On older phones, pick the “Economy” graphics quality in the settings.',
    'faq.q4':'How do I play with friends?','faq.a4':'Tap Play online and create a room. Share the 4-letter code or the invite link. Your friends type the code and join.',
    'faq.q5':'Is my progress saved?','faq.a5':'For now, level, coins and characters are saved on your device. Soon you will be able to sign in with Google and take everything to another phone or PC.',
    'faq.q6':'Is there an iPhone version?','faq.a6':'The app is coming soon. Today you can play in Safari and add a shortcut to your home screen.',
    'foot.privacy':'Privacy policy','foot.contact':'Contact: coming soon',
    'inst.h':'Install on your computer','inst.s1':'Open the game in Google Chrome or Microsoft Edge.',
    'inst.s2':'In the address bar, click the install icon (a monitor with an arrow), or open the ⋮ menu and choose “Install Mini War”.',
    'inst.s3':'Done: Mini War shows up on your desktop and Start menu, and opens in its own window.',
    'inst.open':'Open the game to install','inst.close':'Close'
  };
  const PT={};const els=[...document.querySelectorAll('[data-i18n]')];
  for(const e of els)PT[e.dataset.i18n]=e.textContent;
  const meta={pt:{title:document.title,lang:'pt-BR',btn:'EN',aria:'Switch to English'},
    en:{title:'Mini War · Soldiers vs Aliens · Free browser shooter',lang:'en',btn:'PT',aria:'Mudar para português'}};
  const btn=document.getElementById('lang');
  function setLang(l){const D=l==='en'?EN:PT;for(const e of els){const v=D[e.dataset.i18n];if(v!=null)e.textContent=v}
    const m=meta[l];document.documentElement.lang=m.lang;document.title=m.title;if(btn){btn.textContent=m.btn;btn.setAttribute('aria-label',m.aria)}
    try{localStorage.setItem('mw_site_lang',l)}catch(e){}}
  let cur=new URLSearchParams(location.search).get('lang')||(()=>{try{return localStorage.getItem('mw_site_lang')}catch(e){return null}})()||'pt';
  if(cur==='en')setLang('en');
  if(btn)btn.addEventListener('click',()=>{cur=cur==='en'?'pt':'en';setLang(cur)});
})();

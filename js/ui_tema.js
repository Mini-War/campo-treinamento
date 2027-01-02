// Identidade visual do Mini War (só aparência). Guia: relatorios/identidade_visual/guia.md
// - põe um ícone e uma cor em cada cartão de modo (tela JOGAR, Plante a Bomba, X1)
// - moldura pela raridade nos cartões de itens (mochila/loja) que mostram a raridade em texto
// - cor da tela de fim de partida (vitória / derrota / empate)
// Não muda ids, regras nem posições. Observa só alguns containers (leve no celular).
'use strict';
(function(){
  const $=id=>document.getElementById(id);
  const S='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">';
  // ícones próprios, simples (traço)
  const IC={
    rank:S+'<path d="M12 2l8 3.5v5.5c0 5-3.4 8.6-8 11-4.6-2.4-8-6-8-11V5.5z"/><path d="M8 11l4-3 4 3M8 15l4-3 4 3"/></svg>',
    casual:S+'<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5c1.8 2 5.2 2 7 0M9 9.5h.01M15 9.5h.01"/></svg>',
    bot:S+'<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 8V4M9.5 13h.01M14.5 13h.01M9.5 16.5h5M3 12v3M21 12v3"/><circle cx="12" cy="3.5" r="1"/></svg>',
    mira:S+'<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2"/><path d="M12 1.5v4M12 18.5v4M1.5 12h4M18.5 12h4"/></svg>',
    online:S+'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18"/></svg>',
    alvo:S+'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/></svg>',
    onda:S+'<path d="M3 15c3-4 6 4 9 0s6 4 9 0"/><path d="M8 9.5a4 4 0 1 1 8 0c0 1.5-1 2.2-1.5 3h-5C9 11.7 8 11 8 9.5z"/></svg>',
    bloco:S+'<path d="M12 2l9 5-9 5-9-5z"/><path d="M3 7v10l9 5 9-5V7M12 12v10"/></svg>',
    x1:S+'<path d="M4 20L14 10M14 4h6v6M20 20L10 10M4 4l4 4M10 4H4v6"/></svg>',
    todos:S+'<circle cx="12" cy="6" r="2.5"/><circle cx="5" cy="15" r="2.5"/><circle cx="19" cy="15" r="2.5"/><path d="M9 20c.6-2 1.6-3 3-3s2.4 1 3 3M12 9v3M7.2 13.5L10 12M16.8 13.5L14 12"/></svg>'};
  // id (ou data-m) do cartão -> [ícone, cor de destaque, etiqueta opcional]
  const MODES={pbRank:['rank','#ffd24a','Temporada'],pbSolo:['bot','#ffbf3c'],pbTreino:['mira','#5dff9a'],pbSalas:['online','#39e6ff'],pbCampo:['alvo','#ff9a4a'],
    mBots:['bot','#ffbf3c'],mMP:['online','#39e6ff'],mCampo:['alvo','#ff9a4a'],mTrain:['onda','#5dff9a'],mEditor:['bloco','#b36bff'],
    x1:['x1','#ff6b5b'],ffa6:['todos','#b36bff']};
  function decorate(root){
    for(const m of (root||document).querySelectorAll('.mode')){
      if(m.querySelector(':scope>.mico'))continue;
      let k=MODES[m.id]||MODES[m.dataset.m];
      if(!k&&m.disabled&&/Casual/.test(m.textContent))k=['casual','#8fa3b3'];
      if(!k)continue;
      const i=document.createElement('i');i.className='mico';i.setAttribute('aria-hidden','true');i.innerHTML=IC[k[0]];
      m.style.setProperty('--mc',k[1]);m.prepend(i);
      if(k[2]){const t=document.createElement('em');t.className='mtag';t.setAttribute('aria-hidden','true');t.textContent=k[2];m.append(t)}
    }
  }
  // raridade em texto -> cor oficial (mesmas do RARITY do game.js)
  const RC=[[/comum/i,'#b0bec5'],[/rar[oa]/i,'#4aa8ff'],[/[ée]pic/i,'#b36bff'],[/lend[áa]ri/i,'#ffc23a'],[/[áa]pice/i,'#ff3b5c']];
  function rarCards(box){if(!box)return;
    for(const c of box.querySelectorAll('.ccard:not(.rar):not(.mlc):not(.gskc)')){
      const t=c.querySelector('.tier');if(!t)continue;
      const r=RC.find(x=>x[0].test(t.textContent));if(!r)continue;
      c.style.setProperty('--rc',r[1]);c.classList.add('rar')}
  }
  function endCls(){const h=$('endTitle'),e=$('end');if(!h||!e)return;const t=h.textContent||'';
    const draw=/empate/i.test(t),win=!draw&&/Seu time venceu|Você venceu|Vitória|Vocês venceram/i.test(t),neutro=/^Fim/i.test(t);
    e.classList.toggle('draw',draw||neutro);e.classList.toggle('win',win);e.classList.toggle('lose',!draw&&!win&&!neutro&&t.length>0)}
  function start(){
    decorate();
    const watch=(el,fn,opt)=>{if(!el)return;fn(el);new MutationObserver(()=>fn(el)).observe(el,opt||{childList:true,subtree:true})};
    for(const id of ['pBagG','pShopG','pCharsG','equipBody','clsBody'])watch($(id),rarCards);
    watch($('endTitle'),endCls,{childList:true,characterData:true,subtree:true});
  }
  window.MWTema={decorate,icons:IC};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();

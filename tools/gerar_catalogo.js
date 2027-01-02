// Gera supabase/migrations/0002_catalogo.sql com os preços da loja, lidos do js/game.js.
// Rode de novo sempre que mudar um preço no jogo:  node tools/gerar_catalogo.js
// O servidor (Supabase) só aceita compras pelos preços desta tabela.
'use strict';
const fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'..','js','game.js'),'utf8');
function grab(name){const m=new RegExp('(const |,)'+name+'=').exec(src);const i=m?m.index:-1;if(i<0)throw new Error('não achei '+name);
  let j=src.indexOf(name+'=',i)+name.length+1,d=0,k=j;for(;k<src.length;k++){const c=src[k];if(c==='{'||c==='[')d++;else if(c==='}'||c===']'){d--;if(d===0){k++;break}}}
  return Function('return ('+src.slice(j,k)+')')()}
const CI=grab('CHAR_INFO'),WINGS=grab('WINGS'),HATS=grab('HATS'),SWORDS=grab('SWORDS'),TP=grab('TIER_PRICE'),PERKS=grab('PERKS'),GSK=grab('GSK'),COSX=grab('COSX');
const ITEMS=grab('ITEMS'),ITEM_FREE=grab('ITEM_FREE'),ITEM_GOLD=grab('ITEM_GOLD');   // itens da partida (loja v2): os grátis não entram
const rows=[];const add=(kind,id,o,tier)=>{if(!o.gold&&!o.dia)return;rows.push([kind,id,tier==null?0:tier,o.gold|0,o.dia|0])};
for(const id in CI)add('chars',id,CI[id]);   // personagens com preço (os de nível também podem ser liberados antes com diamantes: 0007_economia.sql)
for(const id in WINGS)add('wing',id,WINGS[id]);for(const id in HATS)add('hat',id,HATS[id]);for(const id in SWORDS)add('sword',id,SWORDS[id]);
for(const id in PERKS)TP.forEach((o,t)=>add('perks',id,o,t));
for(const id in ITEMS)if(!ITEM_FREE.includes(id))add('item',id,{gold:ITEM_GOLD[ITEMS[id].r]});   // primeira vez: 0010_itens_loja.sql
for(const id in GSK)add('gsk',id,GSK[id]);for(const t in COSX)for(const id in COSX[t])add(t,id,COSX[t][id]);   // skins de arma (as grátis não entram). Primeira vez: 0005_skins_arma.sql
const q=s=>"'"+String(s).replace(/'/g,"''")+"'";
let out='-- GERADO por tools/gerar_catalogo.js a partir do js/game.js. Não edite à mão.\n-- Pode colar de novo quantas vezes quiser: atualiza os preços.\n';
out+='insert into public.catalogo (tipo,item,nivel,ouro,diamante) values\n'+rows.map(r=>'  ('+q(r[0])+','+q(r[1])+','+r[2]+','+r[3]+','+r[4]+')').join(',\n');
out+='\non conflict (tipo,item,nivel) do update set ouro=excluded.ouro, diamante=excluded.diamante, ativo=true;\n';
out+='-- itens que saíram do jogo ficam inativos (não dá mais para comprar)\nupdate public.catalogo set ativo=false where (tipo,item,nivel) not in ('+rows.map(r=>'('+q(r[0])+','+q(r[1])+','+r[2]+')').join(',')+');\n';
fs.writeFileSync(path.join(__dirname,'..','supabase','migrations','0002_catalogo.sql'),out);
console.log('catálogo: '+rows.length+' itens');

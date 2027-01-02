// Menu interativo do Mini War (carrega antes do game.js; o game.js chama MenuLoja.init(api)).
//  - Objetos do cenário clicáveis (toque ou mouse): estante de armas, cristal alienígena, caixas, drones, estandartes,
//    bonecos e o terminal da Loja. Passar o mouse acende o objeto e mostra o nome; de tempos em tempos um objeto pisca (dica).
//  - Telas com ABAS no topo (Armas azul | Armas vermelho | Itens | Mochila | Visual | Personagens | Loja) e a câmera vai até o objeto.
//  - Menu ☰ discreto com as mesmas telas (para quem não achar os objetos).
//  - Modo X1: um altar só, no meio, com a cor do lado do seu personagem.
//  - Loja estilo Valorant: pacote em destaque (muda toda segunda, 0h UTC), 4 ofertas do dia (iguais para todos, mudam 0h UTC)
//    e o catálogo com fotos dos itens (desenhadas uma vez e guardadas).
// Desempenho: o raio só é calculado quando o dedo/mouse mexe ou toca; nada é criado por quadro; as fotos ficam guardadas.
'use strict';
(function(){
let A=null,T=null;
const $=id=>document.getElementById(id);
const isTouch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0&&!matchMedia('(pointer:fine)').matches;
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};

// ---------- telas (abas) ----------
const SCR=[
  {k:'armsB',ov:'pArms',n:'Armas azul',side:'b'},
  {k:'armsR',ov:'pArms',n:'Armas vermelho',side:'r'},
  {k:'itens',ov:'pEquip',n:'Itens'},
  {k:'mochila',ov:'pBag',n:'Mochila'},
  {k:'visual',ov:'pLooks',n:'Visual'},
  {k:'chars',ov:'pChars',n:'Personagens'},
  {k:'loja',ov:'pShop',n:'Loja'}];
const HUB_OVS=new Set(SCR.map(s=>s.ov));
const H={on:false,k:'',tg:null,menuVis:false,tagT:0,hintT:3,hintI:-1,hint:null,hintP:0,hover:null,ptr:null,dirty:false,curT:0,key:'',armsWk:'',armsSel:'',armsRaf:0,armsLast:0};

// ---------- objetos clicáveis ----------
// tipo 'prop' = peça do cenário (MENU.props) · 'drone' · 'hero' (boneco no pedestal) · 'kiosk' (terminal da loja) · 'altar' (X1)
const TDEF=[
  {id:'rack',p:'20:w2',scr:'armsB',lab:'Armas do soldado',c:0x3aa0ff},
  {id:'crystal',p:'21:w1',scr:'armsR',lab:'Armas alienígenas',c:0xff4aa8},
  {id:'crates',p:'20:w5',scr:'mochila',lab:'Mochila',c:0x3aa0ff},
  {id:'pods',p:'21:w7',scr:'mochila',lab:'Mochila',c:0xff4aa8},
  {id:'bannerB',p:'20:w1',scr:'visual',lab:'Visual',c:0x3aa0ff},
  {id:'bannerR',p:'21:w0',scr:'visual',lab:'Visual',c:0xff4aa8},
  {id:'droneB',drone:0,scr:'itens',lab:'Itens',c:0x5ad8ff},
  {id:'droneR',drone:1,scr:'itens',lab:'Itens',c:0xff5a7a},
  {id:'heroB',hero:'b',scr:'chars',lab:'Personagens',c:0x3aa0ff},
  {id:'heroR',hero:'r',scr:'chars',lab:'Personagens',c:0xff4aa8},
  {id:'kiosk',kiosk:1,scr:'loja',lab:'Loja',c:0xffc23a}];
let TG=[];                 // alvos da cena atual
const V={};                // vetores guardados (nada de new por quadro)
let RC=null,NDC=null,BOXH=null;
const KIOSK={g:null,gem:null,ring:null,sign:null},ALTAR={g:null,b:null,r:null,fx:null,rings:[],cr:[]};

function vecs(){for(const k of ['a','b','c','d','e','f','cp','cl','wp','wl','fwd','rt','up','tmp'])V[k]=new T.Vector3();V.Y=new T.Vector3(0,1,0);RC=new T.Raycaster();NDC=new T.Vector2();BOXH=new T.Box3()}

function propG(key){const L=A.MENU.props||[];for(const [k,g] of L)if(k===key)return g;return null}
function hasMesh(g){let m=false;g.traverse(o=>{if(o.isMesh)m=true});return m}

function build(){
  if(!A)return;TG=[];const tags=$('mlTags');if(tags)tags.textContent='';
  for(const d of TDEF){const t={d,id:d.id,g:null,box:null,anc:null,glow:0,mats:null,tag:null,on:true};
    if(d.p)t.g=propG(d.p);else if(d.drone!=null)t.g=A.MENU.drones[d.drone]||null;
    if(tags){const tg=el('div','mltag'+(d.c===0xffc23a?' gold':d.c>0xff0000?' red':''));tg.append(el('i'),el('span',null,d.lab));tags.append(tg);t.tag=tg}
    TG.push(t)}
  buildKiosk();buildAltar();H.key='';H.hover=null;H.hint=null;H.tagT=isTouch?6:0}

// terminal da loja: base, feixe de luz, um diamante girando e a placa LOJA (tudo simples, sem luz extra)
function buildKiosk(){
  const g=new T.Group(),navy=A.M(0x1d2a40,{roughness:.45,metalness:.6}),glow=A.Basic(0xffc23a),cy=A.Basic(0x7fe8ff,{transparent:true,opacity:.35,depthWrite:false,blending:T.AdditiveBlending});
  const base=new T.Mesh(new T.CylinderGeometry(.42,.52,.22,20),navy);base.position.y=.11;g.add(base);
  const rim=new T.Mesh(new T.TorusGeometry(.44,.025,6,28),glow);rim.rotation.x=Math.PI/2;rim.position.y=.23;g.add(rim);
  const beam=new T.Mesh(new T.CylinderGeometry(.16,.3,1.7,16,1,true),cy);beam.position.y=1.08;g.add(beam);
  const gem=new T.Mesh(new T.OctahedronGeometry(.3,0),A.M(0xffd36a,{emissive:0x7a4a00,metalness:.7,roughness:.25}));gem.position.y=2.05;gem.scale.y=1.35;g.add(gem);
  const ring=new T.Mesh(new T.TorusGeometry(.48,.02,6,36),A.Basic(0x7fe8ff));ring.position.y=2.05;ring.rotation.x=Math.PI/2.4;g.add(ring);
  // placa LOJA (textura de canvas desenhada uma vez)
  const c=document.createElement('canvas');c.width=256;c.height=96;const x=c.getContext('2d');x.fillStyle='rgba(8,20,30,.78)';x.strokeStyle='#ffc23a';x.lineWidth=5;
  if(x.roundRect){x.beginPath();x.roundRect(4,4,248,88,18);x.fill();x.stroke()}else{x.fillRect(4,4,248,88);x.strokeRect(4,4,248,88)}
  x.font='bold 58px "Chakra Petch",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#ffd36a';x.shadowColor='#ff9a1a';x.shadowBlur=14;x.fillText('LOJA',128,52);
  const tx=new T.CanvasTexture(c);tx.encoding=T.sRGBEncoding;const sign=new T.Mesh(new T.PlaneGeometry(.95,.36),new T.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false}));sign.position.y=2.7;g.add(sign);
  A.world.add(g);KIOSK.g=g;KIOSK.gem=gem;KIOSK.ring=ring;KIOSK.sign=sign;KIOSK.box=new T.Box3();
  const t=TG.find(q=>q.id==='kiosk');if(t){t.g=g}}

// altar do X1: o pedestal do lado do seu personagem no meio, com anéis e cristais girando
function buildAltar(){
  const g=new T.Group();A.world.add(g);g.visible=false;ALTAR.g=g;ALTAR.rings=[];ALTAR.cr=[];
  ALTAR.b=A.kProp(20,'w3',0,0,.3,{h:.42});ALTAR.r=A.kProp(21,'w3',0,0,.3,{h:.42});ALTAR.b.visible=ALTAR.r.visible=false;
  const fx=new T.Group();fx.position.set(0,0,.3);g.add(fx);ALTAR.fx=fx;
  ALTAR.mats=[A.Basic(0x39a8ff,{transparent:true,opacity:.85}),A.Basic(0x7fe8ff,{transparent:true,opacity:.5,blending:T.AdditiveBlending,depthWrite:false})];
  for(let i=0;i<2;i++){const r=new T.Mesh(new T.TorusGeometry(1.05+i*.32,.025,6,48),ALTAR.mats[i]);r.rotation.x=Math.PI/2;r.position.y=.05+i*.02;fx.add(r);ALTAR.rings.push(r)}
  const beam=new T.Mesh(new T.CylinderGeometry(.95,1.1,3.4,24,1,true),A.Basic(0x39a8ff,{transparent:true,opacity:.07,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));beam.position.y=1.7;fx.add(beam);ALTAR.beam=beam;
  const cm=A.M(0x9fd8ff,{emissive:0x1a4a8a,metalness:.5,roughness:.2});ALTAR.crm=cm;
  for(let i=0;i<4;i++){const c=new T.Mesh(new T.OctahedronGeometry(.13,0),cm);c.scale.y=1.6;fx.add(c);ALTAR.cr.push(c)}
}
// liga/desliga o altar conforme o modo (X1 ou não) e o lado do personagem do X1
function syncHome(){
  const x=A.homeX(),sd=x?A.sideOf(A.S.charX1):'',key=x+'|'+sd;if(key===H.key)return;H.key=key;
  const pb=propG('20:w3'),pr=propG('21:w3');if(pb)pb.visible=!x;if(pr)pr.visible=!x;
  if(ALTAR.g){ALTAR.g.visible=x;ALTAR.b.visible=x&&sd!=='r';ALTAR.r.visible=x&&sd==='r';const c=sd==='r'?0xff3a8a:0x39a8ff;ALTAR.mats[0].color.setHex(c);ALTAR.mats[1].color.setHex(sd==='r'?0xff9ad8:0x7fe8ff);ALTAR.beam.material.color.setHex(c);
    ALTAR.crm.color.setHex(sd==='r'?0xffa0e0:0x9fd8ff);ALTAR.crm.emissive.setHex(sd==='r'?0x7a1a5a:0x1a4a8a)}
  if(KIOSK.g)KIOSK.g.position.set(x?2.1:0,0,x?-.7:-4.3);
  for(const t of TG){if(t.d.hero==='r')t.on=!x;if(t.d.hero==='b'){t.d.c=x&&sd==='r'?0xff4aa8:0x3aa0ff;t.g=null}if(t.d.kiosk)t.box=null}
  document.body.classList.toggle('mlx1',x)}

// caixa do alvo (para o raio) e ponto da etiqueta
function tBox(t){
  const d=t.d;
  if(d.hero){const f=d.hero==='b'?A.me:A.twin;const x=f.pos.x,z=f.pos.z;BOXH.min.set(x-.62,.2,z-.62);BOXH.max.set(x+.62,2.55,z+.62);if(!t.anc)t.anc=new T.Vector3();t.anc.set(x,.1,z+.75);return BOXH}
  if(d.drone!=null){if(!t.g)return null;const p=t.g.position;BOXH.min.set(p.x-.5,p.y-.4,p.z-.5);BOXH.max.set(p.x+.5,p.y+.45,p.z+.5);if(!t.anc)t.anc=new T.Vector3();t.anc.set(p.x,p.y+.6,p.z);return BOXH}
  if(d.kiosk){if(!t.g)return null;if(!t.box){const p=t.g.position;t.box=new T.Box3(new T.Vector3(p.x-.55,0,p.z-.55),new T.Vector3(p.x+.55,3,p.z+.55));t.anc=new T.Vector3(p.x,3.15,p.z)}return t.box}
  if(!t.g)return null;
  if(!t.box){if(!hasMesh(t.g))return null;t.g.updateMatrixWorld(true);t.box=new T.Box3().setFromObject(t.g);const b=t.box;t.anc=new T.Vector3((b.min.x+b.max.x)/2,b.max.y+.12,(b.min.z+b.max.z)/2)}
  return t.box}

function pick(cx,cy){
  const cam=A.camera;NDC.set(cx/innerWidth*2-1,-(cy/innerHeight)*2+1);RC.setFromCamera(NDC,cam);let best=null,bd=1e9;
  for(const t of TG){if(!t.on)continue;const b=tBox(t);if(!b)continue;const p=RC.ray.intersectBox(b,V.tmp);if(!p)continue;const dd=p.distanceTo(cam.position);if(dd<bd){bd=dd;best=t}}
  return best}

// brilho: troca a cor de "emissão" dos materiais do objeto (cópia dos materiais feita só na 1ª vez)
function glowTarget(t){if(t.d.hero){const g=t.d.hero==='b'?(A.homeX()?(A.sideOf(A.S.charX1)==='r'?ALTAR.r:ALTAR.b):propG('20:w3')):propG('21:w3');return g}return t.g}
function setGlow(t,a){
  const g=glowTarget(t);if(!g||t.d.kiosk){t.glow=a;return}
  if(!g.userData.mlMats){if(!hasMesh(g))return;const L=[];g.traverse(o=>{if(o.isMesh&&o.material&&!Array.isArray(o.material)&&o.material.emissive){const m=o.material.clone();m.userData.e0=m.emissive.clone();o.material=m;L.push(m)}});g.userData.mlMats=L}
  const c=t.d.c,r=(c>>16&255)/255,gg=(c>>8&255)/255,b=(c&255)/255;
  for(const m of g.userData.mlMats){const e=m.userData.e0;m.emissive.setRGB(e.r+r*a,e.g+gg*a,e.b+b*a)}t.glow=a}

// ---------- ponteiro: passar por cima (mouse) e tocar/clicar ----------
function menuActive(){return A&&!A.mode&&A.mapName==='menu'}
function initPointer(){
  const look=$('look');if(!look)return;let down=null;
  look.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||!menuActive())return;H.ptr=H.ptr||{x:0,y:0};H.ptr.x=e.clientX;H.ptr.y=e.clientY;H.dirty=true});
  look.addEventListener('pointerleave',()=>{H.ptr=null;H.dirty=true});
  look.addEventListener('pointerdown',e=>{if(!menuActive())return;down={x:e.clientX,y:e.clientY,t:performance.now(),id:e.pointerId};
    if(e.pointerType!=='mouse'){const t=pick(e.clientX,e.clientY);setHover(t)}});
  look.addEventListener('pointerup',e=>{if(!down||down.id!==e.pointerId)return;const d=down;down=null;if(!menuActive())return;
    if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>14||performance.now()-d.t>900){if(e.pointerType!=='mouse')setHover(null);return}
    const t=pick(e.clientX,e.clientY);if(e.pointerType!=='mouse')setTimeout(()=>setHover(null),250);if(!t)return;
    if(H.on&&H.k===t.d.scr&&H.tg===t)return;open(t.d.scr,t)});
  look.addEventListener('pointercancel',()=>{down=null});
}
function setHover(t){if(H.hover===t)return;if(H.hover){setGlow(H.hover,0);if(H.hover.tag)H.hover.tag.classList.remove('on')}H.hover=t;document.body.classList.toggle('mlhover',!!t);if(t){setGlow(t,.55);if(t.tag)t.tag.classList.add('on')}}

// ---------- câmera ----------
const CAM={init:false};
function focusSpec(k,tg){
  // devolve [centro, raio, direção] em V.a, número, V.b
  const me=A.me,tw=A.twin,x1=A.homeX(),sx=x1?A.sideOf(A.S.charX1):'';
  const hero=(f,r,dx)=>{V.a.set(f.pos.x,f.pos.y+1.02,f.pos.z);V.b.set(dx,.28,1);return r};
  const at=(t,r,dx,dy)=>{const b=tBox(t);if(!b)return 0;b.getCenter(V.a);V.b.set(dx,dy,1);return r};
  if(tg&&!tg.d.hero&&(k==='mochila'||k==='visual'||k==='itens')){const r=at(tg,tg.d.drone!=null?1.3:tg.d.kiosk?2.2:tg.d.p==='20:w1'||tg.d.p==='21:w0'?1.5:1.35,tg.d.p&&tg.d.p[1]==='1'?.35:-.25,.3);if(r){if(k==='visual')return hero(x1?me:(tg.d.p==='21:w0'?tw:me),1.45,tg.d.p==='21:w0'?.3:-.3);return r}}
  if(k==='armsB'){if(!x1||sx==='b')return hero(me,1.75,.6);const t=TG.find(q=>q.id==='rack');return at(t,1.6,.2,.25)||hero(me,1.75,.6)}
  if(k==='armsR'){if(!x1)return hero(tw,1.75,-.6);if(sx==='r')return hero(me,1.75,-.6);const t=TG.find(q=>q.id==='crystal');return at(t,1.5,-.2,.25)||hero(me,1.75,-.6)}
  if(k==='visual')return hero(me,1.45,-.15);
  if(k==='chars'){if(x1)return hero(me,1.35,0);V.a.set(0,1.3,0);V.b.set(0,.22,1);return 2.9}
  if(k==='itens'){const t=TG.find(q=>q.id==='droneB');return at(t,1.3,.15,.1)||0}
  if(k==='mochila'){const t=TG.find(q=>q.id==='crates');return at(t,1.35,.3,.35)||0}
  if(k==='loja')return hero(me,2,-.15);   // loja v2: o boneco na vitrine, vestindo o item escolhido
  return 0}
function cam(camera,t,dt){
  if(!A)return false;
  const asp=innerWidth/Math.max(1,innerHeight),tv=Math.tan(camera.fov*Math.PI/360),th=tv*asp;
  // base: igual à de antes; no celular em pé a câmera recua para caber os dois lados
  const z=Math.max(4.9,5.4/th-1.6);V.wp.set(Math.sin(t*.12)*.35,1.7+Math.sin(t*.17)*.06+(z-4.9)*.08,z);V.wl.set(0,1.2+(z-4.9)*.1,-.6);
  if(H.on){const r=focusSpec(H.k,H.tg);if(r){
    const portrait=asp<1,fw=portrait?1:.42,fh=portrait?.34:.84,nx=portrait?0:-.55,ny=portrait?.5:-.04;
    const dist=r/Math.min(tv*fh,th*fw);V.b.normalize();V.wp.copy(V.a).addScaledVector(V.b,dist);if(V.wp.y<.5)V.wp.y=.5;
    V.fwd.copy(V.a).sub(V.wp).normalize();V.rt.crossVectors(V.fwd,V.Y).normalize();V.up.crossVectors(V.rt,V.fwd);
    V.wl.copy(V.a).addScaledVector(V.rt,-nx*dist*th).addScaledVector(V.up,-ny*dist*tv)}}
  if(!CAM.init){CAM.init=true;V.cp.copy(V.wp);V.cl.copy(V.wl)}
  const k=1-Math.exp(-dt*(H.on?4.2:3.4));V.cp.lerp(V.wp,k);V.cl.lerp(V.wl,k);camera.position.copy(V.cp);camera.lookAt(V.cl);
  frame(dt,t,camera);return true}

// ---------- por quadro (só no menu): dica piscando, etiquetas, altar e terminal ----------
function frame(dt,t,camera){
  syncHome();
  if(KIOSK.g){KIOSK.gem.rotation.y=t*1.3;KIOSK.gem.position.y=2.05+Math.sin(t*1.8)*.06;KIOSK.ring.rotation.z=t*.8;const s=1+(H.hover&&H.hover.d.kiosk?.12:0)+(H.hint&&H.hint.d.kiosk?Math.sin(H.hintP*Math.PI)*.1:0);KIOSK.gem.scale.set(s,1.35*s,s);KIOSK.sign.quaternion.copy(camera.quaternion)}
  if(ALTAR.g&&ALTAR.g.visible){ALTAR.rings[0].rotation.z=t*.4;ALTAR.rings[1].rotation.z=-t*.25;for(let i=0;i<4;i++){const a=t*.6+i*Math.PI/2;ALTAR.cr[i].position.set(Math.cos(a)*1.25,1.2+Math.sin(t*1.4+i)*.18,Math.sin(a)*1.25);ALTAR.cr[i].rotation.y=t*2}}
  if(H.on||!H.menuVis){if(H.hover)setHover(null);return}
  // mouse parado não custa nada: o raio só roda quando ele mexe
  if(H.dirty){H.dirty=false;setHover(H.ptr?pick(H.ptr.x,H.ptr.y):null)}
  // dica: um objeto por vez acende de leve (e mostra o nome), para o jogador descobrir que dá para clicar
  H.hintT-=dt;if(H.hint){H.hintP+=dt/1.5;if(H.hintP>=1){if(H.hint!==H.hover){setGlow(H.hint,0);if(H.hint.tag)H.hint.tag.classList.remove('on')}H.hint=null}else if(H.hint!==H.hover)setGlow(H.hint,Math.sin(H.hintP*Math.PI)*.38)}
  if(H.hintT<=0&&!H.hint&&TG.length){H.hintT=4.2;for(let n=0;n<TG.length;n++){H.hintI=(H.hintI+1)%TG.length;const q=TG[H.hintI];if(q.on&&q!==H.hover&&tBox(q)){H.hint=q;H.hintP=0;if(q.tag)q.tag.classList.add('on');break}}}
  if(H.tagT>0){H.tagT-=dt;document.body.classList.toggle('mltagall',H.tagT>0)}
  // etiquetas: projeta o ponto de cada objeto na tela (só muda o estilo quando o ponto andou)
  camera.updateMatrixWorld();const W=innerWidth,Hh=innerHeight;
  for(const q of TG){const tg=q.tag;if(!tg)continue;if(!q.on||!tBox(q)||!q.anc){if(tg.style.display!=='none')tg.style.display='none';continue}
    V.tmp.copy(q.anc).project(camera);const vis=V.tmp.z<1&&Math.abs(V.tmp.x)<1.05&&Math.abs(V.tmp.y)<1.05;if(!vis){if(tg.style.display!=='none')tg.style.display='none';continue}
    if(tg.style.display==='none')tg.style.display='';const x=Math.round((V.tmp.x+1)*W/2),y=Math.round((1-V.tmp.y)*Hh/2);if(x!==q.tx||y!==q.ty){q.tx=x;q.ty=y;tg.style.transform='translate3d('+x+'px,'+y+'px,0)'}}
}

// ---------- abrir / fechar telas ----------
function open(k,tg){
  const s=SCR.find(q=>q.k===k);if(!s||!A||A.mode)return;try{A.startGesture()}catch(e){}
  H.on=true;H.k=k;H.tg=tg||null;document.body.classList.add('hub');setHover(null);restoreHero();$('mLeft').hidden=true;$('mHub').setAttribute('aria-expanded','false');
  if(s.ov==='pArms'){A.show('pArms');renderArms(s.side)}
  else if(s.ov==='pEquip'){A.S.x1Back=0;A.openEquip()}
  else{if(s.ov==='pShop')A.GPV.side='';A.openPanel(s.ov)}
  H.on=true;H.k=k;document.body.classList.add('hub');tabs();cur();try{A.sfx.pick()}catch(e){}
}
function close(){const s=SCR.find(q=>q.k===H.k);if(s&&s.ov==='pEquip'){$('equipBack').click();return}A.renderTop();A.show('menu')}
function hubOff(){if(!H.on)return;H.on=false;H.tg=null;document.body.classList.remove('hub');restoreHero();A.GPV.side='';if(H.armsRaf){cancelAnimationFrame(H.armsRaf);H.armsRaf=0}}
function onShow(id){if(!A)return;H.menuVis=id==='menu';if(!HUB_OVS.has(id))hubOff();if(id==='menu'){H.tagT=isTouch?5:0;H.hintT=2.5}
  const ml=$('mLeft');if(ml&&!ml.hidden&&id!=='menu'){ml.hidden=true;$('mHub').setAttribute('aria-expanded','false')}
  if(id!=='pShop'&&SHOP.tick){clearInterval(SHOP.tick);SHOP.tick=0}
  if(id!=='pShop')pvClear();pvDom()}
function tabs(){const b=$('hubTabs');if(!b)return;if(!b.firstChild){for(const s of SCR){const t=el('button','hubt',s.n);t.type='button';t.setAttribute('role','tab');t.dataset.k=s.k;if(s.side)t.classList.add('s'+s.side);t.addEventListener('click',()=>{if(H.k!==s.k||!H.on)open(s.k)});b.append(t)}}
  for(const t of b.children){const on=t.dataset.k===H.k;t.classList.toggle('sel',on);t.setAttribute('aria-selected',on?'true':'false');if(on&&t.scrollIntoView)try{t.scrollIntoView({block:'nearest',inline:'nearest'})}catch(e){}}}
function cur(){const g=$('hubGold'),d=$('hubDia');if(g&&g.textContent!==String(A.P.gold))g.textContent=A.P.gold;if(d&&d.textContent!==String(A.P.dia))d.textContent=A.P.dia}
setInterval(()=>{if(A&&H.on)cur()},500);

// boneco do menu segurando a arma escolhida na tela Armas (volta ao normal quando sai)
function heroFor(side){if(A.homeX())return A.sideOf(A.S.charX1)===side?A.me:null;return side==='r'?A.twin:A.me}
function previewWeapon(side,wk){const f=heroFor(side);if(!f||!A.WEAP[wk])return;f.main=wk;if(A.WEAP[wk].cat==='pist')f.sec=wk;A.equip(f);H.prev=true}
function restoreHero(){pvClear();if(!H.prev||!A)return;H.prev=false;const me=A.me,tw=A.twin;me.main=A.S.main;me.sec=A.S.sec;A.equip(me);tw.main=me.main;tw.sec=me.sec;A.equip(tw)}

// ---------- tela Armas (um lado) ----------
const ARMS_ORDER=['rifle','m4','semi','smg','uzi','p90','thompson','lmg','minigun','shotgun','auto12','sniper','awm','hunt','dmr','pistol','revolver','revolver_s','silenciosa','mini','dual','dualuzi','granadeira','cannon','glauncher','rocket','flame','bow','crossbow'];
function armsList(){const W=A.WEAP,L=ARMS_ORDER.filter(k=>W[k]);for(const k in W)if(!L.includes(k))L.push(k);return L}
function renderArms(side){
  side=side||'b';A.GPV.side=side;H.armsSide=side;const W=A.WEAP;
  $('armsT').textContent=side==='r'?'Armas dos alienígenas':'Armas dos soldados';$('armsH').textContent='Escolha a arma e veja as skins nela. A skin vale para essa arma nos dois lados e só muda o visual.';
  if(!H.armsWk||!W[H.armsWk])H.armsWk=W[A.S.main]?A.S.main:'rifle';const wk=H.armsWk;
  const ws=$('armsW');ws.textContent='';
  for(const k of armsList()){const b=el('button','armw'+(k===wk?' sel':''));b.type='button';const cv=el('canvas','mlcv');cv.width=150;cv.height=64;b.append(cv,el('span',null,W[k].name));
    b.addEventListener('click',()=>{H.armsWk=k;H.armsSel='';renderArms(side)});ws.append(b);A.gpvQueue(k,A.gskEq(k),cv)}
  const sb=ws.querySelector('.sel');if(sb&&sb.scrollIntoView)try{sb.scrollIntoView({block:'nearest',inline:'center'})}catch(e){}
  previewWeapon(side,wk);
  if(H.armsSel&&!A.gskFits(H.armsSel,wk))H.armsSel='';if(!H.armsSel)H.armsSel=A.gskEq(wk);
  const top=$('armsTop');top.textContent='';const box=el('div','gsktop');const big=el('canvas','mlcv');big.id='armsBig';big.width=360;big.height=150;const inf=el('div','gskinfo');
  const d=A.GSK[H.armsSel],R=d?A.RARITY[d.r]:null;const r=el('em',null,d?R.n:'Padrão');r.style.color=d?R.c:'#cfd8dc';inf.append(el('b','armsn',W[wk].name),r,el('b',null,d?d.n:'Original'),el('small',null,d?A.gskWhere(d):'A arma como ela é'));{const tr=A.weapTraitsEl&&A.weapTraitsEl(wk,side);if(tr)inf.append(tr)}   // marcas do lado: Silenciada, 2 zooms, 1 tiro sem armadura...
  top.style.setProperty('--rc',d?R.c:'#5d7a80');box.append(big,inf);top.append(box);
  const g=$('armsG');g.textContent='';const using=A.gskEq(wk);
  for(const id of [''].concat(A.gskList(wk))){g.append(skinCard(wk,id,using,()=>renderArms(side),()=>{H.armsSel=id;renderArms(side)},H.armsSel===id))}
  armsLive();
}
function armsLive(){if(H.armsRaf)return;const f=()=>{H.armsRaf=0;const cv=$('armsBig');if(!cv||!cv.isConnected||!$('pArms').classList.contains('show'))return;const now=performance.now();
  if(now-H.armsLast>60){H.armsLast=now;A.GSKT.value=(now/1000)%3600;A.gpvDraw(H.armsWk,H.armsSel,cv,-.3+Math.sin(now/1600)*.4)}H.armsRaf=requestAnimationFrame(f)};H.armsRaf=requestAnimationFrame(f)}
// cartão de uma skin (usado na tela Armas e nas ofertas do dia)
function skinCard(wk,id,using,after,onSel,sel,wname){
  const d=A.GSK[id],R=A.RARITY[d?d.r:'comum'],own=!id||A.gskOwned(id),c=el('div','ccard gskc r-'+(d?d.r:'comum')+(sel?' sel':''));c.style.setProperty('--rc',R.c);c.style.setProperty('--rg',R.glow);
  const cv=el('canvas','gskpv mlcv');cv.width=200;cv.height=84;const r=el('em','tier',d?R.n:'Padrão');r.style.color=R.c;
  const btn=el('button','btn sm'+(own?' g':''));btn.type='button';
  if(own){const on=using===id;btn.textContent=on?'Usando':'Usar';btn.disabled=on;btn.addEventListener('click',ev=>{ev.stopPropagation();A.gskEquip(wk,id);try{A.sfx.pick()}catch(e){}after()})}
  else{btn.textContent='Comprar '+A.priceTxt(d);btn.addEventListener('click',ev=>{ev.stopPropagation();if(!A.pay(d)){A.sub('Moedas insuficientes',1.4);return}if(!A.P.own.gsk.includes(id))A.P.own.gsk.push(id);A.gskEquip(wk,id);A.save();A.mwEv('compra',{tipo:'gsk',item:id,nivel:0});try{A.sfx.pick()}catch(e){}A.renderTop();after()})}
  c.append(cv,r,el('b',null,d?d.n:'Original'),el('small',null,wname||(d?A.gskWhere(d):'Sem skin')));
  if(d){const cid=A.gskCol(id),C=A.COLECOES[cid];if(C)c.append(el('small','mlcolt',C.n+(C.fin?' · finalização '+A.COSX.fin[C.fin].n:'')));if(own)c.append(lvBadge(id))}
  c.append(btn);if(onSel)c.addEventListener('click',onSel);A.gpvQueue(wk,id,cv);return c}
const skinW=id=>{const d=A.GSK[id];return d&&d.w!=='*'?d.w[0]:'rifle'};
// evolução: nível da skin e quanto falta (nível 1 cor, 2 brilho, 3 finalização da coleção)
function lvBadge(id){const L=A.gskLevel(id),n=A.gskKills(id),nx=A.GSK_LV[L],b=el('div','mllv l'+L);const dots=el('span');for(let i=1;i<=3;i++)dots.append(el('i',i<=L?'on':''));
  b.append(dots,el('small',null,'Nível '+L+(L<3?' · '+n+'/'+nx+' abates':' · máximo')));b.title='Nível 1: cor · Nível 2: brilho · Nível 3: finalização da coleção';return b}

// ---------- loja ----------
const DESC=20;   // desconto do pacote (%): o mesmo número está no Supabase (0006_pacotes.sql, tabela pacotes)
const THEME={vulcao:['#ff5a1a','#3a0904','#ffb04a'],cosmos:['#8a5aff','#090630','#ff5ad8'],dragao:['#ff3a10','#2a0602','#ffc24a'],tecno:['#20e8ff','#04141c','#7fffd0'],selva:['#5dbb3a','#0c1a06','#e6d27a']};
const SHOP={tick:0,raf:0,last:0,big:null};
const DAY=864e5;
function fmtLeft(ms){ms=Math.max(0,ms);const s=Math.floor(ms/1000),d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60),ss=s%60,p=n=>String(n).padStart(2,'0');return (d?d+'d ':'')+p(h)+':'+p(m)+':'+p(ss)}
function utcDayKey(now){const d=new Date(now);return d.getUTCFullYear()*10000+(d.getUTCMonth()+1)*100+d.getUTCDate()}
function nextUtcMidnight(now){return (Math.floor(now/DAY)+1)*DAY}
function weekIdx(now){return Math.floor((Math.floor(now/DAY)+3)/7)}            // semanas começam na segunda (0h UTC)
function nextWeek(now){return ((weekIdx(now)+1)*7-3)*DAY}
function rng(seed){let a=seed>>>0;return ()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}}
function featured(now){const K=Object.keys(A.COLECOES);return K.length?K[weekIdx(now)%K.length]:''}
const OFFER_W=['rifle','m4','smg','sniper','awm','shotgun','pistol','p90','uzi','dmr','lmg','thompson','semi','revolver'];
// 4 ofertas do dia: skins pagas sorteadas com a data UTC (todo mundo vê as mesmas)
function dailyOffers(now){const G=A.GSK,ids=Object.keys(G).filter(k=>G[k].gold||G[k].dia).sort(),r=rng(utcDayKey(now)*2654435761);
  for(let i=ids.length-1;i>0;i--){const j=Math.floor(r()*(i+1));const t=ids[i];ids[i]=ids[j];ids[j]=t}
  return ids.slice(0,4).map(id=>{const d=G[id],L=d.w==='*'?OFFER_W.filter(k=>A.WEAP[k]):d.w.filter(k=>A.WEAP[k]);return {id,wk:L[Math.floor(r()*L.length)]||'rifle'}})}
function catItem(tipo,id){return A.lojaItens().find(o=>o.tipo===tipo&&o.id===id)}
function owns(o){if(!o)return true;if(o.tipo==='gsk')return A.gskOwned(o.id);if(o.tipo==='sword'&&o.id==='ciano')return true;if(!o.preco)return true;const L=A.P.own[o.tipo];return Array.isArray(L)&&L.includes(o.id)}
// preço do pacote: soma do que falta, com desconto (conta com inteiros, igual ao servidor)
const disc=s=>Math.floor((s*(100-DESC)+50)/100);
function bundleInfo(cid){const C=A.COLECOES[cid];if(!C)return null;const items=C.itens.map(([t,id])=>catItem(t,id)).filter(Boolean);const miss=items.filter(o=>!owns(o));
  const sum=(L,m)=>L.reduce((a,o)=>a+(o.moeda===m?o.preco:0),0);
  return {cid,C,items,miss,full:{gold:sum(items,'ouro'),dia:sum(items,'diamante')},price:{gold:disc(sum(miss,'ouro')),dia:disc(sum(miss,'diamante'))}}}
const pTxt=p=>[p.dia?'◆ '+p.dia:'',p.gold?'● '+p.gold:''].filter(Boolean).join(' + ')||'Grátis';
function buyBundle(cid){const b=bundleInfo(cid);if(!b||!b.miss.length)return;const P=A.P;
  if(P.gold<b.price.gold||P.dia<b.price.dia){A.sub('Moedas insuficientes',1.6);return}
  P.gold-=b.price.gold;P.dia-=b.price.dia;for(const o of b.miss){const L=P.own[o.tipo];if(Array.isArray(L)&&!L.includes(o.id))L.push(o.id)}A.save();
  A.mwEv('pacote',{pacote:cid,itens:b.miss.map(o=>[o.tipo,o.id]),ouro:b.price.gold,diamante:b.price.dia});try{A.sfx.pick()}catch(e){}
  A.sub(b.C.n+': é seu!',2);A.renderTop();A.renderShop();cur()}

// abas da loja feitas aqui (Destaque, Asas, Cabeças, Espadas, Finalizações, Anúncio). Skins de arma e Habilidades continuam no game.js.
function shopTab(tab,g,h){
  if(!A)return false;A.GPV.side='';if(SHOP.tick&&tab!=='dest'){clearInterval(SHOP.tick);SHOP.tick=0}
  if(tab==='dest'){renderDest(g,h);return true}
  if(['wing','hat','sword','fin','anun'].includes(tab)){renderCat(tab,g,h);return true}
  if(tab==='gsk'){renderSkins(g,h);return true}
  if(tab==='col'){renderCols(g,h);return true}
  if(tab==='item'){renderItems(g,h);return true}
  return false}
function renderDest(g,h){
  const now=Date.now();g.textContent='';g.classList.add('mldest');h.textContent='';
  const wrap=el('div','mlshop');
  // pacote em destaque
  const cid=featured(now),b=bundleInfo(cid);
  if(b){const th=THEME[cid]||['#39a8ff','#081828','#7fe8ff'];const card=el('div','mlfeat');card.style.setProperty('--c1',th[0]);card.style.setProperty('--c2',th[1]);card.style.setProperty('--c3',th[2]);
    const art=el('div','mlart');const big=el('canvas','mlcv mlbig');big.width=520;big.height=220;art.append(big);
    const gskIt=b.items.find(o=>o.tipo==='gsk');SHOP.big=gskIt?{cv:big,id:gskIt.id}:null;if(!gskIt)thumbInto(art,b.items[0].tipo,b.items[0].id);
    const inf=el('div','mlfinf');inf.append(el('em','mltag2','Pacote em destaque'),el('h3',null,b.C.n));
    const ul=el('div','mlitems');for(const o of b.items){const R=A.RARITY[o.raridade]||A.RARITY.comum,it=el('div','mlit'+(owns(o)?' own':''));it.style.setProperty('--rc',R.c);const ic=el('i','swatch');thumbInto(ic,o.tipo,o.id);
      it.append(ic,el('b',null,o.nome),el('small',null,TIPO_N[o.tipo]+' · '+R.n+(owns(o)?' · já é seu':'')));it.addEventListener('click',()=>pvSet(o.tipo,o.id));ul.append(it)}
    inf.append(ul);
    const pr=el('div','mlprice');if(b.miss.length){pr.append(el('s',null,pTxt(b.full)),el('b',null,pTxt(b.price)),el('em','mloff','-'+DESC+'%'));
      if(b.miss.length<b.items.length)pr.append(el('small',null,'Preço menor: você já tem '+(b.items.length-b.miss.length)+' item(ns).'))}else pr.append(el('b',null,'Você já tem tudo!'));
    const btn=el('button','btn mlbuy',b.miss.length?'Comprar pacote':'Comprado');btn.type='button';btn.disabled=!b.miss.length;btn.addEventListener('click',()=>buyBundle(cid));
    const tm=el('small','mltimer');tm.dataset.end=nextWeek(now);inf.append(pr,btn,tm);card.append(art,inf);wrap.append(card)}
  // ofertas do dia
  const hd=el('div','mlhd');hd.append(el('b',null,'Ofertas do dia'));const tm2=el('small','mltimer');tm2.dataset.end=nextUtcMidnight(now);tm2.dataset.pre='Novas ofertas em ';hd.append(tm2);wrap.append(hd);
  const row=el('div','mloffers');for(const o of dailyOffers(now)){row.append(skinCard(o.wk,o.id,A.gskEq(o.wk),()=>A.renderShop(),()=>pvSet('gsk',o.id),false,'Arma: '+A.WEAP[o.wk].name))}
  wrap.append(row);
  const more=el('p','whint','Mais nas abas de cima: skins de arma (cada uma é de uma arma), coleções com finalização, itens da partida, asas, cabeças, espadas e anúncio de abates.');wrap.append(more);
  g.append(wrap);timers();if(SHOP.tick)clearInterval(SHOP.tick);SHOP.tick=setInterval(timers,1000);bigLive()}
function timers(){const now=Date.now();let redo=false;for(const e of document.querySelectorAll('#pShop .mltimer')){const end=+e.dataset.end;if(end<=now)redo=true;e.textContent=(e.dataset.pre||'Muda em ')+fmtLeft(end-now)}
  if(!$('pShop').classList.contains('show')){clearInterval(SHOP.tick);SHOP.tick=0;return}if(redo)A.renderShop()}
function bigLive(){if(SHOP.raf)return;const f=()=>{SHOP.raf=0;const B=SHOP.big;if(!B||!B.cv.isConnected||!$('pShop').classList.contains('show'))return;const now=performance.now();
  if(now-SHOP.last>60){SHOP.last=now;A.GSKT.value=(now/1000)%3600;A.gpvDraw(skinW(B.id),B.id,B.cv,-.35+Math.sin(now/1500)*.45)}SHOP.raf=requestAnimationFrame(f)};SHOP.raf=requestAnimationFrame(f)}
const TIPO_N={gsk:'Skin de arma',wing:'Asas',hat:'Cabeça',sword:'Espada',fin:'Finalização',anun:'Anúncio de abates',item:'Item'};
const CAT_H={wing:'Asas nas costas do seu boneco. Depois de comprar, toque em Usar (ou escolha no Visual).',hat:'Enfeite na cabeça. Depois de comprar, toque em Usar.',sword:'Cor da lâmina da espada de energia.',
  fin:'Finalização: o efeito quando você elimina alguém no fim da rodada.',anun:'Estilo do anúncio de abates (DOUBLE KILL, ACE...).'};
const effSel=(t,v)=>v&&owns(catItem(t,v))?v:'padrao';   // finalização/anúncio escolhido só vale se for seu
function isUsing(o){const S=A.S,P=A.P;if(o.tipo==='fin')return effSel('fin',S.fin)===o.id;if(o.tipo==='anun')return effSel('anun',S.kbs)===o.id;if(o.tipo==='sword')return (P.eq.sword||'ciano')===o.id;return (P.eq[o.tipo]||'')===o.id}
function useItem(o){const S=A.S,P=A.P;if(o.tipo==='fin'){S.fin=o.id;if(A.me)A.me.fin=o.id;const s=$('sFin');if(s)s.value=o.id}else if(o.tipo==='anun'){S.kbs=o.id;const s=$('sKbs');if(s)s.value=o.id}else{P.eq[o.tipo]=o.id;if(A.myCos)A.myCos()}A.save();try{if(window.EfAbate&&EfAbate.refreshCfg)EfAbate.refreshCfg()}catch(e){}}
function renderCat(tipo,g,h){
  g.textContent='';g.classList.remove('mldest');h.textContent=CAT_H[tipo]||'';
  const L=A.lojaItens().filter(o=>o.tipo===tipo).sort((a,b)=>A.RAR_ORD.indexOf(a.raridade)-A.RAR_ORD.indexOf(b.raridade)||(a.moeda==='diamante')-(b.moeda==='diamante')||a.preco-b.preco);
  for(const o of L){const R=A.RARITY[o.raridade]||A.RARITY.comum,own=owns(o),c=el('div','ccard mlc r-'+o.raridade);c.style.setProperty('--rc',R.c);c.style.setProperty('--rg',R.glow);
    const ic=el('i','swatch big');thumbInto(ic,tipo,o.id);const r=el('em','tier',R.n);r.style.color=R.c;const btn=el('button','btn sm'+(own?' g':''));btn.type='button';
    if(own){const on=isUsing(o);btn.textContent=on?'Usando':'Usar';btn.disabled=on;btn.addEventListener('click',()=>{useItem(o);try{A.sfx.pick()}catch(e){}A.renderShop()})}
    else{btn.textContent='Comprar '+A.priceTxt(o.ref);btn.addEventListener('click',()=>{if(!A.pay(o.ref)){A.sub('Moedas insuficientes',1.4);return}const Lo=A.P.own[tipo];if(Array.isArray(Lo)&&!Lo.includes(o.id))Lo.push(o.id);A.save();A.mwEv('compra',{tipo,item:o.id,nivel:0});try{A.sfx.pick()}catch(e){}A.renderTop();A.renderShop()})}
    const sm=o.colecao&&A.COLECOES[o.colecao]?el('small',null,A.COLECOES[o.colecao].n):null;c.append(ic,r,el('b',null,o.nome));if(sm)c.append(sm);c.append(btn);if(tipo==='wing'||tipo==='hat'||tipo==='sword'){c.addEventListener('click',()=>{pvSet(tipo,o.id);for(const q of g.children)q.classList.toggle('sel',q===c)});if(PV.tipo===tipo&&PV.id===o.id)c.classList.add('sel')}g.append(c)}
}

// ---------- Skins de arma: filtro por arma e por coleção ----------
const SKF={w:'',c:''};
function renderSkins(g,h){
  g.textContent='';g.classList.add('mldest');h.textContent='Cada skin é de UMA arma e só muda o visual (todo mundo vê, também online). Toque numa skin para ver no boneco. Abates com a skin sobem o nível: 2 = brilho, 3 = finalização da coleção.';
  const G=A.GSK,ids=Object.keys(G).sort((a,b)=>A.RAR_ORD.indexOf(G[a].r)-A.RAR_ORD.indexOf(G[b].r)||((G[a].dia||0)*60+(G[a].gold||0))-((G[b].dia||0)*60+(G[b].gold||0)));
  const bar=el('div','mlfilt');const sw=el('select');sw.setAttribute('aria-label','Arma');const sc=el('select');sc.setAttribute('aria-label','Coleção');
  const ws=[];for(const id of ids){const w=skinW(id);if(!ws.includes(w)&&A.WEAP[w])ws.push(w)}
  sw.append(new Option('Todas as armas',''));for(const w of ws)sw.append(new Option(A.WEAP[w].name,w));
  sc.append(new Option('Todas as coleções',''));for(const c in A.COLECOES)if(A.COLECOES[c].itens.some(([t])=>t==='gsk'))sc.append(new Option(A.COLECOES[c].n,c));sc.append(new Option('Sem coleção','-'));
  sw.value=SKF.w;sc.value=SKF.c;const lw=el('label',null,'Arma ');lw.append(sw);const lc=el('label',null,'Coleção ');lc.append(sc);bar.append(lw,lc);g.append(bar);
  const grid=el('div','mlsg');g.append(grid);
  const fill=()=>{grid.textContent='';let n=0;for(const id of ids){const w=skinW(id),cid=A.gskCol(id);if(SKF.w&&w!==SKF.w)continue;if(SKF.c&&(SKF.c==='-'?cid:cid!==SKF.c))continue;n++;
      const card=skinCard(w,id,A.gskEq(w),()=>A.renderShop(),()=>{pvSet('gsk',id);for(const q of grid.children)q.classList.toggle('sel',q.dataset.k===id)},PV.tipo==='gsk'&&PV.id===id,'Arma: '+(A.WEAP[w]?A.WEAP[w].name:w));card.dataset.k=id;grid.append(card)}
    if(!n)grid.append(el('p','whint','Nenhuma skin com esse filtro.'))};
  sw.addEventListener('change',()=>{SKF.w=sw.value;fill()});sc.addEventListener('change',()=>{SKF.c=sc.value;fill()});fill()}

// ---------- Coleções (eventos): skins + finalização da coleção, com pacote ----------
const SOON=[{n:'Dragão — parte 2',ev:'dragao',d:'Novas skins do Dragão para outras armas e a evolução da finalização. Em breve.'}];
function renderCols(g,h){
  g.textContent='';g.classList.add('mldest');h.textContent='Cada coleção tem skins para armas diferentes e a sua FINALIZAÇÃO: ela toca quando o último abate da rodada é com uma skin da coleção no nível 3 (o pacote já libera). Sem isso, toca a Padrão.';
  const wrap=el('div','mlcols');
  for(const cid in A.COLECOES){const b=bundleInfo(cid);if(!b)continue;const C=b.C,th=THEME[cid]||['#39a8ff','#081828','#7fe8ff'];const card=el('div','mlcol');card.style.setProperty('--c1',th[0]);card.style.setProperty('--c2',th[1]);card.style.setProperty('--c3',th[2]);
    const hd=el('div','mlcolh');hd.append(el('em','mltag2','Evento · parte '+(C.parte||1)),el('h3',null,C.n));card.append(hd);
    const ul=el('div','mlitems');for(const o of b.items){const R=A.RARITY[o.raridade]||A.RARITY.comum,it=el('div','mlit'+(owns(o)?' own':''));it.style.setProperty('--rc',R.c);const ic=el('i','swatch');thumbInto(ic,o.tipo,o.id);
      const sub=o.tipo==='gsk'?'Skin · '+(A.WEAP[skinW(o.id)]?A.WEAP[skinW(o.id)].name:''):o.tipo==='fin'?'Finalização da coleção':TIPO_N[o.tipo];
      it.append(ic,el('b',null,o.nome),el('small',null,sub+' · '+R.n+(owns(o)?' · já é seu':'')));it.addEventListener('click',()=>pvSet(o.tipo,o.id));ul.append(it)}
    card.append(ul);
    if(C.fin)card.append(el('p','whint','Finalização '+A.COSX.fin[C.fin].n+': com a skin desta coleção no nível 3 ('+A.GSK_LV[2]+' abates com ela) ou comprando o pacote.'));
    const pr=el('div','mlprice');if(b.miss.length){pr.append(el('s',null,pTxt(b.full)),el('b',null,pTxt(b.price)),el('em','mloff','-'+DESC+'%'))}else pr.append(el('b',null,'Você já tem tudo!'));
    const btn=el('button','btn mlbuy',b.miss.length?'Comprar pacote':'Comprado');btn.type='button';btn.disabled=!b.miss.length;btn.addEventListener('click',()=>buyBundle(cid));card.append(pr,btn);wrap.append(card)}
  for(const q of SOON){const card=el('div','mlcol soon');card.append(el('em','mltag2','Em breve'),el('h3',null,q.n),el('p','whint',q.d));wrap.append(card)}
  g.append(wrap)}

// ---------- Itens da partida (no lugar das antigas Habilidades): liberar com ouro ----------
const ITF={c:'',q:''};
function renderItems(g,h){
  g.textContent='';g.classList.add('mldest');h.textContent='Itens para o Plante a Bomba, X1 e Todos contra todos. Libere com ouro (ganho nas partidas e missões) e escolha os 4 da partida na aba Itens. Comum ● 600 · Raro ● 2000 · Épico ● 4000 · Lendário ● 7000.';
  const bar=el('div','mlitbar');const tabs=el('div','seg small mlitt');
  const mk=(k,n,c)=>{const b=el('button',ITF.c===k?'sel':'',n);b.type='button';if(c)b.style.setProperty('--cc',c);b.addEventListener('click',()=>{ITF.c=k;for(const q of tabs.children)q.classList.toggle('sel',q===b);fill()});tabs.append(b)};
  mk('','Todos');for(const c in A.CLASSES)mk(c,A.CLASSES[c].n,A.CLASSES[c].c);
  const q=el('input','mlsearch');q.type='search';q.placeholder='Pesquisar item…';q.value=ITF.q;q.setAttribute('aria-label','Pesquisar item');q.addEventListener('input',()=>{ITF.q=q.value;fill()});
  q.addEventListener('keydown',e=>e.stopPropagation());bar.append(tabs,q);g.append(bar);
  const grid=el('div','mlitg');g.append(grid);A.accBind(grid);
  const norm=t=>String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const fill=()=>{grid.textContent='';const qq=norm(ITF.q.trim());
    const L=A.ITEM_IDS.filter(id=>(!ITF.c||A.ITEMS[id].c===ITF.c)&&(!qq||norm(A.ITEMS[id].n+' '+A.ITEMS[id].d+' '+A.CLASSES[A.ITEMS[id].c].n).includes(qq)));
    L.sort((a,b)=>(A.itemOwned(a)-A.itemOwned(b))||A.ITEMS[a].r-A.ITEMS[b].r);
    for(const id of L){const it=A.ITEMS[id],R=A.RAR[it.r],own=A.itemOwned(id),C=A.CLASSES[it.c],c=el('div','ccard mlitc'+(own?' own':''));c.style.setProperty('--rc',R[2]);c.dataset.i=id;
      const ic=el('i','mlitic');ic.innerHTML=A.icoH(id);const nm=el('b',null,it.n);const rr=el('em','tier',R[0]+' · '+C.n);rr.style.color=R[2];
      const d=el('span','itd',it.d);const x=el('s','mlx','▼');x.setAttribute('role','button');x.tabIndex=0;x.setAttribute('aria-label','Ver detalhes');
      const btn=el('button','btn sm'+(own?' g':''));btn.type='button';
      if(own){btn.textContent=A.kit4.includes(id)?'No seu kit':'Liberado ✓';btn.disabled=true}
      else{const pr=A.itemGold(id);btn.textContent='Liberar '+A.priceTxt(pr);btn.addEventListener('click',()=>{if(!A.pay(pr)){A.sub('Ouro insuficiente',1.4);return}const Lo=A.P.own.item||(A.P.own.item=[]);if(!Lo.includes(id))Lo.push(id);A.save();A.mwEv('compra',{tipo:'item',item:id,nivel:0});try{A.sfx.pick()}catch(e){}A.sub(it.n+' liberado! Escolha na aba Itens.',2);A.renderTop();cur();fill()})}
      c.append(ic,nm,rr,x,d,btn);grid.append(c)}
    if(!L.length)grid.append(el('p','whint','Nenhum item encontrado.'))};
  fill()}

// ---------- vitrine: o boneco à esquerda veste o item escolhido; skin de arma: "Segurando" ou "Só a arma" ----------
const PV={tipo:'',id:'',wk:'',mode:'hold',raf:0,last:0,on:false};
function pvDom(){let d=$('mlPv');const show=!!(A&&H.on&&H.k==='loja'&&$('pShop')&&$('pShop').classList.contains('show'));
  if(!d){if(!show)return;d=el('div');d.id='mlPv';const lab=el('div','mlpvl');const tg=el('div','mlpvt');for(const [m,n] of [['hold','Segurando'],['gun','Só a arma']]){const b=el('button',null,n);b.type='button';b.dataset.m=m;b.addEventListener('click',()=>{PV.mode=m;pvApply();pvDom()});tg.append(b)}
    const cv=el('canvas','mlpvc');cv.width=640;cv.height=320;d.append(cv,lab,tg);document.body.append(d)}
  const gsk=PV.tipo==='gsk';d.hidden=!show||!PV.tipo;d.classList.toggle('gun',gsk&&PV.mode==='gun');d.querySelector('.mlpvt').hidden=!gsk;
  for(const b of d.querySelectorAll('.mlpvt button'))b.classList.toggle('sel',b.dataset.m===PV.mode);
  const o=PV.tipo?catItem(PV.tipo==='item'?'':PV.tipo,PV.id):null;d.querySelector('.mlpvl').textContent=PV.tipo?'Vitrine: '+(o?o.nome:'')+(gsk&&A.WEAP[PV.wk]?' · '+A.WEAP[PV.wk].name:''):'';
  if(show&&gsk&&PV.mode==='gun')pvLive()}
function pvSet(tipo,id){if(!A)return;if(tipo==='fin'||tipo==='anun'){const cid=Object.keys(A.COLECOES).find(c=>A.COLECOES[c].itens.some(([t,i])=>t===tipo&&i===id));const sk=cid&&A.COLECOES[cid].itens.find(([t])=>t==='gsk');if(!sk){pvDom();return}tipo='gsk';id=sk[1]}
  pvClear(true);PV.tipo=tipo;PV.id=id;PV.wk=tipo==='gsk'?skinW(id):'';pvApply();pvDom()}
function pvApply(){const me=A.me;if(!me)return;
  if(PV.tipo==='wing'||PV.tipo==='hat'||PV.tipo==='sword'){A.myCos();if(PV.tipo==='wing')me.wing=PV.id;else if(PV.tipo==='hat')me.hat=PV.id;else me.swordC=PV.id;A.applyCos(me);if(PV.tipo==='sword'){me.main=A.S.main;A.equip(me)}PV.on=true}
  else if(PV.tipo==='gsk'&&A.WEAP[PV.wk]){me.main=PV.wk;if(A.WEAP[PV.wk].cat==='pist')me.sec=PV.wk;A.equip(me);H.prev=true;A.GSK_PV.wk=PV.wk;A.GSK_PV.id=PV.id;A.gskEqChanged();PV.on=true}}
function pvClear(keep){if(!A)return;if(A.GSK_PV.wk){A.GSK_PV.wk='';A.GSK_PV.id='';A.gskEqChanged()}if(PV.on){PV.on=false;try{A.myCos()}catch(e){}}if(!keep){PV.tipo='';PV.id='';PV.wk=''}
  if(H.prev&&keep&&A.me){const me=A.me;me.main=A.S.main;me.sec=A.S.sec;A.equip(me);H.prev=false}}
function pvLive(){if(PV.raf)return;const f=()=>{PV.raf=0;const d=$('mlPv');if(!d||d.hidden||!d.classList.contains('gun')||PV.tipo!=='gsk')return;const now=performance.now();
  if(now-PV.last>50){PV.last=now;A.GSKT.value=(now/1000)%3600;A.gpvDraw(PV.wk,A.gskLevel(PV.id)>=2&&A.gskOwned(PV.id)?PV.id+'~'+A.gskLevel(PV.id):PV.id,d.querySelector('canvas'),now/1300)}PV.raf=requestAnimationFrame(f)};PV.raf=requestAnimationFrame(f)}

// ---------- fotos dos itens (no lugar das letras) ----------
// 3D (asas, cabeças): desenhadas uma vez com o renderer do jogo numa textura fora da tela; 2D (espadas, finalizações, anúncio).
// Guardadas num Map: a segunda vez é só copiar. Uma foto por quadro, para não travar.
const TH={c:new Map(),q:[],busy:false,sc:null,cam:null,rt:null,buf:null,tc:null};
function thumbInto(host,tipo,id){if(!host)return;host.textContent='';host.classList.add('mlthumb');host.style.background='';const cv=el('canvas','mlcv');cv.width=cv.height=112;host.append(cv);
  const k=tipo+'|'+id,c=TH.c.get(k);if(c){cv.getContext('2d').drawImage(c,0,0);return}
  if(tipo==='sword'||tipo==='fin'||tipo==='anun'){draw2d(tipo,id,cv);keep(k,cv);return}
  if(tipo==='gsk'){const d=A.GSK[id],wk=d&&d.w!=='*'?d.w[0]:'rifle';A.gpvQueue(wk,id,cv);return}
  TH.q.push([tipo,id,cv,k]);if(!TH.busy){TH.busy=true;requestAnimationFrame(thPump)}}
function keep(k,cv){const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;c.getContext('2d').drawImage(cv,0,0);TH.c.set(k,c)}
function thPump(){const it=TH.q.shift();if(!it){TH.busy=false;return}const [tipo,id,cv,k]=it;
  if(TH.c.has(k)){cv.getContext('2d').drawImage(TH.c.get(k),0,0)}else if(cv.isConnected){try{snap3d(tipo,id,cv);keep(k,cv)}catch(e){console.warn('[menu] foto',e)}}else TH.q.push(it);
  if(TH.q.length&&TH.q.every(q=>!q[2].isConnected)){TH.q.length=0}requestAnimationFrame(thPump)}
function snap3d(tipo,id,cv){
  if(!TH.sc){const sc=new T.Scene();sc.add(new T.HemisphereLight(0xe8f4ff,0x40352c,1.1));const d=new T.DirectionalLight(0xffffff,1.1);d.position.set(2,3,4);sc.add(d);const d2=new T.DirectionalLight(0x9fc4ff,.5);d2.position.set(-3,1,-3);sc.add(d2);TH.sc=sc;TH.cam=new T.PerspectiveCamera(30,1,.01,50)}
  const grp=new T.Group(),made=[];
  if(tipo==='wing'){const w=A.cosWing(id);grp.add(w);made.push(w);const body=new T.Mesh(new T.BoxGeometry(.42,.6,.22),A.M(0x5a6a7e,{roughness:.6}));body.position.set(0,.05,-.14);grp.add(body);made.push(body)}
  else if(tipo==='hat'){const hd=new T.Mesh(new T.SphereGeometry(.33,20,14),A.M(0x7d8ea4,{roughness:.55,metalness:.2}));hd.position.y=-.28;grp.add(hd);made.push(hd);const visor=new T.Mesh(new T.BoxGeometry(.36,.1,.1),A.M(0xffc23a,{emissive:0x5a3a00}));visor.position.set(0,-.25,.29);grp.add(visor);made.push(visor);const h=A.cosHat(id);grp.add(h);made.push(h)}
  else return;
  const piv=new T.Group();piv.add(grp);TH.sc.add(piv);piv.rotation.set(.12,tipo==='wing'?Math.PI+.35:-.45,0);piv.updateMatrixWorld(true);
  const bb=new T.Box3().setFromObject(piv),c=bb.getCenter(new T.Vector3()),sz=bb.getSize(new T.Vector3());piv.position.copy(c).negate();piv.updateMatrixWorld(true);
  const R=A.renderer,W=cv.width,Hh=cv.height;if(!TH.rt||TH.rt.width!==W){if(TH.rt)TH.rt.dispose();TH.rt=new T.WebGLRenderTarget(W,Hh);TH.rt.texture.encoding=R.outputEncoding;TH.buf=new Uint8Array(W*Hh*4)}
  const cam=TH.cam,m=Math.max(sz.x,sz.y,sz.z*.7,.3);cam.aspect=1;cam.updateProjectionMatrix();cam.position.set(0,0,m*2.15);cam.lookAt(0,0,0);
  const pc=R.getClearColor(new T.Color()),pa=R.getClearAlpha(),prt=R.getRenderTarget();R.setRenderTarget(TH.rt);R.setClearColor(0,0);R.clear();R.render(TH.sc,cam);R.readRenderTargetPixels(TH.rt,0,0,W,Hh,TH.buf);R.setRenderTarget(prt);R.setClearColor(pc,pa);
  TH.sc.remove(piv);for(const o of made)o.traverse(q=>{if(q.isMesh&&q.material&&q.material.dispose)q.material.dispose()});
  const tc=TH.tc||(TH.tc=document.createElement('canvas'));tc.width=W;tc.height=Hh;const tx=tc.getContext('2d'),im=tx.createImageData(W,Hh),row=W*4;for(let y=0;y<Hh;y++)im.data.set(TH.buf.subarray((Hh-1-y)*row,(Hh-y)*row),y*row);tx.putImageData(im,0,0);
  const x=cv.getContext('2d');x.clearRect(0,0,W,Hh);x.drawImage(tc,0,0)}
function hex(n){return '#'+(n>>>0).toString(16).padStart(6,'0')}
function draw2d(tipo,id,cv){const x=cv.getContext('2d'),W=cv.width,Hh=cv.height;x.clearRect(0,0,W,Hh);x.save();x.lineCap='round';x.lineJoin='round';
  if(tipo==='sword'){const s=A.SWORDS[id]||{c:0x39e6ff},col=hex(s.c);x.translate(W/2,Hh/2);x.rotate(-Math.PI/4);
    let gr=col;if(s.rainbow){gr=x.createLinearGradient(0,-44,0,30);['#ff3030','#ffb030','#fff040','#3aff6a','#39a8ff','#b05aff'].forEach((c,i)=>gr.addColorStop(i/5,c))}
    x.shadowColor=s.rainbow?'#ff5ad8':col;x.shadowBlur=14;x.fillStyle=gr;x.beginPath();x.moveTo(-5,22);x.lineTo(-5,-38);x.lineTo(0,-48);x.lineTo(5,-38);x.lineTo(5,22);x.closePath();x.fill();
    x.shadowBlur=0;x.fillStyle='rgba(255,255,255,.75)';x.fillRect(-1.5,-38,3,58);x.fillStyle='#2b3038';x.fillRect(-13,22,26,6);x.fillStyle='#4a505a';x.fillRect(-4,28,8,18);x.fillStyle='#ffc23a';x.fillRect(-5,45,10,4)}
  else if(tipo==='fin'){const R=A.RARITY[(A.COSX.fin[id]||{}).r]||A.RARITY.comum;x.translate(W/2,Hh/2);x.shadowColor=R.c;x.shadowBlur=12;
    if(id==='arvore'){x.fillStyle='#6b4a2a';x.fillRect(-5,4,10,34);x.fillStyle='#3adb6a';for(const [a,b,r] of [[0,-16,24],[-18,-2,16],[18,-2,16],[0,-34,14]]){x.beginPath();x.arc(a,b,r,0,7);x.fill()}x.fillStyle='#d6ffb0';for(const [a,b] of [[-8,-20],[10,-12],[2,-34]]){x.beginPath();x.arc(a,b,3,0,7);x.fill()}}
    else if(id==='robo'){x.fillStyle='#7a828e';x.fillRect(-26,-26,52,44);x.fillStyle='#4a525e';x.fillRect(-18,18,36,14);x.fillStyle='#ff2a2a';x.shadowColor='#ff2a2a';x.fillRect(-18,-12,12,8);x.fillRect(6,-12,12,8);x.strokeStyle='#c0c8d0';x.lineWidth=4;x.beginPath();x.moveTo(0,-26);x.lineTo(0,-40);x.stroke();x.fillStyle='#ffc23a';x.beginPath();x.arc(0,-42,5,0,7);x.fill()}
    else if(id==='dragao'){x.fillStyle='#d8321e';x.beginPath();x.moveTo(-30,8);x.lineTo(-6,-14);x.lineTo(14,-10);x.lineTo(26,-22);x.lineTo(34,-14);x.lineTo(20,-2);x.lineTo(6,10);x.closePath();x.fill();x.fillStyle='#a81e14';x.beginPath();x.moveTo(-8,-10);x.lineTo(-26,-40);x.lineTo(4,-16);x.closePath();x.fill();x.shadowColor='#ff7a1a';x.fillStyle='#ffb24a';x.beginPath();x.moveTo(32,-12);x.lineTo(46,20);x.lineTo(24,22);x.closePath();x.fill();x.fillStyle='#fff27a';x.beginPath();x.arc(26,-16,2.5,0,7);x.fill()}
    else if(id==='portal'){for(let i=0;i<4;i++){x.strokeStyle=['#ff5ad8','#b05aff','#5a8aff','#39e6ff'][i];x.lineWidth=5;x.beginPath();x.ellipse(0,0,40-i*9,30-i*7,0,i,i+5.2);x.stroke()}x.fillStyle='#fff';x.beginPath();x.arc(0,0,5,0,7);x.fill()}
    else{x.fillStyle='#cfd8dc';x.beginPath();x.arc(0,-6,24,0,7);x.fill();x.fillRect(-14,10,28,14);x.fillStyle='#1a2026';x.beginPath();x.arc(-9,-6,6,0,7);x.arc(9,-6,6,0,7);x.fill()}}
  else if(tipo==='anun'){const B=(window.EfAbate&&window.EfAbate.BANNERS||{})[id]||{c1:'#fff',c2:'#ffc23a',glow:'#ffb020'};x.translate(W/2,Hh/2);x.rotate(-.12);
    x.fillStyle='rgba(10,14,24,.85)';x.fillRect(-52,-20,104,40);x.strokeStyle=B.c2;x.lineWidth=3;x.strokeRect(-52,-20,104,40);
    let gr=x.createLinearGradient(0,-14,0,14);gr.addColorStop(0,B.c1);gr.addColorStop(1,B.c2);if(B.rainbow){gr=x.createLinearGradient(-40,0,40,0);gr.addColorStop(0,B.c2);gr.addColorStop(.5,B.c1);gr.addColorStop(1,B.c3||'#38f5ff')}
    x.font='bold 30px "Chakra Petch",sans-serif';x.textAlign='center';x.textBaseline='middle';x.shadowColor=B.glow;x.shadowBlur=12;x.fillStyle=gr;x.fillText('ACE',0,2)}
  x.restore()}

// ---------- menu ☰ e etiquetas ----------
function initDom(){
  const mh=$('mHub'),ml=$('mLeft');
  if(mh&&ml){mh.addEventListener('click',e=>{e.stopPropagation();ml.hidden=!ml.hidden;mh.setAttribute('aria-expanded',ml.hidden?'false':'true')});
    document.addEventListener('pointerdown',e=>{if(!ml.hidden&&!ml.contains(e.target)&&!mh.contains(e.target)){ml.hidden=true;mh.setAttribute('aria-expanded','false')}});
    for(const [id,k] of [['mArmsB','armsB'],['mArmsR','armsR'],['mEquip','itens'],['mBag','mochila'],['mLooks','visual'],['mChars','chars'],['mShop','loja']]){const b=$(id);if(b)b.addEventListener('click',()=>open(k))}}
  const x=$('hubX');if(x)x.addEventListener('click',close);
  addEventListener('keydown',e=>{if(e.key==='Escape'&&H.on&&A&&!A.mode){e.preventDefault();close()}});
  tabs()}

window.MenuLoja={
  init(api){A=api;T=api.T;vecs();initDom();initPointer()},
  build,cam,onShow,open,close,shopTab,thumbInto,
  get on(){return H.on},get tab(){return H.k},
  // para os testes: posição na tela de um objeto (id do TDEF) e a lista dos que estão ativos
  screenPos(id){const t=TG.find(q=>q.id===id);if(!t||!t.on)return null;const b=tBox(t);if(!b)return null;b.getCenter(V.e);if(t.d.hero)V.e.y=1.3;else if(t.d.p)V.e.y=b.min.y+(b.max.y-b.min.y)*.78;V.e.project(A.camera);return {x:(V.e.x+1)*innerWidth/2,y:(1-V.e.y)*innerHeight/2}},
  targets(){return TG.filter(t=>t.on).map(t=>t.id)},
  offers(){return dailyOffers(Date.now())},preview:(t,id)=>pvSet(t,id),get pv(){return {tipo:PV.tipo,id:PV.id,wk:PV.wk,mode:PV.mode}},pvMode(m){PV.mode=m;pvApply();pvDom()},featured(){return featured(Date.now())},bundle:c=>bundleInfo(c||featured(Date.now()))
};
})();

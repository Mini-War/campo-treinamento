'use strict';
{
const T=THREE;
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const rnd=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.floor(Math.random()*a.length)];
let isTouch=matchMedia('(pointer:coarse)').matches&&!matchMedia('(pointer:fine)').matches||(!matchMedia('(pointer:fine)').matches&&navigator.maxTouchPoints>0);
if(!isTouch)document.body.classList.add('desk');else $('keyhelp').style.display='none';
document.body.classList.add('inmenu');
const QS=new URLSearchParams(location.search);
const SKILLS=false; // habilidade de clones guardada (desligada por enquanto)

/* =================== configurações =================== */
const KEY='campoTreino.v1';
const DEF_LAYOUT={inspect:[.575,.72],freelook:[.42,.9],rotL:[.6,.55],rotR:[.72,.55],item:[.83,.36],item2:[.83,.18],item3:[.72,.18],shop:[.25,.3],streak:[.5,.62],gswap:[.665,.36],stick:[.15,.72],fire:[.85,.70],scope:[.69,.72],jump:[.945,.88],skill:[.945,.5],grenade:[.73,.5],reload:[.75,.9],swap:[.945,.27],action:[.6,.5],crouch:[.865,.95],prone:[.635,.93]};
const BASE={inspect:44,freelook:56,rotL:62,rotR:62,item:60,item2:56,item3:56,streak:58,gswap:44,stick:150,fire:96,scope:62,jump:70,skill:64,grenade:62,shop:62,reload:58,swap:58,action:66,crouch:54,prone:50};
const MODEN={bomba:'Plante a bomba',tdm:'Mata-mata em equipe',dm:'Todos contra todos',zombi:'Zumbis 3×3',ctf:'Capturar a bandeira',dom:'Domínio',rei:'Caça ao rei',infec:'Infecção',coop:'Sobrevivência',mmb:'Mata-mata estilo bomba',x1:'X1 (1 contra 1)',ffa6:'Todos contra todos (até 6)'};
const MODED={bomba:'Ataque leva a bomba até o local A ou B. Defesa impede ou desarma. Sem renascer na rodada. Compra de armas a cada rodada. 12 rodadas de cada lado; vence quem fizer 13. Em 12 a 12, prorrogação: uma rodada de cada lado até alguém abrir 2 de vantagem.',tdm:'Dois times. Cada abate vale um ponto. Tem loja de armas.',dm:'Cada um por si. Tem loja de armas.',zombi:'Humanos contra zumbis em rodadas. Vence quem ganhar 3.',ctf:'Roube a bandeira do outro time e leve para a sua base. 3 capturas vencem.',dom:'Domine os pontos A, B e C. Cada ponto dá 1 ponto por segundo. 150 vencem.',rei:'Cada time tem um rei com mais vida. Derrube o rei inimigo para vencer a rodada.',infec:'Todos começam humanos. Um vira zumbi e quem ele pegar também vira.',coop:'Você e seus amigos contra ondas de zumbis e feras.'};
const MODES=['tdm','dm','bomba','mmb','zombi','ctf','dom','rei','infec','coop','x1','ffa6'];
MODED.x1='Um contra um, com o tiro do Plante a Bomba. Sem dinheiro: armas grátis e até 3 itens que recarregam sozinhos. Vence quem fizer 5 abates (ou mais abates em 5 min).';
MODED.ffa6='Cada um por si, até 6 jogadores, com o tiro do Plante a Bomba. Sem dinheiro: armas grátis e até 3 itens que recarregam sozinhos. Vence quem fizer 10 abates (ou mais abates em 5 min).';
// X1 e Todos contra todos (até 6): sub-mapas = um pedaço de um mapa grande, fechado com barreiras de energia azul.
// r: retângulos da área [x0,z0,x1,z1,yMin,yMax] (pés do jogador); sp: escadas em caracol (Véspera) do 2º andar ficam de fora (1 = só o buraco no 3º andar; 2 = barreira azul na boca da escada, logo depois do 2º degrau)
const SUBMAPS={
  nacar1:{base:'nacar',n:'Nácar 1',d:'Bomb A · Cabine',r:[[-60,-33,-19,28,-5,8]]},
  nacar2:{base:'nacar',n:'Nácar 2',d:'Bomb B · Motor',r:[[-17,-34,9,16,-5,8]]},
  nacar3:{base:'nacar',n:'Nácar 3',d:'Bomb C · Hangar',r:[[17,-22,45,17,-5,8],[12,4,17,17,-5,8],[45,-5,69,14,-5,8]]},
  vespera1:{base:'vespera',n:'Véspera 1',d:'1º e 2º andar',r:[[-60,-60,60,60,-6,14.5]],sp:2},
  vespera2:{base:'vespera',n:'Véspera 2',d:'3º andar',r:[[-60,-60,60,60,14.5,40]],sp:1},
  kepler1:{base:'kepler',n:'Kepler 1',d:'Metade de cima',r:[[-80,-80,80,-.5,-20,60]]},
  kepler2:{base:'kepler',n:'Kepler 2',d:'Metade de baixo',r:[[-80,.5,80,80,-20,60]]}};
const ARENA_MAPS=['nacar1','nacar2','nacar3','vespera1','vespera2','kepler1','kepler2','lua'];
const arenaM=m=>m==='x1'||m==='ffa6';
// renascer: fica fora do mapa até RESPAWN_MAX s com a loja aberta; o botão Pronto só funciona depois de RESPAWN_MIN s. Bots voltam entre BOT_RESPAWN[0] e [1] s
const RESPAWN_MAX=15,RESPAWN_MIN=3,BOT_RESPAWN=[5,15];
const ARENA_WIN={x1:5,ffa6:10},ARENA_TIME=300,ARENA_RESPAWN=3,ARENA_PREP=30,ARENA_SHOP_AFTER=10;
// tempo de recarga dos itens no X1 / Todos contra todos, por raridade (segundos): Comum (cinza), Raro, Épico, Lendário
const ITEM_CD=[15,30,50,75];
// itens com mais de um uso: cada uso é uma carga, e cada carga recarrega sozinha no tempo da raridade
const ITEM_CHARGES={fumacas:3,bombardeio:2,fios:2,ancora:2};
// itens que só ajudam aliado não servem quando é cada um por si
const ARENA_NO_ITEMS=['cura','reviver'];
const MAPS=['praia','predio','navio','neve','shopping','lua','represa','fazenda','metro','castelo','kepler','vespera','nacar','ruptura','custom'].concat(Object.keys(SUBMAPS)),BIGMAP={kepler:1,vespera:1,nacar:1,ruptura:1,navio:1,neve:1,shopping:1,lua:1,represa:1,fazenda:1,metro:1,castelo:1};
const MODEMAPS={x1:ARENA_MAPS,ffa6:ARENA_MAPS,mmb:['vespera','nacar','ruptura','lua'],bomba:['kepler','vespera','nacar','ruptura','lua','represa','metro','castelo','custom'],ctf:['praia','neve','fazenda','navio','custom'],dom:['shopping','predio','fazenda','navio','custom'],coop:['praia']};
const FREEMAPS=['praia','predio','navio','neve','shopping','fazenda','kepler','vespera','custom'];
const mapsFor=m=>MODEMAPS[m]||FREEMAPS;
const DIFFS=['ufacil','facil','medio','dificil','impossivel'];
const DEF_CFG={diff:'medio',side:0,mode:'tdm',map:'praia',limit:30,time:600,size:3,bots:5,fill:1,inf:true,gren:true,fly:true};
const copy=o=>JSON.parse(JSON.stringify(o));
let S={csz:{},custom:null,tint:'',gskin:'',music:true,voice:true,assist:false,fpv:false,main:'rifle',sec:'pistol',ztype:'normal',mmRot:false,autoFull:true,sens:1,size:1,alpha:.8,invert:false,quality:'auto',fpsShow:false,fpsCap:0,sound:true,prim:'rifle',mel:'sword',thr:'gren',name:'',char:'ninja',layout:copy(DEF_LAYOUT),hud:{},cfg:copy(DEF_CFG)};
try{const raw=localStorage.getItem(KEY);if(raw){const o=JSON.parse(raw);S=Object.assign(S,o);S.layout=Object.assign(copy(DEF_LAYOUT),o.layout||{});S.cfg=Object.assign(copy(DEF_CFG),o.cfg||{});S.hud=o.hud||{}}}catch(e){}
if(!S.name)S.name='Jogador'+Math.floor(rnd(10,99));
// qualidade gráfica: 'auto' passou a ser o padrão (quem estava em 'alta' sem nunca ter escolhido vai para o automático; no PC o automático começa em Alta)
if(!S.qv2){S.qv2=1;if(S.quality==='alta')S.quality='auto'}if(!['auto','alta','media','baixa','eco'].includes(S.quality))S.quality='auto';
const XPX0='0'.repeat(225).split('');for(let i=4;i<11;i++){if(i<6||i>8){XPX0[7*15+i]='1';XPX0[i*15+7]='1'}}
const XDEF={style:'cruz',color:'#ffffff',size:9,thick:2,gap:6,outline:true,dot:false,dyn:true,alpha:1,red:true,px:XPX0.join('')};
S.cross=Object.assign({},XDEF,S.cross||{});if(typeof S.cross.px!=='string'||S.cross.px.length!==225)S.cross.px=XDEF.px;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const homeX=()=>S.home==='x1',homeB=()=>S.home!=='outros'&&S.home!=='x1';
const KDEF={up:'KeyW',down:'KeyS',left:'KeyA',right:'KeyD',jump:'Space',crouch:'KeyC',prone:'KeyX',reload:'KeyR',swap:'KeyQ',grenade:'KeyG',gswap:'KeyB',action:'KeyE',scope:'KeyZ',skill:'KeyV',shop:'KeyF',streak:'KeyK',main:'Digit1',sec:'Digit2',mel:'Digit3',fpv:'KeyP',board:'Tab',chat:'KeyT',item:'KeyH',item2:'KeyY',item3:'KeyO',drop:'KeyJ',dumAdd:'KeyN',dumAlly:'KeyU',dumDel:'Delete',campoItems:'KeyI',map:'KeyM',inspect:'KeyL'};
const KNAME={up:'Andar para frente',down:'Andar para trás',left:'Andar para a esquerda',right:'Andar para a direita',jump:'Pular / escalar',crouch:'Agachar (correndo: deslizar)',prone:'Deitar',reload:'Recarregar',swap:'Trocar arma',grenade:'Granada (segure e solte)',gswap:'Trocar granada',action:'Ação (plantar, portas, pegar)',scope:'Mira (também botão direito)',skill:'Habilidade',shop:'Loja',streak:'Usar recompensa',main:'Arma principal',sec:'Pistola',mel:'Faca / espada',fpv:'Primeira / terceira pessoa',board:'Ver ranking (segurar)',chat:'Chat rápido',item:'Item 1 (Plante a Bomba)',item2:'Item 2 (Plante a Bomba)',item3:'Item 3 (X1)',drop:'Jogar arma fora',dumAdd:'Treino: colocar boneco',dumAlly:'Treino: boneco aliado',dumDel:'Treino: remover boneco',campoItems:'Treino: escolher item',map:'Mapa grande',inspect:'Inspecionar arma'};
S.keys=Object.assign({},KDEF,S.keys||{});if(S.keys.dumAlly==='KeyM'&&S.keys.map==='KeyM')S.keys.dumAlly='KeyU';
const KEYB=a=>S.keys[a]||KDEF[a];
const keyName=c=>!c?'—':c==='Space'?'Espaço':c.startsWith('Key')?c.slice(3):c.startsWith('Digit')?c.slice(5):c.startsWith('Numpad')?'Num '+c.slice(6):({ShiftLeft:'Shift',ShiftRight:'Shift dir.',ControlLeft:'Ctrl',ControlRight:'Ctrl dir.',AltLeft:'Alt',AltRight:'Alt Gr',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Tab:'Tab',CapsLock:'Caps',Enter:'Enter',Backspace:'Apagar',Backquote:'\'',Minus:'-',Equal:'=',BracketLeft:'[',BracketRight:']',Semicolon:'Ç',Quote:'~',Comma:',',Period:'.',Slash:';',IntlBackslash:'\\',Backslash:']'})[c]||c;
const ctlEls=[...document.querySelectorAll('.ctl')];
const hmEls=[...document.querySelectorAll('.hm')];
const ctl=id=>document.querySelector('.ctl[data-id='+id+']');
let editing=false;
function applyLayout(){
  const W=innerWidth,H=innerHeight,f=clamp(Math.min(W,H)/420,.72,1.15);
  for(const el of ctlEls){
    const id=el.dataset.id,[x,y]=S.layout[id]||DEF_LAYOUT[id],s=Math.round(BASE[id]*S.size*f*((S.csz||{})[id]||1));
    el.style.width=el.style.height=s+'px';el.style.left=clamp(x*W,s/2+2,W-s/2-2)+'px';el.style.top=clamp(y*H,s/2+2,H-s/2-2)+'px';
    el.style.fontSize=Math.max(9,Math.round(s*.14))+'px';
  }
  for(const el of hmEls){const z=(S.csz||{})['h_'+el.dataset.hid];el.style.scale=z&&z!==1?String(z):'';const p=S.hud[el.dataset.hid];if(p){el.classList.add('moved');el.style.left=p[0]*W+'px';el.style.top=p[1]*H+'px'}else{el.classList.remove('moved');el.style.left=el.style.top=''}}
  document.documentElement.style.setProperty('--ca',S.alpha);
}

/* =================== áudio =================== */
let AC=null,noiseBuf=null,MASTER=null,REVB=null;
function initAudio(){setTimeout(()=>musicOn(!mode),50);try{if(!AC){AC=new (window.AudioContext||window.webkitAudioContext)();noiseBuf=AC.createBuffer(1,AC.sampleRate*.6,AC.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const cp=AC.createDynamicsCompressor();cp.threshold.value=-16;cp.knee.value=10;cp.ratio.value=5;cp.attack.value=.002;cp.release.value=.18;cp.connect(AC.destination);MASTER=AC.createGain();MASTER.gain.value=1;MASTER.connect(cp);
  REVB=AC.createConvolver();const L=Math.floor(AC.sampleRate*1.4),ib=AC.createBuffer(2,L,AC.sampleRate);for(let c=0;c<2;c++){const q=ib.getChannelData(c);for(let i=0;i<L;i++)q[i]=(Math.random()*2-1)*Math.pow(1-i/L,3.2)}REVB.buffer=ib;const rg=AC.createGain();rg.gain.value=.5;REVB.connect(rg).connect(MASTER)}AC.resume()}catch(e){AC=null}}
const OUT=()=>MASTER||AC.destination;
// som 3D: o barulho sai do lado em que ele acontece (com fone fica bem claro), longe fica abafado, atrás de parede mais abafado ainda
function spot(pos,o){o=o||{};const d=pos.distanceTo(camera.position),max=o.max||70;if(d>max)return null;
  const inG=AC.createGain(),lp=AC.createBiquadFilter();lp.type='lowpass';let fq=20000*Math.pow(1-Math.min(1,d/max),1.6)+700;
  if(o.occ!==false&&d>2&&typeof los==='function'){try{if(!los(_spA.copy(camera.position),_spB.set(pos.x,pos.y+1,pos.z)))fq=Math.min(fq,1100)}catch(e){}}
  lp.frequency.value=fq;const pn=AC.createPanner();pn.panningModel='HRTF';pn.distanceModel='inverse';pn.refDistance=o.ref||2.5;pn.rolloffFactor=o.roll||1.1;pn.maxDistance=max;
  if(pn.positionX){pn.positionX.value=pos.x;pn.positionY.value=pos.y+1;pn.positionZ.value=pos.z}else pn.setPosition(pos.x,pos.y+1,pos.z);
  inG.connect(lp).connect(pn).connect(OUT());if(REVB&&o.wet!==0){const w=AC.createGain();w.gain.value=(o.wet||.25)*Math.min(1,.3+d/30);pn.connect(w).connect(REVB)}return inG}
const _spA=new THREE.Vector3(),_spB=new THREE.Vector3(),_lf=new THREE.Vector3(),_lu=new THREE.Vector3();
function updListener(){if(!AC)return;const L=AC.listener,c=camera.position;camera.getWorldDirection(_lf);_lu.set(0,1,0).applyQuaternion(camera.quaternion);
  if(L.positionX){const t=AC.currentTime;L.positionX.setTargetAtTime(c.x,t,.02);L.positionY.setTargetAtTime(c.y,t,.02);L.positionZ.setTargetAtTime(c.z,t,.02);L.forwardX.setTargetAtTime(_lf.x,t,.02);L.forwardY.setTargetAtTime(_lf.y,t,.02);L.forwardZ.setTargetAtTime(_lf.z,t,.02);L.upX.setTargetAtTime(_lu.x,t,.02);L.upY.setTargetAtTime(_lu.y,t,.02);L.upZ.setTargetAtTime(_lu.z,t,.02)}
  else{L.setPosition(c.x,c.y,c.z);L.setOrientation(_lf.x,_lf.y,_lf.z,_lu.x,_lu.y,_lu.z)}}
// peças de som: ruído filtrado e tom, ligados a um destino (centro ou ponto 3D)
function nz(dst,dur,vol,type,freq,q,at,dl){if(!dst||vol<=0)return;const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain(),t=AC.currentTime+(dl||0);s.buffer=noiseBuf;s.playbackRate.value=.8+Math.random()*.4;f.type=type;f.frequency.value=freq;if(q)f.Q.value=q;
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+(at||.002));g.gain.exponentialRampToValueAtTime(.0005,t+dur);s.connect(f).connect(g).connect(dst);s.start(t,Math.random()*.3);s.stop(t+dur+.05)}
function tn(dst,f1,f2,dur,vol,type,dl){if(!dst||vol<=0)return;const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+(dl||0);o.type=type||'sine';o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0005,t+dur);o.connect(g).connect(dst);o.start(t);o.stop(t+dur+.05)}
// tipo de som de cada arma
const GSND={pistol:'pist',silenciosa:'sil',revolver:'mag',revolver_s:'mag',dual:'pist',mini:'smg',uzi:'smg',dualuzi:'smg',p90:'smg',thompson:'smg',smg:'smg',rifle:'ak',m4:'m4',semi:'dmr',lmg:'lmg',minigun:'mg',shotgun:'shot',auto12:'shot',cannon:'shot',sniper:'snip',awm:'awm',hunt:'snip',dmr:'dmr'};
function gunSound(k,pos,mine){if(!AC||!S.sound)return;const W_=WEAP[k];if(!W_)return;if(W_.flame){if(mine)sfx.flame(.8);else{const d=spot(pos,{max:30});if(d)nz(d,.12,.5,'lowpass',420)}return}
  if(W_.proj||!GSND[k]){const v=mine?1:clamp(1-pos.distanceTo(me.pos)/45,0,.6);if(v>0)sfx[W_.snd](v);return}
  const ty=GSND[k],q=W_.quiet||ty==='sil';let dst,far=0;
  if(mine){dst=AC.createGain();dst.gain.value=.85;dst.connect(OUT());if(REVB){const w=AC.createGain();w.gain.value=.12;dst.connect(w).connect(REVB)}}
  else{dst=spot(pos,{max:q?22:95,ref:q?1.5:4,roll:q?1.6:.9,wet:.35});if(!dst)return;far=Math.min(1,pos.distanceTo(camera.position)/60)}
  if(q){nz(dst,.05,.35,'bandpass',2600,1.2);nz(dst,.03,.25,'highpass',5000);tn(dst,900,300,.03,.05,'triangle');return}
  const P={pist:[1500,.09,.55,170,.12,.35],smg:[1800,.07,.5,160,.09,.3],ak:[1050,.11,.75,130,.15,.5],m4:[1350,.09,.65,150,.13,.45],lmg:[950,.12,.75,120,.16,.55],mg:[1700,.06,.5,140,.08,.35],dmr:[900,.14,.85,110,.2,.6],mag:[800,.16,.9,100,.22,.65],shot:[650,.2,.95,90,.26,.8],snip:[700,.2,1,85,.3,.9],awm:[560,.26,1.1,70,.38,1.1]}[ty];
  const [bf,bd,bv,tf,td,tl]=P,j=.92+Math.random()*.16;
  nz(dst,.018,.9*(1-far*.7),'highpass',3200,0);              // estalo
  nz(dst,bd,bv,'bandpass',bf*j,.9);                          // corpo do tiro
  tn(dst,tf*2.2*j,tf*.45,td,.55*bv,'sine');                  // pancada grave
  nz(dst,tl,.28*bv,'lowpass',ty==='snip'||ty==='awm'?520:850,0,.01,.015); // cauda
  if(ty==='snip'||ty==='awm'||ty==='mag')tn(dst,180,55,.35,.25,'triangle');
  if(mine&&(ty==='shot'||ty==='snip'||ty==='awm'))setTimeout(()=>{if(!AC)return;const g=AC.createGain();g.gain.value=.5;g.connect(OUT());nz(g,.05,.25,'bandpass',1800,3);tn(g,700,500,.04,.08,'square',.09);nz(g,.05,.22,'bandpass',2400,3,.002,.18)},ty==='shot'?380:500)}
// passos: cada chão tem seu som; correndo faz mais barulho, agachado ou mirando quase nada
function footstep(f,vol,land){const metal=mapName==='kepler'||mapName==='navio'||mapName==='lua'&&false,soft=mapName==='neve'||mapName==='praia'||mapName==='lua';
  const dst=f===me?(()=>{const g=AC.createGain();g.gain.value=1;g.connect(OUT());return g})():spot(f.pos,{max:32,ref:1.6,roll:1.4,wet:.15});if(!dst)return;
  const v=vol*(land?1.6:1),j=.9+Math.random()*.2;f.foot=!f.foot;const lr=f.foot?1:1.08;
  tn(dst,(soft?70:110)*j*lr,40,land?.14:.08,v*.9,'sine');
  if(soft){nz(dst,.11,v*.8,'lowpass',(500+Math.random()*250)*lr,0,.012);nz(dst,.06,v*.3,'bandpass',1400,.8,.01,.03)}
  else if(metal){nz(dst,.05,v*.75,'bandpass',(900+Math.random()*300)*lr,1.4,.003);nz(dst,.18,v*.22,'bandpass',(2300+Math.random()*500)*lr,9,.003,.01);nz(dst,.03,v*.4,'highpass',4200,0,.002,.03)}
  else{nz(dst,.06,v*.8,'bandpass',(700+Math.random()*250)*lr,1,.003);nz(dst,.04,v*.35,'highpass',3500,0,.002,.025)}}
function noise(dur,vol,type,freq,pan){if(!AC||!S.sound||vol<=0)return;const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain(),t=AC.currentTime;s.buffer=noiseBuf;f.type=type;f.frequency.value=freq;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);let out=g;if(pan&&AC.createStereoPanner){const pn=AC.createStereoPanner();pn.pan.value=Math.max(-1,Math.min(1,pan));g.connect(pn);out=pn}s.connect(f).connect(g);out.connect(OUT());s.start(t);s.stop(t+dur)}
function tone(f1,f2,dur,vol,type){if(!AC||!S.sound||vol<=0)return;const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;o.type=type||'sine';o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(f2,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g).connect(OUT());o.start(t);o.stop(t+dur)}
const sfx={rifle:v=>noise(.07,.22*v,'bandpass',1700),shotgun:v=>{noise(.22,.4*v,'lowpass',900);noise(.06,.2*v,'bandpass',2000)},sniper:v=>{noise(.35,.45*v,'bandpass',1200);tone(600,90,.3,.08*v,'sawtooth')},
  hit:()=>tone(1100,700,.05,.06,'square'),head:()=>tone(1700,1300,.09,.09,'square'),boom:v=>{noise(.55,.6*v,'lowpass',380);tone(120,40,.5,.3*v,'sine')},
  reload:()=>{tone(500,300,.06,.08,'square');setTimeout(()=>tone(700,900,.06,.08,'square'),800)},pick:()=>tone(600,1300,.16,.12,'sine'),
  hurt:()=>tone(180,90,.15,.12,'sawtooth'),swing:()=>noise(.16,.18,'highpass',2600),skill:()=>tone(300,1500,.45,.12,'triangle'),die:()=>tone(300,60,.3,.08,'sawtooth'),empty:()=>tone(1500,1400,.03,.05,'square'),zoom:()=>tone(900,1200,.05,.05,'sine'),
  bow:v=>{noise(.08,.12*v,'bandpass',500);tone(220,140,.12,.05*v,'triangle')},flame:v=>noise(.09,.1*v,'lowpass',420),
  jet:()=>noise(.12,.05,'lowpass',500),pin:()=>tone(1800,2200,.04,.05,'square')};

// ---- narrador (voz do navegador) ----
let lastSay='',lastSayT=0;
function say(t){if(!S.voice||!S.sound||!window.speechSynthesis)return;const n=performance.now();if(t===lastSay&&n-lastSayT<2500)return;lastSay=t;lastSayT=n;
  try{const u=new SpeechSynthesisUtterance(t);u.lang='pt-BR';u.rate=1.08;u.pitch=.95;u.volume=.9;const v=speechSynthesis.getVoices().find(v=>/pt[-_]BR/i.test(v.lang));if(v)u.voice=v;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}
// ---- música do menu (feita na hora, sem arquivo) ----
const MUS={t:null,step:0};
function musicOn(on){
  if(on&&S.music&&S.sound&&AC&&!MUS.t){MUS.t=setInterval(musicStep,150)}
  else if((!on||!S.music||!S.sound)&&MUS.t){clearInterval(MUS.t);MUS.t=null}
}
function musicStep(){
  if(!AC||AC.state!=='running')return;const st=MUS.step++,bar=Math.floor(st/16)%4,b=st%16;
  const roots=[57,53,48,55],r=roots[bar],chord=[0,3,7,12,7,3,0,7];
  const hz=m=>440*Math.pow(2,(m-69)/12);
  if(b%4===0)tone(hz(r-12),hz(r-12)*.99,.28,.035,'triangle');
  if(b%2===0)tone(hz(r+12+chord[(b/2)%8]),hz(r+12+chord[(b/2)%8]),.12,.012,'square');
  if(b%8===4)noise(.05,.02,'highpass',5000);
}

/* =================== armas =================== */
const WEAP={
  rifle:{name:'Fuzil AK',desc:'Automático, 30 balas. Mira 2X.',model:'AK',sm:'fuzil2x',len:1.0,dmg:15,head:2,rate:.1,mag:30,res:90,reload:1.6,spread:.013,pellets:1,range:90,ads:true,snd:'rifle',stats:[.38,.9,.7]},
  smg:{name:'Submetralhadora',desc:'Muito rápida. Perde força de longe.',model:'SMG',len:.8,dmg:10,head:1.8,rate:.065,mag:35,res:105,reload:1.4,spread:.02,pellets:1,range:60,fall:[18,45],ads:true,snd:'rifle',stats:[.25,1,.45]},
  pistol:{name:'Pistola',desc:'Leve e precisa. Recarrega rápido.',model:'Pistol',sm:'pistola',len:.55,dmg:22,head:2,rate:.22,mag:12,res:48,reload:1.1,spread:.01,pellets:1,range:70,ads:true,snd:'rifle',stats:[.4,.7,.55]},
  revolver:{name:'Revólver',desc:'6 tiros fortes e lentos.',model:'Revolver',sm:'revolver',len:.68,dmg:48,head:2,rate:.6,mag:6,res:24,reload:2,spread:.007,pellets:1,range:90,ads:true,snd:'sniper',stats:[.7,.3,.7]},
  revolver_s:{name:'Revólver curto',desc:'Mais rápido que o revólver.',model:'Revolver_Small',len:.5,dmg:32,head:2,rate:.38,mag:6,res:30,reload:1.6,spread:.013,pellets:1,range:60,ads:true,snd:'sniper',stats:[.55,.45,.5]},
  shotgun:{name:'Escopeta 12',desc:'9 bagos. Devastadora de perto. Bombeia a cada tiro.',model:'Shotgun',sm:'pump',len:1.05,dmg:12,head:1.5,rate:.85,mag:6,res:18,reload:2,spread:.075,pellets:9,range:40,fall:[7,20],snd:'shotgun',stats:[.95,.25,.25]},
  cannon:{name:'Canhão curto',desc:'2 disparos enormes de perto.',model:'ShortCannon',len:.85,dmg:20,head:1.3,rate:.7,mag:2,res:12,reload:1.8,spread:.09,pellets:7,range:30,fall:[5,14],snd:'shotgun',stats:[1,.35,.15]},
  sniper:{name:'Sniper',desc:'Use a mira. Puxa o ferrolho a cada tiro.',model:'Sniper',sm:'boltsn',len:1.35,dmg:95,head:99,rate:1.25,mag:5,res:15,reload:2.3,spread:.05,zoomSpread:.0015,pellets:1,range:160,scope:true,snd:'sniper',stats:[1,.12,1]},
  dmr:{name:'SVD',desc:'Sniper semiautomática, 10 tiros. Bom na cabeça.',model:'Sniper_2',sm:'svd',len:1.2,dmg:50,head:2.2,rate:.5,mag:10,res:30,reload:2,spread:.035,zoomSpread:.003,pellets:1,range:140,scope:true,snd:'sniper',stats:[.65,.45,.9]},
  glauncher:{name:'Lança-granadas',desc:'Granadas que explodem ao bater.',model:'GrenadeLauncher',len:.85,proj:'gren',dmg:105,blast:4.5,rate:.9,mag:6,res:18,reload:2.4,spread:.01,pellets:1,range:60,snd:'shotgun',stats:[.85,.35,.55]},
  bow:{name:'Arco',desc:'Flecha silenciosa e forte. Cai com a distância.',proc:'bow',model:'',len:.9,proj:'arrow',spd:46,grav:9,dmg:75,head:2,rate:.75,mag:1,res:14,reload:.55,spread:.004,pellets:1,range:70,snd:'bow',stats:[.8,.3,.6]},
  crossbow:{name:'Besta',desc:'Dardo rápido e certeiro. Tem mira.',proc:'crossbow',model:'',len:.9,proj:'arrow',spd:70,grav:4,dmg:90,head:2,rate:1.1,mag:1,res:12,reload:1.3,spread:.003,pellets:1,range:110,ads:true,snd:'bow',stats:[.9,.2,.85]},
  flame:{name:'Lança-chamas',desc:'Fogo contínuo de perto. Queima o inimigo.',model:'GrenadeLauncher',len:.85,flame:true,dmg:6,head:1,rate:.07,mag:80,res:160,reload:2.2,spread:.09,pellets:2,range:9,snd:'flame',stats:[.7,1,.1]},
  dual:{name:'Pistolas duplas',desc:'Uma em cada mão. Muitas balas, menos precisão.',model:'Pistol',sm:'pistola',dualSm:true,len:.55,dmg:19,head:2,rate:.12,mag:24,res:96,reload:1.8,spread:.022,pellets:1,range:55,snd:'rifle',stats:[.35,.9,.45]},
  silenciosa:{name:'Pistola silenciosa',desc:'Tiro baixinho. Não aparece no radar.',sm:'silenciosa',len:.72,dmg:20,head:2.2,rate:.2,mag:15,res:60,reload:1.2,spread:.009,pellets:1,range:70,ads:true,quiet:true,snd:'rifle',stats:[.37,.72,.55]},
  mini:{name:'Mini metralhadora',desc:'Pistola automática. Rápida e curta.',sm:'mini',len:.46,dmg:10,head:1.8,rate:.065,mag:20,res:80,reload:1.3,spread:.028,pellets:1,range:40,fall:[12,30],ads:true,snd:'rifle',stats:[.22,1,.3]},
  granadeira:{name:'Pistola de granada',desc:'1 granada por vez. Explode ao bater.',sm:'granadeira',len:.6,proj:'gren',dmg:85,blast:3.6,rate:1,mag:1,res:8,reload:1.5,spread:.01,pellets:1,range:45,snd:'shotgun',stats:[.75,.2,.4]},
  auto12:{name:'12 automática',desc:'8 tiros seguidos de chumbo. Muito forte de perto.',sm:'auto12',len:1.0,dmg:9,head:1.4,rate:.3,mag:8,res:24,reload:2.2,spread:.085,pellets:8,range:35,fall:[6,18],snd:'shotgun',stats:[.85,.5,.2]},
  uzi:{name:'Uzi',desc:'Submetralhadora compacta e muito rápida.',sm:'uzi',len:.66,dmg:12,head:1.8,rate:.075,mag:32,res:96,reload:1.6,spread:.022,pellets:1,range:50,fall:[16,40],ads:true,snd:'rifle',stats:[.3,.95,.4]},
  dualuzi:{name:'2 Uzi',desc:'Uma Uzi em cada mão. Chuva de balas.',sm:'uzi',dualSm:true,len:.62,dmg:11,head:1.7,rate:.05,mag:64,res:128,reload:2.3,spread:.034,pellets:1,range:45,fall:[14,34],snd:'rifle',stats:[.28,1,.3]},
  p90:{name:'P90',desc:'50 balas no pente. Precisa e rápida.',sm:'p90',len:.9,dmg:13,head:1.9,rate:.07,mag:50,res:100,reload:2,spread:.016,pellets:1,range:65,fall:[22,55],ads:true,snd:'rifle',stats:[.33,.95,.55]},
  semi:{name:'Fuzil semiautomático',desc:'Um tiro por toque. Forte e preciso.',sm:'semi',len:1.0,dmg:30,head:2,rate:.2,mag:20,res:60,reload:1.7,spread:.008,pellets:1,range:110,ads:true,snd:'rifle',stats:[.55,.6,.8]},
  m4:{name:'M4',desc:'Fuzil moderno. Rápido e estável.',sm:'m4',len:.95,dmg:14,head:2,rate:.085,mag:30,res:90,reload:1.5,spread:.011,pellets:1,range:95,ads:true,snd:'rifle',stats:[.36,.95,.75]},
  lmg:{name:'Metralhadora',desc:'100 balas e mira 2X. Pesada para recarregar.',sm:'lmg',len:1.15,dmg:15,head:1.8,rate:.09,mag:100,res:200,reload:3.6,spread:.02,pellets:1,range:95,ads:true,snd:'rifle',stats:[.4,.9,.75]},
  thompson:{name:'Thompson',desc:'Pente de tambor com 50 balas.',sm:'thompson',len:.95,dmg:13,head:1.8,rate:.08,mag:50,res:100,reload:2.4,spread:.022,pellets:1,range:60,fall:[20,48],ads:true,snd:'rifle',stats:[.34,.92,.45]},
  minigun:{name:'Minigun',desc:'6 canos. Muita bala, pouca precisão.',sm:'minigun',len:1.15,dmg:9,head:1.5,rate:.045,mag:150,res:300,reload:4,spread:.04,pellets:1,range:60,snd:'rifle',stats:[.3,1,.4]},
  hunt:{name:'Sniper de caça',desc:'Mira 3X. Coloca bala por bala.',sm:'hunt',len:1.15,dmg:70,head:2.5,rate:1,mag:5,res:20,reload:2.6,spread:.04,zoomSpread:.002,pellets:1,range:140,scope:true,snd:'sniper',stats:[.8,.2,.9]},
  awm:{name:'AWM',desc:'A sniper mais forte. Elimina com um tiro no corpo.',sm:'awm',len:1.35,dmg:120,head:99,rate:1.5,mag:5,res:15,reload:2.8,spread:.05,zoomSpread:.001,pellets:1,range:180,scope:true,snd:'sniper',stats:[1,.1,1]},
  rocket:{name:'Lança-foguetes',desc:'1 foguete por vez. Explosão enorme.',model:'RocketLauncher',len:.95,proj:'rocket',dmg:140,blast:5,rate:1,mag:1,res:6,reload:2.2,spread:.004,pellets:1,range:120,snd:'shotgun',stats:[1,.15,.85]}
};
const MELEE={
  sword:{name:'Espada de energia',desc:'Golpe largo, brilha no escuro.',dmg:50,rate:.42,reach:3,stats:[.6,.6,.6]},
  knife1:{name:'Faca',desc:'O golpe mais rápido. No Plante a Bomba: pelas costas mata, de frente são 2 golpes, e com ela na mão você corre mais.',model:'Knife_1',len:.75,dmg:40,rate:.3,reach:2.4,stats:[.45,.9,.35]},
  knife2:{name:'Facão',desc:'Equilíbrio entre força e velocidade.',model:'Knife_2',len:.85,dmg:55,rate:.45,reach:2.7,stats:[.6,.6,.45]},
  claw:{name:'Unhada',desc:'Ataque do zumbi.',hidden:true,dmg:24,rate:.55,reach:2.6,stats:[.5,.6,.4]},
  shovel:{name:'Pá',desc:'Lenta, mas derruba forte.',model:'Shovel',len:1.15,dmg:70,rate:.7,reach:3.2,stats:[.85,.3,.7]}
};
const THROW={
  gren:{name:'Granada',desc:'Explode depois de 1,5 s.',model:'Grenade',stats:[.9,.4,.6]},
  fire:{name:'Granada de fogo',desc:'Deixa fogo no chão por 4 s.',model:'FireGrenade',stats:[.6,.4,.6]},
  smoke:{name:'Fumaça',desc:'Nuvem que esconde por 12 s. Ninguém enxerga através.',model:'Grenade',tint:0xa8b0b5,stats:[0,.9,.6]},
  flash:{name:'Flash',desc:'Cega quem estiver perto e olhando para ela.',model:'Grenade',tint:0xffffff,stats:[0,.8,.6]},
  sticky:{name:'Adesiva',desc:'Gruda onde bater, até no inimigo, e explode.',model:'Grenade',tint:0x7dff6b,stats:[.85,.35,.5]}
};
const NADES=Object.keys(THROW),NADE_MAX={gren:2,fire:1,smoke:1,flash:1,sticky:1};
const EQUIP={vest:{name:'Colete',desc:'Segura metade do dano no corpo até acabar.',price:650,stats:[0,.6,0]},
  helm:{name:'Colete + capacete',desc:'Colete e também protege a cabeça.',price:1000,stats:[0,.85,0]},
  launch:{name:'Lançador',desc:'Auxiliar: quando você segura o botão da granada até encher a barra, ela sai pelo lançador e vai cerca de 50% mais longe.',price:250,stats:[0,0,0]},
  kit:{name:'Kit de desarme',desc:'Desarma a bomba na metade do tempo. Só para a defesa.',price:400,stats:[0,0,0]}};
const isShield=k=>k==='shield'||k==='shield2';
const SHIELDS={shield:{name:'Escudo leve',desc:'Só com pistola. Agachado fica na frente (sem atirar); em pé fica do lado. Aguenta 1 tiro de Ceifadora.',hp:125,price:700},shield2:{name:'Escudo pesado',desc:'Só com pistola. Agachado fica na frente (sem atirar); em pé fica do lado. Aguenta 4 tiros de Ceifadora.',hp:490,price:1600}};
const SHIELD={name:'Escudo',desc:'Agachado protege a frente. Em pé fica do lado. Você usa a pistola.',price:1000,stats:[.15,.9,.2]};
const GUNS='toonshooter/guns/';
const swingDur=f=>(MELEE[f.mel]||MELEE.sword).rate;
const OLD_GUNS=['smg','revolver_s','cannon','glauncher','bow','crossbow','flame','rocket','dual'];for(const k of OLD_GUNS)if(WEAP[k])WEAP[k].hidden=true;
const BOT_GUNS=['rifle','m4','uzi','p90','auto12','semi','lmg','thompson','awm','hunt','shotgun','sniper','dmr','minigun','dualuzi'];
const STANCE_SPD=[1,.5,.25],STANCE_SPR=[1,.7,.5],STANCE_EYE=[1.6,1.15,.55];
const WCATS=[['pist','Pistolas'],['sub','Submetralhadoras'],['fuzil','Fuzis'],['snip','Snipers'],['d12','12'],['expl','Explosivos'],['esp','Especiais']];
{const WM={pistol:['pist',0],revolver_s:['pist',300],revolver:['pist',550],smg:['sub',800],semi:['fuzil',1300],m4:['fuzil',1500],lmg:['fuzil',2200],thompson:['sub',1400],minigun:['esp',3000],hunt:['snip',1200],awm:['snip',3200],silenciosa:['pist',450],mini:['pist',650],granadeira:['pist',900],auto12:['d12',1400],uzi:['sub',900],dualuzi:['sub',1300],p90:['sub',1500],rifle:['fuzil',1250],sniper:['snip',2000],dmr:['snip',1500],shotgun:['d12',900],cannon:['d12',1100],glauncher:['expl',2200],rocket:['expl',2800],bow:['esp',700],crossbow:['esp',1400],flame:['esp',1800],dual:['pist',600]};
 for(const k in WEAP){const m=WM[k]||['fuzil',1000];WEAP[k].cat=m[0];WEAP[k].price=m[1]}}
// força de penetração (quantos 'metros de parede' a bala atravessa)
const PEN={pistol:.25,silenciosa:.22,mini:.2,revolver:.45,granadeira:0,dual:.2,shotgun:.12,auto12:.12,uzi:.28,dualuzi:.25,p90:.4,thompson:.32,smg:.28,
  rifle:.6,semi:.75,m4:.55,lmg:.8,minigun:.45,sniper:1.3,hunt:1.1,dmr:.95,awm:2.2};
const penOf=k=>PEN[k]!=null?PEN[k]:.3;
const penTxt=k=>{const v=PEN[k];return v==null||v===0?'':v<.3?'Atravessa: fraca':v<.7?'Atravessa: média':v<1.5?'Atravessa: forte':'Atravessa: muito forte'};
const MONEY0=800;
const BECON={win:2300,lose:1000,step:400,loseMax:2200,kill:100,plant:200,max:9000},LOSS$=[1000,1500,2200];
const BPRICE={semi:2400,m4:3100,lmg:5200,thompson:2200,minigun:6000,hunt:2000,awm:5700,pistol:0,revolver_s:400,dual:500,revolver:700,silenciosa:450,mini:800,granadeira:1500,auto12:2000,uzi:1200,dualuzi:1700,p90:2300,smg:1250,rifle:2700,dmr:2900,sniper:4750,shotgun:1200,cannon:1700,glauncher:3800,rocket:5200,bow:1100,crossbow:2300,flame:2600,shield:1600};
// ===== lista oficial de armas: nomes próprios, preços e regras de dano =====
// dano: dmg = corpo sem colete; head = vezes na cabeça; limb = vezes em braço/perna; helmPen = capacete não segura;
// hsKill = até quantos metros a cabeça mata mesmo com capacete (depois deixa com hsLeft de vida); oneShot = mata em qualquer parte; chestKill = cabeça e peito matam
WEAP.curta={name:'Coice',desc:'12 de cano curto. 2 tiros e recarrega.',sm:'pump',len:.7,dmg:11,head:1.5,rate:.32,mag:2,res:12,reload:1.7,spread:.09,pellets:8,range:25,fall:[5,14],snd:'shotgun',stats:[.9,.4,.15]};
WEAP.burst={name:'Tríade',desc:'Rajada de 3 tiros por toque. Mira red dot.',sm:'semi',len:1.0,dmg:24,head:2.5,rate:.075,burst:3,burstCd:.33,mag:24,res:72,reload:1.7,spread:.011,pellets:1,range:95,snd:'rifle',stats:[.5,.7,.7]};
const ROSTER={
  pistol:{name:'Faísca',desc:'Pistola padrão. Fraca, mas sempre com você.',dmg:12.5,head:1.6,limb:.8,rate:.15,semi:1,ads:false,mag:12,stats:[.25,.7,.5]},
  silenciosa:{name:'Sussurro',desc:'Silenciosa. Um tiro na cabeça derruba quem está sem capacete.',dmg:26,head:4,limb:.75,rate:.2,semi:1,ads:false,quiet:true,mag:15,stats:[.45,.6,.55]},
  mini:{name:'Vespa',desc:'Rajada de 3 tiros por toque. 12 balas. 3 tiros na cabeça.',dmg:17,head:2,rate:.065,burst:3,burstCd:.3,ads:false,mag:12,res:48,fall:[12,30],stats:[.3,1,.3]},
  revolver:{name:'Trovão',desc:'Tiro na cabeça mata até com capacete (até 20 m). Andando ou pulando erra muito.',dmg:55,head:2,limb:.75,rate:.5,semi:1,ads:false,mag:6,moveM:3,hsKill:20,hsLeft:15,stats:[.8,.3,.7]},
  curta:{sub:'Espingarda',semi:1,ads:false},
  dualuzi:{name:'Gêmeas',desc:'Duas submetralhadoras. Muito rápidas; de longe espalham e perdem força.',dmg:14,head:1.8,rate:.05,ads:false,mag:50,res:100,fall:[10,28],sprayK:.45,stats:[.3,1,.3]},
  p90:{name:'Colmeia',desc:'25 balas e mira red dot. Ótima para defender lugares fechados.',dmg:12,head:1.9,rate:.07,mag:25,res:75,fall:[16,40],ads:true,dot:1,sprayK:.3,stats:[.35,.95,.5]},
  shotgun:{sub:'Espingarda',name:'Martelo',desc:'12 de bombear. Recarrega bala por bala e dá para atirar no meio.',mag:6,res:12,shell:.5,semi:1,stats:[.95,.25,.25]},
  auto12:{sub:'Espingarda',name:'Tufão',desc:'12 automática. Troca o tambor inteiro de uma vez.',mag:8,stats:[.85,.5,.2]},
  thompson:{name:'Tambor',desc:'80 balas. Espalha muito, até parado.',dmg:17,head:1.8,mag:80,res:160,spread:.022,stillM:1,sprayK:.5,stats:[.4,.95,.35]},
  minigun:{sub:'Supermetralhadora',name:'Moedor',desc:'Parado é bem precisa; andando ou pulando espalha demais.',spread:.02,stillM:.18,sprayK:.1,stats:[.35,1,.45]},
  burst:{ads:true,dot:1,sprayK:.5},
  semi:{name:'Veredito',desc:'Calibre alto, red dot. Tiro na cabeça mata até 40 m, mesmo com capacete.',dmg:38,head:3,rate:.25,semi:1,mag:15,res:45,ads:true,dot:1,hsKill:40,hsLeft:5,hipM:3,stats:[.7,.45,.85]},
  rifle:{name:'Fúria',desc:'Automática e forte, mas difícil de controlar. Cabeça mata até 20 m.',dmg:30,head:4,rate:.1,mag:30,ads:true,dot:1,hsKill:20,hsLeft:5,sprayK:.6,stats:[.7,.85,.7]},
  m4:{name:'Sombra',desc:'Silenciosa e fácil de controlar. 2 tiros na cabeça matam.',dmg:26,head:2.15,helmPen:1,rate:.08,mag:20,res:60,ads:true,dot:1,quiet:true,sprayK:.28,rcM:.5,stats:[.55,.9,.75]},
  lmg:{name:'Titã',desc:'O melhor fuzil. Mira 2X, cabeça mata e atravessa mais a parede.',dmg:34,head:4,helmPen:1,rate:.11,mag:30,res:90,reload:2.4,ads:true,x2:1,sprayK:.42,stats:[.8,.8,.9]},
  hunt:{name:'Falcão',desc:'Sniper de 5 balas, mira 3X, recarrega bala por bala. Na cabeça mata. Andando com a mira erra.',dmg:75,head:2,helmPen:1,limb:.7,shell:.55,mag:5,res:10,zl1:1,rate:1,stats:[.8,.25,.9]},
  awm:{name:'Ceifadora',desc:'Mata com um tiro em qualquer parte. Varada no pé deixa com 5.',oneShot:1,stats:[1,.1,1]},
  dmr:{gone:1,name:'Relâmpago',desc:'A arma mais forte. Semiautomática, 7 balas. Cabeça e peito matam.',dmg:70,head:2,chestKill:1,semi:1,rate:.35,mag:7,res:21,zoomSpread:.001,stats:[1,.4,1]}};
for(const k in WEAP){if(ROSTER[k])Object.assign(WEAP[k],ROSTER[k]);else WEAP[k].hidden=true}
// a Ceifadora usa o modelo da antiga Relâmpago; a Relâmpago saiu do jogo
{const D=WEAP.dmr,A=WEAP.awm;A.sm=D.sm;A.model=D.model;A.len=D.len;A.imgK='dmr';D.hidden=true}
// armas que não existem no Plante a Bomba (nem no mata-mata estilo bomba) e armas de um lado só
const BOMB_OUT=new Set(['dualuzi','thompson','lmg','dmr']),SIDE_ONLY={pistol:'r',rifle:'r',silenciosa:'b',m4:'b'};
function bombAllowed(k,f){if(!bombStyle())return true;if(BOMB_OUT.has(k))return false;const sd=SIDE_ONLY[k];return !sd||!f||sideOf(f.char)===sd}
function basePistol(f){return bombStyle()&&f&&sideOf(f.char)!=='r'?'silenciosa':'pistol'}
{const C={pistol:'pist',silenciosa:'pist',mini:'pist',revolver:'pist',curta:'pist',dualuzi:'sub',p90:'sub',shotgun:'d12',auto12:'d12',thompson:'esp',minigun:'esp',burst:'fuzil',semi:'fuzil',rifle:'fuzil',m4:'fuzil',lmg:'fuzil',hunt:'snip',awm:'snip',dmr:'snip'};
 const P={pistol:0,silenciosa:500,mini:400,revolver:800,curta:700,dualuzi:1300,p90:1700,shotgun:1100,auto12:2000,thompson:2300,minigun:3200,burst:2200,semi:2500,rifle:2900,m4:2700,lmg:3500,hunt:2000,awm:4700,dmr:5000};
 for(const k in C){WEAP[k].cat=C[k];WEAP[k].price=Math.max(0,P[k]-200);BPRICE[k]=P[k]}
 Object.assign(PEN,{pistol:.25,silenciosa:.22,mini:.18,revolver:.5,curta:.1,dualuzi:.15,p90:.32,shotgun:.12,auto12:.12,thompson:.3,minigun:.4,burst:.6,semi:.85,rifle:.7,m4:.55,lmg:1.1,hunt:1.2,awm:2.2,dmr:1.6});
 BPRICE.shield=700;BPRICE.shield2=1600;BOT_GUNS.length=0;BOT_GUNS.push('rifle','m4','lmg','semi','burst','p90','dualuzi','shotgun','auto12','thompson','hunt','awm','dmr')}
// dano final de um acerto, com colete e capacete (pt = head, body, arm, leg; ds = distância; wb = varou parede)
function hitDamage(v,dmg,head,w,info){const W_=WEAP[w],pt=(info&&info.pt)||(head?'head':'body'),ds=(info&&info.ds)||0,wb=info&&info.wb;
  if(W_&&W_.oneShot&&!W_.proj)return wb&&pt==='leg'?Math.max(1,v.hp-5):999;
  if(W_&&W_.chestKill&&(pt==='head'||pt==='body'&&!wb))return 999;
  if(W_&&W_.chestKill&&pt==='body'&&wb)return 85;
  if(pt==='head'){if(W_&&W_.hsKill){if(ds<=W_.hsKill||!v.helmet)return Math.max(dmg,999);return 100-W_.hsLeft}
    if(v.helmet&&!(W_&&W_.helmPen))dmg*=.5;return dmg}
  if(v.armor>0&&pt!=='leg'){const ab=Math.min(v.armor,dmg*.5);v.armor-=ab;dmg-=ab}return dmg}
if(!WEAP[S.prim])S.prim='rifle';if(!MELEE[S.mel])S.mel='sword';if(!THROW[S.thr])S.thr='gren';
// arma principal, pistola e corpo a corpo (versões antigas guardavam só uma arma)
if(!isShield(S.main)&&(!WEAP[S.main]||WEAP[S.main].cat==='pist'))S.main=WEAP[S.prim]&&WEAP[S.prim].cat!=='pist'?S.prim:'rifle';
if(S.main==="shield"||(WEAP[S.main]&&WEAP[S.main].hidden))S.main="rifle";if(WEAP[S.sec]&&WEAP[S.sec].hidden)S.sec="pistol";if(WEAP[S.prim]&&WEAP[S.prim].hidden)S.prim="rifle";
if(!WEAP[S.sec]||WEAP[S.sec].cat!=='pist')S.sec=WEAP[S.prim]&&WEAP[S.prim].cat==='pist'?S.prim:'pistol';
const WEP_ICON={rifle:'<svg viewBox="0 0 120 30" fill="currentColor"><rect x="4" y="10" width="70" height="9" rx="2"/><rect x="74" y="12" width="40" height="4"/><rect x="34" y="18" width="9" height="11" rx="2"/><rect x="50" y="18" width="7" height="9"/><rect x="0" y="9" width="10" height="14" rx="2"/></svg>',
  shotgun:'<svg viewBox="0 0 120 30" fill="currentColor"><rect x="0" y="10" width="26" height="12" rx="3"/><rect x="24" y="10" width="60" height="8" rx="2"/><rect x="36" y="17" width="30" height="6" rx="2" opacity=".7"/><rect x="84" y="11" width="32" height="6"/></svg>',
  sniper:'<svg viewBox="0 0 120 30" fill="currentColor"><rect x="0" y="12" width="18" height="11" rx="3"/><rect x="16" y="13" width="52" height="7" rx="2"/><rect x="68" y="15" width="50" height="3"/><rect x="28" y="4" width="30" height="7" rx="3"/><rect x="40" y="19" width="6" height="10"/></svg>'};

/* =================== three.js =================== */
// desempenho: o clone() do three.js copia o userData por JSON. Quando o userData guarda um objeto 3D (ex.: a arma da mão guarda as peças dela),
// o JSON serializa tudo, até as texturas como imagem PNG: meio segundo travado a cada morte (a arma que cai é um clone). Agora essas referências
// pesadas ficam de fora da cópia (antes viravam um objeto sem uso); números, textos, vetores e listas simples continuam copiados igual.
{const heavy1=v=>v&&typeof v==='object'&&(v.isObject3D||v.isMaterial||v.isTexture||v.isBufferGeometry);
 const heavy=v=>{if(!v||typeof v!=='object')return false;if(heavy1(v))return true;if(Array.isArray(v))return v.some(heavy1);if(v.isVector3||v.isQuaternion||v.isColor)return false;for(const k in v)if(heavy1(v[k])||Array.isArray(v[k])&&v[k].some(heavy1))return true;return false};
 const cp=T.Object3D.prototype.copy;
 T.Object3D.prototype.copy=function(src,rec){const ud=src.userData;let light=null;if(ud)for(const k in ud)if(heavy(ud[k])){if(!light)light=Object.assign({},ud);delete light[k]}
   if(!light)return cp.call(this,src,rec);src.userData=light;try{return cp.call(this,src,rec)}finally{src.userData=ud}}}
// qualidade efetiva (QL.lv): alta / media / baixa / eco. No automático começa em Alta no computador e em Média no celular,
// cai sozinha um nível se o jogo ficar lento nos primeiros segundos de partida, e vai para Baixa se o navegador estiver desenhando sem placa de vídeo.
const QL={lv:'alta',auto:'',sw:false,gpu:''};
function qAutoStart(){return QL.sw&&!navigator.webdriver?'baixa':isTouch?'media':'alta'}
function qLv(){return S.quality==='auto'?(QL.auto||qAutoStart()):S.quality}
const renderer=new T.WebGLRenderer({antialias:S.quality==='alta'||(S.quality==='auto'&&!isTouch),powerPreference:'high-performance'});
{try{const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info');QL.gpu=String(ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)||'');
  QL.sw=/swiftshader|llvmpipe|lavapipe|softpipe|basic render|software|mesa offscreen/i.test(QL.gpu)}catch(e){}}
renderer.outputEncoding=T.sRGBEncoding;renderer.localClippingEnabled=true;
document.body.prepend(renderer.domElement);
const scene=new T.Scene();
const camera=new T.PerspectiveCamera(66,1,.08,260);scene.add(camera);
let fov=66;
function qPR(){const L=qLv(),d=devicePixelRatio||1;return L==='alta'?Math.min(d,2):L==='media'?Math.min(d,1.25):L==='baixa'?Math.min(d,1):.6}
function resize(){QL.lv=qLv();renderer.setPixelRatio(qPR());camera.far=QL.lv==='eco'?110:260;renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();applyLayout()}
addEventListener('resize',resize);
// iPhone/Android: depois de girar a tela, o tamanho novo pode chegar atrasado; confere de novo
{let lw=0,lh=0;const chk=()=>{if(innerWidth!==lw||innerHeight!==lh){lw=innerWidth;lh=innerHeight;resize()}};
 addEventListener('orientationchange',()=>{setTimeout(chk,150);setTimeout(()=>{lw=0;chk()},500);setTimeout(()=>{lw=0;chk()},1200)});
 if(window.visualViewport)visualViewport.addEventListener('resize',()=>setTimeout(chk,100));setInterval(chk,1000)}
const hemi=new T.HemisphereLight(0xa9e8ff,0x2a2010,1.1);scene.add(hemi);
const sun=new T.DirectionalLight(0xffe2b8,.85);sun.position.set(12,24,8);scene.add(sun);
const amb=new T.AmbientLight(0xffffff,0);scene.add(amb);
const M=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:.6,metalness:.25},o||{}));
const Basic=(c,o)=>new T.MeshBasicMaterial(Object.assign({color:c},o||{}));
const ADD={transparent:true,blending:T.AdditiveBlending,depthWrite:false};
const UP=new T.Vector3(0,1,0);
let TEAMC=[0xff5a4a,0x4aa8ff],TEAMN=['Vermelho','Azul'],TEAMCSS=['#ff6b5b','#5bb8ff'];
function teamStyle(z){TEAMC=z?[0x4aa8ff,0x6ddc4a]:[0xff5a4a,0x4aa8ff];TEAMN=z?['Humanos','Zumbis']:['Vermelho','Azul'];TEAMCSS=z?['#5bb8ff','#7dff6b']:['#ff6b5b','#5bb8ff']}

/* =================== mundo e colisão =================== */
const STEP=.45,HEIGHT=1.8;
let world=new T.Group();scene.add(world);
let INTER=[];
let boxes=[],BOUNDS={x:30.8,z:30.8},SPAWNS=[],TSPAWNS=[[],[]],PICKS=[],GATES=[],NAV=null,mapName='';
const edgeMat=new T.LineBasicMaterial({color:0x39e6ff,transparent:true,opacity:.5});
const geoCache=new Map();
function boxGeo(w,h,d){const k=w+'|'+h+'|'+d;let g=geoCache.get(k);if(!g){g=new T.BoxGeometry(w,h,d);geoCache.set(k,g)}return g}
function box(x,y0,z,w,h,d,mat,opt){
  opt=opt||{};
  let m=null;
  if(!opt.nomesh){m=new T.Mesh(boxGeo(w,h,d),mat);m.position.set(x,y0+h/2,z);if(opt.ry)m.rotation.y=opt.ry;world.add(m);
    if(opt.edges){const e=new T.LineSegments(new T.EdgesGeometry(m.geometry),opt.edgeMat||edgeMat);m.add(e)}}
  if(!opt.nocol){const sw=opt.ry&&Math.abs(Math.sin(opt.ry))>.7;const hw=(sw?d:w)/2,hd=(sw?w:d)/2;boxes.push({minX:x-hw,maxX:x+hw,minY:y0,maxY:y0+h,minZ:z-hd,maxZ:z+hd,mt:opt.mt||(mat&&mat.transparent&&mat.opacity<.6?'glass':null)})}
  return m;
}
// desempenho: ao trocar de mapa, libera da placa de vídeo as geometrias e texturas do mapa antigo (antes ficavam presas: a memória crescia a cada partida).
// Se algo delas for usado de novo (peças guardadas em cache), o three.js manda de novo sozinho. Os materiais ficam (os shaders já prontos são reaproveitados).
const IMORIG=[];
function disposeWorld(w){const G=new Set(),X=new Set();w.traverse(o=>{if(o.isSprite)return;if(o.geometry)G.add(o.geometry);const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];for(const m of ms)for(const k in m){const v=m[k];if(v&&v.isTexture)X.add(v)}});
  for(const g of IMORIG)G.add(g);IMORIG.length=0;for(const g of G)try{g.dispose()}catch(e){}for(const t of X)try{t.dispose()}catch(e){}}
function clearWorld(){scene.remove(world);try{disposeWorld(world)}catch(e){}world=new T.Group();scene.add(world);boxes=[];SPAWNS=[];TSPAWNS=[[],[]];PICKS=[];GATES=[];NAV=null;AREA=null;INTER=[];ICE=[];WATER=[];GRAV=1;VEH.length=0;WATERM=null;TERR=null;MAPLABELS=[];CEIL=null;BARS=[];DROPS=[];{const fr=QL.lv==='eco'?110:260;if(camera.far!==fr){camera.far=fr;camera.updateProjectionMatrix()}}evReset()}
// grade espacial: cada consulta olha só as caixas perto (mapas grandes e cheios de blocos)
const BG={arr:null,n:-1,last:null,map:new Map(),cs:4,q:0,out:[]};
function bgDirty(){BG.arr=null}
function bgSync(){
  const L=boxes[boxes.length-1];if(BG.arr===boxes&&BG.n===boxes.length&&BG.last===L)return;BG.arr=boxes;BG.n=boxes.length;BG.last=L;BG.map.clear();const cs=BG.cs;
  for(const b of boxes){const x0=Math.floor(b.minX/cs),x1=Math.floor(b.maxX/cs),z0=Math.floor(b.minZ/cs),z1=Math.floor(b.maxZ/cs);
    for(let i=x0;i<=x1;i++)for(let j=z0;j<=z1;j++){const k=i*100003+j;let l=BG.map.get(k);if(!l){l=[];BG.map.set(k,l)}l.push(b)}}
}
function nearBoxes(x,z,r){
  bgSync();const cs=BG.cs,out=BG.out;out.length=0;const q=++BG.q,x0=Math.floor((x-r)/cs),x1=Math.floor((x+r)/cs),z0=Math.floor((z-r)/cs),z1=Math.floor((z+r)/cs);
  for(let i=x0;i<=x1;i++)for(let j=z0;j<=z1;j++){const l=BG.map.get(i*100003+j);if(!l)continue;for(const b of l){if(b._q!==q){b._q=q;out.push(b)}}}
  return out;
}
// parede girada (OBB): caixa em pé girada em Y (centro, eixo u ao longo do comprimento, meia-largura hl, meia-espessura ht).
// Fica em boxes junto com as outras (o:1); minX..maxZ é a caixa alinhada que a envolve, só para a grade espacial.
function obb(cx,cz,ang,hl,ht,y0,y1,mt,nb){const ux=Math.cos(ang),uz=Math.sin(ang),ex=Math.abs(ux)*hl+Math.abs(uz)*ht,ez=Math.abs(uz)*hl+Math.abs(ux)*ht;
  const b={o:1,cx,cz,ux,uz,hl,ht,minX:cx-ex,maxX:cx+ex,minY:y0,maxY:y1,minZ:cz-ez,maxZ:cz+ez,mt:mt||'wall'};if(nb)b.nb=1;return b}
// parede girada entre dois pontos do chão (a→b), espessura th para o lado n (1 = esquerda de a→b olhando de cima, -1 = direita, 0 = centrada)
function obbSeg(ax,az,bx,bz,th,side,y0,y1,mt,nb){const L=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/L,uz=(bz-az)/L,o=th/2*(side||0);return obb((ax+bx)/2-uz*o,(az+bz)/2+ux*o,Math.atan2(uz,ux),L/2,th/2,y0,y1,mt,nb)}
// quadrado de lado 2r em volta do ponto encosta na planta da caixa?
function fpHit(b,x,z,r){if(!b.o)return x+r>b.minX&&x-r<b.maxX&&z+r>b.minZ&&z-r<b.maxZ;const dx=x-b.cx,dz=z-b.cz;return Math.abs(dx*b.ux+dz*b.uz)<b.hl+r&&Math.abs(dz*b.ux-dx*b.uz)<b.ht+r}
// distância² do ponto até a planta da caixa (0 dentro)
function fpDist2(b,x,z){if(!b.o){const cx=clamp(x,b.minX,b.maxX),cz=clamp(z,b.minZ,b.maxZ);return (x-cx)**2+(z-cz)**2}
  const dx=x-b.cx,dz=z-b.cz,lx=dx*b.ux+dz*b.uz,lz=dz*b.ux-dx*b.uz,ex=Math.max(0,Math.abs(lx)-b.hl),ez=Math.max(0,Math.abs(lz)-b.ht);return ex*ex+ez*ez}
function ptIn(b,x,y,z){if(y<=b.minY||y>=b.maxY)return false;if(!b.o)return x>b.minX&&x<b.maxX&&z>b.minZ&&z<b.maxZ;const dx=x-b.cx,dz=z-b.cz;return Math.abs(dx*b.ux+dz*b.uz)<b.hl&&Math.abs(dz*b.ux-dx*b.uz)<b.ht}
function ptIn2(b,x,z){if(!b.o)return x>b.minX&&x<b.maxX&&z>b.minZ&&z<b.maxZ;const dx=x-b.cx,dz=z-b.cz;return Math.abs(dx*b.ux+dz*b.uz)<b.hl&&Math.abs(dz*b.ux-dx*b.uz)<b.ht}
function groundAt(x,z,y,r){let h=-100;for(const b of nearBoxes(x,z,r)){if(b.maxY<=y+STEP&&b.maxY>h&&fpHit(b,x,z,r))h=b.maxY}if(TERR){const t=terrH(x,z);if(t<=y+STEP&&t>h)h=t}return h}
function ceilAt(x,z,y,r){let h=1e9;for(const b of nearBoxes(x,z,r)){if(b.minY>y+1.2&&b.minY<h&&fpHit(b,x,z,r))h=b.minY}return h}
const bodyH=f=>f.stance===2?.6:f.stance===1?1.2:1.75;
function blockedAt(x,z,y,r,hh){hh=hh||1.7;if(TERR&&terrH(x,z)>y+STEP)return true;for(const b of nearBoxes(x,z,r)){if(b.maxY>y+STEP&&b.minY<y+hh&&fpDist2(b,x,z)<r*r)return true}return false}
// empurra o círculo para fora; na parede girada o empurrão é na normal dela, então o boneco desliza ao longo
function pushOut(p,r,y,hh){hh=hh||1.75;
  for(const b of nearBoxes(p.x,p.z,r).slice()){
    if(b.maxY<=y+STEP||b.minY>=y+hh)continue;
    if(b.o){const dx=p.x-b.cx,dz=p.z-b.cz,lx=dx*b.ux+dz*b.uz,lz=dz*b.ux-dx*b.uz,cx=clamp(lx,-b.hl,b.hl),cz=clamp(lz,-b.ht,b.ht),ex=lx-cx,ez=lz-cz,d2=ex*ex+ez*ez;
      if(d2>=r*r)continue;let nx=lx,nz=lz;
      if(d2>1e-6){const d=Math.sqrt(d2);nx=lx+ex/d*(r-d);nz=lz+ez/d*(r-d)}
      else{const o=[lx+b.hl,b.hl-lx,lz+b.ht,b.ht-lz],i=o.indexOf(Math.min(...o));if(i===0)nx=-b.hl-r;else if(i===1)nx=b.hl+r;else if(i===2)nz=-b.ht-r;else nz=b.ht+r}
      p.x=b.cx+nx*b.ux-nz*b.uz;p.z=b.cz+nx*b.uz+nz*b.ux;continue}
    const cx=clamp(p.x,b.minX,b.maxX),cz=clamp(p.z,b.minZ,b.maxZ),dx=p.x-cx,dz=p.z-cz,d2=dx*dx+dz*dz;
    if(d2>=r*r)continue;
    if(d2>1e-6){const d=Math.sqrt(d2);p.x+=dx/d*(r-d);p.z+=dz/d*(r-d)}
    else{const o=[p.x-b.minX,b.maxX-p.x,p.z-b.minZ,b.maxZ-p.z],i=o.indexOf(Math.min(...o));if(i===0)p.x=b.minX-r;else if(i===1)p.x=b.maxX+r;else if(i===2)p.z=b.minZ-r;else p.z=b.maxZ+r}
  }
}
// raio contra parede girada: leva o raio para o eixo local e testa como caixa alinhada (a rotação não muda o t)
const _ro={x:0,y:0,z:0},_rd={x:0,y:0,z:0},_rb={minX:0,maxX:0,minY:0,maxY:0,minZ:0,maxZ:0};
function obbRay(o,d,b){const dx=o.x-b.cx,dz=o.z-b.cz;_ro.x=dx*b.ux+dz*b.uz;_ro.y=o.y;_ro.z=dz*b.ux-dx*b.uz;_rd.x=d.x*b.ux+d.z*b.uz;_rd.y=d.y;_rd.z=d.z*b.ux-d.x*b.uz;
  _rb.minX=-b.hl;_rb.maxX=b.hl;_rb.minY=b.minY;_rb.maxY=b.maxY;_rb.minZ=-b.ht;_rb.maxZ=b.ht;return _rb}
function rayBox(o,d,b){if(b.o){b=obbRay(o,d,b);o=_ro;d=_rd}
  let tmin=0,tmax=1e9;const mn=[b.minX,b.minY,b.minZ],mx=[b.maxX,b.maxY,b.maxZ],oo=[o.x,o.y,o.z],dd=[d.x,d.y,d.z];
  for(let i=0;i<3;i++){
    if(Math.abs(dd[i])<1e-8){if(oo[i]<mn[i]||oo[i]>mx[i])return -1}
    else{let t1=(mn[i]-oo[i])/dd[i],t2=(mx[i]-oo[i])/dd[i];if(t1>t2){const k=t1;t1=t2;t2=k}if(t1>tmin)tmin=t1;if(t2<tmax)tmax=t2;if(tmin>tmax)return -1}
  }
  return tmin>0?tmin:-1;
}
function rayBoxR(o,d,b){if(b.o){b=obbRay(o,d,b);o=_ro;d=_rd}let tmin=-1e9,tmax=1e9;const mn=[b.minX,b.minY,b.minZ],mx=[b.maxX,b.maxY,b.maxZ],oo=[o.x,o.y,o.z],dd=[d.x,d.y,d.z];
  for(let i=0;i<3;i++){if(Math.abs(dd[i])<1e-8){if(oo[i]<mn[i]||oo[i]>mx[i])return null}else{let t1=(mn[i]-oo[i])/dd[i],t2=(mx[i]-oo[i])/dd[i];if(t1>t2){const k=t1;t1=t2;t2=k}if(t1>tmin)tmin=t1;if(t2<tmax)tmax=t2;if(tmin>tmax)return null}}
  return tmax>0?[tmin,tmax]:null}
// resistência de cada material (por metro): vidro quase nada, caixa pouco, parede mais, metal grosso mais ainda
const MATRES={barreira:1e6,vidro:1e6,glass:.08,crate:.45,wall:1,metal:1.35,rock:3};
// normal da face de uma caixa no ponto p
function boxNormal(b,p){if(b.o){const dx=p.x-b.cx,dz=p.z-b.cz,lx=dx*b.ux+dz*b.uz,lz=dz*b.ux-dx*b.uz,q=[[b.hl+lx,-1,0,0],[b.hl-lx,1,0,0],[p.y-b.minY,0,-1,0],[b.maxY-p.y,0,1,0],[b.ht+lz,0,0,-1],[b.ht-lz,0,0,1]];let m=q[0];for(const k of q)if(k[0]<m[0])m=k;return new T.Vector3(m[1]*b.ux-m[3]*b.uz,m[2],m[1]*b.uz+m[3]*b.ux)}const d=[[p.x-b.minX,-1,0,0],[b.maxX-p.x,1,0,0],[p.y-b.minY,0,-1,0],[b.maxY-p.y,0,1,0],[p.z-b.minZ,0,0,-1],[b.maxZ-p.z,0,0,1]];let m=d[0];for(const q of d)if(q[0]<m[0])m=q;return new T.Vector3(m[1],m[2],m[3])}
function terrNormal(p){const e=.3;return new T.Vector3(terrH(p.x-e,p.z)-terrH(p.x+e,p.z),2*e,terrH(p.x,p.z-e)-terrH(p.x,p.z+e)).normalize()}
const holeTex=(exit)=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');
  const g=x.createRadialGradient(32,32,2,32,32,30);g.addColorStop(0,'rgba(8,8,10,1)');g.addColorStop(.32,'rgba(20,20,24,.95)');g.addColorStop(.42,exit?'rgba(150,140,125,.9)':'rgba(120,115,108,.8)');g.addColorStop(.62,exit?'rgba(90,85,78,.45)':'rgba(60,58,55,.3)');g.addColorStop(1,'rgba(0,0,0,0)');
  x.fillStyle=g;x.beginPath();for(let i=0;i<14;i++){const a=i/14*Math.PI*2,r=(exit?30:24)*(0.75+Math.random()*.3);x.lineTo(32+Math.cos(a)*r,32+Math.sin(a)*r)}x.closePath();x.fill();return new T.CanvasTexture(c)};
const DECALS=[];let decalI=0;const decalGeo=new T.PlaneGeometry(.26,.26),decalMat=new T.MeshBasicMaterial({map:holeTex(false),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}),
  decalMat2=new T.MeshBasicMaterial({map:holeTex(true),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4});
function clearDecals(){for(const m of DECALS)if(m.parent)m.parent.remove(m)}
function bulletHole(p,n,exit){if(!p||!n)return;let m=DECALS[decalI];if(!m){m=new T.Mesh(decalGeo,decalMat);DECALS.push(m)}decalI=(decalI+1)%70;
  m.material=exit?decalMat2:decalMat;m.scale.setScalar(exit?1.45:1);m.position.copy(p).addScaledVector(n,.045);m.lookAt(_hv.copy(m.position).add(n));m.rotation.z=Math.random()*6;if(m.parent!==world)world.add(m)}
const _hv=new T.Vector3();
// caixas que o raio atravessa, andando pela grade de regiões (bem mais rápido em mapa grande)
const RAYOUT=[];
function boxesOnRay(o,d,max){bgSync();const cs=BG.cs,out=RAYOUT;out.length=0;const q=++BG.q;let i=Math.floor(o.x/cs),j=Math.floor(o.z/cs);
  const si=d.x>0?1:-1,sj=d.z>0?1:-1,ax=Math.abs(d.x),az=Math.abs(d.z);let tx=ax>1e-9?((si>0?(i+1)*cs-o.x:o.x-i*cs)/ax):Infinity,tz=az>1e-9?((sj>0?(j+1)*cs-o.z:o.z-j*cs)/az):Infinity;const dx=ax>1e-9?cs/ax:Infinity,dz=az>1e-9?cs/az:Infinity;
  for(let n=0;n<400;n++){const l=BG.map.get(i*100003+j);if(l)for(const b of l){if(b._q!==q){b._q=q;out.push(b)}}
    if(tx<tz){if(tx>max)break;i+=si;tx+=dx}else{if(tz>max)break;j+=sj;tz+=dz}}
  return out}
function rayWorld(o,d,max,shot){let t=max;for(const b of (boxes.length>500?boxesOnRay(o,d,max):boxes)){if(b.nb||(b.nv&&!shot))continue;const k=rayBox(o,d,b);if(k>0&&k<t)t=k}if(TERR)t=rayTerr(o,d,t);if(CEIL&&d.y>.01)t=rayCeil(o,d,t);return t}
const CEIL_PTS=[[0,0],[.28,0],[-.28,0],[0,.28],[0,-.28]];
// o teto da estação é sólido: a bala para nele (procura em passos ao longo do raio)
function rayCeil(o,d,t){const c0=CEIL(o.x,o.z);if(c0!=null&&o.y>c0)return t;for(let s=.25;s<t;s+=.25){const x=o.x+d.x*s,y=o.y+d.y*s,z=o.z+d.z*s,c=CEIL(x,z);if(c!=null&&y>=c)return Math.max(0,s-.05)}return t}
const _lo=new T.Vector3(),_ld=new T.Vector3();
function los(a,b){_ld.copy(b).sub(a);const L=_ld.length();if(L<.01)return true;_ld.divideScalar(L);return rayWorld(a,_ld,L)>=L-.05}
function raySphere(o,d,c,r){const ox=o.x-c.x,oy=o.y-c.y,oz=o.z-c.z,b=ox*d.x+oy*d.y+oz*d.z,h=b*b-(ox*ox+oy*oy+oz*oz-r*r);return h<0?-1:-b-Math.sqrt(h)}
function cyl(x,y0,z,r,h,mat,seg){const m=new T.Mesh(new T.CylinderGeometry(r,r,h,seg||12),mat);m.position.set(x,y0+h/2,z);world.add(m);return m}
function labelTex(text,color,size){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.font='bold '+(size||200)+'px "Chakra Petch", sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle=color;x.fillText(text,128,140);const t=new T.CanvasTexture(c);return t}
function floorLetter(ch,x,y,z,s){const m=new T.Mesh(new T.PlaneGeometry(s,s),new T.MeshBasicMaterial({map:labelTex(ch,'rgba(255,255,255,.55)'),transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,y+.03,z);world.add(m)}

/* ----- arena de treinamento ----- */
function buildArena(){
  clearWorld();mapName='arena';BOUNDS={x:30.8,z:30.8};amb.intensity=0;hemi.intensity=1.1;
  scene.background=new T.Color(0x0a171c);scene.fog=new T.Fog(0x0a171c,34,85);
  box(0,-1,0,66,1,66,M(0x1a2b2d,{roughness:.85}));
  const grid=new T.GridHelper(64,32,0x24d9c4,0x1d4a4a);grid.position.y=.01;grid.material.transparent=true;grid.material.opacity=.35;world.add(grid);
  const ring=new T.Mesh(new T.RingGeometry(3.2,3.5,48),Basic(0x39e6ff,{transparent:true,opacity:.5}));ring.rotation.x=-Math.PI/2;ring.position.y=.02;world.add(ring);
  const wall=M(0x22343a);
  for(const s of [-1,1]){box(0,0,s*32.5,66,5,1,wall);box(s*32.5,0,0,1,5,66,wall)}
  for(const [x,z,w,d,h] of [[-8,-8,2.4,2.4,2],[8,-8,2.4,2.4,2],[-8,8,2.4,2.4,2],[8,8,2.4,2.4,2],[0,-15,6,1.2,1.3],[0,15,6,1.2,1.3],[-15,0,1.2,6,1.3],[15,0,1.2,6,1.3],[-20,-20,2,2,5],[20,-20,2,2,5],[-20,20,2,2,5],[20,20,2,2,5]])box(x,0,z,w,h,d,M(h>4?0x2a3a44:0x34474c),{edges:true});
  const strip=Basic(0x39e6ff);
  for(const s of [-1,1]){box(0,4.34,s*31.95,66,.12,.2,strip,{nocol:true});box(s*31.95,4.34,0,.2,.12,66,strip,{nocol:true})}
  GATES=[[0,-31],[31,0],[0,31],[-31,0]].map(([x,z])=>{
    const g=new T.Group();g.position.set(x,0,z);g.rotation.y=Math.atan2(-x,-z);world.add(g);
    const frame=M(0x3a2a10,{emissive:0xff8a1c,emissiveIntensity:.6});
    for(const s of [-1,1]){const p=new T.Mesh(boxGeo(.6,4.6,.6),frame);p.position.set(s*2.4,2.3,0);g.add(p)}
    const top=new T.Mesh(boxGeo(5.4,.6,.6),frame);top.position.y=4.6;g.add(top);
    const pl=new T.Mesh(new T.PlaneGeometry(4.2,4.3),Basic(0xff5a1e,Object.assign({opacity:.5,side:T.DoubleSide},ADD)));pl.position.set(0,2.15,.1);g.add(pl);
    const glow=new T.Mesh(new T.CircleGeometry(2.6,32),Basic(0xff6a1e,Object.assign({opacity:.25},ADD)));glow.rotation.x=-Math.PI/2;glow.position.set(0,.03,1.6);g.add(glow);
    return {x,z,pl,pulse:0};
  });
  for(const [x,z] of [[5,-25],[25,5],[-5,25],[-25,-5]])addPick(x,0,z,15);
  SPAWNS=[{x:0,y:0,z:0}];
}
function addPick(x,y,z,respawn,kind){
  const g=new T.Group();g.position.set(x,y,z);world.add(g);
  const crate=new T.Group();crate.position.y=.75;g.add(crate);const hp=kind==='hp';
  if(hp){crate.add(new T.Mesh(boxGeo(.7,.7,.7),M(0xf4f4f4,{emissive:0x3a3a3a,emissiveIntensity:.4})));const cr=M(0x2fd65a,{emissive:0x1aa63a,emissiveIntensity:.6});crate.add(new T.Mesh(boxGeo(.74,.18,.5),cr));crate.add(new T.Mesh(boxGeo(.74,.5,.18),cr));crate.add(new T.Mesh(boxGeo(.18,.5,.74),cr));crate.add(new T.Mesh(boxGeo(.5,.18,.74),cr))}
  else{crate.add(new T.Mesh(boxGeo(.8,.5,.55),M(0xffb400,{emissive:0xff9a00,emissiveIntensity:.45})));crate.add(new T.Mesh(boxGeo(.84,.12,.58),M(0x3a2a00)))}
  const r=new T.Mesh(new T.RingGeometry(1.1,1.35,40),Basic(hp?0x3dff6a:0xffbf3c,{transparent:true,opacity:.7}));r.rotation.x=-Math.PI/2;r.position.y=.03;g.add(r);
  kLoad(13,()=>{const src=KPF.nodes[hp?'13:w3':'13:w1'];if(!src)return;const bb=src.geometry.boundingBox,s_=Math.max(bb.max.x-bb.min.x,bb.max.y-bb.min.y,bb.max.z-bb.min.z),k=.85/s_,m=new T.Mesh(src.geometry,src.material);
    m.scale.setScalar(k);m.position.set(-(bb.min.x+bb.max.x)/2*k,-(bb.min.y+bb.max.y)/2*k,-(bb.min.z+bb.max.z)/2*k);for(const o of crate.children)o.visible=false;crate.add(m)});
  PICKS.push({x,y,z,crate,r,active:true,t:0,respawn,kind:kind||'ammo'});
}

/* ----- prédio de escritório (3 andares) ----- */
function subtract(rects,h){const out=[];for(const r of rects){
  if(h.x2<=r.x1||h.x1>=r.x2||h.z2<=r.z1||h.z1>=r.z2){out.push(r);continue}
  if(h.x1>r.x1)out.push({x1:r.x1,x2:h.x1,z1:r.z1,z2:r.z2});
  if(h.x2<r.x2)out.push({x1:h.x2,x2:r.x2,z1:r.z1,z2:r.z2});
  const xa=Math.max(r.x1,h.x1),xb=Math.min(r.x2,h.x2);
  if(h.z1>r.z1)out.push({x1:xa,x2:xb,z1:r.z1,z2:h.z1});
  if(h.z2<r.z2)out.push({x1:xa,x2:xb,z1:h.z2,z2:r.z2});
}return out}
/* ----- modelos baixados (props) ----- */
const FUR='kenney/furniture/',ENV='toonshooter/env/';
const propSrc=new Map();
function loadProp(file){
  let pr=propSrc.get(file);
  if(!pr){pr=new Promise(res=>{const L=T.GLTFLoader?new T.GLTFLoader():null;if(!L)return res(null);
    L.load('models/'+file,g=>{g.scene.traverse(o=>{if(o.isMesh&&o.material&&o.material.map)o.material.map.encoding=T.sRGBEncoding});res({scene:g.scene,bb:new T.Box3().setFromObject(g.scene)})},undefined,()=>res(null))});propSrc.set(file,pr)}
  return pr;
}
function prop(file,x,y,z,o){
  o=o||{};const g=new T.Group();g.position.set(x,y,z);g.rotation.y=o.ry||0;const par=o.parent||world;par.add(g);const w=world;
  loadProp(file).then(src=>{if(!src||(!o.keep&&world!==w))return;const m=src.scene.clone(true),sz=src.bb.getSize(new T.Vector3()),c=src.bb.getCenter(new T.Vector3());
    let sx,sy,sc;if(o.fit){sx=o.fit[0]/sz.x;sy=o.fit[1]/sz.y;sc=o.fit[2]/sz.z}else{const k=o.s||(o.w?o.w/sz.x:o.h?o.h/sz.y:o.d?o.d/sz.z:1);sx=sy=sc=k}
    m.scale.set(sx,sy,sc);if(!o.raw)m.position.set(-c.x*sx,-src.bb.min.y*sy,-c.z*sc);g.add(m);if(o.onload)o.onload(m,g,src,sx)});
  return g;
}
// caixa com colisão + modelo por cima
function propBox(file,x,y0,z,w,h,d,o){o=o||{};box(x,y0,z,w,h,d,null,{nomesh:true,ry:o.ry,mt:o.mt||'crate'});return prop(file,x,y0,z,Object.assign({fit:o.uniform?null:[w,h,d],h:o.uniform?h:null},o))}
const sw90=ry=>Math.abs(Math.sin(ry||0))>.7;
function desk(x,y,z,ry){
  const g=new T.Group();g.position.set(x,y,z);g.rotation.y=ry||0;world.add(g);
  prop(FUR+'desk.glb',0,0,0,{fit:[1.7,.88,.9],parent:g});
  prop(FUR+'computerScreen.glb',-.25,.88,-.2,{w:.85,parent:g});
  prop(FUR+'computerKeyboard.glb',.15,.88,.12,{w:.62,parent:g});
  prop(FUR+'chairDesk.glb',0,0,.85,{h:1.35,parent:g,ry:Math.PI});
  const s=sw90(ry);boxes.push({minX:x-(s?.45:.88),maxX:x+(s?.45:.88),minY:y,maxY:y+.88,minZ:z-(s?.88:.45),maxZ:z+(s?.88:.45)});
}
function plant(x,y,z){prop(FUR+'pottedPlant.glb',x,y,z,{h:1.5});boxes.push({minX:x-.3,maxX:x+.3,minY:y,maxY:y+1.3,minZ:z-.3,maxZ:z+.3})}

/* ----- coisas interativas (botão Ação) ----- */
function addInter(o){o.i=INTER.length;o.open=false;o.t=0;o.k=0;INTER.push(o);if(o.col)boxes.push(o.col);return o}
function useInter(it,remote){
  if(it&&it.use){if(!remote&&!it.open&&(!it.can||it.can(me)))it.use();return}
  if(!it||it.open)return;it.open=true;it.t=it.dur;
  const i=boxes.indexOf(it.col);if(i>=0)boxes.splice(i,1);
  if(it.x!=null){const d=Math.hypot(it.x-me.pos.x,it.z-me.pos.z);if(d<25)tone(220,140,.35,.12*clamp(1-d/25,.1,1),'triangle')}
  if(mode==='mp'&&!remote)netSend({t:'use',i:it.i});
}
function interTick(dt){
  for(const it of INTER){
    if(it.open){it.t-=dt;if(it.t<=0){const c=it.col;let busy=false;
      for(const f of fighters)if(f.alive&&f.pos.x+.5>c.minX&&f.pos.x-.5<c.maxX&&f.pos.z+.5>c.minZ&&f.pos.z-.5<c.maxZ&&f.pos.y<c.maxY+.3&&f.pos.y+1.8>c.minY)busy=true;
      if(busy)it.t=.5;else{it.open=false;boxes.push(c)}}}
    const tk=it.open?1:0;it.k+=(tk-it.k)*Math.min(1,dt*5);if(it.anim)it.anim(it.k);
  }
}
function nearInter(f,r){let best=null,bd=r||1.9;for(const it of INTER){if(it.open||(it.can&&!it.can(f)))continue;const d=Math.hypot(it.x-f.pos.x,it.z-f.pos.z);if(d<bd&&Math.abs(f.pos.y-it.y)<1.2){bd=d;best=it}}return best}
// porta secreta que gira (estante / geladeira); dobradiça em (hx,hz)
function secretDoor(file,x,y,z,len,h,axis,label,o){
  o=o||{};const alongZ=axis==='z';
  const col=alongZ?{minX:x-.3,maxX:x+.3,minY:y,maxY:y+h,minZ:z-len/2,maxZ:z+len/2}:{minX:x-len/2,maxX:x+len/2,minY:y,maxY:y+h,minZ:z-.3,maxZ:z+.3};
  const hinge=new T.Group();hinge.position.set(alongZ?x:x-len/2,y,alongZ?z-len/2:z);world.add(hinge);
  prop(file,alongZ?0:len/2,0,alongZ?len/2:0,{fit:o.fit||[len,h,.7],ry:alongZ?(o.face||1)*Math.PI/2:(o.face<0?Math.PI:0),parent:hinge});
  const sign=o.swing||1;
  return addInter({x,y,z,label,col,dur:o.dur||6,kind:'door',anim:k=>{hinge.rotation.y=sign*k*Math.PI/2}});
}
// alçapão: tapete + tábuas sobre um buraco no piso
function trapdoor(x,y,z){
  const col={minX:x-.8,maxX:x+.8,minY:y-.3,maxY:y,minZ:z-.8,maxZ:z+.8};
  const lid=new T.Group();lid.position.set(x-.8,y,z);world.add(lid);
  prop(ENV+'WoodPlanks.gltf',.4,-.12,0,{fit:[.8,.12,1.6],parent:lid});prop(ENV+'WoodPlanks.gltf',1.2,-.12,0,{fit:[.8,.12,1.6],parent:lid});
  const rug=prop(FUR+'rugSquare.glb',x,y+.005,z,{fit:[2,.02,2]});
  const under=new T.Mesh(boxGeo(1.6,.02,1.6),Basic(0x000000));under.position.set(x,y-.31,z);world.add(under);
  return addInter({x,y,z,label:'Abrir',col,dur:8,kind:'trap',anim:k=>{lid.rotation.z=k*1.75;rug.position.x=x+k*1.9;rug.position.y=y+.005+k*.01}});
}
function buildTower(){
  clearWorld();mapName='predio';BOUNDS={x:24.6,z:19.6};amb.intensity=.55;hemi.intensity=1.1;
  scene.background=new T.Color(0x86b4c6);scene.fog=new T.Fog(0x86b4c6,45,140);
  const floorMat=[M(0x6f7c80,{roughness:.9}),M(0x5c6a78,{roughness:.9}),M(0x7a6e62,{roughness:.9})];
  const wallMat=M(0xc9ced2,{roughness:.85}),inMat=M(0xa9b3b9,{roughness:.85}),glassMat=M(0x8fd3ff,{transparent:true,opacity:.35,roughness:.1}),crate=M(0x6a5232,{roughness:.8}),metal=M(0x39444c,{metalness:.5,roughness:.45});
  const neon=[Basic(0x39e6ff),Basic(0xff5ad1),Basic(0xffbf3c)];
  box(0,-1,0,160,1,160,M(0x55684e,{roughness:1}));
  for(let i=0;i<14;i++){const a=i/14*Math.PI*2,r=rnd(40,70),h=rnd(8,26);box(Math.cos(a)*r,0,Math.sin(a)*r,rnd(6,12),h,rnd(6,12),M(0x6f8794,{roughness:.9}),{nocol:true})}
  const IN={x1:-19.6,x2:19.6,z1:-14.6,z2:14.6},ATR={x1:-4,x2:4,z1:-3,z2:3};
  const holes=[[{x1:-17.2,x2:-9.5,z1:-14.6,z2:-12.6},{x1:9.5,x2:17.2,z1:12.6,z2:14.6},ATR,{x1:-15.3,x2:-13.7,z1:-7.8,z2:-6.2}],[{x1:-17.2,x2:-9.5,z1:-12.6,z2:-10.6},{x1:9.5,x2:17.2,z1:10.6,z2:12.6},ATR,{x1:11.2,x2:12.8,z1:-8.8,z2:-7.2}]];
  box(0,-.98,0,39.2,1,29.2,floorMat[0],{nocol:true});
  for(let f=1;f<3;f++){let rs=[IN];for(const h of holes[f-1])rs=subtract(rs,h);for(const r of rs)box((r.x1+r.x2)/2,f*4-.3,(r.z1+r.z2)/2,r.x2-r.x1,.3,r.z2-r.z1,floorMat[f])}
  box(0,11.7,0,40.4,.3,30.4,wallMat);
  const WIN=[[-14,-11],[-1.5,1.5],[11,14]];
  for(let f=0;f<3;f++){
    const y=f*4;
    for(const s of [-1,1]){
      if(f===0&&s===1){box(19.8,0,-12.75,.4,4,4.5,wallMat);box(19.8,0,3.25,.4,4,23.5,wallMat);box(19.8,3,-9.5,.4,1,2,wallMat)} // porta lateral
      else box(s*19.8,y,0,.4,4,30,wallMat);
      let x=-20;for(const [a,b] of WIN){
        if(f===0&&s===-1&&a===11){box((x+7.5)/2,y,-14.8,7.5-x,4,.4,wallMat);box(10.25,y,-14.8,1.5,4,.4,wallMat);box(8.5,3,-14.8,2,1,.4,wallMat)} // porta dos fundos
        else box((x+a)/2,y,s*14.8,a-x,4,.4,wallMat);
        box((a+b)/2,y,s*14.8,b-a,1,.4,wallMat);box((a+b)/2,y+2.6,s*14.8,b-a,1.4,.4,wallMat);box((a+b)/2,y+1,s*14.8,b-a,1.6,.06,glassMat);x=b}
      box((x+20)/2,y,s*14.8,20-x,4,.4,wallMat);
      box(0,y+3.4,s*14.55,39,.08,.08,neon[f],{nocol:true});box(s*19.55,y+3.4,0,.08,.08,29,neon[f],{nocol:true});
    }
  }
  const stairs=(x0,z1,z2,dir,y0)=>{for(let i=0;i<14;i++){const xa=x0+dir*i*.55,xb=x0+dir*(i+1)*.55,h=(i+1)*4/14;box((xa+xb)/2,y0,(z1+z2)/2,.55,h,z2-z1,metal)}};
  stairs(-17.2,-14.6,-12.6,1,0);stairs(17.2,12.6,14.6,-1,0);stairs(-9.5,-12.6,-10.6,-1,4);stairs(9.5,10.6,12.6,1,4);
  box(-13.35,4,-12.6,7.7,1,.1,metal);box(13.35,4,12.6,7.7,1,.1,metal);box(-13.35,8,-10.6,7.7,1,.1,metal);box(13.35,8,10.6,7.7,1,.1,metal);
  for(const y of [4,8]){box(0,y,-3.05,8.2,1,.1,metal);box(0,y,3.05,8.2,1,.1,metal);box(-4.05,y,0,.1,1,6.2,metal);box(4.05,y,0,.1,1,6.2,metal)}
  const INW=[[[-6,-11.3,.3,6.6],[-6,-3,.3,4],[6,11.3,.3,6.6],[6,3,.3,4],[-15.3,5,8.6,.3],[15.3,-5,8.6,.3]],
             [[-10,-2,.3,9],[10,2,.3,9],[0,-9,8,.3],[0,9,8,.3]],
             [[-8,6,.3,6],[8,-6,.3,6],[-14,-4,6,.3],[14,4,6,.3]]];
  const CR=[[[0,-9,1.6,1.6,1.2],[0,9,1.6,1.6,1.2],[-2.5,0,1.2,1.2,1],[2.5,0,1.2,1.2,1]],
            [[-15,8,1.4,1.4,1.2],[15,-8,1.4,1.4,1.2]],
            [[0,-8,2,1,1.2],[0,8,2,1,1.2]]];
  const DESKS=[[[-12,-7,0],[12,7,Math.PI],[-13,10,0],[13,-10,Math.PI],[-2,11.5,0],[2,-11.5,Math.PI]],
               [[-15,-3,Math.PI/2],[15,3,-Math.PI/2],[-6,-12,0],[6,12,Math.PI],[-6,10,0],[6,-10,Math.PI]],
               [[-14,6,0],[14,-6,Math.PI],[12,-10,Math.PI],[4,-11.5,0],[-4,11.5,Math.PI]]];
  for(let f=0;f<3;f++){
    for(const [x,z,w,d] of INW[f])box(x,f*4,z,w,3.7,d,inMat);
    for(const [x,z,w,d,h] of CR[f])propBox(ENV+'Crate.gltf',x,f*4,z,w,h,d);
    for(const [x,z,r] of DESKS[f])desk(x,f*4,z,r);
    for(const [x,z] of [[-18.9,-1],[18.9,1]])plant(x,f*4,z+(f===1?-.3:0));
  }
  // ---- passagens secretas ----
  const W0=inMat;
  box(-6,0,-7.625,.3,3.7,.75,W0);box(-6,0,-5.375,.3,3.7,.75,W0);box(-6,3.2,-6.5,.3,.5,1.5,W0);
  secretDoor(FUR+'bookcaseClosedDoors.glb',-6,0,-6.5,1.5,3.2,'z','Girar',{fit:[1.5,3.2,.55],face:-1,swing:1});
  box(6,0,5.375,.3,3.7,.75,W0);box(6,0,7.625,.3,3.7,.75,W0);box(6,3.2,6.5,.3,.5,1.5,W0);
  secretDoor(FUR+'bookcaseClosedDoors.glb',6,0,6.5,1.5,3.2,'z','Girar',{fit:[1.5,3.2,.55],face:1,swing:-1});
  trapdoor(-14.5,4,-7);trapdoor(12,8,-8);
  // copa do 2º andar com a geladeira-passagem
  box(-8,8,12.5,.3,3.7,4.2,W0);box(-8,10.5,9.7,.3,1.2,1.4,W0);
  secretDoor(FUR+'kitchenFridgeLarge.glb',-8,8,9.7,1.4,2.5,'z','Abrir',{fit:[1.4,2.5,.9],face:-1,swing:-1,dur:6});
  box(-10.65,8,14.05,3.15,1.1,1.05,null,{nomesh:true});
  prop(FUR+'kitchenCabinet.glb',-9.6,8,14.05,{fit:[1.05,1.1,1.05],ry:Math.PI});prop(FUR+'kitchenSink.glb',-10.65,8,14.05,{fit:[1.05,1.2,1.05],ry:Math.PI});prop(FUR+'kitchenCabinet.glb',-11.7,8,14.05,{fit:[1.05,1.1,1.05],ry:Math.PI});
  prop(FUR+'kitchenCoffeeMachine.glb',-9.6,9.1,14.1,{w:.45,ry:Math.PI});prop(FUR+'kitchenMicrowave.glb',-11.7,9.1,14.1,{w:.7,ry:Math.PI});
  propBox(FUR+'table.glb',-12.5,8,10,1.6,.9,1.1);prop(FUR+'chair.glb',-12.5,8,11.1,{h:1.4,ry:Math.PI});prop(FUR+'chair.glb',-12.5,8,8.9,{h:1.4});
  prop(FUR+'trashcan.glb',-8.6,8,13.9,{h:.9});
  // ---- área externa: túnel de contêiner ligando os fundos à porta lateral ----
  const brick=M(0x9a6b52,{roughness:.95});
  box(6.8,0,-17.25,.4,4,4.5,brick);box(15.55,0,-19.5,17.9,4,.4,brick);box(24.5,0,-13.55,.4,4,11.9,brick);box(22.35,0,-7.6,4.7,4,.4,brick);
  box(15.4,0,-15.8,10.8,4,.4,brick);box(20.8,0,-13.4,.4,4,4.8,brick);
  prop(ENV+'Container_Long.gltf',15.5,0,-17.65,{fit:[5.6,2.8,2.65],onload:m=>{const pl=[new T.Plane(new T.Vector3(-1,0,0),18.1),new T.Plane(new T.Vector3(1,0,0),-12.9)];
    m.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.clippingPlanes=pl;o.material.side=T.DoubleSide}})}});
  box(15.5,0,-16.35,5.6,2.8,.1,null,{nomesh:true});box(15.5,0,-18.95,5.6,2.8,.1,null,{nomesh:true});box(15.5,2.75,-17.65,5.6,.1,2.7,null,{nomesh:true});
  prop(ENV+'Debris_Pile.gltf',8.6,0,-17.4,{fit:[2.6,.2,3]});
  propBox(ENV+'SackTrench_Small.gltf',11.2,0,-18.25,2.1,1.1,.9,{ry:Math.PI/2});
  propBox(ENV+'SackTrench_Small.gltf',22.8,0,-9.7,2.1,1.1,.9,{ry:Math.PI/2});
  propBox(ENV+'ExplodingBarrel.gltf',23.7,0,-13.5,.8,1.05,.8);prop(ENV+'TrafficCone.gltf',21.4,0,-18.6,{h:.7});prop(ENV+'Debris_Tires.gltf',23.6,0,-18.4,{h:.9});
  prop(ENV+'StreetLight.gltf',7.3,0,-19,{h:5.5,ry:-Math.PI/2});
  for(const [f_,x,z,o] of [['Tank.gltf',-26,-6,{h:2.6,ry:.6}],['TrashContainer.gltf',-23,16.5,{h:2}],['Tree_1.gltf',-27,12,{h:6}],['Tree_2.gltf',27,10,{h:6.5}],['Tree_3.gltf',-8,-24,{h:6}],['Tree_4.gltf',4,24,{h:6}],['Debris_BrokenCar.gltf',27,-2,{h:1.9,ry:.3}],['Container_Small.gltf',-26,-17,{h:2.8,ry:.2}],['WaterTank_Platform.gltf',25,20,{h:5}],['StreetLight.gltf',-22,0,{h:5.5}],['StreetLight.gltf',0,22,{h:5.5,ry:Math.PI/2}]])prop(ENV+f_,x,0,z,o);
  propBox(ENV+'CardboardBoxes_1.gltf',-18.6,0,8,1.4,.75,1.05,{ry:Math.PI/2});propBox(ENV+'CardboardBoxes_2.gltf',5,4,-13.6,1.4,.8,1.1);propBox(ENV+'CardboardBoxes_3.gltf',-5,8,13.6,1.4,.8,1.1);
  prop(FUR+'loungeSofa.glb',-9,0,13.7,{w:2.4,ry:Math.PI});box(-9,0,13.7,2.4,.9,1,null,{nomesh:true});
  prop(FUR+'lampSquareFloor.glb',-18.9,4,6,{h:2});prop(FUR+'coatRackStanding.glb',18.8,4,-12.5,{h:1.9});
  SPAWNS=[[-15,-8,0],[-3,-12,0],[3,12,0],[15,8,0],[-14,12.6,0],[14,-12.6,0],
          [-15,0,4],[15,0,4],[-6,-6,4],[6,6,4],[0,-12,4],[0,12,4],
          [-17,-8,8],[17,8,8],[-4,-10,8],[4,10,8],[-12,2,8],[12,-2,8]].map(([x,z,y])=>({x,y,z}));
  TSPAWNS=[SPAWNS.filter(s=>s.x<=-12),SPAWNS.filter(s=>s.x>=12)];
  if(!G.inf)for(const [x,y,z] of [[-18,0,-3],[18,0,3],[18,4,-3],[-18,8,3]])addPick(x,y,z,20);
  buildNavInter();
}

/* ----- cenário do menu (feito no Blender) ----- */
function buildMenuScene(){
  clearWorld();mapName='menu';BOUNDS={x:10,z:10};amb.intensity=.35;hemi.intensity=.7;
  scene.background=new T.Color(0x05080c);scene.fog=new T.Fog(0x05080c,14,40);
  box(0,-1,0,30,1,30,null,{nomesh:true});
  // hangar da Estação Kepler: lado azul (soldado) à esquerda, lado vermelho (alienígena) à direita, janela para a Lua no fundo
  scene.background=new T.Color(0x070b14);scene.fog=new T.Fog(0x070b14,16,46);amb.intensity=.5;hemi.intensity=.85;
  {const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.fillStyle='#2a3240';g.fillRect(0,0,512,512);
   for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.fillStyle=(i+j)%2?'#2e3746':'#283040';g.fillRect(i*128+3,j*128+3,122,122);g.fillStyle='#1c222c';for(const [x,y] of [[10,10],[116,10],[10,116],[116,116]]){g.beginPath();g.arc(i*128+x,j*128+y,3,0,7);g.fill()}}
   const tx=new T.CanvasTexture(c);tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.repeat.set(9,6);tx.encoding=T.sRGBEncoding;tx.anisotropy=4;
   const fl=new T.Mesh(new T.PlaneGeometry(36,24),new T.MeshStandardMaterial({map:tx,roughness:.45,metalness:.55}));fl.rotation.x=-Math.PI/2;world.add(fl)}
  // faixa de luz dividindo os dois lados
  for(const [x,c] of [[-.02,0x39a8ff],[.02,0xff3a6a]]){const l=new T.Mesh(boxGeo(.04,.01,14),Basic(c));l.position.set(x,.01,-2);world.add(l)}
  // céu da Lua atrás da janela grande
  {const tl=new T.TextureLoader().load('img/menu_sky.jpg');tl.encoding=T.sRGBEncoding;const sky=new T.Mesh(new T.PlaneGeometry(44,22),new T.MeshBasicMaterial({map:tl,fog:false}));sky.position.set(0,6.2,-17);world.add(sky)}
  const frame=M(0xd9dee6,{roughness:.4,metalness:.4}),navy=M(0x1d2a40,{roughness:.5,metalness:.5}),glow=c=>Basic(c);
  // parede do fundo com a janela (vão de 15 × 6.5)
  box(-12.5,0,-8,10,9,.5,navy,{nocol:true});box(12.5,0,-8,10,9,.5,navy,{nocol:true});box(0,6.8,-8,15,2.2,.5,navy,{nocol:true});box(0,0,-8,15,.3,.5,navy,{nocol:true});
  for(let i=-3;i<=3;i++){box(i*2.5,.3,-7.8,.18,6.5,.18,frame,{nocol:true})}box(0,3.4,-7.8,15,.16,.16,frame,{nocol:true});
  box(0,6.7,-7.7,15.2,.12,.1,glow(0x7fe8ff),{nocol:true});box(0,.3,-7.7,15.2,.08,.1,glow(0x7fe8ff),{nocol:true});
  {const gl=new T.Mesh(new T.PlaneGeometry(15,6.5),new T.MeshStandardMaterial({color:0x9fd8ff,transparent:true,opacity:.08,roughness:.05,metalness:.6,depthWrite:false}));gl.position.set(0,3.55,-7.95);world.add(gl)}
  // paredes laterais e teto com faixas de luz
  box(-9,0,-2,.4,9,14,navy,{nocol:true});box(9,0,-2,.4,9,14,navy,{nocol:true});
  // paredes com os painéis da Estação Kepler (canos, ventilador, porta, X, plantas); do lado alienígena puxam para o roxo
  {const w0=world;kLoad(9,()=>{if(world!==w0)return;const mats={};
    const pan=(key,x,y,z,ry,w,h,tint)=>{const src=KPF.nodes['9:'+key];if(!src)return;const bb=src.geometry.boundingBox,sx=bb.max.x-bb.min.x,sy=bb.max.y-bb.min.y,sz=bb.max.z-bb.min.z;
      const mk=key+tint;if(!mats[mk]){const mt=src.material.clone();mt.transparent=false;mt.opacity=1;if(tint)mt.color=new T.Color(tint);mats[mk]=mt}
      const m=new T.Mesh(src.geometry,mats[mk]),g=new T.Group();m.scale.set(w/sx,h/sy,.08/sz);m.position.set(-(bb.min.x+bb.max.x)/2*w/sx,-(bb.min.y+bb.max.y)/2*h/sy,-bb.min.z*.08/sz);g.add(m);g.position.set(x,y,z);g.rotation.y=ry;world.add(g)};
    const L=['w2','w0','w4','w5','w1','w3'],U=['w2','w1','w2','w5','w2','w0'];
    for(const sd of [-1,1])for(let k=0;k<6;k++){const z=-7.1+k*2.4,x=sd*8.78,ry=-sd*Math.PI/2,t=sd>0?0xe6c2ff:0;
      pan(sd<0?L[k]:L[(k+3)%6],x,1.95,z,ry,2.36,3.3,t);pan(sd<0?U[k]:U[(k+2)%6],x,5.4,z,ry,2.36,3.3,t);
      box(x-sd*.02,3.66,z,.1,.12,2.4,Basic(sd<0?0x39a8ff:0xff3a6a),{nocol:true})}
    // em cima da janela
    for(let k=0;k<6;k++)pan(k%3===1?'w0':'w2',-6.25+k*2.5,7.6,-7.72,0,2.46,1.4,0)})}
  for(let k=0;k<5;k++){box(0,8.2,-7+k*3,18,.25,.35,navy,{nocol:true});box(0,8.05,-7+k*3,14,.05,.12,glow(0xbff3ff),{nocol:true})}
  // luzes coloridas de cada lado
  for(const [x,c] of [[-3.5,0x3a8cff],[3.5,0xff3a7a]]){const l=new T.PointLight(c,1.5,12);l.position.set(x,3.2,.5);world.add(l)}
  {const k=new T.SpotLight(0xffffff,1.1,20,.55,.6);k.position.set(0,7,4);k.target.position.set(0,0,0);world.add(k,k.target)}
  // peças do menu (arquivos 20 e 21): [arquivo, peça, x, z, altura, giro]
  for(const [fi,n,x,z,h,ry] of [
    [20,'w3',-1.45,0,.42,0],[21,'w3',1.45,0,.42,0],                                   // pedestais
    [20,'w1',-2.7,-2.2,3.1,0],[20,'w2',-4.6,-3.3,2.4,.35],[20,'w0',-6.4,-2.1,2.6,.7],[20,'w4',-3.6,-5.4,3.4,0],[20,'w4',-7.4,-1,3.4,0],
    [20,'w5',-4.1,-.4,1.5,-.25],[20,'w7',-5.9,-.8,1.3,.5],
    [21,'w0',2.7,-2.2,3.1,0],[21,'w1',4.8,-3.3,1.9,-.3],[21,'w2',6.5,-2,1.45,-.6],[21,'w4',3.6,-5.4,3.4,0],[21,'w4',7.4,-1,3.4,0],
    [21,'w7',4.1,-.4,1.05,.25],[21,'w5',6,-1,1.1,-.5]])kProp(fi,n,x,0,z,{h,ry});
  // drones flutuando
  MENU.drones=[[20,'w6',-3.2,2.6,-1.2],[21,'w6',3.2,2.6,-1.2]].map(([fi,n,x,y,z])=>{const g=kProp(fi,n,x,y,z,{h:.55});g.userData.base=[x,y,z];return g});
  // nave cruzando o céu de vez em quando
  MENU.ship=kProp(2,'w0',-40,9,-15,{h:2.6,ry:-Math.PI/2});
}
const MENU={drones:[],ship:null,t:0};
function menuTick(dt,t){if(mapName!=='menu')return;for(const [i,g] of MENU.drones.entries()){const b=g.userData.base;g.position.set(b[0]+Math.sin(t*.6+i)*.35,b[1]+Math.sin(t*1.7+i*2)*.12,b[2]+Math.cos(t*.5+i)*.25);g.rotation.y=Math.sin(t*.4+i)*.6}
  if(MENU.ship){const k=((t*.035)%1.4);MENU.ship.position.set(-34+k*50,8.5+Math.sin(t*.3)*.4,-15.5);MENU.ship.visible=k<1.25}}
/* ----- praia (mapa original de 3 rotas) ----- */
function palm(x,z,h,col){
  const trunk=M(0x8a6a44,{roughness:.9}),leaf=M(0x3a9a4a,{roughness:.8,side:T.DoubleSide});
  const g=new T.Group();g.position.set(x,0,z);world.add(g);
  let px=0,pz=0;const lean=rnd(-.25,.25),n=6;
  for(let i=0;i<n;i++){const s=new T.Mesh(new T.CylinderGeometry(.18-i*.012,.22-i*.012,h/n,8),trunk);px+=lean*.12;s.position.set(px,(i+.5)*h/n,pz);g.add(s)}
  for(let i=0;i<7;i++){const l=new T.Mesh(new T.ConeGeometry(.5,2.6,4,1,true),leaf);l.position.set(px,h,pz);l.rotation.set(1.9,i/7*Math.PI*2,0,'YXZ');l.scale.set(1,1,.25);g.add(l)}
  if(col!==false)boxes.push({minX:x-.25,maxX:x+.25,minY:0,maxY:h,minZ:z-.25,maxZ:z+.25});
}
function buildBeach(){
  clearWorld();mapName='praia';BOUNDS={x:31,z:20.5};amb.intensity=.3;hemi.intensity=1.05;
  scene.background=new T.Color(0x9fd8f0);scene.fog=new T.Fog(0x9fd8f0,60,170);
  const sand=M(0xeed9a2,{roughness:1}),sandDark=M(0xd9bf84,{roughness:1}),stone=M(0xdcc196,{roughness:.9}),stone2=M(0xc9a777,{roughness:.9}),
    wood=M(0x8a5a32,{roughness:.8}),teal=M(0x2f9f93,{roughness:.7}),white=M(0xf3efe6,{roughness:.8}),crate=M(0x9a6a3a,{roughness:.8});
  // chão, mar e areia de fora
  box(0,-1,0,70,1,50,sand);
  const sea=new T.Mesh(new T.PlaneGeometry(400,400),M(0x2bb3c8,{roughness:.2,metalness:.1,transparent:true,opacity:.92}));sea.rotation.x=-Math.PI/2;sea.position.y=-.35;world.add(sea);
  const beachOut=new T.Mesh(new T.PlaneGeometry(90,64),sandDark);beachOut.rotation.x=-Math.PI/2;beachOut.position.y=-.3;world.add(beachOut);
  // paredões externos (falésias)
  for(const s of [-1,1]){box(0,0,s*21.6,66,6,1.2,stone2);box(s*32.1,0,0,1.2,44.4,1.2,stone2,{nomesh:true});box(s*32.1,0,0,1.2,6,44.4,stone2)}
  for(let i=0;i<16;i++){const x=-30+i*4,s=i%2?1:-1;box(x,6,s*21.6,rnd(2,4),rnd(.5,1.5),1.2,stone,{nocol:true})}
  // divisórias entre as 3 rotas
  const H=4.2;
  for(const s of [-1,1]){box(s*13.5,0,-7,15,H,1.2,stone);box(s*13.5,0,7,15,H,1.2,stone)}
  box(-3.75,0,-7,4.5,H,1.2,stone);box(3.75,0,-7,4.5,H,1.2,stone);       // porta do meio para o A (x -1.5..1.5)
  box(-2,0,7,8,H,1.2,stone);box(5.5,0,7,1,H,1.2,stone);                   // porta do meio para o B (x 2..5)
  box(0,H-.05,-7,3,.6,1.2,stone2,{nocol:true});box(3.5,H-.05,7,3,.6,1.2,stone2,{nocol:true});
  // gargalos nas rotas
  box(-14,0,-17.5,1.2,H,6.8,stone);box(14,0,-9.5,1.2,H,3.8,stone);
  box(-14,0,9.5,1.2,H,3.8,stone);box(14,0,17.5,1.2,H,6.8,stone);
  // A: pirâmide em degraus
  box(1,0,-14.5,8,.9,5.6,stone2);box(1,.9,-14.5,5.6,.9,3.8,stone);box(1,1.8,-14.5,3.2,.9,2.2,stone2);box(1,2.7,-14.5,1.2,.5,1.2,white);
  box(-6,0,-18.5,1.4,3,1.4,stone);box(8,0,-10.5,1.4,3,1.4,stone);propBox(ENV+'Barrier_Single.gltf',-5,0,-10,2.0,1.1,1.2);propBox(ENV+'Crate.gltf',8.5,0,-18,1.6,1.6,1.6);
  floorLetter('A',-3,0,-12,3);
  // B: cabana de madeira e caixas
  box(-1,0,18.7,7,3.2,.3,wood);box(-4.35,0,16,.3,3.2,5.4,wood);box(2.35,0,17.5,.3,3.2,2.4,wood);
  box(-1,3.2,16,7.4,.25,5.8,teal);box(-1,3.45,16,5.5,.5,4,teal,{nocol:true});
  propBox(ENV+'Crate.gltf',-2.5,0,13,1.6,1.6,1.6);propBox(ENV+'Crate.gltf',5,0,15,1.4,1.1,1.4);propBox(ENV+'Barrier_Single.gltf',7,0,11.5,2.4,1.1,1.0);
  for(const [x,z] of [[0.5,17.4],[1.3,17.8]]){cyl(x,0,z,.35,1,M(0x3a6a8a),10);boxes.push({minX:x-.35,maxX:x+.35,minY:0,maxY:1,minZ:z-.35,maxZ:z+.35})}
  floorLetter('B',3,0,12.5,3);
  // meio: arco e poço
  box(-2.6,0,0,1.2,4,1.2,stone);box(2.6,0,0,1.2,4,1.2,stone);box(0,3.3,0,6.4,.8,1.4,stone2);
  cyl(-7,0,-2.5,.9,.9,stone2,14);boxes.push({minX:-7.8,maxX:-6.2,minY:0,maxY:.9,minZ:-3.3,maxZ:-1.7});
  propBox(ENV+'Barrier_Single.gltf',7,0,2.5,2.0,1.1,1.0);box(-9,0,3.5,1,1.1,2.2,stone);box(9,0,-3.5,1,1.1,2.2,stone);
  // tampas nas rotas
  box(-20,0,-13,1.2,1.1,2.2,stone);propBox(ENV+'Barrier_Single.gltf',20,0,-15,2.2,1.1,1.2);propBox(ENV+'Barrier_Single.gltf',-20,0,14,2.2,1.1,1.2);box(20,0,13,1.2,1.1,2.2,stone);
  box(-9,0,-15,1,2.2,1,stone);box(10,0,15,1,2.2,1,stone);
  // bases dos times
  for(const s of [-1,1]){
    propBox(ENV+'SackTrench_Small.gltf',s*24.5,0,-3,2.4,1.1,1,{ry:Math.PI/2});propBox(ENV+'SackTrench_Small.gltf',s*24.5,0,3,2.4,1.1,1,{ry:Math.PI/2});
    const flag=new T.Mesh(boxGeo(.1,1,1.4),Basic(TEAMC[s<0?0:1]));flag.position.set(s*30.6,4.3,0);world.add(flag);cyl(s*30.6,0,0,.08,5,white,6);
    const pad=new T.Mesh(new T.PlaneGeometry(5,14),Basic(TEAMC[s<0?0:1],{transparent:true,opacity:.18,depthWrite:false}));pad.rotation.x=-Math.PI/2;pad.position.set(s*28.3,.02,0);world.add(pad);
  }
  // objetos baixados
  propBox(ENV+'ExplodingBarrel.gltf',-12,0,-19.6,.8,1.05,.8);propBox(ENV+'ExplodingBarrel.gltf',12.5,0,19.6,.8,1.05,.8);
  prop(ENV+'Pallet.gltf',-18,0,-18.5,{w:1.8});prop(ENV+'Pallet.gltf',18,0,18.6,{w:1.8,ry:.4});prop(ENV+'TrafficCone.gltf',-1.5,0,6,{h:.7});prop(ENV+'TrafficCone.gltf',1.6,0,-6,{h:.7});
  propBox(ENV+'CardboardBoxes_4.gltf',-27,0,17.5,1.4,.8,1.1);propBox(ENV+'CardboardBoxes_2.gltf',27,0,-17.5,1.4,.8,1.1);
  prop(FUR+'loungeChairRelax.glb',-27.5,0,-16.5,{h:1,ry:.5});prop(FUR+'loungeChairRelax.glb',27.5,0,16.5,{h:1,ry:Math.PI+.5});
  prop(ENV+'Debris_Papers_1.gltf',-6,0,2,{w:1.5});prop(ENV+'Debris_Papers_2.gltf',6,0,-2,{w:1.5});
  // palmeiras e guarda-sóis
  for(const [x,z,h] of [[-29,-18,6],[-26,18.5,5.5],[29,18,6.2],[26,-18.5,5.4],[-17,-3,5],[17,3,5.2],[-4,-19.5,5.8],[4,19.5,5.6],[-22,9,4.8],[22,-9,4.9]])palm(x,z,h);
  for(const [x,z,c] of [[-26,-15,0xff6a5a],[26,15,0x4aa8ff]]){cyl(x,0,z,.05,2.6,white,6);const u=new T.Mesh(new T.ConeGeometry(1.4,.6,10),M(c));u.position.set(x,2.7,z);world.add(u)}
  for(let i=0;i<5;i++){const b=new T.Mesh(boxGeo(3,.6,1.2),M([0xff7a5a,0x4aa8ff,0xffd35a][i%3]));b.position.set(-40+i*20,-.2,(i%2?1:-1)*rnd(30,40));b.rotation.y=rnd(0,3);world.add(b)}
  TSPAWNS=[[[-28,-12],[-28,-4],[-28,4],[-28,12],[-25.5,-8],[-25.5,8]].map(([x,z])=>({x,y:0,z})),[[28,12],[28,4],[28,-4],[28,-12],[25.5,8],[25.5,-8]].map(([x,z])=>({x,y:0,z}))];
  SPAWNS=TSPAWNS[0].concat(TSPAWNS[1],[[-10,-12],[11,-15],[-8,12],[10,11],[-11,0],[11,0],[0,-3.5],[0,3.5]].map(([x,z])=>({x,y:0,z})));
  if(!G.inf)for(const [x,z] of [[-18,-14],[18,14],[0,-3.2],[0,3.2]])addPick(x,0,z,20);
  buildNav();
}

/* ----- utilidades para os mapas grandes ----- */
function wallX(x1,x2,z,y,h,t,mat,gaps){ // parede ao longo de x com vãos [a,b,altura]
  const O=mat?undefined:{nomesh:true};
  gaps=(gaps||[]).slice().sort((a,b)=>a[0]-b[0]);let x=x1;
  for(const g of gaps){if(g[0]>x+.01)box((x+g[0])/2,y,z,g[0]-x,h,t,mat,O);const top=g[2]||2.6;if(top<h)box((g[0]+g[1])/2,y+top,z,g[1]-g[0],h-top,t,mat,O);x=g[1]}
  if(x2>x+.01)box((x+x2)/2,y,z,x2-x,h,t,mat,O);
}
function wallZ(z1,z2,x,y,h,t,mat,gaps){
  const O=mat?undefined:{nomesh:true};
  gaps=(gaps||[]).slice().sort((a,b)=>a[0]-b[0]);let z=z1;
  for(const g of gaps){if(g[0]>z+.01)box(x,y,(z+g[0])/2,t,h,g[0]-z,mat,O);const top=g[2]||2.6;if(top<h)box(x,y+top,(g[0]+g[1])/2,t,h-top,g[1]-g[0],mat,O);z=g[1]}
  if(z2>z+.01)box(x,y,(z+z2)/2,t,h,z2-z,mat,O);
}
function slab(x1,x2,z1,z2,top,th,mat,holes){let rs=[{x1,x2,z1,z2}];for(const hh of holes||[])rs=subtract(rs,hh);for(const r of rs)box((r.x1+r.x2)/2,top-th,(r.z1+r.z2)/2,r.x2-r.x1,th,r.z2-r.z1,mat)}
// escada de blocos: começa em (x,z), anda "run" por degrau na direção dir do eixo e sobe "rise" por degrau
function steps(x,z,axis,dir,base,top0,n,rise,run,width,mat){
  for(let i=0;i<n;i++){const c=(i+.5)*run*dir,top=top0+(i+1)*rise;
    if(axis==='x')box(x+c,base,z,run,top-base,width,mat);else box(x,base,z+c,width,top-base,run,mat)}
}
// colisão de cilindro: cruz + quadrado (octógono por dentro do círculo; antes era um quadrado de .85·r com quinas para fora)
function cylCol(x,y0,z,r,h,mat,seg){cyl(x,y0,z,r,h,mat,seg);for(const [a,b] of [[.92,.38],[.38,.92],[.7,.7]])boxes.push({minX:x-r*a,maxX:x+r*a,minY:y0,maxY:y0+h,minZ:z-r*b,maxZ:z+r*b})}
const ctnEdge=new T.LineBasicMaterial({color:0x1a1a1a,transparent:true,opacity:.55});
const CTN=[0xc0392b,0x2e86c1,0x27ae60,0xd68910,0x7d3c98,0x16a085,0xb9770e,0x34495e];
let ctnI=0;
function container(x,y,z,rx,col){ // contêiner 6 x 2.6 x 2.5 (rx = deitado ao longo de z)
  const mat=M(col!=null?col:CTN[(ctnI++)%CTN.length],{roughness:.7,metalness:.35});
  const m=box(x,y,z,rx?2.5:6,2.6,rx?6:2.5,mat,{edges:true,edgeMat:ctnEdge});
  for(let i=-2;i<=2;i++){const r=new T.Mesh(boxGeo(rx?2.56:.08,2.3,rx?.08:2.56),mat);r.position.set(rx?0:i*1.1,0,rx?i*1.1:0);m.add(r)}
  return m;
}
function pine(x,z,h,copa){
  const g=new T.Group();g.position.set(x,0,z);world.add(g);
  // copa: cada cone vira 5 degraus, cada um com uma caixa reta + uma girada 45° (juntas parecem o cone de 8 lados) (bala e boneco param na folhagem), só nos pinheiros dentro da área de jogo
  // pinheiro no morro: a camada da copa que fica na altura da canela (até 0,7 m acima do chão dali) não colide (QA N-09)
  const g0=copa?Math.max(0,groundAt(x,z,50,.5)):0;
  if(copa)for(let i=0;i<3;i++){const R=h*(.32-i*.07),yb=h*(.38+i*.2)-h*.2,H=h*.4;for(let k=0;k<5;k++){const f=(k+.5)/5,w=R*(1-f)*.74,a0=yb+H*k/5,a1=yb+H*(k+1)/5;if(a1<g0+.7)continue;boxes.push({minX:x-w,maxX:x+w,minY:a0,maxY:a1,minZ:z-w,maxZ:z+w,mt:'crate'});boxes.push(obb(x,z,Math.PI/4,w,w,a0,a1,'crate'))}}
  const tr=new T.Mesh(new T.CylinderGeometry(.18,.25,h*.35,7),M(0x5a3d26,{roughness:.9}));tr.position.y=h*.175;g.add(tr);
  for(let i=0;i<3;i++){const c=new T.Mesh(new T.ConeGeometry(h*(.32-i*.07),h*.4,8),M(0x2f5d3a,{roughness:.9}));c.position.y=h*(.38+i*.2);g.add(c);
    const s=new T.Mesh(new T.ConeGeometry(h*(.2-i*.05),h*.14,8),M(0xf4f8fb,{roughness:1}));s.position.y=h*(.5+i*.2);g.add(s)}
  boxes.push({minX:x-.3,maxX:x+.3,minY:0,maxY:h,minZ:z-.3,maxZ:z+.3});
}

/* ----- navio cargueiro (mapa grande) ----- */
function buildShip(){
  clearWorld();mapName='navio';BOUNDS={x:46,z:31};amb.intensity=.3;hemi.intensity=1.05;ctnI=0;
  scene.background=new T.Color(0x8fc4dc);scene.fog=new T.Fog(0x8fc4dc,70,190);
  const hull=M(0x7a2a24,{roughness:.7}),hullDark=M(0x3b3f45,{roughness:.6,metalness:.4}),deck=M(0x4a5550,{roughness:.9}),
    rust=M(0x8a5a3a,{roughness:.9}),white=M(0xe8ecef,{roughness:.7}),yellow=M(0xf2b632,{roughness:.6}),concrete=M(0x77746d,{roughness:.95}),
    holdM=M(0x4c5752,{roughness:.9}),glass=M(0x8fd3ff,{transparent:true,opacity:.35,roughness:.1}),inv=null;
  const sea=new T.Mesh(new T.PlaneGeometry(500,500),M(0x2a7fa0,{roughness:.25,metalness:.1}));sea.rotation.x=-Math.PI/2;sea.position.y=-1.2;world.add(sea);
  // --- cais (z 15.5..31) ---
  box(0,-1,23.25,92,1,15.5,concrete);
  box(0,-1.2,15.7,92,1.2,.4,yellow,{nocol:true});
  for(let x=-44;x<=44;x+=6)cyl(x,0,15.9,.25,.5,hullDark,8);
  wallX(-46,46,31,0,1.2,.4,M(0x5c6670,{metalness:.5}));box(0,0,31,92,6,.4,inv,{nomesh:true});
  wallZ(15.5,31,-46,0,6,.4,inv,[]);wallZ(15.5,31,46,0,6,.4,inv,[]);
  // pilhas de contêineres no cais (corredores)
  for(const [x,z,rx,y] of [[-40,27,0,0],[-40,27,0,2.6],[-33,20,1,0],[-28,27.5,0,0],[-20,22,0,0],[-20,22,0,2.6],[-12,27.5,0,0],
                           [-4,21,1,0],[10,27.5,0,0],[10,27.5,0,2.6],[17,21,0,0],[26,27.5,0,0],[33,20,1,0],[40,27,0,0],[40,27,0,2.6]])container(x,y,z,rx);
  propBox(ENV+'Crate.gltf',-24.5,0,22,1.4,1.3,1.4);propBox(ENV+'Crate.gltf',-14.5,0,20.5,1.4,1.3,1.4);propBox(ENV+'Crate.gltf',4,0,25,1.4,1.3,1.4);
  propBox(ENV+'Pallet.gltf',22,0,18.5,1.8,.4,1.4);propBox(ENV+'ExplodingBarrel.gltf',-36,0,18.2,.8,1.05,.8);propBox(ENV+'ExplodingBarrel.gltf',36,0,24.5,.8,1.05,.8);
  propBox(ENV+'Barrier_Single.gltf',0,0,29,2.2,1.1,1);propBox(ENV+'SackTrench_Small.gltf',-8,0,18.5,2.2,1.1,1);propBox(ENV+'SackTrench_Small.gltf',28,0,18.5,2.2,1.1,1);
  prop(ENV+'StreetLight.gltf',-30,0,30,{h:6,ry:Math.PI});prop(ENV+'StreetLight.gltf',30,0,30,{h:6,ry:Math.PI});
  // guindaste do cais (pórtico)
  for(const [x,z] of [[-5,17.2],[5,17.2],[-5,29.5],[5,29.5]])box(x,0,z,.9,14,.9,yellow);
  box(0,14,17.2,11,1,1,yellow,{nocol:true});box(0,14,29.5,11,1,1,yellow,{nocol:true});
  box(-5,14,23.35,1,1,13.3,yellow,{nocol:true});box(5,14,23.35,1,1,13.3,yellow,{nocol:true});
  box(0,15,10,2,1.2,42,yellow,{nocol:true});box(0,13.2,25,3,1.8,3,white,{nocol:true});
  for(const x of [-.6,.6])box(x,8.6,0,.06,6.4,.06,hullDark,{nocol:true});
  const hang=container(0,6,0,0,0xd35400);boxes.pop();
  // --- casco ---
  const X1=-38,X2=34,ZH=15;
  box((X1+X2)/2,-3,-ZH-.25,X2-X1,7.1,.5,hull);wallX(X1,X2,ZH+.25,-3,7.1,.5,hull,[[-27.3,-24.7,9],[16.7,19.3,9]]);
  box(X2+.25,-3,0,.5,7.1,ZH*2+1,hull);
  // proa em ponta (visual) + parede de colisão
  const prow=new T.Mesh(new T.CylinderGeometry(ZH+.5,ZH+.5,7.1,3,1,false,Math.PI,Math.PI),hull);prow.scale.set(.42,1,1);prow.position.set(X1,.55,0);world.add(prow);
  box(X1-.25,0,0,.5,6,ZH*2+1,inv,{nomesh:true});box(X1-3,0,0,6,6,1,inv,{nomesh:true});
  box(0,0,-ZH-.25,X2-X1+10,6,.5,inv,{nomesh:true});
  // faixa clara do casco e grade
  box((X1+X2)/2,2.7,-ZH-.25,X2-X1,.25,.56,white,{nocol:true});
  // --- convés (y=3) com o porão aberto no meio ---
  const HOLD={x1:-14,x2:14,z1:-7,z2:7};
  slab(X1,X2,-ZH,ZH,3,.3,deck,[HOLD]);
  box(0,-1,0,28,1,14,holdM);
  // paredes do porão (do chão do porão até o convés)
  box(0,0,-7.15,28,2.7,.3,holdM);box(0,0,7.15,28,2.7,.3,holdM);box(-14.15,0,0,.3,2.7,14.6,holdM);box(14.15,0,0,.3,2.7,14.6,holdM);
  for(const z of [-7.25,7.25])box(0,3,z,28,.5,.12,yellow,{nocol:true});
  // escadas para descer no porão
  steps(-14,-5.25,'x',1,0,3,9,-.3,.55,2.4,rust);
  steps(14,5.25,'x',-1,0,3,9,-.3,.55,2.4,rust);
  // porão: contêineres e caixas (dá pra subir de caixa em caixa)
  for(const [x,z,rx] of [[-5,-4.5,0],[5,4.5,0],[7,-3.6,0]])container(x,0,z,rx);
  container(-6,0,5.7,0,0x5d6d7e);
  propBox(ENV+'Crate.gltf',0,0,0,1.4,1.3,1.4);propBox(ENV+'Crate.gltf',-1.2,0,-2.2,1.3,1.3,1.3);
  propBox(ENV+'Crate.gltf',-6,0,3.4,1.3,1.3,1.3);propBox(ENV+'Crate.gltf',10.5,0,-2,1.3,1.3,1.3);
  // grade do convés: água (alta, invisível) e cais (com 2 passarelas)
  box((X1+X2)/2,3,-ZH+.1,X2-X1,1.1,.12,hullDark,{nocol:true});
  wallX(X1,X2,ZH-.1,3,1.1,.12,hullDark,[[-27.5,-24.5,9],[16.5,19.5,9]]);
  // passarelas do cais até o convés
  for(const gx of [-26,18]){
    steps(gx,21.3,'z',-1,0,0,10,.3,.55,2.6,M(0x6b6f74,{metalness:.5}));
    box(gx,2.7,15.65,2.6,.3,1.5,deck);
    for(const s of [-1,1])box(gx+s*1.35,0,18.6,.08,4.1,6.2,hullDark,{nocol:true});
  }
  // --- convés: contêineres de cada lado do porão ---
  for(const [x,z,rx,y] of [[-30,10.5,0,3],[-21,-11.5,0,3],[-21,-11.5,0,5.6],[-9,11.5,0,3],[-8,-11.5,0,3],[2,11.5,0,3],[2,11.5,0,5.6],[6,-11.5,0,3],[16,-12,0,3],[24,11.5,1,3]])container(x,y,z,rx);
  propBox(ENV+'Crate.gltf',-27,3,-11.5,1.4,1.3,1.4);propBox(ENV+'Crate.gltf',12,3,9.5,1.3,1.3,1.3);propBox(ENV+'Crate.gltf',-16,3,-9,1.3,1.3,1.3);
  propBox(ENV+'Crate.gltf',-13.2,3,-12.4,1.4,1.3,1.4);propBox(ENV+'Crate.gltf',3.8,3,9.2,1.3,1.3,1.3);
  // proa: guinchos e cobertura
  for(const [x,z] of [[-33,-6],[-33,6]]){cylCol(x,3,z,.9,1.2,hullDark,12)}
  box(-35.5,3,0,1,1.1,4,rust);propBox(ENV+'SackTrench_Small.gltf',-29,3,-3,2.2,1.1,1);propBox(ENV+'SackTrench_Small.gltf',-29,3,3,2.2,1.1,1);
  cyl(-37.5,3,0,.12,7,white,6);
  // tampas laterais no convés
  box(-20,3,6,1,1.2,2.4,rust);box(20,3,-6,1,1.2,2.4,rust);box(-20,3,-6,1,1.2,2.4,rust);box(18,3,6,1,1.2,2.4,rust);
  // --- ponte de comando (popa) x 24..34, z -8..8 ---
  const BX1=24,BX2=34,bw=M(0xf0f0ea,{roughness:.8});
  // térreo (convés 3 até 6.3)
  wallX(BX1,BX2,-8,3,3.3,.3,bw,[[30,32]]);wallX(BX1,BX2,8,3,3.3,.3,bw,[[29,31]]);
  wallZ(-8,8,BX1,3,3.3,.3,bw,[[-1.3,1.3]]);wallZ(-8,8,BX2,3,3.3,.3,bw,[]);
  box(29,3,-3,3,1,1.2,rust);box(28,3,3.5,1.2,1,1.2,rust);
  // 1º andar (6.6) com varanda ao norte
  slab(BX1,BX2,-8,11,6.6,.3,deck);
  wallX(BX1,BX2,-8,6.6,3.3,.3,bw,[[27,29]]);wallX(BX1,BX2,8,6.6,3.3,.3,bw,[[32.1,33.9]]);
  wallZ(-8,8,BX1,6.6,3.3,.3,bw,[[-5,-2,2.3],[2,5,2.3]]);wallZ(-8,8,BX2,6.6,3.3,.3,bw,[]);
  box(BX1,7.6,-3.5,.06,1.3,3,glass,{nocol:true});box(BX1,7.6,3.5,.06,1.3,3,glass,{nocol:true});
  box(BX1,6.6,-3.5,.3,1,3,bw);box(BX1,6.6,3.5,.3,1,3,bw);
  box(29,6.6,0,3,1,1,hullDark);
  wallX(BX1,BX2,11,6.6,1.1,.12,hullDark,[]);wallZ(8,11,BX1,6.6,1.1,.12,hullDark,[]);
  // escada externa: convés -> 1º andar (lado sul, z -10..-8)
  steps(22,-9,'x',1,3,3,12,.3,.55,2,rust);
  wallX(22,28.6,-10.05,3,4.5,.1,hullDark,[]);
  // escada: varanda -> teto (lado norte, z 8.5..10.5)
  steps(BX2-.6,9.5,'x',-1,6.6,6.6,12,.3,.55,2,rust);
  // teto (10.2)
  slab(BX1,BX2,-8,8.5,10.2,.3,bw);
  wallX(BX1,BX2,-8,10.2,1.1,.12,hullDark,[]);wallZ(-8,8.5,BX1,10.2,1.1,.12,hullDark,[]);wallZ(-8,8.5,BX2,10.2,1.1,.12,hullDark,[]);
  cyl(31,10.2,-4,.7,2.6,M(0x333a40),10);box(30,12.8,-4,.2,4,.2,white,{nocol:true});box(30,15,-4,3,.1,.1,white,{nocol:true});
  // chaminé
  box(31,10.2,4,3,4,2.4,hull);box(31,14.2,4,3.1,.6,2.5,hullDark,{nocol:true});
  // botes salva-vidas
  for(const z of [-13.6,13.6]){const b=new T.Mesh(new T.CylinderGeometry(.9,.9,5,10),M(0xff6a2a));b.rotation.z=Math.PI/2;b.scale.set(1,1,.7);b.position.set(29,5.2,z);world.add(b)}
  // --- spawns ---
  TSPAWNS=[[[-34,0,-10],[-34,0,10],[-33,0,-2],[-33,0,2],[-30,0,-8],[-30,0,8]].map(([x,y,z])=>({x,y:3,z})),
           [[21,0,-3],[21,0,3],[31,0,-12],[31,0,12.5],[27,0,0],[30,0,0]].map(([x,y,z])=>({x,y:3,z}))];
  SPAWNS=TSPAWNS[0].concat(TSPAWNS[1],[[-38,0,22],[-14,0,24],[0,0,20],[22,0,24],[38,0,20],[0,0,-1.5],[-10,3,-10],[10,3,10],[29,6.6,9.5],[-24,0,18]].map(([x,y,z])=>({x,y,z})));
  if(!G.inf)for(const [x,y,z] of [[-30,0,22],[30,0,22],[0,0,3],[-10,3,9.5],[10,3,-9.5],[29,10.2,0]])addPick(x,y,z,20);
  buildNav();
}

/* ----- base na neve (mapa grande) ----- */
let ICE=[],GRAV=1,WATERM=null;const VEH=[];
function cabin(x,z,w,d,doors,wood,roof){
  // doors: lista de [lado, posição] (lado: 'n','s','l','o')
  const g=(side)=>doors.filter(q=>q[0]===side).map(q=>[q[1]-.8,q[1]+.8]);
  wallX(x-w/2,x+w/2,z-d/2,0,3,.25,wood,g('s').map(([a,b])=>[x+a,x+b]));
  wallX(x-w/2,x+w/2,z+d/2,0,3,.25,wood,g('n').map(([a,b])=>[x+a,x+b]));
  wallZ(z-d/2,z+d/2,x-w/2,0,3,.25,wood,g('o').map(([a,b])=>[z+a,z+b]));
  wallZ(z-d/2,z+d/2,x+w/2,0,3,.25,wood,g('l').map(([a,b])=>[z+a,z+b]));
  box(x,3,z,w+.6,.25,d+.6,roof);box(x,3.25,z,w+.2,.35,d-1.2,M(0xf4f8fb,{roughness:1}),{nocol:true});
}
function buildSnow(){
  clearWorld();mapName='neve';BOUNDS={x:46,z:34};amb.intensity=.45;hemi.intensity=1.15;ICE=[{x1:-12,x2:12,z1:-8,z2:8}];
  scene.background=new T.Color(0xcfdde8);scene.fog=new T.Fog(0xcfdde8,40,150);
  const snow=M(0xeef3f7,{roughness:1}),snow2=M(0xdfe8ef,{roughness:1}),rock=M(0x8a949c,{roughness:.95}),wood=M(0x7a4e2e,{roughness:.85}),
    roof=M(0x5a3a2a,{roughness:.9}),metal=M(0x59636b,{metalness:.5,roughness:.45}),red=M(0xc0392b,{roughness:.7}),concrete=M(0xa4aaae,{roughness:.95}),
    ice=M(0xbfe6f5,{roughness:.05,metalness:.2,transparent:true,opacity:.92}),iceB=M(0xd8f2fb,{roughness:.1,transparent:true,opacity:.85});
  box(0,-1,0,96,1,72,snow);
  const out=new T.Mesh(new T.PlaneGeometry(400,400),snow2);out.rotation.x=-Math.PI/2;out.position.y=-.05;world.add(out);
  // montanhas ao fundo
  for(let i=0;i<16;i++){const a=i/16*Math.PI*2,r=rnd(80,110),h=rnd(18,40);const m=new T.Mesh(new T.ConeGeometry(rnd(14,24),h,6),rock);m.position.set(Math.cos(a)*r,h/2-1,Math.sin(a)*r);world.add(m);
    const c=new T.Mesh(new T.ConeGeometry(h*.22,h*.3,6),snow);c.position.set(m.position.x,h*.86-1,m.position.z);world.add(c)}
  // bordas: rochas e cerca
  box(0,0,-34.3,93,4,.6,rock);box(0,0,34.3,93,4,.6,rock);box(-46.3,0,0,.6,4,69,rock);box(46.3,0,0,.6,4,69,rock);
  for(let i=0;i<22;i++){const x=-44+i*4.2;for(const s of [-1,1])box(x,3.5,s*34.3,rnd(2,4),rnd(.6,1.6),.8,snow,{nocol:true})}
  // lago congelado (escorrega!)
  const lake=new T.Mesh(new T.CircleGeometry(1,40),ice);lake.rotation.x=-Math.PI/2;lake.scale.set(13.5,9.5,1);lake.position.set(0,.02,0);world.add(lake);
  for(const [x,z,w,d,h] of [[-6,-3,1.6,1.2,1.1],[5,3.5,1.4,1.6,1.2],[0,-6.5,2,1,1],[-3,5,1.2,1.2,1.4],[8,-4,1.2,1.4,1.1]])box(x,0,z,w,h,d,iceB);
  // torre de rádio (0,25): escada até a plataforma (6)
  steps(-12.5,25,'x',1,0,0,20,.3,.5,2,metal);
  box(0,5.7,25,5,.3,5,metal);
  wallX(-2.5,2.5,27.5,6,1.1,.12,metal,[]);wallX(-2.5,2.5,22.5,6,1.1,.12,metal,[]);wallZ(22.5,27.5,2.5,6,1.1,.12,metal,[]);wallZ(22.5,27.5,-2.5,6,1.1,.12,metal,[[24,26,9]]);
  for(const [x,z] of [[-2.2,22.8],[2.2,22.8],[-2.2,27.2],[2.2,27.2]])box(x,0,z,.35,5.7,.35,red);
  for(const y of [1.9,3.8])for(const s of [-1,1]){box(0,y,25+s*2.2,4.4,.15,.15,red,{nocol:true});box(s*2.2,y,25,.15,.15,4.4,red,{nocol:true})}
  const mast=new T.Mesh(new T.CylinderGeometry(.08,.25,16,6),red);mast.position.set(0,14,25);world.add(mast);
  for(let i=0;i<4;i++){const d=new T.Mesh(new T.ConeGeometry(.9-i*.15,.5,10,1,true),M(0xf0f0f0,{side:T.DoubleSide}));d.rotation.z=Math.PI/2;d.position.set(.4,9+i*3,25);world.add(d)}
  box(4,0,25,2.4,1.8,2,concrete);box(-4.5,0,29,2,1.2,1.4,metal);
  // hangar (0,-25): aberto dos lados, passarela no fundo
  const hw=M(0x6d7b85,{metalness:.35,roughness:.6});
  wallX(-11,11,-31,0,6,.4,hw,[]);wallX(-11,11,-19,0,6,.4,hw,[[-4.5,4.5,4.5]]);
  wallZ(-31,-19,-11,0,6,.4,hw,[[-27.5,-22.5,3.2]]);wallZ(-31,-19,11,0,6,.4,hw,[[-27.5,-22.5,3.2]]);
  box(0,6,-25,23,.4,12.8,M(0x4a555c,{metalness:.4}));
  box(0,3.2,-29.6,21.4,.3,2.4,metal);wallX(-10.8,10.8,-28.4,3.5,1.1,.1,metal,[[-6.5,-4.5,9]]);
  steps(-10.5,-27.4,'x',1,0,0,11,.3,.55,1.8,metal);
  box(-5.5,0,-24.5,4.5,2,2.6,M(0xe67e22,{roughness:.6}));box(-5.5,2,-24.5,2.2,1,2.4,M(0xe67e22),{nocol:true});
  box(6,0,-23.5,2.6,1.3,4,metal);propBox(ENV+'Crate.gltf',3,0,-28,1.4,1.3,1.4);propBox(ENV+'Crate.gltf',8.5,0,-29.5,1.3,1.3,1.3);
  propBox(ENV+'GasTank.gltf',-8.5,0,-21,1.2,1.6,1.2);
  // cabanas
  cabin(-24,-15,8,6,[['n',-1.5],['l',0]],wood,roof);
  cabin(24,15,8,6,[['s',1.5],['o',0]],wood,roof);
  cabin(-22,17,7,6,[['s',0],['l',1]],wood,roof);
  cabin(22,-17,7,6,[['n',0],['o',-1]],wood,roof);
  cabin(-21,-27,6,5,[['n',0],['l',0]],wood,roof);
  cabin(21,27,6,5,[['s',0],['o',0]],wood,roof);
  for(const [x,z,r] of [[-24,-13.6,0],[24,13.6,Math.PI],[-22,15.6,0],[22,-15.6,Math.PI]])prop(FUR+'bedSingle.glb',x+1.8,0,z,{h:.7,ry:r});
  propBox(ENV+'Crate.gltf',-26.5,0,-16.5,1.3,1.3,1.3);propBox(ENV+'Crate.gltf',26.5,0,16.5,1.3,1.3,1.3);
  // bases dos times
  for(const s of [-1,1]){
    const bx=s*40;
    box(bx-s*5,0,-9,.6,2.2,6,concrete);box(bx-s*5,0,9,.6,2.2,6,concrete);
    box(bx,0,-14,10,2.2,.6,concrete);box(bx,0,14,10,2.2,.6,concrete);
    propBox(ENV+'SackTrench_Small.gltf',bx-s*7,0,0,2.4,1.1,1,{ry:Math.PI/2});
    // torre de vigia com escada
    box(bx+s*3,2.4,-11,4,.3,4,wood);for(const [a,b] of [[-1.8,-1.8],[1.8,-1.8],[-1.8,1.8],[1.8,1.8]])box(bx+s*3+a,0,-11+b,.3,2.4,.3,wood);
    steps(bx+s*3,-4.05,'z',-1,0,0,9,.3,.55,1.6,wood);
    wallX(bx+s*3-2,bx+s*3+2,-13,2.7,1,.12,wood,[]);
    const flag=new T.Mesh(boxGeo(.1,1,1.4),Basic(TEAMC[s<0?0:1]));flag.position.set(bx+s*4.5,4.6,0);world.add(flag);cyl(bx+s*4.5,0,0,.08,5.2,M(0xffffff),6);
    const pad=new T.Mesh(new T.PlaneGeometry(7,18),Basic(TEAMC[s<0?0:1],{transparent:true,opacity:.18,depthWrite:false}));pad.rotation.x=-Math.PI/2;pad.position.set(bx+s*1.5,.02,0);world.add(pad);
    propBox(ENV+'GasTank.gltf',bx+s*3,0,11,1.2,1.6,1.2);
  }
  addVehicle('jipe',-30,0,-8,Math.PI/2);addVehicle('jipe',30,0,8,-Math.PI/2);addVehicle('jipe',0,0,-14,0);
  // montes de neve e pedras (cobertura)
  for(const [x,z,w,d,h] of [[-30,0,2.4,4,1.2],[30,0,2.4,4,1.2],[-18,4,3,1.6,1.1],[18,-4,3,1.6,1.1],[-16,-8,1.6,2.6,1.3],[16,8,1.6,2.6,1.3],
                            [-32,-24,4,2,1.6],[32,24,4,2,1.6],[-34,24,2.6,2.6,2],[34,-24,2.6,2.6,2],[-6,14,3,1.4,1.1],[6,-14,3,1.4,1.1],[0,15,1.4,1.4,1.4],[-14,28,3,1.6,1.4],[14,-29,3,1.6,1.4]])box(x,0,z,w,h,d,(x*z)%2?snow2:rock);
  for(const [x,z] of [[-10,12],[10,-12],[-28,8],[28,-8]]){cylCol(x,0,z,.8,2.2,red,12);box(x,2.2,z,1.7,.2,1.7,snow,{nocol:true})}
  for(const [x,z,h] of [[-38,-28,6],[-40,24,7],[38,28,6.5],[40,-24,7],[-30,30,5.5],[30,-30,5.8],[-17,-30,6],[18,31,6.2],[-30,-12,5],[30,12,5],[-26,-29,5.4],[26,29,5.6],[8,30,5],[-8,-31,5],[-44,20,6],[44,-20,6]])pine(x,z,h);
  // boneco de neve
  for(const [x,z] of [[-14,-14],[14,14]]){const a=new T.Mesh(new T.SphereGeometry(.6,12,10),snow);a.position.set(x,.55,z);world.add(a);const b=new T.Mesh(new T.SphereGeometry(.42,12,10),snow);b.position.set(x,1.35,z);world.add(b);const c=new T.Mesh(new T.SphereGeometry(.28,12,10),snow);c.position.set(x,1.95,z);world.add(c);boxes.push({minX:x-.5,maxX:x+.5,minY:0,maxY:2.2,minZ:z-.5,maxZ:z+.5})}
  TSPAWNS=[[[-39,-10],[-39,-5],[-39,0],[-39,5],[-39,10],[-37,-3],[-37,3]].map(([x,z])=>({x,y:0,z})),[[39,10],[39,5],[39,0],[39,-5],[39,-10],[37,3],[37,-3]].map(([x,z])=>({x,y:0,z}))];
  SPAWNS=TSPAWNS[0].concat(TSPAWNS[1],[[-24,-15],[24,15],[-22,17],[22,-17],[0,-25],[-6,25],[0,0],[-30,-30],[30,30],[-21,-27],[21,27],[-30,20],[30,-20]].map(([x,z])=>({x,y:0,z})));
  if(!G.inf)for(const [x,y,z] of [[-24,0,-15],[24,0,15],[0,6,25],[0,3.5,-29.6],[-18,0,0],[18,0,0]])addPick(x,y,z,20);
  buildNav();
}

/* ----- shopping abandonado (mapa grande, 2 andares) ----- */
function buildMall(){
  clearWorld();mapName='shopping';BOUNDS={x:44,z:26};amb.intensity=.4;hemi.intensity=.75;
  scene.background=new T.Color(0x3a3f47);scene.fog=new T.Fog(0x3a3f47,40,120);
  const tile=M(0x7d776d,{roughness:.85}),tile2=M(0x6a655c,{roughness:.85}),wallM=M(0xd9d4c8,{roughness:.9}),shopW=M(0xc4bdb0,{roughness:.9}),
    dark=M(0x3c4248,{roughness:.6,metalness:.3}),glass=M(0x9fd9ff,{transparent:true,opacity:.28,roughness:.1}),metal=M(0x8c959c,{metalness:.6,roughness:.35}),
    green=M(0x3f7a4a,{roughness:.9}),dirt=M(0x5a4a3a,{roughness:1}),water=M(0x4fb4d0,{roughness:.1,transparent:true,opacity:.85}),ceil=M(0x6b6f73,{roughness:1});
  const F2=4.5,H=6.5,X=44,Z=26;
  const SHOPC=[0xff6b5b,0x5bb8ff,0xffd35a,0x7dff6b,0xff5ad1,0x39e6ff,0xffa24a,0xb18cff];
  // pisos
  box(0,-1,0,X*2,1,Z*2,tile);
  for(let x=-40;x<40;x+=8)box(x+4,-.98,0,4,.02,12,tile2,{nocol:true});
  const VOID={x1:-22,x2:22,z1:-6,z2:6},VW={x1:-44,x2:-38,z1:-6,z2:6},VE={x1:38,x2:44,z1:-6,z2:6};
  slab(-X,X,-Z,Z,F2,.3,tile,[VOID,VW,VE]);
  box(0,11,0,X*2,.3,Z*2,ceil);
  // claraboia quebrada
  box(0,11.3,0,40,.1,10,glass,{nocol:true});
  // paredes externas
  for(const y of [0,F2]){wallX(-X,X,-Z,y,y?H:F2-.3,.4,wallM,[]);wallX(-X,X,Z,y,y?H:F2-.3,.4,wallM,[]);wallZ(-Z,Z,-X,y,y?H:F2-.3,.4,wallM,[]);wallZ(-Z,Z,X,y,y?H:F2-.3,.4,wallM,[])}
  // entradas (portas de vidro quebradas, visual)
  for(const s of [-1,1]){box(s*43.7,0,0,.1,3,6,glass,{nocol:true});box(s*43.7,3,0,.2,.3,6.4,dark,{nocol:true})}
  // lojas: 8 de cada lado em cada andar, x -36..36 (9 de largura), z 14..23; corredor de serviço z 23..26
  const SX=[-36,-27,-18,-9,0,9,18,27,36];
  let si=0;
  for(const y of [0,F2]){
    const h=y?H:F2-.3;
    for(const s of [-1,1]){
      const zf=s*14,zb=s*23;
      // frente das lojas: vitrine + porta larga no meio de cada loja
      const fronts=[];for(let i=0;i<8;i++){const c=(SX[i]+SX[i+1])/2;fronts.push([c-2,c+2,3])}
      wallX(-36,36,zf,y,h,.3,shopW,fronts);
      for(let i=0;i<8;i++){const c=(SX[i]+SX[i+1])/2;
        box(c,y+3.1,zf-s*.2,4.4,.7,.1,Basic(SHOPC[(si++)%8]),{nocol:true});
      }
      // fundos com porta para o corredor de serviço (lojas alternadas)
      const backs=[];for(let i=0;i<8;i++){if((i+(s>0?1:0)+(y?1:0))%2)continue;const c=(SX[i]+SX[i+1])/2;backs.push([c+1.5,c+3.1])}
      wallX(-36,36,zb,y,h,.3,shopW,backs);
      // paredes entre lojas, com passagem lateral em algumas
      for(let i=0;i<=8;i++){const x=SX[i];const pass=(i>0&&i<8&&(i+(y?1:0))%2===0)?[[s>0?19:-21,s>0?21:-19]]:[];
        wallZ(Math.min(zf,zb),Math.max(zf,zb),x,y,h,.3,shopW,pass.map(([a,b])=>[Math.min(a,b),Math.max(a,b)]))}
      // corredor de serviço liga aos pátios das pontas
      wallZ(Math.min(zb,s*26),Math.max(zb,s*26),-36,y,h,.3,shopW,[[Math.min(s*24,s*25.6),Math.max(s*24,s*25.6)]]);
      wallZ(Math.min(zb,s*26),Math.max(zb,s*26),36,y,h,.3,shopW,[[Math.min(s*24,s*25.6),Math.max(s*24,s*25.6)]]);
      // conteúdo das lojas
      for(let i=0;i<8;i++){const c=(SX[i]+SX[i+1])/2,k=(i*3+(s>0?1:0)+(y?5:0))%5,zc=s*18.5;
        if(k===0){box(c-2.5,y,zc,1,1.1,4,dark);box(c+2.5,y,zc,1,1.1,4,dark)}           // balcões
        else if(k===1){for(const dx of [-2.5,0,2.5])box(c+dx,y,zc+s*1,.8,1.8,3,metal)} // prateleiras
        else if(k===2){propBox(ENV+'Crate.gltf',c-1.5,y,zc,1.4,1.3,1.4);propBox(ENV+'CardboardBoxes_3.gltf',c+2,y,zc+s*2,1.4,.8,1.1);box(c-2,y,s*22,3,1.1,.8,dark)}
        else if(k===3){propBox(FUR+'loungeSofa.glb',c,y,zc,2.4,.9,1)}
        else{box(c,y,zc,2.4,1,1.2,metal);box(c-3,y,zc+s*2,1,2,1,shopW)}
      }
    }
    // pátios das pontas (x 36..44): divisória baixa e cobertura
    for(const s of [-1,1]){box(s*40,y,-10,1,1.1,3,metal);box(s*40,y,10,1,1.1,3,metal)}
  }
  // corrimões de vidro em volta dos vãos do 2º andar (pode pular!)
  for(const V of [VOID,VW,VE]){
    wallX(V.x1,V.x2,V.z1,F2,1.1,.12,glass,V===VOID?[[-14,-12,9]]:V===VW?[[-44,-42,9]]:[]);wallX(V.x1,V.x2,V.z2,F2,1.1,.12,glass,V===VOID?[[12,14,9]]:V===VE?[[42,44,9]]:[]);
    if(V!==VW)wallZ(V.z1,V.z2,V.x1,F2,1.1,.12,glass,[]);if(V!==VE)wallZ(V.z1,V.z2,V.x2,F2,1.1,.12,glass,[]);
  }
  // escadas rolantes (atrio) e escadas das pontas
  const esc=(x,z0,dir,base)=>{steps(x,z0,'z',dir,0,0,15,.3,.5,2,metal);
    for(const dx of [-1.15,1.15]){const p=new T.Mesh(boxGeo(.25,1,7.8),dark);p.position.set(x+dx,2.6,z0+dir*3.75);p.rotation.x=-dir*Math.atan2(4.5,7.5);world.add(p)}};
  esc(-13,1.5,-1);esc(13,-1.5,1);
  steps(-43,1.5,'z',-1,0,0,15,.3,.5,2,dark);steps(43,-1.5,'z',1,0,0,15,.3,.5,2,dark);
  // praça central: fonte, canteiros e bancos
  cylCol(0,0,0,3,.7,tile2,20);const wt=new T.Mesh(new T.CylinderGeometry(2.7,2.7,.1,20),water);wt.position.set(0,.65,0);world.add(wt);cylCol(0,.7,0,.5,1.6,tile2,10);
  for(const [x,z] of [[-8,-3],[8,3],[-18,3],[18,-3]]){box(x,0,z,3,.7,1.4,dirt);const t=new T.Mesh(new T.SphereGeometry(1,10,8),green);t.position.set(x,1.4,z);world.add(t)}
  for(const [x,z] of [[-5,4],[5,-4],[-23,-10],[23,10],[-23,10],[23,-10]])propBox(FUR+'bench.glb',x,0,z,2,.6,.7);
  // corredores (z 6..14): quiosques e cobertura
  for(const [x,z] of [[-28,-10],[28,10],[-8,-10],[8,10]])box(x,0,z,3,1.2,1.6,metal);
  for(const [x,z] of [[-28,10],[28,-10],[-16,10],[16,-10]])box(x,F2,z,3,1.2,1.6,metal);
  propBox(ENV+'Barrier_Single.gltf',-30,F2,-8,2.2,1.1,1);propBox(ENV+'Barrier_Single.gltf',30,F2,8,2.2,1.1,1);
  propBox(ENV+'Debris_Pile.gltf',0,F2,-10,2.4,.6,2.4);propBox(ENV+'TrashContainer.gltf',-34,0,-12,2,1.6,1.2);propBox(ENV+'TrashContainer.gltf',34,0,12,2,1.6,1.2);
  for(const [x,z,y] of [[-20,-10,0],[20,10,0],[-4,10,F2],[4,-10,F2],[-40,-18,0],[40,18,F2]])prop(FUR+'pottedPlant.glb',x,y,z,{h:1.5});
  // luzes no teto
  for(let x=-36;x<=36;x+=12)for(const z of [-10,10]){box(x,10.85,z,3,.12,.5,Basic(0xfff3c4),{nocol:true});box(x,F2-.42,z,3,.12,.5,Basic(0xfff3c4),{nocol:true})}
  for(const s of [-1,1]){const fl=new T.Mesh(boxGeo(.1,1,1.4),Basic(TEAMC[s<0?0:1]));fl.position.set(s*43.5,6.5,-8);world.add(fl)}
  TSPAWNS=[[[-41,0,-12],[-41,0,-8],[-41,0,8],[-41,0,12],[-39,0,-16],[-39,0,16],[-41,F2,-12],[-41,F2,12]].map(([x,y,z])=>({x,y,z})),
           [[41,0,12],[41,0,8],[41,0,-8],[41,0,-12],[39,0,16],[39,0,-16],[41,F2,12],[41,F2,-12]].map(([x,y,z])=>({x,y,z}))];
  SPAWNS=TSPAWNS[0].slice(0,6).concat(TSPAWNS[1].slice(0,6),[[-31.5,0,-18],[31.5,0,18],[-4.5,0,-18],[4.5,0,18],[-22.5,F2,18],[22.5,F2,-18],[0,F2,-10],[0,F2,10],[-30,0,0],[30,0,0],[-13.5,0,-24.6],[13.5,F2,24.6]].map(([x,y,z])=>({x,y,z})));
  if(!G.inf)for(const [x,y,z] of [[-22.5,0,18],[22.5,0,-18],[0,F2,-10],[0,F2,10],[-41,F2,-9],[40,0,0]])addPick(x,y,z,20);
  buildNav();
}

/* ----- base lunar (mapa grande, feito para a bomba) ----- */
function rock(x,z,s,mat,y){
  const m=new T.Mesh(new T.DodecahedronGeometry(s,0),mat);m.position.set(x,(y||0)+s*.55,z);rnd(0,3);const ry=rnd(0,3)*2.09;rnd(0,3);m.rotation.set(0,ry,0);m.scale.y=.75;world.add(m);
  convexCol(m,y||0,[0,.22,.45,.62,.78,.88,.94,.98,1],1);   // giro só em y; colisão em camadas medida no próprio modelo (camadas de baixo vão até o chão: a pedra não vira escada)
}
// colisão de um objeto convexo em camadas: em cada faixa de altura, um octógono (cruz + quadrado) do tamanho do corte mais estreito do modelo naquela faixa; faixas que começam a menos de .6 m do chão descem até o chão
function convexCol(m,y0,fr,k,mt){k=k||1;m.updateMatrixWorld(true);const P=m.geometry.attributes.position,I=m.geometry.index,v=[],n=I?I.count:P.count;
  for(let i=0;i<n;i++)v.push(new T.Vector3().fromBufferAttribute(P,I?I.getX(i):i).applyMatrix4(m.matrixWorld));
  let top=-1e9;for(const p of v)top=Math.max(top,p.y);const H=top-y0;
  const cut=ym=>{let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<v.length;i+=3)for(let e=0;e<3;e++){const a=v[i+e],b=v[i+(e+1)%3];if((a.y-ym)*(b.y-ym)>0||a.y===b.y)continue;const u=(ym-a.y)/(b.y-a.y),px=a.x+(b.x-a.x)*u,pz=a.z+(b.z-a.z)*u;x0=Math.min(x0,px);x1=Math.max(x1,px);z0=Math.min(z0,pz);z1=Math.max(z1,pz)}return [x0,x1,z0,z1]};
  for(let t=0;t+1<fr.length;t++){const ya=y0+H*fr[t],yb=y0+H*fr[t+1],tp=fr[t]>=.85,A=cut(ya+(yb-ya)*(tp?.2:.25)),B_=cut(ya+(yb-ya)*(tp?.2:.75));   // corte mais estreito da faixa: a caixa não sobra na ponta que afina (nas faixas finas do topo, o corte do meio: a bala rasante no topo para na pedra)
    const x0=Math.max(A[0],B_[0]),x1=Math.min(A[1],B_[1]),z0=Math.max(A[2],B_[2]),z1=Math.min(A[3],B_[3]);if(x0>=x1||z0>=z1)continue;
    const cx=(x0+x1)/2,cz=(z0+z1)/2,hx=(x1-x0)/2*k,hz=(z1-z0)/2*k;for(const [a,b] of [[.92,.38],[.38,.92],[.7,.7]])boxes.push({minX:cx-hx*a,maxX:cx+hx*a,minY:ya-y0<.6?y0:ya,maxY:yb,minZ:cz-hz*b,maxZ:cz+hz*b,mt})}
}
// céu de espaço que acompanha a câmera (raio 95 m: cabe no camera.far até no modo eco; sem neblina; desenhado antes de tudo, como fundo)
// o = {planets:[[dx,dy,dz,raio,cor,anel?],...], neb:[[dx,dy,dz,tamanho,cor],...]} (direções; a distância é fixa)
function spaceSky(o){o=o||{};const R=95,objs=[],follow=m=>{m.frustumCulled=false;m.onBeforeRender=(r_,s_,cam)=>{m.matrixWorld.copy(m.matrix);const e=m.matrixWorld.elements,c=cam.matrixWorld.elements;e[12]+=c[12];e[13]+=c[13];e[14]+=c[14]};world.add(m);objs.push(m)};
  const sr=n=>{const x=Math.sin(n*12.9898+o.seed*7.13)*43758.5453;return x-Math.floor(x)};o.seed=o.seed||1;
  {const n=1400,a=new Float32Array(n*3),cl=new Float32Array(n*3);for(let i=0;i<n;i++){const u=sr(i)*2-1,t=sr(i+5000)*Math.PI*2,q=Math.sqrt(1-u*u);a[i*3]=Math.cos(t)*q*R;a[i*3+1]=u*R;a[i*3+2]=Math.sin(t)*q*R;
     const b=.45+sr(i+9000)*.55,w=sr(i+13000);cl[i*3]=b*(w>.85?1:w<.12?.75:.95);cl[i*3+1]=b*(w<.12?.85:.95);cl[i*3+2]=b*(w>.85?.75:1)}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(a,3));g.setAttribute('color',new T.BufferAttribute(cl,3));
   const st=new T.Points(g,new T.PointsMaterial({size:1.6,sizeAttenuation:false,vertexColors:true,fog:false,depthWrite:false}));st.renderOrder=-30;follow(st)}
  for(const [dx,dy,dz,sz,col] of o.neb||[]){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),cc=new T.Color(col);
    for(let k=0;k<7;k++){const x=40+sr(k+77)*48,y=40+sr(k+88)*48,r=26+sr(k+99)*34,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`rgba(${cc.r*255|0},${cc.g*255|0},${cc.b*255|0},.32)`);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,128,128)}
    const m=new T.Mesh(new T.PlaneGeometry(sz,sz),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),blending:T.AdditiveBlending,depthWrite:false,fog:false,side:T.DoubleSide}));
    const d=new T.Vector3(dx,dy,dz).normalize();m.position.copy(d).multiplyScalar(R*.97);m.lookAt(0,0,0);m.renderOrder=-29;follow(m)}
  for(const [dx,dy,dz,r,col,ring] of o.planets||[]){const d=new T.Vector3(dx,dy,dz).normalize(),grp=new T.Group();
    const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d'),cc=new T.Color(col);
    for(let y=0;y<128;y++){const k=.78+.22*Math.sin(y*.21+sr(y)*.8);g.fillStyle=`rgb(${cc.r*255*k|0},${cc.g*255*k|0},${cc.b*255*k|0})`;g.fillRect(0,y,256,1)}
    const pm=new T.Mesh(new T.SphereGeometry(r,32,20),new T.MeshLambertMaterial({map:new T.CanvasTexture(c),fog:false,depthWrite:false}));pm.position.copy(d).multiplyScalar(R*.8);pm.renderOrder=-27;
    pm.material.emissive=new T.Color(col).multiplyScalar(.18);follow(pm);
    if(ring){const rm=new T.Mesh(new T.RingGeometry(r*1.35,r*2,48),new T.MeshBasicMaterial({color:ring,side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false,fog:false,opacity:.55}));rm.position.copy(pm.position);rm.rotation.set(1.2,.25,.3);rm.renderOrder=-28;follow(rm)}}
  // Lua grande: disco desenhado (crateras e terminador) sempre de frente para a câmera, com halo
  if(o.moon){const [dx,dy,dz,r]=o.moon,d=new T.Vector3(dx,dy,dz).normalize();
    const h=new T.Mesh(new T.PlaneGeometry(r*2.9,r*2.9),new T.MeshBasicMaterial({map:glowTex(),color:0xbfd8ff,transparent:true,opacity:.35,blending:T.AdditiveBlending,depthWrite:false,fog:false}));h.position.copy(d).multiplyScalar(R*.82);h.lookAt(0,0,0);h.renderOrder=-28;follow(h);
    const m=new T.Mesh(new T.PlaneGeometry(r*2.17,r*2.17),new T.MeshBasicMaterial({map:moonTex(),transparent:true,depthWrite:false,fog:false}));m.position.copy(d).multiplyScalar(R*.8);m.lookAt(0,0,0);m.renderOrder=-27;follow(m)}
  return objs}
function glowTex(){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),gr=g.createRadialGradient(64,64,20,64,64,64);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.4,'rgba(255,255,255,.35)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);return new T.CanvasTexture(c)}
/* ----- Véspera: nave-mãe de 3 andares, feita a partir da planta do jogador (o visual vem do Blender: models/mapas/vespera.glb) ----- */
const vFloor=y=>y<6?0:y<14?1:2;
// caixas extras na frente das paredes da Véspera onde o desenho avança (tools/vespera/medir_paredes.js)
const VWALLX=[[0,0,37.3,4,1.2,37.75],[0,1.2,37.3,4,2.4,37.75],[0,2.4,37.3,4,3.6,37.75],[-10.5,0,48,-10.3,1.2,49],[-10.5,1.2,48,-10.3,2.4,49],[-10.5,2.4,48,-10.3,3.6,49],[-21,10.4,6.25,-20,11.6,6.7],[-17.2,8,-8,-16.75,9.2,-7],[-17.2,9.2,-8,-16.75,10.4,-7],[-17.2,10.4,-8,-16.75,11.6,-7],[2.75,16,-27,3.2,17.2,-22.5],[2.75,17.2,-27,3.2,18.4,-22.5],[2.75,18.4,-27,3.2,19.6,-22.5],[-3.2,16,-27,-2.75,17.2,-22.5],[-3.2,17.2,-27,-2.75,18.4,-22.5],[-3.2,18.4,-27,-2.75,19.6,-22.5],[29.3,16,19,29.5,17.2,22],[29.3,17.2,19,29.5,18.4,22],[29.3,18.4,19,29.5,19.6,22]];
function buildVespera(){
  clearWorld();mapName='vespera';const D=window.VESPERA_DATA;if(!D){buildMoon();return}
  const F=D.F;BOUNDS=D.bounds?{x:D.bounds[0],z:D.bounds[1]}:{x:42,z:52};scene.background=new T.Color(0x05080f);scene.fog=new T.Fog(0x05080f,30,90);amb.intensity=.75;hemi.intensity=.9;
  // céu lá fora (aparece pela Brecha e por futuras janelas): planeta laranja com anel atrás da popa, nebulosa e um planeta azul do lado da proa
  spaceSky({seed:3,neb:[[.35,.15,1,120,0x8a2a6a],[-.6,.3,.8,90,0x2a3a8a],[.2,.4,-1,110,0x3a2a7a]],planets:[[.45,.22,1,11,0xd98a4a,0xe6c9a0],[-.5,.25,-1,16,0x3a6bd5,0]]});
  const w0=world;gltfLoader.load('models/mapas/vespera.glb',g=>{if(world!==w0)return;g.scene.traverse(o=>{if(o.isMesh){const m=o.material;if(m.map)m.map.encoding=T.sRGBEncoding;if(m.emissiveMap){m.emissiveMap.encoding=T.sRGBEncoding;m.emissive=new T.Color(1,1,1);m.emissiveIntensity=1.3}m.metalness=Math.min(m.metalness||0,.35)}});world.add(g.scene);vBreachModel(g.scene)});
  // colisão (as mesmas medidas que o Blender usou)
  const B=(x0,y0,z0,x1,y1,z1,mt)=>boxes.push({minX:Math.min(x0,x1),maxX:Math.max(x0,x1),minY:y0,maxY:y1,minZ:Math.min(z0,z1),maxZ:Math.max(z0,z1),mt});
  for(const [x0,y0,z0,x1,y1,z1] of D.slabs)B(x0,y0,z0,x1,y1,z1,'wall');
  for(const [f,sd,x0,z0,x1,z1] of D.walls)B(x0,F[f],z0,x1,F[f]+4.75,z1,'wall');
  for(const q of VWALLX)B(...q,'wall');// painéis da parede que avançam no corredor (medido no desenho: tools/vespera/medir_paredes.js)
  // grades e corrimãos: seguram o boneco, mas bala e granada passam pelos vãos (nb)
  for(const [f,x0,z0,x1,z1] of D.rails){if(f===2&&((x0===3.5&&z0===25&&x1===4)||(x0===33&&Math.abs(z0-25.92)<.01)))continue;// pedaços de grade sem desenho (QA M-24, N-10)
    B(x0,F[f],z0,x1,F[f]+1.08,z1,'metal');boxes[boxes.length-1].nb=1}
  for(const fl of D.flights){if(fl.k!=='st')continue;const n=14,tr=fl.L/n,rise=5/n,hw=fl.w/2;
    for(const sg of [-1,1])for(let s_=0;s_<n;s_++){const t0=s_*tr,t1=t0+tr,y=F[fl.f]+(s_+1)*rise;
      if(fl.dx){const z=fl.z+sg*(hw-.05);B(fl.x+fl.dx*t0,F[fl.f],z-.05,fl.x+fl.dx*t1,y+1.0,z+.05,'metal')}else{const x=fl.x+sg*(hw-.05);B(x-.05,F[fl.f],fl.z+fl.dz*t0,x+.05,y+1.0,fl.z+fl.dz*t1,'metal')}
      boxes[boxes.length-1].nb=1}}
  for(const [k,x0,y0,z0,x1,y1,z1] of D.steps)B(x0,y0,z0,x1,y1,z1,k==='cr'?'crate':'metal');
  // escadas em caracol: mastro no meio e corrimão por fora (segura o boneco; bala passa)
  for(const sp of D.spirals||[]){const n=sp.n_,per=n/sp.turns,rise=8/n,y0=F[sp.f];B(sp.x-sp.rm,y0,sp.z-sp.rm,sp.x+sp.rm,y0+9,sp.z+sp.rm,'metal');
    for(let st=2;st<n-2;st++){if(st===(sp.f===0?16:15))continue;// onde o corrimão desenhado tem um vão (QA M-21/N-02: degrau 16 no térreo, 15 no 2º andar) não há poste; pelo vão só dá para cair no andar de onde a escada sai
      const a=((st%per)+.5)/per*Math.PI*2,r=sp.r-.08,x=sp.x+r*Math.sin(a),z=sp.z+r*Math.cos(a),y=y0+(st+1)*rise;B(x-.1,y-.3,z-.1,x+.1,y+1.0,z+.1,'metal');boxes[boxes.length-1].nb=1}}
  for(const [f,x0,y0,z0,x1,y1,z1] of D.ductCeil)B(x0,y0,z0,x1,y1,z1,'wall');
  for(const [f,k,x0,y0,z0,x1,y1,z1] of D.tunnels||[])B(x0,y0,z0,x1,y1,z1,'metal');
  for(const [f,x,z,w,h] of D.doors){const y=F[f],L=Math.max(w,h);if(w>=h){for(const sx of [-1,1])B(x+sx*L/2-.2,y,z-.35,x+sx*L/2+.2,y+3.4,z+.35,'metal')}else{for(const sz of [-1,1])B(x-.35,y,z+sz*L/2-.2,x+.35,y+3.4,z+sz*L/2+.2,'metal')}}
  // peças da Tripo (montagem 1.1): uma cópia de cada peça desenhada de uma vez (InstancedMesh) + colisão simples pelo tipo
  const perF=[0,0,0],skip=vPieces(D,F,B);
  // janela B06 (3º andar): a moldura vem do modelo, mas o vidro não aparecia e a caixa segurava bala e boneco no "nada" (QA M-22): desenha o vidro
  for(const q of window.VESPERA_PIECES||[]){if(q[1]!=='B06')continue;const [id,pc,f,x,y,z,giro,L,P_,A_]=q;const g=new T.Mesh(new T.PlaneGeometry(L*.9,A_),new T.MeshStandardMaterial({color:0x9fdcff,transparent:true,opacity:.22,roughness:.1,metalness:.2,side:T.DoubleSide,depthWrite:false}));
    g.position.set(x,y+A_/2,z);g.rotation.y=giro*Math.PI/180;world.add(g)}
  D.crates.forEach(([f,x,z,w,d,k],i)=>{const y=F[f];perF[f]++;if(skip(f,perF[f],x,z))return;
    if(k==='p'||k==='A'||k==='B'){   // pilar da A2 e núcleos dos alvos: cilindros com colisão
      const r=Math.min(w,d)/2,h=k==='p'?4.7:3.6,col=k==='A'?0xff7a2a:k==='B'?0x3aa8ff:0x9aa6b8;box(x,y,z,r*1.95,h,r*1.95,null,{nomesh:true,mt:"metal"});
      const g_=new T.Group();g_.position.set(x,y,z);world.add(g_);const base=new T.Mesh(new T.CylinderGeometry(r,r*1.1,.5,24),M(0x2a3446,{metalness:.5,roughness:.4}));base.position.y=.25;g_.add(base);
      const body=new T.Mesh(new T.CylinderGeometry(r*.8,r*.8,h-.9,24),k==='p'?M(0xd8dde6,{metalness:.3,roughness:.4}):new T.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.9,roughness:.3,metalness:.2}));body.position.y=.5+(h-.9)/2;g_.add(body);
      for(const yy of [.9,h-.6]){const ring=new T.Mesh(new T.CylinderGeometry(r*.92,r*.92,.25,24),M(0xe6eaf0,{metalness:.4,roughness:.35}));ring.position.y=yy;g_.add(ring)}
      const top=new T.Mesh(new T.CylinderGeometry(r*.95,r,.4,24),M(0x2a3446,{metalness:.5,roughness:.4}));top.position.y=h-.2;g_.add(top);
      if(k!=='p'){const l=new T.PointLight(col,1.2,14);l.position.set(x,y+2,z);world.add(l)}return}
    const h=k==='t'?2.6:i%3===0?2.2:1.15;box(x,y,z,w,h,d,null,{nomesh:true,mt:'crate'});const cb=boxes[boxes.length-1];
    kProp(3,h>2?['w2','w3'][i%2]:'w3',x,y,z,{w:w,h,d,hmax:h*1.4,fit:'fit',ry:w<d?Math.PI/2:0,colBox:cb,mt:'crate'})});
  // luzes por andar (poucas: o brilho vem das faixas e luminárias)
  for(const [f,n,x,z] of D.labels)if(['MOTOR','ESCUDO','BRECHA','TORRE','POÇO','ELEVADOR','RELÉ','PONTE','ECLUSA','GRUA'].includes(n)){const l=new T.PointLight(n==='BRECHA'?0xff7a5a:n==='TORRE'?0x6affd0:0xbfe8ff,.9,22);l.position.set(x,F[f]+3.6,z);world.add(l)}
  // alvos A e B (no chão)
  for(const [n,f,x,z] of D.sites){const r=new T.Mesh(new T.RingGeometry(3.4,4.1,40),Basic(n==='A'?0xff8a3a:0x4aa8ff,{transparent:true,opacity:.75,side:T.DoubleSide}));r.rotation.x=-Math.PI/2;r.position.set(x,F[f]+.04,z);world.add(r);
    const c=document.createElement('canvas');c.width=c.height=128;const g2=c.getContext('2d');g2.font='bold 96px sans-serif';g2.textAlign='center';g2.textBaseline='middle';g2.fillStyle=n==='A'?'#ff9a4a':'#6ab8ff';g2.fillText(n,64,70);
    const t=new T.Mesh(new T.PlaneGeometry(2.4,2.4),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));t.rotation.x=-Math.PI/2;t.position.set(x,F[f]+.05,z);world.add(t)}
  // nomes das salas (mapa) e pintados no chão
  for(const [f,n,x,z] of D.labels){MAPLABELS.push({t:n,x,z,f});const c=document.createElement('canvas');c.width=512;c.height=128;const g2=c.getContext('2d');g2.font='bold 80px "Chakra Petch",sans-serif';g2.textAlign='center';g2.textBaseline='middle';g2.fillStyle='rgba(235,242,250,.7)';g2.fillText(n,256,66);
    const m=new T.Mesh(new T.PlaneGeometry(5,1.25),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,F[f]+.03,z+1.6);world.add(m)}
  vBreach(D);vVents(D);
  // paredes de preparação (vermelha = aliens, verde = soldados), como na planta
  for(const [f,k,x1,z1,x2,z2,yd] of D.bars){const L=Math.hypot(x2-x1,z2-z1),y=yd!=null?yd:F[f],BH_=yd!=null?2.95:4.7,col=k==='a'?0xff4a3a:0x3affb0,ang=Math.atan2(z2-z1,x2-x1);
    const c=document.createElement('canvas');c.width=c.height=128;const g2=c.getContext('2d');g2.fillStyle='rgba(255,255,255,.35)';g2.fillRect(0,0,128,128);g2.strokeStyle='#fff';g2.lineWidth=3;
    for(let yy=0;yy<160;yy+=22)for(let xx=0;xx<160;xx+=26){const ox=xx+((yy/22)%2)*13;g2.beginPath();for(let q=0;q<6;q++){const a=q/6*Math.PI*2;g2.lineTo(ox+Math.cos(a)*11,yy+Math.sin(a)*11)}g2.closePath();g2.stroke()}
    const tx=new T.CanvasTexture(c);tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.repeat.set(Math.max(1,L/1.5),3);
    const m=new T.Mesh(new T.PlaneGeometry(L+.3,BH_-.1),new T.MeshBasicMaterial({color:col,map:tx,transparent:true,opacity:.7,side:T.DoubleSide,depthWrite:false}));m.position.set((x1+x2)/2,y+BH_/2,(z1+z2)/2);m.rotation.y=-ang;world.add(m);
    const n=Math.max(1,Math.ceil(L/.35));for(let q=0;q<=n;q++){const x=x1+(x2-x1)*q/n,z=z1+(z2-z1)*q/n,b={minX:x-.22,maxX:x+.22,minY:y+.01,maxY:y+BH_,minZ:z-.22,maxZ:z+.22,mt:'glass'};BARS.push({b,m:q===0?m:null,col})}}
  // nascimentos: aliens na Brecha (1º andar), soldados na Torre (3º andar)
  TSPAWNS=[D.spawnA.map(([x,z])=>({x,y:F[0],z})),D.spawnS.map(([x,z])=>({x,y:F[2],z}))];
  SPAWNS=TSPAWNS[0].concat(TSPAWNS[1],D.labels.filter(q=>!['BRECHA','TORRE'].includes(q[1])).map(([f,n,x,z])=>({x,y:F[f],z})));
  const site=n=>{const q=D.sites.find(s_=>s_[0]===n);return {n,x:q[2],y:F[q[1]],z:q[3],r:4.2}};
  MAPOBJ.vespera={sites:[site('A'),site('B')],flags:[{x:D.spawnA[2][0],y:F[0],z:D.spawnA[2][1]-3},{x:D.spawnS[2][0],y:F[2],z:D.spawnS[2][1]+3}],
    dom:[Object.assign(site('A'),{n:'A'}),{n:'B',x:D.labels.find(q=>q[1]==='POÇO')[2],y:F[0],z:D.labels.find(q=>q[1]==='POÇO')[3]},Object.assign(site('B'),{n:'C'})]};
  bgDirty();buildNav();vespSnap();
}
// colisão medida no modelo (QA 26/12): caixas locais da peça [x0,x1,z0,z1,y0,y1] em metros (x = comprimento L, z = profundidade P, y a partir do chão da peça).
// Peças sem entrada usam a caixa padrão (90% de L e P, altura cheia).
const VCOLFIX={
  A01:[[-2.49,2.46,-0.71,1.28,0,0.55],[-1.07,0.69,-2.49,2.46,0,0.55],[-1.78,1.59,-1.59,1.88,0,0.55],[-2.25,2.18,-0.7,1.17,0.55,0.95],[-0.94,0.65,-2.23,2.2,0.55,0.95],[-1.59,1.44,-1.44,1.71,0.55,0.95],[-1.75,1.79,-0.75,0.81,0.95,1.35],[-0.64,0.72,-1.82,1.91,0.95,1.35],[-1.28,1.27,-1.27,1.28,0.95,1.35],[-1.94,2.15,-0.73,1.03,1.35,2.35],[-0.99,0.8,-2.08,2.17,1.35,2.35],[-1.53,1.44,-1.44,1.59,1.35,2.35],[-1.73,1.76,-0.81,0.77,2.35,3.15],[-0.58,0.73,-1.88,1.92,2.35,3.15],[-1.25,1.3,-1.27,1.25,2.35,3.15],[-1.92,2.14,-0.74,1.06,3.15,3.95],[-0.88,0.79,-2.09,2.17,3.15,3.95],[-1.49,1.44,-1.44,1.52,3.15,3.95],[-1.58,1.91,-0.55,0.95,3.95,4.35],[-0.71,0.68,-1.79,1.84,3.95,4.35],[-1.28,1.23,-1.23,1.28,3.95,4.35],[-1.08,0.62,-0.5,0.5,4.35,4.7],[-0.37,0.03,-1.21,1.11,4.35,4.7],[-0.79,0.57,-0.74,0.57,4.35,4.7]],   // núcleo do alvo A: octógonos por faixa de altura, medidos no modelo
  B01:[[-2.1,2.18,-0.66,0.84,0,0.75],[-0.66,0.71,-2.13,2.27,0,0.75],[-1.47,1.42,-1.42,1.47,0,0.75],[-1.85,1.95,-0.62,0.81,0.75,1.15],[-0.66,0.65,-1.91,2.01,0.75,1.15],[-1.33,1.28,-1.28,1.33,0.75,1.15],[-1.6,1.66,0,0.7,1.15,1.55],[-0.54,0.37,-1.22,1.77,1.15,1.55],[-1.15,0.79,-0.79,1.15,1.15,1.55],[-1.94,1.94,0,0.87,1.55,1.95],[-1.39,0.28,-1.14,1.83,1.55,1.95],[-1.36,0.71,-0.71,1.41,1.55,1.95],[-2.25,2.09,0,0.96,1.95,3.15],[-1.64,0.29,-1.2,2.08,1.95,3.15],[-1.46,0.74,-0.74,1.52,1.95,3.15],[-1.89,1.89,0,0.92,3.15,3.45],[-1.57,0.28,-1.09,1.53,3.15,3.45],[-1.33,0.69,-0.69,1.41,3.15,3.45],[-1.49,1.67,0,0,3.45,3.75],[-0.2,0.25,-0.95,0.97,3.45,3.75],[-0.59,0.6,-0.6,0.59,3.45,3.75],[-0.49,0.35,-0.2,0.28,3.75,4.0],[-0.16,0.09,-0.53,0.5,3.75,4.0],[-0.34,0.31,-0.31,0.34,3.75,4.0]],   // núcleo do alvo B: idem
  B05:[[-.6,.6,-.6,.6,0,1.4]],
  B03:[[-1.35,1.35,-.1,.45,0,.85]],
  B04:[[-.405,.405,-.405,.405,0,1]],
  E02:[[-1.35,1.35,-1.125,1.125,0,.85],[-.7,.7,-.5,.5,.85,1.2]],                       // monte de sucata
  E06:[[-.9,.4,-.675,.675,0,2]],
  E03:[[-.9,.9,-.9,.9,0,1]],
  E01:[[-.4,2.7,-1.125,1.125,0,2.6],[-2.7,-.4,-1.125,.55,0,2.6]],                        // ponta sem modelo no lado de fora
  E07:[[-1.125,1.125,-.54,.54,0,1]],
  E08:[[-.99,.99,-.45,.45,0,1.05]],
  C02:[[-.8,.8,-.45,.45,0,1.9]],
  D08:[[-.55,.9,-.9,.5,0,3]],
  D07:[[-.9,.9,-.45,.15,0,1.2]],
  D06:[[-1.125,1.125,-.675,.675,0,1.5]],
  D01:[[-.57,.57,-.57,.57,0,3]],
  D02:[[-.48,.48,-.48,.48,0,3.5]],
  A07:[[-1.125,1.125,-1.125,1.125,0,2.9]],
  A02:[[-.675,.675,-.36,.36,0,.9]],
  A03:[[-.72,.72,-.72,.72,0,1.5],[-.47,.47,-.47,.47,1.5,4.7]],
  A08:[[-.54,.54,-.45,.45,0,1.3]]};
// colisão girada medida no desenho (tools/nacar/medir_colisao.js vespera): chave peça|L|P|A, caixas locais [cx,cz,ângulo°,meia-larg,meia-esp,y0,y1]; tem prioridade sobre VCOLFIX
const VCOL2={"C02|3|1|2.5":[[0.44,-0.19,9,0.44,0.08,0,0.21],[0.43,-0.22,8,0.66,0.2,0.21,0.42],[1.28,-0.22,8,0.18,0.08,0.22,0.42],[0.46,-0.18,10,0.96,0.25,0.42,0.62],[0.34,-0.11,10,1.04,0.25,0.62,0.83],[0.19,-0.06,10,1,0.25,0.83,1.04],[0.07,-0.02,10,1.08,0.25,1.04,1.25],[-0.08,0.05,8,1.12,0.2,1.25,1.46],[0.1,0.17,8,1.32,0.2,1.46,1.67],[-0.12,0.24,7,1.18,0.2,1.67,1.87],[1.2,0.32,7,0.15,0.12,1.67,1.87],[-0.51,0.29,7,0.94,0.2,1.87,2.08],[0.77,0.36,7,0.35,0.12,1.87,2.08],[-0.69,0.33,6,0.78,0.16,2.08,2.29],[0.43,0.37,6,0.34,0.08,2.08,2.17],[-0.79,0.34,6,0.64,0.08,2.29,2.5]],"E01|6|2.5|2.6":[[-0.72,-0.13,2,2.14,1.08,0,0.2],[2.16,0.01,2,0.74,1.2,0,0.2],[0.04,-0.07,2,2.92,1.2,0.2,0.6],[0.02,-0.06,2,2.96,1.2,0.6,2.4],[-0.7,-0.06,2,2.16,1.04,2.4,2.6],[1.65,-0.5,2,0.2,0.6,2.4,2.54],[1.6,0.9,2,0.18,0.24,2.4,2.58],[2.36,0.04,2,0.56,1.2,2.4,2.6]],"E06|2|1.5|2":[[-0.31,0.02,0,0.58,0.72,0,0.2],[0.63,-0.38,0,0.4,0.16,0,0.2],[0.65,0.3,0,0.39,0.12,0,0.2],[-0.26,0.01,0,0.67,0.72,0.2,0.4],[0.57,-0.39,0,0.18,0.08,0.2,0.4],[0.54,0.37,0,0.13,0.13,0.2,0.4],[-0.29,0.01,90,0.72,0.68,0.4,0.8],[-0.24,0.01,0,0.64,0.6,0.8,1],[-0.24,-0.01,0,0.6,0.56,1,1.2],[-0.53,0.06,1,0.18,0.44,1.2,1.4],[0.03,-0.01,1,0.38,0.37,1.2,1.4],[-0.48,0.07,1,0.22,0.44,1.4,1.6],[0.04,0,1,0.31,0.37,1.4,1.6],[-0.51,-0.26,0,0.18,0.12,1.6,1.8],[-0.52,0.34,0,0.17,0.08,1.6,1.8],[0.04,0.02,0,0.39,0.4,1.6,1.8],[-0.11,0.02,0,0.56,0.4,1.8,2]],"E07|2.5|1.2|1.4":[[0.77,-0.02,179,0.2,0.56,0,0.2],[0.55,0.47,179,0.07,0.08,0,0.2],[0.52,-0.45,179,0.06,0.12,0,0.2],[-0.68,0.01,179,0.28,0.56,0,0.2],[0.13,0,1,1.16,0.56,0.2,0.8],[-0.91,-0.46,0,0.13,0.05,0.8,1],[-0.89,0.42,0,0.15,0.05,0.8,1],[-0.31,0.02,0,0.44,0.36,0.8,1],[0.51,-0.02,0,0.39,0.49,0.8,1],[-0.95,-0.47,1,0.19,0.05,1,1.2],[-0.99,0.45,1,0.16,0.09,1,1.2],[-0.16,-0.01,1,0.67,0.4,1,1.2],[0.68,0.12,1,0.19,0.28,1,1.2],[-0.14,-0.02,176,0.23,0.32,1.2,1.4],[-0.6,-0.23,176,0.22,0.08,1.2,1.4],[-1.04,-0.04,176,0.24,0.49,1.2,1.4]],"E03|2|2|1.3":[[0.01,0.02,91,0.96,0.92,0,0.22],[0,0,0,0.96,0.96,0.22,0.65],[-0.02,0.03,91,0.96,0.8,0.65,0.87],[0.02,0.03,90,0.92,0.49,0.87,1.08],[-0.01,0.06,91,0.96,0.4,1.08,1.3]],"E04|3|0.6|1.1":[[-1.03,0.02,0,0.43,0.29,0,0.18],[0.03,0.02,0,0.65,0.12,0,0.18],[1.09,0.02,0,0.42,0.29,0,0.18],[-1.04,0.04,0,0.43,0.25,0.18,0.37],[0.02,0,0,0.65,0.12,0.18,0.37],[1.08,0.04,0,0.42,0.25,0.18,0.37],[0.04,0.03,0,1.48,0.16,0.37,1.1]],"E08|2.2|1|1.2":[[-0.64,0.03,1,0.39,0.49,0,0.2],[0.36,0.05,1,0.62,0.49,0,0.2],[-0.54,0.04,3,0.54,0.49,0.2,0.6],[0.55,0.02,3,0.54,0.4,0.2,0.6],[0.41,0.05,179,0.62,0.37,0.6,0.8],[-0.63,-0.02,179,0.43,0.44,0.6,0.8],[-0.83,0,1,0.19,0.4,0.8,1],[-0.06,0.33,1,0.61,0.08,0.8,1],[0.68,0.07,1,0.14,0.37,0.8,1],[-0.82,0.03,1,0.19,0.37,1,1.2],[-0.04,0.12,1,0.61,0.2,1,1.2],[0.74,0.06,1,0.18,0.28,1,1.2]],"A04|2.5|1.5|2.6":[[-0.01,0.02,0,1.2,0.72,0,0.6],[0.03,0.01,0,1.24,0.72,0.6,2.4],[-0.05,0.03,0,1.16,0.72,2.4,2.6]],"E05|2.5|0.6|2.2":[[-0.83,0.02,0,0.39,0.29,0,0.2],[-0.01,-0.02,0,0.44,0.09,0,0.2],[0.81,0.02,0,0.39,0.29,0,0.2],[-0.78,0.01,0,0.42,0.25,0.2,0.4],[0.08,0.01,0,0.44,0.09,0.2,0.4],[0.9,0.01,0,0.39,0.25,0.2,0.4],[0.04,0.03,0,1.24,0.16,0.4,0.6],[-1.02,0.06,0,0.19,0.16,0.6,0.8],[0.22,0.02,0,1.06,0.12,0.6,0.8],[0.01,0.04,0,1.2,0.12,0.8,2.2]],"E02|3|2.5|1.4":[[1.29,-0.34,173,0.18,0.73,0,0.2],[0.71,-0.03,173,0.45,1.2,0,0.2],[0.02,-0.02,173,0.24,1.13,0,0.2],[-0.4,0.15,173,0.21,1.08,0,0.2],[-0.86,0.04,173,0.25,1.08,0,0.2],[-1.27,0.14,173,0.18,0.96,0,0.2],[1.23,-0.42,172,0.18,0.76,0.2,0.4],[0.21,-0.03,172,0.89,1.16,0.2,0.4],[-0.87,0.04,172,0.2,1,0.2,0.4],[-1.23,0.17,172,0.18,0.92,0.2,0.4],[1.15,-0.68,154,0.18,0.6,0.4,0.6],[0.09,-0.17,154,1,1,0.4,0.6],[-0.93,0.42,154,0.19,0.92,0.4,0.6],[0.98,-0.32,179,0.19,0.76,0.6,0.8],[0.6,-0.16,179,0.2,0.92,0.6,0.8],[-0.2,-0.1,179,0.6,1.04,0.6,0.8],[-0.94,-0.09,179,0.14,0.72,0.6,0.8],[0.37,-1.02,97,0.19,0.72,0.8,1],[0.17,-0.67,97,0.2,0.88,0.8,1],[0.01,-0.03,97,0.45,0.96,0.8,1],[0.25,0.61,97,0.19,0.41,0.8,1],[-0.73,0.42,97,0.09,0.13,0.8,0.94],[0.27,-1.09,119,0.22,0.4,1,1.2],[0.13,-0.17,119,0.66,0.72,1,1.2],[0.17,-0.48,71,0.19,0.32,1.2,1.31],[0.43,0.02,71,0.38,0.25,1.2,1.4]],"A07|2.5|2.5|3.5":[[0.03,-0.05,0,1.24,1.16,0,0.19],[-0.35,-0.01,0,0.86,1.2,0.19,0.39],[0.89,-0.09,0,0.39,1.12,0.19,0.39],[0.01,0,0,1.2,1.16,0.39,0.58],[-0.79,-0.03,0,0.39,1.08,0.58,0.78],[0.03,0.05,0,0.44,1.16,0.58,0.78],[0.67,-0.03,0,0.21,1.08,0.58,0.78],[1.05,-0.11,0,0.18,1,0.58,0.78],[1.01,-0.23,179,0.19,0.88,0.78,0.97],[0,0.02,179,0.85,1.12,0.78,0.97],[-1.03,-0.2,179,0.18,0.88,0.78,0.97],[-0.03,-0.26,91,0.78,1.04,0.97,1.17],[-0.04,0.86,91,0.34,0.8,0.97,1.17],[0.03,0.07,1,1.16,1.08,1.17,1.36],[0.02,0.11,0,1.2,1.12,1.36,2.33],[-0.7,0.07,0,0.39,1.08,2.33,2.53],[-0.12,-0.05,0,0.2,0.96,2.33,2.53],[0.48,0.07,0,0.41,1.08,2.33,2.53],[1.02,-0.01,0,0.14,1,2.33,2.53],[0.02,-0.28,90,0.74,0.96,2.53,2.72],[-0.02,0.8,90,0.35,0.84,2.53,2.72],[-0.01,-0.28,91,0.74,0.8,2.72,2.92],[0.01,0.8,91,0.35,0.68,2.72,2.92],[-0.02,-0.28,90,0.74,0.72,2.92,3.11],[0.06,0.66,90,0.2,0.49,2.92,3.11],[0.02,1,90,0.15,0.37,2.92,3.08],[-0.01,-0.26,91,0.76,0.6,3.11,3.31],[-0.02,-0.28,90,0.72,0.52,3.31,3.5]],"D01|1.6|1.6|3":[[0.04,0,0,0.8,0.76,0,0.2],[-0.01,0.01,91,0.76,0.76,0.2,0.4],[-0.02,0,92,0.72,0.68,0.4,0.6],[-0.05,-0.13,76,0.58,0.68,0.6,1],[0.09,0.58,76,0.15,0.57,0.6,1],[-0.02,0.02,94,0.6,0.56,1,1.2],[-0.02,0.03,77,0.6,0.56,1.2,1.8],[0.01,0,87,0.56,0.56,1.8,2],[-0.05,0.04,93,0.68,0.64,2,2.2],[-0.04,0.01,85,0.76,0.68,2.2,2.6],[-0.02,0.02,90,0.6,0.56,2.6,2.8],[0,0.02,2,0.49,0.44,2.8,3]],"D02|1.4|1.4|3.5":[[-0.03,0.02,92,0.68,0.68,0,0.19],[0.03,0.03,1,0.68,0.64,0.19,0.39],[-0.01,0.06,92,0.64,0.6,0.39,0.58],[-0.03,0,173,0.6,0.6,0.58,0.78],[-0.05,0.04,171,0.6,0.56,0.78,0.97],[0,0.02,3,0.49,0.49,0.97,1.17],[-0.03,0.04,85,0.49,0.49,1.17,1.56],[-0.02,0.02,93,0.49,0.44,1.56,2.53],[0.03,0.03,0,0.56,0.56,2.53,2.72],[-0.04,0.03,90,0.6,0.6,2.72,3.11],[-0.03,-0.01,177,0.56,0.56,3.11,3.31],[-0.02,0.02,178,0.4,0.37,3.31,3.5]],"D03|2.4|1|2.5":[[0,0.02,0,1.16,0.49,0,0.42],[0.05,0.02,0,1.12,0.44,0.42,2.29],[-0.02,-0.06,179,0.96,0.4,2.29,2.5]],"A08|1.2|1|1.8":[[-0.07,-0.01,2,0.44,0.44,0,0.2],[-0.04,-0.04,5,0.44,0.37,0.2,0.4],[-0.04,-0.04,107,0.19,0.37,0.4,0.6],[-0.18,0.13,103,0.37,0.32,0.6,0.8],[-0.01,-0.04,109,0.22,0.4,0.8,1],[-0.23,0.35,109,0.22,0.32,0.8,1],[-0.11,0.14,12,0.39,0.37,1,1.2],[0.45,-0.03,12,0.15,0.08,1,1.2],[-0.03,0.09,3,0.34,0.32,1.2,1.4],[0.46,-0.08,3,0.15,0.12,1.2,1.4],[0.09,-0.07,179,0.44,0.2,1.4,1.6],[0.14,-0.04,4,0.16,0.08,1.6,1.8]],"B03|3|1|1.2":[[-1.04,-0.1,2,0.39,0.37,0,0.2],[-0.49,0.04,2,0.18,0.25,0,0.2],[0.55,0.08,2,0.15,0.25,0,0.2],[0.89,0.01,2,0.2,0.4,0,0.2],[1.28,-0.1,2,0.18,0.29,0,0.2],[-1.25,-0.13,1,0.19,0.32,0.2,0.4],[-0.87,-0.01,1,0.2,0.44,0.2,0.4],[-0.43,0.16,1,0.25,0.37,0.2,0.4],[0,0.33,1,0.2,0.2,0.2,0.4],[0.45,0.14,1,0.25,0.32,0.2,0.4],[0.89,-0.01,1,0.2,0.4,0.2,0.4],[1.27,-0.13,1,0.18,0.29,0.2,0.4],[-1.24,-0.14,0,0.18,0.32,0.4,0.6],[-0.86,-0.02,0,0.21,0.44,0.4,0.6],[-0.42,0.1,0,0.25,0.4,0.4,0.6],[0.46,0.1,0,0.25,0.4,0.4,0.6],[0.9,-0.06,0,0.2,0.4,0.4,0.6],[-1.28,-0.14,0,0.18,0.32,0.6,0.8],[-0.86,-0.02,0,0.25,0.44,0.6,0.8],[-0.42,0.14,0,0.21,0.37,0.6,0.8],[0.02,0.22,0,0.24,0.28,0.6,0.8],[0.46,0.14,0,0.21,0.37,0.6,0.8],[0.9,-0.06,0,0.25,0.4,0.6,0.8],[1.32,-0.14,0,0.18,0.25,0.6,0.8],[-1.23,-0.04,4,0.19,0.2,0.8,1],[-0.86,0.11,4,0.2,0.25,0.8,1],[-0.07,0.28,4,0.6,0.2,0.8,1],[0.74,0.14,4,0.2,0.25,0.8,1],[1.09,0.04,4,0.15,0.12,0.8,1],[0.99,0.06,179,0.19,0.16,1,1.1],[0.61,0.23,179,0.2,0.16,1,1.19],[-0.03,0.32,179,0.44,0.08,1,1.2],[-0.67,0.25,179,0.21,0.16,1,1.2],[-1.05,0.1,179,0.18,0.16,1,1.17]],"B04|0.9|0.9|1.4":[[0.01,0.02,2,0.32,0.32,0,0.2],[0,0.02,90,0.32,0.32,0.2,0.4],[0.05,0,91,0.37,0.29,0.4,0.6],[0.05,0.03,90,0.44,0.37,0.6,0.8],[0.03,0.04,89,0.44,0.37,0.8,1],[-0.32,0.02,91,0.29,0.13,1,1.2],[-0.37,0.02,93,0.25,0.12,1.2,1.4]],"D06|2.5|1.5|1.8":[[-0.79,0.02,2,0.39,0.72,0,0.2],[-0.01,0.05,2,0.4,0.57,0,0.2],[0.77,0.04,2,0.38,0.68,0,0.2],[-0.79,0.03,2,0.39,0.72,0.2,0.4],[0.38,0.03,2,0.78,0.68,0.2,0.4],[-0.8,0.01,3,0.39,0.64,0.4,0.6],[-0.18,0,3,0.24,0.52,0.4,0.6],[0.46,0.08,3,0.41,0.64,0.4,0.6],[1.04,0.07,3,0.18,0.45,0.4,0.6],[-0.17,0.03,2,1.02,0.6,0.6,0.8],[1.03,0.03,2,0.18,0.49,0.6,0.8],[-0.78,0.03,1,0.42,0.68,0.8,1.4],[-0.16,0,1,0.2,0.57,0.8,1.4],[0.28,0.05,1,0.25,0.68,0.8,1.4],[0.9,0.02,1,0.39,0.57,0.8,1.4],[-0.8,0.01,1,0.39,0.6,1.4,1.6],[-0.22,-0.02,1,0.2,0.49,1.4,1.6],[0.38,0.03,1,0.41,0.6,1.4,1.6],[0.96,0.04,1,0.18,0.13,1.4,1.6],[0.38,-0.03,179,0.19,0.49,1.6,1.8],[-0.04,0.05,179,0.24,0.32,1.6,1.79],[-0.52,-0.1,179,0.25,0.4,1.6,1.8],[-0.94,-0.01,179,0.18,0.49,1.6,1.8]],"D07|2|1|1.6":[[0.04,-0.02,0,1,0.44,0,0.2],[0.02,0.04,0,0.96,0.49,0.2,0.6],[0.01,-0.04,1,0.92,0.4,0.6,0.8],[0.02,-0.16,1,0.92,0.29,0.8,1],[0.02,-0.2,1,0.92,0.25,1,1.2],[0.03,-0.2,1,0.92,0.25,1.2,1.4],[0.06,-0.15,1,0.64,0.08,1.4,1.6]],"D08|2|2|3":[[0.14,-0.15,92,0.8,0.8,0,0.4],[0.14,-0.23,179,0.72,0.72,0.4,0.6],[0.15,-0.2,89,0.64,0.6,0.6,0.8],[0.17,-0.2,126,0.44,0.44,0.8,1],[0.13,-0.17,18,0.4,0.25,1,1.2],[0.16,-0.37,107,0.32,0.44,1.2,1.4],[-0.26,0.44,107,0.14,0.28,1.2,1.4],[0.19,-0.45,118,0.34,0.49,1.4,1.6],[-0.15,0.36,118,0.54,0.56,1.4,1.6],[0.25,-0.53,113,0.22,0.49,1.6,1.8],[-0.17,0.25,113,0.66,0.8,1.6,1.8],[0.32,0.04,161,0.43,0.8,1.8,2],[-0.6,-0.07,161,0.43,0.4,1.8,2],[-0.69,-0.33,27,0.19,0.49,2,2.2],[-0.21,-0.44,27,0.21,0.32,2,2.2],[0.09,-0.16,27,0.2,0.44,2,2.2],[0.51,-0.08,27,0.21,0.32,2,2.2],[0.7,0.38,27,0.18,0.49,2,2.2],[-0.61,-0.46,33,0.19,0.45,2.2,2.4],[-0.11,-0.52,33,0.21,0.29,2.2,2.4],[0.06,-0.03,33,0.21,0.6,2.2,2.4],[0.58,-0.12,33,0.21,0.25,2.2,2.4],[0.79,0.26,33,0.18,0.37,2.2,2.4],[0.7,-0.08,174,0.18,0.52,2.4,2.6],[0.24,-0.48,174,0.25,0.33,2.4,2.6],[-0.16,0.29,174,0.21,0.25,2.4,2.6],[-0.43,-0.57,174,0.43,0.17,2.4,2.6],[0.58,-0.28,162,0.22,0.52,2.6,2.8],[-0.02,-0.63,162,0.24,0.25,2.6,2.8],[-0.17,0.34,162,0.17,0.16,2.6,2.74],[-0.46,-0.61,162,0.19,0.13,2.6,2.8],[-0.12,-0.66,25,0.22,0.16,2.8,2.96],[0.33,-0.54,25,0.24,0.08,2.8,3],[0.68,-0.29,25,0.19,0.16,2.8,2.96]],"A01|5|5|4.7":[[0.54,-2.23,109,0.18,0.92,0,0.15],[0.41,-1.88,109,0.21,1.64,0,0.15],[0.54,-1.41,109,0.2,2.09,0,0.15],[0.41,-1.03,109,0.21,2.16,0,0.15],[0.21,-0.68,109,0.2,2.16,0,0.15],[0.03,-0.1,109,0.41,2.23,0,0.15],[-0.31,0.62,109,0.4,2.32,0,0.15],[-0.33,1.25,109,0.2,2.11,0,0.15],[-0.3,1.68,109,0.21,1.96,0,0.15],[-0.29,2.11,109,0.2,1.64,0,0.15],[-0.86,2.3,109,0.17,0.84,0,0.15],[0.49,-2.25,108,0.18,0.92,0.15,0.45],[0.38,-1.89,108,0.21,1.64,0.15,0.45],[0.44,-1.45,108,0.2,2.16,0.15,0.45],[0.36,-1.06,108,0.21,2.21,0.15,0.45],[0.2,-0.69,108,0.2,2.16,0.15,0.45],[0.01,-0.12,108,0.41,2.25,0.15,0.45],[-0.31,0.62,108,0.4,2.32,0.15,0.45],[-0.27,1.26,108,0.2,2.08,0.15,0.45],[-0.28,1.68,108,0.21,1.96,0.15,0.45],[-0.29,2.1,108,0.2,1.68,0.15,0.45],[-0.82,2.32,108,0.19,0.92,0.15,0.45],[0.38,-2.26,108,0.18,0.49,0.45,0.76],[0.34,-1.88,108,0.21,1.52,0.45,0.76],[0.45,-1.42,108,0.2,2.08,0.45,0.76],[0.36,-1.03,108,0.21,2.12,0.45,0.76],[0.16,-0.67,108,0.2,2.04,0.45,0.76],[0.07,-0.28,108,0.2,2.08,0.45,0.76],[-0.09,0.09,108,0.21,2.12,0.45,0.76],[-0.29,0.44,108,0.2,2.28,0.45,0.76],[-0.41,0.82,108,0.2,2.21,0.45,0.76],[-0.23,1.3,108,0.2,1.96,0.45,0.76],[-0.24,1.73,108,0.22,1.84,0.45,0.76],[1.14,2.4,108,0.05,0.16,0.45,0.63],[-0.63,2.02,108,0.19,1.24,0.45,0.76],[-1.08,2.23,108,0.15,0.57,0.45,0.76],[0.48,-1.97,107,0.18,0.92,0.76,0.91],[0.29,-1.63,107,0.21,1.53,0.76,0.91],[0.37,-1.14,107,0.25,1.88,0.76,0.91],[0.14,-0.55,107,0.41,1.96,0.76,0.91],[-0.16,0.03,107,0.24,1.99,0.76,0.91],[-0.29,0.45,107,0.2,1.99,0.76,0.91],[-0.4,0.84,107,0.2,1.94,0.76,0.91],[-0.26,1.34,107,0.25,1.79,0.76,0.91],[-0.29,1.79,107,0.21,1.6,0.76,0.91],[-0.65,2.05,107,0.16,0.85,0.76,0.91],[0.45,-1.82,106,0.16,0.33,0.91,1.06],[0.16,-1.53,106,0.21,1.38,0.91,1.06],[0.23,-1.1,106,0.2,1.64,0.91,1.06],[0.26,-0.67,106,0.21,1.66,0.91,1.06],[0.14,-0.29,106,0.2,1.71,0.91,1.06],[-0.23,0.23,106,0.41,1.86,0.91,1.06],[-0.36,0.81,106,0.2,1.78,0.91,1.06],[-0.16,1.29,106,0.2,1.47,0.91,1.06],[-0.19,1.69,106,0.2,1.32,0.91,1.06],[-0.84,1.87,106,0.15,0.55,0.91,1.06],[-0.21,-1.58,85,0.18,1.04,1.06,1.36],[-0.06,-1.21,85,0.21,1.4,1.06,1.36],[-0.14,-0.76,85,0.25,1.6,1.06,1.36],[0.02,-0.33,85,0.2,1.8,1.06,1.36],[0.09,0.06,85,0.21,1.76,1.06,1.36],[0.17,0.5,85,0.25,1.72,1.06,1.36],[0.13,0.94,85,0.2,1.64,1.06,1.36],[0.09,1.35,85,0.2,1.24,1.06,1.36],[0.24,1.72,85,0.19,0.96,1.06,1.36],[-1.37,-0.87,32,0.18,1.07,1.36,1.52],[-1.02,-0.71,32,0.21,1.36,1.36,1.52],[-0.22,-0.11,32,0.8,1.9,1.36,1.52],[0.61,0.45,32,0.21,1.86,1.36,1.52],[1,0.59,32,0.2,1.59,1.36,1.52],[1.39,0.72,32,0.2,1.35,1.36,1.52],[1.63,1.05,32,0.18,1.14,1.36,1.52],[-0.24,-1.97,82,0.18,1.13,1.52,2.27],[-0.19,-1.59,82,0.21,1.52,1.52,2.27],[-0.13,-1.2,82,0.2,1.76,1.52,2.27],[-0.11,-0.8,82,0.21,1.96,1.52,2.27],[-0.06,-0.4,82,0.2,2.04,1.52,2.27],[0.1,0.43,82,0.65,2.08,1.52,2.27],[0.14,1.27,82,0.2,2,1.52,2.27],[0.27,1.65,82,0.2,1.6,1.52,2.27],[0.28,2.04,82,0.19,1.16,1.52,2.27],[-0.1,-1.8,87,0.18,1.16,2.27,2.43],[-0.05,-1.42,87,0.21,1.51,2.27,2.43],[-0.04,-1.02,87,0.2,1.68,2.27,2.43],[0.04,-0.59,87,0.25,1.91,2.27,2.43],[0.15,0.29,87,0.64,1.99,2.27,2.43],[0.07,1.14,87,0.2,1.86,2.27,2.43],[-0.04,1.54,87,0.21,1.6,2.27,2.43],[0.13,1.9,87,0.17,1.09,2.27,2.43],[-0.22,-1.71,87,0.18,0.93,2.43,2.58],[0.01,-1.35,87,0.21,1.29,2.43,2.58],[-0.02,-0.94,87,0.2,1.52,2.43,2.58],[-0.02,-0.54,87,0.21,1.76,2.43,2.58],[0.1,0.25,87,0.61,1.84,2.43,2.58],[0.09,1.05,87,0.2,1.8,2.43,2.58],[0.06,1.46,87,0.2,1.22,2.43,2.58],[0.17,1.8,87,0.15,0.96,2.43,2.58],[0.64,-1.49,112,0.18,0.96,2.58,3.18],[0.49,-1.14,112,0.21,1.6,2.58,3.18],[0.4,-0.7,112,0.25,1.68,2.58,3.18],[0.13,-0.34,112,0.2,1.72,2.58,3.18],[0,0.08,112,0.25,1.76,2.58,3.18],[-0.2,0.48,112,0.2,1.72,2.58,3.18],[-0.22,0.94,112,0.25,1.64,2.58,3.18],[-0.27,1.4,112,0.2,1.52,2.58,3.18],[-0.75,1.61,112,0.18,0.92,2.58,3.18],[0.67,-1.61,115,0.18,1.08,3.18,3.34],[0.61,-1.22,115,0.21,1.73,3.18,3.34],[0.45,-0.85,115,0.2,1.81,3.18,3.34],[0.25,-0.5,115,0.21,1.8,3.18,3.34],[0.11,-0.13,115,0.2,1.85,3.18,3.34],[-0.14,0.42,115,0.41,1.84,3.18,3.34],[-0.28,1.02,115,0.2,1.72,3.18,3.34],[-0.39,1.41,115,0.2,1.58,3.18,3.34],[-0.71,1.67,115,0.18,1.11,3.18,3.34],[0.51,-1.82,107,0.18,1.17,3.34,3.94],[0.36,-1.47,107,0.21,1.6,3.34,3.94],[0.43,-1.03,107,0.2,1.88,3.34,3.94],[0.06,-0.09,107,0.81,1.96,3.34,3.94],[-0.15,0.89,107,0.2,1.88,3.34,3.94],[-0.27,1.27,107,0.2,1.73,3.34,3.94],[-0.27,1.69,107,0.2,1.6,3.34,3.94],[-0.45,1.99,107,0.15,1.04,3.34,3.94],[0.5,-1.7,108,0.18,1.08,3.94,4.09],[0.32,-1.36,108,0.2,1.56,3.94,4.09],[0.4,-0.92,108,0.2,1.79,3.94,4.09],[0.11,-0.13,108,0.64,1.86,3.94,4.09],[-0.17,0.67,108,0.2,1.78,3.94,4.09],[-0.22,1.07,108,0.21,1.64,3.94,4.09],[-0.25,1.48,108,0.2,1.51,3.94,4.09],[-0.58,1.75,108,0.16,1.12,3.94,4.09],[0.6,-1.48,113,0.18,1.06,4.09,4.25],[0.46,-1.12,113,0.21,1.63,4.09,4.25],[0.38,-0.72,113,0.2,1.71,4.09,4.25],[0.19,-0.37,113,0.21,1.67,4.09,4.25],[0.02,0.04,113,0.24,1.69,4.09,4.25],[-0.13,0.45,113,0.2,1.64,4.09,4.25],[-0.24,0.84,113,0.2,1.59,4.09,4.25],[-0.3,1.25,113,0.21,1.48,4.09,4.25],[-0.56,1.54,113,0.18,1.01,4.09,4.25],[0.58,-1.34,114,0.19,0.96,4.25,4.4],[0.47,-0.97,114,0.2,1.55,4.25,4.4],[0.33,-0.55,114,0.25,1.59,4.25,4.4],[0.12,-0.17,114,0.2,1.55,4.25,4.4],[-0.03,0.21,114,0.21,1.57,4.25,4.4],[-0.17,0.63,114,0.25,1.53,4.25,4.4],[-0.24,1.08,114,0.2,1.44,4.25,4.4],[-0.5,1.37,114,0.18,1,4.25,4.4],[0.78,-1.12,126,0.19,0.9,4.4,4.49],[0.71,-0.7,126,0.2,1.1,4.4,4.55],[0.12,-0.14,126,0.6,1.48,4.4,4.55],[-0.31,0.54,126,0.2,1.44,4.4,4.55],[-0.6,0.82,126,0.21,0.67,4.4,4.55],[-0.74,1.12,126,0.13,0.73,4.4,4.48],[-0.03,-0.73,82,0.19,0.68,4.55,4.7],[-0.03,-0.14,82,0.4,0.84,4.55,4.7],[0.1,0.44,82,0.21,0.8,4.55,4.7],[0.12,0.78,82,0.14,0.62,4.55,4.69]],"A02|1.5|0.8|1.1":[[0.01,0,1,0.72,0.32,0,0.22],[0.02,0.04,1,0.72,0.37,0.22,0.66],[0.05,-0.03,3,0.68,0.32,0.66,0.88],[0.04,-0.11,2,0.68,0.25,0.88,1.1]],"A03|1.6|1.6|4.7":[[0.04,0.01,0,0.8,0.76,0,0.2],[0,-0.01,91,0.76,0.76,0.2,0.39],[-0.02,0,91,0.72,0.72,0.39,0.59],[0.01,-0.01,92,0.64,0.64,0.59,0.78],[0.01,0.04,91,0.6,0.56,0.78,0.98],[0.02,-0.16,112,0.39,0.52,0.98,1.18],[-0.1,0.36,112,0.15,0.44,0.98,1.18],[0.01,0.02,120,0.44,0.44,1.18,1.57],[0.04,0.03,142,0.44,0.4,1.57,1.96],[0.04,0.04,134,0.44,0.4,1.96,3.92],[0.04,0.01,159,0.49,0.49,3.92,4.11],[0.01,0.03,154,0.56,0.52,4.11,4.5],[0.05,0.04,142,0.52,0.49,4.5,4.7]],"D05|4|0.6|4.7":[[-1.22,0.02,0,0.74,0.29,0,0.59],[0.74,0.02,0,1.22,0.29,0,0.59],[-1.24,0.02,0,0.6,0.25,0.59,0.88],[0.92,0.02,0,1,0.25,0.59,0.88],[-1.38,0.04,0,0.46,0.25,0.88,1.18],[-0.82,0,0,0.1,0.12,0.88,1.18],[0.92,0.04,0,1,0.25,0.88,1.18],[-1.42,0.06,0,0.46,0.29,1.18,1.47],[0.46,-0.02,0,0.58,0.12,1.18,1.47],[1.5,0.02,0,0.46,0.25,1.18,1.47],[-1.46,0.04,0,0.4,0.25,1.47,1.76],[0.9,0,0,1,0.2,1.47,1.76],[-1.53,0.04,0,0.37,0.2,1.76,2.64],[0.91,0,0,1.04,0.16,1.76,2.64],[-1.47,0.04,0,0.4,0.2,2.64,2.94],[0.89,0,0,1,0.16,2.64,2.94],[-1.35,0.04,0,0.49,0.25,2.94,3.23],[0.35,0.04,0,0.51,0.09,2.94,3.23],[1.35,0.04,0,0.5,0.25,2.94,3.23],[-1.33,0.02,0,0.5,0.25,3.23,3.53],[-0.73,-0.02,0,0.1,0.12,3.23,3.53],[0.35,-0.02,0,0.51,0.12,3.23,3.53],[1.35,0.02,0,0.5,0.25,3.23,3.53],[0,0.03,0,1.72,0.2,3.53,3.82],[0,0.04,0,1.6,0.25,3.82,4.11],[-0.03,0.04,0,1.28,0.25,4.11,4.41],[-0.01,0.01,0,1,0.2,4.41,4.7]],"B01|5|5|4":[[-1.17,-2.08,27,0.15,0.34,0,0.15],[-0.86,-1.93,27,0.2,0.64,0,0.15],[-0.27,-1.77,27,0.41,0.77,0,0.15],[0.6,-1.28,27,0.61,0.73,0,0.15],[1.33,-0.96,27,0.2,0.76,0,0.15],[1.69,-0.77,27,0.2,0.68,0,0.15],[2.02,-0.55,27,0.2,0.56,0,0.15],[2.23,-0.26,27,0.12,0.33,0,0.15],[-1.77,-1.49,29,0.18,0.96,0.15,0.3],[-1.39,-1.4,29,0.21,1.33,0.15,0.3],[-0.99,-1.28,29,0.2,1.48,0.15,0.3],[-0.64,-1.1,29,0.21,1.56,0.15,0.3],[-0.34,-0.81,29,0.2,1.5,0.15,0.3],[0.2,-0.54,29,0.41,1.55,0.15,0.3],[0.92,-0.2,29,0.4,1.59,0.15,0.3],[1.43,0.11,29,0.2,1.44,0.15,0.3],[1.75,0.37,29,0.21,1.29,0.15,0.3],[2.03,0.68,29,0.2,1.1,0.15,0.3],[2.29,0.89,29,0.13,0.67,0.16,0.3],[-1.92,-1.22,30,0.18,1.2,0.3,0.59],[-1.55,-1.1,30,0.21,1.69,0.3,0.59],[-1.22,-0.87,30,0.2,1.96,0.3,0.59],[-0.91,-0.6,30,0.21,2.12,0.3,0.59],[-0.63,-0.3,30,0.2,2.08,0.3,0.59],[-0.28,-0.1,30,0.2,2.16,0.3,0.59],[0.08,0.07,30,0.21,2.12,0.3,0.59],[0.45,0.24,30,0.2,2.16,0.3,0.59],[0.82,0.4,30,0.2,2.12,0.3,0.59],[1.1,0.7,30,0.2,2.08,0.3,0.59],[1.43,0.94,30,0.21,1.88,0.3,0.59],[1.76,1.17,30,0.2,1.6,0.3,0.59],[2.07,1.4,30,0.19,1.08,0.3,0.59],[-1.82,-1.09,26,0.18,1.08,0.59,0.74],[-1.53,-0.83,26,0.21,1.64,0.59,0.74],[-1.21,-0.57,26,0.2,1.91,0.59,0.74],[-0.87,-0.36,26,0.21,2.04,0.59,0.74],[-0.53,-0.13,26,0.2,2.06,0.59,0.74],[0.09,0.05,26,0.44,1.99,0.59,0.74],[0.66,0.34,26,0.21,2,0.59,0.74],[0.97,0.63,26,0.2,2.04,0.59,0.74],[1.33,0.8,26,0.2,1.88,0.59,0.74],[1.65,1.05,26,0.21,1.56,0.59,0.74],[1.97,1.26,26,0.18,1.08,0.59,0.74],[-1.82,-0.91,27,0.18,0.86,0.74,0.89],[-1.46,-0.78,27,0.21,1.48,0.74,0.89],[-1.11,-0.59,27,0.2,1.87,0.74,0.89],[-0.81,-0.3,27,0.21,2.02,0.74,0.89],[-0.47,-0.08,27,0.2,1.98,0.74,0.89],[0.12,0.09,27,0.41,1.87,0.74,0.89],[0.66,0.34,27,0.2,1.92,0.74,0.89],[0.96,0.63,27,0.2,1.95,0.74,0.89],[1.3,0.86,27,0.2,1.7,0.74,0.89],[1.64,1.08,27,0.21,1.32,0.74,0.89],[1.91,1.27,27,0.13,0.91,0.74,0.89],[-1.8,-0.72,23,0.18,0.99,0.89,1.04],[-1.42,-0.66,23,0.21,1.56,0.89,1.04],[-1.04,-0.52,23,0.2,1.79,0.89,1.04],[-0.66,-0.29,23,0.25,1.93,0.89,1.04],[-0.1,0.03,23,0.41,1.76,0.89,1.04],[0.46,0.25,23,0.2,1.83,0.89,1.04],[0.86,0.42,23,0.25,1.89,0.89,1.04],[1.23,0.68,23,0.21,1.68,0.89,1.04],[1.55,0.94,23,0.2,1.4,0.89,1.04],[1.93,0.98,23,0.17,0.8,0.89,1.04],[-0.74,-1.65,71,0.18,0.91,1.04,1.19],[-0.79,-1.23,71,0.21,1.2,1.04,1.19],[-0.56,-0.89,71,0.2,1.53,1.04,1.19],[0.07,0.04,71,0.88,1.84,1.04,1.19],[0.47,1.04,71,0.2,1.6,1.04,1.19],[0.7,1.38,71,0.21,1.36,1.04,1.19],[0.93,1.7,71,0.18,1,1.04,1.19],[-0.94,-1.27,71,0.18,0.86,1.19,1.33],[-0.55,-1.01,71,0.21,1.3,1.19,1.33],[-0.36,-0.61,71,0.25,1.48,1.19,1.33],[0.04,0.18,71,0.64,1.72,1.19,1.33],[0.35,1.01,71,0.25,1.65,1.19,1.33],[0.58,1.39,71,0.2,1.36,1.19,1.33],[0.81,1.69,71,0.16,0.83,1.19,1.33],[-1.01,-1.07,65,0.18,0.86,1.33,1.48],[-0.64,-0.6,65,0.41,1.03,1.33,1.48],[-0.12,0.03,65,0.41,1.45,1.33,1.48],[0.15,0.58,65,0.2,1.46,1.33,1.48],[0.5,1.08,65,0.41,1.4,1.33,1.48],[0.92,1.41,65,0.08,0.93,1.33,1.48],[1.8,0.66,179,0.18,0.52,1.48,1.63],[1.42,0.57,179,0.21,0.63,1.48,1.63],[1.02,0.6,179,0.2,0.6,1.48,1.63],[0.62,0.77,179,0.21,0.44,1.48,1.63],[0.22,0.73,179,0.2,0.57,1.48,1.55],[-0.19,0.3,179,0.2,0.29,1.48,1.56],[-0.56,1.72,179,0.21,0.15,1.48,1.63],[-0.59,-0.2,179,0.21,1.02,1.48,1.63],[-0.82,1.66,179,0.06,0.09,1.48,1.63],[-0.99,-0.18,179,0.2,1,1.48,1.63],[-1.4,-0.56,179,0.2,0.6,1.48,1.63],[-1.72,-0.71,179,0.13,0.41,1.48,1.63],[-1.79,-0.82,5,0.12,0.4,1.63,1.78],[-2.01,1.25,5,0.17,0.34,1.63,1.78],[-1.49,-0.6,5,0.21,0.6,1.63,1.78],[-1.66,1.36,5,0.21,0.4,1.63,1.78],[-1.09,-0.52,5,0.2,0.63,1.63,1.78],[-1.4,1.49,5,0.07,0.2,1.69,1.78],[-0.71,-0.53,5,0.19,0.6,1.63,1.78],[-0.81,1.68,5,0.06,0.07,1.63,1.78],[-0.24,0.01,5,0.11,0.35,1.65,1.78],[-0.43,1.77,5,0.11,0.15,1.63,1.78],[0.06,0.05,5,0.2,0.39,1.64,1.78],[0.32,0.08,5,0.06,0.27,1.68,1.78],[0.86,0.57,5,0.17,0.61,1.63,1.78],[1.42,0.6,5,0.4,0.63,1.63,1.78],[1.96,0.83,5,0.16,0.43,1.63,1.78],[-1.85,-0.83,9,0.18,0.43,1.78,1.93],[-2.17,1.2,9,0.18,0.55,1.78,1.93],[-1.48,-0.72,9,0.21,0.49,1.78,1.93],[-1.81,1.36,9,0.21,0.62,1.78,1.93],[-1.1,-0.55,9,0.2,0.59,1.78,1.93],[-1.43,1.48,9,0.2,0.63,1.78,1.93],[-0.68,-0.43,9,0.25,0.64,1.78,1.93],[-1.01,1.67,9,0.25,0.35,1.78,1.93],[-0.3,0,9,0.21,0.68,1.78,1.93],[-0.57,1.71,9,0.21,0.1,1.78,1.93],[0.09,0.07,9,0.2,0.7,1.78,1.93],[0.46,0.1,9,0.17,0.59,1.78,1.93],[1.12,0.57,9,0.39,0.55,1.78,1.93],[1.83,0.84,9,0.36,0.47,1.78,1.93],[-1.9,-0.88,14,0.15,0.4,1.93,2.07],[-2.32,1.05,14,0.08,0.51,1.93,2.07],[-1.58,-0.77,14,0.2,0.44,1.93,2.07],[-2.08,1.24,14,0.2,0.71,1.93,2.07],[-1.02,-0.52,14,0.41,0.49,1.93,2.07],[-1.71,1.41,14,0.21,0.78,1.93,2.07],[-1.34,1.56,14,0.2,0.71,1.93,2.07],[-0.51,-0.11,14,0.2,0.72,1.93,2.07],[-0.97,1.75,14,0.2,0.4,1.93,2.07],[-0.13,0.01,14,0.2,0.8,1.93,2.07],[-0.57,1.79,14,0.2,0.11,1.93,2.07],[0.26,0.1,14,0.21,0.78,1.93,2.07],[0.64,0.18,14,0.19,0.66,1.93,2.07],[1.16,0.62,14,0.4,0.47,1.93,2.07],[1.87,0.85,14,0.34,0.44,1.93,2.07],[-1.72,-0.81,12,0.39,0.44,2.07,2.22],[-2.29,1.12,12,0.14,0.66,2.07,2.22],[-1.97,1.25,12,0.21,0.79,2.07,2.22],[-1.23,-0.66,12,0.13,0.4,2.07,2.22],[-1.59,1.41,12,0.2,0.86,2.07,2.22],[-0.75,-0.16,12,0.11,0.55,2.07,2.22],[-1.22,1.59,12,0.21,0.68,2.07,2.22],[-0.46,-0.08,12,0.2,0.85,2.07,2.22],[-0.84,1.71,12,0.2,0.32,2.07,2.22],[-0.07,0.01,12,0.2,0.9,2.07,2.22],[-0.53,1.86,12,0.14,0.16,2.07,2.22],[0.32,0.09,12,0.21,0.87,2.07,2.22],[0.7,0.2,12,0.2,0.76,2.07,2.22],[1.06,0.48,12,0.2,0.32,2.07,2.22],[1.41,0.72,12,0.2,0.4,2.07,2.22],[1.93,0.87,12,0.34,0.45,2.07,2.22],[-1.75,-0.83,10,0.39,0.44,2.22,2.37],[-2.3,1.11,10,0.18,0.69,2.22,2.37],[-1.95,1.29,10,0.21,0.88,2.22,2.37],[-1.29,-0.67,10,0.11,0.36,2.22,2.37],[-1.56,1.41,10,0.2,0.91,2.22,2.37],[-0.8,-0.13,10,0.13,0.64,2.22,2.37],[-1.18,1.58,10,0.21,0.72,2.22,2.37],[-0.49,-0.06,10,0.2,0.93,2.22,2.37],[-0.81,1.74,10,0.2,0.33,2.22,2.37],[-0.1,0.02,10,0.2,0.98,2.22,2.37],[-0.5,1.93,10,0.14,0.22,2.22,2.37],[0.3,0.07,10,0.21,0.96,2.22,2.37],[0.69,0.18,10,0.2,0.84,2.22,2.37],[0.93,0.22,10,0.05,0.36,2.22,2.37],[1.45,0.74,10,0.16,0.39,2.22,2.37],[1.92,0.88,10,0.34,0.44,2.22,2.37],[-1.8,-0.84,8,0.39,0.44,2.37,2.81],[-2.27,1.11,8,0.18,0.77,2.37,2.81],[-1.92,1.28,8,0.21,0.96,2.37,2.81],[-1.26,-0.77,8,0.17,0.37,2.37,2.81],[-1.56,1.45,8,0.18,0.92,2.37,2.81],[-1.05,0.67,8,0.26,1.6,2.37,2.81],[-0.52,-0.06,8,0.2,1.04,2.37,2.81],[-0.77,1.8,8,0.19,0.44,2.37,2.81],[0.07,0.06,8,0.41,1.08,2.37,2.81],[-0.46,2.01,8,0.14,0.28,2.37,2.81],[0.67,0.15,8,0.2,1,2.37,2.81],[1.04,0.2,8,0.18,0.6,2.37,2.81],[1.37,0.73,8,0.22,0.37,2.37,2.81],[1.78,0.83,8,0.21,0.49,2.37,2.81],[2.15,0.92,8,0.18,0.45,2.37,2.81],[-1.78,-0.83,7,0.33,0.4,2.81,2.96],[-2.24,1.16,7,0.15,0.66,2.81,2.96],[-1.91,1.27,7,0.2,0.78,2.81,2.96],[-1.32,-0.72,7,0.15,0.38,2.81,2.96],[-1.54,1.38,7,0.19,0.81,2.81,2.96],[-1.04,0.63,7,0.23,1.52,2.81,2.96],[-0.54,-0.04,7,0.2,1.04,2.81,2.96],[-0.78,1.95,7,0.19,0.24,2.81,2.96],[-0.15,0.03,7,0.2,1.06,2.81,2.96],[-0.49,2.01,7,0.11,0.22,2.81,2.96],[0.25,0.06,7,0.21,1.04,2.81,2.96],[0.64,0.15,7,0.2,1,2.81,2.96],[0.95,0.15,7,0.11,0.64,2.81,2.96],[1.44,0.71,7,0.14,0.39,2.81,2.96],[1.77,0.85,7,0.21,0.45,2.81,2.96],[2.1,0.89,7,0.14,0.37,2.81,2.96],[-1.9,-0.83,6,0.17,0.39,2.96,3.11],[-2.13,1.21,6,0.18,0.64,2.96,3.11],[-1.55,-0.76,6,0.21,0.43,2.96,3.11],[-1.76,1.31,6,0.21,0.71,2.96,3.11],[-1.18,-0.45,6,0.2,0.59,2.96,3.11],[-1.37,1.45,6,0.21,0.62,2.96,3.11],[-0.83,-0.06,6,0.22,0.88,2.96,3.11],[-1,1.7,6,0.2,0.37,2.96,3.11],[-0.42,-0.02,6,0.2,1.04,2.96,3.11],[-0.62,1.95,6,0.2,0.18,2.96,3.1],[0.02,0.04,6,0.24,1.07,2.96,3.11],[0.46,0.07,6,0.2,1.04,2.96,3.11],[0.98,0.2,6,0.34,0.8,2.96,3.11],[1.29,0.71,6,0.07,0.33,2.96,3.11],[1.52,0.79,6,0.28,0.45,2.96,3.11],[1.96,0.87,6,0.19,0.41,2.96,3.11],[-1.81,-0.79,5,0.18,0.4,3.11,3.26],[-1.79,1.31,5,0.38,0.53,3.11,3.26],[-1.43,-0.73,5,0.21,0.43,3.11,3.26],[-1.07,-0.28,5,0.2,0.68,3.11,3.26],[-1.34,1.49,5,0.09,0.31,3.11,3.26],[-0.69,-0.04,5,0.21,0.95,3.11,3.26],[0.11,0.02,5,0.61,1.04,3.11,3.26],[0.86,0.13,5,0.17,0.76,3.11,3.26],[1.31,0.68,5,0.16,0.39,3.11,3.26],[1.65,0.76,5,0.2,0.45,3.11,3.26],[1.97,0.84,5,0.13,0.4,3.11,3.26],[1.81,0.73,173,0.19,0.44,3.26,3.41],[1.43,0.75,173,0.2,0.47,3.26,3.41],[0.95,0.16,173,0.2,0.88,3.26,3.41],[0.49,-0.03,173,0.25,0.96,3.26,3.41],[0.04,-0.04,173,0.21,1.03,3.26,3.41],[-0.35,0.03,173,0.2,1,3.26,3.41],[-0.8,-0.04,173,0.25,1.03,3.26,3.41],[-1.33,-0.74,173,0.2,0.44,3.26,3.41],[-1.54,1.35,173,0.15,0.25,3.26,3.41],[-1.72,-0.73,173,0.19,0.41,3.26,3.41],[-1.89,1.31,173,0.09,0.23,3.26,3.32],[-1.39,-0.71,41,0.38,0.41,3.41,3.56],[-0.69,-0.63,41,0.2,0.6,3.41,3.56],[-0.43,-0.32,41,0.21,0.82,3.41,3.56],[0.01,0.09,41,0.4,0.92,3.41,3.56],[0.47,0.48,41,0.21,0.76,3.41,3.56],[0.9,0.6,41,0.2,0.57,3.41,3.56],[1.54,0.73,41,0.38,0.4,3.41,3.56],[-1.41,-0.73,13,0.18,0.37,3.56,3.7],[-1.2,-0.72,13,0.05,0.32,3.56,3.67],[-0.67,-0.17,13,0.14,0.63,3.56,3.7],[-0.13,0.02,13,0.45,0.8,3.56,3.7],[0.5,0.14,13,0.2,0.75,3.56,3.7],[0.73,0.21,13,0.05,0.31,3.56,3.7],[1.51,0.69,13,0.26,0.37,3.56,3.7],[0.51,0,178,0.09,0.49,3.7,3.85],[0.23,0.02,178,0.21,0.68,3.7,3.85],[-0.17,0.03,178,0.2,0.7,3.7,3.85],[-0.52,0.05,178,0.15,0.6,3.7,3.85],[-0.18,-0.32,81,0.19,0.33,3.85,4],[-0.09,0.05,81,0.2,0.36,3.85,4],[-0.03,0.37,81,0.13,0.36,3.85,4]],"B05|2|2|1.6":[[-0.02,0.09,30,0.84,0.52,0,0.21],[-0.07,0.09,31,0.8,0.56,0.21,0.42],[-0.04,0.05,31,0.8,0.64,0.42,0.64],[0.01,-0.06,31,0.8,0.52,0.64,0.85]],"B07|3|1.2|1.1":[[-1.04,0.01,1,0.39,0.52,0,0.18],[0.02,-0.05,1,0.68,0.44,0,0.18],[1.08,0.05,1,0.38,0.52,0,0.18],[0.03,-0.01,1,1.44,0.49,0.18,0.55],[0.03,0.01,1,1.48,0.56,0.55,0.92],[-0.79,-0.19,1,0.62,0.37,0.92,1.1],[0.03,-0.38,1,0.2,0.16,0.92,1],[0.85,-0.12,1,0.62,0.4,0.92,1.1]],"F01|5|0.8|4.7":[[-2,0,0,0.46,0.37,0,0.59],[-1.48,0.04,0,0.07,0.16,0,0.59],[1.48,0.04,0,0.11,0.24,0,0.59],[2.04,0,0,0.46,0.37,0,0.59],[1.94,-0.02,179,0.46,0.32,0.59,0.88],[1.42,-0.01,179,0.07,0.16,0.59,0.88],[-1.54,0.04,179,0.05,0.16,0.59,0.88],[-2.02,0.01,179,0.46,0.37,0.59,0.88],[1.95,-0.04,179,0.46,0.25,0.88,2.06],[1.43,0.01,179,0.07,0.12,0.88,2.06],[-2.03,0.03,179,0.44,0.25,0.88,2.06],[1.88,-0.03,179,0.44,0.25,2.06,2.94],[-1.96,0.03,179,0.44,0.25,2.06,2.94],[1.86,-0.03,179,0.52,0.25,2.94,3.23],[-1.98,0.03,179,0.52,0.25,2.94,3.23],[1.78,-0.03,179,0.6,0.25,3.23,3.52],[-1.9,0.03,179,0.6,0.25,3.23,3.52],[-0.07,-0.03,179,2.44,0.29,3.52,4.11],[-0.03,-0.03,179,2.12,0.32,4.11,4.7]],"A05|5|0.6|4.7":[[-1.99,0.02,0,0.46,0.29,0,0.59],[-1.39,-0.02,0,0.15,0.16,0,0.59],[1.91,0.02,0,0.6,0.29,0,0.59],[-1.89,-0.02,1,0.56,0.25,0.59,0.88],[1.95,0.05,1,0.57,0.25,0.59,0.88],[-1.93,0,0,0.52,0.2,0.88,1.18],[1.99,0.04,0,0.52,0.25,0.88,1.18],[-2.01,0.03,0,0.44,0.16,1.18,2.64],[2.03,0.03,0,0.49,0.16,1.18,2.64],[-1.94,0.03,0,0.52,0.16,2.64,2.94],[1.9,0.03,0,0.52,0.16,2.64,2.94],[-1.86,0.03,0,0.6,0.16,2.94,3.23],[1.82,0.03,0,0.6,0.16,2.94,3.23],[-1.68,0.01,0,0.68,0.16,3.23,3.53],[1.66,0.01,0,0.7,0.16,3.23,3.53],[0.07,0.04,0,2.25,0.25,3.53,3.82],[0.04,0.05,0,2.16,0.29,3.82,4.41],[-0.01,0.04,0,1.84,0.25,4.41,4.7]],"C04|4|3|2.5":[[-1.58,-0.02,0,0.39,1.44,0,0.19],[-0.36,0.02,0,0.84,1.25,0,0.19],[0.68,0.1,0,0.2,1.32,0,0.19],[1.29,0.02,0,0.42,1.48,0,0.19],[1.7,-1.22,0,0.05,0.16,0,0.19],[1.87,0.1,0,0.17,0.61,0,0.19],[-1.58,-0.01,0,0.39,1.44,0.19,0.38],[-0.2,0.07,0,1,1.28,0.19,0.38],[1.21,0.03,0,0.41,1.48,0.19,0.38],[1.66,-1.21,0,0.07,0.25,0.19,0.38],[1.79,-0.01,0,0.17,0.4,0.19,0.38],[-1.57,0.04,0,0.34,1.4,0.38,0.58],[-0.23,-0.04,0,1,1.17,0.38,0.58],[0.97,0.12,0,0.2,1.32,0.38,0.58],[1.38,0.04,0,0.21,1.4,0.38,0.58],[-1.48,0.04,1,0.39,1.32,0.58,0.77],[-0.7,-0.06,1,0.41,1.12,0.58,0.77],[-0.1,-0.17,1,0.2,1,0.58,0.77],[0.3,-0.29,1,0.2,0.88,0.58,0.77],[0.7,-0.04,1,0.21,1.12,0.58,0.77],[1.24,0.05,1,0.34,1.28,0.58,0.77],[-1.5,0.02,0,0.39,1.28,0.77,0.96],[-0.92,-0.54,0,0.2,0.64,0.77,0.96],[-0.12,-0.78,0,0.6,0.4,0.77,0.96],[1.06,-0.06,0,0.59,1.2,0.77,0.96],[-1.48,-0.1,1,0.39,1.2,0.96,1.35],[-0.29,-0.76,1,0.8,0.44,0.96,1.35],[1.08,-0.06,1,0.59,1.2,0.96,1.35],[-1.47,-0.13,2,0.39,1.16,1.35,1.54],[-0.27,-0.69,2,0.8,0.49,1.35,1.54],[0.71,-0.17,2,0.21,0.96,1.35,1.54],[1.24,-0.03,2,0.34,1.16,1.35,1.54],[-1.51,-0.14,2,0.39,1.12,1.54,1.73],[-0.93,-0.28,2,0.2,0.88,1.54,1.73],[-0.12,-0.41,2,0.6,0.8,1.54,1.73],[0.67,-0.27,2,0.21,0.92,1.54,1.73],[1.24,-0.05,2,0.38,1.12,1.54,1.73],[-1.3,-0.19,2,0.58,1.08,1.73,2.12],[0.08,-0.26,2,0.81,0.96,1.73,2.12],[1.26,-0.14,2,0.38,1.04,1.73,2.12],[-1.38,-0.25,0,0.39,0.84,2.12,2.31],[-0.12,-0.53,0,0.88,0.56,2.12,2.31],[1.14,-0.41,0,0.38,0.68,2.12,2.31],[-1.38,-0.54,6,0.25,0.32,2.31,2.39],[0.47,-0.35,6,0.54,0.32,2.31,2.5]],"A04|2.2|1.5|1":[[-0.02,0.02,0,1.04,0.72,0,0.2],[0.02,0.01,0,1.08,0.72,0.2,1]],"A04|2.2|1.4|1.8":[[-0.06,0.03,0,1,0.68,0,0.2],[-0.02,0.03,0,1.04,0.68,0.2,0.4],[0.02,0.02,0,1.08,0.68,0.4,1.8]],"C05|3|1.5|0.6":[[1.25,-0.01,178,0.19,0.37,0,0.2],[0.97,0.24,178,0.1,0.12,0,0.2],[-0.94,0.31,178,0.07,0.12,0,0.2],[-1.19,0.08,178,0.18,0.37,0,0.2],[-1.17,-0.04,0,0.2,0.64,0.2,0.4],[-0.73,0.32,0,0.25,0.12,0.2,0.4],[0.66,0.08,0,0.11,0.6,0.23,0.4],[1.14,0,0,0.38,0.68,0.2,0.4],[0.02,0.01,0,1.48,0.72,0.4,0.6]]};
function vPieces(D,F,B){
  const PC=window.VESPERA_PIECES||[],FI={A:31,B:32,C:33,D:34,E:30,F:35},SOL={'sólido':1,'escalada':1,'base V3':1,'parede':1,'selo':1,'núcleo':1},foot=[],obs=new Set(),byP={},w0=world;
  const MT=p=>/^(E0[367]|A0[1-3678]|D0[1-4]|F)/.test(p)?'metal':/^(B06)/.test(p)?'glass':'crate';
  for(const q of PC){const [id,pc,f,x,y,z,giro,L,P_,A_,ob,col,ap]=q,r=giro*Math.PI/180,c=Math.cos(r),s_=Math.sin(r);(byP[pc]=byP[pc]||[]).push(q);if(ob)obs.add(f+':'+ob);
    const W_=(lx,lz)=>[x+lx*c+lz*s_,z-lx*s_+lz*c],mt=MT(pc);
    const rect=(lx0,lx1,lz0,lz1,y0,y1,nb)=>{const right=Math.abs(s_)<.05||Math.abs(c)<.05;
      if(right){const a=W_(lx0,lz0),b=W_(lx1,lz1);B(a[0],y0,a[1],b[0],y1,b[1],mt);if(nb)boxes[boxes.length-1].nb=1;return}
      const lenX=lx1-lx0,lenZ=lz1-lz0,alongX=lenX>=lenZ,len=Math.max(lenX,lenZ),th=Math.min(lenX,lenZ),n=Math.max(1,Math.ceil(len/Math.max(.35,th))),h=th/2*.95;
      for(let k=0;k<n;k++){const t=(k+.5)/n,p=alongX?W_(lx0+lenX*t,(lz0+lz1)/2):W_((lx0+lx1)/2,lz0+lenZ*t),e=Math.max(h,len/n/2*.95);const hx=alongX?e:h,hz=alongX?h:e;
        const ex=Math.abs(c)*hx+Math.abs(s_)*hz,ez=Math.abs(s_)*hx+Math.abs(c)*hz,m=Math.min(ex,ez);B(p[0]-m,y0,p[1]-m,p[0]+m,y1,p[1]+m,mt);if(nb)boxes[boxes.length-1].nb=1}};
    const c2=(SOL[col]||col==='vão')&&!ap&&VCOL2[pc+'|'+L+'|'+P_+'|'+A_];if(c2)for(const [cx,cz,ad,hl,ht,y0,y1] of c2){const p=W_(cx,cz);boxes.push(obb(p[0],p[1],ad*Math.PI/180-r,hl,ht,y+y0,y+y1,mt))}
    if(SOL[col]){const k=.9,cf=VCOLFIX[pc];if(col==='núcleo'){if(c2);else if(cf)for(const [a,b,c_,d,y0,y1] of cf)rect(a,b,c_,d,y+y0,y+Math.min(y1,A_));else B(x-2.25,y,z-2.25,x+2.25,y+A_,z+2.25,mt);foot.push([f,x-2.5,x+2.5,z-2.5,z+2.5])}
      else{if(c2);else if(cf)for(const [a,b,c_,d,y0,y1] of cf)rect(a,b,c_,d,y+y0,y+Math.min(y1,A_));else rect(-L/2*k,L/2*k,-P_/2*k,P_/2*k,y,y+A_);const ex=Math.abs(c)*L/2+Math.abs(s_)*P_/2,ez=Math.abs(s_)*L/2+Math.abs(c)*P_/2;foot.push([f,x-ex,x+ex,z-ez,z+ez])}}
    else if(col==='vão'&&pc!=='F06'&&!c2){const t=Math.min(.85,L*.17);rect(-L/2,-L/2+t,-P_/2,P_/2,y,y+A_);rect(L/2-t,L/2,-P_/2,P_/2,y,y+A_);rect(-L/2+t,L/2-t,-P_/2,P_/2,y+Math.min(3.3,A_-.35),y+A_)}
    else if(col==='guarda')rect(-L/2,L/2,-Math.max(.06,P_/2),Math.max(.06,P_/2),y,y+A_,1)}
  // desenho: uma InstancedMesh por peça
  const _m=new T.Matrix4(),_r=new T.Matrix4(),_s=new T.Matrix4(),_o=new T.Matrix4();
  for(const pc in byP){if(pc==='C01')continue;const fi=FI[pc[0]],L_=byP[pc];kLoad(fi,()=>{if(world!==w0)return;const src=KPF.nodes[fi+':'+pc];if(!src)return;const bb=src.geometry.boundingBox,sx=bb.max.x-bb.min.x,sy=bb.max.y-bb.min.y,sz=bb.max.z-bb.min.z;
    const im=new T.InstancedMesh(src.geometry,src.material,L_.length);im.frustumCulled=false;_o.makeTranslation(-(bb.min.x+bb.max.x)/2,-bb.min.y,-(bb.min.z+bb.max.z)/2);
    L_.forEach((q,n)=>{const [id,p_,f,x,y,z,giro,L,P_,A_,ob,col,ap]=q;
      if(ap&&ap.length===2){const a=new T.Vector3(...ap[0]),b=new T.Vector3(...ap[1]),dx=b.clone().sub(a),hz=new T.Vector3(-dx.z,0,dx.x).normalize();
        _m.makeBasis(dx.clone().multiplyScalar(1/sx),new T.Vector3(0,A_/sy,0),hz.multiplyScalar(P_/sz));_m.setPosition(a.clone().add(b).multiplyScalar(.5));_m.multiply(_o)}
      else{const r=giro*Math.PI/180;_m.makeTranslation(x,y,z);_r.makeRotationY(pc==='F05'?r+Math.PI/2:r);_m.multiply(_r);
        _s.makeScale(pc==='F05'?P_/sx:L/sx,A_/sy,pc==='F05'?L/sz:P_/sz);_m.multiply(_s).multiply(_o)}
      im.setMatrixAt(n,_m)});
    im.instanceMatrix.needsUpdate=true;world.add(im)})}
  bgDirty();
  return (f,i,x,z)=>obs.has(f+':'+i)||foot.some(q=>q[0]===f&&x>q[1]-.3&&x<q[2]+.3&&z>q[3]-.3&&z<q[4]+.3);
}
// entradas dos dutos na parede: batente de metal com faixas de perigo e luz em cima (só passa agachado)
function vVents(D){const fr=M(0x3a4258,{metalness:.6,roughness:.4}),lt=new T.MeshBasicMaterial({color:0x5af0ff});
  const c=document.createElement('canvas');c.width=64;c.height=64;const g=c.getContext('2d');g.fillStyle='#ffc21a';g.fillRect(0,0,64,64);g.fillStyle='#1a1d26';for(let i=-64;i<128;i+=22){g.beginPath();g.moveTo(i,0);g.lineTo(i+11,0);g.lineTo(i+11-64,64);g.lineTo(i-64,64);g.fill()}
  const tx=new T.CanvasTexture(c);tx.wrapS=tx.wrapT=T.RepeatWrapping;const hz=new T.MeshStandardMaterial({map:tx,roughness:.6});
  for(const [f,x,z,yaw] of D.vents||[]){const y=D.F[f],g_=new T.Group();g_.position.set(x,y,z);g_.rotation.y=yaw;world.add(g_);const W2=2.3,H=1.55,t=.16;
    const add=(m,w,h,d,px,py,pz)=>{const q=new T.Mesh(new T.BoxGeometry(w,h,d),m);q.position.set(px,py,pz);g_.add(q)};
    add(hz,t,H,.3,-W2/2-t/2,H/2,0);add(hz,t,H,.3,W2/2+t/2,H/2,0);add(fr,W2+2*t,t,.34,0,H+t/2,0);add(lt,W2*.8,.05,.05,0,H+t+.03,-.16);add(fr,W2+2*t,.06,.34,0,.03,0)}}
// rombo da Brecha: casco rasgado com o espaço de verdade atrás, lascas dobradas para dentro e escudo vermelho transparente na frente.
// Sem furo no modelo (vespera.glb de hoje): uma parede reta tapa o bolsão da popa em V e, no rombo, uma "máscara" de profundidade
// esconde o casco que fica atrás, deixando aparecer o céu (spaceSky), que muda com o ângulo como numa abertura real.
// Com furo no modelo (popa reta em z≈50, furo x −5..5, y 0,4..4,3): a parede e a máscara somem e fica o furo de verdade.
// VBREACH_HOLE: null = detectar por raio no modelo; true/false = forçar.
const VBREACH_HOLE=null,VB={};
function vBreachHoleIn(root){if(VBREACH_HOLE!==null)return VBREACH_HOLE;if(!root)return false;root.updateMatrixWorld(true);const rc=new T.Raycaster();rc.far=7;let free=0,n=0;
  for(const x of [-3.5,-1.5,0,1.5,3.5])for(const y of [1.2,2.3,3.5]){n++;rc.set(new T.Vector3(x,y,VB.wz-2),new T.Vector3(0,0,1));if(!rc.intersectObject(root,true).length)free++}
  return free>=n*.8}
function vBreachApply(){if(!VB.plate||!VB.model||VB.world!==world)return;const hole=vBreachHoleIn(VB.model);VB.hole=hole;for(const m of VB.plate)m.visible=!hole}
function vBreachModel(root){VB.model=root;vBreachApply()}
function vBreach(D){const q=(window.VESPERA_PIECES||[]).find(p=>p[1]==='C01');if(!q)return;const [id,pc,f,cx,cy,cz0,giro,L,P_,A_]=q;
  // casco de verdade: raio só contra as paredes do casco (não as caixas de peças/props); pega o ponto mais perto na largura da Brecha
  let wz=cz0+3;for(let x=-6;x<=6;x+=.5){const o=new T.Vector3(cx+x,cy+2.2,cz0-4),d=new T.Vector3(0,0,1);for(const b of boxes){if(b.o||b.mt!=='wall'||b.minY>cy+2.2||b.maxY<cy+2.2)continue;const k=rayBox(o,d,b);if(k>0&&cz0-4+k<wz)wz=cz0-4+k}}
  wz=Math.max(cz0,Math.min(cz0+2,wz))-.02;VB.wz=wz;VB.world=world;VB.model=null;
  const hw=L/2,H=Math.min(4.3,A_-.2),PW=hw+.6,WH=4.75,sz=cz0-P_*.45-.06,plate=[];VB.plate=plate;
  const rnd=(i)=>{const x=Math.sin(i*12.9898)*43758.5453;return x-Math.floor(x)};
  const pts=[],N=34;for(let i=0;i<N;i++){const a=i/N*Math.PI*2,r=.78+rnd(i)*.24-(i%3===0?.16:0);pts.push(new T.Vector2(Math.cos(a)*hw*.86*r,H/2+.1+Math.sin(a)*(H/2)*r))}
  // parede reta da popa (tapa o bolsão do V) com o rombo e espessura de 0,3 m
  const wallM=M(0x3a4150,{metalness:.45,roughness:.55});VB.wallM=wallM;
  const ws=new T.Shape([new T.Vector2(-PW,0),new T.Vector2(PW,0),new T.Vector2(PW,WH),new T.Vector2(-PW,WH)]);ws.holes.push(new T.Path(pts));
  const wm=new T.Mesh(new T.ExtrudeGeometry(ws,{depth:.3,bevelEnabled:false}),wallM);wm.position.set(cx,cy,wz);world.add(wm);plate.push(wm);
  // laterais entre o escudo e a parede (quem anda ao lado vê metal, não a borda solta)
  for(const sx of [-1,1]){const pm=new T.Mesh(new T.BoxGeometry(.3,WH,wz+.3-sz),wallM);pm.position.set(cx+sx*(PW-.15),cy+WH/2,(sz+wz+.3)/2);world.add(pm)}
  // máscara: escreve profundidade no rombo antes do resto, então o casco atrás não é desenhado e o céu aparece
  const mk=new T.Mesh(new T.ShapeGeometry(new T.Shape(pts)),new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide}));mk.position.set(cx,cy,wz+.3);mk.renderOrder=-10;world.add(mk);plate.push(mk);
  // colisão: da frente da peça até atrás da parede, na largura toda (fecha os cantinhos ao lado do escudo)
  boxes.push({minX:cx-PW,maxX:cx+PW,minY:cy,maxY:cy+WH,minZ:cz0-P_*.45,maxZ:wz+.6,mt:'wall'});bgDirty();
  // borda rasgada do casco (anel serrilhado em volta do buraco)
  const outer=new T.Shape(pts.map((p_,i)=>new T.Vector2(p_.x*(1.12+rnd(i+40)*.1),H/2+.1+(p_.y-H/2-.1)*(1.12+rnd(i+41)*.1))));outer.holes.push(new T.Path(pts));
  const rim=new T.Mesh(new T.ExtrudeGeometry(outer,{depth:.35,bevelEnabled:false}),M(0x2c3040,{metalness:.6,roughness:.45}));rim.position.set(cx,cy,wz-.33);world.add(rim);
  const glow=new T.Mesh(new T.ShapeGeometry(outer),new T.MeshBasicMaterial({color:0xff5a2a,transparent:true,opacity:.35,depthWrite:false,side:T.DoubleSide}));glow.position.set(cx,cy,wz-.36);world.add(glow);
  // lascas de metal dobradas para dentro da nave
  const shM=M(0x4a4f62,{metalness:.7,roughness:.4});for(let i=0;i<N;i+=2){const p_=pts[i],len=.35+rnd(i+90)*.6,sh=new T.Mesh(new T.ConeGeometry(.1+rnd(i+70)*.14,len,3),shM);
    const cxs=p_.x*.98,cys=p_.y;sh.position.set(cx+cxs,cy+cys,wz-.3-len*.2);const to=new T.Vector3(-cxs,H/2-cys,-len*2.5).normalize();sh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),to);world.add(sh)}
  // escudo de contenção vermelho (sólido, mas dá para ver o espaço através)
  const hc=document.createElement('canvas');hc.width=hc.height=128;const h2=hc.getContext('2d');h2.strokeStyle='#ffffff';h2.lineWidth=3;
  for(let yy=0;yy<160;yy+=22)for(let xx=0;xx<160;xx+=26){const ox=xx+((yy/22)%2)*13;h2.beginPath();for(let s_=0;s_<6;s_++){const a=s_/6*Math.PI*2;h2.lineTo(ox+Math.cos(a)*11,yy+Math.sin(a)*11)}h2.closePath();h2.stroke()}
  const ht=new T.CanvasTexture(hc);ht.wrapS=ht.wrapT=T.RepeatWrapping;ht.repeat.set(PW*2/1.4,H/1.4);
  const shield=new T.Mesh(new T.PlaneGeometry(PW*2,H+.2),new T.MeshBasicMaterial({color:0xff3030,map:ht,transparent:true,opacity:.45,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));
  shield.position.set(cx,cy+H/2+.1,sz);world.add(shield);
  const fill=new T.Mesh(new T.PlaneGeometry(PW*2,H+.2),new T.MeshBasicMaterial({color:0xff2020,transparent:true,opacity:.12,depthWrite:false,side:T.DoubleSide}));fill.position.copy(shield.position);fill.position.z+=.01;world.add(fill);
  shield.onBeforeRender=()=>{const t=performance.now()/1000;shield.material.opacity=.35+.15*Math.sin(t*3);ht.offset.y=(t*.05)%1};
  const l=new T.PointLight(0xff3a2a,1.4,16);l.position.set(cx,cy+2.2,sz-1.5);world.add(l);
  // nave alienígena encostada lá fora com a rampa aberta até o rombo (depois Vespera_N02_Nave_Alien.glb).
  // Desenhada antes da máscara do rombo (renderOrder −11): aparece pelo furo, com paralaxe, e o casco atrás continua escondido.
  {const off=6.6,ag=new T.Group();ag.position.set(cx,cy,wz+off);world.add(ag);const sh=dropShip('alien',[off-3.1,.25],-11);ag.add(...sh.children);opcGlb('vesN02',ag,14,6.5,8,{long:1,dy:-2,ro:-11});VB.ship=ag}
  // rachaduras em volta do rombo (depois Vespera_T05_Rachaduras.png)
  {const ck=new T.MeshBasicMaterial({map:crackTex('#2a3040',5),transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2}),w=hw*2*1.7,hh=H*1.75,cm=new T.Mesh(new T.PlaneGeometry(w,hh),ck);
   cm.position.set(cx,cy+H/2+.1,wz-.4);world.add(cm);opcTex('vesT05',ck);VB.cracks=cm}
}
/* ----- Campo de treino: sala aberta com parede no meio, bonecos imortais que mostram o dano ----- */
function buildCampo(){
  clearWorld();mapName='campo';BOUNDS={x:31,z:23};amb.intensity=.25;hemi.intensity=1.05;scene.background=new T.Color(0x0d1620);scene.fog=new T.Fog(0x0d1620,60,140);
  box(0,-1,0,64,1,48,M(0x2a3640,{roughness:.9}));
  const grid=new T.GridHelper(64,32,0x5ad0ff,0x2a4a5a);grid.position.y=.01;grid.material.transparent=true;grid.material.opacity=.3;world.add(grid);
  const wall=M(0x3a4a58,{roughness:.8});for(const s_ of [-1,1]){box(0,0,s_*24.5,64,7,1,wall);box(s_*32.5,0,0,1,7,48,wall)}
  // parede do meio (fina: dá para testar bala atravessando, flash e raio-X) e uma parede grossa ao lado
  box(0,0,0,.4,4,16,M(0xb8c2cc,{roughness:.7}),{edges:true});box(0,0,13,1.6,4,6,M(0x6a7884,{roughness:.8}),{edges:true});
  // caixas baixas e uma plataforma alta para testar pulo, escalada e super salto
  for(const [x,z,w,h,d] of [[-12,-14,2,1.1,2],[-8,-14,2,1.4,2],[-4,-14,2,2.2,2],[12,-14,4,8,4],[14,14,3,1.1,1]])box(x,0,z,w,h,d,M(h>3?0x4a5a6a:0x8a6a3a),{edges:true});
  // marcas de distância a partir de onde você nasce
  const lbl=(t,x,z)=>{const c=document.createElement('canvas');c.width=256;c.height=96;const g=c.getContext('2d');g.font='bold 64px sans-serif';g.textAlign='center';g.fillStyle='rgba(255,255,255,.75)';g.fillText(t,128,70);const m=new T.Mesh(new T.PlaneGeometry(2.6,1),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.rotation.z=-Math.PI/2;m.position.set(x,.03,z);world.add(m)};
  for(let d=5;d<=50;d+=5){const x=-24+d;if(x>30)break;const l=new T.Mesh(new T.PlaneGeometry(.08,46),Basic(0xffd34a,{transparent:true,opacity:.45}));l.rotation.x=-Math.PI/2;l.position.set(x,.02,0);world.add(l);lbl(d+' m',x+.7,-20)}
  SPAWNS=[{x:-24,y:0,z:0}];TSPAWNS=[[{x:-24,y:0,z:0}],[{x:-24,y:0,z:0}]];
}
function campoKeys(){const k={cbAdd:'dumAdd',cbAlly:'dumAlly',cbDel:'dumDel',cbW:'shop',cbI:'campoItems'};for(const id in k){const kb=document.querySelector('#'+id+' kbd');if(kb)kb.textContent=keyName(KEYB(k[id]))}}
function startCampo(){
  for(const o of IOBJ.slice())killObj(o);for(const d of IDROPS)world.remove(d.g);IDROPS.length=0;PORTALS=null;clearPairs();droneEnd();tabClose();
  if(mode==='mp')netClose();clearInput();resetCommon();mode='local';paused=false;
  G=Object.assign(copy(DEF_CFG),{mode:'campo',map:'campo',inf:true,gren:true,fly:false,limit:0,time:0,size:1,bots:0,fill:0});teamStyle(false);me.joined=false;ZR.n=1;ZR.phase='play';ZR.atk=0;prepT=0;
  me.name=S.name;me.id='me';buildCampo();SKIPNAV=false;matchT=0;$('board').style.display='none';document.body.classList.remove('zmode','bmode');document.body.classList.add('campo');
  setTeam(me,S.campoSide==='b'?1:0);me.money=99999;me.cls=S.cls;me.inv=[];me.pack=[];me.use=null;me.roundDead=false;spawnMe();me.yaw=-Math.PI/2;
  campoKeys();banner('Campo de treino',keyName(KEYB('dumAdd'))+': colocar boneco · '+keyName(KEYB('dumDel'))+': remover · '+keyName(KEYB('shop'))+': armas · '+keyName(KEYB('campoItems'))+': itens (no treino não gastam)',4);itemHud();openLoad('campo')}
// coloca um boneco onde a mira aponta
function dummyAdd(ally){if(G.mode!=='campo')return;const h=cast(camPos,camDir,1,me);let p=h.p.clone();if(h.t>60)p=camPos.clone().addScaledVector(camDir,60);p.addScaledVector(camDir,-.6);
  const gy=groundAt(p.x,p.z,p.y+1,.3);p.y=gy;if(blockedAt(p.x,p.z,gy,.3)){sub('Não cabe um boneco aí',1.2);return}
  const f=addBot(ally?me.team:1-me.team);f.dummy=true;f.ally=!!ally;f.name=ally?'Aliado':'Boneco';f.money=0;spawnFighter(f,{x:p.x,y:gy,z:p.z});f.pos.set(p.x,gy,p.z);f.yaw=Math.atan2(-(me.pos.x-p.x),-(me.pos.z-p.z));f.hp=ally?(S.allyHp||40):100;f.maxHp=100;f.stance=S.dumCr?1:0;f.protect=0;f.dumTot=0;f.dumN=0;f.dumT=0;
  dumGear(f);
  const c=document.createElement('canvas');c.width=256;c.height=96;f.dumCv=c;f.dumLbl=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),depthTest:false,transparent:true}));f.dumLbl.scale.set(3,1.12,1);f.dumLbl.renderOrder=998;scene.add(f.dumLbl);dummyLabel(f);
  if(f.label)f.label.visible=false;sfx.pick();sub((ally?'Aliado colocado (com 40 de vida, para testar cura)':'Boneco colocado')+' ('+fighters.filter(o=>o.dummy).length+')',1.6)}
// troca de lado no campo (alien <-> soldado), mantendo o lugar e a direção
function campoSwap(){if(G.mode!=='campo')return;S.campoSide=S.campoSide==='b'?'r':'b';save();if(me.use)endUse(me);
  const p=me.pos.clone(),y=me.yaw,pt=me.pitch;setTeam(me,S.campoSide==='b'?1:0);spawnMe();me.pos.copy(p);me.yaw=y;if(pt!=null)me.pitch=pt;
  for(const f of fighters.filter(o=>o.dummy)){setTeam(f,f.ally?me.team:1-me.team);dumGear(f);if(f.label)f.label.visible=false}
  itemHud();sub(S.campoSide==='b'?'Agora você é Soldado (bonecos inimigos viram aliens)':'Agora você é Alien (bonecos inimigos viram soldados)',2.2)}
function dummyDown(){const L=fighters.filter(f=>f.dummy&&f.ally&&!f.downed);if(!L.length){sub('Coloque um boneco aliado primeiro',1.4);return}for(const f of L){f.downed=true;f.alive=false;f.stance=2;f.model.g.visible=true}sub('Aliados caídos: use o Reviver perto deles',2)}
function dummyAim(){let best=null,bt=80;for(const f of fighters){if(!f.dummy)continue;const k=raySphere(camPos,camDir,new T.Vector3(f.pos.x,f.pos.y+1,f.pos.z),.8);if(k>0&&k<bt){bt=k;best=f}}return best}
function dummyRemove(all){const L=all?fighters.filter(f=>f.dummy):[dummyAim()].filter(Boolean);if(!L.length){sub('Mire num boneco para remover',1.2);return}for(const f of L){if(f.dumLbl)scene.remove(f.dumLbl);if(f.ghost)scene.remove(f.ghost);removeFighter(f)}sub(all?'Bonecos removidos':'Boneco removido',1)}
function dummyLabel(f){const c=f.dumCv,g=c.getContext('2d');g.clearRect(0,0,256,96);g.fillStyle=f.ally?'rgba(10,60,30,.65)':'rgba(0,0,0,.55)';g.fillRect(0,0,256,96);g.textAlign='center';
  if(f.ally){g.fillStyle='#5cf08a';g.font='bold 30px sans-serif';g.fillText(f.hp>(S.allyHp||40)+.5&&time-(f.healAt||0)<5?'Curando…':'Aliado',128,36);g.fillStyle='#fff';g.font='24px sans-serif';g.fillText('Vida '+Math.round(f.hp)+' / 100',128,74);f.dumLbl.material.map.needsUpdate=true;f.dumHp=Math.round(f.hp);return}g.fillStyle='#ffd34a';g.font='bold 30px sans-serif';
  g.fillText(f.dumN?'Último: '+Math.round(f.dumLast)+(f.dumHead?' (cabeça)':''):'Boneco',128,36);g.fillStyle='#fff';g.font='22px sans-serif';g.fillText(f.dumN?'Total '+Math.round(f.dumTot)+' · '+f.dumN+' acertos · '+(f.dumTot/Math.max(.25,time-f.dumT0)).toFixed(0)+'/s':'imortal',128,74);f.dumLbl.material.map.needsUpdate=true}
const dumArm=()=>S.dumArmor===true?2:(S.dumArmor|0);
function dumGear(f){const a=dumArm();f.armor=a?100:0;f.helmet=a>=2;const g=f.model.g;
  if(!f.vestM){f.vestM=new T.Mesh(boxGeo(.62,.6,.42),M(0x3c4a2e,{roughness:.8}));const st=new T.Mesh(boxGeo(.64,.08,.44),M(0x23291b));st.position.y=.12;f.vestM.add(st);f.helmM=new T.Mesh(new T.SphereGeometry(.27,14,8,0,Math.PI*2,0,Math.PI/2),M(0x3c4a2e,{roughness:.7}));const rim=new T.Mesh(new T.TorusGeometry(.27,.03,6,20),M(0x23291b));rim.rotation.x=Math.PI/2;f.helmM.add(rim)}
  if(f.vestM.parent!==g){g.add(f.vestM);g.add(f.helmM)}f.vestM.visible=a>=1;f.helmM.visible=a>=2;dumGearPos(f)}
function dumGearPos(f){if(!f.vestM)return;const g=f.model&&f.model.g;if(g&&f.vestM.parent!==g){g.add(f.vestM);g.add(f.helmM)}const c=f.stance===1;f.vestM.position.set(0,c?.82:1.12,0);f.helmM.position.set(0,c?1.28:1.62,0)}
function dummyHit(f,dmg,head,by){if(dumArm()){f.armor=100;f.helmet=dumArm()>=2}if(!f.dumN){f.dumT0=time}f.dumN++;f.dumTot+=dmg;f.dumLast=dmg;f.dumHead=head;f.dumT=4;dummyLabel(f);
  // número subindo
  const c=document.createElement('canvas');c.width=128;c.height=64;const g=c.getContext('2d');g.font='bold 46px sans-serif';g.textAlign='center';g.lineWidth=6;g.strokeStyle='#000';const t=String(Math.round(dmg));g.strokeText(t,64,48);g.fillStyle=head?'#ff4a4a':dmg>=50?'#ffb84a':'#ffffff';g.fillText(t,64,48);
  const sp=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),depthTest:false,transparent:true}));sp.scale.set(1.6,.8,1);sp.renderOrder=999;sp.position.set(f.pos.x+rnd(-.4,.4),f.pos.y+(head?1.9:1.3),f.pos.z+rnd(-.4,.4));scene.add(sp);
  const t0=performance.now();const up=()=>{const k=(performance.now()-t0)/900;if(k>=1||!mode){scene.remove(sp);sp.material.map.dispose();sp.material.dispose();return}sp.position.y+=.012;sp.material.opacity=1-k;requestAnimationFrame(up)};up();
  if(by===me)sub('Dano: '+Math.round(dmg)+(head?' na cabeça':''),.8)}
function openCampoItems(){unlock();const el=$('campoItBody');let h='';for(const c in CLASSES){h+='<h4 style="color:'+CLASSES[c].c+'">'+CLASSES[c].n+'</h4><div class="itrow">';for(const id of classItems(c)){const it=ITEMS[id],R_=RAR[it.r];h+='<button type="button" class="itb sel" data-i="'+id+'" style="--rc:'+R_[2]+'"><i>'+icoH(id)+'</i><b>'+it.n+'</b><em>'+R_[0]+'</em><span>'+it.d+'</span></button>'}h+='</div>'}
  el.innerHTML=h;for(const b of el.querySelectorAll('.itb'))b.onclick=()=>{const id=b.dataset.i;if(me.use)endUse(me);me.inv=(me.inv||[]).filter(x=>x!==id);me.inv.unshift(id);me.inv=me.inv.slice(0,MAXHOLD);itemHud();hideAll();paused=false;lockMouse();sub('Item: '+ITEMS[id].n+' ('+keyName(KEYB('item'))+' / '+keyName(KEYB('item2'))+' para usar)',2)};show('campoIt')}
// nascimentos sempre num ponto livre do mesmo andar (não em cima de escada ou caixa)
function vespSnap(){if(!NAV)return;
  const free=q=>{let b=null,bd=1e9;for(const n of NAV.mainNodes){if(Math.abs(n.y-q.y)>.3)continue;const d=(n.x-q.x)**2+(n.z-q.z)**2;if(d<bd&&!blockedAt(n.x,n.z,n.y,.45)){bd=d;b=n}}return b?{x:b.x,y:b.y,z:b.z}:q};
  TSPAWNS=TSPAWNS.map(L=>L.map(free));SPAWNS=SPAWNS.map(free);
}
/* ----- Nácar: nave alienígena do Plante a Bomba com 3 bombs (A Cabine, B Motor, C Hangar), montada da planta V4 -----
   Dados: js/nacar_data.js (gerado por tools/nacar/gerar_nacar.py a partir de tools/nacar/montagem.json). Não editar à mão.
   Visual e colisão usam as MESMAS caixas (paredes retas em grade de 0,25 m; paredes diagonais como UMA caixa girada cada), então não existe parede invisível.
   As peças do catálogo são substitutos (volumes com o tamanho lpa_m); quando o GLB existir em models/nacar/, ele entra no lugar. */
const NACAR_GLB={A01:'models/nacar/Nacar_A01_Console.glb',A02:'models/nacar/Nacar_A02_Mesa.glb',A03:'models/nacar/Nacar_A03_Motor.glb',A04:'models/nacar/Nacar_A04_Caca.glb',
  B01:'models/nacar/Nacar_B01_Caixa.glb',B02:'models/nacar/Nacar_B02_Armario.glb',B03:'models/nacar/Nacar_B03_Barricada.glb',B04:'models/nacar/Nacar_B04_Cilindro.glb',
  C01:'models/nacar/Nacar_C01_Arco.glb',C02:'models/nacar/Nacar_C02_Plataforma.glb',C03:'models/nacar/Nacar_C03_Botao.glb',C04:'models/nacar/Nacar_C04_Porta.glb',
  D01:'models/nacar/Nacar_D01_Assento.glb',D02:'models/nacar/Nacar_D02_Nervura.glb',D03:'models/nacar/Nacar_D03_Luminaria.glb',D04:'models/nacar/Nacar_D04_Balizador.glb'};
// folha do Tripo com as 16 peças num arquivo só (nó → peça conferido na folha 4×4, ordem do montagem.json); arquivos individuais acima, se existirem, têm prioridade
const NACAR_SHEET='models/nacar/Nacar_16_Tripo.glb',NACAR_SHEET_NOS={A01:4,A02:2,A03:0,A04:1,D01:3,D02:12,D03:10,D04:13,B01:7,B02:5,B03:8,B04:9,C01:11,C02:6,C03:14,C04:15};
// cenário inteiro (casco, pisos e paredes) quando o dono exportar: metros, origem no canto superior esquerdo da planta (igual ao montagem.json)
const NACAR_MAPGLB='models/mapas/nacar.glb',NACAR_MAPGLB_OFF=[-90,0,-39];
// colisão medida na malha do Tripo (faixas por altura, caixas locais [x0,x1,z0,z1,y0,y1] já na escala do lpa_m)
const NACAR_COL={A04:[[-2.42,-2.24,-3.4,-2.55,0,1],[-2.74,-.4,-2.55,-1.7,0,1],[-1.45,.61,-1.7,-.85,0,1],[-1.41,1.16,-.85,0,0,1],[-1.55,2.24,0,.85,0,1],[-1.78,2.49,.85,1.7,0,1],[-2.13,2.13,1.7,2.55,0,1],[-2.47,-1.67,2.55,3.4,0,1],[-2.23,1.63,-3.4,-2.55,1,2.1],[-2.11,1.71,-2.55,-1.7,1,2.1],[-1.32,2.33,-1.7,-.85,1,2.1],[-1.25,2.57,-.85,0,1,2.1],[-1.37,2.62,0,.85,1,2.1],[-1.42,1.3,.85,1.7,1,2.1]]};
// colisão girada medida na folha (tools/nacar/medir_colisao.js): por peça, caixas locais [cx,cz,ângulo°,meia-larg,meia-esp,y0,y1] em faixas de altura (segue o desenho, também na diagonal)
const NACAR_COL2={"A01":[[0.9,-0.88,54,0.18,0.05,0.6,1.03],[1.07,-0.66,54,0.1,0.06,0.57,0.92],[1.18,-0.5,54,0.1,0.05,0.55,0.79],[0.59,-0.95,54,0.04,0.04,0,0.17],[0.77,-0.81,54,0.2,0.11,0,1.15],[0.95,-0.57,54,0.1,0.11,0,0.94],[1.07,-0.4,54,0.1,0.11,0,0.81],[1.16,-0.26,54,0.08,0.1,0.4,0.66],[0.45,-0.92,54,0.08,0.1,0,0.71],[0.61,-0.69,54,0.2,0.1,0,1.3],[0.85,-0.37,54,0.2,0.1,0,0.8],[1.01,-0.15,54,0.08,0.1,0.42,0.68],[0.28,-0.8,54,0.09,0.1,0,1.32],[0.45,-0.57,54,0.2,0.1,0,1.44],[0.63,-0.33,54,0.1,0.1,0,0.85],[0.74,-0.17,54,0.1,0.1,0,0.76],[0.85,-0.02,54,0.08,0.1,0.47,0.69],[0.12,-0.68,54,0.09,0.11,0,1.34],[0.29,-0.46,54,0.2,0.11,0,1.48],[0.46,-0.21,54,0.1,0.11,0,1.37],[0.64,0.03,54,0.21,0.11,0,0.76],[0.7,0.25,54,0.04,0.04,0.56,0.62],[-0.04,-0.57,54,0.09,0.1,0,1.35],[0.13,-0.34,54,0.2,0.1,0,1.49],[0.3,-0.1,54,0.1,0.1,0,1.6],[0.42,0.07,54,0.1,0.1,0,1.43],[0.54,0.23,54,0.11,0.1,0,0.72],[0.62,0.34,54,0.04,0.1,0.37,0.61],[-0.2,-0.45,54,0.09,0.1,0,1.35],[0.02,-0.14,54,0.31,0.1,0,1.58],[0.26,0.18,54,0.1,0.1,0,1.46],[0.37,0.35,54,0.11,0.1,0,0.72],[0.46,0.46,54,0.05,0.1,0,0.61],[-0.36,-0.33,54,0.09,0.1,0,1.35],[-0.2,-0.1,54,0.2,0.1,0,1.56],[-0.02,0.14,54,0.1,0.1,0,1.44],[0.15,0.38,54,0.21,0.1,0,0.81],[0.29,0.57,54,0.04,0.1,0.44,0.62],[-0.53,-0.21,54,0.09,0.1,0,0.77],[-0.36,0.01,54,0.2,0.1,0,1.54],[-0.18,0.26,54,0.1,0.1,0,1.44],[-0.01,0.5,54,0.21,0.1,0,0.76],[0.2,0.62,54,0.04,0.04,0.6,0.66],[-0.69,-0.1,54,0.09,0.11,0,0.7],[-0.46,0.21,54,0.31,0.11,0,1.49],[-0.18,0.6,54,0.19,0.11,0,0.75],[-0.85,0.02,54,0.09,0.1,0,0.6],[-0.68,0.25,54,0.2,0.1,0,1.43],[-0.51,0.49,54,0.1,0.1,0,0.89],[-0.39,0.65,54,0.1,0.1,0,0.75],[-0.29,0.79,54,0.07,0.1,0.47,0.68],[-1.01,0.14,54,0.08,0.1,0,0.57],[-0.85,0.37,54,0.2,0.1,0,1.34],[-0.67,0.61,54,0.1,0.1,0,0.95],[-0.55,0.77,54,0.1,0.1,0.47,0.86],[-0.44,0.92,54,0.09,0.1,0.44,0.69],[-1.1,0.26,54,0.04,0.05,0,0.19],[-1.01,0.48,54,0.2,0.11,0,1.16],[-0.83,0.73,54,0.1,0.11,0.55,0.99],[-0.7,0.88,54,0.1,0.09,0.54,0.85],[-0.57,0.96,54,0.04,0.04,0.52,0.69],[-1.05,0.63,54,0.25,0.04,0.66,0.99]],"A02":[[-0.5,-0.54,38,0.19,0.72,0,0.28],[-0.12,-0.35,38,0.25,0.64,0,0.28],[0.32,0.1,38,0.38,0.72,0,0.28],[-0.51,-0.22,44,0.18,0.88,0.28,0.55],[-0.14,0.35,44,0.49,1.04,0.28,0.55],[0.57,0.65,44,0.25,0.76,0.46,0.55],[-0.94,-0.68,47,0.22,1,0.56,0.83],[-0.15,-0.12,47,0.72,1.36,0.55,0.83],[0.62,0.47,47,0.25,1.2,0.55,0.83],[1.02,0.72,47,0.22,1.08,0.55,0.83],[-1.05,-0.77,52,0.22,0.96,0.83,1.1],[-0.15,-0.27,52,0.73,1.36,0.83,1.1],[0.72,0.26,52,0.26,1,0.83,1.02],[1.16,0.49,52,0.22,0.8,0.83,0.96]],"A03":[[1.29,-1.34,136,0.18,1.07,0,0.15],[1.19,-0.9,136,0.21,1.59,0,0.15],[0.77,-0.76,136,0.2,1.96,0,0.15],[0.43,-0.47,136,0.25,1.99,0,0.15],[0.11,-0.17,136,0.21,1.92,0,0.15],[-0.21,0.07,136,0.2,1.96,0,0.15],[-0.5,0.41,136,0.25,2,0,0.15],[-0.81,0.71,136,0.2,1.92,0,0.15],[-1.13,0.96,136,0.21,1.4,0,0.15],[-1.45,1.16,136,0.17,1.24,0,0.15],[1.29,-1.33,136,0.18,1.04,0.15,0.76],[1.19,-0.89,136,0.21,1.6,0.15,0.76],[0.76,-0.76,136,0.2,1.96,0.15,0.76],[0.44,-0.51,136,0.21,2,0.15,0.76],[0.13,-0.21,136,0.25,1.92,0.15,0.76],[-0.22,0.07,136,0.2,1.96,0.15,0.76],[-0.48,0.38,136,0.2,2,0.15,0.76],[-0.74,0.68,136,0.21,1.96,0.15,0.76],[-1.05,0.93,136,0.2,1.44,0.15,0.76],[-1.44,1.08,136,0.18,1.28,0.15,0.76],[1.1,-1.13,138,0.18,0.89,0.76,0.91],[0.98,-0.7,138,0.21,1.45,0.76,0.91],[0.57,-0.55,138,0.2,1.66,0.76,0.91],[0.2,-0.36,138,0.21,1.55,0.76,0.91],[-0.11,-0.11,138,0.2,1.4,0.76,0.91],[-0.48,0.37,138,0.41,1.67,0.76,0.91],[-0.93,0.78,138,0.2,1.21,0.76,0.91],[-1.27,0.91,138,0.15,1.07,0.76,0.91],[-0.02,-1.37,92,0.18,0.65,0.91,1.06],[1.14,-0.79,92,0.05,0.21,0.91,1.06],[0,-1,92,0.2,0.43,0.91,1.06],[-0.03,-0.6,92,0.21,1.37,0.91,1.06],[-0.23,-0.2,92,0.21,1.12,0.91,1.06],[0.04,0.21,92,0.2,1.24,0.91,1.06],[-0.02,0.62,92,0.21,1.36,0.91,1.06],[-0.05,1.01,92,0.21,0.36,0.91,1.06],[-1.15,0.8,92,0.05,0.16,0.91,1.06],[-0.24,1.38,92,0.18,0.39,0.91,1.06],[-1.27,-0.68,31,0.18,0.24,1.06,1.21],[-0.13,-1.49,31,0.05,0.16,1.06,1.21],[-1.03,-0.54,31,0.11,0.16,1.06,1.21],[-1.4,0.56,31,0.06,0.22,1.06,1.21],[0,-1.34,31,0.17,0.23,1.06,1.21],[-0.45,-0.26,31,0.15,0.38,1.06,1.21],[-1.18,0.64,31,0.18,0.26,1.06,1.21],[0.02,0.01,31,0.4,0.63,1.06,1.21],[1.16,-0.62,31,0.22,0.25,1.06,1.21],[0.46,0.25,31,0.1,0.39,1.06,1.21],[-0.04,1.36,31,0.19,0.24,1.06,1.21],[1.17,0.6,31,0.3,0.24,1.06,1.21],[-1.09,-0.55,31,0.49,0.25,1.21,1.36],[-0.08,-1.44,31,0.16,0.25,1.21,1.36],[-0.65,-0.28,31,0.05,0.36,1.21,1.36],[-1.32,0.61,31,0.17,0.28,1.21,1.36],[-0.43,-0.21,31,0.27,1.4,1.21,1.36],[-0.02,0,31,0.2,0.7,1.21,1.36],[0.35,0.2,31,0.22,1.39,1.21,1.36],[1.26,-0.61,31,0.19,0.27,1.21,1.36],[0.61,0.28,31,0.07,0.38,1.21,1.36],[0.03,1.45,31,0.16,0.26,1.21,1.36],[1.19,0.63,31,0.32,0.24,1.21,1.36],[-1.4,-0.76,31,0.19,0.27,1.36,1.51],[-0.98,-0.47,31,0.33,0.24,1.36,1.51],[-1.5,0.52,31,0.05,0.08,1.36,1.51],[-0.06,-1.47,31,0.16,0.28,1.36,1.51],[-0.66,-0.31,31,0.08,0.42,1.36,1.51],[-1.35,0.64,31,0.18,0.3,1.36,1.51],[-0.5,-0.23,31,0.34,1.4,1.36,1.51],[-0.01,0,31,0.2,0.79,1.36,1.51],[0.36,0.19,31,0.22,1.4,1.36,1.51],[1.3,-0.64,31,0.21,0.29,1.36,1.51],[0.63,0.33,31,0.11,0.46,1.36,1.51],[0.02,1.49,31,0.17,0.29,1.36,1.51],[1.08,0.58,31,0.17,0.25,1.36,1.51],[1.39,0.74,31,0.18,0.27,1.36,1.51],[-1.31,-0.69,31,0.36,0.28,1.51,1.66],[-0.04,-1.51,31,0.22,0.29,1.51,1.66],[-1.04,0.06,31,0.25,1.02,1.51,1.66],[-0.37,-0.17,31,0.21,1.44,1.51,1.66],[0,0.01,31,0.21,0.88,1.51,1.66],[0.39,0.24,31,0.26,1.48,1.51,1.66],[1.4,-0.65,31,0.18,0.29,1.51,1.66],[0.8,0.4,31,0.19,0.5,1.51,1.66],[0.05,1.55,31,0.13,0.31,1.51,1.66],[1.29,0.69,31,0.37,0.29,1.51,1.66],[-1.72,-0.9,30,0.15,0.25,1.66,2.27],[-1.43,-0.73,30,0.2,0.33,1.66,2.27],[-0.2,-1.78,30,0.07,0.32,1.66,2.27],[-1.05,-0.61,30,0.2,0.41,1.66,2.27],[-1.74,0.7,30,0.13,0.37,1.66,2.27],[-0.73,-0.38,30,0.22,1.8,1.66,2.27],[-0.35,-0.2,30,0.2,1.52,1.66,2.27],[0,0,30,0.2,1.12,1.66,2.27],[0.34,0.2,30,0.21,1.6,1.66,2.27],[0.68,0.44,30,0.22,1.8,1.66,2.27],[1.67,-0.7,30,0.1,0.32,1.66,2.27],[1.13,0.46,30,0.19,0.32,1.66,2.27],[0.13,1.83,30,0.05,0.33,1.78,2.27],[1.4,0.76,30,0.2,0.37,1.66,2.27],[1.7,0.93,30,0.15,0.2,1.66,2.27],[-1.8,-0.94,29,0.18,0.49,2.27,3.03],[-1.44,-0.79,29,0.21,0.52,2.27,3.03],[-0.08,-1.72,29,0.27,0.4,2.27,3.03],[-1.09,-0.59,29,0.2,0.29,2.27,3.03],[-1.82,0.7,29,0.19,0.49,2.27,3.03],[-1.07,0.15,29,0.21,1.24,2.27,3.03],[-0.42,-0.18,29,0.21,1.77,2.27,3.03],[-0.01,0.01,29,0.24,1.08,2.27,3.03],[0.4,0.19,29,0.21,1.76,2.27,3.03],[1.01,-0.07,29,0.22,1.24,2.27,3.03],[0.02,1.71,29,0.2,0.4,2.27,3.03],[1.78,-0.7,29,0.18,0.4,2.27,3.03],[1.1,0.58,29,0.19,0.33,2.27,3.03],[0.22,1.87,29,0.06,0.44,2.27,3.03],[1.43,0.8,29,0.2,0.52,2.27,3.03],[1.8,0.92,29,0.19,0.44,2.27,3.03],[-1.74,-0.89,30,0.15,0.42,3.03,3.18],[-1.43,-0.75,30,0.2,0.46,3.03,3.18],[-0.08,-1.69,30,0.3,0.37,3.03,3.18],[-1.08,-0.56,30,0.21,0.08,3.03,3.18],[-1.79,0.7,30,0.18,0.36,3.03,3.18],[-1,0.1,30,0.22,1.24,3.03,3.18],[0.28,-1.52,30,0.1,0.24,3.03,3.18],[-0.39,-0.16,30,0.2,0.88,3.03,3.18],[-1.27,1.08,30,0.05,0.16,3.03,3.18],[-0.01,-0.01,30,0.2,1.03,3.03,3.18],[1.21,-1.03,30,0.05,0.2,3.03,3.18],[0.12,0.59,30,0.22,1.28,3.03,3.18],[1.53,-0.8,30,0.34,0.32,3.03,3.18],[0.69,0.37,30,0.2,0.64,3.03,3.18],[0.05,1.69,30,0.28,0.39,3.03,3.18],[1.06,0.54,30,0.2,0.12,3.03,3.18],[1.4,0.74,30,0.2,0.44,3.03,3.18],[1.7,0.91,30,0.15,0.37,3.03,3.18],[-1.48,-0.78,29,0.35,0.4,3.18,3.33],[-1.77,0.66,29,0.11,0.29,3.18,3.33],[-0.26,-1.69,29,0.16,0.35,3.18,3.33],[-0.87,-0.31,29,0.05,0.19,3.18,3.31],[-1.63,0.72,29,0.18,0.37,3.18,3.33],[-0.69,-0.38,29,0.34,1.72,3.18,3.33],[-0.03,-0.39,29,0.24,1.32,3.18,3.33],[0.03,0.43,29,0.21,1.28,3.18,3.33],[0.82,-0.17,29,0.21,1.15,3.18,3.33],[-0.14,1.55,29,0.19,0.35,3.18,3.33],[1.56,-0.71,29,0.21,0.35,3.18,3.33],[0.8,0.34,29,0.05,0.19,3.18,3.33],[0.2,1.69,29,0.17,0.34,3.18,3.33],[1.45,0.77,29,0.35,0.4,3.18,3.33],[-1.54,-0.78,28,0.19,0.39,3.33,3.48],[-1.26,-0.65,28,0.14,0.37,3.33,3.48],[-1.69,0.57,28,0.08,0.28,3.33,3.48],[-0.24,-1.56,28,0.2,0.33,3.33,3.48],[-0.74,-0.26,28,0.05,0.23,3.33,3.48],[-1.45,0.71,28,0.2,0.38,3.33,3.48],[0.13,-1.41,28,0.21,0.32,3.33,3.48],[-0.51,-0.23,28,0.2,0.63,3.33,3.48],[-1.2,0.87,28,0.1,0.25,3.33,3.48],[0.04,-0.41,28,0.21,1.22,3.33,3.48],[0.01,0.52,28,0.2,1.2,3.33,3.48],[0.71,0.39,28,0.36,1.64,3.33,3.48],[1.5,-0.64,28,0.18,0.37,3.33,3.48],[1.04,0.64,28,0.05,0.15,3.4,3.48],[0.3,1.6,28,0.12,0.3,3.33,3.48],[1.28,0.67,28,0.21,0.39,3.33,3.48],[1.56,0.8,28,0.11,0.32,3.33,3.48],[-1.43,-0.71,25,0.19,0.42,3.48,3.63],[-1.32,-0.04,25,0.2,0.98,3.48,3.63],[-0.75,-0.33,25,0.2,1.51,3.48,3.63],[-0.36,-0.22,25,0.21,1.44,3.48,3.63],[-0.02,0.01,25,0.2,1.44,3.48,3.63],[0.32,0.21,25,0.2,1.48,3.48,3.63],[0.7,0.35,25,0.21,1.51,3.48,3.63],[1.26,0.09,25,0.2,0.95,3.48,3.63],[1.37,0.72,25,0.17,0.43,3.48,3.63],[-1.29,-0.67,26,0.18,0.44,3.63,3.78],[-1.17,-0.06,26,0.19,0.93,3.63,3.78],[-0.62,-0.28,26,0.21,1.38,3.63,3.78],[-0.21,-0.1,26,0.25,1.35,3.63,3.78],[0.17,0.12,26,0.21,1.32,3.63,3.78],[0.55,0.29,26,0.21,1.39,3.63,3.78],[1.1,0.05,26,0.2,0.92,3.63,3.78],[1.23,0.64,26,0.18,0.44,3.63,3.78],[1.19,-0.4,149,0.18,0.66,3.78,3.94],[0.66,-0.47,149,0.25,1.27,3.78,3.94],[0.32,-0.18,149,0.21,1.27,3.78,3.94],[-0.1,-0.03,149,0.24,1.2,3.78,3.94],[-0.45,0.24,149,0.21,1.32,3.78,3.94],[-0.79,0.53,149,0.25,1.24,3.78,3.94],[-1.33,0.38,149,0.15,0.68,3.78,3.94],[1.09,-0.84,140,0.19,1.21,3.94,5.15],[0.77,-0.63,140,0.2,1.48,3.94,5.15],[0.26,-0.25,140,0.44,1.52,3.94,5.15],[-0.44,0.29,140,0.45,1.56,3.94,5.15],[-0.96,0.67,140,0.2,1.44,3.94,5.15],[-1.3,0.85,140,0.18,1.12,3.94,5.15],[1.26,-0.41,130,0.08,0.23,5.15,5.3],[0.38,-1.28,130,0.17,0.42,5.15,5.3],[0.53,-0.67,130,0.21,1.26,5.15,5.3],[0.24,-0.33,130,0.25,1.36,5.15,5.3],[-0.06,-0.01,130,0.2,1.06,5.15,5.3],[-0.47,0.22,130,0.25,1.14,5.15,5.3],[-0.69,0.63,130,0.21,1.19,5.15,5.3],[-0.19,1.37,130,0.06,0.18,5.15,5.3],[-1.44,0.38,130,0.09,0.13,5.15,5.3],[0.58,-0.59,137,0.16,1,5.3,5.45],[0.19,-0.49,137,0.21,0.81,5.3,5.45],[0.05,-0.05,137,0.2,0.74,5.3,5.45],[-0.21,0.25,137,0.21,0.66,5.3,5.45],[-0.54,0.5,137,0.21,0.99,5.3,5.45],[-0.13,1.26,137,0.05,0.14,5.3,5.42],[-1.32,0.07,137,0.07,0.07,5.3,5.4],[-0.03,-1.07,117,0.07,0.05,5.45,5.53],[-0.03,0.01,117,0.66,0.56,5.45,5.6],[-0.04,1.05,117,0.05,0.05,5.45,5.52]],"A04":[[2.71,-0.9,87,0.04,0.04,1.7,1.76],[2.76,-0.77,87,0.13,0.05,1.54,1.78],[2.81,-0.52,87,0.13,0.08,1.4,1.76],[2.86,-0.15,87,0.25,0.12,1.16,1.71],[2.88,0.22,87,0.13,0.12,1.04,1.53],[2.89,0.47,87,0.13,0.12,0.94,1.41],[2.88,0.73,87,0.13,0.09,0.84,1.27],[2.85,0.95,87,0.1,0.05,0.8,1.12],[2.53,-1.21,87,0.08,0.06,1.79,1.88],[2.6,-1.01,87,0.13,0.1,1.67,1.87],[2.6,-0.76,87,0.13,0.12,1.53,1.84],[2.6,-0.51,87,0.13,0.13,1.39,1.78],[2.61,-0.26,87,0.13,0.13,1.25,1.7],[2.63,-0.01,87,0.13,0.13,1.07,1.6],[2.64,0.24,87,0.13,0.13,0.91,1.5],[2.65,0.49,87,0.13,0.13,0.81,1.38],[2.67,0.74,87,0.13,0.13,0.71,1.26],[2.68,0.99,87,0.13,0.13,0.62,1.13],[2.68,1.24,87,0.13,0.12,0.55,0.97],[2.62,1.43,87,0.07,0.05,0.55,0.8],[2.39,-0.47,87,0.1,0.1,1.4,1.53],[2.37,-0.25,87,0.13,0.13,1.23,1.51],[2.38,0,87,0.13,0.13,1.07,1.44],[2.4,0.38,87,0.25,0.13,0.79,1.35],[2.42,0.75,87,0.13,0.13,0.69,1.18],[2.43,1,87,0.13,0.13,0.59,1.07],[2.44,1.25,87,0.13,0.13,0.49,0.94],[2.46,1.5,87,0.13,0.13,0.39,0.79],[2.42,1.72,87,0.1,0.09,0.37,0.61],[1.91,-2.66,87,0.06,0.06,1.56,1.66],[1.96,-2.36,87,0.25,0.08,1.52,1.96],[2.12,-0.22,87,0.11,0.13,1.19,1.39],[2.13,0.01,87,0.13,0.13,1.03,1.35],[2.15,0.39,87,0.25,0.13,0.75,1.29],[2.17,0.76,87,0.13,0.13,0.66,1.11],[2.18,1.01,87,0.13,0.13,0.57,0.98],[2.19,1.26,87,0.13,0.13,0.49,0.86],[2.25,1.51,87,0.13,0.09,0.39,0.72],[2.24,1.76,87,0.13,0.11,0,0.6],[2.21,1.98,87,0.1,0.11,0,0.43],[1.74,-2.7,87,0.11,0.13,1.51,1.97],[1.76,-2.22,87,0.38,0.13,1.32,1.99],[1.73,-1.73,87,0.12,0.07,1.38,1.89],[1.75,-0.35,87,0.04,0.04,1.31,1.37],[1.87,-0.22,87,0.13,0.13,1.12,1.35],[1.89,0.15,87,0.25,0.13,0.82,1.33],[1.91,0.65,87,0.25,0.13,0.69,1.17],[1.93,1.03,87,0.13,0.13,0.66,0.98],[2.06,1.15,87,0.04,0.04,0.65,0.71],[2.06,2.08,87,0.08,0.05,0,0.3],[1.49,-2.67,87,0.09,0.13,1.5,1.96],[1.52,-1.96,87,0.63,0.13,1.27,1.98],[1.44,-1.2,87,0.13,0.04,1.29,1.35],[1.59,-0.71,87,0.38,0.13,1.13,1.45],[1.62,-0.09,87,0.25,0.13,0.92,1.4],[1.64,0.29,87,0.13,0.13,0.82,1.28],[1.66,0.54,87,0.13,0.13,0.76,1.18],[1.67,0.79,87,0.13,0.13,0.76,1.06],[1.13,-3.1,87,0.05,0.04,1.67,1.8],[1.14,-2.94,87,0.13,0.05,1.67,2.01],[1.24,-2.69,87,0.13,0.13,1.79,1.85],[1.27,-1.94,87,0.63,0.13,1.26,1.97],[1.31,-1.2,87,0.13,0.13,1.04,1.75],[1.33,-0.82,87,0.25,0.13,0.92,1.68],[1.35,-0.45,87,0.13,0.13,0.89,1.55],[1.38,0.05,87,0.38,0.13,0.83,1.39],[1.41,0.55,87,0.13,0.13,0.8,1.18],[1.42,0.74,87,0.06,0.13,0.81,1.04],[0.98,-2.8,87,0.5,0.13,1.45,2.06],[1.03,-1.93,87,0.38,0.13,1.25,1.93],[1.06,-1.18,87,0.38,0.13,0.9,1.88],[1.1,-0.56,87,0.25,0.13,0,1.71],[1.12,-0.18,87,0.13,0.13,0,1.54],[1.13,0.07,87,0.13,0.13,0,1.3],[1.15,0.44,87,0.25,0.13,0.78,1.3],[1.17,0.74,87,0.05,0.13,0.82,1.02],[0.71,-3.16,87,0.12,0.13,1.57,2.06],[0.74,-2.54,87,0.5,0.13,1.37,2.06],[0.78,-1.92,87,0.13,0.13,1.61,1.85],[0.79,-1.67,87,0.13,0.13,1.09,1.73],[0.81,-1.17,87,0.38,0.13,0.88,1.88],[0.84,-0.67,87,0.13,0.13,0,1.85],[0.86,-0.3,87,0.25,0.13,0,1.65],[0.89,0.2,87,0.25,0.13,0,1.52],[0.91,0.58,87,0.13,0.13,0.72,1.21],[0.92,0.8,87,0.1,0.13,0.74,1.09],[0.58,-3.05,87,0.04,0.04,1.66,1.86],[0.49,-2.53,87,0.5,0.13,1.36,2.04],[0.53,-1.91,87,0.13,0.13,1.17,1.84],[0.57,-1.16,87,0.63,0.13,0.83,1.86],[0.6,-0.41,87,0.13,0.13,0,1.79],[0.62,-0.16,87,0.13,0.13,0,1.68],[0.64,0.22,87,0.25,0.13,0,1.58],[0.66,0.59,87,0.13,0.13,0.67,1.25],[0.67,0.84,87,0.13,0.13,0.67,1.09],[0.61,1,87,0.04,0.06,0.69,0.82],[0.34,-2.79,87,0.04,0.04,1.54,1.77],[0.25,-2.39,87,0.38,0.13,1.34,2],[0.32,-1.14,87,0.88,0.13,0.79,1.85],[0.37,-0.14,87,0.13,0.13,0.75,1.72],[0.39,0.23,87,0.25,0.13,0,1.65],[0.41,0.6,87,0.13,0.13,0.67,1.44],[0.42,0.85,87,0.13,0.13,0.68,1.08],[0.43,1,87,0.04,0.13,0.69,0.94],[0.1,-2.29,87,0.04,0.04,1.47,1.72],[0.07,-1.13,87,1.13,0.13,0.75,1.81],[0.13,0.12,87,0.13,0.13,0.72,1.64],[0.15,0.49,87,0.25,0.13,0.7,1.53],[0.17,0.87,87,0.13,0.13,0.71,1.36],[0.18,1.05,87,0.06,0.13,0.77,0.98],[-0.35,-3.33,87,0.04,0.08,2.04,2.1],[-0.23,-2.09,87,0.1,0.13,1.07,1.57],[-0.17,-0.87,87,1.13,0.13,0.71,1.75],[-0.11,0.38,87,0.13,0.13,0.7,1.61],[-0.09,0.63,87,0.13,0.13,0.68,1.47],[-0.08,0.88,87,0.13,0.13,0.68,1.37],[-0.07,1.13,87,0.13,0.13,0.7,1.23],[-0.17,1.27,87,0.04,0.04,0.84,0.9],[-0.55,-3.31,87,0.09,0.13,1.92,2.1],[-0.48,-2.05,87,0.08,0.13,1.1,1.56],[-0.47,-1.73,87,0.25,0.13,0.48,1.7],[-0.45,-1.35,87,0.13,0.13,0.6,1.7],[-0.4,-0.48,87,0.75,0.13,0.7,1.7],[-0.35,0.39,87,0.13,0.13,0.68,1.6],[-0.34,0.77,87,0.25,0.13,0.66,1.49],[-0.32,1.14,87,0.13,0.13,0.66,1.28],[-0.3,1.39,87,0.13,0.13,0.67,1.07],[-0.37,1.55,87,0.04,0.05,0.77,0.86],[-0.79,-3.21,87,0.2,0.13,1.76,2.07],[-0.81,-2.32,87,0.11,0.07,1.37,1.56],[-0.71,-1.59,87,0.63,0.13,0.46,1.68],[-0.64,-0.34,87,0.63,0.13,0.69,1.65],[-0.6,0.41,87,0.13,0.13,0.59,1.58],[-0.59,0.66,87,0.13,0.13,0,1.55],[-0.58,0.91,87,0.13,0.13,0.58,1.46],[-0.57,1.16,87,0.13,0.13,0.63,1.32],[-0.55,1.41,87,0.13,0.13,0.62,1.14],[-0.54,1.63,87,0.11,0.13,0.64,0.97],[-1.04,-3.17,87,0.23,0.13,1.62,2.02],[-1.04,-2.82,87,0.13,0.12,1.53,1.77],[-1.02,-2.57,87,0.13,0.12,1.4,1.66],[-0.99,-2.2,87,0.25,0.13,1.14,1.6],[-0.97,-1.7,87,0.25,0.13,0.5,1.59],[-0.95,-1.33,87,0.13,0.13,0.47,1.44],[-0.93,-1.08,87,0.13,0.13,0.44,1.6],[-0.9,-0.45,87,0.5,0.13,0.72,1.61],[-0.87,0.17,87,0.13,0.13,0.69,1.51],[-0.84,0.67,87,0.38,0.13,0,1.49],[-0.81,1.17,87,0.13,0.13,0,1.34],[-0.8,1.42,87,0.13,0.13,0.6,1.26],[-0.79,1.67,87,0.13,0.13,0.59,1.01],[-0.81,1.86,87,0.07,0.1,0.66,0.87],[-1.3,-3.28,87,0.1,0.13,1.59,1.94],[-1.29,-3.06,87,0.13,0.13,1.4,1.93],[-1.27,-2.81,87,0.13,0.13,1.28,1.79],[-1.25,-2.44,87,0.25,0.13,1.11,1.64],[-1.23,-1.94,87,0.25,0.13,1.02,1.54],[-1.2,-1.44,87,0.25,0.13,0.47,1.5],[-1.18,-1.06,87,0.13,0.13,0.45,1.38],[-1.17,-0.81,87,0.13,0.13,0.77,1.38],[-1.14,-0.19,87,0.5,0.13,0.7,1.5],[-1.09,0.68,87,0.38,0.13,0,1.45],[-1.06,1.31,87,0.25,0.13,0,1.33],[-1.04,1.68,87,0.13,0.13,0.57,1.15],[-1.03,1.93,87,0.13,0.13,0.57,0.87],[-1.1,2.09,87,0.04,0.04,0.61,0.77],[-1.55,-3.26,87,0.09,0.13,1.5,1.85],[-1.54,-3.05,87,0.13,0.13,1.34,1.86],[-1.52,-2.8,87,0.13,0.13,1.22,1.77],[-1.5,-2.42,87,0.25,0.13,1.04,1.61],[-1.47,-1.8,87,0.38,0.13,0.98,1.49],[-1.44,-1.18,87,0.25,0.13,0.81,1.36],[-1.39,-0.18,87,0.75,0.13,0.68,1.34],[-1.32,1.07,87,0.5,0.13,0,1.33],[-1.29,1.69,87,0.13,0.13,0.53,1.18],[-1.27,1.94,87,0.13,0.13,0.53,0.91],[-1.26,2.18,87,0.12,0.13,0.56,0.77],[-1.8,-3.22,87,0.07,0.13,1.44,1.73],[-1.79,-3.04,87,0.13,0.13,1.27,1.75],[-1.77,-2.79,87,0.13,0.13,1.15,1.68],[-1.76,-2.54,87,0.13,0.13,1.04,1.61],[-1.74,-2.16,87,0.25,0.13,1.02,1.47],[-1.68,-1.79,87,0.13,0.09,1.05,1.34],[-1.6,-1.42,87,0.25,0.04,0.99,1.11],[-1.61,-0.9,87,0.27,0.07,0.82,1.04],[-1.53,0,87,0.09,0.04,0.88,1],[-1.6,0.58,87,0.5,0.13,0.61,1.15],[-1.56,1.21,87,0.13,0.13,0,1.2],[-1.54,1.58,87,0.25,0.13,0.49,1.17],[-1.52,2.08,87,0.25,0.13,0.49,0.91],[-1.52,2.41,87,0.08,0.11,0.51,0.68],[-1.96,-3.17,87,0.04,0.05,1.4,1.54],[-2.04,-3.02,87,0.13,0.13,1.2,1.63],[-2.02,-2.77,87,0.13,0.13,1.09,1.59],[-2.01,-2.52,87,0.13,0.13,0.98,1.51],[-1.99,-2.19,87,0.21,0.13,1,1.36],[-1.76,0.52,87,0.08,0.04,0.82,0.94],[-1.81,1.35,87,0.75,0.13,0.45,0.98],[-1.75,2.35,87,0.25,0.13,0.44,0.81],[-1.8,2.64,87,0.05,0.07,0.46,0.59],[-2.27,-2.96,87,0.08,0.12,1.17,1.47],[-2.27,-2.64,87,0.25,0.13,0.93,1.48],[-2.25,-2.29,87,0.1,0.13,0.95,1.25],[-2.04,1.74,87,0.63,0.13,0.44,0.84],[-1.99,2.61,87,0.25,0.13,0.42,0.74],[-2.09,2.88,87,0.04,0.04,0.42,0.5],[-2.52,-2.73,87,0.11,0.13,0.97,1.3],[-2.51,-2.5,87,0.13,0.13,0.85,1.26],[-2.5,-2.32,87,0.05,0.13,0.86,1.13],[-2.26,2.33,87,0.55,0.13,0.38,0.7],[-2.22,2.98,87,0.11,0.13,0.37,0.55],[-2.75,-2.39,87,0.22,0.13,0.75,1.09],[-2.48,2.79,87,0.35,0.13,0.33,0.56],[-2.48,3.21,87,0.08,0.11,0.32,0.42],[-2.93,-2.2,87,0.11,0.07,0.68,0.86],[-2.98,-2.08,87,0.04,0.04,0.68,0.74],[-2.65,3.22,87,0.18,0.07,0.3,0.4]],"B01":[[0,0.05,152,0.8,0.49,0,1]],"B02":[[-0.01,-0.01,168,0.68,0.47,0,0.12],[-0.02,-0.03,168,0.68,0.49,0.12,0.36],[-0.03,-0.01,168,0.64,0.47,0.36,0.48],[0,0.01,46,0.52,0.49,0.48,1.45],[0,0.02,37,0.56,0.51,1.45,1.57],[-0.17,-0.03,17,0.39,0.52,1.57,1.69],[0.39,0.06,17,0.18,0.44,1.57,1.69],[-0.12,-0.08,39,0.39,0.52,1.69,1.82],[0.35,0.2,39,0.17,0.44,1.69,1.82],[0.01,0.02,15,0.6,0.44,1.82,1.94],[0,0.01,23,0.56,0.44,1.94,2.06],[0,0.01,15,0.52,0.42,2.06,2.18],[0.02,0.02,36,0.31,0.3,2.18,2.3]],"B03":[[-0.01,-0.02,169,1.36,0.25,0,0.3],[-0.04,-0.02,169,1.32,0.2,0.3,0.6],[-0.05,-0.01,169,1.28,0.16,0.6,0.9],[-0.09,-0.01,169,1.24,0.16,0.9,1.2]],"C01":[[-0.24,0.11,117,0.41,0.32,0,0.6],[-0.24,0.12,19,0.29,0.29,0.6,0.9],[-0.32,0.11,113,0.2,0.2,0.9,1.2],[-0.3,0.16,3,0.29,0.2,1.2,2.1],[-0.34,0.09,134,0.32,0.2,2.1,2.4],[-0.19,0.03,154,0.37,0.2,2.4,2.7],[0.5,-0.26,164,0.18,0.12,2.76,3],[-0.02,-0.03,164,0.38,0.2,2.7,3],[0.46,-0.23,163,0.18,0.12,3,3.3],[-0.01,0,163,0.34,0.2,3,3.3],[0.12,-0.08,142,0.37,0.16,3.3,3.6]],"D02":[[-0.01,0.03,27,0.32,0.2,0,0.35],[0,0.02,27,0.29,0.16,0.35,0.7],[0.02,0,0,0.2,0.08,0.7,2.1],[0,-0.02,172,0.2,0.08,2.1,3.15],[0.14,0.01,1,0.16,0.05,3.15,3.5]]};
const NAC={doors:[],portals:[],shell:[],mm:[],cd:0};
const glbExists=(url,cb)=>{if(!gltfLoader)return;opcHas(url,()=>cb())};
function nacPip(x,z,pts){let ins=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const [xi,zi]=pts[i],[xj,zj]=pts[j];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)ins=!ins}return ins}
// muitas caixas num desenho só (uv no mundo: a textura de painel não estica)
function nacBoxGeo(L,bottom){const pos=[],nor=[],uv=[],idx=[[],[],[]];let v=0;
  for(const [x0,y0,z0,x1,y1,z1] of L){
    for(const [n,c] of [...(bottom&&y0>.01?[[[0,-1,0],[[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]]]]:[]),[[1,0,0],[[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1]]],[[-1,0,0],[[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]]],[[0,1,0],[[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]]],
      [[0,0,1],[[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]]],[[0,0,-1],[[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0]]]]){
      const gi=n[1]>0?1:n[1]<0?2:0;for(const p of c){pos.push(p[0],p[1],p[2]);nor.push(n[0],n[1],n[2]);const X=p[0]+90,Z=p[2]+39;uv.push(gi?X/4:(n[0]?Z:X)/4.5,gi?Z/4:1-p[1]/4.5)}idx[gi].push(v,v+1,v+2,v,v+2,v+3);v+=4}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(idx[0].concat(idx[1],idx[2]));g.addGroup(0,idx[0].length,0);g.addGroup(idx[0].length,idx[1].length,1);g.addGroup(idx[0].length+idx[1].length,idx[2].length,2);g.computeBoundingSphere();return g}
// caixas giradas num desenho só: cada item [ax,az,bx,bz,nx,nz,th,y0,y1] = face a→b na linha da planta, espessura th para o lado n
function nacObbGeo(L,bottom){const pos=[],nor=[],uv=[],idx=[[],[],[]];let v=0;
  const quad=(P,n,gi,U)=>{for(let k=0;k<4;k++){const p=P[k];pos.push(p[0],p[1],p[2]);nor.push(n[0],n[1],n[2]);uv.push(...U(p))}idx[gi].push(v,v+1,v+2,v,v+2,v+3);v+=4};
  for(const [ax,az,bx,bz,nx,nz,th,y0,y1] of L){const C=[[ax,az],[bx,bz],[bx+nx*th,bz+nz*th],[ax+nx*th,az+nz*th]],mx=(ax+bx)/2+nx*th/2,mz=(az+bz)/2+nz*th/2;
    for(let i=0;i<4;i++){const p=C[i],q=C[(i+1)%4],l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(l<1e-4)continue;const ex=(q[0]-p[0])/l,ez=(q[1]-p[1])/l;let fx=ez,fz=-ex;if((p[0]+q[0])/2*fx+(p[1]+q[1])/2*fz-(mx*fx+mz*fz)<0){fx=-fx;fz=-fz}
      const P=fx*(q[1]-p[1])-fz*(q[0]-p[0])<0?[[p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]]]:[[q[0],y0,q[1]],[p[0],y0,p[1]],[p[0],y1,p[1]],[q[0],y1,q[1]]];
      const tx=-fz,tz=fx;quad(P,[fx,0,fz],0,p_=>[((p_[0]+90)*tx+(p_[2]+39)*tz)/4.5,1-p_[1]/4.5])}
    const top=C.map(([x,z])=>[x,y1,z]),bot=C.map(([x,z])=>[x,y0,z]),cw=(C[1][0]-C[0][0])*(C[2][1]-C[0][1])-(C[1][1]-C[0][1])*(C[2][0]-C[0][0])>0;
    const T_=cw?top.slice().reverse():top,B_=cw?bot:bot.slice().reverse();quad(T_,[0,1,0],1,p_=>[(p_[0]+90)/4,(p_[2]+39)/4]);if(bottom&&y0>.01)quad(B_,[0,-1,0],2,p_=>[(p_[0]+90)/4,(p_[2]+39)/4])}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(idx[0].concat(idx[1],idx[2]));g.addGroup(0,idx[0].length,0);g.addGroup(idx[0].length,idx[1].length,1);g.addGroup(idx[0].length+idx[1].length,idx[2].length,2);g.computeBoundingSphere();return g}
function nacObb(q,mt,nb){const [ax,az,bx,bz,nx,nz,th,y0,y1]=q,L=Math.hypot(bx-ax,bz-az);return obb((ax+bx)/2+nx*th/2,(az+bz)/2+nz*th/2,Math.atan2(bz-az,bx-ax),L/2,th/2,y0,y1,mt,nb)}
// texturas do dono (img/nacar, 1024 px, cor base sRGB); UV em metros da planta V4 conforme Nacar_V4_Texturas.json
const NACTEX={};function nacTex(n,ws,wt){const k=n+ws+wt;if(NACTEX[k])return NACTEX[k];const t=new T.TextureLoader().load('img/nacar/Nacar_'+n+'.jpg');t.encoding=T.sRGBEncoding;t.flipY=false;t.wrapS=ws;t.wrapT=wt;t.anisotropy=4;return NACTEX[k]=t}
function nacPanelTex(base,line,glow){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle=base;g.fillRect(0,0,128,128);g.strokeStyle=line;g.lineWidth=3;g.strokeRect(2,2,124,124);g.lineWidth=1.5;g.beginPath();g.moveTo(0,64);g.lineTo(128,64);g.moveTo(64,0);g.lineTo(64,64);g.stroke();
  if(glow){g.fillStyle=glow;g.fillRect(8,96,112,4)}const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.encoding=T.sRGBEncoding;return t}
/* ----- artes opcionais (o dono manda depois): lista central, procura sem 404 e troca automática -----
   models/opcionais.json lista os arquivos que existem nas pastas de arte (gerado por tools/opcionais.py).
   Sem o manifesto, cai para um HEAD por arquivo (uma vez só). Até o arquivo chegar, fica o substituto procedural. */
const ARTE_OPC={
  nacT06:['img/nacar/Nacar_T06_Tela_Holografica.jpg','img/nacar/Nacar_T06_Tela_Holografica.png'],
  nacT07:['img/nacar/Nacar_T07_Navegacao.jpg','img/nacar/Nacar_T07_Navegacao.png'],
  nacT08:['img/nacar/Nacar_T08_Armas_Frota.jpg','img/nacar/Nacar_T08_Armas_Frota.png'],
  nacT09:['img/nacar/Nacar_T09_Rachaduras.png'],
  nacT10:['img/nacar/Nacar_T10_Janela_Vidro.png'],
  vesT05:['img/vespera/Vespera_T05_Rachaduras.png'],
  nacN01:['models/nacar/Nacar_N01_Nave_Soldados.glb'],
  vesN02:['models/vespera/Vespera_N02_Nave_Alien.glb'],
  nacJ01:['models/nacar/Nacar_J01_Janela.glb'],
  nacJ02:['models/nacar/Nacar_J02_Bico.glb'],
  nacJ03:['models/nacar/Nacar_J03_Telao.glb'],
  nacJ04:['models/nacar/Nacar_J04_Barreira.glb'],
  // Ruptura (relatorios/ruptura/pedidos_arte.md): entram sozinhas quando o arquivo existir
  rupT01:['img/ruptura/Ruptura_T01_Destrocos.jpg','img/ruptura/Ruptura_T01_Destrocos.png'],rupT02:['img/ruptura/Ruptura_T02_Rocha.jpg','img/ruptura/Ruptura_T02_Rocha.png'],
  rupT03:['img/ruptura/Ruptura_T03_Madeira.jpg','img/ruptura/Ruptura_T03_Madeira.png'],rupT04:['img/ruptura/Ruptura_T04_Campo.png'],rupT05:['img/ruptura/Ruptura_T05_Borda_Rasgada.jpg','img/ruptura/Ruptura_T05_Borda_Rasgada.png']};
// giro extra (graus em Y) de cada modelo, se a rampa/frente vier do lado errado
const ARTE_GIRO={nacN01:0,vesN02:0,nacJ01:0,nacJ02:0,nacJ03:0,nacJ04:0};
const OPC={st:0,set:null,cb:[],head:{}};
function opcLoad(cb){if(OPC.st===2){cb();return}OPC.cb.push(cb);if(OPC.st)return;OPC.st=1;
  const done=s=>{OPC.set=s;OPC.st=2;for(const f of OPC.cb)f();OPC.cb=[]};
  if(!window.fetch){done(new Set());return}
  fetch('models/opcionais.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(j=>done(j&&Array.isArray(j.arquivos)?new Set(j.arquivos):null)).catch(()=>done(null))}
// cb(url) se o arquivo existir (manifesto; sem manifesto, HEAD uma vez por arquivo)
function opcHas(url,cb){opcLoad(()=>{if(OPC.set){if(OPC.set.has(url))cb(url);return}
  let p=OPC.head[url];if(!p)p=OPC.head[url]=fetch(url,{method:'HEAD'}).then(r=>r.ok).catch(()=>false);p.then(ok=>{if(ok)cb(url)})})}
// primeiro arquivo da lista que existir
function opcFirst(key,cb){const L=ARTE_OPC[key]||[];opcLoad(()=>{if(OPC.set){const u=L.find(u=>OPC.set.has(u));if(u)cb(u);return}
  let i=0;const next=()=>{if(i>=L.length)return;const u=L[i++];let p=OPC.head[u];if(!p)p=OPC.head[u]=fetch(u,{method:'HEAD'}).then(r=>r.ok).catch(()=>false);p.then(ok=>ok?cb(u):next())};next()})}
// textura opcional: troca o .map (ou outro campo) do material quando o arquivo existir
function opcTex(key,mat,o){o=o||{};const w0=world;opcFirst(key,url=>new T.TextureLoader().load(url,t=>{if(world!==w0&&!o.keep)return;t.encoding=T.sRGBEncoding;const old=mat[o.prop||'map'];
  if(old){t.wrapS=old.wrapS;t.wrapT=old.wrapT;t.repeat.copy(old.repeat);t.offset.copy(old.offset);t.flipY=old.flipY}t.anisotropy=4;mat[o.prop||'map']=t;mat.needsUpdate=true;if(o.onload)o.onload(t)}))}
// modelo opcional: encaixa na caixa (comprimento L em x, altura H, largura W em z), base no y 0 do grupo; esconde o substituto (userData.proc)
function opcGlb(key,g,L,H,W,o){o=o||{};const w0=world;if(!gltfLoader)return;opcFirst(key,url=>gltfLoader.load(url,gl=>{if(world!==w0)return;const m=gl.scene;m.traverse(q=>{if(q.isMesh&&q.material){if(q.material.map)q.material.map.encoding=T.sRGBEncoding;q.material.side=T.DoubleSide}});
  const piv=new T.Group();piv.add(m);piv.rotation.y=(ARTE_GIRO[key]||0)*Math.PI/180;let bb=new T.Box3().setFromObject(piv),sz=bb.getSize(new T.Vector3());if(o.long&&sz.z>sz.x){piv.rotation.y+=Math.PI/2;bb=new T.Box3().setFromObject(piv);sz=bb.getSize(new T.Vector3())}
  const k=o.stretch?null:Math.min(L/Math.max(sz.x,1e-3),H/Math.max(sz.y,1e-3),W/Math.max(sz.z,1e-3)),sx=k||L/sz.x,sy=k||H/sz.y,sz_=k||W/sz.z,c=bb.getCenter(new T.Vector3()),w=new T.Group();
  w.add(piv);piv.position.set(-c.x,-bb.min.y,-c.z);w.scale.set(sx,sy,sz_);w.position.y=o.dy||0;if(o.ro!=null)m.traverse(q=>{if(q.isMesh)q.renderOrder=o.ro});g.add(w);for(const q of g.children)if(q.userData.proc)q.visible=false;if(o.onload)o.onload(w)},undefined,()=>{}))}
// junta várias geometrias (cada uma com sua matriz) numa só: [[geo, matrix?], ...]
function mergeGeos(list){const pos=[],nor=[],uv=[];for(const [g0,mx] of list){let g=g0.index?g0.toNonIndexed():g0.clone();if(mx)g.applyMatrix4(mx);if(!g.attributes.normal)g.computeVertexNormals();
    const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;for(let i=0;i<p.count;i++){pos.push(p.getX(i),p.getY(i),p.getZ(i));nor.push(n.getX(i),n.getY(i),n.getZ(i));uv.push(u?u.getX(i):0,u?u.getY(i):0)}g.dispose()}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeBoundingSphere();return g}
// "kit" para montar objetos por material e no fim fazer um desenho por material
function kitNew(){const K={L:new Map(),add(mat,geo,x,y,z,rx,ry,rz,sx,sy,sz){const o=new T.Object3D();o.position.set(x||0,y||0,z||0);o.rotation.set(rx||0,ry||0,rz||0);o.scale.set(sx||1,sy==null?(sx||1):sy,sz==null?(sx||1):sz);o.updateMatrix();
    let l=K.L.get(mat);if(!l){l=[];K.L.set(mat,l)}l.push([geo,o.matrix.clone()]);return K},
  box(mat,w,h,d,x,y,z,rx,ry,rz){return K.add(mat,boxGeo(w,h,d),x,y,z,rx,ry,rz)},
  build(parent,proc){const out=[];for(const [mat,l] of K.L){const m=new T.Mesh(mergeGeos(l),mat);if(proc)m.userData.proc=1;parent.add(m);out.push(m)}return out}};return K}
/* ----- Nácar por fora: casco em bico, janelas, telão da cabine e brecha dos soldados -----
   Casco = fecho convexo da planta (afastado NAC_T da borda do piso) + ponta do bico (proa em −X). As paredes cheias da planta são cortadas no casco;
   como o casco é convexo, uma janela nunca enxerga outra por fora (a reta entre dois pontos do casco passa por dentro, pelas paredes cheias). */
const NAC_T=.9,NAC_NOSE=-58.9,NAC_CANOPY=-50.4,NAC_TIP=[-79,0],NAC_Y=[-.5,9.3],NAC_RIDGE=[15.5,-7.5];
// p: ponto da parede do lado de dentro (na linha do piso); n: direção para fora; w: largura; y: [peitoril, topo]
const NAC_JANELAS=[
  {id:'Cabine (panorâmica, frente)',p:[-58.3,.3],n:[-1,0],w:7.4,y:[.45,8.4],pan:1},
  {id:'Cabine (panorâmica, diagonal de cima)',p:[-54.55,-6.65],n:[-.655,-.756],w:8.6,y:[.45,8.4],pan:1},
  {id:'Cabine (panorâmica, diagonal de baixo)',p:[-55.3,6.33],n:[-.615,.789],w:6.6,y:[.45,8.4],pan:1},
  {id:'Estratégia 1',p:[-9.2,-34.3],n:[0,-1],w:3.6,y:[.9,4.4]},
  {id:'Estratégia 2',p:[.6,-34.3],n:[0,-1],w:3.6,y:[.9,4.4]},
  {id:'Sala de chegada P1',p:[-36.9,-29.7],n:[0,-1],w:2.8,y:[.9,4.2]},
  {id:'Sala do portal P2',p:[-27.4,-32],n:[0,-1],w:2.8,y:[.9,4.2]},
  {id:'Sala de chegada P2',p:[25.5,-33.7],n:[0,-1],w:2.8,y:[.9,4.2]},
  {id:'Corredor da Pista (diagonal)',p:[63.44,11.74],n:[.7071,.7071],w:3.4,y:[.9,4.4]},
  {id:'Corredor da Brecha',p:[-24.5,29.5],n:[0,1],w:3.4,y:[.9,4.4]},
  {id:'Long A (diagonal)',p:[-35.6,25.1],n:[-.6911,.7227],w:3.2,y:[.9,4.4]}];
const NACP={hull:[],tip:0};
function pHull(pts){pts=pts.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),lo=[],up=[];
  for(const p of pts){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p)}
  for(let i=pts.length-1;i>=0;i--){const p=pts[i];while(up.length>=2&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p)}return lo.slice(0,-1).concat(up.slice(0,-1))}
function pCen(P){let x=0,z=0;for(const p of P){x+=p[0];z+=p[1]}return [x/P.length,z/P.length]}
// normal para fora da aresta i (polígono convexo)
function pNrm(P,i){const a=P[i],b=P[(i+1)%P.length],c=pCen(P);let nx=b[1]-a[1],nz=-(b[0]-a[0]);const L=Math.hypot(nx,nz)||1;nx/=L;nz/=L;if(nx*((a[0]+b[0])/2-c[0])+nz*((a[1]+b[1])/2-c[1])<0){nx=-nx;nz=-nz}return [nx,nz]}
function pOffset(P,d){const N=P.length,L=[];for(let i=0;i<N;i++){const n=pNrm(P,i);L.push([n[0],n[1],n[0]*P[i][0]+n[1]*P[i][1]+d])}
  const out=[];for(let i=0;i<N;i++){const A=L[(i-1+N)%N],B=L[i],det=A[0]*B[1]-A[1]*B[0];if(Math.abs(det)<1e-9){const n=pNrm(P,i);out.push([P[i][0]+n[0]*d,P[i][1]+n[1]*d]);continue}
    out.push([(A[2]*B[1]-A[1]*B[2])/det,(A[0]*B[2]-A[2]*B[0])/det])}return out}
function pSimplify(P){P=P.slice();let ch=true;while(ch&&P.length>3){ch=false;for(let i=0;i<P.length;i++){const a=P[(i-1+P.length)%P.length],b=P[i],c=P[(i+1)%P.length];
    const a1=Math.atan2(b[1]-a[1],b[0]-a[0]),a2=Math.atan2(c[1]-b[1],c[0]-b[0]);let t=Math.abs(a2-a1);if(t>Math.PI)t=2*Math.PI-t;
    if(t<.035||Math.hypot(c[0]-b[0],c[1]-b[1])<.35){P.splice(i,1);ch=true;break}}}return P}
// recorta o polígono convexo pelo semiplano a·x + b·z + c ≥ 0
function pClip(P,a,b,c){const out=[],f=p=>a*p[0]+b*p[1]+c;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length],fp=f(p),fq=f(q);if(fp>=0)out.push(p);if((fp>=0)!==(fq>=0)){const t=fp/(fp-fq);out.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])}}return out}
// faixa de x do polígono numa linha z (ou numa faixa z0..z1)
function pLineX(P,z){let lo=1e9,hi=-1e9;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];if((a[1]-z)*(b[1]-z)>0)continue;if(a[1]===b[1]){lo=Math.min(lo,a[0],b[0]);hi=Math.max(hi,a[0],b[0]);continue}const x=a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1]);lo=Math.min(lo,x);hi=Math.max(hi,x)}return lo<=hi?[lo,hi]:null}
function pBandX(P,z0,z1){const Q=pClip(pClip(P,0,1,-z0),0,-1,z1);if(Q.length<3)return null;let lo=1e9,hi=-1e9;for(const p of Q){lo=Math.min(lo,p[0]);hi=Math.max(hi,p[0])}return [lo,hi]}
// distância do ponto (dentro) até sair do polígono convexo na direção d
function pRayOut(P,o,d){let t=1e9;for(let i=0;i<P.length;i++){const n=pNrm(P,i),nd=n[0]*d[0]+n[1]*d[1];if(nd<=1e-9)continue;const k=(n[0]*(P[i][0]-o[0])+n[1]*(P[i][1]-o[1]))/nd;if(k<t)t=k}return t}
// trecho (t0..t1) do segmento a→b dentro do polígono convexo
function pSegIn(P,a,b){let t0=0,t1=1;const dx=b[0]-a[0],dz=b[1]-a[1];for(let i=0;i<P.length;i++){const n=pNrm(P,i),num=n[0]*(P[i][0]-a[0])+n[1]*(P[i][1]-a[1]),den=n[0]*dx+n[1]*dz;
    if(Math.abs(den)<1e-9){if(num<0)return null;continue}const t=num/den;if(den>0)t1=Math.min(t1,t);else t0=Math.max(t0,t);if(t0>t1)return null}return [t0,t1]}
function pIn(P,x,z){for(let i=0;i<P.length;i++){const n=pNrm(P,i);if(n[0]*(x-P[i][0])+n[1]*(z-P[i][1])>1e-6)return false}return true}
// prepara casco, janelas e as paredes já cortadas (chamado no começo do buildNacar)
function nacCasco(D){
  const H=pSimplify(pOffset(pHull(D.piso[0].e.concat([NAC_TIP])),NAC_T));NACP.hull=H;
  // face de dentro de cada janela: raio do piso para fora contra as paredes da planta
  const walls=D.boxes.filter(b=>b[6]==='wall').map(b=>({minX:b[0],minY:b[1],minZ:b[2],maxX:b[3],maxY:b[4],maxZ:b[5]})).concat((D.diag||[]).filter(q=>q[9]!=='balc').map(q=>nacObb(q.slice(0,9),'wall')));
  const wins=[];
  for(const J of NAC_JANELAS){const [nx,nz]=J.n,ax=-nz,az=nx,ym=(J.y[0]+J.y[1])/2,o={x:J.p[0]-nx*.6,y:ym,z:J.p[1]-nz*.6},d={x:nx,y:0,z:nz};let t=3;
    for(const b of walls){const k=rayBox(o,d,b);if(k>0&&k<t)t=k}const f=[o.x+nx*t,o.z+nz*t],dep=Math.max(.3,pRayOut(H,f,J.n)),e=J.pan?1.7:dep+.35,hw=J.w/2;
    const Q=[[f[0]+ax*hw-nx*.03,f[1]+az*hw-nz*.03],[f[0]-ax*hw-nx*.03,f[1]-az*hw-nz*.03],[f[0]-ax*hw+nx*e,f[1]-az*hw+nz*e],[f[0]+ax*hw+nx*e,f[1]+az*hw+nz*e]];
    wins.push({J,f,n:J.n,a:[ax,az],w:J.w,y0:J.y[0],y1:J.y[1],dep,Q,pan:J.pan})}
  // furos do casco que não são janela: saída da pista (popa) e o rombo da brecha (tapado pela chapa rasgada)
  const br=D.brecha,bx0=Math.min(br[0][0],br[1][0])-.05,bx1=Math.max(br[0][0],br[1][0])-.1,bz=br[0][1];
  const holes=wins.filter(w=>!w.pan).map(w=>({Q:w.Q,y0:w.y0,y1:w.y1})).concat([{Q:[[66,-4],[74,-4],[74,4],[66,4]],y0:0,y1:D.teto},{Q:[[-7.75,bz-1],[4.5,bz-1],[4.5,bz+3],[-7.75,bz+3]],y0:NAC_Y[0],y1:NAC_Y[1],brecha:1}]);
  // paredes cheias: em fatias de 0,25 m, cortadas no casco (−5 cm), no bico e nas janelas; depois junta as fatias iguais de novo
  // baias do bico: tudo que fica à frente de x = NAC_CANOPY e a mais de 0,65 m do piso sai (atrás dos vidros da cabine só fica o espaço até o bico de vidro)
  const FP=D.piso[0].e,floorX=z=>{const xs=[];for(let i=0,j=FP.length-1;i<FP.length;j=i++){const a=FP[j],b=FP[i];if((a[1]>z)!==(b[1]>z))xs.push(a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1]))}xs.sort((a,b)=>a-b);const out=[];for(let i=0;i+1<xs.length;i+=2)out.push([xs[i],xs[i+1]]);return out};
  const nbCut=(za,zb)=>{const keep=[];for(let zz=za-.65;zz<=zb+.65+1e-6;zz+=.1)for(const [a,b] of floorX(zz))keep.push([a-.65,b+.65]);keep.sort((p,q)=>p[0]-q[0]);
    let cut=[[-1e9,NAC_CANOPY]];for(const [a,b] of keep){const nc=[];for(const [c,d] of cut){if(b<=c||a>=d){nc.push([c,d]);continue}if(a>c)nc.push([c,a]);if(b<d)nc.push([b,d])}cut=nc}return cut};
  const rows=[];
  for(const b of D.boxes){if(b[6]!=='wall'){rows.push(b);continue}const [x0,y0,z0,x1,y1,z1]=b;
    for(let z=z0;z<z1-1e-6;z+=.25){const za=z,zb=Math.min(z1,z+.25),A=pLineX(H,za),B_=pLineX(H,zb);if(!A||!B_)continue;let lo=Math.max(x0,A[0]+.05,B_[0]+.05),hi=Math.min(x1,A[1]-.05,B_[1]-.05);if(hi-lo<.02)continue;
      let parts=[[lo,y0,hi,y1]];
      if(lo<NAC_CANOPY)for(const [c,d] of nbCut(za,zb)){const np=[];for(const p of parts){const [a,ya,cc,yc]=p;if(d<=a||c>=cc){np.push(p);continue}if(c>a+.02)np.push([a,ya,c,yc]);if(d<cc-.02)np.push([d,ya,cc,yc])}parts=np}
      for(const w of wins){const r=pBandX(w.Q,za,zb);if(!r)continue;const np=[];for(const p of parts){const [a,ya,c,yc]=p;if(r[1]<=a||r[0]>=c||yc<=w.y0||ya>=w.y1){np.push(p);continue}
          if(ya<w.y0)np.push([a,ya,c,w.y0]);if(yc>w.y1)np.push([a,w.y1,c,yc]);const m0=Math.max(ya,w.y0),m1=Math.min(yc,w.y1);if(r[0]>a+.02)np.push([a,m0,r[0],m1]);if(r[1]<c-.02)np.push([r[1],m0,c,m1])}parts=np}
      for(const [a,ya,c,yc] of parts)rows.push([a,ya,za,c,yc,zb,'wall'])}}
  rows.sort((p,q)=>p[6]<q[6]?-1:p[6]>q[6]?1:p[0]-q[0]||p[3]-q[3]||p[1]-q[1]||p[4]-q[4]||p[2]-q[2]);
  const boxesOut=[];let cur=null;for(const r of rows){if(cur&&r[6]==='wall'&&cur[6]==='wall'&&r[0]===cur[0]&&r[3]===cur[3]&&r[1]===cur[1]&&r[4]===cur[4]&&Math.abs(r[2]-cur[5])<1e-6){cur[5]=r[5];continue}cur=r.slice();boxesOut.push(cur)}
  // paredes diagonais: abre o vão da janela (janela na diagonal)
  const diag=[];for(const q of D.diag||[]){let parts=[q];
    for(const w of wins){const np=[];for(const p of parts){const [ax_,az_,bx_,bz_,nx,nz,th,y0,y1,k]=p,c=[(ax_+nx*th/2),(az_+nz*th/2)],e=[(bx_+nx*th/2),(bz_+nz*th/2)],s=k==='balc'?null:pSegIn(w.Q,c,e);
        if(!s||s[1]-s[0]<1e-3||y1<=w.y0||y0>=w.y1){np.push(p);continue}const P_=t=>[ax_+(bx_-ax_)*t,az_+(bz_-az_)*t],A=P_(s[0]),B_=P_(s[1]);
        if(s[0]>.002)np.push([ax_,az_,A[0],A[1],nx,nz,th,y0,y1,k]);if(s[1]<.998)np.push([B_[0],B_[1],bx_,bz_,nx,nz,th,y0,y1,k]);
        if(y0<w.y0)np.push([A[0],A[1],B_[0],B_[1],nx,nz,th,y0,w.y0,k]);if(y1>w.y1)np.push([A[0],A[1],B_[0],B_[1],nx,nz,th,w.y1,y1,k])}parts=np}
    for(const p of parts)diag.push(p)}
  NACP.wins=wins;NACP.holes=holes;
  return {H,wins,holes,boxes:boxesOut,diag}}
// textura do casco por fora (chapas roxas, rebites, friso verde)
function nacHullTex(){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#3a2a52';g.fillRect(0,0,256,256);
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){const v=(i*7+j*13)%5;g.fillStyle=['#3f2d5a','#36284c','#43315f','#3a2b55','#31243f'][v];g.fillRect(i*64+2,j*64+2,60,60)}
  g.strokeStyle='rgba(15,8,24,.9)';g.lineWidth=3;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*64,0);g.lineTo(i*64,256);g.moveTo(0,i*64);g.lineTo(256,i*64);g.stroke()}
  g.strokeStyle='rgba(170,140,230,.35)';g.lineWidth=1.5;for(let i=0;i<4;i++){g.beginPath();g.moveTo(i*64+3,3);g.lineTo(i*64+61,3);g.stroke()}
  g.fillStyle='rgba(200,180,255,.5)';for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(const [a,b] of [[8,8],[56,8],[8,56],[56,56]]){g.beginPath();g.arc(i*64+a,j*64+b,1.6,0,7);g.fill()}
  g.strokeStyle='rgba(90,240,255,.5)';g.lineWidth=2;g.beginPath();g.moveTo(140,30);g.lineTo(180,30);g.lineTo(196,46);g.stroke();
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.encoding=T.sRGBEncoding;t.anisotropy=4;return t}
// vidro procedural (depois Nacar_T10_Janela_Vidro.png): quase transparente, reflexos diagonais e borda brilhante
function nacGlassTex(){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='rgba(150,225,255,.10)';g.fillRect(0,0,256,256);
  const e=g.createLinearGradient(0,0,0,256);e.addColorStop(0,'rgba(190,240,255,.32)');e.addColorStop(.08,'rgba(190,240,255,0)');e.addColorStop(.92,'rgba(190,240,255,0)');e.addColorStop(1,'rgba(190,240,255,.32)');g.fillStyle=e;g.fillRect(0,0,256,256);
  g.save();g.translate(128,128);g.rotate(-.7);for(const [x,w,a] of [[-90,26,.22],[-55,9,.16],[40,18,.12],[70,6,.14]]){g.fillStyle=`rgba(235,250,255,${a})`;g.fillRect(x,-200,w,400)}g.restore();
  g.strokeStyle='rgba(255,255,255,.18)';g.lineWidth=1;for(const [x0,y0,x1,y1] of [[30,200,80,170],[180,60,215,40],[150,210,170,200]]){g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke()}
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t}
// casco: paredes verticais com os furos, chanfros em cima e embaixo; o bico (x < NAC_NOSE) é de vidro com nervuras
function nacHullBuild(C,TT){const H=C.H,xs=H.map(p=>p[0]),cx=(Math.min(...xs)+Math.max(...xs))/2,
    // bico: perto da ponta o casco abaixa (o topo desce de 9,3 para ~6,4 m), como uma ponta de flecha
    nf=x=>Math.pow(Math.min(1,Math.max(0,(NAC_NOSE-x)/(NAC_NOSE-NAC_TIP[0]))),1.2),ring=(p,y,kx,kz)=>{const f=nf(p[0]),yy=y>4.4?4.4+(y-4.4)*(1-.6*f):y<NAC_Y[0]?NAC_Y[0]+(y-NAC_Y[0])*(1-.7*f):y;return [cx+(p[0]-cx)*kx,yy,p[1]*kz]};
  const Y0=NAC_Y[0],Y1=NAC_Y[1],TOP=[11.2,.975,.84],BOT=[-3.4,.95,.72];
  const A=pClip(H,1,0,-NAC_CANOPY),Bn=pClip(H,-1,0,NAC_CANOPY);NACP.nose=Bn;
  const mk=()=>({pos:[],uv:[]}),G={hull:mk(),glass:mk()};
  const quad=(gg,a,b,c,d,ua,ub,va,vb)=>{gg.pos.push(...a,...b,...c,...a,...c,...d);gg.uv.push(ua,va,ub,va,ub,vb,ua,va,ub,vb,ua,vb)};
  const cut=(p,q)=>Math.abs(p[0]-NAC_CANOPY)<1e-4&&Math.abs(q[0]-NAC_CANOPY)<1e-4;
  const poly=(P,gg,glass)=>{let per=0;
    for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length],L=Math.hypot(q[0]-p[0],q[1]-p[1]);if(L<1e-4||cut(p,q)){per+=L;continue}
      // furos nesta aresta
      const hs=[];if(!glass)for(const h of C.holes){const s=pSegIn(h.Q,p,q);if(s&&s[1]-s[0]>1e-4)hs.push({u0:s[0]*L,u1:s[1]*L,y0:h.y0,y1:h.y1})}
      const br=[0,L];for(const h of hs)br.push(h.u0,h.u1);br.sort((a,b)=>a-b);
      const at=u=>[p[0]+(q[0]-p[0])*u/L,p[1]+(q[1]-p[1])*u/L];
      for(let k=0;k+1<br.length;k++){const ua=br[k],ub=br[k+1];if(ub-ua<1e-4)continue;const um=(ua+ub)/2;let segs=[[Y0,Y1]];
        for(const h of hs)if(h.u0<=um&&h.u1>=um){const ns=[];for(const [s0,s1] of segs){if(h.y1<=s0||h.y0>=s1){ns.push([s0,s1]);continue}if(h.y0>s0)ns.push([s0,h.y0]);if(h.y1<s1)ns.push([h.y1,s1])}segs=ns}
        const pa=at(ua),pb=at(ub);for(const [s0,s1] of segs)quad(gg,ring(pa,s0,1,1),ring(pb,s0,1,1),ring(pb,s1,1,1),ring(pa,s1,1,1),(per+ua)/9,(per+ub)/9,s0/9,s1/9)}
      // chanfros
      const t0=ring(p,Y1,1,1),t1=ring(q,Y1,1,1),t2=ring(q,TOP[0],TOP[1],TOP[2]),t3=ring(p,TOP[0],TOP[1],TOP[2]);quad(gg,t0,t1,t2,t3,per/9,(per+L)/9,Y1/9,(Y1+2)/9);
      const b0=ring(p,BOT[0],BOT[1],BOT[2]),b1=ring(q,BOT[0],BOT[1],BOT[2]);quad(glass?G.hull:gg,b0,b1,ring(q,Y0,1,1),ring(p,Y0,1,1),per/9,(per+L)/9,-.4,Y0/9);per+=L}
    // tampas (leque: convexo)
    const c=pCen(Bn.length>=3&&P===Bn?P:H),ct=ring(c,P===Bn?TOP[0]+1.5:NAC_RIDGE[0],TOP[1],TOP[2]),cb=ring(c,P===Bn?BOT[0]-1:NAC_RIDGE[1],BOT[1],BOT[2]);
    for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length],a=ring(p,TOP[0],TOP[1],TOP[2]),b=ring(q,TOP[0],TOP[1],TOP[2]);gg.pos.push(...ct,...a,...b);gg.uv.push(ct[0]/12,ct[2]/12,a[0]/12,a[2]/12,b[0]/12,b[2]/12);
      const a2=ring(p,BOT[0],BOT[1],BOT[2]),b2=ring(q,BOT[0],BOT[1],BOT[2]);G.hull.pos.push(...cb,...b2,...a2);G.hull.uv.push(cb[0]/12,cb[2]/12,b2[0]/12,b2[2]/12,a2[0]/12,a2[2]/12)}};
  poly(A,G.hull,false);if(Bn.length>=3)poly(Bn,G.glass,true);
  const geo=gg=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(gg.pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(gg.uv,2));g.computeVertexNormals();g.computeBoundingSphere();return g};
  const hullM=new T.MeshStandardMaterial({map:nacHullTex(),roughness:.5,metalness:.35,side:T.DoubleSide,emissive:0x1a1030,emissiveIntensity:.6});
  const out={hullM,cx,ring,A,Bn,TOP,BOT};
  const hm=new T.Mesh(geo(G.hull),hullM);hm.userData.casco=1;world.add(hm);NAC.shell.push(hm);out.hull=hm;
  const gm=new T.MeshBasicMaterial({color:0xa8ecff,map:nacGlassTex(),transparent:true,opacity:.55,side:T.DoubleSide,depthWrite:false});gm.map.wrapS=gm.map.wrapT=T.RepeatWrapping;gm.map.repeat.set(1/3,1/3);
  const glm=new T.Mesh(geo(G.glass),gm);glm.renderOrder=2;world.add(glm);out.canopy=glm;opcTex('nacT10',gm);
  // nervuras do bico, friso de luz em volta, motores, asas e barbatana (um desenho por material)
  const K=kitNew(),lime=new T.MeshBasicMaterial({color:0x9cff4a}),cyan=new T.MeshBasicMaterial({color:0x5af0ff}),glowM=new T.MeshBasicMaterial(Object.assign({color:0x7cf0ff,opacity:.55,side:T.DoubleSide},ADD));
  const bar=(mat,a,b,r)=>{const d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),L=d.length();if(L<.01)return;const o=new T.Object3D();o.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());o.scale.set(r,L,r);o.updateMatrix();
    let l=K.L.get(mat);if(!l){l=[];K.L.set(mat,l)}l.push([NAC_BARGEO,o.matrix.clone()])};
  const rib=new T.MeshStandardMaterial({color:0x5a3f86,roughness:.4,metalness:.5});
  if(Bn.length>=3)for(let i=0;i<Bn.length;i++){const p=Bn[i],q=Bn[(i+1)%Bn.length];if(!cut(p,q)){bar(rib,ring(p,Y1,1,1),ring(q,Y1,1,1),.16);bar(rib,ring(p,Y0+.3,1,1),ring(q,Y0+.3,1,1),.16);bar(rib,ring(p,TOP[0],TOP[1],TOP[2]),ring(q,TOP[0],TOP[1],TOP[2]),.14);
      for(const f of [.33,.66]){const m=[p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f];bar(rib,ring(m,Y0,1,1),ring(m,Y1,1,1),.1);bar(rib,ring(m,Y1,1,1),ring(m,TOP[0],TOP[1],TOP[2]),.1)}}
    bar(rib,ring(p,Y0,1,1),ring(p,Y1,1,1),.2);bar(rib,ring(p,Y1,1,1),ring(p,TOP[0],TOP[1],TOP[2]),.18)}
  // friso verde em volta (por fora, a 4,6 m), com falhas nos furos
  for(let i=0;i<A.length;i++){const p=A[i],q=A[(i+1)%A.length];if(cut(p,q))continue;const n=pNrm(A,i),L=Math.hypot(q[0]-p[0],q[1]-p[1]);let s=[[0,1]];
    for(const h of C.holes){if(h.y0>4.7||h.y1<4.5)continue;const r=pSegIn(h.Q,p,q);if(!r)continue;const ns=[];for(const [a,b] of s){if(r[1]<=a||r[0]>=b){ns.push([a,b]);continue}if(r[0]>a)ns.push([a,r[0]]);if(r[1]<b)ns.push([r[1],b])}s=ns}
    for(const [a,b] of s){if((b-a)*L<.2)continue;const P_=t=>[p[0]+(q[0]-p[0])*t+n[0]*.06,4.6,p[1]+(q[1]-p[1])*t+n[1]*.06];bar(lime,P_(a),P_(b),.07)}}
  // motores da popa (gôndolas presas no casco por pilares) e asas em lâmina
  const xmax=Math.max(...xs),body=new T.MeshStandardMaterial({color:0x4a3570,roughness:.45,metalness:.45,map:hullM.map});
  for(const s of [-1,1]){const zc=s*21,ln=30,x0=xmax-ln+9,R_=4.4;K.add(body,NAC_CYL,x0+ln/2,4.2,zc,0,0,Math.PI/2,R_,ln,R_);K.add(body,NAC_CONE,x0-2.8,4.2,zc,0,0,Math.PI/2,R_,5.6,R_);
    K.add(rib,NAC_CYL,x0+ln+.4,4.2,zc,0,0,Math.PI/2,R_*1.12,1.4,R_*1.12);K.add(glowM,NAC_DISC,x0+ln+1.15,4.2,zc,0,Math.PI/2,0,R_*.92,R_*.92,1);K.add(cyan,NAC_DISC,x0+ln+1.1,4.2,zc,0,Math.PI/2,0,R_*.5,R_*.5,1);
    for(const k of [0,1,2,3])K.box(lime,ln*.6,.16,.16,x0+ln*.5,4.2+R_*1.01*Math.cos(k*1.57+.78),zc+R_*1.01*Math.sin(k*1.57+.78));
    // asa: lâmina afiada para trás (como no telão), com a raiz 0,6 m para dentro da borda do casco (não entra em sala nenhuma)
    {const zh=x=>s*(pRayOut(H,[x,0],[0,s])-.6),xa=30,xb=52,R1=[xa,zh(xa)],R2=[xb,zh(xb)],T1=[xb+22,R2[1]+s*19],T2=[xb+10,R2[1]+s*17],yw=4.2,th=.25,P_=[R1,T1,T2,R2];
     const pos=[],tri=(a,b,c,y)=>pos.push(a[0],y,a[1],b[0],y,b[1],c[0],y,c[1]);for(const y of [yw-th,yw+th]){tri(P_[0],P_[1],P_[2],y);tri(P_[0],P_[2],P_[3],y)}
     for(let k=0;k<4;k++){const a=P_[k],b=P_[(k+1)%4];pos.push(a[0],yw-th,a[1],b[0],yw-th,b[1],b[0],yw+th,b[1],a[0],yw-th,a[1],b[0],yw+th,b[1],a[0],yw+th,a[1])}
     const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(pos.filter((_,i)=>i%3!==1).map(v=>v/10),2));g.computeVertexNormals();K.L.get(body).push([g,null]);
     bar(lime,[T1[0],yw+th+.05,T1[1]],[R1[0],yw+th+.05,R1[1]],.13);bar(lime,[T1[0],yw+th+.05,T1[1]],[T2[0],yw+th+.05,T2[1]],.13)}}
  // barbatana nas costas e antena
  {const sh=new T.Shape([new T.Vector2(0,0),new T.Vector2(26,0),new T.Vector2(30,7),new T.Vector2(20,6.2)]);const g=new T.ExtrudeGeometry(sh,{depth:.7,bevelEnabled:false});const o=new T.Object3D();o.position.set(28,TOP[0]-.2,-.35);o.updateMatrix();K.L.get(body).push([g,o.matrix.clone()]);
   K.box(lime,22,.14,.8,42,TOP[0]+.1,0)}
  // ponta do bico: espinho e luz
  K.add(rib,NAC_CONE,NAC_TIP[0]-2.6,4.4,0,0,0,Math.PI/2,.5,4,.5);K.add(lime,NAC_SPH,NAC_TIP[0]-1,4.4,0,0,0,0,.35,.35,.35);
  out.kit=K.build(world);for(const m of out.kit)NAC.shell.push(m);
  return out}
const NAC_BARGEO=new T.CylinderGeometry(1,1,1,6,1),NAC_CYL=new T.CylinderGeometry(1,.82,1,18,1),NAC_CONE=new T.ConeGeometry(1,1,18),NAC_DISC=new T.CircleGeometry(1,20),NAC_SPH=new T.SphereGeometry(1,10,8);
// janelas: vidro (bloqueia gente e bala), batentes no vão até o casco e moldura procedural (depois Nacar_J01_Janela.glb)
function nacJanelas(C,wallMats){const gl=[],jamb=[],K=kitNew(),fr=new T.MeshStandardMaterial({color:0x6b4f8a,roughness:.45,metalness:.35}),lime=new T.MeshBasicMaterial({color:0x9cff4a}),cr=new T.MeshStandardMaterial({color:0x9cff4a,emissive:0x4ac01a,emissiveIntensity:1,roughness:.3});
  for(const w of C.wins){const [nx,nz]=w.n,[ax,az]=w.a,hw=w.w/2,h=w.y1-w.y0,dd=w.pan?.7:w.dep+.12,ry=Math.atan2(-nx,-nz),f=w.f,ym=(w.y0+w.y1)/2;
    const g=new T.PlaneGeometry(w.w,h),o=new T.Object3D();o.position.set(f[0]+nx*.04,ym,f[1]+nz*.04);o.rotation.y=ry;o.updateMatrix();gl.push([g,o.matrix.clone()]);
    boxes.push(obb(f[0]+nx*dd/2,f[1]+nz*dd/2,Math.atan2(az,ax),hw+.04,dd/2,w.y0,w.y1,'vidro'));
    if(!w.pan)for(const s of [1,-1]){const a=[f[0]+ax*hw*s,f[1]+az*hw*s];jamb.push([a[0],a[1],a[0]+nx*dd,a[1]+nz*dd,ax*s,az*s,.14,w.y0-.02,w.y1+.02])}
    // moldura (um pouco para dentro do corredor, sem colisão)
    const bx=(W,H_,D_,lx,ly,lz,mat)=>K.add(mat||fr,boxGeo(W,H_,D_),f[0]+ax*lx-nx*lz,ly,f[1]+az*lx-nz*lz,0,ry,0);
    const t=w.pan?.32:.22;bx(w.w+2*t,t,.22,0,w.y1+t/2,.04);bx(w.w+2*t,t*.8,.3,0,w.y0-t*.4,.08);for(const s of [1,-1])bx(t,h,.22,s*(hw+t/2),ym,.04);
    bx(w.w*.7,.06,.05,0,w.y0+.02-t*.8,.24,lime);K.add(cr,NAC_SPH,f[0]-nx*.12,w.y1+t*.55,f[1]-nz*.12,0,0,0,.16,.24,.16);
    if(w.pan)for(const k of [-1,1])bx(.16,h,.16,k*w.w/6,ym,.02)}
  const gm=new T.MeshBasicMaterial({color:0xa8ecff,map:nacGlassTex(),transparent:true,opacity:.6,side:T.DoubleSide,depthWrite:false}),glm=new T.Mesh(mergeGeos(gl),gm);glm.renderOrder=3;world.add(glm);opcTex('nacT10',gm);
  if(jamb.length){world.add(new T.Mesh(nacObbGeo(jamb),wallMats))}
  const frames=K.build(world,1),w0=world;
  opcFirst('nacJ01',url=>gltfLoader&&gltfLoader.load(url,g=>{if(world!==w0)return;const bb=new T.Box3().setFromObject(g.scene),sz=bb.getSize(new T.Vector3()),c=bb.getCenter(new T.Vector3());
    for(const m of frames)m.visible=false;
    for(const w of C.wins){const [nx,nz]=w.n,h=w.y1-w.y0,m=g.scene.clone(),wr=new T.Group(),piv=new T.Group();piv.add(m);m.position.set(-c.x,-c.y,-c.z);piv.rotation.y=(ARTE_GIRO.nacJ01||0)*Math.PI/180;
      piv.scale.set((w.w+.6)/sz.x,(h+.6)/sz.y,Math.min(.6,sz.z*(w.w+.6)/sz.x)/sz.z);wr.add(piv);wr.position.set(w.f[0]-nx*.05,(w.y0+w.y1)/2,w.f[1]-nz*.05);wr.rotation.y=Math.atan2(-nx,-nz);world.add(wr)}},undefined,()=>{}));
  return glm}
// telas do telão: canvas no estilo da tela holográfica (fundo azul-escuro, linhas ciano, verde-limão e roxo, símbolos sem texto)
function holoBase(g,W,H){const bg=g.createRadialGradient(W/2,H/2,40,W/2,H/2,W*.7);bg.addColorStop(0,'#0d2256');bg.addColorStop(1,'#061335');g.fillStyle=bg;g.fillRect(0,0,W,H);
  g.strokeStyle='rgba(56,232,255,.08)';g.lineWidth=1;for(let x=0;x<W;x+=32){g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke()}for(let y=0;y<H;y+=32){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}
  const rr=(x,y,w,h,r)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()};
  g.shadowColor='#38e8ff';g.shadowBlur=14;g.strokeStyle='#38e8ff';g.lineWidth=5;rr(10,10,W-20,H-20,26);g.stroke();g.shadowBlur=0;g.lineWidth=2;g.strokeStyle='rgba(56,232,255,.6)';rr(22,22,W-44,H-44,20);g.stroke();return rr}
function holoEnd(g,W,H){g.fillStyle='rgba(0,0,0,.13)';for(let y=0;y<H;y+=4)g.fillRect(0,y,W,1.6)}
function glyphs(g,x,y,n,s,col){g.fillStyle=col;for(let i=0;i<n;i++){const k=(i*7+3)%4,cx=x+i*s*1.25;g.beginPath();if(k===0){g.moveTo(cx,y-s/2);g.lineTo(cx+s/2,y);g.lineTo(cx,y+s/2);g.lineTo(cx-s/2,y)}else if(k===1){g.moveTo(cx-s/2,y-s/2);g.lineTo(cx+s/2,y-s/2);g.lineTo(cx,y+s/2)}else if(k===2){g.moveTo(cx-s/2,y+s/2);g.lineTo(cx+s/2,y+s/2);g.lineTo(cx,y-s/2)}else{g.rect(cx-s/2,y-s/6,s,s/3)}g.closePath();g.fill()}}
function shipIcon(g,x,y,s,a,col){g.save();g.translate(x,y);g.rotate(a);g.fillStyle=col;g.beginPath();g.moveTo(s,0);g.lineTo(-s*.7,-s*.62);g.lineTo(-s*.35,0);g.lineTo(-s*.7,s*.62);g.closePath();g.fill();g.restore()}
function telaNav(){const W=1024,H=576,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');holoBase(g,W,H);
  // Lua com crateras
  const mx=650,my=280,mr=150,mg=g.createRadialGradient(mx-50,my-50,20,mx,my,mr);mg.addColorStop(0,'#d8dce4');mg.addColorStop(.7,'#9aa0ac');mg.addColorStop(1,'#5d6270');g.fillStyle=mg;g.beginPath();g.arc(mx,my,mr,0,7);g.fill();
  for(const [x,y,r] of [[-60,-40,26],[40,-70,18],[55,30,34],[-30,60,20],[-90,20,12],[90,-10,14],[10,10,10],[-10,-95,9]]){g.fillStyle='rgba(70,74,86,.55)';g.beginPath();g.arc(mx+x,my+y,r,0,7);g.fill();g.strokeStyle='rgba(230,235,245,.45)';g.lineWidth=2;g.beginPath();g.arc(mx+x+1,my+y+1,r,3.6,5.6);g.stroke()}
  g.strokeStyle='rgba(56,232,255,.7)';g.setLineDash([10,8]);g.lineWidth=2.5;g.beginPath();g.ellipse(mx,my,mr+55,mr*.42,-.25,0,7);g.stroke();g.setLineDash([]);
  // rota pontilhada da nave-mãe até a Lua
  g.strokeStyle='#b6ff3a';g.fillStyle='#b6ff3a';g.lineWidth=4;g.setLineDash([3,14]);g.lineCap='round';g.beginPath();g.moveTo(190,430);g.bezierCurveTo(320,470,420,300,mx-mr-8,my+20);g.stroke();g.setLineDash([]);
  for(const [x,y] of [[300,420],[420,345]]){g.beginPath();g.arc(x,y,7,0,7);g.fill()}
  shipIcon(g,175,428,34,-.25,'#9b6bff');g.strokeStyle='#d8c8ff';g.lineWidth=2;g.beginPath();g.arc(175,428,46,0,7);g.stroke();
  for(const [x,y] of [[120,380],[130,480],[230,370],[245,495],[90,430]])shipIcon(g,x,y,13,-.25,'#8a5cff');
  // bússola, barra de velocidade, distância e seta
  g.strokeStyle='#38e8ff';g.lineWidth=3;g.beginPath();g.arc(130,130,62,0,7);g.stroke();for(let k=0;k<24;k++){const a=k/24*Math.PI*2,r0=k%6?54:46;g.beginPath();g.moveTo(130+Math.cos(a)*r0,130+Math.sin(a)*r0);g.lineTo(130+Math.cos(a)*62,130+Math.sin(a)*62);g.stroke()}
  g.fillStyle='#b6ff3a';g.beginPath();g.moveTo(130,78);g.lineTo(142,130);g.lineTo(130,120);g.lineTo(118,130);g.closePath();g.fill();
  for(let k=0;k<12;k++){g.fillStyle=k<9?'#b6ff3a':'rgba(182,255,58,.18)';g.fillRect(920,470-k*30,56,20)}g.strokeStyle='#38e8ff';g.strokeRect(912,128,72,368);
  glyphs(g,250,520,7,22,'#38e8ff');glyphs(g,700,520,5,22,'#b6ff3a');glyphs(g,240,70,6,24,'#b6ff3a');
  g.strokeStyle='#b6ff3a';g.lineWidth=5;g.beginPath();g.moveTo(840,90);g.lineTo(880,90);g.lineTo(870,78);g.moveTo(880,90);g.lineTo(870,102);g.stroke();
  holoEnd(g,W,H);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t}
function telaArmas(){const W=1024,H=576,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');holoBase(g,W,H);
  // 4 canhões com barra de carga (2 cheios, 1 carregando, 1 sem energia)
  for(let i=0;i<4;i++){const x=60+i*175,y=60;g.fillStyle='#8a5cff';g.beginPath();g.moveTo(x,y+40);g.lineTo(x+40,y+20);g.lineTo(x+120,y+24);g.lineTo(x+130,y+34);g.lineTo(x+120,y+44);g.lineTo(x+40,y+52);g.closePath();g.fill();g.fillStyle='#b6ff3a';g.fillRect(x+118,y+30,14,8);
    const k=[1,1,.55,.15][i],col=i===3?'#ff3a4a':'#b6ff3a';g.strokeStyle='#38e8ff';g.lineWidth=2;g.strokeRect(x,y+72,140,18);g.fillStyle=col;g.fillRect(x+3,y+75,134*k,12);if(i===2){g.fillStyle='rgba(6,19,53,.6)';for(let s=0;s<6;s++)g.fillRect(x+10+s*22,y+75,6,12)}}
  // mísseis
  for(let i=0;i<8;i++){g.fillStyle=i<5?'#b6ff3a':'rgba(182,255,58,.2)';const x=780+(i%4)*48,y=62+Math.floor(i/4)*44;g.beginPath();g.moveTo(x,y);g.lineTo(x+10,y+8);g.lineTo(x+10,y+30);g.lineTo(x-10,y+30);g.lineTo(x-10,y+8);g.closePath();g.fill()}
  // hangar: 6 caças, 2 prontos
  g.strokeStyle='rgba(56,232,255,.6)';g.lineWidth=2;g.strokeRect(40,190,944,120);for(let i=0;i<6;i++){const x=110+i*155,y=250,on=i<2;shipIcon(g,x,y,40,-Math.PI/2,on?'#9b6bff':'rgba(120,120,150,.35)');if(on){g.strokeStyle='#b6ff3a';g.lineWidth=3;g.beginPath();g.arc(x,y,46,0,7);g.stroke()}}
  // radar largo: verdes (aliados) e vermelhos (inimigos chegando)
  const rx=512,ry=540;g.strokeStyle='rgba(56,232,255,.7)';g.lineWidth=2;for(const r of [70,140,210])g.beginPath(),g.ellipse(rx,ry,r*2.1,r,0,Math.PI,2*Math.PI),g.stroke();
  for(const a of [-2.6,-2,-1.57,-1.1,-.5]){g.beginPath();g.moveTo(rx,ry);g.lineTo(rx+Math.cos(a)*450,ry+Math.sin(a)*215);g.stroke()}
  const sw=g.createLinearGradient(rx,ry,rx+300,ry-180);sw.addColorStop(0,'rgba(182,255,58,.45)');sw.addColorStop(1,'rgba(182,255,58,0)');g.fillStyle=sw;g.beginPath();g.moveTo(rx,ry);g.ellipse(rx,ry,440,210,0,-1.0,-.55);g.closePath();g.fill();
  for(const [x,y] of [[430,470],[560,455],[600,500],[470,420],[380,500]]){g.fillStyle='#b6ff3a';g.beginPath();g.arc(x,y,8,0,7);g.fill()}
  for(const [x,y,a] of [[820,400,2.6],[860,450,2.9],[200,410,.4]]){g.fillStyle='#ff3a4a';g.beginPath();g.arc(x,y,9,0,7);g.fill();g.strokeStyle='#ff3a4a';g.lineWidth=3;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*40,y+Math.sin(a)*30);g.stroke()}
  g.strokeStyle='#ff3a4a';g.lineWidth=3;g.beginPath();g.arc(820,400,24,0,7);g.stroke();for(let k=0;k<4;k++){const a=k*Math.PI/2;g.beginPath();g.moveTo(820+Math.cos(a)*16,400+Math.sin(a)*16);g.lineTo(820+Math.cos(a)*34,400+Math.sin(a)*34);g.stroke()}
  glyphs(g,60,165,6,18,'#38e8ff');glyphs(g,780,165,4,18,'#b6ff3a');
  holoEnd(g,W,H);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t}
function telaPerigo(){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.strokeStyle='#ff2a2a';g.lineWidth=6;g.beginPath();g.arc(64,64,56,0,7);g.stroke();
  g.fillStyle='#ff3030';g.beginPath();g.moveTo(64,22);g.lineTo(104,94);g.lineTo(24,94);g.closePath();g.fill();g.fillStyle='#200';g.fillRect(60,44,8,30);g.fillRect(60,80,8,8);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t}
// telão do Bomb A: 3 telas curvas flutuando lado a lado (sem colisão). Direita = T06 com o aviso de perigo na brecha; meio = T07; esquerda = T08.
function nacTelao(){const C0=[-44.5,6.3,.3],R=10,h=1.7,sp=.31,half=.15,grp=new T.Group();world.add(grp);
  const scr=(a0,a1)=>{const N=12,pos=[],uv=[],idx=[];for(let i=0;i<=N;i++){const a=a0+(a1-a0)*i/N,x=C0[0]-R*Math.cos(a),z=C0[2]+R*Math.sin(a),u=1-i/N;pos.push(x,C0[1]-h/2,z,x,C0[1]+h/2,z);uv.push(u,0,u,1);if(i<N){const k=i*2;idx.push(k,k+2,k+1,k+1,k+2,k+3)}}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g};
  const mat=t=>new T.MeshBasicMaterial({map:t,transparent:true,opacity:.95,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
  const rightT=new T.TextureLoader().load('img/nacar/Nacar_T06_Tela_Holografica.jpg');rightT.encoding=T.sRGBEncoding;
  const L=[[-sp,rightT,'nacT06'],[0,telaNav(),'nacT07'],[sp,telaArmas(),'nacT08']],ms=[];
  for(const [a,t,key] of L){const m=new T.Mesh(scr(a-half,a+half),mat(t));m.renderOrder=4;grp.add(m);ms.push(m);if(key!=='nacT06')opcTex(key,m.material)}
  // aviso de perigo piscando em cima da brecha lateral (na imagem: u 0,474, v 0,185)
  const au=.474,av=.185,ang=(-sp-half)+(1-au)*(2*half),pw=new T.Mesh(new T.PlaneGeometry(.42,.42),new T.MeshBasicMaterial({map:telaPerigo(),transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));
  const rad=R-.06;pw.position.set(C0[0]-rad*Math.cos(ang),C0[1]-h/2+av*h,C0[2]+rad*Math.sin(ang));pw.lookAt(C0[0],pw.position.y,C0[2]);pw.renderOrder=5;grp.add(pw);
  const ring=new T.Mesh(new T.RingGeometry(.26,.31,32),new T.MeshBasicMaterial({color:0xff2a2a,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));ring.position.copy(pw.position);ring.quaternion.copy(pw.quaternion);ring.renderOrder=5;grp.add(ring);
  // suporte procedural (depois Nacar_J03_Telao.glb): molduras finas, barra flutuante com cristais e brilho ciano embaixo
  const K=kitNew(),fr=new T.MeshStandardMaterial({color:0x6b4f8a,roughness:.4,metalness:.4,emissive:0x1a0f2a}),lime=new T.MeshStandardMaterial({color:0x9cff4a,emissive:0x4ac01a,emissiveIntensity:1.1}),cy=new T.MeshBasicMaterial(Object.assign({color:0x5af0ff,opacity:.3,side:T.DoubleSide},ADD));
  const P=(a,dy,dr)=>[C0[0]-(R+(dr||0))*Math.cos(a),C0[1]+dy,C0[2]+(R+(dr||0))*Math.sin(a)];
  for(const [a] of L){for(const s of [-1,1]){const p=P(a+s*half,0,.04);K.add(fr,boxGeo(.08,h+.12,.08),p[0],p[1],p[2])}for(const s of [-1,1]){for(let i=0;i<6;i++){const q=P(a-half+(i+.5)/6*2*half,s*(h/2+.04),.04);K.add(fr,boxGeo(.06,.06,2*half*R/6+.02),q[0],q[1],q[2],0,a,0)}}}
  for(let i=0;i<14;i++){const a=-sp-half+(i+.5)/14*(2*sp+2*half),p=P(a,-h/2-.42,.25);K.add(fr,boxGeo(.5,.22,(2*sp+2*half)*R/14+.03),p[0],p[1],p[2],0,a,0);if(i%3===1){K.add(lime,NAC_CONE,p[0],p[1]-.3,p[2],Math.PI,0,0,.13,.38,.13)}}
  for(const a of [-sp,0,sp]){const p=P(a,-h/2-.56,.25);K.add(cy,NAC_DISC,p[0],p[1],p[2],Math.PI/2,0,0,.4,.4,1)}
  K.build(grp,1);
  const sup=new T.Group();sup.position.copy(new T.Vector3(...P(0,-h/2-.55,.2)));sup.rotation.y=Math.PI/2;grp.add(sup);
  const supProc=grp.children.filter(o=>o.userData.proc);sup.userData.proc=0;opcGlb('nacJ03',sup,2*(sp+half)*R+.6,h+1.3,1.4,{long:1,onload:()=>{for(const o of supProc)o.visible=false}});
  const t0=performance.now();ms[0].onBeforeRender=()=>{const t=(performance.now()-t0)/1000;grp.position.y=Math.sin(t*1.1)*.07;const on=(t*2.2)%1<.6;pw.material.opacity=on?1:.15;ring.scale.setScalar(1+((t*1.4)%1)*.9);ring.material.opacity=1-((t*1.4)%1)};
  return grp}
// rachaduras procedurais com o meio transparente (depois Nacar_T09_Rachaduras.png / Vespera_T05_Rachaduras.png)
function crackTex(base,seed){const S=512,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),r=n=>{const x=Math.sin(n*12.9898+seed*78.233)*43758.5453;return x-Math.floor(x)};
  const N=40,pts=[];for(let i=0;i<N;i++){const a=i/N*Math.PI*2,k=.62+r(i)*.16;pts.push([S/2+Math.cos(a)*S*.36*k,S/2+Math.sin(a)*S*.36*k])}
  // chapa queimada em volta do rasgo
  const gr=g.createRadialGradient(S/2,S/2,S*.2,S/2,S/2,S*.5);gr.addColorStop(0,base+'ee');gr.addColorStop(.75,base+'66');gr.addColorStop(1,base+'00');g.fillStyle=gr;g.fillRect(0,0,S,S);
  // rachaduras finas espalhando
  g.lineCap='round';for(let i=0;i<26;i++){const a=r(i+50)*Math.PI*2,x0=S/2+Math.cos(a)*S*.24,y0=S/2+Math.sin(a)*S*.24;let x=x0,y=y0,aa=a;g.beginPath();g.moveTo(x,y);
    for(let k=0;k<6;k++){aa+=(r(i*9+k)-.5)*.9;const L=14+r(i*7+k)*26;x+=Math.cos(aa)*L;y+=Math.sin(aa)*L;g.lineTo(x,y)}g.strokeStyle='rgba(10,4,16,.9)';g.lineWidth=3.2;g.stroke();g.strokeStyle='rgba(255,140,50,.55)';g.lineWidth=1.2;g.stroke()}
  // borda derretida laranja
  g.beginPath();pts.forEach((p,i)=>g[i?'lineTo':'moveTo'](p[0],p[1]));g.closePath();g.shadowColor='#ff7a1a';g.shadowBlur=22;g.strokeStyle='#ffb04a';g.lineWidth=9;g.stroke();g.shadowBlur=0;g.strokeStyle='#fff1b0';g.lineWidth=3;g.stroke();
  // meio vazado
  g.globalCompositeOperation='destination-out';g.beginPath();pts.forEach((p,i)=>g[i?'lineTo':'moveTo'](p[0],p[1]));g.closePath();g.fill();g.globalCompositeOperation='source-over';
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t}
function hexTexCol(){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.strokeStyle='#ffffff';g.lineWidth=3;
  for(let yy=0;yy<160;yy+=22)for(let xx=0;xx<160;xx+=26){const ox=xx+((yy/22)%2)*13;g.beginPath();for(let s_=0;s_<6;s_++){const a=s_/6*Math.PI*2;g.lineTo(ox+Math.cos(a)*11,yy+Math.sin(a)*11)}g.closePath();g.stroke()}
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;return t}
// nave de desembarque procedural com rampa aberta do lado −z (frente em −x). st:'sold' (cinza-azulado/branco/amarelo) ou 'alien' (roxa, luzes verde-limão)
// rampTo: [comprimento em z até a borda do buraco, altura da borda relativa ao piso da nave]
function dropShip(st,rampTo,ro){const g=new T.Group(),K=kitNew(),al=st==='alien';
  const hull=new T.MeshStandardMaterial({color:al?0x2e1446:0x3a475b,roughness:al?.4:.6,metalness:al?.55:.5,emissive:al?0x0c0414:0x0a0e14}),pan=new T.MeshStandardMaterial({color:al?0x55288a:0xa9b4c2,roughness:.55,metalness:al?.4:.3,emissive:al?0x10061c:0x0a0d12}),
    dark=new T.MeshStandardMaterial({color:al?0x22102e:0x2b3442,roughness:.6,metalness:.4}),stripe=new T.MeshStandardMaterial({color:al?0x9cff4a:0xf2c230,roughness:.5,emissive:al?0x3a8a10:0x000000}),
    light=new T.MeshBasicMaterial({color:al?0xa8ff5a:0x5ac8ff}),inner=new T.MeshBasicMaterial({color:al?0x7cff6a:0xcfe8ff}),glass=new T.MeshBasicMaterial({color:al?0x9cff4a:0x7fd8ff,transparent:true,opacity:.75}),
    glow=ro!=null?new T.MeshBasicMaterial({color:al?0x6acf3a:0x4a98df,side:T.DoubleSide}):new T.MeshBasicMaterial(Object.assign({color:al?0x9cff4a:0x5ab8ff,opacity:.6,side:T.DoubleSide},ADD));if(ro!=null)glass.transparent=false;
  const W=5.6,L=14,y0=-1.3,y1=3.9;
  const dw=4.4,dh=2.9,fl=.6,dd_=1.3;
  if(!al){const xa=-L/2+1.5,xb=L/2-.5;K.box(hull,xb-xa,y1-y0,W-dd_,(xa+xb)/2,(y0+y1)/2,dd_/2);for(const [a,b] of [[xa,-dw/2],[dw/2,xb]])K.box(hull,b-a,y1-y0,dd_,(a+b)/2,(y0+y1)/2,-W/2+dd_/2);
    K.box(hull,dw,fl-y0,dd_,0,(y0+fl)/2,-W/2+dd_/2);K.box(hull,dw,y1-fl-dh,dd_,0,(fl+dh+y1)/2,-W/2+dd_/2);K.box(pan,L-4,.5,W+.1,0,y1-.2,0);K.add(hull,new T.CylinderGeometry(1.1,3.3,3.6,4,1),-L/2-.3,1.4,0,Math.PI/4,0,Math.PI/2,1,1,1.18);K.add(pan,boxGeo(10.5,.08,W+.12),.5,y1+.02,0);
    K.add(glass,boxGeo(2.2,1.0,W-1.6),-L/2+.1,2.55,0,0,0,.62);K.box(stripe,L-3.2,.28,.06,.5,.2,-W/2-.03);K.box(stripe,L-3.2,.28,.06,.5,.2,W/2+.03);
    for(const s of [-1,1]){K.add(hull,NAC_CYL,L/2+.2,1.6,s*1.6,0,0,Math.PI/2,1,3.4,1);K.add(glow,NAC_DISC,L/2+1.95,1.6,s*1.6,0,Math.PI/2,0,.85,.85,1);K.add(light,NAC_DISC,L/2+1.92,1.6,s*1.6,0,Math.PI/2,0,.45,.45,1)}
    K.box(hull,3,.3,2.6,1.5,2.4,W/2+1.2);K.box(hull,3,.3,2.6,1.5,2.4,-W/2-1.2-0);for(const [x,z] of [[-4,-2],[-4,2],[4,-2],[4,2]])K.box(dark,.25,1.4,.25,x,y0-1.2,z);
    for(const x of [-5.2,-1,3,6])K.add(light,NAC_SPH,x,y1+.05,W/2-.2,0,0,0,.12,.12,.12)}
  else{const body=new T.SphereGeometry(1,20,12);K.add(hull,body,0,1.3,0,0,0,0,L/2,2.6,W/2);K.add(pan,body,-1,2.2,0,0,0,0,L/2.6,1.6,W/2.6);
    for(const s of [-1,1])for(let k=0;k<4;k++)K.add(hull,NAC_CONE,-4+k*2.8,1.4,s*(W/2+.6),s*1.9,0,0,.45,2.8,.45);
    K.add(new T.MeshStandardMaterial({color:0x7cff6a,emissive:0x3acf2a,emissiveIntensity:1.2,roughness:.2}),new T.OctahedronGeometry(1),0,4.6,0,0,.4,0,.7,1.3,.7);
    K.add(glass,body,-L/2+1.3,1.9,0,0,0,0,1.4,.8,1.4);for(let k=0;k<7;k++)K.add(light,NAC_SPH,-5.5+k*1.8,1.25,-W/2-.05,0,0,0,.16,.16,.16);
    for(const s of [-1,1]){K.add(glow,NAC_DISC,L/2-.4,1.3,s*1.3,0,Math.PI/2,0,.9,.9,1)}}
  // porta lateral (−z) com o interior aceso e a rampa até o casco
  K.box(dark,dw+.6,.3,.4,0,fl+dh+.15,-W/2-.1);for(const s of [-1,1])K.box(stripe,.18,dh+.3,.2,s*(dw/2+.15),fl+dh/2,-W/2-.05);
  if(al){K.box(inner,dw,dh,.05,0,fl+dh/2,-W/2-.12)}else{K.box(inner,dw,dh,.05,0,fl+dh/2,-W/2+dd_+.02);K.box(dark,dw,.12,dd_,0,fl-.12,-W/2+dd_/2);for(const s of [-1,1])K.box(inner,.06,dh,dd_,s*(dw/2-.03),fl+dh/2,-W/2+dd_/2);K.box(light,dw*.8,.08,.08,0,fl+dh-.1,-W/2+dd_*.5)}
  const [rl,rh]=rampTo,ang=Math.atan2(fl-rh,rl),rlen=Math.hypot(rl,fl-rh),rp=new T.Object3D();
  const rampM=new T.MeshStandardMaterial({color:al?0x3a2050:0x5a6372,roughness:.6,metalness:.5,map:stripeTex(al)});
  K.add(rampM,boxGeo(dw-.2,.16,rlen),0,(fl+rh)/2-.08,-W/2-rl/2,-ang,0,0);for(const s of [-1,1])K.add(stripe,boxGeo(.12,.25,rlen),s*(dw/2-.1),(fl+rh)/2+.05,-W/2-rl/2,-ang,0,0);
  K.box(glow,dw-.4,.02,rlen*.9,0,(fl+rh)/2+.02,-W/2-rl/2,-ang,0,0);
  const ms=K.build(g,1);if(ro!=null)for(const m of ms)m.renderOrder=ro;return g}
function stripeTex(al){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.fillStyle=al?'#3a2050':'#5a6372';g.fillRect(0,0,64,64);g.fillStyle=al?'#9cff4a':'#f2c230';
  for(let k=-64;k<64;k+=24){g.beginPath();g.moveTo(k,0);g.lineTo(k+12,0);g.lineTo(k+76,64);g.lineTo(k+64,64);g.closePath();g.fill()}g.fillStyle=al?'#22102e':'#2b3442';g.fillRect(0,0,64,10);g.fillRect(0,54,64,10);
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1,3);t.encoding=T.sRGBEncoding;return t}
// brecha lateral do Nácar: rombo de verdade no casco, bordas rasgadas, nave dos soldados lá fora e barreira (gente não passa, bala passa)
function nacBrecha(D,C,hullM){const br=D.brecha,x0=-7.75,x1=4.5,cx=(x0+x1)/2,zb=br[0][1],zp=zb-1+pRayOut(C.H,[cx,zb-1],[0,1]),Y0=NAC_Y[0],Y1=NAC_Y[1];
  const hcx=cx,hcy=3.7,rx=4.4,ry=3.35,rnd=i=>{const x=Math.sin(i*12.9898+4.1)*43758.5453;return x-Math.floor(x)};
  const N=36,pts=[];for(let i=0;i<N;i++){const a=i/N*Math.PI*2,k=.84+rnd(i)*.2-(i%4===0?.12:0);pts.push(new T.Vector2(hcx+Math.cos(a)*rx*k,Math.max(.25,hcy+Math.sin(a)*ry*k)))}
  NACP.brecha={zp,pts:pts.map(p=>[p.x,p.y])};
  // chapa do casco com o rombo (tapa o vão do casco na largura do corredor)
  const sh=new T.Shape([new T.Vector2(x0,Y0),new T.Vector2(x1,Y0),new T.Vector2(x1,Y1),new T.Vector2(x0,Y1)]);sh.holes.push(new T.Path(pts));
  const plate=new T.Mesh(new T.ShapeGeometry(sh),hullM);plate.position.z=zp;world.add(plate);
  // borda grossa, brilho de metal quente e lascas dobradas para dentro
  const outer=new T.Shape(pts.map((p,i)=>new T.Vector2(hcx+(p.x-hcx)*(1.13+rnd(i+40)*.12),Math.max(0,hcy+(p.y-hcy)*(1.13+rnd(i+41)*.12)))));outer.holes.push(new T.Path(pts));
  const K=kitNew(),rimM=new T.MeshStandardMaterial({color:0x2a1a3a,metalness:.6,roughness:.45}),shM=new T.MeshStandardMaterial({color:0x4a3566,metalness:.6,roughness:.4});
  K.add(rimM,new T.ExtrudeGeometry(outer,{depth:.45,bevelEnabled:false}),0,0,zp-.3);
  for(let i=0;i<N;i+=2){const p=pts[i],len=.4+rnd(i+90)*.7,to=new T.Vector3(hcx-p.x,hcy-p.y,-len*2.6).normalize(),o=new T.Object3D();o.position.set(p.x,p.y,zp-.35-len*.2);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),to);o.scale.set(.12+rnd(i+70)*.16,len,.12+rnd(i+70)*.16);o.updateMatrix();
    let l=K.L.get(shM);if(!l){l=[];K.L.set(shM,l)}l.push([NAC_CONE3,o.matrix.clone()])}
  K.build(world);
  const glowM=new T.MeshBasicMaterial({color:0xff6a2a,transparent:true,opacity:.4,depthWrite:false,side:T.DoubleSide}),glow=new T.Mesh(new T.ShapeGeometry(outer),glowM);glow.position.z=zp-.33;world.add(glow);
  const ck=new T.MeshBasicMaterial({map:crackTex('#2a1838',3),transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2}),cw=rx*2*1.75,chh=Math.min(Y1-.2,ry*2*1.75);
  const cm=new T.Mesh(new T.PlaneGeometry(cw,chh),ck);cm.position.set(hcx,Math.max(chh/2,hcy),zp-.36);cm.renderOrder=3;world.add(cm);opcTex('nacT09',ck);
  // barreira de energia azul com hexágonos na boca do rombo: só segura gente (nb = bala passa)
  const ht=hexTexCol();ht.repeat.set(rx*2/1.3,ry*2/1.3);const bpts=pts.map(p=>new T.Vector2(hcx+(p.x-hcx)*1.06,Math.max(.02,hcy+(p.y-hcy)*1.06)));
  const bm=new T.MeshBasicMaterial({color:0x5ab8ff,map:ht,transparent:true,opacity:.5,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}),bg=new T.ShapeGeometry(new T.Shape(bpts));
  {const p=bg.attributes.position,uv=bg.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)-hcx)/(rx*2)+.5,p.getY(i)/(ry*2))}
  const bar=new T.Mesh(bg,bm);bar.position.z=zp-.55;bar.renderOrder=4;world.add(bar);const bf=new T.Mesh(bg,new T.MeshBasicMaterial({color:0x2a7aff,transparent:true,opacity:.13,depthWrite:false,side:T.DoubleSide}));bf.position.z=zp-.54;bf.renderOrder=4;world.add(bf);
  const t0=performance.now();bar.onBeforeRender=()=>{const t=(performance.now()-t0)/1000;bm.opacity=.42+.14*Math.sin(t*3.2);ht.offset.y=(t*.06)%1};
  boxes.push({minX:x0,maxX:x1,minY:0,maxY:D.teto,minZ:zb+.12,maxZ:zp+.05,mt:'barreira',nb:1});
  // emissor (depois Nacar_J04_Barreira.glb): duas colunas com anéis ciano, barra em cima e no chão
  const eg=new T.Group();eg.position.set(hcx,0,zp-.6);world.add(eg);const E=kitNew(),col=new T.MeshStandardMaterial({color:0x5a3f86,roughness:.4,metalness:.5}),cyan=new T.MeshBasicMaterial({color:0x5af0ff});
  const ex=rx*1.08+.45,top=hcy+ry*1.06+.35;for(const s of [-1,1]){E.add(col,NAC_CYL,s*ex,top/2,0,0,0,0,.32,top,.32);for(const y of [1,2.6,4.2,5.8])if(y<top-.3)E.add(cyan,new T.TorusGeometry(1,.18,6,16),s*ex,y,0,Math.PI/2,0,0,.4,.4,.4);E.add(cyan,NAC_SPH,s*ex,top+.15,0,0,0,0,.3,.3,.3)}
  E.box(col,2*ex+.5,.35,.5,0,top,0);E.box(cyan,2*ex,.06,.52,0,top-.05,0);E.box(col,2*ex+.4,.14,.5,0,0,0);E.box(cyan,2*ex,.04,.52,0,.12,0);E.build(eg,1);opcGlb('nacJ04',eg,2*ex+.8,top+.5,1.2,{long:1});
  // nave dos soldados encostada lá fora, com a rampa aberta até o rombo (depois Nacar_N01_Nave_Soldados.glb)
  const off=6.4,sg=new T.Group();sg.position.set(hcx,.0,zp+off);world.add(sg);const ship=dropShip('sold',[off-2.8,.25]);ship.children.forEach(m=>m.userData.proc=1);sg.add(...ship.children);
  opcGlb('nacN01',sg,14,6.5,8,{long:1,dy:-2.2});
  return {plate,zp}}
const NAC_CONE3=new T.ConeGeometry(1,1,3);
// Lua (disco virado para a câmera, no céu de espaço): crateras, sombra do terminador e halo
function moonTex(){const S=512,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),R=S*.46,cx=S/2,cy=S/2,r=n=>{const x=Math.sin(n*12.9898+9.7)*43758.5453;return x-Math.floor(x)};
  g.save();g.beginPath();g.arc(cx,cy,R,0,7);g.clip();const b=g.createRadialGradient(cx-R*.3,cy-R*.35,R*.1,cx,cy,R);b.addColorStop(0,'#eef0f4');b.addColorStop(.6,'#c3c7cf');b.addColorStop(1,'#8d929c');g.fillStyle=b;g.fillRect(0,0,S,S);
  for(const [x,y,rr] of [[-.3,-.1,.32],[.25,.25,.26],[.1,-.4,.18]]){g.fillStyle='rgba(120,126,140,.35)';g.beginPath();g.ellipse(cx+x*R,cy+y*R,rr*R,rr*R*.8,.4,0,7);g.fill()}
  for(let i=0;i<70;i++){const a=r(i)*Math.PI*2,d=Math.sqrt(r(i+100))*R*.95,x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d,rr=(2+r(i+200)**2.2*22)*(1-d/R*.5);
    g.fillStyle='rgba(90,95,108,.5)';g.beginPath();g.arc(x,y,rr,0,7);g.fill();g.strokeStyle='rgba(250,250,255,.5)';g.lineWidth=Math.max(1,rr*.18);g.beginPath();g.arc(x+rr*.12,y+rr*.12,rr,3.4,5.9);g.stroke()}
  const sd=g.createLinearGradient(cx-R,cy,cx+R,cy);sd.addColorStop(0,'rgba(5,6,14,0)');sd.addColorStop(.62,'rgba(5,6,14,0)');sd.addColorStop(.9,'rgba(5,6,14,.82)');sd.addColorStop(1,'rgba(5,6,14,.95)');g.fillStyle=sd;g.fillRect(0,0,S,S);g.restore();
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t}
function buildNacar(){
  clearWorld();mapName='nacar';const D=window.NACAR_DATA;if(!D){buildMoon();return}
  BOUNDS={x:D.bounds[0],z:D.bounds[1]};scene.background=new T.Color(0x06040c);scene.fog=new T.Fog(0x06040c,45,130);amb.intensity=.4;hemi.intensity=.75;
  NAC.doors=[];NAC.portals=[];NAC.shell=[];NAC.mm=[];NAC.cd=0;NAC.cdT=0;const w0=world,TT=D.teto,F2=D.piso2,CC=nacCasco(D);
  const B=(x0,y0,z0,x1,y1,z1,mt,nb)=>{const b={minX:Math.min(x0,x1),maxX:Math.max(x0,x1),minY:y0,maxY:y1,minZ:Math.min(z0,z1),maxZ:Math.max(z0,z1),mt};if(nb)b.nb=1;boxes.push(b);return b};
  const shell=m=>{world.add(m);NAC.shell.push(m);return m};
  // chão e teto (colisão em toda a área; o teto fica a 9 m)
  B(-BOUNDS.x,-1,-BOUNDS.z,BOUNDS.x,0,BOUNDS.z,'metal');B(-BOUNDS.x,TT,-BOUNDS.z,BOUNDS.x,TT+2.5,BOUNDS.z,'metal');
  const MR=T.MirroredRepeatWrapping,RP=T.RepeatWrapping,CL=T.ClampToEdgeWrapping;
  const chao=new T.MeshStandardMaterial({map:nacTex('T01_Chao',MR,MR),roughness:.76,metalness:.1}),parede=new T.MeshStandardMaterial({map:nacTex('T02_Parede',MR,RP),roughness:.62,metalness:.1}),
    teto=new T.MeshStandardMaterial({map:nacTex('T03_Teto',MR,MR),roughness:.74,metalness:.1,side:T.DoubleSide});
  const plane=(x0,z0,x1,z1,y,mat,uvf)=>{const g=new T.BufferGeometry(),P_=[[x0,z1],[x1,z1],[x1,z0],[x0,z0]];g.setAttribute('position',new T.Float32BufferAttribute(P_.flatMap(([x,z])=>[x,y,z]),3));g.setAttribute('normal',new T.Float32BufferAttribute([0,1,0,0,1,0,0,1,0,0,1,0],3));
    g.setAttribute('uv',new T.Float32BufferAttribute(P_.flatMap(([x,z])=>uvf(x+90,z+39)),2));g.setIndex([0,1,2,0,2,3]);g.computeBoundingSphere();return shell(new T.Mesh(g,mat))};
  // chão e teto só dentro do casco (o teto não cobre o bico de vidro)
  const fan=(P,y,mat)=>{const g=new T.BufferGeometry(),pos=[],uv=[],idx=[];for(const [x,z] of P){pos.push(x,y,z);uv.push((x+90)/4,(z+39)/4)}for(let i=1;i+1<P.length;i++)idx.push(0,i+1,i);
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(P.flatMap(()=>[0,1,0]),3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeBoundingSphere();return shell(new T.Mesh(g,mat))};
  fan(CC.H,0,chao);{const c=fan(pClip(CC.H,1,0,-NAC_NOSE),TT,teto);c.userData.teto=1}
  {const z=D.zonas['Pista C'][0],xs=z.map(p=>p[0]),zs=z.map(p=>p[1]),a=Math.min(...xs)+90,b=Math.max(...xs)+90,c0=Math.min(...zs)+39,c1=Math.max(...zs)+39;
   plane(a-90,c0-39,b-90,c1-39,.012,new T.MeshStandardMaterial({map:nacTex('T04_Pista_C',MR,CL),roughness:.79,metalness:.1}),(X,Z)=>[3*(X-a)/(b-a),(Z-c0)/(c1-c0)])}
  // paredes, varandas, rampas (grade de 0,25 m vinda da planta)
  const wallL=[],balL=[],rampL=[];
  for(const [x0,y0,z0,x1,y1,z1,k] of CC.boxes){if(k==='shield'&&z0>30)continue;const b=B(x0,y0,z0,x1,y1,z1,k==='shield'?'glass':k==='balc'?'metal':'wall');
    if(k==='wall')wallL.push([x0,y0,z0,x1,y1,z1]);else if(k==='balc')balL.push([x0,y0,z0,x1,y1,z1])}
  // paredes diagonais da planta: uma parede girada inteira por aresta (visual e colisão iguais)
  const wallO=[],balO=[],slabO=[];
  for(const q of CC.diag){const k=q[9],it=q.slice(0,9);boxes.push(nacObb(it,k==='balc'?'metal':'wall'));(k==='balc'?balO:wallO).push(it)}
  for(const q of D.diagLaje||[]){boxes.push(nacObb(q,'metal'));slabO.push(q)}
  // salas de chegada dos portais: divisórias e batentes até o teto, folha da porta (abre só por dentro)
  for(const p of D.portais){const t=p.esp/2;for(const [[ax,az],[bx,bz]] of p.paredes){if(Math.abs(az-bz)<.01){B(ax,0,az-t,bx,TT,az+t,'wall');wallL.push([Math.min(ax,bx),0,az-t,Math.max(ax,bx),TT,az+t])}else{B(ax-t,0,az,ax+t,TT,bz,'wall');wallL.push([ax-t,0,Math.min(az,bz),ax+t,TT,Math.max(az,bz)])}}}
  // escada do céu de ataque do C (degraus de 0,3 m; sobe da aproximação até a borda da varanda)
  for(const e of D.escadas){const n=15,dz=e.t[2]-e.ap[2],dx=e.t[0]-e.ap[0],L=Math.hypot(dx,dz),hw=e.w/2;for(let s_=0;s_<n;s_++){const a=s_/n,b=(s_+1)/n,y=(s_+1)*(e.t[1]-e.b[1])/n;
    if(Math.abs(dx)<.01){const z0=e.ap[2]+dz*a,z1=e.ap[2]+dz*b;B(e.t[0]-hw,0,z0,e.t[0]+hw,y,z1,'metal');rampL.push([e.t[0]-hw,0,Math.min(z0,z1),e.t[0]+hw,y,Math.max(z0,z1)])}
    else{const x0=e.ap[0]+dx*a,x1=e.ap[0]+dx*b;B(x0,0,e.t[2]-hw,x1,y,e.t[2]+hw,'metal');rampL.push([Math.min(x0,x1),0,e.t[2]-hw,Math.max(x0,x1),y,e.t[2]+hw])}}}
  const rm=new T.MeshStandardMaterial({map:nacPanelTex('#4d4168','#9a86d0','#5af0ff'),roughness:.6,metalness:.3});
  shell(new T.Mesh(nacBoxGeo(wallL),[parede,M(0x120c1a,{roughness:1,metalness:0}),teto]));shell(new T.Mesh(nacBoxGeo(balL,1),[parede,chao,teto]));shell(new T.Mesh(nacBoxGeo(rampL),[rm,rm,rm]));
  if(wallO.length)shell(new T.Mesh(nacObbGeo(wallO),[parede,M(0x120c1a,{roughness:1,metalness:0}),teto]));if(balO.length||slabO.length)shell(new T.Mesh(nacObbGeo(balO.concat(slabO),1),[parede,chao,teto]));
  // casco em bico por fora, céu com a Lua à frente (a nave vai para lá), janelas, telão da cabine e brecha dos soldados
  {const HB=nacHullBuild(CC,TT);nacJanelas(CC,[parede,M(0x120c1a,{roughness:1,metalness:0}),teto]);nacTelao();nacBrecha(D,CC,HB.hullM);
   spaceSky({seed:7,neb:[[-.4,.25,-.9,110,0x3a2a8a],[.5,.1,.9,120,0x6a2a6a],[.9,.3,-.2,90,0x2a4a8a]],planets:[[.7,.35,-.6,6,0xd98a4a,0xe6c9a0]],moon:[-1,.17,.03,15]});
   opcGlb('nacJ02',(()=>{const g=new T.Group(),xs=HB.Bn.map(p=>p[0]);g.position.set((Math.min(...xs)+Math.max(...xs))/2,-3,0);world.add(g);return g})(),Math.abs(NAC_TIP[0]-NAC_CANOPY)+1,14,Math.max(...HB.Bn.map(p=>Math.abs(p[1])))*2,{long:1,stretch:1,onload:()=>{HB.canopy.visible=false}})}
  // rampas: superfície contínua por baixo da quina dos degraus de colisão (0,1 m): começa no chão (y 0) e o pé fica no máximo 0,1 m acima do desenho
  const rampM=new T.MeshStandardMaterial({map:nacTex('T05_Rampa',MR,MR),roughness:.91,metalness:.1,side:T.DoubleSide});
  for(const r of D.rampas){const dx=r.t[0]-r.b[0],dz=r.t[2]-r.b[2],L=Math.hypot(dx,dz),px=-dz/L*r.w/2,pz=dx/L*r.w/2,y0=.01,y1=r.t[1]+.03,S_=Math.hypot(L,r.t[1]-r.b[1]);
    const C_=[[r.b[0]+px,y0,r.b[2]+pz,0],[r.b[0]-px,y0,r.b[2]-pz,0],[r.t[0]-px,y1,r.t[2]-pz,S_],[r.t[0]+px,y1,r.t[2]+pz,S_]];
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(C_.flatMap(q=>q.slice(0,3)),3));g.setAttribute('uv',new T.Float32BufferAttribute(C_.flatMap(q=>[(q[0]-r.b[0]+1.9)/1.9,q[3]/2]),2));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();
    shell(new T.Mesh(g,rampM))}
  // escudo da pista e contenção da brecha: vidro de energia (bloqueia passagem e tiro)
  for(const [a,b] of [D.escudo]){const L=Math.hypot(b[0]-a[0],b[1]-a[1]),m=new T.Mesh(new T.PlaneGeometry(L,TT),new T.MeshBasicMaterial({color:0x5af0ff,transparent:true,opacity:.22,side:T.DoubleSide,depthWrite:false}));m.position.set((a[0]+b[0])/2,TT/2,(a[1]+b[1])/2);m.rotation.y=-Math.atan2(b[1]-a[1],b[0]-a[0]);world.add(m)}
  // corrimãos das varandas (seguram o boneco; bala e granada passam). Altura 1,45: não dá para escalar.
  {const rl=[],gm=new T.MeshStandardMaterial({color:0x9a86d0,transparent:true,opacity:.35,roughness:.2,metalness:.1,depthWrite:false});
   const rlO=[];
   for(const [ax,az,bx,bz] of D.rails){const L=Math.hypot(bx-ax,bz-az),n=Math.abs(ax-bx)<.01||Math.abs(az-bz)<.01?1:0;
     if(!n){const ux=(bx-ax)/L,uz=(bz-az)/L,h=.06,A=[ax-ux*h+uz*h,az-uz*h-ux*h,bx+ux*h+uz*h,bz+uz*h-ux*h,-uz,ux,.12];boxes.push(nacObb(A.concat([F2,F2+1.45]),'metal',1));rlO.push(A.concat([F2+1.0,F2+1.1]))}
     for(let k=0;k<n;k++){const x0=ax+(bx-ax)*k/n,z0=az+(bz-az)*k/n,x1=ax+(bx-ax)*(k+1)/n,z1=az+(bz-az)*(k+1)/n,h=.06;B(Math.min(x0,x1)-h,F2,Math.min(z0,z1)-h,Math.max(x0,x1)+h,F2+1.45,Math.max(z0,z1)+h,'metal',1);rl.push([Math.min(x0,x1)-h,F2+1.0,Math.min(z0,z1)-h,Math.max(x0,x1)+h,F2+1.1,Math.max(z0,z1)+h])}
     const g=new T.Mesh(new T.PlaneGeometry(L,1.0),gm);g.position.set((ax+bx)/2,F2+.5,(az+bz)/2);g.rotation.y=-Math.atan2(bz-az,bx-ax);shell(g)}
   const rlm=M(0x7cf05a,{emissive:0x2a6a10,roughness:.4});shell(new T.Mesh(nacBoxGeo(rl),rlm));if(rlO.length)shell(new T.Mesh(nacObbGeo(rlO,1),[rlm,rlm,rlm]))}
  // peças do catálogo (substitutos) + colisão pelo tipo
  const mats={body:M(0x3a2a4e,{roughness:.55,metalness:.35}),chit:M(0x6b4f8a,{roughness:.5,metalness:.3}),dark:M(0x2a2038,{roughness:.6,metalness:.4}),lav:M(0x9a86d0,{roughness:.45,metalness:.3}),
    cyan:new T.MeshStandardMaterial({color:0x5af0ff,emissive:0x2ab8d8,emissiveIntensity:.9,roughness:.2,metalness:.1}),lime:new T.MeshStandardMaterial({color:0x9cff4a,emissive:0x4ac01a,emissiveIntensity:1,roughness:.3}),
    lamp:new T.MeshBasicMaterial({color:0xdff6ff}),glow:new T.MeshBasicMaterial(Object.assign({color:0x7cf0ff,opacity:.28,side:T.DoubleSide},ADD))};
  const bx=(g,w,h,d,mat,x,y,z,ry)=>{const m=new T.Mesh(boxGeo(w,h,d),mat);m.position.set(x||0,(y||0)+h/2,z||0);if(ry)m.rotation.y=ry;m.userData.sub=1;g.add(m);return m};
  const cy=(g,r,h,mat,x,y,z,seg)=>{const m=new T.Mesh(new T.CylinderGeometry(r,r,h,seg||16),mat);m.position.set(x||0,(y||0)+h/2,z||0);m.userData.sub=1;g.add(m);return m};
  for(const [id,pc,x,y,z,giro,esp] of D.inst){const C=D.cat[pc],[L,P_,A_]=C.lpa,r=giro*Math.PI/180,c=Math.cos(r),s_=Math.sin(r),sg=esp?-1:1;
    const g=new T.Group();g.position.set(x,y,z);g.rotation.y=r;g.userData.peca=pc;g.userData.id=id;g.userData.esp=esp;world.add(g);
    const W_=(lx,lz)=>[x+lx*c+lz*s_,z-lx*s_+lz*c];
    // caixa local (lx0..lx1, lz0..lz1) → colisão; peça girada fora de 90° vira várias caixas pequenas por dentro
    const rect=(lx0,lx1,lz0,lz1,y0,y1,mt)=>{const right=Math.abs(s_)<.05||Math.abs(c)<.05;
      if(right){const a=W_(lx0,lz0),b=W_(lx1,lz1);const q=B(a[0],y0,a[1],b[0],y1,b[1],mt);if(y1-y0>.3)NAC.mm.push([q.minX,q.minZ,q.maxX,q.maxZ]);return}
      const lenX=lx1-lx0,lenZ=lz1-lz0,alongX=lenX>=lenZ,len=Math.max(lenX,lenZ),th=Math.min(lenX,lenZ),n=Math.max(1,Math.ceil(len/Math.max(.35,th))),h=th/2*.95;
      for(let k=0;k<n;k++){const t=(k+.5)/n,p=alongX?W_(lx0+lenX*t,(lz0+lz1)/2):W_((lx0+lx1)/2,lz0+lenZ*t),e=Math.max(h,len/n/2*.95);const hx=alongX?e:h,hz=alongX?h:e;
        const ex=Math.abs(c)*hx+Math.abs(s_)*hz,ez=Math.abs(s_)*hx+Math.abs(c)*hz,m=Math.min(ex,ez);const q=B(p[0]-m,y0,p[1]-m,p[0]+m,y1,p[1]+m,mt);NAC.mm.push([q.minX,q.minZ,q.maxX,q.maxZ])}};
    const full=mt=>rect(-L/2,L/2,-P_/2,P_/2,y,y+A_,mt);
    const col2=mt=>{const Lc=NACAR_COL2[pc];if(!Lc)return false;for(const [cx0,cz,ad,hl,ht,y0,y1] of Lc){const cx=esp?-cx0:cx0,a=(esp?180-ad:ad)*Math.PI/180,p=W_(cx,cz);const q=obb(p[0],p[1],a-r,hl,ht,y+y0,y+y1,mt);if(pc==='A04')q.cl=1;boxes.push(q);if(y1-y0>.3&&y0<1)NAC.mm.push([q.minX,q.minZ,q.maxX,q.maxZ])}return true};
    if(pc==='A01'){bx(g,L,A_*.8,P_,mats.body);const sc=bx(g,L*.86,.08,P_*.7,mats.cyan,0,A_*.8,.05);sc.rotation.x=-.35;bx(g,L*.12,A_,P_*.6,mats.chit,-L/2+L*.06);bx(g,L*.12,A_,P_*.6,mats.chit,L/2-L*.06);col2('metal')||full('metal')}
    else if(pc==='A02'){const m=cy(g,1,A_*.85,mats.chit,0,0,0,6);m.scale.set(L/2,1,P_/2);const t=cy(g,1,.08,mats.cyan,0,A_*.85,0,6);t.scale.set(L/2*.9,1,P_/2*.9);col2('metal')||rect(-L/2*.8,L/2*.8,-P_/2*.85,P_/2*.85,y,y+A_,'metal')}
    else if(pc==='A03'){const R=Math.min(L,P_)/2;cy(g,R,.6,mats.dark,0,0,0,24);cy(g,R*.72,A_-1.2,mats.cyan,0,.6,0,24);for(const yy of [1.4,3.2])cy(g,R*.8,.35,mats.lav,0,yy,0,24);cy(g,R*.95,.6,mats.dark,0,A_-.6,0,24);
      for(let k=0;k<6;k++){const a=k/6*Math.PI*2;bx(g,.25,A_*.7,.25,mats.lime,Math.cos(a)*R*.86,.6,Math.sin(a)*R*.86)}
      if(!col2('metal'))for(const [a,b] of [[.92,.38],[.38,.92],[.7,.7]])rect(-R*a,R*a,-R*b,R*b,y,y+A_,'metal');const l=new T.PointLight(0x7cf0ff,1.1,16);l.position.set(x,3,z);world.add(l)}
    else if(pc==='A04'){bx(g,1.5,1.5,P_,mats.chit,0,.35);bx(g,.9,.6,1.8,mats.cyan,0,1.85,P_*.18);bx(g,L,.25,2.4,mats.body,0,.95,-.4);bx(g,.5,1.0,1.6,mats.lav,-L/2+.3,.6,-.9);bx(g,.5,1.0,1.6,mats.lav,L/2-.3,.6,-.9);
      for(const sx of [-.45,.45])cy(g,.32,.1,mats.lime,sx,1.0,-P_/2-.05,10).rotation.x=Math.PI/2;
      if(!col2('metal'))for(const [a,b,c_,d,y0,y1] of NACAR_COL.A04)rect(a,b,c_,d,y+y0,y+y1,'metal')}
    else if(pc==='B01'){bx(g,L,A_,P_,mats.chit);bx(g,L+.02,.08,P_+.02,mats.lime,0,A_*.7);col2('crate')||full('crate')}
    else if(pc==='B02'){bx(g,L,A_,P_,mats.dark);bx(g,L*.8,.06,.02,mats.cyan,0,A_*.75,P_/2);col2('metal')||full('metal')}
    else if(pc==='B03'){bx(g,L,A_,P_,mats.lav);bx(g,L*.9,.1,P_+.02,mats.lime,0,A_-.25);col2('metal')||full('metal')}
    else if(pc==='B04'){cy(g,L/2,A_,mats.cyan,0,0,0,14);cy(g,L/2+.04,.15,mats.dark,0,0,0,14);cy(g,L/2+.04,.15,mats.dark,0,A_-.15,0,14);rect(-L/2*.85,L/2*.85,-P_/2*.85,P_/2*.85,y,y+A_,'metal')}
    else if(pc==='C01'){const po=-sg*.4;bx(g,.6,1.6,P_,mats.chit,po,0,0);const tor=new T.Mesh(new T.TorusGeometry(2.1,.28,8,12,Math.PI/2),mats.chit);tor.position.set(sg*1.7,1.5,0);if(sg>0)tor.rotation.z=Math.PI/2;tor.userData.sub=1;g.add(tor);
      col2('metal')||rect(sg>0?-.62:-.1,sg>0?.1:.62,-.25,.38,y,y+2.4,'metal')}
    else if(pc==='C02'){cy(g,L/2,A_,mats.cyan,0,0,0,24).material=new T.MeshStandardMaterial({color:0x2a5a7a,emissive:0x2ab8d8,emissiveIntensity:.5,roughness:.3})}
    else if(pc==='C03'){bx(g,L,A_,P_,mats.lime)}
    else if(pc==='C04'){bx(g,L,A_,P_,mats.dark);bx(g,L*.9,.12,P_+.02,mats.lime,0,A_*.55);
      const b=B(x-L/2,0,z-P_/2,x+L/2,A_,z+P_/2,'metal');B(x-L/2,A_,z-.07,x+L/2,TT,z+.07,'wall');const lint=new T.Mesh(boxGeo(L,TT-A_,.14),parede);lint.position.set(x,A_+(TT-A_)/2,z);shell(lint);
      const p=D.portais.find(q=>q.porta===id);NAC.doors.push({g,b,y0:y,o:0,t:0,x,z,sala:p?p.sala:null});NAC.mm.push([b.minX,b.minZ,b.maxX,b.maxZ])}
    else if(pc==='D01'){bx(g,L,A_*.4,P_,mats.chit);bx(g,L,A_*.6,.18,mats.body,0,A_*.4,-P_/2+.09);full('crate')}
    else if(pc==='D02'){bx(g,L,A_,P_,mats.body);bx(g,.08,A_*.8,.02,mats.lime,0,A_*.1,P_/2);col2('metal')}
    else if(pc==='D03'){bx(g,L,A_,P_,mats.lamp)}
    else if(pc==='D04'){const m=new T.Mesh(new T.PlaneGeometry(L,P_),mats.lime);m.rotation.x=-Math.PI/2;m.position.y=A_+.02;m.userData.sub=1;g.add(m)}
  }
  // portais: anel brilhante no meio dos dois meio-arcos; saltar no anel leva para a sala de chegada
  for(const p of D.portais){const ry=p.nrm*Math.PI/180,g=new T.Group();g.position.set(p.ent[0],0,p.ent[2]);g.rotation.y=ry;world.add(g);
    const ring=new T.Mesh(new T.TorusGeometry(1.05,.07,8,32),mats.lime);ring.position.y=1.35;g.add(ring);const disc=new T.Mesh(new T.CircleGeometry(1,32),mats.glow);disc.position.y=1.35;g.add(disc);
    NAC.portals.push({p,ring,disc,x:p.ent[0],z:p.ent[2],ax:Math.cos(ry),az:-Math.sin(ry),nx:Math.sin(ry),nz:Math.cos(ry)})}
  // luzes (poucas, celular): cabine, nexo, estratégia, doca, hangar
  for(const [lx,lz,col] of [[-44.3,-0.6,0xbfe8ff],[-24.8,3.6,0xc9a8ff],[-1.3,-29.5,0xbfe8ff],[15.5,21.8,0xffb08a],[25,-0.6,0xbfe8ff],[39,-0.6,0xbfe8ff],[0,30,0xff9a7a]]){const l=new T.PointLight(col,.85,24);l.position.set(lx,6.5,lz);world.add(l)}
  // nomes das áreas (mapa e chão)
  const cen=pts=>{let a=0,cx=0,cz=0;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const f=pts[j][0]*pts[i][1]-pts[i][0]*pts[j][1];a+=f;cx+=(pts[j][0]+pts[i][0])*f;cz+=(pts[j][1]+pts[i][1])*f}return a?[cx/(3*a),cz/(3*a)]:pts[0]};
  const LB=[];for(const b of D.bombs){const [cx,cz]=cen(b.per);LB.push([b.nome.toUpperCase()+' · '+b.id,cx,cz])}
  for(const k in D.zonas){const [cx,cz]=cen(D.zonas[k][0]);LB.push([k.toUpperCase(),cx,cz])}
  for(const r of D.rotas)if(['A1','B1'].includes(r.id)){const e=r.eixo,m=e[Math.floor(e.length/2)];LB.push([r.nome.toUpperCase(),m[0],m[1]])}
  for(const [n,x,z] of LB){MAPLABELS.push({t:n,x,z});const c=document.createElement('canvas');c.width=512;c.height=128;const g2=c.getContext('2d');g2.font='bold 64px "Chakra Petch",sans-serif';g2.textAlign='center';g2.textBaseline='middle';g2.fillStyle='rgba(220,205,255,.55)';g2.fillText(n,256,66);
    const m=new T.Mesh(new T.PlaneGeometry(5,1.25),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,.03,z+2.4);world.add(m)}
  // paredes de preparação (verde = ataque/soldados, vermelha = defesa/alienígenas), transparentes, do chão ao teto
  for(const br of D.bars){const col=br.lado==='ATQ'?0x3affb0:0xff4a3a,y=br.y,BH_=TT-y-.05;
    for(let i=0;i<br.pts.length-1;i++){const [x1,z1]=br.pts[i],[x2,z2]=br.pts[i+1],L=Math.hypot(x2-x1,z2-z1),ang=Math.atan2(z2-z1,x2-x1);
      const c=document.createElement('canvas');c.width=c.height=128;const g2=c.getContext('2d');g2.fillStyle='rgba(255,255,255,.35)';g2.fillRect(0,0,128,128);g2.strokeStyle='#fff';g2.lineWidth=3;
      for(let yy=0;yy<160;yy+=22)for(let xx=0;xx<160;xx+=26){const ox=xx+((yy/22)%2)*13;g2.beginPath();for(let q=0;q<6;q++){const a=q/6*Math.PI*2;g2.lineTo(ox+Math.cos(a)*11,yy+Math.sin(a)*11)}g2.closePath();g2.stroke()}
      const tx=new T.CanvasTexture(c);tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.repeat.set(Math.max(1,L/1.5),5);
      const m=new T.Mesh(new T.PlaneGeometry(L+.3,BH_),new T.MeshBasicMaterial({color:col,map:tx,transparent:true,opacity:.7,side:T.DoubleSide,depthWrite:false}));m.position.set((x1+x2)/2,y+BH_/2,(z1+z2)/2);m.rotation.y=-ang;world.add(m);
      const n=Math.max(1,Math.ceil(L/.35));for(let q=0;q<=n;q++){const x=x1+(x2-x1)*q/n,z=z1+(z2-z1)*q/n,b={minX:x-.22,maxX:x+.22,minY:y+.01,maxY:y+BH_,minZ:z-.22,maxZ:z+.22,mt:'glass'};BARS.push({b,m:q===0?m:null,col})}}}
  // nascimentos: ataque (soldados) na Brecha lateral, defesa (alienígenas) na Sala de estratégia
  TSPAWNS=[D.spawnAtq.map(([x,z])=>({x,y:0,z})),D.spawnDef.map(([x,z])=>({x,y:0,z}))];
  const S0=(pts,dx,dz)=>{const q=cen(pts);return {x:q[0]+(dx||0),y:0,z:q[1]+(dz||0)}};
  SPAWNS=TSPAWNS[0].concat(TSPAWNS[1],[S0(D.zonas['Nexo'][0]),S0(D.zonas['Doca'][0]),S0(D.zonas['Pista C'][0]),S0(D.bombs[0].per,4),S0(D.bombs[1].per,0,6),S0(D.bombs[2].per,-6),{x:-30,y:0,z:27},{x:-24,y:0,z:-16},{x:21,y:0,z:-24}]);
  const site=(n,x,z,r)=>({n,x,y:0,z,r,nosnap:1});
  MAPOBJ.nacar={sites:[site('A',-42.5,-.2,5),site('B',-3.5,-.6,6.5),site('C',30.5,.4,4.8)],flags:[S0(D.zonas['Brecha lateral'][0],0,-2),S0(D.zonas['Estratégia'][0],0,2)],
    dom:[site('A',-42.5,-.2,4),site('B',-3.5,-.6,5),site('C',30.5,.4,4)]};
  // modelos de verdade, se já existirem (sem eles fica o substituto)
  for(const pc in NACAR_GLB){const url=NACAR_GLB[pc];glbExists(url,()=>gltfLoader.load(url,gl=>{if(world!==w0)return;const bb=new T.Box3().setFromObject(gl.scene),sz=bb.getSize(new T.Vector3()),C=D.cat[pc];if(!C||sz.x<=0)return;const [L,P_,A_]=C.lpa,k=Math.min(L/sz.x,A_/Math.max(sz.y,1e-3),P_/Math.max(sz.z,1e-3));
    for(const g of world.children.filter(o=>o.userData&&o.userData.peca===pc)){g.userData.glb=1;for(const o of g.children)if(o.userData.sub)o.visible=false;const m=gl.scene.clone();m.scale.set(k*(g.userData.esp?-1:1),k,k);m.position.set(-(bb.min.x+bb.max.x)/2*k*(g.userData.esp?-1:1),-bb.min.y*k,-(bb.min.z+bb.max.z)/2*k);
      if(g.userData.esp)m.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.side=T.DoubleSide}});g.add(m)}},undefined,()=>{}))}
  // folha das 16 peças: a geometria de cada nó vai para o mundo da folha, base no chão e centro em x/z, e é esticada para o lpa_m (a colisão continua pelos volumes simples)
  if(gltfLoader)gltfLoader.load(NACAR_SHEET,gl=>{if(world!==w0)return;gl.scene.updateMatrixWorld(true);
    for(const pc in NACAR_SHEET_NOS){const nd=gl.scene.getObjectByName('tripo_part_'+NACAR_SHEET_NOS[pc]),C=D.cat[pc];if(!nd||!nd.isMesh||!C)continue;
      const geo=nd.geometry.clone();geo.applyMatrix4(nd.matrixWorld);geo.computeBoundingBox();const bb=geo.boundingBox;geo.translate(-(bb.min.x+bb.max.x)/2,-bb.min.y,-(bb.min.z+bb.max.z)/2);
      const sx=bb.max.x-bb.min.x,sy=bb.max.y-bb.min.y,sz=bb.max.z-bb.min.z,[L,P_,A_]=C.lpa,mat=nd.material;if(mat.map)mat.map.encoding=T.sRGBEncoding;mat.side=T.DoubleSide;mat.metalness=Math.min(mat.metalness||0,.4);
      for(const g of world.children.filter(o=>o.userData&&o.userData.peca===pc)){if(g.userData.glb)continue;for(const o of g.children)if(o.userData.sub)o.visible=false;
        const m=new T.Mesh(geo,mat);m.scale.set(L/sx*(g.userData.esp?-1:1),A_/sy,P_/sz);m.userData.sub=1;m.userData.folha=1;g.add(m)}}},undefined,()=>{});
  glbExists(NACAR_MAPGLB,()=>gltfLoader.load(NACAR_MAPGLB,gl=>{if(world!==w0)return;gl.scene.position.set(...NACAR_MAPGLB_OFF);world.add(gl.scene);for(const m of NAC.shell)if(!m.userData.teto)m.visible=false},undefined,()=>{}));
  bgDirty();buildNav();vespSnap();
}
// portas das salas de chegada e portais (só o próprio jogador usa; bots não entram nos portais)
function nacTick(dt){
  if(mapName!=='nacar'||!mode)return;NAC.cd=Math.max(0,(NAC.cdT||0)-performance.now())/1000;
  for(const d of NAC.doors){const inside=me.alive&&d.sala&&nacPip(me.pos.x,me.pos.z,d.sala)&&me.pos.z<d.z&&Math.hypot(me.pos.x-d.x,me.pos.z-d.z)<2.2,near=me.alive&&Math.abs(me.pos.x-d.x)<1.6&&Math.abs(me.pos.z-d.z)<1.2;
    if(inside)d.t=1.2;else if(!near)d.t=Math.max(0,d.t-dt);const want=d.t>0?1:0;d.o=clamp(d.o+(want?dt*3:-dt*2.5),0,1);
    const has=boxes.includes(d.b);if(d.o>.7&&has){boxes=boxes.filter(b=>b!==d.b);bgDirty()}else if(d.o<.3&&!has){boxes.push(d.b);bgDirty()}d.g.position.y=d.y0+d.o*2.85}
  for(const P of NAC.portals){const off=bombMode()&&prepT>0&&P.p.prep!=='defesa'||!!AREA&&(!inArea(P.x,0,P.z)||!inArea(P.p.dest[0],P.p.dest[1],P.p.dest[2]));P.disc.visible=!off;P.ring.rotation.z+=dt*.6;
    if(off||NAC.cd>0||!me.alive)continue;const dx=me.pos.x-P.x,dz=me.pos.z-P.z,a=dx*P.ax+dz*P.az,n=dx*P.nx+dz*P.nz;
    if(Math.abs(a)<P.p.gat[0]/2&&Math.abs(n)<P.p.gat[1]/2+.25&&me.pos.y<P.p.gat[2]-.5){burst(new T.Vector3(me.pos.x,me.pos.y+1,me.pos.z),0x9cff4a,18,5);
      me.pos.set(P.p.dest[0],P.p.dest[1]+.02,P.p.dest[2]);me.vy=0;me.yaw=Math.PI;NAC.cdT=performance.now()+1200;NAC.cd=1.2;tone(320,880,.35,.12,'sine');sub('Portal: siga para a porta da sala',1.6)}}
}
/* ----- Ruptura: Plante a Bomba 5×5 feito da junção da Véspera (nave dos soldados) e do Nácar (nave alienígena), destruídas -----
   Dados: js/ruptura_data.js (gerado por tools/ruptura/gerar_ruptura.py a partir de tools/ruptura/Ruptura_V8.json). Não editar à mão.
   Visual e colisão saem das MESMAS caixas (pisos, paredes, coberturas), então não há parede invisível.
   Aliens atacam (saem do Motor do Nácar), soldados defendem (saem da Brecha da Véspera). Alvos A (Motor da Véspera, 2º andar), B (fragmento central), C (Hangar do Nácar). */
const RUP={portals:[],cd:0,lock:-1,board:null,boardM:null,hits:0,field:false,fieldB:null,fieldM:null,jets:[],wreck:[],btn:null,btnM:null,mm:null};
const RUPTEX={};
function rupTex(path,rx,ry){const k=path;if(RUPTEX[k])return RUPTEX[k];const t=new T.TextureLoader().load(path);t.encoding=T.sRGBEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return RUPTEX[k]=t}
// caixas (alinhadas ou giradas) num desenho só: item [cx,cz,ang,hl,ht,y0,y1]; grupos: lados, topo, fundo
function rupBoxGeo(L,sc){sc=sc||4;const pos=[],nor=[],uv=[],idx=[[],[],[]];let v=0;
  const quad=(P,n,gi,U)=>{for(let k=0;k<4;k++){const p=P[k];pos.push(p[0],p[1],p[2]);nor.push(n[0],n[1],n[2]);uv.push(...U(p))}idx[gi].push(v,v+1,v+2,v,v+2,v+3);v+=4};
  for(const [cx,cz,ang,hl,ht,y0,y1] of L){const ux=Math.cos(ang),uz=Math.sin(ang),px=-uz,pz=ux;
    const C=[[cx-ux*hl-px*ht,cz-uz*hl-pz*ht],[cx+ux*hl-px*ht,cz+uz*hl-pz*ht],[cx+ux*hl+px*ht,cz+uz*hl+pz*ht],[cx-ux*hl+px*ht,cz-uz*hl+pz*ht]];
    for(let i=0;i<4;i++){const p=C[i],q=C[(i+1)%4],l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(l<1e-4)continue;const ex=(q[0]-p[0])/l,ez=(q[1]-p[1])/l,fx=ez,fz=-ex;
      // fora = lado oposto ao centro
      const sgn=((p[0]+q[0])/2-cx)*fx+((p[1]+q[1])/2-cz)*fz>0?1:-1,nx=fx*sgn,nz=fz*sgn;
      const P=sgn>0?[[q[0],y0,q[1]],[p[0],y0,p[1]],[p[0],y1,p[1]],[q[0],y1,q[1]]]:[[p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]]];
      quad(sgn>0?P:P,[nx,0,nz],0,p_=>[(p_[0]*-nz+p_[2]*nx)/sc,p_[1]/sc])}
    const top=C.map(([x,z])=>[x,y1,z]),bot=C.map(([x,z])=>[x,y0,z]);
    quad([top[3],top[2],top[1],top[0]],[0,1,0],1,p_=>[p_[0]/sc,p_[2]/sc]);quad(bot,[0,-1,0],2,p_=>[p_[0]/sc,p_[2]/sc])}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(idx[0].concat(idx[1],idx[2]));g.addGroup(0,idx[0].length,0);g.addGroup(idx[0].length,idx[1].length,1);g.addGroup(idx[0].length+idx[1].length,idx[2].length,2);g.computeBoundingSphere();return g}
const rupA2O=b=>[(b[0]+b[3])/2,(b[2]+b[5])/2,0,(b[3]-b[0])/2,(b[5]-b[2])/2,b[1],b[4]];
// polígono (x,z) extrudado de y0 a y1 (com furos)
function rupExtrude(ring,holes,y0,y1,mat,uvs){const sh=new T.Shape(ring.map(([x,z])=>new T.Vector2(x,-z)));for(const h of holes||[])sh.holes.push(new T.Path(h.map(([x,z])=>new T.Vector2(x,-z))));
  const g=new T.ExtrudeGeometry(sh,{depth:Math.max(.02,y1-y0),bevelEnabled:false,UVGenerator:{generateTopUV:(gm,v,a,b,c)=>[a,b,c].map(i=>new T.Vector2(v[i*3]/(uvs||4),v[i*3+1]/(uvs||4))),
    generateSideWallUV:(gm,v,a,b,c,d)=>{const q=[a,b,c,d].map(i=>[v[i*3],v[i*3+1],v[i*3+2]]),hz=Math.abs(q[0][1]-q[1][1])<Math.abs(q[0][0]-q[1][0]);return q.map(p=>new T.Vector2((hz?p[0]:p[1])/(uvs||4),p[2]/(uvs||4)))}}});
  g.rotateX(-Math.PI/2);g.translate(0,y0,0);const m=new T.Mesh(g,mat);world.add(m);return m}
function rupBar(br){// barreira de preparação: plano transparente (verde = soldados, vermelho = aliens); bloqueia gente, tiro e granada, não a visão
  const col=br.eq==='ataque'?0xff4a3a:0x3affb0;
  for(let i=0;i<br.pts.length-1;i++){const [x1,z1]=br.pts[i],[x2,z2]=br.pts[i+1],L=Math.hypot(x2-x1,z2-z1),ang=Math.atan2(z2-z1,x2-x1),y=br.y,H=br.h;
    const c=document.createElement('canvas');c.width=c.height=128;const g2=c.getContext('2d');g2.fillStyle='rgba(255,255,255,.35)';g2.fillRect(0,0,128,128);g2.strokeStyle='#fff';g2.lineWidth=3;
    for(let yy=0;yy<160;yy+=22)for(let xx=0;xx<160;xx+=26){const ox=xx+((yy/22)%2)*13;g2.beginPath();for(let q=0;q<6;q++){const a=q/6*Math.PI*2;g2.lineTo(ox+Math.cos(a)*11,yy+Math.sin(a)*11)}g2.closePath();g2.stroke()}
    const tx=new T.CanvasTexture(c);tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.repeat.set(Math.max(1,L/1.5),Math.max(1,H/1.5));
    const m=new T.Mesh(new T.PlaneGeometry(L+.1,H),new T.MeshBasicMaterial({color:col,map:tx,transparent:true,opacity:.7,side:T.DoubleSide,depthWrite:false}));m.position.set((x1+x2)/2,y+H/2,(z1+z2)/2);m.rotation.y=-ang;world.add(m);
    const b=obbSeg(x1,z1,x2,z2,.2,0,y-.3,y+H,'barreira');b.nv=1;BARS.push({b,m,col})}}
function buildRuptura(){
  clearWorld();mapName='ruptura';const D=window.RUPTURA_DATA;if(!D){buildMoon();return}
  BOUNDS={x:D.bounds[0],z:D.bounds[1]};scene.background=new T.Color(0x05060f);scene.fog=new T.Fog(0x05060f,55,170);amb.intensity=.5;hemi.intensity=.8;
  if(camera.far<320){camera.far=320;camera.updateProjectionMatrix()}
  RUP.portals=[];RUP.cd=0;RUP.lock=-1;RUP.jets=[];RUP.wreck=[];RUP.hits=0;RUP.field=false;RUP.mm=null;const w0=world;
  const MTK={floor:'metal',frag:'metal',rock:'rock',slab:'wall',ceil:'wall',ramp:'metal',balc:'metal',stair:'metal',spiral:'metal',mast:'metal',support:'crate'};
  const vis={};const add=(k,b)=>{(vis[k]=vis[k]||[]).push(b)};
  for(const a of D.aabb){const k=a[6],mt=k.startsWith('cov:')?k.slice(4):(MTK[k]||'metal'),b={minX:a[0],maxX:a[3],minY:a[1],maxY:a[4],minZ:a[2],maxZ:a[5],mt};if(k==='ceil')b.cl=1;boxes.push(b);add(k,rupA2O(a))}
  for(const o of D.obb){const k=o[7],mt=k.startsWith('cov:')?k.slice(4):(MTK[k]||'metal'),b=obb(o[0],o[1],o[2],o[3],o[4],o[5],o[6],mt);if(k==='ceil')b.cl=1;boxes.push(b);add(k,o)}
  for(const w of D.walls){const b=obb(w[0],w[1],w[2],w[3],w[4],w[5],w[6],w[7]==='shield'?'barreira':'wall');b.cl=1;boxes.push(b);add(w[7],w)}
  // corrimãos (seguram o boneco até 1,45 m para não escalar; bala e granada passam)
  const railV=[],railG=[];for(const [ax,az,bx,bz,y] of D.rails){boxes.push(obbSeg(ax,az,bx,bz,.12,0,y,y+1.45,'metal',1));const L=Math.hypot(bx-ax,bz-az),ang=Math.atan2(bz-az,bx-ax);railV.push([(ax+bx)/2,(az+bz)/2,ang,L/2,.05,y+.98,y+1.08]);railG.push([(ax+bx)/2,(az+bz)/2,ang,L/2,.015,y,y+1.45])}
  // materiais (texturas do Nácar e da Véspera já no jogo)
  const nChao=new T.MeshStandardMaterial({map:rupTex('img/nacar/Nacar_T01_Chao.jpg'),roughness:.76,metalness:.1}),nPar=new T.MeshStandardMaterial({map:rupTex('img/nacar/Nacar_T02_Parede.jpg'),roughness:.62,metalness:.1}),
    nTeto=new T.MeshStandardMaterial({map:rupTex('img/nacar/Nacar_T03_Teto.jpg'),roughness:.74,metalness:.1,side:T.DoubleSide}),nRamp=new T.MeshStandardMaterial({map:rupTex('img/nacar/Nacar_T05_Rampa.jpg'),roughness:.9,metalness:.1}),
    vChao=new T.MeshStandardMaterial({map:rupTex('img/ruptura/Vesp_piso.jpg'),roughness:.6,metalness:.2}),vPar=new T.MeshStandardMaterial({map:rupTex('img/ruptura/Vesp_parede.jpg'),roughness:.6,metalness:.2}),
    vTeto=new T.MeshStandardMaterial({map:rupTex('img/ruptura/Vesp_teto.jpg'),roughness:.6,metalness:.2,side:T.DoubleSide}),vStep=new T.MeshStandardMaterial({map:rupTex('img/ruptura/Vesp_step.jpg'),roughness:.55,metalness:.3}),
    vCrate=new T.MeshStandardMaterial({map:rupTex('img/ruptura/Vesp_crate.jpg'),roughness:.55,metalness:.3}),vMetal=new T.MeshStandardMaterial({map:rupTex('img/ruptura/Vesp_metal.jpg'),color:0x8a93a6,roughness:.5,metalness:.4}),
    perigo=new T.MeshStandardMaterial({map:rupTex('img/ruptura/Vesp_perigo.jpg'),roughness:.6,metalness:.2}),
    rock=new T.MeshStandardMaterial({color:0x2e2638,roughness:.95,metalness:.05}),frag=new T.MeshStandardMaterial({map:rupTex('img/nacar/Nacar_T01_Chao.jpg'),color:0xb8b0c8,roughness:.8,metalness:.15}),
    dark=M(0x14101e,{roughness:1,metalness:0}),shield=new T.MeshBasicMaterial({color:0x5af0ff,transparent:true,opacity:.22,side:T.DoubleSide,depthWrite:false});
  const mesh=(L,mats,sc,nm)=>{if(L&&L.length){const m=new T.Mesh(rupBoxGeo(L,sc),mats);m.name=nm||'';world.add(m);return m}};
  mesh(vis.wallN,[nPar,nPar,dark],4.5);mesh(vis.wallV,[vPar,vPar,dark],4.7);mesh(vis.wallD,[vMetal,vMetal,vMetal],2.2);if(vis.shield)mesh(vis.shield,[shield,shield,shield]);
  {const cm=mesh(vis.ceil,[dark,dark,nTeto]);if(cm)cm.userData.teto=1}mesh(vis.ramp,[nRamp,nRamp,nRamp],2);mesh(vis.balc,[nPar,nChao,nTeto]);mesh(vis.stair,[vStep,vStep,vStep],1);mesh(vis.spiral,[vStep,vStep,vStep],1);mesh(vis.mast,[vMetal,vMetal,vMetal]);
  mesh(vis.support,[vCrate,vCrate,vCrate],1.4);
  {const rm=M(0x7cf05a,{emissive:0x2a6a10,roughness:.4}),gm=new T.MeshStandardMaterial({color:0x9a86d0,transparent:true,opacity:.28,roughness:.2,metalness:.1,depthWrite:false,side:T.DoubleSide});mesh(railV,[rm,rm,rm]);mesh(railG,[gm,gm,gm])}
  // pisos: polígonos de verdade (com furos), extrudados até a espessura da colisão
  const FM={N:nChao,V1:vChao,V2:vChao,D1:vMetal,HM:nChao,HH:nChao,HA:nChao},fragSide=frag.clone(),rockSide=rock.clone();
  const rep=t=>{t.wrapS=t.wrapT=T.RepeatWrapping},white=m=>t=>{rep(t);m.color.setHex(0xffffff)};
  opcTex('rupT01',frag,{onload:white(frag)});opcTex('rupT02',rock,{onload:white(rock)});opcTex('rupT02',rockSide,{onload:white(rockSide)});opcTex('rupT05',fragSide,{onload:white(fragSide)});
  for(const f of D.floors){if(['HM','HH','HA'].includes(f.L))continue;const mt=FM[f.L]||(f.L[0]==='R'?[rock,rockSide]:[frag,fragSide]);rupExtrude(f.e,f.h,f.y0,f.y,mt)}
  // céus (plataformas do Nácar): desenhados pelas próprias caixas da colisão (tampo e laterais)
  // rampas: superfície lisa por cima dos degraus de colisão
  for(const r of D.ramps){const dx=r.t[0]-r.b[0],dz=r.t[1]-r.b[1],L=Math.hypot(dx,dz),px=-dz/L*r.w/2,pz=dx/L*r.w/2,y0=.075,y1=r.h+.075;
    const C_=[[r.b[0]+px,y0,r.b[1]+pz],[r.b[0]-px,y0,r.b[1]-pz],[r.t[0]-px,y1,r.t[1]-pz],[r.t[0]+px,y1,r.t[1]+pz]],g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(C_.flat(),3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,L/2,0,L/2],2));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshStandardMaterial({map:nRamp.map,roughness:.9,side:T.DoubleSide}));world.add(m)}
  // coberturas: polígono extrudado (caixas, chapas, rochas); interceptores do Hangar com modelo de caça
  const CM={crate:vCrate,rock,plate:vMetal,metal:new T.MeshStandardMaterial({color:0x4a3f62,roughness:.55,metalness:.35}),core:new T.MeshStandardMaterial({color:0xff7a2a,emissive:0xff5a1a,emissiveIntensity:.6,roughness:.3})};
  for(const c of D.cov){if(c.k==='jet'){rupJet(c);continue}const mt=c.L[0]==='V'&&c.k==='crate'?vCrate:c.L==='N'&&c.k==='crate'?new T.MeshStandardMaterial({map:vCrate.map,color:0xc9b8ff,roughness:.55,metalness:.3}):CM[c.k]||CM.metal;rupExtrude(c.p,[],c.y,c.y+c.h,mt,c.k==='crate'?1.5:3)}
  // varanda: metal em volta, tábuas (quebram com tiros depois da largada), mureta da abertura e botão do campo transparente
  {const V=D.varanda;for(const o of V.metal){boxes.push(obb(o[0],o[1],o[2],o[3],o[4],o[5],o[6],'wall'))}mesh(V.metal,[vMetal,vMetal,vMetal],2);
   const t=V.tabua,b=obb(t[0],t[1],t[2],t[3],t[4],t[5],t[6],'crate');b.brk=1;boxes.push(b);RUP.board=b;
   const wc=document.createElement('canvas');wc.width=128;wc.height=128;const g2=wc.getContext('2d');for(let i=0;i<4;i++){g2.fillStyle=['#8a5a32','#7a4e2a','#94643a','#6e4524'][i];g2.fillRect(0,i*32,128,31)}g2.fillStyle='#3a2410';for(let i=0;i<4;i++){g2.fillRect(0,i*32+30,128,2);g2.fillRect(10,i*32+12,6,6);g2.fillRect(110,i*32+12,6,6)}
   const wm=new T.MeshStandardMaterial({map:new T.CanvasTexture(wc),roughness:.85});wm.map.wrapS=wm.map.wrapT=T.RepeatWrapping;opcTex('rupT03',wm);RUP.boardM=mesh([t],[wm,wm,wm],1.4);
   // mureta (14 trechos, metal: segura a bala) + grade de energia em cima (segura gente, deixa a bala e a visão passar)
   const mu=[];for(const [ax,az,bx,bz,h] of V.mureta){const L=Math.hypot(bx-ax,bz-az),ang=Math.atan2(bz-az,bx-ax);const o=[(ax+bx)/2,(az+bz)/2,ang,L/2+.01,.12,8,8+h];mu.push(o);boxes.push(obb(...o,'metal'))}mesh(mu,[perigo,vMetal,vMetal],1);
   const [ax,az,bx,bz]=V.abertura,L=Math.hypot(bx-ax,bz-az),ang=Math.atan2(bz-az,bx-ax);boxes.push(obbSeg(ax,az,bx,bz,.1,0,8,12.7,'metal',1));
   const gc=document.createElement('canvas');gc.width=64;gc.height=64;const g3=gc.getContext('2d');g3.fillStyle='rgba(120,240,255,.18)';g3.fillRect(0,0,64,64);g3.strokeStyle='rgba(150,245,255,1)';g3.lineWidth=3;g3.strokeRect(1,1,62,62);const gt=new T.CanvasTexture(gc);gt.wrapS=gt.wrapT=T.RepeatWrapping;gt.repeat.set(L/1.2,4.7/1.2);
   const gm=new T.Mesh(new T.PlaneGeometry(L,4.7),new T.MeshBasicMaterial({map:gt,color:0x9af6ff,transparent:true,opacity:.32,side:T.DoubleSide,depthWrite:false}));gm.position.set((ax+bx)/2,8+4.7/2,(az+bz)/2);gm.rotation.y=-ang;world.add(gm);
   // campo transparente (desligado): segura tiro e granada nos dois sentidos, não a visão
   const fb=obbSeg(ax,az,bx,bz,.16,0,8,12.7,'barreira');fb.nv=1;RUP.fieldB=fb;
   const fm=new T.Mesh(new T.PlaneGeometry(L,4.7),new T.MeshBasicMaterial({color:0x5ab8ff,map:hexTexCol?hexTexCol('#5ab8ff'):null,transparent:true,opacity:.35,side:T.DoubleSide,depthWrite:false}));fm.position.copy(gm.position);fm.rotation.y=-ang;fm.visible=false;world.add(fm);RUP.fieldM=fm;opcTex('rupT04',fm.material,{onload:t=>{rep(t);t.repeat.set(L/1.2,4.7/1.2)}});
   // botão no batente
   const [bx_,bz_,by_]=V.botao,bg=new T.Group();bg.position.set(bx_,by_,bz_);world.add(bg);const base=new T.Mesh(new T.BoxGeometry(.5,by_+.3-8,.5),vMetal);base.position.y=(8+by_+.3)/2-by_;bg.add(base);boxes.push({minX:bx_-.25,maxX:bx_+.25,minY:8,maxY:by_+.3,minZ:bz_-.25,maxZ:bz_+.25,mt:'metal'});
   const bt=new T.Mesh(new T.CylinderGeometry(.13,.13,.08,16),new T.MeshStandardMaterial({color:0x3aff8a,emissive:0x1aaa4a,emissiveIntensity:1}));bt.rotation.x=Math.PI/2;bt.position.set(0,.05,0);bt.position.addScaledVector(new T.Vector3(V.nin[0],0,V.nin[1]),.27);bg.add(bt);RUP.btnM=bt;
   const it={kind:'rupbtn',x:bx_,y:8,z:bz_,label:'Ligar campo',dur:1e9,col:null,
     can:f=>!RUP.field&&f.alive&&prepT<=0&&!LOBBY&&Math.hypot(f.pos.x-bx_,f.pos.z-bz_)<V.alcance+.3&&los(new T.Vector3(f.pos.x,f.pos.y+1.5,f.pos.z),new T.Vector3(bx_+V.nin[0]*.32,by_,bz_+V.nin[1]*.32)),
     use:()=>{if(RUP.field)return;rupField(true);if(mode==='mp')netSend({t:'rup',k:'campo'})}};
   INTER.push(it);it.i=INTER.length-1;it.open=false;RUP.btn=it}
  // grelhas do duto D1 (pular embaixo da grelha sobe pela abertura)
  {const fr=M(0x3a4258,{metalness:.6,roughness:.4});for(const [x,z,y] of D.grates){const g=new T.Group();g.position.set(x,y,z);g.rotation.y=-Math.PI/4;world.add(g);for(const [w,d,px,pz] of [[1.7,.1,0,-.8],[1.7,.1,0,.8],[.1,1.7,-.8,0],[.1,1.7,.8,0]]){const q=new T.Mesh(new T.BoxGeometry(w,.06,d),perigo);q.position.set(px,.03,pz);g.add(q)}
    const gr=new T.Mesh(new T.BoxGeometry(1.4,.04,.5),fr);gr.position.set(0,-.25,.4);gr.rotation.x=-.9;g.add(gr);const l=new T.PointLight(0x5af0ff,.5,6);l.position.set(x,y-1.6,z);world.add(l)}}
  // barreiras da preparação (13): somem na largada
  for(const br of D.bars)rupBar(br);
  // portais de parede: oval vertical; encostar leva para a chegada
  for(const [i,p] of D.portais.entries()){const col=p.cor==='amarelo'?0xffe24a:0xdc96ff,g=new T.Group(),[ex,ez,ey]=p.ent;g.position.set(ex,ey,ez);g.rotation.y=Math.atan2(p.n[0],p.n[1]);world.add(g);
    const ring=new T.Mesh(new T.TorusGeometry(1,.09,8,36),new T.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.9,roughness:.3}));ring.scale.set(p.w/2,p.h/2,1);ring.position.set(0,p.h/2+.05,.05);ring.name='deco';g.add(ring);
    const disc=new T.Mesh(new T.CircleGeometry(1,36),new T.MeshBasicMaterial(Object.assign({color:col,opacity:.33,side:T.DoubleSide},ADD)));disc.scale.set(p.w/2*.95,p.h/2*.95,1);disc.position.copy(ring.position);disc.position.z+=.02;disc.name='deco';g.add(disc);
    const l=new T.PointLight(col,.7,7);l.position.set(ex+p.n[0]*.8,ey+1.8,ez+p.n[1]*.8);world.add(l);RUP.portals.push({p,i,ring,disc})}
  // luzes (poucas, celular)
  for(const [x,z,y,c] of [[-21,-63,6,0xbfe8ff],[9,-67,6,0xbfe8ff],[29,-57,6,0xbfe8ff],[-33,-38,6,0xc9a8ff],[-10,-32,6,0xffb08a],[-8,0,3,0xff9a7a],[-9,23,3,0xbfe8ff],[-22,30,10.5,0xff9a5a],[-22,57,10.5,0xffc08a],[-2,40,3,0xbfe8ff],[5,70,3,0xbfe8ff],[18,50,10.5,0xbfe8ff],[-8,78,3,0xbfe8ff]]){const l=new T.PointLight(c,.85,26);l.position.set(x,y,z);world.add(l)}
  spaceSky({seed:11,neb:[[-.3,.2,-.9,120,0x3a2a8a],[.5,.1,.9,120,0x8a2a6a],[.9,.25,-.1,90,0x2a4a8a]],planets:[[.6,.3,-.6,9,0xd98a4a,0xe6c9a0],[-.6,.2,.8,14,0x3a6bd5,0]]});
  // nomes das áreas (mapa e chão)
  for(const [n,x,z,y] of D.labels){MAPLABELS.push({t:n,x,z,f:y>6?1:0});const c=document.createElement('canvas');c.width=512;c.height=128;const g2=c.getContext('2d');g2.font='bold 64px "Chakra Petch",sans-serif';g2.textAlign='center';g2.textBaseline='middle';g2.fillStyle='rgba(225,215,255,.55)';g2.fillText(n,256,66);
    const m=new T.Mesh(new T.PlaneGeometry(5,1.25),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,y+.03,z);world.add(m)}
  // nascimentos: ataque (aliens) no Motor do Nácar, defesa (soldados) na Brecha da Véspera
  TSPAWNS=[D.spawnAtq.map(([x,z])=>({x,y:0,z})),D.spawnDef.map(([x,z])=>({x,y:0,z}))];
  SPAWNS=TSPAWNS[0].concat(TSPAWNS[1],D.labels.filter(q=>!['B','K1','K2','VARANDA','TÚNEL'].includes(q[0])).map(([n,x,z,y])=>({x,y,z})));
  const st=s=>({n:s.n,x:s.p[0],y:s.p[2],z:s.p[1],r:Math.max(s.r,2.5),nosnap:1});
  MAPOBJ.ruptura={sites:D.sites.map(st),flags:[{x:D.spawnAtq[2][0],y:0,z:D.spawnAtq[2][1]+3},{x:D.spawnDef[2][0],y:0,z:D.spawnDef[2][1]-3}],dom:D.sites.map(s=>Object.assign(st(s),{r:4}))};
  bgDirty();buildNav();vespSnap();
}
// interceptor dos soldados no Hangar (6 × 6,8 × 2,45 m): desenho e colisão são as mesmas caixas (substituto até chegar o modelo)
function rupJet(c){const xs=c.p.map(p=>p[0]),zs=c.p.map(p=>p[1]),cx=(Math.min(...xs)+Math.max(...xs))/2,cz=(Math.min(...zs)+Math.max(...zs))/2,lx=Math.max(...xs)-Math.min(...xs),lz=Math.max(...zs)-Math.min(...zs);
  const r=lx>lz?Math.PI/2:0,cs=Math.cos(r),sn=Math.sin(r),y=c.y;const g=new T.Group();g.position.set(cx,y,cz);g.rotation.y=r;world.add(g);
  const W_=(lx_,lz_)=>[cx+lx_*cs+lz_*sn,cz-lx_*sn+lz_*cs];
  const MT={c:M(0xdfe6ef,{roughness:.4,metalness:.4}),v:new T.MeshStandardMaterial({color:0x5af0ff,emissive:0x2ab8d8,emissiveIntensity:.5,roughness:.2}),a:M(0x3a7ad8,{roughness:.4,metalness:.3}),m:M(0x4a5262,{roughness:.5,metalness:.5}),t:M(0x22262e,{roughness:.6})};
  const parts=[];for(const [a,b,c_,d,y0,y1,k] of window.RUPTURA_DATA.jetcol){const p=W_(a,c_),q=W_(b,d);boxes.push({minX:Math.min(p[0],q[0]),maxX:Math.max(p[0],q[0]),minY:y+y0,maxY:y+y1,minZ:Math.min(p[1],q[1]),maxZ:Math.max(p[1],q[1]),mt:'metal'});
    const m=new T.Mesh(new T.BoxGeometry(b-a,y1-y0,d-c_),MT[k]||MT.c);m.position.set((a+b)/2,(y0+y1)/2,(c_+d)/2);m.name='jet';g.add(m);parts.push(m)}
  for(const sx of [-.8,.8]){const e=new T.Mesh(new T.CircleGeometry(.22,12),new T.MeshBasicMaterial({color:0x8ad8ff}));e.position.set(sx,.85,3.41);e.name='deco';g.add(e);parts.push(e)}
  const wr=new T.Group();wr.visible=false;g.add(wr);const burnt=M(0x1e1a1a,{roughness:1});
  // destroços: as mesmas caixas, queimadas e tortas por dentro da mesma colisão
  for(const [a,b,c_,d,y0,y1,k] of window.RUPTURA_DATA.jetcol){const q=new T.Mesh(new T.BoxGeometry((b-a)*.9,(y1-y0)*.8,(d-c_)*.9),burnt);q.position.set((a+b)/2,(y0+y1)/2*.85,(c_+d)/2);q.rotation.set(rnd(-.08,.08),rnd(-.1,.1),rnd(-.08,.08));wr.add(q)}
  RUP.jets.push({g,wr,parts})}
function rupField(on){RUP.field=on;const has=boxes.includes(RUP.fieldB);if(on&&!has){boxes.push(RUP.fieldB);bgDirty()}else if(!on&&has){boxes=boxes.filter(b=>b!==RUP.fieldB);bgDirty()}
  if(RUP.fieldM)RUP.fieldM.visible=on;if(RUP.btnM)RUP.btnM.material.color.setHex(on?0xff4a3a:0x3aff8a);if(RUP.btn){RUP.btn.open=on;RUP.btn.label='Ligar campo'}
  if(on){const d=me.pos.distanceTo(RUP.fieldM.position);if(d<40)tone(300,900,.4,.12*clamp(1-d/40,.1,1),'sine');if(d<60)sub('Campo transparente ligado na varanda (até o fim da rodada)',2)}}
function rupBoard(broken){const has=boxes.includes(RUP.board);if(broken){RUP.hits=99;if(has){boxes=boxes.filter(b=>b!==RUP.board);bgDirty()}if(RUP.boardM&&RUP.boardM.visible){RUP.boardM.visible=false;const p=new T.Vector3(RUP.board.cx,8.7,RUP.board.cz);burst(p,0x8a5a32,22,5);if(p.distanceTo(me.pos)<40)noise(.25,.2,'lowpass',700)}}
  else{RUP.hits=0;if(!has){boxes.push(RUP.board);bgDirty()}if(RUP.boardM)RUP.boardM.visible=true}}
// tiro na tábua (só depois da largada; 3 impactos quebram)
function rupShot(h){if(mapName!=='ruptura'||!RUP.board||RUP.hits>=99||prepT>0||!h)return;let hit=h.b===RUP.board;if(!hit&&h.holes)hit=h.holes.some(q=>q.b===RUP.board);if(!hit)return;
  RUP.hits++;burst(new T.Vector3(RUP.board.cx,8.6,RUP.board.cz),0x8a5a32,5,3);const V=window.RUPTURA_DATA.varanda;if(RUP.hits>=V.hits){rupBoard(true);if(mode==='mp')netSend({t:'rup',k:'tabua'})}}
function rupNet(d){if(mapName!=='ruptura')return;if(d.k==='campo')rupField(true);else if(d.k==='tabua')rupBoard(true);else if(d.k==='jatos')rupJets(true)}
function rupJets(dead){for(const j of RUP.jets){for(const o of j.parts)o.visible=!dead;j.wr.visible=dead}if(dead)for(const j of RUP.jets){const p=j.g.position.clone();p.y+=1;for(let i=0;i<3;i++)setTimeout(()=>burst(p,0xff9a2a,20,9),i*150)}}
function rupBoom(site){if(mapName==='ruptura'&&site==='C')rupJets(true)}
function rupReset(){if(mapName!=='ruptura')return;rupField(false);rupBoard(false);rupJets(false);RUP.lock=-1}
// queda no vazio: elimina na rodada (bomba fica no último chão seguro); na preparação volta para a área do time
function rupFall(f){if(mapName!=='ruptura')return false;const D=window.RUPTURA_DATA;if(f.ground&&f.pos.y>-1)f._safeG={x:f.pos.x,y:f.pos.y,z:f.pos.z};
  if(f.pos.y>=D.yKill)return false;
  if(prepT>0||!mode||!(bombMode()||teamMode())||ZR.phase!=='play'){const atk=bombMode()&&f.team===atkTeam(),sp=atk?(TSPAWNS[0][0]||SPAWNS[0]):{x:D.retorno[0],y:0,z:D.retorno[1]};f.pos.set(sp.x,sp.y+.02,sp.z);f.vy=0;f.ground=true;if(f===me)sub('Queda no vazio: de volta para a sua área',1.6);return true}
  if(f.alive){f.protect=0;if(BOMB.st==='carry'&&BOMB.by===f.id&&f._safeG){BOMB.st='drop';BOMB.by='';BOMB.pp=0;BOMB.x=f._safeG.x;BOMB.y=f._safeG.y;BOMB.z=f._safeG.z;objEvent('A bomba ficou na beira!');bombNet()}
    applyDamage(f,9999,null,false,'bomb');if(f===me)sub('Você caiu no vazio',1.6)}
  f.pos.y=Math.max(f.pos.y,-7);f.vy=0;return true}
// portais: P1 (Leste → Pista, só ida) e P2 (Long ↔ Plasma). Na preparação P1 é da defesa e P2 do ataque; depois, de todos.
function rupTick(dt){
  if(mapName!=='ruptura'||!mode)return;RUP.cd=Math.max(0,RUP.cd-dt);const tm=bombMode()?(me.team===atkTeam()?'ataque':'defesa'):'';
  for(const P of RUP.portals){const p=P.p,off=bombMode()&&prepT>0&&p.prep!==tm;P.disc.visible=!off;P.ring.material.emissiveIntensity=off?.15:.9+.2*Math.sin(time*4);
    if(!me.alive)continue;const dx=me.pos.x-p.ent[0],dz=me.pos.z-p.ent[1],dep=dx*p.n[0]+dz*p.n[1],sd=Math.abs(dx*p.n[1]-dz*p.n[0]),dy=me.pos.y-p.ent[2];
    if(RUP.lock===P.i){if(Math.hypot(dx,dz)>2.2||Math.abs(dy)>3)RUP.lock=-1;continue}
    if(off||RUP.cd>0)continue;
    if(dep<p.d+.45&&dep>-.3&&sd<p.w/2&&dy>-.5&&dy<p.h-.35){burst(new T.Vector3(me.pos.x,me.pos.y+1,me.pos.z),0x9cff4a,16,5);
      const ex=p.dest[0],ez=p.dest[1],ey=p.dest[2];if(blockedAt(ex,ez,ey,.42))continue;me.pos.set(ex,ey+.02,ez);me.vy=0;me.yaw=Math.atan2(-p.face[0],-p.face[1]);RUP.cd=.6;
      // não deixa voltar na hora pelo portal de chegada (só depois de sair do volume)
      const back=RUP.portals.find(q=>q!==P&&Math.hypot(q.p.ent[0]-ex,q.p.ent[1]-ez)<3.5);RUP.lock=back?back.i:-1;tone(320,880,.35,.12,'sine');sub('Portal '+p.id,1.2)}}
}
// minimapa: pisos por andar (térreo / céus do Nácar / 2º andar da Véspera)
function rupMM(){if(mapName!=='ruptura'||!window.RUPTURA_DATA)return false;const fl=me.pos.y>6?2:me.pos.y>3?1:0,k='ruptura|'+fl;if(MM.key===k&&MM.cv)return true;MM.key=k;const D=window.RUPTURA_DATA,sc=MM.sc,cv=MM.cv||document.createElement('canvas');
  cv.width=Math.ceil(BOUNDS.x*2*sc);cv.height=Math.ceil(BOUNDS.z*2*sc);MM.cv=cv;const c=cv.getContext('2d');c.clearRect(0,0,cv.width,cv.height);c.fillStyle='rgba(6,6,16,.85)';c.fillRect(0,0,cv.width,cv.height);
  const path=pts=>{pts.forEach(([x,z],i)=>c[i?'lineTo':'moveTo']((x+BOUNDS.x)*sc,(z+BOUNDS.z)*sc));c.closePath()};
  const lv={0:['N','V1','B','K1','K2','R1','R2','R3','R4','D1'],1:['HM','HH','HA'],2:['V2']};
  for(let L=0;L<3;L++){c.beginPath();for(const f of D.floors){if(!lv[L].includes(f.L))continue;path(f.e);for(const h of f.h)path(h)}c.fillStyle=L===fl?'rgba(210,205,230,.62)':'rgba(150,145,175,.18)';c.fill('evenodd')}
  c.fillStyle='rgba(110,96,140,.95)';for(const cv_ of D.cov){if((cv_.y>6?2:cv_.y>3.9&&cv_.L[0]==='H'?1:0)!==fl)continue;c.beginPath();path(cv_.p);c.fill()}
  c.fillStyle='rgba(255,210,90,.9)';c.font='bold '+(4*sc)+'px sans-serif';c.fillText(['térreo','céus do Nácar','2º andar da Véspera'][fl],sc*2,sc*5);return true}
// navegação dos bots: saltos (travessia do B, mirante, poço X1), escadas H1/H3, caracol E2 e grelhas do D1
function rupNav(nodes,grid,st,OFF){const D=window.RUPTURA_DATA;
  const add=(x,y,z)=>{const ix=Math.round((x+BOUNDS.x-OFF)/st),iz=Math.round((z+BOUNDS.z-OFF)/st),n={x,y,z,ix,iz,nb:[],i:nodes.length,c:-1};nodes.push(n);const k=ix+','+iz;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(n);return n};
  const link=(a,b,j)=>{a.nb.push(b.i);b.nb.push(a.i);if(j){(a.jl=a.jl||new Set()).add(b.i);(b.jl=b.jl||new Set()).add(a.i)}};
  const near=(x,z,y,r)=>nodes.filter(m=>Math.abs(m.y-y)<.35&&(m.x-x)**2+(m.z-z)**2<r*r&&canWalk(m,{x,y,z}));
  const hook=n=>{for(const m of near(n.x,n.z,n.y,1.8))if(m!==n&&!n.nb.includes(m.i))link(n,m)};
  for(const L of D.links){const a=add(L.a[0],L.a[2],L.a[1]),b=add(L.b[0],L.b[2],L.b[1]);hook(a);hook(b);link(a,b,L.j)}
  // caracol
  {const sp=D.spiral;let prev=add(sp.x+Math.sin(sp.a0)*(sp.r+.7),0,sp.z+Math.cos(sp.a0)*(sp.r+.7));hook(prev);
   for(let s_=0;s_<sp.n;s_++){const a=sp.a0+(s_%sp.per)/sp.per*Math.PI*2,q=add(sp.x+1.15*Math.sin(a),sp.rise*(s_+1),sp.z+1.15*Math.cos(a));link(prev,q);prev=q}
   const ex=add(sp.x+Math.sin(sp.a0)*(sp.r+.7),8,sp.z+Math.cos(sp.a0)*(sp.r+.7));link(prev,ex);hook(ex)}
  // grelhas: em cima (na borda do buraco) e embaixo (no duto)
  for(const [gx,gz,Fy,dep] of D.grates){const top=add(gx,Fy,gz),bot=add(gx,Fy-dep,gz);top.gr=bot.gr=1;link(top,bot);for(const m of nodes)if(m!==top&&m!==bot&&Math.abs(m.y-Fy)<.1&&(m.x-gx)**2+(m.z-gz)**2<2.2**2)link(top,m);hook(bot)}}
// bot seguindo um salto do caminho: pula na beira (ou quando o próximo ponto é mais alto)
function rupBotJump(f,prev,n,d){if(!prev||!prev.jl||!prev.jl.has(n.i)||!f.ground||f.mantle||d>4.2)return false;
  if(n.y>f.pos.y+.35&&d<2.2)return true;const dx=(n.x-f.pos.x)/Math.max(d,.01),dz=(n.z-f.pos.z)/Math.max(d,.01);
  return groundAt(f.pos.x+dx*.55,f.pos.z+dz*.55,f.pos.y+.3,.1)<f.pos.y-1}
/* ----- relevo: mapa de alturas (usado pela Estação Kepler) ----- */
let TERR=null,MAPLABELS=[],CEIL=null,BARS=[],DROPS=[]; // {n: pontos por lado, half: metade do tamanho, cell: metros entre pontos, h: alturas}
function terrH(x,z){const t=TERR,N=t.n;let fx=(x+t.half)/t.cell,fz=(z+t.half)/t.cell;fx=fx<0?0:fx>N-1.001?N-1.001:fx;fz=fz<0?0:fz>N-1.001?N-1.001:fz;
  const i=fx|0,j=fz|0,u=fx-i,v=fz-j,h=t.h,a=j*N+i;return (h[a]*(1-u)+h[a+1]*u)*(1-v)+(h[a+N]*(1-u)+h[a+N+1]*u)*v}
// um raio bate no relevo? devolve a distância (ou max)
function rayTerr(o,d,max){let prev=0;for(let s=.5;s<=max;s+=1){const y=o.y+d.y*s;if(y<terrH(o.x+d.x*s,o.z+d.z*s)){let a=prev,b=s;for(let k=0;k<6;k++){const m=(a+b)/2;if(o.y+d.y*m<terrH(o.x+d.x*m,o.z+d.z*m))b=m;else a=m}return a}prev=s}return max}
// desenha o relevo: malha com cores de pedra da lua
function terrMesh(colFn){const t=TERR,N=t.n,g=new T.PlaneGeometry(t.half*2,t.half*2,N-1,N-1);g.rotateX(-Math.PI/2);
  const p=g.attributes.position,c=new Float32Array(p.count*3),col=new T.Color();
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),ix=Math.round((x+t.half)/t.cell),iz=Math.round((z+t.half)/t.cell),y=t.h[iz*N+ix];p.setY(i,y);colFn(x,z,y,col);c[i*3]=col.r;c[i*3+1]=col.g;c[i*3+2]=col.b}
  g.setAttribute('color',new T.BufferAttribute(c,3));g.computeVertexNormals();
  const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0}));m.receiveShadow=true;world.add(m);return m}

/* ----- Estação Kepler: base na Lua, feita a partir da planta do jogador (120 x 102 m) ----- */
// modelos feitos na Tripo (recortados no Blender): kepler1 = construções, kepler2 = naves e coisas alienígenas, kepler3 = coberturas, kepler4 = pedras
const KPF={files:{30:'models/mapas/vespera_e.glb',31:'models/mapas/vespera_a.glb',32:'models/mapas/vespera_b.glb',33:'models/mapas/vespera_c.glb',34:'models/mapas/vespera_d.glb',35:'models/mapas/vespera_f.glb',20:'models/menu/menu_sold.glb',21:'models/menu/menu_alien.glb',1:'models/mapas/kepler1.glb',2:'models/mapas/kepler2.glb',3:'models/mapas/kepler3.glb',4:'models/mapas/kepler4.glb',5:'models/mapas/kepler5.glb',6:'models/mapas/kepler6.glb',7:'models/mapas/kepler7.glb',8:'models/mapas/kepler8.glb',9:'models/mapas/kepler9.glb',10:'models/mapas/kepler10.glb',11:'models/mapas/kepler11.glb',12:'models/mapas/kepler12.glb',13:'models/mapas/kepler13.glb'},nodes:{},st:{},wait:{}};
function kLoad(fi,cb){if(KPF.st[fi]===2){cb();return}(KPF.wait[fi]=KPF.wait[fi]||[]).push(cb);if(KPF.st[fi])return;KPF.st[fi]=1;
  const done=()=>{KPF.st[fi]=2;for(const f of KPF.wait[fi])f();KPF.wait[fi]=[]};
  gltfLoader.load(KPF.files[fi],g=>{g.scene.traverse(o=>{if(o.isMesh&&o.name.startsWith('w_')){o.geometry.computeBoundingBox();smoothNormals(o.geometry);if(o.material.map)o.material.map.encoding=T.sRGBEncoding;o.material.metalness=Math.min(o.material.metalness||0,.25);KPF.nodes[fi+':'+o.name.slice(2)]=o}});done()},undefined,done)}
// coloca um modelo encaixado numa caixa (largura w, altura h, fundo d); fit:'box' estica nas 3 medidas, senão mantém a proporção pela maior medida
// endireita o modelo: acha o giro em que ele ocupa menos espaço no chão (os modelos da Tripo vêm tortos)
const KALIGN={};
function kAlign(key,geo,noRot){key+=noRot?'|0':'';if(KALIGN[key])return KALIGN[key];const pa=geo.attributes.position,ix=geo.index,nt=ix?ix.count/3:pa.count/3,st=Math.max(1,Math.floor(nt/5000)),P0=[],vi=j=>ix?ix.getX(j):j;
  for(let t=0;t<nt;t+=st){const a=vi(t*3),b=vi(t*3+1),c=vi(t*3+2),ax=pa.getX(a),ay=pa.getY(a),az=pa.getZ(a),bx=pa.getX(b),by=pa.getY(b),bz=pa.getZ(b),cx=pa.getX(c),cy=pa.getY(c),cz=pa.getZ(c);
    P0.push(ax,ay,az,(ax+bx+cx)/3,(ay+by+cy)/3,(az+bz+cz)/3,(ax+bx)/2,(ay+by)/2,(az+bz)/2,(bx+cx)/2,(by+cy)/2,(bz+cz)/2)}
  const ext=r=>{const c=Math.cos(r),s_=Math.sin(r);let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<P0.length;i+=3){const x=P0[i]*c+P0[i+2]*s_,z=-P0[i]*s_+P0[i+2]*c;if(x<x0)x0=x;if(x>x1)x1=x;if(z<z0)z0=z;if(z>z1)z1=z}return [x0,x1,z0,z1]};
  let best=0,e0=ext(0),ba=(e0[1]-e0[0])*(e0[3]-e0[2]);for(let d=1.5;d<90&&!noRot;d+=1.5){const r=d*Math.PI/180,e=ext(r),ar=(e[1]-e[0])*(e[3]-e[2]);if(ar<ba*.96){ba=ar;best=r}}
  const c=Math.cos(best),s_=Math.sin(best),pts=new Float32Array(P0.length);let y0=1e9,y1=-1e9;for(let i=0;i<P0.length;i+=3){pts[i]=P0[i]*c+P0[i+2]*s_;pts[i+1]=P0[i+1];pts[i+2]=-P0[i]*s_+P0[i+2]*c;if(P0[i+1]<y0)y0=P0[i+1];if(P0[i+1]>y1)y1=P0[i+1]}
  const e=ext(best);return KALIGN[key]={rot:best,pts,min:[e[0],y0,e[2]],max:[e[1],y1,e[3]]}}
// colisão em fatias de altura: segue o formato do modelo (poste fino com lâmpada larga, caixa com tampa...)
function slabBoxes(A,k,ox,oy,oz,ry,px,py,pz,sh,mt){const H=(A.max[1]-A.min[1])*k,n=Math.max(1,Math.min(7,Math.round(H/.35))),c=Math.cos(ry),s_=Math.sin(ry),out=[];
  for(let j=0;j<n;j++)out.push({minX:1e9,maxX:-1e9,minZ:1e9,maxZ:-1e9,minY:py+H*j/n,maxY:py+H*(j+1)/n,mt});
  const P=A.pts;for(let i=0;i<P.length;i+=3){const lx=P[i]*k+ox,ly=P[i+1]*k+oy,lz=P[i+2]*k+oz,wx=px+lx*c+lz*s_,wz=pz-lx*s_+lz*c,j=Math.min(n-1,Math.max(0,Math.floor(ly/H*n))),b=out[j];
    if(wx<b.minX)b.minX=wx;if(wx>b.maxX)b.maxX=wx;if(wz<b.minZ)b.minZ=wz;if(wz>b.maxZ)b.maxZ=wz}
  const G=4,res=[];// a fatia de cima desce 5 cm (o topo do desenho é arredondado: a bala rasante passava raspando no invisível)
  for(let j=0;j<n;j++){const b=out[j];if(!(b.maxX>b.minX))continue;const cw=(b.maxX-b.minX)/G,cd=(b.maxZ-b.minZ)/G,cell=[];for(let q=0;q<G*G;q++)cell.push(null);
    for(let i=0;i<P.length;i+=3){const lx=P[i]*k+ox,ly=P[i+1]*k+oy,lz=P[i+2]*k+oz;if(Math.min(n-1,Math.max(0,Math.floor(ly/H*n)))!==j)continue;const wx=px+lx*c+lz*s_,wz=pz-lx*s_+lz*c,gx=Math.min(G-1,Math.floor((wx-b.minX)/cw)),gz=Math.min(G-1,Math.floor((wz-b.minZ)/cd)),q=gz*G+gx;
      const e=cell[q]||(cell[q]={minX:1e9,maxX:-1e9,minZ:1e9,maxZ:-1e9});if(wx<e.minX)e.minX=wx;if(wx>e.maxX)e.maxX=wx;if(wz<e.minZ)e.minZ=wz;if(wz>e.maxZ)e.maxZ=wz}
    const top=j===n-1&&n>1?.05:0,shrink=q=>{const cx=(q.minX+q.maxX)/2,cz=(q.minZ+q.maxZ)/2,hx=Math.max(.05,(q.maxX-q.minX)*sh/2),hz=Math.max(.05,(q.maxZ-q.minZ)*sh/2);return {minX:cx-hx,maxX:cx+hx,minZ:cz-hz,maxZ:cz+hz,minY:b.minY,maxY:b.maxY-top,mt}};
    // fatia quase cheia (14 de 16 células) vira uma caixa só; antes bastavam 12, e sobravam cantos vazios de até 1,9 m (QA M-14)
    if(cell.filter(Boolean).length>=14){res.push(shrink(b));continue}
    // linhas: junta células vizinhas ocupadas numa caixa só
    const R=[];for(let gz=0;gz<G;gz++){let run=null;for(let gx=0;gx<=G;gx++){const e=gx<G?cell[gz*G+gx]:null;if(e){if(!run)run=Object.assign({gz},e);else{run.minX=Math.min(run.minX,e.minX);run.maxX=Math.max(run.maxX,e.maxX);run.minZ=Math.min(run.minZ,e.minZ);run.maxZ=Math.max(run.maxZ,e.maxZ)}}else if(run){R.push(run);run=null}}}
    // linhas vizinhas com a mesma largura viram uma caixa só
    const RM=[];for(const q of R){const l=RM.find(o=>o.gz===q.gz-1&&Math.abs(o.minX-q.minX)<.12&&Math.abs(o.maxX-q.maxX)<.12);if(l){l.gz=q.gz;l.minX=Math.min(l.minX,q.minX);l.maxX=Math.max(l.maxX,q.maxX);l.minZ=Math.min(l.minZ,q.minZ);l.maxZ=Math.max(l.maxZ,q.maxZ)}else RM.push(Object.assign({},q))}
    for(const q of RM)res.push(shrink(q))}
  return res}
// coloca um modelo: fit 'fit' cabe no chão w×d mantendo a proporção; 'flat' achata; senão pela altura h (ou largura w)
// col: cria colisão em fatias (colBox: reaproveita uma caixa que já existia para os bots)
// colisão medida no desenho de cada modelo colocado com kProp (Kepler e caixas da Véspera): chave fi:nó:x:z, caixas [dx,dz,ângulo°,meia-larg,meia-esp,y0,y1] a partir do ponto da peça
const KCOL2={"3:w2:-15.50:-48.70":[[0.02,0,2,1.04,0.61,0,0.52],[0.02,0.01,3,1.04,0.57,0.52,1.04],[-0.79,-0.12,2,0.16,0.4,1.04,1.16],[0.01,0.06,2,0.64,0.57,1.04,1.3],[0.81,-0.07,2,0.17,0.4,1.04,1.15],[0,0.11,90,0.61,0.49,1.3,2.08]],"3:w3:-22.70:-43.50":[[0.02,0.01,1,0.57,0.52,0,1.21]],"3:w3:-10.50:-42.30":[[-0.03,0,2,0.73,0.68,0,0.53],[0.04,0.04,1,0.76,0.73,0.53,1.31],[-0.05,0.03,92,0.68,0.64,1.31,1.58]],"3:w1:-2.00:-39.80":[[0.68,-1.11,92,0.16,0.13,0,0.25],[0.47,-0.72,92,0.24,0.32,0,0.25],[0.08,0.15,92,0.64,0.68,0,0.25],[-0.04,1.19,92,0.4,0.85,0,0.25],[0.05,-0.98,93,0.57,0.77,0.25,0.75],[0,0.58,93,1,0.8,0.25,0.75],[0.07,0.07,93,1.56,0.8,0.75,1.49],[0.06,-0.47,94,1,0.73,1.49,1.74],[0,1.09,94,0.57,0.68,1.49,1.7]],"3:w3:2.90:-39.40":[[-0.03,0,2,0.73,0.68,0,0.53],[0.04,0.04,1,0.76,0.73,0.53,1.31],[-0.05,0.03,92,0.68,0.64,1.31,1.58]],"3:w2:11.00:-39.20":[[0.02,-0.01,2,1.44,0.85,0,1.29],[0,0.01,3,1.4,0.76,1.29,1.54],[-0.15,0.09,2,0.77,0.8,1.54,1.8],[0.73,0.04,2,0.12,0.73,1.54,1.8],[0,0.13,90,0.8,0.68,1.8,2.57],[-0.02,0.07,92,0.68,0.68,2.57,2.83]],"3:w3:15.50:-48.70":[[0.04,-0.34,90,0.57,0.76,0,0.24],[-0.08,0.58,90,0.37,0.88,0,0.24],[-0.09,-0.01,2,0.97,0.97,0.24,1.2],[0.98,0.23,2,0.12,0.77,0.24,1.2],[0.07,0.02,1,1,0.97,1.2,1.92],[-0.07,-0.55,91,0.36,0.85,1.92,2.16],[-0.05,0.21,91,0.4,0.8,1.92,2.16],[-0.22,0.73,91,0.12,0.56,1.92,2.08]],"3:w12:-35.00:-44.60":[[-1.02,0.01,2,0.36,0.73,0,0.26],[-0.47,0.31,2,0.2,0.44,0,0.26],[0.14,0.09,2,0.4,0.2,0,0.26],[0.74,-0.01,2,0.2,0.64,0,0.26],[1.3,0.09,2,0.37,0.73,0,0.26],[-1,0.01,2,0.32,0.68,0.26,0.52],[-0.49,0.19,2,0.2,0.44,0.26,0.52],[0.12,0.09,2,0.4,0.32,0.26,0.52],[0.72,-0.09,2,0.2,0.52,0.26,0.52],[1.24,0.09,2,0.33,0.68,0.26,0.52],[-0.91,-0.12,2,0.37,0.68,0.52,0.78],[0.09,-0.13,2,0.64,0.57,0.52,0.78],[1.09,-0.05,2,0.36,0.68,0.52,0.78],[0.08,0.03,2,1.4,0.8,0.78,1.3],[-0.17,0.38,3,1.4,0.28,1.3,1.55],[1.39,0.54,3,0.17,0.2,1.3,1.55],[0.02,0.49,4,1.6,0.24,1.55,2.07],[0.04,0.5,4,1.56,0.24,2.07,2.33],[0.09,0.47,4,1.36,0.2,2.33,2.59]],"3:w3:27.60:-45.30":[[-0.03,0,2,0.73,0.68,0,0.53],[0.04,0.04,1,0.76,0.73,0.53,1.31],[-0.05,0.03,92,0.68,0.64,1.31,1.58]],"3:w7:31.20:-37.10":[[-1,-0.92,0,0.12,0.24,0,0.25],[-1.06,0.88,0,0.15,0.28,0,0.25],[-0.66,0,0,0.26,1.16,0,0.25],[0.04,0.16,0,0.44,0.61,0,0.25],[0.7,0,0,0.23,1.16,0,0.25],[1.04,-0.92,0,0.16,0.24,0,0.25],[1.06,0.8,0,0.14,0.36,0,0.25],[-0.82,0.03,0,0.4,1.16,0.25,1.72],[0.02,0.11,0,0.44,1.08,0.25,1.72],[0.86,-0.01,0,0.41,1.12,0.25,1.72],[1.04,-0.04,179,0.16,1.12,1.72,1.97],[0.2,0.01,179,0.68,0.92,1.72,1.97],[-0.72,-0.09,179,0.25,1.04,1.72,1.97],[-1.12,-0.01,179,0.16,1.12,1.72,1.97],[1.02,0.59,179,0.18,0.44,1.97,2.21],[1.03,-0.81,179,0.16,0.32,1.97,2.21],[0.2,0,179,0.69,0.64,1.97,2.21],[-0.71,-0.22,179,0.23,0.88,1.97,2.21],[-1.03,0.7,179,0.16,0.36,1.97,2.21],[-1.04,-0.78,179,0.1,0.32,1.97,2.21],[1.03,-0.07,179,0.16,0.85,2.21,2.46],[0.19,-0.21,179,0.68,0.13,2.32,2.46],[-0.7,-0.4,179,0.2,0.49,2.21,2.46],[-1.05,-0.03,179,0.16,0.85,2.21,2.46],[1.02,-0.08,179,0.16,0.52,2.46,2.7],[0.02,-0.22,179,0.84,0.12,2.46,2.7],[-0.98,-0.04,179,0.16,0.52,2.46,2.66]],"3:w3:-8.10:-22.40":[[0.75,-1.06,92,0.13,0.29,0,0.25],[0.06,0.15,92,1.13,1.08,0,0.25],[-0.14,-0.03,2,1.32,1.32,0.25,1.23],[1.29,0.22,2,0.12,1.04,0.25,1.23],[0.08,0.05,1,1.4,1.36,1.23,2.45],[-0.07,0.04,92,1.32,1.24,2.45,2.7],[-0.15,-0.72,97,0.37,1.08,2.7,2.94],[-0.38,-0.14,97,0.24,0.68,2.7,2.94],[-0.58,0.48,97,0.4,0.49,2.7,2.94],[-0.8,1.02,97,0.16,0.24,2.7,2.78]],"3:w3:-4.60:-17.20":[[-0.03,0,2,0.73,0.68,0,0.53],[0.04,0.04,1,0.76,0.73,0.53,1.31],[-0.05,0.03,92,0.68,0.64,1.31,1.58]],"3:w7:6.60:-14.20":[[-0.95,-0.87,0,0.12,0.24,0,0.26],[-1.01,0.57,0,0.15,0.56,0,0.26],[-0.65,0.01,0,0.22,1.12,0,0.26],[0.01,0.01,0,0.44,0.73,0,0.26],[0.81,0.01,0,0.37,1.12,0,0.26],[-0.77,0.05,0,0.4,1.12,0.26,1.82],[0.07,0.13,0,0.44,1.04,0.26,1.82],[0.87,0.01,0,0.37,1.08,0.26,1.82],[0.99,-0.02,179,0.16,1.04,1.82,2.08],[0.19,-0.01,179,0.64,0.72,1.82,2.08],[-0.67,-0.15,179,0.23,0.89,1.82,2.08],[-1,0.77,179,0.16,0.28,1.82,2.08],[-0.96,-0.75,179,0.06,0.29,1.82,2.08],[0.98,-0.04,179,0.16,0.85,2.08,2.34],[0.18,-0.22,179,0.64,0.09,2.26,2.34],[-0.66,-0.37,179,0.2,0.49,2.08,2.34],[-1.02,-0.04,179,0.16,0.88,2.08,2.34],[0.97,-0.08,179,0.16,0.57,2.34,2.6],[0.01,-0.18,179,0.8,0.12,2.34,2.6],[-0.95,-0.05,179,0.16,0.57,2.34,2.57]],"3:w3:-5.90:-10.70":[[-0.03,0.03,92,0.73,0.68,0,0.53],[-0.03,0.03,91,0.76,0.73,0.53,1.31],[0.03,0.05,2,0.68,0.64,1.31,1.58]],"3:w3:9.10:0.50":[[-0.03,0.03,92,0.73,0.68,0,0.53],[-0.03,0.03,91,0.76,0.73,0.53,1.31],[0.03,0.05,2,0.68,0.64,1.31,1.58]],"3:w2:2.70:4.50":[[0.02,-0.01,2,1.24,0.73,0,1.23],[-0.98,-0.11,2,0.16,0.52,1.23,1.37],[0.02,0.08,2,0.84,0.68,1.23,1.47],[1.02,-0.04,2,0.16,0.52,1.23,1.35],[0.02,0.12,90,0.73,0.57,1.47,2.21],[0.01,0.08,92,0.61,0.57,2.21,2.45]],"3:w1:-6.60:6.50":[[0.04,0.02,93,1.16,0.61,0,1.32]],"3:w3:-25.10:-6.00":[[-0.03,0,2,0.73,0.68,0,0.53],[0.04,0.04,1,0.76,0.73,0.53,1.31],[-0.05,0.03,92,0.68,0.64,1.31,1.58]],"3:w1:-43.30:-7.50":[[-1.19,-0.74,2,0.17,0.13,0,0.26],[-0.83,-0.65,2,0.2,0.2,0,0.26],[-0.05,-0.02,2,0.6,0.64,0,0.26],[0.75,-0.07,2,0.2,0.73,0,0.26],[1.3,0.03,2,0.37,0.88,0,0.26],[0.01,-0.05,3,1.64,0.85,0.26,1.06],[0.06,-0.09,3,1.64,0.85,1.06,1.85]],"3:w3:-30.60:-13.10":[[0.07,-0.48,90,0.57,0.88,0,0.26],[-0.05,0.28,90,0.2,0.92,0,0.26],[-0.09,0.8,90,0.32,1.04,0,0.26],[-0.02,0.01,2,1.24,1.16,0.26,1.02],[0.07,0.03,1,1.2,1.16,1.02,2.3],[-0.06,-0.6,87,0.53,0.97,2.3,2.55],[-0.1,0.12,87,0.2,0.8,2.3,2.55],[-0.28,0.53,87,0.2,0.68,2.3,2.54],[-0.42,0.86,87,0.13,0.53,2.3,2.42]],"3:w1:-36.50:-0.60":[[0.04,0.02,93,1.16,0.61,0,1.32]],"3:w1:-28.60:-0.10":[[0.74,-1.19,92,0.16,0.13,0,0.26],[0.65,-0.83,92,0.21,0.2,0,0.26],[0.02,-0.05,92,0.6,0.64,0,0.26],[0.07,0.75,92,0.2,0.73,0,0.26],[-0.03,1.3,92,0.37,0.88,0,0.26],[0.05,0.01,93,1.64,0.85,0.26,1.06],[0.09,0.06,93,1.64,0.85,1.06,1.85]],"3:w3:-45.80:5.90":[[0.01,-0.01,2,0.73,0.64,0,0.5],[0.04,0.03,1,0.73,0.68,0.5,1.26],[-0.03,0.01,91,0.64,0.61,1.26,1.51]],"3:w3:-37.60:5.00":[[-0.03,0,2,0.73,0.68,0,0.53],[0.04,0.04,1,0.76,0.73,0.53,1.31],[-0.05,0.03,92,0.68,0.64,1.31,1.58]],"3:w3:-33.10:7.50":[[0.06,-0.46,90,0.57,0.88,0,0.25],[-0.1,0.62,90,0.52,1.04,0,0.25],[0,-0.02,2,1.24,1.12,0.25,1.01],[0.08,0.05,1,1.2,1.16,1.01,2.27],[-0.07,-0.58,87,0.53,0.97,2.27,2.52],[-0.11,0.14,87,0.2,0.8,2.27,2.52],[-0.29,0.55,87,0.2,0.68,2.27,2.5],[-0.43,0.88,87,0.13,0.53,2.27,2.38]],"3:w7:-15.00:10.40":[[-0.95,-0.87,0,0.12,0.24,0,0.26],[-1.01,0.57,0,0.15,0.56,0,0.26],[-0.65,0.01,0,0.22,1.12,0,0.26],[0.01,0.01,0,0.44,0.73,0,0.26],[0.81,0.01,0,0.37,1.12,0,0.26],[-0.77,0.05,0,0.4,1.12,0.26,1.82],[0.07,0.13,0,0.44,1.04,0.26,1.82],[0.87,0.01,0,0.37,1.08,0.26,1.82],[0.99,-0.02,179,0.16,1.04,1.82,2.08],[0.19,-0.01,179,0.64,0.72,1.82,2.08],[-0.67,-0.15,179,0.23,0.89,1.82,2.08],[-1,0.77,179,0.16,0.28,1.82,2.08],[-0.96,-0.75,179,0.06,0.29,1.82,2.08],[0.98,-0.04,179,0.16,0.85,2.08,2.34],[0.18,-0.22,179,0.64,0.09,2.26,2.34],[-0.66,-0.37,179,0.2,0.49,2.08,2.34],[-1.02,-0.04,179,0.16,0.88,2.08,2.34],[0.97,-0.08,179,0.16,0.57,2.34,2.6],[0.01,-0.18,179,0.8,0.12,2.34,2.6],[-0.95,-0.05,179,0.16,0.57,2.34,2.57]],"3:w3:-30.20:20.00":[[0.75,-1.06,92,0.13,0.29,0,0.25],[0.06,0.15,92,1.13,1.08,0,0.25],[-0.14,-0.03,2,1.32,1.32,0.25,1.23],[1.29,0.22,2,0.12,1.04,0.25,1.23],[0.08,0.05,1,1.4,1.36,1.23,2.45],[-0.07,0.04,92,1.32,1.24,2.45,2.7],[-0.15,-0.72,97,0.37,1.08,2.7,2.94],[-0.38,-0.14,97,0.24,0.68,2.7,2.94],[-0.58,0.48,97,0.4,0.48,2.7,2.94],[-0.8,1.02,97,0.16,0.24,2.7,2.78]],"3:w2:-11.50:18.60":[[0.02,-0.01,2,1.24,0.73,0,1.23],[-0.98,-0.11,2,0.16,0.52,1.23,1.37],[0.02,0.08,2,0.84,0.68,1.23,1.47],[1.02,-0.04,2,0.16,0.52,1.23,1.35],[0.02,0.12,90,0.73,0.57,1.47,2.21],[0.01,0.08,92,0.61,0.57,2.21,2.45]],"3:w2:5.60:14.50":[[0.02,-0.01,2,1.24,0.73,0,1.23],[-0.98,-0.11,2,0.16,0.52,1.23,1.37],[0.02,0.08,2,0.84,0.68,1.23,1.47],[1.02,-0.04,2,0.16,0.52,1.23,1.35],[0.02,0.12,90,0.73,0.57,1.47,2.21],[0.01,0.08,92,0.61,0.57,2.21,2.45]],"3:w2:-57.20:10.60":[[0.03,0.02,2,1.2,0.73,0,1.31],[-0.01,0.1,90,0.68,0.52,1.31,1.57],[-0.01,0.11,90,0.64,0.57,1.57,2.36]],"3:w3:-53.70:25.60":[[0.15,-0.88,90,0.13,0.76,0,0.25],[0.07,-0.36,90,0.4,0.85,0,0.25],[-0.09,0.56,90,0.53,1,0,0.25],[-0.01,0.01,2,1.2,1.12,0.25,0.98],[0.07,0.04,1,1.16,1.12,0.98,2.21],[-0.05,-0.48,87,0.61,0.92,2.21,2.45],[-0.2,0.37,87,0.24,0.73,2.21,2.45],[-0.38,0.78,87,0.17,0.52,2.21,2.36]],"3:w3:-42.90:25.00":[[-0.03,0,2,0.73,0.68,0,0.53],[0.04,0.04,1,0.76,0.73,0.53,1.31],[-0.05,0.03,92,0.68,0.64,1.31,1.58]],"3:w3:-49.20:31.00":[[0.18,-1.11,88,0.16,1,0,0.25],[0.07,-0.75,88,0.2,1.12,0,0.25],[0.01,-0.11,88,0.44,1.04,0,0.25],[0.09,0.77,88,0.45,1.16,0,0.25],[0.55,1.35,88,0.16,0.73,0,0.25],[-0.13,0,2,1.52,1.52,0.25,1.78],[1.5,0.34,2,0.12,1.08,0.25,1.78],[0.1,0.04,1,1.56,1.52,1.78,2.79],[-0.08,-0.71,91,0.77,1.4,2.79,3.05],[-0.07,0.77,91,0.73,1.36,2.79,3.05],[-0.21,-0.78,88,0.57,1.08,3.05,3.3],[-0.63,0,88,0.21,0.57,3.05,3.3],[-0.69,0.6,88,0.4,0.49,3.05,3.3],[-0.95,1.13,88,0.13,0.21,3.05,3.12]],"3:w2:-38.40:33.60":[[-1.52,-0.21,3,0.17,0.88,0,0.76],[-0.96,-0.1,3,0.4,0.97,0,0.76],[0.04,-0.09,3,0.6,0.92,0,0.76],[1.03,0.04,3,0.41,1,0,0.76],[1.56,-0.05,3,0.12,0.88,0,0.76],[0.06,0.05,3,1.72,0.97,0.76,1.78],[-1.12,-0.3,1,0.16,0.16,1.78,1.84],[-0.73,0.03,1,0.24,0.88,1.78,2.03],[-0.05,0.12,1,0.44,0.97,1.78,2.03],[0.63,0.06,1,0.25,0.88,1.78,2.03],[1.04,-0.26,1,0.16,0.16,1.78,2.03],[0,0.13,90,0.97,0.8,2.03,3.05],[0,0.09,92,0.8,0.76,3.05,3.3]],"3:w2:-38.40:41.30":[[-1.52,-0.21,3,0.17,0.88,0,0.76],[-0.96,-0.1,3,0.4,0.97,0,0.76],[0.04,-0.09,3,0.6,0.92,0,0.76],[1.03,0.04,3,0.41,1,0,0.76],[1.56,-0.05,3,0.12,0.88,0,0.76],[0.06,0.05,3,1.72,0.97,0.76,1.78],[-1.12,-0.3,1,0.16,0.16,1.78,1.84],[-0.73,0.03,1,0.24,0.88,1.78,2.03],[-0.05,0.12,1,0.44,0.97,1.78,2.03],[0.63,0.06,1,0.25,0.88,1.78,2.03],[1.04,-0.26,1,0.16,0.16,1.78,2.03],[0,0.13,90,0.97,0.8,2.03,3.05],[0,0.09,92,0.8,0.76,3.05,3.3]],"3:w1:-0.10:38.80":[[-1.19,-0.74,2,0.16,0.13,0,0.26],[-0.83,-0.65,2,0.21,0.2,0,0.26],[-0.05,-0.02,2,0.6,0.64,0,0.26],[0.75,-0.07,2,0.2,0.73,0,0.26],[1.3,0.03,2,0.37,0.88,0,0.26],[0.01,-0.05,3,1.64,0.85,0.26,1.06],[0.06,-0.09,3,1.64,0.85,1.06,1.85]],"3:w3:-3.20:39.00":[[-0.02,0,2,0.73,0.68,0,0.52],[0.01,0.04,1,0.73,0.73,0.52,1.31],[-0.05,0.03,92,0.68,0.64,1.31,1.57]],"3:w3:-18.50:47.60":[[0.15,-0.88,90,0.13,0.76,0,0.25],[0.07,-0.36,90,0.4,0.85,0,0.25],[-0.09,0.56,90,0.53,1,0,0.25],[-0.01,0.01,2,1.2,1.12,0.25,0.98],[0.07,0.04,1,1.16,1.12,0.98,2.21],[-0.05,-0.48,87,0.61,0.92,2.21,2.45],[-0.2,0.37,87,0.24,0.73,2.21,2.45],[-0.38,0.78,87,0.17,0.52,2.21,2.36]],"3:w3:17.50:47.60":[[0.15,-0.88,90,0.13,0.76,0,0.25],[0.07,-0.36,90,0.4,0.85,0,0.25],[-0.09,0.56,90,0.53,1,0,0.25],[-0.01,0.01,2,1.2,1.12,0.25,0.98],[0.07,0.04,1,1.16,1.12,0.98,2.21],[-0.05,-0.48,87,0.61,0.92,2.21,2.45],[-0.2,0.37,87,0.24,0.73,2.21,2.45],[-0.38,0.78,87,0.17,0.52,2.21,2.36]],"3:w3:6.60:49.10":[[-0.03,0,2,0.73,0.68,0,0.53],[0.04,0.04,1,0.76,0.73,0.53,1.31],[-0.05,0.03,92,0.68,0.64,1.31,1.58]],"3:w12:32.10:-9.30":[[0,-0.89,92,0.37,0.64,0,0.26],[-0.08,0.11,92,0.64,0.2,0,0.26],[-0.07,1.11,92,0.36,0.64,0,0.26],[-0.02,-0.83,92,0.37,0.61,0.26,0.52],[-0.13,0.13,92,0.6,0.29,0.26,0.52],[-0.08,1.09,92,0.37,0.61,0.26,0.52],[0.04,-0.77,92,0.4,0.68,0.52,0.79],[0.09,0.08,92,0.44,0.53,0.52,0.79],[-0.02,0.91,92,0.41,0.68,0.52,0.79],[-0.03,0.1,92,1.28,0.73,0.79,1.05],[-0.15,-1.16,94,0.16,0.44,1.05,1.31],[-0.16,0.17,94,1.17,0.52,1.05,1.31],[-0.43,0.01,94,1.44,0.2,1.31,1.83],[-0.44,0.01,94,1.44,0.2,1.83,2.09],[-0.46,0.06,94,1.28,0.2,2.09,2.36]],"3:w2:43.90:-9.70":[[0.03,0.02,2,1.2,0.73,0,1.31],[-0.01,0.1,90,0.68,0.52,1.31,1.57],[-0.01,0.11,90,0.64,0.57,1.57,2.36]],"3:w3:43.90:-7.00":[[-0.02,0,2,0.73,0.68,0,0.52],[0.01,0.04,1,0.73,0.73,0.52,1.31],[-0.05,0.03,92,0.68,0.64,1.31,1.57]],"3:w7:39.00:-2.00":[[-1,-0.92,0,0.12,0.24,0,0.25],[-1.06,0.88,0,0.15,0.28,0,0.25],[-0.66,0,0,0.26,1.16,0,0.25],[0.04,0.16,0,0.44,0.61,0,0.25],[0.7,0,0,0.23,1.16,0,0.25],[1.04,-0.92,0,0.16,0.24,0,0.25],[1.06,0.8,0,0.14,0.36,0,0.25],[-0.82,0.03,0,0.4,1.16,0.25,1.72],[0.02,0.11,0,0.44,1.08,0.25,1.72],[0.86,-0.01,0,0.41,1.12,0.25,1.72],[1.04,-0.04,179,0.16,1.12,1.72,1.97],[0.2,0.01,179,0.68,0.92,1.72,1.97],[-0.72,-0.09,179,0.25,1.04,1.72,1.97],[-1.12,-0.01,179,0.16,1.12,1.72,1.97],[1.02,0.59,179,0.18,0.44,1.97,2.21],[1.03,-0.81,179,0.16,0.32,1.97,2.21],[0.2,0,179,0.69,0.64,1.97,2.21],[-0.71,-0.22,179,0.23,0.88,1.97,2.21],[-1.03,0.7,179,0.16,0.36,1.97,2.21],[-1.04,-0.78,179,0.1,0.32,1.97,2.21],[1.03,-0.07,179,0.16,0.85,2.21,2.46],[0.19,-0.21,179,0.68,0.13,2.32,2.46],[-0.7,-0.4,179,0.2,0.49,2.21,2.46],[-1.05,-0.03,179,0.16,0.85,2.21,2.46],[1.02,-0.08,179,0.16,0.52,2.46,2.7],[0.02,-0.22,179,0.84,0.12,2.46,2.7],[-0.98,-0.04,179,0.16,0.52,2.46,2.66]],"3:w3:25.80:-4.50":[[0.15,-0.88,90,0.13,0.76,0,0.25],[0.07,-0.36,90,0.4,0.85,0,0.25],[-0.09,0.56,90,0.53,1,0,0.25],[-0.01,0.01,2,1.2,1.12,0.25,0.98],[0.07,0.04,1,1.16,1.12,0.98,2.21],[-0.05,-0.48,87,0.61,0.92,2.21,2.45],[-0.2,0.37,87,0.24,0.73,2.21,2.45],[-0.38,0.78,87,0.17,0.53,2.21,2.36]],"3:w1:42.60:3.40":[[-1.07,-0.65,2,0.16,0.13,0,0.24],[-0.71,-0.48,2,0.2,0.29,0,0.24],[0.11,-0.09,2,0.64,0.64,0,0.24],[1.11,0.02,2,0.36,0.8,0,0.24],[0.04,-0.05,3,1.52,0.76,0.24,0.97],[0.04,-0.08,3,1.48,0.76,0.97,1.69]],"3:w1:33.80:4.40":[[0.04,0.02,93,1.16,0.61,0,1.32]],"3:w3:28.70:3.00":[[-0.03,0,2,0.73,0.68,0,0.53],[0.04,0.04,1,0.76,0.73,0.53,1.31],[-0.05,0.03,92,0.68,0.64,1.31,1.58]],"3:w3:46.50:5.90":[[-0.03,0.03,92,0.73,0.68,0,0.53],[-0.03,0.03,91,0.76,0.73,0.53,1.31],[0.03,0.05,2,0.68,0.64,1.31,1.58]],"3:w7:58.30:3.90":[[-1,-0.92,0,0.12,0.24,0,0.25],[-1.06,0.88,0,0.15,0.28,0,0.25],[-0.66,0,0,0.26,1.16,0,0.25],[0.04,0.16,0,0.44,0.61,0,0.25],[0.7,0,0,0.23,1.16,0,0.25],[1.04,-0.92,0,0.16,0.24,0,0.25],[1.06,0.8,0,0.14,0.36,0,0.25],[-0.82,0.03,0,0.4,1.16,0.25,1.72],[0.02,0.11,0,0.44,1.08,0.25,1.72],[0.86,-0.01,0,0.41,1.12,0.25,1.72],[1.04,-0.04,179,0.16,1.12,1.72,1.97],[0.2,0.01,179,0.68,0.92,1.72,1.97],[-0.72,-0.09,179,0.25,1.04,1.72,1.97],[-1.12,-0.01,179,0.16,1.12,1.72,1.97],[1.02,0.59,179,0.18,0.44,1.97,2.21],[1.03,-0.81,179,0.16,0.32,1.97,2.21],[0.2,0,179,0.69,0.64,1.97,2.21],[-0.71,-0.22,179,0.23,0.88,1.97,2.21],[-1.03,0.7,179,0.16,0.36,1.97,2.21],[-1.04,-0.78,179,0.1,0.32,1.97,2.21],[1.03,-0.07,179,0.16,0.85,2.21,2.46],[0.19,-0.21,179,0.68,0.13,2.32,2.46],[-0.7,-0.4,179,0.2,0.49,2.21,2.46],[-1.05,-0.03,179,0.16,0.85,2.21,2.46],[1.02,-0.08,179,0.16,0.52,2.46,2.7],[0.02,-0.22,179,0.84,0.12,2.46,2.7],[-0.98,-0.04,179,0.16,0.52,2.46,2.66]],"3:w3:48.30:14.50":[[0.18,-1.11,88,0.16,1,0,0.25],[0.07,-0.75,88,0.2,1.12,0,0.25],[0.01,-0.11,88,0.44,1.04,0,0.25],[0.09,0.77,88,0.45,1.16,0,0.25],[0.55,1.35,88,0.16,0.73,0,0.25],[-0.13,0,2,1.52,1.52,0.25,1.78],[1.5,0.34,2,0.12,1.08,0.25,1.78],[0.1,0.04,1,1.56,1.52,1.78,2.79],[-0.08,-0.71,91,0.77,1.4,2.79,3.05],[-0.07,0.77,91,0.73,1.36,2.79,3.05],[-0.21,-0.78,88,0.57,1.08,3.05,3.3],[-0.63,0,88,0.21,0.57,3.05,3.3],[-0.69,0.6,88,0.4,0.49,3.05,3.3],[-0.95,1.13,88,0.13,0.21,3.05,3.12]],"3:w3:54.00:14.00":[[-0.03,0,2,0.73,0.68,0,0.53],[0.04,0.04,1,0.76,0.73,0.53,1.31],[-0.05,0.03,92,0.68,0.64,1.31,1.58]],"3:w3:24.80:28.60":[[0.15,-0.88,90,0.13,0.76,0,0.25],[0.07,-0.36,90,0.4,0.85,0,0.25],[-0.09,0.56,90,0.53,1,0,0.25],[-0.01,0.01,2,1.2,1.12,0.25,0.98],[0.07,0.04,1,1.16,1.12,0.98,2.21],[-0.05,-0.48,87,0.61,0.92,2.21,2.45],[-0.2,0.37,87,0.24,0.73,2.21,2.45],[-0.38,0.78,87,0.17,0.52,2.21,2.36]],"3:w3:40.80:33.50":[[-0.03,0,2,0.73,0.68,0,0.53],[0.04,0.04,1,0.76,0.73,0.53,1.31],[-0.05,0.03,92,0.68,0.64,1.31,1.58]],"3:w3:29.00:37.60":[[1.35,-0.49,178,0.14,0.76,0,0.25],[0.76,-0.15,178,0.47,1.16,0,0.25],[-0.34,-0.08,178,0.65,1.12,0,0.25],[-1.14,-0.13,178,0.16,0.97,0,0.25],[0.5,-1.46,92,0.13,0.92,0.25,1.52],[-0.08,0.16,92,1.52,1.52,0.25,1.52],[0.02,-0.05,91,1.56,1.52,1.52,2.79],[-0.71,0.08,1,0.77,1.4,2.79,3.05],[0.77,0.07,1,0.73,1.36,2.79,3.05],[1.07,0.94,178,0.16,0.16,3.05,3.16],[0.5,0.68,178,0.4,0.44,3.05,3.3],[-0.11,0.55,178,0.21,0.6,3.05,3.3],[-0.72,0.17,178,0.4,1.08,3.05,3.3],[-1.23,0.58,178,0.13,0.68,3.05,3.21]],"1:w2:36.70:-3.40":[[-0.09,-1.45,93,0.17,0.37,0,0.48],[-0.04,-0.85,93,0.44,1.24,0,0.48],[-0.07,0.47,93,0.89,1.2,0,0.48],[-0.04,1.52,93,0.16,0.32,0,0.48],[0.56,-0.91,132,0.13,0.97,0.48,0.73],[0.46,-0.57,132,0.2,1.12,0.48,0.73],[-0.03,-0.2,132,0.4,1.24,0.48,0.73],[-0.34,0.33,132,0.2,1.12,0.48,0.73],[-0.55,0.68,132,0.2,1.04,0.48,0.73],[-0.61,1.05,132,0.13,0.76,0.48,0.73],[0.46,-0.86,133,0.16,0.92,0.73,0.97],[-0.08,0,133,0.84,1.12,0.73,0.97],[-0.64,0.84,133,0.16,0.97,0.73,0.97],[-0.53,-0.93,52,0.16,0.8,0.97,1.21],[-0.3,-0.3,52,0.49,1,0.97,1.21],[-0.03,0.36,52,0.2,0.73,0.97,1.21],[0.08,0.83,52,0.25,0.61,0.97,1.21],[0.1,1.32,52,0.16,0.32,0.97,1.21],[-0.07,-1.33,96,0.17,0.32,1.21,1.46],[0.02,-0.96,96,0.2,0.36,1.21,1.46],[-0.23,-0.18,96,0.6,0.61,1.21,1.46],[-0.31,0.61,96,0.2,0.44,1.21,1.46],[-0.05,1.2,96,0.37,0.28,1.21,1.46],[-0.05,-1.23,95,0.16,0.16,1.46,1.7],[-0.08,-0.87,95,0.21,0.4,1.46,1.7],[-0.29,-0.32,95,0.37,0.48,1.46,1.7],[0.05,-0.02,95,0.16,0.2,1.46,1.7],[-0.75,-0.07,95,0.14,0.05,1.46,1.7],[-0.31,0.36,95,0.32,0.44,1.46,1.7],[-0.11,0.89,95,0.2,0.28,1.46,1.7],[-0.02,1.26,95,0.16,0.16,1.46,1.7],[-0.03,-1.19,101,0.17,0.16,1.7,1.94],[-0.02,-0.82,101,0.2,0.41,1.7,1.94],[-0.18,0.01,101,0.64,0.57,1.7,1.94],[-0.18,0.86,101,0.2,0.32,1.7,1.94],[0.02,1.27,101,0.16,0.13,1.7,1.94],[-0.01,-1.17,96,0.17,0.16,1.94,2.19],[-0.05,-0.82,96,0.2,0.4,1.94,2.19],[-0.25,0.01,96,0.64,0.52,1.94,2.19],[-0.14,0.86,96,0.2,0.32,1.94,2.19],[-0.02,1.24,96,0.16,0.16,1.94,2.19],[-0.32,-0.75,53,0.16,0.61,2.19,2.43],[0.15,-0.05,53,0.68,0.88,2.19,2.43],[0.56,0.69,53,0.17,0.84,2.19,2.43],[-0.34,-0.73,56,0.16,0.85,2.43,2.91],[0.13,-0.04,56,0.68,1,2.43,2.91],[0.67,0.61,56,0.17,0.84,2.43,2.91],[0.61,-0.51,145,0.16,0.68,2.91,3.16],[-0.01,-0.08,145,0.6,0.92,2.91,3.16],[-0.63,0.36,145,0.16,0.77,2.91,3.16],[0.07,-0.02,37,0.61,0.61,3.16,3.4]],"3:w10:-6.00:-30.00":[[-0.71,0,116,0.68,0.49,0,0.51],[-0.76,0.05,116,0.52,0.44,0.51,0.77],[-0.76,0.03,115,0.28,0.29,0.77,1.03],[-0.72,0.04,24,0.2,0.2,1.03,1.54],[-0.72,0.05,23,0.2,0.2,1.54,2.06],[-0.7,0.05,21,0.2,0.17,2.06,2.57],[-0.63,-0.08,155,0.32,0.2,2.57,2.83],[-0.51,-0.01,0,0.36,0.25,2.83,3.09],[0.65,-0.25,0,0.4,0.49,2.83,3.09],[-0.47,-0.1,9,0.17,0.2,3.09,3.34],[-0.06,-0.16,9,0.24,0.24,3.09,3.34],[0.8,-0.18,9,0.61,0.49,3.09,3.34],[-0.09,-0.17,15,0.17,0.2,3.34,3.47],[0.35,-0.26,15,0.24,0.32,3.34,3.58],[0.94,-0.14,15,0.37,0.44,3.34,3.6]],"3:w10:-56.00:6.00":[[-0.71,0,116,0.68,0.49,0,0.51],[-0.76,0.05,116,0.52,0.44,0.51,0.77],[-0.76,0.03,115,0.28,0.28,0.77,1.03],[-0.72,0.04,24,0.2,0.2,1.03,1.54],[-0.72,0.05,23,0.2,0.2,1.54,2.06],[-0.7,0.05,21,0.2,0.16,2.06,2.57],[-0.63,-0.08,155,0.32,0.2,2.57,2.83],[-0.51,-0.01,0,0.36,0.25,2.83,3.09],[0.65,-0.25,0,0.4,0.49,2.83,3.09],[-0.47,-0.1,9,0.17,0.2,3.09,3.34],[-0.06,-0.16,9,0.24,0.24,3.09,3.34],[0.8,-0.18,9,0.61,0.49,3.09,3.34],[-0.09,-0.17,15,0.17,0.2,3.34,3.47],[0.35,-0.26,15,0.24,0.32,3.34,3.58],[0.94,-0.14,15,0.36,0.44,3.34,3.6]],"3:w10:44.00:22.00":[[-0.71,0,116,0.68,0.49,0,0.51],[-0.76,0.05,116,0.52,0.44,0.51,0.77],[-0.76,0.03,115,0.28,0.28,0.77,1.03],[-0.72,0.04,24,0.2,0.2,1.03,1.54],[-0.72,0.05,23,0.2,0.2,1.54,2.06],[-0.7,0.05,21,0.2,0.16,2.06,2.57],[-0.63,-0.08,155,0.32,0.2,2.57,2.83],[-0.51,-0.01,0,0.36,0.25,2.83,3.09],[0.65,-0.25,0,0.4,0.49,2.83,3.09],[-0.47,-0.1,9,0.17,0.2,3.09,3.34],[-0.06,-0.16,9,0.24,0.24,3.09,3.34],[0.8,-0.18,9,0.61,0.49,3.09,3.34],[-0.09,-0.17,15,0.17,0.2,3.34,3.47],[0.35,-0.26,15,0.24,0.32,3.34,3.58],[0.94,-0.14,15,0.37,0.44,3.34,3.6]],"3:w10:20.00:40.00":[[-0.71,0,116,0.68,0.49,0,0.51],[-0.76,0.05,116,0.52,0.44,0.51,0.77],[-0.76,0.03,115,0.28,0.29,0.77,1.03],[-0.72,0.04,24,0.2,0.2,1.03,1.54],[-0.72,0.05,23,0.2,0.2,1.54,2.06],[-0.7,0.05,21,0.2,0.17,2.06,2.57],[-0.63,-0.08,155,0.32,0.2,2.57,2.83],[-0.51,-0.01,0,0.36,0.25,2.83,3.09],[0.65,-0.25,0,0.4,0.49,2.83,3.09],[-0.47,-0.1,9,0.17,0.2,3.09,3.34],[-0.06,-0.16,9,0.24,0.24,3.09,3.34],[0.8,-0.18,9,0.61,0.49,3.09,3.34],[-0.09,-0.17,15,0.17,0.2,3.34,3.47],[0.35,-0.26,15,0.24,0.32,3.34,3.58],[0.94,-0.14,15,0.37,0.44,3.34,3.6]],"3:w10:-20.00:40.00":[[-0.71,0,116,0.68,0.49,0,0.51],[-0.76,0.05,116,0.52,0.44,0.51,0.77],[-0.76,0.03,115,0.28,0.29,0.77,1.03],[-0.72,0.04,24,0.2,0.2,1.03,1.54],[-0.72,0.05,23,0.2,0.2,1.54,2.06],[-0.7,0.05,21,0.2,0.17,2.06,2.57],[-0.63,-0.08,155,0.32,0.2,2.57,2.83],[-0.51,-0.01,0,0.36,0.25,2.83,3.09],[0.65,-0.25,0,0.4,0.49,2.83,3.09],[-0.47,-0.1,9,0.17,0.2,3.09,3.34],[-0.06,-0.16,9,0.24,0.24,3.09,3.34],[0.8,-0.18,9,0.61,0.49,3.09,3.34],[-0.09,-0.17,15,0.17,0.2,3.34,3.47],[0.35,-0.26,15,0.24,0.32,3.34,3.58],[0.94,-0.14,15,0.37,0.44,3.34,3.6]],"11:w7:-29.50:-48.30":[[0.16,-1.14,94,0.32,0.36,0,0.25],[0.01,1.06,94,0.21,0.36,0,0.25],[0.07,1.38,94,0.12,0.28,0,0.25],[0.1,-0.98,93,0.2,0.36,0.25,0.5],[0.03,1.14,93,0.33,0.32,0.25,0.5],[0.1,-1.13,93,0.16,0.28,0.5,0.75],[-0.03,-0.77,93,0.2,0.4,0.5,0.75],[-0.36,0.01,93,0.6,0.2,0.5,0.75],[-0.12,0.83,93,0.2,0.4,0.5,0.75],[-0.02,1.19,93,0.17,0.28,0.5,0.75],[0.2,-1.41,93,0.17,0.32,0.75,1.25],[0.1,-1.05,93,0.2,0.57,0.75,1.25],[-0.05,-0.62,93,0.24,0.6,0.75,1.25],[-0.2,0.02,93,0.4,0.48,0.75,1.25],[-0.07,0.66,93,0.24,0.64,0.75,1.25],[-0.02,1.11,93,0.2,0.57,0.75,1.25],[-0.03,1.47,93,0.16,0.24,0.75,1.25],[0.08,-1.42,93,0.17,0.2,1.25,1.75],[-0.22,-1.07,93,0.2,0.24,1.25,1.75],[-0.48,-0.64,93,0.24,0.16,1.25,1.75],[-0.59,-0.01,93,0.4,0.09,1.25,1.75],[-0.51,0.64,93,0.24,0.2,1.25,1.75],[-0.29,1.09,93,0.2,0.28,1.25,1.75],[-0.07,1.46,93,0.16,0.2,1.25,1.75],[0.11,-1.41,93,0.16,0.2,1.75,2.25],[-0.19,-1.06,93,0.21,0.24,1.75,2.25],[-0.45,-0.64,93,0.24,0.16,1.75,2.25],[-0.56,0,93,0.4,0.09,1.75,2.25],[-0.48,0.64,93,0.24,0.2,1.75,2.25],[-0.26,1.1,93,0.2,0.28,1.75,2.25],[-0.04,1.47,93,0.16,0.2,1.75,2.25],[0.12,-1.4,93,0.16,0.2,2.25,2.48],[-0.14,-1.05,93,0.21,0.28,2.25,2.5],[-0.36,-0.66,93,0.2,0.16,2.25,2.5],[-0.52,-0.03,93,0.44,0.13,2.25,2.5],[-0.43,0.61,93,0.2,0.16,2.25,2.5],[-0.25,1.02,93,0.2,0.28,2.25,2.5],[-0.03,1.4,93,0.17,0.2,2.25,2.5]],"11:w1:-25.40:-48.30":[[0.01,0.03,1,0.61,0.61,0,1.04],[0.03,0.07,1,0.57,0.57,1.04,2.6]],"11:w1:-23.60:-48.30":[[0.01,0.03,1,0.61,0.61,0,1.04],[0.03,0.07,1,0.57,0.57,1.04,2.6]],"11:w5:-29.50:-46.30":[[0.06,-0.1,115,0.17,0.28,0,0.26],[0.01,0.19,115,0.12,0.2,0,0.26],[0,-0.07,179,0.28,0.24,0.26,0.52],[-0.01,-0.08,179,0.36,0.28,0.52,0.78],[0,0.03,177,0.32,0.24,0.78,1.04],[-0.03,0.23,179,0.16,0.05,1.04,1.3]],"11:w4:-38.50:-47.40":[[-0.12,-0.55,72,0.17,0.61,0,0.24],[0.02,0.12,72,0.52,0.68,0,0.24],[0.1,-0.55,99,0.17,0.6,0.24,0.49],[-0.03,0.04,99,0.44,0.73,0.24,0.49],[-0.05,0.64,99,0.16,0.57,0.24,0.49],[0,-0.15,102,0.68,0.8,0.49,0.73],[-0.14,0.68,102,0.17,0.6,0.49,0.73],[-0.35,-0.5,52,0.17,0.6,0.73,0.87],[-0.01,0,52,0.44,0.73,0.73,0.98],[0.33,0.5,52,0.16,0.6,0.73,0.82],[0,-0.04,177,0.44,0.44,0.98,1.22],[0.01,-0.02,165,0.57,0.57,1.22,1.96],[0,0.01,105,0.44,0.44,1.96,2.2]],"11:w11:-26.00:-39.50":[[0.02,0.03,16,0.49,0.49,0,0.47],[-0.01,0,69,0.4,0.4,0.47,0.7]],"11:w0:36.60:-47.70":[[-0.08,-0.6,91,0.17,0.6,0,0.52],[-0.01,0,91,0.44,0.68,0,0.52],[-0.14,0.6,91,0.16,0.57,0,0.52],[0.47,-0.07,171,0.13,0.53,0.52,0.78],[-0.05,-0.03,171,0.4,0.64,0.52,0.78],[-0.55,0.13,171,0.12,0.57,0.52,0.78],[-0.03,-0.01,6,0.52,0.49,0.78,1.04],[0.02,0.07,28,0.57,0.52,1.04,1.56],[0.01,0.1,20,0.52,0.52,1.56,1.82],[0.08,0.2,0,0.64,0.64,1.82,2.34],[-0.02,0.16,104,0.61,0.61,2.34,2.6]],"11:w0:34.00:-47.70":[[-0.08,-0.6,91,0.17,0.6,0,0.52],[-0.01,0,91,0.44,0.68,0,0.52],[-0.14,0.6,91,0.16,0.57,0,0.52],[0.47,-0.07,171,0.13,0.53,0.52,0.78],[-0.05,-0.03,171,0.4,0.64,0.52,0.78],[-0.55,0.13,171,0.12,0.57,0.52,0.78],[-0.03,-0.01,6,0.52,0.49,0.78,1.04],[0.02,0.07,28,0.57,0.52,1.04,1.56],[0.01,0.1,20,0.52,0.52,1.56,1.82],[0.08,0.2,0,0.64,0.64,1.82,2.34],[-0.02,0.16,104,0.61,0.61,2.34,2.6]],"11:w2:27.40:-48.20":[[0.04,-0.02,2,0.85,0.4,0,0.24],[-0.61,-0.05,2,0.17,0.36,0.24,0.49],[-0.2,-0.28,2,0.24,0.13,0.24,0.49],[0.43,0.03,2,0.4,0.4,0.24,0.49],[0,0.03,2,0.85,0.44,0.49,0.97],[0.61,-0.06,168,0.17,0.13,0.97,1.21],[0.17,-0.09,168,0.26,0.17,0.97,1.21],[-0.41,0.07,168,0.34,0.2,0.97,1.21],[0.45,-0.16,172,0.2,0.09,1.21,1.29],[-0.44,0.09,172,0.24,0.2,1.21,1.46],[-0.37,0.08,158,0.16,0.16,1.46,1.7]],"11:w3:24.00:-47.80":[[0.02,-0.02,0,0.88,0.52,0,0.24],[-0.51,-0.04,0,0.32,0.49,0.24,0.48],[0.21,0.08,0,0.4,0.28,0.24,0.48],[0.73,0,0,0.13,0.52,0.24,0.48],[0.03,0.02,0,0.85,0.49,0.48,0.72],[-0.61,0.03,0,0.2,0.49,0.72,0.96],[0.07,0.07,0,0.48,0.28,0.72,0.96],[0.71,0.03,0,0.17,0.49,0.72,0.96],[0.03,0.05,0,0.85,0.49,0.96,1.2],[-0.61,0.06,0,0.2,0.49,1.2,1.44],[0.11,0.14,0,0.52,0.16,1.2,1.44],[0.75,-0.38,0,0.05,0.05,1.2,1.44],[0.75,0.46,0,0.13,0.09,1.2,1.44],[0.03,0.07,0,0.85,0.49,1.44,1.68],[-0.6,0.08,0,0.2,0.49,1.68,1.92],[0.08,-0.04,0,0.48,0.28,1.68,1.92],[0.68,-0.32,0,0.13,0.08,1.68,1.92],[0.8,0.48,0,0.09,0.09,1.68,1.92],[-0.67,0.09,0,0.17,0.52,1.92,2.4],[0.09,0.01,0,0.6,0.44,1.92,2.4],[0.81,0.09,0,0.12,0.52,1.92,2.4]],"11:w1:38.90:-44.00":[[-0.01,0.04,91,0.61,0.57,0,0.5],[-0.03,0.04,91,0.57,0.52,0.5,2],[-0.1,0.03,91,0.52,0.52,2,2.5]],"2:w6:38.60:-40.60":[[-0.31,-0.13,8,0.13,0.24,0,0.26],[0.11,0.05,8,0.32,0.36,0,0.26],[0.01,0.01,1,0.44,0.36,0.26,0.52],[0.05,0.04,12,0.4,0.4,0.52,1.04],[0.04,-0.02,124,0.28,0.28,1.04,1.3]],"11:w6:-26.80:21.90":[[-0.02,0.54,2,0.88,0.61,0,0.71],[0.6,-0.74,92,0.37,0.13,0.85,1.19],[-0.04,0.32,92,0.72,0.97,0.71,1.19],[-0.04,1.02,2,0.85,0.08,1.19,1.42],[0.61,-0.28,2,0.16,0.2,1.19,1.33],[-0.04,0.99,2,0.85,0.08,1.42,1.66],[-0.04,1,3,0.85,0.08,1.66,1.9]],"11:w8:-14.60:21.40":[[0.62,0.05,169,0.17,0.73,0,0.25],[-0.12,0.24,169,0.6,0.85,0,0.25],[-0.85,0.26,169,0.12,0.49,0,0.25],[0.57,-0.02,161,0.17,0.57,0.25,0.51],[-0.02,0.23,161,0.49,0.76,0.25,0.51],[-0.62,0.44,161,0.16,0.6,0.25,0.51],[-0.16,0.17,23,0.56,0.68,0.51,0.76],[0.47,0.44,23,0.13,0.53,0.51,0.76],[-0.02,0.21,58,0.49,0.44,0.76,1.02],[-0.14,0.21,114,0.36,0.4,1.02,1.27],[-0.3,0.66,114,0.13,0.2,1.02,1.27],[-0.3,0.56,117,0.73,0.28,1.27,1.53],[-0.27,0.63,117,0.12,0.24,1.53,1.78],[-0.5,1,117,0.33,0.36,1.53,1.78],[0.48,-0.92,117,0.36,0.36,1.78,2.04],[-0.21,0.52,117,0.13,0.24,1.78,2.04],[-0.48,0.97,117,0.4,0.36,1.78,2.04],[0.47,-0.91,117,0.16,0.32,2.04,2.29],[-0.08,0.25,117,1.13,0.28,2.04,2.29],[0.38,-0.65,124,0.16,0.16,2.29,2.55],[0.1,-0.16,124,0.4,0.36,2.29,2.55],[-0.23,0.48,124,0.32,0.28,2.29,2.55],[-0.01,0,134,0.44,0.36,2.55,2.8]],"11:w10:-17.80:13.70":[[-0.47,-0.33,0,0.08,0.05,0,0.25],[-0.47,0.27,0,0.08,0.08,0,0.25],[0.49,-0.33,0,0.09,0.05,0,0.25],[0.49,0.31,0,0.09,0.05,0,0.25],[-0.01,0.02,0,0.57,0.44,0.25,0.5],[0.01,0.02,0,0.57,0.44,0.5,1],[0.03,0,0,0.73,0.44,1,1.5]],"13:w9:58.20:18.50":[[0.02,0.01,1,0.32,0.28,0,1.1]],"3:w9:57.30:19.60":[[0.02,0.01,22,0.36,0.32,0,1.1]],"3:w2:57.80:-1.50":[[0.02,0.02,2,1,0.61,0,1],[-0.75,-0.1,2,0.16,0.4,1,1.25],[0.01,0.09,2,0.6,0.57,1,1.25],[0.77,-0.05,2,0.16,0.4,1,1.11],[0.02,0.09,90,0.57,0.44,1.25,2]],"13:w9:22.60:37.00":[[0.02,0.01,1,0.32,0.28,0,1.1]],"3:w8:47.00:26.50":[[0.02,-0.08,0,0.52,0.4,0,0.27],[0.02,-0.05,12,0.24,0.24,0.27,0.53],[0,0.19,2,0.88,0.4,0.53,0.8],[0.04,0.18,4,0.92,0.37,0.8,1.07],[0.08,-0.09,6,0.88,0.28,1.07,1.33],[0.07,-0.32,2,0.85,0.2,1.33,1.6]],"13:w11:-12.50:-37.50":[[0.01,0.03,3,0.36,0.36,0,0.26],[-0.02,0.02,48,0.4,0.4,0.26,0.52],[-0.05,-0.01,144,0.4,0.4,0.52,0.78],[-0.02,0,172,0.49,0.49,0.78,1.04],[0.03,0.09,8,0.44,0.44,1.04,1.3]],"13:w11:12.50:-37.50":[[0.01,0.03,3,0.36,0.36,0,0.26],[-0.02,0.02,48,0.4,0.4,0.26,0.52],[-0.05,-0.01,144,0.4,0.4,0.52,0.78],[-0.02,0,172,0.49,0.49,0.78,1.04],[0.03,0.09,8,0.44,0.44,1.04,1.3]],"13:w11:-20.00:36.00":[[0.01,0.03,3,0.36,0.36,0,0.26],[-0.02,0.02,48,0.4,0.4,0.26,0.52],[-0.05,-0.01,144,0.4,0.4,0.52,0.78],[-0.02,0,172,0.49,0.49,0.78,1.04],[0.03,0.09,8,0.44,0.44,1.04,1.3]],"13:w11:20.00:40.50":[[0.01,0.03,3,0.36,0.36,0,0.26],[-0.02,0.02,48,0.4,0.4,0.26,0.52],[-0.05,-0.01,144,0.4,0.4,0.52,0.78],[-0.02,0,172,0.49,0.49,0.78,1.04],[0.03,0.09,8,0.44,0.44,1.04,1.3]],"13:w9:-25.50:-15.00":[[0.02,0.01,1,0.32,0.28,0,1.1]],"13:w2:-11.20:36.40":[[-0.04,-0.07,93,0.37,0.49,0,0.49],[0.02,0.41,93,0.13,0.4,0,0.49],[0.05,0.03,129,0.13,0.13,0.49,0.73],[0.14,0.39,76,0.4,0.08,0.73,0.98],[0.14,0.32,81,0.68,0.08,0.98,1.47],[0.09,-0.2,82,0.73,0.08,1.47,1.96],[0.14,-0.21,87,0.44,0.08,1.96,2.2]],"13:w2:11.20:36.40":[[-0.04,0,93,0.49,0.49,0,0.24],[-0.01,0,94,0.44,0.44,0.24,0.49],[-0.06,-0.03,129,0.13,0.13,0.49,0.73],[-0.17,-0.31,76,0.4,0.08,0.73,0.98],[-0.15,-0.24,81,0.68,0.08,0.98,1.47],[-0.12,0.22,82,0.73,0.08,1.47,1.96],[-0.15,0.24,87,0.44,0.08,1.96,2.2]],"13:w2:-18.60:7.50":[[0,0.04,3,0.49,0.49,0,0.49],[-0.03,0.06,39,0.13,0.13,0.49,0.73],[-0.39,0.14,166,0.4,0.08,0.73,0.98],[-0.32,0.14,171,0.68,0.08,0.98,1.47],[0.2,0.09,172,0.73,0.08,1.47,1.96],[0.21,0.14,177,0.44,0.08,1.96,2.2]],"13:w8:-6.40:48.60":[[-0.04,-0.04,167,0.52,0.52,0,0.26],[-0.06,-0.03,167,0.49,0.49,0.26,0.52],[-0.02,-0.01,155,0.13,0.13,0.52,0.78],[-0.03,-0.01,172,0.13,0.08,0.78,1.3],[-0.01,0.03,104,0.16,0.13,1.3,1.56],[-0.16,0.28,104,0.12,0.2,1.3,1.56],[-0.07,0.19,136,0.28,0.24,1.56,1.82],[-0.04,-0.06,111,0.56,0.24,1.82,2.08],[-0.05,0.04,111,0.8,0.32,2.08,2.6]],"13:w8:6.40:-48.60":[[0.01,-0.03,167,0.52,0.52,0,0.26],[0,-0.01,167,0.49,0.49,0.26,0.52],[0,0.01,155,0.13,0.13,0.52,0.78],[-0.04,0.01,172,0.13,0.08,0.78,1.3],[0.03,-0.08,104,0.28,0.2,1.3,1.56],[0.01,-0.18,136,0.28,0.24,1.56,1.82],[0.01,-0.08,111,0.73,0.24,1.82,2.08],[-0.03,-0.01,111,0.8,0.32,2.08,2.6]],"13:w8:-41.50:-11.00":[[-0.03,-0.01,77,0.52,0.52,0,0.26],[-0.01,0,77,0.49,0.49,0.26,0.52],[0.01,0,65,0.13,0.13,0.52,0.78],[0.01,0.04,82,0.13,0.08,0.78,1.3],[-0.08,-0.03,14,0.28,0.2,1.3,1.56],[-0.18,-0.01,46,0.28,0.24,1.56,1.82],[-0.08,-0.01,21,0.73,0.24,1.82,2.08],[-0.01,0.03,21,0.8,0.32,2.08,2.6]],"13:w8:44.50:-10.50":[[-0.04,0.04,77,0.52,0.52,0,0.26],[-0.03,0.06,77,0.49,0.49,0.26,0.52],[-0.01,0.02,65,0.13,0.13,0.52,0.78],[-0.01,0.03,82,0.13,0.08,0.78,1.3],[0.03,0.01,14,0.16,0.13,1.3,1.56],[0.28,0.16,14,0.12,0.2,1.3,1.56],[0.19,0.07,46,0.28,0.24,1.56,1.82],[-0.06,0.04,21,0.56,0.24,1.82,2.08],[0.04,0.05,21,0.8,0.32,2.08,2.6]],"11:w11:-2.20:18.00":[[0.02,0.03,16,0.49,0.49,0,0.47],[-0.01,0,69,0.4,0.4,0.47,0.7]]};
function kProp(fi,n,x,y,z,o){o=o||{};const g=new T.Group();g.position.set(x,y,z);if(o.col||o.colBox)g.userData.kp=fi+':'+n+':'+(+x).toFixed(2)+':'+(+z).toFixed(2);let ry=o.ry||0;if(o.col||o.colBox)ry=Math.round(ry/(Math.PI/2))*(Math.PI/2);g.rotation.y=ry;world.add(g);const w0=world;
  kLoad(fi,()=>{if(world!==w0)return;const src=KPF.nodes[fi+':'+n];if(!src)return;const A=kAlign(fi+':'+n,src.geometry,o.noAlign),sx=A.max[0]-A.min[0],sy=A.max[1]-A.min[1],sz=A.max[2]-A.min[2];
    const m=new T.Mesh(src.geometry,src.material);let k,ky;if(o.fit==='fit'){k=Math.min(o.w/sx,o.d/sz,(o.hmax||99)/sy)}else if(o.fit==='flat'){k=o.w/Math.max(sx,sz)}else k=o.h?o.h/sy:o.w/Math.max(sx,sz);ky=o.fit==='flat'?Math.min(k,.12/sy):k;
    const piv=new T.Group();piv.rotation.y=A.rot;piv.scale.set(k,ky,k);m.position.set(0,0,0);piv.add(m);
    const ox=-(A.min[0]+A.max[0])/2*k,oy=-A.min[1]*ky,oz=-(A.min[2]+A.max[2])/2*k,wrap=new T.Group();wrap.position.set(ox,oy,oz);wrap.add(piv);g.add(wrap);
    // colisão medida no desenho desta peça (KCOL2, tools/nacar/medir_colisao.js props); sem medida, fatias automáticas
    const KC=(o.col||o.colBox)&&!o.noKC&&KCOL2[g.userData.kp];
    if(o.col||o.colBox){g.updateMatrixWorld(true);const sb=KC?KC.map(([cx,cz,ad,hl,ht,y0,y1])=>obb(x+cx,z+cz,ad*Math.PI/180,hl,ht,y+y0,y+y1,o.mt||'metal')):slabBoxes(A,k,ox,oy,oz,ry,x,y,z,.88,o.mt||'metal');for(const q of sb)q.mesh=m;if(o.colBox&&sb.length){Object.assign(o.colBox,sb.shift())}for(const b of sb)boxes.push(b);bgDirty()}
    if(o.onload)o.onload()});
  return g}
function buildKepler(){
  clearWorld();mapName='kepler';const D=window.KEPLER_DATA;if(!D){buildMoon();return}
  BOUNDS={x:59.5,z:51.5};GRAV=1;amb.intensity=.35;hemi.intensity=.75;
  {const s=atob(D.h),h=new Float32Array(D.n*D.n),off=D.off||0;for(let i=0;i<h.length;i++)h[i]=s.charCodeAt(i)*.05-off;TERR={n:D.n,half:D.half,cell:D.cell,h}}
  const cs=atob(D.c),CN=D.cn,P=(x,z)=>terrH(x,z),GND=D.ground!=null?D.ground:-.4,WT=4.6,WALK=y=>y>GND+.2;
  scene.background=new T.Color(0x02030a);scene.fog=new T.Fog(0x02030a,90,320);camera.far=700;camera.updateProjectionMatrix();
  const hull=M(0xb9c0ca,{roughness:.6,metalness:.25}),navy=M(0x22314f,{roughness:.5,metalness:.3}),dark=M(0x2b3038,{metalness:.45,roughness:.45}),
    yellow=M(0xf2c230,{roughness:.5}),cyan=Basic(0x39e6ff),rockM=M(0x6f727a,{roughness:1}),glassM=M(0x9fe4ff,{transparent:true,opacity:.25,roughness:.1,side:T.DoubleSide,depthWrite:false});
  // piso de concreto em placas (textura desenhada) + cor de cada área da planta
  const tex=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');
    const g=x.createLinearGradient(0,0,256,256);g.addColorStop(0,'#d3d7dd');g.addColorStop(1,'#c3c8cf');x.fillStyle=g;x.fillRect(0,0,256,256);
    for(let i=0;i<2600;i++){const v=185+Math.random()*45|0;x.fillStyle=`rgba(${v},${v},${v+5},.22)`;x.fillRect(Math.random()*256,Math.random()*256,2,1)}
    x.fillStyle='rgba(255,255,255,.35)';x.fillRect(6,6,244,3);x.fillRect(6,6,3,244);x.fillStyle='rgba(70,78,90,.35)';x.fillRect(6,247,244,3);x.fillRect(247,6,3,244);
    x.strokeStyle='rgba(38,44,56,.85)';x.lineWidth=5;x.strokeRect(2.5,2.5,251,251);
    x.strokeStyle='rgba(120,128,140,.35)';x.lineWidth=2;x.strokeRect(40,40,176,176);
    for(const [a,b] of [[18,18],[238,18],[18,238],[238,238]]){x.fillStyle='rgba(60,66,78,.8)';x.beginPath();x.arc(a,b,5,0,7);x.fill();x.fillStyle='rgba(230,235,240,.7)';x.beginPath();x.arc(a-1,b-1,2,0,7);x.fill()}
    const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(D.half,D.half);t.encoding=T.sRGBEncoding;t.anisotropy=4;return t})();
  {const t=TERR,N=t.n,g=new T.PlaneGeometry(t.half*2,t.half*2,N-1,N-1);g.rotateX(-Math.PI/2);const p=g.attributes.position,col=new Float32Array(p.count*3),cc=new T.Color();
   for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),ix=Math.round((x+t.half)/t.cell),iz=Math.round((z+t.half)/t.cell),y=t.h[iz*N+ix];p.setY(i,y);
     if(!WALK(y)){const n=.5+.5*Math.sin(x*.9+z*.4)*Math.cos(x*.3-z*.7),n2=.5+.5*Math.sin(x*.21-z*.17);const v=.36+n*.06+n2*.06;cc.setRGB(v,v,v*1.04)}
     else{const i2=clamp(Math.round(x+D.half),0,CN-1),j=clamp(Math.round(z+D.half),0,CN-1),k=(j*CN+i2)*3;let r=cs.charCodeAt(k)/255,gg=cs.charCodeAt(k+1)/255,b=cs.charCodeAt(k+2)/255;
       const lum=(r+gg+b)/3;if(lum<.45){r=gg=b=.7}const tt=.5,f=.62;cc.setRGB((.72*(1-tt)+r*tt)*f,(.74*(1-tt)+gg*tt)*f,(.78*(1-tt)+b*tt)*f)}
     col[i*3]=cc.r;col[i*3+1]=cc.g;col[i*3+2]=cc.b}
   g.setAttribute('color',new T.BufferAttribute(col,3));g.computeVertexNormals();
   const idx=g.index.array,fi=[],mi=[];for(let q=0;q<idx.length;q+=3){const a=idx[q],b=idx[q+1],c=idx[q+2];(WALK(p.getY(a))&&WALK(p.getY(b))&&WALK(p.getY(c))?fi:mi).push(a,b,c)}
   const gf=g.clone();gf.setIndex(fi);const gm=g.clone();gm.setIndex(mi);
   world.add(new T.Mesh(gf,new T.MeshStandardMaterial({vertexColors:true,map:tex,roughness:.85,metalness:.05})));
   world.add(new T.Mesh(gm,new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0})))}
  // chão da Lua em volta de tudo (até o horizonte), com crateras e morros
  {const R=700,g=new T.PlaneGeometry(R*2,R*2,140,140);g.rotateX(-Math.PI/2);const p=g.attributes.position,col=new Float32Array(p.count*3);
   const cr=[[0,95,26],[-120,-60,40],[140,40,34],[-80,130,22],[90,-150,48],[-200,10,60],[220,-110,55],[30,-230,70],[-60,-110,18],[110,110,20]];
   for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),e=Math.max(Math.abs(x),Math.abs(z));let y=GND-.08;
     if(e>64){const k=Math.min(1,(e-64)/30);y+=k*(2.2*Math.sin(x*.021+1)*Math.cos(z*.017)+1.3*Math.sin(x*.05+z*.04)+(e>250?(e-250)*.06:0));
       for(const [cx,cz,r] of cr){const d=Math.hypot(x-cx,z-cz);if(d<r)y-=k*r*.12*(1-(d/r)**2);else if(d<r*1.3)y+=k*r*.05*Math.sin((d-r)/(r*.3)*Math.PI)}}
     p.setY(i,y);const n=.5+.5*Math.sin(x*.13+z*.07)*Math.cos(x*.05-z*.11);const v=.34+n*.08+(y-GND)*.006;col[i*3]=v;col[i*3+1]=v;col[i*3+2]=v*1.05}
   g.setAttribute('color',new T.BufferAttribute(col,3));g.computeVertexNormals();world.add(new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:1})));
   // pedras, naves e enfeites do lado de fora (vistos pelas janelas)
   for(let i=0;i<70;i++){const a=i*2.399,r=75+((i*37)%170),x=Math.cos(a)*r,z=Math.sin(a)*r;kProp(4,['w0','w1','w2','w3','w5','w2_mag'][i%6],x,GND-.3,z,{h:[4,3,3.5,7,1.4,1.6][i%6]*(1+(i%4)*.4),ry:a*3})}
   const big=[[2,'w1',-95,-75,14,.6],[2,'w1',-60,-95,10,2.2],[2,'w1',120,-60,16,-.7],[5,'w3',-110,40,16,.4],[5,'w4',105,70,18,0],[1,'comando',-75,105,16,.8],[5,'w0',85,-110,22,-.5],
     [1,'cupula',130,0,14,0],[1,'cupula',145,25,10,0],[1,'modulo',-130,-20,12,1.2],[2,'w2',-70,-70,5,.9],[2,'w2',75,85,5,2],[6,'w5',-95,-75,30,0],[2,'w0',40,120,28,2.6],[2,'w5',55,112,12,0],[2,'w5',25,128,10,1]];
   for(const [fi,n,x,z,h,ry] of big)if(fi===6)kProp(fi,n,x,GND-.06,z,{w:h,fit:'flat'});else kProp(fi,fi===1?KEPLER_BIG[n]:n,x,GND-.2,z,{h,ry});
   // naves voando bem alto
   for(const [x,y,z,h,ry] of [[-60,45,-160,12,.4],[150,60,-40,16,-1.2],[-170,70,90,20,2]])kProp(2,'w1',x,y,z,{h,ry});
   for(const [n,x,z,h,ry] of [['w1',-95,20,40,.5],['w0',-80,-45,16,.3],['w3',95,-20,14,-.6],['w6',80,40,14,0],['w5',-85,70,18,.9],['w4',60,-95,16,.4],['w7',-45,-95,9,0],['w2',110,100,18,0],['w0',-120,-110,14,1]])
     kProp(12,n,x,GND-.2,z,{h,ry})}
  // paredes da estação: peças modeladas no Blender (parede cheia e parede com janela de vidro de verdade)
  {const W=D.walls,mods=[],w0=world;
   W.forEach((w,wi)=>{const [t,a,b,c,sd]=w,L=b-a,h=t==='h';if(L<.3)return;const n=Math.max(1,Math.round(L/3)),pw=L/n,ry=h?(sd>0?Math.PI:0):(sd>0?-Math.PI/2:Math.PI/2);
     const fls=[];for(let k=0;k<n;k++){const mid=a+pw*(k+.5);fls.push(P(h?mid:c-sd*.6,h?c-sd*.6:mid))}const fmin=Math.min(...fls),fmax=Math.max(...fls);
     // janelas no meio dos trechos compridos (acima da cabeça: dá para ver fora sem virar linha de visão)
     const win=k=>n>=2&&k>=Math.floor(n*.25)&&k<Math.ceil(n*.75)&&((wi*7+k)%5!==0);
     const cx=(t,mid)=>t?mid:c,cz=(t,mid)=>t?c:mid;
     // colisão: parte de baixo inteira, parte de cima separando vidro e parede
     const len=L,midAll=(a+b)/2;box(cx(h,midAll),GND,cz(h,midAll),h?len:.5,fmin+2.2-GND,h?.5:len,null,{nomesh:true,mt:'wall'});
     let run=null;const flush=(k1)=>{if(!run)return;const m0=a+pw*run.k0,m1=a+pw*k1,mm=(m0+m1)/2;box(cx(h,mm),fmin+2.2,cz(h,mm),h?m1-m0:.5,fmax+WT-fmin-2.2,h?.5:m1-m0,null,{nomesh:true,mt:run.g?'glass':'wall'});run=null};
     for(let k=0;k<n;k++){const g=win(k);if(run&&run.g!==g)flush(k);if(!run)run={k0:k,g};mods.push({x:h?a+pw*(k+.5):c,z:h?c:a+pw*(k+.5),fl:fls[k],pw,ry,g,sd,h,r:(wi*31+k*17)%97/97})}flush(n)});
   // base do lado de fora (até o chão da Lua)
   const fnd=new T.InstancedMesh(boxGeo(1,1,1),navy,mods.length),m4=new T.Matrix4(),q=new T.Quaternion(),ps=new T.Vector3(),sc=new T.Vector3(),YA=new T.Vector3(0,1,0);
   mods.forEach((m,i)=>{q.setFromAxisAngle(YA,m.ry);ps.set(m.x,(GND+m.fl)/2,m.z);sc.set(m.pw,Math.max(.05,m.fl-GND),.36);m4.compose(ps,q,sc);fnd.setMatrixAt(i,m4)});fnd.instanceMatrix.needsUpdate=true;world.add(fnd);
   const glass=new T.MeshStandardMaterial({color:0xbfeaff,transparent:true,opacity:.18,roughness:.05,metalness:.3,depthWrite:false,side:T.DoubleSide});
   const glow=Basic(0x39e6ff);
   gltfLoader.load('models/mapas/kepler_paredes.glb',gl=>{if(world!==w0)return;for(const [name,sel] of [['parede',m=>!m.g],['janela',m=>m.g]]){const grp=gl.scene.getObjectByName(name);if(!grp)continue;const L_=mods.filter(sel);
     const meshes=[];grp.traverse(o=>{if(o.isMesh)meshes.push(o)});
     for(const me_ of meshes){const nm=(me_.material&&me_.material.name)||'';const mt=nm.startsWith('vidro')?glass:nm.startsWith('luz')?glow:me_.material;if(mt.map)mt.map.encoding=T.sRGBEncoding;
       const im=new T.InstancedMesh(me_.geometry,mt,L_.length);L_.forEach((m,i)=>{q.setFromAxisAngle(YA,m.ry);ps.set(m.x,m.fl,m.z);sc.set(m.pw/3,1,1);m4.compose(ps,q,sc);im.setMatrixAt(i,m4)});im.instanceMatrix.needsUpdate=true;im.frustumCulled=false;world.add(im)}}});
   // painéis da Tripo na frente das paredes cheias (canos, X, ventilador, porta, plantas)
   let got=0;const ready=()=>{if(++got<1||world!==w0)return;const TYPES=[['9:w2',8],['9:w0',2],['9:w1',2],['9:w5',2],['9:w4',1.2],['9:w3',1.2]],tot=TYPES.reduce((s_,t_)=>s_+t_[1],0),lists={};
     for(const m of mods){if(m.g)continue;let r=m.r*tot,key=TYPES[0][0];for(const [k,wt] of TYPES){r-=wt;if(r<=0){key=k;break}}(lists[key]=lists[key]||[]).push(m)}
     const nm=new T.Matrix4();for(const key in lists){const src=KPF.nodes[key];if(!src)continue;const bb=src.geometry.boundingBox,sx=bb.max.x-bb.min.x,sy=bb.max.y-bb.min.y,sz=bb.max.z-bb.min.z;
       nm.makeTranslation(-(bb.min.x+bb.max.x)/2,-(bb.min.y+bb.max.y)/2,-bb.min.z);const mt=src.material.clone();mt.transparent=false;mt.opacity=1;const L_=lists[key],im=new T.InstancedMesh(src.geometry,mt,L_.length);
       L_.forEach((m,i)=>{q.setFromAxisAngle(YA,m.ry);const off=.19;ps.set(m.x+(m.h?0:-m.sd*off),m.fl+2.6,m.z+(m.h?-m.sd*off:0));sc.set(m.pw*.94/sx,3.1/sy,.06/sz);m4.compose(ps,q,sc).multiply(nm);im.setMatrixAt(i,m4)});
       im.instanceMatrix.needsUpdate=true;im.frustumCulled=false;world.add(im)}};
   kLoad(9,ready)}
  // céu: estrelas, planeta com anel e a Terra
  {const g=new T.BufferGeometry(),n=1200,a=new Float32Array(n*3);for(let i=0;i<n;i++){const u=rnd(0,6.28),v=rnd(.03,1.5),r=600;a[i*3]=Math.cos(u)*Math.cos(v)*r;a[i*3+1]=Math.sin(v)*r;a[i*3+2]=Math.sin(u)*Math.cos(v)*r}
   g.setAttribute('position',new T.BufferAttribute(a,3));world.add(new T.Points(g,new T.PointsMaterial({color:0xffffff,size:1.4,sizeAttenuation:false,fog:false})))
   const pl=new T.Group();pl.position.set(-220,170,-420);world.add(pl);pl.add(new T.Mesh(new T.SphereGeometry(80,40,28),new T.MeshBasicMaterial({color:0xd98a4a,fog:false})));
   const r=new T.Mesh(new T.RingGeometry(100,140,64),new T.MeshBasicMaterial({color:0xe6c9a0,side:T.DoubleSide,transparent:true,opacity:.5,fog:false}));r.rotation.set(1.25,.2,.3);pl.add(r);
   const e=new T.Mesh(new T.SphereGeometry(18,24,16),new T.MeshBasicMaterial({color:0x3a7bd5,fog:false}));e.position.set(260,150,300);world.add(e)}
  // coberturas da planta: H alta, L baixa, C contêiner, D aparelho
  const COV=[[-15.5,-48.7,2.2,2.2,'H'],[-22.7,-43.5,2,1.2,'L'],[-10.5,-42.3,3,2,'L'],[-2,-39.8,4.3,3.3,'C'],[2.9,-39.4,2,2,'L'],[11,-39.2,3,3,'H'],[15.5,-48.7,2.2,2.2,'H'],
    [-35,-44.6,3.3,4.2,'D'],[27.6,-45.3,3,2,'L'],[31.2,-37.1,3.3,3.3,'D'],[-8.1,-22.4,3,3,'H'],[-4.6,-17.2,3,1.6,'L'],
    [6.6,-14.2,2.5,2.5,'D'],[-5.9,-10.7,1.6,3,'L'],[9.1,.5,1.6,3,'L'],[2.7,4.5,2.6,2.6,'H'],[-6.6,6.5,6.5,2.5,'C'],[-25.1,-6,2,2,'L'],
    [-43.3,-7.5,3.5,6.5,'C'],[-30.6,-13.1,2.6,2.6,'H'],[-36.5,-.6,4.5,2.5,'C'],[-28.6,-.1,4.5,3.5,'C'],[-45.8,5.9,3.5,1.5,'L'],[-37.6,5,3,2,'L'],[-33.1,7.5,3.5,2.5,'H'],
    [-15,10.4,2.5,2.5,'D'],[-30.2,20,3,3,'H'],[-11.5,18.6,2.6,2.6,'H'],[5.6,14.5,2.6,2.6,'H'],
    [-57.2,10.6,2.5,2.5,"H"],[-53.7,25.6,2.5,2.5,'H'],[-42.9,25,3,2,'L'],[-49.2,31,3.8,3.8,'H'],[-38.4,33.6,4.5,3,'H'],[-38.4,41.3,3.8,3.8,'H'],
    [-.1,38.8,3.5,4.5,'C'],[-3.2,39,1.6,1.6,'L'],[-18.5,47.6,2.5,2.5,'H'],[17.5,47.6,2.5,2.5,'H'],[6.6,49.1,3,2,'L'],
    [32.1,-9.3,3,3,'D'],[43.9,-9.7,2.5,2.5,'H'],[43.9,-7,1.6,1.6,'L'],[39,-2,3,3,'D'],[25.8,-4.5,2.5,2.5,'H'],[42.6,3.4,3.2,5.2,'C'],[33.8,4.4,4.5,2.5,'C'],[28.7,3,3,2,'L'],[46.5,5.9,2.5,3,'L'],[58.3,3.9,3,3,'D'],
    [48.3,14.5,3.8,3.8,'H'],[54,14,3,2,'L'],[24.8,28.6,2.5,2.5,'H'],[40.8,33.5,4.5,2,'L'],[29,37.6,3.5,4.5,'H']];
  const HT={H:2.2,L:1.05,C:2.5,D:1.8},MODEL={H:['w2','w3'],L:['w3'],C:['w1'],D:['w12','w7']};
  for(const [x,z,w,d,t] of COV){const y=P(x,z);if(!WALK(y))continue;const h=HT[t];box(x,y,z,w,h,d,null,{nomesh:true,mt:t==='C'||t==='D'?'metal':'crate'});const cb=boxes[boxes.length-1];
    const mm=MODEL[t]&&MODEL[t][(Math.abs(x*7+z*3)|0)%MODEL[t].length];
    if(mm){const rot=w<d;kProp(3,mm,x,y,z,{w:(rot?d:w),h,d:(rot?w:d),hmax:h*1.5,fit:'fit',ry:rot?Math.PI/2:0,colBox:cb,mt:cb.mt})}
    else{box(x,y,z,w,h,d,t==='L'?hull:t==='C'?navy:dark,{nocol:true});box(x,y+h*.72,z,w+.04,h*.1,d+.04,t==='L'?yellow:cyan,{nocol:true})}}
  const decal=(draw,x,z,w,d,rot)=>{const y=P(x,z);if(!WALK(y))return;const c=document.createElement('canvas');c.width=Math.round(256*w/Math.max(w,d));c.height=Math.round(256*d/Math.max(w,d));draw(c.getContext('2d'),c.width,c.height);
    const tx=new T.CanvasTexture(c);tx.encoding=T.sRGBEncoding;tx.anisotropy=4;const m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
    m.rotation.set(-Math.PI/2,0,rot||0);m.position.set(x,y+.03,z);world.add(m)};
  // locais de plantio: borda de perigo e a letra pintada
  const plant=(L,col)=>(g,W_,H_)=>{g.fillStyle=col+'33';g.fillRect(0,0,W_,H_);const st=18;for(let i=-H_;i<W_+H_;i+=st*2){g.fillStyle='rgba(20,20,20,.85)';g.beginPath();g.moveTo(i,0);g.lineTo(i+st,0);g.lineTo(i+st-H_,H_);g.lineTo(i-H_,H_);g.fill()}
    g.fillStyle=col;g.globalCompositeOperation='destination-over';g.fillRect(0,0,W_,H_);g.globalCompositeOperation='source-over';g.fillStyle='rgba(18,22,30,.82)';g.fillRect(16,16,W_-32,H_-32);
    g.strokeStyle=col;g.lineWidth=4;g.strokeRect(26,26,W_-52,H_-52);g.font='bold 150px "Chakra Petch",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle=col;g.fillText(L,W_/2,H_/2+8)};
  decal(plant('A','#ffc23a'),-36.1,-4.9,6.4,6.4);decal(plant('B','#39e6ff'),36.7,-1.2,6,5.2);
  // setas no chão apontando para os locais (como nos mapas competitivos)
  const arrow=(L,col)=>(g,W_,H_)=>{g.fillStyle='rgba(18,22,30,.55)';g.beginPath();g.roundRect?g.roundRect(4,4,W_-8,H_-8,22):g.rect(4,4,W_-8,H_-8);g.fill();
    g.fillStyle=col;for(let k=0;k<2;k++){const y0=40+k*48;g.beginPath();g.moveTo(W_/2,y0);g.lineTo(W_/2+48,y0+40);g.lineTo(W_/2+30,y0+40);g.lineTo(W_/2,y0+16);g.lineTo(W_/2-30,y0+40);g.lineTo(W_/2-48,y0+40);g.closePath();g.fill()}
    g.font='bold 70px "Chakra Petch",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(L,W_/2,H_-46)};
  const W_=Math.PI/2,E_=-Math.PI/2,S_=Math.PI,N_=0;
  for(const [L,x,z,r] of [['A',-9,38,W_],['B',9,38,E_],['A',-16,4,N_],['B',17.3,6,N_],['A',-56,30,N_],['B',40,22,N_],['A',-7,-36,W_],['B',7,-36,E_],['A',-20,14,W_],['B',29,30,N_],['A',-33,-38,S_],['B',30,-30,S_]])
    decal(arrow(L,L==='A'?'#ffc23a':'#39e6ff'),x,z,2.2,3.2,r);
  // radar no meio, em cima do bloco central
  {const x=-.45,z=-4.8,y=P(x,z);const r=new T.Mesh(new T.TorusGeometry(3.2,.18,8,40),cyan);r.rotation.x=Math.PI/2;r.position.set(x,y+.3,z);world.add(r);
   const c=new T.Mesh(new T.CylinderGeometry(.7,.7,6,16,1,true),new T.MeshBasicMaterial({color:0x39e6ff,transparent:true,opacity:.35,side:T.DoubleSide,depthWrite:false}));c.position.set(x,y+3,z);world.add(c)}
  // os 12 cenários sem acesso (em cima dos blocos), como na imagem do cenário externo
  const site=(x,z,f)=>{const y=P(x,z);if(WALK(y))return;f(GND)};
  site(-52.6,-41.7,y=>kProp(5,'w1',-52.6,y,-41.7,{h:15}));                                   // 01 estufa de árvores
  site(-20,-25.6,y=>kProp(5,'w2',-20,y,-25.6,{h:8}));                                     // 02 água
  site(14.5,-26.2,y=>{kProp(5,'w0',14.5,y,-26.2,{h:17,ry:-.6});const l=new T.PointLight(0x39e6ff,.7,20);l.position.set(14.5,y+5,-26.2);world.add(l)}); // 03 radar
  site(53.2,-43.5,y=>kProp(5,'w3',53.2,y,-43.5,{h:12,ry:-.4}));                              // 04 alojamentos
  site(-57.5,-15.5,y=>kProp(5,'w5',-60,y,-15.5,{h:10,ry:Math.PI/2}));                      // 05 hangar
  site(54.4,-22.6,y=>kProp(5,'w4',55,y,-22.6,{h:14}));                                     // 06 torres
  site(-47.2,16,y=>kProp(7,'w0',-47.2,y,16,{h:5,ry:Math.PI/2}));                            // 07 rover
  site(16.9,13.7,y=>{kProp(2,'w5',16.9,y,13.7,{h:3.4});const g=new T.Mesh(new T.CylinderGeometry(2.6,2.6,4.6,24,1,true),glassM);g.position.set(16.9,y+2.3,13.7);world.add(g);
    const tp=new T.Mesh(new T.CylinderGeometry(2.8,2.8,.4,24),navy);tp.position.set(16.9,y+4.7,13.7);world.add(tp);box(16.9,y,13.7,5.8,.4,5.8,navy,{nocol:true})}); // 08 contenção
  site(-53.2,44.6,y=>{for(const [dx,dz] of [[-2.6,-2.6],[2.6,-2.6],[-2.6,2.6],[2.6,2.6]])kProp(3,'w8',-53.2+dx,y,44.6+dz,{h:2.4,ry:.5})}); // 09 parque solar
  site(-21.8,29.2,y=>{kProp(4,'w3',-23,y,28.5,{h:4.5});kProp(4,'w0',-19.5,y,30.5,{h:2.4});kProp(2,'w5',-20.5,y,27,{h:2.2});kProp(3,'w11',-18.5,y,28.4,{h:1.8});
    const ic=new T.Mesh(new T.OctahedronGeometry(1.2,0),new T.MeshBasicMaterial({color:0xbff3ff}));ic.scale.y=1.8;ic.position.set(-22.2,y+2.2,30.6);world.add(ic)}); // 10 mina de gelo
  site(8.5,31,y=>{for(const [dx,dz] of [[-2.4,0],[0,0],[2.4,0]])kProp(3,'w6',8.5+dx,y,31+dz,{h:3,ry:dx*.2});kProp(3,'w9',8.5,y,33.6,{h:1.2});kProp(3,'w9',10,y,33.3,{h:1.2})}); // 11 oxigênio
  site(49,45.8,y=>{kProp(6,'w5',50,y+.02,47,{w:18,fit:'flat'});kProp(2,'w1',50,y+.3,47,{h:13,ry:-.5})});        // 12 pouso
  // reator no meio do bomb B (cobertura de verdade)
  {const x=36.7,z=-3.4,y=P(x,z);box(x,y,z,2.6,2.8,2.6,null,{nomesh:true,mt:'metal'});kProp(1,KEPLER_BIG.reator,x,y,z,{h:3.4,colBox:boxes[boxes.length-1]})}
  // construções em cima dos blocos (aparecem por cima das paredes)
  for(const [fi,n,x,z,h,ry] of KEPLER_DECOR){const y=GND;if(WALK(P(x,z)))continue;kProp(fi,fi===1?KEPLER_BIG[n]:n,x,y,z,{h,ry})}
  // em cima dos blocos: painéis solares, antenas, parabólicas e pedras da lua (posições fixas, sem sorteio)
  {let k=0;for(let gx=-56;gx<=56;gx+=7)for(let gz=-58;gz<=58;gz+=7){const x=gx+3*Math.sin(gz*1.7+gx),z=gz+3*Math.cos(gx*1.3-gz);if(KEPLER_SITES.some(([a,b])=>Math.hypot(a-x,b-z)<9))continue;if(WALK(P(x,z))||WALK(P(x+2,z))||WALK(P(x-2,z))||WALK(P(x,z+2))||WALK(P(x,z-2)))continue;
    const r=(Math.sin(x*12.9898+z*78.233)*43758.5453)%1,a=Math.abs(r);k++;
    if(a<.42)kProp(4,['w0','w1','w2','w3','w5','w2_mag'][k%6],x,GND,z,{h:[2.2,1.6,1.8,3.2,.7,.8][k%6],ry:a*20});
    else if(a<.6)kProp(3,'w8',x,GND,z,{h:1.8,ry:a*10});else if(a<.7)kProp(3,'w5',x,GND,z,{h:3.5});else if(a<.78)kProp(3,'w13',x,GND,z,{h:2.2,ry:a*30})}}
  // postes de luz nos corredores
  for(const [x,z,ry] of [[-6,-30,0],[6,-30,0],[-56,6,0],[-56,34,0],[44,22,0],[20,40,0],[-20,40,0],[-12,30,0],[16,-14,0],[-20,-20,0]]){const y=P(x,z);if(!WALK(y))continue;kProp(3,'w10',x,y,z,{h:3.6,ry,col:.35})}
  // tetos: de parede a parede em quase todo o mapa (o meio fica aberto). Laje da Tripo, com faixas de luz; vidro em cima dos plantios
  {const open=(x,z)=>Math.hypot(x-(-.45),z-(-4.8))<9.5,glassAt=(x,z)=>Math.hypot(x+36.1,z+4.9)<4.6||Math.hypot(x-36.7,z+1.6)<4.6,tiles=[],gl=[];
   for(let x=-59.25;x<60;x+=1.5)for(let z=-51.75;z<52;z+=1.5){const y=P(x,z);if(!WALK(y)||open(x,z))continue;(glassAt(x,z)?gl:tiles).push([x,y+WT,z])}
   CEIL=(x,z)=>{const y=P(x,z);return WALK(y)&&!open(x,z)?y+WT:null};
   const m4=new T.Matrix4(),q=new T.Quaternion(),ps=new T.Vector3(),sc=new T.Vector3(),w0=world;
   const strips=new T.InstancedMesh(boxGeo(1,1,1),Basic(0xbff3ff),tiles.length);let ns=0;
   tiles.forEach(([x,y,z],i)=>{if((Math.round(x/1.5)+Math.round(z/1.5))%3===0){ps.set(x,y-.17,z);sc.set(1.1,.05,.18);m4.compose(ps,q,sc);strips.setMatrixAt(ns++,m4)}});strips.count=ns;strips.instanceMatrix.needsUpdate=true;world.add(strips);
   // teto inteiriço em células de 0,5 m: encosta certinho nas paredes, sem buracos; degraus de altura ganham uma faixa vertical
   const cc=document.createElement('canvas');cc.width=cc.height=256;const g=cc.getContext('2d');g.fillStyle='#aeb6c1';g.fillRect(0,0,256,256);
   for(let k=0;k<900;k++){g.fillStyle='rgba('+(Math.random()<.5?'255,255,255':'0,0,0')+','+(Math.random()*.05)+')';g.fillRect(Math.random()*256,Math.random()*256,3,3)}
   g.fillStyle='#6f7884';g.fillRect(0,0,256,5);g.fillRect(0,0,5,256);g.fillRect(0,126,256,3);g.fillStyle='#c9d0d9';g.fillRect(5,5,251,2);g.fillRect(5,5,2,251);
   g.fillStyle='#59616b';for(const [x,y] of [[14,14],[242,14],[14,116],[242,116],[14,140],[242,140],[14,242],[242,242]]){g.beginPath();g.arc(x,y,3,0,7);g.fill()}
   g.fillStyle='#4b525b';for(let k=0;k<6;k++)g.fillRect(160,150+k*14,70,6);
   const ct=new T.CanvasTexture(cc);ct.wrapS=ct.wrapT=T.RepeatWrapping;ct.anisotropy=4;
   const ceilMesh=(pred,mat)=>{const pos=[],uv=[],C=.5,X0=-60,Z0=-51.5,NX=240,NZ=206,hAt=(i,k)=>{const x=X0+C*(i+.5),z=Z0+C*(k+.5),y=P(x,z);return WALK(y)&&!open(x,z)&&pred(x,z)?Math.round((y+WT)*20)/20:null};
     const quad=(a,b,c,d)=>{for(const v of [a,b,c,a,c,d]){pos.push(v[0],v[1],v[2]);uv.push(v[0]/3+(v[1]-v[2])*0,(v[2]+v[1]*0)/3)}};
     const H=[];for(let k=0;k<NZ;k++){H[k]=[];for(let i=0;i<NX;i++)H[k][i]=hAt(i,k)}
     for(let k=0;k<NZ;k++){let i=0;while(i<NX){const h=H[k][i];if(h==null){i++;continue}let e=i+1;while(e<NX&&H[k][e]===h)e++;const x1=X0+C*i,x2=X0+C*e,z1=Z0+C*k,z2=z1+C;quad([x1,h,z1],[x2,h,z1],[x2,h,z2],[x1,h,z2]);i=e}}
     // faixas verticais onde a altura do teto muda entre células vizinhas
     for(let k=0;k<NZ;k++)for(let i=0;i<NX;i++){const h=H[k][i];if(h==null)continue;const x=X0+C*i,z=Z0+C*k;
       if(i+1<NX&&H[k][i+1]!=null&&H[k][i+1]!==h){const a=Math.min(h,H[k][i+1]),b=Math.max(h,H[k][i+1]);quad([x+C,a,z],[x+C,b,z],[x+C,b,z+C],[x+C,a,z+C])}
       if(k+1<NZ&&H[k+1][i]!=null&&H[k+1][i]!==h){const a=Math.min(h,H[k+1][i]),b=Math.max(h,H[k+1][i]);quad([x,a,z+C],[x,b,z+C],[x+C,b,z+C],[x+C,a,z+C])}}
     const ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(pos,3));ge.setAttribute('uv',new T.Float32BufferAttribute(uv,2));ge.computeVertexNormals();const me_=new T.Mesh(ge,mat);me_.receiveShadow=false;world.add(me_);return me_};
   ceilMesh((x,z)=>!glassAt(x,z),new T.MeshStandardMaterial({map:ct,color:0xffffff,roughness:.7,metalness:.25,side:T.DoubleSide}));
   ceilMesh(glassAt,new T.MeshStandardMaterial({color:0xbfeaff,transparent:true,opacity:.22,roughness:.05,metalness:.3,depthWrite:false,side:T.DoubleSide}));
   // borda iluminada em volta da abertura do meio (radar)
   {const rg=new T.Mesh(new T.TorusGeometry(9.5,.12,6,64),Basic(0x7fe8ff));rg.rotation.x=Math.PI/2;rg.position.set(-.45,P(-.45,-4.8+11)+WT-.05,-4.8);world.add(rg)}}
  // paredes de preparação (estilo Valorant): seguram cada time na base até a preparação acabar
  {const mkBar=(ax,az,bx,bz,col)=>{const h=Math.abs(az-bz)<.01,L=h?bx-ax:bz-az;if(L<.4)return;const mx=(ax+bx)/2,mz=(az+bz)/2,y=Math.min(P(h?ax+.3:mx,h?mz:az+.3),P(h?bx-.3:mx,h?mz:bz-.3))-.05;
     const c=document.createElement('canvas');c.width=128;c.height=128;const g=c.getContext('2d');g.fillStyle='rgba(255,255,255,.35)';g.fillRect(0,0,128,128);g.strokeStyle='rgba(255,255,255,1)';g.lineWidth=3;
     for(let yy=0;yy<160;yy+=22)for(let xx=0;xx<160;xx+=26){const ox=xx+((yy/22)%2)*13;g.beginPath();for(let k=0;k<6;k++){const a=k/6*Math.PI*2;g.lineTo(ox+Math.cos(a)*11,yy+Math.sin(a)*11)}g.closePath();g.stroke()}
     const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(L/1.5,3);
     const m=new T.Mesh(new T.PlaneGeometry(L,WT),new T.MeshBasicMaterial({color:col,map:t,transparent:true,opacity:.7,side:T.DoubleSide,depthWrite:false}));
     m.position.set(mx,y+WT/2,mz);if(!h)m.rotation.y=Math.PI/2;world.add(m);for(const yy of [.04,WT-.04]){const e=new T.Mesh(boxGeo(L,.08,.08),Basic(col));e.position.y=yy-WT/2;e.rotation.y=0;m.add(e)}const b={minX:h?ax:mx-.15,maxX:h?bx:mx+.15,minY:y-1,maxY:y+WT,minZ:h?mz-.15:az,maxZ:h?mz+.15:bz,mt:'glass'};BARS.push({b,m,col})};
   const line=(x1,z1,x2,z2,col)=>{const h=Math.abs(z1-z2)<.01;let run=null;const end=v=>{if(run!=null){h?mkBar(run,z1,v,z1,col):mkBar(x1,run,x1,v,col);run=null}};
     for(let v=(h?x1:z1);v<=(h?x2:z2)+.01;v+=.25){const x=h?v:x1,z=h?z1:v,ok=WALK(P(h?x:x-.4,h?z-.4:z))&&WALK(P(h?x:x+.4,h?z+.4:z))&&WALK(P(x,z));if(ok&&run==null)run=v;if(!ok)end(v)}end((h?x2:z2))};
   // posições marcadas pelo dono do mapa na planta: azul segura a defesa, vermelha segura o ataque
   for(const [x1,z1,x2,z2] of [[-9.5,24.3,6.5,24.3],[-43,34.5,-28,34.5],[16,35.7,37,35.7]])line(x1,z1,x2,z2,0xff4a3a);
   for(const [x1,z1,x2,z2] of [[-15.5,-19,-2,-19],[11.3,-14.5,11.3,-1],[-61,14.1,-47,14.1],[-42,10.4,-28,10.4],[28,10.1,38.5,10.1],[49,8.2,61,8.2]])line(x1,z1,x2,z2,0x3aa8ff)}
  // nomes das áreas pintados no chão (como na planta)
  const label=(t,x,z,sz,rot)=>{const y=P(x,z);if(!WALK(y))return;if(t!=='DEFESA'&&t!=='ATAQUE'&&t!=='HANGAR'&&t!=='REATOR')MAPLABELS.push({t,x,z});const c=document.createElement('canvas');c.width=512;c.height=128;const g2=c.getContext('2d');
    g2.font='bold 84px "Chakra Petch",sans-serif';{const w=g2.measureText(t).width;if(w>470)g2.font='bold '+Math.floor(84*470/w)+'px "Chakra Petch",sans-serif'}g2.textAlign='center';g2.textBaseline='middle';g2.lineWidth=10;g2.strokeStyle='rgba(20,30,48,.55)';g2.strokeText(t,256,66);g2.fillStyle='rgba(235,242,250,.85)';g2.fillText(t,256,66);
    const tx=new T.CanvasTexture(c);tx.encoding=T.sRGBEncoding;const m=new T.Mesh(new T.PlaneGeometry(sz,sz/4),new T.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false}));
    m.rotation.set(-Math.PI/2,0,rot||0);m.position.set(x,y+.04,z);world.add(m)};
  for(const [t,x,z,sz,r] of [['CONTROLE',-30,-40.5,7],['LABORATÓRIO',30.5,-41,8],['NORTE',.2,-33.7,5],['MIRANTE',-33.4,-24,6],['CURTA A',-16.5,-5.8,5,Math.PI/2],['CURTA B',17.5,-1.8,5,-Math.PI/2],
    ['DOCA',55.8,9.2,4,-Math.PI/2],['FOSSO',29.7,17.2,5],['OFICINA',-22.3,16.5,6],['SUL',-1.3,29.8,4,Math.PI/2],['CARGA',36.2,25.5,5],['LONG A',-56.2,15.6,6,Math.PI/2],
    ['HANGAR',-36.5,-11,7],['REATOR',37,-10,7],['DEFESA',0,-49.5,6],['ATAQUE',0,50,6]])label(t,x,z,sz,r);
  // salas decoradas (perto das paredes, sem fechar caminho)
  const deco=(fi,n,x,z,h,ry,col)=>{const y=P(x,z);if(!WALK(y))return;kProp(fi,n,x,y,z,{h,ry,col:.8})};
  for(const d of [
    [11,'w7',-29.5,-48.3,2.5,0],[11,'w1',-25.4,-48.3,2.6,0],[11,'w1',-23.6,-48.3,2.6,0],[11,'w5',-29.5,-46.3,1.3,Math.PI],[11,'w4',-38.5,-47.4,2.2,0],[11,'w11',-26,-39.5,.7,1], // controle
    [11,'w0',36.6,-47.7,2.6,0],[11,'w0',34,-47.7,2.6,0],[11,'w2',27.4,-48.2,1.7,0],[11,'w3',24,-47.8,2.4,0],[11,'w1',38.9,-44,2.5,-Math.PI/2],[2,'w6',38.6,-40.6,1.3,-1.2], // laboratório
    [11,'w6',-26.8,21.9,1.9,Math.PI],[11,'w8',-14.6,21.4,2.8,Math.PI],[11,'w9',-28.4,13.9,1.7,0],[11,'w10',-17.8,13.7,1.5,0],                                // oficina
    [13,'w9',58.2,18.5,1.1,0],[3,'w9',57.3,19.6,1.1,0],[3,'w2',57.8,-1.5,2,0],                                                                                  // doca
    [3,'w3',45,37.5,1.1,.2],[13,'w9',22.6,37,1.1,0],[3,'w8',47,26.5,1.6,0],                                                                                     // carga
    [13,'w11',-12.5,-37.5,1.3,0],[13,'w11',12.5,-37.5,1.3,0],[13,'w11',-20,36,1.3,0],[13,'w11',20,40.5,1.3,0],[13,'w9',4.6,-21,1.1,0],[13,'w9',-25.5,-15,1.1,0],    // plantas e lixeiras
    [13,'w2',-11.2,36.4,2.2,Math.PI/2],[13,'w2',11.2,36.4,2.2,-Math.PI/2],[13,'w2',-18.6,7.5,2.2,0],[13,'w2',19.6,8.5,2.2,0],                                   // placas com setas
    [13,'w8',-6.4,48.6,2.6,Math.PI],[13,'w8',6.4,-48.6,2.6,0],[13,'w8',-41.5,-11,2.6,Math.PI/2],[13,'w8',44.5,-10.5,2.6,-Math.PI/2],                            // câmeras
    [11,'w11',-2.2,18,.7,2]                                                                                                                                      // robô de limpeza
  ])deco(...d);
  // casinhas para atravessar por dentro (Long A e Carga)
  const panelM=(()=>{const c=document.createElement('canvas');c.width=256;c.height=256;const x=c.getContext('2d');x.fillStyle='#dfe4ea';x.fillRect(0,0,256,256);
    x.fillStyle='#1d2b47';x.fillRect(0,0,256,40);x.fillRect(0,232,256,24);x.fillStyle='#39e6ff';x.fillRect(0,40,256,4);x.fillRect(0,228,256,4);
    x.strokeStyle='rgba(40,50,70,.55)';x.lineWidth=3;for(const xx of [0,128,256])x.strokeRect(xx-128+4,48,120,176);x.strokeStyle='rgba(255,255,255,.7)';x.lineWidth=2;x.strokeRect(14,58,100,156);x.strokeRect(142,58,100,156);
    for(const [a,b] of [[20,64],[108,64],[20,206],[108,206],[148,64],[236,64],[148,206],[236,206]]){x.fillStyle='#f2c230';x.fillRect(a-3,b-3,6,6)}
    const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.wrapS=T.RepeatWrapping;t.repeat.set(2,1);return new T.MeshStandardMaterial({map:t,roughness:.5,metalness:.2})})();
  const hut=(x,z,w,d,alongZ)=>{const hull=panelM;const y=P(x,z),H=3.2;if(alongZ){wallZ(z-d/2,z+d/2,x-w/2,y,H,.3,hull,[]);wallZ(z-d/2,z+d/2,x+w/2,y,H,.3,hull,[]);wallX(x-w/2,x+w/2,z-d/2,y,H,.3,hull,[[x-1.4,x+1.4]]);wallX(x-w/2,x+w/2,z+d/2,y,H,.3,hull,[[x-1.4,x+1.4]])}
    else{wallX(x-w/2,x+w/2,z-d/2,y,H,.3,hull,[]);wallX(x-w/2,x+w/2,z+d/2,y,H,.3,hull,[]);wallZ(z-d/2,z+d/2,x-w/2,y,H,.3,hull,[[z-1.4,z+1.4]]);wallZ(z-d/2,z+d/2,x+w/2,y,H,.3,hull,[[z-1.4,z+1.4]])}
    box(x,y+H,z,w+.4,.3,d+.4,navy);for(let k=-1;k<=1;k+=2){const l=new T.Mesh(boxGeo(alongZ?.3:w*.7,.1,alongZ?d*.7:.3),cyan);l.position.set(x+(alongZ?k*w*.25:0),y+H-.12,z+(alongZ?0:k*d*.25));world.add(l)}};
  for(const [x,z,w,d,az] of KEPLER_HUTS)if(WALK(P(x,z)))hut(x,z,w,d,az);
  // luzes de teto (postes) e marcações
  for(const [x,z] of [[-36,-5],[37,-3],[0,-44],[0,44],[-56,20],[40,30],[-8,-20],[8,-28]]){const y=P(x,z);if(!WALK(y))continue;const l=new T.PointLight(0xbfe9ff,.5,22);l.position.set(x,y+5.5,z);world.add(l)}
  // nascimentos e objetivos (ataque no sul, defesa no norte, como na planta)
  const SA=[[-8.1,44],[-4.1,47.1],[-.1,44],[4.1,47.1],[8.1,44],[-6,49],[6,46]],SD=[[-8.1,-44.3],[-4.1,-47.2],[-.1,-44.3],[4.1,-47.2],[8.1,-44.3],[-6,-41.5],[6,-41.5]];
  TSPAWNS=[SA.map(([x,z])=>({x,y:P(x,z),z})),SD.map(([x,z])=>({x,y:P(x,z),z}))];
  SPAWNS=TSPAWNS[0].concat(TSPAWNS[1],[[-56,18],[-36,-5],[37,-3],[-20,14],[0,-22],[30,-40],[-30,-44],[52,14],[32,30],[-2,24],[-48,36],[12,-8]].map(([x,z])=>({x,y:P(x,z),z})).filter(p=>WALK(p.y)));
  if(!G.inf)for(const [x,z] of [[-20,14],[0,-22],[52,14],[-56,18],[30,-40]])addPick(x,P(x,z),z,20);
  MAPOBJ.kepler={flags:[{x:0,y:P(0,42),z:42},{x:0,y:P(0,-42),z:-42}],dom:[{x:-36.1,y:P(-36.1,-4.9),z:-4.9,n:'A'},{x:0,y:P(0,24),z:24,n:'B'},{x:36.7,y:P(36.7,-2),z:-2,n:'C'}],
    sites:[{n:'A',x:-36.1,y:P(-36.1,-4.9),z:-4.9,r:4.2},{n:'B',x:36.7,y:P(36.7,-2),z:-2,r:4.2}]};
  buildNav();
}
// nomes das peças dentro de kepler1.glb (construções) e onde enfeitar
const KEPLER_BIG={radar:'w0',cupula:'w1',reator:'w2',comando:'w3',hangar:'w4',modulo:'w5'};
// enfeites em cima dos blocos: [arquivo, peça, x, z, altura, giro]. Arquivo 2: w0 nave alienígena, w1 nave da estação, w2 carro, w3 tubo, w4 totem, w5 cristais, w6 ovo, w7 cápsula
const KEPLER_DECOR=[[2,'w0',0,95,26,Math.PI],[2,'w5',-24,80,10,0],[2,'w5',26,84,8,1],[2,'w6',-36,72,6,0],[2,'w4',36,74,9,0],[2,'w7',-12,78,4,0],
  [2,'w2',-26,-76,5,.4],[2,'w3',32,-74,6,Math.PI/2],[1,'cupula',-14,-82,12,0],[1,'modulo',18,-82,10,0],[1,'comando',0,-90,16,0]];
const KEPLER_SITES=[[-52.6,-41.7],[-20,-25.6],[14.5,-26.2],[53.2,-43.5],[-57.5,-15.5],[54.4,-22.6],[-47.2,16],[16.9,13.7],[-53.2,44.6],[-21.8,29.2],[8.5,31],[49,45.8]];
const KEPLER_HUTS=[[-56,20,7,8,true],[35,29.5,7,5,false]];

function buildMoon(){
  clearWorld();mapName='lua';BOUNDS={x:46,z:32};GRAV=.55;amb.intensity=.35;hemi.intensity=.8;
  scene.background=new T.Color(0x03040a);scene.fog=new T.Fog(0x03040a,90,260);
  const reg=M(0x8d8d92,{roughness:1}),reg2=M(0x6f7075,{roughness:1}),hull=M(0xe6e9ee,{roughness:.6,metalness:.3}),hullD=M(0xa9b0ba,{roughness:.6,metalness:.35}),
    dark=M(0x2b3038,{metalness:.5,roughness:.4}),gold=M(0xd9a441,{metalness:.7,roughness:.3}),glass=M(0x8fd3ff,{transparent:true,opacity:.3,roughness:.1}),
    blue=Basic(0x39e6ff),orange=M(0xff7a2a,{roughness:.6}),panel=M(0x1d3a6b,{metalness:.6,roughness:.25});
  box(0,-1,0,96,1,68,reg);
  const out=new T.Mesh(new T.PlaneGeometry(600,600),reg2);out.rotation.x=-Math.PI/2;out.position.y=-.06;world.add(out);
  // céu: estrelas e a Terra
  {const g=new T.BufferGeometry(),n=700,a=new Float32Array(n*3);for(let i=0;i<n;i++){const u=rnd(0,6.28),v=rnd(.05,1.5),r=280;a[i*3]=Math.cos(u)*Math.cos(v)*r;a[i*3+1]=Math.sin(v)*r;a[i*3+2]=Math.sin(u)*Math.cos(v)*r}
   g.setAttribute('position',new T.BufferAttribute(a,3));world.add(new T.Points(g,new T.PointsMaterial({color:0xffffff,size:1.3,sizeAttenuation:false,fog:false})))}
  {const e=new T.Mesh(new T.SphereGeometry(22,28,20),new T.MeshBasicMaterial({color:0x3a7bd5,fog:false}));e.position.set(-150,95,-190);world.add(e);
   const c=new T.Mesh(new T.SphereGeometry(22.3,28,20,0,2.2,.6,1.4),new T.MeshBasicMaterial({color:0x5fbf5a,fog:false}));c.position.copy(e.position);world.add(c)}
  // bordas: paredões de rocha
  // colisão da borda: invisível e alta (ninguém sai do mapa); o visual é uma mureta de rocha irregular e mais baixa, com pedras assentadas atrás
  box(0,0,-32.4,93,7,.8,null,{nomesh:true,mt:'wall'});box(0,0,32.4,93,7,.8,null,{nomesh:true,mt:'wall'});box(-46.4,0,0,.8,7,65,null,{nomesh:true,mt:'wall'});box(46.4,0,0,.8,7,65,null,{nomesh:true,mt:'wall'});
  {const seg=(a0,a1,f)=>{let a=a0;while(a<a1-.01){const L=Math.min(a1-a,rnd(3.5,6.5)),h=rnd(1.5,2.9);f(a+L/2,L+.05,h);a+=L}};
   for(const sd of [-1,1]){seg(-46.8,46.8,(c,L,h)=>box(c,0,sd*32.4,L,h,.8,h>2.2?reg2:reg,{nocol:true}));seg(-32.8,32.8,(c,L,h)=>box(sd*46.4,0,c,.8,h,L,h>2.2?reg2:reg,{nocol:true}))}}
  const rimRock=(x,z,r)=>{const g=new T.DodecahedronGeometry(r,0);g.computeBoundingBox();const m=new T.Mesh(g,reg2);m.rotation.y=rnd(0,6.28);m.position.set(x,-g.boundingBox.min.y-r*rnd(.25,.45),z);world.add(m)};
  for(let i=0;i<24;i++){const x=-45+i*3.9;for(const sd of [-1,1])rimRock(x,sd*34.5,Math.min(2.4,rnd(1.5,3)))}
  for(let i=0;i<16;i++){const z=-30+i*4;for(const sd of [-1,1])rimRock(sd*48.5,z,Math.min(2.4,rnd(1.5,3)))}
  // superfície lá fora: montes baixos ao longe e crateras no plano (poucas malhas, geometria repetida)
  {const hg=new T.ConeGeometry(1,1,7,1),hm=M(0x5f6066,{roughness:1,flatShading:true}),dg=new T.CircleGeometry(1,24),dm=M(0x58595e,{roughness:1}),tg=new T.TorusGeometry(1,.09,4,24);
   for(let i=0;i<22;i++){const a=i/22*Math.PI*2+rnd(-.1,.1),d=rnd(75,150),r=rnd(18,42),h=rnd(9,26),m=new T.Mesh(hg,hm);m.scale.set(r,h,r*rnd(.7,1));m.rotation.y=rnd(0,6.28);m.position.set(Math.cos(a)*d*1.3,h/2-.5,Math.sin(a)*d);world.add(m)}
   for(let i=0;i<10;i++){const a=i/10*Math.PI*2+rnd(-.2,.2),d=rnd(58,85),R=rnd(5,13),x=Math.cos(a)*d*1.25,z=Math.sin(a)*d;
     const c=new T.Mesh(dg,dm);c.rotation.x=-Math.PI/2;c.scale.set(R,R,1);c.position.set(x,-.04,z);world.add(c);
     const t=new T.Mesh(tg,reg2);t.rotation.x=-Math.PI/2;t.scale.set(R,R,R*.9);t.position.set(x,-.05,z);world.add(t)}}
  // crateras (bordas baixas) e pedras
  const crater=(cx,cz,R,gaps)=>{const d=new T.Mesh(new T.CircleGeometry(R,30),M(0x6a6b70,{roughness:1}));d.rotation.x=-Math.PI/2;d.position.set(cx,.02,cz);world.add(d);
    for(let i=0;i<16;i++){const a=i/16*Math.PI*2;if(gaps.some(g=>Math.abs(Math.atan2(Math.sin(a-g),Math.cos(a-g)))<.5))continue;box(cx+Math.cos(a)*R,0,cz+Math.sin(a)*R,1.9,1,1.9,reg2,{ry:Math.round(a/(Math.PI/2))*(Math.PI/2)})}};
  crater(-14,-20,6.5,[0,Math.PI,Math.PI/2]);crater(4,-24,4,[Math.PI/2,-Math.PI/2]);crater(-26,6,3.5,[0,Math.PI]);
  for(const [x,z,s] of [[-30,-24,1.4],[-22,-12,1.1],[-4,-14,1.3],[8,-14,1],[14,-26,1.2],[-34,22,1.3],[-6,26,1.4],[6,14,1.1],[12,26,1.2],[-20,0,1],[16,8,1.1],[16,-8,1.1],[30,-4,1],[30,4,1],[-36,-18,1.2],[40,-26,1.3],[40,26,1.3]])rock(x,z,s,reg2);
  // pouso do ataque (oeste)
  for(const [x,z] of [[-41.5,-3],[-36.5,-3],[-41.5,3],[-36.5,3]])box(x,0,z,.4,2.3,.4,gold);
  box(-39,2.3,0,4.6,2.2,4.6,gold);box(-39,4.5,0,3,1.4,3,hull,{nocol:true});cyl(-39,5.9,0,.6,.6,dark,10);
  for(const [x,z] of [[-43,-9],[-35,9],[-35,-9],[-43,9]])propBox(ENV+'Crate.gltf',x,0,z,1.4,1.3,1.4);
  // habitat da defesa (leste)
  wallX(34,44,-9,0,4,.4,hull,[[37,40]]);wallX(34,44,9,0,4,.4,hull,[[37,40]]);wallZ(-9,9,34,0,4,.4,hull,[[-1.6,1.6]]);
  slab(33.8,44.2,-9.2,9.2,4.4,.4,hullD,[{x1:36,x2:42,z1:-3,z2:3}]);   // laje com furo de 6x6 embaixo da cúpula: de dentro se vê a cúpula e o céu
  box(39,4,0,6,.4,6,null,{nomesh:true,mt:'glass'});   // tampa invisível no furo (ninguém cai pela cúpula; mesma colisão de antes)
  {const d=new T.Mesh(new T.SphereGeometry(4.5,20,10,0,Math.PI*2,0,Math.PI/2),M(0x8fd3ff,{transparent:true,opacity:.22,roughness:.1,side:T.DoubleSide,depthWrite:false}));d.position.set(39,4.4,0);world.add(d);
   const ring=new T.Mesh(new T.TorusGeometry(4.5,.12,6,32),hullD);ring.rotation.x=Math.PI/2;ring.position.set(39,4.45,0);world.add(ring)}
  box(41,0,-4,2,1.1,1,dark);box(41,0,4,2,1.1,1,dark);box(43.2,0,0,1,2.2,3,dark);
  // laboratório (local A, nordeste)
  wallX(18,32,-29,0,4,.4,hull,[]);wallX(18,32,-17,0,4,.4,hull,[[21,24],[28,31]]);wallZ(-29,-17,18,0,4,.4,hull,[[-25,-22]]);wallZ(-29,-17,32,0,4,.4,hull,[[-23,-20]]);
  slab(18,32,-29,-17,4.3,.3,hullD,[{x1:23,x2:27,z1:-25,z2:-21}]);box(25,4.3,-23,4,.05,4,glass,{nocol:true});
  for(const [x,z] of [[21,-27],[29,-27]])box(x,0,z,3,1,1.2,hullD);
  for(const x of [20,22.5])box(x,0,-19.2,.9,2.2,.8,dark);box(30,0,-19.2,.9,2.2,.8,dark);
  cylCol(25,0,-23,1.2,2.4,dark,14);{const r=new T.Mesh(new T.TorusGeometry(1.4,.12,8,24),blue);r.rotation.x=Math.PI/2;r.position.set(25,1.6,-23);world.add(r)}
  propBox(ENV+'Crate.gltf',20,0,-24,1.3,1.3,1.3);propBox(ENV+'Crate.gltf',30,0,-24,1.3,1.3,1.3);
  // plataforma de lançamento (local B, sudeste)
  box(25,0,21,14,.9,12,dark);
  for(const [o,h] of [[.45,.6],[1.35,.3]]){for(let x=18.5;x<32;x+=1.5)box(x,0,15-o,1.5,h,.9,dark);for(let z=15.5;z<27;z+=1.5){box(18-o,0,z,.9,h,1.5,dark);box(32+o,0,z,.9,h,1.5,dark)}}
  for(const [a,b] of [[.92,.38],[.38,.92],[.7,.7]])box(27,.9,22.5,2.6*a,9,2.6*b,null,{nomesh:true});for(const [y,w] of [[9.9,1.7],[10.9,1],[11.9,.4]])box(27,y,22.5,w,1,w,null,{nomesh:true});cyl(27,.9,22.5,1.3,9,hull,18);{const n=new T.Mesh(new T.ConeGeometry(1.3,3,18),orange);n.position.set(27,11.4,22.5);world.add(n)}
  for(let i=0;i<4;i++){const a=i*Math.PI/2;box(27+Math.cos(a)*1.6,.9,22.5+Math.sin(a)*1.6,.2,2.2,1.2,orange,{ry:a})}
  box(30.4,.9,22.5,1.2,10,1.2,dark);box(29.2,7,22.5,1.4,.2,.4,dark,{nocol:true});
  cylCol(20.5,.9,17.5,1,2.2,hullD,12);cylCol(21.5,.9,25,1,2.2,hullD,12);propBox(ENV+'Crate.gltf',24,.9,17,1.3,1.3,1.3);box(23,.9,25.5,2.4,1.1,1,dark);
  // corredor central (módulo)
  wallX(-8,14,-3.5,0,3.6,.3,hull,[[-2,0],[8,10]]);wallX(-8,14,3.5,0,3.6,.3,hull,[[2,4]]);wallZ(-3.5,3.5,-8,0,3.6,.3,hull,[[-1.5,1.5]]);wallZ(-3.5,3.5,14,0,3.6,.3,hull,[[-1.5,1.5]]);
  box(3,3.6,0,22.6,.3,7.6,hullD);box(3,3.9,0,22.2,.5,3,hull);
  for(const [x,z] of [[-4,-2.2],[5,2.2],[11,-2.2]])box(x,0,z,1.6,1.1,.9,dark);box(1,0,-2.6,.8,2.2,.6,hullD);
  for(let x=-6;x<14;x+=4)box(x,3.2,0,1.2,.08,.25,blue,{nocol:true});
  // garagem do jipe lunar (sul)
  wallX(-16,-4,12,0,3.6,.3,hull,[[-11,-8]]);wallX(-16,-4,24,0,3.6,.3,hull,[]);wallZ(12,24,-16,0,3.6,.3,hull,[[16,19]]);wallZ(12,24,-4,0,3.6,.3,hull,[[16,19]]);
  box(-10,3.6,18,12.6,.3,12.6,hullD);
  addVehicle('rover',-10,0,17.5,Math.PI/2);addVehicle('rover',30,0,-11,0);
  if(G.mode==='bomba')for(const [x,z,ry] of [[-10,17.5,Math.PI/2],[30,-11,0]]){box(x,0,z,2.1,1.25,3.8,null,{nomesh:true,ry,mt:'metal'});const c=Math.abs(Math.sin(ry))>.7;box(x+(c?.2:0),1.25,z+(c?0:.2),1.9,.6,1.6,null,{nomesh:true,ry,mt:'glass'})}
  propBox(ENV+'Crate.gltf',-14,0,14,1.3,1.3,1.3);propBox(ENV+'Crate.gltf',-6,0,22,1.3,1.3,1.3);
  // painéis solares (sul-oeste)
  for(let i=0;i<4;i++){const z=13+i*4.5;box(-27,0,z,7,1.1,.5,dark);const pn=new T.Mesh(boxGeo(7,.08,1.8),panel);pn.position.set(-27,1.6,z);pn.rotation.x=-.5;world.add(pn);for(let q=0;q<4;q++){const z0=-.79+q*.395,ya=1.6+z0*.546-.05;box(-27,ya,z+z0+.1975,7,.316,.395,null,{nomesh:true,mt:'metal'})}}
  // antena e cobertura no norte
  for(const [x,z] of [[-5,-28],[-3,-28],[-5,-26],[-3,-26]])box(x,0,z,.3,7,.3,hullD);{const d=new T.Mesh(new T.SphereGeometry(2.2,16,8,0,Math.PI*2,0,Math.PI/2.5),hull);d.position.set(-4,8.4,-27);d.rotation.x=-2.2;world.add(d)}
  box(-30,0,-14,4,1.2,1,dark);box(-12,0,-30,1,1.2,3,dark);box(10,0,-20,1,1.2,3,dark);box(34,0,-14,3,1.2,1,dark);box(34,0,14,3,1.2,1,dark);box(12,0,18,1,1.2,3,dark);
  for(const [x,z] of [[-20,-6],[-20,10],[0,10],[0,-10],[24,0],[-34,-28],[-34,28]])propBox(ENV+'Crate.gltf',x,0,z,1.3,1.3,1.3);
  // luzes azuis no chão das bases
  for(const s_ of [-1,1]){const pad=new T.Mesh(new T.PlaneGeometry(8,20),Basic(TEAMC[s_<0?0:1],{transparent:true,opacity:.15,depthWrite:false}));pad.rotation.x=-Math.PI/2;pad.position.set(s_*39,.03,0);world.add(pad)}
  TSPAWNS=[[[-43,-6],[-43,0],[-43,6],[-35,-6],[-35,6],[-39,-7],[-39,7]].map(([x,z])=>({x,y:0,z})),
           [[37,-5],[37,5],[41,-6],[41,6],[36,-1.5],[38,-13],[38,13]].map(([x,z])=>({x,y:0,z}))];
  SPAWNS=TSPAWNS[0].concat(TSPAWNS[1],[[-14,-20],[-26,-26],[0,-18],[-13,15.5],[-27,24],[3,0],[22,-12],[22,10],[8,-28],[8,28],[-30,0],[12,0]].map(([x,z])=>({x,y:0,z})));
  if(!G.inf)for(const [x,y,z] of [[-14,0,-20],[3,0,1.5],[-10,0,14],[25,0,-19],[24,.9,19],[38,0,-14]])addPick(x,y,z,20);
  buildNav();
}

/* ----- represa (mapa grande, feito para a bomba) ----- */
let WATER=[];
function buildDam(){
  clearWorld();mapName='represa';BOUNDS={x:46,z:32};amb.intensity=.3;hemi.intensity=1.05;WATER=[{x1:-4,x2:4,z1:-32,z2:32}];
  scene.background=new T.Color(0xa8d4ea);scene.fog=new T.Fog(0xa8d4ea,70,190);
  const grass=M(0x6f9a4e,{roughness:1}),conc=M(0xb4b1a8,{roughness:.9}),conc2=M(0x8f8c84,{roughness:.9}),dirt=M(0x8a7350,{roughness:1}),
    metal=M(0x5f6b74,{metalness:.5,roughness:.45}),rust=M(0x8a5a3a,{roughness:.9}),yel=M(0xf2b632,{roughness:.6}),brick=M(0xa65b42,{roughness:.9}),
    roof=M(0x4a5560,{roughness:.8}),water=M(0x3a8fb0,{roughness:.15,metalness:.1,transparent:true,opacity:.85}),glass=M(0x8fd3ff,{transparent:true,opacity:.35,roughness:.1});
  const Y=2;
  // margens (y=2) e leito do rio (y=0)
  box(-25,0,0,42,Y,64,grass);box(25,0,0,42,Y,64,grass);box(0,-1,0,8,1,64,dirt);
  for(const sd of [-1,1])box(sd*4.2,0,0,.4,Y+.02,64,conc,{nocol:true});
  {const w=new T.Mesh(new T.PlaneGeometry(8,64),water);w.rotation.x=-Math.PI/2;w.position.set(0,.55,0);world.add(w);WATERM=w}
  addVehicle('bote',0,.4,-26,0);addVehicle('bote',0,.4,26,Math.PI);
  const out=new T.Mesh(new T.PlaneGeometry(500,500),grass);out.rotation.x=-Math.PI/2;out.position.y=Y-.05;world.add(out);
  // a represa ao norte (muro alto) e o lago lá em cima
  box(0,0,-32.6,93,14,1.2,conc2);box(0,14,-32.6,93,.6,2,conc,{nocol:true});
  {const l=new T.Mesh(new T.PlaneGeometry(400,120),water);l.rotation.x=-Math.PI/2;l.position.set(0,13.5,-95);world.add(l)}
  {const f=new T.Mesh(new T.PlaneGeometry(7,13.5),M(0xdff4ff,{transparent:true,opacity:.8,roughness:.2}));f.position.set(0,7,-31.9);world.add(f)}
  // bordas sul, leste e oeste
  box(0,0,32.4,93,4,.8,conc2);box(-46.4,0,0,.8,6,65,conc2);box(46.4,0,0,.8,6,65,conc2);
  for(let i=0;i<10;i++)pine(-44+i*9.5,33.5,rnd(5,7));
  // escadas para descer no rio
  for(const [z,sd] of [[-9,-1],[-6,1],[9,1],[12,-1]])steps(sd*4,z,'x',-sd,0,Y,6,-.3,.55,2.2,conc);
  // pontes (por baixo dá para passar abaixado... não: dá para passar em pé, é alta)
  for(const z of [-20,16]){box(0,1.82,z,8.6,.2,3,metal);for(const sd of [-1,1])box(0,2.02,z+sd*1.45,8.6,1,.1,yel,{nocol:false})}
  // comporta no meio (passarela por cima)
  box(0,1.82,2,8.6,.2,2.4,conc);for(const sd of [-1,1]){box(sd*3.2,0,2,1,6,2.4,conc2);box(sd*3.2,1.82,2,1,.2,2.4,conc2,{nocol:true})}box(0,5.4,2,7.4,.6,2.4,conc2);
  // vila dos trabalhadores (oeste, ataque)
  const house=(x,z,w,d,doors)=>{const g=q=>doors.filter(a=>a[0]===q).map(a=>[a[1]-.85,a[1]+.85]);
    wallX(x-w/2,x+w/2,z-d/2,Y,3,.25,brick,g('s').map(([a,b])=>[x+a,x+b]));wallX(x-w/2,x+w/2,z+d/2,Y,3,.25,brick,g('n').map(([a,b])=>[x+a,x+b]));
    wallZ(z-d/2,z+d/2,x-w/2,Y,3,.25,brick,g('o').map(([a,b])=>[z+a,z+b]));wallZ(z-d/2,z+d/2,x+w/2,Y,3,.25,brick,g('l').map(([a,b])=>[z+a,z+b]));
    box(x,Y+3,z,w+.6,.25,d+.6,roof)};
  house(-30,-18,8,6,[['l',0],['s',-1.5]]);house(-30,18,8,6,[['l',0],['n',1.5]]);house(-18,-24,6,6,[['s',0],['l',1]]);house(-18,24,6,6,[['n',0],['l',-1]]);house(-20,0,6,8,[['o',0],['l',2],['l',-2]]);
  for(const [x,z,r] of [[-12,-12,0],[-12,12,0]]){box(x,Y,z,2.4,1.8,5,rust);box(x,Y+1.8,z+1.5,2.2,1,2,glass,{nocol:true})}
  for(const [x,z] of [[-36,-10],[-36,10],[-26,-6],[-26,8],[-10,-26],[-10,26],[-14,0]])propBox(ENV+'Crate.gltf',x,Y,z,1.3,1.3,1.3);
  for(const [x,z] of [[-40,-24],[-40,24],[-8,-4],[-8,6]])propBox(ENV+'ExplodingBarrel.gltf',x,Y,z,.8,1.05,.8);
  // galpão do meio-leste
  wallX(8,16,-6,Y,4,.3,metal,[[10.5,13.5]]);wallX(8,16,6,Y,4,.3,metal,[[10.5,13.5]]);wallZ(-6,6,8,Y,4,.3,metal,[[-1.5,1.5]]);wallZ(-6,6,16,Y,4,.3,metal,[[-1.5,1.5]]);
  box(12,Y+4,0,8.6,.3,12.6,roof);box(10,Y,-3,2.4,1.1,1.2,rust);box(14,Y,3,2.4,1.1,1.2,rust);propBox(ENV+'Crate.gltf',12,Y,0,1.3,1.3,1.3);
  // casa de turbinas (local A, nordeste)
  wallX(14,30,-29,Y,5,.4,conc,[]);wallX(14,30,-16,Y,5,.4,conc,[[17,20],[25,28]]);wallZ(-29,-16,14,Y,5,.4,conc,[[-24,-21]]);wallZ(-29,-16,30,Y,5,.4,conc,[[-22,-19]]);
  box(22,Y+5,-22.5,16.8,.4,13.8,roof);
  for(const x of [18,22,26]){cylCol(x,Y,-25.5,1.3,2.4,metal,16);cyl(x,Y+2.4,-25.5,.6,1,yel,12)}
  box(16,Y,-18,1,1.4,2,metal);box(28,Y,-18,1,1.4,2,metal);box(22,Y,-20,2.6,1.1,.8,rust);
  // subestação (local B, sudeste)
  wallX(16,32,28,Y,1.2,.2,metal,[]);wallZ(12,28,32,Y,1.2,.2,metal,[[18,21]]);wallX(16,32,12,Y,1.2,.2,metal,[[19,23],[27,30]]);wallZ(12,28,16,Y,1.2,.2,metal,[[17,21],[23,26]]);
  for(const [x,z] of [[20,16],[25,16],[20,24]]){box(x,Y,z,2.4,2.6,2,metal);for(const dx of [-.6,0,.6])cyl(x+dx,Y+2.6,z,.12,.7,M(0xd8d0c0),8)}
  for(const [x,z] of [[27,24],[30,24],[27,27],[30,27]])box(x,Y,z,.35,7,.35,metal);box(28.5,Y+7,25.5,3.6,.3,3.6,metal,{nocol:true});
  // torre de controle (2 andares) no canto da subestação
  wallX(33,38,20,Y,7,.3,conc,[[34,35.6]]);wallX(33,38,28,Y,7,.3,conc,[]);wallZ(20,28,38,Y,7,.3,conc,[]);wallZ(20,28,33,Y,3.4,.3,conc,[[22,24]]);
  wallZ(20,28,33,Y+3.5,3.5,.3,conc,[[22,26,2.4]]);
  slab(33,38,20,28,Y+3.5,.3,conc,[{x1:36,x2:38,z1:20.4,z2:27.3}]);steps(37,20.6,'z',1,Y,Y,11,.3,.6,1.8,metal);
  box(35.5,Y+7,24,5.6,.3,8.6,roof);
  // defesa (leste)
  for(const [x,z] of [[36,-10],[36,10],[42,-14],[42,14]])propBox(ENV+'SackTrench_Small.gltf',x,Y,z,2.4,1.1,1,{ry:Math.PI/2});
  for(const [x,z] of [[24,-8],[24,8],[32,0],[8,-18],[8,18],[30,-12],[30,12]])propBox(ENV+'Crate.gltf',x,Y,z,1.3,1.3,1.3);
  for(const [x,z] of [[42,-28],[44,22],[-44,-28],[-44,28],[20,30],[-24,30]])pine(x,z,rnd(5,7),1);
  for(const s_ of [-1,1]){const pad=new T.Mesh(new T.PlaneGeometry(8,20),Basic(TEAMC[s_<0?0:1],{transparent:true,opacity:.18,depthWrite:false}));pad.rotation.x=-Math.PI/2;pad.position.set(s_*40,Y+.03,0);world.add(pad)}
  TSPAWNS=[[[-42,-6],[-42,0],[-42,6],[-38,-8],[-38,8],[-40,-3],[-40,3]].map(([x,z])=>({x,y:Y,z})),
           [[40,-6],[40,0],[40,6],[43,-9],[43,9],[38,-3],[38,3]].map(([x,z])=>({x,y:Y,z}))];
  SPAWNS=TSPAWNS[0].concat(TSPAWNS[1],[[-30,-18],[-30,18],[-18,-24],[-18,24],[12,0],[22,-22],[22,20],[0,-12],[0,10],[-26,0],[28,-4],[10,-26]].map(([x,z])=>({x,y:x>-4&&x<4?0:Y,z})));
  if(!G.inf)for(const [x,y,z] of [[-20,Y,0],[12,Y,-2],[0,0,-14],[22,Y,-18],[23,Y,20],[35.5,Y+3.5,26]])addPick(x,y,z,20);
  buildNav();
}

/* ----- fazenda (mapa grande) ----- */
function buildFarm(){
  clearWorld();mapName='fazenda';BOUNDS={x:46,z:32};amb.intensity=.3;hemi.intensity=1.1;
  scene.background=new T.Color(0xa9dcf2);scene.fog=new T.Fog(0xa9dcf2,70,190);
  const grass=M(0x7fae4e,{roughness:1}),dirt=M(0x9a7a50,{roughness:1}),red=M(0xb5322a,{roughness:.85}),white=M(0xf0ece2,{roughness:.8}),wood=M(0x8a5a32,{roughness:.85}),
    hay=M(0xe0c060,{roughness:1}),metal=M(0xb8bcc0,{metalness:.5,roughness:.4}),corn=M(0x8fb03a,{roughness:1}),cornT=M(0xd9c24a,{roughness:1}),roofM=M(0x6a3a2a,{roughness:.9}),
    water=M(0x3a8fb0,{roughness:.15,transparent:true,opacity:.85});
  box(0,-1,0,96,1,68,grass);{const o=new T.Mesh(new T.PlaneGeometry(500,500),grass);o.rotation.x=-Math.PI/2;o.position.y=-.05;world.add(o)}
  {const r=new T.Mesh(new T.PlaneGeometry(92,4),dirt);r.rotation.x=-Math.PI/2;r.position.set(0,.02,0);world.add(r)}
  // cerca da borda
  for(const sd of [-1,1]){box(0,0,sd*32.3,93,1.4,.4,wood);box(sd*46.3,0,0,.4,1.4,65,wood);box(0,0,sd*32.6,93,4,.2,null,{nomesh:true});box(sd*46.6,0,0,.2,4,65,null,{nomesh:true})}
  for(let i=0;i<14;i++)pine(-44+i*6.8,35.5,rnd(6,8));for(let i=0;i<14;i++)pine(-44+i*6.8,-35.5,rnd(6,8));
  // celeiro vermelho (local A, nordeste) com mezanino
  wallX(16,32,-28,0,6,.4,red,[]);wallX(16,32,-14,0,6,.4,red,[[22,26,4.5]]);wallZ(-28,-14,16,0,6,.4,red,[[-24,-18,4.5]]);wallZ(-28,-14,32,0,6,.4,red,[[-22,-19.5]]);
  for(const [a,b] of [[16,16.4],[31.6,32]])box((a+b)/2,6,-21,.4,1.6,14,red,{nocol:true});
  slab(16,32,-28,-14,6.3,.3,roofM);{for(const sd of [-1,1]){const r=new T.Mesh(boxGeo(16.6,.25,8.2),roofM);r.position.set(24,7.6,-21+sd*3.6);r.rotation.x=sd*.42;world.add(r)}}
  slab(27,32,-27.6,-14.4,3.3,.3,wood);
  steps(22,-27,'x',1,0,0,10,.3,.5,1.6,wood);
  for(const [x,z,h] of [[19,-25,1.1],[19,-23.8,1.1],[19,-25,2.2],[21,-17,1.1],[22.2,-17,1.1],[29,-24,1.1],[29,-18,1.1],[24,-24,1.1]])box(x,h===2.2?1.1:0,z,1.2,1.1,1.2,hay);
  box(24,0,-21,3,1.2,1.4,wood);
  // silos e pátio dos grãos (local B, sudeste)
  for(const [x,z] of [[20,26],[27,27],[31,17]]){cylCol(x,0,z,2.2,9,metal,18);const c=new T.Mesh(new T.ConeGeometry(2.4,1.6,18),metal);c.position.set(x,9.8,z);world.add(c)}
  for(const [x,z] of [[18,16],[24,15]])box(x,0,z,3,1,1,wood);box(23,0,22,1.2,1.1,4,hay);box(28,0,21,2.2,1.6,1.6,M(0x3a5a8a));
  wallX(15,34,12,0,1.1,.25,wood,[[18,21],[26,29]]);wallZ(12,30,15,0,1.1,.25,wood,[[17,20],[23,26]]);
  // casa da fazenda (defesa, leste)
  wallX(36,44,-6,0,3.4,.3,white,[[38,40]]);wallX(36,44,6,0,3.4,.3,white,[[38,40]]);wallZ(-6,6,36,0,3.4,.3,white,[[-1.5,1.5]]);
  box(40,3.4,0,8.8,.3,12.8,roofM);{const r=new T.Mesh(new T.ConeGeometry(7.2,2.4,4),roofM);r.rotation.y=Math.PI/4;r.scale.set(.85,1,1.25);r.position.set(40,4.9,0);world.add(r)}
  box(42,0,-3,2,1,1,wood);box(42,0,3,1,1,2,wood);
  // milharal no meio (corredores entre as fileiras)
  for(let z=-10;z<=10;z+=2.2){for(let x=-12;x<10;x+=7.5){const len=rnd(4.5,6);box(x+len/2,0,z,len,2.2,.5,corn,{edges:false});const t=new T.Mesh(boxGeo(len,.25,.6),cornT);t.position.set(x+len/2,2.3,z);world.add(t)}}
  // açude com deque (noroeste)
  WATER=[{x1:-24,x2:-10,z1:-28,z2:-18}];{const w=new T.Mesh(new T.PlaneGeometry(14,10),water);w.rotation.x=-Math.PI/2;w.position.set(-17,.08,-23);world.add(w)}
  box(-17,0,-18,3,.3,4,wood);
  // moinho de vento
  cylCol(-32,0,-20,1.6,8,white,10);const blades=new T.Group();blades.position.set(-32,8,-18.2);world.add(blades);for(let i=0;i<4;i++){const b=new T.Mesh(boxGeo(.5,5,.08),wood);b.position.y=2.5;const h=new T.Group();h.rotation.z=i*Math.PI/2;h.add(b);blades.add(h)}
  (function spin(){if(blades.parent&&world.children.includes(blades)){blades.rotation.z+=.01;requestAnimationFrame(spin)}})();
  // galinheiro e fardos (sudoeste)
  wallX(-30,-22,14,0,2.4,.25,wood,[[-27,-25.5]]);wallX(-30,-22,20,0,2.4,.25,wood,[]);wallZ(14,20,-30,0,2.4,.25,wood,[]);wallZ(14,20,-22,0,2.4,.25,wood,[[16,18]]);box(-26,2.4,17,8.4,.2,6.4,roofM);
  for(const [x,z] of [[-14,16],[-12,22],[-8,26],[-18,26],[4,20],[6,-20],[-4,-22],[2,26],[10,-26]]){cylCol(x,0,z,1,1.4,hay,12)}
  // trator e caminhão
  box(-6,0,-26,3,2,2,M(0x3a8a3a));cyl(-7,0,-25,1,.5,M(0x222),12);
  addVehicle('jipe',-38,0,-14,Math.PI/2);
  // bases
  for(const [x,z] of [[-36,-4],[-36,4]])propBox(ENV+'SackTrench_Small.gltf',x,0,z,2.4,1.1,1,{ry:Math.PI/2});
  for(const [x,z] of [[-40,-10],[-40,10],[34,-12],[34,12],[12,0],[-20,0]])propBox(ENV+'Crate.gltf',x,0,z,1.3,1.3,1.3);
  for(const s_ of [-1,1]){const pad=new T.Mesh(new T.PlaneGeometry(8,20),Basic(TEAMC[s_<0?0:1],{transparent:true,opacity:.18,depthWrite:false}));pad.rotation.x=-Math.PI/2;pad.position.set(s_*40,.03,0);world.add(pad)}
  TSPAWNS=[[[-42,-6],[-42,0],[-42,6],[-38,-8],[-38,8],[-40,-3],[-40,3]].map(([x,z])=>({x,y:0,z})),[[38,-2],[38,2],[42,-8.5],[42,8.5],[34,-8],[34,8],[44,0]].map(([x,z])=>({x,y:0,z}))];
  SPAWNS=TSPAWNS[0].concat(TSPAWNS[1],[[-17,-14],[-26,24],[0,-15],[0,15],[24,-21],[24,19],[-10,0],[8,0],[-30,-28],[30,-8],[12,28],[-36,22]].map(([x,z])=>({x,y:0,z})));
  if(!G.inf)for(const [x,y,z] of [[-17,0,-14],[0,0,0],[24,0,-19],[22,0,18],[-26,0,10],[30,3.3,-21]])addPick(x,y,z,20);
  buildNav();
}

/* ----- metrô (mapa grande, dois níveis) ----- */
function buildMetro(){
  clearWorld();mapName='metro';BOUNDS={x:44,z:26};amb.intensity=.45;hemi.intensity=.7;
  scene.background=new T.Color(0x1c2228);scene.fog=new T.Fog(0x1c2228,40,110);
  const tile=M(0x9aa0a6,{roughness:.8}),tile2=M(0x6c737a,{roughness:.85}),wallM=M(0xd8d2c0,{roughness:.9}),yel=M(0xf2c230,{roughness:.6}),dark=M(0x2b3038,{metalness:.4,roughness:.5}),
    train=M(0xdfe4ea,{metalness:.4,roughness:.35}),stripe=M(0x2e86c1,{roughness:.5}),rail=M(0x7a7a7a,{metalness:.7,roughness:.3}),glass=M(0x8fd3ff,{transparent:true,opacity:.35,roughness:.1}),green=M(0x2e8b57,{roughness:.6});
  const P=1.2,C=5.4,X=44,Z=26;
  box(0,-1,0,X*2,1,Z*2,M(0x4a4038,{roughness:1}));
  // plataformas
  box(0,0,-9,X*2,P,10,tile);box(0,0,9,X*2,P,10,tile);for(const sd of [-1,1])box(0,P-.02,sd*4.3,X*2,.03,.4,yel,{nocol:true});
  for(const z of [-2.2,-.8,.8,2.2])box(0,0,z,X*2,.12,.12,rail,{nocol:true});
  // degraus do trilho para a plataforma
  for(const x of [-36,-6,26])for(const sd of [-1,1])steps(x,sd*4,'z',-sd,0,P,3,-.3,.45,2.4,tile2);
  // mezanino (nível de cima) nas laterais, com chão sólido por baixo
  box(0,0,-20,X*2,C,12,tile2);box(0,0,20,X*2,C,12,tile2);
  // escadas da plataforma para o mezanino
  for(const [x,sd] of [[-26,-1],[14,-1],[-16,1],[24,1]]){steps(x,sd*7,'z',sd,P,P,14,.3,.5,2.6,tile2);box(x-1.4,P,sd*10,.15,4.4,7,yel);box(x+1.4,P,sd*10,.15,4.4,7,yel)}
  // passarela sobre os trilhos
  box(0,C-.3,0,8,.3,28,tile);for(const sd of [-1,1])box(sd*4,C,0,.15,1.1,28,glass);
  // trens parados
  const car=(x0,len)=>{const z1=-1.6,z2=1.6,doors=[[x0+2,x0+3.6],[x0+len/2-.8,x0+len/2+.8],[x0+len-3.6,x0+len-2]];
    wallX(x0,x0+len,z1,0,3.2,.15,train,doors.map(d=>[d[0],d[1],2.4]));wallX(x0,x0+len,z2,0,3.2,.15,train,doors.map(d=>[d[0],d[1],2.4]));wallZ(z1,z2,x0,0,3.2,.15,train,[]);wallZ(z1,z2,x0+len,0,3.2,.15,train,[]);
    box(x0+len/2,3.2,0,len,.25,3.4,train);for(const sd of [-1,1])box(x0+len/2,1.7,sd*1.66,len,.35,.04,stripe,{nocol:true});
    for(let i=0;i<3;i++)box(x0+3+i*(len-6)/2,0,0,1.6,.5,.9,dark)};
  car(-22,14);car(8,14);
  // colunas
  for(let x=-40;x<=40;x+=10)for(const sd of [-1,1])cylCol(x,P,sd*12.6,.55,C-P,wallM,12);
  for(const [x,sd] of [[-36,-1],[-12,-1],[2,-1],[30,-1],[-34,1],[-4,1],[10,1],[36,1]]){box(x,P,sd*8.6,2.4,.5,.6,green);box(x,P+.5,sd*8.6,2.4,.12,.6,dark,{nocol:true})}
  // mezanino norte: bancos e quiosques; sul: bilheteria (local B)
  for(const x of [-34,-18,4,20,34])box(x,C,-21,2.6,1.2,1.4,dark);
  for(const x of [-28,-10,28])box(x,C,-24,1,2.2,3,green);
  box(30,C,22,6,2.4,2,wallM);box(30,C+2.4,22,6.4,.2,2.4,yel,{nocol:true});for(const x of [22,24,26])box(x,C,17,.3,1.1,1.6,rail);
  for(const x of [-30,-22,-6,6,16])box(x,C,20,1.2,1.1,3,dark);
  // paredes, teto e luzes
  for(const sd of [-1,1]){box(0,0,sd*26.3,X*2+1,12,.6,wallM);box(sd*44.3,0,0,.6,12,Z*2,wallM)}
  box(0,11.5,0,X*2,.4,Z*2,M(0x3a4048,{roughness:1}));
  for(let x=-40;x<=40;x+=8){box(x,10.9,-9,4,.1,.4,Basic(0xfff3c4),{nocol:true});box(x,10.9,9,4,.1,.4,Basic(0xfff3c4),{nocol:true});box(x,10.9,-20,3,.1,.3,Basic(0xfff3c4),{nocol:true});box(x,10.9,20,3,.1,.3,Basic(0xfff3c4),{nocol:true})}
  for(const sd of [-1,1]){const sg=new T.Mesh(boxGeo(6,1,.1),Basic(0x1e5aa8));sg.position.set(sd*30,8.5,-26);world.add(sg)}
  for(const s_ of [-1,1]){const pad=new T.Mesh(new T.PlaneGeometry(8,10),Basic(TEAMC[s_<0?0:1],{transparent:true,opacity:.2,depthWrite:false}));pad.rotation.x=-Math.PI/2;pad.position.set(s_*39,C+.03,-20);world.add(pad);const p2=pad.clone();p2.position.z=20;world.add(p2)}
  TSPAWNS=[[[-41,C,-20],[-41,C,20],[-38,C,-22],[-38,C,22],[-41,P,-9],[-41,P,9],[-38,C,-18]].map(([x,y,z])=>({x,y,z})),[[41,C,-20],[41,C,20],[38,C,-22],[38,C,22],[41,P,-9],[41,P,9],[38,C,18]].map(([x,y,z])=>({x,y,z}))];
  SPAWNS=TSPAWNS[0].concat(TSPAWNS[1],[[-15,0,0],[15,0,0],[0,C,-20],[0,C,20],[-20,P,-9],[20,P,9],[0,P,-9],[0,P,9],[-30,0,0],[30,0,0]].map(([x,y,z])=>({x,y,z})));
  if(!G.inf)for(const [x,y,z] of [[-30,0,0],[30,0,0],[0,C,-22],[0,C,22],[-10,P,-12],[10,P,12]])addPick(x,y,z,20);
  buildNav();
}

/* ----- castelo (mapa grande) ----- */
function buildCastle(){
  clearWorld();mapName='castelo';BOUNDS={x:46,z:32};amb.intensity=.3;hemi.intensity=1;
  scene.background=new T.Color(0x9fb8d0);scene.fog=new T.Fog(0x9fb8d0,60,180);
  const grass=M(0x6f9a4e,{roughness:1}),stone=M(0x9a958c,{roughness:.95}),stone2=M(0x7d786f,{roughness:.95}),wood=M(0x7a4e2e,{roughness:.85}),roofM=M(0x3a4a6a,{roughness:.8}),
    path=M(0xb3a27a,{roughness:1}),water=M(0x3a7fa0,{roughness:.15,transparent:true,opacity:.85}),banner1=Basic(TEAMC[0]),banner2=Basic(TEAMC[1]);
  box(0,-1,0,96,1,68,grass);{const o=new T.Mesh(new T.PlaneGeometry(500,500),grass);o.rotation.x=-Math.PI/2;o.position.y=-.05;world.add(o)}
  for(const sd of [-1,1]){box(0,0,sd*32.4,93,5,.8,stone2);box(sd*46.4,0,0,.8,5,65,stone2)}
  for(let i=0;i<20;i++){pine(-44+i*4.6,34.5,rnd(6,9));pine(-44+i*4.6,-34.5,rnd(6,9))}
  // fosso em volta do castelo (água rasa, deixa lento)
  const MX=24,MZ=20;WATER=[{x1:-MX,x2:MX,z1:-MZ,z2:-MZ+3.6},{x1:-MX,x2:MX,z1:MZ-3.6,z2:MZ},{x1:-MX,x2:-MX+3.6,z1:-MZ,z2:MZ},{x1:MX-3.6,x2:MX,z1:-MZ,z2:MZ}];
  for(const r of WATER){const w=new T.Mesh(new T.PlaneGeometry(r.x2-r.x1,r.z2-r.z1),water);w.rotation.x=-Math.PI/2;w.position.set((r.x1+r.x2)/2,.06,(r.z1+r.z2)/2);world.add(w)}
  // muralhas com caminho em cima (y=5)
  const W1=19.6,Z1=15.6,H=5;
  wallX(-W1,W1,-Z1,0,H,1.2,stone,[[-8.5,-6,2.6]]);wallX(-W1,W1,Z1,0,H,1.2,stone,[[5,9,3.2]]);wallZ(-Z1,Z1,-W1,0,H,1.2,stone,[[-2,2,3.6]]);wallZ(-Z1,Z1,W1,0,H,1.2,stone,[[-2,2,3.6]]);
  for(const [x1,x2,z] of [[-W1,W1,-Z1],[-W1,W1,Z1]])for(let x=x1+.6;x<x2;x+=1.6)box(x,H,z+(z<0?-.4:.4),.7,.8,.4,stone);
  for(const [z1,z2,x] of [[-Z1,Z1,-W1],[-Z1,Z1,W1]])for(let z=z1+.6;z<z2;z+=1.6)box(x+(x<0?-.4:.4),H,z,.4,.8,.7,stone);
  for(const sd of [-1,1]){box(0,H,sd*(Z1+.9),2*W1+2.4,1.1,.3,stone);box(sd*(W1+.9),H,0,.3,1.1,2*Z1+2.4,stone)}
  // torres nos cantos
  for(const [x,z] of [[-W1,-Z1],[W1,-Z1],[-W1,Z1],[W1,Z1]]){box(x,0,z,4,7,4,stone2);const r=new T.Mesh(new T.ConeGeometry(3,3,4),roofM);r.rotation.y=Math.PI/4;r.position.set(x,8.5,z);world.add(r)}
  // escadas para subir na muralha (por dentro)
  steps(-W1+2,-Z1+1.4,'x',1,0,0,16,.3,.5,1.6,stone2);steps(W1-2,Z1-1.4,'x',-1,0,0,16,.3,.5,1.6,stone2);
  steps(W1-1.4,-Z1+2,'z',1,0,0,16,.3,.5,1.6,stone2);steps(-W1+1.4,Z1-2,'z',-1,0,0,16,.3,.5,1.6,stone2);
  // pontes sobre o fosso
  for(const [x,z,w,d] of [[-MX+1.8,0,4.4,5],[MX-1.8,0,4.4,5],[-7.2,-MZ+1.8,4,4.4],[7,MZ-1.8,5,4.4]]){box(x,0,z,w,.25,d,wood)}
  // torre do meio (3 andares)
  const KX=5,KZ=5;wallX(-KX,KX,-KZ,0,12,.6,stone2,[[-1.2,1.2,3]]);wallX(-KX,KX,KZ,0,12,.6,stone2,[[-1.2,1.2,3]]);wallZ(-KZ,KZ,-KX,0,12,.6,stone2,[[-1.2,1.2,3]]);wallZ(-KZ,KZ,KX,0,12,.6,stone2,[]);
  slab(-KX,KX,-KZ,KZ,4,.3,wood,[{x1:2,x2:4.7,z1:-4.7,z2:2}]);steps(3.35,1.6,'z',-1,0,0,13,.3,.5,2.3,stone2);
  for(const [x,z] of [[-3,-3],[-3,3]])box(x,4,z,1.6,1,1.2,wood);box(0,0,0,2,1.1,1.2,wood);box(-3.5,0,-3.5,1,2,1,wood);
  for(const [x,z] of [[0,-5.3],[0,5.3],[-5.3,0]]){const w=new T.Mesh(boxGeo(1,1.4,.1),Basic(0x1a1a20));w.position.set(x,6,z);if(Math.abs(x)>1)w.rotation.y=Math.PI/2;world.add(w)}
  {const r=new T.Mesh(new T.ConeGeometry(7.4,4,4),roofM);r.rotation.y=Math.PI/4;r.position.set(0,14,0);world.add(r)}
  // pátio: poço, barracas, arsenal (local B no nordeste)
  cylCol(-11,0,8,1.2,1,stone,14);
  for(const [x,z,c] of [[-12,-9,0xc0392b],[-6,10,0x2e86c1],[8,10,0x27ae60]]){box(x,0,z,3,1,1.4,wood);const t=new T.Mesh(new T.ConeGeometry(2.2,1.2,4),M(c));t.rotation.y=Math.PI/4;t.position.set(x,2.6,z);world.add(t);for(const [y0,hw] of [[2,1.3],[2.4,.85],[2.8,.4]])boxes.push({minX:x-hw,maxX:x+hw,minY:y0,maxY:y0+.4,minZ:z-hw,maxZ:z+hw,mt:'crate'});for(const sd of [-1,1])box(x+sd*1.3,0,z,.15,2.1,.15,wood)}
  wallX(10,17.8,-8,0,3.2,.3,stone2,[[12.5,14.5]]);wallZ(-14.4,-8,10,0,3.2,.3,stone2,[[-12,-10]]);box(14,3.2,-11.2,8.2,.25,6.8,roofM);
  for(const [x,z] of [[16,-13],[12,-13.4]])box(x,0,z,1.6,1.4,.8,wood);box(16.6,0,-9.6,.8,1.8,1.4,wood);
  // bandeiras
  for(const [x,z,m] of [[-W1-.7,-6,banner1],[-W1-.7,6,banner1],[W1+.7,-6,banner2],[W1+.7,6,banner2]]){const b=new T.Mesh(boxGeo(.05,2.4,1.4),m);b.position.set(x,3.4,z);world.add(b)}
  // vila do ataque (oeste) e acampamento da defesa (leste, dentro do castelo)
  const hut=(x,z)=>{wallX(x-3,x+3,z-2.5,0,2.6,.25,wood,[[x-.8,x+.8]]);wallX(x-3,x+3,z+2.5,0,2.6,.25,wood,[]);wallZ(z-2.5,z+2.5,x-3,0,2.6,.25,wood,[]);wallZ(z-2.5,z+2.5,x+3,0,2.6,.25,wood,[[z-.8,z+.8]]);box(x,2.6,z,6.6,.25,5.6,roofM)};
  hut(-34,-18);hut(-34,18);hut(-28,-26);hut(-28,26);
  for(const [x,z] of [[-30,-6],[-30,6],[-38,0],[30,-26],[30,26],[36,-10],[36,10]])propBox(ENV+'Crate.gltf',x,0,z,1.3,1.3,1.3);
  for(const [x,z] of [[30,0],[38,-22],[38,22],[-26,0]])box(x,0,z,1.2,1.2,3,stone2);
  {const p_=new T.Mesh(new T.PlaneGeometry(92,3),path);p_.rotation.x=-Math.PI/2;p_.position.set(0,.03,0);world.add(p_)}
  TSPAWNS=[[[-42,-6],[-42,0],[-42,6],[-38,-8],[-38,8],[-40,-3],[-40,3]].map(([x,z])=>({x,y:0,z})),[[15,-3],[15,3],[16,10],[12,-4],[12,4],[16,6],[8,-12]].map(([x,z])=>({x,y:0,z}))];
  SPAWNS=[[-42,0],[-38,-8],[-38,8],[40,0],[38,-12],[38,12],[0,-26],[0,26],[-12,-9],[8,10],[-8,0],[14,-11],[-28,-12],[-28,12],[30,-18],[30,18]].map(([x,z])=>({x,y:0,z})).concat([{x:0,y:4,z:-3},{x:-10,y:5,z:-Z1-.9+.9}]);
  if(!G.inf)for(const [x,y,z] of [[-11,0,10],[0,4,2],[14,0,-12],[-30,0,0],[30,0,0],[0,0,-26]])addPick(x,y,z,20);
  buildNav();
}

/* ----- mapa feito no editor (blocos de 1,5 m, como no modo criativo) ----- */
const BC=1.5,BH=7,EDSIZES=[40,80,120],BLMAX=12000;
const BTYPES={1:{n:'Pedra',c:0x9aa0a6},2:{n:'Tijolo',c:0xa65b42},3:{n:'Madeira',c:0x8a5a32},4:{n:'Metal',c:0x6d7b85,m:.55},5:{n:'Vidro',c:0x9fd9ff,glass:1},
  6:{n:'Concreto',c:0xc9ced2},7:{n:'Grama',c:0x6f9a4e},8:{n:'Areia',c:0xe0cc90},9:{n:'Neve',c:0xeef3f7},10:{n:'Caixa',c:0xb07a42,crate:1},
  11:{n:'Meio bloco',c:0x8f959a,half:1},12:{n:'Escada',c:0x7a7f85,stair:1},13:{n:'Luz',c:0xfff3c4,light:1},14:{n:'Árvore',c:0x2f5d3a,tree:1},
  15:{n:'Barril',c:0xc0392b,barrel:1},16:{n:'Azul',c:0x2e86c1},17:{n:'Amarelo',c:0xf2c230},18:{n:'Preto',c:0x2b2f36}};
const BMARK={r:{n:'Nasce vermelho',c:0xff6b5b},b:{n:'Nasce azul',c:0x5bb8ff},A:{n:'Local A',c:0xffbf3c},B:{n:'Local B',c:0xffbf3c}};
const B36=(v,w)=>Math.max(0,v|0).toString(36).padStart(w,'0');
function encBlocks(L){return L.map(b=>B36(b[0],2)+B36(b[1],1)+B36(b[2],2)+B36(b[3],1)+B36(b[4]||0,1)).join('')}
function decBlocks(s){const out=[];for(let i=0;i+7<=s.length;i+=7)out.push([parseInt(s.substr(i,2),36),parseInt(s[i+2],36),parseInt(s.substr(i+3,2),36),parseInt(s[i+5],36),parseInt(s[i+6],36)]);return out}
// mapas do editor antigo (grade de 40×40) viram blocos
function convertV1(c){
  const bl=[],mk=[];const H={1:[1,3],2:[6,1],3:[10,1],4:[4,2]};
  for(let i=0;i<1600;i++){const t=+c.g[i];if(!t)continue;const [bt,h]=H[t];for(let y=0;y<h;y++)bl.push([i%40,y,Math.floor(i/40),bt,0])}
  for(const q of c.sp||[])mk.push([q[0]%40,0,Math.floor(q[0]/40),q[1]==='b'?'b':'r']);
  if(c.a>=0)mk.push([c.a%40,0,Math.floor(c.a/40),'A']);if(c.b>=0)mk.push([c.b%40,0,Math.floor(c.b/40),'B']);
  return {v:2,name:c.name||'Meu mapa',n:40,bl:encBlocks(bl),mk};
}
function cleanCustom(c){
  if(!c||typeof c!=='object')return null;
  if(c.v!==2){if(typeof c.g==='string'&&/^[0-4]{1600}$/.test(c.g))c=convertV1(c);else return null}
  const n=EDSIZES.includes(+c.n)?+c.n:40;if(typeof c.bl!=='string'||c.bl.length%7||c.bl.length>BLMAX*7||!/^[0-9a-z]*$/.test(c.bl))return null;
  const bl=decBlocks(c.bl).filter(b=>b[0]<n&&b[2]<n&&b[1]<BH&&BTYPES[b[3]]&&b[4]<4);
  const mk=(Array.isArray(c.mk)?c.mk:[]).slice(0,24).filter(q=>Array.isArray(q)&&BMARK[q[3]]).map(q=>[num(q[0],0,n-1)|0,num(q[1],0,BH)|0,num(q[2],0,n-1)|0,q[3]]);
  return {v:2,name:str(c.name,20)||'Meu mapa',n,bl:encBlocks(bl),mk};
}
const edWorld=(n,ix,iy,iz)=>({x:-n*BC/2+(ix+.5)*BC,y:iy*BC,z:-n*BC/2+(iz+.5)*BC});
let crateTex=null;
function crateTexture(){if(crateTex)return crateTex;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle='#b07a42';x.fillRect(0,0,64,64);x.strokeStyle='#6a4520';x.lineWidth=6;x.strokeRect(3,3,58,58);x.lineWidth=4;x.beginPath();x.moveTo(6,6);x.lineTo(58,58);x.stroke();crateTex=new T.CanvasTexture(c);return crateTex}
const STAIRD=[[0,-1],[1,0],[0,1],[-1,0]];
function buildCustom(c,edit){
  clearWorld();mapName='custom';c=cleanCustom(c)||{v:2,name:'Meu mapa',n:40,bl:'',mk:[]};
  const n=c.n,half=n*BC/2;BOUNDS={x:half,z:half};amb.intensity=.4;hemi.intensity=1.05;
  scene.background=new T.Color(0x9ec9e0);scene.fog=new T.Fog(0x9ec9e0,Math.max(60,half),Math.max(170,half*2.4));
  box(0,-1,0,n*BC+4,1,n*BC+4,M(0x7a8f6a,{roughness:1}));
  {const gh=new T.GridHelper(n*BC,n,0x5d7050,0x5d7050);gh.position.y=.01;gh.material.transparent=true;gh.material.opacity=edit?.55:.3;world.add(gh)}
  const out=new T.Mesh(new T.PlaneGeometry(600,600),M(0x6a7f5a,{roughness:1}));out.rotation.x=-Math.PI/2;out.position.y=-.05;world.add(out);
  const wm=M(0xc9ced2,{roughness:.85});for(const sd of [-1,1]){box(0,0,sd*(half+.4),n*BC+1.6,6,.8,wm);box(sd*(half+.4),0,0,.8,6,n*BC,wm)}
  const bl=decBlocks(c.bl),solid=new Map(),byType=new Map();
  for(const b of bl){const T_=BTYPES[b[3]];if(!T_)continue;const k=b[3];if(!byType.has(k))byType.set(k,[]);byType.get(k).push(b);
    if(!T_.half&&!T_.stair&&!T_.tree&&!T_.barrel)solid.set(b[0]+','+b[1]+','+b[2],1)}
  // colisão dos blocos cheios: junta os vizinhos em linha (menos caixas)
  for(let iy=0;iy<BH;iy++)for(let iz=0;iz<n;iz++){let ix=0;while(ix<n){if(!solid.has(ix+','+iy+','+iz)){ix++;continue}let e=ix;while(e+1<n&&solid.has((e+1)+','+iy+','+iz))e++;
    const a=edWorld(n,ix,iy,iz),w=(e-ix+1)*BC;boxes.push({minX:a.x-BC/2,maxX:a.x-BC/2+w,minY:iy*BC,maxY:(iy+1)*BC,minZ:a.z-BC/2,maxZ:a.z+BC/2});ix=e+1}}
  const mats={};const mat=k=>{if(mats[k])return mats[k];const T_=BTYPES[k];return mats[k]=T_.light?Basic(T_.c):T_.crate?M(0xffffff,{map:crateTexture(),roughness:.8}):T_.glass?M(T_.c,{transparent:true,opacity:.35,roughness:.1}):M(T_.c,{roughness:.85,metalness:T_.m||.1})};
  const geoFull=boxGeo(BC,BC,BC),geoHalf=boxGeo(BC,BC/2,BC),mx=new T.Matrix4();
  for(const [k,L] of byType){const T_=BTYPES[k];
    if(T_.stair){for(const b of L){const a=edWorld(n,b[0],b[1],b[2]),d=STAIRD[b[4]||0];for(let s_=0;s_<5;s_++){const off=-BC/2+(s_+.5)*.3,h=(s_+1)*.3,cx=a.x+d[0]*off,cz=a.z+d[1]*off,w=d[0]?.3:BC,dd=d[1]?.3:BC;box(cx,a.y,cz,w,h,dd,mat(k))}}continue}
    if(T_.tree){for(const b of L){const a=edWorld(n,b[0],b[1],b[2]);const tr=new T.Mesh(new T.CylinderGeometry(.18,.25,1.8,7),M(0x5a3d26));tr.position.set(a.x,a.y+.9,a.z);world.add(tr);const cn=new T.Mesh(new T.ConeGeometry(.9,2.4,8),mat(k));cn.position.set(a.x,a.y+2.6,a.z);world.add(cn);boxes.push({minX:a.x-.3,maxX:a.x+.3,minY:a.y,maxY:a.y+3.6,minZ:a.z-.3,maxZ:a.z+.3})}continue}
    if(T_.barrel){for(const b of L){const a=edWorld(n,b[0],b[1],b[2]);cylCol(a.x,a.y,a.z,.5,1.2,mat(k),12)}continue}
    const im=new T.InstancedMesh(T_.half?geoHalf:geoFull,mat(k),L.length);
    L.forEach((b,i)=>{const a=edWorld(n,b[0],b[1],b[2]);mx.makeTranslation(a.x,a.y+(T_.half?BC/4:BC/2),a.z);im.setMatrixAt(i,mx);if(T_.half)boxes.push({minX:a.x-BC/2,maxX:a.x+BC/2,minY:a.y,maxY:a.y+BC/2,minZ:a.z-BC/2,maxZ:a.z+BC/2})});
    im.instanceMatrix.needsUpdate=true;world.add(im)}
  // marcadores: no editor aparecem como pilares coloridos
  const mk=c.mk,pos=q=>edWorld(n,q[0],q[1],q[2]);
  if(edit){ED3.mkBoxes=[];for(const q of mk){const a=pos(q),col=BMARK[q[3]].c;const p_=new T.Mesh(boxGeo(.5,1.8,.5),Basic(col,{transparent:true,opacity:.85}));p_.position.set(a.x,a.y+.9,a.z);world.add(p_);
      if(q[3]==='A'||q[3]==='B'){const l=new T.Mesh(new T.PlaneGeometry(1.4,1.4),new T.MeshBasicMaterial({map:labelTex(q[3],'#fff'),transparent:true,depthWrite:false,side:T.DoubleSide}));l.position.set(a.x,a.y+2.4,a.z);world.add(l)}
      ED3.mkBoxes.push({minX:a.x-.4,maxX:a.x+.4,minY:a.y,maxY:a.y+1.9,minZ:a.z-.4,maxZ:a.z+.4,m:q})}return c}
  const red=mk.filter(q=>q[3]==='r').map(pos),blue=mk.filter(q=>q[3]==='b').map(pos);
  const R=red.length?red:[-3,-1.5,0,1.5,3].map(z=>({x:-half+4,y:0,z})),Bl=blue.length?blue:[-3,-1.5,0,1.5,3].map(z=>({x:half-4,y:0,z}));
  TSPAWNS=[R,Bl];SPAWNS=R.concat(Bl,[{x:0,y:0,z:0},{x:-half/2,y:0,z:-half/2},{x:half/2,y:0,z:half/2},{x:-half/2,y:0,z:half/2},{x:half/2,y:0,z:-half/2}].filter(q=>!blockedAt(q.x,q.z,0,.5)));
  const cen=L=>({x:L.reduce((a,q)=>a+q.x,0)/L.length,y:L[0].y,z:L.reduce((a,q)=>a+q.z,0)/L.length});
  const mA=mk.find(q=>q[3]==='A'),mB=mk.find(q=>q[3]==='B'),A=mA?pos(mA):{x:half*.3,y:0,z:-half*.4},B=mB?pos(mB):{x:half*.3,y:0,z:half*.4};
  MAPOBJ.custom={flags:[cen(R),cen(Bl)],dom:[Object.assign({n:'A'},A),{x:0,y:0,z:0,n:'B'},Object.assign({n:'C'},B)],sites:[Object.assign({n:'A',r:4},A),Object.assign({n:'B',r:4},B)]};
  for(const L of [R,Bl])for(const q of L){const pd=new T.Mesh(new T.CircleGeometry(.8,16),Basic(L===R?TEAMC[0]:TEAMC[1],{transparent:true,opacity:.35,depthWrite:false}));pd.rotation.x=-Math.PI/2;pd.position.set(q.x,q.y+.03,q.z);world.add(pd)}
  if(!G.inf)for(const q of SPAWNS.slice(R.length+Bl.length,R.length+Bl.length+4))addPick(q.x,q.y,q.z,20);
  buildNav();return c;
}

/* ----- veículos (jipe, jipe lunar, bote) ----- */
function addVehicle(kind,x,y,z,yaw){
  const g=new T.Group(),boat=kind==='bote';
  if(boat){const hull=new T.Mesh(boxGeo(1.9,.6,4.2),M(0xd8d2c4,{roughness:.6}));hull.position.y=.2;g.add(hull);const tip=new T.Mesh(new T.ConeGeometry(.95,1.2,4),M(0xd8d2c4));tip.rotation.set(-Math.PI/2,Math.PI/4,0);tip.scale.set(1,1,.45);tip.position.set(0,.25,-2.6);g.add(tip);
    const st=new T.Mesh(boxGeo(1.7,.15,.9),M(0x3a6a8a));st.position.set(0,.55,.6);g.add(st);const mo=new T.Mesh(boxGeo(.5,.7,.5),M(0x2b2f36));mo.position.set(0,.6,2.2);g.add(mo)}
  else{const col=kind==='rover'?0xff7a2a:0x4a6a3a,body=new T.Mesh(boxGeo(2.1,.8,3.8),M(col,{roughness:.6}));body.position.y=.85;g.add(body);
    const cab=new T.Mesh(boxGeo(1.9,.6,1.6),M(0x8fd3ff,{transparent:true,opacity:.45,roughness:.1}));cab.position.set(0,1.55,.2);g.add(cab);
    const bar=new T.Mesh(boxGeo(2,.12,.12),M(0x2b2f36,{metalness:.5}));bar.position.set(0,1.9,.2);g.add(bar);
    g.userData.wh=[];for(const [wx,wz] of [[-1.1,-1.2],[1.1,-1.2],[-1.1,1.2],[1.1,1.2]]){const w=new T.Mesh(new T.CylinderGeometry(.45,.45,.35,12),M(0x1d1f24,{roughness:.9}));w.rotation.z=Math.PI/2;w.position.set(wx,.45,wz);g.add(w);g.userData.wh.push(w)}
    const lt=new T.Mesh(boxGeo(1.6,.12,.05),Basic(0xfff3c4));lt.position.set(0,.95,-1.92);g.add(lt)}
  g.position.set(x,y,z);g.rotation.y=yaw||0;world.add(g);
  const v={i:VEH.length,kind,g,boat,x,y,z,yaw:yaw||0,spd:0,drv:'',pas:'',home:{x,y,z,yaw:yaw||0},nt:{x,y,z,yaw:yaw||0},last:0,net:0};VEH.push(v);return v;
}
const VNAME={jipe:'jipe',rover:'jipe lunar',bote:'bote'};
function nearVeh(f){if(G.mode==='bomba')return null;let b=null,bd=3.2;for(const v of VEH){const d=Math.hypot(v.x-f.pos.x,v.z-f.pos.z);if(d<bd&&Math.abs(v.y-f.pos.y)<2.5&&(!v.drv||!v.pas)){bd=d;b=v}}return b}
function vehLabel(f){if(f.veh)return 'Sair';const v=nearVeh(f);if(!v)return null;return !v.drv?'Dirigir':'Entrar'}
function seatPos(v,seat){const sy=Math.sin(v.yaw),cy=Math.cos(v.yaw),off=seat==='d'?{x:-.45,z:.1}:{x:.45,z:.9};return {x:v.x+cy*off.x+sy*off.z,y:v.y+(v.boat?.5:.75),z:v.z-sy*off.x+cy*off.z}}
function enterVeh(f,v){if(f.zombie||f.veh)return;const seat=!v.drv?'d':!v.pas?'p':null;if(!seat)return;if(seat==='d')v.drv=f.id;else v.pas=f.id;f.veh=v;f.seat=seat;f.stance=1;f.zoom=false;
  if(f===me){sub(seat==='d'?'Use o controle para dirigir. Ação para sair.':'Você está na garupa: pode atirar!',2);if(seat==='d')me.yaw=v.yaw}vehNet(v)}
function exitVeh(f){const v=f.veh;if(!v)return;if(v.drv===f.id)v.drv='';if(v.pas===f.id)v.pas='';f.veh=null;f.seat='';f.stance=0;
  const sy=Math.sin(v.yaw),cy=Math.cos(v.yaw);let x=v.x-cy*2,z=v.z+sy*2;let y=groundAt(x,z,v.y+1.5,.3);if(y<-50||blockedAt(x,z,y,.4)){x=v.x+cy*2;z=v.z-sy*2;y=groundAt(x,z,v.y+1.5,.3)}if(y<-50)y=v.y;f.pos.set(x,y+.02,z);f.vy=0;vehNet(v)}
function vehMove(v,dt,thr,steer){
  const maxF=v.boat?11:v.kind==='rover'?12:15,acc=v.boat?7:10;
  v.spd+=thr*acc*dt;v.spd*=Math.pow(v.boat?.55:.5,dt);v.spd=clamp(v.spd,-6,maxF);if(!thr&&Math.abs(v.spd)<.3)v.spd=0;
  if(Math.abs(v.spd)>.4)v.yaw-=steer*dt*1.9*Math.sign(v.spd)*Math.min(1,Math.abs(v.spd)/4);
  const fx=-Math.sin(v.yaw),fz=-Math.cos(v.yaw),nx=v.x+fx*v.spd*dt,nz=v.z+fz*v.spd*dt;
  if(v.boat){const W_=WATER[0];if(W_&&nx>W_.x1+1&&nx<W_.x2-1&&nz>W_.z1+2&&nz<W_.z2-2&&!blockedAt(nx,nz,.2,.9)){v.x=nx;v.z=nz}else v.spd*=-.3;v.y=WATERM?WATERM.position.y:.55}
  else{const g=groundAt(nx,nz,v.y+.5,.9);if(g>-50&&g<=v.y+.5&&!blockedAt(nx,nz,g,1.1)){v.x=nx;v.z=nz;v.y+=(g-v.y)*Math.min(1,dt*12)}else{v.spd*=-.35}}
  v.x=clamp(v.x,-BOUNDS.x+1,BOUNDS.x-1);v.z=clamp(v.z,-BOUNDS.z+1,BOUNDS.z-1);
  // atropelar
  const drv=fighterById(v.drv);if(Math.abs(v.spd)>6&&drv)for(const f of fighters){if(!f.alive||f.veh||!enemyOf(drv,f))continue;if(Math.hypot(f.pos.x-v.x,f.pos.z-v.z)<1.9&&Math.abs(f.pos.y-v.y)<1.5&&(f.runT||0)<time){f.runT=time+1;damageFighter(f,70,drv,false,new T.Vector3(f.pos.x,f.pos.y+1,f.pos.z),'veh')}}
}
function vehTick(dt){
  for(const v of VEH){
    const mine=v.drv===me.id||(!v.drv&&isAuthority()&&v.spd!==0);
    if(!mine&&v.drv&&time-v.last<1.5){v.x+=(v.nt.x-v.x)*Math.min(1,dt*10);v.y+=(v.nt.y-v.y)*Math.min(1,dt*10);v.z+=(v.nt.z-v.z)*Math.min(1,dt*10);let dy=v.nt.yaw-v.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));v.yaw+=dy*Math.min(1,dt*10)}
    else if(v.drv!==me.id&&!v.drv)vehMove(v,dt,0,0);
    for(const id of [v.drv,v.pas]){if(!id)continue;const f=fighterById(id);if(!f||!f.alive){if(v.drv===id)v.drv='';if(v.pas===id)v.pas='';if(f){f.veh=null;f.stance=0}continue}if(f.kind!=='remote'){const sp=seatPos(v,v.drv===id?'d':'p');f.pos.set(sp.x,sp.y,sp.z);f.veh=v;f.vy=0;f.ground=true}}
    v.g.position.set(v.x,v.y,v.z);v.g.rotation.y=v.yaw;if(v.g.userData.wh)for(const w of v.g.userData.wh)w.rotation.x+=v.spd*dt*2;
    if(v.boat&&Math.abs(v.spd)>2&&Math.random()<dt*20)burst(new T.Vector3(v.x+Math.sin(v.yaw)*2,v.y+.2,v.z+Math.cos(v.yaw)*2),0xdff4ff,1,2);
    if(mode==='mp'&&(v.drv===me.id||(!v.drv&&NET.host&&v.spd))){v.net-=dt;if(v.net<=0)vehNet(v)}
  }
}
function vehNet(v){v.net=1/15;if(mode==='mp')netSend({t:'veh',i:v.i,x:+v.x.toFixed(2),y:+v.y.toFixed(2),z:+v.z.toFixed(2),yw:+v.yaw.toFixed(3),sp:+v.spd.toFixed(2),d:v.drv,p:v.pas})}

/* ----- eventos dos mapas ----- */
const MAPEV={kepler:'meteoros',fazenda:'tempestade',metro:'apagao',castelo:'tempestade',neve:'nevasca',shopping:'apagao',predio:'apagao',lua:'meteoros',represa:'comporta',navio:'tempestade',praia:'tempestade'};
const EVN={nevasca:['Nevasca!','A neve fecha a visão por um tempo'],apagao:['Apagão!','As luzes apagaram'],meteoros:['Chuva de meteoros!','Saia do lugar marcado de vermelho'],comporta:['A comporta abriu!','O rio subiu e fica mais lento'],tempestade:['Tempestade!','Chuva forte e relâmpagos']};
const EV={k:'',t:0,next:70,pts:null,met:0,f0:null};
const ENVF={id:'env',name:'Meteoro',team:-2,kind:'env',pos:new T.Vector3()};
function evReset(){if(EV.k)evEnd();EV.next=rnd(60,90)}
function evStart(k){
  if(EV.k)evEnd();EV.k=k;EV.t=k==='meteoros'?18:24;EV.f0={near:scene.fog?scene.fog.near:0,far:scene.fog?scene.fog.far:0,fc:scene.fog?scene.fog.color.getHex():0,bg:scene.background.getHex(),hemi:hemi.intensity,amb:amb.intensity};
  banner(EVN[k][0],EVN[k][1],3);say(EVN[k][0]);
  if(k==='nevasca'||k==='tempestade'){const rain=k==='tempestade',n=rain?600:900,per=rain?2:1,a=new Float32Array(n*3*per),cx=camera.position.x,cy=camera.position.y,cz=camera.position.z;
    for(let i=0;i<n;i++){const x=cx+rnd(-25,25),y=cy+rnd(-8,12),z=cz+rnd(-25,25);for(let j=0;j<per;j++){a[(i*per+j)*3]=x+j*.08;a[(i*per+j)*3+1]=y+j*.7;a[(i*per+j)*3+2]=z}}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(a,3));
    EV.pts=rain?new T.LineSegments(g,new T.LineBasicMaterial({color:0xaecbe0,transparent:true,opacity:.55})):new T.Points(g,new T.PointsMaterial({color:0xffffff,size:Math.round(2.5*Math.min(2,devicePixelRatio||1)),sizeAttenuation:false,transparent:true,opacity:.9}));
    EV.pts.frustumCulled=false;EV.pts.userData.per=per;scene.add(EV.pts)}
}
function evEnd(){
  const f0=EV.f0;if(f0){if(scene.fog){scene.fog.near=f0.near;scene.fog.far=f0.far;scene.fog.color.setHex(f0.fc)}scene.background.setHex(f0.bg);hemi.intensity=f0.hemi;amb.intensity=f0.amb}
  if(EV.pts){scene.remove(EV.pts);EV.pts.geometry.dispose();EV.pts=null}
  if(EV.k==='comporta'&&WATERM)WATERM.position.y=.55;
  EV.k='';EV.f0=null;
}
function evTick(dt){
  if(!mode||mode==='training'||LOBBY||G.mode==='coop'||G.mode==='bomba')return;const k=MAPEV[mapName];if(!k)return;
  if(isAuthority()&&!EV.k&&prepT<=0&&!matchOver){EV.next-=dt;if(EV.next<=0){EV.next=rnd(80,120);evStart(k);if(mode==='mp')broadcast({t:'ev',k,on:1})}}
  if(!EV.k)return;EV.t-=dt;const f0=EV.f0,k_=Math.min(1,(EV.k==='meteoros'?18:24)-EV.t,EV.t)/1;
  const ramp=clamp(Math.min(((EV.k==='meteoros'?18:24)-EV.t)/2,EV.t/2),0,1);
  if(EV.k==='nevasca'&&scene.fog){scene.fog.far=f0.far+(26-f0.far)*ramp;scene.fog.near=f0.near+(4-f0.near)*ramp;scene.fog.color.setHex(0xe8eef4);scene.background.setHex(0xe8eef4)}
  if(EV.k==='tempestade'&&scene.fog){scene.fog.far=f0.far+(60-f0.far)*ramp;scene.fog.near=f0.near+(8-f0.near)*ramp;scene.fog.color.setHex(0x4a5864);scene.background.setHex(0x4a5864);hemi.intensity=f0.hemi*(1-.5*ramp);if(Math.random()<dt*.25){hemi.intensity=2.5;setTimeout(()=>noise(1.2,.35,'lowpass',160),300)}}
  if(EV.k==='apagao'){hemi.intensity=f0.hemi*(1-.85*ramp);amb.intensity=f0.amb*(1-.9*ramp);if(scene.fog){scene.fog.color.setHex(0x0a0c10)}scene.background.setHex(ramp>.5?0x0a0c10:f0.bg)}
  if(EV.k==='comporta'&&WATERM){WATERM.position.y=.55+.8*ramp}
  if(EV.pts){const a=EV.pts.geometry.attributes.position.array,sp=EV.k==='nevasca'?3:22,cx=camera.position.x,cz=camera.position.z;
    const per=EV.pts.userData.per||1;
    for(let i=0;i<a.length;i+=3*per){const dx=EV.k==='nevasca'?dt*2.5:dt*1.2;let reset=a[i+1]<camera.position.y-8||Math.abs(a[i]-cx)>28||Math.abs(a[i+2]-cz)>28;
      const nx=cx+rnd(-25,25),ny=camera.position.y+rnd(6,12),nz=cz+rnd(-25,25);
      for(let j=0;j<per;j++){const o=i+j*3;if(reset){a[o]=nx+j*.08;a[o+1]=ny+j*.7;a[o+2]=nz}else{a[o+1]-=sp*dt;a[o]+=dx}}}
    EV.pts.geometry.attributes.position.needsUpdate=true}
  if(EV.k==='meteoros'&&isAuthority()&&NAV){EV.met-=dt;if(EV.met<=0){EV.met=rnd(.5,1.1);const n=pick(NAV.mainNodes);if(!SPAWNS.some(q=>Math.hypot(q.x-n.x,q.z-n.z)<7)){meteor({x:n.x,y:n.y,z:n.z},true);if(mode==='mp')broadcast({t:'met',p:[n.x,n.y,n.z]})}}}
  if(EV.t<=0&&(isAuthority()||EV.t<-4)){evEnd();if(isAuthority()&&mode==='mp')broadcast({t:'ev',on:0})}
}
function meteor(p,auth){
  const ring=new T.Mesh(new T.RingGeometry(2.6,3.1,32),Basic(0xff3a2a,{transparent:true,opacity:.75,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.set(p.x,p.y+.07,p.z);scene.add(ring);
  const m=new T.Mesh(new T.SphereGeometry(.6,10,8),Basic(0xffb04a));m.position.set(p.x+8,p.y+40,p.z-6);scene.add(m);const t0=performance.now();
  const fall=()=>{const k=(performance.now()-t0)/1300;if(k<1&&mode){m.position.set(p.x+8*(1-k),p.y+40*(1-k),p.z-6*(1-k));burst(m.position.clone(),0xff7a1a,1,1);requestAnimationFrame(fall)}
    else{scene.remove(m);scene.remove(ring);if(mode)explode(new T.Vector3(p.x,p.y+.3,p.z),auth?ENVF:null,{dmg:90,r:3.2})}};requestAnimationFrame(fall);
}

/* ----- navegação dos bots ----- */
let SKIPNAV=false;
// barreiras na frente das bases: ninguém enxerga o nascimento do outro time de longe
function addSpawnShields(){
  const out=[];if(mapName==='arena'||mapName==='custom')return out;
  const mat=M(0x8c8f93,{roughness:.9}),st=[Basic(TEAMC[0]),Basic(TEAMC[1])];
  for(const t of [0,1]){const L=TSPAWNS[t];if(!L||!L.length||!TSPAWNS[1-t].length)continue;
    const dir=Math.sign(TSPAWNS[1-t].reduce((a,q)=>a+q.x,0)/TSPAWNS[1-t].length-L.reduce((a,q)=>a+q.x,0)/L.length)||1;
    const cl=[];for(const q of L){let c=cl.find(c=>Math.abs(c.y-q.y)<.5&&c.pts.some(r=>Math.hypot(r.x-q.x,r.z-q.z)<8));if(!c){c={y:q.y,pts:[]};cl.push(c)}c.pts.push(q)}
    for(const c of cl){c.b0=boxes.length;c.m0=world.children.length;out.push(c);
      const xs=c.pts.map(q=>q.x),zs=c.pts.map(q=>q.z),front=dir>0?Math.max(...xs):Math.min(...xs),z0=Math.min(...zs),z1=Math.max(...zs),zm=(z0+z1)/2;
      for(const [x,za,zb] of [[front+dir*3.2,z0-4,zm+1.5],[front+dir*6,zm-1.5,z1+4]]){
        let start=null;for(let z=za;z<=zb+.01;z+=.5){
          const ok=Math.abs(groundAt(x,z,c.y+.4,.3)-c.y)<.3&&!boxes.some(b=>b.maxY>c.y+2.2&&b.minY<c.y+1.2&&fpHit(b,x,z,.4))&&Math.abs(x)<BOUNDS.x-1&&Math.abs(z)<BOUNDS.z-1&&ceilAt(x,z,c.y,.3)-c.y>3.6;
          if(ok&&start==null)start=z;
          if(start!=null&&(!ok||z>zb-.26)){const e=ok?z:z-.5;if(e-start>=1){box(x,c.y,(start+e)/2,.7,3.6,e-start+.5,mat);box(x,c.y+3.6,(start+e)/2,.76,.14,e-start+.5,st[t],{nocol:true})}start=null}}
      }
      c.b1=boxes.length;c.m1=world.children.length;
    }
  }
  return out;
}
// tira a barreira se ela prender alguém na base
function checkShields(cl){
  let bad=false;for(let i=cl.length-1;i>=0;i--){const c=cl[i];if(c.b1===c.b0)continue;if(c.pts.some(q=>!nearestNode(q))){bad=true;const rm=boxes.slice(c.b0,c.b1);boxes=boxes.filter(b=>!rm.includes(b));for(const m of world.children.slice(c.m0,c.m1))world.remove(m)}}
  return bad;
}
function buildNavInter(){
  if(SKIPNAV)return;
  const doors=INTER.filter(i=>i.kind==='door');
  for(const d of doors){const i=boxes.indexOf(d.col);if(i>=0)boxes.splice(i,1)}
  buildNav();
  for(const d of doors)boxes.push(d.col);
  for(const n of NAV.nodes)for(const d of doors){const c=d.col;if(n.x>c.minX-.6&&n.x<c.maxX+.6&&n.z>c.minZ-.6&&n.z<c.maxZ+.6&&Math.abs(n.y-d.y)<.5)n.gate=d}
  for(const t of INTER.filter(i=>i.kind==='trap')){
    const up=nearestNode({x:t.x,y:t.y,z:t.z}),dn=nearestNode({x:t.x,y:t.y-4,z:t.z});
    if(up&&dn&&up.y>dn.y+2){up.drop=dn.i;up.trap=t}
  }
}
function canWalk(a,b){
  const dx=b.x-a.x,dz=b.z-a.z,n=Math.ceil(Math.hypot(dx,dz)/.3);let h=a.y;
  for(let i=1;i<=n;i++){const x=a.x+dx*i/n,z=a.z+dz*i/n,g=groundAt(x,z,h,.12);if(g<h-.4||blockedAt(x,z,g,.3,1.2))return false;h=g}
  return Math.abs(h-b.y)<.4;
}
function autoHealth(n){
  // caixas de vida em pontos fixos do mapa (iguais em todos os aparelhos)
  if(!NAV)return;const L=NAV.mainNodes.filter(q=>!blockedAt(q.x,q.z,q.y,1.1)&&!SPAWNS.some(sp=>Math.hypot(sp.x-q.x,sp.z-q.z)<6&&Math.abs(sp.y-q.y)<2));if(!L.length)return;
  for(let i=0;i<n;i++){const q=L[Math.floor((i+.5)/n*L.length)];addPick(q.x,q.y,q.z,25,'hp')}
}
function buildNav(){
  if(SKIPNAV)return;
  const st=TERR?1.5:1.0,OFF=.17,nodes=[],grid=new Map();
  const nx=Math.floor(2*BOUNDS.x/st),nz=Math.floor(2*BOUNDS.z/st);
  for(let ix=0;ix<=nx;ix++)for(let iz=0;iz<=nz;iz++){
    const x=-BOUNDS.x+OFF+ix*st,z=-BOUNDS.z+OFF+iz*st,tops=new Set();
    for(const b of nearBoxes(x,z,0))if(ptIn2(b,x,z)&&!b.cl&&b.maxY>(mapName==='vespera'||mapName==='ruptura'?-4:-.5)&&b.maxY<(TERR?40:mapName==='vespera'?22:mapName==='ruptura'?12.5:11))tops.add(Math.round(b.maxY*1000)/1000);
    if(TERR)tops.add(Math.round(terrH(x,z)*1000)/1000);
    for(const y of tops){if(blockedAt(x,z,y,.3,1.2))continue;const n={x,y,z,ix,iz,nb:[],i:nodes.length,c:-1,low:blockedAt(x,z,y,.3)};nodes.push(n);const k=ix+','+iz;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(n)}
  }
  for(const n of nodes)for(const [dx,dz] of [[1,0],[0,1],[1,1],[1,-1]]){const l=grid.get((n.ix+dx)+','+(n.iz+dz));if(!l)continue;for(const m of l){if(Math.abs(m.y-n.y)>1.1)continue;if(canWalk(n,m)&&canWalk(m,n)){n.nb.push(m.i);m.nb.push(n.i)}}}
  // caracol da Véspera: uma corrente de pontos seguindo os degraus, ligada ao chão na entrada e na saída
  if(mapName==='vespera'&&window.VESPERA_DATA&&VESPERA_DATA.spirals){const D=VESPERA_DATA;
    const add=(x,y,z)=>{const ix=Math.round((x+BOUNDS.x-OFF)/st),iz=Math.round((z+BOUNDS.z-OFF)/st),n={x,y,z,ix,iz,nb:[],i:nodes.length,c:-1};nodes.push(n);const k=ix+','+iz;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(n);return n};
    const link=(a,b)=>{a.nb.push(b.i);b.nb.push(a.i)};
    const near=(x,z,y,r)=>nodes.filter(m=>Math.abs(m.y-y)<.3&&(m.x-x)**2+(m.z-z)**2<r*r&&canWalk(m,{x,y,z}));
    for(const sp of D.spirals){const n=sp.n_,per=n/sp.turns,rise=8/n,y0=D.F[sp.f];let prev=add(sp.x+.5,y0,sp.z+sp.r+.6);
      for(const m of near(prev.x,prev.z,y0,1.6))if(m!==prev)link(prev,m);
      for(let s_=0;s_<n;s_++){const a=((s_%per)+.5)/per*Math.PI*2,q=add(sp.x+1.1*Math.sin(a),y0+(s_+1)*rise,sp.z+1.1*Math.cos(a));link(prev,q);prev=q}
      const ex=add(sp.x-.4,y0+8,sp.z+sp.r+.6);link(prev,ex);for(const m of near(ex.x,ex.z,y0+8,1.6))if(m!==ex)link(ex,m)}
    // grelhas dos dutos: em cima (no buraco) e embaixo (no túnel)
    for(const [g,gx,gz] of D.grates||[]){const Fy=D.F[g],TD_=D.td||2.65,top=add(gx,Fy,gz),bot=add(gx,Fy-TD_,gz);top.gr=bot.gr=1;link(top,bot);
      for(const m of nodes)if(m!==top&&m!==bot&&Math.abs(m.y-Fy)<.1&&(m.x-gx)**2+(m.z-gz)**2<1.8**2)link(top,m);
      for(const m of near(gx,gz,Fy-TD_,1.6))if(m!==bot&&m!==top)link(bot,m)}}
  if(mapName==='ruptura')rupNav(nodes,grid,st,OFF);
  let best=-1,bestN=0,c=0;
  for(const n of nodes){if(n.c>=0)continue;const q=[n];n.c=c;let k=0;while(q.length){const a=q.pop();k++;for(const j of a.nb){const m=nodes[j];if(m.c<0){m.c=c;q.push(m)}}}if(k>bestN){bestN=k;best=c}c++}
  NAV={nodes,grid,st,main:best,mainNodes:nodes.filter(n=>n.c===best)};
}
function nearestNode(p){
  if(!NAV)return null;const ix=Math.round((p.x+BOUNDS.x-.17)/NAV.st),iz=Math.round((p.z+BOUNDS.z-.17)/NAV.st);let best=null,bd=1e9;
  for(let r=0;r<=4&&!(best&&Math.abs(best.y-p.y)<1.5);r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){if(Math.max(Math.abs(a),Math.abs(b))!==r)continue;const l=NAV.grid.get((ix+a)+','+(iz+b));if(!l)continue;for(const n of l){if(n.c!==NAV.main)continue;const d=(n.x-p.x)**2+(n.z-p.z)**2+((n.y-p.y)*3)**2;if(d<bd){bd=d;best=n}}}
  return best;
}
function astar(s,g,cost){
  if(!s||!g)return null;if(s===g)return [g];
  const N=NAV.nodes,came=new Map(),gs=new Map([[s.i,0]]),closed=new Set();
  const H=n=>Math.hypot(n.x-g.x,(n.y-g.y)*2,n.z-g.z);
  const hp=[[H(s),s.i]];
  const push=e=>{hp.push(e);let i=hp.length-1;while(i>0){const p=(i-1)>>1;if(hp[p][0]<=hp[i][0])break;[hp[p],hp[i]]=[hp[i],hp[p]];i=p}};
  const pop=()=>{const top=hp[0],last=hp.pop();if(hp.length){hp[0]=last;let i=0;for(;;){const l=2*i+1,r=l+1;let m=i;if(l<hp.length&&hp[l][0]<hp[m][0])m=l;if(r<hp.length&&hp[r][0]<hp[m][0])m=r;if(m===i)break;[hp[m],hp[i]]=[hp[i],hp[m]];i=m}}return top};
  let it=0;
  while(hp.length&&it++<12000){
    const cur=pop()[1];if(closed.has(cur))continue;
    if(cur===g.i){const path=[N[cur]];let k=cur;while(came.has(k)){k=came.get(k);path.unshift(N[k])}return path}
    closed.add(cur);const a=N[cur];
    const nbs=a.drop!=null?a.nb.concat([a.drop]):a.nb;
    for(const j of nbs){if(closed.has(j))continue;const b=N[j],t=gs.get(cur)+Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)+(cost?cost(b):0);
      if(t<(gs.has(j)?gs.get(j):1e9)){came.set(j,cur);gs.set(j,t);push([t+H(b),j])}}
  }
  return null;
}

/* =================== X1 / Todos contra todos: área fechada do sub-mapa =================== */
// A área é um conjunto de retângulos (com altura mínima/máxima dos pés). Onde dá para sair (portas, corredores, escadas,
// beiradas), sobe uma barreira de energia azul (igual às da preparação do Plante a Bomba) que segura gente e bala.
// Além disso, ninguém sai da área de jeito nenhum (supersalto, jetpack, portal, âncora): volta para o último ponto seguro.
let AREA=null;const AREA_SPAWNS=16;
function inArea(x,y,z){const A=AREA;if(!A)return true;let ok=false;for(const r of A.r)if(x>=r[0]&&x<=r[2]&&z>=r[1]&&z<=r[3]&&y>=r[4]&&y<=r[5]){ok=true;break}
  if(!ok)return false;for(const c of A.x)if(y>=c.y0&&y<=c.y1&&(x-c.x)**2+(z-c.z)**2<c.r*c.r)return false;return true}
const inAreaXZ=(x,z)=>AREA.r.some(r=>x>=r[0]&&x<=r[2]&&z>=r[1]&&z<=r[3]);
let _areaTex=null;
function areaTex(){if(_areaTex)return _areaTex;const c=document.createElement('canvas');c.width=c.height=128;const g2=c.getContext('2d');g2.fillStyle='rgba(255,255,255,.3)';g2.fillRect(0,0,128,128);g2.strokeStyle='#fff';g2.lineWidth=3;
  for(let yy=0;yy<160;yy+=22)for(let xx=0;xx<160;xx+=26){const ox=xx+((yy/22)%2)*13;g2.beginPath();for(let q=0;q<6;q++){const a=q/6*Math.PI*2;g2.lineTo(ox+Math.cos(a)*11,yy+Math.sin(a)*11)}g2.closePath();g2.stroke()}
  return _areaTex=c}
// barreira entre dois pontos do chão (a→b), da altura y até o teto (no máximo 6 m)
function areaWall(ax,az,bx,bz,y){const L=Math.hypot(bx-ax,bz-az);if(L<.2)return null;const mx=(ax+bx)/2,mz=(az+bz)/2;
  let top=Math.min(y+6,ceilAt(mx,mz,y+.1,.3),ceilAt(ax,az,y+.1,.1),ceilAt(bx,bz,y+.1,.1));if(top<y+2.2)top=y+2.2;const H=top-y;
  const tx=new T.CanvasTexture(areaTex());tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.repeat.set(Math.max(1,L/1.5),Math.max(1,H/1.6));
  const m=new T.Mesh(new T.PlaneGeometry(L,H),new T.MeshBasicMaterial({color:0x3aa8ff,map:tx,transparent:true,opacity:.6,side:T.DoubleSide,depthWrite:false}));
  m.position.set(mx,y+H/2,mz);m.rotation.y=-Math.atan2(bz-az,bx-ax);world.add(m);
  for(const yy of [.03,H-.03]){const e=new T.Mesh(boxGeo(L,.06,.06),Basic(0x8fdcff));e.position.y=yy-H/2;m.add(e)}
  const b=obbSeg(ax,az,bx,bz,.3,0,y-1.2,top+.05,'barreira');b.area=1;boxes.push(b);bgDirty();
  AREA.meshes.push(m);AREA.gates.push({ax,az,bx,bz,y,top});return b}
// borda da área sem barreira (na frente de balcão, canto, rampa: lugares que a rede dos bots não cruza): anda pela borda e fecha todo vão por onde o boneco passaria.
// Roda na montagem e de novo quando os modelos com colisão terminam de carregar (a colisão provisória deles pode tampar um vão).
function areaSeal(near){const gateHas=(x,z,y)=>AREA.gates.some(g=>{if(y<g.y-1.3||y>g.top)return false;const L=Math.hypot(g.bx-g.ax,g.bz-g.az),ux=(g.bx-g.ax)/L,uz=(g.bz-g.az)/L,t=(x-g.ax)*ux+(z-g.az)*uz;return t>-.2&&t<L+.2&&Math.abs((x-g.ax)*uz-(z-g.az)*ux)<.5});
   for(const r of AREA.r)for(const [ax_,v,nx,nz] of [[1,r[0],-1,0],[1,r[2],1,0],[0,r[1],0,-1],[0,r[3],0,1]]){
     if(ax_?Math.abs(v)>=BOUNDS.x-.5:Math.abs(v)>=BOUNDS.z-.5)continue;const a0=Math.max(ax_?r[1]:r[0],ax_?-BOUNDS.z:-BOUNDS.x),a1=Math.min(ax_?r[3]:r[2],ax_?BOUNDS.z:BOUNDS.x);
     const NE=near.filter(n=>Math.abs((ax_?n.x:n.z)-v)<2.6),S_=[];
     for(let t=a0+.2;t<a1-.2;t+=.4){const ys=[];for(const n of NE){if(Math.abs((ax_?n.z:n.x)-t)>1.3)continue;if(!ys.some(y=>Math.abs(y-n.y)<1.2))ys.push(n.y)}
       for(const y0 of ys){const pix=ax_?v-nx*.5:t,piz=ax_?t:v-nz*.5,pox=ax_?v+nx*.5:t,poz=ax_?t:v+nz*.5;if(inAreaXZ(pox,poz))continue;
         const gi=groundAt(pix,piz,y0+.6,.1);if(Math.abs(gi-y0)>.8||blockedAt(pix,piz,gi,.3,1.6)||!inArea(pix,gi,piz))continue;if(blockedAt(ax_?v:t,ax_?t:v,gi,.25,1.6))continue;
         if(gateHas(ax_?v:t,ax_?t:v,gi))continue;S_.push({t,y:gi})}}
     S_.sort((a,b)=>a.t-b.t);const used=new Array(S_.length).fill(false);
     for(let i=0;i<S_.length;i++){if(used[i])continue;const g=[S_[i]];used[i]=true;for(let j=i+1;j<S_.length;j++){if(used[j])continue;const l=g[g.length-1];if(S_[j].t-l.t>.9)break;if(Math.abs(S_[j].y-l.y)<.7&&Math.abs(S_[j].y-g[0].y)<.7){g.push(S_[j]);used[j]=true}}
       const q0=g[0].t-.5,q1=g[g.length-1].t+.5,y=Math.min(...g.map(e=>e.y));if(ax_)areaWall(v,q0,v,q1,y);else areaWall(q0,v,q1,v,y)}}}
function areaBuild(def){
  AREA={def,r:def.r,x:[],meshes:[],gates:[]};
  if(def.sp&&window.VESPERA_DATA){const D=VESPERA_DATA;for(const sp of D.spirals||[])if(sp.f===1){
    if(def.sp===1){AREA.x.push({x:sp.x,z:sp.z,r:sp.r+.3,y0:D.F[1]+.3,y1:99});continue}
    // boca do caracol: barreira do mastro até fora do corrimão, entre o 2º e o 3º degrau (os 2 primeiros ficam livres, ninguém fica preso no pé da escada)
    const a=2/(sp.n_/sp.turns)*Math.PI*2,ux=Math.sin(a),uz=Math.cos(a);areaWall(sp.x+ux*sp.rm,sp.z+uz*sp.rm,sp.x+ux*(sp.r+.15),sp.z+uz*(sp.r+.15),D.F[1]);
    AREA.x.push({x:sp.x,z:sp.z,r:sp.r+.3,y0:D.F[1]+1.2,y1:99})}}
  const N=NAV.nodes,M0=NAV.main,ins=N.map(n=>n.c===M0&&inArea(n.x,n.y,n.z)),st=NAV.st;
  // 1) passagens: ligações da rede dos bots que saem da área
  const edge=[],loc=[];
  const cross=(n,bx,by,bz,drop)=>{if(drop)by=n.y;if(inAreaXZ(bx,bz)){loc.push({ax:n.x,ay:n.y,az:n.z,bx,by,bz});return}
    let best=null;for(const r of AREA.r){if(!(n.x>=r[0]&&n.x<=r[2]&&n.z>=r[1]&&n.z<=r[3]))continue;
      for(const [k,v] of [[0,r[0]],[2,r[2]],[1,r[1]],[3,r[3]]]){const ax_=k===0||k===2,pa=ax_?n.x:n.z,pb=ax_?bx:bz;if((pa-v)*(pb-v)>0)continue;const t=(v-pa)/((pb-pa)||1e-6),q=ax_?n.z+(bz-n.z)*t:n.x+(bx-n.x)*t;
        const p_=ax_?{x:v,z:q}:{x:q,z:v};if(inAreaXZ(p_.x+(ax_?(bx>n.x?.01:-.01):0),p_.z+(ax_?0:(bz>n.z?.01:-.01))))continue;if(!best||t<best.t)best={t,ax:ax_,v,q,y:Math.min(n.y,by)}}}
    if(best)edge.push(best)};
  for(const n of N){if(!ins[n.i])continue;for(const j of n.nb.concat(n.drop!=null?[n.drop]:[]))if(!ins[j]){const m=N[j];cross(n,m.x,m.y,m.z)}
    // beirada: do lado não tem ponto da rede, não tem parede e embaixo já é fora da área
    for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const px=n.x+dx*st,pz=n.z+dz*st,l=NAV.grid.get((n.ix+dx)+','+(n.iz+dz));if(l&&l.some(m=>Math.abs(m.y-n.y)<1.2))continue;
      let blk=false;for(const t of [.35,.65,1])if(blockedAt(n.x+dx*st*t,n.z+dz*st*t,n.y,.22,1.2)){blk=true;break}if(blk)continue;const g=groundAt(px,pz,n.y+.3,.3);if(g>n.y-.6||g<-50)continue;if(!inArea(px,g,pz))cross(n,px,g,pz,1)}}
  // 2) passagens na borda dos retângulos: uma barreira reta por trecho aberto
  const grp=new Map();for(const e of edge){const k=(e.ax?'x':'z')+e.v+'|'+Math.round(e.y/2.5);if(!grp.has(k))grp.set(k,[]);grp.get(k).push(e)}
  for(const L of grp.values()){L.sort((a,b)=>a.q-b.q);let s0=0;for(let i=1;i<=L.length;i++){if(i<L.length&&L[i].q-L[i-1].q<st*1.6)continue;const seg=L.slice(s0,i);s0=i;
    const q0=seg[0].q-.7,q1=seg[seg.length-1].q+.7,y=Math.min(...seg.map(e=>e.y)),e=seg[0];
    if(e.ax)areaWall(e.v,q0,e.v,q1,y);else areaWall(q0,e.v,q1,e.v,y)}}
  // 2b) vãos da borda que a rede dos bots não cruza
  areaSeal(N.filter(n=>ins[n.i]));AREA.t0=time;
  // 3) passagens dentro do retângulo (escada para o andar proibido, caracol, beirada): barreira atravessada no caminho
  const used=new Array(loc.length).fill(false);
  for(let i=0;i<loc.length;i++){if(used[i])continue;const cl=[loc[i]];used[i]=true;
    for(let k=0;k<cl.length;k++)for(let j=0;j<loc.length;j++){if(used[j])continue;const a=cl[k],b=loc[j];if(Math.hypot((a.ax+a.bx)/2-(b.ax+b.bx)/2,(a.az+a.bz)/2-(b.az+b.bz)/2)<1.6&&Math.abs(a.ay-b.ay)<1.5){used[j]=true;cl.push(b)}}
    let dx=0,dz=0,cx=0,cz=0;for(const c of cl){const L_=Math.hypot(c.bx-c.ax,c.bz-c.az)||1;dx+=(c.bx-c.ax)/L_;dz+=(c.bz-c.az)/L_;cx+=(c.ax+c.bx)/2;cz+=(c.az+c.bz)/2}
    const dl=Math.hypot(dx,dz)||1;dx/=dl;dz/=dl;cx/=cl.length;cz/=cl.length;const px=-dz,pz=dx;let s0=0,s1=0;for(const c of cl){const s_=((c.ax+c.bx)/2-cx)*px+((c.az+c.bz)/2-cz)*pz;s0=Math.min(s0,s_);s1=Math.max(s1,s_)}
    s0-=.75;s1+=.75;const y=Math.min(...cl.map(c=>Math.min(c.ay,c.by)));areaWall(cx+px*s0,cz+pz*s0,cx+px*s1,cz+pz*s1,y)}
  // pontos da rede encostados numa barreira (menos de 0,6 m) ficam de fora: parado ali o boneco seria empurrado (QA N-11)
  for(const n of N){if(!ins[n.i])continue;for(const g of AREA.gates){if(n.y<g.y-1||n.y>g.top)continue;const L=Math.hypot(g.bx-g.ax,g.bz-g.az),ux=(g.bx-g.ax)/L,uz=(g.bz-g.az)/L,t=clamp((n.x-g.ax)*ux+(n.z-g.az)*uz,0,L);if(Math.hypot(g.ax+ux*t-n.x,g.az+uz*t-n.z)<.6){ins[n.i]=false;break}}}
  // 4) rede dos bots só dentro da área (o maior pedaço ligado)
  const segX=(a,b,g)=>{const d1=(g.bx-g.ax)*(a.z-g.az)-(g.bz-g.az)*(a.x-g.ax),d2=(g.bx-g.ax)*(b.z-g.az)-(g.bz-g.az)*(b.x-g.ax),d3=(b.x-a.x)*(g.az-a.z)-(b.z-a.z)*(g.ax-a.x),d4=(b.x-a.x)*(g.bz-a.z)-(b.z-a.z)*(g.bx-a.x);return d1*d2<0&&d3*d4<0};
  const cut=(a,b)=>AREA.gates.some(g=>Math.max(a.y,b.y)>g.y-1&&Math.min(a.y,b.y)<g.top&&segX(a,b,g));
  for(const n of N){n.nb=n.nb.filter(j=>ins[j]&&!cut(n,N[j]));if(n.drop!=null&&!ins[n.drop])n.drop=null}
  let best=-1,bestN=0,c=0;for(const n of N)n.c=-1;
  for(const n of N){if(n.c>=0||!ins[n.i])continue;const q=[n];n.c=c;let k=0;while(q.length){const a=q.pop();k++;for(const j of a.nb){const m=N[j];if(m.c<0&&ins[j]){m.c=c;q.push(m)}}}if(k>bestN){bestN=k;best=c}c++}
  NAV.main=best;NAV.mainNodes=N.filter(n=>n.c===best);
  // 5) nascimentos: espalhados, no chão de verdade, longe das barreiras
  const okN=NAV.mainNodes.filter(n=>!n.low&&!n.gr&&!blockedAt(n.x,n.z,n.y,.65,1.8)&&ceilAt(n.x,n.z,n.y,.3)-n.y>2.3&&Math.abs(groundAt(n.x,n.z,n.y+.3,.3)-n.y)<.05&&
    AREA.gates.every(g=>{const L=Math.hypot(g.bx-g.ax,g.bz-g.az),ux=(g.bx-g.ax)/L,uz=(g.bz-g.az)/L,t=clamp((n.x-g.ax)*ux+(n.z-g.az)*uz,0,L);return Math.abs(n.y-g.y)>3||Math.hypot(g.ax+ux*t-n.x,g.az+uz*t-n.z)>3}));
  const pool=okN.length>=6?okN:NAV.mainNodes,sp=[];
  if(pool.length){let cx=0,cz=0;for(const n of pool){cx+=n.x;cz+=n.z}cx/=pool.length;cz/=pool.length;let f0=pool[0],fd=1e9;for(const n of pool){const d=Math.hypot(n.x-cx,n.z-cz);if(d<fd){fd=d;f0=n}}
    const far=n=>Math.min(...sp.map(q=>Math.hypot(q.x-n.x,(q.y-n.y)*2,q.z-n.z)));let cur=f0;
    // o primeiro fica longe do centro (ponta da área); depois sempre o mais longe de todos os já escolhidos
    sp.push(cur);let fz=-1;for(const n of pool){const d=far(n);if(d>fz){fz=d;cur=n}}sp.length=0;sp.push(cur);
    while(sp.length<AREA_SPAWNS&&sp.length<pool.length){let bn=null,bd=-1;for(const n of pool){const d=far(n);if(d>bd){bd=d;bn=n}}if(!bn||bd<2)break;sp.push(bn)}}
  SPAWNS=sp.map(n=>({x:n.x,y:n.y,z:n.z}));if(NAV.mainNodes.length){AREA.cx=NAV.mainNodes.reduce((a,n)=>a+n.x,0)/NAV.mainNodes.length;AREA.cz=NAV.mainNodes.reduce((a,n)=>a+n.z,0)/NAV.mainNodes.length}TSPAWNS=[SPAWNS.slice(),SPAWNS.slice()];
  for(const f of fighters)f._safe=null;
}
// começo da partida: no X1 os dois pontos mais longe entre si e sem se ver; no Todos contra todos, sempre o mais longe de todos os já usados
function arenaStartSpots(){const P=fighters.filter(f=>f===me||f.kind==='bot'),S_=SPAWNS;if(S_.length<2)return;const eye=q=>new T.Vector3(q.x,q.y+1.5,q.z),D=(a,b)=>Math.hypot(a.x-b.x,(a.y-b.y)*1.5,a.z-b.z);
  let best=null,bs=-1e9;for(let i=0;i<S_.length;i++)for(let j=i+1;j<S_.length;j++){const s_=D(S_[i],S_[j])-(los(eye(S_[i]),eye(S_[j]))?100:0);if(s_>bs){bs=s_;best=[i,j]}}
  const used=Math.random()<.5?[S_[best[0]],S_[best[1]]]:[S_[best[1]],S_[best[0]]];
  while(used.length<P.length){let bq=null,bd=-1e9;for(const q of S_){if(used.includes(q))continue;let md=1e9,sn=0;for(const u of used){md=Math.min(md,D(q,u));if(los(eye(q),eye(u)))sn++}const v=md-sn*15;if(v>bd){bd=v;bq=q}}if(!bq)break;used.push(bq)}
  P.forEach((f,i)=>{f._forceSp=used[i%used.length]})}
// virado para o lado mais aberto que não seja o do inimigo
function arenaFace(f){if(!AREA)return;const o=new T.Vector3(f.pos.x,f.pos.y+1.5,f.pos.z),en=fighters.filter(e=>e!==f&&e.alive&&enemyOf(f,e));let best=f.yaw,bv=-1e9;
  for(let k=0;k<16;k++){const a=k/16*Math.PI*2,d=new T.Vector3(-Math.sin(a),0,-Math.cos(a)),L=Math.min(25,rayWorld(o,d,25));let v=L;
    for(const e of en){const dx=e.pos.x-f.pos.x,dz=e.pos.z-f.pos.z,dl=Math.hypot(dx,dz)||1;const c=(d.x*dx+d.z*dz)/dl;if(c>.5&&dl<45)v-=30*c}if(v>bv){bv=v;best=a}}f.yaw=best}
function areaTick(){if(!AREA)return;
  if(!AREA.sealed&&time>(AREA.t0||0)+1&&!Object.values(KPF.st).includes(1)){AREA.sealed=1;const n0=AREA.gates.length;areaSeal(NAV.mainNodes);const G2=AREA.gates.slice(n0);
    if(G2.length){const sx=(a,b,g)=>{const d1=(g.bx-g.ax)*(a.z-g.az)-(g.bz-g.az)*(a.x-g.ax),d2=(g.bx-g.ax)*(b.z-g.az)-(g.bz-g.az)*(b.x-g.ax),d3=(b.x-a.x)*(g.az-a.z)-(b.z-a.z)*(g.ax-a.x),d4=(b.x-a.x)*(g.bz-a.z)-(b.z-a.z)*(g.bx-a.x);return d1*d2<0&&d3*d4<0};
      for(const n of NAV.nodes)n.nb=n.nb.filter(j=>{const m=NAV.nodes[j];return !G2.some(g=>Math.max(n.y,m.y)>g.y-1&&Math.min(n.y,m.y)<g.top&&sx(n,m,g))})}}const k=.5+Math.sin(time*3)*.08;for(const m of AREA.meshes){m.material.opacity=k;if(m.material.map)m.material.map.offset.y=(time*.15)%1}
  for(const f of fighters){if(!f.alive||f.kind==='remote')continue;if(inArea(f.pos.x,f.pos.y,f.pos.z)){if(f.ground&&!f.mantle)(f._safe||(f._safe=new T.Vector3())).copy(f.pos);continue}
    // saiu por teleporte, portal, corda...: volta para o último lugar seguro
    if(f.pull){if(f.pull.line)scene.remove(f.pull.line);f.pull=null}
    const sp=f._safe||SPAWNS[0];if(sp){f.pos.set(sp.x,sp.y,sp.z);f.vy=0;f.ground=true}if(f===me&&time-(f._areaMsg||0)>2){f._areaMsg=time;sub('Limite da área',1.2)}}}
// dentro do moveFighter: tenta deslizar pela borda; se não der, volta
function areaClamp(f,ax,ay,az){if(inArea(f.pos.x,f.pos.y,f.pos.z))return;
  if(inArea(ax,f.pos.y,f.pos.z)){f.pos.x=ax;return}if(inArea(f.pos.x,f.pos.y,az)){f.pos.z=az;return}
  if(f.pos.y<ay-.01&&f._safe){f.pos.copy(f._safe)}else if(inArea(ax,ay,az))f.pos.set(ax,ay,az);else return;
  f.vy=Math.min(f.vy,0);if(f.pos.y<=ay+.01){f.vy=0;f.ground=true}if(f===me&&time-(f._areaMsg||0)>2){f._areaMsg=time;sub('Limite da área',1.2)}}

/* =================== personagens =================== */
const QB={armR:'UpperArmR',armL:'UpperArmL',lowR:'LowerArmR',lowL:'LowerArmL'};
const TS_A={idle:'Idle',walk:'Walk',run:'Run',jump:'Jump',death:'Death',duck:'Duck',atk:'Punch',throw:'Punch'};
const KB={armR:'arm-right',armL:'arm-left'},KA={idle:'idle',walk:'walk',run:'sprint',jump:'jump',death:'die',duck:'crouch',atk:'attack-melee-right',throw:'pick-up'};
const TS_GUNS=['AK','GrenadeLauncher','Knife_1','Knife_2','Pistol','Revolver','Revolver_Small','RocketLauncher','ShortCannon','Shotgun','Shovel','SMG','Sniper','Sniper_2'];
const ts=(name,f)=>({name,kind:'gltf',file:'models/toonshooter/characters/'+f+'.gltf',height:1.95,turn:Math.PI,bones:QB,anim:TS_A,hide:TS_GUNS});
const kn=(name,f)=>({name,kind:'gltf',file:'models/kenney/mini-characters/character-'+f+'.glb',height:1.85,turn:Math.PI,bones:KB,anim:KA,armDown:true});
const CHARS={
  ninja:{name:'Ninja',kind:'proc',color:0x3d434d},
  soldado:ts('Soldado','Character_Soldier'),
  mercenario:ts('Mercenário','Character_Enemy'),
  hazmat:ts('Hazmat','Character_Hazmat'),
  recruta:kn('Recruta','soldier'),
  cavaleiro:kn('Cavaleiro','knight'),
  alien:kn('Alien','alien'),
  zumbi:kn('Zumbi','zombie'),
  robozinho:kn('Robozinho','robot'),
  operario:kn('Operário','worker'),
  ana:kn('Ana','female-a'),
  leo:kn('Léo','male-b'),
  agente:{name:'Agente',kind:'proc',color:0x6a2a2a,visor:0xffbf3c},
  sold1:{name:'Soldado Nível 1',kind:'parts',file:'models/tripo/sold1.glb',height:1.9},
  sold2:{name:'Soldado Nível 2',kind:'parts',file:'models/tripo/sold2.glb',height:1.9},
  sold3:{name:'Soldado Nível 3',kind:'parts',file:'models/tripo/sold3.glb',height:1.9},
  sold4:{name:'Soldado Nível 4',kind:'parts',file:'models/tripo/sold4.glb',height:1.9,rot:Math.PI*1.5},
  sold5:{name:'Soldado Nível 5',kind:'parts',file:'models/tripo/sold5.glb',height:1.9},
  alien1:{name:'Alienígena Nível 1',kind:'parts',file:'models/tripo/alien1.glb',height:1.9},
  alien2:{name:'Alienígena Nível 2',kind:'parts',file:'models/tripo/alien2.glb',height:1.9},
  alien3:{name:'Alienígena Nível 3',kind:'parts',file:'models/tripo/alien3.glb',height:1.9},
  alien4:{name:'Alienígena Nível 4',kind:'parts',file:'models/tripo/alien4.glb',height:1.9},
  alien5:{name:'Alienígena Nível 5',kind:'parts',file:'models/tripo/alien5.glb',height:1.9},
  robo:{name:'Robô',kind:'gltf',file:'models/robot.glb',height:1.95,turn:Math.PI,bones:QB,anim:{idle:'Idle',walk:'Walking',run:'Running',jump:'Jump',death:'Death'}}
};
const CHAR_IDS=Object.keys(CHARS);
// dois lados, como soldados contra alienígenas: azul (time 1) e vermelho (time 0). Cada lado libera os seus pelo nível.
const RED_SIDE=['alien1','alien2','alien3','alien4','alien5'],BLUE_SIDE=['sold1','sold2','sold3','sold4','sold5'],PLAY_CHARS=BLUE_SIDE.concat(RED_SIDE);
const sideOf=id=>RED_SIDE.includes(id)?'r':'b';
if(RED_SIDE.includes(S.char)){S.charR=S.char;S.char='sold1'}
if(!BLUE_SIDE.includes(S.char))S.char='sold1';if(!RED_SIDE.includes(S.charR))S.charR='alien1';if(S.side!=='r')S.side='b';
const baseChar=()=>S.side==='r'?S.charR:S.char;
const charSideMode=()=>teamMode()&&!['zombi','infec','coop'].includes(G.mode);
// no modo bomba: quem ataca é alienígena, quem defende é soldado (troca junto quando os times trocam de lado).
// Exceção: no Nácar (nave alienígena) quem ataca são os soldados e quem defende são os aliens.
const atkSide=()=>(G.map||mapName)==='nacar'?'b':(G.map||mapName)==='ruptura'?'r':'r';   // Ruptura: aliens atacam, soldados defendem
function sideChar(f,t){if(!charSideMode()||t<0||f.kind==='remote'||f.zombie)return;const as=atkSide(),sd=G.mode==='bomba'?(t===(ZR.atk||0)?as:as==='r'?'b':'r'):t===0?'r':'b';let want;
  if(f===me)want=sd==='r'?S.charR:S.char;else{if(sideOf(f.char)===sd&&f.char!=='zumbi')return;const L=PLAY_CHARS.filter(id=>sideOf(id)===sd);want=L[Math.floor(Math.random()*L.length)]}
  if(want&&f.char!==want){f.char=want;rebuildModel(f)}}
const gltfLoader=T.GLTFLoader?new T.GLTFLoader():null;
function ensureChar(id){
  const C=CHARS[id];if(C&&C.rig&&rigFor(id)){rigEnsure(id);return}if(!C||(C.kind!=='gltf'&&C.kind!=='parts')||!gltfLoader||C.loading)return;C.loading=true;
  gltfLoader.load(C.file,g=>{if(C.kind==='parts'){prepParts(C,g);for(const f of fighters)if(f.char===id&&f.model.type!=='parts')rebuildModel(f);return}C.src=g;const bb=new T.Box3().setFromObject(g.scene);C.scale=C.height/Math.max(.01,bb.max.y-bb.min.y);C.minY=bb.min.y;
    if(C.armDown){g.scene.updateMatrixWorld(true);C.axes={};const q=new T.Quaternion();for(const k in C.bones){const b=g.scene.getObjectByName(C.bones[k]);if(b){b.getWorldQuaternion(q);const wp=b.getWorldPosition(new T.Vector3());C.axes[k]=new T.Vector3(Math.sign(wp.x)||1,0,0).applyQuaternion(q.invert()).normalize()}}}
    if(C.hide)for(const n of C.hide){const o=g.scene.getObjectByName(n);if(o)o.visible=false}
    g.scene.traverse(o=>{if(o.isMesh){o.frustumCulled=false;if(o.material&&o.material.map)o.material.map.encoding=T.sRGBEncoding}});
    for(const f of fighters)if(f.char===id&&f.model.type!=='gltf')rebuildModel(f);
  },undefined,()=>{C.failed=true});
}
const ghostMat=Basic(0x39e6ff,Object.assign({opacity:.32},ADD));
function weaponParts(arm,mat){
  const {trim,dark,visor}=mat,add=(geo,m,x,y,z,p)=>{const me=new T.Mesh(geo,m);me.position.set(x,y,z);p.add(me);return me};
  const sword=new T.Group();arm.add(sword);
  add(boxGeo(.08,.22,.08),dark,0,-.44,0,sword);add(boxGeo(.3,.05,.13),trim,0,-.56,0,sword);const blade=add(boxGeo(.05,1.05,.15),Basic(0x39e6ff),0,-1.1,0,sword);
  sword.visible=false;
  return {guns:{},tips:{sword:new T.Object3D()},sword,melee:{},arm,blade};
}
// a arma do pacote tem o cano para -X e o topo para +Y; no braço o "para frente" é -Y
const GUN_Q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(0,1,0),new T.Vector3(0,0,-1),new T.Vector3(-1,0,0)));
function procGun(kind){
  const g=new T.Group(),wood=M(0x7a4e2e,{roughness:.8}),dark=M(0x2b2f36,{metalness:.5}),str=Basic(0xe8e0c8);
  if(kind==='bow'){const R=.42,arc=2.3,t=new T.Mesh(new T.TorusGeometry(R,.022,6,18,arc),wood);t.rotation.z=Math.PI-arc/2;t.position.x=R*.75;g.add(t);
    const sx=R*.75-R*Math.cos(arc/2),sy=R*Math.sin(arc/2);const s_=new T.Mesh(boxGeo(.008,sy*2,.008),str);s_.position.x=R*.75+sx*0;s_.position.x=R*.75-R*Math.cos(arc/2);g.add(s_);
    const ar=new T.Mesh(boxGeo(.7,.012,.012),M(0x9a7a4a));ar.position.x=-.05;g.add(ar);const tp=new T.Mesh(new T.ConeGeometry(.025,.07,6),dark);tp.rotation.z=Math.PI/2;tp.position.x=-.43;g.add(tp)}
  else{const st=new T.Mesh(boxGeo(.62,.07,.06),wood);g.add(st);const lb=new T.Mesh(boxGeo(.05,.04,.66),dark);lb.position.x=-.24;g.add(lb);
    const s1=new T.Mesh(boxGeo(.008,.008,.6),str);s1.position.x=-.12;g.add(s1);const bo=new T.Mesh(boxGeo(.36,.015,.015),M(0x9a9a9a));bo.position.set(-.2,.045,0);g.add(bo);
    const gr=new T.Mesh(boxGeo(.06,.14,.05),wood);gr.position.set(.12,-.09,0);g.add(gr);const sc=new T.Mesh(new T.CylinderGeometry(.025,.025,.16,8),dark);sc.rotation.z=Math.PI/2;sc.position.set(.02,.08,0);g.add(sc)}
  return g;
}
/* ---- armas do soldado (modelos feitos na Tripo, recortados no Blender) ----
   u,v: posição na arma (-.5 a .5 da largura e da altura). grip: onde a mão segura. tip: altura do cano.
   mag: pente (nome do pedaço, onde encaixa, se fica escondido dentro do cabo). rl: jeito de recarregar */
const SMD={
  pistola:{grip:[-.3,-.22],tip:.2,mag:{n:'pistola_mag',at:[-.34,-.5],hide:1},rl:'mag'},
  silenciosa:{grip:[-.33,-.2],tip:.3,mag:{n:'silenciosa_mag',at:[-.37,-.5],hide:1},rl:'mag'},
  mini:{grip:[-.25,-.2],tip:.2,mag:{n:'mini_mag',at:[-.3,-.5],hide:1},rl:'mag'},
  revolver:{grip:[-.33,-.28],tip:.15,rl:'rev'},
  granadeira:{grip:[-.3,-.28],tip:.1,rl:'break'},
  pump:{grip:[-.18,-.25],tip:.25,rl:'pump',pump:1},
  auto12:{grip:[-.26,-.2],tip:.2,mag:{n:'auto12_mag',at:[.06,-.36]},rl:'mag'},
  uzi:{grip:[-.28,-.2],tip:.2,mag:{n:'uzi_mag',at:[-.27,-.52]},rl:'mag'},
  p90:{grip:[-.15,-.18],tip:.1,mag:{n:'p90_mag',at:[.06,.39]},rl:'mag'},
  // parte 2: fuzis, metralhadoras e snipers
  semi:{f:2,n:'w0',grip:[-.27,-.2],tip:.1,mag:{n:'w0_mag',at:[.04,-.45]},rl:'mag'},
  fuzil2x:{f:2,n:'w2',grip:[-.27,-.25],tip:.1,mag:{n:'w2_mag',at:[-.05,-.48]},rl:'mag'},
  m4:{f:2,n:'w4',grip:[-.18,-.3],tip:.1,mag:{n:'w4_mag',at:[.05,-.45]},rl:'mag'},
  lmg:{f:2,n:'w6',grip:[-.27,-.2],tip:.2,mag:{n:'w6_mag',at:[0,-.45]},rl:'mag'},
  thompson:{f:2,n:'w7',grip:[-.33,-.3],tip:.05,mag:{n:'w7_mag',at:[0,-.42]},rl:'mag'},
  minigun:{f:2,n:'w9',grip:[-.1,-.1],tip:0,rl:'heavy'},
  boltsn:{f:2,n:'w1',grip:[-.3,-.25],tip:.1,mag:{n:'w1_mag',at:[-.1,-.32]},rl:'mag',bolt:1},
  hunt:{f:2,n:'w3',grip:[-.18,-.15],tip:.15,rl:'shells',bolt:1},
  awm:{f:2,n:'w5',grip:[-.25,-.2],tip:.1,mag:{n:'w5_mag',at:[-.05,-.32]},rl:'mag',bolt:1},
  svd:{f:2,n:'w8',grip:[-.22,-.3],tip:.1,mag:{n:'w8_mag',at:[-.05,-.38]},rl:'mag'},
  // parte 3: granadas (equipamentos)
  g_gren:{f:3,n:'w5'},g_fire:{f:3,n:'w4'},g_smoke:{f:3,n:'w3'},g_flash:{f:3,n:'w2'},g_sticky:{f:3,n:'w6'}
};
// lado alienígena: mesmas armas, outro estilo (arquivos 4, 5 e 6). Usa as medidas da arma do soldado.
{const A1={pistola:['w0','w2'],pump:['w1'],auto12:['w3','w3_mag'],silenciosa:['w4','w5'],mini:['w6','w8'],uzi:['w7','w10'],revolver:['w9'],p90:['w11','w13'],granadeira:['w12']};
 for(const k in A1){const D=SMD[k],[n,mg]=A1[k];SMD['a_'+k]=Object.assign({},D,{f:4,n,mag:D.mag&&mg?Object.assign({},D.mag,{n:mg}):null})}
 for(const k of ['semi','fuzil2x','m4','lmg','thompson','minigun','boltsn','hunt','awm','svd']){const D=SMD[k];SMD['a_'+k]=Object.assign({},D,{f:5,mag:D.mag?Object.assign({},D.mag):null})}
 const G={gren:'w4',fire:'w5',smoke:'w3',flash:'w2',sticky:'w6'};for(const k in G)SMD['a_g_'+k]={f:6,n:G[k]}}
const smKey=(side,key)=>side==='r'&&SMD['a_'+key]?'a_'+key:key;
const SMF={files:{1:'models/armas/soldado1.glb',2:'models/armas/soldado2.glb',3:'models/armas/soldado3.glb',4:'models/armas/alien1.glb',5:'models/armas/alien2.glb',6:'models/armas/alien3.glb'},nodes:{},st:{},wait:{}};
function smLoad(fi,cb){fi=fi||1;if(SMF.st[fi]===2){cb();return}(SMF.wait[fi]=SMF.wait[fi]||[]).push(cb);if(SMF.st[fi])return;SMF.st[fi]=1;
  const done=()=>{SMF.st[fi]=2;for(const f of SMF.wait[fi])f();SMF.wait[fi]=[]};
  gltfLoader.load(SMF.files[fi],g=>{g.scene.traverse(o=>{if(o.isMesh&&o.name.startsWith('w_')){o.geometry.computeBoundingBox();smoothNormals(o.geometry);if(o.material.map)o.material.map.encoding=T.sRGBEncoding;o.material.metalness=Math.min(o.material.metalness||0,.3);SMF.nodes[fi+':'+o.name.slice(2)]=o}});done()},undefined,done)}
// monta a arma: o cabo fica na origem e o cano aponta para -x, igual às armas antigas
// fp: cópia para a primeira pessoa (rig fase 2): luneta vazada, lente transparente, ponto luminoso preso à lente e encaixes (anim.userData.gs)
// R08: quanto descer/subir o carregador para encostar na carcaça (entra 20% da altura dele); 0 se já está encaixado
const MAGSEAT={};
function magSeat(ck,G,Mg,at,w,hh){if(MAGSEAT[ck]!=null)return MAGSEAT[ck];G.computeBoundingBox();Mg.computeBoundingBox();const P=G.attributes.position,mb=Mg.boundingBox,mw=mb.max.x-mb.min.x,mh=mb.max.y-mb.min.y,md=mb.max.z-mb.min.z,cx=at[0]*w,cy=at[1]*hh,up=at[1]>0;
  let near=up?-1e9:1e9;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);if(Math.abs(x-cx)<mw*.3&&Math.abs(z)<md){if(!up&&y>cy)near=Math.min(near,y);if(up&&y<cy)near=Math.max(near,y)}}
  let dy=0;if(Math.abs(near)<1e8){const gap=up?(cy-mh/2)-near:near-(cy+mh/2);if(gap>-mh*.2)dy=(up?-1:1)*(gap+mh*.2)}return MAGSEAT[ck]=dy}
function smBuild(key,len,tip,fp,seat){const D=SMD[key],anim=new T.Group(),wrap=new T.Group();anim.add(wrap);wrap.rotation.y=Math.PI;anim.userData.sm=key;anim.userData.wrap=wrap;
  const fi=D.f||1;smLoad(fi,()=>{const src=SMF.nodes[fi+':'+(D.n||key)];if(!src)return;const bb=src.geometry.boundingBox,w=bb.max.x-bb.min.x,hh=bb.max.y-bb.min.y,k=len/w;wrap.scale.setScalar(k);
    let geo=src.geometry;const mat=src.material.clone();if(fp){const gs=gsockBuild(key,anim,wrap,w,hh,k,src,fp);if(gs.hollow){geo=gs.hollow;mat.side=T.DoubleSide}}
    const m=new T.Mesh(geo,mat);m.position.set(-D.grip[0]*w,-D.grip[1]*hh,0);wrap.add(m);m.userData.c0=null;anim.userData.body=m;
    if(tip){tip.position.set(-(.5-D.grip[0])*w*k,(D.tip-D.grip[1])*hh*k,0)}
    if(D.mag&&SMF.nodes[fi+':'+D.mag.n]){const mm=new T.Mesh(SMF.nodes[fi+':'+D.mag.n].geometry,src.material.clone());const home=new T.Vector3((D.mag.at[0]-D.grip[0])*w,(D.mag.at[1]-D.grip[1])*hh,0);
      // rig fase 3 (R08): o carregador encaixa na carcaça (antes ficava suspenso embaixo em várias armas); só no Soldado 1/Alien 1 com a animação nova
      if(seat||fp){const dy=magSeat(fi+':'+(D.n||key),src.geometry,mm.geometry,D.mag.at,w,hh);home.y+=dy;anim.userData.magSeat=dy}
      if(window.__magTint){const c=window.__magTint[key.replace(/^a_/,'')];if(c!=null){mm.material.color.set(c);mm.userData.tint=c}}   // só para o teste de identidade (cores temporárias)
      mm.position.copy(home);wrap.add(mm);anim.userData.mag=mm;anim.userData.magHome=home;anim.userData.magH=hh;const mb=mm.geometry.boundingBox;if(mb){anim.userData.magGH=(mb.max.y-mb.min.y);anim.userData.magGW=(mb.max.x-mb.min.x)}}
    anim.userData.ready=true});
  return anim}
// pose de recarga (k de 0 a 1) para cada jeito: devolve giro, posição e o pente
function rlPose(rl,k){const o={roll:0,pitch:0,dx:0,dy:0,out:0,inn:0};const e=x=>x<0?0:x>1?1:x,io=e(k/.15)*(1-e((k-.85)/.15));
  if(rl==='mag'){o.roll=.55*io;o.pitch=-.15*io;o.out=e((k-.15)/.3);o.inn=k<.45?-1:1-e((k-.45)/.25);if(k>.72&&k<.86)o.dy=Math.sin((k-.72)/.14*Math.PI)*.025}
  else if(rl==='rev'){o.roll=1.25*io;o.pitch=-.35*io;const n=k>.25&&k<.8?((k-.25)/.55*6)%1:0;o.dy=n?Math.sin(n*Math.PI)*.012:0;if(k>.82&&k<.92)o.roll+=Math.sin((k-.82)/.1*Math.PI)*.5}
  else if(rl==='pump'){o.roll=.45*io;o.pitch=-.1*io;const n=k>.15&&k<.78?((k-.15)/.63*5)%1:0;o.dy=n?Math.sin(n*Math.PI)*.015:0;if(k>.8&&k<.95)o.dx=Math.sin((k-.8)/.15*Math.PI)*.07}
  else if(rl==='shells'){o.roll=.5*io;o.pitch=-.12*io;const n=k>.15&&k<.8?((k-.15)/.65*5)%1:0;o.dy=n?Math.sin(n*Math.PI)*.012:0;if(k>.82&&k<.95)o.dx=Math.sin((k-.82)/.13*Math.PI)*.05}
  else if(rl==='heavy'){o.roll=.3*io;o.pitch=.35*io;if(k>.35&&k<.6)o.dy=-Math.sin((k-.35)/.25*Math.PI)*.08;if(k>.75&&k<.9)o.dy=Math.sin((k-.75)/.15*Math.PI)*.04}
  else if(rl==='break'){const d=e((k-.08)/.17)*(1-e((k-.72)/.12));o.pitch=.9*d;o.roll=.2*io;if(k>.84&&k<.95)o.dy=Math.sin((k-.84)/.11*Math.PI)*.02}
  return o}
// aplica a pose na arma montada (vale para primeira e terceira pessoa)
function smAnim(anim,f,W_){if(!anim||!anim.userData.sm)return;const D=SMD[anim.userData.sm];let p={roll:0,pitch:0,dx:0,dy:0,out:0,inn:0};
  if(f.reload>0){const R=W_.reload*((f.fx&&f.fx.rel)||1);p=rlPose(D.rl,clamp(1-f.reload/R,0,1))}
  else if(D.bolt&&f.cycT>0){const c=clamp(1-f.cycT/.6,0,1),sn=Math.sin(c*Math.PI);p.roll=.3*sn;p.pitch=-.12*sn;p.dy=-.02*sn}
  else if(D.pump&&f.cycT>0){const c=1-f.cycT/.5;p.dx=Math.sin(clamp(c,0,1)*Math.PI)*.07;p.roll=.15*Math.sin(clamp(c,0,1)*Math.PI)}
  anim.rotation.set(p.roll,0,p.pitch);anim.position.set(p.dx,p.dy,0);
  const mm=anim.userData.mag;if(mm){const H=anim.userData.magH||.1,hm=anim.userData.magHome;
    if(f.reload>0&&p.out>0&&p.inn<0){mm.visible=p.out<.95;mm.position.set(hm.x,hm.y-p.out*H*2.2,hm.z)}
    else if(f.reload>0&&p.inn>=0){mm.visible=true;mm.position.set(hm.x,hm.y-p.inn*H*2.2,hm.z)}
    else{mm.position.copy(hm);mm.visible=!D.mag.hide||f.reload>0}}}
function ensureGun(h,k){
  if(h.guns[k])return h.guns[k];const W_=WEAP[k];
  const g=new T.Group();g.position.set(0,-.5,-.05);g.quaternion.copy(GUN_Q);g.visible=false;h.arm.add(g);
  const tip=new T.Object3D();tip.position.set(-W_.len*.8,.05,0);g.add(tip);h.guns[k]=g;h.tips[k]=tip;
  if(W_.proc){g.add(procGun(W_.proc));tip.position.set(-.45,.02,0);skinGun(g,h.gskin);return g}
  if(W_.sm){const sk=smKey(h.side,W_.sm),a=smBuild(sk,W_.len,tip,0,h.type==='rig');g.add(a);h.smA=h.smA||{};h.smA[k]=a;
    if(W_.dualSm){const gl=new T.Group();gl.position.set(0,-.5,-.05);gl.quaternion.copy(GUN_Q);gl.visible=false;h.arms[0].add(gl);h.dualLs=h.dualLs||{};h.dualLs[k]=gl;const a2=smBuild(sk,W_.len);gl.add(a2);h.smA[k+'_L']=a2}
    return g}
  if(k==='dual'&&!h.dualL){const gl=new T.Group();gl.position.set(0,-.5,-.05);gl.quaternion.copy(GUN_Q);gl.visible=false;h.arms[0].add(gl);h.dualL=gl;prop(GUNS+'Pistol.gltf',0,0,0,{parent:gl,raw:true,keep:true,w:W_.len,onload:()=>skinGun(gl,h.gskin)})}
  prop(GUNS+W_.model+'.gltf',0,0,0,{parent:g,raw:true,keep:true,w:W_.len,onload:(m,_g,src,sc)=>{tip.position.set(src.bb.min.x*sc,(src.bb.max.y*.35)*sc,0);skinGun(g,h.gskin);if(W_.flame)m.traverse(o=>{if(o.isMesh&&!o.userData.c0){o.material=o.material.clone();o.material.color.lerp(new T.Color(0xd04a1a),.45)}});
    if(W_.cat==='fuzil'){const rd=new T.Group();const bx=new T.Mesh(boxGeo(.13,.075,.07),M(0x22262d,{metalness:.6}));const gl=new T.Mesh(boxGeo(.015,.05,.05),Basic(0xff3030));gl.position.x=-.07;rd.add(bx,gl);rd.position.set((src.bb.min.x*.45+src.bb.max.x*.55)*sc,src.bb.max.y*sc+.03,0);g.add(rd)}}});
  return g;
}
function ensureMelee(h,k){
  if(h.melee[k])return h.melee[k];const M_=MELEE[k];
  const g=new T.Group();g.position.set(0,-.48,0);g.rotation.x=Math.PI;g.visible=false;h.arm.add(g);h.melee[k]=g;
  prop(GUNS+M_.model+'.gltf',0,0,0,{parent:g,raw:true,keep:true,h:M_.len});
  return g;
}
function makeProc(C,ghost){
  const g=new T.Group(),body=new T.Group();g.add(body);g.rotation.order='YXZ';
  const mat=(c,o)=>ghost?ghostMat:M(c,o);
  const add=(geo,m,x,y,z,p)=>{const me=new T.Mesh(geo,m);me.position.set(x,y,z);(p||body).add(me);return me};
  const armor=mat(C.color),dark=mat(0x22262d),trim=mat(0x707b8c,{metalness:.55,roughness:.4}),visor=ghost?ghostMat:Basic(C.visor||0x39e6ff),wood=mat(0x6b4a2a);
  const legs=[],arms=[];
  for(const s of [-1,1]){const p=new T.Group();p.position.set(s*.16,.56,0);body.add(p);add(boxGeo(.24,.5,.26),dark,0,-.25,0,p);add(boxGeo(.27,.14,.36),trim,0,-.5,-.04,p);legs.push(p)}
  add(boxGeo(.62,.6,.42),armor,0,.86,0);add(boxGeo(.66,.13,.46),trim,0,.6,0);add(boxGeo(.42,.42,.22),dark,0,.92,.3);
  add(new T.SphereGeometry(.47,18,14),dark,0,1.55,0);add(boxGeo(.6,.18,.12),visor,0,1.55,-.4);add(boxGeo(.09,.3,.76),armor,0,1.92,.02);
  for(const s of [-1,1]){const p=new T.Group();p.position.set(s*.41,1.08,0);body.add(p);add(boxGeo(.2,.5,.2),armor,0,-.22,0,p);add(boxGeo(.27,.2,.27),trim,0,0,0,p);arms.push(p)}
  const W_=weaponParts(arms[1],{trim,dark,visor,wood});
  const jet=add(new T.ConeGeometry(.13,.6,8),ghost?ghostMat:Basic(0x6fe6ff,Object.assign({opacity:.85},ADD)),0,.45,.32);jet.rotation.x=Math.PI;jet.visible=false;
  return Object.assign({type:'proc',g,body,legs,arms,jet,armor},W_);
}
function makeGltf(C){
  const g=new T.Group(),body=new T.Group(),inner=T.SkeletonUtils.clone(C.src.scene);g.add(body);g.rotation.order='YXZ';inner.scale.setScalar(C.scale);inner.position.y=-C.minY*C.scale;inner.rotation.y=C.turn||0;body.add(inner);
  const mixer=new T.AnimationMixer(inner),acts={};
  for(const k in C.anim){const clip=C.src.animations.find(a=>a.name===C.anim[k]);if(clip){const a=mixer.clipAction(clip);if(k==='death'||k==='jump'||k==='atk'||k==='throw'){a.setLoop(T.LoopOnce);a.clampWhenFinished=true}acts[k]=a}}
  const bones={};for(const k in C.bones)bones[k]=inner.getObjectByName(C.bones[k]);
  const arms=[0,1].map(i=>{const p=new T.Group();p.position.set(i?.36:-.36,1.08,-.05);body.add(p);return p});
  const dark=M(0x22262d),trim=M(0x707b8c,{metalness:.55,roughness:.4}),visor=Basic(0x39e6ff),wood=M(0x6b4a2a);
  const W_=weaponParts(arms[1],{trim,dark,visor,wood});
  const jet=new T.Mesh(new T.ConeGeometry(.13,.6,8),Basic(0x6fe6ff,Object.assign({opacity:.85},ADD)));jet.position.set(0,.55,.32);jet.rotation.x=Math.PI;jet.visible=false;body.add(jet);
  if(acts.idle)acts.idle.play();
  return Object.assign({type:'gltf',axes:C.axes||{},g,body,inner,mixer,acts,cur:'idle',bones,legs:null,arms,jet,armor:null},W_);
}
// personagem feito de peças (modelos do Tripo): capacete, corpo e pernas separados
// luz suave: vértices no mesmo lugar dividem a mesma normal (as quinas acima de 55° continuam marcadas)
function smoothNormals(geo,deg){if(!geo||!geo.attributes.position||geo.userData.smooth)return;geo.userData.smooth=1;const pos=geo.attributes.position,N=pos.count,idx=geo.index?geo.index.array:null,tri=idx?idx.length/3:N/3,cosT=Math.cos((deg||55)*Math.PI/180);
  const fn=new Float32Array(tri*3),vf=[];for(let i=0;i<N;i++)vf.push(null);const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),e1=new T.Vector3(),e2=new T.Vector3();
  const key=i=>Math.round(pos.getX(i)*1e4)+','+Math.round(pos.getY(i)*1e4)+','+Math.round(pos.getZ(i)*1e4),K=new Map();
  for(let t=0;t<tri;t++){const i0=idx?idx[t*3]:t*3,i1=idx?idx[t*3+1]:t*3+1,i2=idx?idx[t*3+2]:t*3+2;a.fromBufferAttribute(pos,i0);b.fromBufferAttribute(pos,i1);c.fromBufferAttribute(pos,i2);e1.subVectors(b,a);e2.subVectors(c,a);e1.cross(e2);fn[t*3]=e1.x;fn[t*3+1]=e1.y;fn[t*3+2]=e1.z;
    for(const i of [i0,i1,i2]){const k=key(i);let L=K.get(k);if(!L){L=[];K.set(k,L)}L.push(t);(vf[i]=vf[i]||[]).push(t)}}
  const out=new Float32Array(N*3);for(let i=0;i<N;i++){const own=vf[i];if(!own)continue;let rx=0,ry=0,rz=0;for(const t of own){rx+=fn[t*3];ry+=fn[t*3+1];rz+=fn[t*3+2]}const rl=Math.hypot(rx,ry,rz)||1;rx/=rl;ry/=rl;rz/=rl;
    let sx=0,sy=0,sz=0;for(const t of K.get(key(i))){const x=fn[t*3],y=fn[t*3+1],z=fn[t*3+2],l=Math.hypot(x,y,z)||1;if((x*rx+y*ry+z*rz)/l>=cosT){sx+=x;sy+=y;sz+=z}}const l=Math.hypot(sx,sy,sz)||1;out[i*3]=sx/l;out[i*3+1]=sy/l;out[i*3+2]=sz/l}
  geo.setAttribute('normal',new T.BufferAttribute(out,3))}
function prepParts(C,g){
  g.scene.updateMatrixWorld(true);const P={};
  g.scene.traverse(o=>{if(o.isMesh){const geo=o.geometry.clone();geo.applyMatrix4(o.matrixWorld);P[o.name]={geo,mat:o.material}}});
  const bb=new T.Box3();for(const k in P){P[k].geo.computeBoundingBox();bb.union(P[k].geo.boundingBox)}
  const cx=(bb.min.x+bb.max.x)/2,cz=(bb.min.z+bb.max.z)/2,sc=C.height/Math.max(.01,bb.max.y-bb.min.y);
  for(const k in P){const geo=P[k].geo;geo.translate(-cx,-bb.min.y,-cz);geo.scale(sc,sc,sc);geo.rotateY(Math.PI+(C.rot||0));geo.computeBoundingBox();geo.computeBoundingSphere();smoothNormals(geo)}
  const mat=(P.corpo||Object.values(P)[0]).mat;if(mat.map)mat.map.encoding=T.sRGBEncoding;mat.metalness=Math.min(mat.metalness==null?0:mat.metalness,.3);mat.roughness=Math.max(mat.roughness==null?1:mat.roughness,.45);
  if(!P.pernas){splitParts(C,Object.values(P)[0].geo,mat);return}
  const lg=P.pernas.geo,hip=lg.boundingBox.max.y*.92,idx=lg.index.array,pos=lg.attributes.position.array,L=[],R=[];
  for(let i=0;i<idx.length;i+=3){const x=(pos[idx[i]*3]+pos[idx[i+1]*3]+pos[idx[i+2]*3])/3;(x<0?L:R).push(idx[i],idx[i+1],idx[i+2])}
  const leg=a=>{const g2=new T.BufferGeometry();for(const k in lg.attributes)g2.setAttribute(k,lg.attributes[k].clone());g2.setIndex(a);g2.translate(0,-hip,0);return g2};
  const cb=P.corpo.geo.boundingBox;
  C.parts={mat,head:P.capacete.geo,body:P.corpo.geo,legL:leg(L),legR:leg(R),hip,shoulder:cb.min.y+(cb.max.y-cb.min.y)*.58,half:Math.max(.3,(cb.max.x-cb.min.x)/2*.8)};C.src=true;
}
// modelo de uma peça só: corta em cabeça, corpo, braços e pernas pela posição
function splitParts(C,geo,mat){
  const H=C.height,bb=geo.boundingBox,hw=Math.max(bb.max.x,-bb.min.x),armX=hw*.5,hip=H*.37,neck=H*.62,sh=H*.54;
  const idx=geo.index?geo.index.array:[...Array(geo.attributes.position.count).keys()],pos=geo.attributes.position.array,B={head:[],body:[],armL:[],armR:[],legL:[],legR:[]};
  for(let i=0;i<idx.length;i+=3){const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3,cx=(pos[a]+pos[b]+pos[c])/3,cy=(pos[a+1]+pos[b+1]+pos[c+1])/3;
    const ax=Math.abs(cx),k=cy>neck&&ax<armX*1.4?'head':ax>armX&&cy>H*.2&&cy<sh+H*.06?(cx<0?'armL':'armR'):cy<hip?(cx<0?'legL':'legR'):'body';B[k].push(idx[i],idx[i+1],idx[i+2])}
  const part=(a,dx,dy)=>{const g2=new T.BufferGeometry();for(const k in geo.attributes)g2.setAttribute(k,geo.attributes[k].clone());g2.setIndex(a);g2.translate(-dx,-dy,0);return g2};
  C.parts={mat,head:part(B.head,0,0),body:part(B.body,0,0),legL:part(B.legL,0,hip),legR:part(B.legR,0,hip),armL:part(B.armL,-armX,sh),armR:part(B.armR,armX,sh),hip,shoulder:sh,half:armX};C.src=true;
}
function makeParts(C){
  const P=C.parts,g=new T.Group(),body=new T.Group(),vis=new T.Group();g.add(body);body.add(vis);g.rotation.order='YXZ';
  const m_=P.mat.clone(),mk=geo=>{const m=new T.Mesh(geo,m_);m.frustumCulled=false;return m};
  const torso=new T.Group();vis.add(torso);torso.add(mk(P.body));
  // cabeça gira em volta do pescoço (antes girava em volta dos pés e, deitado, ia parar 1 m acima do corpo)
  if(P.neckY==null){const ps=P.head.attributes.position,ix=P.head.index;let mn=1e9;if(ix)for(let i=0;i<ix.count;i++)mn=Math.min(mn,ps.getY(ix.getX(i)));else for(let i=0;i<ps.count;i++)mn=Math.min(mn,ps.getY(i));P.neckY=mn<1e8?mn:C.height*.62}const neckY=P.neckY,head=new T.Group();head.position.y=neckY;const hm_=mk(P.head);hm_.position.y=-neckY;head.add(hm_);torso.add(head);
  const kneeY=-P.hip*.5,shins=[];
  const cut=(geo,up)=>{const idx=geo.index?geo.index.array:[...Array(geo.attributes.position.count).keys()],pos=geo.attributes.position.array,L=[];
    for(let i=0;i<idx.length;i+=3){const cy=(pos[idx[i]*3+1]+pos[idx[i+1]*3+1]+pos[idx[i+2]*3+1])/3;if((cy>=kneeY)===up)L.push(idx[i],idx[i+1],idx[i+2])}
    const g2=new T.BufferGeometry();for(const k in geo.attributes)g2.setAttribute(k,up?geo.attributes[k]:geo.attributes[k].clone());g2.setIndex(L);if(!up)g2.translate(0,-kneeY,0);g2.computeBoundingSphere();return g2};
  const legs=[P.legL,P.legR].map(geo=>{const q=new T.Group();q.position.y=P.hip;vis.add(q);
    if(!P._legCut)P._legCut=new Map();let c=P._legCut.get(geo);if(!c){c=[cut(geo,true),cut(geo,false)];P._legCut.set(geo,c)}
    q.add(mk(c[0]));const sh=new T.Group();sh.position.y=kneeY;sh.add(mk(c[1]));q.add(sh);shins.push(sh);return q});
  const arms=[0,1].map(i=>{const q=new T.Group();q.position.set(i?P.half:-P.half,P.shoulder,P.armL?0:-.12);body.add(q);if(P.armL)q.add(mk(i?P.armR:P.armL));return q});
  const dark=M(0x22262d),trim=M(0x707b8c,{metalness:.55,roughness:.4}),visor=Basic(0x39e6ff),wood=M(0x6b4a2a);
  const W_=weaponParts(arms[1],{trim,dark,visor,wood});
  const jet=new T.Mesh(new T.ConeGeometry(.13,.6,8),Basic(0x6fe6ff,Object.assign({opacity:.85},ADD)));jet.position.set(0,.6,.32);jet.rotation.x=Math.PI;jet.visible=false;body.add(jet);
  return Object.assign({type:'parts',g,body,legs,shins,arms,jet,armor:null,inner:vis,head,torso},W_);
}
/* ---- personagens com esqueleto (rig fase 1: Soldado 1 e Alien 1) ----
   Modelo com o esqueleto padrão (tools/rig, nomes Mixamo) + uma biblioteca de animações compartilhada
   (models/rig/anims_padrao.glb, carregada uma vez). Um AnimationMixer por personagem, com duas camadas:
   pernas (Hips, Spine e pernas: locomoção por direção e velocidade) e tronco (arma, mira, tiro, recarga, faca).
   Por cima, ajustes por código: mira independente (coluna/pescoço/cabeça seguem a mira), inclinação nas curvas
   e na aceleração, jetpack inclinando, reação ao tiro. S.rigAnim=false (Configurações) ou ?anim=velha na URL
   volta para o sistema antigo por recortes. */
const RIG={file:'models/rig/anims_padrao.glb',src:null,st:0,wait:[],
  low:new Set(['Hips','Spine','LeftUpLeg','LeftLeg','LeftFoot','LeftToeBase','RightUpLeg','RightLeg','RightFoot','RightToeBase']),
  // [loop, camada (f=corpo todo, l=pernas, u=tronco), duração, velocidade sem escorregar (m/s), fase do pé esquerdo à frente]
  meta:{"Idle":[1,"f",2.5,0,0],"Walk_F":[1,"l",1.3333,0.483,0.0],"Walk_B":[1,"l",1.3333,0.483,0.4],"Walk_L":[1,"l",1.3333,0.498,0.0],"Walk_R":[1,"l",1.3333,0.477,0.0],"Jog_F":[1,"l",0.9333,1.317,0.9286],"Jog_B":[1,"l",0.9333,1.317,0.5],"Jog_L":[1,"l",0.9333,1.266,0.9286],"Jog_R":[1,"l",0.9333,1.259,0.9286],"Sprint_F":[1,"l",0.6667,2.183,0.85],"Crouch_Idle":[1,"l",2.9333,0,0],"Crouch_F":[1,"l",2.0,0.448,0.0],"Crouch_B":[1,"l",2.0,0.448,0.3667],"Crouch_L":[1,"l",2.0,0.399,0.0167],"Crouch_R":[1,"l",2.0,0.385,0.0],"Jump_Start":[0,"l",1.0,0,0],"Jump_Loop":[1,"l",2.5,0,0],"Jump_Land":[0,"l",1.2667,0,0],"Slide_Start":[0,"l",0.8333,0,0],"Slide":[1,"l",2.0,0,0],"Death":[0,"f",2.4,0,0],"Hit":[0,"u",0.3333,0,0],"Roll":[0,"f",1.4667,0,0],"Jet_Idle":[1,"l",1.6,0,0],"Jet_F":[1,"l",1.6,0,0],"Jet_B":[1,"l",1.6,0,0],"Jet_L":[1,"l",1.6,0,0],"Jet_R":[1,"l",1.6,0,0],"Stop":[0,"l",0.5,0,0],"Start":[0,"l",0.3333,0,0],"Prone_Idle":[1,"l",1.0,0,0],"Prone_Crawl":[1,"l",1.2,1.2,0],"Rifle_Hold":[1,"u",3.0,0,0],"Pistol_Hold":[1,"u",3.0,0,0],"Rifle_Shoot":[0,"u",0.2667,0,0],"Pistol_Shoot":[0,"u",0.2667,0,0],"Rifle_Reload":[0,"u",2.0,0,0],"Pistol_Reload":[0,"u",1.6667,0,0],"Pistol_Idle":[1,"u",1.6667,0,0],"Knife":[0,"u",1.5333,0,0],"Throw":[0,"u",1.3333,0,0],"Punch":[0,"u",0.8667,0,0],"Zombie_Arms":[1,"u",1.3333,0,0],"TPose":[0,"f",0.0333,0,0]},
  upAlso:['Idle','Walk_F','Jog_F','Sprint_F','Jump_Loop','Jump_Start','Crouch_Idle','Crouch_F','Slide'],
  stat:{ms:0,n:0,frames:0,updates:0}};
// rig fase 5: os 10 personagens com esqueleto (o kind:'parts' antigo continua como reserva para ?anim=velha)
for(const id of ['sold1','sold2','sold3','sold4','sold5','alien1','alien2','alien3','alien4','alien5'])if(CHARS[id])CHARS[id].rig='models/rig/'+id+'_rig.glb';
// deitado: quanto o corpo afundava no chão (medido na pele de cada um, em metros) e quanto o joelho entrava no chão ajoelhado (agachado parado)
{const PRL={sold1:.07,sold2:.1,sold3:.1,sold4:.03,sold5:.11,alien1:.15,alien2:.28,alien3:.23,alien4:.19,alien5:.05},KNL={sold1:.12,sold3:.03,sold4:.12,sold5:.03,alien1:.03,alien5:.05};
  for(const id in PRL)if(CHARS[id]){CHARS[id].prL=PRL[id];CHARS[id].knL=KNL[id]||0}}
// braços da 1ª pessoa emprestados do nível 1 do mesmo lado (braços colados na arma, capa ou tentáculos atrapalham o recorte)
for(const id of ['sold2','sold4','alien5'])if(CHARS[id])CHARS[id].fpAlt=1;
const rigOn=()=>S.rigAnim!==false&&!/[?&]anim=velha/.test(location.search);
const rigFor=id=>{const C=CHARS[id];return !!(C&&C.rig&&!C.rigFail&&rigOn()&&gltfLoader)};
function rigLoadAnims(cb){if(RIG.st>=2){cb();return}RIG.wait.push(cb);if(RIG.st)return;RIG.st=1;const t0=performance.now();
  const fin=st=>{RIG.st=st;RIG.loadMs=Math.round(performance.now()-t0);const w=RIG.wait;RIG.wait=[];for(const f of w)f()};
  gltfLoader.load(RIG.file,g=>{RIG.src=g;fin(2)},undefined,()=>fin(3))}
function rigEnsure(id){const C=CHARS[id];if(C.rigSrc||C.rigLoading)return;C.rigLoading=true;const t0=performance.now();let g0=null,fail=false;
  const back=()=>{C.rigFail=true;C.rigLoading=false;ensureChar(id);rigRebuild(id)};
  const done=()=>{if(fail||!g0||RIG.st<2)return;if(RIG.st===3){fail=true;back();return}prepRig(C,g0);C.rigMs=Math.round(performance.now()-t0);C.rigLoading=false;rigRebuild(id)};
  gltfLoader.load(C.rig,g=>{g0=g;done()},undefined,()=>{fail=true;back()});rigLoadAnims(done)}
function rigRebuild(id){const L=new Set(fighters);if(typeof me!=='undefined')L.add(me);if(typeof twin!=='undefined')L.add(twin);for(const f of L)if(f.char===id)rebuildModel(f)}
function prepRig(C,g){
  const sc=g.scene;sc.updateMatrixWorld(true);
  sc.traverse(o=>{if(o.isMesh){o.frustumCulled=false;const m=o.material;if(m.map)m.map.encoding=T.sRGBEncoding;m.metalness=Math.min(m.metalness==null?0:m.metalness,.3);m.roughness=Math.max(m.roughness==null?1:m.roughness,.45)}});
  const bb=new T.Box3().setFromObject(sc);C.rigScale=C.height/Math.max(.01,bb.max.y-bb.min.y);C.rigMinY=bb.min.y;
  // trilhas compartilhadas: só a posição do quadril muda (escala pela altura da perna de cada personagem)
  const A=RIG.src.scene;A.updateMatrixWorld(true);const hC=sc.getObjectByName('Hips'),hA=A.getObjectByName('Hips'),wy=o=>o.getWorldPosition(new T.Vector3()).y;
  const k=wy(sc.getObjectByName('LeftUpLeg'))/Math.max(.01,wy(A.getObjectByName('LeftUpLeg'))),rc=hC.position,ra=hA.position;
  const bones=new Set();sc.traverse(o=>{if(o.isBone)bones.add(o.name)});C.rigMissing=[];C.rigClips={};
  for(const clip of RIG.src.animations){const all=[],lo=[],up=[];
    for(const t of clip.tracks){const bn=t.name.split('.')[0];if(!bones.has(bn)){if(!C.rigMissing.includes(bn))C.rigMissing.push(bn);continue}let tt=t;
      if(t.name==='Hips.position'){const v=t.values.slice();for(let i=0;i<v.length;i+=3){v[i]=rc.x+(v[i]-ra.x)*k;v[i+1]=rc.y+(v[i+1]-ra.y)*k;v[i+2]=rc.z+(v[i+2]-ra.z)*k}tt=new T.VectorKeyframeTrack(t.name,t.times,v)}
      all.push(tt);(RIG.low.has(bn)?lo:up).push(tt)}
    C.rigClips[clip.name]={lo:new T.AnimationClip(clip.name+'_lo',clip.duration,lo),up:new T.AnimationClip(clip.name+'_up',clip.duration,up)}}
  if(C.rigMissing.length)console.warn('rig: ossos que faltam em',C.name,C.rigMissing);
  C.apLegK=k;   // Animação+: perna do personagem / perna da biblioteca (a passada sem escorregar encolhe junto)
  apPrep(C,Object.keys(CHARS).find(k=>CHARS[k]===C),sc);
  C.rigSrc=g}
function makeRig(C){
  const g=new T.Group(),body=new T.Group();g.add(body);g.rotation.order='YXZ';
  const inner=T.SkeletonUtils.clone(C.rigSrc.scene);inner.scale.setScalar(C.rigScale);inner.position.y=-C.rigMinY*C.rigScale;inner.rotation.y=Math.PI;body.add(inner);
  const B={};inner.traverse(o=>{if(o.isBone)B[o.name]=o;if(o.isMesh)o.frustumCulled=false});
  const mixer=new T.AnimationMixer(inner),L={},U={},M=RIG.meta;
  const mk=(clip,n)=>{const a=mixer.clipAction(clip);a.setLoop(M[n][0]?T.LoopRepeat:T.LoopOnce,Infinity);a.clampWhenFinished=true;a.timeScale=0;a.w=0;a.enabled=false;a.setEffectiveWeight(0);a.play();return a};
  for(const n in C.rigClips){const m=M[n];if(!m)continue;if(m[1]!=='u')L[n]=mk(C.rigClips[n].lo,n);if(m[1]!=='l'||RIG.upAlso.includes(n))U[n]=mk(C.rigClips[n].up,n)}
  const arms=[0,1].map(()=>{const q=new T.Group();body.add(q);return q});
  const dark=M_(0x22262d),trim=M_(0x707b8c,{metalness:.55,roughness:.4}),visor=Basic(0x39e6ff),wood=M_(0x6b4a2a);
  const W_=weaponParts(arms[1],{trim,dark,visor,wood});
  const jet=new T.Mesh(new T.ConeGeometry(.13,.6,8),Basic(0x6fe6ff,Object.assign({opacity:.85},ADD)));jet.position.set(0,.6,.32);jet.rotation.x=Math.PI;jet.visible=false;body.add(jet);
  // pontos de encaixe presos aos ossos (chapéu na cabeça, asas nas costas), na mesma posição do sistema antigo
  g.updateMatrixWorld(true);const sock=(bn,y,z)=>{const b=B[bn],s=new T.Object3D();if(!b)return null;b.add(s);const w=new T.Vector3(0,y,z);s.position.copy(b.worldToLocal(w));s.quaternion.copy(b.getWorldQuaternion(new T.Quaternion()).invert());return s};
  const H=C.height,q0={};for(const bn of RIG_LEGB)if(B[bn])q0[bn]=B[bn].quaternion.clone();
  const h=Object.assign({type:'rig',q0,g,body,inner,mixer,L,U,B,arms,jet,armor:null,legs:null,
    socks:{hat:sock('Head',H-.08,0),wing:sock('Spine2',H*.56,.3),hbH:(()=>{const c=rigHeadC(C,inner);return sock('Head',c[0],c[1])})()},
    rs:{ph:0,t:0,spd:0,vx:0,vz:0,lx:NaN,lz:0,air:0,airMax:0,landT:9,jumpT:9,stopT:9,startT:9,shotT:9,hitT:9,thrT:9,slT:9,deadT:0,peak:0,yaw:null,yawRate:0,acc:0,lean:0,leanX:0,hitAx:new T.Vector3(1,0,0),hitK:0,fcd:0,hp:100,thrN:0,acc_dt:0,skip:0,alive:true,ground:true}},W_);
  return h}
const M_=(c,o)=>M(c,o);
// centro da cabeça de cada personagem na pose de origem (média dos vértices presos ao osso da cabeça), para a caixa de acerto da cabeça
function rigHeadC(C,inner){if(C.hbHead)return C.hbHead;let y0=9,y1=-9,z0=9,z1=-9;const v=new T.Vector3();
  try{inner.traverse(m=>{if(!m.isSkinnedMesh||!m.geometry.attributes.skinIndex)return;const P=m.geometry.attributes.position,si=m.geometry.attributes.skinIndex,sw=m.geometry.attributes.skinWeight,hb=m.skeleton.bones.findIndex(b=>b.name==='Head');if(hb<0)return;
    for(let i=0;i<P.count;i++){if(si.getX(i)!==hb||sw.getX(i)<.5)continue;v.fromBufferAttribute(P,i).applyMatrix4(m.matrixWorld);y0=Math.min(y0,v.y);y1=Math.max(y1,v.y);z0=Math.min(z0,v.z);z1=Math.max(z1,v.z)}})}catch(e){}
  C.hbHead=y1>y0?[(y0+y1)/2,(z0+z1)/2,(y1-y0)/2,(z1-z0)/2]:[C.height*.8,0,.38,.4];return C.hbHead}
// caixas de acerto que seguem o corpo: guarda (no espaço do boneco) o centro da cabeça, do peito e dos joelhos depois da pose final
const _hbM=new T.Matrix4();
function rigHB(f,h){const B=h.B,s=h.socks&&h.socks.hbH;if(!s||!B.Spine2||!B.LeftLeg||!B.RightLeg)return;
  const sp=B.Spine1,col=!!(sp&&sp.scale.x<.5),iz=h.inner.position.z;if(col){sp.scale.setScalar(1);h.inner.position.z=0}   // 1ª pessoa: o tronco fica escondido (escala mínima); mede como os outros veem
  h.g.updateMatrixWorld(true);_hbM.copy(h.g.matrixWorld).invert();
  const o=h.hb||(h.hb={p:[new T.Vector3(),new T.Vector3(),new T.Vector3()],t:-9});
  o.p[0].setFromMatrixPosition(s.matrixWorld).applyMatrix4(_hbM);o.p[1].setFromMatrixPosition(B.Spine2.matrixWorld).applyMatrix4(_hbM);
  o.p[2].setFromMatrixPosition(B.LeftLeg.matrixWorld).add(_rv.setFromMatrixPosition(B.RightLeg.matrixWorld)).multiplyScalar(.5).applyMatrix4(_hbM);o.p[2].y+=.03;
  o.t=time;if(col){sp.scale.setScalar(.001);h.inner.position.z=iz;h.g.updateMatrixWorld(true)}}
const RIG_LEGB=['LeftUpLeg','LeftLeg','LeftFoot','RightUpLeg','RightLeg','RightFoot'];
function rigW(set,tg,dt,rate){let sum=0;const k=Math.min(1,dt*rate);for(const n in set){const a=set[n],t=tg[n]||0;a.w+=(t-a.w)*k;if(!t&&a.w<.003)a.w=0;sum+=a.w}
  for(const n in set){const a=set[n],w=sum>1e-4?a.w/sum:0;a.enabled=w>.002;if(a.enabled)a.setEffectiveWeight(w)}}
const _rq=new T.Quaternion(),_rq2=new T.Quaternion(),_rq3=new T.Quaternion(),_rv=new T.Vector3(),_rv2=new T.Vector3(),_rv3=new T.Vector3(),_rm=new T.Matrix4(),_rE=new T.Euler();
// gira uma cadeia de ossos (cada um descendente do anterior) em torno de eixos do mundo, sem refazer as matrizes a cada osso
function rigChain(B,list){const cum=_rq3.identity();for(const [bn,d] of list){const b=B[bn];if(!b||!d)continue;b.parent.getWorldQuaternion(_rq);_rq.premultiply(cum);_rq2.copy(_rq).invert().multiply(d).multiply(_rq);b.quaternion.premultiply(_rq2);cum.premultiply(d)}}
// direção do deslize em relação para onde o boneco olha: 0 = frente, +PI/2 = direita, ±PI = trás
function slideAng(f){const s=f.slide;if(s&&s.a!=null)return s.a;let dx=s&&s.dx||0,dz=s&&s.dz||0;if(!dx&&!dz)return Math.atan2(f.vs||0,f.vf||1);const sy=Math.sin(f.yaw),cy=Math.cos(f.yaw);return Math.atan2(dx*cy-dz*sy,-dx*sy-dz*cy)}
const _upV=new T.Vector3(0,1,0);
const PRONE_EXT={on:true,s1:.2,s2:.25,n:.5,h:.75};
// deitado: os bonecos chibi têm cabeça e peito grandes; o corpo inclina um pouco (pés no chão, peito sobe) e sobe o resto, para não afundar no chão
function rigProneLift(f,k){const L=((CHARS[f.char]||{}).prL||0)*k,a=Math.min(L/.9,.2);return [a,Math.max(0,L-a*.9)]}
// deitado: se a cabeça (centro menos meia altura) ficaria dentro do chão, o pescoço levanta a cabeça (olhar para baixo deitado não enterra o rosto)
function rigProneHead(f,h){const s=h.socks&&h.socks.hbH,B=h.B,C=CHARS[f.char];if(!s||!B.Neck||!C||!C.hbHead)return;
  h.g.updateMatrixWorld(true);const hc=_rv.setFromMatrixPosition(s.matrixWorld),want=(C.hbHead[2]+C.hbHead[3])*.5*.92,hy=hc.y-f.pos.y;
  const L=Math.max(.15,_rv2.setFromMatrixPosition(B.Neck.matrixWorld).distanceTo(hc));let a=0;
  if(hy<want)a=Math.min(.9,(want-hy)/L);else return;
  h.body.getWorldQuaternion(_rq);const rt=_rv3.set(1,0,0).applyQuaternion(_rq);
  rigChain(B,[['Neck',new T.Quaternion().setFromAxisAngle(rt,a*.45)],['Head',new T.Quaternion().setFromAxisAngle(rt,a*.55)]])}
// agachado parado (ajoelhado): sobe o quadril para o joelho não entrar no chão; a perna de apoio volta o pé ao lugar (IK)
function rigKneel(f,h,w){const C=CHARS[f.char],B=h.B,L=(C&&C.knL||0)*w;if(L<.005||!B.Hips||!B.LeftLeg||!B.RightLeg)return;
  h.g.updateMatrixWorld(true);const kl=_rv.setFromMatrixPosition(B.LeftLeg.matrixWorld).y,kr=_rv.setFromMatrixPosition(B.RightLeg.matrixWorld).y,sd=kl<kr?'Right':'Left';
  const ft=new T.Vector3().setFromMatrixPosition(B[sd+'Foot'].matrixWorld);B.Hips.position.y+=L/Math.max(.01,h.inner.scale.y);h.g.updateMatrixWorld(true);apLegIK(h,sd,ft)}
function rigPose(f,h,dt){
  const R=h.rs,M=RIG.meta,L=h.L,U=h.U;
  // menos atualizações para quem está longe (a pose fica parada nos quadros pulados)
  R.acc_dt+=dt;const dc=typeof camera!=='undefined'?camera.position.distanceTo(f.pos):0,every=f===me||dc<25?1:dc<45?2:4;
  if(++R.skip<every&&R.alive===f.alive)return false;R.skip=0;dt=Math.min(R.acc_dt,.12);R.acc_dt=0;if(dt<=0)return false;
  const t0=performance.now();
  const apo=apOn(),apV=apo&&(f===me?h.inner.position.z<.1:dc<AP.near&&apVis(f));R.apNear=apV&&f.alive;R.apNearC=apV;   // Animação+: só perto e na tela
  // velocidade real (pelo deslocamento), suavizada: arrancada e freada rápidas
  if(isNaN(R.lx)){R.lx=f.pos.x;R.lz=f.pos.z}
  let dx=f.pos.x-R.lx,dz=f.pos.z-R.lz;R.lx=f.pos.x;R.lz=f.pos.z;if(dx*dx+dz*dz>25*dt*dt*16){dx=dz=0}
  const kv=Math.min(1,dt*9);R.vx+=(dx/dt-R.vx)*kv;R.vz+=(dz/dt-R.vz)*kv;const sp0=R.spd;R.spd=Math.hypot(R.vx,R.vz);const s=R.spd;
  R.acc+=(((s-sp0)/dt)-R.acc)*Math.min(1,dt*6);
  const sy=Math.sin(f.yaw),cy=Math.cos(f.yaw),vf=-R.vx*sy-R.vz*cy,vs=R.vx*cy-R.vz*sy;
  if(R.yaw===null)R.yaw=f.yaw;let dy=f.yaw-R.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));R.yaw=f.yaw;R.yawRate+=(dy/dt-R.yawRate)*Math.min(1,dt*8);
  // direção: 4 lóbulos (frente, trás, esquerda, direita) misturados pelos pesos = 8 direções e o meio-termo
  const an=Math.atan2(vs,vf);let wF=Math.max(0,Math.cos(an)),wB=Math.max(0,-Math.cos(an)),wR=Math.max(0,Math.sin(an)),wL=Math.max(0,-Math.sin(an));
  {const p=2;wF**=p;wB**=p;wR**=p;wL**=p;const sm=wF+wB+wR+wL||1;wF/=sm;wB/=sm;wR/=sm;wL/=sm}
  // estados e eventos
  if(f.alive&&!R.alive){R.deadT=0;R.landT=R.jumpT=R.stopT=R.startT=R.shotT=R.hitT=R.thrT=9;R.lx=NaN;R.dv=null;h.body.rotation.y=0;h.body.position.x=h.body.position.z=0;rigDropClear(h)}
  if(!f.alive&&R.alive){R.deadT=0;if(rigOn()){R.dv=rigDeathPick(f,h);rigDropGun(f,h,R.dv)}}R.alive=f.alive;
  const sl=f.alive&&f.slide&&f.slide.t>0;
  if(!f.ground&&!f.flying){if(R.ground&&(f.vy||0)>2)R.jumpT=0;R.air+=dt}else{if(!R.ground&&R.air>.2&&!f.flying)R.landT=0;if(f.ground)R.air=0}
  {const vyp=(f.pos.y-(R.apLy==null?f.pos.y:R.apLy))/dt;R.apLy=f.pos.y;if(!f.ground&&!f.flying)R.apFv=Math.max(R.apFv||0,-vyp);else{if(apo&&f.alive&&(R.apFv||0)>3.2)R.apLand={t:0,k:clamp((R.apFv-3.2)/9,0,1)};R.apFv=0}}   // Animação+: velocidade da queda
  if(f.flying)R.air=0;const air=!f.ground&&!f.flying&&(R.jumpT<9||R.air>.18);R.ground=f.ground||f.flying;
  if(sl&&R.slT>5)R.slT=0;if(!sl)R.slT=9;
  R.peak=Math.max(R.peak*Math.exp(-dt*1.5),s);
  if(f.ground&&!sl&&f.stance===0&&s<1.3&&R.peak>3.6&&R.stopT>.6){R.stopT=0;R.peak=0}
  if(f.ground&&f.stance===0&&s>1.6&&sp0<=1.6&&R.stopT>.4&&R.startT>.6)R.startT=0;
  if((f.fireCd||0)>R.fcd+.02&&f.cur==='prim')R.shotT=0;R.fcd=f.fireCd||0;
  if(f.hp<R.hp-.5&&f.alive){R.hitT=0;R.hitK=1;R.hitAx.set(Math.random()-.5,0,Math.random()-.5).normalize();if(apo)apHitStart(f,h,R)}R.hp=f.hp;
  if((f.thrN||0)!==R.thrN){R.thrN=f.thrN||0;R.thrT=0}
  // rig fase 2: deitar em sequência (joelhos, antebraços, quadril) e levantar (empurrão dos braços, perna entra sob o corpo)
  {const pr_=f.alive&&f.stance===2&&!sl&&!air&&!f.flying;if(pr_){if(!R.prT)R.prT=1e-4;R.prT+=dt;R.upT=9}else{if(R.prT>0)R.upT=0;R.prT=0;R.upT=(R.upT==null?9:R.upT)+dt}}
  for(const k of ['landT','jumpT','stopT','startT','shotT','hitT','thrT','slT'])R[k]+=dt;R.t+=dt;if(!f.alive)R.deadT+=dt;
  const lt={},ut={},loc=[];const add=(o,n,w)=>{if(w>1e-3)o[n]=(o[n]||0)+w};
  // ---- camada das pernas ----
  const mode=!f.alive?'dead':f.flying?'jet':sl?'slide':air?'air':f.stance===2?'prone':f.stance===1||(rigOn()&&bombActOf(f))?'crouch':'stand';   // fase 4: plantando/desarmando, agacha
  const loco=(pre,wMove,gaits)=>{for(const [g,w] of gaits){if(w<1e-3)continue;
      if(g==='Sprint'){add(lt,'Sprint_F',w*wF*wMove);const r=w*(1-wF)*wMove;add(lt,'Jog_B',r*wB/(1-wF||1));add(lt,'Jog_L',r*wL/(1-wF||1));add(lt,'Jog_R',r*wR/(1-wF||1));continue}
      add(lt,pre+g+'_F',w*wF*wMove);add(lt,pre+g+'_B',w*wB*wMove);add(lt,pre+g+'_L',w*wL*wMove);add(lt,pre+g+'_R',w*wR*wMove)}};
  const ramp=(x,a,b)=>clamp((x-a)/(b-a),0,1);
  let upLoco=0;
  if(mode==='dead'){const k=R.dv?R.dv.k:'tras';if(k==='frente'){add(lt,'Crouch_Idle',1-ramp(R.deadT,.12,.35));add(lt,'Prone_Idle',ramp(R.deadT,.12,.35))}else if(k==='colapso')add(lt,'Crouch_Idle',1);else add(lt,'Death',1)}
  else if(mode==='jet'){const m=ramp(s,.5,4);add(lt,'Jet_Idle',1-m);add(lt,'Jet_F',m*wF);add(lt,'Jet_B',m*wB);add(lt,'Jet_L',m*wL);add(lt,'Jet_R',m*wR)}
  else if(mode==='slide'){R.slA=slideAng(f);R.slBk=Math.abs(R.slA)>2.05;
    if(R.slBk){const t=R.slT;if(t<.1)add(lt,'Jump_Start',1);else if(t<.48)add(lt,'Jump_Loop',1);else{const k=ramp(t,.48,.62);add(lt,'Jump_Land',1-k*.4);add(lt,'Crouch_Idle',k*.4)}}  // para trás: impulso com um pulinho
    else{const k=ramp(R.slT,.12,.3);add(lt,'Slide_Start',1-k);add(lt,'Slide',k)}}
  else if(mode==='air'){const k=ramp(R.jumpT,.35,.6);if(R.jumpT<.6)add(lt,'Jump_Start',1-k);add(lt,'Jump_Loop',R.jumpT<.6?k:1)}
  else if(mode==='prone'){const m=ramp(s,.1,.6),kd=ramp(R.prT,.06,.32);add(lt,'Crouch_Idle',1-kd);add(lt,'Prone_Idle',(1-m)*kd);add(lt,'Prone_Crawl',m*kd)}
  else if(mode==='crouch'){const m=ramp(s,.15,.9);add(lt,'Crouch_Idle',1-m);add(lt,'Crouch_F',m*wF);add(lt,'Crouch_B',m*wB);add(lt,'Crouch_L',m*wL);add(lt,'Crouch_R',m*wR)}
  else{const m=ramp(s,.15,.8),wj=ramp(s,1.2,3.2),wsp=ramp(s,3.4,5.6);add(lt,'Idle',1-m);loco('',m,[['Walk',1-wj],['Jog',wj*(1-wsp)],['Sprint',wj*wsp]]);upLoco=1}
  // pulsos por cima (aterrissagem, frear, arrancar)
  let ov=null,ow=0,otime=0;
  if(mode==='stand'||mode==='crouch'){
    if(R.landT<.75){ov='Jump_Land';otime=.25+R.landT*1.3;ow=(1-ramp(R.landT,s>1?.18:.4,s>1?.35:.75))}
    else if(R.stopT<.5&&mode==='stand'){ov='Stop';otime=R.stopT;ow=Math.sin(Math.min(1,R.stopT/.5)*Math.PI)*.9+(R.stopT<.25?.1:0)}
    else if(R.startT<.33&&mode==='stand'){ov='Start';otime=R.startT;ow=Math.sin(R.startT/.33*Math.PI)*.75}}
  if(ov&&ow>0){for(const n in lt)lt[n]*=1-ow;lt[ov]=(lt[ov]||0)+ow}
  if(R.upT<.5&&(mode==='stand'||mode==='crouch')){const kc=1-ramp(R.upT,.14,.42);for(const n in lt)lt[n]*=1-kc;lt.Crouch_Idle=(lt.Crouch_Idle||0)+kc}
  rigW(L,lt,dt,mode==='dead'||mode==='air'||mode==='slide'?14:10);h.knK=L.Crouch_Idle&&L.Crouch_Idle.enabled?L.Crouch_Idle.getEffectiveWeight():0;
  // cadência: as passadas acompanham a velocidade real (fase única para todos os clipes de passo)
  let cyc=0,nat=0,wsum=0;for(const n in L){const a=L[n],m=M[n];if(a.w>0&&m[3]>0){cyc+=a.w*m[3]*m[2];nat+=a.w/m[2];wsum+=a.w}}
  if(wsum>0){cyc/=wsum;nat/=wsum;const sw_=R.apNear&&(mode==='stand'||mode==='crouch');if(sw_)cyc*=CHARS[f.char].apLegK||1;const c0=s/Math.max(.05,cyc);let cad=c0;
    if(sw_)cad=nat*Math.pow(Math.max(1e-3,c0/nat),.75);   // Animação+: passo menos apressado e passada mais longa (o pé estica até o ponto certo pela IK)
    cad=clamp(cad,nat*.6,3.0);R.apSW=sw_?clamp(c0/cad,.6,1.45):1;R.ph=(R.ph+dt*cad)%1;}
  for(const n in L){const a=L[n];if(!a.enabled)continue;const m=M[n];
    a.time=m[3]>0?((R.ph+m[4])%1)*m[2]:n==='Death'?Math.min(rigDeathClipT(R),m[2]-.001):n==='Jump_Start'?Math.min(.12+R.jumpT*1.5,m[2]-.001):n==='Jump_Land'?Math.min(otime,m[2]-.001):n==='Stop'||n==='Start'?Math.min(otime,m[2]-.001):n==='Slide_Start'?Math.min(R.slT*1.6,m[2]-.001):mode==='slide'&&R.slBk&&n==='Jump_Start'?Math.min(.15+R.slT*3,m[2]-.001):mode==='slide'&&R.slBk&&n==='Jump_Land'?Math.min((R.slT-.48)*2.2,m[2]-.001):(R.t*(n.startsWith('Jet')?1:1))%m[2]}
  // ---- camada do tronco ----
  const Wp=WEAP[f.prim]||{};let upClip=null,upTime=0;
  if(mode==='dead'){const k=R.dv?R.dv.k:'tras';if(k==='frente'||k==='colapso'){add(ut,'Hit',1-ramp(R.deadT,.1,.4));add(ut,'Idle',ramp(R.deadT,.1,.4))}else add(ut,'Death',1)}
  else if(f.zombie)add(ut,'Zombie_Arms',1);
  else if(f.cur==='prim'&&!(f.use&&f.use.place)){const pist=Wp.cat==='pist'||Wp.dualSm||f.prim==='dual';add(ut,pist?'Pistol_Hold':'Rifle_Hold',1);
    if(f.reload>0){const Rt=(Wp.shell&&f.shellRl?Wp.shell:Wp.reload||1)*((f.fx&&f.fx.rel)||1),k=clamp(1-f.reload/Rt,0,1);upClip=pist?'Pistol_Reload':'Rifle_Reload';upTime=k;ut[upClip]=6}
    else if(R.shotT<.27){upClip=pist?'Pistol_Shoot':'Rifle_Shoot';upTime=R.shotT/.27;ut[upClip]=3}}
  else{// faca/espada: braços balançam com a corrida
    if(upLoco){const sum=p=>['_F','_B','_L','_R'].reduce((x,d)=>x+(lt[p+d]||0),0);add(ut,'Idle',lt.Idle||0);add(ut,'Walk_F',sum('Walk'));add(ut,'Jog_F',sum('Jog'));add(ut,'Sprint_F',lt.Sprint_F||0);if(!Object.keys(ut).length)add(ut,'Idle',1)}
    else if(mode==='air')add(ut,'Jump_Loop',1);else if(mode==='slide')add(ut,'Slide',1);else add(ut,'Idle',1);
    if(f.swing>0){upClip='Knife';upTime=.18+.55*clamp(1-f.swing/swingDur(f),0,1);ut.Knife=8}}
  // rig fase 2: granada no meio da recarga (o jogo permite): o lançamento aparece e a recarga continua por baixo, com a peça encaixada
  if(f.alive&&R.thrT<.7&&(!upClip||(rigOn()&&/Reload$/.test(upClip)))){if(upClip)delete ut[upClip];upClip='Throw';upTime=.25+R.thrT/.7*.6;ut.Throw=6}
  if(f.alive&&R.hitT<.33&&!upClip){upClip='Hit';upTime=R.hitT/.33;ut.Hit=apo?.3:.8}
  rigW(U,ut,dt,upClip?20:12);
  for(const n in U){const a=U[n];if(!a.enabled)continue;const m=M[n];
    a.time=n===upClip?Math.min(upTime*m[2],m[2]-.001):n==='Death'?Math.min(rigDeathClipT(R),m[2]-.001):m[3]>0?((R.ph+m[4])%1)*m[2]:R.t%m[2]}
  h.mixer.update(dt);
  // rig fase 2: passada lateral mais curta e baixa (as botas subiam demais), pé de apoio mais firme
  {const lat=(wL+wR)*(mode==='stand'||mode==='crouch'?1:0)*ramp(s,.3,1.2);R.apLat=lat;if(lat>.02&&h.q0)for(const bn of RIG_LEGB){const b=h.B[bn],q=h.q0[bn];if(b&&q)b.quaternion.slerp(q,(bn.endsWith('Foot')?.35:.5)*lat)}}
  // deslize de lado/diagonal: quadril e pernas viram para onde escorrega, o peito continua olhando para frente (mira)
  if(f.alive&&mode==='slide'&&!R.slBk&&Math.abs(R.slA)>.15){const a_=clamp(R.slA,-1.7,1.7),e_=ramp(R.slT,0,.12);h.g.updateMatrixWorld(true);const qa=v=>new T.Quaternion().setFromAxisAngle(_upV,v*e_);
    rigChain(h.B,[['Hips',qa(-a_)],['Spine',qa(a_*.3)],['Spine1',qa(a_*.35)],['Spine2',qa(a_*.35)]])}
  // ---- ajustes por código ----
  if(f.alive){
    h.g.updateMatrixWorld(true);
    // mira independente: coluna, pescoço e cabeça seguem a inclinação da mira; pernas seguem o movimento
    const pr=f.stance===2,pitch=clamp(f.pitch||0,-1.3,1.3)*(pr?.35:sl?.6:1);
    h.body.getWorldQuaternion(_rq);const right=_rv.set(1,0,0).applyQuaternion(_rq);
    R.hitK=Math.max(0,R.hitK-dt*4);const hk=apo?0:Math.sin(R.hitK*Math.PI)*.25,kick=R.shotT<.2?Math.sin(R.shotT/.2*Math.PI)*(Wp.cat==='pist'?.05:.08):0;
    const hitAx=_rv2.copy(R.hitAx).applyQuaternion(_rq).cross(_rv3.set(0,1,0)).normalize();
    const q=(sh,extra)=>{const a=new T.Quaternion().setFromAxisAngle(right,pitch*sh+extra);if(hk>0)a.premultiply(_rq2.setFromAxisAngle(hitAx,hk*sh));return a};
    const push=R.upT<.35?Math.sin(R.upT/.35*Math.PI)*.35:0,down=f.stance===2&&R.prT<.34?Math.sin(clamp(R.prT/.34,0,1)*Math.PI)*.25:0;
    // deitado: apoia nos cotovelos (peito sobe um pouco) e a cabeça olha para a frente, em vez do rosto virado para o chão
    const pe0=pr&&mode==='prone'?clamp((R.prT-.12)/.3,0,1)*(PRONE_EXT.on?1:0):0;R.pe=(R.pe||0)+(pe0-(R.pe||0))*Math.min(1,dt*10);const pe=R.pe;
    rigChain(h.B,[['Spine1',q(.25,-push*.5+down*.4+pe*PRONE_EXT.s1)],['Spine2',q(.3,kick-push*.5+down*.3+pe*PRONE_EXT.s2)],['Neck',q(.2,-kick*.5+pe*PRONE_EXT.n)],['Head',q(.25,pe*PRONE_EXT.h)]]);
  }
  // inclinação do corpo: curvas (giro x velocidade) e aceleração/freada; no jetpack inclina para onde vai
  const kk=Math.min(1,dt*7);let tz=0,tx=0,py=0;
  if(!f.alive&&R.dv){// rig fase 5: queda conforme a direção do tiro (para frente, para trás, de lado, explosão) sem atravessar parede
    const dv=R.dv,u=R.deadT,e_=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
    if(dv.k==='frente'){const kd=e_((u-.08)/.45);tx=-Math.PI/2*kd+Math.sin(clamp((u-.53)/.25,0,1)*Math.PI)*.06;py=.3*kd}
    else if(dv.k==='colapso'){py=-.04*e_(u/.4);tx=.18*e_(u/.5)}
    if(dv.k==='lado')h.body.rotation.y+=(dv.s*1.25-h.body.rotation.y)*Math.min(1,dt*10);
    if(dv.k==='boom'){const a=e_(u/.5),arc=Math.sin(clamp(u/.5,0,1)*Math.PI)*.55;h.body.position.x=dv.lx*dv.D*a;h.body.position.z=dv.lz*dv.D*a;py=arc}}
  if(f.alive){if(mode==='jet'){tx=-clamp(vf/7,-1,1)*.35;tz=-clamp(vs/7,-1,1)*.35}
    else if(mode==='prone'){const e_=x=>{x=clamp(x,0,1);return x*x*(3-2*x)},kd=e_((R.prT-.05)/.27),pl=rigProneLift(f,kd);tx=-Math.PI/2*kd+pl[0];py=.32*kd+pl[1]}
    else if(R.upT<.5&&(mode==='stand'||mode==='crouch')){const e_=x=>{x=clamp(x,0,1);return x*x*(3-2*x)},ku=1-e_(R.upT/.34),pl=rigProneLift(f,ku);tx=-Math.PI/2*ku+pl[0];py=.32*ku+pl[1]}
    else if(mode==='slide'&&R.slBk){const t=R.slT;tx=-.22;py=Math.sin(clamp((t-.08)/.42,0,1)*Math.PI)*.38}
    else if(mode==='slide'){tz=-Math.sin(clamp(R.slA,-1.6,1.6))*.18}
    else if(mode==='stand'||mode==='crouch'){tz=clamp(-R.yawRate*s*.012,-.22,.22)-clamp(vs/7,-1,1)*.05;tx=clamp(-R.acc*.018,-.12,.1);if(apo){const ln=apLean(f,R,dt,s);R.apLz=(R.apLz||0)+(ln[0]-(R.apLz||0))*Math.min(1,dt*7);tz=ln[0]-clamp(vs/7,-1,1)*.03;tx+=ln[1]}}}
  h.body.rotation.x+=(tx-h.body.rotation.x)*Math.min(1,dt*(mode==='prone'||R.upT<.5||(R.dv&&!f.alive)?18:6));h.body.rotation.z+=(tz-h.body.rotation.z)*kk;h.body.position.y+=(py-h.body.position.y)*Math.min(1,dt*(mode==='slide'&&R.slBk?20:R.dv&&!f.alive&&R.dv.k==='boom'?30:9));
  if(f.alive&&mode==='prone')rigProneHead(f,h);
  if(f.alive&&mode==='crouch'&&h.knK>.01)rigKneel(f,h,h.knK);
  if(apo)apPost(f,h,dt,mode,s);else if(h.apClOn)apCloth(f,h,dt,false);
  if(f.alive)rigHB(f,h);
  RIG.stat.ms+=performance.now()-t0;RIG.stat.updates++;
  return true}
/* ===== Animação+ (pacote 1): tudo é cálculo nos ossos, depois das animações, só em quem está perto e na tela =====
   1. pé grudado no chão (IK de duas juntas na perna) e passada que acompanha a velocidade (stride warping);
   2. reação ao tiro em quem continua vivo (mola aditiva na cabeça, no tronco ou na perna, conforme onde e de onde veio o tiro);
   3. inclinar para dentro da curva (aceleração lateral do movimento);
   4. aterrissagem (quadril abaixa e joelhos dobram conforme a velocidade da queda; na 1ª pessoa a câmera e a arma dão um tranco);
   5. capas (Soldado 4 e 5) e tentáculos (Alien 5) com ossos de mola criados no carregamento (o arquivo do modelo não muda).
   S.animPlus=false (botão "Animação+" do Campo de Treinamento) ou ?anim=velha desligam tudo. */
const AP={dip:0,near:16,fr:new T.Frustum(),pm:new T.Matrix4(),sph:new T.Sphere(new T.Vector3(),1.4),frOk:false,stat:{ms:0,n:0},cam:{t:9,k:0,la:null}};
const apOn=()=>rigOn()&&S.animPlus!==false;
function apFrame(){if(typeof camera==='undefined')return;camera.updateMatrixWorld();AP.pm.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);AP.fr.setFromProjectionMatrix(AP.pm);AP.frOk=true}
function apVis(f){if(!AP.frOk)return true;AP.sph.center.set(f.pos.x,f.pos.y+.9,f.pos.z);return AP.fr.intersectsSphere(AP.sph)}
const _ap={v:new T.Vector3(),v2:new T.Vector3(),v3:new T.Vector3(),hp:new T.Vector3(),tg:new T.Vector3(),an:new T.Vector3(),q:new T.Quaternion(),q2:new T.Quaternion(),s:new T.Vector3(),up:new T.Vector3(0,1,0)};
const apSm=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
// mola amortecida (pico ~1 em 0,07 s, quase zero em 0,35 s)
const apSpring=t=>t<0||t>.45?0:Math.exp(-9*t)*Math.sin(15*t)/.462;

// --- 2. reação ao tiro: guarda onde e de onde (chamado no damageFighter/applyDamage, só visual) ---
function apHitInfo(v,by,head,p,info){if(!v||!v.pos)return;const pt=(info&&info.pt)||(head?'head':'body');let dx=NaN,dz=NaN;
  if(by&&by.pos&&by!==v){dx=v.pos.x-by.pos.x;dz=v.pos.z-by.pos.z;const L=Math.hypot(dx,dz);if(L>1e-3){dx/=L;dz/=L}else dx=dz=NaN}
  v.apHit={t:time,pt,dx,dz,px:p?p.x:NaN,py:p?p.y:NaN,pz:p?p.z:NaN}}
function apHitStart(f,h,R){const hi=f.apHit&&Math.abs(time-f.apHit.t)<.6?f.apHit:null,sy=Math.sin(f.yaw),cy=Math.cos(f.yaw);
  let dx=hi?hi.dx:NaN,dz=hi?hi.dz:NaN;if(!isFinite(dx)){const a=Math.random()*6.283;dx=Math.cos(a);dz=Math.sin(a)}
  const pt=hi?hi.pt:'body',H={t:0,pt,dx,dz,tw:0,side:0,amp:1};
  // ponto do impacto em relação ao corpo: lado (direita/esquerda) e torção (r × direção do tiro)
  let rx=0,rz=0,ry=1.2;if(hi&&isFinite(hi.px)){rx=hi.px-f.pos.x;rz=hi.pz-f.pos.z;ry=hi.py-f.pos.y}else{const s_=Math.random()<.5?-1:1;rx=cy*.2*s_;rz=-sy*.2*s_}
  const lat=rx*cy-rz*sy;H.side=lat>=0?1:-1;H.tw=clamp((rz*dx-rx*dz)/.22,-1,1);
  if(pt==='body'&&ry<(f.stance===1?.55:.8))H.pt='leg';
  H.amp=f.stance===2?.4:1;R.apH=H}
function apHitPose(f,h,R,dt,ikOk){const H=R.apH;if(!H)return 0;H.t+=dt;const e=apSpring(H.t)*H.amp;if(H.t>.45){R.apH=null;return 0}if(Math.abs(e)<1e-3)return 0;
  const B=h.B,ax=_ap.v.set(-H.dz,0,H.dx);   // eixo: cima × direção do tiro (o topo vai junto com o tiro)
  const q=(a,b,ang)=>a.setFromAxisAngle(b,ang);
  if(H.pt==='head'){const Q1=q(new T.Quaternion(),ax,.08*e),Q2=q(new T.Quaternion(),ax,.2*e),Q3=q(new T.Quaternion(),ax,.34*e);rigChain(B,[['Spine2',Q1],['Neck',Q2],['Head',Q3]]);return 0}
  if(H.pt==='leg'){if(ikOk)return .075*Math.max(0,e);   // com a perna presa no chão, abaixar o quadril dobra o joelho
    const L=B[(H.side>0?'Right':'Left')+'Leg'],U=B[(H.side>0?'Right':'Left')+'UpLeg'];if(L&&U){h.body.getWorldQuaternion(_ap.q);const rt=_ap.v2.set(1,0,0).applyQuaternion(_ap.q);
      rigChain(B,[[U.name,new T.Quaternion().setFromAxisAngle(rt,.35*Math.max(0,e))],[L.name,new T.Quaternion().setFromAxisAngle(rt,-.7*Math.max(0,e))]])}return 0}
  // peito/ombro/braço: gira para o lado do impacto e curva um pouco junto com o tiro
  const tw=H.tw*(H.pt==='arm'?.5:.42)*e,bd=(H.pt==='arm'?.06:.12)*e,Qa=new T.Quaternion().setFromAxisAngle(_ap.up,tw*.4).multiply(_ap.q.setFromAxisAngle(ax,bd*.5)),Qb=new T.Quaternion().setFromAxisAngle(_ap.up,tw*.6).multiply(_ap.q.setFromAxisAngle(ax,bd*.5));
  rigChain(B,[['Spine1',Qa],['Spine2',Qb]]);return 0}

// --- 3. inclinar na curva: aceleração lateral (curva = v × giro) e um pouco da troca brusca de direção ---
function apLean(f,R,dt,s){if(R.apPvx==null){R.apPvx=R.vx;R.apPvz=R.vz;R.apAx=0;R.apAz=0}
  const ax=(R.vx-R.apPvx)/dt,az=(R.vz-R.apPvz)/dt,k=Math.min(1,dt*8);R.apPvx=R.vx;R.apPvz=R.vz;R.apAx+=(ax-R.apAx)*k;R.apAz+=(az-R.apAz)*k;
  if(s<.6)return [0,0];const ux=R.vx/s,uz=R.vz/s,al=R.apAx*uz-R.apAz*ux,lx=uz*al,lz=-ux*al;   // componente perpendicular à velocidade
  const mag=Math.hypot(lx,lz);if(mag<.05)return [0,0];const ang=Math.min(.23,Math.atan(mag/9.8)*1.1)*apSm((s-.6)/2.4),sy=Math.sin(f.yaw),cy=Math.cos(f.yaw);
  const dr=(lx*cy-lz*sy)/mag,df=(-lx*sy-lz*cy)/mag;return [-ang*dr,-ang*df*.5]}

// --- 1. pés: alvo do tornozelo (passada esticada, pé grudado, altura do chão) e IK de duas juntas ---
const _ik={h:new T.Vector3(),k:new T.Vector3(),a:new T.Vector3(),a2:new T.Vector3(),v1:new T.Vector3(),v2:new T.Vector3(),n:new T.Vector3(),p:new T.Vector3(),s:new T.Vector3(),qP:new T.Quaternion(),qU:new T.Quaternion(),qK:new T.Quaternion(),qF:new T.Quaternion(),d1:new T.Quaternion(),d2:new T.Quaternion(),t:new T.Quaternion()};
function apLegIK(h,side,tgt){const B=h.B,U=B[side+'UpLeg'],K=B[side+'Leg'],F=B[side+'Foot'],I=_ik;if(!U||!K||!F)return;
  I.h.setFromMatrixPosition(U.matrixWorld);I.k.setFromMatrixPosition(K.matrixWorld);I.a.setFromMatrixPosition(F.matrixWorld);
  U.parent.matrixWorld.decompose(I.p,I.qP,I.s);U.matrixWorld.decompose(I.p,I.qU,I.s);K.matrixWorld.decompose(I.p,I.qK,I.s);F.matrixWorld.decompose(I.p,I.qF,I.s);
  const a=I.h.distanceTo(I.k),b=I.k.distanceTo(I.a);if(a<1e-4||b<1e-4)return;
  const c=clamp(I.h.distanceTo(tgt),Math.abs(a-b)+1e-3,(a+b)*.995);
  I.v1.subVectors(I.h,I.k).divideScalar(a);I.v2.subVectors(I.a,I.k).divideScalar(b);
  const cur=Math.acos(clamp(I.v1.dot(I.v2),-1,1)),want=Math.acos(clamp((a*a+b*b-c*c)/(2*a*b),-1,1));
  // eixo do joelho: o da própria animação, sempre dobrando para a frente (nunca ao contrário)
  I.n.crossVectors(I.v1,I.v2).negate();_ap.an.setFromMatrixColumn(h.body.matrixWorld,0).normalize().negate();
  if(I.n.lengthSq()<1e-6||I.n.dot(_ap.an)<.05*I.n.length())I.n.copy(_ap.an);else I.n.normalize();
  I.d1.setFromAxisAngle(I.n,cur-want);
  K.quaternion.premultiply(I.t.copy(I.qU).invert().multiply(I.d1).multiply(I.qU));
  I.a2.subVectors(I.a,I.k).applyQuaternion(I.d1).add(I.k);
  I.v1.subVectors(I.a2,I.h).normalize();I.v2.subVectors(tgt,I.h).normalize();I.d2.setFromUnitVectors(I.v1,I.v2);
  U.quaternion.premultiply(I.t.copy(I.qP).invert().multiply(I.d2).multiply(I.qP));
  // o pé mantém a orientação da animação no mundo
  I.t.copy(I.d2).multiply(I.d1).multiply(I.qK).invert().multiply(I.qF);F.quaternion.copy(I.t)}
function apGround(x,z,y){const g=groundAt(x,z,y+.32,.05);return clamp(g<-50?y:g,y-.3,y+.3)}
function apFeet(f,h,dt,mode,s,drop){const R=h.rs,B=h.B,C=CHARS[f.char],ank=C.apAnk||.08;
  const want=R.apNear&&(mode==='stand'||mode==='crouch')&&!((R.bA||0)>.03)&&!f.mantle&&!f.veh&&(R.upT==null||R.upT>.45)&&!(rigOn()&&bombActOf(f));
  R.apIK=(R.apIK||0)+((want?1:0)-(R.apIK||0))*Math.min(1,dt*(want?10:16));if(!R.apF)R.apF={Left:{lk:false,ox:0,oz:0,oy:0,px:NaN,pz:0},Right:{lk:false,ox:0,oz:0,oy:0,px:NaN,pz:0}};
  if(!want&&R.apIK<.02){R.apIK=0;for(const k in R.apF){const st=R.apF[k];st.lk=false;st.ox=st.oz=st.oy=0;st.px=NaN}R.apGd=0;return}
  const gy=f.pos.y,w=R.apIK,ex=Math.exp(-dt*13);_ap.hp.setFromMatrixPosition(B.Hips.matrixWorld);
  const mv=s>.25,ux=mv?R.vx/s:0,uz=mv?R.vz/s:0,sw=R.apSW||1,ls=1;let gd=0;
  for(const sd of ['Left','Right']){const F=B[sd+'Foot'],st=R.apF[sd];if(!F)continue;_ap.v.setFromMatrixPosition(F.matrixWorld);
    let tx=_ap.v.x,tz=_ap.v.z;if(mv&&sw!==1){const al=(tx-_ap.hp.x)*ux+(tz-_ap.hp.z)*uz;tx+=ux*al*(sw-1);tz+=uz*al*(sw-1)}
    let lift=_ap.v.y+drop-gy-ank;if(lift>0)lift*=ls;
    const fs=isNaN(st.px)?0:Math.hypot(tx-st.px,tz-st.pz)/dt;st.px=tx;st.pz=tz;
    const U_=B[sd+'UpLeg'],K_=B[sd+'Leg'];_ap.v2.setFromMatrixPosition(U_.matrixWorld);_ap.v3.setFromMatrixPosition(K_.matrixWorld);const reach=(_ap.v2.distanceTo(_ap.v3)+_ap.v3.distanceTo(_ap.v))*.97;_ap.v2.y-=drop;
    if(st.lk){let dy=f.yaw-st.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));if(lift>.06||Math.hypot(st.x-tx,st.z-tz)>.16||Math.abs(dy)>.75||_ap.v2.distanceTo(_ap.tg.set(st.x,st.g+ank,st.z))>reach){st.lk=false;st.ox=st.x-tx;st.oz=st.z-tz;st.oy=st.g-gy}}
    else if(lift<.03&&(!mv||fs<1.2*s+.3)){st.lk=true;st.x=tx+st.ox;st.z=tz+st.oz;st.g=apGround(st.x,st.z,gy);st.yaw=f.yaw;st.ox=st.oz=0;st.oy=0}
    let X,Y,Z;if(st.lk){X=st.x;Z=st.z;Y=st.g+ank+Math.max(0,lift);gd=Math.max(gd,gy-st.g)}
    else{st.ox*=ex;st.oz*=ex;st.oy*=ex;X=tx+st.ox;Z=tz+st.oz;Y=gy+st.oy+ank+lift;if(Y<gy+ank*.9)Y=gy+ank*.9}
    _ap.tg.set(_ap.v.x+(X-_ap.v.x)*w,_ap.v.y+(Y-_ap.v.y)*w,_ap.v.z+(Z-_ap.v.z)*w);apLegIK(h,sd,_ap.tg)}
  R.apGd=(R.apGd||0)+(Math.min(.28,gd)-(R.apGd||0))*Math.min(1,dt*10)}

// --- 5. capas e tentáculos: ossos criados no carregamento (ilhas da malha abaixo do corte) + mola em cada junta ---
// cut: altura (m) onde a capa/tentáculo se solta do corpo; root: osso onde a corrente fica presa; split: capa larga em duas correntes
const AP_CLOTH={sold4:{cut:1.0,root:'Spine2',seg:3,split:1,min:40,k:2.8,drag:.38,grav:1.2,air:.16,maxA:1.05,cape:1},
  sold5:{cut:1.0,root:'Spine2',seg:3,min:40,k:2.8,drag:.38,grav:1.2,air:.16,maxA:1.05,cape:1},
  alien5:{cut:1.15,root:'Head',seg:3,min:20,k:4,drag:.24,grav:.9,air:.1,maxA:.9}};
function apClothPrep(C,id,sc){const cf=AP_CLOTH[id];if(!cf||C.apCloth)return;let mesh=null;sc.traverse(o=>{if(o.isSkinnedMesh&&!mesh)mesh=o});if(!mesh||!mesh.geometry.index)return;
  try{sc.updateMatrixWorld(true);const g=mesh.geometry,P=g.attributes.position,n=P.count,v=new T.Vector3(),key=new Map(),wid=new Int32Array(n),pos=[];
  for(let i=0;i<n;i++){v.fromBufferAttribute(P,i).applyMatrix4(mesh.matrixWorld);const k=Math.round(v.x*2000)+','+Math.round(v.y*2000)+','+Math.round(v.z*2000);let w=key.get(k);if(w===undefined){w=pos.length/3;key.set(k,w);pos.push(v.x,v.y,v.z)}wid[i]=w}
  const m=pos.length/3,par=new Int32Array(m);for(let i=0;i<m;i++)par[i]=i;const fd=x=>{while(par[x]!==x){par[x]=par[par[x]];x=par[x]}return x};
  const ok=i=>pos[i*3+1]<cf.cut,I=g.index;
  for(let t=0;t<I.count;t+=3){const a=wid[I.getX(t)],b=wid[I.getX(t+1)],c=wid[I.getX(t+2)];for(const [x,y] of [[a,b],[b,c],[a,c]])if(ok(x)&&ok(y)){const rx=fd(x),ry=fd(y);if(rx!==ry)par[ry]=rx}}
  const groups=new Map();for(let i=0;i<m;i++)if(ok(i)){const r=fd(i);let L=groups.get(r);if(!L)groups.set(r,L=[]);L.push(i)}
  let big=null;for(const [r,L] of groups)if(!big||L.length>groups.get(big).length)big=r;
  const isl=[];for(const [r,L] of groups){if(r===big||L.length<cf.min)continue;let y0=9;for(const i of L)y0=Math.min(y0,pos[i*3+1]);if(y0<cf.cut-.35)isl.push({L,y0})}
  if(!isl.length)return;
  const root=sc.getObjectByName(cf.root);if(!root)return;const sk=mesh.skeleton,ri=sk.bones.indexOf(root);if(ri<0)return;
  const chains=[],nb=[],ni=[],cent=(L,yc,band,sx)=>{let x=0,y=0,z=0,c=0;for(const i of L){const px=pos[i*3];if(sx&&px*sx<0)continue;if(Math.abs(pos[i*3+1]-yc)<=band){x+=px;y+=pos[i*3+1];z+=pos[i*3+2];c++}}return c?new T.Vector3(x/c,y/c,z/c):null};
  const vinfo=new Map();   // vértice soldado -> [[corrente, t, peso]]
  for(const is of isl){const sides=cf.split?[1,-1]:[0],H=cf.cut-is.y0;
    for(const sx of sides){const ci=chains.length,J=[];for(let j=0;j<=cf.seg;j++){const yc=cf.cut-j*H/cf.seg;let p=null;for(let bd=H/cf.seg*.5;!p&&bd<H;bd*=1.6)p=cent(is.L,j===0?cf.cut:j===cf.seg?is.y0:yc,bd,sx);J.push(p||J[J.length-1].clone())}
      const bones=[];let parent=root;for(let j=0;j<cf.seg;j++){const b=new T.Bone();b.name='apc'+ci+'_'+j;parent.add(b);parent.updateMatrixWorld(true);b.position.copy(parent.worldToLocal(J[j].clone()));b.quaternion.copy(parent.getWorldQuaternion(new T.Quaternion()).invert());b.updateMatrixWorld(true);bones.push(b);parent=b}
      const last=bones[cf.seg-1],tail=last.worldToLocal(J[cf.seg].clone());
      for(const b of bones){nb.push(b);ni.push(new T.Matrix4().copy(b.matrixWorld).invert().multiply(root.matrixWorld).multiply(sk.boneInverses[ri]))}
      chains.push({names:bones.map(b=>b.name),tail:[tail.x,tail.y,tail.z],side:sx,y0:is.y0});
      for(const i of is.L){const t=(cf.cut-pos[i*3+1])/H*cf.seg,wx=sx===0?1:apSm((pos[i*3]*sx+.12)/.24);if(wx<.001)continue;let L=vinfo.get(i);if(!L)vinfo.set(i,L=[]);L.push([ci,t,wx])}}}
  // pesos: perto do corte fica o peso antigo; descendo, passa para a corrente (cada osso cobre um trecho, misturado com o vizinho)
  const base=sk.bones.length,si0=g.attributes.skinIndex,sw0=g.attributes.skinWeight,si1=new Uint16Array(n*4),sw1=new Float32Array(n*4),nw=sw0.normalized?(sw0.array instanceof Uint8Array?255:sw0.array instanceof Uint16Array?65535:1):1;
  const bi0={};for(let c=0;c<chains.length;c++)bi0[c]=base+c*cf.seg;
  for(let i=0;i<n;i++){const W={};const ix=[si0.getX(i),si0.getY(i),si0.getZ(i),si0.getW(i)],wt=[sw0.getX(i),sw0.getY(i),sw0.getZ(i),sw0.getW(i)];
    const L=vinfo.get(wid[i]);let c=0;if(L){let tm=0;for(const e of L)tm=Math.max(tm,e[1]);c=apSm(tm/.55)}
    for(let j=0;j<4;j++)if(wt[j]>0)W[ix[j]]=(W[ix[j]]||0)+wt[j]/nw*(1-c);
    if(L){let sx=0;for(const e of L)sx+=e[2];for(const [ci,t,wx] of L){let s=0;const tw=[];for(let j=0;j<cf.seg;j++){const x=Math.max(0,1-Math.abs(t-(j+.5)));tw.push(x);s+=x}if(s<=0){tw[t<=0?0:cf.seg-1]=1;s=1}for(let j=0;j<cf.seg;j++)if(tw[j]>0)W[bi0[ci]+j]=(W[bi0[ci]+j]||0)+c*wx/sx*tw[j]/s}}
    const top=Object.entries(W).sort((a,b)=>b[1]-a[1]).slice(0,4);let s=0;for(const e of top)s+=e[1];for(let j=0;j<4;j++){const e=top[j];si1[i*4+j]=e?+e[0]:0;sw1[i*4+j]=e?e[1]/(s||1):0}}
  mesh.bind(new T.Skeleton(sk.bones.concat(nb),sk.boneInverses.concat(ni)),mesh.bindMatrix);
  C.apCloth={cf,chains,geo:g,off:[si0,sw0],on:[new T.BufferAttribute(si1,4),new T.BufferAttribute(sw1,4)]};apClothSet(C)}catch(e){console.warn('Animação+: capa',id,e)}}
function apClothSet(C){const A=C.apCloth;if(!A)return;const w=apOn()?A.on:A.off;if(A.geo.attributes.skinIndex!==w[0]){A.geo.setAttribute('skinIndex',w[0]);A.geo.setAttribute('skinWeight',w[1])}}
function apClothInit(h,C){const A=C.apCloth,out=[];for(const ch of A.chains){const bones=ch.names.map(n=>h.B[n]);if(bones.some(b=>!b))return null;
    const restQ=bones.map(b=>b.quaternion.clone()),ax=[],len=[];for(let j=0;j<bones.length;j++){const c=j<bones.length-1?bones[j+1].position:new T.Vector3(...ch.tail);len.push(c.length());ax.push(c.clone().normalize())}
    out.push({bones,restQ,ax,len,p:bones.map(()=>new T.Vector3()),pp:bones.map(()=>new T.Vector3()),init:false})}return out}
const AP_COL={cape:[['Hips',.2,0],['Spine1',.19,0],['LeftUpLeg',.11,'LeftLeg'],['RightUpLeg',.11,'RightLeg'],['LeftLeg',.1,0],['RightLeg',.1,0]],
  tent:[['Spine2',.2,0],['Hips',.2,0],['LeftArm',.1,'LeftForeArm'],['RightArm',.1,'RightForeArm'],['LeftForeArm',.09,0],['RightForeArm',.09,0]]};
const _cl={c:[],r:[]};
function apCloth(f,h,dt,on){const C=CHARS[f.char],A=C&&C.apCloth;if(!A)return;
  if(!h.apCl){if(!on)return;h.apCl=apClothInit(h,C);if(!h.apCl){h.apCl=null;return}}
  if(!on){if(h.apClOn){for(const ch of h.apCl){ch.bones.forEach((b,j)=>b.quaternion.copy(ch.restQ[j]));ch.init=false}h.apClOn=false}return}h.apClOn=true;
  const cf=A.cf,B=h.B,root=B[cf.root];if(!root)return;dt=Math.min(dt,.05);
  // esferas de colisão (quadril, tronco, coxas, joelhos; braços para os tentáculos)
  const cols=AP_COL[cf.cape?'cape':'tent'],sc=h.inner.scale.x;let nc=0;
  for(const [bn,r,bn2] of cols){const b=B[bn];if(!b)continue;const c=_cl.c[nc]||(_cl.c[nc]=new T.Vector3());c.setFromMatrixPosition(b.matrixWorld);if(bn2&&B[bn2]){c.add(_ap.v.setFromMatrixPosition(B[bn2].matrixWorld)).multiplyScalar(.5)}_cl.r[nc]=r*sc;nc++}
  const gY=f.pos.y+.04,gk=cf.grav*dt*dt*9.8,drag=1-cf.drag,R=h.rs,awx=-(R.vx||0)*cf.air*dt,awz=-(R.vz||0)*cf.air*dt;
  root.matrixWorld.decompose(_ap.v3,_ap.q,_ap.s);const ws=_ap.s.x;
  for(const ch of h.apCl){const pq=_ik.qP.copy(_ap.q),head=_ik.h;head.copy(ch.bones[0].position).applyMatrix4(root.matrixWorld);
    if(ch.init&&ch.p[0].distanceToSquared(head)>4)ch.init=false;
    for(let j=0;j<ch.bones.length;j++){const b=ch.bones[j],rq=_ik.qU.copy(pq).multiply(ch.restQ[j]),dir=_ik.v1.copy(ch.ax[j]).applyQuaternion(rq),L=ch.len[j]*ws,p=ch.p[j],pp=ch.pp[j];
      if(!ch.init){p.copy(head).addScaledVector(dir,L);pp.copy(p)}
      const nx=_ik.a.copy(p).sub(pp).multiplyScalar(drag).add(p).addScaledVector(dir,L*cf.k*dt);nx.y-=gk;nx.x+=awx*(j+1)/ch.bones.length;nx.z+=awz*(j+1)/ch.bones.length;
      _ik.v2.subVectors(nx,head);let d=_ik.v2.length()||1e-6;_ik.v2.divideScalar(d);
      for(let c=0;c<nc;c++){const cc=_cl.c[c],r=_cl.r[c]+.03;_ik.k.copy(head).addScaledVector(_ik.v2,L).sub(cc);const dd=_ik.k.length();if(dd<r&&dd>1e-5){_ik.k.multiplyScalar(r/dd).add(cc).sub(head).normalize();_ik.v2.copy(_ik.k)}}
      const ca=_ik.v2.dot(dir);if(ca<Math.cos(cf.maxA)){_ik.n.copy(_ik.v2).addScaledVector(dir,-ca).normalize();_ik.v2.copy(dir).multiplyScalar(Math.cos(cf.maxA)).addScaledVector(_ik.n,Math.sin(cf.maxA))}
      nx.copy(head).addScaledVector(_ik.v2,L);if(nx.y<gY){nx.y=gY;_ik.v2.subVectors(nx,head).normalize();nx.copy(head).addScaledVector(_ik.v2,L)}
      pp.copy(p);p.copy(nx);
      _ik.d1.setFromUnitVectors(dir,_ik.v2);_ik.t.copy(_ik.d1).multiply(rq);b.quaternion.copy(pq).invert().multiply(_ik.t);pq.copy(_ik.t);head.copy(nx)}
    ch.init=true}}

// --- tudo junto, no fim do rigPose (depois das animações e dos ajustes de mira) ---
function apPost(f,h,dt,mode,s){const t0=performance.now(),R=h.rs,B=h.B;h.g.rotation.y=f.yaw;
  const ikOk=R.apNear&&(mode==='stand'||mode==='crouch');let drop=0;
  // reação ao tiro
  if(f.alive)drop+=apHitPose(f,h,R,dt,ikOk&&(R.apIK||0)>.5);else R.apH=null;
  // aterrissagem: quadril desce rápido e volta, proporcional à velocidade da queda
  if(R.apLand){const L=R.apLand;L.t+=dt;const k=L.k,T_=.16+.14*k,a=.05+.02*k,x=L.t<a?apSm(L.t/a):1-apSm((L.t-a)/(T_-a));if(L.t>T_)R.apLand=null;else if(ikOk)drop+=(.05+.17*k)*x}
  drop+=R.apGd||0;
  // curva: o tronco inclina um pouco mais que as pernas
  if(Math.abs(R.apLz||0)>.01&&f.alive&&(mode==='stand'||mode==='crouch')){_ap.v.setFromMatrixColumn(h.body.matrixWorld,2).normalize();rigChain(B,[['Spine1',new T.Quaternion().setFromAxisAngle(_ap.v,R.apLz*.22)],['Spine2',_ap.q2.setFromAxisAngle(_ap.v,R.apLz*.22)]])}else if(mode!=='stand'&&mode!=='crouch')R.apLz=0;
  if(drop>1e-4&&ikOk&&B.Hips){B.Hips.position.y-=drop/Math.max(.01,h.inner.scale.y);if(R.apLand&&B.Spine1){const kk=drop*.5;rigChain(B,[['Spine1',_ap.q2.setFromAxisAngle(_ap.v.setFromMatrixColumn(h.body.matrixWorld,0).normalize(),-kk)]])}}
  const cl=!!AP_CLOTH[f.char]&&R.apNearC&&!(f===me&&h.inner.position.z>.1),needM=R.apNear||(R.apIK||0)>0||cl;
  if(needM)h.g.updateMatrixWorld(true);
  if(R.apNear||(R.apIK||0)>0)apFeet(f,h,dt,mode,s,ikOk?drop:0);
  if(AP_CLOTH[f.char])apCloth(f,h,dt,cl);
  AP.stat.ms+=performance.now()-t0;AP.stat.n++}
// pontos de ancoragem do pé (altura do tornozelo em pé, em metros)
function apPrep(C,id,sc){try{sc.updateMatrixWorld(true);const lf=sc.getObjectByName('LeftFoot');if(lf){const y=lf.getWorldPosition(new T.Vector3()).y;C.apAnk=(y-C.rigMinY)*C.rigScale}}catch(e){}apClothPrep(C,id,sc)}
// 4. aterrissagem na 1ª pessoa: tranco da câmera e da arma (só visual)
function apCamDip(dt){const c=AP.cam;if(!apOn()||typeof me==='undefined'){c.t=9;return 0}if(me.landAt!=null&&me.landAt!==c.la){c.la=me.landAt;const v=me.landV||0;if(v>3.2){c.t=0;c.k=clamp((v-3.2)/9,0,1)}}
  if(c.t>=9)return 0;c.t+=dt;const T_=.2+.14*c.k,a=.055;if(c.t>T_){c.t=9;return 0}return (.03+.06*c.k)*(c.t<a?apSm(c.t/a):1-apSm((c.t-a)/(T_-a)))}

// arma presa à mão direita (e esquerda para armas duplas): o encaixe segue a palma e aponta para a mira
const _GO=new T.Vector3(0,-.5,-.05),_MO=new T.Vector3(0,-.48,0);
function rigSockets(f,h){
  const B=h.B;h.body.updateMatrixWorld(true);const pr=f.stance===2;
  const palm=(hand,fore,out)=>{B[hand].getWorldPosition(out);B[fore].getWorldPosition(_rv3);_rv3.subVectors(out,_rv3).normalize();out.addScaledVector(_rv3,.07);return h.body.worldToLocal(out)};
  for(const i of [1,0]){const s=h.arms[i],side=i?'Right':'Left';
    const p=palm(side+'Hand',side+'ForeArm',_rv);
    if(f.cur==='prim'||!f.alive||i===0){const up=(f.pitch||0)*(pr?.35:1)+(pr?Math.PI/2:0);s.quaternion.setFromEuler(_rE.set(Math.PI/2+up,0,0));
      // rig fase 2: na recarga a arma inclina e levanta o cano (outro jogador reconhece a troca da peça de lado e na diagonal)
      if(i===1&&f.reload>0&&f.cur==='prim'&&!f.shellRl&&rigOn()){const Wq=WEAP[f.prim],k=clamp(1-f.reload/((Wq.reload||1)*((f.fx&&f.fx.rel)||1)),0,1),e_=x=>{x=clamp(x,0,1);return x*x*(3-2*x)},t=e_(k/.12)*(1-e_((k-.86)/.14));s.quaternion.multiply(_rq.setFromEuler(_rE.set(.08*t,.9*t,0)))}
      s.position.copy(p).sub(_rv2.copy(_GO).applyQuaternion(s.quaternion))}
    else{// faca: segue o antebraço
      B[side+'ForeArm'].getWorldPosition(_rv2);B[side+'Hand'].getWorldPosition(_rv3);h.body.worldToLocal(_rv2);h.body.worldToLocal(_rv3);
      const sw=f.swing>0?.35:1,y=_rv3.sub(_rv2).normalize().add(_rv2.set(0,.6*sw,-1.1*sw)).normalize().negate(),x=new T.Vector3(1,0,0);x.addScaledVector(y,-x.dot(y)).normalize();const z=new T.Vector3().crossVectors(x,y);
      s.quaternion.setFromRotationMatrix(_rm.makeBasis(x,y,z));s.position.copy(p).sub(_rv2.copy(_MO).applyQuaternion(s.quaternion))}}}
/* ===== Rig fase 2 (Soldado 1 e Alien 1): primeira pessoa com braços próprios, mira pela óptica e encaixes por arma =====
   Vale só com a animação nova ligada e personagem com esqueleto (rig2On). Desligando a opção, tudo volta ao sistema antigo.
   - A arma e os braços da primeira pessoa são desenhados numa segunda passada (FP2), por cima do cenário (o cano não entra na parede).
   - Braços: cópia do próprio modelo do personagem só com os triângulos dos braços/luvas, mesmo material (mesma cor e textura),
     posicionados por IK de dois ossos: mão dominante na pega (SMD.grip), mão de apoio no ponto de apoio da arma (GSOCK.sup).
   - Mira: ao tocar em Mira a arma sobe até o eixo da óptica ficar no centro da câmera. A cópia da arma da primeira pessoa tem a
     luneta vazada, uma lente transparente e o ponto luminoso preso dentro da lente. Sem máscara preta nem círculo por cima da tela.
   - Recarga: a peça (pente/célula) é um pedaço separado do modelo; a mão de apoio pega, tira, guarda, traz a nova e encaixa.
     O progresso vem de f.reload (a mesma fonte da terceira pessoa e da contagem de munição). */
const rig2On=()=>rigOn()&&typeof me!=='undefined'&&!!me.model&&me.model.type==='rig';
// encaixes por arma, em frações do modelo (como o SMD): sup = mão de apoio [u,v]; sight = eixo da óptica (u0 = atrás, u1 = lente da frente,
// v = altura do eixo, r0/r1 = raio atrás/na frente em fração da altura); part = peça trocada na recarga. Sem entrada: valores padrão.
const GSOCK={
  fuzil2x:{sup:[.27,-.13],sight:{u0:-.195,u1:.035,v:.37,r0:.08,r1:.12},part:'célula de energia'},
  a_fuzil2x:{sup:[.27,-.12],sight:{u0:-.189,u1:.066,v:.36,r0:.085,r1:.12},part:'célula de energia'},
  // lunetas medidas no modelo (tools/rig/armas.html + perfil dos vértices); zc = deslocamento do eixo para o lado (fração da altura)
  boltsn:{sight:{u0:-.235,u1:.085,v:.33,r0:.09,r1:.12,zc:-.07}},hunt:{sight:{u0:-.22,u1:.1,v:.34,r0:.1,r1:.135}},
  lmg:{sight:{u0:-.18,u1:.055,v:.33,r0:.1,r1:.12}},svd:{sight:{u0:-.205,u1:.045,v:.345,r0:.095,r1:.13}},
  a_boltsn:{sight:{u0:-.215,u1:.115,v:.345,r0:.085,r1:.13}},a_hunt:{sight:{u0:-.215,u1:.12,v:.345,r0:.09,r1:.13}},
  a_lmg:{sight:{u0:-.18,u1:.07,v:.35,r0:.095,r1:.13}},a_svd:{sight:{u0:-.22,u1:.045,v:.35,r0:.095,r1:.13}},
  // R09 (rig fase 3): abertura onde entra cada cartucho/bala (port: 'baixo' empurra para cima, 'cima' empurra para baixo; pu = u da abertura)
  pump:{port:'baixo',pu:.16},a_pump:{port:'baixo',pu:.16}};
for(const k of ['hunt','a_hunt'])GSOCK[k].port='lado',GSOCK[k].pu=-.1,GSOCK[k].pv=.08;   // Falcão: janela de carga do lado esquerdo, embaixo da luneta
// tira os triângulos de dentro do tubo da luneta (tampas da lente) para a câmera enxergar através dela
function hollowSight(geo,w,hh,sg){const pos=geo.attributes.position,idx=geo.index?geo.index.array:null,n=idx?idx.length:pos.count,keep=[],ay=sg.v*hh,az=(sg.zc||0)*hh,x0=sg.u0*w,x1=sg.u1*w;
  for(let t=0;t<n;t+=3){const a=idx?idx[t]:t,b=idx?idx[t+1]:t+1,c=idx?idx[t+2]:t+2,cx=(pos.getX(a)+pos.getX(b)+pos.getX(c))/3;
    if(cx>x0-w*.03&&cx<x1+w*.03){const cy=(pos.getY(a)+pos.getY(b)+pos.getY(c))/3,cz=(pos.getZ(a)+pos.getZ(b)+pos.getZ(c))/3,k=clamp((cx-x0)/(x1-x0),0,1),r=(sg.r0+(sg.r1-sg.r0)*k)*hh*1.24;if(Math.hypot(cy-ay,cz-az)<r)continue}
    keep.push(a,b,c)}
  const g=new T.BufferGeometry();for(const k in geo.attributes)g.setAttribute(k,geo.attributes[k]);g.setIndex(keep);g.boundingBox=geo.boundingBox;g.boundingSphere=geo.boundingSphere;return g}
SMF.hollow={};
const PIST_SM=new Set(['pistola','silenciosa','mini','revolver','granadeira']);   // armas de mão (pose de pistola)
// topo da carcaça (maior altura dos vértices do meio da arma entre x0 e x1, em coordenadas do modelo)
function bodyTop(G,x0,x1){const P=G.attributes.position,bb=G.boundingBox,dz=(bb.max.z-bb.min.z)*.3;let t=-1e9;for(let i=0;i<P.count;i++){const x=P.getX(i);if(x<x0||x>x1||Math.abs(P.getZ(i))>dz)continue;t=Math.max(t,P.getY(i))}return t>-1e8?t:bb.max.y}
function gsockBuild(key,anim,wrap,w,hh,k,src,fp){const D=SMD[key],G=GSOCK[key]||{},gu=D.grip[0],gv=D.grip[1];
  const A=(u,v,z)=>new T.Vector3(-(u-gu)*w*k,(v-gv)*hh*k,-(z||0)*k),Wl=(u,v,z)=>new T.Vector3((u-gu)*w,(v-gv)*hh,z||0);
  const pist=PIST_SM.has(key.replace(/^a_/,''));
  const sup=G.sup||(pist?[gu+.02,gv-.08]:[Math.min(.32,gu+.42),Math.max(-.3,gv+.1)]);
  const gs={dflt:!GSOCK[key],key,pist,sup:A(sup[0],sup[1]),grip:A(gu,gv),tip:A(.5,D.tip),k,w,hh};
  if(G.port==='lado'){const dz=src.geometry.boundingBox.max.z;gs.port=A(G.pu,G.pv,-dz*1.05);gs.portDir=new T.Vector3(0,0,-1)}
  else if(D.rl==='pump'||D.rl==='shells'||D.rl==='rev'){const up=(G.port||'baixo')==='cima',pu=G.pu!=null?G.pu:gu+.2,P=src.geometry.attributes.position,dz=(src.geometry.boundingBox.max.z-src.geometry.boundingBox.min.z)*.35;let yb=up?-1e9:1e9;
    for(let i=0;i<P.count;i++){const x=P.getX(i);if(Math.abs(x-pu*w)>w*.03||Math.abs(P.getZ(i))>dz)continue;const y=P.getY(i);yb=up?Math.max(yb,y):Math.min(yb,y)}
    if(Math.abs(yb)<1e8){gs.port=A(pu,yb/hh+(up?-.03:.03));gs.portDir=new T.Vector3(0,up?-1:1,0)}}
  let sg=G.sight;
  if(sg){const ck=key+':h';gs.hollow=SMF.hollow[ck]||(SMF.hollow[ck]=hollowSight(src.geometry,w,hh,sg))}
  else if(fp===2){// a arma mira mas não tem óptica no modelo: mira red dot simples em cima (uma janela com aro e a base)
    sg={u0:Math.max(-.45,gu+.1),u1:Math.max(-.3,gu+.3),v:.5+.13,r0:.1,r1:.1,proc:true};const g=new T.Group(),dark=M(0x22262d,{metalness:.6,roughness:.4}),R=sg.r1*hh;
    // M08 (rig fase 3): a mira assenta na carcaça: mede o topo do corpo embaixo do aro e põe um pé que vai do corpo até o aro (antes o aro pairava)
    const tv=bodyTop(src.geometry,(sg.u1-.06)*w,(sg.u1+.03)*w)/hh;sg.v=tv+sg.r1+.06;
    const ring=new T.Mesh(new T.TorusGeometry(R,R*.13,6,20),dark);ring.rotation.y=Math.PI/2;ring.position.copy(Wl(sg.u1,sg.v));g.add(ring);
    const ph=(sg.v-sg.r1-tv+.03)*hh,foot=new T.Mesh(boxGeo(R*1.5,ph,R*.8),dark);foot.position.copy(Wl(sg.u1-.008,tv-.03+ph/hh/2));g.add(foot);
    const plate=new T.Mesh(boxGeo(R*2.6,R*.22,R*1.1),dark);plate.position.copy(Wl(sg.u1-.01,tv-.005));g.add(plate);gs.sightFoot={tv,ph};wrap.add(g)}
  else{gs.sight={rear:A(gu+.1,.5),front:A(gu+.3,.5),r:0,none:true};gs.part=G.part||(D.mag?'pente':'balas');anim.userData.gs=gs;return gs}
  const zc=(sg.zc||0)*hh;gs.sight={rear:A(sg.u0,sg.v,zc),front:A(sg.u1,sg.v,zc),r:sg.r1*hh*k,proc:!!sg.proc};
  const r1=sg.r1*hh;
  // luneta do modelo trocada por um tubo limpo (o pedaço original foi recortado com folga): tubo, aros, ocular e retículo
  if(!sg.proc){const al=/^a_/.test(key),r0=sg.r0*hh,L=(sg.u1-sg.u0+.06)*w,tb=new T.Group(),met=M(al?0x2b1d36:0x1d2026,{metalness:.7,roughness:.35}),inn=M(0x07080a,{roughness:1,side:T.BackSide}),acc=M(al?0x5a3a70:0x3a3f48,{metalness:.8,roughness:.3});
    const out=new T.Mesh(new T.CylinderGeometry(r1*1.22,r0*1.22,L,28,1,true),met);tb.add(out);
    // parede interna invisível que só grava profundidade: de dentro, o que fica atrás dela (pedaços da arma) some e aparece o cenário
    {const inT=new T.Mesh(new T.CylinderGeometry(r1*1.02,r0*1.02,L*1.01,28,1,true),new T.MeshBasicMaterial({colorWrite:false,side:T.BackSide}));inT.renderOrder=-2;tb.add(inT);const fc=new T.Mesh(new T.CircleGeometry(r1*1.03,28),inT.material.clone());fc.material.side=T.DoubleSide;fc.rotation.x=Math.PI/2;fc.position.y=L/2;fc.renderOrder=-2;tb.add(fc)}
    {const eye=new T.Mesh(new T.RingGeometry(r0*1.0,r0*1.5,32),Basic(0x050608,{side:T.DoubleSide}));eye.rotation.x=Math.PI/2;eye.position.y=-L/2-r0*.05;tb.add(eye)}
    for(const [x,r,rr] of [[-L/2,r0,1.38],[L/2,r1,1.36]]){const rg=new T.Mesh(new T.TorusGeometry(r*1.25,r*.13,8,28),acc);rg.rotation.x=Math.PI/2;rg.position.y=x;tb.add(rg);const cap=new T.Mesh(new T.RingGeometry(r*1.02,r*1.22,28),met);cap.rotation.x=Math.PI/2;cap.position.y=x;cap.material=cap.material.clone();cap.material.side=T.DoubleSide;tb.add(cap)}
    const knob=new T.Mesh(new T.CylinderGeometry(r1*.32,r1*.32,r1*.5,12),acc);knob.position.set(0,0,r1*1.3);knob.rotation.x=Math.PI/2;tb.add(knob);
    tb.position.copy(Wl((sg.u0+sg.u1)/2,sg.v,zc));tb.rotation.z=-Math.PI/2;wrap.add(tb);gs.tube=tb;
    // M07/peça superior (rig fase 3): dois pés e um trilho ligam o tubo aos apoios da carcaça (antes o tubo parecia solto acima dos apoios)
    {const G=gs.hollow||src.geometry,P=G.attributes.position,ay=sg.v*hh,lim=ay-r0*1.3,x0=sg.u0*w,x1=sg.u1*w,NB=12,bins=new Array(NB).fill(-1e9);
     for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i);if(x>x0&&x<x1&&y<lim&&Math.abs(P.getZ(i)-zc)<r1*.8){const bi=Math.min(NB-1,Math.floor((x-x0)/(x1-x0)*NB));bins[bi]=Math.max(bins[bi],y)}}
     const ok=bins.filter(v=>v>-1e8).sort((a,b)=>a-b);let tv=ok.length?ok[Math.floor(ok.length*.3)]:-1e9;   // superfície típica (pontas e espinhos não contam)
     if(tv>-1e8){const hgt=Math.max(.002,ay-Math.min(r0,r1)*1.06-tv+hh*.01);   // o pé termina dentro da parede do tubo (não aparece pela lente)for(const u of [sg.u0+.035,sg.u1-.035]){const leg=new T.Mesh(boxGeo(w*.045,hgt,r1*1.5),window.__legDbg?Basic(0xff00ff):met);leg.position.set(u*w-D.grip[0]*w,(tv-hh*.01+hgt/2)-D.grip[1]*hh,zc);wrap.add(leg)}
       const rail=new T.Mesh(boxGeo((sg.u1-sg.u0-.03)*w,hh*.025,r1*.9),met);rail.position.set(((sg.u0+sg.u1)/2-D.grip[0])*w,tv-D.grip[1]*hh,zc);wrap.add(rail);gs.tubeLegs={tv:tv/hh,h:hgt/hh}}}
    const ln=Basic(0x050505,{transparent:true,opacity:.85,depthWrite:false,side:T.DoubleSide});for(const rz of [0,Math.PI/2]){const l=new T.Mesh(new T.PlaneGeometry(r0*2.1,r0*.014),ln);const hold=new T.Group();hold.rotation.y=Math.PI/2;l.rotation.z=rz;hold.add(l);hold.position.copy(Wl(sg.u0+.012,sg.v,zc));hold.renderOrder=3;l.renderOrder=3;wrap.add(hold)}}
  const lens=new T.Mesh(new T.CircleGeometry(r1*.84,24),Basic(0xaee9ff,{transparent:true,opacity:.12,depthWrite:false,side:T.DoubleSide}));lens.rotation.y=Math.PI/2;lens.position.copy(Wl(sg.u1-.004,sg.v,zc));wrap.add(lens);
  const dot=new T.Mesh(new T.CircleGeometry(r1*.07,12),Basic(0xff2020,{side:T.DoubleSide,transparent:true,depthWrite:false}));dot.rotation.y=Math.PI/2;dot.position.copy(Wl(sg.u1-.009,sg.v,zc));dot.renderOrder=3;wrap.add(dot);
  const glow=new T.Mesh(new T.CircleGeometry(r1*.17,14),Basic(0xff3030,Object.assign({opacity:.3,side:T.DoubleSide},ADD)));glow.rotation.y=Math.PI/2;glow.position.copy(Wl(sg.u1-.008,sg.v,zc));glow.renderOrder=3;wrap.add(glow);
  gs.dot=dot;gs.part=G.part||(D.mag?'pente':D.rl==='rev'?'balas no tambor':D.rl==='pump'||D.rl==='shells'?'cartuchos':D.rl==='break'?'granada (arma abre)':'caixa de munição');
  anim.userData.gs=gs;return gs}
// segunda passada da primeira pessoa (cena própria com as mesmas luzes)
const FP2={scene:new T.Scene(),cam:new T.PerspectiveCamera(66,1,.01,30),on:false,fov:66};
{FP2.scene.add(FP2.cam);FP2.hemi=new T.HemisphereLight();FP2.sun=new T.DirectionalLight();FP2.amb=new T.AmbientLight();FP2.scene.add(FP2.hemi,FP2.sun,FP2.amb)}
const _fpS=new T.Vector3();
function fp2Sync(){camera.updateMatrixWorld();camera.matrixWorld.decompose(FP2.cam.position,FP2.cam.quaternion,_fpS);
  if(FP2.cam.aspect!==camera.aspect||Math.abs(FP2.cam.fov-FP2.fov)>.01){FP2.cam.aspect=camera.aspect;FP2.cam.fov=FP2.fov;FP2.cam.updateProjectionMatrix()}FP2.cam.updateMatrixWorld(true)}
function fp2Render(){if(!FP2.on||!FPV.g||FPV.g.parent!==FP2.cam)return;fp2Sync();FP2.hemi.color.copy(hemi.color);FP2.hemi.groundColor.copy(hemi.groundColor);FP2.hemi.intensity=hemi.intensity;
  FP2.sun.color.copy(sun.color);FP2.sun.intensity=sun.intensity;FP2.sun.position.copy(sun.position);FP2.amb.color.copy(amb.color);FP2.amb.intensity=amb.intensity;
  renderer.autoClear=false;renderer.clearDepth();
  // arma na mão esquerda: espelha só a imagem da primeira pessoa (projeção com x invertido; a face da frente dos triângulos é trocada junto)
  const mir=!!S.vmL&&!window.__fpDbg,st=renderer.state,sm0=st.setMaterial,pe=FP2.cam.projectionMatrix.elements;
  if(mir){pe[0]=-pe[0];pe[8]=-pe[8];st.setMaterial=(m,cw)=>sm0.call(st,m,!cw)}
  try{renderer.render(FP2.scene,window.__fpDbg?window.__fpDbg(FP2.cam):FP2.cam)}finally{if(mir){pe[0]=-pe[0];pe[8]=-pe[8];st.setMaterial=sm0}}renderer.autoClear=true}   // __fpDbg: só para testes (vista de lado)
// braços da primeira pessoa: cópia do modelo com esqueleto, só os triângulos presos aos ossos dos braços
const ARMB=new Set(['LeftShoulder','RightShoulder','LeftArm','LeftForeArm','LeftHand','RightArm','RightForeArm','RightHand','RightHandWeapon']);
const VM={gs:.75,as:.95,shR:[.42,-.62,-.05],shL:[-.4,-.62,-.25],hip:[.2,-.2,-.46],pist:[.19,-.245,-.52],eye:.12};
function vmArmsBuild(C){
  // rig fase 5: personagem com poucos triângulos de braço (Soldado 2 segura a arma colada no corpo) usa os braços do nível 1 do mesmo lado
  const altC=()=>{const a=CHARS[/sold/.test(C.rig||'')?'sold1':'alien1'];return a&&a.rigSrc&&a!==C?a:null};if((C.fpAlt||(C.fpArmTris!=null&&C.fpArmTris<1200))&&altC())return vmArmsBuild(altC());
  const root=T.SkeletonUtils.clone(C.rigSrc.scene),B={},meshes=[];root.traverse(o=>{if(o.isBone)B[o.name]=o;if(o.isSkinnedMesh)meshes.push(o)});
  root.updateMatrixWorld(true);const segs=[];for(const sd of ['Left','Right']){const P=n=>B[sd+n]&&B[sd+n].getWorldPosition(new T.Vector3());const a=P('Arm'),e=P('ForeArm'),hd=P('Hand');if(a&&e&&hd){const he=hd.clone().add(hd.clone().sub(e).multiplyScalar(.9));segs.push([a,e],[e,hd],[hd,he])}}
  const segD=(p)=>{let m=1e9;for(const [a,b] of segs){const ab=_k[4].copy(b).sub(a),t=clamp(_k[5].copy(p).sub(a).dot(ab)/Math.max(1e-6,ab.lengthSq()),0,1);m=Math.min(m,_k[5].copy(a).addScaledVector(ab,t).distanceTo(p))}return m};
  C.fpArmGeo=C.fpArmGeo||{};
  for(const m of meshes){m.frustumCulled=false;const key=m.name+':'+m.geometry.uuid;let geo=C.fpArmGeo[key];
    if(!geo){const g=m.geometry,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,arm=m.skeleton.bones.map(b=>ARMB.has(b.name));
      const nw=sw.normalized?(sw.array instanceof Uint8Array?255:sw.array instanceof Uint16Array?65535:1):1;
      const wA=i=>{const I=[si.getX(i),si.getY(i),si.getZ(i),si.getW(i)],Wt=[sw.getX(i),sw.getY(i),sw.getZ(i),sw.getW(i)];let s=0;for(let j=0;j<4;j++)if(arm[I[j]])s+=Wt[j]/nw;return s};
      const idx=g.index?g.index.array:null,n=idx?idx.length:g.attributes.position.count,keep=[];
      const pos=g.attributes.position,near=i=>segD(_k[6].fromBufferAttribute(pos,i).applyMatrix4(m.matrixWorld))<.17*C.height/1.9;   // tira capas/tentáculos presos aos braços (Alien 5)
      for(let t=0;t<n;t+=3){const a=idx?idx[t]:t,b=idx?idx[t+1]:t+1,c=idx?idx[t+2]:t+2;if(wA(a)>.9&&wA(b)>.9&&wA(c)>.9&&near(a)&&near(b)&&near(c))keep.push(a,b,c)}
      geo=new T.BufferGeometry();for(const k in g.attributes)geo.setAttribute(k,g.attributes[k]);geo.setIndex(keep);geo.boundingSphere=new T.Sphere(new T.Vector3(),50);C.fpArmGeo[key]=geo;C.fpArmTris=(C.fpArmTris||0)+keep.length/3}
    m.geometry=geo}
  if(C.fpArmTris<1200&&altC())return vmArmsBuild(altC());
  root.updateMatrixWorld(true);const rest={},wp=o=>o.getWorldPosition(new T.Vector3()),wq=o=>o.getWorldQuaternion(new T.Quaternion());
  for(const sd of ['Left','Right']){const A=B[sd+'Arm'],F=B[sd+'ForeArm'],H=B[sd+'Hand'];if(!A||!F||!H)return null;
    const iA=wq(A).invert(),iF=wq(F).invert(),iH=wq(H).invert(),front=new T.Vector3(0,0,1),inw=new T.Vector3(sd==='Left'?-1:1,0,0),fd=wp(H).sub(wp(F)).normalize();
    rest[sd]={dA:F.position.clone().normalize(),dF:H.position.clone().normalize(),fA:front.clone().applyQuaternion(iA),fF:front.clone().applyQuaternion(iF),
      hAlong:fd.clone().applyQuaternion(iH),hPalm:inw.clone().applyQuaternion(iH)}}
  root.scale.setScalar(C.rigScale*VM.as);root.rotation.y=Math.PI;root.updateMatrixWorld(true);
  for(const sd of ['Left','Right']){const A=B[sd+'Arm'],F=B[sd+'ForeArm'],H=B[sd+'Hand'];rest[sd].a=wp(A).distanceTo(wp(F));rest[sd].b=wp(F).distanceTo(wp(H))}
  const sp=B.Spine2||B.Spine1,sp2=root.worldToLocal(wp(sp)).multiplyScalar(C.rigScale*VM.as).applyAxisAngle(_AY0,Math.PI);
  return {root,B,rest,meshes,char:C,sp2}}
const _AY0=new T.Vector3(0,1,0);
const _k=[0,1,2,3,4,5,6,7,8,9,10,11].map(()=>new T.Vector3()),_kq=[0,1,2,3].map(()=>new T.Quaternion()),_km1=new T.Matrix4(),_km2=new T.Matrix4();
// quatérnio que leva os eixos locais (la, lb) aos eixos do mundo (wa, wb)
function ikBasis(la,lb,wa,wb,out){const a=_k[8].copy(la).normalize(),b=_k[9].copy(lb).addScaledVector(a,-lb.dot(a)).normalize(),c=_k[10].crossVectors(a,b);
  _km1.makeBasis(a,b,c);const A=_k[8].copy(wa).normalize(),B=_k[9].copy(wb).addScaledVector(A,-wb.dot(A)).normalize(),C=_k[10].crossVectors(A,B);_km2.makeBasis(A,B,C);
  _km2.multiply(_km1.transpose());return out.setFromRotationMatrix(_km2)}
function setWQ(b,q){b.parent.getWorldQuaternion(_kq[3]);b.quaternion.copy(_kq[3].invert().multiply(q));b.updateMatrixWorld(true)}
// IK de dois ossos: ombro S, punho W, cotovelo para o lado de pole; mão com eixo along (punho → dedos) e palma voltada para palm (mundo)
function vmArm(V,sd,S,W,pole,along,palm,fixed){const B=V.B,r=V.rest[sd],A=B[sd+'Arm'],F=B[sd+'ForeArm'],H=B[sd+'Hand'],a=r.a,b=r.b;
  const dn=_k[2].copy(W).sub(S);let d=dn.length();dn.divideScalar(d||1);
  if(d>a+b-.002){if(fixed)d=a+b-.002;else{S=_k[11].copy(W).addScaledVector(dn,-(a+b-.002));d=a+b-.002}}   // fixed (3ª pessoa): o ombro não sai do lugar, a mão estica até onde dá   // longe demais: o ombro acompanha (a mão nunca solta)
  d=Math.max(d,Math.abs(a-b)+.01);
  // o osso do ombro (pai do braço) vai junto, para os vértices divididos entre ombro e braço não esticarem
  const Sh=A.parent;Sh.updateWorldMatrix(true,true);if(!fixed){const off=A.getWorldPosition(_k[1]).sub(Sh.getWorldPosition(_k[0]));Sh.position.copy(Sh.parent.worldToLocal(_k[0].copy(S).sub(off)));Sh.updateMatrixWorld(true)}
  const ca=clamp((a*a+d*d-b*b)/(2*a*d),-1,1),sa=Math.sqrt(1-ca*ca),pp=_k[0].copy(pole).addScaledVector(dn,-pole.dot(dn)).normalize();
  const E=_k[3].copy(S).addScaledVector(dn,a*ca).addScaledVector(pp,a*sa),D=_k[4].copy(E).sub(S).normalize(),D2=_k[5].copy(S).addScaledVector(dn,d).sub(E).normalize();
  const U=_k[6].copy(D2).addScaledVector(D,-D2.dot(D));if(U.lengthSq()<1e-6)U.copy(pp).negate();U.normalize();
  setWQ(A,ikBasis(r.dA,r.fA,D,U,_kq[0]));
  const ax=_k[7].crossVectors(D,D2),an=Math.acos(clamp(D.dot(D2),-1,1));if(ax.lengthSq()>1e-10)U.applyAxisAngle(ax.normalize(),an);
  setWQ(F,ikBasis(r.dF,r.fF,D2,U,_kq[1]));
  setWQ(H,ikBasis(r.hAlong,r.hPalm,along,palm,_kq[2]))}
const _vq=new T.Quaternion(),_vq2=new T.Quaternion(),_vq3=new T.Quaternion(),_ve=new T.Euler(),_vv=[0,1,2,3,4,5,6,7,8,9].map(()=>new T.Vector3());
// peça procedural da recarga (Moedor: caixa de munição presa do lado esquerdo; Trovão: carregador rápido com 6 balas, só aparece na troca)
function vmRlPiece(hv,al,gs){const g=new T.Group(),k=gs.k,w=gs.w,hh=gs.hh,dz=hh*.18*k;
  if(hv){const bx=new T.Mesh(boxGeo(.085,.07,.05),M(al?0x3a2450:0x2f3a2a,{roughness:.6,metalness:.3}));g.add(bx);const st_=new T.Mesh(boxGeo(.07,.012,.052),M(al?0x8cff3a:0xffc23a,{emissive:al?0x1c4008:0x302000}));st_.position.y=.03;g.add(st_);
    g.userData.home=gs.grip.clone().lerp(gs.sup,.55).add(new T.Vector3(0,-.02,dz+.03));g.userData.r=.03}
  else{const ld=new T.Group(),disc=new T.Mesh(new T.CylinderGeometry(.018,.018,.008,12),M(0x2b2f36,{metalness:.6}));disc.rotation.x=Math.PI/2;ld.add(disc);
    for(let i=0;i<6;i++){const a=i/6*Math.PI*2,b=new T.Mesh(new T.CylinderGeometry(.0045,.0045,.02,6),M(al?0x8cff3a:0xc9a24a,{metalness:.7,emissive:al?0x1c4008:0}));b.rotation.x=Math.PI/2;b.position.set(Math.cos(a)*.011,Math.sin(a)*.011,-.012);ld.add(b)}
    g.add(ld);g.userData.load=ld;ld.visible=false;g.userData.home=gs.grip.clone().lerp(gs.tip,.42).add(new T.Vector3(0,hh*k*.25,dz*.6));g.userData.r=.012}
  return g}
/* ===== X1 / Todos contra todos: barra de armas embaixo (estilo Minecraft): 3 principais, 1 pistola e a faca ===== */
const HOT_PREF=[['m4','rifle','burst','semi','lmg'],['p90','thompson','uzi','dualuzi','shotgun','auto12','minigun'],['awm','hunt','dmr']];
function hotOkMain(k,f){return !!WEAP[k]&&!WEAP[k].hidden&&WEAP[k].cat!=='pist'&&bombAllowed(k,f)}
function hotOkPist(k,f){return !!WEAP[k]&&!WEAP[k].hidden&&WEAP[k].cat==='pist'&&bombAllowed(k,f)}
// guardado em S.x1Hot {m:[3 principais], p:pistola}; vale o lado do personagem (armas só de soldado / só de alien)
function hotCfg(f){f=f||me;const H=S.x1Hot&&typeof S.x1Hot==='object'?S.x1Hot:{};let m=(Array.isArray(H.m)?H.m:[]).slice(0,3);
  for(let i=0;i<3;i++){if(!hotOkMain(m[i],f)||m.indexOf(m[i])<i){m[i]=(HOT_PREF[i].concat(...HOT_PREF).find(k=>hotOkMain(k,f)&&!m.slice(0,i).includes(k)))||''}}
  const p=hotOkPist(H.p,f)?H.p:basePistol(f);return {m,p}}
function hotSave(m,p){S.x1Hot={m,p};save()}
let hotTgt=0;
const hotHas=k=>{const c=hotCfg(me);return c.m.includes(k)||c.p===k};
function hotPick(k,key){const c=hotCfg(me);if(key==='sec'){c.p=k;hotTgt=3}else{const t=hotTgt<3?hotTgt:0,j=c.m.indexOf(k);if(j>=0&&j!==t)c.m[j]=c.m[t];c.m[t]=k;hotTgt=(t+1)%3}
  hotSave(c.m,c.p);if(mode&&me.alive&&(prepT>0||arenaShopOk())){const i=hotIndex(me);hotApply(me);equip(me);if(i>0)hotSelect(me,i)}sfx.pick&&sfx.pick();renderWeps()}
function hotEditor(){const c=hotCfg(me),L=c.m.concat([c.p,'mel']),w=document.createElement('div');w.className='hoted';const h=document.createElement('b');h.textContent='Sua barra de armas:';w.append(h);
  L.forEach((k,i)=>{const b=document.createElement('button');b.type='button';b.className='hs'+(i===hotTgt?' sel':'');const n=document.createElement('i');n.textContent=i+1;b.append(n);
    if(i===4){const kn=document.createElement('span');kn.className='hsk';kn.textContent='🔪';b.append(kn)}else if(k)b.append(wepImg(k));const t=document.createElement('em');t.textContent=i<3?(WEAP[k]?WEAP[k].name:'—'):i===3?(WEAP[k]?WEAP[k].name:''):'Faca';b.append(t);
    b.addEventListener('click',()=>{if(i<4){hotTgt=i;renderWeps()}else sub('A faca já vem na barra',1.2)});w.append(b)});return w}
function hotApply(f){if(f===me){const c=hotCfg(me);me.hot=c.m.concat([c.p,'mel']);me.hotI=0;me.main=c.m[0]||'';me.sec=c.p}}
function hotIndex(f){if(!f.hot)return 0;if(f.slot==='mel')return 4;if(f.slot==='sec')return 3;const i=f.hot.indexOf(f.main);return i>=0&&i<3?i:0}
const hotOn=()=>arenaMode()&&!!mode&&!!me.hot;
function hotSelect(f,i){if(!f.hot||f.swing>0||f.zombie||!f.alive)return;i=((i%5)+5)%5;const k=f.hot[i];
  if(i===4){swapWeapon(f,'mel')}else if(i===3){swapWeapon(f,'sec')}
  else{if(!k)return;if(f.slot==='main'&&f.main===k)return;if(f.cur==='prim'&&f.ammo[f.prim]){f.ammo[f.prim].mag=f.mag;f.ammo[f.prim].res=f.res}
    if(swapOn(f))swapBegin(f,f.slot,'main');f.main=k;f.cur='';selectSlot(f,'main');if(f===me)tone(700,500,.05,.05,'square')}
  f.hotI=i;hotDraw()}
function hotNext(f,d){hotSelect(f,hotIndex(f)+(d||1))}
let _hotKey='';
function hotDraw(force){const el=$('hot');if(!el)return;const on=hotOn()&&me.alive&&!me.zombie;el.style.display=on?'':'none';document.body.classList.toggle('hotbar',hotOn());if(!on){_hotKey='';return}
  const i0=hotIndex(me),key=me.hot.join()+me.char+(force?Math.random():'');
  if(key!==_hotKey){_hotKey=key;el.textContent='';me.hot.forEach((k,i)=>{const b=document.createElement('button');b.type='button';b.className='hs'+(i===i0?' sel':'');b.dataset.i=i;
      const n=document.createElement('i');n.textContent=i+1;b.append(n);if(i===4){const kn=document.createElement('span');kn.className='hsk';kn.textContent='🔪';b.append(kn)}else if(k){b.append(wepImg(k))}
      const a=document.createElement('em');b.append(a);b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(editing)return;if(canPlay())hotSelect(me,i)});el.append(b)})}
  // munição pequena de cada arma (cada uma guarda a sua)
  [...el.children].forEach((b,i)=>{b.classList.toggle('sel',i===i0);const k=me.hot[i],em=b.querySelector('em');let t='';if(i<4&&k&&WEAP[k]){if(me.cur==='prim'&&me.prim===k)t=me.mag+'/'+(me.res===Infinity?'∞':me.res);else{const a=me.ammo[k];t=a?a.mag+'/'+(a.res===Infinity?'∞':a.res):WEAP[k].mag+''}}if(em.textContent!==t)em.textContent=t})}

/* ===== Rig fase 4 (Soldado 1 e Alien 1 com a animação nova): troca de arma com tempo, engatilhar, plantar e desarmar com as mãos =====
   SWAP_T: tempos de guardar e puxar por espaço (fácil de mudar). Durante a troca não dá para atirar, golpear nem recarregar;
   trocar de novo no meio inverte sem saltar. Vale para o jogador e para os bots com Soldado 1/Alien 1 e a animação nova. */
const SWAP_T={holster:{main:.2,sec:.15,mel:.1},draw:{main:.3,sec:.25,mel:.15}};
// vale para todos os personagens e modos (sem esqueleto: a arma só abaixa e sobe no tempo)
const swapOn=f=>!!f.model&&f.kind!=='remote';
function swLower(f){const h=f.model;if(!h||h.type==='rig')return;const L=f.sw?swVis(f).L:0;
  for(const k in h.guns||{}){const g=h.guns[k];if(!g)continue;if(g.userData.swX==null)g.userData.swX=g.rotation.x;g.rotation.x=g.userData.swX+(g.visible?L*1.1:0)}
  for(const k in h.melee||{}){const g=h.melee[k];if(!g)continue;if(g.userData.swX==null)g.userData.swX=g.rotation.x;g.rotation.x=g.userData.swX+(g.visible?L*1.1:0)}}
function swapBegin(f,from,to){const H=s=>SWAP_T.holster[s]||.2,Dr=s=>SWAP_T.draw[s]||.3,s=f.sw;
  if(s&&to===s.a){if(s.t<s.h){const p=s.t/s.h;f.sw={a:s.b,b:s.a,h:H(s.b),d:Dr(s.a),t:0};f.sw.t=f.sw.h+(1-p)*f.sw.d}
    else{const q=(s.t-s.h)/s.d;f.sw={a:s.b,b:s.a,h:H(s.b),d:Dr(s.a),t:0};f.sw.t=(1-q)*f.sw.h}return}
  f.sw={a:from,b:to,h:H(from),d:Dr(to),t:0}}
// o que aparece na mão agora: espaço visível, quanto está abaixado (L: 0 em cima, 1 guardado) e progresso do puxar (r)
function swVis(f){const s=f.sw;if(!s)return {slot:f.slot,L:0,r:1};if(s.t<s.h)return {slot:s.a,L:s.t/s.h,r:0};const r=clamp((s.t-s.h)/s.d,0,1);return {slot:s.b,L:1-r,r}}
const slotGun=(f,s)=>s==='mel'?null:s==='main'?mainGun(f):f.sec;
// bomba: quem está plantando ou desarmando agora (o progresso vem do jogo: BOMB.pp/BOMB.dp; o gesto só acompanha)
function bombActOf(f){if(window.__bombAct&&f===me)return window.__bombAct;   // __bombAct: só para testes (força o gesto no Treino)
  if(typeof BOMB==='undefined'||!bombMode()||!f||!f.alive)return null;
  if(BOMB.st==='carry'&&BOMB.by===f.id&&BOMB.pp>0)return {k:'plant',p:BOMB.pp};
  if(BOMB.st==='plant'&&BOMB.dBy===f.id&&BOMB.dp>0)return {k:f.kit?'kit':'hand',p:BOMB.dp};return null}
// aparelhos (procedurais): bomba com teclado, fios e visor; controle do kit; alicate. Escala em metros (1ª pessoa)
function bombDevice(al){const g=new T.Group(),body=M(al?0x3a2450:0x3b4048,{roughness:.6,metalness:.4}),dark=M(0x16181c,{roughness:.8}),key=M(0xb8bec8,{metalness:.3,roughness:.4});
  const box=new T.Mesh(boxGeo(.16,.05,.11),body);g.add(box);const pad=new T.Mesh(boxGeo(.07,.006,.07),dark);pad.position.set(.035,.028,.01);g.add(pad);
  const keys=[];for(let i=0;i<9;i++){const kk=new T.Mesh(boxGeo(.016,.007,.016),key.clone());kk.position.set(.035+(i%3-1)*.021,.033,.01+(Math.floor(i/3)-1)*.021);g.add(kk);keys.push(kk)}
  const go=new T.Mesh(boxGeo(.05,.008,.014),M(0x2fd25a,{emissive:0x0a3a14}));go.position.set(.035,.033,.052);g.add(go);
  const scr=new T.Mesh(boxGeo(.06,.004,.03),Basic(0x112016));scr.position.set(-.04,.027,-.02);g.add(scr);const bar=new T.Mesh(boxGeo(.056,.005,.008),Basic(al?0x8cff3a:0xff3a2a));bar.position.set(-.04,.029,-.02);g.add(bar);
  const led=new T.Mesh(boxGeo(.01,.006,.01),Basic(0xff2a2a));led.position.set(-.065,.03,.04);g.add(led);
  const wires=[];[0xff3030,0x3080ff,0xffd030].forEach((c,i)=>{const wg=new T.Group(),a=new T.Mesh(new T.CylinderGeometry(.0035,.0035,.05,6),M(c)),b=a.clone();a.rotation.z=Math.PI/2;a.position.x=-.025;b.rotation.z=Math.PI/2;b.position.x=.025;wg.add(a,b);wg.position.set(-.04,.034,.01+i*.016);g.add(wg);wires.push({g:wg,a,b})});
  g.userData={keys,go,bar,led,wires,top:.033};return g}
function kitDevice(al){const g=new T.Group(),c=M(al?0x2b1d36:0x2a2f38,{roughness:.6,metalness:.3});const b=new T.Mesh(boxGeo(.07,.022,.11),c);g.add(b);
  const scr=new T.Mesh(boxGeo(.05,.004,.04),Basic(0x0e1a24));scr.position.set(0,.012,-.022);g.add(scr);const bar=new T.Mesh(boxGeo(.046,.005,.01),Basic(al?0x8cff3a:0x39e6ff));bar.position.set(0,.014,-.022);g.add(bar);
  const keys=[];for(let i=0;i<4;i++){const kk=new T.Mesh(boxGeo(.014,.006,.014),M(0xd8dde4));kk.position.set((i%2-.5)*.022,.014,.018+Math.floor(i/2)*.02);g.add(kk);keys.push(kk)}
  const ant=new T.Mesh(new T.CylinderGeometry(.003,.003,.05,6),c);ant.position.set(.025,.01,-.07);ant.rotation.x=Math.PI/2;g.add(ant);g.userData={keys,bar,top:.014};return g}
function pliers(){const g=new T.Group(),m=M(0x9aa0a8,{metalness:.8,roughness:.3}),r=M(0xd03030,{roughness:.6});
  for(const s of [-1,1]){const j=new T.Mesh(boxGeo(.006,.006,.035),m);j.position.set(s*.004,0,-.02);j.rotation.y=s*.12;g.add(j);const hd=new T.Mesh(boxGeo(.009,.009,.06),r);hd.position.set(s*.012,0,.03);hd.rotation.y=-s*.18;g.add(hd)}return g}
// dedo indicador esticado (as luvas/garras do modelo são um punho fechado, sem ossos nos dedos): peça presa ao osso da mão
function fingerFor(par,al,len){const g=new T.Group(),m=M(al?0x6a3d8f:0x3a3c44,{roughness:.7});const c=new T.Mesh(new T.CylinderGeometry(.012,.014,len,8),m);c.position.y=len/2;g.add(c);
  const tip=al?new T.Mesh(new T.ConeGeometry(.009,.022,8),M(0xd8c8f0,{roughness:.4})):new T.Mesh(new T.SphereGeometry(.009,8,6),m);tip.position.y=len+(al?.009:0);g.add(tip);g.visible=false;par.add(g);return g}
const vmArmL=(V,S,W,pole,al,pa)=>vmArm(V,'Left',S,W,pole,al,pa);
// dedo indicador esticado e alicate na mão direita (aparelho da bomba)
function vmTool(V){const f=FPV.fing,pl=FPV.pl;if(!f||!(f.visible||(pl&&pl.visible))||!FPV.devTgt)return;const H=V.B.RightHand,hp=H.getWorldPosition(new T.Vector3()),hq=H.getWorldQuaternion(new T.Quaternion()),al=V.rest.Right.hAlong.clone().applyQuaternion(hq).normalize();
  const base=hp.clone().addScaledVector(al,.075*VM.as),to=FPV.devTgt.clone().sub(base),L=clamp(to.length(),.02,.13);to.normalize();
  const fl=FPV.g.worldToLocal(base.clone()),q=FPV.g.getWorldQuaternion(new T.Quaternion()).invert();
  if(f.visible){f.position.copy(fl);f.quaternion.setFromUnitVectors(_AY,to.clone().applyQuaternion(q));f.scale.set(1,L/.05,1)}
  if(pl&&pl.visible){pl.position.copy(fl);const d=to.clone().applyQuaternion(q);pl.quaternion.setFromUnitVectors(new T.Vector3(0,0,-1),d)}}
function vmBuild(){const W_=WEAP[me.prim],sk=smKey(sideOf(me.char),W_.sm);
  FPV.piv=new T.Group();FPV.g.add(FPV.piv);const holder=new T.Group();holder.rotation.y=-Math.PI/2;FPV.piv.add(holder);
  FPV.tip=new T.Object3D();FPV.sm=smBuild(sk,W_.len*VM.gs,FPV.tip,W_.ads||W_.scope?2:1);FPV.sm.add(FPV.tip);holder.add(FPV.sm);
  const C=CHARS[me.char];FPV.arms=C&&C.rigSrc?vmArmsBuild(C):null;if(FPV.arms)FPV.g.add(FPV.arms.root);
  if(!FPV.flashTex){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,250,220,1)');gr.addColorStop(.35,'rgba(255,200,90,.7)');gr.addColorStop(1,'rgba(255,140,40,0)');x.fillStyle=gr;x.fillRect(0,0,64,64);FPV.flashTex=new T.CanvasTexture(c)}
  FPV.flash=new T.Sprite(new T.SpriteMaterial({map:FPV.flashTex,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:.55}));FPV.flash.visible=false;FPV.flash.scale.setScalar(.05);FPV.tip.add(FPV.flash);
  FPV.st={vx:0,vz:0,lx:me.pos.x,lz:me.pos.z,yaw:me.yaw,yr:0,ox:0,oy:0,oz:0,orx:0,ory:0,orz:0,vox:0,voy:0,voz:0,vrx:0,vry:0,vrz:0,fcd:0,thrN:me.thrN||0,thrT:9,wall:0,land:0,wasG:true};FPV.kick=0;FPV.ads=me.zoom?1:0}
const _AX=new T.Vector3(1,0,0),_AY=new T.Vector3(0,1,0),_AZ=new T.Vector3(0,0,1);
function vmTick(dt){const W_=WEAP[me.prim],an=FPV.sm,V=FPV.arms,piv=FPV.piv,st=FPV.st;fp2Sync();
  const gs=an.userData.gs,D=SMD[an.userData.sm];
  // mirar: a arma sobe até o eixo da óptica ficar no centro da câmera (suave; toques rápidos invertem no meio sem saltar)
  const adsT=me.zoom&&(W_.ads||W_.scope)&&me.reload<=0?1:0;FPV.ads+=(adsT-FPV.ads)*Math.min(1,dt*12);const a=FPV.ads,ae=a*a*(3-2*a);FP2.fov=66-10*ae;
  // movimento: velocidade no espaço da câmera, giro, arranque e freada (transferência de peso nos braços)
  const idt=1/Math.max(dt,1e-3);let dx=me.pos.x-st.lx,dz=me.pos.z-st.lz;st.lx=me.pos.x;st.lz=me.pos.z;if(dx*dx+dz*dz>4)dx=dz=0;
  const sy=Math.sin(me.yaw),cy=Math.cos(me.yaw),vF=(-dx*sy-dz*cy)*idt,vS=(dx*cy-dz*sy)*idt;const pvF=st.vx,pvS=st.vz;st.vx+=(vF-st.vx)*Math.min(1,dt*10);st.vz+=(vS-st.vz)*Math.min(1,dt*10);
  const aF=(st.vx-pvF)*idt,aS=(st.vz-pvS)*idt;let dyw=me.yaw-st.yaw;dyw=Math.atan2(Math.sin(dyw),Math.cos(dyw));st.yaw=me.yaw;st.yr+=(dyw*idt-st.yr)*Math.min(1,dt*10);
  if(me.ground&&!st.wasG)st.land=1;st.wasG=me.ground;st.land=Math.max(0,st.land-dt*4);
  const calm=1-.8*ae,mv=Math.min(1,(me.moveAmt||0)),bob=me.ground&&!me.flying?mv:0;
  // molas (posição e giro) puxadas pela aceleração e pelo giro; ao parar, voltam sem saltar (amortecidas)
  const tgt=[clamp(-aS*.0016,-.025,.025)-clamp(st.yr*.004,-.02,.02),clamp(-st.land*.03,-.03,0)+clamp(Math.abs(aF)*-.0004,-.01,0),clamp(aF*.0018,-.025,.025),
    clamp(aF*-.004,-.05,.05),clamp(st.yr*.012,-.06,.06),clamp(aS*.006+st.yr*.01,-.08,.08)];
  const sp=(o,v,t)=>{const kk=120,cc=17;st[v]+=((t-st[o])*kk-st[v]*cc)*dt;st[o]+=st[v]*dt};
  sp('ox','vox',tgt[0]);sp('oy','voy',tgt[1]);sp('oz','voz',tgt[2]);sp('orx','vrx',tgt[3]);sp('ory','vry',tgt[4]);sp('orz','vrz',tgt[5]);
  // tiro: recuo da arma só para trás (a câmera já sobe pelo recuo do jogo; não aplica duas vezes)
  if((me.fireCd||0)>st.fcd+.02&&me.cur==='prim'){FPV.kick=1;FPV.flashT=.035;FPV.flash.material.rotation=Math.random()*6.28}st.fcd=me.fireCd||0;FPV.kick=Math.max(0,FPV.kick-dt*12);
  FPV.flashT=(FPV.flashT||0)-dt;FPV.flash.visible=FPV.flashT>0;if(FPV.flash.visible)FPV.flash.scale.setScalar(.045+Math.random()*.02);
  // perto da parede: recolhe e levanta a arma (o tiro continua saindo da câmera e para na parede)
  const wd=rayWorld(camPos,camDir,1.2);st.wall+=((wd<.95?clamp((.95-wd)/.6,0,1):0)-st.wall)*Math.min(1,dt*10);const wl=st.wall;
  // granada: a mão de apoio sai da arma, lança e volta
  if((me.thrN||0)!==st.thrN){st.thrN=me.thrN||0;st.thrT=0}st.thrT+=dt;
  // recarga (mesma fonte da terceira pessoa: f.reload)
  const rlT=W_.shell?W_.shell:(W_.reload||1)*((me.fx&&me.fx.rel)||1),rk=me.reload>0&&!me.shellRl?clamp(1-me.reload/rlT,0,1):-1;
  const e=x=>x<0?0:x>1?1:x,sm=x=>{x=e(x);return x*x*(3-2*x)};
  let tilt=0,tiltP=0;if(rk>=0){if(D.rl==='mag'&&an.userData.mag){tilt=sm(rk/.12)*(1-sm((rk-.84)/.14))}else{const p=rlPose(D.rl,rk);tilt=p.roll/.55;tiltP=p.pitch}}
  if((me.shellRl&&me.reload>0)||(D.pump&&!W_.shell&&rk>=0))tilt=D.rl==='shells'?.3:.7;
  st.tl=(st.tl||0)+(tilt-(st.tl||0))*Math.min(1,dt*12);tilt=st.tl;   // sem saltos ao começar/terminar
  // pose da arma: descanso × mira
  const AF=clamp(camera.aspect/2.17,.72,1.05),hip=gs&&gs.pist?_vv[0].set(VM.pist[0]*AF,VM.pist[1],VM.pist[2]):_vv[0].set(VM.hip[0]*AF,VM.hip[1],VM.hip[2]);
  const ph=me.phase||0,bx=Math.cos(ph*.5)*.008*bob*calm,by=-Math.abs(Math.sin(ph*.5))*.009*bob*calm,br=Math.sin(ph*.5)*.012*bob*calm;
  _vq.setFromEuler(_ve.set(.03,.065,-.04));_vq2.identity();
  let ads=_vv[1].set(0,0,-VM.eye);if(gs){const r=gs.sight.rear;ads.sub(_vv[2].set(-r.z,r.y,r.x))}else ads.set(0,-.08,-.3);
  piv.position.lerpVectors(hip,ads,ae);piv.position.y-=Math.sin(ae*Math.PI)*.012;piv.quaternion.slerpQuaternions(_vq,_vq2,ae);
  piv.position.x+=st.ox*calm+bx-tilt*.08*(1-ae);piv.position.y+=st.oy*calm+by+tilt*.07-me.crouchK*.01*(1-ae);piv.position.z+=st.oz*calm+FPV.kick*(.022-.008*ae)+wl*.1+tilt*.07;
  const big=D.rl==='heavy'||D.rl==='rev'?Math.min(1,Math.abs(tilt)):0;if(big){piv.position.z-=big*(D.rl==='heavy'?.2:.12);piv.position.x-=big*.03;piv.position.y-=big*.02}   // Moedor/Trovão: afasta a arma para a troca aparecer inteira
  _vq3.setFromEuler(_ve.set(st.orx*calm+FPV.kick*.035*(1-ae)+wl*.6+tiltP*.5+tilt*.18,st.ory*calm+wl*.25+tilt*.3+(D.rl==='heavy'?big*.7:0),st.orz*calm+br-tilt*(D.rl==='heavy'?.15:D.mag&&D.mag.at[1]>0?-.45:.62)));piv.quaternion.multiply(_vq3);
  {const Lw=Math.max(FPV.swL||0,FPV.dvK||0),Le=Lw*Lw*(3-2*Lw);if(Le>0){piv.position.y-=.32*Le;piv.position.z+=.08*Le;piv.position.x+=.04*Le;piv.quaternion.multiply(_vq3.setFromEuler(_ve.set(-1.05*Le,.25*Le,.35*Le)))}piv.visible=(FPV.dvK||0)<.6}
  // inspecionar: a arma vem para a frente e gira mostrando os dois lados (as mãos seguem, presas à arma); armas longas ficam um pouco mais longe
  if(INSP.on&&!INSP.mel){const P=INSP.p,Lf=clamp((W_.len||.8)/.9,.6,1.5),pi_=gs&&gs.pist?1:0;piv.position.x+=P[0]*AF*(pi_?1.3:1);piv.position.y+=P[1]*(pi_?1.2:1);piv.position.z+=P[2]-Math.abs(P[4])*.09*(Lf-.5);
    piv.quaternion.multiply(_vq3.setFromEuler(_ve.set(P[3],P[4]*(pi_?1.1:.8),P[5])))}
  // pump/ferrolho entre os tiros
  an.rotation.set(0,0,0);an.position.set(0,0,0);
  if(D.bolt&&me.cycT>0){const c=clamp(1-me.cycT/.6,0,1),s_=Math.sin(c*Math.PI);an.rotation.x=.25*s_;an.position.y=-.012*s_}
  else if(D.pump&&me.cycT>0){const c=clamp(1-me.cycT/.5,0,1);an.position.x=Math.sin(c*Math.PI)*.03}
  if(me.crouchK==null)me.crouchK=0;me.crouchK+=((me.stance===1?1:0)-me.crouchK)*Math.min(1,dt*8);
  {const o=vmOff(ae);FPV.g.position.set(o[0],o[1],o[2])}FPV.g.rotation.set(0,0,0);FPV.g.scale.x=1;
  if(!gs||!an.userData.ready||!V){if(V)V.root.visible=false;return}
  V.root.visible=true;
  // material igual ao do corpo (mesma cor/tinta)
  if(V.char===CHARS[me.char]&&(!V.mat||V.matSrc!==me.model)){let mt=null;me.model.inner.traverse(o=>{if(!mt&&o.isSkinnedMesh)mt=o.material});if(mt){for(const m of V.meshes)m.material=mt;V.mat=mt;V.matSrc=me.model}}
  FPV.g.updateMatrixWorld(true);V.root.updateMatrixWorld(true);
  const L2W=v=>an.localToWorld(v),DIR=v=>v.transformDirection(an.matrixWorld),C2W=v=>FPV.g.localToWorld(v);
  const k=gs.k,mm=an.userData.mag,wrap=an.userData.wrap;
  if(D.rl==='heavy'&&!FPV.rlp){FPV.rlp=vmRlPiece(true,sideOf(me.char)==='r',gs);an.add(FPV.rlp);FPV.rlp.position.copy(FPV.rlp.userData.home)}
  // mão dominante: palma na pega, dedos para a frente, palma voltada para dentro (lado esquerdo da arma = +z da arma)
  const gz=gs.hh*k*.24,rAl=DIR(_vv[3].set(-1,gs.pist?-.6:-.38,0)),rPa=DIR(_vv[4].set(0,0,1));
  const rW=L2W(_vv[5].copy(gs.grip).add(_vv[6].set(gs.pist?gs.hh*k*.08:0,-.004,-gz)));rW.addScaledVector(rAl,-.068*VM.as).addScaledVector(rPa,-.02*VM.as);
  // mão de apoio: embaixo do guarda-mão, palma para cima
  let lW=null,lAl=null,lPa=null;
  const supP=(p,al,pa,up)=>{lAl=DIR(_vv[7].copy(al));lPa=DIR(_vv[8].copy(pa));lW=L2W(_vv[9].copy(p)).addScaledVector(lPa,-(up||.024)*VM.as).addScaledVector(lAl,-.07*VM.as)};
  // mão de apoio do lado esquerdo do guarda-mão (o dorso da luva fica à vista), dedos para a frente e para cima, palma voltada para a arma
  // pistola (v5, rig fase 3): a palma direita fica na traseira do cabo; a esquerda baixa e atrás, apoiando a lateral e a base da mão direita; a frente fica livre
  if(gs.pist)supP(gs.grip.clone().add(new T.Vector3(gs.hh*k*.1,-gs.hh*k*.16,gz*1.25)),_vv[7].set(-.4,.7,-.4),_vv[8].set(.1,.3,-1),.026);else supP(new T.Vector3(0,0,gz*1.1).add(gs.sup),_vv[7].set(-.75,.6,0),_vv[8].set(0,-.25,-1),.03);
  // recarga com peça: pega, tira, guarda, traz a nova, encaixa e volta
  if(mm){const hm=an.userData.magHome,H=(an.userData.magGH||.03)*k,home=_vv[2].set(-hm.x*k,hm.y*k,-hm.z*k);let mp=null,show=true,hand=0;
    if(rk>=0&&D.rl==='mag'){
      // rig fase 3 (R08/R10): a mão chega, fecha (segura parada), puxa na direção do encaixe (para baixo ou, na Colmeia, para cima), guarda,
      // traz a nova presa à mão, alinha, encaixa com um pequeno assentamento, a peça fica presa à arma e só então a mão solta e volta
      const dir=D.mag.at[1]>0?1:-1,down=H*(dir>0?1.5:2.2),off=FPV.g.worldToLocal(L2W(home.clone())),away=C2W(off.clone().set(dir>0?-.3:-.12,dir>0?-.35:-.55,-.15)),awayA=an.worldToLocal(away.clone());
      const pulled=home.clone().add(new T.Vector3(0,dir*down,0));let ang=0;
      if(rk<.14){hand=sm(rk/.14);mp=home.clone()}
      else if(rk<.18){hand=1;mp=home.clone()}
      else if(rk<.32){hand=1;mp=home.clone().lerp(pulled,sm((rk-.18)/.14))}
      else if(rk<.44){hand=1;const t=sm((rk-.32)/.12);mp=pulled.clone().lerp(awayA,t);show=t<.85;ang=t*.6}
      else if(rk<.56){hand=1;const t=sm((rk-.44)/.12);mp=awayA.clone().lerp(pulled,t);show=t>.12;ang=(1-t)*.6}
      else if(rk<.7){hand=1;mp=pulled.clone().lerp(home,sm((rk-.56)/.14))}
      else if(rk<.78){hand=1;mp=home.clone();mp.y-=dir*Math.sin((rk-.7)/.08*Math.PI)*H*.15}
      else if(rk<.84){hand=1;mp=home.clone()}
      else{hand=1-sm((rk-.84)/.12);mp=home.clone()}
      if(st.thrT<.55){mp=home.clone();show=true;hand=0;ang=0}   // lançando granada no meio da recarga: a peça fica encaixada e a mão de apoio vai lançar
      mm.visible=show;mm.position.set(-mp.x/k,mp.y/k,-mp.z/k);mm.rotation.set(0,0,ang);FPV.magHand=hand>0.99&&show;
      if(hand>0){const rq=new T.Quaternion().setFromAxisAngle(_AZ,ang),gp=mp.clone().add((dir>0?new T.Vector3(0,H*.2,(an.userData.magGW||.06)*k*.25):new T.Vector3(0,-H*.5,0)).applyQuaternion(rq)),hW=L2W(gp),pAl=DIR((dir>0?new T.Vector3(-.7,.5,0):new T.Vector3(-.6,.1,-.8)).applyQuaternion(rq)),pPa=DIR((dir>0?new T.Vector3(0,-.35,-1):new T.Vector3(0,1,0)).applyQuaternion(rq)),
        pW=hW.clone().addScaledVector(pPa,-.026*VM.as).addScaledVector(pAl,-.06*VM.as);lW.lerp(pW,hand);lAl.lerp(pAl,hand).normalize();lPa.lerp(pPa,hand).normalize()}}
    else{mm.visible=true;mm.position.copy(hm);mm.rotation.set(0,0,0)}}
  else if(rk>=0&&(D.rl==='heavy'||D.rl==='rev')){
    // v5 (rig fase 3): Moedor troca a caixa de munição do lado esquerdo; Trovão recebe um carregador rápido de 6 balas pelo lado, com o cotovelo baixo.
    // Mecanismo em 3 estados: aberto (arma girada mostrando o lado), recebendo (a peça na abertura) e fechado (a arma volta com um tranco).
    const hv=D.rl==='heavy',P=FPV.rlp||(FPV.rlp=vmRlPiece(hv,sideOf(me.char)==='r',gs));if(P.parent!==an)an.add(P);
    const home=P.userData.home,outD=new T.Vector3(0,hv?-.35:-.1,1).normalize(),far=an.worldToLocal(C2W(new T.Vector3(-.3,-.55,-.2))),near=home.clone().addScaledVector(outD,hv?.07:.06);
    let pp=home.clone(),vis=true,hk=0;
    if(hv){if(rk<.12)hk=sm(rk/.12);else if(rk<.18)hk=1;else if(rk<.3){hk=1;pp=home.clone().lerp(near,sm((rk-.18)/.12))}else if(rk<.42){hk=1;const t=sm((rk-.3)/.12);pp=near.clone().lerp(far,t);vis=t<.85}
      else if(rk<.56){hk=1;const t=sm((rk-.42)/.14);pp=far.clone().lerp(near,t);vis=t>.12}else if(rk<.7){hk=1;pp=near.clone().lerp(home,sm((rk-.56)/.14))}else if(rk<.8)hk=1;else hk=1-sm((rk-.8)/.14)}
    else{if(rk<.25){hk=sm(rk/.15);const t=sm(rk/.25);pp=far.clone().lerp(near,t);vis=t>.1}else if(rk<.82){hk=1;pp=near.clone().lerp(home,sm((rk-.25)/.2));vis=rk<.5}else{hk=1-sm((rk-.82)/.14);pp=home.clone();vis=false}}
    P.visible=true;P.position.copy(pp);if(hv)P.children.forEach(c=>c.visible=vis);else P.userData.load.visible=vis;
    if(hk>0){const pAl=DIR(new T.Vector3(-.4,.2,-.9)),pPa=DIR(new T.Vector3(0,.15,-1)),pW=L2W(pp.clone().addScaledVector(outD,P.userData.r||.02)).addScaledVector(pPa,-.025).addScaledVector(pAl,-.06*VM.as);lW.lerp(pW,hk);lAl.lerp(pAl,hk).normalize();lPa.lerp(pPa,hk).normalize()}
    st.lowElbow=hv?0:hk}
  else if(rk>=0){// sem peça separada: a mão de apoio trabalha embaixo da arma (balas, bomba, cartuchos)
    const t=sm(rk/.12)*(1-sm((rk-.86)/.14)),bump=Math.sin(rk*Math.PI*8)*.012*t,p=gs.grip.clone().lerp(gs.sup,.45).add(new T.Vector3(0,-.04*t+bump,.02*t));
    const pAl=DIR(new T.Vector3(-.5,.3,-.8)),pPa=DIR(new T.Vector3(0,.8,.5)),pW=L2W(p).addScaledVector(pPa,-.03).addScaledVector(pAl,-.07*VM.as);lW.lerp(pW,t);lAl.lerp(pAl,t).normalize();lPa.lerp(pPa,t).normalize()}
  // R09 (rig fase 3): uma carga visível por ciclo (Martelo, Falcão): o cartucho vem entre os dedos, a ponta entra na abertura, a mão empurra e volta vazia.
  // Um ciclo = uma unidade creditada (o jogo soma 1 no fim de cada ciclo). O último ciclo volta direto ao apoio. Coice: dois cartuchos no tempo da recarga.
  {const coice=D.pump&&!W_.shell&&rk>=0,shellOn=(me.shellRl&&me.reload>0)||coice;let sh=FPV.shell;
   if(shellOn&&gs.port){if(!sh){sh=FPV.shell=new T.Group();const c=new T.Mesh(new T.CylinderGeometry(.013,.013,.05,10),M(sideOf(me.char)==='r'?0x8cff3a:0xd8302a,{roughness:.45,emissive:sideOf(me.char)==='r'?0x1c4008:0x300806}));c.position.y=.008;const bs=new T.Mesh(new T.CylinderGeometry(.014,.014,.016,10),M(0xc9a24a,{metalness:.8,roughness:.3}));bs.position.y=-.02;sh.add(c,bs);sh.userData.L=.066}
     if(sh.parent!==an)an.add(sh);
     let t,last,first;if(coice){const c2=rk<.5?0:1;t=clamp((rk-(c2?.5:.06))/.42,0,1);first=c2===0;last=c2===1}else{t=clamp(1-me.reload/rlT,0,1);last=me.rlStop||me.mag+1>=W_.mag||me.res<=1}
     if(!coice){if(!st.shStarted){st.shStarted=true;st.shFirstMag=me.mag}first=me.mag===st.shFirstMag}
     const L=sh.userData.L,pd=gs.portDir,port=gs.port,app=port.clone().addScaledVector(pd,-L*.9),inn=port.clone().addScaledVector(pd,L*.35),below=an.worldToLocal(C2W(new T.Vector3(-.16,-.5,-.25)));
     let spos,vis=true,hk=1;
     if(t<.42){const e_=sm(t/.42);spos=below.clone().lerp(app,e_);if(first)hk=sm(t/.18)}
     else if(t<.78){spos=app.clone().lerp(inn,sm((t-.42)/.36));vis=t<.74}
     else{const e_=sm((t-.78)/.22);spos=inn.clone().lerp(last?gs.sup:below,e_);vis=false;if(last)hk=1-e_}
     sh.visible=vis;sh.position.copy(spos);sh.quaternion.setFromUnitVectors(_AY,pd);
     const pAl=DIR(pd.clone()),pPa=DIR(pd.y!==0?new T.Vector3(0,0,1):new T.Vector3(0,1,0)),pW=L2W(spos.clone().addScaledVector(pd,-L*.55)).addScaledVector(pPa,-.02).addScaledVector(pAl,-.06*VM.as);
     lW.lerp(pW,hk);lAl.lerp(pAl,hk).normalize();lPa.lerp(pPa,hk).normalize()}
   else{if(sh)sh.visible=false;if(!(me.shellRl&&me.reload>0))st.shStarted=false}}
  // granada: a mão de apoio solta a arma, lança e volta (a mão dominante continua na pega)
  if(st.thrT<.55){const t=st.thrT/.55,out=sm(t/.25)*(1-sm((t-.7)/.3)),arc=C2W(new T.Vector3(-.3+t*.18,-.16+Math.sin(t*Math.PI)*.1,-.42-t*.2)),al=C2W(new T.Vector3(.0,1,-.6)).sub(C2W(new T.Vector3())).normalize(),pa=C2W(new T.Vector3(.3,0,-1)).sub(C2W(new T.Vector3())).normalize();
    lW.lerp(arc,out);lAl.lerp(al,out).normalize();lPa.lerp(pa,out).normalize()}
  // rig fase 4: ENGATILHAR — ao puxar a arma (fim do tempo de puxar) e depois de recarregar com a arma vazia (dentro do tempo atual da recarga)
  {let rf=-1;if(FPV.swR>=0)rf=clamp((FPV.swR-.35)/.65,0,1);else if(INSP.on&&INSP.rf>=0)rf=.35+INSP.rf*.65;else if(rk>=0&&D.rl==='mag'&&me.mag===0&&rk>.84)rf=clamp((rk-.84)/.16,0,1);
   if(rf>=0&&rf<1){const hw=sm(rf/.35)*(1-sm((rf-.75)/.25)),pull=rf>.35&&rf<.75?Math.sin((rf-.35)/.4*Math.PI):0;
     if(D.pump){an.position.x+=pull*.035}else if(D.bolt){an.rotation.x+=pull*.25}
     else{const rp=gs.pist?new T.Vector3(.02,gs.hh*k*.38,gs.hh*k*.22):new T.Vector3(-gs.w*k*.08,gs.hh*k*.33,gs.hh*k*.28);rp.x+=pull*.035;an.position.x+=pull*.006;
       const pAl=DIR(gs.pist?new T.Vector3(-.3,-.3,-.9):new T.Vector3(-.4,.7,0)),pPa=DIR(gs.pist?new T.Vector3(0,-1,0):new T.Vector3(0,-.2,-1)),pW=L2W(rp).addScaledVector(pPa,-.024).addScaledVector(pAl,-.06*VM.as);
       lW.lerp(pW,hw);lAl.lerp(pAl,hw).normalize();lPa.lerp(pPa,hw).normalize()}
     // armas de energia (aliens): a ativação acende um brilho na arma
     if(sideOf(me.char)==='r'){if(!FPV.glow){FPV.glow=new T.Sprite(new T.SpriteMaterial({map:FPV.flashTex,color:0x8cff3a,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));}if(FPV.glow.parent!==an)an.add(FPV.glow);FPV.glow.position.set(-gs.w*k*.1,gs.hh*k*.3,gs.hh*k*.2);FPV.glow.visible=pull>.05;FPV.glow.scale.setScalar(.05+.05*pull);FPV.glow.material.opacity=.8*pull}}
   else if(FPV.glow)FPV.glow.visible=false}
  // rig fase 4: PLANTAR / DESARMAR — aparelho no canto de baixo da tela; a mão esquerda segura, o indicador da direita aperta as teclas
  // (ou o alicate corta os fios, sem kit). O progresso é o do jogo (BOMB.pp / BOMB.dp); cancelar solta o aparelho e a arma volta.
  {const dv=FPV.dvK||0,act=FPV.dvAct,al=sideOf(me.char)==='r';
   if(!FPV.dev){FPV.dev=bombDevice(al);FPV.kitD=kitDevice(al);FPV.pl=pliers();FPV.fing=fingerFor(FPV.g,al,.05);for(const o of [FPV.dev,FPV.kitD,FPV.pl])FPV.g.add(o)}
   for(const o of [FPV.dev,FPV.kitD,FPV.pl,FPV.fing])if(o.parent!==FPV.g)FPV.g.add(o);
   const kitM=act&&act.k==='kit',D_=kitM?FPV.kitD:FPV.dev;FPV.dev.visible=dv>.02&&!kitM;FPV.kitD.visible=dv>.02&&kitM;FPV.pl.visible=dv>.02&&act&&act.k==='hand';FPV.fing.visible=dv>.02&&act&&act.k!=='hand';
   if(dv>.02&&act){const de=dv*dv*(3-2*dv);D_.scale.setScalar(kitM?2.3:2.6);D_.position.set((kitM?.2:.26)*AF,-.37-(1-de)*.4,-.72);D_.rotation.set(.8,kitM?-.2:-.3,0);D_.updateMatrixWorld(true);
     const U=D_.userData,p_=act.p,dl=v=>D_.localToWorld(v),dd=v=>v.transformDirection(D_.matrixWorld);
     U.bar.scale.x=Math.max(.02,act.k==='hand'?1:p_);U.bar.position.x=(kitM?0:-.04)-(1-U.bar.scale.x)*.028;
     let tgt=null;
     if(act.k==='hand'){const n=Math.min(2,Math.floor(p_*3.2)),cut=U.wires.map((w,i)=>p_>(i+1)/3.3);U.wires.forEach((w,i)=>{w.b.position.x=cut[i]?.034:.025;w.b.rotation.y=cut[i]?.5:0});tgt=U.wires[n].g.getWorldPosition(new T.Vector3());}
     else{const keys=U.keys,N=kitM?6:8,ph=Math.min(.999,p_/.9)*N,ki=Math.floor(ph),fr=ph-ki,goT=!kitM&&p_>.9;let kk=goT?U.go:keys[(ki*(kitM?3:5)+(kitM?1:2))%keys.length];
       keys.forEach((q,i)=>q.position.y=U.top);if(U.go)U.go.position.y=U.top;const dep=Math.sin((goT?(p_-.9)/.1*2%1:fr)*Math.PI);kk.position.y=U.top-.003*dep;tgt=dl(kk.position.clone().add(new T.Vector3(0,.006+.022*(1-dep),0)))}
     // mão esquerda segurando a lateral do aparelho
     const lAl2=dd(new T.Vector3(0,.2,-1)),lPa2=dd(new T.Vector3(1,0,0)),lW2=dl(new T.Vector3(kitM?-.045:-.088,-.01,.01)).addScaledVector(lPa2,-.06).addScaledVector(lAl2,-.05*VM.as);
     lW.lerp(lW2,de);lAl.lerp(lAl2,de).normalize();lPa.lerp(lPa2,de).normalize();
     // mão direita: acima da tecla/fio, apontando para baixo
     const sc_=D_.scale.x,rW2=tgt.clone().addScaledVector(dd(new T.Vector3(0,1,0)),.045*sc_).addScaledVector(dd(new T.Vector3(0,0,1)),.05*sc_).addScaledVector(dd(new T.Vector3(1,0,0)),.025*sc_),rAl2=tgt.clone().sub(rW2).normalize(),rPa2=dd(new T.Vector3(-1,0,0));rW2.addScaledVector(rAl2,-.02);
     rW.lerp(rW2,de);rAl.lerp(rAl2,de).normalize();rPa.lerp(rPa2,de).normalize();FPV.devTgt=tgt}}
  const cq=FPV.g.getWorldQuaternion(_vq3),S_R=C2W(_vv[0].set(VM.shR[0]*AF,VM.shR[1],VM.shR[2])),S_L=C2W(_vv[1].set(VM.shL[0]*AF,VM.shL[1],VM.shL[2]));
  vmArm(V,'Right',S_R,rW,_vv[2].set(.75,-1,.25).applyQuaternion(cq),rAl,rPa);vmTool(V)
  const le=rk>=0?(st.lowElbow||0):0;st.lowElbow=0;vmArmL(V,S_L,lW,_vv[2].set(-.8+.5*le,-1,.2-.15*le).applyQuaternion(cq),lAl,lPa);if(FPV.rlp&&rk<0){FPV.rlp.position.copy(FPV.rlp.userData.home);if(FPV.rlp.userData.load)FPV.rlp.userData.load.visible=false;else FPV.rlp.children.forEach(c=>c.visible=true)}}

// rig fase 2 (terceira pessoa): na recarga a peça acompanha a mão de apoio (pega, tira, guarda, traz a nova, encaixa); nunca duas peças
function rigMagFollow(f,h){const W_=WEAP[f.prim],a=h.smA&&h.smA[f.prim];if(!a||!a.userData.mag||f.shellRl||SMD[a.userData.sm].rl!=='mag'||!h.B.LeftHand||f.cur!=='prim')return;
  const R=(W_.reload||1)*((f.fx&&f.fx.rel)||1),k=clamp(1-f.reload/R,0,1),mm=a.userData.mag,hm=a.userData.magHome,wrap=a.userData.wrap;
  const w=h.rs.thrT<.7?0:k<.14?0:k<.18?(k-.14)/.04:k<.56?1:k<.7?1-(k-.56)/.14:0;if(w<=0){mm.position.copy(hm);mm.visible=true;return}
  const B=h.B;B.LeftHand.getWorldPosition(_rv);B.LeftForeArm.getWorldPosition(_rv3);_rv3.subVectors(_rv,_rv3).normalize();_rv.addScaledVector(_rv3,.06);
  a.updateWorldMatrix(true,true);wrap.worldToLocal(_rv);mm.position.copy(hm).lerp(_rv,w);mm.visible=!(k>.38&&k<.46)}
// rig fase 4 (3ª pessoa): agachado, as duas mãos no aparelho no chão (plantar) ou na bomba (desarmar); kit na mão esquerda, alicate na direita
function rigRestOf(C){if(C.rigRest)return C.rigRest;const root=T.SkeletonUtils.clone(C.rigSrc.scene),B={};root.traverse(o=>{if(o.isBone)B[o.name]=o});root.updateMatrixWorld(true);const rest={},wp=o=>o.getWorldPosition(new T.Vector3()),wq=o=>o.getWorldQuaternion(new T.Quaternion());
  for(const sd of ['Left','Right']){const A=B[sd+'Arm'],F=B[sd+'ForeArm'],H=B[sd+'Hand'];const iA=wq(A).invert(),iF=wq(F).invert(),iH=wq(H).invert(),front=new T.Vector3(0,0,1),inw=new T.Vector3(sd==='Left'?-1:1,0,0),fd=wp(H).sub(wp(F)).normalize();
    rest[sd]={dA:F.position.clone().normalize(),dF:H.position.clone().normalize(),fA:front.clone().applyQuaternion(iA),fF:front.clone().applyQuaternion(iF),hAlong:fd.clone().applyQuaternion(iH),hPalm:inw.clone().applyQuaternion(iH)}}
  return C.rigRest=rest}
function rigBombIK(f,h,dt){const R=h.rs,ba=f.alive?bombActOf(f):null;R.bA=(R.bA||0)+((ba?1:0)-(R.bA||0))*Math.min(1,dt*8);if(ba)R.bAct=ba;const w=R.bA;
  const tools=h.bTools;if(w<.02){if(tools)for(const k in tools)tools[k].visible=false;return}
  const C=CHARS[f.char],rest=rigRestOf(C),B=h.B,act=R.bAct,al=sideOf(f.char)==='r';
  if(!h.bTools){h.bTools={dev:bombDevice(al),kit:kitDevice(al),pl:pliers()};h.bTools.dev.scale.setScalar(2.2);h.bTools.kit.scale.setScalar(1.6);h.bTools.pl.scale.setScalar(1.6);for(const k in h.bTools)scene.add(h.bTools[k])}
  const T_=h.bTools,sy=Math.sin(f.yaw),cy=Math.cos(f.yaw),fw=new T.Vector3(-sy,0,-cy),rt=new T.Vector3(cy,0,-sy);
  const far_=act.k!=='plant'&&Math.hypot(BOMB.x-f.pos.x,BOMB.z-f.pos.z)>2.5,gp=act.k==='plant'||far_?new T.Vector3(f.pos.x+fw.x*.42,groundAt(f.pos.x,f.pos.z,f.pos.y+.5,.1)+.06,f.pos.z+fw.z*.42):new T.Vector3(BOMB.x,BOMB.y+.12,BOMB.z);
  T_.dev.visible=(act.k==='plant'||far_)&&w>.3;if(T_.dev.visible){T_.dev.position.copy(gp);T_.dev.position.y-=.03;T_.dev.rotation.set(0,f.yaw+Math.PI,0)}
  const bob=Math.sin((act.p||0)*Math.PI*18)*.025;
  const lT=gp.clone().addScaledVector(rt,-.13).addScaledVector(fw,-.04),rT=gp.clone().addScaledVector(rt,.07).add(new T.Vector3(0,.07+Math.max(0,bob),0));
  const V={B,rest:{}};for(const sd of ['Left','Right']){const A=B[sd+'Arm'],F=B[sd+'ForeArm'],H=B[sd+'Hand'];V.rest[sd]=Object.assign({},rest[sd],{a:A.getWorldPosition(new T.Vector3()).distanceTo(F.getWorldPosition(new T.Vector3())),b:F.getWorldPosition(new T.Vector3()).distanceTo(H.getWorldPosition(new T.Vector3()))})}
  const down=new T.Vector3(0,-1,0);
  for(const [sd,tg,pole] of [['Left',lT,rt.clone().multiplyScalar(-1).add(down)],['Right',rT,rt.clone().add(down)]]){const H=B[sd+'Hand'],cur=H.getWorldPosition(new T.Vector3()),W=cur.lerp(tg,w),S=B[sd+'Arm'].getWorldPosition(new T.Vector3());
    const alw=fw.clone().add(new T.Vector3(0,-1.2,0)).normalize(),paw=sd==='Left'?rt.clone():rt.clone().negate();vmArm(V,sd,S,W,pole.normalize(),alw,paw,true)}
  T_.kit.visible=act.k==='kit';if(T_.kit.visible){B.LeftHand.getWorldPosition(T_.kit.position);T_.kit.position.addScaledVector(fw,.05);T_.kit.rotation.set(-.6,f.yaw+Math.PI,0)}
  T_.pl.visible=act.k==='hand';if(T_.pl.visible){B.RightHand.getWorldPosition(T_.pl.position);T_.pl.position.y-=.05;T_.pl.lookAt(gp)}
}
// rig fase 4 (3ª pessoa): arma principal nas costas e pistola no coldre da perna quando não estão na mão; troca de arma com a arma abaixando
function rigHang(h,bn,gunK,side,make){const B=h.B[bn];if(!B||!gunK||!WEAP[gunK]||!WEAP[gunK].sm)return null;const W_=WEAP[gunK],a=smBuild(smKey(side,W_.sm),W_.len*(bn==='Spine2'?.95:1),null,0,true),g=new T.Group();g.add(a);
  h.body.updateMatrixWorld(true);const o=make();const m=new T.Matrix4().makeBasis(o.x,o.y,o.z);m.setPosition(o.p);g.matrix.copy(h.body.matrixWorld).multiply(m);g.matrix.decompose(g.position,g.quaternion,g.scale);scene.add(g);g.updateMatrixWorld(true);B.attach(g);g.userData.k=gunK;return g}
function rigCarry(f,h,dt){if(!rigOn()||!f.alive&&!h.g.visible)return;const vs=swapOn(f)?swVis(f):{slot:f.slot,L:0,r:1},bw=(h.rs&&h.rs.bA)||0;
  const vk=vs.slot==='mel'?null:slotGun(f,vs.slot),vc=vs.slot==='mel'?'sword':'prim',key=(vk||'')+'|'+vc;
  if(h.visKey!==key){h.visKey=key;setHeroWeapon(h,vk&&WEAP[vk]?vk:f.prim,vc,f.mel,f.shield&&vs.slot===f.slot)}
  const hide=bw>.5||(!f.alive&&!!h.dropG);for(const k in h.guns)h.guns[k].visible=!hide&&vc==='prim'&&k===(vk||f.prim);for(const k in h.melee)h.melee[k].visible=!hide&&vc==='sword'&&k===f.mel;if(h.sword)h.sword.visible=!hide&&vc==='sword'&&f.mel==='sword';
  if(vs.L>0){const Le=vs.L*vs.L*(3-2*vs.L);h.arms[1].quaternion.multiply(_rq.setFromEuler(_rE.set(-1.3*Le,0,.3*Le)))}
  // costas e coldre
  const mg=f.main&&!isShield(f.main)&&WEAP[f.main]?f.main:null,sec=f.sec,side=h.side;
  if(h.backG&&h.backG.userData.k!==mg){h.backG.parent.remove(h.backG);h.backG=null}
  if(!h.backG&&mg&&!isShield(f.main))h.backG=rigHang(h,'Spine2',mg,side,()=>{const sp=h.B.Spine2.getWorldPosition(new T.Vector3());h.body.worldToLocal(sp);const br=new T.Vector3(-.55,.83,0).normalize(),z=new T.Vector3(0,0,1),x=br.clone().negate(),y=z.clone().cross(x).normalize();return {x,y,z,p:sp.add(new T.Vector3(0,.02,.3))}});
  if(h.holG&&h.holG.userData.k!==sec){h.holG.parent.remove(h.holG);h.holG=null}
  if(!h.holG&&sec)h.holG=rigHang(h,'RightUpLeg',sec,side,()=>{const lp=h.B.RightUpLeg.getWorldPosition(new T.Vector3());h.body.worldToLocal(lp);const br=new T.Vector3(0,-1,-.15).normalize(),z=new T.Vector3(1,0,0),x=br.clone().negate(),y=z.clone().cross(x).normalize();return {x,y,z,p:lp.add(new T.Vector3(.17,-.12,0))}});
  if(h.backG)h.backG.visible=f.alive&&(vs.slot!=='main'||hide);if(h.holG)h.holG.visible=f.alive&&(vs.slot!=='sec'||hide)}
// ===== rig fase 5: morte com variações (direção e força do tiro, tiro na cabeça, explosão), arma caindo da mão =====
// f.dieInfo vem do killFighter (direção de quem atirou → vítima, cabeça, explosão). Sem informação (jogador online), direção aleatória.
function rigDeathPick(f,h){const d=f.dieInfo&&time-(f.dieInfo.t||0)<1?f.dieInfo:{},sy=Math.sin(f.yaw),cy=Math.cos(f.yaw);let hx=d.x,hz=d.z;
  if(hx==null||!isFinite(hx)){const a=Math.random()*6.283;hx=Math.cos(a);hz=Math.sin(a)}
  const fwd=-hx*sy-hz*cy,rgt=hx*cy-hz*sy,s=rgt>=0?1:-1;
  let k=d.boom?'boom':Math.abs(rgt)>Math.abs(fwd)*1.2?'lado':fwd>0?'frente':'tras';if(d.head&&k==='tras')k='cabeca';
  const chest=new T.Vector3(f.pos.x,f.pos.y+.8,f.pos.z),dirOf=k_=>k_==='frente'?new T.Vector3(-sy,0,-cy):k_==='lado'?new T.Vector3(cy*s*.9+sy*.45,0,-sy*s*.9+cy*.45).normalize():k_==='boom'?new T.Vector3(hx,0,hz):new T.Vector3(sy,0,cy);
  const free=k_=>rayWorld(chest,dirOf(k_),1.6)>1.4;
  if(!free(k)){const alt=['tras','frente','lado'].find(q=>q!==k&&free(q));k=alt||'colapso'}
  const out={k,s,head:!!d.head};
  if(k==='boom'){const dw=dirOf('boom'),D=clamp(rayWorld(chest,dw,1.6)-.45,0,1.1);out.D=D;out.lx=hx*cy-hz*sy;out.lz=hx*sy+hz*cy;// direção no espaço do corpo
    {const lx=dw.x*Math.cos(-f.yaw)+dw.z*Math.sin(-f.yaw),lz=-dw.x*Math.sin(-f.yaw)+dw.z*Math.cos(-f.yaw);out.lx=lx;out.lz=lz}}
  return out}
function rigDeathClipT(R){const u=R.deadT,k=R.dv?R.dv.k:'';return k==='cabeca'?.75+u*1.6:k==='boom'?.9+Math.max(0,u-.3)*1.3:k==='tras'||k==='lado'?.55+u*1.2:u}
// a arma solta da mão e cai no chão (cópia da arma da mão com física simples)
function rigDropGun(f,h,dv){rigDropClear(h);const g=h.guns&&h.guns[f.prim];if(!g||!g.visible||f.cur!=='prim')return;g.updateMatrixWorld(true);const c=g.clone(true);g.matrixWorld.decompose(c.position,c.quaternion,c.scale);scene.add(c);
  const sy=Math.sin(f.yaw),cy=Math.cos(f.yaw),k=dv&&dv.k==='boom'?2.5:1;c.userData.v=new T.Vector3((Math.random()-.5)*1.2-sy*.6*k,1.8*k,(Math.random()-.5)*1.2-cy*.6*k);c.userData.w=new T.Vector3((Math.random()-.5)*6,(Math.random()-.5)*4,(Math.random()-.5)*6);c.userData.f=f;h.dropG=c;g.visible=false;DROPGUNS.push(c)}
function rigDropClear(h){if(h.dropG){scene.remove(h.dropG);const i=DROPGUNS.indexOf(h.dropG);if(i>=0)DROPGUNS.splice(i,1);h.dropG=null}}
const DROPGUNS=[],DEADV={t:0,p:null};
// a arma caída some junto com o corpo (antes só sumia enquanto ainda estava caindo)
function dropGunsTick(dt){for(const c of DROPGUNS){const f_=c.userData.f;if(f_&&f_.model&&!f_.model.g.visible)c.visible=false;const v=c.userData.v;if(!v)continue;const gy=groundAt(c.position.x,c.position.z,c.position.y+.3,.1)+.05;
  v.y-=14*dt;c.position.addScaledVector(v,dt);const w=c.userData.w;c.rotation.x+=w.x*dt;c.rotation.y+=w.y*dt;c.rotation.z+=w.z*dt;
  if(c.position.y<=gy){c.position.y=gy;if(Math.abs(v.y)>1.5){v.y=-v.y*.3;v.x*=.5;v.z*=.5;w.multiplyScalar(.4)}else{c.userData.v=null;const e=new T.Euler().setFromQuaternion(c.quaternion,'YXZ');c.rotation.set(0,e.y,0);c.rotateX(Math.PI/2);c.rotateY(Math.PI/2)}}   // deitada no chão (o cano da arma da mão fica no -Y dela)
  }}
function makeModel(charId){const C=CHARS[charId]||CHARS.ninja;ensureChar(charId);const h=rigFor(charId)&&C.rigSrc?makeRig(C):C.kind==='parts'&&C.parts?makeParts(C):C.kind==='gltf'&&C.src?makeGltf(C):makeProc(C.kind==='proc'?C:CHARS.ninja,false);h.side=sideOf(charId);return h}
function ensureShield(h){
  if(h.shieldM)return h.shieldM;const g=new T.Group();
  const pl=new T.Mesh(boxGeo(.74,1.08,.06),M(0x2a3a48,{metalness:.55,roughness:.35,transparent:true,opacity:.9}));
  const win=new T.Mesh(boxGeo(.46,.15,.075),Basic(0x9fe8ff,{transparent:true,opacity:.65}));win.position.y=.3;
  const r1=new T.Mesh(boxGeo(.8,.07,.09),M(0xffbf3c,{metalness:.4}));r1.position.y=.54;const r2=r1.clone();r2.position.y=-.54;
  const st=new T.Mesh(boxGeo(.36,.05,.08),Basic(0xffffff));st.position.set(0,-.05,-.035);
  g.add(pl,win,r1,r2,st);g.visible=false;g.position.set(-.52,1,-.05);g.rotation.y=Math.PI/2;h.g.add(g);h.shieldM=g;return g;
}
function setHeroWeapon(h,prim,cur,mel,shield){
  if(shield)ensureShield(h);if(h.shieldM)h.shieldM.visible=!!shield;
  mel=MELEE[mel]?mel:'sword';if(cur==='prim')ensureGun(h,prim);else if(mel!=='sword'&&MELEE[mel].model)ensureMelee(h,mel);
  for(const k in h.guns)h.guns[k].visible=cur==='prim'&&k===prim;if(h.dualL)h.dualL.visible=cur==='prim'&&prim==='dual';if(h.dualLs)for(const q in h.dualLs)h.dualLs[q].visible=cur==='prim'&&q===prim;for(const k in h.melee)h.melee[k].visible=cur==='sword'&&k===mel;h.sword.visible=cur==='sword'&&mel==='sword';
}
function rebuildModel(f){
  const old=f.model,vis=old.g.visible,pos=old.g.position.clone();scene.remove(old.g);if(old.dropG)rigDropClear(old);   // arma caída do corpo antigo não fica para sempre no chão
  f.model=makeModel(f.char);f.model.g.position.copy(pos);f.pos=f.model.g.position;f.model.g.visible=vis;scene.add(f.model.g);f.model.gskin=f.gskin||'';if(typeof applyCos==='function')applyCos(f);setHeroWeapon(f.model,f.prim,f.cur,f.mel,f.shield);applySkin(f);if(f.zombie)f.model.g.scale.setScalar(zt(f).sc);
}
const shadowMat=Basic(0x000000,{transparent:true,opacity:.35,depthWrite:false}),shadowGeo=new T.CircleGeometry(.5,20),ringGeo=new T.RingGeometry(.55,.7,28);
const bubbleGeo=new T.SphereGeometry(1.15,20,14);
function blob(s){const m=new T.Mesh(shadowGeo,shadowMat);m.rotation.x=-Math.PI/2;m.scale.setScalar(s);scene.add(m);return m}
function makeLabel(text,color){
  const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');
  x.font='bold 32px "Chakra Petch", sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=6;x.strokeStyle='rgba(0,0,0,.85)';x.strokeText(text,128,34);x.fillStyle=color;x.fillText(text,128,34);
  const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));s.scale.set(1.9,.48,1);return s;
}

/* ---- cores de roupa e de arma ---- */
const TINTS=['','#e74c3c','#3498db','#2ecc71','#f1c40f','#9b59b6','#ff7ac8','#1abc9c','#ecf0f1','#2c2f36'];
const GSKINS={'':'Original',ouro:'Ouro',camo:'Camuflada',neon:'Neon',gelo:'Gelo',rosa:'Rosa',noite:'Noite'};
function ownMat(o){if(!o.userData.c0){o.material=o.material.clone();o.userData.c0=o.material.color.clone();o.userData.e0=o.material.emissive?o.material.emissive.clone():null;o.userData.m0=o.material.metalness;o.userData.r0=o.material.roughness}}
function skinGun(g,sk){if(!g)return;g.traverse(o=>{if(!o.isMesh||!o.material||o.material.isMeshBasicMaterial)return;ownMat(o);const m=o.material,c0=o.userData.c0;
  m.color.copy(c0);if(m.emissive&&o.userData.e0)m.emissive.copy(o.userData.e0);if(o.userData.m0!=null)m.metalness=o.userData.m0;if(o.userData.r0!=null)m.roughness=o.userData.r0;
  if(sk==='ouro'){m.color.lerp(new T.Color(0xffc93a),.75);m.metalness=.85;m.roughness=.25}
  else if(sk==='camo'){const l=c0.r+c0.g+c0.b;m.color.set(l>1.4?0x8a8a5a:l>.7?0x5a6b3a:0x3a3a2a)}
  else if(sk==='neon'){m.color.lerp(new T.Color(0x14202a),.7);if(m.emissive)m.emissive.set(0x1aa7c8)}
  else if(sk==='gelo'){m.color.lerp(new T.Color(0xcfefff),.7);m.metalness=.3;m.roughness=.15}
  else if(sk==='rosa'){m.color.lerp(new T.Color(0xff6ab8),.65)}
  else if(sk==='noite'){m.color.multiplyScalar(.35)}})}
function applySkin(f){
  const h=f.model;if(!h)return;h.gskin=f.gskin||'';for(const k in h.guns)skinGun(h.guns[k],h.gskin);if(h.dualL)skinGun(h.dualL,h.gskin);
  const tc=f.tint&&!f.zombie?new T.Color(f.tint):null;
  if(h.inner)h.inner.traverse(o=>{if(!o.isMesh||!o.material)return;if(!tc&&!o.userData.c0)return;ownMat(o);o.material.color.copy(o.userData.c0);if(tc)o.material.color.lerp(tc,.55)});
  if(h.armor){if(!h.armor.userData.c0)h.armor.userData.c0=h.armor.color.clone();h.armor.color.copy(h.armor.userData.c0);if(tc)h.armor.color.lerp(tc,.7)}
}

/* =================== efeitos =================== */
const trGeo=new T.CylinderGeometry(.03,.03,1,5,1,true);
const tracers=[...Array(50)].map(()=>{const m=new T.Mesh(trGeo,Basic(0xfff2a0,Object.assign({opacity:1},ADD)));m.visible=false;scene.add(m);return {m,life:0,max:.07}});
function tracer(a,b,color,life){
  const t=tracers.find(t=>t.life<=0)||tracers[0],d=b.clone().sub(a),L=d.length()||.01;
  t.m.position.copy(a).addScaledVector(d,.5);t.m.scale.set(life?2.2:1,L,life?2.2:1);t.m.quaternion.setFromUnitVectors(UP,d.divideScalar(L));
  t.m.material.color.setHex(color);t.m.visible=true;t.life=t.max=life||.07;
}
const pGeo=new T.BoxGeometry(.1,.1,.1);
const parts=[...Array(140)].map(()=>{const m=new T.Mesh(pGeo,Basic(0xffffff));m.visible=false;scene.add(m);return {m,life:0,v:new T.Vector3()}});
function burst(p,color,n,sp){if(QL.lv==='eco'||QL.lv==='baixa')n=Math.ceil(n/2);for(let i=0;i<n;i++){const q=parts.find(q=>q.life<=0);if(!q)return;q.m.position.copy(p);q.m.material.color.setHex(color);q.v.set(rnd(-1,1),rnd(.2,1.4),rnd(-1,1)).multiplyScalar(sp||4);q.life=rnd(.25,.5);q.m.visible=true}}
const booms=[...Array(6)].map(()=>{const m=new T.Mesh(new T.SphereGeometry(1,20,14),Basic(0xff8a2a,Object.assign({opacity:1},ADD)));m.visible=false;scene.add(m);return {m,life:0}});
const flash=new T.Mesh(new T.SphereGeometry(.17,8,6),Basic(0xffe27a,Object.assign({opacity:1},ADD)));flash.visible=false;scene.add(flash);let flashT=0;
const grenades=[];const grenGeo=new T.SphereGeometry(.15,10,8),grenMat=M(0x3d5a2a,{emissive:0xff3a1a,emissiveIntensity:.5});
const trail=new T.Mesh(new T.RingGeometry(1.4,2.6,24,1,0,Math.PI*.9),Basic(0x39e6ff,Object.assign({opacity:0,side:T.DoubleSide},ADD)));scene.add(trail);
// rastro da granada
const AIMN=96,aimGeo=new T.BufferGeometry();aimGeo.setAttribute('position',new T.BufferAttribute(new Float32Array(AIMN*3),3));
const aimLine=new T.Line(aimGeo,new T.LineBasicMaterial({color:0xff3030,transparent:true,opacity:.9,depthTest:false}));aimLine.renderOrder=20;aimLine.visible=false;aimLine.frustumCulled=false;scene.add(aimLine);
const aimDotGeo=new T.SphereGeometry(.07,6,4),aimDotMat=Basic(0xff2a2a,{transparent:true,opacity:.95,depthTest:false});
const aimDots=[...Array(AIMN)].map(()=>{const m=new T.Mesh(aimDotGeo,aimDotMat);m.renderOrder=21;m.visible=false;scene.add(m);return m});
const aimRing=new T.Mesh(new T.RingGeometry(.9,1.15,32),Basic(0xff3030,{transparent:true,opacity:.7,depthTest:false,side:T.DoubleSide}));aimRing.rotation.x=-Math.PI/2;aimRing.renderOrder=20;aimRing.visible=false;scene.add(aimRing);

/* =================== regras da partida =================== */
let G={mode:'training',inf:false,gren:true,fly:true,limit:0,time:0};
let TS=[0,0];
const noNadeRegen=()=>G.mode==='bomba';
const shopMode=()=>mode!=='training'&&G.mode==='bomba';
function owns(f,k){if(shopMode()&&k===basePistol(f))return true;return !shopMode()||!f.owned||f.owned.has(k)}
const priceOf=k=>G.mode==='bomba'&&BPRICE[k]!=null?BPRICE[k]:isShield(k)?SHIELDS[k].price:WEAP[k]?WEAP[k].price:0;
function botGun(f){const BG=BOT_GUNS.filter(k=>bombAllowed(k,f));if(!shopMode())return pick(BG.length?BG:BOT_GUNS);const c=BG.filter(k=>owns(f,k)||priceOf(k)<=f.money);const k=c.length?pick(c):'';if(k&&!owns(f,k)){f.money-=priceOf(k);f.owned.add(k)}return k}
const teamMode=()=>['campo','tdm','bomba','zombi','ctf','dom','rei','infec','coop'].includes(G.mode);
const roundMode=()=>['zombi','rei','infec','bomba'].includes(G.mode);
const sideMode=()=>teamMode()&&G.mode!=='infec'&&G.mode!=='coop';
const roundT=()=>G.mode==='rei'?180:G.mode==='infec'?150:G.mode==='bomba'?115:ROUND_T;
const zmode=()=>G.mode==='zombi';
const arenaMode=()=>arenaM(G.mode);
// itens com tempo de recarga (X1 / Todos contra todos): sem dinheiro, cada item volta sozinho
const cdMode=()=>arenaMode()&&(mode==='local'||mode==='mp');
// online o efeito dos itens ainda não passa pela rede: só valem os que mexem só no próprio jogador
const ONLINE_ITEMS=['sapatos','supersalto','ancora','retorno','teleporte','drone','raiox','sentinela'];
const itemOkHere=id=>!ARENA_NO_ITEMS.includes(id);
const zombieTeam=t=>(G.mode==='zombi'||G.mode==='infec')&&t===1;
const enemyOf=(a,b)=>a!==b&&(!teamMode()||a.team!==b.team);

/* =================== lutadores =================== */
const BOTNAMES=['Rex','Luna','Tanque','Zeca','Nina','Faísca','Mano','Bolt','Kira','Pipoca','Trovão','Mel'];
let fighters=[];
function makeFighter(kind,id,name,charId){
  const h=makeModel(charId);scene.add(h.g);
  const f={kind,id,name,char:charId,model:h,shadow:blob(1.2),pos:h.g.position,vy:0,yaw:0,pitch:0,ground:true,hp:100,alive:false,prim:'rifle',cur:'prim',mag:30,res:60,reload:0,fireCd:0,
    swing:0,swingHit:false,fuel:100,flying:false,nades:{},gRegen:0,main:'rifle',sec:'pistol',slot:'main',ammo:{},shield:false,blind:0,skillCd:0,cloneT:0,lastHurt:9,phase:0,moveAmt:0,kills:0,deaths:0,zoom:false,clones:null,deadT:0,label:null,
    team:-1,protect:0,maxHp:100,bleedBy:null,char0:null,roundDead:false,stance:0,eye:1.6,mel:'sword',thr:'gren',bleed:0,infect:0,stun:0,dashT:0,dashCd:0,rockCd:0,jumpV:7.9,zombie:false,act:0,ring:null,bubble:null,bot:null,net:null,lastSpread:1};
  f.ring=new T.Mesh(ringGeo,Basic(0xffffff,{transparent:true,opacity:.8,depthWrite:false}));f.ring.rotation.x=-Math.PI/2;f.ring.visible=false;scene.add(f.ring);
  f.bubble=new T.Mesh(bubbleGeo,Basic(0x9ff3ff,Object.assign({opacity:.18},ADD)));f.bubble.visible=false;scene.add(f.bubble);
  if(kind!=='local'){f.label=makeLabel(name,kind==='bot'?'#ffd27a':'#7ff3ff');scene.add(f.label)}
  h.g.visible=false;f.shadow.visible=false;
  fighters.push(f);return f;
}
const ZT={normal:{name:'Normal',desc:'Equilibrado. Pedra que atordoa.',hp:200,spd:1,dmg:1,jump:13.5,sc:1,dashCd:5},
  tanque:{name:'Tanque',desc:'Lento, muita vida, unhada forte.',hp:340,spd:.78,dmg:1.6,jump:11,sc:1.3,dashCd:6},
  corredor:{name:'Corredor',desc:'Muito rápido, pouca vida.',hp:130,spd:1.35,dmg:.8,jump:16,sc:.88,dashCd:3},
  cuspidor:{name:'Cuspidor',desc:'Cospe ácido de longe.',hp:170,spd:.95,dmg:.9,jump:13.5,sc:1,dashCd:5}};
const ZT_IDS=Object.keys(ZT);
const zt=f=>ZT[f.zt]||ZT.normal;
function setZombie(f,z){
  if(z){f.fx=null;const Z=zt(f);f.zombie=true;f.maxHp=Z.hp;f.hp=Z.hp;f.jumpV=Z.jump;f.mel='claw';f.cur='sword';f.slot='mel';f.shield=false;f.zoom=false;f.reload=0;
    if(f.char!=='zumbi'){f.char0=f.char;f.char='zumbi';rebuildModel(f)}f.model.g.scale.setScalar(Z.sc)}
  else{f.zombie=false;f.maxHp=100;f.jumpV=7.9;f.model.g.scale.setScalar(1);if(f.mel==='claw')f.mel=f===me?S.mel:'sword';if(f.char==='zumbi'&&f.char0){f.char=f.char0;f.char0=null;rebuildModel(f)}}
  setHeroWeapon(f.model,f.prim,f.cur,f.mel,f.shield);
}
function setTeam(f,t){f.team=t;sideChar(f,t);if(f.label){scene.remove(f.label);labelFree(f.label);f.label=makeLabel(f.name,t>=0&&teamMode()?TEAMCSS[t]:(f.kind==='bot'?'#ffd27a':'#7ff3ff'));scene.add(f.label)}}
function labelFree(l){try{if(l&&l.material){if(l.material.map)l.material.map.dispose();l.material.dispose()}}catch(e){}}   // desempenho: a etiqueta de nome antiga ficava presa na placa de vídeo
function removeFighter(f){scene.remove(f.model.g,f.shadow,f.ring,f.bubble);if(f.label){scene.remove(f.label);labelFree(f.label)}if(f.clones)for(const c of f.clones)scene.remove(c.g);const i=fighters.indexOf(f);if(i>=0)fighters.splice(i,1)}
// três armas: principal (ou escudo), pistola e corpo a corpo
const mainGun=f=>f.main&&!isShield(f.main)?f.main:f.sec;
const slotOrder=f=>!f.main||isShield(f.main)?['main','mel']:['main','sec','mel'];
const resOf=W_=>G.mode==='bomba'?W_.mag*2:G.inf?Infinity:W_.res;
function gunAmmo(f,k){if(!f.ammo[k]){const W_=WEAP[k];f.ammo[k]={mag:W_.mag,res:resOf(W_)}}return f.ammo[k]}
function selectSlot(f,s){
  if(f.zombie)return;
  if(f.cur==='prim'&&f.ammo[f.prim]){f.ammo[f.prim].mag=f.mag;f.ammo[f.prim].res=f.res}
  f.slot=s;f.reload=0;f.zoom=false;f.zLv=0;f.qs=false;f.qsShot=0;
  if(s==='mel'){f.cur='sword';f.shield=false}
  else{f.cur='prim';const k=s==='main'?mainGun(f):f.sec;f.prim=WEAP[k]?k:'pistol';const a=gunAmmo(f,f.prim);f.mag=a.mag;f.res=a.res;f.shield=s==='main'&&isShield(f.main)||!!f.shieldItem;if(f.shield&&!(f.shieldHp>0))f.shieldHp=SHIELDS[f.main].hp}
  setHeroWeapon(f.model,f.prim,f.cur,f.mel,f.shield);
}
function equip(f){f.sw=null;if(bombStyle()&&!f.zombie)f.mel='knife1';
  if(f.main&&!isShield(f.main)&&!WEAP[f.main])f.main='rifle';f.shieldHp=isShield(f.main)?SHIELDS[f.main].hp:0;
  if(WEAP[f.main]&&WEAP[f.main].cat==='pist'){f.sec=f.main;f.main=''}
  if(!WEAP[f.sec]||WEAP[f.sec].cat!=='pist'||!bombAllowed(f.sec,f))f.sec=basePistol(f);if(f.main&&WEAP[f.main]&&!bombAllowed(f.main,f))f.main='';
  f.ammo={};f.cur='';selectSlot(f,'main');
}
function spawnFighter(f,sp){
  f.pos.set(sp.x,sp.y+.02,sp.z);f.vy=0;f.hp=100;f.alive=true;f.fuel=100;f.nades=!G.gren?{}:bombMode()?Object.assign({},f.nadesKeep||{}):Object.assign({},NADE_MAX);f.gRegen=0;f.blind=0;if(!f.nades[f.thr])f.thr='gren';f.cloneT=0;f.lastHurt=9;f.swing=0;f.deadT=0;f.protect=mode==='training'?0:5;f.stance=0;f.eye=1.6;f.bleed=0;f.infect=0;f.stun=0;f.act=0;f.dashT=0;f.dashCd=0;f.rockCd=0;f.roundDead=false;
  const cx=AREA&&AREA.cx!=null?AREA.cx:0,cz=AREA&&AREA.cz!=null?AREA.cz:0;f.yaw=Math.atan2(sp.x-cx,sp.z-cz);if(AREA)arenaFace(f);f.pitch=-.08;equip(f);f.model.g.visible=true;f.model.g.scale.setScalar(1);f.model.g.rotation.x=0;f.shadow.visible=true;
  if(f.model.type==='gltf'){for(const k in f.model.acts)f.model.acts[k].stop();f.model.cur='';}
  if(f.model.type==='rig'){const R=f.model.rs;R.lx=NaN;R.deadT=0;R.alive=false}
  if(zombieTeam(f.team)&&f.kind!=='remote')setZombie(f,true);else if(f.zombie)setZombie(f,false);
  if(f.bot){f.bot.path=null;f.bot.replan=0}
}
function pickSpawn(f){
  if(arenaMode()&&f._forceSp){const q=f._forceSp;f._forceSp=null;return q}
  if(arenaMode()&&SPAWNS.length>1){const others=fighters.filter(o=>o!==f&&o.alive&&enemyOf(f,o));if(!others.length)return pick(SPAWNS);
    const sc=SPAWNS.map(sp=>{const e=new T.Vector3(sp.x,sp.y+1.5,sp.z);let md=1e9,seen=false;for(const o of others){const d=Math.hypot(sp.x-o.pos.x,(sp.y-o.pos.y)*1.5,sp.z-o.pos.z);md=Math.min(md,d);if(!seen&&los(e,new T.Vector3(o.pos.x,o.pos.y+1.5,o.pos.z)))seen=true}return {sp,s:Math.min(md,70)-(seen?100:0)}}).sort((a,b)=>b.s-a.s);
    return sc[Math.floor(Math.random()*Math.min(2,sc.length))].sp}
  const ti=bombMode()&&f.team>=0?(f.team===atkTeam()?0:1):f.team;
  const pool=teamMode()&&f.team>=0&&TSPAWNS[ti].length?TSPAWNS[ti]:SPAWNS;
  const others=fighters.filter(o=>o!==f&&o.alive&&enemyOf(f,o));if(!others.length)return pick(pool);
  const good=[];let fb=null,fbS=-1e9;
  for(const sp of pool){
    let md=1e9,seen=false;const e=new T.Vector3(sp.x,sp.y+1.5,sp.z);
    for(const o of others){const d=Math.hypot(sp.x-o.pos.x,(sp.y-o.pos.y)*1.5,sp.z-o.pos.z);if(d<md)md=d;if(d<32&&!seen&&los(e,new T.Vector3(o.pos.x,o.pos.y+1.5,o.pos.z)))seen=true}
    if(md>=10&&(teamMode()||arenaMode()||md<=24)&&!seen)good.push(sp);
    const sc=Math.min(md,26)-(seen?14:0);if(sc>fbS){fbS=sc;fb=sp}
  }
  return good.length?pick(good):fb;
}
const me=makeFighter('local','me',S.name,S.char);me.tint=S.tint;me.gskin=S.gskin;
const twin=makeFighter('local','twin',S.name,S.charR);twin.tint=S.tint;twin.gskin=S.gskin;twin.model.g.visible=false;twin.shadow.visible=false;

/* =================== inimigos do treinamento =================== */
const TYPES={
  zombie:{name:'Zumbi',hp:60,speed:2.4,r:.5,dmg:10,rate:1,reach:1.3,hitY:1.15,hitR:.75,blood:0x9be35a,score:1},
  beast:{name:'Fera',hp:40,speed:4.9,r:.65,dmg:7,rate:.7,reach:1.5,hitY:.8,hitR:.8,blood:0xff7a2a,score:1},
  brute:{name:'Brutamonte',hp:450,speed:1.8,r:.95,dmg:25,rate:1.4,reach:2.3,hitY:2.05,hitR:1.35,blood:0xc77dff,score:5}
};
function makeZombie(col,headCol,sc){
  const g=new T.Group(),mats=[];const m=c=>{const x=M(c);mats.push(x);return x};
  const add=(geo,mt,x,y,z,p)=>{const me=new T.Mesh(geo,mt);me.position.set(x,y,z);(p||g).add(me);return me};
  const eye=Basic(0xff2a2a),legs=[],arms=[];
  add(boxGeo(.72,.76,.46),m(col),0,1.0,0);add(new T.SphereGeometry(.46,14,10),m(headCol),0,1.7,-.05);
  for(const s of [-1,1])add(boxGeo(.11,.07,.05),eye,s*.16,1.74,-.48);
  const legM=m(0x3a3f2c),armM=m(headCol);
  for(const s of [-1,1]){const p=new T.Group();p.position.set(s*.18,.62,0);g.add(p);add(boxGeo(.25,.62,.27),legM,0,-.31,0,p);legs.push(p)}
  for(const s of [-1,1]){const p=new T.Group();p.position.set(s*.46,1.3,0);g.add(p);add(boxGeo(.2,.64,.2),armM,0,-.3,0,p);p.rotation.x=1.35;arms.push(p)}
  g.scale.setScalar(sc);return {g,mats,legs,arms};
}
function makeBeast(){
  const g=new T.Group(),mats=[];const m=c=>{const x=M(c);mats.push(x);return x};
  const add=(geo,mt,x,y,z,p)=>{const me=new T.Mesh(geo,mt);me.position.set(x,y,z);(p||g).add(me);return me};
  const body=m(0x8c2d1c),dark=m(0x3d140c),legs=[];
  add(boxGeo(.75,.58,1.3),body,0,.75,0);add(boxGeo(.58,.48,.58),body,0,.9,-.82);add(boxGeo(.5,.14,.4),dark,0,.66,-.92);
  for(const s of [-1,1])add(boxGeo(.1,.07,.05),Basic(0xffe14a),s*.15,.98,-1.12);
  for(let i=0;i<3;i++){const c=add(new T.ConeGeometry(.12,.38,6),dark,0,1.15,-.35+i*.35);c.rotation.x=-.4}
  for(const [x,z] of [[-.28,-.45],[.28,-.45],[-.28,.45],[.28,.45]]){const p=new T.Group();p.position.set(x,.5,z);g.add(p);add(boxGeo(.18,.5,.2),dark,0,-.25,0,p);legs.push(p)}
  return {g,mats,legs,arms:[]};
}
const barGeo=new T.PlaneGeometry(1,.11);
const enemies=[];
const W={n:0,left:0,timer:0,pause:2.5};
let enemySeq=0;
function spawnEnemy(type,gate,at){
  const D=TYPES[type],mdl=type==='beast'?makeBeast():type==='brute'?makeZombie(0x55306e,0x8d5bb5,1.8):makeZombie(0x4f6e33,0x7fb24a,1);
  gate=gate||{x:0,z:31};const lat=rnd(-1.6,1.6),nx=-gate.x/31,nz=-gate.z/31;
  if(at)mdl.g.position.set(at.x,0,at.z);else mdl.g.position.set(gate.x+nx*1.8+nz*lat,0,gate.z+nz*1.8-nx*lat);scene.add(mdl.g);
  const bar=new T.Group(),bg=new T.Mesh(barGeo,Basic(0x000000,{transparent:true,opacity:.6,depthTest:false})),fg=new T.Mesh(barGeo,Basic(0xff4d4d,{depthTest:false}));
  bg.renderOrder=10;fg.renderOrder=11;fg.position.z=.001;bar.add(bg,fg);bar.visible=false;scene.add(bar);
  const mul=1+.12*(W.n-1);
  const e=Object.assign({type,D,bar,fg,shadow:blob(D.r*2.1),hp:D.hp*mul,max:D.hp*mul,atk:.5,phase:rnd(0,6),kx:0,kz:0,dead:0,flash:0},mdl);
  e.pos=mdl.g.position;e.id=at&&at.id?at.id:++enemySeq;e.np=e.pos.clone();enemies.push(e);gate.pulse=1;
  if(type==='brute')banner('Brutamonte!','',1.6);
}
function removeEnemy(e){scene.remove(e.g,e.bar,e.shadow);enemies.splice(enemies.indexOf(e),1)}
const tmpC=new T.Vector3();
const hitCenter=(e,out)=>out.set(e.pos.x,e.D.hitY,e.pos.z);

/* =================== tiro e dano =================== */
const _c=new T.Vector3();
function cast(o,d,minT,shooter,pen){
  if(pen>0)return castPen(o,d,minT,shooter,pen);
  let t=rayWorld(o,d,170,1),en=null,fi=null,head=false,pt=0;
  for(const e of enemies){if(e.dead)continue;const k=raySphere(o,d,hitCenter(e,_c),e.D.hitR*1.12);if(k>minT&&k<t){t=k;en=e;fi=null}}
  for(const f of fighters){
    if(f===shooter||!f.alive)continue;
    let pi=0;for(const [hx,hy,hz,r,hd] of hitParts(f)){const k=raySphere(o,d,_c.set(hx,hy,hz),r);if(k>minT&&k<t){t=k;fi=f;head=hd;en=null;pt=pi}pi++}
  }
  return {t,e:en,f:fi,head,pi:pt,p:o.clone().addScaledVector(d,t)};
}
// a bala atravessa caixas, vidros e paredes finas conforme a força da arma; o dano cai do outro lado
function castPen(o,d,minT,shooter,pen){
  let stop=TERR?rayTerr(o,d,170):170;if(CEIL&&d.y>.01)stop=rayCeil(o,d,stop);const walls=[];
  for(const b of (boxes.length>500?boxesOnRay(o,d,stop).slice():boxes)){if(b.nb)continue;const r=rayBoxR(o,d,b);if(!r||r[1]<=minT||r[0]>=stop)continue;walls.push([Math.max(r[0],minT),Math.min(r[1],stop),MATRES[b.mt||'wall']||1,b])}
  walls.sort((a,b)=>a[0]-b[0]);
  const tg=[];for(const e of enemies){if(e.dead)continue;const k=raySphere(o,d,hitCenter(e,_c),e.D.hitR*1.12);if(k>minT&&k<stop)tg.push({t:k,e,f:null,head:false})}
  for(const f of fighters){if(f===shooter||!f.alive)continue;let best=null,pi=0;for(const [hx,hy,hz,r,hd] of hitParts(f)){const k=raySphere(o,d,_c.set(hx,hy,hz),r);if(k>minT&&k<stop&&(!best||k<best.t))best={t:k,e:null,f,head:hd,pi};pi++}if(best)tg.push(best)}
  tg.sort((a,b)=>a.t-b.t);let power=pen,mul=1,wi=0,ti=0,cur=minT;const holes=[];
  for(;;){const w=walls[wi],g=tg[ti];
    if(g&&(!w||g.t<w[0])){return {t:g.t,e:g.e,f:g.f,head:g.head,pi:g.pi,mul,holes,p:o.clone().addScaledVector(d,g.t)}}
    if(!w){const p_=o.clone().addScaledVector(d,stop);return {t:stop,e:null,f:null,head:false,mul,holes,p:p_,n:TERR&&stop<170?terrNormal(p_):null}}
    // pula alvos escondidos atrás de paredes já atravessadas
    const a=Math.max(w[0],cur),b=w[1];if(b<=cur){wi++;continue}
    const cost=(b-a)*w[2];
    if(power<cost){const p_=o.clone().addScaledVector(d,a);return {t:a,e:null,f:null,head:false,mul,holes,p:p_,n:boxNormal(w[3],p_),b:w[3]}}
    power-=cost;mul*=Math.max(.15,1-cost/pen)*.8;{const pa=o.clone().addScaledVector(d,a),pb=o.clone().addScaledVector(d,b);holes.push({p:pa,n:boxNormal(w[3],pa),b:w[3]},{p:pb,n:boxNormal(w[3],pb),exit:true,b:w[3]})}cur=b;wi++;
    while(tg[ti]&&tg[ti].t<cur)ti++}
}
function hitParts(f){
  const p=f.pos,st=f.stance||0,h=f.model;
  // com esqueleto: as esferas seguem a cabeça, o peito e os joelhos do desenho (deslize, pulo para trás, deitando, escalando...); o tamanho continua o de cada postura
  const c=h&&h.type==='rig'&&h.hb&&time-h.hb.t<.5?h.hb:null;
  if(c){const R=st===2?HB_R[2]:st===1||(f.slide&&f.slide.t>0)?HB_R[1]:HB_R[0],sy=Math.sin(f.yaw),cy=Math.cos(f.yaw),k=h.g.scale.x;
    return c.p.map((q,i)=>[p.x+(q.x*cy+q.z*sy)*k,p.y+q.y*k,p.z+(q.z*cy-q.x*sy)*k,R[i],i===0])}
  if(f.slide&&f.slide.t>0&&st!==2){const bk=Math.abs(slideAng(f))>2.05;return bk?[[p.x,p.y+1.4,p.z,.43,true],[p.x,p.y+.85,p.z,.48,false],[p.x,p.y+.36,p.z,.34,false]]:[[p.x,p.y+.95,p.z,.43,true],[p.x,p.y+.58,p.z,.48,false],[p.x,p.y+.24,p.z,.34,false]]}
  if(f.stance===2){const fx=-Math.sin(f.yaw),fz=-Math.cos(f.yaw);return [[p.x+fx*1.45,p.y+.38,p.z+fz*1.45,.4,true],[p.x+fx*.85,p.y+.3,p.z+fz*.85,.42,false],[p.x+fx*.25,p.y+.25,p.z+fz*.25,.32,false]]}
  if(f.stance===1)return [[p.x,p.y+1.18,p.z,.43,true],[p.x,p.y+.7,p.z,.48,false],[p.x,p.y+.28,p.z,.34,false]];
  return [[p.x,p.y+1.55,p.z,.45,true],[p.x,p.y+.92,p.z,.5,false],[p.x,p.y+.36,p.z,.36,false]];
}
const HB_R=[[.45,.5,.36],[.43,.48,.34],[.4,.42,.32]];   // raios das esferas (cabeça, peito, pernas) em pé, agachado, deitado
const camDir=new T.Vector3(),camPos=new T.Vector3(),pivot=new T.Vector3(),tipW=new T.Vector3();
function fighterAim(f,out){const sy=Math.sin(f.yaw),cy=Math.cos(f.yaw),cp=Math.cos(f.pitch);return out.set(-sy*cp,Math.sin(f.pitch),-cy*cp)}
function spreadMul(f){let m=.45+1.75*Math.min(1,f.moveAmt||0);if(f.flying)m=2.6;else if(!f.ground)m=3;m*=STANCE_SPR[f.stance||0];if(f.zoom&&WEAP[f.prim].ads)m*=.5;return m*((f.fx&&f.fx.spr)||1)}
// modo bomba (ranqueada): parado é certeiro, andando espalha muito, pulando mais ainda; rajada abre a cada tiro (recuo)
const RC={acc:0,t:0,auto:false};
function recoilKick(W_){if(RC.acc<=0)RC.mv=0;const pw=(W_.stats&&W_.stats[0])||.5,auto=!W_.semi&&!W_.burst&&W_.pellets===1&&!W_.scope;
  let k=W_.scope?.075+.05*pw:W_.pellets>1?.05+.03*pw:auto?.006+.016*pw*pw:.014+.05*pw*pw;if(W_.burst)k*=.55;if(me.stance)k*=.8;k*=W_.rcM||1;
  const yj=(Math.random()-.5)*k*(auto?.9:.35);me.pitch=clamp(me.pitch+k,-1.05,1.1);me.yaw+=yj;RC.acc+=k;RC.t=Math.max(W_.rate||.1,W_.burst?(W_.burstCd||.3):0);RC.auto=auto}
function recoilTick(dt){if(RC.acc<=0)return;if(RC.t>0){RC.t-=dt;return}if(RC.auto&&press.fire)return;
  const d=Math.min(RC.acc,dt*(RC.auto?1.2:3.5)*Math.max(.12,RC.acc*6));me.pitch=clamp(me.pitch-d,-1.05,1.1);RC.acc-=d;if(RC.acc<.0005)RC.acc=0}
function bombSpread(f,W_){const mv=Math.min(1,f.moveAmt||0),air=(!f.ground||f.flying),st=f.stance||0,still=mv<.15;
  if(!f.ground||f.flying)f._airAt=time;const dash=f.dashT>0||f.slide||time-(f._airAt||-9)<.35;
  // valores de movimento reduzidos 70% em relação à versão anterior (MV=.3)
  const MV=.3;
  if(W_.scope){if(f.zoom){if(air||dash)return .45*MV;if(still)return 0;return (.12+.38*mv)*MV}
    let s_=.08*[1,.7,.5][st];if(air||dash)return Math.max(s_,.6*MV);if(!still)s_*=1+MV*(4+3*mv);return s_}
  if(W_.pellets>1)return W_.spread*(air?1+MV*1.6:1+MV*1.2*mv);
  const fz=W_.cat==='fuzil'?2.3:1.5;
  const m0=W_.stillM||.18;let m=air||dash?26*fz:still?m0:(3.5+13*mv)*fz*(W_.moveM||1);if(air&&W_.moveM)m*=W_.moveM*.6;if(!still||air||dash)m=m0+(m-m0)*MV;if(!air)m*=[1,.75,.55][st];if(f.zoom&&W_.ads&&!air)m*=.75;if(!f.zoom&&W_.hipM&&still&&!air&&!dash)m*=W_.hipM;   // armas de precisão: sem mirar, espalham mais (parado também)
  
  let k=W_.sprayK||(W_.rate<.16?.42:.5);if(W_.x2&&f.zoom&&still)k*=.5;m+=Math.min(f.spray||0,9)*k*(still?.9:.5);
  return W_.spread*m*((f.fx&&f.fx.spr)||1)}
const PT_RANK={leg:0,arm:1,body:2,head:3};
// marca de bala nos modelos da Tripo: procura a superfície de verdade do desenho perto de onde a bala bateu
const _rcH=new T.Raycaster(),_dn=new T.Vector3();
function surfHole(p,n,b,d,exit){if(b&&b.mesh){_dn.copy(d);if(exit)_dn.negate();_rcH.set(p.clone().addScaledVector(_dn,-.9),_dn);_rcH.far=1.8;const h=_rcH.intersectObject(b.mesh,false)[0];
  if(!h)return;const nn=h.face.normal.clone().transformDirection(b.mesh.matrixWorld);if(nn.dot(_dn)>0)nn.negate();bulletHole(h.point,nn,exit);return}
  bulletHole(p,n,exit)}
// qual parte do corpo a bala pegou: cabeça, peito, braço ou perna
function partOf(v,h){if(h.head)return 'head';if(h.pi===2)return 'leg';if(v.stance!==2&&h.p){const lat=Math.abs((h.p.x-v.pos.x)*Math.cos(v.yaw)-(h.p.z-v.pos.z)*Math.sin(v.yaw));if(lat>.3)return 'arm'}return 'body'}
function shoot(f,origin,dir,minT){
  const W_=WEAP[f.prim];f.mag--;f.fireCd=W_.rate;if(f.burstN>0){f.burstN--;if(f.burstN<=0)f.fireCd=W_.burstCd||.3}f.protect=0;hearShot(f);if(W_.sm&&f.mag>0){if(SMD[W_.sm].pump)f.cycT=.5;else if(SMD[W_.sm].bolt)f.cycT=.6}
  if(f.kind!=='remote')gunSound(f.prim,f.pos,f===me);
  ensureGun(f.model,f.prim);f.model.g.updateMatrixWorld(true);f.model.tips[f.prim].getWorldPosition(tipW);
  if(f===me&&FPV.g&&FPV.g.visible&&FPV.tip&&FPV.tip.parent){camera.updateMatrixWorld(true);if(FPV.g.parent===FP2.cam)fp2Sync();FPV.tip.getWorldPosition(tipW);if(S.vmL&&FPV.g.parent===FP2.cam){FP2.cam.worldToLocal(tipW);tipW.x=-tipW.x;FP2.cam.localToWorld(tipW)}}
  if(W_.dualSm&&f.model.dualLs&&f.model.dualLs[f.prim]&&!(f===me&&FPV.g&&FPV.g.visible)){f._alt=!f._alt;if(f._alt){f.model.dualLs[f.prim].getWorldPosition(tipW);tipW.addScaledVector(dir,W_.len*.8)}}
  if(W_.proj){
    const aim=cast(origin,dir,minT,f).p,v=aim.sub(tipW);if(v.lengthSq()<.01)v.copy(dir);v.normalize().add(new T.Vector3(rnd(-1,1),rnd(-1,1),rnd(-1,1)).multiplyScalar(W_.spread+(f.bot?f.bot.err*.5:0))).normalize();
    v.multiplyScalar(W_.spd||(W_.proj==='rocket'?30:26));if(W_.proj==='gren')v.y+=2.5;
    addProj(tipW.clone(),v,f,f.prim);flash.position.copy(tipW);flash.visible=true;flashT=.06;flash.scale.setScalar(1);if(f===me&&rig2On()){if(FP2.on){flash.visible=false;FPV.flashT=.05}else flash.scale.setScalar(.5)}
    if(f===me){shake=Math.max(shake,.3);$('cross').classList.add('fire')}
    if(mode==='mp'&&f.kind!=='remote')netSend({t:'proj',id:f.id,k:f.prim,p:v3(tipW),v:v3(v)});
    return;
  }
  const ends=[];let spread=W_.spread*spreadMul(f);if(W_.scope&&f.zoom)spread=W_.zoomSpread*(f.ground&&!f.flying?1+Math.min(1,f.moveAmt||0)*30:45);
  if(f===me)recoilKick(W_);
  let climb=0;if(bombStyle()){const el=time-(f.lastShot||-9);f.spray=Math.max(0,(f.spray||0)-Math.max(0,el-W_.rate)/(W_.rec||.12));spread=bombSpread(f,W_);if(W_.rate<.16&&W_.pellets===1&&f!==me)climb=Math.min(f.spray,10)*W_.spread*.45;f.spray+=1;f.lastShot=time}
  if(f.kind==='bot')spread+=f.bot.err;
  const hitsBy=new Map();
  for(let i=0;i<W_.pellets;i++){
    const d=dir.clone().add(new T.Vector3(rnd(-1,1),rnd(-1,1),rnd(-1,1)).multiplyScalar(spread));d.y+=climb;d.normalize();
    const h=cast(origin,d,minT,f,W_.flame?0:penOf(f.prim));if(mapName==='ruptura')rupShot(h);
    if(h.holes)for(const q of h.holes){burst(q.p,0xd8d2c0,1,1.6);surfHole(q.p,q.n,q.b,d,q.exit)}
    if(!h.f&&!h.e&&h.n)surfHole(h.p,h.n,h.b,d,false);
    if(W_.flame&&h.t>W_.range){ends.push(origin.clone().addScaledVector(d,W_.range));continue}
    ends.push(h.p);
    let dmg=W_.dmg*((f.fx&&f.fx.dmg)||1)*(h.mul||1);if(W_.fall){const dist=h.p.distanceTo(origin);dmg*=clamp(1-(dist-W_.fall[0])/(W_.fall[1]-W_.fall[0]),.15,1)}
    if(IOBJ.length)objShot(origin,d,h.t,f,dmg);
    if(h.f){const pt=partOf(h.f,h);const prev=hitsBy.get(h.f)||{dmg:0,head:false,p:h.p,pt:'leg',ds:h.p.distanceTo(origin),wb:false};prev.dmg+=dmg*(pt==='head'?W_.head:pt==='body'?1:(W_.limb||.8));prev.head=prev.head||h.head;if(PT_RANK[pt]>PT_RANK[prev.pt])prev.pt=pt;prev.wb=prev.wb||!!(h.holes&&h.holes.length);hitsBy.set(h.f,prev)}
    else if(h.e)damageEnemy(h.e,dmg,h.p,d.x,d.z,W_.pellets>1?.25:.6,f);
    else burst(h.p,0xffd27a,W_.pellets>1?1:3,2.5);
  }
  for(const [v,h] of hitsBy){if(W_.head>=99&&h.head)h.dmg=999;damageFighter(v,h.dmg,f,h.head,h.p,f.prim,{pt:h.pt,ds:+h.ds.toFixed(1),wb:h.wb?1:0})}
  if(f.bot){f.bot.shots=(f.bot.shots||0)+1;if(hitsBy.size)f.bot.hitShots=(f.bot.hitShots||0)+1}
  if(isAuthority())botSuppress(f,tipW,ends);
  const col=f.kind==='local'?0xfff2a0:0xffb36b;
  if(W_.flame)flameFx(tipW,ends);else{for(const e of ends)tracer(tipW,e,W_.scope?0xbff6ff:col,W_.scope?.18:0);recShot(tipW,ends,W_.scope?0xbff6ff:col)}
  flash.position.copy(tipW);flash.visible=true;flashT=.05;flash.scale.setScalar(1);
  // rig fase 2: na primeira pessoa o clarão é o pequeno da ponta do cano (FPV.flash); na terceira, menor e mais curto
  if(f===me&&rig2On()){if(FP2.on)flash.visible=false;else{flash.scale.setScalar(.45);flashT=.035}}
  if(f===me){shake=Math.max(shake,W_.rate<.15?.05:.22);$('cross').classList.add('fire');}
  if(mode==='mp'&&f.kind!=='remote')netSend({t:'shot',id:f.id,a:v3(tipW),b:ends.map(v3),w:f.prim});
}
const v3=v=>[+v.x.toFixed(2),+v.y.toFixed(2),+v.z.toFixed(2)];
function flameFx(a,ends){for(const e of ends){for(let i=1;i<=4;i++){const k=i/4+rnd(-.08,.08);burst(a.clone().lerp(e,k).add(new T.Vector3(rnd(-.3,.3),rnd(-.2,.3),rnd(-.3,.3))),pick([0xff7a1a,0xffc23a,0xff3a1a]),1,1.2)}}}
function damageEnemy(e,dmg,p,dx,dz,kb,by){
  if(e.dead)return;
  if(G.mode==='coop'&&mode==='mp'&&!NET.host){if(by===me&&p)dmgNum(p,dmg,false);e.flash=.08;if(p)burst(p,e.D.blood,4,3.5);if(by===me){sfx.hit();hitT=.12}
    netSend({t:'eh',id:e.id,d:Math.round(dmg),x:+(dx||0).toFixed(2),z:+(dz||0).toFixed(2),k:+(kb||0).toFixed(1),b:by?by.id:''});return}if(by===me&&p)dmgNum(p,dmg,false);e.hp-=dmg;e.flash=.08;burst(p,e.D.blood,4,3.5);if(by===me){sfx.hit();hitT=.12;headT=0}
  const l=Math.hypot(dx,dz)||1,k=e.type==='brute'?.25:1;e.kx+=dx/l*kb*k;e.kz+=dz/l*kb*k;
  if(e.hp<=0){e.dead=.35;if(by===me){missionEvent('zomb');me.kills+=e.D.score;feed('Você',e.D.name,false)}else if(by&&by.kind==='remote'&&mode==='mp')broadcast({t:'ek',to:by.id,s:e.D.score,n:e.D.name});sfx.die();burst(hitCenter(e,tmpC).clone(),e.D.blood,10,5);e.bar.visible=false}
}
function dmgNum(p,dmg,head){
  const v=_c.copy(p).project(camera);if(v.z>1||Math.abs(v.x)>1.1||Math.abs(v.y)>1.1)return;
  const el=document.createElement('div');el.className='dmgn'+(head?' hd':'');el.textContent=Math.round(dmg);
  el.style.left=((v.x+1)/2*innerWidth+rnd(-14,14))+'px';el.style.top=((1-v.y)/2*innerHeight-10)+'px';$('hud').append(el);setTimeout(()=>el.remove(),850);
}
const NOSHIELD=['gren','fire','rocket','glauncher','acid','bleed'];
function shieldBlocks(v,by,w){
  if(!v.shield||!v.alive||!by||!by.pos||by===v||NOSHIELD.includes(w))return false;
  const dx=by.pos.x-v.pos.x,dz=by.pos.z-v.pos.z,d=Math.hypot(dx,dz)||1,sy=Math.sin(v.yaw),cy=Math.cos(v.yaw);
  if(v.stance>=1||v.shieldItem)return (-dx*sy-dz*cy)/d>.3;   // agachado (ou escudo de item): protege a frente
  return (-dx*cy+dz*sy)/d>.4;                  // em pé: protege o lado esquerdo
}
function shieldHit(v,p,by,dmg){
  if(dmg>0&&v.kind!=='remote'&&v.shieldItem){v.shieldHp-=dmg;if(v.use&&v.use.id==='escudo')v.use.hp=v.shieldHp;if(v.shieldHp<=0){shieldItemOff(v);if(v.use&&v.use.id==='escudo')v.use=null;burst(_c.set(v.pos.x,v.pos.y+1,v.pos.z).clone(),0xffe9a0,18,7);if(v===me){sub('Seu escudo quebrou!',1.4);itemHud()}return}}
  else if(dmg>0&&v.kind!=='remote'&&v.shieldHp>0){v.shieldHp-=dmg;if(v.shieldHp<=0){v.shield=false;v.main='';if(v.owned)for(const k of ['shield','shield2'])v.owned.delete(k);if(v.model.shieldM)v.model.shieldM.visible=false;burst(_c.set(v.pos.x,v.pos.y+1,v.pos.z).clone(),0xffe9a0,18,7);if(v===me){sub('Seu escudo quebrou!',1.4);S.main='';}selectSlot(v,'main');return}}
  const h=v.model;let at=p;if(h.shieldM){h.g.updateMatrixWorld(true);at=h.shieldM.getWorldPosition(new T.Vector3())}
  burst(at||_c.set(v.pos.x,v.pos.y+1,v.pos.z).clone(),0xffe9a0,5,4);
  if(v===me||by===me)tone(2600,1900,.06,.07,'square');if(by===me){sub('Bloqueado pelo escudo',.6)}
}
function damageFighter(v,dmg,by,head,p,w,info){
  if(!v.alive)return;
  if(by&&!enemyOf(by,v))return;
  if(shieldBlocks(v,by,w)){shieldHit(v,p,by,dmg);if(v.kind==='remote'&&v.shieldItem)netSend({t:'hit',to:v.id,by:by?by.id:'',dmg:Math.round(dmg),hd:head?1:0,w,i:info||0});return}   // escudo de item online: quem tem o escudo desconta a vida dele
  if(v.protect>0&&v.kind!=='remote'){if(by===me)sub('Modo anjo: ele acabou de renascer',1);return}
  apHitInfo(v,by,head,p,info);   // Animação+: onde e de onde (só para a reação visual)
  if(by===me&&dmg>=1)dmgNum(p||new T.Vector3(v.pos.x,v.pos.y+1.4,v.pos.z),dmg,head);
  burst(p||_c.set(v.pos.x,v.pos.y+1,v.pos.z).clone(),head?0xff3030:0xff6a4a,head?8:4,3.5);
  if(by===me){if(head)sfx.head();else sfx.hit();hitT=.14;headT=head?.3:0}
  if(v.kind==='remote'){netSend({t:'hit',to:v.id,by:by?by.id:'',dmg:Math.round(dmg),hd:head?1:0,w,i:info||0});return}
  applyDamage(v,dmg,by,head,w,info);
}
function applyDamage(v,dmg,by,head,w,info){
  if(!v.alive||v.protect>0)return;
  if(shieldBlocks(v,by,w)){shieldHit(v,null,by,dmg);return}
  if(v.fx&&v.fx.immune&&(w==='fire'||w==='flame'||w==='acid'))return;
  if(!v.apHit||Math.abs(time-v.apHit.t)>.3)apHitInfo(v,by,head,null,info);
  if(WEAP[w])dmg=hitDamage(v,dmg,head,w,info);
  else if(w==='gren')dmg=v.armor>0&&v.helmet?dmg*.73:dmg;
  else if(w!=='bomb'&&w!=='fire'&&w!=='flame'&&w!=='bleed'){if(head){if(v.helmet)dmg*=.5}else if(v.armor>0){const ab=Math.min(v.armor,dmg*.5);v.armor-=ab;dmg-=ab}}
  if(v.dummy){dummyHit(v,dmg,head,by);v.lastHurt=0;if(!S.dumDeath||v.downed)return;v.hp-=dmg;if(v.hp<=0){v.hp=0;v.downed=true;v.alive=false;v.stance=2;v.downT=v.ally?0:3;if(v.ally&&!v.prevHp)0;if(by===me||v.ally)feed(by?by.name:'?','derrubou '+v.name,false,true);dummyLabel(v)}return}
  v.hp-=dmg;v.lastHurt=0;if(by&&by.bot&&by!==v){by.bot.hits=(by.bot.hits||0)+1;by.bot.dmg=(by.bot.dmg||0)+dmg}
  if(w==='claw'&&!v.zombie){v.bleed=4;v.infect=10;v.bleedBy=by}
  if(w==='rock'&&!v.zombie){v.stun=2.5;v.zoom=false}
  if(w==='flame'&&!v.zombie){v.bleed=Math.max(v.bleed||0,1.6);v.bleedBy=by}
  if(w==='acid'&&!v.zombie){v.infect=Math.max(v.infect||0,6);v.bleed=Math.max(v.bleed||0,1.5);v.bleedBy=by}
  if(v===me){hurtFx=1;sfx.hurt();shake=Math.max(shake,.18)}
  if(v.bot&&by&&by!==v){v.bot.target=by;v.bot.hurtBy=by;if(by.pos)v.bot.seen={x:by.pos.x,y:by.pos.y,z:by.pos.z,t:time}}
  if(v.hp<=0)killFighter(v,by,head,w);
}
function dropItem(kind,k,x,y,z,mag,res,side,id){const g=new T.Group();g.position.set(x,y,z);world.add(g);
  if(kind==='w'){const W_=WEAP[k];if(W_&&W_.sm){const a=smBuild(smKey(side,W_.sm),W_.len);a.rotation.x=Math.PI/2;a.position.y=.06;g.add(a)}else g.add(new T.Mesh(boxGeo(.7,.12,.2),M(0x2b3038)))}
  else{const m=grenMesh(k,side);m.scale.setScalar(.8);m.position.y=.12;g.add(m)}
  const r=new T.Mesh(new T.RingGeometry(.45,.55,24),Basic(0xffd27a,{transparent:true,opacity:.5,depthWrite:false}));r.rotation.x=-Math.PI/2;r.position.y=.02;g.add(r);
  g.rotation.y=Math.random()*6;DROPS.push({id:id||(k+':'+Math.random().toString(36).slice(2,7)),kind,k,x,y,z,mag,res,g})}
function dropOnDeath(v){const side=sideOf(v.char),y=groundAt(v.pos.x,v.pos.z,v.pos.y+.5,.1);
  const wk=v.main&&!isShield(v.main)&&WEAP[v.main]?v.main:(v.sec&&WEAP[v.sec]?v.sec:null);
  if(wk){const a=v.prim===wk?{mag:v.mag,res:v.res}:(v.ammo&&v.ammo[wk])||{mag:WEAP[wk].mag,res:resOf(WEAP[wk])};dropItem('w',wk,v.pos.x,y,v.pos.z,a.mag,a.res,side,v.id+':'+wk+':'+ZR.n)}
  let i=0;for(const k in (v.nades||{}))for(let n=0;n<(v.nades[k]|0);n++){i++;dropItem('g',k,v.pos.x+Math.cos(i*2)*.6,y,v.pos.z+Math.sin(i*2)*.6,0,0,side,v.id+':'+k+n+':'+ZR.n)}}
function nearDrop(f){let b=null,bd=1.7;for(const d of DROPS){const dd=Math.hypot(d.x-f.pos.x,d.z-f.pos.z);if(dd<bd&&Math.abs(d.y-f.pos.y)<1.6){bd=dd;b=d}}return b}
const dropName=d=>d.kind==='w'?(WEAP[d.k]||{}).name||'arma':(THROW[d.k]||{}).name||'granada';
function removeDrop(id){const i=DROPS.findIndex(d=>d.id===id);if(i<0)return;world.remove(DROPS[i].g);DROPS.splice(i,1)}
function pickDrop(f,d,remote){
  if(d.kind==='g'){f.nades=f.nades||{};if((f.nades[d.k]|0)>=(NADE_MAX[d.k]||1)){if(f===me)sub('Você já tem o máximo dessa granada',1.2);return}f.nades[d.k]=(f.nades[d.k]|0)+1;if(f===me)f.thr=d.k}
  else{const W_=WEAP[d.k];if(!W_)return;const key=W_.cat==='pist'?'sec':'main';const cur=f[key];
    if(cur&&cur!==d.k&&WEAP[cur]&&!(key==='sec'&&cur==='pistol'&&false)){const a=f.prim===cur?{mag:f.mag,res:f.res}:(f.ammo&&f.ammo[cur])||{mag:WEAP[cur].mag,res:resOf(WEAP[cur])};dropItem('w',cur,f.pos.x,groundAt(f.pos.x,f.pos.z,f.pos.y+.5,.1),f.pos.z,a.mag,a.res,sideOf(f.char))}
    if(f.owned)f.owned.add(d.k);f[key]=d.k;f.ammo=f.ammo||{};if(f.cur==='prim'&&f.prim===cur&&f.ammo[cur]){}f.ammo[d.k]={mag:d.mag,res:d.res};if(f.ammo[cur]&&cur!==d.k)delete f.ammo[cur];f.cur='';selectSlot(f,key)}
  if(f===me)sfx.pick();removeDrop(d.id);if(mode==='mp'&&!remote)netSend({t:'dpk',id:d.id})}
function dropTick(){if(!DROPS.length)return;for(const f of fighters){if(f.kind!=='bot'||!f.alive||f.main)continue;const d=nearDrop(f);if(d&&d.kind==='w'&&WEAP[d.k].cat!=='pist')pickDrop(f,d)}}
function killFighter(v,by,head,w){
  {let dx=by&&by.pos?v.pos.x-by.pos.x:NaN,dz=by&&by.pos?v.pos.z-by.pos.z:NaN;const L=Math.hypot(dx,dz);if(L>1e-3){dx/=L;dz/=L}else dx=dz=NaN;v.dieInfo={x:dx,z:dz,head:!!head,boom:w==='bomb'||!!THROW[w]||!!(WEAP[w]&&(WEAP[w].blast||WEAP[w].proj==='rocket')),t:time}}   // rig fase 5: direção da queda
  v.armor=0;v.helmet=false;v.kit=false;v.launcher=false;
  if(v.veh)exitVeh(v);
  if(G.mode==='infec'&&v.team===0&&by&&by.zombie&&v.kind!=='remote'&&ZR.phase==='play'){setTeam(v,1);if(v===me)banner('Você foi infectado!','Agora você é zumbi',2.5)}
  if(bombMode())dropOnDeath(v);
  v.hp=0;v.alive=false;v.deaths++;if(itemsOn()){itemDeathClean(v);if(cdMode()){const k_=v.inv;v.inv=[];dropItems(v);v.inv=k_}else dropItems(v)}if(v===me&&DRN.on)droneEnd();if(shopMode()&&!bombMode())v.money=(v.money||0)+150;if(bombMode()&&v.owned){v.owned=new Set(['pistol']);v.nadesKeep=null}v.roundDead=true;v.deadT=0;v.zoom=false;v.cloneT=0;v.protect=0;
  burst(_c.set(v.pos.x,v.pos.y+1,v.pos.z).clone(),0xff5a3a,14,5);
  onKill(v.id,v.name,v.team,by?by.id:'',by?by.name:'',by?by.team:-1,head);
  if(mode==='mp')netSend({t:'kill',v:v.id,vn:v.name,vt:v.team,by:by?by.id:'',bn:by?by.name:'',bt:by?by.team:-1,hd:head?1:0});
  if(arenaMode()&&v.bot)v.bot.respawn=rnd(BOT_RESPAWN[0],BOT_RESPAWN[1]);
  if(v===me){me._deadAt=performance.now();killer=by&&by!==me?by.name:null;killHead=head;KCAM.f=by&&by!==me&&by.pos?by:null;KCAM.t=KCAM.f?2.2:0;if(mode==='training')gameOver();else setTimeout(()=>{if(!me.alive&&mode&&!overlayOpen()&&!matchOver)openLoad(noRespawn()||G.mode==='coop'?'wait':'dead')},KCAM.f?2300:1100)}
}
const ZR={n:1,phase:'play',t:0,atk:0,bsite:'A'};
const KCAM={f:null,t:0};
const SPEC={f:null,i:0};
function specList(){return fighters.filter(f=>f!==me&&f.alive&&f.model.g.visible!==false&&(teamMode()&&me.team>=0?f.team===me.team:true))}
function specTarget(){if(KCAM.t>0&&KCAM.f)return null;const L=specList();if(!L.length)return null;if(!L.includes(SPEC.f))SPEC.f=L[SPEC.i%L.length];return SPEC.f}
function specNext(d){const L=specList();if(!L.length)return;let i=L.indexOf(SPEC.f);i=(i+d+L.length)%L.length;SPEC.f=L[i];SPEC.i=i}
let prepT=0,LOBBY=false;const PREP_T=10;
const ROUND_T=120;
function aliveCount(t){return fighters.filter(f=>f.team===t&&f.alive).length}
function zTick(dt){
  if(!roundMode()||matchOver||LOBBY)return;
  if(ZR.phase==='play'){
    if(prepT>0)return;
    matchT=Math.max(0,matchT-dt);
    if(!isAuthority())return;
    if(ZR.t<3){ZR.t+=dt;return}
    let w=null;
    if(G.mode==='zombi'){const h=aliveCount(0),z=aliveCount(1);if(h===0)w=1;else if(z===0)w=0;else if(matchT<=0)w=0}
    else if(G.mode==='infec'){const h=fighters.filter(f=>f.team===0).length;if(ZR.zero&&h===0)w=1;else if(matchT<=0)w=0}
    else if(G.mode==='rei'){if(ZR.kd!=null)w=1-ZR.kd;else if(matchT<=0)w=-1}
    else if(bombMode()){const at=atkTeam(),df=1-at,a=aliveCount(at),d=aliveCount(df);
      if(BOMB.st==='def')w=df;else if(BOMB.st==='boom')w=at;
      else if(BOMB.st==='plant'){if(d===0)w=at}
      else if(a===0)w=df;else if(d===0)w=at;else if(matchT<=0)w=df}
    if(w!=null)endRound(w);
  }else{ZR.t-=dt;if(ZR.t<=0&&isAuthority()){if(bombMode()?bombOver():(TS[0]>=3||TS[1]>=3))endMatch();else newRound()}}
}
function endRound(w,remote){
  ZR.phase='wait';ZR.t=4;if(!remote&&w>=0)TS[w]++;
  let big=w<0?'Empate! Ninguém derrubou o rei':w===me.team?'Seu time venceu a rodada!':(TEAMN[w]+(G.mode==='rei'?' venceu a rodada':' venceram a rodada'));
  if(bombMode()){const at=atkTeam(),why=BOMB.st==='boom'?'A bomba explodiu!':BOMB.st==='def'?'Bomba desarmada!':w===at?'O ataque eliminou a defesa':matchT<=0&&BOMB.st!=='plant'?'O tempo acabou':'A defesa eliminou o ataque';
    big=why+' '+(w===me.team?'Seu time venceu!':'Seu time perdeu');
    ZR.ls=ZR.ls||[0,0];if(w>=0){ZR.ls[w]=0;ZR.ls[1-w]++}
    for(const f of fighters)if(f.kind!=='remote'&&f.team>=0){const inc=f.team===w?BECON.win:LOSS$[Math.min(2,Math.max(0,ZR.ls[f.team]-1))];f.money=Math.min(BECON.max,(f.money||0)+inc);if(f===me)setTimeout(()=>sub('+$'+inc+(f.team===w?' pela vitória':' pela derrota'),2),1600)}}
  banner(big,TEAMN[0]+' '+TS[0]+' × '+TS[1]+' '+TEAMN[1],3.5);say(w<0?'Empate':w===me.team?'Rodada vencida':'Rodada perdida');
  if(mode==='mp'&&NET.host)broadcast({t:'rnd',s:TS,w});
}
function newRound(remote){
  ZR.n++;ZR.phase='play';ZR.t=0;ZR.kd=null;ZR.zero=false;ZR.kings=null;matchT=roundT();for(const d of DROPS)world.remove(d.g);DROPS.length=0;for(const f of fighters)f.rk=0;
  if(mode==='mp'&&NET.host)broadcast({t:'rs',n:ZR.n});
  for(const g of grenades)scene.remove(g.m);grenades.length=0;clearSmokes();clearDecals();for(const q of projs)scene.remove(q.m);projs.length=0;for(const F of fires)scene.remove(F.m);fires.length=0;
  for(const f of fighters)if(f.kind!=='remote'){if(G.mode==='infec'&&f.team!==0)setTeam(f,0);if(!f.zombie)f.maxHp=100}
  let swap=false;
  if(bombMode()){bombReset();
    for(const f of fighters)if(f.kind!=='remote')f.nadesKeep=f.alive&&f.nades?Object.assign({},f.nades):null;
    if(bombOT(ZR.n)){swap=true;ZR.atk=1-ZR.atk;ZR.ls=[0,0];for(const f of fighters)sideChar(f,f.team);for(const f of fighters)if(f.kind!=='remote'){f.money=OT_MONEY;f.nadesKeep=null}}
    else if(ZR.n===BOMB_HALF+1){swap=true;ZR.atk=1-ZR.atk;ZR.ls=[0,0];for(const f of fighters)sideChar(f,f.team);for(const f of fighters)if(f.kind!=='remote'){f.money=MONEY0;f.owned=new Set(['pistol']);f.nadesKeep=null;f.armor=0;f.helmet=false;f.kit=false;f.launcher=false}}
    if(!remote)for(const b of fighters)if(b.kind==='bot'){b.main=botGun(b);botNades(b)}}
  if(itemsOn())itemsNewRound(swap);
  if(!remote)for(const b of fighters)if(b.kind==='bot')spawnFighter(b,pickSpawn(b));
  if(me.joined){me.roundDead=false;spawnMe()}
  startPrep();
  if(bombMode()){bombStart();banner(bombOT(ZR.n)?'Prorrogação · rodada '+ZR.n+' · troca de lado':swap?'Troca de lado!':'Rodada '+ZR.n,'Você está na '+(me.team===atkTeam()?'equipe de ATAQUE':'equipe de DEFESA')+' · compre suas armas',3)}
  else banner('Rodada '+ZR.n,'Preparação: '+PREP_T+' segundos',2.5);
}
function roundText(){
  if(G.mode==='zombi')return 'Rodada '+ZR.n+' · vivos: '+aliveCount(0)+' humanos × '+aliveCount(1)+' zumbis';
  if(G.mode==='infec'){const h=fighters.filter(f=>f.team===0).length,z=fighters.filter(f=>f.team===1).length;return 'Rodada '+ZR.n+' · humanos: '+h+' · zumbis: '+z+(ZR.zero?'':' · o zumbi aparece depois da preparação')}
  if(bombMode())return 'Rodada '+ZR.n+' · você: '+(me.team===atkTeam()?'Ataque':'Defesa')+' · vivos '+aliveCount(atkTeam())+' ataque × '+aliveCount(1-atkTeam())+' defesa';
  if(G.mode==='rei'){const k=ZR.kings||[],n=t=>{const f=fighterById(k[t]);return f?(f===me?'você':f.name):'?'};return 'Rodada '+ZR.n+' · Rei '+TEAMN[0]+': '+n(0)+' · Rei '+TEAMN[1]+': '+n(1)}
  return '';
}
/* ---------- plante a bomba ---------- */
const BOMB_T=40,PLANT_T=3,DEFUSE_T=7,BOMB_WIN=13,BOMB_HALF=12,OT_MONEY=4000;
// 12 rodadas na 1ª metade; vence quem fizer 13. Em 12 a 12: prorrogação, uma rodada de cada lado, até alguém abrir 2 de vantagem
const bombOver=()=>Math.max(TS[0],TS[1])>=BOMB_WIN&&Math.abs(TS[0]-TS[1])>=2;
const bombOT=n=>n>BOMB_HALF*2;
const BOMB={st:'none',by:'',x:0,y:0,z:0,site:'',t:0,pp:0,dp:0,dBy:'',m:null,beep:0};
let SITES=[],bombNetT=0;
const bombMode=()=>G.mode==='bomba';
const bombStyle=()=>G.mode==='bomba'||G.mode==='mmb'||G.mode==='campo'||arenaMode();
const noRespawn=()=>zmode()||bombMode();
const atkTeam=()=>ZR.atk||0;
const NADE_PRICE={gren:300,fire:500,smoke:300,flash:200,sticky:400};
function botNades(b){if((b.money||0)>=1000&&!b.helmet&&Math.random()<.6){b.money-=1000;b.armor=100;b.helmet=true}else if((b.money||0)>=650&&b.armor<100&&Math.random()<.5){b.money-=650;b.armor=100}
  if(b.team!==atkTeam()&&!b.kit&&(b.money||0)>=400&&Math.random()<.5){b.money-=400;b.kit=true}
  if(!b.nadesKeep)b.nadesKeep={};
  // difícil/impossível compram o que o plano usa: flash primeiro, depois fumaça (ataque) ou explosiva (defesa); mesmos preços e limites do jogador
  const tm=BD(b).team>=2,L=tm?(b.team===atkTeam()?['flash','smoke','gren']:['flash','gren','smoke']):['gren','smoke','flash'];
  for(const k of L){if((b.money||0)>=NADE_PRICE[k]+(tm?400:700)&&(tm||Math.random()<.5)&&(b.nadesKeep[k]|0)<NADE_MAX[k]){b.nadesKeep[k]=(b.nadesKeep[k]|0)+1;b.money-=NADE_PRICE[k]}}}
function siteAt(p){for(const s_ of SITES)if(Math.hypot(p.x-s_.x,p.z-s_.z)<s_.r&&Math.abs(p.y-s_.y)<2.5)return s_;return null}
function bombMesh(){
  if(BOMB.m)return BOMB.m;const g=new T.Group();
  const b=new T.Mesh(boxGeo(.5,.22,.34),M(0x4a5236,{roughness:.8}));b.position.y=.11;
  for(const z of [-.1,0,.1]){const t=new T.Mesh(new T.CylinderGeometry(.045,.045,.46,8),M(0xb0392b));t.rotation.z=Math.PI/2;t.position.set(0,.25,z);g.add(t)}
  const sc=new T.Mesh(boxGeo(.2,.02,.12),Basic(0x123a12));sc.position.set(-.1,.29,0);
  const led=new T.Mesh(new T.SphereGeometry(.05,8,6),Basic(0xff2020));led.position.set(.17,.3,0);
  g.add(b,sc,led);g.userData.led=led;g.visible=false;scene.add(g);BOMB.m=g;
  kLoad(13,()=>{const src=KPF.nodes['13:w0'];if(!src)return;const bb=src.geometry.boundingBox,sy=bb.max.y-bb.min.y,k=.55/sy,m=new T.Mesh(src.geometry,src.material);m.scale.setScalar(k);m.position.set(-(bb.min.x+bb.max.x)/2*k,-bb.min.y*k,-(bb.min.z+bb.max.z)/2*k);
    g.add(m);for(const o of g.children)if(o!==m&&o!==led)o.visible=false;led.position.set(0,.62,0)});
  return g;
}
function bombReset(){Object.assign(BOMB,{st:'none',by:'',site:'',t:0,pp:0,dp:0,dBy:''});if(BOMB.m)BOMB.m.visible=false}
function bombSetup(){
  SITES=[];bombReset();if(!bombMode())return;const O=MAPOBJ[mapName];if(!O||!O.sites)return;
  SITES=O.sites.map(q=>{const h=q.nosnap?q:snapPt(q);const ring=new T.Mesh(new T.RingGeometry(q.r-.35,q.r,56),Basic(0xff5a3a,{transparent:true,opacity:.55,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.set(h.x,h.y+.05,h.z);world.add(ring);
    floorLetter(q.n,h.x,h.y,h.z,3);return {n:q.n,x:h.x,y:h.y,z:h.z,r:q.r}});
  bombMesh();
}
// nomes dos locais do mapa (2 na maioria; 3 no Nácar)
const siteNames=()=>SITES.length?SITES.map(q=>q.n):['A','B'];
const siteList=j=>{const n=siteNames();return n.length>1?n.slice(0,-1).join(', ')+' '+j+' '+n[n.length-1]:n[0]};
function bombTell(){if(BOMB.st==='carry'&&BOMB.by===me.id)banner('Você está com a bomba!','Leve até o local '+siteList('ou')+' e segure o botão Plantar',3.5)}
function bombStart(){
  if(!bombMode()||!isAuthority())return;bombReset();ZR.bsite=pick(siteNames());
  const at=fighters.filter(f=>f.team===atkTeam()&&f.alive),c=at.length?pick(at):null;
  if(c){BOMB.st='carry';BOMB.by=c.id}else{const sp=TSPAWNS[0][0]||{x:0,y:0,z:0};Object.assign(BOMB,{st:'drop',x:sp.x,y:sp.y,z:sp.z})}
  bombNet();bombTell();
}
function bombNet(){bombNetT=.25;if(mode==='mp'&&NET.host)broadcast({t:'bomb',b:[BOMB.st,BOMB.by,+BOMB.x.toFixed(2),+BOMB.y.toFixed(2),+BOMB.z.toFixed(2),BOMB.site,+BOMB.t.toFixed(1),+BOMB.pp.toFixed(2),+BOMB.dp.toFixed(2),BOMB.dBy],atk:atkTeam(),bs:ZR.bsite})}
const holding=f=>f===me?!!press.act:f.kind==='remote'?!!f.bHold:!!(f.bot&&f.bot.hold);
function bombAction(f){
  if(!bombMode()||!f.alive||ZR.phase!=='play'||prepT>0)return null;
  if(f.team===atkTeam()&&BOMB.st==='carry'&&BOMB.by===f.id&&siteAt(f.pos))return 'Plantar';
  if(f.team!==atkTeam()&&BOMB.st==='plant'&&Math.hypot(f.pos.x-BOMB.x,f.pos.z-BOMB.z)<1.8&&Math.abs(f.pos.y-BOMB.y)<2)return 'Desarmar';
  return null;
}
function bombBoom(auth){
  const p=new T.Vector3(BOMB.x,BOMB.y+.5,BOMB.z);
  for(let i=0;i<5;i++)setTimeout(()=>{const b=booms.find(q=>q.life<=0)||booms[0];b.m.position.copy(p).add(new T.Vector3(rnd(-3,3),rnd(0,3),rnd(-3,3)));b.life=.45;b.m.visible=true},i*90);
  rupBoom(BOMB.site);
  boomAt(p,p.distanceTo(me.pos),1.5);shake=Math.max(shake,.8);burst(p,0xff9a2a,30,12);if(BOMB.m)BOMB.m.visible=false;
  if(!auth)return;for(const f of fighters){if(!f.alive)continue;const d=Math.hypot(f.pos.x-p.x,f.pos.z-p.z,(f.pos.y-p.y)*.6);if(d<16)damageFighter(f,d<10?500:500*(1-(d-10)/6),null,false,null,'bomb')}
}
function bombTick(dt){
  if(!bombMode()||!mode||LOBBY)return;const B_=BOMB,auth=isAuthority();
  if(auth&&ZR.phase==='play'&&prepT<=0&&!matchOver){
    if(B_.st==='carry'){const c=fighterById(B_.by);
      if(!c||!c.alive||c.team!==atkTeam()){if(c){B_.x=c.pos.x;B_.y=groundAt(c.pos.x,c.pos.z,c.pos.y+.5,.1);B_.z=c.pos.z;if(B_.y<-4&&c._safeG){B_.x=c._safeG.x;B_.y=c._safeG.y;B_.z=c._safeG.z}}B_.st='drop';B_.by='';B_.pp=0;objEvent('A bomba caiu no chão!');bombNet()}
      else{B_.x=c.pos.x;B_.y=c.pos.y;B_.z=c.pos.z;const q=siteAt(c.pos);
        if(q&&holding(c)&&(c.moveAmt||0)<.3&&c.ground){B_.pp+=dt/PLANT_T;
          if(B_.pp>=1){B_.st='plant';B_.site=q.n;B_.t=BOMB_T;B_.pp=0;B_.y=groundAt(c.pos.x,c.pos.z,c.pos.y+.5,.1);
            if(c.kind!=='remote')c.money=(c.money||0)+BECON.plant;else if(mode==='mp')broadcast({t:'bonus',to:c.id,m:BECON.plant});
            objEvent((c===me?'Você plantou':c.name+' plantou')+' a bomba no local '+q.n+'!');bombNet()}}
        else B_.pp=0}}
    else if(B_.st==='drop'){for(const f of fighters){if(!f.alive||f.team!==atkTeam())continue;if(Math.hypot(f.pos.x-B_.x,f.pos.z-B_.z)<1.5&&Math.abs(f.pos.y-B_.y)<2){B_.st='carry';B_.by=f.id;objEvent((f===me?'Você pegou':f.name+' pegou')+' a bomba');bombNet();bombTell();break}}}
    else if(B_.st==='plant'){B_.t-=dt;
      let df=null;for(const f of fighters){if(!f.alive||f.team===atkTeam()||!holding(f))continue;if(Math.hypot(f.pos.x-B_.x,f.pos.z-B_.z)<1.8&&Math.abs(f.pos.y-B_.y)<2){df=f;break}}
      if(df){if(B_.dBy!==df.id){B_.dBy=df.id;B_.dp=0}B_.dp+=dt/(df.kit?DEFUSE_T/2:DEFUSE_T);if(B_.dp>=1){B_.st='def';objEvent((df===me?'Você desarmou':df.name+' desarmou')+' a bomba!');bombNet()}}
      else{B_.dp=0;B_.dBy=''}
      if(B_.st==='plant'&&B_.t<=0){B_.st='boom';bombNet();bombBoom(true)}}
    bombNetT-=dt;if(bombNetT<=0)bombNet();
  }else if(!auth&&B_.st==='plant')B_.t=Math.max(0,B_.t-dt);
  const m=bombMesh();m.visible=B_.st==='drop'||B_.st==='plant'||B_.st==='def'||B_.st==='carry';
  if(B_.st==='carry'){const c=fighterById(B_.by);if(c&&c.alive&&c.model.g.visible){const sy=Math.sin(c.yaw),cy=Math.cos(c.yaw);m.position.set(c.pos.x+sy*.33,c.pos.y+(c.stance===2?.45:.95),c.pos.z+cy*.33);m.rotation.set(Math.PI/2,c.yaw,0,'YXZ')}else m.visible=false}
  else{m.position.set(B_.x,B_.y,B_.z);m.rotation.set(0,0,0)}
  const led=m.userData.led;
  if(B_.st==='plant'){B_.beep-=dt;const iv=clamp(B_.t/BOMB_T,.07,1)*1.1;if(B_.beep<=0){B_.beep=iv;const d=m.position.distanceTo(me.pos);tone(1900,1900,.08,clamp(.13-d/320,.01,.13),'square');led.visible=true}else if(B_.beep<iv-.12)led.visible=false}
  else led.visible=B_.st!=='def';
  // texto do objetivo
  const who=id=>{const f=fighterById(id);return f===me?'você':f?f.name:'?'};
  let t_=(me.team===atkTeam()?'ATAQUE':'DEFESA')+' · vivos '+aliveCount(atkTeam())+'×'+aliveCount(1-atkTeam())+' · ';
  if(B_.st==='carry')t_+='Bomba com '+who(B_.by)+(B_.pp>0?' · plantando '+Math.round(B_.pp*100)+'%':'');
  else if(B_.st==='drop')t_+='Bomba no chão';
  else if(B_.st==='plant')t_+='Bomba no local '+B_.site+' · '+Math.ceil(B_.t)+' s'+(B_.dp>0?' · desarmando '+Math.round(B_.dp*100)+'%':'');
  else if(B_.st==='def')t_+='Bomba desarmada';else if(B_.st==='boom')t_+='A bomba explodiu';else t_+='Locais '+siteList('e');
  txt('objHud',t_);
  document.body.classList.toggle('bombplant',B_.st==='plant');
  if(B_.st!==B_.lastSt){if(B_.st==='plant'&&B_.by===me.id)missionEvent('bomb');if(B_.st==='def'&&B_.dBy===me.id)missionEvent('bomb');B_.lastSt=B_.st}
}
/* ---------- rei ---------- */
const isKing=f=>G.mode==='rei'&&ZR.kings&&ZR.kings[f.team]===f.id;
function chooseKings(){
  if(!isAuthority())return;ZR.kings=[0,1].map(t=>{const c=fighters.filter(f=>f.team===t&&f.alive);return c.length?pick(c).id:''});
  applyKings();if(mode==='mp')broadcast({t:'king',k:ZR.kings});
}
function applyKings(){
  for(const f of fighters){if(f.kind==='remote')continue;if(isKing(f)){f.maxHp=250;f.hp=250;if(f===me)banner('Você é o rei!','Seu time precisa te proteger. Se você cair, o time perde a rodada.',3)}}
  if(ZR.kings&&!ZR.kings.includes(me.id)){const mk=fighterById(ZR.kings[me.team]);if(mk)sub('Proteja o rei: '+mk.name,2.5)}
}
/* ---------- infecção ---------- */
function infectStart(){
  if(!isAuthority()||G.mode!=='infec')return;const c=fighters.filter(f=>f.alive&&f.team===0);if(!c.length)return;
  const z=pick(c);ZR.zero=true;banner('O zumbi apareceu!',(z===me?'Você':z.name)+' foi infectado. Fuja ou atire!',3);
  if(mode==='mp')broadcast({t:'zero',id:z.id});infectFighter(z);
}
function infectFighter(f){if(f.kind==='remote'){broadcast({t:'team',id:f.id,tm:1,z:1});setTeam(f,1);return}setTeam(f,1);if(f.alive){setZombie(f,true);f.protect=0}}
/* ---------- bandeira e domínio ---------- */
const MAPOBJ={
  praia:{flags:[{x:-28.5,y:0,z:0},{x:28.5,y:0,z:0}],dom:[{x:-3,y:0,z:-12,n:'A'},{x:0,y:0,z:3.5,n:'B'},{x:3,y:0,z:12.5,n:'C'}],sites:[{n:'A',x:23,y:0,z:-13,r:4},{n:'B',x:23,y:0,z:13,r:4}]},
  predio:{flags:[{x:-15,y:0,z:-8},{x:15,y:0,z:8}],dom:[{x:-3,y:0,z:-12,n:'A'},{x:0,y:0,z:0,n:'B'},{x:4,y:8,z:10,n:'C'}],sites:[{n:'A',x:14,y:0,z:8,r:4},{n:'B',x:12,y:4,z:-6,r:4}]},
  navio:{flags:[{x:-34,y:3,z:0},{x:21,y:3,z:0}],dom:[{x:-22,y:0,z:24,n:'A'},{x:0,y:0,z:-1.5,n:'B'},{x:10,y:3,z:-8.5,n:'C'}],sites:[{n:'A',x:18,y:0,z:24,r:4.5},{n:'B',x:11,y:3,z:-9,r:3.5}]},
  neve:{flags:[{x:-42,y:0,z:0},{x:42,y:0,z:0}],dom:[{x:0,y:0,z:-25,n:'A'},{x:0,y:0,z:0,n:'B'},{x:0,y:6,z:25,n:'C'}],sites:[{n:'A',x:22,y:0,z:-17,r:4.5},{n:'B',x:24,y:0,z:15,r:4.5}]},
  shopping:{flags:[{x:-40,y:0,z:0},{x:40,y:0,z:0}],dom:[{x:-30,y:0,z:0,n:'A'},{x:0,y:4.5,z:10,n:'B'},{x:30,y:0,z:0,n:'C'}],sites:[{n:'A',x:25,y:0,z:-10,r:4.5},{n:'B',x:18,y:4.5,z:10,r:4.5}]},
  lua:{flags:[{x:-40,y:0,z:0},{x:40,y:0,z:0}],dom:[{x:24,y:0,z:-20,n:'A'},{x:3,y:0,z:1.5,n:'B'},{x:23,y:.9,z:20,n:'C'}],sites:[{n:'A',x:24,y:0,z:-20,r:4.5},{n:'B',x:23,y:.9,z:20,r:4.5}]},
  fazenda:{flags:[{x:-40,y:0,z:0},{x:40,y:0,z:0}],dom:[{x:24,y:0,z:-21,n:'A'},{x:-1,y:0,z:1,n:'B'},{x:24,y:0,z:19,n:'C'}],sites:[{n:'A',x:24,y:0,z:-21,r:4.5},{n:'B',x:24,y:0,z:19,r:4.5}]},
  metro:{flags:[{x:-40,y:5.4,z:-20},{x:40,y:5.4,z:-20}],dom:[{x:30,y:1.2,z:-9,n:'A'},{x:0,y:5.4,z:0,n:'B'},{x:28,y:5.4,z:18,n:'C'}],sites:[{n:'A',x:30,y:1.2,z:-9,r:4},{n:'B',x:28,y:5.4,z:18,r:4}]},
  castelo:{flags:[{x:-40,y:0,z:0},{x:14,y:0,z:0}],dom:[{x:-1.5,y:0,z:1.5,n:'A'},{x:-11,y:0,z:-2,n:'B'},{x:14,y:0,z:-11,n:'C'}],sites:[{n:'A',x:-1.5,y:0,z:1.5,r:3.5},{n:'B',x:14,y:0,z:-11,r:3.5}]},
  represa:{flags:[{x:-40,y:2,z:0},{x:40,y:2,z:0}],dom:[{x:22,y:2,z:-19,n:'A'},{x:0,y:0,z:-6,n:'B'},{x:23,y:2,z:19,n:'C'}],sites:[{n:'A',x:22,y:2,z:-19,r:4.5},{n:'B',x:23,y:2,z:19,r:4.5}]}
};
let CF=[],DP=[],objNetT=0,domT=0;
function snapPt(p){if(mapName==='vespera'&&NAV){let b=null,bd=1e9;for(const q of NAV.mainNodes){if(Math.abs(q.y-p.y)>1.2)continue;const d=(q.x-p.x)**2+(q.z-p.z)**2;if(d<bd){bd=d;b=q}}if(b)return {x:b.x,y:b.y,z:b.z}}const n=nearestNode(p);return n?{x:n.x,y:n.y,z:n.z}:{x:p.x,y:p.y,z:p.z}}
function objSetup(){
  CF=[];DP=[];const O=MAPOBJ[mapName];$('objHud').textContent='';cache.objHud='';document.body.classList.toggle('objmode',G.mode==='ctf'||G.mode==='dom'||G.mode==='bomba');bombSetup();
  if(!O)return;
  if(G.mode==='ctf')CF=[0,1].map(t=>{const h=snapPt(O.flags[t]);const g=new T.Group();const pole=new T.Mesh(new T.CylinderGeometry(.06,.06,2.6,6),M(0xf3efe6));pole.position.y=1.3;
    const cl=new T.Mesh(boxGeo(.08,.8,1.2),Basic(TEAMC[t]));cl.position.set(0,2.15,.62);g.add(pole,cl);world.add(g);
    const ring=new T.Mesh(new T.RingGeometry(1.7,2.1,40),Basic(TEAMC[t],{transparent:true,opacity:.55,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.set(h.x,h.y+.04,h.z);world.add(ring);
    return {t,st:'base',x:h.x,y:h.y,z:h.z,by:'',dt:0,home:h,g}});
  if(G.mode==='dom')DP=O.dom.map(p=>{const h=snapPt(p);const ring=new T.Mesh(new T.RingGeometry(3.4,3.9,48),Basic(0xffffff,{transparent:true,opacity:.6,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.set(h.x,h.y+.05,h.z);world.add(ring);
    const beam=new T.Mesh(new T.CylinderGeometry(.12,.12,6,8),Basic(0xffffff,{transparent:true,opacity:.35,depthWrite:false}));beam.position.set(h.x,h.y+3,h.z);world.add(beam);
    floorLetter(p.n,h.x,h.y,h.z,2.4);return {n:p.n,x:h.x,y:h.y,z:h.z,r:3.7,own:-1,p:0,ring,beam}});
}
function objReset(){for(const F of CF){F.st='base';F.by='';Object.assign(F,{x:F.home.x,y:F.home.y,z:F.home.z})}for(const P of DP){P.own=-1;P.p=0}}
function objEvent(m){feed(m,'',false,true);sub(m,2.2);announce(m);if(mode==='mp'&&NET.host)broadcast({t:'oev',m})}
function announce(m){const r=[[/plant/,'Bomba plantada'],[/desarm/,'Bomba desarmada'],[/caiu no chão/,'A bomba caiu'],[/capturou a bandeira/,'Bandeira capturada'],[/pegou a bandeira|pegou a bandeira/,'Bandeira roubada'],[/devolveu/,'Bandeira devolvida'],[/dominado/,'Ponto dominado'],[/rei .* caiu/,'O rei caiu']];for(const [re,t] of r)if(re.test(m)){say(t);return}}
const carrierOf=f=>CF.find(F=>F.st==='carry'&&F.by===f.id);
function objTick(dt){
  if(!mode||LOBBY)return;
  if(CF.length){
    if(isAuthority()&&!matchOver&&prepT<=0){
      for(const F of CF){
        if(F.st==='carry'){const c=fighterById(F.by);
          if(!c||!c.alive){F.st='drop';F.dt=20;if(c){F.x=c.pos.x;F.y=c.pos.y;F.z=c.pos.z}objEvent('A bandeira '+(F.t?'azul':'vermelha')+' caiu!');objNetT=0}
          else{F.x=c.pos.x;F.y=c.pos.y;F.z=c.pos.z;const home=CF[c.team];
            if(home.st==='base'&&Math.hypot(c.pos.x-home.home.x,c.pos.z-home.home.z)<2.3&&Math.abs(c.pos.y-home.home.y)<2){TS[c.team]++;F.st='base';F.by='';Object.assign(F,{x:F.home.x,y:F.home.y,z:F.home.z});if(c===me)missionEvent('flag');objEvent((c===me?'Você':c.name)+' capturou a bandeira! '+TEAMN[0]+' '+TS[0]+' × '+TS[1]+' '+TEAMN[1]);objNetT=0;if(TS[c.team]>=G.limit)endMatch()}}}
        else{
          if(F.st==='drop'){F.dt-=dt;if(F.dt<=0){F.st='base';Object.assign(F,{x:F.home.x,y:F.home.y,z:F.home.z});objEvent('A bandeira '+(F.t?'azul':'vermelha')+' voltou para a base');objNetT=0}}
          for(const f of fighters){if(!f.alive||Math.hypot(f.pos.x-F.x,f.pos.z-F.z)>1.6||Math.abs(f.pos.y-F.y)>2)continue;
            if(f.team!==F.t&&!carrierOf(f)){F.st='carry';F.by=f.id;objEvent((f===me?'Você pegou':f.name+' pegou')+' a bandeira '+(F.t?'azul':'vermelha')+'!');objNetT=0;break}
            if(f.team===F.t&&F.st==='drop'){F.st='base';Object.assign(F,{x:F.home.x,y:F.home.y,z:F.home.z});objEvent((f===me?'Você':f.name)+' devolveu a bandeira');objNetT=0;break}}
        }
      }
    }
    for(const F of CF){let x=F.x,y=F.y,z=F.z,s_=1;if(F.st==='carry'){const c=fighterById(F.by);if(c){x=c.pos.x;y=c.pos.y+1.2;z=c.pos.z;s_=.6}}F.g.position.set(x,y,z);F.g.scale.setScalar(s_);F.g.rotation.y+=dt*.8}
    const mine=CF[me.team<0?0:me.team],th=CF[me.team===1?0:1],stx=F=>F.st==='base'?'na base':F.st==='drop'?'caída':'com '+((fighterById(F.by)===me)?'você':(fighterById(F.by)||{}).name);
    txt('objHud','Sua bandeira: '+stx(mine)+' · Inimiga: '+stx(th)+' · '+G.limit+' capturas vencem');
  }
  if(DP.length){
    if(isAuthority()&&!matchOver&&prepT<=0){
      for(const P of DP){const n=[0,0];for(const f of fighters)if(f.alive&&f.team>=0&&Math.hypot(f.pos.x-P.x,f.pos.z-P.z)<P.r&&Math.abs(f.pos.y-P.y)<2.5)n[f.team]++;
        const sp=dt/4;if(n[0]&&!n[1])P.p=Math.max(-1,P.p-sp*Math.min(2,n[0]));else if(n[1]&&!n[0])P.p=Math.min(1,P.p+sp*Math.min(2,n[1]));
        const no=P.p<=-1?0:P.p>=1?1:(P.own===0&&P.p<0)||(P.own===1&&P.p>0)?P.own:-1;
        if(no!==P.own){P.own=no;objNetT=0;if(no>=0)objEvent('Ponto '+P.n+' dominado pelo '+TEAMN[no]);else objEvent('Ponto '+P.n+' está neutro')}}
      domT+=dt;if(domT>=1){domT=0;for(const P of DP)if(P.own>=0)TS[P.own]++;if(TS[0]>=G.limit||TS[1]>=G.limit)endMatch()}
    }
    for(const P of DP){const c=P.own<0?0xffffff:TEAMC[P.own];P.ring.material.color.setHex(c);P.beam.material.color.setHex(c);P.beam.material.opacity=.25+Math.abs(P.p)*.25}
    const key=DP.map(P=>P.own+':'+Math.round(P.p*10)).join();if(cache.dom!==key){cache.dom=key;const el=$('objHud');el.textContent='';for(const P of DP){const sp=document.createElement('span');sp.className='dp'+(P.own===0?' tR':P.own===1?' tB':'');sp.textContent=P.n;sp.style.setProperty('--p',Math.abs(P.p));el.append(sp)}const t=document.createElement('small');t.textContent=G.limit+' pontos vencem';el.append(t)}
  }
  if(G.mode==='rei')for(const f of fighters){const k=isKing(f)&&f.alive;if(k&&(!f.crown||f.crown.parent!==f.model.g)){f.crown=new T.Mesh(new T.CylinderGeometry(.32,.26,.28,7,1,true),M(0xffd23a,{metalness:.7,roughness:.3,side:T.DoubleSide,emissive:0x6a4a00}));f.crown.position.y=2.25;f.model.g.add(f.crown)}if(f.crown)f.crown.visible=k}
  if(mode==='mp'&&NET.host&&(CF.length||DP.length)){objNetT-=dt;if(objNetT<=0){objNetT=.5;broadcast({t:'obj',cf:CF.map(F=>[F.st,+F.x.toFixed(2),+F.y.toFixed(2),+F.z.toFixed(2),F.by]),dp:DP.map(P=>[P.own,+P.p.toFixed(2)])})}}
}
// defesa do Plante a Bomba: acha as entradas de cada bombe (pelos caminhos dos atacantes) e dá um posto para cada defensor
const ENTRC=new Map();
function siteEntrances(from){from=from==null?atkTeam():from;const key=mapName+':'+from+':'+SITES.map(q=>q.n+q.x+q.z).join();if(ENTRC.has(key))return ENTRC.get(key);if(!NAV)return [];const ENTR=[];ENTRC.set(key,ENTR);
  const atk=TSPAWNS[from]||[],src=[];for(const sp of atk)src.push(nearestNode(sp));const M_=NAV.mainNodes;for(let i=0;i<14;i++)src.push(M_[(i*977+31)%M_.length]);
  for(const S_ of SITES){const sn=nearestNode(S_),L=[];
    for(const a of src){if(!a||!sn)continue;if(Math.hypot(a.x-S_.x,a.z-S_.z)<16&&Math.abs(a.y-S_.y)<3)continue;const path=astar(a,sn);if(!path||path.length<4)continue;
      let acc=0,hold=null,ent=null;for(let i=path.length-1;i>0;i--){const p_=path[i],q_=path[i-1];acc+=Math.hypot(p_.x-q_.x,p_.z-q_.z);if(!hold&&acc>=4.5)hold=q_;if(acc>=11){ent=q_;break}}
      if(!hold||!ent)continue;if(L.some(e=>Math.hypot(e.ex-ent.x,e.ez-ent.z)<6&&Math.abs(e.ey-ent.y)<3))continue;let st=ent;{let a2=0;for(let i=path.length-1;i>0;i--){a2+=Math.hypot(path[i].x-path[i-1].x,path[i].z-path[i-1].z);st=path[i-1];if(a2>=19)break}}L.push({x:hold.x,y:hold.y,z:hold.z,lx:ent.x,lz:ent.z,ex:ent.x,ey:ent.y,ez:ent.z,sx:st.x,sy:st.y,sz:st.z,len:path.length});if(L.length>=4)break}
    ENTR.push(L)}
  return ENTR}
function defPost(f){if(!NAV||!SITES.length)return null;const E=siteEntrances(),defs=fighters.filter(o=>o.bot&&o.alive&&o.team===f.team).sort((a,b)=>a.id<b.id?-1:1),i=defs.indexOf(f);if(i<0)return null;
  const si=i%SITES.length,L=E[si]||[];if(!L.length)return null;const same=defs.filter((o,k)=>k%SITES.length===si),j=same.indexOf(f);const P=L[j%L.length];
  f.bot.crouchPost=j%2===1;return P}
function botObj(f){
  if(G.mode==='ctf'&&CF.length&&f.team>=0){const mine=CF[f.team],th=CF[1-f.team];
    if(th.st==='carry'&&th.by===f.id)return mine.home;
    if(mine.st==='drop')return mine;if(mine.st==='carry'){const c=fighterById(mine.by);if(c&&f.bot.role!==2)return c.pos}
    if(f.bot.role==null)f.bot.role=fighters.filter(o=>o.bot&&o.team===f.team).indexOf(f)%2===0?1:2;
    if(f.bot.role===1){if(th.st==='carry'){const c=fighterById(th.by);return c?c.pos:th}return th}
    return {x:mine.home.x+rnd(-4,4),y:mine.home.y,z:mine.home.z+rnd(-4,4)}}
  if(G.mode==='dom'&&DP.length&&f.team>=0){const B=f.bot;let P=B.dp!=null?DP[B.dp]:null;
    if(!P||(P.own===f.team&&Math.random()<.3)){const c=DP.filter(q=>q.own!==f.team);const L=c.length?c:DP;P=L.reduce((a,q)=>Math.hypot(q.x-f.pos.x,q.z-f.pos.z)+rnd(0,12)<Math.hypot(a.x-f.pos.x,a.z-f.pos.z)?q:a,L[0]);B.dp=DP.indexOf(P)}
    return {x:P.x+rnd(-2,2),y:P.y,z:P.z+rnd(-2,2)}}
  if(bombMode()&&f.team>=0&&SITES.length){const B_=BOMB,site=SITES.find(q=>q.n===(B_.site||ZR.bsite))||SITES[0];
    if(f.team===atkTeam()){
      if(BD(f).team>=1&&PLAN&&PLAN.R&&B_.st!=='drop'){const po=planObj(f);if(po)return po}
      if(B_.st==='carry'&&B_.by===f.id)return site;
      if(B_.st==='drop'){const near=fighters.filter(o=>o.alive&&o.team===f.team).sort((a,b)=>Math.hypot(a.pos.x-B_.x,a.pos.z-B_.z)-Math.hypot(b.pos.x-B_.x,b.pos.z-B_.z))[0];if(near===f)return {x:B_.x,y:B_.y,z:B_.z}}
      if(B_.st==='plant')return {x:B_.x+rnd(-6,6),y:B_.y,z:B_.z+rnd(-6,6)};
      if(B_.st==='carry'){const c=fighterById(B_.by);if(c&&Math.random()<.5)return {x:c.pos.x+rnd(-3,3),y:c.pos.y,z:c.pos.z+rnd(-3,3)}}
      return {x:site.x+rnd(-4,4),y:site.y,z:site.z+rnd(-4,4)}}
    {const dO=defObj(f);if(dO)return dO}
    if(B_.st==='plant')return {x:B_.x,y:B_.y,z:B_.z};
    if(f.bot.role==null)f.bot.role=fighters.filter(o=>o.bot&&o.team===f.team).indexOf(f)%2;
    if(BD(f).team<2&&(aliveCount(atkTeam())<=1||matchT<45)){const t_=fighters.filter(o=>o.alive&&o.team===atkTeam())[0];if(t_&&(f.bot.role===1||matchT<30))return {x:t_.pos.x,y:t_.pos.y,z:t_.pos.z}}
    {const P=defPost(f);if(P){f.bot.post=P;return P}}
    const q=SITES[f.bot.role%SITES.length];return {x:q.x+rnd(-5,5),y:q.y,z:q.z+rnd(-5,5)}}
  if(G.mode==='rei'&&isKing(f)){const sp=TSPAWNS[f.team]&&TSPAWNS[f.team][0];if(sp)return {x:sp.x+rnd(-3,3),y:sp.y,z:sp.z+rnd(-3,3)}}
  return null;
}
function onKill(vid,vname,vteam,bid,bname,bteam,head){
  const k=fighters.find(f=>f.id===bid&&f.kind!=='remote');
  if(k===me&&bid!==vid){missionEvent('kill');if(head)missionEvent('head');me.streak=(me.streak||0)+1;if(streakOk()){if(me.streak===3)grantReward('radar');else if(me.streak===5)grantReward('air');else if(me.streak===8)grantReward('air')}const n_=performance.now();me.multi=n_-(me.lastK||0)<4000?(me.multi||1)+1:1;me.lastK=n_;if(me.multi===2)say('Abate duplo!');else if(me.multi===3)say('Abate triplo!');else if(me.multi>=4)say('Imparável!')}
  if(v_isMe(vid))me.streak=0;
  if(k&&bid!==vid){k.kills++;if(shopMode()){const g=bombMode()?(k.rk=Math.min(5,(k.rk||0)+1))*100:300+(head?100:0);k.money=(k.money||0)+g;if(k===me)sub('+$'+g+(head?' (tiro na cabeça)':''),1.2)}}
  if(G.mode==='tdm'&&bteam>=0&&bteam!==vteam&&isAuthority())TS[bteam]++;
  if(G.mode==='rei'&&isAuthority()&&ZR.phase==='play'&&ZR.kings&&ZR.kings[vteam]===vid&&ZR.kd==null){ZR.kd=vteam;objEvent('O rei '+(vteam?'azul':'vermelho')+' caiu!')}
  if(bid)feed(bid===me.id?'Você':bname,vid===me.id?'você':vname,head,false,bteam,vteam);recKill(bid===me.id?'Você':bname||'?',vid===me.id?'você':vname,head,bid===me.id&&vid!==me.id);
  if(bid===me.id&&head)headT=.3;
  checkEnd();
}
const v_isMe=id=>id===me.id;
const streakOk=()=>mode!=='training'&&!['bomba','coop','zombi'].includes(G.mode)&&!me.zombie;
const REWN={radar:'Radar',air:'Ataque aéreo'};
function grantReward(r){me.rewards=me.rewards||[];me.rewards.push(r);banner(REWN[r]+' liberado!',me.streak+' abates seguidos · toque no botão para usar',2.5);say(REWN[r]+' liberado');sfx.pick()}
function useReward(){
  if(!me.rewards||!me.rewards.length||!me.alive)return;const r=me.rewards.shift();
  if(r==='radar'){me.radarT=30;banner('Radar ligado','Inimigos aparecem no mapa por 30 s',2);say('Radar ligado')}
  else if(r==='air'){const h=cast(camPos,camDir,1,me);let p=h.p;if(h.t>90)p=camPos.clone().addScaledVector(camDir,90);p.y=groundAt(p.x,p.z,p.y+.5,.1);airStrike(p,me);if(mode==='mp')netSend({t:'air',id:me.id,p:v3(p)});say('Ataque aéreo a caminho')}
}
function airStrike(p,owner){
  const ring=new T.Mesh(new T.RingGeometry(5.3,6,40),Basic(0xff3a2a,{transparent:true,opacity:.7,depthWrite:false,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.set(p.x,p.y+.08,p.z);scene.add(ring);
  tone(900,500,.9,.05,'sawtooth');setTimeout(()=>tone(900,500,.9,.05,'sawtooth'),900);
  const plane=new T.Group();const fu=new T.Mesh(boxGeo(1,.6,4),M(0x5a6470,{metalness:.5}));const wi=new T.Mesh(boxGeo(6,.12,1.2),M(0x5a6470,{metalness:.5}));plane.add(fu,wi);plane.position.set(p.x-60,p.y+24,p.z);plane.rotation.y=Math.PI/2;scene.add(plane);
  const t0=performance.now(),fly=()=>{const k=(performance.now()-t0)/2600;plane.position.x=p.x-60+120*k;if(k<1&&mode)requestAnimationFrame(fly);else scene.remove(plane)};requestAnimationFrame(fly);
  for(let i=0;i<6;i++)setTimeout(()=>{if(!mode)return;const q=new T.Vector3(p.x+rnd(-5,5),p.y+.4,p.z+rnd(-5,5));explode(q,owner,{dmg:120,r:5.5});if(i===5)scene.remove(ring)},1300+i*160);
}
const isAuthority=()=>mode==='local'||(mode==='mp'&&NET.host);
function checkEnd(){
  if(!isAuthority()||matchOver)return;
  if(G.mode!=='tdm'&&G.mode!=='dm'&&!arenaMode())return;
  if(teamMode()){if(G.limit&&(TS[0]>=G.limit||TS[1]>=G.limit))endMatch()}
  else if(G.limit&&fighters.some(f=>f.kills>=G.limit))endMatch();
}
function throwRock(f,dir){
  const acid=f.zt==='cuspidor';
  if(prepT>0||LOBBY||!f.zombie||f.rockCd>0||!f.alive)return;f.rockCd=4;f.act=.6;f.actName='throw';f.protect=0;
  const p=new T.Vector3(f.pos.x,f.pos.y+f.eye,f.pos.z),v=rockVel(dir||fighterAim(f,new T.Vector3())).multiplyScalar(1.3);
  const k=acid?'acid':'rock';if(acid){v.multiplyScalar(1.25);f.rockCd=2.5}addProj(p,v,f,k);if(mode==='mp')netSend({t:'proj',id:f.id,k,p:v3(p),v:v3(v)});
}
function throwGrenade(f,dir,pow){
  if(prepT>0||LOBBY)return;
  if(f.zombie)return throwRock(f,dir);pow=pow==null?NADE_POW0:clamp(pow,0,1);
  if(nadeN(f)<=0||!f.alive||!G.gren||f.stun>0)return;const k=THROW[f.thr]?f.thr:'gren';f.nades[k]--;f.thrN=(f.thrN||0)+1;f.protect=0;
  const p=new T.Vector3(f.pos.x,f.pos.y+f.eye-.2,f.pos.z),ad=dir||fighterAim(f,new T.Vector3()),v=grenadeVel(ad,pow,f.launcher);
  if(f.launcher&&pow>.6){if(AC&&S.sound){const g=f===me?OUT():spot(f.pos,{max:40});if(g){tn(g,180,60,.18,.5,'sine');nz(g,.12,.4,'lowpass',700)}}flash.position.copy(p);}
  if(f===me)missionEvent('gren');addGrenade(p,v,f,k,pow);if(mode==='mp')netSend({t:'gren',id:f.id,p:v3(p),v:v3(v),k,pw:+pow.toFixed(2)});
  if(!f.nades[k])cycleNade(f,true);
}
const nadeN=f=>(f.nades&&f.nades[f.thr])|0;
function cycleNade(f,quiet){
  if(f.zombie||!f.nades)return;const i0=Math.max(0,NADES.indexOf(f.thr));
  for(let i=1;i<=NADES.length;i++){const k=NADES[(i0+i)%NADES.length];if(f.nades[k]>0){f.thr=k;if(f===me&&!quiet){sfx.pin();sub(THROW[k].name+' · '+f.nades[k],1)}return}}
}
/* ---- fumaça e flash ---- */
const smokes=[];let smokeTex=null;const _sv=new T.Vector3();
function smokeTexture(){if(smokeTex)return smokeTex;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');const gr=x.createRadialGradient(32,32,2,32,32,31);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.55,'rgba(255,255,255,.75)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,64,64);smokeTex=new T.CanvasTexture(c);return smokeTex}
const SMOKE_T=8; // 6 s cheia + 2 s sumindo
function addSmoke(p,big){big=big||1;
  const g=groundAt(p.x,p.z,p.y+.5,.1),S_={p:new T.Vector3(p.x,g,p.z),t:SMOKE_T,sp:[],big};
  for(let i=0;i<Math.round(30*big*big);i++){const m=new T.Sprite(new T.SpriteMaterial({map:smokeTexture(),color:i%3?0x9aa3a8:0x848d92,transparent:true,opacity:0,depthWrite:false}));const a=rnd(0,6.28),r=Math.sqrt(Math.random())*3.4*big;
    m.position.set(p.x+Math.cos(a)*r,g+rnd(.4,3.6*Math.min(big,1.3)),p.z+Math.sin(a)*r);m.userData.s=rnd(4.5,6.5)*Math.min(big,1.3);m.scale.setScalar(.5);scene.add(m);S_.sp.push(m)}
  putOutFires(p,4.2);smokes.push(S_);noise(1.2,.25*clamp(1.2-p.distanceTo(me.pos)/40,.1,1),'lowpass',600);
}
function smokeTick(dt){
  for(let i=smokes.length-1;i>=0;i--){const s=smokes[i];s.t-=dt;const age=SMOKE_T-s.t,k=Math.min(1,age/1.2),fade=Math.min(1,s.t/2);
    if(s.gap>0)s.gap-=dt;const op=s.gap>0?Math.max(0,1-Math.min(1,(2.6-s.gap)*3))+(s.gap<.8?(.8-s.gap)/.8:0):1;
    for(const m of s.sp){m.scale.setScalar(m.userData.s*(.3+.7*k));m.material.opacity=fade*Math.min(1,age*2)*Math.min(1,op);m.position.y+=dt*.05}
    if(s.t<=0){for(const m of s.sp){scene.remove(m);m.material.dispose()}smokes.splice(i,1)}}
}
function clearSmokes(){for(const s of smokes)for(const m of s.sp){scene.remove(m);m.material.dispose()}smokes.length=0}
function smokeBlock(a,b){
  for(const s of smokes){if(s.t<1.2||SMOKE_T-s.t<.6||s.gap>.4)continue;const c=_sv.set(s.p.x,s.p.y+1.6,s.p.z);
    const abx=b.x-a.x,aby=b.y-a.y,abz=b.z-a.z,L2=abx*abx+aby*aby+abz*abz||1;const t=clamp(((c.x-a.x)*abx+(c.y-a.y)*aby+(c.z-a.z)*abz)/L2,0,1);
    const dx=a.x+abx*t-c.x,dy=(a.y+aby*t-c.y)*1.3,dz=a.z+abz*t-c.z;if(dx*dx+dy*dy+dz*dz<3.7*3.7)return true}
  return false;
}
const seeLos=(a,b)=>los(a,b)&&!smokeBlock(a,b);
let flashFx=0,deafT=0,deafLen=1;
// surdo: o som do jogo abaixa e fica só um apito, voltando aos poucos
function deafen(t){deafT=Math.max(deafT,t);deafLen=deafT;if(!AC||!S.sound)return;const g=AC.createGain();g.gain.value=1;g.connect(AC.destination);tn(g,3400,3300,t,.05,'sine')}
function flashBang(p,owner){
  {const dd=p.distanceTo(me.pos);if(me.alive&&dd<22)deafen(dd<10?3:2)}
  burst(p,0xffffff,14,7);const dist=p.distanceTo(me.pos);noise(.45,.6*clamp(1.2-dist/40,.1,1),'highpass',2200);
  const fp=p.clone();fp.y+=.25;
  for(const f of fighters){
    if(!f.alive||(f!==me&&!(f.kind==='bot'&&isAuthority())))continue;
    const e=new T.Vector3(f.pos.x,f.pos.y+f.eye,f.pos.z),d=e.distanceTo(fp);if(d>24||!seeLos(e,fp))continue;
    const dir=fp.clone().sub(e).normalize(),look=f===me?camDir:fighterAim(f,new T.Vector3()),dot=look.dot(dir);
    const looking=dot>.35||d<2.5,tt=looking?3:.35;
    f.blind=Math.max(f.blind||0,looking?2.6:0);if(f===me){flashFx=Math.max(flashFx,tt);if(looking)sub('Você está cego!',1.2)}
  }
}
// força do arremesso (0 = só um toque, cai perto · 1 = segurou até encher, vai longe). Sem força informada vale NADE_POW0 (≈ o arremesso antigo).
// O Lançador (equipamento) deixa o máximo ainda maior.
const rockVel=d=>d.clone().multiplyScalar(15).add(new T.Vector3(0,4.5,0));
const NADE_POW0=.42,NADE_CHARGE=.85,NADE_TAP=.14;
const grenadeVel=(d,pow,lau)=>{const k=pow==null?NADE_POW0:pow,sp=(8+17*k)*(lau?1+.22*k:1);return d.clone().multiplyScalar(sp).add(new T.Vector3(0,3+2.5*k,0))};
// força pelo tempo segurando o botão
const nadePow=held=>clamp((held-NADE_TAP)/NADE_CHARGE,0,1);
function grenMesh(k,side){const gk=smKey(side,'g_'+k);if(SMD[gk]){const g=new T.Group(),D=SMD[gk];const ph=new T.Mesh(grenGeo,grenMat);g.add(ph);
    smLoad(D.f,()=>{const src=SMF.nodes[D.f+':'+D.n];if(!src)return;const bb=src.geometry.boundingBox,h=Math.max(bb.max.y-bb.min.y,bb.max.x-bb.min.x);const m=new T.Mesh(src.geometry,src.material);m.scale.setScalar(.34/h);g.add(m);g.remove(ph)});return g}
  const g=new T.Group();g.add(new T.Mesh(grenGeo,grenMat));if(THROW[k].tint!=null){const b=new T.Mesh(new T.TorusGeometry(.14,.04,6,14),Basic(THROW[k].tint));b.rotation.x=Math.PI/2;g.add(b)}const pr=prop(GUNS+THROW[k].model+'.gltf',0,-.2,0,{parent:g,keep:true,h:.42,onload:()=>{g.children[0].visible=false}});return g}
function addGrenade(p,v,owner,k,pow){k=THROW[k]?k:'gren';pow=pow==null?NADE_POW0:pow;const m=grenMesh(k,owner&&owner.char?sideOf(owner.char):'b');m.position.copy(p);scene.add(m);grenades.push({m,v:v.clone(),fuse:(k==='smoke'?1.6:k==='flash'?3:k==='fire'?4:1.5)+(k==='gren'||k==='smoke'||k==='sticky'?Math.max(0,pow-NADE_POW0)*1.3:0),owner,k,stuck:null})}
const projs=[],fires=[],rockGeo=new T.DodecahedronGeometry(.2),rockMat=M(0x8a8178,{roughness:1}),acidMat=Basic(0x8dff3a);
function addProj(p,v,owner,k){
  let m;if(k==='rocket'){m=new T.Group();const b=new T.Mesh(new T.CylinderGeometry(.09,.09,.6,8),M(0x5a6b3a));b.rotation.x=Math.PI/2;m.add(b);const c=new T.Mesh(new T.ConeGeometry(.09,.25,8),M(0xd04a2a));c.rotation.x=-Math.PI/2;c.position.z=-.42;m.add(c);
    const fl=new T.Mesh(new T.ConeGeometry(.08,.4,8),Basic(0xffb04a,Object.assign({opacity:.9},ADD)));fl.rotation.x=Math.PI/2;fl.position.z=.5;m.add(fl)}
  else if(k==='rock'){m=new T.Mesh(rockGeo,rockMat)}
  else if(k==='acid'){m=new T.Mesh(rockGeo,acidMat);m.scale.setScalar(1.2)}
  else if(WEAP[k]&&WEAP[k].proj==='arrow'){m=new T.Group();const sh=new T.Mesh(new T.CylinderGeometry(.015,.015,.75,5),M(0x9a7a4a));sh.rotation.x=Math.PI/2;m.add(sh);const tp=new T.Mesh(new T.ConeGeometry(.03,.1,6),M(0x30343a,{metalness:.6}));tp.rotation.x=-Math.PI/2;tp.position.z=-.42;m.add(tp);const fe=new T.Mesh(boxGeo(.06,.002,.14),Basic(0xff5a4a));fe.position.z=.32;m.add(fe)}
  else m=grenMesh('gren');
  m.position.copy(p);scene.add(m);projs.push({m,v:v.clone(),owner,k,life:k==='rocket'?4:3.5,arrow:!!(WEAP[k]&&WEAP[k].proj==='arrow')});
}
function projTick(dt){
  for(let i=projs.length-1;i>=0;i--){
    const q=projs[i],W_=WEAP[q.k];if(q.stuckT!=null){q.stuckT-=dt;if(q.stuckT<=0){scene.remove(q.m);projs.splice(i,1)}continue}if(q.arrow)q.v.y-=W_.grav*GRAV*dt;else if(q.k==='rock')q.v.y-=20*GRAV*dt;else if(q.k==='acid')q.v.y-=12*GRAV*dt;else if(q.k!=='rocket')q.v.y-=14*GRAV*dt;
    const prev=q.m.position.clone(),step=q.v.length()*dt,dir=q.v.clone().normalize();
    let hitT=rayWorld(prev,dir,step),hit=hitT<step,hitF=null,hitH=false,hitE=null;q.life-=dt;const mg=q.arrow?.08:.35;
    for(const f of fighters){if(!f.alive||f===q.owner||(q.owner&&q.owner.team!=null&&!enemyOf(q.owner,f)&&q.owner.kind!=='remote'))continue;for(const hp of hitParts(f)){_c.set(hp[0],hp[1],hp[2]);const kk=raySphere(prev,dir,_c,hp[3]+mg);if((kk>-hp[3]&&kk<step)||_c.distanceTo(prev)<hp[3]+mg){if(kk<hitT||hitF===f){hit=true;hitT=Math.max(0,Math.min(hitT,kk));if(hitF!==f){hitF=f;hitH=false}if(hp[4])hitH=true}}}}
    for(const e of enemies){if(!e.dead&&hitCenter(e,_c).distanceTo(prev)<e.D.hitR+.3){hit=true;hitT=0;hitE=e}}
    if(q.arrow&&(hit||q.life<=0)){const own=q.owner&&q.owner.kind!=='remote';
      if(hitF){if(own)damageFighter(hitF,W_.dmg*(hitH?W_.head:1),q.owner,hitH,prev.clone(),q.k);scene.remove(q.m);projs.splice(i,1)}
      else if(hitE){if(own)damageEnemy(hitE,W_.dmg,prev.clone(),dir.x,dir.z,.8,q.owner);scene.remove(q.m);projs.splice(i,1)}
      else{q.m.position.copy(prev).addScaledVector(dir,Math.max(0,hitT-.25));q.stuckT=q.life<=0?0:5;burst(q.m.position.clone(),0xd9c9a0,2,1.5)}continue}
    if(q.k==='acid'&&(hit||q.life<=0)){burst(prev.clone(),0x8dff3a,10,3);if(hitF&&q.owner&&q.owner.kind!=='remote')damageFighter(hitF,18,q.owner,false,prev.clone(),'acid');scene.remove(q.m);projs.splice(i,1);continue}
    if(q.k==='rock'&&(hit||q.life<=0)){burst(prev.clone(),0x8a8178,6,3);if(hitF&&q.owner&&q.owner.kind!=='remote')damageFighter(hitF,15,q.owner,false,prev.clone(),'rock');scene.remove(q.m);projs.splice(i,1);continue}
    if(hit||q.life<=0){const at=prev.addScaledVector(dir,Math.max(0,hitT-.1));explode(at,q.owner,{dmg:W_.dmg,r:W_.blast});scene.remove(q.m);projs.splice(i,1);continue}
    q.m.position.addScaledVector(q.v,dt);
    if(q.k==='rocket'||q.arrow){q.m.lookAt(q.m.position.clone().sub(q.v));if(q.k==='rocket'&&Math.random()<dt*30)burst(q.m.position.clone(),0x999999,1,1)}else q.m.rotation.x+=dt*9;
  }
  for(let i=fires.length-1;i>=0;i--){
    const F=fires[i];F.t-=dt;F.tick-=dt;F.m.material.opacity=.35+Math.sin(time*20+i)*.12;F.m.scale.setScalar(1+Math.sin(time*7)*.05);
    if(Math.random()<dt*25){const a=F.pts[Math.floor(Math.random()*F.pts.length)];burst(new T.Vector3(a[0]+rnd(-.4,.4),a[1]+.2,a[2]+rnd(-.4,.4)),pick([0xff7a1a,0xffc23a,0xff3a1a]),1,2.5)}
    if(F.tick<=0){F.tick=.5;if(F.owner&&F.owner.kind!=='remote')for(const f of fighters){if(!f.alive||!enemyOf(F.owner,f))continue;if(inFire(F,f.pos.x,f.pos.y,f.pos.z))damageFighter(f,11,F.owner,false,null,'fire')}
      if(F.owner&&F.owner.kind!=='remote')for(const e of enemies){if(!e.dead&&Math.hypot(e.pos.x-F.p.x,e.pos.z-F.p.z)<3.2)damageEnemy(e,15,hitCenter(e,tmpC).clone(),0,0,0,F.owner)}}
    if(F.t<=0){scene.remove(F.m);fires.splice(i,1)}
  }
}
const fireGeo=new T.CircleGeometry(.62,10);fireGeo.rotateX(-Math.PI/2);
function addFire(p,owner){const g0=groundAt(p.x,p.z,p.y+.3,.1),c=new T.Vector3(p.x,Math.max(g0,p.y-.2)+.35,p.z),pts=[];
  if(smokes.some(s=>s.t>1&&!(s.gap>0)&&Math.hypot(s.p.x-p.x,s.p.z-p.z)<4.2)){burst(c.clone(),0x9aa3a8,10,3);return}
  for(let x=-3.2;x<=3.2;x+=.8)for(let z=-3.2;z<=3.2;z+=.8){if(x*x+z*z>3.3*3.3)continue;const px=p.x+x,pz=p.z+z,gy=groundAt(px,pz,c.y+.2,.1);if(c.y-gy>3.5)continue;
    const to=new T.Vector3(px,gy+.3,pz);if(x||z){if(!los(c,to))continue}pts.push([px,gy+.05,pz])}
  if(!pts.length)pts.push([p.x,g0+.05,p.z]);
  const m=new T.InstancedMesh(fireGeo,Basic(0xff6a1a,Object.assign({opacity:.45,side:T.DoubleSide,depthWrite:false},ADD)),pts.length),q=new T.Quaternion(),one=new T.Vector3(1,1,1),m4=new T.Matrix4();
  pts.forEach((a,i)=>{m4.compose(new T.Vector3(a[0],a[1],a[2]),q,one);m.setMatrixAt(i,m4)});m.instanceMatrix.needsUpdate=true;m.frustumCulled=false;scene.add(m);
  fires.push({p:new T.Vector3(p.x,g0,p.z),pts,t:5,tick:.2,owner,m})}
function putOutFires(p,r){for(let i=fires.length-1;i>=0;i--){const F=fires[i];if(Math.hypot(F.p.x-p.x,F.p.z-p.z)<r){burst(F.p.clone().setY(F.p.y+.5),0x9aa3a8,8,3);scene.remove(F.m);fires.splice(i,1)}}}
const inFire=(F,x,y,z)=>F.pts.some(a=>Math.hypot(a[0]-x,a[2]-z)<.75&&Math.abs(a[1]-y)<1.6);
// granada: anda pelo segmento do movimento com raio (não atravessa parede fina mesmo rápida), e na batida
// reflete no plano da face (ângulo de entrada = ângulo de saída; parede girada usa a normal girada dela),
// perde parte da força na direção da normal e um pouco ao longo da face. No chão quase parada, rola e para aos poucos.
const _gd=new T.Vector3(),_gq=new T.Vector3(),GREN_R=.07;
function grenRay(p,d,L){let t=L,hb=null;const mx=p.x+d.x*L*.5,mz=p.z+d.z*L*.5;
  for(const b of nearBoxes(mx,mz,L*.5+.3)){if(b.nb)continue;const k=rayBox(p,d,b);if(k>0&&k<t){t=k;hb=b}}
  return hb?{t,b:hb}:null}
function grenBounce(v,n,dt){const vn=v.x*n.x+v.y*n.y+v.z*n.z;if(vn>=0)return 0;
  const floor=n.y>.65,ceil=n.y<-.65,e=floor?.36:ceil?.3:.55,fr=floor?.78:.88;
  let tx=v.x-vn*n.x,ty=v.y-vn*n.y,tz=v.z-vn*n.z;
  if(floor&&-vn<1.6){v.set(tx,ty,tz);return 2}   // encostou no chão: fica rolando
  v.set(tx*fr-e*vn*n.x,ty*fr-e*vn*n.y,tz*fr-e*vn*n.z);return 1}
function stepGrenade(p,v,dt){
  v.y-=20*GRAV*dt;let hit=false,rem=dt,roll=false;
  for(let it=0;it<4&&rem>1e-6;it++){const sp=v.length();if(sp<1e-4)break;const L=sp*rem;_gd.copy(v).divideScalar(sp);
    const h=grenRay(p,_gd,L+GREN_R);
    if(!h){p.addScaledVector(_gd,L);break}
    const go=Math.max(0,h.t-GREN_R);p.addScaledVector(_gd,go);rem*=Math.max(0,1-go/L);
    _gq.copy(p).addScaledVector(_gd,h.t-go);const n=boxNormal(h.b,_gq);if(n.x*_gd.x+n.y*_gd.y+n.z*_gd.z>=0)n.copy(_gd).negate();
    const r=grenBounce(v,n,dt);if(r===2)roll=true;if(r===1)hit=true}
  // se mesmo assim ficou dentro de uma caixa (nasceu dentro), volta e quica para fora
  for(const b of nearBoxes(p.x,p.z,0)){if(b.nb||!ptIn(b,p.x,p.y,p.z))continue;const n=boxNormal(b,p);p.addScaledVector(n,.12);grenBounce(v,n,dt);hit=true;break}
  if(CEIL){const c=CEIL(p.x,p.z);if(c!=null&&p.y>c-.15){p.y=c-.15;if(v.y>0)v.y=-v.y*.35;hit=true}}
  if(TERR){const g=terrH(p.x,p.z);if(p.y<g+.08){p.y=g+.08;const n=terrNormal(p),r=grenBounce(v,n,dt);if(r===2)roll=true;else if(r===1)hit=true}}
  if(roll){const k=Math.exp(-2.4*dt);v.x*=k;v.z*=k;if(Math.hypot(v.x,v.z)<.15){v.x=0;v.z=0}}
  return hit||roll;
}
function boomAt(p,dist,k){if(!AC||!S.sound)return;k=k||1;const d=dist<3?OUT():spot(p,{max:160,ref:6,roll:.7,wet:.6,occ:false});if(!d)return;nz(d,.9*k,.9,'lowpass',420,0,.004);tn(d,110,30,.8*k,.7,'sine');nz(d,.06,.6,'highpass',2500);nz(d,1.6*k,.25,'lowpass',260,0,.05,.05)}
function explode(p,owner,o){const R=o&&o.r||6,D=o&&o.dmg||130;recBoom(p);
  for(const s of smokes)if(s.p.distanceTo(p)<R+2.5)s.gap=2.6;
  const b=booms.find(b=>b.life<=0)||booms[0];b.m.position.copy(p);b.life=.45;b.m.visible=true;
  const dist=p.distanceTo(me.pos);boomAt(p,dist);shake=Math.max(shake,clamp(.6-dist/30,0,.5));burst(p,0xff9a2a,16,8);
  if(!owner||owner.kind==='remote')return;
  for(const e of enemies){if(e.dead)continue;const dx=e.pos.x-p.x,dz=e.pos.z-p.z,d=Math.hypot(dx,dz,(e.D.hitY-p.y)*.5);if(d<R)damageEnemy(e,D*1.08*(1-d/(R+.5)),hitCenter(e,tmpC).clone(),dx,dz,7,owner)}
  for(const f of fighters){if((f===owner&&!(o&&o.all))||!f.alive)continue;const c=new T.Vector3(f.pos.x,f.pos.y+(f.stance===2?.35:1),f.pos.z),d=c.distanceTo(p);if(d<R&&los(p.clone().add(new T.Vector3(0,.3,0)),c)){const dm=D*clamp(1-Math.max(0,d-1.3)/(R-1.3),0,1);if((o&&o.all||f.dummy&&f.ally&&S.dumDeath)&&!enemyOf(owner,f))applyDamage(f,dm,owner,false,'gren');else damageFighter(f,dm,owner,false,c,'gren')}}
}
function startReload(f){
  if(f.cur!=='prim'||f.reload>0||f.mag>=WEAP[f.prim].mag||f.sw)return;
  if(f.res<=0){if(f===me)sub('Sem balas na reserva! Pegue uma caixa amarela.',1.6);return}
  const Wr=WEAP[f.prim];if(Wr.shell){f.shellRl=true;f.rlStop=false;f.reload=Wr.shell*((f.fx&&f.fx.rel)||1);f.zoom=false;return}
  f.reload=Wr.reload*((f.fx&&f.fx.rel)||1);f.zoom=false;if(f===me)sfx.reload();
}
function swapWeapon(f,to){
  if(f.swing>0||f.zombie)return;const o=slotOrder(f);
  let s=to||o[(o.indexOf(f.slot)+1)%o.length];if(!o.includes(s))s='main';
  if(to&&s===f.slot)return;if(swapOn(f))swapBegin(f,f.slot,s);selectSlot(f,s);if(f===me)tone(700,500,.05,.05,'square');
}
function dash(f){if(!f.zombie||f.dashCd>0||!f.alive||f.stun>0)return;f.dashCd=zt(f).dashCd;f.dashT=.25;f.protect=0;f.stance=0;if(f===me)tone(200,600,.2,.1,'sawtooth')}
function useSkill(f){
  if(!SKILLS||f.skillCd>0||!f.alive)return;f.skillCd=22;f.cloneT=10;if(f===me){sfx.skill();banner('Clones das sombras!','',1.2)}
  ensureClones(f);for(const c of f.clones){c.g.visible=true;c.g.position.copy(f.pos)}
  if(mode==='mp'&&f===me)netSend({t:'clone',id:me.id});
}
const CLONE_OFF=[[-2.3,-.8],[2.3,-.8],[0,-3]];
function ensureClones(f){if(!f.clones)f.clones=[0,1,2].map(()=>{const h=makeProc(CHARS.ninja,true);h.g.visible=false;scene.add(h.g);h.cd=rnd(0,.3);return h})}

/* =================== física do lutador =================== */
function tryMantle(f){
  if(f.mantle||f.stance===2)return false;
  // Ruptura: grelhas do duto D1 (igual à Véspera)
  if(mapName==='ruptura'&&window.RUPTURA_DATA)for(const [gx,gz,Fy,dep] of RUPTURA_DATA.grates){if(Math.abs(f.pos.y-(Fy-dep))>.6||Math.hypot(f.pos.x-gx,f.pos.z-gz)>1.3)continue;
    const fx=-Math.sin(f.yaw),fz=-Math.cos(f.yaw),dirs=[[fx,fz],[.71,.71],[-.71,-.71],[.71,-.71],[-.71,.71]];
    for(const [dx,dz] of dirs){const px=gx+dx*1.25,pz=gz+dz*1.25;if(Math.abs(groundAt(px,pz,Fy+.5,.2)-Fy)<.06&&!blockedAt(px,pz,Fy,.32)){f.mantle={t:0,dur:.8,x0:f.pos.x,y0:f.pos.y,z0:f.pos.z,x1:px,y1:Fy+.02,z1:pz};f.vy=0;f.stance=0;if(f===me)noise(.15,.1,'lowpass',500);return true}}}
  // Véspera: embaixo de uma grelha do duto, pular sobe pela abertura até o piso de cima
  if(mapName==='vespera'&&window.VESPERA_DATA&&VESPERA_DATA.grates)for(const [g,gx,gz] of VESPERA_DATA.grates){const Fy=VESPERA_DATA.F[g];
    if(Math.abs(f.pos.y-(Fy-(VESPERA_DATA.td||2.65)))>.6||Math.hypot(f.pos.x-gx,f.pos.z-gz)>1.3)continue;
    const fx=-Math.sin(f.yaw),fz=-Math.cos(f.yaw),dirs=[[fx,fz],[0,1],[0,-1],[1,0],[-1,0]];
    for(const [dx,dz] of dirs){const px=gx+dx*1.1,pz=gz+dz*1.1;if(Math.abs(groundAt(px,pz,Fy+.5,.2)-Fy)<.06&&!blockedAt(px,pz,Fy,.32)){f.mantle={t:0,dur:.7,x0:f.pos.x,y0:f.pos.y,z0:f.pos.z,x1:px,y1:Fy+.02,z1:pz};f.vy=0;f.stance=0;if(f===me)noise(.15,.1,'lowpass',500);return true}}}const fx=-Math.sin(f.yaw),fz=-Math.cos(f.yaw);
  for(const d of [.55,.85]){const px=f.pos.x+fx*d,pz=f.pos.z+fz*d,top=groundAt(px,pz,f.pos.y+2.35,.15),h=top-f.pos.y;
    // não escala através de laje/teto: não pode ter nada entre a cabeça e a borda
    const roof=Math.min(ceilAt(f.pos.x,f.pos.z,f.pos.y,.3),ceilAt(px,pz,f.pos.y,.15)),cl=CEIL?CEIL(px,pz):null;
    if(f.ground&&h>.55&&h<=1.4&&roof>top+.1&&!(cl!=null&&cl<top+1.75)&&!blockedAt(px,pz,top,.32)&&ceilAt(px,pz,top,.3)-top>1.75){f.mantle={t:0,dur:.32+h*.07,x0:f.pos.x,y0:f.pos.y,z0:f.pos.z,x1:px+fx*.2,y1:top+.02,z1:pz+fz*.2};f.vy=0;f.stance=0;if(f===me)noise(.12,.08,'lowpass',500);return true}}
  return false;
}
function moveFighter(f,vx,vz,jump,fly,dt){
  if(f.mantle&&AREA&&!inArea(f.mantle.x1,f.mantle.y1,f.mantle.z1))f.mantle=null;
  const ax0=f.pos.x,ay0=f.pos.y,az0=f.pos.z;
  if(f.mantle){const M_=f.mantle;M_.t+=dt;const k=Math.min(1,M_.t/M_.dur),ky=Math.min(1,k*1.7),kx=k*k*(3-2*k);
    f.pos.set(M_.x0+(M_.x1-M_.x0)*kx,M_.arc?M_.y0+(M_.y1-M_.y0)*k+Math.sin(k*Math.PI)*M_.arc:M_.y0+(M_.y1-M_.y0)*ky,M_.z0+(M_.z1-M_.z0)*kx);f.moveAmt=.4;f.ground=false;
    if(k>=1){f.mantle=null;f.ground=true;f.vy=0}return}
  const py=f.pos.y;
  if(f.dashT>0){f.dashT-=dt;vx=-Math.sin(f.yaw)*22;vz=-Math.cos(f.yaw)*22;if(Math.random()<dt*40)burst(_c.set(f.pos.x,f.pos.y+.5,f.pos.z).clone(),0x7dff6b,1,1)}
  if(ICE.length&&f.ground&&f.pos.y<.3&&ICE.some(r=>f.pos.x>r.x1&&f.pos.x<r.x2&&f.pos.z>r.z1&&f.pos.z<r.z2)){
    const k=1-Math.exp(-dt*1.6);f.ivx=(f.ivx||0)+(vx-(f.ivx||0))*k;f.ivz=(f.ivz||0)+(vz-(f.ivz||0))*k;vx=f.ivx;vz=f.ivz}
  else{f.ivx=vx;f.ivz=vz}
  f.lvx=vx;f.lvz=vz;
  if(WATER.length&&f.pos.y<(WATERM?WATERM.position.y+.35:.9)&&WATER.some(r=>f.pos.x>r.x1&&f.pos.x<r.x2&&f.pos.z>r.z1&&f.pos.z<r.z2)){const wk=WATERM&&WATERM.position.y>.9?.42:.6;vx*=wk;vz*=wk;if(f.moveAmt>.3&&Math.random()<dt*8)burst(_c.set(f.pos.x,.6,f.pos.z).clone(),0xbfe8ff,1,1.5)}
  f.pos.x+=vx*dt;f.pos.z+=vz*dt;
  if(f.stance===0&&!f.mantle&&ceilAt(f.pos.x,f.pos.z,f.pos.y,.3)-f.pos.y<1.8){f.stance=1;f.autoCr=1}   // teto baixo (duto): agacha sozinho
  else if(f.autoCr&&f.stance===1&&ceilAt(f.pos.x,f.pos.z,f.pos.y,.45)-f.pos.y>1.85){f.stance=0;f.autoCr=0}
  pushOut(f.pos,.42,f.pos.y,bodyH(f));
  // veículo empurra pelo retângulo do desenho (bote 1,9 × 4,8 m; jipe 2,5 × 3,9 m), não por um círculo grande
  for(const v of VEH){if(f.veh===v)continue;const dx=f.pos.x-v.x,dz=f.pos.z-v.z;if(Math.abs(f.pos.y-v.y)>=1.6||dx*dx+dz*dz>16)continue;const c=Math.cos(v.yaw),sn=Math.sin(v.yaw),lx=dx*c-dz*sn,lz=dx*sn+dz*c,ex=(v.boat?.95:1.25)+.42,ez=(v.boat?2.4:1.95)+.42;
    if(Math.abs(lx)<ex&&Math.abs(lz)<ez){let nx=lx,nz=lz;if(ex-Math.abs(lx)<ez-Math.abs(lz))nx=lx<0?-ex:ex;else nz=lz<0?-ez:ez;f.pos.x=v.x+nx*c+nz*sn;f.pos.z=v.z-nx*sn+nz*c}}
  f.pos.x=clamp(f.pos.x,-BOUNDS.x,BOUNDS.x);f.pos.z=clamp(f.pos.z,-BOUNDS.z,BOUNDS.z);
  const wasFly=f.flying;
  f.flying=fly&&G.fly&&!f.zombie&&f.fuel>0&&!f.ground;
  if(f.flying){f.vy=Math.min(f.vy+42*dt,6.5);f.fuel=Math.max(0,f.fuel-20*dt/((f.fx&&f.fx.fuel)||1))}else f.vy-=24*GRAV*dt;
  if(f.flying&&f===me&&Math.random()<dt*8)sfx.jet();
  if(jump&&f.ground){f.vy=(f.jumpV||7.9)*(bombStyle()?.92:1);f.ground=false}
  const wasG=f.ground,vyIn=f.vy;
  f.pos.y+=f.vy*dt;
  let c=ceilAt(f.pos.x,f.pos.z,py,.3);if(CEIL){for(const [ox,oz] of CEIL_PTS){const cc=CEIL(f.pos.x+ox,f.pos.z+oz);if(cc!=null&&py+HEIGHT<=cc+.05)c=Math.min(c,cc-.03)}}
  {const BH=Math.min(HEIGHT,bodyH(f)+.05);if(f.pos.y+BH>c){f.pos.y=Math.max(py,c-BH);f.vy=Math.min(f.vy,0)}}
  {const cap=mapName==='vespera'?26:16;if(f.pos.y>cap){f.pos.y=cap;f.vy=Math.min(f.vy,0)}}
  const g=groundAt(f.pos.x,f.pos.z,Math.max(py,f.pos.y),.28);
  if(f.pos.y<=g){f.pos.y=g;f.vy=0;f.ground=true}
  else if(wasG&&f.vy<=0&&f.pos.y-g<.55){f.pos.y=g;f.vy=0;f.ground=true}
  else f.ground=false;
  if(f.ground)f.fuel=Math.min(100,f.fuel+35*dt);
  f.moveAmt=Math.min(1,Math.hypot(vx,vz)/6);f.phase+=dt*Math.max(f.moveAmt,f.stance&&Math.hypot(vx,vz)>.3?.5:0)*11;
  {const sy_=Math.sin(f.yaw),cy_=Math.cos(f.yaw),k_=Math.min(1,dt*8);f.vf=(f.vf||0)+((-vx*sy_-vz*cy_)/6-(f.vf||0))*k_;f.vs=(f.vs||0)+((vx*cy_-vz*sy_)/6-(f.vs||0))*k_}
  if(f.ground&&!wasG&&py-f.pos.y>-1)f.landT=.22;
  if(f.ground&&!wasG){f.landV=Math.max(0,-vyIn);f.landAt=time}   // Animação+: tranco da aterrissagem (só visual)
  f.eye+=(STANCE_EYE[f.stance||0]-f.eye)*Math.min(1,dt*10);
  if(AREA&&f.kind!=='remote')areaClamp(f,ax0,ay0,az0);
  if(mapName==='ruptura'&&rupFall(f))return;
  if(f.pos.y<-8){const sp=pick(SPAWNS);f.pos.set(sp.x,sp.y,sp.z);f.vy=0}
}
function weaponTick(f,dt,wantFire,origin,dir,minT){
  f.fireCd-=dt;const Wt=WEAP[f.prim];
  if(f.sw){f.sw.t+=dt;if(f.sw.t>=f.sw.h+f.sw.d||!swapOn(f))f.sw=null;else wantFire=false}   // rig fase 4: trocando de arma, não atira nem golpeia
  if(f.reload>0){f.reload-=dt;if(f.reload<=0){
    if(Wt&&Wt.shell&&f.shellRl){if(f.res>0&&f.mag<Wt.mag){f.mag++;f.res--}if(f===me)tone(900,600,.04,.06,'square');
      if(!f.rlStop&&f.mag<Wt.mag&&f.res>0)f.reload=Wt.shell*((f.fx&&f.fx.rel)||1);else{f.shellRl=false;if(f.rlStop){f.rlStop=false;f.fireCd=Math.max(f.fireCd,.28)}}}
    else{const n=Math.min(WEAP[f.prim].mag-f.mag,f.res);f.mag+=n;f.res-=n}}}
  // gatilho: semiautomática precisa soltar; rajada dá 3 tiros por toque; recarga bala a bala pode ser interrompida para atirar
  if(f.cur==='prim'&&Wt&&f.kind!=='bot'&&f.kind!=='remote'){
    if(!wantFire)f.trigUp=true;
    if(wantFire&&f.shellRl&&f.mag>0){f.rlStop=true;f.fireQ=true;wantFire=false}
    else if(f.fireQ&&!f.shellRl&&f.reload<=0){if(f.fireCd<=0){f.fireQ=false;wantFire=true;f.trigUp=false}}
    else if(Wt.burst){if(wantFire&&f.trigUp&&!(f.burstN>0)&&f.fireCd<=0&&f.reload<=0&&f.mag>0){f.burstN=Wt.burst;f.trigUp=false}wantFire=f.burstN>0;if(f.burstN>0&&(f.mag<=0||f.reload>0))f.burstN=0}
    else if(Wt.semi){if(wantFire&&!f.trigUp)wantFire=false;else if(wantFire&&f.fireCd<=0&&f.reload<=0&&f.mag>0)f.trigUp=false}}
  else if(f.cur==='prim'&&Wt&&f.kind==='bot'&&(Wt.semi||Wt.burst)&&wantFire&&f.fireCd<=0&&Math.random()<.35)wantFire=false;
  if(f.shield&&f.stance>=1&&f.cur==='prim'||f.shieldItem)wantFire=false;
  if(wantFire&&f.alive&&f.stun<=0){
    if(f.cur==='prim'){if(f.reload<=0&&f.fireCd<=0){if(f.mag>0)shoot(f,origin,dir,minT);else if(f.res>0)startReload(f);else if(f===me){sfx.empty();f.fireCd=.3;sub('Sem balas! Pegue uma caixa amarela ou use a espada.',1.6)}}}
    else if(f.swing<=0){f.swing=swingDur(f);f.swingHit=false;f.protect=0;if(f.zombie){f.act=.45;f.actName='atk'}if(f===me||f.kind==='bot')sfx.swing()}
  }
  if(f.swing>0){
    f.swing-=dt;const pr=1-f.swing/swingDur(f),MW=MELEE[f.mel]||MELEE.sword;
    if(!f.swingHit&&pr>.4&&f.kind!=='remote'){f.swingHit=true;
      const fx=-Math.sin(f.yaw),fz=-Math.cos(f.yaw);
      for(const e of enemies){if(e.dead)continue;const dx=e.pos.x-f.pos.x,dz=e.pos.z-f.pos.z,d=Math.hypot(dx,dz);if(d<MW.reach+.2+e.D.r*.5&&(dx*fx+dz*fz)/(d||1)>.25&&Math.abs(f.pos.y-e.pos.y)<2.5)damageEnemy(e,MW.dmg,hitCenter(e,tmpC).clone(),dx,dz,5,f)}
      for(const o of fighters){if(!enemyOf(f,o)||!o.alive)continue;const dx=o.pos.x-f.pos.x,dz=o.pos.z-f.pos.z,d=Math.hypot(dx,dz);if(d<MW.reach&&(dx*fx+dz*fz)/(d||1)>.25&&Math.abs(f.pos.y-o.pos.y)<1.6&&bombStyle()&&f.mel==='knife1'){const back=(-Math.sin(o.yaw)*dx-Math.cos(o.yaw)*dz)/(d||1)>.45;damageFighter(o,back?999:50,f,false,new T.Vector3(o.pos.x,o.pos.y+1,o.pos.z),f.mel);if(back&&f===me)sub('Pelas costas!',1)}
        else if(d<MW.reach&&(dx*fx+dz*fz)/(d||1)>.25&&Math.abs(f.pos.y-o.pos.y)<1.6)damageFighter(o,MW.dmg*(f.mel==='claw'?zt(f).dmg:1)*((f.fx&&f.fx.mel)||1),f,false,new T.Vector3(o.pos.x,o.pos.y+1,o.pos.z),f.mel)}
    }
  }
  if(G.gren&&!f.zombie&&f.nades&&!noNadeRegen()){const miss=NADES.find(k=>(f.nades[k]|0)<NADE_MAX[k]);
    if(miss){f.gRegen+=dt;if(f.gRegen>=12){f.gRegen=0;const k=(f.nades.gren|0)<NADE_MAX.gren?'gren':miss;f.nades[k]=(f.nades[k]|0)+1;if(!nadeN(f))f.thr=k}}else f.gRegen=0}
  if(f.blind>0)f.blind=Math.max(0,f.blind-dt);
  f.dashCd=Math.max(0,f.dashCd-dt);f.rockCd=Math.max(0,f.rockCd-dt);f.stun=Math.max(0,f.stun-dt);f.infect=Math.max(0,f.infect-dt);if(f.act>0)f.act-=dt;
  if(f.bleed>0&&f.alive&&f.kind!=='remote'){f.bleed-=dt;f.hp-=6*dt;if(Math.random()<dt*6)burst(_c.set(f.pos.x,f.pos.y+.9,f.pos.z).clone(),0xc0201a,1,1.5);if(f.hp<=0)killFighter(f,f.bleedBy,false,'claw')}
  f.skillCd=Math.max(0,f.skillCd-dt);f.lastHurt+=dt;if(f.radarT>0)f.radarT-=dt;
  if(f.protect>0)f.protect=Math.max(0,f.protect-dt);
  if(f.alive&&f.lastHurt>4&&f.hp<f.maxHp&&f.infect<=0&&f.bleed<=0)f.hp=Math.min(f.maxHp,f.hp+8*dt*((f.fx&&f.fx.regen)||1));
}

/* =================== estado do jogo =================== */
let mode=null,paused=false,time=0,matchT=0,matchOver=false,shake=0,hurtFx=0,hitT=0,headT=0,killer=null,killHead=false;
const press={fire:false,fly:false,gren:false,act:false,up:false,down:false},stick={x:0,y:0},keys=new Set();

/* =================== bots =================== */
// 5 níveis. err: erro da mira · react: tempo de reação · head: chance de mirar na cabeça · turn: giro (rad/s) · slow: cadência (× tempo entre tiros)
// lag: atraso da mira seguindo quem anda (s) · spray: quanto o erro cresce a cada tiro seguido · spd: velocidade · smart: 0..3 (truques antigos)
// tática: cover (esconder) · peek (sair, atirar, voltar) · supp (tempo abaixado quando a bala passa perto) · mem (s lembrando onde viu)
// tok (quantos atiram no mesmo alvo) · flank (chance de um dar a volta) · team (0 nada, 1 mesmo bombe, 2 plano com granadas, 3 plano completo) · hear (alcance do ouvido)
const BOTD={
  ufacil:{burst:[.5,.9],err:[.12,.16],react:[.95,1.5],head:.02,turn:2.6,slow:4.2,smart:0,nade:0,lag:.38,spray:.16,spd:.78,fireTol:.09,cover:0,peek:0,supp:2.4,mem:3,tok:1,flank:0,team:0,hear:.5,strafe:.25,ctol:.06},
  facil:{burst:[.8,.6],err:[.07,.095],react:[.6,1.05],head:.05,turn:4,slow:3,smart:0,nade:0,lag:.26,spray:.1,spd:.9,fireTol:.12,cover:.15,peek:0,supp:1.7,mem:5,tok:1,flank:0,team:0,hear:.7,strafe:.55,ctol:.05},
  medio:{err:[.03,.055],react:[.35,.7],head:.15,turn:6,slow:2.2,smart:1,nade:.25,lag:.15,spray:.06,spd:1,fireTol:.12,cover:.55,peek:.5,supp:1.1,mem:8,tok:2,flank:.35,team:1,hear:1,strafe:.8,ctol:.04},
  dificil:{err:[.012,.025],react:[.16,.32],head:.32,turn:9,slow:1.35,smart:2,nade:.6,lag:.07,spray:.03,spd:1,fireTol:.12,cover:.9,peek:1,supp:.7,mem:10,tok:2,flank:.8,team:2,hear:1.2,strafe:1,ctol:.03},
  impossivel:{err:[.007,.013],react:[.12,.2],head:.42,turn:10,slow:1.12,smart:3,nade:.9,lag:.03,spray:.015,spd:1.04,fireTol:.12,cover:1,peek:1,supp:.4,mem:12,tok:2,flank:1,team:3,hear:1.4,strafe:1,ctol:.02}};
const BD=f=>BOTD[(f&&f.bot&&f.bot.dl)||G.diff]||BOTD.medio;
// os bots ouvem tiros de inimigos por perto
function hearShot(f){if(!f.pos)return;const W0=f.prim&&WEAP[f.prim];const hr=(W0&&W0.quiet?8:34)*Math.max(.6,BD().hear);for(const o of fighters){if(!o.bot||!o.alive||!enemyOf(o,f))continue;if(o.pos.distanceTo(f.pos)<hr){o.bot.seen={x:f.pos.x,y:f.pos.y,z:f.pos.z,t:time};if(!o.bot.vis)o.bot.target=f}}}
// mira de granada: testa ângulos e escolhe o que cai mais perto do alvo
function botNadeDir(f,tp,maxErr){
  const p0=new T.Vector3(f.pos.x,f.pos.y+f.eye-.2,f.pos.z),yaw=Math.atan2(tp.x-p0.x,tp.z-p0.z),dist=Math.hypot(tp.x-p0.x,tp.z-p0.z);let best=null,bp=NADE_POW0,bd=1e9;
  // escolhe força e ângulo: perto = pouca força (como um toque), longe = segurou até encher
  const pows=dist<9?[0,.25,.5]:dist<20?[.3,.55,.8]:[.6,.85,1];
  for(const pw of pows)for(let a=-.25;a<=1.05;a+=.13){const d=new T.Vector3(Math.sin(yaw)*Math.cos(a),Math.sin(a),Math.cos(yaw)*Math.cos(a)),p=p0.clone(),v=grenadeVel(d,pw,f.launcher);
    const n=Math.round((1.6+Math.max(0,pw-NADE_POW0)*1.3)*20);for(let k=0;k<n;k++)stepGrenade(p,v,1/20);const e=Math.hypot(p.x-tp.x,p.z-tp.z)+Math.abs(p.y-tp.y)*.5;if(e<bd){bd=e;best=d;bp=pw}}
  return bd<(maxErr||4.5)?{d:best,pow:bp,err:bd}:null;
}
function botThrow(f,k,tp,maxErr){if(!f.nades||!(f.nades[k]>0)||!G.gren)return false;const r=botNadeDir(f,tp,maxErr);if(!r)return false;const keep=f.thr;f.thr=k;f.yaw=Math.atan2(-(tp.x-f.pos.x),-(tp.z-f.pos.z));throwGrenade(f,r.d,r.pow);if(f.nades[keep]>0)f.thr=keep;f.bot.nadeCd=rnd(7,12);f.bot.lastNade={k,t:time,to:{x:tp.x,y:tp.y,z:tp.z},pow:r.pow};botLog(f,'granada '+k+' força '+r.pow.toFixed(2)+' alvo '+tp.x.toFixed(0)+','+tp.z.toFixed(0));return true}
// esconderijo: um ponto perto que o alvo não enxerga
function botCover(f,t){
  if(!NAV)return null;const eye=new T.Vector3(t.pos.x,t.pos.y+1.5,t.pos.z);let best=null,bd=1e9;
  for(let i=0;i<22;i++){const a=rnd(0,6.28),r=rnd(3,13),n=nearestNode({x:f.pos.x+Math.cos(a)*r,y:f.pos.y,z:f.pos.z+Math.sin(a)*r});if(!n)continue;
    if(los(_e2.set(n.x,n.y+1.3,n.z),eye))continue;const d=Math.hypot(n.x-f.pos.x,n.z-f.pos.z)-Math.hypot(n.x-t.pos.x,n.z-t.pos.z)*.3;if(d<bd){bd=d;best=n}}
  return best;
}
function botLeader(f){
  if(!teamMode()||f.team<0||f.zombie)return null;
  if(me.alive&&me.team===f.team&&me.joined)return me;
  return fighters.find(o=>o!==f&&o.alive&&o.team===f.team&&o.kind!=='remote')||null;
}
let botSeq=0;
function addBot(team){
  const i=botSeq++,f=makeFighter('bot','bot'+i+'-'+Math.floor(rnd(100,999)),'Bot '+BOTNAMES[i%BOTNAMES.length],pick(PLAY_CHARS));
  f.money=MONEY0;f.owned=new Set(['pistol']);f.zt=pick(ZT_IDS);f.main=shopMode()?'':pick(BOT_GUNS);f.sec=pick(['pistol','pistol','silenciosa','revolver','mini']);if(shopMode())f.sec='pistol';f.mel=pick(['sword','knife1','knife2','shovel']);f.thr='gren';
  f.bot=botBrain();
  setTeam(f,team);return f;
}
const _e1=new T.Vector3(),_e2=new T.Vector3(),_bd=new T.Vector3();
function pathStep(f,B,dt,turn){
  let vx=0,vz=0;const sp=6*spdMul(f);
    if(B.path&&B.pi<B.path.length){
      const n=B.path[B.pi],prev=B.path[B.pi-1];let dx=n.x-f.pos.x,dz=n.z-f.pos.z,d=Math.hypot(dx,dz);
      if(n.gate&&!n.gate.open&&Math.hypot(n.gate.x-f.pos.x,n.gate.z-f.pos.z)<2.2)useInter(n.gate);
      const drop=prev&&prev.drop===n.i&&f.pos.y>n.y+1;
      if(drop){const t=prev.trap;if(!t.open&&Math.hypot(t.x-f.pos.x,t.z-f.pos.z)<1.6)useInter(t);dx=t.x-f.pos.x;dz=t.z-f.pos.z;d=Math.max(.5,Math.hypot(dx,dz))}
      if(n.low||(prev&&prev.low)){if(f.stance===0){f.stance=1;f.autoCr=1}}else if(f.autoCr&&f.stance===1&&ceilAt(f.pos.x,f.pos.z,f.pos.y,.3)-f.pos.y>1.85){f.stance=0;f.autoCr=0}
      const up=n.gr&&n.y-f.pos.y>1.5;if(up&&d<1.1&&f.ground&&!f.mantle&&tryMantle(f)){B.pi++;return {vx:0,vz:0}}
      if(mapName==='ruptura'){if(prev&&prev.jl&&prev.jl.has(n.i))B.jlT=time;if(rupBotJump(f,prev,n,d)){const L=Math.hypot(n.x-f.pos.x,n.z-f.pos.z);f.mantle={t:0,dur:.25+L/6.5,x0:f.pos.x,y0:f.pos.y,z0:f.pos.z,x1:n.x,y1:n.y+.02,z1:n.z,arc:Math.max(.6,n.y-f.pos.y+.5)};f.vy=0;f.stance=0;B.pi++;return {vx:0,vz:0}}}
      if(!drop&&!up&&d<.45)B.pi++;else if((drop&&d<.5)||(up&&d<.45)){}else{vx=dx/d*sp;vz=dz/d*sp;if(turn){const wy=Math.atan2(-dx,-dz);let dy=wy-f.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));f.yaw+=clamp(dy,-7*dt,7*dt);f.pitch*=.9}}
    }
  
  return {vx,vz};
}
/* =================== IA tática dos bots (v2) ===================
   Ideias: cobertura, espiar, supressão, última posição vista, fichas de ataque (no máximo N atirando no mesmo alvo),
   flanco (um dá a volta), e no Plante a Bomba um plano por rodada (bombe, rota, quem joga flash/fumaça, quem usa raio-X). */
const BOTLOG=[],BSTAT={};
function botLog(f,m){BOTLOG.push([+time.toFixed(1),f?f.name:'',m,f?+f.pos.x.toFixed(1):0,f?+f.pos.z.toFixed(1):0,f?f.team:-1]);if(BOTLOG.length>500)BOTLOG.shift()}
function bstat(k){BSTAT[k]=(BSTAT[k]||0)+1}
const spottedFor=(o,team)=>!!(o.spots&&o.spots.length&&o.spots.some(q=>q.team===team&&time>=q.a&&time<=q.b));
// bala passou perto: o bot se abaixa e fica com a mira pior por um tempo (menos nos níveis altos)
function botSuppress(sh,a,ends){if(!sh||!a||!ends||!ends.length||!isAuthority())return;
  for(const o of fighters){if(!o.bot||!o.alive||o.dummy||!enemyOf(o,sh)||o.zombie)continue;const D=BD(o);const hx=o.pos.x,hy=o.pos.y+1.3,hz=o.pos.z;
    for(const e of ends){const abx=e.x-a.x,aby=e.y-a.y,abz=e.z-a.z,L2=abx*abx+aby*aby+abz*abz||1,t=clamp(((hx-a.x)*abx+(hy-a.y)*aby+(hz-a.z)*abz)/L2,0,1);
      const dx=a.x+abx*t-hx,dy=a.y+aby*t-hy,dz=a.z+abz*t-hz;if(dx*dx+dy*dy+dz*dz<1.8*1.8){const B=o.bot;if(!(B.suppT>time)){bstat('supressao');botLog(o,'supressão')}B.suppT=time+D.supp*rnd(.75,1.2);
        if(!B.vis&&sh.pos)B.seen={x:sh.pos.x+rnd(-2,2),y:sh.pos.y,z:sh.pos.z+rnd(-2,2),t:time};break}}}}
// fichas de ataque: só D.tok bots do mesmo time atiram no mesmo alvo ao mesmo tempo
function botToken(f,t,d){const D=BD(f),B=f.bot;if(!t||!teamMode()||f.team<0)return true;
  if(d<7||(f.lastHurt<1.2&&B.hurtBy===t)){B.tokT=t;B.tokAt=time;return true}
  let n=0;for(const o of fighters)if(o!==f&&o.bot&&o.alive&&o.team===f.team&&o.bot.tokT===t&&time-o.bot.tokAt<1)n++;
  if(n<D.tok||(B.tokT===t&&time-B.tokAt<1)){B.tokT=t;B.tokAt=time;return true}
  if(!B.tokWait||time-B.tokWait>4){B.tokWait=time;bstat('ficha_espera');botLog(f,'espera a vez (fichas)')}return false}
// flanco: escolhe um ponto do lado do alvo e vai por um caminho que evita a linha de tiro dos colegas
function botFlank(f,t){if(!NAV)return false;const B=f.bot,al=fighters.filter(o=>o!==f&&o.alive&&o.team===f.team&&o.kind!=='remote'&&o.pos.distanceTo(t.pos)<45);if(!al.length)return false;
  let cx=0,cz=0;for(const o of al){cx+=o.pos.x;cz+=o.pos.z}cx/=al.length;cz/=al.length;let dx=t.pos.x-cx,dz=t.pos.z-cz;const L=Math.hypot(dx,dz)||1;dx/=L;dz/=L;
  const side=((f.pos.x-cx)*-dz+(f.pos.z-cz)*dx)>=0?1:-1;
  for(const sd of [side,-side]){const R=rnd(8,13),gx=t.pos.x-dz*sd*R+dx*rnd(-2,5),gz=t.pos.z+dx*sd*R+dz*rnd(-2,5),g=nearestNode({x:gx,y:t.pos.y,z:gz});if(!g||Math.abs(g.y-t.pos.y)>3)continue;
    const ax=cx,az=cz,bx=t.pos.x,bz=t.pos.z,abx=bx-ax,abz=bz-az,l2=abx*abx+abz*abz||1;
    const cost=n=>{const k=clamp(((n.x-ax)*abx+(n.z-az)*abz)/l2,0,1),ex=ax+abx*k-n.x,ez=az+abz*k-n.z;return ex*ex+ez*ez<36?3:0};
    const path=astar(nearestNode(f.pos),g,cost);if(!path||path.length<3||path.length>140)continue;
    B.mode='flank';B.path=path;B.pi=1;B.modeT=time+14;B.flankTo=g;B.flankCd=time+18;bstat('flanco');botLog(f,'flanco pelo '+(sd>0?'lado direito':'lado esquerdo'));return true}
  B.flankCd=time+6;return false}
// cobertura: quer se esconder?
function botWantCover(f,B,t,D,d){if(D.cover<=0||!NAV||f.zombie||B.coverCd>time)return false;
  const hpLow=f.hp<45&&f.lastHurt<2.5,rel=f.reload>0&&D.cover>=.9&&d<30,sup=B.suppT>time&&D.cover>=.5,out=(B.nVis||0)>=2&&f.hp<75&&D.cover>=.9;
  if(!(hpLow||rel||sup||out))return false;if(Math.random()>D.cover){B.coverCd=time+2.5;return false}
  const c=botCover(f,t);B.coverCd=time+3;if(!c)return false;const path=astar(nearestNode(f.pos),c);if(!path)return false;
  B.mode='cover';B.cover=c;B.path=path;B.pi=1;B.modeT=time+9;B.hideT=0;B.peekFrom={x:f.pos.x,y:f.pos.y,z:f.pos.z};B.peeks=B.peeks||0;
  const why=hpLow?'pouca vida':rel?'recarregando':sup?'supressão':'em desvantagem';bstat('cobertura');botLog(f,'cobertura ('+why+')');return true}
// movimento dos modos táticos (cobertura, espiar, flanco). Devolve null se não está em nenhum.
function botTactMove(f,B,dt,D){if(!B.mode)return null;
  if(time>B.modeT){B.mode=null;return null}
  if(B.mode==='cover'){if(B.path&&B.pi<B.path.length){const m=pathStep(f,B,dt,!B.vis);return {vx:m.vx*1.1,vz:m.vz*1.1}}
    if(!B.hideT){B.hideT=time+rnd(.8,1.8)*(D.peek>=1?1:1.4);if(f.stance===0){f.stance=1;B.postCr=1}}
    if(time>B.hideT&&f.reload<=0){if(D.peek>0&&B.peeks<3&&Math.random()<D.peek&&B.peekFrom){const path=astar(nearestNode(f.pos),nearestNode(B.peekFrom));if(path){B.mode='peek';B.path=path;B.pi=1;B.modeT=time+5;B.peekEnd=0;B.peeks++;bstat('espiar');botLog(f,'espia da cobertura');return {vx:0,vz:0}}}
      B.mode=null;B.peeks=0;if(B.postCr&&f.stance===1){f.stance=0;B.postCr=0}return null}
    return {vx:0,vz:0}}
  if(B.mode==='peek'){if(B.vis){if(!B.peekEnd)B.peekEnd=time+rnd(.6,1.3);if(time>B.peekEnd&&B.cover){const path=astar(nearestNode(f.pos),B.cover);B.mode='cover';B.path=path||[];B.pi=1;B.hideT=0;B.modeT=time+8;return {vx:0,vz:0}}return {vx:0,vz:0}}
    if(B.path&&B.pi<B.path.length){const m=pathStep(f,B,dt,false);return {vx:m.vx*.8,vz:m.vz*.8}}B.mode=null;B.peeks=0;return null}
  if(B.mode==='flank'){if(B.path&&B.pi<B.path.length){const m=pathStep(f,B,dt,!B.vis);return {vx:m.vx,vz:m.vz}}B.mode=null;return null}
  B.mode=null;return null}
// mira: segue quem anda com um atraso (níveis baixos ficam para trás)
function botAimPoint(f,B,t,D){let x=t.pos.x,z=t.pos.z;if(B.tv&&D.lag>0){x-=B.tv.x*D.lag;z-=B.tv.z*D.lag}return {x,y:t.pos.y,z}}

/* ---- Plante a Bomba: plano do time de ataque e defesa coordenada ---- */
// Pontos táticos: calculados pelos caminhos do mapa (entradas de cada bombe: ponto de espera, entrada, ponto de segurar)
// e ajustes à mão por mapa em TACT (ignorar uma entrada, mudar onde vai o flash ou a fumaça).
const TACT={
  vespera:{},nacar:{},kepler:{},ruptura:{},lua:{},represa:{},metro:{},castelo:{}
};
let PLAN=null,DEFI={call:null,t:0,n:0};const PLANH=[];
function planRoutes(si){const E=siteEntrances(atkTeam())[si]||[],o=(TACT[mapName]||{})[SITES[si]&&SITES[si].n]||{};return E.filter((e,i)=>!(o.skip||[]).includes(i))}
function makePlan(){const D=BD(),atk=fighters.filter(f=>f.bot&&f.alive&&f.team===atkTeam());PLAN={n:ZR.n,atk:atkTeam(),phase:'go',t0:time,arr:0,execT:0,roles:new Map()};if(!SITES.length||!atk.length||D.team<1)return PLAN;
  // escolhe o bombe: evita o que deu errado na última rodada (níveis altos lembram)
  let si=Math.floor(Math.random()*SITES.length);const last=PLANH[PLANH.length-1];if(D.team>=2&&last&&!last.win&&SITES.length>1&&Math.random()<.75){const alt=SITES.map((q,i)=>i).filter(i=>SITES[i].n!==last.site);si=pick(alt)}
  const site=SITES[si];ZR.bsite=site.n;PLAN.site=site.n;PLAN.si=si;
  const R=planRoutes(si).slice().sort((a,b)=>a.len-b.len);if(!R.length){PLAN.phase='exec';return PLAN}
  const split=D.team>=2&&R.length>1&&atk.length>=4,lurk=D.team>=3&&atk.length>=4&&SITES.length>1;
  const others=SITES.map((q,i)=>i).filter(i=>i!==si);
  atk.sort((a,b)=>a.id<b.id?-1:1);let k=0;
  for(const f of atk){const r={ri:0,job:'entrada'};
    if(lurk&&k===atk.length-1&&BOMB.by!==f.id){const os=others[0],OE=siteEntrances(atkTeam())[os]||[];if(OE.length){r.job='espreita';r.lurk=OE[0]}}
    if(r.job!=='espreita'){r.ri=split&&k%3===2?1:0}
    PLAN.roles.set(f.id,r);k++}
  // granadas e itens por rota: um joga flash no ponto de segurar da defesa, outro fumaça na outra entrada
  for(let ri=0;ri<R.length;ri++){const mem=atk.filter(f=>{const r=PLAN.roles.get(f.id);return r.job==='entrada'&&r.ri===ri});const route=R[ri],ov=(TACT[mapName]||{})[site.n]||{};
    route.flashTo=ov.flash&&ov.flash[ri]?{x:ov.flash[ri][0],y:ov.flash[ri][1],z:ov.flash[ri][2]}:{x:(route.x*.6+route.ex*.4),y:route.y+1.2,z:(route.z*.6+route.ez*.4)};
    const oth=R.find((q,j)=>j!==ri);route.smokeTo=ov.smoke&&ov.smoke[ri]?{x:ov.smoke[ri][0],y:ov.smoke[ri][1],z:ov.smoke[ri][2]}:oth?{x:oth.ex,y:oth.ey,z:oth.ez}:null;
    if(D.team<2)continue;
    const fl=mem.find(f=>f.nades&&f.nades.flash>0&&BOMB.by!==f.id);if(fl)PLAN.roles.get(fl.id).job='flash';
    const sm=route.smokeTo&&mem.find(f=>f.nades&&f.nades.smoke>0&&BOMB.by!==f.id&&PLAN.roles.get(f.id).job==='entrada');if(sm)PLAN.roles.get(sm.id).job='fumaca';
    const rx=mem.find(f=>(f.inv||[]).some(id=>id==='raiox'||id==='flashparede'));if(rx)PLAN.roles.get(rx.id).item=(rx.inv||[]).find(id=>id==='raiox'||id==='flashparede')}
  PLAN.R=R;
  const txt=atk.map(f=>{const r=PLAN.roles.get(f.id);return f.name.replace('Bot ','')+':'+r.job+(r.item?'+'+r.item:'')+'/rota'+r.ri}).join(' ');
  bstat('plano');botLog(null,'PLANO bombe '+site.n+' · '+R.length+' entradas · '+txt);return PLAN}
function planTick(){if(!bombMode()||!isAuthority()||ZR.phase!=='play')return;const D=BD();
  if(!PLAN||PLAN.n!==ZR.n||PLAN.atk!==atkTeam()){if(PLAN&&PLAN.site&&PLAN.n!==ZR.n){PLANH.push({site:PLAN.site,win:TS[PLAN.atk]>(PLAN.ts0||0)});if(PLANH.length>6)PLANH.shift()}makePlan();PLAN.ts0=TS[atkTeam()];DEFI={call:null,t:0,n:0}}
  if(D.team<1||!PLAN.R)return;
  const mem=fighters.filter(f=>f.bot&&f.alive&&f.team===atkTeam()&&PLAN.roles.has(f.id)&&PLAN.roles.get(f.id).job!=='espreita');
  if(BOMB.st==='plant'&&PLAN.phase!=='post'){PLAN.phase='post';bstat('pos_plant');botLog(null,'bomba plantada: segurar posições');for(const f of mem)f.bot.objT=0;return}
  if(PLAN.phase==='go'&&prepT<=0){const arr=mem.filter(f=>{const r=PLAN.roles.get(f.id),R=PLAN.R[r.ri]||PLAN.R[0];return Math.hypot(f.pos.x-R.sx,f.pos.z-R.sz)<4.5});
    if(arr.length&&!PLAN.arr)PLAN.arr=time;
    const wait=D.team>=3?8:10;if(mem.length&&(arr.length>=mem.length||(PLAN.arr&&time-PLAN.arr>wait)||matchT<roundT()-45||(BOMB.st==='drop'))){PLAN.phase='exec';PLAN.execT=time;bstat('execucao');botLog(null,'EXECUÇÃO no bombe '+PLAN.site+' ('+arr.length+'/'+mem.length+' prontos)');for(const f of mem){f.bot.objT=0;f.bot.execDone=0}}}}
function planObj(f){const r=PLAN&&PLAN.roles.get(f.id);if(!r||!PLAN.R)return null;const R=PLAN.R[r.ri]||PLAN.R[0],site=SITES[PLAN.si],B=f.bot;
  if(PLAN.phase==='post'){const E=siteEntrances(1-atkTeam())[PLAN.si]||[],P=E.length?E[[...PLAN.roles.keys()].indexOf(f.id)%E.length]:null;if(P){B.post={x:P.x,y:P.y,z:P.z,lx:P.ex,lz:P.ez};B.crouchPost=Math.random()<.5;return B.post}return {x:BOMB.x+rnd(-5,5),y:BOMB.y,z:BOMB.z+rnd(-5,5)}}
  if(r.job==='espreita'&&r.lurk&&BOMB.st!=='plant'){B.post={x:r.lurk.sx,y:r.lurk.sy,z:r.lurk.sz,lx:r.lurk.ex,lz:r.lurk.ez};return B.post}
  if(PLAN.phase==='go'){const i=[...PLAN.roles.keys()].indexOf(f.id);B.post={x:R.sx+((i%3)-1)*1.2,y:R.sy,z:R.sz+(((i/3)|0)%2)*1.2,lx:R.ex,lz:R.ez};return B.post}
  // execução: primeiro as granadas, depois todos entram juntos
  B.post=null;if(BOMB.st==='carry'&&BOMB.by===f.id)return site;
  return {x:R.x+rnd(-2,2)*.5+(site.x-R.x)*rnd(.2,.8),y:R.y,z:R.z+(site.z-R.z)*rnd(.2,.8)}}
// a execução: quem tem função joga a granada/usa o item no ponto de espera, e só depois todos entram
function planExecTick(f,B){if(!PLAN||PLAN.phase!=='exec'||B.execDone)return false;const r=PLAN.roles.get(f.id);if(!r)return false;const R=PLAN.R[r.ri]||PLAN.R[0];
  const wait=time-PLAN.execT;
  if(r.item&&!B.itemDone){const k=(f.inv||[]).indexOf(r.item);B.itemDone=1;if(k>=0&&!f.use){useItem(f,k);if(f.use&&f.use.gun){const o=new T.Vector3(f.pos.x,f.pos.y+1.5,f.pos.z),to=r.item==='raiox'?SITES[PLAN.si]:R,d=new T.Vector3(to.x-o.x,(to.y+1.2)-o.y,to.z-o.z).normalize();f.yaw=Math.atan2(-d.x,-d.z);itemShot(f,o,d);if(f.use&&f.use.id===r.item)endUse(f);bstat(r.item==='raiox'?'raiox_entrada':'flashparede_entrada');botLog(f,(r.item==='raiox'?'raio-X':'flash pela parede')+' antes de entrar')}}return true}
  if(r.job==='flash'&&f.nades&&f.nades.flash>0){if(botThrow(f,'flash',R.flashTo,6)){bstat('flash_entrada');botLog(f,'flash antes de entrar (bombe '+PLAN.site+')');B.execDone=1;PLAN.flashT=time}else if(wait>1.5)B.execDone=1;return true}
  if(r.job==='fumaca'&&f.nades&&f.nades.smoke>0&&R.smokeTo){if(botThrow(f,'smoke',R.smokeTo,7)){bstat('fumaca_entrada');botLog(f,'fumaça na outra entrada');B.execDone=1}else if(wait>1.5)B.execDone=1;return true}
  // quem entra espera o flash estourar (≈2,5 s) antes de correr
  if(PLAN.flashT&&time-PLAN.flashT<2.4&&wait<5)return true;
  if(!PLAN.flashT&&wait<1)return true;
  B.execDone=1;return false}
// defesa: chama o bombe quando vê o ataque chegando, roda e retoma junto
function defCall(f,t){const D=BD(f);if(D.team<2||!SITES.length||!t)return;const s=SITES.reduce((a,q)=>Math.hypot(q.x-t.pos.x,q.z-t.pos.z)<Math.hypot(a.x-t.pos.x,a.z-t.pos.z)?q:a,SITES[0]);
  if(Math.hypot(s.x-t.pos.x,s.z-t.pos.z)>26)return;const carrier=BOMB.st==='carry'&&BOMB.by===t.id;if(DEFI.call===s.n){DEFI.n++;return}
  if(carrier||DEFI.n>=2||!DEFI.call){if(DEFI.call!==s.n){DEFI.call=s.n;DEFI.t=time;DEFI.n=1;bstat('chamada');botLog(f,'viu ataque no '+s.n+(carrier?' com a bomba':'')+': chama o time');for(const o of fighters)if(o.bot&&o.team===f.team)o.bot.objT=0}}}
function defObj(f){const D=BD(f),B=f.bot;if(D.team<1)return null;
  if(BOMB.st==='plant'&&D.team>=2){const si=SITES.findIndex(q=>q.n===BOMB.site),E=siteEntrances(1-atkTeam())[si]||[];
    // retomada: espera um colega na entrada (ou o tempo apertar) e entra junto, com flash se tiver
    if(!E.length)return null;const ent=E.reduce((a,q)=>Math.hypot(q.ex-f.pos.x,q.ez-f.pos.z)<Math.hypot(a.ex-f.pos.x,a.ez-f.pos.z)?q:a,E[0]);B.rtk=ent;
    const team=fighters.filter(o=>o.alive&&o.team===f.team),near=team.filter(o=>Math.hypot(o.pos.x-ent.ex,o.pos.z-ent.ez)<6).length;
    const go=near>=2||team.length<=1||BOMB.t<DEFUSE_T+9||B.rtkGo;if(!go){B.post={x:ent.ex,y:ent.ey,z:ent.ez,lx:BOMB.x,lz:BOMB.z};if(!B.rtkLog){B.rtkLog=1;bstat('retomada_espera');botLog(f,'espera o time para retomar')}return B.post}
    if(!B.rtkGo){B.rtkGo=1;B.rtkFl=0;bstat('retomada');botLog(f,'retomada junto')}
    B.post=null;return {x:BOMB.x,y:BOMB.y,z:BOMB.z}}
  if(BOMB.st!=='plant'){B.rtkGo=0;B.rtkLog=0}
  if(DEFI.call&&D.team>=2&&BOMB.st!=='plant'){const si=SITES.findIndex(q=>q.n===DEFI.call),E=siteEntrances(atkTeam())[si]||[];const defs=fighters.filter(o=>o.bot&&o.alive&&o.team===f.team).sort((a,b)=>a.id<b.id?-1:1),i=defs.indexOf(f);
    // difícil: metade roda; impossível: todos menos um em cada outro bombe
    const keep=D.team>=3?Math.max(0,SITES.length-1):Math.ceil(defs.length/2);if(i>=keep&&E.length){const P=E[i%E.length];if(B.post!==P&&B.rotLog!==DEFI.t){B.rotLog=DEFI.t;bstat('rotacao');botLog(f,'roda para o '+DEFI.call)}B.post=P;B.crouchPost=i%2===1;return P}}
  return null}
function botTick(f,dt){
  const B=f.bot;if(LOBBY)return;
  if(f.dummy){f.protect=0;dumGearPos(f);if(f.downed){if(f.downT>0){f.downT-=dt;if(f.downT<=0){f.alive=true;f.hp=100}}if(f.alive){f.downed=false;f.stance=S.dumCr?1:0;f.hp=Math.max(f.hp,f.ally?50:100);dummyLabel(f)}else{f.model.g.visible=true;return}}
    if(S.dumShoot&&!f.ally&&me.alive){f.dumCd=(f.dumCd||rnd(.5,1.2))-dt;if(f.dumCd<=0){f.dumCd=1.1;const hp=new T.Vector3(f.pos.x,f.pos.y+(f.stance===1?1.0:1.45),f.pos.z),t=new T.Vector3(me.pos.x,me.pos.y+1.1,me.pos.z);if(!(me.invis>0)&&hp.distanceTo(t)<60&&seeLos(hp,t)){f.yaw=Math.atan2(-(t.x-hp.x),-(t.z-hp.z));const hit=Math.random()<.45,end=hit?t:t.clone().add(new T.Vector3(rnd(-1.2,1.2),rnd(-.6,.9),rnd(-1.2,1.2)));tracerTo(hp,end,0xffd27a);sfx.shot?0:0;noise(.05,.06,'highpass',2400);if(hit)damageFighter(me,8,f,false,t,'pistol')}}}f.alive=true;moveFighter(f,0,0,false,false,dt);if(f.ally){const h=Math.round(f.hp);if(f.hp>(f.prevHp||0)+.001)f.healAt=time;f.prevHp=f.hp;if(h!==f.dumHp)dummyLabel(f);if(f.hp>(S.allyHp||40)&&time-(f.healAt||0)>5){f.hp=S.allyHp||40;dummyLabel(f)}}if(f.dumLbl)f.dumLbl.position.set(f.pos.x,f.pos.y+(f.stance===1?1.9:2.5),f.pos.z);if(f.dumT>0){f.dumT-=dt;if(f.dumT<=0){f.dumTot=0;f.dumN=0;dummyLabel(f)}}return}
  if(prepT>0&&f.alive){moveFighter(f,0,0,false,false,dt);return}
  if(!f.alive){if(matchOver||noRespawn())return;B.respawn-=dt;if(B.respawn<=0){f.main=botGun(f);spawnFighter(f,pickSpawn(f));B.respawn=arenaMode()?rnd(BOT_RESPAWN[0],BOT_RESPAWN[1]):rnd(2.5,4)}return}
  B.think-=dt;
  if(B.think<=0){
    B.think=.25;
    _e1.set(f.pos.x,f.pos.y+1.5,f.pos.z);let best=null,bd=1e9,vis=false;
    const D=BD(f);let nv=0;
    for(const o of fighters){if(!enemyOf(f,o)||!o.alive||o.invis>0)continue;const d=o.pos.distanceTo(f.pos);_e2.set(o.pos.x,o.pos.y+1.4,o.pos.z);const v=d<60&&f.blind<=0&&seeLos(_e1,_e2);if(v)nv++;const sc=d-(v?40:0)-(o===B.target?6:0)+(o.protect>0?30:0)-(isKing(o)||carrierOf(o)?15:0);if(sc<bd){bd=sc;best=o;vis=v}
      // ouvido: passos de quem corre por perto (aproximado) · item que mostra através da parede (raio-X, sentinela, drone) vale para o time
      if(!v&&!f.zombie&&(!B.seen||time-B.seen.t>1.2)){if(d<16*D.hear&&(o.moveAmt||0)>.55&&o.stance===0&&o.ground!==false){B.seen={x:o.pos.x+rnd(-1.5,1.5),y:o.pos.y,z:o.pos.z+rnd(-1.5,1.5),t:time};if(!B.target)B.target=o;if(!B.hearT||time-B.hearT>5){B.hearT=time;bstat('ouviu_passos')}}
        else if(teamMode()&&spottedFor(o,f.team)){B.seen={x:o.pos.x,y:o.pos.y,z:o.pos.z,t:time};B.target=o;if(!B.spotT||time-B.spotT>4){B.spotT=time;bstat('viu_por_item');botLog(f,'sabe onde está '+o.name+' (item do time)')}}}}
    B.nVis=nv;
    if(vis&&(!B.vis||best!==B.target)){B.react=rnd(...D.react)*(B.mode==='peek'||B.preAim?.6:1);B.aimHead=Math.random()<(f.prim==='sniper'?Math.min(.7,D.head*2.3):D.head)}
    if(best&&best===B.target&&B.tp&&time>B.tpT){const k=1/(time-B.tpT);B.tv={x:(best.pos.x-B.tp.x)*k,z:(best.pos.z-B.tp.z)*k}}else if(best!==B.target)B.tv=null;
    if(best){B.tp={x:best.pos.x,z:best.pos.z};B.tpT=time}
    B.target=best;B.vis=vis;if(vis&&best){B.seen={x:best.pos.x,y:best.pos.y,z:best.pos.z,t:time};B.lostT=0;B.searchT=0;
      // avisa o time onde está o inimigo (difícil e impossível)
      if(D.team>=2&&teamMode()&&f.team>=0&&(!B.callT||time-B.callT>1.5)){B.callT=time;let n=0;for(const o of fighters)if(o!==f&&o.bot&&o.alive&&o.team===f.team&&!o.bot.vis&&(!o.bot.seen||time-o.bot.seen.t>1.5)&&o.pos.distanceTo(best.pos)<70){o.bot.seen={x:best.pos.x,y:best.pos.y,z:best.pos.z,t:time};if(!o.bot.target)o.bot.target=best;n++}if(n)bstat('aviso_time')}
      if(bombMode()&&f.team!==atkTeam())defCall(f,best)}
  }
  if(bombMode()&&f.team===atkTeam()&&!B.vis&&planExecTick(f,B)){moveFighter(f,0,0,false,false,dt);weaponTick(f,dt,false,_e1.set(f.pos.x,f.pos.y+f.eye-.1,f.pos.z).clone(),fighterAim(f,_bd).clone(),.5);return}
  botItemTick(f,dt,B);
  const carry=!!(CF.length&&carrierOf(f));if(carry!==!!B.wasCarry){B.wasCarry=carry;B.objT=0;B.path=null;B.replan=0}
  B.objT=(B.objT||0)-dt;if(B.objT<=0){B.objT=3;B.obj=botObj(f)}
  const t=B.target;let vx=0,vz=0,fire=false,jump=false;const sp=6,D=BD(f),supp=B.suppT>time&&!f.zombie;
  if(t&&t.alive&&B.vis){
    const ap=f.zombie?t.pos:botAimPoint(f,B,t,D),tx=ap.x-f.pos.x,tz=ap.z-f.pos.z,d=Math.hypot(tx,tz)||.01;
    const aimY=t.pos.y+(B.aimHead?1.55:1.0),eyeY=f.pos.y+1.5;
    const wantYaw=Math.atan2(-tx,-tz),wantPitch=Math.atan2(aimY-eyeY,d);
    let dy=wantYaw-f.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));const tr=BD(f).turn;f.yaw+=clamp(dy,-tr*dt,tr*dt);f.pitch+=clamp(wantPitch-f.pitch,-tr*.7*dt,tr*.7*dt);
    B.strafeT-=dt;if(B.strafeT<=0){B.strafe=Math.random()<.5?-1:1;B.strafeT=rnd(.8,2)}
    const WB=WEAP[f.prim],pref=f.zombie?0:WB.pellets>1?5:WB.scope?22:WB.proj?14:12;
    const fx=tx/d,fz=tz/d,rx=-fz,rz=fx;let fw=d>pref+3?1:d<pref-3?-.6:0;if(supp)fw=Math.min(fw,0);
    const sf=.8*D.strafe*(supp?.4:1);vx=(fx*fw+rx*B.strafe*sf)*sp*.8;vz=(fz*fw+rz*B.strafe*sf)*sp*.8;
    B.react-=dt;
    if(f.zombie){const zs=zt(f).spd;vx=fx*sp*1.3*zs;vz=fz*sp*1.3*zs;if(d<1.6){vx*=.2;vz*=.2}
      if(B.react<=0&&Math.abs(dy)<.5&&d<2.6&&t.protect<=0)fire=true;
      if(B.react<=0&&d>4&&d<12&&f.dashCd<=0&&Math.abs(dy)<.15&&Math.random()<dt*2)dash(f);
      if(B.react<=0&&d>7&&d<24&&f.rockCd<=0&&Math.abs(dy)<.2&&Math.random()<dt*.8){const a=fighterAim(f,new T.Vector3());a.y=Math.sin(clamp(Math.atan2(t.pos.y-f.pos.y,d)+d*.012,-.5,.9));throwRock(f,a)}
      if(t.pos.y>f.pos.y+1.2&&d<5)jump=true}
    else if(B.react<=0&&Math.abs(dy)<D.fireTol&&d<WEAP[f.prim].range*.7&&t.protect<=0)fire=true;
    // rajadas curtas nos níveis fáceis (atira um pouco, para um pouco)
    if(fire&&D.burst){B.bT=(B.bT||0)+dt;const cyc=D.burst[0]+D.burst[1];if(B.bT%cyc>D.burst[0])fire=false}
    // fichas: se já tem gente demais atirando nesse alvo, não atira; espera, se reposiciona ou dá a volta
    if(!f.zombie&&!B.mode&&!botToken(f,t,d)){fire=false;vx*=.35;vz*=.35;if(D.flank>0&&!(B.flankCd>time)&&Math.random()<D.flank*.5)botFlank(f,t)}
    else if(fire)B.tokAt=time;
    if(B.mode==='flank'&&d>14&&f.lastHurt>1)fire=false;
    if(!f.zombie&&f.cur==='prim'&&f.mag===0&&f.reload<=0){if(G.mode!=='bomba')f.res=Math.max(f.res,WEAP[f.prim].mag);startReload(f)}
    const push=!f.zombie&&B.obj&&(carry||(G.mode==='ctf'&&B.role===1)||(G.mode==='dom'&&Math.hypot(B.obj.x-f.pos.x,B.obj.z-f.pos.z)>3.5)||(bombMode()&&((BOMB.st==='carry'&&BOMB.by===f.id)||(f.team!==atkTeam()&&BOMB.st==='plant'))));
    // pouca vida: procura um lugar que o inimigo não vê (bots médio e difícil)
    const sm=BD(f).smart,critical=push&&(carry||(bombMode()&&BOMB.by===f.id));
    if(!f.zombie&&!critical&&!isKing(t)&&(!B.mode||B.mode==='flank'))botWantCover(f,B,t,D,d);
    if(B.mode){}
    else if(push&&(d>6||carry)&&NAV){B.replan-=dt;if(B.replan<=0||!B.path){B.replan=1.5;B.path=astar(nearestNode(f.pos),nearestNode(B.obj))||[];B.pi=1}const m=pathStep(f,B,dt,false);vx=m.vx;vz=m.vz}
    else{B.path=null;B.replan=0}
    // fumaça para plantar com mais segurança
    if(bombMode()&&bombAction(f)==='Plantar'&&B.nadeCd<=0&&sm&&d>8)botThrow(f,'smoke',{x:(f.pos.x+t.pos.x)/2,y:t.pos.y,z:(f.pos.z+t.pos.z)/2});
  }else{
    B.replan-=dt;const sm=BD(f).smart;
    // granada em quem se escondeu
    const sn=B.seen&&time-B.seen.t<4?B.seen:null;
    if(sm&&sn&&!f.zombie&&B.nadeCd<=0&&Math.random()<dt*BD(f).nade*2){const dd=Math.hypot(sn.x-f.pos.x,sn.z-f.pos.z);if(dd>7&&dd<34)botThrow(f,f.nades&&f.nades.gren>0?'gren':'sticky',sn)}
    if(B.replan<=0&&NAV){const ob=B.obj;B.replan=ob?2.5:1.5;let goal=null;
      // procura caixa de vida quando está machucado
      if(sm&&f.hp<55&&!f.zombie&&!(bombMode()&&BOMB.by===f.id)){let bk=null,bdk=30;for(const k of PICKS)if(k.active&&k.kind==='hp'){const dk=Math.hypot(k.x-f.pos.x,k.z-f.pos.z);if(dk<bdk){bdk=dk;bk=k}}if(bk)goal=nearestNode(bk)}
      if(!goal&&ob)goal=nearestNode(ob);
      if(!goal&&f.zombie&&t)goal=nearestNode(t.pos);
      if(!goal&&B.seen&&time-B.seen.t<D.mem){const ds=Math.hypot(B.seen.x-f.pos.x,B.seen.z-f.pos.z);
        if(ds<2.5){if(!B.searchT){B.searchT=time+rnd(3,5.5);bstat('procura');botLog(f,'chegou onde viu por último: procura em volta')}
          if(time>B.searchT)B.seen=null;else goal=nearestNode({x:B.seen.x+rnd(-7,7),y:B.seen.y,z:B.seen.z+rnd(-7,7)})}
        else{goal=nearestNode(B.seen);if(!B.lostT){B.lostT=time;bstat('ultima_posicao')}}}
      // sem pista: vai para a região do inimigo mais perto, mas só por alto (±14 m), sem saber onde ele está
      if(!goal&&!sm&&t&&t.alive){if(!B.huntP||time>B.huntT){B.huntT=time+rnd(6,10);B.huntP={x:t.pos.x+rnd(-14,14),y:t.pos.y,z:t.pos.z+rnd(-14,14)}}goal=nearestNode(B.huntP)}
      if(!goal&&sm&&B.follow){const L=botLeader(f);if(L&&L.pos.distanceTo(f.pos)>6)goal=nearestNode({x:L.pos.x+rnd(-4,4),y:L.pos.y,z:L.pos.z+rnd(-4,4)})}
      if(!goal)goal=pick(NAV.mainNodes);
      B.path=astar(nearestNode(f.pos),goal)||[];B.pi=1}
    const lk=B.seen&&!f.zombie&&D.smart>=1&&time-B.seen.t<D.mem&&!B.mode?B.seen:null,lkd=lk?Math.hypot(lk.x-f.pos.x,lk.z-f.pos.z):0;B.preAim=!!(lk&&lkd>2.5&&lkd<35);
    const m=pathStep(f,B,dt,!B.preAim);vx=m.vx;vz=m.vz;
    if(B.preAim){const wy=Math.atan2(-(lk.x-f.pos.x),-(lk.z-f.pos.z)),wp=Math.atan2(lk.y+1.3-(f.pos.y+1.5),lkd);let dy=wy-f.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));const tr=D.turn*.7;f.yaw+=clamp(dy,-tr*dt,tr*dt);f.pitch+=clamp(wp-f.pitch,-tr*.5*dt,tr*.5*dt);vx*=.8;vz*=.8}
    // defensor no posto: para, olha para a entrada e (às vezes) fica agachado
    if(bombMode()&&B.post&&B.obj===B.post&&(f.team===atkTeam()||BOMB.st!=='plant'||B.post.lx===BOMB.x)){const d_=Math.hypot(B.post.x-f.pos.x,B.post.z-f.pos.z);
      if(d_<1.3&&Math.abs(B.post.y-f.pos.y)<2){vx=vz=0;B.path=null;B.replan=.6;B.objT=Math.max(B.objT,2);const wy=Math.atan2(-(B.post.lx-f.pos.x),-(B.post.lz-f.pos.z));let dy=wy-f.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));f.yaw+=clamp(dy,-4*dt,4*dt);f.pitch*=.9;if(f.stance===0&&B.crouchPost){f.stance=1;B.postCr=1}}
      else if(B.postCr&&f.stance===1&&!f.autoCr){f.stance=0;B.postCr=0}}
    // retomada: flash no bombe quando chega perto
    if(bombMode()&&B.rtkGo&&!B.rtkFl&&BOMB.st==='plant'&&f.team!==atkTeam()&&f.nades&&f.nades.flash>0&&Math.hypot(BOMB.x-f.pos.x,BOMB.z-f.pos.z)<20){B.rtkFl=1;if(botThrow(f,'flash',{x:BOMB.x,y:BOMB.y+1,z:BOMB.z},7)){bstat('flash_retomada');botLog(f,'flash na retomada')}}
    // recarrega quando está seguro
    if(!f.zombie&&f.cur==='prim'&&f.reload<=0&&f.mag<WEAP[f.prim].mag*.4&&(f.res>0||G.mode!=='bomba')){if(G.mode!=='bomba')f.res=Math.max(f.res,WEAP[f.prim].mag);startReload(f)}
  }
  if(B.mode&&!f.zombie){const m=botTactMove(f,B,dt,D);if(m){vx=m.vx;vz=m.vz}}
  if(supp&&!f.zombie&&f.stance===0&&!B.hold){f.stance=1;B.postCr=1;B.suppCr=1}else if(B.suppCr&&!supp&&!B.mode){B.suppCr=0;if(f.stance===1&&!f.autoCr){f.stance=0;B.postCr=0}}
  B.hold=false;
  if(bombMode()&&f.alive){const ba=bombAction(f),far=!B.vis||!t||t.pos.distanceTo(f.pos)>14;
    if(ba==='Plantar'&&(far||BOMB.pp>.5))B.hold=true;
    if(ba==='Desarmar'&&(far||BOMB.t<DEFUSE_T+1||BOMB.dp>.4))B.hold=true;
    if(B.hold){vx=0;vz=0;fire=false;jump=false;f.stance=0}}
  if(B.jl){if(!B.hold)jump=true;B.jl=false}
  // Ruptura: bot não anda (nem desvia em combate) para o vazio, a não ser num salto do caminho
  if(mapName==='ruptura'&&f.ground&&(vx||vz)&&time-(B.jlT||-9)>.15){const sp_=Math.hypot(vx,vz);for(const k of [.5,.9]){const ax=f.pos.x+vx/sp_*k,az=f.pos.z+vz/sp_*k;if(groundAt(ax,az,f.pos.y+.3,.15)<-4){vx=0;vz=0;jump=false;break}}}
  B.stuckT+=dt;if(B.stuckT>.6&&!B.hold){if((vx||vz)&&f.pos.distanceTo(B.last)<.25){jump=true;B.replan=0}B.last.copy(f.pos);B.stuckT=0}
  if(f.stance){vx*=STANCE_SPD[f.stance];vz*=STANCE_SPD[f.stance]}
  if(f.shield){vx*=.82;vz*=.82}
  vx*=D.spd;vz*=D.spd;
  if(f.zombie&&!B.vis){vx*=1.2*zt(f).spd;vz*=1.2*zt(f).spd}
  moveFighter(f,vx,vz,jump,false,dt);
  _e1.set(f.pos.x,f.pos.y+f.eye-.1,f.pos.z);
  if(fire&&f.cur==='prim'&&WEAP[f.prim].scope)f.zoom=true;
  if(B.vis&&t&&t.alive&&!f.zombie){if(B.stanceT===undefined||B.stanceT<=0){B.stanceT=rnd(2,4);f.stance=f.shield?(Math.random()<.75?1:0):WEAP[f.prim].scope&&Math.random()<.5?2:Math.random()<.35?1:0}B.stanceT-=dt}else{if(!B.postCr&&!f.autoCr)f.stance=0;B.stanceT=0}
  weaponTick(f,dt,fire,_e1.clone(),fighterAim(f,_bd).clone(),.5);
  if(!f.zombie&&f.fireCd>=WEAP[f.prim].rate-dt*1.01&&!B.slow){f.fireCd*=D.slow;B.slow=true;B.sprayN=Math.min(12,(B.sprayN||0)+1);B.lastFire=time}else if(f.fireCd<=0)B.slow=false;
  if(B.sprayN&&time-(B.lastFire||0)>.45)B.sprayN=0;
  if(!B.err0||B.errL!==(B.dl||G.diff)){B.err0=rnd(...D.err);B.errL=B.dl||G.diff}B.err=B.err0*(1+(B.sprayN||0)*D.spray*3)*(supp?1.8:1);
  if(B.nadeCd>0)B.nadeCd-=dt;
}

/* =================== atualização =================== */
function updateLocal(dt){
  if(!me.alive)return;
  if(DRN.on){let mx=stick.x,my=-stick.y;if(keys.has(KEYB('up'))||keys.has('ArrowUp'))my+=1;if(keys.has(KEYB('down'))||keys.has('ArrowDown'))my-=1;if(keys.has(KEYB('right'))||keys.has('ArrowRight'))mx+=1;if(keys.has(KEYB('left'))||keys.has('ArrowLeft'))mx-=1;mx+=GP.mx;my+=GP.my;
    DRN.up=DRN.up||keys.has(KEYB('jump'))&&false;droneTick(dt,clamp(mx,-1,1),clamp(my,-1,1));moveFighter(me,0,0,false,false,dt);return}
  if(TAB||(me.use&&(me.use.chanTo||me.use.chan||me.use.id==='reviver'))){moveFighter(me,0,0,false,false,dt);return}
  if((prepT>0&&!(bombMode()&&BARS.length&&me.alive))||LOBBY){moveFighter(me,0,0,false,false,dt);weaponTick(me,dt,false,camPos.clone(),camDir.clone(),1.5);return}
  let mx=stick.x,my=-stick.y;
  if(keys.has(KEYB('up'))||keys.has('ArrowUp'))my+=1;if(keys.has(KEYB('down'))||keys.has('ArrowDown'))my-=1;
  if(keys.has(KEYB('right'))||keys.has('ArrowRight'))mx+=1;if(keys.has(KEYB('left'))||keys.has('ArrowLeft'))mx-=1;
  mx+=GP.mx;my+=GP.my;
  if(press.act&&bombAction(me)){mx=0;my=0}
  const ml=Math.hypot(mx,my);if(ml>1){mx/=ml;my/=ml}
  if(ml>.15&&me.protect>0)me.protect=0;
  const sy=Math.sin(me.yaw),cy=Math.cos(me.yaw),sp=(me.zombie?8.2*zt(me).spd:me.cur==='sword'?8:7)*(me.zoom?(WEAP[me.prim].scope?.45:.65):1)*STANCE_SPD[me.stance]*(me.shield?.82:1)*((me.fx&&me.fx.spd)||1)*spdMul(me);
  if(me.veh){const v=me.veh;if(me.seat==='d'){vehMove(v,dt,my,mx);const sp_=seatPos(v,'d');me.pos.set(sp_.x,sp_.y,sp_.z);me.moveAmt=0;weaponTick(me,dt,false,camPos.clone(),camDir.clone(),1.5);return}
    const sp_=seatPos(v,'p');me.pos.set(sp_.x,sp_.y,sp_.z);me.moveAmt=Math.min(1,Math.abs(v.spd)/12);{const r=shotRay();weaponTick(me,dt,press.fire,r.o,r.d,.25)}return}
  let mvx=(-sy*my+cy*mx)*sp,mvz=(-cy*my-sy*mx)*sp;
  if(me.slide){me.slide.t-=dt;const k=clamp(me.slide.t/.75,0,1),v=4+10*k;mvx=me.slide.dx*v;mvz=me.slide.dz*v;if(Math.random()<dt*20)burst(_c.set(me.pos.x,me.pos.y+.1,me.pos.z).clone(),0xcfc3a0,1,1.2);if(me.slide.t<=0||!me.ground)me.slide=null}
  moveFighter(me,mvx,mvz,false,press.fly||keys.has('KeyF'),dt);
  let fire=press.fire;const Wq=WEAP[me.prim];
  if(me.cur==='prim'&&Wq.scope&&!me.zombie&&!bombStyle()){
    if(press.fire){fire=false;if(!me.qs){me.qs=true;me.qsPrev=me.zoom?(me.zLv||1):0;if(!me.zoom&&me.reload<=0){me.zoom=true;me.zLv=1;sfx.zoom()}}}
    else if(me.qs){me.qs=false;me.qsShot=.6;me.qsMag=me.mag}
    if(me.qsShot>0){me.qsShot-=dt;fire=me.mag>0&&me.reload<=0;
      if(me.mag!==me.qsMag||me.qsShot<=0||!fire){me.qsShot=0;fire=me.mag!==me.qsMag?false:fire;if(me.qsPrev===0)me.qsOff=.28}}
    if(me.qsOff>0){me.qsOff-=dt;if(me.qsOff<=0&&!me.qs){me.zoom=false;me.zLv=0}}
  }else{me.qs=false;me.qsShot=0}
  recoilTick(dt);
  if(me.invis>0&&(press.fire||ml>.05))me.invis=0;
  if(me.use&&me.use.place){if(press.fire&&!me._pf)placeConfirm(me);me._pf=press.fire;fire=false}else
  if(me.use&&me.use.gun){if(press.fire&&!me._pf){const r=shotRay();itemShot(me,r.o.clone(),r.d.clone())}me._pf=press.fire;fire=false}else me._pf=false;
  {const r=shotRay();weaponTick(me,dt,fire,r.o,r.d,.25)}
}
// mira assistida leve: puxa um pouco a mira para o inimigo que já está quase na mira
// para onde a mira aponta (pela câmera) e de onde o tiro sai (dos olhos do boneco)
const _ao=new T.Vector3(),_ad=new T.Vector3();
function shotRay(){
  const eye=_ao.set(me.pos.x,me.pos.y+me.eye,me.pos.z);
  if(camPos.distanceTo(eye)<.3)eye.y=camPos.y;   // primeira pessoa: o tiro sai da altura da câmera (5 cm acima do olho); antes, agachado atrás de caixa, você via por cima e a bala batia na caixa
  const skip=Math.max(.3,camPos.distanceTo(eye)*.95);const h=cast(camPos,camDir,skip,me);
  _ad.copy(h.p).sub(eye);if(_ad.lengthSq()<.04||_ad.dot(camDir)<0)_ad.copy(camDir);_ad.normalize();
  return {o:eye.clone(),d:_ad.clone()};
}
function aimAssist(dt){
  let best=null,ba=.085;
  for(const o of fighters){if(!enemyOf(me,o)||!o.alive||o.protect>0)continue;
    _e2.set(o.pos.x,o.pos.y+(o.stance===2?.4:o.stance===1?.9:1.15),o.pos.z);const v=_e2.clone().sub(camPos),d=v.length();if(d>70||d<1)continue;v.divideScalar(d);
    const a=Math.acos(clamp(v.dot(camDir),-1,1));if(a<ba&&seeLos(camPos,_e2)){ba=a;best=_e2.clone()}}
  for(const e of enemies){if(e.dead)continue;hitCenter(e,_e2);const v=_e2.clone().sub(camPos),d=v.length();if(d>60)continue;v.divideScalar(d);const a=Math.acos(clamp(v.dot(camDir),-1,1));if(a<ba){ba=a;best=_e2.clone()}}
  if(!best)return;const dx=best.x-me.pos.x,dz=best.z-me.pos.z,wy=Math.atan2(-dx,-dz),eyeY=me.pos.y+me.eye,wp=Math.atan2(best.y-eyeY,Math.hypot(dx,dz));
  let dy=wy-me.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));const k=Math.min(1,dt*3.2);me.yaw+=dy*k;me.pitch+=(wp-me.pitch)*k*.6;
}
function coopTarget(e){let b=null,bd=1e9;for(const f of fighters){if(!f.alive||f.kind==='bot')continue;const d=Math.hypot(f.pos.x-e.pos.x,f.pos.z-e.pos.z);if(d<bd){bd=d;b=f}}return b}
function updateTraining(dt){
  const coop=G.mode==='coop'&&mode!=='training',auth=!coop||isAuthority();
  if(coop&&(LOBBY||prepT>0||matchOver))return;
  for(let i=enemies.length-1;i>=0;i--){
    const e=enemies[i];
    if(!auth&&!e.dead){const px=e.pos.x,pz=e.pos.z;e.pos.lerp(e.np,Math.min(1,dt*10));let dy=(e.nry||0)-e.g.rotation.y;dy=Math.atan2(Math.sin(dy),Math.cos(dy));e.g.rotation.y+=dy*Math.min(1,dt*10);
      const mv=Math.hypot(e.pos.x-px,e.pos.z-pz)/Math.max(dt,1e-3);e.phase+=dt*mv*2.6;const sw=Math.sin(e.phase)*.6;
      if(e.legs.length===4){e.legs[0].rotation.x=e.legs[3].rotation.x=sw;e.legs[1].rotation.x=e.legs[2].rotation.x=-sw}else{e.legs[0].rotation.x=sw;e.legs[1].rotation.x=-sw;e.arms[0].rotation.x=1.35+sw*.25;e.arms[1].rotation.x=1.35-sw*.25}
      if(e.flash>0){e.flash-=dt;for(const m of e.mats)m.emissive.setHex(e.flash>0?0xffffff:0)}
      e.bar.visible=e.hp<e.max;if(e.bar.visible){const h=e.D.hitY+e.D.hitR+.35;e.bar.position.set(e.pos.x,h,e.pos.z);e.bar.quaternion.copy(camera.quaternion);const f=Math.max(0,e.hp/e.max);e.fg.scale.x=f;e.fg.position.x=-(1-f)/2}
      e.shadow.position.set(e.pos.x,.02,e.pos.z);continue}
    const tg=coop?(coopTarget(e)||{pos:e.pos,alive:false}):me;
    if(e.dead){e.dead-=dt;e.g.scale.setScalar((e.type==='brute'?1.8:1)*Math.max(.01,e.dead/.35));e.g.rotation.x=-(1-e.dead/.35)*1.2;if(e.dead<=0)removeEnemy(e);continue}
    const dx=tg.pos.x-e.pos.x,dz=tg.pos.z-e.pos.z,d=Math.hypot(dx,dz)||.01;
    let vx=0,vz=0;
    if(d>e.D.reach&&tg.alive){vx=dx/d*e.D.speed;vz=dz/d*e.D.speed;
      const ax=e.pos.x+dx/d*(e.D.r+.6),az=e.pos.z+dz/d*(e.D.r+.6);
      if(blockedAt(ax,az,0,e.D.r*.8)){if(!e.side)e.side=Math.random()<.5?-1:1;e.detour=.9}
      if(e.detour>0){e.detour-=dt;const s=e.side,nx=-dz/d*s,nz=dx/d*s;vx=nx*e.D.speed;vz=nz*e.D.speed}else e.side=0}
    for(const o of enemies){if(o===e||o.dead)continue;const ox=e.pos.x-o.pos.x,oz=e.pos.z-o.pos.z,od=Math.hypot(ox,oz),rr=e.D.r+o.D.r;if(od<rr&&od>1e-3){vx+=ox/od*(rr-od)*6;vz+=oz/od*(rr-od)*6}}
    e.pos.x+=(vx+e.kx)*dt;e.pos.z+=(vz+e.kz)*dt;e.kx*=Math.pow(.02,dt);e.kz*=Math.pow(.02,dt);
    pushOut(e.pos,e.D.r,0);e.pos.x=clamp(e.pos.x,-31,31);e.pos.z=clamp(e.pos.z,-31,31);
    e.g.rotation.y=Math.atan2(-dx,-dz);
    e.phase+=dt*e.D.speed*2.6;const sw=Math.sin(e.phase)*.6;
    if(e.legs.length===4){e.legs[0].rotation.x=e.legs[3].rotation.x=sw;e.legs[1].rotation.x=e.legs[2].rotation.x=-sw}
    else{e.legs[0].rotation.x=sw;e.legs[1].rotation.x=-sw;e.arms[0].rotation.x=1.35+sw*.25;e.arms[1].rotation.x=1.35-sw*.25}
    e.atk-=dt;
    if(tg.alive&&d<e.D.reach+.35&&tg.pos.y<1.9&&e.atk<=0){e.atk=e.D.rate;if(tg===me)applyDamage(me,e.D.dmg,null,false);else damageFighter(tg,e.D.dmg,null,false,null,'enemy');if(e.arms.length)e.arms[0].rotation.x=e.arms[1].rotation.x=2}
    if(e.flash>0){e.flash-=dt;for(const m of e.mats)m.emissive.setHex(e.flash>0?0xffffff:0)}
    e.bar.visible=e.hp<e.max;
    if(e.bar.visible){const h=e.D.hitY+e.D.hitR+.35;e.bar.position.set(e.pos.x,h,e.pos.z);e.bar.quaternion.copy(camera.quaternion);const f=Math.max(0,e.hp/e.max);e.fg.scale.x=f;e.fg.position.x=-(1-f)/2;e.bar.scale.setScalar(e.type==='brute'?1.6:1)}
    e.shadow.position.set(e.pos.x,.02,e.pos.z);
  }
  if(!auth)return;
  if(coop){const hs=fighters.filter(f=>f.kind!=='bot'&&(f===me?me.joined:true));if(hs.length&&hs.every(f=>!f.alive)&&W.n>0){endMatch();return}}
  const nP=coop?Math.max(1,humans().length):1;
  if(W.pause>0){W.pause-=dt;if(W.pause<=0){W.n++;W.left=Math.round((5+W.n*3)*(1+.5*(nP-1)));W.timer=0;banner('Onda '+W.n,'',1.8);if(coop){if(mode==='mp')broadcast({t:'wv',n:W.n});if(!me.alive&&me.joined)respawnMe()}}}
  else{
    W.timer-=dt;const alive=enemies.filter(e=>!e.dead).length;
    if(W.left>0&&W.timer<=0&&alive<24){
      const type=(W.n%3===0&&W.left===1)?'brute':Math.random()<Math.min(.45,(W.n-1)*.13)?'beast':'zombie';
      spawnEnemy(type,pick(GATES));W.left--;W.timer=Math.max(.35,1.5-W.n*.1);
    }
    if(W.left===0&&alive===0){W.pause=5;banner('Onda '+W.n+' concluída','Próxima onda em 5 segundos',2.5)}
  }
}
function updateClones(f,dt){
  if(f.cloneT<=0)return;
  f.cloneT-=dt;ensureClones(f);ghostMat.opacity=.32*Math.min(1,f.cloneT);
  const sy=Math.sin(f.yaw),cy=Math.cos(f.yaw);
  for(let i=0;i<3;i++){
    const c=f.clones[i],[ox,oz]=CLONE_OFF[i];c.g.visible=f.alive;
    _e1.set(f.pos.x+cy*ox+sy*oz,f.pos.y,f.pos.z-sy*ox+cy*oz);c.g.position.lerp(_e1,Math.min(1,dt*6));
    c.legs[0].rotation.x=Math.sin(f.phase)*.6;c.legs[1].rotation.x=-Math.sin(f.phase)*.6;setHeroWeapon(c,'rifle','prim');
    if(f.kind==='remote'){c.g.rotation.y=f.yaw;c.arms[1].rotation.x=c.arms[0].rotation.x=Math.PI/2;continue}
    let best=null,bd=22;_e2.set(c.g.position.x,c.g.position.y+1.4,c.g.position.z);
    for(const e of enemies){if(e.dead)continue;const d=c.g.position.distanceTo(e.pos);if(d<bd){bd=d;best={pos:e.pos,e}}}
    for(const o of fighters){if(!enemyOf(f,o)||!o.alive)continue;const d=c.g.position.distanceTo(o.pos);if(d<bd&&los(_e2,new T.Vector3(o.pos.x,o.pos.y+1.2,o.pos.z))){bd=d;best={pos:o.pos,f:o}}}
    c.cd-=dt;
    if(best){
      const dx=best.pos.x-c.g.position.x,dz=best.pos.z-c.g.position.z;c.g.rotation.y=Math.atan2(-dx,-dz);
      c.arms[1].rotation.x=c.arms[0].rotation.x=Math.PI/2;c.arms[0].rotation.z=.45;
      if(c.cd<=0){c.cd=.32;c.g.updateMatrixWorld();c.tips.rifle.getWorldPosition(tipW);
        const hp=best.e?hitCenter(best.e,tmpC).clone():new T.Vector3(best.pos.x,best.pos.y+1,best.pos.z);
        tracer(tipW,hp,0x39e6ff);
        if(best.e)damageEnemy(best.e,9,hp,dx,dz,.3,f);else damageFighter(best.f,9,f,false,hp,'clone');
        if(mode==='mp')netSend({t:'shot',id:f.id,a:v3(tipW),b:[v3(hp)],w:'clone'});
      }
    }else c.g.rotation.y=f.yaw;
  }
  if(f.cloneT<=0)for(const c of f.clones){c.g.visible=false;burst(c.g.position.clone().setY(c.g.position.y+1),0x39e6ff,6,3)}
}
function update(dt){
  time+=dt;
  if(prepT>0){prepT-=dt;if(prepT<=0)endPrep()}
  barTick(dt);nacTick(dt);rupTick(dt);dropTick();areaTick();
  if(roundMode()||LOBBY||prepT>0){}
  else if(isAuthority()&&G.time&&!matchOver){matchT-=dt;if(matchT<=0){matchT=0;endMatch()}}
  else if(mode==='mp'&&!NET.host&&G.time)matchT=Math.max(0,matchT-dt);
  updateLocal(dt);
  if(mode==='mp'&&(time*2|0)!==(warmTick.k|0)){warmTick.k=time*2|0;warmTick()}
  itemsTick(dt);if(itemsOn()&&prepT<=0&&(TEAMPACK[0].length||TEAMPACK[1].length))packExpire();
  if(!me.alive)me.deadT+=dt;
  if(isAuthority()&&!LOBBY)planTick();
  for(const f of fighters)if(f.kind==='bot')botTick(f,dt);
  if(mode==='mp')netTick(dt);
  interTick(dt);projTick(dt);zTick(dt);objTick(dt);bombTick(dt);vehTick(dt);evTick(dt);
  if(mode==='training'||(G.mode==='coop'&&mode))updateTraining(dt);
  recTick();
  for(const f of fighters)updateClones(f,dt);
  for(let i=grenades.length-1;i>=0;i--){
    const g=grenades[i];
    if(g.stuck){if(g.stuck.f){const f=g.stuck.f;g.m.position.set(f.pos.x+g.stuck.x,f.pos.y+g.stuck.y,f.pos.z+g.stuck.z)}}
    else{const hit=stepGrenade(g.m.position,g.v,dt);g.m.rotation.x+=dt*Math.min(8,g.v.length()*1.6);
      if(g.k==='fire'&&hit&&g.fuse>.05)g.fuse=0;
      if(g.k==='sticky'){if(hit){g.stuck={};g.v.set(0,0,0)}
        else for(const f of fighters){if(!f.alive||f===g.owner)continue;for(const hp of hitParts(f)){if(_c.set(hp[0],hp[1],hp[2]).distanceTo(g.m.position)<hp[3]+.2){g.stuck={f,x:g.m.position.x-f.pos.x,y:g.m.position.y-f.pos.y,z:g.m.position.z-f.pos.z};if(f===me)sub('Uma adesiva grudou em você!',1.2);break}}if(g.stuck)break}}}
    g.fuse-=dt;
    if(g.fuse<=0){const p=g.m.position.clone();
      if(g.k==='fire'){explode(p,g.owner,{dmg:35,r:3.5});addFire(p,g.owner)}
      else if(g.k==='smoke')addSmoke(p);
      else if(g.k==='flash')flashBang(p,g.owner);
      else explode(p,g.owner);
      scene.remove(g.m);grenades.splice(i,1)}
  }
  smokeTick(dt);
  for(const k of PICKS){
    if(k.active){for(const f of fighters){if(!f.alive||f.kind==='remote')continue;if(Math.hypot(f.pos.x-k.x,f.pos.z-k.z)<1.6&&Math.abs(f.pos.y-k.y)<1.5){if(k.kind==='hp'){if(f.hp>=f.maxHp)continue;k.active=false;k.t=k.respawn;const h=Math.min(f.maxHp-f.hp,50);f.hp+=h;f.bleed=0;if(f===me){sfx.pick();sub('+'+Math.round(h)+' de vida',1.2)}break}k.active=false;k.t=k.respawn;f.res+=WEAP[f.prim].mag;if(f===me){sfx.pick();sub('+'+WEAP[f.prim].mag+' balas',1.2)}break}}}
    else{k.t-=dt;if(k.t<=0)k.active=true}
  }
}

/* =================== rede (multiplayer) =================== */
const NET={peer:null,host:false,code:'',conns:new Map(),hostConn:null,sendT:0,tmT:0,ok:false,roster:[],order:[],room:null,lost:null,lastHost:0,piT:0,rosT:0,oldId:''};
const PEER_PREFIX='arenamini-v1-';
function peerOpts(){
  const o={debug:0,config:{iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'}]}};
  const ph=QS.get('peer');if(ph){const [h,p]=ph.split(':');Object.assign(o,{host:h,port:+p||9000,path:'/',secure:false})}
  return o;
}
const genCode=()=>[...Array(4)].map(()=>'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.floor(Math.random()*24)]).join('');
function mpStatus(t){$('mpStatus').textContent=t;$('setupNote').textContent=t}
function netClose(){
  roomLeave();
  try{if(NET.peer)NET.peer.destroy()}catch(e){}
  NET.peer=null;NET.conns.clear();NET.hostConn=null;NET.ok=false;NET.lost=null;NET.roster=[];NET.order=[];NET.oldId='';me.ping=0;
  for(const f of fighters.slice())if(f.kind==='remote')removeFighter(f);
}
function netHost(cfg,tries){
  netClose();const code=genCode();mpStatus('Criando sala…');
  let peer;try{peer=new Peer(PEER_PREFIX+code,peerOpts())}catch(e){mpStatus('Não deu para iniciar a conexão neste navegador.');return}
  NET.peer=peer;NET.host=true;NET.code=code;NET.room=newRoom();if(cfg.mode==='x1')NET.room.max=2;else if(cfg.mode==='ffa6')NET.room.max=6;
  peer.on('open',id=>{if(NET.peer!==peer)return;NET.ok=true;me.id=id;if(cfg.mode==='bomba'){NET.warm=true;NET.asg=null;startMatch('mp',Object.assign({},cfg,{mode:'mmb'}));warmBegin()}else{NET.warm=false;startMatch('mp',cfg)}roomBeat()});
  hostListen(peer);
  peer.on('error',e=>{if(NET.peer!==peer)return;if(e.type==='unavailable-id'&&(tries||0)<3){netHost(cfg,(tries||0)+1);return}netFail(e)});
  peer.on('disconnected',()=>{try{if(NET.peer===peer&&!peer.destroyed)peer.reconnect()}catch(_){}});
}
const NOREL=new Set(['pi','rdy']);
function hostListen(peer){
  peer.on('connection',c=>{
    c.on('open',()=>{if(NET.room&&NET.conns.size>=NET.room.max-1){try{c.send({t:'full'})}catch(e){}setTimeout(()=>{try{c.close()}catch(e){}},500);return}NET.conns.set(c.peer,c);try{if(NET.oldId)c.send({t:'ren',from:NET.oldId,to:me.id});c.send({t:'cfg',warm:NET.warm?1:0,room:NET.room,cfg:G,ts:TS,mt:matchT,over:matchOver?1:0,lob:LOBBY?1:0,pp:+prepT.toFixed(1),rn:ZR.n});if(bombMode())bombNet()}catch(e){}NET.rosT=0});
    c.on('data',d=>{if(!NET.conns.has(c.peer))return;onNet(d,c.peer);if(d&&!NOREL.has(d.t))relay(d,c.peer)});
    c.on('close',()=>{if(!NET.conns.delete(c.peer))return;dropRemote(c.peer);broadcast({t:'leave',id:c.peer});balanceBots();NET.rosT=0});
    c.on('error',()=>{});
  });
}
// ---- convite por link ----
function inviteUrl(){const u=new URL(location.href);u.search='';u.hash='';const q=new URLSearchParams();q.set('sala',NET.code);const ph=QS.get('peer');if(ph)q.set('peer',ph);return u.origin+u.pathname+'?'+q.toString()}
async function shareInvite(){
  const url=inviteUrl(),text='Entra na minha sala no Mini War! Código '+NET.code;
  try{if(navigator.share){await navigator.share({title:'Mini War',text,url});return}}catch(e){if(e&&e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(text+' '+url);sub('Link copiado! Cole no WhatsApp para seus amigos.',2.5);$('lobNote').textContent='Link copiado! Cole no WhatsApp.'}catch(e){prompt('Copie o link da sala:',url)}
}
// ---- caiu a conexão: reconectar ou virar o anfitrião ----
function botBrain(){return {seen:null,cover:null,retreatT:0,nadeCd:rnd(3,8),follow:Math.random()<.65,path:null,pi:0,replan:0,target:null,think:0,vis:false,strafe:1,strafeT:0,react:0,err:0,err0:0,stuckT:0,last:new T.Vector3(),respawn:rnd(.5,2.5),aimHead:false,slow:false}}
function bindHost(c,peer){
  NET.hostConn=c;NET.lastHost=time;
  c.on('data',d=>onNet(d));
  c.on('close',()=>{if(NET.peer===peer&&NET.hostConn===c&&mode==='mp')netLost()});
}
function netLost(){
  if(mode!=='mp'||NET.host||NET.lost)return;
  NET.lost={t0:time,next:.3,tries:0,busy:false};NET.ok=false;
  banner('A conexão com a sala caiu','Tentando reconectar…',3);feed('Conexão caiu,','tentando voltar…',false,true);
}
function lostTick(dt){
  const L=NET.lost;if(!L)return;
  if(time-L.t0>35){NET.lost=null;toMenu();openMP();mpStatus('Não consegui voltar para a sala. Ela pode ter sido fechada.');return}
  L.next-=dt;if(L.next>0||L.busy)return;L.next=2;
  const idx=NET.roster.indexOf(me.id),myTurn=idx>=0&&(time-L.t0)>=idx*6;
  if(myTurn&&L.tries%2===0)tryClaim();else tryRejoin();L.tries++;
}
function tryRejoin(){
  const L=NET.lost;L.busy=true;const done=()=>{if(NET.lost===L)L.busy=false};
  const go=peer=>{let c;try{c=peer.connect(PEER_PREFIX+NET.code,{serialization:'json'})}catch(e){done();return}
    const to=setTimeout(()=>{try{c.close()}catch(_){}done()},4500);
    c.on('open',()=>{clearTimeout(to);if(NET.lost!==L){try{c.close()}catch(_){}return}NET.lost=null;NET.ok=true;bindHost(c,peer);banner('Reconectado!','',1.5)});
    c.on('error',()=>{clearTimeout(to);done()})};
  const peer=NET.peer;
  if(peer&&!peer.destroyed){if(peer.disconnected){try{peer.reconnect()}catch(_){}setTimeout(()=>go(peer),1200)}else go(peer);return}
  let np;try{np=new Peer(peerOpts())}catch(e){done();return}
  NET.peer=np;np.on('open',id=>{me.id=id;go(np)});np.on('error',()=>done());
}
function tryClaim(){
  const L=NET.lost;L.busy=true;let np;
  try{np=new Peer(PEER_PREFIX+NET.code,peerOpts())}catch(e){L.busy=false;return}
  np.on('error',()=>{try{np.destroy()}catch(_){}if(NET.lost===L)L.busy=false});
  np.on('open',()=>{if(NET.lost!==L){try{np.destroy()}catch(_){}return}const old=NET.peer;try{if(old&&old!==np)old.destroy()}catch(_){}becomeHost(np)});
}
function becomeHost(peer){
  const oldId=me.id;NET.order=NET.roster.filter(id=>id!==oldId);NET.lost=null;NET.peer=peer;NET.host=true;NET.hostConn=null;NET.conns.clear();NET.ok=true;NET.oldId=oldId;me.id=peer.id;me.ping=0;
  const prev=remoteOf(PEER_PREFIX+NET.code);if(prev){feed(prev.name,'saiu da sala',false,true);removeFighter(prev)}
  for(const f of fighters){if(f.kind!=='remote'||!f.net||!f.net.bot)continue;
    f.kind='bot';f.net=null;f.bot=botBrain();f.money=f.money||MONEY0;f.owned=f.owned||new Set(['pistol']);
    f.main=WEAP[f.prim]&&WEAP[f.prim].cat!=='pist'?f.prim:f.shield?'shield':'';f.sec=WEAP[f.prim]&&WEAP[f.prim].cat==='pist'?f.prim:'pistol';f.thr='gren';f.nades=f.nades||{};f.ammo={};f.slot='main';
    f.mag=WEAP[f.prim].mag;f.res=resOf(WEAP[f.prim]);if(!f.alive&&!noRespawn())f.bot.respawn=rnd(1,3)}
  if(G.mode==='coop'){W.left=0;if(W.pause<=0&&!enemies.some(e=>!e.dead))W.pause=3}
  hostListen(peer);NET.rosT=0;roomBeat();
  banner('Você agora é o anfitrião','O anfitrião saiu e a partida continua',3.5);
}
function netJoin(code){
  netClose();code=code.toUpperCase().replace(/[^A-Z]/g,'');if(code.length!==4){mpStatus('O código tem 4 letras.');return}
  mpStatus('Procurando a sala '+code+'…');
  let peer;try{peer=new Peer(peerOpts())}catch(e){mpStatus('Não deu para iniciar a conexão neste navegador.');return}
  NET.peer=peer;NET.host=false;NET.code=code;
  const to=setTimeout(()=>{if(NET.peer===peer&&!NET.ok){mpStatus('Não consegui conectar. Confira o código ou tente com os dois no mesmo Wi-Fi.');netClose()}},15000);
  peer.on('open',id=>{
    me.id=id;const c=peer.connect(PEER_PREFIX+code,{serialization:'json'});
    c.on('open',()=>{clearTimeout(to);NET.ok=true;mpStatus('Conectado! Carregando a sala…');bindHost(c,peer)});
  });
  peer.on('error',e=>{if(NET.peer!==peer||NET.lost)return;clearTimeout(to);if(e.type==='peer-unavailable'){mpStatus('Sala '+code+' não encontrada.');netClose()}else netFail(e)});
  peer.on('disconnected',()=>{try{if(NET.peer===peer&&!peer.destroyed)peer.reconnect()}catch(_){}});
}
function netFail(e){
  const msg=e&&(e.type==='network'||e.type==='server-error')?'Sem conexão com o servidor de salas. Verifique a internet.':'Erro de conexão ('+(e&&e.type||'desconhecido')+').';
  if(mode==='mp'){toMenu();openMP()}mpStatus(msg);netClose();
}
function broadcast(m){for(const c of NET.conns.values())if(c.open)try{c.send(m)}catch(e){}}
function relay(m,except){for(const [id,c] of NET.conns)if(id!==except&&c.open)try{c.send(m)}catch(e){}}
function netSend(m){if(!NET.peer)return;if(NET.host)broadcast(m);else if(NET.hostConn&&NET.hostConn.open)try{NET.hostConn.send(m)}catch(e){}}
const str=(v,n)=>String(v==null?'':v).slice(0,n||24);
const num=(v,a,b)=>{v=+v;return Number.isFinite(v)?clamp(v,a,b):0};
const arr3=a=>Array.isArray(a)&&a.length===3?new T.Vector3(num(a[0],-500,500),num(a[1],-500,500),num(a[2],-500,500)):null;
function remoteOf(id){return fighters.find(f=>f.kind==='remote'&&f.id===id)}
function fighterById(id){return fighters.find(f=>f.id===id)}
function dropRemote(id){const f=remoteOf(id);if(f){feed(f.name,'saiu da sala',false,true);removeFighter(f)}}
function cleanCfg(c){const o=copy(DEF_CFG);if(!c||typeof c!=='object')return o;o.mode=MODES.includes(c.mode)?c.mode:'tdm';o.side=c.side==1?1:0;o.map=MAPS.includes(c.map)?c.map:'praia';o.limit=num(c.limit,0,999)|0;o.time=num(c.time,0,3600)|0;o.size=num(c.size,1,6)|0||3;o.bots=num(c.bots,0,9)|0;o.fill=c.fill?1:0;o.inf=!!c.inf;o.gren=!!c.gren;o.fly=!!c.fly;o.diff=DIFFS.includes(c.diff)?c.diff:'medio';if(!mapsFor(o.mode).includes(o.map))o.map=mapsFor(o.mode)[0];if(o.map==='custom'){o.cm=cleanCustom(c.cm);if(!o.cm)o.map=mapsFor(o.mode)[0]==='custom'?'praia':mapsFor(o.mode)[0]}return o}
function stateOf(f){const sl_=f.slide&&f.slide.t>0;return {sl:sl_?1:0,sa:sl_?+slideAng(f).toFixed(2):0,t:'st',id:f.id,n:f.name,ch:f.char,tm:f.team,x:+f.pos.x.toFixed(2),y:+f.pos.y.toFixed(2),z:+f.pos.z.toFixed(2),yw:+f.yaw.toFixed(3),pt:+f.pitch.toFixed(3),
  w:f.prim,cu:f.cur,hp:Math.round(f.hp),al:f.alive?1:0,fl:f.flying?1:0,sw:f.swing>0?1:0,k:f.kills,dd:f.deaths,pr:f.protect>0?1:0,b:f.kind==='bot'?1:0,sn:f.stance,rl:f.reload>0?1:0,ml:f.mel,zt:f.zt||'',sh:f.shield?1:0,kt:f.kit?1:0,cw:f.wing||'',hh:f.hat||'',cs:f.swordC||'',tn:f.tint||'',gk:f.gskin||'',pg:f===me?Math.round(me.ping||0):0,iv:f.invis>0?1:0,si:f.shieldItem?1:0}}
function onNet(d,from){
  if(!d||typeof d!=='object'||typeof d.t!=='string')return;
  try{
  if(!NET.host&&from===undefined)NET.lastHost=time;
  if(d.t==='pi'){if(NET.host&&from){const c=NET.conns.get(from);if(c&&c.open)try{c.send({t:'po',ts:d.ts})}catch(_){}}return}
  if(d.t==='po'){const r=performance.now()-num(d.ts,0,1e12);if(r>=0&&r<10000)me.ping=me.ping?me.ping*.6+r*.4:r;return}
  if(d.t==='full'){if(!NET.host){netClose();if(mode)toMenu();openMP();mpStatus('A sala está cheia.')}return}
  if(d.t==='ros'){if(!NET.host&&Array.isArray(d.l))NET.roster=d.l.slice(0,16).map(x=>str(x,64));return}
  if(d.t==='ren'){if(!NET.host){const to=str(d.to,64),fr=str(d.from,64);const old=remoteOf(to);if(old){feed(old.name,'saiu da sala',false,true);removeFighter(old)}const f=remoteOf(fr);if(f){f.id=to;feed(f.name,'agora é o anfitrião',false,true)}}return}
  if(d.t==='cfg'){
    if(NET.host)return;
    const c=cleanCfg(d.cfg);
    NET.room=cleanRoom(d.room);NET.warm=!!d.warm;
    if(mode!=='mp'){lobbyJoin=!!d.lob;startMatch('mp',c);if(!d.lob&&d.pp)prepT=num(d.pp,0,PREP_T);if(d.rn)ZR.n=num(d.rn,1,99)|0}else{G=Object.assign(G,c)}
    if(Array.isArray(d.ts))TS=[num(d.ts[0],0,9999)|0,num(d.ts[1],0,9999)|0];matchT=num(d.mt,0,3600);
    return;
  }
  if(mode!=='mp')return;
  if(d.t==='st'){
    const id=str(d.id,64);if(!id||id===me.id)return;if(fighters.some(f=>f.id===id&&f.kind!=='remote'))return;
    let f=remoteOf(id);const ch=CHARS[d.ch]?d.ch:'ninja';
    if(!f){f=makeFighter('remote',id,str(d.n,14)||'Jogador',ch);f.net={t:new T.Vector3(),last:0,bot:!!d.b};f.pos.set(num(d.x,-200,200),num(d.y,-50,50),num(d.z,-200,200));if(!d.b)feed(f.name,'entrou na sala',false,true);
      if(NET.host&&!d.b){assignTeam(f);balanceBots()}}
    if(f.char!==ch){f.char=ch;rebuildModel(f)}
    const tm=num(d.tm,-1,1)|0;if((!NET.host||G.mode==='infec')&&tm!==f.team)setTeam(f,tm);else if(NET.host&&f.team<0)assignTeam(f);
    {const z=zombieTeam(f.team);const t=ZT[d.zt]?d.zt:'normal';if(z!==f.zombie||t!==f.zt){f.zt=t;f.zombie=z;f.model.g.scale.setScalar(z?ZT[t].sc:1)}f.maxHp=z?ZT[t].hp:100}
    {const nx=num(d.x,-200,200),ny=num(d.y,-50,50),nz=num(d.z,-200,200),dtn=time-(f.net.last||0);if(f.net.last&&dtn>.02&&dtn<.5){const vx=(nx-f.net.t.x)/dtn,vz=(nz-f.net.t.z)/dtn;f.net.v=f.net.v||new T.Vector3();if(Math.hypot(vx,vz)<14){f.net.v.x+=(vx-f.net.v.x)*.6;f.net.v.z+=(vz-f.net.v.z)*.6}else f.net.v.set(0,0,0)}}
    f.slide=d.sl?(f.slide||{t:1,dx:0,dz:0}):null;if(f.slide){f.slide.t=1;f.slide.a=num(d.sa,-4,4)}   // direção do deslize (de lado, para trás) em relação para onde olha
    f.net.t.set(num(d.x,-200,200),num(d.y,-50,50),num(d.z,-200,200));f.net.yaw=num(d.yw,-1e4,1e4);f.pitch=num(d.pt,-2,2);f.net.last=time;
    const prim=WEAP[d.w]?d.w:'rifle',cur=d.cu==='sword'?'sword':'prim';const mel=MELEE[d.ml]?d.ml:'sword',sn=num(d.sn,0,2)|0;f.stance=sn;const sh=!!d.sh&&cur==='prim';if(prim!==f.prim||cur!==f.cur||mel!==f.mel||sh!==f.shield){f.prim=prim;f.cur=cur;f.mel=mel;f.shield=sh;setHeroWeapon(f.model,prim,cur,mel,sh)}
    if(d.rl&&f.reload<=0)f.reload=WEAP[prim].reload;else if(!d.rl)f.reload=0;
    {const tn=/^#[0-9a-f]{6}$/i.test(d.tn)?d.tn:'',gk=GSKINS[d.gk]!=null?d.gk:'';if(tn!==(f.tint||'')||gk!==(f.gskin||'')){f.tint=tn;f.gskin=gk;applySkin(f)}}
    f.kit=!!d.kt;{const w=WINGS[d.cw]?d.cw:'',ht=HATS[d.hh]?d.hh:'',sw=SWORDS[d.cs]?d.cs:'ciano';if(w!==(f.wing||'')||ht!==(f.hat||'')||sw!==(f.swordC||'ciano')){f.wing=w;f.hat=ht;f.swordC=sw;applyCos(f)}}f.ping=num(d.pg,0,9999)|0;f.hp=num(d.hp,0,300);f.flying=!!d.fl;if(d.sw&&f.swing<=0)f.swing=swingDur(f);f.kills=num(d.k,0,9999)|0;f.deaths=num(d.dd,0,9999)|0;f.protect=d.pr?1:0;f.invis=d.iv?.6:0;if(!!d.si!==!!f.shieldItem){f.shieldItem=!!d.si;if(f.shieldItem){f.shield=true;ensureShield(f.model);f.model.shieldM.visible=true}}
    const al=!!d.al;if(al&&!f.alive){f.pos.copy(f.net.t)}f.alive=al;f.model.g.visible=al;f.shadow.visible=al;
  }else if(d.t==='team'){
    if(str(d.id,64)===me.id){const t=num(d.tm,0,1)|0;if(t!==me.team){setTeam(me,t);if(LOBBY){renderLobby(true);return}if(G.mode==='infec'){if(me.alive)setZombie(me,t===1);if(t===1&&d.z)banner('Você é o zumbi!','Infecte todos os humanos',3);return}if(me.alive)spawnFighter(me,pickSpawn(me));if(!me.alive&&$('load').classList.contains('show'))openLoad('start')}}
  }else if(d.t==='shot'){
    const a=arr3(d.a);if(!a||!Array.isArray(d.b))return;
    if(WEAP[d.w]&&WEAP[d.w].flame){flameFx(a,d.b.slice(0,6).map(arr3).filter(Boolean));sfx.flame(clamp(1-a.distanceTo(me.pos)/30,.05,.6));return}
    {const bs=d.b.slice(0,12).map(arr3).filter(Boolean);recShot(a,bs,0xffb36b);if(NET.host)botSuppress(remoteOf(str(d.id,64)),a,bs)}
    for(const b of d.b.slice(0,12)){const v=arr3(b);if(v)tracer(a,v,d.w==='clone'?0x39e6ff:(WEAP[d.w]&&WEAP[d.w].scope)?0xbff6ff:0xffb36b,(WEAP[d.w]&&WEAP[d.w].scope)?.18:0)}
    const w=WEAP[d.w]?d.w:null;if(w)gunSound(w,a,false);
  }else if(d.t==='hit'){
    const to=str(d.to,64),target=fighters.find(f=>f.id===to&&f.kind!=='remote');if(!target||!target.alive)return;
    const by=fighterById(str(d.by,64))||null;if(by&&!enemyOf(by,target))return;
    const inf=d.i&&typeof d.i==='object'?{pt:['head','body','arm','leg'].includes(d.i.pt)?d.i.pt:'body',ds:num(d.i.ds,0,999),wb:d.i.wb?1:0}:null;
    applyDamage(target,num(d.dmg,0,999),by,!!d.hd,str(d.w,10),inf);
  }else if(d.t==='kill'){
    const v=remoteOf(str(d.v,64));if(v){v.alive=false;v.model.g.visible=false;v.shadow.visible=false}
    onKill(str(d.v,64),str(d.vn,14),num(d.vt,-1,1)|0,str(d.by,64),str(d.bn,14),num(d.bt,-1,1)|0,!!d.hd);
  }else if(d.t==='tm'){
    if(NET.host)return;if(Array.isArray(d.s))TS=[num(d.s[0],0,9999)|0,num(d.s[1],0,9999)|0];matchT=num(d.mt,0,3600);if(d.pp!=null&&!LOBBY){const pp=num(d.pp,0,25);if(pp>0)prepT=pp;else if(prepT>0&&prepT<1.2)prepT=.01}
  }else if(d.t==='end'){if(!NET.host)endMatch(true)}
  else if(d.t==='restart'){if(!NET.host)restartMatch()}
  else if(d.t==='rnd'){if(!NET.host&&Array.isArray(d.s)){TS=[num(d.s[0],0,9)|0,num(d.s[1],0,9)|0];endRound(Math.round(num(d.w,-1,1)),true)}}
  else if(d.t==='king'){if(!NET.host&&Array.isArray(d.k)){ZR.kings=[str(d.k[0],64),str(d.k[1],64)];applyKings()}}
  else if(d.t==='zero'){if(!NET.host){ZR.zero=true;const z=fighterById(str(d.id,64));banner('O zumbi apareceu!',(z===me?'Você':z?z.name:'Alguém')+' foi infectado',3)}}
  else if(d.t==='oev'){if(!NET.host){const m=str(d.m,90);if(m.startsWith(me.name+' capturou'))missionEvent('flag');feed(m,'',false,true);sub(m,2.2);announce(m)}}
  else if(d.t==='obj'){if(!NET.host){if(Array.isArray(d.cf))d.cf.forEach((a,i)=>{const F=CF[i];if(F&&Array.isArray(a)){F.st=['base','drop','carry'].includes(a[0])?a[0]:'base';F.x=num(a[1],-300,300);F.y=num(a[2],-50,50);F.z=num(a[3],-300,300);F.by=str(a[4],64)}});if(Array.isArray(d.dp))d.dp.forEach((a,i)=>{const P=DP[i];if(P&&Array.isArray(a)){P.own=Math.round(num(a[0],-1,1));P.p=num(a[1],-1,1)}})}}
  else if(d.t==='rs'){if(!NET.host)newRound(true)}
  else if(d.t==='dpk'){removeDrop(d.id)}
  else if(d.t==='gren'){const p=arr3(d.p),v=arr3(d.v);if(p&&v)addGrenade(p,v,remoteOf(str(d.id,64))||{kind:'remote'},THROW[d.k]?d.k:'gren',d.pw==null?NADE_POW0:num(d.pw,0,1))}
  else if(d.t==='proj'){const p=arr3(d.p),v=arr3(d.v),k=d.k==='rock'?'rock':d.k==='acid'?'acid':WEAP[d.k]&&WEAP[d.k].proj?d.k:null;if(p&&v&&k)addProj(p,v,remoteOf(str(d.id,64))||{kind:'remote'},k)}
  else if(d.t==='clone'){const f=remoteOf(str(d.id,64));if(f){f.cloneT=10;ensureClones(f)}}
  else if(d.t==='leave'){dropRemote(str(d.id,64))}
  else if(d.t==='en'){if(!NET.host&&G.mode==='coop'&&Array.isArray(d.l)){W.n=num(d.w,0,999)|0;const seen=new Set();
    for(const a of d.l.slice(0,60)){if(!Array.isArray(a))continue;const id=num(a[0],0,1e9)|0,ty=TYPES[a[1]]?a[1]:'zombie';seen.add(id);let e=enemies.find(q=>q.id===id);
      if(!e){if(a[7])continue;spawnEnemy(ty,null,{x:num(a[2],-60,60),z:num(a[3],-60,60),id});e=enemies[enemies.length-1]}
      e.np.set(num(a[2],-60,60),0,num(a[3],-60,60));e.nry=num(a[4],-10,10);e.hp=num(a[5],0,1e5);e.max=num(a[6],1,1e5);if(a[7]&&!e.dead){e.dead=.35;e.bar.visible=false;sfx.die();burst(hitCenter(e,tmpC).clone(),e.D.blood,10,5)}}
    for(const e of enemies)if(!seen.has(e.id)&&!e.dead){e.dead=.35;e.bar.visible=false}}}
  else if(d.t==='eh'){if(NET.host&&G.mode==='coop'){const e=enemies.find(q=>q.id===(num(d.id,0,1e9)|0));if(e)damageEnemy(e,num(d.d,0,999),hitCenter(e,tmpC).clone(),num(d.x,-5,5),num(d.z,-5,5),num(d.k,0,20),remoteOf(str(from,64))||null)}}
  else if(d.t==='ek'){if(str(d.to,64)===me.id){me.kills+=num(d.s,0,50)|0;feed('Você',str(d.n,20),false)}}
  else if(d.t==='wv'){if(!NET.host&&G.mode==='coop'){W.n=num(d.n,0,999)|0;banner('Onda '+W.n,'',1.8);if(!me.alive&&me.joined)respawnMe()}}
  else if(d.t==='bomb'){if(!NET.host&&Array.isArray(d.b)){const a=d.b,prev=BOMB.st,pby=BOMB.by;BOMB.st=['none','carry','drop','plant','def','boom'].includes(a[0])?a[0]:'none';BOMB.by=str(a[1],64);
      BOMB.x=num(a[2],-300,300);BOMB.y=num(a[3],-50,50);BOMB.z=num(a[4],-300,300);BOMB.site=['A','B','C'].includes(a[5])?a[5]:'';BOMB.t=num(a[6],0,99);BOMB.pp=num(a[7],0,1);BOMB.dp=num(a[8],0,1);BOMB.dBy=str(a[9],64);
      {const na=num(d.atk,0,1)|0;if(na!==(ZR.atk||0)){ZR.atk=na;sideChar(me,me.team)}}ZR.bsite=['B','C'].includes(d.bs)?d.bs:'A';if(BOMB.st==='boom'&&prev!=='boom')bombBoom(false);if(BOMB.st==='carry'&&BOMB.by===me.id&&pby!==me.id)bombTell()}}
  else if(d.t==='bh'){if(NET.host){const f=remoteOf(str(from,64));if(f)f.bHold=!!d.on}}
  else if(d.t==='air'){const q=arr3(d.p);if(q)airStrike(q,remoteOf(str(d.id,64))||{kind:'remote'})}
  else if(d.t==='veh'){const v=VEH[num(d.i,0,99)|0];if(v&&v.drv!==me.id){v.nt={x:num(d.x,-300,300),y:num(d.y,-50,50),z:num(d.z,-300,300),yaw:num(d.yw,-1e4,1e4)};v.spd=num(d.sp,-20,20);v.last=time;
      const dr=str(d.d,64),pa=str(d.p,64);if(dr!==me.id)v.drv=dr;if(pa!==me.id)v.pas=pa;if(!dr){v.x=v.nt.x;v.y=v.nt.y;v.z=v.nt.z;v.yaw=v.nt.yaw}
      if(me.veh===v&&me.seat==='p'&&v.pas!==me.id&&pa){}}}
  else if(d.t==='ev'){if(!NET.host){if(d.on&&EVN[d.k])evStart(d.k);else if(!d.on)evEnd()}}
  else if(d.t==='met'){if(!NET.host&&Array.isArray(d.p))meteor({x:num(d.p[0],-300,300),y:num(d.p[1],-50,50),z:num(d.p[2],-300,300)},false)}
  else if(d.t==='bonus'){if(str(d.to,64)===me.id){me.money=(me.money||0)+(num(d.m,0,1000)|0)}}
  else if(d.t==='chat'){const f=fighterById(str(d.id,64));if(f&&f!==me)chatSay(num(d.m,0,CHATS.length-1)|0,f)}
  else if(d.t==='go'){if(!NET.host&&LOBBY)beginPlay()}
  else if(d.t==='itfx'){if(arenaMode()&&mode==='mp')itemNetFx(d)}
  else if(d.t==='rdy'){if(NET.host&&arenaMode()){NET.rdy.add(str(from||d.id,64));arenaRdyCheck()}}
  else if(d.t==='pend'){if(!NET.host&&arenaMode()&&prepT>0)prepT=.05}
  else if(d.t==='swm'){if(NET.host)return;const c=cleanCfg(d.cfg);NET.warm=false;lobbyJoin=true;startMatch('mp',c);const t=d.asg&&d.asg[me.id]!=null?num(d.asg[me.id],0,1)|0:0;setTeam(me,t);netSend({t:'side',tm:t});banner('Plante a Bomba!','Times sorteados: você está no time '+TEAMN[t],3)}
  else if(d.t==='side'){if(NET.host&&LOBBY&&sideMode()){const f=remoteOf(str(from,64));if(f){setTeam(f,num(d.tm,0,1)|0);broadcast({t:'team',id:f.id,tm:f.team})}}}
  else if(d.t==='use'){const it=INTER[num(d.i,0,999)|0];if(it)useInter(it,true)}
  else if(d.t==='rup'){rupNet(d);if(NET.host)broadcast({t:'rup',k:String(d.k||'')})}
  }catch(e){console.warn(e)}
}
function humans(){return fighters.filter(f=>f.kind!=='bot'&&!(f.net&&f.net.bot))}
function assignTeam(f){if(NET.asg&&NET.asg[f.id]!=null&&sideMode()){setTeam(f,NET.asg[f.id]);if(f.kind==='remote')broadcast({t:'team',id:f.id,tm:f.team});return}
  if(!teamMode()){f.team=-1;return}
  if(!sideMode()){setTeam(f,0);if(f.kind==='remote')broadcast({t:'team',id:f.id,tm:0});return}
  const h=humans().filter(x=>x!==f),c=[h.filter(x=>x.team===0).length,h.filter(x=>x.team===1).length];if(zmode()&&f.kind==='remote'&&!f.zombie){}
  setTeam(f,c[0]<=c[1]?0:1);if(f.kind==='remote')broadcast({t:'team',id:f.id,tm:f.team});
}
function balanceBots(){
  if(!isAuthority()||LOBBY)return;
  const bots=fighters.filter(f=>f.kind==='bot');
  if(G.mode==='infec'||G.mode==='coop'){
    const want=G.mode==='coop'?0:(G.fill||mode==='local'?Math.max(0,G.size*2-humans().length):0);let have=bots.slice();
    while(have.length>want){const b=have.pop();removeFighter(b);if(mode==='mp')broadcast({t:'leave',id:b.id})}
    while(have.length<want){const b=addBot(0);have.push(b);b.bot.respawn=rnd(.2,1.5)}
  }else if(teamMode()){
    for(const t of [0,1]){
      const want=G.fill||mode==='local'?Math.max(0,G.size-humans().filter(f=>f.team===t).length):0;
      let have=bots.filter(b=>b.team===t);
      while(have.length>want){const b=have.pop();removeFighter(b);if(mode==='mp')broadcast({t:'leave',id:b.id})}
      while(have.length<want){const b=addBot(t);have.push(b);b.bot.respawn=rnd(.2,1.5)}
    }
  }else{
    const want=arenaMode()?(mode==='local'?(G.mode==='x1'?1:clamp(G.bots,1,5)):G.fill?Math.max(0,(G.mode==='x1'?2:6)-humans().length):0):mode==='local'||G.fill?G.bots:0;let have=bots.slice();
    while(have.length>want){const b=have.pop();removeFighter(b);if(mode==='mp')broadcast({t:'leave',id:b.id})}
    while(have.length<want){const b=addBot(-1);have.push(b);b.bot.respawn=rnd(.2,1.5)}
  }
}
// fila para virar anfitrião: ordem de entrada na sala, mantida mesmo depois de trocar de anfitrião (quem reconecta não passa na frente)
function rosterList(){for(const id of NET.conns.keys())if(!NET.order.includes(id))NET.order.push(id);return NET.order.filter(id=>NET.conns.has(id))}
function netTick(dt){
  if(!NET.host){lostTick(dt);if(NET.ok&&!NET.lost&&NET.hostConn&&time-NET.lastHost>7)netLost();
    NET.piT-=dt;if(NET.piT<=0&&NET.ok){NET.piT=2;netSend({t:'pi',ts:Math.round(performance.now())})}}
  else{NET.rosT-=dt;if(NET.rosT<=0){NET.rosT=2;broadcast({t:'ros',l:rosterList()})}}
  NET.sendT-=dt;
  if(NET.sendT<=0){NET.sendT=1/15;
    netSend(stateOf(me));
    if(NET.host)for(const b of fighters)if(b.kind==='bot')broadcast(stateOf(b));
  }
  if(NET.host&&G.mode==='coop'){NET.enT=(NET.enT||0)-dt;if(NET.enT<=0){NET.enT=.1;broadcast({t:'en',w:W.n,l:enemies.map(e=>[e.id,e.type,+e.pos.x.toFixed(2),+e.pos.z.toFixed(2),+e.g.rotation.y.toFixed(2),Math.round(e.hp),Math.round(e.max),e.dead?1:0])})}}
  if(NET.host){NET.tmT-=dt;if(NET.tmT<=0){NET.tmT=1;broadcast({t:'tm',s:TS,mt:Math.round(matchT),pp:+prepT.toFixed(1)})}}
  for(const f of fighters.slice()){
    if(f.kind!=='remote')continue;
    if(time-f.net.last>12){removeFighter(f);continue}
    const before=f.pos.clone(),ahead=Math.min(.2,time-f.net.last),v_=f.net.v||_v2.set(0,0,0);f.pos.lerp(_v.set(f.net.t.x+v_.x*ahead,f.net.t.y,f.net.t.z+v_.z*ahead),Math.min(1,dt*10));
    let dy=f.net.yaw-f.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));f.yaw+=dy*Math.min(1,dt*12);
    {const vx=(f.pos.x-before.x)/Math.max(dt,1e-3),vz=(f.pos.z-before.z)/Math.max(dt,1e-3),k_=Math.min(1,dt*6),sy_=Math.sin(f.yaw),cy_=Math.cos(f.yaw);
     f.moveAmt=(f.moveAmt||0)+(Math.min(1,Math.hypot(vx,vz)/6)-(f.moveAmt||0))*k_;f.vf=(f.vf||0)+((-vx*sy_-vz*cy_)/6-(f.vf||0))*k_;f.vs=(f.vs||0)+((vx*cy_-vz*sy_)/6-(f.vs||0))*k_}
    f.phase+=dt*f.moveAmt*11;{const g_=!f.flying&&Math.abs(f.net.t.y-f.pos.y)<.3;if(g_&&!f.ground)f.landT=.22}
    f.ground=!f.flying&&Math.abs(f.net.t.y-f.pos.y)<.3;
    if(f.swing>0)f.swing-=dt;if(f.reload>0)f.reload-=dt;
  }
}

/* =================== salas públicas e privadas =================== */
// a lista fica no próprio site (functions/api/rooms.js); salas privadas nunca são enviadas para lá
const ROOMS_URL='/api/rooms',ROOM_V=1;
const roomKey=()=>[...crypto.getRandomValues(new Uint8Array(24))].map(b=>(b%36).toString(36)).join('');
const roomName=()=>str(S.roomName,24).trim()||'Sala de '+S.name;
const newRoom=()=>({pub:!!S.roomPub,name:roomName(),max:num(S.roomMax||8,2,12)|0,key:roomKey()});
function cleanRoom(r){return r&&typeof r==='object'&&/^[a-z0-9]{24}$/.test(r.key)?{pub:!!r.pub,name:str(r.name,24),max:num(r.max,2,12)|0,key:r.key}:null}
function roomSend(method,body){try{return fetch(ROOMS_URL,{method,headers:{'Content-Type':'application/json'},body:JSON.stringify(body),keepalive:true}).catch(()=>{})}catch(e){}}
// o anfitrião avisa que a sala continua viva; sem aviso por 30 s ela sai da lista
function roomBeat(){const r=NET.room;if(!r||!r.pub||!NET.host||!NET.ok||mode!=='mp')return;
  roomSend('POST',{code:NET.code,key:r.key,name:r.name,mode:G.mode,map:G.map,players:1+NET.conns.size,max:r.max,playing:LOBBY?0:1,v:ROOM_V})}
setInterval(roomBeat,10000);
// ao sair: se ficar gente na sala, o próximo anfitrião assume o registro; se não, apaga
function roomLeave(){const r=NET.room;NET.room=null;if(r&&r.pub&&NET.host&&!NET.conns.size)roomSend('DELETE',{code:NET.code,key:r.key})}
addEventListener('pagehide',()=>{const r=NET.room;if(r&&r.pub&&NET.host&&!NET.conns.size)roomSend('DELETE',{code:NET.code,key:r.key})});
let roomsSeq=0;
async function roomFetch(){
  try{const r=await fetch(ROOMS_URL+'?v='+ROOM_V,{cache:'no-store'});if(!r.ok)return null;const d=await r.json();
    return Array.isArray(d.rooms)?d.rooms.filter(x=>x&&/^[A-Z]{4}$/.test(x.code)&&roomGroupOk(x.mode)):null}catch(e){return null}
}
// as salas do X1 / Todos contra todos não se misturam com as do Plante a Bomba
function roomGroupOk(m){if(homeX())return arenaM(m);if(homeB())return m==='bomba'||m==='mmb';return !arenaM(m)}
function joinRoom(code){initAudio();show('mp');$('mpCode').value=code;netJoin(code)}
async function roomRefresh(){
  const seq=++roomsSeq,list=await roomFetch();if(seq!==roomsSeq)return;
  const box=$('roomList');box.textContent='';$('mpQuick').disabled=!list;
  const msg=t=>{const p=document.createElement('p');p.className='roomempty';p.textContent=t;box.append(p)};
  if(!list){msg('A lista não está disponível agora. Entre com o código da sala.');return}
  if(!list.length){msg(homeX()?'Nenhuma sala de X1 ou Todos contra todos aberta agora. Toque em Criar sala e abra a primeira!':'Nenhuma sala aberta agora. Toque em Criar sala e abra a primeira!');return}
  for(const x of list){
    const row=document.createElement('div');row.className='roomrow';
    const info=document.createElement('div'),n=document.createElement('b'),sm=document.createElement('small');
    n.textContent=str(x.name,24);const mb=[...$('oMap').children].find(q=>q.dataset.v===x.map);sm.textContent=(MODEN[x.mode]||'Partida')+(mb?' · '+mb.textContent:'')+' · '+num(x.players,0,12)+'/'+num(x.max,0,12)+' · '+(x.playing?'jogando':'no saguão');info.append(n,sm);
    const b=document.createElement('button');b.type='button';b.className='btn g';const full=x.players>=x.max;b.textContent=full?'Cheia':'Entrar';b.disabled=full;b.addEventListener('click',()=>joinRoom(x.code));
    row.append(info,b);box.append(row);
  }
}
async function quickPlay(){
  initAudio();$('rmStatus').textContent='Procurando uma sala…';const list=await roomFetch();if(!$('pRooms').classList.contains('show'))return;
  if(!list){roomRefresh();$('rmStatus').textContent='A lista não está disponível agora.';return}
  const r=list.filter(x=>x.players<x.max)[0];
  if(r){joinRoom(r.code);return}
  S.roomPub=true;save();openSetup(true,homeX()?'x1':'sala');$('setupNote').textContent='Nenhuma sala com vaga. Crie a sua: ela vai aparecer na lista.';
}
setInterval(()=>{if($('pRooms').classList.contains('show')&&!document.hidden)roomRefresh()},5000);
function syncRoomOpts(){for(const b of $('oVis').children)b.classList.toggle('sel',+b.dataset.v===(S.roomPub?1:0));$('oRoomName').value=S.roomName||'';$('oRoomName').placeholder=roomName();$('oMax').value=String(S.roomMax||8)}
$('oVis').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S.roomPub=b.dataset.v==='1';save();syncRoomOpts()});
$('oRoomName').addEventListener('input',e=>{S.roomName=e.target.value.slice(0,24);save()});
$('oMax').addEventListener('change',e=>{S.roomMax=+e.target.value;save()});
$('mpQuick').addEventListener('click',quickPlay);

/* =================== visual por quadro =================== */
const _q=new T.Quaternion(),_q2=new T.Quaternion(),_v=new T.Vector3(),_v2=new T.Vector3(),YAX=new T.Vector3(0,1,0),NYAX=new T.Vector3(0,-1,0);
function aimBone(bone,dirWorld,ax){
  if(!bone||!bone.parent)return;
  bone.parent.getWorldQuaternion(_q2);_q.setFromUnitVectors(ax||YAX,dirWorld);bone.quaternion.copy(_q2.invert().multiply(_q));
}
const _cr=new T.Vector3();
function stepSound(f,dt){
  if(!AC||!S.sound||!mode)return;
  if(f.alive&&f.ground&&f._air&&!f.flying){const vy=f._air;f._air=0;if(vy>.25){const dd=f===me?0:f.pos.distanceTo(me.pos);if(dd<32)footstep(f,f===me?.22:.5,true)}}
  if(!f.ground&&!f.flying)f._air=(f._air||0)+dt;
  if(!f.alive||!f.ground||f.flying||(f.moveAmt||0)<.2)return;
  const run=Math.min(1,f.moveAmt||0),ph=Math.floor(f.phase/Math.PI);if(ph===f.lastPh)return;f.lastPh=ph;
  const d=f===me?0:f.pos.distanceTo(me.pos);if(d>32)return;
  // andando devagar (agachado, deitado ou mirando) quase não faz barulho
  if(f.stance||f.zoom)return;
  let vol=f===me?.16:.6;if(run<.6)vol*=.45;if(f.zombie)vol*=1.3;
  footstep(f,vol*(.85+Math.random()*.3),false);
}

function poseHero(f,dt){
  const h=f.model;stepSound(f,dt);
  if(f.label){f.label.visible=f.alive&&h.g.visible;f.label.position.set(f.pos.x,f.pos.y+2.4,f.pos.z)}
  f.ring.visible=teamMode()&&f.alive&&f.team>=0;if(f.ring.visible){f.ring.material.color.setHex(TEAMC[f.team]);f.ring.position.set(f.pos.x,f.shadow.position.y+.01,f.pos.z)}
  f.bubble.visible=f.alive&&f.protect>0&&h.g.visible;if(f.bubble.visible){f.bubble.position.set(f.pos.x,f.pos.y+1,f.pos.z);f.bubble.material.opacity=.12+Math.sin(time*8)*.06}
  if(h.type==='gltf'&&h.mixer){
    let want='idle';if(!f.alive)want='death';else if(f.act>0&&h.acts[f.actName])want=f.actName;else if(!f.ground)want='jump';else if(f.stance===1&&h.acts.duck)want='duck';else if(f.stance===2)want=f.moveAmt>.04?'walk':'idle';else if(f.moveAmt>.55)want='run';else if(f.moveAmt>.08)want='walk';
    if(want!==h.cur&&h.acts[want]){const a=h.acts[want],p=h.acts[h.cur];a.reset();a.play();if(p)a.crossFadeFrom(p,.15,false);h.cur=want}
    if(h.acts.walk)h.acts.walk.timeScale=f.stance===2?.5:1;
    if(h.cur==='duck'&&h.acts.duck){const a=h.acts.duck;if(f.moveAmt>.04)a.timeScale=1;else{a.timeScale=0;if(a.time<.3)a.time=.3}}
    h.mixer.update(dt);
  }
  if(h.type==='rig')h.rigFresh=rigPose(f,h,dt);
  const sl=f.alive&&f.slide&&f.slide.t>0?1:0;
  const sA=sl?slideAng(f):0,sBk=sl&&Math.abs(sA)>2.05,sT=sl?Math.max(0,.75-f.slide.t):0;
  if(h.body&&h.type!=='rig'){const pr=f.alive&&f.stance===2?1:0,cr=f.alive&&f.stance===1&&(h.type==='proc'||h.type==='parts')?1:0,kk=Math.min(1,dt*7);
    const mv=Math.min(1,f.moveAmt||0),run=f.ground&&!cr&&!pr&&!sl?mv:0,land=f.landT>0?Math.sin(f.landT/.22*Math.PI):0;if(f.landT>0)f.landT-=dt;
    const bob=f.ground&&!pr&&!sl?-Math.abs(Math.sin(f.phase))*(cr?.03:.07)*mv:0;
    const rx=pr?-Math.PI/2:sBk?-.2:sl?.5:cr?.1:run*.16*Math.max(0,f.vf||0)+(f.ground?0:-.06),py=(pr?.32:sBk?Math.sin(clamp((sT-.08)/.42,0,1)*Math.PI)*.38-.15:sl?-.62:cr?-.36:0)+bob-land*.12;
    h.body.rotation.x+=(rx-h.body.rotation.x)*kk;h.body.position.y+=(py-h.body.position.y)*Math.min(1,dt*(sl||cr||pr?9:16));h.body.scale.y+=(1-h.body.scale.y)*kk;
    h.body.rotation.z+=((pr||sl?0:-(f.vs||0)*.16)-h.body.rotation.z)*kk;
    const sY=sl&&!sBk?clamp(sA,-1.7,1.7):0;h.body.rotation.y+=(-sY-h.body.rotation.y)*Math.min(1,dt*14);
    if(h.torso&&h.type==='parts'){h.torso.rotation.x+=((cr&&!sl?.2:sBk?.15:sl?-.35:0)-h.torso.rotation.x)*kk;h.torso.rotation.y+=((pr?0:sY?sY:Math.sin(f.phase)*.14*run)-h.torso.rotation.y)*Math.min(1,dt*12)}
    if(h.head&&h.type==='parts')h.head.rotation.x+=((pr?.75:clamp(f.pitch*.45,-.4,.45))-h.head.rotation.x)*kk}
  if(!h.g.visible)return;
  h.g.rotation.y=f.yaw;
  const walk=Math.sin(f.phase)*.7*Math.max(.15,f.moveAmt);
  if(h.legs){let l0,l1,k0=0,k1=0;const cr=f.alive&&f.stance===1,mv=Math.min(1,f.moveAmt||0),back=(f.vf||0)<-.15&&Math.abs(f.vf)>Math.abs(f.vs||0)?-1:1;
    const s0=Math.sin(f.phase),c0=Math.cos(f.phase),amp=(.35+.55*mv)*back;
    if(sBk){l0=-.9;k0=1.4;l1=-.3;k1=1.1}else if(sl){l0=-1.45;k0=.15;l1=-.35;k1=1.7}                                         // slide: uma perna esticada na frente, a outra dobrada
    else if(f.stance===2){l0=walk*.4;l1=-walk*.4}
    else if(cr){const a=.35*mv;l0=-1.2+s0*a;l1=-1.2-s0*a;k0=1.9-Math.max(0,c0)*a;k1=1.9-Math.max(0,-c0)*a}   // agachado: joelhos dobrados
    else if(!f.ground){l0=-.75;k0=1.1;l1=.25;k1=.55}                                // pulo
    else if(mv>.05){l0=s0*amp;l1=-s0*amp;k0=.12+Math.max(0,c0*back)*(.5+.9*mv);k1=.12+Math.max(0,-c0*back)*(.5+.9*mv)}   // andar/correr: o joelho dobra na volta da perna
    else{l0=l1=0;k0=k1=.06}
    if(f.landT>0){const q=Math.sin(f.landT/.22*Math.PI);l0-=.35*q;l1-=.35*q;k0+=.7*q;k1+=.7*q}
    const kl=Math.min(1,dt*(f.ground&&!cr&&!sl&&f.stance!==2?22:10));h.legs[0].rotation.x+=(l0-h.legs[0].rotation.x)*kl;h.legs[1].rotation.x+=(l1-h.legs[1].rotation.x)*kl;
    if(h.shins){h.shins[0].rotation.x+=(k0-h.shins[0].rotation.x)*kl;h.shins[1].rotation.x+=(k1-h.shins[1].rotation.x)*kl}}
  const aimUp=f.pitch*.9+(f.stance===2?Math.PI/2:0)-(sl?.42:0);const A0=h.arms[0].rotation,A1=h.arms[1].rotation,pa=[A0.x,A0.y,A0.z,A1.x,A1.y,A1.z];
  f.adsK=(f.adsK||0)+(((f.zoom&&f.cur==='prim'&&f.reload<=0)?1:0)-(f.adsK||0))*Math.min(1,dt*10);
  if(f.zombie){const sw_=f.swing>0?Math.sin((1-f.swing/swingDur(f))*Math.PI):0;h.arms[1].rotation.set(Math.PI/2+aimUp-sw_*1.4,0,-sw_*.5);h.arms[0].rotation.set(Math.PI/2+aimUp-.1+walk*.2,0,.2)}
  else if(f.cur==='prim'){h.arms[1].rotation.set(Math.PI/2+aimUp,0,0);if(WEAP[f.prim].dualSm||f.prim==='dual')h.arms[0].rotation.set(Math.PI/2+aimUp,0,-.05);else h.arms[0].rotation.set(Math.PI/2-.15+aimUp,0,.5);
    if(f.reload>0){const R=WEAP[f.prim].reload,k=clamp(1-f.reload/R,0,1),sn=Math.sin(k*Math.PI);h.arms[1].rotation.x-=sn*.55;h.arms[1].rotation.z+=sn*.7;h.arms[0].rotation.x=(Math.PI/2-.15+aimUp)*(1-sn*.95);h.arms[0].rotation.z=.5+sn*.35;
      if(!h.mag){h.mag=new T.Mesh(boxGeo(.13,.32,.18),M(0x2b2f36,{metalness:.5}));h.mag.position.set(0,-.52,0);h.arms[0].add(h.mag)}h.mag.visible=k>.2&&k<.85}
    else if(h.mag)h.mag.visible=false;
    if(f.adsK>.01&&f.reload<=0){const a=f.adsK;A1.x+=.12*a;A1.z-=.32*a;if(!WEAP[f.prim].dualSm){A0.z+=.25*a;A0.x+=.1*a}else A0.z+=.32*a}}
  else{
    h.arms[0].rotation.set(walk*.5,0,.1);
    if(f.swing>0){const pr=1-f.swing/swingDur(f);const a=pr<.25?2.4+2*pr:2.9-2.5*Math.min(1,(pr-.25)/.35);h.arms[1].rotation.set(a,0,-.5+pr*.8)}
    else h.arms[1].rotation.set(.9-walk*.3,0,-.2);
    if(h.mag)h.mag.visible=false;
  }
  {const ka=Math.min(1,dt*(f.reload>0?18:12)),A=[A0,A0,A0,A1,A1,A1],ax=['x','y','z','x','y','z'];for(let i=0;i<6;i++){const v=A[i][ax[i]];A[i][ax[i]]=pa[i]+(v-pa[i])*ka}}
  if(h.type==='gltf'&&h.bones&&f.alive){
    h.g.updateMatrixWorld(true);
    for(const [i,bn,lb] of [[1,'armR','lowR'],[0,'armL','lowL']]){
      if(i===0&&f.cur!=='prim'&&f.reload<=0)continue;
      const arm=h.arms[i];arm.getWorldQuaternion(_q);_v.set(0,-1,0).applyQuaternion(_q);
      aimBone(h.bones[bn],_v,h.axes[bn]);if(h.bones[bn])h.bones[bn].updateMatrixWorld(true);aimBone(h.bones[lb],_v,h.axes[lb]);
    }
  }
  if(h.type==='rig'){rigSockets(f,h);rigBombIK(f,h,dt);rigCarry(f,h,dt)}
  if(h.shieldM&&h.shieldM.visible){const fr=f.stance>=1,k=Math.min(1,dt*12),sm=h.shieldM;
    const si=f.shieldItem;const tx=fr||si?0:-.52,ty=f.stance===2?.42:si?(fr?.66:1.05):fr?.66:1,tz=f.stance===2?-1.15:fr||si?-.62:-.05,ry=fr||si?0:Math.PI/2;
    sm.position.x+=(tx-sm.position.x)*k;sm.position.y+=(ty-sm.position.y)*k;sm.position.z+=(tz-sm.position.z)*k;sm.rotation.y+=(ry-sm.rotation.y)*k}
  if(f.cycT>0)f.cycT-=dt;if(h.smA&&f.cur==='prim'&&WEAP[f.prim].sm){smAnim(h.smA[f.prim],f,WEAP[f.prim]);if(h.smA[f.prim+'_L'])smAnim(h.smA[f.prim+'_L'],f,WEAP[f.prim])}
  if(h.type==='rig'&&f.reload>0)rigMagFollow(f,h);
  h.jet.visible=f.flying;if(f.flying)h.jet.scale.y=.8+Math.random()*.5;
  if(h.cos)for(const o of h.cos.children)o.traverse(q=>{if(q.userData.flick)q.scale.y=.8+Math.random()*.4});if(h.blade&&h.blade.userData.rainbow)h.blade.material.color.setHSL((time*.4)%1,1,.6);
  f.shadow.position.set(f.pos.x,groundAt(f.pos.x,f.pos.z,f.pos.y,.1)+.02,f.pos.z);f.shadow.scale.setScalar(1.2/(1+Math.max(0,f.pos.y-f.shadow.position.y)*.08));
}
// arma na mão na visão em primeira pessoa
const FPV={g:null,k:'',kick:0};let CAMZ=null;
// inspecionar arma (como no CS): traz a arma para a frente, mostra os dois lados e engatilha. Só visual e local.
// Tocar de novo volta suave; atirar, recarregar, trocar, mirar, granada, item, deslizar ou morrer cancela na hora.
const INSP={on:false,t:0,b:0,stop:false,k:'',rf:-1,p:[0,0,0,0,0,0],dur:0,mel:false};
// [tempo, [x, y, z, inclinar, virar, rolar]] — arma de fogo (o ferrolho/pump/slide é puxado entre 2,85 e 3,55 s)
const INSK_G=[[0,[0,0,0,0,0,0]],[.5,[-.08,.06,.02,.14,.85,.5]],[1.3,[-.07,.065,.02,.1,.95,.55]],[1.85,[-.17,.06,-.04,.1,-1.25,-.3]],[2.5,[-.18,.065,-.04,.12,-1.35,-.35]],[2.85,[-.02,-.02,-.08,.2,.3,-.15]],[3.55,[-.02,-.02,-.08,.2,.3,-.15]],[3.95,[0,0,0,0,0,0]]];
// faca/espada: traz para o centro, mostra um lado, vira a lâmina (outro lado), gira na mão e volta
const INSK_M=[[0,[0,0,0,0,0,0]],[.45,[-.1,.05,-.16,.1,1.0,.35]],[1.15,[-.1,.055,-.16,.08,1.1,.4]],[1.65,[-.1,.05,-.16,.1,-1.0,-.35]],[2.3,[-.1,.055,-.16,.08,-1.1,-.4]],[2.85,[-.07,.04,-.1,.1,-1.0+Math.PI*2,-.2]],[3.3,[0,0,0,0,Math.PI*2,0]]];
const inspKey=(K,t,o)=>{let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const a=K[i],b=K[i+1],s=clamp((t-a[0])/(b[0]-a[0]),0,1),e=s*s*(3-2*s);for(let j=0;j<6;j++)o[j]=a[1][j]+(b[1][j]-a[1][j])*e;return o};
function inspOk(){return !!(mode&&mode!=='editor'&&me.alive&&FPV.g&&FPV.g.visible&&!DRN.on&&!me.shieldItem&&!me.use&&!me.slide&&me.reload<=0&&!me.zoom&&!press.gren&&!me.sw&&!(me.swing>0)&&!((FPV.dvK||0)>.02))}
function inspToggle(){if(INSP.on&&!INSP.stop){INSP.stop=true;return}if(!inspOk())return;
  Object.assign(INSP,{on:true,t:0,b:1,stop:false,k:FPV.k,mel:me.cur!=='prim',fcd:me.fireCd||0,thrN:me.thrN||0,sl:me.slot,rf:-1});INSP.dur=INSP.mel?3.3:3.95}
function inspCut(){INSP.on=false;INSP.b=0;INSP.rf=-1;for(let j=0;j<6;j++)INSP.p[j]=0}
function inspTick(dt){if(!INSP.on)return;
  if(!mode||!me.alive||press.fire||(me.fireCd||0)>(INSP.fcd||0)+.01||me.reload>0||me.zoom||press.gren||(me.thrN||0)!==INSP.thrN||me.use||me.slide||me.sw||me.slot!==INSP.sl||(me.swing>0)||DRN.on||me.shieldItem||(FPV.dvK||0)>.02||FPV.k!==INSP.k||!FPV.g||!FPV.g.visible){inspCut();return}
  INSP.fcd=me.fireCd||0;INSP.t+=dt;if(INSP.stop)INSP.b-=dt*4;if(INSP.t>=INSP.dur||INSP.b<=0){inspCut();return}
  inspKey(INSP.mel?INSK_M:INSK_G,INSP.t,INSP.p);const b=INSP.b*INSP.b*(3-2*INSP.b);for(let j=0;j<6;j++)INSP.p[j]*=b;
  INSP.rf=!INSP.mel&&!INSP.stop&&INSP.t>2.85&&INSP.t<3.55?(INSP.t-2.85)/.7:-1}
// ajuste da arma na tela (Configurações): altura, lado, distância e mão esquerda (espelho). Some ao mirar.
// x positivo = para o canto da tela (com a mão esquerda, o espelho leva para o canto esquerdo)
const vmOff=a=>{const o=S.vmo||{};a=1-(a||0);return [(+o.x||0)*a,(+o.y||0)*a,-(+o.z||0)*a]};   // z positivo = mais longe
// rig fase 4: na troca aparece a arma que está saindo (abaixando) e depois a que entra (subindo); plantando/desarmando, a arma desce e as mãos vão ao aparelho
function fpvTick(dt,on){inspTick(dt);const r2=on&&rig2On(),ba=r2?bombActOf(me):null;FPV.dvK=(FPV.dvK||0)+((ba?1:0)-(FPV.dvK||0))*Math.min(1,dt*(ba?9:7));if(ba)FPV.dvAct=ba;else if(FPV.dvK<.02)FPV.dvAct=null;
  const vs=swVis(me);FPV.swL=vs?vs.L:0;FPV.swR=vs&&me.sw&&vs.slot===me.sw.b?vs.r:-1;const sp=me.prim,sc=me.cur;
  if(vs&&vs.slot!==me.slot){const g=slotGun(me,vs.slot);if(g&&WEAP[g]){me.prim=g;me.cur='prim'}else me.cur='sword'}
  if(r2&&FPV.dvK>.02&&me.cur!=='prim'){me.cur='prim';me.prim=me.sec&&WEAP[me.sec]?me.sec:'pistol'}
  try{fpvTick0(dt,on)}finally{me.prim=sp;me.cur=sc}
  if(FPV.g&&!FPV.piv&&FPV.swL>0)FPV.g.position.y-=FPV.swL*.35;
  if(FPV.g&&AP.dip)FPV.g.position.y-=AP.dip*.5*(1-(me.adsK||0)*.8);
  if(FPV.g&&on&&!FPV.piv){const g=FPV.g,o=vmOff(FPV.ads);g.position.x+=o[0];g.position.y+=o[1];g.position.z+=o[2];
    // inspecionar sem o rig novo (faca/espada, ?anim=velha): gira o conjunto todo
    if(INSP.on){const P=INSP.p,m=INSP.mel?1:.5;g.position.x+=P[0]*(INSP.mel?1:.9);g.position.y+=P[1];g.position.z+=P[2]-(INSP.mel?0:Math.abs(P[4])*.05);g.rotation.x+=P[3];g.rotation.y+=P[4]*m;g.rotation.z+=P[5];if(INSP.rf>=0)g.position.z+=Math.sin(INSP.rf*Math.PI)*.03}
    // mão esquerda fora do rig novo: espelho pela escala (o Three troca a face da frente sozinho)
    const ms=!!S.vmL&&g.parent!==FP2.cam;g.scale.x=ms?-1:1;if(ms){g.position.x=-g.position.x;g.rotation.y=-g.rotation.y;g.rotation.z=-g.rotation.z}}}
function fpvTick0(dt,on){
  if(!FPV.g){FPV.g=new T.Group();camera.add(FPV.g)}
  // rig fase 2: primeira pessoa nova (braços próprios, mira pela óptica) para Soldado 1 e Alien 1 com a animação nova
  const v2=on&&rig2On()&&!DRN.on&&me.cur==='prim'&&!!WEAP[me.prim].sm&&!WEAP[me.prim].dualSm&&!me.shieldItem&&!(me.use&&me.use.gun)&&!!CHARS[me.char].rigSrc;
  {const par=rig2On()?FP2.cam:camera;if(FPV.g.parent!==par)par.add(FPV.g)}
  const k=on?(v2?'v2:'+me.prim+':'+me.char:me.shieldItem?'shield':me.use&&me.use.gun?'i:'+me.use.id:me.cur==='prim'?'g:'+me.prim+':'+sideOf(me.char):'m:'+me.mel):'';
  if(k!==FPV.k){FPV.k=k;while(FPV.g.children.length)FPV.g.remove(FPV.g.children[0]);
    FPV.sm=null;FPV.smL=null;FPV.tip=null;FPV.arms=null;FPV.piv=null;FPV.rlp=null;FPV.shell=null;FPV.dev=null;FPV.glow=null;
    if(v2)vmBuild();
    else if(on&&me.shieldItem){const g=new T.Group();g.position.set(-.26,.27,0);const mat=M(0x3a4a58,{metalness:.5,roughness:.4}),rim=M(0x1e2730,{metalness:.6});
      const low=new T.Mesh(boxGeo(.95,.55,.03),mat);low.position.set(0,-.62,-.46);const top=new T.Mesh(boxGeo(.95,.3,.03),mat);top.position.set(0,.26,-.46);
      const win=new T.Mesh(boxGeo(.95,.24,.01),Basic(0x9fe8ff,{transparent:true,opacity:.12,depthWrite:false}));win.position.set(0,-.01,-.47);
      const r1=new T.Mesh(boxGeo(.95,.025,.04),rim);r1.position.set(0,.11,-.46);const r2=r1.clone();r2.position.y=-.34;g.add(low,top,win,r1,r2);FPV.g.add(g);FPV.shieldG=g}
    else if(on&&me.use&&me.use.gun){const holder=new T.Group();holder.rotation.y=-Math.PI/2;FPV.g.add(holder);FPV.tip=new T.Object3D();const gm=itemGunMesh(me.use.id,.34);gm.position.set(-.22,.0,0);FPV.tip.position.set(-.38,0,0);gm.add(FPV.tip);holder.add(gm)}
    else if(on&&me.cur==='prim'&&WEAP[me.prim].sm){const W_=WEAP[me.prim];const holder=new T.Group();holder.rotation.y=-Math.PI/2;FPV.g.add(holder);FPV.tip=new T.Object3D();FPV.sm=smBuild(smKey(sideOf(me.char),W_.sm),W_.len*.5,FPV.tip);FPV.sm.add(FPV.tip);holder.add(FPV.sm);
      if(W_.dualSm){const h2=new T.Group();h2.rotation.y=-Math.PI/2;h2.position.x=-.52;FPV.g.add(h2);FPV.smL=smBuild(smKey(sideOf(me.char),W_.sm),W_.len*.5);h2.add(FPV.smL)}}
    else if(on&&me.cur==='prim'){const W_=WEAP[me.prim];const holder=new T.Group();holder.rotation.y=-Math.PI/2;FPV.g.add(holder);if(W_.proc)holder.add(procGun(W_.proc));else prop(GUNS+W_.model+'.gltf',0,0,0,{parent:holder,raw:true,keep:true,w:W_.len*.9,onload:()=>skinGun(holder,S.gskin)});
      if(me.prim==='dual'){const h2=new T.Group();h2.rotation.y=-Math.PI/2;h2.position.x=-.52;FPV.g.add(h2);prop(GUNS+'Pistol.gltf',0,0,0,{parent:h2,raw:true,keep:true,w:W_.len*.9,onload:()=>skinGun(h2,S.gskin)})}}
    else if(on){const M_=MELEE[me.mel]||MELEE.sword;if(M_.model){const holder=new T.Group();holder.rotation.set(-.4,0,.3);FPV.g.add(holder);prop(GUNS+M_.model+'.gltf',0,0,0,{parent:holder,raw:true,keep:true,h:M_.len})}
      else{const b=new T.Mesh(boxGeo(.05,.9,.12),Basic(0x39e6ff));b.position.y=.4;b.rotation.x=-.3;FPV.g.add(b)}}}
  FPV.g.visible=on&&!DRN.on&&!(me.use&&me.use.place)&&(v2||!(me.zoom&&WEAP[me.prim].scope&&!me.shieldItem&&!(me.use&&me.use.gun)));
  FP2.on=FPV.g.visible&&FPV.g.parent===FP2.cam;document.body.classList.toggle('adsfp',!!(v2&&FPV.ads>.5));
  if(!on)return;
  if(v2){const t0=performance.now();vmTick(dt);FPV.ms=(FPV.ms||0)+performance.now()-t0;FPV.n=(FPV.n||0)+1;return}
  FP2.fov=66;
  FPV.kick=Math.max(0,FPV.kick-dt*6);if(press.fire&&me.cur==='prim'&&me.fireCd>WEAP[me.prim].rate-.05)FPV.kick=Math.min(1,FPV.kick+.5);
  const bob=Math.sin(me.phase)*.012*Math.min(1,me.moveAmt||0)*(1-(FPV.ads||0)*.8),ads=me.zoom&&WEAP[me.prim].ads&&me.reload<=0&&me.cur==='prim';
  FPV.ads=(FPV.ads||0)+((ads?1:0)-(FPV.ads||0))*Math.min(1,dt*12);const a=FPV.ads;
  let rk=0,rx=0,rz=0,dy=0,mag=-1;
  const smOn=!!FPV.sm;if(smOn){smAnim(FPV.sm,me,WEAP[me.prim]);if(FPV.smL)smAnim(FPV.smL,me,WEAP[me.prim])}
  if(me.reload>0&&me.cur==='prim'&&!smOn){const R=WEAP[me.prim].reload*((me.fx&&me.fx.rel)||1),k=clamp(1-me.reload/R,0,1);
    // inclina, tira o pente, coloca o novo e puxa o ferrolho
    const inn=Math.min(1,k/.18),out=k>.82?Math.min(1,(k-.82)/.18):0;rk=inn*(1-out);rx=.15*rk;rz=.4*rk;dy=-.06*rk;
    mag=k<.3?0:k<.5?(k-.3)/.2:k<.62?1-(k-.5)/.12:k<.8?0:-1;if(k>.84&&k<.95)dy-=Math.sin((k-.84)/.11*Math.PI)*.03}
  if(!FPV.mag){FPV.mag=new T.Mesh(boxGeo(.05,.16,.08),M(0x2b2f36,{metalness:.5}));FPV.g.add(FPV.mag)}
  if(FPV.mag.parent!==FPV.g)FPV.g.add(FPV.mag);FPV.mag.visible=mag>=0&&me.prim!=='bow'&&me.prim!=='flame'&&!smOn;if(mag>=0)FPV.mag.position.set(0,-.12-mag*.28,-.08);
  // mãos de verdade: luva (cosmético futuro: S.glove), dedos fechados no cabo, e braço com manga até fora da tela
  const sd=sideOf(me.char);
  if(!FPV.hands||FPV.hSide!==sd||FPV.hGlove!==(S.glove||'')){if(FPV.hands)for(const q of FPV.hands){if(q.parent)q.parent.remove(q);if(q.userData.arm&&q.userData.arm.parent)q.userData.arm.parent.remove(q.userData.arm)}
    FPV.hSide=sd;FPV.hGlove=S.glove||'';const GL={'':sd==='r'?0x3a2a4a:0x2a2f38,preta:0x1c1d20,vermelha:0xa8322c,dourada:0xc9a24a,azul:0x2f6fd6,verde:0x3f8a4a};
    const gm=M(GL[S.glove||'']!=null?GL[S.glove||'']:GL[''],{roughness:.75}),km=M(sd==='r'?0x45305e:0x2e3a4a,{roughness:.6,metalness:.3}),sm_=M(sd==='r'?0x2c1d3d:0x22324a,{roughness:.9});
    FPV.hands=[0,1].map(i=>{const q=new T.Group(),L=i===1;
      const palm=new T.Mesh(boxGeo(.072,.08,.095),gm);q.add(palm);
      const kn=new T.Mesh(boxGeo(.074,.022,.05),km);kn.position.set(0,.045,-.01);q.add(kn);
      for(let f=0;f<4;f++){const fg=new T.Mesh(boxGeo(.017,.022,.055),gm);fg.position.set(-.027+f*.018,-.035,-.045);fg.rotation.x=1.1;q.add(fg);const tip=new T.Mesh(boxGeo(.016,.02,.035),gm);tip.position.set(-.027+f*.018,-.065,-.02);tip.rotation.x=2.2;q.add(tip)}
      const th=new T.Mesh(boxGeo(.022,.024,.06),gm);th.position.set(L?.045:-.045,.012,-.03);th.rotation.set(.3,L?-.5:.5,0);q.add(th);
      const cuff=new T.Mesh(boxGeo(.084,.09,.05),km);cuff.position.z=.07;q.add(cuff);q.scale.setScalar(1.45);
      const ag=new T.CylinderGeometry(.055,.07,1,10);ag.rotateX(Math.PI/2);ag.translate(0,0,.5);const arm=new T.Mesh(ag,sm_);q.userData.arm=arm;return q})}
  for(const q of FPV.hands){if(q.parent!==FPV.g)FPV.g.add(q);if(q.userData.arm.parent!==FPV.g)FPV.g.add(q.userData.arm)}
  {const gun=me.cur==='prim',W_=WEAP[me.prim]||{},dual=me.prim==='dual'||(smOn&&W_.dualSm),pist=W_.cat==='pist'&&!dual,[hr,hl]=FPV.hands;hr.visible=hl.visible=gun;
   hr.position.set(0,-.085,.04);hr.rotation.set(.25,0,0);
   const smm=smOn&&FPV.sm.userData.mag,rlT=W_.shell?W_.shell:(W_.reload||1)*((me.fx&&me.fx.rel)||1),smk=smOn&&me.reload>0&&!me.shellRl?rlPose(SMD[FPV.sm.userData.sm].rl,clamp(1-me.reload/rlT,0,1)):null;
   const front=-(W_.len||.8)*.5*(W_.sm==='p90'?.35:W_.cat==='snip'?.42:.5);
   if(dual){hl.position.set(-.52,-.085,.04);hl.rotation.set(.25,0,0)}
   else if(me.shellRl&&me.reload>0){const k=clamp(1-me.reload/rlT,0,1),t=k<.55?k/.55:1-(k-.55)/.45,e=t*t*(3-2*t);   // pega a bala embaixo e empurra no carregador
     hl.position.set(-.13+.12*e,-.3+.22*e,.02-.1*e);hl.rotation.set(-.4+.5*e,0,.9-.5*e)}
   else if(smk&&smm&&smk.inn>=0&&smk.inn<1){smm.getWorldPosition(_v);FPV.g.worldToLocal(_v);hl.position.set(_v.x-.01,_v.y-.06,_v.z);hl.rotation.set(-.2,0,.3)}
   else if(smk&&SMD[FPV.sm.userData.sm].rl!=='mag'){hl.position.set(-.06,-.16+smk.dy,-.1);hl.rotation.set(-.3,0,.5)}
   else if(mag>=0){hl.position.set(-.01,-.14-mag*.28,-.06);hl.rotation.set(-.2,0,.3)}
   else if(pist){hl.position.set(-.04,-.12,.035);hl.rotation.set(.35,.2,.6)}   // pistola: a outra mão segura por baixo
   else{const r_=me.reload>0?rk:0;hl.position.set(-.012+r_*-.06,-.065-r_*.1,front+r_*.08);hl.rotation.set(.05,0,.75)}
   // braços: do punho até o ombro (fora da tela)
   const sh=[[.16,-.42,.62],[-.42,-.4,.55]];FPV.hands.forEach((q,i)=>{const arm=q.userData.arm;arm.visible=q.visible;if(!q.visible)return;
     const wx=q.position.x,wy=q.position.y,wz=q.position.z+.11,dx=sh[i][0]-wx,dy=sh[i][1]-wy,dz=sh[i][2]-wz,L=Math.hypot(dx,dy,dz);
     arm.position.set(wx,wy,wz);arm.scale.set(1,1,L);arm.quaternion.setFromUnitVectors(_zAx,_v.set(dx/L,dy/L,dz/L))});
   if(me.shellRl&&me.reload>0)rz+=.3}
  if(me.crouchK==null)me.crouchK=0;me.crouchK+=((me.stance===1?1:0)-me.crouchK)*Math.min(1,dt*8);
  const pz=me.cur==='prim'&&(WEAP[me.prim]||{}).cat==='pist'&&me.prim!=='dual'?1-a:0;   // pistola: mais baixa e mais para a direita
  FPV.g.position.set(.26-.17*a+.04*pz,-.27-.07*a-.035*pz+bob+dy-me.crouchK*.015*(1-a),-.5+FPV.kick*.06*(1-a*.5)-.04*a);FPV.g.rotation.set(FPV.kick*.08+rx,0,rz);
}
const _zAx=new T.Vector3(0,0,1);
// barrinha de força da granada perto da mira (segure para encher)
function nadePowHud(on){const el=$('nadePow');if(!el)return;on=!!on&&!me.zombie;if(!on){if(el.style.display!=='none')el.style.display='none';return}
  const k=nadePow((performance.now()-(press.grenT||0))/1000);el.style.display='block';el.firstChild.style.width=Math.round(8+92*k)+'%';el.classList.toggle('full',k>=1);el.lastChild.textContent=k<=0?'perto':k>=1?(me.launcher?'máximo + lançador':'máximo'):'segure para ir mais longe'}
function aimTrajectory(){
  const show=press.gren&&me.alive&&mode&&(me.zombie?me.rockCd<=0:nadeN(me)>0);aimLine.visible=aimRing.visible=!!show;nadePowHud(show);if(!show){if(aimTrajectory.on){aimTrajectory.on=false;for(const d of aimDots)d.visible=false}return}aimTrajectory.on=true;
  const pw=nadePow((performance.now()-(press.grenT||0))/1000),p=new T.Vector3(me.pos.x,me.pos.y+me.eye-.2,me.pos.z),v=me.zombie?rockVel(camDir).multiplyScalar(1.3):grenadeVel(camDir,pw,me.launcher),arr=aimGeo.attributes.position.array;let n=0,last=p.clone();
  const tmax=me.zombie?1.5:Math.min(3,1.5+Math.max(0,pw-NADE_POW0)*1.3+.2);
  for(let i=0;i<AIMN;i++){arr[i*3]=p.x;arr[i*3+1]=p.y;arr[i*3+2]=p.z;last.copy(p);n=i;for(let k=0;k<2;k++)stepGrenade(p,v,1/60);if(i*2/60>tmax)break}
  for(let i=n+1;i<AIMN;i++){arr[i*3]=last.x;arr[i*3+1]=last.y;arr[i*3+2]=last.z}
  for(let i=0;i<AIMN;i++){const d=aimDots[i];d.visible=i<=n&&i%2===0&&i>2;if(d.visible)d.position.set(arr[i*3],arr[i*3+1],arr[i*3+2])}
  aimGeo.attributes.position.needsUpdate=true;aimRing.position.set(last.x,groundAt(last.x,last.z,last.y+.5,.1)+.05,last.z);
}
function visuals(dt,t){
  apFrame();AP.dip=apCamDip(dt);
  for(const f of fighters){
    if(!f.alive&&f.model.g.visible&&f.kind!=='remote'&&f.model.type!=='gltf'&&f.model.type!=='rig'){const k=f.model.g.scale.x-dt*3;if(k<=.05){f.model.g.visible=false;f.shadow.visible=false}else{f.model.g.scale.setScalar(k);f.model.g.rotation.x=-(1-k)*1.2}}
    if(!f.alive&&(f.model.type==='gltf'||f.model.type==='rig')&&f.model.g.visible){f.deadT+=dt*(f===me?0:1);if(f.deadT>(f.model.type==='rig'?2.2:1.6)&&f.kind!=='remote'){f.model.g.visible=false;f.shadow.visible=false}}
    poseHero(f,dt);swLower(f);
  }
  const fp=!!(mode&&(S.fpv||bombStyle()&&G.mode!=='campo'||mode==='editor')&&me.alive&&!RP.on&&!FL.view());fpvTick(dt,fp&&mode!=='editor');
  const r2=rig2On();
  if(mode){const h_=me.model,legsOnly=fp&&me.alive&&(h_.type==="parts"||h_.type==='rig')&&me.stance!==2&&(r2||!(me.zoom&&WEAP[me.prim].scope));
    me.model.g.visible=((me.alive||((me.model.type==='gltf'||me.model.type==='rig')&&me.deadT<1.6))&&(r2&&fp||!(me.zoom&&WEAP[me.prim].scope&&fov<40))&&!fp)||legsOnly;
    if(h_.type==='rig'){const sp=h_.B.Spine1;if(sp)sp.scale.setScalar(legsOnly?.001:1);for(const a of h_.arms)a.visible=!legsOnly;h_.inner.position.z=legsOnly?.22:0}
    if(h_.type==='parts'){if(h_.torso)h_.torso.visible=!legsOnly;for(const a of h_.arms)a.visible=!legsOnly;if(h_.legs&&legsOnly){const b=-.22;for(const l of h_.legs)l.position.z=b}else if(h_.legs)for(const l of h_.legs)l.position.z=0}}
  else{const cx=homeX();me.model.g.visible=true;me.pos.set(cx?0:-1.45,.42,cx?.3:0);me.yaw=Math.PI-(cx?0:.25)+Math.sin(t*.5)*.3;me.pitch=0;me.alive=true;me.ground=true;me.moveAmt=0}
  twin.model.g.visible=twin.shadow.visible=!mode&&!homeX();
  if(!mode){menuTick(dt,t);if(!homeX())twin.pos.set(1.45,.42,0);twin.yaw=Math.PI+.25+Math.sin(t*.5+1.3)*.3;twin.pitch=0;twin.alive=true;twin.ground=true;twin.moveAmt=0;poseHero(twin,dt)}
  if(me.swing>0&&me.alive){const pr=1-me.swing/swingDur(me);trail.material.opacity=pr>.25&&pr<.8?.55*(1-Math.abs(pr-.5)*2.2):0;trail.position.set(me.pos.x,me.pos.y+1.05,me.pos.z);trail.rotation.set(-Math.PI/2,0,me.yaw+Math.PI*.05+(1-pr)*.6)}
  else trail.material.opacity=0;
  // câmera
  const ads=me.zoom&&WEAP[me.prim].ads,scope=me.zoom&&WEAP[me.prim].scope;
  const wantFov=scope?(WEAP[me.prim].zl1?22:me.zLv===2?11:28):ads?(WEAP[me.prim].x2?33:WEAP[me.prim].cat==='fuzil'||WEAP[me.prim].dot?44:48):66;fov+=(wantFov-fov)*Math.min(1,dt*14);if(Math.abs(camera.fov-fov)>.05){camera.fov=fov;camera.updateProjectionMatrix()}
  document.body.classList.toggle('zoom',!!(scope&&fov<40&&(!r2||!fp)));updListener();
  if(mode){
    const sy=Math.sin(me.yaw),cy=Math.cos(me.yaw),cp=Math.cos(me.pitch);
    camDir.set(-sy*cp,Math.sin(me.pitch),-cy*cp);
    // rig fase 2 (terceira pessoa): mirar só aproxima a câmera pela mesma linha de visão (a mira fica no mesmo ponto da parede)
    const v2c=r2&&!fp&&!DRN.on&&!scope;const side=fp?0:v2c?.8:scope?.25:ads?1.15:.8;
    let sd=side;if(!fp&&sd>0){const hd=new T.Vector3(me.pos.x,me.pos.y+me.eye,me.pos.z),rt=_ld.set(cy,0,-sy),hk=rayWorld(hd,rt,sd+.35);if(hk<sd+.3)sd=Math.max(0,hk-.35)}
    pivot.set(me.pos.x+cy*sd-(fp?sy*.12:0),me.pos.y+me.eye+(fp?.05-AP.dip:0),me.pos.z-sy*sd-(fp?cy*.12:0));
    if(DRN.on)pivot.copy(DRN.pos);
    let dist=DRN.on?0:fp?0:scope?.6:ads?2.2:4.1;const back=camDir.clone().negate();
    if(v2c){const want=scope?(me.zLv===2?1.2:1.7):ads?2.2:4.1;CAMZ=CAMZ==null?want:CAMZ+(want-CAMZ)*Math.min(1,dt*14);dist=CAMZ}else CAMZ=null;
    const k=rayWorld(pivot,back,dist+.3);if(k<dist+.2)dist=Math.max(.15,k-.3);
    camPos.copy(pivot).addScaledVector(back,dist);camPos.y+=v2c?.25*(20+dist)/24.1:scope||fp?0:.25;
    const ce=rayWorld(pivot,_ld.set(0,1,0),3);if(camPos.y>pivot.y+ce-.15)camPos.y=pivot.y+ce-.15;
    camera.position.copy(camPos);
    const flo=FL.view()&&!DRN.on;if(flo!==FL._c){FL._c=flo;document.body.classList.toggle('flview',flo)}
    if(flo){const a=me.yaw+FL.yaw+(FL.front?Math.PI:0),pp=clamp(.25+FL.pitch,-.6,1.2),H=new T.Vector3(me.pos.x,me.pos.y+me.eye*.8,me.pos.z),dv=new T.Vector3(Math.sin(a)*Math.cos(pp),Math.sin(pp),Math.cos(a)*Math.cos(pp));let dd=3.4;const kk=rayWorld(H,dv,dd+.3);if(kk<dd+.2)dd=Math.max(.6,kk-.3);camera.position.copy(H).addScaledVector(dv,dd);FL.H=H}
    if(shake>0){camera.position.x+=rnd(-1,1)*shake*.3;camera.position.y+=rnd(-1,1)*shake*.3;shake=Math.max(0,shake-dt*1.6)}
    if(flo)camera.lookAt(FL.H);else camera.lookAt(pivot.x+camDir.x*20,pivot.y+camDir.y*20,pivot.z+camDir.z*20);
    if(window.__camOv)window.__camOv(camera,me);   // só para testes (gravação da comparação)
    camDir.set(pivot.x+camDir.x*20-camPos.x,pivot.y+camDir.y*20-camPos.y,pivot.z+camDir.z*20-camPos.z).normalize();
    DEADV.t=me.alive?0:DEADV.t+dt;
    if(!me.alive&&DEADV.t<1.6&&rigOn()&&me.model.type==='rig'&&!RP.on&&!window.__noDeadCam){
      // rig fase 5: primeiro a câmera mostra o próprio corpo caindo (de fora), depois vai para quem te pegou
      const a=me.yaw+.6,H=new T.Vector3(me.pos.x,me.pos.y+.5,me.pos.z),dv=new T.Vector3(Math.sin(a)*.8,.62,Math.cos(a)*.8).normalize();let dd=3.2;const kk=rayWorld(H,dv,dd+.3);if(kk<dd+.2)dd=Math.max(.8,kk-.3);
      const want=H.clone().addScaledVector(dv,dd);if(!DEADV.p||DEADV.t<dt*1.5)DEADV.p=camera.position.clone();DEADV.p.lerp(want,Math.min(1,dt*6));camera.position.copy(DEADV.p);camera.lookAt(H);txt('kcam','')}
    else if(!me.alive&&KCAM.t>0&&KCAM.f){
      // câmera da morte: mostra quem te eliminou
      KCAM.t-=dt;if(!teamMode()&&KCAM.f.alive)KCAM.t=Math.max(KCAM.t,.05);const k=KCAM.f,a=fighterAim(k,new T.Vector3());a.y=0;if(a.lengthSq()<1e-4)a.set(0,0,-1);a.normalize();
      const pv=new T.Vector3(k.pos.x,k.pos.y+1.7,k.pos.z),bk=a.clone().negate();let dd=3.2;const hit=rayWorld(pv,bk,dd+.3);if(hit<dd+.2)dd=Math.max(.5,hit-.25);
      const cp=pv.clone().addScaledVector(bk,dd).add(new T.Vector3(0,.45,0)),tp=pv.clone().addScaledVector(a,8);
      if(!KCAM.p){KCAM.p=camera.position.clone();KCAM.lk=new T.Vector3(k.pos.x,k.pos.y+1.2,k.pos.z)}KCAM.p.lerp(cp,Math.min(1,dt*5));KCAM.lk.lerp(tp,Math.min(1,dt*5));camera.position.copy(KCAM.p);camera.lookAt(KCAM.lk);
      txt('kcam','Quem te pegou: '+k.name+(killHead?' · tiro na cabeça':''));
    }else if(!me.alive&&(SPEC.f=specTarget())){
      // assistindo um aliado
      const f=SPEC.f,a=fighterAim(f,new T.Vector3()),sy_=Math.sin(f.yaw),cy_=Math.cos(f.yaw),pv=new T.Vector3(f.pos.x+cy_*.6,f.pos.y+(f.eye||1.6),f.pos.z-sy_*.6);
      let dd=3.4;const bk=a.clone().negate(),hit=rayWorld(pv,bk,dd+.3);if(hit<dd+.2)dd=Math.max(.4,hit-.25);
      const want=pv.clone().addScaledVector(bk,dd).add(new T.Vector3(0,.3,0));if(!SPEC.p||SPEC.pf!==f){SPEC.p=want.clone();SPEC.pf=f}SPEC.p.lerp(want,Math.min(1,dt*8));camera.position.copy(SPEC.p);camera.lookAt(pv.x+a.x*20,pv.y+a.y*20,pv.z+a.z*20);
      txt('kcam','');txt('specName',(teamMode()?'Aliado: ':'Assistindo: ')+f.name);
    }else{txt('kcam','');if(me.alive){KCAM.p=null;SPEC.p=null}}
    if(!(KCAM.t>0&&KCAM.f))KCAM.p=null;
    document.body.classList.toggle('spec',!!(mode&&!me.alive&&SPEC.f&&!(KCAM.t>0&&KCAM.f)));
  }else{
    camera.position.set(Math.sin(t*.12)*.35,1.7+Math.sin(t*.17)*.06,4.9);camera.lookAt(0,1.2,-.6);
  }
  aimTrajectory();
  // mira
  let tgt=false;
  if(mode&&me.alive){for(const e of enemies){if(!e.dead){const k=raySphere(camPos,camDir,hitCenter(e,tmpC),e.D.hitR*1.12);if(k>1.5&&k<70){tgt=true;break}}}
    if(!tgt)for(const f of fighters){if(!enemyOf(me,f)||!f.alive)continue;const k=raySphere(camPos,camDir,_c.set(f.pos.x,f.pos.y+1.1,f.pos.z),.7);if(k>1&&k<100&&k<rayWorld(camPos,camDir,k+.1)+.5){tgt=true;break}}}
  const c=$('cross');c.classList.toggle('tgt',tgt);if(!press.fire)c.classList.remove('fire');
  {const Wm=WEAP[me.prim]||WEAP.pistol,sm=bombStyle()&&!Wm.proj?Math.max(.45,bombSpread(me,Wm)/.013*.6):spreadMul(me)*(Wm.spread/.013),ex=S.cross.dyn?Math.round(clamp((sm-.45)*7,0,28)+(c.classList.contains('fire')?3:0)):0,k=ex+'|'+tgt;if(k!==cache.xk){cache.xk=k;drawCross($('crossc'),S.cross,ex,tgt,1)}}
  document.body.classList.toggle('nocross',!!(mode&&bombStyle()&&me.cur==='prim'&&WEAP[me.prim]&&WEAP[me.prim].scope&&!me.zoom));document.body.classList.toggle('reddot',!!(mode&&!rig2On()&&me.alive&&me.zoom&&me.cur==='prim'&&(WEAP[me.prim].cat==='fuzil'||WEAP[me.prim].dot)&&WEAP[me.prim].ads&&!WEAP[me.prim].x2));
  dropGunsTick(dt);
  for(const tr of tracers)if(tr.life>0){tr.life-=dt;tr.m.material.opacity=Math.max(0,tr.life/tr.max);if(tr.life<=0)tr.m.visible=false}
  for(const q of parts)if(q.life>0){q.life-=dt;q.v.y-=14*dt;q.m.position.addScaledVector(q.v,dt);if(q.life<=0)q.m.visible=false}
  for(const b of booms)if(b.life>0){b.life-=dt;const k=1-b.life/.45;b.m.scale.setScalar(.5+k*5.5);b.m.material.opacity=Math.max(0,1-k);if(b.life<=0)b.m.visible=false}
  if(flashT>0){flashT-=dt;if(flashT<=0)flash.visible=false}
  for(const g of GATES){g.pulse=Math.max(0,g.pulse-dt*1.5);g.pl.material.opacity=.32+Math.sin(t*3+g.x)*.1+g.pulse*.5}
  for(const k of PICKS){k.crate.visible=k.active;k.crate.rotation.y=t*1.6;k.crate.position.y=.75+Math.sin(t*3+k.x)*.12;k.r.material.opacity=k.active?.75:.15}
  hurtFx=Math.max(0,hurtFx-dt*2.2);flashFx=Math.max(0,flashFx-dt);deafT=Math.max(0,deafT-dt);if(MASTER)MASTER.gain.value=deafT>0?.08+.92*Math.pow(1-deafT/deafLen,2):1;hitT=Math.max(0,hitT-dt);headT=Math.max(0,headT-dt);
  if(msgT>0){msgT-=dt;if(msgT<=0)$('msg').style.opacity=0}
  if(subT>0){subT-=dt;if(subT<=0)$('sub').textContent=''}
}

/* =================== mira personalizável =================== */
function drawCross(cv,c,extra,tgt,scale){
  const dpr=Math.min(devicePixelRatio||1,2),css=cv.clientWidth||120;if(cv.width!==Math.round(css*dpr)){cv.width=cv.height=Math.round(css*dpr)}
  const x=cv.getContext('2d'),W=cv.width;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W,W);
  const k=dpr*(scale||1);x.setTransform(k,0,0,k,W/2,W/2);x.globalAlpha=clamp(+c.alpha||1,.1,1);
  const col=c.color,t=clamp(+c.thick,1,8),L=clamp(+c.size,1,40),g=clamp(+c.gap,0,40)+(extra||0),o=c.outline;
  const rect=(x0,y0,w,h)=>{if(o){x.fillStyle='rgba(0,0,0,.85)';x.fillRect(x0-1,y0-1,w+2,h+2)}x.fillStyle=col;x.fillRect(x0,y0,w,h)};
  const ring=r=>{x.beginPath();x.arc(0,0,r,0,Math.PI*2);if(o){x.strokeStyle='rgba(0,0,0,.85)';x.lineWidth=t+2;x.stroke()}x.strokeStyle=col;x.lineWidth=t;x.stroke()};
  const st=c.style;
  if(st==='cruz'||st==='cruzcirc'||st==='T'){
    if(st!=='T')rect(-t/2,-g-L,t,L);rect(-t/2,g,t,L);rect(-g-L,-t/2,L,t);rect(g,-t/2,L,t);
    if(st==='cruzcirc')ring(g+L+t*1.5);
  }else if(st==='circulo')ring(Math.max(2,g+L/2));
  else if(st==='ponto')rect(-t,-t,t*2,t*2);
  else if(st==='custom'){const cell=clamp(Math.round(L/4),1,5),sp=extra?Math.round(extra/3):0;
    for(let i=0;i<225;i++){if(c.px[i]!=='1')continue;const gx=i%15-7,gy=Math.floor(i/15)-7;const ox=Math.sign(gx)*sp,oy=Math.sign(gy)*sp;rect((gx-.5)*cell+ox,(gy-.5)*cell+oy,cell,cell)}}
  if(c.dot&&st!=='ponto')rect(-t/2,-t/2,t,t);
}

/* =================== replay da melhor jogada =================== */
const REC={fr:[],shots:[],booms:[],kills:[],next:0};
const RP={on:false,t:0,t0:0,t1:0,fi:0,si:0,bi:0,ki:0,save:null,ang:0};
function recReset(){REC.fr.length=0;REC.shots.length=0;REC.booms.length=0;REC.kills.length=0;REC.next=0}
function recTick(){
  if(!mode||mode==='training'||RP.on||LOBBY)return;if(time<REC.next)return;REC.next=time+1/15;
  REC.fr.push({t:time,f:fighters.map(f=>[f,+f.pos.x.toFixed(2),+f.pos.y.toFixed(2),+f.pos.z.toFixed(2),f.yaw,f.pitch,f.alive?1:0,f.stance,f.cur,f.prim,f.moveAmt||0,f.shield?1:0,f.mel])});
  if(REC.fr.length>15*600)REC.fr.shift();
}
function recShot(a,ends,col){if(!mode||RP.on||mode==='training')return;REC.shots.push({t:time,a:a.clone(),b:ends.map(e=>e.clone()),c:col});if(REC.shots.length>6000)REC.shots.shift()}
function recBoom(p){if(!mode||RP.on||mode==='training')return;REC.booms.push({t:time,p:p.clone()});if(REC.booms.length>600)REC.booms.shift()}
function recKill(a,b,head,mine){if(!mode||RP.on)return;REC.kills.push({t:time,a,b,head,mine})}
function bestWindow(){
  if(REC.fr.length<20)return null;const end=REC.fr[REC.fr.length-1].t,start=REC.fr[0].t;
  const K=REC.kills.filter(k=>k.mine).map(k=>k.t);let best=null,bn=0;
  for(const t of K){const n=K.filter(x=>x<=t&&x>=t-7).length;if(n>=bn){bn=n;best=t}}
  if(best==null)return {t0:Math.max(start,end-9),t1:end,n:0};
  const first=K.filter(x=>x<=best&&x>=best-7)[0];return {t0:Math.max(start,first-2.5),t1:Math.min(end,best+2),n:bn};
}
function startReplay(){
  const w=bestWindow();if(!w){sub('Não tem nada gravado ainda',1.5);return}
  RP.on=true;RP.t=w.t0;RP.t0=w.t0;RP.t1=w.t1;RP.fi=0;RP.ang=0;RP.si=REC.shots.findIndex(q=>q.t>=w.t0);RP.bi=REC.booms.findIndex(q=>q.t>=w.t0);RP.ki=REC.kills.findIndex(q=>q.t>=w.t0);
  RP.save=fighters.map(f=>({f,pos:f.pos.clone(),yaw:f.yaw,pitch:f.pitch,alive:f.alive,vis:f.model.g.visible,stance:f.stance,cur:f.cur,prim:f.prim,shield:f.shield,mel:f.mel}));
  hideAll();document.body.classList.add('replay');$('rpTitle').textContent=w.n>1?'Melhor jogada · '+w.n+' abates':w.n===1?'Melhor jogada':'Últimos segundos';$('feed').textContent='';say('Melhor jogada');
}
function stopReplay(){
  if(!RP.on)return;RP.on=false;document.body.classList.remove('replay');
  for(const s_ of RP.save||[]){const f=s_.f;f.pos.copy(s_.pos);f.yaw=s_.yaw;f.pitch=s_.pitch;f.alive=s_.alive;f.model.g.visible=s_.vis;f.stance=s_.stance;f.cur=s_.cur;f.prim=s_.prim;f.shield=s_.shield;f.mel=s_.mel;setHeroWeapon(f.model,f.prim,f.cur,f.mel,f.shield)}
  RP.save=null;if(matchOver)show('end');
}
function replayTick(dt){
  RP.t+=dt*.85;if(RP.t>=RP.t1){stopReplay();return}
  const F=REC.fr;while(RP.fi<F.length-2&&F[RP.fi+1].t<=RP.t)RP.fi++;
  const A=F[RP.fi],B=F[Math.min(F.length-1,RP.fi+1)];const k=B.t>A.t?clamp((RP.t-A.t)/(B.t-A.t),0,1):0;
  const bm=new Map(B.f.map(r=>[r[0],r]));
  for(const f of fighters){f.model.g.visible=false;f.shadow.visible=false}
  for(const r of A.f){const f=r[0];if(!fighters.includes(f))continue;const q=bm.get(f)||r;
    f.pos.set(r[1]+(q[1]-r[1])*k,r[2]+(q[2]-r[2])*k,r[3]+(q[3]-r[3])*k);let dy=q[4]-r[4];dy=Math.atan2(Math.sin(dy),Math.cos(dy));f.yaw=r[4]+dy*k;f.pitch=r[5];
    f.alive=!!r[6];f.model.g.visible=!!r[6];f.shadow.visible=!!r[6];f.stance=r[7];f.moveAmt=r[10];f.phase+=dt*f.moveAmt*11;f.ground=true;f.flying=false;f.reload=0;f.swing=0;
    if(f.cur!==r[8]||f.prim!==r[9]||f.shield!==!!r[11]||f.mel!==r[12]){f.cur=r[8];f.prim=r[9];f.shield=!!r[11];f.mel=r[12];setHeroWeapon(f.model,f.prim,f.cur,f.mel,f.shield)}
    f.model.g.scale.setScalar(f.zombie?zt(f).sc:1);f.model.g.rotation.x=0}
  while(RP.si>=0&&RP.si<REC.shots.length&&REC.shots[RP.si].t<=RP.t){const q=REC.shots[RP.si++];for(const e of q.b)tracer(q.a,e,q.c,0)}
  while(RP.bi>=0&&RP.bi<REC.booms.length&&REC.booms[RP.bi].t<=RP.t){const q=REC.booms[RP.bi++];const b=booms.find(x=>x.life<=0)||booms[0];b.m.position.copy(q.p);b.life=.45;b.m.visible=true;burst(q.p,0xff9a2a,14,7);sfx.boom(.5)}
  while(RP.ki>=0&&RP.ki<REC.kills.length&&REC.kills[RP.ki].t<=RP.t){const q=REC.kills[RP.ki++];feed(q.a,q.b,q.head);if(q.mine)sfx.head()}
  // câmera de cinema atrás de você
  RP.ang+=dt*.18;const sy=Math.sin(me.yaw+.5*Math.sin(RP.ang)),cy=Math.cos(me.yaw+.5*Math.sin(RP.ang));
  const tgt=new T.Vector3(me.pos.x,me.pos.y+1.3,me.pos.z),cp=new T.Vector3(me.pos.x+sy*5,me.pos.y+3,me.pos.z+cy*5);
  const dir=cp.clone().sub(tgt),L=dir.length();dir.divideScalar(L);const hit=rayWorld(tgt,dir,L);if(hit<L)cp.copy(tgt).addScaledVector(dir,Math.max(.6,hit-.3));
  camera.position.lerp(cp,Math.min(1,dt*6));camera.lookAt(tgt);txt('rpTime',Math.max(0,Math.ceil(RP.t1-RP.t))+' s');
}

/* =================== HUD =================== */
const cache={};function txt(id,v){if(cache[id]!==v){cache[id]=v;$(id).textContent=v}}
let msgT=0,subT=0;
function banner(a,b,d){$('msg').textContent=a;$('msg').style.opacity=1;msgT=d||2;if(b)sub(b,d)}
function sub(t,d){$('sub').textContent=t;subT=d||1.5}
function feed(a,b,head,info,ta,tb){
  const f=$('feed'),el=document.createElement('div');
  if(info){el.textContent=a+' '+b}else{const x=document.createElement('span');x.textContent=a;if(teamMode()&&ta>=0)x.className=ta?'teamB':'teamR';const y=document.createElement('b');y.textContent=b;if(teamMode()&&tb>=0)y.className=tb?'teamB':'teamR';el.append(x,' eliminou ',y);if(head){const h=document.createElement('i');h.textContent=' · na cabeça';el.append(h)}}
  f.prepend(el);while(f.children.length>4)f.lastChild.remove();setTimeout(()=>el.remove(),3500);
}
const fmt=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(Math.floor(s%60)).padStart(2,'0');
function hud(){
  if(!mode)return;
  {const show_=me.zombie&&(prepT>0||(!me.alive&&$('load').classList.contains('show')));document.body.classList.toggle('zpick',!!show_);
   if(show_&&cache.zp!==S.ztype){cache.zp=S.ztype;for(const b of $('zpick').querySelectorAll('button'))b.classList.toggle('sel',b.dataset.z===S.ztype)}}
  document.body.classList.toggle('mpmode',mode==='mp');
  if(mode==='mp'){const pg=NET.host?0:Math.round(me.ping||0),k=NET.lost?'lost':pg;if(cache.pg!==k){cache.pg=k;const el=$('ping');el.textContent=NET.lost?'reconectando…':NET.host?'anfitrião':pg+' ms';el.className=NET.lost?'bad':NET.host||pg<90?'ok':pg<170?'mid':'bad'}}
  txt('money',shopMode()?'$ '+(me.money||0):'');
  drawMini();
  if(LOBBY)renderLobby();
  txt('prepTxt',prepT>0?'Preparação '+Math.ceil(prepT):'');document.body.classList.toggle('prep',prepT>0);
  if(prepT>0&&loadKind==='prep'&&$('load').classList.contains('show'))txt('loadTitle','Preparação · '+Math.ceil(prepT));
  $('hpf').style.transform='scaleX('+(me.hp/me.maxHp)+')';txt('hpt',String(Math.ceil(me.hp)));
  $('fuf').style.transform='scaleX('+(me.fuel/100)+')';
  {const ar=me.armor||0;document.body.classList.toggle('hasarmor',ar>0);if(ar>0){$('arf').style.transform='scaleX('+(ar/100)+')';txt('art',(me.helmet?'⛑ ':'')+Math.ceil(ar))}}
  if(mode==='training'||G.mode==='coop'){txt('t1','Onda '+Math.max(1,W.n));txt('t2',fmt(time));txt('t3',me.kills+(me.kills===1?' abate':' abates'))}
  else{
    if(roundMode()){txt('t1',TEAMN[0]+' '+TS[0]+' × '+TS[1]+' '+TEAMN[1]);txt('round',roundText())}
    else if(teamMode()){const mt=me.team===1?1:0;txt('t1',TEAMN[mt]+' '+TS[mt]+' × '+TS[1-mt]);}
    else txt('t1',G.mode==='x1'?'X1 · '+G.limit+' abates':arenaMode()?'Todos contra todos · '+G.limit:mode==='mp'?'Sala '+NET.code:'Todos contra todos');
    txt('t2',roundMode()?fmt(matchT):G.time?fmt(matchT):(mode==='mp'?'Sala '+NET.code:'sem tempo'));
    txt('t3','Você '+me.kills+(G.limit&&!teamMode()?'/'+G.limit:''));
    const list=fighters.slice().sort((a,b)=>b.kills-a.kills||a.deaths-b.deaths).slice(0,teamMode()?6:4);
    const key=list.map(f=>f.id+f.kills+f.team+(mode==='mp'?Math.round((f===me?me.ping:f.ping||0)/20):'')).join()+TS.join();
    if(cache.board!==key){cache.board=key;const b=$('board');b.textContent='';list.forEach((f,i)=>{const r=document.createElement('div');r.className=(f===me?'me ':'')+(teamMode()&&f.team>=0?(f.team?'tB':'tR'):'');const a=document.createElement('span');a.textContent=(i+1)+'. '+(f===me?'Você':f.name);const k=document.createElement('span');k.textContent=f.kills;if(mode==='mp'&&f.kind!=='bot'&&!(f.net&&f.net.bot)){const pg=document.createElement('small');const v=f===me?(NET.host?0:Math.round(me.ping||0)):(f.ping||0);pg.textContent=v?v+'ms':'';pg.className='pg';a.append(pg)}r.append(a,k);b.append(r)})}
  }
  if(me.cur==='prim'){const Wp=WEAP[me.prim];txt('wname',me.reload>0?'Recarregando…':(me.shield?'Escudo + ':'')+Wp.name);txt('ammo',String(me.mag));txt('res',me.res===Infinity?' / ∞':' / '+me.res)}
  else{txt('wname',me.zombie?(me.stun>0?'Atordoado':'Zumbi '+zt(me).name):(MELEE[me.mel]||MELEE.sword).name);txt('ammo','∞');txt('res','')}
  $('ammo').classList.toggle('low',me.cur==='prim'&&me.mag<=Math.ceil(WEAP[me.prim].mag/6));
  txt('gcount',me.zombie?(me.rockCd>0?String(Math.ceil(me.rockCd)):'✓'):String(nadeN(me)));
  txt('grenLbl',me.zombie?(me.zt==='cuspidor'?'Ácido':'Pedra'):(THROW[me.thr]||THROW.gren).name);ctl('gswap').hidden=me.zombie||!G.gren;
  {const k=slotOrder(me).join()+me.slot+me.main+me.sec+me.mel+me.zombie;if(cache.slots!==k){cache.slots=k;renderSlots()}}hotDraw();
  $('flashfx').style.opacity=Math.min(1,flashFx);{const bl=flashFx>0&&flashFx<1.05?Math.round(flashFx*8):0;if(bl!==cache.blur){cache.blur=bl;renderer.domElement.style.filter=bl?'blur('+bl+'px) saturate(.6)':''}}txt('skLbl',me.zombie?'Dash':'Clones');txt('skcd',me.zombie&&me.dashCd>0?String(Math.ceil(me.dashCd)):'');
  ctl('inspect').hidden=!(me.alive&&FPV.g&&FPV.g.visible&&!me.zombie&&!DRN.on);ctl('inspect').classList.toggle('on',INSP.on&&!INSP.stop);ctl('reload').hidden=me.zombie;ctl('swap').hidden=me.zombie;ctl('shop').classList.toggle('hide',!(mode&&prepT>0&&shopMode()&&me.alive&&!me.zombie||arenaShopOk()));
  $('infect').style.opacity=me.alive&&me.infect>0?(.45+Math.sin(time*4)*.15):0;document.body.classList.toggle('stun',me.alive&&me.stun>0);
  ctl('grenade').style.setProperty('--p',me.zombie?me.rockCd/(me.zt==='cuspidor'?2.5:4):nadeN(me)===0?1-me.gRegen/12:0);ctl('grenade').hidden=!G.gren&&!me.zombie;
  {const rw=me.rewards&&me.rewards[0];ctl('streak').hidden=!rw||!me.alive;if(rw)txt('stkLbl',REWN[rw]);txt('radarTxt',me.radarT>0?'Radar '+Math.ceil(me.radarT)+' s':'')}
  ctl('crouch').classList.toggle('on',me.stance===1);ctl('prone').classList.toggle('on',me.stance===2);
  const sk=ctl('skill');sk.hidden=!SKILLS&&!me.zombie;
  const ndp=me.alive&&!bombAction(me)?nearDrop(me):null;const ba=bombAction(me)||(ndp?'Pegar '+dropName(ndp):null)||(me.alive?vehLabel(me):null),it=me.alive&&!ba?nearInter(me):null,ac=ctl('action');ac.classList.toggle('hide',!it&&!ba);if(ba||it)txt('actLbl',ba||it.label);
  ac.style.setProperty('--p',ba==='Plantar'?BOMB.pp:ba==='Desarmar'&&BOMB.dBy===me.id?BOMB.dp:0);ac.classList.toggle('bomb',ba==='Plantar'||ba==='Desarmar');
  const sc=ctl('scope');sc.classList.toggle('hide',!(me.cur==='prim'&&(WEAP[me.prim].scope||WEAP[me.prim].ads)));sc.classList.toggle('on',me.zoom);txt('scLbl',WEAP[me.prim].scope?(me.zoom?(me.zLv===2?'Zoom 2':'Zoom 1'):'Mira'):'Mira');
  $('hurt').style.opacity=hurtFx*.9;
  document.body.classList.toggle('angel',me.alive&&me.protect>0);
  const c=$('cross');c.classList.toggle('hit',hitT>0);c.classList.toggle('head',headT>0);c.classList.toggle('sword',me.cur==='sword');
}

/* =================== progresso: nível, moedas, loja, missões =================== */
const CHAR_INFO={
  ninja:{ab:'Ágil: corre 6% mais rápido',fx:{spd:1.06}},recruta:{ab:'Sem habilidade',fx:{}},soldado:{ab:'Resistente: +15 de vida',fx:{hp:15}},
  operario:{gold:1200,ab:'Construtor: começa com colete leve',fx:{armor:50}},mercenario:{gold:1500,ab:'Mira firme: tiros 6% mais fortes',fx:{dmg:1.06}},
  hazmat:{gold:1500,ab:'Traje: não leva dano de fogo nem ácido',fx:{immune:1}},leo:{gold:1800,ab:'Piloto: o voo dura 50% mais',fx:{fuel:1.5}},
  agente:{gold:2000,ab:'Mãos rápidas: recarrega 20% mais rápido',fx:{rel:.8}},cavaleiro:{gold:2000,ab:'Espadachim: corpo a corpo 35% mais forte',fx:{mel:1.35}},
  alien:{ab:'Gravidade baixa: pula 25% mais alto',fx:{jump:1.25}},robozinho:{dia:40,ab:'Explosivo: +1 granada',fx:{nade:1}},
  ana:{dia:60,ab:'Médica: recupera vida 60% mais rápido',fx:{regen:1.6}},robo:{dia:80,ab:'Blindado: +25 de vida',fx:{hp:25}},
  sold1:{lvl:1,ab:'Personagem inicial do lado azul',fx:{}},sold2:{lvl:15,ab:'+15 de vida e corre 3% mais',fx:{hp:15,spd:1.03}},
  sold3:{lvl:30,ab:'+20 de vida e recarrega 10% mais rápido',fx:{hp:20,rel:.9}},sold4:{lvl:60,ab:'+25 de vida, corre 5% mais e recarrega 10% mais rápido',fx:{hp:25,spd:1.05,rel:.9}},
  sold5:{lvl:100,ab:'+30 de vida, corre 6% mais, recarrega 15% mais rápido e tiros 5% mais fortes',fx:{hp:30,spd:1.06,rel:.85,dmg:1.05}},
  alien1:{lvl:1,ab:'Personagem inicial do lado vermelho',fx:{}},alien2:{lvl:15,ab:'+15 de vida e corre 3% mais',fx:{hp:15,spd:1.03}},
  alien3:{lvl:30,ab:'+20 de vida e recarrega 10% mais rápido',fx:{hp:20,rel:.9}},alien4:{lvl:60,ab:'+25 de vida, corre 5% mais e recarrega 10% mais rápido',fx:{hp:25,spd:1.05,rel:.9}},
  alien5:{lvl:100,ab:'+30 de vida, corre 6% mais, recarrega 15% mais rápido e tiros 5% mais fortes',fx:{hp:30,spd:1.06,rel:.85,dmg:1.05}}
};
const FREE_CHARS=['sold1','alien1'];
const WINGS={anjo:{n:'Asas de anjo',gold:2500},morcego:{n:'Asas de morcego',gold:2500},jato:{n:'Asas a jato',dia:50},neon:{n:'Asas de neon',dia:80},fogo:{n:'Asas de fogo',dia:120}};
const HATS={bone:{n:'Boné',gold:600},antena:{n:'Antena',gold:800},cartola:{n:'Cartola',gold:900},orelhas:{n:'Orelhas de gato',gold:900},moicano:{n:'Moicano',gold:1200},chifres:{n:'Chifres',gold:1500},aureola:{n:'Auréola',dia:30},coroa:{n:'Coroa',dia:60}};
const SWORDS={ciano:{n:'Ciano',c:0x39e6ff},vermelha:{n:'Vermelha',c:0xff3030,gold:800},verde:{n:'Verde',c:0x3aff6a,gold:800},branca:{n:'Branca',c:0xffffff,gold:1000},roxa:{n:'Roxa',c:0xb05aff,gold:1200},dourada:{n:'Dourada',c:0xffc93a,dia:25},arco:{n:'Arco-íris',c:0xff3030,dia:60,rainbow:1}};
const TIERS=['Comum','Raro','Épico','Lendário'],TIER_PRICE=[{gold:600},{gold:1800},{dia:30},{dia:80}],TIER_COL=['#cfd8dc','#5bb8ff','#b18cff','#ffbf3c'];
const PERKS={velo:{n:'Corredor',d:v=>'corre '+Math.round(v*100)+'% mais rápido',lv:[.04,.07,.1,.14]},vida:{n:'Pele dura',d:v=>'+'+v+' de vida',lv:[8,15,22,30]},
  recarga:{n:'Mãos rápidas',d:v=>'recarrega '+Math.round((1-v)*100)+'% mais rápido',lv:[.9,.82,.74,.65]},pulo:{n:'Mola',d:v=>'pula '+Math.round((v-1)*100)+'% mais alto',lv:[1.08,1.15,1.22,1.3]},
  regen:{n:'Regeneração',d:v=>'recupera vida '+Math.round((v-1)*100)+'% mais rápido',lv:[1.25,1.5,1.8,2.2]},mira:{n:'Mão firme',d:v=>'tiro espalha '+Math.round((1-v)*100)+'% menos',lv:[.92,.85,.78,.7]},
  gran:{n:'Granadeiro',d:v=>'+'+v+' granada'+(v>1?'s':''),lv:[1,1,2,2]}};
const PDEF={lvl:1,xp:0,gold:300,dia:20,av:'',games:0,wins:0,kills:0,own:{chars:[],wing:[],hat:[],sword:['ciano'],perks:{}},eq:{wing:'',hat:'',sword:'ciano',perks:['','']},daily:null};
const P=S.prof=Object.assign(copy(PDEF),S.prof||{});P.own=Object.assign(copy(PDEF.own),P.own||{});P.eq=Object.assign(copy(PDEF.eq),P.eq||{});
const xpNeed=l=>200+l*40;
const charName=id=>CHARS[id]?CHARS[id].name:(CHAR_INFO[id]&&CHAR_INFO[id].name)||id;
function charOwned(id){if(!PLAY_CHARS.includes(id))return false;const ci=CHAR_INFO[id];if(!CHARS[id]||id==='zumbi')return false;if(FREE_CHARS.includes(id)||P.own.chars.includes(id))return true;if(ci&&ci.lvl)return P.lvl>=ci.lvl;return !ci}
if(!charOwned(S.char))S.char='sold1';if(!charOwned(S.charR))S.charR='alien1';
if(!PLAY_CHARS.includes(S.charX1)||!charOwned(S.charX1))S.charX1=S.char;
function canPay(o){return o.dia?P.dia>=o.dia:P.gold>=(o.gold||0)}
function pay(o){if(!canPay(o))return false;if(o.dia)P.dia-=o.dia;else P.gold-=(o.gold||0);save();return true}
const priceTxt=o=>o.dia?'◆ '+o.dia:o.gold?'● '+o.gold:'Grátis';
function addXP(n){
  P.xp+=n;const ups=[];while(P.xp>=xpNeed(P.lvl)){P.xp-=xpNeed(P.lvl);P.lvl++;P.dia+=5;P.gold+=100;ups.push(P.lvl)}
  const unl=[];for(const l of ups)for(const id in CHAR_INFO)if(CHAR_INFO[id].lvl===l)unl.push(charName(id)+(CHAR_INFO[id].soon?' (em breve)':''));
  save();return {ups,unl};
}
// efeitos do personagem e das habilidades equipadas
function myFx(){
  const fx={hp:0,spd:1,rel:1,jump:1,regen:1,dmg:1,mel:1,immune:0,nade:0,armor:0,fuel:1,spr:1};const ci=CHAR_INFO[me.char]||CHAR_INFO[baseChar()];
  if(ci&&ci.fx)for(const k in ci.fx){if(k==='hp'||k==='nade'||k==='armor'||k==='immune')fx[k]+=ci.fx[k];else fx[k]*=ci.fx[k]}
  for(const k of P.eq.perks){const t=P.own.perks[k];if(t==null||!PERKS[k])continue;const v=PERKS[k].lv[t];
    if(k==='velo')fx.spd*=1+v;else if(k==='vida')fx.hp+=v;else if(k==='recarga')fx.rel*=v;else if(k==='pulo')fx.jump*=v;else if(k==='regen')fx.regen*=v;else if(k==='mira')fx.spr*=v;else if(k==='gran')fx.nade+=v}
  return fx;
}
function applyFx(f){
  if(f!==me||f.zombie){f.fx=null;return}const fx=myFx();f.fx=fx;f.maxHp=100+fx.hp;f.hp=f.maxHp;f.jumpV=7.9*fx.jump;
  if(fx.armor&&(f.armor||0)<fx.armor)f.armor=fx.armor;if(fx.nade&&f.nades&&G.gren)f.nades.gren=(f.nades.gren|0)+fx.nade;
}
/* ---- missões diárias ---- */
const MPOOL=[{id:'kill',t:'Elimine {n} inimigos',n:[8,15,25]},{id:'head',t:'Acerte {n} tiros na cabeça',n:[3,6,10]},{id:'play',t:'Jogue {n} partidas',n:[2,3,4]},
  {id:'win',t:'Vença {n} partida(s)',n:[1,2,3]},{id:'gren',t:'Lance {n} granadas',n:[4,8,12]},{id:'zomb',t:'Derrote {n} inimigos no treino',n:[15,30,50]},
  {id:'bomb',t:'Plante ou desarme {n} bomba(s)',n:[1,2,3]},{id:'flag',t:'Capture {n} bandeira(s)',n:[1,2,3]}];
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
function daily(){
  if(!P.daily||P.daily.day!==today()){const pool=MPOOL.slice().sort(()=>Math.random()-.5).slice(0,3);
    P.daily={day:today(),bonus:false,list:pool.map((m,i)=>{const k=Math.floor(Math.random()*3);return {id:m.id,goal:m.n[k],prog:0,claimed:false,xp:[150,250,400][k],gold:[80,140,220][k]}})};save()}
  return P.daily;
}
function missionEvent(id,n){
  if(mode==='editor')return;const D=daily();let done=false;for(const m of D.list){if(m.id!==id||m.prog>=m.goal)continue;m.prog=Math.min(m.goal,m.prog+(n||1));if(m.prog>=m.goal)done=true}
  save();if(done){sub('Missão diária concluída! Receba no menu.',2.2);tone(900,1500,.25,.08,'triangle')}
}
const missText=m=>MPOOL.find(q=>q.id===m.id).t.replace('{n}',m.goal);
/* ---- recompensa no fim da partida ---- */
function matchReward(win,extra){
  if(mode==='editor'||!me.joined&&mode!=='training')return '';P.games++;if(win)P.wins++;P.kills+=me.kills;missionEvent('play');if(win)missionEvent('win');
  const xp=Math.round(50+me.kills*15+(win?100:0)+(extra||0)),gold=Math.round(40+me.kills*5+(win?60:0));P.gold+=gold;const r=addXP(xp);
  let t='+'+xp+' XP · +'+gold+' de ouro';if(r.ups.length)t+=' · Subiu para o nível '+P.lvl+'! (+◆ '+5*r.ups.length+')';if(r.unl.length)t+=' · Liberado: '+r.unl.join(', ');
  return t;
}
/* ---- itens no boneco: asas, chapéus e cor da espada ---- */
function cosWing(k){
  const g=new T.Group();if(!k)return g;
  if(k==='anjo'){const m=M(0xffffff,{roughness:.7});for(const s of [-1,1])for(let i=0;i<5;i++){const f=new T.Mesh(boxGeo(.14,.95-i*.13,.04),m);f.position.set(s*(.22+i*.14),.28-i*.06,0);f.rotation.z=s*(.45+i*.2);g.add(f)}}
  else if(k==='morcego'){const sh=new T.Shape();sh.moveTo(0,0);sh.lineTo(.9,.55);sh.lineTo(.75,.1);sh.lineTo(.95,-.15);sh.lineTo(.55,-.2);sh.lineTo(.4,-.45);sh.lineTo(.1,-.2);sh.lineTo(0,0);
    const geo=new T.ShapeGeometry(sh),m=M(0x3a1a4a,{side:T.DoubleSide,roughness:.6});for(const s of [-1,1]){const w=new T.Mesh(geo,m);w.scale.x=s;w.position.x=s*.12;g.add(w)}}
  else if(k==='jato'){const m=M(0x8c959c,{metalness:.7,roughness:.3});for(const s of [-1,1]){const w=new T.Mesh(boxGeo(.9,.12,.4),m);w.position.set(s*.55,.1,0);w.rotation.z=s*.25;g.add(w);
    const j=new T.Mesh(new T.CylinderGeometry(.08,.1,.3,10),M(0x2b2f36));j.position.set(s*.9,0,.05);g.add(j);const fl=new T.Mesh(new T.ConeGeometry(.08,.35,8),Basic(0x6fe6ff,Object.assign({opacity:.8},ADD)));fl.position.set(s*.9,-.3,.05);fl.rotation.x=Math.PI;fl.userData.flick=1;g.add(fl)}}
  else if(k==='neon'||k==='fogo'){const col=k==='neon'?0x39e6ff:0xff7a1a,m=Basic(col,Object.assign({opacity:.75},ADD));for(const s of [-1,1])for(let i=0;i<4;i++){const f=new T.Mesh(k==='fogo'?new T.ConeGeometry(.12,.9-i*.15,6):boxGeo(.06,.95-i*.15,.06),m);f.position.set(s*(.22+i*.16),.25-i*.05,0);f.rotation.z=s*(.5+i*.22);if(k==='fogo')f.userData.flick=1;g.add(f)}}
  return g;
}
function cosHat(k){
  const g=new T.Group();if(!k)return g;
  if(k==='coroa'){const c=new T.Mesh(new T.CylinderGeometry(.3,.26,.26,7,1,true),M(0xffd23a,{metalness:.7,roughness:.3,side:T.DoubleSide,emissive:0x6a4a00}));c.position.y=.13;g.add(c)}
  else if(k==='bone'){const c=new T.Mesh(new T.SphereGeometry(.34,14,8,0,Math.PI*2,0,Math.PI/2),M(0xc0392b));g.add(c);const v=new T.Mesh(boxGeo(.42,.04,.3),M(0xc0392b));v.position.set(0,.02,-.38);g.add(v)}
  else if(k==='cartola'){const a=new T.Mesh(new T.CylinderGeometry(.42,.42,.04,16),M(0x15171c));g.add(a);const b=new T.Mesh(new T.CylinderGeometry(.26,.26,.5,16),M(0x15171c));b.position.y=.27;g.add(b);const r=new T.Mesh(new T.CylinderGeometry(.265,.265,.08,16),M(0xc0392b));r.position.y=.08;g.add(r)}
  else if(k==='orelhas'||k==='chifres'){const m=k==='orelhas'?M(0xff8ac8):M(0xe8e0c8,{roughness:.5});for(const s of [-1,1]){const e=new T.Mesh(new T.ConeGeometry(k==='orelhas'?.12:.08,.32,k==='orelhas'?4:10),m);e.position.set(s*.22,.12,0);e.rotation.z=-s*(k==='orelhas'?.3:.6);g.add(e)}}
  else if(k==='antena'){const a=new T.Mesh(new T.CylinderGeometry(.015,.015,.5,6),M(0x8c959c));a.position.y=.25;g.add(a);const b=new T.Mesh(new T.SphereGeometry(.07,10,8),Basic(0xff3a3a));b.position.y=.52;b.userData.flick=1;g.add(b)}
  else if(k==='aureola'){const r=new T.Mesh(new T.TorusGeometry(.3,.035,8,28),Basic(0xffe680,Object.assign({opacity:.9},ADD)));r.rotation.x=Math.PI/2;r.position.y=.25;g.add(r)}
  else if(k==='moicano'){const m=M(0xff3ad1);for(let i=0;i<5;i++){const b=new T.Mesh(boxGeo(.06,.22-Math.abs(i-2)*.03,.12),m);b.position.set(0,.08,-.25+i*.12);g.add(b)}}
  return g;
}
function cosKey(f){return (f.wing||'')+'|'+(f.hat||'')+'|'+(f.swordC||'')}
function applyCos(f){
  const h=f.model;if(!h)return;if(h.cos){h.cos.parent&&h.cos.parent.remove(h.cos);h.cos=null}if(h.cosX){for(const o of h.cosX)o.parent&&o.parent.remove(o);h.cosX=null}
  const C=CHARS[f.char]||{},H=C.height||2.02;const g=new T.Group();
  if(!f.zombie){const w=cosWing(f.wing);w.position.set(0,H*.56,.3);g.add(w);const hat=cosHat(f.hat);hat.position.y=H-.08;g.add(hat);
    if(h.type==='rig'&&h.socks){if(h.socks.hat){hat.position.set(0,0,0);h.socks.hat.add(hat)}if(h.socks.wing){w.position.set(0,0,0);h.socks.wing.add(w)}h.cosX=[hat,w]}}
  (h.body||h.g).add(g);h.cos=g;
  const sw=SWORDS[f.swordC]||SWORDS.ciano;if(h.blade){h.blade.material.color.setHex(sw.c);h.blade.userData.rainbow=!!sw.rainbow}
}
function myCos(){for(const f of [me,twin]){f.wing=P.eq.wing||'';f.hat=P.eq.hat||'';f.swordC=P.eq.sword||'ciano';applyCos(f)}}
/* ---- telas do menu ---- */
function avImg(id){return 'img/char_'+(CHARS[id]?id:'ninja')+'.png'}
function renderTop(){
  const D=daily(),ready=D.list.filter(m=>m.prog>=m.goal&&!m.claimed).length+(D.list.every(m=>m.claimed)&&!D.bonus?1:0);
  $('mAv').src=avImg(P.av||baseChar());$('mName').textContent=S.name;$('mLvl').textContent='Nível '+P.lvl+' · '+P.xp+'/'+xpNeed(P.lvl)+' XP';$('mXp').style.width=Math.round(P.xp/xpNeed(P.lvl)*100)+'%';
  $('mGold').textContent=P.gold;$('mDia').textContent=P.dia;$('mMissN').textContent=ready?String(ready):'';
  {const x=homeX(),c=x?S.charX1:S.char;$('chName').textContent=CHARS[c].name;$('mAbil').textContent=(CHAR_INFO[c]||{}).ab||'';const em=document.querySelector('.chpick.b em');if(em)em.textContent=x?'X1 · '+(sideOf(c)==='r'?'alienígena':'soldado'):'Lado azul'}$('chNameR').textContent=CHARS[S.charR].name;$('mAbilR').textContent=(CHAR_INFO[S.charR]||{}).ab||'';
}
function openPanel(id){show(id);({pProf:renderProf,pMiss:renderMiss,pChars:renderChars,pShop:renderShop,pBag:renderBag,pLooks:renderLooks}[id]||(()=>{}))()}
function renderProf(){
  $('pAv').src=avImg(P.av||baseChar());$('pname').value=S.name;
  $('pStats').textContent='Nível '+P.lvl+' · '+P.games+' partidas · '+P.wins+' vitórias · '+P.kills+' abates';$('pXp').style.width=Math.round(P.xp/xpNeed(P.lvl)*100)+'%';$('pXpT').textContent=P.xp+' de '+xpNeed(P.lvl)+' XP para o nível '+(P.lvl+1);
  const g=$('pAvGrid');g.textContent='';for(const id of CHAR_IDS){if(!charOwned(id))continue;const b=document.createElement('button');b.type='button';b.className=(P.av||S.char)===id?'sel':'';const im=document.createElement('img');im.src=avImg(id);im.alt='';b.append(im);
    b.addEventListener('click',()=>{P.av=id;save();renderProf();renderTop()});g.append(b)}
}
function renderMiss(){
  const D=daily(),el=$('pMissL');el.textContent='';$('pMissT').textContent='Novas missões todo dia. Complete as 3 para ganhar um bônus de ◆ 15.';
  for(const m of D.list){const r=document.createElement('div');r.className='mrow'+(m.claimed?' done':'');const t=document.createElement('div');t.innerHTML='';const b_=document.createElement('b');b_.textContent=missText(m);const s_=document.createElement('small');s_.textContent='+'+m.xp+' XP · +'+m.gold+' de ouro';
    const bar=document.createElement('i');bar.className='xpbar';const fi=document.createElement('i');fi.style.width=Math.round(m.prog/m.goal*100)+'%';bar.append(fi);const pr=document.createElement('span');pr.textContent=m.prog+'/'+m.goal;t.append(b_,s_,bar,pr);
    const btn=document.createElement('button');btn.type='button';btn.className='btn'+(m.prog>=m.goal&&!m.claimed?'':' g');btn.textContent=m.claimed?'Recebido':m.prog>=m.goal?'Receber':'Em andamento';btn.disabled=m.claimed||m.prog<m.goal;
    btn.addEventListener('click',()=>{if(m.claimed||m.prog<m.goal)return;m.claimed=true;P.gold+=m.gold;const r_=addXP(m.xp);sfx.pick();if(r_.ups.length)banner('Nível '+P.lvl+'!',r_.unl.length?'Liberado: '+r_.unl.join(', '):'+◆ 5',3);renderMiss();renderTop()});
    r.append(t,btn);el.append(r)}
  if(D.list.every(m=>m.claimed)){const b=document.createElement('button');b.type='button';b.className='btn';b.textContent=D.bonus?'Bônus recebido':'Receber bônus: ◆ 15';b.disabled=D.bonus;b.addEventListener('click',()=>{if(D.bonus)return;D.bonus=true;P.dia+=15;save();sfx.pick();renderMiss();renderTop()});el.append(b)}
}
function renderChars(){
  const g=$('pCharsG');g.textContent='';
  const ids=PLAY_CHARS.slice();
  ids.sort((a,b)=>(sideOf(a)>sideOf(b))-(sideOf(a)<sideOf(b)));
  for(const id of ids){const ci=CHAR_INFO[id]||{},own=charOwned(id),using=homeX()?S.charX1===id:S.char===id||S.charR===id,b=document.createElement('div');b.className='ccard'+(using?' sel':'')+(own?'':' lock')+' side'+sideOf(id);
    const im=document.createElement('img');im.alt='';im.src=avImg(id);if(!CHARS[id])im.style.filter='brightness(0)';const sdl=document.createElement('em');sdl.className='tier';sdl.textContent=sideOf(id)==='r'?'Lado vermelho':'Lado azul';sdl.style.color=sideOf(id)==='r'?'#ff6b5b':'#5bb8ff';const n=document.createElement('b');n.textContent=charName(id);const d=document.createElement('small');d.textContent=ci.soon?'Chega em breve':ci.ab||'';
    const btn=document.createElement('button');btn.type='button';btn.className='btn sm'+(using?' g':'');
    if(ci.soon){btn.textContent='Nível '+ci.lvl;btn.disabled=true}
    else if(own){btn.textContent=using?'Usando':'Usar';btn.addEventListener('click',()=>{useChar(id);renderChars()})}
    else if(ci.lvl){btn.textContent='Libera no nível '+ci.lvl;btn.disabled=true}
    else{btn.textContent='Comprar '+priceTxt(ci);btn.addEventListener('click',()=>{if(!pay(ci)){sub('Moedas insuficientes',1.4);return}P.own.chars.push(id);save();sfx.pick();useChar(id);me.char=id;rebuildModel(me);renderChars();renderTop()})}
    b.append(im,sdl,n,d,btn);g.append(b)}
}
let shopTab='wing';
function renderShop(){
  const tabs=$('pShopT');tabs.textContent='';for(const [k,l] of [['wing','Asas'],['hat','Cabeças'],['sword','Espadas'],['perk','Habilidades']]){const b=document.createElement('button');b.type='button';b.textContent=l;if(shopTab===k)b.className='sel';b.addEventListener('click',()=>{shopTab=k;renderShop()});tabs.append(b)}
  const g=$('pShopG');g.textContent='';$('pShopH').textContent=shopTab==='perk'?'Cada compra melhora a habilidade: Comum, Raro, Épico e Lendário. Coloque na Mochila para usar.':'Depois de comprar, coloque no Visual.';
  if(shopTab==='perk'){for(const k in PERKS){const p=PERKS[k],t=P.own.perks[k],next=t==null?0:t+1,c=document.createElement('div');c.className='ccard';
      const n=document.createElement('b');n.textContent=p.n;const r=document.createElement('em');r.className='tier';r.textContent=t==null?'Não tem':TIERS[t];r.style.color=t==null?'#9bb':TIER_COL[t];
      const d=document.createElement('small');d.textContent=t==null?'Comum: '+p.d(p.lv[0]):next<4?TIERS[next]+': '+p.d(p.lv[next]):'Máximo: '+p.d(p.lv[3]);
      const btn=document.createElement('button');btn.type='button';btn.className='btn sm';if(next>=4){btn.textContent='Máximo';btn.disabled=true}else{btn.textContent=(t==null?'Comprar ':'Melhorar ')+priceTxt(TIER_PRICE[next]);
        btn.addEventListener('click',()=>{if(!pay(TIER_PRICE[next])){sub('Moedas insuficientes',1.4);return}P.own.perks[k]=next;save();sfx.pick();renderShop();renderTop()})}
      c.append(n,r,d,btn);g.append(c)}return}
  const T_=shopTab==='wing'?WINGS:shopTab==='hat'?HATS:SWORDS;
  for(const k in T_){const it=T_[k],own=P.own[shopTab].includes(k)||(shopTab==='sword'&&k==='ciano'),c=document.createElement('div');c.className='ccard';
    const sw=document.createElement('i');sw.className='swatch';sw.style.background=shopTab==='sword'?'#'+it.c.toString(16).padStart(6,'0'):'#2b3a40';sw.textContent=shopTab==='sword'?'':it.n[0];
    const n=document.createElement('b');n.textContent=it.n;const btn=document.createElement('button');btn.type='button';btn.className='btn sm'+(own?' g':'');
    if(own){btn.textContent='Já é seu';btn.disabled=true}else{btn.textContent='Comprar '+priceTxt(it);btn.addEventListener('click',()=>{if(!pay(it)){sub('Moedas insuficientes',1.4);return}P.own[shopTab].push(k);save();sfx.pick();renderShop();renderTop()})}
    c.append(sw,n,btn);g.append(c)}
}
function renderBag(){
  const sl=$('pBagSlots');sl.textContent='';P.eq.perks.forEach((k,i)=>{const d=document.createElement('div');d.className='bslot';d.textContent=k&&PERKS[k]?PERKS[k].n+' · '+TIERS[P.own.perks[k]]:'Espaço vazio';if(k&&PERKS[k])d.style.borderColor=TIER_COL[P.own.perks[k]];sl.append(d)});
  const g=$('pBagG');g.textContent='';const owned=Object.keys(P.own.perks).filter(k=>PERKS[k]);
  if(!owned.length){const p=document.createElement('p');p.className='whint';p.textContent='Você ainda não tem habilidades. Compre na Loja.';g.append(p)}
  for(const k of owned){const t=P.own.perks[k],on=P.eq.perks.includes(k),c=document.createElement('div');c.className='ccard'+(on?' sel':'');const n=document.createElement('b');n.textContent=PERKS[k].n;const r=document.createElement('em');r.className='tier';r.textContent=TIERS[t];r.style.color=TIER_COL[t];
    const d=document.createElement('small');d.textContent=PERKS[k].d(PERKS[k].lv[t]);const btn=document.createElement('button');btn.type='button';btn.className='btn sm'+(on?' g':'');btn.textContent=on?'Tirar':'Usar';
    btn.addEventListener('click',()=>{if(on)P.eq.perks[P.eq.perks.indexOf(k)]='';else{const i=P.eq.perks.indexOf('');if(i<0){sub('Os 2 espaços estão ocupados. Tire uma primeiro.',1.6);return}P.eq.perks[i]=k}save();renderBag()});
    c.append(n,r,d,btn);g.append(c)}
}
let looksTab='wing';
function renderLooks(){
  const tabs=$('pLooksT');tabs.textContent='';for(const [k,l] of [['wing','Asas'],['hat','Cabeça'],['sword','Espada'],['cor','Cores']]){const b=document.createElement('button');b.type='button';b.textContent=l;if(looksTab===k)b.className='sel';b.addEventListener('click',()=>{looksTab=k;renderLooks()});tabs.append(b)}
  $('lkTint').style.display=$('lkGun').style.display=looksTab==='cor'?'':'none';const box_=$('pLooksB');box_.textContent='';if(looksTab==='cor'){syncSkin();return}
  const T_=looksTab==='wing'?WINGS:looksTab==='hat'?HATS:SWORDS,list=looksTab==='sword'?Object.keys(SWORDS).filter(k=>k==='ciano'||P.own.sword.includes(k)):[''].concat(P.own[looksTab]);
  const g=document.createElement('div');g.className='cgrid';
  for(const k of list){const it=k?T_[k]:{n:'Nenhum'},on=(P.eq[looksTab]||'')===k,c=document.createElement('button');c.type='button';c.className='ccard'+(on?' sel':'');const n=document.createElement('b');n.textContent=it.n;c.append(n);
    c.addEventListener('click',()=>{P.eq[looksTab]=k;save();myCos();renderLooks()});g.append(c)}
  const more=document.createElement('p');more.className='whint';more.textContent='Mais itens na Loja.';box_.append(g,more);
}
{
  const homeSync=()=>{const b=homeB(),x=homeX();$('mModeSel').innerHTML='<em>Modo</em><b>'+(x?'X1':b?'Plante a Bomba':'Outros modos')+'</b><i>⇅</i>';$('mEquip').style.display=b||x?'':'none';document.body.classList.toggle('homebomba',b);document.body.classList.toggle('homex1',x);menuModels();renderTop()};
  $('mModeSel').addEventListener('click',()=>{S.home=homeX()?'outros':homeB()?'x1':'bomba';save();homeSync()});homeSync();
  $('mEquip').addEventListener('click',()=>{startGesture();openEquip()});$('equipBack').addEventListener('click',equipBack);
  $('clsGo').addEventListener('click',clsDone);
  $('mPlay').addEventListener('click',()=>{startGesture();if(homeX()){openX1();return}show(homeB()?'pBomb':'pPlay')});
  $('pbTreino').addEventListener('click',()=>{S.cfg.mode='mmb';if(!mapsFor('mmb').includes(S.cfg.map))S.cfg.map='vespera';save();openSetup(false,'treino');$('setupTitle').textContent='Treino · mata-mata estilo bomba'});
  $('pbSalas').addEventListener('click',openRooms);$('mpRooms').addEventListener('click',openRooms);
  $('pbCampo').addEventListener('click',()=>{startGesture();startCampo()});
  $('pbBack').addEventListener('click',()=>show('menu'));
  $('rmNew').addEventListener('click',()=>{if(S.roomPub===undefined){S.roomPub=true;save()}openSetup(true,homeX()?'x1':'sala')});$('rmCode').addEventListener('keydown',e=>{if(e.key==='Enter')$('rmJoin').click()});
  $('rmScan').addEventListener('click',roomRefresh);$('rmJoin').addEventListener('click',()=>{const c=$('rmCode').value;show('mp');netJoin(c)});$('rmBack').addEventListener('click',()=>{if(homeX())openX1();else if(homeB())show('pBomb');else openMP()});
  $('mCampo').addEventListener('click',()=>{startGesture();startCampo()});
  $('cbAdd').addEventListener('click',()=>dummyAdd(false));$('cbAlly').addEventListener('click',()=>dummyAdd(true));$('cbDel').addEventListener('click',()=>dummyRemove(false));$('cbAll').addEventListener('click',()=>dummyRemove(true));
  $('cbW').addEventListener('click',()=>openLoad('campo'));$('cbI').addEventListener('click',openCampoItems);$('campoItBack').addEventListener('click',()=>{hideAll();paused=false});
  const cbSync=()=>{$('cbAH').textContent='Vida do aliado: '+(S.allyHp||40);$('cbCr').textContent='Boneco: '+(S.dumCr?'agachado':'em pé');$('cbAr').textContent=['Sem colete','Com colete','Colete + capacete'][dumArm()];$('cbDie').textContent='Morte: '+(S.dumDeath?'ligada':'desligada');$('cbShoot').textContent='Bonecos atiram: '+(S.dumShoot?'sim':'não');$('cbSide').textContent='Lado: '+(S.campoSide==='b'?'Soldado':'Alien');$('cbAnim').textContent='Animação+: '+(!rigOn()?'desligada (animação velha)':S.animPlus!==false?'ligada':'desligada');$('cbAnim').classList.toggle('off',!apOn())};cbSync();
  $('cbCr').addEventListener('click',()=>{S.dumCr=!S.dumCr;save();cbSync()});
  $('cbDown').addEventListener('click',dummyDown);
  $('cbAH').addEventListener('click',()=>{const L=[20,40,70,100];S.allyHp=L[(L.indexOf(S.allyHp||40)+1)%L.length];save();cbSync();for(const f of fighters)if(f.ally){f.hp=S.allyHp;dummyLabel(f)}});$('cbAr').addEventListener('click',()=>{S.dumArmor=(dumArm()+1)%3;save();cbSync();for(const f of fighters)if(f.dummy)dumGear(f)});
  $('cbDie').addEventListener('click',()=>{S.dumDeath=!S.dumDeath;save();cbSync();sub(S.dumDeath?'Morte ligada: bonecos e aliados podem morrer (uma granada derruba o aliado)':'Morte desligada: bonecos imortais',2.2)});
  $('cbShoot').addEventListener('click',()=>{S.dumShoot=!S.dumShoot;save();cbSync()});
  $('cbSide').addEventListener('click',()=>{campoSwap();cbSync()});
  $('cbAnim').addEventListener('click',()=>{S.animPlus=S.animPlus===false;save();for(const id in CHARS)apClothSet(CHARS[id]);cbSync();sub(S.animPlus?'Animação+ ligada: pé no chão, reação ao tiro, inclinar na curva, aterrissagem e capa balançando':'Animação+ desligada (animação de antes, para comparar)',2.4)});
  $('cbFold').addEventListener('click',()=>{document.body.classList.toggle('cbfold');$('cbFold').textContent=document.body.classList.contains('cbfold')?'Treino ▾':'Treino ▴'});
  for(const id of ['cbDown','cbAH','cbAdd','cbAlly','cbDel','cbAll','cbW','cbI','cbCr','cbAr','cbDie','cbShoot','cbSide','cbAnim','cbFold'])$(id).addEventListener('pointerdown',e=>e.stopPropagation());
  $('mProf').addEventListener('click',()=>openPanel('pProf'));$('mMiss').addEventListener('click',()=>openPanel('pMiss'));$('mChars').addEventListener('click',()=>openPanel('pChars'));
  $('mShop').addEventListener('click',()=>openPanel('pShop'));$('mBag').addEventListener('click',()=>openPanel('pBag'));$('mLooks').addEventListener('click',()=>openPanel('pLooks'));
  for(const b of document.querySelectorAll('.pback'))b.addEventListener('click',()=>{renderTop();show('menu')});
}

/* =================== telas e fluxo =================== */
/* ---------- minimapa ---------- */
const MM={c:null,key:'',cv:null,sc:8,big:false,vis:new Map(),visT:0,bt:0};
function mmStatic(){
  if(mapName==='ruptura'&&rupMM())return;
  if(mapName==='vespera'&&window.VESPERA_DATA){const fl=vFloor(me.pos.y),k='vespera|'+fl;if(MM.key===k&&MM.cv)return;MM.key=k;const D=window.VESPERA_DATA,[C,X0,Z0,NX,NZ]=D.grid,sc=MM.sc,cv=MM.cv||document.createElement('canvas');cv.width=Math.ceil(BOUNDS.x*2*sc);cv.height=Math.ceil(BOUNDS.z*2*sc);MM.cv=cv;const c=cv.getContext('2d');c.clearRect(0,0,cv.width,cv.height);c.fillStyle='rgba(8,14,24,.85)';c.fillRect(0,0,cv.width,cv.height);const w=D.walk[fl];c.fillStyle='rgba(205,215,228,.6)';for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++)if(w.charCodeAt(j*NX+i)===49)c.fillRect((X0+i*C+BOUNDS.x)*sc,(Z0+j*C+BOUNDS.z)*sc,C*sc+.5,C*sc+.5);c.fillStyle='rgba(140,160,168,.9)';for(const [f,x,z,w_,d] of D.crates)if(f===fl)c.fillRect((x-w_/2+BOUNDS.x)*sc,(z-d/2+BOUNDS.z)*sc,w_*sc,d*sc);c.fillStyle='rgba(255,210,90,.9)';c.font='bold '+(4*sc)+'px sans-serif';c.fillText((fl+1)+'º andar',sc*2,sc*5);return}
  if(mapName==='nacar'&&window.NACAR_DATA){const fl=me.pos.y>3?1:0,k='nacar|'+fl;if(MM.key===k&&MM.cv)return;MM.key=k;const D=window.NACAR_DATA,sc=MM.sc,cv=MM.cv||document.createElement('canvas');cv.width=Math.ceil(BOUNDS.x*2*sc);cv.height=Math.ceil(BOUNDS.z*2*sc);MM.cv=cv;const c=cv.getContext('2d');c.clearRect(0,0,cv.width,cv.height);c.fillStyle='rgba(8,6,16,.85)';c.fillRect(0,0,cv.width,cv.height);
    const path=pts=>{pts.forEach(([x,z],i)=>c[i?'lineTo':'moveTo']((x+BOUNDS.x)*sc,(z+BOUNDS.z)*sc));c.closePath()};
    c.beginPath();for(const s_ of D.piso){path(s_.e);for(const h of s_.h)path(h)}c.fillStyle=fl?'rgba(150,140,175,.35)':'rgba(205,200,228,.6)';c.fill('evenodd');
    c.beginPath();for(const v of D.varandas)for(const s_ of v.sh)path(s_.e);for(const r of D.rampas)for(const s_ of r.sh)path(s_.e);c.fillStyle=fl?'rgba(240,225,255,.8)':'rgba(170,140,240,.45)';c.fill();
    c.fillStyle='rgba(120,100,150,.95)';for(const [x0,z0,x1,z1] of NAC.mm)c.fillRect((x0+BOUNDS.x)*sc,(z0+BOUNDS.z)*sc,(x1-x0)*sc,(z1-z0)*sc);
    c.fillStyle='rgba(255,210,90,.9)';c.font='bold '+(4*sc)+'px sans-serif';c.fillText(fl?'varandas':'térreo',sc*2,sc*5);return}
  const k=mapName+'|'+boxes.length;if(MM.key===k&&MM.cv)return;if(MM.key.split('|')[0]===mapName&&MM.cv&&time-MM.bt<3)return;
  MM.key=k;MM.bt=time;const sc=MM.sc,Wd=Math.ceil(BOUNDS.x*2*sc),Hd=Math.ceil(BOUNDS.z*2*sc);
  const cv=MM.cv||document.createElement('canvas');cv.width=Wd;cv.height=Hd;MM.cv=cv;const c=cv.getContext('2d');
  c.clearRect(0,0,Wd,Hd);c.fillStyle={fazenda:'rgba(127,174,78,.3)',metro:'rgba(120,125,130,.3)',castelo:'rgba(111,154,78,.3)',custom:'rgba(122,143,106,.3)',praia:'rgba(232,214,160,.35)',neve:'rgba(235,242,248,.3)',navio:'rgba(110,140,160,.3)',lua:'rgba(160,160,170,.3)',represa:'rgba(120,170,100,.3)'}[mapName]||'rgba(170,180,190,.28)';c.fillRect(0,0,Wd,Hd);
  if(TERR){for(let x=-BOUNDS.x;x<BOUNDS.x;x+=1)for(let z=-BOUNDS.z;z<BOUNDS.z;z+=1){const h=terrH(x+.5,z+.5);c.fillStyle=h<-.2||h>5?'rgba(14,24,40,.92)':h>2.5?'rgba(190,175,240,.55)':h<1?'rgba(120,150,195,.55)':'rgba(205,215,228,.5)';c.fillRect((x+BOUNDS.x)*sc,(z+BOUNDS.z)*sc,sc+.5,sc+.5)}}
  const list=boxes.filter(b=>!(b.maxY-b.minY<.5&&b.minY>.3)&&b.maxY>.25).sort((a,b)=>a.maxY-b.maxY);
  for(const b of list){const tall=b.maxY-b.minY>1.6;c.fillStyle=tall?'rgba(225,240,245,.92)':'rgba(140,160,168,.85)';
    if(b.o){c.beginPath();for(const [a,e] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const lx=a*b.hl,lz=e*b.ht;c.lineTo((b.cx+lx*b.ux-lz*b.uz+BOUNDS.x)*sc,(b.cz+lx*b.uz+lz*b.ux+BOUNDS.z)*sc)}c.fill();continue}
    c.fillRect((b.minX+BOUNDS.x)*sc,(b.minZ+BOUNDS.z)*sc,Math.max(1,(b.maxX-b.minX)*sc),Math.max(1,(b.maxZ-b.minZ)*sc))}
  c.strokeStyle='rgba(255,210,90,.7)';c.lineWidth=2;c.strokeRect(1,1,Wd-2,Hd-2);
}
function mmVisible(){
  // quem está na visão do boneco: aliados sempre, inimigos só se estiverem no campo de visão e sem parede no meio
  if(time-MM.visT<.2)return;MM.visT=time;MM.vis.clear();if(!me.alive)return;
  const eye=new T.Vector3(me.pos.x,me.pos.y+me.eye,me.pos.z),fx=-Math.sin(me.yaw),fz=-Math.cos(me.yaw);
  const see=(p,h)=>{const dx=p.x-me.pos.x,dz=p.z-me.pos.z,d=Math.hypot(dx,dz);if(d>70)return false;if(d>2.5&&(dx*fx+dz*fz)/d<Math.cos(1))return false;return seeLos(eye,new T.Vector3(p.x,p.y+h,p.z))};
  for(const f of fighters){if(f===me||!f.alive)continue;const ally=teamMode()&&f.team===me.team;if(ally||me.radarT>0||see(f.pos,1.3))MM.vis.set(f,ally?1:2)}
  for(const e of enemies){if(!e.dead&&see(e.pos,1))MM.vis.set(e,2)}
}
function drawMini(){
  const cvs=$('mmc');if(!cvs)return;const el=$('mm');
  if(mode==='training'&&mapName==='arena'||!mode){el.style.display='none';return}el.style.display='';
  mmStatic();mmVisible();
  const r=cvs.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1),W_=Math.round(r.width*dpr),H_=Math.round(r.height*dpr);if(!W_)return;
  if(cvs.width!==W_||cvs.height!==H_){cvs.width=W_;cvs.height=H_}
  const c=cvs.getContext('2d'),sc=MM.sc;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W_,H_);
  c.save();
  let k,rot=0;
  if(MM.big){k=Math.min(W_/(BOUNDS.x*2),H_/(BOUNDS.z*2))*.96;c.translate(W_/2,H_/2);c.scale(k,k)}
  else{k=W_/(MM.far?64:26);c.beginPath();c.arc(W_/2,H_/2,W_/2-1,0,Math.PI*2);c.clip();c.fillStyle='rgba(6,16,20,.6)';c.fillRect(0,0,W_,H_);
    c.translate(W_/2,H_/2);if(S.mmRot)rot=me.yaw;c.rotate(rot);c.scale(k,k);c.translate(-me.pos.x,-me.pos.z)}
  if(MM.cv)c.drawImage(MM.cv,-BOUNDS.x,-BOUNDS.z,BOUNDS.x*2,BOUNDS.z*2);
  const dot=(p,col,rad)=>{c.beginPath();c.arc(p.x,p.z,rad,0,Math.PI*2);c.fillStyle=col;c.fill();c.lineWidth=.25;c.strokeStyle='#000';c.stroke()};
  const rd=MM.big?.9:.75;
  for(const P of DP){c.beginPath();c.arc(P.x,P.z,MM.big?2.2:1.8,0,Math.PI*2);c.fillStyle=P.own<0?'rgba(255,255,255,.55)':P.own?'rgba(91,184,255,.8)':'rgba(255,107,91,.8)';c.fill();c.save();c.translate(P.x,P.z);c.rotate(-rot);c.fillStyle='#000';c.font='bold 2.2px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(P.n,0,.1);c.restore()}
  for(const F of CF){let x=F.x,z=F.z;if(F.st==='carry'){const cf=fighterById(F.by);if(cf){x=cf.pos.x;z=cf.pos.z}}c.fillStyle=F.t?'#5bb8ff':'#ff6b5b';c.fillRect(x-.9,z-1.6,1.8,1.2);c.fillStyle='#fff';c.fillRect(x-.9,z-1.6,.25,2.6)}
  for(const q of SITES){if(mapName==='vespera'&&vFloor(q.y)!==vFloor(me.pos.y))continue;c.beginPath();c.arc(q.x,q.z,q.r,0,Math.PI*2);c.fillStyle='rgba(255,90,58,.25)';c.fill();c.save();c.translate(q.x,q.z);c.rotate(-rot);c.fillStyle='#ffb0a0';c.font='bold 3.4px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(q.n,0,.1);c.restore()}
  for(const L of MAPLABELS){if(L.f!=null&&L.f!==vFloor(me.pos.y))continue;c.save();c.translate(L.x,L.z);c.rotate(-rot);c.font='bold '+(MM.big?2.4:3)+'px sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineWidth=.5;c.strokeStyle='rgba(8,14,24,.9)';c.strokeText(L.t,0,0);c.fillStyle='rgba(235,242,250,.92)';c.fillText(L.t,0,0);c.restore()}
  if(bombMode()&&BOMB.st!=='none'&&(me.team===atkTeam()||BOMB.st==='plant'||BOMB.st==='def')){let x=BOMB.x,z=BOMB.z;if(BOMB.st==='carry'){const cf=fighterById(BOMB.by);if(cf){x=cf.pos.x;z=cf.pos.z}}c.fillStyle=BOMB.st==='plant'&&Math.sin(time*10)>0?'#fff':'#ff3a2a';c.fillRect(x-.9,z-.6,1.8,1.2)}
  for(const [f,t] of MM.vis){const col=t===1?'#4fe3ff':'#ff4a3a';dot(f.pos,f.zombie&&t===2?'#7dff6a':col,rd)}
  // eu: seta
  if(me.alive||me.deadT<2){c.save();c.translate(me.pos.x,me.pos.z);c.rotate(-me.yaw);const a=MM.big?1.6:1.3;
    c.beginPath();c.moveTo(0,-a*1.2);c.lineTo(a*.8,a*.8);c.lineTo(0,a*.35);c.lineTo(-a*.8,a*.8);c.closePath();c.fillStyle='#ffd23a';c.fill();c.lineWidth=.3;c.strokeStyle='#000';c.stroke();c.restore()}
  c.restore();
  // norte
  c.save();c.translate(W_/2,H_/2);const R=MM.big?0:W_/2-9*dpr;const na=MM.big?0:-rot;
  if(!MM.big){c.rotate(na);c.font='bold '+(10*dpr)+'px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffd23a';c.strokeStyle='#000';c.lineWidth=3;c.strokeText('N',0,-R);c.fillText('N',0,-R)}
  c.restore();
}
function toggleBigMap(){MM.big=!MM.big;$('mm').classList.toggle('big',MM.big);document.body.classList.toggle('bigmap',MM.big)}
const CHATS=['Vem comigo!','Cuidado!','Boa!','Preciso de ajuda!','Vou pela esquerda','Vou pela direita','Obrigado!','Bandeira! / Objetivo!'];
function chatSay(i,f){const m=CHATS[i];if(!m)return;const who=f===me?'Você':f.name;const el=document.createElement('div');el.className='chatln'+(teamMode()&&f.team>=0?(f.team?' tB':' tR'):'');el.textContent=who+': '+m;const fd=$('feed');fd.prepend(el);while(fd.children.length>5)fd.lastChild.remove();setTimeout(()=>el.remove(),4500);
  if(f!==me){f.chatT=3;f.chatMsg=m}sfx.pin()}
function openChat(open){$('chatMenu').classList.toggle('show',open)}
const OVS=['pBomb','pX1','pRooms','menu','setup','mp','load','cfg','keysOv','pEquip','clsOv','campoIt','end','lobby','xed','mapEd','pPlay','pProf','pMiss','pChars','pShop','pBag','pLooks'];
function show(id){if(id==='menu')document.body.classList.remove('campo');if(id==='menu'&&typeof renderTop==='function')setTimeout(renderTop,0);setTimeout(()=>musicOn(!mode||id==='menu'),0);for(const o of OVS)$(o).classList.toggle('show',o===id);document.body.classList.toggle('inmenu',!mode||id==='menu');document.body.classList.add('ovopen')}
function hideAll(){musicOn(false);for(const o of OVS)$(o).classList.remove('show');document.body.classList.toggle('inmenu',!mode);document.body.classList.remove('ovopen')}
const overlayOpen=()=>OVS.some(o=>$(o).classList.contains('show'));
function lockMouse(){if(isTouch)return;try{const r=renderer.domElement.requestPointerLock();if(r&&r.catch)r.catch(()=>{})}catch(e){}}
function unlock(){try{if(document.pointerLockElement)document.exitPointerLock()}catch(e){}}
function clearInput(){press.fire=press.fly=press.gren=press.act=press.up=press.down=false;if(typeof ED3!=='undefined')ED3.hold=null;stick.x=stick.y=0;$('knob').style.transform='';for(const el of ctlEls)el.classList.remove('on');keys.clear();me.zoom=false;for(const p of ptr.values())if(p.kind!=='drag')ptr.clear()}
function resetCommon(){if(me.char!==baseChar()){me.char=baseChar();rebuildModel(me)}
  while(enemies.length)removeEnemy(enemies[0]);
  for(const g of grenades)scene.remove(g.m);grenades.length=0;clearSmokes();clearDecals();flashFx=0;
  for(const f of fighters.slice())if(f!==me)removeFighter(f);
  me.kills=me.deaths=0;me.armor=0;me.helmet=false;me.kit=false;me.streak=0;me.rewards=[];me.radarT=0;me.money=MONEY0;me.owned=new Set(['pistol']);me.alive=false;me.model.g.visible=false;me.cloneT=0;me.skillCd=0;me.protect=0;me.team=-1;if(me.clones)for(const c of me.clones)c.g.visible=false;
  time=0;recReset();$('feed').textContent='';cache.board='';$('board').textContent='';TS=[0,0];matchOver=false;botSeq=0;
  Object.assign(W,{n:0,left:0,timer:0,pause:2.5});
}
function startTraining(){
  document.body.classList.remove('campo');
  if(mode==='mp')netClose();
  clearInput();resetCommon();mode='training';paused=false;G={mode:'training',inf:false,gren:true,fly:true,limit:0,time:0};
  me.name=S.name;me.id='me';buildArena();$('board').style.display='none';openLoad('start');
}
function startMatch(m,cfg){
  document.body.classList.remove('campo');
  for(const o of IOBJ.slice())killObj(o);for(const d of IDROPS)world.remove(d.g);IDROPS.length=0;PORTALS=null;clearPairs();droneEnd();tabClose();TEAMPACK[0]=[];TEAMPACK[1]=[];me.cls=null;me.ikit=null;me.inv=[];me.pack=[];me.use=null;me.bg=null;me.invis=0;me.paidR=[];
  if(mode==='mp'&&m!=='mp')netClose();
  clearInput();resetCommon();mode=m;paused=false;G=Object.assign({},cleanCfg(cfg));teamStyle(G.mode==='zombi'||G.mode==='infec');me.joined=false;
  if(roundMode()){G.time=0;G.limit=0}ZR.n=1;ZR.phase='play';ZR.t=0;ZR.kd=null;ZR.zero=false;ZR.kings=null;
  if(G.mode==='ctf')G.limit=3;if(G.mode==='dom')G.limit=150;
  AREA=null;if(arenaMode()){G.limit=G.mode==='x1'?ARENA_WIN.x1:ARENA_WIN.ffa6;G.time=ARENA_TIME;G.fly=false;G.inf=false;G.gren=true;if(me.char!==S.charX1&&CHARS[S.charX1]){me.char=S.charX1;rebuildModel(me)}}
  me.name=S.name;if(m==='local')me.id='me';
  const BM=SUBMAPS[G.map]?SUBMAPS[G.map].base:G.map;
  SKIPNAV=G.mode!=='coop';if(G.mode==='coop')buildArena();else if(G.map==='custom')buildCustom(G.cm||S.custom);else ({predio:buildTower,navio:buildShip,neve:buildSnow,shopping:buildMall,lua:buildMoon,kepler:buildKepler,vespera:buildVespera,nacar:buildNacar,ruptura:buildRuptura,represa:buildDam,fazenda:buildFarm,metro:buildMetro,castelo:buildCastle}[BM]||buildBeach)();
  if(G.mode==='bomba')GRAV=1;
  if(SKIPNAV){SKIPNAV=false;const sh=BM==='kepler'||BM==='vespera'||BM==='nacar'||BM==='ruptura'||arenaMode()?[]:addSpawnShields(),nv=()=>mapName==='predio'?buildNavInter():buildNav();nv();if(checkShields(sh))nv();if(mapName==='vespera'||mapName==='nacar'||mapName==='ruptura')vespSnap()}
  if(SUBMAPS[G.map]&&NAV)areaBuild(SUBMAPS[G.map]);
  if(G.mode==='bomba'||arenaMode()){for(const p_ of PICKS)world.remove(p_.crate.parent);PICKS.length=0}else autoHealth(BIGMAP[BM]?9:G.map==='praia'?4:5);
  ZR.atk=0;ZR.bsite='A';ZR.ls=[0,0];DECALS.length=0;decalI=0;
  objSetup();
  matchT=roundMode()?roundT():(G.time||0);$('board').style.display='';document.body.classList.toggle('zmode',roundMode());document.body.classList.toggle('bmode',G.mode==='bomba');document.body.classList.toggle('bstyle',bombStyle());
  if(teamMode()){if(m==='local'||NET.host)setTeam(me,zmode()||bombMode()?G.side:0);}else setTeam(me,-1);
  if(m==='mp'&&(NET.host||lobbyJoin)){LOBBY=true;openLobby();return}
  if(m==='mp'){openLoad('start');return}
  beginPlay();
}
let lobbyJoin=false;
function spawnMe(){me.joined=true;KCAM.t=0;KCAM.f=null;setTimeout(()=>{if(me.alive&&mode&&mode!=='editor')applyFx(me)},0);me.zt=ZT[S.ztype]?S.ztype:'normal';me.main=owns(me,S.main)?S.main:'';me.sec=owns(me,S.sec)?S.sec:'pistol';me.mel=S.mel;me.thr=S.thr;me.stance=0;if(arenaMode())hotApply(me);else me.hot=null;spawnFighter(me,mapName==='arena'?{x:G.mode==='coop'?rnd(-4,4):0,y:0,z:G.mode==='coop'?rnd(-4,4):0}:pickSpawn(me));me.protect=0}
function beginPlay(){
  LOBBY=false;balanceBots();
  if(bombMode())for(const b of fighters)if(b.kind==='bot'){b.main=botGun(b);botNades(b)}
  if(arenaMode()&&AREA&&isAuthority())arenaStartSpots();
  for(const b of fighters)if(b.kind==='bot')spawnFighter(b,pickSpawn(b));
  me.roundDead=false;spawnMe();startPrep();
  banner(roundMode()?'Rodada 1':'Prepare-se!',bombMode()?'Você está na '+(me.team===atkTeam()?'equipe de ATAQUE':'equipe de DEFESA')+' · compre suas armas':'Preparação: '+(arenaMode()?ARENA_PREP:PREP_T)+' segundos',3);
  if(bombMode())bombStart();
  // desempenho: prepara os shaders do mapa já no começo (e de novo quando os modelos que carregam depois chegam), em vez de no meio do tiroteio
  const w0=world;for(const t of [50,1500,4000])setTimeout(()=>{if(world!==w0||!mode)return;try{renderer.compile(scene,camera);if(FP2.scene)renderer.compile(FP2.scene,FP2.cam)}catch(e){}},t);
}
// liga/desliga as paredes de preparação (só bloqueiam durante a preparação do modo bomba)
function barTick(dt){if(!BARS.length)return;const on=prepT>0&&bombMode()&&!!mode;for(const B of BARS){const has=boxes.includes(B.b);if(on&&!has){boxes.push(B.b);bgDirty()}else if(!on&&has){boxes=boxes.filter(x=>x!==B.b);bgDirty()}
  if(B.m){B.m.visible=on;if(on)B.m.material.opacity=.62+Math.sin(time*3)*.08;if(on&&B.m.material.map)B.m.material.map.offset.y=(time*.15)%1}}}
// X1 / Todos contra todos: "Pronto" na loja. No treino começa na hora; online, quando todos apertarem
function arenaReady(){if(mode==='local'){prepT=Math.min(prepT,.05);return}if(mode!=='mp')return;if(NET.host){NET.rdy.add(me.id);arenaRdyCheck()}else netSend({t:'rdy',id:me.id});sub('Pronto! Esperando os outros…',2)}
function arenaRdyCheck(){if(!NET.host||prepT<=0)return;const h=humans();if(h.every(f=>NET.rdy.has(f.id))){prepT=Math.min(prepT,.05);broadcast({t:'pend'})}}
const arenaShopOk=()=>arenaMode()&&mode&&me.alive&&(prepT>0||time-(me._spawnT||-99)<ARENA_SHOP_AFTER);
function startPrep(){
  rupReset();
  prepT=arenaMode()?ARENA_PREP:bombMode()&&BARS.length?20:PREP_T;NET.rdy=new Set();me.bought=new Set();if(G.mode==='rei')setTimeout(chooseKings,50);for(const f of fighters)if(f.alive)f.protect=0;
  if(me.alive&&!me.zombie)openLoad('prep');else{hideAll();paused=false;last=performance.now();lockMouse()}
}
function endPrep(){
  prepT=0;if(G.mode==='infec'&&ZR.phase==='play')infectStart();if($('load').classList.contains('show')&&loadKind==='prep'){hideAll();paused=false;last=performance.now();lockMouse()}
  banner('Valendo!','',1.2);sfx.zoom();say('Valendo!');
}
const WARM_MIN=8;
function warmBegin(){LOBBY=false;hideAll();broadcast({t:'go'});beginPlay();banner('Aquecimento','Mata-mata até entrar '+WARM_MIN+' jogadores. Depois o anfitrião começa o Plante a Bomba.',4)}
function warmTick(){const el=$('warmBar');if(!el)return;const on=mode==='mp'&&NET.warm&&!LOBBY;el.style.display=on?'':'none';if(!on)return;const n=humans().length;
  $('warmTxt').textContent='Aquecimento · '+n+'/'+WARM_MIN+' jogadores'+(NET.host?'':' · esperando o anfitrião começar');const b=$('warmGo');b.style.display=NET.host?'':'none';b.disabled=n<WARM_MIN&&!WARMTEST;b.textContent=n<WARM_MIN&&!WARMTEST?'Plante a Bomba ('+n+'/'+WARM_MIN+')':'Começar Plante a Bomba'}
let WARMTEST=false;
function warmStart(){if(!NET.host||!NET.warm)return;const H=humans().slice().sort(()=>Math.random()-.5),asg={};H.forEach((f,i)=>asg[f.id]=i%2);
  const c=Object.assign({},G,{mode:'bomba'});NET.warm=false;NET.asg=asg;broadcast({t:'swm',cfg:c,asg});startMatch('mp',c);setTeam(me,asg[me.id]||0);
  banner('Plante a Bomba!','Sorteando os times…',2.5);setTimeout(()=>{if(mode!=='mp'||!NET.host||!LOBBY)return;for(const f of fighters)if(f.kind==='remote'&&asg[f.id]!=null){setTeam(f,asg[f.id]);broadcast({t:'team',id:f.id,tm:f.team})}LOBBY=false;hideAll();broadcast({t:'go'});beginPlay()},2500)}
function goNow(){if(!NET.host||!LOBBY)return;const r=lobbyReady();if(!r.ok)return;broadcast({t:'go'});beginPlay()}
function lobbyReady(){
  const h=humans();
  if(sideMode()){const a=h.filter(f=>f.team===0).length,b=h.filter(f=>f.team===1).length;return {ok:a>=1&&b>=1,msg:'Precisa de pelo menos 1 jogador em cada lado.'}}
  if(arenaMode())return {ok:h.length>=2||!!G.fill,msg:'Precisa de pelo menos 2 jogadores (ou ligue Completar com bots).'};
  return {ok:h.length>=2,msg:'Precisa de pelo menos 2 jogadores.'};
}
function charImg(f){return 'img/char_'+((zombieTeam(f.team))?'zumbi':(CHARS[f.char]?f.char:'ninja'))+'.png'}
function openLobby(){clearInput();unlock();show('lobby');renderLobby()}
let lobbyKey='';
function renderLobby(force){
  if(!$('lobby').classList.contains('show'))return;
  const h=humans(),r=lobbyReady();
  const key=h.map(f=>f.id+f.team+f.char+f.name).join()+r.ok+NET.host+(force?Math.random():'');if(key===lobbyKey)return;lobbyKey=key;
  $('lobTitle').textContent=(NET.room&&NET.room.name||'Sala '+NET.code)+' · '+MODEN[G.mode];
  $('lobSub').textContent=(NET.room?(NET.room.pub?'Sala pública (aparece na lista) · ':'Sala privada · '):'')+'Código '+NET.code+'. '+(NET.host?'Quando todos entrarem, toque em Começar.':'Aguardando o anfitrião começar…');
  const box_=$('lobTeams');box_.textContent='';
  const cols=sideMode()?[0,1]:[-1];
  for(const t of cols){
    const col=document.createElement('div');col.className='lobcol'+(t===0?' tR':t===1?' tB':'');
    const hd=document.createElement('div');hd.className='lobhd';
    if(zmode()){const im=document.createElement('img');im.src=t===1?'img/char_zumbi.png':'img/char_'+(CHARS[S.char]&&S.char!=='zumbi'?S.char:'soldado')+'.png';im.alt='';hd.append(im)}
    const nm=document.createElement('b');nm.textContent=t<0?'Jogadores':TEAMN[t];hd.append(nm);col.append(hd);
    for(const f of h.filter(x=>t<0||x.team===t)){
      const row=document.createElement('div');row.className='lobp'+(f===me?' me':'');
      const im=document.createElement('img');im.src=charImg(f);im.alt='';
      const n=document.createElement('span');n.textContent=(f===me?S.name+' (você)':f.name)+((f===me&&NET.host)||(f.kind==='remote'&&f.id===PEER_PREFIX+NET.code)?' ★':'');
      row.append(im,n);col.append(row);
    }
    if(t>=0&&me.team!==t){const b=document.createElement('button');b.className='btn g';b.type='button';b.textContent='Ir para '+TEAMN[t];b.addEventListener('click',()=>pickSide(t));col.append(b)}
    box_.append(col);
  }
  $('lobInvite').style.display=NET.code?'':'none';
  const go=$('lobGo');go.style.display=NET.host?'':'none';go.disabled=!r.ok;$('lobNote').textContent=r.ok?(NET.host?'Tudo pronto!':''):r.msg;
}
function pickSide(t){
  if(!sideMode()||!LOBBY)return;
  if(NET.host){setTeam(me,t)}else{setTeam(me,t);netSend({t:'side',tm:t})}
  renderLobby(true);
}
function restartMatch(){
  if(G.mode==='coop'){while(enemies.length)removeEnemy(enemies[0]);Object.assign(W,{n:0,left:0,timer:0,pause:2.5})}
  matchOver=false;TS=[0,0];ZR.n=1;ZR.phase='play';ZR.t=0;ZR.kd=null;ZR.zero=false;ZR.kings=null;if(roundMode())matchT=roundT();objReset();if(G.mode==='infec')for(const f of fighters)if(f.kind!=='remote')setTeam(f,0);for(const f of fighters){if(f.kind!=='remote'){f.kills=0;f.deaths=0;f.money=MONEY0;f.owned=new Set(['pistol']);if(f.bot)f.main=shopMode()?'':f.main}}
  if(G.time)matchT=G.time;if(bombMode()){ZR.atk=0;bombReset();for(const f of fighters)if(f.kind!=='remote'){f.nadesKeep=null;f.owned=new Set(['pistol'])}}
  for(const f of fighters)if(f.kind==='bot')spawnFighter(f,pickSpawn(f));
  if(NET.host)broadcast({t:'restart'});
  me.roundDead=false;spawnMe();startPrep();if(bombMode())bombStart();
}
function respawnMe(){
  if(noRespawn()&&me.roundDead&&ZR.phase==='play')return;
  spawnMe();me._spawnT=time;if(mapName==='arena')me.yaw=0;else if(mode!=='training')me.protect=5;
  hideAll();paused=false;last=performance.now();lockMouse();
}
let loadTimer=null;
let loadKind='';
function openLoad(kind){
  if((kind==='prep'||(cdMode()&&(kind==='start'||kind==='dead')))&&itemsOn()&&!me.ikit)itemsSetup();
  const noW=mode!=='training'&&(me.zombie||zombieTeam(me.team));
  if(kind==='start'&&noW){respawnMe();if(me.alive)return;kind='wait'}
  loadKind=kind;
  clearInput();unlock();$('weps').style.display=noW?'none':'';
  $('loadTitle').textContent=kind==='dead'?'Você foi eliminado':'Escolha sua arma';
  let sub_='';if(kind==='dead')sub_=killer?'Por '+killer+(killHead?' · tiro na cabeça':''):'';else if(kind==='wait')sub_=(killer?'Por '+killer+' · ':'')+(G.mode==='coop'?'Você volta na próxima onda, se alguém do time sobreviver.':'Você volta na próxima rodada.');else if(mode==='mp')sub_='Sala '+NET.code+' · passe o código para seus amigos'+(teamMode()&&me.team>=0?' · você está no time '+TEAMN[me.team]:'');else if(teamMode())sub_='Você está no time '+TEAMN[me.team<0?0:me.team]+(zmode()?' · vence quem ganhar 3 rodadas':'');
  $('loadSub').textContent=sub_;
  const go=$('loadGo');go.textContent=kind==='dead'?'Renascer':mode==='training'?'Começar':'Entrar na partida';
  clearInterval(loadTimer);$('load').classList.toggle('compact',kind==='wait');$('load').classList.toggle('prepbig',(kind==='prep'||kind==='dead')&&arenaMode());
  if(kind==='wait'){$('loadTitle').textContent=G.mode==='coop'?'Você caiu!':'Você foi eliminado';go.disabled=true;go.textContent=G.mode==='coop'?'Aguarde a próxima onda':'Aguarde a próxima rodada';if(noW)$('loadSub').textContent=sub_+' Zumbi: unhada, pedra (G) e dash (V).'}
  else if(kind==='prep'){$('loadTitle').textContent='Preparação · '+Math.ceil(prepT);$('loadSub').textContent=arenaMode()?'Monte sua barra de armas (os itens já estão escolhidos). Toque em Pronto quando terminar'+(mode==='mp'?' (começa quando todos estiverem prontos).':'.'):'Escolha sua arma. A partida começa quando o tempo acabar.';go.disabled=false;go.textContent='Pronto'}
  else if(kind==='dead'&&arenaMode()){$('loadSub').textContent=sub_+(sub_?' · ':'')+'Monte sua barra de armas e escolha a granada. Toque em Pronto para voltar.';const t0=me._deadAt||performance.now();
    const tick=()=>{const el=(performance.now()-t0)/1000,rem=Math.ceil(RESPAWN_MAX-el);if(rem<=0){clearInterval(loadTimer);if(!me.alive&&mode&&!matchOver&&loadKind==='dead'&&$('load').classList.contains('show'))respawnMe();return}
      $('loadTitle').textContent='Renascer em '+rem;go.disabled=el<RESPAWN_MIN;go.textContent=el<RESPAWN_MIN?'Pronto (espere '+Math.ceil(RESPAWN_MIN-el)+') · volta em '+rem+' s':'Pronto · volta em '+rem+' s'};tick();loadTimer=setInterval(tick,250)}
  else if(kind==='dead'){let n=2;go.disabled=true;go.textContent='Renascer em '+n;loadTimer=setInterval(()=>{n--;if(n<=0){clearInterval(loadTimer);go.disabled=false;go.textContent='Renascer'}else go.textContent='Renascer em '+n},1000)}
  else go.disabled=false;
  if(kind==='campo'&&arenaMode()){$('loadTitle').textContent='Trocar arma e itens';$('loadSub').textContent='Logo depois de renascer dá para trocar.';go.textContent='Voltar ao jogo'}
  renderWeps();show('load');{const L_=$('load');L_.scrollTop=0;for(const e of L_.querySelectorAll('*'))if(e.scrollTop)e.scrollTop=0}
}
let wepTab='';
const LTABS=[['equip','Equipamento'],['sub','Submetralhadoras'],['fuzil','Fuzis'],['snip','Snipers'],['d12','12'],['esp','Especiais'],['pist','Pistolas'],['mel','Corpo a corpo'],['thr','Granadas']];
const SVG_SHIELD='<svg viewBox="0 0 60 40" fill="currentColor"><rect x="14" y="2" width="32" height="36" rx="5"/><rect x="20" y="8" width="20" height="5" rx="2" fill="#9fe8ff"/></svg>';
function wepImg(k){if(isShield(k)){const d=document.createElement('span');d.className='wsvg';d.innerHTML=SVG_SHIELD;return d}const im=document.createElement('img');k=(WEAP[k]&&WEAP[k].imgK)||({curta:'shotgun',burst:'semi'})[k]||k;im.src=(sideOf(me.char)==='r'&&ALIEN_ICON.has(k)?'img/wa_':'img/w_')+k+'.png';im.alt='';im.loading='lazy';return im}
const ALIEN_ICON=new Set(['pistol','silenciosa','mini','revolver','granadeira','shotgun','auto12','uzi','dualuzi','p90','semi','rifle','m4','lmg','thompson','minigun','sniper','hunt','awm','dmr','gren','fire','smoke','flash','sticky']);
// tela de compra estilo competitivo: tudo numa tela só, em colunas numeradas
const WNAME={};for(const k in WEAP)if(!WEAP[k].hidden)WNAME[WEAP[k].name]=k;
const BUYCOLS=[['Pistolas',['pistol','silenciosa','curta','mini','revolver']],['Médias',['dualuzi','p90','shotgun','auto12','thompson','minigun']],['Fuzis',['burst','semi','m4','rifle','lmg']],['Snipers',['hunt','awm','dmr']],['Equipamento',['@vest','@helm','@kit','@launch','@shield','@shield2']]];
let buyInfo='';
setInterval(()=>{const el=document.querySelector('#load.show .buytop span');if(el&&prepT>0&&shopMode())el.textContent='Tempo de compra: '+fmt(prepT)},500);
// símbolo do tipo de tiro: 1 bala (tiro único), 5 balas (automática), 5 com as pontas apagadas (rajada), cartucho (12), caixa (supermetralhadora), bala de fuzil (sniper)
function ammoKind(w){if(!w)return '';if(w.scope)return 'snip';if(w.pellets>1)return 'shell';if(w.sub==='Supermetralhadora')return 'box';if(w.burst)return 'burst';if(w.semi)return 'one';return 'auto'}
function ammoSvg(k){const b=(x,o)=>'<rect x="'+x+'" y="5" width="3" height="10" rx="1.5" fill="currentColor" opacity="'+o+'"/>';
  if(k==='one')return '<svg viewBox="0 0 24 20">'+b(10.5,1)+'</svg>';if(k==='auto')return '<svg viewBox="0 0 24 20">'+[2,6.5,11,15.5,20].map(x=>b(x-1,1)).join('')+'</svg>';
  if(k==='burst')return '<svg viewBox="0 0 24 20">'+[2,6.5,11,15.5,20].map((x,i)=>b(x-1,i&&i<4?1:.25)).join('')+'</svg>';
  if(k==='shell')return '<svg viewBox="0 0 24 20"><rect x="8" y="3" width="8" height="11" rx="1" fill="#d33"/><rect x="7.5" y="13" width="9" height="4" rx="1" fill="#e8b84a"/></svg>';
  if(k==='box')return '<svg viewBox="0 0 24 20"><rect x="3" y="7" width="18" height="10" rx="1.5" fill="#6b7d3a"/><rect x="5" y="3" width="3" height="5" fill="#e8b84a"/><rect x="10" y="3" width="3" height="5" fill="#e8b84a"/><rect x="15" y="3" width="3" height="5" fill="#e8b84a"/></svg>';
  if(k==='snip')return '<svg viewBox="0 0 24 20"><path d="M10 2c1.2 0 2 2 2 4v1h-4V6c0-2 .8-4 2-4z" fill="#e8b84a"/><rect x="8" y="7" width="4" height="11" rx=".8" fill="#e8b84a"/></svg>';return ''}
function buyTile(num,name,img,price,st,onClick,info){const b=document.createElement('button');b.type='button';b.className='bt'+(st?' '+st:'');
  {const wk=WNAME[name];const w=wk&&WEAP[wk];if(w){const am=document.createElement('u');am.className='ammo';am.innerHTML=ammoSvg(ammoKind(w));b.append(am);if(w.sub){const sm=document.createElement('small');sm.className='wsub';sm.textContent=w.sub;setTimeout(()=>{const t_=b.querySelector('b');if(t_)t_.after(sm)},0)}}}
  const n=document.createElement('i');n.textContent=num;const t=document.createElement('b');t.textContent=name;const pr=document.createElement('em');pr.textContent=price;
  b.append(n,t,img,pr);b.addEventListener('click',()=>{buyInfo=info||'';onClick(b)});return b}
function noMoney(b,price){sub('Falta $ '+(price-me.money)+' para comprar',1.4);b.classList.add('no');setTimeout(()=>b.classList.remove('no'),400)}
function renderWeps(){
  const box_=$('weps');box_.textContent='';const shop=shopMode();box_.className='weps buy';
  const top=document.createElement('div');top.className='buytop';
  top.innerHTML='';const tl=document.createElement('span');tl.textContent=prepT>0&&shop?'Tempo de compra: '+fmt(prepT):'';const mo=document.createElement('b');mo.className='buymoney';mo.textContent=shop?'$ '+me.money:'';top.append(tl,mo);
  const cols=document.createElement('div');cols.className='buycols';
  const pick_=(k,key)=>{if(arenaMode()&&(key==='main'||key==='sec')){hotPick(k,key);return}if(key==='main'||key==='sec'){if(shop&&!owns(me,k))return;S[key]=k;save();if((prepT>0||G.mode==='campo'||arenaShopOk())&&me.alive&&!me.zombie||!mode){me.main=owns(me,S.main)?S.main:'';me.sec=owns(me,S.sec)?S.sec:'pistol';if(mode)equip(me)}}};
  const itemsCol=()=>{const col=document.createElement('div');col.className='bcol icol x1col';const sel=x1Items(),h=document.createElement('h4');h.innerHTML='<i>★</i>Seus itens nesta partida';col.append(h);let i=0;
    for(const id of sel){const it=ITEMS[id],on=true,no=!itemOkHere(id),ic=document.createElement('span');ic.className='iico';ic.style.color=RAR[it.r][2];ic.innerHTML=icoH(id);
      col.append(buyTile(++i,it.n,ic,no?(ARENA_NO_ITEMS.includes(id)?'Não serve aqui':'Só no treino'):'Botão '+(sel.indexOf(id)+1)+' · recarga '+ITEM_CD[it.r]+' s'+(ITEM_CHARGES[id]?' · '+ITEM_CHARGES[id]+' cargas':''),(on?'sel own':'')+(no?' poor':''),()=>{sub('Você escolheu os itens na tela do JOGAR. Na partida eles ficam nos botões ★',2.2)},it.n+' ('+RAR[it.r][0]+'): '+it.d+' Recarrega em '+ITEM_CD[it.r]+' s'+(ITEM_CHARGES[id]?' (cada carga)':'')+'.'))}
    const tip=document.createElement('p');tip.className='x1tip';tip.textContent=sel.length?'Já escolhidos na tela do JOGAR. Na partida ficam nos botões ★ (com recarga).':'Nenhum item escolhido: marque até 3 na tela do JOGAR.';col.append(tip);return col};
  BUYCOLS.forEach(([title,list],ci)=>{if(ci===4&&cdMode()){cols.append(itemsCol());return}const col=document.createElement('div');col.className='bcol';const h=document.createElement('h4');h.innerHTML='<i>'+(ci+1)+'</i>'+title;col.append(h);let i=0;
    for(const k of list){
      if((k==='@shield'||k==='@shield2')&&bombStyle())continue;
      if(k==='@shield'||k==='@shield2'){const sk=k.slice(1),SH=SHIELDS[sk],price=priceOf(sk),sel=S.main===sk,canSell=shop&&prepT>0&&me.bought&&me.bought.has(sk)&&owns(me,sk);
        col.append(buyTile(++i,SH.name,wepImg(sk),shop?(owns(me,sk)?(canSell&&sel?'Vender $ '+price:sel?'Na mão':'Seu'):'$ '+price):(sel?'Escolhido':''),(sel?'sel ':'')+(shop&&!owns(me,sk)&&price>me.money?'poor':''),b=>{
          if(canSell&&sel){me.money+=price;me.owned.delete(sk);me.bought.delete(sk);S.main='';save();me.main='';if(mode)equip(me);sfx.pick();renderWeps();return}
          if(shop&&!owns(me,sk)){if(me.money<price){noMoney(b,price);return}me.money-=price;me.owned.add(sk);if(me.bought)me.bought.add(sk);sfx.pick()}
          pick_(sk,'main');renderWeps()},SH.name+': '+SH.desc));continue}
      if(k[0]==='@'){if(!shop)continue;const e=k.slice(1),w=EQUIP[e];if(e==='kit'&&!(bombMode()&&me.team!==atkTeam()))continue;const have=e==='vest'?me.armor>=100:e==='helm'?me.armor>=100&&me.helmet:e==='launch'?!!me.launcher:me.kit,price=equipPrice(e);
        const im=document.createElement('img');im.src=e==='kit'||e==='launch'?'img/w_'+(e==='launch'?'granadeira':'gren')+'.png':(sideOf(me.char)==='r'?'img/wa_':'img/w_')+e+'.png';im.alt='';if(e==='kit')im.style.opacity=0;
        const sellE=have&&prepT>0&&me.bought&&me.bought.has('@'+e);
        col.append(buyTile(++i,w.name,im,sellE?'Vender $ '+(me.paid&&me.paid[e]||price):have?'Já tem':'$ '+price,have?'own':price>me.money?'poor':'',b=>{
          if(sellE){me.money+=(me.paid&&me.paid[e])||price;me.bought.delete('@'+e);if(e==='vest'){me.armor=0;me.helmet=false}else if(e==='helm'){me.helmet=false;if(!me.bought.has('@vest'))me.armor=0}else if(e==='launch')me.launcher=false;else me.kit=false;sfx.pick();renderWeps();return}
          if(have)return;if(me.money<price){noMoney(b,price);return}me.money-=price;me.paid=me.paid||{};me.paid[e]=price;if(me.bought)me.bought.add('@'+e);if(e==='vest')me.armor=100;else if(e==='helm'){me.armor=100;me.helmet=true}else if(e==='launch')me.launcher=true;else me.kit=true;sfx.pick();renderWeps()},w.name+': '+w.desc));continue}
      const w=WEAP[k];if(!w||w.hidden||!bombAllowed(k,me))continue;const key=w.cat==='pist'?'sec':'main',price=priceOf(k),own=!shop||owns(me,k),sel=arenaMode()?hotHas(k):S[key]===k,canSell=shop&&prepT>0&&me.bought&&me.bought.has(k)&&owns(me,k);
      col.append(buyTile(++i,w.name,wepImg(k),shop?(owns(me,k)?(canSell&&sel?'Vender $ '+price:sel?'Na mão':'Sua'):'$ '+price):(sel?'Escolhida':''),(sel?'sel ':'')+(shop&&!owns(me,k)&&price>me.money?'poor':''),b=>{
        if(canSell&&sel){me.money+=price;me.owned.delete(k);me.bought.delete(k);S[key]=key==='sec'?'pistol':'';save();me.main=owns(me,S.main)?S.main:'';me.sec=owns(me,S.sec)?S.sec:'pistol';if(mode)equip(me);sfx.pick();renderWeps();return}
        if(shop&&!owns(me,k)){if(me.money<price){noMoney(b,price);return}me.money-=price;me.owned.add(k);if(me.bought)me.bought.add(k);sfx.pick()}
        pick_(k,key);renderWeps()},w.name+': '+w.desc+(penTxt(k)?' '+penTxt(k)+'.':'')))}
    cols.append(col)});
  if(shop&&itemsOn()&&me.ikit){const col=document.createElement('div');col.className='bcol icol';const h=document.createElement('h4');h.innerHTML='<i>★</i>Itens ('+(me.inv||[]).length+'/'+MAXHOLD+')';col.append(h);let i=0;
    for(const id of me.ikit){const it=ITEMS[id],why=canBuyItem(me,id),have=(me.inv||[]).filter(x=>x===id).length,sellable=canSellItem(me,id),ic=document.createElement('span');ic.className='iico';ic.style.color=RAR[it.r][2];ic.innerHTML=icoH(id);
      col.append(buyTile(++i,it.n+(have?' ×'+have:''),ic,sellable?'Vender $ '+itemPrice(id):'$ '+itemPrice(id),(have?'own ':'')+(why?'poor':''),b=>{if(sellable&&why){sellItem(me,id);renderWeps();return}const w=buyItem(me,id);if(w){if(sellable){sellItem(me,id)}else sub(w,1.6)}renderWeps()},it.n+' ('+RAR[it.r][0]+' · '+CLASSES[it.c].n+'): '+it.d))}
    cols.append(col)}
  // granadas e corpo a corpo embaixo
  const bot=document.createElement('div');bot.className='buybot';
  const gw=document.createElement('div');gw.className='bgrp';const gh=document.createElement('h4');gh.innerHTML='<i>6</i>Granadas';gw.append(gh);const gr=document.createElement('div');gr.className='brow';gw.append(gr);let gi=0;
  for(const k of Object.keys(THROW)){const w=THROW[k];if(w.hidden||k==='sticky')continue;const have=(me.nades&&me.nades[k])|0,max=bombMode()&&k==='gren'?1:NADE_MAX[k]||1;
    const im=wepImg(k);const lbl=bombMode()?(have?have+'/'+max+' · ':'')+'$ '+NADE_PRICE[k]:(S.thr===k?'Primeira':'× '+max);
    gr.append(buyTile(++gi,w.name,im,lbl,(S.thr===k?'sel ':'')+(bombMode()&&(have>=max?'own':NADE_PRICE[k]>me.money?'poor':'')),b=>{
      if(bombMode()){if(have>=max){sub('Você já tem o máximo dessa granada',1.2);return}if(me.money<NADE_PRICE[k]){noMoney(b,NADE_PRICE[k]);return}me.money-=NADE_PRICE[k];me.nades[k]=have+1;me.thr=k;sfx.pick()}
      S.thr=k;save();if(me.nades&&me.nades[k]>0||!me.alive)me.thr=k;renderWeps()},w.name+(w.desc?': '+w.desc:'')))}
  const mw=document.createElement('div');mw.className='bgrp';const mh=document.createElement('h4');mh.innerHTML='<i>7</i>Corpo a corpo';mw.append(mh);const mr=document.createElement('div');mr.className='brow';mw.append(mr);let mi=0;
  for(const k of Object.keys(MELEE)){const w=MELEE[k];if(w.hidden||k==='claw'||bombStyle()&&k!=='knife1')continue;
    mr.append(buyTile(++mi,w.name,wepImg(k),S.mel===k?'Escolhida':'',S.mel===k?'sel':'',()=>{S.mel=k;save();me.mel=k;setHeroWeapon(me.model,me.prim,me.cur,me.mel,me.shield);renderWeps()},w.name+(w.desc?': '+w.desc:'')))}
  bot.append(gw,mw);
  const inf=document.createElement('p');inf.className='buyinfo';
  const mn=owns(me,S.main)?S.main:'',sc=owns(me,S.sec)?S.sec:'pistol';
  inf.textContent=buyInfo||('Levando: '+(isShield(mn)?SHIELDS[mn].name:mn?WEAP[mn].name:'(sem principal)')+' · '+WEAP[sc].name+' · '+MELEE[S.mel].name+' · granada: '+THROW[S.thr].name+(shop?'   ·   Proteção: '+(me.armor>0?'colete':'nenhuma')+(me.helmet?' + capacete':''):''));
  if(arenaMode()){const hb=hotEditor();box_.append(top,hb,cols,bot,inf);inf.textContent=buyInfo||'Toque num quadrado da barra (1 a 3 = principais, 4 = pistola) e depois na arma. A faca (5) já vem.'}else box_.append(top,cols,bot,inf);
}
function equipPrice(k){if(k==='helm')return me.armor>=100&&!me.helmet?350:EQUIP.helm.price;return EQUIP[k].price}
function renderEquip(box_,tabs){
  const grid=document.createElement('div');grid.className='wgrid';const hint=document.createElement('p');hint.className='whint';
  hint.textContent='Proteção: '+(me.armor>0?'colete '+Math.round(me.armor):'sem colete')+(me.helmet?' + capacete':'')+(me.kit?' · kit de desarme':'')+(bombMode()?' · você perde tudo se morrer':'');
  for(const k of Object.keys(EQUIP)){if(k==='kit'&&!(bombMode()&&me.team!==atkTeam()))continue;
    const w=EQUIP[k],have=k==='vest'?me.armor>=100:k==='helm'?me.armor>=100&&me.helmet:me.kit,price=equipPrice(k);
    const b=document.createElement('button');b.type='button';b.className='wep'+(have?' sel':'');const hd=document.createElement('div');hd.className='whd';const n=document.createElement('b');n.textContent=w.name;
    const ic=k!=='kit'?Object.assign(document.createElement('img'),{src:(sideOf(me.char)==='r'?'img/wa_':'img/w_')+k+'.png',alt:''}):document.createElement('span');if(k==='kit')ic.className='wsvg';if(k==='kit')ic.innerHTML=k==='kit'?'<svg viewBox="0 0 60 40" fill="currentColor"><rect x="10" y="10" width="40" height="24" rx="3"/><rect x="24" y="4" width="12" height="8" rx="2"/><path d="M30 14v16M22 22h16" stroke="#0a1518" stroke-width="4"/></svg>':'<svg viewBox="0 0 60 40" fill="currentColor"><path d="M18 4h24l6 8v24H12V12z"/>'+(k==='helm'?'<circle cx="30" cy="9" r="7" fill="#cfe"/>':'')+'</svg>';
    hd.append(n,ic);const ds=document.createElement('small');ds.textContent=w.desc;b.append(hd,ds);
    const pr=document.createElement('em');pr.className='price'+(have?' own':price>me.money?' poor':'');pr.textContent=have?'Já tem':'$ '+price;b.append(pr);
    b.addEventListener('click',()=>{if(have)return;if(me.money<price){sub('Falta $ '+(price-me.money)+' para comprar',1.4);b.classList.add('no');setTimeout(()=>b.classList.remove('no'),400);return}
      me.money-=price;if(k==='vest')me.armor=100;else if(k==='helm'){me.armor=100;me.helmet=true}else me.kit=true;sfx.pick();renderWeps()});
    grid.append(b)}
  const cur=document.createElement('p');cur.className='wsum';cur.textContent='Dinheiro: $ '+me.money;box_.append(tabs,hint,grid,cur);
}
function renderSlots(){
  const el=$('slots');el.textContent='';if(me.zombie||!mode)return;
  for(const s of slotOrder(me)){const b=document.createElement('button');b.type='button';b.className='slot'+(me.slot===s?' sel':'');
    b.textContent=s==='mel'?(MELEE[me.mel]||MELEE.sword).name:s==='sec'?WEAP[me.sec].name:isShield(me.main)?SHIELDS[me.main].name:WEAP[mainGun(me)].name;
    b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(canPlay())swapWeapon(me,s)});el.append(b)}
}
function toMenu(){if(RP.on)stopReplay();edExit();
  if(mode==='mp')netClose();
  clearInput();resetCommon();mode=null;paused=false;unlock();document.body.classList.remove('zmode');LOBBY=false;prepT=0;lobbyJoin=false;if(MM.big)toggleBigMap();if(me.zombie)setZombie(me,false);
  buildMenuScene();me.main=S.main;me.sec=S.sec;equip(me);me.fx=null;menuModels();applySkin(twin);myCos();show('menu');
}
function endMatch(remote){
  if(matchOver&&!remote)return;matchOver=true;
  if(NET.host&&mode==='mp')broadcast({t:'end'});
  clearInput();unlock();
  const list=fighters.slice().sort((a,b)=>b.kills-a.kills||a.deaths-b.deaths);
  if(G.mode==='coop')$('endTitle').textContent='Fim! Vocês chegaram à onda '+W.n;
  else if(teamMode()){const w=TS[0]===TS[1]?-1:TS[0]>TS[1]?0:1;$('endTitle').textContent=w<0?'Empate!':(w===me.team?'Seu time venceu!':(zmode()?TEAMN[w]+' venceram!':'Time '+TEAMN[w]+' venceu'));}
  else $('endTitle').textContent=list[0]===me?'Você venceu!':((list[0]?list[0].name:'?')+' venceu');
  const t=document.createElement('table');t.className='res';
  if(teamMode()&&G.mode!=='coop'){const r=t.insertRow();r.insertCell().textContent=TEAMN[0]+' '+TS[0]+' × '+TS[1]+' '+TEAMN[1];r.insertCell().textContent=''}
  {const win=G.mode==='coop'?W.n>=5:teamMode()?(TS[me.team]>TS[1-me.team]):list[0]===me;const rw=matchReward(win,G.mode==='coop'?W.n*20:0);if(rw){me.rwTxt=rw}else me.rwTxt=''}
  list.forEach((f,i)=>{const r=t.insertRow();if(f===me)r.className='me';const c0=r.insertCell();c0.textContent=(i+1)+'. '+(f===me?'Você':f.name);if(teamMode()&&f.team>=0)c0.className=f.team?'teamB':'teamR';r.insertCell().textContent=f.kills+' abates · '+f.deaths+' mortes'});
  $('endBody').textContent='';$('endBody').append(t);if(me.rwTxt){const rp=document.createElement('p');rp.className='reward';rp.textContent=me.rwTxt;$('endBody').append(rp)}{const ti=$('endTitle').textContent;say(/Seu time venceu|Você venceu/.test(ti)?'Vitória!':/Empate/.test(ti)?'Empate':/Fim!/.test(ti)?'Fim de jogo':'Derrota')}
  $('endReplay').style.display=REC.fr.length>20?'':'none';
  const again=$('endAgain');again.disabled=mode==='mp'&&!NET.host;again.textContent=mode==='mp'&&!NET.host?'Aguardando o anfitrião…':'Jogar de novo';
  if(mode!=='mp')paused=true;
  show('end');
}
function gameOver(){
  paused=true;clearInput();unlock();
  $('endTitle').textContent='Você caiu!';
  const p=document.createElement('p');p.textContent='Onda '+W.n+' · '+me.kills+' abates · '+fmt(time);
  $('endBody').textContent='';$('endBody').append(p);{const rw=matchReward(false,W.n*25);if(rw){const rp=document.createElement('p');rp.className='reward';rp.textContent=rw;$('endBody').append(rp)}}$('endAgain').disabled=false;$('endAgain').textContent='Jogar de novo';setTimeout(()=>show('end'),900);
}
function openCfg(){if(mode&&mode!=='mp')paused=true;clearInput();unlock();syncCfg();show('cfg');$('cfgMenu').style.display=mode?'':'none';$('mpInvite').style.display=mode==='mp'&&NET.code?'':'none'}
function closeCfg(){if(!mode){show('menu');return}if(matchOver){show('end');return}if(!me.alive&&mode!=='training'){openLoad(me.deaths?'dead':'start');return}hideAll();paused=false;last=performance.now();lockMouse()}
function openMP(){show('mp');mpStatus('')}
function openX1(){const box=$('x1Items');if(box){box.textContent='';const sel=x1Items();for(const id of fixKit(S.kit4)){const it=ITEMS[id],no=ARENA_NO_ITEMS.includes(id),b=document.createElement('button');b.type='button';b.className='x1it'+(sel.includes(id)?' sel':'')+(no?' no':'');b.style.setProperty('--rc',RAR[it.r][2]);
    b.innerHTML='<i>'+icoH(id)+'</i><b></b><em></em>';b.querySelector('b').textContent=it.n;b.querySelector('em').textContent=no?'Não serve no X1':RAR[it.r][0]+' · '+ITEM_CD[it.r]+' s'+(ITEM_CHARGES[id]?' · '+ITEM_CHARGES[id]+' cargas':'');b.addEventListener('click',()=>{x1Toggle(id);openX1()});box.append(b)}
    $('x1ItN').textContent=sel.length+'/3'}show('pX1')}
function x1Go(m,on){S.x1m=m;S.cfg.mode=m;if(!mapsFor(m).includes(S.cfg.map))S.cfg.map='nacar1';save();if(on){openRooms();$('pRooms').querySelector('h2').textContent='Online · X1 e Todos contra todos';return}openSetup(false,'x1');$('setupTitle').textContent='Treino contra bots · '+MODEN[m]}
for(const b of document.querySelectorAll('#pX1 [data-go]'))b.addEventListener('click',()=>{startGesture();x1Go(b.closest('[data-m]').dataset.m,b.dataset.go==='on')});
$('x1Back').addEventListener('click',()=>show('menu'));$('x1Equip').addEventListener('click',()=>{S.x1Back=1;openEquip()});
function openRooms(){if(!homeX())$('pRooms').querySelector('h2').textContent='Jogar online';show('pRooms');$('rmStatus').textContent='';roomRefresh()}
function goFull(){try{const el=document.documentElement,r=(el.requestFullscreen||el.webkitRequestFullscreen||function(){}).call(el);if(r&&r.catch)r.catch(()=>{})}catch(e){}
  try{const r=screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape');if(r&&r.catch)r.catch(()=>{})}catch(e){}}
// só pede tela cheia se ainda não estiver nela (o aviso do navegador aparece a cada pedido) e se a opção estiver ligada
const inFull=()=>!!(document.fullscreenElement||document.webkitFullscreenElement)||matchMedia('(display-mode: fullscreen)').matches||matchMedia('(display-mode: standalone)').matches;
const startGesture=()=>{initAudio();if(isTouch&&S.autoFull&&!inFull())goFull()};window.__startGesture=startGesture;// usado pela tela de início (js/title.js)
// tela de configurar partida
let setupHost=false;
let SETUPCTX=null;
function openSetup(host,ctx){SETUPCTX=ctx||null;
  setupHost=host;$('setupTitle').textContent=host?'Criar sala':'Partida contra bots';$('setupGo').textContent=host?'Criar sala':'Começar';$('oFillW').style.display=host?'':'none';
  $('setupNote').textContent=host?'Depois de criar, passe o código da sala para seus amigos.':'';$('oRoomW').style.display=host?'':'none';syncRoomOpts();syncSetup();show('setup');
}
const DIFFN={ufacil:'Para quem está começando: os bots demoram para reagir, erram muito e andam devagar.',facil:'Bots lentos e com mira fraca.',medio:'Bots normais: às vezes se escondem e dão a volta.',dificil:'Bots rápidos que se escondem, espiam, dão a volta e combinam o bombe com granadas.',impossivel:'Bots muito bons e em equipe: plano para cada rodada, flash antes de entrar, raio-X, retomada juntos. Não veem através da parede sem item.'};
function syncSetup(){
  const c=S.cfg;
  const isB=v=>v==='bomba'||v==='mmb',grpOk=v=>homeX()?arenaM(v):homeB()?isB(v):!isB(v)&&!arenaM(v);
  {if(!grpOk(c.mode)){c.mode=homeX()?(S.x1m==='ffa6'?'ffa6':'x1'):homeB()?'bomba':'tdm';save()}for(const b of $('oMode').children)b.style.display=grpOk(b.dataset.v)?'':'none'}
  for(const b of $('oMode').children)b.classList.toggle('sel',b.dataset.v===c.mode);
  {const ok=mapsFor(c.mode);if(!ok.includes(c.map)){c.map=ok[0];save()}for(const b of $('oMap').children){b.style.display=ok.includes(b.dataset.v)?'':'none';b.style.order=arenaM(c.mode)?String(ok.indexOf(b.dataset.v)):'';b.classList.toggle('sel',b.dataset.v===c.map)}$('oMapW').style.display=c.mode==='coop'?'none':''}
  for(const b of $('oDiff').children)b.classList.toggle('sel',b.dataset.v===(c.diff||'medio'));if($('oDiffNote'))$('oDiffNote').textContent=DIFFN[c.diff]||DIFFN.medio;
  const s=$('oSize');s.textContent='';
  const z=c.mode==='zombi',bm=c.mode==='bomba',kl=c.mode==='tdm'||c.mode==='dm'||c.mode==='mmb',tm=kl||c.mode==='ctf'||c.mode==='dom';$('oSideW').style.display=z||bm?'':'none';
  {const bs=$('oSide').children;bs[0].lastChild.textContent=bm?'Ataque':'Humanos';bs[1].lastChild.textContent=bm?'Defesa':'Zumbis';bs[1].querySelector('img').src=bm?'img/char_agente.png':'img/char_zumbi.png'}$('oLimitW').style.display=kl?'':'none';if($('oTimeW'))$('oTimeW').style.display=tm?'':'none';
  for(const b of $('oMode').children)b.style.display=b.dataset.v==='coop'&&!setupHost?'none':'';if(c.mode==='coop'&&!setupHost){c.mode='tdm'}
  {const ok=v=>SETUPCTX==='treino'?v==='mmb':grpOk(v);for(const b of $('oMode').children)if(!ok(b.dataset.v))b.style.display='none';
   $('oMode').parentElement.style.display=SETUPCTX==='treino'||SETUPCTX==='x1'?'none':''}
  {const ar=arenaM(c.mode);document.getElementById('setup').classList.toggle('arena',ar);if(ar){$('oLimitW').style.display='none';if($('oTimeW'))$('oTimeW').style.display='none';$('oSideW').style.display='none'}}
  $('modeDesc').textContent=MODED[c.mode]||'';for(const b of $('oSide').children)b.classList.toggle('sel',+b.dataset.v===(c.side||0));$('oSideImg').src='img/char_'+(S.char!=='zumbi'&&CHARS[S.char]?S.char:'soldado')+'.png';
  if(c.mode==='coop'){$('oSizeL').textContent='Jogadores';const o=document.createElement('option');o.value=c.size;o.textContent='Só amigos';s.append(o);s.value=c.size}
  else if(c.mode==='x1'){$('oSizeL').textContent='Adversário';const o=document.createElement('option');o.value=1;o.textContent=setupHost?'Outro jogador (ou bot)':'1 bot';s.append(o);s.value=1}
  else if(c.mode==='ffa6'){$('oSizeL').textContent='Bots';for(const n of [1,2,3,4,5]){const o=document.createElement('option');o.value=n;o.textContent=n;s.append(o)}s.value=clamp(c.bots,1,5)}
  else if(c.mode!=='dm'&&c.mode!=='mmb'){$('oSizeL').textContent='Jogadores por time';for(const n of [1,2,3,4,5]){const o=document.createElement('option');o.value=n;o.textContent=n+' × '+n;s.append(o)}s.value=c.size}
  else{$('oSizeL').textContent='Bots';for(const n of [0,1,2,3,5,7]){const o=document.createElement('option');o.value=n;o.textContent=n;s.append(o)}s.value=c.bots}
  $('oSize').parentElement.style.display=setupHost&&arenaM(c.mode)?'none':'';
  $('oLimit').value=String(c.limit);$('oTime').value=String(c.time);$('oFill').value=c.fill?'1':'0';
  $('oInf').checked=c.inf;$('oGren').checked=c.gren;$('oFly').checked=c.fly;
}
for(const [id,k] of [['oMode','mode'],['oMap','map'],['oDiff','diff']])$(id).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S.cfg[k]=b.dataset.v;save();syncSetup()});
$('oSide').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S.cfg.side=+b.dataset.v;save();syncSetup()});
$('oSize').addEventListener('change',e=>{if(S.cfg.mode!=='dm'&&S.cfg.mode!=='mmb'&&!arenaM(S.cfg.mode))S.cfg.size=+e.target.value;else S.cfg.bots=+e.target.value;save()});
$('oLimit').addEventListener('change',e=>{S.cfg.limit=+e.target.value;save()});
$('oTime').addEventListener('change',e=>{S.cfg.time=+e.target.value;save()});
$('oFill').addEventListener('change',e=>{S.cfg.fill=+e.target.value;save()});
for(const [id,k] of [['oInf','inf'],['oGren','gren'],['oFly','fly']])$(id).addEventListener('change',e=>{S.cfg[k]=e.target.checked;save()});
$('setupGo').addEventListener('click',()=>{initAudio();const cfg=copy(S.cfg);if(cfg.map==='custom'){if(!S.custom){$('setupNote').textContent='Você ainda não fez um mapa. Abra o Editor de mapas no menu.';return}cfg.cm=S.custom}if(setupHost)netHost(cfg,0);else startMatch('local',cfg)});
$('setupBack').addEventListener('click',()=>{if(homeX()){if(setupHost)show('pRooms');else openX1();return}if(homeB()){show(setupHost?'pRooms':'pBomb');return}if(setupHost)openMP();else show('pPlay')});
// personagem
function useChar(id){const sd=sideOf(id);if(homeX())S.charX1=id;else{if(sd==='r')S.charR=id;else S.char=id;S.side=sd}save();menuModels();renderTop()}
function menuModels(){if(mode)return;const mc=homeX()&&CHARS[S.charX1]?S.charX1:S.char;if(me.char!==mc){me.char=mc;rebuildModel(me)}if(twin.char!==S.charR){twin.char=S.charR;rebuildModel(twin)}twin.main=me.main;twin.sec=me.sec;equip(twin)}
function setChar(d,sd){const x=homeX(),L=PLAY_CHARS.filter(id=>charOwned(id)&&(x||sideOf(id)===sd));const c=x?S.charX1:sd==='r'?S.charR:S.char;let i=L.indexOf(c);i=(i+d+L.length)%L.length;useChar(L[i])}
{const tb=$('tintSel');for(const c of TINTS){const b=document.createElement('button');b.type='button';b.dataset.c=c;b.style.background=c||'linear-gradient(135deg,#888 50%,#444 50%)';b.title=c?'Cor':'Original';b.setAttribute('aria-label',c?'Cor '+c:'Cor original');
   b.addEventListener('click',()=>{S.tint=c;save();me.tint=c;applySkin(me);syncSkin()});tb.append(b)}
 const gb=$('gskSel');for(const k in GSKINS){const b=document.createElement('button');b.type='button';b.dataset.k=k;b.textContent=GSKINS[k];b.addEventListener('click',()=>{S.gskin=k;save();me.gskin=k;applySkin(me);syncSkin()});gb.append(b)}}
function syncSkin(){for(const b of $('tintSel').children)b.classList.toggle('sel',b.dataset.c===(S.tint||''));for(const b of $('gskSel').children)b.classList.toggle('sel',b.dataset.k===(S.gskin||''))}
syncSkin();
for(const b of document.querySelectorAll('.lvtest button'))b.addEventListener('click',()=>{const d=+b.dataset.l;P.lvl=d===100?100:Math.max(1,Math.min(100,P.lvl+d));P.xp=0;
  if(!charOwned(S.char))S.char='sold1';if(!charOwned(S.charR))S.charR='alien1';save();menuModels();renderTop();renderProf()});
$('chPrev').addEventListener('click',()=>setChar(-1,'b'));$('chNext').addEventListener('click',()=>setChar(1,'b'));$('chPrevR').addEventListener('click',()=>setChar(-1,'r'));$('chNextR').addEventListener('click',()=>setChar(1,'r'));$('chName').textContent=CHARS[S.char].name;
$('pname').value=S.name;
$('pname').addEventListener('input',e=>{S.name=e.target.value.trim().slice(0,14)||'Jogador';me.name=S.name;save();renderTop()});
$('mTrain').addEventListener('click',()=>{startGesture();startTraining()});
$('mBots').addEventListener('click',()=>{startGesture();openSetup(false)});
$('mMP').addEventListener('click',()=>{startGesture();openMP()});
$('mCfg').addEventListener('click',openCfg);
$('mpBack').addEventListener('click',()=>{netClose();show('pPlay')});
$('mpHost').addEventListener('click',()=>{initAudio();openSetup(true)});
$('mpJoin').addEventListener('click',()=>{initAudio();netJoin($('mpCode').value)});
$('mpCode').addEventListener('keydown',e=>{if(e.key==='Enter')netJoin($('mpCode').value)});
$('loadGo').addEventListener('click',()=>{initAudio();if(loadKind==='prep'&&arenaMode()&&prepT>0&&me.alive)arenaReady();if(!me.alive)respawnMe();else{hideAll();paused=false;lockMouse()}});
$('loadMenu').addEventListener('click',toMenu);
for(const k of ZT_IDS){const b=document.createElement('button');b.type='button';b.dataset.z=k;const n=document.createElement('b');n.textContent=ZT[k].name;const d=document.createElement('small');d.textContent=ZT[k].desc;b.append(n,d);
  b.addEventListener('click',()=>{S.ztype=k;save();cache.zp='';if(me.zombie&&me.alive&&prepT>0){me.zt=k;setZombie(me,true)}});$('zpick').append(b)}
$('tc').addEventListener('click',e=>{e.stopPropagation();document.body.classList.add('showboard');clearTimeout(SPEC.bt);SPEC.bt=setTimeout(()=>document.body.classList.remove('showboard'),5000)});
$('specPrev').addEventListener('click',()=>specNext(-1));$('specNext').addEventListener('click',()=>specNext(1));
$('chatBtn').addEventListener('click',e=>{e.stopPropagation();openChat(!$('chatMenu').classList.contains('show'))});
CHATS.forEach((m,i)=>{const b=document.createElement('button');b.type='button';b.textContent=(i+1)+'. '+m;b.addEventListener('click',e=>{e.stopPropagation();openChat(false);if(mode==='mp'){netSend({t:'chat',id:me.id,m:i});chatSay(i,me)}});$('chatMenu').append(b)});
$('lobGo').addEventListener('click',()=>{initAudio();goNow()});
$('warmGo').addEventListener('click',e=>{e.stopPropagation();warmStart()});$('warmGo').addEventListener('pointerdown',e=>e.stopPropagation());
$('lobInvite').addEventListener('click',shareInvite);
$('mpInvite').addEventListener('click',shareInvite);
$('lobLeave').addEventListener('click',toMenu);
$('endAgain').addEventListener('click',()=>{if(RP.on)stopReplay();if(mode==='training')startTraining();else if(mode==='local')startMatch('local',G);else if(mode==='mp'&&NET.host)restartMatch()});
$('endMenu').addEventListener('click',toMenu);
$('endReplay').addEventListener('click',()=>{if(mode)startReplay()});
$('rpExit').addEventListener('click',stopReplay);
$('gear').addEventListener('click',()=>{if(!editing)openCfg()});
$('mapBtn').addEventListener('click',e=>{e.stopPropagation();if(!editing&&mode)toggleBigMap()});
$('cfgBack').addEventListener('click',closeCfg);
$('cfgMenu').addEventListener('click',toMenu);
$('cfgFull').addEventListener('click',goFull);
$('cfgReset').addEventListener('click',()=>{if(!confirm('Restaurar o padrão? Isso apaga a posição dos botões, do placar e as sensibilidades que você ajustou.'))return;Object.assign(S,{sens:1,size:1,alpha:.8,invert:false,layout:copy(DEF_LAYOUT),hud:{},csz:{}});save();syncCfg();applyLayout()});
$('cfgEdit').addEventListener('click',()=>{editing=true;document.body.classList.add('editing');$('cfg').classList.remove('show');document.body.classList.remove('ovopen')});
$('editDone').addEventListener('click',()=>{edSel(null);editing=false;document.body.classList.remove('editing');save();applyLayout();show('cfg')});
$('editReset').addEventListener('click',()=>{S.layout=copy(DEF_LAYOUT);S.hud={};S.csz={};applyLayout();edSel(null)});
// tamanho de cada botão (ou parte da tela) na hora de arrumar
const EDS={key:null,el:null};
function edSel(key,el){if(EDS.el)EDS.el.classList.remove('esel');EDS.key=key;EDS.el=el||null;if(el)el.classList.add('esel');
  $('edSizeW').classList.toggle('on',!!key);$('edSizeLbl').textContent=key?Math.round(((S.csz||{})[key]||1)*100)+'%':''}
function edSize(d){if(!EDS.key)return;S.csz=S.csz||{};const v=Math.round(clamp(((S.csz[EDS.key]||1)+d),.5,2.2)*10)/10;S.csz[EDS.key]=v;applyLayout();edSel(EDS.key,EDS.el);save()}
$('edMinus').addEventListener('click',()=>edSize(-.1));$('edPlus').addEventListener('click',()=>edSize(.1));
// editor da mira
const XCOLS=['#ffffff','#39e6ff','#7dff6b','#ffe14a','#ffbf3c','#ff4d4d','#ff5ad1','#b18cff','#000000'];
function xPreview(){const cv=$('xprev');drawCross(cv,S.cross,0,false,2.2);cache.xk=''}
function syncX(){
  const c=S.cross;for(const b of $('xStyle').children)b.classList.toggle('sel',b.dataset.v===c.style);
  for(const b of $('xCols').querySelectorAll('button'))b.classList.toggle('sel',b.dataset.c===c.color);$('xColor').value=/^#[0-9a-f]{6}$/i.test(c.color)?c.color:'#ffffff';
  for(const [id,k] of [['xSize','size'],['xThick','thick'],['xGap','gap'],['xAlpha','alpha']]){$(id).value=c[k];$(id+'O').textContent=k==='alpha'?Math.round(c[k]*100)+'%':c[k]}
  for(const [id,k] of [['xOutline','outline'],['xDot','dot'],['xDyn','dyn']])$(id).checked=!!c[k];
  $('xGridW').style.display=c.style==='custom'?'':'none';
  const cells=$('xGrid').children;for(let i=0;i<225;i++)cells[i].classList.toggle('on',c.px[i]==='1');
  xPreview();
}
function openX(){show('xed');syncX()}
{const gr=$('xGrid');for(let i=0;i<225;i++){const b=document.createElement('i');b.dataset.i=i;gr.append(b)}
  let paint=null;const at=e=>{const el=document.elementFromPoint(e.clientX,e.clientY);return el&&el.parentNode===gr?+el.dataset.i:-1};
  const setPx=(i,v)=>{if(i<0)return;const a=S.cross.px.split('');a[i]=v;S.cross.px=a.join('');gr.children[i].classList.toggle('on',v==='1');xPreview()};
  gr.addEventListener('pointerdown',e=>{e.preventDefault();const i=at(e);if(i<0)return;paint=S.cross.px[i]==='1'?'0':'1';setPx(i,paint);try{gr.setPointerCapture(e.pointerId)}catch(_){}});
  gr.addEventListener('pointermove',e=>{if(paint)setPx(at(e),paint)});
  const up=()=>{if(paint){paint=null;save()}};gr.addEventListener('pointerup',up);gr.addEventListener('pointercancel',up);
  const cb=$('xCols');for(const c of XCOLS){const b=document.createElement('button');b.type='button';b.dataset.c=c;b.style.background=c;b.setAttribute('aria-label','Cor '+c);b.addEventListener('click',()=>{S.cross.color=c;save();syncX()});cb.append(b)}
  $('xColor').addEventListener('input',e=>{S.cross.color=e.target.value;save();syncX()});
  $('xStyle').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S.cross.style=b.dataset.v;save();syncX()});
  for(const [id,k] of [['xSize','size'],['xThick','thick'],['xGap','gap'],['xAlpha','alpha']])$(id).addEventListener('input',e=>{S.cross[k]=+e.target.value;save();syncX()});
  for(const [id,k] of [['xOutline','outline'],['xDot','dot'],['xDyn','dyn']])$(id).addEventListener('change',e=>{S.cross[k]=e.target.checked;save();syncX()});
  $('xClear').addEventListener('click',()=>{S.cross.px='0'.repeat(225);save();syncX()});
  $('xReset').addEventListener('click',()=>{if(!confirm('Restaurar a mira padrão?'))return;S.cross=Object.assign({},XDEF);save();syncX()});
  $('xBack').addEventListener('click',()=>{cache.xk='';show('cfg')});
  $('cfgCross').addEventListener('click',openX);
  $('cfgKeys').addEventListener('click',keysMenu);
  $('kBack').addEventListener('click',()=>{KEYWAIT=null;keyHudDraw();openCfg()});
  $('kReset').addEventListener('click',()=>{if(!confirm('Restaurar todas as teclas e botões do mouse para o padrão?'))return;S.keys=Object.assign({},KDEF);S.mouse=Object.assign({},MDEF);save();keyHudDraw();keysMenu()});
  $('kHud').addEventListener('change',e=>{S.keyHud=e.target.checked;save();document.body.classList.toggle('nokeyhud',!S.keyHud)});
  document.body.classList.toggle('nokeyhud',S.keyHud===false);keyHudDraw();
}
// ---------- editor de mapas 3D (modo criativo) ----------
const ED3={data:null,blocks:null,mk:[],hot:[1,2,3,12,'r'],sel:0,fly:true,tgt:null,ghost:null,mkBoxes:[],rep:0,dirty:false,labels:null};
function edItems(){return Object.keys(BTYPES).map(Number).concat(Object.keys(BMARK))}
function edName(k){return BTYPES[k]?BTYPES[k].n:BMARK[k].n}
function edColor(k){const c=BTYPES[k]?BTYPES[k].c:BMARK[k].c;return '#'+c.toString(16).padStart(6,'0')}
function openEditor(){
  const c=cleanCustom(S.custom);$('edContinue').style.display=c?'':'none';if(c)$('edContName').textContent=c.name+' · '+c.n+'×'+c.n;
  $('edName').value=c?c.name:'Meu mapa';$('edInfo').textContent='';show('mapEd');
}
function edLoad(c){ED3.data=c;ED3.blocks=new Map();for(const b of decBlocks(c.bl))ED3.blocks.set(b[0]+','+b[1]+','+b[2],b);ED3.mk=c.mk.slice()}
function edPack(){return {v:2,name:ED3.data.name,n:ED3.data.n,bl:encBlocks([...ED3.blocks.values()]),mk:ED3.mk.slice()}}
function edRebuild(){ED3.data=edPack();buildCustom(ED3.data,true);ED3.ghost=null;edGhost()}
function startEditor(c){
  if(mode==='mp')netClose();clearInput();resetCommon();mode='editor';paused=false;G=Object.assign({},cleanCfg({mode:'tdm',map:'praia'}),{inf:true});teamStyle(false);
  edLoad(c);edRebuild();me.alive=true;me.joined=true;me.zombie=false;me.hp=100;me.model.g.visible=false;me.stance=0;me.vy=0;me.cur='prim';
  me.pos.set(0,3,c.n*BC/2-6);me.yaw=0;me.pitch=-.25;ED3.fly=true;
  document.body.classList.add('editor');document.querySelector('.ctl[data-id=jump] span').textContent='Subir';document.querySelector('.ctl[data-id=crouch] span').textContent='Descer';
  hideAll();edBar();lockMouse();last=performance.now();
}
function edExit(){if(!document.body.classList.contains('editor'))return;document.body.classList.remove('editor');document.querySelector('.ctl[data-id=jump] span').textContent='Pular';document.querySelector('.ctl[data-id=crouch] span').textContent='Agachar';$('edInv').classList.remove('show');$('edMenu').classList.remove('show')}
function edSave(){S.custom=edPack();save()}
function edBar(){
  const el=$('edBar');el.textContent='';ED3.hot.forEach((k,i)=>{const b=document.createElement('button');b.type='button';b.className='edslot'+(i===ED3.sel?' sel':'');const sw=document.createElement('i');sw.style.background=edColor(k);
    const s_=document.createElement('span');s_.textContent=edName(k);b.append(sw,s_);b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();ED3.sel=i;edBar();edGhost()});el.append(b)});
  $('edFly').textContent=ED3.fly?'Voando':'Andando';
}
function edInv(open){
  const el=$('edInvGrid');if(open){el.textContent='';for(const k of edItems()){const b=document.createElement('button');b.type='button';const sw=document.createElement('i');sw.style.background=edColor(k);const s_=document.createElement('span');s_.textContent=edName(k);b.append(sw,s_);
    b.addEventListener('click',()=>{ED3.hot[ED3.sel]=k;edBar();edInv(false)});el.append(b)}}
  $('edInv').classList.toggle('show',open);if(open)unlock();else lockMouse();
}
const _eo=new T.Vector3(),_ed=new T.Vector3();
// o que a mira está tocando: bloco, chão ou marcador
function edRay(){
  _eo.copy(camera.position);camera.getWorldDirection(_ed);let best=null,bt=9;
  for(const b of boxes.concat(ED3.mkBoxes)){const t=rayBox(_eo,_ed,b);if(t>0&&t<bt){bt=t;best=b}}
  if(!best)return null;const p=_eo.clone().addScaledVector(_ed,bt),e=.002,n=new T.Vector3();
  if(Math.abs(p.x-best.minX)<e)n.set(-1,0,0);else if(Math.abs(p.x-best.maxX)<e)n.set(1,0,0);else if(Math.abs(p.y-best.minY)<e)n.set(0,-1,0);else if(Math.abs(p.y-best.maxY)<e)n.set(0,1,0);else if(Math.abs(p.z-best.minZ)<e)n.set(0,0,-1);else n.set(0,0,1);
  return {p,n,b:best};
}
function edCellOf(p){const n=ED3.data.n,h=n*BC/2;return [Math.floor((p.x+h)/BC),Math.floor(p.y/BC+1e-4),Math.floor((p.z+h)/BC)]}
function edGhost(){
  if(mode!=='editor')return;if(!ED3.ghost){ED3.ghost=new T.LineSegments(new T.EdgesGeometry(boxGeo(BC+.02,BC+.02,BC+.02)),new T.LineBasicMaterial({color:0xffffff}));world.add(ED3.ghost)}
  const r=edRay();ED3.tgt=r;if(!r){ED3.ghost.visible=false;return}
  const q=r.p.clone().addScaledVector(r.n,.05),[ix,iy,iz]=edCellOf(q),n=ED3.data.n;
  if(ix<0||iz<0||ix>=n||iz>=n||iy<0||iy>=BH){ED3.ghost.visible=false;return}
  const a=edWorld(n,ix,iy,iz);ED3.ghost.position.set(a.x,a.y+BC/2,a.z);ED3.ghost.visible=true;ED3.ghost.material.color.setHex(BMARK[ED3.hot[ED3.sel]]?BMARK[ED3.hot[ED3.sel]].c:0x101418);
}
function edPlace(){
  const r=ED3.tgt;if(!r)return;const k=ED3.hot[ED3.sel],n=ED3.data.n,[ix,iy,iz]=edCellOf(r.p.clone().addScaledVector(r.n,.05));
  if(ix<0||iz<0||ix>=n||iz>=n||iy<0||iy>=BH)return;const key=ix+','+iy+','+iz;
  if(BMARK[k]){if(ED3.blocks.has(key))return;if(k==='A'||k==='B')ED3.mk=ED3.mk.filter(q=>q[3]!==k);else if(ED3.mk.filter(q=>q[3]===k).length>=8){sub('No máximo 8 lugares de nascer por time',1.4);return}
    ED3.mk=ED3.mk.filter(q=>!(q[0]===ix&&q[1]===iy&&q[2]===iz));ED3.mk.push([ix,iy,iz,k]);edRebuild();tone(700,900,.06,.05,'square');return}
  if(ED3.blocks.has(key))return;if(ED3.blocks.size>=BLMAX){sub('Limite de blocos atingido',1.4);return}
  const a=edWorld(n,ix,iy,iz);if(Math.abs(me.pos.x-a.x)<BC/2+.35&&Math.abs(me.pos.z-a.z)<BC/2+.35&&me.pos.y<a.y+BC&&me.pos.y+1.8>a.y)return; // não prende você dentro do bloco
  let rot=0;if(BTYPES[k].stair){const fx=-Math.sin(me.yaw),fz=-Math.cos(me.yaw);rot=Math.abs(fz)>Math.abs(fx)?(fz<0?0:2):(fx>0?1:3)}
  ED3.blocks.set(key,[ix,iy,iz,k,rot]);ED3.mk=ED3.mk.filter(q=>!(q[0]===ix&&q[1]===iy&&q[2]===iz));edRebuild();tone(500,700,.05,.05,'square');
}
function edBreak(){
  const r=ED3.tgt;if(!r)return;
  if(r.b.m){ED3.mk=ED3.mk.filter(q=>q!==r.b.m);edRebuild();noise(.08,.1,'bandpass',900);return}
  const [ix,iy,iz]=edCellOf(r.p.clone().addScaledVector(r.n,-.05)),key=ix+','+iy+','+iz;
  if(ED3.blocks.delete(key)){edRebuild();noise(.08,.12,'bandpass',600)}
}
function edTick(dt){
  time+=dt;let mx=stick.x,my=-stick.y;
  if(keys.has(KEYB('up'))||keys.has('ArrowUp'))my+=1;if(keys.has(KEYB('down'))||keys.has('ArrowDown'))my-=1;if(keys.has(KEYB('right'))||keys.has('ArrowRight'))mx+=1;if(keys.has(KEYB('left'))||keys.has('ArrowLeft'))mx-=1;
  mx+=GP.mx;my+=GP.my;
  const ml=Math.hypot(mx,my);if(ml>1){mx/=ml;my/=ml}
  const sy=Math.sin(me.yaw),cy=Math.cos(me.yaw),sp=ED3.fly?11:7,vx=(-sy*my+cy*mx)*sp,vz=(-cy*my-sy*mx)*sp;
  const up=(press.up||keys.has('Space')?1:0)-(press.down||keys.has('ShiftLeft')||keys.has('KeyC')?1:0);
  if(ED3.fly){const py=me.pos.y;me.pos.x+=vx*dt;me.pos.z+=vz*dt;pushOut(me.pos,.4,me.pos.y);me.pos.y+=up*8*dt;
    const g=groundAt(me.pos.x,me.pos.z,Math.max(py,me.pos.y),.3);if(me.pos.y<g)me.pos.y=g;const c=ceilAt(me.pos.x,me.pos.z,py,.3);if(me.pos.y+1.8>c)me.pos.y=Math.max(py,c-1.8);
    me.pos.y=Math.min(me.pos.y,BH*BC+6);me.vy=0;me.ground=false;me.moveAmt=Math.min(1,Math.hypot(vx,vz)/6)}
  else{moveFighter(me,vx,vz,up>0&&me.ground,false,dt)}
  const h=ED3.data.n*BC/2;me.pos.x=clamp(me.pos.x,-h+.5,h-.5);me.pos.z=clamp(me.pos.z,-h+.5,h-.5);
  if(ED3.hold){ED3.rep-=dt;if(ED3.rep<=0){ED3.rep=.22;if(ED3.hold==='p')edPlace();else edBreak()}}
  edGhost();
  txt('edTip',edName(ED3.hot[ED3.sel])+' · '+ED3.blocks.size+' blocos · '+ED3.data.n+'×'+ED3.data.n);
}
{
  for(const b of $('edSizes').children)b.addEventListener('click',()=>{const n=+b.dataset.n;if(S.custom&&!confirm('Começar um mapa novo? O mapa salvo vai ser trocado quando você salvar.'))return;initAudio();
    startEditor({v:2,name:($('edName').value.trim()||'Meu mapa').slice(0,20),n,bl:'',mk:[]})});
  $('edContinue').addEventListener('click',()=>{initAudio();const c=cleanCustom(S.custom);if(c){c.name=($('edName').value.trim()||c.name).slice(0,20);startEditor(c)}});
  $('edBack').addEventListener('click',()=>show('pPlay'));
  $('mEditor').addEventListener('click',()=>{startGesture();openEditor()});
  const hold=(id,k)=>{const el=$(id);el.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(mode!=='editor')return;ED3.hold=k;ED3.rep=0});
    const up=()=>{ED3.hold=null};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('pointerleave',up)};
  hold('edPlace','p');hold('edBreak','b');
  $('edFly').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();ED3.fly=!ED3.fly;edBar()});
  $('edInvBtn').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();edInv(true)});
  $('edInvClose').addEventListener('click',()=>edInv(false));
  $('edMenuBtn').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();unlock();$('edMenuName').value=ED3.data.name;$('edMenu').classList.add('show')});
  $('edMenuName').addEventListener('input',e=>{ED3.data.name=e.target.value.trim().slice(0,20)||'Meu mapa'});
  $('edMSave').addEventListener('click',()=>{edSave();$('edMNote').textContent='Mapa salvo! Escolha "Meu mapa" ao criar uma partida.'});
  $('edMTest').addEventListener('click',()=>{edSave();edExit();const m=mapsFor(S.cfg.mode).includes('custom')&&S.cfg.mode!=='coop'?S.cfg.mode:'tdm';startMatch('local',Object.assign(copy(S.cfg),{mode:m,map:'custom',cm:S.custom}))});
  $('edMBack').addEventListener('click',()=>{$('edMenu').classList.remove('show');$('edMNote').textContent='';lockMouse()});
  $('edMExit').addEventListener('click',()=>{edSave();$('edMenu').classList.remove('show');toMenu()});
}
function syncCfg(){
  $('sSens').value=S.sens;$('sSize').value=S.size;$('sAlpha').value=S.alpha;$('sInv').checked=S.invert;$('sSnd').checked=S.sound;$('sQ').value=S.quality;$('sFps').checked=!!S.fpsShow;$('sFpsCap').value=String(S.fpsCap||0);qNote();$('sMap').value=S.mmRot?'girar':'norte';$('sFull').checked=S.autoFull!==false;$('sMusic').checked=!!S.music;$('sVoice').checked=!!S.voice;$('sAssist').checked=!!S.assist;$('sFpv').checked=!!S.fpv;if($('sRig'))$('sRig').checked=S.rigAnim!==false;
  $('sMSens').value=S.msens||1;$('sMSensA').value=S.msensAim||1;$('oMSens').textContent=(+(S.msens||1)).toFixed(2);$('oMSensA').textContent=(+(S.msensAim||1)).toFixed(2);
  if($('sVmX'))syncVm();
  $('oSens').textContent=(+S.sens).toFixed(2);$('oSize2').textContent=Math.round(S.size*100)+'%';$('oAlpha').textContent=Math.round(S.alpha*100)+'%';
}
for(const [id,k] of [['sSens','sens'],['sSize','size'],['sAlpha','alpha'],['sMSens','msens'],['sMSensA','msensAim']])$(id).addEventListener('input',e=>{S[k]=+e.target.value;save();syncCfg();applyLayout()});
$('sInv').addEventListener('change',e=>{S.invert=e.target.checked;save()});
// ajuste da arma na tela (primeira pessoa): vale na hora, em todas as armas
function syncVm(){const o=S.vmo||{};for(const k of ['x','y','z']){const K=k.toUpperCase(),v=+o[k]||0;$('sVm'+K).value=v;$('oVm'+K).textContent=(v>0?'+':'')+Math.round(v*100)}$('sVmL').checked=!!S.vmL}
for(const k of ['x','y','z'])$('sVm'+k.toUpperCase()).addEventListener('input',e=>{S.vmo=Object.assign({x:0,y:0,z:0},S.vmo||{});S.vmo[k]=+e.target.value;save();syncVm()});
$('sVmL').addEventListener('change',e=>{S.vmL=e.target.checked;save()});
$('cfgVmReset').addEventListener('click',()=>{S.vmo={x:0,y:0,z:0};S.vmL=false;save();syncVm()});
$('sSnd').addEventListener('change',e=>{S.sound=e.target.checked;save()});
$('sQ').addEventListener('change',e=>{S.quality=e.target.value;QL.auto='';save();resize();qLights(true);qNote()});
$('sFps').addEventListener('change',e=>{S.fpsShow=e.target.checked;save();fpsBox()});
$('sFpsCap').addEventListener('change',e=>{S.fpsCap=+e.target.value||0;save()});
$('sMap').addEventListener('change',e=>{S.mmRot=e.target.value==='girar';save()});
$('sFull').addEventListener('change',e=>{S.autoFull=e.target.checked;save()});
$('sMusic').addEventListener('change',e=>{S.music=e.target.checked;save();musicOn(!mode)});
$('sVoice').addEventListener('change',e=>{S.voice=e.target.checked;save();if(S.voice)say('Narrador ligado')});
$('sAssist').addEventListener('change',e=>{S.assist=e.target.checked;save()});
$('sFpv').addEventListener('change',e=>{S.fpv=e.target.checked;save()});
$('sRig').addEventListener('change',e=>{S.rigAnim=e.target.checked;save();for(const id in CHARS)if(CHARS[id].rig){ensureChar(id);rigRebuild(id)}});
$('camBtn').addEventListener('click',e=>{e.stopPropagation();S.fpv=!S.fpv;save();sub(S.fpv?'Primeira pessoa':'Terceira pessoa',1)});
// minimapa: tocar = mais perto/mais longe na bolinha; segurar = mapa inteiro; tocar no mapa inteiro = fechar
$('mm').addEventListener('pointerdown',e=>{if(editing||!mode)return;e.preventDefault();e.stopPropagation();try{$('mm').setPointerCapture(e.pointerId)}catch(_){}
  if(MM.big){toggleBigMap();MM.hold=null;return}
  clearTimeout(MM.hold);MM.hold=setTimeout(()=>{MM.hold=null;toggleBigMap()},450)});
$('mm').addEventListener('pointerup',e=>{if(editing||!mode)return;e.stopPropagation();if(MM.hold){clearTimeout(MM.hold);MM.hold=null;MM.far=!MM.far}});
$('mm').addEventListener('pointercancel',()=>{clearTimeout(MM.hold);MM.hold=null});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode&&!overlayOpen())openCfg()});
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&mode==='editor'){if(!$('edInv').classList.contains('show')&&!$('edMenu').classList.contains('show')){$('edMenuName').value=ED3.data.name;$('edMenu').classList.add('show')}return}if(!document.pointerLockElement&&mode&&!isTouch&&!overlayOpen()&&!document.getElementById('tabOv')&&!document.querySelector('#campoBar button:hover')&&me.alive)openCfg()});

/* =================== entrada =================== */
const ptr=new Map();
const canPlay=()=>mode&&!paused&&me.alive&&!overlayOpen()&&!editing;
function look(dx,dy,k){if(FL.hold){FL.yaw-=dx*k*1.2;FL.pitch=clamp(FL.pitch+dy*k*1.2,-.85,.95);FL.moved+=Math.abs(dx)+Math.abs(dy);return}const z=me.zoom?fov/66:1;if(RC.acc>0){RC.mv=(RC.mv||0)+(Math.abs(dx)+Math.abs(dy))*k*S.sens*z;if(RC.mv>.03)RC.acc=0}me.yaw-=dx*k*S.sens*z;me.pitch=clamp(me.pitch-(S.invert?-dy:dy)*k*S.sens*z,-1.05,1.1)}
function toggleZoom(){if(me.cur==='prim'&&(WEAP[me.prim].scope||WEAP[me.prim].ads)&&me.reload<=0){me.qsOff=0;if(WEAP[me.prim].scope){if(!me.zoom){me.zoom=true;me.zLv=1}else if(me.zLv!==2&&!WEAP[me.prim].zl1)me.zLv=2;else{me.zoom=false;me.zLv=0}}else me.zoom=!me.zoom;sfx.zoom()}}
// câmera livre (botão do olho com setas): segurar e arrastar gira a câmera em volta do boneco (a mira continua na frente);
// soltar volta para trás do boneco. Tocar sem arrastar liga/desliga a câmera fixa de frente.
const FL={hold:false,yaw:0,pitch:0,moved:0,front:false,view(){return this.hold||this.front}};
function flDown(){FL.hold=true;FL.moved=0}
function flUp(){FL.hold=false;if(FL.moved<12){FL.front=!FL.front;sub(FL.front?'Câmera de frente (toque de novo para voltar)':'Câmera normal',1.2)}FL.yaw=0;FL.pitch=0}
function act(a,down){
  if(a==='freelook'){if(down)flDown();else flUp();return}
  if(a==='inspect'){if(down&&mode&&canPlay())inspToggle();return}
  if(mode&&mode!=='editor'){if(me.invis>0&&down&&a!=='item')me.invis=0;
    if(DRN.on){if(a==='jump'){DRN.up=down;return}if(a==='crouch'){DRN.down=down;return}if(a==='fire'){press.fire=down;return}if((a==='item'||a==='item2'||a==='item3')&&down){droneEnd();return}return}
    if(a==='rotL'||a==='rotR'){if(down&&me.use&&me.use.place)me.use.rot+=(a==='rotL'?1:-1)*Math.PI/8;return}
    if(a==='item'){if(down&&canPlay())useItem(me,0);return}
    if(a==='item2'){if(down&&canPlay())useItem(me,1);return}
    if(a==='item3'){if(down&&canPlay()&&cdMode())useItem(me,2);return}
    if(a==='crouch'&&!down)return}
  if(mode==='editor'){if(a==='jump')press.up=down;else if(a==='crouch')press.down=down;return}
  if(a==='action'&&bombMode()&&mode){const v=!!(down&&canPlay());if(v!==!!press.act){press.act=v;if(mode==='mp'&&!NET.host)netSend({t:'bh',on:v?1:0})}if(!down||bombAction(me))return}
  if(a==='shop'){if(down&&mode&&G.mode==='campo'){openLoad('campo');return}if(down&&arenaShopOk()){openLoad(prepT>0?'prep':'campo');return}if(down&&mode&&prepT>0&&shopMode()&&me.alive)openLoad('prep');return}
  if(a==='fire'){press.fire=down;if(down)me.protect=0;return}
  if(a==='jump'){if(down){if(!canPlay())return;if(me.slide)return;if(!me.zombie&&tryMantle(me))return;if(me.stance){me.stance=0;return}if(me.ground){me.vy=(me.jumpV||7.9)*(bombStyle()?.92:1);me.ground=false}else if(G.fly&&!me.zombie&&me.fuel>0)press.fly=true}else press.fly=false;return}
  if(a==='crouch'&&down&&canPlay()&&me.ground&&me.stance===0&&!me.zombie&&!me.slide&&(me.moveAmt||0)>.72){const l=Math.hypot(me.lvx||0,me.lvz||0)||1;me.slide={t:.75,dx:(me.lvx||0)/l,dz:(me.lvz||0)/l};me.stance=1;noise(.35,.1,'lowpass',900);return}
  if(a==='prone'&&bombStyle())return;
  if(a==='crouch'||a==='prone'){if(down&&canPlay()){const t=a==='crouch'?1:2;me.stance=me.stance===t?0:t;if(me.stance)me.zoom=me.zoom&&true}return}
  if(a==='grenade'){if(down){if(canPlay()&&(me.zombie?me.rockCd<=0:(G.gren&&nadeN(me)>0&&me.stun<=0))){press.gren=true;press.grenT=performance.now();sfx.pin()}}else if(press.gren){press.gren=false;if(canPlay())throwGrenade(me,camDir.clone(),nadePow((performance.now()-(press.grenT||0))/1000))}return}
  if(down&&canPlay()){if(a==='action'){const dp=!me.veh&&nearDrop(me);if(dp){pickDrop(me,dp);return}if(me.veh){exitVeh(me);return}const vv=nearVeh(me);if(vv&&!nearInter(me,1.2)){enterVeh(me,vv);return}const it=nearInter(me);if(it)useInter(it)}else if(a==='reload')startReload(me);else if(a==='swap'){if(hotOn())hotNext(me,1);else swapWeapon(me)}else if(a==='gswap')cycleNade(me);else if(a==='streak')useReward();else if(a==='skill'&&me.zombie)dash(me);else if(a==='skill')useSkill(me);else if(a==='scope')toggleZoom()}
}
function setStick(p,x,y){const r=p.el.getBoundingClientRect(),R=r.width/2;let dx=(x-r.left-R)/R,dy=(y-r.top-R)/R;const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}stick.x=dx;stick.y=dy;$('knob').style.transform='translate('+dx*R*.55+'px,'+dy*R*.55+'px)'}
$('look').addEventListener('pointerdown',e=>{
  if(editing||!canPlay())return;
  if(e.pointerType==='mouse'&&!isTouch){lockMouse();return}
  try{e.target.setPointerCapture(e.pointerId)}catch(_){}ptr.set(e.pointerId,{kind:'look',x:e.clientX,y:e.clientY});
});
for(const el of ctlEls){
  el.addEventListener('pointerdown',e=>{
    e.preventDefault();e.stopPropagation();try{el.setPointerCapture(e.pointerId)}catch(_){}
    const id=el.dataset.id;
    if(editing){ptr.set(e.pointerId,{kind:'drag',el,id});edSel(id,el);return}
    if(!canPlay())return;initAudio();
    if(id==='stick'){const p={kind:'stick',el};ptr.set(e.pointerId,p);setStick(p,e.clientX,e.clientY);return}
    ptr.set(e.pointerId,{kind:'btn',el,id,x:e.clientX,y:e.clientY});el.classList.add('on');act(id,true);
  });
}
for(const el of hmEls){
  el.addEventListener('pointerdown',e=>{
    if(!editing)return;e.preventDefault();e.stopPropagation();try{el.setPointerCapture(e.pointerId)}catch(_){}
    edSel('h_'+el.dataset.hid,el);const r=el.getBoundingClientRect();ptr.set(e.pointerId,{kind:'hdrag',el,id:el.dataset.hid,ox:e.clientX-(r.left+r.width/2),oy:e.clientY-(r.top+r.height/2)});
  });
}
addEventListener('pointermove',e=>{
  const p=ptr.get(e.pointerId);if(!p)return;
  if(p.kind==='btn'&&p.id==='freelook'){const dx=e.clientX-p.x,dy=e.clientY-p.y;FL.yaw-=dx*.009;FL.pitch=clamp(FL.pitch+dy*.007,-.85,.95);FL.moved+=Math.abs(dx)+Math.abs(dy);p.x=e.clientX;p.y=e.clientY;return}
  if(p.kind==='look'||(p.kind==='btn'&&(p.id==='fire'||p.id==='grenade'))){look(e.clientX-p.x,e.clientY-p.y,.0058);p.x=e.clientX;p.y=e.clientY}
  else if(p.kind==='stick')setStick(p,e.clientX,e.clientY);
  else if(p.kind==='drag'){const x=clamp(e.clientX/innerWidth,.03,.97),y=clamp(e.clientY/innerHeight,.05,.95);S.layout[p.id]=[x,y];p.el.style.left=x*innerWidth+'px';p.el.style.top=y*innerHeight+'px'}
  else if(p.kind==='hdrag'){const x=clamp((e.clientX-p.ox)/innerWidth,.02,.98),y=clamp((e.clientY-p.oy)/innerHeight,.03,.97);S.hud[p.id]=[x,y];p.el.classList.add('moved');p.el.style.left=x*innerWidth+'px';p.el.style.top=y*innerHeight+'px'}
});
function endPtr(e){const p=ptr.get(e.pointerId);if(!p)return;ptr.delete(e.pointerId);
  if(p.kind==='stick'){stick.x=stick.y=0;$('knob').style.transform=''}
  else if(p.kind==='btn'){p.el.classList.remove('on');act(p.id,false)}
  else if(p.kind==='drag'||p.kind==='hdrag')save();
}
addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&isTouch){isTouch=false;document.body.classList.add('desk');$('keyhelp').style.display=''}if(e.pointerType==='touch'&&document.body.classList.contains('gpad'))document.body.classList.remove('gpad')},true);
addEventListener('pointerup',endPtr);addEventListener('pointercancel',endPtr);
document.addEventListener('mousemove',e=>{if(document.pointerLockElement&&canPlay())look(e.movementX,e.movementY,.0024*(S.msens||1)*(me.zoom?(S.msensAim||1):1)/(S.sens||1))});
const MDEF={0:'fire',1:'',2:'scope',3:'',4:''},MBN={0:'Botão esquerdo',1:'Botão do meio (rodinha)',2:'Botão direito',3:'Botão lateral de trás',4:'Botão lateral da frente'};
const MACTS=[['','Nada'],['fire','Atirar'],['scope','Mira'],['jump','Pular'],['crouch','Agachar'],['prone','Deitar'],['reload','Recarregar'],['swap','Trocar arma'],['grenade','Granada'],['gswap','Trocar granada'],['action','Ação'],['item','Item 1'],['item2','Item 2'],['item3','Item 3'],['skill','Habilidade'],['streak','Recompensa'],['mel','Faca'],['drop','Jogar arma fora']];
S.mouse=Object.assign({},MDEF,S.mouse||{});
function mouseAct(btn,down){const a=S.mouse[btn];if(!a)return false;if(a==='scope'){if(down)toggleZoom();return true}if(a==='mel'){if(down)swapWeapon(me,'mel');return true}if(a==='drop'){if(down)throwCur(me);return true}if(a==='gswap'){if(down)cycleNade(me);return true}act(a,down);return true}
document.addEventListener('mousedown',e=>{if(document.pointerLockElement&&mode==='editor'){ED3.hold=e.button===2?'p':e.button===0?'b':null;ED3.rep=0;return}if(document.pointerLockElement&&canPlay()){if(e.button>2)e.preventDefault();mouseAct(e.button,true)}});
document.addEventListener('mouseup',e=>{if(mode==='editor'){ED3.hold=null;if(e.button===0)press.fire=false;return}if(e.button>2)e.preventDefault();if(!mouseAct(e.button,false)&&e.button===0)press.fire=false});
addEventListener('auxclick',e=>{if(document.pointerLockElement)e.preventDefault()});
document.addEventListener('wheel',e=>{if(mode&&me.use&&me.use.place){me.use.rot+=(e.deltaY>0?-1:1)*Math.PI/8;return}if(hotOn()&&document.pointerLockElement&&canPlay()){hotNext(me,e.deltaY>0?1:-1);return}if(mode==='editor'&&document.pointerLockElement){ED3.sel=(ED3.sel+(e.deltaY>0?1:4))%5;edBar()}},{passive:true});
document.addEventListener('contextmenu',e=>e.preventDefault());
let lastSpace=0;
addEventListener('keydown',e=>{if(mode==='mp'&&$('chatMenu').classList.contains('show')&&/^Digit[1-8]$/.test(e.code)){const i=+e.code.slice(5)-1;openChat(false);netSend({t:'chat',id:me.id,m:i});chatSay(i,me);return}if(KEYWAIT){e.preventDefault();keyCatch(e.code);return}if(e.code===KEYB('chat')&&mode==='mp'&&canPlay()){openChat(!$('chatMenu').classList.contains('show'));return}if(e.code==='KeyM'&&mode&&canPlay()){toggleBigMap();return}
  if(mode==='editor'&&!(e.target.tagName==='INPUT')){keys.add(e.code);if(/^Digit[1-5]$/.test(e.code)){ED3.sel=+e.code.slice(5)-1;edBar()}else if(e.code==='KeyE')edInv(!$('edInv').classList.contains('show'));else if(e.code==='KeyF'){ED3.fly=!ED3.fly;edBar()}else if(e.code==='Space')e.preventDefault();return}
  if(e.code===KEYB('board')&&mode){e.preventDefault();document.body.classList.add('showboard');return}
  if(e.target.tagName==='INPUT'||e.target.tagName==='SELECT'||!canPlay())return;
  keys.add(e.code);if(e.repeat)return;if(e.code==='KeyV'&&mode){flDown();return}if(e.code===KEYB('fpv')){S.fpv=!S.fpv;save();sub(S.fpv?'Primeira pessoa':'Terceira pessoa',1)}
  if(me.use&&me.use.place&&(e.code==='KeyQ'||e.code==='KeyE')){e.preventDefault();act(e.code==='KeyQ'?'rotL':'rotR',true);return}
  for(const a of ['shop','jump','reload','swap','grenade','action','skill','scope','crouch','prone','streak','item','item2','item3'])if(e.code===KEYB(a)){e.preventDefault();act(a,true)}
  if(e.code===KEYB('drop'))throwCur(me);
  if(e.code===KEYB('inspect')&&mode&&canPlay())inspToggle();
  if(e.code===KEYB('map'))toggleBigMap();
  if(G.mode==='campo'){if(e.code===KEYB('dumAdd'))dummyAdd(false);if(e.code===KEYB('dumAlly'))dummyAdd(true);if(e.code===KEYB('dumDel'))dummyRemove(false);if(e.code===KEYB('campoItems'))openCampoItems()}
  if(hotOn()&&/^Digit[1-5]$/.test(e.code)){hotSelect(me,+e.code.slice(5)-1);if(e.code===KEYB('gswap'))cycleNade(me);return}
  if(e.code===KEYB('main'))swapWeapon(me,'main');if(e.code===KEYB('sec'))swapWeapon(me,'sec');if(e.code===KEYB('mel'))swapWeapon(me,'mel');if(e.code==='Digit4'||e.code===KEYB('gswap'))cycleNade(me);
});
addEventListener('keyup',e=>{keys.delete(e.code);if(e.code==='KeyV'&&FL.hold){flUp()}if(e.code===KEYB('board'))document.body.classList.remove('showboard');if(e.code===KEYB('action'))act('action',false);if(e.code===KEYB('jump'))act('jump',false);if(e.code===KEYB('crouch'))act('crouch',false);if(e.code===KEYB('grenade'))act('grenade',false)});
addEventListener('blur',clearInput);

/* =================== Plante a Bomba: classes e itens =================== */
const CLASSES={sup:{n:'Suporte',c:'#5cf08a',d:'Cura e ajuda o time'},gen:{n:'General',c:'#ffb84a',d:'Controle do mapa'},atk:{n:'Atacante',c:'#ff5a5a',d:'Movimento e ataque'},aux:{n:'Auxiliador',c:'#5ac8ff',d:'Visão e informação'},def:{n:'Defensor',c:'#b98cff',d:'Segura o bombe'}};
const RAR=[['Comum',300,'#c9d2dc'],['Raro',500,'#5aa8ff'],['Épico',1000,'#c070ff'],['Lendário',1500,'#ffc23a']];
const ITEMS={
  cura:{c:'sup',r:0,n:'Arma de cura',i:'✚',d:'Arma com 5 tiros. Cada tiro em aliado cura 10 de vida. Depois do 1º tiro, o resto só vale nesta rodada.'},
  barreira:{c:'sup',r:1,n:'Barreira protetora',i:'▦',d:'Parede de energia transparente (3 × 2 m) na sua frente. Nenhuma bala atravessa. 600 de vida (5 tiros de AWM), dura 25 s.'},
  estacao:{c:'sup',r:2,n:'Estação de cura',i:'⛨',d:'Coloca no chão: cura 8 de vida por segundo os aliados a até 3 m, por 10 s. Pode ser destruída (100 de vida).'},
  reviver:{c:'sup',r:3,n:'Reviver',i:'♥',d:'Fique perto do corpo de um aliado e use: em 4 s parado ele volta com 50 de vida.'},
  caixavel:{c:'gen',r:0,n:'Caixa de velocidade',i:'»',d:'Joga uma caixa: aliados que passam na área ficam 30% mais rápidos por 3 s. A área dura 15 s.'},
  fumacas:{c:'gen',r:1,n:'Fumaça por mapa',i:'☁',d:'Abre o mapa em volta (40 m). Marque até 3 lugares: cai uma fumaça em cada. O que sobrar dá para usar depois, só nesta rodada.'},
  bombardeio:{c:'gen',r:2,n:'Bombardeio',i:'✸',d:'Abre o mapa em volta. Marque 2 lugares: aviso vermelho por 3 s e cai uma chuva de bombas. Machuca todo mundo.'},
  portal:{c:'gen',r:3,n:'Arma de portais',i:'◎',d:'1º tiro numa parede abre um portal (60 s). 2º tiro em outra parede liga os dois. Qualquer um passa.'},
  sapatos:{c:'atk',r:0,n:'Sapatos',i:'⇶',d:'35% mais rápido por 5 s.'},
  supersalto:{c:'atk',r:1,n:'Super salto',i:'⇑',d:'Um salto de até 9 m (chega no andar de cima por um vão aberto).'},
  retorno:{c:'atk',r:2,n:'Marca de retorno',i:'↺',d:'1º toque marca o lugar. Em até 8 s, o 2º toque volta para a marca.'},
  teleporte:{c:'atk',r:3,n:'Teletransporte',i:'✦',d:'Abre o mapa do andar: escolha um ponto livre a até 25 m. 1 s depois você aparece lá.'},
  flashparede:{c:'aux',r:0,n:'Flash pela parede',i:'✺',d:'Atire numa parede (até 1 m de grossura): aparece um ponto branco e, meio segundo depois, estoura um flash do outro lado.'},
  raiox:{c:'aux',r:1,n:'Janela de raio-X',i:'▣',d:'Atire numa parede: por 6 s seu time vê quem está atrás. O pulso mostra quem pegar (1 s, some 3 s, 1 s).'},
  drone:{c:'aux',r:2,n:'Drone',i:'✈',d:'Controle um drone por 7 s (seu corpo fica parado). 5 tiros que mostram o inimigo. Até 5 m de altura.'},
  sentinela:{c:'aux',r:3,n:'Robô sentinela',i:'◉',d:'Robô no seu ombro por 10 s ou 3 tiros: a cada 3 s mostra um inimigo que ele vê (2 s), em qualquer direção. Tem 100 de vida: um tiro de Ceifadora quebra.'},
  fios:{c:'def',r:0,n:'Fios',i:'⌇',d:'2 cargas. Mire numa parede: o fio vai até a parede do outro lado (no máximo 10 m). Quem passar fica preso por 1 s (lento e cego), é marcado por 0,8 s e você é avisado; depois o fio se arma de novo para o próximo. Os inimigos só veem o fio a até 3 m dele. Fica até alguém quebrar com 1 tiro (você é avisado).'},
  torreta:{c:'def',r:1,n:'Torreta',i:'⛫',d:'Fica no chão virada para frente (60°, 20 m) e atira. Funciona com você vivo no mesmo andar e a até 15 m. Fica de uma rodada para outra.'},
  telefixo:{c:'def',r:2,n:'Teletransportador fixo',i:'⌂',d:'Coloca uma máquina no chão. Depois, use de novo para voltar até ela (mesmo andar, até 30 m). Só você usa.'},
  escudo:{c:'def',r:2,n:'Escudo',i:'⛉',d:'Guarda a arma e segura um escudo pesado na frente, com visor de vidro para você ver. Protege a frente e aguenta 490 de dano. Não dá para atirar com ele. Use de novo para guardar.'},
  ancora:{c:'atk',r:2,n:'Arma de âncora',i:'⚓',d:'2 tiros. Atire num ponto a até 35 m: uma corda azul puxa você até lá.'},
  pulseira:{c:'def',r:3,n:'Pulseira da invisibilidade',i:'◌',d:'4 s invisível. Só pode olhar em volta: andar, pular ou atirar acaba. Continua levando dano.'}};
const ITEM_IDS=Object.keys(ITEMS);
const itemPrice=id=>RAR[ITEMS[id].r][1];
const classItems=c=>ITEM_IDS.filter(k=>ITEMS[k].c===c);
// kit: exatamente 1 item de cada raridade (comum, raro, épico, lendário), na ordem da raridade
function fixKit(k){const out=[null,null,null,null];for(const id of (Array.isArray(k)?k:[]))if(ITEMS[id]&&!out[ITEMS[id].r])out[ITEMS[id].r]=id;const D=['sapatos','barreira','drone','portal'];for(let r=0;r<4;r++)if(!out[r])out[r]=D[r];return out}
S.kit4=fixKit(S.kit4);const MAXHOLD=2;
const itemsOn=()=>(bombMode()||G.mode==='campo'||arenaMode())&&mode==='local'||arenaMode()&&mode==='mp';
const IOBJ=[],IDROPS=[],TEAMPACK=[[],[]],DRN={on:false};let TAB=null,PORTALS=null;const PAIRS=[];
function portalsOf(f){return PAIRS.find(q=>q.owner===f)}
function killPair(q){for(const P of [q.a,q.b])if(P)world.remove(P.g);const i=PAIRS.indexOf(q);if(i>=0)PAIRS.splice(i,1);if(i>=0&&q.t>0&&netMine(q.owner))netSend({t:'itfx',k:'porx',id:q.owner.id})}
function clearPairs(){for(const q of PAIRS.slice())killPair(q)}
function ftime(){return time}

/* ---- marcar inimigo (aparece em vermelho através da parede para o time) ---- */
function ispot(f,team,pat){if(!f||!f.alive||f.invis>0)return;f.spots=f.spots||[];const t=time;for(const [a,b] of pat)f.spots.push({team,a:t+a,b:t+a+(b-a)*1.7})}
const SPOT131=[[0,1],[4,5]];
const _gGeo=new T.CylinderGeometry(.42,.42,1.75,10);
function spotTick(){for(const f of fighters){let on=false;if(f.spots&&f.spots.length){f.spots=f.spots.filter(s=>s.b>time);on=f.alive&&!(f.invis>0)&&f.spots.some(s=>s.team===me.team&&time>=s.a&&time<=s.b)}
  if(on&&!f.ghost){f.ghost=ghostMesh();scene.add(f.ghost)}
  if(f.ghost){f.ghost.visible=on;if(on){const h=f.stance===2?.6:f.stance===1?1.25:1.75;f.ghost.scale.set(1,h/1.75,1);f.ghost.position.set(f.pos.x,f.pos.y,f.pos.z);f.ghost.rotation.set(f.stance===2?-1.35:0,f.yaw,0,'YXZ');const ph=Math.sin(f.phase||0)*.5*Math.min(1,f.moveAmt||0);f.ghost.userData.l[0].rotation.x=ph;f.ghost.userData.l[1].rotation.x=-ph}}}}
function ghostMesh(){const mat=new T.MeshBasicMaterial({color:0xff2a2a,transparent:true,opacity:.6,depthTest:false,depthWrite:false}),g=new T.Group(),add=(geo,x,y,z,par)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.renderOrder=999;(par||g).add(m);return m};
  add(new T.SphereGeometry(.19,12,10),0,1.58,0);add(boxGeo(.5,.62,.26),0,1.12,0);const l=[0,1].map(i=>{const p=new T.Group();p.position.set(i?.13:-.13,.8,0);g.add(p);add(boxGeo(.17,.8,.18),0,-.4,0,p);return p});
  for(const i of [0,1]){const a=add(boxGeo(.13,.6,.14),i?.33:-.33,1.12,0);a.rotation.z=i?-.12:.12}g.userData.l=l;return g}
const isSpotted=f=>f.spots&&f.spots.some(s=>s.team===me.team&&time>=s.a&&time<=s.b);

/* ---- velocidade extra ---- */
function spdMul(f){return (f.tieT>0?.35:1)*(f.spdT>0?(f.spdK||1.3):1)*(bombStyle()&&f.cur==='sword'?1.15:1)}

/* ---- objetos do mundo (barreira, torreta, estação...) ---- */
function addObj(o){IOBJ.push(o);if(o.mesh)world.add(o.mesh);if(o.box){boxes.push(o.box);bgDirty()}return o}
function killObj(o,why){const i=IOBJ.indexOf(o);if(i<0)return;IOBJ.splice(i,1);if(o.nid&&mode==='mp'&&why!=='net'&&(why||netMine(o.owner))&&!(o.t!=null&&o.t<=0))netSend({t:'itfx',k:'objx',nid:o.nid});if(o.mesh){world.remove(o.mesh);scene.remove(o.mesh)}if(o.box){boxes=boxes.filter(b=>b!==o.box);bgDirty()}if(why&&o.pos)burst(o.pos.clone().setY(o.pos.y+.6),0xaad8ff,8,3);if(o.onDie)o.onDie(why)}
function objShot(o,d,tHit,shooter,dmg){for(const ob of IOBJ.slice()){if(!ob.aabb||ob.hp==null)continue;const r=rayBoxR(o,d,ob.aabb);if(r&&r[0]>.05&&r[0]<=tHit+.12){ob.hp-=dmg;if(ob.hp<=0)killObj(ob,'tiro')}}}
const aabbOf=(c,hx,hy,hz,y0)=>({minX:c.x-hx,maxX:c.x+hx,minY:y0,maxY:y0+hy,minZ:c.z-hz,maxZ:c.z+hz});
function frontPoint(f,d){if(f._placeAt)return f._placeAt.clone();const fx=-Math.sin(f.yaw),fz=-Math.cos(f.yaw);const k=Math.min(d,rayWorld(new T.Vector3(f.pos.x,f.pos.y+.6,f.pos.z),new T.Vector3(fx,0,fz),d+.6)-.6);const x=f.pos.x+fx*Math.max(.4,k),z=f.pos.z+fz*Math.max(.4,k);return new T.Vector3(x,groundAt(x,z,f.pos.y+.6,.2),z)}
function hexTex(col){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='rgba(255,255,255,.18)';g.fillRect(0,0,128,128);g.strokeStyle='#fff';g.lineWidth=3;
  for(let yy=0;yy<160;yy+=22)for(let xx=0;xx<160;xx+=26){const ox=xx+((yy/22)%2)*13;g.beginPath();for(let s_=0;s_<6;s_++){const a=s_/6*Math.PI*2;g.lineTo(ox+Math.cos(a)*11,yy+Math.sin(a)*11)}g.closePath();g.stroke()}
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;return t}

/* ---- inventário: comprar, pegar do chão, mochila do time ---- */
function teamHas(f,id){return fighters.some(o=>o!==f&&o.team===f.team&&((o.inv||[]).includes(id)||(o.use&&o.use.id===id)||(id==='torreta'&&IOBJ.some(b=>b.kind==='torreta'&&b.owner===o))))}
function canBuyItem(f,id){if(!itemsOn()||!f.alive)return 'Só no Plante a Bomba';if(f.ikit&&!f.ikit.includes(id))return 'Esse item não está entre os seus 4';if((f.inv||[]).length+(f.bg?1:0)>=MAXHOLD)return 'Você já tem '+MAXHOLD+' itens: use um antes';
  if(id==='torreta'&&IOBJ.some(b=>b.kind==='torreta'&&b.owner===f))return 'Sua torreta ainda está no mapa';if((f.money||0)<itemPrice(id))return 'Dinheiro insuficiente';return ''}
function buyItem(f,id){const why=canBuyItem(f,id);if(why)return why;f.money-=itemPrice(id);f.inv=f.inv||[];f.inv.push(id);(f.paidR=f.paidR||[]).push({id,r:ZR.n});if(f===me){sfx.pick();itemHud()}return ''}
function canSellItem(f,id){return prepT>0&&(f.paidR||[]).some(q=>q.id===id&&q.r===ZR.n)&&(f.inv||[]).includes(id)}
function sellItem(f,id){if(!canSellItem(f,id))return;f.inv.splice(f.inv.indexOf(id),1);const k=f.paidR.findIndex(q=>q.id===id&&q.r===ZR.n);f.paidR.splice(k,1);f.money+=itemPrice(id);if(f===me)itemHud()}
// morreu no meio de um item: some a silhueta de colocar, o tablet, o escudo, a invisibilidade, a corda...; meio portal (só 1 aberto) fecha e não gasta a recarga
function itemDeathClean(f){const u=f.use;if(u&&u.id==='portal'){const q=portalsOf(f);if(q&&!q.b){killPair(q);u.fired=0}}
  if(u&&u.place)endUse(f);if(f===me){tabClose();document.body.classList.remove('placing')}if(f.shieldItem)shieldItemOff(f);if(f.bg&&f.bg.id==='escudo'){const c=f.use;f.use=f.bg;endUse(f);f.use=c;f.bg=null}
  f.invis=0;f.spdT=0;f.tieT=0;if(f.pull){if(f.pull.line){scene.remove(f.pull.line);f.pull.line.geometry.dispose()}f.pull=null}}
function dropItems(f){if(f.bg){const c=f.use;f.use=f.bg;endUse(f);f.use=c}f.bg=null;const L=(f.inv||[]).concat(f.pack||[]);f.inv=[];f.pack=[];if(f.use&&f.use.id!=='torreta'&&f.use.id!=='telefixo')endUse(f);
  L.forEach((id,k)=>{const it=ITEMS[id],g=new T.Group();const box=new T.Mesh(new T.BoxGeometry(.42,.42,.42),new T.MeshStandardMaterial({color:CLASSES[it.c].c,emissive:CLASSES[it.c].c,emissiveIntensity:.5,roughness:.4}));box.position.y=.45;g.add(box);{const dm=itemModel(id,.55);if(dm){box.material.visible=false;dm.position.y=-.25;box.add(dm)}}
    const ring=new T.Mesh(new T.RingGeometry(.45,.6,20),Basic(RAR[it.r][2],{transparent:true,opacity:.8,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.03;g.add(ring);
    const p=f.pos.clone();p.x+=(k%2?.5:-.5)*(k>0?1:0);g.position.copy(p);world.add(g);IDROPS.push({id,g,box,p})})}
function idropTick(dt){for(let i=IDROPS.length-1;i>=0;i--){const d=IDROPS[i];d.box.rotation.y+=dt*2;d.box.position.y=.45+Math.sin(time*3)*.08;
  for(const f of fighters){if(!f.alive||f.zombie)continue;if((f.pos.x-d.p.x)**2+(f.pos.z-d.p.z)**2>1.3||Math.abs(f.pos.y-d.p.y)>1.2)continue;
    const it=ITEMS[d.id];f.inv=f.inv||[];f.pack=f.pack||[];
    if(f.inv.length>=MAXHOLD)continue;f.inv.push(d.id);if(f===me){sub('Pegou: '+it.n,2);itemHud()}
    sfx.pick&&f===me&&sfx.pick();world.remove(d.g);IDROPS.splice(i,1);break}}}
function itemsNewRound(swap){
  for(const d of IDROPS)world.remove(d.g);IDROPS.length=0;
  // mochila: quem sobreviveu entrega para o time; o que ninguém pegar some depois da compra
  TEAMPACK[0]=[];TEAMPACK[1]=[];
  for(const f of fighters){if(f.alive&&f.pack&&f.pack.length)for(const id of f.pack)TEAMPACK[f.team]&&TEAMPACK[f.team].push(id);f.pack=[];f.use=null;f.bg=null;f.tieT=0;f.spdT=0;f.invis=0;f.spots=[]}
  for(const o of IOBJ.slice())if(!(o.kind==='torreta'&&!swap))killObj(o);
  PORTALS=null;clearPairs();DRN.on=false;document.body.classList.remove('droneon');if(DRN.mesh){scene.remove(DRN.mesh);DRN.mesh=null}tabClose();
  if(swap)for(const f of fighters){f.inv=[];f.itemRound=0}
  for(const f of fighters)if(!f.alive)f.inv=[];
  for(const f of fighters)if(f.kind==='bot')botBuyItem(f);
  itemHud()}
function takePack(f,id){const L=TEAMPACK[f.team],i=L?L.indexOf(id):-1;if(i<0||ITEMS[id].c!==f.cls)return false;f.inv=f.inv||[];if(f.inv.length>=2)return false;L.splice(i,1);f.inv.push(id);if(f===me){sfx.pick();itemHud()}return true}
function packExpire(){TEAMPACK[0]=[];TEAMPACK[1]=[]}

/* ---- usar ---- */
// cargas dos itens no X1 / Todos contra todos: cada carga tem o seu tempo (0 = pronta)
function chargesOf(f,id){f.icd=f.icd||{};let c=f.icd[id];const n=ITEM_CHARGES[id]||1;if(!c||c.length!==n)c=f.icd[id]=new Array(n).fill(0);return c}
// valor da carga: 0 = pronta, -1 = em uso (a recarga ainda não começou), >0 = segundos para voltar
const chargeReady=(f,id)=>chargesOf(f,id).some(t=>t===0);
const chargeMin=(f,id)=>{const w=chargesOf(f,id).filter(t=>t>0);return w.length?Math.min(...w):0};
// a recarga só começa quando o uso termina: último tiro da arma do item, objeto colocado, efeito acabado (invisível, drone, escudo, sapatos...)
function chargeUse(f,id){const c=chargesOf(f,id),i=c.findIndex(t=>t===0);if(i<0)return;c[i]=-1;const rec={id,i,u:null,shots0:null};(f._busy=f._busy||[]).push(rec);f._lastBusy=rec}
function chargeBind(f){const rec=f._lastBusy;f._lastBusy=null;if(!rec)return;const u=f.use&&f.use.id===rec.id?f.use:f.bg&&f.bg.id===rec.id?f.bg:null;rec.u=u;rec.shots0=u&&u.shots!=null?u.shots:null}
function chargeDone(f,rec){if(!f.alive)return true;if(rec.id==='sapatos')return !(f.spdT>0);if(rec.id==='pulseira')return !(f.invis>0);if(rec.id==='drone')return f!==me||!DRN.on;
  if(rec.u)return !(f.use===rec.u||f.bg===rec.u);return true}
function chargeTick(dt){for(const f of fighters){if(f._lastBusy)chargeBind(f);if(f._busy&&f._busy.length)f._busy=f._busy.filter(rec=>{if(!chargeDone(f,rec))return true;const c=chargesOf(f,rec.id);
      // guardou a arma do item sem atirar: não gasta
      const unused=rec.u&&(rec.u.gun||rec.u.tab)&&!rec.u.fired;   // também se morreu com ela na mão sem atirar (ou com o tablet aberto sem marcar)
      c[rec.i]=unused?0:ITEM_CD[ITEMS[rec.id].r];return false});
    if(f.icd)for(const id in f.icd){const c=f.icd[id];for(let i=0;i<c.length;i++)if(c[i]>0)c[i]=Math.max(0,c[i]-dt)}}}
function endUse(f){const u=f.use;if(!u)return;f.use=null;if(u.mesh){scene.remove(u.mesh);world.remove(u.mesh)}if(u.ob)killObj(u.ob);if(u.id==='escudo')shieldItemOff(f);if(u.place){if(u.ghost)scene.remove(u.ghost);if(f===me){document.body.classList.remove('placing');sub('',.05)}}if(f===me){itemHud();if(u.gun)sub('',.1)}}
function consume(f){const k=Math.min(f._slot||0,f.inv.length-1);if(cdMode()){const id=f.inv[k];chargeUse(f,id);if(f===me)itemHud();return id}if(G.mode==='campo'&&f===me){itemHud();return f.inv[k]}const id=f.inv.splice(k,1)[0];if(f===me)itemHud();return id}
function slotView(f){if(cdMode()){const m={};(f.inv||[]).forEach((id,i)=>{if(i<3)m[i]=i});return m}if(G.mode==='campo'&&f===me){const m={};(f.inv||[]).forEach((id,i)=>{if(i<2)m[i]=i});return m}const occ=new Set();if(f.use&&f.use.slot!=null)occ.add(f.use.slot);if(f.bg&&f.bg.slot!=null)occ.add(f.bg.slot);const free=[0,1].filter(k=>!occ.has(k)),m={};(f.inv||[]).forEach((id,i)=>{if(free[i]!=null)m[free[i]]=i});return m}
function useItem(f,slot){slot=slot||0;if(f.use&&f.use.place&&!f._placeNow){const same=f.use.slot===slot;placeEnd(f);if(same){if(f===me)sub('Colocação cancelada',1);return}}
  if(f.use&&f.use.slot==null)f.use.slot=0;
  if(f.bg&&f.bg.slot===slot&&!(f.use&&f.use.slot===slot)){const a=f.use;f.use=f.bg;f.bg=a;if(f===me)itemHud();if(!['retorno','telefixo','fios','fumacas','bombardeio','teleporte'].includes(f.use.id)){if(f===me&&f.use.gun)sub(ITEMS[f.use.id].n+' na mão',1);return}}
  else if(f.use&&f.use.slot!==slot){const m=slotView(f);if(m[slot]==null){if(f===me)sub('Sem item nesse botão',1);return}if(f.use.id==='drone'||f.use.chanTo||f.use.chan||f.use.id==='reviver'){if(f===me)sub('Termine o item que está usando',1.2);return}if(f.bg){if(f===me)sub('Termine um dos itens antes',1.2);return}if(f===me&&f.use&&['fumacas','bombardeio','teleporte'].includes(f.use.id))tabClose();f.bg=f.use;f.use=null}
  {const m=slotView(f);f._slot=m[slot]!=null?m[slot]:slot;f._btn=slot}if(!itemsOn()||!f.alive||prepT>0&&!['torreta','fios','telefixo','barreira','caixavel'].includes(f.inv&&f.inv[(slotView(f)[slot]!=null?slotView(f)[slot]:slot)]))return;
  // passos seguintes de um item já começado
  const u=f.use;
  if(u&&u.place){placeEnd(f);if(f===me)sub('Colocação cancelada',1);return}
  if(u){if(u.id==='retorno'){if(f===me)sfx.pick();tpTo(f,u.mark);endUse(f);return}
    if(u.id==='telefixo'&&u.placed){const ob=u.placed;if(Math.abs(ob.pos.y-f.pos.y)>3.5||ob.pos.distanceTo(f.pos)>30){if(f===me)sub('Longe demais do teletransportador (mesmo andar, até 30 m)',1.6);return}u.chan=1;return}
    if(u.id==='fios'&&u.left>0){placeWire(f,u);return}
    if(u.id==='fumacas'||u.id==='bombardeio'||u.id==='teleporte'){if(f===me)tabOpen(u);return}
    if(u.gun){endUse(f);return}
    if(u.id==='escudo'){shieldItemOff(f);f.use=null;if(f===me){sub('Escudo guardado (acabou)',1.2);itemHud()}return}
    if(u.id==='drone'&&f===me){droneEnd();return}
    return}
  if(!f.inv||!f.inv[f._slot]){if(f===me)sub(slot?'Sem 2º item.':'Sem item. Compre na loja da preparação.',1.5);return}
  const id=f.inv[f._slot],it=ITEMS[id];
  if(cdMode()){if(ARENA_NO_ITEMS.includes(id)){if(f===me)sub(it.n+' não serve quando é cada um por si',1.4);return}if(!itemOkHere(id)){if(f===me)sub(it.n+': online ainda não',1.4);return}
    if(!chargeReady(f,id)){if(f===me)sub(it.n+(chargeMin(f,id)>0?': recarregando '+Math.ceil(chargeMin(f,id))+' s':': em uso'),1);return}}
  if(f===me&&PLACEABLE.includes(id)&&!f._placeNow){placeStart(f,id);return}
  switch(id){
    case 'sapatos':consume(f);f.spdT=5;f.spdK=1.35;ifx(f,0xff5a5a);break;
    case 'supersalto':if(!f.ground){if(f===me)sub('Precisa estar no chão',1);return}consume(f);f.vy=Math.sqrt(2*24*9);f.ground=false;ifx(f,0xff8a5a);break;
    case 'pulseira':consume(f);f.invis=4;f.invP=f.pos.clone();if(f===me)sub('Invisível: só pode olhar em volta',2);break;
    case 'sentinela':consume(f);{const own=f;const m=new T.Group(),b=new T.Mesh(new T.SphereGeometry(.22,14,10),M(0xdde6f2,{metalness:.5,roughness:.3})),e=new T.Mesh(new T.SphereGeometry(.09,10,8),Basic(0xff3a3a));e.position.z=-.18;m.add(b,e);{const sm=itemModel('sentinela',.5);if(sm){b.visible=e.visible=false;sm.position.y=-.25;sm.rotation.y=Math.PI;m.add(sm)}}scene.add(m);f.use={id,t:10,shots:3,cd:1,mesh:m};const u_=f.use;u_.ob=addObj({kind:'sentinela',pos:new T.Vector3(),hp:100,aabb:aabbOf(f.pos,.25,.5,.25,f.pos.y),team:f.team,owner:f,tick(){const P=m.position;this.pos.copy(P);this.aabb=aabbOf(P,.4,.8,.4,P.y-.4)},onDie(why){if(why==='tiro'){scene.remove(m);if(own.use===u_)own.use=null;else if(own.bg===u_)own.bg=null;if(own===me){sub('Seu robô sentinela foi destruído',1.6);itemHud()}}}})}break;
    case 'retorno':consume(f);f.use={id,t:8,mark:f.pos.clone()};{const r=new T.Mesh(new T.RingGeometry(.4,.6,24),Basic(0xff5a5a,{transparent:true,opacity:.8,side:T.DoubleSide}));r.rotation.x=-Math.PI/2;r.position.copy(f.pos).setY(f.pos.y+.05);world.add(r);f.use.mesh=r;{const rm=itemModel('retorno',1);if(rm){r.material.opacity=0;rm.rotation.x=Math.PI/2;r.add(rm)}}}if(f===me)sub('Marca feita: use de novo em até 8 s para voltar',2);break;
    case 'caixavel':case 'estacao':case 'barreira':case 'torreta':case 'telefixo':consume(f);{const ob=itemObjMake(f,id);if(ob&&netMine(f))itemNetObj(f,id,ob)}break;
    case 'fios':if(!wireSpot(f)){if(f===me)banner('Local inválido','Mire numa parede que tenha outra parede na frente a até 10 m',2.2);return}consume(f);f.use={id,left:cdMode()?1:2};placeWire(f,f.use);break;
    case 'drone':if(f!==me)return;consume(f);droneStart();break;
    case 'reviver':{const dead=fighters.filter(o=>!o.alive&&o.team===f.team&&o!==f&&o.pos.distanceTo(f.pos)<1.8);if(!dead.length){if(f===me)sub('Fique perto do corpo de um aliado',1.5);return}consume(f);f.use={id,who:dead[0],t:4,hp:f.hp,p:f.pos.clone()};if(f===me)sub('Revivendo… fique parado (4 s)',2)}break;
    case 'fumacas':consume(f);f.use={id,left:cdMode()?1:3,tab:1};if(f===me)tabOpen(f.use);break;
    case 'bombardeio':consume(f);f.use={id,left:cdMode()?1:2,tab:1};if(f===me)tabOpen(f.use);break;
    case 'teleporte':if(f!==me)return;consume(f);f.use={id,left:1,tab:1};tabOpen(f.use);break;
    case 'cura':consume(f);f.use={id,gun:true,shots:5,cd:0};if(f===me)sub('Arma de cura: atire em aliados (5 tiros). Item de novo guarda.',2.5);break;
    case 'portal':consume(f);{const q=portalsOf(f);if(q)killPair(q)}f.use={id,gun:true,shots:2,cd:0,t:0};if(f===me)sub('Arma de portais: atire em uma parede',2);break;
    case 'flashparede':consume(f);f.use={id,gun:true,shots:1,cd:0};if(f===me)sub('Atire numa parede: o flash sai do outro lado',2);break;
    case 'escudo':consume(f);f.use={id,hp:490};shieldItemOn(f);if(f===me)sub('Escudo na frente: use de novo para guardar',2);break;
    case 'ancora':consume(f);f.use={id,gun:true,shots:cdMode()?1:2,cd:0};if(f===me)sub(cdMode()?'Arma de âncora: atire onde quer ir':'Arma de âncora: atire onde quer ir (2 tiros)',2);break;
    case 'raiox':consume(f);f.use={id,gun:true,shots:1,cd:0};if(f===me)sub('Atire numa parede para ver através dela',2);break;
  }
  if(f.use&&f.use.slot==null)f.use.slot=f._btn||0;
  if(cdMode())chargeBind(f);
  if(f===me)itemHud()}
// objetos de item colocados no chão (também usado para mostrar o objeto de outro jogador online)
function itemObjMake(f,id){const ob=itemObjMake0(f,id);if(ob&&!ob.owner)ob.owner=f;if(ob&&ob.mesh&&f._placeRy!=null&&id!=='torreta'&&id!=='barreira')ob.mesh.rotation.y=f._placeRy;return ob}
function itemObjMake0(f,id){switch(id){
  case 'caixavel':{const p=frontPoint(f,2.5),g=new T.Group(),c=new T.Mesh(new T.BoxGeometry(.6,.4,.6),M(0xffb84a,{emissive:0x6a3a00})),a=new T.Mesh(new T.RingGeometry(2.8,3,40),Basic(0xffb84a,{transparent:true,opacity:.55,side:T.DoubleSide}));c.position.y=.2;a.rotation.x=-Math.PI/2;a.position.y=.04;g.add(c,a);skinObj(g,'caixavel',.75,[a]);g.position.copy(p);
      return addObj({kind:'caixavel',pos:p,mesh:g,t:15,team:f.team,owner:f,tick(dt){for(const o of fighters)if(o.alive&&(teamMode()?o.team===this.team:o===this.owner)&&o.pos.distanceTo(this.pos)<3&&Math.abs(o.pos.y-this.pos.y)<1.5){o.spdT=3;o.spdK=1.3}}})}break;
  case 'estacao':{const p=frontPoint(f,1.5),g=new T.Group(),c=new T.Mesh(new T.CylinderGeometry(.35,.45,.7,16),M(0x5cf08a,{emissive:0x0d5a26})),a=new T.Mesh(new T.RingGeometry(2.85,3,40),Basic(0x5cf08a,{transparent:true,opacity:.55,side:T.DoubleSide}));c.position.y=.35;a.rotation.x=-Math.PI/2;a.position.y=.04;g.add(c,a);skinObj(g,'estacao',.85,[a]);g.position.copy(p);
      return addObj({kind:'estacao',pos:p,mesh:g,t:10,hp:100,aabb:aabbOf(p,.4,.8,.4,p.y),team:f.team,owner:f,tick(dt){for(const o of fighters)if(o.alive&&(teamMode()?o.team===this.team:o===this.owner)&&o.pos.distanceTo(this.pos)<3)o.hp=Math.min(o.maxHp||100,o.hp+8*dt)}})}break;
  case 'barreira':{const p=frontPoint(f,2),fx_=Math.abs(Math.sin(f.yaw))>Math.abs(Math.cos(f.yaw));return itemBarrier(p,fx_,f.team)}
  case 'torreta':if(cdMode())for(const o of IOBJ.slice())if(o.kind==='torreta'&&o.owner===f)killObj(o);{const p=frontPoint(f,1.4),g=new T.Group(),base=new T.Mesh(new T.CylinderGeometry(.3,.4,.5,12),M(0x3a4258,{metalness:.6})),head=new T.Group(),hb=new T.Mesh(new T.BoxGeometry(.4,.3,.5),M(0xb98cff,{metalness:.5})),gun=new T.Mesh(new T.CylinderGeometry(.05,.05,.6,8),M(0x222222));
      gun.rotation.x=Math.PI/2;gun.position.z=-.45;const lamp=new T.Mesh(new T.SphereGeometry(.07,8,6),Basic(0x4aff6a));lamp.position.set(0,.2,0);head.add(hb,gun,lamp);head.position.y=.7;base.position.y=.25;g.add(base,head);{const tm=itemModel('torreta',1);if(tm){base.visible=hb.visible=gun.visible=false;lamp.position.set(-.05,-.2,.0);tm.rotation.y=Math.PI/2;tm.position.y=-.7;head.add(tm)}}g.position.copy(p);g.rotation.y=f.yaw;
      return addObj({kind:'torreta',pos:p,mesh:g,head,lamp,yaw:f.yaw,hp:150,aabb:aabbOf(p,.35,.9,.35,p.y),team:f.team,owner:f,cd:0,warn:0,tick:turretTick})}break;
  case 'telefixo':{const p=frontPoint(f,1.2),g=new T.Group(),pad=new T.Mesh(new T.CylinderGeometry(.6,.65,.12,20),M(0x3a4258,{metalness:.6})),r=new T.Mesh(new T.RingGeometry(.4,.55,24),Basic(0xb98cff,{transparent:true,opacity:.9,side:T.DoubleSide}));r.rotation.x=-Math.PI/2;r.position.y=.13;pad.position.y=.06;g.add(pad,r);skinObj(g,'telefixo',1.3);g.position.copy(p);
      const ob=addObj({kind:'telefixo',pos:p,mesh:g,hp:80,aabb:aabbOf(p,.6,.3,.6,p.y),team:f.team,owner:f,onDie(){if(f.use&&f.use.placed===ob){f.use=null;if(f===me){sub('Seu teletransportador foi destruído',2);itemHud()}}}});if(f.kind!=='remote'){f.use={id,placed:ob};if(f===me)sub('Máquina colocada: use de novo para voltar até ela',2)}return ob}
  }return null}
// online: cada aparelho manda os itens dos SEUS bonecos (o jogador e, no anfitrião, os bots); os outros só mostram
const netMine=f=>mode==='mp'&&!!f&&(f===me||f.kind==='bot'&&NET.host);
const v3a=P=>[+P.x.toFixed(2),+P.y.toFixed(2),+P.z.toFixed(2)];
let NOBJ=0;
function itemNetObj(f,id,ob){ob.nid=f.id+'.'+(++NOBJ);const P=ob.pos;netSend({t:'itfx',k:'obj',id:f.id,o:id,nid:ob.nid,p:v3a(P),yw:+f.yaw.toFixed(3),ry:ob.mesh?+ob.mesh.rotation.y.toFixed(3):0})}
function itemBarrier(p,fx_,team){const hx=fx_?.12:1.5,hz=fx_?1.5:.12;
  const m=new T.Mesh(new T.BoxGeometry(hx*2,2,hz*2),new T.MeshBasicMaterial({color:0x5ab8ff,map:hexTex(),transparent:true,opacity:.42,depthWrite:false,side:T.DoubleSide}));m.position.set(p.x,p.y+1,p.z);
  const bx=aabbOf(p,hx,2,hz,p.y);bx.mt='barreira';return addObj({kind:'barreira',pos:p,mesh:m,box:bx,aabb:bx,hp:600,t:25,team})}
// online: a barreira e a fumaça dos itens aparecem para todo mundo
function itemNetFx(d){const P=new T.Vector3(num(d.x,-500,500),num(d.y,-100,100),num(d.z,-500,500));if(d.k==='bar'){itemBarrier(P,!!d.fx,-9);return}if(d.k==='smk'){addSmoke(P,1.7);return}
  const own=remoteOf(str(d.id,64)),Q=arr3(d.p),N=arr3(d.n);
  if(d.k==='objx'){const o=IOBJ.find(o=>o.nid&&o.nid===str(d.nid,80));if(o)killObj(o,'net');return}
  if(!own)return;
  if(d.k==='obj'&&Q&&['caixavel','estacao','barreira','torreta','telefixo'].includes(d.o)){const y0=own.yaw;own._placeAt=Q;own._placeRy=num(d.ry,-50,50);own.yaw=num(d.yw,-50,50);let ob=null;try{ob=itemObjMake(own,d.o)}finally{own._placeAt=null;own._placeRy=null;own.yaw=y0}if(ob)ob.nid=str(d.nid,80);return}
  if(d.k==='wire'&&Q&&N){const ob=placeWire(own,{left:99,net:1},[Q,N]);if(ob)ob.nid=str(d.nid,80);return}
  if(d.k==='por'&&Q&&N){placePortal(own,Q,N.normalize());return}
  if(d.k==='porx'){const q=portalsOf(own);if(q)killPair(q);return}
  if(d.k==='fl'&&Q){flashBang(Q,own);return}
  if(d.k==='bmb'&&Q){bombardAt(Q,own);return}}
function shieldItemOn(f){f.shieldItem=true;f.shield=true;f.shieldHp=f.use.hp;ensureShield(f.model);f.model.shieldM.visible=true;f.zoom=false;if(f===me)FPV.k='x'}
function shieldItemOff(f){if(!f.shieldItem)return;f.shieldItem=false;f.shield=f.slot==='main'&&isShield(f.main);if(f.model.shieldM)f.model.shieldM.visible=f.shield;setHeroWeapon(f.model,f.prim,f.cur,f.mel,f.shield);if(f===me)FPV.k='x'}
// arma de item na mão (modelo simples até chegarem os modelos 3D)
const IGUNC={cura:[0x5cf08a,0xeafff0],portal:[0xff8a2a,0x3aa8ff],flashparede:[0xf2f2f2,0xffffaa],raiox:[0x5ac8ff,0xd8f4ff],ancora:[0x3a7bff,0xbfd6ff]};
const IMOD={ready:false,loading:false,parts:{}};
const IPARTS={cura:[4],portal:[9],ancora:[8],flashparede:[6],raiox:[11],barreira:[13],estacao:[5],reviver:[1],caixavel:[2],fumacas:[15],bombardeio:[3],sentinela:[12],escudo:[17],sapatos:[20,21],supersalto:[7,22,23,24],teleporte:[14],pulseira:[19],retorno:[18],fios:[0],torreta:[10],telefixo:[16]};
function itemModelLoad(){if(IMOD.loading)return;IMOD.loading=true;new T.GLTFLoader().load('models/itens/Itens01.glb',g=>{g.scene.updateMatrixWorld(true);g.scene.traverse(o=>{const m=/tripo_part_(\d+)/.exec(o.name||'');if(m&&o.isMesh){o.castShadow=true;IMOD.parts[+m[1]]=o}});IMOD.ready=true},undefined,()=>{IMOD.loading=false})}
// modelo do item, com a base no chão (y=0), centrado em x/z e com a maior medida = size
function itemModel(id,size){if(!IMOD.ready||!IPARTS[id])return null;const G=new T.Group();for(const n of IPARTS[id]){const P=IMOD.parts[n];if(!P)continue;const c=P.clone();P.matrixWorld.decompose(c.position,c.quaternion,c.scale);G.add(c)}
  const b=new T.Box3().setFromObject(G),c=b.getCenter(new T.Vector3()),sz=b.getSize(new T.Vector3()),k=size/Math.max(sz.x,sz.y,sz.z,1e-4);G.position.set(-c.x,-b.min.y,-c.z);const W=new T.Group();W.add(G);W.scale.setScalar(k);W.userData.h=sz.y*k;return W}
function skinObj(g,id,size,keep){const m=itemModel(id,size);if(!m)return null;for(const c of g.children)if(!keep||!keep.includes(c))c.visible=false;g.add(m);return m}
const ICON_IDS=new Set(Object.keys(IPARTS));
const icoH=id=>ICON_IDS.has(id)?'<img class="iic" src="img/it/'+id+'.png" alt="">':(ITEMS[id]?ITEMS[id].i:'');
function itemGunMesh(id,k){{const m=itemModel(id,.62*(k||1));if(m){const H=new T.Group();m.rotation.y=Math.PI;m.position.y=-(m.userData.h||.2)*.55;H.add(m);return H}}const [c1,c2]=IGUNC[id]||[0xaaaaaa,0xffffff];k=k||1;const g=new T.Group();
  const body=new T.Mesh(boxGeo(.42*k,.14*k,.12*k),M(c1,{metalness:.4,roughness:.35,emissive:c1,emissiveIntensity:.15}));body.position.x=-.12*k;
  const grip=new T.Mesh(boxGeo(.08*k,.18*k,.09*k),M(0x2a2f3a));grip.position.set(.02*k,-.13*k,0);grip.rotation.z=-.25;
  const bar=new T.Mesh(new T.CylinderGeometry(.04*k,.05*k,.3*k,12),M(0x2a2f3a,{metalness:.6}));bar.rotation.z=Math.PI/2;bar.position.x=-.45*k;
  const glow=new T.Mesh(new T.TorusGeometry(.055*k,.018*k,8,16),Basic(c2));glow.rotation.y=Math.PI/2;glow.position.x=-.6*k;
  const tank=new T.Mesh(new T.SphereGeometry(.06*k,10,8),Basic(c2,{transparent:true,opacity:.85}));tank.position.set(-.12*k,.1*k,0);
  if(id==='ancora'){const hk=new T.Mesh(new T.ConeGeometry(.07*k,.14*k,4),M(0xc9d6e8,{metalness:.8}));hk.rotation.z=Math.PI/2;hk.position.x=-.68*k;g.add(hk)}
  g.add(body,grip,bar,glow,tank);return g}
function handItemTick(f){const h=f.model;if(!h||!h.guns)return;const want=f.shieldItem?'shield':f.use&&f.use.gun?f.use.id:'';
  if(want){for(const k in h.guns)h.guns[k].visible=false;if(h.dualLs)for(const q in h.dualLs)h.dualLs[q].visible=false;if(h.dualL)h.dualL.visible=false}
  if(want==='shield'&&h.shieldM){if(!h.shieldM.visible)h.shieldM.visible=true;if(!h.shModel&&IMOD.ready){const sm=itemModel('escudo',1.15);if(sm){sm.rotation.y=Math.PI;sm.position.y=-.58;h.shieldM.add(sm);h.shModel=sm;for(const c of h.shieldM.children)if(c!==sm)c.visible=false}}}
  if(f._ig===want)return;if(f._igM){f._igM.parent&&f._igM.parent.remove(f._igM);f._igM=null}f._ig=want;
  if(!want){setHeroWeapon(h,f.prim,f.cur,f.mel,f.shield);return}if(want==='shield')return;
  const g=new T.Group();g.position.set(0,-.5,-.05);g.quaternion.copy(GUN_Q);g.add(itemGunMesh(want));h.arm.add(g);f._igM=g}
/* ---- modo de colocar itens no chão: silhueta, girar e confirmar com Atirar ---- */
const PLACEABLE=['barreira','torreta','estacao','telefixo','caixavel'];
function placeGhost(id){const g=new T.Group();let m=null;
  if(id==='barreira'){m=new T.Mesh(new T.BoxGeometry(3,2,.24),new T.MeshBasicMaterial({color:0x5ab8ff,map:hexTex(),transparent:true,opacity:.35,depthWrite:false}));m.position.y=1}
  else{m=itemModel(id,({torreta:1,estacao:.85,telefixo:1.3,caixavel:.75})[id]);if(!m){m=new T.Mesh(new T.BoxGeometry(.7,.7,.7));m.position.y=.35}}
  g.add(m);const ring=new T.Mesh(new T.RingGeometry(.55,.7,28),new T.MeshBasicMaterial({transparent:true,opacity:.8,side:T.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=.03;g.add(ring);
  const arrow=new T.Mesh(new T.ConeGeometry(.12,.35,4),new T.MeshBasicMaterial({transparent:true,opacity:.85,depthWrite:false}));arrow.rotation.x=-Math.PI/2;arrow.position.set(0,.06,-.85);g.add(arrow);
  g.traverse(o=>{if(o.isMesh&&o!==ring&&o!==arrow&&id!=='barreira'){o.material=new T.MeshBasicMaterial({color:0x6aff8a,transparent:true,opacity:.45,depthWrite:false})}});g.userData.marks=[ring,arrow];scene.add(g);return g}
function placeStart(f,id){if(f.use&&f.use.gun)endUse(f);f.use={id,place:true,rot:0,slot:f._btn||0,ghost:placeGhost(id),ok:false};document.body.classList.add('placing');sub('Mire onde quer colocar · gire com os botões (Q/E) · Atirar coloca',3);itemHud()}
function placeEnd(f){const u=f.use;if(u&&u.ghost)scene.remove(u.ghost);if(u&&u.place)f.use=null;document.body.classList.remove('placing');if(f===me)itemHud()}
function placeSpot(f){const r=shotRay(),h=castPen(r.o,r.d,.3,f,.001);let p=(h.n&&h.t<9?h.p.clone():r.o.clone().addScaledVector(r.d,7));if(h.n&&Math.abs(h.n.y)<.6)p.addScaledVector(new T.Vector3(h.n.x,0,h.n.z).normalize(),.5);
  const fl=new T.Vector3(p.x-f.pos.x,0,p.z-f.pos.z),L=fl.length();if(L>4.5){fl.multiplyScalar(4.5/L);p.x=f.pos.x+fl.x;p.z=f.pos.z+fl.z}if(L<.9&&L>.01){fl.multiplyScalar(.9/L);p.x=f.pos.x+fl.x;p.z=f.pos.z+fl.z}
  const gy=groundAt(p.x,p.z,f.pos.y+1.2,.2);p.y=gy;const ok=Math.abs(gy-f.pos.y)<1.3&&!blockedAt(p.x,p.z,gy,.3,.8)&&seeLos(new T.Vector3(f.pos.x,f.pos.y+1.2,f.pos.z),new T.Vector3(p.x,gy+.5,p.z));return {p,ok}}
function placeTick(){const u=me.use;if(!u||!u.place||!u.ghost)return;if(!me.alive){placeEnd(me);return}const {p,ok}=placeSpot(me);u.p=p;u.ok=ok;
  u.ghost.position.copy(p);let ry=me.yaw+u.rot;if(u.id==='barreira')ry=Math.round(ry/(Math.PI/2))*(Math.PI/2);u.ghost.rotation.y=ry;for(const m of u.ghost.userData.marks)m.material.color.setHex(ok?0x6aff8a:0xff4a4a);
  u.ghost.traverse(o=>{if(o.isMesh&&o.material&&o.material.color&&!u.ghost.userData.marks.includes(o)&&u.id!=='barreira')o.material.color.setHex(ok?0x6aff8a:0xff4a4a)})}
function placeConfirm(f){const u=f.use;if(!u||!u.place)return;if(!u.ok||!u.p){sub('Não dá para colocar aí',1.2);return}const id=u.id,slot=u.slot,yaw=f.yaw,p=u.p.clone(),ry=f.yaw+u.rot;placeEnd(f);
  f._placeNow=true;f._placeAt=p;f._placeRy=ry;f.yaw=ry;try{useItem(f,slot)}finally{f._placeNow=false;f._placeAt=null;f._placeRy=null;f.yaw=yaw}
  if(f===me)sfx.pick()}
function ifx(f,c){burst(f.pos.clone().setY(f.pos.y+.6),c,10,3)}
function tpTo(f,p){burst(f.pos.clone().setY(f.pos.y+1),0xc9a8ff,12,3);f.pos.set(p.x,p.y+.02,p.z);f.vy=0;burst(f.pos.clone().setY(f.pos.y+1),0xc9a8ff,12,3);if(f===me)noise(.3,.12,'highpass',1400)}

/* ---- armas de item (o tiro sai da mira) ---- */
function itemShot(f,o,d){const u=f.use;if(!u||!u.gun||u.cd>0)return;u.cd=.35;
  if(u.id==='cura'){u.fired=1;u.shots--;let best=null,bt=60;for(const a of fighters){if(a===f||!a.alive||a.team!==f.team)continue;const k=raySphere(o,d,new T.Vector3(a.pos.x,a.pos.y+1,a.pos.z),.6);if(k>0&&k<bt&&k<rayWorld(o,d,k+.1)+.3){bt=k;best=a}}
    tracerTo(o,o.clone().addScaledVector(d,best?bt:20),0x5cf08a);if(best){best.hp=Math.min(best.maxHp||100,best.hp+10);burst(best.pos.clone().setY(best.pos.y+1.2),0x5cf08a,8,2);if(f===me)sub('+10 de vida em '+best.name,1)}
    if(u.shots<=0)endUse(f);else if(f===me)itemHud();return}
  const h=castPen(o,d,.3,f,.001);if(!h.n||h.t>60){if(f===me)sub('Mire numa parede',1);u.cd=.2;return}
  if(u.id==='ancora'){if(h.t>35){if(f===me)sub('Longe demais (até 35 m)',1);u.cd=.2;return}let to=h.p.clone().addScaledVector(d,-.6);to.y=Math.max(to.y-.9,h.p.y-1.6);{const hd=new T.Vector3(d.x,0,d.z).normalize(),ah=h.p.clone().addScaledVector(hd,.6),top=groundAt(ah.x,ah.z,h.p.y+1.6,.25);if(top>h.p.y-.4&&top<h.p.y+1.6&&top>f.pos.y+.8&&!blockedAt(ah.x,ah.z,top,.3))to=new T.Vector3(ah.x,top+.05,ah.z)}if(AREA&&!inArea(to.x,to.y,to.z)){if(f===me)sub('Fora da área',1);u.cd=.2;return}u.fired=1;f.pull={to,hit:h.p.clone(),t:1.8};noise(.3,.15,'bandpass',1200);u.shots--;if(u.shots<=0)endUse(f);else if(f===me)itemHud();return}
  if(u.id==='portal'){if(Math.abs(h.n.y)>.6){if(f===me)sub('O portal só abre em parede',1.2);u.cd=.2;return}if(AREA&&!inArea(h.p.x+h.n.x*1.2,groundAt(h.p.x+h.n.x*1.2,h.p.z+h.n.z*1.2,h.p.y+.2,.2),h.p.z+h.n.z*1.2)){if(f===me)sub('Fora da área',1);u.cd=.2;return}u.fired=1;placePortal(f,h.p,h.n);u.shots--;if(u.shots<=0){f.use=null;if(f===me)itemHud()}else if(f===me)itemHud();return}
  if(u.id==='flashparede'){let q=h.p.clone(),inside=0;for(let s=.05;s<=1.05;s+=.05){q=h.p.clone().addScaledVector(d,s);if(!pointInBox(q))break;inside=s}
    if(inside>=1){if(f===me)sub('Parede grossa demais',1.2);return}u.fired=1;const back=q.clone(),k=rayWorld(back,d,1.5);back.addScaledVector(d,Math.max(.2,Math.min(1.5,k-.2)));tracerTo(o,h.p,0xffffff);{const dot=new T.Mesh(new T.CircleGeometry(.09,14),Basic(0xffffff,{side:T.DoubleSide}));dot.position.copy(h.p).addScaledVector(h.n,.02);dot.lookAt(h.p.clone().add(h.n));world.add(dot);const w0=world;noise(.1,.1,'highpass',3000);setTimeout(()=>{w0.remove(dot);if(world===w0&&mode){flashBang(back,f);if(netMine(f)){const P=back;netSend({t:'itfx',k:'fl',id:f.id,p:v3a(P)})}}},500)}endUse(f);return}
  if(u.id==='raiox'){u.fired=1;tracerTo(o,h.p,0x5ac8ff);const pl=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({color:0x5ac8ff,map:hexTex(),transparent:true,opacity:.45,depthWrite:false,side:T.DoubleSide}));pl.position.copy(h.p).addScaledVector(h.n,.03);pl.lookAt(h.p.clone().add(h.n));
    const team=f.team,org=h.p.clone(),dir=d.clone();for(const e of fighters)if(e.alive&&e!==f&&(!teamMode()||e.team!==team)&&inCone(org,dir,e,10,.75))ispot(e,team,SPOT131);
    addObj({kind:'raiox',pos:org,mesh:pl,t:6,tick(dt){this.k=(this.k||0)-dt;if(this.k>0)return;this.k=.25;for(const e of fighters)if(e.alive&&e!==f&&(!teamMode()||e.team!==team)&&inCone(org,dir,e,10,.75))ispot(e,team,[[0,.3]])}});endUse(f);return}}
function inCone(o,d,e,R,cosMin){const v=new T.Vector3(e.pos.x,e.pos.y+1,e.pos.z).sub(o),L=v.length();if(L>R||L<.1)return false;return v.dot(d)/L>cosMin}
function pointInBox(p){for(const b of nearBoxes(p.x,p.z,.05))if(!b.nb&&ptIn(b,p.x,p.y,p.z))return true;return false}
function tracerTo(a,b,c){const g=new T.BufferGeometry().setFromPoints([a,b]),l=new T.Line(g,new T.LineBasicMaterial({color:c,transparent:true,opacity:.9}));scene.add(l);setTimeout(()=>{scene.remove(l);g.dispose()},180)}

/* ---- portais ---- */
function placePortal(f,p,n){if(netMine(f)){const P=p;netSend({t:'itfx',k:'por',id:f.id,p:v3a(P),n:[+n.x.toFixed(3),+n.y.toFixed(3),+n.z.toFixed(3)]})}let q=portalsOf(f);if(!q){q={owner:f,a:null,b:null,t:60};PAIRS.push(q)}const col=q.a?0x3aa8ff:0xff8a2a,g=new T.Group();
  const disc=new T.Mesh(new T.CircleGeometry(.75,28),new T.MeshBasicMaterial({color:col,transparent:true,opacity:.55,side:T.DoubleSide})),ring=new T.Mesh(new T.RingGeometry(.72,.9,28),Basic(col,{side:T.DoubleSide}));g.add(disc,ring);g.scale.set(1,1.4,1);
  const c=p.clone().addScaledVector(n,.04);if(Math.abs(n.y)<.6)c.y=Math.max(c.y,groundAt(c.x,c.z,c.y+.2,.1)+1.05);g.position.copy(c);g.lookAt(c.clone().add(n));world.add(g);
  const P={c,n:n.clone(),g};if(!q.a)q.a=P;else{if(q.b)world.remove(q.b.g);q.b=P;if(f===me)sub('Portais ligados!',1.5)}
  if(f===me){noise(.25,.15,'bandpass',900);itemHud()}}
function portalTick(dt){for(const q of PAIRS.slice()){q.t-=dt;if(q.t<=0){if(q.owner===me)sub('Os portais fecharam',1.5);killPair(q);itemHud();continue}
  const A=q.a,Bp=q.b;for(const P of [A,Bp])if(P)P.g.rotation.z+=dt*.8;if(!A||!Bp)continue;
  for(const f of fighters){if(!f.alive||f.kind==='remote'||(f.ptCd||0)>time)continue;const v0=new T.Vector3(f.pos.x,f.pos.y+.9,f.pos.z);
    for(const [P,Q] of [[A,Bp],[Bp,A]]){const v=v0.clone().sub(P.c),s_=v.dot(P.n),lv=v.clone().addScaledVector(P.n,-s_),vy_=lv.y;lv.y=0;const lat=lv.length(),inY=f.pos.y<P.c.y+.9&&f.pos.y+1.75>P.c.y-1.0;if(s_<1.2&&s_>-.45&&lat<.95&&(Math.abs(P.n.y)>.6?Math.abs(vy_)<.85:inY)){
      const out=Q.c.clone().addScaledVector(Q.n,Math.abs(Q.n.y)>.6?.85:1.5);if(Math.abs(Q.n.y)<.6&&blockedAt(out.x,out.z,groundAt(out.x,out.z,out.y,.2),.35))out.copy(Q.c).addScaledVector(Q.n,1.05);if(Q.n.y>.6)out.y=Q.c.y+.05;else out.y-=.9;out.y=Math.max(out.y,groundAt(out.x,out.z,out.y+1,.2));
      burst(v0,0xffb84a,8,3);f.pos.copy(out);f.vy=0;f.ptCd=time+1;if(Math.abs(Q.n.y)<.6)f.yaw=Math.atan2(-Q.n.x,-Q.n.z);burst(f.pos.clone().setY(f.pos.y+1),0x3aa8ff,8,3);if(f===me)noise(.3,.15,'bandpass',600);if(f.bot)f.bot.path=null;break}}}}}

/* ---- fios ---- */
function wireSpot(f){let o,d;if(f===me){const r=shotRay();o=r.o.clone();d=r.d.clone()}else{o=new T.Vector3(f.pos.x,f.pos.y+1.5,f.pos.z);d=new T.Vector3(-Math.sin(f.yaw),-.25,-Math.cos(f.yaw)).normalize()}
  const h=castPen(o,d,.3,f,.001);if(!h.n||h.t>(f===me?9:4)||Math.abs(h.n.y)>.6)return null;const n=new T.Vector3(h.n.x,0,h.n.z).normalize();
  const a=h.p.clone().addScaledVector(n,.03);const gy=groundAt(a.x,a.z,a.y+.3,.1);if(a.y-gy>1.6)a.y=gy+1.6;if(a.y-gy<.15)a.y=gy+.35;
  const k=rayWorld(a.clone().addScaledVector(n,.05),n,10.2);if(k>10)return null;const b=a.clone().addScaledVector(n,k+.02);return [a,b]}
function placeWire(f,u,ab0){const ab=ab0||wireSpot(f);if(!ab){if(f===me){banner('Local inválido','Mire numa parede que tenha outra parede na frente a até 10 m',2.2);sfx.pick&&0}return}const [a,b]=ab;
  const len=a.distanceTo(b),m=new T.Mesh(new T.CylinderGeometry(.015,.015,len,5),Basic(0xff2a2a,{transparent:true,opacity:.75}));m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.clone().sub(a).normalize());
  const owner=f,ob=addObj({kind:'fio',pos:m.position.clone(),a,b,mesh:m,hp:1,aabb:{minX:Math.min(a.x,b.x)-.2,maxX:Math.max(a.x,b.x)+.2,minY:a.y-.2,maxY:a.y+.2,minZ:Math.min(a.z,b.z)-.2,maxZ:Math.max(a.z,b.z)+.2},team:f.team,owner:f,
    onDie(why){if(this.tied){this.tied.tieT=0;this.tied=null}if(why==='tiro'&&owner===me)sub('Um fio seu foi destruído!',2)},
    // o fio prende quem passa por 1 s (lento, cego, marcado) e depois se arma de novo; só some quando alguém quebra
    tick(dt){const W=this;if(W.tied&&(!W.tied.alive||(W.tT-=dt)<=0)){W.tied.tieT=0;W.tied.wireImm=time+1.5;W.tied=null;W.mesh.material.color.setHex(0xff2a2a)}
      if(!W.tied)for(const e of fighters){if(!e.alive||!enemyOf(W.owner,e)||e.invis>0||(e.wireImm||0)>time||e.tieT>0)continue;if(e.pos.y>W.a.y+.2||e.pos.y+1.7<W.a.y)continue;if(segDist(e.pos.x,e.pos.z,W.a,W.b)<.35){
        W.tied=e;W.tT=1;e.tieT=1;e.blind=Math.max(e.blind||0,2.6);ispot(e,W.team,[[0,.8/1.7]]);W.mesh.material.color.setHex(0xffffff);if(e===me){flashFx=Math.max(flashFx,3);sub('Você ficou preso num fio! Atire nele para quebrar',1.8)}if(owner===me)sub('Fio ativado: inimigo preso!',2);burst(W.pos,0xffffff,10,4);break}}
      // inimigos só veem o fio a até 3 m dele, ou se alguém do time deles estiver preso nele
      const seeAll=!enemyOf(W.owner,me)||(W.tied&&W.tied.team===me.team)||(Math.abs(me.pos.y+.9-W.a.y)<2.5&&segDist(me.pos.x,me.pos.z,W.a,W.b)<=3);W.mesh.visible=!!seeAll}});
  if(netMine(f)&&!u.net){ob.nid=f.id+'.'+(++NOBJ);const P=a,Q=b;netSend({t:'itfx',k:'wire',id:f.id,nid:ob.nid,p:v3a(P),n:v3a(Q)})}
  if(u.net)return ob;
  u.left--;if(u.left<=0)f.use=null;else if(f===me)sub('Fio colocado. Use de novo para o 2º fio',1.8);if(f===me)itemHud();return ob}
function segDist(px,pz,a,b){const dx=b.x-a.x,dz=b.z-a.z,L=dx*dx+dz*dz||1,t=clamp(((px-a.x)*dx+(pz-a.z)*dz)/L,0,1);return Math.hypot(px-(a.x+dx*t),pz-(a.z+dz*t))}

/* ---- torreta ---- */
function turretTick(dt){const o=this.owner,on=o&&o.alive&&Math.abs(o.pos.y-this.pos.y)<4&&o.pos.distanceTo(this.pos)<15;this.lamp.material.color.setHex(on?0x4aff6a:0x777777);if(!on||prepT>0)return;
  this.cd-=dt;this.warn-=dt;const hp=new T.Vector3(this.pos.x,this.pos.y+.75,this.pos.z),fw=new T.Vector3(-Math.sin(this.yaw),0,-Math.cos(this.yaw));let best=null,bd=21;
  for(const e of fighters){if(!e.alive||!enemyOf(this.owner,e)||e.invis>0)continue;const t=new T.Vector3(e.pos.x,e.pos.y+(e.stance===2?.3:e.stance===1?.8:1.1),e.pos.z),v=t.clone().sub(hp),d=v.length();if(d>20)continue;const fl=new T.Vector3(v.x,0,v.z).normalize();if(fl.dot(fw)<.866)continue;if(!seeLos(hp,t))continue;if(d<bd){bd=d;best=[e,t]}}
  if(!best){this.head.rotation.y*=.9;return}const [e,t]=best;this.head.rotation.y=Math.atan2(-(t.x-hp.x),-(t.z-hp.z))-this.yaw;
  if(this.warn<=0&&o===me){sub('Torreta: inimigo à vista!',1.2);this.warn=3}ispot(e,this.team,[[0,.4]]);
  if(this.cd<=0){this.cd=1/3;tracerTo(hp,t,0xffd27a);if(o===me||o.kind!=='remote'&&isAuthority())damageFighter(e,12,o,false,t,'pistol');noise(.06,.08,'highpass',2500)}}

/* ---- drone ---- */
function droneStart(){const m=kProp(20,'w6',me.pos.x,me.pos.y+1.3,me.pos.z,{h:.55});world.remove(m);document.body.classList.add('droneon');
  Object.assign(DRN,{on:true,t:7,shots:5,hp:30,pos:new T.Vector3(me.pos.x,me.pos.y+1.3,me.pos.z),mesh:m,up:false,down:false,cd:0});scene.add(m);me.use={id:'drone'};sub('Drone: mexa com o direcional, Pular sobe, Agachar desce, Atirar marca (5)',2.5);itemHud()}
function droneEnd(){if(!DRN.on)return;DRN.on=false;document.body.classList.remove('droneon');DRN.up=DRN.down=false;press.fire=false;if(DRN.mesh){scene.remove(DRN.mesh);DRN.mesh=null}if(me.use&&me.use.id==='drone')me.use=null;itemHud()}
function droneTick(dt,mx,my){DRN.t-=dt;DRN.cd-=dt;if(DRN.t<=0||DRN.hp<=0||!me.alive){droneEnd();return}
  const sy=Math.sin(me.yaw),cy=Math.cos(me.yaw),sp=6,p=DRN.pos;const vx=(-sy*my+cy*mx)*sp,vz=(-cy*my-sy*mx)*sp,vy=((DRN.up?1:0)-(DRN.down?1:0))*4;
  const np=p.clone();np.x+=vx*dt;np.z+=vz*dt;np.y+=vy*dt;const r=.3;
  for(const b of nearBoxes(np.x,np.z,r).slice()){if(b.nb)continue;let cx,cz;if(b.o){const ex=np.x-b.cx,ez=np.z-b.cz,lx=clamp(ex*b.ux+ez*b.uz,-b.hl,b.hl),lz=clamp(ez*b.ux-ex*b.uz,-b.ht,b.ht);cx=b.cx+lx*b.ux-lz*b.uz;cz=b.cz+lx*b.uz+lz*b.ux}else{cx=clamp(np.x,b.minX,b.maxX);cz=clamp(np.z,b.minZ,b.maxZ)}const cyy=clamp(np.y,b.minY,b.maxY),dx=np.x-cx,dy=np.y-cyy,dz=np.z-cz,d2=dx*dx+dy*dy+dz*dz;if(d2<r*r){if(d2>1e-6){const d=Math.sqrt(d2);np.x+=dx/d*(r-d);np.y+=dy/d*(r-d);np.z+=dz/d*(r-d)}else np.copy(p)}}
  const g=groundAt(np.x,np.z,np.y,.25);np.y=clamp(np.y,g+.3,g+5);const ce=ceilAt(np.x,np.z,g,.3);if(np.y>ce-.3)np.y=ce-.3;
  if(np.distanceTo(me.pos)<30)p.copy(np);DRN.mesh.position.copy(p);DRN.mesh.rotation.y=me.yaw;DRN.mesh.visible=false;
  if(press.fire&&DRN.cd<=0&&DRN.shots>0){DRN.cd=.5;DRN.shots--;const d=camDir.clone();let best=null,bt=40;for(const e of fighters){if(!e.alive||!enemyOf(me,e))continue;const k=raySphere(p,d,new T.Vector3(e.pos.x,e.pos.y+1,e.pos.z),.7);if(k>0&&k<bt&&k<rayWorld(p,d,k+.1)+.3){bt=k;best=e}}
    tracerTo(p.clone().setY(p.y-.1),p.clone().addScaledVector(d,best?bt:25),0x5ac8ff);if(best){ispot(best,me.team,SPOT131);sub('Inimigo marcado!',1)}noise(.08,.1,'highpass',2000);itemHud()}}

/* ---- mapa em tablet (fumaça, bombardeio, teletransporte) ---- */
function tabOpen(u){tabClose();const R=u.id==='teleporte'?25:20,N=80,cell=R*2/N,c=document.createElement('div');c.id='tabOv';
  c.innerHTML='<div class="tabc"><h3>'+ITEMS[u.id].n+'</h3><p id="tabTip"></p><canvas width="400" height="400"></canvas><div class="acts"><button class="btn" id="tabOk">Confirmar</button><button class="btn g" id="tabX">Fechar</button></div></div>';document.body.appendChild(c);unlock();
  const cv=c.querySelector('canvas'),g=cv.getContext('2d'),o={x:me.pos.x,y:me.pos.y,z:me.pos.z},img=g.createImageData(N,N);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=o.x-R+(i+.5)*cell,z=o.z-R+(j+.5)*cell,gy=groundAt(x,z,o.y+1.2,.05),ok=gy>o.y-1.2&&gy<o.y+1.2&&!blockedAt(x,z,gy,.15)&&inArea(x,gy,z),k=(j*N+i)*4;img.data[k]=ok?150:24;img.data[k+1]=ok?170:28;img.data[k+2]=ok?190:40;img.data[k+3]=255}
  const off=document.createElement('canvas');off.width=off.height=N;off.getContext('2d').putImageData(img,0,0);
  TAB={u,R,o,marks:[],cv,g,off};const draw=()=>{g.imageSmoothingEnabled=false;g.drawImage(off,0,0,400,400);g.fillStyle='#ffd34a';g.beginPath();g.arc(200,200,7,0,7);g.fill();
    const k=400/(2*R);for(const m of TAB.marks){g.strokeStyle=u.id==='bombardeio'?'#ff3a3a':u.id==='teleporte'?'#c9a8ff':'#e8eef5';g.lineWidth=3;g.beginPath();g.arc((m.x-o.x+R)*k,(m.z-o.z+R)*k,u.id==='bombardeio'?4*k:u.id==='teleporte'?6:4*k,0,7);g.stroke()}
    $('tabTip').textContent=u.id==='teleporte'?'Toque num lugar claro (até 25 m) e confirme':'Marque '+(u.left-TAB.marks.length)+' de '+u.left+' lugar(es) e confirme'};
  cv.onclick=e=>{const r=cv.getBoundingClientRect(),x=o.x-R+(e.clientX-r.left)/r.width*2*R,z=o.z-R+(e.clientY-r.top)/r.height*2*R;if(TAB.marks.length>=u.left)TAB.marks.shift();TAB.marks.push({x,z});draw()};
  $('tabX').onclick=()=>{tabClose();lockMouse()};$('tabOk').onclick=()=>{tabConfirm();lockMouse()};draw()}
function tabClose(){const c=document.getElementById('tabOv');if(c)c.remove();TAB=null}
function tabConfirm(){if(!TAB)return;const {u,o,marks}=TAB;tabClose();if(!marks.length)return;const f=me;u.fired=1;
  if(u.id==='teleporte'){const m=marks[0],gy=groundAt(m.x,m.z,o.y+1.2,.2);if(Math.abs(gy-o.y)>1.2||blockedAt(m.x,m.z,gy,.32)||!inArea(m.x,gy,m.z)||Math.hypot(m.x-f.pos.x,m.z-f.pos.z)>25.5){sub('Lugar inválido: escolha um ponto livre no seu andar',1.8);TAB=null;u.fired=0;tabOpen(u);return}
    const p=new T.Vector3(m.x,gy,m.z);burst(p.clone().setY(gy+1),0xc9a8ff,14,3);f.use={id:'teleporte',chanTo:p,t:1};itemHud();return}
  for(const m of marks){const gy=groundAt(m.x,m.z,o.y+1.2,.2),p=new T.Vector3(m.x,gy,m.z);
    if(u.id==='fumacas')setTimeout(()=>{if(mode){addSmoke(p,1.7);if(mode==='mp')netSend({t:'itfx',k:'smk',x:+p.x.toFixed(2),y:+p.y.toFixed(2),z:+p.z.toFixed(2)})}},1500);
    else{bombardAt(p,f);if(netMine(f)){const P=p;netSend({t:'itfx',k:'bmb',id:f.id,p:v3a(P)})}}}
  u.left-=marks.length;if(u.left<=0)f.use=null;else sub('Sobrou '+u.left+': use o item de novo nesta rodada',2);itemHud()}

// bombardeio: aviso vermelho e 9 explosões (online, no aparelho dos outros é só o efeito: o dano sai do aparelho de quem usou)
function bombardAt(p,f){const gy=p.y,w=new T.Mesh(new T.RingGeometry(6.2,7,48),Basic(0xff2a2a,{transparent:true,opacity:.7,side:T.DoubleSide}));w.rotation.x=-Math.PI/2;w.position.copy(p).setY(gy+.05);world.add(w);
  const w0=world;noise(.6,.2,'bandpass',700);setTimeout(()=>{if(world!==w0)return;world.remove(w);for(let i=0;i<9;i++)setTimeout(()=>{if(world!==w0)return;const a=Math.random()*6.28,r=Math.random()*6.5,q=new T.Vector3(p.x+Math.cos(a)*r,0,p.z+Math.sin(a)*r);q.y=groundAt(q.x,q.z,gy+1,.1)+.3;explode(q,f,{r:4,dmg:70,all:true})},i*180)},3000)}
/* ---- a cada quadro ---- */
let _ihSig='';
function itemsTick(dt){if(!itemsOn())return;{const sg=(me.alive?1:0)+'|'+(me.inv||[]).join()+'|'+(me.use?me.use.id+(me.use.slot|0):'')+'|'+(me.bg?me.bg.id+(me.bg.slot|0):'')+'|'+mode+G.mode;if(sg!==_ihSig){_ihSig=sg;itemHud()}}if(cdMode()){chargeTick(dt);cdHud()}placeTick();if(!IMOD.loading)itemModelLoad();spotTick();idropTick(dt);portalTick(dt);
  for(const o of IOBJ.slice()){if(o.t!=null){o.t-=dt;if(o.t<=0){killObj(o);continue}}if(o.tick)o.tick(dt)}
  for(const f of fighters){handItemTick(f);if(f.pull){const P=f.pull;P.t-=dt;const v=P.to.clone().sub(f.pos),L=v.length();
      if(!P.line){P.line=new T.Line(new T.BufferGeometry().setFromPoints([f.pos.clone(),P.hit]),new T.LineBasicMaterial({color:0x3a8bff}));scene.add(P.line)}
      if(L<.7||P.t<=0||!f.alive){scene.remove(P.line);P.line.geometry.dispose();f.pull=null;f.vy=Math.min(f.vy,2)}
      else{const st=Math.min(L,24*dt);const np=f.pos.clone().addScaledVector(v,st/L);if(AREA&&!inArea(np.x,np.y,np.z)){P.t=0;np.copy(f.pos)}const blk=rayWorld(new T.Vector3(f.pos.x,f.pos.y+.9,f.pos.z),v.clone().normalize(),st+.4);if(blk<st+.3&&L>1.2&&P.to.y>f.pos.y+.3){np.copy(f.pos);np.y+=Math.min(P.to.y-f.pos.y+.1,24*dt)}
        if(blk<st+.3&&L>1.2&&!(P.to.y>f.pos.y+.3)){scene.remove(P.line);P.line.geometry.dispose();f.pull=null}else{f.pos.copy(np);f.vy=0;f.ground=false;P.line.geometry.setFromPoints([new T.Vector3(f.pos.x,f.pos.y+1.2,f.pos.z),P.hit])}}}
    if(f.spdT>0)f.spdT-=dt;
    if(f.invis>0||f._inv){if(f.invis>0)f.invis-=dt;if(f.invP&&f.pos.distanceToSquared(f.invP)>.01)f.invis=0;const vis=!(f.invis>0);f._inv=!vis;if(f.model&&f.model.g){if(f===me){f.model.g.traverse(m=>{if(m.isMesh&&m.material){m.material.transparent=!vis;m.material.opacity=vis?1:.25}})}else f.model.g.visible=vis&&f.alive}}
    if(f.bg){const cur=f.use;f.use=f.bg;useTick(f,dt);f.bg=f.use;f.use=cur}
    useTick(f,dt)}
  if(me.use&&me.use.id==='portal'||portalsOf(me))itemHudT()}
function useTick(f,dt){const u=f.use;if(!u)return;if(u.cd>0)u.cd-=dt;
    if(u.id==='retorno'){u.t-=dt;if(u.t<=0){endUse(f);if(f===me)sub('A marca de retorno acabou',1.2)}}
    if(u.id==='sentinela'){u.t-=dt;const sy=Math.sin(f.yaw),cy=Math.cos(f.yaw),p=new T.Vector3(f.pos.x+cy*.55,f.pos.y+2.3+Math.sin(time*3)*.05,f.pos.z-sy*.55);u.mesh.position.copy(p);
      if(u.cd<=0){let best=null,bd=31;for(const e of fighters){if(!e.alive||!enemyOf(f,e)||e.invis>0)continue;const t=new T.Vector3(e.pos.x,e.pos.y+1,e.pos.z),d=t.distanceTo(p);if(d<bd&&seeLos(p,t)){bd=d;best=[e,t]}}
        if(best){u.cd=3;u.shots--;u.mesh.lookAt(best[1]);tracerTo(p,best[1],0xff3a3a);ispot(best[0],f.team,[[0,1.2]]);if(f===me)sub('Sentinela marcou '+best[0].name,1)}else u.cd=.25}
      if(u.t<=0||u.shots<=0)endUse(f)}
    if(u.id==='reviver'){u.t-=dt;if(f.hp<u.hp-.5||f.pos.distanceTo(u.p)>.4||!f.alive){endUse(f);if(G.mode!=='campo')f.inv.push('reviver');if(f===me)sub('Reviver cancelado',1.2);return}
      if(u.t<=0){const w=u.who;if(!w.alive){w.alive=true;w.hp=50;w.roundDead=false;w.deadT=0;w.model.g.visible=true;if(w.shadow)w.shadow.visible=true;w.vy=0;if(w.bot)w.bot.path=null;burst(w.pos.clone().setY(w.pos.y+1),0x5cf08a,16,3);if(f===me||w===me)sub(w.name+' voltou!',2);if(w===me){hideAll();paused=false}}endUse(f)}}
    if(u.id==='teleporte'&&u.chanTo){u.t-=dt;if(u.t<=0){tpTo(f,u.chanTo);endUse(f)}}
    if(u.id==='telefixo'&&u.chan){u.chan-=dt;if(u.chan<=0){const ob=u.placed;tpTo(f,ob.pos);killObj(ob);f.use=null;if(f===me)itemHud()}}
}

/* ---- botão / dica na tela ---- */
let _ihT=0;
function itemHud(){const el=$('itemChip');if(!el)return;const on=itemsOn()&&me.alive;el.style.display=on?'':'none';const btns=[document.querySelector('.ctl[data-id="item"]'),document.querySelector('.ctl[data-id="item2"]'),document.querySelector('.ctl[data-id="item3"]')];
  const sv=slotView(me),lab=k=>{const u=me.use&&me.use.slot===k?me.use:me.bg&&me.bg.slot===k?me.bg:null;if(u)return {u,id:u.id};const i=sv[k];return i!=null?{id:me.inv[i]}:null};
  btns.forEach((b,k)=>{if(!b)return;const L_=lab(k);b.hidden=!on||(k>=1&&!L_)||(k===2&&!cdMode());{let im=b.querySelector('img.ictl');if(!im){im=document.createElement('img');im.className='ictl';im.alt='';b.prepend(im)}const ii=L_&&ICON_IDS.has(L_.id)?L_.id:'';if(im.dataset.i!==ii){im.dataset.i=ii;if(ii)im.src='img/it/'+ii+'.png'}b.classList.toggle('hasico',!!ii)}const sp=b.querySelector('span');if(sp)sp.textContent=L_?(L_.u?(L_.u===me.use?'Usar':'Voltar'):(cdMode()&&/^Arma de /.test(ITEMS[L_.id].n)?ITEMS[L_.id].n.slice(8,9).toUpperCase()+ITEMS[L_.id].n.slice(9):ITEMS[L_.id].n.split(' ')[0])):'Item '+(k+1)});if(!on)return;
  const u=me.use,inv=me.inv||[];let t='';
  if(u){const it=ITEMS[u.id];t=icoH(u.id)+' '+it.n+(u.gun&&u.id!=='portal'?' · '+u.shots+' tiro(s)':'')+(u.id==='fios'?' · '+u.left+' fio(s)':'')+(u.id==='retorno'?' · volte em '+Math.ceil(u.t)+' s':'')+(u.id==='telefixo'?' · toque para voltar':'')+(u.id==='fumacas'||u.id==='bombardeio'?' · '+u.left+' marca(s)':'')+(u.id==='drone'?' · '+DRN.shots+' tiro(s)':'')}
  {const q=portalsOf(me);if(q)t=(t?t+' · ':'◎ Portais ')+Math.ceil(q.t)+' s'+(q.b?'':' · falta o 2º')}
  const ks=[KEYB('item'),KEYB('item2'),KEYB('item3')];const L=(cdMode()?[0,1,2]:[0,1]).map(k=>{const L_=lab(k);if(!L_||L_.u===me.use)return '';return '<b>'+keyName(ks[k])+'</b> '+icoH(L_.id)+' '+ITEMS[L_.id].n+(L_.u?' (guardado)':'')}).filter(Boolean).join('  ');
  el.innerHTML=(t?t+(L?'<br>':''):'')+(L||(t?'':'<span>Sem item</span>'))}
// recarga no botão: escurece com contagem quando não tem carga; anel pequeno em cima quando ainda tem carga e outra está voltando
function cdHud(){const ids=['item','item2','item3'];for(let k=0;k<3;k++){const b=document.querySelector('.ctl[data-id="'+ids[k]+'"]');if(!b)continue;const id=(me.inv||[])[k];
  let ov=b.querySelector('i.cdov'),ch=b.querySelector('i.cdch');if(!ov){ov=document.createElement('i');ov.className='cdov';b.append(ov);ch=document.createElement('i');ch.className='cdch';b.append(ch)}
  if(!id||!cdMode()){ov.style.display=ch.style.display='none';b.classList.remove('cdwait');continue}
  const c=chargesOf(me,id),tot=ITEM_CD[ITEMS[id].r],rd=c.filter(t=>t===0).length,wait=c.filter(t=>t>0),mn=wait.length?Math.min(...wait):0;
  const busy=me.use&&me.use.slot===k||me.bg&&me.bg.slot===k||c.some(t=>t<0);
  if(rd===0&&!busy){ov.style.display='';ov.style.setProperty('--p',(mn/tot*100).toFixed(1)+'%');const t=String(Math.ceil(mn));if(ov.textContent!==t)ov.textContent=t;b.classList.add('cdwait')}else{ov.style.display='none';b.classList.remove('cdwait')}
  if(c.length>1&&(rd>0||busy)){ch.style.display='';ch.style.setProperty('--p',wait.length?((1-mn/tot)*100).toFixed(1)+'%':'100%');ch.classList.toggle('full',!wait.length);const t=String(rd);if(ch.textContent!==t)ch.textContent=t}else ch.style.display='none'}}
function itemHudT(){_ihT-=1/60;if(_ihT>0)return;_ihT=.5;itemHud()}

/* ---- escolha de classe (1:30) e catálogo ---- */
let CLS_T=0,clsTimer=null,clsAfter=null;
function classUI(el){let h='<div class="kitrow">'+S.kit4.map((id,r)=>'<span style="--rc:'+RAR[r][2]+'"><em>'+RAR[r][0]+'</em><b>'+icoH(id)+' '+ITEMS[id].n+'</b></span>').join('')+'</div><p class="whint">Você leva <b>1 item de cada raridade</b>: toque num item para trocar o da mesma raridade. Na partida você compra esses à vontade e pode ter até '+MAXHOLD+' ao mesmo tempo (um em cada botão). Comum $300 · Raro $500 · Épico $1000 · Lendário $1500.</p>';
  for(const c in CLASSES){const C=CLASSES[c];h+='<h4 style="color:'+C.c+';margin:10px 0 4px">'+C.n+' <span style="opacity:.6;font-weight:400;font-size:12px">'+C.d+'</span></h4><div class="itrow">';
    for(const id of classItems(c)){const it=ITEMS[id],R_=RAR[it.r],on=S.kit4.includes(id);h+='<button type="button" class="itb'+(on?' sel':'')+'" data-i="'+id+'" style="--rc:'+R_[2]+'"><i>'+icoH(id)+'</i><b>'+it.n+'</b><em>'+R_[0]+' · $ '+R_[1]+'</em><span>'+it.d+'</span></button>'}h+='</div>'}
  el.innerHTML=h;for(const b of el.querySelectorAll('.itb'))b.onclick=()=>{const id=b.dataset.i;S.kit4[ITEMS[id].r]=id;S.kit4=fixKit(S.kit4);save();classUI(el)}}
function openEquip(){classUI($('equipBody'));show('pEquip')}
function equipBack(){S.kit4=fixKit(S.kit4);save();if(S.x1Back){S.x1Back=0;openX1();return}show('menu')}
function openClassPick(after){clsAfter=after;CLS_T=90;paused=true;unlock();classUI($('clsBody'));show('clsOv');clearInterval(clsTimer);
  const upd=()=>{$('clsTime').textContent=fmt(CLS_T);if(CLS_T<=0)clsDone();CLS_T--};upd();clsTimer=setInterval(upd,1000)}
// X1 / Todos contra todos: até 3 dos 4 itens do kit vão para a partida (sem custo)
// sempre vão 3 itens (dos 4 do kit): tocar num item deixa ESSE de fora; os outros 3 vão para a partida
function x1Valid(){S.kit4=fixKit(S.kit4);return S.kit4.filter(id=>!ARENA_NO_ITEMS.includes(id))}
function x1Items(){const V=x1Valid();if(V.length<=3)return V;let ex=S.x1Ex;if(!V.includes(ex)){const old=Array.isArray(S.x1Items)&&S.x1Items.length===3?V.find(id=>!S.x1Items.includes(id)):null;ex=old||V[3]}
  return V.filter(id=>id!==ex).slice(0,3)}
function x1Toggle(id){if(ARENA_NO_ITEMS.includes(id)){sub(ITEMS[id].n+' não serve quando é cada um por si',1.6);return}const V=x1Valid();if(V.length<=3){sub('Todos os seus itens já vão para a partida',1.6);return}
  S.x1Ex=id;S.x1Items=x1Items();save();sub('Fica de fora: '+ITEMS[id].n+' · vão os outros 3',1.6);
  if(mode&&cdMode()){if(me.use)endUse(me);if(me.bg){const c=me.use;me.use=me.bg;endUse(me);me.use=c;me.bg=null}me.inv=x1Items();itemHud()}}
// layout salvo antigo: se dois botões de item ficaram um em cima do outro (ou minúsculos), volta o que está ruim para o lugar padrão
function itemLayoutFix(){const W=innerWidth,H=innerHeight,ids=['item','item2','item3'];let ch=false;S.csz=S.csz||{};
  for(const id of ids){if((S.csz[id]||1)<.6){S.csz[id]=1;ch=true}}
  for(let a=0;a<3;a++)for(let b=a+1;b<3;b++){const A=S.layout[ids[a]]||DEF_LAYOUT[ids[a]],B=S.layout[ids[b]]||DEF_LAYOUT[ids[b]];if(Math.hypot((A[0]-B[0])*W,(A[1]-B[1])*H)<44){S.layout[ids[b]]=DEF_LAYOUT[ids[b]].slice();ch=true}}
  if(ch){save();applyLayout()}}
const BOT_ITEMS=['sapatos','caixavel','estacao','barreira','torreta','sentinela','supersalto','pulseira','fios','ancora'];
function botArenaKit(f){f.ikit=[0,1,2,3].map(r=>pick(ITEM_IDS.filter(k=>ITEMS[k].r===r&&BOT_ITEMS.includes(k))));f.inv=f.ikit.slice().sort(()=>Math.random()-.5).slice(0,3);f.icd={};f.pack=[]}
function arenaItemsSetup(){itemLayoutFix();me.ikit=S.kit4.slice();me.inv=x1Items();me.icd={};me._busy=[];me._lastBusy=null;
  // online: os bots (que rodam no anfitrião) também usam itens; o efeito vai para os outros pela rede
  if(mode==='mp'){if(NET.host)for(const f of fighters)if(f.kind==='bot')botArenaKit(f);itemHud();return}
  fighters.forEach((f,i)=>{if(f.kind!=='remote')f.team=100+i;if(f.kind==='bot')botArenaKit(f)});itemHud()}
function itemsSetup(){if(cdMode()){arenaItemsSetup();return}me.ikit=S.kit4.slice();me.inv=me.inv||[];for(const b of fighters)if(b.kind==='bot'){b.ikit=[0,1,2,3].map(r=>pick(ITEM_IDS.filter(k=>ITEMS[k].r===r)));b.inv=[];b.pack=[]}for(const b of fighters)if(b.kind==='bot')botBuyItem(b);itemHud()}
function clsDone(){clearInterval(clsTimer);if(S.kitSel.length!==3){const L=classItems(S.cls);for(const id of L)if(S.kitSel.length<3&&!S.kitSel.includes(id))S.kitSel.push(id)}
  me.cls=S.cls;me.ikit=S.kitSel.slice();me.inv=me.inv||[];
  // bots escolhem depois: primeiro o que falta no time
  const bots=fighters.filter(f=>f.kind==='bot');for(const b of bots){const used=fighters.filter(o=>o.team===b.team&&o.cls).map(o=>o.cls),miss=Object.keys(CLASSES).filter(k=>!used.includes(k));b.cls=miss.length?pick(miss):pick(Object.keys(CLASSES));const L=classItems(b.cls).sort(()=>Math.random()-.5);b.ikit=L.slice(0,3);b.inv=[];b.pack=[]}
  for(const b of bots)botBuyItem(b);
  hideAll();paused=false;const a=clsAfter;clsAfter=null;if(a)a()}

/* ---- bots ---- */
function botBuyItem(b){if(!itemsOn()||!b.ikit||!b.alive)return;if((b.inv||[]).length>=MAXHOLD)return;const L=b.ikit.filter(id=>!canBuyItem(b,id)&&itemPrice(id)<=(b.money||0)-(ZR.n<=1?0:600));if(!L.length)return;
  const auto=['sapatos','caixavel','estacao','barreira','torreta','fios','sentinela','cura','supersalto','pulseira'];let pref=L.filter(id=>auto.includes(id));
  // no plano: quem ataca prefere raio-X / flash pela parede; quem defende, fios e torreta
  if(bombMode()&&BD(b).team>=2){const want=b.team===atkTeam()?['raiox','flashparede','sentinela']:['fios','torreta','sentinela'];const w=L.filter(id=>want.includes(id));if(w.length)pref=w}
  buyItem(b,pick(pref.length?pref:L))}
function botItemTickArena(b,dt,B){if(mode==='mp'&&!b.inv&&NET.host&&b.alive)botArenaKit(b);if(mode==='mp'&&!NET.host||!b.alive||!b.inv||b.use)return;B.itT=(B.itT||rnd(2,5))-dt;if(B.itT>0)return;B.itT=rnd(1.2,3);
  const seen=B.vis&&B.target,L=b.inv.map((id,k)=>[id,k]).filter(([id])=>chargeReady(b,id)&&!ARENA_NO_ITEMS.includes(id));if(!L.length)return;const [id,k]=pick(L);
  const go=id==='sapatos'?b.moveAmt>.5&&!seen:id==='caixavel'?b.moveAmt>.5:id==='estacao'?b.hp<60:id==='barreira'?seen&&b.hp<85:id==='torreta'?!seen:id==='fios'?!seen&&Math.random()<.5:
    id==='sentinela'?true:id==='supersalto'?seen&&b.hp<45:id==='pulseira'?seen&&b.hp<35:id==='ancora'?!seen&&Math.random()<.3:false;
  if(!go)return;if(id==='ancora'){useItem(b,k);if(b.use&&b.use.gun){const o=new T.Vector3(b.pos.x,b.pos.y+1.5,b.pos.z),a=b.yaw,d=new T.Vector3(-Math.sin(a),.15,-Math.cos(a)).normalize();itemShot(b,o,d)}if(b.use&&b.use.id==='ancora')endUse(b);return}
  useItem(b,k);if(b.use&&b.use.id==='fios'&&b.use.left>0){b.yaw+=Math.PI/2;useItem(b,k)}}
function botItemTick(b,dt,B){if(cdMode()){botItemTickArena(b,dt,B);return}if(!itemsOn()||!b.alive||!b.inv||!b.inv.length||b.use)return;const id=b.inv[0],def=b.team!==atkTeam();B.itT=(B.itT||rnd(1,4))-dt;if(B.itT>0)return;B.itT=rnd(1,2.5);
  const seen=B.vis&&B.target,near=SITES.length&&SITES.some(s=>Math.hypot(s.x-b.pos.x,s.z-b.pos.z)<14&&Math.abs(s.y-b.pos.y)<4);
  if(id==='sapatos'&&b.moveAmt>.5&&!def)useItem(b);
  else if(id==='caixavel'&&ZR.t<8)useItem(b);
  else if(id==='estacao'&&b.hp<55)useItem(b);
  else if(id==='barreira'&&seen&&b.hp<80)useItem(b);
  else if((id==='torreta'||id==='fios')&&def&&near&&!seen)useItem(b);
  else if(id==='sentinela'&&(seen||near))useItem(b);
  else if(id==='supersalto'&&seen&&b.hp<40)useItem(b);
  else if(id==='pulseira'&&seen&&b.hp<35)useItem(b);
  else if(id==='cura'){const a=fighters.find(o=>o!==b&&o.alive&&o.team===b.team&&o.hp<70&&o.pos.distanceTo(b.pos)<15);if(a){consume(b);a.hp=Math.min(a.maxHp||100,a.hp+30);burst(a.pos.clone().setY(a.pos.y+1.2),0x5cf08a,10,2)}}
  if(b.use&&b.use.id==='fios'&&b.use.left>0){b.yaw+=Math.PI/2;useItem(b)}}

/* ---- jogar fora a arma (principal, pistola ou granada); o item de classe não sai ---- */
function throwCur(f){if(!canPlay()||!f.alive||f.zombie)return;const side=sideOf(f.char),fx_=-Math.sin(f.yaw),fz=-Math.cos(f.yaw),x=f.pos.x+fx_*.9,z=f.pos.z+fz*.9,y=groundAt(x,z,f.pos.y+.5,.1);
  if(f.cur==='prim'){const key=f.slot==='sec'?'sec':'main',k=f[key];if(!k||!WEAP[k]||isShield(k))return;const a=f.prim===k?{mag:f.mag,res:f.res}:(f.ammo&&f.ammo[k])||{mag:WEAP[k].mag,res:resOf(WEAP[k])};
    dropItem('w',k,x,y,z,a.mag,a.res,side);if(f.owned)f.owned.delete(k);if(f.ammo)delete f.ammo[k];f[key]='';if(f===me&&S[key]===k){}selectSlot(f,key==='main'&&f.sec?'sec':'mel');if(f===me)sub('Você jogou fora: '+WEAP[k].name,1.2);return}
  const k=f.thr;if(k&&f.nades&&(f.nades[k]|0)>0){f.nades[k]--;dropItem('g',k,x,y,z,0,0,side);if(f===me)sub('Você jogou fora: '+((THROW[k]||{}).name||'granada'),1.2);return}
  if(f===me)sub('Pegue a arma na mão para jogar fora (o item de classe não sai)',1.6)}

/* =================== teclas: menu para trocar e dicas na tela =================== */
let KEYWAIT=null;
const PADN={jump:'A',crouch:'B',reload:'X',swap:'Y',grenade:'LB',action:'RB',scope:'LT',fire:'RT',prone:'L3',mel:'R3',skill:'↑',gswap:'↓',streak:'←',shop:'→',board:'Select',item:'↑',item2:'←'};
function keysMenu(){const L=$('keyList');L.innerHTML='';
  for(const a in KDEF){const r=document.createElement('div');r.className='krow';r.innerHTML='<span>'+KNAME[a]+'</span><button type="button" class="kbtn" data-a="'+a+'">'+keyName(KEYB(a))+'</button><em>'+(PADN[a]?'🎮 '+PADN[a]:'')+'</em>';L.appendChild(r)}
  for(const b of L.querySelectorAll('.kbtn'))b.onclick=()=>{for(const q of L.querySelectorAll('.kbtn'))q.classList.remove('wait');KEYWAIT=b.dataset.a;b.classList.add('wait');b.textContent='aperte uma tecla…'};
  const ML=$('mouseList');ML.innerHTML='';for(const b of [0,2,1,3,4]){const r=document.createElement('div');r.className='krow';r.innerHTML='<span>'+MBN[b]+'</span><select class="kbtn" data-b="'+b+'">'+MACTS.map(([v,t])=>'<option value="'+v+'"'+(S.mouse[b]===v?' selected':'')+'>'+t+'</option>').join('')+'</select><em></em>';ML.appendChild(r)}
  for(const sel of ML.querySelectorAll('select'))sel.onchange=()=>{S.mouse[sel.dataset.b]=sel.value;save();keyHudDraw()};
  $('kHud').checked=S.keyHud!==false;show('keysOv')}
function keyCatch(code){const a=KEYWAIT;KEYWAIT=null;if(code!=='Escape'){for(const o in S.keys)if(o!==a&&S.keys[o]===code)S.keys[o]=S.keys[a];S.keys[a]=code;save();keyHudDraw();campoKeys()}keysMenu()}
function keyHudDraw(){const el=$('keyHud');if(!el)return;const pad=document.body.classList.contains('gpad');
  const L=[['Pular','jump'],['Agachar','crouch'],['Deitar','prone'],['Recarregar','reload'],['Trocar arma','swap'],['Granada','grenade'],['Ação','action'],['Mira','scope'],['Loja','shop']];
  el.innerHTML=(pad?'<b>RT</b> Atirar':'<b>'+({0:'Clique',1:'Meio',2:'Direito',3:'Lateral',4:'Lateral'})[Object.keys(S.mouse||{0:'fire'}).find(k=>(S.mouse||{})[k]==='fire')||0]+'</b> Atirar')+L.map(([t,a])=>'<b>'+(pad?(PADN[a]||''):keyName(KEYB(a)))+'</b> '+t).join('')+(pad?'':'<b>'+[KEYB('up'),KEYB('left'),KEYB('down'),KEYB('right')].map(keyName).join('')+'</b> Andar')}

/* =================== controle (joystick) ===================
   Xbox / PlayStation / genérico (mapeamento padrão do navegador)
   jogo: esquerdo andar · direito mirar · RT atirar · LT mira · A pular · B agachar (correndo: deslizar) · X recarregar · Y trocar arma
         LB granada · RB ação (plantar/desarmar, portas, pegar) · L3 deitar · R3 faca · ↑ habilidade · ↓ trocar granada · ← recompensa · → loja
         Select ranking · Start menu
   menus: analógico/setas escolhem · A confirma · B volta */
const GP={mx:0,my:0,prev:[],nav:0,el:null,used:false};
addEventListener('gamepadconnected',e=>{GP.used=true;sub('Controle conectado',2)});
addEventListener('gamepaddisconnected',()=>{GP.mx=GP.my=0;document.body.classList.remove('gpad')});
function gpVisible(){const L=[];for(const el of document.querySelectorAll('button,.mode,[data-v],.btn,select,input[type=range],input[type=checkbox]')){if(el.disabled||el.offsetParent===null)continue;const r=el.getBoundingClientRect();if(r.width<4||r.height<4||r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth)continue;
    const ov=el.closest('.ov');if(ov&&!ov.classList.contains('show'))continue;if(el.closest('.ctl'))continue;L.push(el)}
  const top=[...document.querySelectorAll('.ov.show')].pop();return top?L.filter(el=>top.contains(el)):L}
function gpFocus(el){if(GP.el)GP.el.classList.remove('gpf');GP.el=el;if(el){el.classList.add('gpf');try{el.scrollIntoView({block:'nearest',inline:'nearest'})}catch(_){}}}
function gpMove(dx,dy){const L=gpVisible();if(!L.length)return;if(!GP.el||!L.includes(GP.el)){gpFocus(L[0]);return}
  const r0=GP.el.getBoundingClientRect(),cx=r0.left+r0.width/2,cy=r0.top+r0.height/2;let best=null,bd=1e9;
  for(const el of L){if(el===GP.el)continue;const r=el.getBoundingClientRect(),ex=r.left+r.width/2-cx,ey=r.top+r.height/2-cy,along=ex*dx+ey*dy;if(along<=4)continue;const side=Math.abs(ex*dy-ey*dx),d=along+side*2.2;if(d<bd){bd=d;best=el}}
  if(best)gpFocus(best)}
function gpTick(dt){const pads=navigator.getGamepads?navigator.getGamepads():[];let p=null;for(const q of pads)if(q&&q.connected&&q.buttons.length){p=q;break}
  if(!p){GP.mx=GP.my=0;return}
  const dz=v=>Math.abs(v||0)<.16?0:(v-Math.sign(v)*.16)/.84,B=[];for(let i=0;i<17;i++){const b=p.buttons[i];B[i]=!!(b&&(b.pressed||b.value>.35))}
  const ax=p.axes,on=i=>B[i]&&!GP.prev[i],off=i=>!B[i]&&GP.prev[i];
  if(B.some(Boolean)||Math.abs(ax[0]||0)>.3||Math.abs(ax[1]||0)>.3||Math.abs(ax[2]||0)>.3){if(!GP.used)sub('Controle conectado',2);GP.used=true;if(!document.body.classList.contains('gpad')){document.body.classList.add('gpad');keyHudDraw()}}
  const menuOpen=!!document.querySelector('.ov.show')||!mode;
  if(menuOpen||!canPlay()){GP.mx=GP.my=0;if(press.fire)press.fire=false;
    if(menuOpen){GP.nav-=dt;const lx=dz(ax[0]),ly=dz(ax[1]);let dx=(B[15]?1:0)-(B[14]?1:0)||(Math.abs(lx)>.5?Math.sign(lx):0),dy=(B[13]?1:0)-(B[12]?1:0)||(Math.abs(ly)>.5?Math.sign(ly):0);
      if((dx||dy)&&GP.nav<=0){gpMove(dx,dy);GP.nav=GP.nav<-1?.28:.16}else if(!dx&&!dy)GP.nav=-2;
      if(on(0)){if(!GP.el||!gpVisible().includes(GP.el))gpMove(0,1);else if(GP.el.type==='checkbox')GP.el.click();else GP.el.click()}
      if(on(1)){const bk=gpVisible().find(el=>el.classList.contains('pback')||/^(Voltar|Fechar|Continuar|Cancelar)$/i.test((el.textContent||'').trim()));if(bk)bk.click()}
      if(GP.el&&GP.el.type==='range'&&(on(14)||on(15))){const st=+GP.el.step||1;GP.el.value=+GP.el.value+(on(15)?st:-st);GP.el.dispatchEvent(new Event('input',{bubbles:true}));GP.el.dispatchEvent(new Event('change',{bubbles:true}))}}
    if(mode&&on(9)&&!document.querySelector('.ov.show'))openCfg();
    GP.prev=B;return}
  if(GP.el){GP.el.classList.remove('gpf');GP.el=null}
  // andar e mirar
  GP.mx=dz(ax[0]);GP.my=-dz(ax[1]);const rx=dz(ax[2]),ry=dz(ax[3]),k=(S.gpSens||1)*dt;
  if(rx||ry)look(rx*Math.abs(rx)*k*900,ry*Math.abs(ry)*k*620,.0024);
  // botões
  const hold=(i,a)=>{if(on(i))act(a,true);else if(off(i))act(a,false)};
  hold(0,'jump');hold(4,'grenade');hold(5,'action');
  if(on(7)||(B[7]&&!press.fire))act('fire',true);else if(off(7))act('fire',false);
  if(on(6)&&!me.zoom)toggleZoom();else if(off(6)&&me.zoom)toggleZoom();
  if(on(1))act('crouch',true);if(on(2))act('reload',true);if(on(3))act('swap',true);if(on(10))act('prone',true);if(on(11))swapWeapon(me,'mel');
  if(on(12))act(itemsOn()?'item':'skill',true);if(on(13))cycleNade(me);if(on(14))act(itemsOn()?'item2':'streak',true);if(on(15))act('shop',true);
  if(on(8))document.body.classList.add('showboard');else if(off(8))document.body.classList.remove('showboard');
  if(on(9))openCfg();
  GP.prev=B}

/* =================== laço principal =================== */
let last=performance.now();
let lastF=0;
// desempenho: uma InstancedMesh grande (peças da Tripo da Véspera e de Kepler) era desenhada inteira em todo quadro, até o que está atrás da câmera.
// Aqui ela é dividida em blocos de 40 m, cada um com a sua esfera de recorte certa: o que está fora da tela não é desenhado. Mesma aparência.
const _imS=new T.Vector3(),_imC=new T.Vector3(),_imM=new T.Matrix4();
function imSplit(im){
  const geo=im.geometry,n=im.count,A=im.instanceMatrix.array,tris=(geo.index?geo.index.count:geo.attributes.position.count)/3,CELL=tris*n>150000?40:1e9;if(!geo.boundingSphere)geo.computeBoundingSphere();const gs=geo.boundingSphere;   // só as pesadas são divididas (menos chamadas de desenho); as leves ganham só a esfera certa
  const cells=new Map();for(let i=0;i<n;i++){const k=Math.floor(A[i*16+12]/CELL)+','+Math.floor(A[i*16+14]/CELL);let c=cells.get(k);if(!c)cells.set(k,c=[]);c.push(i)}
  const par=im.parent,out=[];im.updateMatrix();
  for(const L of cells.values()){
    const g2=new T.BufferGeometry();g2.index=geo.index;g2.attributes=geo.attributes;g2.morphAttributes=geo.morphAttributes;g2.groups=geo.groups;g2.drawRange=geo.drawRange;   // mesmos buffers na placa de vídeo
    const c=new T.InstancedMesh(g2,im.material,L.length),B=c.instanceMatrix.array,bb=new T.Box3(),cs=[];
    L.forEach((i,j)=>{for(let q=0;q<16;q++)B[j*16+q]=A[i*16+q];_imM.fromArray(A,i*16).premultiply(im.matrix);_imC.copy(gs.center).applyMatrix4(_imM);const r=gs.radius*_imM.getMaxScaleOnAxis();cs.push([_imC.x,_imC.y,_imC.z,r]);bb.expandByPoint(_imS.set(_imC.x-r,_imC.y-r,_imC.z-r));bb.expandByPoint(_imS.set(_imC.x+r,_imC.y+r,_imC.z+r))});
    const sp=new T.Sphere();bb.getCenter(sp.center);let R=0;for(const q of cs)R=Math.max(R,Math.hypot(q[0]-sp.center.x,q[1]-sp.center.y,q[2]-sp.center.z)+q[3]);sp.radius=R;
    // a esfera fica no espaço do mundo; a cópia não tem posição própria (as matrizes já levam a do original)
    for(let j=0;j<L.length;j++){_imM.fromArray(B,j*16).premultiply(im.matrix).toArray(B,j*16)}
    g2.boundingSphere=sp;g2.boundingBox=null;c.instanceMatrix.needsUpdate=true;c.frustumCulled=true;c.renderOrder=im.renderOrder;c.visible=im.visible;c.castShadow=im.castShadow;c.receiveShadow=im.receiveShadow;c.userData.split=true;c.name=im.name;out.push(c)}
  par.remove(im);IMORIG.push(geo);for(const c of out)par.add(c);return out.length}
let imScanT=0;
function imScan(now){if(now-imScanT<400)return;imScanT=now;qLights();if(!mode||mode==='editor')return;const L=[];for(const o of world.children)if(o.isInstancedMesh&&!o.userData.split&&o.count>1&&!o.userData.noSplit)L.push(o);for(const o of L)imSplit(o)}
// medição de desempenho (tempo de JS por quadro em cada parte; usado pelo contador de FPS e pelos testes)
const PERF={upd:0,vis:0,hud:0,rnd:0,n:0,t0:0,fr:0,fps:0,ms:0,max:0,spk:0,log:null,lu:0,lv:0,lr:0};
// luzes pontuais dos mapas: na qualidade Baixa e Econômica ficam desligadas (cada luz pesa em todo pixel desenhado)
function qLights(force){const L=qLv();if(!force&&world.userData.qlv===L)return;world.userData.qlv=L;const on=L==='alta'||L==='media';world.traverse(o=>{if(o.isPointLight||o.isSpotLight)o.visible=on})}
function qNote(){const el=$('sQNote');if(el)el.textContent=S.quality==='auto'?'agora: '+({alta:'Alta',media:'Média',baixa:'Baixa',eco:'Econômico'}[qLv()])+(QL.sw?' (sem placa de vídeo)':''):''}
// contador de FPS (Configurações → "Mostrar FPS")
function fpsBox(){let el=$('fpsBox');if(!S.fpsShow){if(el)el.style.display='none';return}if(!el){el=document.createElement('div');el.id='fpsBox';document.body.appendChild(el)}el.style.display='block';
  const P=PERF;el.textContent=Math.round(P.fps||0)+' FPS · '+(P.cpu||0).toFixed(1)+' ms'+(S.quality==='auto'?' · auto '+({alta:'Alta',media:'Média',baixa:'Baixa',eco:'Eco'}[qLv()]):'')}
// automático: mede janelas de 5 s durante a partida (depois de 4 s de aquecimento); se ficar abaixo de 40 FPS, desce um nível (Alta → Média → Baixa)
const QA={t0:0,fr:0,gap:0,warm:0};
function qAuto(now){if(S.quality!=='auto'||!mode||mode==='editor'||paused||document.hidden){QA.t0=0;QA.warm=0;return}
  if(!QA.warm){QA.warm=now;return}if(now-QA.warm<4000)return;if(!QA.t0){QA.t0=now;QA.fr=0;QA.gap=0;QA.last=now;return}
  const d=now-QA.last;QA.last=now;if(d>200)QA.gap+=d;else QA.fr++;const el=now-QA.t0-QA.gap;if(el<5000)return;
  const fps=QA.fr*1000/el,cap=S.fpsCap||0;QA.t0=0;if(cap&&cap<45)return;
  if(fps<40){const L=qLv(),nx=L==='alta'?'media':L==='media'?'baixa':null;if(nx){QL.auto=nx;resize();qLights(true);qNote();QA.warm=now}}}
function perfTick(now,ms){const P=PERF;P.fr++;P.ms+=ms;qAuto(now);if(ms>P.max)P.max=ms;if(ms>25){P.spk++;if(P.log)P.log.push([Math.round(now),+ms.toFixed(1),+P.lu.toFixed(1),+P.lv.toFixed(1),+P.lr.toFixed(1)])}if(!P.t0)P.t0=now;if(now-P.t0>=500){P.fps=P.fr*1000/(now-P.t0);P.cpu=P.ms/P.fr;P.t0=now;P.fr=0;P.ms=0;if(S.fpsShow)fpsBox()}}
function loop(now){
  if(window.__titleOn&&!mode&&now-(loop.tt||0)<250){requestAnimationFrame(loop);return}loop.tt=now;// tela de início por cima: menu desenha só 4x/s
  {const cap=QL.lv==='eco'?30:S.fpsCap||0;if(cap&&now-lastF<1000/cap-2.5){requestAnimationFrame(loop);return}}lastF=now;
  const dt=Math.min(.05,(now-last)/1000);last=now;
  try{gpTick(dt)}catch(e){}
  if(RP.on){replayTick(dt);for(const f of fighters)poseHero(f,dt);for(const tr of tracers)if(tr.life>0){tr.life-=dt;tr.m.material.opacity=Math.max(0,tr.life/tr.max);if(tr.life<=0)tr.m.visible=false}for(const q of parts)if(q.life>0){q.life-=dt;q.v.y-=14*dt;q.m.position.addScaledVector(q.v,dt);if(q.life<=0)q.m.visible=false}for(const b of booms)if(b.life>0){b.life-=dt;const kk=1-b.life/.45;b.m.scale.setScalar(.5+kk*5.5);b.m.material.opacity=Math.max(0,1-kk);if(b.life<=0)b.m.visible=false}renderer.render(scene,camera);requestAnimationFrame(loop);return}
  if(mode==='editor'){if(!$('edMenu').classList.contains('show')&&!$('edInv').classList.contains('show'))edTick(dt);visuals(dt,now/1000);renderer.render(scene,camera);requestAnimationFrame(loop);return}
  const P=PERF,t0=performance.now();imScan(t0);
  if(mode&&(!paused||mode==='mp')&&!window.__freeze)update(dt);
  const t1=performance.now();visuals(dt,now/1000);const t2=performance.now();hud();const t3=performance.now();
  renderer.render(scene,camera);fp2Render();const t4=performance.now();
  P.upd+=t1-t0;P.vis+=t2-t1;P.hud+=t3-t2;P.rnd+=t4-t3;P.n++;P.lu=t1-t0;P.lv=t2-t1;P.lr=t4-t3;perfTick(now,t4-t0);
  requestAnimationFrame(loop);
}
// navegador sem aceleração da placa de vídeo: aviso uma vez
if(QL.sw&&!S.swTip&&!navigator.webdriver){S.swTip=1;save();setTimeout(()=>{const d=document.createElement('div');d.id='swTip';d.innerHTML='<b>O jogo está sem a placa de vídeo</b><br>O navegador está desenhando só com o processador, por isso fica lento. Ative a aceleração: no Chrome, Configurações → Sistema → "Usar aceleração gráfica quando disponível", e reinicie o navegador.<br><button class="btn sm">Entendi</button>';document.body.appendChild(d);d.querySelector('button').onclick=()=>d.remove();setTimeout(()=>d.remove(),30000)},1500)}
fpsBox();
resize();buildMenuScene();if(me.char!==S.char){me.char=S.char;rebuildModel(me)}me.main=S.main;me.sec=S.sec;equip(me);applySkin(me);menuModels();applySkin(twin);myCos();syncCfg();show('menu');requestAnimationFrame(loop);
{const sala=(QS.get('sala')||'').toUpperCase().replace(/[^A-Z]/g,'');if(sala.length===4){show('mp');$('mpCode').value=sala;mpStatus('Convite para a sala '+sala+'. Escolha seu nome no menu se quiser e toque em Entrar.');}}
window.__ish=(f,o,d)=>itemShot(f,o,d);window.__boom=(p,o)=>explode(p,o);window.__swing=f=>{f.swing=swingDur(f);f.swingHit=false};window.__setPrep=v=>{prepT=v};window.__eq=equip;window.__camPos=()=>camera.position.clone();window.__fire=v=>{press.fire=v};window.__game={BOTLOG,BSTAT,BOTD,get PLAN(){return PLAN},get DEFI(){return DEFI},siteEntrances,botNadeDir,nadePow,grenadeVel,botThrow,KPF,RUP,rupShot,rupField,rupBoard,FL,look,recoilKick,FPV,FP2,VM,GSOCK,get CAMZ(){return CAMZ},obb,obbSeg,fpDist2,ptIn,pushOut,stepGrenade,get RC(){return RC},get VB(){return VB},get NACP(){return NACP},BPRICE,bombSpread,get boxes(){return boxes},get colBoxes(){return boxes},get world(){return world},groundAt,get mapName(){return mapName},get aimDots(){return aimDots},DECALS,placeWire,spdMul,bombOver,setTS(a,b){TS[0]=a;TS[1]=b},get ZR(){return ZR},seeLos,rayWorld,wireSpot,warmStart,set WARMTEST(v){WARMTEST=v},get NETW(){return {warm:NET.warm,host:NET.host,lobby:LOBBY}},ITEMS,CLASSES,useItem,buyItem,itemShot,dropItems,clsDone,takePack,tabConfirm,throwCur,get IOBJ(){return IOBJ},get IDROPS(){return IDROPS},get PORTALS(){return PAIRS[0]||null},PAIRS,itemsSetup,get TAB(){return TAB},get TEAMPACK(){return TEAMPACK},DRN,get ZR(){return ZR},get MAPLABELS(){return MAPLABELS},get world(){return world},rayWorld,get camera(){return camera},moveFighter,tryMantle,canWalk,blockedAt,bulletHole:(...a)=>bulletHole(...a),surfHole:(...a)=>surfHole(...a),get S(){return S},throwGrenade,addFire,addSmoke,explode,flashBang,get fires(){return fires},get smokes(){return smokes},get flashFx(){return flashFx},get deafT(){return deafT},hitDamage:(...a)=>hitDamage(...a),get BPRICE(){return BPRICE},bombSpread:(...a)=>bombSpread(...a),gunSound:(...a)=>gunSound(...a),footstep:(...a)=>footstep(...a),boomAt:(...a)=>boomAt(...a),get AC(){return AC},get DROPS(){return DROPS},get BARS(){return BARS},get CEIL(){return CEIL},killFighter,pickDrop,nearDrop,PEN,castPen,DECALS,get ED3(){return ED3},los,VEH,EV,evStart,get TSP(){return TSPAWNS},get grenades(){return grenades},BOMB,get SITES(){return SITES},get prepT(){return prepT},get mode(){return mode},me,fighters,get nav(){return NAV},get AREA(){return AREA},step(n,dt){for(let i=0;i<n;i++)update(dt||1/30)},get matchOver(){return matchOver},get prepT(){return prepT},inArea,chargesOf,x1Items,x1Toggle,openX1,cdHud,SUBMAPS,ITEM_CD,SPAWNS:()=>SPAWNS,boxes:()=>boxes,groundAt,startMatch,WEAP,NET,get TS(){return TS},CHARS,get G(){return G},enemies,W,get INTER(){return INTER},useInter,nearInter,nearestNode,astar,applyDamage,get projs(){return projs},get CF(){return CF},get DP(){return DP},ZR,botObj,kit:{makeModel,setHeroWeapon,loadProp,ensureChar,CHARS,CHAR_IDS,WEAP,MELEE,THROW,GUNS},RIG,twin,rebuildModel,rigRebuild,rigPose,rigSockets,poseHero,hitParts,PRONE_EXT,AP,INSP,inspToggle,get time(){return time},toMenu,PERF,get renderer(){return renderer},get scene(){return scene}};
}

const {chromium,devices}=require('playwright');const L=require('./lib.js');const W=L.W;
const MOB=process.argv[2]==='cel';const OUT=process.argv[3]||'.';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 const ctx=await b.newContext(MOB?{...devices['Pixel 7'],viewport:{width:915,height:412},isMobile:true,hasTouch:true}:{viewport:{width:1280,height:720}});const p=await ctx.newPage();const CL=sel=>MOB?p.tap(sel):p.click(sel);p.on('crash',()=>console.log('PAGE CRASH'));const errs=L.errs(p);
 await p.route('**/fonts.googleapis.com/**',r=>r.abort());await p.goto('http://localhost:8150/?tut=1');await p.waitForTimeout(2500);
 const shot=async n=>{await p.screenshot({path:OUT+'/'+n+'.png'})};
 const log=[];const _lp=log.push.bind(log);log.push=(...a)=>{console.log(...a);return _lp(...a)};const ok=async(id,fn,ms)=>{const r=await L.waitStep(p,id,FROM?1500:4000);if(!r){log.push(id+': NAO CHEGOU ('+await L.step(p)+')');return false}await fn();const t0=Date.now();while(Date.now()-t0<(ms||12000)){const s=await L.step(p);if(s!==id){log.push(id+': ok '+((Date.now()-t0)/1000).toFixed(1)+'s');return true}await W(150)}log.push(id+': FALHOU '+await p.evaluate(()=>JSON.stringify([MWTut.st,__game.me.pos,__game.me.ground,__game.me.moveAmt])));return false};
 // questionário
 await shot('q1');for(const v of ['tatico','b','fogo','arma']){await CL('#bvOv .opt[data-v="'+v+'"]');await W(250)}
 await W(4200);await shot('rev');await CL('#bvOv .go');await W(500);await shot('offer');
 await CL('#tutGo');await W(3000);const FROM=+(process.argv[4]||0);if(FROM){await p.evaluate(f=>{__game.me.pos.set(-21,0,1);MWTut._go(f)},FROM);await W(1500)}
 const touch=MOB;
 const press=async k=>{if(!touch){await p.keyboard.press(k)}};
 const btn=async(id,hold)=>{await p.evaluate(([id,h])=>{const e=document.querySelector('.ctl[data-id='+id+']');const r=e.getBoundingClientRect();const o={pointerId:7,bubbles:true,clientX:r.left+r.width/2,clientY:r.top+r.height/2,pointerType:'touch'};e.dispatchEvent(new PointerEvent('pointerdown',o));if(!h)setTimeout(()=>window.dispatchEvent(new PointerEvent('pointerup',o)),80)},[id,hold]);await W(200)};
 const btnUp=async()=>{await p.evaluate(()=>window.dispatchEvent(new PointerEvent('pointerup',{pointerId:7,bubbles:true,pointerType:'touch'})));await W(100)};
 await shot('s01_olhar');
 await ok('olhar',async()=>{if(touch){await p.evaluate(async()=>{const e=document.getElementById('look');const o=(x,y)=>({pointerId:9,bubbles:true,clientX:x,clientY:y,pointerType:'touch'});e.dispatchEvent(new PointerEvent('pointerdown',o(700,200)));let x=700,y=200;for(let i=0;i<50;i++){x+=i<36?-14:0;y+=i>=36?9:0;window.dispatchEvent(new PointerEvent('pointermove',o(x,y)));await new Promise(r=>setTimeout(r,60))}window.dispatchEvent(new PointerEvent('pointerup',o(x,y)))})}else for(let i=0;i<14;i++){await p.evaluate(i=>__game.look(i<11?70:0,i>=11?60:0,.005),i);await W(120)}});
 await ok('andar',async()=>{await shot('s02_andar');await L.walkTo(p,-17,-8,1.2,20000,touch)});
 await ok('correr',async()=>{await L.walkTo(p,-19,-19,1.5,20000,touch);await W(300)});
 await ok('pular',async()=>{await shot('s04_pular');const t0=Date.now();if(!touch)await p.keyboard.down('KeyW');while(Date.now()-t0<12000){await L.face(p,-12,-14);if(touch)await p.evaluate(()=>{__tut.stick.y=-1});const d=await L.dist(p,-12,-14);if(d<2.3){if(touch)await btn('jump');else await p.keyboard.press('Space')}if(await p.evaluate(()=>__game.me.pos.y>.9))break;await W(150)}if(!touch)await p.keyboard.up('KeyW');else await p.evaluate(()=>{__tut.stick.y=0})});
 await ok('agachar',async()=>{await shot('s05_agachar');if(touch)await btn('crouch');else await press('ShiftLeft')});
 await ok('deslizar',async()=>{for(let k=0;k<4&&await L.step(p)==='deslizar';k++){if(await p.evaluate(()=>__game.me.stance)){if(touch)await btn('jump');else await press('Space')}await W(400);await L.face(p,-20,k%2?5:-5);if(touch)await p.evaluate(()=>{__tut.stick.y=-1});else await p.keyboard.down('KeyW');await W(1600);if(touch)await btn('crouch');else await press('ShiftLeft');await W(500);if(touch)await p.evaluate(()=>{__tut.stick.y=0});else await p.keyboard.up('KeyW');await W(600)}},20000);
 await ok('atirar',async()=>{await L.walkTo(p,-21,1,1.2,20000,touch);await W(400);await shot('s08_atirar');for(let i=0;i<30;i++){await L.aim(p,-9,1.2,i%2?4:-2);if(touch){await btn('fire',1);await W(350);await btnUp()}else{await p.evaluate(()=>__fire(true));await W(350);await p.evaluate(()=>__fire(false))}await W(200);if(await L.step(p)!=='atirar')break}},25000);
 await ok('mirar',async()=>{for(let k=0;k<6&&!await p.evaluate(()=>__game.me.zoom);k++){if(touch)await btn('scope');else await press('Semicolon');await W(700);console.log('  z',await p.evaluate(()=>{const m=__game.me;return JSON.stringify([m.zoom,m.cur,m.prim,m.slot,m.reload,m.mag,m.stance,[...__tut.keys].join(),__tut.paused,document.pointerLockElement+'',document.activeElement&&document.activeElement.tagName])}))}await W(500);await shot('s09_mirar')});
 await ok('recarregar',async()=>{if(touch){await btn('scope');await btn('reload')}else{await press('Semicolon');await W(200);await press('KeyR')}});
 await ok('trocar',async()=>{await W(1500);if(touch)await btn('swap');else await press('Digit2')});
 await ok('faca',async()=>{await W(500);if(touch){for(let i=0;i<3&&await p.evaluate(()=>__game.me.slot!=='mel');i++){await btn('swap');await W(500)}await btn('fire',1);await W(300);await btnUp()}else{await press('Digit3');await W(500);await p.evaluate(()=>__fire(true));await W(300);await p.evaluate(()=>__fire(false))}});
 await ok('granada',async()=>{await L.face(p,-9,1,1.5);if(touch){await btn('grenade',1);await W(700);await shot('s13_granada');await btnUp()}else{await p.keyboard.down('KeyE');await W(700);await shot('s13_granada');await p.keyboard.up('KeyE')}});
 await ok('hud',async()=>{for(let i=0;i<7;i++){await W(500);if(i===0||i===2||i===5)await shot('s14_hud_'+i);await CL('#tutNext')}});
 await ok('habil',async()=>{await W(500);await shot('s15_habil');await CL('#tutCard .pk button[data-k="velo"]');await CL('#tutPerkGo')});
 await ok('itens',async()=>{await W(800);await shot('s16_itens');await CL('#campoItBody .itb')});
 await ok('luta',async()=>{await W(1500);await shot('s17_luta');const t0=Date.now();while(Date.now()-t0<30000){const t=await p.evaluate(()=>{const B=__game.fighters.filter(f=>f.tut&&f.alive);return B.length?[B[0].pos.x,B[0].pos.z,B[0].pos.y+1.2]:null});if(!t)break;await L.aim(p,t[0],t[2],t[1]);if(touch){await btn('fire',1);await W(400);await btnUp()}else{await p.evaluate(()=>__fire(true));await W(400);await p.evaluate(()=>__fire(false))}}
   const left=await p.evaluate(()=>{const B=__game.fighters.filter(f=>f.tut&&f.alive);for(const f of B)__game.applyDamage(f,300,__game.me,false,'rifle');return B.length});if(left)log.push('luta: '+left+' bots eliminados por script');},45000);
 await W(1000);await shot('s18_premio');
 const rw=await p.evaluate(()=>({gold:__mw.P.gold,xp:__mw.P.xp,lvl:__mw.P.lvl,tut:__mw.S.tut}));log.push('premio '+JSON.stringify(rw));
 if(await p.$('#tutEnd'))await CL('#tutEnd');await W(2500);
 for(let i=0;i<8;i++){if(!await p.$('#tutNext'))break;await shot('s19_tour_'+i);await CL('#tutNext');await W(500)}
 log.push('menu tour fim, mode='+await p.evaluate(()=>__game.mode)+' card='+await p.evaluate(()=>document.getElementById('tutCard').className));
 console.log(log.join('\n'));console.log('ERR',errs.slice(0,8));await b.close()})();

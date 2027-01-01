// nomes: inimigo atrás da parede (não pode aparecer), aliado atrás da parede (pode), inimigo na mira com visão (aparece), fora da mira (some)
const {chromium}=require('playwright');const PORT=process.argv[2]||8117,TAG=process.argv[3]||'depois',LOW=process.argv[4]==='baixa';
(async()=>{const LOWF=LOW;const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 const ctx=await b.newContext({viewport:{width:960,height:540},deviceScaleFactor:2});
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
 await p.route('**/fonts.googleapis.com/**',r=>r.abort());await p.goto('http://localhost:'+PORT+'/');await p.waitForTimeout(800);
 await p.evaluate(()=>{window.__game.S.home='outros';window.__game.S.quality='eco';dispatchEvent(new Event('resize'))});await p.click('#mPlay');await p.click('#mBots');await p.evaluate(()=>{document.querySelector('#oMode [data-v="tdm"]').click()});await p.click('#oMap [data-v=praia]').catch(()=>{});await p.click('#setupGo');await p.waitForTimeout(1500);
 if(await p.isVisible('#loadGo'))await p.click('#loadGo');await p.waitForTimeout(2000);
 await p.evaluate(()=>window.__setPrep(999));
 const wait=ms=>p.waitForTimeout(ms);
 // fixa o jogador; gira até a câmera olhar para uma parede a 3-6 m
 const spot=await p.evaluate(async(LOW)=>{const g=window.__game,T=THREE,me=g.me,sl=ms=>new Promise(r=>setTimeout(r,ms));
   const en=g.fighters.find(f=>f!==me&&f.team!==me.team),al=g.fighters.find(f=>f!==me&&f.team===me.team);
   for(const f of g.fighters)if(f!==me&&f!==en&&f!==al)f.pos.x+=300;
   window.__P={me:me.pos.clone(),yaw:me.yaw,en:en.pos.clone().add(new T.Vector3(300,0,0)),al:al.pos.clone().add(new T.Vector3(300,0,0))};
   clearInterval(window.__pin);window.__pin=setInterval(()=>{const P=window.__P;me.pos.copy(P.me);me.vy=0;me.yaw=P.yaw;me.pitch=0;en.pos.copy(P.en);al.pos.copy(P.al);if(LOW){en.stance=1;al.stance=1}},20);
   for(let n=0;n<300;n++){const x=(Math.random()*2-1)*40,z=(Math.random()*2-1)*40,y=g.groundAt(x,z,10,.2);if(!(y>-1&&y<3))continue;
     window.__P.me.set(x,y,z);
     for(let a=0;a<8;a++){window.__P.yaw=a/8*Math.PI*2;await sl(350);const c=g.camera,d=new T.Vector3();c.getWorldDirection(d);d.y=0;d.normalize();const o=c.position.clone();
       let t=g.rayWorld(o,d,12);if(LOW){const f0=new T.Vector3(x,y+.7,z);const tl=g.rayWorld(f0,d,12),th=g.rayWorld(new T.Vector3(x,y+2.3,z),d,14);if(!(tl>1.5&&tl<6&&th>tl+4))continue;t=tl+ (o.distanceTo(new T.Vector3(x,o.y,z)))}else if(!(t>2.5&&t<6))continue;let B=null,by=0;for(let k=t+.6;k<t+6;k+=.3){const q=o.clone().addScaledVector(d,k);const qy=g.groundAt(q.x,q.z,y+2,.2);if(Math.abs(qy-y)>.6)continue;if(g.blockedAt(q.x,q.z,qy,.5))continue;q.y=qy;B=q;by=qy;break}if(!B)continue;
       const eye=new T.Vector3(x,y+1.6,z);const HH=LOW?1.0:1.45;if(g.seeLos(o,new T.Vector3(B.x,by+HH,B.z))||g.seeLos(eye,new T.Vector3(B.x,by+HH,B.z))||g.seeLos(o,new T.Vector3(B.x,by+.8,B.z))||(!LOW&&g.seeLos(o,new T.Vector3(B.x,by+2.4,B.z))))continue;
       const s=new T.Vector3(d.z,0,-d.x);let A2=null;for(const k of [1.5,-1.5,1,-1,2.5,-2.5,0.6]){const q=B.clone().addScaledVector(s,k);q.y=g.groundAt(q.x,q.z,y+2,.2);if(Math.abs(q.y-y)<.6&&!g.blockedAt(q.x,q.z,q.y,.5)&&!g.seeLos(o,new T.Vector3(q.x,q.y+1.4,q.z))){A2=q;break}}if(!A2)continue;
       return {x,y,z,yaw:window.__P.yaw,B:[B.x,B.y,B.z],A:[A2.x,A2.y,A2.z],o:[o.x,o.y,o.z],d:[d.x,d.z],t}}}return null},LOW);
 console.log('lugar',JSON.stringify(spot));if(!spot){await b.close();return}
 const st=()=>p.evaluate(()=>{const g=window.__game,me=g.me;return g.fighters.filter(f=>f!==me&&f.label&&Math.abs(f.pos.x)<150).map(f=>(f.team===me.team?'aliado ':'inimigo ')+f.name+' nome='+(f.label.visible?'SIM':'nao')).join(' | ')});
 await p.evaluate(s=>{window.__P.en.set(...s.B);window.__P.al.set(...s.A)},spot);await wait(2500);
 console.log('1) inimigo e aliado atrás da parede:',await st());console.log(await p.evaluate(()=>{const g=window.__game,r=g.fighters.find(f=>f.name==='Bot Rex');const l=r.label;return JSON.stringify({pos:r.pos.toArray(),lp:l.position.toArray(),dt:l.material.depthTest,ro:l.renderOrder,sc:l.scale.toArray(),par:!!l.parent,op:l.material.opacity,team:r.team,me:g.me.team,cam:g.camera.position.toArray()})}));await p.screenshot({path:__dirname+'/tags_'+(LOW?'baixa':'parede')+'_'+TAG+'.jpg',type:'jpeg',quality:85,timeout:120000});
 await p.evaluate(s=>{const d=s.d,o=s.o;window.__P.en.set(o[0]+d[0]*Math.min(s.t-.8,4.5),s.y,o[2]+d[1]*Math.min(s.t-.8,4.5))},spot);await wait(2500);
 console.log('2) inimigo na frente, na mira:',await st());await p.screenshot({path:__dirname+'/tags_'+(LOW?'baixa_mira':'mira')+'_'+TAG+'.jpg',type:'jpeg',quality:85,timeout:120000});
 await p.evaluate(()=>{window.__P.yaw+=2.2});await wait(3000);console.log('3) inimigo fora da mira:',await st());
 console.log('ERR',errs);await b.close()})();

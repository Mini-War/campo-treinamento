// Véspera: onde o desenho das paredes (v_parede, painéis em ângulo) avança para dentro do corredor além da caixa de colisão,
// cria uma caixa extra na frente da parede, por faixa de altura, do tamanho do avanço (QA colisão M-26).
// Mede com raios na malha visível (tools/qa/tri_grid.js) dos dois lados de cada parede de D.walls.
// Saída: linha "const VWALLX=[...]" para colar em js/game.js ([x0,y0,z0,x1,y1,z1] no mundo).
// Uso: servidor local na raiz do jogo e  node tools/vespera/medir_paredes.js 8095
const {chromium}=require(process.env.PW||'playwright');const fs=require('fs');
(async()=>{const port=process.argv[2]||'8080';const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 const p=await (await b.newContext({viewport:{width:640,height:360}})).newPage();await p.route('**/fonts.googleapis.com/**',r=>r.abort());p.on('pageerror',e=>console.error('ERRO',e.message));
 await p.goto('http://localhost:'+port+'/');await p.waitForTimeout(800);
 await p.evaluate(()=>{const g=window.__game;g.S.home='bomba';g.startMatch('local',{mode:'bomba',map:'vespera',diff:'facil',bots:1})});await p.waitForTimeout(600);
 await p.click('#loadGo',{timeout:3000}).catch(()=>{});
 await p.waitForFunction(()=>{let n=0;window.__game.world.traverse(o=>{if(o.isMesh&&/v_parede/.test(o.name))n++});return n>0},null,{timeout:90000});await p.waitForTimeout(2000);
 await p.addScriptTag({content:fs.readFileSync(__dirname+'/../qa/tri_grid.js','utf8')});
 const r=await p.evaluate(()=>{const g=window.__game,V=THREE.Vector3,D=window.VESPERA_DATA,F=D.F,out=[];TG.build();
  const isW=m=>/v_parede/.test(m.name);const BANDS=[[0,1.2],[1.2,2.4],[2.4,3.6]],HS=[[.4,.8],[1.4,1.8,2.2],[2.6,3.0,3.4]];
  for(const [f,sd,x0,z0,x1,z1] of D.walls){const alongX=(x1-x0)>=(z1-z0),L=alongX?x1-x0:z1-z0;if(L<1)continue;
    for(const s of [-1,1]){// lado: normal +-z (parede ao longo de x) ou +-x
      const face=alongX?(s>0?z1:z0):(s>0?x1:x0);
      for(let bi=0;bi<BANDS.length;bi++){const P=[];let n=0;
        for(let t=.1;t<L-.05;t+=.2)for(const h of HS[bi]){n++;const ax=alongX?x0+t:face+s*1.0,az=alongX?face+s*1.0:z0+t,o=new V(ax,F[f]+h,az),d=alongX?new V(0,0,-s):new V(-s,0,0);
          // o ponto de partida não pode estar dentro de outra caixa
          if(g.blockedAt(ax,az,F[f]+h-.05,.05,.1))continue;const q=TG.ray(o,d,1.6,isW);if(!q)continue;P.push(1.0-q.t)}
        if(P.length<Math.max(2,n*.6))continue;P.sort((a,b)=>a-b);const pIn=P.filter(v=>v>.15).length;if(pIn<P.length*.6)continue;
        const e=Math.min(.45,P[Math.floor(P.length*.35)]);if(e<.12)continue;const y0=F[f]+BANDS[bi][0],y1=F[f]+BANDS[bi][1],R=v=>Math.round(v*100)/100;
        out.push(alongX?[R(x0),R(y0),R(s>0?z1:z0-e),R(x1),R(y1),R(s>0?z1+e:z0)]:[R(s>0?x1:x0-e),R(y0),R(z0),R(s>0?x1+e:x0),R(y1),R(z1)])}}}
  return out});
 console.log('const VWALLX='+JSON.stringify(r)+';');console.error(r.length,'caixas extras');await b.close()})();

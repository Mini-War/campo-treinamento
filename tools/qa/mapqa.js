// Testador automático de mapas (QA) do Mini War.
// Uso:  node tools/qa/mapqa.js <mapa> [modo] [saida]
// Ex.:  node tools/qa/mapqa.js vespera dm qa_out
// Gera <saida>/relatorio_<mapa>.json e <saida>/relatorio_<mapa>.md com as falhas encontradas.
const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.resolve(__dirname,'..','..');
const MAP=process.argv[2]||'vespera',MODE=process.argv[3]||'dm',OUT=path.resolve(process.argv[4]||'qa_out');
fs.mkdirSync(OUT,{recursive:true});
const TYPES={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.glb':'model/gltf-binary','.gltf':'model/gltf+json','.bin':'application/octet-stream','.json':'application/json','.svg':'image/svg+xml','.webmanifest':'application/json'};
const srv=http.createServer((q,r)=>{let f=decodeURIComponent(q.url.split('?')[0]);if(f==='/')f='/index.html';const p=path.join(ROOT,f);if(!p.startsWith(ROOT)||!fs.existsSync(p)||fs.statSync(p).isDirectory()){r.writeHead(404);r.end();return}r.writeHead(200,{'Content-Type':TYPES[path.extname(p)]||'application/octet-stream'});fs.createReadStream(p).pipe(r)});
srv.listen(0,async()=>{const port=srv.address().port;const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
 try{
  const p=await (await b.newContext({viewport:{width:640,height:320}})).newPage();p.on('pageerror',e=>errs.push(e.message));
  await p.route('**/fonts.googleapis.com/**',r=>r.abort());await p.goto('http://localhost:'+port+'/');await p.waitForTimeout(1200);
  await p.evaluate(()=>{window.__game.S.home='outros'});await p.click('#mPlay');await p.click('#mBots');await p.evaluate(v=>{const S=window.__game.S;S.home=(v==='bomba'||v==='mmb')?'bomba':'outros';document.querySelector('#oMode [data-v="'+v+'"]').click()},MODE);await p.waitForTimeout(300);await p.click('#oMap [data-v="'+MAP+'"]');
  await p.click('#setupGo');await p.waitForTimeout(12000);   // espera os modelos carregarem (colisão em fatias)
  const R=await p.evaluate(()=>{
    const g=window.__game,T=THREE,m=g.me,N=g.nav,D=window.VESPERA_DATA,F=D&&g.G.map==='vespera'?D.F:null;
    for(const o of g.fighters)if(o!==m){o.alive=false;if(o.model)o.model.g.visible=false}
    const floorOf=y=>F?(y<4?1:y<9?2:3):1;
    const labels=g.G.map==='vespera'&&D?D.labels:[];
    const where=(x,y,z)=>{let best=null,bd=1e9;for(const [f,n,lx,lz] of labels){if(f+1!==floorOf(y))continue;const d=Math.hypot(lx-x,lz-z);if(d<bd){bd=d;best=n}}return (F?floorOf(y)+'º andar ':'')+(best?'perto de '+best+' ':'')+'('+x.toFixed(1)+', '+z.toFixed(1)+')'};
    const issues=[];const add=(tipo,grav,x,y,z,txt)=>issues.push({tipo,grav,onde:where(x,y,z),x:+x.toFixed(2),y:+y.toFixed(2),z:+z.toFixed(2),txt});
    const nodes=N.nodes,main=N.mainNodes;
    // 1) áreas que não dá para chegar (nós fora do pedaço principal)
    {const seen=new Set();for(const n of nodes){if(n.c===N.main||seen.has(n.c))continue;seen.add(n.c);const L=nodes.filter(q=>q.c===n.c);if(L.length<12)continue;
      if(F&&!F.some(fy=>Math.abs(L[0].y-fy)<.3))continue;if(D&&F){const [C,X0,Z0,NX]=D.grid,f=floorOf(L[0].y)-1,ax=L.reduce((a,q)=>a+q.x,0)/L.length,az=L.reduce((a,q)=>a+q.z,0)/L.length,i=Math.floor((ax-X0)/C),j=Math.floor((az-Z0)/C);if(D.walk[f].charCodeAt(j*NX+i)!==49)continue}
      const cx=L.reduce((a,q)=>a+q.x,0)/L.length,cz=L.reduce((a,q)=>a+q.z,0)/L.length;add('area_isolada',L.length>40?'alta':'media',cx,L[0].y,cz,'Área de '+L.length+' m² onde se pisa mas não dá para chegar andando')}}
    // 2) pular e escalar: atravessa teto? entra em parede?
    const box=g.boxes();let jumpBad=0;
    const step=Math.max(1,Math.floor(main.length/900));
    for(let i=0;i<main.length;i+=step){const n=main[i];
      if(n.gr||(window.VESPERA_DATA&&g.G.map==='vespera'&&(VESPERA_DATA.grates||[]).some(([q,gx,gz])=>Math.hypot(n.x-gx,n.z-gz)<1.9)))continue; // grelha do duto: subir pela abertura é de propósito
      if(box.some(bb=>bb.mt==='glass'&&n.x>bb.minX-.35&&n.x<bb.maxX+.35&&n.z>bb.minZ-.35&&n.z<bb.maxZ+.35&&n.y>=bb.minY-.1&&n.y<bb.maxY))continue; // dentro da barreira de preparação: o jogo não deixa ninguém ficar aí
      for(const yaw of [0,Math.PI/2,Math.PI,-Math.PI/2]){m.pos.set(n.x,n.y+.01,n.z);m.vy=0;m.ground=true;m.mantle=null;m.stance=0;m.yaw=yaw;
        if(g.tryMantle(m)){const y1=m.mantle.y1;if(y1-n.y>1.9&&y1-n.y<6&&g.groundAt(m.mantle.x1,m.mantle.z1,n.y+.6,.1)<y1-1){const hit=box.some(bb=>bb.minY>n.y+1.75&&bb.minY<y1&&m.pos.x>bb.minX&&m.pos.x<bb.maxX&&m.pos.z>bb.minZ&&m.pos.z<bb.maxZ);if(hit){add('teto_atravessavel','alta',n.x,n.y,n.z,'Escalando daqui o boneco atravessa o teto e vai para '+y1.toFixed(1)+' m');jumpBad++}}m.mantle=null}}
      m.pos.set(n.x,n.y+.01,n.z);m.vy=0;m.ground=true;let mx=n.y;for(let k=0;k<90;k++){g.moveFighter(m,0,0,k===0,false,1/60);mx=Math.max(mx,m.pos.y)}
      if(mx>n.y+3)add('pulo_estranho','alta',n.x,n.y,n.z,'Pulando parado aqui o boneco sobe '+(mx-n.y).toFixed(1)+' m (deveria ~1,3-1,9 m)');
      if(Math.abs(m.pos.y-n.y)>.6)add('pulo_estranho','media',n.x,n.y,n.z,'Depois de pular parado o boneco termina em outra altura ('+m.pos.y.toFixed(1)+' em vez de '+n.y.toFixed(1)+')')}
    // 3) buracos para fora do mapa (anda 1,5 m e cai no vazio)
    for(let i=0;i<main.length;i+=step){const n=main[i];for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=n.x+dx*1.5,z=n.z+dz*1.5;if([.4,.8,1.2,1.5].some(t=>g.blockedAt(n.x+dx*t,n.z+dz*t,n.y,.3)))continue;const gy=g.groundAt(x,z,n.y+.3,.1);if(gy<n.y-6){add('buraco','alta',x,n.y,z,'Chão some: andando para cá o boneco cai '+(gy<-50?'no vazio':(n.y-gy).toFixed(1)+' m'));break}}}
    // 4) visual x colisão: raios saindo dos olhos
    const meshes=[];g.world.traverse(o=>{if(o.isMesh&&o.visible&&!o.isInstancedMesh&&o.material&&!o.material.transparent)meshes.push(o)});
    const rc=new T.Raycaster();let rays=0,ghost=0,invis=0;
    for(let i=0;i<main.length;i+=step*3){const n=main[i];if(n.low)continue;const o=new T.Vector3(n.x,n.y+1.5,n.z);
      for(let a=0;a<8;a++){const d=new T.Vector3(Math.cos(a/8*6.283),(Math.random()-.5)*.3,Math.sin(a/8*6.283)).normalize();const tc=g.rayWorld(o,d,12);rc.set(o,d);rc.far=12.5;const h=rc.intersectObjects(meshes,false)[0];const tv=h?h.distance:99;rays++;
        const hp=h&&h.point,inNb=hp&&box.some(bb=>bb.nb&&hp.x>bb.minX-.15&&hp.x<bb.maxX+.15&&hp.y>bb.minY-.15&&hp.y<bb.maxY+.15&&hp.z>bb.minZ-.15&&hp.z<bb.maxZ+.15);
        if(tv<tc-.8&&tv<10&&!inNb){ghost++;if(ghost<=60)add('parede_sem_colisao','alta',o.x+d.x*tv,n.y,o.z+d.z*tv,'Tem desenho aqui mas a bala/boneco atravessa (desenho a '+tv.toFixed(1)+' m, colisão a '+(tc>11.9?'nenhuma':tc.toFixed(1)+' m')+')')}
        else if(tc<tv-.8&&tc<10){invis++;if(invis<=60)add('colisao_invisivel','media',o.x+d.x*tc,n.y,o.z+d.z*tc,'Bala bate no invisível (colisão a '+tc.toFixed(1)+' m, desenho a '+(tv>12?'nenhum':tv.toFixed(1)+' m')+')')}}}
    // 5) escadas (Véspera): sobe sozinho sem pular?
    if(D&&g.G.map==='vespera')for(const f of D.flights){m.pos.set(f.x-f.dx*1.2,F[f.f]+.01,f.z-f.dz*1.2);m.vy=0;m.ground=true;m.mantle=null;for(let k=0;k<240;k++)g.moveFighter(m,f.dx*4.6,f.dz*4.6,false,false,1/60);
      const ok=m.pos.y>=F[f.f+1]-.05;if(!ok)add(f.k==='st'?'escada_travada':'elevador_caixas','media',f.x,F[f.f],f.z,(f.k==='st'?'Escada '+f.n:'Elevador '+f.n+' (pilha de caixas)')+' do '+(f.f+1)+'º para o '+(f.f+2)+'º andar não sobe andando'+(f.k==='cr'?' (precisa pular de caixa em caixa)':'')+'. Parou em '+m.pos.y.toFixed(1)+' m')}
    // 6) nascimentos
    for(const s of g.SPAWNS()){if(g.groundAt(s.x,s.z,s.y+.5,.2)<s.y-1)add('nascimento','alta',s.x,s.y,s.z,'Ponto de nascimento sem chão');if(g.blockedAt(s.x,s.z,s.y,.4))add('nascimento','alta',s.x,s.y,s.z,'Ponto de nascimento dentro de parede/caixa')}
    // 7) planta x jogo (Véspera): célula da planta onde não se pisa
    if(D&&g.G.map==='vespera'){const [C,X0,Z0,NX,NZ]=D.grid;let miss=0;for(let f=0;f<3;f++){const w=D.walk[f];for(let j=0;j<NZ;j+=4)for(let i=0;i<NX;i+=4){if(w.charCodeAt(j*NX+i)!==49)continue;const x=X0+(i+.5)*C,z=Z0+(j+.5)*C,y=F[f];if(g.blockedAt(x,z,y,.2))continue;const n=g.nearestNode({x,y,z});if(!n||Math.abs(n.y-y)>.6||Math.hypot(n.x-x,n.z-z)>2.5){miss++;if(miss<=40)add('difere_da_planta','media',x,y,z,'Na planta é piso, mas no jogo o boneco não consegue ficar aqui')}}}}
    return {mapa:g.G.map,nos:nodes.length,principais:main.length,caixas:box.length,raios:rays,parede_sem_colisao:ghost,colisao_invisivel:invis,issues};
  });
  R.erros_js=errs;
  // agrupa falhas muito próximas do mesmo tipo
  const grp=[];for(const it of R.issues){const q=grp.find(o=>o.tipo===it.tipo&&Math.hypot(o.x-it.x,o.z-it.z)<3&&Math.abs(o.y-it.y)<2);if(q)q.vezes=(q.vezes||1)+1;else grp.push(it)}
  R.issues=grp;
  fs.writeFileSync(path.join(OUT,'relatorio_'+MAP+'.json'),JSON.stringify(R,null,1));
  const NOME={area_isolada:'Área onde não dá para chegar',teto_atravessavel:'Dá para atravessar o teto',pulo_estranho:'Pulo estranho',buraco:'Buraco no chão / fim do mapa',parede_sem_colisao:'Parede/objeto sem colisão',colisao_invisivel:'Colisão invisível',escada_travada:'Escada que não sobe',elevador_caixas:'Elevador de caixas',nascimento:'Ponto de nascimento com problema',difere_da_planta:'Não condiz com a planta'};
  let md='# Relatório do testador · mapa '+MAP+' (modo '+MODE+')\n\n';
  md+='Pontos de navegação: '+R.nos+' (alcançáveis: '+R.principais+') · caixas de colisão: '+R.caixas+' · raios de teste: '+R.raios+'\n\n';
  md+='Erros de JavaScript: '+(errs.length?errs.join(' | '):'nenhum')+'\n\n';
  const by={};for(const it of R.issues)(by[it.tipo]=by[it.tipo]||[]).push(it);
  if(!R.issues.length)md+='Nenhuma falha encontrada.\n';
  for(const k of Object.keys(by).sort((a,b)=>by[b].filter(i=>i.grav==='alta').length-by[a].filter(i=>i.grav==='alta').length)){
    md+='## '+(NOME[k]||k)+' ('+by[k].length+')\n\n';for(const it of by[k].slice(0,25))md+='- ['+it.grav+'] '+it.onde+': '+it.txt+(it.vezes>1?' (×'+it.vezes+')':'')+'\n';if(by[k].length>25)md+='- … e mais '+(by[k].length-25)+'\n';md+='\n'}
  fs.writeFileSync(path.join(OUT,'relatorio_'+MAP+'.md'),md);
  console.log(md);
 }catch(e){console.error('FALHOU',e.message)}
 await b.close();srv.close()});

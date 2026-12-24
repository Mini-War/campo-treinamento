// Passeio do designer: vai em cada sala do mapa, tira 4 fotos (frente, direita, trás, esquerda) e mede a sala.
// Uso:  node tools/qa/tour.js <mapa> [saida]
// Ex.:  node tools/qa/tour.js vespera tour_out
// Gera <saida>/<mapa>/sala_XX_<nome>.png (4 fotos juntas) e <saida>/<mapa>/salas.json / salas.md com medidas.
const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.resolve(__dirname,'..','..');
const MAP=process.argv[2]||'vespera',OUT=path.resolve(process.argv[3]||'tour_out',MAP);
fs.mkdirSync(OUT,{recursive:true});
const TYPES={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.glb':'model/gltf-binary','.gltf':'model/gltf+json','.bin':'application/octet-stream','.json':'application/json','.svg':'image/svg+xml','.webmanifest':'application/json'};
const srv=http.createServer((q,r)=>{let f=decodeURIComponent(q.url.split('?')[0]);if(f==='/')f='/index.html';const p=path.join(ROOT,f);if(!p.startsWith(ROOT)||!fs.existsSync(p)||fs.statSync(p).isDirectory()){r.writeHead(404);r.end();return}r.writeHead(200,{'Content-Type':TYPES[path.extname(p)]||'application/octet-stream'});fs.createReadStream(p).pipe(r)});
srv.listen(0,async()=>{const port=srv.address().port;const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 try{
  const p=await (await b.newContext({viewport:{width:640,height:360}})).newPage();
  await p.route('**/fonts.googleapis.com/**',r=>r.abort());await p.goto('http://localhost:'+port+'/');await p.waitForTimeout(1200);
  await p.evaluate(()=>{window.__game.S.home='outros'});await p.click('#mPlay');await p.click('#mBots');await p.evaluate(v=>{const S=window.__game.S;S.home=(v==='bomba'||v==='mmb')?'bomba':'outros';document.querySelector('#oMode [data-v="'+v+'"]').click()},'dm');await p.waitForTimeout(300);await p.click('#oMap [data-v="'+MAP+'"]');
  await p.click('#setupGo');await p.waitForTimeout(12000);await p.click('#loadGo').catch(()=>{});await p.waitForTimeout(800);
  // esconde o HUD para as fotos ficarem limpas
  await p.addStyleTag({content:'#hud,.ctl,#mm,#feed,#cross,.ov{display:none!important}'});
  // bots desligados o tempo todo (não renascem) e o boneco protegido, para as fotos não virarem câmera de morte
  await p.evaluate(()=>{const g=window.__game;setInterval(()=>{for(const o of g.fighters)if(o!==g.me){o.alive=false;o.deadT=0;o.respT=999;if(o.model)o.model.g.visible=false;o.pos.set(0,-500,0)}g.me.alive=true;g.me.hp=g.me.maxHp||100;g.me.protect=99},50)});
  const rooms=await p.evaluate(()=>{const g=window.__game,D=window.VESPERA_DATA;for(const o of g.fighters)if(o!==g.me){o.alive=false;if(o.model)o.model.g.visible=false}
    let L;if(g.G.map==='vespera'&&D)L=D.labels.map(([f,n,x,z])=>({n,f:f+1,x,z,y:D.F[f]}));
    else L=(g.MAPLABELS||[]).map(q=>({n:q.t,f:1,x:q.x,z:q.z,y:g.groundAt(q.x,q.z,30,.2)}));
    // medidas: área livre ligada ao ponto (até 14 m), largura, fundo, caixas, portas e luzes por perto
    const box=g.boxes();
    // o nome pode cair na parede ou na escada: usa o ponto livre mais perto, no mesmo andar
    for(const r of L){let b=null,bd=1e9;for(const n of g.nav.mainNodes){if(Math.abs(n.y-r.y)>.3||g.blockedAt(n.x,n.z,n.y,.6))continue;const d=(n.x-r.x)**2+(n.z-r.z)**2;if(d<bd){bd=d;b=n}}if(b){r.x=b.x;r.z=b.z;r.y=b.y}}
    for(const r of L){let c=0,x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;const st=.5,seen=new Set(),q=[[Math.round(r.x/st),Math.round(r.z/st)]];
      while(q.length&&c<4000){const [i,j]=q.pop();const k=i+','+j;if(seen.has(k))continue;seen.add(k);const x=i*st,z=j*st;if(Math.hypot(x-r.x,z-r.z)>14)continue;
        const gy=g.groundAt(x,z,r.y+.5,.05);if(Math.abs(gy-r.y)>.4||g.blockedAt(x,z,r.y,.05))continue;c++;x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z);q.push([i+1,j],[i-1,j],[i,j+1],[i,j-1])}
      r.area=+(c*st*st).toFixed(1);r.largura=+(x1-x0+st).toFixed(1);r.fundo=+(z1-z0+st).toFixed(1);
      r.caixas=box.filter(b=>b.mt==='crate'&&b.minY>=r.y-.2&&b.minY<r.y+.6&&b.minX<x1&&b.maxX>x0&&b.minZ<z1&&b.maxZ>z0).length;
      let props=0;g.world.traverse(o=>{if(o.isMesh&&o.parent&&o.parent!==g.world){const p_=new THREE.Vector3();o.getWorldPosition(p_);if(Math.abs(p_.y-r.y)<4.5&&p_.x>x0&&p_.x<x1&&p_.z>z0&&p_.z<z1)props++}});r.objetos=props;
      r.pe_direito=+(g.rayWorld(new THREE.Vector3(r.x,r.y+1.6,r.z),new THREE.Vector3(0,1,0),30)+1.6).toFixed(1)}
    return L});
  let i=0;
  for(const r of rooms){i++;const shots=[];
    for(const yaw of [0,-Math.PI/2,Math.PI,Math.PI/2]){await p.evaluate(([r,yaw])=>{const m=window.__game.me;m.pos.set(r.x,r.y+.02,r.z);m.vy=0;m.yaw=yaw;m.pitch=-.05},[r,yaw]);await p.waitForTimeout(700);shots.push(await p.screenshot())}
    // junta as 4 fotos numa imagem 2×2 (frente | direita / trás | esquerda)
    const html='<html><body style="margin:0;background:#000;display:grid;grid-template-columns:640px 640px">'+shots.map((s,k)=>'<div style="position:relative"><img src="data:image/png;base64,'+s.toString('base64')+'"><b style="position:absolute;left:8px;top:6px;color:#ff0;font:bold 18px sans-serif;text-shadow:0 0 4px #000">'+['frente (norte)','direita (leste)','trás (sul)','esquerda (oeste)'][k]+'</b></div>').join('')+'</body></html>';
    const p2=await b.newPage({viewport:{width:1280,height:720}});await p2.setContent(html);await p2.waitForTimeout(150);
    const nome=('sala_'+String(i).padStart(2,'0')+'_'+r.f+'andar_'+r.n).normalize('NFD').replace(/[^\w]+/g,'_');r.foto=nome+'.png';await p2.screenshot({path:path.join(OUT,r.foto)});await p2.close();
    process.stdout.write('.')}
  fs.writeFileSync(path.join(OUT,'salas.json'),JSON.stringify(rooms,null,1));
  let md='# Passeio do designer · mapa '+MAP+'\n\n| # | Sala | Andar | Área (m²) | Largura × fundo (m) | Pé-direito (m) | Caixas | Objetos 3D | Foto |\n|---|---|---|---|---|---|---|---|---|\n';
  rooms.forEach((r,k)=>md+='| '+(k+1)+' | '+r.n+' | '+r.f+'º | '+r.area+' | '+r.largura+' × '+r.fundo+' | '+r.pe_direito+' | '+r.caixas+' | '+r.objetos+' | '+r.foto+' |\n');
  fs.writeFileSync(path.join(OUT,'salas.md'),md);console.log('\n'+md);
 }catch(e){console.error('FALHOU',e.message)}
 await b.close();srv.close()});

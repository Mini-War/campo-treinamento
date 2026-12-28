// Lista de salas públicas (Cloudflare Pages Function + banco D1 ligado como "DB").
// GET: salas vivas · POST: o anfitrião cria/renova a sala · DELETE: apaga. Só quem tem a chave da sala altera o registro.
const TTL=30e3,MAX_ROOMS=200;
const MODES=['tdm','dm','bomba','mmb','zombi','ctf','dom','rei','infec','coop','x1','ffa6'];
let ready=false;
const json=(o,status)=>new Response(JSON.stringify(o),{status:status||200,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
const int=(v,a,b)=>{v=Math.floor(+v);return Number.isFinite(v)?Math.min(b,Math.max(a,v)):a};
const text=(v,n)=>String(v==null?'':v).replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,'').trim().slice(0,n);

export async function onRequest({request,env}){
  if(!env.DB)return json({error:'sem banco'},503);
  if(!ready){await env.DB.prepare('CREATE TABLE IF NOT EXISTS rooms (code TEXT PRIMARY KEY, key TEXT NOT NULL, name TEXT, mode TEXT, map TEXT, players INTEGER, max INTEGER, playing INTEGER, v INTEGER, seen INTEGER)').run();ready=true}
  const now=Date.now(),url=new URL(request.url);
  if(request.method==='GET'){
    const r=await env.DB.prepare('SELECT code,name,mode,map,players,max,playing FROM rooms WHERE seen>? AND v=? ORDER BY players DESC, seen DESC LIMIT 50').bind(now-TTL,int(url.searchParams.get('v'),0,1e6)).all();
    return json({rooms:r.results});
  }
  if(request.method!=='POST'&&request.method!=='DELETE')return json({error:'método'},405);
  let d;try{const raw=await request.text();if(raw.length>1000)throw 0;d=JSON.parse(raw)}catch(e){return json({error:'pedido inválido'},400)}
  if(!d||!/^[A-Z]{4}$/.test(d.code)||!/^[a-z0-9]{24}$/.test(d.key))return json({error:'pedido inválido'},400);
  if(request.method==='DELETE'){await env.DB.prepare('DELETE FROM rooms WHERE code=? AND key=?').bind(d.code,d.key).run();return json({ok:true})}
  await env.DB.prepare('DELETE FROM rooms WHERE seen<=?').bind(now-TTL).run();
  const old=await env.DB.prepare('SELECT key FROM rooms WHERE code=?').bind(d.code).first();
  if(old&&old.key!==d.key)return json({error:'código em uso'},409);
  if(!old&&(await env.DB.prepare('SELECT COUNT(*) AS n FROM rooms').first()).n>=MAX_ROOMS)return json({error:'lista cheia'},429);
  if(!MODES.includes(d.mode))return json({error:'pedido inválido'},400);
  const max=int(d.max,2,12);
  await env.DB.prepare('INSERT INTO rooms (code,key,name,mode,map,players,max,playing,v,seen) VALUES (?,?,?,?,?,?,?,?,?,?) ON CONFLICT(code) DO UPDATE SET name=excluded.name,mode=excluded.mode,map=excluded.map,players=excluded.players,max=excluded.max,playing=excluded.playing,v=excluded.v,seen=excluded.seen WHERE rooms.key=excluded.key')
    .bind(d.code,d.key,text(d.name,24)||'Sala',d.mode,text(d.map,12),int(d.players,1,max),max,d.playing?1:0,int(d.v,0,1e6),now).run();
  return json({ok:true});
}

// inclusive time per function from a .cpuprofile, optionally only under a function name
const P=JSON.parse(require('fs').readFileSync(process.argv[2]));const under=process.argv[3];
const byId={};for(const n of P.nodes)byId[n.id]=n;const par={};for(const n of P.nodes)for(const c of n.children||[])par[c]=n.id;
const dt={};P.samples.forEach((id,k)=>dt[id]=(dt[id]||0)+(P.timeDeltas[k]||0));
const key=n=>n.callFrame.functionName+':'+n.callFrame.lineNumber;const inc={},self={};
for(const id in dt){let n=byId[id];const chain=[];let x=n;while(x){chain.push(x);x=byId[par[x.id]]}
 if(under&&!chain.some(c=>c.callFrame.functionName===under))continue;const seen=new Set();for(const c of chain){const k=key(c);if(seen.has(k))continue;seen.add(k);inc[k]=(inc[k]||0)+dt[id]}self[key(n)]=(self[key(n)]||0)+dt[id]}
const tot=P.endTime-P.startTime;const f=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,+(process.argv[4]||25)).map(([k,v])=>(v/1000).toFixed(0)+'ms '+(v/tot*100).toFixed(1)+'% '+k).join('\n');
console.log('INCLUSIVE\n'+f(inc)+'\nSELF\n'+f(self));

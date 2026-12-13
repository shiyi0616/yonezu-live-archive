const fs=require('fs'),vm=require('vm');
const ctx={window:{}};vm.createContext(ctx);
for (const f of ['data.js','data-add.js']) vm.runInContext(fs.readFileSync(f,'utf8'),ctx);
const W=ctx.window;
console.log('keys:',Object.keys(W).join(','));
for (const k of Object.keys(W)) {
  const v=W[k];
  if (Array.isArray(v)) console.log(k,'array',v.length);
  else if (v&&typeof v==='object') console.log(k,'object keys',Object.keys(v).length, Object.keys(v).slice(0,6).join('|'));
}
if (W.YZ&&W.YZ.meta) console.log('meta.stats',JSON.stringify(W.YZ.meta.stats));
if (W.YZ&&W.YZ.tours) {
  console.log('tours:',W.YZ.tours.length,'shows sum:',W.YZ.tours.reduce((a,t)=>a+((t.shows||[]).length),0));
  console.log('sample tour:',JSON.stringify(W.YZ.tours[0]).slice(0,300));
}
if (W.YZ&&W.YZ.ghost) console.log('ghost:',W.YZ.ghost.length);
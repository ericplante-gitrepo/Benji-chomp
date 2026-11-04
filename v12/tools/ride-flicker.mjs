// Samples Benji's pose every frame while slide levels run; any non-ride frame mid-slide is a flicker.
import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);
const pw = require('/tmp/physI-qa/node_modules/playwright');
const b = await pw.chromium.launch({channel:'chrome'}); const p = await b.newPage({viewport:{width:1024,height:768}});
const err=[]; p.on('pageerror',e=>err.push(e.message)); p.on('console',m=>{if(m.type()==='error')err.push(m.text())});
await p.goto('http://127.0.0.1:8811/index.html'); await p.waitForFunction(()=>window.__benji&&window.__benji.ready);
const ids=['K1','K4','K5','K8','K9','S4','S6','S8','D4','D11'];
const lv = await p.evaluate(()=>{const o=[];__benji.LEVEL_PACK.forEach((w,wi)=>w.levels.forEach((l,i)=>o.push({wi,i,id:l.id})));return o});
let bad=0, rideFrames=0;
for (const l of lv.filter(x=>ids.includes(x.id))) {
  await p.evaluate(({wi,i})=>__benji.jump(wi,i),l); await p.waitForTimeout(150);
  const sol = await p.evaluate(()=>__benji.level.solution);
  for (const d of sol){const s=await p.evaluate(d=>{const a=__benji.ui().arrows.find(x=>x.dir===d);return __benji.toScreen(a.x,a.y)},d);await p.mouse.click(s.x,s.y);}
  const s=await p.evaluate(()=>{const u=__benji.ui().play;return __benji.toScreen(u.x,u.y)});
  await p.evaluate(()=>{window.__log=[];const f=()=>{const q=__benji.pose();window.__log.push(q.state+(q.riding?'*':''));if(__benji.mode!=='win')requestAnimationFrame(f)};requestAnimationFrame(f)});
  await p.mouse.click(s.x,s.y); await p.waitForFunction(()=>__benji.mode==='win',null,{timeout:30000});
  const log = await p.evaluate(()=>window.__log);
  // flicker = a non-ride frame sandwiched between ride frames
  let f=0; for (let i=1;i<log.length-1;i++){ if(!log[i].endsWith('*') && log[i-1].endsWith('*') && log.slice(i+1,i+4).some(x=>x.endsWith('*'))) f++; }
  const r = log.filter(x=>x.endsWith('*')).length; rideFrames+=r; bad+=f;
  console.log(l.id, 'rideFrames', r, 'flicker', f);
}
console.log('TOTAL flicker', bad, 'rideFrames', rideFrames, 'errors', err.length, err.slice(0,3)); await b.close();

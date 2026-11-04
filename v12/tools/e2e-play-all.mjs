import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const pw = require('/tmp/physI-qa/node_modules/playwright');
const SHOT = new Set(['S6','K1','K3','K4','K5','K7','K8','K9','K11','S4','S5','S6','S8','D3','D4','D7','D10','D11']);
const out = {};
for (const [eng, W, H, tag] of [['chromium',844,390,'phone'],['chromium',1024,768,'tablet'],['webkit',1180,820,'ipad-wk']]) {
  const b = await pw[eng].launch(eng==='chromium'?{channel:'chrome'}:{}); const c = await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:2}); const p = await c.newPage();
  const err=[]; p.on('pageerror',e=>err.push(e.message)); p.on('console',m=>{if(m.type()==='error')err.push(m.text())});
  await p.goto('http://127.0.0.1:8811/index.html'); await p.waitForFunction(()=>window.__benji&&window.__benji.ready,null,{timeout:30000});
  const lv = await p.evaluate(()=>{const o=[];__benji.LEVEL_PACK.forEach((w,wi)=>w.levels.forEach((l,i)=>o.push({wi,i,id:l.id})));return o});
  const res=[];
  for (const l of lv) {
    await p.evaluate(({wi,i})=>__benji.jump(wi,i),l); await p.waitForTimeout(200);
    const shoot = SHOT.has(l.id) && tag!=='ipad-wk';
    if (shoot) await p.screenshot({path:`/workspace/dispatch/benji-v12/shots/batch2/${tag}-${l.id}-start.png`});
    const sol = await p.evaluate(()=>__benji.level.solution);
    await p.evaluate(t=>__benji.turbo(t), shoot?1:8);
    for (const d of sol){const s=await p.evaluate(d=>{const a=__benji.ui().arrows.find(x=>x.dir===d);return __benji.toScreen(a.x,a.y)},d);await p.mouse.click(s.x,s.y);}
    const s=await p.evaluate(()=>{const u=__benji.ui().play;return __benji.toScreen(u.x,u.y)});await p.mouse.click(s.x,s.y);
    if (shoot) { await p.waitForTimeout(sol.length>2?900:650); await p.screenshot({path:`/workspace/dispatch/benji-v12/shots/batch2/${tag}-${l.id}-slide.png`}); }
    let ok=true; try{await p.waitForFunction(()=>__benji.mode==='win',null,{timeout:30000})}catch(e){ok=false}
    res.push({id:l.id,ok});
  }
  out[tag]={wins:res.filter(x=>x.ok).length,n:res.length,fails:res.filter(x=>!x.ok).map(x=>x.id),err};
  console.log(tag, JSON.stringify(out[tag])); await b.close();
}

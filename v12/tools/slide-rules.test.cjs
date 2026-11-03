// v12 rules tests: node v12/tools/slide-rules.test.cjs
const fs = require('fs'), path = require('path'), assert = require('assert');
const src = path.join(__dirname, '../src');
const g = fs.readFileSync(path.join(src, 'game.js'), 'utf8');
const lv = fs.readFileSync(path.join(src, 'levels.js'), 'utf8');
const code = lv + '\n' + g.slice(g.indexOf('const DIR_DELTA'), g.indexOf('function resolvedTrayMode')).replace(/const WORLD_LOOK[\s\S]*?\];/, '') +
  '\nmodule.exports={LEVEL_PACK,prepLevel,resolve,runSim,solve};';
const m = { exports: {} }; new Function('module', code)(m); const R = m.exports;
let pass = 0, fail = 0;
function t(name, fn) { try { fn(); pass++; } catch (e) { fail++; console.log('FAIL', name, e.message); } }
const mk = (grid, extra) => R.prepLevel(Object.assign({ id: 'T' + Math.random(), name: 't', slots: 8, solution: '', grid }, extra || {}), 0, 0);
const end = (L, cmds) => { const s = R.runSim(L, cmds); return s.result === 'win' ? 'win' : s.result + ':' + (s.end || '') + ':' + (s.why || ''); };
const pos = (L, dir) => { const r = R.resolve(L, { r: L.start[0], c: L.start[1], sw: new Set(), fr: new Set() }, dir, 1); return r.ok ? [r.st.r, r.st.c] : r.why; };
t('one current slides to the end of the sand', () => assert.deepStrictEqual(pos(mk(['S>###.G'.replace('G', '#')+'G'].map(x=>x)), 'R'), [0, 4]));
t('slide stops on the goal', () => assert.strictEqual(end(mk(['S>##G#']), 'R'), 'win'));
t('slide stops before water, never falls', () => assert.deepStrictEqual(pos(mk(['S>#.G']), 'R'), [0, 2]));
t('slide stops before an urchin', () => assert.deepStrictEqual(pos(mk(['S>#UG']), 'R'), [0, 2]));
t('slide stops at the board edge', () => assert.deepStrictEqual(pos(mk(['S>##', '...G']), 'R'), [0, 3]));
t('slide stops before a closed gate', () => assert.deepStrictEqual(pos(mk(['S>#YG']), 'R'), [0, 2]));
t('slide presses a pad and passes its open bed', () => assert.strictEqual(end(mk(['S>5yG']), 'R'), 'win'));
t('slide picks up a friend', () => assert.strictEqual(end(mk(['S>F#G']), 'R'), 'win'));
t('a second current turns the slide', () => assert.strictEqual(end(mk(['S#v.', '..>G']), 'RR'), 'win'));
t('slide into a tube mouth rides the tube', () => assert.deepStrictEqual(pos(mk(['S>A', '..a', 'G..']), 'R'), [1, 2]));
t('slide never stops on a current (no loop hang)', () => { const r = pos(mk(['S><#G']), 'R'); assert.ok(r === 'loop' || Array.isArray(r)); });
t('slide stops before a stinging jelly on an even arrow', () => { const L = mk(['S#>J#G']); assert.deepStrictEqual(R.runSim(L, 'RR').end, [0, 2]); assert.strictEqual(end(L, 'RRRRR'), 'win'); });
t('plain step onto water still falls', () => assert.strictEqual(pos(mk(['S.G']), 'R'), 'water'));
t('every closed bed gives the same bed reaction', () => { for (const b of ['M', 'y', 'z']) assert.strictEqual(pos(mk(['S' + b + 'G']), 'R'), 'bed'); });
R.LEVEL_PACK.forEach((w, wi) => w.levels.forEach((raw, i) => t('level ' + raw.id + ' solvable in its slots', () => {
  const L = R.prepLevel(raw, wi, i);
  assert.strictEqual(R.runSim(L, L.solution).result, 'win', 'stored solution');
  assert.ok(L.solution.length <= L.slots, 'fits tray');
  assert.ok(R.solve(L), 'solver');
})));
console.log(`slide-rules: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);

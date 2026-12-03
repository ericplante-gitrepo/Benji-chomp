// Prints each level's winning-program count (what ORIGINAL_WINS should hold): node v12/tools/wincounts.cjs
const fs = require('fs'), path = require('path');
const src = path.join(__dirname, '../src');
const g = fs.readFileSync(path.join(src, 'game.js'), 'utf8');
const lv = fs.readFileSync(path.join(src, 'levels.js'), 'utf8');
const code = lv + '\n' + g.slice(g.indexOf('const DIR_DELTA'), g.indexOf('function resolvedTrayMode')).replace(/const WORLD_LOOK[\s\S]*?\];/, '') +
  '\n' + g.slice(g.indexOf('function winningProgramCount'), g.indexOf('\n}\n', g.indexOf('function winningProgramCount')) + 3) +
  '\n' + (g.match(/const ORIGINAL_WINS = [^;]*;/) || [''])[0] +
  '\nmodule.exports={LEVEL_PACK,prepLevel,winningProgramCount,ORIGINAL_WINS};';
const m = { exports: {} }; new Function('module', code)(m); const R = m.exports;
const out = {};
R.LEVEL_PACK.forEach((w, wi) => w.levels.forEach((raw, i) => { out[raw.id] = R.winningProgramCount(R.prepLevel(raw, wi, i)); }));
const diff = Object.keys(out).filter(k => out[k] !== R.ORIGINAL_WINS[k]);
console.log('const ORIGINAL_WINS = { ' + Object.keys(out).map(k => k + ': ' + out[k]).join(', ') + ' };');
console.log('differs:', diff.map(k => k + ' ' + R.ORIGINAL_WINS[k] + '->' + out[k]).join(', ') || 'none');

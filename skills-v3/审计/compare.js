// Runs the old and the new audit on the same site data and prints, page by page, both verdicts and what each
// internal-code rule matched. Nothing in <root> or in the real audit/ folder is written: both runs happen in a
// fresh temp directory. Raw stdout of both runs is printed in full at the end, unedited.
//
//   node compare.js <root> [new script, default audit.v2.2.js]
//   <root> is the folder that contains web/data/signal-v3.js, web/data/obs-v2.js and web/signal-v3.js
//
// Files needed side by side in this folder: orig/audit.v2.1.js, audit.v2.2.js (and audit.v2.3.js), internal-codes.js
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), cp = require('child_process'), crypto = require('crypto');
const root = path.resolve(process.argv[2] || '');
if (!process.argv[2] || !fs.existsSync(path.join(root, 'web/data/signal-v3.js'))) { console.error('usage: node compare.js <root>'); process.exit(2); }
const here = __dirname, oldS = path.join(here, 'orig/audit.v2.1.js'), newS = path.resolve(here, process.argv[3] || 'audit.v2.2.js');
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'audit-cmp-')); fs.mkdirSync(path.join(tmp, 'audit'));
const run = (script, out) => cp.spawnSync(process.execPath, [script, root, path.join(tmp, out)], { cwd: tmp, encoding: 'utf8', maxBuffer: 1 << 28 });
const ro = run(oldS, 'old.json'), rn = run(newS, 'new.json');
console.log('old script', sha(oldS), path.relative(here, oldS));
console.log('new script', sha(newS), path.relative(here, newS));
console.log('code rule ', sha(path.join(here, 'internal-codes.js')), 'internal-codes.js');
console.log('node', process.version, '| old exit', ro.status, '| new exit', rn.status, '\n');
if (ro.status !== 0 || rn.status !== 0) { console.log('--- old stderr ---\n' + ro.stderr + '\n--- new stderr ---\n' + rn.stderr); process.exit(1); }
const O = JSON.parse(fs.readFileSync(path.join(tmp, 'old.json'), 'utf8')), N = JSON.parse(fs.readFileSync(path.join(tmp, 'new.json'), 'utf8'));
const rs = o => 'abcdefghij'.split('').map(k => o.R[k] ? '.' : 'X').join('');
const byId = Object.fromEntries(N.map(o => [o.id, o]));
const fmt = a => a.length ? a.map(x => `${x.token}${x.marked ? '*' : ''}「${x.context}」`).join(' ; ') : '-';
let regress = [], changed = [], withHits = 0;
console.log('PAGE BY PAGE   (R string a..j: . ok, X fail;   * = has one of our marker words next to it)');
for (const o of O) {
  const n = byId[o.id];
  if (!n) { console.log(o.id, 'MISSING IN NEW RUN'); regress.push(o.id); continue; }
  const diff = o.kind !== n.kind || rs(o) !== rs(n);
  if (diff) changed.push(o.id);
  if (o.kind === 'pass' && n.kind !== 'pass') regress.push(o.id);
  const c = n.codes || { old: [], new: [], shorthand: [] };
  if (c.old.length || c.new.length || c.shorthand.length) withHits++;
  console.log(`${String(o.id).padEnd(30)} old ${rs(o)} ${o.kind.padEnd(24)} new ${rs(n)} ${n.kind.padEnd(24)} ${diff ? 'CHANGED' : 'same'}`);
  if (c.old.length || c.new.length || c.shorthand.length)
    console.log(`    old regex hit: ${fmt(c.old)}\n    new rule hit : ${fmt(c.new)}\n    let through as shorthand: ${fmt(c.shorthand)}`);
  if (diff) console.log(`    old miss: ${o.miss.join('; ')}\n    new miss: ${n.miss.join('; ')}`);
}
const tally = a => JSON.stringify(a.reduce((m, o) => (m[o.kind] = (m[o.kind] || 0) + 1, m), {}));
console.log(`\nSUMMARY  pages ${O.length} | old ${tally(O)} | new ${tally(N)}`);
console.log(`pages where anything matched an internal-code rule: ${withHits}`);
console.log(`verdict or R string changed: ${changed.length}  ${JSON.stringify(changed)}`);
console.log(`REGRESSIONS (pass before, not pass after; must be empty): ${regress.length}  ${JSON.stringify(regress)}`);
console.log('\n===== RAW STDOUT, OLD =====\n' + ro.stdout + '\n===== RAW STDOUT, NEW =====\n' + rn.stdout);
fs.rmSync(tmp, { recursive: true, force: true });
process.exit(regress.length ? 1 : 0);

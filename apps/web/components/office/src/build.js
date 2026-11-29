// node build.js  ->  ../../../public/office/index.html (assets/ live next to it)
const fs = require('fs'), path = require('path');
const d = __dirname;
const app = ['p0_core', 'p1_world', 'p2_agents', 'p25_live', 'p3_main'].map((f) => fs.readFileSync(path.join(d, f + '.js'), 'utf8')).join('\n');
const t = fs.readFileSync(path.join(d, 'template.html'), 'utf8').replace('/*APP*/', () => app);
const out = path.join(d, '..', '..', '..', 'public', 'office', 'index.html');
fs.writeFileSync(out, t);
console.log('built', t.length, out);

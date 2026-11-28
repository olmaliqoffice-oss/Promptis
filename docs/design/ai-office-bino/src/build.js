const fs = require('fs'), path = require('path');
const d = __dirname;
const app = ['p0_core', 'p1_world', 'p2_agents', 'p3_main'].map(f => fs.readFileSync(path.join(d, f + '.js'), 'utf8')).join('\n');
fs.writeFileSync(path.join(d, 'app_check.js'), app);
const t = fs.readFileSync(path.join(d, 'template.html'), 'utf8').replace('/*APP*/', () => app);
fs.writeFileSync(path.join(d, '..', 'site2', 'index.html'), t);
console.log('built', t.length);

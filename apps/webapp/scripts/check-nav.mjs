// Checks the navigation map against the real rendered screens in headless Chrome.
// Usage: node scripts/check-nav.mjs [screen_id ...]   (server must run on PORT, default 3100)
// Prints, per screen: screen-specific rules that matched 0 elements (broken), and
// targets that are not existing screens. Exit code 1 if anything is broken.
import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const run = promisify(execFile);
const appDir = join(dirname(fileURLToPath(import.meta.url)), '..');
const base = `http://localhost:${process.env.PORT ?? 3100}`;
const chrome = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome',
].find((p) => p && existsSync(p));
if (!chrome) throw new Error('Chrome not found; set CHROME=path');

const ids = JSON.parse(await readFile(join(appDir, 'screens', 'index.json'), 'utf8'));
const wanted = process.argv.slice(2).length ? process.argv.slice(2) : ids;
const map = await (await fetch(`${base}/nav-map.json`)).json();

let broken = 0;
for (const [screen, entry] of Object.entries(map)) {
  if (screen !== '*' && !ids.includes(screen)) {
    console.log(`✗ unknown screen key in nav map: ${screen}`);
    broken++;
  }
  for (const r of entry.rules ?? []) {
    if (r.to !== 'back' && !ids.includes(r.to)) {
      console.log(`✗ ${screen}: target does not exist: ${r.to}`);
      broken++;
    }
  }
  if (entry.auto && !ids.includes(entry.auto.to)) {
    console.log(`✗ ${screen}: auto target does not exist: ${entry.auto.to}`);
    broken++;
  }
}

for (const id of wanted) {
  const { stdout } = await run(
    chrome,
    ['--headless=new', '--disable-gpu', `--window-size=800,1000`, '--virtual-time-budget=8000', '--dump-dom', `${base}/check.html?id=${id}&w=${process.env.WIDTH ?? 390}`],
    { maxBuffer: 64 * 1024 * 1024 },
  );
  const m = stdout.match(/<pre id="__navcheck">([\s\S]*?)<\/pre>/);
  if (!m) {
    console.log(`? ${id}: nav layer did not report (page error or slow load)`);
    broken++;
    continue;
  }
  const data = JSON.parse(m[1].replaceAll('&quot;', '"').replaceAll('&amp;', '&').replaceAll('&lt;', '<').replaceAll('&gt;', '>'));
  const report = data.rules;
  const own = report.filter((r) => !r.global);
  const dead = own.filter((r) => r.matched === 0);
  const globalHits = report.filter((r) => r.global && r.matched > 0).length;
  const { width, scrollWidth } = data.layout;
  const overflow = scrollWidth > width ? `  ⚠ horizontal overflow ${scrollWidth}px > ${width}px` : '';
  console.log(`${dead.length ? '✗' : '✓'} ${id}: ${own.length - dead.length}/${own.length} screen rules matched, ${globalHits} global rules active${overflow}`);
  for (const d of dead) console.log(`    no match: ${JSON.stringify(d.rule)}`);
  broken += dead.length;
}
process.exitCode = broken ? 1 : 0;

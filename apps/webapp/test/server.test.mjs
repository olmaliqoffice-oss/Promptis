import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { START_SCREEN, navMap, renderScreen } from '../server.mjs';

const appDir = join(dirname(fileURLToPath(import.meta.url)), '..');
const ids = JSON.parse(await readFile(join(appDir, 'screens', 'index.json'), 'utf8'));

test('all 42 Stitch screens are present', () => {
  assert.equal(ids.length, 42);
  assert.ok(ids.includes(START_SCREEN));
});

test('stored screens are byte-identical to the Stitch export when it is present', async (t) => {
  const source = join(appDir, '..', '..', 'Web app');
  for (const id of ids) {
    let original;
    try {
      original = await readFile(join(source, id, 'code.html'));
    } catch {
      return t.skip('Stitch export folder not present');
    }
    assert.ok(original.equals(await readFile(join(appDir, 'screens', `${id}.html`))), `${id} differs from Stitch export`);
  }
});

test('rendered screen keeps the markup and only adds the nav script and local images', async () => {
  const raw = await readFile(join(appDir, 'screens', 'promtis_asosiy_bosh_sahifa_1.html'), 'utf8');
  const out = await renderScreen('promtis_asosiy_bosh_sahifa_1');
  assert.match(out, /<script src="\/nav\.js"><\/script><\/body>/);
  assert.doesNotMatch(out, /lh3\.googleusercontent\.com/);
  const strip = (s) => s.replace(/<script src="\/nav\.js"><\/script>/, '').replace(/(https:\/\/lh3\.googleusercontent\.com\/[^"'()\s<>]+|\/img\/[a-f0-9]+\.\w+)/g, 'IMG');
  assert.equal(strip(out), strip(raw));
});

test('nav map only references existing screens', async () => {
  const map = await navMap();
  assert.ok(map['*'], 'global rules present');
  for (const [screen, entry] of Object.entries(map)) {
    if (screen !== '*') assert.ok(ids.includes(screen), `unknown screen key ${screen}`);
    for (const r of entry.rules) {
      assert.ok(r.to === 'back' || ids.includes(r.to), `${screen}: bad target ${r.to}`);
      assert.ok(r.text || r.icon || r.selector, `${screen}: rule without matcher`);
    }
    if (entry.auto) assert.ok(ids.includes(entry.auto.to), `${screen}: bad auto target`);
  }
});

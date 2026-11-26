// Imports the Google Stitch export ("Web app/" at the repo root) into apps/webapp.
// Screens are copied byte-for-byte; nothing in them is edited. Remote images are
// downloaded once into assets/img so the app keeps working after Stitch links expire
// (the server swaps the URLs at serve time, the stored HTML stays untouched).
import { createHash } from 'node:crypto';
import { copyFile, mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const appDir = join(dirname(fileURLToPath(import.meta.url)), '..');
const source = process.argv[2] ?? join(appDir, '..', '..', 'Web app');
const screensDir = join(appDir, 'screens');
const imgDir = join(appDir, 'assets', 'img');
await mkdir(screensDir, { recursive: true });
await mkdir(imgDir, { recursive: true });

const ids = [];
for (const name of (await readdir(source)).sort()) {
  const html = join(source, name, 'code.html');
  try {
    await stat(html);
  } catch {
    continue; // image-only folders (generated assets) have no screen
  }
  await copyFile(html, join(screensDir, `${name}.html`));
  ids.push(name);
}
try {
  await copyFile(join(source, 'promtis_craft_commerce', 'DESIGN.md'), join(appDir, 'DESIGN.md'));
} catch {}

const urlRe = /https:\/\/lh3\.googleusercontent\.com\/[^"'()\s<>]+/g;
const urls = new Set();
for (const id of ids) {
  const text = await readFile(join(screensDir, `${id}.html`), 'utf8');
  for (const m of text.matchAll(urlRe)) urls.add(m[0].replaceAll('&amp;', '&'));
}

const manifestPath = join(appDir, 'assets', 'images.json');
let manifest = {};
try {
  manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
} catch {}

let fetched = 0;
let failed = 0;
for (const url of urls) {
  if (manifest[url]) continue;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(String(res.status));
    const type = res.headers.get('content-type') ?? '';
    // some Stitch links need a Google login and answer with an HTML sign-in page
    if (!type.startsWith('image/')) throw new Error(`not an image (${type || 'no type'}); map it by hand in images.json`);
    const ext = type.includes('png') ? 'png' : type.includes('webp') ? 'webp' : type.includes('svg') ? 'svg' : 'jpg';
    const file = `${createHash('sha1').update(url).digest('hex').slice(0, 16)}.${ext}`;
    await writeFile(join(imgDir, file), Buffer.from(await res.arrayBuffer()));
    manifest[url] = file;
    fetched++;
  } catch (e) {
    failed++;
    console.warn(`image failed: ${url.slice(0, 80)}… (${e.message})`);
  }
}
await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
await writeFile(join(appDir, 'screens', 'index.json'), JSON.stringify(ids, null, 2) + '\n');
console.log(`screens: ${ids.length}, images: ${urls.size} (new ${fetched}, failed ${failed})`);

// Promtis web app (Stitch design) — zero-dependency server.
// Screens in screens/*.html are the untouched Stitch exports. At serve time the server
// only (1) swaps remote Stitch image URLs for local copies and (2) appends <script src="/nav.js">.
import { createServer } from 'node:http';
import { readFile, readdir } from 'node:fs/promises';
import { networkInterfaces } from 'node:os';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT ?? 3100);
const HOST = process.env.HOST ?? '0.0.0.0';
export const START_SCREEN = 'promtis_splash_ekran';

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.md': 'text/markdown; charset=utf-8',
};

const ID_RE = /^[a-z0-9_]+$/;
const FILE_RE = /^[a-zA-Z0-9_.-]+$/;

export function lanUrls(port = PORT) {
  const out = [];
  for (const list of Object.values(networkInterfaces())) {
    for (const a of list ?? []) {
      if (a.family === 'IPv4' && !a.internal) out.push(`http://${a.address}:${port}`);
    }
  }
  return out;
}

async function images() {
  try {
    return JSON.parse(await readFile(join(root, 'assets', 'images.json'), 'utf8'));
  } catch {
    return {};
  }
}

export async function renderScreen(id) {
  let html = await readFile(join(root, 'screens', `${id}.html`), 'utf8');
  const map = await images();
  html = html.replace(/https:\/\/lh3\.googleusercontent\.com\/[^"'()\s<>]+/g, (url) => {
    const file = map[url.replaceAll('&amp;', '&')];
    return file ? `/img/${file}` : url;
  });
  const tag = '<script src="/nav.js"></script>';
  const i = html.lastIndexOf('</body>');
  return i === -1 ? html + tag : html.slice(0, i) + tag + html.slice(i);
}

export async function navMap() {
  const merged = {};
  const files = (await readdir(join(root, 'nav'))).filter((f) => f.endsWith('.json')).sort();
  for (const f of files) {
    const part = JSON.parse(await readFile(join(root, 'nav', f), 'utf8'));
    for (const [screen, rules] of Object.entries(part)) {
      if (screen.startsWith('$')) continue; // comments / metadata
      const prev = merged[screen] ?? { rules: [] };
      if (Array.isArray(rules)) prev.rules.push(...rules);
      else {
        prev.rules.push(...(rules.rules ?? []));
        if (rules.auto) prev.auto = rules.auto;
      }
      merged[screen] = prev;
    }
  }
  return merged;
}

function send(res, status, body, type = 'text/plain; charset=utf-8') {
  res.writeHead(status, { 'content-type': type, 'cache-control': 'no-store' });
  res.end(body);
}

export async function handle(req, res) {
  const url = new URL(req.url ?? '/', 'http://x');
  const p = decodeURIComponent(url.pathname);
  try {
    if (p === '/' || p === '/index.html') {
      const html = (await readFile(join(root, 'public', 'index.html'), 'utf8')).replace(
        '__LAN_URLS__',
        JSON.stringify(lanUrls()),
      );
      return send(res, 200, html, types['.html']);
    }
    if (p === '/app') {
      res.writeHead(302, { location: `/s/${START_SCREEN}` });
      return res.end();
    }
    if (p.startsWith('/s/')) {
      const id = p.slice(3).replace(/\/$/, '');
      if (!ID_RE.test(id)) return send(res, 404, 'not found');
      return send(res, 200, await renderScreen(id), types['.html']);
    }
    if (p === '/nav-map.json') return send(res, 200, JSON.stringify(await navMap()), types['.json']);
    if (p === '/screens.json') {
      return send(res, 200, await readFile(join(root, 'screens', 'index.json')), types['.json']);
    }
    if (p.startsWith('/img/')) {
      const f = p.slice(5);
      if (!FILE_RE.test(f)) return send(res, 404, 'not found');
      const body = await readFile(join(root, 'assets', 'img', f));
      res.writeHead(200, { 'content-type': types[extname(f)] ?? 'application/octet-stream', 'cache-control': 'max-age=86400' });
      return res.end(body);
    }
    const f = p.slice(1);
    if (FILE_RE.test(f)) {
      return send(res, 200, await readFile(join(root, 'public', f)), types[extname(f)] ?? 'application/octet-stream');
    }
    return send(res, 404, 'not found');
  } catch (e) {
    if (e?.code === 'ENOENT') return send(res, 404, 'not found');
    console.error(e);
    return send(res, 500, 'server error');
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  createServer(handle).listen(PORT, HOST, () => {
    console.log(`Promtis web app: http://localhost:${PORT}`);
    for (const u of lanUrls()) console.log(`  telefon (bir xil Wi-Fi): ${u}/app`);
  });
}

// One-click local "server" for testing: starts a Cloudflare HTTPS tunnel, writes its URL to
// .env (WEB_APP_URL), starts API + Web, and points the Telegram bot's menu button at the app.
// Usage: node scripts/start-local.mjs   (or double-click Promtis-ishga-tushirish.cmd)
// Never prints secrets. Stop everything with Ctrl+C.
import { spawn } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const envPath = join(root, '.env');
const cloudflared = [
  process.env.CLOUDFLARED,
  join(homedir(), '.promtis-tools', 'cloudflared.exe'),
  'cloudflared',
].find((p) => p && (p === 'cloudflared' || existsSync(p)));

const children = [];
const log = (m) => console.log(`[promtis] ${m}`);
function run(cmd, args, name, onLine) {
  const child = spawn(cmd, args, { cwd: root, shell: process.platform === 'win32', env: process.env });
  children.push(child);
  const handle = (buf) => {
    for (const line of buf.toString().split(/\r?\n/)) {
      if (!line.trim()) continue;
      if (onLine) onLine(line);
      if (process.env.VERBOSE) console.log(`[${name}] ${line}`);
    }
  };
  child.stdout.on('data', handle);
  child.stderr.on('data', handle);
  child.on('exit', (code) => log(`${name} to'xtadi (kod ${code})`));
  return child;
}
function shutdown() {
  for (const c of children) {
    try {
      if (process.platform === 'win32') spawn('taskkill', ['/pid', String(c.pid), '/T', '/F']);
      else c.kill('SIGTERM');
    } catch {}
  }
  process.exit(0);
}
process.on('SIGINT', shutdown);

if (!existsSync(envPath)) {
  log(".env topilmadi. .env.example dan nusxa oling va kalitlarni yozing.");
  process.exit(1);
}
const readEnv = () => readFileSync(envPath, 'utf8');
const envValue = (k) => (readEnv().match(new RegExp(`^${k}=(.*)$`, 'm')) ?? [])[1]?.trim();
function setEnv(k, v) {
  let s = readEnv();
  s = new RegExp(`^${k}=`, 'm').test(s) ? s.replace(new RegExp(`^${k}=.*$`, 'm'), `${k}=${v}`) : `${s.trimEnd()}\n${k}=${v}\n`;
  writeFileSync(envPath, s);
}

async function waitFor(url, label, tries = 90) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url);
      if (r.status < 500) return true;
    } catch {}
    await new Promise((r) => setTimeout(r, 2000));
  }
  log(`${label} javob bermadi: ${url}`);
  return false;
}

async function setBotMenu(appUrl) {
  const token = envValue('TELEGRAM_BOT_TOKEN');
  if (!token || token.startsWith('000000000:')) return log('Bot tokeni yo\'q — bot tugmasi o\'tkazib yuborildi.');
  const res = await fetch(`https://api.telegram.org/bot${token}/setChatMenuButton`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ menu_button: { type: 'web_app', text: "Promtis'ni ochish", web_app: { url: `${appUrl}/uz-Latn` } } }),
  }).then((r) => r.json()).catch(() => ({ ok: false }));
  log(res.ok ? 'Telegram bot tugmasi yangilandi ✅' : 'Bot tugmasini yangilab bo\'lmadi ❌');
}

// 1) tunnel first, so the API starts with the right WEB_APP_URL
let tunnelUrl = null;
if (!cloudflared) log('cloudflared topilmadi — faqat kompyuterda ishlaydi (http://localhost:3000).');
else {
  log('HTTPS tunnel ochilmoqda…');
  await new Promise((resolve) => {
    const t = setTimeout(resolve, 45000);
    run(cloudflared, ['tunnel', '--no-autoupdate', '--url', 'http://localhost:3000'], 'tunnel', (line) => {
      const m = line.match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/);
      if (m && !tunnelUrl) {
        tunnelUrl = m[0];
        clearTimeout(t);
        resolve();
      }
    });
  });
  if (tunnelUrl) {
    setEnv('WEB_APP_URL', tunnelUrl);
    log(`Tunnel: ${tunnelUrl}`);
  } else log('Tunnel manzili olinmadi — faqat kompyuterda ishlaydi.');
}

// 2) API and Web
log('API va Web ishga tushirilmoqda (1–2 daqiqa)…');
run('pnpm', ['--filter', '@promtis/api', 'dev'], 'api');
run('pnpm', ['--filter', '@promtis/web', 'dev'], 'web');
const apiOk = await waitFor('http://localhost:4000/home', 'API');
const webOk = await waitFor('http://localhost:3000/uz-Latn', 'Web');

// 3) bot
if (tunnelUrl && apiOk && webOk) {
  await waitFor(`${tunnelUrl}/uz-Latn`, 'Tunnel', 30);
  await setBotMenu(tunnelUrl);
}
log('──────────────────────────────────────────');
log(`Kompyuterda: http://localhost:3000`);
if (tunnelUrl) log(`Telefonda / Telegram: ${tunnelUrl}  (yoki @promtisbot → "Promtis'ni ochish")`);
log('To\'xtatish: shu oynada Ctrl+C yoki oynani yoping.');
log('──────────────────────────────────────────');

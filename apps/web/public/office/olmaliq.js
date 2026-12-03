/* Olmaliq media markazi — Promtis HQ orqasidagi 4 qavatli zamonaviy bino + bog' (yo'laklar, besedkalar,
   favvora, dam olish maydoni, animatsion chiroqlar). three.js r128.
   Promtis binosi va agentlariga TEGMAYDI: faqat window.__office (scene/camera/controls/setView) va asosiy
   kadr tsiklidagi bitta chaqiruv (window.__olmaliqTick) orqali ulanadi.
   Kanonik nusxa: docs/design/ai-office-bino/olmaliq.js → apps/web/public/office/olmaliq.js ga aynan ko'chiriladi. */
(function () {
'use strict';
var tries = 0;
function boot() {
  var O = window.__office;
  if (!O || !O.scene || !window.THREE) { if (++tries < 150) setTimeout(boot, 100); return; }
  try { build(O); } catch (e) { var el = document.getElementById('err'); if (el) el.textContent += 'OLMALIQ ' + (e.stack || e) + '\n'; }
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();

function build(O) {
var T = window.THREE, scene = O.scene, camera = O.camera, controls = O.controls;
var $ = function (id) { return document.getElementById(id); };
var canvasEl = $('cv');

/* ---------- o'lchamlar ---------- */
var C = new T.Vector3(0, 0, -47);          // bino markazi (Promtis orqasida)
var FH = 4.0, NF = 4, W = 26, D = 15, HW = W / 2, HD = D / 2, IH = FH - 0.5;
var ROT = [-0.06, -0.02, 0.02, 0.06, 0.08];  // har qavat biroz buriladi: "aylanuvchi minora"
var GY = -0.05, GND = -0.33;                // yo'lak sathi, o't sathi
var RED = '#E53935';
var FLOORS = [
  { n: 1, title: 'Qabulxona va kafe', accent: '#E53935' },
  { n: 2, title: 'Foto va video studiya', accent: '#FF7043' },
  { n: 3, title: 'Kontent va montaj', accent: '#EC407A' },
  { n: 4, title: 'SMM boshqaruv markazi', accent: '#29A9EB' }
];

/* ---------- yordamchilar ---------- */
function col(h) { return new T.Color(h).convertSRGBToLinear(); }
var MATS = [];
function std(c, r, m, o) { var p = { color: col(c), roughness: r == null ? 0.6 : r, metalness: m || 0 }; if (o) for (var k in o) p[k] = o[k]; var mt = new T.MeshStandardMaterial(p); MATS.push(mt); return mt; }
function basic(c, o) { var p = { color: col(c), toneMapped: false }; if (o) for (var k in o) p[k] = o[k]; return new T.MeshBasicMaterial(p); }
function mkC(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function ctex(c, rx, ry) { var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; if (rx) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry || rx); } return t; }
function rnd(seed) { var s = Math.abs(Math.floor(seed)) % 2147483646 + 1; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
function sstep(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
var G = { box: new T.BoxGeometry(1, 1, 1), cyl: new T.CylinderGeometry(1, 1, 1, 20), sph: new T.SphereGeometry(1, 20, 14), plane: new T.PlaneGeometry(1, 1), bulb: new T.SphereGeometry(1, 8, 6) };
var root = new T.Group(); root.name = 'Olmaliq'; scene.add(root);
var CUR = root;
function box(w, h, d, x, y, z, mat, par) { var m = new T.Mesh(G.box, mat); m.scale.set(w, h, d); m.position.set(x, y, z); (par || CUR).add(m); return m; }
function cyl(r, h, x, y, z, mat, par) { var m = new T.Mesh(G.cyl, mat); m.scale.set(r, h, r); m.position.set(x, y, z); (par || CUR).add(m); return m; }
function sph(r, x, y, z, mat, par) { var m = new T.Mesh(G.sph, mat); m.scale.setScalar(r); m.position.set(x, y, z); (par || CUR).add(m); return m; }
function plane(w, h, x, y, z, ry, mat, par) { var m = new T.Mesh(G.plane, mat); m.scale.set(w, h, 1); m.position.set(x, y, z); m.rotation.y = ry || 0; (par || CUR).add(m); return m; }
function flat(w, d, x, y, z, mat, par) { var m = plane(w, d, x, y, z, 0, mat, par); m.rotation.x = -Math.PI / 2; return m; }
function grp(x, y, z, ry, par) { var g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry || 0; (par || CUR).add(g); return g; }
function faceTo(dx, dz) { return Math.atan2(dx, dz); }

/* ---------- logotip (oi + qizil nuqta + to'lqinlar) ---------- */
function drawOi(g, cx, cy, s, ink, waves) {
  g.save();
  g.lineWidth = s * 0.15; g.strokeStyle = ink || '#111';
  g.beginPath(); g.arc(cx - s * 0.2, cy + s * 0.17, s * 0.18, 0, Math.PI * 2); g.stroke();
  g.fillStyle = ink || '#111'; g.fillRect(cx + s * 0.08, cy - s * 0.08, s * 0.15, s * 0.42);
  if (waves !== false) {
    g.lineWidth = s * 0.035;
    g.strokeStyle = 'rgba(229,57,53,.22)'; g.beginPath(); g.arc(cx + s * 0.155, cy - s * 0.26, s * 0.2, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = 'rgba(229,57,53,.38)'; g.beginPath(); g.arc(cx + s * 0.155, cy - s * 0.26, s * 0.135, 0, Math.PI * 2); g.stroke();
  }
  g.fillStyle = RED; g.beginPath(); g.arc(cx + s * 0.155, cy - s * 0.26, s * 0.075, 0, Math.PI * 2); g.fill();
  g.restore();
}
function wordmark(g, x, y, px, ink) {
  g.save(); g.font = '900 ' + px + 'px "Arial Black",system-ui,Arial,sans-serif'; g.textBaseline = 'alphabetic'; g.fillStyle = ink;
  g.fillText('olmal', x, y); var w1 = g.measureText('olmal').width;
  g.fillText('ı', x + w1, y); var wi = g.measureText('ı').width;
  g.fillText('q', x + w1 + wi, y); var wq = g.measureText('q').width;
  var dx = x + w1 + wi / 2, dy = y - px * 0.92;
  g.fillStyle = RED; g.beginPath(); g.arc(dx, dy, px * 0.13, 0, Math.PI * 2); g.fill();
  g.lineWidth = px * 0.045; g.strokeStyle = 'rgba(229,57,53,.35)'; g.beginPath(); g.arc(dx, dy, px * 0.24, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
  g.restore(); return w1 + wi + wq;
}

/* ---------- teksturalar ---------- */
function noiseTex(w, h, base, specks, seed, n, size) {
  var c = mkC(w, h), g = c.getContext('2d'), r = rnd(seed); g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (var i = 0; i < n; i++) { g.fillStyle = specks[Math.floor(r() * specks.length)]; var s = (size || 3) * (0.4 + r()); g.fillRect(r() * w, r() * h, s, s); }
  return c;
}
function planksTex(base, seed) {
  var c = mkC(512, 512), g = c.getContext('2d'), r = rnd(seed); g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (var y = 0; y < 512; y += 32) { var off = r() * 512; for (var x = -off; x < 512; x += 180 + r() * 120) { g.fillStyle = 'rgba(' + (r() > 0.5 ? '255,240,220' : '60,35,20') + ',' + (0.05 + r() * 0.08) + ')'; g.fillRect(x, y, 200, 32); g.fillStyle = 'rgba(40,24,12,.35)'; g.fillRect(x, y, 2, 32); } g.fillStyle = 'rgba(40,24,12,.4)'; g.fillRect(0, y, 512, 2); }
  for (var k = 0; k < 900; k++) { g.fillStyle = 'rgba(60,35,20,' + r() * 0.08 + ')'; g.fillRect(r() * 512, r() * 512, 30 + r() * 60, 1); }
  return c;
}
function pavingTex() {
  var c = mkC(256, 512), g = c.getContext('2d'), r = rnd(7); g.fillStyle = '#a49c8f'; g.fillRect(0, 0, 256, 512);
  for (var y = 0; y < 512; y += 40) { var o = (y / 40) % 2 ? 0 : 36; for (var x = -o; x < 256; x += 72) { var v = 196 + Math.floor(r() * 22); g.fillStyle = 'rgb(' + v + ',' + (v - 5) + ',' + (v - 13) + ')'; g.fillRect(x + 2, y + 2, 68, 36); } }
  g.fillStyle = '#6f6a62'; g.fillRect(0, 0, 12, 512); g.fillRect(244, 0, 12, 512);
  return c;
}
function tilesTex(v, joint, seed) {
  var c = mkC(256, 256), g = c.getContext('2d'), r = rnd(seed); g.fillStyle = joint; g.fillRect(0, 0, 256, 256);
  for (var y = 0; y < 256; y += 64) for (var x = 0; x < 256; x += 128) { var k = v + Math.floor(r() * 12); g.fillStyle = 'rgb(' + k + ',' + (k - 4) + ',' + (k - 10) + ')'; g.fillRect(x + 1.5, y + 1.5, 125, 61); }
  return c;
}
function ledTex() { var c = mkC(256, 8), g = c.getContext('2d'); g.fillStyle = '#120404'; g.fillRect(0, 0, 256, 8); var gr = g.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, 'rgba(229,57,53,0)'); gr.addColorStop(0.7, 'rgba(255,90,80,1)'); gr.addColorStop(0.75, 'rgba(255,220,210,1)'); gr.addColorStop(0.8, 'rgba(229,57,53,0)'); g.fillStyle = gr; g.fillRect(0, 1, 256, 6); return c; }
function blobTex(rect) {
  var c = mkC(256, 256), g = c.getContext('2d');
  if (rect) { g.filter = 'blur(22px)'; g.fillStyle = 'rgba(0,0,0,.85)'; g.fillRect(48, 48, 160, 160); }
  else { var gr = g.createRadialGradient(128, 128, 10, 128, 128, 126); gr.addColorStop(0, 'rgba(0,0,0,.75)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }
  var t = new T.CanvasTexture(c); return t;
}
function rippleTex() {
  var c = mkC(256, 256), g = c.getContext('2d'), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, '#7fd0f0'); gr.addColorStop(1, '#2d7fa8'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  for (var i = 1; i < 9; i++) { g.strokeStyle = 'rgba(255,255,255,' + (0.18 - i * 0.015) + ')'; g.lineWidth = 3; g.beginPath(); g.arc(128 + Math.sin(i) * 6, 128 + Math.cos(i * 1.3) * 6, i * 15, 0, 6.3); g.stroke(); }
  return ctex(c);
}
function stripesTex(a, b) { var c = mkC(256, 64), g = c.getContext('2d'); for (var i = 0; i < 8; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(i * 32, 0, 32, 64); } return ctex(c); }
function signTex() {
  var c = mkC(1024, 240), g = c.getContext('2d'); g.fillStyle = '#ffffff'; rr(g, 0, 0, 1024, 240, 28); g.fill();
  var w = wordmark(g, 0, 0, 150, '#111'); g.clearRect(0, 0, 1024, 240); g.fillStyle = '#ffffff'; rr(g, 0, 0, 1024, 240, 28); g.fill();
  wordmark(g, (1024 - w) / 2, 178, 150, '#111'); return ctex(c);
}
function canopySignTex() {
  var c = mkC(1024, 128), g = c.getContext('2d'); g.fillStyle = '#121316'; g.fillRect(0, 0, 1024, 128);
  drawOi(g, 92, 66, 104, '#fff', false);
  g.fillStyle = '#fff'; g.font = '800 58px system-ui,Arial'; g.textBaseline = 'middle'; g.fillText('OLMALIQ', 168, 66);
  g.fillStyle = '#ff8a80'; g.font = '600 34px system-ui,Arial'; g.fillText('MEDIA MARKAZI · INSTAGRAM · TELEGRAM', 470, 68);
  return ctex(c);
}
function logoWallTex() {
  var c = mkC(1024, 448), g = c.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 1024, 448);
  drawOi(g, 220, 230, 330, '#111', true);
  wordmark(g, 430, 250, 120, '#111');
  g.fillStyle = '#6b6f78'; g.font = '600 40px system-ui,Arial'; g.fillText('Instagram  ·  Telegram  ·  Studiya', 436, 330);
  return ctex(c);
}
function textTex(w, h, bg, lines) {
  var c = mkC(w, h), g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, w, h); g.textBaseline = 'middle';
  lines.forEach(function (l) { g.fillStyle = l.c; g.font = l.f; g.textAlign = l.a || 'left'; g.fillText(l.t, l.x, l.y); });
  return ctex(c);
}

/* ---------- animatsion ekranlar ---------- */
var SCREENS = [];
function screen(w, h, period, draw) {
  var c = mkC(w, h), tex = ctex(c), mat = new T.MeshBasicMaterial({ map: tex, toneMapped: false });
  var s = { c: c, g: c.getContext('2d'), tex: tex, mat: mat, period: period, acc: 99, t: Math.random() * 10, draw: draw, w: w, h: h };
  draw(s.g, s.t, w, h); tex.needsUpdate = true; SCREENS.push(s); return s;
}
function heart(g, x, y, s) { g.beginPath(); g.moveTo(x, y + s * 0.3); g.bezierCurveTo(x, y, x - s * 0.5, y, x - s * 0.5, y + s * 0.3); g.bezierCurveTo(x - s * 0.5, y + s * 0.6, x, y + s * 0.8, x, y + s); g.bezierCurveTo(x, y + s * 0.8, x + s * 0.5, y + s * 0.6, x + s * 0.5, y + s * 0.3); g.bezierCurveTo(x + s * 0.5, y, x, y, x, y + s * 0.3); g.fill(); }
var TILE = [['#ff8a65', '#e53935'], ['#4fc3f7', '#1e88e5'], ['#ffd54f', '#fb8c00'], ['#81c784', '#2e7d32'], ['#ba68c8', '#6a1b9a'], ['#f06292', '#ad1457'], ['#90a4ae', '#37474f'], ['#ffb74d', '#e65100'], ['#4db6ac', '#00695c']];
function drawIG(g, t, w, h) {
  g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
  var gr = g.createLinearGradient(20, 20, 120, 120); gr.addColorStop(0, '#F58529'); gr.addColorStop(0.5, '#DD2A7B'); gr.addColorStop(1, '#8134AF');
  g.fillStyle = gr; g.beginPath(); g.arc(78, 92, 54, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(78, 92, 47, 0, 7); g.fill();
  drawOi(g, 82, 98, 78, '#111', false);
  g.fillStyle = '#111'; g.font = '800 34px system-ui,Arial'; g.textBaseline = 'middle'; g.fillText('olmaliq', 150, 70);
  g.fillStyle = '#6b6f78'; g.font = '500 22px system-ui,Arial'; g.fillText('Media markazi · Olmaliq', 150, 106);
  g.fillStyle = RED; rr(g, 150, 128, 150, 40, 10); g.fill(); g.fillStyle = '#fff'; g.font = '700 22px system-ui,Arial'; g.fillText('Kuzatish', 180, 149);
  ['Reels', 'Studiya', 'Jamoa', 'Shahar'].forEach(function (l, i) { var x = 64 + i * 122; g.strokeStyle = '#d6d8dc'; g.lineWidth = 3; g.beginPath(); g.arc(x, 222, 34, 0, 7); g.stroke(); g.fillStyle = TILE[(i * 2) % 9][0]; g.beginPath(); g.arc(x, 222, 28, 0, 7); g.fill(); g.fillStyle = '#333'; g.font = '500 18px system-ui,Arial'; g.textAlign = 'center'; g.fillText(l, x, 276); g.textAlign = 'left'; });
  var top = 300, ts = (w - 8) / 3, shift = Math.floor(t / 6) % 9, np = (t % 6) / 6;
  for (var i = 0; i < 9; i++) {
    var x = (i % 3) * (ts + 4), y = top + Math.floor(i / 3) * (ts + 4), pal = TILE[(i + 9 - shift) % 9];
    var tg = g.createLinearGradient(x, y, x + ts, y + ts); tg.addColorStop(0, pal[0]); tg.addColorStop(1, pal[1]); g.fillStyle = tg; g.fillRect(x, y, ts, ts);
    g.fillStyle = 'rgba(255,255,255,.85)';
    if ((i + shift) % 3 === 0) { g.beginPath(); g.moveTo(x + ts / 2 - 14, y + ts / 2 - 20); g.lineTo(x + ts / 2 + 22, y + ts / 2); g.lineTo(x + ts / 2 - 14, y + ts / 2 + 20); g.fill(); }
    else if ((i + shift) % 3 === 1) { g.beginPath(); g.arc(x + ts / 2, y + ts / 2, ts * 0.18, 0, 7); g.fill(); g.fillRect(x + ts * 0.3, y + ts * 0.62, ts * 0.4, 10); }
    else { g.fillRect(x + ts * 0.22, y + ts * 0.3, ts * 0.56, 12); g.fillRect(x + ts * 0.22, y + ts * 0.48, ts * 0.4, 12); }
    if (i === 0 && np < 0.25) { g.strokeStyle = 'rgba(229,57,53,' + (1 - np * 4) + ')'; g.lineWidth = 8; g.strokeRect(x + 4, y + 4, ts - 8, ts - 8); g.fillStyle = RED; g.font = '800 22px system-ui,Arial'; g.fillText('YANGI', x + 12, y + 26); }
  }
  for (var k = 0; k < 7; k++) { var p = (t * 0.35 + k / 7) % 1; g.fillStyle = 'rgba(237,73,86,' + (1 - p) + ')'; heart(g, w - 70 + Math.sin(p * 9 + k) * 26, h - 70 - p * 330, 26 + 10 * (1 - p)); }
  g.fillStyle = '#111'; g.fillRect(0, h - 44, w, 44);
  var bg = g.createLinearGradient(0, 0, w, 0); bg.addColorStop(0, '#F58529'); bg.addColorStop(0.5, '#DD2A7B'); bg.addColorStop(1, '#8134AF'); g.fillStyle = bg; g.fillRect(0, h - 44, w, 5);
  g.fillStyle = '#fff'; g.font = '700 22px system-ui,Arial'; g.fillText('Instagram · olmaliq', 20, h - 19);
}
var TG_POSTS = ['Bugungi Reels tayyor: shahar tongi', 'Studiyada yangi podkast yozildi', 'Olmaliq yangiliklari: 5 ta qisqa xabar', 'Kadr ortida: suratga olish jarayoni', 'Haftalik so\'rovnoma natijalari', 'Jonli efir bugun soat 20:00 da'];
function drawTG(g, t, w, h) {
  g.fillStyle = '#dbe7f0'; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,.35)'; for (var d = 0; d < 40; d++) { g.beginPath(); g.arc((d * 97) % w, (d * 151) % h, 6, 0, 7); g.fill(); }
  var step = 6, k = Math.floor(t / step), ph = (t % step) / step, slide = ph < 0.15 ? (1 - ph / 0.15) : 0, y = h - 70 + slide * 170;
  for (var i = 0; i < 4; i++) {
    var idx = (k - i + 600) % TG_POSTS.length, bh = 150, bx = 22, by = y - bh - i * (bh + 18);
    if (by < 70) break;
    g.fillStyle = '#fff'; rr(g, bx, by, w - 44, bh, 18); g.fill();
    var pal = TILE[(idx * 2 + 1) % 9], ig = g.createLinearGradient(bx, by, bx + 120, by + 120); ig.addColorStop(0, pal[0]); ig.addColorStop(1, pal[1]); g.fillStyle = ig; rr(g, bx + 12, by + 12, 112, bh - 24, 12); g.fill();
    g.fillStyle = '#229ED9'; g.font = '700 21px system-ui,Arial'; g.textBaseline = 'middle'; g.fillText('Olmaliq', bx + 140, by + 30);
    g.fillStyle = '#1c2733'; g.font = '500 21px system-ui,Arial'; var txt = TG_POSTS[idx]; g.fillText(txt.length > 26 ? txt.slice(0, 26) + '…' : txt, bx + 140, by + 64);
    g.fillStyle = '#c9d3dc'; g.fillRect(bx + 140, by + 92, w - 230, 10); g.fillRect(bx + 140, by + 110, w - 300, 10);
    g.fillStyle = '#8a97a4'; g.font = '500 17px system-ui,Arial'; g.fillText('ko\'rildi · ' + (i === 0 ? 'hozir' : (i * 2) + ' soat oldin'), bx + 140, by + bh - 16);
  }
  g.fillStyle = '#2AABEE'; g.fillRect(0, 0, w, 62); g.beginPath(); g.fillStyle = '#fff'; g.arc(40, 31, 20, 0, 7); g.fill(); drawOi(g, 42, 34, 30, '#111', false);
  g.fillStyle = '#fff'; g.font = '700 25px system-ui,Arial'; g.fillText('Olmaliq · Telegram kanal', 76, 31);
}
function drawEdit(g, t, w, h) {
  g.fillStyle = '#16181d'; g.fillRect(0, 0, w, h);
  var pw = w * 0.58, ph = h * 0.5, gr = g.createLinearGradient(0, 8, pw, ph); var a = TILE[Math.floor(t / 3) % 9]; gr.addColorStop(0, a[0]); gr.addColorStop(1, a[1]);
  g.fillStyle = gr; g.fillRect(8, 8, pw, ph); drawOi(g, 8 + pw / 2, 8 + ph / 2 + 6, ph * 0.55, '#fff', false);
  g.fillStyle = '#23262d'; g.fillRect(pw + 16, 8, w - pw - 24, ph);
  for (var b = 0; b < 4; b++) { g.fillStyle = TILE[(b * 2) % 9][1]; g.fillRect(pw + 24, 18 + b * 30, w - pw - 40, 20); }
  var cols = ['#e53935', '#29a9eb', '#ffb300', '#7e57c2'];
  for (var r = 0; r < 4; r++) { for (var x = 8 + r * 23; x < w; x += 70 + r * 11) { g.fillStyle = cols[r]; g.fillRect(x, ph + 26 + r * 26, 54 + r * 7, 18); } }
  var px = 8 + ((t * 40) % (w - 16)); g.fillStyle = '#fff'; g.fillRect(px, ph + 18, 3, h - ph - 22);
}
function drawPlan(g, t, w, h) {
  g.fillStyle = '#fafafa'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#111'; g.font = '800 40px system-ui,Arial'; g.textBaseline = 'middle'; g.fillText('Kontent rejasi · Dekabr', 28, 40);
  drawOi(g, w - 60, 46, 60, '#111', false);
  var days = ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'], tags = [['Reels', '#e53935'], ['Post', '#fb8c00'], ['Stories', '#ec407a'], ['Telegram', '#29a9eb'], ['Jonli efir', '#7e57c2'], ['Podkast', '#26a69a']];
  var cw = (w - 40) / 7, today = 2, pulse = 0.5 + 0.5 * Math.sin(t * 3);
  for (var d = 0; d < 7; d++) {
    var x = 20 + d * cw;
    g.fillStyle = d === today ? 'rgba(229,57,53,' + (0.08 + 0.1 * pulse) + ')' : '#f0f1f3'; g.fillRect(x + 3, 80, cw - 6, h - 92);
    g.fillStyle = d === today ? RED : '#555'; g.font = '700 26px system-ui,Arial'; g.fillText(days[d], x + 14, 104);
    for (var k = 0; k < 3; k++) { if ((d * 7 + k * 3) % 5 === 4) continue; var tg = tags[(d + k * 2) % tags.length]; g.fillStyle = tg[1]; rr(g, x + 10, 128 + k * 82, cw - 20, 68, 10); g.fill(); g.fillStyle = '#fff'; g.font = '700 20px system-ui,Arial'; g.fillText(tg[0], x + 20, 150 + k * 82); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(x + 20, 172 + k * 82, cw - 50, 7); }
  }
}
function drawChart(g, t, w, h) {
  g.fillStyle = '#10151f'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#fff'; g.font = '700 24px system-ui,Arial'; g.textBaseline = 'middle'; g.fillText('Auditoriya o\'sishi', 18, 26);
  g.fillStyle = '#EC407A'; g.fillRect(w - 230, 18, 16, 16); g.fillStyle = '#ccd'; g.font = '500 17px system-ui,Arial'; g.fillText('Instagram', w - 208, 26);
  g.fillStyle = '#29A9EB'; g.fillRect(w - 110, 18, 16, 16); g.fillStyle = '#ccd'; g.fillText('Telegram', w - 88, 26);
  g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 1; for (var y = 60; y < h - 10; y += 36) { g.beginPath(); g.moveTo(14, y); g.lineTo(w - 14, y); g.stroke(); }
  var prog = (t * 0.12) % 1.25, n = 40;
  [['#EC407A', 0.9, 1.0], ['#29A9EB', 0.6, 2.3]].forEach(function (L) {
    g.strokeStyle = L[0]; g.lineWidth = 4; g.beginPath(); var lx = 0, ly = 0;
    for (var i = 0; i <= n; i++) { var u = i / n; if (u > prog) break; var x = 18 + u * (w - 36), v = Math.pow(u, 1.6) * L[1] + 0.05 * Math.sin(u * 14 + L[2]); var yy = h - 20 - v * (h - 90); if (i) g.lineTo(x, yy); else g.moveTo(x, yy); lx = x; ly = yy; }
    g.stroke(); g.fillStyle = L[0]; g.beginPath(); g.arc(lx, ly, 7, 0, 7); g.fill();
  });
}

/* ---------- materiallar ---------- */
var M = {
  slab: std('#efede8', 0.75), edge: std('#fbfaf7', 0.45), fin: std('#c49a6c', 0.55), graphite: std('#2b2e34', 0.65, 0.15),
  black: std('#17191d', 0.4, 0.3), steel: std('#aeb4bc', 0.32, 0.85), white: std('#f3f3f1', 0.55), wood: std('#b07f52', 0.6), woodD: std('#6e4a2e', 0.55),
  red: std(RED, 0.45), terracotta: std('#c8664a', 0.85), sage: std('#8fa68a', 0.85), sand: std('#d9c7a8', 0.95), navy: std('#2a3550', 0.8),
  mustard: std('#d9a33a', 0.8), chroma: std('#2fa35e', 0.85), bark: std('#5a4332', 1), hedge: std('#3b6e36', 0.95), pot: std('#e9e4da', 0.8),
  slate: std('#3b4048', 0.7, 0.1), cushion: std('#f1ebe0', 0.9), fabric: std('#c94f3d', 0.9),
  leaf: [std('#3d7a3a', 0.95), std('#4f8e45', 0.95), std('#2f6a34', 0.95), std('#5f9a4a', 0.95)],
  cypress: std('#2c5a33', 0.95),
  paving: std('#ffffff', 0.85, 0, { map: ctex(pavingTex()) }),
  plaza: std('#ffffff', 0.8, 0, { map: ctex(tilesTex(208, '#9d968b', 3), 9, 7) }),
  plazaC: std('#ffffff', 0.8, 0, { map: ctex(tilesTex(200, '#8e877c', 5), 3, 3) }),
  deck: std('#ffffff', 0.7, 0, { map: ctex(planksTex('#a8764a', 11), 5, 3) }),
  water: std('#ffffff', 0.08, 0.1, { map: rippleTex(), emissive: col('#1a6f99'), emissiveIntensity: 0 }),
  stone: std('#d6d1c7', 0.8)
};
M.paving.map.wrapS = T.ClampToEdgeWrapping; M.paving.map.wrapT = T.RepeatWrapping;
M.water.map.center.set(0.5, 0.5);
var FLOORMAT = [
  std('#ffffff', 0.35, 0, { map: ctex(noiseTex(256, 256, '#e7e3db', ['#c9c2b6', '#b5ab9c', '#f7f4ee', '#d84f45'], 21, 1400, 4), 6, 4) }),
  std('#ffffff', 0.3, 0.05, { map: ctex(noiseTex(256, 256, '#4a4d53', ['#55585e', '#3f4247', '#5d6066'], 22, 2500, 5), 5, 3) }),
  std('#ffffff', 0.55, 0, { map: ctex(planksTex('#c09166', 23), 6, 4) }),
  std('#ffffff', 0.95, 0, { map: ctex(noiseTex(256, 256, '#3c4048', ['#454a53', '#33373e', '#4d525b'], 24, 5000, 2), 8, 5) })
];
FLOORMAT.forEach(function (m) { m.emissive = col('#ffd6a0'); m.emissiveMap = m.map; m.emissiveIntensity = 0; });
var GLASS = [0, 1, 2, 3].map(function () { var m = std('#8fa9bb', 0.05, 0.3, { transparent: true, opacity: 0.32, depthWrite: false, side: T.DoubleSide }); return m; });
var M_ceil = basic('#dedad2'), M_led = basic('#ffffff', { map: ctex(ledTex(), 10, 1) }), M_soft = basic('#f3f1ea'), M_lantern = basic('#e8dcc4'), M_rec = basic('#ff2d2d');
var M_sign = basic('#ffffff', { map: signTex() }), M_canopy = basic('#ffffff', { map: canopySignTex() }), M_logoWall = basic('#ffffff', { map: logoWallTex() });
var M_menu = basic('#ffffff', { map: textTex(512, 256, '#22352b', [{ t: 'Menyu', f: '800 54px Georgia,serif', c: '#f6f1e4', x: 256, y: 50, a: 'center' }, { t: 'Kofe · Kapuchino · Latte', f: '500 34px Georgia,serif', c: '#e9e1cf', x: 256, y: 120, a: 'center' }, { t: 'Choy · Somsa · Shirinlik', f: '500 34px Georgia,serif', c: '#e9e1cf', x: 256, y: 180, a: 'center' }]) });
var M_onair = basic('#ffffff', { map: textTex(512, 144, '#b71c1c', [{ t: '● EFIRDA', f: '900 76px system-ui,Arial', c: '#ffffff', x: 256, y: 74, a: 'center' }]) });
var M_pylIG = basic('#ffffff', { map: textTex(512, 128, '#121316', [{ t: 'Instagram', f: '800 60px system-ui,Arial', c: '#ffffff', x: 256, y: 64, a: 'center' }]) });
var M_pylTG = basic('#ffffff', { map: textTex(512, 128, '#121316', [{ t: 'Telegram', f: '800 60px system-ui,Arial', c: '#ffffff', x: 256, y: 64, a: 'center' }]) });
var M_shadowRect = new T.MeshBasicMaterial({ map: blobTex(true), transparent: true, opacity: 0.45, depthWrite: false, color: 0x000000 });
var M_shadowRound = new T.MeshBasicMaterial({ map: blobTex(false), transparent: true, opacity: 0.4, depthWrite: false, color: 0x000000 });
var S_IG = screen(512, 880, 0.12, drawIG), S_TG = screen(512, 880, 0.2, drawTG), S_ED = screen(512, 288, 0.1, drawEdit), S_PLAN = screen(1024, 420, 0.4, drawPlan), S_CH = screen(512, 288, 0.15, drawChart);
var S_IG2 = screen(512, 880, 0.18, drawIG), S_TG2 = screen(512, 880, 0.25, drawTG);

/* ---------- odamlar (protsedural) ---------- */
var PM = {};
function pm(h) { return PM[h] || (PM[h] = std(h, 0.75)); }
var SHIRT = ['#E53935', '#2E8CFE', '#1FBF95', '#FFB300', '#7E57C2', '#26A69A', '#EC407A', '#455A64', '#F4F4F2', '#8D6E63', '#29A9EB', '#FF7043'];
var PANTS = ['#263238', '#37474F', '#5D4037', '#1A237E', '#424242', '#6d5c4b'];
var SKIN = ['#f1c7a5', '#e0ac85', '#c68863', '#a86b48'], HAIR = ['#1c1410', '#3a2a1a', '#5a3320', '#7a5a2a', '#2a1c12'];
var PEOPLE = [], pr = rnd(77);
function person(x, y, z, ry, kind, par, o) {
  o = o || {};
  var g = grp(x, y, z, ry, par), shirt = pm(o.shirt || SHIRT[Math.floor(pr() * SHIRT.length)]), pants = pm(PANTS[Math.floor(pr() * PANTS.length)]);
  var skin = pm(SKIN[Math.floor(pr() * SKIN.length)]), hair = pm(HAIR[Math.floor(pr() * HAIR.length)]);
  var seated = kind === 'type' || kind === 'talk' || kind === 'read' || kind === 'lounge';
  var hip = grp(0, seated ? 0.5 : 0.92, 0, 0, g);
  box(0.4, 0.6, 0.23, 0, 0.3, 0, shirt, hip);
  var head = grp(0, 0.75, 0, 0, hip); sph(0.12, 0, 0, 0, skin, head); var hr = sph(0.128, 0, 0.035, -0.025, hair, head); hr.scale.set(0.128, 0.11, 0.13);
  function leg(sx) { var th = grp(sx, 0, 0, 0, hip); box(0.15, 0.44, 0.17, 0, -0.22, 0, pants, th); var kn = grp(0, -0.44, 0, 0, th); box(0.13, 0.46, 0.15, 0, -0.23, 0, pants, kn); box(0.13, 0.07, 0.24, 0, -0.45, 0.04, M.black, kn); return { th: th, kn: kn }; }
  function arm(sx) { var a = grp(sx, 0.56, 0, 0, hip); box(0.1, 0.56, 0.12, 0, -0.28, 0, shirt, a); sph(0.055, 0, -0.58, 0, skin, a); return a; }
  var L = leg(-0.1), R = leg(0.1), aL = arm(-0.26), aR = arm(0.26);
  if (seated) { L.th.rotation.x = R.th.rotation.x = -1.5; L.kn.rotation.x = R.kn.rotation.x = 1.5; }
  if (kind === 'lounge') { hip.rotation.x = -0.45; L.kn.rotation.x = R.kn.rotation.x = 0.5; L.th.rotation.x = R.th.rotation.x = -1.15; }
  var p = { g: g, hip: hip, head: head, L: L, R: R, aL: aL, aR: aR, kind: kind, ph: pr() * 10, walkPh: 0, baseY: hip.position.y };
  PEOPLE.push(p); return p;
}
function animPerson(p, t) {
  var k = p.kind, s = p.ph;
  if (k === 'walk') {
    var w = p.walkPh, a = Math.sin(w);
    p.L.th.rotation.x = a * 0.55; p.R.th.rotation.x = -a * 0.55;
    p.L.kn.rotation.x = Math.max(0, -Math.cos(w)) * 0.7; p.R.kn.rotation.x = Math.max(0, Math.cos(w)) * 0.7;
    p.aL.rotation.x = -a * 0.45; p.aR.rotation.x = a * 0.45; p.hip.position.y = p.baseY + Math.abs(Math.cos(w)) * 0.035;
    p.head.rotation.y *= 0.9;
  } else if (k === 'idle') {
    p.L.th.rotation.x = p.R.th.rotation.x = 0; p.L.kn.rotation.x = p.R.kn.rotation.x = 0;
    p.aL.rotation.x = p.aR.rotation.x = 0.05 * Math.sin(t * 1.3 + s); p.hip.position.y = p.baseY;
    p.head.rotation.y = 0.5 * Math.sin(t * 0.4 + s);
  } else if (k === 'type') {
    p.aL.rotation.x = -1.2 + 0.06 * Math.sin(t * 15 + s); p.aR.rotation.x = -1.2 + 0.06 * Math.sin(t * 15 + s + 1.7);
    p.head.rotation.x = 0.1 + 0.04 * Math.sin(t * 0.7 + s); p.head.rotation.y = 0.18 * Math.sin(t * 0.21 + s);
  } else if (k === 'talk' || k === 'lounge') {
    var sp = k === 'lounge' ? 0.4 : 1;
    p.aL.rotation.x = -0.55; p.aR.rotation.x = -0.6 - 0.45 * Math.max(0, Math.sin(t * 1.4 * sp + s)); p.aR.rotation.z = 0.15 * Math.sin(t * 2 * sp + s);
    p.head.rotation.y = 0.35 * Math.sin(t * 0.5 * sp + s); p.head.rotation.x = 0.05 * Math.sin(t * 1.7 + s);
  } else if (k === 'read') {
    p.aL.rotation.x = p.aR.rotation.x = -1.0; p.aL.rotation.z = 0.25; p.aR.rotation.z = -0.25; p.head.rotation.x = 0.38 + 0.03 * Math.sin(t * 0.6 + s);
  } else if (k === 'present') {
    p.aR.rotation.x = -0.7 - 0.45 * Math.sin(t * 1.6 + s); p.aR.rotation.z = -0.25; p.aL.rotation.x = -0.35 - 0.25 * Math.sin(t * 1.1 + s + 1); p.aL.rotation.z = 0.2;
    p.head.rotation.y = 0.25 * Math.sin(t * 0.6 + s); p.hip.rotation.y = 0.12 * Math.sin(t * 0.5 + s);
  } else if (k === 'film') {
    p.aL.rotation.x = p.aR.rotation.x = -1.35; p.aL.rotation.z = 0.35; p.aR.rotation.z = -0.35; p.head.rotation.x = 0.05;
  }
}
var WALKERS = [];
function walker(pts, par, o) {
  o = o || {};
  var curve = pts.isCurve ? pts : new T.CatmullRomCurve3(pts.map(function (q) { return new T.Vector3(q[0], q[2] == null ? GY : q[2], q[1]); }), !!o.loop, 'centripetal');
  var p0 = curve.getPointAt(o.u0 || 0), p = person(p0.x, p0.y, p0.z, 0, 'walk', par, o);
  var w = { p: p, curve: curve, len: curve.getLength(), u: o.u0 || 0, dir: 1, speed: o.speed || 1.1, wait: 0, loop: !!o.loop, pause: o.pause || [2, 5], yaw: 0 };
  WALKERS.push(w); return w;
}
var _v = new T.Vector3();
function stepWalker(w, dt) {
  var p = w.p;
  if (w.wait > 0) { w.wait -= dt; if (p.kind !== 'idle') p.kind = 'idle'; return; }
  if (p.kind !== 'walk') p.kind = 'walk';
  w.u += w.dir * w.speed * dt / w.len;
  if (w.loop) { w.u = (w.u + 1) % 1; }
  else if (w.u >= 1) { w.u = 1; w.dir = -1; w.wait = w.pause[0] + Math.random() * (w.pause[1] - w.pause[0]); }
  else if (w.u <= 0) { w.u = 0; w.dir = 1; w.wait = w.pause[0] + Math.random() * (w.pause[1] - w.pause[0]); }
  w.curve.getPointAt(w.u, _v); p.g.position.copy(_v);
  var tg = w.curve.getTangentAt(w.u), ty = Math.atan2(tg.x * w.dir, tg.z * w.dir), d = ty - w.yaw;
  while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
  w.yaw += d * Math.min(1, dt * 8); p.g.rotation.y = w.yaw;
  p.walkPh += dt * w.speed * 5.4;
}

/* ---------- mebel ---------- */
function chair(x, z, ry, mat, par) { var g = grp(x, 0, z, ry, par); box(0.5, 0.07, 0.5, 0, 0.45, 0, mat || M.navy, g); box(0.5, 0.55, 0.07, 0, 0.75, -0.24, mat || M.navy, g); cyl(0.03, 0.42, 0, 0.22, 0, M.black, g); return g; }
function sofa(x, z, ry, len, mat, par) { var g = grp(x, 0, z, ry, par); box(len, 0.42, 0.9, 0, 0.21, 0, mat, g); box(len, 0.5, 0.22, 0, 0.62, -0.34, mat, g); box(0.2, 0.62, 0.9, -len / 2 + 0.1, 0.31, 0, mat, g); box(0.2, 0.62, 0.9, len / 2 - 0.1, 0.31, 0, mat, g); return g; }
function plant(x, z, s, par) { var g = grp(x, 0, z, 0, par); cyl(0.26 * s, 0.5 * s, 0, 0.25 * s, 0, M.pot, g); var r = rnd(Math.floor(x * 13 + z * 7 + 99)); for (var i = 0; i < 4; i++) sph((0.28 + r() * 0.12) * s, (r() - 0.5) * 0.3 * s, (0.75 + r() * 0.45) * s, (r() - 0.5) * 0.3 * s, M.leaf[i % 4], g); return g; }
function deskStation(x, z, scrMat, par, kind) {
  var g = grp(x, 0, z, 0, par);
  box(1.5, 0.05, 0.75, 0, 0.74, 0, M.white, g); box(0.05, 0.72, 0.7, -0.7, 0.36, 0, M.black, g); box(0.05, 0.72, 0.7, 0.7, 0.36, 0, M.black, g);
  box(0.06, 0.28, 0.06, 0, 0.9, -0.22, M.black, g); box(0.92, 0.54, 0.04, 0, 1.18, -0.25, M.black, g); plane(0.86, 0.48, 0, 1.18, -0.228, 0, scrMat, g);
  box(0.46, 0.02, 0.15, 0, 0.775, 0.06, M.black, g);
  chair(0, 0.62, Math.PI, M.navy, g);
  person(0, 0, 0.66, Math.PI, kind || 'type', g);
  return g;
}
function softbox(x, z, tx, tz, par) { var g = grp(x, 0, z, faceTo(tx - x, tz - z), par); cyl(0.025, 1.7, 0, 0.85, 0, M.black, g); box(0.9, 0.7, 0.4, 0, 1.85, -0.1, M.black, g); plane(0.84, 0.64, 0, 1.85, 0.105, 0, M_soft, g); return g; }
var RECS = [];
function videoCam(x, z, ry, par) {
  var g = grp(x, 0, z, ry, par);
  [0, 2.09, 4.19].forEach(function (a) { var l = box(0.03, 1.45, 0.03, Math.sin(a) * 0.22, 0.7, Math.cos(a) * 0.22, M.black, g); l.rotation.x = Math.cos(a) * 0.16; l.rotation.z = -Math.sin(a) * 0.16; });
  box(0.3, 0.26, 0.48, 0, 1.52, 0, M.black, g); var ln = cyl(0.09, 0.22, 0, 1.52, 0.33, M.slate, g); ln.rotation.x = Math.PI / 2;
  plane(0.26, 0.16, 0.2, 1.62, -0.1, -Math.PI / 2 + 0.5, S_ED.mat, g);
  RECS.push(sph(0.03, 0.12, 1.68, 0.2, M_rec, g)); return g;
}

/* ---------- bino qavatlari ---------- */
var FLG = [], FRONT = [], LEDS = [], CEIL = [], FINS = [];
var finDummy = new T.Object3D();
function shell(i) {
  var g = grp(C.x, i * FH, C.z, ROT[i], root); FLG.push(g); CUR = g;
  box(W + 0.8, 0.42, D + 0.8, 0, -0.29, 0, M.slab);
  box(W + 0.82, 0.08, D + 0.82, 0, -0.04, 0, M.edge);
  plane(W + 0.8, 0.07, 0, -0.44, HD + 0.402, 0, M_led); plane(D + 0.8, 0.07, HW + 0.402, -0.44, 0, Math.PI / 2, M_led); plane(D + 0.8, 0.07, -HW - 0.402, -0.44, 0, -Math.PI / 2, M_led);
  if (i < NF) {
    flat(W - 0.3, D - 0.3, 0, 0.012, 0, FLOORMAT[i]);
    var f = plane(W - 0.3, IH, 0, IH / 2, HD - 0.12, 0, GLASS[i]); f.renderOrder = 3; FRONT.push(f);
    [[D - 0.3, HW - 0.12, Math.PI / 2], [D - 0.3, -HW + 0.12, -Math.PI / 2]].forEach(function (s) { var m = plane(s[0], IH, s[1], IH / 2, 0, s[2], GLASS[i]); m.renderOrder = 3; });
    box(W - 0.3, IH, 0.2, 0, IH / 2, -HD + 0.2, M.graphite);
    [-4.5, 4.5].forEach(function (x) { [-4.5, 4.5].forEach(function (z) { cyl(0.2, IH, x, IH / 2, z, M.white); }); });
    var cg = grp(0, 0, 0, 0, g); CEIL.push(cg);
    for (var lx = -9; lx <= 9; lx += 6) for (var lz = -3.5; lz <= 3.5; lz += 3.5) box(3.0, 0.04, 0.3, lx, IH - 0.03, lz, M_ceil, cg);
    // parametrik qanotchalar (fin): old va yon tomonlar
    var list = [];
    for (var k = 0, x0 = -HW + 0.7; x0 <= HW - 0.7; x0 += 1.3, k++) list.push([x0, HD, 0, k]);
    for (var k2 = 0, z0 = -HD + 1.2; z0 <= HD - 0.7; z0 += 1.3, k2++) { list.push([HW, z0, 1, k2 + 20]); list.push([-HW, z0, 1, k2 + 40]); }
    var im = new T.InstancedMesh(G.box, M.fin, list.length);
    list.forEach(function (q, n) {
      var d = 0.28 + 0.34 * (0.5 + 0.5 * Math.sin(q[3] * 0.55 + i * 1.1));
      if (q[2] === 0) { finDummy.position.set(q[0], IH / 2, q[1] + d / 2 - 0.06); finDummy.scale.set(0.09, IH, d); }
      else { finDummy.position.set(q[0] + Math.sign(q[0]) * (d / 2 - 0.06), IH / 2, q[1]); finDummy.scale.set(d, IH, 0.09); }
      finDummy.updateMatrix(); im.setMatrixAt(n, finDummy.matrix);
    });
    g.add(im); FINS.push(im);
  }
  return g;
}
var DOOR = null;
function floor0() {
  var g = shell(0); CUR = g;
  box(0.12, 2.7, 0.16, -1.65, 1.35, HD - 0.06, M.black); box(0.12, 2.7, 0.16, 1.65, 1.35, HD - 0.06, M.black); box(3.42, 0.14, 0.16, 0, 2.72, HD - 0.06, M.black);
  var dm = std('#bcd6e6', 0.05, 0.2, { transparent: true, opacity: 0.35, depthWrite: false });
  var dl = box(1.55, 2.6, 0.04, -0.78, 1.32, HD + 0.02, dm), dr = box(1.55, 2.6, 0.04, 0.78, 1.32, HD + 0.02, dm);
  DOOR = { l: dl, r: dr, a: 0, world: new T.Vector3() }; g.updateMatrixWorld(true); g.localToWorld(DOOR.world.set(0, 0, HD));
  var cn = CEIL[0]; box(8, 0.22, 3, 0, 3.1, HD + 1.5, M.edge, cn); [-3, -1, 1, 3].forEach(function (x) { cyl(0.14, 0.02, x, 2.98, HD + 1.5, M_ceil, cn); });
  box(7.2, 0.9, 0.12, 0, 3.66, HD + 2.9, M.black, cn); plane(7.0, 0.78, 0, 3.66, HD + 2.965, 0, M_canopy, cn);
  // qabulxona
  box(4.6, 1.02, 0.8, 0, 0.51, 1.4, M.white); box(4.62, 0.1, 0.82, 0, 0.72, 1.4, M.red); box(4.8, 0.06, 1.0, 0, 1.05, 1.4, M.woodD);
  box(0.6, 0.4, 0.04, 0.9, 1.28, 1.15, M.black); chair(0.9, 0.55, 0, M.graphite); person(0.9, 0, 0.5, 0, 'type');
  box(7.2, 3.1, 0.1, 0, 1.75, -HD + 0.35, M.white); plane(6.8, 2.97, 0, 1.75, -HD + 0.42, 0, M_logoWall);
  // kafe
  box(5, 1.0, 0.75, -9.5, 0.5, -5.7, M.terracotta); box(5.1, 0.05, 0.85, -9.5, 1.02, -5.7, M.woodD);
  box(0.7, 0.55, 0.5, -11, 1.32, -5.8, M.steel); box(0.6, 0.48, 0.45, -8.3, 1.29, -5.8, M.black); cyl(0.12, 0.3, -10.1, 1.2, -5.6, M.white);
  plane(3, 1.5, -9.5, 2.4, -HD + 0.31, 0, M_menu);
  person(-9.6, 0, -6.6, 0, 'present');
  [[-10.2, -1.6], [-7.2, 1.4], [-10.6, 3.2], [-7.0, 5.6]].forEach(function (q, n) {
    cyl(0.48, 0.04, q[0], 0.75, q[1], M.white); cyl(0.05, 0.73, q[0], 0.37, q[1], M.black);
    [-1, 1].forEach(function (sd) { cyl(0.22, 0.06, q[0] + sd * 0.8, 0.46, q[1], M.wood); cyl(0.035, 0.44, q[0] + sd * 0.8, 0.22, q[1], M.black); });
    if (n % 2 === 0) { person(q[0] - 0.85, 0, q[1], Math.PI / 2, 'talk'); person(q[0] + 0.85, 0, q[1], -Math.PI / 2, 'talk'); }
    sph(0.06, q[0] + 0.15, 0.82, q[1], M.white);
  });
  // lounge
  flat(5, 3.6, 8.6, 0.012, -3.9, M.sand);
  sofa(8.6, -5.5, 0, 3.4, M.sage); sofa(11.6, -3.6, -Math.PI / 2, 2.4, M.mustard); box(1.5, 0.38, 0.8, 8.6, 0.19, -3.9, M.woodD);
  person(8.0, 0.0, -5.25, 0, 'read'); person(9.3, 0.0, -5.25, 0, 'talk');
  [[-12.2, 6.6, 1.3], [12.2, 6.6, 1.3], [-3.2, -6.6, 1.1], [3.2, -6.6, 1.1], [5.6, 2.4, 1.0]].forEach(function (q) { plant(q[0], q[1], q[2]); });
  walker([[-11.8, -3.5, 0], [-11, 0.2, 0], [-8.6, 2.2, 0], [-5.6, 3.6, 0]], g, { speed: 0.8 });
}
var ONAIR = null;
function floor1() {
  var g = shell(1); CUR = g;
  var cx = -9;
  box(6.8, 0.03, 5.6, cx, 0.02, -4.2, M.white); box(6.8, 3.4, 0.08, cx, 1.7, -HD + 0.36, M.white); box(0.08, 3.4, 3.4, cx - 3.4, 1.7, -5.6, M.white);
  person(cx, 0.03, -5.2, 0, 'present', g, { shirt: '#E53935' });
  videoCam(cx + 0.2, -1.6, Math.PI, g);
  person(cx + 0.25, 0, -1.0, Math.PI, 'film', g);
  softbox(-12.2, -2.6, cx, -5.2, g); softbox(-5.8, -2.6, cx, -5.2, g);
  var rl = new T.Mesh(new T.TorusGeometry(0.38, 0.045, 10, 40), M_soft); rl.position.set(-7.4, 1.6, -3.9); rl.rotation.y = -0.5; g.add(rl); cyl(0.025, 1.4, -7.4, 0.7, -3.9, M.black);
  // xromakey
  box(5, 3.3, 0.05, -0.6, 1.65, -HD + 0.36, M.chroma); flat(5, 2.6, -0.6, 0.02, -5.8, M.chroma);
  walker([[-2.6, -2.2, 0], [1.6, -2.4, 0]], g, { speed: 0.6, pause: [3, 7] });
  // podkast
  cyl(0.85, 0.05, 8.6, 0.75, -2.6, M.woodD); cyl(0.07, 0.72, 8.6, 0.37, -2.6, M.black);
  chair(7.4, -2.6, Math.PI / 2, M.terracotta); chair(9.8, -2.6, -Math.PI / 2, M.terracotta);
  person(7.35, 0, -2.6, Math.PI / 2, 'talk'); person(9.85, 0, -2.6, -Math.PI / 2, 'talk');
  [8.15, 9.05].forEach(function (x) { cyl(0.015, 0.3, x, 0.92, -2.6, M.black); sph(0.05, x, 1.08, -2.6, M.black); });
  var P = [M.terracotta, M.sage, M.navy, M.mustard];
  for (var r = 0; r < 2; r++) for (var c = 0; c < 4; c++) box(1.15, 0.7, 0.1, 6.4 + c * 1.3, 1.2 + r * 0.85, -HD + 0.36, P[(r + c) % 4]);
  ONAIR = plane(1.6, 0.45, 8.35, 3.0, -HD + 0.36, 0, M_onair);
  // mahsulot surati
  box(1.6, 0.9, 0.8, 8, 0.45, 4.2, M.white); sph(0.14, 7.6, 1.04, 4.2, M.red); box(0.16, 0.36, 0.16, 8.2, 1.08, 4.1, M.navy); cyl(0.1, 0.18, 8.55, 0.99, 4.35, M.mustard);
  softbox(6.2, 5.6, 8, 4.2, g); softbox(9.8, 5.8, 8, 4.2, g);
  person(8.0, 0, 5.9, Math.PI, 'film', g);
  [[-12.2, 6.6, 1.2], [2.6, 6.6, 1.0], [12.2, -6.4, 1.1]].forEach(function (q) { plant(q[0], q[1], q[2]); });
  box(0.9, 0.5, 0.5, -3.4, 0.25, 5.8, M.black); box(0.7, 0.4, 0.45, -2.4, 0.2, 6.1, M.black);
}
function floor2() {
  var g = shell(2); CUR = g;
  var scr = [S_ED.mat, S_IG2.mat, S_TG2.mat];
  [-10.6, -7.7, -1.6, 1.3].forEach(function (x, i) { deskStation(x, -1.4, scr[i % 3], g); deskStation(x, 2.2, scr[(i + 1) % 3], g); });
  box(7.4, 3.0, 0.08, -5.2, 2.0, -HD + 0.34, M.black); plane(7.2, 2.8, -5.2, 2.0, -HD + 0.385, 0, S_PLAN.mat);
  // shisha yig'ilish xonasi
  var gm = GLASS[2];
  var p1 = plane(6, 3.2, 9, 1.6, -1.0, 0, gm); p1.renderOrder = 3; var p2 = plane(5.6, 3.2, 6.0, 1.6, -3.85, Math.PI / 2, gm); p2.renderOrder = 3;
  box(6, 0.06, 0.06, 9, 3.2, -1.0, M.black); box(0.06, 0.06, 5.6, 6.0, 3.2, -3.85, M.black); box(0.06, 3.2, 0.06, 6.0, 1.6, -1.0, M.black);
  box(2.8, 0.05, 1.1, 9, 0.74, -3.9, M.white); box(0.08, 0.72, 0.9, 7.9, 0.36, -3.9, M.black); box(0.08, 0.72, 0.9, 10.1, 0.36, -3.9, M.black);
  chair(8.3, -2.9, Math.PI, M.red); chair(9.7, -2.9, Math.PI, M.red); chair(9, -5.0, 0, M.red);
  person(8.3, 0, -2.9, Math.PI, 'talk'); person(9.7, 0, -2.9, Math.PI, 'talk'); person(9, 0, -5.0, 0, 'talk');
  plane(2.6, 1.4, 9, 1.8, -HD + 0.31, 0, S_CH.mat);
  walker([[-11.2, 5.7, 0], [3.4, 5.7, 0]], g, { speed: 0.9 });
  [[-12.2, 6.6, 1.2], [5.0, 6.6, 1.1], [12.2, 6.4, 1.2], [12.2, 1.0, 1.0]].forEach(function (q) { plant(q[0], q[1], q[2]); });
}
function floor3() {
  var g = shell(3); CUR = g;
  [[-7.3, -6.25, 0.32, S_IG.mat], [-2.2, -6.85, 0, S_CH.mat], [2.9, -6.25, -0.32, S_TG.mat]].forEach(function (q) {
    var pg = grp(q[0], 0, q[1], q[2], g); box(4.9, 2.9, 0.12, 0, 1.95, -0.05, M.black, pg);
    var s = plane(q[3] === S_CH.mat ? 4.7 : 1.62, q[3] === S_CH.mat ? 2.7 : 2.72, 0, 1.95, 0.02, 0, q[3], pg);
    if (q[3] !== S_CH.mat) { plane(1.4, 2.7, -1.6, 1.95, 0.02, 0, S_PLAN.mat, pg); plane(1.4, 2.7, 1.6, 1.95, 0.02, 0, S_ED.mat, pg); }
  });
  [[-6.8, 0.26], [-2.2, 0], [2.4, -0.26]].forEach(function (q, i) {
    var dg = grp(q[0], 0, -2.0, q[1], g); box(3.4, 0.74, 0.85, 0, 0.37, 0, M.graphite, dg); box(3.5, 0.05, 0.95, 0, 0.765, 0, M.woodD, dg);
    [-0.8, 0.8].forEach(function (x, j) { box(0.6, 0.36, 0.03, x, 1.0, -0.25, M.black, dg); plane(0.56, 0.32, x, 1.0, -0.234, 0, [S_ED.mat, S_IG2.mat, S_TG2.mat][(i + j) % 3], dg); });
    chair(-0.5, 0.75, Math.PI, M.navy, dg); person(-0.5, 0, 0.78, Math.PI, 'type', dg);
    if (i === 1) { chair(0.7, 0.75, Math.PI, M.navy, dg); person(0.7, 0, 0.78, Math.PI, 'type', dg); }
  });
  // rahbar
  box(2.4, 0.05, 1.0, 9, 0.76, -3.8, M.woodD); box(2.3, 0.72, 0.08, 9, 0.36, -4.25, M.woodD);
  chair(9, -4.65, 0, M.black); person(9, 0, -4.7, 0, 'type');
  box(0.5, 0.3, 0.03, 9.3, 0.92, -3.6, M.black);
  sofa(9.2, 3.6, Math.PI, 3.2, M.terracotta); box(1.4, 0.38, 0.75, 9.2, 0.19, 2.2, M.woodD); person(8.6, 0, 3.35, Math.PI, 'read');
  walker([[-10.5, 5.8, 0], [5.4, 5.8, 0], [6.2, 2.0, 0]], g, { speed: 0.85 });
  [[-12.2, 6.6, 1.2], [-12.2, -6.4, 1.3], [12.2, -6.4, 1.2], [5.6, -6.4, 1.0]].forEach(function (q) { plant(q[0], q[1], q[2]); });
}
var RINGS = [], DOT = null, ROOF = null;
function roof() {
  var g = shell(4); ROOF = g; CUR = g;
  box(W - 0.6, 0.08, D - 0.6, 0, 0.04, 0, M.deck);
  var rg = std('#cfe3ee', 0.05, 0.1, { transparent: true, opacity: 0.22, depthWrite: false, side: T.DoubleSide });
  [[W - 0.5, 0, HD - 0.25, 0], [W - 0.5, 0, -HD + 0.25, 0], [D - 0.5, HW - 0.25, 0, Math.PI / 2], [D - 0.5, -HW + 0.25, 0, Math.PI / 2]].forEach(function (q) {
    var m = plane(q[0], 1.1, q[1], 0.63, q[2], q[3], rg); m.renderOrder = 3;
    var tr = box(q[3] ? 0.06 : q[0], 0.06, q[3] ? q[0] : 0.06, q[1], 1.2, q[2], M.steel);
  });
  // logotip haykali
  var lg = grp(-7.6, 0.08, 1.2, 0.12, g);
  box(4.8, 0.32, 2.0, 0.1, 0.16, 0, M.white, lg);
  var o = new T.Mesh(new T.TorusGeometry(1.15, 0.52, 20, 48), M.black); o.position.set(-1.05, 2.0, 0); lg.add(o);
  box(1.05, 3.5, 1.05, 1.25, 2.07, 0, M.black, lg);
  DOT = sph(0.6, 1.25, 4.62, 0, std(RED, 0.35, 0, { emissive: col(RED), emissiveIntensity: 0.5 }), lg);
  for (var k = 0; k < 3; k++) { var rm = new T.Mesh(new T.TorusGeometry(1, 0.06, 8, 64), new T.MeshBasicMaterial({ color: col('#ff5a50'), transparent: true, opacity: 0.5, depthWrite: false, toneMapped: false })); rm.position.set(1.25, 4.62, 0); lg.add(rm); RINGS.push(rm); }
  // yozuv
  box(9.8, 2.3, 0.2, 4.6, 1.75, 6.0, M.black); plane(9.6, 2.25, 4.6, 1.75, 6.105, 0, M_sign);
  [1.0, 4.6, 8.2].forEach(function (x) { box(0.12, 0.6, 0.12, x, 0.35, 6.0, M.black); });
  // dam olish
  [[1.4, -3.4], [3.2, -3.4], [5.0, -3.4]].forEach(function (q, i) {
    var lgp = grp(q[0], 0.08, q[1], 0, g); box(0.72, 0.28, 1.9, 0, 0.18, 0, M.white, lgp); box(0.66, 0.08, 1.2, 0, 0.36, 0.3, M.cushion, lgp);
    var bk = box(0.66, 0.08, 0.85, 0, 0.62, -0.62, M.cushion, lgp); bk.rotation.x = -0.75;
    if (i !== 1) person(0, -0.1, -0.25, 0, 'lounge', lgp);
  });
  PARASOLS.push(parasol(-1.0, -3.6, g)); PARASOLS.push(parasol(7.2, -3.2, g));
  box(2.6, 1.05, 0.7, -4.6, 0.6, -5.6, M.woodD); box(2.7, 0.05, 0.8, -4.6, 1.14, -5.6, M.white); person(-4.6, 0.08, -6.3, 0, 'present');
  [[-11.5, -6.0], [11.5, -6.0], [11.5, 3.0], [-3.0, 5.6]].forEach(function (q) { var pg = grp(q[0], 0.08, q[1], 0, g); box(1.4, 0.6, 1.4, 0, 0.3, 0, M.pot, pg); minitree(0, 0.6, 0, 0.7, pg); });
  // gulchambar chiroqlar (tom terassasi)
  g.updateMatrixWorld(true);
  var poles = [[0, -6.4], [10.6, -6.4], [10.6, 0.6], [0, 0.6]];
  poles.forEach(function (q) { cyl(0.04, 3.0, q[0], 1.58, q[1], M.black); });
  for (var a = 0; a < 4; a++) { var A = poles[a], B = poles[(a + 1) % 4]; festoon(g.localToWorld(new T.Vector3(A[0], 3.05, A[1])), g.localToWorld(new T.Vector3(B[0], 3.05, B[1])), 0.45, 0.35, RF); }
  festoon(g.localToWorld(new T.Vector3(0, 3.05, -6.4)), g.localToWorld(new T.Vector3(10.6, 3.05, 0.6)), 0.6, 0.4, RF);
}
var PARASOLS = [];
function parasol(x, z, par) { var g = grp(x, 0.08, z, 0, par); cyl(0.035, 2.4, 0, 1.2, 0, M.steel, g); var top = grp(0, 2.35, 0, 0, g); var cn = new T.Mesh(new T.ConeGeometry(1.5, 0.55, 8, 1, true), std('#ffffff', 0.9, 0, { map: stripesTex('#E53935', '#f6f1e7'), side: T.DoubleSide })); top.add(cn); cyl(0.3, 0.34, 0, 0.32, 0, std('#d8cdb8', 0.9), g); return top; }
function minitree(x, y, z, s, par) { var g = grp(x, y, z, 0, par); cyl(0.06 * s, 1.2 * s, 0, 0.6 * s, 0, M.bark, g); var cr = grp(0, 0, 0, 0, g); for (var i = 0; i < 3; i++) sph((0.55 - i * 0.08) * s, (i - 1) * 0.2 * s, (1.4 + i * 0.32) * s, ((i % 2) - 0.5) * 0.25 * s, M.leaf[i], cr); TREES.push({ g: cr, ph: x * 3 + z }); return g; }

/* ---------- panoramik lift (sharq tomonda, tashqarida) ---------- */
var LIFT = null;
function lift() {
  CUR = root; var x = 15.4, z = C.z + 3.0, H = NF * FH + 1.4;
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) { box(0.12, H, 0.12, x + q[0] * 1.0, H / 2 - 0.3, z + q[1] * 1.0, M.black); });
  box(2.2, 0.16, 2.2, x, H - 0.25, z, M.black);
  for (var i = 0; i <= NF; i++) box(1.5, 0.14, 1.8, x - 1.4, i * FH - 0.07, z, M.edge);
  var cab = grp(x, 0, z, 0, root); box(1.8, 0.1, 1.8, 0, 0.05, 0, M.slate, cab); box(1.8, 0.12, 1.8, 0, 2.45, 0, M.black, cab); box(1.6, 0.03, 1.6, 0, 2.38, 0, M_ceil, cab);
  var lg = std('#cfe6f7', 0.05, 0.2, { transparent: true, opacity: 0.25, depthWrite: false, side: T.DoubleSide });
  [[0, 0.9, 0], [0, -0.9, 0], [0.9, 0, Math.PI / 2]].forEach(function (q) { var m = plane(1.8, 2.3, q[0], 1.25, q[1], q[2], lg, cab); m.renderOrder = 3; });
  person(0.1, 0.1, -0.1, -Math.PI / 2, 'idle', cab);
  LIFT = { cab: cab, y: 0, target: 0, wait: 3 };
}

/* ---------- tashqi muhit ---------- */
var TREES = [];
function tree(x, z, s) {
  var g = grp(x, GND, z, 0, root); cyl(0.12 * s, 2.6 * s, 0, 1.3 * s, 0, M.bark, g); var cr = grp(0, 0, 0, 0, g), r = rnd(Math.floor(x * 7 + z * 13 + 500));
  for (var i = 0; i < 5; i++) { var ic = new T.Mesh(new T.IcosahedronGeometry((0.9 + r() * 0.5) * s, 1), M.leaf[i % 4]); ic.position.set((r() - 0.5) * 1.5 * s, (2.8 + r() * 1.3) * s, (r() - 0.5) * 1.5 * s); ic.scale.y = 0.85; cr.add(ic); }
  TREES.push({ g: cr, ph: x * 0.7 + z * 0.3 }); shadowBlob(x - 0.8, z - 0.8, 3.6 * s, GND + 0.01);
}
function cypress(x, z, s, y0) { var g = grp(x, y0 == null ? GND : y0, z, 0, root); cyl(0.08, 0.6, 0, 0.3, 0, M.bark, g); var cr = grp(0, 0, 0, 0, g); var cn = new T.Mesh(new T.ConeGeometry(0.75 * s, 4.2 * s, 10), M.cypress); cn.position.y = 0.4 + 2.1 * s; cr.add(cn); TREES.push({ g: cr, ph: x + z }); }
function shadowBlob(x, z, s, y, rect, sx, sz) { var m = new T.Mesh(G.plane, rect ? M_shadowRect : M_shadowRound); m.rotation.x = -Math.PI / 2; m.scale.set(sx || s, sz || s, 1); m.position.set(x, y, z); m.renderOrder = 1; root.add(m); return m; }
function bench(x, z, ry, y0) { var g = grp(x, y0 == null ? GY : y0, z, ry, root); box(1.8, 0.06, 0.46, 0, 0.45, 0, M.wood, g); box(1.8, 0.36, 0.05, 0, 0.72, -0.22, M.wood, g); box(0.07, 0.45, 0.42, -0.78, 0.22, 0, M.black, g); box(0.07, 0.45, 0.42, 0.78, 0.22, 0, M.black, g); return g; }

// yo'lak: tepasi + yon devorchalari bo'lgan lenta
function ribbon(pts, w, mat) {
  var curve = new T.CatmullRomCurve3(pts.map(function (q) { return new T.Vector3(q[0], GY, q[1]); }), false, 'centripetal');
  var len = curve.getLength(), n = Math.max(6, Math.ceil(len / 0.5)), pos = [], uv = [], idx = [];
  for (var i = 0; i <= n; i++) {
    var u = i / n, p = curve.getPointAt(u), tg = curve.getTangentAt(u), nx = -tg.z, nz = tg.x, l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l;
    var lx = p.x + nx * w / 2, lz = p.z + nz * w / 2, rx = p.x - nx * w / 2, rz = p.z - nz * w / 2, v = u * len / 3.2;
    pos.push(lx, GY, lz, rx, GY, rz, lx, GY, lz, lx, GND, lz, rx, GY, rz, rx, GND, rz); uv.push(0, v, 1, v, 0, v, 0, v, 1, v, 1, v);
  }
  for (i = 0; i < n; i++) { var a = i * 6, b = a + 6; idx.push(a, b, a + 1, a + 1, b, b + 1, a + 2, b + 2, a + 3, a + 3, b + 2, b + 3, a + 4, b + 4, a + 5, a + 5, b + 4, b + 5); }
  var geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  var m = new T.Mesh(geo, mat); root.add(m);
  return { curve: curve, len: len, w: w };
}

/* chiroqlar: bollard, ustun chiroq, gulchambar lampochkalari (instanced, to'lqinli yoqilish) */
var BOLL = [], POSTS = [], BULBS = [], WIRES = [], RF = { b: [], w: [] };
function bollardsAlong(rb, every, off) {
  for (var d = 1.2, s = 1; d < rb.len - 0.6; d += every, s = -s) {
    var u = d / rb.len, p = rb.curve.getPointAt(u), tg = rb.curve.getTangentAt(u), nx = -tg.z, nz = tg.x, l = Math.hypot(nx, nz) || 1;
    BOLL.push(new T.Vector3(p.x + nx / l * (rb.w / 2 + off) * s, GND, p.z + nz / l * (rb.w / 2 + off) * s));
  }
}
function festoon(A, B, sag, step, tgt) {
  var bl = tgt ? tgt.b : BULBS, wl = tgt ? tgt.w : WIRES;
  var len = A.distanceTo(B), n = Math.max(3, Math.round(len / (step || 0.5))), prev = null;
  for (var i = 0; i <= n; i++) {
    var s = i / n, p = new T.Vector3().lerpVectors(A, B, s); p.y -= sag * 4 * s * (1 - s);
    if (prev) wl.push(prev.x, prev.y, prev.z, p.x, p.y, p.z);
    prev = p.clone(); if (i > 0 && i < n) bl.push(p.clone().add(new T.Vector3(0, -0.06, 0)));
  }
}
var LIGHTS = [];
function ground() {
  CUR = root;
  // bino maydoni
  var pz = box(40, 0.3, 28, 0, -0.2, C.z, M.plaza); M.plaza.map.repeat.set(40 / 3.2, 28 / 3.2);
  shadowBlob(C.x - 2.2, C.z - 3.2, 1, -0.03, true, 40, 30);
  // markaziy favvora maydoni
  var cp = cyl(4.6, 0.3, 0, -0.2, -21, M.plazaC); cp.geometry = new T.CylinderGeometry(1, 1, 1, 48);
  var basin = cyl(2.4, 0.55, 0, 0.18, -21, M.stone); basin.geometry = new T.CylinderGeometry(1, 1, 1, 40);
  var wt = flat(4.4, 4.4, 0, 0.46, -21, M.water); wt.geometry = new T.CircleGeometry(0.5, 40); wt.rotation.x = -Math.PI / 2; WATER = wt;
  cyl(0.26, 1.2, 0, 0.9, -21, M.stone); var bw = cyl(0.85, 0.16, 0, 1.5, -21, M.stone); bw.geometry = new T.CylinderGeometry(1, 0.7, 1, 32);
  fountain(0, 1.6, -21);
  LIGHTS.push(pl(0, 1.0, -21, 0xbfe6ff, 14, 12));
  // yo'laklar
  var A = ribbon([[-3.6, -7.5], [-3.9, -11.5], [-3.4, -15.2], [-2.5, -17.0]], 2.4, M.paving);
  var B = ribbon([[3.6, -7.5], [3.9, -11.5], [3.4, -15.2], [2.5, -17.0]], 2.4, M.paving);
  var P = ribbon([[0, -25.2], [0, -29.5], [0, -33.4]], 4.2, M.paving);
  var GW = ribbon([[-4.4, -21.4], [-7.5, -20.6], [-10.2, -21.6], [-11.4, -22.0]], 2.0, M.paving);
  var GE = ribbon([[4.4, -21.4], [7.5, -20.6], [10.2, -21.6], [11.4, -22.0]], 2.0, M.paving);
  var SW = ribbon([[-14, -24.6], [-13.6, -28.5], [-13.0, -33.4]], 2.0, M.paving);
  var SE = ribbon([[14, -24.6], [13.6, -28.5], [13.0, -33.4]], 2.0, M.paving);
  var LW = ribbon([[-16.6, -22.6], [-19.5, -25.5], [-22.0, -28.0]], 1.8, M.paving);
  [A, B, GW, GE, SW, SE, LW].forEach(function (r) { bollardsAlong(r, 3.4, 0.3); });
  // asosiy xiyobon: ustun chiroqlar + gulchambar
  var postZ = [-25.8, -28.4, -31.0, -33.3];
  postZ.forEach(function (z) { [-2.6, 2.6].forEach(function (x) { POSTS.push(new T.Vector3(x, GY, z)); }); });
  for (var i = 0; i < postZ.length; i++) {
    festoon(new T.Vector3(-2.6, 4.0, postZ[i]), new T.Vector3(2.6, 4.0, postZ[i]), 0.5, 0.45);
    if (i < postZ.length - 1) { festoon(new T.Vector3(-2.6, 4.0, postZ[i]), new T.Vector3(2.6, 4.0, postZ[i + 1]), 0.7, 0.5); festoon(new T.Vector3(2.6, 4.0, postZ[i]), new T.Vector3(-2.6, 4.0, postZ[i + 1]), 0.7, 0.5); }
  }
  [[-9.5, -10], [9.5, -10], [-7.5, -17.5], [7.5, -17.5]].forEach(function (q) { POSTS.push(new T.Vector3(q[0], GND, q[1])); });
  // o'rindiqlar va gulzorlar
  [[-3.5, -27.1, Math.PI / 2], [3.5, -27.1, -Math.PI / 2], [-3.5, -32.0, Math.PI / 2], [3.5, -32.0, -Math.PI / 2], [-4.2, -18.0, 2.5], [4.2, -18.0, -2.5]].forEach(function (q) { bench(q[0], q[1], q[2], GND); });
  flowerBed(-5.2, -29.4, 1.2, 8.2); flowerBed(5.2, -29.4, 1.2, 8.2); flowerBed(-6.2, -12.8, 2.0, 3.0); flowerBed(6.2, -12.8, 2.0, 3.0);
  person(-3.5, GND, -27.0, Math.PI / 2, 'read', root);
  // ko'chadagi yuruvchilar
  walker([[-3.6, -8.0], [-3.9, -11.5], [-3.4, -15.2], [-3.6, -19.0], [-2.9, -23.6], [-0.9, -25.6], [-0.9, -30.0], [-0.7, -34.5], [-0.6, -37.6], [-0.36, -41.0, 0]], root, { speed: 1.15, pause: [3, 6] });
  walker([[3.6, -8.0], [3.9, -11.5], [3.4, -15.2], [3.6, -19.0], [2.9, -23.6], [0.9, -25.6], [0.9, -30.0], [0.6, -34.5], [0.0, -37.6], [-0.2, -40.4, 0]], root, { speed: 1.0, u0: 0.5, pause: [4, 8] });
  walker([[-4.2, -20.4], [-7.5, -20.6], [-10.2, -21.6], [-11.6, -22.0], [-12.6, -22.2, -0.03]], root, { speed: 0.9, pause: [5, 9] });
  walker([[13.0, -22.0, -0.03], [14.0, -24.8], [13.6, -28.5], [13.0, -33.6], [11.5, -37.2], [9.0, -38.9]], root, { speed: 1.05, u0: 0.3 });
  walker([[-16.6, -22.6], [-19.5, -25.5], [-22.0, -28.0]], root, { speed: 0.8, pause: [4, 7] });
  var ring = []; for (var a = 0; a < 12; a++) ring.push([Math.cos(a / 12 * 6.283) * 3.4, -21 + Math.sin(a / 12 * 6.283) * 3.4]);
  walker(ring, root, { loop: true, speed: 0.75, shirt: '#29A9EB' }); person(3.5, GND, -32.0, -Math.PI / 2, 'talk', root);
  // to'siq butalar (bino maydoni oldida, yo'laklar uchun bo'shliq)
  [[-18.2, -14.8], [-11.6, -3.4], [3.4, 11.6], [14.8, 18.2]].forEach(function (q) { var w = q[1] - q[0]; box(w, 0.7, 0.7, (q[0] + q[1]) / 2, 0.3, -33.75, M.hedge); });
  // besedkalar
  gazebo(-14, -22, 0); gazebo(14, -22, Math.PI);
  // dam olish maydonchasi (g'arb)
  lounge(-24.5, -30.5);
  // media ustunlari
  pylon(-9.6, -36.2, 0.32, S_IG, M_pylIG); pylon(9.6, -36.2, -0.32, S_TG, M_pylTG);
  // daraxtlar
  [[-9.5, -27.5, 1.1], [9.5, -27.5, 1.15], [-20, -16, 1.3], [20.5, -15.5, 1.25], [-21, -41, 1.3], [22, -41.5, 1.35], [-20.5, -56, 1.4], [21.5, -56, 1.3], [-28, -22, 1.4], [28, -26, 1.35], [-27, -38, 1.2], [27.5, -36, 1.25], [0, -64, 1.5], [-11, -63, 1.3], [11, -63.5, 1.35]].forEach(function (q) { tree(q[0], q[1], q[2]); });
  [[-6.6, -34.6], [6.6, -34.6], [-17.5, -35], [17.5, -35], [-18.2, -45], [-18.2, -52], [18.2, -50], [18.2, -57]].forEach(function (q) { cypress(q[0], q[1], 1, q[1] < -34 ? GY : GND); });
  LIGHTS.push(pl(0.0, 3.0, -38.0, 0xffcf8a, 30, 14));
}
var WATER = null, JETS = null;
function fountain(x, y, z) {
  var n = 260, pos = new Float32Array(n * 3), meta = [];
  for (var i = 0; i < n; i++) meta.push({ a: Math.random() * 6.283, life: 0.9 + Math.random() * 0.5, t0: Math.random(), vr: 0.9 + Math.random() * 0.5, vy: 3.0 + Math.random() * 0.8, center: i < 50 });
  var geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
  var pts = new T.Points(geo, new T.PointsMaterial({ color: col('#d8f1ff'), size: 0.09, transparent: true, opacity: 0.85, depthWrite: false }));
  pts.position.set(x, y, z); pts.frustumCulled = false; root.add(pts);
  JETS = { pts: pts, pos: pos, meta: meta };
}
function flowerBed(x, z, w, d) {
  box(w, 0.32, d, x, GND + 0.16, z, M.woodD); box(w - 0.12, 0.04, d - 0.12, x, GND + 0.33, z, std('#4b3a2a', 1));
  var n = Math.floor(w * d * 9), im = new T.InstancedMesh(G.sph, std('#ffffff', 0.8), n), r = rnd(Math.floor(x * 31 + z * 17 + 400)), pal = ['#E53935', '#FFB300', '#EC407A', '#f6f1e4', '#7E57C2', '#FF7043'].map(col);
  for (var i = 0; i < n; i++) { finDummy.position.set(x + (r() - 0.5) * (w - 0.25), GND + 0.38 + r() * 0.12, z + (r() - 0.5) * (d - 0.25)); finDummy.scale.setScalar(0.06 + r() * 0.05); finDummy.updateMatrix(); im.setMatrixAt(i, finDummy.matrix); im.setColorAt(i, pal[Math.floor(r() * pal.length)]); }
  root.add(im);
}
var LANTERNS = [];
function gazebo(x, z, ry) {
  var g = grp(x, GND, z, ry, root), R = 3.0;
  var fl = cyl(R, 0.3, 0, 0.15, 0, M.deck, g); fl.geometry = new T.CylinderGeometry(1, 1, 1, 6);
  for (var k = 0; k < 6; k++) { var a = Math.PI / 6 + k * Math.PI / 3; cyl(0.09, 2.6, Math.cos(a) * (R - 0.25), 1.6, Math.sin(a) * (R - 0.25), M.woodD, g); }
  var fas = cyl(R + 0.05, 0.2, 0, 2.95, 0, M.woodD, g); fas.geometry = new T.CylinderGeometry(1, 1, 1, 6);
  var rf = new T.Mesh(new T.ConeGeometry(R + 0.45, 1.5, 6), M.slate); rf.position.y = 3.8; g.add(rf);
  sph(0.12, 0, 4.6, 0, M.black, g);
  for (var s = 1; s < 6; s++) {
    var m = s * Math.PI / 3, bx = Math.cos(m) * (R * 0.866 - 0.45), bz = Math.sin(m) * (R * 0.866 - 0.45);
    var bg = grp(bx, 0.3, bz, Math.atan2(-bx, -bz), g); box(2.2, 0.06, 0.45, 0, 0.44, 0, M.wood, bg); box(2.2, 0.4, 0.05, 0, 0.7, -0.22, M.wood, bg); box(2.0, 0.42, 0.06, 0, 0.2, 0.1, M.woodD, bg);
  }
  cyl(0.6, 0.05, 0, 1.08, 0, M.wood, g); cyl(0.06, 0.75, 0, 0.68, 0, M.black, g);
  cyl(0.01, 0.55, 0, 2.6, 0, M.black, g); LANTERNS.push(sph(0.2, 0, 2.25, 0, M_lantern, g));
  var seats = ry === 0 ? [[2, 'talk'], [4, 'talk']] : [[3, 'read']];
  seats.forEach(function (q) { var m = q[0] * Math.PI / 3, px = Math.cos(m) * (R * 0.866 - 0.45), pz = Math.sin(m) * (R * 0.866 - 0.45); person(px, 0.3, pz, Math.atan2(-px, -pz), q[1], g); });
  g.updateMatrixWorld(true);
  for (var e = 0; e < 6; e++) { var a1 = Math.PI / 6 + e * Math.PI / 3, a2 = a1 + Math.PI / 3; festoon(g.localToWorld(new T.Vector3(Math.cos(a1) * (R + 0.08), 2.86, Math.sin(a1) * (R + 0.08))), g.localToWorld(new T.Vector3(Math.cos(a2) * (R + 0.08), 2.86, Math.sin(a2) * (R + 0.08))), 0.22, 0.4); }
  LIGHTS.push(pl(x, 2.1, z, 0xffc47a, 16, 10));
  shadowBlob(x - 0.8, z - 0.9, 8, GND + 0.012);
}
function lounge(x, z) {
  var g = grp(x, GND, z, 0.25, root); box(8, 0.25, 6, 0, 0.12, 0, M.deck, g);
  [[-2.4, 0.6], [-0.8, 0.6], [0.8, 0.6]].forEach(function (q, i) { var l = grp(q[0], 0.25, q[1], Math.PI, g); box(0.72, 0.28, 1.9, 0, 0.18, 0, M.white, l); box(0.66, 0.08, 1.2, 0, 0.36, 0.3, M.cushion, l); var bk = box(0.66, 0.08, 0.85, 0, 0.62, -0.62, M.cushion, l); bk.rotation.x = -0.75; if (i !== 2) person(0, -0.1, -0.25, 0, 'lounge', l); });
  PARASOLS.push(parasol(-1.6, -1.2, g)); PARASOLS.push(parasol(2.6, 1.2, g));
  [[2.2, -1.6, '#E53935'], [3.2, -1.0, '#29A9EB'], [1.2, -0.9, '#FFB300']].forEach(function (q) { var b = sph(1, q[0], 0.55, q[1], std(q[2], 0.95), g); b.scale.set(0.5, 0.32, 0.5); });
  person(3.2, 0.25, -0.75, -2.2, 'lounge', g);
  shadowBlob(x, z, 9, GND + 0.01);
}
function pylon(x, z, ry, scr, labelMat) {
  var g = grp(x, GY, z, ry, root); box(3.5, 7.6, 0.55, 0, 3.8, 0, M.graphite, g);
  plane(3.1, 5.4, 0, 4.4, 0.28, 0, scr.mat, g); plane(3.1, 0.78, 0, 1.15, 0.28, 0, labelMat, g);
  plane(3.5, 0.08, 0, 7.55, 0.281, 0, M_led, g); plane(3.5, 0.08, 0, 0.05, 0.281, 0, M_led, g);
  shadowBlob(x - 0.6, z - 0.8, 1, GY + 0.005, true, 6, 3);
}
function pl(x, y, z, c, intensity, dist) { var l = new T.PointLight(c, 0, dist, 2); l.position.set(x, y, z); l.userData.max = intensity; root.add(l); return l; }

/* ---------- qurish ---------- */
floor0(); floor1(); floor2(); floor3(); roof(); lift(); ground();
CUR = root;
// instanced chiroqlar
var bollBody = new T.InstancedMesh(G.cyl, M.black, BOLL.length), bollCap = new T.InstancedMesh(G.cyl, basic('#ffffff'), BOLL.length);
BOLL.forEach(function (p, i) { finDummy.position.set(p.x, GND + 0.33, p.z); finDummy.scale.set(0.07, 0.66, 0.07); finDummy.updateMatrix(); bollBody.setMatrixAt(i, finDummy.matrix); finDummy.position.y = GND + 0.7; finDummy.scale.set(0.075, 0.1, 0.075); finDummy.updateMatrix(); bollCap.setMatrixAt(i, finDummy.matrix); bollCap.setColorAt(i, new T.Color(1, 1, 1)); });
root.add(bollBody); root.add(bollCap);
var postPole = new T.InstancedMesh(G.cyl, M.black, POSTS.length), postHead = new T.InstancedMesh(G.cyl, basic('#ffffff'), POSTS.length);
POSTS.forEach(function (p, i) { finDummy.position.set(p.x, p.y + 2.1, p.z); finDummy.scale.set(0.06, 4.2, 0.06); finDummy.updateMatrix(); postPole.setMatrixAt(i, finDummy.matrix); finDummy.position.y = p.y + 4.2; finDummy.scale.set(0.3, 0.09, 0.3); finDummy.updateMatrix(); postHead.setMatrixAt(i, finDummy.matrix); postHead.setColorAt(i, new T.Color(1, 1, 1)); });
root.add(postPole); root.add(postHead);
var bulbs = new T.InstancedMesh(G.bulb, basic('#ffffff'), BULBS.length);
BULBS.forEach(function (p, i) { finDummy.position.copy(p); finDummy.scale.setScalar(0.055); finDummy.updateMatrix(); bulbs.setMatrixAt(i, finDummy.matrix); bulbs.setColorAt(i, new T.Color(1, 1, 1)); });
root.add(bulbs);
var wg = new T.BufferGeometry(); wg.setAttribute('position', new T.Float32BufferAttribute(WIRES, 3)); root.add(new T.LineSegments(wg, new T.LineBasicMaterial({ color: 0x222222 })));
var rfx = new T.Group(); root.add(rfx);
var rbulbs = new T.InstancedMesh(G.bulb, basic('#ffffff'), RF.b.length);
RF.b.forEach(function (p, i) { finDummy.position.copy(p); finDummy.scale.setScalar(0.055); finDummy.updateMatrix(); rbulbs.setMatrixAt(i, finDummy.matrix); rbulbs.setColorAt(i, new T.Color(1, 1, 1)); });
rfx.add(rbulbs); var rwg = new T.BufferGeometry(); rwg.setAttribute('position', new T.Float32BufferAttribute(RF.w, 3)); rfx.add(new T.LineSegments(rwg, new T.LineBasicMaterial({ color: 0x222222 })));
// to'lqin tartibi: Promtis'dan Olmaliq tomonga (z bo'yicha)
function waveW(p) { return clamp((-p.z - 7) / 50, 0, 1); }
var bollW = BOLL.map(waveW), postW = POSTS.map(waveW), bulbW = BULBS.map(waveW);
// shisha yuzalar oldinroq chizilmasin
root.traverse(function (o) { if (o.isMesh) o.matrixAutoUpdate = true; });

/* ---------- UI: tugmalar, qavat yorliqlari ---------- */
var st = document.createElement('style');
st.textContent = '#olmTabs button.on{background:#E53935;border-color:#E53935;color:#fff}#olmTabs .of{display:none}body.olm #olmTabs .of{display:inline-block}' +
  '#olmInfo{display:none;position:absolute;left:12px;top:12px;background:rgba(14,17,23,.86);border:1px solid #2a3140;border-left:5px solid #E53935;border-radius:10px;padding:7px 14px;font-weight:700;pointer-events:none;color:#fff}' +
  '.olmfl{border-left-color:var(--c)!important}#olmGo{position:absolute;left:0;top:0;pointer-events:auto;cursor:pointer;background:#E53935;color:#fff;font-weight:800;border-radius:20px;padding:5px 12px;font-size:13px;box-shadow:0 4px 16px rgba(0,0,0,.35);white-space:nowrap;display:none;will-change:transform}';
document.head.appendChild(st);
var tabs = document.createElement('div'); tabs.className = 'grp'; tabs.id = 'olmTabs';
tabs.innerHTML = '<button data-o="olm">Olmaliq</button><button class="of" data-o="0">1</button><button class="of" data-o="1">2</button><button class="of" data-o="2">3</button><button class="of" data-o="3">4</button><button data-o="camp">Kampus</button>';
var hdr = document.querySelector('header'), looksEl = $('looks'); if (hdr) { if (looksEl) hdr.insertBefore(tabs, looksEl); else hdr.appendChild(tabs); }
var info = document.createElement('div'); info.id = 'olmInfo'; var stage = $('stage'); if (stage) stage.appendChild(info);
var tagsEl = $('tags') || stage;
var go = document.createElement('div'); go.id = 'olmGo'; go.textContent = 'Olmaliq binosi →'; if (tagsEl) tagsEl.appendChild(go);
var OLABELS = FLOORS.map(function (F, i) {
  var el = document.createElement('div'); el.className = 'fl olmfl'; el.style.setProperty('--c', F.accent); el.innerHTML = '<b>' + F.n + '-qavat</b><span> · ' + F.title + '</span>';
  el.style.display = 'none'; el.addEventListener('click', function (e) { e.stopPropagation(); enter(i); }); if (tagsEl) tagsEl.appendChild(el);
  return { el: el, p: new T.Vector3() };
});
FLG.slice(0, NF).forEach(function (g, i) { g.updateMatrixWorld(true); g.localToWorld(OLABELS[i].p.set(HW + 0.6, 1.8, HD + 0.4)); });
var GO_P = new T.Vector3(); ROOF.updateMatrixWorld(true); ROOF.localToWorld(GO_P.set(-6.4, 6.2, 1.2));
tabs.addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('button') : null; if (!b) return; var v = b.getAttribute('data-o'); if (v === 'olm') enter(-1); else if (v === 'camp') enter('camp'); else enter(parseInt(v, 10)); });
go.addEventListener('click', function (e) { e.stopPropagation(); enter(-1); });
document.querySelectorAll('#tabs button').forEach(function (b) { b.addEventListener('click', function () { exit(); }); });

/* ---------- kamera va rejimlar ---------- */
var mode = null, ofl = -1, fly = null, mainView = 'bino', pendingHash = /olmaliq/.test(location.hash), skipBusy = 0;
function poseFloor(f) { var asp = camera.aspect, Dd = Math.max(30, 44 / asp), tgt = new T.Vector3(C.x, f * FH + 1.2, C.z + 0.6), dir = new T.Vector3(0.12, 0.62, 0.78).normalize(); if (asp < 1) dir.set(0.05, 0.85, 0.52).normalize(); return { p: tgt.clone().addScaledVector(dir, Dd), t: tgt }; }
function poseOlm() { var asp = camera.aspect, Dd = Math.max(54, 52 / asp), tgt = new T.Vector3(C.x, 8.5, C.z + 1), dir = new T.Vector3(0.55, 0.3, 0.78).normalize(); return { p: tgt.clone().addScaledVector(dir, Dd), t: tgt }; }
function poseCamp() { var asp = camera.aspect, Dd = Math.max(92, 84 / asp), tgt = new T.Vector3(0, 4, -22), dir = new T.Vector3(0.74, 0.5, 0.45).normalize(); return { p: tgt.clone().addScaledVector(dir, Dd), t: tgt }; }
function startFly(o, dur) { fly = { t: 0, dur: dur || 1.5, p0: camera.position.clone(), t0: controls.target.clone(), p1: o.p, t1: o.t }; controls.enabled = false; }
function enter(v, instant) {
  if (mainView !== 'bino' && O.setView) { O.setView('bino', true); mainView = 'bino'; }
  skipBusy = 2;
  if (v === 'camp') { mode = 'camp'; ofl = -1; } else { mode = 'olm'; ofl = v; }
  document.body.classList.toggle('olm', mode === 'olm');
  var o = mode === 'camp' ? poseCamp() : ofl < 0 ? poseOlm() : poseFloor(ofl);
  applyVis(); if (instant) { fly = null; camera.position.copy(o.p); controls.target.copy(o.t); controls.enabled = true; controls.update(); } else startFly(o, 1.6); updateUI();
}
function exit() { if (!mode) return; mode = null; ofl = -1; fly = null; controls.enabled = true; document.body.classList.remove('olm'); applyVis(); updateUI(); }
function applyVis() { for (var i = 0; i < NF; i++) { FLG[i].visible = !(mode === 'olm' && ofl >= 0 && i > ofl); CEIL[i].visible = !(mode === 'olm' && ofl === i); FINS[i].visible = !(mode === 'olm' && ofl === i); } ROOF.visible = !(mode === 'olm' && ofl >= 0); rfx.visible = ROOF.visible; LIFT.cab.visible = true; }
function updateUI() {
  tabs.querySelectorAll('button').forEach(function (b) { var v = b.getAttribute('data-o'); b.classList.toggle('on', (v === 'olm' && mode === 'olm' && ofl < 0) || (v === 'camp' && mode === 'camp') || (mode === 'olm' && String(ofl) === v)); });
  if (mode) document.querySelectorAll('#tabs button').forEach(function (b) { b.classList.remove('on'); });
  if (mode === 'olm') { info.style.display = 'block'; info.textContent = ofl < 0 ? 'Olmaliq media markazi · 4 qavat' : 'Olmaliq · ' + FLOORS[ofl].n + '-qavat · ' + FLOORS[ofl].title; info.style.borderLeftColor = ofl < 0 ? RED : FLOORS[ofl].accent; var fi = $('floorinfo'); if (fi) fi.style.display = 'none'; }
  else if (mode === 'camp') { info.style.display = 'block'; info.textContent = 'Kampus · Promtis HQ + Olmaliq'; info.style.borderLeftColor = '#FFD50A'; }
  else info.style.display = 'none';
}

/* ---------- kun/tun ---------- */
var look = null, L = 0, Ltarget = 0;
var cDay = col('#c9c2b6'), cNight = col('#ffcf8a').multiplyScalar(2.2), cBulbD = col('#e9e2d4'), cBulbN = col('#ffd27a').multiplyScalar(2.6), tmpC = new T.Color();
var ceilD = col('#dedad2'), ceilN = col('#fff1d8').multiplyScalar(1.6), lanD = col('#e8dcc4'), lanN = col('#ffc46a').multiplyScalar(2.6);
function onLook(k) { look = k; Ltarget = k === 'night' ? 1 : 0; MATS.forEach(function (m) { m.envMapIntensity = k === 'night' ? 0.12 : 0.8; }); }

/* ---------- har kadr ---------- */
var t = 0, _p = new T.Vector3(), lastLabelsVis = false;
window.__olmaliqTick = function (dt, curLook, view, mainBusy) {
  t += dt; mainView = view;
  if (curLook !== look) onLook(curLook);
  if (mainBusy && mode && skipBusy <= 0) exit();
  if (skipBusy > 0) skipBusy--;
  root.visible = view === 'bino';
  if (pendingHash && $('load') && $('load').style.display === 'none') { pendingHash = false; enter(/kampus|camp/.test(location.hash) ? 'camp' : -1); }
  var reset = false;
  if (fly) {
    fly.t += dt / fly.dur; var e = ease(Math.min(1, fly.t));
    camera.position.lerpVectors(fly.p0, fly.p1, e); controls.target.lerpVectors(fly.t0, fly.t1, e); reset = true;
    if (fly.t >= 1) { fly = null; controls.enabled = true; }
  }
  if (!root.visible) { hideLabels(); return reset; }
  // kun/tun silliq o'tish (to'lqin: chiroqlar Promtis'dan Olmaliq tomonga ketma-ket yonadi)
  L += clamp(Ltarget - L, -dt / 3.0, dt / 3.0);
  var night = L > 0.01;
  M_led.map.offset.x -= dt * (0.15 + 0.35 * L);
  M_led.color.setRGB(0.25 + 1.6 * L, 0.25 + 1.6 * L, 0.25 + 1.6 * L);
  M_ceil.color.copy(ceilD).lerp(ceilN, L); M_soft.color.copy(ceilD).lerp(ceilN, L * 0.9);
  M_sign.color.setScalar(0.92 + 0.6 * L); M_canopy.color.setScalar(0.9 + 0.7 * L); M_logoWall.color.setScalar(0.95 + 0.25 * L);
  M_lantern.color.copy(lanD).lerp(lanN, L * (0.9 + 0.1 * Math.sin(t * 7.3) * Math.sin(t * 3.1)));
  M.water.emissiveIntensity = L * 0.9; if (WATER) M.water.map.rotation = t * 0.05;
  SCREENS.forEach(function (s) { s.mat.color.setScalar(0.85 + 0.45 * L); });
  var gop = 0.34 - 0.14 * L;
  for (var i = 0; i < NF; i++) { var tgt = mode === 'olm' && ofl === i ? 0 : gop; GLASS[i].opacity += (tgt - GLASS[i].opacity) * Math.min(1, dt * 6); FRONT[i].visible = GLASS[i].opacity > 0.02; }
  LIGHTS.forEach(function (l) { l.intensity = l.userData.max * L; });
  // chiroqlar to'lqini va "nafas olishi"
  function lampOn(w) { return sstep(w * 0.55, w * 0.55 + 0.45, L); }
  for (i = 0; i < BOLL.length; i++) { var on = lampOn(bollW[i]), br = on * (0.85 + 0.15 * Math.sin(t * 1.6 - bollW[i] * 14)); bollCap.setColorAt(i, tmpC.copy(cDay).lerp(cNight, br)); }
  bollCap.instanceColor.needsUpdate = true;
  for (i = 0; i < POSTS.length; i++) { var on2 = lampOn(postW[i]); postHead.setColorAt(i, tmpC.copy(cDay).lerp(cNight, on2 * (0.9 + 0.1 * Math.sin(t * 1.2 - postW[i] * 10)))); }
  postHead.instanceColor.needsUpdate = true;
  for (i = 0; i < BULBS.length; i++) { var on3 = lampOn(bulbW[i]), tw = 0.72 + 0.28 * Math.sin(t * 3.2 + i * 1.7) * Math.sin(t * 1.3 + i * 0.37); bulbs.setColorAt(i, tmpC.copy(cBulbD).lerp(cBulbN, on3 * tw)); }
  bulbs.instanceColor.needsUpdate = true;
  var onR = sstep(0.5, 1, L); for (i = 0; i < RF.b.length; i++) { var tw2 = 0.72 + 0.28 * Math.sin(t * 2.7 + i * 2.1) * Math.sin(t * 1.1 + i * 0.5); rbulbs.setColorAt(i, tmpC.copy(cBulbD).lerp(cBulbN, onR * tw2)); }
  rbulbs.instanceColor.needsUpdate = true;
  FLOORMAT.forEach(function (m) { m.emissiveIntensity = L * 0.32; });
  // logotip: radio to'lqinlari
  RINGS.forEach(function (r, k) { var p = (t * 0.42 + k / 3) % 1; r.scale.setScalar(0.85 + p * 2.3); r.material.opacity = (1 - p) * (0.45 + 0.4 * L); r.material.color.setRGB(1 + 1.5 * L, 0.3 + 0.2 * L, 0.28 + 0.2 * L); });
  if (DOT) DOT.material.emissiveIntensity = (0.4 + 1.6 * L) * (0.75 + 0.25 * Math.sin(t * 2.6));
  if (ONAIR) ONAIR.material.color.setScalar(Math.sin(t * 3) > -0.3 ? 0.9 + 0.8 * L : 0.25);
  RECS.forEach(function (r) { r.visible = Math.sin(t * 4) > 0; });
  // favvora
  if (JETS) {
    for (i = 0; i < JETS.meta.length; i++) {
      var m = JETS.meta[i], tt = ((t / m.life + m.t0) % 1) * m.life, x, y, z;
      if (m.center) { x = Math.cos(m.a) * 0.05; z = Math.sin(m.a) * 0.05; y = m.vy * 1.25 * tt - 4.9 * tt * tt; }
      else { var rr2 = 0.75 + m.vr * tt; x = Math.cos(m.a) * rr2; z = Math.sin(m.a) * rr2; y = (m.vy * 0.45) * tt - 4.9 * tt * tt; }
      JETS.pos[i * 3] = x; JETS.pos[i * 3 + 1] = Math.max(-1.12, y); JETS.pos[i * 3 + 2] = z;
    }
    JETS.pts.geometry.attributes.position.needsUpdate = true;
  }
  // daraxt va soyabonlar shamolda
  TREES.forEach(function (tr) { tr.g.rotation.z = 0.025 * Math.sin(t * 0.9 + tr.ph); tr.g.rotation.x = 0.015 * Math.sin(t * 0.7 + tr.ph * 1.3); });
  PARASOLS.forEach(function (p, k) { p.rotation.z = 0.03 * Math.sin(t * 1.4 + k); });
  // lift
  if (LIFT) {
    if (LIFT.wait > 0) LIFT.wait -= dt;
    else { var dy = LIFT.target - LIFT.y; if (Math.abs(dy) < 0.02) { LIFT.y = LIFT.target; LIFT.wait = 3 + Math.random() * 3; var nt; do { nt = Math.floor(Math.random() * (NF + 1)) * FH; } while (nt === LIFT.target); LIFT.target = nt; } else LIFT.y += Math.sign(dy) * Math.min(Math.abs(dy), dt * 1.4); }
    LIFT.cab.position.y = LIFT.y;
  }
  // odamlar
  WALKERS.forEach(function (w) { stepWalker(w, dt); });
  PEOPLE.forEach(function (p) { if (p.g.parent && p.g.parent.visible !== false) animPerson(p, t); });
  // eshik: yaqin kelgan odamga ochiladi
  if (DOOR) {
    var near = 0; WALKERS.forEach(function (w) { w.p.g.getWorldPosition(_p); if (Math.hypot(_p.x - DOOR.world.x, _p.z - DOOR.world.z) < 2.6) near = 1; });
    DOOR.a += clamp(near - DOOR.a, -dt * 1.5, dt * 1.5); var o = ease(DOOR.a) * 1.4; DOOR.l.position.x = -0.78 - o; DOOR.r.position.x = 0.78 + o;
  }
  // ekranlar (faqat yaqinda bo'lsa yangilanadi)
  var camD = camera.position.distanceTo(_p.set(C.x, 6, C.z));
  if (camD < 140) SCREENS.forEach(function (s) { s.acc += dt; if (s.acc >= s.period) { s.acc = 0; s.t += s.period; s.draw(s.g, s.t, s.w, s.h); s.tex.needsUpdate = true; } });
  projectLabels();
  return reset;
};
function hideLabels() { OLABELS.forEach(function (l) { l.el.style.display = 'none'; }); go.style.display = 'none'; }
var _pv = new T.Vector3();
function projectLabels() {
  var w = canvasEl.clientWidth, h = canvasEl.clientHeight, showFl = mode === 'olm' && ofl < 0 && !fly;
  OLABELS.forEach(function (l) {
    var vis = showFl; if (vis) { _pv.copy(l.p).project(camera); vis = _pv.z < 1 && _pv.z > -1; }
    l.el.style.display = vis ? 'block' : 'none';
    if (vis) l.el.style.transform = 'translate(' + Math.round((_pv.x * 0.5 + 0.5) * w) + 'px,' + Math.round((-_pv.y * 0.5 + 0.5) * h) + 'px) translate(0,-50%)';
  });
  var gv = !mode && !fly; if (gv) { _pv.copy(GO_P).project(camera); gv = _pv.z < 1 && _pv.z > -1 && Math.abs(_pv.x) < 0.95 && Math.abs(_pv.y) < 0.95; }
  go.style.display = gv ? 'block' : 'none';
  if (gv) go.style.transform = 'translate(' + Math.round((_pv.x * 0.5 + 0.5) * w) + 'px,' + Math.round((-_pv.y * 0.5 + 0.5) * h) + 'px) translate(-50%,-100%)';
}
window.addEventListener('resize', function () { if (!mode || fly) return; setTimeout(function () { var o = mode === 'camp' ? poseCamp() : ofl < 0 ? poseOlm() : poseFloor(ofl); camera.position.copy(o.p); controls.target.copy(o.t); controls.update(); }, 0); });
window.__olmaliq = { root: root, enter: enter, exit: exit };
}
})();

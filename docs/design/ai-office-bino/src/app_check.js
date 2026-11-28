/* Promtis HQ v2 — 3 qavatli animatsion ofis binosi. three.js r128 */
(function () {
'use strict';
var T = THREE;
var $ = function (id) { return document.getElementById(id); };
var QS = new URLSearchParams(location.search);
var SPEED = parseFloat(QS.get('speed') || '1');
var WARM = parseFloat(QS.get('warm') || '0');
var DBG = QS.get('dbg') || '';

/* ---------- helpers ---------- */
function col(h) { return new T.Color(h).convertSRGBToLinear(); }
function rnd(a, b) { return a + Math.random() * (b - a); }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function angDiff(a, b) { var d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; }
function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
function fmt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
function hhmm() { var d = new Date(); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
function mln(n) { return (n / 1e6).toFixed(1).replace('.', ','); }

/* ---------- renderer ---------- */
var canvas = $('cv'), renderer;
try {
  renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: 'high-performance' });
  if (!renderer.getContext()) throw new Error('no ctx');
} catch (e) {
  $('load').style.display = 'none'; $('fail').style.display = 'flex'; return;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.outputEncoding = T.sRGBEncoding;
renderer.physicallyCorrectLights = true;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.9;
var maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

var scene = new T.Scene();
var camera = new T.PerspectiveCamera(34, 1, 0.1, 500);
var controls = new T.OrbitControls(camera, canvas);
controls.enableDamping = true; controls.dampingFactor = 0.08;
controls.maxPolarAngle = Math.PI * 0.49; controls.minDistance = 2.2; controls.maxDistance = 150;
controls.screenSpacePanning = false;

/* ---------- data ---------- */
var FH = 3.6, Y = [0, FH, FH * 2];
var FLOORS = [
  { n: 1, title: 'Foydalanuvchilar bo\'limi', accent: '#2E8CFE' },
  { n: 2, title: 'AI markazi', accent: '#7C5CFF' },
  { n: 3, title: 'Boshqaruv', accent: '#E0B84A' }
];
var AG = [
  { k: 'tah', f: 0, name: 'Tahlilchi', role: 'Foydalanuvchilar tahlilchisi', color: '#2E8CFE', model: 'man', x: -6.5, z: -4.6, rot: 0, line: 'A', hair: 0x2a1c12, res: 'rev', tasks: ['Voronka (funnel) tahlili', 'Ro\'yxatdan o\'tish dinamikasi', 'Faol foydalanuvchilar hisoboti'] },
  { k: 'tek', f: 0, name: 'Tekshiruvchi', role: 'Firibgarlik va tekshiruv', color: '#22B8CF', model: 'woman', x: -2, z: -4.6, rot: 0, line: 'A', hair: 0x5a3320, res: 'block', tasks: ['Shubhali hisoblarni tekshirish', 'Bir qurilmadan ko\'p hisoblar', 'Tasdiqlash navbati'] },
  { k: 'ope', f: 0, name: 'Operator', role: 'Mijozlar yordami', color: '#1FBF95', model: 'woman', x: -6.5, z: -0.35, rot: 0, line: 'B', hair: 0x1c1410, res: 'tickets', tasks: ['Mijoz savoliga javob yozish', 'Telegram chatlarini ko\'rish', 'To\'lov so\'rovlarini tekshirish'] },
  { k: 'qab', f: 0, name: 'Qabulxona', role: 'Yangi foydalanuvchilarni kutib olish', color: '#5AA9FF', model: 'woman', x: -3, z: 4.6, rot: Math.PI, line: 'B', hair: 0x7a5a2a, res: 'users', tasks: ['Yangi foydalanuvchini kutib olish', 'Birinchi qadamlarni tushuntirish', 'Savollarga javob berish'] },
  { k: 'pro', f: 1, name: 'Prompt muhandisi', role: 'Promptlarni sinovdan o\'tkazish', color: '#7C5CFF', model: 'man', x: -6.5, z: -4.6, rot: 0, line: 'A', hair: 0x3a2a1a, res: 'prompts', tasks: ['Yangi promptni sinash', 'Natijalar sifatini solishtirish', 'Prompt shablonini yaxshilash'] },
  { k: 'mon', f: 1, name: 'Montaj nazoratchisi', role: 'Tayyor videolarni tekshirish', color: '#FE5A35', model: 'woman', x: -2, z: -4.6, rot: 0, line: 'A', hair: 0x2a1812, res: 'videos', tasks: ['Video sifatini ko\'rish', 'Ovoz va subtitrni tekshirish', 'Render navbatini kuzatish'] },
  { k: 'mdr', f: 1, name: 'Moderator', role: 'Izoh va natijalarni ko\'rish', color: '#B26BFF', model: 'man', x: -6.5, z: -0.35, rot: 0, line: 'B', hair: 0x1c1410, res: 'mod', tasks: ['Shubhali izohlarni tekshirish', 'Taqiqlangan kontentni saralash', 'Shikoyatlar navbati'] },
  { k: 'kon', f: 1, name: 'Kontent muharriri', role: 'Shablon va mavsumiy to\'plamlar', color: '#FF7A59', model: 'woman', x: -2, z: -0.35, rot: 0, line: 'B', hair: 0x5a3320, res: 'template', tasks: ['Mavsumiy shablon to\'plami', 'Instagram post matni', 'Reels ssenariysi'] },
  { k: 'srv', f: 2, name: 'Server muhandisi', role: 'Serverlar va monitoring', color: '#FFD50A', model: 'human', x: -7.2, z: -5.2, rot: 0, line: 'S', hair: 0, res: 'fix', standing: true, tasks: ['Server monitoringi', 'Yuklama grafigini kuzatish', 'Zaxira nusxa tekshiruvi'] },
  { k: 'key', f: 2, name: 'Kalit qo\'riqchisi', role: 'API kalitlar xavfsizligi', color: '#E0B84A', model: 'man', x: -0.5, z: -4.6, rot: 0, line: 'A', hair: 0x2a1c12, res: 'keys', tasks: ['API kalitlarni aylantirish', 'Kalit sarfini kuzatish', 'Ruxsatlarni tekshirish'] },
  { k: 'bux', f: 2, name: 'Buxgalter', role: 'Moliyaviy hisobotlar', color: '#D9A441', model: 'woman', x: 2.2, z: -4.6, rot: 0, line: 'A', hair: 0x3a2a1a, res: 'rev', tasks: ['Kunlik tushum hisoboti', 'Marja hisob-kitobi', 'Hisob-fakturalar'] },
  { k: 'mkt', f: 2, name: 'Marketolog', role: 'Aksiya va reklama', color: '#F2C14E', model: 'man', x: -2, z: -0.35, rot: 0, line: 'B', hair: 0x7a5a2a, res: 'approval', tasks: ['Aksiya rejasi', 'Reklama auditoriyasi tahlili', 'Telegram kanal rejasi'] },
  { k: 'hr', f: 2, name: 'Xodimlar bo\'limi', role: 'Kadrlar (HR)', color: '#C9A25E', model: 'woman', x: -7, z: -0.35, rot: 0, line: 'B', hair: 0x1c1410, res: 'hr', tasks: ['Nomzodlar suhbati', 'Ish jadvalini tuzish', 'Jamoa yangiliklari'] },
  { k: 'kot', f: 2, name: 'Kotib', role: 'Boshliqning kotibi', color: '#FFD50A', model: 'woman', x: 7.9, z: -0.2, rot: Math.PI, line: 'A', hair: 0x2a1812, res: null, kotib: true, tasks: ['Natijalarni yig\'ish', 'Boshliq kunini rejalash', 'Xulosa tayyorlash'] }
];
var STATUS = {
  work: 'Ishlayapti', coffee: 'Kofe ichyapti', chat: 'Suhbatlashyapti', rest: 'Dam olyapti',
  deliver: 'Natija olib bormoqda', fix: 'Xato tuzatyapti', walk: 'Yo\'lda', lift: 'Liftda', brief: 'Xulosa taqdim etmoqda', meet: 'Yig\'ilishda'
};
var CARD_TITLES = {
  mkt: ['Aksiya matni', 'Kanal reklama rejasi'], kon: ['Bayram shablonlari to\'plami', 'Reels ssenariysi'],
  mdr: ['Promptni nashrga ruxsat', 'Shubhali izohlar to\'plami'], mon: ['Video #5521 chiqarishga ruxsat'], pro: ['Yangi prompt shabloni'],
  tek: ['Hisobni bloklashga ruxsat'], tah: ['Narx o\'zgarishi tahlili'], ope: ['Qaytarish so\'rovi'], qab: ['Yangi hamkorlik so\'rovi'],
  bux: ['Oylik byudjet'], key: ['Yangi API kalit'], hr: ['Yangi xodim arizasi'], srv: ['Yangilanishni joylash']
};

/* ---------- loading ---------- */
var manager = new T.LoadingManager();
manager.onProgress = function (u, l, t) {
  var p = Math.round(l / Math.max(1, t) * 100);
  $('ltxt').textContent = 'Bino yuklanmoqda… ' + p + '%'; $('lbar').style.width = p + '%';
};
var gl = new T.GLTFLoader(manager);
var protos = {};
var PROPS = ['metal_office_desk', 'modern_arm_chair_01', 'classic_laptop', 'desk_lamp_arm_01', 'tea_set_01', 'CoffeeCart_01', 'vintage_electric_kettle', 'sofa_02', 'modern_coffee_table_01', 'potted_plant_02', 'steel_frame_shelves_01', 'standing_chalkboard_01', 'modern_ceiling_lamp_01', 'stationery_supplies'];
var CHARS = ['man_casual', 'woman_casual', 'animated_human'];
var envTex = {};
var pending = PROPS.length + CHARS.length + 2, failed = false;
function oneDone() { if (--pending === 0) setTimeout(init, 30); }
function loadErr(n, soft) { return function (e) { if (!soft) failed = true; $('ltxt').textContent = 'Yuklashda xato: ' + n; $('err').textContent += 'LOAD ' + n + '\n'; oneDone(); }; }
PROPS.forEach(function (n) { gl.load('assets/props/' + n + '/' + n + '.gltf', function (g) { protos[n] = g; oneDone(); }, undefined, loadErr(n)); });
CHARS.forEach(function (n) { gl.load('assets/characters/' + n + '.glb', function (g) { protos[n] = g; oneDone(); }, undefined, loadErr(n)); });
var pm = new T.PMREMGenerator(renderer); pm.compileEquirectangularShader();
['day:photo_studio_loft_hall_1k', 'night:modern_buildings_night_1k'].forEach(function (s) {
  var k = s.split(':')[0], f = s.split(':')[1];
  new T.RGBELoader(manager).setDataType(T.UnsignedByteType).load('assets/hdri/' + f + '.hdr', function (tx) {
    envTex[k] = pm.fromEquirectangular(tx).texture; tx.dispose(); oneDone();
  }, undefined, loadErr(f, true));
});

/* ---------- procedural textures ---------- */
function ctex(c, repeat) {
  var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = maxAniso;
  if (repeat) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}
function mkCanvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function seedRand(seed) { var s = seed; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
function rrect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

function woodFloorTex(base) {
  var c = mkCanvas(1024, 1024), g = c.getContext('2d'), r = seedRand(7);
  var pw = 64, n = 16, br = base || [176, 128, 84];
  for (var i = 0; i < n; i++) {
    var y = 0, x = i * pw;
    while (y < 1024) {
      var len = 260 + r() * 360, tone = 0.82 + r() * 0.28;
      g.fillStyle = 'rgb(' + ((br[0] * tone) | 0) + ',' + ((br[1] * tone) | 0) + ',' + ((br[2] * tone) | 0) + ')';
      g.fillRect(x, y, pw, len);
      for (var k = 0; k < 14; k++) {
        g.strokeStyle = 'rgba(' + (60 + r() * 30 | 0) + ',' + (35 + r() * 20 | 0) + ',15,' + (0.05 + r() * 0.10) + ')';
        g.lineWidth = 1 + r() * 1.5; g.beginPath();
        var gx = x + 4 + r() * (pw - 8); g.moveTo(gx, y); g.lineTo(gx + (r() - .5) * 6, y + len); g.stroke();
      }
      g.fillStyle = 'rgba(40,24,10,.45)'; g.fillRect(x, y, pw, 1.5);
      y += len;
    }
    g.fillStyle = 'rgba(40,24,10,.5)'; g.fillRect(x, 0, 1.6, 1024);
  }
  return ctex(c, [1 / 2.4, 1 / 2.4]);
}
function concreteTex(rep, tone) {
  var c = mkCanvas(512, 512), g = c.getContext('2d'), r = seedRand(11);
  g.fillStyle = tone || '#b9b6af'; g.fillRect(0, 0, 512, 512);
  for (var i = 0; i < 2600; i++) { g.fillStyle = 'rgba(' + (r() > .5 ? '255,255,255' : '0,0,0') + ',' + (r() * 0.05) + ')'; g.fillRect(r() * 512, r() * 512, 2 + r() * 40, 2 + r() * 40); }
  return ctex(c, rep || [0.4, 0.4]);
}
function tileTex(rep, tone, joint, n) {
  var c = mkCanvas(512, 512), g = c.getContext('2d'), r = seedRand(31), N = n || 4, s = 512 / N;
  for (var i = 0; i < N; i++) for (var j = 0; j < N; j++) {
    var d = (r() - 0.5) * 22; var b = tone;
    g.fillStyle = 'rgb(' + (b[0] + d | 0) + ',' + (b[1] + d | 0) + ',' + (b[2] + d | 0) + ')'; g.fillRect(i * s, j * s, s, s);
    for (var q = 0; q < 60; q++) { g.fillStyle = 'rgba(' + (r() > .5 ? '255,255,255' : '0,0,0') + ',' + (r() * 0.05) + ')'; g.fillRect(i * s + r() * s, j * s + r() * s, 2 + r() * 14, 2 + r() * 14); }
  }
  g.fillStyle = joint || 'rgba(60,58,54,.55)';
  for (var k = 0; k <= N; k++) { g.fillRect(k * s - 1.5, 0, 3, 512); g.fillRect(0, k * s - 1.5, 512, 3); }
  return ctex(c, rep);
}
function rugTex(color, label) {
  var c = mkCanvas(512, 440), g = c.getContext('2d'), r = seedRand((label.length + 3) * 13);
  g.fillStyle = color; g.fillRect(0, 0, 512, 440);
  for (var i = 0; i < 2200; i++) { g.fillStyle = 'rgba(' + (r() > .5 ? '255,255,255' : '0,0,0') + ',' + (r() * 0.06) + ')'; g.fillRect(r() * 512, r() * 440, 1 + r() * 3, 1 + r() * 3); }
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 6; g.strokeRect(14, 14, 484, 412);
  if (label) { g.fillStyle = 'rgba(255,255,255,.92)'; g.font = '700 46px system-ui,Segoe UI,Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label.toUpperCase(), 256, 392); }
  return ctex(c);
}
function skylineTex(mode) {
  var c = mkCanvas(2048, 512), g = c.getContext('2d'), r = seedRand(mode === 'night' ? 5 : 9);
  var gr = g.createLinearGradient(0, 0, 0, 512);
  if (mode === 'night') { gr.addColorStop(0, '#04060f'); gr.addColorStop(0.6, '#141c3f'); gr.addColorStop(1, '#3a3f78'); }
  else { gr.addColorStop(0, '#6aa8ec'); gr.addColorStop(0.65, '#cfe6fb'); gr.addColorStop(1, '#eef4fa'); }
  g.fillStyle = gr; g.fillRect(0, 0, 2048, 512);
  if (mode === 'night') { for (var s = 0; s < 140; s++) { g.fillStyle = 'rgba(255,255,255,' + (0.3 + r() * 0.6) + ')'; g.fillRect(r() * 2048, r() * 200, 2, 2); } g.fillStyle = '#e8ecff'; g.beginPath(); g.arc(1500, 90, 26, 0, 7); g.fill(); }
  else { for (var cl = 0; cl < 9; cl++) { var cx = r() * 2048, cy = 60 + r() * 140; g.fillStyle = 'rgba(255,255,255,.75)'; for (var q = 0; q < 6; q++) { g.beginPath(); g.ellipse(cx + q * 38, cy + (r() - .5) * 14, 60 + r() * 30, 22 + r() * 8, 0, 0, 7); g.fill(); } } }
  for (var layer = 0; layer < 3; layer++) {
    var x = -20, base = 512;
    while (x < 2100) {
      var w = 60 + r() * 110, h = 90 + r() * (170 + layer * 70);
      var shade = mode === 'night' ? [18 + layer * 6, 22 + layer * 7, 46 + layer * 10] : [176 - layer * 20 + 20, 192 - layer * 18 + 20, 214 - layer * 14 + 20];
      g.fillStyle = 'rgb(' + shade.join(',') + ')'; g.fillRect(x, base - h - (2 - layer) * 40, w, h + (2 - layer) * 40 + 4);
      for (var wy = base - h - (2 - layer) * 40 + 12; wy < base - 20; wy += 18) for (var wx = x + 8; wx < x + w - 10; wx += 16) {
        if (mode === 'night') { if (r() > 0.55) { g.fillStyle = r() > .25 ? 'rgba(255,214,130,' + (0.5 + r() * .5) + ')' : 'rgba(150,200,255,.7)'; g.fillRect(wx, wy, 7, 9); } }
        else if (r() > 0.5) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(wx, wy, 7, 9); }
      }
      x += w + 6 + r() * 16;
    }
  }
  return ctex(c);
}
function grassTex(mode) {
  var c = mkCanvas(512, 512), g = c.getContext('2d'), r = seedRand(mode === 'night' ? 41 : 43);
  g.fillStyle = mode === 'night' ? '#1c2a1f' : '#5d8a4c'; g.fillRect(0, 0, 512, 512);
  for (var j = 0; j < 5000; j++) { var d = r(); g.fillStyle = mode === 'night' ? 'rgba(' + (d > .5 ? '60,90,60' : '10,20,12') + ',' + r() * .25 + ')' : 'rgba(' + (d > .5 ? '150,190,100' : '40,80,40') + ',' + r() * 0.22 + ')'; g.fillRect(r() * 512, r() * 512, 2 + r() * 14, 2 + r() * 14); }
  return ctex(c, [36, 36]);
}
function roadTex() {
  var c = mkCanvas(1024, 128), g = c.getContext('2d'), r = seedRand(77);
  g.fillStyle = '#3b3d42'; g.fillRect(0, 0, 1024, 128);
  for (var i = 0; i < 1500; i++) { g.fillStyle = 'rgba(' + (r() > .5 ? '255,255,255' : '0,0,0') + ',' + r() * 0.06 + ')'; g.fillRect(r() * 1024, r() * 128, 2 + r() * 10, 2 + r() * 8); }
  g.fillStyle = 'rgba(240,240,230,.85)'; for (var x = 0; x < 1024; x += 128) g.fillRect(x + 20, 61, 70, 6);
  g.fillRect(0, 6, 1024, 3); g.fillRect(0, 119, 1024, 3);
  return ctex(c, [30, 1]);
}
function keyTex() {
  var c = mkCanvas(256, 96), g = c.getContext('2d'); g.fillStyle = '#2a2d34'; g.fillRect(0, 0, 256, 96);
  g.fillStyle = '#454a55'; for (var y = 0; y < 5; y++) for (var x = 0; x < 15; x++) g.fillRect(6 + x * 16.4, 6 + y * 17.2, 14, 14);
  return ctex(c);
}
function chalkTex() {
  var c = mkCanvas(512, 640), g = c.getContext('2d'); g.clearRect(0, 0, 512, 640);
  g.fillStyle = 'rgba(245,245,235,.95)'; g.font = '700 54px "Segoe Print","Comic Sans MS",cursive,sans-serif'; g.textAlign = 'center';
  g.fillText('Bugungi reja', 256, 90);
  g.strokeStyle = 'rgba(245,245,235,.8)'; g.lineWidth = 4; g.beginPath(); g.moveTo(90, 112); g.lineTo(420, 112); g.stroke();
  g.font = '600 38px "Segoe Print","Comic Sans MS",cursive,sans-serif'; g.textAlign = 'left';
  var rows = [['#FE5A35', 'Reels ssenariylari'], ['#2E8CFE', 'Moderatsiya navbati'], ['#7C5CFF', 'Aksiya e\'loni'], ['#FFD50A', 'Hisobot 18:00'], ['#1FBF95', 'Yordam: 0 kutish']];
  rows.forEach(function (r, i) { g.fillStyle = r[0]; g.fillText('•', 50, 200 + i * 78); g.fillStyle = 'rgba(245,245,235,.95)'; g.fillText(r[1], 90, 200 + i * 78); });
  return ctex(c);
}
function slatTex(tone) {
  var c = mkCanvas(256, 256), g = c.getContext('2d'), r = seedRand(19);
  for (var i = 0; i < 8; i++) {
    var d = 0.85 + r() * 0.3; g.fillStyle = 'rgb(' + (tone[0] * d | 0) + ',' + (tone[1] * d | 0) + ',' + (tone[2] * d | 0) + ')'; g.fillRect(i * 32, 0, 32, 256);
    for (var k = 0; k < 10; k++) { g.strokeStyle = 'rgba(50,28,10,' + (0.06 + r() * 0.1) + ')'; g.lineWidth = 1; g.beginPath(); var gx = i * 32 + 3 + r() * 26; g.moveTo(gx, 0); g.lineTo(gx + (r() - .5) * 4, 256); g.stroke(); }
    g.fillStyle = 'rgba(30,16,6,.55)'; g.fillRect(i * 32, 0, 2, 256);
  }
  return ctex(c, [1, 1]);
}
/* logo: stem + 5 colour dots (from brand/logo.png) */
function drawLogo(g, cx, cy, s, bg) {
  g.save(); g.translate(cx, cy); g.scale(s, s);
  g.lineCap = 'butt'; g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineWidth = 0.066;
  var P = function (x, y) { return [(x - 540) / 540, (y - 540) / 540]; };
  function path(pts) { g.beginPath(); g.moveTo.apply(g, P(pts[0], pts[1])); for (var i = 2; i < pts.length; i += 6) g.bezierCurveTo.apply(g, P(pts[i], pts[i + 1]).concat(P(pts[i + 2], pts[i + 3]), P(pts[i + 4], pts[i + 5]))); g.stroke(); }
  g.beginPath(); g.moveTo.apply(g, P(540, 330)); g.lineTo.apply(g, P(540, 740)); g.stroke();
  path([540, 600, 540, 560, 500, 520, 440, 490, 400, 466, 350, 440, 350, 420]);
  path([540, 600, 540, 560, 580, 520, 640, 490, 680, 466, 730, 440, 730, 420]);
  path([540, 480, 540, 440, 440, 400, 436, 330]);
  path([540, 480, 540, 440, 640, 400, 644, 330]);
  function dot(x, y, r, c) { g.fillStyle = c; g.beginPath(); var p = P(x, y); g.arc(p[0], p[1], r / 540, 0, 7); g.fill(); }
  dot(540, 786, 65, '#fff'); dot(335, 372, 49, '#FE5A35'); dot(432, 275, 38, '#7C5CFF'); dot(540, 286, 54, '#FFD50A'); dot(648, 275, 38, '#2E8CFE'); dot(745, 372, 49, '#3EE6C2');
  g.restore();
}
function signTex() {
  var c = mkCanvas(2048, 384), g = c.getContext('2d');
  g.fillStyle = '#0A0A12'; rrect(g, 0, 0, 2048, 384, 40); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 6; rrect(g, 14, 14, 2020, 356, 30); g.stroke();
  drawLogo(g, 250, 192, 260);
  g.fillStyle = '#fff'; g.font = '800 210px "Segoe UI",system-ui,Arial,sans-serif'; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  var tx = 480, word = 'PROMTIS';
  for (var i = 0; i < word.length; i++) { g.fillText(word[i], tx, 262); tx += g.measureText(word[i]).width + 22; }
  g.fillStyle = 'rgba(255,255,255,.62)'; g.font = '500 54px "Segoe UI",system-ui,Arial,sans-serif'; g.fillText('AI PROMPT VA VIDEO PLATFORMA', 486, 330);
  var cols = ['#FE5A35', '#7C5CFF', '#FFD50A', '#2E8CFE', '#3EE6C2'];
  for (var k = 0; k < 5; k++) { g.fillStyle = cols[k]; g.beginPath(); g.arc(1840 + k * 36, 330, 10, 0, 7); g.fill(); }
  var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = maxAniso; return t;
}
function rugMat(t) { var m = new T.MeshStandardMaterial({ map: t, roughness: 1 }); return m; }


/* ---------- materials ---------- */
var M = {};
M.wall = new T.MeshStandardMaterial({ color: col('#f1ece3'), roughness: 0.92 });
M.concrete = new T.MeshStandardMaterial({ map: concreteTex([0.5, 0.5], '#c4c1ba'), roughness: 0.9 });
M.concreteD = new T.MeshStandardMaterial({ color: col('#8f8d88'), roughness: 0.95 });
M.dark = new T.MeshStandardMaterial({ color: col('#2a2e36'), roughness: 0.5, metalness: 0.4 });
M.frame = new T.MeshStandardMaterial({ color: col('#23272e'), roughness: 0.45, metalness: 0.5 });
M.mull = new T.MeshStandardMaterial({ color: col('#2b2f36'), roughness: 0.4, metalness: 0.6 });
M.mullWood = new T.MeshStandardMaterial({ color: col('#9a6a40'), roughness: 0.55 });
M.glass = new T.MeshStandardMaterial({ color: col('#a9d0f0'), roughness: 0.04, metalness: 0, transparent: true, opacity: 0.15, depthWrite: false });
M.glassInt = new T.MeshStandardMaterial({ color: col('#cfe6f7'), roughness: 0.05, metalness: 0, transparent: true, opacity: 0.12, depthWrite: false });
M.wood = new T.MeshStandardMaterial({ color: col('#a8774a'), roughness: 0.55 });
M.woodD = new T.MeshStandardMaterial({ color: col('#6b4528'), roughness: 0.55 });
M.white = new T.MeshStandardMaterial({ color: col('#f6f6f6'), roughness: 0.6 });
M.paper = new T.MeshStandardMaterial({ color: col('#fbfbf6'), roughness: 0.9 });
M.black = new T.MeshStandardMaterial({ color: col('#15171b'), roughness: 0.4, metalness: 0.3 });
M.steel = new T.MeshStandardMaterial({ color: col('#b9bec6'), roughness: 0.35, metalness: 0.8 });
M.keyboard = new T.MeshStandardMaterial({ map: keyTex(), roughness: 0.6 });
M.chalk = new T.MeshBasicMaterial({ map: chalkTex(), transparent: true, depthWrite: false, toneMapped: false });
M.bark = new T.MeshStandardMaterial({ color: col('#5a4332'), roughness: 1 });
M.leaf = [col('#3f7a39'), col('#4d8a42'), col('#35692f'), col('#58923f')].map(function (c) { return new T.MeshStandardMaterial({ color: c, roughness: 0.95 }); });
M.lampHead = new T.MeshStandardMaterial({ color: col('#fff4d6'), emissive: new T.Color(0xffd9a0), emissiveIntensity: 0, roughness: 0.4 });
M.signFace = null;
M.floors = [
  new T.MeshStandardMaterial({ map: tileTex([1 / 2.4, 1 / 2.4], [206, 209, 212], 'rgba(90,96,104,.5)', 2), roughness: 0.38 }),
  new T.MeshStandardMaterial({ map: woodFloorTex([176, 140, 104]), roughness: 0.5 }),
  new T.MeshStandardMaterial({ map: tileTex([1 / 2.4, 1 / 2.4], [78, 82, 92], 'rgba(20,22,28,.6)', 2), roughness: 0.3 })
];
M.roofFloor = new T.MeshStandardMaterial({ map: concreteTex([0.35, 0.35], '#9a9892'), roughness: 0.95 });
M.plaza = new T.MeshStandardMaterial({ map: tileTex([40 / 3.2, 16 / 3.2], [205, 200, 190], 'rgba(70,66,60,.5)', 4), roughness: 0.85 });
M.road = new T.MeshStandardMaterial({ map: roadTex(), roughness: 0.95 });
M.grassDay = grassTex('day'); M.grassNight = grassTex('night');
M.grass = new T.MeshStandardMaterial({ map: M.grassDay, roughness: 1 });

/* ---------- registry ---------- */
var CUR = scene, allMats = [];
function regMat(m) { if (m && allMats.indexOf(m) < 0) allMats.push(m); }
function reg(obj, cast, recv) {
  obj.traverse(function (o) {
    if (o.isMesh) {
      o.castShadow = cast !== false; o.receiveShadow = recv !== false;
      if (o.isSkinnedMesh) o.frustumCulled = false;
      (Array.isArray(o.material) ? o.material : [o.material]).forEach(regMat);
    }
  });
  return obj;
}
function box(w, h, d, x, y, z, mat, cast) {
  var m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); reg(m, cast !== false, true); CUR.add(m); return m;
}
function cyl(r, h, x, y, z, mat, cast, seg) {
  var m = new T.Mesh(new T.CylinderGeometry(r, r, h, seg || 12), mat); m.position.set(x, y, z); reg(m, cast !== false, true); CUR.add(m); return m;
}
function prop(name, o) {
  o = o || {};
  var src = protos[name].scene.clone(true);
  var g = new T.Group(); g.add(src);
  src.updateMatrixWorld(true);
  var b = new T.Box3().setFromObject(src), sz = b.getSize(new T.Vector3()), c = b.getCenter(new T.Vector3());
  if (o.keep) src.position.set(0, -b.min.y, 0); else src.position.set(-c.x, -b.min.y, -c.z);
  var s = o.s || 1;
  if (o.h) s = o.h / sz.y; else if (o.w) s = o.w / sz.x;
  if (o.sv) g.scale.set(o.sv[0], o.sv[1], o.sv[2]); else g.scale.setScalar(s);
  reg(g, o.cast, o.recv);
  return g;
}
function place(g, x, y, z, ry) { g.position.set(x, y, z); g.rotation.y = ry || 0; CUR.add(g); return g; }
function grp(x, y, z, ry) { var g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry || 0; CUR.add(g); return g; }
function sw(d, lx, lz) { var c = Math.cos(d.rot), s = Math.sin(d.rot); return { x: d.x + lx * c + lz * s, z: d.z - lx * s + lz * c }; }

/* ---------- live panels (canvas screens) ---------- */
var livePanels = [], screens = [];
function livePanel(w, h, fl, period, draw) {
  var c = mkCanvas(w, h), ctx = c.getContext('2d'), tex = new T.CanvasTexture(c); tex.encoding = T.sRGBEncoding; tex.anisotropy = 4;
  var mat = new T.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.7, roughness: 0.3 });
  var p = { mat: mat, ctx: ctx, tex: tex, draw: draw, period: period, acc: 0, t: Math.random() * 5, w: w, h: h, fl: fl, base: 0.7 };
  livePanels.push(p); draw(ctx, p.t, w, h); tex.needsUpdate = true; return p;
}
function drawFunnel(g, t, w, h) {
  g.fillStyle = '#0b1220'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#2E8CFE'; g.fillRect(0, 0, w, 34); g.fillStyle = '#fff'; g.font = '600 20px system-ui,Arial'; g.textBaseline = 'middle'; g.fillText('Foydalanuvchilar voronkasi (bugun)', 14, 18);
  var st = [['Tashrif', 12480, '#2E8CFE'], ['Ro\'yxatdan o\'tdi', 4210, '#3EA4FF'], ['Birinchi prompt', 2960, '#22B8CF'], ['To\'lov qildi', 740 + Math.round(Math.sin(t) * 6), '#1FBF95']];
  st.forEach(function (s, i) {
    var bw = (w - 40) * Math.max(0.14, s[1] / 12480), x = (w - bw) / 2, y = 48 + i * ((h - 60) / 4);
    g.fillStyle = s[2]; g.globalAlpha = 0.92; g.fillRect(x, y, bw, (h - 60) / 4 - 8); g.globalAlpha = 1;
    g.fillStyle = '#fff'; g.font = '700 22px system-ui,Arial'; g.textAlign = 'center'; g.fillText(s[0] + '  ' + fmt(s[1]), w / 2, y + ((h - 60) / 4 - 8) / 2);
  });
  g.textAlign = 'left';
}
function drawFlagged(g, t, w, h) {
  g.fillStyle = '#140c10'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#d93b30'; g.fillRect(0, 0, w, 34); g.fillStyle = '#fff'; g.font = '600 20px system-ui,Arial'; g.textBaseline = 'middle'; g.fillText('Shubhali hisoblar', 14, 18);
  var rows = ['#48213 · 6 hisob bir qurilmadan', '#48177 · tezkor to\'lovlar', '#48102 · takroriy kartа', '#47990 · VPN almashinuvi', '#47951 · bonus suiiste\'moli'];
  rows.forEach(function (r, i) {
    var y = 46 + i * ((h - 56) / 5), on = (Math.floor(t * 0.8) % 5) === i;
    g.fillStyle = on ? 'rgba(255,90,70,.35)' : 'rgba(255,255,255,.06)'; g.fillRect(10, y, w - 20, (h - 56) / 5 - 6);
    g.fillStyle = on ? '#ff7b6b' : '#ffcf5a'; g.beginPath(); g.arc(30, y + ((h - 56) / 5 - 6) / 2, 7, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.font = '500 19px system-ui,Arial'; g.fillText(r, 50, y + ((h - 56) / 5 - 6) / 2);
  });
}
function drawVideoWall(g, t, w, h) {
  g.fillStyle = '#0a0a14'; g.fillRect(0, 0, w, h);
  var cw = w / 4, ch = h / 2, r = seedRand(5), cols = ['#FE5A35', '#7C5CFF', '#2E8CFE', '#3EE6C2', '#FFD50A', '#FF7A59', '#B26BFF', '#22B8CF'];
  for (var i = 0; i < 8; i++) {
    var x = (i % 4) * cw, y = Math.floor(i / 4) * ch;
    var gr = g.createLinearGradient(x, y, x + cw, y + ch); gr.addColorStop(0, cols[i]); gr.addColorStop(1, '#10101c');
    g.fillStyle = gr; g.fillRect(x + 6, y + 6, cw - 12, ch - 12);
    g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.arc(x + cw * (0.3 + r() * 0.4), y + ch * 0.45, ch * 0.16, 0, 7); g.fill();
    var prog = ((t * 0.07 + i * 0.13) % 1), done = prog > 0.82 || i % 3 === 0;
    g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(x + 14, y + ch - 30, cw - 28, 12);
    g.fillStyle = done ? '#3EE6C2' : '#fff'; g.fillRect(x + 14, y + ch - 30, (cw - 28) * (done ? 1 : prog), 12);
    g.fillStyle = '#fff'; g.font = '700 ' + Math.round(ch * 0.1) + 'px system-ui,Arial'; g.textBaseline = 'top';
    g.fillText('Video #' + (5520 + i) + (done ? '  OK' : ''), x + 16, y + 14);
  }
}
function drawOps(g, t, w, h) {
  g.fillStyle = '#07120f'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#1FBF95'; g.fillRect(0, 0, w, 30); g.fillStyle = '#04251c'; g.font = '700 18px system-ui,Arial'; g.textBaseline = 'middle'; g.fillText('Server holati: barqaror', 12, 16);
  g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 1; for (var i = 1; i < 5; i++) { g.beginPath(); g.moveTo(0, 30 + i * (h - 30) / 5); g.lineTo(w, 30 + i * (h - 30) / 5); g.stroke(); }
  [['#3EE6C2', 0.5], ['#2E8CFE', 0.3]].forEach(function (c, k) {
    g.strokeStyle = c[0]; g.lineWidth = 3; g.beginPath();
    for (var x = 0; x <= w; x += 6) { var y = 30 + (h - 30) * (0.55 - 0.25 * Math.sin(x * 0.03 + t * 1.4 + k * 2) - 0.12 * Math.sin(x * 0.11 + t * 2.1)); if (x) g.lineTo(x, y); else g.moveTo(x, y); }
    g.stroke();
  });
}
function makeScreenMat(color, fl) {
  var phase = Math.random() * 10;
  var p = livePanel(256, 150, fl, 0.3, function (g, t, w, h) {
    var c = color, r = seedRand(Math.floor(t * 0.9 + phase) + 3), off = (t * 14) % 14;
    g.fillStyle = '#0b0f18'; g.fillRect(0, 0, w, h);
    var gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, c); gr.addColorStop(1, '#0b0f18'); g.globalAlpha = 0.38; g.fillStyle = gr; g.fillRect(0, 0, w, h); g.globalAlpha = 1;
    g.fillStyle = c; g.fillRect(0, 0, w, 16); g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(8, 5, 40, 6);
    for (var i = 0; i < 9; i++) {
      var y = 24 + i * 14 - off + 14, ww = 40 + r() * 130; if (y < 18 || y > h - 8) continue;
      g.fillStyle = 'rgba(255,255,255,' + (0.55 + r() * 0.3) + ')'; g.fillRect(14 + (r() > .7 ? 14 : 0), y, ww, 6);
      g.fillStyle = c; g.globalAlpha = 0.9; g.fillRect(14 + ww + 6, y, 18 + r() * 24, 6); g.globalAlpha = 1;
    }
    g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(w - 62, 22, 54, h - 34);
  });
  screens.push(p);
  return p;
}

/* ---------- slab / facade ---------- */
function slabMesh(topMat, holes) {
  var s = new T.Shape(); s.moveTo(-11, -7); s.lineTo(11, -7); s.lineTo(11, 7); s.lineTo(-11, 7); s.lineTo(-11, -7);
  (holes || []).forEach(function (h) {
    var p = new T.Path(); p.moveTo(h[0], -h[2]); p.lineTo(h[0], -h[3]); p.lineTo(h[1], -h[3]); p.lineTo(h[1], -h[2]); p.lineTo(h[0], -h[2]); s.holes.push(p);
  });
  var geo = new T.ExtrudeGeometry(s, { depth: 0.32, bevelEnabled: false });
  geo.rotateX(-Math.PI / 2); geo.translate(0, -0.32, 0);
  var m = new T.Mesh(geo, [topMat, M.concrete]); reg(m, true, true); CUR.add(m); return m;
}

var FL = [], FRONT = [], CEIL = [], FGLASS = [], ROOF, bossDoor = null;
var HOLE_ELEV = [8.8, 10.6, -6.8, -4.4], HOLE_STAIR = [3.3, 6.3, -6.8, -5.2];

function buildFacade(f) {
  var H = 3.28, y = H / 2;
  var fg = M.glass.clone(); regMat(fg); FGLASS[f] = fg;
  var front = new T.Group(); CUR.add(front); FRONT[f] = front;
  var prev = CUR;
  // back, left, right: glass + dark mullions
  function gl(w, h, x, yy, z, ry, mat, parent) { var m = new T.Mesh(new T.PlaneGeometry(w, h), mat); m.position.set(x, yy, z); m.rotation.y = ry || 0; reg(m, false, false); m.renderOrder = 3; parent.add(m); return m; }
  gl(22, H, 0, y, -6.96, 0, M.glass, CUR);
  gl(14, H, -10.96, y, 0, Math.PI / 2, M.glass, CUR);
  gl(14, H, 10.96, y, 0, -Math.PI / 2, M.glass, CUR);
  var i, x;
  for (i = -4; i <= 4; i++) { x = i * 2.75; box(0.1, H, 0.12, x, y, -6.97, M.mull, false); }
  for (i = -2; i <= 2; i++) { var z = i * 2.8; box(0.12, H, 0.1, -10.97, y, z, M.mull, false); box(0.12, H, 0.1, 10.97, y, z, M.mull, false); }
  box(22, 0.06, 0.12, 0, 2.75, -6.97, M.mull, false); box(0.12, 0.06, 14, -10.97, 2.75, 0, M.mull, false); box(0.12, 0.06, 14, 10.97, 2.75, 0, M.mull, false);
  box(22, 0.05, 0.12, 0, 0.08, -6.97, M.mull, false);
  // front: glass + wood mullions (fade group)
  CUR = front;
  if (f === 0) { gl(9.7, H, -6.15, y, 6.96, 0, fg, front); gl(9.7, H, 6.15, y, 6.96, 0, fg, front); }
  else gl(22, H, 0, y, 6.96, 0, fg, front);
  for (i = -4; i <= 4; i++) { x = i * 2.75; if (f === 0 && Math.abs(x) < 1.4) continue; box(0.1, H, 0.3, x, y, 7.05, M.mullWood, false); }
  box(22, 0.07, 0.14, 0, 2.75, 6.97, M.mullWood, false);
  box(2.2, H, 0.12, -9.9, y, 7.0, new T.MeshStandardMaterial({ map: slatTex([156, 108, 66]), roughness: 0.6 }), true); // timber corner panel
  CUR = prev;
  if (f === 0) {
    CUR = front;
    // entrance: frame + double glass doors
    var dm = M.glassInt;
    box(2.8, 0.12, 0.16, 0, 2.62, 7.0, M.mull, false); box(0.1, 2.6, 0.16, -1.4, 1.3, 7.0, M.mull, false); box(0.1, 2.6, 0.16, 1.4, 1.3, 7.0, M.mull, false);
    box(2.8, 0.66, 0.16, 0, 2.95, 7.0, M.mull, false);
    [-0.65, 0.65].forEach(function (dx) { box(1.2, 2.5, 0.04, dx, 1.27, 7.0, M.glassInt, false).material = M.glassInt; box(0.04, 0.9, 0.05, dx > 0 ? 0.1 : -0.1, 1.05, 7.04, M.steel, false); box(1.24, 0.05, 0.06, dx, 2.5, 7.0, M.mull, false); });
    box(0.05, 2.5, 0.06, 0, 1.27, 7.0, M.mull, false);
    // steps and canopy
    box(3.6, 0.1, 0.9, 0, -0.1, 7.6, M.concrete, true); box(4.2, 0.1, 0.5, 0, -0.2, 8.15, M.concrete, true);
    box(6.8, 0.2, 3.4, 0, 3.0, 8.65, M.concrete, true); box(6.6, 0.05, 3.3, 0, 2.88, 8.65, M.mullWood, false);
    cyl(0.07, 3.0, -3.1, 1.5, 10.2, M.mull, true, 10); cyl(0.07, 3.0, 3.1, 1.5, 10.2, M.mull, true, 10);
    for (i = -2; i <= 2; i++) box(0.12, 0.04, 3.1, i * 1.3, 2.84, 8.65, M.warmStrip || M.white, false);
    CUR = prev;
  }
  // fascia (slab edge, projects slightly)
  box(22.5, 0.56, 0.3, 0, -0.05, 7.12, M.concrete, true); box(22.5, 0.56, 0.3, 0, -0.05, -7.12, M.concrete, true);
  box(0.3, 0.56, 14.5, -11.12, -0.05, 0, M.concrete, true); box(0.3, 0.56, 14.5, 11.12, -0.05, 0, M.concrete, true);
}

function ceilingLamps(f, pts) {
  var cg = new T.Group(); CUR.add(cg); CEIL[f] = cg; var prev = CUR; CUR = cg;
  pts.forEach(function (p) {
    var l = prop('modern_ceiling_lamp_01', { keep: true, h: 0.7 }); place(l, p[0], 2.55, p[1], 0);
    l.traverse(function (o) { if (o.isMesh) { o.castShadow = false; if (o.material && /globe|glass/.test(o.material.name)) lampMats.push(o.material); } });
    cyl(0.008, 0.75, p[0], 3.2, p[1], M.frame, false, 6);
  });
  CUR = prev;
}
var lampMats = [];

/* ---------- elevator (shaft per floor + one moving cabin) ---------- */
var ELEV = { x: 9.7, cz: -5.55, y: 0, curF: 0, mode: 'idle', door: 0, open: false, idleT: 0, queue: [], destY: 0, destF: 0, sd: [], cabin: null, cd: null, riderMoves: true };
function buildShaft(f) {
  var gh = 3.28, y = gh / 2;
  box(0.1, gh, 2.4, 8.85, y, -5.6, M.concrete, true);                       // left wall
  var rg = new T.Mesh(new T.PlaneGeometry(2.4, gh), M.glass); rg.position.set(10.62, y, -5.6); rg.rotation.y = -Math.PI / 2; reg(rg, false, false); rg.renderOrder = 3; CUR.add(rg);
  box(0.06, gh, 0.06, 10.62, y, -4.42, M.mull, false); box(0.06, gh, 0.06, 10.62, y, -6.78, M.mull, false);
  // front wall: header + side glass + door jambs
  box(1.8, 1.0, 0.12, 9.7, 2.78, -4.4, M.concrete, true);
  [[9.0, 0.4], [10.4, 0.4]].forEach(function (s) { var gm = new T.Mesh(new T.PlaneGeometry(s[1], 2.28), M.glassInt); gm.position.set(s[0], 1.14, -4.4); reg(gm, false, false); gm.renderOrder = 3; CUR.add(gm); });
  box(0.07, 2.3, 0.14, 9.15, 1.15, -4.4, M.mull, false); box(0.07, 2.3, 0.14, 10.25, 1.15, -4.4, M.mull, false);
  box(0.07, 2.3, 0.14, 8.85, 1.15, -4.4, M.mull, false); box(0.07, 2.3, 0.14, 10.58, 1.15, -4.4, M.mull, false);
  box(1.1, 0.07, 0.14, 9.7, 2.3, -4.4, M.mull, false);
  var ind = box(0.5, 0.1, 0.03, 9.7, 2.55, -4.32, new T.MeshStandardMaterial({ color: 0x001a10, emissive: new T.Color(0x22ff99), emissiveIntensity: 1.2 }), false);
  box(0.09, 0.2, 0.05, 10.42, 1.1, -4.34, M.steel, false);
  // sliding doors (steel with glass window)
  var dl = new T.Group(), dr = new T.Group(); CUR.add(dl); CUR.add(dr);
  [dl, dr].forEach(function (d) {
    var m = new T.Mesh(new T.BoxGeometry(0.55, 2.22, 0.045), M.steel); m.position.set(0, 1.11, 0); reg(m, false, true); d.add(m);
    var w = new T.Mesh(new T.PlaneGeometry(0.3, 1.2), M.glassInt); w.position.set(0, 1.45, 0.03); d.add(w);
  });
  dl.position.set(9.425, 0, -4.33); dr.position.set(9.975, 0, -4.33);
  ELEV.sd[f] = { l: dl, r: dr };
  // landing: floor stripe
  box(1.3, 0.02, 0.5, 9.7, 0.012, -3.9, M.steel, false);
}
function buildCabin() {
  var c = new T.Group(); c.position.set(ELEV.x, 0.03, ELEV.cz); scene.add(c); ELEV.cabin = c;
  var prev = CUR; CUR = c;
  box(1.5, 0.06, 1.7, 0, 0.03, 0, M.woodD, true);
  box(1.5, 0.08, 1.7, 0, 2.3, 0, M.white, true);
  box(1.0, 0.02, 1.2, 0, 2.255, 0, new T.MeshStandardMaterial({ color: 0xffffff, emissive: new T.Color(0xfff2d8), emissiveIntensity: 1.1 }), false);
  [[-0.74, -0.84], [0.74, -0.84], [-0.74, 0.84], [0.74, 0.84]].forEach(function (p) { box(0.05, 2.3, 0.05, p[0], 1.15, p[1], M.mull, false); });
  box(1.5, 0.05, 0.05, 0, 2.2, -0.84, M.mull, false); box(0.05, 0.05, 1.7, -0.74, 2.2, 0, M.mull, false); box(0.05, 0.05, 1.7, 0.74, 2.2, 0, M.mull, false);
  var g1 = new T.Mesh(new T.PlaneGeometry(1.5, 2.2), M.glassInt); g1.position.set(0, 1.15, -0.85); reg(g1, false, false); g1.renderOrder = 3; c.add(g1);
  var g2 = new T.Mesh(new T.PlaneGeometry(1.7, 2.2), M.glassInt); g2.position.set(-0.75, 1.15, 0); g2.rotation.y = Math.PI / 2; reg(g2, false, false); g2.renderOrder = 3; c.add(g2);
  var g3 = g2.clone(); g3.position.x = 0.75; c.add(g3);
  box(1.2, 0.03, 0.03, 0, 0.95, -0.8, M.steel, false);
  // cabin doors
  var dl = new T.Group(), dr = new T.Group(); c.add(dl); c.add(dr);
  [dl, dr].forEach(function (d) {
    var m = new T.Mesh(new T.BoxGeometry(0.65, 2.2, 0.04), M.steel); m.position.set(0, 1.12, 0); reg(m, false, true); d.add(m);
    var w = new T.Mesh(new T.PlaneGeometry(0.4, 1.3), M.glassInt); w.position.set(0, 1.4, 0.025); d.add(w);
  });
  dl.position.set(-0.375, 0, 0.84); dr.position.set(0.375, 0, 0.84);
  ELEV.cd = { l: dl, r: dr };
  CUR = prev;
}
function buildStairs(f) {
  var g = grp(0, 0, 0, 0), prev = CUR; CUR = g;
  for (var i = 0; i < 18; i++) {
    var x = 8.2 - (i + 0.5) * 0.26, h = (i + 1) * 0.2;
    box(0.26, h, 1.1, x, h / 2, -6.0, M.concrete, true);
    box(0.3, 0.035, 1.14, x - 0.01, h + 0.0175, -6.0, M.mullWood, false);
  }
  var rl = new T.Mesh(new T.BoxGeometry(5.9, 0.9, 0.025), M.glassInt); rl.position.set(5.85, 2.0, -5.4); rl.rotation.z = -0.626; reg(rl, false, false); rl.renderOrder = 3; g.add(rl);
  var hr = new T.Mesh(new T.BoxGeometry(5.9, 0.04, 0.05), M.steel); hr.position.set(5.85, 2.0 + 0.47 / Math.cos(0.626), -5.4); hr.rotation.z = -0.626; reg(hr, false, false); g.add(hr);
  CUR = prev;
}

/* ---------- furniture builders ---------- */
function buildStation(d) {
  var f = d.f, standing = !!d.standing, topY = standing ? 1.07 : 0.79; d.topY = topY;
  var sg = grp(d.x, 0, d.z, d.rot), prev = CUR; CUR = sg;
  var rug = new T.Mesh(new T.PlaneGeometry(3.6, 2.75), rugMat(rugTex(d.color, d.k === 'kot' ? 'Kotib' : d.name.length > 14 ? '' : d.name)));
  rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.012, 0.42); rug.receiveShadow = true; reg(rug, false, true); sg.add(rug);
  var desk = prop('metal_office_desk', { sv: [1, standing ? 1.36 : 1, 1] }); place(desk, 0, 0, 0, 0);
  var sm = makeScreenMat(d.color, f); d.screen = sm;
  box(0.2, 0.012, 0.16, 0, topY + 0.006, -0.12, M.black); box(0.04, 0.2, 0.03, 0, topY + 0.11, -0.16, M.black);
  box(0.64, 0.38, 0.025, 0, topY + 0.37, -0.15, M.black);
  var scr = new T.Mesh(new T.PlaneGeometry(0.6, 0.345), sm.mat); scr.position.set(0, topY + 0.37, -0.136); reg(scr, false, false); sg.add(scr);
  d.kbZ = standing ? 0.26 : 0.2;
  box(0.4, 0.016, 0.14, 0, topY + 0.008, d.kbZ, M.keyboard); box(0.06, 0.02, 0.1, 0.33, topY + 0.01, d.kbZ, M.black);
  var lamp = prop('desk_lamp_arm_01', { h: 0.5 }); place(lamp, -0.82, topY, -0.14, 0.5);
  lamp.traverse(function (o) { if (o.isMesh && o.material && /light/.test(o.material.name)) lampMats.push(o.material); });
  var st = prop('stationery_supplies', { w: 0.24 }); place(st, 0.78, topY + 0.03, 0.05, 0.4);
  if (f !== 2 || d.k === 'mkt') { var pl = prop('potted_plant_02', { h: 0.34 }); place(pl, 0.82, topY, -0.22, 0); }
  if (!standing) { var ch = prop('modern_arm_chair_01', { keep: true }); place(ch, 0, 0, 0.8, Math.PI); d.chair = ch; }
  if (d.k === 'qab' || d.k === 'kot') {
    box(1.9, 0.8, 0.05, 0, 0.4, -0.5, M.wood, true); box(2.0, 0.04, 0.9, 0, 0.8, -0.12, M.wood, true);
    var pm = new T.Mesh(new T.PlaneGeometry(0.46, 0.22), new T.MeshStandardMaterial({ map: (function () { var c = mkCanvas(256, 128), g = c.getContext('2d'); g.fillStyle = '#0A0A12'; g.fillRect(0, 0, 256, 128); drawLogo(g, 54, 64, 80); g.fillStyle = '#fff'; g.font = '700 36px system-ui,Arial'; g.textBaseline = 'middle'; g.fillText(d.k === 'kot' ? 'KOTIB' : 'PROMTIS', 98, 64); return ctex(c); })(), roughness: 0.5 }));
    pm.position.set(0.55, 0.5, -0.53); pm.rotation.y = Math.PI; reg(pm, false, true); sg.add(pm);
  }
  if (d.k === 'bux') { box(0.42, 0.2, 0.36, 1.18, 0.9 - 0.79 + 0.79, 0.0, M.white); }
  CUR = prev;
}
function coffeeCorner(x, z, ry) {
  var cart = prop('CoffeeCart_01', { w: 2.0 }); place(cart, x, 0, z, ry);
}
function sofaZone(withTable) {
  var sofa = prop('sofa_02', { w: 1.8 }); place(sofa, -9.75, 0, 3.55, Math.PI / 2);
  var ct = prop('modern_coffee_table_01', { s: 1 }); place(ct, -8.3, 0, 3.55, 0);
  var sr = new T.Mesh(new T.PlaneGeometry(3.4, 3.4), rugMat(rugTex('#2f6f66', ''))); sr.rotation.x = -Math.PI / 2; sr.position.set(-8.6, 0.012, 3.55); reg(sr, false, true); CUR.add(sr);
  var pl = prop('potted_plant_02', { h: 0.9 }); place(pl, -10.3, 0, 5.9, 1);
}
function plants(list) { list.forEach(function (p) { var pl = prop('potted_plant_02', { h: p[2] * 0.62 }); place(pl, p[0], 0, p[1], rnd(0, 6)); }); }
function wallScreen(x, z, w, h, y, panel, ry) {
  var g = grp(x, 0, z, ry || 0), prev = CUR; CUR = g;
  box(w + 0.12, h + 0.12, 0.06, 0, y, 0, M.black, true);
  var m = new T.Mesh(new T.PlaneGeometry(w, h), panel.mat); m.position.set(0, y, 0.034); reg(m, false, false); g.add(m);
  box(0.06, y - h / 2, 0.06, -w / 2 + 0.2, (y - h / 2) / 2, -0.05, M.black, false); box(0.06, y - h / 2, 0.06, w / 2 - 0.2, (y - h / 2) / 2, -0.05, M.black, false);
  CUR = prev;
}
function glassWall(x0, z0, x1, z1, h, doorGap) {
  // straight partition from (x0,z0) to (x1,z1); doorGap=[t0,t1] in metres along the wall
  var dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz), ry = Math.atan2(-dz, dx);
  var g = grp(x0, 0, z0, ry), prev = CUR; CUR = g;
  var segs = doorGap ? [[0, doorGap[0]], [doorGap[1], L]] : [[0, L]];
  segs.forEach(function (s) {
    var w = s[1] - s[0]; if (w < 0.05) return;
    var gm = new T.Mesh(new T.PlaneGeometry(w, h - 0.2), M.glassInt); gm.position.set(s[0] + w / 2, 0.1 + (h - 0.2) / 2, 0); reg(gm, false, false); gm.renderOrder = 3; g.add(gm);
    box(w, 0.06, 0.08, s[0] + w / 2, h - 0.1, 0, M.mull, false); box(w, 0.05, 0.08, s[0] + w / 2, 0.06, 0, M.mull, false);
  });
  for (var p = 0; p <= L + 0.01; p += 1.6) if (!doorGap || p < doorGap[0] - 0.05 || p > doorGap[1] + 0.05) box(0.05, h, 0.07, p, h / 2, 0, M.mull, false);
  if (doorGap) { box(0.06, h, 0.09, doorGap[0], h / 2, 0, M.mull, false); box(0.06, h, 0.09, doorGap[1], h / 2, 0, M.mull, false); box(doorGap[1] - doorGap[0], 0.08, 0.09, (doorGap[0] + doorGap[1]) / 2, 2.3, 0, M.mull, false); }
  CUR = prev; return g;
}

/* ---------- the three floors ---------- */
var ledTex = null, ledMat = null, ledCtx = null;
function buildFloor(f) {
  var g = new T.Group(); g.position.y = Y[f]; scene.add(g); FL[f] = g; CUR = g;
  var holes = [HOLE_ELEV]; if (f > 0) holes.push(HOLE_STAIR);
  slabMesh(M.floors[f], holes);
  buildFacade(f); buildShaft(f); if (f < 2) buildStairs(f);
  AG.filter(function (d) { return d.f === f && d.k !== 'srv'; }).forEach(buildStation);
  var pk = new T.Mesh(new T.BoxGeometry(22, 3.4, 14), new T.MeshBasicMaterial({ visible: false })); pk.position.set(0, 1.7 + Y[f], 0); pk.userData.floor = f; scene.add(pk); picks.push(pk);
  if (f === 0) floor1(); else if (f === 1) floor2(); else floor3();
  CUR = scene;
}
var picks = [];
function floor1() {
  var tahD = AG[0], tekD = AG[1];
  var p1 = livePanel(512, 300, 0, 0.5, drawFunnel), p2 = livePanel(512, 300, 0, 0.5, drawFlagged);
  wallScreen(-6.5, -6.5, 3.0, 1.75, 2.0, p1, 0); wallScreen(-2, -6.5, 3.0, 1.75, 2.0, p2, 0);
  coffeeCorner(-9.4, -6.15, 0);
  sofaZone();
  // waiting area, right front
  var sofa2 = prop('sofa_02', { w: 1.9 }); place(sofa2, 5.6, 0, 6.2, Math.PI);
  var ct = prop('modern_coffee_table_01', { s: 1 }); place(ct, 5.6, 0, 4.9, Math.PI / 2);
  var wr = new T.Mesh(new T.PlaneGeometry(3.6, 3.0), rugMat(rugTex('#27527d', ''))); wr.rotation.x = -Math.PI / 2; wr.position.set(5.6, 0.012, 5.4); reg(wr, false, true); CUR.add(wr);
  var cb = prop('standing_chalkboard_01', { h: 1.5 }); place(cb, 8.8, 0, 5.2, -0.4);
  var cp = new T.Mesh(new T.PlaneGeometry(0.62, 0.78), M.chalk); cp.position.set(0, 0.92, 0.0); cb.add(cp);
  var lg = prop('sofa_02', { w: 1.9 }); place(lg, 3.4, 0, -0.6, Math.PI); var lg2 = prop('sofa_02', { w: 1.9 }); place(lg2, 3.4, 0, 1.4, 0);
  var lt2 = prop('modern_coffee_table_01', { s: 1 }); place(lt2, 3.4, 0, 0.4, Math.PI / 2);
  var lr = new T.Mesh(new T.PlaneGeometry(3.4, 3.4), rugMat(rugTex('#8a6a3a', ''))); lr.rotation.x = -Math.PI / 2; lr.position.set(3.4, 0.012, 0.4); reg(lr, false, true); CUR.add(lr);
  plants([[-10.3, 1.0, 1.4], [10.3, 2.6, 1.3], [-1.6, 6.3, 1.2], [1.6, 6.3, 1.2], [3.0, -0.8, 1.0], [10.2, 6.2, 1.5]]);
  var sh = prop('steel_frame_shelves_01', { h: 2.1 }); place(sh, -10.55, 0, -2.1, Math.PI / 2);
  var shr = seedRand(3); for (var r = 0; r < 4; r++) for (var k = 0; k < 4; k++) { if (shr() > 0.75) continue; box(0.28, 0.2 + shr() * 0.08, 0.12 + shr() * 0.1, -10.55, 0.28 + r * 0.5, -2.1 - 0.4 + k * 0.28, new T.MeshStandardMaterial({ color: new T.Color().setHSL(shr(), 0.45, 0.5).convertSRGBToLinear(), roughness: 0.7 })); }
  ceilingLamps(0, [[-6.5, -2], [-2, -2], [3, -2], [-6.5, 2.3], [-2, 2.3], [3, 2.3], [-3, 5], [5.6, 5]]);
}
function floor2() {
  var pv = livePanel(1024, 360, 1, 0.5, drawVideoWall);
  var g = grp(-4.3, 0, -6.45, 0), prev = CUR; CUR = g;
  box(8.6, 2.1, 0.08, 0, 1.75, 0, M.black, true);
  var m = new T.Mesh(new T.PlaneGeometry(8.4, 1.96), pv.mat); m.position.set(0, 1.75, 0.045); reg(m, false, false); g.add(m);
  box(0.08, 0.7, 0.08, -4.0, 0.35, -0.04, M.black, false); box(0.08, 0.7, 0.08, 4.0, 0.35, -0.04, M.black, false);
  CUR = prev;
  coffeeCorner(-9.4, -6.15, 0);
  sofaZone();
  // meeting table, right front
  var tb = grp(5.5, 0, 4.8, 0), pv2 = CUR; CUR = tb;
  box(2.9, 0.06, 1.2, 0, 0.74, 0, M.wood, true); box(0.1, 0.7, 0.9, -1.2, 0.35, 0, M.dark, true); box(0.1, 0.7, 0.9, 1.2, 0.35, 0, M.dark, true);
  CUR = pv2;
  [4.5, 5.2, 5.8, 6.5].forEach(function (x) { var ch = prop('modern_arm_chair_01', { keep: true }); place(ch, x, 0, 3.78, 0); });
  [4.6, 6.4].forEach(function (x) { var ch = prop('modern_arm_chair_01', { keep: true }); place(ch, x, 0, 5.9, Math.PI); });
  var lt = prop('classic_laptop', { w: 0.36 }); place(lt, 5.1, 0.77, 4.9, 0.3);
  var pl = prop('potted_plant_02', { h: 0.35 }); place(pl, 5.5, 0.77, 4.8, 0);
  var bd = new T.Mesh(new T.PlaneGeometry(0.62, 0.78), M.chalk); var cb = prop('standing_chalkboard_01', { h: 1.5 }); place(cb, 8.8, 0, 5.2, -0.4); bd.position.set(0, 0.92, 0); cb.add(bd);
  plants([[-10.3, 1.0, 1.4], [10.3, 2.6, 1.3], [10.2, 6.2, 1.5], [-0.8, -6.2, 1.3], [2.2, 6.2, 1.2], [-10.3, 6.3, 1.2]]);
  ceilingLamps(1, [[-6.5, -2], [-2, -2], [3, -2], [-6.5, 2.3], [-2, 2.3], [3, 2.3], [5.5, 4.8]]);
}
function floor3() {
  // server room (glass)
  glassWall(-10.8, -2.7, -4.4, -2.7, 3.2, [5.0, 6.1]); glassWall(-4.4, -2.7, -4.4, -6.8, 3.2, null);
  var rm = new T.Mesh(new T.PlaneGeometry(6.4, 4.1), new T.MeshStandardMaterial({ map: tileTex([6.4 / 1.2, 4.1 / 1.2], [60, 66, 78], 'rgba(20,24,32,.8)', 2), roughness: 0.5 }));
  rm.rotation.x = -Math.PI / 2; rm.position.set(-7.6, 0.014, -4.75); rm.receiveShadow = true; reg(rm, false, true); CUR.add(rm);
  var c = mkCanvas(128, 256); ledCtx = c.getContext('2d'); ledTex = new T.CanvasTexture(c); ledTex.encoding = T.sRGBEncoding;
  ledMat = new T.MeshStandardMaterial({ color: 0x080a10, map: ledTex, emissive: 0xffffff, emissiveMap: ledTex, emissiveIntensity: 1.0, roughness: 0.4 });
  for (var i = 0; i < 5; i++) {
    var z = -6.2 + i * 0.72;
    box(0.98, 2.05, 0.64, -10.28, 1.025, z, M.black, true);
    var fm = new T.Mesh(new T.PlaneGeometry(0.58, 1.9), ledMat); fm.position.set(-9.78, 1.03, z); fm.rotation.y = Math.PI / 2; reg(fm, false, false); CUR.add(fm);
  }
  drawLeds(0);
  var ops = livePanel(512, 256, 2, 0.4, drawOps); wallScreen(-7.7, -6.62, 2.8, 1.4, 2.0, ops, 0);
  // server engineer console station
  buildStation(AG[8]);
  var safe = grp(-2.5, 0, -6.15, 0), pv = CUR; CUR = safe;
  box(0.9, 1.15, 0.75, 0, 0.575, 0, M.dark, true); box(0.78, 1.0, 0.04, 0, 0.58, 0.39, M.steel, true);
  cyl(0.09, 0.05, -0.12, 0.62, 0.43, M.black, false, 16).rotation.x = Math.PI / 2; box(0.05, 0.28, 0.05, 0.25, 0.6, 0.43, M.black, false);
  box(0.08, 0.04, 0.02, 0.25, 0.9, 0.42, new T.MeshStandardMaterial({ color: 0x113311, emissive: new T.Color(0x2eff7a), emissiveIntensity: 1.5 }), false);
  CUR = pv;
  // printer + paper stack at accountant
  box(0.5, 0.26, 0.4, 3.6, 0.13, -4.5, M.white, true); box(0.5, 0.05, 0.4, 3.6, 0.285, -4.5, M.dark, false);
  for (var q = 0; q < 6; q++) box(0.3, 0.012, 0.22, 3.6, 0.32 + q * 0.012, -4.4, M.paper, false);
  coffeeCorner(-4.0, 6.2, Math.PI);
  sofaZone();
  // boss office (glass corner)
  glassWall(5.4, 1.5, 5.4, 6.8, 3.2, null);
  var bwall = glassWall(5.4, 1.5, 10.8, 1.5, 3.2, [1.9, 3.1]);
  var door = new T.Group(); door.position.set(7.3, 0, 1.5); CUR.add(door);
  var dm = new T.Mesh(new T.PlaneGeometry(1.2, 2.2), M.glassInt); dm.position.set(0.6, 1.1, 0); reg(dm, false, false); dm.renderOrder = 3; door.add(dm);
  var dfr = new T.Mesh(new T.BoxGeometry(1.2, 0.05, 0.06), M.mull); dfr.position.set(0.6, 2.2, 0); door.add(dfr); var dfb = dfr.clone(); dfb.position.y = 0.04; door.add(dfb);
  var dh = new T.Mesh(new T.BoxGeometry(0.03, 0.5, 0.05), M.steel); dh.position.set(1.1, 1.0, 0.04); door.add(dh);
  bossDoor = { g: door, a: 0, t: 0 };
  var brug = new T.Mesh(new T.PlaneGeometry(4.6, 4.2), rugMat(rugTex('#3a2f55', ''))); brug.rotation.x = -Math.PI / 2; brug.position.set(8.1, 0.012, 4.2); reg(brug, false, true); CUR.add(brug);
  var fd = prop('metal_office_desk', { sv: [1.45, 1, 1.4] }); place(fd, 8.0, 0, 4.6, 0);
  box(2.9, 0.04, 0.9, 8.0, 0.81, 4.6, M.woodD, true);
  var lap = prop('classic_laptop', { w: 0.4 }); place(lap, 8.5, 0.83, 4.75, Math.PI);
  var fsm = makeScreenMat('#7C5CFF', 2); lap.traverse(function (o) { if (o.isMesh && /screen/.test(o.material.name)) { o.material = fsm.mat; } });
  var fl2 = prop('desk_lamp_arm_01', { h: 0.5 }); place(fl2, 7.1, 0.83, 4.8, 0.3);
  fl2.traverse(function (o) { if (o.isMesh && o.material && /light/.test(o.material.name)) lampMats.push(o.material); });
  var fch = prop('modern_arm_chair_01', { keep: true, s: 1.1 }); place(fch, 8.0, 0, 5.5, Math.PI + 0.12);
  var sf = prop('sofa_02', { w: 1.9 }); place(sf, 10.2, 0, 3.0, -Math.PI / 2);
  var cts = prop('modern_coffee_table_01', { s: 1 }); place(cts, 9.0, 0, 3.0, Math.PI / 2);
  var pl1 = prop('potted_plant_02', { h: 1.1 }); place(pl1, 10.2, 0, 6.2, 0); var pl2 = prop('potted_plant_02', { h: 1.0 }); place(pl2, 5.9, 0, 6.2, 2);
  box(0.4, 1.9, 1.6, 10.5, 0.95, 1.9, M.woodD, true);
  var nm = new T.Mesh(new T.PlaneGeometry(1.2, 0.3), new T.MeshStandardMaterial({ map: (function () { var c = mkCanvas(512, 128), g = c.getContext('2d'); g.fillStyle = '#0A0A12'; g.fillRect(0, 0, 512, 128); drawLogo(g, 70, 64, 100); g.fillStyle = '#fff'; g.font = '700 48px system-ui,Arial'; g.textBaseline = 'middle'; g.fillText('BOSHLIQ XONASI', 140, 64); return ctex(c); })(), roughness: 0.4 }));
  nm.position.set(6.55, 2.55, 1.46); nm.rotation.y = Math.PI; reg(nm, false, false); CUR.add(nm);
  plants([[-10.3, 1.0, 1.4], [-0.8, 6.3, 1.2], [3.0, 6.3, 1.1], [3.5, -0.8, 1.0]]);
  ceilingLamps(2, [[-6.5, -2], [-2, -2], [2, -2], [-2, 2.3], [-6.5, 2.3], [2, 2.3], [-7.6, -4.7], [7.9, 0.4], [8.0, 4.4]]);
}
function drawLeds(t) {
  var g = ledCtx; g.fillStyle = '#05070c'; g.fillRect(0, 0, 128, 256);
  var r = seedRand(Math.floor(t * 3) + 5);
  for (var y = 0; y < 22; y++) {
    g.fillStyle = '#10141c'; g.fillRect(6, 6 + y * 11, 116, 9);
    for (var x = 0; x < 10; x++) { var v = r(); if (v > 0.35) { g.fillStyle = v > 0.93 ? '#ff4b3a' : v > 0.8 ? '#ffb92e' : v > 0.6 ? '#3EE6C2' : '#2E8CFE'; g.fillRect(12 + x * 10, 8 + y * 11, 6, 5); } }
  }
  ledTex.needsUpdate = true;
}
var d_unused;

/* ---------- exterior ---------- */
var billboard, billboard2, skyDay, skyNight, signMat, signMesh, lampHeads = [], gndMesh;
function tree(x, z, s) {
  var g = new T.Group(); g.position.set(x, -0.3, z);
  var tr = new T.Mesh(new T.CylinderGeometry(0.1 * s, 0.17 * s, 2.4 * s, 8), M.bark); tr.position.y = 1.2 * s; reg(tr, true, true); g.add(tr);
  var r = seedRand(Math.floor(x * 7 + z * 13 + 50));
  for (var i = 0; i < 5; i++) {
    var ic = new T.Mesh(new T.IcosahedronGeometry((0.9 + r() * 0.5) * s, 2), M.leaf[i % 4]);
    ic.position.set((r() - 0.5) * 1.5 * s, (2.7 + r() * 1.3) * s, (r() - 0.5) * 1.5 * s); ic.scale.y = 0.85; reg(ic, true, true); g.add(ic);
  }
  scene.add(g);
}
function bench(x, z, ry) {
  var g = grp(x, -0.05, z, ry), prev = CUR; CUR = g;
  box(1.7, 0.06, 0.45, 0, 0.45, 0, M.wood); box(1.7, 0.4, 0.05, 0, 0.7, -0.22, M.wood); box(0.06, 0.45, 0.4, -0.75, 0.22, 0, M.black); box(0.06, 0.45, 0.4, 0.75, 0.22, 0, M.black);
  CUR = prev; scene.add(g);
}
function streetLamp(x, z, ry) {
  var g = grp(x, -0.05, z, ry || 0), prev = CUR; CUR = g;
  cyl(0.05, 4.4, 0, 2.2, 0, M.black, true, 8); box(0.9, 0.05, 0.05, 0.4, 4.4, 0, M.black, false);
  var hd = box(0.4, 0.1, 0.22, 0.8, 4.36, 0, M.lampHead, false); lampHeads.push(hd);
  CUR = prev;
}
function planter(x, z, w, d) { box(w, 0.5, d, x, -0.05 + 0.25, z, M.concrete, true); var s = box(w - 0.15, 0.04, d - 0.15, x, 0.22, z, M.grass, false); }
function buildExterior() {
  var gm = new T.Mesh(new T.PlaneGeometry(500, 500), M.grass); gm.rotation.x = -Math.PI / 2; gm.position.y = -0.33; gm.receiveShadow = true; scene.add(gm); gndMesh = gm;
  M.grass.map.repeat.set(110, 110);
  var pz = new T.Mesh(new T.BoxGeometry(44, 0.3, 18), M.plaza); pz.position.set(0, -0.2, 16); reg(pz, false, true); scene.add(pz);
  var pz2 = new T.Mesh(new T.BoxGeometry(23.4, 0.3, 15.4), M.plaza); pz2.position.set(0, -0.2, 0); reg(pz2, false, true); scene.add(pz2); pz2.scale.set(1, 1, 1);
  var rd = new T.Mesh(new T.PlaneGeometry(500, 9), M.road); rd.rotation.x = -Math.PI / 2; rd.position.set(0, -0.31, 31); rd.receiveShadow = true; scene.add(rd);
  var sw = new T.Mesh(new T.BoxGeometry(500, 0.2, 3), M.plaza); sw.position.set(0, -0.23, 26.5); reg(sw, false, true); scene.add(sw);
  M.plaza.map.repeat.set(44 / 3.2, 18 / 3.2);
  [[-13, 11, 1.1], [13, 11.5, 1.2], [-7.5, 14.5, 1.0], [8, 14.8, 1.05], [-19, 7, 1.3], [19.5, 6, 1.35], [-17, -5, 1.4], [-18, -11, 1.2], [17, -9, 1.3], [19, -3, 1.2], [-8, -14, 1.3], [7, -14, 1.4], [0, -16, 1.2], [-24, 2, 1.5], [25, 10, 1.4]].forEach(function (p) { tree(p[0], p[1], p[2]); });
  [[-13, 11], [13, 11.5], [-7.5, 14.5], [8, 14.8]].forEach(function (p) { planter(p[0], p[1], 1.6, 1.6); });
  bench(-4.5, 12.6, Math.PI); bench(4.5, 12.6, Math.PI); bench(-11, 15.5, 0); bench(11, 15.5, 0);
  [[-8.5, 9.2], [8.5, 9.2], [-14, 17], [14, 17], [0, 20.5], [-20, 9], [20, 9]].forEach(function (p) { streetLamp(p[0], p[1], p[0] > 0 ? Math.PI : 0); });
  [[-2.5, 8.2], [2.5, 8.2]].forEach(function (p) { cyl(0.12, 0.7, p[0] + (p[0] > 0 ? 5.7 : -5.7), 0.3, 9.6, M.dark, true, 8); });
  // skyline backdrops
  skyDay = skylineTex('day'); skyNight = skylineTex('night');
  billboard = new T.Mesh(new T.PlaneGeometry(380, 95), new T.MeshBasicMaterial({ toneMapped: false, fog: false })); billboard.position.set(0, 47.5 - 0.35, -150); scene.add(billboard);
  billboard2 = new T.Mesh(new T.PlaneGeometry(380, 95), new T.MeshBasicMaterial({ toneMapped: false, fog: false })); billboard2.position.set(-150, 47.5 - 0.35, 0); billboard2.rotation.y = Math.PI / 2; scene.add(billboard2);
  var b3 = billboard.clone(); b3.material = billboard.material; b3.position.set(150, 47.5 - 0.35, 0); b3.rotation.y = -Math.PI / 2; scene.add(b3); billboard3 = b3;
}
var billboard3;
function buildRoof() {
  var g = new T.Group(); g.position.y = Y[2] + FH; scene.add(g); ROOF = g; CUR = g;
  slabMesh(M.roofFloor, []);
  box(22.4, 0.9, 0.25, 0, 0.45, 7.0, M.concrete, true); box(22.4, 0.9, 0.25, 0, 0.45, -7.0, M.concrete, true);
  box(0.25, 0.9, 14, -11.0, 0.45, 0, M.concrete, true); box(0.25, 0.9, 14, 11.0, 0.45, 0, M.concrete, true);
  box(22.7, 0.08, 0.4, 0, 0.94, 7.0, M.white, false); box(22.7, 0.08, 0.4, 0, 0.94, -7.0, M.white, false); box(0.4, 0.08, 14.4, -11, 0.94, 0, M.white, false); box(0.4, 0.08, 14.4, 11, 0.94, 0, M.white, false);
  // sign
  box(14.6, 2.8, 0.22, 0, 2.55, 5.4, M.black, true);
  signMat = new T.MeshStandardMaterial({ map: signTex(), roughness: 0.45, emissiveIntensity: 0.15, emissive: new T.Color(0xffffff) });
  signMat.emissiveMap = signMat.map;
  signMesh = new T.Mesh(new T.PlaneGeometry(14.2, 2.66), signMat); signMesh.position.set(0, 2.55, 5.515); reg(signMesh, false, false); g.add(signMesh);
  [-6.2, -2.0, 2.0, 6.2].forEach(function (x) { box(0.14, 1.2, 0.14, x, 0.6 + 0.3, 5.4, M.black, true); });
  // roof equipment
  box(2.4, 2.4, 1.8, 9.7, 1.2, -5.7, M.concrete, true); box(2.5, 0.12, 1.9, 9.7, 2.46, -5.7, M.dark, true);
  [[-6, -2], [-3.2, -2], [1, -3], [5, 0]].forEach(function (p) { box(1.6, 0.95, 1.1, p[0], 0.47, p[1], M.steel, true); cyl(0.38, 0.05, p[0] - 0.3, 0.98, p[1], M.black, false, 16); cyl(0.38, 0.05, p[0] + 0.3, 0.98, p[1], M.black, false, 16); });
  [[-8, 2], [-8, 4.2]].forEach(function (p) { var sp = box(2.0, 0.08, 1.1, p[0], 0.55, p[1], new T.MeshStandardMaterial({ color: col('#1b2a44'), roughness: 0.25, metalness: 0.6 }), true); sp.rotation.x = -0.35; });
  CUR = scene;
}


/* ---------- navigation graph (per floor) ---------- */
var NODES = {}, EDGES = {};
function nid(f, n) { return f + ':' + n; }
function node(id, x, z) { NODES[id] = new T.Vector2(x, z); EDGES[id] = EDGES[id] || []; }
function link(a, b) { if (!NODES[a] || !NODES[b]) { return; } if (EDGES[a].indexOf(b) < 0) EDGES[a].push(b); if (EDGES[b].indexOf(a) < 0) EDGES[b].push(a); }
function findPath(from, to) {
  if (from === to) return [to];
  var dist = {}, prev = {}, open = Object.keys(NODES);
  open.forEach(function (k) { dist[k] = Infinity; }); dist[from] = 0;
  while (open.length) {
    var bi = 0; for (var i = 1; i < open.length; i++) if (dist[open[i]] < dist[open[bi]]) bi = i;
    var u = open.splice(bi, 1)[0]; if (dist[u] === Infinity || u === to) break;
    EDGES[u].forEach(function (v) { var d = dist[u] + NODES[u].distanceTo(NODES[v]); if (d < dist[v]) { dist[v] = d; prev[v] = u; } });
  }
  if (dist[to] === Infinity) return null;
  var p = [to]; while (p[0] !== from) p.unshift(prev[p[0]]);
  return p;
}
var AZ = { A: -2.0, B: 2.3 };
var RES = {};
function acquire(id, a) { if (RES[id] && RES[id] !== a) return false; RES[id] = a; return true; }
function release(id, a) { if (RES[id] === a) delete RES[id]; }
var COFFEE = [{ cart: [-9.4, -6.15], spots: { C1: [-9.9, -5.0], C2: [-8.9, -5.0] } }, { cart: [-9.4, -6.15], spots: { C1: [-9.9, -5.0], C2: [-8.9, -5.0] } }, { cart: [-4.0, 6.2], spots: { C1: [-4.5, 5.1], C2: [-3.5, 5.1] } }];
var MEETX = [4.5, 5.2, 5.8, 6.5];

function buildNav() {
  for (var f = 0; f < 3; f++) {
    var xs = { A: [-9.9, -8.9, -4.25, 0.4, 3.05, 6.3, 9.7], B: [-8.9, -4.25, 0.4, 3.05] };
    function addX(l, x) { x = Math.round(x * 100) / 100; if (xs[l].indexOf(x) < 0) xs[l].push(x); return x; }
    AG.filter(function (d) { return d.f === f; }).forEach(function (d) {
      var off = d.standing ? 0.78 : 0.56, st = sw(d, 0, off), sd = sw(d, 0.85, off);
      node(nid(f, 'S_' + d.k), st.x, st.z); node(nid(f, 'N_' + d.k), sd.x, sd.z); link(nid(f, 'S_' + d.k), nid(f, 'N_' + d.k));
      d.stand = nid(f, 'S_' + d.k); d.side = nid(f, 'N_' + d.k);
      if (d.line !== 'S') { var xx = addX(d.line, sd.x); d.sideX = xx; }
    });
    if (f === 1) MEETX.forEach(function (x) { addX('B', x); });
    if (f === 2) { addX('A', -5.55); addX('A', 7.05); addX('B', -4.5); addX('B', -3.5); }
    var lines = {};
    ['A', 'B'].forEach(function (l) {
      var arr = xs[l].slice().sort(function (a, b) { return a - b; }); lines[l] = arr;
      arr.forEach(function (x, i) { node(nid(f, l + x), x, AZ[l]); if (i) link(nid(f, l + arr[i - 1]), nid(f, l + x)); });
    });
    [-8.9, -4.25, 0.4].forEach(function (x) { link(nid(f, 'A' + x), nid(f, 'B' + x)); });
    AG.filter(function (d) { return d.f === f && d.line !== 'S'; }).forEach(function (d) { link(d.side, nid(f, d.line + d.sideX)); });
    // elevator
    node(nid(f, 'E'), 9.7, -3.4); link(nid(f, 'E'), nid(f, 'A9.7'));
    // coffee
    var cf = COFFEE[f]; Object.keys(cf.spots).forEach(function (k) { node(nid(f, k), cf.spots[k][0], cf.spots[k][1]); });
    if (f < 2) { link(nid(f, 'C1'), nid(f, 'A-9.9')); link(nid(f, 'C2'), nid(f, 'A-8.9')); }
    else { link(nid(f, 'C1'), nid(f, 'B-4.5')); link(nid(f, 'C2'), nid(f, 'B-3.5')); }
    // sofa
    node(nid(f, 'SF1'), -9.35, 3.1); node(nid(f, 'SF2'), -9.35, 3.95); node(nid(f, 'SW'), -8.9, 4.8);
    link(nid(f, 'SF1'), nid(f, 'B-8.9')); link(nid(f, 'SW'), nid(f, 'B-8.9')); link(nid(f, 'SF2'), nid(f, 'SW')); link(nid(f, 'SF1'), nid(f, 'SF2'));
    if (f === 1) MEETX.forEach(function (x, i) { node(nid(f, 'M' + i), x, 4.04); link(nid(f, 'M' + i), nid(f, 'B' + x)); });
    if (f === 2) {
      node(nid(f, 'KN'), 6.3, 0.75); node(nid(f, 'KD'), 7.9, 0.75); node(nid(f, 'BD'), 7.9, 1.5); node(nid(f, 'BI'), 7.9, 2.7); node(nid(f, 'BS'), 7.7, 3.75);
      link(nid(f, 'KN'), nid(f, 'A6.3')); link(nid(f, 'KN'), nid(f, 'KD')); link(nid(f, 'KD'), nid(f, 'BD')); link(nid(f, 'BD'), nid(f, 'BI')); link(nid(f, 'BI'), nid(f, 'BS'));
      node(nid(f, 'SD'), -5.55, -2.7); node(nid(f, 'SI'), -5.55, -3.7);
      link(nid(f, 'SD'), nid(f, 'A-5.55')); link(nid(f, 'SD'), nid(f, 'SI')); link(nid(f, 'SI'), nid(f, 'N_srv'));
    }
  }
}

/* ---------- agents ---------- */
var agents = [], TRAY = [], summaries = [], lastBrief = 0, kotib = null;
var feed = [], pendingCards = [], cardId = 1, revenue = 4280000, stackMeshes = [], trayMeshes = [], doneCount = 0;
var ringTex = (function () {
  var c = mkCanvas(256, 256), g = c.getContext('2d');
  var gr = g.createRadialGradient(128, 128, 20, 128, 128, 128); gr.addColorStop(0, 'rgba(255,255,255,.28)'); gr.addColorStop(0.55, 'rgba(255,255,255,.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 8; g.beginPath(); g.arc(128, 128, 78, 0, 7); g.stroke();
  return new T.CanvasTexture(c);
})();
function findBone(root, names) { var f = null; root.traverse(function (o) { if (!f && o.isBone && names.indexOf(o.name) >= 0) f = o; }); return f; }
function clipBy(g, suffix) { return g.animations.filter(function (a) { return a.name.split('|').pop() === suffix; })[0]; }

var dotTex = (function () { var c = mkCanvas(64, 64), g = c.getContext('2d'); g.fillStyle = '#fff'; g.beginPath(); g.arc(32, 32, 30, 0, 7); g.fill(); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(32, 32, 20, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(32, 32, 15, 0, 7); g.fill(); return new T.CanvasTexture(c); })();
var SHORT = { tah: 'Tahlilchi', tek: 'Tekshiruvchi', ope: 'Operator', qab: 'Qabulxona', pro: 'Prompt', mon: 'Montaj', mdr: 'Moderator', kon: 'Muharrir', srv: 'Server', key: 'Kalit', bux: 'Buxgalter', mkt: 'Marketolog', hr: 'HR', kot: 'Kotib' };
function makeAgent(d, idx) {
  var casual = d.model !== 'human';
  var src = protos[d.model === 'man' ? 'man_casual' : d.model === 'woman' ? 'woman_casual' : 'animated_human'];
  var model = T.SkeletonUtils.clone(src.scene);
  model.scale.setScalar(d.model === 'man' ? 0.395 : d.model === 'woman' ? 0.385 : 0.365);
  var root = new T.Group(); root.add(model);
  var shirt = col(d.color), hair = new T.Color(d.hair).convertSRGBToLinear();
  model.traverse(function (o) {
    if (!o.isSkinnedMesh) return;
    o.material = o.material.clone(); o.castShadow = true; o.receiveShadow = true;
    var n = o.material.name;
    if (casual) {
      if (n === 'Shirt') o.material.color.copy(shirt);
      else if (n === 'Shirt2') o.material.color.copy(shirt).multiplyScalar(0.7);
      else if (/^Hair/.test(n)) o.material.color.copy(hair);
      else if (n === 'Pants') o.material.color.setHex(0x1a1f2b).convertSRGBToLinear();
    } else o.material.color.copy(col('#8590a6'));
  });
  reg(model, true, true);
  var spine = findBone(model, ['Torso', 'Spine2']);
  var mixer = new T.AnimationMixer(model), acts = {};
  function add(name, suffix) { var cl = clipBy(src, suffix); if (cl) acts[name] = mixer.clipAction(cl); }
  if (casual) {
    var pre = d.model === 'man' ? 'Man_' : 'Female_';
    add('idle', pre + 'Idle'); add('walk', pre + 'Walk'); add('sit', pre + 'Sitting'); add('stand', pre + 'Standing'); add('clap', pre + 'Clapping');
  } else { add('idle', 'Idle'); add('walk', 'Walk'); add('crouch', 'Working'); }
  var yaw0 = d.rot + Math.PI;
  var a = {
    d: d, idx: idx, f: d.f, root: root, model: model, mixer: mixer, acts: acts, yaw: yaw0, tyaw: yaw0, node: d.stand, speed: 0,
    sitting: false, atDesk: true, gesture: false, knock: 0, status: 'work', task: pick(d.tasks), count: 6 + Math.floor(Math.random() * 14), held: null,
    pendingChat: null, step: null, ik: { R: 0, L: 0 }, ikT: { R: new T.Vector3(), L: new T.Vector3() }, mode: 'work', casual: casual, seed: Math.random() * 100,
    bones: {
      R: casual ? [findBone(model, ['UpperArmR']), findBone(model, ['LowerArmR']), findBone(model, ['PalmR'])] : [findBone(model, ['RightArm']), findBone(model, ['RightForeArm']), findBone(model, ['RightHand'])],
      L: casual ? [findBone(model, ['UpperArmL']), findBone(model, ['LowerArmL']), findBone(model, ['PalmL'])] : [findBone(model, ['LeftArm']), findBone(model, ['LeftForeArm']), findBone(model, ['LeftHand'])]
    },
    head: findBone(model, ['Head']), curAct: null, placeT: new T.Vector3(), say: null
  };
  var sp = NODES[d.stand];
  a.root.position.set(sp.x, Y[d.f], sp.y);
  var ringMat = new T.MeshBasicMaterial({ map: ringTex, color: new T.Color(d.color).convertSRGBToLinear(), transparent: true, depthWrite: false, toneMapped: false, opacity: 0.95 });
  var ring = new T.Mesh(new T.PlaneGeometry(1.5, 1.5), ringMat); ring.rotation.x = -Math.PI / 2; ring.renderOrder = 2; scene.add(ring);
  a.ring = ring; a.ringMat = ringMat; a.spine = spine;
  var bd = new T.Mesh(new T.BoxGeometry(0.075, 0.105, 0.012), new T.MeshStandardMaterial({ color: col(d.color), roughness: 0.5 }));
  scene.add(bd); a.badge = bd;
  var pickM = new T.Mesh(new T.CylinderGeometry(0.45, 0.45, 1.9, 8), new T.MeshBasicMaterial({ visible: false })); pickM.position.y = 0.95; pickM.userData.agent = a; root.add(pickM); a.pick = pickM;
  scene.add(root);
  var dot = new T.Sprite(new T.SpriteMaterial({ map: dotTex, color: new T.Color(d.color).convertSRGBToLinear(), depthTest: false, transparent: true, toneMapped: false, opacity: 0.95 })); dot.scale.set(0.62, 0.62, 1); dot.renderOrder = 9; dot.visible = false; scene.add(dot); a.dot = dot;
  var el = document.createElement('div'); el.className = 'tag'; el.style.setProperty('--c', d.color);
  el.innerHTML = '<b>' + d.name + '</b><u>' + (SHORT[d.k] || d.name) + '</u><i></i>'; $('tags').appendChild(el); a.tag = el; a.tagStatus = el.querySelector('i');
  el.addEventListener('click', function (e) { e.stopPropagation(); selectAgent(a); });
  agents.push(a);
  if (d.kotib) kotib = a;
  placeAtDesk(a);
  return a;
}
function setStatus(a, s) {
  a.mode = s; a.status = s;
  a.tagStatus.textContent = STATUS[s];
  if (s === 'fix') a.ringMat.color.setRGB(1, 0.15, 0.1); else a.ringMat.color.copy(new T.Color(a.d.color).convertSRGBToLinear());
  if (selected === a) updateCard();
}
function play(a, name, o) {
  o = o || {};
  var next = a.acts[name]; if (!next) next = a.acts.idle;
  if (a.curAct === next && !o.force) { if (o.ts != null) next.setEffectiveTimeScale(o.ts); return; }
  var fade = o.fade != null ? o.fade : 0.35;
  next.reset(); next.enabled = true; next.setEffectiveWeight(1); next.setEffectiveTimeScale(o.ts != null ? o.ts : 1);
  if (o.once) { next.setLoop(T.LoopOnce, 1); next.clampWhenFinished = true; } else { next.setLoop(T.LoopRepeat, Infinity); next.clampWhenFinished = false; }
  if (o.at != null) next.time = o.at;
  if (a.curAct && fade > 0) { next.crossFadeFrom(a.curAct, fade, false); } else if (fade > 0) next.fadeIn(fade);
  next.play(); a.curAct = next;
}
function placeAtDesk(a) {
  var d = a.d, sp = NODES[d.stand]; a.root.position.set(sp.x, Y[d.f], sp.y); a.f = d.f; a.node = d.stand; a.yaw = a.tyaw = d.rot + Math.PI; a.root.rotation.y = a.yaw;
  if (a.casual) { play(a, 'sit', { once: true, fade: 0, at: 1.2 }); a.sitting = true; } else play(a, 'idle', { fade: 0, at: rnd(0, 8) });
  a.atDesk = true; setStatus(a, 'work');
}

/* ---------- results, tray, summaries ---------- */
function makeResult(a) {
  var d = a.d, r = { k: d.res, color: d.color, who: d.name };
  switch (d.res) {
    case 'rev': r.amt = Math.round(rnd(180, 700)) * 1000; r.text = 'tushum hisoboti'; break;
    case 'block': r.n = 1 + Math.floor(rnd(0, 3)); r.text = r.n + ' ta shubhali hisob'; break;
    case 'tickets': r.n = Math.round(rnd(6, 24)); r.text = r.n + ' ta murojaat yopildi'; break;
    case 'users': r.n = Math.round(rnd(3, 12)); r.text = r.n + ' ta yangi foydalanuvchi'; break;
    case 'prompts': r.n = Math.round(rnd(5, 16)); r.text = r.n + ' ta prompt sinovdan o\'tdi'; break;
    case 'videos': r.n = 1; r.id = 5500 + Math.floor(rnd(1, 90)); r.text = 'Video #' + r.id + ' tekshirildi'; break;
    case 'mod': r.n = Math.round(rnd(4, 18)); r.text = r.n + ' ta izoh ko\'rib chiqildi'; break;
    case 'template': r.n = 1; r.text = 'yangi shablon to\'plami tayyor'; break;
    case 'fix': r.text = 'xato tuzatildi'; break;
    case 'keys': r.text = 'API kalit aylantirildi'; break;
    case 'hr': r.text = 'nomzodlar ro\'yxati'; break;
    case 'approval': break;
  }
  if (r.k !== 'approval' && r.k !== 'fix' && Math.random() < 0.2 && CARD_TITLES[d.k]) r.k = 'approval';
  if (r.k === 'approval') { r.title = pick(CARD_TITLES[d.k] || ['Hujjat']); r.amt2 = Math.round(rnd(120, 480)) * 1000; r.text = '"' + r.title + '" tasdiq kutmoqda'; }
  return r;
}
function composeSummary(items) {
  var c = { rev: 0, approval: 0, fix: 0, block: 0, prompts: 0, videos: 0, tickets: 0, users: 0, mod: 0, keys: 0, template: 0, hr: 0 };
  items.forEach(function (r) { if (r.k === 'rev') c.rev += r.amt; else if (r.k === 'approval') c.approval++; else if (r.k === 'fix') c.fix++; else if (r.k === 'block') c.block += r.n; else if (r.n) c[r.k] += r.n; else c[r.k]++; });
  var p = [];
  if (c.rev) p.push('Bugun: ' + mln(c.rev) + ' mln so\'m tushum.');
  if (c.approval) p.push(c.approval + ' ta tasdiq kerak.');
  if (c.fix) p.push(c.fix + ' ta xato tuzatildi.');
  if (c.block) p.push(c.block + ' ta shubhali hisob bloklandi.');
  if (c.prompts) p.push(c.prompts + ' ta prompt sinovdan o\'tdi.');
  if (c.videos) p.push(c.videos + ' ta video tekshirildi.');
  if (c.tickets) p.push(c.tickets + ' ta murojaat yopildi.');
  if (c.users) p.push(c.users + ' ta yangi foydalanuvchi keldi.');
  if (c.mod) p.push(c.mod + ' ta izoh ko\'rib chiqildi.');
  if (c.template) p.push(c.template + ' ta shablon tayyor.');
  if (c.keys) p.push('API kalitlar xavfsiz.');
  if (c.hr) p.push('Kadrlar bo\'yicha yangiliklar bor.');
  p = p.slice(0, 4);
  if (!p.length) return 'Hozircha yangilik yo\'q.';
  if (p[0].indexOf('Bugun') !== 0) p[0] = 'Bugun: ' + p[0].charAt(0).toLowerCase() + p[0].slice(1);
  return p.join(' ');
}
function rebuildTray() {
  trayMeshes.forEach(function (m) { scene.remove(m); }); trayMeshes = [];
  var kd = AG[13], w = sw(kd, -0.7, 0.0), n = Math.min(8, TRAY.length);
  for (var i = 0; i < n; i++) {
    var m = new T.Mesh(new T.BoxGeometry(0.2, 0.005, 0.28), M.paper), st = new T.Mesh(new T.BoxGeometry(0.2, 0.0055, 0.04), new T.MeshStandardMaterial({ color: col(TRAY[TRAY.length - n + i].color) })); st.position.z = -0.12; m.add(st);
    m.position.set(w.x + Math.sin(i * 2.1) * 0.015, Y[2] + 0.825 + i * 0.0062, w.z + Math.cos(i * 1.7) * 0.012); m.rotation.y = Math.sin(i * 3.3) * 0.2 + kd.rot;
    m.castShadow = true; m.receiveShadow = true; scene.add(m); trayMeshes.push(m);
  }
  $('kTray').textContent = TRAY.length;
  if (kotib) kotib.tagStatus.textContent = STATUS[kotib.status] + (TRAY.length ? ' · ' + TRAY.length + ' ta natija' : '');
}
function kotibReceive(r) {
  TRAY.push(r); rebuildTray();
  if (r.k === 'rev') { revenue += r.amt; updateKpi(); }
  addEvent(r.who + ' Kotibga topshirdi: ' + r.text, r.color);
}
var STACK_BASE = new T.Vector3(7.35, Y[2] + 0.835, 4.45);
function rebuildStack() {
  stackMeshes.forEach(function (m) { scene.remove(m); }); stackMeshes = [];
  pendingCards.forEach(function (c, i) {
    var m = new T.Mesh(new T.BoxGeometry(0.2, 0.005, 0.28), M.paper);
    var st = new T.Mesh(new T.BoxGeometry(0.2, 0.0055, 0.04), new T.MeshStandardMaterial({ color: col(c.color) })); st.position.z = -0.12; m.add(st);
    m.position.set(STACK_BASE.x + Math.sin(i * 2.1) * 0.02, STACK_BASE.y + 0.003 + i * 0.0062, STACK_BASE.z + Math.cos(i * 1.7) * 0.015); m.rotation.y = Math.sin(i * 3.3) * 0.12;
    m.castShadow = true; m.receiveShadow = true; scene.add(m); stackMeshes.push(m);
  });
}
function addCard(r) {
  var c = { id: cardId++, title: r.title, dept: r.who, color: r.color, amount: r.amt2 || 0 };
  pendingCards.push(c); rebuildStack(); renderCards();
}
function renderCards() {
  var box = $('cards'); box.innerHTML = '';
  $('pn').textContent = pendingCards.length; $('pn2').textContent = pendingCards.length;
  if (!pendingCards.length) { box.innerHTML = '<div class="empty">Hozircha tasdiq kutayotgan hujjat yo\'q.</div>'; return; }
  pendingCards.slice().reverse().forEach(function (c) {
    var e = document.createElement('div'); e.className = 'pc'; e.style.setProperty('--c', c.color);
    e.innerHTML = '<div class="t"></div><div class="m"></div><div class="b"><button class="ok">Tasdiqlash</button><button class="no">Rad etish</button></div>';
    e.querySelector('.t').textContent = c.title; e.querySelector('.m').textContent = c.dept + (c.amount ? ' · ' + fmt(c.amount) + " so'm" : '');
    e.querySelector('.ok').onclick = function () { resolveCard(c, true); }; e.querySelector('.no').onclick = function () { resolveCard(c, false); };
    box.appendChild(e);
  });
}
function resolveCard(c, ok) {
  var i = pendingCards.indexOf(c); if (i < 0) return; pendingCards.splice(i, 1);
  if (ok) { revenue += c.amount; addEvent('Tasdiqlandi: "' + c.title + '"', '#1FBF95'); } else addEvent('Rad etildi: "' + c.title + '"', '#ff6b5e');
  rebuildStack(); renderCards(); updateKpi();
}
function addEvent(txt, color) {
  feed.unshift({ t: hhmm(), s: txt, c: color }); if (feed.length > 8) feed.pop();
  var ul = $('feed'); ul.innerHTML = '';
  feed.forEach(function (f) { var li = document.createElement('li'); li.innerHTML = '<time></time><span></span>'; li.querySelector('time').textContent = f.t; li.querySelector('span').textContent = f.s; li.style.borderLeft = '3px solid ' + (f.c || '#555'); li.style.paddingLeft = '6px'; ul.appendChild(li); });
}
function addSummary(text) {
  summaries.unshift({ t: hhmm(), s: text }); if (summaries.length > 5) summaries.pop();
  var ul = $('sums'); ul.innerHTML = '';
  summaries.forEach(function (s) { var li = document.createElement('li'); li.innerHTML = '<time></time><p></p>'; li.querySelector('time').textContent = s.t; li.querySelector('p').textContent = s.s; ul.appendChild(li); });
}
function updateKpi() {
  $('kRev').textContent = fmt(revenue) + " so'm";
  $('kMar').textContent = (66 + Math.floor(revenue / 1000) % 5) + '%';
  $('kAct').textContent = agents.length;
}

/* ---------- elevator controller ---------- */
function elevUpdate(dt) {
  var E = ELEV, q = E.queue[0];
  E.door += clamp((E.open ? 1 : 0) - E.door, -dt / 0.8, dt / 0.8);
  if (E.mode === 'moving') {
    var dir = Math.sign(E.destY - E.y); E.y += dir * 1.9 * dt;
    if (dir * (E.destY - E.y) <= 0) { E.y = E.destY; E.curF = E.destF; E.mode = 'idle'; E.idleT = 0; }
  } else {
    if (!q) { E.idleT += dt; if (E.idleT > 4) E.open = false; }
    else {
      E.idleT = 0;
      if (q.st === 'wait') {
        if (E.curF === q.from) { E.open = true; if (E.door > 0.95) q.st = 'board'; }
        else { E.open = false; if (E.door < 0.02) { E.mode = 'moving'; E.destF = q.from; E.destY = Y[q.from]; } }
      } else if (q.st === 'boarded') {
        E.open = false; if (E.door < 0.02) { E.mode = 'moving'; E.destF = q.to; E.destY = Y[q.to]; q.st = 'ride'; }
      } else if (q.st === 'ride' && E.curF === q.to) { E.open = true; if (E.door > 0.95) q.st = 'exit'; }
    }
  }
  if (E.cabin) {
    E.cabin.position.y = E.y + 0.03;
    var o = 0.6 * E.door; E.cd.l.position.x = -0.375 - o; E.cd.r.position.x = 0.375 + o;
    for (var f = 0; f < 3; f++) { var s = E.sd[f], op = (E.mode === 'idle' && E.curF === f) ? 0.42 * E.door : 0; if (s) { s.l.position.x = 9.425 - op; s.r.position.x = 9.975 + op; } }
  }
}

/* ---------- life (generators) ---------- */
function W(t, o) { o = o || {}; o.k = 'wait'; o.t = t; return o; }
function WALK(to) { return { k: 'walk', to: to }; }
var meet = { on: false, who: {}, until: 0, next: 50 };
var hostChat = null;

function* life(a) {
  var d = a.d;
  yield W(rnd(1, 8) + a.idx * 1.1, { interruptible: true });
  while (true) {
    if (a.pendingChat) { yield* hostChat(a); continue; }
    setStatus(a, 'work'); a.task = pick(d.tasks);
    yield W(rnd(10, 20), { interruptible: true });
    if (a.pendingChat) { yield* hostChat(a); continue; }
    var r = Math.random(), ok = false;
    if (d.f === 1 && meet.on && !meet.who[d.k]) ok = yield* goMeet(a);
    else if (d.k === 'srv' && r < 0.3) ok = yield* fixBug(a);
    else if (r < 0.18) ok = yield* goCoffee(a);
    else if (r < 0.32) ok = yield* goChat(a);
    else if (r < 0.40) ok = yield* goRest(a);
    else if (r < 0.9 || d.k === 'srv') ok = yield* goDeliver(a);
    if (ok) { a.count++; }
  }
}
function* lifeK(a) {
  yield W(rnd(2, 5), { interruptible: true });
  while (true) {
    setStatus(a, 'work'); a.task = pick(a.d.tasks);
    yield W(rnd(8, 14), { interruptible: true, until: function () { return TRAY.length >= 5 || (simT - lastBrief > 40 && TRAY.length > 0); } });
    if (a.pendingChat) { yield* hostChat(a); continue; }
    if (TRAY.length >= 5 || (simT - lastBrief > 40 && TRAY.length > 0)) { yield* briefBoss(a); }
    else if (Math.random() < 0.15) { yield* goCoffee(a); }
  }
}
function* leaveDesk(a) { if (a.casual && a.sitting) yield { k: 'stand' }; a.atDesk = false; }
function* backToDesk(a) { yield WALK('S_' + a.d.k); yield { k: 'sit', yaw: a.d.rot + Math.PI }; a.atDesk = true; }
function* goCoffee(a) {
  var f = a.f, spot = acquire(f + 'C1', a) ? 'C1' : acquire(f + 'C2', a) ? 'C2' : null; if (!spot) return false;
  yield* leaveDesk(a); setStatus(a, 'coffee'); a.task = 'Kofe tanaffusi';
  addEvent(a.d.name + ' kofe tanaffusiga chiqdi', a.d.color);
  var cf = COFFEE[f], sp = cf.spots[spot];
  yield WALK(spot); yield { k: 'face', yaw: Math.atan2(cf.cart[0] - sp[0], cf.cart[1] - sp[1]) };
  attachHeld(a, 'mug');
  var n = Math.floor(rnd(2, 4)); for (var i = 0; i < n; i++) { a.sip = 1; yield W(rnd(1.6, 2.4), { sip: true }); }
  a.sip = 0; detachHeld(a); release(f + spot, a);
  setStatus(a, 'walk'); yield* backToDesk(a); return true;
}
function* goRest(a) {
  var f = a.f, spot = acquire(f + 'SF1', a) ? 'SF1' : acquire(f + 'SF2', a) ? 'SF2' : null; if (!spot) return false;
  yield* leaveDesk(a); setStatus(a, 'rest'); a.task = 'Qisqa tanaffus';
  yield WALK(spot); yield { k: 'sit', yaw: Math.PI / 2 };
  yield W(rnd(8, 10));
  yield { k: 'stand' }; release(f + spot, a);
  setStatus(a, 'walk'); yield* backToDesk(a); return true;
}
function* goMeet(a) {
  var f = a.f, spot = null, i;
  for (i = 0; i < 4; i++) if (acquire(f + 'M' + i, a)) { spot = 'M' + i; break; }
  meet.who[a.d.k] = 1; if (!spot) return false;
  yield* leaveDesk(a); setStatus(a, 'meet'); a.task = 'Qisqa yig\'ilish';
  addEvent(a.d.name + ' yig\'ilishga keldi', a.d.color);
  yield WALK(spot); yield { k: 'sit', yaw: 0 };
  yield W(rnd(9, 12), { talk2: true });
  a.gesture = false; yield { k: 'stand' }; release(f + spot, a);
  setStatus(a, 'walk'); yield* backToDesk(a); return true;
}
function* rideTo(a, to) { if (a.f !== to) yield { k: 'ride', to: to }; }
function* goDeliver(a) {
  var d = a.d, res = makeResult(a);
  if (a.atDesk) yield* leaveDesk(a); setStatus(a, 'deliver'); a.task = 'Natijani Kotibga topshirish';
  attachHeld(a, 'card');
  if (a.f < 2) { yield WALK('E'); yield* rideTo(a, 2); }
  yield WALK('KN');
  while (!acquire('KD', a)) yield W(0.6);
  yield WALK('KD'); yield { k: 'face', yaw: Math.PI };
  a.placeT.set(7.9, Y[2] + 0.93, 0.1); a.place = 1; yield W(1.3, { place: true });
  a.place = 0; detachHeld(a); kotibReceive(res);
  yield W(0.5); release('KD', a);
  setStatus(a, 'walk');
  if (d.f < 2) { yield WALK('E'); yield* rideTo(a, d.f); }
  yield* backToDesk(a); return true;
}
function* fixBug(a) {
  yield* leaveDesk(a); a.atDesk = false;
  setStatus(a, 'fix'); a.task = 'Server xatosini tuzatish';
  addEvent('Server xonasi: xato topildi, ' + a.d.name + ' tuzatmoqda', '#ff3b30');
  yield WALK(a.d.k === 'srv' ? 'N_srv' : a.d.side); yield { k: 'face', yaw: Math.PI / 2 };
  yield { k: 'crouch', t: 6 };
  setStatus(a, 'work'); a.ringMat.color.setRGB(0.1, 0.8, 0.35); a.task = 'Xato tuzatildi';
  addEvent('Server xonasi: xato tuzatildi', '#34c759');
  if (a.d.res === 'fix') { var r = { k: 'fix', color: a.d.color, who: a.d.name, text: 'xato tuzatildi' }; a.pendingFix = r; }
  yield W(1.2);
  yield* backToDesk(a); return true;
}
function* goChat(a) {
  var c = agents.filter(function (o) { return o !== a && o.f === a.f && o.d.f === a.d.f && !o.d.kotib && o.atDesk && o.mode === 'work' && !o.pendingChat && o.step && o.step.interruptible; });
  if (!c.length) return false;
  var h = pick(c); if (!acquire(h.d.side, a)) return false;
  var lk = { visitor: a, host: h, state: 'called', who: 0 }; h.pendingChat = lk;
  yield* leaveDesk(a); setStatus(a, 'chat'); a.task = h.d.name + ' bilan suhbat';
  yield WALK(h.d.side);
  var sx = NODES[h.d.side], hx = NODES[h.d.stand];
  yield { k: 'face', yaw: Math.atan2(hx.x - sx.x, hx.y - sx.y) };
  yield W(30, { until: function () { return lk.state === 'ready'; } });
  addEvent(a.d.name + ' va ' + h.d.name + ' suhbatlashmoqda', a.d.color);
  yield W(rnd(4, 6), { talk: lk });
  a.gesture = false; h.gesture = false;
  if (a.acts.clap) yield { k: 'clip', name: 'clap', t: 1.6 };
  lk.state = 'done'; release(h.d.side, a);
  setStatus(a, 'walk'); yield* backToDesk(a); return true;
}
hostChat = function* (a) {
  var lk = a.pendingChat;
  setStatus(a, 'chat'); a.task = lk.visitor.d.name + ' bilan suhbat';
  if (a.casual && a.sitting) yield { k: 'stand' };
  a.atDesk = true;
  var sp = NODES[a.d.side], st = NODES[a.d.stand], fy = Math.atan2(sp.x - st.x, sp.y - st.y);
  yield { k: 'face', yaw: fy };
  lk.state = 'ready';
  yield W(40, { until: function () { return lk.state === 'done'; }, face: fy });
  if (a.acts.clap) yield { k: 'clip', name: 'clap', t: 1.6 };
  a.pendingChat = null;
  yield { k: 'face', yaw: a.d.rot + Math.PI };
  yield { k: 'sit', yaw: a.d.rot + Math.PI };
  setStatus(a, 'work');
};
function* briefBoss(a) {
  var items = TRAY.splice(0, TRAY.length); lastBrief = simT; rebuildTray();
  yield* leaveDesk(a); setStatus(a, 'brief'); a.task = 'Boshliqqa xulosa olib bormoqda';
  attachHeld(a, 'card');
  yield WALK('BD'); yield { k: 'face', yaw: 0 };
  a.knock = 1; yield W(1.4, { knock: true }); a.knock = 0;
  yield WALK('BS'); yield { k: 'face', yaw: 0 };
  var text = composeSummary(items);
  a.say = text; showBubble(text); a.gesture = true; a.task = 'Xulosa: ' + text;
  yield W(8.5);
  a.say = null; hideBubble(); a.gesture = false;
  a.placeT.copy(STACK_BASE).add(new T.Vector3(0, 0.12, 0)); a.place = 1; yield W(1.2, { place: true }); a.place = 0;
  detachHeld(a);
  items.forEach(function (r) { if (r.k === 'approval') addCard(r); });
  addSummary(text); addEvent('Kotib boshliqqa xulosa topshirdi', '#FFD50A');
  yield W(0.5);
  yield WALK('BD'); yield WALK('S_kot'); yield { k: 'sit', yaw: a.d.rot + Math.PI };
  a.atDesk = true; return true;
}

/* held objects */
var heldCardGeo = new T.BoxGeometry(0.21, 0.006, 0.3);
function attachHeld(a, kind) {
  var o;
  if (kind === 'mug') {
    var cup = null; protos['tea_set_01'].scene.traverse(function (n) { if (/cup_small/.test(n.name) && !cup) cup = n; });
    o = new T.Group(); var cl = cup.clone(true); cl.position.set(0, 0, 0); cl.quaternion.identity(); cl.scale.setScalar(1.15); o.add(cl);
    cl.traverse(function (m) { if (m.isMesh) m.castShadow = true; });
    o.userData.off = new T.Vector3(0, -0.045, 0.02);
  } else {
    o = new T.Mesh(heldCardGeo, M.paper); o.castShadow = true;
    var strip = new T.Mesh(new T.BoxGeometry(0.21, 0.007, 0.05), new T.MeshStandardMaterial({ color: col(a.d.color) })); strip.position.z = -0.125; o.add(strip);
    o.userData.off = new T.Vector3(0, 0.0, 0.12);
  }
  scene.add(o); a.held = { obj: o, kind: kind };
}
function detachHeld(a) { if (a.held) { scene.remove(a.held.obj); a.held = null; } }

/* ---------- step engine ---------- */
var WALK_V = 1.35, simT = 0;
function nextStep(a) {
  var r = a.gen.next(); a.step = r.value; var s = a.step; if (!s) return;
  s.e = 0; s.init = false;
  if (s.k === 'walk' && s.to.indexOf(':') < 0) s.to = nid(a.f, s.to);
}
function moveToward(a, tx, tz, v, dt) {
  var p = a.root.position, dx = tx - p.x, dz = tz - p.z, dist = Math.hypot(dx, dz);
  if (dist < 0.05) return true;
  a.tyaw = Math.atan2(dx, dz);
  var stp = Math.min(dist, v * dt); p.x += dx / dist * stp; p.z += dz / dist * stp;
  play(a, 'walk', { ts: clamp(v / WALK_V, 0.4, 1.3) });
  return false;
}
function stepAgent(a, dt) {
  var s = a.step;
  if (!s) { nextStep(a); s = a.step; if (!s) return; }
  var done = false;
  switch (s.k) {
    case 'wait': {
      s.e += dt;
      if (a.sitting) play(a, 'sit', { once: true, fade: 0.2 }); else play(a, 'idle', {});
      if (s.face != null) a.tyaw = s.face;
      if (s.talk) { var tk = s.talk; tk.who = Math.floor(s.e / 1.5) % 2; a.gesture = tk.who === 0; tk.host.gesture = tk.who === 1; }
      if (s.talk2) { a.gesture = ((simT * 0.35 + a.idx * 0.7) % 3) < 1; }
      if (s.interruptible && a.pendingChat) done = true;
      if (s.interruptible && a.d.f === 1 && meet.on && !meet.who[a.d.k] && !a.d.kotib) done = true;
      if (s.until) { if (s.until()) done = true; else if (s.e > s.t) done = true; }
      else if (s.e >= s.t) done = true;
      a.root.position.y = Y[a.f];
      break;
    }
    case 'walk': {
      if (!s.path) { s.path = findPath(a.node, s.to) || [s.to]; s.i = 0; if (s.path[0] === a.node) s.i = 1; setStatusWalkTag(a); }
      a.root.position.y = Y[a.f];
      if (s.i >= s.path.length) { a.node = s.to; a.speed = 0; done = true; break; }
      var wp = NODES[s.path[s.i]], p = a.root.position, dx = wp.x - p.x, dz = wp.y - p.z, dist = Math.hypot(dx, dz);
      var fin = s.i === s.path.length - 1;
      if (dist < 0.07) { s.i++; if (s.i >= s.path.length) { a.node = s.to; a.speed = 0; done = true; } break; }
      var want = fin ? Math.min(WALK_V, 0.3 + dist * 1.5) : WALK_V;
      a.tyaw = Math.atan2(dx, dz);
      want *= clamp(1 - Math.abs(angDiff(a.yaw, a.tyaw)) / 1.3, 0.0, 1.0);
      a.speed += (want - a.speed) * (1 - Math.exp(-7 * dt));
      var stp = Math.min(dist, a.speed * dt);
      p.x += dx / dist * stp; p.z += dz / dist * stp;
      if (a.speed > 0.14) play(a, 'walk', { ts: clamp(a.speed / WALK_V, 0.4, 1.3) }); else play(a, 'idle', {});
      break;
    }
    case 'face': { a.tyaw = s.yaw; play(a, 'idle', {}); s.e += dt; if (Math.abs(angDiff(a.yaw, a.tyaw)) < 0.06 || s.e > 1.5) done = true; break; }
    case 'sit': {
      a.tyaw = s.yaw; s.e += dt;
      if (!s.init) { play(a, 'idle', {}); if (Math.abs(angDiff(a.yaw, a.tyaw)) < 0.08) { s.init = true; s.e = 0; if (a.casual) play(a, 'sit', { once: true, fade: 0.15 }); } }
      else if (!a.casual || s.e > 1.0) { a.sitting = a.casual; done = true; }
      break;
    }
    case 'stand': {
      s.e += dt;
      if (!a.casual || !a.sitting) { done = true; break; }
      if (!s.init) { s.init = true; play(a, 'stand', { once: true, fade: 0.1 }); }
      if (s.e > 0.9) { a.sitting = false; done = true; }
      break;
    }
    case 'clip': { s.e += dt; if (!s.init) { s.init = true; play(a, s.name, { once: true }); } if (s.e >= s.t) done = true; break; }
    case 'crouch': { s.e += dt; if (!s.init) { s.init = true; play(a, 'crouch', { fade: 0.4 }); } if (s.e >= s.t) done = true; break; }
    case 'ride': {
      var E = ELEV;
      if (!s.q) { s.q = { a: a, from: a.f, to: s.to, st: 'wait' }; E.queue.push(s.q); s.ph = 0; a.tyaw = Math.PI; }
      a.root.position.y = (s.ph >= 3 && s.ph < 4) ? E.y + 0.06 : Y[a.f];
      if (s.ph === 0) { play(a, 'idle', {}); a.tyaw = Math.PI; if (s.q.st === 'board') { s.ph = 1; s.q.st = 'boarding'; } }
      else if (s.ph === 1) { if (moveToward(a, E.x, E.cz, 1.1, dt)) { s.ph = 2; s.e = 0; a.tyaw = 0; setStatus(a, 'lift'); } }
      else if (s.ph === 2) { play(a, 'idle', {}); a.tyaw = 0; s.e += dt; if (Math.abs(angDiff(a.yaw, 0)) < 0.2 || s.e > 1.2) { s.q.st = 'boarded'; s.ph = 3; } }
      else if (s.ph === 3) { play(a, 'idle', {}); a.root.position.y = E.y + 0.06; if (s.q.st === 'exit') { s.ph = 4; a.f = s.to; } }
      else if (s.ph === 4) {
        a.root.position.y = Y[a.f]; var en = NODES[nid(a.f, 'E')];
        if (moveToward(a, en.x, en.y, 1.1, dt)) { s.ph = 5; }
      }
      if (s.ph === 5) { var qi = E.queue.indexOf(s.q); if (qi >= 0) E.queue.splice(qi, 1); a.node = nid(a.f, 'E'); a.speed = 0; setStatus(a, 'deliver'); done = true; }
      break;
    }
  }
  if (done) a.step = null;
}
function setStatusWalkTag(a) { if (['rest', 'chat', 'coffee', 'deliver', 'fix', 'brief', 'meet', 'lift'].indexOf(a.mode) < 0) setStatus(a, 'walk'); }

/* ---------- IK (two-bone, world space) ---------- */
var _p0 = new T.Vector3(), _p1 = new T.Vector3(), _p2 = new T.Vector3(), _t = new T.Vector3(), _d = new T.Vector3(), _e = new T.Vector3(), _pv = new T.Vector3(), _a = new T.Vector3(), _b = new T.Vector3();
var _q1 = new T.Quaternion(), _q2 = new T.Quaternion(), _q3 = new T.Quaternion();
function rotBone(bone, from, to) {
  _q1.setFromUnitVectors(from.normalize(), to.normalize());
  bone.getWorldQuaternion(_q2); _q2.premultiply(_q1);
  bone.parent.getWorldQuaternion(_q3); _q3.invert().multiply(_q2);
  bone.quaternion.copy(_q3); bone.updateMatrixWorld(true);
}
function solveArm(chain, target, pole, w) {
  var up = chain[0], lo = chain[1], hd = chain[2]; if (!up || !lo || !hd) return;
  up.getWorldPosition(_p0); lo.getWorldPosition(_p1); hd.getWorldPosition(_p2);
  var l1 = _p0.distanceTo(_p1), l2 = _p1.distanceTo(_p2);
  _t.copy(_p2).lerp(target, w);
  _d.subVectors(_t, _p0); var dist = clamp(_d.length(), 0.06, (l1 + l2) * 0.995); _d.normalize();
  var aa = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist), hh = Math.sqrt(Math.max(0, l1 * l1 - aa * aa));
  _pv.copy(pole); _pv.addScaledVector(_d, -_pv.dot(_d)); if (_pv.lengthSq() < 1e-6) _pv.set(0, -1, 0); _pv.normalize();
  _e.copy(_p0).addScaledVector(_d, aa).addScaledVector(_pv, hh);
  _a.subVectors(_p1, _p0); _b.subVectors(_e, _p0); rotBone(up, _a, _b);
  lo.getWorldPosition(_p1); hd.getWorldPosition(_p2);
  _a.subVectors(_p2, _p1); _b.copy(_d).multiplyScalar(dist).add(_p0).sub(_p1); rotBone(lo, _a, _b);
}
var _f = new T.Vector3(), _r = new T.Vector3(), _hp = new T.Vector3(), _pole = new T.Vector3(), _up3 = new T.Vector3(0, 1, 0);
function applyIK(a, t, dt) {
  var yaw = a.yaw; _f.set(Math.sin(yaw), 0, Math.cos(yaw)); _r.set(-Math.cos(yaw), 0, Math.sin(yaw));
  var d = a.d, wantR = 0, wantL = 0, ph = t + a.seed, tgtR = a.ikT.R, tgtL = a.ikT.L;
  if (a.mode === 'work' && a.atDesk && a.f === d.f && (a.sitting || !a.casual) && !a.pendingChat) {
    var ky = Y[d.f] + d.topY + 0.085, jit = Math.sin(ph * 11) * 0.012, jit2 = Math.sin(ph * 13 + 1.7) * 0.012;
    var wr = sw(d, 0.11 + jit, d.kbZ + 0.02 + jit2 * 2), wl = sw(d, -0.11 + jit2, d.kbZ + 0.02 + jit);
    tgtR.set(wr.x, ky + Math.max(0, Math.sin(ph * 9)) * 0.018, wr.z);
    tgtL.set(wl.x, ky + Math.max(0, Math.sin(ph * 10 + 2)) * 0.018, wl.z);
    wantR = wantL = 1;
  } else if (a.sip) {
    var ph2 = (t * 0.45 + a.seed) % 1, up = ph2 < 0.5 ? Math.sin(ph2 / 0.5 * Math.PI) : 0; up = Math.min(1, up * 1.6);
    a.head.getWorldPosition(_hp);
    tgtR.copy(_hp).addScaledVector(_f, 0.15).add(_pole.set(0, -0.14, 0)).addScaledVector(_r, 0.03);
    wantR = 0.2 + 0.8 * up;
  } else if (a.place) {
    tgtR.copy(a.placeT); wantR = 1;
  } else if (a.knock) {
    a.head.getWorldPosition(_hp);
    tgtR.copy(_hp).add(_pole.set(0, -0.32, 0)).addScaledVector(_f, 0.42 + Math.max(0, Math.sin(t * 16)) * 0.1).addScaledVector(_r, 0.08); wantR = 1;
  } else if (a.gesture) {
    a.head.getWorldPosition(_hp);
    tgtR.copy(_hp).add(_pole.set(0, -0.42 + Math.sin(ph * 5) * 0.06, 0)).addScaledVector(_f, 0.32 + Math.sin(ph * 3.3) * 0.06).addScaledVector(_r, 0.22 + Math.sin(ph * 2.2) * 0.1);
    tgtL.copy(_hp).add(_pole.set(0, -0.5 + Math.sin(ph * 4 + 1) * 0.04, 0)).addScaledVector(_f, 0.25).addScaledVector(_r, -0.25); wantR = 1; wantL = 0.5;
  }
  var k = 1 - Math.exp(-9 * dt); a.ik.R += (wantR - a.ik.R) * k; a.ik.L += (wantL - a.ik.L) * k;
  if (a.ik.R > 0.01) { _pole.set(0, -1, 0).addScaledVector(_r, 0.6).addScaledVector(_f, -0.35); solveArm(a.bones.R, tgtR, _pole, a.ik.R); }
  if (a.ik.L > 0.01) { _pole.set(0, -1, 0).addScaledVector(_r, -0.6).addScaledVector(_f, -0.35); solveArm(a.bones.L, tgtL, _pole, a.ik.L); }
}

/* ---------- agent update ---------- */
var focusTop = Infinity;
function agentVisible(a) { var y = a.root.position.y; return view === 'bino' || (y < focusTop - 0.05 && y > focusTop - FH - 0.5); }
function updateAgent(a, dt, t) {
  stepAgent(a, dt);
  if (!a.step) nextStep(a);
  var dy = angDiff(a.yaw, a.tyaw); a.yaw += dy * (1 - Math.exp(-9 * dt)); a.root.rotation.y = a.yaw;
  var vis = agentVisible(a);
  a.root.visible = vis; a.ring.visible = vis; a.badge.visible = vis; if (a.held) a.held.obj.visible = vis;
  if (a.pendingFix && a.atDesk) { kotibReceiveDirect(a.pendingFix); a.pendingFix = null; }
  a.dot.visible = vis && view === 'bino'; if (a.dot.visible) a.dot.position.set(a.root.position.x, a.root.position.y + 1.95, a.root.position.z);
  if (!vis) return;
  a.mixer.update(dt);
  a.root.updateMatrixWorld(true);
  applyIK(a, t, dt);
  if (a.held) {
    var o = a.held.obj, hb = a.bones.R[2]; hb.getWorldPosition(_hp);
    o.position.copy(_hp).add(o.userData.off.clone().applyAxisAngle(_up3, a.yaw));
    o.rotation.set(0, a.yaw, 0);
    if (a.held.kind === 'card') o.position.y = _hp.y - 0.02;
  }
  if (a.spine) { a.spine.getWorldPosition(_hp); var bf = a.sitting ? 0.13 : 0.12; a.badge.position.set(_hp.x + Math.sin(a.yaw) * bf, _hp.y - 0.04, _hp.z + Math.cos(a.yaw) * bf); a.badge.rotation.y = a.yaw; }
  a.ring.position.set(a.root.position.x, a.root.position.y + 0.02, a.root.position.z);
  var pulse = 1 + Math.sin(t * 3 + a.seed) * 0.04; a.ring.scale.setScalar((selected === a ? 1.25 : 1) * pulse);
  a.ringMat.opacity = a.mode === 'fix' ? 0.75 + Math.sin(t * 8) * 0.25 : 0.95;
}
function kotibReceiveDirect(r) { TRAY.push(r); rebuildTray(); addEvent(r.who + ' Kotibga yozma xabar yubordi: ' + r.text, r.color); }


/* ---------- lights ---------- */
var sun = new T.DirectionalLight(0xffffff, 3);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
var sc = sun.shadow.camera; sc.left = -27; sc.right = 27; sc.top = 24; sc.bottom = -24; sc.near = 5; sc.far = 110;
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04; sun.shadow.radius = 3;
scene.add(sun); scene.add(sun.target);
var hemi = new T.HemisphereLight(0xffffff, 0x888888, 0.5); scene.add(hemi);
var pts = [];
[0, 1, 2].forEach(function (f) { var l = new T.PointLight(0xffc890, 0, 20, 2); l.position.set(0.5, Y[f] + 2.9, 0.5); l.castShadow = false; scene.add(l); pts.push(l); });

/* ---------- looks: day / night ---------- */
var LOOKS = {
  day: { exposure: 0.85, env: 'day', envI: 0.8, bg: '#bcd8f2', fog: '#e8eff6', sun: [0xfff0da, 3.0, [14, 30, 30]], hemi: [0xd8e8ff, 0xc2a888, 0.55], pts: 0, lampOn: 0, scr: 0.6, sky: 'day', sign: 0.12, head: 0, glass: 0.15 },
  night: { exposure: 0.85, env: 'night', envI: 0.06, bg: '#060912', fog: '#0c1226', sun: [0x7d9bff, 0.25, [14, 30, 30]], hemi: [0x31407a, 0x120d10, 0.12], pts: 30, lampOn: 2.4, scr: 1.5, sky: 'night', sign: 1.5, head: 3.2, glass: 0.2 }
};
var look = null, composer = null, bloom = null, finalPass = null, curLook = 'day';
function applyLook(k) {
  var L = LOOKS[k]; look = k; curLook = k;
  renderer.toneMapping = k === 'night' ? T.NoToneMapping : T.ACESFilmicToneMapping; renderer.toneMappingExposure = L.exposure;
  scene.environment = envTex[L.env] || null;
  scene.background = new T.Color(L.bg).convertSRGBToLinear();
  scene.fog = new T.Fog(new T.Color(L.fog).convertSRGBToLinear(), 55, 200);
  sun.color.setHex(L.sun[0]); sun.intensity = L.sun[1]; sun.position.set(L.sun[2][0], L.sun[2][1], L.sun[2][2]); sun.target.position.set(0, 3, 0);
  hemi.color.setHex(L.hemi[0]); hemi.groundColor.setHex(L.hemi[1]); hemi.intensity = L.hemi[2];
  allMats.forEach(function (m) { if (m.isMeshStandardMaterial) { m.envMapIntensity = L.envI; } });
  lampMats.forEach(function (m) { if (m.emissive) { m.emissive.set(0xffc47a); m.emissiveIntensity = L.lampOn; } });
  lampHeads.forEach(function (h) { h.material.emissiveIntensity = L.head; });
  M.lampHead.emissiveIntensity = L.head;
  livePanels.forEach(function (p) { p.base = L.scr; p.mat.emissiveIntensity = L.scr; });
  var sk = L.sky === 'night' ? skyNight : skyDay;
  [billboard, billboard2, billboard3].forEach(function (b) { b.material.map = sk; b.material.needsUpdate = true; });
  M.grass.map = k === 'night' ? M.grassNight : M.grassDay; M.grass.needsUpdate = true;
  M.plaza.color.setHex(k === 'night' ? 0x9aa0b4 : 0xffffff);
  signMat.emissiveIntensity = L.sign;
  setupPost();
  document.querySelectorAll('#looks button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-l') === k); });
  document.body.setAttribute('data-look', k);
  updateLights();
  writeHash();
}
function updateLights() {
  var L = LOOKS[curLook];
  pts.forEach(function (p, f) { p.intensity = (view === 'bino' || f <= view) ? L.pts : 0; });
}
var VIG = {
  uniforms: { tDiffuse: { value: null }, exposure: { value: 1.0 }, vig: { value: 0.9 } },
  vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader: 'uniform sampler2D tDiffuse;uniform float exposure;uniform float vig;varying vec2 vUv;' +
    'vec3 aces(vec3 x){return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.0,1.0);}' +
    'void main(){vec4 c=texture2D(tDiffuse,vUv);vec3 col=aces(c.rgb*exposure);' +
    'col=mix(col,col*vec3(0.92,0.98,1.08),0.35);' +
    'vec2 q=vUv-0.5;float v=1.0-dot(q,q)*vig*1.6;col*=clamp(v,0.0,1.0);' +
    'col=pow(col,vec3(1.0/2.2));gl_FragColor=vec4(col,1.0);}'
};
function setupPost() {
  var w = canvas.clientWidth || 800, h = canvas.clientHeight || 600;
  if (look === 'night' && !composer) {
    try {
      var pr = renderer.getPixelRatio();
      var rt = new T.WebGLRenderTarget(w * pr, h * pr, { type: T.HalfFloatType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter });
      composer = new T.EffectComposer(renderer, rt);
      composer.addPass(new T.RenderPass(scene, camera));
      bloom = new T.UnrealBloomPass(new T.Vector2(w, h), 0.55, 0.6, 0.85); composer.addPass(bloom);
      finalPass = new T.ShaderPass(VIG); composer.addPass(finalPass);
      composer.setSize(w, h);
    } catch (e) { composer = null; $('err').textContent += 'COMPOSER ' + e + '\n'; }
  }
  if (finalPass) finalPass.uniforms.exposure.value = LOOKS.night.exposure;
}

/* ---------- view / camera ---------- */
var view = 'bino', hoverFloor = -1, selected = null, fly = null, follow = null, idleT = 0;
function parseHash() {
  var h = location.hash.replace('#', ''), r = { v: 'bino', l: 'day' };
  if (/night|tun/.test(h)) r.l = 'night';
  var m = h.match(/^(bino|[123])/); if (m) r.v = m[1] === 'bino' ? 'bino' : parseInt(m[1], 10) - 1;
  return r;
}
function writeHash() { var h = (view === 'bino' ? 'bino' : String(view + 1)) + (curLook === 'night' ? '-night' : ''); if (location.hash !== '#' + h) history.replaceState(null, '', '#' + h); }
function binoPose() {
  var asp = camera.aspect, D = Math.max(47, 44 / asp), dir = new T.Vector3(0.5, 0.3, 0.8).normalize(), tgt = new T.Vector3(0, 4.8, 1.0);
  if (asp < 1) tgt.y = 5.0;
  return { pos: tgt.clone().addScaledVector(dir, D), tgt: tgt };
}
function floorPose(f) {
  var asp = camera.aspect, D = Math.max(30, 46 / asp), tgt = new T.Vector3(0, Y[f] + 0.7, 0.4), dir = new T.Vector3(0, 0.62, 0.78).normalize();
  if (asp < 1) dir.set(0, 0.85, 0.5).normalize();
  return { pos: tgt.clone().addScaledVector(dir, D), tgt: tgt };
}
function overviewPose() { return view === 'bino' ? binoPose() : floorPose(view); }
function flyTo(pos, tgt, dur) {
  fly = { t: 0, dur: dur || 1.2, p0: camera.position.clone(), t0: controls.target.clone(), p1: pos, t1: tgt };
  controls.enabled = false;
}
function applyViewVisibility() {
  var b = view === 'bino';
  focusTop = b ? Infinity : Y[view] + FH;
  for (var f = 0; f < 3; f++) { FL[f].visible = b || f <= view; CEIL[f].visible = b; }
  ROOF.visible = b;
  updateLights();
  document.querySelectorAll('#tabs button').forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-v') === String(view)); });
  var fi = $('floorinfo'); if (b) fi.style.display = 'none'; else { fi.style.display = 'block'; fi.textContent = FLOORS[view].n + '-qavat · ' + FLOORS[view].title; fi.style.borderColor = FLOORS[view].accent; }
  $('home').style.display = b && !selected ? 'none' : 'block';
  writeHash();
}
function setView(v, instant) {
  view = v; deselectKeep();
  applyViewVisibility();
  var o = overviewPose();
  if (instant) { camera.position.copy(o.pos); controls.target.copy(o.tgt); fly = null; controls.enabled = true; controls.update(); }
  else flyTo(o.pos, o.tgt, 1.4);
}
function floorOfAgent(a) { return clamp(Math.floor((a.root.position.y + 0.3) / FH), 0, 2); }
function selectAgent(a) {
  selected = a; follow = a; $('acard').style.display = 'block'; $('acard').style.setProperty('--c', a.d.color);
  agents.forEach(function (x) { x.tag.classList.toggle('sel', x === a); });
  var fl = floorOfAgent(a); if (view !== fl) { view = fl; applyViewVisibility(); }
  var p = a.root.position, head = new T.Vector3(p.x, p.y + 1.0, p.z);
  var off = new T.Vector3(2.6, 1.6, 3.6); if (camera.aspect < 1) off.multiplyScalar(1.4);
  flyTo(head.clone().add(off), head, 1.3); updateCard(); $('home').style.display = 'block';
}
function deselectKeep() { selected = null; follow = null; $('acard').style.display = 'none'; agents.forEach(function (x) { x.tag.classList.remove('sel'); }); }
function goHome() { setView('bino'); }
function updateCard() {
  var a = selected; if (!a) return;
  $('an').textContent = a.d.name; $('ar').textContent = FLOORS[a.d.f].n + '-qavat · ' + a.d.role;
  $('as').textContent = STATUS[a.status] || ''; $('at').textContent = a.say ? 'Xulosa taqdim etmoqda' : a.task; $('ac').textContent = a.count + ' ta vazifa';
}
$('home').onclick = goHome;
document.querySelectorAll('#tabs button').forEach(function (b) { b.onclick = function () { var v = b.getAttribute('data-v'); setView(v === 'bino' ? 'bino' : parseInt(v, 10)); }; });
document.querySelectorAll('#looks button').forEach(function (b) { b.onclick = function () { applyLook(b.getAttribute('data-l')); idleT = 0; }; });
window.addEventListener('hashchange', function () { var h = parseHash(); if (h.l !== curLook) applyLook(h.l); if (h.v !== view) setView(h.v); });
$('ptoggle').onclick = function () { document.body.classList.toggle('pclosed'); $('ptoggle').textContent = document.body.classList.contains('pclosed') ? 'Panelni ochish ▾' : 'Panelni yopish ▴'; };

/* pointer: pick agents, hover/click floors */
var downPos = null, rc = new T.Raycaster(), mv = new T.Vector2();
function ndc(e) { var r = canvas.getBoundingClientRect(); mv.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); rc.setFromCamera(mv, camera); }
canvas.addEventListener('pointerdown', function (e) { downPos = [e.clientX, e.clientY]; idleT = 0; });
canvas.addEventListener('wheel', function () { idleT = 0; }, { passive: true });
canvas.addEventListener('pointerup', function (e) {
  if (!downPos || Math.hypot(e.clientX - downPos[0], e.clientY - downPos[1]) > 6) return;
  ndc(e);
  var vis = agents.filter(function (a) { return a.root.visible; }).map(function (a) { return a.pick; });
  var hits = rc.intersectObjects(vis, false);
  if (hits.length) { selectAgent(hits[0].object.userData.agent); return; }
  if (view === 'bino') { var ph = rc.intersectObjects(picks, false); if (ph.length) setView(ph[0].object.userData.floor); }
});
canvas.addEventListener('pointermove', function (e) {
  if (e.pointerType === 'touch' || view !== 'bino' || fly) return;
  ndc(e); var ph = rc.intersectObjects(picks, false); var f = ph.length ? ph[0].object.userData.floor : -1;
  if (f !== hoverFloor) { hoverFloor = f; canvas.style.cursor = f >= 0 ? 'pointer' : 'grab'; markLabels(); }
});
canvas.addEventListener('pointerleave', function () { if (hoverFloor >= 0) { hoverFloor = -1; markLabels(); } });

/* ---------- tags, labels, bubble ---------- */
var labels = [];
FLOORS.forEach(function (F, i) {
  var el = document.createElement('div'); el.className = 'fl'; el.style.setProperty('--c', F.accent);
  el.innerHTML = '<b>' + F.n + '-qavat</b><span> · ' + F.title + '</span>';
  el.addEventListener('mouseenter', function () { hoverFloor = i; markLabels(); });
  el.addEventListener('mouseleave', function () { hoverFloor = -1; markLabels(); });
  el.addEventListener('click', function (e) { e.stopPropagation(); hoverFloor = -1; markLabels(); setView(i); });
  $('tags').appendChild(el); labels.push({ el: el, p: new T.Vector3(11.8, Y[i] + 1.7, 6.2) });
});
function markLabels() { labels.forEach(function (l, i) { l.el.classList.toggle('hv', hoverFloor === i); }); }
var bubbleEl = $('bubble');
function showBubble(t) { bubbleEl.textContent = t; bubbleEl.style.display = 'block'; }
function hideBubble() { bubbleEl.style.display = 'none'; }
var _pv2 = new T.Vector3();
function projectTags() {
  var w = canvas.clientWidth, h = canvas.clientHeight, b = view === 'bino';
  agents.forEach(function (a) {
    var vis = !b && a.root.visible && floorOfAgent(a) === view;
    if (vis) { _pv2.set(a.root.position.x, a.root.position.y + (a.sitting ? 1.62 : 1.95), a.root.position.z).project(camera); vis = _pv2.z < 1 && _pv2.z > -1; }
    a.tag.style.display = vis ? 'block' : 'none';
    if (vis) a.tag.style.transform = 'translate(' + Math.round((_pv2.x * 0.5 + 0.5) * w) + 'px,' + Math.round((-_pv2.y * 0.5 + 0.5) * h) + 'px) translate(-50%,-100%)';
  });
  labels.forEach(function (l, i) {
    var vis = b; if (vis) { _pv2.copy(l.p).project(camera); vis = _pv2.z < 1 && _pv2.z > -1; }
    l.el.style.display = vis ? 'block' : 'none';
    if (vis) l.el.style.transform = 'translate(' + Math.round((_pv2.x * 0.5 + 0.5) * w) + 'px,' + Math.round((-_pv2.y * 0.5 + 0.5) * h) + 'px) translate(0,-50%)';
  });
  if (kotib && kotib.say && kotib.root.visible) {
    _pv2.set(kotib.root.position.x, kotib.root.position.y + 2.15, kotib.root.position.z).project(camera);
    bubbleEl.style.display = 'block';
    var bw = Math.min(280, w - 20), x = clamp(Math.round((_pv2.x * 0.5 + 0.5) * w), bw / 2 + 8, w - bw / 2 - 8);
    bubbleEl.style.width = bw + 'px';
    bubbleEl.style.transform = 'translate(' + (x - bw / 2) + 'px,' + Math.round((-_pv2.y * 0.5 + 0.5) * h) + 'px) translate(0,-100%)';
  } else if (!kotib || !kotib.say) bubbleEl.style.display = 'none';
  else bubbleEl.style.display = 'none';
}

/* ---------- main ---------- */
var clock = new T.Clock(), screenT = 0, ledT = 0;
function resize() {
  var w = canvas.clientWidth || 800, h = canvas.clientHeight || 600;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  if (composer) composer.setSize(w, h);
}
var camLocked = false;
window.addEventListener('resize', function () { resize(); if (!selected && !fly && !camLocked) { var o = overviewPose(); camera.position.copy(o.pos); controls.target.copy(o.tgt); } });

function init() {
  if (failed) return;
  try {
    buildExterior();
    for (var f = 0; f < 3; f++) buildFloor(f);
    buildRoof(); buildCabin(); buildNav();
    AG.forEach(function (d, i) { var a = makeAgent(d, i); a.gen = d.kotib ? lifeK(a) : life(a); });
    feed = []; addEvent('Bino ochildi, agentlar ish boshlashdi', '#7C5CFF');
    renderCards(); addSummary('Kotib hali xulosa tayyorlamadi. Birinchi natijalar kutilmoqda.'); summaries = []; $('sums').innerHTML = '<li class="empty">Kotib hali xulosa tayyorlamadi.</li>';
    var h = parseHash(); view = h.v;
    resize(); applyViewVisibility();
    var o = overviewPose(); camera.position.copy(o.pos); controls.target.copy(o.tgt); controls.update();
    applyLook(h.l);
    for (var q0 = 0; q0 < 3; q0++) fgOp[q0] = view === 'bino' ? LOOKS[curLook].glass : (q0 === view ? 0 : LOOKS[curLook].glass);
    updateKpi(); rebuildTray();
    DBG.split(',').forEach(function (q) {
      var p = q.split(':');
      if (p[0] === 'summary') {
        ['tah', 'tek', 'pro', 'mdr', 'bux'].forEach(function (k, i) { var a = agents.filter(function (x) { return x.d.k === k; })[0]; var r = makeResult(a); if (i === 2) { r.k = 'approval'; r.title = 'Promptni nashrga ruxsat'; r.amt2 = 250000; } TRAY.push(r); });
        TRAY.push({ k: 'fix', color: '#FFD50A', who: 'Server muhandisi', text: 'xato tuzatildi' }); TRAY.push({ k: 'block', n: 2, color: '#22B8CF', who: 'Tekshiruvchi', text: '2 ta shubhali hisob' });
        TRAY[0].k = 'rev'; TRAY[0].amt = 1200000; rebuildTray();
        kotib.gen = (function* () { yield* briefBoss(kotib); yield* lifeK(kotib); })(); kotib.step = null;
      }
      if (p[0] === 'elev') {
        var a = agents[0], en = NODES[nid(0, 'E')]; a.root.position.set(en.x, 0, en.y); a.node = nid(0, 'E'); a.sitting = false; a.atDesk = false; a.yaw = a.tyaw = Math.PI; play(a, 'idle', { fade: 0 });
        a.gen = (function* () { yield* goDeliver(a); yield* life(a); })(); a.step = null;
        var b2 = agents[1], e2 = NODES[nid(0, 'E')]; b2.root.position.set(e2.x - 0.6, 0, e2.y + 0.2); b2.node = nid(0, 'E'); b2.sitting = false; b2.atDesk = false; b2.yaw = b2.tyaw = Math.PI; play(b2, 'idle', { fade: 0 });
        b2.gen = (function* () { yield* goDeliver(b2); yield* life(b2); })(); b2.step = null;
      }
    });
    if (WARM > 0) { for (var s = 0; s < WARM / 0.05; s++) stepSim(0.05); }
    DBG.split(',').forEach(function (q) { var p = q.split(':'); if (p[0] === 'focus') { selectAgent(agents[parseInt(p[1] || '0', 10)]); fly.dur = 0.01; } });
    DBG.split(',').forEach(function (q) { var p = q.split(':'); if (p[0] === 'cam') { var n = p.slice(1).map(parseFloat); camera.position.set(n[0], n[1], n[2]); controls.target.set(n[3], n[4], n[5]); fly = null; camLocked = true; controls.enabled = true; controls.update(); } });
    $('load').style.opacity = 0; setTimeout(function () { $('load').style.display = 'none'; }, 600);
    renderer.setAnimationLoop(frame);
  } catch (e) { $('err').textContent += 'INIT ' + (e.stack || e) + '\n'; $('ltxt').textContent = 'Xatolik: ' + e.message; }
}
function stepSim(dt) {
  simT += dt;
  if (!meet.on && simT > meet.next) { meet.on = true; meet.who = {}; meet.until = simT + 45; }
  if (meet.on && simT > meet.until) { meet.on = false; meet.next = simT + 70 + Math.random() * 30; }
  elevUpdate(dt);
  agents.forEach(function (a) { updateAgent(a, dt, simT); });
  // boss door
  if (bossDoor && kotib) {
    var kp = kotib.root.position, near = kotib.f === 2 && Math.hypot(kp.x - 7.9, kp.z - 1.6) < 1.7;
    bossDoor.a += clamp((near ? 1 : 0) - bossDoor.a, -dt / 0.7, dt / 0.7); bossDoor.g.rotation.y = -ease(bossDoor.a) * 1.55;
  }
  screenT += dt;
  livePanels.forEach(function (p) {
    p.acc += dt;
    if (p.acc >= p.period) { p.acc = 0; if (view === 'bino' || p.fl <= view) { p.t += p.period; p.draw(p.ctx, p.t, p.w, p.h); p.tex.needsUpdate = true; p.mat.emissiveIntensity = p.base * (0.94 + Math.random() * 0.12); } }
  });
  ledT += dt; if (ledT > 0.4 && ledCtx) { ledT = 0; if (view === 'bino' || view === 2) drawLeds(simT); }
}
var kpiT = 0, fgOp = [0.15, 0.15, 0.15];
function frame() {
  var dt = Math.min(clock.getDelta(), 0.1) * SPEED;
  stepSim(dt);
  kpiT += dt; if (kpiT > 1) { kpiT = 0; updateKpi(); if (selected) updateCard(); if (kotib && !kotib.say) kotib.tagStatus.textContent = STATUS[kotib.status] + (TRAY.length ? ' · ' + TRAY.length + ' ta natija' : ''); }
  // facade fade
  for (var f = 0; f < 3; f++) {
    var base = LOOKS[curLook].glass, tg = view === 'bino' ? (hoverFloor === f ? 0 : base) : (f === view ? 0 : base);
    fgOp[f] += (tg - fgOp[f]) * (1 - Math.exp(-8 * dt)); FGLASS[f].opacity = fgOp[f]; FRONT[f].visible = fgOp[f] > 0.03 || (tg > 0 && fgOp[f] > 0.0);
    if (view !== 'bino' && f > view) FRONT[f].visible = false;
    if (tg === 0 && fgOp[f] < 0.03) FRONT[f].visible = false;
  }
  ELEV.cabin.visible = ELEV.y < focusTop - 0.4;
  if (fly) {
    fly.t += dt / fly.dur; var e = ease(Math.min(1, fly.t));
    camera.position.lerpVectors(fly.p0, fly.p1, e); controls.target.lerpVectors(fly.t0, fly.t1, e);
    if (fly.t >= 1) { fly = null; controls.enabled = true; }
  } else if (follow) {
    var p = follow.root.position, nt = new T.Vector3(p.x, p.y + 1.0, p.z), dlt = nt.clone().sub(controls.target).multiplyScalar(0.1);
    controls.target.add(dlt); camera.position.add(dlt);
  }
  idleT += dt / Math.max(SPEED, 0.0001);
  if (curLook === 'night' && view === 'bino' && !fly && !follow && idleT > 10) {
    var tt = (idleT - 10) * 0.06, tgt = controls.target;
    if (!frame.base) frame.base = camera.position.clone().sub(tgt);
    var off = frame.base.clone(); off.applyAxisAngle(_up3, Math.sin(tt) * 0.35); off.multiplyScalar(1 - 0.08 * (0.5 - 0.5 * Math.cos(tt * 0.8)));
    camera.position.copy(tgt).add(off);
  } else frame.base = null;
  controls.update();
  projectTags();
  if (curLook === 'night' && composer) composer.render(); else renderer.render(scene, camera);
}
window.__office = { agents: agents, setView: setView, applyLook: applyLook, THREE: T, scene: scene, camera: camera, controls: controls, ELEV: ELEV, TRAY: TRAY };
})();

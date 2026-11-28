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

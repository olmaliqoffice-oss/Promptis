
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
    sitting: false, atDesk: true, gesture: false, knock: 0, status: 'work', task: pick(d.tasks), count: LIVE ? 0 : 6 + Math.floor(Math.random() * 14), q: [], apiStatus: 'idle', apiOff: false, apiTask: '', held: null,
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
  a.tagStatus.textContent = liveLabel(a, s);
  if (s === 'fix' || (LIVE && a.apiStatus === 'error')) a.ringMat.color.setRGB(1, 0.15, 0.1);
  else if (LIVE && a.apiOff) a.ringMat.color.setRGB(0.35, 0.37, 0.42);
  else a.ringMat.color.copy(new T.Color(a.d.color).convertSRGBToLinear());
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
  if (!LIVE && r.k === 'rev') { revenue += r.amt; updateKpi(); }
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
  if (LIVE) { return liveDecide(c, ok); }
  var i = pendingCards.indexOf(c); if (i < 0) return; pendingCards.splice(i, 1);
  if (ok) { revenue += c.amount; addEvent('Tasdiqlandi: "' + c.title + '"', '#1FBF95'); } else addEvent('Rad etildi: "' + c.title + '"', '#ff6b5e');
  rebuildStack(); renderCards(); updateKpi();
}
function addEvent(txt, color, tm) {
  feed.unshift({ t: tm || hhmm(), s: txt, c: color }); if (feed.length > 8) feed.pop();
  var ul = $('feed'); ul.innerHTML = '';
  feed.forEach(function (f) { var li = document.createElement('li'); li.innerHTML = '<time></time><span></span>'; li.querySelector('time').textContent = f.t; li.querySelector('span').textContent = f.s; li.style.borderLeft = '3px solid ' + (f.c || '#555'); li.style.paddingLeft = '6px'; ul.appendChild(li); });
}
function addSummary(text, tm) {
  summaries.unshift({ t: tm || hhmm(), s: text }); if (summaries.length > 5) summaries.pop();
  var ul = $('sums'); ul.innerHTML = '';
  summaries.forEach(function (s) { var li = document.createElement('li'); li.innerHTML = '<time></time><p></p>'; li.querySelector('time').textContent = s.t; li.querySelector('p').textContent = s.s; ul.appendChild(li); });
}
function updateKpi() {
  if (LIVE) { return liveKpi(); }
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
  if (LIVE) { yield* lifeLive(a); return; }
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
  if (LIVE) { yield* lifeKLive(a); return; }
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
function* goDeliver(a, res0) {
  var d = a.d, res = res0 || makeResult(a);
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
  var lb = LIVE ? live.briefQ.shift() : null, text = lb ? lb.text : composeSummary(items);
  a.say = text; showBubble(text); a.gesture = true; a.task = 'Xulosa: ' + text;
  yield W(Math.max(8.5, text.length / 14));
  a.say = null; hideBubble(); a.gesture = false;
  a.placeT.copy(STACK_BASE).add(new T.Vector3(0, 0.12, 0)); a.place = 1; yield W(1.2, { place: true }); a.place = 0;
  detachHeld(a);
  if (!LIVE) items.forEach(function (r) { if (r.k === 'approval') addCard(r); });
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
  a.ringMat.opacity = (a.mode === 'fix' || (LIVE && a.apiStatus === 'error')) ? 0.75 + Math.sin(t * 8) * 0.25 : (LIVE && a.apiOff) ? 0.4 : (LIVE && a.apiStatus === 'working') ? 0.8 + Math.sin(t * 5) * 0.2 : 0.95;
}
function kotibReceiveDirect(r) { TRAY.push(r); rebuildTray(); addEvent(r.who + ' Kotibga yozma xabar yubordi: ' + r.text, r.color); }

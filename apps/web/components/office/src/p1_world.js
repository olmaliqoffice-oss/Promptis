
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

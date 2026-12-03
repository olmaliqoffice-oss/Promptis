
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
  if (window.__olmaliqTick && window.__olmaliqTick(dt, curLook, view, !!(fly || follow))) { idleT = 0; frame.base = null; } // Olmaliq binosi (olmaliq.js)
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

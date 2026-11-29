/* ---------- LIVE: real admin API (poll /api/admin/office/state every 5 s) ---------- */
var API_KEYS = { tah: 'tahlilchi', tek: 'tekshiruvchi', ope: 'operator', qab: 'qabulxona', pro: 'prompt_muhandisi', mon: 'montaj_nazoratchisi', mdr: 'moderator', kon: 'kontent_muharriri', srv: 'server_muhandisi', key: 'kalit_qoriqchisi', bux: 'buxgalter', mkt: 'marketolog', hr: 'xodimlar_bolimi', kot: 'kotib' };
var byApi = {};
var live = { ok: false, first: true, seen: {}, briefId: null, briefQ: [], kpi: null, tray: 0, polls: 0, busy: {} };
var ACTION_LABEL = {
  'user.block': 'Foydalanuvchini bloklash', 'user.unblock': 'Blokdan chiqarish', 'user.credit_adjust': "Kreditni o'zgartirish",
  'payout.approve': 'Pul yechishni tasdiqlash', 'payout.reject': 'Pul yechishni rad etish', 'prompt.publish': 'Promptni nashr etish',
  'prompt.reject': 'Promptni rad etish', 'prompt.hide': 'Promptni yashirish', 'comment.approve': 'Izohni tasdiqlash', 'comment.hide': 'Izohni yashirish', 'report.resolve': 'Shikoyatni yopish'
};
var SEV_COLOR = { warn: '#FFB020', critical: '#ff3b30' };
function apiAgent(k) { return byApi[k] || null; }
function liveLabel(a, s) {
  if (!LIVE) return STATUS[s];
  if (a.apiOff && s === 'work') return 'Keyin ulanadi';
  if (a.apiStatus === 'error' && s === 'work') return 'Xatolik';
  if (a.apiStatus === 'working' && s === 'work') return 'AI ishlamoqda';
  if (s === 'work') return 'Kutmoqda';
  return STATUS[s];
}
function liveTask(a) {
  if (a.apiOff) return 'Hali ulanmagan (keyin)';
  if (a.apiStatus === 'working') return a.apiTask || 'AI vazifa ustida ishlamoqda';
  if (a.apiStatus === 'error') return a.apiTask || 'Oxirgi ishga tushirishda xato';
  return a.apiTask || 'Navbatdagi ishga tushirishni kutmoqda';
}
function token() { try { return localStorage.getItem('promtis.token') || sessionStorage.getItem('promtis.token'); } catch (e) { return null; } }
function api(path, method) {
  var tk = token();
  if (!tk) return Promise.reject({ status: 401 });
  return fetch('/api' + path, { method: method || 'GET', headers: { Authorization: 'Bearer ' + tk }, cache: 'no-store' }).then(function (r) {
    if (!r.ok) return r.text().then(function (t) { var m = ''; try { m = JSON.parse(t).message || ''; } catch (e) { } throw { status: r.status, message: m }; });
    return r.json();
  }, function () { throw { status: 0 }; });
}
function gate(on, title, msg) {
  $('gate').style.display = on ? 'flex' : 'none';
  if (on) { $('gateT').textContent = title; $('gateP').textContent = msg; }
}
function reportResult(r) {
  var a = apiAgent(r.agentKey);
  return { k: 'rep', id: r.id, color: SEV_COLOR[r.severity] || (a ? a.d.color : '#7C5CFF'), who: a ? a.d.name : r.agentKey, text: r.title, title: r.title, sev: r.severity };
}
function applyState(s) {
  s.agents.forEach(function (x) {
    var a = apiAgent(x.key); if (!a) return;
    a.apiStatus = x.status; a.apiOff = !x.enabled || x.status === 'disabled'; a.apiTask = x.currentTask || '';
    a.count = x.todayCount; a.d.role = x.role || a.d.role;
    if (a.mode === 'work') { a.task = liveTask(a); setStatus(a, 'work'); }
    else if (a.apiStatus === 'error' || a.apiOff) setStatus(a, a.mode);
  });
  // new reports: first poll only seeds (no animation); later ones are carried to the Kotib
  var fresh = s.reports.filter(function (r) { return !live.seen[r.id]; });
  fresh.forEach(function (r) { live.seen[r.id] = 1; });
  if (live.first) {
    s.reports.slice(0, 8).reverse().forEach(function (r) { var rr = reportResult(r); addEvent(rr.who + ': ' + r.title, rr.color, hm(r.createdAt)); });
    s.reports.filter(function (r) { return !r.delivered && r.agentKey !== 'kotib'; }).slice(0, 8).forEach(function (r) { TRAY.push(reportResult(r)); });
    rebuildTray();
  } else {
    fresh.slice().reverse().forEach(function (r) {
      if (r.agentKey === 'kotib') return;
      var a = apiAgent(r.agentKey), rr = reportResult(r); if (!a) return;
      addEvent(rr.who + ': ' + r.title, rr.color);
      if (a.q.length >= 3) kotibReceiveDirect(rr); else a.q.push(rr);
    });
  }
  // brief
  if (s.brief && s.brief.id !== live.briefId) {
    if (live.first) addSummary(s.brief.text, hm(s.brief.createdAt)); else live.briefQ.push({ id: s.brief.id, text: s.brief.text });
    live.briefId = s.brief.id;
  }
  live.kpi = s.kpi; live.tray = s.secretaryTray; liveKpi();
  if (selected) updateCard();
  live.first = false;
}
function hm(iso) { var d = new Date(iso); return isNaN(d) ? hhmm() : ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
function liveKpi() {
  var k = live.kpi; if (!k) return;
  $('kRev').textContent = fmt(k.revenueUzs) + " so'm"; $('kUsr').textContent = k.newUsers;
  $('kVid').textContent = k.videosDone + (k.videosFailed ? ' / ' + k.videosFailed + ' xato' : '');
  $('kAI').textContent = '$' + Number(k.aiCostUsd).toFixed(2);
  $('kAct').textContent = agents.filter(function (a) { return !a.apiOff; }).length;
}
function applyApprovals(list) {
  var sig = list.map(function (x) { return x.id; }).join(',');
  if (sig === live.apSig) return; live.apSig = sig;
  pendingCards = list.map(function (x) {
    var a = apiAgent(x.agentKey), label = ACTION_LABEL[x.action] || x.action;
    return { id: x.id, title: label, dept: (a ? a.d.name : x.agentKey || 'Qo\'lda') + (x.reason ? ' · ' + x.reason : ''), color: a ? a.d.color : '#7C5CFF', amount: 0 };
  });
  rebuildStack(); renderCards();
}
function liveDecide(c, ok) {
  if (live.busy[c.id]) return; live.busy[c.id] = 1;
  api('/admin/approvals/' + c.id + (ok ? '/approve' : '/reject'), 'POST').then(function (r) {
    if (r.status === 'failed') addEvent('Bajarilmadi: "' + c.title + '" — ' + (r.result || ''), '#ff6b5e');
    else if (ok) addEvent('Tasdiqlandi: "' + c.title + '"' + (r.result ? ' — ' + r.result : ''), '#1FBF95');
    else addEvent('Rad etildi: "' + c.title + '"', '#ff6b5e');
  }).catch(function (e) { addEvent('Xato: ' + (e && e.message || 'amal bajarilmadi'), '#ff6b5e'); })
    .then(function () { delete live.busy[c.id]; live.apSig = null; poll(); });
}
function runAgent(a) {
  var b = $('arun'); b.disabled = true; $('amsg').textContent = '';
  api('/admin/agents/' + API_KEYS[a.d.k] + '/run', 'POST').then(function () {
    $('amsg').textContent = 'Ishga tushirildi, natijani kuting…'; addEvent(a.d.name + ' qo\'lda ishga tushirildi', a.d.color); setTimeout(poll, 1500);
  }).catch(function (e) { $('amsg').textContent = 'Bo\'lmadi: ' + (e && e.message || 'xato'); }).then(function () { setTimeout(function () { b.disabled = false; }, 2500); });
}
function poll() {
  if (!token()) { gate(true, 'Kirish kerak', "Ofisni ko'rish uchun administrator sifatida tizimga kiring."); return Promise.resolve(); }
  return Promise.all([api('/admin/office/state'), api('/admin/approvals?status=pending')]).then(function (r) {
    live.ok = true; gate(false); applyState(r[0]); applyApprovals(r[1].items || []);
  }).catch(function (e) {
    live.ok = false;
    if (e && (e.status === 401 || e.status === 403)) gate(true, 'Kirish kerak', e.status === 403 ? 'Bu sahifa faqat administratorlar uchun.' : "Ofisni ko'rish uchun administrator sifatida tizimga kiring.");
    else gate(true, 'Aloqa yo\'q', 'Server bilan aloqa o\'rnatib bo\'lmadi. Qayta urinib ko\'ramiz…');
  });
}
function startLive() {
  agents.forEach(function (a) { byApi[API_KEYS[a.d.k]] = a; a.d.apiKey = API_KEYS[a.d.k]; });
  $('arun').onclick = function () { if (selected) runAgent(selected); };
  poll(); setInterval(poll, 5000);
}
function* lifeLive(a) {
  yield W(rnd(1, 4) + a.idx * 0.6, { interruptible: true });
  while (true) {
    if (a.pendingChat) { yield* hostChat(a); continue; }
    setStatus(a, 'work'); a.task = liveTask(a);
    yield W(rnd(7, 13), { interruptible: true, until: function () { return a.q.length > 0 || a.pendingChat; } });
    if (a.pendingChat) { yield* hostChat(a); continue; }
    if (a.q.length) { yield* goDeliver(a, a.q.shift()); a.task = liveTask(a); continue; }
    if (a.apiStatus === 'working' || a.apiStatus === 'error' || a.apiOff) continue; // busy: stays at the desk
    var r = Math.random();
    if (a.d.f === 1 && meet.on && !meet.who[a.d.k]) yield* goMeet(a);
    else if (r < 0.14) yield* goCoffee(a);
    else if (r < 0.26) yield* goChat(a);
    else if (r < 0.31) yield* goRest(a);
  }
}
function* lifeKLive(a) {
  yield W(rnd(2, 4), { interruptible: true });
  while (true) {
    setStatus(a, 'work'); a.task = liveTask(a);
    yield W(rnd(6, 10), { interruptible: true, until: function () { return live.briefQ.length > 0; } });
    if (a.pendingChat) { yield* hostChat(a); continue; }
    if (live.briefQ.length) { yield* briefBoss(a); }
    else if (a.apiStatus === 'idle' && Math.random() < 0.1) { yield* goCoffee(a); }
  }
}

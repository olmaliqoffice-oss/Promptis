// Promtis web app navigation layer. Runs on top of the untouched Stitch screens and
// wires taps to other screens according to /nav-map.json. It never edits screen markup;
// it only adds click handlers (and cursor:pointer) to elements a rule matches.
(function () {
  var m = location.pathname.match(/^\/s\/([a-z0-9_]+)/);
  if (!m) return;
  var current = m[1];
  // the screen we came from (rules with `from` only apply after one of the listed screens)
  var prev = (document.referrer.match(/\/s\/([a-z0-9_]+)/) || [])[1] || null;

  // Phone fit: a few Stitch screens are 6–36px wider than a 390px phone. Stop the whole page
  // from sliding sideways (clip keeps position:sticky headers working).
  var fit = document.createElement('style');
  fit.textContent = 'html{overflow-x:clip}';
  (document.head || document.documentElement).appendChild(fit);
  var CLICKABLE = 'a,button,[role="button"],label,summary,[onclick]';

  function norm(s) {
    return (s || '').replace(/\s+/g, ' ').trim().toLowerCase();
  }

  function go(to) {
    if (to === 'back') {
      if (history.length > 1 && document.referrer) history.back();
      else location.href = '/s/promtis_asosiy_bosh_sahifa_1';
      return;
    }
    if (to === current) return;
    location.href = '/s/' + to;
  }

  function isIcon(el) {
    return /material-symbols|material-icons/.test(el.getAttribute('class') || '');
  }

  function targetFor(el, rule) {
    if (rule.closest) {
      var c = el.closest(rule.closest);
      if (c) return c;
    }
    return el.closest(CLICKABLE) || el.closest('.cursor-pointer') || el;
  }

  function byText(text, exact) {
    var want = norm(text);
    var out = [];
    var all = document.body.querySelectorAll('*');
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (el.tagName === 'SCRIPT' || el.tagName === 'STYLE') continue;
      var t = norm(el.textContent);
      if (exact ? t !== want : t.indexOf(want) === -1) continue;
      // keep the deepest element that still contains the text
      var deeper = false;
      for (var k = 0; k < el.children.length; k++) {
        var ct = norm(el.children[k].textContent);
        if (exact ? ct === want : ct.indexOf(want) !== -1) {
          deeper = true;
          break;
        }
      }
      if (!deeper) out.push(el);
    }
    return out;
  }

  function byIcon(name) {
    var out = [];
    var all = document.body.querySelectorAll('span,i');
    for (var i = 0; i < all.length; i++) {
      if (isIcon(all[i]) && norm(all[i].textContent) === name) out.push(all[i]);
    }
    return out;
  }

  function find(rule) {
    var els = [];
    try {
      if (rule.selector) els = Array.prototype.slice.call(document.querySelectorAll(rule.selector));
      else if (rule.icon) els = byIcon(rule.icon);
      else if (rule.text) els = byText(rule.text, rule.exact);
    } catch (e) {
      return [];
    }
    if (rule.within) {
      els = els.filter(function (e) {
        return e.closest(rule.within);
      });
    }
    els = els.map(function (e) {
      return rule.selector ? e : targetFor(e, rule);
    });
    if (typeof rule.nth === 'number') els = els[rule.nth] ? [els[rule.nth]] : [];
    return els;
  }

  function bind(el, to) {
    if (el.__promtisNav) return;
    el.__promtisNav = to;
    el.style.cursor = 'pointer';
    // Stitch put inline handlers such as onclick="history.back()" on some buttons; the mapped
    // destination replaces them (the markup itself stays untouched).
    el.onclick = null;
    el.addEventListener(
      'click',
      function (e) {
        e.preventDefault();
        e.stopPropagation();
        go(to);
      },
      true,
    );
  }

  function apply(map) {
    var own = map[current] || { rules: [] };
    var global = map['*'] || { rules: [] };
    var report = [];
    // screen rules first so they win over global ones
    own.rules.concat(global.rules).forEach(function (rule, i) {
      if (rule.except && rule.except.indexOf(current) !== -1) return;
      if (rule.from && rule.from.indexOf(prev) === -1) return;
      var els = find(rule);
      var bound = 0;
      els.forEach(function (el) {
        if (!el.__promtisNav) bound++;
        bind(el, rule.to);
      });
      report.push({ global: i >= own.rules.length, rule: rule, matched: els.length, bound: bound });
    });
    if (/[?&]navcheck\b/.test(location.search)) {
      var pre = document.createElement('pre');
      pre.id = '__navcheck';
      pre.textContent = JSON.stringify({
        rules: report,
        layout: { width: window.innerWidth, scrollWidth: document.documentElement.scrollWidth },
      });
      document.body.appendChild(pre);
    }
    // links pointing at "#" must not jump the page to the top
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href="#"],a[href=""]');
      if (a && !a.__promtisNav) e.preventDefault();
    });
    if (own.auto && !/[?&]navcheck\b/.test(location.search)) setTimeout(function () { go(own.auto.to); }, own.auto.after || 2000);
    if (window.parent !== window) {
      try {
        window.parent.postMessage({ promtisScreen: current }, '*');
      } catch (e) {}
    }
  }

  function start() {
    fetch('/nav-map.json', { cache: 'no-store' })
      .then(function (r) {
        return r.json();
      })
      .then(apply)
      .catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();

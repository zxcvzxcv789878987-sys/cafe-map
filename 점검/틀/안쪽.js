// 앱보다 먼저 화면 안에 들어가는 글. 시계와 위치, 알림, 공유를 가짜로 바꾸고, 화면을 훑어보는 도구(__J)를 둔다.
(function (O) {
  if (window.__J) return;
  // 시계: 정한 때부터 흐른다
  var R = Date, now0 = R.now.bind(R), off = O.off;
  R.now = function () { return now0() + off; };
  window.Date = new Proxy(R, { construct: function (t, a, n) { return a.length ? Reflect.construct(t, a) : new t(t.now()); }, apply: function (t) { return new t(t.now()).toString(); } });
  R.prototype.constructor = window.Date;
  if (location.protocol === 'about:' || !/github\.io$|^cafemap\.kr$/.test(location.hostname)) return;
  // 처음 한 번만 넣는 기기 기억
  //  O.old: 옛 주소를 쓰던 사람. 기억을 옛 주소에만 넣는다. 다른 사람은 이미 옮긴 것으로 한다(B892)
  try { if (!O.old && location.hostname === 'cafemap.kr') localStorage.setItem('cafemap.mv', '1'); } catch (e) { /* 막힘 */ }
  try { if (O.store && !(O.old && location.hostname === 'cafemap.kr') && !sessionStorage.__j) { sessionStorage.__j = 1; for (var k in O.store) localStorage.setItem(k, typeof O.store[k] === 'string' ? O.store[k] : JSON.stringify(O.store[k])); } } catch (e) { /* 막힘 */ }
  // 안드로이드 앱은 시계 줄과 아래 단추 줄(뒤로, 홈, 최근)의 높이를 이렇게 넘긴다. 옛 웹뷰에서는 env(safe-area-inset-*)가 0이라 이 값을 안 쓰는 버튼은 그 줄에 깔린다
  if (O.bars) document.addEventListener('DOMContentLoaded', function () { var s = document.documentElement.style; s.setProperty('--sat', O.bars[0] + 'px'); s.setProperty('--sab', O.bars[1] + 'px'); s.setProperty('--sal', '0px'); s.setProperty('--sar', '0px'); });
  // 아이폰의 사파리에는 칸을 전체 화면으로 키우는 기능이 없어 앱이 직접 키운다
  if (/iPhone/.test(navigator.userAgent)) { delete Element.prototype.requestFullscreen; delete Element.prototype.webkitRequestFullscreen; delete Element.prototype.webkitRequestFullScreen; }
  // 위치
  var G = window.__geo = O.geo || { mode: 'deny' }, W = {}, wn = 0; try { if (sessionStorage.__at) G.at = JSON.parse(sessionStorage.__at); } catch (e) { /* 막힘 */ }
  var pos = function () { return { coords: { latitude: G.at[1], longitude: G.at[0], accuracy: G.acc || 12, altitude: null, altitudeAccuracy: null, heading: G.head === undefined ? null : G.head, speed: G.speed === undefined ? null : G.speed }, timestamp: Date.now() - (G.age || 0) }; };
  var give = function (ok, no) { if (G.mode === 'mute') return; if (G.mode === 'deny' || G.mode === 'off' || G.mode === 'late') { if (no) no({ code: { deny: 1, off: 2, late: 3 }[G.mode], message: '점검', PERMISSION_DENIED: 1, POSITION_UNAVAILABLE: 2, TIMEOUT: 3 }); } else ok(pos()); };
  if (window.Geolocation) {
    Geolocation.prototype.getCurrentPosition = function (ok, no) { setTimeout(function () { give(ok, no); }, G.wait || 20); };
    Geolocation.prototype.watchPosition = function (ok, no) { var n = ++wn; W[n] = [ok, no]; setTimeout(function () { if (W[n]) give(ok, no); }, 20); return n; };
    Geolocation.prototype.clearWatch = function (n) { delete W[n]; };
  }
  // 알림과 공유, 복사, 새 창은 적어 두기만 한다
  var did = window.__did = { share: [], copy: [], open: [], noti: [], buzz: 0 };
  try {
    var sub = function () { return { endpoint: 'https://push.example/' + (O.who || 'x'), toJSON: function () { return { endpoint: this.endpoint, keys: { p256dh: 'BB', auth: 'AA' } }; }, unsubscribe: function () { localStorage.removeItem('__jsub'); return Promise.resolve(true); } }; };
    PushManager.prototype.subscribe = function () { localStorage.setItem('__jsub', 1); return Promise.resolve(sub()); };
    PushManager.prototype.getSubscription = function () { return Promise.resolve(localStorage.getItem('__jsub') ? sub() : null); };
    if (O.noti) { Object.defineProperty(Notification, 'permission', { configurable: true, get: function () { return localStorage.getItem('__jnp') || O.noti; } }); Notification.requestPermission = function () { localStorage.setItem('__jnp', 'granted'); return Promise.resolve('granted'); }; }
  } catch (e) { /* 알림 없는 화면 */ }
  // 진짜 폰 알림이나 윈도우 알림은 절대 띄우지 않는다. 떠 있는 알림은 __notis에 { tag, data }로 넣어 흉내 낸다
  window.__notis = [];
  try {
    if (window.ServiceWorkerRegistration) {
      ServiceWorkerRegistration.prototype.showNotification = function (t, o) { did.noti.push([t, o]); return Promise.resolve(); };
      ServiceWorkerRegistration.prototype.getNotifications = function () { return Promise.resolve(window.__notis.map(function (x) { return { tag: x.tag, data: x.data, title: x.title || '', body: x.body || '', close: function () { window.__notis = window.__notis.filter(function (y) { return y !== x; }); } }; })); };
    }
    if (window.Notification) { var N0 = window.Notification, N1 = function (t, o) { did.noti.push([t, o]); this.close = function () {}; }; N1.requestPermission = N0.requestPermission; Object.defineProperty(N1, 'permission', { get: function () { return N0.permission; } }); window.Notification = N1; }
  } catch (e) { /* 알림 없는 화면 */ }
  Navigator.prototype.share = function (o) { did.share.push(o); return Promise.resolve(); }; Navigator.prototype.canShare = function () { return true; };
  Navigator.prototype.vibrate = function () { did.buzz++; return true; };
  if (navigator.clipboard) try { navigator.clipboard.writeText = function (t) { did.copy.push(t); return Promise.resolve(); }; } catch (e) { /* 막힘 */ }
  window.open = function (u) { did.open.push(String(u)); return null; };

  // ---- 훑어보는 도구 ----
  var J = window.__J = {}, CLICK = 'button,a[href],[role=button],[role=tab],[role=switch],[role=menuitem],[role=option],input,textarea,select,summary,label';
  var norm = function (s) { return String(s || '').replace(/[​‌⁠­]/g, '').replace(/\s+/g, ' ').trim(); };
  J.move = function (at, o) { G.at = at; sessionStorage.__at = JSON.stringify(at); for (var k in o || {}) G[k] = o[k]; G.mode = (o && o.mode) || 'ok'; for (var n in W) give(W[n][0], W[n][1]); };
  // 마지막 움직임 적어 두기: 무엇을 눌렀고 기록이 몇 칸으로 갔는지. 실패했을 때 이유를 찾는 데 쓴다
  var LG = J.lg = [], note = function (s) { LG.push(Math.round(performance.now()) / 1000 + '초 ' + s); if (LG.length > 60) LG.shift(); };
  addEventListener('popstate', function (e) { note('기록 ' + (e.state && e.state.cmLayer ? e.state.d : '바닥')); }, true);
  ['pushState', 'back', 'go'].forEach(function (k) { var f = history[k]; history[k] = function (a) { note({ pushState: '칸 더함', back: '뒤로', go: '기록 옮김' }[k] + (a && a.d !== undefined ? ' ' + a.d : typeof a === 'number' ? ' ' + a : '')); return f.apply(history, arguments); }; });
  ['touchstart', 'click', 'focusin'].forEach(function (k) { addEventListener(k, function (e) { note({ touchstart: '댐', click: '누름', focusin: '글 칸' }[k] + ' ' + J.name(e.target).slice(0, 60)); }, true); });
  J.clicks = 0; addEventListener('click', function () { J.clicks++; }, true);
  J.geoOn = function () { return Object.keys(W).length; };
  // 앱에서 나갔다(true) 들어오기(false)
  var HID = false; Object.defineProperty(Document.prototype, 'hidden', { configurable: true, get: function () { return HID; } }); Object.defineProperty(Document.prototype, 'visibilityState', { configurable: true, get: function () { return HID ? 'hidden' : 'visible'; } });
  J.away = function (on) { if (HID === on) return; HID = on; dispatchEvent(new Event(on ? 'blur' : 'focus')); document.dispatchEvent(new Event('visibilitychange', { bubbles: true })); };
  // 잘린 자리를 뺀, 정말 보이는 네모
  J.box = function (e) {
    if (!e || !e.isConnected || (e.checkVisibility && !e.checkVisibility({ opacityProperty: true, visibilityProperty: true, contentVisibilityAuto: true }))) return null;
    var r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return null;
    var x0 = r.left, y0 = r.top, x1 = r.right, y1 = r.bottom, fixed = getComputedStyle(e).position === 'fixed';
    for (var p = e.parentElement; p && p !== document.documentElement; p = p.parentElement) {
      var c = getComputedStyle(p); if (+c.opacity < .05) return null;
      if (!fixed && (c.overflowX !== 'visible' || c.overflowY !== 'visible') && p !== document.body) { var q = p.getBoundingClientRect(); if (c.overflowX !== 'visible') { x0 = Math.max(x0, q.left); x1 = Math.min(x1, q.right); } if (c.overflowY !== 'visible') { y0 = Math.max(y0, q.top); y1 = Math.min(y1, q.bottom); } }
      if (c.position === 'fixed') fixed = true; else if (fixed && (c.transform !== 'none' || c.filter !== 'none')) fixed = false;
    }
    var full = { l: r.left, t: r.top, r: r.right, b: r.bottom }; x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(innerWidth, x1); y1 = Math.min(innerHeight, y1);
    return x1 - x0 < 1 || y1 - y0 < 1 ? { out: 1, full: full } : { x: x0, y: y0, w: x1 - x0, h: y1 - y0, full: full };
  };
  J.name = function (e) { if (!e) return '없음'; if (e.nodeType !== 1) e = e.parentElement; var t = norm(e.getAttribute('aria-label') || e.innerText || e.getAttribute('placeholder') || '').slice(0, 24); return (t ? '"' + t + '" ' : '') + e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : ''); };
  // 맨 위에서 그 자리를 누르면 닿는 것이 e(또는 그 안)인가
  J.hit = function (e, x, y) { var h = document.elementFromPoint(x, y); return h && (e === h || e.contains(h) || (h.closest && h.closest('label') && h.closest('label').contains(e))) ? null : h || document.documentElement; };
  J.layer = function (e) { while (e && e.parentElement && e.parentElement !== document.body && e.parentElement.id !== 'app') e = e.parentElement; return e; };   // 몸통 바로 아래 칸
  // 반만 연 고른 길 판(B966)은 밀면 스크롤 대신 판이 올라오니 스크롤되는 칸으로 본다
  J.scroller = function (e, x) { var hf = !x && e.closest('body.trmap #panel[data-snap=half] .rtbody'); if (hf && hf.scrollHeight > hf.clientHeight + 1) return hf; for (var p = e.parentElement; p && p !== document.body; p = p.parentElement) { var c = getComputedStyle(p); if (x ? /auto|scroll/.test(c.overflowX) && p.scrollWidth > p.clientWidth + 1 : /auto|scroll/.test(c.overflowY) && p.scrollHeight > p.clientHeight + 1) return p; } return null; };
  var spot = function (b) { return [[.5, .5], [.3, .5], [.7, .5], [.5, .3], [.5, .7], [.15, .5], [.85, .5]].map(function (k) { return [b.x + b.w * k[0], b.y + b.h * k[1]]; }); };
  // 누를 자리. q: 글자나 정규식이나 CSS
  J.all = function (q, inn) {
    var root = inn ? document.querySelector(inn) : document; if (!root) return [];
    if (q.css) return [].slice.call(root.querySelectorAll(q.css));
    var re = q.re ? new RegExp(q.re) : null, want = norm(q.text), S = [[], [], [], []];
    [].forEach.call(root.querySelectorAll(CLICK + ',[tabindex],li,div,span,p,h1,h2,h3,b'), function (e) {
      if (/^(SCRIPT|STYLE)$/.test(e.tagName)) return; var btn = e.matches(CLICK + ',[tabindex]'), a = norm(e.getAttribute('aria-label')), t = norm(e.textContent); if (!btn && (t.length > 80 || e.querySelector(CLICK))) return;
      if (re) { if (re.test(t) || re.test(a)) S[btn ? 0 : 3].push(e); return; }
      if (t === want || a === want) S[btn ? 0 : 1].push(e); else if (btn && (t.indexOf(want) === 0 || a.indexOf(want) === 0)) S[2].push(e); else if (t.indexOf(want) >= 0 || a.indexOf(want) >= 0) S[3].push(e);
    });
    return S[0].concat(S[1], S[2], S[3]);
  };
  J.aim = function (q, o) {
    o = o || {}; var l = J.all(q, o.in), why = '화면에 없음', n = o.nth || 0;
    for (var k = 0; k < l.length; k++) {
      var e = l[k], b = J.box(e); if (!b) continue;
      if (b.out || b.h < Math.min(18, (b.full.b - b.full.t) * .6)) { var s = J.scroller(e) , sx = J.scroller(e, 1); if (s) { var sr = s.getBoundingClientRect(); s.scrollTop += (b.full.t + b.full.b) / 2 - (sr.top + sr.height / 2); } if (sx) { var sq = sx.getBoundingClientRect(); sx.scrollLeft += (b.full.l + b.full.r) / 2 - (sq.left + sq.width / 2); } b = J.box(e); if (!b || b.out) { why = J.name(e) + ' 화면 밖에 있음'; continue; } }
      var pts = spot(b), ok = null, cov = null; for (var i = 0; i < pts.length; i++) { var c = J.hit(e, pts[i][0], pts[i][1]); if (!c) { ok = pts[i]; break; } cov = cov || c; }
      if (!ok && !e.__sc && J.scroller(e)) { e.__sc = 1; e.scrollIntoView({ block: 'center', behavior: 'instant' }); k--; continue; }   // 탭 바 같은 것에 가렸으면 가운데로 넘겨서 한 번 더
      e.__sc = 0; if (!ok) { why = J.name(e) + ' 위를 ' + J.name(cov) + ' 이(가) 가림'; continue; }
      if (n-- > 0) continue;
      return { x: Math.round(ok[0] * 10) / 10, y: Math.round(ok[1] * 10) / 10, name: J.name(e) };
    }
    return { why: why };
  };
  // 걸어 다니며 다 눌러 보기(walk)에 쓰는 것. 지금 맨 위 판의 버튼 이름과 차례
  var TOPS = { panel: '#panel', nsheet: '#nsheet', xinfo: '#xinfo', fdview: '#fdview', dmap: '#dmap' };
  J.root = function (inn) { return inn ? document.querySelector(inn) : document.querySelector(TOPS[J.top()] || '#' + J.top()) || document.body; };
  J.btns = function (inn) { var r = J.root(inn), n = {}; return [].filter.call(r.querySelectorAll('button,a[href],[role=button],[role=switch],[role=tab],summary'), function (e) { var b = J.box(e); return b && !e.disabled && getComputedStyle(e).pointerEvents !== 'none'; }).map(function (e) { var k = norm(e.getAttribute('aria-label') || e.innerText).slice(0, 40) || J.name(e); n[k] = (n[k] || 0) + 1; return { k: k, n: n[k] - 1 }; }); };
  J.aimAt = function (inn, k, n) {
    var r = J.root(inn), l = [].filter.call(r.querySelectorAll('button,a[href],[role=button],[role=switch],[role=tab],summary'), function (e) { return J.box(e) && !e.disabled && (norm(e.getAttribute('aria-label') || e.innerText).slice(0, 40) || J.name(e)) === k; }), e = l[n] || l[0]; if (!e) return { why: '없어짐' };
    var b = J.box(e); if (b.out || b.h < b.full.b - b.full.t - 1 || spot(b).slice(0, 1).some(function (q) { return J.hit(e, q[0], q[1]); })) { e.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }); b = J.box(e); } if (!b || b.out) return { why: '화면 밖' };
    var pts = spot(b), c0 = null; for (var i = 0; i < pts.length; i++) { var c = J.hit(e, pts[i][0], pts[i][1]); if (!c) return { x: pts[i][0], y: pts[i][1], name: J.name(e) }; c0 = c0 || c; } return { why: J.name(c0) + ' 이(가) 가림' };
  };
  J.texts = function () { var o = []; [].forEach.call(document.querySelectorAll('button,a[href],[role=button],[role=switch]'), function (e) { var b = J.box(e); if (b && !b.out && !J.hit(e, b.x + b.w / 2, b.y + b.h / 2)) o.push(norm(e.getAttribute('aria-label') || e.innerText).slice(0, 18) || e.id || e.className); }); return o.slice(0, 40); };
  // 지금 정말 보이는 글자(맨 위 것만)
  J.seen = function (inn) {
    var root = inn ? document.querySelector(inn) : document.body, o = []; if (!root) return '';
    var w = document.createTreeWalker(root, 4), n, seen = new Map();
    while ((n = w.nextNode())) { var t = norm(n.data), e = n.parentElement; if (!t || !e || /^(SCRIPT|STYLE)$/.test(e.tagName)) continue; if (!seen.has(e)) { var b = J.box(e); seen.set(e, b && !b.out && (!J.hit(e, b.x + b.w / 2, b.y + Math.min(b.h / 2, 12)) || getComputedStyle(e).pointerEvents === 'none' || b.w > 60 && !J.hit(e, b.x + 8, b.y + Math.min(b.h / 2, 12)))); } if (seen.get(e)) o.push(t); }
    [].forEach.call(root.querySelectorAll('input,textarea'), function (e) { var b = J.box(e); if (b && !b.out) o.push(norm(e.value || e.placeholder)); });
    return o.join(' ');
  };
  J.has = function (q, inn) { if (q.css) return [].some.call((inn ? document.querySelector(inn) || document : document).querySelectorAll(q.css), function (e) { var b = J.box(e); return b && !b.out; }); var s = J.seen(inn); if (q.re) return new RegExp(q.re).test(s); var w = norm(q.text); return s.indexOf(w) >= 0 || [].some.call((inn ? document.querySelector(inn) || document : document).querySelectorAll('button[aria-label]'), function (e) { var t = norm(e.textContent); if (norm(e.getAttribute('aria-label')) !== w || !t || w.indexOf(t) < 0) return false; var b = J.box(e); return b && !b.out && !J.hit(e, b.x + b.w / 2, b.y + b.h / 2); }); };   // 보이는 글자가 짧은 단추("하차")는 이름표("하차 알림")로도. 글자가 없는 아이콘 단추는 찾지 않는다
  // 아직 움직이는 중인가. 움직이면 무엇 때문인지 글로, 다 멎었으면 ''. 판이나 창처럼 큰 것만 본다(반짝임, 아이콘, 탭의 알약 같은 꾸밈은 기다리지 않는다. 누를 단추가 움직이는지는 tap이 따로 본다)
  J.busy = function (map) {
    if (map && window.cafeMap && cafeMap.isMoving()) return '지도 움직임'; if (!document.getAnimations) return '';
    var l = document.getAnimations(); for (var i = 0; i < l.length; i++) {
      var a = l[i]; if (a.playState !== 'running' || !a.effect) continue; var e = a.effect.target; if (!e || !e.isConnected || e.ownerSVGElement || e.id === 'tabbar' || e.id === 'tabpill') continue;
      var t = a.effect.getComputedTiming(); if (t.endTime === Infinity || t.endTime >= 3000 || !(e.offsetWidth >= 150 && e.offsetHeight >= 50)) continue; return (a.animationName || a.transitionProperty || '움직임') + ' ' + J.name(e).slice(0, 40);
    } return '';
  };
  J.depth = function () { return (history.state && history.state.cmLayer && history.state.d) || 0; };
  // 맨 위에 떠 있는 창. 뒤로 가기가 한 칸씩 가는지 볼 때 이름을 견준다
  // 컴퓨터(1060px부터)는 왼쪽에 이 화면의 카페 목록이 늘 떠 있다. 그것만 있으면 지도 첫 화면이다
  J.dock = function () { if (innerWidth < 1060 || J.depth() > 1) return false; var p = document.getElementById('panel'), t = document.querySelector('#tabbar [aria-current=page]'), q = document.getElementById('q'); return !p.hidden && p.getBoundingClientRect().left < 100 && (!t || t.getAttribute('data-tab') === 'map') && !(q && q.value) && !p.querySelector('h1.hcopy,.rtseg'); };
  J.top = function () {
    var ids = ['waitov', 'coach', 'lvup', 'celeb', 'nbpop', 'egrev', 'fral', 'cmpick', 'cmsheet', 'ssheet', 'omenu', 'mcdd', 'bview', 'pview', 'rvbig', 'fdview', 'xinfo', 'dmap', 'osheet', 'vsheet', 'nsheet', 'panel'], best = null;
    ids.forEach(function (id) { var e = document.getElementById(id), b = e && !e._gone && J.box(e); if (b && !b.out) { var h = document.elementFromPoint(b.x + b.w / 2, b.y + b.h / 2); if (h && e.contains(h) && !best) best = id; } }); return !best || best === 'panel' && J.dock() ? 'map' : best;
  };
  // 화면 전체 훑기. 문제를 글로 돌려준다
  J.look = function (o) {
    o = o || {}; var bad = [], W0 = innerWidth, H0 = innerHeight, skip = o.skip || [];
    var add = function (kind, e, t) { var s = kind + ': ' + (e ? J.name(e) + ' ' : '') + (t || ''); if (!skip.some(function (r) { return new RegExp(r).test(s); }) && bad.indexOf(s) < 0) bad.push(s); };
    var fail = document.querySelector('#loading[data-fail]'); if (fail) add('켜다가 막힘', fail);
    if (document.documentElement.scrollWidth > W0 + 1) add('화면이 옆으로 밀림', null, document.documentElement.scrollWidth + 'px');
    var btns = [], all = document.querySelectorAll('button,a[href],[role=button],[role=tab],[role=switch],input:not([type=hidden]):not([type=file]),textarea,select');
    [].forEach.call(all, function (e) {
      if (e.closest('.maplibregl-ctrl') || e.disabled) return; var b = J.box(e); if (!b) return;
      if (b.out) return;
      var c = getComputedStyle(e); if (c.pointerEvents === 'none') return;
      var sx = J.scroller(e, 1), sy = J.scroller(e), f = b.full;
      if (!sx && !e.closest('.maplibregl-marker') && (f.r > W0 + 1.5 || f.l < -1.5)) add('화면 밖으로 나감', e, '왼쪽 ' + Math.round(f.l) + ' 오른쪽 ' + Math.round(f.r));
      if (!sy && !e.closest('#panel,#nsheet') && f.b > H0 + 1.5 && f.t < H0 - 4) add('아래로 잘림', e, '아래 ' + Math.round(f.b));
      if (o.inset && !sy && b.w < W0 - 2 && !J.hit(e, b.x + b.w / 2, b.y + b.h / 2)) { if (f.t < o.inset[0] - 2) add('시계 줄에 걸림', e, '위 ' + Math.round(f.t)); if (f.b > H0 - o.inset[1] + 2) add('탐색 바에 깔림', e, '아래 ' + Math.round(f.b)); }
      var cx = b.x + b.w / 2, cy = b.y + b.h / 2, h = J.hit(e, cx, cy);
      if (h && (e.closest('.maplibregl-marker') && !h.closest('.maplibregl-marker') || pop(h) && !pop(e))) return;   // 지도 위 핀은 무엇에 덮여도 된다. 펼친 작은 메뉴도 아래 것을 덮는다
      if (h) {   // 다른 것이 위에 있다. 아래에서 올라온 시트(폭이 화면만 하고 바닥에 닿음)가 덮은 것은 괜찮다
        if (spot(b).some(function (p) { return !J.hit(e, p[0], p[1]); })) { if (h.closest('button,a[href],[role=button]') && J.layer(h) === J.layer(e) && !/sticky|fixed/.test(posUp(h, e))) add('버튼이 겹침', e, '위에 ' + J.name(h.closest('button,a[href],[role=button]'))); return; }
        var Lh = J.layer(h), Le = J.layer(e), big = Lh && J.box(Lh); if (Lh && Lh.id === 'toast') return; if (Lh !== Le) { if (!sy && big && !big.out && !(big.w > W0 - 4 && big.y + big.h > H0 - 4) && big.w * big.h < W0 * H0 * .25 && b.h > 14 && b.w > 14) add('다른 것에 가림', e, '위에 ' + J.name(h)); return; }
        if (sy && (/sticky|fixed|absolute/.test(posUp(h, e)) || b.y <= sy.getBoundingClientRect().top + 60 || b.y + b.h >= sy.getBoundingClientRect().bottom - 90)) return;
        if (/sticky|fixed|absolute/.test(posUp(h, e))) return;
        add('가려서 누를 수 없음', e, '위에 ' + J.name(h)); return;
      }
      btns.push([e, b]);
      if (b.w >= 1 && e.tagName === 'BUTTON' && e.scrollWidth > e.clientWidth + 2 && c.overflowX === 'hidden' && c.textOverflow !== 'ellipsis' && norm(e.innerText) && !e.querySelector('svg,img')) add('글자가 잘림', e, e.scrollWidth + '>' + e.clientWidth);
    });
    for (var i = 0; i < btns.length; i++) for (var j = i + 1; j < btns.length; j++) {
      var A = btns[i], B = btns[j]; if (A[0].contains(B[0]) || B[0].contains(A[0]) || !pop(A[0]) !== !pop(B[0])) continue; if (A[0].closest('label') && A[0].closest('label').contains(B[0])) continue;
      if (J.scroller(A[0]) !== J.scroller(B[0]) && (bar(A[0], B[0]) || bar(B[0], A[0]))) continue;
      var ox = Math.min(A[1].x + A[1].w, B[1].x + B[1].w) - Math.max(A[1].x, B[1].x), oy = Math.min(A[1].y + A[1].h, B[1].y + B[1].h) - Math.max(A[1].y, B[1].y);
      var sm = A[1].w * A[1].h < B[1].w * B[1].h ? A : B, bg = sm === A ? B : A; if (sm[1].x >= bg[1].x - 1 && sm[1].y >= bg[1].y - 1 && sm[1].x + sm[1].w <= bg[1].x + bg[1].w + 1 && sm[1].y + sm[1].h <= bg[1].y + bg[1].h + 1 && sm[1].w * sm[1].h * 4 < bg[1].w * bg[1].h) continue;   // 큰 사진 위에 얹은 작은 버튼
      if (ox > 3 && oy > 3 && ox * oy > .12 * Math.min(A[1].w * A[1].h, B[1].w * B[1].h)) add('버튼이 겹침', A[0], '와 ' + J.name(B[0]) + ' ' + Math.round(ox) + 'x' + Math.round(oy));
    }
    // 세로로 넘기는 칸이 옆으로도 밀리는가, 화면 밖으로 나간 글
    [].forEach.call(document.querySelectorAll('#panel,#nsheet,#xinfo .xbox,.xpage,#dmap,.xbody'), function (e) { var b = J.box(e); if (b && !b.out && e.scrollHeight > e.clientHeight + 2 && e.scrollWidth > e.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(e).overflowX)) add('판이 옆으로 밀림', e, e.scrollWidth + '>' + e.clientWidth); });
    var w = document.createTreeWalker(document.body, 4), n, rg = document.createRange(), cnt = 0;
    while ((n = w.nextNode()) && cnt < 1500) { if (!norm(n.data)) continue; var pe = n.parentElement; if (!pe || /^(SCRIPT|STYLE)$/.test(pe.tagName)) continue; var pb = J.box(pe); if (!pb || pb.out) continue; cnt++; rg.selectNodeContents(n); var rr = rg.getBoundingClientRect(); if (rr.width && (rr.right > W0 + 2 || rr.left < -2) && !J.scroller(pe, 1) && !clipped(pe) && !moving(pe) && !J.hit(pe, pb.x + pb.w / 2, pb.y + pb.h / 2)) add('글자가 화면 밖', pe, Math.round(rr.left) + '~' + Math.round(rr.right)); if (/undefined|\[object |NaN(?![a-z])/.test(n.data) && !J.hit(pe, pb.x + pb.w / 2, pb.y + pb.h / 2)) add('이상한 글자', pe, norm(n.data).slice(0, 40)); }
    // 회색 줄이 끝나지 않음
    [].forEach.call(document.querySelectorAll('.skl,.skc,.skb,#loading:not([hidden])'), function (e) { var b = J.box(e); if (b && !b.out && !J.hit(e, b.x + b.w / 2, b.y + b.h / 2)) add('불러오기가 끝나지 않음', e.closest('.skl') || e); });
    // 빈 화면
    var t = J.top(), te = t !== 'map' && document.getElementById(t); if (te && !norm(te.innerText) && !te.querySelector('svg,img,canvas,iframe,video')) add('빈 화면', te);
    return bad;
  };
  // 길게 넘기는 판을 끝까지 내렸을 때 마지막 버튼이 탭 바 같은 것에 가리지 않는가
  J.end = function () {
    var bad = []; [].forEach.call(document.querySelectorAll('#panel,#nsheet,#xinfo,#xinfo .xbox,#fdview,#dmap,.xbody,#panel *,#xinfo *'), function (s) {
      var c = getComputedStyle(s); if (!/auto|scroll/.test(c.overflowY) || s.scrollHeight < s.clientHeight + 8) return; var b = J.box(s); if (!b || b.out || b.h < 120 || J.hit(s, b.x + b.w / 2, b.y + b.h / 2)) return;
      var t0 = s.scrollTop; s.scrollTop = 1e6; var l = [].filter.call(s.querySelectorAll('button,a[href],[role=button],input'), function (e) { var q = J.box(e); return q && !q.out && !e.disabled && getComputedStyle(e).pointerEvents !== 'none'; }), e = l[l.length - 1], q = e && J.box(e);
      if (q && spot(q).every(function (k) { return J.hit(e, k[0], k[1]); })) bad.push('끝까지 내려도 가림: ' + J.name(e) + ' 위에 ' + J.name(J.hit(e, q.x + q.w / 2, q.y + q.h / 2)));
      s.scrollTop = t0;
    }); return bad;
  };
  function pop(e) { return e.closest('#omenu,#mcdd,.psmenu,[role=menu]'); }   // 펼친 작은 메뉴
  function bar(x, y) { for (; x && !x.contains(y); x = x.parentElement) if (/sticky|fixed|absolute/.test(getComputedStyle(x).position) && getComputedStyle(x).backgroundColor !== 'rgba(0, 0, 0, 0)' || x.id === 'tabbar' || x.id === 'omenu') return true; return false; }   // 다른 것 위에 떠 있는 막대나 작은 메뉴인가
  function posUp(h, e) { var s = ''; for (; h && !h.contains(e); h = h.parentElement) s += getComputedStyle(h).position + ' '; return s; }
  function clipped(e) { for (var p = e; p && p !== document.body; p = p.parentElement) { var c = getComputedStyle(p); if (c.overflowX !== 'visible' && p.getBoundingClientRect().right <= innerWidth + 1) return true; } return false; }
  function moving(e) { for (var p = e; p && p !== document.body; p = p.parentElement) if (/marquee|roll|tick/i.test(p.className || '')) return true; return false; }
})(__OPT__);

// 폰 홈 화면에 추가해서 앱처럼 쓰기 위한 파일. 한 번 받은 자료를 폰에 넣어 두어서 두 번째부터 빨리 뜨게 한다.
const V = 'cafe-map-v2';   // 자료에 새 칸이 생기면 숫자를 올린다(폰에 넣어 둔 옛 자료를 버린다).
// bounds.json(지도의 시도, 시군구 점선)과 legal/<코드>.json(동 경계)도 큰 자료로 다룬다(2026-12-03). 안 그러면 열 때마다 통째로 다시 받는다.
// pre.js(B337, 켤 때 하던 셈을 미리 해 둔 것)와 dates.js(B702, 카페 자료를 만든 날)도 카페 자료와 같이 바뀌므로 같게 다룬다. 켤 때마다 서버에 묻느라 늦어지지 않게.
// B1368 카페 자료는 data/의 것(가볍게 다시 적은 것)을 쓴다. apts.js는 아파트 이름, rail.js는 지하철 노선
const BIG = /\/(cafes|regions|legal|pre|dates|apts|rail)\.js$|\/bounds\.json$|\/legal\/\d+\.json$/;
// B1253(사용자 2026-12-30 아이폰 캡처, 데이터가 안 되는 곳에서 흰 화면) 신호는 잡히는데 답이 없으면 받기가 실패하지도 끝나지도 않아 화면 파일을 끝없이 기다렸다.
//  이제 2.5초 안에 답이 없거나 12초 안에 다 받지 못하면 넣어 둔 것으로 앱을 띄우고, 받던 것은 뒤에서 마저 받아 다음에 쓴다. 한 번 답이 없었으면 10초 동안은 기다리지 않고 바로 넣어 둔 것을 준다.
let dull = 0;
const limit = (p, ms) => new Promise((ok, no) => { const t = setTimeout(() => no(new Error('답 없음')), ms); p.then(v => { clearTimeout(t); ok(v); }, x => { clearTimeout(t); no(x); }); });
// 지도를 그리는 프로그램, 글꼴, 바탕 지도의 모양은 다른 서버에 있어 넣어 두지 않았다. 그래서 인터넷이 안 되면 지도가 나오지 않았다. 판 번호가 붙은 것(FIX)은 바뀌지 않으니 넣어 둔 것을 바로 쓴다.
const FIX = /^https:\/\/(unpkg\.com\/maplibre-gl@|cdn\.jsdelivr\.net\/gh\/orioncactus\/pretendard@|tiles\.openfreemap\.org\/fonts\/)/, LOOK = /^https:\/\/tiles\.openfreemap\.org\/(styles\/|sprites\/|planet$)/;
const out = u => fetch(u, { mode: 'cors', credentials: 'omit' });
// 처음 들어온 날에는 이 파일이 화면보다 늦게 켜져서 아무것도 넣어 두지 못했다. 한 번만, 화면 파일과 거기 적힌 스크립트를 브라우저가 받아 둔 사본에서 꺼내 넣는다
const SHELL = './shell-ok';
let filling = 0;
// B1367 화면 파일(index.html)이 부르는 조각(app/이름.내용.js). 내용이 바뀌면 이름도 바뀌니 넣어 둔 것을 서버에 묻지 않고 바로 쓴다
// B1368 화면 파일에 적힌 자료(data/의 것)와, 지도가 뜬 뒤에 받는 자료(CAFE_LATE)의 주소
const datas = t => [...new Set(t.match(/\bdata\/[\w-]+\.js/g) || [])].map(f => new URL(f, self.registration.scope).href);
const lates = t => ((t.match(/CAFE_LATE = \[([^\]]*)\]/) || [])[1] || '').split(/['", ]+/).filter(Boolean).map(f => new URL(f, self.registration.scope).href);
const PIECE = /\/app\/[\w.-]+\.(?:js|css)$/, pieces = t => [...new Set(t.match(/\bapp\/[\w.-]+\.(?:js|css)/g) || [])].map(f => new URL(f, self.registration.scope).href);
//  새 화면 파일은 그 화면이 쓰는 조각을 모두 넣은 뒤에 넣는다. 먼저 넣으면 인터넷이 안 될 때 새 화면이 없는 조각을 불러 켜지지 않는다.
//  조각은 화면이 스스로 받으니 잠깐 기다렸다가 아직 없는 것만 받는다. 다 넣으면 이제 아무 화면도 쓰지 않는 옛 조각을 지운다
const keep = async (c, key, r) => {
  if (!/\/(?:[\w-]+\.html)?$/.test(new URL(key).pathname)) return c.put(key, r);
  const t = await r.clone().text(), was = await c.match(key); if (was && await was.text() === t) return;   // 바뀌지 않았으면 할 일이 없다. 들어올 때마다 넣어 둔 것을 훑으면 앱이 늦게 뜬다
  await new Promise(w => setTimeout(w, 6000));   // 앱이 뜨는 동안에는 건드리지 않는다
  const l = pieces(t).concat(datas(t)), none = async () => { const o = []; for (const u of l) if (!await c.match(u)) o.push(u); return o; };
  for (let k = 0; k < 8 && (await none()).length; k++) await new Promise(w => setTimeout(w, 1500));
  for (const u of await none()) { const x = await fetch(u); if (!x.ok) throw new Error(u); await c.put(u, x); }
  await c.put(key, r);
  const all = await c.keys(), use = new Set(l); let txt = t;
  for (const q of all) if (/\/(?:[\w-]+\.html)?$/.test(new URL(q.url).pathname) && q.url.indexOf(self.registration.scope) === 0) { const h = await c.match(q); if (h) { const x = await h.text(); txt += x; for (const u of pieces(x)) use.add(u); } }
  for (const q of all) if (PIECE.test(new URL(q.url).pathname) && !use.has(q.url)) await c.delete(q);
  // 이제 어느 화면도 쓰지 않는 옛 자료(압축을 풀면 15MB)도 지운다
  for (const f of ['cafes.js', 'pre.js', 'landmarks.js']) if (!txt.includes('src="' + f + '"')) await c.delete(new URL(f, self.registration.scope).href);
};
const fill = async () => {
  const c = await caches.open(V); if (await c.match(SHELL)) return;
  const add = async (key, u, o) => { const h = await c.match(key); if (h) return h; const r = await fetch(u, o); if (!r.ok) throw new Error(u); await c.put(key, r.clone()); return r; };
  const home = new URL('./', self.registration.scope).href, t = await (await add(home, home, { cache: 'force-cache' })).text(), at = [];
  t.replace(/<(?:script src|link rel="stylesheet" href)="([^"]+)"/g, (m, u) => { if (!/cafes\.local/.test(u)) at.push(new URL(u, home).href); }); at.push(...pieces(t), ...datas(t), ...lates(t));
  for (const u of new Set(at)) await add(u, u, u.indexOf(self.location.origin) === 0 ? { cache: 'force-cache' } : { mode: 'cors', credentials: 'omit' });
  await c.put(SHELL, new Response('1'));
};
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (!filling && e.request.method === 'GET') { filling = 1; e.waitUntil(new Promise(w => setTimeout(w, 4000)).then(fill).catch(() => {})); }
  if (e.request.method === 'GET' && FIX.test(u.href)) {
    e.respondWith(caches.open(V).then(c => c.match(u.href).then(hit => hit || limit(out(u.href), 15000).then(r => { if (r.ok) c.put(u.href, r.clone()).catch(() => {}); return r; }))));
    return;
  }
  if (e.request.method === 'GET' && LOOK.test(u.href)) { e.respondWith(fresh(e, u.href, () => out(u.href))); return; }
  // 나머지는 이 지도의 파일만 다룬다. 배경 지도의 조각, 카카오, 기록 서버로 가는 요청은 건드리지 않는다.
  if (e.request.method !== 'GET' || u.origin !== location.origin || /cafes\.local\.js$/.test(u.pathname)) return;
  // 우리 서버에 둔 한국 지도 조각(vt, 2026-12-04): 같은 주소의 조각은 바뀌지 않는다. 한 번 받은 조각은 서버에 묻지 않고 폰에서 바로 꺼내 쓴다.
  if (/\/vt\//.test(u.pathname)) {
    e.respondWith(caches.open(V).then(c => c.match(e.request).then(hit => hit || fetch(e.request).then(r => {
      if (r.ok) c.put(e.request, r.clone());
      return r;
    }))));
    return;
  }
  if (PIECE.test(u.pathname)) {
    e.respondWith(caches.open(V).then(c => c.match(u.href).then(hit => hit || fetch(u.href).then(r => { if (r.ok) c.put(u.href, r.clone()).catch(() => {}); return r; }))));
    return;
  }
  if (BIG.test(u.pathname)) {
    // 큰 자료(카페, 경계, 지하철): 넣어 둔 것이 있으면 그것을 바로 주고, 뒤에서 새것을 받아 다음에 열 때 쓴다.
    e.respondWith(caches.open(V).then(c => c.match(e.request).then(hit => {
      // 새로 받은 것이 넣어 둔 것과 다르면(서버의 파일 표시가 바뀌었으면) 열려 있는 화면에 알린다. 화면은 스스로 새로고침해서 새 자료를 쓴다.
      const net = fetch(e.request).then(r => {
        if (r.ok) {
          const changed = hit && hit.headers.get('etag') && r.headers.get('etag') && hit.headers.get('etag') !== r.headers.get('etag');
          c.put(e.request, r.clone()).then(() => {
            if (changed) self.clients.matchAll().then(cs => cs.forEach(cl => cl.postMessage({ type: 'fresh-data' })));
          });
        }
        return r;
      });
      if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
      // 주소 뒤의 숫자(?v=)만 바뀐 새 자료를 받지 못하면 앞의 것이라도 준다
      return limit(net, 20000).catch(x => c.match(e.request, { ignoreSearch: true }).then(old => { if (old) return old; throw x; }));
    })));
    return;
  }
  // B828 카페 로고: 넣어 둔 것이 있으면 바로 주고 뒤에서 새것을 받아 다음에 쓴다. 전에는 넣어 둔 로고도 매번 서버 답을 기다렸고, 서버가 오류로 답하면 지도에서 빠졌다.
  if (/\/logos\/[^/]+\.(webp|png|jpg|svg)$/.test(u.pathname)) {
    e.respondWith(caches.open(V).then(c => c.match(e.request).then(hit => {
      const net = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()).catch(() => {}); return r; });
      if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
      return net;
    })));
    return;
  }
  // 나머지(화면, 설정 파일): 인터넷이 되면 새것을 받고, 안 되면 넣어 둔 것을 쓴다.
  // 브라우저가 따로 넣어 둔 사본(10분 동안 그대로 쓴다)을 그냥 쓰지 않고 늘 서버에 바뀌었는지 묻는다. 그래야 새로고침했을 때 방금 올린 화면이 뜬다.
  //  B1 속도(2026-12-03): no-store는 열 때마다 index.html(1.5MB)을 통째로 다시 받아서, no-cache로 바꿔 안 바뀌었으면 304만 받는다.
  //  B676(2026-12-18) 끝까지 다 받은 뒤에 화면에 준다. 데이터와 와이파이가 바뀌는 순간에 받다가 끊기면 전에는 잘린 화면 파일이 그대로 가서
  //  켜다가 막혔다(앱을 불러오는 중에 문제가 생겼어요). 이제는 받기가 실패한 것으로 보고 넣어 둔 것을 쓰고, 넣어 둔 것도 없으면 1.5초 뒤에 한 번 더 받는다.
  //  화면은 주소 뒤에 무엇이 붙어도(알림을 눌러 들어온 ?nt=, 위치 공유 링크) 같은 파일이라 하나로 넣어 둔다. 전에는 알림을 눌러 들어오면 넣어 둔 것을 찾지 못했다.
  e.respondWith(fresh(e, e.request.mode === 'navigate' ? u.origin + u.pathname : u.href, () => fetch(u.href, { cache: 'no-cache' })));
});
// 새것을 받아 주고, 안 되거나 너무 늦으면 넣어 둔 것(hit)을 준다
function fresh(e, key, ask) {
  // 저장이 막힌 브라우저에서는 넣어 두지 않고 받기만 한다
  return caches.open(V).then(c => c.match(key).then(hit => [c, hit])).catch(() => [null, null]).then(([c, hit]) => {
    let head = null;
    const get = () => { head = ask(); return head.then(r => {
      dull = 0;
      if (r.status >= 500 || r.status === 429) return hit || r;   // B828 서버가 잠깐 오류로 답하면 넣어 둔 것을 쓴다
      if (!r.ok) return r;
      return r.blob().then(b => {
        const res = new Response(b, { status: r.status, statusText: r.statusText, headers: r.headers });
        if (c) e.waitUntil(keep(c, key, res.clone()).catch(() => {}));
        return res;
      });
    }); };
    const all = get();
    if (!hit) return limit(head, 20000).then(() => all).catch(() => new Promise(w => setTimeout(w, 1500)).then(() => { const again = get(); return limit(head, 20000).then(() => again); }));
    e.waitUntil(all.catch(() => {}));
    if (Date.now() < dull) return hit;
    return limit(head, 2500).then(() => limit(all, 9500)).catch(() => { dull = Date.now() + 10000; return hit; });
  });
}
// 폰 알림(B316, 사용자 2026-12-13 C8 1단계): 중계 서버(카페지도-서버 push.js)가 보낸 알림을 띄운다.
//  누르면 열려 있는 앱을 앞으로 가져와 그 화면(위치 공유, 친구, 댓글, 문의함)을 열고, 앱이 닫혀 있으면 ?nt=로 앱을 연다.
// B780(사용자 2026-12-22) 하차 알림은 서버(앱에서 나가 있을 때)와 앱(보고 있을 때)이 모두 보낼 수 있다. 마지막으로 띄운 것을 적어 두고 같은 때의 것은 한 번만 띄운다.
//  one: 한 정거장(역) 남았을 때의 알림, two: 2정거장 전과 1정거장 전을 모두 고름, app: 앱이 띄운 것
const VB = [400, 150, 400];   // B804(사용자 2026-12-22) 승차, 하차 알림은 진동 두 번. 안드로이드 8부터 크롬은 폰의 알림 설정을 따르고, 아이폰은 이 값을 읽지 않는다
const RL = './ride-last';
const rideGet = () => caches.open(V).then(c => c.match(RL)).then(r => r ? r.json() : null).catch(() => null);
const ridePut = o => caches.open(V).then(c => c.put(RL, new Response(JSON.stringify(o)))).catch(() => {});
self.addEventListener('message', e => {
  const d = e.data || {};
  if (d.type !== 'ride') return;
  e.waitUntil(rideGet().then(p => {
    if (p && p.t > d.t0 && (p.one || !(d.two && d.one))) return;   // 이번에 건 뒤로 이미 왔다(둘 다 골랐으면 1정거장 전은 따로 센다)
    return ridePut({ t: Date.now(), one: !!d.one, app: 1 }).then(() => self.registration.showNotification(d.title, { tag: 'ride', renotify: true, vibrate: VB, icon: 'icon-192.png', data: { go: 'ride', id: '', t: Date.now() } }));
  }));
});
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = {}; }
  // B549(사용자 2026-12-17 "다 고쳐") 앱 안 창으로도 알리는 위치 공유 알림(초대, 참여 요청, 수락, 끝나기 10분 전)은 앱이 화면에 떠 있으면 폰 알림을 띄우지 않는다.
  //  앱이 30초마다 같은 일을 창으로 띄우고, 알림 모아 보기에는 서버가 이미 남겼다. 앱이 화면에 없으면 지금처럼 띄운다
  //  B1146 "승차하셨나요?"(q)도 앱 안의 창이 있다
  const tg = String(d.tag || ''), inApp = /^(inv|req|acc)-/.test(tg) || tg === 'end' || d.q === 1;
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    const vis = cs.filter(c => c.visibilityState === 'visible');
    vis.forEach(c => c.postMessage({ type: 'live', k: d.k || '' }));   // B644 앱이 떠 있으면 어떤 알림이든 앱에 알려 바로 다시 읽게 한다(전에는 다음 읽기까지 20~40초)
    // B814 아이폰(웹킷)은 알림을 띄우지 않은 푸시가 3번이면 이 앱의 구독을 지워서, 앱을 보며 채팅을 세 번 받으면 그 뒤로 알림이 하나도 안 왔다. 그래서 띄우고 바로 거둔다
    if (inApp && vis.length) {
      const ua = self.navigator.userAgent;
      if (!/AppleWebKit/.test(ua) || /Chrom(e|ium)\//.test(ua)) return;
      return self.registration.showNotification(d.title || '카페지도', { body: d.body || '', tag: tg, silent: true, icon: 'icon-192.png', data: { go: d.go || '', id: d.id || '', t: Date.now(), q: 1 } })
        .then(() => self.registration.getNotifications({ tag: tg })).then(ns => ns.forEach(n => n.close()));
      // B877 웹킷은 뜬 지 30초가 안 된 알림은 닫지 못하게 막는다. 그래서 남은 것은 표시(q)를 보고 앱이 30초 뒤에 닫는다(index.html pnCheck)
    }
    const show = () => self.registration.showNotification(d.title || '카페지도', { body: d.body || '', tag: d.tag || undefined, renotify: !!d.tag, vibrate: tg === 'ride' || tg === 'board' ? VB : undefined, icon: 'icon-192.png', actions: d.act === 'ext' ? [{ action: 'ext', title: '연장' }] : [], data: { go: d.go || '', id: d.id || '', t: Date.now() } });   // B545 끝나기 10분 전 알림의 연장 단추
    // 앱이 먼저 띄운 것과 같은 알림. 아이폰은 푸시마다 알림을 띄워야 해서(B814) 소리 없이 같은 자리에 다시 띄운다
    const again = () => (/AppleWebKit/.test(self.navigator.userAgent) && !/Chrom(e|ium)\//.test(self.navigator.userAgent) ? self.registration.showNotification(d.title, { tag: tg, silent: true, icon: 'icon-192.png', data: { go: d.go || '', id: '', t: Date.now() } }) : undefined);
    if (tg !== 'ride') return show();
    const one = /까지 1(역|정거장) |^곧 /.test(d.title || '');
    return rideGet().then(p => {
      if (vis.length && p && p.app && Date.now() - p.t < 120000 && (p.one || !one)) return again();   // 앱에 막 들어온 사이 앱이 먼저 띄웠다
      return ridePut({ t: Date.now(), one }).then(show);
    });
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const d = Object.assign({}, e.notification.data || {});
  if (e.action === 'ext') d.go = 'ext';   // B545 연장 단추: 그 그룹 화면 위에 연장 창
  const url = new URL('./?nt=' + encodeURIComponent(d.go || '') + (d.id ? '&nid=' + encodeURIComponent(d.id) : ''), self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    for (const c of cs) if (c.url.indexOf(self.registration.scope) === 0) { c.postMessage({ type: 'nt', go: d.go, id: d.id }); return c.focus(); }
    return self.clients.openWindow(url);
  }));
});

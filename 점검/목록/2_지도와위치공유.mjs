// B848 버그 찾기에서 지도와 위치 공유 화면을 처음부터 끝까지 써 보며 찾은 버그
import { ok, same, near, top, search, openCafe, sharing, chat, inkOn, dots, appKb, G, wait, 사람 } from '../틀/손.mjs';
const { ME, PAL, PAL2, SPOT, phone, people } = 사람, 가족 = (db, now) => people(db, now, ME, PAL), 넓은 = (o) => ({ ...phone(ME, SPOT.강남), ...o });
// 친구가 있는 쪽이 한 바퀴 돌도록 지도를 옮기며 화면 밖 풍선의 자리와 지도 위 버튼까지의 거리를 잰다: [각도, 가로, 세로, 버튼까지, 눌리는지]
const 한바퀴 = (p, at, n) => p.run((at, n) => new Promise(async (done) => {
  const rest = (k) => new Promise((r) => { const go = () => (k-- ? requestAnimationFrame(go) : r()); go(); }), o = [], W = innerWidth, H = innerHeight, d = Math.hypot(W, H) * .8 * 62097 / 2 ** 15;
  for (let k = -12; k < n; k++) {
    const t = k / n * 2 * Math.PI; cafeMap.jumpTo({ center: [at[0] - Math.cos(t) * d / 88300, at[1] + Math.sin(t) * d / 111000], zoom: 15 }); await rest(k < 0 ? 4 : 2); if (k < 0) continue;
    const e = document.querySelector('.fredge:not(.frdedge)'); if (!e) { o.push([k * 360 / n, null]); continue; }
    const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; let m = 1e9;
    for (const b of document.querySelectorAll('#ctrl .cbtn, .npair .nbtn, #north, #panel, #nsheet .oshbox')) { const q = b.getBoundingClientRect(); if (!q.height || b.hidden || getComputedStyle(b).visibility === 'hidden' || q.right <= cafeMap.getContainer().getBoundingClientRect().left) continue; const c = Math.min(20, q.height / 2), dx = Math.max(q.left + c - x, x - q.right + c, 0), dy = Math.max(q.top + c - y, y - q.bottom + c, 0); m = Math.min(m, Math.hypot(dx, dy) - c); }
    const z = document.elementFromPoint(x, y); o.push([Math.round(k * 360 / n), Math.round(x), Math.round(y), Math.round(m), z && z.closest('.fredge') ? 1 : 0]);
  }
  done(o);
}), at, n);
const 풍선 = async (p) => {
  await p.sees({ css: '.frmapbtn' }); const l = await 한바퀴(p, 친구, p.o.w > 760 ? 240 : 120);   // 큰 화면은 같은 각도에 더 멀리 가므로 더 잘게 돈다
  ok(l.every((a) => a[1] !== null), '화면 밖 친구의 풍선이 없는 쪽이 있음 ' + l.filter((a) => a[1] === null).map((a) => a[0]).join());
  const 가림 = l.filter((a) => !a[4] || a[3] < 32); ok(!가림.length, '버튼이나 판에 가리거나 붙은 풍선 [각도, 가로, 세로, 거리, 눌림] ' + JSON.stringify(가림.slice(0, 6)));
  let m = [0]; l.forEach((a, k) => { const b = l[(k + 1) % l.length], d = Math.hypot(a[1] - b[1], a[2] - b[2]); if (d > m[0]) m = [Math.round(d), a, b]; }); ok(m[0] < 48, '지도를 조금 옮겼는데 풍선이 튐 ' + JSON.stringify(m));
};
const 친구 = [127.0290, 37.4990], 공유 = (db, now) => { 가족(db, now); sharing(db, now, ME, PAL, { at: 친구 }); for (let k = 0; k < 24; k++) chat(db, now - 4e5, k % 3 ? PAL : ME, '앞 이야기 ' + k, k * 1000); };
// 인터넷이 느리거나 끊길 때. window.__late = [[주소에 든 글자, 밀리초]]의 답은 받아 놓고 늦게 주고, window.__bad가 든 주소는 500으로 답한다
const 답 = "var f=window.fetch;window.fetch=function(u){var s=String(u&&u.url||u),l=(window.__late||[]).find(function(x){return s.indexOf(x[0])>=0});if(window.__bad&&s.indexOf(window.__bad)>=0)return Promise.resolve(new Response('{\"error\":\"점검\"}',{status:500}));var r=f.apply(this,arguments);return l?r.then(function(v){return new Promise(function(d){setTimeout(function(){d(v)},l[1])})}):r};";
const 답바꾸기 = async (p, q = '') => { await p.before(답 + "window.__bad='" + q + "';"); await p.go(q ? '?nt=chat&nid=' + G : '', q ? { fly: false } : {}); };
// 다른 사람이 무언가 했다는 푸시가 온 것처럼 바로 다시 읽게 한다
const 다시읽기 = (p) => p.run(() => { navigator.serviceWorker.dispatchEvent(new MessageEvent('message', { data: { type: 'live' } })); });
const 시작창 = async (p) => { await p.tap('[data-tab=route]'); await p.tap('위치 공유', { in: '#panel' }); await p.tap('보리', { in: '#xinfo' }); await p.sees('위치 공유 시작', { in: '#xinfo' }); };
const 반쪽 = 'examplehalf00001', KEY = 'examplekey000001', 방들 = (p) => Object.keys(p.world.db.get('v2/lg') || {});
// 친구 넷과 약속 장소가 거의 같은 쪽에 있을 때 지도를 한 바퀴 돌리며 잰다: [각도, 풍선 수, 풍선끼리 가장 가까운 거리, 안 눌리는 풍선 수, 버튼까지 가장 가까운 거리]
const 몰림 = (db, t) => {
  const M = ['하늘', '도토리묵'].map((n, k) => ({ u: 'u-q' + k, a: ('aq' + k + 'aaaaaaaaaaaa').slice(0, 12), n })), e = t + 9 * 36e5; people(db, t, ME, PAL, PAL2, ...M); sharing(db, t, ME, PAL, { at: 친구, d: { a: 37.4985, o: 127.0284, n: '강남역 11번 출구' } });
  [PAL2, ...M].forEach((w, k) => { db.set('v2/lg/' + G + '/m/' + w.u, KEY); db.set('v2/lgc/' + w.u, G); db.set('v2/lgm/' + w.u + '/' + G, e); db.set('v2/lgl/' + G + '/' + w.u, { a: 친구[1] + [4, -6, 9][k] / 1e4, o: 친구[0] + [7, 3, -8][k] / 1e4, t: t - 3000 }); });
};
const 몰린바퀴 = (p, at, n) => p.run((at, n) => new Promise(async (done) => {
  const next = () => new Promise((r) => requestAnimationFrame(r)), o = [], d = Math.hypot(innerWidth, innerHeight) * .85 * 62097 / 2 ** 15;
  for (let k = 0; k < n; k++) {
    const t = k / n * 2 * Math.PI; cafeMap.jumpTo({ center: [at[0] - Math.cos(t) * d / 88300, at[1] + Math.sin(t) * d / 111000], zoom: 15 }); for (let j = 0; j < (k ? 3 : 20); j++) await next();
    for (let j = 0; j < 90 && [...document.querySelectorAll('.fredge')].some((e) => e._sj || e._d); j++) await next();   // 자리를 옮기는 동안은 기다린다
    const l = [...document.querySelectorAll('.fredge')].map((e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, e]; }); let a = 999, b = 999, c = 0;
    l.forEach((u, i) => { l.slice(0, i).forEach((v) => { a = Math.min(a, Math.hypot(u[0] - v[0], u[1] - v[1])); }); const z = document.elementFromPoint(u[0], u[1]); if (!z || z.closest('.fredge') !== u[2]) c++;
      for (const e of document.querySelectorAll('#ctrl .cbtn, .npair .nbtn, #north, #panel, #dkfold')) { const q = e.getBoundingClientRect(); if (!q.height || e.hidden || getComputedStyle(e).visibility === 'hidden' || q.right <= cafeMap.getContainer().getBoundingClientRect().left) continue; const m = Math.min(20, q.height / 2), dx = Math.max(q.left + m - u[0], u[0] - q.right + m, 0), dy = Math.max(q.top + m - u[1], u[1] - q.bottom + m, 0); b = Math.min(b, Math.hypot(dx, dy) - m); } });
    o.push([Math.round(k * 360 / n), l.length, Math.round(a * 10) / 10, c, Math.round(b)]);
  }
  done(o);
}), at, n);
const 안겹침 = async (p) => {
  await p.sees({ css: '.frmapbtn' }); await p.calm(3000, 1); const l = await 몰린바퀴(p, [127.0287, 37.4989], 48), 다섯 = l.filter((a) => a[1] === 5); ok(다섯.length > 40, '다섯 풍선이 다 나온 자리가 적어 재지 못함 ' + JSON.stringify(l.map((a) => a[1])));
  const 겹침 = 다섯.filter((a) => a[2] < 42 || a[3]); ok(!겹침.length, '겹치거나 안 눌리는 풍선 [각도, 수, 사이, 안 눌림, 버튼까지] ' + 겹침.length + '곳 ' + JSON.stringify(겹침.slice(0, 5)));
  const 붙음 = 다섯.filter((a) => a[4] < 31); ok(!붙음.length, '벌린 풍선이 버튼이나 판에 붙음 ' + JSON.stringify(붙음.slice(0, 5)));
};
// 창에 보이는 버튼의 [글자, 높이, 글자 크기, 글자 줄 수, 모서리]
const 버튼들 = (p, q) => p.run((q) => [...document.querySelectorAll(q)].filter((e) => e.offsetHeight).map((e) => { const g = document.createRange(); g.selectNodeContents(e); const c = getComputedStyle(e), y = [...new Set([...g.getClientRects()].map((r) => Math.round(r.top)))]; return [e.textContent, Math.round(e.getBoundingClientRect().height), c.fontSize, y.length, c.borderTopLeftRadius]; }), q);
const 버튼크기 = async (p, q, n) => { await p.calm(); const l = await 버튼들(p, q), 틀림 = l.filter((a) => a[1] !== 48 || a[2] !== '16px' || a[3] !== 1 || a[4] !== '14px'); ok(l.length === n, '버튼 수 ' + n + '이어야 하는데 ' + JSON.stringify(l)); ok(!틀림.length, '높이 48px, 글자 16px, 모서리 14px, 한 줄이 아닌 버튼 ' + JSON.stringify(틀림)); };
// 숫자 점(같은 자리에 겹친 카페)을 화면의 (가로 가운데, 세로 y) 근처로 옮겨 놓고 누른 뒤, 뜬 목록에서 가려지거나 화면 밖으로 나간 줄을 센다
const 숫자점 = async (p, y) => {
  await p.tap({ css: '#chips .bndsw' }); await wait(300);   // 지역 경계를 꺼서 고른 동 밖의 카페도 그리게
  const l = await p.run(() => { const C = window.CAFES, m = {}, c = cafeMap.getCenter(); for (let i = 0; i < C.lng.length; i++) { const a = C.lng[i] / 1e5, b = C.lat[i] / 1e5; if (Math.abs(a - c.lng) < .008 && Math.abs(b - c.lat) < .006) m[a + ',' + b] = (m[a + ',' + b] || 0) + 1; } return Object.keys(m).filter((k) => m[k] > 1 && m[k] < 5).map((k) => k.split(',').map(Number).concat(m[k])).sort((a, b) => Math.hypot(a[0] - c.lng, a[1] - c.lat) - Math.hypot(b[0] - c.lng, b[1] - c.lat)); }); await inkOn(p);
  for (const c of l.slice(0, 12)) {
    await p.home(); await p.run((c, y) => { cafeMap.jumpTo({ center: [c[0], c[1]], zoom: 16 }); cafeMap.panBy([0, innerHeight / 2 - y], { duration: 0 }); }, c, y); await p.calm(3000, 1); await wait(500); const d = await dots(p), z = await p.run((c) => { const q = cafeMap.project([c[0], c[1]]), b = cafeMap.getContainer().getBoundingClientRect(); return [q.x + b.left, q.y + b.top]; }, c), n = d.filter((q) => q[2] >= 8 && Math.hypot(q[0] - z[0], q[1] - z[1]) < 14 && Math.abs(q[1] - y) < 8).sort((a, b) => Math.hypot(a[0] - z[0], a[1] - z[1]) - Math.hypot(b[0] - z[0], b[1] - z[1]))[0]; if (!n || !await p.run((x, y) => { const e = document.elementFromPoint(x, y); return !!e && !!e.closest('#map'); }, n[0], n[1])) continue;
    await p.tapAt(n[0], n[1]); await wait(600); const o = await p.run(() => { const e = document.querySelector('.pile'); if (!e) return null; const b = e.getBoundingClientRect(); return { 자리: [b.left, b.top, b.right, b.bottom].map(Math.round), 줄: e.querySelectorAll('button').length, 가림: [...e.querySelectorAll('button')].filter((x) => { const q = x.getBoundingClientRect(), t = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return !t || !x.contains(t); }).length, 밖: b.left < 0 || b.top < 0 || b.right > innerWidth || b.bottom > innerHeight }; });
    if (o) { ok(!o.가림 && !o.밖, '숫자 점(' + n.map(Math.round).join() + ')의 목록이 가리거나 화면 밖으로 나감 ' + JSON.stringify(o)); return; }
  }
  throw new Error('누를 숫자 점을 찾지 못해 재지 못함');
};
// 화면 밖 친구와 약속 장소가 남쪽에 있을 때 풍선의 세로 자리와, 그 자리에서 풍선이 맨 위에 보이는지
const 남쪽 = (db, t) => { 가족(db, t); sharing(db, t, ME, PAL, { at: [127.0290, 37.4700], d: { a: 37.4720, o: 127.0150, n: '양재' } }); };
const 풍선들 = (p) => p.run(() => [...document.querySelectorAll('.fredge')].map((e) => { const r = e.getBoundingClientRect(), y = r.top + r.height / 2, z = document.elementFromPoint(r.left + r.width / 2, y); return [Math.round(y), z && z.closest('.fredge') ? '보임' : '가림']; }));
// 채팅 창을 장면마다: [창 윗변, 제목 윗변(숨겼으면 0), 입력창 아래, 마지막 말에서 입력창까지]
const 채팅창 = async (p) => { await p.tap('.frmapbtn'); await p.sees('위치 공유 중', { in: '#xinfo' }); await p.tap(/^채팅/, { in: '#xinfo' }); await p.sees('앞 이야기 23', { in: '#xinfo .chls' }); await p.calm(); };
const 채팅자리 = () => { const q = (s) => { const e = document.querySelector('#xinfo ' + s); return e ? e.getBoundingClientRect() : { top: 0, height: 0 }; }, h = q('.chpg > h3'), c = q('.chin'), m = [...document.querySelectorAll('#xinfo .chls .chm')].pop(); return [q('.xbox').top, h.height ? h.top : 0, c.bottom, m ? c.bottom - m.getBoundingClientRect().bottom : 0].map(Math.round); };
const 장면 = async (p, 할일) => { const 끝 = await p.film(채팅자리); await 할일(); return (await 끝()).map((x) => x[1]); };
const 한쪽으로 = (l, k, d, 이름) => { for (let i = 1; i < l.length; i++) if ((l[i][k] - l[i - 1][k]) * d < -1) throw new Error(이름 + '이 가다가 되돌아옴 ' + l[i - 1][k] + '에서 ' + l[i][k]); };
const 그대로 = (l, k, 이름) => { const s = [...new Set(l.map((x) => x[k]))]; ok(Math.max(...s) - Math.min(...s) <= 1, 이름 + '이 움직임 ' + s.slice(0, 8).join()); };
const 자판장면 = (l, d, 이름) => { 그대로(l, 0, 이름 + ' 창의 윗변'); 그대로(l, 1, 이름 + ' 제목'); 그대로(l, 3, 이름 + ' 마지막 말과 입력창 사이'); 한쪽으로(l, 2, d, 이름 + ' 입력창'); const n = new Set(l.map((x) => x[2])).size; ok(n >= 5, 이름 + ' 입력창이 ' + n + '장면 만에 튐'); };
// 입력칸을 진짜 손길로 누르고, 폰이 화면을 밀어 올리지 않게 골랐는지(preventScroll) 본다
const 칸누르기 = async (p) => { await p.run(() => { const f = HTMLElement.prototype.focus; window.__fo = []; HTMLElement.prototype.focus = function (o) { window.__fo.push(o && o.preventScroll ? 1 : 0); return f.apply(this, arguments); }; document.addEventListener('focusin', () => { window.__fo.push(window.__fo.length ? 1 : 0); }, { once: true }); }); await p.tap('#xinfo .chin input'); ok(await p.run('document.activeElement===document.querySelector("#xinfo .chin input")'), '눌러도 입력칸이 잡히지 않음'); const l = await p.run('window.__fo'); ok(l.length > 1 && l.every(Boolean), '입력칸을 누르면 폰이 화면을 밀어 올림 ' + l.join()); };
// 아이폰: 자판이 움직이기 시작할 때 보이는 칸의 끝 높이만 한 번 알려 준다. 화면을 밀면(y) innerHeight도 그만큼 준다(iOS 27 시뮬레이터에서 잰 것)
const 폰자판 = (p, h, y = 0) => p.run((h, y) => { const v = window.visualViewport; if (!window.__fv) { window.__fv = { h: 0, y: 0 }; const H = innerHeight; Object.defineProperty(window, 'innerHeight', { configurable: true, get: () => H - window.__fv.y }); Object.defineProperty(v, 'height', { configurable: true, get: () => H - window.__fv.h }); Object.defineProperty(v, 'offsetTop', { configurable: true, get: () => window.__fv.y }); } (window.__fs = (h, y) => { const y0 = window.__fv.y; window.__fv = { h, y }; v.dispatchEvent(new Event('resize')); if (y !== y0) v.dispatchEvent(new Event('scroll')); })(h, y); }, h, y);
// B1020 입력칸이 있는 창을 장면마다: [창 위, 창 아래, 칸 위, 칸 아래](폰이 밀어 올린 만큼은 뺀다)
const 창자리 = (칸) => '(()=>{const f=document.querySelector(' + JSON.stringify(칸) + '),b=f.closest(".xbox,.cmsheet,.oshbox");return [b,f].flatMap((e)=>{const r=e.getBoundingClientRect();return [r.top,r.bottom].map((v)=>Math.round((v-visualViewport.offsetTop)*10)/10)})})()';
const 부드럽게 = (l, 이름) => ['창의 윗변', '창의 아랫변', '입력칸의 윗변', '입력칸의 아랫변'].forEach((k, i) => {
  const a = l.map((x) => x[i]), d = a[a.length - 1] - a[0]; /* 자판의 마지막 한두 장면에 걸리는 짧은 거리는 되돌아오지 않는지만 본다 */ if (Math.abs(d) < 24) { ok(Math.max(...a) - Math.min(...a) < Math.abs(d) + 4, 이름 + ' ' + k + '이 갔다가 되돌아옴 ' + [...new Set(a)].slice(0, 9).join()); return; }
  한쪽으로(l, i, Math.sign(d), 이름 + ' ' + k); const n = new Set(a).size, big = Math.max(...a.slice(1).map((v, j) => Math.abs(v - a[j]))); ok(n >= 5 && big < Math.abs(d) * .8, 이름 + ' ' + k + '이 한 번에 튐(' + n + '장면, 가장 큰 걸음 ' + Math.round(big) + ' / ' + Math.round(Math.abs(d)) + 'px)');
});
// 안드로이드 앱의 자판: 오르는 동안 높이(--kbs)를 알려 주고 다 오르면 웹뷰를 줄인다. 내릴 때는 웹뷰를 먼저 넓히고 높이를 알려 준다(cafe_bridge.js의 kbSet과 같다)
const 앱자판 = async (p, h) => {
  await p.run(() => { if (window.__ak) return; const R = innerHeight, D = document.documentElement; window.__ak = { h: 0 }; window.__ks = () => { const s = Math.max(0, window.__ak.h - Math.max(0, R - innerHeight)); D.style.setProperty('--kbs', (s < 2 ? 0 : s) + 'px'); }; addEventListener('resize', window.__ks, true); });
  const 움직임 = p.run((h) => new Promise((done) => { const a = window.__ak.h, go0 = () => { const t0 = performance.now(); window.cafeKbT = h; (function go() { const k = Math.min(1, (performance.now() - t0) / 280); window.__ak.h = window.cafeKbH = Math.round(a + (h - a) * k); window.__ks(); dispatchEvent(new Event('cafekb')); if (k < 1) requestAnimationFrame(go); else done(1); })(); }; if (h) go0(); else addEventListener('resize', go0, { once: true }); }), h);
  if (!h) await p.size(812); await 움직임;
  if (h) await p.size(812 - h); await wait(700);
};
// 칸을 누르고 자판을 올렸다 내린다. 자판은 폰자판(아이폰)이나 앱자판. 끝에는 칸이 자판 위에 다 보이고, 내리면 처음 자리로
const 자판창 = async (p, 이름, 칸, { 앱, 누름 = 1 } = {}) => {
  await p.calm(); const H = await p.run('innerHeight'), K = 앱 ? 291 : 336, 자리 = 창자리(칸), 처음 = await p.run(자리), 장 = async (할일) => { const 끝 = await p.film(자리); await 할일(); return (await 끝()).map((x) => x[1]); };
  if (누름) { await p.run(() => { const f = HTMLElement.prototype.focus; window.__fo = []; HTMLElement.prototype.focus = function (o) { window.__fo.push(o && o.preventScroll ? 1 : 0); return f.apply(this, arguments); }; document.addEventListener('focusin', () => { window.__fo.push(window.__fo.length ? 1 : 0); }, { once: true }); }); await p.tap(칸); const l = await p.run('window.__fo'); ok(l.length > 1 && l.every(Boolean), 이름 + ' 입력칸을 누르면 폰이 화면을 밀어 올림 ' + l.join()); }
  ok(await p.run('document.activeElement===document.querySelector(' + JSON.stringify(칸) + ')'), 이름 + ' 입력칸이 잡히지 않음');
  const 앞 = await p.run(자리), 오름 = await 장(() => (앱 ? 앱자판(p, K) : 폰자판(p, K).then(() => wait(800)))); await p.look(); 부드럽게(오름, 이름 + ' 자판이 올라올 때'); const 위 = await p.run(자리);
  ok(위[0] >= 0 && 위[2] >= 0 && 위[3] <= H - K - 6, 이름 + ' 입력칸이 자판에 가림(칸 ' + 위[2] + '에서 ' + 위[3] + ', 자판 ' + (H - K) + ')');
  if (/^#xinfo/.test(칸)) { const b = await p.run('Math.max(...[...document.querySelectorAll("#xinfo .btn.pri")].map((e)=>e.getBoundingClientRect().bottom))'); ok(b <= H - K, 이름 + ' 버튼이 자판에 가림(' + Math.round(b) + ', 자판 ' + (H - K) + ')'); }
  부드럽게(await 장(() => (앱 ? 앱자판(p, 0) : 폰자판(p, 0).then(() => wait(800)))), 이름 + ' 자판이 내려갈 때'); const 뒤 = await p.run(자리); ok(뒤.every((v, i) => Math.abs(v - 앞[i]) <= 1.5), 이름 + ' 자판이 내려간 뒤 처음 자리가 아님 ' + 앞.join() + '에서 ' + 뒤.join()); return 위;
};
const 창씨앗 = (db, t) => { 가족(db, t); db.set('v2/xp/' + ME.u + '/egs', { qmark2: t - 9e5 }); };
const 창줄 = (앱) => [
    ['B1020', (앱 ? '앱' : '아이폰') + '에서 메모와 정보 수정 제안 창이 자판을 따라 부드럽게 올라가고 내려옴', async (p) => {
      await openCafe(p); await p.drag(188, 440, 188, 60, 160); await p.tap('메모, 공유', { in: '#panel' }); await p.tap('메모', { in: '#omenu' }); await p.sees('나만의 메모'); await wait(200); await 자판창(p, '메모', '#xinfo .memota', { 앱, 누름: 0 }); await p.sees('저장', { in: '#xinfo' }); await p.back(); await p.gone({ css: '#xinfo' });
      await p.tap('매장 정보', { in: '.otseg' }); await p.tap({ css: '#panel .ofix' }); await p.tap('그 밖에 틀린 정보', { in: '#xinfo' }); await 자판창(p, '정보 수정 제안', '#xinfo textarea', { 앱, 누름: 0 });
    }, { 길이: 60000 }],
    ['B1020', (앱 ? '앱' : '아이폰') + '에서 문의하기와 없는 카페 제보가 자판을 따라 부드럽게 움직이고, 자판이 뜬 채 다른 칸을 골라도 그 칸이 보임', async (p) => {
      for (const [줄, 칸] of [[/^문의하기/, '#xinfo textarea'], [/^없는 카페 제보/, '#xinfo textarea']]) {
        await p.home(); await p.tap('[data-tab=me]'); await p.tap(/^문의와 제보/, { in: '#panel' }); await p.tap(줄, { in: '#xinfo' }); await p.sees({ css: 칸 }); await 자판창(p, String(줄).replace(/[/^]/g, ''), 칸, { 앱 });
      }
      if (앱) return; await 폰자판(p, 336); await wait(700); const 칸들 = await p.run('document.querySelectorAll("#xinfo input.cafin").length'); same(칸들, 2, '한 줄 칸');
      for (const n of [1, 0]) { await p.run((n) => { document.querySelectorAll('#xinfo input.cafin')[n].focus(); }, n); await wait(600); const r = await p.run((n) => { const r = document.querySelectorAll('#xinfo input.cafin')[n].getBoundingClientRect(); return [r.top - document.querySelector('#xinfo .xbox').getBoundingClientRect().top, r.bottom].map(Math.round); }, n); ok(r[0] >= 0 && r[1] <= 852 - 336, '다른 칸을 고르니 자판에 가림 ' + r.join()); } await 폰자판(p, 0); await wait(600);
      const 누름 = await p.run(() => { const f = document.querySelector('#xinfo textarea'); f.value = '쓰던 글'; f.setSelectionRange(0, 0); document.activeElement.blur(); const e = new MouseEvent('mousedown', { bubbles: true, cancelable: true }); f.dispatchEvent(e); const r = [e.defaultPrevented, document.activeElement === f, f.selectionStart].join(); f.value = ''; return r; }); same(누름, 'true,true,4', '글이 있는 칸을 눌러도 폰이 화면을 밀지 않고 커서가 글 끝에 감');
    }, { 길이: 60000 }],
    ['B1020', (앱 ? '앱' : '아이폰') + '에서 피드 쓰기, 댓글 시트, 댓글 신고 창이 자판을 따라 부드럽게 움직임', async (p) => {
      await openCafe(p); await p.drag(188, 440, 188, 60, 160); await p.tap('피드', { in: '.otseg' }); await p.tap('첫 피드 올리기', { in: '#panel' }); await p.sees({ css: '.cmta' }); await 자판창(p, '피드 쓰기', '.fdw .cmta', { 앱 });
      await p.type('창가 자리가 넓고 조용해요', '.cmta'); await p.tap('올리기', { in: '.fdw' }); await p.sees('창가 자리가 넓고 조용해요', { in: '#panel' }); await p.calm(2500); const id = Object.keys(p.world.db.get('v2/comm'))[0], c = p.world.db.get('v2/comm/' + id); p.world.db.set('v2/cmt/exc1', { p: id, d: c.d, a: PAL.u, n: '보리', lv: 6, t: p.net.clock.now() - 6e4, x: '다음에 같이 가요' });
      await p.tap(/창가 자리가 넓고/, { in: '#panel' }); await p.sees({ css: '#fdview' }); await p.tap(/^댓글/, { in: '#fdview' }); await p.sees('다음에 같이 가요', { in: '.cmtlist' }); await wait(400); const r = await 자판창(p, '댓글', '.cmtta', { 앱 }); near((앱 ? 812 - 291 : 852 - 336) - r[3], 12, 3, '댓글 칸과 자판 사이');
      await p.tap('더 보기', { in: '.cmtlist' }); await p.tap('신고하기', { in: '.cmtlist' }); await p.sees('댓글 신고'); await wait(200); await 자판창(p, '댓글 신고', '#xinfo textarea', { 앱, 누름: 0 });
    }, { 길이: 60000 }],
    ['B1020', (앱 ? '앱' : '아이폰') + '에서 공유받은 글의 카페 찾기 칸이 자판을 따라 부드럽게 올라가 보임', async (p) => {
      await p.go('?sht=' + encodeURIComponent('예시로 공유한 글')); await p.sees('어느 카페인가요?'); await wait(500); await 자판창(p, '공유받은 글', '#ssheet input', { 앱, 누름: 0 });
    }, { 길이: 40000 }],
];
export default function (add) {
  add('어두운 모드의 친구 관리 메뉴', { phone: phone(ME, SPOT.강남, { store: { 'cafemap.theme': '"dark"' } }), seed: (db, now) => { people(db, now, ME, PAL, PAL2); } }, [
    ['B1300', '어두운 모드에서 친구 관리의 메뉴가 바탕과 상자 어느 쪽과도 색이 다름', async (p) => {
      await p.tap('[data-tab=me]'); await p.tap(/^친구 관리/, { in: '#panel' }); await p.sees('보리', { in: '#xinfo' }); await p.calm(900);
      await p.run(() => { [...document.querySelectorAll('#xinfo .frkb')].filter((b) => b.getClientRects().length).forEach((b) => b.setAttribute('data-k', 1)); }); await p.tap('[data-k="1"]'); await p.sees({ css: '.frmenu' });
      const c = await p.run(() => { const 색 = (s) => getComputedStyle(document.querySelector(s)).backgroundColor; return [색('.frmenu'), 색('#xinfo .xbox.frd'), 색('#xinfo .frcsw')]; });
      ok(/^rgb\(/.test(c[0]) && c[0] !== c[1] && c[0] !== c[2], '메뉴가 바탕이나 상자와 같은 색 ' + c.join(' '));
    }],
  ]);
  add('버그 찾기: 지도 위 풍선', { phone: phone(ME), seed: 공유, 전체: true }, [['B938', '화면 밖 친구 풍선이 지도 위 버튼 뒤로 들어가지 않고, 지도를 옮겨도 튀지 않음', 풍선, { 길이: 40000 }]]);
  add('버그 찾기: 태블릿의 풍선', { phone: 넓은({ w: 820, h: 1180 }), seed: 공유, 전체: true }, [['B938', '태블릿에서 카드를 연 채로도 화면 밖 친구 풍선이 카드와 버튼 뒤로 들어가지 않음', async (p) => { await 풍선(p); await p.home(); await p.run((a) => { cafeMap.jumpTo({ center: a, zoom: 16.5 }); }, [127.0262, 37.4972]); await wait(600); await openCafe(p); await p.sees({ css: '#panel h1.hcopy' }); await 풍선(p); }, { 길이: 60000 }]]);
  add('버그 찾기: 위치 공유 창', { phone: phone(ME), seed: 가족, 전체: true }, [
    ['B939', '역을 약속 장소로 고르고 돌아온 시작 창 뒤에 역 카드와 검색 글자가 없고, 목록의 제목이 X와 한 줄', async (p) => {
      await p.tap('[data-tab=route]'); await p.tap('위치 공유', { in: '#panel' }); await p.calm(); const y = async () => { const h = await p.rect('#xinfo .xhead h2'), x = await p.rect('#xinfo .xmx'); return Math.abs(h.y + h.h / 2 - x.y - x.h / 2); }; const y0 = await y();
      await p.tap('보리', { in: '#xinfo' }); await p.tap('약속 장소 정하기', { in: '#xinfo' }); await p.type('판교역'); await wait(170); await p.tap(/^판교역/, { in: '#panel' }); await p.tap('약속 장소로 정하기', { ms: 9000 }); await p.sees('위치 공유 시작', { in: '#xinfo' }); await p.calm(2000);
      ok(!await p.has({ css: '#nsheet' }), '시작 창 뒤에 역 카드가 남음'); same(await p.run('document.getElementById("q").value'), '', '검색창에 남은 글자'); await p.look(); await p.back1('카톡으로 초대하기'); await p.calm(); near(await y(), y0, 1, '목록의 제목과 X의 높이 차이'); await p.look();
    }, { 길이: 40000 }],
  ]);
  for (const [이름, o] of [['태블릿', { w: 820, h: 1180 }], ['컴퓨터', { phone: 'pc', w: 1366, h: 768 }], ['가로로 둔 폰', { w: 812, h: 375 }]]) add('버그 찾기: 약속 장소 카드 ' + 이름, { phone: 넓은(o), seed: 가족, 전체: true }, [
    ['B942', 이름 + '에서 약속 장소로 정하기 카드가 탭 바와 지도 버튼을 덮지 않음', async (p) => {
      await p.tap('[data-tab=route]'); await p.tap('위치 공유', { in: '#panel' }); await p.tap('보리', { in: '#xinfo' }); await p.tap('약속 장소 정하기', { in: '#xinfo' }); await p.type('판교역'); await wait(170); await p.tap(/^판교역/, { in: '#panel' }); await p.sees('약속 장소로 정하기', { ms: 9000 }); await p.calm(3000, 1); await wait(400);
      const l = await p.run(() => { const a = document.querySelector('#frdbar').getBoundingClientRect(); return [...document.querySelectorAll('#tabbar, #count, #nohere button, #ctrl .cbtn, .npair .nbtn, #bar, #chips .chip')].filter((e) => { const b = e.getBoundingClientRect(); return b.height && e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1; }).map((e) => e.id || e.className || e.textContent); });
      ok(!l.length, '약속 장소 카드가 덮은 것 ' + l.join(', ')); await p.look(); await p.tap('약속 장소로 정하기'); await p.sees('보이는 시간', { in: '#xinfo' });
    }, { 길이: 40000 }],
  ]);
  add('버그 찾기: 초대장 링크', { phone: phone(ME), seed: 가족, 전체: true }, [
    ['B943', '초대장 링크로 들어오면 받는 동안 스켈레톤이 보이고, 다른 창이 겹치지 않고, 뒤로는 초대장만 닫힘', async (p) => {
      const g = 'exampleshare0003', t = p.net.clock.now(), V = (k, v) => p.world.db.set('v2/' + k, v), h = async () => (await p.rect('.frmapsh .frshp')).h; await wait(2500);   // 처음 한 번 확인할 때 이미 있던 친구를 적어 둔다
      V('lg/' + g, { o: PAL.u, e: t + 5 * 36e5, t, k: 'examplekey000001', m: { [PAL.u]: 'examplekey000001' } }); V('fan/' + ME.u + '/u-new', t); V('fol/u-new/' + ME.u, t); V('rank/u-new', { n: '새로운친구', x: 10, v: 0, d: 0, o: 0, r: 0, b: 0, s: 0, t });
      let 답하기; p.world.slow.set('/v2/lg/' + g, new Promise((f) => { 답하기 = f; })); await p.go('?lj=' + g + '.examplekey000001'); await p.sees({ css: '.frmapsh .skl' }, { ms: 9000, what: '초대장을 받는 동안 스켈레톤이 없음' }); await p.calm(400); const h0 = await h(); 답하기();
      await p.sees('수락하기', { in: '.frmapsh', ms: 9000 }); await p.calm(); near(await h(), h0, 3, '초대장을 받은 뒤 시트 높이 차이'); await p.look(); await wait(2600); ok(!await p.has({ css: '#fral' }), '초대장을 보는 동안 다른 창이 겹쳐 뜸');
      const b = await p.rect('.frmapsh .frinvt'); await p.tapAt(b.x + 20, b.y + b.h / 2); await wait(200); ok(await p.depth() > 0, '화면을 눌렀는데 지도 첫 화면 칸이 없음'); await p.back(); ok(!await p.has({ css: '.frmapsh' }), '뒤로 가도 초대장이 그대로'); ok(await p.depth() > 0 && !await p.has('한 번 더 누르면 종료돼요'), '초대장만 닫히지 않고 앱에서 나가려 함'); await p.sees('새로운친구 님이 친구 신청을 보냈어요', { ms: 6000 });
    }, { 길이: 40000 }],
  ]);
  add('버그 찾기: 시작하다 끊긴 위치 공유', { phone: phone(ME), seed: (db, t) => { 가족(db, t); db.set('v2/lg/' + 반쪽, { o: ME.u, e: t + 300 * 864e5, t: t - 9e5, k: KEY, m: { [ME.u]: KEY } }); db.set('v2/lgc/' + ME.u, 반쪽); }, 전체: true }, [
    ['B944', '시작하다 끊겨 반만 만들어진 위치 공유가 서버에 남아도 다시 시작할 수 있고, 혼자 나가면 서버에 남지 않음', async (p) => {
      await 시작창(p); await p.tap('위치 공유 시작', { in: '#xinfo' }); await p.sees('위치 공유 중', { in: '#xinfo', ms: 8000, what: '반만 만들어진 위치 공유에 막혀 시작하지 못함' }); let l = 방들(p); ok(l.length === 1 && l[0] !== 반쪽, '시작한 뒤 서버에 있는 위치 공유 ' + l.join());
      await p.tap('위치 공유 중', { in: '#xinfo' }); await p.tap('나가기', { in: '#xinfo' }); await p.tap('나가기', { in: '#fral' }); await p.gone({ css: '#fral' }, { ms: 8000 }); await wait(400); same(방들(p).length, 0, '혼자 나간 뒤 서버에 남은 위치 공유 수');
      p.world.slow.set('/v2/lg/', 'deny'); await p.tap('보리', { in: '#xinfo' }); await p.tap('위치 공유 시작', { in: '#xinfo' }); await p.sees(/하지 못했어요/, { ms: 6000 }); p.world.slow.delete('/v2/lg/'); await wait(500); same(방들(p).length, 0, '시작하지 못한 뒤 서버에 남은 위치 공유 수');
      await p.tap('위치 공유 시작', { in: '#xinfo' }); await p.sees('위치 공유 중', { in: '#xinfo', ms: 8000, what: '한 번 실패한 뒤 다시 눌러도 시작하지 못함' }); same(방들(p).length, 1, '다시 시작한 뒤 서버에 있는 위치 공유 수'); p.world.db.log.splice(0);
    }, { 길이: 60000 }],
  ]);
  add('버그 찾기: 받은 초대', { phone: phone(ME), seed: (db, t) => { people(db, t, ME, PAL, PAL2); const e = t + 5 * 36e5; db.set('v2/lg/' + G, { o: PAL.u, e, t: t - 6e5, k: KEY, m: { [PAL.u]: KEY }, i: { [ME.u]: t - 5e5 } }); db.set('v2/lgc/' + PAL.u, G); db.set('v2/lgm/' + PAL.u + '/' + G, e); db.set('v2/lgi/' + ME.u + '/' + G, { f: PAL.u, e: t + 36e5, k: KEY, t: t - 5e5 }); db.set('v2/lgi/' + ME.u + '/' + 반쪽, { f: PAL2.u, e: t + 300 * 864e5, k: KEY, t: t - 9e5 }); }, 전체: true }, [
    ['B945', '초대한 뒤 연장한 위치 공유에도 참여할 수 있고, 없어진 위치 공유의 초대는 뜨지 않음', async (p) => {
      await p.sees('보리 님이 위치 공유에 초대했어요', { in: '#fral', ms: 12000, what: '보리의 초대가 뜨지 않음(없어진 들깨의 초대가 먼저 뜨거나)' }); await p.look(); await p.tap('참여', { in: '#fral' }); await p.gone({ css: '#fral' }, { ms: 8000 });
      ok(p.world.db.get('v2/lg/' + G + '/m/' + ME.u), '서버에 참여한 사람으로 적히지 않음'); await wait(3000); ok(!await p.has({ css: '#fral' }), '없어진 위치 공유의 초대가 뜸'); ok(!p.world.db.get('v2/lgi/' + ME.u), '지난 초대가 서버에 남음');
    }, { 길이: 40000 }],
  ]);
  add('버그 찾기: 늦게 온 답', { phone: phone(ME), seed: 가족, 전체: true }, [
    ['B945', '위치 공유를 시작하는 사이 늦게 온 옛 목록이 방금 시작한 위치 공유를 지우지 않음', async (p) => {
      await 답바꾸기(p); await 시작창(p); await p.run(() => { window.__late = [['/v2/blk/', 4000]]; }); await 다시읽기(p); await wait(500); await p.run(() => { window.__late = []; }); await p.tap('위치 공유 시작', { in: '#xinfo' }); await p.sees('위치 공유 중', { in: '#xinfo', ms: 3000 });
      for (let k = 0; k < 24; k++) { ok(await p.run(() => { const b = document.querySelector('.frmapbtn'); return !!b && !b.hidden; }), '시작한 위치 공유가 ' + k / 4 + '초 뒤에 사라짐'); await wait(250); }
    }, { 길이: 40000 }],
  ]);
  add('버그 찾기: 서버 오류', { phone: phone(ME), seed: 공유, 전체: true }, [
    ['B945', '서버가 잠깐 오류로 답해도 친구와 위치 공유가 그대로 있고, 나간 뒤에 늦게 온 위치가 친구를 다시 그리지 않음', async (p) => {
      const 단추 = () => p.run(() => { const b = document.querySelector('.frmapbtn'); return !!b && !b.hidden; }), 친구들 = () => p.run('document.querySelectorAll(".frmk").length'); await 답바꾸기(p); await p.sees({ css: '.frmk .dot' }, { ms: 9000 });
      p.world.slow.set('firebase', 'err'); await 다시읽기(p); await wait(2500); const a = await 단추(), b = await 친구들(); p.world.slow.delete('firebase'); ok(a, '서버 오류 한 번에 위치 공유가 사라짐'); same(b, 1, '서버 오류 뒤 지도의 친구 수');
      await wait(1600); await p.run(() => { window.__late = [['/v2/lgl/', 3500]]; }); await 다시읽기(p); await wait(900); await p.tap('.frmapbtn'); await p.tap('나가기', { in: '#xinfo' }); await p.tap('나가기', { in: '#fral' }); await p.gone({ css: '#fral' }, { ms: 8000 }); for (let k = 0; k < 16; k++) { same(await 친구들(), 0, '나간 뒤 ' + k / 4 + '초에 지도의 친구 수'); await wait(250); } p.world.db.log.splice(0);
    }, { 길이: 40000 }],
  ]);
  add('버그 찾기: 답이 없는 채팅', { phone: phone(ME), seed: 공유, 전체: true }, [
    ['B945', '메시지를 받는 요청 하나에 답이 없어도 다음 메시지가 옴', async (p) => {
      const t = () => p.net.clock.now(); await p.tap('.frmapbtn'); await p.tap(/^채팅/, { in: '#xinfo' }); await p.sees('앞 이야기 23', { in: '#xinfo .chls' }); await wait(1500);
      p.world.slow.set('/v2/lgt/' + G, new Promise(() => {})); chat(p.world.db, t(), PAL, '답이 없을 때 온 말'); p.world.db.set('v2/lgs/' + G + '/' + PAL.u, t().toString(36) + 'zzzzzz'); await wait(1500); p.world.slow.delete('/v2/lgt/' + G); await p.sees('답이 없을 때 온 말', { in: '#xinfo .chls', ms: 24000, what: '답이 없는 요청 하나에 채팅이 멈춤' });
    }, { 길이: 50000 }],
  ]);
  add('버그 찾기: 채팅을 받다 오류', { phone: phone(ME), seed: 공유, 전체: true }, [
    ['B945', '채팅을 받다 서버가 오류로 답하면 메시지가 없다고 하지 않고 다시 받음', async (p) => {
      await 답바꾸기(p, '/v2/lgt/'); await p.sees({ css: '#xinfo .chls' }, { ms: 9000 }); for (let k = 0; k < 10; k++) { ok(!await p.has('첫 메시지를 보내보세요!'), '못 받았는데 메시지가 없다고 나옴'); await wait(250); } ok(await p.has({ css: '#xinfo .chsk' }), '받는 동안 스켈레톤이 없음'); await p.run(() => { window.__bad = ''; }); await p.sees('앞 이야기 23', { in: '#xinfo .chls', ms: 9000 });
    }, { 길이: 40000 }],
  ]);
  add('버그 찾기: 가로로 둔 폰의 창', { phone: 넓은({ w: 812, h: 375 }), seed: 가족, 전체: true }, [
    ['B946', '가로로 둔 폰에서도 필터와 보너스 카페 창에 목록이 보임', async (p) => {
      for (const [act, l] of [['filter', ['스타벅스', '투썸플레이스']], ['bonus', ['첫 인증', '첫 피드', '첫 링크']]]) {
        await p.tap({ css: '#chips [data-act=' + act + ']' }); await p.calm(2000); const q = await p.run((l) => { const e = document.getElementById('panel').querySelector('.scroll'), r = e.getBoundingClientRect(), b = document.getElementById('panel').getBoundingClientRect(); return { h: Math.round(r.height), 아래: Math.round(innerHeight - b.bottom), 안: l.filter((t) => [...e.querySelectorAll('*')].some((x) => x.childElementCount === 0 && x.textContent.trim() === t && x.getBoundingClientRect().bottom <= r.bottom + 1)) }; }, l);
        ok(q.h >= 170, act + ' 창에서 목록이 보이는 높이 ' + q.h); ok(q.아래 >= 8 && q.아래 <= 30, act + ' 창 아래 끝과 화면 아래 끝 사이 ' + q.아래); if (act === 'bonus') ok(q.안.length >= 2, '스크롤하지 않고 보이는 보너스 ' + q.안.join()); await p.home();
      }
    }],
  ]);
  for (const [n, w, h, y] of [['작은 폰', 360, 640, 633], ['가로로 둔 폰', 812, 375, 160]]) add('버그 찾기: 숫자 점의 목록 ' + n, { phone: 넓은({ w, h }), seed: 가족, 전체: true }, [
    ['B947', n + '의 화면 끝에 있는 숫자 점을 눌러도 카페 목록이 탭 바나 버튼에 가리지 않고 화면 안에 다 보임', (p) => 숫자점(p, y), { 길이: 60000 }],
  ]);
  add('버그 찾기: 지역 목록', { phone: phone(ME), seed: 가족, 전체: true }, [
    ['B946', '지역 목록을 내려 보다 다른 지역을 고르면 그 지역의 목록이 맨 위부터 보임', async (p) => {
      await p.tap({ css: '#chips [data-act=region]' }); await p.calm(); await p.tap('서울', { in: '#panel .crumbs' }); await p.calm(4000, 1); await p.run(() => { const e = document.querySelector('#panel .scroll'); e.scrollTop = 1e5; }); await wait(300); const a = await p.run('document.querySelector("#panel .scroll").scrollTop'); ok(a > 20, '서울 목록이 스크롤되지 않아 재지 못함 ' + a);
      await p.tap(/^종로구/, { in: '#panel' }); await p.calm(4000, 1); await p.sees('종로구 전체', { in: '#panel' }); const q = await p.run('(function(){var e=document.querySelector("#panel .scroll");return [e.scrollTop,e.scrollHeight-e.clientHeight]})()'); ok(q[1] > 20, '종로구 목록이 짧아 재지 못함'); same(q[0], 0, '종로구 목록이 내려가 있는 거리');
    }],
  ]);
  add('버그 찾기: 고른 지역', { phone: phone(ME), seed: 가족, 전체: true }, [
    ['B948', '목록에서 고른 지역이 동 경계를 받은 뒤에도 옆 지역으로 바뀌지 않음', async (p) => {
      await p.tap({ css: '#chips [data-act=region]' }); await p.calm(); for (const [w, l] of [['서울', ['종로구', '강북구']], ['부산', ['동래구']]]) for (const k of l) {
        await p.tap('전국', { in: '#panel .crumbs' }); await p.calm(3000, 1); await p.tap(w, { in: '#panel .grid' }); await p.calm(3000, 1); await p.tap(new RegExp('^' + k), { in: '#panel .grid' }); await p.calm(4000, 1); await wait(1200);
        same(await p.run('[].map.call(document.querySelectorAll("#panel .crumbs button"),function(b){return b.textContent}).pop()'), k, w + '에서 고른 지역');
      }
    }, { 길이: 40000 }],
  ]);
  add('버그 찾기: 저절로 뜬 창', { phone: phone(ME), seed: (db, t) => { 공유(db, t); db.set('v2/lg/' + G + '/r/' + PAL2.u, KEY); db.set('v2/xp/' + PAL2.u, { xp: 12000, nick: PAL2.n, nickOk: 1, rv: 5 }); }, 전체: true }, [
    ['B946', '화면을 누르기 전에 저절로 뜬 창의 버튼에 파란 테두리가 없음', async (p) => {
      await p.go(''); await p.sees(/참여를 요청했어요/, { in: '#fral', ms: 12000 }); await wait(500); const q = await p.run(() => { const b = document.querySelector('#fral .btn.pri'), c = getComputedStyle(b); return [document.activeElement === b, c.outlineStyle, matchMedia('(hover: none)').matches]; }); ok(q[0] && q[2], '재지 못함 ' + q.join()); same(q[1], 'none', '수락 버튼의 테두리');
    }],
  ]);
  add('버그 찾기: 꾹 누르기', { phone: phone(ME), seed: 공유, 전체: true }, [
    ['B940', '채팅과 지도를 꾹 눌러 뜬 메뉴가 손을 떼도 남음', async (p) => {
      await p.calm(5000, 1); await wait(600);
      const e = await p.run(() => { for (let y = 200; y < 480; y += 16) for (let x = 60; x < 300; x += 16) if (!cafeMap.queryRenderedFeatures([[x - 26, y - 26], [x + 26, y + 26]]).some((f) => f.layer.type === 'symbol' || f.layer.type === 'circle') && document.elementFromPoint(x, y).closest('#map')) return [x, y]; return [188, 300]; });
      await p.hold(e[0], e[1], 1700); await wait(500); ok(await p.has({ css: '.lpbub' }), '1.7초 누르고 떼니 출발, 도착 말풍선이 사라짐'); await p.home();
      await p.tap('.frmapbtn'); await p.tap(/^채팅/, { in: '#xinfo' }); await p.sees('앞 이야기 23', { in: '#xinfo .chls' }); await p.calm();
      const r = await p.run(() => { const L = document.querySelector('#xinfo .chls').getBoundingClientRect(), q = [...document.querySelectorAll('#xinfo .chm:not(.chmy) .chx')].map((x) => x.getBoundingClientRect()).filter((b) => b.top > L.top + 60 && b.bottom < L.bottom - 60)[0]; return [q.left + 12, q.top + 12]; });
      await p.hold(r[0], r[1], 900); await wait(300); await p.sees('신고하기', { in: '#xinfo .frmenu', what: '메시지를 꾹 누르고 떼니 메뉴가 없음' }); await p.look(); await p.tapAt(188, 90); await wait(200); ok(!await p.has({ css: '#xinfo .frmenu' }), '다른 곳을 눌러도 메뉴가 남음'); same(await p.run('document.querySelectorAll("#xinfo .chm.on").length'), 0, '메뉴가 닫힌 뒤 표시가 남은 메시지');
    }, { 길이: 40000 }],
  ]);
  add('버그 찾기: 컴퓨터의 뒤로', { phone: 넓은({ phone: 'pc', w: 1366, h: 768 }), seed: 가족, 전체: true }, [
    ['B941', '컴퓨터 첫 화면에는 뒤로 칸이 없고, 연 카드는 뒤로 한 번에 첫 목록으로', async (p) => {
      await p.sees({ css: '#panel .row' }, { ms: 9000 }); await wait(1500); await p.calm(5000, 1); same(await p.depth(), 0, '첫 화면의 뒤로 칸'); await openCafe(p); same(await p.depth(), 1, '카드를 연 뒤 뒤로 칸'); await p.back1(); await wait(300); await p.calm(); ok(!await p.has({ css: '#panel h1.hcopy' }), '뒤로 가도 카드가 그대로'); ok(await p.has({ css: '#panel .row' }), '첫 목록으로 돌아오지 않음'); same(await p.depth(), 0, '첫 목록으로 돌아온 뒤 뒤로 칸');
      await p.tap('[data-tab=me]'); await p.calm(); same(await p.depth(), 0, '마이의 뒤로 칸'); await p.tap('설정'); await p.calm(); ok(await p.depth() > 0, '설정에 뒤로 칸이 없음'); await p.back(); await wait(300); same(await p.depth(), 0, '설정에서 뒤로 온 뒤 뒤로 칸'); await p.sees('전체 랭킹', { in: '#panel', what: '설정에서 뒤로 가도 마이가 나오지 않음' });
    }, { 길이: 40000 }],
  ]);
  add('버그 찾기: 가로 태블릿의 뒤로', { phone: 넓은({ w: 1180, h: 820 }), seed: 가족, 전체: true }, [
    ['B941', '가로로 둔 태블릿의 첫 화면에서 뒤로 가면 한 번 더 누르면 종료돼요', async (p) => { await p.tapAt(800, 300); await wait(500); await p.home(); await p.run('history.back()'); await p.sees('한 번 더 누르면 종료돼요'); }],
  ]);
  for (const [이름, 크기] of [['세로 태블릿', { w: 820, h: 1180 }], ['가로로 둔 폰', { w: 812, h: 375 }]]) add('버그 찾기: 탭 바 위의 판 ' + 이름, { phone: 넓은(크기), seed: 가족, 전체: true }, [
    ['B958', 이름 + '의 마이, 설정, 길찾기를 끝까지 내리면 끝줄이 탭 바에 가리지 않음', async (p) => {
      const 끝줄 = () => p.run(() => {   // 끝까지 넘긴 뒤 판과 마지막 버튼이 탭 바와 겹친 높이
        const P = document.getElementById('panel'), t = document.getElementById('tabbar').getBoundingClientRect(); P.querySelectorAll('*').forEach((x) => { if (x.scrollHeight > x.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(x).overflowY)) x.scrollTop = 1e6; });
        const l = [...P.querySelectorAll('button')].map((e) => e.getBoundingClientRect()).filter((r) => r.width && r.height); return { 판: Math.max(0, Math.round(P.getBoundingClientRect().bottom - t.top)), 줄: Math.max(0, Math.round(Math.max(...l.map((r) => r.bottom)) - t.top)), 탭바: t.height > 0 && t.bottom <= innerHeight };
      });
      for (const 창 of ['마이', '설정', '길찾기']) {
        if (창 === '설정') await p.tap('설정', { in: '#panel' }); else await p.tap('[data-tab=' + (창 === '마이' ? 'me' : 'route') + ']');
        await p.calm(); await wait(300); const r = await 끝줄(); ok(r.탭바, 창 + '에서 탭 바가 안 보임'); same(r.판 + r.줄, 0, 창 + '의 끝이 탭 바와 겹친 높이');
      }
    }],
  ]);
  for (const [이름, o] of [['폰', { w: 375, h: 812 }], ['태블릿', { w: 820, h: 1180 }], ['컴퓨터', { phone: 'pc', w: 1366, h: 768 }]]) add('위치 공유 모양: 몰린 풍선 ' + 이름, { phone: 넓은(o), seed: 몰림, 전체: true }, [
    ['B989', 이름 + '에서 친구와 약속 장소의 풍선이 같은 쪽에 몰려도 겹치지 않고 모두 눌림', 안겹침, { 길이: 60000 }],
    ...(o.phone === 'pc' ? [['B989', '컴퓨터에서 왼쪽 칸을 접은 뒤에도 친구와 약속 장소의 풍선이 겹치지 않고 모두 눌림', async (p) => { await p.tap('#dkfold'); await p.calm(1500); await 안겹침(p); same(await p.run(() => document.documentElement.classList.contains('dkf')), true, '접힌 채로 있음');
      const 떨어짐 = await p.run(() => new Promise((ok) => { const m = cafeMap.getContainer().getBoundingClientRect(); cafeMap.jumpTo({ center: [127.0287 + Math.hypot(innerWidth, innerHeight) * .85 * 62097 / 2 ** 15 / 88300, 37.4989], zoom: 15 }); setTimeout(() => ok([...document.querySelectorAll('.fredge')].map((e) => Math.round(e.getBoundingClientRect().left - m.left)).sort((a, b) => a - b)), 2000); }));
      ok(떨어짐.length === 5 && 떨어짐[4] < 60, '접은 뒤 왼쪽 풍선이 지도 왼쪽 끝에서 떨어져 있음 ' + JSON.stringify(떨어짐)); await p.look(); }, { 길이: 60000 }]] : []),
  ]);
  for (const [이름, w, h] of [['폰', 375, 812], ['폭이 320인 폰', 320, 568]]) add('위치 공유 모양: 버튼 ' + 이름, { phone: 넓은({ w, h }), seed: (db, t) => people(db, t, ME, PAL, PAL2), 전체: true }, [
    ['B990', 이름 + '에서 위치 공유 창의 버튼이 모두 높이 48px, 글자 16px, 모서리 14px이고 한 줄', async (p) => {
      await 시작창(p); await 버튼크기(p, '#xinfo .frpg .btn', 1); await p.tap('약속 장소 정하기', { in: '#xinfo' }); await p.type('판교역'); await wait(170); await p.tap(/^판교역/, { in: '#panel' }); await p.sees('약속 장소로 정하기', { ms: 9000 }); await 버튼크기(p, '#frdbar .btn', 1); await p.tap('약속 장소로 정하기');
      await p.tap('1시간', { in: '#xinfo', ms: 6000 }); await p.tap('위치 공유 시작', { in: '#xinfo' }); await p.sees('위치 공유 중', { in: '#xinfo', ms: 8000 }); await p.tap('위치 공유 중', { in: '#xinfo' }); await p.sees('나가기', { in: '#xinfo' }); await 버튼크기(p, '#xinfo .frpg .btn', 2); await p.look();
      await p.tap('연장', { in: '#xinfo' }); await p.sees('연장하기', { in: '#xinfo' }); await 버튼크기(p, '#xinfo .frpg .btn', 1); await p.back(); await p.sees('나가기', { in: '#xinfo' });
      await p.tap(/판교역/, { in: '#xinfo' }); await p.sees('약속 장소 변경', { in: '#xinfo' }); await 버튼크기(p, '#xinfo .frpg .btn', 1); await p.back(); await p.tap('친구 초대', { in: '#xinfo' }); await p.sees('초대 보내기', { in: '#xinfo' }); await 버튼크기(p, '#xinfo .frpg .btn', 1);
      const g = 'exampleshare0003', t = p.net.clock.now(); p.world.db.set('v2/lg/' + g, { o: PAL2.u, e: t + 18e6, t, k: KEY, m: { [PAL2.u]: KEY } }); await p.go('?lj=' + g + '.' + KEY); await p.sees('수락하기', { in: '.frmapsh', ms: 9000 }); await 버튼크기(p, '.frmapsh .btn', 2); await p.look();
    }, { 길이: 90000 }],
  ]);
  add('위치 공유 모양: 핀 색', { phone: phone(ME), seed: 몰림, 전체: true }, [
    ['B991', '어두운 화면에서 약속 장소 핀과 풍선이 흰 바탕에 검은 별이고, 밝은 화면에서는 검은 바탕에 흰 별', async (p) => {
      const 색 = () => p.run(() => { const c = (q, k) => { const e = document.querySelector(q); return e ? getComputedStyle(e)[k] : null; }; return [c('.frdmk .frdpin', 'backgroundColor'), c('.frdmk .frdpin svg', 'fill'), c('.fredge.frdedge', 'backgroundColor'), c('.fredge.frdedge > svg path', 'fill'), c('.fredge.frdedge > i svg', 'fill')].join(' '); }), 검정 = 'rgb(31, 35, 41)', 흰 = 'rgb(255, 255, 255)';
      const 재기 = async (바탕, 별, 이름) => { await p.sees({ css: '.frmapbtn' }); await p.run(() => { cafeMap.jumpTo({ center: [127.045, 37.505], zoom: 15 }); }); await p.sees({ css: '.frdedge' }); await p.calm(3000, 1); await p.look(); same(await 색(), [바탕, 별, 바탕, 바탕, 별].join(' '), 이름 + ' 화면의 핀과 풍선 색'); await p.tap('.frmapbtn'); await p.sees('위치 공유 중', { in: '#xinfo' }); await p.calm(); same(await p.run(() => { const e = document.querySelector('#xinfo .frdpin'); return getComputedStyle(e).backgroundColor + getComputedStyle(e.firstChild).fill; }), 바탕 + 별, 이름 + ' 화면의 창에 있는 핀 색'); await p.look(); };
      await 재기(검정, 흰, '밝은'); await p.run(() => { localStorage.setItem('cafemap.theme', JSON.stringify('dark')); }); await p.go(''); await 재기(흰, 검정, '어두운');
    }, { 길이: 60000 }],
  ]);
  add('버그 찾기: 다른 동에 있는 친구', { phone: phone(ME, SPOT.강남), seed: (db, t) => { 가족(db, t); sharing(db, t, ME, PAL, { at: [127.0305, 37.2655], d: { a: 37.3948, o: 127.1112, n: '판교역' } }); } }, [
    ['B983', '한 동만 보는 중에 화면 밖 친구나 약속 장소의 풍선을 누르면 그 동으로 바뀌어 둘레의 카페가 보임', async (p) => {
      await inkOn(p); const 동 = () => p.run(() => document.querySelector('#chips .chip').textContent.trim()), 처음 = await 동(); ok(/동/.test(처음), '한 동만 보는 중이 아님 ' + 처음);
      for (const [q, 이름] of [['.fredge:not(.frdedge)', '친구'], ['.fredge.frdedge', '약속 장소']]) {
        const 앞 = await 동(); await p.tap({ css: q }); await wait(600); await p.calm(8000, 1); await wait(400); const 뒤 = await 동(), n = (await dots(p)).length; ok(뒤 !== 앞, 이름 + '에게 갔는데 고른 동이 그대로 ' + 앞); ok(n > 5, 이름 + ' 둘레에 그려진 카페가 ' + n + '곳'); await p.look(); await p.home();
      }
    }, { 길이: 40000 }],
  ]);
  add('위치 공유 모양: 시트와 풍선', { phone: phone(ME), seed: 남쪽, 전체: true }, [
    ['B968', '아래에서 시트가 올라와도 화면 밖 친구와 약속 장소의 풍선이 따라 올라오지 않고 시트에 가려짐', async (p) => {
      await p.sees({ css: '.frdedge' }); await p.sees({ css: '.fredge:not(.frdedge)' }); await p.calm(3000, 1); const 처음 = await 풍선들(p), y0 = Math.min(...처음.map((a) => a[0])); same(처음.length, 2, '풍선 수'); ok(처음.every((a) => a[1] === '보임') && y0 > 560, '화면 아래쪽에 보이지 않음 ' + JSON.stringify(처음));
      const 가려짐 = async (이름) => { await wait(400); const l = await 풍선들(p); ok(l.length === 2 && l.every((a) => a[1] === '가림' && a[0] > 560), 이름 + '에 가려지지 않은 풍선 [세로, 보임] ' + JSON.stringify(l)); }, 보임 = async (이름) => { await wait(400); await p.calm(2000, 1); const l = await 풍선들(p); ok(l.length === 2 && l.every((a) => a[1] === '보임' && a[0] > 560), 이름 + '을 닫은 뒤의 풍선 ' + JSON.stringify(l)); };
      const 끝 = await p.film(() => [...document.querySelectorAll('.fredge')].map((e) => { const r = e.getBoundingClientRect(); return Math.round(r.top + r.height / 2); })); await openCafe(p); await 가려짐('카페 카드'); await p.look(); const y = await top(p); await p.drag(188, y + 14, 188, 120, 300); await 가려짐('끌어올린 카페 카드');
      const m = Math.min(...(await 끝()).flatMap((x) => x[1])); ok(m > y0 - 60, '시트가 올라오는 동안 풍선이 ' + m + '까지 올라감(처음 ' + y0 + ')'); await p.home(); await 보임('카페 카드');
      await search(p, '강남역', /정류장 번호/); await p.sees('146', { in: '#nsheet' }); await p.calm(); await 가려짐('정류장 창'); await p.look(); await p.home(); await 보임('정류장 창');
    }, { 길이: 60000 }],
  ]);
  add('채팅과 자판: 안드로이드 앱', { phone: phone(ME), seed: 공유, 전체: true }, [
    ['B965', '앱에서 자판이 오르내려도 채팅 창의 윗변과 제목은 그대로이고 입력창과 메시지만 자판을 따라 움직임', async (p) => {
      await p.tap('.frmapbtn'); await p.sees('위치 공유 중', { in: '#xinfo' }); await p.calm(); const 앞 = await p.rect('#xinfo .xbox'); await p.tap(/^채팅/, { in: '#xinfo' }); await p.sees('앞 이야기 23', { in: '#xinfo .chls' }); await p.calm();
      const 처음 = await p.run(채팅자리); await 칸누르기(p); 자판장면(await 장면(p, () => appKb(p, 291)), -1, '올라올 때'); near(812 - 291 - (await p.run(채팅자리))[2], 8, 3, '자판과 입력창 사이'); await p.look();
      const 끝말 = await p.run(() => { const r = [...document.querySelectorAll('#xinfo .chm:not(.chmy) .chx')].pop().getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); await p.hold(끝말[0], 끝말[1], 900); await p.sees('신고하기', { in: '#xinfo .frmenu' }); const 메뉴 = await p.rect('#xinfo .frmenu'); ok(메뉴.b < 812 - 291, '길게 눌러 연 메뉴가 자판 뒤에 있음 ' + Math.round(메뉴.b)); await p.look(); await p.tapAt(188, 90); await wait(500); await p.tap('#xinfo .chin input');
      await p.type('곧 도착해요'); await p.tap('#xinfo .chin button'); await p.sees('곧 도착해요', { in: '#xinfo .chls' }); ok(await p.run('document.activeElement===document.querySelector("#xinfo .chin input")'), '보내면 입력칸을 놓음'); await wait(400);
      자판장면(await 장면(p, () => appKb(p, 0)), 1, '내려갈 때'); same((await p.run(채팅자리)).slice(0, 3).join(), 처음.slice(0, 3).join(), '자판이 내려간 뒤의 창');
      await p.run(() => { document.querySelector('#xinfo .chls').scrollTop -= 180; }); await wait(200); const 틈 = (await p.run(채팅자리))[3]; ok(틈 < -100, '앞 이야기로 올리지 못함 ' + 틈); 그대로(await 장면(p, () => appKb(p, 291)), 3, '앞 이야기를 볼 때 메시지와 입력창 사이');
      const 막음 = async (css) => { const r = await p.rect(css), x = r.x + r.w / 2, y = r.y + r.h / 2; await p.run(() => { window.__tm = null; document.addEventListener('touchmove', (e) => { window.__tm = e.defaultPrevented; }, { once: true }); }); await p.touch('touchStart', [[x, y]]); await p.touch('touchMove', [[x, y - 30]]); await p.touch('touchEnd', []); await wait(80); return p.run('window.__tm'); };
      same(await 막음('#xinfo .chpg > h3'), true, '자판이 떠 있을 때 제목을 끌면 화면이 밀리지 않게 막음'); same(await 막음('#xinfo .chls'), false, '메시지 목록 끌기를 막음');
      await p.back(); await appKb(p, 0); await p.sees('나가기', { in: '#xinfo' }); await p.calm(); const 뒤 = await p.rect('#xinfo .xbox'); same([뒤.y, 뒤.b].map(Math.round).join(), [앞.y, 앞.b].map(Math.round).join(), '자판을 띄운 채 뒤로 간 화면의 자리');
    }, { 길이: 60000 }],
  ]);
  add('채팅과 자판: 아이폰', { phone: { ...phone(ME), phone: 'iphone', w: 393, h: 852, inset: [59, 34] }, seed: 공유, 전체: true }, [
    ['B965', '아이폰에서 자판이 뜨면 채팅 창의 윗변과 제목은 그대로이고 입력창만 부드럽게 자판 위로 올라감', async (p) => {
      await 채팅창(p); const 처음 = await p.run(채팅자리); await 칸누르기(p); const 자판 = (h, y) => () => 폰자판(p, h, y).then(() => wait(800));
      자판장면(await 장면(p, 자판(336)), -1, '올라올 때'); near(852 - 336 - (await p.run(채팅자리))[2], 8, 3, '자판과 입력창 사이'); await p.look();
      await 폰자판(p, 336, 120); await wait(300); same((await p.run(채팅자리))[0] - 120, 처음[0], '폰이 화면을 밀어 올렸을 때 창의 윗변'); near(852 - 336 + 120 - (await p.run(채팅자리))[2], 8, 3, '밀어 올렸을 때 자판과 입력창 사이'); await 폰자판(p, 336, 0); await wait(300);
      자판장면(await 장면(p, 자판(0, 0)), 1, '내려갈 때'); await 폰자판(p, 0, 24); await wait(200); same((await p.run(채팅자리)).slice(0, 3).join(), 처음.slice(0, 3).join(), '자판이 내려간 뒤의 창');
      await 폰자판(p, 0, 0); await p.run(() => { window.__fs(336, 0); window.__fs(336, 336); }); await wait(800); const 밀림 = await p.run(채팅자리); same(밀림.slice(0, 2).map((x) => x - 336).join(), 처음.slice(0, 2).join(), '자판이 뜨는 중에 폰이 화면을 밀 때 창의 윗변과 제목'); near(852 - 밀림[2], 8, 3, '자판이 뜨는 중에 폰이 화면을 밀 때 자판과 입력창 사이');
      await 폰자판(p, 0, 0); await wait(800); same((await p.run(채팅자리)).slice(0, 3).join(), 처음.slice(0, 3).join(), '밀린 화면에서 자판이 내려간 뒤의 창');
    }, { 길이: 60000 }],
  ]);
  for (const [이름, w, h, k] of [['눕힌 폰', 812, 375, 200], ['태블릿', 820, 1180, 400], ['눕힌 태블릿', 1180, 820, 430]]) add('채팅과 자판: ' + 이름, { phone: 넓은({ w, h }), seed: 공유, 전체: true }, [
    ['B965', 이름 + '에서 자판이 오르내려도 채팅 창의 모양이 바뀌지 않고 한쪽으로만 움직임', async (p) => {
      await 채팅창(p); const 처음 = await p.run(채팅자리); await p.tap('#xinfo .chin input'); const 오름 = await 장면(p, () => appKb(p, k)); near(h - k - (await p.run(채팅자리))[2], 8, 3, '자판과 입력창 사이'); await p.look(); const 내림 = await 장면(p, () => appKb(p, 0));
      for (const [l, d, 말] of [[오름, -1, '올라올 때'], [내림, 1, '내려갈 때']]) { 한쪽으로(l, 0, d, 말 + ' 창의 윗변'); 한쪽으로(l, 2, d, 말 + ' 입력창'); 그대로(l, 3, 말 + ' 마지막 말과 입력창 사이'); ok(l.every((x) => !x[1] === !처음[1]), 말 + ' 제목이 숨었다 나타남'); if (h < 500) 그대로(l, 0, 말 + ' 창의 윗변'); }
      same((await p.run(채팅자리)).slice(0, 3).join(), 처음.slice(0, 3).join(), '자판이 내려간 뒤의 창');
    }, { 길이: 60000 }],
  ]);
  // B964 갤럭시는 모든 앱의 알림을 작은 알약으로 띄운다. 안드로이드 앱에서만 크게 받는 방법을 알려 준다
  const 크게 = '채팅 알림을 크게 받을까요?', 큰폰 = (o) => ({ phone: phone(ME, undefined, { store: { 'cafemap.shell': 2, 'cafemap.push': { inv: 1, join: 1, chat: 1 } }, ...o }), seed: 공유, 전체: true });
  const 채팅열기 = async (p, 물음) => { await p.tap('.frmapbtn'); await p.sees('위치 공유 중', { in: '#xinfo' }); await p.calm(); await p.tap(/^채팅/, { in: '#xinfo' }); if (!물음) await p.sees('앞 이야기 23', { in: '#xinfo .chls' }); };
  const 안물음 = async (p, 왜) => { await wait(1200); ok(!(await p.run("!!document.getElementById('fral')")), 왜 + ' 크게 받을지 물음'); };
  add('채팅 알림을 크게 받기: 갤럭시 앱', 큰폰(), [
    ['B964', '갤럭시 앱에서 채팅에 처음 들어가면 알림을 크게 받을지 한 번만 묻고, 뒤로 가면 그 창만 닫힘', async (p) => {
      await 채팅열기(p, 1); await p.sees(크게, { in: '#fral' }); await p.calm(); await p.look();
      const r = await p.run(() => { const b = document.querySelector('#fral .xbox').getBoundingClientRect(); return [b.top >= 0 && b.bottom <= innerHeight && b.left >= 0 && b.right <= innerWidth, [...document.querySelectorAll('#fral .bgnt, #fral .bgnt *, #fral h2, #fral .btn')].filter((e) => { const q = e.getBoundingClientRect(); return !q.width || q.left < b.left || q.right > b.right || e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline'; }).map((e) => e.className || e.tagName).join()]; }); same(r.join('|'), 'true|', '묻는 창이 화면을 벗어나거나 글이 넘침');
      await p.shot('점검/결과/그림1352/채팅알림.jpg'); same(await p.run(() => { const [a, b] = document.querySelectorAll('#fral .frbot .btn'), q = a.getBoundingClientRect(), r = b.getBoundingClientRect(); return [a.textContent, getComputedStyle(a).backgroundColor, b.textContent, r.width > q.width * 2, Math.abs(q.top + q.height / 2 - r.top - r.height / 2) < 1, a.scrollWidth <= a.clientWidth].join('|'); }), '괜찮아요|rgba(0, 0, 0, 0)|설정 열기|true|true|true', '괜찮아요는 글자만, 설정 열기는 넓게'); await p.sees('답장', { in: '#fral .bgnt' }); await p.back(); await p.gone({ css: '#fral' }); await p.sees('앞 이야기 23', { in: '#xinfo .chls' });
      await p.back(); await p.sees('나가기', { in: '#xinfo' }); await p.calm(); await p.run("localStorage.removeItem('cafemap.bigNt')"); await p.tap(/^채팅/, { in: '#xinfo' }); await p.sees(크게, { in: '#fral' }); await p.calm(); await p.tap('괜찮아요', { in: '#fral' }); await p.gone({ css: '#fral' }); await p.sees('앞 이야기 23', { in: '#xinfo .chls' });
      await p.back(); await p.sees('나가기', { in: '#xinfo' }); await p.calm(); await p.tap(/^채팅/, { in: '#xinfo' }); await p.sees('앞 이야기 23', { in: '#xinfo .chls' }); await 안물음(p, '이미 답했는데 또');
    }, { 길이: 40000 }],
    ['B964', '갤럭시 앱의 알림 설정에서 채팅 알림을 크게 받는 방법을 볼 수 있고, 채팅 스위치는 그대로임', async (p) => {
      await p.tap('[data-tab=me]'); await p.tap(/^설정/, { in: '#panel' }); await p.tap(/^알림/, { in: '#panel' }); await p.sees('크게 받는 방법', { in: '#panel' }); await p.calm(); const 앞 = await p.run("localStorage.getItem('cafemap.push')");
      await p.tap('크게 받는 방법', { in: '#panel' }); await p.sees('자세히 내용 표시를 골라요', { in: '#xinfo' }); await p.calm(); await p.look(); await p.sees('설정 열기', { in: '#xinfo' }); same(await p.run("localStorage.getItem('cafemap.push')"), 앞, '방법을 눌렀는데 채팅 알림이 바뀜');
      await p.back(); await wait(500); ok(!(await p.run("!!document.getElementById('xinfo')")), '뒤로 가도 창이 남음'); await p.sees('크게 받는 방법', { in: '#panel' });
    }, { 길이: 40000 }],
  ]);
  add('채팅 알림을 크게 받기: 알림 설정을 바로 여는 앱', 큰폰(), [
    ['B1023', '앱 1.2.9부터는 설정 열기가 카페지도의 알림 설정을 바로 열고, 안내 순서도 그 화면부터 알려 줌', async (p) => {
      await p.before('window.__ns=0;window.CafeApp={notiSet:function(){window.__ns++}};'); await p.go(''); await 채팅열기(p, 1); await p.sees(크게, { in: '#fral' }); await p.calm(); await p.tap('설정 열기', { in: '#fral' }); await p.gone({ css: '#fral' }); same(await p.run('window.__ns'), 1, '묻는 창의 설정 열기가 알림 설정을 연 횟수');
      await p.home(); await p.tap('[data-tab=me]'); await p.tap(/^설정/, { in: '#panel' }); await p.tap(/^알림/, { in: '#panel' }); await p.tap('크게 받는 방법', { in: '#panel' }); await p.sees('자세히 내용 표시를 골라요', { in: '#xinfo' }); await p.calm();
      same(await p.run("[...document.querySelectorAll('#xinfo .gsteps li')].map((e)=>e.textContent)[1]"), '알림 팝업 스타일을 눌러요', '안내의 둘째 순서'); await p.tap('설정 열기', { in: '#xinfo' }); same(await p.run('window.__ns'), 2, '안내의 설정 열기가 알림 설정을 연 횟수');
    }, { 길이: 40000 }],
  ]);
  add('채팅 알림을 크게 받기: 묻지 않는 때', 큰폰({ store: { 'cafemap.push': { inv: 1, join: 1, chat: 1 } } }), [
    ['B964', '안드로이드 앱이 아니면 채팅에 들어가도 크게 받을지 묻지 않음', async (p) => { await 채팅열기(p); await 안물음(p, '앱이 아닌데'); }],
  ]);
  add('채팅 알림을 크게 받기: 채팅 알림을 끈 사람', 큰폰({ store: { 'cafemap.shell': 2, 'cafemap.push': { inv: 1, join: 1, chat: 0 } } }), [
    ['B964', '채팅 알림을 끈 사람에게는 크게 받을지 묻지 않음', async (p) => { await 채팅열기(p); await 안물음(p, '채팅 알림을 껐는데'); }],
  ]);
  add('입력칸이 있는 창과 자판: 아이폰', { phone: { ...phone(ME), phone: 'iphone', w: 393, h: 852, inset: [59, 34] }, seed: 창씨앗, 전체: true }, 창줄(0));
  add('입력칸이 있는 창과 자판: 안드로이드 앱', { phone: phone(ME), seed: 창씨앗, 전체: true }, 창줄(1));
  // B1054~B1059 (2026-12-24) 위치 공유를 옮길 때, 참여 요청의 답, 끝나는 시각, 채팅에서 못 보낸 글과 시계가 틀린 폰
  const 방2 = 'examplemove00002', 방3 = 'examplemove00003', 들방 = (db, t, g, m) => { db.set('v2/lg/' + g, { o: PAL2.u, e: t + 5 * 36e5, t: t - 6e5, k: KEY, m: Object.fromEntries(m.map((u) => [u, KEY])) }); };
  const 든방 = (p) => ['v2/lgc/' + ME.u, 'v2/lgm/' + ME.u].map((k) => p.world.db.get(k)).map((v) => v && typeof v === 'object' ? Object.keys(v).join('+') : v).join(), 나갔다 = (p) => p.asked('/push/send').filter((x) => x.b && x.b.k === 'bye').length;
  const 초대장 = async (p, g) => { await p.go('?lj=' + g + '.' + KEY); await p.tap('수락하기', { in: '.frmapsh', ms: 9000 }); await p.sees('지금 위치 공유에서 나가고 새 위치 공유에 참여할까요?', { in: '#fral' }); await p.calm(); await p.tap('참여', { in: '#fral' }); };
  const 그대로든 = (p, 왜) => { same(든방(p), G + ',' + G, 왜 + ' 서버에 적힌 내 위치 공유'); ok(p.world.db.get('v2/lg/' + G + '/m/' + ME.u), 왜 + ' 있던 위치 공유에서 나가짐'); same(나갔다(p), 0, 왜 + ' 친구에게 나갔다고 알린 수'); };
  add('버그 찾기: 위치 공유를 옮길 때', { phone: phone(ME), seed: (db, t) => { people(db, t, ME, PAL, PAL2); sharing(db, t, ME, PAL, { at: 친구 }); 들방(db, t, 방2, [PAL2.u, 'u-a1', 'u-a2', 'u-a3', 'u-a4', 'u-a5', 'u-a6']); 들방(db, t, 방3, [PAL2.u]); }, 전체: true }, [
    ['B1054', '가득 찼거나 이미 끝난 위치 공유에 참여하려다 지금 위치 공유를 잃지 않고, 옮기면 한 곳에만 남음', async (p) => {
      const db = p.world.db; await 초대장(p, 방2); await p.sees('이미 7명이 모여서 참여할 수 없어요', { ms: 8000 }); await wait(300); 그대로든(p, '가득 찬 곳에 참여하려 한 뒤'); same(Object.keys(db.get('v2/lg/' + 방2 + '/m')).length, 7, '가득 찬 위치 공유에 남은 사람 수');
      await p.go('?lj=' + 방3 + '.' + KEY); await p.sees('수락하기', { in: '.frmapsh', ms: 9000 }); const 남김 = db.get('v2/lg/' + 방3); db.set('v2/lg/' + 방3, null); await p.tap('수락하기', { in: '.frmapsh' }); await p.tap('참여', { in: '#fral' }); await p.sees(/못했어요/, { ms: 8000 }); await wait(300); 그대로든(p, '끝난 곳에 참여하려 한 뒤'); ok(await p.run('!document.querySelector(".frmapbtn").hidden'), '지도에 위치 공유 단추가 없어짐');
      db.set('v2/lg/' + 방3, 남김); await 초대장(p, 방3); await p.sees('위치 공유에 참여했어요', { ms: 8000 }); await wait(600); same(든방(p), 방3 + ',' + 방3, '옮긴 뒤 서버에 적힌 내 위치 공유'); same(Object.keys(db.get('v2/lg/' + G + '/m')).join(), PAL.u, '옮긴 뒤 앞 위치 공유에 남은 사람'); same(나갔다(p), 1, '앞 위치 공유에 나갔다고 알린 수'); db.log.splice(0);
    }, { 길이: 60000 }],
    ['B1054', '새 위치 공유를 시작하는 사이에 인터넷이 끊겨도 지금 위치 공유가 그대로 있음', async (p) => {
      p.world.asked.splice(0); const db = p.world.db, t = p.net.clock.now(), e = db.get('v2/lg/' + G + '/e'); for (const k of [방2, 방3]) db.set('v2/lg/' + k, null); for (const k of ['v2/lg/' + G + '/m/' + ME.u, 'v2/lgc/' + ME.u, 'v2/lgm/' + ME.u]) db.set(k, null); db.set('v2/lg/' + G + '/i', { [ME.u]: t }); db.set('v2/lgi/' + ME.u + '/' + G, { f: PAL.u, k: KEY, e, t });   // 초대를 받은 채 위치 공유 화면을 열고, 거기서 참여한 뒤 다른 친구를 누른다
      await p.go(''); db.log.splice(0); await p.tapAt(188, 120); await p.sees({ css: '#fral' }, { ms: 9000, what: '초대 창이 뜨지 않음' }); await p.back(); await p.gone({ css: '#fral' });   // 먼저 지도를 한 번 눌러야 뒤로 가기가 이 화면 안에서 돈다
      await p.tap('[data-tab=route]'); await p.tap({ css: '#panel .rtshare' }); await p.tap('참여', { in: '#xinfo', ms: 9000 }); await p.sees('위치 공유 중', { in: '#xinfo', ms: 9000 }); await p.calm(); same(든방(p), G + ',' + G, '참여한 뒤 서버에 적힌 내 위치 공유'); await p.tap('들깨', { in: '#xinfo' }); await p.tap('위치 공유 시작', { in: '#xinfo' }); await p.sees('지금 위치 공유에서 나가고 새 위치 공유에 참여할까요?', { in: '#fral' }); await p.calm();
      p.world.slow.set('/v2/lg/', 900); await p.tap('참여', { in: '#fral', calm: 0 }); await wait(350); p.world.slow.set('firebase', 'cut'); await p.sees(/하지 못했어요/, { ms: 9000 }); p.world.slow.delete('firebase'); p.world.slow.delete('/v2/lg/'); 그대로든(p, '시작하다 끊긴 뒤'); await 다시읽기(p); await wait(1500); ok(await p.run('!document.querySelector(".frmapbtn").hidden'), '지도에 위치 공유 단추가 없어짐');
      await p.tap('위치 공유 시작', { in: '#xinfo' }); await p.tap('참여', { in: '#fral' }); await p.sees('위치 공유 중', { in: '#xinfo', ms: 9000 }); await wait(500); const c = p.world.db.get('v2/lgc/' + ME.u); ok(c !== G && 든방(p) === c + ',' + c, '다시 시작한 뒤 서버에 적힌 내 위치 공유 ' + 든방(p)); same(나갔다(p), 1, '앞 위치 공유에 나갔다고 알린 수'); p.world.db.log.splice(0);
    }, { 길이: 60000 }],
  ]);
  const 요청 = async (p, e) => { const t = p.net.clock.now(), db = p.world.db; db.set('v2/lg/' + 방3, { o: PAL.u, e: t + 36e5, t: t - 6e5, k: KEY, m: { [PAL.u]: KEY }, r: { [ME.u]: KEY } }); await p.run((g, k, o, u, e) => { localStorage.setItem('cafemap.frReq', JSON.stringify({ [g]: { k, e, o, u } })); }, 방3, KEY, PAL.u, ME.u, t + e); };
  add('버그 찾기: 참여 요청의 답', { phone: phone(ME), seed: 가족, 전체: true }, [
    ['B1055', '참여를 요청한 위치 공유가 끝난 것을 거절이라고 하지 않고, 요청한 뒤 연장해도 수락하면 참여함', async (p) => {
      const db = p.world.db, 남은 = () => p.run("Object.keys(JSON.parse(localStorage.getItem('cafemap.frReq')||'{}')).length"); await wait(1500);
      await 요청(p, 36e5); await wait(800); db.set('v2/lg/' + 방3, null); await p.sees('참여를 요청한 위치 공유가 끝났어요', { ms: 9000, what: '요청한 위치 공유가 끝난 것을 끝났다고 하지 않음' }); same(await 남은(), 0, '끝난 뒤 남은 요청'); await wait(3500);
      await 요청(p, 36e5); await wait(800); db.set('v2/lg/' + 방3 + '/r', null); await p.sees('위치 공유 참여 요청이 거절됐어요', { ms: 9000 }); await wait(3500);
      await 요청(p, -1000); await wait(6500); same(await 남은(), 1, '연장한 위치 공유에 보낸 요청'); db.set('v2/lg/' + 방3 + '/r', null); db.set('v2/lg/' + 방3 + '/ok/' + ME.u, p.net.clock.now()); await p.sees('보리 님이 위치 공유 참여를 수락했어요', { ms: 9000 }); same(든방(p), 방3 + ',' + 방3, '수락한 뒤 서버에 적힌 내 위치 공유');
    }, { 길이: 60000 }],
  ]);
  add('버그 찾기: 위치 공유가 끝날 때', { phone: phone(ME), seed: (db, t) => { 공유(db, t); for (const k of ['lg/' + G + '/e', 'lgm/' + ME.u + '/' + G, 'lgm/' + PAL.u + '/' + G]) db.set('v2/' + k, t + 5.2 * 6e4); }, 전체: true }, [
    ['B1056', '몇 분 뒤 끝난다는 창이 떠 있는 동안 남은 시간을 고치고, 누가 연장하거나 끝나면 스스로 닫힘', async (p) => {
      const e = (n) => p.world.db.set('v2/lg/' + G + '/e', p.net.clock.now() + n * 6e4); await wait(1500); await 다시읽기(p); await p.sees('5분 뒤 위치 공유가 끝나요', { in: '#fral', ms: 9000 }); await p.look();
      e(7.2); await 다시읽기(p); await p.sees('7분 뒤 위치 공유가 끝나요', { in: '#fral', ms: 9000, what: '끝나는 시각이 바뀌어도 창의 글자가 처음 그대로' }); same(await p.run('document.getElementById("fral").getAttribute("aria-label")'), '7분 뒤 위치 공유가 끝나요', '읽어 주는 글자');
      await wait(1600); e(90); await 다시읽기(p); await p.gone({ css: '#fral' }, { ms: 9000 }); await wait(500); ok(!await p.has({ css: '#fral' }), '연장했는데 다시 뜸');
    }, { 길이: 40000 }],
  ]);
  add('버그 찾기: 끝나는 날', { phone: phone(ME), seed: 공유, 전체: true }, [
    ['B1057', '위치 공유가 내일이나 그 뒤에 끝나면 날도 같이 나옴', async (p) => {
      await p.run(() => { window.Kakao = { isInitialized: () => true, Share: { sendDefault: (o) => { window.__kk = o.content.description; } } }; const h = document.head, f = h.appendChild; h.appendChild = (e) => { if (/kakao_js_sdk/.test(e.src || '')) { setTimeout(() => e.onload(), 0); return e; } return f.call(h, e); }; });   // 카톡에 보내는 글만 적어 두는 가짜
      await p.tap('.frmapbtn'); await p.sees({ css: '#xinfo .frerow' }); const now = p.net.clock.now(), D0 = Math.floor((now + 324e5) / 864e5) * 864e5 - 324e5, T = (d, h, m = 0) => D0 + d * 864e5 + (h * 60 + m) * 6e4, 날 = (d) => { const x = new Date(T(d, 12)); return (x.getMonth() + 1) + '월 ' + x.getDate() + '일 '; };
      for (const [t, 글] of [[T(0, 20, 30), '오후 8:30까지'], [T(1, 0), '오늘 밤 12시까지'], [T(1, 2, 5), '내일 오전 2:05까지'], [T(2, 0), '내일 밤 12시까지'], [T(3, 15), 날(3) + '오후 3:00까지']].filter((x) => x[0] > now + 9e5)) { p.world.db.set('v2/lg/' + G + '/e', t); await 다시읽기(p); await p.sees(글, { in: '#xinfo .frerow', ms: 9000, what: '끝나는 때가 ' + 글 + '로 나오지 않음' }); same(await p.text('#xinfo .frerow b'), 글, '끝나는 때'); await p.look(); await wait(1500); }
      p.world.db.set('v2/lg/' + G + '/e', T(1, 2, 5)); await 다시읽기(p); await p.sees('내일 오전 2:05까지', { in: '#xinfo .frerow', ms: 9000 }); await p.tap('카톡으로 초대장 보내기', { in: '#xinfo' }); await p.until('window.__kk', 5000, '카톡 초대장이 안 나감'); same(await p.run('window.__kk'), 날(1) + '오전 2:05까지 서로의 위치가 보여요', '다음 날 읽을 수도 있는 카톡 초대장의 글');
    }, { 길이: 60000 }],
  ]);
  // 채팅을 보내는 요청만 window.__cut 밀리초 뒤에 끊는다
  const 늦게끊기 = "var f0=window.fetch;window.fetch=function(u,o){if(window.__cut&&o&&o.method==='PUT'&&String(u).indexOf('/v2/lgt/')>=0)return new Promise(function(a,b){setTimeout(function(){b(new TypeError('Failed to fetch'))},window.__cut)});return f0.apply(this,arguments)};";
  const 채팅보냄 = async (p, x) => { await p.type(x, '#xinfo .chin input'); await p.tap('#xinfo .chin button', { calm: 0 }); }, 친글 = (p) => p.run('document.querySelector("#xinfo .chin input").value'), 내글 = (p) => { const l = p.world.db.get('v2/lgt/' + G); return Object.keys(l).sort().filter((k) => l[k].u === ME.u).map((k) => l[k].x); };
  add('버그 찾기: 못 보낸 채팅', { phone: phone(ME), seed: 공유, 전체: true }, [
    ['B1058', '인터넷이 끊겨 채팅 여럿을 못 보내면 모두 입력칸으로 돌아오고, 이미 나간 위치 공유의 채팅에 쓰면 보내지 못했다고 알림', async (p) => {
      await p.before(늦게끊기); await p.go(''); await p.tap('.frmapbtn'); await p.tap(/^채팅/, { in: '#xinfo' }); await p.sees('앞 이야기 23', { in: '#xinfo .chls' }); await p.run('window.__cut=1800');
      for (const x of ['첫째 글', '둘째 글', '셋째 글']) await 채팅보냄(p, x); await p.until('document.querySelector("#xinfo .chin input").value.length>=14', 6000, '못 보낸 글 셋이 입력칸으로 돌아옴'); same(await 친글(p), '첫째 글 둘째 글 셋째 글', '입력칸으로 돌아온 글'); ok(!await p.has('첫째 글', '#xinfo .chls'), '못 보낸 글이 목록에 남음');
      await p.run('window.__cut=0'); await p.tap('#xinfo .chin button'); await p.sees('첫째 글 둘째 글 셋째 글', { in: '#xinfo .chls' }); await wait(400); same(내글(p).pop(), '첫째 글 둘째 글 셋째 글', '다시 보낸 글'); same(await 친글(p), '', '보낸 뒤 입력칸');
      for (const k of ['lg/' + G + '/m/' + ME.u, 'lgm/' + ME.u + '/' + G, 'lgc/' + ME.u]) p.world.db.set('v2/' + k, null); await 다시읽기(p); await wait(1800); await p.type('나간 뒤에 쓴 글', '#xinfo .chin input'); await p.tap('#xinfo .chin button', { calm: 0 }); await p.sees('보내지 못했어요. 위치 공유가 이미 끝났을 수 있어요', { what: '나간 뒤 보내기를 눌러도 아무 말이 없음' }); same(await 친글(p), '나간 뒤에 쓴 글', '나간 뒤 입력칸에 남은 글');
    }, { 길이: 60000 }],
  ]);
  add('버그 찾기: 시계가 틀린 폰의 채팅', { phone: phone(ME), seed: (db, t) => { 공유(db, t); db.set('v2/lgt/' + G + '/' + (t + 3e5).toString(36) + 'aaaaaa', { u: PAL.u, x: '시계가 5분 빠른 폰의 글', t: t - 1000 }); }, 전체: true }, [
    ['B1059', '시계가 5분 빠른 폰이 있어도 그 뒤에 온 메시지가 바로 보이고, 내가 보낸 글이 맨 아래에 옴', async (p) => {
      await p.tap('.frmapbtn'); await p.tap(/^채팅/, { in: '#xinfo' }); await p.sees('시계가 5분 빠른 폰의 글', { in: '#xinfo .chls' }); await wait(1200); chat(p.world.db, p.net.clock.now(), PAL, '그 뒤에 온 글'); await p.sees('그 뒤에 온 글', { in: '#xinfo .chls', ms: 14000, what: '시계가 빠른 폰의 글보다 뒤에 온 메시지가 안 보임' });
      await 채팅보냄(p, '맨 뒤에 쓴 글'); await p.sees('맨 뒤에 쓴 글', { in: '#xinfo .chls' }); await wait(800); const l = p.world.db.get('v2/lgt/' + G); same(l[Object.keys(l).sort().pop()].x, '맨 뒤에 쓴 글', '서버에서 맨 뒤에 있는 글'); same(await p.run('[...document.querySelectorAll("#xinfo .chls .chx")].pop().textContent'), '맨 뒤에 쓴 글', '화면 맨 아래의 글');
    }, { 길이: 40000 }],
  ]);
  add('버그 찾기: 브랜드 전체 보기', { phone: phone(ME), seed: (db, t) => people(db, t, ME, PAL) }, [
    ['B1060', '필터의 브랜드 전체 보기에서 압정을 누르면 바로 표시되고, 초성, 영어 이름, 바뀐 이름으로도 찾음', async (p) => {
      await p.tap('#chips [data-act=filter]'); await p.tap({ css: '#panel .fallrow' }); await p.sees({ css: '#panel .fallpg .brow' }); const 압정 = () => p.run(() => { const b = document.querySelector('.fallpg .pinbtn'); return b.getAttribute('aria-pressed') + (/고정 해제$/.test(b.getAttribute('aria-label')) ? ' 풀기' : ' 고정'); });
      same(await 압정(), 'false 고정', '누르기 전 압정'); await p.tap({ css: '#panel .fallpg .pinbtn' }); same(await 압정(), 'true 풀기', '누른 뒤 압정'); await p.look(); await p.tap({ css: '#panel .fallpg .pinbtn' }); same(await 압정(), 'false 고정', '다시 누른 뒤 압정');
      for (const [q, n] of [['ㅅㅌㅂㅅ', '스타벅스'], ['starbucks', '스타벅스'], ['커피서울', '커피빈'], ['투썸', '투썸플레이스']]) { await p.type(q, '#panel .fallpg input'); await wait(150); const t = await p.text('#panel .fallbox'); ok(t.includes(n), '"' + q + '"로 ' + n + '이(가) 안 나옴: ' + t.slice(0, 60)); }
      await p.type('없는이름가나다', '#panel .fallpg input'); await p.sees('그런 이름의 브랜드가 없어요', { in: '#panel' }); await p.home();
    }],
  ]);
  add('버그 찾기: 약속 장소를 오래 고르기', { phone: phone(ME), seed: 공유, 전체: true }, [
    ['B1088', '약속 장소를 5분 넘게 고르는 동안에도 약속 장소로 정하기가 남고, 오래 자리를 비우면 그만둠', async (p) => {
      await p.run("(function(){var d=Date.now;window.__late=0;Date.now=function(){return d.call(Date)+window.__late}})()"); const 지남 = (n) => p.run('window.__late=' + n * 6e4 + ';0'), 찾기 = async (q) => { await p.type(q, '#q'); await wait(500); await p.tap(new RegExp('^' + q), { in: '#panel' }); await p.calm(4000, 1); await wait(400); };
      await p.tap('.frmapbtn'); await p.tap(/^약속 장소/, { in: '#xinfo' }); await 찾기('예시빌딩'); await p.sees('약속 장소로 정하기'); await 지남(4); await 찾기('판교역'); await p.sees('약속 장소로 정하기'); await 지남(8); await 찾기('예시빌딩'); await p.sees('약속 장소로 정하기', { what: '8분째 고르는 중에 약속 장소로 정하기가 사라짐' });
      await 지남(14); await 찾기('판교역'); ok(!await p.has('약속 장소로 정하기'), '6분 동안 아무것도 안 했는데 아직 고르는 중'); await 지남(0); await p.home();
    }, { 길이: 60000 }],
    ['B1089', '약속 장소로 역이나 꾹 누른 곳을 골랐다가 다시 검색해도 검색 결과가 보이고, 새로 고른 곳으로 정해짐', async (p) => {
      const 다시 = async (왜) => { await p.type('예시빌딩', '#q'); await wait(500); await p.sees(/예시빌딩.*강남대로/, { in: '#panel', what: 왜 + '에서 다시 검색하니 결과가 안 보임' }); ok(!await p.has({ css: '#nsheet' }) && !await p.has('약속 장소로 정하기'), 왜 + '에서 다시 검색해도 고른 것이 남음'); await p.look(); }, 고르기 = async () => { await p.tap(/^예시빌딩/, { in: '#panel' }); await p.calm(4000, 1); await p.sees('약속 장소로 정하기'); };
      await p.tap('.frmapbtn'); await p.tap(/^약속 장소/, { in: '#xinfo' }); for (const [q, re] of [['강남역', /호선/], ['강남역', /정류장 번호/]]) { await p.type(q, '#q'); await wait(500); await p.tap(re, { in: '#panel' }); await p.sees('약속 장소로 정하기'); await p.calm(4000, 1); await 다시(String(re)); }
      await 고르기(); await p.hold(120, 260); await wait(800); await 다시('꾹 누른 곳'); await 고르기();
    }, { 길이: 60000 }],
    ['B1090', '약속 장소를 정하는 순간 인터넷이 끊기면 고른 곳과 단추가 그대로 남아 다시 누르면 정해짐', async (p) => {
      const 곳 = () => p.world.db.get('v2/lg/' + G + '/d'); await p.home(); await p.tap('.frmapbtn'); await p.tap(/^약속 장소/, { in: '#xinfo' }); await p.type('예시빌딩', '#q'); await wait(500); await p.tap(/^예시빌딩/, { in: '#panel' }); await p.calm(4000, 1); await p.sees('약속 장소로 정하기'); ok(!곳(), '벌써 약속 장소가 있음'); p.world.slow.set('firebase', 'cut'); await p.tap('약속 장소로 정하기', { calm: 0 }); await p.sees('약속 장소를 정하지 못했어요. 인터넷을 확인해 주세요', { ms: 9000 }); p.world.slow.delete('firebase');
      await p.sees('약속 장소로 정하기', { ms: 3000, what: '못 정한 뒤 약속 장소로 정하기가 사라짐' }); await wait(3500); await p.tap('약속 장소로 정하기'); await p.until('document.getElementById("q").placeholder !== "약속 장소 검색"', 9000, '약속 장소 고르기가 끝나지 않음'); same(곳() && 곳().n, '예시빌딩', '서버에 적힌 약속 장소'); same(await p.run('document.getElementById("q").placeholder'), '카페, 장소, 버스 검색', '정한 뒤 검색창의 글'); await p.home();
    }, { 길이: 40000 }],
    ['B1089', '폰에서 역이나 정류장 카드를 연 채 검색창을 누르면 카드가 닫혀 검색 결과를 덮지 않음', async (p) => {
      for (const re of [/호선/, /정류장 번호/]) { await search(p, '강남역', re); await p.sees({ css: '#nsheet.on' }); await p.calm(4000, 1); await p.tap('#q'); await p.gone({ css: '#nsheet' }, { ms: 3000, what: '검색창을 눌러도 카드가 검색 판을 덮고 있음' }); await p.type('예시빌딩', '#q'); await p.sees(/예시빌딩.*강남대로/, { in: '#panel' }); await p.look(); await p.home(); }
    }, { 길이: 40000 }],
  ]);
  add('버그 찾기: 폭이 좁은 폰의 전국, 가까운 곳 단추', { phone: { ...phone(ME, [128.2, 37.9]), w: 360, h: 760 }, seed: 가족, 전체: true }, [
    ['B1099', '이 화면에 카페가 없을 때 나오는 전국, 가까운 곳 단추가 좁은 폰에서도 내 위치 단추와 겹치지 않음', async (p) => {
      await p.run(() => { cafeMap.jumpTo({ center: [128.2, 37.9], zoom: 15 }); }); await p.calm(2500, 1); await p.sees('가까운 곳', { in: '#nohere' }); const l = [];
      for (const w of [320, 344, 360, 375, 412]) { await p.size(760, w); for (const 멀리 of ['4.7km', '12.3km']) l.push([w, 멀리, ...await p.run((t) => { document.querySelectorAll('#nohere small')[1].textContent = t; const b = (q) => document.querySelector(q).getBoundingClientRect(), n = b('#nohere'); return [Math.round(n.left * 10) / 10, Math.round((b('#locate').left - n.right) * 10) / 10]; }, 멀리)]); await p.look(); }
      const 겹침 = l.filter((a) => a[2] < 8 || a[3] < 7.5); ok(!겹침.length, '화면 끝이나 내 위치 단추에 붙거나 겹침 [폭, 거리 글자, 왼쪽 끝, 내 위치 단추까지] ' + JSON.stringify(겹침));
    }, { 길이: 40000 }],
  ]);
  add('버그 찾기: 빠르게 두 번 누르기', { phone: phone(ME), seed: 공유, 전체: true }, [
    ['B1087', '닫기나 지역을 빠르게 두 번 눌러도 그 자리에 새로 나온 것이 눌리지 않고, 같은 단추를 잇따라 누르는 것은 그대로', async (p) => {   // 느린 컴퓨터에서도 두 누름의 사이가 0.15초가 되게 누른 시각을 정해 보낸다
      const 자리 = async (q, inn) => { await p.calm(); const a = await p.run('window.__J.aim(' + JSON.stringify(typeof q === 'object' ? q : { text: q }) + ',' + JSON.stringify({ in: inn }) + ')'); ok(!a.why, JSON.stringify(q) + ' 누를 자리가 없음'); return a; }, 손 = (type, t, a) => p.cdp('Input.dispatchTouchEvent', { type, timestamp: t, touchPoints: a ? [{ x: a.x, y: a.y, id: 0 }] : [] }), 두번 = async (q, inn) => { const a = await 자리(q, inn); await wait(150); const T = Date.now() / 1000, t = Promise.all([손('touchStart', T, a), 손('touchEnd', T + .02)]); await wait(130); await Promise.all([t, 손('touchStart', T + .15, a), 손('touchEnd', T + .17)]); await wait(500); await p.calm(2500); }, 칩 = () => p.run('document.querySelector("#chips [data-act=region]").innerText.trim()');
      const 배율 = () => p.run('cafeMap.getZoom().toFixed(2)'), 처음 = await 칩(), 처음배율 = await 배율(); await p.tap('#chips [data-act=region]'); await 두번('닫기', '#panel'); ok(!await p.has({ css: '#panel .grid' }), '지역 판이 안 닫힘'); same(await 칩(), 처음, '지역 판의 닫기를 두 번 누른 뒤 고른 지역'); same(await 배율(), 처음배율, '지역 판의 닫기를 두 번 누른 뒤 지도 배율');
      await p.tap('.frmapbtn'); await p.sees({ css: '#xinfo .frerow' }); await 두번('닫기', '#xinfo'); ok(!await p.has({ css: '#xinfo' }), '위치 공유 창이 안 닫힘'); same(await 칩(), 처음, '위치 공유 창의 닫기를 두 번 누른 뒤 고른 지역');
      await p.tap('#chips [data-act=region]'); await p.tap('전국', { in: '#panel .crumbs' }); await p.sees('경기', { in: '#panel' }); await 두번('서울', '#panel .grid'); same(await 칩(), '서울', '지역 판의 서울을 두 번 누른 뒤 고른 지역'); await p.tap('강남구', { in: '#panel' }); await p.tap('역삼동', { in: '#panel' }); await p.home(); same(await 칩(), '역삼동', '역삼동까지 고른 뒤'); await wait(1500);
      await 두번({ css: '#navBack' }); same(await 칩(), '서울', '뒤로 단추를 잇따라 두 번 누른 뒤 고른 지역');
      await p.go(''); await p.sees({ css: '#chips [data-act=region]' }); await p.run(() => { addEventListener('click', () => { const t = performance.now(); while (performance.now() - t < 320); }); });   // 느린 폰: 누름 하나를 처리하는 데 0.3초가 걸려 두 번째가 늦게 들어온다
      await p.tap('#chips [data-act=region]'); const 느린 = await 칩(), 느린배율 = await 배율(); await 두번('닫기', '#panel'); ok(!await p.has({ css: '#panel .grid' }), '느린 폰에서 지역 판이 안 닫힘'); same(await 칩(), 느린, '느린 폰에서 지역 판의 닫기를 두 번 누른 뒤 고른 지역'); same(await 배율(), 느린배율, '느린 폰에서 지역 판의 닫기를 두 번 누른 뒤 지도 배율');
    }, { 길이: 60000 }],
  ]);
  add('버그 찾기: 카카오에 카페를 묻는 횟수', { phone: phone(ME, SPOT.강남), seed: 가족 }, [
    ['B1051', '카페가 드문 곳에서는 카카오에 옆 칸을 이어 물어 횟수가 줄고, 빠뜨리거나 두 번 묻는 카페가 없음. 못 받은 자리는 다시 물음', async (p) => {
      await p.before(() => {   // 카카오 대신 우리 카페 자료로 답한다: 15곳씩, 네모 하나에 45곳까지
        const st = window.setTimeout; window.__again = []; window.setTimeout = (f, t, ...a) => t === 15000 && /liveTiles/.test(String(f)) ? window.__again.push(f) : st(f, t, ...a);   // 못 받은 칸을 15초 뒤에 다시 묻는 것은 점검이 때를 정해 돌린다(시각에 맡기면 느린 기계에서 카카오가 막힌 동안 먼저 돌아 다음 차례가 1분 뒤가 된다)
        let k; window.__cat = 0; window.__ids = {}; window.__err = 0;
        Object.defineProperty(window, 'kakao', { configurable: true, get: () => k, set: (v) => { k = v; const S = v.maps.services; S.Places.prototype.categorySearch = (c, cb, o) => {
          const C = window.CAFES, r = o.rect.split(',').map(Number), l = [];
          for (let i = 0; i < C.kid.length; i++) { const x = C.lng[i] / 1e5 + 1e-4, y = C.lat[i] / 1e5; if (C.kid[i] && x >= r[0] && x < r[2] && y >= r[1] && y < r[3]) l.push({ id: String(C.kid[i]), place_name: C.name[i], x: String(x), y: String(y) }); }
          const go = (n) => { const a = l.slice(n * 15 - 15, n * 15), bad = window.__err; window.__cat++; if (!bad && l.length <= 45) a.forEach((q) => { window.__ids[q.id] = (window.__ids[q.id] || 0) + 1; }); setTimeout(() => cb(bad ? [] : a, bad ? S.Status.ERROR : a.length ? S.Status.OK : S.Status.ZERO_RESULT, { totalCount: l.length, current: n, hasNextPage: n * 15 < Math.min(45, l.length), nextPage: () => go(n + 1) }), 5); }; go(1);
        }; } });
      });
      const 곳 = (at) => p.run((a) => { window.__cat = 0; window.__ids = {}; cafeMap.jumpTo({ center: a, zoom: 15 }); }, at), 다 = async () => { await wait(300); await p.until('cafeTest.liveStat().queue===0', 9000); await wait(200); };
      const 셈 = () => p.run(() => { const b = cafeMap.getBounds(), C = window.CAFES, r = { 물음: window.__cat, 화면: 0, 못: 0, 겹: Object.values(window.__ids).filter((n) => n > 1).length }; for (let i = 0; i < C.kid.length; i++) { const x = C.lng[i] / 1e5 + 1e-4, y = C.lat[i] / 1e5; if (C.kid[i] && x > b.getWest() && x < b.getEast() && y > b.getSouth() && y < b.getNorth()) { r.화면++; if (!window.__ids[C.kid[i]]) r.못++; } } return r; });
      await p.go(''); await p.until('cafeTest.liveStat().on'); await 다();
      await 곳([127.2446, 37.6531]); await 다(); let r = await 셈(); ok(r.화면 > 40 && !r.못 && !r.겹, '평내호평에서 받은 카페가 틀림 ' + JSON.stringify(r)); ok(r.물음 <= 16, '평내호평에서 카카오에 ' + r.물음 + '번 물음(옆 칸을 이으면 12번)');
      await p.run('window.__err=1'); await 곳([128.1707, 38.0696]); await 다(); r = await 셈(); ok(r.화면 > 5 && r.못 === r.화면, '카카오가 답을 못 주는데 받은 카페가 있음 ' + JSON.stringify(r));
      ok(await p.run(() => { window.__err = 0; const l = window.__again.splice(0); l.forEach((f) => f()); return l.length; }) > 0, '못 받은 칸을 다시 묻기로 해 두지 않음'); await 다(); r = await 셈(); ok(!r.못 && !r.겹, '못 받은 자리를 다시 묻지 않음 ' + JSON.stringify(r));
    }, { 길이: 40000 }],
  ]);
  add('버그 찾기: 채팅 중에 나간 사람', { phone: phone(ME), seed: (db, t) => { 공유(db, t); const g = 'v2/lg/' + G + '/m/', k = (t - 4e5 + 23000).toString(36) + 'aaaaaa'; for (const w of [PAL2.u, 'u-new']) { db.set(g + w, 'examplekey000001'); db.set('v2/lgc/' + w, G); db.set('v2/lgm/' + w + '/' + G, t + 9 * 36e5); } for (const w of [PAL.u, PAL2.u]) db.set('v2/lgs/' + G + '/' + w, k); } }, [
    ['B1122', '채팅을 보는 동안 한 사람이 나가도 그 사람이 읽은 메시지에 안 읽은 수가 다시 붙지 않고, 안 읽고 나간 사람은 바로 빠짐', async (p) => {
      const 수 = () => p.run(() => [...document.querySelectorAll('#xinfo .chrd')].map((e) => e.textContent).join()), 읽음지움 = (u) => p.world.db.set('v2/lgs/' + G + '/' + u, null), 나감 = (u) => { for (const k of ['lg/' + G + '/m/' + u, 'lgl/' + G + '/' + u, 'lgm/' + u + '/' + G, 'lgc/' + u]) p.world.db.set('v2/' + k, null); };
      await p.tap('.frmapbtn'); await p.tap(/^채팅/, { in: '#xinfo' }); await p.sees('앞 이야기 23', { in: '#xinfo .chls' }); await wait(1500);
      const 처음 = await 수(); ok(처음 && !/[^1,]/.test(처음), '한 사람만 안 읽었는데 안 읽은 수가 ' + 처음);
      읽음지움(PAL2.u); for (let k = 0; k < 44; k++) { if (k === 18) 나감(PAL2.u); same(await 수(), 처음, '다 읽은 사람이 나간 뒤 ' + k / 4 + '초에 안 읽은 수'); await wait(250); }   // 읽음은 바로, 그룹은 몇 초 뒤에 받는다
      읽음지움('u-new'); 나감('u-new'); await p.until("!document.querySelector('#xinfo .chrd')", 9000); same(await 수(), '', '안 읽은 사람이 나간 뒤 안 읽은 수');
    }, { 길이: 50000 }],
  ]);
  add('버그 찾기: 위치 공유 중에 연 친구 관리', { phone: phone(ME), seed: (db, t) => { 공유(db, t); const M = [...Array(16)].map((_, n) => ({ u: 'u-m' + n, a: ('am' + n + 'aaaaaaaaaaaa').slice(0, 12), n: '친구' + String.fromCharCode(0xac00 + n * 588) })); people(db, t, ...M); for (const m of M) for (const [a, b] of [[ME.u, m.u], [m.u, ME.u]]) { db.set('v2/fol/' + a + '/' + b, t - 9e5); db.set('v2/fan/' + b + '/' + a, t - 9e5); } } }, [
    ['B1124', '위치 공유 중에 친구 관리를 열고 바로 닉네임 칸을 눌러도, 위치를 받을 때 칸이 풀려 자판이 닫히지 않음', async (p) => {
      p.world.slow.set('/v2/lgl/' + G, 2500); await p.tap('[data-tab=me]'); await p.tap('친구 관리', { in: '#panel' }); await p.sees('친구 17', { in: '#xinfo' });
      const 칸 = () => p.run(() => !!document.activeElement && document.activeElement.matches('#xinfo .frsrch input')); await p.tap({ css: '#xinfo .frsrch input' }); ok(await 칸(), '닉네임 칸이 눌리지 않음');
      for (let k = 0; k < 18; k++) { ok(await 칸(), '위치를 받는 동안 ' + k / 4 + '초에 닉네임 칸이 풀림'); await wait(250); } p.world.slow.delete('/v2/lgl/' + G);
    }, { 길이: 40000 }],
  ]);
  const 긴장소 = '스타필드 코엑스몰 별마당도서관 앞 에스컬레이터';
  add('위치 공유 시안 다섯', { phone: phone(ME), seed: (db, t) => { 가족(db, t); sharing(db, t, ME, PAL, { at: 친구, d: { n: 긴장소, a: 37.5118, o: 127.0592 } }); for (const [w, x, n] of [[PAL, '내일 두 시에 보자', -26 * 36e5], [ME, '좋아', -25.9 * 36e5], [PAL, '나도 가는 중이야', -5e5], [PAL, '거의 다 왔어', -4.5e5]]) chat(db, t + n, w, x); } }, [
    ['B1125', '채팅에서 날이 바뀌는 자리마다 날짜가 한 번씩 나오고, 긴 약속 장소 이름은 두 줄까지 보임', async (p) => {
      const 날 = (n) => { const d = new Date(n + 324e5); return (d.getUTCMonth() + 1) + '월 ' + d.getUTCDate() + '일 ' + '일월화수목금토'[d.getUTCDay()] + '요일'; }, t = p.net.clock.now();
      await p.tap('.frmapbtn'); await p.tap(/^약속 장소/, { in: '#xinfo' }); await p.sees({ css: '#xinfo .frdtop' }); await wait(600);
      const e = await p.run(() => { const b = document.querySelector('#xinfo .frdtop .frdtx b'), h = parseFloat(getComputedStyle(b).lineHeight); return [Math.round(b.clientHeight / h), b.scrollWidth <= b.clientWidth + 1]; }); ok(e[0] === 2 && e[1], '긴 약속 장소 이름의 줄 수와 폭 ' + e); await p.look();
      await p.back(); await p.tap(/^채팅/, { in: '#xinfo' }); await p.sees('거의 다 왔어', { in: '#xinfo .chls' }); await wait(600);
      same(await p.run(() => [...document.querySelectorAll('#xinfo .chls > *')].map((x) => x.classList.contains('chday') ? '[' + x.textContent + ']' : x.querySelector('.chx') ? x.querySelector('.chx').textContent : '').join(' ')), '[' + 날(t - 26 * 36e5) + '] 내일 두 시에 보자 좋아 [' + 날(t - 5e5) + '] 나도 가는 중이야 거의 다 왔어', '채팅의 날짜와 메시지'); await p.look();
    }, { 길이: 40000 }],
  ]);
  add('위치 공유 중에 차단', { phone: phone(ME), seed: 공유 }, [
    ['B1125', '오늘 것만 있는 채팅에는 날짜가 없고, 같은 위치 공유에 있는 사람을 차단하면 나갈지 묻고 나가기를 누르면 나감', async (p) => {
      const 자리 = () => p.run(() => { const e = [...document.querySelectorAll('#xinfo .chls .chx')].filter((x) => x.textContent === '앞 이야기 23')[0].getBoundingClientRect(); return [e.x + e.width / 2, e.y + e.height / 2]; }), 칸 = 'v2/lg/' + G + '/m/' + ME.u;
      await p.tap('.frmapbtn'); await p.tap(/^채팅/, { in: '#xinfo' }); await p.sees('앞 이야기 23', { in: '#xinfo .chls' }); await wait(900); ok(!await p.has({ css: '#xinfo .chday' }), '오늘 메시지뿐인데 날짜가 나옴');
      const r = await 자리(); await p.hold(r[0], r[1], 900); await p.tap('차단하기'); await p.sees('보리 님을 차단할까요?', { in: '#fral' }); await p.tap('차단하기', { in: '#fral' }); await p.sees('보리 님에게 내 위치가 계속 보여요. 위치 공유에서 나갈까요?', { in: '#fral' }); await p.look();
      ok(p.world.db.get(칸), '묻기도 전에 나감'); await p.tap('나가기', { in: '#fral' }); await p.gone({ css: '#fral' }, { ms: 8000 }); ok(!p.world.db.get(칸), '나가기를 눌렀는데 서버에 남음'); ok(!await p.has({ css: '#xinfo' }), '나간 뒤에도 채팅 창이 남음');
    }, { 길이: 40000 }],
  ]);
  add('한 번 묻기', { phone: phone(ME), seed: (db, now) => { 가족(db, now); sharing(db, now, ME, PAL, { at: 친구, d: { n: '스타벅스 강남역점', a: 37.4985, o: 127.0262 } }); } }, [
    ['B1298', '나가기와 약속 장소 지우기는 한 번 묻고, 묻는 동안 뒤의 창은 안 보이며, 취소하면 그대로 있음', async (p) => {
      const 칸 = 'v2/lg/' + G + '/m/' + ME.u, 뒤창 = () => p.run('getComputedStyle(document.getElementById("xinfo")).visibility');
      await p.tap('.frmapbtn'); await p.tap('나가기', { in: '#xinfo' }); await p.sees('위치 공유에서 나갈까요?', { in: '#fral' }); same(await 뒤창(), 'hidden', '묻는 동안 뒤의 창'); await p.look(); ok(p.world.db.get(칸), '묻기도 전에 나감');
      await p.tap('취소', { in: '#fral' }); await p.gone({ css: '#fral' }); same(await 뒤창(), 'visible', '취소한 뒤의 창'); await wait(500); ok(p.world.db.get(칸), '취소했는데 나감');
      await p.tap(/^약속 장소/, { in: '#xinfo' }); await p.tap('약속 장소 삭제', { in: '#xinfo' }); await p.sees('약속 장소를 삭제할까요?', { in: '#fral' }); ok(p.world.db.get('v2/lg/' + G + '/d'), '묻기도 전에 지움'); await p.tap('삭제하기', { in: '#fral' }); await p.gone({ css: '#fral' }, { ms: 8000 }); ok(!p.world.db.get('v2/lg/' + G + '/d'), '지운 약속 장소가 서버에 남음');
      await p.tap('나가기', { in: '#xinfo' }); p.world.slow.set('firebase', 'cut'); await p.tap('나가기', { in: '#fral' }); await p.sees(/하지 못했어요/, { ms: 9000 }); await p.sees('위치 공유에서 나갈까요?', { in: '#fral' }); p.world.slow.delete('firebase');
      await p.tap('나가기', { in: '#fral' }); await p.gone({ css: '#fral' }, { ms: 9000 }); ok(!p.world.db.get(칸), '나갔는데 서버에 남음'); await p.gone({ css: '#fral' });
    }, { 길이: 60000, 전체: true }],
  ]);
  add('친구 삭제와 차단을 한 번 묻기', { phone: phone(ME), seed: 가족 }, [
    ['B1298', '친구 관리에서 삭제와 차단을 누르면 한 번 묻고, 취소하면 그대로 있음', async (p) => {
      const 눌러 = (t) => p.run((t) => { [...document.querySelectorAll('#xinfo button')].find((b) => b.textContent.trim() === t).click(); }, t);
      await p.tap('[data-tab=me]'); await p.tap(/^친구 관리/, { in: '#panel' }); await p.sees('보리', { in: '#xinfo' }); await 눌러('삭제'); await p.sees('보리 님을 친구에서 삭제할까요?', { in: '#fral' }); await p.look(); await p.tap('취소', { in: '#fral' }); await p.gone({ css: '#fral' }); await wait(400); ok(p.world.db.get('v2/fol/' + ME.u + '/' + PAL.u), '취소했는데 친구가 삭제됨');
      await 눌러('차단'); await p.sees('보리 님을 차단할까요?', { in: '#fral' }); ok(!p.world.db.get('v2/blk/' + ME.u + '/' + PAL.u), '묻기도 전에 차단함'); await p.tap('차단하기', { in: '#fral' }); await p.sees(/차단했어요/); ok(p.world.db.get('v2/blk/' + ME.u + '/' + PAL.u), '차단이 서버에 안 적힘');
    }, { 길이: 40000, 전체: true }],
  ]);
  add('채팅의 새 메시지와 복사', { phone: phone(ME, SPOT.강남, { store: { 'cafemap.theme': '"dark"' } }), seed: 공유 }, [
    ['B1299', '채팅의 위를 보는 중에 온 메시지가 아래에 나오고, 누르면 그 메시지로 가며, 메시지를 꾹 누르면 복사됨', async (p) => {
      await p.run('(function(){window.__clip="";Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:function(t){window.__clip=t;return Promise.resolve()}}})})()');
      const 맨위 = async () => { await p.run('document.querySelector("#xinfo .chls").scrollTop=0'); await wait(400); }, 온다 = (w, x) => { chat(p.world.db, p.net.clock.now(), w, x); return 다시읽기(p); };
      await p.tap('.frmapbtn'); await p.tap(/^채팅/, { in: '#xinfo' }); await p.sees('앞 이야기 23', { in: '#xinfo .chls' }); await wait(600); await 온다(PAL, '맨 아래에서 본 말'); await p.sees('맨 아래에서 본 말', { in: '#xinfo .chls', ms: 24000 }); ok(!await p.has({ css: '#xinfo .chnw:not([hidden])' }), '맨 아래를 보는데 새 메시지 표시가 뜸');
      await 맨위(); await 온다(PAL, '나 도착했어'); await p.sees('나 도착했어', { in: '#xinfo .chnw', ms: 24000 }); await p.look(); await p.tap('#xinfo .chnw'); await p.until('(function(){var l=document.querySelector("#xinfo .chls");return l.scrollHeight-l.scrollTop-l.clientHeight<3&&document.querySelector("#xinfo .chnw").hidden})()', 5000, '새 메시지를 눌러도 그 메시지로 가지 않음');
      const 꾹 = async (x) => { const r = await p.run((x) => { const e = [...document.querySelectorAll('#xinfo .chls .chx')].find((b) => b.textContent === x).getBoundingClientRect(); return [e.x + e.width / 2, e.y + e.height / 2]; }, x); await p.hold(r[0], r[1], 900); };
      await 꾹('나 도착했어'); const c = await p.run('[getComputedStyle(document.querySelector(".frmenu")).backgroundColor,getComputedStyle(document.querySelector("#xinfo .xbox")).backgroundColor]'); ok(c[0] !== c[1], 'B1300 어두운 모드의 메뉴가 바탕과 같은 색 ' + c); await p.look(); await p.tap('복사하기', { in: '.frmenu' }); await p.sees('메시지를 복사했어요'); same(await p.run('window.__clip'), '나 도착했어', '복사한 글');
      await 꾹('앞 이야기 21'); same(await p.run('[].map.call(document.querySelectorAll(".frmenu button"),function(b){return b.textContent}).join()'), '복사하기', '내 메시지의 메뉴'); await p.tap('복사하기', { in: '.frmenu' }); await p.until('window.__clip==="앞 이야기 21"', 3000, '내 메시지가 복사되지 않음');
    }, { 길이: 90000, 전체: true }],
  ]);
  add('위치 공유 제목 줄', { phone: phone(ME), seed: 공유 }, [
    ['B1300', '위치 공유 중, 연장, 친구 초대하기, 채팅의 제목이 닫기와 같은 줄에 있고 뒤로와 겹치지 않으며, 친구 신청의 제목은 가리지 않음', async (p) => {
      const 줄 = async (n) => { await p.sees(n, { in: '#xinfo .frpg > h3' }); await p.calm(); const r = await p.run(() => { const q = (e) => { const r = e.getBoundingClientRect(); return [r.left, r.right, r.top + r.height / 2]; }, h = document.querySelector('#xinfo .frpg > h3'), g = document.createRange(); g.selectNodeContents(h); return [q(g), ...[...document.querySelectorAll('#xinfo .xmbar button')].filter((b) => b.getClientRects().length).map(q)]; });
        ok(r.length > 1, n + '에 닫기가 없음'); r.slice(1).forEach((b) => { near(r[0][2], b[2], 3, n + ' 제목과 버튼의 높이'); ok(r[0][0] >= b[1] - 8 || r[0][1] <= b[0], n + ' 제목이 버튼과 겹침 ' + JSON.stringify(r)); }); await p.look(); };
      await p.tap('.frmapbtn'); await 줄('위치 공유 중'); await p.tap('연장', { in: '#xinfo' }); await 줄('위치 공유 연장'); await p.back(); await p.tap('친구 초대', { in: '#xinfo' }); await 줄('친구 초대하기'); await p.back(); await p.tap(/^채팅/, { in: '#xinfo' }); await 줄('채팅');
      await p.home(); await p.tap('[data-tab=me]'); await p.tap(/^친구 관리/, { in: '#panel' }); await p.tap(/^친구 신청/, { in: '#xinfo' }); await p.sees('받은 신청 0', { in: '#xinfo' }); await p.calm(); ok(await p.run('(function(){var h=[].find.call(document.querySelectorAll("#xinfo .frpg > h3"),function(e){return e.textContent==="친구 신청"}).getBoundingClientRect();return h.height>10&&h.top>=document.querySelector("#xinfo .xpghd").getBoundingClientRect().bottom-1})()'), '친구 신청 제목이 위 막대에 가림'); await p.look();
    }, { 길이: 40000, 전체: true }],
  ]);
  add('위치 공유 로그인', { phone: phone(null, SPOT.강남) }, [
    ['B1125', '길찾기에서 위치 공유를 누르면 로그인 창에 로그인하고 위치 공유하기라고 나옴', async (p) => { await p.tap('[data-tab=route]'); await p.tap('위치 공유', { in: '#panel' }); await p.sees('로그인하고 위치 공유하기', { in: '#login' }); }],
  ]);
  add('넓은 화면 지역 단추', { phone: 넓은({ phone: 'pc', w: 1280, h: 760 }), seed: 가족 }, [
    ['B1125', '넓은 화면 지역 단추의 앞 단계 글자가 흐리지 않음', async (p) => { await p.sees({ css: '#chips .chip.crumb button' }); same(await p.run(() => [...document.querySelectorAll('#chips .chip.crumb button')].filter((b) => +getComputedStyle(b).opacity < 1).map((b) => b.textContent).join()), '', '흐린 글자'); }],
  ]);
  add('버그 찾기: 채팅에 쓰던 글', { phone: phone(ME), seed: 공유, 전체: true }, [
    ['B1129', '폰에서 채팅에 쓰던 글은 뒤로 가거나 창을 닫거나 신고 화면에 다녀와도 남고, 보내면 비워짐', async (p) => {
      const 열기 = async () => { if (!await p.has({ css: '#xinfo' })) await p.tap('.frmapbtn'); await p.tap(/^채팅/, { in: '#xinfo' }); await p.sees('앞 이야기 23', { in: '#xinfo .chls' }); await p.calm(); };
      await 열기(); await p.type('강남역에서', '#xinfo .chin input'); await p.back(); await wait(400); await 열기(); same(await 친글(p), '강남역에서', '뒤로 갔다 다시 연 입력칸'); ok(await p.run('!document.querySelector("#xinfo .chin button").disabled'), '보내기가 꺼져 있음');
      await p.tap('닫기', { in: '#xinfo' }); await wait(400); await 열기(); same(await 친글(p), '강남역에서', '창을 닫았다 다시 연 입력칸'); await p.type(' 만나', '#xinfo .chin input'); const 글 = await 친글(p);
      await p.run(() => { const e = [...document.querySelectorAll('#xinfo .chls .chx')].filter((x) => x.textContent === '앞 이야기 23')[0]; e.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true })); }); await p.tap('신고하기', { in: '#xinfo' }); await wait(700); ok(!await p.has({ css: '#xinfo .chin' }), '신고 화면이 뜨지 않음'); await p.back(); await wait(600);
      await p.sees({ css: '#xinfo .chin' }); same(await 친글(p), 글, '신고 화면에 다녀온 입력칸'); await p.tap('#xinfo .chin button', { calm: 0 }); await p.sees(글, { in: '#xinfo .chls' }); await wait(400); same(await 친글(p), '', '보낸 뒤 입력칸'); await p.back(); await wait(400); await 열기(); same(await 친글(p), '', '보낸 뒤 다시 연 입력칸');
    }, { 길이: 60000 }],
    ['B1129', '보내자마자 채팅에서 나갔는데 인터넷이 끊겨 못 보내면, 다시 열었을 때 그 글이 입력칸에 있음', async (p) => {
      await p.before(늦게끊기); await p.go(''); await p.tap('.frmapbtn'); await p.tap(/^채팅/, { in: '#xinfo' }); await p.sees('앞 이야기 23', { in: '#xinfo .chls' }); await p.run('window.__cut=1500'); for (const x of ['첫째 글', '둘째 글']) await 채팅보냄(p, x); await p.back();
      await p.sees('보내지 못했어요. 인터넷을 확인해 주세요', { ms: 8000 }); await wait(700); await p.run('window.__cut=0'); await p.tap(/^채팅/, { in: '#xinfo' }); await p.sees('앞 이야기 23', { in: '#xinfo .chls' }); same(await 친글(p), '첫째 글 둘째 글', '다시 연 입력칸의 못 보낸 글');
      await p.tap('#xinfo .chin button'); await p.sees('첫째 글 둘째 글', { in: '#xinfo .chls' }); await wait(400); same(내글(p).pop(), '첫째 글 둘째 글', '다시 보낸 글');
    }, { 길이: 60000 }],
  ]);
  const 곧끝 = (db, t) => { 공유(db, t); for (const k of ['lg/' + G + '/e', 'lgm/' + ME.u + '/' + G, 'lgm/' + PAL.u + '/' + G]) db.set('v2/' + k, t + 16000); };
  add('버그 찾기: 채팅을 보는 중에 위치 공유가 끝남', { phone: phone(ME), seed: 곧끝, 전체: true }, [
    ['B1131', '채팅을 보는 중에 위치 공유가 끝나면 12초 안에 채팅이 닫히고 끝났다고 알림', async (p) => {
      const e = p.world.db.get('v2/lg/' + G + '/e'); await p.tap('.frmapbtn'); await p.tap(/^채팅/, { in: '#xinfo' }); await p.sees('앞 이야기 23', { in: '#xinfo .chls' });
      ok(p.net.clock.now() < e, '채팅을 열기 전에 이미 끝남'); while (p.net.clock.now() < e) await wait(200);
      await p.sees(/위치 공유가 .*에 끝났어요/, { in: '#toast', ms: 12000, what: '끝난 지 12초가 지나도 끝났다는 토스트가 없음' }); await p.gone({ css: '#xinfo' }, { ms: 1500 }); same(await p.top(), 'map', '끝난 뒤 맨 위 화면');
    }, { 길이: 60000 }],
  ]);
  add('버그 찾기: 그룹 창을 보는 중에 위치 공유가 끝남', { phone: phone(ME), seed: 곧끝, 전체: true }, [
    ['B1131', '그룹 창을 보는 중에 위치 공유가 끝나면 12초 안에 창이 닫힘', async (p) => {
      const e = p.world.db.get('v2/lg/' + G + '/e'); await p.tap('.frmapbtn'); await p.sees('위치 공유 중', { in: '#xinfo' }); ok(p.net.clock.now() < e, '창을 열기 전에 이미 끝남'); while (p.net.clock.now() < e) await wait(200);
      await p.gone({ css: '#xinfo' }, { ms: 12000 }); same(await p.top(), 'map', '끝난 뒤 맨 위 화면');
    }, { 길이: 60000 }],
  ]);
}

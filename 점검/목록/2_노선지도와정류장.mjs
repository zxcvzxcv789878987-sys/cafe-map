// 지도에 그린 버스 노선, 길찾기와 지도의 정류장 자리(B848). 버스와 길은 모두 지어낸 것이고 정류장 이름과 자리만 공개 자료다.
import { ok, same, near, see, route, search, wait, 사람 } from '../틀/손.mjs';
import { RELAY } from '../예시/답.mjs';
const { ME, SPOT, phone, people } = 사람;
const 노선지도 = async (p) => { await search(p, '강남역', /정류장 번호/); await p.tap(/^146/, { in: '#nsheet' }); await p.tap('지도로 노선보기', { ms: 6000 }); await p.sees({ css: '#rbar' }, { ms: 6000 }); await p.calm(2500, 1); };
// 검색창, 탭 바, 노선 이름 띠의 위쪽 자리. 안 보이면 null
const 자리 = (p) => p.run(() => Object.fromEntries(['bar', 'tabbar', 'rbar'].map((i) => { const e = document.getElementById(i), c = e && getComputedStyle(e), r = e && e.getBoundingClientRect(); return [i, e && c.display !== 'none' && c.visibility !== 'hidden' && +c.opacity > .05 && r.bottom > 0 && r.top < innerHeight ? Math.round(r.top) : null]; })));
const 비킴 = async (p) => { let a; for (let i = 0; i < 25; i++) { a = await 자리(p); if (a.bar === null && a.tabbar === null && a.rbar !== null) break; await wait(100); } ok(a.bar === null && a.tabbar === null, '노선을 지도로 보는데 검색창이나 탭 바가 그대로 있음 ' + JSON.stringify(a)); ok(a.rbar !== null && a.rbar <= 20, '노선 이름 띠가 맨 위에 있지 않음 ' + a.rbar); };
const 돌아옴 = async (p, 말) => { await p.gone({ css: '#rbar' }); await wait(500); const a = await 자리(p); ok(a.bar !== null && a.tabbar !== null, 말 + ' 검색창이나 탭 바가 돌아오지 않음 ' + JSON.stringify(a)); };
const M = (a, b) => Math.hypot((a[0] - b[0]) * 88300, (a[1] - b[1]) * 111000);
// 화면에 그려진 정류장들: 이름, 자료의 자리, 지도에 그린 자리, 둘 사이 거리(m)
const 정류장들 = (p) => p.run(async () => {
  const o = {}, T = {}; for (const f of cafeMap.queryRenderedFeatures({ layers: ['lm-bus'] })) { const q = f.properties, k = q.k + ':' + q.j; if (o[k]) continue; T[q.k] = T[q.k] || await (await fetch('bus/' + q.k + '.json')).json(); const s = T[q.k][q.j], c = f.geometry.coordinates; o[k] = { 이름: s[2], 자료: [s[1] / 1e5, s[0] / 1e5], 그린: c, m: Math.hypot((c[0] - s[1] / 1e5) * 88300, (c[1] - s[0] / 1e5) * 111000) }; }
  return Object.values(o);
});
const 화살 = (p, id, 층, 선, zs) => p.run((id, 층, 선, zs) => { const m = cafeMap, im = m.style.getImage(id), W = im.data.width, H = im.data.height, D = im.data.data; let a = H, b = -1; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (D[(y * W + x) * 4 + 3] > 40) { a = Math.min(a, y); b = Math.max(b, y); } const at = (e, z) => { if (typeof e === 'number') return e; const s = e.slice(3); for (let i = 2; i < s.length; i += 2) if (z <= s[i]) return s[i - 1] + (s[i + 1] - s[i - 1]) * (z - s[i - 2]) / (s[i] - s[i - 2]); return s[s.length - 1]; }; return zs.map((z) => [+((b - a + 1) / im.pixelRatio * at(m.getLayoutProperty(층, 'icon-size') || 1, z)).toFixed(2), at(m.getPaintProperty(선, 'line-width'), z)]); }, id, 층, 선, zs);   // [화살표 폭, 선 굵기]
export default function (add) {
  for (const [기기, w, h] of [['폰', 375, 812], ['태블릿', 820, 1180]]) add('지도로 노선보기, ' + 기기, { phone: { ...phone(ME), w, h }, seed: (db, now) => people(db, now, ME), 전체: 기기 !== '폰' }, [
    ['B970', 기기 + '에서 노선을 지도로 보는 동안 검색창과 탭 바가 비키고, X나 뒤로 한 번이면 노선이 지워지고 돌아옴', async (p) => {
      await 노선지도(p); await 비킴(p); await p.look(); await p.tap({ css: '#rbar .rbx' }); await 돌아옴(p, 'X를 누른 뒤');
      await 노선지도(p); await 비킴(p); await p.back1(); await 돌아옴(p, '뒤로 간 뒤');
    }, { 길이: 40000 }],
  ]);
  add('길찾기에서 연 노선 지도', { phone: { ...phone(ME, SPOT.판교, { store: { 'cafemap.rtLast': 'transit' } }), w: 375, h: 812 }, seed: (db, now) => people(db, now, ME), 전체: true }, [
    ['B970', '길찾기에서 버스 번호를 눌러 본 노선도 이름 띠가 맨 위에 있고, 뒤로 한 번이면 보던 길찾기로', async (p) => {
      await route(p, '강남역'); await p.tap(/9404/, { in: '.trlist' }); await p.calm(2000); await p.tap('9404번 노선 지도로 보기', { in: '#panel' }); await p.sees({ css: '#rbar' }, { ms: 9000 }); await p.calm(2500, 1); await 비킴(p); await p.look();
      await p.back(); await p.gone({ css: '#rbar' }); await p.sees('9404', { in: '#panel' });
    }, { 길이: 40000 }],
  ]);
  add('지도로 노선보기의 버스', { phone: phone(ME), seed: (db, now) => people(db, now, ME) }, [
    ['B981', '버스 노선의 화살표가 선 가장자리에 닿지 않음', async (p) => { await 노선지도(p); for (const [a, w] of await 화살(p, 'br-arrow', 'br-arrow', 'br-line', [14.5, 15.5, 17])) ok(a > 1.8 && a < w * .7, '화살표 폭 ' + a + ', 선 굵기 ' + w); await p.home(); }],
    ['B971', '버스 위치가 한 번 비어서 와도 버스가 사라지지 않고, 서버가 답을 기억하는 15초보다 길게 두고 물음', async (p) => {
      const at = (i, f) => { const a = (k) => [37.4700 + (k - 1) * .0045, 127.0276 + Math.sin(k - 1) * .001], x = a(i), y = a(i + 1); return [i, Math.round((x[0] + (y[0] - x[0]) * f) * 1e5), Math.round((x[1] + (y[1] - x[1]) * f) * 1e5)]; };
      let 빔 = 0, 물음 = 0; const v = [2, 5, 8].map((i, k) => [...at(i, .3), '서울74사120' + k]); p.answer('/route', (q, now) => { if (q.p === '1') 물음++; return { ...RELAY['/route'](q, now), b: [], v: q.p === '1' && 빔 ? [] : v }; });
      await 노선지도(p); await p.until('document.querySelectorAll(".rbus").length===3', 6000, '노선 지도에 버스 세 대가 없음');
      const 밀기 = (ms) => p.run((ms) => { const f = Date.now; Date.now = () => f() + ms; }, ms), 새로 = async () => { const k = 물음; for (let i = 0; i < 200 && 물음 === k; i++) await wait(40); ok(물음 > k, '버스 위치를 다시 묻지 않음'); };
      await 밀기(2e4); await 새로(); 빔 = 1; const k = 물음; await 밀기(14400); await wait(1500); same(물음, k, '앞 물음에서 16초가 되기 전까지 물은 수');   // 앱의 시계만 당겨서 기다리는 시간을 줄인다
      await 새로(); await wait(700); same(await p.run('document.querySelectorAll(".rbus").length'), 3, '빈 답이 온 뒤 지도의 버스 수'); p.world.answers.delete('/route');
    }, { 길이: 40000 }],
    ['B1154', '정류장 자리만 오는 경기와 대구 버스는 새 자료가 올 때만 옮겨지고, 지도에 정류장마다 위치가 바뀐다고 알려 줌', async (p) => {
      const 자 = (i) => [Math.round((37.4700 + (i - 1) * .0045) * 1e5), Math.round((127.0276 + Math.sin(i - 1) * .001) * 1e5)]; let v = [[2, 0, 0, '경기70바0001', 1], [5, 0, 0, '경기70바0002', 2], [8, ...자(8), '대구70자0003'], [11, 0, 0, '경기70바0004']], 물음 = 0;
      p.answer('/route', (q, now) => { if (q.p === '1') 물음++; return { ...RELAY['/route'](q, now), b: [], v }; });
      const 자리 = () => p.run(() => { const m = cafeMap.getContainer().getBoundingClientRect(); return [...document.querySelectorAll('.rbus.maplibregl-marker')].map((e) => { const r = (e.querySelector('.rbusmk') || e).getBoundingClientRect(); return cafeMap.unproject([r.left + r.width / 2 - m.left, r.top + r.height / 2 - m.top]).lat; }).sort((a, b) => a - b); });
      const 순번 = (la) => (la - 37.4700) / .0045 + 1, 간 = (a, b) => b.map((x, i) => Math.round((x - a[i]) * 111000));
      await 노선지도(p); await p.until('document.querySelectorAll(".rbus").length===4', 6000, '노선 지도에 버스 네 대가 없음'); ok(/경기 버스는 정류장마다 위치가 바뀌어요/.test(await p.run('document.getElementById("rbar").innerText')), '정류장마다 바뀐다는 안내가 없음');
      const a = await 자리(); await wait(5000); const d = 간(a, await 자리()); ok(d.every((x) => Math.abs(x) < 4), '새 자료가 없는데 버스가 움직임 ' + d); const g = () => p.run('[document.querySelectorAll("#brseg path").length, +getComputedStyle(document.getElementById("brseg")).opacity]'), e = []; for (let i = 0; i < 12; i++) { e.push(await g()); await wait(250); } same(e[0][0], 3, '다음 정류장까지의 구간이 있는 버스 수'); const f = e.map((x) => x[1]); ok(Math.max(...f) - Math.min(...f) > .2, '구간이 깜박이지 않음 ' + f); await p.look();
      v = [[2, 0, 0, '경기70바0001', 2], [6, 0, 0, '경기70바0002', 0], [9, ...자(9), '대구70자0003'], [11, 0, 0, '경기70바0004']]; const k = 물음; await p.run(() => { const f = Date.now; Date.now = () => f() + 2e4; }); for (let i = 0; i < 500 && 물음 === k; i++) await wait(40); ok(물음 > k, '버스 위치를 다시 묻지 않음'); await wait(2500);
      const c = (await 자리()).map(순번); ok([2, 6, 9, 11].every((x, i) => Math.abs(c[i] - x) < .05), '새 자료가 온 뒤 버스가 받은 정류장에 있지 않음 ' + c.map((x) => x.toFixed(2))); p.world.answers.delete('/route');
    }, { 길이: 60000 }],
    ['B1154', '달리는 자리가 오는 서울 버스의 지도에는 정류장마다 바뀐다는 안내가 없음', async (p) => { await 노선지도(p); await p.until('document.querySelectorAll(".rbus").length>0', 6000, '노선 지도에 버스가 없음'); same(await p.run('document.querySelectorAll("#rbar small").length'), 0, '안내의 수'); }],
    ['B1154', '타고 있는 버스는 폰 위치에 그려져 폰이 서면 같이 서고, 내려서 버스가 다음 정류장에 닿으면 폰에서 떨어짐', async (p) => {
      const 곳 = (i) => { const k = Math.floor(i), f = i - k, a = (n) => [127.0276 + Math.sin(n - 1) * .001, 37.4700 + (n - 1) * .0045], x = a(k), y = a(k + 1); return [x[0] + (y[0] - x[0]) * f, x[1] + (y[1] - x[1]) * f]; };
      let v = [[5, 0, 0, '경기70바0001', 2], [9, 0, 0, '경기70바0002', 1]], 물음 = 0; p.answer('/route', (q, now) => { if (q.p === '1') 물음++; return { ...RELAY['/route'](q, now), b: [], v }; });
      const 버스 = () => p.run(() => { const m = cafeMap.getContainer().getBoundingClientRect(), o = {}; for (const e of document.querySelectorAll('.rbus.maplibregl-marker')) { const r = e.querySelector('.rbusmk').getBoundingClientRect(), q = cafeMap.unproject([r.left + r.width / 2 - m.left, r.top + r.height / 2 - m.top]); o[e.querySelector('.rbuslb').textContent.slice(-1)] = [q.lng, q.lat]; } const r = document.querySelector('.me .dot').getBoundingClientRect(), q = cafeMap.unproject([r.left + r.width / 2 - m.left, r.top + r.height / 2 - m.top]); o.나 = [q.lng, q.lat]; return o; });
      const 새로 = async () => { const k = 물음; await p.run(() => { const f = Date.now; Date.now = () => f() + 2e4; }); await p.move(지금, { speed: 0, acc: 10 }); for (let i = 0; i < 500 && 물음 === k; i++) await wait(40); ok(물음 > k, '버스 위치를 다시 묻지 않음'); await wait(3300); };
      let 지금; const 감 = async (a, b) => { for (let i = 0; i <= 8; i++) { 지금 = 곳(a + (b - a) * i / 8); await p.move(지금, { speed: 9, acc: 10 }); await wait(130); } };
      await 노선지도(p); await p.until('document.querySelectorAll(".rbus").length===2', 6000, '노선 지도에 버스 두 대가 없음'); await 감(5.05, 5.5); await p.run((c) => { cafeMap.jumpTo({ center: c, zoom: 16.5 }); }, 지금); await 새로();   // 멀리서 보면 1px이 수십 m라 가까이에서 잰다
      const a = await 버스(); ok(M(a[1], a.나) < 20, '타고 있는 버스가 내 위치에서 ' + Math.round(M(a[1], a.나)) + 'm 떨어짐'); await wait(4000); const b = await 버스(); ok(M(a[1], b[1]) < 6, '폰이 서 있는데 타고 있는 버스가 ' + Math.round(M(a[1], b[1])) + 'm 감'); await p.look();
      await 감(5.5, 5.8); await wait(1500); const c = await 버스(); ok(M(c.나, a.나) > 60, '내 위치가 움직이지 않음'); ok(M(c[1], c.나) < 20, '폰이 움직였는데 버스가 ' + Math.round(M(c[1], c.나)) + 'm 떨어짐');
      v = [[7, 0, 0, '경기70바0001', 1], [9, 0, 0, '경기70바0002', 1]]; await 새로(); const e = await 버스(); ok(M(e[1], e.나) > 100, '버스가 앞 정류장에 닿았는데 내린 사람에게 붙어 있음 ' + Math.round(M(e[1], e.나)) + 'm'); p.world.answers.delete('/route');
    }, { 길이: 60000 }],
  ]);
  add('길찾기의 정류장', { 전체: true, phone: { ...phone(ME, SPOT.강남, { store: { 'cafemap.v6': { outline: false }, 'cafemap.rtLast': 'transit' } }), w: 375, h: 812 }, seed: (db, now, w) => { people(db, now, ME); w.roads = 1; } }, [
    ['B974', '많이 확대해도 누른 정류장의 커진 아이콘이 지도의 아이콘 위에 있음', async (p) => {
      await see(p, SPOT.강남[0], SPOT.강남[1], 16.5); const x = (await 정류장들(p)).sort((a, b) => b.m - a.m)[0]; ok(x && x.m > 9, '자료와 9m 넘게 떨어뜨려 그린 정류장이 없어 볼 수 없음 ' + JSON.stringify(x));
      await see(p, x.그린[0], x.그린[1], 19); const q = await p.run((c) => { const a = cafeMap.project(c), m = cafeMap.getContainer().getBoundingClientRect(); return [a.x + m.left, a.y + m.top]; }, x.그린); await p.tapAt(q[0], q[1]); await p.sees({ css: '#nsheet .oshbox' }, { ms: 4000 }); await wait(1300); await p.calm(2000, 1);
      const d = await p.run((c) => { const a = cafeMap.project(c), m = cafeMap.getContainer().getBoundingClientRect(), r = document.querySelector('.nearpin.morph .ic canvas').getBoundingClientRect(); return Math.hypot(r.left + r.width / 2 - a.x - m.left, r.top + r.height / 2 - a.y - m.top); }, x.그린); ok(d < 4, x.이름 + '의 커진 아이콘이 지도 아이콘에서 ' + Math.round(d) + 'px 떨어짐'); await p.look(); await p.home();
    }, { 길이: 40000 }],
    ['B974', '길찾기에서 타고 내리는 정류장이 지도의 정류장 아이콘과 같은 자리에 있음', async (p) => {
      await see(p, SPOT.강남[0], SPOT.강남[1], 16.5); const l = (await 정류장들(p)).filter((x) => x.m > 6); ok(l.length > 1, '자료와 6m 넘게 떨어뜨려 그린 정류장이 둘이 안 됨'); const A = l[0], B = l.slice(1).sort((a, b) => M(b.자료, A.자료) - M(a.자료, A.자료))[0];
      p.answer('/transit', (q) => { const f = q.f.split(',').map(Number), t = q.t.split(',').map(Number); return { r: [{ t: 900, d: 1500, x: 0, f: 1500, k: 'BUS', o: 0, s: [{ m: 'W', sec: 120, d: 100, p: [f, A.자료] }, { m: 'B', sec: 400, d: 900, p: [A.자료, [(A.자료[0] + B.자료[0]) / 2, (A.자료[1] + B.자료[1]) / 2], B.자료], n: ['146'], v: ['간선'], a: A.이름, b: B.이름, c: 3, ns: [A.이름, '예시 정류장 1', '예시 정류장 2', B.이름] }, { m: 'W', sec: 120, d: 100, p: [B.자료, t] }] }], st: 'OK', src: 'kakao' }; });
      await route(p, '예시빌딩'); await p.tap('.trrow'); await p.calm(2000);
      for (const [x, 말] of [[A, '타는'], [B, '내리는']]) {
        await see(p, x.그린[0], x.그린[1], 17.5); await wait(600); const d = await p.run((g) => { const M = (a, b) => Math.hypot((a[0] - b[0]) * 88300, (a[1] - b[1]) * 111000), s = cafeMap.getSource('rts')._data; return Math.min(...(s.geojson || s).features.filter((f) => f.properties.k === 1).map((f) => M(f.geometry.coordinates, g))); }, x.그린);
        ok(d < 1.5, 말 + ' 정류장 ' + x.이름 + '이 지도의 아이콘에서 ' + d.toFixed(1) + 'm 떨어져 둘로 보임'); }
      await p.look(); p.world.answers.delete('/transit');
    }, { 길이: 40000 }],
  ]);
}

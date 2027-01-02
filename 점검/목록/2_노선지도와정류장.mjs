// 지도에 그린 버스 노선, 길찾기와 지도의 정류장 자리(B848). 버스와 길은 모두 지어낸 것이고 정류장 이름과 자리만 공개 자료다.
import { ok, same, near, see, route, search, openCafe, wait, 사람 } from '../틀/손.mjs';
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
// B1237 새로고침을 눌러 버스 위치를 새로 받고, 돌던 버튼이 설 때까지 기다린다
const 새로고침 = async (p, css = '#rbar .rbf') => { await p.tap({ css }); await p.until('!document.querySelector(' + JSON.stringify(css + '.spin') + ')', 6000, '새로고침 버튼이 계속 돎'); await wait(300); };
const 지남 = async (p) => { for (let i = 0; i < 2; i++) { await p.run(() => { const f = Date.now; Date.now = () => f() + 9000; }); await wait(1150); } };   // 앱의 시계만 당겨 20초쯤 지나게 한다. 한꺼번에 당기면 앱에서 나갔다 돌아온 것이 된다
const 버스자리 = (p) => p.run(() => { const m = cafeMap.getContainer().getBoundingClientRect(); return [...document.querySelectorAll('.rbus.maplibregl-marker')].map((e) => { const r = (e.querySelector('.rbusmk') || e).getBoundingClientRect(); return cafeMap.unproject([r.left + r.width / 2 - m.left, r.top + r.height / 2 - m.top]).lat; }).sort((a, b) => a - b); });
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
  add('작은 창 바깥을 두 번 누르기', { phone: phone(ME, SPOT.강남), seed: (db, now) => people(db, now, ME) }, [
    ['B1284', '작은 창 바깥을 빠르게 두 번 눌러 닫아도 오류가 나거나 아래 지도가 확대되지 않음', async (p) => {
      // 바깥을 누르면 바로 닫히는 창을 지도 위에 잠깐 띄운다
      await p.calm(2500, 1); const 배율 = () => p.run('cafeMap.getZoom().toFixed(2)'), 전 = await 배율(), a = { x: 150, y: 420 };
      await p.run(() => { const o = document.createElement('div'); o.id = 'chk1284'; o.style.cssText = 'position:fixed;inset:0;z-index:85;background:rgba(0,0,0,.3)'; o.onclick = () => o.remove(); document.body.appendChild(o); });
      const 손 = (type, t, a) => p.cdp('Input.dispatchTouchEvent', { type, timestamp: t, touchPoints: a ? [{ ...a, id: 0 }] : [] }), T = Date.now() / 1000;
      const t = Promise.all([손('touchStart', T, a), 손('touchEnd', T + .02)]); await wait(150); await Promise.all([t, 손('touchStart', T + .17, a), 손('touchEnd', T + .19)]); await p.calm(2500);
      ok(!await p.has({ css: '#chk1284' }), '창이 안 닫힘'); same(await 배율(), 전, '두 번 누른 뒤 지도 배율'); await p.look();
    }],
  ]);
  add('노선 띠의 이름', { phone: phone(ME, SPOT.강남), seed: (db, now) => people(db, now, ME) }, [
    ['B1294', '지도로 노선보기 위쪽 띠의 이름이 자리가 남으면 여러 줄로 꺾이지 않음', async (p) => { await 노선지도(p); await p.run('document.querySelector("#rbar .rbt b").textContent="상계주공7단지행 노선"'); near(await p.run('document.querySelector("#rbar .rbt b").getBoundingClientRect().height'), 20, 5, '이름의 높이'); ok(await p.run('(function(){var r=document.querySelector("#rbar").getBoundingClientRect();return r.left>=5&&r.right<=innerWidth-5})()'), '띠가 화면 밖으로 나감'); await p.look(); }],
  ]);
  add('카페의 주차장 길찾기', { phone: phone(ME, SPOT.강남), seed: (db, now) => people(db, now, ME) }, [
    ['B1288', '카페의 주차장 길찾기는 차 길을 걷는 길과 같이 물어 기다리는 시간이 더해지지 않음', async (p) => {
      await openCafe(p); await p.move([127.0560, 37.5085]); await p.drag(188, 440, 188, 60, 160); await p.calm(1500); await p.tap('매장 정보', { in: '.otseg' }); await p.tap(/주차/, { in: '#panel .onear' }); await p.sees({ css: '#nsheet .nshends' }); p.world.slow.set('/walk', 1500);
      await p.tap('도착', { in: '#nsheet', calm: 0 }); await wait(700); same(p.asked('/walk').length, 1, '걷는 길을 물은 수'); same(p.asked('/drive').length, 1, '걷는 길을 기다리는 동안 차 길을 물은 수'); await p.until('cafeMap.getLayer("drive")', 6000, '차 길이 지도에 없음'); same(p.asked('/drive').length, 1, '차 길을 물은 수'); await p.look(); p.world.slow.delete('/walk');
    }, { 길이: 40000 }],
  ]);
  add('지도로 노선보기의 버스', { phone: phone(ME), seed: (db, now) => people(db, now, ME) }, [
    ['B981', '버스 노선의 화살표가 선 가장자리에 닿지 않음', async (p) => { await 노선지도(p); for (const [a, w] of await 화살(p, 'br-arrow', 'br-arrow', 'br-line', [14.5, 15.5, 17])) ok(a > 1.8 && a < w * .7, '화살표 폭 ' + a + ', 선 굵기 ' + w); await p.home(); }],
    ['B971 B1237', '노선 지도의 버스 위치는 새로고침을 누를 때만 새로 받고, 빈 답이 와도 버스가 사라지지 않음', async (p) => {
      const at = (i, f) => { const a = (k) => [37.4700 + (k - 1) * .0045, 127.0276 + Math.sin(k - 1) * .001], x = a(i), y = a(i + 1); return [i, Math.round((x[0] + (y[0] - x[0]) * f) * 1e5), Math.round((x[1] + (y[1] - x[1]) * f) * 1e5)]; };
      let 빔 = 0, 물음 = 0; const v = [2, 5, 8].map((i, k) => [...at(i, .3), '서울74사120' + k]); p.answer('/route', (q, now) => { if (q.p === '1') 물음++; return { ...RELAY['/route'](q, now), b: [], v: q.p === '1' && 빔 ? [] : v }; });
      await 노선지도(p); await p.until('document.querySelectorAll(".rbus").length===3', 6000, '노선 지도에 버스 세 대가 없음');
      const k = 물음; for (let i = 0; i < 3; i++) { await p.run(() => { const f = Date.now; Date.now = () => f() + 14000; }); await wait(1200); } same(물음, k, '새로고침을 누르지 않고 40초가 지나는 동안 물은 수');   // 앱의 시계만 당겨서 기다리는 시간을 줄인다
      await 새로고침(p); same(물음, k + 1, '새로고침을 한 번 누른 뒤 물은 수'); 빔 = 1; await 새로고침(p); await wait(700); same(await p.run('document.querySelectorAll(".rbus").length'), 3, '빈 답이 온 뒤 지도의 버스 수'); p.world.answers.delete('/route');
    }, { 길이: 40000 }],
    ['B1154', '정류장 자리만 오는 경기와 대구 버스는 새로고침할 때만 옮겨지고, 가는 구간의 양 끝과 방향이 보이고, 정류장마다 위치가 바뀐다고 알려 줌', async (p) => {
      const 자 = (i) => [Math.round((37.4700 + (i - 1) * .0045) * 1e5), Math.round((127.0276 + Math.sin(i - 1) * .001) * 1e5)]; let v = [[2, 0, 0, '경기70바0001', 1], [5, 0, 0, '경기70바0002', 2], [8, ...자(8), '대구70자0003'], [11, 0, 0, '경기70바0004']], 물음 = 0;
      p.answer('/route', (q, now) => { if (q.p === '1') 물음++; return { ...RELAY['/route'](q, now), b: [], v }; });
      const 자리 = () => p.run(() => { const m = cafeMap.getContainer().getBoundingClientRect(); return [...document.querySelectorAll('.rbus.maplibregl-marker')].map((e) => { const r = (e.querySelector('.rbusmk') || e).getBoundingClientRect(); return cafeMap.unproject([r.left + r.width / 2 - m.left, r.top + r.height / 2 - m.top]).lat; }).sort((a, b) => a - b); });
      const 순번 = (la) => (la - 37.4700) / .0045 + 1, 간 = (a, b) => b.map((x, i) => Math.round((x - a[i]) * 111000));
      await 노선지도(p); await p.until('document.querySelectorAll(".rbus").length===4', 6000, '노선 지도에 버스 네 대가 없음'); ok(/경기 버스는 정류장마다 위치가 바뀌어요/.test(await p.run('document.getElementById("rbar").innerText')), '정류장마다 바뀐다는 안내가 없음');
      const a = await 자리(); await wait(5000); const d = 간(a, await 자리()); ok(d.every((x) => Math.abs(x) < 4), '새 자료가 없는데 버스가 움직임 ' + d); same(await p.run('document.querySelectorAll("#brseg g").length'), 3, '다음 정류장까지의 구간이 있는 버스 수'); await see(p, 127.0290, 37.4900, 15.3); await wait(900);
      const g = () => p.run('[].map.call(document.querySelectorAll("#brseg .fw"), (e) => parseFloat(getComputedStyle(e).strokeDashoffset))'), e = []; for (let i = 0; i < 8; i++) { e.push(await g()); await wait(110); } ok(Math.max(...e.map((x) => x[1])) - Math.min(...e.map((x) => x[1])) > 4, '구간의 점이 흐르지 않음 ' + e.map((x) => x[1]));
      const 끝 = await p.run(() => { const m = cafeMap.getContainer().getBoundingClientRect(); return [[...document.querySelectorAll('#brseg g')].filter((e) => e.children[3].style.display !== 'none').map((e) => [3, 4].map((k) => { const r = e.children[k].getBoundingClientRect(); return (cafeMap.unproject([r.left + r.width / 2 - m.left, r.top + r.height / 2 - m.top]).lat - 37.4700) / .0045 + 1; })), [...document.querySelectorAll('.rbse b')].filter((e) => e.offsetHeight).map((e) => e.textContent.replace(/\u200b/g, ''))]; }); ok(끝[0].some((x) => Math.abs(x[0] - 5) < .1 && Math.abs(x[1] - 6) < .1), '구간의 고리가 떠난 정류장과 다음 정류장에 있지 않음 ' + JSON.stringify(끝[0])); ok(끝[1].includes('예시 정류장 6'), '다음 정류장 이름표가 없음 ' + 끝[1]); await p.look();
      v = [[2, 0, 0, '경기70바0001', 2], [6, 0, 0, '경기70바0002', 0], [9, ...자(9), '대구70자0003'], [11, 0, 0, '경기70바0004']]; await 지남(p); const h = 간(a, await 자리()); ok(h.every((x) => Math.abs(x) < 6), '새로고침을 누르지 않았는데 버스가 움직임 ' + h); await 새로고침(p);
      const c = (await 자리()).map(순번); ok([2, 6, 9, 11].every((x, i) => Math.abs(c[i] - x) < .05), '새 자료가 온 뒤 버스가 받은 정류장에 있지 않음 ' + c.map((x) => x.toFixed(2))); p.world.answers.delete('/route');
    }, { 길이: 60000 }],
    ['B1283', '막차까지 지나가 버스가 없어지면 깜박이던 구간과 다음 정류장 이름표도 지도에서 없어짐', async (p) => {
      let v = [[2, 0, 0, '경기70바0001', 2], [6, 0, 0, '경기70바0002', 0]]; p.answer('/route', (q, now) => ({ ...RELAY['/route'](q, now), b: [], v }));
      const 셈 = () => p.run(() => ['.rbus.maplibregl-marker', '#brseg g', '.rbse'].map((q) => document.querySelectorAll(q).length).join());
      await 노선지도(p); await p.until('document.querySelectorAll(".rbus.maplibregl-marker").length===2', 6000, '노선 지도에 버스 두 대가 없음'); await p.until('document.querySelectorAll("#brseg g").length===2', 3000, '다음 정류장까지의 구간이 없음'); same(await 셈(), '2,2,2', '버스, 구간, 이름표의 수');
      v = []; await 새로고침(p); same(await 셈(), '2,2,2', '빈 답이 한 번 온 뒤 버스, 구간, 이름표의 수'); await p.run(() => { const f = performance.now.bind(performance); performance.now = () => f() + 95000; });
      await 새로고침(p); await wait(300); const a = await 셈(); await p.run(() => { delete performance.now; }); same(a, '0,0,0', '버스가 없어진 뒤 버스, 구간, 이름표의 수'); p.world.answers.delete('/route');
    }, { 길이: 40000 }],
    ['B1237', '노선을 지도로 열어도 보던 자리 그대로이고, 새로고침을 누르면 버스가 미끄러지지 않고 새 자리에 있음', async (p) => {
      let v = [[3, 0, 0, '경기70바0001', 1], [9, 0, 0, '경기70바0002', 1]], 막 = 0; p.answer('/route', (q, now) => 막 && q.p === '1' ? null : { ...RELAY['/route'](q, now), b: [], v });
      const 곳 = () => p.run(() => { const c = cafeMap.getCenter(); return [c.lng, c.lat, cafeMap.getZoom()]; }), 순번 = (la) => (la - 37.4700) / .0045 + 1;
      await search(p, '강남역', /정류장 번호/); await p.calm(2500, 1); await p.tap(/^146/, { in: '#nsheet' }); await p.sees('지도로 노선보기', { ms: 6000 });
      const 줄 = () => p.run(() => [...document.querySelectorAll('#nsheet .rvbus')].map((e) => { const y = e.getBoundingClientRect().top + 13; return [...document.querySelectorAll('#nsheet .rvl .rs')].map((r, i) => { const b = r.getBoundingClientRect(); return [Math.abs(b.top + b.height / 2 - y), i + 1]; }).sort((x, z) => x[0] - z[0])[0][1]; }).sort((x, z) => x - z).join()); await p.until('document.querySelectorAll("#nsheet .rvbus").length===2', 6000, '노선 창에 버스 두 대가 없음'); same(await 줄(), '3,9', '노선 창의 버스가 있는 줄');
      v = [[4, 0, 0, '경기70바0001', 1], [10, 0, 0, '경기70바0002', 1]]; await 지남(p); same(await 줄(), '3,9', '새로고침을 누르기 전 노선 창의 버스가 있는 줄'); await 새로고침(p, '#nsheet .rsf'); same(await 줄(), '4,10', '새로고침을 누른 뒤 노선 창의 버스가 있는 줄'); await p.look();
      await see(p, 127.0290, 37.4900, 15.4); const a = await 곳(); await p.tap('지도로 노선보기'); await p.sees({ css: '#rbar .rbf' }, { ms: 6000 }); await wait(1800); const b = await 곳(); ok(M(a, b) < 15 && Math.abs(a[2] - b[2]) < .05, '노선을 열었더니 지도가 ' + Math.round(M(a, b)) + 'm, 확대가 ' + (b[2] - a[2]).toFixed(2) + ' 바뀜'); await p.look();
      v = [[6, 0, 0, '경기70바0001', 1], [12, 0, 0, '경기70바0002', 1]]; await 새로고침(p); const c = (await 버스자리(p)).map(순번); ok(Math.abs(c[0] - 6) < .1 && Math.abs(c[1] - 12) < .1, '새로고침한 뒤 버스가 받은 정류장에 있지 않음 ' + c.map((x) => x.toFixed(2)));
      막 = 1; await p.tap({ css: '#rbar .rbf' }); await p.sees(/새로 받지 못했어요/, { ms: 12000 }); same((await 버스자리(p)).length, 2, '못 받았을 때 남아 있는 버스 수'); p.world.answers.delete('/route');
    }, { 길이: 60000 }],
    ['B1154', '달리는 자리가 오는 서울 버스의 지도에는 정류장마다 바뀐다는 안내가 없음', async (p) => { await 노선지도(p); await p.until('document.querySelectorAll(".rbus").length>0', 6000, '노선 지도에 버스가 없음'); same(await p.run('document.querySelectorAll("#rbar small").length'), 0, '안내의 수'); }],
    ['B1154', '타고 있는 버스는 내가 탄 그림 하나로 폰 위치에 그려져 폰이 서면 같이 서고, 내려서 버스가 다음 정류장에 닿으면 폰에서 떨어짐', async (p) => {
      const 곳 = (i) => { const k = Math.floor(i), f = i - k, a = (n) => [127.0276 + Math.sin(n - 1) * .001, 37.4700 + (n - 1) * .0045], x = a(k), y = a(k + 1); return [x[0] + (y[0] - x[0]) * f, x[1] + (y[1] - x[1]) * f]; };
      let v = [[5, 0, 0, '경기70바0001', 2], [9, 0, 0, '경기70바0002', 1]], 물음 = 0; p.answer('/route', (q, now) => { if (q.p === '1') 물음++; return { ...RELAY['/route'](q, now), b: [], v }; });
      const 버스 = () => p.run(() => { const m = cafeMap.getContainer().getBoundingClientRect(), o = {}; for (const e of document.querySelectorAll('.rbus.maplibregl-marker')) { const r = e.querySelector('.rbusmk').getBoundingClientRect(), q = cafeMap.unproject([r.left + r.width / 2 - m.left, r.top + r.height / 2 - m.top]); o[e.querySelector('.rbuslb').textContent.slice(-1)] = [q.lng, q.lat]; } const r = document.querySelector('.me .dot').getBoundingClientRect(), q = cafeMap.unproject([r.left + r.width / 2 - m.left, r.top + r.height / 2 - m.top]); o.나 = [q.lng, q.lat]; return o; });
      const 새로 = async () => { const k = 물음; for (let i = 0; i < 2; i++) { await p.run(() => { const f = Date.now; Date.now = () => f() + 9000; }); if (!i) await wait(1150); } await p.move(지금, { speed: 0, acc: 10 }); for (let i = 0; i < 500 && 물음 === k; i++) await wait(40); ok(물음 > k, '버스 위치를 다시 묻지 않음'); await wait(3300); };
      let 지금; const 감 = async (a, b) => { for (let i = 0; i <= 8; i++) { 지금 = 곳(a + (b - a) * i / 8); await p.move(지금, { speed: 9, acc: 10 }); await wait(130); } };
      await 노선지도(p); await p.until('document.querySelectorAll(".rbus").length===2', 6000, '노선 지도에 버스 두 대가 없음'); await 감(5.05, 5.5); await p.run((c) => { cafeMap.jumpTo({ center: c, zoom: 16.5 }); }, 지금); await 새로();   // 멀리서 보면 1px이 수십 m라 가까이에서 잰다
      const a = await 버스(); ok(M(a[1], a.나) < 20, '타고 있는 버스가 내 위치에서 ' + Math.round(M(a[1], a.나)) + 'm 떨어짐'); await wait(4000); const b = await 버스(); ok(M(a[1], b[1]) < 6, '폰이 서 있는데 타고 있는 버스가 ' + Math.round(M(a[1], b[1])) + 'm 감'); await p.look();
      const 그림 = () => p.run(() => { const v = (e) => !!e && getComputedStyle(e).visibility !== 'hidden'; return [document.querySelectorAll('.rbme').length, v(document.querySelector('.rbme .fc')), v(document.querySelector('.rbus.mine .rbusmk')), v(document.querySelector('.me .dot'))].join(); }); same(await 그림(), '1,true,false,false', '탄 버스 그림, 그 안의 내 얼굴, 버스 동그라미, 내 위치 아이콘');
      await 감(5.5, 5.8); await wait(1500); const c = await 버스(); ok(M(c.나, a.나) > 60, '내 위치가 움직이지 않음'); ok(M(c[1], c.나) < 20, '폰이 움직였는데 버스가 ' + Math.round(M(c[1], c.나)) + 'm 떨어짐');
      v = [[7, 0, 0, '경기70바0001', 1], [9, 0, 0, '경기70바0002', 1]]; await 새로(); const e = await 버스(); ok(M(e[1], e.나) > 100, '버스가 앞 정류장에 닿았는데 내린 사람에게 붙어 있음 ' + Math.round(M(e[1], e.나)) + 'm'); same(await 그림(), '0,false,false,true', '내린 뒤 탄 버스 그림, 얼굴, 버스 동그라미, 내 위치 아이콘'); p.world.answers.delete('/route');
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
  for (const [기기, x] of [['폰', { w: 375, h: 812 }], ['컴퓨터', { phone: 'pc', w: 1280, h: 800 }]]) add('브랜드와 주차장의 핀, ' + 기기, { phone: { ...phone(ME, SPOT.강남), ...x }, seed: (db, now) => people(db, now, ME) }, [
    ['B1297', 기기 + '에서 카페 프랜차이즈를 찾으면 화면에 보이는 지점이 모두 핀으로 나오고, 지도를 옮기면 그 동네 핀이 나옴', async (p) => {
      // 화면 안에 있는 지점 가운데 핀이 없는 곳(핀의 끝이 그 자리에 닿아야 한다)
      const 견줌 = () => p.run(() => { const C = window.CAFES, m = cafeMap.getContainer(), P = window.testPins(), j = C.brands.findIndex((b) => b[0] === '스타벅스'), 없음 = []; let n = 0;
        for (let i = 0; i < C.lng.length; i++) { if (C.brand[i] !== j) continue; const q = cafeMap.project([C.lng[i] / 1e5, C.lat[i] / 1e5]); if (q.x < 10 || q.x > m.clientWidth - 10 || q.y < 10 || q.y > m.clientHeight - 10) continue; n++; if (!P.some((a) => Math.abs(a.x - q.x) < 4 && q.y - a.y > 12 && q.y - a.y < 32)) 없음.push(C.name[i]); } return { n, 없음, 핀: P.length }; });
      await search(p, '스타벅스'); await p.tap({ css: '#panel .chrow' }, { ms: 8000 }); await p.calm(4500, 1);
      if (기기 === '폰') { await p.back(); await p.sees({ css: '#chbar' }); await p.calm(3500, 1); const a = await 견줌(); ok(a.n >= 20 && !a.없음.length, '목록을 내린 직후 지점 ' + a.n + '곳 가운데 핀이 없는 곳 ' + a.없음.length + '곳'); }
      for (const [곳, c, z] of [['강남', [127.0283, 37.4985], 14.2], ['종로', [126.9850, 37.5700], 14.2], ['수원', [127.0005, 37.2660], 13.2]]) {
        await p.run((c, z) => { cafeMap.jumpTo({ center: c, zoom: z }); }, c, z); await wait(1200); await p.calm(2500, 1); const a = await 견줌(); ok(a.n >= 2, 곳 + ' 화면에 지점이 ' + a.n + '곳뿐'); ok(!a.없음.length, 곳 + '의 지점 ' + a.n + '곳 가운데 핀이 없는 곳 ' + a.없음.slice(0, 4).join(', ')); }
      await p.look();
    }, { 길이: 40000 }],
    ['B1297', 기기 + '에서 주차장을 찾으면 한 줄로 묶이고, 누르면 가까운 곳부터 목록과 핀으로 나오고, 고른 주차장을 닫으면 목록으로 돌아옴', async (p) => {
      await p.home(); await p.run((c) => { cafeMap.jumpTo({ center: c, zoom: 15 }); }, [127.0283, 37.4985]); await wait(600);
      await search(p, '주차장'); await p.tap({ css: '#panel .chrow' }, { ms: 8000 }); await p.calm(4500, 1); await wait(600);
      const 줄 = await p.run(() => [...document.querySelectorAll('#panel .row .meta')].slice(0, 8).map((e) => { const m = /([\d.]+)(km|m)$/.exec(e.innerText.trim()); return m ? m[1] * (m[2] === 'km' ? 1000 : 1) : null; }));
      ok(줄.length >= 5 && 줄.every((v) => v !== null), '주차장 목록이 나오지 않음 ' + JSON.stringify(줄)); ok(줄.every((v, i) => !i || v >= 줄[i - 1] - 60), '가까운 순이 아님 ' + JSON.stringify(줄)); ok(줄[0] < 1000, '가장 가까운 주차장이 ' + 줄[0] + 'm');
      await p.run((c) => { cafeMap.jumpTo({ center: c, zoom: 13.2 }); }, [126.9850, 37.5700]); await wait(1500); await p.calm(2500, 1);
      const a = await p.run(async () => { const m = cafeMap.getContainer(), P = window.testPins(), b = cafeMap.getBounds(), 없음 = []; let n = 0;
        for (let y = Math.floor(b.getSouth() * 20); y <= Math.floor(b.getNorth() * 20); y++) for (let x = Math.floor(b.getWest() * 20); x <= Math.floor(b.getEast() * 20); x++) { const r = await fetch('park/' + y + '_' + x + '.json'); if (!r.ok) continue;
          for (const s of await r.json()) { const q = cafeMap.project([s[1] / 1e5, s[0] / 1e5]); if (q.x < 10 || q.x > m.clientWidth - 10 || q.y < 10 || q.y > m.clientHeight - 10) continue; n++; if (!P.some((a) => Math.abs(a.x - q.x) < 2 && q.y - a.y > 10 && q.y - a.y < 30)) 없음.push(s[2]); } } return { n, 없음 }; });
      ok(a.n >= 20, '종로에 주차장이 ' + a.n + '곳뿐'); ok(!a.없음.length, '주차장 ' + a.n + '곳 가운데 핀이 없는 곳 ' + a.없음.slice(0, 4).join(', ')); await p.look();
      const 첫 = await p.run(() => document.querySelector('#panel .row .name').innerText.trim()); await p.tap({ css: '#panel .row' }); await p.sees({ css: '#nsheet.on .oshbox' }, { ms: 9000, what: '주차장 창이 뜨지 않음' }); await p.calm(2500, 1); ok(!await p.run(() => [...document.querySelectorAll('.nearpin')].some((e) => e.offsetWidth) || cafeMap.queryRenderedFeatures({ layers: ['lm-parking', 'lm-parking-sel', 'lm-kparking'].filter((i) => cafeMap.getLayer(i)) }).length), '고른 주차장에 P가 두 개 겹침'); await p.look();
      await p.back(); await p.gone({ css: '#nsheet.on .oshbox' }); await p.calm(2500, 1); same(await p.run(() => { const e = document.querySelector('#panel .row .name'); return e && e.innerText.trim(); }), 첫, '창을 닫은 뒤 목록의 첫 줄');
    }, { 길이: 50000 }],
  ]);
  add('주차장 핀 누르기', { phone: phone(ME, SPOT.강남), seed: (db, now) => people(db, now, ME) }, [
    ['B1297', '목록을 내리고 주차장 핀이나 지점 핀을 누르면 그곳의 창이 열리고, 닫으면 핀이 그대로', async (p) => {
      for (const [말, 창, 이름] of [['주차장', '#nsheet.on .oshbox', null], ['스타벅스', '#panel h1.hcopy', '#panel h1.hcopy']]) {
        await p.home(); await search(p, 말); await p.tap({ css: '#panel .chrow' }, { ms: 8000 }); await p.calm(4500, 1); await p.back(); await p.calm(3500, 1); await p.sees({ css: '#chbar' });
        const P = await p.run(() => window.testPins()), q = P.filter((a) => a.x > 60 && a.x < 300 && a.y > 160 && a.y < 640).find((a) => P.every((b) => b === a || Math.hypot(a.x - b.x, a.y - b.y) > 30)); ok(q, 말 + ' 핀이 화면에 없음. 모두 ' + P.length);
        await p.tapAt(q.x, q.y); await p.sees({ css: 창 }, { ms: 6000, what: 말 + ' 핀을 눌러도 창이 뜨지 않음' }); await p.calm(2000, 1); ok((await p.text(이름 || '#nsheet')).replace(/\s/g, '').includes(q.n.replace(/\s/g, '')), 말 + ' 누른 핀은 ' + q.n + '인데 열린 것은 ' + (await p.text(이름 || '#nsheet')).slice(0, 40)); await p.look();
        await p.back(); await p.gone({ css: 창 }); await p.calm(2000, 1); await p.sees({ css: '#chbar' }); ok((await p.run(() => window.testPins().length)) >= 3, 말 + ' 창을 닫으니 핀이 사라짐'); await p.tap({ css: '#chbar .ib' }); await p.gone({ css: '#chbar' }); same(await p.run(() => window.testPins().length), 0, 말 + ' 보기를 끝낸 뒤 남은 핀');
      }
    }, { 길이: 60000 }],
  ]);
}

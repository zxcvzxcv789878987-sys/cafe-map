// 길찾기에서 사용자가 2026-12-26에 말한 것: 되돌아 걷는 길의 지나온 색(B1150), 길을 남은 칸 가운데에(B1141), 검색 기록(B1153)
import { ok, same, near, route, sharing, wait, 사람 } from '../틀/손.mjs';
const { ME, PAL, SPOT, phone, people } = 사람;
const seed = (db, now) => people(db, now, ME), D = [127.02762, 37.49794], Y = D[1] - .0001;
// 버스가 도착지 앞을 지나 300m 더 간 정류장에 서고, 온 길을 되돌아 걷는 길
const 사이 = (a, b, n) => Array.from({ length: n + 1 }, (_, k) => [a + (b - a) * k / n, Y]), 타는곳 = [D[0] - .014, Y], 내리는곳 = [D[0] + .0035, Y];
const 버스길 = 사이(타는곳[0], 내리는곳[0], 40), 걷는길 = 사이(내리는곳[0], D[0], 8).map(([x, y]) => [x, y + .00012]);   // 도로에서 13m 떨어진 인도
const 되돌아 = (p) => p.answer('/transit', () => ({ r: [{ t: 1200, d: 1900, x: 0, f: 1500, k: 'BUS', o: 0, s: [{ m: 'W', sec: 60, d: 50, p: [[타는곳[0] - .0005, Y], 타는곳] }, { m: 'B', sec: 700, d: 1550, p: 버스길, n: ['1001'], v: ['간선'], a: '예시 앞', b: '예시 뒤', c: 4, ns: ['예시 앞', '1', '2', '3', '예시 뒤'] }, { m: 'W', sec: 300, d: 300, p: 걷는길 }] }], st: 'OK', src: 'kakao' }));
// 회색 선의 동쪽 끝(도착지에서 몇 m), 회색 점의 수와 모든 점의 수
const 회색 = (p) => p.run((x0) => { const g = (id) => { const s = cafeMap.getSource(id); return s ? s.serialize().data.features : []; }, m = (x) => (x - x0) * 88300, L = g('rtk-done').flatMap((f) => f.geometry.coordinates), P = g('walk-dots').filter((f) => f.geometry.coordinates[0] > x0 - .0002); return { 선: L.length ? Math.round(m(Math.max(...L.map((q) => q[0])))) : null, 점: P.filter((f) => f.properties && f.properties.g).length, 모두: P.length }; }, D[0]);
const 걸음 = async (p, x) => { await p.move([x, Y + .00008], { speed: 6 }); await wait(260); };
// 길의 칸과 남은 칸: 위 카드 아래 끝, 시트 위 끝, 길의 위아래와 양옆(핀까지)
// 길이 놓인 칸과 보이는 것의 끝. 길 선, 핀, 도착 카페의 원, 역과 정류장 이름표(지도가 실제로 그린 자리를 2px씩 훑는다)까지 잰다. 위 카드가 없는 화면은 상태 표시줄(--sat) 아래부터(B1215)
const 칸 = (p) => p.run(() => { const m = cafeMap, W = innerWidth, q = (s) => { const e = document.querySelector(s); return e && !e.hidden && e.getClientRects().length ? e.getBoundingClientRect() : null; }, s = m.getSource('walk').serialize().data, c = (s.geometry || s).coordinates.map((v) => m.project(v)), b = q('#rttop > .rtcfw'), a = q('#rttop'), 아래 = q('#panel').top, R = c.map((v) => [v.x - 5, v.y - 5, v.x + 5, v.y + 5]);
  const 핀 = [...document.querySelectorAll('.rtpin')].filter((e) => getComputedStyle(e).visibility !== 'hidden').map((e) => e.getBoundingClientRect()); 핀.forEach((e) => R.push([e.left, e.top, e.right, e.bottom])); if (핀.length < 2) { const e = c[c.length - 1]; R.push([e.x - 17, e.y - 17, e.x + 17, e.y + 17]); }
  const 층 = ['rts-sub', 'rts-bus', 'rt-stn'].filter((l) => m.getLayer(l)), 이름 = {}; if (층.length) { if (m.getSource('rts')) m.getSource('rts').serialize().data.features.forEach((f) => { if (f.properties.n) 이름[f.properties.n.replace(/역$/, '')] = 1; });
    const 있 = (x0, y0, x1, y1) => m.queryRenderedFeatures([[x0, y0], [x1, y1]], { layers: 층.concat(m.getLayer('lm-station') ? ['lm-station'] : []) }).some((f) => f.layer.id === 'rt-stn' ? true : f.layer.id !== 'lm-station' ? f.properties.k === 1 : 이름[String(f.properties.name).replace(/역$/, '')]);
    let x0 = W, x1 = 0, y0 = 아래, y1 = 0; for (let y = 0; y < innerHeight; y += 2) if (있(0, y, W, y + 1)) { y0 = Math.min(y0, y); y1 = y + 2; } for (let x = 0; x < W; x += 2) if (있(x, 0, x + 1, innerHeight)) { x0 = Math.min(x0, x); x1 = x + 2; } if (y1) R.push([x0, y0, x1, y1]); }
  const 끝 = (k, f) => f(...R.map((v) => v[k])); return { 위: Math.max(a ? a.bottom : 0, b ? b.bottom : 0), 아래, 길위: 끝(1, Math.min), 길아래: 끝(3, Math.max), 왼: 끝(0, Math.min), 오른: W - 끝(2, Math.max), 배율: +m.getZoom().toFixed(1) * 10 }; });
const 가운데 = async (p, w) => { await wait(900); await p.calm(2500, 1); let v = await 칸(p); for (let k = 0; k < 8 && Math.abs((v.길위 - v.위) - (v.아래 - v.길아래)) > 14; k++) { await wait(500); v = await 칸(p); } const a = v.길위 - v.위, b = v.아래 - v.길아래; await p.look(); const t = w + ' ' + JSON.stringify(v, (k, z) => typeof z === 'number' ? Math.round(z) : z); ok(a >= 14 && b >= 14, '길이 위 카드나 시트에 붙거나 가림: ' + t); near(a, b, 14, t + ' 위아래로 비운 곳'); near(v.왼, v.오른, 14, t + ' 양옆으로 비운 곳'); return v; };
// B1212 답으로 줄 대중교통 길. 구간: ['S'|'B', 노선, [역이나 정류장 이름], [자리]]
const 구간 = (m, n, ns, p) => ({ m, sec: 600, d: 4000, p, n: [n], v: [m === 'S' ? '일반' : '간선'], a: ns[0], b: ns[ns.length - 1], c: ns.length - 1, a2: ns[1], b0: ns[ns.length - 2], ns });
const 걷 = (a, b) => ({ m: 'W', sec: 60, d: 20, p: [a, b || [a[0] + .0001, a[1]]] });
const 길답 = (l) => ({ r: [{ t: 1860, d: 9000, x: l.length - 1, f: 1650, k: 'SUBWAY', o: 0, s: l.flatMap((g, i) => [걷(g.p[0]), g].concat(i === l.length - 1 ? [걷(g.p[g.p.length - 1])] : [])) }], st: 'OK', src: 'kakao' });
const 길셋 = {
  '아래쪽에서 갈아타는 지하철': ['서울역', async (p) => 길답([구간('S', '2호선', ['강남', '교대', '서초', '방배', '사당'], await 역자리(p, ['강남', '교대', '서초', '방배', '사당'])), 구간('S', '4호선', ['사당', '동작', '삼각지', '서울역'], await 역자리(p, ['사당', '동작', '삼각지', '서울']))])],
  '두 역만 가는 지하철': ['양재역', async (p) => 길답([구간('S', '신분당선', ['강남', '양재'], await 역자리(p, ['강남', '양재']))])],
  '짧은 버스': ['양재역', async () => 길답([구간('B', '146', ['예시 출발 앞', '예시 가운데', '예시 도착 앞'], [[127.0286, 37.4972], [127.0312, 37.4914], [127.0341, 37.4851]])])],
};
const 역자리 = (p, l) => p.run((q) => q.map((n) => { const s = SUBWAY.find((x) => x[2].replace(/\([^)]*\)|역$/g, '') === n && x[1] > 372e4 && x[0] < 1273e4); return [s[0] / 1e5, s[1] / 1e5]; }), l);
const 기록 = (p) => p.run('(JSON.parse(localStorage.getItem("cafemap.recentRt")||"[]")||[]).map(function(x){return x.t.name})');
// B1214 역 이름이 아이콘의 위와 아래 어디에 그려졌는지. 글꼴이 늦게 올 수 있어 셋 다 나올 때까지 기다린다
const 이름자리 = async (p, l) => { let v; for (let k = 0; k < 12; k++) { v = await p.run((q) => { const m = cafeMap, L = ['rts-sub', 'rt-stn', 'lm-station'].filter((x) => m.getLayer(x)); return q.map(([n, a]) => { const c = m.project(a), 있 = (d) => m.queryRenderedFeatures([[c.x - 1, c.y + d - 1], [c.x + 1, c.y + d + 1]], { layers: L }).some((f) => String(f.properties.name || f.properties.n).replace(/역$/, '') === n); return n + ' ' + ((있(-19) ? '위' : '') + (있(19) ? '아래' : '') || '없음'); }).join(', '); }, l); if (!/없음/.test(v)) break; await wait(400); } return v; };
export default function (add) {
  add('온 길을 되돌아 걷는 길', { phone: phone(ME, [타는곳[0] - .0005, Y], { store: { 'cafemap.rtLast': 'transit' } }), seed }, [
    ['B1150', '내리기 전에 아직 안 간 길이 회색으로 칠해지지 않고, 내려서 걷는 만큼만 칠해짐', async (p) => {
      되돌아(p); await route(p, '강남역'); await p.tap('.trrow'); await p.calm(1500); await p.tapAt(188, 200); await p.tap('이 길로 가기'); await p.sees({ css: '.rtkc' });
      for (let x = 타는곳[0]; x < D[0] + .0017; x += .0012) await 걸음(p, x); await 걸음(p, D[0] + .0017); await p.look(); let v = await 회색(p), t = JSON.stringify(v); near(v.선, 150, 30, '내리는 정류장 160m 앞에서 회색 선의 끝 ' + t + ' '); same(v.점, 0, '걷기 전 회색 점 ' + t);
      await 걸음(p, D[0] + .0026); await 걸음(p, 내리는곳[0]); v = await 회색(p); near(v.선, 309, 25, '정류장에 섰을 때 회색 선의 끝 ' + JSON.stringify(v) + ' ');
      for (const k of [.003, .0025, .002, .00175]) await 걸음(p, D[0] + k); await p.look(); v = await 회색(p); t = JSON.stringify(v); near(v.점 / v.모두, .5, .15, '반을 걸었을 때 회색 점의 비율 ' + t + ' '); for (const k of [.0012, .0006, .0001]) await 걸음(p, D[0] + k); v = await 회색(p); ok(v.점 >= v.모두 - 1, '다 걸었는데 회색이 아닌 점이 있음 ' + JSON.stringify(v)); p.world.answers.delete('/transit');
    }, { 길이: 60000 }],
  ]);
  add('온 길을 되돌아오는 친구의 길', { phone: phone(ME), seed: (db, now) => { people(db, now, ME, PAL); sharing(db, now, ME, PAL, { at: [D[0] - .0015, Y + .00008], way: 사이(D[0] - .004, D[0] + .0035, 20).concat(걷는길) }); } }, [
    ['B1150', '친구가 돌아올 길과 겹치는 곳을 지날 때 아직 안 간 길이 지도에서 없어지지 않음', async (p) => {
      const 길이 = () => p.run(() => { const s = cafeMap.getSource('frrt'), f = s && s.serialize().data.features[0]; if (!f) return null; const c = f.geometry.coordinates; let m = 0; for (let i = 1; i < c.length; i++) m += Math.abs(c[i][0] - c[i - 1][0]) * 88300; return Math.round(m); });
      for (let k = 0; k < 30 && await 길이() === null; k++) await wait(200); near(await 길이(), 132 + 309 + 309, 50, '처음 남은 길 ');
      // 친구 아이콘은 새 자리까지 1.5~20초(위치를 받은 간격만큼)에 걸쳐 가고, 지나온 길은 3초마다 아이콘 자리까지 지운다. 2.5초 뒤에 재면 아이콘이 가는 중일 수 있어(2026-12-26 전체 점검에서 675) 아이콘이 도착한 것을 자리로 보고, 한 번 더 그릴 만큼 기다린 뒤에 잰다
      const 아이콘 = () => p.run((x0) => { const e = document.querySelector('.frmk'); if (!e) return null; const r = e.getBoundingClientRect(); return Math.round((cafeMap.unproject([r.left + r.width / 2, r.top + r.height / 2]).lng - x0) * 88300); }, D[0]);
      p.world.db.set('v2/lgl/exampleshare0001/' + PAL.u, { a: Y + .00008, o: D[0] + .0017, t: p.net.clock.now() }); await p.leave(); await p.enter(); let 자리 = null; for (let k = 0; k < 110 && !(자리 !== null && Math.abs(자리 - 150) <= 3); k++) { await wait(200); 자리 = await 아이콘(); }
      near(자리, 150, 3, '도착한 친구 아이콘의 자리 '); await wait(4000); await p.look(); near(await 길이(), 159 + 309, 60, '정류장 160m 앞의 남은 길 ');
    }, { 전체: true, 길이: 60000 }],
  ]);
  for (const [폰, w, h] of [['폰', 375, 812], ['작은 폰', 360, 640]]) add('길을 남은 화면 가운데에, ' + 폰, { phone: { ...phone(ME, SPOT.판교), w, h }, seed }, ['도보', '자동차', '대중교통'].map((m) => ['B1141', 폰 + '에서 ' + m + ' 길이 위 카드와 시트 사이의 가운데에 옴', async (p) => {
    await p.home(); await route(p, m === '도보' ? '판교역' : '강남역', m); if (m === '대중교통') { await p.tap('.trrow'); await p.calm(1500); }
    await 가운데(p, m); const y = await p.run('(function(){var r=document.querySelector("#panel").getBoundingClientRect();return r.top+14})()'); await p.drag(w / 2, y, w / 2, y + 170); await wait(500); await 가운데(p, m + ', 시트를 내린 뒤');
  }, { 길이: 40000, ...(폰 === '폰' ? {} : { 전체: true }) }]).concat(폰 === '폰' ? [['B1141', '지도를 손으로 옮긴 뒤에는 시트를 내려도 지도가 움직이지 않음', async (p) => {
    await p.home(); await route(p, '강남역', '자동차'); await wait(900); await p.drag(180, 330, 240, 360); await p.calm(2500, 1); const c = () => p.run('(function(){var c=cafeMap.getCenter();return [c.lng.toFixed(5),c.lat.toFixed(5),cafeMap.getZoom().toFixed(2)].join()})()'), a = await c(); const y = await p.run('document.querySelector("#panel").getBoundingClientRect().top+14'); await p.drag(188, y, 188, y + 170); await wait(1200); same(await c(), a, '시트를 내린 뒤 지도의 자리');
  }, { 전체: true, 길이: 40000 }]] : []));
  for (const [폰, w, h, sat] of [['폰', 390, 748, 28], ['위가 높은 폰', 375, 812, 54], ['작은 폰', 360, 640, 20]]) add('역 이름표까지 남은 화면 가운데에, ' + 폰, { phone: { ...phone(ME, SPOT.강남), w, h }, seed }, Object.keys(길셋).filter((n, i) => 폰 !== '위가 높은 폰' || !i).map((n, i) => ['B1212', 폰 + '에서 ' + n + ' 길의 핀과 이름표가 모두 상태 표시줄과 시트 사이의 가운데에 옴', async (p) => {
    await p.until('window.SUBWAY', 9000, '역 자료를 받지 못함'); await p.run((v) => document.documentElement.style.setProperty('--sat', v + 'px'), sat); const [끝, 답] = 길셋[n], d = await 답(p); p.answer('/transit', () => d);
    try { await route(p, 끝); await p.tap('.trrow'); await p.calm(1500); const v = await 가운데(p, n); same(Math.round(v.위), sat, '재는 칸의 위 끝'); ok(v.길위 >= sat + 28, '도착 핀이 상태 표시줄에 붙음 ' + JSON.stringify(v)); } finally { p.world.answers.delete('/transit'); }
  }, { 길이: 40000, 전체: true }]));
  add('핀이 선 역의 이름, 길 목록에서', { phone: { ...phone(ME, [127.0566, 37.5439]), w: 390, h: 748 }, seed }, [
    ['B1214', '길 목록에서 머문 뒤 열어도, 거듭 열어도 역 이름이 모두 아이콘 아래에 있어 도착 핀에 가리지 않음', async (p) => {
      await p.until('window.SUBWAY', 9000, '역 자료를 받지 못함'); const d = await 길셋['아래쪽에서 갈아타는 지하철'][1](p), a = await 역자리(p, ['강남', '사당', '서울']), Q = ['강남', '사당', '서울'].map((n, i) => [n, a[i]]); p.answer('/transit', () => d);
      try { await route(p, '서울역'); await p.run(() => document.documentElement.style.setProperty('--sat', '28px')); for (let k = 1; k < 4; k++) { await p.run((c) => cafeMap.jumpTo({ center: c, zoom: 8 }), a[0]); await wait(1800); await p.tap('.trrow'); await p.calm(1500); same(await 이름자리(p, Q), '강남 아래, 사당 아래, 서울 아래', k + '번째로 연 길의 역 이름 자리'); if (k === 1) await 가운데(p, '목록에서 머문 뒤'); await p.back(); await p.calm(1500); } } finally { p.world.answers.delete('/transit'); }
    }, { 전체: true, 길이: 60000 }],
  ]);
  add('핀이 선 역의 이름', { phone: { ...phone(ME, SPOT.강남), w: 390, h: 748 }, seed }, [
    ['B1214', '핀이 없는 역은 바로 아래에 길의 다른 역이 붙어 있으면 이름을 위에 써서 두 이름이 부딪히지 않음', async (p) => {
      await p.until('window.SUBWAY', 9000, '역 자료를 받지 못함'); const N = ['수유', '을지로3가', '충무로'], a = await 역자리(p, N); p.answer('/transit', () => 길답([구간('S', '4호선', ['수유', '을지로3가'], [a[0], a[1]]), 구간('S', '3호선', ['을지로3가', '충무로'], [a[1], a[2]])]));
      try { await route(p, '충무로역'); await p.tap('.trrow'); await p.calm(1500); same(await 이름자리(p, [[N[1], [a[1][0], a[1][1]]], [N[2], a[2]]]), '을지로3가 위, 충무로 아래', '붙어 있는 두 역의 이름 자리'); await p.look(); } finally { p.world.answers.delete('/transit'); }
    }, { 전체: true, 길이: 40000 }],
    ['B1214', '도보와 자동차 길도 도착 핀이 선 역의 이름이 아이콘 아래에 한 번만 있고, 길을 닫으면 지도의 역 이름으로 돌아옴', async (p) => {
      await p.home(); const [a] = await 역자리(p, ['양재']); await route(p, '양재역', '도보'); same(await 이름자리(p, [['양재', a]]), '양재 아래', '도보 길'); await 가운데(p, '도보'); await p.tap('자동차', { in: '.rtseg' }); await p.calm(2500, 1); same(await 이름자리(p, [['양재', a]]), '양재 아래', '자동차 길'); await p.look();
      await p.home(); await p.until(() => !cafeMap.getLayer('rt-stn') && !cafeMap.getFilter('lm-station'), 4000, '길을 닫아도 지도의 역 이름이 돌아오지 않음');
    }, { 길이: 40000 }],
  ]);
  const 약속 = { n: '판교역', a: 37.39478, o: 127.11117 };
  add('약속 장소 길찾기의 기록', { phone: phone(ME, SPOT.강남), seed: (db, now) => { people(db, now, ME, PAL); sharing(db, now, ME, PAL, { at: SPOT.판교, d: 약속 }); } }, [
    ['B1153', '약속 장소로 찾은 길이 길찾기의 검색 기록에 남음', async (p) => {
      same((await 기록(p)).length, 0, '처음 기록 수'); await p.tap('.frmapbtn'); await p.tap(/약속 장소/, { in: '#xinfo' }); await p.tap('길찾기', { in: '#xinfo' }); await p.sees({ css: '#rttop' }, { ms: 8000 }); await p.look(); const l = await 기록(p); same(l.length, 1, '기록 수'); same(l[0], '판교역', '남은 기록');
    }, { 길이: 40000 }],
  ]);
}

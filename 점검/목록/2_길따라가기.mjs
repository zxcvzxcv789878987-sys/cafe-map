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
const 칸 = (p) => p.run(() => { const q = (s) => { const e = document.querySelector(s); return e && !e.hidden && e.getClientRects().length ? e.getBoundingClientRect() : null; }, s = cafeMap.getSource('walk').serialize().data, c = (s.geometry || s).coordinates.map((v) => cafeMap.project(v)), y = c.map((v) => v.y), x = c.map((v) => v.x), pins = [...document.querySelectorAll('.rtpin')].map((e) => e.getBoundingClientRect().top), a = q('#rttop'), b = q('#rttop > .rtcfw'), pn = q('#panel'); return { 위: Math.max(a ? a.bottom : 0, b ? b.bottom : 0), 아래: pn.top, 길위: Math.min(...y, ...pins), 길아래: Math.max(...y) + 5, 왼: Math.min(...x), 오른: innerWidth - Math.max(...x) }; });
const 가운데 = async (p, w) => { await wait(900); await p.calm(2500, 1); const v = await 칸(p), a = v.길위 - v.위, b = v.아래 - v.길아래; await p.look(); const t = w + ' ' + JSON.stringify(v, (k, z) => typeof z === 'number' ? Math.round(z) : z); ok(a >= 14 && b >= 14, '길이 위 카드나 시트에 붙거나 가림: ' + t); near(a, b, 14, t + ' 위아래로 비운 곳'); near(v.왼, v.오른, 14, t + ' 양옆으로 비운 곳'); };
const 기록 = (p) => p.run('(JSON.parse(localStorage.getItem("cafemap.recentRt")||"[]")||[]).map(function(x){return x.t.name})');
export default function (add) {
  add('온 길을 되돌아 걷는 길', { phone: phone(ME, [타는곳[0] - .0005, Y], { store: { 'cafemap.rtLast': 'transit' } }), seed }, [
    ['B1150', '내리기 전에 아직 안 간 길이 회색으로 칠해지지 않고, 내려서 걷는 만큼만 칠해짐', async (p) => {
      되돌아(p); await route(p, '강남역'); await p.tap('.trrow'); await p.calm(1500); await p.tapAt(188, 200); await p.tap('이 길로 가기'); await p.sees({ css: '#alfab' });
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
  const 약속 = { n: '판교역', a: 37.39478, o: 127.11117 };
  add('약속 장소 길찾기의 기록', { phone: phone(ME, SPOT.강남), seed: (db, now) => { people(db, now, ME, PAL); sharing(db, now, ME, PAL, { at: SPOT.판교, d: 약속 }); } }, [
    ['B1153', '약속 장소로 찾은 길이 길찾기의 검색 기록에 남음', async (p) => {
      same((await 기록(p)).length, 0, '처음 기록 수'); await p.tap('.frmapbtn'); await p.tap(/약속 장소/, { in: '#xinfo' }); await p.tap('길찾기', { in: '#xinfo' }); await p.sees({ css: '#rttop' }, { ms: 8000 }); await p.look(); const l = await 기록(p); same(l.length, 1, '기록 수'); same(l[0], '판교역', '남은 기록');
    }, { 길이: 40000 }],
  ]);
}

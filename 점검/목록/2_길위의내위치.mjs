// 길을 나선 뒤의 내 위치와 지나온 길: 이 길로 가기를 누르면 내 위치로(B1392), 다시 들어오면 아이콘을 바로(B1393), 돌아간 길도 지나온 것으로(B1394). 사용자 2027-01-02
import { ok, same, near, route, wait, 사람 } from '../틀/손.mjs';
const { ME, PAL, SPOT, phone, people } = 사람, [x0, y0] = SPOT.판교, 점 = (x, y) => [x0 + x / 88400, y0 + y / 110540];
const seed = (db, now) => people(db, now, ME, PAL), 폰 = (o) => phone(ME, SPOT.판교, { store: { 'cafemap.rtLast': 'walk', ...o } });
const 가기 = async (p) => { await p.tapAt(188, 250); await p.tap('이 길로 가기'); await p.sees({ css: '.rtkc' }, { what: '남긴 길의 칩이 없음' }); };
// 지도 가운데가 그 자리에서 몇 m인지, 배율
const 지도 = (p, at) => p.run((a) => { const c = cafeMap.getCenter(); return [Math.round(Math.hypot((c.lng - a[0]) * 88400, (c.lat - a[1]) * 110540)), Math.round(cafeMap.getZoom() * 10) / 10]; }, at);
// 내 위치 아이콘이 그 자리에서 몇 m 떨어져 그려졌는지
const 아이콘 = (p, at) => p.run((a) => { const r = document.querySelector('.me').getBoundingClientRect(), b = cafeMap.getContainer().getBoundingClientRect(), q = cafeMap.unproject([r.left + r.width / 2 - b.left, r.top + r.height / 2 - b.top]); return Math.round(Math.hypot((q.lng - a[0]) * 88400, (q.lat - a[1]) * 110540)); }, at);
const 회색 = (p) => p.run(() => { const s = cafeMap.getSource('rtk-done'), l = s ? s.serialize().data.features : []; let m = 0; l.forEach((f) => { const c = f.geometry.coordinates; for (let i = 1; i < c.length; i++) m += Math.hypot((c[i][0] - c[i - 1][0]) * 88400, (c[i][1] - c[i - 1][1]) * 110540); }); return Math.round(m); });
const 나갔다 = async (p, l, ms = 300) => { await p.run(() => window.__J.away(true)); await wait(ms); await p.run((a) => { const g = window.__geo; g.at = a.at; sessionStorage.__at = JSON.stringify(a.at); g.acc = a.acc || 12; g.age = a.age || 0; g.speed = null; window.__J.away(false); }, l); };
export default function (add) {
  add('이 길로 가기를 누른 뒤의 지도', { phone: 폰(), seed }, [
    ['B1392', '이 길로 가기를 누르면 지도가 내 위치로 오고, 걸으면 따라옴', async (p) => {
      await route(p, '강남역', '도보'); await p.calm(1500); const a = await 지도(p, SPOT.판교); ok(a[1] < 14.5, '길 전체가 보이는 배율이 아님 ' + a); await 가기(p); await wait(2600); await p.calm(1500, 1);
      const b = await 지도(p, SPOT.판교); ok(b[0] < 40 && b[1] >= 15, '내 위치로 오지 않음(가운데에서 몇 m, 배율) ' + b); await p.look(); for (let k = 1; k <= 4; k++) { await p.move(점(k * 25, 0), { speed: 1.4 }); await wait(400); } await wait(1500); ok((await 지도(p, 점(100, 0)))[0] < 30, '걸어도 지도가 따라오지 않음 ' + await 지도(p, 점(100, 0)));
    }, { 길이: 40000 }],
  ]);
  add('위치를 막은 폰의 이 길로 가기', { 전체: true, phone: (() => { const o = 폰({ 'cafemap.recentRt': [{ f: { name: '강남역', lat: 37.49794, lng: 127.02762 }, t: { name: '사당역', lat: 37.47656, lng: 126.98155 }, at: 1 }] }); o.geo = { mode: 'deny', at: SPOT.판교, acc: 12 }; delete o.store['cafemap.lastMe']; delete o.store['cafemap.locOk']; return o; })(), seed }, [
    ['B1392', '위치를 허용하지 않은 폰에서는 길이 보이는 지도 그대로이고 위치를 켜라는 창도 뜨지 않음', async (p) => {
      await p.tap('[data-tab=route]'); await p.tap({ css: '#panel .grgo' }); await p.calm(2500); if (await p.has('도보', '.rtseg')) await p.tap('도보', { in: '.rtseg' }); await p.calm(2500); const a = await 지도(p, SPOT.강남); await 가기(p); await wait(2500); const b = await 지도(p, SPOT.강남); near(b[0], a[0], 80, '지도 가운데'); same(b[1], a[1], '배율'); ok(!await p.has(/위치 권한|위치를 켜/), '위치를 켜라는 창이 뜸'); await p.look();
    }, { 길이: 40000 }],
  ]);
  add('다시 들어왔을 때의 내 위치 아이콘', { phone: 폰(), seed }, [
    ['B1393', '나갔다 들어오면 그사이 옮긴 자리로 아이콘이 바로 가고, 보고 있는 동안에는 미끄러짐', async (p) => {
      await p.sees({ css: '.me' }); await p.calm(1500); ok(await 아이콘(p, SPOT.판교) < 8, '처음 자리가 다름'); await 나갔다(p, { at: 점(160, 0) }); await wait(220); const a = await 아이콘(p, 점(160, 0)); ok(a < 12, '들어온 뒤 0.2초에 아이콘이 새 자리에서 ' + a + 'm 떨어져 있음');
      await 나갔다(p, { at: 점(160, 20), acc: 60, age: 20000 }); await wait(250); await p.move(점(160, 120), { acc: 10, age: 0 }); await wait(200); const b = await 아이콘(p, 점(160, 120)); ok(b < 12, '대강 잰 위치가 먼저 온 뒤 정확한 위치에서 ' + b + 'm 떨어져 있음'); await p.look();
      await wait(1000); await p.move(점(200, 120), { acc: 8, speed: 1.6 }); await wait(120); const c = await 아이콘(p, 점(200, 120)); ok(c > 15, '보고 있는 동안에도 미끄러지지 않고 튐 ' + c); await wait(3200); ok(await 아이콘(p, 점(200, 120)) < 8, '미끄러진 뒤 자리가 다름');
    }, { 길이: 40000 }],
  ]);
  // 동쪽으로 400m, 북쪽으로 300m 걷는 길
  const 길 = []; for (let x = 0; x <= 400; x += 20) 길.push(점(x, 0)); for (let y = 20; y <= 300; y += 20) 길.push(점(400, y));
  const 걷기 = async (p, l, acc = 10) => { for (const q of l) { await p.move(점(...q), { speed: 1.3, acc }); await wait(230); } }, 줄 = (a, b, y, n = 30) => { const l = []; for (let x = a; x <= b; x += n) l.push([x, y]); return l; };
  const 준비 = async (p, c = 길, d = 700) => { p.answer('/walk', () => ({ coords: c, dist: d, src: 'tmap' })); await p.move(점(0, 0), { acc: 12 }); await p.go(''); await p.sees({ css: '.me' }); for (let k = 0; k < 40 && await 아이콘(p, 점(0, 0)) > 10; k++) await wait(200); ok(await 아이콘(p, 점(0, 0)) <= 10, '내 위치가 출발할 자리로 오지 않음'); await route(p, '강남역', '도보'); await 가기(p); await wait(500); }, 묻기닫기 = async (p) => { if (await p.has('걷는 길에서 벗어났어요')) await p.tap('취소'); };
  add('돌아간 길의 지나온 색', { phone: 폰(), seed }, [
    ['B1394', '막힌 길을 피해 뒷길로 돌아가도 나란히 지난 만큼 회색이 되고, 길로 돌아오면 이어서 칠해짐', async (p) => {
      await 준비(p); await 걷기(p, 줄(0, 120, 2)); near(await 회색(p), 120, 25, '길 위에서 120m 걸은 뒤'); await 걷기(p, [[120, -40], [120, -80], [120, -130]]); await 묻기닫기(p); near(await 회색(p), 120, 35, '옆으로 벗어나기만 했을 때'); await 걷기(p, 줄(150, 330, -130)); await 묻기닫기(p); near(await 회색(p), 330, 35, '뒷길로 나란히 210m 걸은 뒤'); await p.look();
      await 걷기(p, [[400, -60], [400, 0], [402, 60], [402, 120]]); near(await 회색(p), 520, 35, '길로 돌아온 뒤'); await p.look();
    }, { 길이: 60000 }],
    ['B1394', '폰을 꺼 두고 걷다가 켜면 그사이 지난 길이 회색이 되고, 앱이 꺼졌다 켜져도 회색이 남음', async (p) => {
      await 준비(p); await 걷기(p, 줄(0, 60, 2)); await 나갔다(p, { at: 점(401, 100) }, 600); await wait(700); near(await 회색(p), 500, 35, '폰을 켠 뒤'); await 나갔다(p, { at: 점(560, 150) }, 300); await wait(300);
      await p.go('', { fly: false }); await p.sees({ css: '.rtkc' }); await wait(1500); await 묻기닫기(p); ok(await 회색(p) >= 480, '앱에 다시 들어오니 지나온 길이 ' + await 회색(p) + 'm만 회색'); await p.look();
    }, { 길이: 60000 }],
    ['B1394', '되돌아오는 길에서 멀리 벗어나도 아직 안 간 길은 칠하지 않음', async (p) => {
      const c = []; for (let x = 0; x <= 400; x += 20) c.push(점(x, 0)); for (let x = 400; x >= 60; x -= 20) c.push(점(x, -60)); await 준비(p, c, 800); await 걷기(p, 줄(0, 90, 0)); await 걷기(p, [[100, -60], [100, -120], [100, -180], [130, -190], [160, -190], [190, -190]]); await 묻기닫기(p); ok(await 회색(p) < 260, '아직 안 간 길까지 회색 ' + await 회색(p)); await p.look(); p.world.answers.delete('/walk');
    }, { 길이: 60000 }],
  ]);
}

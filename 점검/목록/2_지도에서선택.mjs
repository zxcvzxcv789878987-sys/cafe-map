// 길찾기의 지도에서 선택(B1145, 2026-12-26): 지도를 움직여 가운데 핀으로 출발지, 도착지, 경유지를 고른다
import { ok, same, near, wait, 사람 } from '../틀/손.mjs';
const { ME, SPOT, phone, people } = 사람;
const seed = (db, now) => people(db, now, ME), 폰 = (o = {}) => ({ ...phone(ME, SPOT.강남, { store: { 'cafemap.rtLast': 'walk' } }), ...o });
const 끝 = (p, css = '#mpkpin') => p.run((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(), m = cafeMap.getContainer().getBoundingClientRect(), x = r.left + r.width / 2, y = r.bottom, l = cafeMap.unproject([x - m.left, y - m.top]); return [l.lng, l.lat, x, y]; }, css);
const 주소 = (p) => p.run(() => { window.__a = []; kakao.maps.services.Geocoder.prototype.coord2Address = (x, y, cb) => { window.__a.push([x, y]); setTimeout(() => cb([{ road_address: { address_name: '서울 강남구 예시로 ' + Math.round(x * 1e4 % 1e4) } }], 'OK'), 20); }; });
const 열기 = async (p, 칸) => { await p.tap('[data-tab=route]'); await p.calm(1200); await p.until('window.kakao&&kakao.maps&&kakao.maps.services', 6000, '주소 찾기 도구'); await 주소(p); if (칸) { await p.tap(칸); await wait(300); } await p.tap('지도에서 선택'); await p.sees({ css: '#mpk' }); await p.calm(1200, 1); };
const 칸 = (p) => p.run(() => [...document.querySelectorAll('.rtbox .end')].map((e) => e.tagName === 'INPUT' || e.querySelector('input') ? '찾는 중' : e.innerText.trim()));
export default function (add) {
  add('지도에서 선택', { phone: 폰(), seed }, [
    ['B1145', '지도를 움직여 핀이 가리키는 자리를 도착지로 고름', async (p) => {
      await 열기(p); await p.sees('도착지 선택'); const a = await 끝(p); near(a[2], 187, 2, '핀의 가로'); ok(!await p.has('#bar') && !await p.has('#tabbar'), '검색창이나 탭 바가 남아 있음');
      await p.drag(240, 420, 120, 330, 300); await p.calm(1500, 1); await wait(700); const b = await 끝(p); ok(Math.abs(a[0] - b[0]) > 1e-4, '지도를 밀어도 핀이 가리키는 자리가 그대로임');
      const q = await p.run(() => window.__a[window.__a.length - 1]); near(q[0] * 1e5, b[0] * 1e5, 8, '주소를 물은 경도'); near(q[1] * 1e5, b[1] * 1e5, 8, '주소를 물은 위도'); same(await p.text('.mpkad'), '서울 강남구 예시로 ' + Math.round(q[0] * 1e4 % 1e4), '카드의 주소'); await p.look();
      await p.tap('도착지로 정하기'); await p.gone({ css: '#mpk' }); await p.sees({ css: '.rtpin.en' }, { ms: 8000 }); await p.calm(2000, 1); await wait(900); const c = await 끝(p, '.rtpin.en'); near(c[0] * 1e5, b[0] * 1e5, 12, '도착 핀의 경도'); near(c[1] * 1e5, b[1] * 1e5, 12, '도착 핀의 위도'); await p.look();
    }, { 길이: 40000 }],
    ['B1145', '지도에서 고르다 뒤로 가면 길찾기 화면으로 돌아가고 칸은 그대로임', async (p) => {
      await p.home(); await 열기(p); await p.back(); await p.gone({ css: '#mpk' }); await p.sees('경유지 추가'); ok((await 칸(p))[1] === '도착지 검색', '도착 칸이 바뀜 ' + JSON.stringify(await 칸(p))); await p.back(); await p.sees({ css: '#tabbar' });
    }, { 길이: 30000 }],
    ['B1145', '지도를 누르면 그 자리로 핀이 가고, 꾹 눌러도 출발 도착 말풍선이 안 뜸', async (p) => {
      await p.home(); await 열기(p); const at = await p.run(() => { const l = cafeMap.unproject([110, 250]); return [l.lng, l.lat]; }); await p.tapAt(110, 250); await p.calm(1500, 1); await wait(500); const b = await 끝(p); near(b[0] * 1e5, at[0] * 1e5, 6, '핀의 경도'); near(b[1] * 1e5, at[1] * 1e5, 6, '핀의 위도'); ok(!await p.has({ css: '#nsheet' }), '카드가 열림');
      await p.hold(110, 250, 750); ok(!await p.has({ css: '.lppin' }), '말풍선이 뜸'); await p.home();
    }, { 길이: 30000 }],
    ['B1145', '출발지를 지도에서 고르면 출발 칸에 주소가 들어가고 도착 칸을 찾게 됨', async (p) => {
      await p.home(); await 열기(p, '.rtbox .end.from'); await p.sees('출발지 선택'); await p.sees({ css: '#mpkpin .rtpin.st' }); await p.drag(200, 400, 260, 330, 300); await p.calm(1500, 1); await wait(700); const t = await p.text('.mpkad'); ok(/예시로/.test(t), '주소가 아님 ' + t); await p.tap('출발지로 정하기'); await p.sees('경유지 추가'); await wait(400); const k = await 칸(p); same(k[0], t, '출발 칸'); same(k[1], '찾는 중', '도착 칸'); await p.home();
    }, { 길이: 30000 }],
    ['B1145', '경유지 칸도 지도에서 고를 수 있음', async (p) => {
      await p.home(); await p.tap('[data-tab=route]'); await p.calm(900); await 주소(p); await p.tap('경유지 추가'); await wait(300); await p.tap('지도에서 선택'); await p.sees('경유지 선택'); await p.sees({ css: '#mpkpin .rtpin.vi' }); await p.calm(1200, 1); await wait(700); const t = await p.text('.mpkad'); await p.tap('경유지로 정하기'); await p.sees('경유지 추가'); await wait(400); const k = await 칸(p); same(k[1].replace(/^\d+\s+/, ''), t, '경유 칸'); await p.home();
    }, { 길이: 30000 }],
  ]);
  for (const [n, o] of [['컴퓨터', { phone: 'pc', w: 1366, h: 768 }], ['태블릿', { w: 820, h: 1180 }]]) add('지도에서 선택, ' + n, { phone: 폰(o), seed, 전체: true }, [
    ['B1145', n + '에서는 길찾기 판을 둔 채 지도 가운데 핀으로 고름', async (p) => {
      await 열기(p); const r = await p.run(() => { const f = (s) => { const e = document.querySelector(s).getBoundingClientRect(); return [e.left, e.top, e.right, e.bottom]; }; return [f('#panel'), f('#mpk'), innerHeight]; }); ok(r[1][0] >= r[0][2] || r[1][1] >= r[0][3], '카드가 길찾기 판과 겹침 ' + JSON.stringify(r)); ok(r[1][3] <= r[2], '카드가 화면 밖');
      const a = await 끝(p); near(a[2], (r[1][0] + r[1][2]) / 2, 2, '핀의 가로'); await p.look(); await p.tap('도착지로 정하기'); await p.gone({ css: '#mpk' }); await p.sees({ css: '.rtpin.en' }, { ms: 8000 }); await p.calm(2000, 1); await wait(900); const c = await 끝(p, '.rtpin.en'); near(c[0] * 1e5, a[0] * 1e5, 12, '도착 핀의 경도');
    }, { 길이: 40000 }],
  ]);
}

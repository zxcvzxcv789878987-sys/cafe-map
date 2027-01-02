// 나침반의 자리(B1155)와 카페 카드의 로드뷰(B1156). 로드뷰는 카카오 대신 색칠한 칸으로 흉내 낸다.
import { ok, same, near, openCafe, search, route, wait, 사람 } from '../틀/손.mjs';
const { ME, PAL, SPOT, phone, people } = 사람;
const 기울임 = async (p) => { await p.run('(cafeMap.easeTo({bearing:40,duration:300}),0)'); await wait(900); };
// 나침반의 위쪽 자리와, 그 한가운데를 누르면 나침반이 맞는지
const 나침반 = (p) => p.run(() => { const n = document.getElementById('north'), r = n.getBoundingClientRect(); return [n.hidden ? null : Math.round(r.top), n.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))]; });
const 노선 = async (p) => { await search(p, '강남역', /정류장 번호/); await p.tap(/^146/, { in: '#nsheet' }); await p.tap('지도로 노선보기', { ms: 6000 }); await p.sees({ css: '#rbar' }, { ms: 6000 }); await p.calm(2500, 1); };
// 카카오 로드뷰 흉내. 만든 수(__rv), 고른 카페에 로드뷰가 있는지(__rvNo)
const 흉내 = (p) => p.run(async () => {
  for (let i = 0; i < 60 && !(window.kakao && kakao.maps && kakao.maps.RoadviewClient); i++) await new Promise((r) => setTimeout(r, 100));
  const K = kakao.maps; window.__rv = 0; const on = new Map();
  K.RoadviewClient = function () {}; K.RoadviewClient.prototype.getNearestPanoId = (a, b, f) => { window.__rvAsk = 1; setTimeout(() => { window.__rvGot = 1; f(window.__rvNo ? null : 77); }, window.__rvMs || 30); };
  K.Roadview = function (b) { window.__rv++; this.b = b; const d = document.createElement('div'); d.className = '__pano'; d.style.cssText = 'position:absolute;inset:0;background:#7ac'; b.appendChild(d); };
  K.Roadview.prototype = { setPanoId() { setTimeout(() => (on.get(this) || []).forEach((f) => f()), 250); }, setViewpoint() {}, getViewpoint: () => ({ pan: 0, tilt: 0, zoom: 0 }), getPosition: () => new K.LatLng(37.5, 127), relayout() {} };
  K.event = { addListener(o, n, f) { if (n === 'init') on.set(o, [...(on.get(o) || []), f]); } };
});
// 블로그와 유튜브에 사진이 하나도 없는 카페로 만든다
const 사진없음 = (p) => p.answer('/blog', () => ({ p: [] }));
const 칸 = (p) => p.run(() => { const w = document.querySelector('#panel .orv'); return { 칸: !!w, 기다림: !!w && w.classList.contains('wait'), 그림: !!document.querySelector('#panel .orv .__pano'), 로고: !!document.querySelector('#panel .onoph'), 만든: window.__rv }; });
const 뜸 = async (p, 말, ms) => { let a; for (const t = Date.now(); Date.now() - t < ms;) { a = await 칸(p); if (a.칸 && !a.기다림 && a.그림 || a.로고) break; await wait(60); } ok(a.칸 && !a.기다림 && a.그림, 말 + ' 로드뷰가 보이지 않음 ' + JSON.stringify(a)); return a; };
export default function (add) {
  const seed = (db, now) => people(db, now, ME, PAL), ph = (o = {}) => ({ ...phone(ME, SPOT.판교, { store: { 'cafemap.rtLast': 'transit' } }), w: 375, h: 812, ...o });
  add('나침반의 자리', { phone: ph(), seed }, [
    ['B1155', '지도로 노선보기의 나침반이 보통 지도와 같은 자리에 있음', async (p) => {
      await 기울임(p); const [y0] = await 나침반(p); ok(y0 > 100, '보통 지도의 나침반 자리 ' + y0); await 노선(p); await 기울임(p); const [y, 눌림] = await 나침반(p); near(y, y0, 1, '노선보기의 나침반 자리'); ok(눌림, '나침반이 다른 것에 가림'); await p.look();
      await p.tap({ css: '#rbar .rbx' }); await p.gone({ css: '#rbar' }); await 기울임(p); near((await 나침반(p))[0], y0, 1, '노선을 닫은 뒤의 나침반 자리');
    }, { 길이: 40000 }],
  ]);
  add('나침반의 자리, 길찾기', { phone: ph(), seed, 전체: true }, [
    ['B1155', '도보 길의 나침반이 맨 위 카드 아래에 있고, 지도만 보면 보통 지도와 같은 자리로 돌아감', async (p) => {
      await 기울임(p); const [y0] = await 나침반(p); await route(p, '강남역', '도보'); await 기울임(p); const [y, 눌림] = await 나침반(p), t = await p.rect('#rttop'); ok(y >= t.y + t.h && 눌림, '나침반이 맨 위 카드에 가림 ' + y + ' ' + (t.y + t.h)); await p.look();
      await p.tapAt(200, 330); await wait(900); const [z, 눌림2] = await 나침반(p); near(z, y0, 1, '지도만 볼 때의 나침반 자리'); ok(눌림2, '나침반이 가림'); await p.look();
    }, { 길이: 40000 }],
    ['B1155', '고른 대중교통 길의 나침반이 보통 지도와 같은 자리에 있음', async (p) => {
      await 기울임(p); const [y0] = await 나침반(p); await route(p, '강남역'); await p.tap(/9404/, { in: '.trlist' }); await p.calm(2000); await 기울임(p); const [y, 눌림] = await 나침반(p); near(y, y0, 1, '고른 길의 나침반 자리'); ok(눌림, '나침반이 가림'); await p.look();
    }, { 길이: 40000 }],
  ]);
  add('카페 카드의 로드뷰', { phone: { ...phone(ME, SPOT.강남), w: 375, h: 812 }, seed }, [
    ['B1156', '사진 없는 카페의 카드를 닫았다가 다시 열면 로드뷰가 바로 보이고 새로 받지 않음', async (p) => {
      await 흉내(p); 사진없음(p); const n = await openCafe(p); const a = await 뜸(p, '처음 연 카드에', 5000); same(a.만든, 1, '만든 로드뷰 수'); await p.look(); await p.back(); await p.calm(2000, 1);
      await openCafe(p, n); const b = await 뜸(p, '다시 연 카드에', 900); same(b.만든, 1, '다시 열 때까지 만든 로드뷰 수');
      same(await p.run('getComputedStyle(document.querySelector("#panel .orvbig")).backgroundColor'), 'rgba(20, 23, 28, 0.66)', '크게 보기 버튼의 바탕(B1348)'); await p.tap('로드뷰 크게 보기'); await p.sees({ css: '#rvbig .__pano' }); await p.look(); await p.back1({ css: '#panel h1.hcopy' }); ok(!await p.has({ css: '#rvbig' }), '크게 보기가 안 닫힘'); const c = await 뜸(p, '크게 보기를 닫은 카드에', 900); same(c.만든, 1, '크게 볼 때까지 만든 로드뷰 수');
    }, { 길이: 40000 }],
  ]);
  add('카페 카드를 잡고 있을 때의 로드뷰', { phone: { ...phone(ME, SPOT.강남), w: 375, h: 812 }, seed, 전체: true }, [
    ['B1156', '유튜브 답을 기다리는 동안 로드뷰를 받아 두고, 손가락이 카드에 닿아 있는 동안에는 만들지 않음', async (p) => {
      await 흉내(p); 사진없음(p); await p.run(() => { window.__rvMs = 2600; const F = window.fetch; window.fetch = function (u, o) { const a = String(u && u.url || u); return /\/blog\?.*v=yt/.test(a) ? new Promise((r) => setTimeout(r, 9000)).then(() => F.call(window, u, o)) : F.apply(window, arguments); }; });
      await openCafe(p); const h = await p.rect('#panel h1.hcopy'); await p.until('window.__rvAsk', 3000, '로드뷰 자리를 찾지 않음'); same((await 칸(p)).만든, 0, '자리를 알기 전에 만든 로드뷰 수');
      await p.touch('touchStart', [[h.x + 5, h.y + h.h / 2]]); try { await p.until('window.__rvGot', 6000, '로드뷰 자리의 답이 안 옴'); await wait(400); same((await 칸(p)).만든, 0, '손가락이 닿아 있는 동안 만든 로드뷰 수'); } finally { await p.touch('touchEnd', []); }
      await p.until('window.__rv === 1', 2000, '손가락을 뗀 뒤에도 로드뷰를 만들지 않음'); await 뜸(p, '손가락을 뗀 카드에', 3000);
    }, { 길이: 40000 }],
  ]);
  add('로드뷰가 없는 카페', { phone: { ...phone(ME, SPOT.강남), w: 375, h: 812 }, seed, 전체: true }, [
    ['B1156', '근처에 로드뷰가 없는 카페는 회색 칸이 남지 않고 로고가 나옴', async (p) => {
      await 흉내(p); 사진없음(p); await p.run('window.__rvNo=1'); await openCafe(p); await p.sees({ css: '#panel .onoph' }, { ms: 4000, what: '로고가 안 나옴' }); ok(!(await 칸(p)).칸, '로드뷰 칸이 남음'); await p.look();
    }, { 길이: 30000 }],
  ]);
}

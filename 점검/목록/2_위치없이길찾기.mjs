// 위치를 받지 못할 때의 길찾기(B1204)
import { ok, same, openCafe, search, sharing, wait, 사람 } from '../틀/손.mjs';
const { ME, PAL, SPOT, phone, people } = 사람;
// 위치를 한 번도 받은 적 없는 폰. 앱: 앱 껍데기
const 폰 = (앱) => phone(ME, SPOT.강남, { store: { 'cafemap.lastMe': null, 'cafemap.locOk': null, ...(앱 ? { 'cafemap.shell': 2 } : {}) }, o: { geo: { mode: 'mute', at: SPOT.강남, acc: 12 } } });
const seed = (db, now) => people(db, now, ME);
const 카드 = async (p) => { await p.run((q) => { cafeMap.jumpTo({ center: q, zoom: 16.5 }); }, SPOT.강남); await p.calm(2500, 1); return openCafe(p); };
// 위치가 답하는 방식(deny 거부, late 시간 초과, mute 답 없음)과 걸리는 시간, 폰이 답하는 권한. 그때부터 위치를 몇 번 물었는지 센다
const 위치 = (p, mode, ms, st) => p.run((q) => { __geo.mode = q[0]; __geo.wait = q[1]; window.__n = 0; if (q[2]) navigator.permissions.query = () => Promise.resolve({ state: q[2], addEventListener() {}, removeEventListener() {} }); const g = Geolocation.prototype.getCurrentPosition; Geolocation.prototype.getCurrentPosition = function (a, b, c) { __n++; return g.call(this, a, b, c); }; }, [mode, ms, st]);
// 출발지 칸은 비어 글자를 칠 수 있고, 도착지는 채워져 있고, 알림이 두 칸을 가리지 않음
const 고르기 = async (p, 도착, w, ms = 4200) => {
  await p.sees('위치를 받지 못했어요. 출발지를 골라 주세요', { ms }); await p.sees({ css: '.rtbox .from #rtq' }); await p.gone({ css: '#waitov' }, { ms: 1500, what: w + ': 알린 뒤에도 기다리는 화면이 남음' }); await wait(400);
  const v = await p.run(() => { const t = document.getElementById('toast').getBoundingClientRect(), b = document.querySelector('.rtbox').getBoundingClientRect(), a = document.querySelector('.rtacts').getBoundingClientRect(); return { 도착: (document.querySelector('.rtbox .to .n') || {}).textContent, 값: document.getElementById('rtq').value, 커서: document.activeElement.id, 틈: Math.round(t.top - Math.max(b.bottom, a.bottom)), n: window.__n }; });
  same(v.도착, 도착, w + ': 도착지 칸'); same(v.값, '', w + ': 출발지 칸'); same(v.커서, 'rtq', w + ': 커서가 있는 칸'); ok(v.틈 >= 0, w + ': 알림이 칸을 가림 ' + v.틈 + 'px'); same(v.n, 1, w + ': 위치를 물은 횟수');
};
export default function (add) {
  const 약속 = { n: '판교역', a: SPOT.판교[1], o: SPOT.판교[0] };
  add('위치를 못 받은 길찾기', { phone: 폰(), seed: (db, now) => { people(db, now, ME, PAL); sharing(db, now, ME, PAL, { at: SPOT.판교, d: 약속 }); } }, [
    ['B1204', '위치를 받지 못하면 카페 카드와 약속 장소의 길찾기가 위치를 다시 묻지 않고 출발지를 고르게 함', async (p) => {
      await p.calm(3000, 1); await p.tap('.frmapbtn'); await p.tap(/약속 장소/, { in: '#xinfo' }); await 위치(p, 'late', 2500); await p.tap('길찾기', { in: '#xinfo' }); await 고르기(p, '판교역', '약속 장소');
      await p.go(''); const n = await 카드(p); await 위치(p, 'late', 2500); await p.tap('도착', { in: '#panel' }); await 고르기(p, n, '카페 카드'); await p.look();
      await p.type('서울역', '#rtq'); await p.tap(/^서울역/, { in: '#panel' }); await p.sees({ css: '#rttop' }, { ms: 9000 });
    }, { 길이: 60000, 전체: true }],
  ]);
  add('위치를 거부한 길찾기', { phone: 폰(), seed }, [
    ['B1204', '위치를 거부한 채 역 창과 길찾기 탭에서 도착지를 고르면 출발지를 고르게 하고, 내 위치 아이콘을 누르면 켜는 법이 뜸', async (p) => {
      await p.go(''); await search(p, '강남역', /호선/); await p.sees({ css: '#nsheet.on' }); await p.calm(3000, 1); await 위치(p, 'deny', 20); await p.tap('도착', { in: '#nsheet' }); await 고르기(p, '강남역', '역 창');
      await p.go(''); await 위치(p, 'deny', 20); await p.tap('[data-tab=route]'); await p.tap('도착지 검색'); await p.type('서울역', '#rtq'); await p.calm(900); await p.run('window.__n = 0'); await p.tap(/^서울역/, { in: '#panel' }); await 고르기(p, '서울역', '길찾기 탭');
      const 아이콘 = { css: '.rtbox .endw:first-child .vme' };
      await p.tap(아이콘); await p.sees('위치가 막혀 있어요', { ms: 4000 }); await p.look(); await p.run(() => document.getElementById('xinfo').remove());
      await p.run((q) => { __geo.mode = 'ok'; __geo.at = q; }, SPOT.강남); await p.tap(아이콘); await p.sees({ css: '#rttop' }, { ms: 9000 });
    }, { 길이: 60000, 전체: true }],
  ]);
  add('앱에서 위치 권한이 꺼진 길찾기', { phone: 폰(true), seed, 전체: true }, [
    ['B1204', '앱의 위치 권한이 꺼져 답이 없어도 길찾기가 끝없이 기다리지 않음', async (p) => {
      const n = await 카드(p); await 위치(p, 'mute', 20, 'denied'); await p.tap('도착', { in: '#panel' }); await 고르기(p, n, '답 없음', 13000);
      await p.tap({ css: '.rtbox .endw:first-child .vme' }); await p.sees('위치가 막혀 있어요', { ms: 13000 });
    }, { 길이: 60000 }],
  ]);
  add('앱에서 위치가 허용인데 답이 없는 길찾기', { phone: 폰(true), seed, 전체: true }, [
    ['B1204', '위치가 허용인데 답이 없으면 길찾기가 15초 뒤에 출발지를 고르게 함', async (p) => {
      const n = await 카드(p); await 위치(p, 'mute', 20, 'granted'); await p.tap('도착', { in: '#panel' }); await 고르기(p, n, '허용인데 답 없음', 18000);
    }, { 길이: 60000 }],
  ]);
}

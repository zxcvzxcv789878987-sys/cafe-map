// 위치를 받지 못할 때의 길찾기(B1204)
import { ok, same, openCafe, sharing, wait, 사람 } from '../틀/손.mjs';
const { ME, PAL, SPOT, phone, people } = 사람;
// 위치를 한 번도 받은 적 없는 폰. 앱: 앱 껍데기
const 폰 = (앱) => phone(ME, SPOT.강남, { store: { 'cafemap.lastMe': null, 'cafemap.locOk': null, ...(앱 ? { 'cafemap.shell': 2 } : {}) }, o: { geo: { mode: 'mute', at: SPOT.강남, acc: 12 } } });
const seed = (db, now) => people(db, now, ME);
const 카드 = async (p) => { await p.run((q) => { cafeMap.jumpTo({ center: q, zoom: 16.5 }); }, SPOT.강남); await p.calm(2500, 1); await openCafe(p); };
// 위치가 답하는 방식(late 시간 초과, mute 답 없음)과 걸리는 시간, 폰이 답하는 권한. 그때부터 위치를 몇 번 물었는지 센다
const 위치 = (p, mode, ms, st) => p.run((q) => { __geo.mode = q[0]; __geo.wait = q[1]; window.__n = 0; if (q[2]) navigator.permissions.query = () => Promise.resolve({ state: q[2], addEventListener() {}, removeEventListener() {} }); const g = Geolocation.prototype.getCurrentPosition; Geolocation.prototype.getCurrentPosition = function (a, b, c) { __n++; return g.call(this, a, b, c); }; }, [mode, ms, st]);
const 끝남 = async (p, w) => { await p.gone({ css: '#waitov' }, { ms: 1500, what: w + ': 알린 뒤에도 기다리는 화면이 남음' }); same(await p.run('window.__n'), 1, w + ': 위치를 물은 횟수'); };
export default function (add) {
  add('위치를 못 받은 길찾기', { phone: 폰(), seed: (db, now) => { people(db, now, ME, PAL); sharing(db, now, ME, PAL, { at: SPOT.판교, d: { n: '판교역', a: SPOT.판교[1], o: SPOT.판교[0] } }); } }, [
    ['B1204', '위치를 받지 못하면 카페 카드와 약속 장소의 길찾기가 위치를 다시 묻지 않고 바로 알림', async (p) => {
      await p.calm(3000, 1); await p.tap('.frmapbtn'); await p.tap(/약속 장소/, { in: '#xinfo' }); await 위치(p, 'late', 2500); await p.tap('길찾기', { in: '#xinfo' }); await p.sees('위치를 받지 못했어요', { ms: 4200 }); await 끝남(p, '약속 장소');
      await p.go(''); await 카드(p); await 위치(p, 'late', 2500); await p.tap('도착', { in: '#panel' }); await p.sees('위치를 받지 못했어요', { ms: 4200 }); await 끝남(p, '카페 카드'); await p.look();
    }, { 길이: 50000, 전체: true }],
  ]);
  add('앱에서 위치 권한이 꺼진 길찾기', { phone: 폰(true), seed, 전체: true }, [
    ['B1204', '앱의 위치 권한이 꺼져 있으면 길찾기가 끝없이 기다리지 않고 위치 켜는 법이 뜸', async (p) => {
      await 카드(p); await 위치(p, 'mute', 20, 'denied'); await p.tap('도착', { in: '#panel' }); await p.sees('위치가 막혀 있어요', { ms: 13000 }); await 끝남(p, '답 없음'); await p.look();
      await p.go(''); await 카드(p); await 위치(p, 'late', 600, 'denied'); await p.tap('도착', { in: '#panel' }); await p.sees('위치가 막혀 있어요', { ms: 3000 }); await 끝남(p, '시간 초과로 답함');
      await p.go(''); await 카드(p); await 위치(p, 'mute', 20, 'granted'); await p.tap('도착', { in: '#panel' }); await p.sees('폰이 지금 위치를 찾지 못했어요', { ms: 18000 }); await 끝남(p, '허용인데 답 없음');
    }, { 길이: 80000 }],
  ]);
}

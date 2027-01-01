// 글꼴이 늦게 온 때 지도의 역 노선 이름표(B1208)
import { ok, same, settings, wait, 사람 } from '../틀/손.mjs';
const { ME, SPOT, phone, people } = 사람;
const 이름표 = 'st:3.EF7C1C|수인분당.F5A200', 도곡 = [127.0555, 37.4910];
const 폭 = (p) => p.run((i) => { const m = cafeMap.getImage(i); return m ? m.data.width : 0; }, 이름표);
// Pretendard로 재면 나와야 하는 폭: 번호 칸 17, 이름 칸(글자와 좌우 8), 사이와 테두리 4.5. 두 배로 그린다
const 제폭 = (p) => p.run(() => { const g = document.createElement('canvas').getContext('2d'); g.font = '800 8.6px "Pretendard Variable"'; return Math.ceil(2 * (17 + 8 + 4.5 + Math.ceil(g.measureText('수인분당').width))); });
const 글꼴 = (p, off) => p.run((off) => { [...document.querySelectorAll('link')].filter((l) => /pretendard/.test(l.href)).forEach((l) => { l.disabled = off; }); }, off), 글꼴끔 = (p) => 글꼴(p, true);
const 글꼴옴 = async (p) => { await 글꼴(p, false); await wait(300); await p.run('window.__go = 1'); await p.run(() => document.fonts.load('800 9px "Pretendard Variable"', '수인분당').then((f) => f.length)); };
const 지도 = async (p) => { await p.run((q) => { cafeMap.jumpTo({ center: q, zoom: 14 }); }, 도곡); await p.until((i) => cafeMap.hasImage(i), 8000, '수인분당선 이름표가 지도에 없음', 이름표); await p.calm(2000, 1); };
export default function (add) {
  const 폰 = () => ({ phone: phone(ME, SPOT.강남), seed: (db, now) => people(db, now, ME) });
  add('글꼴이 늦게 온 역 이름표', 폰(), [
    ['B1208', '글꼴이 오기 전에 그린 역 노선 이름표가 글꼴이 온 뒤 제 폭으로 바뀜', async (p) => {
      // 앱은 켜지고 2.5초 넘게 지나 글꼴을 미리 받는다(document.fonts.load). 이름표를 글꼴 없이 그릴 때까지 그 일을 붙잡아 둔다
      await p.before(() => { window.__held = []; const L = FontFaceSet.prototype.load; FontFaceSet.prototype.load = function (...a) { return window.__go ? L.apply(this, a) : new Promise((ok) => __held.push(() => ok(L.apply(this, a)))); }; });
      await p.go(''); await p.calm(2000, 1); await 글꼴끔(p); await 지도(p); const a = await 폭(p); await 글꼴옴(p); const b = await 제폭(p); ok(a !== b, '글꼴이 없는데도 폭이 같아 점검이 되지 않음 ' + a);
      await p.run(() => { __held.splice(0).forEach((f) => f()); }); for (let k = 0; k < 100 && await 폭(p) !== b; k++) await wait(100); same(await 폭(p), b, '글꼴이 온 뒤 이름표의 폭'); await p.look();
    }, { 길이: 40000 }],
  ]);
  add('지도 모양을 받는 중에 온 글꼴', 폰(), [
    ['B1304', '지도 모양을 받는 중에 글꼴이 와도 오류가 없고, 다 받으면 역 이름표가 제 폭으로 바뀜', async (p) => {
      await p.before(() => { window.__held = []; window.__bad = []; addEventListener('unhandledrejection', (e) => __bad.push(String(e.reason && e.reason.message || e.reason))); const L = FontFaceSet.prototype.load; FontFaceSet.prototype.load = function (...a) { return window.__go ? L.apply(this, a) : new Promise((ok) => __held.push(() => ok(L.apply(this, a)))); }; });
      await p.go(''); await p.calm(2000, 1); await 글꼴끔(p); await 지도(p); await p.until('window.__held.length > 0', 20000, '글꼴 미리 받기가 시작되지 않음'); const a = await 폭(p); await 글꼴옴(p); const b = await 제폭(p); ok(a !== b, '글꼴이 없는데도 폭이 같아 점검이 되지 않음 ' + a);
      await p.run(() => { cafeMap.style._loaded = false; __held.splice(0).forEach((f) => f()); }); await wait(1500); same(await p.run('__bad.join()'), '', '받는 중에 난 오류');
      await p.run(() => { cafeMap.style._loaded = true; cafeMap.fire('style.load'); }); for (let k = 0; k < 50 && await 폭(p) !== b; k++) await wait(100); same(await 폭(p), b, '지도 모양을 다 받은 뒤 이름표의 폭');
    }, { 길이: 40000, 전체: true }],
  ]);
  add('글꼴이 온 뒤 어둡게로 바꾼 역 이름표', 폰(), [
    ['B1208', '이름표를 그린 뒤 글꼴이 와도 어둡게로 바꾸면 지도 오류 없이 제 폭으로 바뀜', async (p) => {
      await p.go(''); await p.calm(2000, 1); await 글꼴끔(p); await 지도(p); const a = await 폭(p); await 글꼴옴(p); const b = await 제폭(p); ok(a !== b, '글꼴이 없는데도 폭이 같아 점검이 되지 않음 ' + a);
      await settings(p); await p.tap('어둡게', { in: '#panel' }); await wait(900); same(await 폭(p), b, '어둡게로 바꾼 뒤 이름표의 폭'); await p.tap('밝게', { in: '#panel' }); await wait(500); same(await 폭(p), b, '밝게로 바꾼 뒤 이름표의 폭');
    }, { 길이: 40000 }],
  ]);
}

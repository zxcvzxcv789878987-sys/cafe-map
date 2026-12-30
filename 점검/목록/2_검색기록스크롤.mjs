// 지도 검색과 길찾기 첫 화면에서 내 장소는 그대로 있고 검색 기록만 넘어감(B1271). 스크롤 소리도 기록 한 줄에 한 번
import { ok, same, near, settings, wait, 사람 } from '../틀/손.mjs';
const { ME, SPOT, phone, people } = 사람;
const 기록 = Array.from({ length: 24 }, (_, i) => '예시 검색 ' + (i + 1)), 길 = Array.from({ length: 20 }, (_, i) => ({ f: { me: true }, t: { name: '예시 도착 ' + (i + 1), lat: 37.4 + i / 100, lng: 127.02 }, at: 1e12 + i }));
const store = { 'cafemap.recentQ': 기록, 'cafemap.recentRt': 길 }, seed = (db, now) => people(db, now, ME);
const 재기 = (p) => p.run(() => { const q = (s) => document.querySelector('#panel ' + s), t = (e) => Math.round(e.getBoundingClientRect().top), r = q('.recl'), s = q('.scroll'); return { 장소: t(q('.myp')), 머리: t([...document.querySelectorAll('#panel .ssec')].find((e) => /검색 기록/.test(e.textContent))), 내림: Math.round(r.scrollTop), 남음: r.scrollHeight - r.clientHeight, 판: s.scrollHeight - s.clientHeight, 높이: r.clientHeight, 끝: Math.round(r.getBoundingClientRect().bottom), H: innerHeight }; });
const 열기 = async (p, k) => { await p.go(''); await p.tap(k === '검색' ? '#q' : '[data-tab=route]'); await p.sees({ css: '#panel .grow' }); await p.calm(1000); };
export default function (add) {
  add('내 장소와 검색 기록', { phone: phone(ME, SPOT.강남, { store }), seed }, [
    ['B1271', '지도 검색과 길찾기에서 검색 기록을 넘겨도 내 장소는 제자리이고, 한 줄에 한 번 소리가 나고, 하나 지워도 보던 자리', async (p) => {
      await settings(p); await p.tap('스크롤 소리', { in: '#panel' });
      for (const k of ['검색', '길찾기']) {
        await 열기(p, k); await p.run(() => { window.__틱 = 0; const f = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (t) { window.__틱++; return f.call(this, t); }; });
        const a = await 재기(p); await p.drag(188, 640, 188, 620, 120); await wait(400); await p.run('window.__틱=0'); const m = await 재기(p); await p.drag(188, 680, 188, 460, 800, { stay: 200 }); await wait(900); const b = await 재기(p), n = await p.run('window.__틱');
        ok(b.내림 > m.내림 + 90, k + ' 기록이 넘어가지 않음 ' + JSON.stringify(b)); same(b.장소 + "," + b.머리, a.장소 + "," + a.머리, k + '의 내 장소와 검색 기록 글자 자리'); near(n, (b.내림 - m.내림) / 48, 1.2, k + ' 기록에서 난 틱 수'); await p.look();
        await p.run(() => { const r = document.querySelector('#panel .recl'), y = r.getBoundingClientRect(); [...r.children].find((e) => e.getBoundingClientRect().top > y.top + 60).querySelector('.grx').click(); }); await wait(300); near((await 재기(p)).내림, b.내림, 2, k + ' 기록 하나를 지운 뒤 보던 자리');
      }
    }, { 전체: true, 길이: 60000 }],
    ['B1271', '낮은 화면에서도 마지막 검색 기록까지 내려갈 수 있음', async (p) => {
      for (const k of ['검색', '길찾기']) { await p.size(420, 375); await 열기(p, k); const a = await 재기(p); ok(a.높이 >= 140, k + ' 기록 칸이 너무 낮음 ' + a.높이); await p.run(() => { const s = document.querySelector('#panel .scroll'), r = document.querySelector('#panel .recl'); r.scrollTop = 1e5; s.scrollTop = 1e5; }); await wait(300); const z = await p.run(() => { const b = document.querySelector('#panel .grow:last-child').getBoundingClientRect(), t = document.querySelector('#tabbar'), q = t && t.offsetHeight && getComputedStyle(t).opacity > .5 ? t.getBoundingClientRect().top : innerHeight; return [Math.round(b.bottom), Math.round(q)]; }); ok(z[0] <= z[1], k + '의 마지막 기록이 가려짐 ' + z); await p.look(); }
    }, { 전체: true, 길이: 40000 }],
  ]);
  add('컴퓨터의 검색 기록', { phone: { ...phone(ME, SPOT.강남, { store }), phone: 'pc', w: 1366, h: 768 }, seed, 전체: true }, [
    ['B1271', '컴퓨터에서도 검색 기록만 넘어가고 마지막 줄이 창 안에 있음', async (p) => { for (const k of ['검색', '길찾기']) { await 열기(p, k); const a = await 재기(p); ok(a.남음 > 100 && a.판 <= 1, k + ' 기록 말고 판이 넘어감 ' + JSON.stringify(a)); ok(a.끝 <= a.H, k + ' 기록 칸이 창 아래로 나감 ' + a.끝); await p.look(); } }],
  ]);
}

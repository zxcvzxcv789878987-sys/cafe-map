// 스크롤 소리(B1249): 한 줄이 지나갈 때 틱 한 번. 이 화면 N곳, 검색 결과, 시각을 고르는 휠에서 나고 처음에는 꺼져 있다
import { ok, same, route, settings, wait, 사람 } from '../틀/손.mjs';
const { ME, SPOT, phone, people } = 사람;
const 세기 = (p) => p.run(() => { if (!window.__틱) { window.__틱 = { n: 0, max: 0 }; const f = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (t) { window.__틱.n++; return f.call(this, t); }; } window.__틱.n = 0; });
const 틱0 = (p) => p.run('window.__틱 ? window.__틱.n : 0');
const 켜짐 = (p) => p.run('[...document.querySelectorAll("#panel .switch")].find(function(l){return l.textContent==="스크롤 소리"}).querySelector("input").checked');
const 틱 = (p) => p.run('window.__틱.n');
// 손가락으로 천천히 밀고, 멈춘 뒤 지나간 줄 수와 틱 수를 견준다
const 넘김 = async (p, css, 줄, 거리, 이름) => {
  const g = await p.run((s) => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.left + r.width / 2, y: Math.max(r.top, 0) + Math.min(r.height, innerHeight - Math.max(r.top, 0)) * .7 }; }, css);
  const 위 = () => p.run((a) => { const t = document.querySelector(a[0]), y = t.getBoundingClientRect().top - t.scrollTop, s = t.scrollTop; const T = [...t.querySelectorAll(a[1])].filter((r) => r.offsetHeight).map((r) => r.getBoundingClientRect().top - y); return { s, n: T.filter((v) => v - T[0] <= s + a[2]).length }; }, [css, 줄, /atcol/.test(css) ? 20 : 0]);
  await p.drag(g.x, g.y, g.x, g.y - 20, 120); await wait(500); await 세기(p); const a = await 위(); await p.drag(g.x, g.y, g.x, g.y - 거리, 900, { stay: 200 }); await wait(1200); const b = await 위(), n = await 틱(p);
  return { 줄: Math.abs(b.n - a.n), 틱: n, 밀림: Math.round(b.s - a.s), 이름 };
};
const 같음 = (r) => { ok(r.줄 >= 2, r.이름 + '을 밀어도 줄이 지나가지 않아 재지 못함 ' + JSON.stringify(r)); ok(Math.abs(r.틱 - r.줄) <= 1, r.이름 + '에서 지나간 줄은 ' + r.줄 + '개인데 틱은 ' + r.틱 + '번'); };
export default function (add) {
  add('스크롤 소리', { phone: phone(ME, SPOT.판교, { store: { 'cafemap.rtLast': 'transit' } }), seed: (db, now) => people(db, now, ME) }, [
    ['B1249', '스크롤 소리는 처음에 꺼져 있고, 켜면 이 화면 목록과 검색 결과에서 한 줄에 한 번 남', async (p) => {
      await p.tap('#count'); await p.sees({ css: '#panel .hrow' }); await p.calm(1200); const c0 = await 넘김(p, '#panel .scroll', '.row', 260, '이 화면 목록'); ok(c0.줄 >= 2, '목록이 밀리지 않음 ' + JSON.stringify(c0)); same(c0.틱, 0, '꺼져 있을 때 틱');
      await p.go(''); await settings(p); await p.tap('스크롤 소리', { in: '#panel' }); await p.look(); same(await 켜짐(p), true, '켠 스위치');
      await p.go(''); await p.tap('#count'); await p.sees({ css: '#panel .hrow' }); await p.calm(1200); 같음(await 넘김(p, '#panel .scroll', '.row', 260, '이 화면 목록'));
      await p.go(''); await p.tap('#q'); await p.type('카페', '#q'); await p.sees({ css: '#panel .row' }); await p.calm(2000); await p.tap('더 보기', { in: '#panel' }); await p.calm(1200); 같음(await 넘김(p, '#panel .scroll', '.row', 260, '검색 결과'));
    }, { 전체: true, 길이: 60000 }],
    ['B1249', '스크롤 소리를 켜면 길찾기 검색 결과와 출발 시간 휠에서도 한 칸에 한 번 남', async (p) => {
      await settings(p); if (!await 켜짐(p)) await p.tap('스크롤 소리', { in: '#panel' });
      await p.go(''); await p.tap('[data-tab=route]'); await p.tap('도착지 검색'); await p.type('카페', '#rtq'); await p.sees({ css: '#panel .rtres .row' }); await p.calm(2000); await p.tap('더 보기', { in: '#panel' }); await p.calm(1200); 같음(await 넘김(p, '#panel .scroll', '.rtres .row', 260, '길찾기 검색 결과'));
      await p.go(''); await route(p, '강남역', '대중교통'); await p.tap('지금 출발', { in: '#panel' }); await p.sees({ css: '#vsheet .atcol' }); await p.calm(900); same(await 틱0(p), 0, '휠이 뜨기만 했을 때 틱'); 같음(await 넘김(p, '#vsheet .atcol:nth-child(1)', 'div', 130, '날짜 휠')); 같음(await 넘김(p, '#vsheet .atcol:nth-child(4)', 'div', 100, '분 휠'));
    }, { 전체: true, 길이: 60000 }],
    ['B1249', '도감에서 브랜드를 찾은 목록에서도 소리가 나고, 8초 쉬면 소리 장치를 놓았다가 다시 밀면 남', async (p) => {
      await settings(p); if (!await 켜짐(p)) await p.tap('스크롤 소리', { in: '#panel' }); await p.go(''); await p.tap('[data-tab=me]'); await p.tap('브랜드 도감', { in: '#panel' }); await p.sees({ css: '.dxpaper .dxc' }); await p.calm(1200);
      same((await 넘김(p, '.dxg', '.dxc', 200, '도감')).틱, 0, '찾지 않은 도감에서 틱'); await p.tap('.dxfnd'); await p.type('커피', '.dxq input'); await p.calm(1500); await p.run(() => { window.__쉼 = 0; const f = AudioContext.prototype.suspend; AudioContext.prototype.suspend = function () { window.__쉼++; return f.call(this); }; });
      ok((await 넘김(p, '.dxg', '.dxc', 260, '도감 찾기')).틱 >= 1, '찾은 도감 목록에서 틱이 나지 않음'); await p.until('window.__쉼 === 1', 11000, '8초 쉬어도 소리 장치를 놓지 않음'); await p.run('document.querySelector(".dxg").scrollTop=0'); await wait(400); ok((await 넘김(p, '.dxg', '.dxc', 260, '쉰 뒤 도감')).틱 >= 1, '쉰 뒤에 다시 밀어도 틱이 나지 않음');
    }, { 전체: true, 길이: 60000 }],
  ]);
}

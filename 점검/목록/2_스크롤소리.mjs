// 스크롤 소리(B1249): 한 줄이 지나갈 때 틱 한 번. 고르려고 넘기는 목록(이 화면 N곳, 검색 결과, 찜 목록, 브랜드 목록)과 휠에서 나고 처음에는 켜져 있다(B1301)
import { ok, same, route, settings, wait, 사람 } from '../틀/손.mjs';
const { ME, SPOT, phone, people } = 사람;
const 세기 = (p) => p.run(() => { if (!window.__틱) { window.__틱 = { n: 0, max: 0 }; const f = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (t) { window.__틱.n++; return f.call(this, t); }; } window.__틱.n = 0; });
const 틱0 = (p) => p.run('window.__틱 ? window.__틱.n : 0');
const 켜짐 = (p) => p.run('[...document.querySelectorAll("#panel .switch")].find(function(l){return l.textContent==="스크롤 소리"}).querySelector("input").checked');
const 틱 = (p) => p.run('window.__틱.n');
// 손가락으로 천천히 밀고, 멈춘 뒤 지나간 줄 수와 틱 수를 견준다
const 넘김 = async (p, css, 줄, 거리, 이름) => {
  const g = await p.run((s) => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.left + r.width / 2, y: Math.max(r.top, 0) + Math.min(r.height, innerHeight - Math.max(r.top, 0)) * .7 }; }, css);
  const 위 = () => p.run((a) => { const t = document.querySelector(a[0]), y = t.getBoundingClientRect().top - t.scrollTop, s = t.scrollTop; const T = [...t.querySelectorAll(a[1])].filter((r) => r.offsetHeight).map((r) => r.getBoundingClientRect().top - y); return { s, n: T.filter((v) => v <= s + (a[2] ? T[0] + a[2] : Math.min(T[0], t.clientHeight * .6))).length }; }, [css, 줄, /atcol/.test(css) ? 20 : 0]);
  await p.drag(g.x, g.y, g.x, g.y - 20, 120); await wait(500); await 세기(p); const a = await 위(); await p.drag(g.x, g.y, g.x, g.y - 거리, 900, { stay: 200 }); await wait(1200); const b = await 위(), n = await 틱(p);
  return { 줄: Math.abs(b.n - a.n), 틱: n, 밀림: Math.round(b.s - a.s), 이름 };
};
const 같음 = (r) => { ok(r.줄 >= 2, r.이름 + '을 밀어도 줄이 지나가지 않아 재지 못함 ' + JSON.stringify(r)); ok(Math.abs(r.틱 - r.줄) <= 1, r.이름 + '에서 지나간 줄은 ' + r.줄 + '개인데 틱은 ' + r.틱 + '번'); };
const 찜 = Array.from({ length: 16 }, (_, i) => [3745119 + i * 900, 12715946, '예시 정류장 ' + (i + 1), 'SEB2040001' + (10 + i), '11', String(48010 + i)]);
export default function (add) {
  add('스크롤 소리', { phone: phone(ME, SPOT.판교, { store: { 'cafemap.rtLast': 'transit', 'cafemap.busfav': 찜 } }), seed: (db, now) => people(db, now, ME) }, [
    ['B1249', '스크롤 소리는 끄면 나지 않고, 켜면 이 화면 목록과 검색 결과에서 한 줄에 한 번 남', async (p) => {
      await settings(p); if (await 켜짐(p)) await p.tap('스크롤 소리', { in: '#panel' }); await p.go('');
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
    ['B1272 B1249', '찜 목록, 브랜드 목록, 내 위치 아이콘에서도 한 줄에 한 번 소리가 나고 도감에서는 나지 않으며, 8초 쉬면 소리 장치를 놓았다가 다시 밀면 남', async (p) => {
      await settings(p); if (!await 켜짐(p)) await p.tap('스크롤 소리', { in: '#panel' }); await p.tap('내 위치 아이콘', { in: '#panel' }); await p.sees({ css: '#panel .fcsw' }); await p.calm(1200); await 세기(p); const w = await p.run('(function(r){return [r.left+r.width/2,r.top+r.height/2]})(document.querySelector("#panel .fcsw").getBoundingClientRect())');
      await p.drag(w[0], w[1], w[0] - 120, w[1], 700, { stay: 200 }); await wait(900); const c = await 틱(p); ok(c >= 2 && c <= 5, '내 위치 아이콘을 세 칸쯤 돌렸는데 틱은 ' + c + '번');
      await p.go(''); await p.tap('[data-tab=want]'); await p.sees({ css: '#panel .mcrow' }); await p.calm(1200); 같음(await 넘김(p, '#panel .scroll', '.mcrow', 200, '찜 목록'));
      await p.go(''); await p.tap('#chips [data-act=filter]'); await p.sees({ css: '#panel .brow' }); await p.calm(1200); await p.run('document.querySelector("#panel .brow").scrollIntoView()'); await wait(300); 같음(await 넘김(p, '#panel .scroll', '.brow', 240, '브랜드 목록'));
      await p.go(''); await p.tap('[data-tab=me]'); await p.tap('브랜드 도감', { in: '#panel' }); await p.sees({ css: '.dxpaper .dxc' }); await p.calm(1200); await p.tap('.dxfnd'); await p.type('커피', '.dxq input'); await p.calm(1500); const d = await 넘김(p, '.dxg', '.dxc', 200, '도감 찾기'); ok(d.밀림 > 60, '도감이 밀리지 않음'); same(d.틱, 0, '도감에서 난 틱');
      await p.go(''); await p.tap('[data-tab=want]'); await p.sees({ css: '#panel .mcrow' }); await p.calm(1200); await p.run(() => { window.__쉼 = 0; const f = AudioContext.prototype.suspend; AudioContext.prototype.suspend = function () { window.__쉼++; return f.call(this); }; });
      await 넘김(p, '#panel .scroll', '.mcrow', 200, '찜 목록'); await p.until('window.__쉼 === 1', 11000, '8초 쉬어도 소리 장치를 놓지 않음'); await p.run('document.querySelector("#panel .scroll").scrollTop=0'); await wait(400); ok((await 넘김(p, '#panel .scroll', '.mcrow', 200, '쉰 뒤 찜 목록')).틱 >= 1, '쉰 뒤에 다시 밀어도 틱이 나지 않음');
    }, { 전체: true, 길이: 80000 }],
  ]);
  // B1366부터 아이폰이 아닌 폰은 소리 장치를 쉬는 틈에 만든다. 누른 때만 켜지는 장치를 흉내 내는 이 점검은 아이폰으로 연다
  add('스크롤 소리: 아이폰', { phone: { ...phone(ME, SPOT.판교, { store: { 'cafemap.rtLast': 'transit', 'cafemap.busfav': 찜 } }), phone: 'iphone' }, seed: (db, now) => people(db, now, ME) }, [
    ['B1302', '화면을 껐다 켜거나 다른 앱에 다녀온 뒤, 소리 장치가 끼어들기로 멈춘 뒤에도 열려 있던 목록을 밀면 바로 소리가 남', async (p) => {
      await settings(p); if (!await 켜짐(p)) await p.tap('스크롤 소리', { in: '#panel' }); await p.go('');
      // 아이폰처럼: 새로 연 소리 장치는 눌렀을 때(click)만 켜지고, 한 번 켜진 장치는 누르지 않아도 다시 켜진다
      await p.run(() => { const A = window.AudioContext; let 누름 = false; window.addEventListener('click', () => { 누름 = true; setTimeout(() => { 누름 = false; }, 0); }, true); window.__연 = [];
        window.AudioContext = class extends A { constructor(o) { super(o); this.막 = !누름; this.멈 = null; window.__연.push(this); } get state() { return this.막 ? 'suspended' : this.끼 || super.state; } get currentTime() { return this.멈 === null ? super.currentTime : this.멈; } suspend() { this.멈 = null; return super.suspend(); } resume() { if (누름) this.막 = false; if (this.막) return new Promise(() => {}); this.끼 = ''; return super.resume(); } }; });
      await p.tap('#count'); await p.sees({ css: '#panel .hrow' }); await p.calm(1200); 같음(await 넘김(p, '#panel .scroll', '.row', 220, '이 화면 목록'));
      const 가림 = (v) => p.run((h) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => h }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => h ? 'hidden' : 'visible' }); document.dispatchEvent(new Event('visibilitychange')); }, v);
      const 밀기 = async (말) => { await p.run('document.querySelector("#panel .scroll").scrollTop=0'); await wait(500); 같음(await 넘김(p, '#panel .scroll', '.row', 220, 말)); };
      await 가림(true); await wait(600); same(await p.run('window.__연.filter((a) => a.state === "running").length'), 0, '화면이 꺼진 동안 도는 소리 장치'); await 가림(false); await wait(300); await 밀기('화면을 껐다 켠 뒤 목록');
      await p.run(() => { window.__연[window.__연.length - 1].끼 = 'interrupted'; }); await 밀기('전화가 끼어든 뒤 목록');
      await p.run(() => { const a = window.__연[window.__연.length - 1]; a.멈 = a.currentTime; }); await 밀기('시계가 멈춘 뒤 목록'); same(await p.run('window.__연[window.__연.length - 1].멈'), null, '도는 척하며 멈춘 소리 장치를 껐다 켜지 않음'); same(await p.run('window.__연.length'), 1, '연 소리 장치 수');
    }, { 전체: true, 길이: 80000 }],
  ]);
  add('스크롤 소리: 앱', { phone: phone(ME, SPOT.판교, { store: { 'cafemap.rtLast': 'transit', 'cafemap.busfav': 찜 } }), seed: (db, now) => people(db, now, ME) }, [
    ['B1303', '소리를 직접 내는 안드로이드 앱에서는 앱에 소리를 맡기고 웹의 소리 장치를 열지 않으며, 앱이 소리를 받지 못하면 소리 없이 두고, 손을 대기 전에 소리를 미리 넘김', async (p) => {
      await settings(p); if (!await 켜짐(p)) await p.tap('스크롤 소리', { in: '#panel' }); await p.go('');
      const 앱 = (됨) => p.run((v) => { window.__앱 = { set: [], play: [], 연: 0 }; const A = window.AudioContext; window.AudioContext = class extends A { constructor(o) { super(o); window.__앱.연++; } }; window.CafeApp = Object.assign(window.CafeApp || {}, { sndSet(k, b) { window.__앱.set.push([k, atob(b).length]); return v; }, sndPlay(...a) { window.__앱.play.push(a); } }); }, 됨);
      await 앱(true); await p.tap('#count'); await p.sees({ css: '#panel .hrow' }); await p.calm(1200); await p.run('window.__앱.play.length=0'); await p.drag(188, 620, 188, 300, 900, { stay: 200 }); await wait(900); const a = await p.run('window.__앱');
      ok(a.play.length >= 2, '앱에 맡긴 틱이 ' + a.play.length + '번'); same(a.set.length, 1, '앱에 소리를 넘긴 수'); ok(a.set[0][0] === 'tick' && a.set[0][1] > 1000, '넘긴 소리 ' + a.set[0]); same(a.연, 0, '연 웹 소리 장치'); ok(a.play.every((x) => x[0] === 'tick' && Number.isInteger(x[1]) && x[1] >= 0 && x[1] <= 50 && x[2] >= .03 && x[2] <= .051), '틱의 때와 크기 ' + JSON.stringify(a.play.slice(0, 5)));
      await p.go(''); await 앱(false); await p.tap('#count'); await p.sees({ css: '#panel .hrow' }); await p.calm(1200); await p.drag(188, 620, 188, 300, 900, { stay: 200 }); await wait(900); const b = await p.run('window.__앱'); same(b.play.length + b.연, 0, '앱이 소리를 받지 못했을 때 낸 소리와 연 장치');
      await p.before('window.__손=0;window.__넘=[];addEventListener("pointerdown",function(){window.__손=1},true);window.CafeApp=Object.assign(window.CafeApp||{},{sndSet:function(){window.__넘.push(window.__손);return true},sndPlay:function(){}});');
      await p.go(''); await wait(4500); const c = await p.run('window.__넘'); ok(c.length === 1 && c[0] === 0, '화면에 손을 대기 전에 앱에 소리를 미리 넘기지 않음: ' + JSON.stringify(c));
    }, { 전체: true, 길이: 60000 }],
  ]);
}

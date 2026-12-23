// 사용자가 2026-12-23 밤에 말한 마이 쪽 고침 둘(B961, B963)
import { ok, same, near, wait, 사람 } from '../틀/손.mjs';
const { ME, SPOT, phone, people } = 사람, X = 'v2/xp/' + ME.u;
export default function (add) {
  const 도감 = (db, now) => { people(db, now, ME); const br = {}; ['스타벅스', '투썸플레이스', '이디야커피'].forEach((b, k) => { br[b] = now - (k + 3) * 864e5; }); db.set(X, { ...db.get(X), br }); };
  for (const [nm, o, bar] of [['안드로이드', { bars: [24, 48] }, 48], ['아이폰', { phone: 'iphone', inset: [47, 34] }, 34]]) add('마이의 브랜드 도감 ' + nm, { phone: { ...phone(ME, SPOT.강남), ...o }, seed: 도감, 전체: true }, [
    ['B961', nm + '에서 브랜드 도감의 종이가 화면 끝까지 가고, 맨 아래 칸은 폰 아래 바 위에서 끝남', async (p) => {
      await p.tap('[data-tab=me]'); await p.tap('브랜드 도감', { in: '#panel' }); await p.sees({ css: '.dxpaper .dxc' }); await p.calm(1200);
      const r = await p.run('(function(){var b=function(e){return e.getBoundingClientRect()},g=document.querySelector(".dxg");g.scrollTop=g.scrollHeight;var c=g.querySelectorAll(".dxc");return {H:innerHeight,종이:b(document.querySelector(".dxpaper")).bottom,칸:b(c[c.length-1]).bottom}})()');
      near(r.종이, r.H, 1, '종이의 아래 끝'); ok(r.칸 <= r.H - bar && r.칸 > r.H - bar - 40, '끝까지 내렸을 때 맨 아래 칸이 바에 깔리거나 너무 위에 있음 ' + JSON.stringify(r)); await p.look();
    }],
  ]);
  const 링크 = (db, now) => { people(db, now, ME); const log = []; for (let k = 0; k < 6; k++) log.push({ t: now - (k + 1) * 864e5, a: 5000, r: '링크 올리기', u: 'https://blog.naver.com/example_z/10000000' + k, k: 'examplecafe' + (k % 3) }); db.set(X, { ...db.get(X), log }); for (let k = 0; k < 2; k++) db.set('v2/comm/examplepost0' + k, { a: ME.a, n: ME.n, c: 'examplecafe0', cn: '예시 카페', d: '1165010100', x: '예시로 쓴 피드 ' + k, t: now - (k + 1) * 864e5, k: 'rv' }); };
  add('마이의 내 피드와 링크', { phone: phone(ME, SPOT.강남), seed: 링크, 전체: true }, [
    ['B963', '피드와 링크의 숫자가 같이 나오고, 옛 링크의 제목이 늦어도 숫자는 기다리지 않음', async (p) => {
      let old = 0; p.answer('/share', async (q, now, b) => { if (b && b.mine) return { p: [{ c: 'examplecafe0', u: 'https://blog.naver.com/example_z/100000099', t: '서버에 있는 글', b: '예시 블로그', d: '20261222' }] }; if (q.c) { old++; await wait(4000); } return { p: [] }; });
      await p.tap('[data-tab=me]'); await p.run('(function(){window.__n=[];var t0=performance.now(),f=function(){var b=document.querySelectorAll(".askseg button");if(b.length){var s=b[0].textContent+"|"+b[1].textContent,l=window.__n[window.__n.length-1];if(!l||l[1]!==s)window.__n.push([Math.round(performance.now()-t0),s])}requestAnimationFrame(f)};f()})()');
      await p.tap('내 피드와 링크', { in: '#panel' }); await p.until('window.__n.length&&/\\d.*\\|.*\\d/.test(window.__n[window.__n.length-1][1])', 3000, '두 숫자가 3초 안에 나오지 않음'); const l = await p.run('window.__n');
      ok(old > 0, '옛 링크의 제목을 묻지 않아 재지 못함'); same(l.filter((a) => /\d/.test(a[1].split('|')[0]) !== /\d/.test(a[1].split('|')[1])).length, 0, '숫자가 한쪽에만 나온 때 ' + JSON.stringify(l)); same(l[l.length - 1][1], '피드 2|링크 7', '나온 숫자');
      await p.tap('링크', { in: '.askseg' }); await wait(4500); same(await p.run('document.querySelectorAll(".myln").length'), 7, '링크 줄 수'); same(await p.run('document.querySelectorAll(".askseg button")[1].textContent'), '링크 7', '다 받은 뒤의 숫자'); await p.look();
    }, { 길이: 40000 }],
  ]);
  // B962(사용자 2026-12-24 "B안으로") 빨간 점을 보고 들어가면 무엇이 새것인지 바로 보인다
  const D1 = 864e5, 새것 = (db, now) => { people(db, now, ME); const br = {}; ['스타벅스', '투썸플레이스', '컴포즈커피'].forEach((b, k) => { br[b] = now - (k + 3) * D1; }); br['아틀리에빈'] = now - 6e5; br['메가MGC커피'] = now - 7e5; const egg = { drag: now - 20 * D1, metap: now - 15 * D1, corner: now - 12 * D1, hour: now - 9 * D1, offroute: now - 8 * D1, news: now - 7 * D1, corner2: now - 6 * D1, metap2: now - 5 * D1, idle: now - 7e5 }; db.set(X, { ...db.get(X), br, egg, ega: { ...egg }, egs: { drag: now - 19 * D1 }, seen: { dex: now - D1, egv: now - D1 } }); };
  const 보임 = (nm) => '(function(){var g=document.querySelector(".dxg"),q=g.getBoundingClientRect();return [].some.call(g.querySelectorAll(".dxc.dxlook"),function(c){var r=c.getBoundingClientRect();return c.querySelector(".new")&&c.querySelector(".nm").textContent==="' + nm + '"&&r.top>=q.top-1&&r.bottom<=q.bottom+1})})()', 탭 = '(function(){var t=document.querySelector(".dxtabs [aria-pressed=true]");return t&&t.dataset.k})()', 점 = '[].map.call(document.querySelectorAll(".dxtabs .fbdot"),function(e){return e.parentNode.dataset.k}).join()';
  add('마이의 빨간 점', { phone: phone(ME, SPOT.강남), seed: 새것, 전체: true }, [
    ['B962', '빨간 점을 보고 도감에 들어가면 새로 모은 브랜드의 칸까지 내려가고, 다른 탭의 새것은 그 탭의 빨간 점으로 알림', async (p) => {
      await p.tap('[data-tab=me]'); await p.sees({ css: '#panel .dxdot' }); await p.tap('브랜드 도감', { in: '#panel' }); await p.sees({ css: '.dxpaper .dxc' }); await p.until(보임('아틀리에빈'), 4000, '가장 새로 모은 브랜드의 칸이 화면에 안 나옴'); await p.calm(1500); same(await p.run(탭), 'P', '열린 탭'); same(await p.run(점), 'L', '빨간 점이 있는 탭'); await p.look(); await p.tap('아틀리에빈', { in: '.dxg' }); await p.calm(1500); await p.back(); await p.sees({ css: '.dxpaper .dxc' }); await p.calm(800); same(await p.run(점), 'L', '브랜드를 보고 돌아온 뒤 빨간 점이 있는 탭');
      await p.tap('저가커피', { in: '.dxtabs' }); await p.until(보임('메가MGC커피'), 3000, '저가커피의 새 칸이 화면에 안 나옴'); await p.calm(1000); same(await p.run(점), '', '누른 뒤에 남은 빨간 점'); await p.look();
      await p.tap('컴포즈커피', { in: '.dxg' }); await p.calm(1500); await p.back(); await p.sees({ css: '.dxpaper .dxc' }); await p.calm(1000); same(await p.run(탭), 'L', '브랜드를 보고 돌아온 탭'); await p.home();
      await p.tap('[data-tab=me]'); ok(!await p.has({ css: '#panel .dxdot' }), '보고 나왔는데 마이의 빨간 점이 남음'); await p.tap('브랜드 도감', { in: '#panel' }); await p.sees({ css: '.dxpaper .dxc' }); await p.calm(1200); same(await p.run('document.querySelectorAll(".dxg .new").length'), 0, '다시 들어갔을 때의 NEW'); await p.home();
    }, { 길이: 45000 }],
  ]);
  add('마이의 새로 찾은 알', { phone: { ...phone(ME, SPOT.강남), h: 640 }, seed: 새것, 전체: true }, [
    ['B962', '이스터 에그에 들어가면 새로 찾은 알이 있는 쪽이 열리고 그 알에만 NEW가 붙음', async (p) => {
      await p.tap('[data-tab=me]'); await p.until('document.querySelector("#panel .egdot")', 4000, '이스터 에그 줄에 빨간 점이 없음'); await p.run('document.querySelector("#panel .egdot").closest(".xrow").scrollIntoView({block:"center"})'); await p.calm(1000); await p.tap('이스터 에그', { in: '#panel' }); await p.sees({ css: '.egslot' }); await p.calm(1500); same(await p.run('document.querySelectorAll(".egslot .new").length'), 1, 'NEW가 붙은 알'); ok(await p.run('[].some.call(document.querySelectorAll("#xinfo span"),function(e){return /^- [2-9] -$/.test(e.textContent)})'), '새 알이 뒤쪽에 있게 만든 예시인데 첫 쪽이 열림'); await p.look();
    }],
  ]);
}

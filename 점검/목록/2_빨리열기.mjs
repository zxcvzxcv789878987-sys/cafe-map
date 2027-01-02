// 마이의 화면은 받아 둔 것을 먼저 보이고, 도감은 보이는 칸부터 그린다(B1280)
import { ok, same, wait, 사람 } from '../틀/손.mjs';
const { ME, PAL, PAL2, SPOT, phone, people } = 사람, X = 'v2/xp/' + ME.u;
export default function (add) {
  const 마이 = async (p) => { await p.home(); await p.tap('[data-tab=me]'); await wait(300); };
  const 느리게 = (p, ...k) => k.forEach((x) => p.world.slow.set('/v2/' + x, 2500)), 풀기 = (p) => p.world.slow.clear();
  const 쓴것 = (db, now) => {
    people(db, now, ME, PAL, PAL2); db.set(X, { ...db.get(X), br: { '스타벅스': now - 9 * 864e5, '투썸플레이스': now - 8 * 864e5 }, ad: 8 });
    db.set('v2/feedback/fbx1', { k: 'idea', m: '예시로 쓴 첫 문의', t: now - 3 * 864e5, u: ME.u }); db.set('v2/feedback/fbx2', { k: 'bug', m: '예시로 쓴 둘째 문의', t: now - 2 * 864e5, u: ME.u });
    for (let k = 0; k < 2; k++) db.set('v2/comm/expost0' + k, { a: ME.u, n: ME.n, c: 'excafe0', cn: '예시 카페', d: '1165010100', x: '예시로 쓴 피드 ' + k, t: now - (k + 1) * 36e5, k: 'rv' });
  };
  add('느린 인터넷에서 다시 연 마이의 화면', { phone: phone(ME, SPOT.강남), seed: 쓴것, 전체: true }, [
    ['B1280', '인터넷이 느려도 내 문의는 받아 둔 목록이 먼저 나오고, 새 답은 뒤이어 나옴', async (p) => {
      await p.tap('[data-tab=me]'); await p.sees({ css: '#panel .xrow .fbdot, #panel .xrow' }); await wait(3000); p.world.db.set('v2/fbreply/fbx1', { m: '예시 답변입니다', t: p.world.clock ? p.world.clock.now() : Date.now() });
      느리게(p, 'feedback', 'fbreply'); try {
        await p.tap('문의와 제보', { in: '#panel' }); await p.tap(/^내 문의/, { in: '#xinfo' }); await p.sees('예시로 쓴 첫 문의', { in: '#xinfo', ms: 1200 }); ok(!await p.has('답변 왔어요'), '답이 벌써 와서 재지 못함'); await p.sees('답변 왔어요', { in: '#xinfo', ms: 9000 });
        same(await p.run('document.querySelectorAll("#xinfo .fbi").length'), 2, '문의 줄 수'); await p.look();
      } finally { 풀기(p); }
    }, { 길이: 40000 }],
    ['B1280', '인터넷이 느려도 다시 들어간 내 피드와 링크는 받아 둔 피드가 먼저 나오고, 그사이 지워진 피드는 뒤이어 빠짐', async (p) => {
      await 마이(p); await p.tap('내 피드와 링크', { in: '#panel' }); await p.sees({ css: '.fdcg .d.on' }, { ms: 6000 }); await 마이(p); p.world.db.set('v2/comm/expost01', null);
      느리게(p, 'comm'); try {
        await p.tap('내 피드와 링크', { in: '#panel' }); await p.sees({ css: '.fdcg .d.on' }, { ms: 1200 }); same(await p.run('document.querySelectorAll(".fdgrid > .fdc").length'), 2, '먼저 보인 피드 수'); await p.until('document.querySelectorAll(".fdgrid > .fdc").length===1', 9000, '지워진 피드가 남음'); await p.look();
      } finally { 풀기(p); }
    }, { 길이: 40000 }],
    ['B1280', '마이에 들어와 있는 동안 전체 랭킹의 이번 주 순위를 모두 미리 받음', async (p) => {
      await p.home(); await wait(31000); 느리게(p, 'week', 'rank'); try { await p.tap('[data-tab=me]'); await wait(3600); await p.tap('전체 랭킹', { in: '#panel' }); await p.sees('보리', { in: '#xinfo', ms: 1200 }); } finally { 풀기(p); } await p.look();
    }, { 길이: 70000 }],
    ['B1280', '브랜드 도감은 보이는 칸부터 그리고, 나머지도 곧 차례대로 다 나옴', async (p) => {
      await 마이(p); const 셈 = () => p.run('(function(){var l=[].map.call(document.querySelectorAll(".dxg .dxc .no"),function(e){return +e.textContent.slice(3)}),t=[].map.call(document.querySelectorAll(".dxg .dxsec span"),function(e){return +e.textContent.split("/")[1]});return {칸:l.length,합:t.reduce(function(a,b){return a+b},0),차례:l.every(function(n,i){return !i||n>l[i-1]}),묶음:t.length}})()');
      const 처음 = await p.run('(function(){var b=[].filter.call(document.querySelectorAll("#panel button"),function(e){return /브랜드 도감/.test(e.textContent)})[0];b.click();var g=document.querySelector(".dxg"),r=g.getBoundingClientRect(),c=g.querySelectorAll(".dxc");return {칸:c.length,끝:c[c.length-1].offsetTop-g.offsetTop,높이:innerHeight}})()');
      ok(처음.칸 < 80, '처음부터 다 그림 ' + 처음.칸); ok(처음.끝 > 처음.높이 * .6, '첫 화면이 덜 참 ' + JSON.stringify(처음)); await wait(1200);
      for (const t of ['', '저가커피']) { if (t) { await p.tap(t, { in: '.dxtabs' }); await wait(1000); } const r = await 셈(); ok(r.칸 > 100 && r.칸 === r.합 && r.차례 && r.묶음 === 4, '빠지거나 순서가 바뀐 칸이 있음 ' + JSON.stringify(r)); }
      await p.run('document.querySelector(".dxg").scrollTop=1500'); await wait(300); const at = await p.run('document.querySelector(".dxg").scrollTop'), n = await p.run('[].findIndex.call(document.querySelectorAll("#xinfo .dxc"),function(e){var r=e.getBoundingClientRect();return r.top>350&&r.bottom<innerHeight-150})'); await p.run('document.querySelectorAll("#xinfo .dxc")['+n+'].click()'); await p.sees('지도 속 매장'); await p.back1('모은 브랜드'); await p.sees({ css: '.dxg .dxc' }); await wait(500);
      same(await p.run('document.querySelector(".dxg").scrollTop'), at, '칸에서 뒤로 왔을 때 보던 자리'); await p.look();
    }, { 길이: 40000 }],
    ['B1280', '누적 접속일의 선물 상자와 컵이 길 위의 제 날짜 자리에 놓임', async (p) => {
      await 마이(p); await p.tap(/누적 접속일/, { in: '#panel' }); await p.sees({ css: '.attway .atst' }); await p.calm();
      const r = await p.run('(function(){var w=document.querySelector(".atwk"),L=w.getTotalLength(),g=[].slice.call(document.querySelectorAll(".attway .atst")),M=parseInt(g[g.length-1].querySelector(".d").textContent,10),far=0,n=0;g.forEach(function(e){var t=(e.firstElementChild.getAttribute("transform")||"").match(/translate\\(([\\d.]+) ([\\d.]+)\\)/);if(!t||e===g[g.length-1])return;var q=w.getPointAtLength(L*parseInt(e.querySelector(".d").textContent,10)/M);n++;far=Math.max(far,Math.hypot(q.x-t[1],q.y-2-t[2]))});var len=parseFloat(w.getAttribute("stroke-dasharray")),c=w.getPointAtLength(len),u=document.querySelector(".attcup"),v=w.ownerSVGElement.viewBox.baseVal;return {상자:n,멂:far,길이:len,컵:Math.hypot(parseFloat(u.style.left)/100*v.width-c.x,parseFloat(u.style.top)/100*v.height-c.y)}})()');
      ok(r.상자 > 3 && r.길이 > 0, '상자나 길을 찾지 못함 ' + JSON.stringify(r)); ok(r.멂 < 1 && r.컵 < 1, '길에서 벗어남 ' + JSON.stringify(r)); await p.look();
    }],
  ]);
}

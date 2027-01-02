// 역, 정류장, 지도 버튼. 사용자가 찾았던 버그를 한 줄씩
import { ok, same, near, top, see, icons, openCafe, search, wait, 사람 } from '../틀/손.mjs';
const { ME, SPOT, phone, people } = 사람;
const midMap = (p, c) => p.run((c) => { const q = cafeMap.project(c), s = document.querySelector('#nsheet .oshbox, #panel:not([hidden])'), h = document.getElementById('chips').getBoundingClientRect().bottom; return [q.x - innerWidth / 2, q.y - (h + s.getBoundingClientRect().top) / 2]; }, c);
export default function (add) {
  add('지도의 정류장과 역', { phone: phone(ME, SPOT.강남, { store: { 'cafemap.v6': { outline: false } } }), seed: (db, now, w) => { people(db, now, ME); w.roads = 1; }, 전체: true }, [
    ['B312 96440cf0', '버스 정류장 아이콘이 15단계부터 보이고 확대해도 사라지지 않음', async (p) => { for (const z of [15, 16, 17]) { await see(p, SPOT.강남[0], SPOT.강남[1], z); const n = (await p.run('cafeMap.queryRenderedFeatures({layers:["lm-bus"]}).length')); ok(n > 0, z + '단계에 버스 정류장이 없음'); } }],
    ['B675 B517 B523', '정류장 창이 떠 있어도 지도가 어두워지지 않고, 다른 정류장을 이어 눌러도 늘 남은 지도 가운데로', async (p) => {
      await see(p, SPOT.강남[0], SPOT.강남[1], 16.4); let last = null;
      for (let k = 0; k < 3; k++) {
        const l = (await icons(p, 'lm-bus')).filter((a) => !last || Math.hypot(a[2] - last[2], a[3] - last[3]) > 1e-4); ok(l.length, '누를 정류장이 화면에 없음'); const a = k ? l.find((x) => x[1] < 330) || l[0] : l[0]; await p.tapAt(a[0], a[1]); await p.sees({ css: '#nsheet .oshbox' }, { ms: 4000, what: k + 1 + '번째 정류장을 눌러도 창이 안 열림' }); await wait(1300); await p.calm(2000, 1); const m = await midMap(p, [a[2], a[3]]); last = a;
        ok(Math.abs(m[0]) < 30 && Math.abs(m[1]) < 45, k + 1 + '번째 정류장이 남은 지도 가운데에서 ' + m.map(Math.round) + 'px 벗어남'); ok(await p.run('!!document.elementFromPoint(60,250).closest("#map")'), '창이 떠 있는 동안 지도를 누를 수 없음'); const dim = await p.run('getComputedStyle(document.getElementById("nsheet")).backgroundColor'); ok(/rgba\(.*, 0\)|transparent/.test(dim), '창 뒤의 지도가 어두워짐 ' + dim);
      }
      await p.look(); await p.home();
    }],
    ['B330', '손대지 않으면 지도를 다시 그리지 않음', async (p) => { await see(p, SPOT.강남[0], SPOT.강남[1], 16); await wait(1500); await p.calm(3000, 1); const n = await p.run('new Promise(function(f){var n=0,h=function(){n++};cafeMap.on("render",h);setTimeout(function(){cafeMap.off("render",h);f(n)},2500)})'); ok(n < 12, '2.5초 동안 지도를 ' + n + '번 다시 그림'); }],
    ['B244', '이 화면 목록을 열고 닫는 동안 탭 바와 지도 버튼이 제자리', async (p) => {
      await p.sees({ css: '#count' }); const end = await p.film('(function(){var t=document.getElementById("tabbar"),l=document.getElementById("locate"),a=t.getBoundingClientRect(),b=l.getBoundingClientRect(),v=function(e){var c=getComputedStyle(e);return c.display==="none"||c.visibility==="hidden"||+c.opacity<.05?0:1};return [Math.round(a.top),v(t),Math.round(b.top),v(l)]})()');
      await p.tap('#count'); await wait(300); await p.back(); await wait(500); const l = (await end()).map((x) => x[1]).filter(Boolean); same(new Set(l.map((x) => x[0])).size, 1, '탭 바가 있던 높이의 가짓수'); ok(l.every((x) => x[1]), '탭 바가 사라졌다 나타남');
    }],
    ['B107', '지도 출처를 펼쳐도 다른 버튼과 겹치지 않고, 닫으면 파란 띠가 남지 않음', async (p) => {
      const b = { css: '.maplibregl-ctrl-attrib-button' }; await p.tap(b); await p.calm(); const i = await p.rect('.maplibregl-ctrl-attrib-inner'); ok(i.w > 60, '출처 글이 안 나옴'); for (const s of ['#count', '#tabbar', '#locate']) { const r = await p.rect(s); if (r && r.w) ok(i.b <= r.y || i.y >= r.b || i.x + i.w <= r.x || i.x >= r.x + r.w, '출처 글이 ' + s + ' 와(과) 겹침'); } await p.look(); await p.tap(b); await p.calm(); const o = await p.run('(function(){var c=getComputedStyle(document.querySelector(".maplibregl-ctrl-attrib-button"));return c.outlineStyle+" "+c.outlineWidth+" "+c.boxShadow})()'); ok(/^none|0px/.test(o) && !/0px 0px 0px [1-9]/.test(o), '닫은 뒤 버튼에 띠가 남음 ' + o);
    }],
    ['A9', '처음부터 버튼은 필터, 보너스, 지역, 검색어를 모두 풀고 전국으로', async (p) => {
      await p.tap(/^필터/, { in: '#chips' }); await p.tap(/대형 카페만|대형/, { in: '#panel' }); await p.home(); await p.tap('#navHome'); await wait(2300); await p.calm(3000, 1); ok(await p.run('cafeMap.getZoom()') < 8.5, '전국으로 가지 않음'); ok(!await p.has(/필터 모두 풀기/, '#chips'), '필터가 남음'); same(await p.run('document.getElementById("q").value'), '', '검색어'); ok(/^지역/.test(await p.text('#chips')), '지역이 풀리지 않음 ' + await p.text('#chips')); await p.look();
    }],
  ]);
  add('역 창과 정류장 창', { phone: phone(ME), seed: (db, now) => people(db, now, ME), 전체: true }, [
    ['B390', '도착 정보를 못 받아도 역 창에 출발, 도착 버튼이 있음', async (p) => { p.world.slow.set('/sub', 'err'); await search(p, '강남역', /^강남역.*신분당/); await p.sees({ css: '#nsheet .oshbox' }); await wait(1500); await p.sees('출발', { in: '#nsheet' }); await p.sees('도착', { in: '#nsheet' }); await p.look(); p.world.slow.delete('/sub'); p.errs.length = 0; }],
    ['B637', '역 창의 두 방면에서 같은 차례 줄이 같은 높이', async (p) => { await search(p, '강남역', /^강남역.*신분당/); await p.sees('성수행', { in: '#nsheet' }); await p.calm(); const y = await p.run(() => { const t = [].filter.call(document.querySelectorAll('#nsheet *'), (e) => !e.children.length && /행$/.test(e.textContent.trim()) && e.getClientRects().length).map((e) => e.getBoundingClientRect()), L = t.filter((r) => r.left < innerWidth / 2 - 10).map((r) => r.top), R = t.filter((r) => r.left >= innerWidth / 2 - 10).map((r) => r.top); return [L, R]; }); ok(y[0].length && y[1].length, '두 방면이 없음'); for (let k = 0; k < Math.min(y[0].length, y[1].length); k++) near(y[0][k], y[1][k], 1.5, k + 1 + '째 줄의 높이'); }],
    ['B39', '정류장 창의 새로고침은 새로 묻고, 남은 시간이 거꾸로 늘지 않음', async (p) => {
      const at = p.net.clock.now(), f = (q, now) => ({ ts: now, age: 0, more: 0, d: '강남역', a: [['146', Math.max(1, 200 - Math.round((now - at) / 1000)), 1, '간선', 640, '상계주공7단지', '여유', '', null, '100100022']] }); p.answer('/bus', f); await search(p, '강남역', /정류장 번호/); await p.sees('146', { in: '#nsheet' }); const left = () => p.run(() => { const m = /(\d+)분(?: (\d+)초)?/.exec(document.querySelector('#nsheet').innerText); return m ? +m[1] * 60 + (+m[2] || 0) : null; }), a = await left(); ok(a !== null, '남은 시간이 없음'); await wait(1200);
      const n = p.asked('/bus').length; await p.tap(/새로고침|새로 받기|다시 받기|새로 보기/, { in: '#nsheet' }); await wait(700); ok(p.asked('/bus').length > n, '눌러도 새로 묻지 않음'); ok(p.asked('/bus').slice(n).some((x) => x.q && +x.q.f === 1), '서버의 기억을 건너뛰라는 표시(f=1)가 없음'); const b = await left(); ok(b !== null && b <= a, '남은 시간이 ' + a + '초에서 ' + b + '초로 늘어남'); p.world.answers.delete('/bus');
    }],
    ['B349 B574', '노선을 지도로 보다가 노선 이름 띠를 눌러 연 노선 창을 그 띠가 덮지 않음', async (p) => {
      await search(p, '강남역', /정류장 번호/); await p.tap(/^146/, { in: '#nsheet' }); await p.tap('지도로 노선보기'); await p.sees({ css: '#rbar' }, { ms: 6000 }); await p.calm(2500, 1); await p.look(); await p.tap({ css: '#rbar .rbo' }); await p.sees({ css: '#nsheet .oshbox' }); await p.calm();
      ok(!await p.run('(function(){var e=document.getElementById("rbar");if(!e)return false;var r=e.getBoundingClientRect(),b=document.querySelector("#nsheet .oshbox").getBoundingClientRect(),y=Math.max(r.top,b.top)+3;return y<r.bottom&&e.contains(document.elementFromPoint(r.left+r.width/2,y))})()'), '노선 이름 띠가 노선 창 위로 보임'); await p.home(); await p.gone({ css: '#rbar' });
    }],
    ['B154', '버스 위치가 늦어도 노선 창이 먼저 뜸', async (p) => { p.answer('/route', async (q, now) => { if (q.p === '1') await wait(5000); return (await import('../예시/답.mjs')).RELAY['/route'](q, now); }); await search(p, '강남역', /정류장 번호/); await p.tap(/^146/, { in: '#nsheet', calm: 0 }); await p.sees('예시 정류장 3', { ms: 3000, what: '버스 위치를 기다리느라 노선 창이 늦게 뜸' }); p.world.answers.delete('/route'); await wait(300); }],
  ]);
}

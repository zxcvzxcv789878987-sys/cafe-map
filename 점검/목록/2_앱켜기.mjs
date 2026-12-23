// 앱에 들어갈 때. 사용자가 찾았던 버그를 한 줄씩
import { ok, same, near, openCafe, spotOf, search, wait, 사람 } from '../틀/손.mjs';
const { ME, SPOT, phone, people } = 사람;
const at = (p) => p.run('[cafeMap.getCenter().lng,cafeMap.getCenter().lat]');
const far = (a, b) => Math.hypot((a[0] - b[0]) * 88, (a[1] - b[1]) * 111) * 1000;
const link = async (p) => { await p.until('window.__did.copy.length', 3000, '링크가 복사되지 않음'); return p.run('window.__did.copy[window.__did.copy.length-1]'); };
export default function (add) {
  add('앱에 들어가기', { phone: phone(ME, SPOT.강남), seed: (db, now) => people(db, now, ME), 전체: true }, [
    ['B310 B314', '카페나 역 링크로 들어오면 내 위치로 날아가지 않고 그곳에 머묾', async (p) => {
      const nm = await openCafe(p), c = await spotOf(p, nm); await p.tap('공유', { in: '#panel' }); await p.tap('공유', { in: '#omenu' }); await p.tap('링크 복사', { in: '#vsheet' }); const id = (await link(p)).split('/c/')[1]; await p.home();
      await p.run((a) => { sessionStorage.__at = JSON.stringify(a); }, SPOT.판교); await p.go('?cafe=' + id, { fly: false }); await p.sees({ css: '#panel h1.hcopy' }, { ms: 9000 }); same(await p.text('#panel h1.hcopy'), nm, '열린 카페'); await wait(2600); ok(far(await at(p), c) < 1200, '카드가 열린 뒤 지도가 ' + Math.round(far(await at(p), c)) + 'm 옮겨 감'); await p.look();
      const st = await p.run(() => window.SUBWAY.find((x) => x[2] === '강남')); await p.go('?pl=s' + st[1] + '_' + st[0], { fly: false }); await p.sees({ css: '#nsheet .oshbox' }, { ms: 9000, what: '역 링크로 들어왔는데 역 창이 없음' }); await wait(2600); const m = await at(p); ok(far(m, SPOT.판교) > 5000, '역 링크로 들어왔는데 내 위치로 날아감'); await p.run((a) => { sessionStorage.__at = JSON.stringify(a); }, SPOT.강남); await p.go('');
    }],
    ['B676', '지도 그리기가 한 번 실패해도 안내 없이 저절로 열림', async (p) => {
      await p.before(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k) { if (/webgl/.test(k) && !sessionStorage.__gl1) { setTimeout(() => { sessionStorage.__gl1 = 1; }, 0); return null; } return g.apply(this, arguments); }; });
      await p.cdp('Page.navigate', { url: await p.run('location.origin+location.pathname') }); await wait(1500); await p.until('typeof cafeMap==="object"&&!!cafeMap.getCenter&&!document.getElementById("splash")', 14000, '저절로 다시 열리지 않음'); ok(!await p.has(/문제가 생겼어요/), '문제가 생겼다는 안내가 뜸'); p.errs.length = 0; p.world.db.log.length = 0; await p.calm(2500, 1); await p.look();
    }],
    ['B676', '화면 파일이 중간에 끊겨도 다시 받아 열림', async (p) => { let n = 0; p.world.files.set('index.html', (b) => n++ ? b : b.subarray(0, Math.floor(b.length * .6))); await p.run('caches&&caches.keys().then(function(k){return Promise.all(k.map(function(x){return caches.delete(x)}))})'); await p.cdp('Network.clearBrowserCache'); await p.cdp('Page.navigate', { url: await p.run('location.origin+location.pathname') }); await wait(1500); await p.until('typeof cafeMap==="object"&&!!cafeMap.getCenter&&!document.getElementById("splash")', 14000, '끊긴 뒤 다시 열리지 않음'); ok(n > 1, '끊긴 파일을 받은 적이 없음'); p.world.files.delete('index.html'); p.errs.length = 0; await p.calm(2500, 1); await p.look(); }],
    ['B233', '앱에서 완전히 나갔다 들어오면 필터가 풀리고, 새로고침이면 그대로', async (p) => {
      const on = () => p.run('getComputedStyle(document.querySelector("#chips [data-act=filter]")).backgroundColor'), a = await on(); await p.tap(/^필터/, { in: '#chips' }); await p.tap(/대형 카페만|대형/, { in: '#panel' }); await p.home(); const b = await on(); ok(a !== b, '필터를 걸어도 칩 색이 그대로 ' + a); await p.go(''); same(await on(), b, '새로고침한 뒤 필터 칩의 색');
      await p.run('sessionStorage.removeItem("cafemap.live")'); await p.go(''); same(await on(), a, '앱에서 나갔다 들어온 뒤 필터 칩의 색');
    }],
    ['B347 B460', '바탕 지도가 늦어도 멈추지 않고, 시작 화면은 지도가 다 그려진 뒤에 걷힘', async (p) => {
      p.world.slow.set('tiles.openfreemap.org', 2200); await p.cdp('Network.clearBrowserCache'); await p.run('caches&&caches.keys().then(function(k){return Promise.all(k.map(function(x){return caches.delete(x)}))})'); await p.go('', { fly: false }); p.world.slow.delete('tiles.openfreemap.org'); await p.calm(4000, 1); ok(!p.errs.length, '늦게 받는 동안 오류: ' + p.errs[0]); await p.sees({ css: '#count' }, { ms: 6000 }); await p.look();
    }],
  ]);
}

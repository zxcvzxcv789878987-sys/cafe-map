// B1367 화면 파일을 나눠 받는 것(app/main.*.js, app/p1.*.js ..)이 사용자 눈에는 나누기 전과 같은지
import { ok, same, wait, 사람 } from '../틀/손.mjs';
const { ME, SPOT, phone, people } = 사람, o = { 전체: true, phone: phone(ME, SPOT.강남), seed: (db, now) => people(db, now, ME), start: async () => {} };
// 멈춰서 받은 조각(동기 요청)을 적는다
const 적기 = '(function(){window.__멈춤=[];var X=XMLHttpRequest.prototype,f=X.open;X.open=function(m,u,a){if(a===false){window.__멈춤.push(String(u).slice(0,6)+" "+new Error().stack.split("\\n").slice(2,7).map(function(x){return x.trim().split(" ")[1]}).join("<"));if(window.__막기)throw new Error("막음")}return f.apply(this,arguments)}})()';
const 켜짐 = (p, ms = 20000) => p.until('window.cafeMap&&!document.getElementById("splash")&&document.getElementById("loading").hidden', ms, '앱이 켜지지 않음');
const 다받음 = (p) => p.until('window.cafeParts&&!cafeParts.left().length', 25000, '나중 코드를 다 받아 두지 않음');
const 조각 = /^app\/p\d/;
export default function (add) {
  add('나눠 받기', o, [
    ['B1367', '앱에 들어가서 바로 나갔다 와도 나중 코드를 멈춰서 받지 않고, 조금 뒤에는 모두 받아 둠', async (p) => {
      const 봄 = {}, 쥔것 = []; p.world.files.set('app/*', async (b, f) => { if (조각.test(f) && !봄[f]) { 봄[f] = 1; await new Promise((r) => 쥔것.push(r)); } return b; });   // 뒤에서 받는 첫 요청만 붙들어 둔다
      await p.before(적기 + ';window.__막기=1'); await p.cdp('Page.navigate', { url: 'https://cafemap.kr/' }); await 켜짐(p); await wait(1500);
      await p.run(() => { for (const h of [true, false]) { Object.defineProperty(document, 'hidden', { configurable: true, get: () => h }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => h ? 'hidden' : 'visible' }); document.dispatchEvent(new Event('visibilitychange')); dispatchEvent(new Event(h ? 'pagehide' : 'pageshow')); } dispatchEvent(new Event('focus')); });
      await wait(1500); same(await p.run('window.__멈춤.join()'), '', '누르지 않았는데 멈춰서 받은 조각'); p.world.files.delete('app/*'); 쥔것.forEach((f) => f()); await 다받음(p); same(await p.run('window.__멈춤.join()'), '', '멈춰서 받은 조각');
      same(await p.run(() => Promise.all([document.querySelector('script[src*="app/main."]').src, ...Object.values(CAFE_PARTS)].map((u) => fetch(u).then((r) => r.text()))).then((l) => [...new Set(l.join('').match(/[가-힣]/g))].filter((c) => !CAFE_TXT.includes(c)).join(''))), '', '글꼴을 미리 받지 않는 글자');
    }],
  ]);
  add('나눠 받기: 먼저 누를 때', o, [
    ['B1367 먼저 누름', '나중 코드가 오기 전에 눌러도 화면이 멈추지 않고, 오는 대로 누른 화면이 열림', async (p) => {
      const 쥔것 = []; p.world.files.set('app/*', async (b, f) => { if (조각.test(f) && 쥔것) await new Promise((r) => 쥔것.push(r)); return b; });
      await p.before(적기); await p.cdp('Page.navigate', { url: 'https://cafemap.kr/' }); await 켜짐(p); await wait(1500); await p.tap('[data-tab=me]', { calm: 0 }); await wait(600); ok(!await p.has('브랜드 도감', '#panel'), '조각이 오기 전에 누른 것이 아님');
      p.world.files.delete('app/*'); 쥔것.forEach((f) => f()); await p.sees('브랜드 도감', { in: '#panel', ms: 6000 }); same(await p.run('window.__멈춤.join()'), '', '멈춰서 받은 조각'); await p.look(); await p.home();
    }],
  ]);
  add('나눠 받기: 못 받을 때', o, [
    ['B1367 못 받음', '나중 코드를 받지 못하면 알리고, 인터넷이 돌아오면 그 화면이 열림', async (p) => {
      p.world.files.set('app/*', (b, f) => 조각.test(f) ? { __code: 503 } : b); await p.cdp('Page.navigate', { url: 'https://cafemap.kr/' }); await 켜짐(p); await wait(1500); await p.tap('[data-tab=me]', { calm: 0 }); await p.sees('인터넷을 확인하고 다시 해 주세요', { in: '#toast', ms: 6000 });
      p.world.files.delete('app/*'); p.errs.length = 0; await p.run('dispatchEvent(new Event("online"))'); await 다받음(p); await p.home(); await p.tap('[data-tab=me]'); await p.tap('브랜드 도감', { in: '#panel' }); await p.sees({ css: '#xinfo' }); p.errs.length = 0;
    }],
  ]);
  add('나눠 받기: 새 버전을 받다 끊길 때', o, [['B1367 새 버전', '새 버전의 화면만 받고 코드를 못 받은 채 끊겨도 다음에 전 버전으로 켜지고, 인터넷이 돌아오면 새 버전으로 켜짐', async (p) => {
    const 판 = () => p.run('window.__판||""'), 끊김 = (on) => { for (const k of ['index.html', 'app/*', '*', 'vt/*', 'logos/*']) p.world.files.delete(k); if (on) for (const k of ['app/*', '*', 'vt/*', 'logos/*']) p.world.files.set(k, () => ({ __code: 503 })); }, 들기 = async () => { await p.cdp('Page.navigate', { url: 'https://cafemap.kr/' }); await wait(500); };
    await p.go(''); await p.until('caches.open("cafe-map-v2").then(function(c){return c.match("./shell-ok")})', 25000, '화면을 폰에 넣어 두지 않음'); await 다받음(p); await wait(500);
    const 새 = (b) => b.toString('utf8').replace("  'use strict';\n", "  'use strict';\n  window.__판 = '새';\n"); p.world.files.set('index.html', 새); p.world.files.set('app/*', (b, f) => /^app\/main\./.test(f) ? { __code: 503 } : b); await 들기(); await wait(8000);
    끊김(1); await 들기(); await 켜짐(p); same(await 판(), '', '끊긴 채 켜진 버전'); 끊김(0); p.world.files.set('index.html', 새); await wait(10500); await 들기(); await 켜짐(p); same(await 판(), '새', '인터넷이 돌아온 뒤 켜진 버전'); await p.look(); p.errs.length = 0;
  }, { 길이: 90000 }]]);
}

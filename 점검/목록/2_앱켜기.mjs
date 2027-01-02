// 앱에 들어갈 때. 사용자가 찾았던 버그를 한 줄씩
import { ok, same, near, openCafe, spotOf, search, wait, 사람 } from '../틀/손.mjs';
const { ME, SPOT, phone, people } = 사람;
const at = (p) => p.run('[cafeMap.getCenter().lng,cafeMap.getCenter().lat]');
const far = (a, b) => Math.hypot((a[0] - b[0]) * 88, (a[1] - b[1]) * 111) * 1000;
const link = async (p) => { await p.until('window.__did.copy.length', 3000, '링크가 복사되지 않음'); return p.run('window.__did.copy[window.__did.copy.length-1]'); };
// B1035 새 버전 검증판. next.html은 고치는 중인 화면 파일 그대로를 준다. 점검의 사람을 운영자로
const 화면 = async (p) => (p.world.over && p.world.over['index.html']) || await p.net.file('index.html'), 자리 = (p) => p.run('location.pathname.split("/").pop()'), 켜짐 = (p) => p.until('window.cafeMap&&!document.getElementById("splash")&&document.getElementById("loading").hidden', 15000, '앱이 켜지지 않음');
const 검증판 = (admin, broken) => ({ phone: phone(ME, SPOT.강남), seed: (db, now) => people(db, now, ME), 전체: true, start: async (p) => {
  if (admin) p.world.files.set('share.js', (b) => b.toString('utf8').replace(/( admin: ')[^']*/, '$1' + ME.u));
  p.world.files.set('next.html', async () => { const b = await 화면(p); return broken ? b.toString('utf8').replace("(function () {\n  'use strict';", "(function () {\n  throw new Error('망가진 검증판');") : b; }); await p.go('');
} });
const 켜기 = async (p) => { await p.tap('[data-tab=me]'); await p.tap('새 버전 검증판', { in: '#panel', calm: 0 }); await p.until('/next\\.html$/.test(location.pathname)', 5000, '검증판으로 가지 않음'); };
// B1253 신호는 잡히는데 답이 없을 때. 앱 파일은 끝나지 않는 답으로, 바탕 지도는 끊김으로 둔다
const 멈춤 = [];   // 답을 주지 않고 붙들어 둔 것. 인터넷이 돌아오면 마저 준다. 그대로 두면 크롬이 같은 서버에 여는 여섯 줄이 다 차서 새 요청이 나가지 못한다
const 답없음 = (p, on) => { for (const k of ['*', 'logos/*', 'vt/*']) if (on) p.world.files.set(k, (b) => new Promise((r) => 멈춤.push(() => r(b)))); else p.world.files.delete(k); if (!on) 멈춤.splice(0).forEach((f) => f()); if (on) p.world.slow.set('tiles.openfreemap.org', 'cut'); else p.world.slow.delete('tiles.openfreemap.org'); };
const 넣어둠 = (p) => p.until('caches.open("cafe-map-v2").then(function(c){return c.match("./shell-ok")})', 20000, '화면과 자료를 폰에 넣어 두지 않음');
const 오차 = (acc) => { const f = phone(ME, SPOT.강남); return { ...f, geo: { ...f.geo, acc } }; };
export default function (add) {
  add('위치가 부정확할 때', { 전체: true, phone: 오차(212), seed: (db, now) => people(db, now, ME), start: async () => {} }, [['B1253', '위치 오차가 100m를 넘으면 얼마나 다를 수 있는지 알림', async (p) => { p.cdp('Page.navigate', { url: 'https://cafemap.kr/' }); await p.sees('내 위치가 200m쯤 다를 수 있어요. 와이파이를 켜면 더 정확해져요', { in: '#toast', ms: 16000 }); await p.look(); }, { 길이: 40000 }]]);
  add('위치가 정확할 때', { 전체: true, phone: 오차(30), seed: (db, now) => people(db, now, ME), start: async () => {} }, [['B1253', '위치가 정확하면 알리지 않음', async (p) => { await p.go(''); for (let i = 0; i < 28; i++) { ok(!await p.has(/다를 수 있어요/, '#toast'), '정확한데 알림'); await wait(250); } }, { 길이: 40000 }]]);
  add('인터넷이 안 될 때 들어가기', { phone: phone(ME, SPOT.강남), seed: (db, now) => people(db, now, ME), 전체: true }, [
    ['B1253', '한 번이라도 쓴 뒤에는 신호만 잡히고 답이 없어도 앱이 켜지고 지도와 카페가 보임. 알림을 눌러 들어가도 같음', async (p) => {
      const e0 = p.event.bind(p); let sw = null; p.event = (m, a) => { if (m === 'Network.responseReceived' && /unpkg\.com\/.*maplibre-gl\.js/.test(a.response.url)) sw = !!a.response.fromServiceWorker; e0(m, a); };
      await p.go(''); await 넣어둠(p);
      for (const q of ['', '?nt=friend']) { 답없음(p, 1); const t = Date.now(); await p.cdp('Page.navigate', { url: 'https://cafemap.kr/' + q }); await p.until('window.cafeMap&&!document.getElementById("splash")&&document.getElementById("loading").hidden', 16000, (q ? '알림으로 들어가니 ' : '') + '답이 없을 때 앱이 켜지지 않음'); await p.until('cafeMap.getStyle()&&cafeMap.getStyle().layers.length>20', 4000, '바탕 지도의 모양이 없음'); ok(Date.now() - t < 14000, '켜지는 데 ' + (Date.now() - t) / 1000 + '초'); await p.sees(/이 화면 \d+곳/, { ms: 6000 }); same(sw, true, '지도 프로그램을 폰에 넣어 둔 것으로 씀'); await p.sees('인터넷이 연결되지 않아 저장된 지도를 보여 드려요', { in: '#netoff', ms: 9000 }); 답없음(p, 0); await p.until('!document.getElementById("netoff")', 16000, '인터넷이 돌아왔는데 안내가 남음'); await p.cdp('Page.navigate', { url: 'about:blank' }); await wait(300); }
      p.errs.length = 0; await p.go(''); await p.look();
    }, { 길이: 90000 }],
  ]);
  add('새 버전 검증판', 검증판(1), [
    ['B1035', '검증판을 켜면 앱에 다시 들어와도 검증판이고, 표시를 눌러 원래 버전으로 돌아옴', async (p) => {
      await 켜기(p); await 켜짐(p); await p.calm(2500); await p.sees({ css: '#nextbtn' }); await p.look(); await p.go(''); same(await 자리(p), 'next.html', '다시 들어온 주소'); await p.go('?nt=friend', { fly: false }); same(await 자리(p), 'next.html', '알림으로 들어온 주소'); await p.home();
      await p.run('window.cafeShareApp()'); await p.tap('링크 복사', { in: '#vsheet' }); same(await link(p), (await p.run('location.origin+"/"')), '검증판에서 공유한 앱 주소'); await p.home();
      await p.tap('#nextbtn'); await p.sees('새 버전 검증판을 쓰는 중이에요', { in: '#fral' }); await p.calm(); await p.look(); await p.tap('계속 쓰기', { in: '#fral' }); await p.gone({ css: '#fral' }); same(await 자리(p), 'next.html', '계속 쓰기를 누른 뒤');
      await p.tap('#nextbtn'); await p.tap('원래 버전으로', { in: '#fral', calm: 0 }); await p.until('!/next\\.html$/.test(location.pathname)', 5000, '원래 버전으로 가지 않음'); await 켜짐(p); await p.calm(2500); ok(!await p.has({ css: '#nextbtn' }), '원래 버전에 검증판 표시가 남음'); await p.go(''); same(await 자리(p), '', '끈 뒤 다시 들어온 주소');
    }, { 길이: 60000 }],
    ['B1043', '검증판은 버스와 지하철을 시험용 서버에 묻고, 저장하는 것은 이용자 서버로 보냄. 끄면 모두 이용자 서버로 감', async (p) => {
      const sv = async (n) => { const l = p.world.asked; l.length = 0; await search(p, '낙성대역', /^낙성대역.*2호선/); await p.until(() => document.querySelector('#nsheet .subcols'), 6000, '역 창이 뜨지 않음'); await wait(600); const w = l.filter((x) => x.relay && x.host.startsWith('cafemap-')), h = (f) => [...new Set(w.filter(f).map((x) => x.host.split('.')[0]))].join(); same(h((x) => x.p === '/sub'), n, '지하철 도착을 물은 서버'); same(w.filter((x) => x.host.startsWith('cafemap-next') && (x.m === 'POST' || /^\/(push|pic|ask|share|lic)/.test(x.p))).map((x) => x.p).join(), '', '시험용 서버로 간 저장'); await p.home(); };
      await sv('cafemap-blog'); await 켜기(p); await 켜짐(p); await p.calm(2500); await sv('cafemap-next');
      await p.tap('#nextbtn'); await p.tap('원래 버전으로', { in: '#fral', calm: 0 }); await p.until('!/next\\.html$/.test(location.pathname)', 5000, '원래 버전으로 가지 않음'); await 켜짐(p); await p.calm(2500); await sv('cafemap-blog');
    }, { 길이: 60000 }],
  ]);
  add('새 버전 검증판: 켜지지 않을 때', 검증판(1, 1), [
    ['B1035', '검증판이 켜지지 않으면 다음에 들어올 때 원래 버전으로 열고 스위치를 끔', async (p) => {
      await 켜기(p); await p.until('localStorage.getItem("cafemap.nextTry")==="x"', 8000, '막힌 것을 적지 않음'); await p.go('', { fly: false }); same(await 자리(p), '', '막힌 뒤 다시 들어온 주소'); await p.sees('새 버전 검증판이 켜지지 않아 원래 버전으로 열었어요', { ms: 6000 }); same(await p.run('localStorage.getItem("cafemap.next")'), null, '스위치'); p.errs.length = 0;
    }, { 길이: 50000 }],
    ['B1035 오류 화면', '검증판의 오류 화면에서 원래 버전으로 돌아감', async (p) => {
      await 켜기(p); await p.sees('원래 버전으로', { ms: 15000 }); await p.tap('원래 버전으로', { calm: 0 }); await p.until('!/next\\.html$/.test(location.pathname)', 5000, '원래 버전으로 가지 않음'); await 켜짐(p); await p.calm(2500); same(await p.run('localStorage.getItem("cafemap.next")'), null, '스위치'); p.errs.length = 0;
    }, { 길이: 50000 }],
  ]);
  add('새 버전 검증판: 운영자가 아닐 때', 검증판(0), [
    ['B1035 남', '운영자가 아니면 마이에 스위치가 없고 검증판 주소로 들어와도 원래 버전', async (p) => {
      await p.tap('[data-tab=me]'); ok(!await p.has('새 버전 검증판', '#panel') && !await p.has('상황 시험 모드', '#panel'), '보통 사용자의 마이에 운영자 줄이 보임'); await p.home();
      await p.go('next.html', { fly: false }); same(await 자리(p), '', '검증판 주소로 들어온 뒤'); ok(!await p.has({ css: '#nextbtn' }), '보통 사용자에게 검증판 표시가 보임');
    }, { 길이: 40000 }],
  ]);
  add('들어갈 때 지도에 쓰는 파일', { phone: phone(ME, SPOT.강남), seed: (db, now) => people(db, now, ME), 전체: true, start: async () => {} }, [
    ['B1289', '앱에 들어가면 지도를 만들기 전에 경계 파일을 한 번만 받고, 그것을 못 받아도 다시 받아 경계가 그려짐', async (p) => {
      await p.before('Object.defineProperty(window,"cafeMap",{configurable:true,set(v){window.__mk=performance.now();Object.defineProperty(window,"cafeMap",{value:v,writable:true,configurable:true})}});');
      await p.go(''); const r = await p.run('[performance.getEntriesByType("resource").filter(function(e){return /bounds\\.json$/.test(e.name)}).map(function(e){return e.startTime}),window.__mk]');
      same(r[0].length, 1, '경계 파일을 받은 횟수'); ok(r[0][0] < r[1], '지도를 만든 뒤에야 경계 파일을 부름'); ok(await p.run('!!cafeMap.getLayer("boundary_3s")'), '시도 경계가 없음');
      await p.before('(()=>{const f=window.fetch;let n=0;window.fetch=function(u){return /bounds\\.json$/.test(u&&u.url||u)&&!n++?Promise.reject(new TypeError("끊김")):f.apply(this,arguments)}})();');
      await p.go(''); await p.until('!!cafeMap.getLayer("boundary_3s")', 8000, '경계 파일을 한 번 못 받으니 경계가 없음');
    }, { 길이: 40000 }],
  ]);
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

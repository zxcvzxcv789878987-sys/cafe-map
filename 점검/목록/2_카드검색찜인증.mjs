// 카페 카드, 검색, 찜, 인증을 끝까지 써 보며 찾은 버그(B848). 자료가 늦게 오거나 못 올 때와 두 번 누를 때를 주로 본다
import { inflateSync } from 'node:zlib';
import { ok, same, near, alone, cheer, openCafe, search, see, settings, spotOf, wait, Fail, 사람 } from '../틀/손.mjs';
import { 찜하기 } from './2_뒤로가기.mjs';
const { ME, PAL, SPOT, phone, people, keyOf, own } = 사람;
const seed = (db, now) => people(db, now, ME, PAL), never = () => new Promise(() => {}), KBAD = '지금은 찾을 수 없어요. 잠시 뒤 다시 해 주세요';
// 카페의 이름표. 카드를 열면 앱이 그 카페에 올라온 링크를 이 이름표로 묻는다
const cid = async (p) => { for (let k = 0; k < 40; k++) { const l = p.asked('/share').filter((x) => x.q.c); if (l.length) return l[l.length - 1].q.c; await wait(50); } throw new Fail('카페 이름표를 알 수 없음'); };
// 서버 자료를 쥐고 있다가 부르면 준다
const held = (p, K) => { let give; const late = new Promise((r) => { give = r; }); for (const k of K) p.world.slow.set(k, late); return () => { give(); for (const k of K) p.world.slow.delete(k); }; };
const ago = (p, d) => p.net.clock.now() - d * 864e5, up = async (p) => { await p.drag(188, 440, 188, 60, 160); await p.calm(1500); };
const link = async (p, id) => { await p.go('?cafe=' + id, { fly: false, calm: 200 }); await p.sees({ css: '#panel h1.hcopy' }, { ms: 9000 }); await wait(400); };
const tab = (p, t) => p.tap(t, { in: '.otseg' });
// 카카오 장소 찾기와 주소 찾기를 바꿔 끼운다. how: 'ERROR'(실패를 알림), null(끝내 답하지 않음), 1(원래대로)
const kakao = async (p, how) => { await p.until('window.kakao&&kakao.maps&&kakao.maps.services', 5000, '카카오 도구가 켜지지 않음'); await p.run((how) => { const S = kakao.maps.services, P = S.Places.prototype, G = S.Geocoder.prototype; window.__kk = window.__kk || [P.keywordSearch, G.addressSearch]; window.__kn = 0; const f = (q, cb) => { window.__kn++; if (how) setTimeout(() => cb([], how), 20); }; P.keywordSearch = how === 1 ? window.__kk[0] : f; G.addressSearch = how === 1 ? window.__kk[1] : f; }, how); };
// 화면을 찍은 PNG를 점의 색으로 푼다. at(x, y)는 [빨강, 초록, 파랑]
const png = (b64) => {
  const b = Buffer.from(b64, 'base64'), d = []; let w, h, c;
  for (let o = 8; o < b.length;) { const n = b.readUInt32BE(o), k = b.toString('latin1', o + 4, o + 8), q = b.subarray(o + 8, o + 8 + n); if (k === 'IHDR') { w = q.readUInt32BE(0); h = q.readUInt32BE(4); c = q[9] === 6 ? 4 : 3; } if (k === 'IDAT') d.push(q); o += 12 + n; }
  const r = inflateSync(Buffer.concat(d)), s = w * c, m = Buffer.alloc(h * s);
  for (let y = 0; y < h; y++) for (let x = 0, f = r[y * (s + 1)]; x < s; x++) { const A = x >= c ? m[y * s + x - c] : 0, B = y ? m[(y - 1) * s + x] : 0, C = x >= c && y ? m[(y - 1) * s + x - c] : 0, g = A + B - C, a = Math.abs(g - A), u = Math.abs(g - B), e = Math.abs(g - C); m[y * s + x] = (r[y * (s + 1) + 1 + x] + (f === 1 ? A : f === 2 ? B : f === 3 ? (A + B) >> 1 : f === 4 ? (a <= u && a <= e ? A : u <= e ? B : C) : 0)) & 255; }
  return { w, h, at: (x, y) => [m[y * s + x * c], m[y * s + x * c + 1], m[y * s + x * c + 2]] };
};
// 화면 맨 위 h px에서, 그대로 찍은 그림과 잘라 찍은 그림이 다른 점의 수. 크롬이 그리지 않고 건너뛴 자리는 잘라 찍으면 다시 그려진다
const holes = async (p, W, h) => { const o = { format: 'png' }, a = png((await p.cdp('Page.captureScreenshot', o, 8000)).data), b = png((await p.cdp('Page.captureScreenshot', { ...o, clip: { x: 0, y: 0, width: W, height: h, scale: 1 } }, 8000)).data); let n = 0; for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { const i = a.at(x, y), j = b.at(x, y); if (Math.abs(i[0] - j[0]) + Math.abs(i[1] - j[1]) + Math.abs(i[2] - j[2]) > 9) n++; } return n; };
export default function (add) {
  // B1172 투명 버튼 에그를 열기 전 찜 화면
  const 투명 = async (p) => {
    await p.tap('[data-tab=want]'); await p.sees('찜 0', { in: '#panel .eggseg' }); await p.look(); const q = await p.run(() => { const r = (e) => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; }, g = document.querySelector('#panel .eggseg'), t = document.createRange(); t.selectNodeContents(g.querySelector('b')); return { g: r(g), b: r(g.querySelector('b')), t: r(t) }; });
    same(await p.run(() => document.querySelector('#panel .mycafe .empty').innerText.trim()), '하트를 눌러 찜해보세요!', '찜이 없을 때의 문구'); near(q.b[0] - q.g[0], q.g[2] - q.b[2], .5, '찜 칸의 왼쪽과 오른쪽 틈'); ok(q.b[2] - q.b[0] > q.g[2] - q.g[0] - 12, '찜 칸이 바를 다 채우지 않음 ' + JSON.stringify(q)); near((q.t[0] + q.t[2]) / 2, (q.g[0] + q.g[2]) / 2, 1, '찜 글자의 가운데');
    const y = (q.g[1] + q.g[3]) / 2, x = (k) => q.g[0] + (q.g[2] - q.g[0]) * k, 띠 = async () => (await p.cdp('Page.captureScreenshot', { format: 'png', clip: { x: q.g[0], y: q.g[1], width: q.g[2] - q.g[0], height: q.g[3] - q.g[1], scale: 1 } }, 8000)).data, 손 = (k) => p.run((x, y) => getComputedStyle(document.elementFromPoint(x, y)).cursor, x(k), y);
    const 다름 = async (what) => { const A = png(앞), B = png(await 띠()), d = []; for (let y = 0; y < A.h; y++) for (let x = 0; x < A.w; x++) { const u = A.at(x, y), v = B.at(x, y), m = Math.max(...u.map((c, i) => Math.abs(c - v[i]))); if (m) d.push([x, y, m]); } const big = d.filter((e) => e[2] > 3), r = (l) => l.length + '점, 가로 ' + Math.min(...l.map((e) => e[0])) + '~' + Math.max(...l.map((e) => e[0])) + ', 세로 ' + Math.min(...l.map((e) => e[1])) + '~' + Math.max(...l.map((e) => e[1])) + ', 가장 큰 차이 ' + Math.max(...l.map((e) => e[2])); if (d.length) console.error('B1172 달라진 점', what, r(d)); ok(!big.length, what + ' 투명 버튼 자리가 드러남' + (big.length ? ' (' + r(big) + ')' : '')); };
    const 앞 = await 띠(); same(await 손(.8), await 손(.2), '투명 버튼 위의 마우스 모양'); if (p.pc) { await p.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x(.8), y }); await wait(300); await 다름('마우스를 올리면'); }
    ok(!await p.run(() => document.querySelector('#panel .eggseg > button:focus')), '시험 준비'); const 눌 = (t) => p.pc ? p.cdp('Input.dispatchMouseEvent', { type: t ? 'mousePressed' : 'mouseReleased', x: x(.8), y, button: 'left', buttons: t, clickCount: 1 }) : p.touch(t ? 'touchStart' : 'touchEnd', t ? [[x(.8), y]] : []);
    await 눌(1); await wait(200); await 다름('누르는 동안'); await 눌(0); await wait(400); await 다름('누른 뒤'); for (let k = 0; k < 60 && !(p.world.db.get('v2/xp/' + ME.u + '/egg') || {}).qmark2; k++) await wait(100); ok((p.world.db.get('v2/xp/' + ME.u + '/egg') || {}).qmark2, '바의 오른쪽 절반을 눌러도 이스터 에그가 기록되지 않음');
    return q;
  };
  add('투명 버튼을 열기 전 찜 화면', { 전체: true, phone: phone(ME), seed }, [['B1172', '찜 칸이 바를 다 채우고, 오른쪽 절반의 투명 버튼은 보이지 않게 눌림', async (p) => {
    const q = await 투명(p); p.world.db.set('v2/xp/' + ME.u + '/egs', { qmark2: ago(p, 0) - 9e5 }); await p.go(''); await p.tap('[data-tab=want]'); await p.sees('메모 0', { in: '#panel .mcseg' }); const g = await p.rect('#panel .mcseg'); near(g.y, q.g[1], .5, '연 뒤 탭 바의 자리'); near(g.h, q.g[3] - q.g[1], .5, '연 뒤 탭 바의 높이');
  }]]);
  add('컴퓨터에서 투명 버튼을 열기 전 찜 화면', { 전체: true, phone: { ...phone(ME), phone: 'pc', w: 1366, h: 768 }, seed }, [['B1172', '컴퓨터: 마우스를 올리거나 눌러도 투명 버튼 자리가 드러나지 않음', async (p) => { await 투명(p); }]]);
  add('카드보다 늦게 온 자료', { phone: phone(ME), seed }, [
    ['B899', '링크로 연 카드에 늦게 온 인증, 제보, 찜이 바로 나옴', async (p) => {
      await openCafe(p); const id = await cid(p), db = p.world.db, t = ago(p, 1); await p.home();
      db.set('v2/seats/' + id + '/astranger0001', { o: 1, c: 'n', t }); db.set('v2/gone/' + id, { agone0000001: { t }, agone0000002: { t } }); db.set('v2/want/' + ME.u + '/' + id, true);
      const give = held(p, ['/v2/seats', '/v2/gone', '/v2/want']);
      try { await link(p, id); await up(p); ok(!await p.has('1명 인증', '#panel'), '아직 안 온 인증이 보임'); give(); await p.sees('1명 인증', { in: '#panel' }); await p.sees('문을 닫았다는 제보 2명', { in: '#panel .gonebar' }); same(await p.run('document.querySelector("#panel .ohw").getAttribute("aria-pressed")'), 'true', '늦게 온 찜'); await p.look(); }
      finally { give(); for (const k of ['v2/seats', 'v2/gone', 'v2/want/' + ME.u]) db.set(k, null); await p.go(''); }
    }, { 전체: true }],
    ['B899', '링크로 연 카드에 늦게 온 부탁 원두 셋(콘센트, 링크, 피드)이 바로 나옴', async (p) => {
      await openCafe(p); const id = await cid(p), db = p.world.db, t = ago(p, 1), K = ['asks', 'pasks', 'rasks']; await p.home(); for (const k of K) db.set('v2/' + k + '/' + id, { astranger0001: { a: 2000, t } });
      const give = held(p, K.map((k) => '/v2/' + k)), n = () => p.run('[].filter.call(document.querySelectorAll("#panel .omask,#panel .obpill"),function(e){return /2,000/.test(e.textContent)}).length');
      try { await link(p, id); await p.until('!document.querySelector("#panel .oblog.wait")', 6000, '글 칸이 회색으로 남음'); same(await n(), 0, '아직 안 온 부탁'); give(); await wait(1200); same(await n(), 3, '늦게 온 부탁 원두 표시'); await p.look(); }
      finally { give(); for (const k of K) db.set('v2/' + k, null); await p.go(''); }
    }, { 전체: true }],
    ['B899', '올리기 목록을 펼치거나 링크 주소를 적는 중에 늦게 온 자료가 그것을 지우지 않음', async (p) => {
      await openCafe(p); const id = await cid(p), db = p.world.db, U = 'https://blog.naver.com/example_a/100000123'; await p.home(); db.set('v2/pasks/' + id, { astranger0001: { a: 2000, t: ago(p, 1) } }); db.set('v2/asks/' + id, { astranger0001: { a: 3000, t: ago(p, 1) } }); const give = held(p, ['/v2/pasks']), give2 = held(p, ['/v2/asks']);
      try {
        await link(p, id); await up(p); await p.until('!document.querySelector("#panel .oblog.wait")', 6000, '글 칸이 회색으로 남음'); await p.tap({ css: '#panel .obadd' }); await p.sees('후기 링크 올리기', { in: '#panel .obupl' }); give(); await wait(1200); await p.tap('후기 링크 올리기', { in: '#panel .obupl' });
        await p.type(U, { css: '#panel .obshf input' }); give2(); await wait(1500); same(await p.run('(document.querySelector("#panel .obshf input")||{}).value'), U, '적던 주소');
      } finally { give(); give2(); db.set('v2/pasks', null); db.set('v2/asks', null); await p.go(''); }
    }, { 전체: true }],
    ['B899', '카드를 읽는 중에 원두 자료가 늦게 와도 보던 자리와 고른 탭이 그대로', async (p) => {
      await p.go(''); await openCafe(p); const id = await cid(p); await p.home(); other(p, { 'egs/qmark2': ago(p, 3), ['memo/' + id]: { m: '늦게 온 메모', t: ago(p, 3) } }); const give = held(p, ['/v2/xp']);
      try {
        await link(p, id); await up(p); await tab(p, '매장 정보'); await wait(700); const at = () => p.run(() => [(document.querySelector('.otseg .on') || {}).textContent, Math.round(document.querySelector('#panel .otabs').getBoundingClientRect().top), document.querySelector('#panel .omemol') ? 1 : 0]), a = await at(); ok(a[1] < 200, '탭 줄이 맨 위로 올라가지 않음'); same(a[2], 0, '아직 오지 않은 메모');
        give(); await p.until('document.querySelector("#panel .omemol")', 5000, '늦게 온 메모가 카드에 없음'); await wait(600); const b = await at(); same(b[0], a[0], '고른 탭'); near(b[1], a[1], 4, '보던 자리');
      } finally { give(); await p.go(''); }
    }, { 전체: true }],
    ['B899', '떠 있는 이 화면 목록에도 늦게 온 콘센트 인증이 바로 나옴', async (p) => {
      await p.go(''); const nm = await openCafe(p), id = await cid(p), db = p.world.db; await p.home(); db.set('v2/seats/' + id + '/astranger0001', { o: 1, c: 'n', t: ago(p, 1) }); const give = held(p, ['/v2/seats']), row = (n) => p.run((n) => [].filter.call(document.querySelectorAll('#panel .hrow'), (e) => e.querySelector('.name').textContent === n).map((e) => !!e.querySelector('.tag')), n);
      try { await p.go(''); await p.tap('#count'); await wait(500); same((await row(nm)).join(), 'false', nm + ' 줄(인증이 오기 전)'); give(); await wait(1500); same((await row(nm)).join(), 'true', nm + ' 줄(인증이 온 뒤)'); await p.look(); } finally { give(); db.set('v2/seats', null); await p.go(''); }
    }, { 전체: true }],
    ['B899', '대형 기준을 옮기는 대로 카드의 대형 카페 표시가 바뀌고, 뒤로 닫아도 보던 자리와 탭이 그대로', async (p) => {
      await p.home(); await openCafe(p); await up(p); await tab(p, '매장 정보'); await wait(500); await p.run('document.querySelector("#panel .dours").scrollTop=0'); await wait(200); const big = () => p.has('대형 카페', '#panel .obig'), set = (v) => p.run('(function(){var e=document.querySelector("#xinfo input[type=range]");e.value=' + v + ';e.dispatchEvent(new Event("input",{bubbles:true}))})()'), py = parseInt(await p.text('#panel .obig .py'), 10); ok(py > 0, '넓이를 모르는 카페가 열림');
      await p.tap({ css: '#panel .obig' }); await p.sees('대형 기준', { in: '#xinfo' }); await set(300); await wait(100); same(await big(), py >= 300, '기준 300평일 때 표시'); await set(30); await wait(100); same(await big(), py >= 30, '기준 30평일 때 표시'); await set(100); await p.back(); same(await big(), py >= 100, '닫은 뒤 표시'); same(await p.text('.otseg .on'), '매장 정보', '고른 탭'); await p.look();
    }],
  ]);
  add('받는 사이에 누른 것', { phone: phone(ME), seed, 전체: true }, [
    ['B913', '앱에 들어오자마자 누른 찜과 인증이 늦게 온 옛 자료에 지워지지 않음', async (p) => {
      const db = p.world.db, at = (k) => { const o = db.get(k) || {}; for (const c in o) if (o[c][keyOf(ME, c)]) return 1; return 0; };
      await p.before('(function(){var F=window.fetch;window.__old=[];window.fetch=function(u,o){var r=F.apply(this,arguments);if(/\\/v2\\/(want\\/[^/]+|seats)\\.json/.test(String(u&&u.url||u))&&!(o&&o.method&&o.method!=="GET"))return r.then(function(x){return x.text()}).then(function(b){return new Promise(function(f){window.__old.push(function(){f(new Response(b,{status:200,headers:{"Content-Type":"application/json"}}))})})});return r}})()');
      await p.go(''); const nm = await openCafe(p); await p.move(await spotOf(p, nm), { speed: null }); await up(p); await p.tap({ css: '#panel .ohw' }); await p.tap('콘센트 인증하기', { in: '#panel' }); await p.tap({ css: '#osheet .oshop' }, { nth: 0 }); await p.tap('인증하기', { in: '#osheet .oshgo, #osheet' }); await p.sees({ css: '#panel .ommine' }, { ms: 6000 }); await cheer(p); await p.until(() => true); ok(db.get('v2/want/' + ME.u) && at('v2/seats'), '찜이나 인증이 서버에 올라가지 않음');
      ok(await p.run('window.__old.length') >= 2, '쥐고 있는 옛 자료가 없음'); await p.run('window.__old.splice(0).forEach(function(f){f()})'); await wait(1200); same(await p.run('document.querySelector("#panel .ohw").getAttribute("aria-pressed")'), 'true', '늦게 온 자료 뒤의 찜'); await p.sees({ css: '#panel .ommine' }, { what: '늦게 온 자료가 내 인증을 지움' }); await p.look();
    }],
  ]);
  add('받는 사이에 누른 정류장 찜', { phone: phone(ME, SPOT.강남), seed, 전체: true }, [
    ['B913', '앱에 들어오자마자 누른 정류장 찜이 늦게 온 옛 자료에 지워지지 않음', async (p) => {
      await p.before('(function(){var F=window.fetch;window.__old=[];window.fetch=function(u,o){var r=F.apply(this,arguments);if(/\\/v2\\/favx\\/[^/]+\\.json/.test(String(u&&u.url||u))&&!(o&&o.method&&o.method!=="GET"))return r.then(function(x){return x.text()}).then(function(b){return new Promise(function(f){window.__old.push(function(){f(new Response(b,{status:200,headers:{"Content-Type":"application/json"}}))})})});return r}})()');
      await p.go(''); await search(p, '강남역', /정류장 번호/); await p.tap('정류장 찜', { in: '#nsheet' }); await wait(1500); ok(Object.keys(p.world.db.get('v2/favx/' + ME.u) || {}).length, '정류장 찜이 서버에 올라가지 않음');
      ok(await p.run('window.__old.length'), '쥐고 있는 옛 자료가 없음'); await p.run('window.__old.splice(0).forEach(function(f){f()})'); await wait(1500); await p.home(); await p.tap('[data-tab=want]'); await p.sees(/정류장 번호/, { in: '#panel', what: '늦게 온 자료가 정류장 찜을 지움' }); await p.look();
    }],
  ]);
  // 다른 기기가 기록을 올린 것처럼 서버의 판 번호(rv)를 올려 둔다
  const X = 'v2/xp/' + ME.u, memoOf = (p, id) => (p.world.db.get(X + '/memo/' + id) || {}).m, other = (p, o) => { for (const k in o) p.world.db.set(X + '/' + k, o[k]); p.world.db.set(X + '/rv', (p.world.db.get(X + '/rv') || 0) + 3); };
  const withMemo = async (p) => { await openCafe(p); const id = await cid(p), t = ago(p, 3); await p.home(); p.world.db.set('v2/want/' + ME.u + '/' + id, true); other(p, { 'egs/qmark2': t, ['memo/' + id]: { m: '창가가 조용함', t }, ['pin/c' + id]: t }); await link(p, id); await up(p); await p.sees('창가가 조용함', { in: '#panel .omemol' }); await wait(1200); return id; };
  const unpin = async (p) => { await p.go(''); await p.tap('찜', { in: '#tabbar' }); await p.sees('고정 1', { in: '#panel' }); const r = await p.rect('#panel .mcrow .row'); await p.hold(r.x + 90, r.y + r.h / 2, 700); await p.tap('고정 해제'); await p.gone('고정 1', { in: '#panel' }); };
  add('두 기기를 같이 쓸 때의 메모와 고정', { phone: phone(ME), seed, 전체: true }, [
    ['B917', '다른 기기가 기록을 올린 뒤에 고치고 지운 메모, 푼 고정이 되돌아가지 않음', async (p) => {
      const id = await withMemo(p);
      await p.until('localStorage["cafemap.xpDirty"]==="null"||!localStorage["cafemap.xpDirty"]', 8000, '앞서 바뀐 기록이 서버에 올라가지 않음'); await p.tap({ css: '#panel .omemol' }); await p.type('콘센트가 많음', { css: '#xinfo .memota' }); other(p, {}); await p.tap('저장', { in: '#xinfo' }); await wait(2600); same(memoOf(p, id), '콘센트가 많음', '서버에 남은 메모'); await p.sees('콘센트가 많음', { in: '#panel .omemol' });
      await p.tap({ css: '#panel .omemol' }); await p.sees('지우기', { in: '#xinfo' }); other(p, {}); await p.tap('지우기', { in: '#xinfo' }); await wait(2600); same(memoOf(p, id), undefined, '지운 메모가 서버에'); ok(!await p.has({ css: '#panel .omemol' }), '지운 메모가 카드에 남음');
      await unpin(p); other(p, { ['pin/c' + id]: ago(p, 3) }); await p.leave(); await wait(400); await p.enter(); await wait(2600); ok(!await p.has('고정 1', '#panel'), '푼 고정이 다른 기기의 옛것 때문에 되살아남');
    }],
    ['B917', '다른 기기에서 지운 메모와 푼 고정이 이 폰의 옛것 때문에 되살아나지 않음', async (p) => {
      const id = await withMemo(p), db = p.world.db; await p.go(''); await p.tap('찜', { in: '#tabbar' }); await p.sees('고정 1', { in: '#panel' });
      db.set(X + '/memo', null); db.set(X + '/pin', null); other(p, { del: { ['memo|' + id]: p.net.clock.now(), ['pin|c' + id]: p.net.clock.now() } }); await p.leave(); await wait(400); await p.enter(); await wait(2600);
      ok(!await p.has('고정 1', '#panel'), '다른 기기에서 푼 고정이 그대로'); await p.sees('메모 0', { in: '#panel' }); await p.look();
    }],
  ]);
  add('부탁을 두 번 누르기', { phone: phone(ME), seed, 전체: true }, [
    ['B900', '부탁이 올라가는 동안 또 걸 수 없고 원두가 한 번만 나감', async (p) => {
      const db = p.world.db, sp = () => (db.get('v2/xp/' + ME.u) || {}).sp || 0, a = sp(); await openCafe(p); await up(p); const give = held(p, ['/v2/asks']);
      try {
        await p.tap('원두 걸고 인증 부탁하기', { in: '#panel' }); await p.tap('원두 걸기', { in: '#xinfo', calm: 0 }); await wait(400);
        if (!await p.has({ css: '#xinfo' }) && await p.has('원두 걸고 인증 부탁하기', '#panel')) { await p.tap('원두 걸고 인증 부탁하기', { in: '#panel', calm: 0 }); await p.tap('원두 걸기', { in: '#xinfo', calm: 0 }); }
        else { await p.look({ calm: 100 }); const q = await p.rect('#xinfo .btn.pri'); if (q) await p.tapAt(q.x + q.w / 2, q.y + q.h / 2); }
        await wait(300); give(); await wait(2500); same(sp() - a, 2000, '나간 원두'); await p.sees('인증을 부탁했어요', { in: '#xinfo' });
      } finally { give(); }
    }],
  ]);
  add('부탁을 못 올릴 때', { phone: phone(ME), seed, 전체: true }, [
    ['B900', '부탁을 못 올리면 창이 그대로 있고 다시 걸 수 있음', async (p) => {
      const db = p.world.db, sp = () => (db.get('v2/xp/' + ME.u) || {}).sp || 0, a = sp(); await p.home(); db.set('v2/asks', null); await p.go(''); await openCafe(p); await up(p); p.world.slow.set('/v2/asks', 'deny');
      try { await p.tap('원두 걸고 인증 부탁하기', { in: '#panel' }); await p.tap('원두 걸기', { in: '#xinfo' }); await p.sees('부탁을 올리지 못했어요', { ms: 6000 }); await p.sees('원두 걸기', { in: '#xinfo' }); same(sp(), a, '못 올렸을 때 쓴 원두'); } finally { p.world.slow.delete('/v2/asks'); }
      await p.tap('원두 걸기', { in: '#xinfo' }); await p.sees('인증을 부탁했어요', { in: '#xinfo', ms: 6000 }); await wait(1200); same(sp() - a, 2000, '다시 걸어 나간 원두');
    }],
  ]);
  add('부탁 취소를 두 번 누르기', { phone: phone(ME), seed, 전체: true }, [
    ['B900', '30일이 지난 부탁에서 취소하기를 두 번 눌러도 원두가 한 번만 돌아옴', async (p) => {
      await p.home(); const db = p.world.db; db.set('v2/asks', null); await p.go(''); const nm = await openCafe(p), id = await cid(p), t = ago(p, 31); await p.home();
      db.set('v2/asks', { [id]: { [own(db, ME, id)]: { a: 2000, t } } }); db.set('v2/xp/' + ME.u, { ...db.get('v2/xp/' + ME.u), sp: 2000, spl: [{ t, a: 2000, r: '인증 부탁', c: nm, k: id }] }); await p.go(''); await p.sees(/30일 동안 아무도/, { in: '#xinfo', ms: 15000 }); await wait(500); const give = held(p, ['/v2/asks']);
      try { const q = await p.aim('취소하기', { in: '#xinfo' }); await p.tapAt(q.x, q.y); await wait(150); await p.tapAt(q.x, q.y); await wait(300); give(); await wait(2500); same(Object.values(db.get('v2/xp/' + ME.u).spl).filter((x) => x.r === '부탁 취소' && x.k === id).length, 1, '원두를 돌려받은 수'); } finally { give(); db.set('v2/asks', null); }
    }],
  ]);
  add('카드의 탭', { phone: phone(ME), seed, 전체: true }, [
    ['B901', '같은 건물의 카페 제목의 수와 카드 수가 같음', async (p) => {
      const R = '충민로 66'; await see(p, 127.12496, 37.47761, 17); const l = await p.run((R) => { const C = window.CAFES, o = []; for (let i = 0; i < C.name.length; i++) if (C.road[i] === R) o.push(C.name[i]); return o; }, R); ok(l.length > 13, R + '의 카페가 줄어 볼 수 없음 ' + l.length);
      await search(p, l[0]); await p.tap(new RegExp('^' + l[0].replace(/[()]/g, '.')), { in: '#panel' }); await p.calm(2500); await up(p); await tab(p, '매장 정보'); const r = await p.run(() => [parseInt([].filter.call(document.querySelectorAll('#panel h2'), (e) => /같은 건물의 카페/.test(e.textContent))[0].textContent.replace(/\D/g, ''), 10), document.querySelectorAll('#panel .osame .osc').length]); ok(r[0] > 12, '제목의 수 ' + r[0]); same(r[1], r[0], '카드 수'); await p.look();
    }],
    ['B902', '다음 열차가 떠난 뒤에는 그다음 열차로 바뀌고, 다 떠나면 사라짐', async (p) => {
      await p.home(); await p.before("var s=window.setInterval;window.setInterval=function(f,ms){arguments[1]=ms===15000?400:ms;return s.apply(window,arguments)}"); await p.go(''); await openCafe(p); await up(p); await tab(p, '매장 정보'); await p.sees({ css: '#panel .snext' }, { ms: 8000 }); const l = [await p.text('#panel .snext')];
      const go = async (m) => { await p.run('(function(){var f=Date.now;Date.now=function(){return f()+' + m * 6e4 + '}})()'); await wait(900); l.push(await p.run('(function(){var e=document.querySelector("#panel .snext");return e&&!e.hidden?e.textContent:"없음"})()')); }, say = () => ' (' + l.join(' > ') + ')';
      const first = parseInt(l[0].replace(/\D/g, ''), 10) || 0; await go(first + 1); ok(!/곧 도착/.test(l[1]) || !/곧 도착/.test(l[0]), '떠난 열차가 곧 도착으로 남음' + say()); ok(/분 뒤|곧 도착/.test(l[1]), '그다음 열차로 바뀌지 않음' + say()); await go(60); same(l[2], '없음', '한 시간 뒤 다음 열차 표시' + say());
    }],
    ['B906', '유튜브 답이 늦어도 글이 먼저 나오고 영상은 온 뒤에 들어감', async (p) => {
      await p.go(''); p.answer('/blog', async (q) => { if (q.v === 'yt') await wait(6000); return q.v === 'yt' ? { p: [{ t: '늦게 온 영상', u: 'https://www.youtube.com/watch?v=exampleA001', b: '예시 채널', d: '20261120', p: '' }] } : { p: [{ t: '예시 글', u: 'https://blog.naver.com/example_a/100000009', b: '예시 블로그 가', d: '20261120' }], i: [] }; });
      try { await openCafe(p); await up(p); await p.run('document.querySelector("#panel .dours").scrollTop=9999'); await p.sees('예시 글', { in: '#panel', ms: 4000, what: '유튜브 답을 기다리느라 글이 나오지 않음' }); ok(!await p.has('늦게 온 영상', '#panel'), '영상이 벌써 옴'); await p.sees('늦게 온 영상', { in: '#panel', ms: 6000 }); await p.sees('예시 글', { in: '#panel' }); await p.look(); } finally { p.world.answers.delete('/blog'); }
    }],
    ['B909', '피드를 받는 동안 회색 칸이 보이고, 받으면 사라짐', async (p) => {
      await p.go(''); const give = held(p, ['/v2/comm']);
      try { await openCafe(p); await up(p); await p.tap('피드', { in: '.otseg', calm: 0 }); await wait(500); same(await p.run('[].filter.call(document.querySelectorAll("#panel .fdsk"),function(e){var r=e.getBoundingClientRect();return r.width>80&&r.height>90}).length'), 3, '회색 칸 수'); give(); await p.gone({ css: '#panel .fdsk' }); await p.sees('아직 피드가 없어요', { in: '#panel' }); await p.look(); } finally { give(); }
    }],
    ['B907', '영업시간 제보에서 일요일 쉬는 날을 풀면 보이는 시간 그대로 보내짐', async (p) => {
      await p.go(''); await openCafe(p); const id = await cid(p), db = p.world.db, t = ago(p, 9); await p.home(); db.set('v2/hrsdec/' + id, { d: 1, h: '0900-2200,'.repeat(6) + 'x', t, a: t }); await p.go(''); await openCafe(p); await up(p); await p.tap(/에 닫아요|쉬는 날|에 열어요/, { in: '#panel .obasic' }); await p.tap('시간이 달라요', { in: '#panel' }); await p.sees('영업시간 제보', { in: '#xinfo' });
      same((await p.run('[].map.call(document.querySelectorAll("#xinfo .hrsf select"),function(e){return e.value})')).join(), '0900,2200', '채워진 시간'); await p.tap('일', { in: '#xinfo .dys' }); await p.tap('보내기', { in: '#xinfo' }); await p.sees('영업시간 제보를 보냈어요', { in: '#xinfo' }); same(db.get('v2/hrs/' + id + '/' + keyOf(ME, id)).h, Array(7).fill('0900-2200').join(), '보낸 시간');
    }],
  ]);
  add('카카오가 답하지 않거나 실패할 때', { phone: phone(ME), seed }, [
    ['B908', '답이 없으면 회색 줄에 멈추지 않고, 되풀이해 묻지 않음', async (p) => {
      await p.before("var s=window.setTimeout;window.setTimeout=function(f,ms){arguments[1]=ms===8000?1500:ms;return s.apply(window,arguments)}"); await p.go(''); await kakao(p, null); await search(p, '쀍뷁궯'); await p.sees(KBAD, { in: '#panel', ms: 6000 }); await wait(5000); same(await p.run('window.__kn'), 1, '카카오에 물은 수'); await p.look(); await kakao(p, 1); await p.home();
    }, { 전체: true }],
    ['B908', '실패하면 없는 곳이라 하지 않고, 같은 말로 다시 찾으면 나옴', async (p) => {
      await kakao(p, 'ERROR'); await search(p, '예시빌딩'); await p.sees(KBAD, { in: '#panel' }); await kakao(p, 1); await wait(3200); await search(p, '예시빌딩'); await p.sees(/^예시빌딩/, { in: '#panel .row' }); await p.look(); await p.home();
    }],
    ['B908', '내 장소 등록도 실패하면 없는 곳이라 하지 않고, 같은 말로 다시 찾으면 나옴', async (p) => {
      await p.go(''); await kakao(p, 'ERROR'); await p.tap('#q'); await p.tap('집', { in: '#panel .myp' }); await p.type('예시아파트'); await p.sees(KBAD, { in: '#panel' }); await p.look(); await kakao(p, 1); await wait(3200); await p.type('예시아파트'); await p.sees(/^예시아파트/, { in: '#panel .row' }); await p.look();
    }, { 전체: true }],
  ]);
  const mid = (p) => p.run('(function(){var r=cafeMap.getContainer().getBoundingClientRect();return [r.left+r.width/2,r.left]})()'), pc = (w, h) => ({ ...phone(ME, SPOT.강남), phone: 'pc', w, h });
  for (const [w, h] of [[1366, 768], [1100, 700]]) add('컴퓨터에서 고른 곳의 자리 ' + w, { phone: pc(w, h), seed }, [
    ['B910', '폭 ' + w + '에서 지도 왼쪽에 다 보이는 카페를 눌러도 지도가 밀리지 않음', async (p) => {
      await see(p, SPOT.강남[0], SPOT.강남[1], 17); const m = await mid(p), l = (await alone(p, 200, h - 160)).filter((a) => a.x > m[1] + 60 && a.x < m[1] + 330 && a.gap > 30); ok(l.length, '지도 왼쪽에 카페가 없음'); const c = () => p.run('(function(){var q=cafeMap.project([127.0276,37.4979]);return q.x})()'), a = await c(); await p.tapAt(l[0].x, l[0].y); await p.sees({ css: '#panel h1.hcopy' }); await wait(1200); near(await c(), a, 2, l[0].name + '을 누른 뒤 지도가 옆으로 움직임'); await p.look();
    }, { 전체: w > 1200 }],
    ['B910', '폭 ' + w + '에서 검색으로 찾아간 장소와 카페가 지도 가운데에 옴', async (p) => {
      await p.home(); await search(p, '예시빌딩'); await p.tap(/^예시빌딩/, { in: '#panel' }); await wait(2600); await p.calm(2500); const m = await mid(p), r = await p.rect('.plpin .pldot'); near(r.x + r.w / 2, m[0], 6, '고른 장소의 가로 자리'); await p.look(); await p.tap('#qClear');
      await search(p, '스타벅스 판교'); await p.tap(/^스타벅스/, { in: '#panel .row' }); await wait(2800); await p.calm(2500); const nm = await p.text('#panel h1.hcopy'), x = await p.run((n) => { const C = window.CAFES, c = cafeMap.getCenter(); let b = null, m = 1e9; for (let i = 0; i < C.lng.length; i++) if (C.name[i] === n) { const d = Math.hypot(C.lng[i] / 1e5 - c.lng, C.lat[i] / 1e5 - c.lat); if (d < m) { m = d; b = i; } } return cafeMap.project([C.lng[b] / 1e5, C.lat[b] / 1e5]).x + cafeMap.getContainer().getBoundingClientRect().left; }, nm); near(x, m[0], 60, nm + '의 가로 자리'); await p.look();
    }, { 전체: true }],
  ]);
  add('인증한 날과 닉네임', { phone: phone(ME, SPOT.강남), seed, 전체: true }, [
    ['B1050 B1275', '인증에는 한국 날짜만 적히고, 인증한 사람 창에 닉네임이 나오지 않으며 공개를 켜도 계정이 적히지 않음', async (p) => {
      const nm = await openCafe(p), id = await cid(p), db = p.world.db, day = Math.floor((p.net.clock.now() + 324e5) / 864e5) * 864e5 - 324e5, mine = () => db.get('v2/seats/' + id + '/' + keyOf(ME, id)); await p.home();
      db.set('v2/seats/' + id, { [own(db, PAL, id)]: { o: 1, c: 'n', t: day - 864e5, u: PAL.u } }); db.set('v2/pub/' + PAL.u, { n: PAL.n, t: day, log: [{ d: '2026-12-20', a: 1000, r: '콘센트 인증', c: nm }] });
      await p.go(''); await openCafe(p, nm); await up(p); await p.tap('1명 인증', { in: '#panel' }); await p.sees('사용자 1', { in: '#xinfo' }); await wait(600); ok(!(await p.text('#xinfo')).includes(PAL.n), '인증한 사람 창에 닉네임이 나옴'); await p.look(); await p.home();
      await p.move(await spotOf(p, nm), { speed: null }); await openCafe(p, nm); await up(p); await p.tap('콘센트 인증하기', { in: '#panel' }); await p.tap({ css: '#osheet .oshop' }, { nth: 0 }); await p.tap('인증하기', { in: '#osheet .oshgo, #osheet' }); await p.sees({ css: '#panel .ommine' }, { ms: 6000 }); await cheer(p);
      ok(mine(), '서버에 인증이 없음'); same(mine().t, day, '인증에 적힌 때'); same(mine().u, undefined, '공개하지 않았는데 적힌 계정'); await p.home();
      const id0 = mine(), pub = () => db.get('v2/pub/' + ME.u), 켜기 = async () => { await settings(p); await p.tap('내 기록 공개', { in: '#panel' }); await p.tap('공개하기', { in: '#xinfo' }); await p.look(); };
      await 켜기(); for (let k = 0; k < 60 && !(pub() && pub().log); k++) await wait(100); ok(pub() && pub().log, '공개본이 올라가지 않음'); const l = Object.values(pub().log), 이름 = (e) => /^새 (동네|브랜드)$/.test(e.r);
      ok(l.some((e) => /콘센트 인증$/.test(e.r) && e.d), '콘센트 인증 줄이나 날짜가 없음'); ok(!JSON.stringify(l).includes(nm), '공개본에 카페 이름이 있음'); same(l.filter((e) => e.c && !이름(e)).length, 0, '이름이 붙은 다른 줄'); ok(l.some((e) => e.r === '새 동네' && e.c), '새 동네 줄이 없음'); same(l.filter((e) => 이름(e) && e.d).length, 0, '날짜가 붙은 새 동네와 새 브랜드'); same(mine().u, undefined, '공개를 켠 뒤 인증에 적힌 계정'); same(mine().t, day, '공개를 켠 뒤 인증에 적힌 때');
      await p.home(); db.set('v2/seats/' + id + '/' + keyOf(ME, id), { ...id0, u: ME.u }); db.set('v2/pub/' + ME.u + '/log', [{ d: '2026-12-20', a: 1000, r: '콘센트 인증', c: nm }]); await p.run('localStorage.setItem("cafemap.pubV","2")'); await p.go(''); for (let k = 0; k < 80 && (mine().u || JSON.stringify(pub()).includes(nm)); k++) await wait(100); same(mine().u, undefined, '다시 들어온 뒤 예전 인증에 남은 계정'); ok(!JSON.stringify(pub()).includes(nm), '다시 들어온 뒤에도 예전 공개본에 카페 이름이 있음');
      await 켜기(); for (let k = 0; k < 40 && pub(); k++) await wait(100); ok(!pub(), '공개를 꺼도 공개본이 남음'); await p.home(); await p.move(SPOT.강남, { speed: null });
    }],
  ]);
  add('다른 기기에서 오늘 3곳을 인증한 뒤', { phone: phone(ME, SPOT.강남), seed, 전체: true }, [
    ['B1050', '오늘 네 번째 인증은 서버가 받지 않아 이 폰에만 남고, 다음 날 저절로 올라감', async (p) => {
      const nm = await openCafe(p), id = await cid(p), db = p.world.db, day = Math.floor((p.net.clock.now() + 324e5) / 864e5) * 864e5 - 324e5, mine = () => db.get('v2/seats/' + id + '/' + keyOf(ME, id)), 칸 = (t) => db.set('v2/kd/' + ME.u, Object.fromEntries(['a', 'b', 'c'].map((s, k) => [s, { c: 'exday' + k, t }]))); await p.home(); db.set('v2/seats/' + id, null); 칸(day);
      await p.go(''); await p.move(await spotOf(p, nm), { speed: null }); await openCafe(p, nm); await up(p); await p.tap('콘센트 인증하기', { in: '#panel' }); await p.tap({ css: '#osheet .oshop' }, { nth: 0 }); await p.tap('인증하기', { in: '#osheet .oshgo, #osheet', calm: 0 }); let 안내 = false; for (let k = 0; k < 120 && !안내; k++) { 안내 = await p.has(/인증은 이 폰에 저장했고/); if (!안내 && await p.has('확인')) await p.tap('확인', { calm: 0 }).catch(() => {}); await wait(120); } ok(안내, '이 폰에만 저장했다는 안내가 없음'); for (let k = 0; k < 40; k++) { if (await p.has('확인')) { k = 0; await p.tap('확인', { calm: 0 }).catch(() => {}); } await wait(100); } await p.sees({ css: '#panel .ommine' }, { ms: 6000 }); await p.look();
      ok(!mine(), '하루 3곳을 넘은 인증을 서버가 받음'); db.log.splice(0); await p.home(); 칸(day - 864e5); await p.go(''); for (let k = 0; k < 60 && !mine(); k++) await wait(100); ok(mine(), '다음 날 올라가지 않음'); same(mine().t, day, '올라간 인증에 적힌 날');
      same(Object.values(db.get('v2/kd/' + ME.u)).filter((x) => x.c === id && x.t === day).length, 1, '오늘 칸에 적힌 이 카페'); await p.move(SPOT.강남, { speed: null });
    }],
  ]);
  const 묻기 = (p) => p.sees('고른 시간을 지우고 나갈까요?', { ms: 3000 }), 제보창 = async (p) => { await tab(p, '매장 정보'); await p.tap('영업시간 제보', { in: '#panel' }); await p.sees('영업시간 제보', { in: '#xinfo' }); };
  for (const w of [320, 360]) add('좁은 폰 ' + w + '의 영업시간 제보', { phone: phone(ME, SPOT.강남, { o: { w, h: 740 } }), seed }, [
    ['B1095', '폭 ' + w + '에서 영업시간 제보의 시간과 요일 버튼이 창 안에 다 들어옴', async (p) => {
      await openCafe(p); await p.drag(w / 2, 440, w / 2, 60, 160); await p.calm(1500); await 제보창(p); const 넘침 = () => p.run('(function(){var f=document.querySelector("#xinfo .hrsf"),r=f.getBoundingClientRect().right+.5;return [].filter.call(f.querySelectorAll("select,button,span"),function(e){return e.getBoundingClientRect().right>r}).map(function(e){return e.textContent.slice(0,6)}).join()})()');
      same(await 넘침(), '', '창 밖으로 나간 것'); await p.look(); await p.tap('요일마다 시간이 달라요', { in: '#xinfo' }); same(await 넘침(), '', '요일마다 고를 때 창 밖으로 나간 것'); await p.look(); await p.back(); await p.gone({ css: '#xinfo' });
    }],
  ]);
  add('쓰던 제보와 신고', { phone: phone(ME), seed }, [
    ['B1085', '영업시간 제보에서 고른 시간이 있으면 나가기 전에 묻고, 고른 것이 없으면 바로 닫힘', async (p) => {
      await openCafe(p); await up(p); await 제보창(p); await p.back(); await p.gone({ css: '#xinfo' }); ok(!await p.has({ css: '#lvask' }), '고른 것이 없는데 물음');
      await 제보창(p); const 고름 = () => p.run('document.querySelector("#xinfo .hrsf select").value'); await p.run('(function(){var e=document.querySelector("#xinfo .hrsf select");e.value="0900";e.dispatchEvent(new Event("change"))})()'); await p.back(); await 묻기(p); await p.calm(1200); await p.look(); await p.tap('계속 쓰기'); await p.gone({ css: '#lvask' }); same(await 고름(), '0900', '계속 쓰기를 누른 뒤의 시간');
      await p.tap('닫기', { in: '#xinfo' }); await 묻기(p); await p.back(); await p.gone({ css: '#lvask' }); same(await 고름(), '0900', '묻는 창에서 뒤로 간 뒤의 시간'); await p.back(); await 묻기(p); await p.calm(1200); await p.tap('나가기'); await p.gone({ css: '#xinfo' }); await p.sees({ css: '#panel h1.hcopy' });
    }, { 길이: 50000 }],
    ['B1084', '올라온 글을 신고하면 그 글의 사진도 카드 맨 위에서 빠지고, 고른 종류에 남은 글이 없으면 모두 보기로 돌아감', async (p) => {
      const 그림 = (c) => 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="700" height="700"><rect width="700" height="700" fill="' + c + '"/></svg>'), U = 'https://www.instagram.com/p/exampleAA01/', 사진 = () => p.run('[].map.call(document.querySelectorAll("#panel .opc img"),function(e){return /tomato/.test(decodeURIComponent(e.src))?"신고":"남음"}).sort().join()');
      p.answer('/share', (q, now, b) => b && b.rep ? { ok: 1 } : { p: q.c ? [{ t: '신고할 글', u: U, b: 'Instagram', d: '20261220', p: 그림('tomato') }] : [] }); p.answer('/blog', (q) => q.v === 'yt' ? { p: [] } : { p: [{ t: (q.q || '카페') + ' 남는 글', u: 'https://blog.naver.com/example_a/100000009', b: '예시 블로그 가', d: '20261120', p: 그림('teal') }], i: [{ s: 그림('teal'), i: 그림('teal'), u: 'https://blog.naver.com/example_a/100000009', t: '남는 글', b: '예시 블로그 가', w: 700, h: 700 }] });
      try {
        await p.go(''); await openCafe(p); await p.until('document.querySelectorAll("#panel .opc img").length===2', 8000, '사진 두 장이 안 나옴'); await up(p); await p.tap({ css: '#panel .obddb' }); await p.tap(/^인스타그램/, { in: '.obddl' }); await p.sees('신고할 글', { in: '#panel' }); ok(!await p.has(/남는 글/, '#panel'), '고른 종류만 보이지 않음');
        await p.tap('더 보기', { in: '#panel .obrows' }); await p.tap('신고하기', { in: '#panel .psmenu' }); await p.type('광고 글이에요', '#xinfo textarea'); await p.tap('보내기', { in: '#xinfo' }); await p.sees('신고해서 이 글을 숨겼어요'); await p.calm(1500); ok(!await p.has('신고할 글', '#panel'), '신고한 글이 남음'); await p.sees(/남는 글/, { in: '#panel' }); await p.look(); same(await 사진(), '남음', '카드 맨 위 사진');
      } finally { p.world.answers.delete('/share'); p.world.answers.delete('/blog'); }
    }, { 전체: true, 길이: 50000 }],
    ['B1086', '정보 수정 제안의 카페 찾기에 내가 문 닫음으로 제안한 카페가 나오지 않음', async (p) => {
      await p.go(''); const nm = await openCafe(p), id = await cid(p), 찾기 = async () => { await p.home(); await p.tap('[data-tab=me]'); await p.tap(/^문의와 제보/, { in: '#panel' }); await p.tap(/^정보 수정 제안/, { in: '#xinfo' }); await p.type(nm, '#xinfo .gfind input'); await wait(700); return p.run((n) => [...document.querySelectorAll('#xinfo .gfl .rs')].filter((e) => e.textContent === n).length, nm); };
      const 전 = await 찾기(); ok(전 >= 1, '제안하기 전부터 찾기에 없어 볼 수 없음'); await p.home(); await openCafe(p, nm); await up(p); await tab(p, '매장 정보'); await p.tap({ css: '#panel .ofix' }); await p.tap('문을 닫았어요', { in: '#xinfo' }); await p.tap('보내기', { in: '#xinfo' }); await p.calm(1500); await p.go(''); await wait(800); same(await 찾기(), 전 - 1, '제안한 뒤 찾기에 나온 수');
    }, { 길이: 60000 }],
    ['B1083', '앱을 켜 둔 채 날이 바뀌면 장소 검색의 하루 한도가 풀리고, 달이 바뀌면 새로 연 카페도 새 달로 셈', async (p) => {
      await p.home(); await p.run('localStorage.setItem((Object.keys(localStorage).filter(function(k){return /placeDay$/.test(k)})[0]||"placeDay"),JSON.stringify({d:new Date().toDateString(),n:300}))'); await p.go(''); await kakao(p, 1); await search(p, '예시빌딩'); await wait(1500); ok(!await p.has(/^예시빌딩/, '#panel .row'), '한도를 다 썼는데 찾아져서 볼 수 없음');
      await p.home(); await p.run('(function(){var D=Date,f=D.now,ms=864e5;window.Date=function(){if(!(this instanceof D))return new D(f()+ms).toString();return arguments.length?new (Function.prototype.bind.apply(D,[null].concat([].slice.call(arguments)))):new D(f()+ms)};Date.prototype=D.prototype;Date.now=function(){return f()+ms};Date.UTC=D.UTC;Date.parse=D.parse})()'); await search(p, '예시빌딩'); await p.sees(/^예시빌딩/, { in: '#panel .row', ms: 6000 }); await p.look();
    }],
    ['B1094', '찜에서 연 정류장, 역, 카페는 뒤로 한 번에 보던 찜 목록으로 돌아옴', async (p) => {
      await p.go(''); await openCafe(p); if (!await p.has({ css: '#panel .ohw.on' })) await p.tap('#panel .oact.ohw'); await p.home(); for (const [r, t] of [[/정류장 번호/, '정류장 찜'], [/^강남역.*신분당/, '역 찜']]) { await search(p, '강남역', r); await p.tap(t, { in: '#nsheet' }); await p.home(); }
      await p.tap('[data-tab=want]'); const 줄 = () => p.run(() => [].map.call(document.querySelectorAll('#panel .mcrow .name'), (e) => e.textContent).join('|')), a = await 줄(), n = await p.run('document.querySelectorAll("#panel .mcrow").length'); ok(n >= 3, '찜한 것이 셋이 안 됨: ' + a);
      for (let k = 0; k < n; k++) { await p.tap({ css: '#panel .mcrow .name' }, { nth: k }); await p.until('document.querySelector("#nsheet.on, #panel h1.hcopy")', 9000, '줄을 눌러도 안 열림'); await p.calm(2500); await p.back(); await p.sees({ css: '#panel .mcrow' }, { ms: 4000, what: (k + 1) + '번째 줄에서 뒤로 갔는데 찜 목록이 아님' }); ok(!await p.has({ css: '#nsheet.on' }), '창이 남음'); same(await 줄(), a, '돌아온 찜 목록'); } await p.look(); await p.back(); same(await p.top(), 'map', '찜에서 뒤로 가면');
    }, { 전체: true, 길이: 70000 }],
  ]);
  add('공유로 찜하기', { phone: phone(ME, SPOT.강남), seed, 전체: true }, [
    ['B927', '공유로 찜하면 올린 글이 열린 카드의 SNS 후기에 바로 보임', async (p) => {
      const U = 'https://blog.naver.com/example_z/100000777', T = '예시로 공유한 글', post = []; p.answer('/share', (q, now, b) => b && b.u && !b.chk ? (post.push(b.c), { ok: 1, first: 1, pay: 1, x: { t: T, u: U, b: '예시 블로그 하', d: '20261222' } }) : q.peek ? { ok: 1, t: T, d: '' } : { p: [] });
      await p.go('?sht=' + encodeURIComponent(T) + '&shu=' + encodeURIComponent(U)); await p.sees('어느 카페인가요?'); await p.type('스타벅스 강남', '#ssheet input'); await wait(500); await p.tap({ css: '#ssheet .ssr' }); await p.tap('1곳 찜하기', { in: '#ssheet' });
      await p.sees('SNS에 올렸어요', { ms: 6000 }); same(post.length, 1, '서버에 올린 글'); await wait(400); ok((await p.run('document.querySelector("#panel .oblog").textContent')).includes(T), '올렸다고 하는데 카드의 SNS 후기에 그 글이 없음'); same(await p.run('document.querySelector("#panel .ohw").getAttribute("aria-pressed")'), 'true', '찜'); await up(p); await p.run('(function(){var s=document.querySelector("#panel .oblog"),d=s.closest(".dours,.scroll");if(d)d.scrollTop+=s.getBoundingClientRect().top-160})()'); await wait(300); await p.look();
    }],
  ]);
  add('찜 메뉴', { phone: phone(ME, SPOT.강남), seed, 전체: true }, [   // 앞 묶음에서 받은 원두로 레벨 업 창이 늦게 뜨므로 새로 켜서 본다
    ['B918', '찜 탭에서 메뉴를 띄운 동안 늦게 온 자료가 메뉴를 닫지 않음', async (p) => {
      await 찜하기(p); const give = held(p, ['/v2/want']); await p.go(''); await p.tap('찜', { in: '#tabbar' }); await p.sees({ css: '#panel .mcrow' }); await wait(900); const r = await p.rect('#panel .mcrow'); await p.hold(r.x + 120, r.y + r.h / 2); await p.sees('상단 고정', { in: '#mcdd' }); give(); await wait(1500);
      ok(await p.has('상단 고정', '#mcdd'), '늦게 온 자료가 상단 고정 메뉴를 닫음'); await p.tap('상단 고정', { in: '#mcdd' }); await p.sees('고정 1', { in: '#panel' }); await p.look(); await unpin(p);
    }],
    ['B918', '줄을 꾹 눌러 뜬 상단 고정 메뉴에서 바로 종류를 눌러도 종류 메뉴가 열림', async (p) => {
      await 찜하기(p); await p.tap('[data-tab=want]'); await p.sees({ css: '#panel .mcrow' }); const r = await p.rect('#panel .mcrow'); await p.hold(r.x + 120, r.y + r.h / 2); await p.sees('상단 고정', { in: '#mcdd' }); await p.tap('.mckind'); await p.sees('교통', { in: '#mcdd', ms: 1500, what: '종류를 눌러도 메뉴가 열리지 않음' }); await wait(400); ok(await p.has('교통', '#mcdd'), '열린 종류 메뉴가 저절로 닫힘'); await p.look(); await p.back1({ css: '#panel .mcrow' });
    }],
  ]);
  add('컴퓨터의 Esc', { phone: pc(1366, 768), seed, 전체: true }, [
    ['B928', '사진 위에 뜬 신고 창에서 Esc를 누르면 그 창만 닫히고, 한 번에 한 겹씩 닫힘', async (p) => {
      const at = () => p.run('["xinfo","pview"].filter(function(k){var e=document.getElementById(k);return e&&!e._gone}).join()'); await openCafe(p); await p.tap({ css: '#panel .ophbox img, #panel .ophoto button' }); await wait(500); await p.tap('이 사진 신고', { in: '#pview' }); same(await at(), 'xinfo,pview', '사진 위의 신고 창');
      await p.key('Escape'); await wait(400); same(await at(), 'pview', 'Esc를 한 번 누른 뒤 남은 창'); await p.key('Escape'); await wait(500); same(await at(), '', 'Esc를 두 번 누른 뒤 남은 창'); ok(await p.text('#panel h1.hcopy'), '카드까지 닫힘');
    }],
  ]);
  for (const [w, h] of [[820, 1180], [1366, 768]]) add('내린 카드에서 탭 바꾸기 ' + w, { phone: w > 1000 ? pc(w, h) : { ...phone(ME, SPOT.강남), w, h }, seed, 전체: true }, [
    ['B916', '폭 ' + w + '에서 카드를 내린 뒤 탭을 눌러도 그 탭이 처음부터 보임', async (p) => {
      await openCafe(p); await p.until('!document.querySelector("#panel .oblog.wait")', 6000, '글 칸이 회색으로 남음');
      for (const t of ['매장 정보', '피드', 'SNS']) { await p.run('(function(){var d=document.querySelector("#panel .dours");d.scrollTop=d.scrollHeight})()'); await wait(300); await tab(p, t); await wait(900); const n = await p.run('(function(){var q=function(c){return document.querySelector("#panel "+c).getBoundingClientRect()};return Math.round(q(".otstick").bottom-q(".otabs").top)||0})()'); ok(n <= 2, t + ' 탭의 윗부분 ' + n + 'px이 탭 줄 뒤에 숨음'); }
      await p.look();
    }],
  ]);
  const reg = (p) => p.run('(document.querySelector("#chips [data-act=region]")||{textContent:""}).textContent.trim()'), num = (p, q) => p.run('(function(){var e=document.querySelector(' + JSON.stringify(q) + ');return e&&!e.hidden&&e.getClientRects().length?+e.textContent.replace(/\\D/g,""):0})()');
  add('고른 동과 카페 목록', { phone: phone(ME, SPOT.강남), seed, 전체: true }, [
    ['B951', '고른 동 밖의 정류장을 검색해서 가면 그 둘레의 카페가 나옴', async (p) => {
      await p.home(); const a = await reg(p); ok(a, '고른 동이 없음'); await search(p, '강남역', /정류장 번호/); await p.sees({ css: '#nsheet' }, { ms: 9000 }); await p.home(); await p.calm(2500); ok(await reg(p) !== a, '정류장이 있는 동으로 바뀌지 않음(' + a + ')'); const n = await num(p, '#count'); ok(n > 10, '정류장 둘레에 나온 카페 ' + n + '곳'); await p.look();
    }],
    ['B951', '이 화면 목록의 교통에서 고른 동 밖의 정류장에 다녀오면 고른 동이 처음 그대로', async (p) => {
      await p.go(''); const a = await reg(p); let out = 0; await p.tap('#count'); await p.tap({ css: '#panel .hkindb' }); await p.tap('교통', { in: '#omenu' }); const rows = await p.run('document.querySelectorAll("#panel .scroll .row").length'); ok(rows > 2, '이 화면의 교통 ' + rows + '곳');
      for (let k = 1; k <= Math.min(rows, 7) && !out; k++) { await p.tap({ css: '#panel .scroll .row:nth-of-type(' + k + ')' }); await p.sees({ css: '#nsheet' }, { ms: 9000 }); await p.calm(2500); if (await reg(p) !== a) out = 1; await p.back(); await p.sees({ css: '#panel .hkindb' }, { ms: 4000 }); await p.calm(1500); same(await reg(p), a, '목록으로 돌아온 뒤 고른 동'); }
      ok(out, '고른 동 밖의 정류장이 목록에 없음'); await p.look();
    }],
    ['B951', '고른 동 밖의 카페를 검색해서 열었다가 뒤로 가면 고른 동이 처음 그대로', async (p) => {
      await p.go(''); const a = await reg(p); await search(p, '투썸플레이스 수원역', /투썸플레이스 수원역/); await p.sees({ css: '#panel h1.hcopy' }, { ms: 9000 }); await p.calm(2500); ok(await reg(p) !== a, '카페가 있는 동으로 바뀌지 않음(' + a + ')');
      await p.back(); await p.calm(1500); same(await reg(p), a, '검색 결과로 돌아온 뒤 고른 동'); await p.home(); await p.calm(1500); const n = await num(p, '#count'); ok(n > 10, '돌아온 자리에 나온 카페 ' + n + '곳'); await p.look();
    }],
    ['B951', '공유로 고른 동 밖의 카페 두 곳을 찜하면 두 곳 모두 지도에 나옴', async (p) => {
      await p.go(''); const a = await reg(p); await settings(p); await p.tap('마지막 본 곳', { in: '#panel' }); await wait(300);   // 기본(내 위치에서 시작)이면 공유로 들어올 때 고른 동이 없다
      await p.go('?sht=' + encodeURIComponent('예시로 공유한 글'), { fly: false }); await p.sees('어느 카페인가요?'); same(await reg(p), a, '마지막 본 동에서 시작'); await p.type('수원역', '#ssheet input'); await wait(500);
      for (const k of [1, 2]) await p.tap({ css: '#ssheet .ssr:nth-of-type(' + k + ')' }); await p.tap('2곳 찜하기', { in: '#ssheet' }); await p.sees('2곳을 찜했어요', { ms: 6000 }); await p.calm(3000); ok(await reg(p) !== a, '찜한 카페가 있는 지역으로 바뀌지 않음(' + a + ')');
      let n = 0; for (let k = 0; k < 20 && n < 2; k++) { n = await num(p, '#count'); if (n < 2) await wait(300); } ok(n > 1, '날아간 자리에 나온 카페 ' + n + '곳'); await p.look();   // 막 움직이는 동안에는 0곳으로 읽힌다
    }],
  ]);
  for (const [s, ph] of Object.entries({ 폰: phone(ME, SPOT.강남), 컴퓨터: { ...phone(ME, SPOT.강남), phone: 'pc', w: 1366, h: 768 } })) add('경계 스위치와 목록 ' + s, { phone: ph, seed, 전체: true }, [
    ['B952', s + '에서 지역 경계를 끄면 떠 있는 카페 목록도 바로 바뀜', async (p) => {
      await p.home(); if (!p.pc) await p.tap('#count'); await p.sees({ css: '#panel .hkn' }); await wait(500); const a = await num(p, '#panel .hkn'), sw = async () => { await p.tap({ css: '#chips [data-act=bnd]' }); await wait(600); return num(p, '#panel .hkn'); }; ok(a > 0, '목록의 카페 수 ' + a);
      const b = await sw(); ok(b > a, '경계를 끈 뒤 목록의 카페 ' + b + '곳(끄기 전 ' + a + '곳)'); await p.look(); same(await sw(), a, '다시 켠 뒤 목록의 카페');
    }],
  ]);
  add('기다리는 화면이 뜨기 전에 뒤로', { phone: phone(ME), seed, 전체: true }, [
    ['B953', '기록 없이 방문 인증을 누르고 바로 뒤로 가면 위치 확인도 그만둠', async (p) => {
      await p.home(); await openCafe(p); await up(p); const d = await p.depth(); await p.tap('콘센트 인증하기', { in: '#panel' }); await p.tap('기록 없이 방문 인증', { in: '#osheet', calm: 0 }); await p.run('history.back()'); for (let k = 0; k < 12; k++) { await wait(100); ok(!await p.has({ css: '#waitov' }), '돌아간 카드 위에 기다리는 화면이 뜸'); } same(await p.depth(), d, '뒤로 칸'); same(await p.top(), 'panel', '맨 위 화면');
    }],
  ]);
  add('반만 연 카드와 지도', { phone: phone(ME, SPOT.강남), seed, 전체: true }, [
    ['B957', '카페 카드를 반만 열어도 검색칸 뒤의 지도가 그대로 그려짐', async (p) => { await p.home(); same(await holes(p, 375, 60), 0, '카드를 열기 전에 빈 자리(점)'); await openCafe(p); await wait(600); const n = await holes(p, 375, 60); ok(n < 60, '화면 맨 위에서 지도가 그려지지 않은 점이 ' + n + '개'); }],
  ]);
  add('큰 버튼', { phone: phone(ME, SPOT.강남), seed, 전체: true }, [
    ['B994', '카드, 인증 창, 필터, 공유 창의 큰 버튼이 모두 높이 48px, 글자 16px, 모서리 14px', async (p) => {
      const all = async (...l) => { for (const q of l) same(await p.run((q) => { const b = document.querySelector(q), c = b && getComputedStyle(b); return b ? b.offsetHeight + 'px ' + c.fontSize + ' ' + c.borderTopLeftRadius : '없음'; }, q), '48px 16px 14px', q); };
      await p.home(); await openCafe(p); await up(p); await all('#panel .omgo'); await p.tap('콘센트 인증하기', { in: '#panel' }); await p.sees({ css: '#osheet .oshgo' }); await wait(400); await all('#osheet .oshnone', '#osheet .oshgo'); await p.look(); await p.home();
      await p.tap({ css: '#chips [data-act=filter]' }); await p.sees({ css: '#panel .pfoot .btn' }); await all('#panel .pfoot .btn'); await p.look(); await p.home();
      await p.tap('[data-tab=want]'); await p.tap(/공유로 찜하기/, { in: '#panel' }); await p.sees('SNS 열기', { in: '#xinfo' }); await wait(300); await all('#xinfo .two .btn', '#xinfo .two .btn.pri'); await p.look(); await p.home();
      await p.go('?sht=' + encodeURIComponent('예시로 공유한 글'), { fly: false }); await p.sees('어느 카페인가요?'); await p.type('수원역', '#ssheet input'); await wait(500); await p.tap({ css: '#ssheet .ssr:nth-of-type(1)' }); await wait(300); await all('#ssheet .ssdo'); await p.look(); await p.go('');
    }],
  ]);
  // 2026-12-24에 찾은 것. 뒤로 가기로 닫은 검색, 인터넷이 끊긴 사이에 한 것과 끊긴 채 연 카드
  const 끊 = (p) => { for (const k of ['firebase', 'relay']) p.world.slow.set(k, 'cut'); }, 잇 = async (p) => { for (const k of ['firebase', 'relay']) p.world.slow.delete(k); await p.run('dispatchEvent(new Event("online"))'); };
  const 까지 = async (f, ms, why) => { for (let k = 0; k < ms / 100; k++) { if (f()) return; await wait(100); } throw new Fail(why); };
  add('글자를 친 검색', { phone: phone(ME, SPOT.강남), seed }, [
    ['B1106', '글자를 친 검색을 뒤로 가기로 닫으면 검색칸이 비고, 다시 누르면 처음 검색 화면이 열림', async (p) => {
      await search(p, '스타벅스 강남'); await p.sees('검색 결과', { in: '#panel' }); await p.back1(); same(await p.top(), 'map', '검색에서 뒤로 가면'); same(await p.run('document.getElementById("q").value'), '', '뒤로 간 뒤 검색칸의 글자'); ok(await p.run('document.getElementById("qClear").hidden'), '뒤로 간 뒤에도 지우기 X가 남음'); await p.look();
      await p.tap('#q'); await p.calm(); same(await p.top(), 'panel', '다시 누르면'); ok(!await p.has('검색 결과', '#panel'), '다시 연 검색에 앞에 찾던 결과가 나옴');
    }],
  ]);
  add('컴퓨터에서 글자를 친 검색', { 전체: true, phone: { ...phone(ME, SPOT.강남), phone: 'pc', w: 1366, h: 768 }, seed }, [
    ['B1106', '컴퓨터에서 글자를 친 검색은 Esc를 누르면 글자가 지워지고 처음 목록으로 돌아옴', async (p) => {
      await search(p, '스타벅스 강남'); await p.sees('검색 결과', { in: '#panel' }); for (const type of ['keyDown', 'keyUp']) await p.cdp('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await wait(500); await p.calm(); same(await p.run('document.getElementById("q").value'), '', 'Esc를 누른 뒤 검색칸의 글자'); ok(!await p.has('검색 결과', '#panel'), 'Esc를 눌러도 찾던 결과가 남음'); ok(await p.has({ css: '#panel .hkindb' }), 'Esc를 누른 뒤 처음 목록이 안 나옴'); await p.look();
    }],
  ]);
  add('첫 검색', { phone: phone(ME, SPOT.강남), seed }, [
    ['B1285', '검색칸을 누르면 택시 목록을, 글자를 치면 바로 정류장과 주차장 목록을 받고, 카페 표를 다 만들기 전에 찾아도 결과가 같음', async (p) => {
      await p.before(() => { const r = window.requestIdleCallback; window.requestIdleCallback = (f, o) => setTimeout(() => r.call(window, f, o), 12000); }); await p.go(''); await p.run(() => { performance.clearResourceTimings(); performance.setResourceTimingBufferSize(5000); }); await p.tap('#q'); await wait(300);
      const 받음 = (w) => p.run((w) => performance.getEntriesByType('resource').filter((e) => e.name.includes(w)).map((e) => e.startTime)[0] || 0, w); ok(await 받음('/taxi/idx.json'), '검색칸을 눌러도 택시 목록을 안 받음');
      const 치기 = (w) => p.run((w) => { const q = document.getElementById('q'); q.value = w; const t = performance.now(); q.dispatchEvent(new Event('input', { bubbles: true })); return t; }, w), 수 = async (전 = '') => { await p.until('[...document.querySelectorAll("#panel .ssec b")].some((e)=>/^카페 [0-9,]+곳$/.test(e.textContent)&&e.textContent!==' + JSON.stringify(전) + ')', 9000, '카페 묶음이 안 나옴'); await p.calm(2500); return p.run(() => [...document.querySelectorAll('#panel .ssec b')].map((e) => e.textContent).filter((x) => /^카페 [\d,]+곳$/.test(x))[0]); };
      const t = await 치기('강남역'), a = await 수(); for (const w of ['/busidx/', '/parkidx/']) { const x = await 받음(w); ok(x && x - t < 120, w + ' 목록을 글자를 치고 ' + Math.round(x - t) + '밀리초 뒤에 받기 시작'); }
      await wait(6000); await 치기('역삼'); const b = await 수(a); await 치기('강남역'); same(await 수(b), a, '나중에 다시 찾은 수');
    }, { 길이: 40000 }],
    ['B1285', '지도를 옮기고 같은 말을 찾으면 그곳에서 가까운 차례로 나옴', async (p) => {
      await p.go(''); const 첫줄 = async () => { await p.tap('#q'); await p.run(() => { const q = document.getElementById('q'); q.value = '로스터스'; q.dispatchEvent(new Event('input', { bubbles: true })); }); await p.until('[...document.querySelectorAll("#panel .ssec b")].some((e)=>/^카페 [0-9,]+곳$/.test(e.textContent))', 9000, '카페 묶음이 안 나옴'); await wait(1500); return p.run(() => [...document.querySelectorAll('#panel .ssec')].find((e) => /^카페 [\d,]+곳/.test(e.textContent)).nextElementSibling.textContent); };
      const a = await 첫줄(); await p.home(); await p.run(() => cafeMap.jumpTo({ center: [129.06, 35.158], zoom: 15 })); await wait(300); const b = await 첫줄(); ok(/부산/.test(b) && !/부산/.test(a), '옮긴 뒤 첫 줄: ' + b + ' / 전: ' + a);
    }, { 길이: 40000 }],
  ]);
  add('시험 모드의 찜', { 전체: true, phone: phone(ME, SPOT.강남), seed }, [
    ['B1287', '시험 모드에서 누른 찜이 다시 들어와도 그대로임', async (p) => {
      const 들어감 = async (q) => { await p.go(q); await p.tap('닫기', { in: '[aria-label="상황 시험 모드"]' }); await p.calm(500); }; await 들어감('?test'); const nm = await openCafe(p); await p.tap({ css: '#panel .cbar .ohw' }); await wait(800);
      const 찜 = () => p.run('document.querySelector("#panel .ohw").getAttribute("aria-label")'); ok(/^찜 취소/.test(await 찜()), '찜이 안 눌림'); await 들어감('?test'); await openCafe(p, nm); await wait(1500); ok(/^찜 취소/.test(await 찜()), '다시 들어오니 찜이 풀림');
    }, { 길이: 40000 }],
  ]);
  add('인터넷이 끊긴 사이에 한 것', { 전체: true, phone: phone(ME, SPOT.강남), seed }, [
    ['B1107', '끊긴 사이에 한 콘센트 인증과 찜이 이어지면 앱에서 나가지 않아도 서버에 올라감', async (p) => {
      const db = p.world.db, nm = await openCafe(p), id = await cid(p); await p.home(); await p.move(await spotOf(p, nm), { speed: null }); await openCafe(p, nm); await up(p); await p.tap('콘센트 인증하기', { in: '#panel' }); await p.tap({ css: '#osheet .oshop' }, { nth: 0 });
      끊(p); try { await p.tap('인증하기', { in: '#osheet .oshgo, #osheet' }); await cheer(p); await p.tap({ css: '#panel .cbar .ohw' }); await wait(500); ok(!db.get('v2/seats/' + id) && !db.get('v2/want/' + ME.u + '/' + id), '끊기지 않아 볼 수 없음'); } finally { await 잇(p); }
      await 까지(() => db.get('v2/seats/' + id), 6000, '이어진 뒤에도 콘센트 인증이 서버에 안 올라감'); await 까지(() => db.get('v2/want/' + ME.u + '/' + id), 3000, '이어진 뒤에도 찜이 서버에 안 올라감'); await 까지(() => Object.keys(db.get('v2/xp/' + ME.u + '/vote') || {}).includes(id), 6000, '이어진 뒤에도 원두 기록이 서버에 안 올라감'); await p.look();
    }, { 길이: 60000 }],
    ['B1244', '인증을 올리다 잠깐 끊기면 알리지 않고 스스로 올리고, 10초 넘게 못 올렸을 때만 알림', async (p) => {
      const db = p.world.db, 안내 = '(function(){window.__t=[];var x=document.getElementById("toast");new MutationObserver(function(){if(!x.hidden&&/이 폰에 저장했고/.test(x.textContent)&&!window.__t.length)window.__t.push(Date.now())}).observe(x,{attributes:true,childList:true,characterData:true,subtree:true})})()';
      const nm = await openCafe(p), id = await cid(p), 자리 = await spotOf(p, nm), 인증 = async () => { await p.home(); await p.move(자리, { speed: null }); await openCafe(p, nm); await up(p); await p.tap('콘센트 인증하기', { in: '#panel' }); await p.tap({ css: '#osheet .oshop' }, { nth: 0 }); await p.run(안내); };
      const 닫 = async () => { for (let k = 0; k < 45; k++) { if (await p.has('확인')) { k = 0; await p.tap('확인', { calm: 0 }).catch(() => {}); } await wait(100); } };   // 축하와 레벨 업 창
      await 인증(); 끊(p); let t0 = Date.now(); try { await p.tap('인증하기', { in: '#osheet .oshgo, #osheet', calm: 0 }); await wait(1500); ok(!db.get('v2/seats/' + id), '끊기지 않아 볼 수 없음'); } finally { await 잇(p); }
      await 까지(() => db.get('v2/seats/' + id), 6000, '이어진 뒤에도 인증이 안 올라감'); await 닫(); await wait(Math.max(0, 13000 - (Date.now() - t0))); same((await p.run('window.__t')).length, 0, '이미 올라갔는데 다음에 올린다고 알린 수');
      await 닫(); await p.tap('인증 수정하기', { in: '#panel' }); await p.tap('내 인증 지우기', { in: '#osheet' }); await p.calm(); if (await p.has('지우기', '#xinfo')) await p.tap('지우기', { in: '#xinfo' }); await 까지(() => !db.get('v2/seats/' + id), 6000, '지운 인증이 서버에 남음'); await 인증();
      끊(p); t0 = await p.run('Date.now()'); try { await p.tap('인증하기', { in: '#osheet .oshgo, #osheet', calm: 0 }); await 닫(); await p.until('window.__t.length', 22000, '오래 못 올렸는데 알리지 않음'); const d = await p.run('window.__t[0]') - t0; ok(d > 9000, '10초를 기다리지 않고 ' + d + '밀리초 만에 알림'); } finally { await 잇(p); }
      await 까지(() => db.get('v2/seats/' + id), 6000, '알린 뒤 이어졌는데 인증이 안 올라감'); await p.look();
    }, { 길이: 120000 }],
    ['B1107', '끊긴 사이에 한 정류장 찜이 이어지면 서버에 올라감', async (p) => {
      const db = p.world.db; await search(p, '강남역', /정류장 번호/); await p.sees('지나는 버스', { in: '#nsheet' }); 끊(p); try { await p.tap('정류장 찜', { in: '#nsheet' }); await wait(500); ok(!db.get('v2/favx/' + ME.u), '끊기지 않아 볼 수 없음'); } finally { await 잇(p); } await 까지(() => db.get('v2/favx/' + ME.u), 6000, '이어진 뒤에도 정류장 찜이 서버에 안 올라감');
    }],
    ['B1286', '끊긴 채 연 카드의 찜한 사람 수가 이어지면 나옴', async (p) => {
      const nm = await openCafe(p), id = await cid(p); await p.home(); p.world.db.set('v2/wantn/' + id, { a1: true, a2: true, a3: true }); const 글 = () => p.run('document.querySelector("#panel .ohw").getAttribute("aria-label")');
      끊(p); try { await p.go('?cafe=' + id, { fly: false }); await p.sees(nm, { in: '#panel' }); await wait(900); ok(!/3명/.test(await 글()), '끊기지 않아 볼 수 없음'); } finally { await 잇(p); }
      await p.until('/3명/.test(document.querySelector("#panel .ohw").getAttribute("aria-label"))', 6000, '이어진 뒤에도 찜한 사람 수가 안 나옴'); p.errs.length = 0;
    }, { 길이: 40000 }],
    ['B1108', '끊긴 채 연 카드의 사진, SNS 후기, 피드가 이어지면 스스로 나옴', async (p) => {
      const db = p.world.db, nm = await openCafe(p), id = await cid(p); await p.home(); db.set('v2/comm/excafefeed01', { a: PAL.u, n: '보리', lv: 6, c: id, cn: nm, d: '11680101', x: '창가가 조용해서 좋았어요', t: ago(p, 1) });
      끊(p); try { await p.go('?cafe=' + id, { fly: false }); await p.sees(nm, { in: '#panel' }); await up(p); await wait(900); ok(!await p.has(/다녀온 날/, '#panel'), '끊기지 않아 볼 수 없음'); await tab(p, '피드'); await p.sees('피드를 불러오지 못했어요', { in: '#panel' }); await p.look(); } finally { await 잇(p); }
      await p.sees(/창가가 조용해서/, { in: '#panel', ms: 8000, what: '이어진 뒤에도 피드가 안 나옴' }); await tab(p, 'SNS'); await p.sees(/다녀온 날/, { in: '#panel', ms: 6000, what: '이어진 뒤에도 SNS 후기가 안 나옴' }); await p.look();
    }, { 길이: 60000 }],
  ]);
  add('움직임을 줄인 폰의 빈칸', { 전체: true, phone: phone(ME, SPOT.강남), seed, start: async (p) => { await p.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }); await p.go(''); } }, [
    ['B1081', '움직임 줄이기를 켜면 자료를 받는 동안의 빈칸이 하나도 반짝이지 않음', async (p) => {
      const r = await p.run(() => {
        const 모두 = new Set(), 남음 = [], 훑 = (l) => { for (const c of l) { if (c.selectorText === undefined) { if (c.cssRules) 훑(c.cssRules); continue; } if (/shimmer/.test(c.style.animationName)) for (const s of c.selectorText.split(',')) 모두.add(s.trim()); } };
        for (const s of document.styleSheets) try { 훑(s.cssRules); } catch (e) { /* 다른 곳의 모양 파일 */ }
        for (const s of 모두) {   // 고르는 글자대로 칸을 만들어 본다
          const pe = (s.match(/::(after|before)$/) || [null])[0]; let 위 = null, at = null;
          for (const q of s.replace(/::\w+$/, '').split(/[\s>]+/).filter(Boolean)) { const e = document.createElement('div'); for (const c of q.match(/\.[\w-]+/g) || []) e.classList.add(c.slice(1)); const d = q.match(/#([\w-]+)/); if (d) e.id = d[1]; (at || document.body).appendChild(e); at = e; 위 = 위 || e; }
          if (/shimmer/.test(getComputedStyle(at, pe).animationName)) 남음.push(s); 위.remove();
        }
        return { 켜짐: matchMedia('(prefers-reduced-motion: reduce)').matches, 모두: 모두.size, 남음 };
      });
      ok(r.켜짐 && r.모두 > 4, '볼 수 없음 ' + JSON.stringify(r)); same(r.남음.join(', '), '', '그래도 반짝이는 빈칸');
    }],
  ]);
  // B1114 지도 앱에서 공유한 글. 고른 카페(미리 골라 둔 줄)와 안내 글을 본다
  const 공유 = async (p, t) => { await p.go('?sht=' + encodeURIComponent(t), { fly: false }); await p.sees('어느 카페인가요?'); await p.until("document.querySelector('#ssheet .ssr[aria-checked=true]')", 9000, '골라 둔 카페가 없음'); await wait(300); return p.run(() => ({ 고름: [...document.querySelectorAll('#ssheet .ssr[aria-checked=true] .name')].map((e) => e.textContent), 글: document.querySelector('#ssheet .ssx').textContent })); };
  add('지도 앱에서 공유한 글', { phone: phone(ME, SPOT.강남), seed }, [
    ['B1114', '지도 앱에서 공유한 글의 도로명 주소를 다른 지점 이름으로 읽지 않음', async (p) => {
      const 글 = (앱, nm, 길, u) => '[' + 앱 + '] ' + nm + '\n서울 서초구 ' + 길 + '\n' + u;
      for (const 길 of ['강남대로 385', '강남대로385', '강남대로 385, 1층']) same((await 공유(p, 글('카카오맵', '스타벅스 강남역7번출구', 길, 'https://kko.to/abcdefg'))).고름.join(' / '), '스타벅스 강남역7번출구', 길);
      same((await 공유(p, '강남대로에 있는 스타벅스 강남대로 다녀왔어요')).고름.join(' / '), '스타벅스 강남대로', '글에 적은 지점은 그대로 찾음');
      const r = await 공유(p, 글('네이버 지도', '스타벅스 강남역7번출구', '강남대로 385', 'https://naver.me/abcdefg')); same(r.고름.join(' / '), '스타벅스 강남역7번출구', '네이버 지도'); same(r.글, '고른 카페를 찜에 넣어 둘게요', '올릴 수 없는 장소 주소의 안내');
    }, { 길게: 1, 길이: 60000 }],
    ['B1114', '우리 앱의 카페 주소를 공유하면 그 카페를 골라 둠', async (p) => {
      const nm = await openCafe(p), id = await cid(p); await p.home(); for (const 곳 of ['https://cafemap.kr/?cafe=', 'https://cafemap.kr/?v=3&cafe=']) same((await 공유(p, 곳 + id)).고름.join(' / '), nm, 곳);
    }],
  ]);
  add('시도 이름과 지점 이름으로 검색', { phone: phone(ME, SPOT.강남), seed }, [
    ['B1115', '서울시 강남구, 서울특별시, 제주도로 찾아도 지역이 나오고 이름에 없는 점을 붙여도 카페가 나옴', async (p) => {
      const 본 = async (q) => { await search(p, q); await wait(700); return p.run(() => [...document.querySelectorAll('#panel .scroll > *')].map((e) => e.innerText.replace(/\s+/g, ' ')).join(' | ')); };
      const 강남 = await 본('서울 강남구'); ok(/지역/.test(강남), '지역 묶음을 볼 수 없음 ' + 강남.slice(0, 200)); const 지역 = (s) => (/지역[^|]*\|([^|]*)/.exec(s) || [])[1];
      for (const q of ['서울시 강남구', '서울특별시 강남구']) same(지역(await 본(q)), 지역(강남), q);
      for (const [a, b] of [['제주도', '제주'], ['경기도 광주시', '경기 광주시'], ['부산광역시 해운대구', '부산 해운대구']]) { const s = 지역(await 본(b)); ok(s, b + '도 안 나옴'); same(지역(await 본(a)), s, a); }
      for (const q of ['스타벅스 강남대로점', '스타벅스강남대로점']) { const s = await 본(q); ok(/스타벅스 강남대로/.test(s), q + ' ' + s.slice(0, 200)); }
      await 본('constructor'); same(await p.text('#panel h1, #panel .hd'), await (async () => { await 본('없는이름스물'); return p.text('#panel h1, #panel .hd'); })(), '영어 낱말 constructor');
    }, { 길게: 1, 길이: 60000 }],
  ]);
  add('출구 번호로 검색, 다시 보낸 문의', { phone: phone(ME, SPOT.강남), seed }, [
    ['B1126', '강남역 1번출구로 찾으면 1번출구만 나오고 11번출구는 나오지 않음', async (p) => {
      const 줄 = async (q) => { await search(p, q); await wait(900); await p.calm(); return p.run(() => [...document.querySelectorAll('#panel .scroll .row')].map((e) => e.innerText.replace(/\s+/g, ' '))); };
      ok((await 줄('강남역 11번출구')).some((t) => /11번출구/.test(t)), '11번출구를 볼 수 없음'); const l = await 줄('강남역 1번출구'); ok(l.some((t) => /역1번출구/.test(t)), '1번출구가 안 나옴 ' + l.join(' | ').slice(0, 200)); same(l.filter((t) => /번출구/.test(t) && !/(^|[^0-9])1번출구/.test(t)).join(' | '), '', '1번출구로 찾았는데 나온 다른 출구'); await p.look();
    }],
    ['B1128', '강남역스타벅스, 역삼동메가처럼 붙여 써도 띄어 쓴 것과 같은 카페가 나옴', async (p) => {
      const 줄 = async (q) => { await search(p, q); await wait(900); await p.calm(); return p.run(() => [...document.querySelectorAll('#panel .scroll .row .name')].map((e) => e.innerText.replace(/\s+/g, ' ')).join(' | ')); };
      for (const [a, b] of [['강남역스타벅스', '강남역 스타벅스'], ['강남스타벅스', '강남 스타벅스'], ['역삼동메가', '역삼동 메가'], ['강남역스벅', '강남역 스벅']]) { const l = await 줄(b); ok(l, b + '도 안 나옴'); same(await 줄(a), l, a); }
      const 붙 = await 줄('스타벅스강남역'); ok(/^스타벅스 강남역/.test(붙), '스타벅스강남역 ' + 붙.slice(0, 120)); await 줄('강남역스타벅스'); await p.look();
    }, { 전체: true, 길이: 50000 }],
    ['B1127', '문의를 못 보냈다는 토스트는 다시 보내 보냈어요 창이 뜨면 사라짐', async (p) => {
      await p.home(); await p.tap('[data-tab=me]'); await p.tap(/^문의와 제보/, { in: '#panel' }); await p.tap(/^문의하기/, { in: '#xinfo' }); await p.type('글씨가 겹쳐 보여요', '#xinfo textarea');
      끊(p); try { await p.tap('보내기', { in: '#xinfo' }); await p.until('!document.getElementById("toast").hidden', 15000, '못 보냈다는 토스트를 볼 수 없음'); } finally { await 잇(p); }
      await p.tap('보내기', { in: '#xinfo', calm: 0 }); await p.sees('문의를 보냈어요', { in: '#xinfo' }); ok(await p.run('document.getElementById("toast").hidden'), '보냈어요 창 위에 ' + await p.text('#toast')); await p.look();
    }, { 전체: true, 길이: 40000 }],
  ]);
  add('검색에서 여는 없는 카페 제보', { phone: phone(ME, SPOT.강남), seed }, [
    ['B1047', '검색 결과가 없으면 없는 카페 제보를 열 수 있고, 뒤로를 누르면 검색 결과로 돌아옴', async (p) => {
      const 결과 = async (why) => { await p.gone({ css: '#xinfo' }); await p.sees('맞는 카페나 장소가 없어요', { in: '#panel' }); same(await p.run('document.getElementById("q").value'), '연희동 없는카페', why); };
      await search(p, '스타벅스 강남'); await wait(700); ok(!await p.has('없는 카페 제보', '#panel'), '카페가 나왔는데도 제보 버튼이 있음');
      await search(p, '연희동 없는카페'); await p.sees('맞는 카페나 장소가 없어요', { in: '#panel' }); await p.tap('없는 카페 제보', { in: '#panel' }); await p.sees({ css: '#xinfo .cafadd' }); await p.look();
      await p.run(() => [...document.querySelectorAll('#xinfo button')].find((b) => b.innerText.trim() === '뒤로' || b.getAttribute('aria-label') === '뒤로').click()); await 결과('뒤로를 누른 뒤 검색칸');
      await wait(400); await p.tap('없는 카페 제보', { in: '#panel' }); await p.sees({ css: '#xinfo .cafadd' }); await p.back(); await 결과('폰의 뒤로 가기 뒤 검색칸');
    }],
    ['B1306', '검색 결과가 없어 없는 카페 제보를 열면 검색한 이름이 적혀 있고, 그것만으로는 나갈 때 묻지 않음', async (p) => {
      const 이름 = () => p.run('document.querySelector("#xinfo input.cafin").value'); await search(p, '연희동 없는카페'); await p.tap('없는 카페 제보', { in: '#panel' }); await p.sees({ css: '#xinfo .cafadd' }); same(await 이름(), '연희동 없는카페', '가게 이름 칸');
      await p.back(); await p.gone({ css: '#xinfo' }); ok(!await p.has({ css: '#lvask' }), '쓴 것이 없는데 나갈지 물음');
      await wait(400); await p.tap('없는 카페 제보', { in: '#panel' }); await p.sees({ css: '#xinfo .cafadd' }); await p.run(() => { const i = document.querySelectorAll('#xinfo input.cafin')[1]; i.value = '연희동 1'; i.dispatchEvent(new Event('input', { bubbles: true })); }); await p.back(); await p.sees({ css: '#lvask' });
      await p.tap('나가기'); await p.gone({ css: '#xinfo' }); await p.home(); await p.tap('[data-tab=me]'); await p.tap(/^문의와 제보/, { in: '#panel' }); await p.tap(/^없는 카페 제보/, { in: '#xinfo' }); await p.sees({ css: '#xinfo .cafadd' }); same(await 이름(), '', '마이에서 연 창의 가게 이름 칸');
    }, { 길이: 40000 }],
  ]);
  add('역 근처 카페', { phone: phone(ME, SPOT.강남), seed }, [
    ['B1306', '역과 카페를 같이 검색하면 맨 위에 그 역 근처 카페 줄이 나오고, 누르면 그 역에서 가까운 순으로 나옴', async (p) => {
      const 줄 = () => p.run(() => [...document.querySelectorAll('#panel .scroll .row')].slice(0, 3).map((e) => e.querySelector('.name').textContent + '|' + (e.querySelector('.meta') || e).textContent));
      const 찾기 = async (w) => { await search(p, w); await wait(900); return 줄(); };
      let a = await 찾기('양평역 카페'); ok(a[0] === '양평역 근처 카페|경의중앙선' || a[0] === '양평역 근처 카페|5호선', '이름이 같은 두 역의 첫 줄: ' + a[0]); ok(/^양평역 근처 카페/.test(a[1]) && a[1] !== a[0], '둘째 줄: ' + a[1]);
      for (const w of ['서현역', '강남 카페', '스타벅스 강남역']) { a = await 찾기(w); ok(!a.some((x) => / 근처 카페/.test(x)), w + '에도 근처 카페 줄이 나옴'); }
      a = await 찾기('서현역 카페'); same(a[0], '서현역 근처 카페|수인분당선', '첫 줄'); await p.look();
      await p.tap(/^서현역 근처 카페/, { in: '#panel' }); await p.until('/가까운 순/.test(document.getElementById("panel").innerText)&&/걸어서/.test(document.getElementById("panel").innerText)', 12000, '근처 카페가 안 나옴'); same(await p.run('document.getElementById("q").value'), '서현역', '검색칸');
      const c = await p.run(() => { const m = cafeMap.getCenter(); return [m.lng, m.lat]; }); ok(Math.abs(c[0] - 127.1233) < .01 && Math.abs(c[1] - 37.385) < .01, '지도가 서현역이 아님: ' + c);
    }, { 길이: 50000 }],
  ]);
  const 로그인 = async (p) => { await p.until('window.__gsi', 6000, '구글 로그인을 못 불러옴'); await p.run(() => { window.__xs = []; new MutationObserver(() => { const x = document.querySelector('#xinfo h2'), t = document.querySelector('#toast'); for (const s of [x && x.innerText, t && !t.hidden && t.innerText]) if (s && !__xs.includes(s)) __xs.push(s); }).observe(document.body, { childList: true, subtree: true, attributes: true, characterData: true }); __gsi.callback({ credential: 'x' }); }); };
  const 닉네임만 = async (p) => { await p.sees('닉네임 정하기', { in: '#xinfo', ms: 9000 }); await p.look(); await p.tap('정하기', { in: '#xinfo' }); await p.gone({ css: '#xinfo' }); await wait(700); ok(!await p.has({ css: '#xinfo' }), '닉네임을 정한 뒤 창이 또 뜸'); same((await p.run('__xs')).join(' / ').replace(/ \/ 닉네임을 정했어요$/, ''), '로그인 보너스 +1,000 원두를 받았어요 / 닉네임 정하기', '처음 로그인하는 동안 뜬 창과 토스트'); };
  add('처음 로그인', { phone: phone(null, SPOT.강남) }, [
    ['B1047', '하트를 누르다 처음 로그인하면 찜이 되고 닉네임 창 하나만 뜸', async (p) => { await openCafe(p); await p.tap({ css: '#panel .cbar .ohw' }); await 로그인(p); await 닉네임만(p); await p.until('document.querySelector("#panel .cbar .ohw.on, #panel .cbar .ohw .on, #panel .cbar .ohw[aria-pressed=true]")', 3000, '로그인한 뒤 찜이 안 됨'); }],
  ]);
  add('마이에서 처음 로그인', { phone: phone(null, SPOT.강남), 전체: true }, [
    ['B1047', '마이에서 처음 로그인해도 닉네임 창 하나만 뜸', async (p) => { await p.home(); await p.tap('[data-tab=me]'); await p.tap(/로그인/, { in: '#panel' }); await 로그인(p); await 닉네임만(p); }],
  ]);
  // B1217(사용자 2026-12-28 "누르면 지도에 매장 10개 미만은 도감에 안넣었다는 문구가 뜨게 ... 컴터 테블릿 폰 다")
  for (const [기기, 크기] of [['폰', {}], ['태블릿', { w: 820, h: 1180 }], ['컴퓨터', { phone: 'pc', w: 1366, h: 768 }]]) add(기기 + '에서 카드의 로고 누르기', { phone: { ...phone(ME, SPOT.강남), ...크기 }, 전체: true, seed: (db, now) => { seed(db, now); db.set('v2/xp/' + ME.u + '/br', { 심재: now - 9e8 }); } }, [
    ['B1217', 기기 + ': 도감에 없는 브랜드의 로고를 누르면 이유가 뜨고, 도감에 있거나 모은 브랜드는 도감이 열리고, 개인 카페는 그대로임', async (p) => {
      const 글 = '매장이 10곳 이상이면 도감에 들어가요', 알림 = () => p.run('(function(){var x=document.getElementById("toast"),r=x.getBoundingClientRect();return x.hidden?"":(r.top>=0&&r.bottom<=innerHeight&&r.width>0&&x.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))?"":"가려짐 ")+x.textContent})()');
      const 도감밖 = await p.run(() => { const B = window.CAFES.brands, o = (n) => (B.find((b) => b[0] === n) || [])[2] === 0; return [o('카페인러쉬'), o('심재'), o('스타벅스')]; }); same(도감밖.join(), 'true,true,false', '시험할 브랜드가 도감에 없는지(카페인러쉬, 심재, 스타벅스)');
      const 열기 = async (이름) => { await p.go(''); await search(p, 이름, new RegExp('^' + 이름)); await wait(700); if (!await p.run('!!document.querySelector("#panel .ohd .opin")')) await p.tap(new RegExp('^' + 이름 + '.*[동읍면리가]'), { in: '#panel' }); await p.sees({ css: '#panel .ohd .opin' }, { ms: 8000 }); await wait(500); ok((await p.text('#panel h1.hcopy')).startsWith(이름), 이름 + ' 카드가 아님'); return p.run(() => { const e = document.querySelector('#panel .ohd .opin'), b = e.closest('button'), r = e.getBoundingClientRect(), h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { 버튼: b ? b.getAttribute('aria-label') : '', 손: getComputedStyle(h).cursor, x: r.left + r.width / 2, y: r.top + r.height / 2 }; }); };
      const 러쉬 = await 열기('카페인러쉬'); same(러쉬.버튼, '카페인러쉬 브랜드가 도감에 들어가는 기준 보기', '화면 읽기용 이름'); same(러쉬.손, 'pointer', '도감에 없는 브랜드 로고의 마우스 모양'); await p.tapAt(러쉬.x, 러쉬.y); await wait(500); same(await 알림(), 글, '뜬 문구'); await p.look(); ok(!await p.run('!!document.querySelector("#xinfo")'), '도감이 열림');
      for (const 이름 of ['스타벅스', '심재']) { const q = await 열기(이름); same(q.버튼, 이름 + ' 브랜드 도감 보기', '화면 읽기용 이름'); await p.tapAt(q.x, q.y); await p.sees(/지도 속 매장/, { in: '#xinfo', ms: 5000 }); await p.sees(이름, { in: '#xinfo' }); same(await 알림(), '', 이름 + '에서 뜬 문구'); }
      const 개인 = await 열기('카페화이'); same(개인.버튼, '', '개인 카페 로고의 버튼'); ok(개인.손 !== 'pointer', '개인 카페 로고의 마우스 모양이 ' + 개인.손); await p.tapAt(개인.x, 개인.y); await wait(500); same(await 알림(), '', '개인 카페에서 뜬 문구'); ok(!await p.run('!!document.querySelector("#xinfo")'), '개인 카페에서 도감이 열림');
    }, { 길이: 60000 }],
  ]);
}

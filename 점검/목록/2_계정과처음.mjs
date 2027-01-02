// 처음 쓰는 사람과 계정. 사용자가 찾았던 버그를 한 줄씩
import { ok, same, near, openCafe, settings, search, sharing, G, wait, 사람 } from '../틀/손.mjs';
const { ME, PAL, SPOT, phone, people, keyOf, own } = 사람, C0 = 'examplecafe0';
// 카페에 남기는 것마다 하나씩: 인증, 찜 수, 제안, 영업시간, 부탁 셋, 피드와 댓글, 남의 피드에 누른 하트
const 남긴것 = (db, now) => { const k = own(db, ME, C0), t = now - 864e5, a = { a: 1000, t }; for (const [n, v] of [['seats', { o: 1, c: 'n', t: now }], ['wantn', true], ['gone', { t }], ['hrs', { h: Array(7).fill('0900-2200').join(), p: 'a'.repeat(18), t }], ['asks', a], ['pasks', a], ['rasks', a]]) db.set('v2/' + n + '/' + C0 + '/' + k, v); db.set('v2/kd/' + ME.u, { a: { c: C0, t: Math.floor((now + 324e5) / 864e5) * 864e5 - 324e5 } });
  const c = { n: ME.n, c: C0, cn: '예시 카페', d: '1165010100', x: '예시로 쓴 피드', t }; db.set('v2/comm/examplepost01', { ...c, a: ME.u }); db.set('v2/comm/examplepost02', { ...c, a: PAL.u, n: PAL.n }); db.set('v2/cmt/examplecmt01', { p: 'examplepost02', d: c.d, a: ME.u, n: ME.n, lv: 1, t, x: '예시 댓글' }); db.set('v2/like/' + C0 + '/examplepost02/' + k, 1); db.set('v2/likeby/' + ME.u + '/examplepost02', C0); };
// B1251 처음 들어온 사람이 보는 차례. 위치는 아직 묻지 않은 것으로
// B1314 건너뛰기를 누르면 다시 보는 곳을 알려 주는 마지막 장이 나오는지, 그 장의 말풍선과 밝힌 줄이 화면 안에 있는지
const 마지막장 = async (p) => {
  await p.sees(/마이의 사용법에서 다시 볼 수 있어요/, { in: '#coach', ms: 9000, what: '건너뛰었는데 다시 보는 곳을 알려 주지 않음' }); await p.until('(function(){var t=document.querySelector("#coach .ctip");return t&&!t.classList.contains("hid")&&+getComputedStyle(t).opacity>.95})()', 9000, '마지막 장의 말풍선이 안 나옴'); await wait(400);
  const g = await p.run(() => { const t = document.querySelector('#coach .ctip'), r = (e) => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom].map(Math.round); }; return { t: r(t), h: [].map.call(document.querySelectorAll('#coach .mr rect'), r), n: t.querySelector('.ccnt').textContent, b: [].map.call(t.querySelectorAll('button'), (x) => x.textContent), r: Math.round(t.getBoundingClientRect().right - t.querySelector('.btn.pri').getBoundingClientRect().right), W: innerWidth, H: innerHeight }; });
  same(g.b.join(), '이전,시작하기', '마지막 장의 버튼'); const [x, y] = g.n.split(' / '); same(x, y, '마지막 장의 번호'); ok(g.r < 24, '마지막 장의 버튼이 오른쪽에 있지 않음 ' + g.r); ok(g.t[0] >= 0 && g.t[1] >= 0 && g.t[2] <= g.W && g.t[3] <= g.H, '마지막 장의 말풍선이 화면 밖 ' + g.t);
  same(g.h.length, 1, '마지막 장에서 밝힌 칸 수'); for (const r of g.h) ok(g.t[3] <= r[1] + 1 || g.t[1] >= r[3] - 1 || g.t[2] <= r[0] + 1 || g.t[0] >= r[2] - 1, '마지막 장의 말풍선이 사용법 줄을 덮음');
};
const NEW = { u: 'u-new', n: '새싹', s: 'snew' + 'a'.repeat(20) }, 처음 = { 'cafemap.coach': undefined, 'cafemap.locAsk': undefined, 'cafemap.locOk': undefined, 'cafemap.lastMe': undefined };   // NEW: 가짜 구글 로그인이 주는 계정
const 묻기전 = async (p) => { await p.before(() => { Permissions.prototype.query = function (d) { return Promise.resolve({ state: d.name === 'geolocation' ? 'prompt' : 'granted', addEventListener() {} }); }; }); await p.cdp('Page.navigate', { url: 'https://cafemap.kr/' }); await p.sees('로그인 없이 보기', { in: '#login.first', ms: 12000 }); await p.until('!document.getElementById("splash")', 9000, '시작 화면이 걷히지 않음'); };
const 구글 = async (p) => { await p.until('window.__gsi', 6000, '구글 로그인을 못 불러옴'); await p.run(() => { __gsi.callback({ credential: 'x' }); }); };
const 지난소식 = async (p) => { await settings(p); await p.tap('앱 정보', { in: '#panel' }); await p.tap('지난 소식', { in: '#xinfo' }); await p.sees({ css: '#xinfo .faq details' }); await p.calm(); };
const 날짜줄 = (p) => p.run(() => [...document.querySelectorAll('#xinfo .faq summary')].map((e) => [...e.querySelector('.nwvd').childNodes].map((x) => x.textContent.trim()).join(' ')));
export default function (add) {
  // 출시 전 소식은 첫 소식 하나만 둔다(사용자 2027-01-01)
  add('지난 소식', { phone: phone(ME), seed: (db, now) => people(db, now, ME) }, [
    ['B1312', '출시 전에는 지난 소식이 하나이고, 지운 소식까지 본 폰에서도 새 소식 창이 뜨지 않음', async (p) => {
      await p.run('localStorage.setItem("cafemap.news",\'"2027-01-01"\')'); await p.go(''); await wait(4500); ok(!await p.has({ css: '#xinfo .xbox.news' }), '새 소식 창이 저절로 뜸');
      if (await p.run('window.CAFE_LAUNCH_T')) return; same(await p.run('JSON.parse(localStorage.getItem("cafemap.news"))'), '2026-11-22', '본 소식으로 적힌 값');
      await 지난소식(p); same((await 날짜줄(p)).join(' / '), '패치 0.1 2026년 11월 22일', '날짜 줄'); await p.tap({ css: '#xinfo .faq summary' }); await p.sees('전국 카페를 지도에서 찾아볼 수 있어요.', { in: '#xinfo' }); await p.look();
    }],
    ['B1312', '출시 80일 뒤 지난 소식에서 소식통과 역사학자 이스터 에그를 하나씩 찾을 수 있음', async (p) => {
      await p.before(() => { const t = Date.now() - 80 * 864e5, d = new Date(t + 9 * 36e5).toISOString().slice(0, 10); let N, 첫 = 1; Object.defineProperty(window, 'CAFE_LAUNCH_T', { configurable: true, get: () => t, set() {} }); Object.defineProperty(window, 'NEWS', { configurable: true, get: () => N, set: (v) => { N = 첫 && Array.isArray(v) ? [{ id: d, big: true, title: '예시 출시 소식', items: ['예시'] }].concat(v.filter((n) => n.afterLaunch), v.filter((n) => n.id === '2026-11-22').map((n) => ({ ...n, id: '2026-01-01' }))) : v; 첫 = 0; } }); });
      const 찾음 = (id) => p.run((u, id) => { const x = JSON.parse(localStorage.getItem('cafemap.xp.' + u) || '{}'); return !!(x.egg && x.egg[id]); }, ME.u, id), 기다림 = async (id, 왜) => { for (let k = 0; k < 60; k++) { if (await 찾음(id)) return; await wait(100); } ok(false, 왜); };   // 시험 모드(?test)는 모두 찾은 상태라 못 쓴다
      await p.go(''); await 지난소식(p); const l = await 날짜줄(p); same(l.length, 6, '날짜 줄 수 ' + l.join(' / ')); ok(/^패치 1\.0 /.test(l[4]) && /^패치 0\.1 /.test(l[5]), '출시 날 번호 ' + l.join(' / '));
      await wait(2600); ok(!await 찾음('latest') && !await 찾음('news'), '펼치기 전에 찾은 것으로 됨');
      await p.tap({ css: '#xinfo .faq details:first-child summary' }); await 기다림('latest', '맨 위 소식을 펼쳐 봐도 소식통이 안 나옴'); ok(!await 찾음('news'), '역사학자가 같이 나옴');
      const 칸 = await p.run(() => [...document.querySelectorAll('#xinfo .faq details')].slice(0, 4).map((d) => { d.open = true; const i = d.querySelector('.nwi'), b = i.querySelector('b').getBoundingClientRect(), r = d.getBoundingClientRect(); return [i.textContent, i.querySelectorAll('ul').length, Math.round(r.bottom - b.bottom)]; })); for (const c of 칸) ok(c[0] === '새 이스터 에그가 생겼어요' && !c[1] && c[2] < 30, '이스터 에그 소식이 한 줄이 아니거나 밑이 빔 ' + JSON.stringify(c)); await p.look(); await p.run(() => { document.querySelectorAll('#xinfo .faq details').forEach((d, k) => { d.open = !k; }); });
      await p.tap({ css: '#xinfo .faq details:first-child summary' }); await p.tap({ css: '#xinfo .faq details:last-child summary' }); await p.run(() => { const b = document.querySelector('#xinfo .xbox'); b.scrollTop = b.scrollHeight; }); await 기다림('news', '맨 아래 소식을 펼쳐 봐도 역사학자가 안 나옴');
    }, { 전체: true }],
  ]);
  add('처음 쓰는 사람의 차례: 로그인함', { 전체: true, phone: phone(null, SPOT.강남, { store: 처음 }), start: async () => {} }, [
    ['B1251', '처음 들어오면 로그인, 닉네임, 위치 허용, 사용법 차례로 나옴', async (p) => {
      await 묻기전(p); await p.look(); ok(!await p.has({ css: '#coach' }), '로그인 화면 뒤에서 사용법이 뜸'); await 구글(p);
      await p.sees('닉네임 정하기', { in: '#xinfo', ms: 9000 }); ok(!await p.has({ css: '#coach' }), '닉네임 창과 사용법이 같이 뜸'); await p.look(); await p.tap('정하기', { in: '#xinfo', calm: 0 });
      await p.sees('내 근처 카페부터 보여 드릴게요', { in: '#xinfo', ms: 6000 }); ok(!await p.has({ css: '#coach' }), '위치 창과 사용법이 같이 뜸'); await p.tap('위치 허용', { in: '#xinfo', calm: 0 });
      await p.sees({ css: '#coach .ctip:not(.hid)' }, { ms: 9000, what: '사용법이 이어서 뜨지 않음' }); await p.tap('건너뛰기', { in: '#coach', calm: 0 }); await 마지막장(p); await p.tap('시작하기', { in: '#coach', calm: 0 }); await p.gone({ css: '#coach' }); await wait(4000); ok(!await p.has({ css: '#xinfo' }), '끝난 뒤에 창이 또 뜸'); await p.look();
    }, { 길이: 70000 }],
  ]);
  add('처음 쓰는 사람의 차례: 로그인하지 않음', { 전체: true, phone: phone(null, SPOT.강남, { store: 처음 }), start: async () => {} }, [
    ['B1251', '로그인 없이 보기를 누르면 닉네임 없이 위치 허용과 사용법이 나오고, 다시 들어오면 아무것도 나오지 않음', async (p) => {
      await 묻기전(p); await p.tap('로그인 없이 보기', { calm: 0 }); await p.sees('내 근처 카페부터 보여 드릴게요', { in: '#xinfo', ms: 6000 }); await p.tap('나중에', { in: '#xinfo', calm: 0 }); await p.sees({ css: '#coach .ctip:not(.hid)' }, { ms: 9000, what: '사용법이 이어서 뜨지 않음' });
      await p.go('', { fly: false }); for (let i = 0; i < 24; i++) { ok(!await p.run(() => !!document.querySelector('#login:not([hidden]), #coach, #xinfo')), '다시 들어왔는데 처음 화면이 또 나옴'); await wait(250); } await p.look();
    }, { 길이: 70000 }],
  ]);
  add('처음 쓰는 사람의 차례: 쓰던 계정', { 전체: true, phone: phone(null, SPOT.강남, { store: 처음 }), seed: (db, now) => people(db, now, NEW), start: async () => {} }, [
    ['B1251', '다른 기기에서 쓰던 계정으로 로그인하면 사용법이 나오지 않음', async (p) => {
      await 묻기전(p); await 구글(p); await p.sees('다시 오셨네요', { in: '#xinfo', ms: 9000 }); await p.tap('확인', { in: '#xinfo', calm: 0 }); await p.sees('내 근처 카페부터 보여 드릴게요', { in: '#xinfo', ms: 9000 }); await p.tap('위치 허용', { in: '#xinfo', calm: 0 }); for (let i = 0; i < 24; i++) { ok(!await p.has({ css: '#coach' }), '쓰던 사람에게 사용법이 나옴'); await wait(250); }
    }, { 길이: 70000 }],
  ]);
  add('처음 쓰는 사람', { phone: phone(null, SPOT.강남, { store: { 'cafemap.hello': 1, 'cafemap.coach': undefined, 'cafemap.locAsk': undefined } }), 전체: true }, [
    ['B75 B74 B73 B262', '처음 안내를 끝까지 넘기는 동안 말풍선이 화면 안에 있고 밝힌 칸을 덮지 않음', async (p) => {
      await p.sees({ css: '#coach .ctip:not(.hid)' }, { ms: 9000, what: '처음 안내가 뜨지 않음' }); let n = 0, lit = 0;
      for (; n < 12 && await p.has({ css: '#coach' }); n++) {
        await p.until('(function(){var t=document.querySelector("#coach .ctip");return !document.getElementById("coach")||t&&!t.classList.contains("hid")&&+getComputedStyle(t).opacity>.95})()', 9000, n + 1 + '째 안내 말풍선이 안 나옴'); await wait(350); if (!await p.has({ css: '#coach' })) break;
        const g = await p.run(() => { const t = document.querySelector('#coach .ctip').getBoundingClientRect(), h = [].map.call(document.querySelectorAll('#coach .mr rect'), (e) => e.getBoundingClientRect()); return { t: [t.left, t.top, t.right, t.bottom], h: h.map((r) => [r.left, r.top, r.right, r.bottom]), s: document.querySelector('#coach .ctip').innerText.slice(0, 14) }; });
        ok(g.t[0] >= 0 && g.t[1] >= 0 && g.t[2] <= 375 && g.t[3] <= 812, '"' + g.s + '" 말풍선이 화면 밖 ' + g.t.map(Math.round)); if (g.h.length) lit++; for (const r of g.h) { ok(r[3] > 0 && r[1] < 812 && r[2] > 0 && r[0] < 375, '"' + g.s + '"에서 밝힌 칸이 화면 밖 ' + r.map(Math.round)); ok(g.t[3] <= r[1] + 1 || g.t[1] >= r[3] - 1 || g.t[2] <= r[0] + 1 || g.t[0] >= r[2] - 1, '"' + g.s + '" 말풍선이 밝힌 칸을 덮음'); }
        for (let i = 0; i < g.h.length; i++) for (let j = 0; j < i; j++) { const a = g.h[i], b = g.h[j]; ok(a[2] <= b[0] + .5 || b[2] <= a[0] + .5 || a[3] <= b[1] + .5 || b[3] <= a[1] + .5, '"' + g.s + '"에서 밝힌 두 칸이 겹침'); }
        await p.tap({ css: '#coach .ctip button:last-child' }, { calm: 0 }); await wait(500);
      }
      ok(n >= 4, '안내가 ' + n + '단계뿐'); ok(lit >= 3, '밝힌 칸이 있는 안내가 ' + lit + '단계뿐'); ok(!await p.has({ css: '#coach' }), '안내가 끝나지 않음'); await wait(2300); await p.calm(3000, 1); await p.look(); same(await p.top(), 'map', '안내가 끝난 뒤');
    }],
  ]);
  add('처음 쓰는 사람: 건너뛰기', { phone: phone(null, SPOT.강남, { store: 처음 }), 전체: true, start: async () => {} }, [
    ['B1314', '로그인 없이 보기로 들어와 사용법에서 건너뛰기를 누르면 다시 보는 곳을 알려 주고, 시작하기를 누르면 끝남', async (p) => {
      await 묻기전(p); await p.tap('로그인 없이 보기', { calm: 0 }); await p.sees('내 근처 카페부터 보여 드릴게요', { in: '#xinfo', ms: 6000 }); await p.tap('나중에', { in: '#xinfo', calm: 0 }); await p.sees({ css: '#coach .ctip:not(.hid)' }, { ms: 9000, what: '사용법이 이어서 뜨지 않음' }); await wait(600);
      await p.tap('건너뛰기', { in: '#coach', calm: 0 }); await 마지막장(p); await p.tap('시작하기', { in: '#coach', calm: 0 }); await p.gone({ css: '#coach' }); await wait(1500); same(await p.top(), 'map', '시작하기를 누른 뒤'); await p.go('', { fly: false }); await wait(5000); ok(!await p.has({ css: '#coach' }), '다시 들어오니 사용법이 또 나옴');
    }, { 길이: 70000 }],
  ]);
  for (const [이름, 폰] of [['폰', phone(null, SPOT.강남, { store: { 'cafemap.hello': 1, 'cafemap.coach': undefined } })], ['컴퓨터', { ...phone(null, SPOT.강남, { store: { 'cafemap.hello': 1, 'cafemap.coach': undefined } }), phone: 'pc', w: 1366, h: 768 }]]) add('건너뛰기와 다시 보기: ' + 이름, { phone: 폰, 전체: true }, [
    ['B1314', 이름 + '에서 지도를 옮긴 네 번째 장에서 건너뛰어도 마지막 장이 나오고, 끝나면 지도가 처음 자리로 돌아옴. 사용법에서 다시 볼 때는 건너뛰기를 누르면 바로 끝남', async (p) => {
      await p.sees({ css: '#coach .ctip:not(.hid)' }, { ms: 12000, what: '처음 안내가 뜨지 않음' });
      for (let n = 1; n < 4; n++) { await p.until('(function(){var t=document.querySelector("#coach .ccnt");return t&&t.textContent.slice(0,2)==="' + n + ' "&&!document.querySelector("#coach .ctip").classList.contains("hid")})()', 9000, n + '째 장이 안 나옴'); await wait(400); await p.tap('다음', { in: '#coach', calm: 0 }); }
      await p.until('(function(){var t=document.querySelector("#coach .ccnt");return t&&t.textContent.slice(0,2)==="4 "&&!document.querySelector("#coach .ctip").classList.contains("hid")})()', 9000, '4째 장이 안 나옴'); await wait(400); const 먼 = await p.run('[cafeMap.getCenter().lng,cafeMap.getCenter().lat]');
      await p.tap('건너뛰기', { in: '#coach', calm: 0 }); await 마지막장(p); await p.tap('시작하기', { in: '#coach', calm: 0 }); await p.gone({ css: '#coach' }); await p.calm(4000, 1); const 끝 = await p.run('[cafeMap.getCenter().lng,cafeMap.getCenter().lat]'); ok(Math.hypot(먼[0] - 끝[0], 먼[1] - 끝[1]) > .01, '끝났는데 지도가 설명하던 자리에 남음 ' + 끝);
      await p.tap('[data-tab=me]'); await p.tap(/^사용법/, { in: '#panel' }); await wait(400); await p.tap(/처음 안내 다시 보기/); await p.sees({ css: '#coach .ctip:not(.hid)' }, { ms: 9000 }); await wait(500); await p.tap('건너뛰기', { in: '#coach', calm: 0 }); await p.until('!document.getElementById("coach")', 3000, '사용법에서 다시 볼 때 건너뛰기를 눌러도 끝나지 않음');
    }, { 길이: 70000 }],
  ]);
  add('처음 쓰는 사람: 보다가 나감', { phone: phone(null, SPOT.강남, { store: { 'cafemap.hello': 1, 'cafemap.coach': undefined } }), 전체: true }, [
    ['B1251', '사용법을 보다가 나가도 다시 들어왔을 때 또 나오지 않음', async (p) => {
      await p.sees({ css: '#coach .ctip:not(.hid)' }, { ms: 9000, what: '처음 안내가 뜨지 않음' }); await p.go('', { fly: false }); await wait(6000); ok(!await p.has({ css: '#coach' }), '사용법이 또 나옴'); ok(!await p.has({ css: '#xinfo.news' }), '새 소식 창이 뜸'); await p.look();
    }, { 길이: 40000 }],
  ]);
  add('계정', { phone: phone(ME, SPOT.강남, { store: { 'cafemap.myPlaces': [{ k: 'home', n: '', lat: 37.5, lng: 127.03, t: 1 }] } }), seed: (db, now) => { people(db, now, ME, PAL); sharing(db, now, ME, PAL, { at: [127.03, 37.5] }); db.set('v2/lgr/' + G + '/' + ME.u, { p: '_p~iF~ps|U', e: now + 126e4, a: 37.5, o: 127.03, m: 'w', n: '강남역', t: now }); db.set('v2/lgs/' + G + '/' + ME.u, now.toString(36)); { const g2 = 'examplefriend002', k = 'examplekey000002', e = now + 9 * 36e5; db.set('v2/lg/' + g2, { o: PAL.u, e, t: now - 6e5, k, m: { [PAL.u]: k, [ME.u]: k }, d: { n: '강남역', a: 37.5, o: 127.03, u: ME.u, t: now } }); db.set('v2/lgm/' + ME.u + '/' + g2, e); db.set('v2/lgm/' + PAL.u + '/' + g2, e); } const w = now - ((new Date(now + 324e5).getUTCDay() + 6) % 7) * 864e5; db.set('v2/week/' + new Date(w + 324e5).toISOString().slice(0, 10) + '/' + ME.u, { n: ME.n, x: 300, t: now }); 남긴것(db, now); }, 전체: true }, [
    ['B134', '탭을 바꿔도 뒤로 기록이 쌓이지 않음', async (p) => { await p.tap('[data-tab=me]'); await p.home(); const n = await p.run('history.length'); for (const t of ['route', 'want', 'me', 'route', 'want', 'me']) await p.tap('[data-tab=' + t + ']'); ok(await p.run('history.length') <= n + 1, '뒤로 기록이 ' + n + '에서 ' + await p.run('history.length') + '로 늘어남'); await p.back(); same(await p.top(), 'map', '탭을 여러 번 바꾼 뒤 한 번 뒤로 가면'); }],
    ['B135', '지난 소식에 같은 날 소식이 둘 있어도 날짜 줄은 하나이고, 패치 번호는 오래된 날부터 하나씩 늘어남', async (p) => {
      await p.before(() => { let N; Object.defineProperty(window, 'NEWS', { configurable: true, get: () => N, set: (v) => { N = window.__끼움 || !Array.isArray(v) ? v : [['2026-12-05', '셋째'], ['2026-12-02-2', '둘째 둘'], ['2026-12-02', '둘째 하나']].map((x) => ({ id: x[0], title: x[1], items: ['예시'] })).concat(v.filter((n) => n.id === '2026-11-22')); window.__끼움 = 1; } }); });
      await p.go(''); await 지난소식(p); same((await 날짜줄(p)).join(' / '), '패치 0.3 2026년 12월 5일 / 패치 0.2 2026년 12월 2일 / 패치 0.1 2026년 11월 22일', '날짜 줄'); await p.look(); await p.home();
    }],
    ['B340 B1019 B1293', '계정을 지우면 서버에 내 자료가 남지 않음', async (p) => {
      const nm = await openCafe(p); await p.tap('#panel .oact.ohw'); await p.home(); await search(p, '강남역', /정류장 번호/); await p.tap('정류장 찜', { in: '#nsheet' }); await p.home(); await wait(1800); const ks = Object.entries(p.world.db.get('v2/kc/' + ME.u)).map(([c, k]) => { same(k, keyOf(ME, c), c + '에서 쓴 글자'); return k; }); ok(ks.length === 2 && ks[0] !== ks[1], '카페 두 곳에서 쓴 글자가 ' + ks); const mine = () => { const o = []; const go = (v, path) => { if (v === null || v === undefined) return; if (typeof v !== 'object') { if (v === ME.u || v === ME.s) o.push(path + ' 의 값'); return; } for (const k in v) { if (k === ME.u || ks.includes(k)) o.push(path + '/' + k); else go(v[k], path + '/' + k); } }; go(p.world.db.get('v2'), 'v2'); return o; };
      ok(p.world.db.get('v2/myp/' + ME.u + '/home/lat'), '지우기 전에 내 장소가 올라가지 않음'); ok(mine().length > 20, '지우기 전에 올라간 자료가 ' + mine().length + '곳뿐(' + nm + ')'); await settings(p); await p.tap('계정 삭제', { in: '#panel' }); await p.sees('계정을 삭제할까요?', { in: '#xinfo' }); await p.look(); await p.tap('삭제하기', { in: '#xinfo', calm: 0 }); await wait(2500); await p.calm(4000); const l = mine().filter((x) => !/^v2\/lgi\//.test(x));
      ok(!l.length, '남은 자료: ' + l.slice(0, 6).join(', ')); ok(!await p.run('JSON.parse(localStorage["cafemap.auth"]||"null")'), '이 기기에 로그인이 남음'); ok(!/37\.5/.test(await p.run('[localStorage["cafemap.myPlaces"],localStorage["cafemap.mypOut"]].join()')), '이 기기에 내 장소가 남음');
    }],
  ]);
}

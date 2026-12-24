// 버스, 지하철, 주차장, 길찾기, 승하차 알림에서 출시 전 마지막 버그 찾기(B1046) 때 찾은 버그를 한 줄씩
import { ok, same, near, route, search, settings, wait, 사람 } from '../틀/손.mjs';
const { ME, SPOT, phone, people } = 사람;
const seed = (db, now) => people(db, now, ME), X = 'v2/xp/' + ME.u;
const T = (sec, end, no, at) => [sec, end + '행', '', 0, 0, 0, no, '', 0, at || '', '', '', '', 0, 0, ''];
const G = (k, h, t, m = [], more = {}) => ({ k, h: h + ' 방면', t, m, f: '05:30', e: '23:50', et: '', ...more });
const sub = (p, ln, g) => p.answer('/sub', (q, now) => ({ ts: now, day: '01', hol: 0, hd: 1, L: (q.l || '').split('|').filter(Boolean).map((w) => w.split('~')[0]).map((l) => ({ l, rt: 1, ag: 3, g: l === ln ? g : [] })) }));
// 한 노선으로 역 차례대로 가는 길 하나만 답으로 준다
const train = async (p, ln, names) => { await p.until('window.SUBWAY', 9000, '역 자료를 받지 못함'); const P = await p.run((q) => q[1].map((n) => { const s = SUBWAY.find((x) => x[2] === n && x[3].some((y) => y[0] === q[0])); return [s[0] / 1e5, s[1] / 1e5]; }), [ln, names]), e = P[P.length - 1], n = names.length - 1, w = (q) => ({ m: 'W', sec: 120, d: 100, p: [q, [q[0] + .0005, q[1]]] }); p.answer('/transit', () => ({ r: [{ t: 240 + n * 180, d: n * 2000, x: 0, f: 1550, k: 'SUBWAY', o: 0, s: [w(P[0]), { m: 'S', sec: n * 180, d: n * 2000, p: P, n: [ln], v: ['일반'], a: names[0], b: names[n], c: n, a2: names[1], b0: names[n - 1], ns: names }, w(e)] }], st: 'OK', src: 'kakao' })); };
const times = (p) => p.run(() => [].map.call(document.querySelectorAll('#panel .trrow .trst .tm'), (e) => e.innerText.replace(/\s+/g, ' ').trim()).join(' / '));
const later = (p, ms) => p.run('(function () { var f = Date.now; Date.now = function () { return f() + ' + ms + '; }; })()');
const count = (p, s) => p.run((s) => document.querySelectorAll(s).length, s);
const clean = (p, ...k) => k.forEach((x) => { p.world.answers.delete(x); p.world.slow.delete(x); });
const keep = async (p) => { await p.tapAt(188, 250); await p.tap('이 길로 가기'); await p.sees({ css: '#alfab' }); };
const line = (p) => p.run('(function () { var s = cafeMap.getSource("walk"); return s ? s.serialize().data.geometry.coordinates : null; })()');
export default function (add) {
  add('링크로 연 역에서 뒤로', { phone: phone(ME), seed, 전체: true }, [
    ['B1061', '지도를 만진 뒤 링크로 역을 열고 노선과 시간표까지 가도 뒤로 가기 한 번에 한 겹씩 닫힘', async (p) => {
      await p.tapAt(188, 120); await p.home(); const h = await p.run(() => { const x = SUBWAY.filter((x) => x[2] === '왕십리')[0]; return '#pl=s' + x[1] + '_' + x[0]; }); await p.run((h) => { location.hash = h; }, h); await p.sees(/성수행/, { in: '#nsheet', ms: 9000 }); await wait(500);
      await p.tap({ css: '#nsheet .substrip button.sd' }); await p.sees({ css: '#nsheet .rvl .rs' }, { ms: 6000 }); await wait(700); await p.look();
      await p.back(); await wait(500); ok(!await p.has({ css: '#nsheet .rvl .rs' }), '뒤로 한 번에 노선 창이 닫히지 않음'); ok(await p.has({ css: '#nsheet' }), '뒤로 한 번에 역 창까지 닫힘');
      await p.back(); await p.gone({ css: '#nsheet' }); same(await p.top(), 'map', '역 창에서 뒤로 가면'); await p.back(); await p.sees('한 번 더 누르면 종료돼요');
    }],
    ['B1061', '카페 링크를 닫았다가 같은 링크로 다시 들어와도 카드가 열리고 뒤로 한 번에 닫힘', async (p) => {
      await wait(2300); const h = await p.run(() => { const x = SUBWAY.filter((x) => x[2] === '강남')[0]; return '#pl=s' + x[1] + '_' + x[0]; }); for (let k = 0; k < 2; k++) { await p.run((h) => { history.replaceState(history.state, '', location.pathname); location.hash = h; }, h); await p.sees(/성수행/, { in: '#nsheet', ms: 9000 }); await wait(500); await p.back(); await p.gone({ css: '#nsheet' }); same(await p.top(), 'map', (k + 1) + '번째로 닫은 뒤'); }
    }],
  ]);
  add('인터넷이 잠깐 끊긴 뒤', { phone: phone(ME), seed, 전체: true }, [
    ['B1062', '역 도착 정보를 못 받았으면 인터넷이 돌아온 뒤 몇 초 안에 다시 받음', async (p) => {
      p.world.slow.set('/sub', 'cut'); await search(p, '낙성대역', /^낙성대/); await p.sees('도착 정보를 불러오지 못했어요', { in: '#nsheet', ms: 9000 }); p.world.slow.delete('/sub'); await p.gone('도착 정보를 불러오지 못했어요', { in: '#nsheet', ms: 9000 }); await p.sees(/성수행/, { in: '#nsheet' }); await p.look(); p.errs.length = 0; await p.home();
    }, { 길이: 40000 }],
    ['B1062', '공항 택시를 못 받았으면 자료가 멈췄다고 하지 않고 다시 받음', async (p) => {
      p.world.slow.set('/taxis', 'cut'); await p.run(() => { location.hash = '#pl=t3744892_12645272'; }); await p.sees('불러오지 못했어요', { in: '#nsheet', ms: 9000 }); ok(!await p.has(/자료가 멈춰/), '끊긴 것인데 자료가 멈췄다고 함'); await p.look();
      p.world.slow.delete('/taxis'); p.answer('/taxis', (q, now) => ({ l: [[3744892, 12645272, '인천공항 1터미널', 77, '14:00', { r: 0, w: 0, p: 0 }]] })); await p.gone('불러오지 못했어요', { in: '#nsheet', ms: 9000 }); await p.sees(/77/, { in: '#nsheet' }); clean(p, '/taxis'); p.errs.length = 0; await p.home();
    }, { 길이: 40000 }],
  ]);
  add('최근 길찾기를 두 기기에서', { phone: phone(ME, SPOT.강남), seed, 전체: true }, [
    ['B1064', '다른 기기가 먼저 저장했어도 방금 찾은 길이 남고, 지운 길은 되살아나지 않음', async (p) => {
      const names = () => p.run(() => (JSON.parse(localStorage.getItem('cafemap.recentRt') || '[]') || []).map((x) => x.t.name).join(',')), db = p.world.db, other = (n) => { const v = db.get(X) || {}; db.set(X, { ...v, xp: (v.xp || 0) + 10, rv: (v.rv || 0) + 5, rtr: [{ f: { me: true }, t: { name: '다른 기기에서 찾은 곳', lat: 37.55, lng: 126.97 }, at: p.net.clock.now() - 6e4 }, ...n] }); };
      await wait(1500); other([]); await route(p, '강남역', '도보'); await p.home(); for (let k = 0; k < 60 && !/다른 기기/.test(await names()); k++) await wait(150); const a = await names(); ok(/강남역/.test(a) && /다른 기기/.test(a), '두 기기의 길이 다 있지 않음: ' + a);
      await p.tap('[data-tab=route]'); await p.sees('다른 기기에서 찾은 곳', { in: '#panel' }); await p.look(); const old = db.get(X + '/rtr'); await p.tap('모두 지우기', { in: '#panel' }); same(await names(), '', '모두 지운 뒤'); other(Array.isArray(old) ? old : Object.values(old || {})); await p.home(); await route(p, '양재역', '도보'); await p.home(); await wait(4000); const b = await names(); ok(/양재역/.test(b) && !/강남역|다른 기기/.test(b), '지운 길이 되살아남: ' + b);
    }, { 길이: 60000 }],
  ]);
  add('길을 못 받았을 때의 핀', { phone: phone(ME, SPOT.판교), seed, 전체: true }, [
    ['B1065', '길을 못 받고 판을 닫으면 도착 핀이 지도에 남지 않음', async (p) => {
      for (const k of ['/walk', 'api.geoapify.com', 'api.heigit.org', '/transit']) p.world.slow.set(k, 'cut'); await route(p, '강남역', '도보'); await wait(1500); ok(await count(p, '.rtpin, .nearpin') > 0, '못 찾음 화면에 핀이 없음'); await p.home(); await wait(600); same(await count(p, '.rtpin, .nearpin'), 0, '남은 핀'); await p.look(); for (const k of ['/walk', 'api.geoapify.com', 'api.heigit.org', '/transit']) p.world.slow.delete(k); p.errs.length = 0;
    }],
  ]);
  add('지도에 띄운 길', { phone: phone(ME, SPOT.강남), seed, 전체: true }, [
    ['B1065', '띄운 길을 다시 찾다가 못 받으면 보던 길이 그대로 있음', async (p) => {
      await route(p, '강남역', '도보'); await keep(p); const c = await line(p); for (let k = 0; k < 4; k++) { await p.move([SPOT.강남[0] + .003, SPOT.강남[1] - .004 - k * .0003], { speed: 1.2 }); await wait(400); }
      await p.sees('길을 다시 찾을까요?', { ms: 6000 }); for (const k of ['/walk', 'api.geoapify.com', 'api.heigit.org']) p.world.slow.set(k, 'cut'); await p.tap(/^다시 찾기|^찾기|^확인/); await wait(3500); same(JSON.stringify(await line(p)), JSON.stringify(c), '띄운 길'); ok(await p.has({ css: '#alfab' }), '띄운 길 버튼이 없어짐'); await p.look(); for (const k of ['/walk', 'api.geoapify.com', 'api.heigit.org']) p.world.slow.delete(k); p.errs.length = 0;
    }, { 길이: 40000 }],
    ['B1070', '도착한 뒤 멀어지면 묻지 않고 띄운 길을 거둠', async (p) => {
      await p.move(SPOT.강남); await p.go(''); await wait(1500); if (!await line(p)) { await route(p, '강남역', '도보'); await keep(p); } const c = await line(p), e = c[c.length - 1], n = Math.min(c.length - 1, 12); for (let k = 0; k <= n; k++) { await p.move(c[Math.round(k * (c.length - 1) / n)], { speed: 1.2 }); await wait(250); }
      await wait(500); ok(await line(p), '도착하자마자 길이 없어짐'); await p.move([e[0] + .002, e[1] + .001], { speed: 1.2 }); await wait(900); ok(!await line(p), '도착한 뒤 200m 멀어졌는데 길이 남음'); ok(!await p.has('길을 다시 찾을까요?'), '도착한 뒤인데 다시 찾을지 물음'); await p.look();
    }, { 길이: 40000 }],
  ]);
  add('역 창의 막차 표시', { phone: { ...phone(ME), w: 320, h: 640 }, seed, 전체: true }, [
    ['B1066', '행선지가 길어도 막차와 급행 표시가 잘리지 않음', async (p) => {
      p.answer('/sub', (q, now) => ({ ts: now, day: '01', hol: 0, hd: 1, L: (q.l || '').split('|').filter(Boolean).map((w) => ({ l: w.split('~')[0], rt: 1, ag: 3, g: ['U', 'D'].map((k) => G(k, '예시', [[200, '동대문역사문화공원행', '', 1, 1, 0, '1' + k, '', 0, ''], [900, '동대문역사문화공원행', '', 1, 0, 0, '2' + k, '', 0, '']])) })) }));
      await search(p, '낙성대역', /^낙성대/); await p.sees('막차', { in: '#nsheet', ms: 9000 }); await p.look(); const r = await p.run(() => [].map.call(document.querySelectorAll('#nsheet .ds .bdg'), (b) => { const q = b.getBoundingClientRect(), c = b.closest('.rt').getBoundingClientRect(), d = b.closest('.ds').getBoundingClientRect(); return b.scrollWidth <= b.clientWidth + 1 && q.width > 14 && q.right <= Math.min(c.right, d.right) + 1; })); ok(r.length >= 4, '표시가 ' + r.length + '개뿐'); ok(r.every(Boolean), '잘린 표시가 있음 ' + r); clean(p, '/sub');
    }],
  ]);
  add('대중교통 길의 지하철 시간', { phone: phone(ME, SPOT.판교), seed, 전체: true }, [
    ['B1067', '내릴 역까지 가지 않는 열차와 반대쪽 열차의 시간은 나오지 않음', async (p) => {
      await search(p, '강남역', /^강남역.*신분당/); await p.home(); await train(p, '1호선', ['구로', '금천구청', '안양', '수원']); sub(p, '1호선', [G('U', '신도림', [T(60, '소요산', '1')]), G('D', '구일', [T(120, '인천', '2')]), G('D', '가산디지털단지', [T(300, '서동탄', '3'), T(700, '광명', '4')], [[1500, '천안', 0, 0]])]);
      await route(p, '강남역'); await p.sees({ css: '#panel .trrow' }); await wait(900); const t = await times(p); await p.look(); ok(/^(4분|5분)/.test(t), '서동탄행 5분이어야 하는데 ' + t); await p.tap('.trrow'); await p.calm(1500); await p.sees(/2[45]분/, { in: '#panel', what: '그다음 천안행 25분이 없음' }); await p.look(); await p.home(); clean(p, '/sub', '/transit');
    }],
    ['B1067', '실시간이 없어 방면이 종착역으로 적힌 노선도 시간이 나옴', async (p) => {
      await train(p, '부산1호선', ['시청', '연산', '동래']); sub(p, '부산1호선', [G('U', '다대포해수욕장', [T(100, '다대포해수욕장', '')]), G('D', '노포', [T(400, '노포', '')])]); await route(p, '강남역'); await p.sees({ css: '#panel .trrow' }); await wait(900); const t = await times(p); ok(/^(6분|7분)/.test(t), '노포행 7분이어야 하는데 ' + JSON.stringify(t)); await p.home(); clean(p, '/sub', '/transit');
    }],
  ]);
  add('밤에 끝난 지하철', { phone: phone(ME, SPOT.판교), seed, 전체: true }, [
    ['B1067', '막차가 끝난 지하철만 타는 길에 운행 종료가 붙음', async (p) => {
      await p.run('(function () { var h = Date.prototype.getHours; Date.prototype.getHours = function () { return Math.abs(+this - Date.now()) < 6e4 ? 1 : h.call(this); }; })()');
      await train(p, '1호선', ['구로', '금천구청', '안양', '수원']); sub(p, '1호선', ['U', 'D'].map((k) => G(k, '예시', [], [], { end: 1 }))); await route(p, '강남역'); await p.sees('운행 종료', { in: '#panel', ms: 6000 }); await p.look(); await p.home(); clean(p, '/sub', '/transit');
    }],
  ]);
  add('대중교통 결과', { phone: phone(ME, SPOT.판교), seed, 전체: true }, [
    ['B1068', '탈 수 있는 버스가 다섯이면 길을 열어도 다섯이 다 나옴', async (p) => {
      const A = [127.1106, 37.3941], B = [127.0269, 37.4972], w = (q) => ({ m: 'W', sec: 120, d: 100, p: [q, [q[0] + .0005, q[1]]] }), N = ['1001', '1002', '1003', '1004', '1005']; p.answer('/transit', () => ({ r: [{ t: 3000, d: 15000, x: 0, f: 3000, k: 'BUS', o: 0, s: [w(A), { m: 'B', sec: 2400, d: 15000, p: [A, [127.07, 37.45], B], n: N, v: ['광역'], a: '예시 앞', b: '예시 뒤', c: 6, ns: ['예시 앞', '1', '2', '3', '4', '5', '예시 뒤'] }, w(B)] }], st: 'OK', src: 'kakao' }));
      await route(p, '강남역'); await p.tap('.trrow'); await p.calm(1200); for (const n of N) await p.sees(n, { in: '#panel' }); await p.look(); await p.home(); clean(p, '/transit');
    }],
    ['B1068', '띄워 둔 채 나갔다가 한참 뒤에 들어오면 도착 시간을 바로 새로 받음', async (p) => {
      p.answer('/bus', (q, now) => ({ ts: now, age: 0, more: 0, d: '예시', sv: 1, a: ['9404', '9408', '146'].map((n, i) => [n, 95 + i * 40, 1, '광역', 640, '예시차고지', '', '', null, '10010002' + i]) }));
      await route(p, '강남역'); await p.sees({ css: '#panel .trrow' }); await wait(1500); const n = p.asked('/bus').length; ok(n > 0, '버스 도착을 묻지 않음'); await p.leave(); await later(p, 36e5); await p.enter(); await wait(2500); ok(p.asked('/bus').length > n, '들어온 뒤 2.5초 안에 다시 묻지 않음'); await p.look(); await p.home();
    }, { 길이: 40000 }],
    ['B1068', '한참 지난 차가 곧 도착으로 남지 않음', async (p) => {
      await route(p, '강남역'); await p.sees({ css: '#panel .trrow' }); await wait(1500); ok(/분|초|곧/.test(await p.text('#panel .trlist')), '도착 시간이 없음'); p.world.slow.set('/bus', 'cut'); p.world.slow.set('/sub', 'cut'); await later(p, 36e5); await wait(2500); ok(!/곧 도착/.test(await p.text('#panel .trlist')), '한 시간 전 차가 곧 도착으로 남음'); clean(p, '/bus', '/sub'); p.errs.length = 0; await p.home();
    }, { 길이: 40000 }],
    ['B1068', '시간표로 찾은 길은 첫차를 기다린 도착 시각이 나옴', async (p) => {
      const A = [127.1106, 37.3941], B = [127.0269, 37.4972], w = (q) => ({ m: 'W', sec: 120, d: 100, p: [q, [q[0] + .0005, q[1]]] }); p.answer('/transit', () => ({ r: [{ t: 1800, t1: '1525', t2: '1555', d: 15000, x: 0, f: null, k: 'BUS', o: 0, s: [w(A), { m: 'B', sec: 1500, d: 15000, p: [A, [127.07, 37.45], B], n: ['1001'], v: ['광역'], a: '예시 앞', b: '예시 뒤', c: 3, ts: '1527', ns: ['예시 앞', '1', '2', '예시 뒤'] }, w(B)] }], st: 'OK', src: 'motis' }));
      await route(p, '강남역'); await p.sees(/3:55 도착/, { in: '#panel', ms: 6000 }); await p.look(); await p.home(); clean(p, '/transit');
    }],
  ]);
  add('길을 못 받았을 때', { phone: phone(ME, SPOT.판교), seed, 전체: true }, [
    ['B1096', '인터넷이 끊겨 걷는 길과 차 길을 못 받으면 다시 찾기가 나오고, 이어지면 스스로 찾음', async (p) => {
      for (const [m, k] of [['도보', '/walk'], ['자동차', '/drive']]) {
        p.world.slow.set(k, 'cut'); await route(p, '강남역', m); await p.sees('다시 찾기', { in: '#panel', ms: 6000 }); ok(!/찾지 못했어요/.test(await p.text('#panel')), m + ': 인터넷이 끊겼는데 길이 없다고 함'); await p.look();
        p.world.slow.delete(k); await p.run('dispatchEvent(new Event("online"))'); await p.sees(/km|\d+m$/, { in: '#panel', ms: 6000 }); ok(!await p.has('다시 찾기', '#panel'), m + ': 이어져도 다시 찾지 않음'); p.errs.length = 0; await p.home();
      }
    }, { 길이: 60000 }],
    ['B1096', '서버가 길이 없다고 답하면 다시 찾기 대신 카카오맵에서 보기가 나옴', async (p) => {
      p.answer('/walk', () => ({ __code: 502, v: {} })); await p.go(''); await route(p, '강남역', '도보'); await p.sees('걷는 길을 찾지 못했어요', { in: '#panel', ms: 6000 }); ok(!await p.has('다시 찾기', '#panel'), '답을 받았는데 인터넷 탓으로 나옴'); clean(p, '/walk'); p.errs.length = 0; await p.home();
    }, { 길이: 30000 }],
  ]);
  add('하차 알림을 켠 채', { phone: phone(ME, SPOT.판교, { store: { 'cafemap.rtLast': 'transit' } }), seed, 전체: true }, [
    ['B1069', '걸 때 인터넷이 끊겼던 하차 알림을 인터넷이 돌아오면 서버에 다시 걺', async (p) => {
      p.world.files.set('bus/*', () => ({ __code: 503 })); await p.go(''); await route(p, '강남역'); await p.tap({ css: '.trrow' }, { nth: 1 }); await p.tap('하차 알림', { in: '#panel' }); await p.sees('하차 알림 켜짐', { in: '#panel' }); await wait(1500); const n = p.asked('/push/ride').length; ok(!p.asked('/push/ride').some((x) => x.b && x.b.al), '정류장을 못 받았는데 걸림'); p.world.files.delete('bus/*'); await p.run('dispatchEvent(new Event("online"))'); for (let k = 0; k < 120 && p.asked('/push/ride').length <= n; k++) await wait(100); ok(p.asked('/push/ride').slice(n).some((x) => x.b && x.b.al), '다시 걸지 않음'); p.errs.length = 0;
    }, { 길이: 40000 }],
    ['B1092', '하차 알림을 받기로 한 바로 뒤에 동그라미를 누르면 안내 토스트가 카드에 가리지 않음', async (p) => {
      await p.go(''); await route(p, '강남역'); await p.tap({ css: '.trrow' }); await p.tap('하차 알림', { in: '#panel' }); await p.sees('하차 알림 켜짐', { in: '#panel' }); await p.home(); await p.run('window.__J && (document.getElementById("toast").textContent = "예시 안내", document.getElementById("toast").className = "", document.getElementById("toast").hidden = false)'); await p.tap('#alfab'); await p.sees('끄기', { in: '.alfd' }); ok(await p.run('document.getElementById("toast").hidden'), '토스트가 카드 뒤에 남음'); await p.look(); await p.home();
    }],
    ['B1069', '로그아웃하면 켜 둔 하차 알림도 꺼짐', async (p) => {
      await p.home(); ok(await p.run('!!JSON.parse(localStorage.getItem("cafemap.ride")||"null")'), '하차 알림이 켜져 있지 않음'); await settings(p); await p.tap('로그아웃', { in: '#panel' }); await p.calm(1500); ok(!await p.run('!!JSON.parse(localStorage.getItem("cafemap.ride")||"null")'), '로그아웃해도 하차 알림이 남음');
    }],
  ]);
}

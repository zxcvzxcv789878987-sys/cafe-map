// 지하철 노선 창과 시간표, 정류장 창에서 찾은 버그(B848). 열차와 시각은 모두 지어낸 것이다.
import { ok, same, route, search, wait, 사람 } from '../틀/손.mjs';
const { ME, phone, people } = 사람;
// 도착 예정 열차 하나: 남은 초, 종착역, 열차 번호, 지금 있는 역
const tr = (sec, end, no, at) => [sec, end + '행', '', 0, 0, 0, no, '', 0, at, '', '', '', 0, 0, ''];
const way = (k, h, et, t = [], more = {}) => ({ k, h: h + ' 방면', t, m: [], f: '05:30', e: '00:20', et, ...more });
const sub = (p, l, U, D) => p.answer('/sub', (q, now) => ({ ts: now, day: '01', hol: 0, hd: 1, L: [{ l, rt: 1, ag: 3, g: [U, D] }] }));
// 지금 있는 역, 방향 번호, 상태(1 도착), 종착역, 열차 번호
const at = (p, ...l) => p.answer('/subpos', (q, now) => ({ ts: now, age: 2, off: 0, t: l.map((x) => [x[0], x[1], '1', x[2], x[3], '', '', now - 2000]) }));
const open = async (p, st, pick, to) => { await p.home(); await search(p, st, pick); await p.tap({ css: '#nsheet .substrip button.sd' + (to ? '.r' : '') }); await p.sees({ css: '#nsheet .rvl .rs.cur' }, { ms: 6000 }); };
// 노선 창에 그려진 열차: { 번호: [남은 시간 글자, 지금 있는 역] }
const trains = (p) => p.run(() => { const rs = [].slice.call(document.querySelectorAll('#nsheet .rvl .rs')), o = {}; [].forEach.call(document.querySelectorAll('#nsheet .rvl .rvtag'), (t) => { let k = 0; rs.forEach((r, i) => { if (r.offsetTop <= parseFloat(t.style.top)) k = i; }); o[t.querySelector('small').textContent] = [t.querySelector('b').textContent, rs[k].textContent]; }); return o; });
const stops = (p) => p.run(() => [].map.call(document.querySelectorAll('#nsheet .rvl .rs'), (r) => r.textContent));
// 창 아래 띠(출발, 도착)에 반쯤 잘린 줄과, 창에 반쯤 가린 오른쪽 단추(뒤로, 집, 내 위치)
const cut = (p) => p.run(() => {
  const sh = document.querySelector('#nsheet .oshbox'), r = sh.getBoundingClientRect(), L = sh.querySelector('.nshends').getBoundingClientRect().top;
  return {
    row: [].filter.call(sh.querySelectorAll('.nshrow .lb, .nshrow .v'), (e) => { const q = e.getBoundingClientRect(); return q.height && q.top < L - 1 && q.bottom > L + 1; }).map((e) => e.textContent),
    btn: [].filter.call(document.querySelectorAll('.npair button, #ctrl button'), (e) => { const q = e.getBoundingClientRect(), h = Math.min(q.bottom, innerHeight) - Math.max(q.top, r.top); return q.height && h > 2 && h < q.height - 2; }).map((e) => e.getAttribute('aria-label') || e.id) };
});
// 지도 위에 떠 있는 알림 버튼의 글자(번호판과 남은 시간)
const fab = (p) => p.run(() => { const b = document.getElementById('alfab'); return b ? [].map.call(b.children, (e) => e.textContent).join(' ') : ''; });
// 지하철 한 번으로 가는 길 하나만 답으로 준다. names: 타는 역부터 내리는 역까지 차례대로
const train = async (p, ln, names) => { await p.until('window.SUBWAY', 9000, '역 자료를 받지 못함'); const P = await p.run((q) => q[1].map((n) => { const s = SUBWAY.find((x) => x[2] === n && x[3].some((y) => y[0] === q[0])); return [s[0] / 1e5, s[1] / 1e5]; }), [ln, names]), e = P[P.length - 1], n = names.length - 1, w = (q) => ({ m: 'W', sec: 120, d: 100, p: [q, [q[0] + .0005, q[1]]] }); p.answer('/transit', () => ({ r: [{ t: 240 + n * 180, d: n * 2000, x: 0, f: 1550, k: 'SUBWAY', o: 0, s: [w(P[0]), { m: 'S', sec: n * 180, d: n * 2000, p: P, n: [ln], v: ['일반'], a: names[0], b: names[n], c: n, a2: names[1], b0: names[n - 1], ns: names }, w(e)] }], st: 'OK', src: 'kakao' })); };
const later = (p, sec) => p.run('(function () { var f = Date.now; Date.now = function () { return f() + ' + sec * 1000 + '; }; })()');
const doors = (p) => p.run(() => [].map.call(document.querySelectorAll('#panel .fastxs .fastx'), (e) => e.getAttribute('aria-label')).join(' / '));
export default function (add) {
  add('지하철 노선 창과 시간표', { phone: phone(ME), seed: (db, now) => people(db, now, ME) }, [
    ['B895', '노선 창에 이 방향으로 가는 열차만 나오고, 뒤 열차가 앞 열차보다 먼저 온다고 하지 않음', async (p) => {
      // 공항철도는 열차 위치의 방향 번호가 다른 노선과 반대다(서울역으로 가는 열차가 1)
      sub(p, '공항철도', way('U', '계양', '서울역', [tr(250, '서울역', '2101', '청라국제도시')]), way('D', '청라국제도시', '인천공항2터미널', [tr(200, '인천공항2터미널', '2102', '계양')]));
      at(p, ['청라국제도시', '1', '서울역', '2101'], ['운서', '1', '서울역', '2103'], ['계양', '0', '인천공항2터미널', '2102']);
      await open(p, '검암역', /^검암역.*공항철도/); await wait(900); const t = await trains(p);
      same(Object.keys(t).sort().join(), '2101,2103', '계양 방면에 그려진 열차'); ok(/^[34]분/.test(t[2101][0]), '앞 열차의 남은 시간이 "' + t[2101][0] + '"'); ok(/^약 (8|9)분$/.test(t[2103][0]), '두 역 뒤 열차의 남은 시간이 "' + t[2103][0] + '"');
    }],
    ['B895 B915', '이 역까지 오지 않는 열차에는 남은 시간 대신 가는 곳을 적고, 서지 않는 열차에는 남은 시간을 적지 않고, 다른 열차의 시간을 적지 않음', async (p) => {
      sub(p, '수인분당선', way('U', '죽전', '왕십리'), way('D', '구성', '인천', [tr(420, '인천', '6201', '오리')], { xs: 1, sk: ['6205'] }));
      at(p, ['죽전', '1', '죽전', '6207'], ['오리', '1', '인천', '6201'], ['정자', '1', '인천', '6205'], ['수내', '1', '고색', '6203']);
      await open(p, '보정역', /^보정역.*수인분당선/, 1); await wait(900); const t = await trains(p);
      same(Object.keys(t).sort().join(), '6201,6203,6205,6207', '구성 방면에 그려진 열차'); ok(/^[67]분/.test(t[6201][0]), '오리에 있는 인천행의 남은 시간이 "' + t[6201][0] + '"'); same(t[6207][0], '죽전행', '죽전에서 끝나는 열차에 적힌 글자'); same(t[6205][0], '', '서지 않는 급행의 남은 시간'); ok(/^약 1\d분$/.test(t[6203][0]), '뒤에 오는 고색행의 남은 시간이 "' + t[6203][0] + '"');
    }],
    ['B1021', '역이 먼 노선에서 뒤에 오는 열차의 시간을 정거장마다 2분으로 셈하지 않음', async (p) => {
      // sg: 서버가 시간표로 만든, 역마다 가평까지 걸리는 초
      p.answer('/sub', (q, now) => ({ ts: now, day: '01', hol: 0, hd: 1, L: [{ l: '경춘선', rt: 1, ag: 3, sg: { 굴봉산: 240, 백양리: 420, 강촌: 700, 김유정: 1100 }, g: [way('U', '청평', '청량리'), way('D', '굴봉산', '춘천')] }] }));
      at(p, ['강촌', '0', '청량리', '8300'], ['김유정', '0', '상봉', '8302']);
      await open(p, '가평역', /^가평역.*경춘선/); await wait(900); const t = await trains(p);
      same(Object.keys(t).sort().join(), '8300,8302', '청평 방면에 그려진 열차'); same(t[8300][0], '약 9분', '강촌에 있는 열차의 남은 시간'); ok(/^약 1[56]분$/.test(t[8302][0]), '김유정에 있는 열차의 남은 시간이 "' + t[8302][0] + '"');
    }],
    ['B1041', '남은 시간만 오는 열차에도 몇 역 전인지 나오고, 2호선 고리, 갈래와 한쪽으로만 도는 구간에서는 열차가 지나는 역만 셈', async (p) => {
      const left = async (st, pick, l, U, D) => { sub(p, l, U, D); await p.home(); await search(p, st, pick); await p.sees({ css: '#nsheet .subcols .rt' }, { ms: 6000 }); return p.run(() => [].map.call(document.querySelectorAll('#nsheet .subcols .rt'), (e) => (e.querySelector('.sst') || { textContent: '없음' }).textContent).join()); };
      // 역삼에 있는 외선 열차는 이미 강남을 지났다
      same(await left('강남역', /^강남역.*신분당/, '2호선', way('U', '교대', '성수', [tr(200, '성수', '2201', '선릉'), tr(900, '성수', '2203', '잠실')]), way('D', '역삼', '성수', [tr(200, '성수', '2202', '서초'), tr(5000, '성수', '2204', '역삼')])), '2역 전,6역 전,2역 전,없음', '강남역 2호선');
      await p.look();
      same(await left('강동역', /^강동역/, '5호선', way('U', '천호', '방화', [tr(200, '방화', '5001', '굽은다리'), tr(700, '방화', '5003', '방이')]), way('D', '길동', '하남검단산')), '2역 전,3역 전', '강동역에 두 갈래에서 오는 열차');
      same(await left('역촌역', /^역촌역/, '6호선', way('D', '불광', '신내', [tr(300, '신내', '6002', '새절')]), way('U', '불광', '응암')), '2역 전', '역촌역에 새절에서 오는 열차');
    }],
    ['B1042', '실시간이 없어 방면이 내선 순환, 외선 순환으로만 와도 2호선 노선 창이 도는 방향대로 역을 늘어놓음', async (p) => {
      const w = (k, h) => ({ ...way(k, '', '성수', [tr(400, '성수', '', '')]), h: h + ' 순환' }); sub(p, '2호선', w('U', '내선'), w('D', '외선')); at(p);
      const next = async (to) => { await open(p, '낙성대역', /^낙성대역/, to); const l = await stops(p), i = l.indexOf('낙성대'); return l.slice(i - 1, i + 3).join(); };
      same(await next(0), '사당,낙성대,서울대입구,봉천', '내선 순환의 역 차례'); await p.look(); same(await next(1), '서울대입구,낙성대,사당,방배', '외선 순환의 역 차례');
    }],
    ['B1045', '앱에 처음 온 사람이 역 링크로 들어오면 사용법 안내가 역 창을 덮지 않고, 창을 닫은 뒤에 나옴', async (p) => {
      const st = await p.run(() => window.SUBWAY.find((x) => x[2] === '낙성대')); await p.run('localStorage.removeItem("cafemap.coach")'); await p.go('?pl=s' + st[1] + '_' + st[0], { fly: false }); await p.sees({ css: '#nsheet .oshbox' }, { ms: 9000, what: '역 창이 없음' }); await wait(5500);
      ok(!await p.has({ css: '#coach' }), '역 창 위에 사용법 안내가 뜸'); const c = await p.run('[cafeMap.getCenter().lng,cafeMap.getCenter().lat,cafeMap.getZoom()]'); ok(Math.hypot((c[0] - st[0] / 1e5) * 88, (c[1] - st[1] / 1e5) * 111) < 1.5 && c[2] > 13, '지도가 그 역에 없음: ' + c); await p.look();
      await p.home(); await p.sees({ css: '#coach' }, { ms: 8000, what: '창을 닫은 뒤에도 사용법 안내가 없음' }); await p.run('localStorage.setItem("cafemap.coach","1")'); await p.go('');
    }, { 길이: 60000 }],
    ['B896', '용산역에 경의중앙선이 있고, 6호선 응암 둘레의 역이 열차가 도는 차례대로', async (p) => {
      await search(p, '용산역', /^용산역.*경의중앙선/); await p.sees('경의중앙선', { in: '#nsheet .subseg' });
      sub(p, '6호선', way('U', '역촌', '응암'), way('D', '새절', '신내')); await open(p, '응암역', /^응암역/, 1); const l = await stops(p), i = l.indexOf('새절');
      same(l.slice(Math.max(0, i - 6), i + 1).join(), '역촌,불광,독바위,연신내,구산,응암,새절', '새절 방면의 역 차례');
    }],
    ['B949', '앱에 머문 채 요일이 바뀌어도 노선 창에 시간표 버튼이 있음', async (p) => {
      let d = 0; const f = () => (d ? { f: '05:40', e: '00:10' } : {}), W = [['05:30', '00:20', '서울역', '5~9분'], ['05:40', '00:10', '서울역', '6~12분'], ['05:40', '00:10', '서울역', '6~12분']], X = W.map((x) => [x[0], x[1], '인천공항2터미널', x[3]]);
      p.answer('/sub', (q, now) => ({ ts: now, day: d ? '02' : '01', hol: 0, hd: 1, L: [{ l: '공항철도', rt: 1, ag: 3, g: [way('U', '계양', '서울역', [], f()), way('D', '청라국제도시', '인천공항2터미널', [], f())] }] }));
      p.answer('/subweek', () => ({ d, w: [W, X], n: ['서울역', '인천공항2터미널'], s: [0, 0, 0], t: [[[840, 0, 900, 0], 1, [845, 0, 905, 0]], [[842, 1, 902, 1], 1, [847, 1, 907, 1]]] }));
      await open(p, '검암역', /^검암역.*공항철도/); await p.sees('시간표', { in: '#nsheet .rshd' }); await p.home();
      d = 1; await p.run('(function () { var f = Date.now; Date.now = function () { return f() + 2592e5; }; })()');   // 사흘 뒤 토요일
      await open(p, '검암역', /^검암역.*공항철도/); await p.sees('시간표', { in: '#nsheet .rshd', what: '요일이 바뀐 뒤 시간표 버튼이 사라짐' }); await p.tap('시간표', { in: '#nsheet .rshd' }); await p.sees('주말', { in: '#nsheet' }); await p.look();
    }],
    ['B988', '환승역을 고르면 지도의 원래 역 아이콘을 감추고, 닫으면 다시 보임', async (p) => {
      const hid = () => p.run(() => cafeMap.queryRenderedFeatures({ layers: ['lm-station-ic'] }).filter((f) => f.state && f.state.on).map((f) => f.properties.name));
      p.world.answers.delete('/sub'); await p.home(); await search(p, '왕십리역', /^왕십리역.*2호선/); await p.sees({ css: '#nsheet .substrip' }); await wait(1200);
      const a = await hid(); ok(a.length && a.every((n) => /왕십리/.test(n)), '감춘 역: ' + (a.join(', ') || '없음')); await p.back(); await wait(1200); const b = await hid(); ok(!b.length, '닫은 뒤에도 감춘 역: ' + b.join(', '));
    }],
  ]);
  add('붙어 있는 정류장', { phone: phone(ME), seed: (db, now) => people(db, now, ME) }, [
    ['B950', '붙은 정류장 둘 가운데 하나만 못 받으면 받은 버스는 보여 줌', async (p) => {
      p.answer('/bus', (q, now) => (q.a === '22167' ? { ts: now, age: 0, a: [], err: 1 } : { ts: now, age: 0, more: 0, d: '예시', a: [['예시03', 95, 2, '마을', 640, '예시마을', '', '', null, '900000003']] }));
      await search(p, '강남역9번출구', /정류장 번호 22167/); await p.sees('예시03', { in: '#nsheet', ms: 5000, what: '받은 버스가 안 보임' }); ok(!await p.has('도착 정보를 불러오지 못했어요', '#nsheet'), '버스가 있는데 못 불러왔다고 함'); await p.look();
    }],
    ['B950', '붙은 정류장 둘의 버스가 빨리 오는 차례로 나오고, 오는 차가 없는 노선은 맨 아래', async (p) => {
      p.answer('/bus', (q, now) => ({ ts: now, age: 0, more: 0, d: '예시', sv: 1, a: q.a === '22167' ? [['예시01', 400, 4, '간선', 900, '예시차고지', '', '', null, '900000001'], ['예시02', -1, 0, '간선', 0, '', '', '운행 종료', null, '900000002']] : [['예시03', 95, 2, '마을', 640, '예시마을', '', '', null, '900000003']] }));
      await search(p, '강남역9번출구', /정류장 번호 22167/); await p.sees('예시03', { in: '#nsheet', ms: 5000 }); await p.sees('예시02', { in: '#nsheet' });
      same(await p.run(() => [].map.call(document.querySelectorAll('#nsheet .alist .rt .no'), (e) => e.textContent).join()), '예시03,예시01,예시02', '버스 줄의 차례');
    }],
    ['B861', '붙은 정류장의 답이 늦어도 이 정류장의 버스는 먼저 보임', async (p) => {
      p.answer('/bus', async (q, now) => { const me = q.a === '22167'; if (!me) await wait(9000); return { ts: now, age: 0, more: 0, d: '예시', a: [[me ? '예시04' : '예시05', 400, 4, '간선', 900, '예시차고지', '', '', null, me ? '900000004' : '900000005']] }; });
      await p.run('(function () { var f = Date.now; Date.now = function () { return f() + 3e5; }; })()');   // 앞줄이 받아 둔 답을 쓰지 않게 5분 뒤
      await search(p, '강남역9번출구', /정류장 번호 22167/); await p.sees('예시04', { in: '#nsheet', ms: 5000, what: '붙은 정류장의 답을 기다리느라 버스가 안 보임' });
    }, { 전체: true }],
    ['B950', '반대편 정류장을 누르면 창을 열 때 받아 둔 묵은 시간이 아니라 새로 받은 시간이 나옴', async (p) => {
      p.answer('/bus', (q, now) => ({ ts: now, age: 0, more: 0, d: '예시', sv: 1, a: [['146', 95, 2, '간선', 640, '예시차고지', '', '', null, '100100022']] }));
      await search(p, '강남역', /정류장 번호/); await p.sees({ css: '#nsheet .nshseg button' }); await p.sees('146', { in: '#nsheet' }); await wait(600);
      await p.run('(function () { var f = Date.now; Date.now = function () { return f() + 12e4; }; })()'); const n = p.asked('/bus').length;   // 2분 뒤
      await p.tap('#nsheet .nshseg button', { nth: 1 }); await p.sees('146', { in: '#nsheet' }); ok(p.asked('/bus').length > n, '반대편 정류장의 시간을 새로 받지 않음');
      const t = await p.run(() => document.querySelector('#nsheet .alist b[data-s]').textContent); ok(/^1분/.test(t), '95초 뒤 온다는 버스가 "' + t + '"로 나옴');
    }],
    ['B950', '노선 창을 두고 앱에서 나갔다 돌아오면 기다리지 않고 버스 자리를 새로 받음', async (p) => {
      await search(p, '강남역', /정류장 번호/); await p.tap(/^146/, { in: '#nsheet' }); await p.sees('예시 정류장 3', { in: '#nsheet', ms: 6000 }); await wait(1500);
      const at = () => p.asked('/route').filter((x) => x.q.p === '1').length; await p.leave(); await p.run('(function () { var f = Date.now; Date.now = function () { return f() + 3e5; }; })()'); const n = at();   // 5분 뒤
      await p.enter(); await wait(1500); ok(at() > n, '돌아온 뒤 버스 자리를 새로 받지 않음');
    }],
    ['B987', '버스 노선을 한 번 못 받아도 창을 둔 채로 스스로 다시 받음', async (p) => {
      p.world.slow.set('/route', 'cut'); await search(p, '강남역', /정류장 번호/); await p.tap(/^146/, { in: '#nsheet' }); await p.sees('노선 정보를 불러오지 못했어요', { in: '#nsheet', ms: 6000 });
      p.world.slow.delete('/route'); await p.sees('예시 정류장 3', { in: '#nsheet', ms: 9000 });
    }],
  ]);
  // 버스 한 대짜리 답. late: 몇 번째 물음을 얼마나 늦게 답할지
  const bus = (p, sec, late = () => 0) => { let n = 0; p.answer('/bus', async (q, now) => { const ms = late(n++); if (ms) await wait(ms); return { ts: now + ms, age: 0, more: 0, d: '예시', sv: 1, a: [['146', sec, 2, '간선', 640, '예시차고지', '', '', null, '100100022']] }; }); };
  add('정류장 도착 정보', { phone: phone(ME), seed: (db, now) => people(db, now, ME) }, [
    ['B975', '첫 물음의 답이 20초 걸려도 하나 더 물어 버스 시간을 6초 안에 보여 줌', async (p) => {
      bus(p, 95, (n) => (n ? 0 : 20000)); await search(p, '강남역', /정류장 번호/); await p.sees('146', { in: '#nsheet', ms: 6000, what: '늦은 답을 기다리느라 버스 시간이 안 나옴' }); await p.look();
    }],
    ['B975', '검색에서 고른 정류장은 지도가 날아가는 동안 도착 정보를 미리 받음', async (p) => {
      bus(p, 95); await p.home(); const n = p.asked('/bus').length; await search(p, '판교역서편', /정류장 번호/); await wait(500);
      ok(!await p.run(() => !!document.querySelector('#nsheet.on .alist')), '창이 벌써 열려 미리 받는지 볼 수 없음'); ok(p.asked('/bus').length > n, '창이 열리기 전에 묻지 않음'); await p.sees('146', { in: '#nsheet', ms: 5000 });
    }],
    ['B975', '1분 전에 본 정류장을 다시 열면 받아 둔 시간이 바로 나오고, 새로 받으면 바뀜', async (p) => {
      bus(p, 400); await search(p, '역삼역', /정류장 번호/); await p.sees('146', { in: '#nsheet', ms: 5000 }); await p.home(); await p.run('(function () { var f = Date.now; Date.now = function () { return f() + 6e4; }; })()');   // 1분 뒤
      bus(p, 95, () => 6000); await search(p, '역삼역', /정류장 번호/); await p.sees({ css: '#nsheet .alist' }, { ms: 5000 }); const t = await p.run(() => { const b = document.querySelector('#nsheet .alist b[data-s]'); return b ? b.textContent : '빈 줄'; }); ok(/^5분/.test(t), '받아 둔 시간 대신 "' + t + '"'); await p.look();
      let v = ''; for (let k = 0; k < 90 && !/^1분/.test(v); k++) { await wait(100); v = await p.run(() => { const b = document.querySelector('#nsheet .alist b[data-s]'); return b ? b.textContent : ''; }); } ok(/^1분/.test(v), '새로 받은 시간으로 바뀌지 않고 "' + v + '"');
    }],
    ['B975', '도착 정보를 못 받으면 창을 둔 채로 몇 초 안에 스스로 다시 받음', async (p) => {
      p.world.slow.set('/bus', 'cut'); await search(p, '선릉역', /정류장 번호/); await p.sees('도착 정보를 불러오지 못했어요', { in: '#nsheet', ms: 9000 }); p.world.slow.delete('/bus'); bus(p, 95); await p.sees('146', { in: '#nsheet', ms: 12000 });
    }],
  ]);
  add('남긴 길의 다음 정류장', { phone: phone(ME, 사람.SPOT.판교, { store: { 'cafemap.rtLast': 'transit' } }), seed: (db, now) => people(db, now, ME) }, [
    ['B975', '남긴 길에서 다음에 탈 정류장은 누르기 전에 받아 두어, 답이 늦어도 창에 시간이 바로 나옴', async (p) => {
      // 신분당선을 타고 양재에서 146번으로 갈아타는 길을 남기고 앱에서 3분 넘게 나갔다 들어온다
      const later = (sec) => p.run('(function () { var f = Date.now; Date.now = function () { return f() + ' + sec * 1000 + '; }; })()'), asked = () => p.asked('/bus').map((x) => x.q.a || x.q.n);
      bus(p, 900); await route(p, '강남역'); const k = await p.run(() => [].findIndex.call(document.querySelectorAll('.trrow'), (r) => /양재역/.test(r.innerText) && /146/.test(r.innerText))); ok(k >= 0, '예시 길이 없음');
      await p.tap('.trrow', { nth: k }); await p.calm(1500); await p.tapAt(188, 250); await p.tap('이 길로 가기'); await p.sees({ css: '.rtkc' });
      await p.leave(); await later(200); let n = asked().length; await wait(6000); same(asked().length, n, '앱에서 나가 있는 동안 물은 수');
      await p.enter(); for (let i = 0; i < 40 && asked().length === n; i++) await wait(100); const l = [...new Set(asked().slice(n))]; same(l.length, 1, '들어온 뒤 미리 받은 정류장 수');
      bus(p, 95, () => 9000); await later(40); await search(p, l[0], /정류장 번호/); await p.sees({ css: '#nsheet .alist' }, { ms: 5000 }); await wait(300); const t = await p.run(() => { const b = document.querySelector('#nsheet .alist b[data-s]'); return b ? b.textContent : '빈 줄'; }); ok(/^1[34]분/.test(t), '받아 둔 시간 대신 "' + t + '"'); await p.look();
    }],
  ]);
  // 자리가 틀렸던 역. 서울시 역사마스터와 국가철도공단 표준데이터의 주소가 가리키는 자리 [이름, 노선, 위도, 경도]
  const MOVED = [['마곡', '5호선', 37.56018, 126.82545], ['이촌', '4호선', 37.52229, 126.97473], ['이촌', '경의중앙선', 37.52243, 126.97341], ['신촌', '2호선', 37.55513, 126.93693], ['신촌', '경의중앙선', 37.55973, 126.9426], ['동구릉', '8호선', 37.61105, 127.13793], ['동래', '동해선', 35.19722, 129.09122]];
  add('자리를 옮긴 역', { phone: phone(ME, 사람.SPOT.강남, { store: { 'cafemap.subfav': [[12683769, 3755865, '마곡']] } }), seed: (db, now) => people(db, now, ME) }, [
    ['B993', '마곡, 이촌, 신촌, 동구릉, 부산 동래역이 제자리에 찍힘', async (p) => {
      const S = await p.run(() => window.SUBWAY.map((s) => [s[2], s[3].map((l) => l[0]), s[1] / 1e5, s[0] / 1e5]));
      const far = MOVED.map(([n, l, la, lo]) => [n + ' ' + l, Math.round(Math.min(...S.filter((s) => s[0] === n && s[1].includes(l)).map((s) => Math.hypot((s[2] - la) * 111000, (s[3] - lo) * 88000))))]).filter((x) => !(x[1] < 120)); ok(!far.length, '제자리에서 120m 넘게 떨어진 역: ' + far.map((x) => x[0] + ' ' + x[1] + 'm').join(', '));
      ok(S.filter((s) => s[0] === '신촌').length === 2, '신촌역 둘이 하나로 묶임');
    }],
    ['B993', '자리가 바뀌기 전에 찜하고 공유한 역도 그대로 열리고 찜이 남아 있음', async (p) => {
      await p.run(() => { location.hash = '#pl=s3755865_12683769'; }); await p.sees('마곡역', { in: '#nsheet', ms: 9000 }); same(await p.run(() => document.querySelector('#nsheet .nfav').getAttribute('aria-pressed')), 'true', '옛 자리로 한 찜');
    }],
  ]);
  add('주차장', { phone: phone(ME), seed: (db, now) => people(db, now, ME) }, [
    ['B955', '주차장 창이 쉬는 날을 24시간이라고 하지 않고, 처음에만 무료인 곳을 무료라고 하지 않음', async (p) => {
      // 주차장 자료(park 폴더)에서 평일에만 열고 처음 60분만 무료인 곳이다. 자료가 바뀌어 이런 곳이 아니게 되면 다른 곳으로 바꾼다
      const r = await p.run("fetch('park/753_2536.json').then(function (r) { return r.json(); }).then(function (l) { return l.filter(function (x) { return x[2] === '고양시청 부설'; })[0]; })");
      ok(r && r[5].h === '00:00-00:00' && r[5].f && !r[5].f[1] && r[5].f[3], '시험에 쓰는 주차장의 자료가 바뀜: ' + JSON.stringify(r));
      await search(p, '고양시청 주차장', /고양시청 부설/); await p.sees('운영 시간', { in: '#nsheet', ms: 6000 }); const t = await p.run(() => document.querySelector('#nsheet .nshrows').innerText.replace(/\s+/g, ' '));
      ok(!/24시간/.test(t), '쉬는 날을 24시간이라고 함: ' + t); ok(/평일 0?8:00 ~ 20:00/.test(t), '평일 운영 시간이 없음: ' + t); ok(/처음 60분 무료/.test(t) && /2시간 2,040원/.test(t), '처음 60분 뒤의 요금이 없음: ' + t); await p.look();
    }],
    ['B986', '줄이 적은 주차장 창에서 뒤로, 집 단추가 창에 반쯤 가리지 않음', async (p) => {
      p.answer('/park', () => ({})); await search(p, '서귀서초등학교 인근', /서귀서초등학교 인근/); await p.sees('주차면', { in: '#nsheet', ms: 6000 }); await wait(900);
      const c = await cut(p); ok(!c.btn.length, '창에 반쯤 가린 단추: ' + c.btn.join(', ')); ok(!c.row.length, '반쯤 잘린 줄: ' + c.row.join(', '));
    }],
    ['B986', '주차장 창을 연 뒤에 남은 자리가 와도 그 아래 줄이 잘리지 않음', async (p) => {
      p.answer('/park', () => ({ a: 42, tot: 120, t: '13:58', src: 'seoul' })); p.world.slow.set('/park', 'slow'); await search(p, '달서초등학교 인근', /달서초등학교 인근/); await p.sees('남은 자리', { in: '#nsheet', ms: 9000 }); await wait(900);
      const c = await cut(p); ok(!c.row.length, '반쯤 잘린 줄: ' + c.row.join(', ')); ok(!c.btn.length, '창에 반쯤 가린 단추: ' + c.btn.join(', '));
    }],
    ['B995', '주차장 창에서 폭을 다 쓰는 버튼이 앱의 다른 큰 버튼과 같은 48px', async (p) => {
      // 카카오가 알려 준 주차장 창에만 나오는 "카카오맵에서 요금과 정보 보기"와 같은 버튼을 열린 창에 잠깐 넣어 잰다
      p.answer('/park', () => ({})); await p.home(); await search(p, '서귀서초등학교 인근', /서귀서초등학교 인근/); await p.sees('주차면', { in: '#nsheet', ms: 6000 });
      const h = await p.run(() => { const r = document.querySelector('#nsheet .nshrow'), e = document.createElement('a'); e.className = 'nshmap'; e.textContent = '예시 버튼'; r.parentNode.parentNode.appendChild(e); const c = getComputedStyle(e), v = [Math.round(e.getBoundingClientRect().height), c.fontSize, c.borderRadius, Math.round(e.getBoundingClientRect().width) > 280].join(); e.remove(); return v; });
      same(h, '48,16px,14px,true', '버튼의 높이, 글자, 모서리, 폭을 다 쓰는지');
    }, { 전체: true }],
  ]);
  add('승차 알림의 남은 시간', { phone: phone(ME), seed: (db, now) => people(db, now, ME) }, [
    ['B969', '승차 알림을 건 버스의 번호와 남은 시간이 지도 위 버튼에 보이고, 서버가 알려 준 시간으로 고쳐지고, 알림이 온 뒤에도 버스가 올 때까지 남음', async (p) => {
      let on = true, far = 0; const L = 'exampleboard01'; p.answer('/push/board', (q, now, b) => (b && b.q ? { ok: 1, on, k: on ? L : '', at: on && far ? now + 725e3 : 0, n: on && far ? 7 : -1, bl: on ? null : { t: now, at: now + 15e4, k: L } } : { ok: 1, k: L }));
      await search(p, '강남역', /정류장 번호/); await p.sees('360', { in: '#nsheet' }); await p.tap('승차 알림 받기', { in: '#nsheet', nth: 1 }); await p.sees(/도착 \d+분 전에 알려 드릴게요/, { in: '#nsheet' }); await p.home(); await p.sees({ css: '#alfab' });
      ok(/^360 [23]분 \d+초$/.test(await fab(p)), '건 직후의 버튼이 ' + await fab(p)); far = 1; await later(p, 50); await p.leave(); await wait(300); await p.enter(); await p.until('/1[12]분/.test(document.querySelector("#alfab").textContent)', 6000, '서버가 알려 준 시간으로 바뀌지 않음'); same(await p.run('document.querySelector("#alfab").getAttribute("aria-label")'), '승차 알림, 360번 ' + (await fab(p)).match(/1[12]/)[0] + '분 뒤 도착', '화면 읽기 이름');
      await p.tap('#alfab'); await p.sees(/360번이 1[12]분 (\d+초 )?뒤에 도착해요/, { in: '#omenu' }); await p.sees(/도착하기 \d+분 전에 알려 드려요/, { in: '#omenu' }); await p.look(); await p.tap('접기', { in: '#omenu' });
      on = false; await p.leave(); await wait(300); await p.enter(); await p.until('/^360 ?1분/.test((document.querySelector("#alfab")||{}).textContent)', 6000, '알림이 온 뒤 남은 시간이 없음'); ok(/^360 1분 \d+초$/.test(await fab(p)), '알림이 온 뒤의 버튼이 ' + await fab(p));
      await p.tap('#alfab'); await p.sees(/360번이 1분 \d+초 뒤에 도착해요/, { in: '#omenu' }); await p.tap('끄기', { in: '#omenu' }); await p.gone({ css: '#alfab' }); p.world.answers.delete('/push/board');
    }, { 전체: true }],
  ]);
  add('빠른 하차', { phone: phone(ME), seed: (db, now) => people(db, now, ME) }, [
    ['B973', '서울교통공사 자료에 없는 역에도 빠른 하차가 가는 방향의 칸으로 나오고, 부산 1호선 시청에 서울 1호선 시청의 칸이 나오지 않음', async (p) => {
      p.world.files.set('exits.js', () => Buffer.from('window.EXITS=' + JSON.stringify({ '1호|성균관대': [['의왕', 'E', '2-2'], ['의왕', 'E', '9-3'], ['의왕', 'L', '5-1'], ['화서', 'E', '3-1'], ['화서', 'L', '6-1']], '부산1호|시청': [['양정', 'L', '7-3'], ['연산', 'L', '2-4']] })));
      p.answer('/fastexit', (q) => ({ ok: 1, r: q.s === '시청' ? [{ d: '종각 방면', f: '계단', n: '1-1' }] : [] }));
      await search(p, '강남역', /^강남역.*신분당선/); await train(p, '1호선', ['수원', '화서', '성균관대']); await p.go(''); await route(p, '강남역'); await p.tap('.trrow'); await p.sees({ css: '#panel .fastxs' }, { ms: 6000 }); await p.look();
      same(await doors(p), '계단 2-2, 9-3 / 노약자, 장애인 승강기 5-1', '성균관대역의 빠른 하차');
      await train(p, '부산1호선', ['양정', '시청']); await p.go(''); await route(p, '강남역'); await p.tap('.trrow'); await p.sees({ css: '#panel .fastxs' }, { ms: 6000 });
      same(await doors(p), '노약자, 장애인 승강기 2-4', '부산 시청역의 빠른 하차'); p.world.answers.delete('/transit'); p.world.answers.delete('/fastexit'); p.world.files.delete('exits.js');
    }, { 전체: true }],
  ]);
}

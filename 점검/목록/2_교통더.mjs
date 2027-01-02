// 버스, 지하철, 주차장, 길찾기, 승하차 알림에서 출시 전 마지막 버그 찾기(B1046) 때 찾은 버그를 한 줄씩
import { ok, same, near, route, search, settings, wait, 사람 } from '../틀/손.mjs';
import { 찜하기 } from './2_뒤로가기.mjs';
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
const keep = async (p) => { await p.tapAt(188, 250); await p.tap('이 길로 가기'); await p.sees({ css: '.rtkc' }); };
const line = (p) => p.run('(function () { var s = cafeMap.getSource("walk"); return s ? s.serialize().data.geometry.coordinates : null; })()');
// 인터넷이 모두 끊긴 것처럼. 앱은 우리 사이트의 작은 파일을 HEAD로 불러 보고 인터넷이 끊겼는지 가린다(B1116)
const dead = (p, on) => p.run((v) => { const f = window.__f = window.__f || window.fetch; window.fetch = v ? (u, o) => o && o.method === 'HEAD' ? Promise.reject(new TypeError('Failed to fetch')) : f.call(window, u, o) : f; }, on ? 1 : 0);
// B1101 시각을 정한 길. 국가교통DB는 언제나 평일 열차를 주고(강남에서 사당 2호선, 540번 버스), 공식 시간표(/subweek)는 요일마다 다르다. 시각은 바퀴를 돌려 고른다
const wheel = async (p, day, h, m) => { await p.tap({ css: '#panel .trat' }); await p.sees('이 시각으로 찾기'); await p.calm(1500); await p.run((v) => [].forEach.call(document.querySelectorAll('#vsheet .atcol'), (c, i) => { c.scrollTop = v[i] * 40; }), [day, h >= 12 ? 1 : 0, (h + 11) % 12, m / 5]); await wait(250); await p.tap('이 시각으로 찾기'); await p.gone({ css: '#vsheet.on' }); await p.calm(2500); };
const ktdb = async (p) => {
  await p.until('window.SUBWAY', 9000, '역 자료를 받지 못함'); const P = await p.run(() => ['강남', '교대', '서초', '방배', '사당'].map((n) => { const s = SUBWAY.find((x) => x[2] === n && x[3].some((y) => y[0] === '2호선')); return [s[0] / 1e5, s[1] / 1e5]; })), E = P[4];
  const w = (q, sec) => ({ m: 'W', sec, d: 200, p: [q, [q[0] + .001, q[1]]] }), hm = (v) => String(Math.floor(v / 60) % 24).padStart(2, 0) + String(v % 60).padStart(2, 0);
  p.answer('/transit', (q) => { const a = +(q.at || '').slice(8, 10) * 60 + +(q.at || '').slice(10, 12), s = a + 4, r = (m, sec, more) => ({ t: 180 + sec + 240, t1: hm(s - 3), t2: hm(s + sec / 60 + 4), d: 6000, x: 0, f: null, k: m === 'S' ? 'SUBWAY' : 'BUS', s: [w(P[0], 180), { m, sec, d: 6000, p: P, ts: hm(s), sid: 'x_1', rid: 'x_2', ...more }, w(E, 240)] });
    return { r: [r('S', 540, { n: ['2호선'], v: [], a: '강남', b: '사당', c: 4, ns: ['강남', '교대', '서초', '방배', '사당'] }), r('B', 1500, { n: ['540'], v: ['간선'], a: '예시 앞', b: '예시 뒤', c: 2, ns: ['예시 앞', '예시 가운데', '예시 뒤'] })], st: 'OK', src: 'motis' }; });
  const day = [], hol = [], out = []; for (let v = 330; v <= 1486; v += 4) day.push(v, 0); hol.push(332, 0, 842, 0, 845, 1, 849, 0, 858, 0, 1406, 0); for (let v = 331; v <= 1435; v += 5) out.push(v, 0);
  p.answer('/subweek', () => ({ d: 2, w: [[['05:30', '00:46', '성수', '4분'], ['05:32', '23:26', '성수', '9분'], ['05:32', '23:26', '성수', '9분']], [['05:31', '23:55', '성수', '5분'], ['05:31', '23:55', '성수', '5분'], ['05:31', '23:55', '성수', '5분']]], n: ['성수', '서초'], s: [0, 0, 0], t: [[day, 1, hol], [out, 1, out]] }));
};
const lines = (p) => p.run(() => [].map.call(document.querySelectorAll('#panel .trrow'), (e) => e.innerText.replace(/\s+/g, ' ').trim()));
export default function (add) {
  add('휴일의 시간표 길', { phone: phone(ME, SPOT.강남, { store: { 'cafemap.rtLast': 'transit', 'cafemap.recentRt': [{ f: { name: '강남역', lat: 37.49794, lng: 127.02762 }, t: { name: '사당역', lat: 37.47656, lng: 126.98155 }, at: 1 }] } }), seed, 전체: true }, [
    ['B1101', '시각을 공휴일 낮으로 정하면 지하철을 타는 시각과 시간표 창이 그날의 공식 시간표로 나옴', async (p) => {
      await ktdb(p); await route(p, '사당역'); await wheel(p, 2, 14, 0); let l = await lines(p); ok(l.some((x) => /^12분 오후 2:06 출발, 오후 2:18 도착/.test(x)), '서초에서 끝나는 2:05 열차와 반대로 가는 열차를 빼고 2:09 열차를 타야 함: ' + l.join(' / ')); await p.look();
      await p.tap(/오후 2:06 출발/, { in: '#panel .trrow' }); await p.sees('오후 2:09 출발', { in: '#panel', ms: 6000 }); await p.look(); await p.tap('시간표 보기', { in: '#panel' }); await p.sees({ css: '#vsheet .ttr' }, { ms: 5000 }); await p.calm(1500);
      same(await p.run(() => [].map.call(document.querySelectorAll('#vsheet .ttm span'), (e) => e.textContent + (e.className ? '*' : '')).join(' ')), '02 09* 18', '시간표 창에 나온 분'); ok(!await p.has(/국가교통DB/, '#vsheet'), '공식 시간표인데 국가교통DB라고 적음'); ok(!p.asked('/stoptimes').length, '평일 시간표를 물음'); await p.look(); await p.home();
    }, { 길이: 40000 }],
    ['B1101', '공휴일 밤에 막차가 지난 지하철 길은 운행 종료로 맨 아래에, 새벽은 앞날의 요일로 봄', async (p) => {
      await ktdb(p); await route(p, '사당역'); for (const [d, h, m, w] of [[2, 23, 30, '성탄절 밤 11시 반'], [3, 0, 10, '성탄절이 지난 새벽']]) { await wheel(p, d, h, m); const l = await lines(p); same(l.length, 2, w + ' 길 수'); ok(/운행 종료/.test(l[1]) && !/출발/.test(l[1]), w + ': 막차가 지난 지하철 길이 운행 종료로 안 나옴: ' + l.join(' / ')); ok(!/운행 종료/.test(l[0]) && /출발/.test(l[0]), w + ': 버스 길까지 운행 종료로 나옴'); } await p.look(); await p.home();
    }, { 길이: 40000 }],
    ['B1117', '출발지와 도착지가 역이면 걸리는 시간과 출발, 도착 시각이 서로 맞음', async (p) => {
      await ktdb(p); await p.tap('[data-tab=route]'); await p.tap(/강남역/, { in: '#panel' }); await p.sees({ css: '.rtseg' }, { ms: 6000 }); await p.calm(2500); await p.tap('대중교통', { in: '.rtseg' }); await p.sees({ css: '#panel .trat' }, { ms: 6000 }); await p.calm(2500); await wheel(p, 1, 14, 0); const l = await lines(p); ok(l.some((x) => /^9분 오후 2:04 출발, 오후 2:13 도착/.test(x)), '9분인데 시각이 9분 차이가 아님: ' + l.join(' / ')); await p.look(); await p.home();
    }, { 길이: 40000 }],
    ['B1101', '평일과 평일이 지난 새벽은 전과 같은 시간표로 나오고 요일별 시간표를 묻지 않음', async (p) => {
      await ktdb(p); await route(p, '사당역'); const n = p.asked('/subweek').length; for (const [d, h, m, t] of [[1, 14, 0, '오후 2:01 출발'], [2, 0, 10, '오전 12:11 출발']]) { await wheel(p, d, h, m); const l = await lines(p); ok(l.length === 2 && l.every((x) => x.includes(t) && !/운행 종료/.test(x)), t + '이 아님: ' + l.join(' / ')); } same(p.asked('/subweek').length, n, '요일별 시간표를 물은 수'); await p.home(); clean(p, '/transit', '/subweek');
    }, { 길이: 40000 }],
  ]);
  // B1120 폰의 시계를 2028년 10월 4일 오후 2시로 돌린다. 5일은 추석 대체공휴일(목), 6일은 평일
  add('2028년 휴일의 시간표 길', { phone: phone(null, SPOT.강남, { store: { 'cafemap.rtLast': 'transit', 'cafemap.recentRt': [{ f: { name: '강남역', lat: 37.49794, lng: 127.02762 }, t: { name: '사당역', lat: 37.47656, lng: 126.98155 }, at: 1 }] } }), 전체: true, start: async (p) => { await p.before(() => { const D = Date, 더 = D.parse('2028-10-04T14:00:00+09:00') - D.now(); window.Date = new Proxy(D, { construct: (t, a) => (a.length ? new t(...a) : new t(t.now() + 더)), get: (t, k) => (k === 'now' ? () => t.now() + 더 : Reflect.get(t, k)) }); }); await p.go(''); } }, [
    ['B1120', '2028년 추석 대체공휴일은 휴일 시간표로, 다음 날은 평일 시간표로 나옴', async (p) => {
      await ktdb(p); same(await p.run(() => new Date().toLocaleDateString('sv')), '2028-10-04', '폰의 날짜'); await route(p, '사당역'); await wheel(p, 1, 14, 0); const a = await lines(p); await p.look(); ok(a.some((x) => /^12분 오후 2:06 출발, 오후 2:18 도착/.test(x)), '대체공휴일인데 휴일 열차가 아님: ' + a.join(' / '));
      await wheel(p, 2, 14, 0); const b = await lines(p); await p.look(); ok(b.length === 2 && b.every((x) => x.includes('오후 2:01 출발')), '평일인데 평일 열차가 아님: ' + b.join(' / '));
    }, { 길이: 40000 }],
  ]);
  // B1130 남한산성입구역 정류장은 경기 자료(5121)와 서울 자료(48048)에 한 번씩 있고, 서울 자료에는 서울 버스만 있다
  add('이웃 도시 자료에 또 든 정류장', { phone: phone(ME, SPOT.판교, { store: { 'cafemap.busfav': [[3745119, 12715946, '남한산성입구역.법원검찰청', 'SEB204000138', '11', '48048']] } }), seed: (db, now) => people(db, now, ME), 전체: true }, [
    ['B1130', '같은 정류장이 도시 이름만 달리 두 줄로 나오지 않고, 있는 곳의 도시로 나옴', async (p) => {
      const go = async (w, no) => { await search(p, w); await p.sees(no, { in: '#panel', ms: 6000 }); await p.calm(1500); const l = await p.run(() => [].map.call(document.querySelectorAll('#panel .row'), (e) => e.innerText.replace(/\s+/g, ' ').trim()).filter((x) => /정류장 번호/.test(x))); await p.look(); await p.home(); return l; };
      const l = await go('선릉역', /23218/); same(l.filter((x) => /23218/.test(x)).length, 1, '정류장 번호 23218인 줄'); ok(!l.some((x) => /^선릉역.*인천/.test(x)), '선릉역을 인천이라고 적음: ' + l.join(' / ')); const m = await go('남한산성입구역.법원검찰청', /5121/); ok(!m.some((x) => /서울|48048/.test(x)), '성남의 정류장이 서울로도 나옴: ' + m.join(' / '));
    }, { 길이: 30000 }],
    ['B1130', '정류장을 열면 있는 곳의 자료를 먼저 쓰고, 이웃 도시 자료에만 있는 버스와 도착 시간을 더함', async (p) => {
      const z = (n, s, id) => [n, s, 2, '일반', 0, '예시 방면', '', s < 0 ? '도착 정보 없음' : '', null, id]; p.answer('/bus', (q, now) => ({ ts: now, age: 0, more: 0, d: '모란역', a: q.c === '31020' ? [z('51', 300, '1001'), z('52', -1, '1002'), z('013-1', 500, '1003')] : q.c === '11' ? [z('302', 200, '2001'), z('52', 400, '2002'), z('성남013-1', 700, '2003')] : [] }));
      await p.go(''); await search(p, '남한산성입구역.법원검찰청', /5121/); await p.sees('302', { in: '#nsheet', ms: 6000 }); await p.calm(2000); const q = p.asked('/bus').map((x) => x.q.c); ok(q.includes('31020') && q.includes('11'), '두 자료를 다 묻지 않음: ' + q); const t = (await p.text('#nsheet')).replace(/\s+/g, ' ');
      same((t.match(/013-1/g) || []).length, 1, '013-1번 줄'); same((t.match(/(^| )52( |$)/g) || []).length, 1, '52번 줄'); ok(!/도착 정보 없음/.test(t), '이웃 도시 자료에 있는 52번 도착 시간을 안 씀: ' + t); ok(!/48048/.test(t), '이웃 도시의 번호가 제목에 나옴: ' + t); await p.look();
      ok(await p.run('document.querySelector("#nsheet .nfav").getAttribute("aria-pressed")') === 'true', '이웃 도시 자료로 찜해 둔 같은 정류장이 찜 안 한 것으로 나옴'); await p.tap(/^302/, { in: '#nsheet' }); await wait(800); ok(p.asked('/route').some((x) => x.q.c === '11' && /2001/.test(JSON.stringify(x.q))), '302번 노선을 서울 자료로 묻지 않음: ' + JSON.stringify(p.asked('/route').map((x) => x.q))); await p.home();
    }, { 길이: 40000 }],
    ['B1130', '있는 곳의 자료를 받지 못해도 이웃 도시 자료의 버스가 나오고 시간도 새로 고쳐짐', async (p) => {
      p.answer('/bus', (q, now) => q.c === '31020' ? { ts: now, age: 0, more: 0, a: [], err: 1 } : { ts: now, age: 0, more: 0, d: '모란역', a: q.c === '11' ? [['302', 200, 2, '지선', 0, '예시 방면', '', '', null, '2001']] : [] }); await p.go(''); await search(p, '남한산성입구역.법원검찰청', /5121/); await p.sees('302', { in: '#nsheet', ms: 9000 }); ok(!await p.has(/받지 못했어요|다시 받기/, '#nsheet .nsharr'), '버스가 있는데 못 받았다고 함'); await p.look(); p.answer('/bus', (q, now) => q.c === '31020' ? { ts: now, age: 0, more: 0, a: [], err: 1 } : { ts: now, age: 0, more: 0, d: '모란역', a: q.c === '11' ? [['302', 1500, 9, '지선', 0, '예시 방면', '', '', null, '2001']] : [] }); await p.sees(/2[45]분/, { in: '#nsheet', ms: 15000, what: '한쪽이 계속 실패하면 받은 버스의 시간이 멈춤' }); p.answer('/bus', (q, now) => ({ ts: now, age: 0, more: 0, d: '모란역', a: [[q.c === '31020' ? '51' : '302', 200, 2, '일반', 0, '예시 방면', '', '', null, q.c === '31020' ? '1001' : '2001']] })); await p.sees('51', { in: '#nsheet', ms: 16000, what: '못 받은 자료를 곧 다시 묻지 않음' }); await p.home(); clean(p, '/bus'); p.errs.length = 0;
    }, { 길이: 60000 }],
  ]);
  add('가는 도중에 다른 정류장이나 역을 열 때', { phone: phone(ME), seed: (db, now, w) => { people(db, now, ME); w.roads = 1; }, 전체: true }, [
    ['B1103', '찜한 정류장으로 가는 도중에 지도 탭을 누르고 다른 정류장을 열면 뒤로 갈 때 찜이 아니라 지도', async (p) => {
      await 찜하기(p); await p.tap('[data-tab=want]'); await p.tap(/정류장 번호/, { in: '#panel', calm: 0 }); await wait(200); await p.tap('[data-tab=map]', { calm: 0 }); let q = null;
      for (let k = 0; k < 60 && !q; k++) { await wait(80); q = await p.run(() => { if (cafeMap.isMoving() || cafeMap.getZoom() < 16.5) return null; const m = cafeMap.getContainer().getBoundingClientRect(); for (const f of cafeMap.queryRenderedFeatures({ layers: ['lm-bus'] })) { const z = cafeMap.project(f.geometry.coordinates); if (z.x > 40 && z.x < 300 && z.y > 130 && z.y < 640) return [z.x + m.left, z.y + m.top]; } return null; }); }
      ok(q, '정류장까지 날아간 뒤 지도에 정류장이 없음'); await p.tapAt(q[0], q[1]); await p.sees({ css: '#nsheet h2' }, { ms: 3000 }); await wait(500); await p.look(); await p.back(); await wait(500); same(await p.top(), 'map', '지도에서 연 정류장에서 뒤로 가면'); await p.home();
    }, { 길이: 40000 }],
    ['B1103', '역으로 가는 도중에 지도의 다른 역을 열면 앞의 역이 늦게 와서 바꿔 놓지 않음', async (p) => {
      p.world.slow.set('/sub', 5000); await p.tap('#q'); await p.type('총신대입구'); await wait(400); await p.calm(1500); await p.tap(/^총신대입구/, { in: '#panel', calm: 0 }); let q = null;
      for (let k = 0; k < 90 && !q; k++) { await wait(50); q = await p.run(() => { if (cafeMap.isMoving() || cafeMap.getZoom() < 16) return null; const n = SUBWAY.findIndex((x) => x[2] === '이수'), f = cafeMap.queryRenderedFeatures({ layers: ['lm-station-ic', 'lm-station'] }).find((f) => f.properties.i === n); if (!f) return null; const z = cafeMap.project(f.geometry.coordinates), m = cafeMap.getContainer().getBoundingClientRect(); return [z.x + m.left, z.y + m.top]; }); }
      ok(q, '총신대입구역까지 날아간 뒤 지도에 이수역이 없음'); await p.tapAt(q[0], q[1]); await p.sees(/^이수/, { in: '#nsheet h2', ms: 1300 }); await wait(2600); const h = await p.text('#nsheet h2'); ok(/^이수/.test(h), '연 역이 앞의 역으로 바뀜: ' + h); await p.look(); clean(p, '/sub'); await p.home();
    }, { 길이: 40000 }],
  ]);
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
      await p.sees('길을 다시 찾을까요?', { ms: 6000 }); for (const k of ['/walk', 'api.geoapify.com', 'api.heigit.org']) p.world.slow.set(k, 'cut'); await p.tap(/^다시 찾기|^찾기|^확인/); await wait(3500); same(JSON.stringify(await line(p)), JSON.stringify(c), '띄운 길'); ok(await p.has({ css: '.rtkc' }), '띄운 길 칩이 없어짐'); await p.look(); for (const k of ['/walk', 'api.geoapify.com', 'api.heigit.org']) p.world.slow.delete(k); p.errs.length = 0;
    }, { 길이: 40000 }],
    ['B1070', '도착한 뒤 멀어지면 묻지 않고 띄운 길을 거둠', async (p) => {
      await p.move(SPOT.강남); await p.go(''); await wait(1500); if (!await line(p)) { await route(p, '강남역', '도보'); await keep(p); } const c = await line(p), e = c[c.length - 1], n = Math.min(c.length - 1, 12); for (let k = 0; k <= n; k++) { await p.move(c[Math.round(k * (c.length - 1) / n)], { speed: 1.2 }); await wait(250); }
      await wait(500); ok(await line(p), '도착하자마자 길이 없어짐'); await p.move([e[0] + .002, e[1] + .001], { speed: 1.2 }); await wait(900); ok(!await line(p), '도착한 뒤 200m 멀어졌는데 길이 남음'); ok(!await p.has(/길을 다시 찾을까요/), '도착한 뒤인데 다시 찾을지 물음'); await p.look();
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
  // B1047 시안 네 가지(버튼 크기, 휴일, 시각과 순서를 한 줄에, 회색 설명 빼기)
  add('버튼과 휴일과 한 줄', { phone: phone(ME, SPOT.판교, { store: { 'cafemap.rtLast': 'transit' } }), seed: (db, now) => people(db, now, ME), 전체: true }, [
    ['B1047', '시각과 순서는 탭이 있어도 한 줄에 나오고, 시각을 정해도 설명 글이 나오지 않음', async (p) => {
      const A = [127.1106, 37.3941], M = [127.0353, 37.4847], Z = [127.0269, 37.4972], w = (q) => ({ m: 'W', sec: 120, d: 100, p: [q, [q[0] + .0005, q[1]]] }), B = (a, b, n) => ({ m: 'B', sec: 1500, d: 9000, p: [a, b], n: [n], v: ['광역'], a: '예시 앞', b: '예시 뒤', c: 2, ts: '1530', ns: ['예시 앞', '1', '예시 뒤'] }), S = (a, b) => ({ m: 'S', sec: 960, d: 9000, p: [a, b], n: ['신분당선'], v: ['일반'], a: '판교', b: '강남', c: 2, ts: '1530', a2: '청계산입구', b0: '양재', ns: ['판교', '양재', '강남'] });
      const R = (o, at) => [['SUBWAY', [w(A), S(A, Z), w(Z)]], ['BUS', [w(A), B(A, Z, '1001'), w(Z)]], ['BUS_AND_SUBWAY', [w(A), B(A, M, '1002'), w(M), S(M, Z), w(Z)]]].slice(0, o).map(([k, s], i) => ({ t: 1800 + i * 300, d: 15000, x: i === 2 ? 1 : 0, f: 3000, k, o: i, s, ...(at ? { t1: '1528', t2: '1600' } : {}) }));
      const same1 = async (what, tabs) => { await p.sees({ css: '#panel .trrow' }, { ms: 6000 }); await p.calm(2000); const b = await p.run(() => ['.trat', '.trord', '.trtabs', '.trlist'].map((s) => { const e = document.querySelector('#panel ' + s), r = e && e.getBoundingClientRect(); return r && { l: r.left, r: r.right, t: r.top, b: r.bottom, c: (r.top + r.bottom) / 2 }; })); ok(b[0] && b[1], what + ': 시각이나 순서가 없음'); near(b[0].c, b[1].c, 1.5, what + ': 시각과 순서의 높이'); ok(b[0].r < b[1].l, what + ': 시각과 순서가 겹침'); same(!!b[2], tabs, what + ': 탭이 있는지'); if (tabs) ok(b[2].b <= Math.min(b[0].t, b[1].t) + 1, what + ': 탭과 겹침'); ok(Math.max(b[0].b, b[1].b) <= b[3].t + 1, what + ': 목록과 겹침'); await p.look(); };
      p.answer('/transit', (q) => ({ r: R(3, q.at), st: 'OK', src: q.at ? 'motis' : 'kakao' })); await p.go(''); await route(p, '강남역'); await same1('탭 있음', true);
      await p.tap({ css: '#panel .trat' }); await p.sees('이 시각으로 찾기'); ok(!/시간표로 찾아요/.test(await p.text('#vsheet')), '시각 고르는 창에 설명 글이 남음'); await p.look(); await p.tap('이 시각으로 찾기'); await p.sees(/도착/, { in: '#panel .trlist', ms: 6000 }); ok(!/시간표로 찾은 길/.test(await p.text('#panel')), '시각을 정한 결과에 설명 글이 남음'); await same1('시각을 정함', true); await p.home();
      p.answer('/transit', () => ({ r: R(2).map((x) => ({ ...x, k: 'BUS', s: [w(A), B(A, Z, '100' + x.o), w(Z)] })), st: 'OK', src: 'kakao' })); await p.go(''); await route(p, '강남역'); await same1('탭 없음', false); await p.home(); clean(p, '/transit');
    }, { 길이: 60000 }],
    ['B1047', '역 시간표와 노선 창, 주차장에 일요일이나 공휴일 대신 휴일로 나옴', async (p) => {
      const t = (a) => Array.from({ length: 140 }, (_, i) => [330 + a + i * 8, 0]).flat(), W = [['05:30', '00:20', '성수', '3분'], ['05:31', '00:10', '성수', '5분'], ['05:32', '23:50', '성수', '6분']], N = { e: '00:20', et: '성수' };
      p.answer('/subweek', () => ({ d: 0, w: [W, W], n: ['성수'], s: [1, 1, 1], t: [[t(0), t(1), t(2)], [t(3), t(4), t(5)]] })); sub(p, '2호선', [G('U', '상왕십리', [T(95, '성수', '2001', '한양대')], [], N), G('D', '한양대', [T(460, '성수', '2002', '뚝섬')], [], N)]);
      await p.go(''); await search(p, '왕십리역', /^왕십리/); await p.sees(/성수행/, { in: '#nsheet', ms: 9000 }); await p.tap({ css: '#nsheet .substrip button.sd' }); await p.sees({ css: '#nsheet .rvl .rs' }, { ms: 6000 }); await p.sees('휴일', { in: '#nsheet', ms: 6000 }); ok(!await p.has(/일요일|공휴일/, '#nsheet'), '노선 창에 일요일이 남음'); await p.look();
      await p.until('!!document.querySelector("#nsheet .ttb:not([hidden])")', 6000, '시간표 버튼이 안 나옴'); await p.tap('시간표', { in: '#nsheet .rshd' }); await p.sees({ css: '#nsheet .ttseg button' }); same(await p.run(() => [].map.call(document.querySelectorAll('#nsheet .ttseg button'), (e) => e.textContent).join(' ')), '평일 토요일 휴일', '시간표의 요일 탭'); await p.look(); await p.home(); clean(p, '/sub', '/subweek');
      await p.go(''); await p.run((h) => { location.hash = h; }, '#pl=p3745586_12702997'); await p.sees(/휴일/, { in: '#nsheet', ms: 9000 }); ok(!await p.has(/공휴일|일요일/, '#nsheet'), '주차장에 공휴일이 남음'); await p.look(); await p.home();
    }, { 길이: 60000 }],
    ['B1047', '이 길로 가기와 하차 알림 끄기는 앱의 다른 큰 버튼과 같은 높이', async (p) => {
      const h = (s) => p.run((s) => { const e = [].find.call(document.querySelectorAll(s), (x) => x.offsetHeight), c = e && getComputedStyle(e); return e ? e.offsetHeight + ' ' + c.fontSize : ''; }, s);
      await route(p, '강남역', '도보'); await p.tapAt(188, 250); await p.sees('이 길로 가기'); same(await h('#rtgo'), '48 16px', '이 길로 가기 버튼'); await p.look(); await p.go('');
      await route(p, '강남역', '대중교통'); await p.tap('.trrow'); await p.tap('하차 알림', { in: '#panel' }); await p.sees('하차 알림 켜짐', { in: '#panel' }); await p.home(); await p.tap('#alfab'); await p.sees('끄기'); await p.calm(1500); same(await h('.albt button'), '48 16px', '하차 알림 끄기 버튼'); await p.look(); await p.home();
    }, { 길이: 40000 }],
  ]);
  add('길을 못 받았을 때', { phone: phone(ME, SPOT.판교), seed, 전체: true }, [
    ['B1096', '인터넷이 끊겨 걷는 길과 차 길을 못 받으면 다시 찾기가 나오고, 이어지면 스스로 찾음', async (p) => {
      for (const [m, k] of [['도보', '/walk'], ['자동차', '/drive']]) {
        await dead(p, 1); p.world.slow.set(k, 'cut'); await route(p, '강남역', m); await p.sees('다시 찾기', { in: '#panel', ms: 6000 }); ok(!/찾지 못했어요/.test(await p.text('#panel')), m + ': 인터넷이 끊겼는데 길이 없다고 함'); await p.look();
        await dead(p); p.world.slow.delete(k); await p.run('dispatchEvent(new Event("online"))'); await p.sees(/km|\d+m$/, { in: '#panel', ms: 6000 }); ok(!await p.has('다시 찾기', '#panel'), m + ': 이어져도 다시 찾지 않음'); p.errs.length = 0; await p.home();
      }
    }, { 길이: 60000 }],
    ['B1116', '인터넷은 되고 서버만 답하지 않으면 인터넷 탓을 하지 않고 카카오맵으로 보는 버튼이 나옴', async (p) => {
      await p.go('');   // 앞 줄에서 받은 걷는 길을 앱이 1분 동안 기억한다
      for (const [m, k] of [['도보', '/walk'], ['대중교통', '/transit'], ['자동차', '/drive']]) {
        p.world.slow.set(k, 'cut'); await route(p, '강남역', m); await p.sees(/찾지 못했어요/, { in: '#panel', ms: 6000 }); const t = await p.text('#panel'); ok(!/인터넷을 확인/.test(t), m + ': 인터넷은 되는데 인터넷을 확인하라고 함'); ok(/카카오맵/.test(t), m + ': 카카오맵으로 보는 버튼이 없음'); await p.look(); p.world.slow.delete(k); p.errs.length = 0; await p.home();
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

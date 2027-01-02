// 화면마다 하나씩이라 따로 묶기 어려운 지난 버그들
import { ok, same, near, top, see, icons, search, settings, sharing, G, wait, 사람 } from '../틀/손.mjs';
const { ME, PAL, SPOT, phone, people } = 사람;
const seed = (db, now, w) => { people(db, now, ME, PAL); w.roads = 1; };
const rows = (p) => p.run(() => [].map.call(document.querySelectorAll('#nsheet .rt'), (r) => r.innerText.replace(/\s+/g, ' ').trim()));
export default function (add) {
  add('그 밖의 버그: 정류장과 승강장', { 전체: true, phone: phone(ME), seed }, [
    ['D3', '바로 앞 정류장을 떠난 버스만 곧 도착이고, 서울은 남은 정거장 수가 카카오맵과 같음', async (p) => {
      const a = (n) => [['146', 100, n, '간선', 640, '상계주공7단지', '', '', null, '100100022'], ['360', 200, n + 1, '간선', 780, '송파공영차고지', '', '', null, '100100055'], ['4412', 420, 4, '지선', 1260, '개포동', '', '', null, '100100550']];
      p.answer('/bus', (q, now) => ({ ts: now, age: 0, more: 0, d: '강남역', a: a(0) })); await search(p, '강남역', /정류장 번호/); await p.sees('146', { in: '#nsheet' }); let l = await rows(p); ok(/곧 도착/.test(l[0]), '바로 앞 정류장을 떠난 서울 버스가 ' + l[0]); ok(/3분/.test(l[1]) && /2개 전/.test(l[1]), '두 정거장 전인 서울 버스가 ' + l[1]); ok(/5개 전/.test(l[2]), '다섯 정거장 전인 서울 버스가 ' + l[2]); await p.home();
      p.answer('/bus', (q, now) => ({ ts: now, age: 0, more: 0, d: '판교역', a: a(1) })); await search(p, '판교역서편', /정류장 번호/); await p.sees('146', { in: '#nsheet' }); l = await rows(p); ok(/곧 도착/.test(l[0]), '바로 앞 정류장을 떠난 경기 버스가 ' + l[0]); ok(/3분/.test(l[1]) && /2개 전/.test(l[1]), '두 정거장 전인 경기 버스가 ' + l[1]); p.world.answers.delete('/bus');
    }],
    ['B469 B656', '택시 승강장 창은 내용만큼만 열리고 지도 버튼이 창에 걸리지 않음', async (p) => {
      await see(p, 126.96917, 37.55438, 17); const l = await icons(p, 'lm-taxi'); ok(l.length, '택시 승강장 아이콘이 없음'); await p.tapAt(l[0][0], l[0][1]); await p.sees({ css: '#nsheet .oshbox' }, { ms: 4000 }); await p.calm(2000, 1); await p.look();
      const g = await p.run(() => { const b = document.querySelector('#nsheet .oshbox'), r = b.getBoundingClientRect(); let m = 0; for (const e of b.querySelectorAll('*')) if (e.getClientRects().length && (e.tagName === 'BUTTON' || [].some.call(e.childNodes, (n) => n.nodeType === 3 && n.textContent.trim()))) m = Math.max(m, e.getBoundingClientRect().bottom); const k = document.getElementById('locate').getBoundingClientRect(); return [r.top, r.bottom, m, k.bottom, k.height]; }); ok(g[1] - g[2] < 60, '창 아래가 ' + Math.round(g[1] - g[2]) + 'px 비어 있음'); ok(!g[4] || g[3] <= g[0] - 4 || g[3] - g[4] > g[1], '내 위치 버튼(' + Math.round(g[3]) + ')이 창 위 끝(' + Math.round(g[0]) + ')에 걸림');
    }],
  ]);
  add('그 밖의 버그: 위치 공유', { 전체: true, phone: phone(ME), seed: (db, now, w) => { seed(db, now, w); sharing(db, now, ME, PAL, { at: [127.03, 37.5] }); } }, [
    ['B647', '약속 장소를 고르는 동안 정류장을 눌러도 약속 장소로 정하기가 나옴', async (p) => {
      await p.tap('.frmapbtn'); await p.tap(/^약속 장소/, { in: '#xinfo' }); await p.type('예시빌딩', '#q'); await wait(500); await p.tap(/^예시빌딩/, { in: '#panel' }); await p.calm(4000, 1); await wait(400); await p.sees({ css: '#frdbar' }); await see(p, SPOT.강남[0], SPOT.강남[1], 16.4); const l = (await icons(p, 'lm-bus')).filter((a) => a[1] < 520); ok(l.length, '누를 정류장이 화면에 없음'); await p.tapAt(l[0][0], l[0][1]); await wait(900); await p.calm(2000, 1); await p.sees('약속 장소로 정하기', { what: '정류장을 누르니 약속 장소로 정하기가 없음' }); ok(!await p.has('예시빌딩', '#frdbar'), '정류장을 눌러도 앞에서 고른 곳이 그대로'); await p.look(); await p.home();
    }],
    ['B295 B510', '초대장 시트를 끌어내리면 끝까지 닫힘', async (p) => {
      const k = 'examplekey000009', g = 'exampleshare0009', now = p.net.clock.now(); p.world.db.set('v2/lg/' + g, { o: PAL.u, e: now + 36e5, t: now, k, m: { [PAL.u]: k } }); await p.go('?lj=' + g + '.' + k); await p.sees({ css: '.frmapsh .frshp' }, { ms: 8000 }); await p.calm(1500); const y = await top(p, '.frmapsh .frshp'); await p.drag(188, y + 12, 188, 800, 240); await p.gone({ css: '.frmapsh .frshp' }); await p.look();
    }],
  ]);
  add('그 밖의 버그: 키 작은 안드로이드 앱', { 전체: true, phone: phone(ME, SPOT.강남, { o: { bars: [28, 48], h: 667 } }), seed }, [
    ['B630 B595', '검색창과 긴 창이 시계 줄과 버튼 막대 사이에 다 들어옴', async (p) => {
      ok((await p.rect('#bar .search')).y >= 28, '검색창이 시계 줄에 붙음'); await p.look(); for (const n of ['브랜드 도감', '전체 랭킹']) { await p.tap('[data-tab=me]'); await p.tap(new RegExp('^' + n), { in: '#panel' }); await p.sees({ css: '#xinfo .xbox' }); await p.calm(2000); const r = await p.rect('#xinfo .xbox'); ok(r.y >= 27 || r.y <= 0, n + ' 창의 위 끝이 시계 줄에 걸림 ' + r.y); await p.look(); await p.home(); }
    }],
  ]);
  add('그 밖의 버그: 받기가 실패할 때', { 전체: true, phone: phone(ME), seed, start: async (p) => { const n = p.world.logos = {}; p.world.files.set('logos/*', (b, f) => { n[f] = (n[f] || 0) + 1; return n[f] === 1 ? { __code: 503 } : b; }); await p.go(''); } }, [
    ['B828', '카페 로고 받기가 한 번 실패해도 저절로 다시 받음', async (p) => { const n = p.world.logos, t = Date.now(), two = () => Object.keys(n).filter((k) => n[k] > 1).length; await p.calm(2500, 1); ok(Object.keys(n).length > 2, '지도에서 받은 로고가 ' + Object.keys(n).length + '개뿐'); while (Date.now() - t < 12000 && two() < Math.min(3, Object.keys(n).length)) await wait(200); ok(two() >= Math.min(3, Object.keys(n).length), '실패한 로고 ' + Object.keys(n).length + '개 가운데 다시 받은 것이 ' + two() + '개'); p.world.files.delete('logos/*'); p.errs.length = 0; await p.look(); }],
    ['B828', '서버가 잠깐 오류로 답해도 넣어 둔 화면으로 켜짐', async (p) => { p.world.files.delete('logos/*'); await p.go(''); await p.until('navigator.serviceWorker&&!!navigator.serviceWorker.controller', 8000, '서비스 워커가 맡지 않음'); await p.go(''); await wait(500); p.world.files.set('index.html', () => ({ __code: 503 })); await p.go('').catch(() => { throw new Error('서버가 503으로 답하니 앱이 켜지지 않음'); }); p.world.files.delete('index.html'); p.errs.length = 0; await p.look(); }],
  ]);
}

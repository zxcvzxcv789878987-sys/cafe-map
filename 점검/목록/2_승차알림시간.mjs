// 승차 알림의 남은 시간(2026-12-28): 펼친 알림을 접는 누름(B1227), 1초마다 세기(B1228), 카드와 같은 시간(B1229), 카드가 먼저 알면 서버에 확인시키기(B1230)
import { search, route, dots, see, wait, ok, same, 사람 } from '../틀/손.mjs';
const { ME, phone, SPOT, people } = 사람;
const seed = (db, now) => people(db, now, ME);
// 146번 한 대: end에 도착하고, 한 정거장 전부터는 one초가 남았을 때. 서버(승차 알림)는 다르게(off초 늦게) 알고 있다
const 버스 = (p, sec, o = {}) => { const end = Date.now() + sec * 1000; let t0 = 0; p.answer('/bus', (q, now) => { t0 = t0 || now; const s = Math.max(0, Math.round(sec - (now - t0) / 1000)); return { ts: now, age: 0, more: 0, d: '예시', sv: 1, a: [['146', s, s <= (o.one || 0) ? 0 : 3, '간선', s + 640, '예시차고지', '', '', null, '100100022']] }; }); 서버(p, sec + (o.off || 0)); return end; };
const 서버 = (p, sec, n = 5) => { let t0 = 0; p.answer('/push/board', (q, now, b) => { t0 = t0 || now; return b && b.q ? { ok: 1, on: true, k: 'exampleboard12', at: t0 + sec * 1000, n, bl: null } : { ok: 1, k: 'exampleboard12' }; }); };
const 구멍 = (p, x) => p.run((x) => { window.CafeApp = Object.assign(window.CafeApp || {}, { barHide() {}, barInfo() { return '7:42,82,0'; } }); window.cafeHole(x); }, x || '173,9,28,28');
const 걸기 = async (p, isl) => { await p.home(); if (isl) await 구멍(p); await search(p, '강남역', /정류장 번호/); await p.sees('146', { in: '#nsheet' }); await p.tap('승차 알림 받기', { in: '#nsheet', nth: 0 }); await p.sees({ css: '#alfab.eta' }); await wait(700); };
// ms 동안 0.1초마다 카드(s)와 알림의 글자를 같은 순간에 읽는다
const 견주기 = (p, s, ms) => p.run((s, ms) => new Promise((done) => {
  const l = [], bad = [], t = setInterval(() => { const a = document.querySelector(s), b = document.querySelector('#alfab.eta span'), x = a ? a.textContent : '없음', y = b ? b.textContent : '없음'; if (l[l.length - 1] !== y) l.push(y); if (x !== y) bad.push(x + '와 ' + y); }, 100);
  setTimeout(() => { clearInterval(t); done({ l, bad }); }, ms);
}), s, ms);
const 초 = (t) => { const m = /(?:(\d+)분 )?(\d+)초/.exec(t); return m ? (+m[1] || 0) * 60 + +m[2] : 0; };
const 줄기만 = (l) => { for (let i = 1; i < l.length; i++) ok(초(l[i]) < 초(l[i - 1]), '남은 시간이 늘거나 멈춤: ' + l.join(', ')); };
const 카드 = '#nsheet .alist .rt b[data-s]';
const 펼침 = async (p) => { await p.tap('#alfab'); await p.sees('승차 알림', { in: '#omenu' }); await wait(500); };
const 상태 = (p) => p.run(() => [document.querySelector('#omenu.alfd:not(.shut)') ? '펼침' : '접힘', document.body.classList.contains('maponly') ? '지도만' : '그대로', document.querySelector('#panel') && !document.querySelector('#panel').hidden && document.querySelector('#panel').offsetHeight ? '판 있음' : '판 없음', document.body.classList.contains('rtmap') ? '길 판 비킴' : ''].join(' ').trim());
export default function (add) {
  add('승차 알림과 카드의 남은 시간', { phone: phone(ME, SPOT.강남), seed }, [
    ['B1229', '정류장 카드와 승차 알림의 남은 시간이 매초 같은 글자로 줄고, 앞 정류장을 떠나면 둘이 같이 곧 도착이 됨', async (p) => {
      버스(p, 131, { off: 70 }); await 걸기(p); await p.leave(); await wait(200); await p.enter(); await wait(600);
      let v = await 견주기(p, 카드, 4000); ok(!v.bad.length, '카드와 다름: ' + v.bad.slice(0, 4).join(', ')); ok(v.l.length >= 4 && /^[12]분 \d+초$/.test(v.l[0]), '1초마다 세지 않음: ' + v.l.join(', ')); 줄기만(v.l); await p.look();
      p.answer('/bus', (q, now) => ({ ts: now, age: 0, more: 0, d: '예시', sv: 1, a: [['146', 95, 0, '간선', 640, '예시차고지', '', '', null, '100100022']] })); await p.tap('새로 보기', { in: '#nsheet' });
      await p.until((s) => document.querySelector(s).textContent === '곧 도착', 5000, '카드가 곧 도착이 되지 않음', 카드); v = await 견주기(p, 카드, 1500); ok(!v.bad.length && v.l.join() === '곧 도착', '카드는 곧 도착인데 알림은 ' + v.l.join(', ')); await p.look();
    }, { 길이: 40000 }],
  ]);
  add('승차 알림과 길찾기, 역 카드의 남은 시간', { 전체: true, phone: phone(ME, SPOT.강남, { store: { 'cafemap.rtLast': 'transit' } }), seed }, [
    ['B1229', '길찾기의 노선 옆 시간과 승차 알림의 남은 시간이 매초 같은 글자', async (p) => {
      서버(p, 900); await route(p, '강남역'); await p.tap({ css: '.trrow' }, { nth: 1 }); await p.sees({ css: '#panel .trbx .alp' }); await p.tap('승차 알림 받기', { in: '#panel .trbx' }); await p.sees({ css: '#alfab.eta' }); await p.leave(); await wait(200); await p.enter(); await wait(600);
      const v = await 견주기(p, '#panel .trbx .tm [data-at]', 3500); ok(!v.bad.length && v.l.length >= 3, '길찾기와 다름: ' + (v.bad.slice(0, 4).join(', ') || v.l.join(', '))); await p.look();
    }, { 길이: 40000 }],
    ['B1229', '역 카드의 열차 시간과 승차 알림의 남은 시간이 매초 같은 글자', async (p) => {
      const t0 = Date.now(); p.answer('/sub', (q, now) => ({ ts: now, day: '01', hol: 0, hd: 1, L: [{ l: '2호선', rt: 1, ag: 3, g: [{ k: 'U', h: '교대 방면', t: [[Math.max(0, 200 - Math.round((Date.now() - t0) / 1000)), '성수행', '', 0, 0, 0, '2345', '', 0, '선릉', '', '', '', 0, 0, '']], m: [], f: '05:30', e: '00:20', et: '성수' }, { k: 'D', h: '역삼 방면', t: [], m: [], f: '05:30', e: '00:20', et: '성수' }] }] }));
      서버(p, 320); await p.go(''); await p.run(() => { const b = document.querySelector('#alfab'); if (b) b.remove(); localStorage.removeItem('cafemap.board'); }); await p.go(''); await search(p, '강남역', /^강남역.*신분당선/); await p.sees({ css: '#nsheet .bdb' }, { ms: 6000 }); await p.tap('승차 알림 받기', { in: '#nsheet' }); await p.sees({ css: '#alfab.eta' }); await p.leave(); await wait(200); await p.enter(); await wait(600);
      const v = await 견주기(p, '#nsheet .subcols .rt b[data-at]', 3500); ok(!v.bad.length && v.l.length >= 3, '역 카드와 다름: ' + (v.bad.slice(0, 4).join(', ') || v.l.join(', '))); await p.look();
    }, { 길이: 40000 }],
  ]);
  for (const [이름, isl] of [['카메라를 감싸는 알림', true], ['둥근 버튼', false]]) add('펼친 승차 알림을 접는 누름, ' + 이름, { phone: phone(ME, SPOT.강남), seed }, [
    ['B1227', 이름 + ': 펼친 채 지도를 누르면 접히기만 하고, 그다음 누름부터 빈 곳과 카페 점이 눌림', async (p) => {
      버스(p, 900); await 걸기(p, isl); await p.home(); const 있 = await p.run(() => document.querySelector('#alfab').classList.contains('isl')); same(있, isl, '알림의 모양'); const c = await p.run(() => { const c = cafeMap.getCenter(); return [c.lng, c.lat, cafeMap.getZoom()]; });
      await see(p, 125.8, 36.5, 14); await 펼침(p); await p.tapAt(180, 520); await wait(900); same(await 상태(p), '접힘 그대로 판 없음', '빈 곳을 처음 누른 뒤'); await p.look();
      await p.tapAt(180, 520); await wait(900); same(await 상태(p), '접힘 지도만 판 없음', '빈 곳을 한 번 더 누른 뒤'); await p.tapAt(180, 520); await wait(900); same(await 상태(p), '접힘 그대로 판 없음', '빈 곳을 세 번째 누른 뒤');
      await see(p, c[0], c[1], 17); const 점 = await p.run(() => { const C = window.CAFES, r = cafeMap.getContainer().getBoundingClientRect(), l = []; for (let i = 0; i < C.lng.length; i++) { const q = cafeMap.project([C.lng[i] / 1e5, C.lat[i] / 1e5]), x = q.x + r.left, y = q.y + r.top; if (x > 0 && x < r.width && y > 100 && y < 800) l.push([x, y]); } return l.find((a) => a[0] > 50 && a[0] < 310 && a[1] > 330 && a[1] < 620 && document.elementFromPoint(a[0], a[1]) === cafeMap.getCanvas() && l.every((b) => a === b || Math.hypot(a[0] - b[0], a[1] - b[1]) > 34)) || null; }); ok(점, '누를 카페 점이 없음');
      await 펼침(p); await p.tapAt(점[0], 점[1]); await wait(900); same(await 상태(p), '접힘 그대로 판 없음', '카페 점을 처음 누른 뒤'); await p.tapAt(점[0], 점[1]); await wait(1200); same(await 상태(p), '접힘 그대로 판 있음', '카페 점을 한 번 더 누른 뒤');
      if (!await p.run(() => { const b = document.querySelector('#alfab').getBoundingClientRect(); return document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2).closest('#alfab'); })) return;
      await 펼침(p); await p.tapAt(120, 330); await wait(900); same(await 상태(p), '접힘 그대로 판 있음', '카드를 연 채 지도를 처음 누른 뒤'); await p.look();
    }, { 길이: 60000, ...(isl ? { 전체: true } : {}) }],
  ]);
  add('길찾기 중에 펼친 승차 알림을 접는 누름', { 전체: true, phone: phone(ME, SPOT.강남), seed }, [
    ['B1227', '길 판을 띄운 채 펼친 둥근 버튼의 바깥을 누르면 접히기만 하고, 한 번 더 누르면 판이 비킴', async (p) => {
      버스(p, 900); await 걸기(p); await p.home(); await route(p, '서울역', '도보'); await wait(800); await 펼침(p); await p.tapAt(120, 330); await wait(900); same(await 상태(p), '접힘 그대로 판 있음', '처음 누른 뒤'); await p.tapAt(120, 330); await wait(900); same(await 상태(p), '접힘 그대로 판 있음 길 판 비킴', '한 번 더 누른 뒤');
    }, { 길이: 40000 }],
  ]);
  for (const [이름, isl] of [['카메라를 감싸는 알림', true], ['둥근 버튼', false]]) add('승차 알림의 초, ' + 이름, { phone: phone(ME, SPOT.강남), seed }, [
    ['B1228', 이름 + ': 초까지 세는 동안 알림의 크기와 글자 크기가 그대로이고, 글자가 잘리거나 카메라 구멍에 닿지 않고, 펼친 줄은 글자만 바뀜', async (p) => {
      for (const [sec, 구멍자리] of isl ? [[754, '173,9,28,28'], [194, '173,9,28,28'], [3300, '155,6,64,36']] : [[754], [194], [3300]]) {
        버스(p, sec); if (isl) await 구멍(p, 구멍자리); await 걸기(p, isl); if (isl) { await 구멍(p, 구멍자리); await wait(300); } await wait(300);
        const v = await p.run((isl) => new Promise((done) => { const l = [], t = setInterval(() => { const b = document.querySelector('#alfab'), s = b.querySelector('span'), n = b.querySelector('.alno'), q = b.getBoundingClientRect(), r = s.getBoundingClientRect(), z = n.getBoundingClientRect(); l.push({ t: s.textContent, w: q.width, f: getComputedStyle(s).fontSize, in: r.left >= q.left + 2 && r.right <= q.right - 2 && s.scrollWidth <= s.clientWidth + 1 || !isl && r.width <= 50, l: Math.round(r.left - q.left), r: Math.round(q.right - r.right), gap: Math.round(r.left - z.right) }); }, 200); setTimeout(() => { clearInterval(t); done(l); }, 2600); }), isl);
        ok(new Set(v.map((x) => x.t)).size >= 3, '초를 세지 않음: ' + v.map((x) => x.t).join(', ')); same(new Set(v.map((x) => x.w + ' ' + x.f)).size, 1, '세는 동안 크기가 바뀐 수'); ok(v.every((x) => x.in), '글자가 버튼을 벗어남 ' + JSON.stringify(v[0]));
        if (isl) { const h = +구멍자리.split(',')[2]; ok(v.every((x) => x.l >= v[0].w / 2 + h / 2 + 1), '글자가 카메라 구멍에 닿음 ' + JSON.stringify(v[0])); } await p.look(); if (sec !== 3300) { await p.home(); await 펼침(p); await p.tap('끄기', { in: '#omenu' }); await p.gone({ css: '#alfab' }); await p.run(() => { const f = Date.now; Date.now = () => f() + 16000; }); }
      }
      await p.home(); await 펼침(p); const w = await p.run(() => new Promise((done) => { const e = document.querySelector('#omenu .roff'), b = document.querySelector('#omenu .rtx b'), a = b.textContent; setTimeout(() => done([e.isConnected, a, b.textContent]), 2300); }));
      ok(w[0], '세는 동안 펼친 줄을 다시 그림'); ok(w[1] !== w[2] && /^146번이 \d+분 \d+초 뒤에 도착해요$/.test(w[2]), '펼친 줄이 초를 세지 않음: ' + w[1] + ', ' + w[2]); await p.look(); await p.tap('끄기', { in: '#omenu' }); await p.gone({ css: '#alfab' });
    }, { 길이: 60000, 전체: true }],
  ]);
  add('카드가 먼저 안 승차 알림의 때', { phone: phone(ME, SPOT.강남), seed }, [
    ['B1230', '카드가 곧 도착이 됐는데 승차 알림이 안 울렸으면 서버에 바로 확인시키고, 두 번을 넘기지 않고, 곧 도착인 버스에는 새로 걸 수 없음', async (p) => {
      const 시킴 = () => p.asked('/push/board').map((x) => x.b).filter((b) => b && b.now);
      버스(p, 400); await 걸기(p); await wait(1500); same(시킴().length, 0, '아직 때가 아닌데 확인시킨 수');
      p.answer('/bus', (q, now) => ({ ts: now, age: 0, more: 0, d: '예시', sv: 1, a: [['146', 230, 0, '간선', 640, '예시차고지', '', '', null, '100100022']] })); await p.tap('새로 보기', { in: '#nsheet' });
      await p.until((s) => document.querySelector(s).textContent === '곧 도착', 5000, '카드가 곧 도착이 되지 않음', 카드); await wait(1500); const l = 시킴(); same(l.length, 1, '곧 도착이 된 뒤 확인시킨 수'); ok(l[0].q === 1 && l[0].now === 'exampleboard12', '확인시킬 알림의 번호가 다름 ' + JSON.stringify(l[0]));
      for (let i = 0; i < 3; i++) { await p.run(() => { const f = Date.now; Date.now = () => f() + 16000; }); await wait(1300); } ok(시킴().length <= 2, '두 번을 넘게 확인시킴 ' + 시킴().length); await p.look();
      await p.tap('승차 알림 끄기', { in: '#nsheet' }); await wait(500); const n = p.asked('/push/board').length; await p.tap('승차 알림 받기', { in: '#nsheet' }); await p.sees('곧 도착해서 승차 알림을 받을 수 없어요'); await wait(600); ok(!p.asked('/push/board').slice(n).some((x) => x.b && x.b.m), '곧 도착인 버스에 승차 알림이 걸림');
    }, { 길이: 40000 }],
  ]);
}

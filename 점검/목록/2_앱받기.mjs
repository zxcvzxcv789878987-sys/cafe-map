// 웹으로 들어온 사람에게 앱을 받으라는 안내(B1195). 다른 점검에는 끼지 않게 예시 사람은 닫아 둔 것으로 친다
import { ok, same, alone, openCafe, wait, 사람 } from '../틀/손.mjs';
const { ME, SPOT, phone, people } = 사람, seed = (db, now) => people(db, now, ME), 앱 = '#apk';
const 폰 = (o, st) => phone(ME, SPOT.강남, { store: { 'cafemap.apk': undefined, ...st }, o });
// 정식 출시일을 바꾼 화면으로 다시 연다
const 출시 = async (p, day, q = '', o) => { const h = ((p.world.over && p.world.over['index.html']) || await p.net.file('index.html')).toString('utf8'), a = 'window.CAFE_LAUNCH_T = 0;'; same(h.split(a).length, 2, '출시일 줄의 수'); const n = Buffer.from(h.replace(a, 'window.CAFE_LAUNCH_T = ' + (p.net.clock.now() + day * 864e5) + ';')); p.world.files.set('index.html', () => n); await p.go(q, o); };
const 있음 = (p, w) => p.sees({ css: 앱 }, { ms: 12000, what: w || '앱 받기 안내가 없음' }), 없음 = async (p, ms, w) => { for (let t = 0; t < ms; t += 250) { ok(!await p.run(() => !!document.getElementById('apk')), w); await wait(250); } };
const 틈 = async (p) => { const r = await p.run(() => { const q = (s) => { const e = document.querySelector(s); if (!e || !e.offsetHeight) return null; const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; }; return { a: q('#apk'), o: ['#count', '#nohere', '#ctrl', '.npair', '#tabbar'].map((s) => [s, q(s)]), W: innerWidth, sw: [...document.querySelectorAll('#apk .t,#apk .btn')].some((e) => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1) }; }); ok(r.a[0] >= 0 && r.a[2] <= r.W && !r.sw, '카드가 넘침 ' + JSON.stringify(r)); for (const [s, b] of r.o) if (b) ok(b[2] <= r.a[0] || b[0] >= r.a[2] || b[3] <= r.a[1] || b[1] >= r.a[3], s + '와 겹침 ' + JSON.stringify([r.a, b])); };
export default function (add) {
  add('앱 받기 안내', { 전체: true, phone: 폰(), seed }, [['B1195', '지도만 보일 때 나오고, 검색을 열면 숨었다가 돌아오고, 닫으면 30일 동안 나오지 않음', async (p) => {
    await 출시(p, -1); await 있음(p); await p.look(); await 틈(p); same(await p.run(() => document.querySelector('#apk a').href), 'https://play.google.com/store/apps/details?id=kr.rdh.spot', '앱 받기 주소');
    await p.tap('#searchb, #q'); await p.until(() => !document.getElementById('apk') && !document.body.classList.contains('apkon'), 3000, '검색을 열어도 안내가 남음'); await p.home(); await 있음(p, '검색을 닫은 뒤 안내가 돌아오지 않음');
    await p.tap('닫기', { in: 앱 }); await 없음(p, 6000, '닫은 안내가 다시 나옴'); await p.go(''); await 없음(p, 7000, '닫고 다시 들어오니 안내가 나옴');
    await p.run((t) => localStorage.setItem('cafemap.apk', t), p.net.clock.now() - 31 * 864e5); await p.go(''); await 있음(p, '31일 뒤에 안내가 없음');
    await p.run(() => document.addEventListener('click', (e) => { if (e.target.closest('#apk a')) e.preventDefault(); })); await p.tap('앱 받기', { in: 앱 }); await 없음(p, 5000, '앱 받기를 누른 뒤에도 안내가 남음');
  }, { 길이: 90000 }]]);
  add('앱 받기 안내: 공유받은 카페로 들어옴', { 전체: true, phone: 폰(), seed }, [['B1195', '공유받은 카페를 닫은 뒤에 앱 받기 안내가 나옴', async (p) => {
    await openCafe(p); const id = await p.run(() => location.hash) || ''; let c = ''; for (let k = 0; k < 40 && !c; k++) { const l = p.asked('/share').filter((x) => x.q.c); if (l.length) c = l[l.length - 1].q.c; else await wait(100); } ok(c, '카페 이름표를 알 수 없음 ' + id);
    await 출시(p, -1, '?cafe=' + c, { fly: false }); await p.sees({ css: '#panel h1.hcopy' }, { ms: 9000 }); await 없음(p, 6000, '공유받은 카페가 열려 있는데 안내가 나옴'); await p.tap('닫기', { in: '#panel' }); await 있음(p, '카페를 닫은 뒤 안내가 없음'); await 틈(p);
  }, { 길이: 70000 }]]);
  for (const [nm, o, st, day] of [['아이폰', { phone: 'iphone' }, {}, -1], ['컴퓨터', { phone: 'pc', w: 1366, h: 768 }, {}, -1], ['출시 전', {}, {}, 1], ['앱으로 쓰는 사람', {}, { 'cafemap.shell': 2 }, -1]])
    add('앱 받기 안내가 없어야 함: ' + nm, { 전체: true, phone: 폰(o, st), seed }, [['B1195', nm + '에는 앱 받기 안내가 나오지 않음', async (p) => { await 출시(p, day); await 없음(p, 9000, '안내가 나옴'); }, { 길이: 50000 }]]);
  for (const [nm, w, h] of [['폭 320', 320, 640], ['세로 태블릿', 820, 1180], ['넓은 가로 태블릿', 1180, 820]])
    add('앱 받기 안내: ' + nm, { 전체: true, phone: 폰({ w, h }), seed }, [['B1195', nm + '에서 앱 받기 안내가 다른 버튼과 겹치지 않음', async (p) => { await 출시(p, -1); await 있음(p); await wait(500); await 틈(p); await p.look(); }, { 길이: 50000 }]]);
}

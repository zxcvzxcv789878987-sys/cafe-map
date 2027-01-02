// B1401(사용자 2027-01-02) 창이나 알림함에서 카페를 누른 뒤 카드에서 뒤로 가면 지도가 아니라 보던 창으로 돌아가는지. 뒤로 한 번에 한 칸씩인지도 back1이 잰다
import { ok, same, near, wait, openCafe, 사람 } from '../틀/손.mjs';
const { ME, PAL, SPOT, phone, people, own } = 사람, X = 'v2/xp/' + ME.u, 카드 = { css: '#panel h1.hcopy' };
const cid = async (p) => { for (let k = 0; k < 60; k++) { const l = p.asked('/share').filter((x) => x.q.c); if (l.length) return l[l.length - 1].q.c; await wait(50); } throw new Error('카페 이름표를 알 수 없음'); };
const 마이 = async (p) => { await p.home(); await p.tap('[data-tab=me]'); await p.sees('원두 모으는 법', { in: '#panel' }); };
const 이름 = (p) => p.text('#panel h1.hcopy');
const 내리기 = async (p, css, y) => { await p.until('(function(){var s=document.querySelector(' + JSON.stringify(css) + ');if(!s)return false;s.scrollTop=' + y + ';return Math.abs(s.scrollTop-' + y + ')<3})()', 9000, css + ' 칸을 내릴 수 없음'); await p.calm(700); };
const 그대로 = async (p, css, y, 말) => { await p.calm(1200); await wait(500); near(await p.run((c) => { const e = document.querySelector(c); return e ? e.scrollTop : -1; }, css), y, 3, 말 + '에 돌아온 자리'); };
const 보이는 = (p, css, 줄, 안) => p.run((css, 줄, 안) => { const b = document.querySelector(css).getBoundingClientRect(), r = [...document.querySelectorAll(css + ' ' + 줄)].find((e) => { const q = e.getBoundingClientRect(); return q.top > b.top + 50 && q.bottom < Math.min(b.bottom, innerHeight) - 90; }); if (!r) return null; const q = (안 ? r.querySelector(안) : r).getBoundingClientRect(); return [q.left + Math.min(40, q.width / 2), q.top + q.height / 2, r.textContent]; }, css, 줄, 안);
const 컴 = () => ({ ...phone(ME, SPOT.강남), phone: 'pc', w: 1366, h: 768 }), 아이폰 = () => ({ ...phone(ME, SPOT.강남), phone: 'iphone' });
// 앱이 올리던 계정 기록이 다 올라가게 둔 뒤 자료를 고친다. 바로 고치면 앱이 올린 것에 덮인다
const 비우기 = async (p) => { await p.home(); await wait(3000); };
// 카페 하나를 열어 이름, 이름표, 동을 알아낸다
const 카페 = async (p) => { const nm = await openCafe(p), c = await cid(p), 동 = await p.run((n) => { const D = window.CAFES, m = cafeMap.getCenter(); let b = -1, w = 1e9; for (let i = 0; i < D.lng.length; i++) if (D.name[i] === n) { const d = Math.hypot(D.lng[i] / 1e5 - m.lng, D.lat[i] / 1e5 - m.lat); if (d < w) { w = d; b = i; } } const q = D.dong[D.dongOf[b]], g = D.sgg[q[1]][0]; return [g, q[0]]; }, nm); return { nm, c, 동 }; };
export default function (add) {
  const 하나 = (title, f, o = {}) => add('B1401 ' + title.slice(0, 26), { 전체: true, phone: o.phone || phone(ME, SPOT.강남), start: o.start, seed: o.seed || ((db, now) => people(db, now, ME, PAL)) }, [['B1401', title, f, { 길이: 90000 }]]);
  for (const [기기, ph] of [['안드로이드', phone(ME, SPOT.강남)], ['아이폰', 아이폰()], ['컴퓨터', 컴()]]) 하나(기기 + '에서 브랜드 도감의 매장을 보고 뒤로 가면 보던 브랜드, 한 번 더 가면 보던 목록 자리', async (p) => {
    await 마이(p); await p.tap('브랜드 도감', { in: '#panel' }); await p.sees({ css: '#xinfo .dxc' }); await p.calm(1500); await 내리기(p, '#xinfo .dxg', 900); const 칸 = await 보이는(p, '#xinfo .dxg', '.dxc'); ok(칸, '누를 브랜드가 없음'); await p.tapAt(칸[0], 칸[1]); await p.sees({ css: '#xinfo .dxtop h2' }); const 브랜드 = await p.text('#xinfo .dxtop h2');
    await p.tap(/가장 가까운 매장 보기/, { in: '#xinfo' }); await p.sees(카드, { ms: 9000 }); await p.gone({ css: '#xinfo' }); await p.calm(2500); await p.look();
    await p.back1({ css: '#xinfo .dxtop h2' }); same(await p.text('#xinfo .dxtop h2'), 브랜드, '돌아온 브랜드'); ok(!await p.has(카드), '카드가 남음'); await p.calm(1000); await p.look();
    await p.back1({ css: '#xinfo .dxc' }); await 그대로(p, '#xinfo .dxg', 900, '도감 목록'); await p.back(); await p.gone({ css: '#xinfo' }); await p.sees('원두 모으는 법', { in: '#panel' });
  }, { phone: ph });
  하나('부탁 내역의 카페를 보고 길찾기까지 갔다가 뒤로 가면 카드, 한 번 더 가면 부탁 내역', async (p) => {
    const a = await 카페(p); p.world.db.set('v2/asks/' + a.c + '/' + own(p.world.db, ME, a.c), { a: 2000, t: p.net.clock.now() - 864e5 }); await p.home(); await p.go('');
    await 마이(p); await p.tap('부탁 내역', { in: '#panel' }); await p.tap(a.nm, { in: '#xinfo' }); await p.sees(카드); same(await 이름(p), a.nm, '연 카페'); await p.calm(2000);
    await p.tap('도착', { in: '#panel' }); await p.until('document.getElementById("panel").dataset.kind==="route"&&!document.getElementById("panel").hidden', 9000, '길찾기가 열리지 않음'); await p.calm(2000); await p.back1(카드); await p.calm(1200);
    await p.back1({ css: '#xinfo .askrow' }); same(await p.run('document.querySelector("#xinfo .askseg .on").textContent'), '건 부탁 1', '돌아온 탭'); await p.look(); await p.back1('원두 모으는 법'); ok(!await p.has({ css: '#xinfo' }), '부탁 내역이 남음');
  });
  하나('내 피드와 링크의 링크 탭을 내려 카페를 보고 뒤로 가면 보던 탭과 자리 그대로', async (p) => {
    const a = await 카페(p), db = p.world.db, now = p.net.clock.now(), log = []; await 비우기(p); for (let k = 0; k < 30; k++) log.push({ t: now - (k + 1) * 864e5, a: 5000, r: '링크 올리기', u: 'https://blog.naver.com/example_z/10000' + (100 + k), k: a.c }); db.set(X, { ...db.get(X), log });
    await p.go(''); await 마이(p); await p.tap('내 피드와 링크', { in: '#panel' }); await p.tap(/^링크/, { in: '#xinfo .askseg' }); await p.sees({ css: '#xinfo .mypcn' }, { ms: 9000 }); await p.calm(1500); await 내리기(p, '#xinfo .mypl', 500);
    const 줄 = await 보이는(p, '#xinfo .mypl', '.myln', '.mypcn'); ok(줄, '누를 링크가 없음'); await p.tapAt(줄[0], 줄[1]); await p.sees(카드); same(await 이름(p), a.nm, '연 카페'); await p.calm(2000);
    await p.back1({ css: '#xinfo .myln' }); ok(/^링크/.test(await p.run('document.querySelector("#xinfo .askseg .on").textContent')), '링크 탭이 아님'); await 그대로(p, '#xinfo .mypl', 500, '링크 목록'); await p.look(); await p.back1('친구 관리'); ok(!await p.has({ css: '#xinfo' }), '내 피드와 링크가 남음');
  });
  for (const [기기, ph] of [['안드로이드', phone(ME, SPOT.강남)], ['아이폰', 아이폰()]]) 하나(기기 + '에서 알림함의 카페 알림을 보고 뒤로 가면 알림함의 보던 자리 그대로', async (p) => {
    const a = await 카페(p), now = p.net.clock.now(); p.world.inbox = [...Array(25)].map((_, k) => ({ t: now - (k + 1) * 36e5, k: 'gone', ti: '예시 알림 ' + (k + 1), bo: '예시로 쓴 알림입니다', go: 'cafe', id: a.c })); await p.home(); await p.go('');
    await 마이(p); await p.tap('#nbBell'); await p.sees('예시 알림 1', { in: '#panel' }); await p.calm(1500); await 내리기(p, '#panel .nbl', 600); const 줄 = await 보이는(p, '#panel .nbl', '.nbr'); await p.tapAt(줄[0] + 60, 줄[1]); await p.sees(카드); same(await 이름(p), a.nm, '연 카페'); await p.calm(2000);
    await p.back1({ css: '#panel .nbl .nbr' }); await 그대로(p, '#panel .nbl', 600, '알림함'); await p.look(); await p.back1('원두 모으는 법');
  }, { phone: ph });
  하나('새 동네 지도의 동 카드에서 카페를 보고 뒤로 가면 보던 지역과 동 카드 그대로', async (p) => {
    const a = await 카페(p), db = p.world.db, t = p.net.clock.now() - 9e8; await 비우기(p); db.set(X, { ...db.get(X), vote: { [a.c]: [1, 2, 2500, t] }, dong: { ['서울 ' + a.동.join(' ')]: t } }); await p.go(''); await p.run(() => { const M = maplibregl.Map; window.__ms = []; maplibregl.Map = class extends M { constructor(o) { super(o); window.__ms.push(this); } }; });
    await 마이(p); await p.tap('새 동네 지도', { in: '#panel' }); await p.sees({ css: '#dmap.xpage' }, { ms: 9000 }); await p.tap(/^서울/, { in: '#dmap', ms: 9000 }); await wait(900); await p.tap(new RegExp('^' + a.동[0]), { in: '#dmap' }); await p.until('document.querySelectorAll("#dmap .dmstamp.hit .nm").length>0', 9000, '도장이 안 뜸'); await wait(900); await p.tap(a.동[1], { in: '#dmap .dmstamp' }); await p.sees(a.nm, { in: '#dmap .dmcard' });
    const 자리 = () => p.run(() => { const m = window.__ms[window.__ms.length - 1], c = m.getCenter(); return [c.lng, c.lat, m.getZoom()]; }), z = await 자리(); await p.look(); await p.tap(a.nm, { in: '#dmap .dmcard' }); await p.sees(카드); await p.gone({ css: '#dmap' }); await p.calm(2500);
    await p.back1({ css: '#dmap.xpage .dmcard' }); await p.sees(a.nm, { in: '#dmap .dmcard', ms: 9000 }); await wait(1500); const y = await 자리(); near(y[2], z[2], .05, '돌아온 지도의 확대'); near(y[0], z[0], .002, '돌아온 지도의 경도'); near(y[1], z[1], .002, '돌아온 지도의 위도'); await p.look(); await p.back(); await p.gone({ css: '#dmap .dmcard' }); ok(await p.has({ css: '#dmap' }), '동 카드만 닫혀야 하는데 지도까지 닫힘');
  });
  const 운영자 = async (p) => { p.world.files.set('share.js', (b) => b.toString('utf8').replace(/( admin: ')[^']*/, '$1' + ME.u)); const R = JSON.stringify(p.world.db.rules), 운 = /auth\.uid === '(\w{28})'/.exec(R)[1]; p.world.db.rules = JSON.parse(R.split(운).join(ME.u)); await p.go(''); };
  하나('운영자가 받은 정보 수정 제안에서 카페를 보고 뒤로 가면 그 카페의 제안, 한 번 더 가면 목록', async (p) => {
    const a = await 카페(p), now = p.net.clock.now(); p.world.db.set('v2/gone/' + a.c + '/' + PAL.u, { t: now - 9e6 }); await p.home(); await p.go(''); await 마이(p); await p.tap(/^받은 문의와 제보/, { in: '#panel' }); await p.tap(/^받은 정보 수정 제안/, { in: '#xinfo' }); await p.tap(new RegExp(a.nm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), { in: '#xinfo', ms: 9000 }); await p.sees('카페 보기', { in: '#xinfo' });
    await p.tap('카페 보기', { in: '#xinfo' }); await p.sees(카드); same(await 이름(p), a.nm, '연 카페'); await p.calm(2000); await p.back1({ css: '#xinfo .gsee' }); await p.sees(a.nm, { in: '#xinfo' }); await p.look(); await p.back(); await p.sees(/확인 전 1곳/, { in: '#xinfo', ms: 6000 });
  }, { start: 운영자 });
  하나('정보 수정 제안에서 찾은 카페를 보고 뒤로 가면 찾던 이름과 결과 그대로', async (p) => {
    await 마이(p); await p.tap(/^문의와 제보/, { in: '#panel' }); await p.tap(/^정보 수정 제안/, { in: '#xinfo' }); await p.tap({ css: '#xinfo .gfind input' }); await p.type('스타벅스 강남'); await p.sees({ css: '#xinfo .gfl .xli' }, { ms: 6000 }); await p.calm(900); const 줄 = await p.text('#xinfo .gfl .xli .rs'); await p.tap(줄, { in: '#xinfo .gfl' }); await p.sees(카드); await p.calm(2000);
    await p.back1({ css: '#xinfo .gfind' }); same(await p.run('document.querySelector("#xinfo .gfind input").value'), '스타벅스 강남', '찾던 이름'); await p.sees(줄, { in: '#xinfo .gfl', ms: 6000 }); await p.look();
  });
  하나('창에서 연 카페 카드를 X로 닫으면 지도가 나오고 뒤로 갈 것이 남지 않음', async (p) => {
    await 마이(p); await p.tap('브랜드 도감', { in: '#panel' }); await p.sees({ css: '#xinfo .dxc' }); await p.calm(1500); await p.tap({ css: '#xinfo .dxc' }, { nth: 0 }); await p.tap(/가장 가까운 매장 보기/, { in: '#xinfo' }); await p.sees(카드, { ms: 9000 }); await p.calm(2500);
    await p.tap('닫기', { in: '#panel' }); await p.calm(1200); same(await p.top(), 'map', '맨 위 화면'); ok(!await p.has({ css: '#xinfo' }), '도감이 다시 뜸');
  });
}

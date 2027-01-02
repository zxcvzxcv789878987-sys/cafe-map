// B1370 계정을 지우다 인터넷이 끊겼을 때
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
  add('계정을 지우다 끊김', { 전체: true, phone: phone(ME, SPOT.강남, { store: { 'cafemap.myPlaces': [{ k: 'home', n: '', lat: 37.5, lng: 127.03, t: 1 }] } }), seed: (db, now) => { people(db, now, ME, PAL); sharing(db, now, ME, PAL, { at: [127.03, 37.5] }); db.set('v2/lgr/' + G + '/' + ME.u, { p: '_p~iF~ps|U', e: now + 126e4, a: 37.5, o: 127.03, m: 'w', n: '강남역', t: now }); db.set('v2/lgs/' + G + '/' + ME.u, now.toString(36)); { const g2 = 'examplefriend002', k = 'examplekey000002', e = now + 9 * 36e5; db.set('v2/lg/' + g2, { o: PAL.u, e, t: now - 6e5, k, m: { [PAL.u]: k, [ME.u]: k }, d: { n: '강남역', a: 37.5, o: 127.03, u: ME.u, t: now } }); db.set('v2/lgm/' + ME.u + '/' + g2, e); db.set('v2/lgm/' + PAL.u + '/' + g2, e); } const w = now - ((new Date(now + 324e5).getUTCDay() + 6) % 7) * 864e5; db.set('v2/week/' + new Date(w + 324e5).toISOString().slice(0, 10) + '/' + ME.u, { n: ME.n, x: 300, t: now }); 남긴것(db, now); }, 전체: true }, [
    ['B1370', '계정을 지우다 인터넷이 끊기면 계정을 남겨 두고, 다시 지우면 친구와 나누던 내 위치까지 모두 지워짐', async (p) => {
      const 지우기 = async () => { await p.run(() => document.querySelector('.mbox > .link').scrollIntoView({ block: 'center' })); await wait(400); await p.tap('계정 삭제', { in: '#panel' }); await p.tap('삭제하기', { in: '#xinfo', calm: 0 }); await wait(2500); await p.calm(4000); }, 나 = () => p.run('!!JSON.parse(localStorage["cafemap.auth"]||"null")'), 위치 = () => p.world.db.get('v2/lgl/' + G + '/' + ME.u);
      p.world.db.set('v2/lgl/' + G + '/' + ME.u, { a: 37.5, o: 127.03, t: Date.now() }); await settings(p); for (const k of ['/v2/lgl/', '/v2//lgl/']) p.world.slow.set(k, 'cut'); await 지우기(); ok(await 나(), '내 위치를 지우지 못했는데 계정이 지워짐'); ok(위치(), '시험이 잘못됨: 끊겼는데 위치가 지워짐');
      p.world.slow.clear(); await settings(p); await 지우기(); ok(!await 나(), '다시 지웠는데 계정이 남음'); ok(!위치(), '다시 지웠는데 내 위치가 남음');
    }],
  ]);
}

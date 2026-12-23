// 점검에서 로그인해 있는 지어낸 사람들과 기기 기억. 실제 계정이 아니다.
export const SPOT = { 강남: [127.0276, 37.4979], 판교: [127.1112, 37.3950] };
const one = (k, n) => ({ u: 'u-' + k, a: ('a' + k + 'aaaaaaaaaaaa').slice(0, 12), n });
export const ME = one('me', '콩이'), PAL = one('pal', '보리'), PAL2 = one('pal2', '들깨');
export const store = (who, more = {}) => ({ 'cafemap.v2': 1, 'cafemap.coach': 1, 'cafemap.locOk': 1, 'cafemap.locAsk': 1, 'cafemap.cpTip': 9, 'cafemap.shTip': 9, 'cafemap.news': '9999-99-99', ...(who ? { 'cafemap.auth': { u: who.u, r: 'r-' + who.u, p: 'google', n: who.n, e: who.u + '@example.com', a: who.a } } : {}), ...more });
// 자료실에 사람을 넣는다. 둘 이상이면 서로 친구로
export function people(db, now, ...who) {
  for (const w of who) { db.set('v2/anon/' + w.u, w.a); db.set('v2/xp/' + w.u, { xp: 12000, nick: w.n, nickOk: 1, rv: 5 }); db.set('v2/rank/' + w.u, { n: w.n, x: 12000, v: 0, d: 0, o: 0, r: 0, b: 0, s: 0, t: now - 36e5, dx: 12000, dt: now - 36e5, ax: now - 864e5, ad: now - 864e5 }); }
  for (const a of who) for (const b of who) if (a !== b) { db.set('v2/fol/' + a.u + '/' + b.u, now - 864e5); db.set('v2/fan/' + b.u + '/' + a.u, now - 864e5); }
}
export const phone = (who, at = SPOT.강남, more = {}) => ({ phone: 'android', uid: who && who.u, store: store(who, { 'cafemap.lastMe': at, ...more.store }), geo: { mode: 'ok', at, acc: 12 }, ...more.o });

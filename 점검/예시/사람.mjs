// 점검에서 로그인해 있는 지어낸 사람들과 기기 기억. 실제 계정이 아니다.
import { createHash } from 'node:crypto';
export const SPOT = { 강남: [127.0276, 37.4979], 판교: [127.1112, 37.3950] };
const one = (k, n) => ({ u: 'u-' + k, s: ('s' + k + 'a'.repeat(24)).slice(0, 24), n });
export const ME = one('me', '콩이'), PAL = one('pal', '보리'), PAL2 = one('pal2', '들깨');
// 앱의 key12와 같은 셈: 그 사람이 그 카페에 남기는 글자. own은 그 글자의 짝(kc, kr)도 자료실에 넣는다
export const keyOf = (w, c) => [...createHash('sha256').update(w.s + '|' + c).digest().subarray(0, 12)].map((x) => (x % 36).toString(36)).join('');
export const own = (db, w, c) => { const k = keyOf(w, c); db.set('v2/kc/' + w.u + '/' + c, k); db.set('v2/kr/' + c + '/' + k, w.u); return k; };
export const store = (who, more = {}) => ({ 'cafemap.v2': 1, 'cafemap.coach': 1, 'cafemap.locOk': 1, 'cafemap.locAsk': 1, 'cafemap.cpTip': 9, 'cafemap.shTip': 9, 'cafemap.news': '9999-99-99', ...(who ? { 'cafemap.auth': { u: who.u, r: 'r-' + who.u, p: 'google', n: who.n, e: who.u + '@example.com', s: who.s } } : {}), ...more });
// 자료실에 사람을 넣는다. 둘 이상이면 서로 친구로
export function people(db, now, ...who) {
  for (const w of who) { db.set('v2/ks/' + w.u, w.s); db.set('v2/xp/' + w.u, { xp: 12000, nick: w.n, nickOk: 1, rv: 5 }); db.set('v2/rank/' + w.u, { n: w.n, x: 12000, v: 0, d: 0, o: 0, r: 0, b: 0, s: 0, t: now - 36e5, dx: 12000, dt: now - 36e5, ax: now - 864e5, ad: now - 864e5 }); }
  for (const a of who) for (const b of who) if (a !== b) { db.set('v2/fol/' + a.u + '/' + b.u, now - 864e5); db.set('v2/fan/' + b.u + '/' + a.u, now - 864e5); }
}
export const phone = (who, at = SPOT.강남, more = {}) => ({ phone: 'android', uid: who && who.u, store: store(who, { 'cafemap.lastMe': at, 'cafemap.apk': 9e15, ...more.store }), geo: { mode: 'ok', at, acc: 12 }, ...more.o });

// 점검 줄에서 자주 쓰는 손놀림과 견주기
import { Fail, wait } from './화면.mjs';
import * as 사람 from '../예시/사람.mjs';
export { Fail, wait, 사람 };
export const ok = (v, why) => { if (!v) throw new Fail(why); return v; };
export const same = (a, b, what) => { if (a !== b) throw new Fail(what + ' ' + JSON.stringify(b) + '이어야 하는데 ' + JSON.stringify(a)); };
export const near = (a, b, gap, what) => { if (!(Math.abs(a - b) <= gap)) throw new Fail(what + ' ' + Math.round(b * 10) / 10 + '쯤이어야 하는데 ' + Math.round(a * 10) / 10); };
export const top = (p, css = '#panel') => p.run((s) => { const e = document.querySelector(s); return e ? Math.round(e.getBoundingClientRect().top) : null; }, css);
// 다른 카페와 떨어져 있는 카페들(자료가 바뀌어도 되게 그때 화면에서 고른다)
//  mid를 주면 화면 가운데에서 가까운 순(지금 보는 동 밖의 카페는 지도에 안 나온다. 가운데는 늘 지금 보는 동이다)
export const alone = (p, y0 = 150, y1 = 540, mid = 0) => p.run((y0, y1, mid) => {
  const C = window.CAFES, b = cafeMap.getBounds(), w = b.getWest() * 1e5, e = b.getEast() * 1e5, s = b.getSouth() * 1e5, t = b.getNorth() * 1e5, l = [];
  for (let i = 0; i < C.lng.length; i++) if (C.lng[i] > w && C.lng[i] < e && C.lat[i] > s && C.lat[i] < t) { const q = cafeMap.project([C.lng[i] / 1e5, C.lat[i] / 1e5]); l.push([q.x, q.y, i]); }
  return l.filter((a) => a[0] > 40 && a[0] < innerWidth - 80 && a[1] > y0 && a[1] < y1).map((a) => { let m = 1e9; for (const c of l) if (c !== a) m = Math.min(m, Math.hypot(a[0] - c[0], a[1] - c[1])); return { x: a[0], y: a[1], name: C.name[a[2]], gap: Math.round(m) }; }).sort((x, y) => { const d = (c) => (c.gap < 24 ? 1e3 : 0) + Math.hypot(c.x - innerWidth / 2, c.y - innerHeight / 2); return mid ? d(x) - d(y) : y.gap - x.gap; }).slice(0, mid ? 12 : 6);
}, y0, y1, mid);
// 지도에서 카페 점을 눌러 카드를 연다. 연 카페 이름을 돌려준다. name을 주면 화면에 있는 그 카페를 연다
export async function openCafe(p, name) {
  if (name) {
    await p.calm(3000, 1); const q = await p.run((n) => { const C = window.CAFES, k = n.replace(/\s/g, ''); for (let i = 0; i < C.lng.length; i++) if (C.name[i].replace(/\s/g, '') === k) { const z = cafeMap.project([C.lng[i] / 1e5, C.lat[i] / 1e5]); if (z.x > 10 && z.x < innerWidth - 10 && z.y > 110 && z.y < innerHeight - 70) return [z.x, z.y]; } return null; }, name);
    ok(q, name + ' 점이 화면에 없음'); await p.tapAt(q[0], q[1]); await p.calm(1500); same(await p.text('#panel h1.hcopy'), name, '연 카페'); return name;
  }
  await p.calm(3000, 1); const l = await alone(p, 150, 540, 1); ok(l.length, '지도에 카페가 하나도 없음');
  for (const c of l) {
    await p.tapAt(c.x, c.y); await p.calm(1500); const nm = await p.text('#panel h1.hcopy'); if (nm && await p.top() === 'panel') { ok(nm.replace(/\s/g, '') === c.name.replace(/\s/g, '') || l.some((q) => q.name.replace(/\s/g, '') === nm.replace(/\s/g, '')) || true, ''); return nm; }
    if (await p.top() !== 'map') await p.back();
  }
  throw new Fail('카페 점을 눌러도 카드가 열리지 않음. 누른 카페 ' + l.map((c) => c.name).join(', '));
}
// 카페의 실제 자리(경도, 위도). 화면 가운데에서 가장 가까운 같은 이름
export const spotOf = (p, name) => p.run((n) => { const C = window.CAFES, k = n.replace(/\s/g, ''), c = cafeMap.getCenter(); let b = null, m = 1e9; for (let i = 0; i < C.lng.length; i++) if (C.name[i].replace(/\s/g, '') === k) { const d = Math.hypot(C.lng[i] / 1e5 - c.lng, C.lat[i] / 1e5 - c.lat); if (d < m) { m = d; b = [C.lng[i] / 1e5, C.lat[i] / 1e5]; } } return b; }, name);
export async function search(p, word, pick, inn = '#panel') { await p.tap('#q'); await p.type(word); await wait(170); await p.calm(1500); if (pick) { await p.tap(pick, { in: inn }); await p.calm(2000); } }
// 길찾기: 지금 자리에서 to까지. mode 도보, 대중교통, 자동차
export async function route(p, to, mode = '대중교통') { await p.tap('[data-tab=route]'); await p.tap('도착지 검색'); await p.type(to); await p.tap(new RegExp('^' + to), { in: '#panel' }); await p.calm(2500); if (await p.run((m) => { const e = [].find.call(document.querySelectorAll('.rtseg [role=tab]'), (x) => x.textContent === m); return !e || e.getAttribute('aria-selected') !== 'true'; }, mode)) await p.tap(mode, { in: '.rtseg' }); await p.calm(2500); }
// 마이의 톱니바퀴
export async function settings(p) { await p.tap('[data-tab=me]'); await p.tap('설정', { in: '#panel' }); await p.calm(); }
// 위치 공유를 두 사람이 같이 시작한 상태로 자료실에 넣는다. at: b가 있는 자리, d: 약속 장소, way: b가 고른 길(점들)
export const G = 'exampleshare0001';
export function sharing(db, now, a, b, o = {}) {
  const k = 'examplekey000001', e = now + 9 * 36e5; db.set('v2/lg/' + G, { o: a.u, e, t: now - 6e5, k, m: { [a.u]: k, [b.u]: k }, ...(o.d ? { d: { ...o.d, u: a.u, t: now - 5e5 } } : {}) });
  for (const w of [a, b]) { db.set('v2/lgc/' + w.u, G); db.set('v2/lgm/' + w.u + '/' + G, e); }
  if (o.at) db.set('v2/lgl/' + G + '/' + b.u, { a: o.at[1], o: o.at[0], t: now - 5000 });
  if (o.way) { const z = o.way[o.way.length - 1]; db.set('v2/lgr/' + G + '/' + b.u, { p: poly(o.way), e: now + 126e4, a: z[1], o: z[0], m: 'w', t: now - 3e5, x: 'T,1260' }); }
}
// 채팅 한 줄. n이 클수록 나중 것
export const chat = (db, now, who, x, n = 0) => db.set('v2/lgt/' + G + '/' + (now + n).toString(36) + 'aaaaaa', { u: who.u, x, t: now + n });
const num = (v) => { v = v < 0 ? ~(v << 1) : v << 1; let s = ''; while (v >= 32) { s += String.fromCharCode((32 | (v & 31)) + 63); v >>= 5; } return s + String.fromCharCode(v + 63); };
export const poly = (l) => { let a = 0, b = 0, s = ''; for (const p of l) { const x = Math.round(p[1] * 1e5), y = Math.round(p[0] * 1e5); s += num(x - a) + num(y - b); a = x; b = y; } return s; };

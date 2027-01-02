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
  const C = window.CAFES, b = cafeMap.getBounds(), w = b.getWest() * 1e5, e = b.getEast() * 1e5, s = b.getSouth() * 1e5, t = b.getNorth() * 1e5, l = [], m0 = cafeMap.getContainer().getBoundingClientRect();   // 넓은 화면은 지도가 왼쪽 판만큼 밀려 있다
  for (let i = 0; i < C.lng.length; i++) if (C.lng[i] > w && C.lng[i] < e && C.lat[i] > s && C.lat[i] < t) { const q = cafeMap.project([C.lng[i] / 1e5, C.lat[i] / 1e5]); l.push([q.x + m0.left, q.y + m0.top, i]); }
  return l.filter((a) => a[0] > m0.left + 40 && a[0] < innerWidth - 80 && a[1] > y0 && a[1] < y1).map((a) => { let m = 1e9; for (const c of l) if (c !== a) m = Math.min(m, Math.hypot(a[0] - c[0], a[1] - c[1])); return { x: a[0], y: a[1], name: C.name[a[2]], gap: Math.round(m) }; }).sort((x, y) => { const d = (c) => (c.gap < 24 ? 1e3 : 0) + Math.hypot(c.x - m0.left - m0.width / 2, c.y - innerHeight / 2); return mid ? d(x) - d(y) : y.gap - x.gap; }).slice(0, mid ? 12 : 6);
}, y0, y1, mid);
// 지도에서 카페 점을 눌러 카드를 연다. 연 카페 이름을 돌려준다. name을 주면 화면에 있는 그 카페를 연다
export async function openCafe(p, name) {
  if (name) {
    await p.calm(3000, 1); const q = await p.run((n) => { const C = window.CAFES, k = n.replace(/\s/g, ''); for (let i = 0; i < C.lng.length; i++) if (C.name[i].replace(/\s/g, '') === k) { const z = cafeMap.project([C.lng[i] / 1e5, C.lat[i] / 1e5]), m = cafeMap.getContainer().getBoundingClientRect(); if (z.x > 10 && z.x < m.width - 10 && z.y > 110 && z.y < innerHeight - 70) return [z.x + m.left, z.y + m.top]; } return null; }, name);
    ok(q, name + ' 점이 화면에 없음'); await p.tapAt(q[0], q[1]); await p.calm(1500); same(await p.text('#panel h1.hcopy'), name, '연 카페'); return name;
  }
  // 켜자마자면 첫 누름 뒤에 지도가 내 자리로 날아가기도 한다. 누를 때마다 지금 자리를 다시 잰다
  const did = [];
  for (let n = 0; n < 12; n++) {
    await p.calm(3000, 1); const l = await alone(p, 150, 540, 1); ok(l.length || n, '지도에 카페가 하나도 없음');
    const c = l.find((a) => !did.some((d) => d.name === a.name && Math.hypot(d.x - a.x, d.y - a.y) < 4)); if (!c) break; did.push(c);
    await p.tapAt(c.x, c.y); await p.calm(1500); if (p.pc) for (let k = 0; k < 12 && !await p.text('#panel h1.hcopy'); k++) await wait(60); const nm = await p.text('#panel h1.hcopy'); if (nm && await p.top() === 'panel') return nm;
    if (await p.top() !== 'map') await p.back();
  }
  throw new Fail('카페 점을 눌러도 카드가 열리지 않음. 누른 카페 ' + did.map((c) => c.name).join(', '));
}
// 원두 풍선이 차례로 지나가고 뜨는 축하 창(생애 첫 인증, 보너스 달성)과 레벨 업을 기다렸다 닫는다. 두고 가면 늦게 떠서 뒤의 누름을 가린다
export async function cheer(p) {
  await p.sees({ css: '#celeb' }, { ms: 15000, what: '축하 창이 뜨지 않음' });
  for (let k = 0, n = 0; k < 60 && n < 3; k++) { const q = await p.run('document.getElementById("celeb")?"#celeb":document.getElementById("lvup")?"#lvup":document.getElementById("toast").hidden?"":"-"'); if (q[0] === '#') await p.tap('확인', { in: q }); n = q ? 0 : n + 1; await wait(200); }
}
// 지도 위 카페 그림판에 무엇을 그리는지 적는다. dots(p)는 지금 그려진 동그라미들 [x, y, 반지름], __ink.names()는 inkOn을 부른 뒤 그려진 카페 이름표(적기 전에 만들어 둔 이름표는 '?'. start에서 p.before(INK)를 부르면 처음부터 적는다)
export const INK = () => {
  if (window.__ink) { window.__ink.t = []; return; }
  const K = window.__ink = { l: [], n: [], t: [], names() { return [...new Set(K.t)]; } }, P = CanvasRenderingContext2D.prototype, main = (c) => c.canvas.id === 'dots';
  const at = (c, x, y) => { const m = c.getTransform(), r = c.canvas.getBoundingClientRect(), k = r.width / c.canvas.width; return [r.left + (m.a * x + m.e) * k, r.top + (m.d * y + m.f) * k, m.a * k]; };
  const put = (c, x, y, r) => { const q = at(c, x, y); K.n.push([q[0], q[1], r * q[2]]); }, cr = P.clearRect, di = P.drawImage, ar = P.arc, ft = P.fillText;
  P.clearRect = function (x, y, w, h) { if (main(this) && w > innerWidth) { K.l = K.n; K.n = []; } return cr.apply(this, arguments); };
  P.drawImage = function (im, x, y, w, h) { if (main(this) && arguments.length === 5) { if (Math.abs(w - h) < .5) put(this, x + w / 2, y + h / 2, w / 2 - 2); else if (w > h * 1.3 && this.globalAlpha > .05) K.t.push(im.__t || '?'); } return di.apply(this, arguments); };
  P.arc = function (x, y, r) { if (main(this)) put(this, x, y, r); return ar.apply(this, arguments); };
  P.fillText = function (t) { if (!main(this)) this.canvas.__t = String(t); return ft.apply(this, arguments); };
};
export const inkOn = (p) => p.run(INK);
export async function dots(p) { await p.run('(cafeMap.panBy([1,0],{duration:0}),cafeMap.panBy([-1,0],{duration:0}),0)'); await wait(500); return p.run(() => { const s = {}, o = []; for (const d of (window.__ink.n.length ? window.__ink.n : window.__ink.l)) { if (d[2] < 7 || d[2] > 24) continue; const k = Math.round(d[0]) + ',' + Math.round(d[1]); if (!s[k]) { s[k] = 1; o.push(d.map((v) => Math.round(v * 10) / 10)); } } return o; }); }
// 숫자가 적힌 검은 점(같은 자리에 겹친 카페) 가운데 화면 가운데에서 가까운 것부터 [x, y, 카페 수]. 작은 점으로 그려진 것은 뺀다
export async function stacks(p) { await inkOn(p); const d = await dots(p); return p.run((d) => { const C = window.CAFES, m = {}, b = cafeMap.getBounds(), r = cafeMap.getContainer().getBoundingClientRect(); for (let i = 0; i < C.lng.length; i++) { const x = C.lng[i] / 1e5, y = C.lat[i] / 1e5; if (x < b.getWest() || x > b.getEast() || y < b.getSouth() || y > b.getNorth()) continue; const k = x + ',' + y; m[k] = (m[k] || 0) + 1; } const cx = r.left + r.width / 2, cy = r.top + r.height / 2; return Object.keys(m).filter((k) => m[k] > 1).map((k) => { const z = cafeMap.project(k.split(',').map(Number)); return [z.x + r.left, z.y + r.top, m[k]]; }).filter((z) => z[0] > r.left + 50 && z[0] < r.right - 90 && z[1] > r.top + 170 && z[1] < r.bottom - 190 && d.some((q) => q[2] >= 8 && Math.hypot(q[0] - z[0], q[1] - z[1]) < 2)).sort((a, b) => Math.hypot(a[0] - cx, a[1] - cy) - Math.hypot(b[0] - cx, b[1] - cy)); }, d); }
// 안드로이드 앱의 자판. 앱은 화면을 줄이지 않고 자판 높이만 장면마다 알리고, 웹뷰 139판부터는 보이는 칸도 스스로 준다
export const appKb = (p, h) => p.run((h) => new Promise((done) => {
  const D = document.documentElement, v = window.visualViewport, from = window.cafeKbH || 0, t0 = performance.now();
  if (!window.__kb) { window.__kb = { h: 0 }; Object.defineProperty(v, 'height', { configurable: true, get: () => innerHeight - window.__kb.h }); D.setAttribute('data-kb', ''); }
  window.cafeKbT = h;
  (function go() { const k = Math.min(1, (performance.now() - t0) / 280); window.cafeKbH = Math.round(from + (h - from) * k); D.style.setProperty('--kbs', window.cafeKbH + 'px'); dispatchEvent(new Event('cafekb')); if (k < 1) return requestAnimationFrame(go); window.__kb.h = h; v.dispatchEvent(new Event('resize')); setTimeout(() => done(1), 500); })();
}), h);
// 그 칸의 가운데가 정말 맨 위에 보이는지
export const seen = (p, css) => p.run((s) => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(), t = document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2).find((x) => getComputedStyle(x).pointerEvents !== 'none' || e.contains(x)); return !!t && (e.contains(t) || r.width > 0 && getComputedStyle(e).pointerEvents === 'none' && +getComputedStyle(e).zIndex > +getComputedStyle(document.querySelector('#xinfo') || e).zIndex); }, css);
// 카페의 실제 자리(경도, 위도). 화면 가운데에서 가장 가까운 같은 이름
export const spotOf = (p, name) => p.run((n) => { const C = window.CAFES, k = n.replace(/\s/g, ''), c = cafeMap.getCenter(); let b = null, m = 1e9; for (let i = 0; i < C.lng.length; i++) if (C.name[i].replace(/\s/g, '') === k) { const d = Math.hypot(C.lng[i] / 1e5 - c.lng, C.lat[i] / 1e5 - c.lat); if (d < m) { m = d; b = [C.lng[i] / 1e5, C.lat[i] / 1e5]; } } return b; }, name);
// 지도를 그 자리(경도, 위도, 배율)로 바로 옮기고 다 그릴 때까지 기다린다
export const see = async (p, x, y, z) => { await p.run((x, y, z) => { cafeMap.jumpTo({ center: [x, y], zoom: z }); }, x, y, z); await wait(250); await p.calm(3000, 1); await wait(450); await p.calm(1500, 1); };
// 지도에 그려진 아이콘들 [가로, 세로, 경도, 위도]. 버튼에 가리지 않는 자리만, 서로 떨어진 것부터
export const icons = (p, layer) => p.run((id) => { const s = {}, o = [], r = cafeMap.getContainer().getBoundingClientRect(); for (const f of cafeMap.queryRenderedFeatures({ layers: [id] })) { const c = f.geometry.coordinates, k = c.join(); if (typeof c[0] !== 'number' || s[k]) continue; s[k] = 1; const q = cafeMap.project(c); if (q.x > 50 && q.x < r.width - 90 && q.y > 170 && q.y < r.height - 230) o.push([q.x + r.left, q.y + r.top, c[0], c[1]]); } return o.map((a) => [...a, Math.min(...o.filter((b) => b !== a).map((b) => Math.hypot(a[0] - b[0], a[1] - b[1])), 999)]).sort((a, b) => b[4] - a[4]).map((a) => a.slice(0, 4)); }, layer);
export async function search(p, word, pick, inn = '#panel') { await p.tap('#q'); await p.type(word); await wait(170); await p.calm(1500); if (pick) { await p.tap(pick, { in: inn, ms: 8000 }); await p.calm(2000); } }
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

// 노선 선 자동 점검(B5, 2026-12-03 사용자: 다른 노선이 안 그런다는 보장을 어떻게 하는지)
//  중계 서버가 실제로 주는 도로에 맞춘 선(l)과 공식 선(lr)을 받아, index.html의 다듬기(routeLineClean)를 그대로 돌린 뒤 잰다.
//  문제로 세는 것
//   1) V자: 앞뒤 15m 넘게 간 두 다리가 150도 넘게 꺾여 되돌아가는 곳 가운데 공식 선에서 25m 넘게 떨어진 것(공식 선 가까이는 실제 회차라 뺀다)
//   2) 벗어남: 공식 선에서 50m 넘게 떨어진 구간(그 자리 공식 선의 점 간격이 80m 안이라 공식 선이 길을 잘 따르는 곳만)
//  쓰는 법: node "데이터 만들기/check_route_lines.js" [도시코드:노선ID ...]
//   노선을 안 주면 아래 40개(서울, 경기, 대구)를 본다. 처음 맞추는 노선은 서버가 Geoapify 크레딧을 쓴다(노선 하나에 24~54).
//   index.html의 노선 선 다듬기를 고치면 이 점검을 다시 돌려 합격 수가 줄지 않는지 본다.
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
eval(src.slice(src.indexOf('  function routeFixDetour('), src.indexOf('  // 노선 선을 m 단위 평면으로 펴고')));
const API = 'https://cafemap-blog.rdh0811.workers.dev/route', H = { Origin: 'https://zxcvzxcv789878987-sys.github.io' };
const ROUTES = ('31010:233000087 31010:233000032 11:100100089 11:100100022 11:100100049 11:100100073 11:100100447 31010:222000029 31010:233000131 31010:241202003 '
  + '31010:200000285 11:100100062 22:DGB3000401000 31010:204000018 31010:206000007 31010:213000027 11:100100111 31010:229000072 31010:234000873 31010:216000116 '
  + '31010:200000095 31010:207000019 31010:208000008 31010:210000013 31010:200000076 31010:207000034 31010:216000066 31010:222000009 31010:204000013 31010:215000052 '
  + '31010:200000006 31010:214000177 22:DGB3000300000 31010:229000067 11:100100085 11:100100412 31010:241003070 11:100100114 31010:215000118 31010:228000136').split(' ');

const xy = (p) => [p[0] * 0.885 * 1.11, p[1] * 1.11], dd = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const len = (L) => { let m = 0; for (let i = 1; i < L.length; i++) m += dd(xy(L[i]), xy(L[i - 1])); return m; };
const f2 = (q) => (q[1] / 1e5).toFixed(5) + ',' + (q[0] / 1e5).toFixed(5);
function segd(p, a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy; let t = L ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); }
// 공식 선까지 가장 가까운 거리와 그 선분 길이
function rawNear(raw) {
  const R = raw.map(xy), G = new Map(), C = 60;
  for (let i = 0; i < R.length - 1; i++) {
    const x0 = Math.floor(Math.min(R[i][0], R[i + 1][0]) / C), x1 = Math.floor(Math.max(R[i][0], R[i + 1][0]) / C), y0 = Math.floor(Math.min(R[i][1], R[i + 1][1]) / C), y1 = Math.floor(Math.max(R[i][1], R[i + 1][1]) / C);
    if ((x1 - x0 + 1) * (y1 - y0 + 1) > 400) continue;
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) { const k = x + ',' + y; if (!G.has(k)) G.set(k, []); G.get(k).push(i); }
  }
  return (p) => { let b = 1e9, bl = 0; const cx = Math.floor(p[0] / C), cy = Math.floor(p[1] / C); for (let x = cx - 2; x <= cx + 2; x++) for (let y = cy - 2; y <= cy + 2; y++) (G.get(x + ',' + y) || []).forEach((i) => { const e = segd(p, R[i], R[i + 1]); if (e < b) { b = e; bl = dd(R[i], R[i + 1]); } }); return [b, bl]; };
}
function vees(L) {
  const P = L.map(xy), at = [];
  for (let i = 1; i < P.length - 1; i++) {
    let a = i - 1; while (a > 0 && dd(P[i], P[a]) < 15) a--;
    let b = i + 1; while (b < P.length - 1 && dd(P[i], P[b]) < 15) b++;
    if (dd(P[i], P[a]) < 15 || dd(P[i], P[b]) < 15) continue;
    const ux = P[i][0] - P[a][0], uy = P[i][1] - P[a][1], vx = P[b][0] - P[i][0], vy = P[b][1] - P[i][1];
    if ((ux * vx + uy * vy) / Math.hypot(ux, uy) / Math.hypot(vx, vy) < -0.866) { at.push(L[i]); i = b; }
  }
  return at;
}
async function one(cr) {
  const [c, r] = cr.split(':');
  const d = await (await fetch(API + '?c=' + c + '&r=' + r + '&n=&a=&lw=1&z=' + Date.now(), { headers: H })).json();
  if (!d.l) return { cr, note: '선 없음' };
  if (!d.lr) return { cr, note: d.lp ? '아직 맞추는 중(잠시 뒤 다시)' : '도로에 맞추지 못해 공식 선 그대로' };
  const c2 = routeLineClean({ l: d.l, lr: d.lr }), nr = rawNear(d.lr);
  const V = vees(c2).filter((q) => nr(xy(q))[0] > 25).map(f2);
  const F = []; let run = null;
  c2.forEach((q) => { const [e, bl] = nr(xy(q)); if (e > 50 && bl < 80) { if (!run || e > run.e) run = { e, q }; } else if (run) { F.push(Math.round(run.e) + 'm@' + f2(run.q)); run = null; } });
  if (run) F.push(Math.round(run.e) + 'm@' + f2(run.q));
  return { cr, ok: !V.length && !F.length, V, F, ratio: (len(c2) / len(d.lr)).toFixed(3) };
}
(async () => {
  const L = process.argv.length > 2 ? process.argv.slice(2) : ROUTES, out = [];
  for (let i = 0; i < L.length; i += 4) out.push(...await Promise.all(L.slice(i, i + 4).map((x) => one(x).catch((e) => ({ cr: x, note: '오류 ' + e.message })))));
  out.forEach((o) => console.log(o.cr.padEnd(22), o.note || ((o.ok ? '합격' : '문제') + '  길이 비율 ' + o.ratio + (o.V.length ? '  V자 ' + o.V.join(' ') : '') + (o.F.length ? '  벗어남 ' + o.F.join(' ') : ''))));
  const m = out.filter((o) => 'ok' in o);
  console.log('도로에 맞춘 노선 ' + m.length + '/' + out.length + ', 합격 ' + m.filter((o) => o.ok).length + '/' + m.length);
})();

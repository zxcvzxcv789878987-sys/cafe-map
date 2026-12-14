// B337 켜는 속도(사용자 2026-12-14 "미리해"): 앱이 켤 때마다 하던 셈 두 가지를 자료를 만들 때 미리 해서 pre.js에 적는다.
//   1. 같은 건물 카페 묶기와 가까운 카페 밀어내기(index.html의 pileCalc)
//   2. 이름표가 같아 지도에서 하나만 두는 카페(index.html의 cidBuild로 고른 쪽이 아닌 카페)
// 셈은 index.html에서 그 함수를 그대로 잘라 와서 돌린다. 앱의 셈을 고쳐도 이 파일은 고칠 필요가 없고 결과가 앱과 똑같다.
// 앱은 pre.js의 지문(preFp)이 지금 cafes.js와 맞을 때만 쓰고, 안 맞으면 전처럼 켤 때 셈한다. 그래서 cafes.js를 바꾼 뒤에는 이것을 다시 돌려야 빨라진다.
//   3. 폐업 목록(removed.js)의 이름표마다 카페 번호(B346). removed.js에 이름표를 더한 뒤 이것을 다시 돌리지 않아도 앱은 새 이름표만 따로 찾는다(조금 느릴 뿐).
//   4. 지하철역 아이콘을 노선 위로 맞춘 자리(index.html의 stSnapAll, B357). subway.js나 landmarks.js를 다시 만든 뒤에도 이것을 돌린다.
//      돌리지 않으면 앱은 지문(stFp)이 달라 전처럼 켤 때 셈한다(조금 느릴 뿐).
// 사용법: node "데이터 만들기/pre_build.js" [cafes.js] [index.html] [pre.js] [removed.js]   (refresh.py가 카페 자료를 다 만든 뒤 부른다)
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const cafesPath = process.argv[2] || path.join(ROOT, 'cafes.js');
const htmlPath = process.argv[3] || path.join(ROOT, 'index.html');
const outPath = process.argv[4] || path.join(ROOT, 'pre.js');
const removedPath = process.argv[5] || path.join(ROOT, 'removed.js');
const html = fs.readFileSync(htmlPath, 'utf8');
// 두 칸 들여 쓴 "function 이름(" 부터 두 칸 들여 쓴 "}" 줄까지
function fn(name) {
  const a = html.indexOf('\n  function ' + name + '(');
  if (a < 0) throw new Error('index.html에 ' + name + ' 함수가 없다');
  const b = html.indexOf('\n  }\n', a);
  return html.slice(a + 1, b + 4);
}
function line(start) {
  const a = html.indexOf('\n' + start);
  if (a < 0) throw new Error('index.html에 이 줄이 없다: ' + start);
  return html.slice(a + 1, html.indexOf('\n', a + 1));
}
const code = [
  line('  function mercY('),
  line('  var sggSido = '),
  fn('preFp'), fn('pileCalc'), fn('cidBuild'),
  'var GAP = 14, pileOf = new Int32Array(N).fill(-1), mx = new Float64Array(N), my = new Float64Array(N), cidNum = null, idxNum = null;',
  'for (var i = 0; i < N; i++) { mx[i] = (D.lng[i] / 1e5 + 180) / 360; my[i] = mercY(D.lat[i] / 1e5); }',
  'var x0 = Float64Array.from(mx), y0 = Float64Array.from(my);',
  'pileCalc(); cidBuild();',
  'out = { fp: preFp(), pileOf: pileOf, mx: mx, my: my, x0: x0, y0: y0, cidNum: cidNum, idxNum: idxNum };'
].join('\n');
const vm1 = /var PRE = window\.CAFE_PRE, PRE_V = (\d+),/.exec(html);
if (!vm1) throw new Error('index.html에 PRE_V가 없다');
const src = fs.readFileSync(cafesPath, 'utf8');
const D = JSON.parse(src.slice(src.indexOf('{'), src.lastIndexOf('}') + 1));
const N = D.name.length;
const box = { D: D, N: N, Math: Math, Map: Map, Int32Array: Int32Array, Float64Array: Float64Array, String: String, out: null };
vm.runInNewContext(code, box);
const o = box.out;
// 묶음: 맨 앞 번호마다 같이 묶인 번호들
const groups = new Map();
for (let i = 0; i < N; i++) { const f = o.pileOf[i]; if (f >= 0 && f !== i) { if (!groups.has(f)) groups.set(f, [f]); groups.get(f).push(i); } }
const pile = Array.from(groups.values()).sort((a, b) => a[0] - b[0]);
// 옮긴 자리: 묶음에 딸린 카페(맨 앞 카페 자리를 따른다)를 뺀 나머지 가운데 자리가 바뀐 카페
const mv = [];
for (let i = 0; i < N; i++) {
  const f = o.pileOf[i]; if (f >= 0 && f !== i) continue;
  if (o.mx[i] !== o.x0[i] || o.my[i] !== o.y0[i]) mv.push(i, Math.round((o.mx[i] - o.x0[i]) / 1e-13), Math.round((o.my[i] - o.y0[i]) / 1e-13));
}
// 폐업 목록의 이름표 → 카페 번호(앱의 cidAt과 같은 셈, 자료에 없으면 -1)
const rm = {};
const rsrc = fs.readFileSync(removedPath, 'utf8'), rlist = rsrc.slice(rsrc.indexOf('['), rsrc.lastIndexOf(']') + 1);
for (const m of rlist.matchAll(/'([0-9a-z]+)'/g)) { const k = m[1], n = parseInt(k, 36), j = n.toString(36) === k ? o.idxNum.get(n) : undefined; rm[k] = j === undefined ? -1 : j; }
const dup = [];
for (let j = 0; j < N; j++) if (o.idxNum.get(o.cidNum[j]) !== j) dup.push(j);
// 앱이 읽는 것과 같은 방법으로 되살려 셈과 견준다(어긋나면 멈춘다)
const rx = Float64Array.from(o.x0), ry = Float64Array.from(o.y0), rp = new Int32Array(N).fill(-1);
for (let k = 0; k < mv.length; k += 3) { const j = mv[k]; rx[j] += mv[k + 1] * 1e-13; ry[j] += mv[k + 2] * 1e-13; }
for (const q of pile) { const f = q[0]; rp[f] = f; for (let j = 1; j < q.length; j++) { rp[q[j]] = f; rx[q[j]] = rx[f]; ry[q[j]] = ry[f]; } }
let worst = 0;
for (let i = 0; i < N; i++) {
  if (rp[i] !== o.pileOf[i]) throw new Error('묶음이 어긋남: ' + i);
  worst = Math.max(worst, Math.abs(rx[i] - o.mx[i]), Math.abs(ry[i] - o.my[i]));
}
if (worst > 1e-12) throw new Error('자리가 어긋남: ' + worst);
// 적을 때는 번호를 앞 번호와의 차로 줄인다(앱이 같은 방법으로 되읽는다)
let pf = 0, mf = 0;
const pileD = pile.map(q => { const r = [q[0] - pf]; pf = q[0]; for (let j = 1; j < q.length; j++) r.push(q[j] - q[j - 1]); return r; });
const mvD = []; for (let k = 0; k < mv.length; k += 3) { mvD.push(mv[k] - mf, mv[k + 1], mv[k + 2]); mf = mv[k]; }
// 지하철역 아이콘 자리: 앱과 같은 함수로 셈해서, 역 좌표에서 옮긴 만큼을 1e-9도 단위 정수로 적는다(옮기지 않은 역은 0)
const win = {};
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'subway.js'), 'utf8') + '\n' + fs.readFileSync(path.join(ROOT, 'landmarks.js'), 'utf8'), { window: win });
const stBox = { SUBWAY: win.SUBWAY, LM: win.LANDMARKS, out: null };
vm.runInNewContext(['var window = {}, stSnapAt = null;', line('  function dec('), line('  function stHex('), fn('stFp'), fn('stSnapAll'), 'out = { at: stSnapAll(), fp: stFp() };'].join('\n'), stBox);
const stAt = stBox.out.at.map((q, k) => q[2] < 0 ? 0 : [Math.round((q[0] - win.SUBWAY[k][0] / 1e5) * 1e9), Math.round((q[1] - win.SUBWAY[k][1] / 1e5) * 1e9), Math.round(q[2] * 10)]);
let stWorst = 0;
stAt.forEach((q, k) => { const a = win.SUBWAY[k], z = stBox.out.at[k], d = q ? [a[0] / 1e5 + q[0] / 1e9, a[1] / 1e5 + q[1] / 1e9] : [a[0] / 1e5, a[1] / 1e5]; if (!q && z[2] >= 0) throw new Error('역 자리가 어긋남: ' + k); stWorst = Math.max(stWorst, Math.abs(d[0] - z[0]), Math.abs(d[1] - z[1])); });
if (stWorst > 1e-8) throw new Error('역 자리가 어긋남: ' + stWorst);
const body = JSON.stringify({ v: +vm1[1], n: N, fp: o.fp, mv: mvD, pile: pileD, dup: dup, rm: rm, st: { fp: stBox.out.fp, at: stAt } });
fs.writeFileSync(outPath, '// 앱이 켤 때 하던 셈을 미리 해 둔 것(B337). 데이터 만들기/pre_build.js가 cafes.js와 index.html로 만든다. 손으로 고치지 않는다.\nwindow.CAFE_PRE=' + body + ';\n');
console.log('pre.js: 카페 ' + N + '곳, 묶음 ' + pile.length + '개, 옮긴 자리 ' + mv.length / 3 + '곳, 겹친 카페 ' + dup.length + '곳, 폐업 목록 ' + Object.keys(rm).length + '개(자료에 없음 ' + Object.values(rm).filter(j => j < 0).length + '), 가장 큰 자리 차이 ' + worst.toExponential(1) + ', 옮긴 역 ' + stAt.filter(q => q).length + '곳(가장 큰 차이 ' + stWorst.toExponential(1) + '), ' + Math.round(body.length / 1024) + 'KB');

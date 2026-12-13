// 중계 서버의 지하철 방면 나누기 표(B311). 카페지도-서버/src/subway_side.js를 만든다(손으로 고치지 않는다).
//  subway.js(역 이름)와 subway_lines.js(노선의 역 순서와 이웃 역)에서 노선마다 역 이름, 순번, 이웃한 역 짝만 뽑는다.
//  2호선은 고리라 방면을 이것으로 가르지 않는다(서버가 내선, 외선으로 따로 나눈다).
//  다시 만들기: node "데이터 만들기/subway_side_build.js" (subway_lines.js를 새로 만든 뒤)
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const w = {};
new Function('window', fs.readFileSync(path.join(root, 'subway.js'), 'utf8') + ';' + fs.readFileSync(path.join(root, 'subway_lines.js'), 'utf8'))(w);
const nk = (s) => String(s || '').replace(/\(.*?\)/g, '').replace(/역$/, '').replace(/\s/g, '');
const out = {};
for (const [line, R] of Object.entries(w.SUBWAY_LINES)) {
  if (line === '2호선') continue;
  out[line] = { n: R.n.map(([si]) => nk(w.SUBWAY[si][2])), o: R.n.map(([, o]) => o), e: R.e || [] };
}
const head = '// 지하철 방면 나누기 표(B311). 데이터 만들기/subway_side_build.js가 만든다(손으로 고치지 않는다).\n' +
  '//  노선마다 n: 역 이름(괄호와 끝의 역 뺌), o: 레일포털 순번, e: 이웃한 역 짝(n의 순번).\n';
fs.writeFileSync(path.join(root, '카페지도-서버', 'src', 'subway_side.js'), head + 'export const SIDE = ' + JSON.stringify(out) + ';\n');
console.log('lines', Object.keys(out).length);

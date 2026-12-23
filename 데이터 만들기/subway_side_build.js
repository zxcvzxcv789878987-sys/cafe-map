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
  if (R.o) out[line].w = R.o;   // B896 한쪽으로만 다니는 짝(6호선 응암 순환)
}
// B914(2026-12-23) TAGO 시간표가 종착역 이름을 비우고 번호만 주는 노선: 번호 끝 세 자리 → 역 이름.
//  운영 회사가 둘인 노선에서 남의 회사 역이 종착이면 앞자리를 제 회사 것으로 적어(4호선 진접 MTRNU4405를 MTRS14405로) TAGO가 이름을 못 찾는다. 끝 세 자리는 맞다.
//  이름이 비는 것은 늘 남의 회사 역이므로, 코레일과 인천교통공사 쪽 표에서만 번호가 오는 3호선과 7호선은 서울교통공사 역만 넣는다. 한 노선에 같은 세 자리가 둘이면 멈춘다.
const ends = {}, only = { '3호선': 'MTRS13', '7호선': 'MTRS17' };
for (const line of ['3호선', '4호선', '7호선', '8호선', '서해선']) {
  const m = (ends[line] = {});
  w.SUBWAY.forEach((st) => st[3].forEach((L) => { if (L[0] === line) L[2].split(',').filter((id) => id && id.startsWith(only[line] || '')).forEach((id) => {
    const k = id.slice(-3), nm = st[2].replace(/\(.*?\)/g, '').trim(), two = line === '7호선' && k === '738';   // 7호선 이수는 앱에 이수와 총신대입구 두 이름으로 있다
    if (m[k] && m[k] !== nm && !two) throw new Error(line + ' ' + k + ' ' + m[k] + ' ' + nm);
    m[k] = two ? '이수' : nm;
  }); }));
}
const head = '// 지하철 방면 나누기 표(B311). 데이터 만들기/subway_side_build.js가 만든다(손으로 고치지 않는다).\n' +
  '//  노선마다 n: 역 이름(괄호와 끝의 역 뺌), o: 레일포털 순번, e: 이웃한 역 짝(n의 순번), w: 한쪽으로만 다니는 짝(앞 역, 다음 역).\n';
fs.writeFileSync(path.join(root, '카페지도-서버', 'src', 'subway_side.js'), head + 'export const SIDE = ' + JSON.stringify(out) + ';\n' +
  '// 종착역 번호 끝 세 자리 → 역 이름(TAGO가 이름을 비우는 노선만, B914).\nexport const ENDS = ' + JSON.stringify(ends) + ';\n');
console.log('lines', Object.keys(out).length);

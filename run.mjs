import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, statSync } from 'node:fs';
const copy = (a, b) => { mkdirSync(b, { recursive: true }); for (const x of readdirSync(a)) statSync(a + '/' + x).isDirectory() ? copy(a + '/' + x, b + '/' + x) : writeFileSync(b + '/' + x, readFileSync(a + '/' + x)); };   // cpSync는 윈도우에서 한글 길을 만나면 말없이 꺼진다
import { spawnSync } from 'node:child_process';
const k = +process.argv[2], { args, n } = JSON.parse(readFileSync('job.json', 'utf8')), P = '점검/점검.mjs'; let s = readFileSync(P, 'utf8');
if (n > 1) {
  const put = (a, b) => { if (s.split(a).length !== 2) throw new Error('점검.mjs에서 나눌 자리를 찾지 못함: ' + a); s = s.replace(a, () => b); };
  put('const net = new Net({', 'todo = __mine(todo);\nconst net = new Net({'); put('todo = await revive();', 'todo = __mine(await revive());');
  s += '\nfunction __mine(l) { const w = (g) => g.run.reduce((t, c) => t + (c.o.길이 || 15000), 5000), box = Array.from({ length: ' + n + ' }, () => ({ t: 0, l: [] })); for (const g of l.slice().sort((a, b) => w(b) - w(a))) { const b = box.reduce((x, y) => y.t < x.t ? y : x); b.t += w(g); b.l.push(g); } return box[' + k + '].l; }\n';
  writeFileSync(P, s);
}
// 막 켠 서버는 크롬이 지도를 처음 그리는 데 30초를 넘겨, 첫 화면들이 앱 탓이 아닌데 실패한다. 앱을 한 번 열어 데운 뒤에 보기 시작하고, 그 결과는 버린다
const swap = (f, a, b) => { const t = readFileSync(f, 'utf8'); if (!t.includes(a)) throw new Error(f + '에서 고칠 자리를 찾지 못함: ' + a); writeFileSync(f, t.split(a).join(b)); };
swap('점검/틀/화면.mjs', "25000, '앱이 켜지지 않음'", "90000, '앱이 켜지지 않음'"); swap('점검/틀/크롬.mjs', 'sessionId, ms = 30000', 'sessionId, ms = 90000');
swap(P, 'chrome = await openChrome({});', 'chrome = await openChrome({}); await __warm();');
writeFileSync(P, readFileSync(P, 'utf8') + "\nasync function __warm() { const t = Date.now(), g = groups.find((g) => g.checks.some((c) => c[1] === '지도가 켜지고 카페가 보임')) || groups[0], c = g.checks[0]; await runGroup({ ...g, over: null, run: [{ id: c[0], name: c[1], fn: c[2], o: { ...(c[3] || {}), 길이: 90000 } }] }).catch(() => {}); res.length = 0; say('데우기 ' + sec(t) + '초. 여기까지는 결과에 넣지 않습니다'); }\n");
// 저장소를 받을 때 파일 내용은 빠져 있어, 앱이 찾을 때마다 하나씩 받느라 몇 초씩 멈춘다. 앱이 쓰는 파일을 먼저 한꺼번에 받아 둔다. 지도 조각은 많아서 멀리서 본 것과 수도권만
{ const t = Date.now(), X = (lo, z) => Math.floor((lo + 180) / 360 * 2 ** z), Y = (la, z) => Math.floor((1 - Math.asinh(Math.tan(la * Math.PI / 180)) / Math.PI) / 2 * 2 ** z);
  const near = (p) => { const [, z, x, y] = p.split(/[/.]/).map(Number); return z < 9 || x >= X(126.4, z) && x <= X(127.6, z) && y >= Y(37.8, z) && y <= Y(37.1, z); };
  const l = spawnSync('git', ['ls-tree', '-r', '-z', 'HEAD^'], { encoding: 'utf8', maxBuffer: 1e8 }).stdout.split('\0').map((x) => x.split('\t')).filter(([, p]) => p && !/^(점검|데이터 만들기|test)\//.test(p) && (!p.startsWith('vt/') || near(p))).map(([a]) => a.split(' ')[2]);
  const r = spawnSync('git', ['-c', 'fetch.negotiationAlgorithm=noop', 'fetch', 'origin', '--no-tags', '--no-write-fetch-head', '--recurse-submodules=no', '--filter=blob:none', '--stdin'], { input: [...new Set(l)].join('\n') + '\n', encoding: 'utf8', maxBuffer: 1e8 });
  console.log('파일 ' + l.length + '개를 먼저 받음 ' + ((Date.now() - t) / 1000).toFixed(1) + '초' + (r.status ? ' 실패 ' + String(r.stderr).slice(-300) : '')); }
const r = spawnSync(process.execPath, [P, ...args], { encoding: 'utf8', maxBuffer: 1e8 }), t = (r.stdout || '') + (r.stderr || '');
console.log(t); mkdirSync('out', { recursive: true }); writeFileSync('out/log.txt', t); writeFileSync('out/code.txt', String(r.status)); if (existsSync('점검/결과')) copy('점검/결과', 'out/r');

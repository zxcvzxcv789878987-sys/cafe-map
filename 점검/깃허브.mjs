#!/usr/bin/env node
// 공통 점검을 깃허브 서버에서 돌린다(사용자 2026-12-23 "브라우저 최대 몇개사용하고 더쓸수 있는방법없어?"). 이 컴퓨터의 크롬 자리와 메모리를 쓰지 않는다.
//   node 점검/깃허브.mjs 3번 고친/index.html              빠른 점검
//   node 점검/깃허브.mjs 3번 고친/index.html 전체          모두
//   node 점검/깃허브.mjs 3번 고친/index.html 고르기=B738,찜
//   node 점검/깃허브.mjs 3번 고친/index.html 되살리기 고르기=B900
// 적는 말은 점검.mjs와 같다. 나눔=6이면 서버 여섯 대가 나눠 본다.
// 지금 이 컴퓨터의 점검 폴더와 고친 파일을 저장소의 잠깐 쓰는 가지(check/…)에 올려 돌리고, 끝나면 가지를 지운다. main은 건드리지 않아 앱에는 반영되지 않는다.
// 저장소가 공개라 올린 파일은 누구나 볼 수 있다. 열쇠나 개인 정보가 든 파일은 주지 않는다.
import { readFileSync, existsSync, readdirSync, statSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, dirname, basename, resolve, relative } from 'node:path';
import { tmpdir, userInfo } from 'node:os';
import { fileURLToPath } from 'node:url';
import { undone, catchUp } from './틀/옛사본.mjs';
const HERE = dirname(fileURLToPath(import.meta.url)), REPO = join(HERE, '..'), T0 = Date.now(), sec = () => Math.round((Date.now() - T0) / 1000);
const copy = (a, b) => { mkdirSync(b, { recursive: true }); for (const x of readdirSync(a)) statSync(join(a, x)).isDirectory() ? copy(join(a, x), join(b, x)) : writeFileSync(join(b, x), readFileSync(join(a, x))); };   // cpSync는 윈도우에서 한글 길을 만나면 말없이 꺼질 수 있다
const say = (...a) => console.log(...a), wait = (ms) => new Promise((r) => setTimeout(r, ms)), OPT = /^(고르기|몇|시각|그대로|되돌림|나눔)=/, WORD = ['전체', '되살리기', '초안'];
const die = (m) => { say('점검을 하지 못했습니다: ' + m); process.exit(2); };
const args = process.argv.slice(2), room = args.find((a) => /^\d번$/.test(a)); if (!room) die('방 이름을 적어 주십시오. 예: node 점검/깃허브.mjs 3번 고친/index.html');
const opt = Object.fromEntries(args.filter((a) => OPT.test(a)).map((a) => [a.split('=')[0], a.slice(a.indexOf('=') + 1)]));
const run = (cmd, a, o = {}) => spawnSync(cmd, a, { encoding: 'utf8', windowsHide: true, maxBuffer: 5e8, ...o });
// 깃허브에는 gh의 로그인으로 올린다. 시키는 파일(.github/workflows)을 올리려면 gh에 workflow 권한이 있어야 한다
const git = (...a) => run('git', ['-C', REPO, ...(a[0] === 'push' ? ['-c', 'credential.helper=', '-c', 'credential.helper=!gh auth git-credential'] : []), ...a]);
const must = (r, what) => { if (r.status !== 0) die(what + ': ' + String(r.stderr || r.error || '').trim().split('\n').slice(-3).join(' ')); return r.stdout.trim(); };

// 고친 파일
const files = [];
for (const a of args) {
  if (a === room || WORD.includes(a) || OPT.test(a)) continue;
  const m = /^([\w./-]+\.\w+)=(.+)$/.exec(a), f = resolve(m ? m[2] : a); if (!existsSync(f)) die('파일이 없습니다 ' + f);
  files.push({ as: m ? m[1] : /\.html?$/i.test(f) ? 'index.html' : basename(f), buf: readFileSync(f) });
}
const KEY = /AIza[0-9A-Za-z_-]{35}|serviceKey=[0-9A-Za-z%+/]{30}|-----BEGIN [A-Z ]*PRIVATE KEY|gh[pousr]_[0-9A-Za-z]{30}|sk-[0-9A-Za-z_-]{30}/g;
must(git('fetch', '-q', 'origin', 'main'), 'origin/main을 받지 못함'); const ref = must(git('rev-parse', opt.그대로 || 'origin/main'), '바탕을 읽지 못함'); if (!opt.그대로) catchUp(git, ref, HERE);
for (const f of files) { const old = new Set(git('show', ref + ':' + f.as).stdout.match(KEY) || []), k = (f.buf.toString('utf8').match(KEY) || []).filter((x) => !old.has(x)); if (k.length) die(f.as + '에 저장소에 없던 열쇠처럼 보이는 글자가 ' + k.length + '개 있어 올리지 않았습니다'); }

// 옛 사본인지는 커밋 기록이 있는 이 컴퓨터에서 먼저 본다. 글자 틀림과 묻힌 코드는 서버에서 점검.mjs가 본다
if (!opt.그대로) { let no = 0; const k = (opt.되돌림 || '').split(',').filter(Boolean); for (const f of files) { const u = undone(git, ref, f.as, f.buf.toString('utf8')), b = u.back.filter((x) => !k.some((y) => y.startsWith(x.h))); no += b.length;
  for (const x of b.slice(0, 6)) say('실패 옛 사본: ' + f.as + '이(가) 커밋 ' + x.h + ' "' + x.say + '"을 되돌립니다. 예: ' + x.eg);
  for (const x of u.gone.slice(0, 4)) say('알림 ' + f.as + '에 커밋 ' + x.h + ' "' + x.say + '"이 넣은 줄 ' + x.add + '개가 하나도 없습니다'); }
  if (no) { say('실패. 최신 파일에 고친 것만 다시 넣어 주십시오. 일부러 되돌린 것이면 되돌림=<커밋 앞 8자>를 붙여 주십시오'); process.exit(1); } }

// 서버에서 도는 것. 묶음을 무게대로 나눠 제 몫만 본다
const N = Math.max(1, Math.min(8, +opt.나눔 || (args.includes('전체') ? 8 : opt.고르기 || args.includes('초안') ? 1 : 4)));
const INSIDE = `import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, statSync } from 'node:fs';
const copy = (a, b) => { mkdirSync(b, { recursive: true }); for (const x of readdirSync(a)) statSync(a + '/' + x).isDirectory() ? copy(a + '/' + x, b + '/' + x) : writeFileSync(b + '/' + x, readFileSync(a + '/' + x)); };   // cpSync는 윈도우에서 한글 길을 만나면 말없이 꺼진다
import { spawnSync } from 'node:child_process';
const k = +process.argv[2], { args, n } = JSON.parse(readFileSync('job.json', 'utf8')), P = '점검/점검.mjs'; let s = readFileSync(P, 'utf8');
if (n > 1) {
  const put = (a, b) => { if (s.split(a).length !== 2) throw new Error('점검.mjs에서 나눌 자리를 찾지 못함: ' + a); s = s.replace(a, () => b); };
  put('const net = new Net({', 'todo = __mine(todo);\\nconst net = new Net({'); put('todo = await revive();', 'todo = __mine(await revive());');
  s += '\\nfunction __mine(l) { const w = (g) => g.run.reduce((t, c) => t + (c.o.길이 || 15000), 5000), box = Array.from({ length: ' + n + ' }, () => ({ t: 0, l: [] })); for (const g of l.slice().sort((a, b) => w(b) - w(a))) { const b = box.reduce((x, y) => y.t < x.t ? y : x); b.t += w(g); b.l.push(g); } return box[' + k + '].l; }\\n';
  writeFileSync(P, s);
}
// 막 켠 서버는 크롬이 지도를 처음 그리는 데 30초를 넘겨, 첫 화면들이 앱 탓이 아닌데 실패한다. 앱을 한 번 열어 데운 뒤에 보기 시작하고, 그 결과는 버린다
const swap = (f, a, b) => { const t = readFileSync(f, 'utf8'); if (!t.includes(a)) throw new Error(f + '에서 고칠 자리를 찾지 못함: ' + a); writeFileSync(f, t.split(a).join(b)); };
swap('점검/틀/화면.mjs', "25000, '앱이 켜지지 않음'", "90000, '앱이 켜지지 않음'"); swap('점검/틀/크롬.mjs', 'sessionId, ms = 30000', 'sessionId, ms = 90000');
swap(P, 'chrome = await openChrome({});', 'chrome = await openChrome({}); await __warm();');
writeFileSync(P, readFileSync(P, 'utf8') + "\\nasync function __warm() { const t = Date.now(), g = groups.find((g) => g.checks.some((c) => c[1] === '지도가 켜지고 카페가 보임')) || groups[0], c = g.checks[0]; await runGroup({ ...g, over: null, run: [{ id: c[0], name: c[1], fn: c[2], o: { ...(c[3] || {}), 길이: 90000 } }] }).catch(() => {}); res.length = 0; say('데우기 ' + sec(t) + '초. 여기까지는 결과에 넣지 않습니다'); }\\n");
// 저장소를 받을 때 파일 내용은 빠져 있어, 앱이 찾을 때마다 하나씩 받느라 몇 초씩 멈춘다. 앱이 쓰는 파일을 먼저 한꺼번에 받아 둔다. 지도 조각은 많아서 멀리서 본 것과 수도권만
{ const t = Date.now(), X = (lo, z) => Math.floor((lo + 180) / 360 * 2 ** z), Y = (la, z) => Math.floor((1 - Math.asinh(Math.tan(la * Math.PI / 180)) / Math.PI) / 2 * 2 ** z);
  const near = (p) => { const [, z, x, y] = p.split(/[/.]/).map(Number); return z < 9 || x >= X(126.4, z) && x <= X(127.6, z) && y >= Y(37.8, z) && y <= Y(37.1, z); };
  const l = spawnSync('git', ['ls-tree', '-r', '-z', 'HEAD^'], { encoding: 'utf8', maxBuffer: 1e8 }).stdout.split('\\0').map((x) => x.split('\\t')).filter(([, p]) => p && !/^(점검|데이터 만들기|test)\\//.test(p) && (!p.startsWith('vt/') || near(p))).map(([a]) => a.split(' ')[2]);
  const r = spawnSync('git', ['-c', 'fetch.negotiationAlgorithm=noop', 'fetch', 'origin', '--no-tags', '--no-write-fetch-head', '--recurse-submodules=no', '--filter=blob:none', '--stdin'], { input: [...new Set(l)].join('\\n') + '\\n', encoding: 'utf8', maxBuffer: 1e8 });
  console.log('파일 ' + l.length + '개를 먼저 받음 ' + ((Date.now() - t) / 1000).toFixed(1) + '초' + (r.status ? ' 실패 ' + String(r.stderr).slice(-300) : '')); }
const r = spawnSync(process.execPath, [P, ...args], { encoding: 'utf8', maxBuffer: 1e8 }), t = (r.stdout || '') + (r.stderr || '');
console.log(t); mkdirSync('out', { recursive: true }); writeFileSync('out/log.txt', t); writeFileSync('out/code.txt', String(r.status)); if (existsSync('점검/결과')) copy('점검/결과', 'out/r');
`;
const YML = `name: check
on: push
permissions:
  contents: read
jobs:
  check:
    runs-on: windows-latest
    timeout-minutes: 25
    strategy:
      fail-fast: false
      matrix:
        k: [${Array.from({ length: N }, (_, i) => i).join(', ')}]
    steps:
      - uses: actions/checkout@v7
        with:
          fetch-depth: 2
          persist-credentials: false
          sparse-checkout: |
            점검
            fixed
      - run: node run.mjs \${{ matrix.k }}
      - uses: actions/upload-artifact@v7
        if: always()
        with:
          name: r\${{ matrix.k }}
          path: out
          retention-days: 1
`;
const pass = args.filter((a) => a === room || WORD.includes(a) || /^(고르기|시각)=/.test(a)).concat('그대로=' + ref, '몇=' + (opt.몇 || (args.includes('전체') ? 1 : 2)), files.map((f) => f.as + '=fixed/' + f.as));
const tree = [['.github/workflows/check.yml', YML], ['run.mjs', INSIDE], ['.gitattributes', '* -text\n'], ['job.json', JSON.stringify({ args: pass.flat(), n: N })], ...files.map((f) => ['fixed/' + f.as, f.buf])];
const walk = (d) => { for (const x of readdirSync(d)) { const p = join(d, x); if (statSync(p).isDirectory()) walk(p); else tree.push(['점검/' + relative(HERE, p).replace(/\\/g, '/'), readFileSync(p)]); } };
for (const d of ['틀', '목록', '예시', '밖']) walk(join(HERE, d)); for (const f of ['점검.mjs', '되살리기.mjs']) tree.push(['점검/' + f, readFileSync(join(HERE, f))]);
// 공개 저장소라 이 컴퓨터의 경로, 사용자 이름, 메일, 열쇠가 든 것은 올리지 않는다. 저장소에 아직 없는 점검 줄 파일이면 그 파일만 빼고, 나머지는 멈춘다
{ const has = new Set(git('-c', 'core.quotepath=false', 'ls-tree', '-r', '--name-only', '-z', ref, '--', '점검').stdout.split('\0')), me = userInfo().username, mail = git('config', 'user.email').stdout.trim();
  const priv = (t) => /[A-Za-z]:[\\/]+Users[\\/]/i.test(t) ? '이 컴퓨터의 경로' : me && t.includes(me) ? '사용자 이름' : mail && t.includes(mail) ? '메일 주소' : null;
  for (let i = tree.length; i--;) { const [p, b] = tree[i]; if (/^점검\/밖\/|\.(woff2|png|webp|jpg)$/.test(p)) continue; const t = b.toString('utf8'), old = p.startsWith('fixed/') ? git('show', ref + ':' + p.slice(6)).stdout : '', w = priv(t) && !(old && priv(old)) ? priv(t) : p.startsWith('점검/') && t.match(KEY) ? '열쇠처럼 보이는 글자' : null; if (!w) continue;
    if (p.startsWith('점검/목록/') && !has.has(p)) { say('뺌 ' + p + ': ' + w + '이(가) 들어 있어 올리지 않습니다. 이 파일의 줄은 돌지 않습니다'); tree.splice(i, 1); } else die(p + '에 ' + w + '이(가) 들어 있어 올리지 않았습니다'); } }

// 작업 폴더와 스테이지를 건드리지 않고 커밋을 만들어 올린다
const tmp = join(tmpdir(), 'cafemap-check-gh', process.pid + '_' + Date.now().toString(36)); mkdirSync(tmp, { recursive: true });
const env = { ...process.env, GIT_INDEX_FILE: join(tmp, 'index') }, br = 'check/r' + room[0] + '-' + Date.now().toString(36);
const rows = tree.map(([p, b]) => '100644 ' + must(run('git', ['-C', REPO, 'hash-object', '-w', '--stdin'], { input: b }), p) + '\t' + p + '\0').join('');
must(run('git', ['-C', REPO, 'update-index', '-z', '--index-info'], { env, input: rows }), '묶기'); const tr = must(run('git', ['-C', REPO, 'write-tree'], { env }), '묶기');
const co = must(git('commit-tree', tr, '-p', ref, '-m', 'check ' + room[0]), '커밋');
let up = false, id = 0, over = false;
const tidy = () => { if (id && !over) run('gh', ['run', 'cancel', String(id)], { cwd: REPO }); if (up) { up = false; git('push', '-q', '--no-verify', 'origin', ':refs/heads/' + br); } rmSync(tmp, { recursive: true, force: true }); };
process.on('exit', tidy); for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, () => process.exit(2));
{ const r = git('push', '-q', 'origin', co + ':refs/heads/' + br); if (/`?workflow`? scope/.test(r.stderr)) die('gh에 workflow 권한이 없습니다. 사용자가 gh auth refresh -h github.com -s workflow를 한 번 해야 합니다'); must(r, '깃허브에 올리지 못함'); } up = true;
say('깃허브 서버 ' + N + '대에서 돌립니다. 바탕 ' + ref.slice(0, 8));

const gh = (...a) => run('gh', a, { cwd: REPO }), json = (r) => { try { return JSON.parse(r.stdout); } catch { return null; } };
// 여러 방이 함께 쓰는 깃허브의 조회 한도(한 시간 5,000번)를 아낀다. 앞 답과 같으면 304가 오고, 그것은 한도에 들지 않는다
let tag = '', full = false;
for (let t = 0; ; t++) {
  await wait(t < 4 ? 5000 : 10000); const r = gh('api', '-i', ...(tag ? ['-H', 'If-None-Match: ' + tag] : []), 'repos/{owner}/{repo}/actions/runs?branch=' + br + '&per_page=1'), o = r.stdout || '', j = json({ stdout: o.slice(o.search(/\r?\n\r?\n/)) });
  if (j && j.workflow_runs) { tag = (/^etag: *(.+?)\r?$/im.exec(o) || [])[1] || ''; const x = j.workflow_runs[0]; if (x) { id = x.id; if (x.status === 'completed') { over = true; break; } } }
  if (/rate limit/i.test(o + r.stderr)) { if (!full) say('깃허브의 한 시간 조회 한도가 찼습니다. 풀릴 때까지 기다립니다'); full = true; await wait(50000); }
  if (!id && !full && sec() > 180) die('3분이 지나도 깃허브가 시작하지 않습니다'); if (sec() > (full ? 5400 : 1800)) die((full ? 90 : 30) + '분이 지나 멈춥니다');
}
const dir = join(HERE, '결과', new Date(Date.now() + 324e5).toISOString().slice(5, 19).replace(/[-:]/g, '').replace('T', '_') + '_' + room + '_깃허브'); mkdirSync(dir, { recursive: true });
gh('run', 'download', String(id), '-D', join(tmp, 'd'));
let bad = 0; const sum = { ok: 0, no: [], some: [], miss: [], skip: 0 };
for (let k = 0; k < N; k++) {
  const d = join(tmp, 'd', 'r' + k), one = join(tmp, 'd'), at = existsSync(d) ? d : N === 1 && existsSync(join(one, 'log.txt')) ? one : null;
  if (!at || !existsSync(join(at, 'log.txt'))) { bad = 2; say('서버 ' + (k + 1) + '의 결과를 받지 못했습니다'); continue; }
  const log = readFileSync(join(at, 'log.txt'), 'utf8'), code = +readFileSync(join(at, 'code.txt'), 'utf8'); writeFileSync(join(dir, '기록_' + (k + 1) + '.txt'), log); bad = Math.max(bad, code || 0);
  let seen = false; if (existsSync(join(at, 'r'))) for (const r of readdirSync(join(at, 'r'))) { copy(join(at, 'r', r), join(dir, String(k + 1))); const j = json({ stdout: existsSync(join(at, 'r', r, '결과.json')) ? readFileSync(join(at, 'r', r, '결과.json'), 'utf8') : '' }); if (!j) continue; seen = true;
    for (const x of j.res) if (j.rev) x.why ? sum.ok++ : sum.miss.push(x.g); else if (x.skip) sum.skip++; else if (x.why) sum.no.push(x); else { sum.ok++; if (x.first) sum.some.push(x); }
    for (const x of j.lost || []) if (!sum.miss.includes(x)) sum.miss.push(x); }
  if (!seen) { bad = Math.max(bad, 2); say('서버 ' + (k + 1) + '의 기록 끝\n' + log.trim().split('\n').slice(-8).join('\n')); }
}
for (const x of sum.no) say('실패 ' + [x.id, x.name].filter(Boolean).join(' ') + '\n     ' + x.why);
for (const x of sum.some) say('가끔 실패(다시 하니 통과) ' + [x.id, x.name].filter(Boolean).join(' ') + '\n     ' + String(x.first).slice(0, 200));
if (sum.miss.length) say('못 잡았거나 자리를 못 찾은 것: ' + sum.miss.join(', '));
say((bad ? '실패' : '통과') + '. ' + (args.includes('되살리기') ? '잡음 ' + sum.ok + ', 못 잡음 ' + sum.miss.length : '통과 ' + sum.ok + ', 실패 ' + sum.no.length + (sum.skip ? ', 못 봄 ' + sum.skip : '') + (sum.some.length ? ', 가끔 실패 ' + sum.some.length : '')) + ', 모두 ' + sec() + '초. 캡처와 기록은 ' + dir);
process.exit(bad);

#!/usr/bin/env node
// 올리기 전 공통 점검(B847). 쓰는 법은 읽어 보기.md
//   node 점검/점검.mjs 3번 고친/index.html           빠른 점검
//   node 점검/점검.mjs 3번 고친/index.html 전체       모두
//   node 점검/점검.mjs 3번                            지금 올라가 있는 판
//   node 점검/점검.mjs 3번 고친/index.html 고르기=B738,찜
import { readFileSync, existsSync, readdirSync, rmSync, mkdirSync, writeFileSync, statSync } from 'node:fs';
import { spawnSync, spawn } from 'node:child_process';
import { join, dirname, basename, resolve } from 'node:path';
import { freemem } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import vm from 'node:vm';
import { Net } from './틀/서버.mjs';
import { openChrome, sweep, TMP } from './틀/크롬.mjs';
import { Phone, Fail, wait } from './틀/화면.mjs';
import { undone, catchUp, srcOf, notSrc } from './틀/옛사본.mjs';
import { textCheck } from './틀/글검사.mjs';
const HERE = dirname(fileURLToPath(import.meta.url)), REPO = join(HERE, '..'), T0 = Date.now(), sec = (t) => ((Date.now() - t) / 1000).toFixed(1);
const args = process.argv.slice(2), room = args.find((a) => /^\d번$/.test(a)) || '', full = args.includes('전체'), rev = args.includes('되살리기'), drafts = args.includes('초안'), opt = Object.fromEntries(args.filter((a) => /^(고르기|몇|시각|그대로|되돌림)=/.test(a)).map((a) => [a.split('=')[0], a.slice(a.indexOf('=') + 1)]));
const say = (...a) => console.log(...a), die = (m) => { say('점검을 하지 못했습니다: ' + m); process.exit(2); };
if (!room) die('방 이름을 적어 주십시오. 예: node 점검/점검.mjs 3번 고친/index.html');

// 고친 파일. index.html 말고 다른 파일은 share.js=고친/share.js처럼 준다
const over = {}, given = [];
for (const a of args) {
  if (a === room || a === '전체' || a === '되살리기' || a === '초안' || /^(고르기|몇|시각|그대로|되돌림)=/.test(a)) continue;
  const m = /^([\w./-]+\.\w+)=(.+)$/.exec(a), f = resolve(m ? m[2] : a); if (!existsSync(f)) die('파일이 없습니다 ' + f);
  const as = m ? m[1].replace(/^src\/index\.html$/, 'index.html') : /\.html?$/i.test(f) ? 'index.html' : basename(f); over[as] = readFileSync(f); given.push(as); if (as === 'index.html' && notSrc(over[as])) die(notSrc(over[as]));
}
if (!existsSync(join(HERE, '밖', 'maplibre-gl.js'))) die('점검/밖 폴더에 지도 라이브러리 사본이 없습니다. 읽어 보기.md의 "밖 폴더"를 보십시오');
const git = (...a) => spawnSync('git', ['-C', REPO, ...a], { encoding: 'utf8', windowsHide: true, maxBuffer: 5e8 });
if (!opt.그대로) git('fetch', '-q', 'origin', 'main');
const ref = git('rev-parse', opt.그대로 || 'origin/main').stdout.trim(); if (!ref) die('origin/main을 읽지 못했습니다');
if (!opt.그대로) catchUp(git, ref, HERE);

// B1367 원본은 올라갔는데 이용자가 받는 파일을 아직 만들지 않았으면 알린다(검증판.mjs 맞추기가 만든다)
{ const r = git('show', ref + ':app/list.json'); if (!r.status) { const f = JSON.parse(r.stdout).from || {}; for (const [k, p] of [['index', 'src/index.html'], ['next', 'src/next.html']]) if (f[k] !== git('rev-parse', ref + ':' + p).stdout.trim()) say('알림 ' + p + '이(가) 바뀌었는데 이용자가 받는 파일은 아직 옛것입니다. node 작업/상위/검증판.mjs 맞추기를 돌려야 나갑니다'); } }

// 글자가 틀려 스크립트가 아예 안 도는 것은 크롬 없이 바로 안다
if (over['index.html']) { let n = 0; for (const m of over['index.html'].toString('utf8').matchAll(/<script(?![^>]*\bsrc=)(?![^>]*json)[^>]*>([\s\S]*?)<\/script>/g)) { n++; try { new vm.Script(m[1]); } catch (e) { say('실패 문법: ' + n + '째 스크립트에 틀린 글자. ' + e.message + ' ' + String(e.stack).split('\n')[0]); process.exit(1); } } }

// 옛 사본을 고친 것이면 그사이 올라온 고침이 지워진다. 일부러 되돌린 커밋은 되돌림=<커밋 앞 8자>로 알려 준다
if (!opt.그대로) { let no = 0; for (const f of given) { const u = undone(git, ref, f, over[f].toString('utf8')), k = (opt.되돌림 || '').split(','), b = u.back.filter((x) => !k.some((y) => y && y.startsWith(x.h))); no += b.length;
  for (const x of b.slice(0, 6)) say('실패 옛 사본: ' + f + '이(가) 커밋 ' + x.h + ' "' + x.say + '"을 되돌립니다. 다시 나타난 줄 ' + x.back + ', 빠진 줄 ' + x.lost + '. 예: ' + x.eg);
  for (const x of u.gone.slice(0, 4)) say('알림 ' + f + '에 커밋 ' + x.h + ' "' + x.say + '"이 넣은 줄 ' + x.add + '개가 하나도 없습니다. 일부러 뺀 것이 아니면 옛 사본입니다'); }
  if (no) { say('실패. 최신 파일에 고친 것만 다시 넣어 주십시오. 일부러 되돌린 것이면 되돌림=<커밋 앞 8자>를 붙여 다시 돌려 주십시오'); process.exit(1); } }

// 주석에 묻혀 돌지 않는 코드와 부르지 않는 자료 파일. 고친 파일이면 새로 생긴 것만 본다
{ const show = () => git('show', ref + ':' + srcOf(git, ref)).stdout, made = new Map(); for (const l of git('grep', '-o', '-E', 'window\\.[A-Z][A-Z_0-9]{2,} *=[^=]', ref, '--', '*.js', ':!cafes*.js').stdout.split('\n')) { const m = /^\w+:((?:data\/)?[\w.-]+):window\.(\w+)/.exec(l); if (m) made.set(m[2], [...(made.get(m[2]) || []), m[1]]); }
  for (const f in over) if (/^data\/[\w.-]+\.js$/.test(f)) for (const m of over[f].toString('utf8', 0, 300).matchAll(/window\.([A-Z][A-Z_0-9]{2,}) *=[^=]/g)) made.set(m[1], [...(made.get(m[1]) || []), f]);
  const now = over['index.html'], bad = textCheck(now ? now.toString('utf8') : show(), now ? show() : '', made); for (const b of bad) say((now ? '실패 ' : '알림 ') + b);
  if (now && bad.length) { say('실패. ' + (bad.some((b) => /^주석에 묻힌/.test(b)) ? '묻힌 코드는 주석 밖으로 꺼내고, 일부러 적은 설명이면 끝의 세미콜론(;)을 빼 주십시오' : '위에 적힌 것을 고친 뒤 다시 돌려 주십시오')); process.exit(1); } }

// 크롬 자리(한 번에 두 방). 이미 잡고 있으면 그대로 쓰고 내놓지 않는다.
const seatSh = join(REPO, '작업/상위/크롬자리.sh').replace(/\\/g, '/'), mark = join(TMP, 'seat_' + encodeURIComponent(room) + '.json'), BASH = 'C:/Program Files/Git/bin/bash.exe', seat = (w) => spawnSync(BASH, [seatSh, w, room], { encoding: 'utf8', windowsHide: true });
let mine = false; mkdirSync(TMP, { recursive: true }); sweep();
// 갑자기 꺼진 점검이 못 내놓은 자리는 자리가 필요한 쪽이 치운다(어느 방 것이든)
const freeDead = () => { for (const f of readdirSync(TMP).filter((x) => x.startsWith('seat_'))) try { const j = JSON.parse(readFileSync(join(TMP, f), 'utf8')); try { process.kill(j.pid, 0); } catch { rmSync(join(TMP, f), { force: true }); spawnSync(BASH, [seatSh, '놓기', decodeURIComponent(f.slice(5, -5))], { windowsHide: true }); } } catch { /* 방금 지워짐 */ } };
// 자리가 없으면 줄을 선다. 먼저 온 점검이 먼저 얻는다(전에는 자리가 날 때마다 아무나 먼저 잡아, 오래 기다린 방이 계속 밀렸다)
const line = join(TMP, 'line_' + Date.now() + '_' + process.pid), offLine = () => rmSync(line, { force: true }), alive = (pid) => { try { process.kill(pid, 0); return true; } catch { return false; } };
const ahead = () => readdirSync(TMP).filter((x) => { const m = /^line_\d+_(\d+)$/.exec(x); if (!m || x >= basename(line)) return false; if (alive(+m[1])) return true; rmSync(join(TMP, x), { force: true }); return false; }).length;
const empty = () => ['1', '2'].filter((x) => !existsSync(join(dirname(seatSh), '크롬자리', x))).length;
// 옆 방이 돌고 있고 남은 메모리가 2GB가 안 되면 그 방이 끝나기를 기다린다. 같이 돌면 둘 다 몇 배로 느려진다
const low = () => empty() < 2 && freemem() < 2e9, turn = () => empty() > ahead() && !low();
if (existsSync(seatSh)) {
  process.on('exit', offLine);
  for (let k = 0; ; k++) {
    freeDead(); const now = seat('보기').stdout || '', own = now.includes(': ' + room + ' ');
    if (own && !existsSync(mark)) break;   // 방이 스스로 잡아 둔 자리. 그대로 쓰고 내놓지 않는다. 같은 방의 다른 점검이 잡은 자리면 끝나기를 기다린다
    if (!own && turn()) { const r = seat('잡기'); if (r.status === 0 && !/이미/.test(r.stdout)) { mine = true; break; } }
    if (own) offLine(); else if (!existsSync(line)) writeFileSync(line, room);
    if (k === 0) say(own ? '같은 방의 다른 점검이 끝나기를 기다립니다' : '크롬 자리를 기다립니다. ' + now.trim().split('\n').join(', ') + (ahead() ? '. 앞에 ' + ahead() + '개가 기다립니다' : low() ? '. 남은 메모리가 ' + (freemem() / 1e9).toFixed(1) + 'GB라 옆 방이 끝난 뒤에 켭니다' : ''));
    if (Date.now() - T0 > 24e5) die('40분을 기다려도 크롬 자리가 나지 않았습니다');
    for (let n = 0; n < 12; n++) { await wait(400); if (own ? !existsSync(mark) : turn()) break; }   // 차례가 오면 바로 잡는다
  }
  offLine();
  if (mine) {
    writeFileSync(mark, JSON.stringify({ pid: process.pid }));
    // 파수꾼: 점검이 갑자기 꺼져도(창을 닫거나 강제로 끝내도) 자리를 내놓는다
    spawn(process.execPath, ['-e', 'const f=require("fs"),c=require("child_process"),[m,pid,b,s,r]=process.argv.slice(1);const go=()=>{try{process.kill(+pid,0);return setTimeout(go,1000)}catch{}try{if(JSON.parse(f.readFileSync(m,"utf8")).pid===+pid){f.rmSync(m,{force:true});c.spawnSync(b,[s,"놓기",r],{windowsHide:true})}}catch{}};go()', mark, String(process.pid), BASH, seatSh, room], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
  }
}
const T1 = Date.now(), waited = T1 - T0 > 3000 ? '(자리를 기다린 ' + Math.round((T1 - T0) / 1000) + '초는 뺌)' : '';   // 걸린 시간은 자리를 얻은 뒤부터 잰다
const letGo = () => { if (mine) { mine = false; rmSync(mark, { force: true }); seat('놓기'); } }; process.on('exit', letGo);
for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, () => process.exit(2));

// 시계는 늘 같은 때로 맞춘다. 요일과 시각에 따라 결과가 달라지지 않게
const at = Date.parse(opt.시각 || '2026-12-23T14:00:00+09:00'), clock = { off: at - Date.now(), now() { return Date.now() + this.off; } };
const outDir = join(HERE, '결과', new Date(Date.now() + 324e5).toISOString().slice(5, 19).replace(/[-:]/g, '').replace('T', '_') + '_' + room);
try { for (const d of readdirSync(join(HERE, '결과')).sort().reverse().slice(20)) if (Date.now() - statSync(join(HERE, '결과', d)).mtimeMs > 864e5) rmSync(join(HERE, '결과', d), { recursive: true, force: true }); } catch { /* 처음 */ }

// 점검 줄 모으기
const groups = []; const add = (name, o, checks) => groups.push({ name, o, checks });
for (const f of readdirSync(join(HERE, '목록')).filter((x) => x.endsWith('.mjs')).sort()) (await import(pathToFileURL(join(HERE, '목록', f)))).default(add);
const pick = (opt.고르기 || '').split(',').filter(Boolean);
const draft = (g, c) => c.o.초안 || g.o.초안 === true || Array.isArray(g.o.초안) && g.o.초안.some((x) => c.id === x || c.name === x);
for (const g of groups) g.run = g.checks.map(([id, name, fn, o]) => ({ id, name, fn, o: o || {} })).filter((c) => pick.length ? pick.some((x) => c.id.split(' ').includes(x) || c.name.includes(x) || g.name.includes(x)) && (!drafts || draft(g, c)) : drafts ? draft(g, c) : !draft(g, c) && (full || !(c.o.전체 || g.o.전체)));   // 초안: 아직 시험 중인 줄. 고르기로 부르거나 초안이라고 적을 때만 돈다
let todo = groups.filter((g) => g.run.length); if (!todo.length) die('고른 이름에 맞는 점검이 없습니다: ' + pick.join(','));

// 깃허브.mjs가 아래의 new Net 줄과 되살리기를 부르는 줄을 찾아 묶음을 서버마다 나눈다. 그 두 줄의 글자를 바꾸면 깃허브.mjs도 같이 고친다
const net = new Net({ dir: REPO, ref, over, clock }); let chrome; const res = []; let left = false;
// 점검 자체가 멈추면 스스로 끈다. 줄마다 제 시간이 따로 있으니 여유 있게 둔다(다른 방이 많이 돌아 한 화면씩만 볼 때는 세 배쯤 걸린다)
let stop = 0; const limit = (ms) => { clearTimeout(stop); stop = setTimeout(() => { say('점검이 ' + Math.round(ms / 6e4) + '분 안에 끝나지 않아 멈춥니다'); process.exit(2); }, ms); stop.unref(); }; limit(3e5);
const bads = (cast) => cast.phones.flatMap((p) => p.errs.splice(0).concat(p.dbBad()));
// 되살리기: 버그 하나를 되살린 사본마다 그 줄만 돌린다. 실패로 나와야 잡은 것이다
const lost = [];
async function revive() {
  const l = (await import('./되살리기.mjs')).default, out = [];
  for (const [what, line, a, b, file = 'index.html'] of l) {
    if (pick.length && !pick.some((x) => what.includes(x))) continue; const f = file || 'index.html', src = (await net.file(f)).toString('utf8'), n = src.split(a).length - 1; if (n !== 1) { lost.push(what); continue; }
    const hit = (c) => c[0].split(' ').includes(line) || c[1] === line, g = groups.find((g) => g.checks.some(hit)); if (!g) { lost.push(what + ' (점검 줄 ' + line + ' 없음)'); continue; }
    const c = g.checks.find(hit); out.push({ name: what, o: g.o, rev: what, over: { [f]: Buffer.from(src.replace(a, () => b)) }, run: [{ id: c[0], name: c[1], fn: c[2], o: c[3] || {} }] });
  } return out;
}
async function runGroup(g) {
  const cast = { phones: [], async phone(o = {}) {   // 폰을 하나 더 켠다(두 사람이 있어야 하는 점검)
    const w = g.world; if (!w.door) w.door = await net.door(w);
    const { browserContextId } = await chrome.send('Target.createBrowserContext', { proxyServer: w.door, proxyBypassList: '<-loopback>' });
    for (const origin of ['https://cafemap.kr', 'https://zxcvzxcv789878987-sys.github.io']) await chrome.send('Browser.grantPermissions', { origin, browserContextId, permissions: o.noPerm ? ['notifications'] : ['geolocation', 'notifications'] });
    const p = await Phone.open(chrome, net, browserContextId, w, o); p.ctx = browserContextId; cast.phones.push(p); return p;
  } };
  const setup = async () => { for (const p of cast.phones) { await p.close(); await chrome.send('Target.disposeBrowserContext', { browserContextId: p.ctx }).catch(() => {}); } cast.phones = []; net.worlds.delete(g.id); g.world = net.world(g.id = g.name + '#' + Math.random()); g.world.over = g.over || null; if (g.o.seed) g.o.seed(g.world.db, clock.now(), g.world); cast.p = await cast.phone(typeof g.o.phone === 'function' ? g.o.phone(clock.now()) : g.o.phone); if (g.o.start) await g.o.start(cast.p, cast); else await cast.p.go(g.o.open || ''); };
  let ready = false, cut = '';
  for (const c of g.run) {
    if (cut) { res.push({ g: g.name, id: c.id, name: c.name, ms: 0, why: '', skip: cut, tm: [] }); say('못 봄 ' + [c.id, c.name].filter(Boolean).join(' ') + ' (앞 줄 "' + cut + '"이 실패해서)'); continue; }
    const t = Date.now(); let why = null, shot = null, last;
    for (let go = 0; go < 1; go++) try {
      if (!ready) { await setup(); ready = true; } else if (!g.o.keep) { await cast.p.home(); await cast.p.spot(); }
      const lim = c.o.길이 || 40000; await Promise.race([c.fn(cast.p, cast), wait(lim).then(() => { throw new Fail(lim / 1000 + '초 안에 끝나지 않음'); })]);
      const er = bads(cast); if (er.length) throw new Fail([...new Set(er)].slice(0, 3).join(' / '));
    } catch (e) {
      why = e instanceof Fail ? e.message : String(e.stack || e).split('\n').slice(0, 3).join(' '); const er = bads(cast); if (er.length && !why.includes(er[0])) why += ' / ' + [...new Set(er)].slice(0, 2).join(' / ');
      if (!chrome.isDead()) for (const [n, p] of cast.phones.entries()) shot = await p.shot(join(outDir, (c.id + ' ' + c.name).replace(/[\\/:*?"<>|]/g, '').slice(0, 50) + (g.first ? ' 다시' : '') + (n ? '_' + (n + 1) : '') + '.jpg')) || shot;
      last = []; if (!chrome.isDead()) for (const [n, p] of cast.phones.entries()) last.push(...((await p.run('window.__J.lg.slice(-16)').catch(() => null)) || []).map((x) => (n ? '둘째 폰 ' : '') + x));
      ready = false; if (g.o.keep) cut = c.name;   // 실패한 뒤에는 새로 켜고 다음 줄을 본다. 앞 줄에서 이어지는 묶음은 거기서 멈춘다
    }
    const tm = cast.phones.map((p) => ({ ...p.tm })); for (const p of cast.phones) p.tm = Phone.tm();
    const was = g.first && g.first.get(c.name); res.push({ g: g.name, id: c.id, name: c.name, ms: Date.now() - t, why, shot, tm, last, ...(c.o.전체 || g.o.전체 ? { full: 1 } : {}), ...(was ? { first: was } : {}) });
    if (g.rev) { say((why ? '잡음 ' : '못 잡음 ') + g.rev + ' (' + sec(t) + '초)' + (why ? '\n     ' + why.slice(0, 200) : '')); continue; }
    if (g.first && !was && !why) continue; say((g.first ? why ? '다시 해도 실패 ' : '다시 하니 통과 ' : why ? '실패 ' : '통과 ') + [c.id, c.name].filter(Boolean).join(' ') + ' (' + sec(t) + '초)' + (why ? '\n     ' + why + (shot ? '\n     캡처 ' + shot : '') + (last && last.length ? '\n     마지막 움직임 ' + last.slice(-9).join(' > ') : '') : ''));
  }
  for (const p of cast.phones) { await p.close(); await chrome.send('Target.disposeBrowserContext', { browserContextId: p.ctx }).catch(() => {}); }
  net.worlds.delete(g.id);
}
let bad = 2;
try {
  await net.start(); if (rev) todo = await revive(); chrome = await openChrome({});
  say((given.length ? '고친 ' + given.join(', ') + '을(를) ' : '지금 올라가 있는 판을 ') + (rev ? '바탕으로 버그 ' + todo.length + '가지를 하나씩 되살려 ' : full ? '전체 ' : pick.length ? '골라서 ' : '빠른 ') + '점검합니다. 바탕 ' + ref.slice(0, 8));
  const q = todo.slice().sort((a, b) => (b.o.길게 || 0) - (a.o.길게 || 0) || b.run.length - a.run.length), N = opt.몇 ? Math.max(1, Math.min(4, +opt.몇)) : freemem() > 6e9 ? 3 : freemem() > 3.5e9 ? 2 : 1;   // 화면 하나가 메모리를 1GB 넘게 쓸 때가 있다. 넷이면 남는 메모리가 거의 없었다
  const one = async (q) => { for (let g; (g = q.shift());) { try { await runGroup(g); } catch (e) { res.push({ g: g.name, id: '', name: g.name + ' 묶음', ms: 0, why: String(e.stack || e).split('\n').slice(0, 2).join(' ') }); say('실패 ' + g.name + ' 묶음: ' + e.message); if (chrome.isDead()) return; } } };
  // 옆 방의 점검이 끝나 메모리가 비면 도는 중에도 화면을 하나씩 더 켠다
  const go = async (q) => { const l = Array.from({ length: N }, () => one(q)), more = opt.몇 ? 0 : setInterval(() => { if (q.length && l.length < 3 && freemem() > 3e9 && !chrome.isDead()) l.push(one(q)); }, 6000); for (let k = 0; k < l.length; k++) await l[k]; clearInterval(more); };
  limit(3e5 + todo.reduce((t, g) => t + g.run.reduce((u, c) => u + (c.o.길이 ? c.o.길이 * .7 : 15000), 6000), 0) / N);
  await go(q);
  // 실패한 줄은 새로 켜서 한 번 더 본다. 두 번째에 통과하면 "가끔 실패"로 따로 알린다(앱에 가끔 나는 버그일 수 있다). 많이 실패했으면 앱이 틀린 것이라 다시 하지 않는다
  const no1 = rev || chrome.isDead() ? [] : res.filter((r) => r.why);
  if (no1.length && no1.length <= 12) {
    const two = todo.filter((g) => no1.some((r) => r.g === g.name)).map((g) => ({ ...g, first: new Map(no1.filter((r) => r.g === g.name).map((r) => [r.name, r.why])), run: g.o.keep ? g.run : g.run.filter((c) => no1.some((r) => r.g === g.name && r.name === c.name)) })).filter((g) => g.run.length);
    for (let i = res.length; i--;) if (two.some((g) => g.name === res[i].g && (g.o.keep || res[i].why))) res.splice(i, 1); await go(two);
  }
  const no = res.filter((r) => r.why), sk = res.filter((r) => r.skip).length, some = res.filter((r) => r.first && !r.why), odd = [...new Set(net.odd)];
  if (odd.length) say('알림 점검에 흉내 답이 없는 주소를 앱이 불렀습니다: ' + odd.slice(0, 6).join(', ') + '. 점검/예시/답.mjs에 넣어 주십시오.');
  if (rev) {
    const miss = res.filter((r) => !r.why); bad = miss.length || lost.length ? 1 : 0;
    say((bad ? '실패' : '통과') + '. 되살린 버그 ' + (res.length + lost.length) + '가지 가운데 ' + (res.length - miss.length) + '가지를 잡음, 걸린 시간 ' + sec(T1) + '초' + waited + (miss.length ? '\n못 잡은 것: ' + miss.map((r) => r.g).join(', ') : '') + (lost.length ? '\n앱 코드가 바뀌어 자리를 못 찾은 것(되살리기.mjs를 고쳐야 함): ' + lost.join(', ') : ''));
    mkdirSync(outDir, { recursive: true }); writeFileSync(join(outDir, '결과.json'), JSON.stringify({ rev, given, ref, sec: +sec(T1), res, lost }, null, 1)); throw 0;
  }
  bad = no.length ? 1 : 0;
  say((bad ? '실패' : '통과') + '. ' + res.length + '가지 가운데 통과 ' + (res.length - no.length - sk) + ', 실패 ' + no.length + (sk ? ', 못 봄 ' + sk : '') + (some.length ? ', 가끔 실패 ' + some.length : '') + ', 걸린 시간 ' + sec(T1) + '초' + waited + (bad ? '\n실패한 것: ' + no.map((r) => r.id || r.name).join(', ') + '\n캡처 폴더 ' + outDir : '') + (some.length ? '\n가끔 실패한 것(처음에 실패하고 다시 하니 통과. 앱에 가끔 나는 버그일 수 있으니 캡처를 봐 주십시오): ' + some.map((r) => (r.id || r.name) + ' ' + r.first.slice(0, 90)).join(' | ') + '\n캡처 폴더 ' + outDir : ''));
  const slow = pick ? res.filter((r) => !r.why && !r.full && r.ms > 8000) : [];   // 빠른 점검은 방마다 올릴 때마다 돌리니, 줄을 더한 방에 그때 알린다
  if (slow.length) say('8초 넘게 걸려 빠른 점검이 느려지는 줄: ' + slow.map((r) => (r.id || r.name) + ' ' + (r.ms / 1000).toFixed(0) + '초').join(', ') + '. 자주 망가지지 않는 줄이면 끝에 { 전체: true }를 붙여 전체 점검에서만 보게 해 주십시오');
  mkdirSync(outDir, { recursive: true }); writeFileSync(join(outDir, '결과.json'), JSON.stringify({ given, ref, full, pick, sec: +sec(T1), res }, null, 1));
} catch (e) { if (e) { bad = 2; say('점검을 하지 못했습니다: ' + (e.stack || e)); } } finally { if (chrome) await chrome.close(); net.close(); letGo(); }
process.exit(bad);

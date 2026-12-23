// 시험용 크롬을 띄우고 말을 건다. 줄(pipe)로 이어서, 점검이 어떻게 끝나든 줄이 끊기면 크롬도 스스로 꺼진다.
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, existsSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const PATHS = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'];
export const TMP = join(tmpdir(), 'cafemap-check');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// 따로 도는 청소. 프로필 폴더가 지워질 때까지 되풀이한다. 6초가 지나도 안 지워지면 그 프로필을 쓰는 크롬이 아직 떠 있는 것이라 그 크롬(pid)을 끈다
const tidy = (dirs, pid = 0) => spawn(process.execPath, ['-e', 'const fs=require("fs"),[pid,...ds]=process.argv.slice(1);let n=0;const go=()=>{const l=ds.filter((d)=>{try{fs.rmSync(d,{recursive:true,force:true});return false}catch{return true}});if(!l.length)return;if(++n===20&&+pid)require("child_process").spawnSync("taskkill",["/PID",pid,"/T","/F"],{windowsHide:true,stdio:"ignore"});if(n<90)setTimeout(go,300)};setTimeout(go,300)', String(pid), ...dirs], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
export function sweep() {   // 갑자기 꺼진 점검이 남긴 프로필을 치운다. 이름의 숫자는 그 점검의 프로세스 번호
  try { const l = readdirSync(TMP).filter((d) => { const m = /^p(\d+)_/.exec(d); if (!m || +m[1] === process.pid) return false; try { process.kill(+m[1], 0); return false; } catch { return true; } }).map((d) => join(TMP, d)); if (l.length) tidy(l); } catch { /* 없으면 그만 */ }
}
export async function openChrome({ port, profile, args = [] }) {
  const exe = PATHS.find((p) => p && existsSync(p)); if (!exe) throw new Error('크롬을 찾지 못했습니다');
  const dir = profile || join(TMP, 'p' + process.pid + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6));
  mkdirSync(dir, { recursive: true });
  const flags = ['--headless=new', '--remote-debugging-pipe', '--user-data-dir=' + dir, '--host-resolver-rules=' + (port ? 'MAP * 127.0.0.1:' + port : 'MAP * ~NOTFOUND , EXCLUDE 127.0.0.1'), '--ignore-certificate-errors', '--window-size=375,812',
    '--no-first-run', '--no-default-browser-check', '--disable-background-networking', '--disable-component-update', '--disable-sync', '--disable-default-apps', '--disable-extensions', '--disable-domain-reliability', '--metrics-recording-only', '--mute-audio', '--hide-scrollbars',
    '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--autoplay-policy=no-user-gesture-required', '--overscroll-history-navigation=0', '--no-pings',
    '--disable-features=OverscrollHistoryNavigation,Translate,OptimizationHints,MediaRouter,DialMediaRouteProvider,CalculateNativeWinOcclusion,InterestFeedContentSuggestions,AutofillServerCommunication,CertificateTransparencyComponentUpdater,HttpsUpgrades', ...args, 'about:blank'];
  const ps = spawn(exe, flags, { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'], windowsHide: true });
  const inp = ps.stdio[3], out = ps.stdio[4];
  let id = 0, dead = false, buf = []; const pend = new Map(), subs = new Map();
  const stop = (why) => { if (dead) return; dead = true; for (const p of pend.values()) p.no(new Error('크롬이 꺼졌습니다: ' + why)); pend.clear(); };
  ps.on('exit', (c) => stop('끝 ' + c)); ps.on('error', (e) => stop(e.message)); inp.on('error', () => stop('줄 끊김')); out.on('error', () => stop('줄 끊김'));
  out.on('data', (d) => {
    let s = 0, i;
    while ((i = d.indexOf(0, s)) >= 0) {
      buf.push(d.subarray(s, i)); const m = JSON.parse(Buffer.concat(buf).toString('utf8')); buf = []; s = i + 1;
      if (m.id) { const p = pend.get(m.id); if (p) { pend.delete(m.id); clearTimeout(p.t); m.error ? p.no(new Error(p.m + ': ' + m.error.message)) : p.ok(m.result); } }
      else { const f = subs.get(m.sessionId || ''); if (f) f(m.method, m.params); }
    }
    if (s < d.length) buf.push(d.subarray(s));
  });
  const send = (method, params = {}, sessionId, ms = 30000) => new Promise((ok, no) => {
    if (dead) return no(new Error('크롬이 꺼져 있습니다'));
    const i = ++id, t = setTimeout(() => { pend.delete(i); no(new Error(method + ' 답이 ' + ms / 1000 + '초 안에 없습니다')); }, ms);
    pend.set(i, { ok, no, t, m: method }); inp.write(JSON.stringify({ id: i, method, params, ...(sessionId ? { sessionId } : {}) }) + '\0');
  });
  const kill = () => { if (ps.exitCode === null && ps.pid) spawnSync('taskkill', ['/PID', String(ps.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' }); };
  process.on('exit', kill);
  // 크롬에게 스스로 닫으라고 하고 기다리지 않는다. 억지로 끄면 끝난 크롬이 윈도우에 한참 남아 메모리를 잡는다. 남은 프로필과 안 닫힌 크롬은 따로 도는 청소가 맡는다
  const close = async () => { if (!dead) await Promise.race([send('Browser.close').catch(() => {}), wait(1500)]); stop('닫음'); process.off('exit', kill); ps.unref(); inp.destroy(); out.destroy(); if (!profile) tidy([dir], ps.pid); };
  await send('Browser.getVersion', {}, undefined, 20000);
  return { send, on: (sid, f) => subs.set(sid, f), off: (sid) => subs.delete(sid), close, pid: ps.pid, dir, isDead: () => dead };
}

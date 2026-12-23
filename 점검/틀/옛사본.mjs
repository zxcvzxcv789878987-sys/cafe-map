// 옛 사본을 고쳐서 올리면 그사이 다른 방이 고친 것이 말없이 지워진다(지금까지 열여섯 번). 크롬을 띄우기 전에 글자만 견주어 찾는다.
//  최근 커밋마다 그 커밋이 지운 줄이 고친 파일에 다시 들어 있고, 그 커밋이 넣은 줄이 빠져 있으면 되돌아간 것이다.
import { readFileSync, writeFileSync, mkdirSync, renameSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { join, dirname, basename } from 'node:path';
const lines = (s) => new Set(String(s).split('\n').map((x) => x.trim()).filter((x) => x.length > 11));
export function undone(git, ref, file, text, n = 30) {
  const now = lines(git('show', ref + ':' + file).stdout), mine = lines(text), out = { back: [], gone: [] }; if (!now.size) return out;
  const log = git('log', '-n', String(n), '--first-parent', '--format=%x01%H%x02%s', '-p', '-U0', '--no-color', '--no-ext-diff', ref, '--', file).stdout || '';
  for (const c of log.split('\x01').slice(1)) {
    const at = c.indexOf('\n'), [h, say] = c.slice(0, at).split('\x02'), R = new Set(), A = new Set();
    for (const l of c.slice(at + 1).split('\n')) { const t = l.slice(1).trim(); if (t.length < 12 || /^(\+\+\+|---) /.test(l)) continue; if (l[0] === '-') R.add(t); else if (l[0] === '+') A.add(t); }
    const old = [...R].filter((x) => !now.has(x) && !A.has(x)), add = [...A].filter((x) => now.has(x) && !R.has(x)), back = old.filter((x) => mine.has(x)), lost = add.filter((x) => !mine.has(x)), row = { h: h.slice(0, 8), say: say.slice(0, 70), back: back.length, lost: lost.length, add: add.length, eg: (back[0] || lost[0] || '').slice(0, 90) };
    if (back.length && (back.length * 2 >= old.length || back.length > 2) && (lost.length || !add.length)) out.back.push(row); else if (add.length > 2 && lost.length === add.length) out.gone.push(row);
  }
  return out;
}

// 점검 파일을 올리기만 하고 이 폴더에는 두지 않은 방이 있으면 다음 점검이 옛 줄로 돈다. 폴더에 없는 파일과, 전에 올라온 판 그대로인 파일만 지금 올라간 것으로 바꾼다. 여기서 고치는 중인 파일은 건드리지 않는다
export function catchUp(git, ref, dir) {
  if (basename(dir) !== '점검') return [];   // 시험하려고 베껴 둔 폴더는 그대로 둔다
  const g = (...a) => git('-c', 'core.quotepath=false', ...a).stdout || '', hash = (b) => createHash('sha1').update('blob ' + b.length + '\0').update(b).digest('hex'), did = [], far = [];
  for (const l of g('ls-tree', '-r', ref, '--', '점검').split('\n')) { const m = /^\d+ blob (\w+)\t점검\/(.+)$/.exec(l); if (!m) continue; let now = ''; try { now = hash(readFileSync(join(dir, m[2]))); } catch { /* 폴더에 없음 */ } if (now !== m[1]) far.push([m[2], m[1], now]); }
  const old = far.length ? new Set(g('log', ref, '--format=', '--raw', '--no-abbrev', '--', '점검').match(/\b[0-9a-f]{40}\b/g)) : null;
  for (const [f, h, now] of far) {
    if (now && !old.has(now)) continue; const b = Buffer.from(g('show', ref + ':점검/' + f)); if (hash(b) !== h) continue;
    const p = join(dir, f), t = p + '.' + process.pid; mkdirSync(dirname(p), { recursive: true }); writeFileSync(t, b); renameSync(t, p); did.push(f);
  }
  if (did.length) console.log('점검 폴더를 지금 올라간 것으로 맞췄습니다: ' + did.join(', '));
  if (did.some((f) => /^(틀\/|[^/]+\.mjs$)/.test(f) && f !== '되살리기.mjs')) process.exit(spawnSync(process.execPath, process.argv.slice(1), { stdio: 'inherit', windowsHide: true }).status ?? 2);   // 이미 읽어 들인 코드가 바뀌었으면 처음부터 다시 돈다
  return did;
}

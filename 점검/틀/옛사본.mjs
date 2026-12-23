// 옛 사본을 고쳐서 올리면 그사이 다른 방이 고친 것이 말없이 지워진다(지금까지 열여섯 번). 크롬을 띄우기 전에 글자만 견주어 찾는다.
//  최근 커밋마다 그 커밋이 지운 줄이 고친 파일에 다시 들어 있고, 그 커밋이 넣은 줄이 빠져 있으면 되돌아간 것이다.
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

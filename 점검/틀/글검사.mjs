// 크롬 없이 바로 아는 것 셋. 1번 방이 2026-12-23 코드 정리에서 찾은 실제 버그와 같은 모양을 잡는다(1번 방이 만듦)
//  1. 주석에 묻힌 코드: 줄 끝 주석 뒤에 코드가 붙어 돌지 않는 것. 위젯 설정의 "노선마다 보일 오는 차" 줄이 이렇게 열흘 동안 없었다(B300)
//  2. 부르지 않는 자료: window.이름을 읽는데 그 이름을 만드는 파일을 index.html이 부르지 않는 것. dates.js가 빠져 닫은 카페가 지도에 남았다(B702)
//  3. 이름이 겹친 함수: 앱 코드 맨 바깥 층(들여쓰기 두 칸)에 같은 이름의 함수가 둘이면 뒤엣것이 앞엣것을 말없이 덮는다. 색이 저장되지 않고(B1026) 출구 번호가 사라졌다(B1027). 4번 방이 찾음(B1028)
function comments(js) {   // 줄 주석만, 글자와 정규식 안의 //는 빼고
  const out = []; let i = 0, line = 1, prev = '';
  while (i < js.length) { const c = js[i], d = js[i + 1];
    if (c === '\n') { line++; i++; continue; }
    if (c === '/' && d === '/') { let j = js.indexOf('\n', i); if (j < 0) j = js.length; const a = js.lastIndexOf('\n', i - 1) + 1; out.push({ line, text: js.slice(i + 2, j), after: js.slice(a, i).trim() }); i = j; continue; }
    if (c === '/' && d === '*') { const j = js.indexOf('*/', i + 2) + 2; line += js.slice(i, j).split('\n').length - 1; i = j; continue; }
    if (c === "'" || c === '"' || c === '`') { let j = i + 1; while (j < js.length && js[j] !== c) { if (js[j] === '\\') j++; else if (js[j] === '\n') line++; j++; } i = j + 1; prev = c; continue; }
    if (c === '/' && (!prev || /[=(,:;!&|?{}[\n+\-*%~^<>]/.test(prev) || /\b(return|typeof|case|in|of)\s*$/.test(js.slice(Math.max(0, i - 12), i)))) { let j = i + 1, cls = false; while (j < js.length && (js[j] !== '/' || cls) && js[j] !== '\n') { if (js[j] === '\\') j++; else if (js[j] === '[') cls = true; else if (js[j] === ']') cls = false; j++; } i = j + 1; prev = '/'; continue; }
    if (!/\s/.test(c)) prev = c; i++; }
  return out;
}
const scripts = (h) => { const o = []; for (const m of h.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*json)[^>]*>([\s\S]*?)<\/script>/g)) o.push({ js: m[1], off: h.slice(0, m.index + m[0].indexOf('>') + 1).split('\n').length - 1 }); return o; };
const buried = (h) => scripts(h).flatMap((s) => comments(s.js).filter((c) => /[\w$\])]\.\w+\(.*\)\s*;|\w+(\.\w+)+ = [^;]+;/.test(c.text)).map((c) => ({ line: c.line + s.off, text: c.text.trim() })));
const twins = (h) => scripts(h).flatMap((s) => { const at = new Map(); s.js.split('\n').forEach((l, i) => { const m = /^  (?:async )?function\*? *([\w$]+)\s*\(/.exec(l); if (m) at.set(m[1], [...(at.get(m[1]) || []), i + 1 + s.off]); }); return [...at].filter(([, a]) => a.length > 1); });
// html: 볼 글, before: 앞 판(주면 새로 생긴 것만 말한다), made: 이름과 그것을 만드는 파일
export function textCheck(html, before, made) {
  const was = new Set(before ? buried(before).map((x) => x.text) : []), bad = buried(html).filter((x) => !was.has(x.text)).map((x) => `주석에 묻힌 코드 ${x.line}줄: ${x.text.slice(0, 140)}`);
  const all = scripts(html).map((s) => s.js).join('\n'), loads = [...html.matchAll(/src="([\w./-]+\.js)(?:\?[\w.=-]+)?"/g), ...all.matchAll(/\.src = '([\w./-]+\.js)'/g), ...((/window\.CAFE_LATE = \[([^\]]*)\]/.exec(all) || [])[1] || '').matchAll(/'([\w./-]+\.js)/g)].map((m) => m[1]);   // CAFE_LATE는 지도가 뜬 뒤에 받는 자료(B1368)
  for (const m of new Set([...all.matchAll(/window\.([A-Z][A-Z_0-9]{2,})\b/g)].map((m) => m[1]))) { const f = made.get(m); if (f && !f.some((x) => loads.includes(x)) && !new RegExp('window\\.' + m + '\\s*=(?!=)').test(all)) bad.push(`부르지 않는 자료: window.${m}를 읽는데 그것을 만드는 ${f.join(', ')}를 부르지 않음`); }
  for (const [n, a] of twins(html)) bad.push(`이름이 겹친 함수: ${n}이(가) ${a.join('줄, ')}줄에 있어 뒤엣것이 앞엣것을 덮음. 하나의 이름을 바꿔 주십시오`);
  return bad;
}

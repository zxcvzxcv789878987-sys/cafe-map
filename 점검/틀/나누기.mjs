// B1367 원본 화면 파일(src/index.html)에서 이용자가 받는 파일을 만든다. 쓰는 법은 점검/읽어 보기.md
//   index.html      머리와 몸, 모양(style). 작은 스크립트만 들어 있다
//   app/main.*.js   앱에 들어갈 때 쓰는 코드
//   app/p1.*.js ..  처음에 쓰지 않는 함수와 그림. 앱이 뜬 뒤 뒤에서 받고, 받기 전에 누르면 그때 바로 받는다
// 이름의 여덟 글자는 내용으로 정해서, 내용이 같으면 이름도 같다. 그래서 바뀌지 않은 조각은 다시 받지 않는다
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const A = createRequire(import.meta.url)('./acorn.cjs'), HERE = dirname(fileURLToPath(import.meta.url)), OPT = { ecmaVersion: 'latest' };
export const planFile = () => JSON.parse(readFileSync(join(HERE, '나중코드.json'), 'utf8'));
const kids = (n, f) => { for (const k in n) { const v = n[k]; if (v && typeof v === 'object') { if (Array.isArray(v)) { for (const x of v) if (x && x.type) f(x, n, k); } else if (v.type) f(v, n, k); } } };
const walk = (n, f, up, key) => { f(n, up, key); kids(n, (x, p, k) => walk(x, f, p, k)); };
// 설명(주석)과 줄 앞의 빈칸을 뺀다. 여러 줄로 쓴 글(템플릿) 안은 그대로 둔다
export function strip(js) {
  const c = [], keep = []; A.parse(js, { ...OPT, onComment: c, onToken: (t) => { if (t.type.label === 'template' && js.slice(t.start, t.end).includes('\n')) keep.push([t.start, t.end]); } });
  const o = []; let p = 0, k = 0, nl = true;   // nl: 지금까지 쓴 것이 줄바꿈으로 끝났나
  const add = (s) => { s = s.replace(/[ \t\r]*\n\s*/g, '\n'); if (nl) s = s.replace(/^\s+/, ''); else if (s[0] === '\n' && o.length) o[o.length - 1] = trim(o[o.length - 1]); if (s) { o.push(s); nl = s[s.length - 1] === '\n'; } };
  const put = (a, b) => { while (a < b) { while (k < keep.length && keep[k][1] <= a) k++; const q = keep[k]; if (!q || q[0] >= b) { add(js.slice(a, b)); return; } if (q[0] > a) add(js.slice(a, q[0])); o.push(js.slice(Math.max(a, q[0]), q[1])); nl = false; a = q[1]; } };
  for (const x of c) { put(p, x.start); if (x.type === 'Block') add(x.value.includes('\n') ? '\n' : ' '); p = x.end; } put(p, js.length); return o.join('');
}
const trim = (s) => { let n = s.length; while (n && (s[n - 1] === ' ' || s[n - 1] === '\t')) n--; return s.slice(0, n); };
export const stripCss = (s) => s.replace(/"(?:[^"\\]|\\[\s\S])*"|'(?:[^'\\]|\\[\s\S])*'|\/\*[\s\S]*?\*\//g, (m) => m[0] === '/' ? '' : m).split('\n').map((l) => l.trim()).filter(Boolean).join('\n') + '\n';
const name8 = (s) => createHash('sha256').update(s).digest('hex').slice(0, 8);
// 글자와 숫자로만 된 값
const pure = (n) => !n || n.type === 'Literal' || n.type === 'TemplateLiteral' && !n.expressions.length || n.type === 'ArrayExpression' && n.elements.every((x) => !x || x.type !== 'SpreadElement' && pure(x)) || n.type === 'ObjectExpression' && n.properties.every((p) => p.type === 'Property' && !p.computed && p.kind === 'init' && !p.shorthand && pure(p.value)) || n.type === 'UnaryExpression' && n.operator !== 'delete' && pure(n.argument) || n.type === 'BinaryExpression' && pure(n.left) && pure(n.right);
// 이름을 부르는 자리인가(칸 이름과 속성 이름이 아닌가)
const isRef = (n, up, key) => !(up && (up.type === 'MemberExpression' && key === 'property' && !up.computed || (up.type === 'Property' || up.type === 'MethodDefinition') && key === 'key' && !up.computed || /^(Labeled|Break|Continue)Statement$/.test(up.type)));

// 맨 바깥 줄이 나눌 값 하나와 언어에 든 이름만 쓰는가(그러면 그 값과 같이 옮길 수 있다)
const BUILTIN = new Set('Object Array String Number Math JSON RegExp Date parseInt parseFloat isNaN undefined NaN Infinity arguments'.split(' '));
function only(top, wanted) {
  const own = new Set(), used = []; walk(top, (n, up, key) => { if (n.type !== 'Identifier') return; if (up.type === 'VariableDeclarator' && key === 'id' || /Function/.test(up.type) && (key === 'params' || key === 'id') || up.type === 'CatchClause' && key === 'param' || /Pattern$/.test(up.type) || up.type === 'Property' && up.shorthand) own.add(n.name); else if (isRef(n, up, key)) used.push([n.name, n.start, n.end]); });
  const free = used.filter((u) => !own.has(u[0]) && !BUILTIN.has(u[0])), x = free.length && free[0][0]; return x && wanted(x) && !own.has(x) && free.every((u) => u[0] === x) ? { x, at: free.map((u) => [u[1], u[2]]) } : '';
}

export function split(js0, plan) {
  const js = strip(js0), ast = A.parse(js, OPT), call = ast.body[0], fn = call && call.type === 'ExpressionStatement' && call.expression.callee; if (ast.body.length !== 1 || !fn || fn.type !== 'FunctionExpression') throw new Error('큰 스크립트가 (function () { ... })() 한 덩어리가 아닙니다');
  if (/\$(Z|L|T|D)\b/.test(js)) throw new Error('나누기가 쓰는 이름($Z, $L, $T, $D)이 원본에 있습니다');
  const body = fn.body.body, funcs = new Map(), vars = new Map(), out = new Set(), note = [];
  for (const n of body) if (n.type === 'FunctionDeclaration') funcs.set(n.id.name, n); else if (n.type === 'VariableDeclaration' && n.declarations.length === 1 && n.declarations[0].init && pure(n.declarations[0].init)) vars.set(n.declarations[0].id.name, n);
  // 나눌 수 없는 것: 다른 것을 다시 넣는 이름, new로 부르는 함수, 안쪽에 같은 이름이 또 있는 값, 앱에 들어갈 때 읽는 값
  const refs = new Map(), moves = new Map(), where = plan.parts.flatMap((p) => p.names.map((x) => [x, p.n])), to = new Map(where), want = (x) => to.has(x) && (funcs.has(x) || vars.has(x));
  for (const top of body) {
    const inFunc = top.type === 'FunctionDeclaration', mut = inFunc || top.type === 'VariableDeclaration' ? '' : only(top, (x) => vars.has(x) && want(x));
    if (mut) { if (!moves.has(mut.x)) moves.set(mut.x, []); moves.get(mut.x).push([top, mut.at]); continue; }
    walk(top, (n, up, key) => {
      if (n.type === 'AssignmentExpression' && n.left.type === 'Identifier' || n.type === 'UpdateExpression' && n.argument.type === 'Identifier') out.add((n.left || n.argument).name);
      if (n.type === 'NewExpression' && n.callee.type === 'Identifier') out.add(n.callee.name);
      if (n.type !== 'Identifier' || !vars.has(n.name) || !want(n.name) || !isRef(n, up, key)) return;
      if (up === vars.get(n.name).declarations[0] && key === 'id') return;
      if (up.type === 'VariableDeclarator' && key === 'id' || /Function/.test(up.type) && (key === 'params' || key === 'id') || up.type === 'CatchClause' && key === 'param' || up.type === 'Property' && (up.shorthand || up.value === n && key === 'value' && up.kind !== 'init') || /Pattern$/.test(up.type)) { out.add(n.name); return; }
      if (!inFunc && !lateAt(top, n)) { out.add(n.name); return; }
      if (!refs.has(n.name)) refs.set(n.name, []); refs.get(n.name).push(n);
    });
  }
  for (const x of [...out]) if (want(x)) note.push(x);
  const cut = [], chunk = new Map(plan.parts.map((p) => [p.n, []])), go = (x) => want(x) && !out.has(x);
  const fix = []; for (const [x, l] of refs) if (go(x)) for (const n of l) fix.push([n.start, n.end, '$L(' + to.get(x) + ').' + x]);
  fix.sort((a, b) => a[0] - b[0]); const text = (a, b) => { let o = '', p = a, lo = 0, hi = fix.length; while (lo < hi) { const m = lo + hi >> 1; if (fix[m][0] < a) lo = m + 1; else hi = m; } for (; lo < fix.length && fix[lo][1] <= b; lo++) { o += js.slice(p, fix[lo][0]) + fix[lo][2]; p = fix[lo][1]; } return o + js.slice(p, b); };
  for (const [x, n] of funcs) if (go(x)) { const k = to.get(x); chunk.get(k).push([n.start, x + ':' + (n.async ? 'async ' : '') + 'function' + (n.generator ? '*' : '') + text(n.id.end, n.end)]); cut.push([n.start, n.end, 'function ' + x + '(){return($Z.' + x + '||$L(' + k + ').' + x + ').apply(this,arguments)}']); }
  const tail = new Map(); for (const [x, n] of vars) if (go(x)) { const k = to.get(x); chunk.get(k).push([n.start, x + ':' + js.slice(n.declarations[0].init.start, n.declarations[0].init.end)]); cut.push([n.start, n.end, '']); for (const [m, at] of moves.get(x) || []) { if (!tail.has(k)) tail.set(k, []); let o = '', p = m.start; for (const [a, b] of at) { o += js.slice(p, a) + '$Z.' + x; p = b; } tail.get(k).push(o + js.slice(p, m.end)); cut.push([m.start, m.end, '']); } }
  // 값의 이름을 안 나누기로 했으면 그 값에 더 넣는 줄은 제자리에 둔다(cut에 넣지 않았다)
  cut.sort((a, b) => a[0] - b[0]); let main = '', p = 0; for (const [a, b, s] of cut) { main += text(p, a) + s; p = b; } main += text(p, js.length);
  const parts = new Map(); for (const pt of plan.parts) { const l = chunk.get(pt.n).sort((a, b) => a[0] - b[0]); parts.set(pt.n, 'Object.assign($Z,{\n' + l.map((x) => x[1]).join(',\n') + '\n});\n' + (tail.get(pt.n) || []).join('\n')); }
  const at = main.indexOf("'use strict';"), to1 = at + 13; if (at < 0 || at > 200) throw new Error("큰 스크립트 맨 앞에 'use strict'가 없습니다");
  main = main.slice(0, to1) + '\n' + LOADER + main.slice(to1);
  for (const [k, s] of parts) try { new vm.Script("'use strict';" + s); } catch (e) { throw new Error('조각 ' + k + ' ' + e.message); } new vm.Script(main);
  return { main, parts, note };
}
// 맨 바깥 줄이지만 나중에야 도는 자리인가(함수 안에 적힌 것). 바로 부르는 함수는 들어갈 때 돈다
const lateAt = (top, n) => { let hit = false; (function go(x, late) { if (x === n) { hit = late; return; } const isF = /Function/.test(x.type); kids(x, (y) => { if (y.start <= n.start && y.end >= n.end) { const now = x.type === 'CallExpression' && x.callee === y && /Function/.test(y.type); go(y, isF && !x.$now ? true : late); if (now) y.$now = 1; } }); })(top, false); return hit; };

// 조각을 받는 줄. 앱의 큰 함수 안에 들어가야 조각이 앱의 다른 함수와 값을 그대로 쓴다(그래서 eval로 돌린다)
//  뒤에서 받기 전에 누르면 그 자리에서 바로 받는다(동기 요청). 그래서 부르는 쪽은 나뉜 것을 몰라도 된다
const LOADER = `var $Z={},$T={},$D={};
function $L($n){
if($D[$n])return $Z;
if(!$T[$n]){var $x=new XMLHttpRequest();try{$x.open('GET',CAFE_PARTS[$n],false);$x.send()}catch($e){}
if($x.status!==200){window.cafePartFail&&window.cafePartFail($x.status);throw new Error('조각을 받지 못함 '+$n+' '+$x.status)}
$T[$n]=$x.responseText}
$D[$n]=1;eval($T[$n]+'\\n//# sourceURL='+location.origin+'/'+CAFE_PARTS[$n]);$T[$n]='';return $Z}
window.cafeParts={
left:function(){return CAFE_LATER.filter(function(n){return!$D[n]})},
need:function(){return CAFE_LATER.filter(function(n){return!$D[n]&&!$T[n]})},
get:function(n){if($D[n]||$T[n])return Promise.resolve();return this['f'+n]=this['f'+n]||fetch(CAFE_PARTS[n]).then(function(r){if(!r.ok)throw r;return r.text()}).then(function(t){$T[n]=$T[n]||t},function(e){delete cafeParts['f'+n];throw e})},
run:function(n){return this.get(n).then(function(){return new Promise(function(f){(window.requestIdleCallback||setTimeout)(f,window.requestIdleCallback?{timeout:3000}:60)})}).then(function(){$L(n)})}};
`;

export function build(html, plan = planFile()) {
  html = html.toString('utf8').replace(/\r\n/g, '\n'); const files = {}, put = (n, ext, s) => { const f = 'app/' + n + '.' + name8(s) + '.' + ext; files[f] = s; return f; };
  const list = [...html.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g)], big = list.reduce((a, b) => a[2].length > b[2].length ? a : b), sty = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].reduce((a, b) => a[1].length > b[1].length ? a : b);
  const s = split(big[2], plan), map = {}; for (const [k, t] of s.parts) map[k] = put('p' + k, 'js', t); const main = put('main', 'js', s.main);
  const first = plan.parts.filter((p) => !p.test).map((p) => p.n);
  const hangul = [...new Set((html.slice(0, big.index).replace(/<!--[\s\S]*?-->/g, '') + Object.values(files).join('')).match(/[가-힣]/g) || [])].sort().join('');   // 앱이 글꼴을 미리 받을 때 쓴다. 나눈 화면 파일에는 코드가 없어 스스로 찾지 못한다
  let o = '', p = 0; for (const m of [...list, sty].sort((a, b) => a.index - b.index)) {
    o += html.slice(p, m.index).replace(/<!--[\s\S]*?-->/g, ''); p = m.index + m[0].length;
    if (m === sty) o += '<style>' + stripCss(sty[1]) + '</style>';   // 모양은 화면 파일에 둔다. 따로 빼면 첫 화면이 그 파일을 기다리느라 늦게 뜬다
    else if (m === big) o += '<script>window.CAFE_PARTS=' + JSON.stringify(map) + ';window.CAFE_LATER=' + JSON.stringify(first) + ';window.CAFE_TXT=' + JSON.stringify(hangul) + ';</script>\n<script src="' + main + '" onerror="cafeBootFail(\'앱을 불러오는 중에 문제가 생겼어요.\')"></script>';
    else o += '<script' + m[1] + '>' + (/json/.test(m[1]) ? m[2] : strip(m[2])) + '</script>';
  } o += html.slice(p).replace(/<!--[\s\S]*?-->/g, '');
  const top = '<link rel="preload" href="' + main + '" as="script" fetchpriority="high">\n', cs = /<meta charset="utf-8">\n/.exec(o); if (!cs) throw new Error('머리에 <meta charset="utf-8">이 없습니다');
  o = o.slice(0, cs.index + cs[0].length) + top + o.slice(cs.index + cs[0].length);
  return { html: o, files, note: s.note };
}

// 메모리 안의 작은 Firebase. 실제 자료실에는 닿지 않는다. 쓰기와 읽기는 저장소의 firebase-rules.json으로 가려서, 규칙에 막히는 버그도 드러난다.
class Bad extends Error {}
function lex(s) {
  const o = []; let i = 0, m;
  while (i < s.length) {
    const r = s.slice(i), p = o[o.length - 1];
    if ((m = /^\s+/.exec(r))) { i += m[0].length; continue; }
    if (r[0] === '/' && (!p || (p.t === 'op' && p.v !== ')' && p.v !== ']'))) { m = /^\/((?:\\.|[^/\\])+)\/(i?)/.exec(r); o.push({ t: 're', v: new RegExp(m[1], m[2]) }); }
    else if ((m = /^'((?:\\.|[^'\\])*)'/.exec(r))) o.push({ t: 's', v: m[1] });
    else if ((m = /^\d+(\.\d+)?/.exec(r))) o.push({ t: 'n', v: +m[0] });
    else if ((m = /^[$A-Za-z_][$\w]*/.exec(r))) o.push({ t: 'id', v: m[0] });
    else if ((m = /^(===|!==|==|!=|&&|\|\||<=|>=|[-+*/%<>!?:().,[\]])/.exec(r))) o.push({ t: 'op', v: m[0] === '==' ? '===' : m[0] === '!=' ? '!==' : m[0] });
    else throw new Error('규칙을 읽지 못함: ' + r.slice(0, 40));
    i += m[0].length;
  }
  return o;
}
const LV = [['||'], ['&&'], ['===', '!=='], ['<', '>', '<=', '>='], ['+', '-'], ['*', '/', '%']];
function parse(src) {
  const T = lex(src); let i = 0;
  const is = (v) => T[i] && T[i].t === 'op' && T[i].v === v, eat = (v) => { if (!is(v)) throw new Error('규칙에 ' + v + ' 없음: ' + src.slice(0, 80)); i++; };
  const bin = (k) => { if (k === LV.length) return un(); let a = bin(k + 1); while (T[i] && T[i].t === 'op' && LV[k].includes(T[i].v)) { const o = T[i++].v; a = ['b', o, a, bin(k + 1)]; } return a; };
  const ex = () => { const c = bin(0); if (!is('?')) return c; i++; const a = ex(); eat(':'); return ['?', c, a, ex()]; };
  const un = () => is('!') ? (i++, ['!', un()]) : is('-') ? (i++, ['-', un()]) : post();
  const list = (end) => { const l = []; while (!is(end)) { l.push(ex()); if (is(',')) i++; } eat(end); return l; };
  const post = () => {
    const t = T[i++]; let a;
    if (t.t === 'op' && t.v === '(') { a = ex(); eat(')'); } else if (t.t === 'op' && t.v === '[') a = ['arr', list(']')]; else a = t.t === 'id' ? ['id', t.v] : ['c', t.v];
    while (is('.')) { i++; const n = T[i++].v; if (is('(')) { i++; a = ['call', a, n, list(')')]; } else a = ['get', a, n]; }
    return a;
  };
  const r = ex(); if (i !== T.length) throw new Error('규칙 끝이 남음: ' + src.slice(0, 80)); return r;
}
const at = (o, p) => { for (const k of p) { if (o === null || typeof o !== 'object') return null; o = o[k] === undefined ? null : o[k]; } return o === undefined ? null : o; };
class Snap { constructor(r, p) { this.r = r; this.p = p; } v() { return at(this.r, this.p); } }
function run(n, E) {
  const R = (x) => run(x, E), bo = (x) => { if (typeof x !== 'boolean') throw new Bad('참거짓 아님'); return x; }, nu = (x) => { if (typeof x !== 'number') throw new Bad('숫자 아님'); return x; };
  switch (n[0]) {
    case 'c': return n[1];
    case 'arr': return n[1].map(R);
    case '!': return !bo(R(n[1]));
    case '-': return -nu(R(n[1]));
    case '?': return bo(R(n[1])) ? R(n[2]) : R(n[3]);
    case 'id': if (n[1] === 'null') return null; if (n[1] === 'true') return true; if (n[1] === 'false') return false; if (!(n[1] in E)) throw new Bad('모르는 이름 ' + n[1]); return E[n[1]];
    case 'b': {
      const o = n[1]; if (o === '||') return bo(R(n[2])) || bo(R(n[3])); if (o === '&&') return bo(R(n[2])) && bo(R(n[3]));
      const a = R(n[2]), b = R(n[3]); if (o === '===') return a === b; if (o === '!==') return a !== b;
      if (o === '+' && typeof a === 'string' && typeof b === 'string') return a + b;
      if ('<><=>='.includes(o) && typeof a === 'string' && typeof b === 'string') return o === '<' ? a < b : o === '>' ? a > b : o === '<=' ? a <= b : a >= b;
      nu(a); nu(b); return { '+': a + b, '-': a - b, '*': a * b, '/': a / b, '%': a % b, '<': a < b, '>': a > b, '<=': a <= b, '>=': a >= b }[o];
    }
    case 'get': { const a = R(n[1]); if (typeof a === 'string' && n[2] === 'length') return a.length; if (a === null || typeof a !== 'object') throw new Bad('빈 것의 칸'); return a[n[2]] === undefined ? null : a[n[2]]; }
    case 'call': {
      const a = R(n[1]), f = n[2], g = n[3].map(R);
      if (a instanceof Snap) {
        const v = a.v();
        switch (f) {
          case 'val': return v; case 'exists': return v !== null; case 'parent': return new Snap(a.r, a.p.slice(0, -1));
          case 'child': if (typeof g[0] !== 'string') throw new Bad('길 아님'); return new Snap(a.r, a.p.concat(g[0].split('/').filter(Boolean)));
          case 'isNumber': return typeof v === 'number'; case 'isString': return typeof v === 'string'; case 'isBoolean': return typeof v === 'boolean';
          case 'hasChild': return at(a.r, a.p.concat(g[0])) !== null; case 'hasChildren': return g.length ? g[0].every((k) => at(a.r, a.p.concat(k)) !== null) : v !== null && typeof v === 'object';
        }
      }
      if (typeof a === 'string') { if (f === 'matches') return g[0].test(a); if (f === 'beginsWith') return a.startsWith(g[0]); if (f === 'endsWith') return a.endsWith(g[0]); if (f === 'contains') return a.includes(g[0]); if (f === 'replace') return a.split(g[0]).join(g[1]); if (f === 'toLowerCase') return a.toLowerCase(); }
      throw new Bad('모르는 부름 ' + f);
    }
  }
}
// 진짜 Firebase는 칸 이름이 0부터 이어지는 수이고 반 넘게 차 있으면 배열로 돌려준다
const list = (v) => {
  if (v === null || typeof v !== 'object') return v; const k = Object.keys(v), o = {}; for (const x of k) o[x] = list(v[x]);
  if (!k.length || !k.every((x) => /^(0|[1-9]\d{0,8})$/.test(x))) return o; const n = Math.max(...k.map(Number)) + 1; return k.length * 2 > n ? Array.from({ length: n }, (_, i) => o[i] === undefined ? null : o[i]) : o;
};
const memo = new Map();
const ev = (src, E) => { if (typeof src === 'boolean') return src; let p = memo.get(src); if (!p) memo.set(src, p = parse(src)); try { return run(p, E) === true; } catch (e) { if (e instanceof Bad) return false; throw e; } };
const clean = (o) => { if (o === null || typeof o !== 'object') return o; const r = {}; for (const k in o) { const v = clean(o[k]); if (v !== null && v !== undefined) r[k] = v; } return Object.keys(r).length ? r : null; };
const put = (o, p, v) => { if (!p.length) return v; o = o && typeof o === 'object' ? { ...o } : {}; o[p[0]] = put(o[p[0]] === undefined ? null : o[p[0]], p.slice(1), v); return o; };
const split = (s) => s.split('/').filter(Boolean);
const rank = (v) => v === null || v === undefined ? 0 : v === false ? 1 : v === true ? 2 : typeof v === 'number' ? 3 : typeof v === 'string' ? 4 : 5;
const cmp = (a, b) => rank(a) - rank(b) || (a < b ? -1 : a > b ? 1 : 0);
const PUSH = '-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz';

export class Store {
  constructor(rules, now) { this.rules = rules; this.now = now; this.data = {}; this.ears = new Set(); this.log = []; }
  step(n, k, V) { if (n && n[k] !== undefined) return n[k]; const d = n && typeof n === 'object' && Object.keys(n).find((x) => x[0] === '$'); if (d) { V[d] = k; return n[d]; } return null; }
  auth(uid) { return uid ? { uid, token: { firebase: { sign_in_provider: 'google.com' } } } : null; }
  canRead(path, uid, q = {}) {
    const p = split(path), V = {}, E = { auth: this.auth(uid), now: this.now(), root: new Snap(this.data, []), query: { orderByChild: null, orderByKey: false, equalTo: null, startAt: null, endAt: null, limitToFirst: null, limitToLast: null, ...q } };
    let n = this.rules;
    for (let i = 0; i <= p.length && n; i++) { if (n['.read'] !== undefined && ev(n['.read'], { ...E, ...V, data: new Snap(this.data, p.slice(0, i)) })) return true; if (i < p.length) n = this.step(n, p[i], V); }
    return false;
  }
  indexed(path, child) { let n = this.rules; const V = {}; for (const k of split(path)) n = this.step(n, k, V); const ix = n && n['.indexOn']; return !!ix && [].concat(ix).includes(child); }
  query(path, q) {
    let v = at(this.data, split(path)); if (!q.on || v === null || typeof v !== 'object') return v;
    const key = (k) => q.on === '$key' ? k : q.on === '$value' ? v[k] : at(v[k], split(q.on));
    let ks = Object.keys(v).sort((a, b) => cmp(key(a), key(b)) || (a < b ? -1 : 1));
    if (q.eq !== undefined) ks = ks.filter((k) => cmp(key(k), q.eq) === 0);
    if (q.from !== undefined) ks = ks.filter((k) => cmp(key(k), q.from) >= 0);
    if (q.to !== undefined) ks = ks.filter((k) => cmp(key(k), q.to) <= 0);
    if (q.first) ks = ks.slice(0, q.first); if (q.last) ks = ks.slice(-q.last);
    return ks.length ? Object.fromEntries(ks.map((k) => [k, v[k]])) : null;
  }
  // 한 번의 쓰기. 되면 null, 막히면 이유
  write(path, val, uid, patch) {
    const base = split(path), now = this.now(), E0 = { auth: this.auth(uid), now, root: new Snap(this.data, []) };
    const sv = (v) => v && typeof v === 'object' ? (v['.sv'] === 'timestamp' ? now : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, sv(x)]))) : v; val = sv(val);
    const ups = patch ? Object.keys(val || {}).map((k) => [base.concat(split(k)), val[k]]) : [[base, val === undefined ? null : val]];
    let nr = this.data; for (const [p, v] of ups) nr = put(nr, p, v); nr = clean(nr) || {};
    for (const [p] of ups) {
      let n = this.rules, ok = false; const V = {}, vs = [];
      for (let i = 0; i <= p.length; i++) { const q = p.slice(0, i), C = { ...E0, ...V, data: new Snap(this.data, q), newData: new Snap(nr, q) }; if (n && n['.write'] !== undefined && ev(n['.write'], C)) ok = true; if (n && n['.validate'] !== undefined) vs.push([n['.validate'], C, q]); if (i < p.length) n = this.step(n, p[i], V); }
      if (!ok) return '쓰기가 규칙에 막힘 ' + p.join('/');
      for (const [r, C, q] of vs) if (at(nr, q) !== null && !ev(r, C)) return '값이 규칙에 막힘 ' + q.join('/');
      const down = (n2, q, V2) => { const v = at(nr, q); if (v === null || typeof v !== 'object') return null; for (const k of Object.keys(v)) { const V3 = { ...V2 }, m = this.step(n2, k, V3), q2 = q.concat(k); if (m && m['.validate'] !== undefined && !ev(m['.validate'], { ...E0, ...V3, data: new Snap(this.data, q2), newData: new Snap(nr, q2) })) return '값이 규칙에 막힘 ' + q2.join('/'); const w = down(m, q2, V3); if (w) return w; } return null; };
      const bad = down(n, p, V); if (bad) return bad;
    }
    this.commit(nr, ups.map((u) => u[0])); return null;
  }
  commit(nr, paths) { this.data = nr; for (const e of this.ears) for (const p of paths) if (p.length >= e.p.length ? e.p.every((k, i) => k === p[i]) : p.every((k, i) => k === e.p[i])) { e.tell(p.length > e.p.length ? p.slice(e.p.length) : []); break; } }
  set(path, val) { const p = split(path); this.commit(clean(put(this.data, p, val)) || {}, [p]); }   // 점검이 미리 깔아 두는 자료(규칙을 보지 않는다)
  get(path) { return at(this.data, split(path)); }
  pushId() { let n = this.now(), s = ''; for (let i = 0; i < 8; i++) { s = PUSH[n % 64] + s; n = Math.floor(n / 64); } for (let i = 0; i < 12; i++) s += PUSH[Math.floor(Math.random() * 64)]; return s; }
  // REST 하나. uid가 undefined면 토큰이 틀린 것
  rest(req, url, body, uid, res) {
    const path = decodeURIComponent(url.pathname.replace(/\.json$/, '')), Q = url.searchParams, J = (k) => { const v = Q.get(k); return v === null ? undefined : JSON.parse(v); };
    const out = (c, o, h = {}) => { res.writeHead(c, { 'content-type': 'application/json; charset=utf-8', 'access-control-allow-origin': '*', 'cache-control': 'no-cache', ...h }); res.end(o === undefined ? '' : JSON.stringify(o)); };
    if (uid === undefined) return out(401, { error: 'Auth token is expired' });
    const q = { on: J('orderBy'), eq: J('equalTo'), from: J('startAt'), to: J('endAt'), first: J('limitToFirst'), last: J('limitToLast') };
    if (req.method === 'GET') {
      const rq = { orderByChild: q.on && q.on[0] !== '$' ? q.on : null, orderByKey: q.on === '$key', equalTo: q.eq === undefined ? null : q.eq, startAt: q.from === undefined ? null : q.from, endAt: q.to === undefined ? null : q.to, limitToFirst: q.first || null, limitToLast: q.last || null };
      if (!this.canRead(path, uid, rq)) { this.log.push({ m: '읽기 막힘', path, uid }); return out(401, { error: 'Permission denied' }); }
      if (rq.orderByChild && !this.indexed(path, q.on)) { this.log.push({ m: '색인 없음', path: path + ' ' + q.on, uid }); return out(400, { error: 'Index not defined, add ".indexOn": "' + q.on + '"' }); }
      if (/text\/event-stream/.test(req.headers.accept || '')) {
        res.writeHead(200, { 'content-type': 'text/event-stream; charset=utf-8', 'access-control-allow-origin': '*', 'cache-control': 'no-cache' });
        const e = { p: split(path), tell: (r) => res.write('event: put\ndata: ' + JSON.stringify({ path: '/' + r.join('/'), data: list(at(this.data, e.p.concat(r))) }) + '\n\n') };
        const ka = setInterval(() => res.write('event: keep-alive\ndata: null\n\n'), 30000); this.ears.add(e); e.tell([]);
        const bye = () => { clearInterval(ka); this.ears.delete(e); }; req.on('close', bye); res.on('close', bye); return;
      }
      let v = this.query(path, q); if (Q.get('shallow') === 'true' && v && typeof v === 'object') v = Object.fromEntries(Object.keys(v).map((k) => [k, true]));
      return out(200, list(v));
    }
    const w = { PUT: 1, PATCH: 1, POST: 1, DELETE: 1 }[req.method]; if (!w) return out(405, { error: 'method' });
    let val = null; if (req.method !== 'DELETE') { try { val = JSON.parse(body); } catch { return out(400, { error: 'Invalid data; couldn\'t parse JSON object.' }); } }
    const name = req.method === 'POST' ? this.pushId() : null, bad = this.write(name ? path + '/' + name : path, val, uid, req.method === 'PATCH');
    this.log.push({ m: req.method, path, val, uid, bad });
    if (bad) return out(401, { error: 'Permission denied' });
    if (Q.get('print') === 'silent') return out(204);
    return out(200, name ? { name } : req.method === 'DELETE' ? null : val);
  }
}

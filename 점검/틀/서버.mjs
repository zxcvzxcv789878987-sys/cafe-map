// 가짜 인터넷. 크롬이 부르는 모든 주소가 이 서버로 온다. 앱 파일은 저장소의 origin/main에서, 고친 파일은 준 것으로, 바깥 서비스는 예시로 답한다.
import https from 'node:https';
import tcp from 'node:net';
import { spawn } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync } from 'node:zlib';
import { makeCert } from './인증서.mjs';
import { Store } from './자료실.mjs';
import { RELAY } from '../예시/답.mjs';
import { KAKAO_MAP, KAKAO_SHARE, GOOGLE, LOTTIE } from '../예시/바깥도구.mjs';
import { build } from './나누기.mjs';
import { createHash } from 'node:crypto';
const HERE = join(dirname(fileURLToPath(import.meta.url)), '..'), OUT = join(HERE, '밖');
export const APP = 'https://cafemap.kr/', OLD = 'https://zxcvzxcv789878987-sys.github.io/cafe-map/';   // B892 지금 주소와 2026-12-24까지 쓰던 옛 주소. 둘 다 같은 앱 파일을 주고, world.moved가 1이면 옛 주소는 깃허브처럼 301로 넘긴다
const MIME = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json; charset=utf-8', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml', webp: 'image/webp', woff2: 'font/woff2', pbf: 'application/x-protobuf', txt: 'text/plain; charset=utf-8', mp4: 'video/mp4' };
const mime = (f) => MIME[f.split('.').pop().toLowerCase()] || 'application/octet-stream';
// 저장소 파일을 꺼내는 줄. git 하나를 띄워 두고 계속 묻는다
// 길만 바둑판으로 든 지도 조각(벡터 타일). 앱은 정류장과 출구를 길에 붙여 그려서, 길이 하나도 없으면 아이콘이 나오지 않는다
const vi = (n) => { const o = []; while (n > 127) { o.push(n & 127 | 128); n = Math.floor(n / 128); } o.push(n); return o; }, pb = (f, b) => [...vi(f << 3 | 2), ...vi(b.length), ...b], zz = (n) => vi(n < 0 ? -2 * n - 1 : 2 * n), str = (t) => [...Buffer.from(t)];
const line = (x0, y0, x1, y1, c) => pb(2, [...pb(2, [0, c]), 24, 2, ...pb(4, [9, ...zz(x0), ...zz(y0), 10, ...zz(x1 - x0), ...zz(y1 - y0)])]);
const ROADS = Buffer.from(pb(3, [...pb(1, str('transportation')), ...[0, 1, 2, 3, 4, 5, 6, 7].flatMap((k) => { const v = 256 + k * 512, c = k % 2; return [...line(v, -64, v, 4160, c), ...line(-64, v, 4160, v, c)]; }), ...pb(3, str('class')), ...pb(4, pb(1, str('primary'))), ...pb(4, pb(1, str('minor'))), 40, 128, 32, 120, 2]));
export class Repo {
  constructor(dir, ref) {
    this.ref = ref; this.wait = []; this.buf = []; this.size = 0; this.need = -1; this.mem = new Map();
    this.ps = spawn('git', ['-C', dir, 'cat-file', '--batch'], { stdio: ['pipe', 'pipe', 'ignore'], windowsHide: true });
    this.ps.stdout.on('data', (d) => { this.buf.push(d); this.size += d.length; this.pump(); });
  }
  pump() {
    for (;;) {
      if (this.need < 0) {
        if (this.buf.length > 1) this.buf = [Buffer.concat(this.buf)];
        const b = this.buf[0]; if (!b) return; const i = b.indexOf(10); if (i < 0) return;
        const h = b.subarray(0, i).toString(); this.buf = [b.subarray(i + 1)]; this.size -= i + 1;
        if (/ missing$/.test(h) || !/ (blob|tree) \d+$/.test(h)) { this.wait.shift()(null); continue; }
        this.need = +h.split(' ').pop();
      }
      if (this.size < this.need + 1) return;
      const b = Buffer.concat(this.buf); const v = b.subarray(0, this.need); this.buf = [b.subarray(this.need + 1)]; this.size = this.buf[0].length; this.need = -1; this.wait.shift()(v);
    }
  }
  get(f) { if (!this.mem.has(f)) this.mem.set(f, new Promise((r) => { this.wait.push(r); this.ps.stdin.write(this.ref + ':' + f + '\n'); })); return this.mem.get(f); }
  close() { try { this.ps.stdin.end(); this.ps.kill(); } catch { /* 이미 꺼짐 */ } }
}
// 어디에나 쓰는 회색 그림 하나
const PNG = (() => { const crcT = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; }); const crc = (b) => { let c = ~0 >>> 0; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; };
  const ch = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), l = Buffer.alloc(4), c = Buffer.alloc(4); l.writeUInt32BE(d.length); c.writeUInt32BE(crc(b)); return Buffer.concat([l, b, c]); };
  const mk = (w, h, a) => { const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 6; const raw = Buffer.alloc((w * 4 + 1) * h, a); for (let y = 0; y < h; y++) raw[y * (w * 4 + 1)] = 0; return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), ch('IHDR', ih), ch('IDAT', deflateSync(raw)), ch('IEND', Buffer.alloc(0))]); };
  return { gray: mk(160, 120, 0xd0), clear: mk(1, 1, 0) }; })();
const NOISE = /(^|\.)(gvt1|gvt2|gstatic|google|googlezip|googleusercontent)\.com$|^(update|optimizationguide-pa|content-autofill|safebrowsing|android\.clients|edgedl|clients\d?|passwordsleakcheck-pa|chromewebstore|www)\.(me\.)?(googleapis|google|gvt1)\.com$/;   // 크롬이 스스로 부르는 곳

export class Net {
  constructor({ dir, ref, over = {}, clock }) {
    this.repo = new Repo(dir, ref); this.over = over; this.clock = clock; this.worlds = new Map(); this.ports = new Map(); this.doors = []; this.odd = []; this.pages = new Map(); this.parts = new Map();
  }
  async start() {
    this.rules = JSON.parse((await this.file('firebase-rules.json')).toString('utf8')).rules;
    this.sv = https.createServer({ ...makeCert(), keepAliveTimeout: 60000 }, (q, r) => this.on(q, r).catch((e) => { try { r.writeHead(500); r.end(String(e)); } catch { /* 끊김 */ } }));
    this.sv.on('tlsClientError', () => {}); this.sv.on('clientError', (e, s) => s.destroy());
    await new Promise((r) => this.sv.listen(0, '127.0.0.1', r)); this.port = this.sv.address().port;
  }
  // B1367 점검에서 'index.html'은 늘 원본(src/index.html)이다. 크롬에는 원본에서 만든 것을 준다. 나누기 전의 커밋이면 index.html이 곧 원본이다
  file(f) { const o = this.over[f]; return o !== undefined ? Promise.resolve(o) : f === 'index.html' ? this.repo.get('src/index.html').then((b) => b || this.repo.get(f)) : this.repo.get(f); }
  made(b) { const k = createHash('sha1').update(b).digest('hex'); if (!this.pages.has(k)) { let r = null; try { r = build(b); } catch { /* 일부러 망가뜨리거나 자른 화면 파일은 그대로 준다 */ } if (r) for (const f in r.files) this.parts.set(f, Buffer.from(r.files[f])); this.pages.set(k, r ? Buffer.from(r.html) : b); } return this.pages.get(k); }
  // 세상마다 문(프록시)을 따로 연다. 그 문으로 들어온 것은 모두 그 세상 것이다
  async door(world) {
    const d = tcp.createServer((s) => {
      s.on('error', () => {}); s.once('data', (b) => {
        const h = b.toString('latin1'); if (!h.startsWith('CONNECT ')) { s.end('HTTP/1.1 204 No Content\r\nConnection: close\r\n\r\n'); return; }
        const port = s.remotePort; this.ports.set(port, world); s.on('close', () => this.ports.delete(port));
        s.write('HTTP/1.1 200 OK\r\n\r\n'); this.sv.emit('connection', s);
      });
    });
    await new Promise((r) => d.listen(0, '127.0.0.1', r)); this.doors.push(d); return 'http://127.0.0.1:' + d.address().port;
  }
  // 한 묶음이 쓰는 세상: 자료실, 답, 물어 온 기록이 서로 섞이지 않게 묶음마다 따로 둔다
  world(id) { let w = this.worlds.get(id); if (!w) { w = { id, db: new Store(this.rules, () => this.clock.now()), asked: [], answers: new Map(), slow: new Map(), files: new Map() }; this.worlds.set(id, w); } return w; }
  async on(q, r) {
    const host = q.headers.host || '', url = new URL('https://' + host + q.url), p = decodeURIComponent(url.pathname);
    const w = this.ports.get(q.socket.remotePort) || this.world('');
    const chunks = []; if (q.method !== 'GET' && q.method !== 'HEAD') for await (const c of q) chunks.push(c);
    const body = Buffer.concat(chunks).toString('utf8');
    const send = (code, type, b, h = {}) => { r.writeHead(code, { 'content-type': type, 'access-control-allow-origin': '*', 'content-length': Buffer.byteLength(b), ...h }); r.end(b); };
    const J = (v, code = 200) => send(code, MIME.json, JSON.stringify(v), { 'cache-control': 'no-store' });
    if (q.method === 'OPTIONS') return send(204, 'text/plain', '', { 'access-control-allow-methods': '*', 'access-control-allow-headers': q.headers['access-control-request-headers'] || '*', 'access-control-allow-private-network': 'true' });
    if (host === 'cafemap.kr' || host.endsWith('.github.io')) {
      if (p === '/mv.html') return send(200, MIME.html, readFileSync(join(HERE, '예시', 'mv.html')));   // 옛 주소의 기록을 넘기는 페이지(저장소 zxcvzxcv789878987-sys.github.io의 사본)
      if (w.moved && host !== 'cafemap.kr' && p.startsWith('/cafe-map/')) return send(301, MIME.html, '', { location: APP + q.url.slice(10) });
      const f = p.replace(/^\/(cafe-map\/)?/, '') || 'index.html';
      if (f === '빈 화면') return send(200, MIME.html, '<!doctype html><meta charset=utf-8><title>점검</title>');
      const o = w.files.get(f) || w.files.get(f.replace(/[^/]*$/, '*')), b0 = this.parts.get(f) || await this.file(f); let b = o ? await o(b0, f) : w.over && w.over[f] || b0; if (b && !b.__code && /^(index|next)\.html$/.test(f) && b.length > 1e6) b = this.made(b); if (b && b.__code) return send(b.__code, 'text/plain', ''); if (!b) { w.asked.push({ host, p, miss: 1 }); return send(404, MIME.html, '<!doctype html>404'); }
      return send(200, mime(f), b, { 'cache-control': 'max-age=600' });
    }
    if (NOISE.test(host) && !/^accounts\.google\.com$/.test(host)) return send(204, 'text/plain', '');
    const rec = { host, p, q: Object.fromEntries(url.searchParams), m: q.method, body, at: this.clock.now() }; w.asked.push(rec);
    if (host.endsWith('firebaseio.com')) {
      const bad = this.bent(w, 'firebase'); if (bad) return bad === 'cut' ? q.socket.destroy() : bad === 'slow' ? void setTimeout(() => w.db.rest(q, url, body, this.uid(url), r), 3000) : J({ error: '점검' }, 500);
      const at = [p]; if (q.method === 'PATCH') try { for (const k of Object.keys(JSON.parse(body))) at.push(p.replace(/\.json$/, '/') + k); } catch { /* 글이 아님 */ }   // 여러 자리를 한 번에 쓰면 그 자리마다 본다
      for (const [k, ms] of w.slow) if (k.startsWith('/v2/') && at.some((x) => x.startsWith(k))) { if (ms === 'cut') return q.socket.destroy(); if (ms !== 'deny') await (ms.then ? ms : new Promise((f) => setTimeout(f, ms))); else if (q.method !== 'GET') return J({ error: 'Permission denied' }, 401); }   // 자료실의 한 자리만 늦게: slow.set('/v2/rank', 900). 약속(Promise)을 주면 그것이 끝날 때까지 답을 쥐고 있는다. 쓰기만 막기: slow.set('/v2/lgt', 'deny'). 그 자리만 끊기: 'cut'
      return w.db.rest(q, url, body, this.uid(url), r);
    }
    if (host === 'securetoken.googleapis.com') { const m = /refresh_token=r-([^&]+)/.exec(body); return m ? J({ user_id: m[1], refresh_token: 'r-' + m[1], id_token: 't-' + m[1], access_token: 't-' + m[1], expires_in: '3600', token_type: 'Bearer' }) : J({ error: { message: 'TOKEN_EXPIRED' } }, 400); }
    if (host === 'identitytoolkit.googleapis.com') return J({ localId: 'u-new', idToken: 't-u-new', refreshToken: 'r-u-new', expiresIn: '3600' });
    if (host.endsWith('workers.dev')) {
      let k = p; const own = w.answers.get(k), f = own || RELAY[k]; rec.relay = 1;
      const bad = this.bent(w, k) || this.bent(w, 'relay'); if (bad === 'cut') return q.socket.destroy(); if (bad === 'err') return J({ err: 1 }, 500);
      if (!f) { if (/^\/pic\/|^\/picg/.test(k)) return send(200, 'image/png', PNG.gray); this.odd.push(host + p); return J({ err: 1 }, 404); }
      let b = null; try { b = JSON.parse(body); } catch { /* 글이 아님 */ } rec.b = b;
      const v = await f(rec.q, this.clock.now(), b, w); const go = () => v && v.__code ? J(v.v, v.__code) : J(v);
      return bad && bad.then ? void bad.then(go) : bad ? void setTimeout(go, bad === 'slow' ? 3000 : +bad || 0) : go();   // 늦게: 'slow'는 3초, 숫자는 그 밀리초, 약속이면 풀릴 때
    }
    if (host === 'tiles.openfreemap.org') {
      let bad = w.slow.get(host); if (typeof bad === 'function') bad = bad(p); if (bad === 'cut') return q.socket.destroy(); if (bad) await new Promise((f) => setTimeout(f, bad));
      if (p === '/styles/liberty') return this.out(send, 'liberty.json'); if (p === '/planet') return this.out(send, 'planet.json');
      if (p.startsWith('/sprites/')) return this.out(send, 'sprite' + (p.includes('@2x') ? '@2x' : '') + (p.endsWith('.png') ? '.png' : '.json'));
      if (p.startsWith('/natural_earth/')) return send(200, 'image/png', PNG.clear);
      return send(200, MIME.pbf, w.roads && p.startsWith('/planet/') ? ROADS : '');   // 글자 모양과 지도 조각은 빈 것. 길이 있어야 하는 묶음은 seed에서 world.roads = 1
    }
    if (host === 'unpkg.com' && /maplibre-gl\.(js|css)$/.test(p)) return this.out(send, p.split('/').pop());
    if (host === 'cdn.jsdelivr.net') return /\.css$/.test(p) ? this.out(send, 'pretendard.css') : this.out(send, existsSync(join(OUT, 'f_' + p.split('/').pop())) ? 'f_' + p.split('/').pop() : 'f_PretendardVariable.subset.91.woff2');   // 사본이 없는 글자 조각은 다른 조각을 줘서 폰 글꼴로 나오게 한다
    if (host === 'cdnjs.cloudflare.com') return send(200, MIME.js, LOTTIE);
    if (host === 'dapi.kakao.com') return send(200, MIME.js, KAKAO_MAP);
    if (host === 't1.kakaocdn.net') return send(200, MIME.js, KAKAO_SHARE);
    if (host === 'accounts.google.com') return p === '/gsi/client' ? send(200, MIME.js, GOOGLE) : send(204, 'text/plain', '');
    if (/(ytimg\.com|pstatic\.net|daumcdn\.net|kakaocdn\.net|visitkorea\.or\.kr|visitjeju\.net|cdninstagram\.com|tistory\.com)$/.test(host) && /image|\*\/\*/.test(q.headers.accept || '')) return send(200, 'image/png', PNG.gray);
    if (host === 'place.map.kakao.com') return send(200, MIME.html, '<!doctype html><meta charset=utf-8>예시 장소');
    if (/youtube(-nocookie)?\.com$/.test(host)) return send(200, MIME.html, '<!doctype html><body style="margin:0;background:#111;color:#fff">예시 영상');
    if (/geoapify\.com$|heigit\.org$|openapi\.sk\.com$/.test(host)) return J({ features: [] });
    this.odd.push(host + p); return send(404, 'text/plain', '점검에 없는 주소');
  }
  out(send, f) { const x = join(OUT, f); return existsSync(x) ? send(200, mime(f), readFileSync(x), { 'cache-control': 'max-age=600' }) : send(404, 'text/plain', '밖 폴더에 없음 ' + f); }
  uid(url) { const a = url.searchParams.get('auth'); if (!a) return null; const m = /^t-(.+)$/.exec(a); return m ? m[1] : undefined; }
  bent(w, k) { return w.slow.get(k) || w.slow.get('*'); }
  close() { this.repo.close(); for (const d of this.doors) d.close(); this.sv.closeAllConnections(); this.sv.close(); }
}

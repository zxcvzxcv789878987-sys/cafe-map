// 피드에 올릴 영상을 폰 안에서 줄인다. 외부 코드 없이 브라우저의 WebCodecs만 쓴다. 영상을 고를 때만 받는다(index.html의 vidKit).
//  영상은 H.264로 다시 만들고 소리(AAC)는 그대로 옮긴다. 결과 파일을 처음부터 새로 적으므로 찍은 곳, 찍은 때, 기기 이름이 들어갈 칸이 없다.
(function (G) {
  'use strict';
  var err = function (k, m) { var e = new Error(m || k); e.k = k; return e; };
  var S4 = function (v, o) { return String.fromCharCode(v.getUint8(o), v.getUint8(o + 1), v.getUint8(o + 2), v.getUint8(o + 3)); };
  function part(f, a, b) { return f.slice(a, b).arrayBuffer(); }
  function boxes(v, a, b) {
    var l = [], n, h; while (a + 8 <= b) { n = v.getUint32(a); h = 8; if (n === 1) { n = v.getUint32(a + 8) * 4294967296 + v.getUint32(a + 12); h = 16; } else if (!n) n = b - a; if (n < h) break; l.push({ t: S4(v, a + 4), a: a + h, b: Math.min(b, a + n), s: a }); a += n; } return l;
  }
  var kid = function (v, x, t) { return x && boxes(v, x.a, x.b).filter(function (q) { return q.t === t; })[0]; }, path = function (v, x, p) { return p.split('/').reduce(function (y, t) { return kid(v, y, t); }, x); };
  // 파일 앞뒤 어디에 있든 moov만 읽는다. 큰 영상도 통째로 읽지 않는다
  async function findMoov(f) {
    var at = 0; while (at + 8 <= f.size) { var v = new DataView(await part(f, at, Math.min(f.size, at + 16))), n = v.getUint32(0), t = S4(v, 4); if (n === 1) n = v.getUint32(8) * 4294967296 + v.getUint32(12); else if (!n) n = f.size - at; if (n < 8) break; if (t === 'moov') { if (n > 64e6) throw err('big'); return new DataView(await part(f, at, at + n)); } at += n; } throw err('type', '영상 정보를 찾지 못함');
  }
  function track(v, tk) {
    var hd = kid(v, tk, 'tkhd'), md = kid(v, tk, 'mdia'), mh = kid(v, md, 'mdhd'), kind = S4(v, kid(v, md, 'hdlr').a + 8), st = path(v, md, 'minf/stbl'); if (!st) return null;
    var v1 = v.getUint8(mh.a), ts = v.getUint32(mh.a + (v1 ? 20 : 12)), h1 = v.getUint8(hd.a), m = hd.a + (h1 ? 52 : 40), M = [v.getInt32(m), v.getInt32(m + 4), v.getInt32(m + 12), v.getInt32(m + 16)], rot = M[0] > 0 ? 0 : M[1] > 0 ? 90 : M[0] < 0 ? 180 : 270;
    var sd = kid(v, st, 'stsd'), en = boxes(v, sd.a + 8, sd.b)[0], T = { kind: kind, ts: ts, rot: rot, fmt: en.t, on: v.getUint8(hd.a + 3) & 1 }, i, k, n, o;
    if (kind === 'vide') {
      T.w = v.getUint16(en.a + 24); T.h = v.getUint16(en.a + 26); var cf = boxes(v, en.a + 78, en.b), ac = cf.filter(function (x) { return x.t === 'avcC'; })[0], hc = cf.filter(function (x) { return x.t === 'hvcC'; })[0], h2 = function (x) { return ('0' + x.toString(16)).slice(-2); };
      if (ac) { T.desc = new Uint8Array(v.buffer.slice(ac.a, ac.b)); T.codec = 'avc1.' + h2(T.desc[1]) + h2(T.desc[2]) + h2(T.desc[3]); }
      else if (hc) { var d = T.desc = new Uint8Array(v.buffer.slice(hc.a, hc.b)), cp = new DataView(d.buffer).getUint32(2), r = 0, c = []; for (i = 0; i < 32; i++) { r = r * 2 + (cp & 1); cp >>>= 1; } for (i = 6; i < 12; i++) c.push(d[i].toString(16)); while (c.length && c[c.length - 1] === '0') c.pop(); T.codec = 'hvc1.' + ['', 'A', 'B', 'C'][d[1] >> 6] + (d[1] & 31) + '.' + r.toString(16).toUpperCase() + '.' + (d[1] & 32 ? 'H' : 'L') + d[12] + (c.length ? '.' + c.join('.').toUpperCase() : ''); }
      var cl = cf.filter(function (x) { return x.t === 'colr'; })[0]; if (cl && /ncl/.test(S4(v, cl.a))) T.tr = v.getUint16(cl.a + 6);   // 16은 PQ, 18은 HLG(아이폰의 밝은 영상)
    } else if (kind === 'soun') {
      var qv = v.getUint16(en.a + 8), es = boxes(v, en.a + 28 + (qv === 1 ? 16 : qv === 2 ? 36 : 0), en.b), e2 = es.filter(function (x) { return x.t === 'esds'; })[0], wv = es.filter(function (x) { return x.t === 'wave'; })[0]; if (!e2 && wv) e2 = kid(v, wv, 'esds'); T.ch = v.getUint16(en.a + 16); T.rate = v.getUint32(en.a + 24) >>> 16; if (e2) T.esds = new Uint8Array(v.buffer.slice(e2.a, e2.b));
    } else return T;
    var z = kid(v, st, 'stsz'), fx = v.getUint32(z.a + 4), N = v.getUint32(z.a + 8), sz = new Uint32Array(N), of = new Float64Array(N), dt = new Float64Array(N), du = new Uint32Array(N), ct = new Int32Array(N), ky = new Uint8Array(N); for (i = 0; i < N; i++) sz[i] = fx || v.getUint32(z.a + 12 + i * 4);
    var co = kid(v, st, 'stco'), c6 = kid(v, st, 'co64'), cb = co || c6, cn = v.getUint32(cb.a + 4), sc = kid(v, st, 'stsc'), sn = v.getUint32(sc.a + 4), e = 0; i = 0;
    for (k = 0; k < cn && i < N; k++) { while (e + 1 < sn && v.getUint32(sc.a + 8 + (e + 1) * 12) <= k + 1) e++; o = co ? v.getUint32(cb.a + 8 + k * 4) : v.getUint32(cb.a + 8 + k * 8) * 4294967296 + v.getUint32(cb.a + 12 + k * 8); for (n = v.getUint32(sc.a + 12 + e * 12); n-- && i < N; i++) { of[i] = o; o += sz[i]; } }
    var tt = kid(v, st, 'stts'), t = 0; for (i = 0, k = 0; k < v.getUint32(tt.a + 4); k++) { var q = v.getUint32(tt.a + 8 + k * 8), w = v.getUint32(tt.a + 12 + k * 8); while (q-- && i < N) { dt[i] = t; du[i] = w; t += w; i++; } }
    var cx = kid(v, st, 'ctts'); if (cx) for (i = 0, k = 0; k < v.getUint32(cx.a + 4); k++) { q = v.getUint32(cx.a + 8 + k * 8); w = v.getInt32(cx.a + 12 + k * 8); while (q-- && i < N) ct[i++] = w; }
    var ss = kid(v, st, 'stss'); if (ss) for (k = 0; k < v.getUint32(ss.a + 4); k++) ky[v.getUint32(ss.a + 8 + k * 4) - 1] = 1; else ky.fill(1);
    var el = path(v, tk, 'edts/elst'), off = 0; if (el) { var ev = v.getUint8(el.a), en2 = v.getUint32(el.a + 4), p = el.a + 8; for (k = 0; k < en2; k++) { var mt = ev ? v.getInt32(p + 8) * 4294967296 + v.getUint32(p + 12) : v.getInt32(p + 4); if (mt >= 0) { off = mt; break; } p += ev ? 20 : 12; } }
    T.n = N; T.of = of; T.sz = sz; T.du = du; T.ky = ky; T.t = new Float64Array(N); for (i = 0; i < N; i++) T.t[i] = (dt[i] + ct[i] - off) / ts; T.len = t / ts; return T;
  }
  async function open(f) {
    var v = await findMoov(f), mv = boxes(v, 0, v.byteLength)[0], tr = boxes(v, mv.a, mv.b).filter(function (x) { return x.t === 'trak'; }).map(function (x) { return track(v, x); }).filter(Boolean), V = tr.filter(function (x) { return x.kind === 'vide' && x.n; })[0], A = tr.filter(function (x) { return x.kind === 'soun' && x.n && x.fmt === 'mp4a' && x.esds; }).sort(function (a, b) { return b.on - a.on; })[0];
    if (!V || !V.codec) throw err('type', '읽을 수 있는 영상이 아님 ' + (V ? V.fmt : '')); return { f: f, V: V, A: A || null, mute: !A, len: V.len, w: V.rot % 180 ? V.h : V.w, h: V.rot % 180 ? V.w : V.h };
  }
  // 표본을 차례로 읽는다. 4MB씩 읽어 메모리를 적게 쓴다
  function reader(f) { var a = 0, b = 0, u = null; return async function (o, n) { if (o < a || o + n > b) { a = o; b = Math.min(f.size, o + Math.max(n, 4194304)); u = new Uint8Array(await part(f, a, b)); } return u.subarray(o - a, o - a + n); }; }
  // 된다고 답하고도 아무 답 없이 멎는 방식이 있어(아이폰 시뮬레이터의 Main) 세 장을 먼저 만들어 본다
  async function tryEnc(q) {
    var n = 0, en = null, cv = G.OffscreenCanvas ? new G.OffscreenCanvas(q.width, q.height) : Object.assign(document.createElement('canvas'), { width: q.width, height: q.height }); cv.getContext('2d').fillRect(0, 0, 9, 9);
    try {
      en = new G.VideoEncoder({ output: function () { n++; }, error: function () { n = -99; } }); en.configure(q);
      for (var i = 0; i < 3; i++) { var fr = new G.VideoFrame(cv, { timestamp: i * 33333 }); en.encode(fr, { keyFrame: !i }); fr.close(); }
      await Promise.race([en.flush(), new Promise(function (r) { setTimeout(r, 4000); })]);
    } catch (e) { n = -99; } try { en.close(); } catch (e) { /* 닫힘 */ } return n > 0;
  }
  // opt: from, to(초), side(짧은 쪽), rate(초당 비트), fps, on(진행 0~1), stop()
  // 한 방식이 멎거나 못 만들면 다음 방식으로 처음부터 다시 한다
  async function fit(f, opt) {
    opt = opt || {}; var skip = [], e0; for (var k = 0; k < 4; k++) { try { return await fit1(f, opt, skip); } catch (e) { if (e.k !== 'stall' && e.k !== 'run') throw e.k === 'enc' && e0 ? e0 : e; e0 = e; if (!e.c) throw e; skip.push(e.c); } } throw e0;
  }
  async function fit1(f, opt, skip) {
    var say = opt.say || function () {}; if (!G.VideoDecoder || !G.VideoEncoder) throw err('old', 'WebCodecs가 없음');
    var I = f.V ? f : await open(f), V = I.V, A = I.A, from = opt.from || 0, to = Math.min(opt.to || I.len, I.len, from + (opt.max || 60)), side = opt.side || 720, fps = opt.fps || 30, rate = opt.rate || 1.8e6, k = Math.min(1, side / Math.min(V.w, V.h)), W = Math.round(V.w * k / 2) * 2, H = Math.round(V.h * k / 2) * 2, oW = V.rot % 180 ? H : W, oH = V.rot % 180 ? W : H;
    var dc = { codec: V.codec, codedWidth: V.w, codedHeight: V.h, description: V.desc }, ok = await G.VideoDecoder.isConfigSupported(dc).catch(function () { return { supported: false }; }); if (!ok.supported) throw err('codec', '이 기기가 풀지 못하는 영상 ' + V.codec);
    var ec = null, L = Math.max(oW, oH) > 1280 || fps > 30 ? '28' : '1f'; for (var c of ['avc1.4d00' + L, 'avc1.42e0' + L, 'avc1.6400' + L, 'avc1.4200' + L]) { if (skip.indexOf(c) >= 0) continue; var q = { codec: c, width: oW, height: oH, bitrate: rate, framerate: fps, avc: { format: 'avc' }, latencyMode: 'quality' }, s = await G.VideoEncoder.isConfigSupported(q).catch(function () { return { supported: false }; }); if (s.supported && await tryEnc(q)) { ec = q; break; } say({ 안됨: c, 지원: s.supported }); } if (!ec) throw err('enc', 'H.264로 만들지 못함');
    var cv = G.OffscreenCanvas ? new G.OffscreenCanvas(oW, oH) : Object.assign(document.createElement('canvas'), { width: oW, height: oH }), g = cv.getContext('2d', { alpha: false }), out = [], avcC = null, bad = null, lastOut = -1, nO = 0, hw = 0, nD = 0, beat = Date.now(), sig = ''; say({ 방식: ec.codec });
    // 8초 동안 들어가거나 나온 것이 하나도 없으면 멎은 것으로 본다. 앱이 뒤로 가 있던 동안은 세지 않는다
    var watch = setInterval(function () { var s = [hw, nD, out.length].join(); say({ 넣음: hw, 풀림: nD, 그림: nO, 나옴: out.length, 풀줄: de.decodeQueueSize, 만들줄: en.encodeQueueSize }); if (s !== sig || G.document && document.hidden) { sig = s; beat = Date.now(); } else if (Date.now() - beat > 8000 && !bad) bad = err('stall', '멎음 ' + s); }, 1000), till = function (p) { return Promise.race([p, new Promise(function (r) { var iv = setInterval(function () { if (bad) { clearInterval(iv); r(); } }, 200); p.then(function () { clearInterval(iv); }, function () { clearInterval(iv); }); })]); };
    var en = new G.VideoEncoder({ output: function (x, m) { var b = new Uint8Array(x.byteLength); x.copyTo(b); if (m && m.decoderConfig && m.decoderConfig.description) avcC = new Uint8Array(ArrayBuffer.isView(m.decoderConfig.description) ? m.decoderConfig.description.buffer.slice(m.decoderConfig.description.byteOffset, m.decoderConfig.description.byteOffset + m.decoderConfig.description.byteLength) : m.decoderConfig.description); out.push({ b: b, t: x.timestamp, k: x.type === 'key' }); }, error: function (e) { bad = e; } }); en.configure(ec);
    // 사파리는 H.264의 화면을 저장된 차례로 내놓기도 한다. 먼저 보일 화면이 올 때까지 들고 있다가 차례대로 그린다
    var want = V.t.map(function (x) { return Math.round(x * 1e6); }).filter(function (x) { return x >= from * 1e6 - 1e3 && x < to * 1e6; }).sort(function (p, q) { return p - q; }), wi = 0, hold = [];
    var draw = function (fr) {
      try { var t = fr.timestamp / 1e6, sl = Math.floor((t - from) * fps + .25); while (wi < want.length && want[wi] <= fr.timestamp + 1) wi++; if (bad || sl <= lastOut) return; lastOut = sl; g.save(); g.translate(oW / 2, oH / 2); g.rotate(V.rot * Math.PI / 180); g.drawImage(fr, -W / 2, -H / 2, W, H); g.restore(); var nf = new G.VideoFrame(cv, { timestamp: Math.round((t - from) * 1e6) }); en.encode(nf, { keyFrame: nO++ % (fps * 2) === 0 }); nf.close(); if (opt.on) opt.on(Math.min(1, (t - from) / (to - from))); } catch (e) { bad = bad || e; } finally { fr.close(); }
    }, drain = function (max) { while (hold.length && (hold.length > max || hold[0].timestamp <= (wi < want.length ? want[wi] : 0) + 1)) draw(hold.shift()); };
    var de = new G.VideoDecoder({ output: function (fr) {
      nD++; var t = fr.timestamp / 1e6; if (t < from - 1e-3 || t >= to || bad) { fr.close(); return; } hold.push(fr); hold.sort(function (p, q) { return p.timestamp - q.timestamp; }); drain(6);
    }, error: function (e) { bad = e; } }); de.configure(dc);
    var rd = reader(I.f), i, a = 0; for (i = 0; i < V.n; i++) if (V.ky[i] && V.t[i] <= from + 1e-3) a = i;
    for (i = a; i < V.n; i++) {
      if (bad) break; if (opt.stop && opt.stop()) { bad = err('stop'); break; } if (V.ky[i] && V.t[i] >= to) break; 
      de.decode(new G.EncodedVideoChunk({ type: V.ky[i] ? 'key' : 'delta', timestamp: Math.round(V.t[i] * 1e6), duration: Math.round(V.du[i] / V.ts * 1e6), data: await rd(V.of[i], V.sz[i]) })); hw++;
      while (!bad && (de.decodeQueueSize > 12 || en.encodeQueueSize > 12)) await new Promise(function (r) { setTimeout(r, 4); });
    }
    if (!bad) await till(de.flush().catch(function (e) { bad = bad || e; })); if (!bad) drain(0); hold.forEach(function (x) { x.close(); }); hold = []; if (!bad) await till(en.flush().catch(function (e) { bad = bad || e; })); clearInterval(watch); try { de.close(); } catch (e) { /* 닫힘 */ } try { en.close(); } catch (e) { /* 닫힘 */ }
    if (!bad && (!out.length || !avcC)) bad = err('run', '나온 화면이 없음'); if (bad) { bad = bad.k ? bad : err('run', String(bad.message || bad)); bad.c = ec.codec; throw bad; }
    var au = null; if (A && !opt.mute) { var ra = reader(I.f); au = []; for (i = 0; i < A.n; i++) if (A.t[i] >= from - .02 && A.t[i] < to) au.push({ b: (await ra(A.of[i], A.sz[i])).slice(), d: A.du[i] }); }
    return { blob: mux(out, avcC, oW, oH, to - from, A, au), w: oW, h: oH, len: to - from, frames: out.length, codec: ec.codec, sound: !!(au && au.length) };
  }
  // ----- 새 mp4 쓰기. 적는 칸은 아래에 있는 것이 전부다 -----
  var u32 = function () { var b = new Uint8Array(arguments.length * 4), v = new DataView(b.buffer); for (var i = 0; i < arguments.length; i++) v.setUint32(i * 4, arguments[i] >>> 0); return b; }, u16 = function () { var b = new Uint8Array(arguments.length * 2), v = new DataView(b.buffer); for (var i = 0; i < arguments.length; i++) v.setUint16(i * 2, arguments[i] & 65535); return b; }, str = function (s) { return Uint8Array.from(s, function (c) { return c.charCodeAt(0); }); };
  function box(t) { var n = 8, l = [].slice.call(arguments, 1), i; for (i = 0; i < l.length; i++) n += l[i].length; var b = new Uint8Array(n); new DataView(b.buffer).setUint32(0, n); b.set(str(t), 4); n = 8; for (i = 0; i < l.length; i++) { b.set(l[i], n); n += l[i].length; } return b; }
  function mux(vd, avcC, w, h, len, A, au) {
    var MAT = u32(65536, 0, 0, 0, 65536, 0, 0, 0, 0x40000000), TS = 90000, D = Math.round(len * 1000), nT = au && au.length ? 2 : 1, i, runs = function (l) { var r = []; l.forEach(function (d) { var q = r[r.length - 1]; if (q && q[1] === d) q[0]++; else r.push([1, d]); }); return u32.apply(0, [0, r.length].concat([].concat.apply([], r))); };
    vd.sort(function (a, b) { return a.t - b.t; }); var vt = vd.map(function (x) { return Math.round(x.t * TS / 1e6); }), vdur = vt.map(function (t, j) { return j + 1 < vt.length ? vt[j + 1] - t : Math.max(1, Math.round(len * TS) - t); });
    // 한 조각에 0.5초씩, 화면과 소리를 번갈아 둔다. 처음부터 끝까지 안 받아도 재생되게
    var ch = [[], []], seq = [], vi = 0, ai = 0, T = 0, aT = 0, ats = A ? A.ts : 1; while (vi < vd.length || nT > 1 && ai < au.length) { T += .5; var a = vi; while (vi < vd.length && vt[vi] / TS < T) vi++; if (vi > a) { seq.push([0, a, vi]); } a = ai; while (nT > 1 && ai < au.length && aT / ats < T) { aT += au[ai].d; ai++; } if (ai > a) seq.push([1, a, ai]); if (T > len + 10) { if (vi < vd.length) { seq.push([0, vi, vd.length]); vi = vd.length; } if (nT > 1 && ai < au.length) { seq.push([1, ai, au.length]); ai = au.length; } } }
    var L = [vd, au || []], make = function (base) {
      ch = [[], []]; var at = base; seq.forEach(function (s) { ch[s[0]].push([at, s[2] - s[1]]); for (var j = s[1]; j < s[2]; j++) at += L[s[0]][j].b.length; });
      var stbl = function (n, en, dur, ss) { var sc = [], p = 0; ch[n].forEach(function (c, j) { if (c[1] !== p) sc.push(j + 1, c[1], 1); p = c[1]; }); return box('stbl', box('stsd', u32(0, 1), en), box('stts', runs(dur)), ss || new Uint8Array(0), box('stsc', u32.apply(0, [0, sc.length / 3].concat(sc))), box('stsz', u32.apply(0, [0, 0, L[n].length]), u32.apply(0, L[n].map(function (x) { return x.b.length; }))), box('stco', u32.apply(0, [0, ch[n].length].concat(ch[n].map(function (c) { return c[0]; }))))); };
      var trak = function (id, a, b, ts, dur, hd, mh, sb) { return box('trak', box('tkhd', u32(3, 0, 0, id, 0, D, 0, 0), u16(0, hd === 'soun' ? 1 : 0, hd === 'soun' ? 256 : 0, 0), MAT, u32(a * 65536, b * 65536)), box('mdia', box('mdhd', u32(0, 0, 0, ts, dur), u16(0x55c4, 0)), box('hdlr', u32(0, 0), str(hd), u32(0, 0, 0), new Uint8Array(1)), box('minf', mh, box('dinf', box('dref', u32(0, 1), box('url ', u32(1)))), sb))); };
      var ks = []; vd.forEach(function (x, j) { if (x.k) ks.push(j + 1); }); var ve = box('avc1', u32(0), u16(0, 1, 0, 0, 0, 0, 0, 0, 0, 0, w, h), u32(0x480000, 0x480000, 0), u16(1), new Uint8Array(32), u16(24, 65535), box('avcC', avcC), box('colr', str('nclx'), u16(1, 1, 1), new Uint8Array(1)));
      var t1 = trak(1, w, h, TS, Math.round(len * TS), 'vide', box('vmhd', u32(1, 0, 0)), stbl(0, ve, vdur, box('stss', u32.apply(0, [0, ks.length].concat(ks))))), t2 = new Uint8Array(0);
      if (nT > 1) { var ad = au.map(function (x) { return x.d; }); t2 = trak(2, 0, 0, A.ts, ad.reduce(function (p, q) { return p + q; }, 0), 'soun', box('smhd', u32(0, 0)), stbl(1, box('mp4a', u32(0), u16(0, 1), u32(0, 0), u16(A.ch || 2, 16, 0, 0), u32(Math.min(65535, A.rate || A.ts) * 65536), box('esds', A.esds)), ad)); }
      return box('moov', box('mvhd', u32(0, 0, 0, 1000, D, 65536), u16(256, 0), u32(0, 0), MAT, u32(0, 0, 0, 0, 0, 0, nT + 1)), t1, t2);
    };
    var ft = box('ftyp', str('isom'), u32(512), str('isomiso2avc1mp41')), mv = make(0); mv = make(ft.length + mv.length + 8); var n = 8, ps = [ft, mv]; L.forEach(function (l) { l.forEach(function (x) { n += x.b.length; }); }); var hd = new Uint8Array(8); hd.set(u32(n)); hd.set(str('mdat'), 4); ps.push(hd); seq.forEach(function (s) { for (i = s[1]; i < s[2]; i++) ps.push(L[s[0]][i].b); }); return new Blob(ps, { type: 'video/mp4' });
  }
  G.vidFit = { open: open, fit: fit };
})(typeof window !== 'undefined' ? window : self);

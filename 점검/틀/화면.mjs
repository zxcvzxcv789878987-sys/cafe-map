// 폰 화면 하나. 누르기, 끌기, 글 쓰기, 뒤로 가기, 훑어보기를 사람이 하듯 한다.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { APP } from './서버.mjs';
// B1367 나중에 받는 조각을 화면을 멈춘 채 받으면(동기 요청) 실패로 본다. 적힌 이름이 점검/틀/나중코드.json에 있으면 거기서 빼서 처음 코드로 옮긴다
const SYNC = `;(function(){var X=XMLHttpRequest.prototype,f=X.open;X.open=function(m,u,a){if(a===false&&/^app\\/p[1-8]/.test(u))console.error('나중 코드를 멈춰서 받음 '+u+' '+new Error().stack.split('\\n').slice(2,8).map(function(x){return x.trim().split(' ')[1]}).join(' < '));return f.apply(this,arguments)}})();`;
const INNER = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '안쪽.js'), 'utf8') + SYNC;
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const UA = {
  android: { userAgent: 'Mozilla/5.0 (Linux; Android 14; SM-S921N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/139.0.0.0 Mobile Safari/537.36', platform: 'Linux armv81' },
  pc: { userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36', platform: 'Win32' },
  iphone: { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1', platform: 'iPhone' },
};
const Q = (t) => t instanceof RegExp ? { re: t.source } : typeof t === 'object' ? t : /^[#.[]/.test(t) ? { css: t } : { text: t };
// 자료를 칸으로 나눠 둔 폴더는 없는 칸을 불러 404가 나는 것이 정해진 일이다(그 글자로 시작하는 정류장이 없음). 그 밖의 앱 파일이 없으면 실패
const TILE = /(?:cafe-map|cafemap\.kr)\/(busidx|parkidx|bus|park|taxi|bopp|info|legal|vt|rtiles|cn)\//;
export class Fail extends Error {}

export class Phone {
  constructor(chrome, world, o) { this.c = chrome; this.world = world; this.o = o; this.errs = []; this.reqs = new Map(); this.tm = Phone.tm(); }
  static tm() { return { calm: 0, look: 0, go: 0, n: 0, why: {} }; }   // 어디에 시간이 갔나
  static async open(chrome, net, ctx, world, o) {
    const p = new Phone(chrome, world, o); p.net = net;
    const { targetId } = await chrome.send('Target.createTarget', { url: 'about:blank', browserContextId: ctx, width: o.w || 375, height: o.h || 812, newWindow: true });
    p.tid = targetId; p.sid = (await chrome.send('Target.attachToTarget', { targetId, flatten: true })).sessionId;
    chrome.on(p.sid, (m, a) => p.event(m, a));
    const S = (m, a) => p.cdp(m, a), pc = o.phone === 'pc'; p.pc = pc;
    await Promise.all([S('Page.enable'), S('Runtime.enable'), S('Log.enable'), S('Network.enable'), S('Emulation.setDeviceMetricsOverride', { width: o.w || 375, height: o.h || 812, deviceScaleFactor: o.dpr || 1, mobile: !pc, screenWidth: o.w || 375, screenHeight: o.h || 812 }),
      S('Emulation.setTouchEmulationEnabled', pc ? { enabled: false } : { enabled: true, maxTouchPoints: 5 }), o.inset ? S('Emulation.setSafeAreaInsetsOverride', { insets: { top: o.inset[0], bottom: o.inset[1] } }) : 0, S('Emulation.setFocusEmulationEnabled', { enabled: true }), S('Emulation.setEmulatedMedia', { features: [['prefers-reduced-motion', o.less ? 'reduce' : 'no-preference'], ['prefers-color-scheme', o.dark ? 'dark' : 'light']].map(([name, value]) => ({ name, value })) }), S('Emulation.setUserAgentOverride', { ...UA[o.phone || 'android'], acceptLanguage: 'ko-KR,ko' }), S('Emulation.setTimezoneOverride', { timezoneId: 'Asia/Seoul' }),
      S('Page.addScriptToEvaluateOnNewDocument', { source: INNER.replace('__OPT__', () => JSON.stringify({ off: net.clock.off, store: o.store || null, geo: o.geo || null, who: o.uid || 'x', noti: o.noti || 'granted', bars: o.bars || null, old: o.old || 0 })) })]);
    return p;
  }
  cdp(m, a, ms) { return this.c.send(m, a, this.sid, ms); }
  event(m, a) {
    if (m === 'Runtime.exceptionThrown') { const d = a.exceptionDetails, x = d.exception || {}; this.errs.push('오류: ' + String(x.description || x.value || d.text).split('\n')[0].slice(0, 260) + ' ' + Phone.at(d)); }
    else if (m === 'Runtime.consoleAPICalled' && (a.type === 'error' || a.type === 'assert')) this.errs.push('콘솔 오류: ' + a.args.map((x) => x.value || x.description || x.type).join(' ').slice(0, 260));
    else if (m === 'Log.entryAdded' && a.entry.level === 'error' && !(a.entry.source === 'network' && (!/github\.io\/cafe-map|cafemap\.kr\/(?!favicon\.ico)/.test(a.entry.url || '') || TILE.test(a.entry.url)))) this.errs.push((/ERR_PROXY_CONNECTION_FAILED/.test(a.entry.text) ? '점검의 연결이 끊김(앱 탓 아님): ' : '콘솔 오류: ') + a.entry.text.slice(0, 200) + ' ' + (a.entry.url || '').slice(0, 120));
    else if (m === 'Network.requestWillBeSent') { if ((a.type === 'Fetch' || a.type === 'XHR') && !/\/vt\/|openfreemap/.test(a.request.url)) this.reqs.set(a.requestId, [Date.now(), a.request.url.replace(/^https:\/\//, '').split('?')[0].slice(0, 90)]); }
    else if (m === 'Network.loadingFinished' || m === 'Network.loadingFailed') this.reqs.delete(a.requestId);
    else if (m === 'Page.javascriptDialogOpening') { this.errs.push('기본 알림 창이 뜸: ' + a.message); this.cdp('Page.handleJavaScriptDialog', { accept: true }).catch(() => {}); }
    else if (m === 'Inspector.targetCrashed') this.errs.push('화면이 죽음');
  }
  // 오류가 난 자리: 앱 파일의 줄 번호를 안쪽부터 네 개까지
  static at(d) { const f = ((d.stackTrace || {}).callFrames || []).filter((c) => /cafe-map\/|cafemap\.kr\//.test(c.url)).slice(0, 4).map((c) => (c.url.split('/').pop().split('?')[0] || 'index.html') + ':' + (c.lineNumber + 1) + (c.functionName ? ' ' + c.functionName : '')); return f.length ? '(' + f.join(' < ') + ')' : d.url ? d.url.split('/').pop() + ':' + (d.lineNumber + 1) : ''; }
  // 규칙에 막힌 쓰기와 읽기(자료실이 적어 둔 것). 두 번 겹쳐 올린 원두 기록은 앱이 받아서 다시 올리는 것이 정해진 일이라 뺀다
  dbBad() { const o = []; for (const x of this.world.db.log.splice(0)) if ((x.bad || / /.test(x.m)) && !(x.m === 'PUT' && /^\/?v2\/xp\/[^/]+$/.test(x.path) && x.val && x.val.rv)) o.push('서버 규칙에 막힘: ' + x.m + ' ' + x.path + (x.bad ? ' (' + x.bad + ')' : '')); return o; }
  // 그 칸을 손가락으로 누르고 있는 모양(:active)으로 굳힌 채 f를 부른다. 흉내 낸 손가락은 누름 표시가 뜨는 때가 들쭉날쭉하다
  async pressed(css, f) {
    await this.cdp('DOM.enable'); await this.cdp('CSS.enable'); const d = await this.cdp('DOM.getDocument', { depth: 0 }), n = await this.cdp('DOM.querySelector', { nodeId: d.root.nodeId, selector: css }); if (!n.nodeId) throw new Fail(css + ' 없음');
    try { await this.cdp('CSS.forcePseudoState', { nodeId: n.nodeId, forcedPseudoClasses: ['active'] }); await wait(250); return await f(); } finally { await this.cdp('CSS.forcePseudoState', { nodeId: n.nodeId, forcedPseudoClasses: [] }).catch(() => {}); await this.cdp('CSS.disable').catch(() => {}); await this.cdp('DOM.disable').catch(() => {}); }
  }
  // 화면 안에서 셈하기. f는 함수나 글, a는 넘길 값
  async run(f, ...a) {
    const r = await this.cdp('Runtime.evaluate', { expression: typeof f === 'function' ? '(' + f + ')(' + a.map((x) => JSON.stringify(x)).join(',') + ')' : f, awaitPromise: true, returnByValue: true, userGesture: true }).catch((e) => { if (/reference chain/.test(e.message)) return { result: {} }; throw e; });   // 지도처럼 글로 옮길 수 없는 값은 버린다
    if (r.exceptionDetails) { const x = r.exceptionDetails.exception || {}; throw new Error('화면 안 셈이 멈춤: ' + String(x.description || x.value || r.exceptionDetails.text).slice(0, 300)); }
    return r.result.unserializableValue === undefined ? r.result.value : Number(r.result.unserializableValue);   // -0과 NaN은 글로 온다
  }
  // 될 때까지 기다린다. 안 되면 what이 적힌 실패
  async until(f, ms = 4000, what = '기다린 것', ...a) {
    const src = typeof f === 'function' ? '(' + f + ')(' + a.map((x) => JSON.stringify(x)).join(',') + ')' : f;
    const t = Date.now(); let v = null;   // 기다리는 동안 앱이 스스로 다시 불러와도(켜다 막힌 때) 이어서 기다린다. 크롬은 30초 안에 답이 없으면 끊으니 한 번에 20초씩 묻는다
    for (let left = ms; left > 0; left = ms - (Date.now() - t)) try { v = await this.run('new Promise(function(ok){var t0=performance.now(),go=async function(){var v;try{v=await(' + src + ')}catch(e){v=null}if(v)return ok(typeof v==="object"?1:v);if(performance.now()-t0>' + Math.min(left, 20000) + ')return ok(null);setTimeout(go,30)};go()})'); if (v) break; } catch (e) { if (!/navigated or closed|context/.test(e.message)) throw e; await wait(60); }
    if (!v) throw new Fail(what + ' (' + ms / 1000 + '초 기다림)'); return v;
  }
  async go(search = '', o = {}) { const t = Date.now(); try { return await this.go0(search, o); } finally { this.tm.go += Date.now() - t; } }
  async go0(search, o) {
    const T = Date.now(), mark = (k) => { this.tm.why['켜기 ' + k] = (this.tm.why['켜기 ' + k] || 0) + Date.now() - T; };
    this.reqs.clear(); await this.cdp('Page.navigate', { url: (o.at || APP) + search });
    if (o.raw) return; await this.until('document.readyState!=="loading"', 25000, '앱이 켜지지 않음'); mark('글 읽음'); await this.until('window.cafeMap', 25000, '앱이 켜지지 않음'); mark('지도 만듦');
    await this.until('document.readyState==="complete"&&window.cafeMap&&!document.getElementById("splash")&&document.getElementById("loading").hidden', 25000, '앱이 켜지지 않음'); mark('시작 화면 걷힘');
    // 처음에는 내 위치로 날아간다. 그 자리에 닿을 때까지 본다
    if (o.fly !== false && this.o.geo && this.o.geo.mode === 'ok' && !/[?&](nt|nid|c|sh|lj|to|w)=/.test(search)) { const t = Date.now(); while (Date.now() - t < 5000 && !await this.run((a) => { const c = cafeMap.getCenter(); return Math.abs(c.lng - a[0]) < .01 && Math.abs(c.lat - a[1]) < .01 && !cafeMap.isMoving(); }, this.o.geo.at)) await wait(60); }
    mark('내 자리에 닿음'); await this.calm(o.calm || 3000); mark('다 멎음'); this.at0 = await this.run('(function(){var c=cafeMap.getCenter();return [c.lng,c.lat,cafeMap.getZoom()]})()');
  }
  // 켰을 때의 지도 자리로. 줄마다 같은 자리에서 시작해야 앞 줄이 무엇이었는지에 따라 결과가 달라지지 않는다
  async spot() { if (!this.at0) return; await this.run((a) => { const c = cafeMap.getCenter(); if (Math.abs(c.lng - a[0]) > 1e-4 || Math.abs(c.lat - a[1]) > 1e-4 || Math.abs(cafeMap.getZoom() - a[2]) > .02) cafeMap.jumpTo({ center: [a[0], a[1]], zoom: a[2] }); }, this.at0); await this.calm(1500); }
  // 움직임과 받는 중인 것이 잦아들 때까지(길어야 ms)
  async calm(ms = 1500, map) { const t = Date.now(); try { return await this.calm0(ms, map); } finally { this.tm.calm += Date.now() - t; } }
  async calm0(ms, map) {
    const t = Date.now(); let ok = 0;
    while (Date.now() - t < ms) {
      const t1 = Date.now(); let y = await this.run('window.__J?window.__J.busy(' + (map ? 1 : 0) + '):""'); const old = Date.now() - 4000; if (!y) for (const [, x] of this.reqs) if (x[0] > old) { y = '받는 중 ' + x[1]; break; }
      if (!y) { if (++ok >= 2) return; } else ok = 0; await wait(ok ? 25 : 40); if (y) this.tm.why[y] = (this.tm.why[y] || 0) + Date.now() - t1;
    }
  }
  async touch(type, pts) { await this.cdp('Input.dispatchTouchEvent', { type, touchPoints: pts.map((p, i) => ({ x: p[0], y: p[1], id: i })) }); }
  // 누르기와 떼기는 앞의 답을 기다리지 않고 잇달아 보낸다. 답을 기다렸다 떼면 느린 컴퓨터에서 0.5초가 넘어 길게 누른 것이 된다
  async tapAt(x, y) {
    this.tm.n++; if (!this.pc) { await Promise.all([this.touch('touchStart', [[x, y]]), this.touch('touchEnd', [])]); this.was = { x, y, t: Date.now() }; return; }
    const ms = (type, clickCount) => this.cdp('Input.dispatchMouseEvent', { type, x, y, button: clickCount ? 'left' : 'none', clickCount });
    await ms('mouseMoved', 0); await Promise.all([ms('mousePressed', 1), ms('mouseReleased', 1)]); this.was = { x, y, t: Date.now() };
  }
  // 앱이 켜지기 전에 화면 안에서 돌릴 글을 더한다(다음에 켤 때부터)
  before(js) { return this.cdp('Page.addScriptToEvaluateOnNewDocument', { source: 'if (/github\\.io$|^cafemap\\.kr$/.test(location.hostname)) {' + (typeof js === 'function' ? '(' + js + ')()' : js) + '}' }); }
  // 누를 자리만 알아 둔다
  async aim(q, o = {}) { const a = await this.run('window.__J.aim(' + JSON.stringify(Q(q)) + ',' + JSON.stringify({ in: o.in, nth: o.nth }) + ')'); if (a.why) throw new Fail(this.say(q) + ' 누를 수 없음. ' + a.why); return a; }
  // 글자나 CSS로 찾아 누른다. o: { in: 안에서만, nth: 몇째(0부터), ms: 나타나기를 기다릴 때 }
  async tap(q, o = {}) {
    const t0 = Date.now(), ms = o.ms || 3000; let a;
    for (;;) {
      a = await this.run('window.__J.aim(' + JSON.stringify(Q(q)) + ',' + JSON.stringify({ in: o.in, nth: o.nth }) + ')');
      if (!a.why) { await wait(30); const b = await this.run('window.__J.aim(' + JSON.stringify(Q(q)) + ',' + JSON.stringify({ in: o.in, nth: o.nth }) + ')'); if (!b.why && Math.abs(a.x - b.x) < 1 && Math.abs(a.y - b.y) < 1) { a = b; break; } }   // 움직이는 동안은 기다린다
      if (Date.now() - t0 > ms) break; await wait(50);
    }
    if (a.why) throw new Fail(this.say(q) + ' 누를 수 없음. ' + a.why + '. 지금 보이는 버튼: ' + (await this.run('window.__J.texts()')).join(' | ').slice(0, 400));
    // 앱은 0.35초 안에 같은 자리(24px)에서 다른 것이 눌리면 두 번 누른 것으로 보고 버린다. 새 화면이 뜨자마자 누르면 여기에 걸려 가끔 실패했다. 사람처럼 쉬었다가 누른다. 같은 것을 calm: 0으로 이어 누르는 것은 일부러 빨리 누르는 것이라 그대로 둔다
    const L = this.was, key = JSON.stringify([Q(q), o.in || '', o.nth || 0]), gap = L ? Date.now() - L.t : 1e9; if (gap < 420 && Math.hypot(a.x - L.x, a.y - L.y) < 24 && !(o.calm === 0 && key === this.wasKey)) await wait(420 - gap); this.wasKey = key;
    const n = this.flung && Date.now() - this.flung < 2500 ? await this.run('window.__J.clicks') : null; this.flung = 0;
    await this.tapAt(a.x, a.y); if (n !== null) { await wait(150); if (await this.run('window.__J.clicks') === n) await this.tapAt(a.x, a.y); }   // 밀어서 아직 흐르는 화면은 첫 손길에 멈추기만 한다. 사람처럼 한 번 더 누른다
    if (o.calm !== 0) await this.calm(o.calm || 900); return a;
  }
  say(q) { return q instanceof RegExp ? String(q) : typeof q === 'object' ? q.css || q.text : "'" + q + "'"; }
  async hold(x, y, ms = 650) { await this.touch('touchStart', [[x, y]]); await wait(ms); await this.touch('touchEnd', []); await this.calm(); }
  // 손가락으로 끌기. ms 동안 고르게 움직인다
  async drag(x0, y0, x1, y1, ms = 200, o = {}) {
    this.flung = Date.now();
    await this.touch('touchStart', [[x0, y0]]); const n = Math.max(3, Math.round(ms / 16));
    for (let i = 1; i <= n; i++) { await this.touch('touchMove', [[x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]]); if (o.each) await o.each(i / n); else await wait(8); }
    if (o.stay) await wait(o.stay); if (o.keep) return; await this.touch('touchEnd', []); await wait(420); await this.calm(o.calm || 1200); this.flung = Date.now();   // 끌고 나서 사람이 다음 것을 누르기까지. 앱도 끈 직후의 누름은 0.4초 동안 버린다
  }
  async type(t, q) { if (q) await this.tap(q); await this.until('(function(){var a=document.activeElement;return a&&/^(INPUT|TEXTAREA)$/.test(a.tagName)&&!a.readOnly&&!a.disabled})()', 1500, '글 쓰는 칸이 잡히지 않아 "' + t + '"을 칠 수 없음'); await this.run('(function(){var a=document.activeElement;if(a&&a.select&&a.value)a.select()})()'); await this.cdp('Input.insertText', { text: t }); await this.calm(900); }
  async key(k) { const c = { Enter: 13, Escape: 27, Backspace: 8 }[k]; for (const type of ['keyDown', 'keyUp']) await this.cdp('Input.dispatchKeyEvent', { type, key: k, code: k, windowsVirtualKeyCode: c, ...(k === 'Enter' && type === 'keyDown' ? { text: '\r' } : {}) }); await this.calm(); }
  depth() { return this.run('window.__J.depth()'); }
  top() { return this.run('window.__J.top()'); }
  async back() { await this.run('history.back()'); await wait(60); await this.calm(900); }
  // 뒤로 한 번에 정확히 한 칸만 가는지 본다. 닫힌 뒤 맨 위에 있어야 할 것(text나 CSS)을 to에 준다. 창 안의 하위 화면끼리는(채팅에서 그룹) 앱이 뺀 칸을 바로 다시 채우므로 to가 보이면 칸 수가 줄지 않아도 된다
  async back1(to) { const d = await this.depth(); await this.back(); const e = await this.depth(); if (d > 0 && e !== d - 1 && !(to && e >= d)) throw new Fail('뒤로 한 번에 ' + d + '칸에서 ' + e + '칸이 됨(한 칸이어야 함)'); if (to) await this.sees(to, { what: '뒤로 간 뒤 ' + this.say(to) + ' 화면이 아님' }); }
  // 지도 첫 화면까지 뒤로만 눌러 돌아온다. 안드로이드는 첫 화면에도 기록 한 칸이 깔려 있다(한 번 더 누르면 종료)
  get base() { return (this.o.phone || 'android') === 'android' ? 1 : 0; }
  // 화면 크기를 바꾼다(자판이 올라와 보이는 칸이 줄어든 것처럼). h를 안 주면 처음 크기로
  async size(h, w) { const o = this.o; await this.cdp('Emulation.setDeviceMetricsOverride', { width: w || o.w || 375, height: h || o.h || 812, deviceScaleFactor: o.dpr || 1, mobile: !this.pc, screenWidth: o.w || 375, screenHeight: o.h || 812 }); await wait(120); await this.calm(1500); }
  async home() {
    for (let k = 0; k < 16; k++) {   // 알림으로 새로 들어온 화면은 아직 손을 안 대서 바닥이 한 칸 낮다. 창이 남아 있으면 한 번 더 뒤로 간다
      const d = await this.depth(), t = await this.top(); if (t === 'map' && (d <= this.base || this.pc && d < 2)) return;
      if (d <= this.base && await this.run('!document.getElementById("panel").hidden')) await this.tap('[data-tab=map]'); else if (d > 0) await this.back(); else return;
    }
    throw new Fail('뒤로를 16번 눌러도 지도로 돌아오지 않음. 맨 위 ' + await this.top());
  }
  has(q, inn) { return this.run('window.__J.has(' + JSON.stringify(Q(q)) + ',' + JSON.stringify(inn || null) + ')'); }
  async sees(q, o = {}) { const t = Date.now(); while (Date.now() - t < (o.ms || 4000)) { if (await this.has(q, o.in)) return; await wait(50); } throw new Fail((o.what || this.say(q) + ' 보이지 않음') + '. 보이는 글: ' + (await this.run('window.__J.seen(' + JSON.stringify(o.in || null) + ')')).slice(0, 260)); }
  async gone(q, o = {}) { const t = Date.now(); while (Date.now() - t < (o.ms || 3000)) { if (!await this.has(q, o.in)) return; await wait(50); } throw new Fail(this.say(q) + ' 사라지지 않음'); }
  rect(css) { return this.run((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, r: r.right, b: r.bottom }; }, css); }
  text(css) { return this.run((s) => { const e = document.querySelector(s); return e ? e.innerText.replace(/\s+/g, ' ').trim() : null; }, css); }
  // 화면을 훑어 겹침, 잘림, 빈 화면, 끝나지 않는 회색 줄을 찾는다
  async look(o = {}) { await this.calm(o.calm || 1500); const t = Date.now(); try { await this.look0(o); } finally { this.tm.look += Date.now() - t; } }
  async look0(o) { let b = []; for (let k = 0; k < 6; k++) { b = await this.run('window.__J.look(' + JSON.stringify({ skip: (o.skip || []).concat(Phone.skip), inset: this.o.inset || this.o.bars }) + ')'); if (!b.length) return; await wait(250); } throw new Fail(b.slice(0, 4).join(' / ')); }
  // 지금 맨 위 판의 버튼을 하나씩 다 눌러 본다. 새 화면이 열리면 훑어보고 뒤로 한 칸 돌아온다.
  //  o: { in: 볼 칸, skip: 안 누를 이름(정규식), open: 닫혔을 때 다시 여는 함수, deep: 열린 화면도 몇 겹까지 들어갈지, on: 하나 끝날 때마다 }
  async walk(o = {}) {
    const bad = [], d0 = await this.depth(), t0 = await this.top(), list = await this.run('window.__J.btns(' + JSON.stringify(o.in || null) + ')'), path = o.path || '';
    for (const b of list) {
      if (o.skip && o.skip.test(b.k)) continue; const at = path + b.k; let note = '';
      const say = (m) => { bad.push(at + ': ' + m); note += ' ! ' + m; };
      if (await this.depth() !== d0 || await this.top() !== t0) { await this.home(); if (o.open) await o.open(); else break; if (await this.top() !== t0) { say('다시 열리지 않음'); break; } }
      const a = await this.run('window.__J.aimAt(' + JSON.stringify(o.in || null) + ',' + JSON.stringify(b.k) + ',' + b.n + ')'); if (a.why) { if (o.on) o.on(at, a.why); continue; }
      await this.tapAt(a.x, a.y); await wait(60); await this.calm(1600);
      const d1 = await this.depth(), t1 = await this.top(); let l = await this.run('window.__J.look({})'); if (l.length) { await wait(400); await this.calm(1500); l = await this.run('window.__J.look(' + JSON.stringify({ skip: Phone.skip, inset: this.o.inset || this.o.bars }) + ')'); } for (const x of l) say(x);
      if (d1 > d0) for (const x of await this.run('window.__J.end()')) say(x);
      if (this.errs.length) for (const x of [...new Set(this.errs.splice(0))]) say(x);
      if (o.shot && note) await o.shot(at + note);
      if (o.deep && d1 > d0) bad.push(...await this.walk({ ...o, in: null, deep: o.deep - 1, path: at + ' > ', open: null }));
      if (d1 > d0) { const d2 = await this.depth(); if (d2 >= d1) { await this.back(); const d3 = await this.depth(); if (d3 !== d2 - 1) say('뒤로 한 번에 ' + d2 + '칸에서 ' + d3 + '칸'); } }
      if (this.errs.length) for (const x of [...new Set(this.errs.splice(0))]) say('뒤로 간 뒤 ' + x);
      if (o.on) o.on(at, d0 + '>' + d1 + ' ' + t1 + note);
    }
    return bad;
  }
  leave() { return this.run('window.__J.away(true)'); }   // 앱에서 나감
  async enter() { await this.run('window.__J.away(false)'); await wait(150); await this.calm(2500); }   // 앱에 들어옴
  move(at, o) { return this.run((a, b) => { window.__J.move(a, b); }, at, o || {}); }   // 폰이 그 자리로 옮겨 감. o: { speed 초속 m, acc 오차 m }
  async shot(file) { try { const r = await this.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 80 }, 8000); mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, Buffer.from(r.data, 'base64')); return file; } catch { return null; } }
  // 움직이는 동안 장면마다 잰다. const 끝 = await p.film(() => 잴 값 또는 '잴 식'); (누르거나 끌기) const l = await 끝();  l은 [[지난 밀리초, 값], …]
  async film(f) { const F = typeof f === 'function' ? String(f) : 'function(){return ' + f + '}'; await this.run('(function(){var R=window.__film={on:1,l:[]},f=' + F + ',t=performance.now(),go=function(){if(!R.on)return;try{R.l.push([Math.round(performance.now()-t),f()])}catch(e){}requestAnimationFrame(go)};go()})()'); return () => this.run('(window.__film.on=0,window.__film.l)'); }
  asked(path) { return this.world.asked.filter((x) => x.p === path); }
  answer(path, f) { this.world.answers.set(path, f); }
  async close() { this.c.off(this.sid); try { await this.c.send('Target.closeTarget', { targetId: this.tid }); } catch { /* 이미 닫힘 */ } }
}
Phone.skip = [];

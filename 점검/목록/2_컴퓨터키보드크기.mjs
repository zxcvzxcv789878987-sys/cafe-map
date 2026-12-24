// B1071~B1074, B1080 컴퓨터와 태블릿: 키보드로 쓰기, 창 크기를 바꾸거나 태블릿을 돌리기, 마우스를 올렸을 때(2026-12-24 B1049에서 찾음)
import { ok, same, near, openCafe, search, settings, route, spotOf, wait, 사람 } from '../틀/손.mjs';
const { ME, PAL, SPOT, phone, people } = 사람;
const seed = (db, now) => { people(db, now, ME, PAL); };
const pc = { ...phone(ME, SPOT.강남), phone: 'pc', w: 1366, h: 768 }, pad = { ...phone(ME, SPOT.강남), w: 820, h: 1180 };
const CODE = { Tab: 9, Enter: 13, Escape: 27, ' ': 32 };
const key = async (p, k, shift) => { const t = k === 'Enter' ? '\r' : k === ' ' ? ' ' : null, b = { key: k, code: k === ' ' ? 'Space' : k, windowsVirtualKeyCode: CODE[k], modifiers: shift ? 8 : 0 }; await p.cdp('Input.dispatchKeyEvent', { type: t ? 'keyDown' : 'rawKeyDown', ...b, ...(t ? { text: t } : {}) }); await p.cdp('Input.dispatchKeyEvent', { type: 'keyUp', ...b }); await wait(k === 'Tab' ? 40 : 500); if (k !== 'Tab') await p.calm(1500, 1); };
// 지금 초점이 있는 곳: 이름과, 그 창 안인지, 눈에 보이는지
const foc = (p, box) => p.run((box) => { const a = document.activeElement; if (!a || a === document.body) return { n: '' }; const l = a.tagName === 'INPUT' && a.closest('label') || a, r = l.getBoundingClientRect(), t = document.elementFromPoint(Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2))), w = box && document.querySelector(box); return { n: ((a.getAttribute('aria-label') || l.textContent || a.id || a.tagName) + '').replace(/\s+/g, ' ').trim().slice(0, 40), inn: !!w && w.contains(a), see: !!t && (l.contains(t) || t.contains(l)) }; }, box || '');
// 글이나 CSS로 찾은 버튼에 초점을 둔다
const at = async (p, q, box = 'body') => ok(await p.run((q, box) => { const l = q[0] === '#' || q[0] === '.' || q[0] === '[' ? [...document.querySelectorAll(q)] : [...document.querySelectorAll(box + ' button,' + box + ' a')].filter((x) => ((x.getAttribute('aria-label') || '') + ' ' + x.textContent).replace(/\s+/g, ' ').includes(q)), e = l.find((x) => x.getClientRects().length); if (!e) return false; e.scrollIntoView({ block: 'nearest' }); e.focus(); return document.activeElement === e; }, q, box), q + ' 버튼에 초점을 둘 수 없음');
const kind = (p) => p.run('(function(){var e=document.getElementById("panel");return e.hidden?"":e.getAttribute("data-kind")})()');
const ROW = '#panel button.hrow, #panel .hrow button';
const mouse = (p, x, y) => p.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
// 지도에 그린 검은 이름표의 넓이(칸 수)
const ink = (p) => p.run(() => { const c = document.getElementById('dots'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200 && d[i] < 40 && d[i + 1] < 45 && d[i + 2] < 60) n++; return n; });
// 왼쪽 칸에 이 화면의 카페 목록이 떠 있게 한다
const listOn = async (p) => { await openCafe(p); await p.home(); await p.until('!!document.querySelector("#panel .hrow")', 5000, '첫 화면에 카페 목록이 안 뜸'); await p.calm(2500, 1); };
// 보이는 버튼마다 마우스를 올린 상태로 만들어, 모양이 하나도 안 바뀌는 것을 모은다. 이미 고른 칸과 글 쓰는 칸, 지도 위의 핀, 점검의 마우스가 이미 올라가 있는 버튼은 뺀다
const dull = async (p) => {
  await p.cdp('DOM.enable', {}); await p.cdp('CSS.enable', {});
  const n = await p.run(() => {
    const vis = (e) => { const b = e.getBoundingClientRect(); if (b.width < 8 || b.height < 8 || b.right < 0 || b.bottom < 0 || b.left > innerWidth || b.top > innerHeight) return false; const t = document.elementFromPoint(Math.min(innerWidth - 1, Math.max(0, b.left + b.width / 2)), Math.min(innerHeight - 1, Math.max(0, b.top + b.height / 2))); return !!t && (e === t || e.contains(t)); };
    let k = 0; document.querySelectorAll('[data-hv]').forEach((e) => e.removeAttribute('data-hv'));
    document.querySelectorAll('button,a[href],[role=button],[role=tab],[role=checkbox],[role=radio],[role=switch]').forEach((e) => { if (!e.disabled && !e.matches('[aria-pressed=true],[aria-selected=true],[aria-checked=true],[aria-current],.on,.cur,.go,.maplibregl-marker,.eggseg > *,:hover') && vis(e)) e.setAttribute('data-hv', k++); }); return k;
  });
  const { root } = await p.cdp('DOM.getDocument', { depth: 0 }), out = new Set();
  const look = (k) => p.run((k) => { const e = document.querySelector('[data-hv="' + k + '"]'); if (!e) return null; const f = (x, ps) => { const c = getComputedStyle(x, ps); return [c.backgroundColor, c.backgroundImage, c.color, c.borderColor, c.boxShadow, c.opacity, c.filter, c.textDecorationLine, c.transform].join('~'); }; e.getAnimations({ subtree: true }).forEach((x) => { try { if (x instanceof CSSTransition) x.finish(); } catch { /* 그대로 */ } }); return [(e.getAttribute('aria-label') || e.innerText || String(e.className)).replace(/\s+/g, ' ').trim().slice(0, 20), [e, ...e.querySelectorAll('*')].slice(0, 40).map((x) => f(x)).join('^') + f(e, '::before') + f(e, '::after')]; }, k);
  for (let k = 0; k < Math.min(n, 60); k++) {
    const { nodeId } = await p.cdp('DOM.querySelector', { nodeId: root.nodeId, selector: '[data-hv="' + k + '"]' }); if (!nodeId) continue;
    const a = await look(k); await p.cdp('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: ['hover'] }); await wait(8); const b = await look(k); await p.cdp('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: [] });
    if (a && b && a[1] === b[1]) out.add(b[0]);
  }
  return { n, out: [...out] };
};
export default function (add) {
  add('컴퓨터에서 키보드로', { phone: pc, seed }, [
    ['B1071', '컴퓨터에서 Tab으로 검색 칸을 지나가도 보던 카드가 그대로이고, 글자를 치면 검색이 열림', async (p) => {
      await openCafe(p); await p.run('document.activeElement.blur()'); let k = 0; for (; k < 14 && await p.run('document.activeElement.id') !== 'q'; k++) await key(p, 'Tab'); if (k === 14) { await p.run('document.querySelector("[data-tab=want]").focus()'); await key(p, 'Tab'); await p.run('document.activeElement.id!=="q"&&document.getElementById("q").focus()'); }
      await wait(400); same(await kind(p), 'detail', 'Tab으로 검색 칸에 간 뒤의 판'); await p.cdp('Input.insertText', { text: '스타벅스' }); await p.until('document.getElementById("panel").getAttribute("data-kind")==="search"', 3000, '글자를 쳐도 검색이 열리지 않음');
    }],
    ['B1071', '컴퓨터에서 키보드로 연 창 안에서만 Tab이 돌고, Esc로 닫으면 누르던 버튼으로 돌아옴', async (p) => {
      await p.home(); await p.until('!!document.querySelector("#panel .hrow")', 15000, '첫 화면에 카페 목록이 안 뜸'); await p.calm(3000, 1); await p.run('document.activeElement&&document.activeElement.blur()'); await at(p, ROW); const row = (await foc(p)).n; await key(p, 'Enter'); same(await kind(p), 'detail', '목록 줄에서 Enter를 누른 뒤의 판');
      await key(p, 'Tab'); let f = await foc(p, '#panel'); ok(f.inn && f.see, '카드가 열린 뒤 첫 Tab이 카드 안의 보이는 버튼이 아니라 "' + f.n + '"(으)로 감');
      await at(p, '원두 걸고 인증 부탁', '#panel'); const was = (await foc(p)).n; await key(p, 'Enter'); const box = await p.run('document.querySelector("#xinfo .xbox")?"#xinfo .xbox":".osh.on:not(#nsheet) .oshbox"'); ok(await p.has({ css: box }), '부탁 창이 안 뜸');
      for (let k = 0; k < 14; k++) { await key(p, 'Tab', k > 9); f = await foc(p, box); ok(f.inn, 'Tab ' + (k + 1) + '번째에 창 밖의 "' + (f.n || '몸통') + '"(으)로 감'); }
      await key(p, 'Escape'); same((await foc(p)).n, was, '창을 닫은 뒤 초점'); await key(p, 'Escape'); same((await foc(p)).n, row, '카드를 닫은 뒤 초점');
    }],
    ['B1071', '컴퓨터에서 한글을 쓰는 중에 Esc를 눌러도 창이 닫히지 않음', async (p) => {
      await p.home(); await p.tap('#q'); await p.type('스타벅스'); await wait(500); const esc = (c) => p.run('(function(){document.activeElement.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",bubbles:true,isComposing:' + c + '}))})()');
      await esc(true); await wait(500); same(await p.run('document.getElementById("q").value'), '스타벅스', '한글을 쓰는 중에 Esc를 누른 뒤 검색 칸'); await esc(false); await wait(500); same(await p.run('document.getElementById("q").value'), '', '글자를 다 쓴 뒤 Esc를 누른 검색 칸');
    }],
    ['B1071', '컴퓨터에서 처음 안내의 건너뛰기에 초점을 두고 Enter를 누르면 안내가 끝남', async (p) => {
      await p.home(); await p.tap('[data-tab=me]'); await p.tap(/사용법/, { in: '#panel' }); await wait(400); await p.tap(/처음 안내 다시 보기/); await p.sees({ css: '#coach .ctip:not(.hid)' }, { ms: 9000 }); await wait(500);
      await at(p, '건너뛰기', '#coach'); await key(p, 'Enter'); await p.until('!document.getElementById("coach")', 3000, '건너뛰기에서 Enter를 눌러도 안내가 이어짐');
    }],
  ]);
  add('컴퓨터 창 크기를 바꿀 때', { 전체: true, phone: pc, seed }, [
    ['B1072', '마이에서 연 페이지를 둔 채 창을 폰 폭으로 줄였다 늘려도 페이지가 왼쪽 칸에 있음', async (p) => {
      await p.tap('[data-tab=me]'); await p.tap(/전체 랭킹/, { in: '#panel' }); await p.calm(2500); await p.size(768, 600); await wait(500); await p.calm(); await p.look(); await p.size(768, 1366); await wait(500); await p.calm();
      const a = await p.rect('#panel'), b = await p.rect('#xinfo'); near(b.x, a.x, 2, '페이지의 왼쪽 끝'); near(b.w, a.w, 2, '페이지의 폭'); await p.look();
    }],
    ['B1072', '컴퓨터에서 연 적 없는 목록은 창을 줄이면 지도를 덮지 않고, 다시 늘리면 돌아옴', async (p) => { await p.home(); same(await kind(p), 'search', '컴퓨터 첫 화면의 왼쪽 칸'); await p.size(768, 900); await wait(600); await p.calm(); same(await kind(p), '', '창을 줄인 뒤 지도 위의 판'); await p.look(); await p.size(768, 1366); await wait(600); await p.calm(); same(await kind(p), 'search', '창을 다시 늘린 뒤 왼쪽 칸'); }],
    ['B1072', '창 폭이 바뀌면 작은 메뉴는 닫히고, 설정의 고른 칸 표시는 글자를 따라감', async (p) => {
      await p.home(); await openCafe(p); await p.tap('#panel .oact.omore'); await p.sees({ css: '#omenu' }); await p.size(768, 1200); await wait(400); ok(!await p.has({ css: '#omenu' }), '창 폭이 바뀌었는데 작은 메뉴가 옛 자리에 남음'); await p.size(768, 1366); await p.home();
      await settings(p); await p.size(768, 700); await wait(700); await p.calm(); const d = await p.run(() => { const o = []; document.querySelectorAll('#panel .sort').forEach((s) => { const b = s.querySelector('[aria-pressed=true]'), g = s.querySelector('.segpill, .segp, i, .pill'); if (b && g && g.getClientRects().length) { const x = b.getBoundingClientRect(), y = g.getBoundingClientRect(); o.push(Math.round(Math.max(Math.abs(x.left - y.left), Math.abs(x.width - y.width)))); } }); return o; });
      ok(d.length >= 2, '설정에서 고른 칸 표시를 못 찾음'); ok(Math.max(...d) <= 5, '고른 칸 표시가 글자에서 ' + Math.max(...d) + 'px 어긋남');
    }],
    ['B1072', '폰 폭에서 연 가운데 창을 넓히면 X가 생기고, 좁히면 없어짐', async (p) => {
      await p.size(768, 600); await wait(500); await route(p, '강남역', '대중교통'); await wait(900); await p.tap(/지금 출발/); await p.calm(1500); const x = '.osh.on:not(#nsheet) .oshbox > .pcx'; ok(!await p.has({ css: x }), '폰 폭인데 X가 보임');
      await p.size(768, 1366); await wait(500); await p.calm(); ok(await p.has({ css: x }), '넓힌 창에 X가 없음'); await p.size(768, 600); await wait(500); ok(!await p.has({ css: x }), '다시 좁힌 창에 X가 남음'); await p.size(768, 1366); await wait(400); await p.tap({ css: x }); await p.until('!document.querySelector(".osh.on:not(#nsheet)")', 2500, 'X를 눌러도 창이 남음');
    }],
  ]);
  add('태블릿을 돌릴 때', { 전체: true, phone: pad, seed }, [
    ['B1072', '태블릿을 가로로 돌려도 지역 창 옆의 왼쪽 칸이 비지 않고, 되돌려도 지역 창의 폭이 그대로임', async (p) => { await p.tap({ css: '#chips [data-act=region]' }); await p.calm(); const a = await p.rect('#panel'); await p.size(820, 1180); await wait(700); await p.calm(); same(await kind(p), 'region', '가로로 돌린 뒤의 창'); ok(await p.run('!!document.querySelector("#side .dghost .hrow, #side .dghost .row")'), '가로로 돌린 뒤 왼쪽 칸이 비어 있음'); await p.size(1180, 820); await wait(500); await p.calm(); const b = await p.rect('#panel'); near(b.w, a.w, 20, '되돌린 뒤 지역 창의 폭'); near(b.x, a.x, 20, '되돌린 뒤 지역 창의 왼쪽 끝'); }],
    ['B1072', '태블릿을 돌려도 보던 카페가 왼쪽 칸 뒤로 들어가지 않음', async (p) => {
      await p.size(820, 1180); await wait(600); await p.home(); const nm = await openCafe(p), o = await spotOf(p, nm), see = async (what) => { const r = await p.run((o) => { const m = cafeMap.getContainer().getBoundingClientRect(), q = cafeMap.project(o), a = document.getElementById('panel').getBoundingClientRect(); return [q.x + m.left, q.y + m.top, a.right]; }, o), h = await p.run('innerHeight'), w = await p.run('innerWidth'); ok(r[0] > r[2] + 8 && r[0] < w && r[1] > 0 && r[1] < h, what + ' 카페가 ' + Math.round(r[0]) + ',' + Math.round(r[1]) + '에 있어 안 보임(왼쪽 칸 끝 ' + Math.round(r[2]) + ')'); };
      await p.run((o) => { cafeMap.jumpTo({ center: o }); }, o); await p.calm(2000, 1); await see('가로 화면에서'); await p.size(1180, 820); await wait(600); await p.calm(2000, 1); await see('세로로 돌린 뒤'); await p.size(820, 1180); await wait(600); await p.calm(2000, 1); await see('되돌린 뒤');
    }],
  ]);
  add('태블릿에서 마이의 페이지', { phone: pad, seed }, [
    ['B1072', '태블릿을 가로로 돌려도 마이에서 연 페이지가 왼쪽 칸 아래까지 차고, 글을 쓸 때 자판에 가리지 않음', async (p) => {
      await p.tap('[data-tab=me]'); await p.tap(/문의와 제보/, { in: '#panel' }); await p.tap(/문의하기/, { in: '#xinfo' }); await p.sees({ css: '#xinfo textarea' }); await p.calm(); await p.size(820, 1180); await wait(700); await p.calm(); const end = async () => (await p.rect('#xinfo .xbox')).b;
      near(await end(), (await p.rect('#panel')).b, 3, '가로로 돌린 뒤 페이지의 아래 끝'); await p.look();
      await p.run('(function(){Object.defineProperty(visualViewport,"height",{configurable:true,get:function(){return innerHeight-380}});document.querySelector("#xinfo textarea").focus();visualViewport.dispatchEvent(new Event("resize"))})()'); await wait(900); near(await end(), 820 - 380, 3, '자판이 뜬 뒤 페이지의 아래 끝');
    }],
  ]);
  add('태블릿에서 랭킹', { phone: pad, seed }, [
    ['B1072', '태블릿을 돌려도 랭킹의 빈 줄이 눌리지 않고 다른 줄과 높이가 같음', async (p) => {
      await p.tap('[data-tab=me]'); await p.tap(/전체 랭킹/, { in: '#panel' }); await p.calm(2500); await wait(400); const hs = async (what) => { const h = await p.run('[].map.call(document.querySelectorAll("#xinfo .rkempty"),function(x){return Math.round(x.getBoundingClientRect().height)})'); ok(h.every((x) => x === 49), what + ' 빈 줄의 높이가 ' + h.join(', ')); return h.length; };
      ok(await hs('처음') > 0, '빈 줄이 없음'); await p.size(820, 1180); await wait(700); await p.calm(); await hs('가로로 돌린 뒤'); await p.size(1180, 820); await wait(700); await p.calm(); ok(await hs('되돌린 뒤') > 0, '되돌린 뒤 빈 줄이 없음'); await p.look();
    }],
  ]);
  for (const [nm, o] of [['컴퓨터', pc], ['태블릿', pad]]) add(nm + '의 노선 이름 띠', { 전체: true, phone: o, seed }, [
    ['B1073', nm + '에서 지도로 노선을 볼 때 이름 띠가 왼쪽 칸에 겹치지 않고 보이는 지도 가운데에 있음', async (p) => {
      await search(p, '강남역', /정류장 번호/); await p.tap(/^146/, { in: '#nsheet' }); await p.tap('지도로 노선보기', { ms: 6000 }); await p.sees({ css: '#rbar' }, { ms: 6000 }); await p.calm(2500, 1); await wait(400);
      const g = await p.run(() => { const r = document.getElementById('rbar').getBoundingClientRect(); let l = 0; ['#panel', '#side'].forEach((q) => { const e = document.querySelector(q), b = e && !e.closest('[hidden]') && e.getBoundingClientRect(); if (b && b.width > 1 && getComputedStyle(e).visibility !== 'hidden') l = Math.max(l, b.right); }); return { a: r.left, b: r.right, l, w: innerWidth }; });
      ok(g.a >= g.l && g.b <= g.w, '이름 띠 ' + Math.round(g.a) + '~' + Math.round(g.b) + '가 왼쪽 칸(끝 ' + Math.round(g.l) + ')에 겹치거나 화면 밖으로 나감'); near((g.a + g.b) / 2, (g.l + g.w) / 2, 12, '이름 띠의 가운데'); await p.look();
      await p.tap({ css: '#rbar .rbo' }); await p.sees('상계주공7단지', { in: '#nsheet' }); await p.calm(); const x = await p.rect('#rbar'), n = await p.rect('#nsheet .oshbox'); ok(!x || x.w < 2 || x.x >= n.r, '이름 띠를 눌러 창을 연 뒤 띠의 왼쪽 끝 ' + (x && Math.round(x.x)) + '이 창(끝 ' + Math.round(n.r) + ')에 가림');
    }],
  ]);
  add('태블릿의 노선 지도에서 연 창', { phone: pad, seed }, [
    ['B1073', '태블릿에서 노선을 지도로 보다가 이름 띠를 눌러 연 창의 위가 비지 않음', async (p) => {
      await search(p, '강남역', /정류장 번호/); await p.tap(/^146/, { in: '#nsheet' }); await p.tap('지도로 노선보기', { ms: 6000 }); await p.sees({ css: '#rbar' }, { ms: 6000 }); await p.calm(2500, 1); await p.tap({ css: '#rbar .rbo' }); await p.sees('상계주공7단지', { in: '#nsheet' }); await p.calm();
      const g = await p.run(() => { const b = document.querySelector('#nsheet .oshbox'), t = b.getBoundingClientRect().top, c = document.getElementById('bar'), k = [].find.call(b.querySelectorAll('.rshd, .nshhd, h2'), (x) => x.getClientRects().length); return [Math.round(k.getBoundingClientRect().top - t), getComputedStyle(c).visibility]; });
      ok(g[1] !== 'hidden' || g[0] <= 34, '검색창이 없는데 창 위가 ' + g[0] + 'px 비어 있음'); await p.look();
    }],
  ]);
  add('컴퓨터의 낮은 창', { 전체: true, phone: { ...pc, h: 650 }, seed }, [
    ['B1073', '낮은 컴퓨터 창에서 필터와 지역 창이 화면 아래까지 쓰임', async (p) => { for (const [a, t] of [['region', '지역'], ['filter', '필터']]) { await p.home(); await p.tap({ css: '#chips [data-act=' + a + ']' }); await p.calm(); const r = await p.rect('#panel'), s = await p.run('(function(){return Math.max.apply(0,[].map.call(document.querySelectorAll("#panel,#panel .scroll"),function(e){return e.scrollHeight-e.clientHeight}))})()'); ok(s <= 4 || r.b >= 650 - 80, t + ' 창에 넘치는 내용이 있는데 아래가 ' + Math.round(650 - r.b) + 'px 비어 있음'); await p.look(); } }],
    ['B1073', '컴퓨터 카드 맨 아래에서 올리기 메뉴를 펼쳐도 줄이 잘리지 않음', async (p) => {
      await p.home(); await openCafe(p); await p.tap('SNS', { in: '.otseg' }); await p.run('(function(){var b=[].filter.call(document.querySelectorAll("#panel .obupb"),function(x){return x.getClientRects().length})[0],s=b;while(s&&!(s.scrollHeight>s.clientHeight+4&&/auto|scroll/.test(getComputedStyle(s).overflowY)))s=s.parentNode;var d=b.getBoundingClientRect().bottom-(s.getBoundingClientRect().bottom-14);s.scrollTop+=d})()'); await wait(300);
      await p.tap({ css: '#panel .obupb' }); await wait(700); await p.calm(); const l = await p.run(() => [].map.call(document.querySelectorAll('#panel .obupl .obupr'), (x) => { const b = x.getBoundingClientRect(), h = document.elementFromPoint(b.left + b.width / 2, b.bottom - 6); return x.textContent.trim() + (h && x.contains(h) ? '' : ' 잘림'); })); ok(l.length >= 2, '올리기 메뉴의 줄이 ' + l.length + '개'); ok(!l.some((x) => / 잘림$/.test(x)), l.join(', '));
    }],
  ]);
  add('길찾기를 연 채 폰을 돌릴 때', { 전체: true, phone: phone(ME, SPOT.강남), seed }, [
    ['B1072', '길찾기 결과를 연 채 폰을 가로로 돌려도 출발과 도착 칸, 탭, 닫기가 남고, 되돌리면 전과 같음', async (p) => {
      const see = async (what) => { for (const c of ['.rtbox', '.rtseg', '.rtseg [aria-selected=true]']) ok(await p.has({ css: c }), what + ' ' + c + ' 칸이 안 보임'); ok(await p.run('[].some.call(document.querySelectorAll("#panel [aria-label=닫기], #rttop [aria-label=닫기]"),function(b){return b.getClientRects().length})'), what + ' 닫기 버튼이 없음'); };
      const h = await p.run('innerHeight'), w = await p.run('innerWidth');
      for (const how of ['도보', '대중교통']) { await p.home(); await route(p, '강남역', how); await wait(900); await p.calm(2500, 1); await see(how + ' 처음'); const a = await p.rect('#panel'); await p.size(w, h); await wait(700); await p.calm(2500, 1); await see(how + ' 돌린 뒤'); { const e = await p.run('(function(){var m=cafeMap.getContainer().getBoundingClientRect(),l=document.getElementById("panel").getBoundingClientRect().right;return [].map.call(document.querySelectorAll(".rtpin"),function(x){var b=x.getBoundingClientRect(),c=b.left+b.width/2;return [Math.round(c),Math.round(b.bottom),c>l&&c<m.right&&b.bottom>m.top&&b.top<m.bottom]})})()'); ok(e.length && e.every((x) => x[2]), how + ' 돌린 뒤 출발이나 도착 핀이 보이는 지도 밖에 있음 ' + JSON.stringify(e)); } await p.look(); await p.size(h, w); await wait(700); await p.calm(2500, 1); await see(how + ' 되돌린 뒤'); const b = await p.rect('#panel'); near(b.w, a.w, 3, how + ' 되돌린 뒤 판의 폭'); near(b.y, a.y, 60, how + ' 되돌린 뒤 판의 위'); }
      await p.tap({ css: '#panel .trrow' }); await wait(700); await p.calm(2500, 1); ok(await p.run('document.body.classList.contains("trmap")'), '길 하나를 지도로 열지 못함'); await p.size(w, h); await wait(700); await p.calm(2500, 1); await see('지도로 본 길을 돌린 뒤'); await p.look(); await p.size(h, w); await wait(700); await p.calm(2500, 1); const c = await p.rect('#panel'); ok(c && c.h > 100 && c.y < h - 100, '되돌린 뒤 지도로 본 길의 판이 안 보임');
    }],
  ]);
  add('가로로 돌린 폰', { phone: { ...phone(ME, SPOT.강남), w: 812, h: 375 }, seed }, [
    // 가로 화면에서는 검색 결과 줄과 대중교통 버튼이 5px 차이로 겹친다. 0.35초 안에 이어 누르면 앱이 두 번 누른 것으로 보고 버리니(B1087) 사람처럼 쉬었다가 누른다
    ['B1073', '가로로 돌린 폰에서 시각을 고르는 창의 버튼이 화면 안에 다 보임', async (p) => {
      await route(p, '강남역', '도보'); await wait(500); await p.tap('대중교통', { in: '.rtseg' }); await p.sees('지금 출발', { in: '#panel', ms: 6000 }); await wait(300); await p.tap(/지금 출발/, { in: '#panel' }); await wait(600); await p.calm(); const r = await p.rect('#vsheet .nvgo'); ok(r && r.b <= 375 && r.y > 0, '이 시각으로 찾기 버튼의 아래가 ' + (r && Math.round(r.b)) + 'px이라 화면(375px) 밖');
      const c = await p.run('[].map.call(document.querySelectorAll("#vsheet .atcol"),function(c){var o=c.querySelector(".on");if(!o)return 99;var a=c.getBoundingClientRect(),b=o.getBoundingClientRect();return Math.round(Math.abs(a.top+a.height/2-b.top-b.height/2))})'); ok(c.length && Math.max(...c) <= 3, '고른 시각이 가운데 줄에서 ' + c.join(', ') + 'px 어긋남');
    }],
  ]);
  add('컴퓨터에서 브랜드 지점 목록', { phone: pc, seed }, [
    ['B1080', '컴퓨터에서 브랜드 지점 목록을 열고 뒤로를 누르면 처음 목록으로 돌아옴', async (p) => {
      await p.home(); await search(p, '스타벅스'); await p.tap({ css: '#panel .chrow' }, { ms: 8000 }); await p.until('document.querySelector("#panel .hrow,#panel .row")&&/스타벅스/.test(document.querySelector("#panel h2,#panel .ph,#panel").textContent)&&!document.querySelector("#panel .chrow")', 6000, '지점 목록이 안 열림'); await p.calm(2500, 1);
      await key(p, 'Escape'); await wait(500); same(await p.run('document.getElementById("q").value'), '', '뒤로를 누른 뒤 검색 칸'); ok(await p.has({ css: '#panel .hkindb' }), '뒤로를 눌러도 지점 목록이 남음'); await p.look();
    }],
  ]);
  add('목록 줄에 마우스를 올릴 때', { phone: pc, seed }, [
    ['B1074', '컴퓨터에서 마우스를 지도에서 목록 줄로 곧바로 옮겨도 그 카페의 이름표가 지도에 뜸', async (p) => {
      await listOn(p); const r = await p.rect('#panel .hrow'), g = await p.run('(function(){var m=cafeMap.getContainer().getBoundingClientRect();return [m.left+m.width*.86,m.top+m.height*.3]})()');
      await mouse(p, g[0], g[1]); await wait(400); const n0 = await ink(p); await mouse(p, r.x + 150, r.y + r.h / 2); await wait(600); const n1 = await ink(p); ok(n1 > n0 + 600, '목록 줄에 마우스를 올려도 이름표가 안 뜸(검은 칸 ' + n0 + ', ' + n1 + ')');
    }],
    ['B1074', '컴퓨터에서 마우스를 올린 목록 줄이 사라지면 지도의 그 카페 이름표도 사라짐', async (p) => {
      await listOn(p); const r = await p.rect('#panel .hrow'), t = await p.rect('#tabbar'); await mouse(p, t.x + t.w / 2, t.y + t.h - 6); await wait(400); const n0 = await ink(p);
      await mouse(p, r.x + 150, r.y + r.h / 2); await wait(600); const n1 = await ink(p); ok(n1 > n0 + 600, '목록 줄에 마우스를 올려도 이름표가 안 뜸(검은 칸 ' + n0 + ', ' + n1 + ')');
      await p.run('(function(){var r=document.querySelector("#panel .hrow:hover"),d=document.createElement("div");d.style.height=r.offsetHeight+"px";r.parentNode.replaceChild(d,r)})()'); await wait(600); const n2 = await ink(p); ok(n2 < n0 + 300, '줄이 사라졌는데 이름표가 지도에 남음(검은 칸 ' + [n0, n1, n2].join(', ') + ')');
    }],
  ]);
  add('마우스를 올렸을 때', { 전체: true, phone: { ...pc, h: 900 }, seed }, [
    ['B1074', '컴퓨터에서 보이는 버튼은 모두 마우스를 올리면 모양이 바뀜', async (p) => {
      const bad = [], see = async (what) => { await p.calm(1500, 1); const r = await dull(p); ok(r.n >= 3, what + '에서 버튼을 못 찾음'); if (r.out.length) bad.push(what + ': ' + r.out.slice(0, 6).join(', ')); };
      await listOn(p); await see('첫 화면'); await openCafe(p); await see('카페 카드'); await p.home(); await p.tap({ css: '#chips [data-act=region]' }); await see('지역 창');
      await p.home(); await search(p, '강남역', /정류장 번호/); await see('정류장 창'); await p.home(); await p.tap('[data-tab=me]'); await see('마이'); await p.tap(/전체 랭킹/, { in: '#panel' }); await see('랭킹'); await p.home(); await settings(p); await see('설정');
      ok(!bad.length, '반응 없는 버튼. ' + bad.join(' / '));
    }],
  ]);
}

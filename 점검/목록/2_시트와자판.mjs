// 아래에서 올라오는 시트의 높이와 끌기, 자판이 올라왔을 때, 누른 것이 바로 바뀌는지, 시계 줄과 탐색 바
import { ok, same, near, top, alone, openCafe, search, route, settings, sharing, chat, wait, 사람 } from '../틀/손.mjs';
const { ME, PAL, SPOT, phone, people } = 사람;
const 시트 = '#nsheet .oshbox';
const 아래 = (l) => Math.max(...l.map((x) => x[1])), 위 = (l) => Math.min(...l.map((x) => x[1]));
// B1205 지금 글을 쓰는 칸(실제 폰에서는 이 칸이 잡혀 있는 동안 자판이 떠 있다), 손가락으로 밀기
const 칸 = (p) => p.run(() => { const a = document.activeElement; return a && a.tagName === 'INPUT' ? a.id || a.placeholder : ''; });
const 밀기 = async (p, y0, d, n = 6) => { await p.touch('touchStart', [[190, y0]]); for (let k = 1; k <= n; k++) { await p.touch('touchMove', [[190, y0 + d * k / n]]); await wait(16); } await p.touch('touchEnd', []); await wait(250); };
export default function (add) {
  add('검색과 자판', { phone: phone(ME, SPOT.강남), seed: (db, now) => people(db, now, ME), 전체: true }, [
    ['B1205 조합', '한글을 조합하는 중에 검색 키를 눌러도 자판이 내려감', async (p) => {
      await p.tap('#q'); await p.run(() => { window.__k = []; for (const t of ['keydown', 'search']) document.getElementById('q').addEventListener(t, (e) => window.__k.push(t + ' ' + (e.key || '') + ' ' + e.isComposing + ' ' + e.keyCode), true); });
      await p.cdp('Input.insertText', { text: '연남' }); await p.cdp('Input.imeSetComposition', { text: '동', selectionStart: 1, selectionEnd: 1 }); await wait(500);
      same(await 칸(p), 'q', '치는 중의 초점'); for (const type of ['rawKeyDown', 'char', 'keyUp']) await p.cdp('Input.dispatchKeyEvent', { type, key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: type === 'char' ? '\r' : undefined });
      await wait(500); same(await 칸(p), '', '검색 키를 누른 뒤의 초점'); await p.look();
    }],
    ['B1205 밀기', '검색 결과를 위로 밀면 자판이 내려감', async (p) => {
      await search(p, '연남동'); await wait(900); same(await 칸(p), 'q', '결과가 나온 뒤의 초점'); await 밀기(p, 420, -160); same(await 칸(p), '', '목록을 민 뒤의 초점'); await p.look();
    }],
    ['B1205 길찾기', '길찾기 검색 결과를 밀어도 자판이 내려감', async (p) => {
      await p.tap('[data-tab=route]'); await p.tap('도착지 검색'); await p.type('강남'); await wait(1200); same(await 칸(p), 'rtq', '초점'); await 밀기(p, 500, -160); same(await 칸(p), '', '목록을 민 뒤의 초점'); await p.sees(/강남/, { in: '#panel .rtlist' });
    }],
  ]);
  add('시트', { 전체: true, phone: phone(ME), seed: (db, now) => people(db, now, ME) }, [
    ['B731', '보너스 카페 시트는 올린 뒤에도 한 번 끌어내리면 닫힘', async (p) => {
      await p.tap('보너스 카페', { in: '#chips' }); await p.sees('보너스 고르기', { in: '#panel' }); await p.look(); ok(await p.has({ css: '#panel [aria-label="닫기"]' }), 'X가 없음'); const y = await top(p); await p.drag(188, y + 14, 188, 130, 200);
      const s = await p.run(() => { const e = document.querySelector('#panel > .scroll'); return getComputedStyle(e).overflowY === 'hidden' ? 0 : e.scrollHeight - e.clientHeight; }); ok(s <= 1, '시트의 내용이 넘쳐 시트 대신 내용이 밀림(' + s + 'px)'); const y2 = await top(p); await p.drag(188, y2 + 14, 188, y2 + 430, 200); same(await p.top(), 'map', '끌어내리면');
    }],
    ['B270', '탭 화면은 아래로 쓸어내려도 닫히지 않음', async (p) => { for (const t of ['me', 'want', 'route']) { await p.tap('[data-tab=' + t + ']'); await p.calm(); await p.drag(188, 200, 188, 620, 160); same(await p.top(), 'panel', t + ' 탭을 쓸어내리면'); ok(await top(p) < 5, t + ' 탭 화면이 내려감'); } }],
    ['B401', '정류장 창을 끌어올리면 필터 줄 8px 아래까지, 끌어내리면 줄어듦', async (p) => {
      await search(p, '강남역', /정류장 번호/); await p.sees('146', { in: '#nsheet' }); await p.calm(); const y = await top(p, 시트), c = await p.run('Math.round(document.getElementById("chips").getBoundingClientRect().bottom)'); await p.drag(188, y + 14, 188, 60, 220); const a = await top(p, 시트); ok(a < y - 40, '끌어올려도 늘어나지 않음(' + y + '에서 ' + a + ')'); ok(a >= c + 7, '창의 위 끝이 필터 줄에 닿음(' + a + ', 필터 줄 ' + c + ')'); await p.look();
      const w = await p.run(() => [...document.querySelectorAll('#nsheet *')].filter((e) => /auto|scroll/.test(getComputedStyle(e).overflowX) && e.scrollWidth > e.clientWidth + 1 && e.scrollHeight > e.clientHeight + 1).length); same(w, 0, '옆으로 밀리는 칸'); await p.drag(188, a + 14, 188, a + 260, 220); ok(await top(p, 시트) > a + 20, '끌어내려도 줄어들지 않음');
    }],
    ['B520', '정류장 창은 도착 정보를 받아도 높이가 그대로이고 지도는 한 번만 움직임', async (p) => {
      await p.tap('#q'); await p.type('강남역'); await wait(170); await p.calm(1500); const end = await p.film(() => { const e = document.querySelector('#nsheet .oshbox'), c = cafeMap.getCenter(); return [e ? Math.round(e.offsetHeight) : 0, c.lng.toFixed(5) + ',' + c.lat.toFixed(5), cafeMap.isMoving() ? 1 : 0]; });
      await p.tap(/정류장 번호/, { in: '#panel' }); await p.sees('146', { in: '#nsheet' }); await wait(2600); const l = (await end()).map((x) => x[1]).filter((x) => x[0] > 0), h = l.map((x) => x[0]); near(Math.max(...h), h[h.length - 1], 2, '열리는 동안 창의 높이'); let moves = 0; for (let k = 1; k < l.length; k++) if (l[k][2] && !l[k - 1][2]) moves++; ok(moves <= 1, '지도가 ' + moves + '번 움직임');
    }],
    ['B635', '역 창은 한 번에 끝 높이까지 올라옴', async (p) => {
      await p.tap('#q'); await p.type('강남역'); await wait(170); await p.calm(1500); const end = await p.film(() => { const e = document.querySelector('#nsheet .oshbox'); return e ? Math.round(e.getBoundingClientRect().top) : 9999; });
      await p.tap(/^강남역.*신분당/, { in: '#panel' }); await p.sees('성수행', { in: '#nsheet' }); await wait(1500); const l = (await end()).map((x) => x[1]).filter((y) => y < 9999), z = l[l.length - 1]; let stop = 0; for (let k = 8; k < l.length; k++) if (l[k] === l[k - 1] && l[k] === l[k - 2] && Math.abs(l[k] - z) > 3) stop++; ok(!stop, '올라오다 다른 높이에서 멈춤(끝 ' + z + ')'); ok(위(l.map((y) => [0, y])) >= z - 3, '끝 높이보다 높이 올라갔다 내려옴');
    }],
    ['B291', '반만 연 카드에서 다른 카페를 눌러도 카드가 위로 튀지 않음', async (p) => {
      await openCafe(p); const y = await top(p), a = await p.run('document.querySelector("#panel h1.hcopy").innerText'), c = (await alone(p, 130, y - 40)).filter((q) => q.name.replace(/\s/g, '') !== a.replace(/\s/g, '')); ok(c.length, '카드 위 지도에 누를 다른 카페가 없음'); const end = await p.film(() => Math.round(document.getElementById('panel').getBoundingClientRect().top));
      await p.tapAt(c[0].x, c[0].y); await p.calm(2500); const l = await end(), z = await top(p); ok(위(l) >= Math.min(y, z) - 3, '카드가 ' + 위(l) + '까지 튐(앞 ' + y + ', 뒤 ' + z + ')');
    }],
    ['B427', '반만 연 정류장과 역 창이 줄 사이에서 끝남', async (p) => {
      for (const w of [375, 360, 412]) { await p.size(812, w); for (const q of [/정류장 번호/, /^강남역.*신분당/]) { await search(p, '강남역', q); await p.sees({ css: '#nsheet .nshmap' }); await p.calm(1500); const cut = await p.run(() => { const s = document.getElementById('nsheet'), m = s.querySelector('.nshmap'), y = m.getBoundingClientRect().top, o = [], w = document.createTreeWalker(s, 4), g = document.createRange(); let n; while ((n = w.nextNode())) { if (!n.data.trim() || m.contains(n)) continue; g.selectNodeContents(n); const r = g.getBoundingClientRect(); if (r.height && r.top < y - 1 && r.bottom > y + 2) o.push(n.data.trim().slice(0, 16)); } return o; }); ok(!cut.length, w + ' 폭에서 맨 아래 줄에 걸린 글: ' + cut.slice(0, 3).join(', ')); await p.look(); await p.home(); } }
      await p.size();
    }, { 전체: true, 길이: 60000 }],
  ]);
  add('길찾기 시트와 바로 바뀌는 것', { 전체: true, phone: phone(ME, SPOT.판교, { store: { 'cafemap.rtLast': 'walk' } }), seed: (db, now) => people(db, now, ME) }, [
    ['B557', '도보를 보다 대중교통을 누르면 길을 받기 전에 결과 화면으로 바뀜', async (p) => {
      const f = (await import('../예시/답.mjs')).RELAY['/transit']; await route(p, '강남역', '도보'); p.answer('/transit', async (q) => { await wait(2500); return f(q); }); await p.tap('대중교통', { in: '.rtseg', calm: 0 }); await wait(250); ok(await p.run('document.body.classList.contains("trpage")'), '누르고 0.25초 뒤에도 앞 방식의 판이 남아 있음'); await p.sees({ css: '.trrow' }, { ms: 8000 }); await p.look();
    }],
    ['B695', '무료도로는 누르자마자 켜짐', async (p) => {
      const f = (await import('../예시/답.mjs')).RELAY['/drive']; await route(p, '강남역', '자동차'); await p.sees('무료도로'); p.answer('/drive', async (q, n) => { await wait(2500); return f(q, n); }); await p.tap('무료도로', { in: '#panel', calm: 0 }); await wait(150); ok(await p.run(() => { const e = [...document.querySelectorAll('#panel button')].find((b) => /무료도로/.test(b.textContent)); return e && (e.getAttribute('aria-pressed') === 'true' || e.getAttribute('aria-checked') === 'true'); }), '누르고 0.15초 뒤에도 켜지지 않음'); await p.calm(3500); await p.look();
    }],
    ['B966', '고른 대중교통 길은 위 시트 없이 지도가 다 보이고, 시트를 끝까지 올리며, 뒤로는 목록', async (p) => {
      const over = () => p.run('(document.querySelector("#rttop .rtseg, #rttop .rtbk, #rttop .rtends")||{getClientRects:()=>[]}).getClientRects().length'); await route(p, '강남역'); await p.sees({ css: '#rttop .rtseg' }); const d0 = await p.depth(); await p.tap('.trrow'); await p.calm(2000); same(await over(), 0, '길을 고른 뒤 위 시트의 칸'); let y = await top(p); near(y, 406, 6, '처음 열린 시트의 윗변'); await p.look();
      await p.drag(188, y + 20, 188, 120, 220); await p.calm(1500); ok(await top(p) <= 14, '시트가 끝까지 올라가지 않음 ' + await top(p)); await p.look(); y = await top(p); await p.drag(188, y + 20, 188, y + 300, 220); await p.calm(1500); near(await top(p), 406, 6, '끝에서 내린 시트의 윗변');
      await p.drag(188, 620, 188, 380, 220); await p.calm(1500); ok(await top(p) <= 14, '내용을 밀어도 시트가 올라오지 않음'); await p.back(); same(await p.depth(), d0, '뒤로 한 번 뒤의 칸 수'); await p.sees({ css: '#rttop .rtseg' }, { what: '목록으로 돌아왔는데 위 시트가 없음' }); await p.tap('.trrow'); await p.calm(1500); await p.tap('뒤로', { in: '#panel' }); await p.sees({ css: '#rttop .rtseg' }); await p.look();
    }],
    ['B677', '길 시트를 끝까지 내리면 이 길로 가기가 나옴', async (p) => {
      await route(p, '강남역'); await p.tap('.trrow'); await p.calm(2000); let y = await top(p); await p.drag(120, y + 20, 120, y + 260, 200); y = await top(p); await p.drag(188, y + 20, 188, y + 200, 200); await p.sees('이 길로 가기'); ok(!await p.has({ css: '#rttop .rtseg' }), '위의 출발, 도착 칸이 남아 있음'); await p.look();
    }],
    ['B830', '서버 답이 늦어도 다른 버스의 종이 바로 바뀜', async (p) => {
      await search(p, '강남역', /정류장 번호/); await p.sees('146', { in: '#nsheet' }); const n = () => p.run('[...document.querySelectorAll("#nsheet [aria-label^=\\"승차 알림\\"]")].map((b)=>b.getAttribute("aria-pressed")==="true")'); p.answer('/push/board', async () => { await wait(4000); return { ok: 1, k: 'exampleboard02' }; });
      await p.tap({ css: '#nsheet [aria-label^="승차 알림"]' }, { nth: 0, calm: 0 }); await wait(120); same((await n())[0], true, '첫 종이 0.12초 안에 켜짐'); await p.tap({ css: '#nsheet [aria-label^="승차 알림"]' }, { nth: 1, calm: 0 }); await wait(120); const v = await n(); same(v[1] && !v[0], true, '둘째 종이 바로 켜지고 첫 종이 꺼짐'); await p.calm(5000); await p.home(); await p.tap('#alfab'); await p.tap('끄기');
    }],
  ]);
  add('자판', { 전체: true, phone: phone(ME), seed: (db, now) => { people(db, now, ME, PAL); sharing(db, now, ME, PAL, { at: [127.03, 37.5] }); for (let k = 0; k < 40; k++) chat(db, now - 4e5, PAL, '보리 말 ' + k, k * 1000); } }, [
    ['B613', '채팅에서 자판이 올라오면 창이 화면을 채우고 입력창이 맨 아래', async (p) => {
      await p.tap('.frmapbtn'); await p.tap(/^채팅/, { in: '#xinfo' }); await p.sees('보리 말 39', { in: '#xinfo .chls' }); await p.tap('#xinfo .chin input'); await p.size(482); const b = await p.rect('#xinfo .chin'); near(b.b, 482, 12, '입력창의 아래 끝'); ok(!await p.run('(function(){var e=document.elementFromPoint(188,478);return !!(e&&e.closest("#tabbar"))})()'), '채팅 아래로 탭 바가 보임'); await p.sees('보리 말 39', { in: '#xinfo .chls', what: '자판이 올라오니 마지막 메시지가 가림' }); await p.look(); await p.size(); near((await p.rect('#xinfo .chin')).b, 812, 40, '자판을 내린 뒤 입력창의 아래 끝');
    }],
    ['B685', '채팅은 마지막 메시지 자리로 열림', async (p) => { await p.tap('.frmapbtn'); await p.tap(/^채팅/, { in: '#xinfo' }); await p.sees('보리 말 39', { in: '#xinfo .chls' }); const s = await p.run(() => { const e = document.querySelector('#xinfo .chls'); let q = e; while (q && q.scrollHeight <= q.clientHeight + 2) q = q.parentElement; return q ? q.scrollHeight - q.clientHeight - q.scrollTop : -1; }); near(s, 0, 3, '아래로 남은 스크롤'); }],
    ['B632', '뒤로 가기로 검색을 닫은 뒤 다시 누르면 검색이 열림', async (p) => { await p.tap('#q'); await p.sees({ css: '#panel' }); await p.back1(); same(await p.top(), 'map', '검색에서 뒤로 가면'); ok(await p.run('document.activeElement!==document.getElementById("q")'), '닫았는데 글쓰는 칸이 그대로 잡혀 있음'); await p.tap('#q'); same(await p.top(), 'panel', '다시 누르면'); await p.look(); }],
    ['B194', '브랜드 도감에서 찾는 동안 자판이 올라와도 결과가 보임', async (p) => { await p.tap('[data-tab=me]'); await p.tap(/^브랜드 도감/, { in: '#panel' }); await p.tap('브랜드 찾기', { in: '#xinfo' }); await p.type('스타'); await p.size(470); await p.sees(/스타벅스/, { in: '#xinfo' }); await p.look(); await p.size(); }],
  ]);
  add('시계 줄과 탐색 바', { 전체: true, phone: phone(ME, SPOT.판교, { o: { bars: [28, 48] }, store: { 'cafemap.rtLast': 'transit' } }), seed: (db, now) => people(db, now, ME, PAL) }, [
    ['B737', '카페 카드와 정류장, 역의 버튼이 탐색 바 위에 있음', async (p) => {
      await p.look(); await search(p, '스타벅스'); await p.tap({ css: '#panel .row' }); await p.tap(/^스타벅스 /, { in: '#panel' }); await p.sees({ css: '#panel h1.hcopy' }); await p.look(); await p.drag(188, await top(p) + 14, 188, 60, 200); await p.look(); await p.home(); await search(p, '강남역', /정류장 번호/); await p.sees('146', { in: '#nsheet' }); await p.look(); await p.tap('승차 알림 받기', { in: '#nsheet', nth: 1 }); await p.calm(); await p.look(); await p.home(); await p.tap('#alfab'); await p.look(); await p.tap('끄기');
    }],
    ['B886', '이 길로 가기 버튼이 탐색 바 위에 있음', async (p) => { await route(p, '강남역', '도보'); await p.tapAt(188, 250); await p.calm(1200); await p.sees('이 길로 가기'); await p.look(); await p.tap('이 길로 가기'); await p.calm(1500); await p.look(); }],
    ['B727', '길찾기와 하차 알림의 버튼이 탐색 바 위에 있음', async (p) => { await route(p, '강남역'); await p.look(); await p.tap('.trrow'); await p.look(); await p.tap('하차 알림', { in: '#panel' }); await p.calm(1500); await p.look(); await p.tap('하차 알림 켜짐', { in: '#panel' }); }],
    ['B725', '마이의 화면들을 끝까지 내려도 탐색 바에 깔리지 않음', async (p) => {
      for (const t of ['원두 모으는 법', '새 동네 지도', '브랜드 도감', '전체 랭킹', '원두 기록', '친구 관리', '문의와 제보']) { await p.tap('[data-tab=me]'); await p.tap(new RegExp('^' + t), { in: '#panel' }); await p.calm(1500); await p.look(); const e = await p.run('window.__J.end()'); ok(!e.length, t + ': ' + e[0]); const low = await p.run((h) => { const o = []; for (const s of document.querySelectorAll('#xinfo .xbox, #xinfo .xbox *, #dmap, #dmap *')) { const c = getComputedStyle(s); if (/auto|scroll/.test(c.overflowY) && s.scrollHeight > s.clientHeight + 8 && s.clientHeight > 120) s.scrollTop = 1e6; } for (const e of document.querySelectorAll('#xinfo button, #dmap button')) { const r = e.getBoundingClientRect(); if (r.width && r.width < innerWidth - 2 && r.top < innerHeight - h && r.bottom > innerHeight - h + 2 && e.contains(document.elementFromPoint(r.left + r.width / 2, r.top + 2))) o.push(e.innerText.trim().slice(0, 14) + ' ' + Math.round(r.bottom)); } return o; }, 48); ok(!low.length, t + '에서 탐색 바에 걸린 버튼: ' + low.slice(0, 3).join(', ')); await p.home(); }
    }, { 전체: true, 길이: 60000 }],
  ]);
}

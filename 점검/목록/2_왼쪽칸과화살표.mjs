// B1049 컴퓨터와 태블릿: 위치 공유와 채팅은 왼쪽 칸에, 검색 결과는 화살표와 Enter로, 기기에 맞는 이름(사용자 2026-12-24 "시안대로")
import { ok, same, near, openCafe, alone, see, search, settings, sharing, chat, icons, appKb, wait, 사람 } from '../틀/손.mjs';
const { ME, PAL, SPOT, phone, people } = 사람;
const 크기 = { 컴퓨터: { phone: 'pc', w: 1366, h: 650 }, 태블릿: { w: 820, h: 1180 }, '돌린 폰': { w: 844, h: 390 }, 폰: {} };
const seed = (db, now) => { people(db, now, ME, PAL); };
const 공유 = (db, now) => { seed(db, now); sharing(db, now, ME, PAL, { at: [127.0290, 37.4990], d: { a: 37.4989, o: 127.0301, n: '강남역 앞 카페' } }); for (let k = 0; k < 14; k++) chat(db, now - 4e5, PAL, '보리 말 ' + k, k * 1000); };
const 기기 = (k) => ({ ...phone(ME, SPOT.강남), ...크기[k] });
const CODE = { ArrowDown: 40, ArrowUp: 38, Enter: 13, Escape: 27 };
const key = async (p, k, n = 1) => { for (; n--;) { const b = { key: k, code: k, windowsVirtualKeyCode: CODE[k] }; await p.cdp('Input.dispatchKeyEvent', { type: k === 'Enter' ? 'keyDown' : 'rawKeyDown', ...b, ...(k === 'Enter' ? { text: '\r' } : {}) }); await p.cdp('Input.dispatchKeyEvent', { type: 'keyUp', ...b }); await wait(60); } };
const 창 = '#xinfo.frwin';
// 앞 점검에서 고른 동이 남아 있다. 그 동이 보이는 쪽(강남역 동쪽은 역삼동, 서쪽은 서초동)으로 옮겨야 누를 카페가 그려져 있다
const 동네로 = async (p) => see(p, SPOT.강남[0] + (await p.run('/역삼동/.test(document.getElementById("chips").innerText)') ? .004 : -.004), SPOT.강남[1], 16.4);
const 열기 = async (p) => { await p.tap('.frmapbtn'); await p.sees('위치 공유 중', { in: '#xinfo' }); await p.calm(2000, 1); };
const 채팅 = async (p) => { await 열기(p); await p.tap(/^채팅/, { in: '#xinfo' }); await p.sees('보리 말 13', { in: '#xinfo .chls' }); await p.calm(2000, 1); };
// 창의 자리, 바탕, 창 말고 보이는 지도의 가운데를 누르면 지도에 닿는지, 탭마다 눌리는지
const 자리 = (p) => p.run(() => {
  const o = document.getElementById('xinfo'), b = o.querySelector('.xbox').getBoundingClientRect(), m = cafeMap.getContainer().getBoundingClientRect(), x = (Math.max(b.right, m.left) + innerWidth) / 2, hit = [.3, .45, .6].map((k) => document.elementFromPoint(x, innerHeight * k));
  const tab = [].filter.call(document.querySelectorAll('#tabbar [data-tab]'), (t) => t.offsetHeight).map((t) => { const r = t.getBoundingClientRect(), h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!h && t.contains(h); });
  return { l: b.left, t: b.top, r: b.right, b: b.bottom, bg: getComputedStyle(o).backgroundColor, map: hit.filter((h) => h && cafeMap.getContainer().contains(h)).length, tab, H: innerHeight };
});
// 창에 가리지 않은 빈 지도 한 점
const 빈곳 = (p) => p.run(() => {
  const C = window.CAFES, m = cafeMap.getContainer().getBoundingClientRect(), L = Math.max(m.left, document.querySelector('#xinfo .xbox').getBoundingClientRect().right), c = [];
  for (let i = 0; i < C.lng.length; i++) { const q = cafeMap.project([C.lng[i] / 1e5, C.lat[i] / 1e5]); if (q.x > -40 && q.y > -40 && q.x < m.width + 40 && q.y < m.height + 40) c.push([q.x + m.left, q.y + m.top]); }
  let best = null, d0 = 0; for (let x = L + 50; x < innerWidth - 90; x += 17) for (let y = 120; y < innerHeight - 100; y += 17) { if (!cafeMap.getCanvas().contains(document.elementFromPoint(x, y))) continue; if (cafeMap.queryRenderedFeatures([[x - m.left - 14, y - m.top - 14], [x - m.left + 14, y - m.top + 14]]).some((f) => f.layer.type === 'symbol' || f.layer.type === 'circle')) continue; const d = Math.min(...c.map((q) => Math.hypot(q[0] - x, q[1] - y))); if (d > d0) { d0 = d; best = [x, y]; } }
  return best;
});
const 고른줄 = (p) => p.run('(function(){var l=[].filter.call(document.querySelectorAll("#panel .scroll .row"),function(r){return r.offsetHeight}),e=document.querySelector("#panel .row.ksel");if(!e)return{n:-1,l:l.length};var b=e.getBoundingClientRect(),s=e.closest(".scroll").getBoundingClientRect();return{n:l.indexOf(e),l:l.length,t:(e.querySelector(".name")||e).textContent,see:b.top>=s.top-1&&b.bottom<=s.bottom+1,all:document.querySelectorAll(".row.ksel").length}})()');
// 위치 공유 중에 약속 장소를 바꾸려고 검색하는 화면까지
const 고르기 = async (p) => { await 열기(p); await p.tap(/약속 장소/, { in: '#xinfo' }); await p.tap('약속 장소 바꾸기', { in: '#xinfo' }); await wait(700); same(await p.run('document.getElementById("q").placeholder'), '약속 장소 검색', '고르는 동안 검색창 안내 글'); };
const 안내글 = (p) => p.run('document.getElementById("q").placeholder'), 왼쪽 = (p) => p.run(() => { const e = document.getElementById('panel').querySelector('.ph h2'), r = e && e.getBoundingClientRect(); return !!r && r.width > 0 && document.getElementById('panel').contains(document.elementFromPoint(r.left + 4, r.top + r.height / 2)) && e.textContent.trim(); });
export default function (add) {
  add('컴퓨터에서 약속 장소를 고르다 다른 것 누르기', { phone: 기기('컴퓨터'), seed: 공유 }, [
    ['B1189', '컴퓨터에서 약속 장소를 고르다 필터, 찜, 길찾기를 누르면 그 화면이 보이고, 길찾기나 마이로 가면 고르기가 끝남', async (p) => {
      const 고름 = async () => { await p.tap('.frdmk'); await p.sees('약속 장소로 정하기', { in: '#frdbar' }); await p.calm(1200, 1); };
      await 고르기(p); await 고름();
      await p.tap({ css: '#chips [data-act=filter]' }); await p.calm(900); same(await 왼쪽(p), '필터', '필터를 누르면 보이는 판'); await p.key('Escape'); await p.calm(900);
      await p.tap('[data-tab=want]'); await p.calm(900); same(await 왼쪽(p), '찜', '찜 탭을 누르면 왼쪽 칸'); await p.look();
      await p.tap('[data-tab=map]'); await p.calm(900); await 고름();
      await p.tap('[data-tab=route]'); await p.calm(900); same(await 왼쪽(p), '길찾기', '길찾기 탭을 누르면 왼쪽 칸'); ok(!await p.has({ css: '#frdbar' }), '길찾기에 약속 장소로 정하기가 남음'); same(await 안내글(p), '카페, 장소, 버스 검색', '길찾기로 간 뒤 검색창 안내 글');
      await p.tap('[data-tab=map]'); await p.calm(900); await 고르기(p); await p.tap('[data-tab=me]'); await p.calm(900); same(await 안내글(p), '카페, 장소, 버스 검색', '마이로 간 뒤 검색창 안내 글');
      await openCafe(p); ok(!await p.has({ css: '.frdgo' }), '고르기를 그만뒀는데 카페 카드에 약속 장소로 정하기가 있음');
    }, { 전체: true }],
  ]);
  add('컴퓨터에서 약속 장소로 고른 곳의 카드', { phone: { ...기기('컴퓨터'), w: 1280, h: 800 }, seed: 공유 }, [
    ['B1193', '컴퓨터에서 약속 장소로 고른 정류장의 카드와 근처 카페 목록이 그대로 보이고, 정하기 버튼은 왼쪽 칸 맨 아래에 붙음', async (p) => {
      const 붙음 = async (판, 말) => { const s = await p.rect('#frdbar'), r = await p.rect(판); near(s.b, 800, 1, 말 + ' 정하기 버튼 칸의 아래 끝'); near(r.b, s.y, 1, 말 + '의 아래 끝과 정하기 버튼 칸의 위 끝'); near(s.x, r.x, 1, 말 + '과 버튼 칸의 왼쪽 끝'); near(s.w, r.w, 1, 말 + '과 버튼 칸의 너비'); };
      await 고르기(p); await p.tap('.frdmk'); await p.sees('약속 장소로 정하기', { in: '#frdbar' }); await p.calm(2000, 1); await p.sees(/곳/, { in: '#panel .ph', what: '근처 카페 목록이 안 보임' }); await 붙음('#panel', '근처 카페 목록'); await p.look();
      await p.tap('.frmapbtn'); await p.sees('위치 공유 중', { in: '#xinfo' }); ok(!await p.has({ css: '#frdbar' }), '위치 공유 창 위에 정하기 버튼이 겹침'); await p.key('Escape'); await p.calm(900, 1); await p.sees('약속 장소로 정하기', { in: '#frdbar' });
      await p.key('Escape'); await p.calm(900, 1); if (await 안내글(p) !== '약속 장소 검색') await 고르기(p);
      let a = null; for (let n = 0; n < 9 && !a; n++) { a = (await icons(p, 'lm-bus')).filter((q) => q[0] > 520 && q[0] < 1100 && q[1] > 120 && q[1] < 640)[0]; if (!a) { await p.run('cafeMap.panBy([0,110],{duration:0})'); await wait(500); } }
      ok(a, '누를 정류장이 없음'); await p.tapAt(a[0], a[1]); await p.sees('약속 장소로 정하기', { in: '#frdbar' }); await p.calm(2000, 1); await p.sees(/버스|방면/, { in: '#nsheet', what: '정류장 카드가 안 보임' }); await 붙음('#nsheet', '정류장 카드'); await p.look();
      await p.tap('도착', { in: '#nsheet' }); await p.calm(1500, 1); ok(!await p.has({ css: '#frdbar' }), '길찾기로 갔는데 정하기 버튼이 남음'); same(await 안내글(p), '카페, 장소, 버스 검색', '길찾기로 간 뒤 검색창 안내 글');
    }, { 전체: true, 길이: 60000 }],
  ]);
  add('컴퓨터에서 메뉴를 연 채 지도 탭 누르기', { phone: 기기('컴퓨터'), seed: 공유 }, [
    ['B1191', '컴퓨터에서 마이, 찜, 길찾기를 연 채 필터나 지역을 열고 지도 탭을 누르면 지도로 감', async (p) => {
      for (const [t, c] of [['me', 'filter'], ['want', 'region'], ['route', 'bonus']]) {
        await p.tap('[data-tab=' + t + ']'); await p.calm(700); await p.tap({ css: '#chips [data-act=' + c + ']' }); await p.calm(700); await p.tap('[data-tab=map]'); await p.calm(900);
        same(await p.top(), 'map', t + ' 탭에서 ' + c + '를 연 채 지도 탭을 누른 뒤'); same(await p.run('document.querySelector("#tabbar [aria-current=page]").dataset.tab'), 'map', '고른 탭'); ok(await p.has({ css: '#panel .ph' }), '왼쪽 칸이 빔');
      }
      await p.tap('[data-tab=me]'); await p.tap({ css: '#chips [data-act=filter]' }); await p.calm(700); await p.key('Escape'); await p.calm(700); same(await 왼쪽(p), '마이', '메뉴만 닫으면 보던 화면'); await p.look();
    }],
  ]);
  add('태블릿 가로에서 검색을 X로 닫기', { phone: { ...phone(ME, SPOT.강남), w: 1024, h: 768 }, seed: 공유 }, [
    ['B1190', '태블릿에서 검색을 X로 닫으면 친 글자가 지워지고, 약속 장소를 고르던 중이면 고르기도 끝남', async (p) => {
      const 칸 = () => p.run('document.getElementById("q").value');
      await p.tap('#q'); await p.type('스타벅스'); await p.sees('검색 결과', { in: '#panel' }); await p.tap('닫기', { in: '#panel' }); await p.calm(900); same(await 칸(), '', 'X로 닫은 뒤 검색창'); await p.look();
      await 고르기(p); await p.tap('닫기', { in: '#panel' }); await p.calm(900); same(await 안내글(p), '카페, 장소, 버스 검색', '고르다 X로 닫은 뒤 검색창 안내 글');
    }],
  ]);
  for (const k of ['컴퓨터', '태블릿', '돌린 폰']) add(k + '의 위치 공유 창', { phone: 기기(k), seed: 공유 }, [
    ['B1049', k + '에서 위치 공유 창이 왼쪽 칸에 뜨고 지도는 어둡지 않게 그대로 쓸 수 있음', async (p) => {
      await 열기(p); const g = await 자리(p);
      if (k === '컴퓨터') { near(g.l, 76, 2, '창의 왼쪽'); near(g.r, 476, 2, '창의 오른쪽'); near(g.t, 80, 2, '창의 위'); near(g.b, g.H, 2, '창의 아래'); } else { near(g.l, 6, 2, '창의 왼쪽'); near(g.r, 422, 2, '창의 오른쪽'); near(g.t, 6, 2, '창의 위'); }
      ok(/rgba\(0, 0, 0, 0\)|transparent/.test(g.bg), '창 밖이 어두움 ' + g.bg); ok(g.map >= 2, '창 옆의 지도가 눌리지 않음'); ok(g.tab.length && g.tab.every(Boolean), '탭이 창에 가림 ' + g.tab); await p.look({ skip: ['#q'] });
      const c0 = await p.run('cafeMap.getCenter().lng'), x = (g.r + await p.run('innerWidth')) / 2; await p.drag(x, g.H * .55, x - 70, g.H * .55); ok(Math.abs(await p.run('cafeMap.getCenter().lng') - c0) > 1e-5, '지도가 끌리지 않음'); ok(await p.has({ css: 창 }), '지도를 끄니 창이 닫힘');
      const e = await 빈곳(p); ok(e, '빈 지도 자리를 못 찾음'); await p.tapAt(e[0], e[1]); await wait(500); ok(await p.has({ css: 창 }), '빈 지도를 누르니 창이 닫힘'); await p.back1(); ok(!await p.has({ css: 창 }), '뒤로 가도 창이 남음');
    }, { 전체: k !== '컴퓨터' }],
    ['B1049', k + '에서 채팅의 입력창이 칸 맨 아래에 보이고 메시지를 보낼 수 있음', async (p) => {
      await 채팅(p); const g = await 자리(p), f = await p.rect('#xinfo .chin'); ok(f.b <= g.b && g.b - f.b < 40, '입력창 아래가 창 아래에서 ' + Math.round(g.b - f.b) + 'px'); ok(g.b <= g.H, '창이 화면 밖으로 나감'); ok(g.map >= 2 && g.tab.every(Boolean), '지도나 탭이 가림');
      ok(await p.run('document.querySelector("#xinfo .chls").clientHeight') > (k === '돌린 폰' ? 150 : 300), '메시지 칸이 너무 낮음'); await p.tap('#xinfo .chin input'); await p.type('지금 가고 있어'); await p.tap('보내기', { in: '#xinfo' }); await p.sees('지금 가고 있어', { in: '#xinfo .chls' }); await p.look({ skip: ['#q'] }); const c = await p.run('(function(){var a=document.getElementById("count"),b=document.querySelector("#xinfo .xbox");if(!a||!a.offsetHeight)return 99;a=a.getBoundingClientRect();b=b.getBoundingClientRect();return Math.round(Math.max(a.top-b.bottom,a.left-b.right))})()'); ok(c >= 8, '이 화면 버튼이 창에서 ' + c + 'px')
    }, { 전체: k !== '컴퓨터' }],
    ['B1049', k + '에서 채팅을 쓰다가 다른 탭을 누르면 창이 닫히고, 다시 열면 쓰던 글이 남아 있음', async (p) => {
      await 채팅(p); await p.tap('#xinfo .chin input'); await p.type('쓰던 말'); await p.tap('[data-tab=want]'); await wait(400); ok(!await p.has({ css: '#xinfo' }), '찜을 눌러도 창이 남음'); await p.sees(/찜/, { in: '#panel' }); await p.home();
      await 채팅(p); same(await p.run('document.querySelector("#xinfo .chin input").value'), '쓰던 말', '다시 연 입력창의 글'); await p.tap('보내기', { in: '#xinfo' }); await p.sees('쓰던 말', { in: '#xinfo .chls' }); await p.tap('[data-tab=map]'); await wait(400); ok(!await p.has({ css: '#xinfo' }), '지도를 눌러도 창이 남음');
    }, { 전체: k !== '컴퓨터' }],
    // 정류장은 역삼동 안쪽에 없어 늘 서쪽(큰길)에서 찾고, 카페는 고른 동 쪽에서 찾는다. 강남역은 서초동과 역삼동의 경계라, 지도의 한가운데에 두면 창 옆의 카페가 다른 동이어서 그려지지 않을 때가 있다(지역 경계는 고른 동의 카페만 보인다)
    ['B1049', k + '에서 위치 공유 창을 띄운 채 지도의 정류장, 카페, 검색 칸을 누르면 그 화면이 보임', async (p) => {
      if (k === '돌린 폰') await 동네로(p); else await see(p, SPOT.강남[0] - .004, SPOT.강남[1], 16.4); await 열기(p); const r = (await 자리(p)).r, H = await p.run('innerHeight'), 닿음 = (x, y) => p.run((x, y) => cafeMap.getCanvas().contains(document.elementFromPoint(x, y)), x, y);
      if (k !== '돌린 폰') { let s = []; for (let n = 0; n < 16 && !s.length; n++) { s = (await icons(p, 'lm-bus')).filter((a) => a[0] > r + 40); if (!s.length) { if (n > 3) { await p.run('cafeMap.panBy([' + (n % 2 ? 90 : 0) + ',' + (n % 2 ? 0 : 110) + '],{duration:0})'); await p.calm(1500, 1); } await wait(400); } } ok(s.length, '창 옆에 정류장이 없음'); await p.tapAt(s[0][0], s[0][1]); await p.sees({ css: '#nsheet.on' }, { what: '정류장 창이 안 뜸' }); ok(!await p.has({ css: '#xinfo' }), '정류장을 눌러도 공유 창이 남음'); await p.home(); await 동네로(p); await 열기(p); }
      const 누름 = []; let 카드 = false; for (let n = 0; n < 5 && !카드; n++) { await p.calm(2000, 1); let c = null; for (const a of await alone(p, H * .2, H * .75)) if (!c && !누름.includes(a.name) && a.x > r + 40 && a.gap > 20 && await 닿음(a.x, a.y)) c = a; if (!c) break; 누름.push(c.name); await p.tapAt(c.x, c.y); for (let k = 0; k < 15 && !카드; k++) { 카드 = await p.has({ css: '#panel h1.hcopy' }); if (!카드) await wait(100); } } ok(누름.length, '창 옆에 누를 카페가 없음'); ok(카드, '카페 카드가 안 보임. 누른 카페 ' + 누름.join(', ')); ok(!await p.has({ css: '#xinfo' }), '카페를 눌러도 공유 창이 남음');
      if (k === '컴퓨터') { await p.home(); await 열기(p); await p.tap('#q'); ok(!await p.has({ css: '#xinfo' }), '검색 칸을 눌러도 창이 남음'); await p.type('스타벅스'); await p.sees(/스타벅스/, { in: '#panel' }); }
    }, { 전체: k !== '컴퓨터' }],
  ]);
  add('태블릿 채팅의 자판', { phone: 기기('태블릿'), seed: 공유 }, [
    ['B1049', '태블릿에서 자판이 올라오면 채팅 입력창이 자판 바로 위에 있고 창의 윗변은 그대로임', async (p) => {
      await 채팅(p); const a = await p.rect('#xinfo .xbox'); await p.tap('#xinfo .chin input'); await appKb(p, 400); const b = await p.rect('#xinfo .xbox'), f = await p.rect('#xinfo .chin'); near(b.y, a.y, 1, '창의 윗변'); ok(f.b <= 1180 - 400 && f.b > 1180 - 400 - 30, '입력창 아래가 자판 위 ' + Math.round(780 - f.b) + 'px'); await p.sees('보리 말 13', { in: '#xinfo .chls' });
      await appKb(p, 0); near((await p.rect('#xinfo .chin')).b, a.b - 18, 24, '자판이 내려간 뒤 입력창의 아래');
    }, { 전체: true }],
  ]);
  // 아이패드의 브라우저는 자판이 뜨면 보이는 칸(visualViewport)만 줄어든다
  add('태블릿 브라우저 채팅의 자판', { phone: 기기('태블릿'), seed: 공유 }, [
    ['B1049', '태블릿 브라우저에서 자판이 올라와도 채팅 입력창이 자판 바로 위에 있음', async (p) => {
      await 채팅(p); const a = await p.rect('#xinfo .xbox'), kb = async (h) => { await p.run((h) => { const v = window.visualViewport; Object.defineProperty(v, 'height', { configurable: true, get: () => innerHeight - h }); v.dispatchEvent(new Event('resize')); }, h); await wait(900); };
      await p.tap('#xinfo .chin input'); await kb(400); const b = await p.rect('#xinfo .xbox'), f = await p.rect('#xinfo .chin'); near(b.y, a.y, 1, '창의 윗변'); ok(f.b <= 1180 - 400 && f.b > 1180 - 400 - 30, '입력창 아래가 자판 위 ' + Math.round(780 - f.b) + 'px');
      await kb(0); near((await p.rect('#xinfo .chin')).b, a.b - 18, 24, '자판이 내려간 뒤 입력창의 아래');
    }, { 전체: true }],
  ]);
  add('컴퓨터의 카드 위에 띄운 위치 공유 창', { phone: 기기('컴퓨터'), seed: 공유 }, [
    ['B1049', '컴퓨터에서 위치 공유 창을 띄운 채 빈 지도를 눌러도 보던 카드가 그대로임', async (p) => {
      await openCafe(p); const n = await p.text('#panel h1.hcopy'); await 열기(p); const e = await 빈곳(p); ok(e, '빈 지도 자리를 못 찾음'); await p.tapAt(e[0], e[1]); await wait(600); ok(await p.has({ css: 창 }), '창이 닫힘'); await p.back1(); same(await p.text('#panel h1.hcopy'), n, '창을 닫은 뒤 왼쪽 칸의 카페');
    }, { 전체: true }],
  ]);
  add('폰의 위치 공유 창', { phone: 기기('폰'), seed: 공유 }, [
    ['B1049', '폰의 위치 공유 창과 채팅은 전처럼 화면을 덮는 창임', async (p) => {
      await 열기(p); const o = await p.rect('#xinfo'), W = await p.run('innerWidth'), H = await p.run('innerHeight'); near(o.w, W, 1, '창의 폭'); near(o.h, H, 1, '창의 높이'); ok(await p.run('getComputedStyle(document.getElementById("xinfo")).backgroundColor') !== 'rgba(0, 0, 0, 0)', '뒤가 어둡지 않음'); await p.sees('카톡으로 초대장 보내기', { in: '#xinfo' });
      await p.tap(/^채팅/, { in: '#xinfo' }); await p.sees('보리 말 13', { in: '#xinfo .chls' }); near((await p.rect('#xinfo .xbox')).b, H, 1, '채팅 창의 아래'); await p.home(); await settings(p); await p.sees('폰 설정 따라', { in: '#panel' });
    }, { 전체: true }],
  ]);
  // B1132 칩 메뉴는 판 자리를 바꿔 쓴다. 마이의 페이지가 판을 따라가 메뉴를 덮었다
  const 메뉴 = (p) => p.run(() => { const q = document.getElementById('panel').getBoundingClientRect(), g = (x, y) => { const e = document.elementFromPoint(x, y); return !!e && !!e.closest('#panel'); }, o = document.querySelector('#xinfo.xpage, #dmap.xpage'), r = o && o.getBoundingClientRect(); return { kind: document.getElementById('panel').dataset.kind, see: [[.5, .1], [.1, .5], [.9, .5], [.5, .9]].every(([a, b]) => g(q.left + q.width * a, q.top + q.height * b)), page: r ? [r.left, r.top, r.right, r.bottom].map(Math.round) : null }; });
  const 칩 = [['region', /^(서초동|역삼동)/], ['filter', /^필터/], ['bonus', /^보너스 카페/]];
  add('컴퓨터에서 마이의 페이지와 칩 메뉴', { phone: 기기('컴퓨터'), seed }, ['전체 랭킹', '친구 관리', '새 동네 지도'].map((쪽, n) => ['B1132', '컴퓨터에서 ' + 쪽 + ' 페이지를 연 채 지도 위의 메뉴를 열면 페이지는 왼쪽 칸에 남고 메뉴가 다 보임', async (p) => {
    await p.home(); await p.tap('[data-tab=me]'); await p.tap(new RegExp('^' + 쪽), { in: '#panel' }); await p.calm(2500); const a = (await 메뉴(p)).page; ok(a, '페이지가 안 열림');
    for (const [k, 글] of n ? [칩[n]] : 칩) { await p.tap(글, { in: '#chips' }); await p.calm(1500); const m = await 메뉴(p); same(m.kind, k, '연 메뉴'); ok(m.see, k + ' 메뉴가 가려짐'); ok(m.page, '페이지가 닫힘'); m.page.forEach((v, i) => near(v, a[i], 1, '페이지의 자리')); await p.back1(); await wait(400); const b = await 메뉴(p); ok(b.page, '뒤로를 누르니 메뉴가 아니라 페이지가 닫힘'); same(b.kind, 'menu', '뒤로 간 판'); b.page.forEach((v, i) => near(v, a[i], 1, '메뉴를 닫은 뒤 페이지의 자리')); }
  }]));
  add('태블릿에서 마이의 페이지와 칩 메뉴', { phone: 기기('태블릿'), seed }, [
    ['B1132', '태블릿에서 마이의 페이지를 연 채 필터를 누르면 메뉴가 다 보임', async (p) => { await p.tap('[data-tab=me]'); await p.tap(/^전체 랭킹/, { in: '#panel' }); await p.calm(2500); await p.tap(/^필터/, { in: '#chips' }); await p.calm(1500); const m = await 메뉴(p); same(m.kind, 'filter', '연 메뉴'); ok(m.see, '필터 메뉴가 가려짐'); }, { 전체: true }],
  ]);
  add('컴퓨터 검색의 화살표', { phone: 기기('컴퓨터'), seed }, [
    ['B1049', '컴퓨터 검색에서 아래 화살표로 결과를 고르고 Enter로 엶', async (p) => {
      await search(p, '강남'); await p.sees(/강남/, { in: '#panel' }); await wait(900); same((await 고른줄(p)).n, -1, '고르기 전의 줄'); await key(p, 'ArrowDown', 2); let g = await 고른줄(p); same(g.n, 1, '두 번 내린 줄'); same(g.all, 1, '고른 줄의 수'); await key(p, 'ArrowUp'); same((await 고른줄(p)).n, 0, '한 번 올린 줄'); await key(p, 'ArrowUp'); same((await 고른줄(p)).n, -1, '맨 위에서 더 올린 줄'); same(await p.run('document.activeElement.id'), 'q', '초점');
      await key(p, 'ArrowDown', 9); g = await 고른줄(p); ok(g.see, '고른 줄이 보이지 않음'); ok(g.n >= 5, '줄이 ' + g.l + '개뿐'); await p.look(); await key(p, 'Enter'); await wait(500); await p.calm(2500, 1);
      ok(!await p.has({ css: '.row.ksel' }), '연 뒤에도 고른 줄이 남음'); ok(await p.run('!!document.querySelector("#panel h1.hcopy, #nsheet.on")||document.getElementById("panel").dataset.kind!=="search"||document.getElementById("q").value!=="강남"'), 'Enter를 눌러도 열리지 않음');
    }],
    ['B1049', '고르지 않고 Enter를 누르면 전처럼 결과를 그대로 보여 줌', async (p) => { await search(p, '스타벅스'); await wait(400); await key(p, 'Enter'); await wait(400); same(await p.run('document.getElementById("panel").dataset.kind'), 'search', '판'); await p.sees(/스타벅스/, { in: '#panel' }); }],
    ['B1049', '글자를 고치면 고른 줄이 풀림', async (p) => { await search(p, '강남'); await p.sees(/강남역/, { in: '#panel' }); await wait(900); await key(p, 'ArrowDown'); ok((await 고른줄(p)).n === 0, '줄을 고르지 못함'); await p.cdp('Input.insertText', { text: '역' }); await wait(500); same((await 고른줄(p)).n, -1, '글자를 친 뒤 고른 줄'); }],
    ['B1049', '길찾기 도착 칸에서도 화살표로 고르고 Enter로 넣음', async (p) => {
      await p.tap('[data-tab=route]'); await p.tap('도착지 검색'); await p.type('강남역'); await p.sees({ css: '#panel .rtlist .row' }); await wait(700); await key(p, 'ArrowDown', 2); const g = await 고른줄(p); same(g.n, 1, '고른 줄'); await key(p, 'Enter'); await p.calm(3000, 1); await wait(500); const t = await p.run('document.getElementById("panel").innerText.replace(/\\s+/g," ")'); ok(t.includes(g.t.trim().slice(0, 6)), '고른 "' + g.t + '"이 도착에 없음: ' + t.slice(0, 120));
    }],
  ]);
  add('컴퓨터의 초대장', { phone: 기기('컴퓨터'), seed: 공유 }, [
    ['B1049', '컴퓨터에서 초대 버튼의 이름이 초대장 링크 복사하기이고 누르면 링크가 복사됨', async (p) => {
      await p.run('(function(){window.__clip="";Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:function(t){window.__clip=t;return Promise.resolve()}}})})()'); await 열기(p); ok(!await p.has(/카톡으로/, '#xinfo'), '카톡으로 보낸다는 말이 남음'); await p.tap('초대장 링크 복사하기', { in: '#xinfo' }); await p.sees('초대장 링크를 복사했어요'); ok(/\?lj=exampleshare0001\./.test(await p.run('window.__clip')), '복사된 글에 초대장 링크가 없음');
    }],
  ]);
  add('태블릿과 컴퓨터의 화면 모드', { phone: 기기('태블릿'), seed }, [
    ['B1049', '태블릿 설정의 화면 모드에 기기 설정 따라라고 나옴', async (p) => { await settings(p); await p.sees('기기 설정 따라', { in: '#panel' }); ok(!await p.has('폰 설정 따라', '#panel'), '폰 설정 따라가 남음'); }],
  ]);
  // 안드로이드 앱은 화면 위까지 그리고 시계 줄 높이를 --sat으로 준다
  for (const k of ['태블릿', '컴퓨터']) add(k + '의 시계 줄', { 전체: true, phone: 기기(k), seed: 공유, start: async (p) => { await p.before("document.addEventListener('DOMContentLoaded',function(){document.documentElement.style.setProperty('--sat','36px')})"); await p.go(''); } }, [
    ['B1164', k + ' 폭의 안드로이드 앱에서 정류장, 노선, 위치 공유 창의 제목이 검색 칸과 시계 줄에 가리지 않음', async (p) => {
      const 봄 = async (이름, css) => { await p.calm(2000, 1); const r = await p.run((css) => { const h = document.querySelector(css).getBoundingClientRect(), q = document.querySelector('#bar .search').getBoundingClientRect(), b = document.querySelector('#nsheet .oshbox').getBoundingClientRect(); return { 제목: h.top, 검색: q.bottom, 위: q.top, 창아래: b.bottom, H: innerHeight }; }, css); ok(r.위 >= 36, '검색 칸이 시계 줄에 가림 ' + r.위); ok(r.제목 >= r.검색, 이름 + ' 창의 제목이 검색 칸에 가림 ' + JSON.stringify(r)); ok(r.창아래 <= r.H, 이름 + ' 창이 화면 아래로 나감'); };
      await search(p, '강남역', /정류장 번호/); await p.sees('지나는 버스', { in: '#nsheet' }); await 봄('정류장', '#nsheet .nshhd'); await p.tap(/^146/, { in: '#nsheet' }); await p.sees('지도로 노선보기'); await 봄('노선', '#nsheet .rshd'); if (k === '태블릿') await p.look({ skip: ['#q'] }); await p.home();
      await 열기(p); const g = await 자리(p); ok(g.t >= 36, '위치 공유 창이 시계 줄에 가림 ' + g.t); ok(g.b <= g.H, '위치 공유 창이 화면 아래로 나감'); ok(g.tab.length && g.tab.every(Boolean), '탭이 창에 가림');
    }, { 길이: 40000 }],
  ]);
}

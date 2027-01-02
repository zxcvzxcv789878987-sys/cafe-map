// B887 컴퓨터 화면 다듬기(사용자 2026-12-24 "시안대로"). 컴퓨터와 가로로 둔 태블릿에서 창이 왼쪽 칸이나 가운데에 뜬다
import { ok, same, near, openCafe, route, search, sharing, wait, 사람 } from '../틀/손.mjs';
const { ME, PAL, SPOT, phone, people } = 사람;
const seed = (db, now) => people(db, now, ME, PAL);
const pc = { ...phone(ME, SPOT.강남), phone: 'pc', w: 1366, h: 768 }, pad = { ...phone(ME, SPOT.강남), w: 1024, h: 768 };
const on = (p) => p.run('(function(){var e=document.querySelector("#tabbar [aria-current=page]");return e&&e.getAttribute("data-tab")})()');
const stop = async (p) => { await search(p, '강남역', /정류장 번호/); await p.sees({ css: '#nsheet .oshbox' }, { ms: 9000 }); await p.calm(2000); };
const shut = (p) => p.until('!document.querySelector("#nsheet.on")', 3000, '정류장 창이 닫히지 않음');
const mid = async (p, css, what) => { const r = await p.rect(css), w = await p.run('innerWidth'), h = await p.run('innerHeight'); near(r.x + r.w / 2, w / 2, 3, what + '의 가로 가운데'); near(r.y + r.h / 2, h / 2, 30, what + '의 세로 가운데'); };
export default function (add) {
  for (const [nm, o, L, W] of [['컴퓨터', pc, 76, 400], ['가로 태블릿', pad, 6, 416]]) add(nm + '의 창 자리', { 전체: true, phone: o, seed }, [
    ['B887', nm + '에서 정류장 창이 왼쪽 칸에 뜨고 지도는 어두워지지 않으며, 왼쪽 줄이나 빈 지도를 누르면 닫힘', async (p) => {
      await stop(p); const r = await p.rect('#nsheet .oshbox'); near(r.x, L, 2, '창의 왼쪽 끝'); near(r.w, W, 2, '창의 폭');
      same(await p.run('getComputedStyle(document.getElementById("nsheet")).backgroundColor'), 'rgba(0, 0, 0, 0)', '창 뒤의 어두운 바탕'); await p.look();
      await p.tap('[data-tab=me]'); await shut(p); same(await on(p), 'me', '고른 탭'); await p.look(); await p.home();
      await stop(p); await p.run('(function(){var n=document.getElementById("nsheet");window.__ns=n})()'); const e = await p.run('(function(){for(var y=200;y<innerHeight-150;y+=30)for(var x=innerWidth-160;x>innerWidth*.55;x-=30){var t=document.elementFromPoint(x,y);if(t&&t.tagName==="CANVAS")return [x,y]}return null})()'); ok(e, '창이 떠 있는데 지도를 누를 자리가 없음'); await p.run('cafeMap.jumpTo({zoom:18.5})'); await wait(900); await p.tapAt(e[0], e[1]); await p.until('!window.__ns.classList.contains("on")||!window.__ns.isConnected', 3000, '지도를 눌러도 정류장 창이 그대로임');
    }],
    ['B887', nm + '에서 고르는 창과 글 쓰는 창이 가운데에 뜨고 X로 닫힘', async (p) => {
      await openCafe(p); if (o === pad) { await p.tap('#panel .oact.omore'); await p.tap('공유', { in: '#omenu' }); } else { await p.tap('도착', { in: '#panel' }); await p.calm(2000); await p.tap('대중교통', { in: '#panel' }); await wait(1200); await p.tap(/지금 출발/, { in: '#panel' }); } await p.calm(1500);   // 컴퓨터는 공유가 링크를 바로 복사해서 시각 고르는 창으로 본다
      const css = '.osh.on:not(#nsheet) .oshbox'; ok(await p.has({ css }), '창이 안 뜸'); await mid(p, css, '창'); await p.look(); await p.tap({ css: css + ' > .pcx' }); await p.until('!document.querySelector(".osh.on")', 2000, 'X를 눌러도 창이 남음'); await p.look();
    }],
  ]);
  add('컴퓨터에서 노선 지도의 목록', { phone: pc, seed }, [
    ['B1034', '버스 노선을 지도로 볼 때 왼쪽 목록이 그 화면의 카페를 그대로 보여 줌', async (p) => {
      await search(p, '강남역', /정류장 번호/); await p.tap(/^146/, { in: '#nsheet' }); await p.tap('지도로 노선보기', { ms: 6000 }); await p.sees({ css: '#rbar' }, { ms: 6000 }); await p.calm(2500, 1);
      await p.run(() => { cafeMap.jumpTo({ center: [127.0285, 37.4900], zoom: 12.9 }); }); await wait(900); ok(await p.run('cafeMap.getZoom()') < 14, '멀리서 보는 노선 지도가 아님');
      const t = await p.run('document.getElementById("panel").innerText'); ok(!/카페가 없어요/.test(t) && !/(^|\s)0곳/.test(t), '카페가 있는 화면인데 없다고 나옴: ' + t.slice(0, 80).replace(/\n/g, ' '));
      const c = +((/([\d,]+)곳/.exec(t) || [])[1] || '0').replace(/,/g, ''); ok(c > 100, '목록의 카페 수가 ' + c);
      await p.tap({ css: '#rbar button:last-child' }); await p.gone({ css: '#rbar' }); await wait(700); ok(!/카페가 없어요/.test(await p.run('document.getElementById("panel").innerText')), '노선을 닫은 뒤 목록이 빔');
    }],
  ]);
  add('컴퓨터에서 노선 지도를 보다가', { phone: { ...phone(ME, SPOT.강남, { store: { 'cafemap.rtLast': 'walk' } }), phone: 'pc', w: 1366, h: 768 }, seed }, [
    ['B1187', '노선을 닫으면 왼쪽 목록의 카페 수가 지도에 보이는 카페 수로 바뀜', async (p) => {
      await search(p, '강남역', /정류장 번호/); await p.tap(/^146/, { in: '#nsheet', ms: 9000 }); await p.tap('지도로 노선보기', { ms: 6000 }); await p.sees({ css: '#rbar' }, { ms: 6000 }); await p.calm(2500, 1); await p.run(() => { cafeMap.jumpTo({ center: [127.0285, 37.4900], zoom: 12.9 }); }); await wait(900);
      const c = () => p.run('+((/([\\d,]+)곳/.exec(document.getElementById("panel").innerText)||[])[1]||"0").replace(/,/g,"")'); const a = await c(); ok(a > 1000, '노선을 보는 동안의 카페 수 ' + a);
      await p.tap({ css: '#rbar .rbx' }); await p.gone({ css: '#rbar' }); await wait(700); const b = await c(); await p.run('(cafeMap.panBy([1,0],{duration:0}),0)'); await wait(700); const d = await c(); ok(b > 0 && Math.abs(b - d) <= 3, '노선을 닫은 뒤 ' + b + '곳, 지도를 조금 옮기면 ' + d + '곳'); await p.look(); await p.home();
    }],
    ['B1187', '노선 지도에서 길찾기를 하면 버스 노선 선과 위쪽 띠가 없어지고 길만 남음', async (p) => {
      await search(p, '강남역', /정류장 번호/); await p.tap(/^146/, { in: '#nsheet', ms: 9000 }); await p.tap('지도로 노선보기', { ms: 6000 }); await p.sees({ css: '#rbar' }, { ms: 6000 }); await p.calm(2500, 1);
      await route(p, '역삼역', '도보'); await p.sees({ css: '#panel[data-kind=route]' }, { ms: 9000 }); await p.gone({ css: '#rbar' }); ok(!await p.run('!!cafeMap.getLayer("br-line")'), '버스 노선 선이 남음'); ok(await p.run('!!cafeMap.getLayer("walk")'), '걷는 길이 없음'); await p.look(); await p.home();
    }],
    ['B1187', '길찾기에서 집 등록을 시작했다가 찜 탭을 누르면 검색창이 원래 글로 돌아옴', async (p) => {
      const q = () => p.run('document.getElementById("q").placeholder'), a = await q(); await p.tap('[data-tab=route]'); await p.calm(); await p.tap('집', { in: '#panel' }); await p.calm(); ok(/집의 주소/.test(await q()), '집 등록이 열리지 않음'); await p.tap('[data-tab=want]'); await p.calm(); same(await q(), a, '찜 탭의 검색창 글'); await p.home();
    }],
  ]);
  // 글자와 그 뒤 바탕의 밝기 차이(명도 대비). 4.5배가 넘어야 읽기 쉽다. 바탕은 비치는 색까지 겹쳐 셈한다
  const 대비 = (p, css) => p.run('(' + ((c) => { const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), px = (l) => { cv.clearRect(0, 0, 1, 1); l.forEach((x) => { cv.fillStyle = x; cv.fillRect(0, 0, 1, 1); }); return [...cv.getImageData(0, 0, 1, 1).data]; }, lum = (v) => v.slice(0, 3).map((x) => (x /= 255) <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4).reduce((s, x, i) => s + x * [.2126, .7152, .0722][i], 0); const e = [...document.querySelectorAll(c)].find((x) => x.getClientRects().length); if (!e) return 0; const st = []; for (let n = e; n; n = n.parentElement) st.unshift(getComputedStyle(n).backgroundColor); const x = lum(px(['#000', ...st])), y = lum(px(['#000', ...st, getComputedStyle(e).color])); return +((Math.max(x, y) + .05) / (Math.min(x, y) + .05)).toFixed(2); }).toString() + ')(' + JSON.stringify(css) + ')');
  for (const [기기, 크기] of [['폰', {}], ['컴퓨터', { phone: 'pc', w: 1366, h: 768 }]]) add('어두운 모드의 글자 ' + 기기, { phone: { ...phone(ME, SPOT.강남, { store: { 'cafemap.theme': '"dark"', 'cafemap.rtLast': 'transit' } }), ...크기 }, seed }, [
    ['B1192', '어두운 모드에서 도착 시간과 회차, 고른 탭, 원두 수가 읽힘 ' + 기기, async (p) => {
      const 봄 = async (이름, css) => { await p.sees({ css }, { ms: 9000 }); const v = await 대비(p, css); ok(v >= 4.5, 이름 + ' 글자의 명도 대비가 ' + v + '배(4.5배가 넘어야 함)'); };
      await search(p, '강남역', /정류장 번호/); await 봄('정류장의 도착 시간', '#nsheet .nsharr .tm b'); await p.tap(/^146/, { in: '#nsheet', ms: 9000 }); await 봄('노선의 회차', '.rvl .rs .nm em'); await p.home();
      await route(p, '역삼역', '대중교통'); await 봄('길찾기의 도착 시간', '.trst .tm > span:first-child, .trst .nx .p > span, .tl .trno .tm'); await p.home();
      if (기기 === '컴퓨터') { await p.tap({ css: '#panel .row' }); await p.sees({ css: '#panel h1.hcopy' }); await 봄('버튼 안의 원두 수', '.omgo .omgoc'); await p.home(); } await p.tap('[data-tab=me]'); await p.tap('전체 랭킹', { in: '#panel' }); await 봄('고른 탭', '.rktabs button.on'); await p.look(); await p.home();
    }, { 전체: true }],
  ]);
  add('컴퓨터의 왼쪽 칸과 줄', { 전체: true, phone: pc, seed }, [
    ['B887', '컴퓨터에서 길찾기 결과를 보는 동안 왼쪽 줄은 길찾기가 고른 칸', async (p) => { await openCafe(p); await p.tap('도착', { in: '#panel' }); await p.sees({ css: '#panel[data-kind=route]' }, { ms: 9000 }); await p.calm(1500); same(await on(p), 'route', '왼쪽 줄에서 고른 칸'); await p.look(); await p.home(); }],
    ['B887', '컴퓨터에서 필터의 칩이 잘리지 않고 다 보임', async (p) => { await p.tap({ css: '#chips [data-act=filter]' }); await p.calm(); const r = await p.run('(function(){var e=document.querySelector("#panel .fchips");return e?[e.scrollWidth-e.clientWidth,e.children.length]:null})()'); ok(r && r[1] > 2, '칩 줄이 없음'); ok(r[0] <= 1, '칩 줄이 ' + r[0] + 'px 잘림'); await p.look(); await p.back(); }],
    ['B887', '컴퓨터에서 넘치는 줄에는 넘기는 화살표가 있고, 누르면 넘어가며 막대는 보이지 않음', async (p) => {
      await p.tap('[data-tab=route]'); await p.calm(1500); await p.run('(function(){var h=document.querySelector("#panel .scroll")||document.getElementById("panel"),s=document.createElement("div");s.className="osame";s.id="__row";for(var k=0;k<9;k++){var b=document.createElement("button");b.textContent="예시 카페 "+k;b.style.cssText="flex:none;width:120px";s.appendChild(b)}h.insertBefore(s,h.firstChild)})()'); await wait(300);
      const c = () => p.run('(function(){var s=document.getElementById("__row"),a=s.querySelectorAll(".pcar");return {n:a.length,l:a[0]&&a[0].hidden,r:a[1]&&a[1].hidden,x:Math.round(s.scrollLeft),bar:s.offsetHeight-s.clientHeight}})()'), a = await c(); same(a.n, 2, '화살표 수'); ok(a.l && !a.r, '맨 앞에서 앞으로 화살표가 보이거나 뒤로 화살표가 없음'); same(a.bar, 0, '밑에 보이는 막대의 두께');
      await p.tap({ css: '#__row .pcar.r' }); await wait(700); const b = await c(); ok(b.x > 150 && !b.l, '화살표를 눌러도 넘어가지 않음 ' + JSON.stringify(b)); await p.run('document.getElementById("__row").remove()');
    }],
  ]);
  const 멀리 = async (p) => { await p.run(() => { window.cafeMap.jumpTo({ center: [126.9237, 37.5572], zoom: 14 }); }); await p.calm(2500); };   // 날아가는 동안에 눌러 보려면 지도가 먼 곳에 있어야 한다
  for (const [nm, o] of [['컴퓨터', pc], ['가로 태블릿', { ...phone(ME, SPOT.강남), w: 1180, h: 820 }]]) add(nm + '에서 역을 고른 뒤 다시 검색', { phone: o, seed }, [
    ['B1295', nm + '에서 역이나 정류장을 고르고 카드가 뜨기 전에 다른 말을 검색하면 늦게 온 카드가 결과를 덮지 않음', async (p) => {
      let 셈 = 0; for (const pick of [/^강남역.*신분당/, /정류장 번호/]) for (const ms of [200, 600, 1000]) {   // 자료를 받는 동안, 날아가기 시작할 때, 날아가는 도중
        await 멀리(p); await p.tap('#q'); await p.type('강남역'); await wait(500); await p.tap(pick, { in: '#panel', ms: 8000, calm: 0 }); await wait(ms);
        if (!await p.has({ css: '#nsheet.on' })) { 셈++; await p.tap('#q', { calm: 0 }); await p.type('스타벅스'); await wait(4600); ok(!await p.has({ css: '#nsheet.on' }), '고르고 ' + ms / 1000 + '초 뒤에 다시 검색하니 늦게 온 카드가 결과를 덮음'); await p.sees(/스타벅스/, { in: '#panel' }); } await p.home();
      } ok(셈 >= 3, '카드가 먼저 떠서 시험이 안 됨 ' + 셈);
      await search(p, '강남역', /^강남역.*신분당/); await p.sees({ css: '#nsheet.on' }, { ms: 9000, what: '그냥 고르면 역 카드가 떠야 함' });
    }, { 전체: true, 길이: 90000 }],
  ]);
  for (const [nm, o] of [['컴퓨터', pc], ['세로 태블릿', { ...phone(ME, SPOT.강남), w: 820, h: 1180 }]]) add(nm + '에서 역을 고른 뒤 처음부터', { phone: o, seed }, [
    ['B1295', nm + '에서 역이나 정류장을 고르고 처음부터를 누르면 가는 도중이던 카드도 떠 있던 카드도 남지 않음', async (p) => {
      for (const pick of [/^강남역.*신분당/, /정류장 번호/]) for (const 뜬뒤 of [false, true]) {
        await 멀리(p); await p.tap('#q'); await p.type('강남역'); await wait(500); await p.tap(pick, { in: '#panel', ms: 8000, calm: 0 }); if (뜬뒤) { await p.sees({ css: '#nsheet.on' }, { ms: 9000 }); await wait(500); } else await wait(150);
        await p.tap('#navHome'); await wait(뜬뒤 ? 1500 : 4600); ok(!await p.has({ css: '#nsheet.on' }), 뜬뒤 ? '떠 있던 카드가 전국 지도에 남음' : '늦게 온 카드가 전국 지도 위에 뜸'); await p.home(); await p.spot();
      }
    }, { 전체: true, 길이: 80000 }],
  ]);
  // 어두운 모드에서 둥근 상자를 얹는 화면은 모두 같은 바탕(사용자 2027-01-01 "통일을해야지"). 폰은 회청색, 컴퓨터와 태블릿은 진한 색("폰은 근데  검은색이 안좋아")
  for (const [nm, o, 맞는색] of [['컴퓨터', pc, 'rgb(16, 19, 31)'], ['세로 태블릿', { ...phone(ME, SPOT.강남), w: 820, h: 1180 }, 'rgb(16, 19, 31)'], ['폰', phone(ME, SPOT.강남), 'rgb(39, 44, 63)']]) add(nm + '의 어두운 바탕', { phone: { ...o, store: { ...(o.store || {}), 'cafemap.theme': '"dark"' } }, seed }, [
    ['B1308', nm + '의 어두운 모드에서 마이, 설정, 알림함, 길찾기, 찜, 정보 수정 제안, 공유로 찜하기, 친구 관리의 바탕이 같음(폰은 회청색, 넓은 화면은 진한 색)', async (p) => {
      const 마이 = () => p.tap('[data-tab=me]'), 색 = (q) => p.run((q) => { const e = document.querySelector(q); return e && getComputedStyle(e).backgroundColor; }, q), 나온 = {};
      const 봄 = async (n, q, f) => { await p.home(); await f(); await p.calm(1200); 나온[n] = await 색(q); await p.look(); };
      await 봄('친구 관리', '#xinfo .xbox', async () => { await 마이(); await p.tap(/^친구 관리/, { in: '#panel' }); });
      await 봄('마이', '#panel', 마이); await 봄('설정', '#panel', async () => { await 마이(); await p.tap('[aria-label*="설정"]', { in: '#panel' }); }); await 봄('알림함', '#panel', async () => { await 마이(); await p.tap('[aria-label*="알림"]', { in: '#panel' }); });
      await 봄('길찾기', '#panel', () => p.tap('[data-tab=route]')); await 봄('찜', '#panel', () => p.tap('[data-tab=want]'));
      await 봄('정보 수정 제안', '#xinfo .xbox', async () => { await 마이(); await p.tap(/^문의와 제보/, { in: '#panel' }); await p.tap(/^정보 수정 제안/, { in: '#xinfo' }); });
      await p.go('?sht=' + encodeURIComponent('예시로 공유한 글'), { fly: false }); await p.sees('어느 카페인가요?'); 나온['공유로 찜하기'] = await 색('#ssheet .oshbox');
      ok(Object.values(나온).every((v) => v === 맞는색), '바탕이 ' + 맞는색 + '이 아닌 화면이 있음 ' + JSON.stringify(나온));
    }, { 전체: true, 길이: 90000 }],
  ]);
  // 왼쪽 칸을 접는 버튼과 세로 태블릿의 탭 바(사용자 2027-01-01 시안 확인)
  const 공유중 = (db, now) => { seed(db, now); sharing(db, now, ME, PAL, { at: [127.03, 37.5] }); };
  const 왼칸 = (p) => p.run(() => { const v = (q) => { const e = document.querySelector(q); return !!e && getComputedStyle(e).visibility !== 'hidden' && e.getBoundingClientRect().width > 0; }, m = document.getElementById('map').getBoundingClientRect(), b = document.getElementById('dkfold'), r = b && b.getBoundingClientRect(), c = window.__짚은곳, q = c && cafeMap.project(c); return { 지도: Math.round(m.left), 캔버스: Math.round(cafeMap.getCanvas().getBoundingClientRect().width), 칸: v('#side'), 판: v('#panel') || v('#nsheet.on') || v('#xinfo'), 버튼: r && Math.round(r.left), 글: b && b.getAttribute('aria-label'), x: q && m.left + q.x, y: q && m.top + q.y }; });
  for (const [nm, o] of [['컴퓨터', pc], ['가로 태블릿', { ...phone(ME, SPOT.강남), w: 1180, h: 820 }]]) add(nm + '의 왼쪽 칸 접기', { phone: o, seed: 공유중 }, [
    ['B1309', nm + '에서 접기 버튼을 누르면 지도가 왼쪽 칸 자리까지 넓어지고 보던 곳은 그대로이며, 다시 누르면 보던 카드까지 돌아옴', async (p) => {
      await openCafe(p); await p.calm(2000); const 이름 = await p.text('#panel h1.hcopy'); await p.run(() => { const c = cafeMap.getCenter(); window.__짚은곳 = [c.lng, c.lat]; });
      const a = await 왼칸(p); same(a.지도, 476, '펼친 지도의 왼쪽 끝'); same(a.버튼, 476, '펼친 버튼의 자리'); same(a.글, '왼쪽 칸 접기', '버튼 이름'); await p.look();
      await p.tap('#dkfold'); await p.calm(1500); const b = await 왼칸(p); same(b.지도, 76, '접은 지도의 왼쪽 끝'); same(b.버튼, 76, '접은 버튼의 자리'); same(b.캔버스, o.w - 76, '접은 지도의 폭'); ok(!b.칸 && !b.판, '접었는데 왼쪽 칸이 보임'); same(b.글, '왼쪽 칸 펴기', '버튼 이름'); near(b.x, a.x, 2, '접은 뒤 보던 곳의 가로'); near(b.y, a.y, 2, '접은 뒤 보던 곳의 세로'); await p.look();
      await p.tap('#dkfold'); await p.calm(1500); const c = await 왼칸(p); same(c.지도, 476, '다시 편 지도의 왼쪽 끝'); ok(c.칸 && c.판, '펴도 왼쪽 칸이 안 보임'); near(c.x, a.x, 2, '편 뒤 보던 곳의 가로'); same(await p.text('#panel h1.hcopy'), 이름, '편 뒤의 카드');
    }],
    ['B1309', nm + '에서 접은 채 카페, 정류장, 탭, 검색창, 위치 공유를 누르면 왼쪽 칸이 저절로 펴짐', async (p) => {
      const 접 = async () => { await p.home(); if ((await 왼칸(p)).지도 !== 76) await p.tap('#dkfold'); await p.calm(1200); same((await 왼칸(p)).지도, 76, '접은 지도의 왼쪽 끝'); }, 폄 = async (말) => { await p.calm(1500); const a = await 왼칸(p); ok(a.지도 === 476 && a.판, 말 + '을 눌러도 왼쪽 칸이 펴지지 않음 ' + JSON.stringify(a)); };
      await 접(); await openCafe(p); await 폄('카페'); await 접(); for (const t of ['route', 'want', 'me', 'map']) { await p.tap('[data-tab=' + t + ']'); await 폄(t + ' 탭'); await 접(); }
      await p.tap('#q'); await 폄('검색창'); await 접(); await p.tap('.frmapbtn'); await 폄('위치 공유'); await 접(); await search(p, '강남역', /정류장 번호/); await p.sees({ css: '#nsheet.on' }, { ms: 9000 }); await 폄('정류장');
    }, { 길이: 90000 }],
    ['B1309', nm + '에서 접기 버튼을 누르면 왼쪽 칸과 버튼이 붙은 채 미끄러지고, 움직이는 도중에 다시 눌러도 그 자리에서 돌아옴', async (p) => {
      await p.before(() => { window.__밀림 = (누르기) => new Promise((done) => { const l = [], b = document.getElementById('dkfold'), s = document.getElementById('side'), t0 = performance.now(); let n = 0; b.click(); const f = () => { const t = performance.now() - t0, c = getComputedStyle(s); l.push([Math.round(s.getBoundingClientRect().left), Math.round(b.getBoundingClientRect().left), c.visibility === 'visible' ? 1 : 0]); if (누르기 && !n && Math.abs(l[l.length - 1][1] - l[0][1]) > 20) { n = l.length; b.click(); } if (t < 900) requestAnimationFrame(f); else done({ l, n, 남음: document.documentElement.classList.contains('dkgo') || !!document.getElementById('dkpic') }); }; requestAnimationFrame(f); }); }); await p.go(''); await p.calm(2000);
      const 봄 = (r, 말, 끝) => { const 보임 = r.l.filter((a) => a[2]), 어긋남 = 보임.filter((a) => Math.abs(a[1] - a[0] - 400) > 2); ok(new Set(보임.map((a) => a[0])).size >= 4, 말 + ' 때 미끄러지지 않고 바로 바뀜 ' + JSON.stringify(r.l.slice(0, 8))); ok(!어긋남.length, 말 + ' 때 버튼이 칸의 끝에서 떨어짐 ' + JSON.stringify(어긋남.slice(0, 4))); same(r.l[r.l.length - 1][1], 끝, 말 + ' 뒤 버튼의 자리'); ok(!r.남음, 말 + ' 뒤에 움직이던 것이 남음'); };
      봄(await p.run('__밀림(0)'), '접을', 76); 봄(await p.run('__밀림(0)'), '펼', 476);
      const r = await p.run('__밀림(1)'), d = r.l.slice(1).map((a, i) => Math.abs(a[1] - r.l[i][1])); 봄(r, '접다가 펼', 476); ok(Math.abs(r.l[r.n][1] - r.l[r.n - 1][1]) < 150, '도중에 누르니 자리가 튐 ' + JSON.stringify(r.l.slice(r.n - 2, r.n + 3)));
    }, { 전체: true }],
    ['B1309', nm + '에서 지도 중심 순으로 두고 접거나 펴면 지도 중심 점이 보이는 지도의 가운데로 옮겨 감', async (p) => {
      const 벗어남 = () => p.run(() => { const d = document.querySelector('.hcdot'), m = cafeMap.getContainer().getBoundingClientRect(), r = d && d.getBoundingClientRect(); return d ? Math.round(r.left + r.width / 2 - m.left - m.width / 2) : '점 없음'; });
      await p.tap({ css: '#panel .hbaseb' }); await p.tap('지도 중심', { in: '#omenu' }); await p.calm(1500); same(await 벗어남(), 0, '펼친 지도에서 점이 가운데에서 벗어난 거리');
      await p.tap('#dkfold'); await p.calm(1500); same(await 벗어남(), 0, '접은 지도에서 점이 가운데에서 벗어난 거리'); await p.tap('#dkfold'); await p.calm(1500); same(await 벗어남(), 0, '다시 편 지도에서 점이 가운데에서 벗어난 거리');
    }],
    ['B1309', nm + '에서 접은 채 필터를 열고 닫거나 지도를 누르고 옮겨도 접힌 그대로이고, 좁은 창으로 바꾸면 보통 배치로 돌아감', async (p) => {
      await p.tap('#dkfold'); await p.calm(1200); await p.tap({ css: '#chips [data-act=filter]' }); await p.sees({ css: '#panel .fchips' }); await p.look(); same((await 왼칸(p)).지도, 76, '필터를 연 지도의 왼쪽 끝'); await p.tap({ css: '#chips [data-act=filter]' }); await p.calm(1200); let a = await 왼칸(p); ok(a.지도 === 76 && !a.판, '필터를 닫으니 왼쪽 칸이 보임 ' + JSON.stringify(a));
      await p.run('(cafeMap.panBy([180,0],{duration:0}),0)'); await wait(900); a = await 왼칸(p); ok(a.지도 === 76 && !a.판, '지도를 옮기니 왼쪽 칸이 보임');
      await p.size(o.h, 1000); await p.calm(1200); a = await 왼칸(p); same(a.지도, 0, '좁은 창의 지도 왼쪽 끝'); ok(!a.버튼, '좁은 창에 접기 버튼이 보임'); await p.size(o.h, o.w); await p.calm(1200); a = await 왼칸(p); same(a.지도, 476, '다시 넓힌 지도의 왼쪽 끝'); ok(a.판, '다시 넓히니 왼쪽 칸이 빔');
    }, { 전체: true }],
  ]);
  add('세로 태블릿의 탭 바 자리', { phone: { ...phone(ME, SPOT.강남), w: 820, h: 1180 }, seed: 공유중 }, [
    ['B1310', '세로 태블릿에서 탭을 누르거나 카드, 정류장, 위치 공유를 열어도 탭 바의 자리와 폭이 그대로이고 왼쪽 칸과 겹치지 않음', async (p) => {
      const 바 = async () => { const r = await p.rect('#tabbar'); return [Math.round(r.x), Math.round(r.w)].join(); }, 처음 = await 바(), y = (await p.rect('#tabbar')).y; await p.look();
      const 봄 = async (말, css) => { await p.calm(1500); const r = await p.rect(css); ok(r.y + r.h <= y, 말 + '이 탭 바에 겹침 ' + Math.round(r.y + r.h) + ' > ' + y); if (await p.run('getComputedStyle(document.getElementById("tabbar")).opacity>.9')) same(await 바(), 처음, 말 + '을 연 탭 바의 자리와 폭'); if (말 !== '위치 공유') await p.look(); };   // 위치 공유 창은 원래 검색창을 덮는다
      for (const t of ['route', 'want', 'me']) { await p.tap('[data-tab=' + t + ']'); await 봄(t + ' 탭', '#panel'); } await p.home(); await p.tap('.frmapbtn'); await 봄('위치 공유', '#xinfo .xbox'); await p.tap('[aria-label="닫기"]', { in: '#xinfo' }); await stop(p); await 봄('정류장', '#nsheet .oshbox'); await p.tap(/^146/, { in: '#nsheet', ms: 9000 }); await 봄('버스 노선', '#nsheet .oshbox');
    }, { 길이: 90000 }],
  ]);
  add('가로로 돌린 폰의 탭 바 자리', { phone: { ...phone(ME, SPOT.강남), w: 854, h: 384 }, seed: 공유중 }, [
    ['B1310', '가로로 돌린 폰에서 탭, 정류장, 위치 공유를 열어도 왼쪽 칸과 탭 바가 겹치지 않음', async (p) => {
      const 봄 = async (말, css) => { await p.calm(1500); const r = await p.rect(css), t = await p.rect('#tabbar'); ok(r.y + r.h <= t.y || r.x + r.w <= t.x, 말 + '과 탭 바가 겹침 ' + JSON.stringify([r, t])); await p.look(); };
      for (const t of ['route', 'want', 'me']) { await p.tap('[data-tab=' + t + ']'); await 봄(t + ' 탭', '#panel'); } await p.home(); await p.tap('.frmapbtn'); await 봄('위치 공유', '#xinfo .xbox'); await p.tap('[aria-label="닫기"]', { in: '#xinfo' }); await stop(p); await 봄('정류장', '#nsheet .oshbox');
    }, { 전체: true }],
  ]);
}

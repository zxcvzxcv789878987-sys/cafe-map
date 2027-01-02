// B1109~B1112 컴퓨터와 태블릿: 저절로 뜨는 창, 느리게 켜질 때, 화면 끝 풍선과 둥근 버튼, 창을 닫으면 돌아갈 곳(2026-12-24 B1049에서 찾음)
import { ok, same, near, openCafe, search, route, sharing, icons, wait, 사람 } from '../틀/손.mjs';
const { ME, PAL, SPOT, phone, people } = 사람;
const seed = (db, now) => { people(db, now, ME, PAL); };
const 크기 = { 컴퓨터: { phone: 'pc', w: 1366, h: 650 }, 태블릿: { w: 820, h: 1180 }, 폰: {} };
const 기기 = (k, o = {}, at = SPOT.강남, who = ME) => ({ ...phone(who, at, o), ...크기[k] });
const esc = async (p) => { for (const type of ['rawKeyDown', 'keyUp']) await p.cdp('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await wait(700); await p.calm(2500, 1); };
const 말풍선 = '(function(){var t=document.querySelector("#coach .ctip");return !document.getElementById("coach")||t&&!t.classList.contains("hid")&&+getComputedStyle(t).opacity>.95})()';
// 찾은 길을 지도에 남긴 채 길찾기를 닫는다(폰은 이 길로 가기, 태블릿은 판의 X. 컴퓨터는 길을 남기지 않는다 B1183)
const 남기기 = async (p) => { if (await p.run('innerWidth<=760')) { await p.tapAt(188, 250); await p.tap('이 길로 가기'); } else await p.tap('닫기', { in: '#panel' }); await p.sees({ css: '.rtkc' }, { what: '남긴 길의 칩이 없음' }); await p.calm(2000, 1); };
// 승차 알림을 걸어 둥근 버튼을 띄운다(남긴 길은 B1166부터 둥근 버튼에 없다)
const 종켜기 = async (p) => { await search(p, '강남역', /정류장 번호/); await p.sees('146', { in: '#nsheet' }); await p.tap('승차 알림 받기', { in: '#nsheet', nth: 1 }); await p.sees(/도착 \d+분 전에 알려 드릴게요/, { in: '#nsheet' }); await p.home(); await p.sees({ css: '#alfab' }); await p.calm(2000, 1); };
// 화면 밖 친구가 그 점들(지도 칸 안의 가로, 세로) 쪽에 있도록 지도를 옮기며 풍선의 자리와 눌리는지를 잰다: [풍선 가로, 세로, 눌림, 가린 것]
const 훑기 = (p, at, 점) => p.run((at, 점) => new Promise(async (done) => {
  const rest = (k) => new Promise((r) => { const go = () => (k-- ? requestAnimationFrame(go) : r()); go(); }), o = [], m = cafeMap.getContainer().getBoundingClientRect(), cx = m.width / 2, cy = m.height / 2;
  for (let i = -8; i < 점.length; i++) {
    const [x, y] = 점[Math.max(0, i)]; cafeMap.jumpTo({ center: at, zoom: 15 }); const c = cafeMap.unproject([cx - (x - cx) * 2.5, cy - (y - cy) * 2.5]); cafeMap.jumpTo({ center: [c.lng, c.lat] }); await rest(i < 0 ? 5 : 3); if (i < 0) continue;
    const e = document.querySelector('.fredge:not(.frdedge)'); if (!e) { o.push(null); continue; }
    const b = e.getBoundingClientRect(), X = b.left + b.width / 2, Y = b.top + b.height / 2, z = document.elementFromPoint(X, Y); o.push([Math.round(X), Math.round(Y), z && z.closest('.fredge') ? 1 : 0, z ? (z.closest('[id]') || z).id : '화면 밖']);
  }
  done(o);
}), at, 점);
const 줄 = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1));
const 가림 = (l, what) => { ok(l.every(Boolean), what + ' 친구 풍선이 없음'); const x = l.filter((a) => !a[2]); ok(!x.length, what + ' 친구 풍선이 ' + l.length + '번 가운데 ' + x.length + '번 가려짐: ' + x.slice(0, 3).map((a) => a[0] + ',' + a[1] + '에서 ' + a[3]).join(' / ')); };
const 멀리 = [127.2, 37.45], 공유 = (db, now) => { seed(db, now); sharing(db, now, ME, PAL, { at: 멀리 }); };
export default function (add) {
  add('컴퓨터에 처음 들어온 사람', { 전체: true, phone: 기기('컴퓨터', { store: { 'cafemap.hello': 1, 'cafemap.coach': undefined, 'cafemap.locAsk': undefined } }, SPOT.강남, null) }, [
    ['B1109', '컴퓨터에 처음 들어와도 처음 안내가 뜨고, 말풍선이 설명하는 칸을 덮지 않음', async (p) => {
      await p.sees({ css: '#coach .ctip:not(.hid)' }, { ms: 12000, what: '처음 안내가 뜨지 않음' }); let n = 0;
      for (; n < 12 && await p.has({ css: '#coach' }); n++) {
        await p.until(말풍선, 9000, n + 1 + '째 말풍선이 안 나옴'); await p.calm(3000, 1); await wait(350); if (!await p.has({ css: '#coach' })) break;
        const g = await p.run(() => { const t = document.querySelector('#coach .ctip'), r = (e) => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; }; return { t: r(t), h: [].map.call(document.querySelectorAll('#coach .mr rect'), r), s: t.innerText.replace(/\s+/g, ' ').slice(0, 14), m: cafeMap.getContainer().getBoundingClientRect().left, W: innerWidth, H: innerHeight }; });
        ok(g.t[0] >= 0 && g.t[1] >= 0 && g.t[2] <= g.W && g.t[3] <= g.H, '"' + g.s + '" 말풍선이 화면 밖 ' + g.t.map(Math.round)); for (const r of g.h) ok(g.t[3] <= r[1] + 1 || g.t[1] >= r[3] - 1 || g.t[2] <= r[0] + 1 || g.t[0] >= r[2] - 1, '"' + g.s + '" 말풍선이 밝힌 칸을 덮음'); if (!g.h.length) ok(g.t[0] >= g.m, '"' + g.s + '" 말풍선이 지도가 아니라 왼쪽 칸 위에 있음(' + Math.round(g.t[0]) + ')'); await p.look();
        await p.tap({ css: '#coach .ctip button:last-child' }, { calm: 0 }); await wait(500);
      }
      ok(n >= 4, '안내가 ' + n + '단계뿐');
    }],
    ['B1109', '컴퓨터에 처음 들어온 사람도 위치를 묻는 창을 보고, 이어서 처음 안내가 뜸', async (p) => {
      await p.before(() => { Permissions.prototype.query = function (d) { return Promise.resolve({ state: d.name === 'geolocation' ? 'prompt' : 'granted', addEventListener() {} }); }; });
      await p.run('["cafemap.coach","cafemap.lastMe","cafemap.locOk","cafemap.locAsk"].forEach(function(k){localStorage.removeItem(k)})'); await p.go('', { fly: false }); await p.sees('내 근처 카페부터 보여 드릴게요', { ms: 12000, what: '위치 창이 안 뜸' }); await p.look(); await p.tap('나중에', { in: '#xinfo', calm: 0 });
      await p.sees({ css: '#coach .ctip:not(.hid)' }, { ms: 12000, what: '처음 안내가 뜨지 않음' }); await wait(600); await p.tap('건너뛰기', { in: '#coach', calm: 0 });
    }],
  ]);
  add('컴퓨터의 새 소식', { phone: 기기('컴퓨터'), seed }, [
    ['B1109', '컴퓨터에서도 띄우기로 한 새 소식이 창으로 뜸', async (p) => {
      await p.before(() => { let N; Object.defineProperty(window, 'NEWS', { configurable: true, get: () => N, set: (v) => { if (Array.isArray(v) && v[0]) v[0].pop = true; N = v; } }); });
      await p.run('localStorage.setItem("cafemap.news",\'"2026-11-01"\')'); await p.go(''); await p.sees({ css: '#xinfo .xbox.news' }, { ms: 12000, what: '새 소식 창이 안 뜸' }); await p.look();
    }],
  ]);
  add('컴퓨터에서 카페가 아닌 브랜드', { phone: 기기('컴퓨터'), seed }, [
    ['B1109', '컴퓨터에서 카페가 아닌 브랜드의 지점 목록을 열면 지도에 지점 핀이 찍히고 가까운 네 곳이 보임', async (p) => {
      await p.run(() => { window.__kakaoMore = [['강남점', 127.0283, 37.4991], ['역삼점', 127.0364, 37.5006], ['서초점', 127.0147, 37.4918], ['교대점', 127.0137, 37.4934], ['신논현점', 127.0249, 37.5046], ['양재점', 127.0350, 37.4850]].map((x, i) => ({ id: '8000000' + i, place_name: '롯데리아 ' + x[0], x: String(x[1]), y: String(x[2]), address_name: '서울 강남구 역삼동 ' + i, road_address_name: '서울 강남구 테헤란로 ' + i, category_name: '음식점 > 패스트푸드 > 롯데리아', category_group_code: 'FD6', phone: '', distance: '', place_url: 'https://place.map.kakao.com/8000000' + i })); });
      await search(p, '롯데리아'); await p.tap({ css: '#panel .chrow' }, { ms: 8000 }); await p.until('document.querySelectorAll(".chpin").length>=6', 6000, '지점 핀이 안 찍힘'); await wait(900); await p.calm(3500, 1);
      const n = await p.run(() => { const m = cafeMap.getContainer().getBoundingClientRect(); return [].filter.call(document.querySelectorAll('.chpin'), (e) => { const b = e.getBoundingClientRect(); return b.left > m.left && b.right < innerWidth && b.top > 0 && b.bottom < innerHeight; }).length; }); ok(n >= 4, '화면에 보이는 지점 핀이 ' + n + '개'); await p.look();
    }],
  ]);
  add('태블릿에 남긴 길', { 전체: true, phone: 기기('태블릿', {}, SPOT.판교), seed }, [
    ['B1109', '태블릿에서 길을 남긴 채 다시 들어오면 길이 다 보임', async (p) => {
      await route(p, '서울역', '도보'); await wait(600); await 남기기(p); await p.go(''); await p.until('!!cafeMap.getSource("walk")', 9000, '남긴 길이 되살아나지 않음'); await wait(2000); await p.calm(3000, 1);
      const n = await p.run(() => { const l = cafeMap.getSource('walk').serialize().data.geometry.coordinates, W = cafeMap.getContainer().clientWidth; return Math.round(l.filter((q) => { const a = cafeMap.project(q); return a.x > 0 && a.x < W && a.y > 0 && a.y < innerHeight; }).length / l.length * 100); }); ok(n === 100, '길이 ' + n + '%만 보임'); await p.look();
    }],
    ['B1109', '태블릿에서 걷는 길을 벗어나면 다시 찾을지 묻는 창이 뜸', async (p) => {
      await p.go(''); await p.move(SPOT.판교); await route(p, '강남역', '도보'); await wait(500); await 남기기(p); await p.move([SPOT.판교[0] + .00005, SPOT.판교[1]], { speed: 1 }); await wait(400); for (let k = 0; k < 5; k++) { await p.move([SPOT.판교[0] + .02, SPOT.판교[1] - .012 - k * .0004], { speed: 1.2 }); await wait(450); }
      await p.sees('길을 다시 찾을까요?', { ms: 4000, what: '길을 벗어났는데 묻지 않음' }); await p.look(); await p.tap('취소');
    }],
  ]);
  for (const k of ['컴퓨터', '태블릿', '폰']) add('느리게 켜진 ' + k, { 전체: true, phone: 기기(k), seed }, [
    ['B1110', k + '에서 앱의 글을 10초 안에 다 받지 못해도 처음 자리로 확대되고 내 위치 버튼이 먹음', async (p) => {
      const st = () => p.run(() => { const c = cafeMap.getCenter(), b = document.querySelector('#chips [data-act=region]'); return { z: cafeMap.getZoom(), x: c.lng, y: c.lat, r: b ? b.innerText.replace(/\s+/g, ' ').trim() : '' }; }); await p.until('!/^지역$/.test((document.querySelector("#chips [data-act=region]")||{innerText:"지역"}).innerText.trim())', 15000, '처음 들어왔을 때 동이 골라지지 않음'); await p.calm(3000, 1); const a = await st();
      // 앱의 글보다 먼저 10초가 지난 것처럼, 지도가 생기기 전에 건 10초 타이머를 그 자리에서 돌린다
      await p.before(() => { const s = window.setTimeout; let now = 0, n = 0; window.setTimeout = function (f, ms) { if (!window.cafeMap && (now || ms === 10000 && !n)) { n = 1; now = 1; try { f(); } finally { now = 0; } return 0; } return s.apply(window, arguments); }; });
      await p.go(''); await wait(1500); await p.calm(3000, 1); const b = await st(); near(b.z, a.z, .05, '느리게 켜진 뒤 배율'); same(b.r, a.r, '느리게 켜진 뒤 지역 칩');
      await p.run('cafeMap.jumpTo({center:[127.06,37.52],zoom:14})'); await wait(500); await p.tap({ css: '#locate' }); await wait(2600); await p.calm(2500, 1); const c = await st(); near(c.x, SPOT.강남[0], .003, '내 위치 버튼을 누른 뒤 경도'); near(c.y, SPOT.강남[1], .003, '내 위치 버튼을 누른 뒤 위도'); await p.look();
    }],
  ]);
  for (const k of ['폰', '컴퓨터', '태블릿']) add(k + '의 둥근 버튼과 풍선', { 전체: k !== '폰', phone: 기기(k), seed: 공유 }, [
    ['B1111', k + '에서 화면 끝의 친구 풍선이 승차 알림의 둥근 버튼에 가려지지 않음', async (p) => {
      await 종켜기(p); const b = await p.rect('#alfab'), m = await p.rect('#map'); const l = await 훑기(p, 멀리, 줄(b.y - m.y - 60, b.y - m.y + 116, 23).map((y) => [m.w - 33, y])); 가림(l, '둥근 버튼 옆에서'); const y = l.map((a) => a[1]); ok(Math.max(...y) - Math.min(...y) > 100, '풍선이 둥근 버튼 옆을 지나가지 않아 재지 못함 ' + Math.min(...y) + '~' + Math.max(...y)); await p.look();
    }],
  ]);
  add('태블릿의 왼쪽 창과 풍선', { 전체: true, phone: 기기('태블릿'), seed: 공유 }, [
    ['B1111', '태블릿에서 화면 끝의 친구 풍선이 정류장 창, 마이의 페이지, 탭 바에 가려지지 않음', async (p) => {
      let s = []; for (let k = 0; k < 20 && !s.length; k++) { s = await icons(p, 'lm-bus'); if (!s.length) await wait(500); } const 왼쪽 = 줄(220, 940, 9).map((y) => [33, y]), 아래 = 줄(450, 760, 9).map((x) => [x, 1147]); ok(s.length, '지도에 정류장이 없음'); await p.tapAt(s[0][0], s[0][1]); await p.sees({ css: '#nsheet.on .oshbox' }, { ms: 8000 }); await p.calm(2000, 1); const bad = [], see = async (l, w) => { try { 가림(await 훑기(p, 멀리, l), w); } catch (e) { bad.push(e.message); } };
      await see(왼쪽, '정류장 창을 연 채'); await see(아래, '정류장 창을 연 채 아래'); ok(await p.has({ css: '#nsheet.on .oshbox' }), '재는 사이에 정류장 창이 닫힘'); await p.look(); await p.home(); await p.tap('[data-tab=me]'); await p.calm(); await see(왼쪽, '마이를 연 채'); await see(아래, '마이를 연 채 아래'); await p.look(); await p.tap(/전체 랭킹/, { in: '#panel' }); await p.calm(2000); await see(왼쪽, '마이의 페이지를 연 채'); await p.look(); ok(!bad.length, bad.join('. '));
    }],
  ]);
  add('태블릿에서 왼쪽에 둔 둥근 버튼', { 전체: true, phone: 기기('태블릿', { store: { 'cafemap.alfab': { l: true, y: 420 } } }), seed }, [
    ['B1111', '태블릿에서 왼쪽에 둔 둥근 버튼이 카드나 창을 열면 그 옆으로 비켜서고 닫으면 돌아옴', async (p) => {
      await 종켜기(p); await wait(500); const at = async (w, x) => { await wait(450); const r = await p.run(() => { const f = document.getElementById('alfab'), b = f.getBoundingClientRect(), t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return [Math.round(b.left), t && f.contains(t) ? '' : t ? (t.closest('[id]') || t).id : '화면 밖']; }); ok(!r[1], w + ' 둥근 버튼이 ' + r[1] + '에 가려짐'); near(r[0], x, 3, w + ' 둥근 버튼의 왼쪽'); };
      await at('아무것도 안 열었을 때', 10); await search(p, '스타벅스 강남', /스타벅스/); await p.sees({ css: '#panel h1' }, { what: '카드가 없음' }); await at('카드를 열었을 때', 432); await p.look(); await p.home(); await at('카드를 닫은 뒤', 10); await search(p, '강남역', /정류장 번호/); await p.sees({ css: '#nsheet.on .oshbox' }, { ms: 9000 }); await p.calm(1500, 1); await at('정류장 창을 열었을 때', 432); await p.home(); await at('정류장 창을 닫은 뒤', 10); await p.tap('[data-tab=me]'); await p.calm(); await at('마이를 열었을 때', 432); await p.tap(/전체 랭킹/, { in: '#panel' }); await p.calm(2000); await at('마이의 페이지를 열었을 때', 432); await p.look();
    }],
  ]);
  add('컴퓨터에서 창을 닫으면 돌아갈 곳', { 전체: true, phone: 기기('컴퓨터'), seed }, [
    ['B1112', '컴퓨터에서 검색으로 연 주차장과 먼 곳의 정류장 창을 닫으면 검색 결과로 돌아옴', async (p) => {
      for (const [w, t] of [['고양시청 주차장', /고양시청 부설/], ['해운대역', /정류장 번호/]]) { await p.home(); await search(p, w, t); await p.sees({ css: '#nsheet.on .oshbox' }, { ms: 9000 }); await wait(900); await esc(p); ok(!await p.has({ css: '#nsheet.on .oshbox' }), w + ' 창이 안 닫힘'); same(await p.run('document.getElementById("q").value'), w, '창을 닫은 뒤 검색 칸'); ok(await p.run('document.querySelectorAll("#panel .scroll .row").length') > 0, w + ' 검색 결과가 없음'); }
    }],
    ['B1112', '컴퓨터에서 켜 둔 승차 알림을 눌러 연 정류장 창을 닫아도 지도가 그 정류장에 있음', async (p) => {
      await search(p, '강남역', /정류장 번호/); await p.sees('146', { in: '#nsheet' }); await p.tap('승차 알림 받기', { in: '#nsheet', nth: 1 }); await p.sees(/도착 \d+분 전에 알려 드릴게요/, { in: '#nsheet' }); await p.home();
      await p.run('cafeMap.jumpTo({center:[127.1115,37.3947],zoom:15})'); await p.calm(2500, 1); await p.tap('#alfab'); await p.tap(/알려 드려요/); await p.sees({ css: '#nsheet.on .oshbox' }, { ms: 12000, what: '정류장 창이 없음' }); await wait(900); await p.calm(3000, 1); await esc(p); ok(!await p.has({ css: '#nsheet.on .oshbox' }), '정류장 창이 안 닫힘');
      const c = await p.run('[cafeMap.getCenter().lng,cafeMap.getCenter().lat,cafeMap.getZoom()]'), d = Math.hypot((c[0] - 127.028) * 88, (c[1] - 37.498) * 111); ok(d < 1 && c[2] > 16, '창을 닫으니 지도가 정류장에서 ' + d.toFixed(1) + 'km 떨어진 배율 ' + c[2].toFixed(1) + '로 감'); await p.look();
    }],
  ]);
  add('폰에서 늦게 뜬 창', { 전체: true, phone: 기기('폰'), seed }, [
    ['B1112', '폰에서 주차장 자료를 늦게 받아도 창을 닫으면 검색 결과로 돌아옴', async (p) => {
      p.world.files.set('park/*', async (b) => { await wait(1100); return b; }); await search(p, '고양시청 주차장', /고양시청 부설/); await p.sees({ css: '#nsheet.on .oshbox' }, { ms: 12000 }); await wait(900); await p.back(); await p.calm(2000); p.world.files.delete('park/*'); same(await p.run('document.getElementById("q").value'), '고양시청 주차장', '창을 닫은 뒤 검색 칸'); await p.look();
    }],
    ['B1112', '폰에서 정류장 창이 4초 넘게 늦게 떠도 창을 닫으면 검색 결과로 돌아옴', async (p) => {
      await p.home(); p.world.files.set('bopp/*', async (b) => { await wait(5200); return b; }); await search(p, '해운대역', /정류장 번호/); await p.sees({ css: '#nsheet.on .oshbox' }, { ms: 20000, what: '정류장 창이 없음' }); await wait(900); await p.back(); await p.calm(2000); p.world.files.delete('bopp/*'); same(await p.run('document.getElementById("q").value'), '해운대역', '창을 닫은 뒤 검색 칸'); await p.look();
    }],
  ]);
}

// 사용자가 찾았던 버그. 고친 것이 다시 틀어지지 않는지 하나에 한 줄씩 본다. 새 버그를 고치면 여기에 한 줄 더한다(읽어 보기.md).
import { APP, OLD } from '../틀/서버.mjs';
import { ok, same, near, top, openCafe, search, route, settings, sharing, chat, INK, dots, G, wait, 사람 } from '../틀/손.mjs';
import { RELAY, PANGYO } from '../예시/답.mjs';
const { ME, PAL, SPOT, phone, people } = 사람, 가족 = (db, now) => people(db, now, ME, PAL), 지금 = /지금 .*내리세요/;
const 화살 = (p, id, 층, 선, zs) => p.run((id, 층, 선, zs) => { const m = cafeMap, im = m.style.getImage(id), W = im.data.width, H = im.data.height, D = im.data.data; let a = H, b = -1; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (D[(y * W + x) * 4 + 3] > 40) { a = Math.min(a, y); b = Math.max(b, y); } const at = (e, z) => { if (typeof e === 'number') return e; const s = e.slice(3); for (let i = 2; i < s.length; i += 2) if (z <= s[i]) return s[i - 1] + (s[i + 1] - s[i - 1]) * (z - s[i - 2]) / (s[i] - s[i - 2]); return s[s.length - 1]; }; return zs.map((z) => [+((b - a + 1) / im.pixelRatio * at(m.getLayoutProperty(층, 'icon-size') || 1, z)).toFixed(2), at(m.getPaintProperty(선, 'line-width'), z)]); }, id, 층, 선, zs);   // [화살표 폭, 선 굵기]
export default function (add) {
  add('지난 버그: 검색과 창 높이', { phone: phone(ME), seed: 가족 }, [
    ['B881', '글자를 친 직후 결과를 눌러도 고른 정류장 창이 뜸', async (p) => {
      await search(p, '강남역'); await p.sees('정류장 번호', { in: '#panel' }); const a = await p.aim(/정류장 번호/, { in: '#panel' }); await p.cdp('Input.insertText', { text: ' ' }); await p.tapAt(a.x, a.y); await p.sees('지나는 버스', { in: '#nsheet', what: '정류장 창이 뜨지 않음' });
    }],
    ['B873', '카드, 목록, 역, 정류장이 어디서 열어도 같은 높이', async (p) => {
      const h = {}; await openCafe(p); h.카드 = await top(p); await p.home(); await p.tap('#count'); h.목록 = await top(p); await p.tap('#panel .hrow'); await p.calm(1500); h['목록에서 연 카드'] = await top(p); await p.home();
      await search(p, '강남역', /^강남역.*신분당/); await p.sees({ css: '#nsheet .oshbox' }); await p.calm(1500); h.역 = await top(p, '#nsheet .oshbox'); await p.home(); await search(p, '강남역', /정류장 번호/); await p.sees('146', { in: '#nsheet' }); await p.calm(1500); h.정류장 = await top(p, '#nsheet .oshbox');
      const v = [h.카드, h.목록, h['목록에서 연 카드']], a = Math.max(...v), 줄 = [h.역, h.정류장]; ok(a - Math.min(...v) <= 2 && 줄.every((y) => y <= a + 34 && y >= a - 62), '여는 곳마다 높이가 다름 ' + JSON.stringify(h));   // 역과 정류장은 글자가 잘리지 않게 줄 끝에 맞춘다(B427)
    }],
    ['B861', '버스 도착 답이 한 번 틀려도 다시 물어 보임', async (p) => {
      const n = {}; p.answer('/bus', async (q, now) => { const k = q.n + '/' + q.a; n[k] = (n[k] || 0) + 1; return n[k] === 1 ? { err: 1, a: [], ts: now } : RELAY['/bus'](q, now); });
      await search(p, '강남역', /정류장 번호/); await p.sees('146', { in: '#nsheet', ms: 4500, what: '첫 답이 틀린 뒤 다시 묻지 않음' }); p.world.answers.delete('/bus');
    }],
  ]);
  add('지난 버그: 길찾기', { 길게: 2, phone: phone(ME, SPOT.판교), seed: 가족 }, [
    ['B862', '카페 보기는 이 길로 가기를 누른 뒤에만 보임', async (p) => {
      const on = () => p.has({ css: '.rtcf' });
      for (const m of ['대중교통', '도보', '자동차']) {
        await route(p, '강남역', m); ok(!await on(), m + ' 길을 고르는 동안 카페 보기가 보임'); if (m === '대중교통') { await p.tap('.trrow'); await p.calm(1500); ok(!await on(), '고른 길에 카페 보기가 보임'); }
        await p.tapAt(188, 250); await p.tap('이 길로 가기'); await p.sees({ css: '.rtcf' }, { what: m + ' 길로 간 뒤 카페 보기가 없음' }); await p.tap({ css: '.rtkc .sub' }); await p.home();
      }
    }, { 길이: 60000 }],
    ['B872', '카페 보기를 끈 목록에 켜는 버튼이 있음', async (p) => {
      await route(p, '강남역', '도보'); await p.tapAt(188, 250); await p.tap('이 길로 가기'); await p.calm(1500); await search(p, '예시빌딩', /^예시빌딩/); await p.sees('카페 보기가 꺼져 있어요', { in: '#panel' }); await p.look(); near((await p.rect('.emptygo .rton')).h, 36, 1, '버튼 높이'); await p.tap('카페 보기 켜기'); await p.sees({ css: '#panel .hrow' }, { what: '켜도 카페가 나오지 않음' });
      await p.home(); await p.tap('.rtcf'); await p.tap({ css: '.rtkc .sub' });
    }],
    ['B863', '고른 길의 시트는 끌면 내려가고 새로고침은 버튼으로', async (p) => {
      await route(p, '강남역'); await p.tap('.trrow'); await p.sees('하차 알림', { in: '#panel' }); await p.calm(2500); const r = await p.rect('.trrf svg'), b = await p.rect('.trrf'), y = await top(p), n = () => p.asked('/sub').length + p.asked('/bus').length; ok(b && b.x > 300, '새로고침 버튼이 오른쪽에 없음');
      let a = n(); await p.tap('.trrf'); await p.until('!document.querySelector(".trrf.spin")', 6000, '새로고침이 끝나지 않음'); const one = n() - a; ok(one > 0, '새로고침을 눌러도 다시 묻지 않음'); a = n(); for (let k = 0; k < 4; k++) await p.tapAt(b.x + b.w / 2, b.y + b.h / 2); await p.until('!document.querySelector(".trrf.spin")', 6000, '새로고침이 끝나지 않음'); same(n() - a, one, '여러 번 눌렀을 때 물은 수');
      a = n(); await p.drag(120, y + 90, 120, y + 330, 200); ok(await top(p) > y + 60, '내용을 끌어내려도 시트가 내려가지 않음(' + y + '에서 ' + await top(p) + ')'); same(n() - a, 0, '끌어내렸는데 새로고침함');
    }],
    ['B864', '낮춘 시트를 끌어올리면 손가락만큼 바로 움직임', async (p) => {
      await route(p, '강남역'); await p.tap('.trrow'); await p.calm(2000); const y0 = await top(p); await p.drag(120, y0 + 20, 120, y0 + 260, 200); const y = await top(p); ok(y > y0 + 60, '시트가 낮아지지 않음'); await p.drag(188, y + 20, 188, y - 40, 160, { keep: true, stay: 40 }); near(await top(p), y - 60, 14, '손가락을 60px 올렸을 때 시트 윗변'); await p.touch('touchEnd', []); await p.calm();
    }],
    ['B879', '하차 알림을 누르는 순간 서버에 걸고 새로 켜도 이어짐', async (p) => {
      await route(p, '강남역'); await p.tap('.trrow'); await p.tap('하차 알림', { in: '#panel', calm: 0 }); for (let k = 0; k < 20 && !p.asked('/push/ride').length; k++) await wait(50); ok(p.asked('/push/ride').length, '누른 뒤 1초가 지나도 서버에 걸지 않음'); await p.sees('하차 알림 켜짐', { in: '#panel' });
      await p.go(''); await p.sees({ css: '#alfab' }, { what: '새로 켜니 하차 알림이 없어짐' }); await p.tap('#alfab'); await p.look(); await p.tap('끄기');
    }],
    ['B1167', '한 정거장 전에 한 번 알리고, 내릴 곳 앞에서는 더 알리지 않고, 지나면 말없이 꺼짐', async (p) => {
      const A = [127.1106, 37.3941], B = [127.0269, 37.4972], M = [(A[0] + B[0]) / 2 + .004, (A[1] + B[1]) / 2], at = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], buzz = () => p.run('window.__did.buzz');
      await route(p, '강남역'); await p.tap({ css: '.trrow' }, { nth: 1 }); await p.tap('하차 알림', { in: '#panel' }); await p.sees('하차 알림 켜짐', { in: '#panel' }); await p.move(at(M, B, .3), { speed: 10 }); await wait(300); const b0 = await buzz(); ok(!await p.has(지금), '아직 멀었는데 내리라고 함');
      await p.move(at(M, B, .88), { speed: 10 }); await wait(500); const b1 = await buzz(); ok(b1 > b0, '한 정거장 전인데 알리지 않음'); await p.move(at(M, B, .981), { speed: 9 }); await wait(600); await p.look(); await p.move(at(M, B, .995), { speed: 5 }); await wait(300); ok(!await p.has(지금), '내릴 곳 앞에서 지금 내리라고 함'); await p.move([B[0] - .004, B[1] + .002], { speed: 5 }); await p.until('!JSON.parse(localStorage.getItem("cafemap.ride")||"null")', 6000, '지났는데 하차 알림이 켜져 있음'); await wait(300); ok(!await p.has(/하차 알림을 껐|지금 .*내리세요|[하승]차하셨나요/), '끄면서 말함'); same(await buzz(), b1, '한 정거장 전 뒤의 진동'); await p.look(); await p.move(SPOT.판교, { speed: null });
    }],
    ['B769 B882', '내린 뒤에 앱에 들어가면 울리지도 묻지도 않고 꺼짐', async (p) => {
      await route(p, '강남역'); await p.tap({ css: '.trrow' }, { nth: 1 }); await p.tap('하차 알림', { in: '#panel' }); await p.sees('하차 알림 켜짐', { in: '#panel' }); await p.move([127.05, 37.45], { speed: 10 }); await wait(400); await p.run((a) => { sessionStorage.__at = JSON.stringify(a); }, [127.0252, 37.4982]); await p.go('', { fly: false }); await p.until('!JSON.parse(localStorage.getItem("cafemap.ride")||"null")', 6000, '내렸는데 하차 알림이 남음'); await wait(300); ok(!await p.has(/하차 알림을 껐|지금 .*내리세요|[하승]차하셨나요/), '끄면서 말함'); same(await p.run('window.__did.buzz'), 0, '진동'); ok(!await p.has(지금), '이미 내렸는데 지금 내리세요가 뜸');
    }],
  ]);
  const 북 = [127.0300, 37.5600], 판교역 = { n: '판교역', a: PANGYO[1], o: PANGYO[0] }, 길 = [[127.0400, 37.4700], [127.0550, 37.4470], [127.0800, 37.4200], PANGYO];
  add('지난 버그: 위치 공유', { 길게: 2, phone: phone(ME), seed: (db, now) => { 가족(db, now); db.set('v2/rank/u-pal/fc', '#22AA66'); sharing(db, now, ME, PAL, { at: 북 }); for (let k = 0; k < 120; k++) chat(db, now - 4e5, PAL, '보리 말 ' + k, k * 1000); } }, [
    ['B870', '안 읽은 채팅 수가 지도 단추에 보이고 읽으면 없어짐', async (p) => {
      await p.sees({ css: '.frmapbtn .frun' }, { ms: 6000 }); same(await p.text('.frmapbtn .frun'), '99+', '안 읽은 채팅 120개'); await p.look(); await p.tap('.frmapbtn'); await p.tap(/^채팅/, { in: '#xinfo' }); await p.sees('보리 말 119', { in: '#xinfo .chls' }); await p.home(); ok(!await p.has({ css: '.frmapbtn .frun' }), '읽었는데 수가 남음');
      chat(p.world.db, p.net.clock.now(), PAL, '새 말'); await p.sees({ css: '.frmapbtn .frun' }, { ms: 8000, what: '새 채팅이 와도 수가 없음' }); same(await p.text('.frmapbtn .frun'), '1', '새 채팅 하나'); ok(!await p.has('새 말'), '채팅이 토스트로도 뜸');
    }],
    ['B877', '읽은 채팅의 폰 알림이 지워짐', async (p) => {
      await p.run((g) => { window.__notis = [{ tag: 'acc-c-' + g, data: { t: Date.now() - 2000 } }, { tag: 'other', data: { t: Date.now() } }]; }, G); await p.tap('.frmapbtn'); await p.tap(/^채팅/, { in: '#xinfo' }); await p.until('window.__notis.length===1', 8000, '읽은 채팅의 알림이 남음'); same(await p.run('window.__notis[0].tag'), 'other', '남아야 할 알림');
    }],
    ['B860', '화면 밖 친구 풍선이 네 쪽 모두 같은 틈으로 떨어짐', async (p) => {
      const at = async (c) => { await p.run((c) => { cafeMap.jumpTo({ center: c, zoom: 13 }); }, c); await p.calm(900, 1); await wait(350); return p.run(() => { const e = document.querySelector('.fredge:not(.frdedge)'); if (!e) return null; const v = e.style.translate.split(' ').map(parseFloat), b = (s) => document.querySelector(s).getBoundingClientRect(), c = b('#chips'); return { x: v[0], y: v[1], W: innerWidth, T: c.bottom - parseFloat(getComputedStyle(document.querySelector('#chips')).paddingBottom), B: Math.min(...['#count', '#nohere'].map(b).filter((r) => r.height).map((r) => r.top)) }; }); };
      const 위 = await at([북[0], 북[1] - .06]), 아래 = await at([북[0], 북[1] + .06]), 왼 = await at([북[0] + .06, 북[1]]), 오른 = await at([북[0] - .06, 북[1]]); ok(위 && 아래 && 왼 && 오른, '화면 밖 친구의 풍선이 없음');
      near(위.y - 위.T, 33, 1, '위 틈'); near(아래.B - 아래.y, 33, 1, '아래 틈'); near(왼.x, 33, 1, '왼쪽 틈'); near(오른.W - 오른.x, 33, 1, '오른쪽 틈');
    }],
    ['B866', '다시 켤 때 친구 색이 처음부터 맞음', async (p) => {
      await p.before(() => { window.__fc = []; new MutationObserver(() => { for (const e of document.querySelectorAll('.frmk .frp, .frmk .frme, .fredge')) { const c = e.style.getPropertyValue('--fc') || getComputedStyle(e).getPropertyValue('--fc'); if (c && !window.__fc.includes(c)) window.__fc.push(c); } }).observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ['style'] }); });
      await p.run(() => { for (const k of Object.keys(localStorage)) if (k.startsWith('cafemap.frCache.')) { const c = JSON.parse(localStorage[k]); if (c) { delete c.r; localStorage[k] = JSON.stringify(c); } } });   // 이 기기가 친구의 색을 아직 모르는 때
      p.world.slow.set('/v2/rank', 1200); await p.go(''); await p.sees({ css: '.fredge, .frmk' }, { ms: 8000 }); p.world.slow.delete('/v2/rank'); await wait(300); const c = (await p.run('window.__fc')).map((x) => x.trim().toLowerCase()); same(c.join(), '#22aa66', '보인 친구 색');
    }],
  ]);
  add('지난 버그: 약속 장소와 친구 길', { phone: phone(ME), seed: (db, now) => { 가족(db, now); sharing(db, now, ME, PAL, { at: 길[0], d: 판교역, way: 길 }); } }, [
    ['B867', '친구 길에 가는 방향 화살표가 있음', async (p) => { await p.until('cafeMap.getLayer("frrt-arr")', 6000, '친구 길이 그려지지 않음'); await p.run((c) => { cafeMap.jumpTo({ center: c, zoom: 13 }); }, 길[1]); await p.calm(1500, 1); await p.until('cafeMap.queryRenderedFeatures({layers:["frrt-arr"]}).length>0', 4000, '화살표가 보이지 않음'); }],
    ['B981', '친구 길이 실선이고, 화살표가 선 가장자리에 닿지 않음', async (p) => { await p.until('cafeMap.getLayer("frrt-arr")', 6000, '친구 길이 그려지지 않음'); ok(!await p.run('cafeMap.getPaintProperty("frrt-fr","line-dasharray")'), '친구 길이 점선임'); for (const [a, w] of await 화살(p, 'walk-arrow', 'frrt-arr', 'frrt-fr', [15])) ok(a > 2 && a < w * .7, '화살표 폭 ' + a + ', 선 굵기 ' + w); }],
    ['B869', '도착까지 남은 시간이 친구 자리에서 셈해짐', async (p) => { await p.tap('.frmapbtn'); await p.sees('도착까지 21분', { in: '#xinfo' }); await p.look(); p.world.db.set('v2/lgl/' + G + '/u-pal', { a: 37.4580, o: 127.0478, t: p.net.clock.now() }); await p.leave(); await p.enter(); await p.sees(/도착까지 1[789]분/, { in: '#xinfo', ms: 6000, what: '친구가 1.5km 왔는데 남은 시간이 그대로임' }); }],
    ['B868', '약속 장소로 길을 찾으면 별 핀 하나만 보임', async (p) => { await p.tap('.frmapbtn'); await p.tap(/약속 장소/, { in: '#xinfo' }); await p.look(); await p.tap('길찾기', { in: '#xinfo' }); await p.calm(3000); await p.tap('자동차', { in: '.rtseg' }); await p.calm(2500); const v = await p.run(() => ({ 별: [].filter.call(document.querySelectorAll('.frdmk'), (e) => getComputedStyle(e).visibility !== 'hidden').length, 도착: [].filter.call(document.querySelectorAll('.rtpin'), (e) => getComputedStyle(e).visibility !== 'hidden' && /도착/.test(e.textContent)).length })); same(v.도착, 0, '별 핀 옆의 도착 핀'); }],
    ['B1147', '지도의 약속 장소 핀을 누르면 그 장소가 열리고, 닫으면 핀도 줄어듦', async (p) => {
      await p.home(); await p.run((c) => { cafeMap.jumpTo({ center: c, zoom: 15 }); }, PANGYO); await p.calm(2000, 1); await wait(500); await p.tap('.frdmk'); await p.sees('판교역', { in: '#panel', ms: 8000, what: '약속 장소 핀을 눌러도 열리는 것이 없음' });
      await p.calm(2500, 1); ok(await p.has({ css: '.frdmk.tag' }), '누른 핀이 커지지 않음'); await p.look(); await p.home(); ok(!await p.has({ css: '.frdmk.tag' }), '닫아도 핀이 커진 채로 남음');
    }],
    ['B1144', '도착 카페가 약속 장소면 별 핀만 있고, 아니면 도착 핀이 서고 로고가 크게 펼쳐지거나 이름표가 붙지 않음', async (p) => {
      const c = await p.run((c) => { const C = window.CAFES; let b = -1, m = 1e9; for (let i = 0; i < C.lng.length; i++) { const d = Math.hypot(C.lng[i] / 1e5 - c[0], C.lat[i] / 1e5 - c[1]); if (/스타벅스/.test(C.name[i]) && d < m) { m = d; b = i; } } return { n: C.name[b], a: C.lat[b] / 1e5, o: C.lng[b] / 1e5 }; }, PANGYO), 정함 = async (d) => { p.world.db.set('v2/lg/' + G + '/d', { ...d, u: PAL.u, t: p.net.clock.now() }); await p.until((n) => [].some.call(document.querySelectorAll('.frdmk'), (e) => e.getAttribute('aria-label') === '약속 장소 ' + n), 8000, '바뀐 약속 장소가 지도에 없음', d.n); };
      const 점 = async () => { await p.run((c) => { cafeMap.jumpTo({ center: [c.o, c.a], zoom: 16 }); }, c); await p.calm(2000, 1); await wait(500); const q = await p.run((c) => { const z = cafeMap.project([c.o, c.a]), m = cafeMap.getContainer().getBoundingClientRect(); return [z.x + m.left, z.y + m.top]; }, c); return Math.max(0, ...(await dots(p)).filter((a) => Math.hypot(a[0] - q[0], a[1] - q[1]) < 8).map((a) => a[2])); };
      await p.before(INK); await p.go(''); await p.sees({ css: '.frmapbtn' }); await 정함(c); await p.tap('.frmapbtn'); await p.tap(/약속 장소/, { in: '#xinfo' }); await p.tap('길찾기', { in: '#xinfo' }); await p.calm(3000); await p.tap('자동차', { in: '.rtseg' }); await p.calm(2500); await p.tapAt(188, 250); await p.tap('이 길로 가기'); await p.calm(1500);
      same(await 점(), 0, '별 핀 밑에 그려진 카페 로고의 반지름'); await 정함(판교역); const 핀 = () => p.run(() => [].filter.call(document.querySelectorAll('.rtpin.en'), (e) => getComputedStyle(e).visibility !== 'hidden').length), r = await 점(); same(await 핀(), 1, '약속 장소가 아닌 도착 카페의 도착 핀 수'); ok(r < 12, '도착 핀 밑의 카페 로고 반지름이 ' + r); ok(!(await p.run('__ink.names()')).includes(c.n), '도착 카페에 이름표가 붙음'); await p.tap({ css: '.rtkc .sub' });
    }, { 전체: true, 길이: 60000 }],
    ['B1148', '위치 공유 중에는 카페 카드에서 약속 장소를 정하고, 바꿀 때는 먼저 묻고, 친구가 바꾸면 버튼 색도 바뀜', async (p) => {
      const 연다 = async (q) => { await p.type(q, '#q'); await wait(600); await p.tap(new RegExp('^' + q + '[^]*평'), { in: '#panel' }); await p.calm(4000); await wait(500); }, 이름 = () => (p.world.db.get('v2/lg/' + G + '/d') || {}).n, 켜짐 = (v) => p.until((v) => (document.querySelector('.cbar .frdmt') || {}).ariaPressed === v, 8000, '약속 장소 버튼 상태가 ' + v + '가 아님', v);
      await p.go(''); await p.sees({ css: '.frmapbtn' }); p.world.db.set('v2/lg/' + G + '/d', null); await p.leave(); await p.enter(); await wait(1500);
      await 연다('스타벅스 판교'); await 켜짐('false'); await p.look(); await p.tap('.frdmt'); await wait(1200); await 켜짐('true'); ok(/^스타벅스 판교/.test(이름()), '저장된 약속 장소가 ' + 이름());
      await p.tap('.frdmt'); await p.sees('약속 장소 지우기', { in: '#xinfo' }); await p.back(); await p.home(); await 연다('투썸플레이스 판교'); await 켜짐('false'); await p.tap('.frdmt'); await p.sees(/바꿀까요/); ok(/^스타벅스/.test(이름()), '묻기 전에 바뀜'); await p.tap('바꾸기'); await 켜짐('true'); ok(/^투썸/.test(이름()), '바꾸기를 눌렀는데 ' + 이름());
      p.world.db.set('v2/lg/' + G + '/d', { ...판교역, u: PAL.u, t: p.net.clock.now() }); await 켜짐('false'); await p.home();
    }, { 전체: true, 길이: 60000 }],
    ['B1152', '위치 공유를 시작하며 약속 장소를 고를 때 카페를 누르면 카페 카드가 그대로 열림', async (p) => {
      await p.go(''); await p.sees({ css: '.frmapbtn' }); await p.tap('.frmapbtn'); await p.tap(/약속 장소/, { in: '#xinfo' }); await p.tap('약속 장소 바꾸기', { in: '#xinfo' }); await wait(600);
      await p.type('스타벅스 판교', '#q'); await wait(600); await p.tap(/^스타벅스 판교[^]*평/, { in: '#panel' }); await p.calm(3000); await p.sees('약속 장소로 정하기', { in: '.cbar' }); await p.sees(/제보/, { in: '#panel', what: '카페 카드의 영업시간 줄이 없음' }); ok(!await p.has({ css: '.cbar .frdmt' }), '고르는 중에 약속 장소 버튼이 둘'); await p.look();
      await p.tap('약속 장소로 정하기', { in: '.cbar' }); await p.gone('약속 장소로 정하기', { in: '.cbar' }); ok(/^스타벅스 판교/.test((p.world.db.get('v2/lg/' + G + '/d') || {}).n), '저장되지 않음');
    }, { 전체: true, 길이: 60000 }],
  ]);
  add('지난 버그: 공유 시작', { phone: phone(ME), seed: 가족 }, [
    ['B865', '시간을 고르고 약속 장소를 정하면 바로 시작, 안 골랐으면 시작 창으로', async (p) => {
      const go = async (t) => { await p.tap('[data-tab=route]'); await p.tap('위치 공유', { in: '#panel' }); await p.tap({ css: '#xinfo .frrow:not(.frkakao) .frtx' }); if (t) await p.tap(t, { in: '#xinfo' }); await p.tap('약속 장소 정하기', { in: '#xinfo' }); await p.type('예시빌딩', '#q'); await wait(500); await p.tap(/^예시빌딩/, { in: '#panel' }); await p.calm(4000, 1); await wait(400); await p.calm(2000, 1); await p.sees({ css: '#frdbar' }); await p.look(); };   // 지도가 다 날아간 뒤에 정한다
      await go(null); await p.tap('약속 장소로 정하기'); await p.sees('위치 공유 시작', { in: '#xinfo' }); await p.sees('예시빌딩', { in: '#xinfo' }); ok(!p.world.db.get('v2/lgc/u-me'), '시간을 고르지 않았는데 시작함'); await p.home();
      await go('1시간'); await p.tap('위치 공유 시작'); await p.calm(2500); const g = p.world.db.get('v2/lgc/u-me'); ok(g, '위치 공유가 시작되지 않음'); same((p.world.db.get('v2/lg/' + g + '/d') || {}).n, '예시빌딩', '약속 장소'); await p.sees({ css: '.frmapbtn' });
    }, { 길이: 60000 }],
  ]);
  add('지난 버그: 설정과 알림함', { phone: phone(ME), seed: (db, now, w) => { 가족(db, now); w.inbox = [{ t: now - 6e5, k: 'cmt', ti: '보리 님이 내 글에 댓글을 남겼어요', bo: '창가 자리가 좋아요', id: 'n1' }, { t: now - 72e5, k: 'fol', ti: '들깨 님이 친구 신청을 보냈어요', id: 'n2' }]; } }, [
    ['B738', '설정이 끝까지 그려짐', async (p) => { await settings(p); const l = await p.run(() => document.getElementById('panel').textContent); for (const t of ['화면 모드', '앱 시작 위치', '위치 공유', '내 위치 아이콘', '검색 기록 저장', '계정 삭제', '앱 정보']) ok(l.includes(t), '설정에 ' + t + ' 없음'); }],
    ['B871', '바라보는 방향은 내 위치 아이콘 안에 있고 뒤로 가면 보던 자리', async (p) => { await settings(p); ok(!await p.run(() => document.getElementById('panel').textContent.includes('바라보는 방향')), '설정 첫 화면에 바라보는 방향이 있음'); await p.tap('내 위치 아이콘', { in: '#panel' }); const y = await p.run('window.__y0'); await p.until(() => document.getElementById('panel').textContent.includes('바라보는 방향'), 2000, '내 위치 아이콘에 바라보는 방향이 없음'); await p.back1('내 위치 아이콘'); }],
    ['B1026', '내 위치 아이콘에서 색과 캐릭터를 고르면 바로 바뀌고, 초기화로 돌아옴', async (p) => {
      await settings(p); await p.tap('내 위치 아이콘', { in: '#panel' }); await p.calm(); const 색 = () => p.run(() => getComputedStyle(document.body).getPropertyValue('--mec').trim()), a = await 색();
      await p.tap('내 위치 다음 색'); await wait(900); const b = await 색(); ok(b !== a, '다음 색을 골라도 ' + a + ' 그대로'); await p.tap('레벨 캐릭터', { in: '#panel' }); await p.until(() => !!document.querySelector('.mipv .me.face'), 2000, '레벨 캐릭터를 골라도 미리 보기가 컵 그대로');
      await p.tap('초기화', { in: '#panel' }); await wait(900); same(await 색(), a, '초기화한 뒤 색');
    }],
    ['B1025', '내 위치 아이콘의 미리 보기가 폰이 보는 방향을 따라 돌고, 다음 색을 이어 누르면 누른 만큼 감', async (p) => {
      await settings(p); await p.tap('내 위치 아이콘', { in: '#panel' }); await p.calm(); const 도 = (a) => p.run((a) => { const e = new Event('deviceorientationabsolute'); Object.defineProperty(e, 'alpha', { value: 360 - a }); Object.defineProperty(e, 'absolute', { value: true }); dispatchEvent(e); return new Promise((r) => setTimeout(() => { const m = new DOMMatrix(getComputedStyle(document.querySelector('.mipv .cone')).transform); r(Math.round((Math.atan2(m.b, m.a) * 180 / Math.PI + 360) % 360)); }, 250)); }, a);
      for (const a of [90, 200, 45]) near(await 도(a), a, 1.5, '폰이 ' + a + '도를 볼 때 부채꼴'); const 색 = () => p.run(() => document.querySelector('.fcsw').getAttribute('aria-valuetext')), l = [await 색()]; for (let k = 0; k < 4; k++) { await p.tap('내 위치 다음 색'); await wait(700); l.push(await 색()); } same(new Set(l).size, 5, '네 번 눌러 지나간 색 ' + l.join(', ') + ' 수');
      await p.tap('초기화', { in: '#panel' }); await wait(900);
    }],
    ['B874', '알약이 안 되는 폰에는 승하차 알림이 보이는 곳이 없음', async (p) => { await settings(p); await p.tap(/^알림/, { in: '#panel' }); await p.calm(); ok(!await p.has('승하차 알림이 보이는 곳'), '고를 수 없는 폰인데 보임'); }],
    ['B849', '알림 줄을 옆으로 밀어 지움', async (p) => { await p.tap('[data-tab=me]'); await p.tap('#nbBell'); await p.sees('창가 자리가 좋아요'); const r = await p.run(() => { const e = [].find.call(document.querySelectorAll('#panel *'), (x) => x.children.length === 0 && /창가 자리가 좋아요/.test(x.textContent)), b = e.getBoundingClientRect(); return b.top + b.height / 2; }); await p.drag(300, r, 120, r, 140); await p.tap('삭제', { in: '#panel' }); await p.gone('창가 자리가 좋아요'); await wait(5600); ok(p.asked('/push/inbox').some((x) => x.b && x.b.rm), '서버에서 지우지 않음'); }],
    ['B880', '알림을 비스듬히 밀면 삭제만 나오고, 위아래로 밀면 스크롤만 됨', async (p) => {
      for (let k = 0; k < 20; k++) p.world.inbox.push({ t: Date.now() - 9e7 - k * 6e4, k: 'fol', ti: '들깨 님이 친구 신청을 보냈어요', id: 'm' + k });
      await p.run(() => { document.head.appendChild(document.createElement('style')).textContent = '.frsw, .frsw * { touch-action: auto !important }'; });   // 아이폰은 touch-action을 적은 줄도 밀다가 스크롤한다. 폰이 막아 주지 않아도 앱이 막는지 본다
      await p.tap('[data-tab=me]'); await p.tap('#nbBell'); await p.until(() => document.querySelectorAll('#panel .frsw').length > 15, 3000, '알림이 다 나오지 않음'); await p.calm(1500);
      const 줄 = () => p.run(() => { const r = document.querySelectorAll('#panel .frsw')[5], b = r.getBoundingClientRect(); return { y: b.top + b.height / 2, 옆: Math.round(new DOMMatrix(getComputedStyle(r.querySelector('.nbr')).transform).m41), 스크롤: Math.round(document.querySelector('#panel .nbl').scrollTop) }; });
      let a = await 줄(); await p.drag(300, a.y, 205, a.y - 66, 260); let b = await 줄(); ok(b.옆 < -40, '35도로 밀었는데 삭제가 나오지 않음 ' + JSON.stringify(b)); near(b.스크롤, a.스크롤, 0, '옆으로 미는 동안 목록 스크롤');
      await p.tapAt(150, b.y); await p.until(() => !document.querySelector('#panel .frsw.mv'), 1500, '열린 줄을 눌러도 닫히지 않음'); a = await 줄(); await p.drag(250, a.y, 195, a.y - 110, 260); b = await 줄(); same(b.옆, 0, '위로 밀 때 줄이 밀린 거리'); ok(b.스크롤 > a.스크롤 + 60, '위로 밀어도 스크롤되지 않음 ' + JSON.stringify([a, b]));
    }],
    ['B885', '알림을 밀어 둔 동안 새 자료가 와도 삭제가 그대로 있고, 닫으면 다시 그림', async (p) => {
      const f = RELAY['/push/inbox']; p.answer('/push/inbox', async (q, now, b, w) => { if (!b || !b.rm && !b.seen) await wait(700); return f(q, now, b, w); });
      await p.tap('[data-tab=me]'); await p.sees({ css: '#nbBell' }); await p.calm(2500); const n = p.asked('/push/inbox').length; await p.tap('#nbBell', { calm: 0 }); await p.sees({ css: '#panel .nbr' }, { ms: 500, what: '받아 둔 목록이 바로 나오지 않음' });
      const y = await p.run(() => { const b = document.querySelector('#panel .frsw').getBoundingClientRect(); return b.top + b.height / 2; }); await p.touch('touchStart', [[300, y]]); for (let k = 1; k < 13; k++) { await p.touch('touchMove', [[300 - 9 * k, y]]); await wait(8); } await p.touch('touchEnd', []);
      await wait(1100); ok(p.asked('/push/inbox').length > n, '목록을 새로 받지 않아 볼 수 없음'); ok(await p.has('삭제', '#panel'), '새로 받은 목록이 오자 열린 삭제가 닫힘'); p.world.answers.delete('/push/inbox');
      await p.run(() => { document.querySelector('#panel .nbl').옛것 = 1; const d = Date.now; Date.now = () => d() + 864e5; document.dispatchEvent(new Event('visibilitychange')); Date.now = d; });   // 날이 바뀌면 누적 접속일을 세고 마이를 다시 그린다
      await wait(500); ok(await p.has('삭제', '#panel'), '마이를 다시 그리면서 열린 삭제가 닫힘'); await p.tapAt(150, y); await p.until(() => !document.querySelector('#panel .nbl').옛것, 2500, '삭제를 닫은 뒤에도 다시 그리지 않음');
    }],
  ]);
  // B892 앱 주소를 github.io에서 cafemap.kr로 옮김. 지나간 주소를 모두 적어 끝없이 오가지 않는지도 본다
  const 옛사람 = (o = {}) => ({ phone: phone(ME, undefined, { o: { old: 1, ...o }, store: { 'cafemap.keepTest': '한글 기록' } }), seed: (db, now) => people(db, now, ME), start: () => {} });
  const 앞 = (h) => (h.match(/^window\.CAFE_MOVED = 1;/m) ? h.replace('window.CAFE_MOVED = 1;', 'window.CAFE_MOVED = 0;') : (() => { throw new Error('CAFE_MOVED 줄이 없음'); })());   // 주소를 바꾸기 전의 화면 파일
  const 화면글 = async (p) => ((p.world.over && p.world.over['index.html']) || await p.net.file('index.html')).toString('utf8');
  const 지나감 = (p) => { const l = [], ev = p.event.bind(p); p.event = (m, a) => { if (m === 'Page.frameNavigated' && !a.frame.parentId) l.push(a.frame.url); ev(m, a); }; return l; };
  const 기억 = (p) => p.run(() => ({ h: location.href, u: JSON.parse(localStorage['cafemap.auth'] || '{}').u, t: localStorage['cafemap.keepTest'] || localStorage['cafemap.coach'], mv: localStorage['cafemap.mv'] }));
  const 옮김 = async (p, 끝 = '') => { const r = await 기억(p); same(r.h, APP + 끝, '주소창'); same(r.u, ME.u, '로그인한 사람'); same(r.mv, '1', '옮긴 표시'); };
  const 쓰던폰 = async (p) => { const h = 앞(await 화면글(p)); p.world.files.set('index.html', () => Buffer.from(h)); p.world.files.set('next.html', () => Buffer.from(h)); await p.go('', { at: OLD }); await p.until('navigator.serviceWorker&&!!navigator.serviceWorker.controller', 8000, '서비스 워커가 맡지 않음'); };
  const 바꿈 = async (p) => { p.world.moved = 1; p.world.files.delete('index.html'); const h = await 화면글(p); p.world.files.set('next.html', () => Buffer.from(h)); };
  add('주소 옮김: 새 주소를 처음 엶', 옛사람(), [
    ['B892', '새 주소를 처음 열면 옛 주소의 로그인과 설정을 받아 오고 주소창에 남기지 않음', async (p) => {
      const l = 지나감(p); p.world.moved = 1; await p.go('?ap=1', { at: APP }); const r = await 기억(p); ok(r.h.startsWith(APP) && !/mv=/.test(r.h), '주소창이 ' + r.h.slice(0, 60)); same(r.u, ME.u, '로그인한 사람'); same(r.mv, '1', '옮긴 표시'); ok(l.length <= 3, '주소를 오간 수 ' + l.length); await p.look();
      l.length = 0; await p.go(''); same(l.length, 1, '두 번째로 열 때 지나간 주소');
    }, { 길이: 60000 }],
  ]);
  add('주소 옮김: 정식 출시 뒤 새 주소를 처음 엶', 옛사람(), [
    ['B1052', '정식 출시일이 지나면 새 주소를 처음 열 때 옛 주소에 들르지 않음', async (p) => {
      const h = await 화면글(p), a = 'window.CAFE_LAUNCH_T = 0;'; same(h.split(a).length, 2, '출시일 줄의 수'); ok(h.indexOf(a) < h.indexOf('window.CAFE_MOVED'), '출시일이 주소 옮기기보다 뒤에 있음');
      const n = Buffer.from(h.replace(a, "window.CAFE_LAUNCH_T = Date.parse('2026-12-20T00:00:00+09:00');")); p.world.files.set('index.html', () => n);
      const l = 지나감(p); p.world.moved = 1; await p.go('', { at: APP }); same(l.length, 1, '지나간 주소 ' + l.map((x) => x.slice(0, 50)).join(' ')); await p.look();
    }, { 길이: 60000 }],
  ]);
  add('주소 옮김: 옛 주소를 쓰던 폰', 옛사람(), [
    ['B892 쓰던 폰', '서비스 워커가 있는 폰으로 옛 주소를 열면 새 주소로 한 번만 넘어가고 기록과 물음표 뒤가 남음', async (p) => {
      await 쓰던폰(p); const l = 지나감(p); await 바꿈(p); await p.go('?ap=1#c=zzzz', { at: OLD, fly: false }); const r = await 기억(p); ok(r.h.startsWith(APP), '주소창이 ' + r.h.slice(0, 80)); same(r.u, ME.u, '로그인한 사람'); ok(l.length <= 4, '주소를 오간 수 ' + l.length + ' ' + l.join(' ')); ok(l.some((x) => x.startsWith(APP + '?ap=1')), '물음표 뒤가 사라짐 ' + l.join(' '));
      l.length = 0; await p.go('', { at: OLD, fly: false }); await 옮김(p); ok(l.length <= 2, '다시 열 때 오간 수 ' + l.length); await p.look();
    }, { 길이: 70000 }],
    ['B892 옛 앱', '1.2.7 전의 앱은 옛 주소에 그대로 있음', async (p) => {
      await p.cdp('Emulation.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (Linux; Android 14; SM-S921N; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/139.0.0.0 Mobile Safari/537.36 CafeMapApp/7' }); await p.go('', { at: OLD }); same(await p.run('location.hostname'), new URL(OLD).hostname, '옛 앱이 연 주소');
    }],
  ]);
  add('주소 옮김: 검증판을 켠 폰', { ...옛사람(), start: (p) => { p.world.files.set('share.js', (b) => b.toString('utf8').replace(/( admin: ')[^']*/, '$1' + ME.u)); } }, [
    ['B892 검증판', '검증판을 켠 폰도 기록을 한 번만 옮기고 새 주소의 검증판으로 들어감', async (p) => {
      await 쓰던폰(p); await p.run('localStorage.setItem("cafemap.next","1")'); await p.go('', { at: OLD, fly: false }); same(await p.run('location.href'), OLD + 'next.html', '바꾸기 전 검증판'); const l = 지나감(p); await 바꿈(p);
      await p.go('', { at: OLD, fly: false }); await 옮김(p, 'next.html'); ok(l.length <= 5, '주소를 오간 수 ' + l.length + ' ' + l.join(' ')); await p.look();
      for (const u of [OLD, APP, OLD + 'next.html', APP + 'next.html']) { l.length = 0; await p.go('', { at: u, fly: false }); await 옮김(p, 'next.html'); ok(l.length <= 3, u + '에서 오간 수 ' + l.length); }
      await p.tap('#nextbtn'); await p.tap('원래 버전으로', { in: '#fral', calm: 0 }); await p.until('location.pathname==="/"', 5000, '원래 버전으로 가지 않음'); await p.go('', { at: OLD, fly: false }); await 옮김(p);
    }, { 길이: 120000 }],
  ]);
  add('주소 옮김: 많이 쓴 폰', 옛사람(), [
    ['B892 많이 쓴 폰', '기록이 커도 로그인과 작은 기록은 모두 옮겨지고, 옮길 자리를 넘는 큰 것만 빠짐', async (p) => {
      await p.go('빈 화면', { at: OLD, raw: 1 }); await p.until('location.hostname.endsWith("github.io")&&document.readyState==="complete"', 5000, '옛 주소가 열리지 않음');
      await p.run(() => { const s = '가나다라마바사아자차'; for (let i = 0; i < 300; i++) localStorage.setItem('cafemap.zz' + i, s.repeat(10)); localStorage.setItem('cafemap.zbig1', s.repeat(35000)); localStorage.setItem('cafemap.zbig2', s.repeat(90000)); });
      p.world.moved = 1; await p.go('', { fly: false }); await 옮김(p); const r = await p.run(() => ({ n: Object.keys(localStorage).filter((k) => /^cafemap\.zz/.test(k)).length, s: localStorage['cafemap.zz299'], a: (localStorage['cafemap.zbig1'] || '').length, b: (localStorage['cafemap.zbig2'] || '').length })); same(r.n, 300, '작은 기록 수'); same(r.s, '가나다라마바사아자차'.repeat(10), '한글'); same(r.a, 350000, '들어가는 큰 기록'); same(r.b, 0, '자리를 넘는 기록');
    }, { 길이: 60000 }],
  ]);
  add('주소 옮김: 홈 화면에 추가한 아이폰', 옛사람({ phone: 'iphone' }), [
    ['B892 홈 화면', '홈 화면에 추가해 쓰던 아이폰은 옛 주소에서 그대로 켜지고 로고도 나옴. 새 주소를 추가하면 옛 주소에 들르지 않음', async (p) => {
      await p.cdp('Page.addScriptToEvaluateOnNewDocument', { source: "Object.defineProperty(navigator,'standalone',{get:function(){return true}});window.__logo=[0,0];(function(P,g){P.getImageData=function(){try{var r=g.apply(this,arguments);window.__logo[0]++;return r}catch(e){window.__logo[1]++;throw e}}})(CanvasRenderingContext2D.prototype,CanvasRenderingContext2D.prototype.getImageData)" }); await 쓰던폰(p); await 바꿈(p); await p.run('caches.keys().then(function(k){return Promise.all(k.map(function(x){return caches.open(x).then(function(c){return c.keys().then(function(q){return Promise.all(q.filter(function(r){return /logos/.test(r.url)}).map(function(r){return c.delete(r)}))})})}))}).then(function(){return 1})');
      await p.go('', { at: OLD }); same(await p.run('location.href'), OLD, '열린 주소'); same(await p.run('JSON.parse(localStorage["cafemap.auth"]||"{}").u'), ME.u, '로그인한 사람'); await openCafe(p); await p.look(); await p.home(); const n = await p.run('({ok:window.__logo[0],no:window.__logo[1],r:performance.getEntriesByType("resource").filter(function(x){return /logos\\//.test(x.name)}).length})'); ok(n.r > 0 && n.no === 0, '읽지 못한 로고 ' + JSON.stringify(n));
      const l = 지나감(p); await p.go(''); same(l.length, 1, '새 주소를 추가해 열 때 지나간 주소 ' + l.join(' '));
    }, { 길이: 90000 }],
  ]);
  add('채팅 알림이 메시지와 같이 감', { phone: phone(ME), seed: (db, now) => { 가족(db, now); sharing(db, now, ME, PAL); chat(db, now - 6e4, PAL, '어디야'); } }, [
    ['B1149', '메시지를 저장하면서 상대에게 갈 알림도 같이 부탁하고, 서버가 저장되기 전이라고 답하면 한 번 더 부탁함', async (p) => {
      const 부탁 = [], 저장 = () => Object.values(p.world.db.get('v2/lgt/' + G) || {}).filter((x) => x.u === ME.u).length; let 늦음 = 1;
      p.answer('/push/send', (q, now, b) => { if (b && b.k === 'chat') { 부탁.push(b.c); if (늦음) { 늦음 = 0; return { ok: 0, why: 'late' }; } } return { ok: 1, n: 1 }; });
      await p.tap('.frmapbtn'); await p.tap(/^채팅/, { in: '#xinfo' }); await p.sees('어디야', { in: '#xinfo .chls' }); await p.type('가는 중', '#xinfo .chin input'); await p.tap('보내기', { in: '#xinfo' }); await p.sees('가는 중', { in: '#xinfo .chls' });
      for (let i = 0; i < 60 && 부탁.length < 2; i++) await wait(50); same(부탁.length, 2, '저장되기 전이라는 답을 받은 뒤까지 부탁한 수'); same(부탁[0], 부탁[1], '다시 부탁한 메시지'); same(저장(), 1, '저장된 메시지 수');
      await p.type('다 왔어', '#xinfo .chin input'); await p.tap('보내기', { in: '#xinfo' }); await p.sees('다 왔어', { in: '#xinfo .chls' }); await wait(900); same(부탁.length, 3, '바로 받아 준 메시지를 부탁한 수'); same(저장(), 2, '저장된 메시지 수'); p.world.answers.delete('/push/send'); await p.home();
    }],
  ]);
  add('지난 버그: 안드로이드 앱의 답장', { phone: phone(ME), seed: (db, now) => { 가족(db, now); sharing(db, now, ME, PAL); chat(db, now - 6e4, PAL, '어디야'); }, start: () => {} }, [
    ['B878', '알림에서 답장하면 채팅에 올라가고 읽음도 적힘', async (p) => {
      await p.go('reply.html', { raw: 1 }); await p.until('window.cafeDo', 5000, '답장 페이지가 열리지 않음'); const c = Object.keys(p.world.db.get('v2/lgt/' + G))[0]; same(await p.run((g, c) => cafeDo({ a: 'reply', g, x: '거의 다 왔어', c, n: 1 }), G, c), true, '답장 결과');
      ok(Object.values(p.world.db.get('v2/lgt/' + G)).some((x) => x.u === ME.u && x.x === '거의 다 왔어'), '채팅에 없음'); same(p.world.db.get('v2/lgs/' + G + '/' + ME.u), c, '읽음 자리'); ok(p.asked('/push/send').length, '상대에게 알림을 부탁하지 않음');
    }],
  ]);
}

// 길찾기. 사용자가 찾았던 버그를 한 줄씩
import { ok, same, near, top, openCafe, route, search, icons, wait, 사람 } from '../틀/손.mjs';
import { RELAY } from '../예시/답.mjs';
const { ME, SPOT, phone, people } = 사람;
const go = async (p) => { await p.tapAt(188, 250); await p.tap('이 길로 가기'); await p.sees({ css: '#alfab' }); };
const off = async (p) => { await p.home(); await p.tap('#alfab'); await p.tap('지우기'); await p.gone({ css: '#alfab' }); };
export default function (add) {
  add('길찾기 결과', { phone: phone(ME, SPOT.판교, { store: { 'cafemap.rtLast': 'transit' } }), seed: (db, now) => people(db, now, ME), 전체: true }, [
    ['B793', '경로 막대에 적힌 분을 더하면 전체 시간', async (p) => {   // 실제 카카오 답처럼 탈 때마다 기다리는 2분이 전체에만 들어 있게 한다
      p.answer('/transit', (q, now) => { const r = RELAY['/transit'](q, now); r.r.forEach((x) => { x.t -= 120 * (x.x + 1); }); return r; }); await route(p, '강남역'); await wait(300); const l = await p.run(() => [].map.call(document.querySelectorAll('.trrow'), (r) => { const n = (t) => { const h = /(\d+)시간/.exec(t), m = /(\d+)분/.exec(t); return (h ? +h[1] * 60 : 0) + (m ? +m[1] : 0); }; const b = r.querySelector('.trbar'); return [n(r.querySelector('.trtop').innerText), [].reduce.call(b.children, (s, c) => s + n((c.querySelector('.mn') || c).textContent), 0), r.querySelector('.trtop').innerText.replace(/\s+/g, ' '), b.innerText.replace(/\s+/g, ' ')]; }));
      ok(l.length, '길이 없음'); for (const x of l) near(x[1], x[0], 1, '막대의 분 합계(' + x[3] + ')가 전체 시간(' + x[2] + ')과'); p.world.answers.delete('/transit');
    }],
    ['B785', '지도 위 길 선이 역과 정류장 아이콘 아래에 있음', async (p) => { await route(p, '강남역'); await p.tap('.trrow'); await p.calm(2000); const l = await p.run('cafeMap.getStyle().layers.map(function(l){return l.id})'), a = l.findIndex((x) => x === 'transit-line'), b = ['lm-station-ic', 'lm-bus', 'lm-exit'].map((x) => l.indexOf(x)).filter((x) => x >= 0); ok(a > 0 && b.length, '길 선이나 아이콘 층이 없음'); ok(a < Math.min(...b), '길 선이 아이콘 위에 그려짐'); }],
    ['B394 B579', '길을 보다가 지도의 역을 눌러도 역 창이 열리지 않고 판만 비킴', async (p) => {
      await route(p, '강남역', '도보'); const y = await top(p); await p.run(() => { const s = window.SUBWAY.find((x) => /^양재(역)?$/.test(x[2])); cafeMap.jumpTo({ center: [s[0] / 1e5, s[1] / 1e5], zoom: 15.5 }); cafeMap.panBy([0, 150], { duration: 0 }); });   /* 도착 핀이 덮지 않는 가운데 역 */ await wait(600); await p.calm(2500, 1); const c = (await icons(p, 'lm-station-ic')).find((q) => q[1] > 130 && q[1] < y - 30); ok(c, '판 위에 역 아이콘이 없음'); await p.tapAt(c[0], c[1]); await wait(400); await p.calm(1500); ok(await top(p) > y + 100 || !await p.has({ css: '#panel .rtseg' }), '지도를 눌러도 판이 비키지 않음'); ok(!await p.has({ css: '#panel h1.hcopy, #nsheet .oshbox' }), '처음 눌렀는데 창이 열림'); await p.sees('이 길로 가기'); await p.look();
    }],
    ['B683', '지도에 남긴 길이 앱을 새로 켜도 남음', async (p) => { await route(p, '강남역', '도보'); await go(p); await p.go(''); await p.sees({ css: '#alfab' }, { ms: 6000, what: '새로 켜니 남긴 길이 없어짐' }); await p.until('!!cafeMap.getSource("walk")', 6000, '지도에 길이 없음'); await p.look(); await off(p); }],
    ['B758', '한 시간이 넘으면 시간과 분으로 나옴', async (p) => { await route(p, '강남역', '도보'); await p.sees(/\d+시간/, { in: '#panel' }); ok(!await p.run('/(^|[^0-9])\\d{3,}분/.test(document.getElementById("panel").innerText)'), '60분이 넘는데 분으로만 나옴'); await p.tap('자동차', { in: '.rtseg' }); await p.calm(1500); ok(!await p.run('/(^|[^0-9])([7-9]\\d|\\d{3,})분/.test(document.getElementById("panel").innerText)'), '자동차가 분으로만 나옴'); }],
    ['B694 B210', '자동차 길 고르기 줄이 하나이고 화면 안에 다 보임', async (p) => { await route(p, '강남역', '자동차'); await p.look(); const l = await p.run('[].filter.call(document.querySelectorAll("#panel button, #panel select, #panel label"),function(e){return /무료도로/.test(e.textContent)&&e.getClientRects().length}).map(function(e){var r=e.getBoundingClientRect();return [r.left,r.right]})'); ok(l.length <= 1, '무료도로 버튼이 ' + l.length + '개'); if (l.length) ok(l[0][1] <= 375, '무료도로 버튼이 화면 밖 ' + l[0]); }],
    ['B790', '길을 받다 끊기면 스켈레톤 대신 이유와 다시 찾기가 나옴', async (p) => { p.world.slow.set('/transit', 'cut'); await route(p, '강남역'); await p.sees(/다시 찾기|다시 해 주세요/, { in: '#panel', ms: 9000 }); await p.look(); p.world.slow.delete('/transit'); p.errs.length = 0; if (await p.has('다시 찾기', '#panel')) { await p.tap('다시 찾기', { in: '#panel' }); await p.sees({ css: '.trrow' }, { ms: 6000 }); } }],
    ['B777', '길찾기에서 도착 정보 전체 보기를 닫으면 보던 길찾기로', async (p) => {
      await route(p, '강남역'); await p.tap('.trrow'); await p.calm(1500); const q = { css: '#panel .rtgoto, #panel [aria-label*="전체 보기"]' }, any = await p.has(q) ? q : /전체 보기/; for (const how of ['x', 'back']) { await p.tap(any, { in: '#panel', nth: 0 }); await p.sees({ css: '#nsheet .oshbox' }); await p.look(); if (how === 'x') await p.tap('닫기', { in: '#nsheet' }); else await p.back(); await p.calm(1200); ok(!await p.has({ css: '#nsheet .oshbox' }), '창이 안 닫힘'); await p.sees('하차 알림', { in: '#panel', what: (how === 'x' ? 'X를 누르니' : '뒤로 가니') + ' 보던 길찾기가 아님' }); }
    }],
  ]);
  add('길찾기 칸', { phone: phone(ME, SPOT.판교, { store: { 'cafemap.rtLast': 'walk' } }), seed: (db, now) => people(db, now, ME), 전체: true }, [
    ['B781', '길찾기의 검색 결과가 지도 검색과 같음', async (p) => {
      const heads = () => p.run(() => [].filter.call(document.querySelectorAll('#panel .row .name, #panel .hrow .name'), (e) => e.getClientRects().length).slice(0, 5).map((e) => e.textContent.trim()).join(' | ')); await search(p, '강남역'); await wait(900); const a = await heads(); await p.home(); await p.tap('[data-tab=route]'); await p.tap('도착지 검색'); await p.type('강남역'); await wait(1100); await p.calm(1500); const b = await heads(); same(b, a, '길찾기에서 강남역을 찾은 줄'); await p.look();
    }],
    ['B893', '도착지를 치는 중에 계정 자료가 늦게 와도 글자 칸과 친 글자가 그대로', async (p) => {   // 자료를 쥐고 있다가 글자를 치는 도중에 한꺼번에 준다
      const K = ['want', 'xp', 'save', 'fol', 'fan', 'blk', 'lgm', 'favx'].map((k) => '/v2/' + k), put = async (t) => { for (const c of t) { await p.cdp('Input.insertText', { text: c }); await wait(60); } }; let give; const late = new Promise((r) => { give = r; }); for (const k of K) p.world.slow.set(k, late);
      try {
        await p.go('', { fly: false, calm: 100 }); await p.tap('[data-tab=route]', { calm: 0 }); await p.tap('도착지 검색', { calm: 0 }); await p.sees({ css: '#rtq' }); await wait(250); await p.run('(window.__f=document.getElementById("rtq"),0)'); await put('강남역 '); give(); await wait(1500); await put('근처 카페');
        const r = await p.run('(function(){var i=document.getElementById("rtq");return [i===window.__f,document.activeElement===i,i?i.value:""]})()'); ok(r[0], '치는 중에 글자 칸이 새것으로 바뀜. 남은 글자 "' + r[2] + '"'); ok(r[1], '치는 중에 칸이 풀림'); same(r[2], '강남역 근처 카페', '친 글자');
        for (let k = 0; k < 9; k++) await p.key('Backspace'); await put('예시빌딩'); await p.sees(/예시빌딩/, { in: '#panel .rtlist', what: '칸이 잡혀 있는 동안 장소 검색 결과가 나오지 않음' }); await p.look();
      } finally { give(); for (const k of K) p.world.slow.delete(k); }
    }],
    ['B589', '도착 칸에서도 내 위치를 고를 수 있음', async (p) => { await p.tap('[data-tab=route]'); await p.tap('도착지 검색'); await p.tap('도착을 내 위치로', { in: '#panel' }); await p.calm(1500); ok(/내 위치/.test(await p.text('#panel .end.to')), '도착 칸에 내 위치가 들어가지 않음 ' + await p.text('#panel .end.to')); ok(await p.run('/출발지/.test((document.activeElement||{}).placeholder||(document.querySelector("#panel .end.from")||{}).innerText||"")'), '출발 칸으로 넘어가지 않음'); await p.look(); }],
    ['B204 B213', '빈 경유지가 남아 있으면 길을 찾지 않고, 칸들의 x가 나란함', async (p) => {
      await route(p, '강남역', '도보'); await p.home(); await p.tap('[data-tab=route]'); await p.tap('도착지 검색').catch(() => {}); for (const w of [0, 1]) await p.tap('경유지 추가', { in: '#panel' }); await p.look(); const l = await p.run('[].map.call(document.querySelectorAll("#panel .vx"),function(e){return Math.round(e.getBoundingClientRect().left)})'); ok(l.length >= 2, '경유지 칸이 ' + l.length + '개'); same(new Set(l).size, 1, '경유지 x의 가로 자리 가짓수 ' + l.join()); 
    }],
    ['B705 B697 B604', '검색 기록을 눌러 길을 찾는 동안 줄이 회색으로 남지 않음', async (p) => {
      await route(p, '강남역', '도보'); await p.home(); await p.tap('[data-tab=route]'); for (const k of ['/walk', '/route', '/transit', '/drive']) p.world.slow.set(k, 'slow'); await p.run(() => { const r = [].find.call(document.querySelectorAll('#panel .row, #panel button'), (e) => /강남역/.test(e.textContent) && e.getClientRects().length); window.__r = r; }); ok(await p.run('!!window.__r'), '검색 기록 줄이 없음'); const b = await p.run('(function(){var r=__r.getBoundingClientRect();return [r.left+80,r.top+r.height/2]})()'); await p.touch('touchStart', [b]); await wait(90); await p.touch('touchEnd', []); await wait(260);
      const c = await p.run('window.__r.isConnected?getComputedStyle(window.__r).backgroundColor:"없어짐"'); ok(/없어짐|rgba\(0, 0, 0, 0\)|255, 255, 255/.test(c), '손을 뗀 뒤 줄의 색 ' + c); for (const k of ['/walk', '/route', '/transit', '/drive']) p.world.slow.delete(k); await wait(3000); await p.calm();
    }],
  ]);
}

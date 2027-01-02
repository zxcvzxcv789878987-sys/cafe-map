// 위치 공유와 채팅. 사용자가 찾았던 버그를 한 줄씩. 친구가 하는 일은 자료실에 바로 써서 흉내 낸다
import { ok, same, near, route, search, sharing, chat, appKb, seen, see, poly, G, wait, 사람 } from '../틀/손.mjs';
const { ME, PAL, PAL2, SPOT, phone, people } = 사람;
const KEY = 'examplekey000001', hour = 36e5;
const open = async (p, chatting) => { await p.tap('.frmapbtn'); await p.sees('위치 공유 중', { in: '#xinfo' }); if (chatting) { await p.tap(/^채팅/, { in: '#xinfo' }); await p.sees({ css: '#xinfo .chls' }); await p.calm(); } };
const lg = (p, k, v) => p.world.db.set('v2/lg/' + G + '/' + k, v);
const now = (p) => p.net.clock.now();
const clock = (t) => { const d = new Date(t + 9 * hour), h = d.getUTCHours(); return (h < 12 ? '오전 ' : '오후 ') + (h % 12 || 12) + ':' + String(d.getUTCMinutes()).padStart(2, '0'); };
export default function (add) {
  add('위치 공유 창', { phone: phone(ME), seed: (db, now) => { people(db, now, ME, PAL, PAL2); sharing(db, now, ME, PAL, { at: [127.0290, 37.4990] }); }, 전체: true }, [
    ['B853', '연장하면 떠 있는 창의 끝나는 시각이 그 자리에서 바뀌고 창이 그대로', async (p) => {
      await open(p); const a = await p.text('#xinfo .frerow'); await p.tap('.frerow', { in: '#xinfo' }); await p.look(); await p.tap('연장하기'); await p.sees('위치 공유 중', { in: '#xinfo', what: '연장하니 위치 공유 창이 닫힘' }); await p.until((a) => document.querySelector('#xinfo .frerow').innerText.replace(/\s+/g, ' ').trim() !== a, 3000, '창의 끝나는 시각이 그대로 ' + a, a); await p.look();
      const b = await p.text('#xinfo .frerow'); lg(p, 'e', p.world.db.get('v2/lg/' + G + '/e') + 2 * hour); await p.until((a) => document.querySelector('#xinfo .frerow').innerText.replace(/\s+/g, ' ').trim() !== a, 8000, '친구가 연장해도 창의 시각이 그대로 ' + b, b);
      lg(p, 'd', { a: 37.3950, o: 127.1112, n: '판교역', u: PAL.u, t: now(p) }); await p.sees('판교역', { in: '#xinfo .frshare, #xinfo', ms: 8000, what: '친구가 약속 장소를 정해도 창에 안 보임' }); await p.look(); lg(p, 'd', null);
    }],
    ['B644 B648', '창이 떠 있어도 친구가 참여하면 6초 안에 창 위로 알림이 보임', async (p) => {
      await open(p); lg(p, 'm/' + PAL2.u, KEY); p.world.db.set('v2/lgc/' + PAL2.u, G); p.world.db.set('v2/lgm/' + PAL2.u + '/' + G, now(p) + hour); await p.sees('들깨 님이 위치 공유에 참여했어요', { ms: 8000 }); ok(await seen(p, '#toast'), '알림이 창 뒤에 깔림'); lg(p, 'm/' + PAL2.u, null); await wait(300);
    }],
    ['B1290', '위치 공유 중에도 브랜드를 검색해 누르면 지도에 지점이 찍힘', async (p) => {
      await p.go(''); await p.run('document.querySelector("#navHome").click()'); await wait(2300); await p.calm(3000, 1); await search(p, '스타벅스'); await p.tap({ css: '#panel .chrow' }, { ms: 8000 }); await p.sees(/^스타벅스/, { in: '#panel .head, #panel' }); await wait(2500); await p.calm(3000, 1); await p.run('cafeMap.jumpTo({zoom:12.5})'); await wait(1500);
      const r = await p.run(() => {
        const C = CAFES, d = document.getElementById('dots'), g = d.getContext('2d'), R = d.getBoundingClientRect(), M = cafeMap.getContainer().getBoundingClientRect(), k = d.width / R.width, top = document.getElementById('panel').getBoundingClientRect().top, o = [0, 0];
        for (let i = 0; i < C.name.length; i++) { if (C.name[i].indexOf('스타벅스') !== 0) continue; const q = cafeMap.project([C.lng[i] / 1e5, C.lat[i] / 1e5]), x = q.x + M.left, y = q.y + M.top; if (x < 12 || x > innerWidth - 12 || y < 120 || y > top - 12) continue; o[0]++; const a = g.getImageData(Math.round((x - R.left) * k) - 4, Math.round((y - R.top) * k) - 4, 9, 9).data; for (let j = 3; j < a.length; j += 4) if (a[j] > 60) { o[1]++; break; } }
        return o; }); ok(r[0] >= 1 && r[1] >= Math.ceil(r[0] * .7), '보이는 자리의 지점 ' + r[0] + '곳 가운데 점이 찍힌 곳 ' + r[1]); await p.look();
    }, { 길이: 40000 }],
    ['B615', '위치 공유 버튼이 지도 버튼들과 겹치지 않음', async (p) => { await p.sees({ css: '.frmapbtn' }); await p.look(); const a = await p.rect('.frmapbtn'), b = await p.rect('#locate'); ok(a.b <= b.y || a.y >= b.b, '내 위치 버튼과 겹침 ' + a.y + '~' + a.b + ', ' + b.y + '~' + b.b); await p.drag(188, 400, 120, 360, 200); await p.calm(1500, 1); same(await p.run('document.querySelectorAll(".frmapbtn").length'), 1, '위치 공유 버튼 수'); await p.look(); }],
    ['B337 B424', '5분 넘게 안 바뀐 친구는 지도에서 회색', async (p) => { const 옛 = now(p) - 6 * 6e4; p.world.db.set('v2/lgl/' + G + '/' + PAL.u + '/t', 옛); await p.run((u, t) => { for (const k of Object.keys(localStorage)) { let c; try { c = JSON.parse(localStorage[k]); } catch (e) { continue; } if (c && c.loc && c.loc[u]) { c.loc[u].t = t; localStorage[k] = JSON.stringify(c); } } }, PAL.u, 옛); await p.go(''); await p.sees({ css: '.frmk.old .frme' }, { ms: 24000, what: '오래된 친구 위치가 회색이 아님' });   // 앱에 들어온 뒤 15초는 넣어 둔 위치라 회색으로 하지 않는다. 기기에 넣어 둔 위치의 시각도 같이 되돌린다. 더 새 위치는 지키기 때문(B1333)
      p.world.db.set('v2/lgl/' + G + '/' + PAL.u + '/t', now(p)); }],
    ['B627', '맡은 기기가 2분 넘게 안 보냈으면 다른 기기에서 보내고 있다고 하지 않음', async (p) => { p.world.db.set('v2/lgl/' + G + '/' + ME.u, { a: 37.4979, o: 127.0276, t: now(p) - 4 * 6e4, d: 'other-device-1' }); await p.go(''); await open(p); await wait(1500); ok(!await p.has(/다른 기기에서/, '#xinfo'), '다른 기기에서 보내고 있다고 나옴'); }],
  ]);
  add('위치 공유 초대', { phone: phone(ME), seed: (db, now) => { people(db, now, ME, PAL); sharing(db, now, PAL, PAL2, { at: [127.0290, 37.4990] }); }, 전체: true }, [
    ['B534', '친구 목록 맨 아래 사람의 점 셋 메뉴가 잘리지 않음', async (p) => { await p.go(''); await p.tap('[data-tab=route]'); await p.tap('위치 공유', { in: '#panel' }); await p.calm(); const n = await p.run('document.querySelectorAll("#xinfo .frkb").length'); ok(n, '점 셋 버튼이 없음'); await p.tap({ css: '#xinfo .frkb' }, { nth: n - 1 }); await p.sees({ css: '.frmenu' }); await p.look(); ok(await seen(p, '.frmenu'), '메뉴가 창에 갇혀 잘림'); await p.home(); }],
    ['B571 B649', '초대장 링크로 들어오면 바텀 시트 하나만 뜨고 참여할 수 있음', async (p) => {
      await p.go('?lj=' + G + '.' + KEY); await p.sees({ css: '.frmapsh .frshp' }, { ms: 8000 }); let m = 0; for (let k = 0; k < 12; k++) { m = Math.max(m, await p.run('document.querySelectorAll("#fral").length')); await wait(300); } same(m, 0, '시트 뒤에 겹친 창 수'); same(await p.run('document.querySelectorAll(".frmapsh").length'), 1, '초대장 시트 수'); await p.look(); await p.tap('수락하기'); await p.gone({ css: '.frmapsh' }, { ms: 6000 }); await p.look();
    }],
  ]);
  add('위치 공유에 올리는 길', { phone: phone(ME, SPOT.판교, { store: { 'cafemap.rtLast': 'walk', ['cafemap.lgDev.' + ME.u]: { [G]: 1 } } }), seed: (db, now) => { people(db, now, ME, PAL); sharing(db, now, ME, PAL, { at: [127.03, 37.5] }); }, 전체: true }, [
    ['B679 B590 B759 B833', '남긴 길은 바로 친구에게 가고, 지우면 끊겼다 이어져도 없어짐', async (p) => {
      const mine = () => p.world.db.get('v2/lgr/' + G + '/' + ME.u), till = async (f, ms, why) => { const t = Date.now(); while (Date.now() - t < ms) { if (f()) return; await wait(100); } throw new Error(why); };
      await route(p, '강남역', '도보'); await p.tapAt(188, 250); await p.tap('이 길로 가기'); await till(mine, 6000, '남긴 길이 6초가 지나도 그룹에 없음'); await p.sees({ css: '.rtkc' }); p.world.slow.set('/v2/lgr', 4000); await p.tap({ css: '.rtkc .sub' }); await wait(400); p.world.slow.delete('/v2/lgr'); await till(() => !mine(), 12000, '길을 지웠는데 친구에게 남음');
    }],
  ]);
  // B1222 B1223 (지도에 도로가 있어야 선이 차선에 붙는다) 같은 버스로 같은 곳에 가는 친구. 내 폰이 올린 길을 그대로 친구의 길로 넣어, 받은 길을 그린 선이 내 길을 그린 선과 겹치는지 잰다
  const 큰길 = [[127.02814, 37.4965], [127.02814, 37.48911], [127.0338, 37.48911]], 버스선 = 큰길.slice(1).flatMap((b, i) => Array.from({ length: 12 }, (_, k) => [큰길[i][0] + (b[0] - 큰길[i][0]) * k / 12, 큰길[i][1] + (b[1] - 큰길[i][1]) * k / 12])).concat([큰길[2]]);
  const 버스답 = () => ({ r: [{ t: 900, d: 1500, x: 0, f: 1500, k: 'BUS', o: 0, s: [{ m: 'W', sec: 120, d: 100, p: [[127.0276, 37.4979], [127.0280, 37.4970], 큰길[0]] }, { m: 'B', sec: 600, d: 1300, p: 버스선, n: ['146'], v: ['간선'], a: '예시 앞', b: '예시 뒤', c: 3, ns: ['예시 앞', '1', '2', '예시 뒤'] }, { m: 'W', sec: 60, d: 60, p: [큰길[2], [127.0340, 37.4853], [127.0341, 37.4851]] }] }], st: 'OK', src: 'kakao' });
  const 차이 = (p) => p.run(() => { const g = (id) => { const s = cafeMap.getSource(id); return s ? s.serialize().data.features : []; }, X = (q) => [q[0] * 88300, q[1] * 110540], A = g('transit').map((f) => f.geometry.coordinates.map(X))[0], B = g('frrt').map((f) => f.geometry.coordinates.map(X))[0]; if (!A || !B) return null;
    const D = [], b = cafeMap.getBounds(); for (let i = 1; i < A.length; i++) { const n = Math.ceil(Math.hypot(A[i][0] - A[i - 1][0], A[i][1] - A[i - 1][1]) / 8); for (let k = 0; k < n; k++) { const q = [0, 1].map((j) => A[i - 1][j] + (A[i][j] - A[i - 1][j]) * k / n); if (!b.contains([q[0] / 88300, q[1] / 110540])) continue; let m = 1e9; for (let j = 1; j < B.length; j++) { const x = B[j - 1], v = [B[j][0] - x[0], B[j][1] - x[1]], l = v[0] * v[0] + v[1] * v[1], t = l ? Math.max(0, Math.min(1, ((q[0] - x[0]) * v[0] + (q[1] - x[1]) * v[1]) / l)) : 0; m = Math.min(m, Math.hypot(x[0] + v[0] * t - q[0], x[1] + v[1] * t - q[1])); } D.push(m); } } D.sort((x, y) => x - y); return { 잰곳: D.length, 가운데값: +D[D.length >> 1].toFixed(1), 가장큰값: +D[D.length - 1].toFixed(1) }; });
  const 도착수 = (p) => p.run(() => { const s = cafeMap.getSource('frrt-end'); return s ? document.querySelectorAll('.frendpin').length : -1; });   // B1241 친구의 도착도 빨간 핀이다
  const 도착글자 = (p) => p.run(() => { const s = cafeMap.getSource('frrt-end'); return s ? s.serialize().data.features.filter((f) => /도착/.test(f.properties.im)).length : -1; });
  const 될때 = async (f, ms, why) => { const t = Date.now(); let v; while (Date.now() - t < ms) { v = await f(); if (v) return v; await wait(200); } throw new Error(why); };
  add('친구가 먼저 길을 찾을 때', { phone: phone(ME, SPOT.강남, { store: { 'cafemap.rtLast': '"transit"', ['cafemap.lgDev.' + ME.u]: { [G]: 1 } } }), seed: (db, now) => { people(db, now, ME, PAL); sharing(db, now, ME, PAL, { at: [127.0276, 37.4979] }); }, 전체: true }, [
    ['B1241', '친구가 먼저 길을 찾아도, 뒤에 내가 같은 곳으로 길을 찾거나 닫아도 도착지는 빨간 핀 하나임', async (p) => {
      const lgr = 'v2/lgr/' + G + '/', db = p.world.db, 핀 = () => p.run(() => [...document.querySelectorAll('.rtpin.en')].filter((e) => getComputedStyle(e).visibility !== 'hidden').length), 본 = async (말) => { await see(p, 127.0341, 37.4853, 16.5); await wait(500); same(await 핀(), 1, 말 + ' 도착 핀 수'); same(await 도착글자(p), 0, 말 + ' 도착 글자 수'); await p.look(); };
      p.answer('/transit', 버스답);
      try {
        await route(p, '양재역'); await p.tap('.trrow'); await p.calm(1500); const 길 = await 될때(() => db.get(lgr + ME.u), 9000, '내 길이 그룹에 올라가지 않음');
        await p.home(); if (await p.has({ css: '.rtkc .sub' })) await p.tap({ css: '.rtkc .sub' }); await wait(1200); db.set(lgr + ME.u, null); db.set(lgr + PAL.u, { ...길, t: now(p) }); await p.go('');
        await 될때(async () => await 도착수(p) === 1, 25000, '친구 길의 도착 핀이 없음'); await 본('친구만 길을 찾았을 때');
        await route(p, '양재역'); await p.tap('.trrow'); await p.calm(2000); await 본('나도 길을 찾은 뒤');
      } finally { p.world.answers.delete('/transit'); }
    }, { 길이: 90000 }],
  ]);
  for (const [기기, 폰, 테마] of [['폰', {}, 'light'], ['어두운 모드의 폰', {}, 'dark'], ['태블릿', { w: 800, h: 1180 }, 'light'], ['컴퓨터', { phone: 'pc', w: 1280, h: 800 }, 'light']]) add('같은 버스를 타는 친구의 길, ' + 기기, { phone: { ...phone(ME, SPOT.강남, { store: { 'cafemap.theme': JSON.stringify(테마), 'cafemap.rtLast': '"transit"', ['cafemap.lgDev.' + ME.u]: { [G]: 1 } } }), ...폰 }, seed: (db, now, w) => { w.roads = 1; people(db, now, ME, PAL, PAL2); sharing(db, now, ME, PAL, { at: [127.0276, 37.4979] }); }, 전체: true }, [
    ['B1222 B1223', 기기 + '에서 같은 버스를 타는 친구의 길이 내 길과 같은 자리에 그려지고, 도착지가 같으면 도착이라는 글자를 또 쓰지 않음', async (p) => {
      const lgr = 'v2/lgr/' + G + '/', db = p.world.db; p.answer('/transit', 버스답);
      try {
        await route(p, '양재역'); await p.tap('.trrow'); await p.calm(1500); const 내길 = await 될때(() => db.get(lgr + ME.u), 9000, '내 길이 그룹에 올라가지 않음');
        db.set(lgr + PAL.u, { ...내길, t: now(p) }); await p.leave(); await p.enter(); await 될때(() => p.run('!!cafeMap.getSource("frrt")'), 25000, '친구 길이 그려지지 않음');
        await see(p, 127.0290, 37.4899, 16.5); const v = await 차이(p), t = JSON.stringify(v); await p.look(); ok(v && v.잰곳 > 20, '길을 재지 못함 ' + t); ok(v.가운데값 <= 1.5 && v.가장큰값 <= 4, '친구 길이 내 길에서 벗어남(m) ' + t);
        await see(p, 127.0341, 37.4853, 16.5); await p.look(); same(await 도착수(p), 0, '내 도착지와 같은 친구의 도착 글자 수');
        db.set('v2/lg/' + G + '/m/' + PAL2.u, KEY); db.set(lgr + PAL2.u, { ...내길, a: 37.4880, o: 127.0390, n: '예시 다른 곳', p: poly([[127.0312, 37.4909], [127.0390, 37.4880]]), x: 'T,600', m: 'w', t: now(p) }); await p.leave(); await p.enter(); await 될때(async () => await 도착수(p) === 1, 25000, '다른 곳으로 가는 친구의 도착 글자가 없음');
        db.set(lgr + PAL2.u, { ...내길, t: now(p) }); await p.leave(); await p.enter(); await 될때(async () => await 도착수(p) === 0, 25000, '셋이 같은 곳에 가는데 도착 글자가 또 나옴');
        await p.go(''); await 될때(() => p.run('!!cafeMap.getSource("frrt")'), 25000, '다시 들어온 뒤 친구 길이 없음'); await p.run('(typeof cafeMap.getSource("walk"))'); if (!await p.run('!!cafeMap.getSource("walk")')) { await see(p, 127.0341, 37.4853, 16.5); same(await 도착수(p), 1, '나는 길을 띄우지 않고 친구 둘이 같은 곳에 갈 때 도착 핀 수'); same(await 도착글자(p), 0, '핀이 아니라 글자로 그린 도착의 수'); }
      } finally { p.world.answers.delete('/transit'); }
    }, { 길이: 90000 }],
  ]);
  // B1224 내 폰에서 띄운 길을 내 컴퓨터에서 본다. 폰이 올린 길과 위치는 자료실에 바로 넣는다
  for (const [기기, 폰] of [['컴퓨터', { phone: 'pc', w: 1280, h: 800 }], ['다른 폰', {}]]) add('내 다른 기기에서 띄운 길, ' + 기기, { phone: { ...phone(ME, SPOT.판교), ...폰 }, seed: (db, now) => { people(db, now, ME, PAL); sharing(db, now, PAL, ME, { at: [127.0290, 37.4990], way: [[127.0290, 37.4990], [127.0310, 37.4950], [127.0341, 37.4851]] }); db.set('v2/lgl/' + G + '/' + ME.u + '/d', 'other-device-1'); }, 전체: true }, [
    ['B1224', 기기 + '에서 내 폰의 길이 보이고, 여기서 다른 길을 찾는 동안에는 그 길만 보이고, 닫아도 폰의 길이 지워지지 않음', async (p) => {
      const lgr = 'v2/lgr/' + G + '/' + ME.u, 길 = () => p.run(() => { const s = cafeMap.getSource('frrt'); return s ? s.serialize().data.features.length : 0; }); ok(p.world.db.get(lgr), '넣어 둔 길이 없음');
      await 될때(async () => await 길() === 1, 25000, '내 폰에서 띄운 길이 보이지 않음'); await see(p, 127.0310, 37.4930, 14.5); await p.look(); same(await 도착수(p), 1, '내 폰 길의 도착 글자 수');
      await route(p, '강남역', '도보'); await 될때(async () => await 길() === 0, 9000, '여기서 찾은 길과 폰의 길이 같이 그려짐'); await p.home(); if (await p.run('!!cafeMap.getSource("walk")')) await p.tap({ css: '.rtkc .sub' }); await wait(6000); ok(p.world.db.get(lgr), '여기서 길을 닫았더니 폰에서 띄운 길이 서버에서 지워짐'); await 될때(async () => await 길() === 1, 25000, '길을 닫은 뒤 폰의 길이 다시 보이지 않음'); p.world.db.set(lgr, null); await 될때(async () => await 길() === 0, 25000, '폰에서 길을 껐는데 여기에 남음');
    }, { 길이: 90000 }],
  ]);
  // B1223 카페 카드에서 찾은 길도 길찾기에서 고른 곳처럼 빨간 도착 핀 하나
  for (const [기기, 폰, 색] of [['폰', {}], ['어두운 모드의 폰', {}, '"dark"'], ['태블릿', { w: 800, h: 1180 }], ['컴퓨터', { phone: 'pc', w: 1280, h: 800 }]]) add('카페로 가는 길의 도착 핀, ' + 기기, { phone: { ...phone(ME, SPOT.판교, 색 ? { store: { 'cafemap.theme': 색 } } : {}), ...폰 }, seed: (db, now) => people(db, now, ME), 전체: true }, [
    ['B1223', 기기 + '에서 카페로 가는 길은 걷기, 대중교통, 자동차 모두 카페 자리에 도착 핀이 하나 서고, 누르면 그 카페가 열림', async (p) => {
      await search(p, '스타벅스 판교', /^스타벅스 판교[^]*평/); await p.calm(1500); await p.tap('도착', { in: '#panel' }); await p.calm(3000);
      for (const m of ['도보', '자동차', '대중교통']) {
        await p.tap(m, { in: '.rtseg' }); await p.calm(3000, 1); await wait(700); if (m === '대중교통' && await p.run('!!document.querySelector(".trrow")')) { await p.tap('.trrow'); await p.calm(2500, 1); } await p.look();
        const v = await p.run(() => [].filter.call(document.querySelectorAll('.rtpin.en'), (e) => getComputedStyle(e).visibility !== 'hidden').map((e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.bottom, e.parentNode.getAttribute('aria-label')]; })); same(v.length, 1, m + ' 길의 도착 핀 수'); ok(/^스타벅스 .*카페 보기$/.test(v[0][2]), m + ' 길의 핀 이름이 ' + v[0][2]);
      }
      await p.tap({ css: '.nearpin' }); await p.calm(2000); await p.sees('카카오맵 보기', { in: '#panel', ms: 6000, what: '도착 핀을 눌러도 카페가 열리지 않음' });
    }, { 길이: 90000 }],
  ]);
  add('채팅', { phone: phone(ME), seed: (db, now) => { people(db, now, ME, PAL); sharing(db, now, ME, PAL, { at: [127.0290, 37.4990] }); for (let k = 0; k < 24; k++) chat(db, now - 4e5, k % 3 ? PAL : ME, '앞 이야기 ' + k, k * 1000); }, 전체: true }, [
    ['B841', '채팅 알림으로 새로 들어오면 채팅방이 바로 열림', async (p) => { p.world.slow.set('/v2/lgt', 900); await p.go('?nt=chat&nid=' + G, { fly: false }); await p.sees({ css: '#xinfo .chpg' }, { ms: 9000, what: '채팅방이 열리지 않음' }); ok(!await p.has('아직 주고받은 메시지가 없어요'), '받는 동안 메시지가 없다고 나옴'); p.world.slow.delete('/v2/lgt'); await p.sees('앞 이야기 23', { in: '#xinfo .chls', ms: 6000 }); await p.look(); await p.home(); }],
    ['B753', '시계가 느린 친구의 말이 늦게 와도 보임', async (p) => { await open(p, 1); chat(p.world.db, now(p), PAL, '제때 온 말'); await p.sees('제때 온 말', { in: '#xinfo .chls', ms: 7000 }); chat(p.world.db, now(p) - 8000, PAL, '늦게 온 말'); p.world.db.set('v2/lgs/' + G + '/' + PAL.u, now(p).toString(36) + 'zzzzzz'); await p.sees('늦게 온 말', { in: '#xinfo .chls', ms: 7000 }); await p.look(); }],
    ['B813', '보낸 풍선이 제자리 위로 튀지 않고 앞 풍선을 덮지 않음', async (p) => {
      await open(p, 1); await p.type('여러 줄이 되도록 조금 길게 쓴 말입니다. 풍선이 입력창에서 올라와 제자리에 앉아야 합니다. 한 줄 더 적습니다.', '#xinfo .chin input');
      await p.film('(function(){var L=document.querySelector("#xinfo .chls"),b=document.querySelector("#xinfo .chflb .chb, #xinfo .chflb > *"),r=L.querySelectorAll(".chm"),q=r[r.length-2],c=q&&q.querySelector(".chb")||q;return [L.clientWidth,b?Math.round(b.getBoundingClientRect().top):null,c?Math.round(c.getBoundingClientRect().bottom):null]})()');
      await p.run('(function(){window.__fly=0;new MutationObserver(function(l){l.forEach(function(x){window.__fly+=x.addedNodes.length})}).observe(document.querySelector("#xinfo .chflb"),{childList:true})})()'); await p.tap('보내기', { in: '#xinfo', calm: 0 }); await wait(900); const l = (await p.run('(window.__film.on=0,window.__film.l)')).map((x) => x[1]).filter(Boolean); same(new Set(l.map((x) => x[0])).size, 1, '보내는 동안 채팅 칸 너비의 가짓수'); const f = l.filter((x) => x[1] !== null); ok(await p.run('window.__fly'), '보낸 풍선이 날아가지 않고 바로 나타남'); if (f.length < 3) return void console.log('     B813: 컴퓨터가 느려 0.9초에 ' + l.length + '장면만 찍힘. 튀는지는 못 봄'); const end = await p.run('(function(){var r=document.querySelectorAll("#xinfo .chls .chm"),e=r[r.length-1].querySelector(".chx");return Math.round(e.getBoundingClientRect().top)})()'); ok(Math.min(...f.map((x) => x[1])) >= end - 1.5, '제자리보다 ' + (end - Math.min(...f.map((x) => x[1]))) + 'px 위로 튐'); await p.look();
    }],
    ['B537', '보내기를 서버가 막으면 이유를 알리고 쓴 글이 남음', async (p) => { await open(p, 1); p.world.slow.set('/v2/lgt', 'deny'); await p.type('못 갈 말', '#xinfo .chin input'); await p.tap('보내기', { in: '#xinfo', calm: 0 }); await p.sees(/보내지 못했어요. 위치 공유가 이미 끝났을 수 있어요/, { ms: 6000 }); same(await p.run('document.querySelector("#xinfo .chin input").value'), '못 갈 말', '못 보낸 글이 입력창에 남음'); p.world.slow.delete('/v2/lgt'); p.errs.length = 0; }],
    ['B796 B620', '안드로이드 앱에서 자판이 올라오면 입력창이 자판 바로 위', async (p) => {
      await open(p, 1); await p.run('document.querySelector("#xinfo .chin input").focus({preventScroll:true})'); await appKb(p, 291); let b = await p.rect('#xinfo .chin'); near(812 - 291 - b.b, 8, 3, '자판과 입력창 사이'); await p.sees('앞 이야기 23', { in: '#xinfo .chls' }); await appKb(p, 0); b = await p.rect('#xinfo .chin'); ok(812 - b.b < 40, '자판을 내려도 입력창이 떠 있음 ' + (812 - b.b));
      await p.back1(/나가기/); await p.tap(/^채팅/, { in: '#xinfo' }); await p.run('document.querySelector("#xinfo .chin input").focus({preventScroll:true})'); await appKb(p, 291); await wait(3300); b = await p.rect('#xinfo .chin'); near(812 - 291 - b.b, 8, 3, '닫고 바로 다시 연 채팅의 자판과 입력창 사이'); await appKb(p, 0);
    }],
  ]);
  add('아이폰 채팅', { phone: { ...phone(ME), phone: 'iphone', h: 844, w: 390, inset: [47, 34] }, seed: (db, now) => { people(db, now, ME, PAL); sharing(db, now, ME, PAL, { at: [127.0290, 37.4990] }); for (let k = 0; k < 24; k++) chat(db, now - 4e5, PAL, '앞 이야기 ' + k, k * 1000); }, 전체: true }, [
    ['B562', '아이폰에서 자판이 올라오면 채팅 입력창이 자판 바로 위', async (p) => { await open(p, 1); await p.run('document.querySelector("#xinfo .chin input").focus({preventScroll:true})'); await p.run((h) => { const v = window.visualViewport; Object.defineProperty(v, 'height', { configurable: true, get: () => h }); v.dispatchEvent(new Event('resize')); }, 508); await wait(500); const b = await p.rect('#xinfo .xbox'), c = await p.rect('#xinfo .chin'); ok(b.b > 507, '창과 자판 사이가 빔 ' + b.b); near(508 - c.b, 8, 4, '자판과 입력창 사이'); await p.sees('앞 이야기 23', { in: '#xinfo .chls' }); }],
  ]);
}

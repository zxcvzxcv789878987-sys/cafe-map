// 검색 결과의 차례와 카페 카드. 사용자가 찾았던 버그를 한 줄씩
import { ok, same, near, top, openCafe, search, spotOf, see, wait, 사람 } from '../틀/손.mjs';
const { ME, PAL, SPOT, phone, people } = 사람;
// 카카오가 줄 장소를 더 넣는다: [이름, 경도, 위도, 갈래]
const more = (p, l) => p.run((l) => { window.__kakaoMore = l.map((x, i) => ({ id: '8000000' + i, place_name: x[0], x: String(x[1]), y: String(x[2]), address_name: '서울 강남구 예시로 ' + (i + 1), road_address_name: '서울 강남구 예시로 ' + (i + 1), category_name: x[3] || '부동산 > 빌딩', category_group_code: '', phone: '', distance: '', place_url: 'https://place.map.kakao.com/8000000' + i })); }, l);
// 검색 결과 줄들의 글
const rows = (p) => p.run(() => [].filter.call(document.querySelectorAll('#panel .row, #panel .hrow'), (e) => e.getBoundingClientRect().height > 4).map((e) => e.innerText.replace(/\s+/g, ' ').trim()));
const find = async (p, w, ms = 1200) => { await search(p, w); await wait(ms); await p.calm(1500); return rows(p); };
// 카드의 점 셋 버튼에서 공유 창까지
const share = async (p) => { await p.tap('공유', { in: '#panel' }); await p.tap('공유', { in: '#omenu' }); await p.sees({ css: '#vsheet' }); };
// B1207 지금 목록의 기준 버튼, 거리가 적힌 줄 수, 첫 줄이 지도 가운데와 내 위치에서 몇 번째로 가까운 카페인지
const 목록 = (p) => p.run(() => { const q = (s) => document.querySelector('#panel ' + s), t = (e) => e ? e.textContent.trim() : '', r = [...document.querySelectorAll('#panel .hrow')]; return { 기준: t(q('.hbaseb')), 정렬: t([...document.querySelectorAll('#panel .hsortb')].pop()), 줄: r.length, 거리: r.filter((e) => /^\d[\d.]*k?m$/.test(t(e.querySelector('.hmeta span')))).length, 첫: t(r[0] && r[0].querySelector('.name')), 가운데: cafeMap.getCenter().toArray().map((v) => +v.toFixed(5)).join() }; });
const 고름 = async (p, w) => { await p.tap({ css: '#panel .hbaseb' }); await p.tap(w, { in: '#omenu' }); await wait(500); await p.calm(1500); };
const 열기 = async (p) => { if (!p.pc) { await p.sees({ css: '#count' }); await p.tap('#count'); } await p.sees({ css: '#panel .hrow' }); await p.calm(1500); };
// 다른 자리로 옮긴 뒤 손가락으로 조금 민다. 손으로 밀어야 그 자리의 동이 골라지고 이 화면 버튼이 나온다
const 옮김 = async (p) => { await see(p, 127.0330, 37.5005, 16); const x = p.pc ? 900 : 180; await p.drag(x, 420, x - 30, 380, 200); await wait(900); await p.calm(2500); };
// 지도 중심의 점이 놓인 자리, 보이는 지도의 가운데(필터 줄 아래부터 목록 위까지), 점에서 가장 가까운 카페가 목록의 첫 줄인지
const 점 = (p) => p.run(() => { const e = document.querySelector('.hcdot'); if (!e) return null; const C = window.CAFES, r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, m = cafeMap.getContainer().getBoundingClientRect(), b = document.getElementById('panel').getBoundingClientRect(), f = document.querySelector('#panel .hrow .name').textContent, l = []; for (let i = 0; i < C.name.length; i++) { const q = cafeMap.project([C.lng[i] / 1e5, C.lat[i] / 1e5]), d = Math.hypot(q.x + m.left - x, q.y + m.top - y); if (d < 400) l.push([d, C.name[i]]); } l.sort((s, t) => s[0] - t[0]); return { x: Math.round(x), y: Math.round(y), 가운데: innerWidth < 761 ? [innerWidth / 2, Math.round((document.getElementById('chips').getBoundingClientRect().bottom + b.top) / 2)] : [Math.round((Math.max(m.left, b.right) + m.right) / 2), Math.round((m.top + m.bottom) / 2)], 순위: l.findIndex((s) => s[1] === f), 색: getComputedStyle(e.querySelector('i')).backgroundColor, 이름: getComputedStyle(e.querySelector('span')).display !== 'none' }; });
export default function (add) {
  add('목록의 기준', { phone: phone(ME, SPOT.강남), seed: (db, now) => people(db, now, ME), 전체: true }, [
    ['B1207 허용', '위치를 허용한 사람도 지도 중심과 내 위치 중심을 골라 볼 수 있음', async (p) => {
      await 옮김(p);await 열기(p); const a = await 목록(p); same(a.기준, '내 위치 중심', '처음 기준'); same(a.거리, a.줄, '거리가 적힌 줄'); await p.look();
      await 고름(p, '지도 중심'); const b = await 목록(p); same(b.기준, '지도 중심', '고른 기준'); same(b.거리, 0, '지도 중심에서 거리가 적힌 줄'); ok(a.첫 !== b.첫, '기준을 바꿔도 첫 줄이 그대로 ' + a.첫); same(b.가운데, a.가운데, '지도 가운데'); await p.look();
      await 고름(p, '내 위치 중심'); const c = await 목록(p); same([c.기준, c.첫, c.가운데].join(), [a.기준, a.첫, a.가운데].join(), '되돌린 뒤');
     
      await p.tap({ css: '#panel .hkindb' }); await p.tap('교통', { in: '#omenu' }); await p.calm(2500); ok(/\d+m/.test(await p.text('#panel .scroll')), '교통 목록에 거리가 없음'); await 고름(p, '지도 중심'); ok(!/\d+m(\s|$)/.test(await p.text('#panel .scroll')), '지도 중심의 교통 목록에 거리가 적힘');
    }, { 길이: 60000 }],
  ]);
  const 기기 = { 폰: phone(ME, SPOT.강남), 태블릿: { ...phone(ME, SPOT.강남), w: 820, h: 1180 }, 컴퓨터: { ...phone(ME, SPOT.강남), phone: 'pc', w: 1366, h: 768 } };
  for (const nm of ['폰', '태블릿', '컴퓨터']) add(nm + '의 지도 중심', { phone: 기기[nm], seed: (db, now) => people(db, now, ME), 전체: true }, [
    ['B1207 점 ' + nm, nm + '에서 지도 중심을 고르면 보이는 지도의 가운데에 점이 있고, 그 점에서 가까운 카페부터 나오고, 점을 누르면 이름이 나옴', async (p) => {
      await 옮김(p); await 열기(p); ok(!await 점(p), '내 위치 중심인데 점이 있음'); await 고름(p, '지도 중심'); const a = await 점(p); ok(a, '점이 없음'); near(a.x, a.가운데[0], 3, '점의 가로'); near(a.y, a.가운데[1], 3, '점의 세로'); ok(a.순위 >= 0 && a.순위 < 2, '첫 줄이 점에서 ' + a.순위 + '번째로 가까움'); same(a.이름, false, '누르기 전에 이름이 보임'); await p.look();
      const 색 = await p.run('document.body.style.getPropertyValue("--mec")'); await p.run('document.body.style.setProperty("--mec","#1D6FE0")'); same((await 점(p)).색, 'rgb(29, 111, 224)', '내 위치 색을 바꾼 뒤 점의 색'); await p.run((c) => document.body.style.setProperty('--mec', c), 색);
      same(await p.run(() => { const b = document.body, s = document.querySelector('.hcdot span'), had = b.classList.contains('mecd'), r = [false, true].map((d) => { b.classList.toggle('mecd', d); return getComputedStyle(s).color; }); b.classList.toggle('mecd', had); return r.join(' '); }), 'rgb(20, 23, 28) rgb(255, 255, 255)', '밝은 색과 진한 색에서 이름의 글씨 색');
      await p.tap({ css: '.hcdot' }); await wait(350); const b = await 점(p); ok(b && b.이름, '점을 눌러도 이름이 안 나옴'); same(await 목록(p).then((l) => l.기준), '지도 중심', '점을 누른 뒤'); await wait(3000); ok(!(await 점(p)).이름, '이름이 사라지지 않음');
      const c0 = (await 목록(p)).가운데; await p.drag(a.x, a.y, a.x - 90, a.y + 60, 220); await wait(900); await p.calm(1500); const c = await 점(p); ok((await 목록(p)).가운데 !== c0, '점에서 시작해 밀면 지도가 안 움직임'); same([c.x, c.y, c.이름].join(), [a.x, a.y, false].join(), '지도를 민 뒤의 점'); ok(c.순위 >= 0 && c.순위 < 2, '지도를 민 뒤 첫 줄이 점에서 ' + c.순위 + '번째로 가까움');
      await 고름(p, '내 위치 중심'); ok(!await 점(p), '내 위치 중심으로 바꿔도 점이 남음'); if (p.pc) return; await 고름(p, '지도 중심'); await p.home(); ok(!await 점(p), '목록을 닫아도 점이 남음');
    }, { 길이: 60000 }],
  ]);
  const 막힘 = () => { const o = phone(ME, SPOT.강남); o.geo = { mode: 'deny', at: SPOT.강남, acc: 12 }; delete o.store['cafemap.lastMe']; return o; };
  add('위치를 허용하지 않은 사람의 목록', { phone: 막힘(), seed: (db, now) => people(db, now, ME), 전체: true }, [
    ['B1207 막힘', '위치 없이 보던 목록에서 내 위치 중심을 고르면 위치를 묻고, 허용하면 지도는 그대로 두고 내 위치에서 가까운 순으로 바뀜', async (p) => {
      await p.go('', { fly: false }); await 옮김(p); await 열기(p); const a = await 목록(p); same(a.기준, '지도 중심', '위치를 모를 때 기준'); same(a.거리, 0, '거리가 적힌 줄');
      await 고름(p, '내 위치 중심'); await p.sees('위치가 막혀 있어요', { in: '#xinfo' }); await p.sees('내 위치 중심으로 보려면', { in: '#xinfo' }); await p.look(); await p.tap('확인', { in: '#xinfo' }); same((await 목록(p)).기준, '지도 중심', '막힌 채일 때');
      await p.run('window.__geo.mode="ok"'); await 고름(p, '내 위치 중심'); await wait(800); const b = await 목록(p); same(b.기준, '내 위치 중심', '허용한 뒤 기준'); same(b.거리, b.줄, '허용한 뒤 거리가 적힌 줄'); same(b.가운데, a.가운데, '지도 가운데');
    }, { 길이: 60000 }],
  ]);
  add('검색 결과', { phone: phone(ME), seed: (db, now) => people(db, now, ME, PAL), 전체: true }, [
    ['B616', '가게 이름으로 찾으면 카페가, 역 이름으로 찾으면 역이 맨 위', async (p) => {
      for (const w of ['스타벅스', '메가커피']) { const l = await find(p, w); ok(l.length && !/승강장|정류장/.test(l[0]), w + '의 첫 줄이 카페가 아님: ' + l[0]); await p.home(); }
      const l = await find(p, '강남역'); ok(/^강남역.*(신분당|2호선)/.test(l[0]), '강남역의 첫 줄이 역이 아님: ' + l[0]);
    }],
    ['A36 B472', '서울역은 역 한 줄만 맨 위에 나옴', async (p) => {
      const l = await find(p, '서울역'); ok(/^서울역.*(호선|KTX|공항)/.test(l[0]), '첫 줄이 서울역이 아님: ' + l[0]); same(l.filter((x) => /기차역/.test(x)).length, 0, '카카오가 준 서울역 줄');
      await p.home(); const t = await find(p, '택시'); ok(t.some((x) => /승강장/.test(x)), '택시를 쳐도 승강장이 없음: ' + t.slice(0, 4).join(' / '));
    }],
    ['B214', '운정을 치면 운정역과 운정중앙역이 사라지지 않음', async (p) => { const l = await find(p, '운정', 3500); ok(l.some((x) => /^운정중앙역/.test(x)), '운정중앙역이 없음: ' + l.slice(0, 5).join(' / ')); ok(l.some((x) => /^운정역/.test(x)), '운정역이 없음: ' + l.slice(0, 5).join(' / ')); }],
    ['B501', '같은 정류장은 한 줄만 나옴', async (p) => { const l = await find(p, '공숙입구', 2500); same(l.filter((x) => /43490/.test(x)).length, 1, '정류장 번호 43490인 줄'); }],
    ['B160 B36', '우리 카페는 장소에 또 나오지 않고, 장소는 받은 차례대로', async (p) => {
      const nm = await openCafe(p), at = await spotOf(p, nm); await p.home(); await more(p, [[nm, at[0], at[1], '음식점 > 간식 > 제과,베이커리'], ['예시 상가 멀리', 127.09, 37.52], ['예시 상가 가까이', 127.0277, 37.4980]]);
      const l = await find(p, nm); same(l.filter((x) => x.replace(/\s/g, '').startsWith(nm.replace(/\s/g, '')) && /베이커리/.test(x)).length, 0, '카카오가 준 같은 가게 줄'); await p.home();
      const m = (await find(p, '예시 상가')).filter((x) => /예시 상가/.test(x)); ok(m.length === 2 && /멀리/.test(m[0]), '받은 차례와 다름: ' + m.join(' / '));
    }],
    ['A35', '이름이 그대로인 장소는 카페보다 위에 나옴', async (p) => { await more(p, [['궐리사', 127.0453, 37.1637, '여행 > 관광,명소']]); const l = await find(p, '궐리사', 2500); ok(/^궐리사/.test(l[0]), '첫 줄이 궐리사가 아님: ' + l[0]); }],
    ['A35', '다른 동의 장소를 골라도 둘레 카페가 나오고, 닫으면 핀과 검색어가 없어짐', async (p) => {
      await search(p, '남산서울타워'); await p.tap(/관광,명소/, { in: '#panel' }); await p.calm(2000); await p.sees({ css: '#panel .hrow' }, { ms: 7000, what: '장소 둘레의 카페가 나오지 않음' }); await p.calm(1500); await p.look(); ok(await p.has({ css: '.plpin' }), '장소 핀이 없음'); await p.home(); await p.gone({ css: '.plpin' }, { ms: 2000 }).catch(() => { throw new Fail('닫아도 핀이 남음'); }); same(await p.run('document.getElementById("q").value'), '', '닫은 뒤 검색 칸');
    }],
    ['B609', '택시 승강장 창은 내용만큼만 열리고 지도 버튼과 겹치지 않음', async (p) => { const l = await find(p, '택시'); await p.tap(/승강장/, { in: '#panel' }); await p.calm(3000, 1); await p.sees({ css: '#nsheet .oshbox' }); await p.calm(1500); await p.look(); const b = await p.rect('#nsheet .oshbox'), c = await p.run('[].reduce.call(document.querySelectorAll("#nsheet .oshbox button, #nsheet .oshbox .row"),function(m,e){return Math.max(m,e.getBoundingClientRect().bottom)},0)'); near(812 - c, 0, 60, '맨 아래 버튼 밑의 빈 자리'); ok(b.h < 320, '창이 너무 높음 ' + b.h); }],
  ]);
  // B1231(사용자 2026-12-28 "유튜브 창 안에 전체화면보기 버튼 생기면 우리앱 버튼으로 전체화면버튼은 지워야하고") 유튜브 창 안의 버튼으로 커지면 전체 화면이 된 것은 그 안의 iframe이다
  const 영상들 = [['예시 가로 영상', 'watch?v=aaaaaaaaaaa'], ['예시 쇼츠 영상', 'shorts/bbbbbbbbbbb']].map(([t, u]) => ({ t, u: 'https://www.youtube.com/' + u, b: '예시 채널', d: '20261101', p: '' }));
  for (const nm of ['폰', '태블릿', '컴퓨터', '아이폰']) add(nm + '의 유튜브 전체 화면 버튼', { phone: 기기[nm] || { ...phone(ME, SPOT.강남), phone: 'iphone' }, seed: (db, now) => people(db, now, ME), 전체: true }, [
    ['B1231 ' + nm, nm + (nm === '아이폰' ? ': 유튜브 버튼을 숨기고 우리 전체 화면 버튼을 둠' : ': 가로 영상과 쇼츠 모두 유튜브 버튼만 두고, 쇼츠 창이 그 버튼이 나오는 너비임'), async (p) => {
      p.answer('/blog', (q) => (q.v === 'yt' ? { p: 영상들 } : { p: [], i: [] }));
      try {
        const 줄 = () => p.run(() => { const w = document.querySelector('#panel .obyt'), f = w && w.querySelector('iframe'), v = [...document.querySelectorAll('#panel .ytopen .obytc')].filter((e) => e.offsetWidth).map((e) => e.textContent); return { 쇼츠: !!w && w.classList.contains('sh'), 숨김: !!f && /[?&]fs=0/.test(f.src), 버튼: v.join() }; });
        await openCafe(p); if (nm === '폰' || nm === '아이폰') await p.drag(188, 440, 188, 60, 160); await p.tap('SNS', { in: '.otseg' });
        await p.tap(/예시 쇼츠 영상/, { in: '#panel' }); await p.sees({ css: '#panel .obyt.sh' }); await p.calm(1200); same(JSON.stringify(await 줄()), JSON.stringify({ 쇼츠: true, 숨김: nm === '아이폰', 버튼: nm === '아이폰' ? '전체 화면,접기' : '접기' }), '쇼츠');
        const 폭 = () => p.run(() => { const r = document.querySelector('#panel .obyt iframe').getBoundingClientRect(), q = document.querySelector('#panel .obyt').parentNode.getBoundingClientRect(); return { w: r.width, 넘침: Math.round(Math.max(0, r.right - q.right, q.left - r.left)) }; }), 재기 = async (말) => { const r = await 폭(); ok(r.w >= 240, 말 + ' 쇼츠 창이 좁아 유튜브가 전체 화면 버튼을 숨김 ' + r.w); same(r.넘침, 0, 말 + ' 쇼츠 창이 칸 밖으로 나감'); };
        await 재기(nm); await p.look(); if (nm === '폰') { await p.size(568, 320); await p.calm(900); await 재기('320 폭 폰'); await p.size(812, 375); await p.calm(900); }
        await p.tap(/예시 가로 영상/, { in: '#panel' }); await p.sees({ css: '#panel .obyt:not(.sh)' }); await p.calm(1200); same(JSON.stringify(await 줄()), JSON.stringify({ 쇼츠: false, 숨김: nm === '아이폰', 버튼: nm === '아이폰' ? '전체 화면,접기' : '접기' }), '가로 영상'); await p.look();
        if (nm === '아이폰') return;
        await p.run(() => { window.__돌림 = []; ScreenOrientation.prototype.lock = (k) => { window.__돌림.push(k); return Promise.resolve(); }; window.__창 = document.querySelector('#panel .obyt iframe'); });
        const 겹 = await p.depth(); await p.run(() => window.__창.requestFullscreen()); await wait(500); same(await p.run('document.fullscreenElement === window.__창'), true, '유튜브 창이 전체 화면'); same(await p.run('window.__돌림.join()'), nm === '폰' ? 'landscape' : '', '돌린 방향');
        if (nm === '폰') { await p.size(375, 812); await p.calm(900); }
        await p.run(() => document.exitFullscreen()); if (nm === '폰') await p.size(812, 375); await p.calm(1200);
        same(await p.run('document.querySelector("#panel .obyt iframe") === window.__창 && !document.fullscreenElement'), true, '끝낸 뒤 카드의 그 영상'); same(await p.depth(), 겹, '전체 화면을 다녀온 뒤 뒤로 갈 겹'); await p.look();
        if (nm === '태블릿') { await p.run(() => { Object.defineProperty(navigator, 'userAgent', { configurable: true, get: () => 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Safari/605.1.15' }); }); for (const n of [0, 1]) { await p.tap(/예시 가로 영상/, { in: '#panel' }); await p.calm(900); } same((await 줄()).버튼, '전체 화면,접기', '아이패드의 가로 영상'); }
        if (nm === '폰') { await p.back1(); await p.gone({ css: '#panel .obyt' }); await p.sees({ css: '#panel .otseg' }); }
      } finally { p.world.answers.delete('/blog'); }
    }, { 길이: 40000 }],
  ]);
  // 안드로이드는 폰의 전체 화면을 쓰고 뒤로도 폰이 맡아서, 앱이 직접 키우는 아이폰에서 본다
  add('아이폰의 카페 영상', { phone: { ...phone(ME), phone: 'iphone' }, seed: (db, now) => people(db, now, ME, PAL), 전체: true }, [
    ['B658 B746', '영상 전체 화면이 화면을 꽉 채우고, 돌려도 맞고, 뒤로 한 번에 카드로', async (p) => {
      await openCafe(p); await p.drag(188, 440, 188, 60, 160); await p.tap('SNS', { in: '.otseg' }); await p.tap(/예시 카페 영상/, { in: '#panel', nth: 1 }); await p.sees({ css: '#panel .obyt' }); await p.calm(1500); await p.tap('전체 화면', { in: '#panel' }); await p.calm(1500);
      const box = () => p.run(() => { const e = document.querySelector('.obyt'), r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round).join(); }); same(await box(), '0,0,375,812', '전체 화면의 자리'); await p.size(375, 812); await p.calm(1500); same(await box(), '0,0,812,375', '가로로 돌린 전체 화면의 자리'); await p.size(812, 375); await p.calm(1500); same(await box(), '0,0,375,812', '다시 세로로 돌린 자리');
      await p.back1({ css: '#panel .otseg' }); ok((await box()) !== '0,0,375,812', '뒤로 가도 전체 화면이 남음');
    }],
  ]);
  add('카페 카드', { phone: phone(ME), seed: (db, now) => people(db, now, ME, PAL), 전체: true }, [
    ['B836 B837 B715', '카드를 끝까지 넘기는 동안 탭 줄이 맨 위에 붙어 있고 카드 길이가 그대로', async (p) => {
      await openCafe(p); await p.calm(2000); await p.drag(188, 440, 188, 60, 160); await p.calm(1500);
      const r = await p.run(async () => {
        const s = document.querySelector('#panel .otstick'); let q = s; while (q && !(/auto|scroll/.test(getComputedStyle(q).overflowY) && q.scrollHeight > q.clientHeight + 4)) q = q.parentElement; if (!q) return { why: '넘길 칸이 없음' };
        const h = new Set(), over = [], tops = new Set(); q.scrollTop = 0; await new Promise((f) => setTimeout(f, 60)); const stuck = s.offsetTop;
        for (let y = 0; y <= q.scrollHeight - q.clientHeight; y += 55) { q.scrollTop = y; await new Promise((f) => requestAnimationFrame(() => requestAnimationFrame(f))); h.add(q.scrollHeight); const b = s.querySelector('.otseg').getBoundingClientRect(), top = q.getBoundingClientRect().top; if (b.top < top + 40) { tops.add(Math.round(b.top)); for (const x of [30, 100, 188, 280, 345]) { const e = document.elementFromPoint(x, b.top + b.height / 2); if (e && !s.contains(e)) over.push(e.className + ' ' + (e.innerText || '').slice(0, 12)); } } }
        return { h: [...h], over: [...new Set(over)], tops: [...tops], range: q.scrollHeight - q.clientHeight };
      });
      ok(!r.why, r.why); ok(r.range > 200, '카드가 넘겨지지 않음 ' + r.range); same(r.h.length, 1, '넘기는 동안 카드 길이의 가짓수 ' + r.h.join(',')); ok(!r.over.length, '탭 줄을 덮은 것: ' + r.over.join(', ')); ok(r.tops.length && r.tops.length <= 2, '탭 줄이 맨 위에 붙어 있지 않음 ' + r.tops.join(','));
    }],
    ['B838', '카드 맨 아래 버튼 줄의 아래 여백이 10px', async (p) => { await openCafe(p); near(812 - (await p.rect('#panel .cbar .oact')).b, 10, 3, '버튼 아래 여백'); }],
    ['B143', '카카오맵에서 보기는 앱 안에서 열림', async (p) => { await openCafe(p); await p.tap(/카카오맵 보기/, { in: '#panel' }); await p.calm(1500); same((await p.run('window.__did.open')).length, 0, '새 창을 연 횟수'); ok(await p.has({ css: 'iframe' }), '카카오맵 화면이 없음'); await p.look(); }],
    ['B1052', '카페 카드를 보기만 하면 카카오맵 화면을 받지 않고, 카카오맵 보기를 누르면 받음', async (p) => {
      await openCafe(p); await wait(3200); const 칸 = () => p.run(() => { const f = document.querySelector('#panel .dbody iframe'); return f ? f.getAttribute('src') || '' : '칸이 없음'; }); same(await 칸(), '', '카드를 3초 본 뒤 카카오맵 주소');
      await p.tap(/카카오맵 보기/, { in: '#panel' }); await p.calm(1200); ok(/^https:\/\/place\.map\.kakao\.com\/\d+/.test(await 칸()), '누른 뒤 카카오맵 주소'); ok(await p.run(() => { const f = document.querySelector('#panel .dbody iframe'), r = f.getBoundingClientRect(); return !f.hidden && r.height > 300 && !document.querySelector('#panel .dksk:not([hidden])'); }), '카카오맵 화면이 보이지 않음');
    }],
    ['B779', '카페를 카카오톡으로 공유하면 버튼이 있는 카드로 감', async (p) => { const nm = await openCafe(p); await share(p); await p.tap('카카오톡', { in: '#vsheet' }); await p.until('window.__kakaoSent&&window.__kakaoSent.length', 4000, '카카오톡으로 보내지 않음'); const o = (await p.run('window.__kakaoSent'))[0]; same(o.content.title, nm, '카드의 제목'); ok(o.buttons && o.buttons.length && /[?&]cafe=/.test(o.buttons[0].link.mobileWebUrl), '버튼이나 카페 주소가 없음'); }],
    ['B1275', '인증한 사람 창의 다른 사람 줄은 누르는 줄이 아님', async (p) => {
      const nm = await openCafe(p); await share(p); await p.tap('링크 복사', { in: '#vsheet' }); await p.until('window.__did.copy.length', 3000, '링크가 복사되지 않음'); const id = (await p.run('window.__did.copy[0]')).split('/c/')[1]; ok(id, '카페 번호를 못 찾음');
      p.world.db.set('v2/seats/' + id + '/astranger0001', { o: 1, c: 'n', t: p.net.clock.now() - 864e5 }); await p.go(''); await openCafe(p, nm); await p.drag(188, 440, 188, 60, 160); await p.tap('1명 인증', { in: '#panel' }); await p.look(); await p.sees('사용자 1', { in: '#xinfo' }); same(await p.run('document.querySelectorAll("#xinfo .xli[role=button],#xinfo .xli.tap").length'), 0, '누르는 줄'); await p.back1({ css: '#panel h1.hcopy' }); p.world.db.set('v2/seats', null);
    }],
  ]);
}

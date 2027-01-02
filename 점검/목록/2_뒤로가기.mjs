// 뒤로 가기는 한 번에 한 칸. 여러 화면에서 되풀이해 나온 버그라 화면마다 따로 본다(카드, 검색, 역, 길찾기, 채팅에서 뒤로 가는 것은 다른 파일의 줄에도 있다).
import { Fail, ok, same, near, openCafe, search, route, settings, sharing, G, wait, 사람 } from '../틀/손.mjs';
const { ME, PAL, SPOT, phone, people } = 사람;
// 한 주소에 카페가 여럿 겹친 곳(검은 점)을 가까운 곳부터. 지금 보는 동 밖의 카페는 지도에 안 나오므로 눌러서 열리는 곳을 쓴다
export const pileAt = (p) => p.run(() => { const C = window.CAFES, c = cafeMap.getCenter(), m = {}; const l = []; for (let i = 0; i < C.lng.length; i++) { const k = C.lng[i] + ',' + C.lat[i]; if (Math.abs(C.lng[i] / 1e5 - c.lng) < .05 && Math.abs(C.lat[i] / 1e5 - c.lat) < .05) m[k] = (m[k] || 0) + 1; } for (const k in m) if (m[k] > 1 && m[k] < 5) { const [x, y] = k.split(',').map((v) => v / 1e5); l.push([x, y, m[k], Math.hypot(x - c.lng, y - c.lat)]); } return l.sort((a, b) => a[3] - b[3]).slice(0, 9); });
export async function openPile(p) {
  for (const a of await pileAt(p)) { await p.run((a) => { cafeMap.jumpTo({ center: [a[0], a[1]], zoom: 17 }); }, a); await p.calm(2500, 1); await wait(120); if (await p.has({ css: '#nohere' })) continue; const q = await p.run((a) => { const z = cafeMap.project([a[0], a[1]]), m = cafeMap.getContainer().getBoundingClientRect(); return [z.x + m.left, z.y + m.top]; }, a); await p.tapAt(q[0], q[1]); await p.calm(); if (await p.has({ css: '.pile:not([inert])' })) return a; await p.home(); }
  throw new Fail('둘레의 겹친 카페를 눌러도 목록이 열리지 않음');
}
// 찜 탭에 카페 하나와 정류장 하나를 넣어 둔다
export async function 찜하기(p) {
  if (await p.run('Object.keys(JSON.parse(localStorage["cafemap.want"]||"{}")).length&&JSON.parse(localStorage["cafemap.busfav"]||"[]").length')) return;
  await openCafe(p); await p.tap('#panel .oact.ohw'); await p.home(); await search(p, '강남역', /정류장 번호/); await p.sees('지나는 버스', { in: '#nsheet' }); await p.tap('정류장 찜', { in: '#nsheet' }); await p.home();
}
const label = (p) => p.run('(document.getElementById("xinfo")||{getAttribute:function(){return ""}}).getAttribute("aria-label")');
export default function (add) {
  add('뒤로 가기: 지도와 찜', { 전체: true, phone: phone(ME), seed: (db, now) => people(db, now, ME) }, [
    ['B272', '지도 첫 화면에서 뒤로 가면 한 번 더 누르면 종료돼요', async (p) => { await p.tapAt(188, 120); await p.home(); await p.run('history.back()'); await p.sees('한 번 더 누르면 종료돼요'); await wait(2300); same(await p.depth(), 1, '2초 뒤 다시 깔린 뒤로 칸'); }],
    ['B631', '겹친 카페 목록과 꾹 누른 말풍선은 뒤로 한 번에 그것만 닫힘', async (p) => {
      const at = await openPile(p); same(await p.run('document.querySelectorAll(".pile:not([inert]) .prow").length') >= 2, true, '목록의 카페가 둘 이상'); await p.look(); await p.back1(); await p.gone({ css: '.pile' }); same(await p.top(), 'map', '목록에서 뒤로 가면');
      const e = await p.run(() => { for (let y = 200; y < 600; y += 24) for (let x = 60; x < 320; x += 24) if (!cafeMap.queryRenderedFeatures([[x - 26, y - 26], [x + 26, y + 26]]).some((f) => f.layer.type === 'symbol' || f.layer.type === 'circle') && document.elementFromPoint(x, y).closest('#map')) return [x, y]; return [188, 300]; });
      await p.hold(e[0], e[1]); await p.sees({ css: '.lpbub' }, { what: '지도를 꾹 눌러도 출발, 도착 말풍선이 없음' }); await p.look(); await p.back1(); await p.gone({ css: '.lpbub' }); same(await p.top(), 'map', '말풍선에서 뒤로 가면');
    }],
    ['B645', '찜 탭의 메뉴는 뒤로 한 번에 메뉴만 닫힘', async (p) => {
      await 찜하기(p); await p.tap('[data-tab=want]'); await p.sees({ css: '#panel .mcrow' }); const r = await p.rect('#panel .mcrow'); await p.hold(r.x + 120, r.y + r.h / 2); await p.sees('상단 고정', { in: '#mcdd' }); await p.look(); await p.back1({ css: '#panel .mcrow' }); await p.gone({ css: '#mcdd' });
      await p.tap('.mckind'); await p.sees('교통', { in: '#mcdd' }); await p.look(); await p.back1({ css: '#panel .mcrow' }); await p.gone({ css: '#mcdd' }); await p.back1(); same(await p.top(), 'map', '찜 탭에서 뒤로 가면');
    }],
    ['B224', '찜에서 연 카드는 뒤로 가면 찜으로', async (p) => { await 찜하기(p); await p.tap('[data-tab=want]'); await p.tap({ css: '#panel .mcrow .row' }); await p.sees({ css: '#panel h1.hcopy' }); await p.back1({ css: '#panel .mcrow' }); }],
    ['B696', '찜에서 정류장을 누르고 바로 다시 찜 탭을 누르면 시트가 올라오지 않음', async (p) => { await 찜하기(p); await p.tap('[data-tab=want]'); await p.tap(/정류장 번호/, { in: '#panel', calm: 0 }); await wait(250); await p.tap('[data-tab=want]'); await wait(1800); ok(!await p.has({ css: '#nsheet' }), '찜 탭 위로 정류장 시트가 올라옴'); await p.sees({ css: '#panel .mcrow' }); }],
    ['B628', '이 화면 목록에서 연 정류장은 뒤로 가면 그 목록 그 자리로', async (p) => {
      await p.tap('#count'); await p.tap('.hkindb'); await p.tap(/^교통/); await p.sees({ css: '#panel .row' }); const t = await p.run(() => { const s = document.querySelector('#panel .scroll'); s.scrollTop = 120; return s.scrollTop; }); await p.calm(); const y = await p.run('Math.round(document.getElementById("panel").getBoundingClientRect().top)');
      const r = await p.run(() => { const s = document.querySelector('#panel .scroll').getBoundingClientRect(), l = [...document.querySelectorAll('#panel .scroll .row')].map((e) => e.getBoundingClientRect()).filter((b) => b.top > s.top + 4 && b.bottom < innerHeight - 90); return l.length ? [l[0].left + 90, l[0].top + l[0].height / 2] : null; }); ok(r, '목록에 누를 줄이 없음');
      await wait(420); await p.tapAt(r[0], r[1]); await p.sees({ css: '#nsheet' }); await p.calm(); const 창 = await p.run('(function(){var n=document.getElementById("nsheet");return n?n.innerText.slice(0,24)+" 돌아갈 곳 "+JSON.stringify(n._nsPrev||null).slice(0,50):"없음"})()'); await p.back1({ css: '#panel .row' }); ok(/교통/.test(await p.text('.hkindb')), '고른 칸이 교통이 아님. 연 창: ' + 창); near(await p.run('document.querySelector("#panel .scroll").scrollTop'), t, 2, '목록의 스크롤'); near(await p.run('Math.round(document.getElementById("panel").getBoundingClientRect().top)'), y, 2, '목록의 높이');
    }],
  ]);
  add('뒤로 가기: 마이와 설정', { 전체: true, phone: phone(ME), seed: (db, now) => { people(db, now, ME, PAL); db.set('v2/pub/' + PAL.u, { dg: { '서울특별시 강남구 역삼동': now }, bd: { 스타벅스: now }, log: [{ r: '콘센트 인증', c: '예시 카페', a: 1000, d: '2026-12-20' }] }); } }, [
    ['B438', '앱 정보의 다섯 항목은 뒤로 한 번에 앱 정보, 그다음 설정, 마이', async (p) => {
      await settings(p); await p.tap('앱 정보', { in: '#panel' }); await p.look();
      for (const t of ['지도 자료', '지난 소식', '운영 약속', '개인정보처리방침', '이용약관']) { await p.tap(t, { in: '#xinfo' }); ok(await label(p) !== '앱 정보', t + ' 화면이 열리지 않음'); await p.look(); await p.back1('지난 소식'); same(await label(p), '앱 정보', t + '에서 뒤로 가면'); }
      await p.back1('계정 삭제'); await p.back1('원두 기록'); await p.back1(); same(await p.top(), 'map', '마이에서 뒤로 가면');
    }],
    ['B287', '전체 랭킹, 프로필, 동네 지도에서 한 칸씩 뒤로', async (p) => {
      await p.tap('[data-tab=me]'); await p.tap('전체 랭킹', { in: '#panel' }); await p.tap('누적', { in: '#xinfo' }); await p.sees('보리', { in: '#xinfo' }); await p.look(); await p.tap('보리', { in: '#xinfo' }); await p.sees('새 동네 지도', { in: '#xinfo' }); await p.look();
      await p.tap('새 동네 지도', { in: '#xinfo' }); await p.sees({ css: '#dmap' }); await p.look(); await p.back1('새 동네 지도'); ok(!await p.has({ css: '#dmap' }), '동네 지도가 남음'); await p.back1('누적'); same(await label(p), '전체 랭킹', '프로필에서 뒤로 가면'); await p.back1('원두 기록'); ok(!await p.has({ css: '#xinfo' }), '랭킹이 남음');
    }],
    ['B1275', '남의 원두 기록에는 예전에 올라간 카페 이름도 나오지 않고, 새 동네에는 날짜가 없음', async (p) => {
      p.world.db.set('v2/pub/' + PAL.u + '/log', [{ r: '새 동네', c: '서울특별시 마포구 망원동', a: 500, d: '2026-12-18' }, { r: '새 동네', c: '서울특별시 강남구 역삼동', a: 500, d: '2026-12-19' }, { r: '콘센트 인증', c: '예시 카페', a: 1000, d: '2026-12-20' }]);
      await p.tap('[data-tab=me]'); await p.tap('전체 랭킹', { in: '#panel' }); await p.tap('누적', { in: '#xinfo' }); await p.tap('보리', { in: '#xinfo' }); await p.sees('콘센트 인증', { in: '#xinfo' }); await p.look();
      same(await p.run('[].map.call(document.querySelectorAll("#xinfo .pslog .xli"),function(r){return r.innerText.replace(/\\s+/g," ").trim()}).join("/")'), '콘센트 인증 +1,000 12월 20일/새 동네 서울특별시 강남구 역삼동 +500/새 동네 서울특별시 마포구 망원동 +500', '원두 기록의 줄'); await p.home();
    }],
    ['B299', '원두 모으는 법과 브랜드 도감의 안쪽 화면은 뒤로 한 번에 앞 화면', async (p) => {
      await p.tap('[data-tab=me]'); await p.tap('원두 모으는 법', { in: '#panel' }); await p.look(); await p.tap(/^콘센트 인증/, { in: '#xinfo' }); await p.tap(/^인증한 카페/, { in: '#xinfo' }); await p.look(); await p.back1("원두 모으는 법"); await p.sees('인증한 카페', { in: '#xinfo' }); await p.back1('원두 기록');
      await p.tap(/^브랜드 도감/, { in: '#panel' }); await p.sees({ css: '#xinfo .dxc' }); await p.look(); await p.tap({ css: '#xinfo .dxc' }, { nth: 4 }); await p.gone({ css: '#xinfo .dxc' }); await p.look(); await p.back1({ css: '#xinfo .dxc' }); await p.back1('원두 기록');
    }],
    ['B754', '설정 안 화면에서 바꾸고 나오면 설정의 보던 자리 그대로', async (p) => {
      await settings(p); const t = await p.run(() => { const s = document.querySelector('#panel .scroll'), r = [...s.querySelectorAll('.pubrow')].find((e) => /^알림/.test(e.textContent)); s.scrollTop = r.offsetTop - 300; return s.scrollTop; }); ok(t > 100, '설정이 스크롤되지 않음'); await p.calm();
      await p.tap(/^알림/, { in: '#panel' }); await p.calm(); await p.tap({ css: '#panel .ntg' }, { nth: 1 }); await p.calm(); await p.back1('검색 기록 저장'); near(await p.run('document.querySelector("#panel .scroll").scrollTop'), t, 2, '돌아온 설정의 스크롤');
    }],
  ]);
  add('뒤로 가기: 길찾기와 위치 공유', { 전체: true, phone: phone(ME), seed: (db, now) => { people(db, now, ME, PAL); sharing(db, now, ME, PAL, { at: [127.03, 37.5] }); } }, [
    ['B392', '길찾기를 닫으면 지도 탭, 카드에서 연 길찾기는 뒤로 가면 카드', async (p) => {
      const nm = await openCafe(p); await p.tap('도착', { in: '#panel' }); await p.sees({ css: '.rtseg' }); await p.calm(2500); await p.back1({ css: '#panel h1.hcopy' }); same(await p.text('#panel h1.hcopy'), nm, '돌아온 카드'); await p.tap('도착', { in: '#panel' }); await p.calm(2500); await p.tap('닫기', { in: '#rttop' }); same(await p.top(), 'map', 'X를 누르면'); same(await p.run('document.querySelector("#tabbar [aria-current],#tabbar .on").dataset.tab'), 'map', '켜진 탭');
    }],
    ['B646', '약속 장소 검색에서 뒤로 나가면 고르기가 끝남', async (p) => {
      await p.tap('.frmapbtn'); await p.tap(/^약속 장소/, { in: '#xinfo' }); await p.sees({ css: '#q[placeholder="약속 장소 검색"]' }); await p.look(); await p.home(); ok(await p.run('document.getElementById("q").placeholder') !== '약속 장소 검색', '뒤로 나갔는데 검색창이 약속 장소 검색으로 남음'); await openCafe(p); ok(!await p.has(/약속 장소로 정하기/), '고르기가 끝났는데 약속 장소로 정하기가 뜸');
    }],
    ['B554', '초대 창은 뒤로 한 번에 닫히고 거절되지 않음', async (p) => {
      const now = p.net.clock.now(), g = 'exampleshare0002', k = 'examplekey000002'; p.world.db.set('v2/lg/' + g, { o: PAL.u, e: now + 36e5, t: now, k, m: { [PAL.u]: k }, i: { [ME.u]: now } }); p.world.db.set('v2/lgi/' + ME.u + '/' + g, { f: PAL.u, e: now + 36e5, k, t: now });
      await p.go(''); await p.tapAt(188, 120); await p.sees({ css: '#fral' }, { ms: 8000, what: '초대 창이 뜨지 않음' }); await p.look(); await p.back(); await p.gone({ css: '#fral' }); same(await p.depth(), 1, '초대 창에서 뒤로 간 뒤 남은 칸'); ok(p.world.db.get('v2/lgi/' + ME.u + '/' + g), '뒤로 갔을 뿐인데 초대가 거절됨');
    }],
  ]);
}

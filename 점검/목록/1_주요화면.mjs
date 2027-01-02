// 주요 화면을 사람이 하듯 차례로 눌러 본다. 화면마다 콘솔 오류, 빈 화면, 끝나지 않는 불러오기, 겹치거나 잘린 버튼, 뒤로 한 칸을 같이 본다.
import { cheer, ok, same, near, top, openCafe, spotOf, search, route, settings, sharing, wait, Fail, 사람 } from '../틀/손.mjs';
const { ME, PAL, SPOT, phone, people, keyOf } = 사람;
export default function (add) {
  add('지도와 카페 카드', { phone: phone(ME), seed: (db, now) => people(db, now, ME, PAL) }, [
    ['', '지도가 켜지고 카페가 보임', async (p) => {
      const n = await p.text('#count'); ok(/이 화면 [\d,]+곳/.test(n || ''), '이 화면 카페 수가 없음: ' + n); ok(!/ 0곳/.test(n), '카페가 0곳');
      await p.until('document.querySelector(".maplibregl-canvas").width>0&&cafeMap.queryRenderedFeatures().length>20', 5000, '지도가 비어 있음'); await p.look();
      for (const t of ['지도', '길찾기', '찜', '마이']) ok(await p.has(t, '#tabbar'), t + ' 탭이 없음');
    }],
    ['', '카페 점을 눌러 카드를 열고 뒤로', async (p) => { await openCafe(p); await p.look(); await p.back1(); same(await p.top(), 'map', '카드에서 뒤로 가면'); }],
    ['', '카드를 끝까지 내려 보기', async (p) => {
      await openCafe(p); await p.drag(188, 440, 188, 60, 160); ok(await top(p) < 120, '끌어올려도 카드가 올라오지 않음'); await p.look();
      for (const t of ['피드', '매장 정보', 'SNS']) { await p.tap(t, { in: '.otseg' }); await p.look(); } const e = await p.run('window.__J.end()'); ok(!e.length, e[0]); await p.back(); same(await p.top(), 'map', '뒤로 가면');
    }],
    ['', '찜하면 찜 목록에 나오고, 취소하면 없어짐', async (p) => {
      const nm = await openCafe(p); await p.tap('#panel .oact.ohw'); await p.until('document.querySelector("#panel .ohw").getAttribute("aria-label").indexOf("찜 취소")===0', 3000, '찜 버튼이 켜지지 않음'); await p.home();
      await p.tap('[data-tab=want]'); await p.sees(nm.slice(0, 12), { in: '#panel', what: '찜한 카페가 찜 목록에 없음' }); await p.look(); ok(p.world.db.get('v2/want/' + ME.u), '찜이 서버에 올라가지 않음');
      await p.tap('찜 취소', { in: '#panel' }); await p.back1(); await p.until((u) => true); await p.tap('[data-tab=want]'); await p.gone(nm.slice(0, 12), { in: '#panel' }); await p.back1(); same(await p.top(), 'map', '찜에서 뒤로 가면');
    }],
    ['B741 B596', '카페 앞에서 콘센트를 인증하고, 고치고, 지움', async (p) => {
      const nm = await openCafe(p), mine = () => { const s = p.world.db.get('v2/seats') || {}; for (const c in s) if (s[c][keyOf(ME, c)]) return s[c][keyOf(ME, c)]; return null; }, up = () => p.drag(188, 440, 188, 60, 160); await p.move(await spotOf(p, nm), { speed: null }); await up(); await p.tap('콘센트 인증하기', { in: '#panel' }); await p.sees('어느 자리에 콘센트가 있나요?', { in: '#osheet' }); await p.look();
      await p.tap({ css: '#osheet .oshop' }, { nth: 0 }); await p.tap('인증하기', { in: '#osheet .oshgo, #osheet' }); await p.sees({ css: '#panel .ommine' }, { ms: 6000, what: '인증한 뒤 카드에 내 인증이 없음' }); await cheer(p); same((mine() || {}).o, 1, '서버에 간 인증'); await p.home();
      await openCafe(p, nm); await up(); await p.tap('인증 수정하기', { in: '#panel' }); await p.tap({ css: '#osheet .oshop' }, { nth: 1 }); await p.tap('수정하기', { in: '#osheet' }); await p.calm(); ok(mine() && mine().c.length === 2, '고친 자리가 서버에 없음 ' + JSON.stringify(mine())); await p.look();
      await p.tap('인증 수정하기', { in: '#panel' }); await p.tap('내 인증 지우기', { in: '#osheet' }); await p.calm(); if (await p.has('지우기', '#xinfo')) await p.tap('지우기', { in: '#xinfo' }); await p.sees('콘센트 인증하기', { in: '#panel', ms: 5000, what: '지운 뒤에도 인증하기 버튼이 없음' }); ok(!mine(), '지웠는데 서버에 남음'); await p.look(); await p.move(SPOT.강남, { speed: null });
    }],
    ['', '이 화면 목록에서 카페를 열고 한 칸씩 뒤로', async (p) => { await p.tap('#count'); await p.look(); await p.tap('#panel .hrow'); await p.sees({ css: '#panel h1.hcopy' }); await p.back1({ css: '#panel .hrow' }); await p.back1(); same(await p.top(), 'map', '목록에서 뒤로 가면'); }],
    ['', '필터를 걸고 풀기', async (p) => {
      const n = (t) => +(/([\d,]+)곳/.exec(t || '') || [0, '0'])[1].replace(/,/g, ''), a = n(await p.text('#count')); await p.tap(/^필터/, { in: '#chips' }); await p.look(); await p.tap(/대형 카페만|대형/, { in: '#panel' }); await p.look(); await p.home();
      const b = n(await p.text('#count')); ok(b < a, '대형을 켜도 카페 수가 줄지 않음(' + a + '곳에서 ' + b + '곳)');
    }],
  ]);
  add('검색', { phone: phone(ME), seed: (db, now) => people(db, now, ME) }, [
    ['', '카페를 찾아 열고 뒤로 가면 결과가 그대로', async (p) => { await search(p, '스타벅스'); await p.look(); await p.sees('검색 결과', { in: '#panel' }); await p.tap({ css: '#panel .row' }); await p.sees('스타벅스 강남역', { in: '#panel' }); await p.look(); await p.tap(/^스타벅스 강남역/, { in: '#panel' }); await p.sees({ css: '#panel h1.hcopy' }); await p.back1('스타벅스 강남역'); await p.back1({ css: '#q' }); same(await p.run('document.getElementById("q").value'), '스타벅스', '뒤로 간 뒤 검색어'); await p.home(); }],
    ['', '역을 찾아 도착 시간을 봄', async (p) => { await search(p, '강남역', /^강남역.*신분당/); await p.sees({ css: '#nsheet' }); await p.sees('성수행', { in: '#nsheet' }); await p.look(); await p.back1('검색 결과'); }],
    ['', '정류장을 찾아 버스와 노선을 봄', async (p) => { await search(p, '강남역', /정류장 번호/); await p.sees('지나는 버스', { in: '#nsheet' }); await p.sees('146', { in: '#nsheet' }); await p.look(); await p.tap(/^146/, { in: '#nsheet' }); await p.sees('지도로 노선보기'); await p.look(); await p.back1('지나는 버스'); await p.back1('검색 결과'); }],
    ['', '동네, 버스 번호, 장소를 찾음', async (p) => { await search(p, '연남동'); await p.sees('연남동', { in: '#panel' }); await p.look(); await p.home(); await search(p, '7016'); await p.sees('7016', { in: '#panel' }); await p.home(); await search(p, '예시빌딩'); await p.sees('장소 1곳', { in: '#panel' }); await p.home(); }],
    ['', '없는 것을 찾으면 없다고 나옴', async (p) => { await search(p, '쀍뛟횂'); await p.sees(/없/, { in: '#panel' }); await p.look(); }],
  ]);
  add('역과 정류장', { phone: phone(ME), seed: (db, now) => people(db, now, ME) }, [
    ['', '역 창: 노선 바꾸기, 다음 열차, 노선 창', async (p) => {
      await search(p, '강남역', /^강남역.*신분당/); await p.tap('신분당선', { in: '#nsheet' }); await p.sees(/광교|신사/, { in: '#nsheet' }); await p.look(); await p.tap('2호선', { in: '#nsheet' }); await p.sees('성수행', { in: '#nsheet' }); await p.tap(/^그다음 열차/, { in: '#nsheet' }); await p.look(); await p.home();
    }],
    ['', '승차 알림을 받고 끄기', async (p) => {
      await search(p, '강남역', /정류장 번호/); await p.sees('146', { in: '#nsheet' }); await p.tap('승차 알림 받기', { in: '#nsheet', nth: 1 }); await p.sees(/도착 \d+분 전에 알려 드릴게요/, { in: '#nsheet' }); await p.look();
      const b = p.asked('/push/board').map((x) => x.b).filter((x) => x && x.m); same(b.length, 1, '승차 알림을 서버에 건 횟수'); await p.home(); await p.sees({ css: '#alfab' }, { what: '지도에 켜 둔 알림이 보이지 않음' });
      await p.tap('#alfab'); await p.look(); await p.tap('끄기'); await p.gone({ css: '#alfab' }); ok(p.asked('/push/board').some((x) => x.b && x.b.stop), '끈 것을 서버에 알리지 않음');
    }],
  ]);
  add('대중교통 길찾기', { 길게: 2, phone: phone(ME, SPOT.판교, { store: { 'cafemap.rtLast': 'transit' } }), seed: (db, now) => people(db, now, ME) }, [
    ['', '길 목록과 고른 길, 한 칸씩 뒤로', async (p) => {
      await route(p, '강남역'); await p.sees({ css: '.trrow' }); same(await p.run('document.querySelectorAll(".trrow").length'), 3, '길의 수'); await p.look(); await p.tap('.trrow'); await p.sees('도보', { in: '#panel' }); await p.sees('하차 알림', { in: '#panel' }); await p.look();
      await p.back1({ css: '.trhead' }); await p.back1('도착지 검색'); await p.back1(); same(await p.top(), 'map', '길찾기에서 뒤로 가면');
    }],
    ['', '이 길로 가기를 누르면 지도에 길이 남고 지울 수 있음', async (p) => {
      await route(p, '강남역'); await p.tap('.trrow'); await p.calm(1500); await p.tapAt(188, 250); await p.tap('이 길로 가기'); same(await p.top(), 'map', '이 길로 가기 뒤'); await p.sees({ css: '.rtkc' }); ok(!await p.has({ css: '#alfab' }), '길만 남겼는데 둥근 버튼이 뜸'); await p.look(); await p.tap({ css: '.rtkc .sub' }); await p.gone({ css: '.rtkc' });
    }],
    ['', '하차 알림을 받고 끄기', async (p) => {
      await route(p, '강남역'); await p.tap('.trrow'); await p.tap('하차 알림', { in: '#panel' }); await p.calm(1500); await p.sees('하차 알림 켜짐', { in: '#panel' }); await p.look(); ok(p.asked('/push/ride').some((x) => x.b && !x.b.stop), '하차 알림을 서버에 걸지 않음');
      await p.tap('하차 알림 켜짐', { in: '#panel' }); await p.gone('하차 알림 켜짐'); await p.until(() => true); ok(p.asked('/push/ride').some((x) => x.b && x.b.stop), '끈 것을 서버에 알리지 않음');
    }],
    ['', '도보와 자동차 길', async (p) => { await route(p, '강남역', '도보'); await p.sees(/분/, { in: '#panel' }); await p.look(); await p.tap('자동차', { in: '.rtseg' }); await p.sees('내비 앱으로 안내 시작'); await p.look(); await p.home(); }],
  ]);
  add('위치 공유와 채팅', { 길게: 3, keep: true, phone: phone(ME), seed: (db, now) => people(db, now, ME, PAL) }, [
    ['', '친구에게 위치 공유를 시작함', async (p) => { await p.tap('[data-tab=route]'); await p.tap('위치 공유', { in: '#panel' }); await p.look(); await p.tap({ css: '#xinfo .frrow:not(.frkakao) .frtx' }); await p.sees('보리 님과 위치 공유'); await p.look(); await p.tap('위치 공유 시작'); await p.sees('위치 공유 중', { in: '#xinfo' }); await p.look(); ok(p.world.db.get('v2/lgi/' + PAL.u), '초대가 서버에 없음'); }],
    ['', '친구가 초대를 받아 참여함', async (p, cast) => { const q = cast.q = await cast.phone(phone(PAL, [127.0290, 37.4990])); await q.go(''); await q.sees('콩이 님이 위치 공유에 초대했어요', { ms: 8000 }); await q.look(); await q.tap('참여', { in: '#fral' }); await q.gone({ css: '#fral' }); const g = Object.keys(q.world.db.get('v2/lg'))[0]; await q.until(() => true); ok(q.world.db.get('v2/lg/' + g + '/m/' + PAL.u), '참여가 서버에 없음'); await q.look(); }],
    ['', '채팅을 보내면 친구에게 보이고, 읽으면 1이 사라짐', async (p, cast) => {
      const q = cast.q; await p.tap({ css: '#xinfo .frshare' }); await p.look(); await p.tap(/^채팅/, { in: '#xinfo' }); await p.look(); await p.type('어디쯤이야', '#xinfo .chin input'); await p.tap('보내기', { in: '#xinfo' }); await p.sees('어디쯤이야', { in: '#xinfo .chls' }); await p.look();
      await q.sees({ css: '.frmapbtn' }, { ms: 6000 }); await q.tap('.frmapbtn'); await q.look(); await q.tap(/^채팅/, { in: '#xinfo' }); await q.sees('어디쯤이야', { in: '#xinfo .chls', ms: 6000 }); await q.look(); await p.until('!document.querySelector("#xinfo .chrd")', 8000, '친구가 읽었는데 1이 남음');
      await q.type('거의 다 왔어', '#xinfo .chin input'); await q.tap('보내기', { in: '#xinfo' }); await p.sees('거의 다 왔어', { in: '#xinfo .chls', ms: 6000 });
    }],
    ['', '채팅에서 지도까지 한 칸씩 뒤로', async (p, cast) => { await p.back1(/나가기/); await p.back1({ css: '#xinfo .frshare' }); await p.back1({ css: '#panel' }); await p.back1(); same(await p.top(), 'map', '위치 공유에서 뒤로 가면'); await p.look(); await cast.q.home(); }],
    ['', '나가면 공유가 끝남', async (p, cast) => { const q = cast.q; await q.tap('.frmapbtn'); await q.tap('나가기', { in: '#xinfo' }); await q.tap('나가기', { in: '#fral' }); await q.calm(1500); await q.home(); await q.gone({ css: '.frmapbtn' }, { ms: 5000 }); ok(!q.world.db.get('v2/lgc/' + PAL.u), '나간 것이 서버에 남음'); }],
  ]);
  add('커뮤니티', { keep: true, phone: phone(ME), seed: (db, now) => people(db, now, ME, PAL) }, [
    ['', '카페에 피드를 올리고 하트와 댓글을 남김', async (p, cast) => {
      cast.nm = await openCafe(p); await p.drag(188, 440, 188, 60, 160); await p.tap('피드', { in: '.otseg' }); await p.look(); await p.tap('첫 피드 올리기', { in: '#panel' }); await p.look(); await p.type('창가 자리가 넓고 조용해요', '.cmta'); await p.tap('올리기', { in: '.fdw' });
      await p.sees('창가 자리가 넓고 조용해요', { in: '#panel', what: '올린 피드가 카드에 없음' }); await p.look(); const id = Object.keys(p.world.db.get('v2/comm') || {})[0]; ok(id, '피드가 서버에 없음');
      await p.tap(/창가 자리가 넓고/, { in: '#panel' }); await p.sees({ css: '#fdview' }); await p.look(); await p.tap('하트', { in: '#fdview' }); await p.calm(); ok(JSON.stringify(p.world.db.get('v2/like') || {}).includes(id), '하트가 서버에 없음');
      await p.tap(/^댓글/, { in: '#fdview' }); await p.look(); await p.type('콘센트도 많아요', '.cmtta'); await p.tap('올리기', { in: '.cmtsheet' }); await p.sees('콘센트도 많아요', { in: '.cmtlist' }); await p.look(); await p.back1({ css: '#fdview' }); await p.back1({ css: '#panel' }); await p.back1(); same(await p.top(), 'map', '피드에서 뒤로 가면');
    }],
    ['', '친구가 그 피드를 보고 댓글을 남김', async (p, cast) => {
      const q = cast.q = await cast.phone(phone(PAL)); await q.go(''); same(await openCafe(q), cast.nm, '두 폰이 연 카페'); await q.drag(188, 440, 188, 60, 160); await q.tap('피드', { in: '.otseg' }); await q.tap(/창가 자리가 넓고/, { in: '#panel' }); await q.sees({ css: '#fdview' }); await q.look();
      await q.tap(/^댓글/, { in: '#fdview' }); await q.sees('콘센트도 많아요', { in: '.cmtlist' }); await q.type('다음에 같이 가요', '.cmtta'); await q.tap('올리기', { in: '.cmtsheet' }); await q.sees('다음에 같이 가요', { in: '.cmtlist' }); await q.back1({ css: '#fdview' }); await q.home();
    }],
    ['', '올린 피드를 지움', async (p, cast) => {
      await openCafe(p, cast.nm); await p.drag(188, 440, 188, 60, 160); await p.tap('피드', { in: '.otseg' }); await p.tap(/창가 자리가 넓고/, { in: '#panel' }); await p.tap({ css: '#fdview .psmore, #fdview .fdp .cmpa button' }); await p.look(); await p.tap('지우기', { in: '#fdview' }); await p.tap('한 번 더 누르면 지워져요', { in: '#fdview' }); await p.gone({ css: '#fdview' }); await p.sees('아직 피드가 없어요', { in: '#panel' }); ok(!p.world.db.get('v2/comm'), '서버에 피드가 남음');
    }],
  ]);
  add('찜', { phone: phone(ME, SPOT.강남, { store: { 'cafemap.rtLast': 'transit' } }), seed: (db, now) => people(db, now, ME) }, [
    ['', '카페, 정류장, 역을 찜하고 순서 바꾸기', async (p) => {
      await openCafe(p); await p.tap('#panel .oact.ohw'); await p.home(); await search(p, '강남역', /정류장 번호/); await p.tap('정류장 찜', { in: '#nsheet' }); await p.home(); await search(p, '강남역', /^강남역.*신분당/); await p.tap(/찜/, { in: '#nsheet' }); await p.home();
      await p.tap('[data-tab=want]'); await p.sees('찜 3', { in: '#panel' }); await p.look(); await p.tap('순서 바꾸기', { in: '#panel' }); await p.look(); await wait(400); await p.tap('완료', { in: '#panel' }); await p.look(); await p.back1(); same(await p.top(), 'map', '찜에서 뒤로 가면');
    }],
    ['', '공유로 찜하기 안내', async (p) => { await p.tap('[data-tab=want]'); await p.tap('공유로 찜하기'); await p.look(); await p.back1({ css: '#panel' }); }],
  ]);
  add('마이, 설정, 알림함', { phone: phone(ME, SPOT.강남, { store: { 'cafemap.push': { inv: 1, join: 1, chat: 1 } } }), seed: (db, now, w) => { people(db, now, ME, PAL); w.inbox = [{ t: now - 6e5, k: 'cmt', ti: '보리 님이 내 글에 댓글을 남겼어요', bo: '창가 자리가 좋아요', id: 'n1' }, { t: now - 72e5, k: 'fol', ti: '들깨 님이 친구 신청을 보냈어요', id: 'n2' }, { t: now - 9e7, k: 'news', ti: '새 소식이 있어요', bo: '지도가 빨라졌어요', id: 'n3' }]; } }, [
    ['', '마이가 끝까지 그려짐', async (p) => { await p.tap('[data-tab=me]'); for (const t of ['콩이', '원두 기록', '친구 관리', '문의와 제보']) ok(await p.run((x) => document.getElementById('panel').textContent.replace(/\s/g, '').includes(x.replace(/\s/g, '')), t), '마이에 ' + t + ' 없음'); await p.look(); const e = await p.run('window.__J.end()'); ok(!e.length, e[0]); }],
    ['', '설정이 끝까지 그려지고 한 칸씩 뒤로', async (p) => { await settings(p); for (const t of ['화면 모드', '앱 시작 위치', '위치 공유', '알림', '계정 삭제', '앱 정보']) ok(await p.run((x) => document.getElementById('panel').textContent.includes(x), t), '설정에 ' + t + ' 없음'); await p.look(); const e = await p.run('window.__J.end()'); ok(!e.length, e[0]); await p.tap('내 위치 아이콘', { in: '#panel' }); await p.look(); await p.back1('설정'); await p.tap(/^알림/, { in: '#panel' }); await p.look(); await p.back1('설정'); await p.back1('마이'); await p.back1(); same(await p.top(), 'map', '마이에서 뒤로 가면'); }],
    ['', '어두운 화면으로 바꿔도 다 보임', async (p) => { await settings(p); await p.tap('어둡게', { in: '#panel' }); await p.look(); ok(await p.run(() => { const c = getComputedStyle(document.getElementById('panel')).backgroundColor.match(/\d+/g).map(Number); return c[0] + c[1] + c[2] < 200; }), '어두운 화면이 되지 않음'); await p.home(); await p.look(); await openCafe(p); await p.look(); await p.home(); await settings(p); await p.tap('밝게', { in: '#panel' }); }],
    ['', '알림함: 새 알림 점, 목록, 알림 설정에서 뒤로', async (p) => { await p.tap('[data-tab=me]'); await p.sees({ css: '#nbBell .nbdot' }, { what: '새 알림이 있는데 종에 빨간 점이 없음' }); await p.tap('#nbBell'); await p.sees('창가 자리가 좋아요', { in: '#panel' }); await p.look(); await p.tap('알림 설정', { in: '#panel' }); await p.look(); await p.back1('창가 자리가 좋아요'); await p.back1('원두 기록'); ok(!await p.has({ css: '#nbBell .nbdot' }), '알림함을 봤는데 빨간 점이 남음'); }],
  ]);
  add('로그인하지 않은 사람', { phone: { ...phone(null), geo: { mode: 'deny', at: SPOT.강남 } } }, [
    ['', '위치를 막아도 지도와 카드가 열림', async (p) => { await p.look(); await openCafe(p); await p.look(); await p.back1(); }],
    ['', '찜을 누르면 로그인 창, 뒤로 가면 카드', async (p) => { await openCafe(p); await p.tap('#panel .oact.ohw'); await p.sees(/로그인|시작하기/); await p.look(); await p.back1({ css: '#panel h1.hcopy' }); }],
    ['', '마이, 설정, 알림함', async (p) => { await p.tap('[data-tab=me]'); await p.sees(/로그인/, { in: '#panel' }); await p.look(); await p.tap('설정', { in: '#panel' }); await p.look(); await p.back1(); await p.home(); }],
  ]);
  add('아이폰', { phone: { ...phone(ME), phone: 'iphone', h: 844, w: 390 }, seed: (db, now) => people(db, now, ME, PAL) }, [
    ['', '아이폰에서 켜고 카드, 마이, 설정', async (p) => { await p.look(); await openCafe(p); await p.look(); await p.back1(); await settings(p); await p.look(); await p.back1('원두 기록'); await p.tap('[data-tab=map]'); await p.look(); }],
  ]);
}

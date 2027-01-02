// B1353 안 됐을 때 다시 하는 버튼, B1354 지운 뒤 되돌리기(사용자 2027-01-02). 지어낸 사람, 자리, 글이다
import { cheer, ok, same, openCafe, spotOf, search, route, settings, wait, 사람 } from '../틀/손.mjs';
const { ME, PAL, SPOT, phone, people, keyOf } = 사람, X = 'v2/xp/' + ME.u;
const PC = { ...phone(ME, SPOT.강남), phone: 'pc', w: 1366, h: 768 };
const 되면 = async (f, want, what, ms = 9000) => { const t = Date.now(); let v; while (Date.now() - t < ms) { if ((v = await f()) === want) return; await wait(120); } same(v, want, what); };
const 다시봄 = async (c) => { await c.leave(); await wait(3100); await c.enter(); };
const 안가림 = async (p, css) => { await wait(400); ok(await p.run((c) => { const a = document.getElementById('mcundo').getBoundingClientRect(), b = [...document.querySelectorAll(c)].filter((e) => e.getClientRects().length)[0].getBoundingClientRect(); return a.bottom <= b.top; }, css), '되돌리기 알림이 아래 버튼을 가림 ' + css); };
const 되돌림 = async (p, 글) => { await p.sees(글, { in: '#mcundo' }); await p.look(); await p.tap('되돌리기', { in: '#mcundo' }); ok(!await p.has({ css: '#mcundo' }), '되돌린 뒤에도 알림이 남음'); };
const 올림 = async (p) => { await p.drag(188, 440, 188, 60, 160); await p.calm(600); };
const 메모들 = (o) => Object.values((o || {}).memo || {}).map((m) => m.m).sort().join();
const 기기메모 = async (p) => 메모들(await p.run((u) => JSON.parse(localStorage.getItem('cafemap.xp.' + u) || '{}'), ME.u)), 서버메모 = (p) => 메모들(p.world.db.get(X));
const 사진글 = { 못여는: ['not a picture', 'a.jpg', 'image/jpeg'], 사진아닌: ['hello', 'a.txt', 'text/plain'] };
const 넣기 = (p, css, 무엇) => p.run((css, f) => { const d = new DataTransfer(), i = document.querySelector(css); d.items.add(new File([f[0]], f[1], { type: f[2] })); window.__again = 0; i.click = () => { window.__again++; }; i.files = d.files; i.dispatchEvent(new Event('change')); }, css, 사진글[무엇]);

export default function (add) {
  add('메모를 지운 뒤 되돌리기', { phone: phone(ME, SPOT.강남), 전체: true, seed: (db, now) => { people(db, now, ME); db.set(X, { ...db.get(X), egs: { qmark2: now - 864e5 } }); } }, [
    ['B1354', '지운 메모를 되돌리면 다른 기기에서도 남고 메모 목록의 차례도 그대로임', async (p, cast) => {
      const 쓰기 = async (t) => { await p.tap('메모, 공유', { in: '#panel' }); await p.tap('메모', { in: '#omenu' }); await p.type(t, '.memota'); await p.tap('저장', { in: '#xinfo' }); await p.sees(t, { in: '#panel .omemol' }); await wait(400); };
      await p.go(''); const 첫 = await openCafe(p); await 쓰기('창가 자리'); await p.home(); await p.run('cafeMap.panBy([170,260],{duration:0})'); await wait(600); ok(await openCafe(p) !== 첫, '다른 카페를 열지 못해 볼 수 없음'); await 쓰기('두 번째 메모'); await 되면(() => 서버메모(p), '두 번째 메모,창가 자리', '서버의 메모');
      const c = await cast.phone(PC); await c.go(''); await 되면(() => 기기메모(c), '두 번째 메모,창가 자리', '다른 기기의 메모');
      const 목록 = () => p.run(() => [...document.querySelectorAll('#panel .mcmemo .memol')].map((e) => e.textContent).join()); await p.home(); await p.tap('[data-tab=want]'); await p.tap(/^메모/, { in: '#panel' }); await p.sees('창가 자리', { in: '#panel' }); same(await 목록(), '두 번째 메모,창가 자리', '지우기 전 목록');
      const 지움 = async () => { await p.tap('메모 고치기', { in: '#panel', nth: 1 }); await p.tap('삭제', { in: '#xinfo' }); }; await 지움(); await 되면(() => 서버메모(p), '두 번째 메모', '지운 뒤 서버의 메모', 4000); await 되돌림(p, '메모를 삭제했어요');
      same(await 목록(), '두 번째 메모,창가 자리', '되돌린 뒤 목록'); await 되면(() => 서버메모(p), '두 번째 메모,창가 자리', '되돌린 뒤 서버의 메모'); await 다시봄(c); await wait(1500); same(await 기기메모(c), '두 번째 메모,창가 자리', '되돌린 뒤 다른 기기의 메모'); await p.go(''); await wait(2000); same(await 기기메모(p), '두 번째 메모,창가 자리', '다시 들어온 뒤의 메모');
      await p.tap('[data-tab=want]'); await p.tap(/^메모/, { in: '#panel' }); await 지움(); await p.sees('메모를 삭제했어요', { in: '#mcundo' }); await wait(5600); ok(!await p.has({ css: '#mcundo' }), '되돌리기 알림이 없어지지 않음'); await 되면(() => 서버메모(p), '두 번째 메모', '그대로 지운 뒤 서버의 메모'); await 다시봄(c); await 되면(() => 기기메모(c), '두 번째 메모', '그대로 지운 뒤 다른 기기의 메모');
    }, { 길이: 120000 }],
  ]);
  const 집 = { n: '', lat: 37.5001, lng: 127.0301, t: 1.7e12, m: 1.7e12 }, 헬스 = { n: '헬스장', lat: 37.4951, lng: 127.0251, t: 1.71e12, m: 1.71e12 }, 헬칸 = 'e' + (1.71e12).toString(36), R = 'v2/myp/' + ME.u;
  add('내 장소를 지운 뒤 되돌리기', { phone: phone(ME, SPOT.강남), 전체: true, seed: (db, now) => { people(db, now, ME); db.set(R, { home: 집, [헬칸]: 헬스 }); } }, [
    ['B1354', '지운 내 장소를 창 위에서 되돌리면 다른 기기와 서버에도 돌아옴', async (p, cast) => {
      const 곳 = (v) => v.map((x) => (x.k === 'home' ? '집' : x.n) + x.lat).sort().join(), 기기 = async (q) => 곳(await q.run('JSON.parse(localStorage.getItem("cafemap.myPlaces")||"[]")||[]')), 서버 = () => { const v = p.world.db.get(R) || {}; return 곳(Object.keys(v).filter((k) => !v[k].d).map((k) => ({ k, ...v[k] }))); }, 다 = '집37.5001,헬스장37.4951';
      await p.go(''); await 되면(() => 기기(p), 다, '이 기기의 내 장소'); const c = await cast.phone(PC); await c.go(''); await 되면(() => 기기(c), 다, '다른 기기의 내 장소');
      for (const [이름, 글, 남은] of [['집', '집을 삭제했어요', '헬스장37.4951'], ['헬스장', '헬스장을 삭제했어요', '집37.5001']]) {
        if (!await p.has({ css: '#panel .myphd' })) await p.tap('#q'); await p.tap('내 장소 편집', { in: '#panel' }); await p.tap(이름, { in: '#xinfo' }); await p.tap(/^(삭제|지우기)$/, { in: '#xinfo' }); await 되면(서버, 남은, 이름 + ' 지운 뒤 서버', 4000);
        await 되돌림(p, 글); same(await 기기(p), 다, 이름 + ' 되돌린 뒤 이 기기'); ok(await p.run((n) => [...document.querySelectorAll('#xinfo .mypi:not(.empty)')].some((e) => e.textContent === n), 이름), '편집 창에 ' + 이름 + ' 버튼이 돌아오지 않음'); await 되면(서버, 다, 이름 + ' 되돌린 뒤 서버'); await p.home();
      }
      await 다시봄(c); await wait(1500); same(await 기기(c), 다, '되돌린 뒤 다른 기기'); const bad = p.world.db.log.filter((x) => /myp/.test(x.path) && x.bad); ok(!bad.length, '규칙에 막힌 쓰기 ' + JSON.stringify(bad[0]));
    }, { 길이: 90000 }],
  ]);
  const 길 = (n, k) => ({ f: { me: true }, t: { name: n, lat: 37.55 + k / 100, lng: 126.97 }, at: 1.7e12 - k * 1000 }), 길셋 = [길('첫째 길', 0), 길('둘째 길', 1), 길('셋째 길', 2)];
  add('검색 기록을 모두 지운 뒤 되돌리기', { phone: phone(ME, SPOT.강남, { store: { 'cafemap.recentQ': ['연남동', '홍대입구역', '공영주차장'] } }), 전체: true, seed: (db, now) => { people(db, now, ME); db.set(X, { ...db.get(X), rtr: 길셋 }); } }, [
    ['B1354', '모두 지운 검색 기록과 길찾기 기록이 같은 차례로 돌아오고 다른 기기에서도 남음', async (p, cast) => {
      const 말 = () => p.run('JSON.parse(localStorage.getItem("cafemap.recentQ")||"[]").join()'), 길들 = (q) => q.run('(JSON.parse(localStorage.getItem("cafemap.recentRt")||"[]")||[]).map(function(x){return x.t.name}).join()'), 서버길 = () => Object.values((p.world.db.get(X) || {}).rtr || {}).map((x) => x.t.name).join(), 세길 = '첫째 길,둘째 길,셋째 길';
      await p.go(''); await p.tap('#q'); await p.tap('모두 삭제', { in: '#panel' }); same(await 말(), '', '모두 지운 뒤'); await 되돌림(p, '검색 기록을 삭제했어요'); same(await 말(), '연남동,홍대입구역,공영주차장', '되돌린 뒤'); await p.sees('홍대입구역', { in: '#panel .recl' }); await p.home();
      await 되면(() => 길들(p), 세길, '길찾기 기록'); const c = await cast.phone(PC); await c.go(''); await 되면(() => 길들(c), 세길, '다른 기기의 길찾기 기록');
      await p.tap('[data-tab=route]'); await p.tap('모두 삭제', { in: '#panel' }); same(await 길들(p), '', '모두 지운 뒤 길찾기 기록'); await 되면(서버길, '', '모두 지운 뒤 서버', 4000); await 되돌림(p, '검색 기록을 삭제했어요');
      same(await 길들(p), 세길, '되돌린 뒤 길찾기 기록'); await p.sees(/둘째 길/, { in: '#panel .recl' }); await 되면(서버길, 세길, '되돌린 뒤 서버'); await 다시봄(c); await wait(1500); same(await 길들(c), 세길, '되돌린 뒤 다른 기기'); await p.go(''); await wait(2500); same(await 길들(p), 세길, '다시 들어온 뒤');
    }, { 길이: 90000 }],
  ]);
  const 알림 = ['첫 소식이에요', '둘째 소식이에요', '셋째 소식이에요'];
  add('받은 알림을 지운 뒤 되돌리기', { phone: phone(ME), seed: (db, now, w) => { people(db, now, ME); w.inbox = 알림.map((ti, k) => ({ t: now - 6e5 * (k + 1), k: 'news', ti, bo: '', id: 'n' + k })); } }, [
    ['B1354', '받은 알림 한 줄은 되돌리면 제자리로 오고, 두면 잠시 뒤나 앱에서 나갈 때 서버에서 지워짐', async (p) => {
      const 줄 = () => p.run(() => [...document.querySelectorAll('#panel .nbr .nbt b')].map((e) => e.textContent).join()), 서버 = () => p.world.inbox.map((x) => x.ti).join(), 다 = 알림.join();
      const 지움 = async (t) => { const y = await p.run((t) => { const b = [...document.querySelectorAll('#panel .nbr')].find((e) => e.textContent.includes(t)).getBoundingClientRect(); return b.top + b.height / 2; }, t); await p.drag(300, y, 120, y, 140); await p.tap(/^(삭제|지우기)$/, { in: '#panel' }); await p.sees('알림을 삭제했어요', { in: '#mcundo' }); };
      await p.go(''); await p.tap('[data-tab=me]'); await p.tap('#nbBell'); await p.sees(알림[1], { in: '#panel' }); await p.calm(800);
      await 지움(알림[1]); await wait(400); same(await 줄(), 알림[0] + ',' + 알림[2], '지운 뒤 목록'); await 되돌림(p, '알림을 삭제했어요'); same(await 줄(), 다, '되돌린 뒤 목록'); await wait(5600); same(서버(), 다, '되돌렸는데 서버에서 지워짐');
      await 지움(알림[0]); await wait(400); await 지움(알림[1]); await 되면(async () => 서버(), 알림[1] + ',' + 알림[2], '다른 줄을 지우면 앞의 줄은 서버에서', 2500); await p.leave(); await 되면(async () => 서버(), 알림[2], '앱에서 나갈 때 서버에서', 2500); await p.enter(); same(await 줄(), 알림[2], '돌아온 뒤 목록'); ok(!await p.has({ css: '#mcundo' }), '지운 뒤에도 되돌리기가 남음');
      await p.world.slow.set('/push/inbox', 'cut'); await 지움(알림[2]); await p.sees('지우지 못했어요. 인터넷을 확인해 주세요', { ms: 8000 }); same(await 줄(), 알림[2], '못 지운 줄'); p.world.slow.delete('/push/inbox'); p.errs.length = 0;
    }, { 길이: 50000 }],
  ]);
  const 눌림 = async (p, 글, 단추) => { await p.sees(글, { in: '#toast' }); await p.look(); await p.tap(단추, { in: '#toast' }); };
  add('안 됐을 때 다시 하는 버튼', { phone: phone(ME, SPOT.강남), seed: (db, now) => people(db, now, ME, PAL) }, [
    ['B1353', '복사와 카카오톡 열기가 안 되면 알림의 버튼으로 바로 다시 할 수 있음', async (p) => {
      const 막기 = (on) => p.run((on) => { const c = navigator.clipboard; window.__wt = window.__wt || c.writeText; c.writeText = on ? () => Promise.reject(new Error('no')) : window.__wt; document.execCommand = () => false; }, on), 복사 = () => p.run('window.__did.copy.length');
      await p.go(''); await openCafe(p); await 막기(true); const r = await p.rect('#panel h1.hcopy'); await p.hold(r.x + 30, r.y + r.h / 2, 700); await 눌림(p, '복사하지 못했어요', '다시 복사'); await p.sees('복사하지 못했어요', { in: '#toast' }); same(await 복사(), 0, '막았을 때 복사한 수'); await 막기(false); await p.tap('다시 복사', { in: '#toast' }); await p.gone('복사하지 못했어요'); same(await 복사(), 1, '다시 복사한 수');
      await p.run(() => { const h = document.head, f = h.appendChild; window.__no = 1; h.appendChild = (e) => { if (window.__no && /kakao_js_sdk/.test(e.src || '')) { setTimeout(() => e.onerror(new Event('error')), 0); return e; } return f.call(h, e); }; });
      await p.tap(/공유/, { in: '#panel' }); await p.sees({ css: '#omenu' }); await p.tap('공유', { in: '#omenu' }); await p.tap('카카오톡', { in: '.osh' }); await p.sees('카카오톡을 열지 못했어요', { in: '#toast' }); await p.run('window.__no=0'); await 눌림(p, '카카오톡을 열지 못했어요', '다시 열기'); await p.until('(window.__kakaoSent||[]).length===1', 4000, '다시 열기를 눌러도 카카오톡으로 보내지 않음');
    }, { 길이: 45000 }],
    ['B1353', '못 여는 사진을 고르면 다시 고르는 버튼이 나오고 사진 고르기가 열림', async (p) => {
      await p.go(''); await openCafe(p); await 올림(p); await p.tap('피드', { in: '.otseg' }); await p.tap('첫 피드 올리기', { in: '#panel' }); await p.sees({ css: '.cmta' }); await 넣기(p, '.fdw input[type=file]', '못여는'); await 눌림(p, '붙일 수 없는 사진이에요', '다시 고르기'); same(await p.run('window.__again'), 1, '사진 고르기를 연 수');
      await 넣기(p, '.fdw input[type=file]', '사진아닌'); await p.sees('붙일 수 없는 사진이에요', { in: '#toast' }); p.errs.length = 0;
    }, { 길이: 35000 }],
    ['B1353', '댓글을 못 받으면 다시 불러오기를 눌러 바로 받음', async (p) => {
      const now = p.net.clock.now(); p.world.db.set('v2/comm/excomm01', { a: PAL.u, n: '보리', lv: 6, t: now - 6e5, x: '조용한 카페를 찾아요', d: 'exdong', dn: '역삼동' }); p.world.db.set('v2/cmt/excmt01', { p: 'excomm01', d: 'exdong', a: PAL.u, n: '보리', lv: 6, t: now - 6e4, x: '다음에 같이 가요' });
      p.world.slow.set('/v2/comm/excomm01', 'cut'); await p.go('?nt=post&nid=excomm01'); await p.sees('댓글을 불러오지 못했어요', { in: '#toast', ms: 15000 }); p.world.slow.delete('/v2/comm/excomm01'); p.world.slow.set('/v2/cmt', 'cut'); await 눌림(p, '댓글을 불러오지 못했어요', '다시 불러오기'); await p.sees('댓글을 불러오지 못했어요', { in: '.cmtsheet' });
      await wait(3400); await p.look(); p.world.slow.delete('/v2/cmt'); await p.tap('다시 불러오기', { in: '.cmtsheet' }); await p.sees('다음에 같이 가요', { in: '.cmtsheet', ms: 1500 }); p.errs.length = 0;
    }, { 길이: 40000 }],
  ]);
  // B1353앱전체: 못 받은 목록마다 다시 불러오기 버튼(사용자 2027-01-02 "앱전체적용인거지")
  const 끊 = (p) => p.world.slow.set('firebase', 'cut'), 잇 = (p) => p.world.slow.delete('firebase');
  // 스스로 다시 받는 때(1초, 2초, 4초 뒤)와 섞이지 않게, 두 번 다시 받은 뒤의 4초 사이에 누른다
  const 다시 = async (p, inn, 볼것, 이을 = () => 잇(p), 안내 = /불러오지 못했어요/) => { await p.sees(안내, { in: inn, ms: 12000 }); await p.sees('다시 불러오기', { in: inn, ms: 500 }); await wait(3300); await p.look(); 이을(); await p.tap('다시 불러오기', { in: inn }); await p.sees(볼것, { in: inn, ms: 2500, what: '다시 불러오기를 눌러도 바로 나오지 않음' }); ok(!await p.has('다시 불러오기', inn), '받은 뒤에도 다시 불러오기가 남음'); p.errs.length = 0; };
  add('목록을 못 받았을 때의 버튼', { phone: phone(ME, SPOT.강남), 전체: true, seed: (db, now, w) => { people(db, now, ME, PAL); db.set('v2/pub/' + PAL.u, { log: [{ t: now - 864e5, a: 1000, r: '콘센트 인증', c: '예시 카페', d: '2026-12-22' }] }); w.inbox = [{ t: now - 6e5, k: 'news', ti: '첫 소식이에요', bo: '', id: 'n0' }]; } }, [
    ['B1353', '알림, 랭킹, 원두 기록, 친구, 내 피드를 못 받으면 다시 불러오기를 눌러 바로 받음', async (p) => {
      const 마이 = async () => { await p.home(); await p.tap('[data-tab=me]'); await p.calm(1200); };
      p.world.slow.set('/push/inbox', 'cut'); await p.go(''); await 마이(); await p.tap('#nbBell'); await 다시(p, '#panel', '첫 소식이에요', () => p.world.slow.delete('/push/inbox')); await p.home();
      끊(p); await p.go(''); await 마이(); await p.tap('전체 랭킹', { in: '#panel' }); await p.tap('누적', { in: '#xinfo' }); await 다시(p, '#xinfo', '보리'); 끊(p); await p.tap('보리', { in: '#xinfo' }); await 다시(p, '#xinfo .pslog', /콘센트 인증/); await p.home();
      끊(p); await p.go(''); await 마이(); await p.tap(/^내 피드와 링크/, { in: '#panel' }); await 다시(p, '#xinfo', /피드를 올리면 이렇게/); await p.home();
      끊(p); await p.go(''); await 마이(); await p.tap('친구 관리', { in: '#panel', calm: 0 }); await 다시(p, '#xinfo', '보리'); await p.home();
    }, { 길이: 120000 }],
    ['B1353', '역, 정류장, 버스 노선의 정보를 못 받으면 다시 불러오기를 눌러 바로 받음', async (p) => {
      const 끊긴 = async (k, f, inn, 볼것) => { p.world.slow.set(k, 'cut'); await f(); await 다시(p, inn, 볼것, () => p.world.slow.delete(k)); };
      await p.go(''); await 끊긴('/sub', () => search(p, '낙성대역', /^낙성대/), '#nsheet', /성수행/); await p.home();
      p.answer('/bus', (q, now) => ({ ts: now, age: 0, more: 0, d: '예시', sv: 1, a: [['146', 300, 2, '간선', 640, '예시차고지', '', '', null, '100100022']] })); await 끊긴('/bus', () => search(p, '강남역', /정류장 번호/), '#nsheet', '146'); 
      await 끊긴('/route', () => p.tap(/^146/, { in: '#nsheet' }), '#nsheet .rvl', { css: '#nsheet .rvl .rvs, #nsheet .rvl > div:not(.msg)' }); await p.home();
    }, { 길이: 90000 }],
  ]);
  const 카카오 = async (p, bad) => { await p.until('window.kakao&&kakao.maps&&kakao.maps.services', 6000, '카카오 도구가 켜지지 않음'); await p.run((bad) => { const S = kakao.maps.services, P = S.Places.prototype, G = S.Geocoder.prototype, k = window.__k9 = window.__k9 || [P.keywordSearch, G.addressSearch], f = (q, cb) => { setTimeout(() => cb([], 'ERROR'), 20); }; P.keywordSearch = bad ? f : k[0]; G.addressSearch = bad ? f : k[1]; }, bad); };
  add('장소를 못 찾았을 때의 버튼', { phone: phone(ME, SPOT.강남), 전체: true, seed: (db, now) => people(db, now, ME) }, [
    ['B1353', '카카오가 답하지 못하면 검색, 길찾기, 내 장소 등록에서 다시 찾기를 눌러 바로 찾음', async (p) => {
      const 못 = '지금은 찾을 수 없어요. 잠시 뒤 다시 해 주세요', 본다 = async (inn) => { await p.sees(못, { in: inn, ms: 9000 }); await p.look(); await 카카오(p, false); await p.tap('다시 찾기', { in: inn }); await p.sees(/^예시빌딩/, { in: inn + ' .row', ms: 4000 }); ok(!await p.has('다시 찾기', inn), '찾은 뒤에도 버튼이 남음'); p.errs.length = 0; await p.home(); };
      await p.go(''); await 카카오(p, true); await search(p, '예시빌딩'); await 본다('#panel');
      await p.go(''); await 카카오(p, true); await p.tap('[data-tab=route]'); await p.tap('도착지 검색'); await p.type('예시빌딩'); await 본다('#panel .rtlist');
      await p.go(''); await 카카오(p, true); await p.tap('#q'); await p.tap('집', { in: '#panel .myp' }); await p.type('예시빌딩'); await 본다('#panel');
    }, { 길이: 70000 }],
  ]);
  const 사진 = '0123abcd' + 'z'.repeat(10), 모두 = (db, now) => { people(db, now, ME, PAL); db.set(X, { ...db.get(X), pp: 사진, rtr: 길셋 }); };
  add('한 줄씩 지운 뒤 되돌리기', { phone: phone(ME, SPOT.강남, { store: { 'cafemap.recentQ': ['연남동', '홍대입구역', '공영주차장'], 'cafemap.rtLast': 'walk' } }), 전체: true, seed: 모두 }, [
    ['B1354', '검색 기록 한 줄과 길찾기 기록 한 줄이 제자리로 돌아오고 다른 기기에서도 남음', async (p, cast) => {
      const 길들 = (q) => q.run('(JSON.parse(localStorage.getItem("cafemap.recentRt")||"[]")||[]).map(function(x){return x.t.name}).join()'), 세길 = '첫째 길,둘째 길,셋째 길', 서버길 = () => Object.values((p.world.db.get(X) || {}).rtr || {}).map((x) => x.t.name).join();
      await p.go(''); await p.tap('#q'); await p.tap('홍대입구역 지우기', { in: '#panel' }); await p.gone('홍대입구역', { in: '#panel .recl' }); await 되돌림(p, '검색 기록을 삭제했어요'); same(await p.run('JSON.parse(localStorage.getItem("cafemap.recentQ")).join()'), '연남동,홍대입구역,공영주차장', '되돌린 뒤'); await p.tap('연남동 지우기', { in: '#panel' }); await p.back(); await p.sees({ css: '#mcundo' }); await wait(300); ok(await p.run('(function(){var a=document.getElementById("mcundo").getBoundingClientRect(),b=document.getElementById("tabbar").getBoundingClientRect();return a.bottom<=b.top})()'), '지도로 나가면 되돌리기 알림이 탭 바를 가림'); await p.look(); await p.home();
      await 되면(() => 길들(p), 세길, '길찾기 기록'); const c = await cast.phone(PC); await c.go(''); await 되면(() => 길들(c), 세길, '다른 기기'); await p.tap('[data-tab=route]'); await p.tap(/둘째 길.* 지우기$/, { in: '#panel' }); await 되면(서버길, '첫째 길,셋째 길', '지운 뒤 서버', 4000);
      await 되돌림(p, '검색 기록을 삭제했어요'); same(await 길들(p), 세길, '되돌린 뒤'); await 되면(서버길, 세길, '되돌린 뒤 서버'); await 다시봄(c); await wait(1500); same(await 길들(c), 세길, '되돌린 뒤 다른 기기');
    }, { 길이: 70000 }],
    ['B1354', '프로필 사진은 되돌리면 그대로고, 두면 사진 파일까지 지워짐', async (p) => {
      const 서버 = () => (p.world.db.get(X) || {}).pp || '', 지움 = async () => { await p.tap({ css: '#panel .xtier' }); await p.tap('사진 지우기', { in: '#panel' }); await p.sees('프로필 사진을 삭제했어요', { in: '#mcundo' }); }, 파일 = () => p.asked('/pic/del').length;
      await p.go(''); await p.tap('[data-tab=me]'); await wait(1500); await 지움(); await 되면(async () => 서버(), '', '지운 뒤 서버', 4000); await 되돌림(p, '프로필 사진을 삭제했어요'); await 되면(async () => 서버(), 사진, '되돌린 뒤 서버'); await wait(5600); same(파일(), 0, '되돌렸는데 사진 파일을 지운 수');
      await 지움(); await wait(5800); same(서버(), '', '그대로 둔 뒤 서버'); ok(파일() > 0, '그대로 두어도 사진 파일이 남음'); p.errs.length = 0;
    }, { 길이: 45000 }],
    ['B1354', '남긴 길을 지우고 바로 새 길을 찾아도 되돌리기 알림이 이 길로 가기를 가리지 않음', async (p) => {
      await route(p, '강남역', '도보'); await p.tapAt(188, 250); await p.tap('이 길로 가기'); await p.sees({ css: '.rtkc' }); await p.home(); await p.run(() => { const s = window.setTimeout; window.setTimeout = (f, t, ...a) => s(f, t === 5000 ? 20000 : t, ...a); });   // 느린 컴퓨터에서도 알림이 있는 동안 보도록
      await p.tap({ css: '.rtkc .sub' }); await p.sees('남긴 길을 삭제했어요', { in: '#mcundo' }); await route(p, '강남역', '도보'); await p.tapAt(188, 250); await p.sees('이 길로 가기'); await 안가림(p, '#rtgo'); await p.look(); await p.tap('이 길로 가기'); await p.sees({ css: '.rtkc' });
    }, { 길이: 50000 }],
    ['B1354', '지도에 남긴 길을 되돌리면 같은 길이 다시 그려짐', async (p) => {
      const 선 = () => p.run('!!cafeMap.getSource("walk")'); await p.go(''); await route(p, '강남역', '도보'); await p.tapAt(188, 250); await p.tap('이 길로 가기'); await p.sees({ css: '.rtkc' }); const nm = await p.text('.rtkc'); await p.home(); const n = p.asked('/walk').length;
      await p.tap({ css: '.rtkc .sub' }); await p.gone({ css: '.rtkc' }); ok(!await 선(), '지운 뒤에도 길이 남음'); await 되돌림(p, '남긴 길을 삭제했어요'); await p.sees({ css: '.rtkc' }); same(await p.text('.rtkc'), nm, '되돌린 길'); await 되면(선, true, '지도에 그린 길'); same(p.asked('/walk').length, n, '되돌릴 때 길을 새로 찾은 수'); await p.go(''); await p.sees({ css: '.rtkc' }, { ms: 6000 });
    }, { 길이: 45000 }],
  ]);
  add('지우기 전에 묻는 창과 수정 제안', { phone: phone(ME, SPOT.강남), 전체: true, seed: (db, now) => { people(db, now, ME); people(db, now, PAL); db.set('v2/fol/' + ME.u + '/' + PAL.u, now - 1e6); db.set('v2/fan/' + PAL.u + '/' + ME.u, now - 1e6); } }, [
    ['B1354', '보낸 친구 신청을 취소할 때 묻고, 닫으면 그대로고, 신청 취소를 눌러야 취소됨', async (p) => {
      const 있음 = () => !!p.world.db.get('v2/fol/' + ME.u + '/' + PAL.u); await p.go(''); await p.tap('[data-tab=me]'); await p.tap('친구 관리', { in: '#panel' }); await p.tap(/^친구 신청/, { in: '#xinfo' }); await p.tap('취소', { in: '.frlayer, .oshbg, #osheet, body' }); await p.sees('친구 신청을 취소할까요?', { in: '#fral' }); await p.look(); await p.tap('닫기', { in: '#fral' }); await p.gone({ css: '#fral' }); ok(있음(), '닫았는데 취소됨');
      await p.tap('취소'); await p.tap('신청 취소', { in: '#fral' }); await p.gone({ css: '#fral' }); ok(!있음(), '취소했는데 서버에 남음'); await p.sees('보낸 친구 신청이 없어요');
    }, { 길이: 40000 }],
    ['B1354', '거둔 수정 제안을 되돌리면 카드와 서버에 같은 제안이 다시 남음', async (p) => {
      const 서버 = () => JSON.stringify(Object.values(p.world.db.get('v2/gone') || {}).map((x) => Object.values(x).map((y) => y && y.t ? 1 : y))), 제안 = async () => { await p.tap({ css: '#panel .ofix' }); };
      await p.go(''); await openCafe(p); await 올림(p); await p.tap('매장 정보', { in: '.otseg' }); await 제안(); await p.tap('문을 닫았어요', { in: '#xinfo' }); await p.tap('보내기', { in: '#xinfo' }); await wait(1500); if (await p.has('확인', '#xinfo')) await p.tap('확인', { in: '#xinfo' }); const 보낸 = 서버(); ok(보낸 !== '[]', '제안이 서버에 없음');
      await 제안(); await p.tap('내 제안 취소', { in: '#xinfo' }); await p.sees('제안을 취소했어요', { in: '#mcundo' }); same(서버(), '[]', '취소한 뒤 서버'); await 안가림(p, '.cbar'); await 되돌림(p, '제안을 취소했어요'); await 되면(async () => 서버(), 보낸, '되돌린 뒤 서버', 4000); await 제안(); await p.sees('내 제안 취소', { in: '#xinfo' });
    }, { 길이: 40000 }],
  ]);
  const 모임 = 'exampleshare0009', 열쇠 = 'examplekey000009';
  add('인증과 초대를 지우기 전에 묻는 창', { phone: phone(ME, SPOT.강남), 전체: true, seed: (db, t) => { people(db, t, ME, PAL); const e = t + 5 * 36e5; db.set('v2/lg/' + 모임, { o: PAL.u, e, t: t - 6e5, k: 열쇠, m: { [PAL.u]: 열쇠 }, i: { [ME.u]: t - 5e5 } }); db.set('v2/lgi/' + ME.u + '/' + 모임, { f: PAL.u, e, k: 열쇠, t: t - 5e5 }); } }, [
    ['B1354', '받은 초대와 첫 인증이 아닌 내 인증을 지울 때 묻고, 닫으면 그대로고, 지우기를 눌러야 지워짐', async (p) => {
      const db = p.world.db, 초대 = () => !!db.get('v2/lgi/' + ME.u + '/' + 모임); await p.sees('보리 님이 위치 공유에 초대했어요', { in: '#fral', ms: 12000 }); await p.tap('보리 님이 위치 공유에 초대했어요', { in: '#fral' }); await p.back(); await p.gone({ css: '#fral' });
      await p.tap('[data-tab=route]'); await p.tap('위치 공유', { in: '#panel' }); const 열기 = async () => { await p.tap({ css: '#xinfo .frtap .frtx' }); await p.tap('초대 지우기'); await p.sees('초대를 지울까요?', { in: '#fral' }); }; await 열기(); await p.look(); await p.back(); await p.gone({ css: '#fral' }); ok(초대(), '닫았는데 초대가 지워짐');
      if (!await p.has('초대 지우기')) await p.tap({ css: '#xinfo .frtap .frtx' }); await p.tap('초대 지우기'); await p.tap('삭제하기', { in: '#fral' }); await 되면(async () => 초대(), false, '지운 뒤 서버의 초대', 5000); await p.home();
      const nm = await openCafe(p); await p.tap('공유', { in: '#panel' }); await p.tap('공유', { in: '#omenu' }); await p.tap('링크 복사', { in: '#vsheet' }); await p.until('window.__did.copy.length', 3000, '링크가 복사되지 않음'); const id = (await p.run('window.__did.copy[0]')).split('/c/')[1], 내인증 = () => !!(db.get('v2/seats/' + id) || {})[keyOf(ME, id)];
      db.set('v2/seats/' + id + '/astranger0001', { o: 1, c: 'n', t: p.net.clock.now() - 864e5 }); await p.go(''); await openCafe(p, nm); await p.move(await spotOf(p, nm), { speed: null }); await 올림(p); await p.sees('1명 인증', { in: '#panel' }); await p.tap('콘센트 인증하기', { in: '#panel' }); await p.tap({ css: '#osheet .oshop' }, { nth: 0 }); await p.tap('인증하기', { in: '#osheet .oshgo, #osheet' }); await p.sees({ css: '#panel .ommine' }, { ms: 6000 }); await cheer(p); ok(내인증(), '인증이 서버에 없음');
      if (!await p.has('인증 수정하기', '#panel')) { await p.home(); await openCafe(p, nm); await 올림(p); } const 묻기 = async () => { await p.tap('인증 수정하기', { in: '#panel' }); await p.tap('내 인증 삭제', { in: '#osheet' }); await p.sees('인증을 지울까요?', { in: '#xinfo' }); }; await 묻기(); await p.look(); await p.tap('취소', { in: '#xinfo' }); await wait(500); ok(내인증(), '취소했는데 인증이 지워짐');
      if (await p.has({ css: '#osheet.on' })) await p.back(); await 묻기(); await p.tap('삭제', { in: '#xinfo' }); await 되면(async () => 내인증(), false, '지운 뒤 서버의 인증', 5000);
    }, { 길이: 90000 }],
  ]);
  const 들깨 = 'exampleuser0009', 막음 = 'v2/blk/' + ME.u + '/' + PAL.u;
  add('거절, 차단 풀기, 숨김 풀기, 답변', { phone: phone(ME, SPOT.강남, { store: { 'cafemap.hideUsers': { [들깨]: '들깨' } } }), 전체: true, seed: (db, now) => { people(db, now, ME); people(db, now, PAL); db.set('v2/fol/' + PAL.u + '/' + ME.u, now - 1e6); db.set('v2/fan/' + ME.u + '/' + PAL.u, now - 1e6); db.set('v2/feedback/exfbre1', { k: 'etc', m: '예시로 쓴 문의', t: now - 864e5, u: ME.u }); db.set('v2/fbreply/exfbre1', { m: '예시 답변입니다', t: now - 36e5 }); } }, [
    ['B1354', '받은 친구 신청을 거절할 때 묻고, 차단과 숨김은 풀어도 되돌릴 수 있음', async (p) => {
      const db = p.world.db, 신청 = () => !!db.get('v2/fol/' + PAL.u + '/' + ME.u); await p.go(''); await p.tap('[data-tab=me]'); await p.tap('친구 관리', { in: '#panel' }); await p.tap(/^친구 신청/, { in: '#xinfo' });
      await p.tap('거절'); await p.sees('친구 신청을 거절할까요?', { in: '#fral' }); await p.look(); await p.tap('닫기', { in: '#fral' }); await p.gone({ css: '#fral' }); ok(신청(), '닫았는데 거절됨'); await p.tap('거절'); await p.tap('거절', { in: '#fral' }); await p.gone({ css: '#fral' }); ok(!신청(), '거절했는데 신청이 남음'); await p.sees('받은 친구 신청이 없어요'); await p.home();
      db.set(막음, p.net.clock.now() - 1e6); await p.go(''); await p.tap('[data-tab=me]'); await p.tap('친구 관리', { in: '#panel' }); await p.tap('친구 관리 메뉴', { in: '#xinfo' }); await p.tap('차단 관리'); await p.sees('보리'); await p.tap('풀기'); await p.sees('차단한 사람이 없어요'); await 되면(async () => !!db.get(막음), false, '푼 뒤 서버의 차단'); await 되돌림(p, '차단을 풀었어요'); await 되면(async () => !!db.get(막음), true, '되돌린 뒤 서버의 차단'); await p.gone('차단한 사람이 없어요'); await p.home();
      const 숨김 = () => p.run('JSON.stringify(JSON.parse(localStorage.getItem("cafemap.hideUsers")))'), 처음 = await 숨김(); await settings(p); await p.tap(/^숨긴 사용자/, { in: '#panel' }); await p.tap('풀기', { in: '#xinfo' }); await p.sees('숨긴 사용자가 없어요', { in: '#xinfo' }); same(await 숨김(), '{}', '푼 뒤 숨긴 사용자'); await 되돌림(p, '숨김을 풀었어요'); await p.sees('들깨', { in: '#xinfo' }); same(await 숨김(), 처음, '되돌린 뒤 숨긴 사용자');
    }, { 길이: 80000 }],
    ['B1353', '문의는 왔는데 답변만 못 받으면 다시 불러오기를 눌러 바로 받음', async (p) => {
      p.world.slow.set('/v2/fbreply', 'cut'); await p.go(''); await p.tap('[data-tab=me]'); await p.tap(/^문의와 제보/, { in: '#panel' }); await p.tap(/^내 문의/, { in: '#xinfo' }); await p.tap(/예시로 쓴 문의/, { in: '#xinfo' }); await 다시(p, '#xinfo', '예시 답변입니다', () => p.world.slow.delete('/v2/fbreply'));
    }, { 길이: 40000 }],
  ]);
}

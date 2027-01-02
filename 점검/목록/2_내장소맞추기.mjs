// B1174 내 장소는 같은 계정의 모든 기기에서 같고, 다른 사람에게는 보이지 않는다(사용자 2026-12-27)
import { ok, same, settings, wait, 사람 } from '../틀/손.mjs';
const { ME, PAL, SPOT, phone, people } = 사람;
const NEW = { u: 'u-new', n: '새싹', s: 'snew' + 'a'.repeat(20) };   // 가짜 구글 로그인이 주는 계정
const seed = (db, now) => people(db, now, ME, PAL, NEW), R = 'v2/myp/' + ME.u, PC = { ...phone(ME, SPOT.강남), phone: 'pc', w: 1366, h: 768 };
// 카카오가 찾아 주는 지어낸 곳들
const AT = { 가온빌라: [127.0301, 37.5001], 나래빌딩: [127.0251, 37.4951], 다솜상가: [127.0331, 37.5031], 라온회관: [127.0221, 37.4921], 마루센터: [127.0351, 37.4941], 바다학원: [127.0201, 37.5021] };
const MORE = 'window.__kakaoMore=' + JSON.stringify(Object.keys(AT).map((n, i) => ({ id: '910' + i, place_name: n, x: String(AT[n][0]), y: String(AT[n][1]), address_name: '예시로 ' + (i + 1), road_address_name: '예시로 ' + (i + 1), category_name: '', category_group_code: '' })));
const 곳 = (x) => Object.keys(AT).find((n) => AT[n][0] === x.lng && AT[n][1] === x.lat) || '?', 이름 = (x) => ({ home: '집', work: '회사', school: '학교' })[x.k] || x.n;
const 기기 = async (p) => (await p.run('JSON.parse(localStorage.getItem("cafemap.myPlaces")||"[]")||[]')).map((x) => 이름(x) + ' ' + 곳(x)).sort().join(', ');
const 서버 = (p, r = R) => { const v = p.world.db.get(r) || {}; return Object.keys(v).filter((k) => !v[k].d).map((k) => ((({ home: '집', work: '회사', school: '학교' })[k]) || v[k].n) + ' ' + 곳(v[k])).sort().join(', '); };
const 되면 = async (f, want, what, ms = 9000) => { const t = Date.now(); let v; while (Date.now() - t < ms) { if ((v = await f()) === want) return; await wait(120); } same(v, want, what); };
const 켬 = async (p) => { await p.before(MORE); await p.go(''); };
const 검색 = async (p) => { if (!await p.has({ css: '#panel .myphd' })) await p.tap('#q'); await p.sees({ css: '#panel .myphd' }); };
const 고름 = async (p, q) => { await p.type(q); await p.tap(new RegExp('^' + q), { in: '#panel .row' }); };
const 등록 = async (p, k, q) => { await 검색(p); if (await p.has({ css: '#panel .mypi:not(.empty)' })) { await p.tap('내 장소 편집', { in: '#panel' }); await p.tap(k, { in: '#xinfo' }); } else await p.tap(k, { in: '#panel .myp' }); await 고름(p, q); await p.home(); };
const 직접 = async (p, q, nm) => { await 검색(p); await p.tap('내 장소 편집', { in: '#panel' }); await p.tap('직접 입력', { in: '#xinfo' }); await 고름(p, q); await p.type(nm, '#xinfo input'); await p.tap('저장', { in: '#xinfo' }); await p.home(); };
const 고침 = async (p, k, what, q) => { await 검색(p); await p.tap('내 장소 편집', { in: '#panel' }); await p.tap(k, { in: '#xinfo' }); await p.tap(what, { in: '#xinfo' }); if (q) await 고름(p, q); await p.home(); };
const 핀 = (p) => p.run('document.querySelectorAll(".mypmk").length'), 끊 = (p) => p.world.slow.set('firebase', 'cut'), 잇 = (p) => p.world.slow.delete('firebase');
const 나감 = async (p) => { await settings(p); await p.tap('로그아웃', { in: '#panel' }); await p.calm(1500); await p.home(); };
const 들어옴 = async (p) => { await p.tap('[data-tab=me]'); await p.tap(/로그인/, { in: '#panel' }); await p.until('window.__gsi', 5000, '구글 로그인을 못 불러옴'); await p.run(() => { __gsi.callback({ credential: 'x' }); }); await p.until('JSON.parse(localStorage.getItem("cafemap.auth")||"{}").u==="u-new"', 6000, '로그인이 안 됨'); await wait(1500); };
const 흔적 = (p) => p.run((l) => Object.keys(localStorage).filter((k) => l.some((v) => localStorage[k].includes(v))).join(','), Object.values(AT).map((a) => String(a[1])));
export default function (add) {
  add('내 장소 이름과 자판', { phone: phone(ME, SPOT.강남), seed }, [
    ['B1387', '장소 이름의 마지막 글자가 끝나지 않은 채 자판의 완료를 눌러도 그 이름으로 저장됨', async (p) => {
      await 켬(p); await 등록(p, '집', '가온빌라'); await 검색(p); await p.tap('내 장소 편집', { in: '#panel' }); await p.tap('직접 입력', { in: '#xinfo' }); await 고름(p, '나래빌딩'); await p.sees('이름을 붙여 주세요'); await p.tap('#xinfo input');
      await p.cdp('Input.insertText', { text: '헬스' }); await p.cdp('Input.imeSetComposition', { text: '장', selectionStart: 1, selectionEnd: 1 }); await wait(300); for (const type of ['rawKeyDown', 'char', 'keyUp']) await p.cdp('Input.dispatchKeyEvent', { type, key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: type === 'char' ? '\r' : undefined });
      await p.gone('이름을 붙여 주세요'); await 되면(() => 기기(p), '집 가온빌라, 헬스장 나래빌딩', '저장된 내 장소');
    }, { 길이: 40000 }],
  ]);
  add('내 장소를 폰과 컴퓨터에서', { phone: phone(ME, SPOT.강남), seed }, [
    ['B1174', '폰에서 등록한 집이 컴퓨터에 나오고, 컴퓨터에서 바꾸고 폰에서 지운 것도 서로 옮겨짐', async (p, cast) => {
      await 켬(p); await 등록(p, '집', '가온빌라'); await 되면(() => 서버(p), '집 가온빌라', '서버의 내 장소');
      const c = await cast.phone(PC); await 켬(c); await 되면(() => 기기(c), '집 가온빌라', '컴퓨터의 내 장소'); ok(await 핀(c) === 1, '컴퓨터 지도에 집이 없음'); await c.tap('#q'); await c.sees('집', { in: '#panel .mypi:not(.empty)' }); await c.look();
      await c.home(); await 고침(c, '집', '장소 변경', '나래빌딩'); await 되면(() => 서버(p), '집 나래빌딩', '바꾼 뒤 서버의 내 장소');
      await p.leave(); await wait(3100); await p.enter(); await 되면(() => 기기(p), '집 나래빌딩', '컴퓨터에서 바꾼 뒤 폰의 내 장소');
      await 고침(p, '집', '삭제'); await 되면(() => 서버(p), '', '지운 뒤 서버의 내 장소'); same(JSON.stringify(Object.keys(p.world.db.get(R + '/home')).sort()), '["d","m"]', '지운 뒤 서버에 남은 것');
      await c.leave(); await wait(3100); await c.enter(); await 되면(() => 기기(c), '', '폰에서 지운 뒤 컴퓨터의 내 장소'); ok(await 핀(c) === 0, '지운 집이 컴퓨터 지도에 남음'); await c.go(''); await wait(1200); await p.go(''); await wait(1200); same(await 기기(c) + await 기기(p) + 서버(p), '', '다시 들어온 뒤 되살아난 내 장소');
      p.world.db.set(R + '/home', { d: true, m: p.net.clock.now() + 36e5 }); await p.go(''); await wait(1200); await 등록(p, '집', '다솜상가'); await 되면(() => 서버(p), '집 다솜상가', '시계가 앞선 기기에서 지운 뒤 다시 등록한 집이 서버에'); await wait(800); same(await 기기(p), '집 다솜상가', '다시 등록한 집이 이 기기에');
      const bad = p.world.db.log.filter((x) => /myp/.test(x.path) && x.bad); ok(!bad.length, '규칙에 막힌 쓰기 ' + JSON.stringify(bad[0]));
    }, { 길이: 70000 }],
  ]);
  add('내 장소를 두 기기에서 같이 바꿈', { phone: phone(ME, SPOT.강남), seed, 전체: true }, [
    ['B1174', '인터넷이 끊긴 채 두 기기에서 다르게 바꾸면 나중에 바꾼 것이 양쪽에 남음', async (p, cast) => {
      await 켬(p); const c = await cast.phone(PC); await 켬(c); await 등록(p, '집', '가온빌라'); await 되면(() => 서버(p), '집 가온빌라', '서버의 내 장소'); await c.leave(); await wait(3100); await c.enter(); await 되면(() => 기기(c), '집 가온빌라', '컴퓨터의 내 장소');
      끊(p); await 고침(p, '집', '장소 변경', '나래빌딩'); await p.leave(); 잇(p); await wait(300); await 고침(c, '집', '장소 변경', '다솜상가'); await 되면(() => 서버(p), '집 다솜상가', '컴퓨터에서 나중에 바꾼 뒤 서버'); await p.enter(); await 되면(() => 기기(p), '집 다솜상가', '먼저 바꾼 폰'); await wait(1500); same(서버(p), '집 다솜상가', '폰이 돌아온 뒤 서버');
      끊(p); await 고침(c, '집', '장소 변경', '라온회관'); await c.leave(); await 고침(p, '집', '장소 변경', '마루센터'); 잇(p); await 되면(() => 서버(p), '집 마루센터', '이어진 뒤 서버', 20000); await c.enter(); await 되면(() => 기기(c), '집 마루센터', '먼저 바꾼 컴퓨터'); await wait(1500); same(서버(p), '집 마루센터', '컴퓨터가 돌아온 뒤 서버'); p.errs.length = c.errs.length = 0;
    }, { 길이: 90000 }],
    ['B1174', '끊긴 채 지우고 앱을 껐다 켜도 지워진 채로 다른 기기까지 옮겨짐', async (p, cast) => {
      const c = cast.phones[1] || await cast.phone(PC); await 켬(p); await 켬(c); await 직접(p, '바다학원', '영어'); await 되면(async () => /영어 바다학원/.test(서버(p)) + '', 'true', '직접 입력한 곳이 서버에'); await c.leave(); await wait(3100); await c.enter(); await 되면(async () => /영어 바다학원/.test(await 기기(c)) + '', 'true', '직접 입력한 곳이 컴퓨터에');
      끊(p); await 고침(p, '영어', '삭제'); await p.go(''); await wait(800); 잇(p); await 되면(async () => /영어/.test(서버(p)) + '', 'false', '지운 곳이 서버에', 20000); await c.leave(); await wait(3100); await c.enter(); await 되면(async () => /영어/.test(await 기기(c)) + '', 'false', '지운 곳이 컴퓨터에'); p.errs.length = c.errs.length = 0;
    }, { 길이: 90000 }],
  ]);
  const T0 = 1766000000000, 남 = (k, q, n, t) => ({ k, n, p: q, lat: AT[q][1], lng: AT[q][0], t: T0 + t });
  add('이 기기에만 있던 내 장소', { phone: phone(ME, SPOT.강남, { store: { 'cafemap.myPlaces': [남('home', '가온빌라', '', 1), 남('etc', '나래빌딩', '헬스장', 5), 남('etc', '다솜상가', '도서관', 6)] } }), seed: (db, now) => { seed(db, now); const v = (q, n, t) => ({ n, lat: AT[q][1], lng: AT[q][0], t: T0 + t, m: T0 + t }); db.set(R, { work: v('라온회관', '', 2), ['e' + (T0 + 3).toString(36)]: v('마루센터', '작업실', 3), ['e' + (T0 + 4).toString(36)]: v('바다학원', '영어', 4), ['e' + (T0 + 2).toString(36)]: v('나래빌딩', '헬스장', 2) }); } }, [
    ['B1174', '전에 이 기기에만 저장한 곳과 계정의 것이 합쳐지고, 직접 입력은 나중 것 세 곳만 남음', async (p) => {
      await 켬(p); const 답 = '도서관 다솜상가, 영어 바다학원, 집 가온빌라, 헬스장 나래빌딩, 회사 라온회관'; await 되면(() => 기기(p), 답, '합친 뒤 이 기기'); await 되면(() => 서버(p), 답, '합친 뒤 서버'); await 검색(p); await p.look();
    }],
  ]);
  add('로그인하지 않은 기기의 내 장소', { phone: phone(null, SPOT.강남), seed }, [
    ['B1174', '로그인하지 않으면 이 기기에만 두고, 로그인하면 그대로 계정에 올라감', async (p) => {
      await 켬(p); await 등록(p, '집', '가온빌라'); await 고침(p, '집', '장소 변경', '나래빌딩'); await wait(800); same(await 기기(p), '집 나래빌딩', '이 기기'); ok(!p.world.db.log.some((x) => /myp/.test(x.path)) && !p.world.db.get('v2/myp'), '로그인하지 않았는데 내 장소가 서버로 감');
      await 들어옴(p); await 되면(() => 서버(p, 'v2/myp/u-new'), '집 나래빌딩', '로그인한 뒤 서버'); same(await 기기(p), '집 나래빌딩', '로그인한 뒤 이 기기');
    }, { 길이: 50000 }],
  ]);
  add('여럿이 쓰는 컴퓨터의 내 장소', { phone: phone(ME, SPOT.강남), seed }, [
    ['B1174', '로그아웃하거나 다른 계정으로 로그인하면 앞 사람의 집이 보이지도 올라가지도 않고, 못 올린 것은 그 사람이 돌아오면 올라감', async (p) => {
      await 켬(p); await 등록(p, '집', '가온빌라'); await 되면(() => 서버(p), '집 가온빌라', '서버'); await 검색(p); await p.tap('집', { in: '#panel .myp' }); await p.calm(2500, 1); await p.look(); await p.home(); await 나감(p); same(await 기기(p), '', '로그아웃한 뒤 이 기기'); same(await 핀(p), 0, '로그아웃한 뒤 지도의 내 장소'); same(await 흔적(p), '', '로그아웃한 뒤 집의 좌표가 남은 저장 이름'); await 검색(p); ok(!await p.has({ css: '#panel .mypi:not(.empty)' }), '로그아웃했는데 검색에 앞 사람의 내 장소가 나옴'); await p.look(); await p.home();
      await 들어옴(p); same(await 기기(p), '', '다른 계정으로 로그인한 뒤 이 기기'); ok(!p.world.db.get('v2/myp/u-new'), '앞 사람의 내 장소가 새 계정에 올라감'); same(서버(p), '집 가온빌라', '앞 사람의 서버');
      const 나 = async (w) => { await p.run((a) => { localStorage.setItem('cafemap.auth', JSON.stringify(a)); }, { u: w.u, r: 'r-' + w.u, p: 'google', n: w.n, e: w.u + '@example.com', s: w.s }); await p.go(''); };
      await 나(ME); await 되면(() => 기기(p), '집 가온빌라', '돌아온 뒤 이 기기'); 끊(p); await 등록(p, '회사', '다솜상가'); await 나감(p); same(await 기기(p), '', '못 올린 채 로그아웃한 뒤 이 기기'); same(await 핀(p), 0, '못 올린 채 로그아웃한 뒤 지도'); 잇(p); await 나(NEW); await wait(2000); same(await 기기(p), '', '못 올린 채 다른 계정으로 로그인한 뒤 이 기기'); ok(!p.world.db.get('v2/myp/u-new'), '못 올린 앞 사람의 회사가 새 계정에 올라감');
      await 나(ME); await 되면(() => 서버(p), '집 가온빌라, 회사 다솜상가', '돌아온 뒤 서버'); await 되면(() => 기기(p), '집 가온빌라, 회사 다솜상가', '돌아온 뒤 이 기기'); same(await p.run('localStorage.getItem("cafemap.mypOut")'), 'null', '올린 뒤에도 따로 남은 것'); p.errs.length = 0;
    }, { 길이: 110000 }],
    ['B1174', '내 장소는 본인만 읽고 쓰고, 옛것이나 모양이 다른 것은 서버가 받지 않으며, 주소에 좌표가 없음', async (p) => {
      const db = p.world.db, v = { n: '', lat: 37.5, lng: 127, t: 1, m: p.net.clock.now() }, no = (x, u = ME.u, k = 'home') => !!db.write(R + '/' + k, x, u); db.set(R, null); ok(!no(v), '맞는 값을 막음'); ok(db.canRead(R, ME.u), '본인이 못 읽음'); for (const u of [PAL.u, null]) { ok(!db.canRead(R, u), '남이 읽음'); ok(!db.canRead('v2/myp', u), '남이 모두 읽음'); ok(no(v, u), '남이 씀'); } ok(!db.canRead('v2/myp', ME.u), '본인이 모두의 것을 읽음');
      for (const [x, k] of [[{ ...v, m: v.m - 1 }], [{ ...v, p: '주소' }], [{ ...v, lat: 91 }], [{ ...v, n: '가'.repeat(41) }], [{ ...v, m: v.m + 2 * 864e5 }], [{ d: true }], [{ d: true, m: v.m, lat: 1 }], [{ d: 1, m: v.m }], ['글자'], [{ m: v.m }], [v, 'etc'], [v, 'e' + 'a'.repeat(11)]]) ok(no(x, ME.u, k), '받으면 안 되는 값을 받음 ' + JSON.stringify(x).slice(0, 60) + ' ' + (k || '')); ok(!no({ d: true, m: v.m + 1 }), '지운 표시를 막음');
      const l = await p.run((l) => performance.getEntriesByType('resource').map((e) => decodeURIComponent(e.name)).filter((u) => /firebaseio/.test(u) && l.some((v) => u.includes(v))), Object.values(AT).map((a) => String(a[1]))); ok(!l.length, '주소에 좌표가 있음');
    }],
  ]);
}

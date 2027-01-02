// 코드를 정리하며 읽다가 찾은 버그(B1328~B1342). 드문 차례로 누르거나 인터넷이 끊겨야 나는 것이 많아, 끊기와 늦추기로 그 차례를 만들어서 본다.
import { ok, same, near, wait, alone, openCafe, search, settings, route, sharing, G, icons, cheer, spotOf, 사람 } from '../틀/손.mjs';
const { ME, PAL, SPOT, phone, people, own } = 사람, NEW = { u: 'u-new', n: '새싹', s: 'snew' + 'a'.repeat(20) };   // NEW: 가짜 구글 로그인이 주는 계정
const 가족 = (db, now) => people(db, now, ME, PAL);
const cid = async (p) => { for (let k = 0; k < 60; k++) { const l = p.asked('/share').filter((x) => x.q.c); if (l.length) return l[l.length - 1].q.c; await wait(50); } throw new Error('카페 이름표를 알 수 없음'); };
const up = async (p) => { await p.drag(188, 440, 188, 60, 160); await p.calm(1500); };
const 까지 = async (f, ms, why) => { for (let k = 0; k < ms / 100; k++) { if (await f()) return; await wait(100); } throw new Error(why); };
const 끊 = (p, ...at) => { for (const k of at.length ? at : ['firebase', 'relay']) p.world.slow.set(k, 'cut'); }, 잇 = async (p) => { p.world.slow.clear(); await p.run('dispatchEvent(new Event("online"))'); };
const 내것 = (p, u = ME.u) => p.world.db.get('v2/xp/' + u) || {}, 줄 = (p, r, u) => Object.values(내것(p, u).log || {}).filter((e) => e.r === r);
const 가까이 = async (p, nm) => { nm = nm || await openCafe(p); await p.home(); await p.move(await spotOf(p, nm), { speed: null }); await openCafe(p, nm); await up(p); return nm; };
const 고르기 = async (p) => { await p.tap('콘센트 인증하기', { in: '#panel' }); await p.tap({ css: '#osheet .oshop' }, { nth: 0 }); }, 누르기 = (p) => p.tap('인증하기', { in: '#osheet .oshgo, #osheet', calm: 0 });
const 지우기 = async (p) => { await p.tap('인증 수정하기', { in: '#panel' }); await p.tap('내 인증 지우기', { in: '#osheet', calm: 0 }); await wait(400); if (await p.has('지우기', '#xinfo')) await p.tap('지우기', { in: '#xinfo', calm: 0 }); };
export default function (add) {
  const 하나 = (no, title, f, o = {}) => add(no + ' ' + title.slice(0, 24), { 전체: true, phone: o.phone || phone(ME), seed: o.seed || 가족 }, [[no, title, f, { 길이: o.길이 || 60000 }]]);
  // ----- 원두와 계정 -----
  const 옛기록 = (now) => [...Array(299)].map((_, k) => ({ t: now - 9e8 + k * 1e5, a: 100, r: '피드 올리기', c: '예시 카페 ' + k })).concat([{ t: now - 8e8, a: 5000, r: '새로 연 카페 20곳 달성' }]);
  하나('B1328', '원두 기록이 300줄을 넘어도 전에 받은 달성 원두가 빠지지 않음', async (p) => {
    await p.go(''); await wait(6000); same(내것(p).xp, 50000, '모은 원두'); same(내것(p).mo, 20, '새로 연 카페 달성'); same(줄(p, '새로 연 카페 20곳 달성').length, 1, '받은 달성 기록');
  }, { seed: (db, now) => { 가족(db, now); db.set('v2/xp/' + ME.u, { xp: 50000, nick: ME.n, nickOk: 1, rv: 5, mo: 20, log: 옛기록(now) }); } });
  하나('B1328', '새로 연 카페 원두를 받은 것이 그 카페의 인증에도 적힘', async (p) => {
    await 까지(() => ((내것(p).vote || {}).abc || [])[5] === 1, 9000, '인증에 적히지 않음: ' + JSON.stringify((내것(p).vote || {}).abc));
  }, { seed: (db, now) => { 가족(db, now); const t = now - 5e6; db.set('v2/xp/' + ME.u, { xp: 9000, nick: ME.n, nickOk: 1, rv: 5, mo: 1, vote: { abc: [1, 2, 2500, t] }, log: [{ t: t - 9, a: 1000, r: '로그인' }, { t, a: 1000, r: '콘센트 인증', c: '예시 카페', k: 'abc' }, { t, a: 1500, r: '새로 연 카페', c: '예시 카페' }] }); } });
  하나('B1329', '인터넷이 끊긴 채 인증을 취소하고 다시 들어와도 원두 기록에 그 인증이 남지 않음', async (p) => {
    const nm = await 가까이(p), id = await cid(p), 있음 = () => !!(내것(p).vote || {})[id]; await 고르기(p); await 누르기(p); await cheer(p); await 까지(() => 있음() && p.world.db.get('v2/seats/' + id), 8000, '인증이 안 올라감');
    끊(p, 'firebase'); await 지우기(p); await wait(1200); ok(있음(), '끊기지 않아 볼 수 없음'); p.world.slow.clear(); await p.go(''); await 까지(() => !p.world.db.get('v2/seats/' + id), 9000, '취소한 인증이 서버에 남음'); await 까지(() => 줄(p, '인증 취소').length, 9000, '취소가 원두 기록에 안 올라감');
    await wait(2500); ok(!있음(), '취소한 인증이 원두 기록에 남음'); same(줄(p, '인증 취소').length, 1, '취소 줄'); await openCafe(p, nm); await up(p); await p.sees('콘센트 인증하기', { in: '#panel' });
  }, { 길이: 90000 });
  하나('B1329', '인증이 올라가는 사이에 취소해도 서버에 인증이 남지 않음', async (p) => {
    await 가까이(p); const id = await cid(p); await 고르기(p); let 놓기; p.world.slow.set('/v2/seats', new Promise((r) => { 놓기 = r; })); await 누르기(p); await cheer(p); p.world.slow.delete('/v2/seats');
    await 지우기(p); await wait(1500); 놓기(); await wait(3500); ok(!p.world.db.get('v2/seats/' + id), '취소한 인증이 서버에 남음');
  }, { 길이: 90000 });
  하나('B1330', '인증한 카페의 부탁을 서버에서 못 지우고 나갔다 와도 돌려받은 부탁이 다시 보이지 않고, 이어지면 지워짐', async (p) => {
    const db = p.world.db, nm = await openCafe(p), id = await cid(p); db.set('v2/asks/' + id + '/' + own(db, ME, id), { a: 2000, t: p.net.clock.now() - 864e5 }); db.set('v2/asks/' + id + '/' + own(db, PAL, id), { a: 1000, t: p.net.clock.now() - 864e5 }); await p.go(''); await wait(1500);
    await 가까이(p, nm); p.world.slow.set('/v2/asks', 'deny'); await 고르기(p); await 누르기(p); await cheer(p); await 까지(() => 내것(p).sp === 3000, 8000, '건 원두가 안 돌아옴 ' + 내것(p).sp); same(Object.keys(db.get('v2/asks/' + id)).length, 2, '막힌 부탁');
    await p.go(''); await wait(2500); await openCafe(p, nm); await up(p); ok(!await p.has({ css: '#panel .omask' }), '돌려받은 부탁이 다시 보임'); p.world.slow.clear(); await p.go(''); await 까지(() => !db.get('v2/asks/' + id), 12000, '부탁이 서버에 남음'); await wait(1500); same(내것(p).sp, 3000, '쓴 원두'); same(줄(p, '인증 부탁').length, 1, '친구 부탁으로 받은 원두');
  }, { 길이: 120000, seed: (db, now) => { 가족(db, now); db.set('v2/xp/' + ME.u + '/sp', 5000); db.set('v2/xp/' + ME.u + '/spl', [{ t: now - 1e6, a: 3000, r: '닉네임 바꾸기' }, { t: now - 864e5, a: 2000, r: '인증 부탁' }]); } });
  하나('B1330', '부탁이 올라가는 사이에 다른 카페에도 걸면 가진 원두보다 많이 걸리지 않음', async (p) => {
    const 걸기 = async () => { await up(p); await p.tap('원두 걸고 인증 부탁하기', { in: '#panel' }); await p.tap('원두 걸기', { in: '#xinfo', calm: 0 }); await wait(500); }, 보던 = await p.run('(function(){var c=cafeMap.getCenter();return JSON.stringify({center:[c.lng,c.lat],zoom:cafeMap.getZoom()})})()'), 첫 = await openCafe(p); let 놓기; p.world.slow.set('/v2/asks', new Promise((r) => { 놓기 = r; })); await 걸기(); ok(!await p.has('원두가 모자라요', '#xinfo'), '원두가 처음부터 모자라 볼 수 없음'); await p.tap('취소', { in: '#xinfo' }); await p.home();
    await p.run('cafeMap.jumpTo(' + 보던 + ')'); await wait(900); await p.calm(3000, 1); let 둘 = ''; for (const c of (await alone(p, 150, 540, 1)).filter((a) => a.name !== 첫).slice(0, 8)) { await p.tapAt(c.x, c.y); await p.calm(1200); 둘 = await p.has({ css: '#panel h1.hcopy' }) ? await p.text('#panel h1.hcopy') : ''; if (둘 && 둘 !== 첫) break; if (둘) { await p.back(); await wait(500); await p.run('cafeMap.jumpTo(' + 보던 + ')'); await p.calm(1500, 1); } } ok(둘 && 둘 !== 첫, '다른 카페를 못 열어 볼 수 없음'); await 걸기(); p.world.slow.clear(); 놓기(); await wait(2500);
    same(Object.values(p.world.db.get('v2/asks') || {}).filter((x) => x && Object.values(x).some((y) => y && y.a >= 1000)).length, 1, '원두 2,500으로 2,000씩 건 부탁 수');
  }, { seed: (db, now) => { 가족(db, now); db.set('v2/xp/' + ME.u + '/xp', 2500); } });
  하나('B1331', '콘센트 인증을 한 뒤에 위치를 계속 재지 않음', async (p) => {
    // 매장 자리를 이미 알고 방금 잰 위치가 있으면 누르자마자 통과한다. 그때가 문제였다
    await p.until('window.kakao&&kakao.maps&&kakao.maps.services&&kakao.maps.services.Places', 8000, '카카오 도구가 켜지지 않음');
    await p.run(() => { const S = kakao.maps.services; S.Places.prototype.keywordSearch = function (q, cb) { const L = []; for (let i = 0; i < CAFES.name.length; i++) if (CAFES.name[i] === q) L.push({ id: String(CAFES.kid[i]), y: CAFES.lat[i] / 1e5, x: CAFES.lng[i] / 1e5 }); setTimeout(() => { window.__매장 = L.length; cb(L, S.Status.OK, {}); }, 30); }; });
    const nm = await 가까이(p); await p.tap('콘센트 인증하기', { in: '#panel' }); await p.until('window.__매장>0', 4000, '매장 자리를 못 받아 볼 수 없음'); await wait(400); const at = await spotOf(p, nm); await p.move(at, { speed: null }); await wait(300);
    const 전 = await p.run('__J.geoOn()'); await p.tap({ css: '#osheet .oshop' }, { nth: 0 }); await wait(400); await 누르기(p); await cheer(p); await wait(1500); ok(내것(p).vote, '인증이 안 됨'); same(await p.run('__J.geoOn()'), 전, nm + '에서 인증한 뒤 위치를 재는 수');
  });
  하나('B1332', '로그인이 저절로 풀리면 앞 계정의 찜과 최근 길찾기가 이 기기에 남지 않음', async (p) => {
    await 까지(() => p.run('localStorage.getItem("cafemap.auth")').then((v) => !v || v === 'null'), 15000, '로그인이 풀리지 않아 볼 수 없음'); await wait(600);
    same(await p.run('["want","recentRt"].map(function(k){var v=JSON.parse(localStorage.getItem("cafemap."+k)||"null");return v?Object.keys(v).length:0}).join()'), '0,0', '남은 찜과 길찾기');
  }, { phone: (now) => { const q = phone(ME, SPOT.강남, { store: { 'cafemap.want': { abc: 1 }, 'cafemap.recentRt': [{ f: { me: true }, t: { name: '콩이가 찾은 곳', lat: 37.55, lng: 126.97 }, at: now - 864e5 }] } }); q.store['cafemap.auth'].r = 'x-' + ME.u; return q; } });
  하나('B1332', '못 올린 인증이 로그아웃해도 같은 계정으로 다시 로그인하면 올라감', async (p) => {
    await 가까이(p); const id = await cid(p); await 고르기(p); 끊(p, 'firebase'); await 누르기(p); await cheer(p); await p.home(); await settings(p); await p.tap('로그아웃', { in: '#panel' }); await wait(800); await 잇(p); ok(!p.world.db.get('v2/seats/' + id), '끊기지 않아 볼 수 없음');
    if (await p.has('닫기', '#panel')) await p.tap('닫기', { in: '#panel' }); await p.tap('[data-tab=me]'); await p.tap(/로그인/, { in: '#panel' }); await p.until('window.__gsi', 5000, '구글 로그인을 못 불러옴'); await p.run(() => { __gsi.callback({ credential: 'x' }); }); await 까지(() => p.world.db.get('v2/seats/' + id), 15000, '다시 로그인했는데 인증이 안 올라감');
  }, { 길이: 90000, phone: phone(NEW), seed: (db, now) => people(db, now, NEW, PAL) });
  하나('B1332', '승차 알림을 거는 사이에 로그아웃하면 서버의 답이 늦게 와도 꺼진 채로 있음', async (p) => {
    let 놓기; p.world.slow.set('/push/board', new Promise((r) => { 놓기 = r; })); await 까지(() => p.asked('/push/board').length, 12000, '승차 알림을 서버에 보내지 않아 볼 수 없음'); await settings(p); await p.tap('로그아웃', { in: '#panel' }); await wait(500); p.world.slow.clear(); 놓기(); await wait(2500);
    ok(!await p.run('JSON.parse(localStorage.getItem("cafemap.board")||"null")'), '로그아웃했는데 승차 알림이 다시 켜짐');
  }, { phone: (now) => phone(ME, SPOT.강남, { o: { noti: 'granted' }, store: { 'cafemap.bdw': 1, 'cafemap.push': { board: 1 }, 'cafemap.board': { k: '11/100000001/01001', rno: '140', rid: '100100022', m: 's1', m0: 's1', la: 3749790, ln: 12702760, s: 0, gk: '', until: now + 54e5, post: { c: 11, n: '100000001', a: '01001', rid: '100100022', rno: '140', sn: '강남역', la: 3749790, ln: 12702760 } } } }) });
  // ----- 위치 공유 -----
  // fetch를 가로채 한 번만 끊거나 늦춘다. 바깥에서 주소와 보낸 글로 고른다
  const 가로채기 = (p, f) => p.run('(function(){var f0=window.fetch,F=' + f + ';window.__보냄=[];window.fetch=function(u,o){u=String(u&&u.url||u);var b=o&&typeof o.body==="string"?o.body:"";window.__보냄.push([o&&o.method||"GET",u,b]);var r=F(u,b,o&&o.method||"GET"),a=arguments,me=this;return r==="끊"?Promise.reject(new TypeError("점검")):r>0?new Promise(function(y){setTimeout(y,r)}).then(function(){return f0.apply(me,a)}):f0.apply(me,a)}})()');
  const 공유중 = (o) => (db, now) => { 가족(db, now); sharing(db, now, ME, PAL, { at: [127.03, 37.5], ...o }); }, 맡음 = { 'cafemap.rtLast': 'walk', ['cafemap.lgDev.' + ME.u]: { [G]: 1 } };
  하나('B1333', '위치를 한 번 못 보내도 어느 기기에서 보내는지 뺀 채로 다시 보내지 않음', async (p) => {
    await p.sees({ css: '.frmapbtn' }, { ms: 9000 }); await 가로채기(p, 'function(u,b,m){if(m==="PATCH"&&/"v?2?\\/?lgl\\/[^"]+"/.test(b)&&!window.__끊){window.__끊=1;return "끊"}}'); for (let k = 0; k < 12; k++) { await p.move([127.0276 + k * .0006, 37.4979], { speed: 8 }); await wait(1200); }
    const l = await p.run('__보냄.filter(function(x){return x[0]==="PATCH"&&x[2].indexOf("lgl/")>=0}).map(function(x){var b=JSON.parse(x[2]),k=Object.keys(b).filter(function(k){return k.indexOf("lgl/")>=0})[0];return k&&b[k]?(b[k].d?1:0):-1})'); ok(l.length > 1, '위치를 두 번 넘게 보내지 않아 볼 수 없음 ' + l); ok(!l.includes(0), '기기 표시 없이 보낸 위치가 있음 ' + l);
  }, { phone: () => phone(ME, SPOT.강남, { store: 맡음 }), seed: 공유중() });
  하나('B1333', '약속 장소를 지워도 내가 올린 길은 친구에게 그대로 보임', async (p) => {
    await route(p, '강남역', '도보'); await p.tapAt(188, 250); await p.tap('이 길로 가기'); const 길 = 'v2/lgr/' + G + '/' + ME.u; await 까지(() => p.world.db.get(길), 9000, '남긴 길이 그룹에 없어 볼 수 없음'); await p.calm(1500);
    await p.tap('.frmapbtn'); await p.tap(/강남역/, { in: '#xinfo' }); await p.tap('약속 장소 지우기', { in: '#xinfo' }); await p.tap('지우기', { in: '#fral', calm: 0 }); await 까지(() => !p.world.db.get('v2/lg/' + G + '/d'), 6000, '약속 장소가 안 지워져 볼 수 없음');
    ok(p.world.db.get(길), '약속 장소를 지우니 올린 길까지 지워짐');
  }, { phone: () => phone(ME, SPOT.판교, { store: 맡음 }), seed: 공유중({ d: { a: 37.49794, o: 127.02762, n: '강남역' } }) });
  // ----- 내 위치 -----
  하나('B1334', '위치를 기다리는 동안 카페를 누르면 늦게 온 위치로 지도가 옮겨 가지 않음', async (p) => {
    await p.calm(3000, 1); const c = (await alone(p, 150, 540, 1))[0]; ok(c, '카페가 없음'); await p.run(() => { localStorage.removeItem('cafemap.lastMe'); Geolocation.prototype.getCurrentPosition = function (f) { setTimeout(() => f({ coords: { longitude: 127.06, latitude: 37.52, accuracy: 12, heading: null, speed: null }, timestamp: Date.now() }), 2500); }; }); await p.tap('#locate', { calm: 0 }); await wait(120); await p.tapAt(c.x, c.y); await p.sees({ css: '#panel h1.hcopy' }); await wait(5000);
    const m = await p.run('(function(){var c=cafeMap.getCenter();return [c.lng,c.lat]})()'); near(m[0], SPOT.강남[0], .012, '카페를 연 뒤 지도 가운데 경도'); near(m[1], SPOT.강남[1], .012, '카페를 연 뒤 지도 가운데 위도');
  }, { phone: () => { const q = phone(ME, SPOT.강남); q.geo = { ...q.geo, mode: 'mute' }; return q; } });
  // ----- 정류장과 검색 -----
  하나('B1335', '정류장을 누르고 자료를 기다리는 동안 찜에 들어가면 늦게 그 정류장 창이 뜨지 않음', async (p) => {
    await search(p, '강남역', null); await 가로채기(p, 'function(u){return /(^|\\/)bus\\/\\d[\\d_]*\\.json/.test(u)?1800:0}'); await p.tap(/정류장 번호/, { in: '#panel', ms: 8000, calm: 0 }); await wait(250); await p.tap('[data-tab=want]', { calm: 0 }); await wait(900); ok(await p.run('__보냄.some(function(x){return /(^|\\/)bus\\/\\d/.test(x[1])})'), '정류장 자료를 새로 받지 않아 볼 수 없음'); await wait(4500);
    ok(!await p.has({ css: '#nsheet' }), '찜을 보는데 정류장 창이 뜸'); ok(await p.run('document.querySelector("#tabbar [data-tab=want]").getAttribute("aria-selected")==="true"||document.querySelector("#tabbar [data-tab=want]").classList.contains("on")||!!document.querySelector("#panel .mycafe")'), '찜에서 나가짐');
  }, { phone: () => phone(ME, SPOT.판교) });
  하나('B1336', '검색에서 연 버스 노선을 닫으면 검색창이 비고, 뒤로를 누르면 찾던 결과로 돌아감', async (p) => {
    const 연 = async () => { await search(p, '146', null); await p.tap({ css: '#panel .rrow' }, { ms: 8000 }); await p.sees({ css: '#nsheet .rsheet' }, { ms: 6000 }); await p.calm(1500); }, 글 = () => p.run('document.getElementById("q").value');
    await 연(); await p.tap({ css: '#nsheet .rback' }); await p.sees({ css: '#panel .rrow' }, { ms: 6000, what: '뒤로 가니 찾던 노선이 없음' }); same(await 글(), '146', '돌아온 검색창의 글'); await p.home(); await p.run('document.getElementById("qClear").hidden||document.getElementById("qClear").click()'); await p.home();
    await 연(); await p.tapAt(188, 40); await p.gone({ css: '#nsheet' }); await p.calm(1200); same(await 글(), '', '노선 창을 닫은 뒤 검색창의 글');
  });
  하나('B1336', '길찾기에서 연 지하철 노선을 지도로 봐도 길찾기가 덮지 않고, 뒤로 가면 보던 길찾기로', async (p) => {
    await route(p, '강남역'); await p.tap('.trrow'); await p.calm(1500); const q = { css: '#panel .rtgoto, #panel [aria-label*="전체 보기"]' }, any = await p.has(q) ? q : /전체 보기/; await p.tap(any, { in: '#panel', nth: 0 }); await p.sees({ css: '#nsheet .oshbox' }); await p.calm(1200); await p.tap({ css: '#nsheet button[aria-label$="방면 노선 보기"]' }, { nth: 0 }); await p.tap('지도로 노선보기', { in: '#nsheet', ms: 6000 }); await p.sees({ css: '#rbar' }, { ms: 6000 }); await wait(900); await p.calm(2500, 1);
    ok(await p.run('(function(){var e=document.getElementById("panel"),r=e.getBoundingClientRect(),c=getComputedStyle(e);return e.hidden||c.visibility==="hidden"||+c.opacity<.05||c.display==="none"||r.top>=innerHeight-2})()'), '길찾기 판이 노선 지도를 덮음'); await p.back(); await p.gone({ css: '#rbar' }, { ms: 4000 }); await p.sees('하차 알림', { in: '#panel', what: '뒤로 가니 보던 길찾기가 아님' });
  }, { phone: () => phone(ME, SPOT.판교, { store: { 'cafemap.rtLast': 'transit' } }) });
  하나('B1336', '지도를 줄인 채 카페 카드를 닫아도 근처 주차장 표시가 남지 않음', async (p) => {
    await openCafe(p); const 수 = () => p.run('cafeMap.getSource("lm-parks")?cafeMap.getSource("lm-parks").serialize().data.features.length:0'); await 까지(수, 8000, '근처에 주차장이 없어 볼 수 없음'); await p.run('cafeMap.jumpTo({zoom:13.6})'); await wait(900); ok(await 수(), '줄이니 주차장이 없어져 볼 수 없음'); await p.back(); await wait(1500); ok(!await p.has({ css: '#panel h1.hcopy' }), '카드가 안 닫힘'); same(await 수(), 0, '카드를 닫은 뒤 남은 주차장');
  });
  // ----- 길 남기기 -----
  하나('B1337', '남긴 길을 다시 찾다 실패한 뒤, 잠깐 본 다른 길은 닫으면 지도에 남지 않음', async (p) => {
    const at = SPOT.판교, 막 = ['/walk', 'api.geoapify.com', 'api.heigit.org']; await route(p, '강남역', '도보'); await wait(500); await p.tapAt(188, 250); await p.tap('이 길로 가기'); await p.sees({ css: '.rtkc' }); await p.calm(2000, 1); await p.move([at[0] + .00005, at[1]], { speed: 1 }); await wait(400); for (let k = 0; k < 4; k++) { await p.move([at[0] + .02, at[1] - .012 - k * .0004], { speed: 1.2 }); await wait(350); }
    await p.sees('현위치에서 길을 다시 찾을까요?', { ms: 6000 }); for (const k of 막) p.world.slow.set(k, 'cut'); await p.tap('다시 찾기', { calm: 0 }); await wait(3500); for (const k of 막) p.world.slow.delete(k); p.errs.length = 0; ok(await p.has({ css: '.rtkc' }), '실패하지 않아 볼 수 없음');
    await p.tap({ css: '.rtkc .sub' }); await p.gone({ css: '.rtkc' }); await p.tap('[data-tab=route]'); await p.tap('도착지 검색'); await p.type('사당역'); await p.tap(/^사당역/, { in: '#panel' }); await p.sees(/23\.\dkm|분/, { in: '#panel', ms: 6000 }); await wait(2000); await p.back(); await wait(1200); ok(!await p.has({ css: '.rtkc' }), '이 길로 가기를 누르지 않았는데 길이 남음');
  }, { phone: () => phone(ME, SPOT.판교, { store: { 'cafemap.rtLast': 'walk' } }), 길이: 90000 });
  // ----- 사진과 링크 -----
  const 그림 = (c) => 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="700" height="700"><rect width="700" height="700" fill="' + c + '"/></svg>'), 블로그 = 'https://blog.naver.com/example_a/100000009', 색들 = ['teal', 'gold', 'tomato', 'navy'];
  const 사진답 = (p, o = {}) => { p.answer('/blog', (q) => q.v === 'yt' ? { p: [] } : { p: [{ t: (q.q || '카페') + ' 남는 글', u: 블로그, b: '예시 블로그 가', d: '20261120', p: 그림('teal') }], i: 색들.map((c) => ({ s: 그림(c), i: 그림(c), u: 블로그, t: '남는 글', b: '예시 블로그 가', w: 700, h: 700 })) }); p.answer('/share', (q, now, b) => b && b.rep ? { ok: 1 } : { p: [] }); };
  하나('B1338', '사진을 신고하다 뒤로 가면 쓰던 글을 지울지 먼저 물음', async (p) => {
    사진답(p); await p.go(''); await openCafe(p); await p.tap({ css: '#panel .opc' }); await p.tap('이 사진 신고'); await p.type('카페 사진이 아니에요', '#xinfo textarea'); await p.back(); ok(await p.has({ css: '#xinfo textarea' }), '묻지 않고 신고 창이 닫혀 쓰던 글이 사라짐'); await p.sees('쓰던 글을 지우고 나갈까요?', { in: '#lvask' }); await p.tap('계속 쓰기', { in: '#lvask' }); same(await p.run('document.querySelector("#xinfo textarea").value'), '카페 사진이 아니에요', '쓰던 글');
  });
  하나('B1338', '사진을 신고하고 답이 오기 전에 다른 사진으로 넘겨도 신고한 사진이 빠짐', async (p) => {
    사진답(p); await p.go(''); await openCafe(p); await p.tap({ css: '#panel .opc' }); await p.calm(1500); const 보임 = () => p.run(() => { const m = innerWidth / 2, L = [].filter.call(document.querySelectorAll('#pview img'), (e) => { const r = e.getBoundingClientRect(); return r.width > 50 && r.left < m && r.right > m; }); return (/fill="(\w+)"/.exec(decodeURIComponent((L[0] || {}).src || '')) || [])[1]; }), 첫 = await 보임(); ok(첫, '크게 보는 사진이 없음');
    await p.tap('이 사진 신고'); await p.type('카페 사진이 아니에요', '#xinfo textarea'); let 놓기; p.world.slow.set('/v2/feedback', new Promise((r) => { 놓기 = r; })); await p.tap('보내기', { in: '#xinfo', calm: 0 }); await wait(1200); if (await p.has({ css: '#xinfo' })) await p.run('document.dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowRight",bubbles:true}))'); else await p.drag(300, 400, 60, 400, 160); await wait(700); p.world.slow.clear(); 놓기(); await wait(1800);
    const 남 = await p.run(() => [].map.call(document.querySelectorAll('#pview img'), (e) => (/fill="(\w+)"/.exec(decodeURIComponent(e.src)) || [])[1]).join()); ok(!남.includes(첫), '신고한 ' + 첫 + ' 사진이 남고 다른 사진이 빠짐: ' + 남);
  });
  하나('B1339', '블로그 글을 못 받은 카드에서 링크를 올려도 다른 사람이 올린 링크가 남음', async (p) => {
    const U = 'https://www.instagram.com/p/exampleAA01/', V = 'https://www.instagram.com/p/exampleBB02/'; p.answer('/share', (q, now, b) => b && b.u ? { ok: 1, x: { t: '방금 올린 글', u: V, b: 'Instagram', d: '20261223' } } : { ok: 1, p: [{ t: '먼저 올린 글', u: U, b: 'Instagram', d: '20261220' }] });
    await p.go(''); p.world.slow.set('/blog', 'cut'); await openCafe(p); await up(p); await p.run(() => document.querySelector('#panel .otseg').scrollIntoView({ block: 'start' })); await p.sees('먼저 올린 글', { in: '#panel', ms: 9000, what: '블로그가 끊기면 올린 링크도 안 보여 볼 수 없음' }); await p.tap(/^올리기/, { in: '#panel .obhr, #panel' }); if (await p.has('후기 링크 올리기', '#panel')) await p.tap('후기 링크 올리기', { in: '#panel' });
    await p.type(V, '#panel .obshf input'); await p.tap({ css: '#panel .obshgo' }, { calm: 0 }); await p.sees('방금 올린 글', { in: '#panel', ms: 8000 }); ok(await p.has('먼저 올린 글', '#panel'), '먼저 올라온 링크가 카드에서 사라짐'); p.errs.length = 0;
  });
  // ----- 저절로 뜨는 창 -----
  const 소식 = (p, id) => p.before('var N;Object.defineProperty(window,"NEWS",{configurable:true,get:function(){return N},set:function(v){N=Array.isArray(v)?[{id:"' + id + '",pop:true,title:"예시 소식",items:["예시"]}].concat(v):v}})');
  하나('B1340', '정류장 창이 떠 있는 동안에는 새 소식 창이 그 위에 뜨지 않고, 닫으면 뜸', async (p) => {
    await 소식(p, '2026-12-22'); await p.run('localStorage.setItem("cafemap.news",\'"2026-12-01"\')'); const h = await p.run(() => { const x = SUBWAY.filter((x) => x[2] === '강남')[0]; return '#pl=s' + x[1] + '_' + x[0]; }); await p.go('?n=1' + h, { calm: 200 }); await p.sees({ css: '#nsheet .oshbox' }, { ms: 9000 }); await wait(6500); ok(await p.has({ css: '#nsheet' }) && !await p.has('예시 소식', '#xinfo'), '역 창 위에 새 소식 창이 뜸'); await p.home(); await p.sees('예시 소식', { in: '#xinfo', ms: 9000 });
  });
  하나('B1340', '같은 날 열째 소식도 새 소식 창으로 뜸', async (p) => {
    await 소식(p, '2026-12-11-10'); await p.run('localStorage.setItem("cafemap.news",\'"2026-12-11-9"\')'); await p.go(''); await p.sees('예시 소식', { in: '#xinfo', ms: 9000, what: '열째 소식이 안 뜸' });
  });
  하나('B1340', '내 위치 쓰기 창을 뒤로 가기로 닫으면 다시 들어와도 또 묻지 않음', async (p) => {
    await p.before(() => { Permissions.prototype.query = function (d) { return Promise.resolve({ state: d.name === 'geolocation' ? 'prompt' : 'granted', addEventListener() {} }); }; }); await p.run('["cafemap.lastMe","cafemap.locOk","cafemap.locAsk"].forEach(function(k){localStorage.removeItem(k)})'); await p.go('', { fly: false }); await p.sees('내 근처 카페부터 보여 드릴게요', { ms: 12000, what: '위치 창이 안 뜸' }); await p.back(); await p.gone('내 근처 카페부터 보여 드릴게요');
    await p.go('', { fly: false }); await wait(6500); ok(!await p.has('내 근처 카페부터 보여 드릴게요'), '뒤로 닫았는데 다시 들어오니 또 물음');
  });
  // ----- B1341 드문 차례 -----
  const 표 = (n, now, 밖) => Object.fromEntries([...Array(n)].map((_, k) => ['excafe' + (밖 && k === n - 1 ? 밖 : k), [1, 1, 1000, now - 9e8 + k]])), 열곳 = '인증한 카페 10곳 달성', 내기억 = (now, x) => ({ xp: 30000, nick: ME.n, nickOk: 1, rv: 5, log: [{ t: now - 99e8, a: 1000, r: '로그인' }], ...x });
  for (const 둘다 of [0, 1]) 하나('B1341', 둘다 ? '두 기기에서 같은 달성 보너스를 따로 받았어도 합치면 한 번만 셈' : '두 기기에서 따로 인증해 합치면 열 곳이 될 때 열 곳 보너스를 받음', async (p) => {
    await 까지(() => Object.keys(내것(p).vote || {}).length === (둘다 ? 11 : 10), 15000, '두 기기의 인증이 합쳐지지 않아 볼 수 없음: ' + Object.keys(내것(p).vote || {}).length); await wait(1500); const l = 줄(p, 열곳); same(l.length, 1, '열 곳 달성 기록'); same(l[0].a, 3000, '열 곳 보너스');
  }, { phone: (now) => { const t = now - 5e6, m = 둘다 ? 10 : 9; return phone(ME, SPOT.강남, { store: { ['cafemap.xp.' + ME.u]: 내기억(now, { vote: 표(m, now, 'x'), mv: m, log: [{ t: now - 99e8, a: 1000, r: '로그인' }].concat(둘다 ? [{ t, a: 3000, r: 열곳 }] : []) }), 'cafemap.xpDirty': '"' + ME.u + '"' } }); }, seed: (db, now) => { 가족(db, now); const m = 둘다 ? 10 : 9; db.set('v2/xp/' + ME.u, 내기억(now, { rv: 6, vote: 표(m, now, 'y'), mv: m, log: [{ t: now - 99e8, a: 1000, r: '로그인' }].concat(둘다 ? [{ t: now - 7e6, a: 3000, r: 열곳 }] : []) })); } });
  하나('B1341', '원두 기록이 올라가는 사이에 쓴 메모가 다시 들어와도 남고 서버에도 올라감', async (p) => {
    const nm = await 가까이(p); await 고르기(p); await wait(1500); await 가로채기(p, 'function(u,b,m){if(!/\\/v2\\/xp\\//.test(u))return 0;if(window.__끝)return "끊";if(m==="PUT"){window.__끝=1;return 20000}return 0}'); await 누르기(p); await cheer(p); await 까지(() => p.run('window.__끝'), 6000, '원두 기록을 올리지 않아 볼 수 없음'); const 땐 = Date.now();
    await p.tap('메모, 공유', { in: '#panel' }); await p.tap('메모', { in: '#omenu' }); await p.type('창가 자리가 좋았다', '#xinfo .memota'); await p.tap('저장', { in: '#xinfo', calm: 0 }); await wait(Math.max(0, 21500 - Date.now() + 땐)); ok(!JSON.stringify(내것(p)).includes('창가 자리'), '메모가 벌써 올라가 볼 수 없음'); await p.go(''); p.errs.length = 0; await 까지(() => JSON.stringify(내것(p)).includes('창가 자리가 좋았다'), 9000, '메모가 서버에 없음'); await openCafe(p, nm); await up(p); await p.sees('창가 자리가 좋았다', { in: '#panel', what: '메모가 사라짐' });
  }, { 길이: 90000, seed: (db, now) => { 가족(db, now); db.set('v2/xp/' + ME.u + '/egs/qmark2', now - 9e6); } });
  하나('B1341', '계정을 지우는 중에 다시 계정 삭제를 눌러도 두 번 지우지 않음', async (p) => {
    const 눌러 = async () => { await p.run(() => document.querySelector('.mbox > .link').scrollIntoView({ block: 'center' })); await wait(300); await p.tap('계정 삭제', { in: '#panel', calm: 0 }); await wait(700); };
    await settings(p); p.world.slow.set('/v2/lgm', 6000); await 눌러(); await p.tap(/삭제|지우기/, { in: '#xinfo', calm: 0 }); await p.sees('계정을 지우는 중이에요'); await wait(300); await 눌러(); ok(!await p.has({ css: '#xinfo' }), '지우는 중인데 또 지울지 물음'); p.world.slow.clear();
  });
  하나('B1341', '답하지 않고 닫은 참여 요청을 위치 공유를 다시 열면 또 물음', async (p) => {
    await p.go(''); await p.sees(/참여를 요청했어요/, { in: '#fral', ms: 12000 }); await p.calm(800); await p.run('document.getElementById("fral")._shut()'); await p.gone({ css: '#fral' }); await wait(600); await p.tap('.frmapbtn'); await p.sees(/참여를 요청했어요/, { in: '#fral', ms: 5000, what: '다시 열어도 요청을 묻지 않음' });
  }, { phone: () => phone(ME, SPOT.강남, { store: 맡음 }), seed: (db, now) => { 공유중()(db, now); people(db, now, ME, PAL, 사람.PAL2); db.set('v2/lg/' + G + '/r/' + 사람.PAL2.u, 'examplekey000001'); } });
  하나('B1341', '카드에 들어가자마자 부탁 목록이 늦게 와도 피드 부탁 줄이 하나임', async (p) => {
    const nm = await openCafe(p), id = await cid(p), db = p.world.db; await p.home(); db.set('v2/rasks/' + id + '/' + own(db, PAL, id), { a: 2000, t: p.net.clock.now() - 864e5 }); p.world.slow.set('/v2/rasks', 7000); p.world.slow.set('/v2/comm', 9000); await p.go(''); await openCafe(p, nm); await up(p); await wait(9000);
    same(await p.run(() => document.querySelectorAll('#panel .rvsec .cmrvs, #panel .cmrvs').length + ' ' + [...document.querySelectorAll('#panel .obhd h2')].filter((e) => e.textContent === '피드').length), '1 1', '피드 칸'); same(await p.run(() => [...document.querySelectorAll('#panel .omask')].filter((e) => /2,000/.test(e.textContent)).length), 1, '피드 부탁 줄');
  }, { 길이: 90000 });
  하나('B1341', '문의 답을 읽고 바로 뒤로 가도 문의와 제보에 빨간 점이 남지 않음', async (p) => {
    const db = p.world.db, now = p.net.clock.now(); db.set('v2/feedback/fbx1', { k: 'idea', m: '예시로 쓴 첫 문의', t: now - 3 * 864e5, u: ME.u }); db.set('v2/fbreply/fbx1', { m: '예시 답변입니다', t: now - 5e6 }); await p.go(''); await wait(4500); await p.tap('[data-tab=me]'); await wait(1500); await p.tap('문의와 제보', { in: '#panel' }); const 점 = () => p.run('document.querySelectorAll("#xinfo .fbdot").length'); await 까지(점, 6000, '빨간 점이 처음부터 없어 볼 수 없음');
    await p.tap(/^내 문의/, { in: '#xinfo' }); await p.sees('답변 왔어요', { in: '#xinfo', ms: 9000 }); await p.calm(800); p.world.slow.set('/v2/feedback', 15000); p.world.slow.set('/v2/fbreply', 15000); await p.tap('예시로 쓴 첫 문의', { in: '#xinfo', calm: 0 }); await p.sees('예시 답변입니다', { in: '#xinfo' }); await wait(200); await p.back(); await wait(200); if (!await p.has('정보 수정 제안', '#xinfo')) await p.back(); await wait(300); await p.sees('정보 수정 제안', { in: '#xinfo' }); same(await 점(), 0, '남은 빨간 점'); p.world.slow.clear();
  });
  하나('B1341', '영업시간 제보에서 모두 쉬는 날로 했다가 매일 같은 시간으로 바꿔도 보이는 시간 그대로 보내짐', async (p) => {
    await p.go(''); await openCafe(p); const id = await cid(p), db = p.world.db, t = p.net.clock.now() - 9 * 864e5; await p.home(); db.set('v2/hrsdec/' + id, { d: 1, h: '0900-2200,'.repeat(2) + '1100-2000,' + '0900-2200,'.repeat(3) + '0900-2200', t, a: t }); await p.go(''); await openCafe(p); await up(p); await p.tap(/에 닫아요|쉬는 날|에 열어요/, { in: '#panel .obasic' }); await p.tap('시간이 달라요', { in: '#panel' }); await p.sees('영업시간 제보', { in: '#xinfo' }); await p.look();
    const 시각 = () => p.run('[].map.call(document.querySelectorAll("#xinfo .hrsf select"),function(e){return e.value}).join()'); if (await p.has('요일마다 시간이 달라요', '#xinfo')) await p.tap('요일마다 시간이 달라요', { in: '#xinfo' }); for (let k = 0; k < 7; k++) await p.tap({ css: '#xinfo .hl.per .dy' }, { nth: k, calm: 0 }); await p.tap('매일 같은 시간이에요', { in: '#xinfo' }); same(await 시각(), '0900,2200', '매일로 바꾼 뒤 보이는 시간'); await p.tap('수', { in: '#xinfo .dys' }); const 보인 = await 시각(); await p.tap('보내기', { in: '#xinfo' }); await p.sees('영업시간 제보를 보냈어요', { in: '#xinfo' });
    same(db.get('v2/hrs/' + id + '/' + 사람.keyOf(ME, id)).h, 'x,x,' + 보인.replace(',', '-') + ',x,x,x,x', '보낸 시간');
  });
  하나('B1341', '숨겨진 피드를 확인하다 인터넷이 끊겨도 다시 들어오면 그날 확인해 원두를 뺌', async (p) => {
    await 까지(() => p.world.asked.some((x) => /exhid1/.test(x.p)), 16000, '숨겨졌는지 묻지 않아 볼 수 없음'); await wait(800); p.world.slow.clear(); await p.go(''); await 까지(() => 줄(p, '내려간 피드').length, 20000, '같은 날 다시 들어와도 확인하지 않음'); same(내것(p).xp, 7000, '남은 원두'); p.errs.length = 0;
  }, { seed: (db, now, w) => { w.slow.set('/v2/comm/exhid1', 'cut'); 가족(db, now); db.set('v2/comm/exhid1', { a: ME.u, n: ME.n, lv: 3, t: now - 9e6, x: '예시 피드', d: 'exdong', dn: '역삼동', c: 'excafe1', cn: '예시 카페', h: 1 }); db.set('v2/xp/' + ME.u, { xp: 12000, nick: ME.n, nickOk: 1, rv: 5, log: [{ t: now - 99e8, a: 1000, r: '로그인' }, { t: now - 9e6, a: 5000, r: '피드 올리기', c: '예시 카페', k: 'excafe1', u: 'comm/exhid1' }] }); } });
  하나('B1341', '공유로 찜하는 시트를 뒤로 닫을 때 기록 칸이 한 번만 움직임', async (p) => {
    await p.go('?sht=' + encodeURIComponent('예시로 공유한 글'), { fly: false }); await p.sees('어느 카페인가요?'); await p.calm(1500); await p.run(() => { window.__뒤 = []; addEventListener('popstate', () => window.__뒤.push('뒤')); const f = history.pushState; history.pushState = function () { window.__뒤.push('앞'); return f.apply(history, arguments); }; });
    await p.back(); await p.gone({ css: '#ssheet' }); await wait(900); same(await p.run('__뒤.join()'), '뒤', '기록 칸의 움직임');
  });
  하나('B1341', '폰에서 마이의 화면을 여러 번 열어도 닫은 화면이 메모리에 남지 않음', async (p) => {
    await p.before(() => { window.__듣기 = 0; const P = MediaQueryList.prototype, a = P.addEventListener, r = P.removeEventListener; P.addEventListener = function () { window.__듣기++; return a.apply(this, arguments); }; P.removeEventListener = function () { window.__듣기--; return r.apply(this, arguments); }; }); await p.go(''); await p.tap('[data-tab=me]'); const 연닫 = async () => { await p.tap('원두 모으는 법', { in: '#panel' }); await p.sees({ css: '#xinfo' }); await p.back1('원두 모으는 법'); };
    await 연닫(); const a = await p.run('__듣기'); for (let k = 0; k < 4; k++) await 연닫(); same(await p.run('__듣기'), a, '화면을 네 번 더 여닫은 뒤 남은 수');
  });
  하나('B1341', '이미 하트를 눌러 찜을 푼 문 닫은 카페는 줄을 눌러도 또 묻지 않음', async (p) => {
    await p.go(''); await p.tap('[data-tab=want]'); await p.sees('문을 닫았어요', { in: '#panel', ms: 8000 }); await p.tap('문 닫은 예시 카페', { in: '#panel' }); await p.sees('찜을 풀까요?', { in: '#xinfo' }); await p.back(); await p.gone({ css: '#xinfo' }); const h = await p.rect('#panel .mcrow .mch, #panel .mcrow button[aria-label*="찜"]'); await p.tapAt(h.x + h.w / 2, h.y + h.h / 2); await wait(500);
    await p.tap('문 닫은 예시 카페', { in: '#panel', calm: 0 }); await wait(600); ok(!await p.has('찜을 풀까요?', '#xinfo'), '이미 푼 찜을 또 풀지 물음');
  }, { seed: (db, now) => { 가족(db, now); db.set('v2/want/' + ME.u + '/exgone0000', true); }, phone: () => phone(ME, SPOT.강남, { store: { 'cafemap.want': { exgone0000: 1 }, 'cafemap.wantinfo': { exgone0000: ['문 닫은 예시 카페', '서울 강남구 역삼동', 37.5, 127.03] } } }) });
  하나('B1341', '아이폰에서 알 열기 창을 밀어 닫을 때 도감 페이지는 움직이지 않음', async (p) => {
    await p.tap('[data-tab=me]'); await p.until('[].some.call(document.querySelectorAll("#panel .xrow"),function(e){return /이스터 에그/.test(e.textContent)})', 8000, '이스터 에그 줄이 없음'); await p.run('[].find.call(document.querySelectorAll("#panel .xrow"),function(e){return /이스터 에그/.test(e.textContent)}).scrollIntoView({block:"center"})'); await p.calm(900); await p.tap('이스터 에그', { in: '#panel' }); await p.tap({ css: '#xinfo button.egslot' }, { nth: 0 }); await p.sees({ css: '.egdim' }); await p.calm(900);
    await p.run(() => { const x = document.getElementById('xinfo'); window.__밀 = []; new MutationObserver(() => { if (x.style.transform) window.__밀.push(x.style.transform); }).observe(x, { attributes: true, attributeFilter: ['style'] }); }); await p.drag(6, 420, 300, 424, 300); await p.gone({ css: '.egdim' }, { ms: 3000 }); same(await p.run('__밀.length'), 0, '도감 페이지가 움직인 수'); await wait(900); ok(await p.has({ css: '#xinfo .egslot' }), '도감까지 닫힘');
  }, { phone: () => ({ ...phone(ME), phone: 'iphone', h: 844, w: 390 }), seed: (db, now) => { 가족(db, now); db.set('v2/xp/' + ME.u + '/ega', { metap: now - 9e7, corner: now - 8e7 }); } });
  하나('B1341', '아이폰 홈 화면에 추가한 앱에서 알림을 막아 두면 폰 설정에서 켜는 자리를 안내함', async (p) => {
    await p.before(() => { Object.defineProperty(navigator, 'standalone', { get: () => true }); }); await p.go(''); await settings(p); await p.tap('알림', { in: '#panel' }); await p.sees('폰 알림이 꺼져 있어요', { in: '#panel' });
    await p.tap('폰 설정 열기', { in: '#panel', calm: 0 }); await p.sees('폰 설정 > 알림 > 카페지도에서 허용해 주세요', { in: '#toast', ms: 2000 }); await wait(400); await p.look();
  }, { phone: () => ({ ...phone(ME), phone: 'iphone', h: 844, w: 390, noti: 'denied' }) });
  하나('B1337', '내리는 곳 근처에서 하차 알림을 누르면 켜지지 않는 이유를 말하고, 멀리서 누르면 전처럼 켜짐', async (p) => {
    const 글 = '지금 내리는 곳 근처라 하차 알림을 켜지 않았어요', 켜짐 = () => p.run('!!JSON.parse(localStorage.getItem("cafemap.ride")||"null")'), B = [127.0269, 37.4972];
    await route(p, '강남역'); await p.tap({ css: '.trrow' }, { nth: 1 });
    for (const at of [[127.0252, 37.4982], B]) { await p.move(at, { speed: 0 }); await wait(500); await p.tap('하차 알림', { in: '#panel', calm: 0 }); await p.sees(글, { in: '#toast', ms: 3000 }); ok(!await 켜짐(), '안 켰다고 하고 켜져 있음'); await p.look(); await wait(3500); ok(!await 켜짐(), '조금 뒤에 켜짐'); }
    same(await p.run('window.__did.buzz'), 0, '진동'); await p.move(SPOT.판교, { speed: 0 }); await wait(500); await p.tap('하차 알림', { in: '#panel' }); await p.sees('하차 알림 켜짐', { in: '#panel' }); ok(!await p.has(글), '멀리서 눌렀는데 근처라고 함'); ok(await 켜짐(), '멀리서 눌렀는데 안 켜짐');
  }, { phone: () => phone(ME, SPOT.판교), 길이: 60000 });
  // ----- B1342 커뮤니티 -----
  const 커뮤 = async (p) => { const h = ((p.world.over && p.world.over['index.html']) || await p.net.file('index.html')).toString('utf8'), a = 'COMM_STAGE = (function () {'; same(h.split(a).length, 2, '커뮤니티를 여는 자리'); p.world.files.set('index.html', () => Buffer.from(h.replace(a, 'COMM_STAGE = 2 || (function () {')));
    const 동네 = () => p.asked('/v2/comm.json').map((x) => x.q).filter((q) => q.orderBy === '"d"').pop(); await p.go(''); await p.tap('[data-tab=comm]'); for (let k = 0; k < 60 && !동네(); k++) await wait(50); p.world.db.set('v2/comm/examplepost01', { a: ME.u, n: ME.n, lv: 3, t: p.net.clock.now() - 9e6, x: '창가 자리가 넓고 조용해요', d: JSON.parse(동네().equalTo), dn: '역삼동', c: 'excafe1', cn: '예시 카페' }); await p.go(''); await p.tap('[data-tab=comm]'); await p.sees('창가 자리가 넓고 조용해요', { in: '#panel', ms: 8000 }); };
  const 받은피드 = (db, now) => { 가족(db, now); db.set('v2/xp/' + ME.u, { xp: 12000, nick: ME.n, nickOk: 1, rv: 5, log: [{ t: now - 99e8, a: 1000, r: '로그인' }, { t: now - 9e6, a: 5000, r: '피드 올리기', c: '예시 카페', k: 'excafe1', u: 'comm/examplepost01' }] }); };
  하나('B1342', '커뮤니티에서 카페를 붙인 글을 지우면 그 글로 받은 원두가 빠짐', async (p) => {
    await 커뮤(p); await p.calm(1500);
    // 두 번 누르는 사이 목록이 새로 그려지면 첫 누름이 취소된다. 그때는 다시 누른다
    for (let k = 0; k < 4 && p.world.db.get('v2/comm/examplepost01'); k++) { await p.tap('지우기', { in: '#panel', calm: 0 }); if (await p.has('한 번 더 누르면 지워져요', '#panel')) { try { await p.tap('한 번 더 누르면 지워져요', { in: '#panel', calm: 0 }); } catch (e) { if (k > 2) throw e; } } await wait(3200); }
    ok(!p.world.db.get('v2/comm/examplepost01'), '글이 지워지지 않아 볼 수 없음'); await 까지(() => 줄(p, '지운 피드').length, 9000, '글을 지워도 받은 원두가 그대로 남음'); same(내것(p).xp, 7000, '남은 원두');
  }, { seed: 받은피드 });
  하나('B1342', '커뮤니티 글 지우기가 늦게 실패하면 버튼이 지우기로 돌아옴', async (p) => {
    await 커뮤(p); await p.run(() => { const f = window.fetch; window.fetch = function (u, o) { return o && /DELETE|PATCH|PUT/.test(o.method || '') && /\/v2\/comm|\/v2\.json|\/\.json/.test(String(u)) ? (window.__막 = 1, new Promise((y, n) => setTimeout(() => n(new TypeError('점검')), 3600))) : f.apply(this, arguments); }; });
    await p.calm(1500); await p.tap('지우기', { in: '#panel', calm: 0 }); await p.tap('한 번 더 누르면 지워져요', { in: '#panel', calm: 0 }); await 까지(() => p.run('window.__막'), 4000, '지우기를 보내지 않아 볼 수 없음'); await p.sees(/지우지 못했어요/, { ms: 20000 }); await wait(3300); ok(!await p.has('한 번 더 누르면 지워져요', '#panel'), '버튼 글자가 그대로'); ok(await p.has('지우기', '#panel'), '지우기 버튼이 없음'); p.errs.length = 0;
  });
  // ----- B1344 긴 목록에서 연 것을 보고 돌아오기, B1345 탭을 빠르게 이어 누르기 -----
  // 지금 보이는 첫 줄과 내린 만큼. 줄의 글자에서 남은 시간처럼 바뀌는 것은 빼려고 이름만 본다
  const 자리 = (p) => p.run(() => { const s = document.querySelector('#panel .scroll'), t = s.getBoundingClientRect().top, r = [...s.querySelectorAll('.row')].find((e) => e.getBoundingClientRect().top >= t); return [Math.round(s.scrollTop), r ? (r.querySelector('.name') || r).textContent : '']; });
  const 내리기 = async (p, y) => { await p.until('(function(){var s=document.querySelector("#panel .scroll");if(s.scrollTop>=' + y + ')return true;s.scrollTop=' + y + ';return false})()', 9000, '목록이 ' + y + 'px까지 이어지지 않아 볼 수 없음'); await p.calm(900); const a = await 자리(p); near(a[0], y, 3, '내려 보는 사이의 자리'); return a; };
  const 줄누르기 = async (p) => { const r = await p.run(() => { const s = document.querySelector('#panel .scroll').getBoundingClientRect(), l = [...document.querySelectorAll('#panel .scroll .row')].map((e) => e.getBoundingClientRect()).filter((b) => b.top > s.top + 60 && b.bottom < Math.min(s.bottom, innerHeight) - 60); return l.length ? [l[0].left + 90, l[0].top + l[0].height / 2] : null; }); ok(r, '목록에 누를 줄이 없음'); await p.tapAt(r[0], r[1]); };
  const 그대로 = async (p, a, what) => { await p.calm(1500); await wait(500); const b = await 자리(p); near(b[0], a[0], 3, what + '에서 돌아온 자리'); same(b[1], a[1], what + '에서 돌아온 첫 줄'); };
  const 머리 = (t) => '[].filter.call(document.querySelectorAll("#panel .ssec"),function(e){return e.querySelector("b").textContent.indexOf("' + t + '")===0})[0]';
  const 더보기 = async (p, t) => { await p.until('(function(){var h=' + 머리(t) + ',b=h&&h.querySelector(".ssmore");if(!b)return false;b.click();return true})()', 9000, t + ' 더 보기가 없어 볼 수 없음'); await p.calm(900); return p.run('Math.round(' + 머리(t) + '.getBoundingClientRect().top-document.querySelector("#panel .scroll").getBoundingClientRect().top+document.querySelector("#panel .scroll").scrollTop)'); };
  하나('B1344', '검색 결과를 길게 내려 카페를 보고 뒤로 가면 보던 자리 그대로', async (p) => {
    await search(p, '로스터스'); await p.sees('검색 결과', { in: '#panel' }); await p.calm(2000); await 더보기(p, '카페');
    const a = await 내리기(p, 6000); await 줄누르기(p); await p.sees({ css: '#panel h1.hcopy' }); await p.look(); await p.back1('검색 결과'); await 그대로(p, a, '카페'); await p.look();
  });
  하나('B1344', '브랜드 지점을 길게 내려 카페를 보고 뒤로 가면 보던 자리 그대로', async (p) => {
    await search(p, '스타벅스'); await p.tap(/^스타벅스/, { in: '#panel .scroll > button' }); await p.calm(1500); const a = await 내리기(p, 6000); await 줄누르기(p); await p.sees({ css: '#panel h1.hcopy' }); await p.back1('스타벅스'); await 그대로(p, a, '지점'); await p.look();
  });
  하나('B1344', '검색 결과에서 정류장과 주차장을 보고 뒤로 가면 보던 자리 그대로', async (p) => {
    for (const t of ['교통', '주차장']) {
      await search(p, '강남'); await p.calm(2500); const a = await 내리기(p, await 더보기(p, t) + 900);
      await 줄누르기(p); await p.sees({ css: '#nsheet' }, { ms: 15000 }); await p.calm(1500); await p.back1('검색 결과'); await 그대로(p, a, t); await p.look(); await p.home();
    }
  }, { 길이: 90000 });
  하나('B1344', '주차장만 찾은 목록에서 주차장을 보고 뒤로 가면 보던 자리 그대로', async (p) => {
    await search(p, '주차장'); await p.calm(2500); await p.tap(/^주차장/, { in: '#panel .scroll > button' }); await p.calm(1500); const a = await 내리기(p, 900); await 줄누르기(p); await p.sees({ css: '#nsheet' }, { ms: 15000 }); await p.calm(1500); await p.back1('주차장'); await 그대로(p, a, '주차장');
  }, { 길이: 90000 });
  하나('B1344', '길찾기 칸에서 찾은 목록을 내려 보는 사이에 주소가 늦게 와도 자리가 그대로', async (p) => {
    await p.until('window.kakao&&kakao.maps&&kakao.maps.services&&kakao.maps.services.Geocoder', 8000, '카카오 도구가 켜지지 않음');
    await p.run(() => { const S = kakao.maps.services; S.Geocoder.prototype.addressSearch = function (q, cb) { window.__주소 = () => cb([{ address_name: '예시 주소', x: 127, y: 37, address: { address_name: '예시 주소' } }], S.Status.OK); }; });
    await p.tap('[data-tab=route]'); await p.tap('도착지 검색'); await p.type('로스터스'); await p.sees('더 보기', { in: '#panel', ms: 8000 }); await p.calm(1500); await 더보기(p, '카페'); const a = await 내리기(p, 4000); ok(await p.run('!!window.__주소'), '주소를 묻지 않아 볼 수 없음'); await p.run('__주소()'); await wait(400); await 그대로(p, a, '주소');
  });
  하나('B1344', '대중교통 길 목록을 내려 길 하나를 보고 뒤로 가면 보던 자리 그대로', async (p) => {
    await route(p, '강남역'); await p.sees({ css: '.trrow' }); await p.run(() => { const s = document.createElement('style'); s.textContent = '.trlist .trrow{margin-bottom:320px!important}'; document.head.appendChild(s); document.querySelector('#panel .scroll').scrollTop = 300; }); await p.calm(900); const y = () => p.run('Math.round(document.querySelector("#panel .scroll").scrollTop)'), a = await y(); ok(a > 200, '목록이 짧아 볼 수 없음');
    const r = await p.run(() => { const b = document.querySelectorAll('#panel .trrow')[1].getBoundingClientRect(); return [b.left + 40, b.top + 20]; }); await p.tapAt(r[0], r[1]); await p.calm(1500); ok(await p.has({ css: 'body.trmap' }), '고른 길이 지도에 열리지 않음'); await p.back(); await p.calm(1500); near(await y(), a, 3, '길 목록으로 돌아온 자리');
  }, { phone: phone(ME, SPOT.판교, { store: { 'cafemap.rtLast': 'transit' } }) });
  하나('B1344', '카페가 아닌 브랜드의 지점을 내려 하나를 보고 뒤로 가면 지점 목록의 보던 자리 그대로', async (p) => {
    await p.until('window.kakao&&kakao.maps&&kakao.maps.services&&kakao.maps.services.Places', 8000, '카카오 도구가 켜지지 않음');
    await p.run(() => { const S = kakao.maps.services; S.Places.prototype.keywordSearch = function (q, cb) { const L = [...Array(15)].map((_, k) => ({ id: String(900001 + k), place_name: '올리브영 예시' + (k + 1) + '점', category_name: '가정,생활 > 화장품 > 올리브영', category_group_code: '', address_name: '서울 강남구 역삼동 1', y: String(37.498 + k * .0006), x: String(127.028 + k * .0006) })); setTimeout(() => cb(/올리브영/.test(q) ? L : [], S.Status.OK, { hasNextPage: false }), 30); }; });
    await search(p, '올리브영'); await p.tap(/^올리브영/, { in: '#panel .scroll > button', ms: 8000 }); await p.calm(2000); const a = await 내리기(p, 180); await 줄누르기(p); await p.sees({ css: '#panel .hrow' }, { ms: 9000 }); await p.calm(1500); await p.back(); await p.sees('올리브영', { in: '#panel .ph', ms: 5000 }); await 그대로(p, a, '지점'); await p.look();
  });
  하나('B1344', '컴퓨터에서 브랜드 지점을 길게 내려 카페를 보고 뒤로 가면 보던 자리 그대로', async (p) => {
    await search(p, '스타벅스'); await p.tap(/^스타벅스/, { in: '#panel .scroll > button' }); await p.calm(1500); const a = await 내리기(p, 6000); await 줄누르기(p); await p.sees({ css: '#panel h1.hcopy' }); await p.back(); await p.sees('스타벅스', { in: '#panel .ph' }); await 그대로(p, a, '지점'); await p.look();
  }, { phone: () => ({ ...phone(ME, SPOT.강남), phone: 'pc', w: 1366, h: 768 }) });
  하나('B1345', '카페 카드의 탭을 빠르게 이어 눌러도 마지막에 누른 탭에 불이 켜짐', async (p) => {
    await openCafe(p); await up(p); const 불 = () => p.run(() => [...document.querySelectorAll('#panel .otseg > button')].filter((b) => b.classList.contains('on') || b.getAttribute('aria-selected') === 'true').map((b) => b.textContent).join());
    const 이어 = (a, b) => p.run((a, b) => new Promise((done) => { const s = document.querySelector('#panel .otseg'), t = (n) => [...s.querySelectorAll('button')].find((e) => e.textContent === n), x = () => { const g = s.querySelector('.segghost'); return g ? Math.round(g.getBoundingClientRect().left) : null; }; t(a).click(); setTimeout(() => { const 전 = x(); t(b).click(); requestAnimationFrame(() => requestAnimationFrame(() => { const q = [전, x(), Math.round(t(b).getBoundingClientRect().left), s.querySelectorAll('.segghost').length]; setTimeout(() => done(q.concat(x())), 120); })); }, 130); }), a, b);
    for (const [a, b] of [['피드', '매장 정보'], ['피드', 'SNS'], ['매장 정보', '피드']]) { const m = await 이어(a, b); ok(m[0] !== null, '표시가 움직이지 않아 볼 수 없음'); ok(m[1] !== null, b + ' 탭으로 방향을 바꾸지 않고 멈춤'); near(m[1], m[0], 60, '방향을 바꾸는 순간의 표시 자리'); same(m[3], 1, '움직이는 표시의 수'); ok(m[4] === null || Math.abs(m[4] - m[2]) <= Math.abs(m[1] - m[2]), b + '를 눌렀는데 표시가 ' + a + ' 쪽으로 계속 움직임 ' + m.join()); await wait(700); same(await 불(), b, a + ' 다음 ' + b + '를 누른 뒤 불이 켜진 탭'); ok(!await p.has({ css: '#panel .segghost' }), '움직이던 표시가 남음'); }
  });
  // 창(#xinfo, #nsheet)이나 판에서 실제로 내려지는 칸. 자리와 보이는 첫 줄을 읽는다
  const 칸 = (css, row, y) => '(function(css,row,y){var l=[].slice.call(document.querySelectorAll(css+","+css+" *")).filter(function(e){return e.offsetHeight&&e.scrollHeight>e.clientHeight+40&&/auto|scroll/.test(getComputedStyle(e).overflowY)&&e.querySelector(row)}).sort(function(a,b){return b.offsetHeight*b.offsetWidth-a.offsetHeight*a.offsetWidth}),s=l[0];if(!s)return null;if(y!=null)s.scrollTop=y;var b=s.getBoundingClientRect(),r=[].filter.call(s.querySelectorAll(row),function(e){return e.offsetHeight&&e.getBoundingClientRect().top>=b.top-1}),m=r.filter(function(e){var q=e.getBoundingClientRect();return q.top>b.top+70&&q.bottom<Math.min(b.bottom,innerHeight)-90})[0],q=m&&m.getBoundingClientRect();return[Math.round(s.scrollTop),r[0]?r[0].textContent.replace(/[0-9]+(분|초|개 전).*/,""):"",q?q.left+Math.min(90,q.width/2):0,q?q.top+q.height/2:0]})(' + JSON.stringify(css) + ',' + JSON.stringify(row) + ',' + (y == null ? 'null' : y) + ')';
  const 창내리기 = async (p, css, row, y) => { await p.until('!!' + 칸(css, row), 9000, '내릴 목록이 없어 볼 수 없음'); await p.calm(900); await p.run(칸(css, row, y)); await p.calm(900); const a = await p.run(칸(css, row)); near(a[0], y, 3, '내린 자리'); ok(a[2], '목록에 누를 줄이 없음'); return a; };
  const 창그대로 = async (p, css, row, a, what) => { await p.calm(1500); await wait(900); const b = await p.run(칸(css, row)); ok(b, what + '에서 돌아오니 내릴 목록이 없음'); near(b[0], a[0], 3, what + '에서 돌아온 자리'); same(b[1], a[1], what + '에서 돌아온 첫 줄'); };
  const 마이줄 = async (p, t) => { await p.home(); await p.tap('[data-tab=me]'); await p.tap(new RegExp('^' + t), { in: '#panel' }); };
  const 마흔 = [...Array(40)].map((_, k) => ({ u: 'u-many' + k, n: '예시사람' + String(k + 1).padStart(2, '0'), s: ('smany' + k + 'a'.repeat(24)).slice(0, 24) }));
  const 여럿 = (db, now) => { 가족(db, now); 마흔.forEach((w, k) => { people(db, now, w); const r = db.get('v2/rank/' + w.u); db.set('v2/rank/' + w.u, { ...r, x: 9000 - k * 100 }); db.set('v2/fol/' + ME.u + '/' + w.u, now - 864e5); db.set('v2/fan/' + w.u + '/' + ME.u, now - 864e5); db.set('v2/fol/' + w.u + '/' + ME.u, now - 864e5); db.set('v2/fan/' + ME.u + '/' + w.u, now - 864e5); }); };
  const 문의들 = (u) => (db, now) => { 가족(db, now); for (let k = 0; k < 30; k++) for (const c of ['idea', 'cafe']) { const id = 'fm' + c + String(k).padStart(2, '0'); db.set('v2/feedback/' + id, { k: c, m: '예시로 쓴 글 ' + (k + 1) + '\n둘째 줄', t: now - (k + 1) * 36e5, u }); db.set('v2/fbreply/' + id, { m: '예시 답변입니다', t: now - 5e6 }); } };
  하나('B1344', '문의와 제보 목록에서 한 건을 보고 뒤로 가면 보던 자리 그대로', async (p) => {
    for (const t of ['내 문의', '내 없는 카페 제보']) { await 마이줄(p, '문의와 제보'); await p.tap(new RegExp('^' + t), { in: '#xinfo' }); const a = await 창내리기(p, '#xinfo', '.fbi', 700); await p.tapAt(a[2], a[3]); await p.sees('예시 답변입니다', { in: '#xinfo', ms: 6000 }); await p.back(); await 창그대로(p, '#xinfo', '.fbi', a, t); await p.look(); }
  }, { seed: 문의들(ME.u), 길이: 90000 });
  하나('B1344', '운영자가 받은 문의 하나를 보고 뒤로 가면 보던 자리 그대로', async (p) => {
    p.world.files.set('share.js', (b) => b.toString('utf8').replace(/( admin: ')[^']*/, '$1' + ME.u)); const R = JSON.stringify(p.world.db.rules), 운 = /auth\.uid === '(\w{28})'/.exec(R)[1]; p.world.db.rules = JSON.parse(R.split(운).join(ME.u)); await p.go('');
    await 마이줄(p, '받은 문의와 제보'); await p.tap(/^받은 문의/, { in: '#xinfo .xbox' }); const a = await 창내리기(p, '#xinfo', '.fbi', 700); await p.tapAt(a[2], a[3]); await p.sees('보낸 답변', { in: '#xinfo', ms: 6000 }); await p.back(); await 창그대로(p, '#xinfo', '.fbi', a, '받은 문의');
  }, { seed: 문의들(PAL.u), 길이: 90000 });
  하나('B1344', '전체 랭킹을 내려 사람을 보고 뒤로 가면 보던 자리 그대로', async (p) => {
    for (const t of ['누적', '이번 주']) { await 마이줄(p, '전체 랭킹'); await p.tap(t, { in: '#xinfo' }); const a = await 창내리기(p, '#xinfo', '.xli', 900); await p.tapAt(a[2], a[3]); await p.sees({ css: '#xinfo .person' }, { ms: 6000 }); await p.calm(1000); await p.back(); await p.sees({ css: '#xinfo .rkl' }); await 창그대로(p, '#xinfo', '.xli', a, t + ' 랭킹'); await p.look(); await p.tap('지난주', { in: '#xinfo' }); await p.calm(1500); await wait(800); same(await p.run('document.querySelector("#xinfo .rkl").scrollTop'), 0, '다른 탭을 누르면 맨 위'); }
  }, { seed: 여럿, 길이: 90000 });
  하나('B1344', '친구 관리에서 친구를 보고 뒤로 가면 보던 자리와 찾던 닉네임이 그대로', async (p) => {
    await 마이줄(p, '친구 관리'); const a = await 창내리기(p, '#xinfo', '.frrow', 700); await p.tapAt(a[2], a[3]); await p.sees({ css: '#xinfo .person' }, { ms: 6000 }); await p.calm(1000); await p.back(); await 창그대로(p, '#xinfo', '.frrow', a, '친구');
    await p.tap({ css: '#xinfo .frsrch input' }); await p.type('사람3'); await p.tap(/^예시사람33/, { in: '#xinfo .frres', ms: 6000 }); await p.sees({ css: '#xinfo .person' }, { ms: 6000 }); await p.back(); await p.sees(/예시사람33/, { in: '#xinfo .frres', ms: 6000 }); same(await p.run('document.querySelector("#xinfo .frsrch input").value'), '사람3', '찾던 닉네임'); await p.look();
  }, { seed: 여럿, 길이: 90000 });
  하나('B1344', '원두 모으는 법과 도감에서 안쪽 화면을 보고 뒤로 가면 보던 자리 그대로', async (p) => {
    await 마이줄(p, '원두 모으는 법'); await p.tap(/^콘센트 인증/, { in: '#xinfo' }); const a = await 창내리기(p, '#xinfo', '.xlink', 250); await p.tapAt(a[2], a[3]); await p.gone({ css: '#xinfo .xgw' }); await p.calm(900); await p.back(); await p.sees({ css: '#xinfo .xgw' }); ok(await p.run('!!document.querySelector("#xinfo .xfaq details[open]")'), '펼쳐 둔 칸이 접힘'); await 창그대로(p, '#xinfo', '.xlink', a, '원두 표'); await p.look();
    await 마이줄(p, '브랜드 도감'); const c = await 창내리기(p, '#xinfo', '.dxc', 1500); await p.tap(/^새 브랜드 보너스/, { in: '#xinfo' }); await p.gone({ css: '#xinfo .dxc' }); await p.calm(900); await p.back(); await 창그대로(p, '#xinfo', '.dxc', c, '새 브랜드 보너스'); await p.look();
  }, { 길이: 90000 });
  const 버스서른 = (p) => p.answer('/bus', (q, now) => ({ ts: now, age: 0, more: 0, d: '강남역', a: [...Array(30)].map((_, n) => [String(141 + n), 95 + n * 60, 1 + n, '간선', 640, '예시차고지', '여유', '', null, '10010002' + (n % 10)]) }));
  const 늘리기 = async (p) => { await p.calm(1200); await p.drag(188, 470, 188, 90, 160); await p.until('!!document.querySelector("#nsheet .oshbox.full")', 4000, '창을 늘릴 수 없음'); await p.calm(900); await wait(2600); };
  하나('B1344', '정류장 창을 늘려 내린 채 버스 노선을 보고 뒤로 가면 보던 높이와 자리 그대로', async (p) => {
    버스서른(p); p.answer('/route', (q, now) => { const s = [...Array(50)].map((_, i) => ['예시 정류장 ' + (i + 1), Math.round((37.47 + i * .0012) * 1e5), Math.round((127.0276 + Math.sin(i) * .001) * 1e5), i + 1, 0]); return q.p === '1' ? { b: [], v: [], me: 7 } : { s, b: [], l: s.map((x) => [x[2], x[1]]), me: 7, f: '04:00', e: '23:00', lp: 1, v: [] }; }); await search(p, '강남역', /정류장 번호/); await p.sees('142', { in: '#nsheet' }); await 늘리기(p); const a = await 창내리기(p, '#nsheet', '.rt', 500); await p.tapAt(a[2], a[3]); await p.sees({ css: '#nsheet .rvl .rs' }, { ms: 9000 }); await p.calm(1500); await wait(1300);
    const b = await 창내리기(p, '#nsheet', '.rs', 1200); await p.tap('지도로 노선보기', { in: '#nsheet' }); await p.gone({ css: '#nsheet' }, { ms: 6000 }); await p.calm(2000); await p.look(); await p.tap({ css: '#rbar .rbo' }); await p.sees({ css: '#nsheet .rvl .rs' }, { ms: 9000 }); await 창그대로(p, '#nsheet', '.rs', b, '노선 지도');
    await p.back(); await p.sees({ css: '#nsheet .rt' }); ok(await p.has({ css: '#nsheet .oshbox.full' }), '늘린 창이 줄어듦'); await 창그대로(p, '#nsheet', '.rt', a, '노선'); await p.look();
  }, { 길이: 90000 });
  하나('B1344', '지하철 노선 창을 내려 시간표나 지도를 보고 뒤로 가면 보던 자리 그대로', async (p) => {
    const 표 = []; for (let v = 330; v <= 1486; v += 6) 표.push(v, 0);
    p.answer('/subweek', () => ({ d: 2, w: [[['05:30', '00:20', '성수', '6분'], ['05:30', '00:20', '성수', '6분'], ['05:30', '00:20', '성수', '6분']], [['05:30', '00:20', '성수', '6분'], ['05:30', '00:20', '성수', '6분'], ['05:30', '00:20', '성수', '6분']]], n: ['성수'], s: [0, 0, 0], t: [[표, 표, 표], [표, 표, 표]] }));
    await search(p, '왕십리역', /^왕십리/); await p.sees(/성수행/, { in: '#nsheet', ms: 9000 }); await p.tap({ css: '#nsheet .substrip button.sd' }); await p.sees({ css: '#nsheet .rvl .rs' }, { ms: 6000 }); await p.sees('시간표', { in: '#nsheet', ms: 9000 }); await wait(1300); const a = await 창내리기(p, '#nsheet', '.rs', 300);
    await p.tap('시간표', { in: '#nsheet' }); await p.gone({ css: '#nsheet .rvl .rs' }); await p.calm(1200); await p.back(); await p.sees({ css: '#nsheet .rvl .rs' }, { ms: 6000 }); await 창그대로(p, '#nsheet', '.rs', a, '시간표'); await p.tap('지도로 노선보기', { in: '#nsheet' }); await p.gone({ css: '#nsheet' }, { ms: 6000 }); await p.calm(2000); await p.tap({ css: '#rbar .rbo' }); await p.sees({ css: '#nsheet .rvl .rs' }, { ms: 9000 }); await 창그대로(p, '#nsheet', '.rs', a, '노선 지도');
    await p.back(); await p.sees({ css: '#nsheet .substrip' }); await p.look();
  }, { 길이: 90000 });
  하나('B1344', '이 화면 목록과 찜 목록을 내려 카페를 보고 뒤로 가면 보던 자리 그대로', async (p) => {
    const h = ((p.world.over && p.world.over['index.html']) || await p.net.file('index.html')).toString('utf8'), 앞 = '  function setWant(i, on) {'; same(h.split(앞).length, 2, '찜을 넣는 자리'); p.world.files.set('index.html', () => Buffer.from(h.replace(앞, '  window.__찜 = function (i) { setWant(i, true); };\n' + 앞))); await p.go('');
    await p.run(() => { const C = window.CAFES, c = cafeMap.getCenter(), l = []; for (let i = 0; i < C.lng.length; i++) { const d = Math.hypot(C.lng[i] / 1e5 - c.lng, C.lat[i] / 1e5 - c.lat); if (d < .02) l.push([d, i]); } l.sort((a, b) => a[0] - b[0]).slice(0, 40).forEach((x) => window.__찜(x[1])); });
    await p.tap('#count'); await p.sees({ css: '#panel .hrow' }); await p.calm(1500); let a = await 내리기(p, 1500); await 줄누르기(p); await p.sees({ css: '#panel h1.hcopy' }); await p.calm(1500); await p.back(); await p.sees({ css: '#panel .hrow' }); await 그대로(p, a, '이 화면 목록');
    await p.home(); await p.tap('[data-tab=want]'); await p.sees({ css: '#panel .scroll .row' }); await p.calm(1500); a = await 내리기(p, 1500); await 줄누르기(p); await p.sees({ css: '#panel h1.hcopy' }); await p.calm(1500); await p.back(); await p.sees({ css: '#panel .scroll .row' }); await 그대로(p, a, '찜'); await p.look();
  }, { phone: phone(ME, SPOT.강남), 길이: 90000 });
  하나('B1344', '목록에서 연 카페의 길찾기를 보고 뒤로 가면 카페 카드, 한 번 더 가면 보던 목록 자리 그대로', async (p) => {
    for (const 어디서 of ['검색 결과', '이 화면 목록']) {
      await p.home(); if (어디서 === '검색 결과') { await search(p, '로스터스'); await p.sees('검색 결과', { in: '#panel' }); await p.calm(2000); await 더보기(p, '카페'); } else { await p.tap('#count'); await p.sees({ css: '#panel .hrow' }); await p.calm(1500); }
      const a = await 내리기(p, 1500); await 줄누르기(p); await p.sees({ css: '#panel h1.hcopy' }); const nm = await p.text('#panel h1.hcopy'); await p.calm(1500); await p.tap('도착', { in: '#panel' }); await p.until('document.getElementById("panel").dataset.kind==="route"&&!document.getElementById("panel").hidden', 9000, '길찾기가 열리지 않음'); await p.calm(2000);
      await p.back1({ css: '#panel h1.hcopy' }); same(await p.text('#panel h1.hcopy'), nm, '길찾기에서 돌아온 카페'); await p.calm(1200); await p.back1({ css: '#panel .scroll .row' }); await 그대로(p, a, 어디서); await p.look();
    }
  }, { phone: phone(ME, SPOT.강남), 길이: 90000 });
  // 탭 줄(css)의 모든 탭을 천천히 눌러 본 내용과, 0.13초 사이로 둘을 이어 누른 뒤의 불과 내용이 같은지. 판을 새로 그리는 탭도 있어 누를 때마다 다시 찾는다
  const 탭줄 = (p, css, 내용) => p.run((css, 내용) => { const c = [...document.querySelectorAll(css)].find((e) => e.offsetWidth); if (!c) return null; const b = [...c.querySelectorAll('button')].filter((e) => e.offsetWidth && !e.disabled), on = (e) => e.classList.contains('on') || e.getAttribute('aria-selected') === 'true' || e.getAttribute('aria-pressed') === 'true' || e.getAttribute('aria-current') === 'page', t = (e) => e.textContent.trim().replace(/\d+.*$/, ''), q = [...document.querySelectorAll(내용)].filter((e) => e.offsetWidth).pop(); return { 수: b.length, 불: b.map((e, k) => (on(e) ? k : -1)).filter((k) => k >= 0).join(), 이름: b.map(t), 글: q ? q.innerText.replace(/[\d:.,]+/g, '').replace(/\s+/g, ' ').slice(0, 90) : '', 조각: document.querySelectorAll('.segghost').length }; }, css, 내용);
  const 탭누름 = (p, css, ...ks) => p.run((css, ks) => new Promise((done) => { const go = (i) => { if (i >= ks.length) { done(1); return; } const c = [...document.querySelectorAll(css)].find((e) => e.offsetWidth), b = c && [...c.querySelectorAll('button')].filter((e) => e.offsetWidth && !e.disabled)[ks[i]]; if (b) b.click(); setTimeout(() => go(i + 1), 130); }; go(0); }), css, ks);
  const 빠르게 = async (p, 화면, css, 내용) => {
    await p.until('[].some.call(document.querySelectorAll(' + JSON.stringify(css) + '),function(e){return e.offsetWidth})', 9000, 화면 + '에 탭 줄이 없어 볼 수 없음'); await p.calm(1500); const n = (await 탭줄(p, css, 내용)).수, 글 = []; ok(n > 1, 화면 + '의 탭이 하나뿐이라 볼 수 없음');
    for (let k = 0; k < n; k++) { await 탭누름(p, css, k); await p.calm(1800); await wait(900); const a = await 탭줄(p, css, 내용); same(a.불, String(k), 화면 + '에서 ' + a.이름[k] + ' 하나만 누른 뒤 불이 켜진 탭'); 글.push(a.글); }
    ok(new Set(글).size > 1, 화면 + '의 탭마다 내용이 같아 견줄 수 없음 ' + 글[0]);
    for (let k = 0; k < n; k++) { const 먼저 = (k + 1) % n, 둘째 = n > 2 ? (k + 2) % n : k; await 탭누름(p, css, 먼저, 둘째, k); await p.calm(1800); await wait(900); const a = await 탭줄(p, css, 내용), w = 화면 + '에서 탭을 이어 누르고 마지막에 ' + a.이름[k] + '을 누른 뒤 '; same(a.불, String(k), w + '불이 켜진 탭'); same(a.글, 글[k], w + '보이는 내용'); same(a.조각, 0, w + '남은 표시'); }
  };
  하나('B1345', '마이에서 연 화면의 탭을 빠르게 이어 눌러도 불과 내용이 마지막에 누른 탭', async (p) => {
    await 마이줄(p, '전체 랭킹'); await p.tap('누적', { in: '#xinfo' }); await 빠르게(p, '랭킹', '#xinfo .rktabs', '#xinfo .rkmain'); await p.tap('원두', { in: '#xinfo .rktabs' }); await 빠르게(p, '랭킹 기간', '#xinfo .rkper', '#xinfo .rkmain'); await 마이줄(p, '브랜드 도감'); await 빠르게(p, '도감', '#xinfo .dxtabs', '#xinfo .dxg');
    for (const t of ['내 피드와 링크', '부탁 내역']) { await 마이줄(p, t); await 빠르게(p, t, '#xinfo .askseg', '#xinfo .askpgl'); }
  }, { seed: 여럿, 길이: 150000 });
  하나('B1345', '정류장과 역 창의 탭을 빠르게 이어 눌러도 불과 내용이 마지막에 누른 탭', async (p) => {
    p.answer('/bus', (q, now) => ({ ts: now, age: 0, more: 0, d: '예시', a: [[String(q.id || q.s || q.a || JSON.stringify(q)).replace(/\D/g, '').split('').map((c) => '가나다라마바사아자차'[+c]).join(''), 900, 5, '간선', 640, '예시차고지', '', '', null, '100100022']] }));
    await search(p, '강남역', /정류장 번호/); await 빠르게(p, '정류장', '#nsheet .nshseg', '#nsheet .nshcont .alist, #nsheet .nshcont'); await p.home(); await search(p, '왕십리역', /^왕십리/); await p.sees(/성수행/, { in: '#nsheet', ms: 9000 }); await 빠르게(p, '역', '#nsheet .subseg', '#nsheet .subcont .substrip');
  }, { 길이: 120000 });
  하나('B1345', '길찾기, 커뮤니티, 아래 탭 줄을 빠르게 이어 눌러도 불과 내용이 마지막에 누른 탭', async (p) => {
    const h = ((p.world.over && p.world.over['index.html']) || await p.net.file('index.html')).toString('utf8'), 앞 = 'COMM_STAGE = (function () {'; same(h.split(앞).length, 2, '커뮤니티를 여는 자리'); p.world.files.set('index.html', () => Buffer.from(h.replace(앞, 'COMM_STAGE = 2 || (function () {'))); await p.go('');
    await p.tap('[data-tab=comm]'); await 빠르게(p, '커뮤니티', '#panel .cmseg', '#panel .scroll'); await p.home(); await 빠르게(p, '아래 탭', '#tabbar', '#panel'); await p.go(''); await route(p, '강남역'); await p.look(); await 빠르게(p, '길찾기', '.rtseg', '#panel');
  }, { phone: phone(ME, SPOT.판교), 길이: 150000 });
  // 카페 카드의 보던 자리, 고른 탭, 높이, 같은 건물 줄의 자리. 누른 순간의 값을 적어 둔다(누르려고 내려 가면 자리가 바뀌므로)
  const 카드자리 = '(function(){var d=document.querySelector("#panel .dours"),t=document.querySelector("#panel .otseg .on"),m=document.querySelector("#panel .osame");return d?[Math.round(d.scrollTop),t?t.textContent:"",document.getElementById("panel").getAttribute("data-snap")||"",m?Math.round(m.scrollLeft):0]:null})()';
  const 누른때 = (p) => p.run('document.addEventListener("pointerdown",function(){var v=' + 카드자리 + ';if(v)window.__cd=v},true)');
  const 카드그대로 = async (p, what) => { const a = await p.run('window.__cd'); await p.calm(1500); await wait(1000); const b = await p.run(카드자리); ok(b, what + '에서 돌아온 카드가 없음'); same(b[1], a[1], what + '에서 돌아온 탭'); same(b[2], a[2], what + '에서 돌아온 높이'); near(b[0], a[0], 4, what + '에서 돌아온 카드 자리'); near(b[3], a[3], 4, what + '에서 돌아온 같은 건물 줄'); return a; };
  하나('B1344', '카페 카드의 매장 정보를 보다가 같은 건물의 카페나 길찾기를 보고 뒤로 가면 보던 탭과 자리 그대로', async (p) => {
    const R = '충민로 66'; await p.run('window.__cd=null'); await 누른때(p); const l = await p.run((R) => { const C = window.CAFES, o = []; for (let i = 0; i < C.name.length; i++) if (C.road[i] === R) o.push(C.name[i]); return o; }, R); ok(l.length > 13, '같은 건물의 카페가 줄어 볼 수 없음');
    await search(p, l[0]); await p.tap(new RegExp('^' + l[0].replace(/[()]/g, '.')), { in: '#panel' }); await p.calm(2500); const nm = await p.text('#panel h1.hcopy'); await up(p); await p.tap('매장 정보', { in: '#panel .otseg' }); await p.sees({ css: '#panel .osame .osc' }); await p.calm(1500);
    await p.run('document.querySelector("#panel .osame").scrollLeft=420'); await p.calm(600); await p.tap({ css: '#panel .osame .osc' }, { nth: 4 }); await p.until('document.querySelector("#panel h1.hcopy").textContent!==' + JSON.stringify(nm), 6000, '같은 건물의 카페가 열리지 않음'); await p.calm(2000); await p.back(); same(await p.text('#panel h1.hcopy'), nm, '돌아온 카페'); const a = await 카드그대로(p, '같은 건물의 카페'); ok(a[0] > 100 && a[1] === '매장 정보' && a[3] > 50, '카드를 내려 두지 못해 볼 수 없음 ' + a); await p.look();
    await p.tap('도착', { in: '#panel' }); await p.until('document.getElementById("panel").dataset.kind==="route"', 9000, '길찾기가 열리지 않음'); await p.calm(2000); await p.back(); same(await p.text('#panel h1.hcopy'), nm, '길찾기에서 돌아온 카페'); await 카드그대로(p, '길찾기'); await p.look();
  }, { phone: phone(ME, SPOT.강남), 길이: 90000 });
  하나('B1344', '프로필의 원두 기록을 내려 보다가 동네 지도나 도감을 보고 뒤로 가면 보던 자리 그대로', async (p) => {
    await 마이줄(p, '전체 랭킹'); await p.tap('누적', { in: '#xinfo' }); await p.tap('보리', { in: '#xinfo' }); await p.sees({ css: '#xinfo .pslog .xli' }, { ms: 6000 });
    for (const [t, c] of [['새 동네 지도', '#dmap'], ['브랜드 도감', '#xinfo .dxg']]) { await p.calm(900); await p.run('(function(){var l=document.querySelector("#xinfo .pslog");l.scrollTop=300})()'); await p.calm(600); const y = await p.run('document.querySelector("#xinfo .pslog").scrollTop'); ok(y > 100, '원두 기록이 짧아 볼 수 없음 ' + y); await p.tap(t, { in: '#xinfo .pssee' }); await p.sees({ css: c }, { ms: 6000 }); await p.calm(1000); await p.back(); await p.sees({ css: '#xinfo .pslog .xli' }, { ms: 6000 }); await p.calm(1200); await wait(600); near(await p.run('document.querySelector("#xinfo .pslog").scrollTop'), y, 3, t + '에서 돌아온 원두 기록'); }
    await p.look();
  }, { seed: (db, now) => { 가족(db, now); const k = 'v2/pub/' + PAL.u, v = db.get(k) || {}; v.log = [...Array(40)].map((_, i) => ({ r: '콘센트 인증', a: 10 + i, d: new Date(now - i * 864e5).toISOString().slice(0, 10) })); v.dg = v.dg || { 1168010100: 1 }; v.bd = v.bd || { 1: 1 }; db.set(k, v); }, 길이: 60000 });
  하나('B1344', '컴퓨터에서 길찾기를 내려 보다가 지도의 카페를 보고 닫으면 보던 자리 그대로', async (p) => {
    await route(p, '강남역', '대중교통'); await p.tap({ css: '.trrow' }, { nth: 0 }); await p.calm(2000); await p.run('document.querySelector("#panel .rtbody").scrollTop=200'); await p.calm(500); const y = await p.run('document.querySelector("#panel .rtbody").scrollTop'); ok(y > 30, '길찾기 내용이 짧아 볼 수 없음 ' + y); await p.tap('.rtcf'); await wait(900);
    // 고른 동의 카페만 지도에 나오므로 내 자리에서 가까운 카페부터 하나씩 눌러 본다
    const l = await p.run((x, y) => { const C = window.CAFES, o = []; for (let i = 0; i < C.lng.length; i++) { const a = C.lng[i] / 1e5, b = C.lat[i] / 1e5, d = Math.hypot(a - x, b - y); if (d < .02) o.push([d, a, b]); } return o.sort((a, b) => a[0] - b[0]).slice(0, 8); }, SPOT.판교[0], SPOT.판교[1]);
    for (const c of l) { await p.run((x, y) => window.cafeMap.jumpTo({ center: [x, y], zoom: 18 }), c[1], c[2]); await wait(300); await p.calm(2500, 1); const q = await p.run((x, y) => { const a = window.cafeMap.project([x, y]), b = window.cafeMap.getContainer().getBoundingClientRect(); return [a.x + b.left, a.y + b.top]; }, c[1], c[2]); await p.tapAt(q[0], q[1]); await wait(900); if (await p.has({ css: '.pile .prow' })) { await p.tap({ css: '.pile .prow' }, { nth: 0 }); await wait(900); } if (await p.has({ css: '#panel h1.hcopy' })) break; }
    await p.sees({ css: '#panel h1.hcopy' }, { ms: 6000 }); await p.calm(1200); await p.tap({ css: '#panel [aria-label="닫기"]' }); await p.sees({ css: '#panel .rtbody' }, { ms: 6000 }); await p.calm(1200); near(await p.run('document.querySelector("#panel .rtbody").scrollTop'), y, 3, '카페에서 돌아온 길찾기'); await p.look();
  }, { phone: { ...phone(ME, SPOT.판교), phone: 'pc', w: 1280, h: 620 }, 길이: 60000 });
  하나('B1344', '필터를 내려 브랜드 전체 보기를 보고 뒤로 가면 보던 자리 그대로', async (p) => {
    await p.tap('[data-act=filter]'); await p.until('[].some.call(document.querySelectorAll("#panel button"),function(e){return/전체 보기/.test(e.textContent)})', 9000, '전체 보기가 없어 볼 수 없음'); await p.calm(1200); await p.run('window.__fy=-1;document.addEventListener("click",function(e){var s=document.querySelector("#panel .scroll:not(.fallpg)");if(s&&!s.hidden&&/전체 보기/.test((e.target.closest("button")||{}).textContent||""))window.__fy=s.scrollTop},true);[].filter.call(document.querySelectorAll("#panel button"),function(e){return/전체 보기/.test(e.textContent)}).pop().scrollIntoView({block:"center"})'); await p.calm(900); const q = await p.run(() => { const b = [].filter.call(document.querySelectorAll('#panel button'), (e) => /전체 보기/.test(e.textContent)).pop().getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; });
    await p.tapAt(q[0], q[1]); await p.sees({ css: '#panel .fallpg' }, { ms: 6000 }); await p.calm(1000); const y = await p.run('window.__fy'); ok(y > 200, '필터를 내려 두지 못해 볼 수 없음 ' + y); await p.back1(); ok(!await p.has({ css: '#panel .fallpg' }), '전체 보기가 남음'); await p.calm(1200); near(await p.run('document.querySelector("#panel .scroll").scrollTop'), y, 3, '전체 보기에서 돌아온 필터');
  }, { 길이: 40000 });
}

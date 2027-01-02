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
}

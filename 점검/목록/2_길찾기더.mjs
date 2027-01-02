// 길찾기와 승하차 알림에서 B848(출시 전 버그 찾기) 때 찾은 버그를 한 줄씩
import { ok, same, near, openCafe, route, search, settings, spotOf, wait, 사람 } from '../틀/손.mjs';
import { RELAY } from '../예시/답.mjs';
const { ME, SPOT, phone, people } = 사람;
const seed = (db, now) => people(db, now, ME);
const shut = (p, css) => p.run((s) => { const e = document.querySelector(s); return !e || e.hidden || !e.getClientRects().length; }, css);
const tab = (p) => p.run('(document.querySelector(".rtseg [aria-selected=true]")||{}).textContent||""');
const line = (p) => p.run('cafeMap.getSource("transit")?"대중교통":cafeMap.getSource("walk")?"길":""');
const saved = (p) => p.run('localStorage.getItem("cafemap.rtKeepSave")').then((v) => (v && v !== 'null' ? v : ''));
const noPack = (p) => p.run('(function(){var v=JSON.parse(localStorage.getItem("cafemap.rtKeepSave")||"null");if(v){delete v.d;localStorage.setItem("cafemap.rtKeepSave",JSON.stringify(v))}return 1})()');   // B967 전에 남긴 길처럼 길 없이 출발과 도착만(그때는 다시 찾는다)
const shape = (p) => p.run(() => { const k = cafeMap.getSource('transit') ? 'transit' : 'walk', s = cafeMap.getSource('walk'); if (!s) return ''; const d = s.serialize().data, l = (d.features || [d]).map((f) => (f.geometry || f).coordinates).flat(2).filter((x) => typeof x === 'number'); return k + ' ' + l.length + ' ' + l.slice(0, 6).concat(l.slice(-6)).map((x) => x.toFixed(4)).join(); });   // 지도에 그린 길. walk에 길 전체가 들어 있다(대중교통도)
// 걷는 구간은 길을 따라 그린 모양이 조금 늦게 온다. 1.2초 동안 그대로일 때의 선을 준다
const settled = async (p) => { let a = await shape(p); for (let k = 0, n = 0; k < 40 && n < 4; k++) { await wait(300); const b = await shape(p); n = b === a ? n + 1 : 0; a = b; } return a; };
const recent = (p) => p.run('(JSON.parse(localStorage.getItem("cafemap.recentRt")||"[]")||[]).length');
const keep = async (p) => { await p.tapAt(188, 250); await p.tap('이 길로 가기'); await p.sees({ css: '.rtkc' }); };
const skip = (p, sec) => p.run((s) => { const n = Date.now; Date.now = () => n() + s * 1000; }, sec);   // 화면 안의 시계만 앞으로 돌린다
const station = async (p, name) => { await search(p, name, new RegExp('^' + name)); await p.sees({ css: '#nsheet .nshends' }, { ms: 6000 }); await p.calm(1500); };
const bell = async (p) => { await search(p, '강남역', /정류장 번호/); await p.sees('146', { in: '#nsheet' }); await p.tap('승차 알림 받기', { in: '#nsheet', nth: 1 }); await p.sees(/도착 \d+분 전에 알려 드릴게요/, { in: '#nsheet' }); await p.home(); await p.sees({ css: '#alfab' }); };
// 정류장 자료를 늦게 주면 찾은 목록이 0.3초마다 새로 그려진다. 그동안 찾은 줄을 0.4초 누른다
const slowPick = async (p) => {
  p.world.files.set('busidx/*', async (b) => { await wait(6000); return b; }); await p.tap('[data-tab=route]'); await p.tap('도착지 검색'); await p.type('강남역'); await p.sees('신분당', { in: '#panel' }); await wait(250);
  const a = await p.aim(/^강남역/, { in: '#panel' }), ms = async (type) => p.cdp('Input.dispatchMouseEvent', { type, x: a.x, y: a.y, button: type === 'mouseMoved' ? 'none' : 'left', clickCount: type === 'mouseMoved' ? 0 : 1 });
  await p.run(() => { for (const n of ['mousedown', 'touchstart']) addEventListener(n, (e) => { window.__row = e.target.closest('.row'); }, { capture: true, once: true }); }); if (p.pc) { await ms('mouseMoved'); await ms('mousePressed'); } else await p.touch('touchStart', [[a.x, a.y]]);
  await wait(400); const on = await p.run('!!window.__row&&__row.isConnected'); if (p.pc) await ms('mouseReleased'); else await p.touch('touchEnd', []); ok(on, '누르는 동안 눌린 줄이 새것으로 바뀜'); await p.sees({ css: '.rtseg' }); await p.calm(2500); p.world.files.delete('busidx/*'); await p.look();
};
// 카카오의 장소와 주소 찾기가 실패하게(bad) 하거나 되돌린다
const kakaoBad = async (p, bad) => { await p.until('window.kakao&&kakao.maps&&kakao.maps.services', 5000, '카카오 도구가 켜지지 않음'); await p.run((bad) => { const S = kakao.maps.services, P = S.Places.prototype, G = S.Geocoder.prototype, k = window.__k0 = window.__k0 || [P.keywordSearch, G.addressSearch], f = (q, cb) => { setTimeout(() => cb([], 'ERROR'), 20); }; P.keywordSearch = bad ? f : k[0]; G.addressSearch = bad ? f : k[1]; }, bad); };
// 6호선을 역 차례대로 타는 길 하나만 답으로 준다. a2: 다음 역을 답에 적을지
const line6 = async (p, names, a2) => { const P = await p.run((L) => L.map((n) => { const s = SUBWAY.find((x) => x[2] === n && x[3].some((y) => y[0] === '6호선')); return [s[0] / 1e5, s[1] / 1e5]; }), names), e = P[P.length - 1], w = (q) => ({ m: 'W', sec: 120, d: 100, p: [q, [q[0] + .0005, q[1]]] }), n = names.length - 1; p.answer('/transit', () => ({ r: [{ t: 240 + n * 120, d: n * 1000, x: 0, f: 1550, k: 'SUBWAY', o: 0, s: [w(P[0]), { m: 'S', sec: n * 120, d: n * 1000, p: P, n: ['6호선'], v: ['일반'], a: names[0], b: names[n], c: n, a2: a2 ? names[1] : '', b0: names[n - 1], ns: names }, w(e)] }], st: 'OK', src: 'kakao' })); };
const ride6 = async (p, names, a2) => { await line6(p, names, a2); await p.move(await p.run((n) => { const s = SUBWAY.find((x) => x[2] === n); return [s[0] / 1e5 + .003, s[1] / 1e5]; }, names[0])); await p.go(''); const n0 = p.asked('/push/ride').length; await route(p, names[names.length - 1] + '역'); await wait(400); await p.tap('.trrow'); await p.tap('하차 알림', { in: '#panel' }); await p.sees('하차 알림 켜짐', { in: '#panel' }); for (let k = 0; k < 40 && !p.asked('/push/ride').slice(n0).some((x) => x.b && x.b.ps); k++) await wait(50); const r = p.asked('/push/ride').slice(n0).map((x) => x.b).filter((b) => b && b.ps).pop(); ok(r, '서버에 하차 알림을 걸지 않음'); await p.look(); await p.tap('하차 알림 켜짐', { in: '#panel' }); await p.gone('하차 알림 켜짐'); await p.home(); return r; };
// 핀의 끝에서 12px 안에 버튼이나 탭 바가 있으면 그 이름
const under = (p) => p.run(() => { const c = new Set(); for (const e of document.querySelectorAll('.rtpin')) { const r = e.getBoundingClientRect(), x = (r.left + r.right) / 2; for (const [a, b] of [[0, 0], [12, 0], [-12, 0], [0, 12], [9, 9], [-9, 9]]) { const q = document.elementFromPoint(x + a, r.bottom + b); if (q && !q.closest('.maplibregl-map, .rtpin')) c.add((q.closest('[aria-label]') || q).getAttribute('aria-label') || q.textContent.slice(0, 12)); } } return [...c].join(', '); });
export default function (add) {
  add('길을 찾는 중에 다른 것 누르기', { phone: phone(ME, SPOT.판교, { store: { 'cafemap.rtLast': 'walk' } }), seed, 전체: true }, [
    ['B921', '대중교통을 찾는 중에 뒤로 나가면 늦게 온 답이 화면을 바꾸지 않음', async (p) => {
      await route(p, '강남역', '자동차'); p.world.slow.set('/transit', 2200); await p.tap('대중교통', { in: '.rtseg', calm: 0 }); await wait(350); await p.back(); ok(await shut(p, '#rttop'), '뒤로 눌러도 길찾기가 안 닫힘'); await wait(3000); ok(await shut(p, '#rttop'), '뒤로 나갔는데 대중교통 화면이 저절로 열림'); await p.look(); p.world.slow.delete('/transit');
    }],
    ['B921', '대중교통을 찾는 중에 보던 탭을 다시 누르면 보던 길로 돌아옴', async (p) => {
      await route(p, '강남역', '도보'); p.world.slow.set('/transit', 2200); await p.tap('대중교통', { in: '.rtseg', calm: 0 }); await wait(350); await p.tap('도보', { in: '.rtseg', calm: 0 }); await wait(400); same(await tab(p), '도보', '다시 누른 뒤 켜진 탭'); await p.look(); await wait(2600); same(await tab(p), '도보', '늦은 답이 온 뒤 켜진 탭'); p.world.slow.delete('/transit');
    }],
    ['B921', '카페 근처 역까지 걷는 길도 찾는 동안 화면이 뜨고, 뒤로 가서 그만두면 늦게 온 답을 버림', async (p) => {
      await p.move(SPOT.강남); await p.go(''); await openCafe(p); await p.drag(188, 440, 188, 60, 160); await p.calm(1500); await p.tap('매장 정보', { in: '.otseg' }); await p.tap({ css: '#panel .onear .oln.tap' }, { nth: 0 }); await p.sees({ css: '#nsheet .nshends' }); p.world.slow.set('/walk', 2200); await p.tap('도착', { in: '#nsheet', calm: 0 }); await wait(900); ok(await p.has({ css: '#waitov' }), '찾는 동안 아무 표시가 없음'); await p.back(); await p.gone({ css: '#waitov' }); await wait(2600); ok(await shut(p, '#rttop'), '그만뒀는데 길찾기가 열림'); p.world.slow.delete('/walk');
    }],
    ['B919', '먼 경유지를 들르면 도착이 가까워도 도보로 찾지 않음', async (p) => {
      await p.move(SPOT.강남); await p.go(''); await p.tap('[data-tab=route]'); await p.tap('경유지 추가', { in: '#panel' }); await p.type('서울역'); await wait(400); await p.tap(/^서울역/, { in: '#panel' }); await p.calm(1500); await p.type('예시빌딩'); await wait(1200); await p.tap(/^예시빌딩/, { in: '#panel' }); await p.calm(3000); const t = await tab(p); ok(t && t !== '도보', '서울역을 들르는 길을 도보로 찾음: ' + (await p.text('#panel')).slice(0, 60)); await p.look();
    }],
    ['B923', '앞에 찾은 길의 출발지가 다음 길에 남지 않음', async (p) => {
      await p.tap('[data-tab=route]'); await p.tap({ css: '.rtbox .end.from' }); await p.type('서울역'); await wait(400); await p.tap(/^서울역/, { in: '#panel' }); await p.calm(1500); await p.type('강남역'); await wait(500); await p.tap(/^강남역/, { in: '#panel' }); await p.calm(3000); await p.tap('닫기', { in: '#rttop' }); await p.calm(1200);
      await station(p, '역삼역'); await p.tap('도착', { in: '#nsheet' }); await p.calm(3500); const f = await p.text('#rttop .end.from'); ok(!/서울역/.test(f), '출발 칸에 앞의 출발지가 남음: ' + f); ok(/역삼역/.test(await p.text('#rttop .end.to')), '도착 칸 ' + await p.text('#rttop .end.to'));
      await p.tap('닫기', { in: '#rttop' }); await p.calm(1200); await station(p, '선릉역'); await p.tap('출발', { in: '#nsheet' }); await p.calm(1500); await p.home(); await station(p, '역삼역'); await p.tap('도착', { in: '#nsheet' }); await p.calm(3500); ok(/선릉역/.test(await p.text('#rttop .end.from')), '출발만 골라 둔 역이 사라짐: ' + await p.text('#rttop .end.from'));
    }],
    ['B926', '치자마자 엔터를 누르면 지금 친 글자로 고름', async (p) => {
      await p.tap('[data-tab=route]'); await p.tap('도착지 검색'); await p.type('강남역'); await wait(900); await p.sees(/강남역/, { in: '#panel .rtlist' }); await p.run('(document.getElementById("rtq").select(),0)'); await p.cdp('Input.insertText', { text: '양재역' }); await p.key('Enter'); await p.calm(3000); const t = await p.text('#rttop .end.to'); ok(/양재역/.test(t), '양재역을 치고 눌렀는데 도착이 ' + t);
    }],
  ]);
  add('찾은 곳 천천히 누르기', { phone: phone(ME, SPOT.판교, { store: { 'cafemap.rtLast': 'walk' } }), seed, 전체: true }, [
    ['B992', '찾은 곳을 누르는 동안 목록이 새로 그려지지 않음', slowPick],
    ['B1006', '길찾기 칸에서 카카오가 답하지 못하면 없는 곳이라 하지 않고, 같은 말로 다시 찾으면 나옴', async (p) => {
      await p.go(''); await kakaoBad(p, true); await p.tap('[data-tab=route]'); await p.tap('도착지 검색'); await p.type('예시빌딩'); await p.sees('지금은 찾을 수 없어요. 잠시 뒤 다시 해 주세요', { in: '#panel .rtlist' }); await p.look(); await kakaoBad(p, false); await wait(3200); await p.type('쀍뷁궯'); await p.sees('찾은 곳이 없어요', { in: '#panel .rtlist' }); await p.type('예시빌딩'); await p.sees(/^예시빌딩/, { in: '#panel .rtlist .row' }); await p.home();
    }],
  ]);
  add('옛 자리로 남은 역', { phone: phone(ME, SPOT.강남, { store: { 'cafemap.rtLast': 'car', 'cafemap.recentRt': [{ f: { me: true }, t: { name: '마곡역', lat: 37.55865, lng: 126.83769 }, at: 1 }, { f: { name: '예시빌딩', lat: 37.4985, lng: 127.029 }, t: { name: '예시아파트', lat: 37.396, lng: 127.112 }, v: [{ name: '이촌역', lat: 37.52919, lng: 126.96798 }], at: 1 }] } }), seed, 전체: true }, [
    ['B993', '틀린 자리로 남은 최근 길찾기의 역도 지금 자리로 찾음', async (p) => {
      const go = async (w) => { await p.tap('[data-tab=route]'); const n = p.net ? p.world.asked.length : 0; await p.tap(w, { in: '#panel' }); await p.sees({ css: '.rtseg' }, { ms: 6000 }); await p.calm(2500); const l = p.world.asked.slice(n).filter((x) => x.relay && x.q.t).map((x) => [x.q.f, x.q.t].join('/')); await p.tap('닫기', { in: '#rttop' }); await p.calm(1200); return l.join(' '); };
      const a = await go(/마곡역/); ok(/126\.8254/.test(a) && !/126\.8376/.test(a), '마곡역을 옛 자리에서 찾음: ' + a); const b = await go(/이촌역/); ok(b && !/126\.9679/.test(b), '이촌역을 옛 자리에서 찾음: ' + b);
    }],
  ]);
  add('길찾기의 큰 버튼', { phone: phone(ME, SPOT.판교, { store: { 'cafemap.rtLast': 'car' } }), seed, 전체: true }, [
    ['B996', '내비 앱으로 안내 시작, 앱 고르기, 이 시각으로 찾기, 다시 찾기, 카카오맵에서 보기가 모두 높이 48px, 글자 16px, 모서리 14px', async (p) => {
      const bad = [], see = async (css, n) => { for (const x of await p.run((s) => [].filter.call(document.querySelectorAll(s), (e) => e.getClientRects().length).map((e) => { const c = getComputedStyle(e), r = e.getBoundingClientRect(); return [e.textContent.trim(), Math.round(r.height * 10) / 10, c.fontSize, c.borderTopLeftRadius, e.scrollWidth <= e.clientWidth + 1]; }), css)) { n--; if (x[1] !== 48 || x[2] !== '16px' || x[3] !== '14px' || !x[4]) bad.push(x.join(' ')); } ok(n <= 0, css + ' 버튼이 모자람'); await p.look(); };
      await route(p, '강남역', '자동차'); await see('#panel .nvgo', 1); await p.tap({ css: '#panel .nvgo' }); await p.sees({ css: '#vsheet .nvgo' }); await p.calm(1500); await see('#vsheet .nvgo', 1); await p.back1({ css: '.rtseg' });
      await p.tap('대중교통', { in: '.rtseg' }); await p.calm(2500); await p.tap({ css: '#panel .trat' }); await p.sees('이 시각으로 찾기'); await p.calm(1500); await see('#vsheet .nvgo', 1); await p.back1({ css: '.rtseg' }); await p.home();
      p.world.slow.set('/transit', 'err'); await p.go(''); await route(p, '강남역'); await p.sees('다시 찾기', { in: '#panel' }); await see('#panel .btn.ext', 2); p.world.slow.delete('/transit'); ok(!bad.length, '크기가 다름: ' + bad.join(' / ')); await p.home();
    }],
  ]);
  add('6호선 응암 둘레', { phone: phone(ME, [126.9330, 37.6107], { store: { 'cafemap.rtLast': 'transit' } }), seed, 전체: true }, [
    ['B1007', '한쪽으로만 도는 응암 둘레에서 하차 알림이 열차가 도는 차례로 역을 셈', async (p) => {
      const out = ['응암', '새절', '증산', '디지털미디어시티', '월드컵경기장', '마포구청', '망원', '합정'], a = await ride6(p, ['불광', '독바위', '연신내', '구산', ...out]);
      same(a.ps.join(), ['불광', '독바위', '연신내', '구산', ...out].join(), '불광에서 합정까지 지나는 역'); same(JSON.stringify(a.up), '[["역촌"]]', '불광으로 오는 열차가 있을 역');
      const b = await ride6(p, [...out].reverse().concat('역촌', '불광'), 1); same(b.ps.slice(-3).join(), '응암,역촌,불광', '합정에서 불광까지 마지막 세 역'); same([...b.dn].sort().join(), ['불광', '독바위', '연신내', '구산', '응암'].sort().join(), '탈 열차의 종점이 될 수 있는 역');
    }],
    ['B1007', '연신내에서 거는 승차 알림이 구산이나 응암 뒤의 열차를 가깝다고 하지 않음', async (p) => {
      await p.go(''); await station(p, '연신내역'); await p.tap('6호선', { in: '#nsheet .nshseg' }); await p.calm(1500); await p.tap('승차 알림 받기', { in: '#nsheet', nth: 0 }); for (let k = 0; k < 40 && !p.asked('/push/board').some((x) => x.b && x.b.up); k++) await wait(50);
      const u = p.asked('/push/board').map((x) => x.b).filter((x) => x && x.up).pop(); ok(u && /^6호선/.test(u.l), '6호선 승차 알림에 앞 역이 없음'); await p.look();
      const h = {}; u.up.forEach((x) => { h[x[0]] = x[2] < 0 ? 1 : h[u.up[x[2]][0]] + 1; }); same(['독바위', '불광', '역촌', '응암', '새절'].map((n) => h[n]).join(), '1,2,3,4,5', '연신내까지 남은 역'); ok(!h.구산, '연신내로 오지 않는 구산을 앞 역으로 셈');
    }],
  ]);
  add('남긴 길로 다시 들어오기', { phone: phone(ME, SPOT.강남, { store: { 'cafemap.rtLast': 'walk' } }), seed, 전체: true, keep: true }, [
    ['B922', '길을 남긴 채 카페 링크로 들어오면 찾는 화면 없이 카드가 그대로 있고 기록도 늘지 않음', async (p) => {
      await openCafe(p); await p.tap('공유', { in: '#panel' }); await p.tap('공유', { in: '#omenu' }); await p.tap('링크 복사', { in: '#vsheet' }); await p.until('window.__did.copy.length', 3000, '링크가 복사되지 않음'); const id = (await p.run('window.__did.copy[window.__did.copy.length-1]')).split('/c/')[1]; await p.home();
      await route(p, '서울역', '도보'); await keep(p); const n = await recent(p); await noPack(p); p.world.slow.set('/walk', 1800); await p.before('(()=>{window.__w=0;setInterval(()=>{if(document.getElementById("waitov"))window.__w++},60)})()');
      await p.go('?cafe=' + id); await p.sees({ css: '#panel h1.hcopy' }, { ms: 6000 }); await p.until('!!cafeMap.getSource("walk")', 9000, '남긴 길이 되살아나지 않음'); await wait(1200); ok(await p.has({ css: '#panel h1.hcopy' }), '길을 되살리며 카드가 닫힘'); same(await p.run('window.__w'), 0, '찾는 화면이 뜬 횟수'); same(await recent(p), n, '길찾기 기록 줄 수'); await p.look(); p.world.slow.delete('/walk'); await p.tap('닫기', { in: '#panel' }); await p.sees({ css: '.rtkc' });
    }],
    ['B922', '남긴 길로 들어오면 길 전체가 화면에 들어오고, 그사이 지도를 만졌으면 그대로 둠', async (p) => {
      const all = () => p.run(() => { const d = cafeMap.getSource('walk').serialize().data, l = (d.geometry || d.features[0].geometry).coordinates.map((c) => cafeMap.project(c)), x = l.map((q) => q.x), y = l.map((q) => q.y); return [Math.min(...x), Math.max(...x), Math.min(...y), Math.max(...y)].map(Math.round); }), at = () => p.run('(function(){var c=cafeMap.getCenter();return [c.lng,c.lat]})()');
      await p.go(''); if (!await saved(p)) { await route(p, '서울역', '도보'); await keep(p); await p.go(''); } await p.until('!!cafeMap.getSource("walk")', 9000, '남긴 길이 되살아나지 않음'); await wait(900); await p.calm(2500, 1); const a = await all(); ok(a[0] >= 0 && a[1] <= 375 && a[2] >= 40 && a[3] <= 740, '길이 화면 밖으로 나감 ' + a); await p.look();
      await noPack(p); p.world.slow.set('/walk', 6000); await p.go(''); ok(!await p.run('!!cafeMap.getSource("walk")'), '만지기 전에 길이 그려짐'); await p.drag(300, 500, 120, 300, 200); await wait(1500); const b = await at(); await p.until('!!cafeMap.getSource("walk")', 12000, '남긴 길이 되살아나지 않음'); await wait(1200); const c = await at(); ok(Math.abs(b[0] - c[0]) < .002 && Math.abs(b[1] - c[1]) < .002, '옮겨 둔 지도를 길로 끌고 감'); p.world.slow.delete('/walk');
    }],
    ['B922', '들어온 순간 인터넷이 끊겨도 남긴 길을 지우지 않고, 다시 되면 되살림', async (p) => {
      await p.go(''); if (!await saved(p)) { await route(p, '서울역', '도보'); await keep(p); } ok(await saved(p), '남긴 길이 적히지 않음'); await noPack(p); for (const k of ['/walk', 'api.geoapify.com', 'api.heigit.org']) p.world.slow.set(k, 'cut'); await p.go(''); await wait(3500); ok(await shut(p, '#rttop'), '길찾기 화면이 열림'); ok(await saved(p), '못 받았다고 남긴 길을 지움');
      for (const k of ['/walk', 'api.geoapify.com', 'api.heigit.org']) p.world.slow.delete(k); p.errs.length = 0; await p.run('(dispatchEvent(new Event("online")),0)'); await p.until('!!cafeMap.getSource("walk")', 6000, '인터넷이 다시 되어도 길이 돌아오지 않음'); await p.sees({ css: '.rtkc' });
    }],
    ['B922', '도착한 뒤에 들어오면 길찾기 화면이 열리지 않고 남긴 길이 조용히 끝남', async (p) => {
      await p.go(''); if (!await saved(p)) { await route(p, '서울역', '도보'); await keep(p); } const at = JSON.parse(await saved(p)).e.to; await p.run((a) => { sessionStorage.__at = JSON.stringify(a); }, [at.lng, at.lat]); await p.go(''); await wait(3000); ok(await shut(p, '#panel'), '들어오자마자 다른 화면이 열림'); same(await saved(p), '', '남긴 길'); ok(!await p.has({ css: '.rtkc' }), '도착했는데 남긴 길 칩이 있음'); await p.run((a) => { sessionStorage.__at = JSON.stringify(a); }, SPOT.강남); await p.go('');
    }],
    ['B935', '남긴 길을 다시 열어 X로 닫으면 다음에 들어와도 없음', async (p) => {
      await route(p, '서울역', '도보'); await keep(p); await p.tap('.rtkc'); await p.sees({ css: '#rttop' }); await p.calm(1500); await p.tap('닫기', { in: '#rttop' }); await p.calm(1200); ok(!await p.has({ css: '.rtkc' }), 'X로 닫았는데 남긴 길 칩이 있음'); same(await saved(p), '', 'X로 닫은 뒤 적힌 길'); await p.go(''); await wait(3000); ok(!await p.has({ css: '.rtkc' }), '닫은 길이 다시 들어오니 살아남');
    }],
  ]);
  add('고른 길 그대로 이어 가기', { phone: phone(ME, SPOT.판교, { store: { 'cafemap.rtLast': 'transit' } }), seed, 전체: true }, [
    ['B967', '남긴 대중교통 길은 다시 들어와도 새로 찾지 않고 고른 그대로임', async (p) => {
      await route(p, '강남역'); await p.tap({ css: '.trrow' }, { nth: 1 }); await p.calm(1500); const a = await settled(p); await keep(p); const n = p.asked('/transit').length; ok(/^transit/.test(a), '대중교통 길이 그려지지 않음');
      p.answer('/transit', () => ({ st: 'OK', src: 'kakao', r: [] })); await p.run((a) => { sessionStorage.__at = JSON.stringify(a); }, [SPOT.판교[0] - .012, SPOT.판교[1] + .008]); await p.go(''); await p.until('!!cafeMap.getSource("transit")', 6000, '남긴 길이 되살아나지 않음'); await wait(500);
      same(await settled(p), a, '되살린 길'); same(p.asked('/transit').length, n, '길을 찾은 횟수'); await p.sees({ css: '.rtkc' }); await p.look(); p.world.answers.delete('/transit');
      await p.tap('.rtkc'); await p.calm(2000); await p.sees({ css: '#panel .trrow.on' }); await p.look(); await p.back(); await p.home();
    }, { 길게: 1 }],
    ['B967', '남긴 걷는 길은 인터넷이 끊긴 채 들어와도 그대로 나옴', async (p) => {
      await route(p, '강남역', '도보'); await keep(p); const a = await shape(p), t = await p.text('.rtkc'); ok(/^walk/.test(a), '걷는 길이 그려지지 않음'); for (const k of ['/walk', 'api.geoapify.com', 'api.heigit.org']) p.world.slow.set(k, 'cut');
      await p.go(''); await p.until('!!cafeMap.getSource("walk")', 6000, '남긴 길이 되살아나지 않음'); same(await shape(p), a, '되살린 길'); same(await p.text('.rtkc'), t, '남긴 길 칩'); for (const k of ['/walk', 'api.geoapify.com', 'api.heigit.org']) p.world.slow.delete(k); p.errs.length = 0;
    }],
    ['B967', '앱에서 나가 있는 동안 울리고 끝난 하차 알림은 온 길로 되돌아 걸어도 꺼짐', async (p) => {
      const A = [127.1106, 37.3941], B = [127.0269, 37.4972], M = [(A[0] + B[0]) / 2 + .004, (A[1] + B[1]) / 2]; await p.go(''); await route(p, '강남역'); await p.tap({ css: '.trrow' }, { nth: 1 }); await p.tap('하차 알림', { in: '#panel' }); await p.sees('하차 알림 켜짐', { in: '#panel' }); await wait(600);
      const t = await p.run(() => { const r = JSON.parse(localStorage.getItem('cafemap.ride')); r.t0 -= 50 * 6e4; if (r.until) r.until = Math.max(r.until, Date.now() + 36e5); localStorage.setItem('cafemap.ride', JSON.stringify(r)); const o = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k !== 'cafemap.ride') o.call(this, k, v); }; return Date.now(); });   // 50분 전에 건 것으로
      p.answer('/push/ride', (q, now, b) => b && b.log ? { ok: 1, rl: [{ t: t - 20 * 6e4, c: 2, m: 's1', s: t - 20 * 6e4 }] } : { ok: 1, old: 1 }); await p.run((a) => { sessionStorage.__at = JSON.stringify(a); }, [M[0] + (B[0] - M[0]) * .97, M[1] + (B[1] - M[1]) * .97]); await p.go('', { fly: false });
      await p.until('!JSON.parse(localStorage.getItem("cafemap.ride")||"null")', 15000, '내린 지 한참인데 하차 알림이 그대로임'); await wait(300); await p.look(); ok(!await p.has(/[하승]차하셨나요/), '내렸는지 묻는 창이 뜸'); same(await p.run('JSON.parse(localStorage.getItem("cafemap.ride"))'), null, '남은 하차 알림'); ok(!await p.has(/곧 하차합니다/), '곧 하차합니다가 남음'); p.world.answers.delete('/push/ride'); await p.run((a) => { sessionStorage.__at = JSON.stringify(a); }, SPOT.판교);
    }],
    ['B972', '길에서 벗어나면 걷는 길만 다시 찾을지 묻고 대중교통은 묻지 않음', async (p) => {
      for (const [m, src] of [['도보', 'walk'], ['대중교통', 'transit']]) {
        await p.go(''); await p.move(SPOT.판교); await route(p, '강남역', m); if (m === '대중교통') { await p.tap('.trrow'); await p.calm(1500); } await keep(p); await p.move([SPOT.판교[0] + .00005, SPOT.판교[1]], { speed: 1 }); await wait(400); for (let k = 0; k < 4; k++) { await p.move([SPOT.판교[0] + .02, SPOT.판교[1] - .012 - k * .0004], { speed: 1.2 }); await wait(400); }
                if (m === '도보') { await p.sees('현위치에서 길을 다시 찾을까요?', { what: '걷는 길인데 묻지 않음' }); await p.tap('취소'); } else { await wait(2500); ok(await p.has({ css: '.rtkc' }) && !await p.has(/길을 다시 찾을까요/), '대중교통인데 다시 찾을지 물음'); await p.look(); }
      }
    }, { 길게: 1 }],
  ]);
  add('길찾기의 시간과 위치', { phone: phone(ME, SPOT.판교, { store: { 'cafemap.rtLast': 'transit' } }), seed, 전체: true }, [
    ['B924', '고른 길의 지하철 시간을 30초마다 새로 받고, 지나간 시간은 지움', async (p) => {
      let k = 0; const ans = [[[400, '신사', 0, 0, 0]], [[185, '신사', 0, 0, 0]], []]; p.answer('/sub', (q, now) => { const d = RELAY['/sub'](q, now); d.L.forEach((L) => { if (L.l === '신분당선') { L.g[0].h = '청계산입구 방면'; L.g[0].t = ans[k]; L.g[0].m = []; } }); return d; });
      const tm = () => p.run('[].map.call(document.querySelectorAll("#panel .trno .tm"),function(e){return e.innerText}).join(" ")'); await route(p, '강남역'); await p.tap('.trrow'); await p.calm(2000); ok(/6분/.test(await tm()), '지하철 시간이 안 나옴: ' + await tm()); k = 1; await skip(p, 32); for (let i = 0; i < 40 && !/[23]분/.test(await tm()); i++) await wait(100); ok(/[23]분/.test(await tm()), '30초가 지나도 앞의 시간 그대로: ' + await tm());
      k = 2; await skip(p, 32); for (let i = 0; i < 40 && /분/.test(await tm()); i++) await wait(100); ok(!/분|곧 도착/.test(await tm()), '더 오는 열차가 없는데 앞의 시간이 남음: ' + await tm()); p.world.answers.delete('/sub');
    }],
    ['B925', '카페에서 도착을 누르면 답이 늦는 동안 찾는 화면이 뜸', async (p) => {
      await p.move(SPOT.강남); await p.go(''); const nm = await openCafe(p), c = await spotOf(p, nm); await p.move([c[0] + .0079, c[1]]); await wait(300); p.world.slow.set('/walk', 2500); await p.tap('도착', { in: '#panel', calm: 0 }); await wait(900); ok(await p.has({ css: '#waitov' }), '눌러도 0.9초 동안 아무 표시가 없음'); await p.look(); await p.back(); await p.gone({ css: '#waitov' }); p.world.slow.delete('/walk');
    }],
    ['B925', '새 위치를 못 받으면 지도에 보이는 내 위치에서 길을 찾음', async (p) => {
      await p.move(SPOT.강남); await p.go(''); await wait(800); await openCafe(p); await p.run('(window.__geo.mode="off",0)'); await skip(p, 660); await p.tap('도착', { in: '#panel', calm: 0 }); await p.sees({ css: '#rttop .end.to' }, { ms: 7000, what: '지하철처럼 위치를 새로 못 받는 곳에서 카페 길찾기가 안 됨' }); await p.run('(window.__geo.mode="ok",0)');
    }],
  ]);
  const old = Array.from({ length: 30 }, (_, i) => ({ f: { me: true }, t: { name: '옛 장소 ' + i, lat: 37.4 + i * .01, lng: 127.1 }, at: 1e12 + (30 - i) * 1e6 }));
  add('길찾기 기록 맞추기', { phone: phone(ME, SPOT.강남, { store: { 'cafemap.recentRt': [{ f: { me: true }, t: { name: '이 폰에서 찾은 곳', lat: 37.55, lng: 126.97 }, at: 1.7e12 }] } }), seed: (db, now) => { people(db, now, ME); db.set('v2/xp/' + ME.u + '/rtr', old); }, 전체: true }, [
    ['B926', '계정의 기록이 가득 차 있어도 이 폰의 기록이 계정에 올라감', async (p) => {
      for (let i = 0; i < 40; i++) { const r = p.world.db.data.v2.xp[ME.u].rtr; if (r && Object.values(r).some((x) => x.t.name === '이 폰에서 찾은 곳')) break; await wait(200); } const r = Object.values(p.world.db.data.v2.xp[ME.u].rtr || {}); ok(r.some((x) => x.t.name === '이 폰에서 찾은 곳'), '계정에 이 폰의 기록이 없음. 첫 줄 ' + (r[0] && r[0].t.name)); same(r.length, 30, '계정의 기록 줄 수');
    }],
  ]);
  const wide = (o) => ({ ...phone(ME, SPOT.판교, { store: { 'cafemap.rtLast': 'walk' } }), ...o });
  const span = (p) => p.run(() => { const d = cafeMap.getSource('walk').serialize().data, l = (d.geometry || d.features[0].geometry).coordinates.map((c) => cafeMap.project(c)), m = cafeMap.getContainer().getBoundingClientRect(), x = l.map((q) => q.x); return [Math.round(Math.min(...x)), Math.round(m.width - Math.max(...x)), Math.round(m.left)]; });
  const card = async (p, what) => { await bell(p); await p.look(); const b = await p.rect('#alfab'); ok(b.b < p.o.h - 8, what + ' 버튼이 화면 밖 ' + b.b); await p.tap('#alfab'); await p.calm(900); await p.look(); const m = await p.rect('#omenu'); ok(m.w <= 400, what + ' 펼친 알림의 폭 ' + m.w); near(m.r, b.r, 3, what + ' 펼친 알림의 오른쪽 끝이 버튼과'); await p.tap('접기', { in: '#omenu' }); await p.calm(900); await p.tap('#alfab'); await p.tap('끄기', { in: '#omenu' }); await p.gone({ css: '#alfab' }); };
  add('컴퓨터의 길과 알림', { phone: wide({ phone: 'pc', w: 1280, h: 800 }), seed, 전체: true }, [
    ['B911', '컴퓨터에서 길이 지도 한쪽으로 몰리지 않음', async (p) => { for (const m of ['도보', '대중교통', '자동차']) { if (m === '도보') await route(p, '강남역', m); else await p.tap(m, { in: '.rtseg' }); await p.calm(3000, 1); await wait(700); const s = await span(p); near(s[0], s[1], 90, m + ' 길의 왼쪽 빈칸이 오른쪽 빈칸과'); const c = await under(p); ok(!c, m + ' 길의 핀에 버튼이 닿음: ' + c); } await p.look(); await p.home(); }],
    ['B929', '컴퓨터에서 길찾기 칸에 치다가 Esc를 누르면 그 칸만 그만두고, 한 번 더 누르면 길찾기가 닫힘', async (p) => {
      await p.tap('[data-tab=route]'); await p.tap('도착지 검색'); await p.type('강남역'); await wait(700); await p.key('Escape'); await wait(400); ok(await p.has({ css: '#panel .rtbox' }), 'Esc 한 번에 길찾기까지 닫힘'); ok(await p.has('도착지 검색', '#panel'), '치던 글자가 남음 ' + await p.text('#panel .rtbox')); await p.look(); await p.key('Escape'); await wait(600); ok(!await p.has({ css: '#panel .rtbox' }), '한 번 더 눌러도 길찾기가 안 닫힘');
    }],
    ['B992', '컴퓨터에서 마우스로 누르는 동안에도 목록이 그대로이고 골라짐', slowPick],
    ['B920', '컴퓨터에서 펼친 알림이 폰 크기이고 버튼 옆에 있음', async (p) => { await card(p, '컴퓨터의'); }],
  ]);
  add('태블릿의 길과 알림', { phone: wide({ w: 820, h: 1180 }), seed, 전체: true }, [
    ['B911', '태블릿에서 도착 핀이 판에 가리지 않음', async (p) => { for (const m of ['도보', '대중교통', '자동차']) { if (m === '도보') await route(p, '강남역', m); else await p.tap(m, { in: '.rtseg' }); await p.calm(3000, 1); await wait(700); const r = (await p.rect('#panel')).r, x = await p.run('Math.round(Math.min.apply(null,[].map.call(document.querySelectorAll(".rtpin"),function(e){return e.getBoundingClientRect().left})))'); ok(x >= r, m + ' 길의 핀(' + x + ')이 판(' + r + ')에 가림'); } await p.look(); await p.home(); }],
    ['B920', '태블릿에서 펼친 알림이 폰 크기이고 버튼 옆에 있음', async (p) => { await card(p, '태블릿의'); }],
  ]);
  for (const [기기, x] of [['폰', { w: 375, h: 812 }], ['컴퓨터', { phone: 'pc', w: 1280, h: 800 }]]) add('길이 없을 때의 지도 앱, ' + 기기, { phone: { ...phone(ME, SPOT.강남, { store: { 'cafemap.rtLast': 'transit', 'cafemap.v6': { nav: 'naver' } } }), ...x }, seed }, [
    ['B1296', 기기 + (기기 === '폰' ? '에서 길이 없으면 카카오맵과 네이버지도 버튼이 나란히 나오고 둘 다 그 도착지로 이어짐' : '에서 길이 없으면 카카오맵 버튼만 나옴'), async (p) => {
      p.answer('/transit', () => ({ r: [] })); await p.go(''); await route(p, '서울역'); await p.sees('대중교통으로 가는 길이 없어요', { in: '#panel', ms: 8000 }); await p.calm(1500);
      const a = await p.run(() => [...document.querySelectorAll('#panel .extgo a')].filter((e) => e.offsetWidth).map((e) => { const r = e.getBoundingClientRect(), s = e.querySelector('span'); return { 말: e.innerText.trim(), x: r.left, r: r.right, y: r.top, b: r.bottom, w: r.width, 넘침: s.scrollWidth > s.clientWidth + 1 || e.scrollWidth > e.clientWidth + 1, 그림: !!e.querySelector('.nvlg'), to: decodeURIComponent(e.href), H: innerHeight }; }));
      same(a.map((e) => e.말).join(), 기기 === '폰' ? '카카오맵,네이버지도' : '카카오맵', '지도 앱 버튼'); ok(a.every((e) => !e.넘침 && e.그림 && e.b <= e.H), '버튼의 글자나 그림이 잘림 ' + JSON.stringify(a));
      ok(/^https:\/\/map\.kakao\.com\/link\/by\/traffic\/.*서울역/.test(a[0].to), '카카오맵 주소가 다름 ' + a[0].to);
      if (a[1]) { ok(/^nmap:\/\/route\/public\?.*dname=서울역/.test(a[1].to), '네이버지도 주소가 다름 ' + a[1].to); near(a[0].w, a[1].w, 1, '두 버튼의 폭'); near(a[0].y, a[1].y, 1, '두 버튼의 높이 자리'); ok(a[1].x - a[0].r >= 6, '두 버튼이 붙음'); }
      await p.look(); p.world.answers.delete('/transit'); await p.home();
    }, { 길이: 40000 }],
    ['B1277', 기기 + '에서 가까워서 대중교통 길이 없으면 도보 길 보기를 눌러 도보 길을 봄', async (p) => {
      p.answer('/transit', () => ({ r: [] })); await p.go(''); await route(p, '예시빌딩'); await p.sees('가까워서 대중교통 길이 없어요', { in: '#panel', ms: 8000 }); await p.calm(1500); same(await p.run(() => getComputedStyle(document.querySelector('#panel .trmsg')).backgroundColor), 'rgba(0, 0, 0, 0)', '안내 글의 바탕'); await p.look();
      await p.tap('걷는 길 보기', { in: '#panel' }); await p.calm(2500); same(await p.run(() => document.querySelector('.rtseg [role=tab][aria-selected=true]').textContent.trim()), '도보', '고른 탭'); await p.sees(/\d+분/, { in: '#panel', ms: 6000 }); ok(!await p.has('걷는 길 보기', '#panel'), '도보 길을 보는데 안내가 남음'); p.world.answers.delete('/transit'); await p.home();
    }, { 길이: 40000 }],
    ['B1296', 기기 + '의 설정에 다른 앱으로 길찾기가 없고 내비 앱과 열차 예매는 그대로 있음', async (p) => {
      await settings(p); await p.sees('내비 앱', { in: '#panel' }); await p.sees('열차 예매 앱', { in: '#panel' }); ok(!await p.has('다른 앱으로 길찾기', '#panel'), '뺀 설정이 남음'); await p.look(); await p.home();
    }],
  ]);
}

// 바깥 서비스(버스, 지하철, 길찾기, 카카오, 유튜브)가 줄 답을 흉내 낸 예시. 모두 지어낸 값이고 역과 정류장 이름, 자리만 공개 자료다.
// 각 칸은 (주소의 물음 q, 지금 때 now, 보낸 글 body) → 돌려줄 것. 한 점검에서만 다른 답이 필요하면 p.answer('/bus', () => ({...}))로 바꾼다.
const hm = (t) => { const d = new Date(t + 324e5); return String(d.getUTCHours()).padStart(2, '0') + ':' + String(d.getUTCMinutes()).padStart(2, '0'); };
export const LINES = { '1호선': ['소요산', '인천'], '2호선': ['성수', '신도림'], '3호선': ['대화', '오금'], '4호선': ['진접', '오이도'], '5호선': ['방화', '마천'], '6호선': ['응암', '신내'], '7호선': ['장암', '석남'], '8호선': ['별내', '모란'], '9호선': ['개화', '중앙보훈병원'], '신분당선': ['신사', '광교'], '수인분당선': ['왕십리', '인천'], '경강선': ['판교', '여주'] };
// 판교역에서 강남역까지 신분당선 역 자리(경도, 위도)
export const PANGYO = [127.11116, 37.39475], GANGNAM = [127.02837, 37.49615];
const SBD = [[127.11116, 37.39475], [127.05536, 37.44751], [127.03856, 37.46976], [127.03424, 37.48407], [127.02837, 37.49615]];
const SBN = ['판교', '청계산입구', '양재시민의숲', '양재', '강남'];
const mid = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => [+(a[0] + (b[0] - a[0]) * i / n).toFixed(5), +(a[1] + (b[1] - a[1]) * i / n).toFixed(5)]);
const path = (l, n = 6) => l.slice(1).reduce((o, p, i) => o.concat(mid(l[i], p, n).slice(1)), [l[0]]);
const dist = (a, b) => Math.round(Math.hypot((a[0] - b[0]) * 88300, (a[1] - b[1]) * 111000));
const walk = (a, b) => ({ m: 'W', sec: Math.max(60, Math.round(dist(a, b) * 1.3 / 1.2)), d: Math.round(dist(a, b) * 1.3), p: mid(a, b, 4) });
export function transit(f, t) {
  const far = dist(f, PANGYO) < 1500 && dist(t, GANGNAM) < 1500, sum = (s, x, fare, k, o) => ({ t: s.reduce((n, q) => n + q.sec, 0) + 240 * (x + 1), d: s.reduce((n, q) => n + q.d, 0), x, f: fare, k, s, o });
  const bus = (n, v, a, b, A, B, c) => ({ m: 'B', sec: Math.round(dist(A, B) / 6), d: Math.round(dist(A, B) * 1.2), p: path([A, [(A[0] + B[0]) / 2 + .004, (A[1] + B[1]) / 2], B], 8), n, v: [v], a, b, c, ns: [a, ...Array.from({ length: c - 1 }, (_, i) => '예시 정류장 ' + (i + 1)), b] });
  if (!far) { const A = mid(f, t, 10)[1], B = mid(f, t, 10)[9]; return { r: [sum([walk(f, A), bus(['146'], '간선', '예시 앞', '예시 뒤', A, B, 6), walk(B, t)], 0, 1500, 'BUS', 0), sum([walk(f, A), bus(['4412', '3422'], '지선', '예시 앞', '예시 뒤', A, B, 8), walk(B, t)], 0, 1500, 'BUS', 1)], st: 'OK', src: 'kakao' }; }
  const sub = { m: 'S', sec: 960, d: 13900, p: path(SBD, 8), n: ['신분당선'], v: ['일반'], a: '판교', b: '강남', c: 4, a2: '청계산입구', b0: '양재', ns: SBN };
  const sub2 = { ...sub, sec: 780, d: 12600, p: path(SBD.slice(0, 4), 8), b: '양재', c: 3, b0: '양재시민의숲', ns: SBN.slice(0, 4) };
  const P1 = [127.1106, 37.3941], G1 = [127.0269, 37.4972], Y1 = [127.0352, 37.4846];
  return { r: [sum([walk(f, SBD[0]), sub, walk(SBD[4], t)], 0, 3050, 'SUBWAY', 0),
    sum([walk(f, P1), bus(['9404', '9408'], '광역', '판교역서편', '강남역', P1, G1, 14), walk(G1, t)], 0, 3000, 'BUS', 1),
    sum([walk(f, SBD[0]), sub2, walk(SBD[3], Y1), bus(['146'], '간선', '양재역', '강남역', Y1, G1, 3), walk(G1, t)], 1, 3150, 'BUS_AND_SUBWAY', 2)], st: 'OK', src: 'kakao' };
}
const train = (now, k, e, n) => k === 'U' ? [[95, e + '행', '1정거장 전', 0, 0, 0, '' + (n + 1)], [460, e + '행', '4정거장 전', 0, 0, 0, '' + (n + 3)]] : [[210, e + '행', '2정거장 전', 0, 0, 0, '' + (n + 2)], [620, e + '행', '6정거장 전', 0, 0, 0, '' + (n + 4)]];
export const RELAY = {
  '/bus': (q, now) => ({ ts: now, age: 0, more: 0, d: '강남역', a: [['146', 95, 1, '간선', 640, '상계주공7단지', '여유', '', null, '100100022'], ['360', 190, 2, '간선', 780, '송파공영차고지', '보통', '', null, '100100055'], ['4412', 420, 4, '지선', 1260, '개포동', '혼잡', '', null, '100100550'], ['9404', 610, 6, '광역', 1500, '분당구미동', '여유', '', null, '100100410'], ['N13', -1, 0, '간선', 0, '', '', '운행 종료', null, '100100589']] }),
  '/sub': (q, now) => ({ ts: now, day: '01', hol: 0, hd: 1, L: (q.l || '').split('|').filter(Boolean).map((w, n) => { const l = w.split('~')[0], e = LINES[l] || ['상행 종점', '하행 종점']; return { l, rt: 1, ag: 5, g: ['U', 'D'].map((k, i) => ({ k, h: e[i] + ' 방면', t: train(now, k, e[i], 2000 + n * 100), m: [[1200, e[i], 0, 0], [1680, e[i], 0, 0], [2400, e[i], 0, 0]], f: '05:30', e: '00:20', et: e[i] })) }; }) }),
  '/subpos': (q, now) => ({ ts: now, age: 3, t: [], off: 0 }),
  '/subweek': () => ({ w: [] }),
  '/klogin/on': () => ({ ok: 1, g: 1, k: 0 }), '/klogin/off': () => ({ ok: 1 }),   // B1252
  '/visit': () => ({ ok: 1, n: 1 }), '/visit/get': () => ({ __code: 403, v: { ok: 0, why: 'no' } }),
  '/route': (q, now) => { const s = Array.from({ length: 14 }, (_, i) => ['예시 정류장 ' + (i + 1), Math.round((37.4700 + i * .0045) * 1e5), Math.round((127.0276 + Math.sin(i) * .001) * 1e5), i + 1, i === 9 ? 1 : 0]); return q.p === '1' ? { b: [3, 8], v: [], me: 7 } : { s, b: [3, 8], l: s.map((x) => [x[2], x[1]]), me: 7, f: '04:00', e: '23:00', lp: 1 }; },
  '/routes': (q) => ({ r: /^\d/.test(q.q || '') ? [[q.q, '100100022', '간선', '상계주공7단지', '강남역', '서울', '11']] : [] }),
  '/legline': () => ({}),
  '/transit': (q) => transit(q.f.split(',').map(Number), q.t.split(',').map(Number)),
  '/walk': (q) => { const f = q.f.split(',').map(Number), t = q.t.split(',').map(Number), m = [t[0], f[1]]; return { coords: path([f, m, t], 6), dist: dist(f, m) + dist(m, t), src: 'tmap' }; },
  '/drive': (q) => { const f = q.f.split(',').map(Number), t = q.t.split(',').map(Number), m = [f[0], t[1]], d = dist(f, m) + dist(m, t); return { coords: path([f, m, t], 8), dist: d, sec: Math.round(d / 7), fare: { taxi: 4800 + Math.round(d / 10), toll: 0 }, src: 'kakao' }; },
  '/parks': () => ({ l: [] }), '/park': (q, now) => ({ a: 42, tot: 120, t: hm(now - 6e4), src: 'seoul' }), '/kpark': () => ({ l: [] }), '/taxis': () => ({ l: [] }),
  '/blog': (q) => q.v === 'yt' ? { p: [{ t: '예시 카페 영상', u: 'https://www.youtube.com/watch?v=aaaaaaaaaaa', b: '예시 채널', d: '20261101', p: 'https://i.ytimg.com/vi/aaaaaaaaaaa/mqdefault.jpg' }] } : { p: [{ t: (q.q || '카페') + ' 다녀온 날', u: 'https://blog.naver.com/example_a/100000001', b: '예시 블로그 가', d: '20261120' }, { t: (q.q || '카페') + '에서 책 읽기', u: 'https://blog.naver.com/example_b/100000002', b: '예시 블로그 나', d: '20261011' }, { t: '동네 카페 이야기', u: 'https://example-c.tistory.com/3', b: '예시 블로그 다', d: '20260930' }], i: [] },
  '/has': () => ({ l: [], r: [], lt: {}, rt: {} }), '/share': () => ({ p: [] }), '/quota': () => ({ d: '2026-12-23', c: {}, list: [], out: [] }),
  '/licgone': () => ({ l: [] }), '/licnew': () => ({ l: [] }), '/busnotice': () => ({ n: [] }), '/fastexit': () => ({ ok: 0 }), '/stoptimes': () => ({}), '/train': () => ({}),
  '/ask': () => ({ ok: 1, id: '-Oexampleexample0001' }), '/pic': () => ({ ok: 1, id: 'a'.repeat(18) }), '/picg': () => ({ l: [] }), '/pic/del': () => ({ ok: 1 }), '/pic/delall': () => ({ ok: 1 }),
  '/push/sub': (q, now, b) => b && b.get ? { ok: 1, p: {}, nd: [] } : { ok: 1 }, '/push/send': () => ({ ok: 1, n: 1 }), '/push/ride': () => ({ ok: 1, k: 'exampleride001' }), '/push/board': () => ({ ok: 1, k: 'exampleboard01' }), 
  // 알림함은 본 때(s)와 지운 줄을 기억한다. 점검이 w.inbox = [{ t, k, ti, bo, go, id }]로 깔아 둔다
  '/push/inbox': (q, now, b, w) => { w.inbox = w.inbox || []; if (b && b.seen) w.inboxSeen = now; if (b && b.rm) w.inbox = w.inbox.filter((x) => !(x.t === b.rm && x.k === b.k)); return { ok: 1, l: w.inbox, s: w.inboxSeen || now - 36e5 }; },
};
// 카카오 장소 찾기. 이름에 낱말이 들면 준다
export const PLACES = [['서울역', '126.9707', '37.5547', '서울 중구 한강대로 405', '교통,수송 > 기차,철도 > 기차역'], ['남산서울타워', '126.9882', '37.5512', '서울 용산구 남산공원길 105', '여행 > 관광,명소'], ['예시빌딩', '127.0290', '37.4985', '서울 강남구 강남대로 400', '부동산 > 빌딩'], ['예시아파트', '127.1120', '37.3960', '경기 성남시 분당구 판교역로 100', '부동산 > 주거시설 > 아파트']]
  .map((x, i) => ({ id: '9000000' + i, place_name: x[0], x: x[1], y: x[2], address_name: x[3], road_address_name: x[3], category_name: x[4], category_group_code: '', phone: '', distance: '', place_url: 'https://place.map.kakao.com/9000000' + i }));

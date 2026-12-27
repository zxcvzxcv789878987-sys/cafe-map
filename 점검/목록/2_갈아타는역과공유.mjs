// 갈아타는 역과 정류장 이름(B1202), 공유로 찜하기의 글 제목(B1203)
import { ok, same, route, wait, 사람 } from '../틀/손.mjs';
const { ME, SPOT, phone, people } = 사람;
const seed = (db, now) => people(db, now, ME);
const w = (q) => ({ m: 'W', sec: 120, d: 100, p: [q, [q[0] + .0004, q[1]]] });
const 길 = (s) => ({ r: [{ t: 2400, d: 15000, x: s.length - 1, f: 1650, k: 'SUBWAY', o: 0, s: [w(s[0].p[0]), ...s, w(s[s.length - 1].p.slice(-1)[0])] }], st: 'OK', src: 'kakao' });
const 역 = (p, l) => p.run((q) => q.map((n) => { const s = SUBWAY.find((x) => x[2].replace(/\([^)]*\)|역$/g, '') === n.replace(/역$/, '')); return [s[0] / 1e5, s[1] / 1e5]; }), l);
const 전철 = (n, a, b, A, B) => ({ m: 'S', sec: 600, d: 6000, p: [A, B], n: [n], v: ['일반'], a, b, c: 1, a2: b, b0: a, ns: [a, b] });
const 버스 = (n, a, b, A, B) => ({ m: 'B', sec: 600, d: 3000, p: [A, [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], B], n: [n], v: ['간선'], a, b, c: 2, ns: [a, '예시 가운데', b] });
// 그 자리의 위아래(정류장은 양옆도)에 이름이 몇 개 있는지
const 이름수 = (p, at, z, 층, 옆) => p.run(async (q) => {
  cafeMap.jumpTo({ center: q.at, zoom: q.z }); await new Promise((r) => { cafeMap.once('idle', r); setTimeout(r, 4000); }); await new Promise((r) => setTimeout(r, 500));
  const c = cafeMap.project(q.at), hit = (x, y) => cafeMap.queryRenderedFeatures([[c.x + x - 1, c.y + y - 1], [c.x + x + 1, c.y + y + 1]], { layers: q.l.filter((i) => cafeMap.getLayer(i)) }).length > 0;
  return [[0, -21], [0, 21], ...(q.o ? [[-24, 0], [24, 0]] : [])].filter((d) => hit(d[0], d[1])).length;
}, { at, z, l: 층, o: 옆 });
export default function (add) {
  add('갈아타는 역과 정류장 이름', { phone: phone(ME, SPOT.강남), seed }, [
    ['B1202', '대중교통 길 지도에서 갈아타는 역 이름이 한 번만 나옴', async (p) => {
      await p.until('window.SUBWAY', 9000, '역 자료를 받지 못함'); const [A, B, C, D] = await 역(p, ['강남', '사당', '삼각지', '공덕']);
      p.answer('/transit', () => 길([전철('2호선', '강남', '사당', A, B), 전철('4호선', '사당', '삼각지', B, C), 전철('6호선', '삼각지', '공덕역', C, D)]));
      try {
        await route(p, '서울역'); await p.until('cafeMap.getLayer("rts-sub")', 5000, '역 표시가 없음'); await p.look();
        for (const z of [11.2, 12, 13, 14.5]) for (const [n, at] of [['사당', B], ['삼각지', C]]) same(await 이름수(p, at, z, ['rts-sub', 'lm-station']), 1, z + '단계에서 ' + n + ' 이름의 수');
      } finally { p.world.answers.delete('/transit'); } await p.home();
    }, { 길이: 40000, 전체: true }],
    ['B1202', '같은 정류장에서 버스를 갈아타도 정류장 이름이 한 번만 나옴', async (p) => {
      const A = [127.0276, 37.4979], B = [127.0352, 37.4846], C = [127.047, 37.4702]; p.answer('/transit', () => 길([버스('146', '예시 앞', '예시 환승', A, B), 버스('4412', '예시 환승', '예시 뒤', B, C)]));
      try { await route(p, '서울역'); await p.until('cafeMap.getLayer("rts-bus")', 5000, '정류장 표시가 없음'); for (const z of [14.2, 15.5, 17.5]) same(await 이름수(p, B, z, ['rts-bus'], true), 1, z + '단계에서 갈아타는 정류장 이름의 수'); await p.look(); } finally { p.world.answers.delete('/transit'); } await p.home();
    }, { 길이: 30000 }],
  ]);
  add('공유받은 글의 제목', { phone: phone(ME, SPOT.강남), seed }, [
    ['B1203', '공유한 글을 서버가 읽지 못해 서비스 이름만 줘도 같이 온 글이 그대로 보임', async (p) => {
      const 글 = '성수동에서 들르기 좋은 카페', 제목 = () => p.run('(document.querySelector("#ssheet .sslk b")||{}).textContent');
      const 보기 = async (u, t, d, x) => { p.answer('/share', async (q) => { if (!q.peek) return { p: [] }; await wait(300); return { ok: 1, t, d }; }); const n = p.asked('/share').filter((r) => r.q.peek).length; await p.go('?shx=' + encodeURIComponent(x) + '&shu=' + encodeURIComponent(u)); await p.sees('어느 카페인가요?'); for (let k = 0; k < 60 && p.asked('/share').filter((r) => r.q.peek).length === n; k++) await wait(100); ok(p.asked('/share').filter((r) => r.q.peek).length > n, '글 제목을 서버에 묻지 않음'); await wait(900); return 제목(); };
      try {
        same(await 보기('https://www.instagram.com/reel/Example0001/', 'Instagram', '', 글), 글, '인스타 글'); await p.look();
        same(await 보기('https://blog.naver.com/example_z/100000777', '네이버 블로그', '당신의 모든 기록을 담는 공간', 글), 글, '블로그 글');
        same(await 보기('https://www.instagram.com/p/Example0002/', 'Instagram', '', ''), 'https://www.instagram.com/p/Example0002/', '글 없이 주소만 공유한 인스타');
        same(await 보기('https://www.instagram.com/p/Example0003/', '서버가 읽은 예시 글', '', 글), '서버가 읽은 예시 글', '서버가 읽은 글');
      } finally { p.world.answers.delete('/share'); }
    }, { 길이: 40000, 전체: true }],
  ]);
}

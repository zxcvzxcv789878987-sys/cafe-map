// 일부러 이상하게 써 보기(B765)에서 찾은 것: 이름이 바뀐 정류장이 둘로 남음(B1380), 낮에 추천된 심야버스(B1381), 다른 노선이 열리는 환승역(B1382)
import { ok, same, near, route, wait, 사람 } from '../틀/손.mjs';
const { ME, SPOT, phone, people } = 사람;
const seed = (db, now) => people(db, now, ME), 시각 = (p, h) => p.run('(function () { var g = Date.prototype.getHours; Date.prototype.getHours = function () { return Math.abs(+this - Date.now()) < 6e4 ? ' + h + ' : g.call(this); }; })()');
const 걷기 = (q) => ({ m: 'W', sec: 120, d: 100, p: [q, [q[0] + .0005, q[1]]] }), A = [127.0266, 37.49778], B = [127.0362, 37.5006];
const 버스길 = (no, v, t, o) => ({ t, d: 4000, x: 0, f: 1500, k: 'BUS', o, s: [걷기(A), { m: 'B', sec: t - 240, d: 3800, p: [A, B], n: [no], v: [v], a: '강남역9번출구', b: '역삼역', c: 3, ns: ['강남역9번출구', '예시1', '예시2', '역삼역'] }, 걷기(B)] });
const 줄 = (p) => p.run(() => [].map.call(document.querySelectorAll('#panel .trrow'), (e) => e.innerText.replace(/\s+/g, ' ').trim()));
export default function (add) {
  add('정류장과 길: 심야버스', { phone: phone(ME, SPOT.강남), seed, 전체: true }, [
    ['B1381', '저녁 8시에 아직 안 다니는 심야버스를 타는 길은 운행 종료로 맨 아래에 나옴', async (p) => {
      p.answer('/transit', () => ({ r: [버스길('N61', '심야', 900, 0), 버스길('예시07', '간선', 1500, 1)], st: 'OK', src: 'kakao' })); p.answer('/bus', (q, now) => ({ ts: now, age: 0, more: 0, d: '예시', sv: 1, a: [['N61', -1, 0, '심야', 0, '예시차고지', '', '첫차 23:40', null, '900000061'], ['예시07', 300, 3, '간선', 900, '예시차고지', '', '', null, '900000007']] }));
      await 시각(p, 20); await route(p, '역삼역'); await p.sees('운행 종료', { in: '#panel', ms: 7000, what: '안 다니는 심야버스에 운행 종료가 없음' }); const l = await 줄(p); same(l.length, 2, '길 수'); ok(/운행 종료/.test(l[1]) && !/운행 종료/.test(l[0]), '심야버스 길이 맨 아래가 아님: ' + l.join(' / ')); await p.look(); await p.home();
    }],
  ]);
  add('정류장과 길: 환승역', { phone: phone(ME, SPOT.강남), seed, 전체: true }, [
    ['B1382', '4호선 서울역에서 도착 정보 전체 보기를 누르면 4호선이 골라져 있음', async (p) => {
      await p.until('window.SUBWAY', 9000, '역 자료를 받지 못함'); const P = await p.run(() => ['서울', '숙대입구', '삼각지'].map((n) => { const s = SUBWAY.find((x) => x[2].replace(/역$/, '') === n && x[3].some((y) => y[0] === '4호선')); return [s[0] / 1e5, s[1] / 1e5]; }));
      p.answer('/transit', () => ({ r: [{ t: 700, d: 3000, x: 0, f: 1550, k: 'SUBWAY', o: 0, s: [걷기(P[0]), { m: 'S', sec: 360, d: 2800, p: P, n: ['4호선'], v: ['일반'], a: '서울역', b: '삼각지', c: 2, a2: '숙대입구', b0: '숙대입구', ns: ['서울역', '숙대입구', '삼각지'] }, 걷기(P[2])] }], st: 'OK', src: 'kakao' }));
      await route(p, '역삼역'); await p.tap('.trrow'); await p.calm(1500); await p.tap('도착 정보 전체 보기', { in: '#panel' }); await p.sees({ css: '#nsheet .subseg' }); await p.calm(900); same(await p.run('(document.querySelector("#nsheet .subseg [aria-selected=true], #nsheet .subseg [aria-pressed=true]")||{}).textContent'), '4호선', '골라진 노선'); await p.look(); await p.back(); await p.home();
    }],
  ]);
  add('정류장과 길: 이름이 바뀐 정류장', { phone: phone(ME, [126.97024, 37.5315]), seed, 전체: true }, [
    ['B1380', '이름이 바뀐 정류장이 옛 이름으로 하나 더 나오지 않고, 누르면 지금 이름이 열림', async (p) => {
      await p.run(() => cafeMap.jumpTo({ center: [126.97024, 37.5315], zoom: 17.5 })); await p.calm(2500, 1); let l = [];
      for (let k = 0; k < 60 && !l.length; k++) { await wait(100); l = await p.run(async () => { if (!cafeMap.getLayer('lm-bus')) return []; const F = cafeMap.queryRenderedFeatures({ layers: ['lm-bus'] }).map((f) => [f.properties.k, +f.properties.j, f.geometry.coordinates]), T = {}; for (const f of F) T[f[0]] = T[f[0]] || await (await fetch('bus/' + f[0] + '.json')).json(); return F.map((f) => { const s = T[f[0]][f[1]], z = cafeMap.project(f[2]), m = cafeMap.getContainer().getBoundingClientRect(); return [s[5].replace(/^0+/, ''), s[2], z.x + m.left, z.y + m.top]; }); }); }
      const q = l.filter((x) => x[0] === '3005'); same([...new Set(q.map((x) => x[1]))].join(), '용산우체국(중)', '번호가 03005인 정류장'); ok(await p.run(async () => (await (await fetch('bus/750_2539.json')).json()).find((s) => s[3] === 'GGB102000005').length > 6), '자료에 옛 이름이 겹친 정류장으로 적혀 있지 않음(검색에 옛 이름이 따로 나옴)'); await p.tapAt(q[0][2], q[0][3]); await p.sees(/용산우체국/, { in: '#nsheet', ms: 4000 }); await p.look(); await p.home();
    }],
  ]);
}

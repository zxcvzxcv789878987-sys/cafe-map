// 하차 알림이 정거장을 세고, 서버 알림을 대신하고, 내리면 꺼지는 것(B1390, B1391 사용자 2027-01-02)
import { ok, same, route, wait, 사람 } from '../틀/손.mjs';
const { ME, SPOT, phone, people } = 사람;
// 길찾기가 준 실제 버스 구간(강남역에서 이수역, 여덟 정거장). 정류장 사이가 260m에서 1,300m까지 고르지 않다
const 길 = {"t":1417,"d":4208,"x":0,"f":1500,"k":"BUS","s":[{"m":"W","sec":60,"d":60,"p":[[127.0262,37.498],[127.02657,37.49779]]},{"m":"B","sec":1117,"d":4008,"p":[[127.02657,37.49779],[127.02658,37.49777],[127.0259,37.49757],[127.02427,37.49705],[127.02413,37.497],[127.02343,37.49679],[127.02281,37.4966],[127.0228,37.49663],[127.02281,37.4966],[127.02172,37.49626],[127.01966,37.49564],[127.01965,37.49567],[127.01966,37.49564],[127.01933,37.49554],[127.01663,37.49472],[127.01582,37.49447],[127.01581,37.49449],[127.01582,37.49447],[127.01412,37.49393],[127.01378,37.49382],[127.01358,37.49377],[127.01339,37.49372],[127.01274,37.49351],[127.01272,37.49355],[127.01274,37.49351],[127.00818,37.4921],[127.00803,37.49205],[127.00779,37.49198],[127.00751,37.4919],[127.00729,37.49185],[127.00657,37.49162],[127.00655,37.49165],[127.00657,37.49162],[127.00441,37.49093],[127.00425,37.49088],[127.00195,37.49021],[126.99881,37.48933],[126.99739,37.48895],[126.99546,37.48835],[126.99472,37.48814],[126.9941,37.48796],[126.99367,37.48782],[126.99352,37.48777],[126.99255,37.48747],[126.99253,37.48752],[126.99255,37.48747],[126.98951,37.48655],[126.98883,37.48633],[126.98882,37.48633],[126.98879,37.48639],[126.98882,37.48633],[126.98846,37.48623],[126.98592,37.48594],[126.98466,37.48581],[126.98466,37.48584]],"n":["040"],"v":["간선"],"a":"강남역9번출구","b":"이수역","c":8,"ns":["강남역9번출구","서초동진흥아파트","서초동유원아파트","지하철2호선교대역4번출구","교대역10번출구","대법원앞","내방역5번출구","방배고개.방배초등학교","이수역"]},{"m":"W","sec":240,"d":200,"p":[[126.98466,37.48584],[126.9816,37.4766]]}]};
// 지나는 정류장의 실제 자리(우리 정류장 자료, 서쪽으로 가는 길의 오른쪽)
const 정류장 = [[127.02278, 37.49658], [127.01977, 37.49575], [127.01584, 37.49447], [127.01278, 37.49355], [127.00653, 37.49167], [126.99275, 37.48753], [126.98881, 37.48639]], P = 길.s[1].p, 끝 = P[P.length - 1];
// 내릴 곳에서 길을 따라 m미터 앞
const 앞 = (m) => { for (let i = P.length - 1; i > 0; i--) { const a = P[i], b = P[i - 1], l = Math.hypot((a[0] - b[0]) * 88300, (a[1] - b[1]) * 110540); if (l >= m) return [a[0] + (b[0] - a[0]) * m / l, a[1] + (b[1] - a[1]) * m / l]; m -= l; } return P[0]; };
const 알림 = (p) => p.run('JSON.parse(localStorage.getItem("cafemap.ride")||"null")'), 물음 = (p) => p.asked('/push/ride').map((x) => (typeof x.body === 'string' ? JSON.parse(x.body) : x.body) || {});
const 남은 = async (p, n, 왜) => { let r; for (let k = 0; k < 30; k++) { r = await 알림(p); if (r && r.left === n) return; await wait(100); } throw new Error(왜 + ': 남은 정거장 ' + (r ? r.left : '꺼짐') + ', 맞는 수 ' + n); };
const 켜기 = async (p) => {
  p.answer('/transit', () => ({ r: [길], st: 'OK', src: 'kakao' })); p.answer('/push/ride', () => ({ ok: 1, nw: 1 })); await p.move(P[0], { speed: 0 }); await p.go(''); if (await p.has({ css: '#alfab' })) { await p.tap('#alfab'); await p.tap(/끄기$/, { in: '#omenu' }); await p.gone({ css: '#alfab' }); }   // 앞 줄에서 켠 것이 남아 있으면 끈다
  await p.run(() => { window.__ride = []; Object.defineProperty(navigator.serviceWorker, 'ready', { configurable: true, value: Promise.resolve({ active: { postMessage: (m) => window.__ride.push(m) }, pushManager: { getSubscription: () => Promise.resolve({ endpoint: 'https://x/e', toJSON: () => ({ endpoint: 'https://x/e' }) }) } }) }); });
  await route(p, '사당역'); await p.tap({ css: '.trrow' }); await p.tap('하차 알림', { in: '#panel' }); await p.sees('하차 알림 켜짐', { in: '#panel' }); await p.until('(JSON.parse(localStorage.getItem("cafemap.ride")||"{}").bs||[]).length===9', 8000, '정류장 자리를 찾지 못함'); await wait(300);
}, 폰알림 = (p) => p.run(() => window.__ride.filter((m) => m && m.type === 'ride').map((m) => m.title));
export default function (add) {
  add('버스 하차 알림 세기', { phone: phone(ME, SPOT.강남역 || P[0], { noti: 'granted', store: { 'cafemap.rtLast': 'transit' } }), seed: (db, now) => people(db, now, ME) }, [
    ['B1391', '버스가 정류장에 설 때마다 남은 정거장이 하나씩 줄고, 정류장에 닿기 전에는 줄지 않고, 한 정거장 전에 폰 알림이 한 번 뜸', async (p) => {
      await 켜기(p);
      for (let k = 0; k < 정류장.length; k++) { await p.move(정류장[k], { speed: 0 }); await 남은(p, 7 - k, (k + 1) + '번째 정류장에 섰을 때'); if (k === 4) { const a = 정류장[4], b = 정류장[5]; await p.move([a[0] + (b[0] - a[0]) * .8, a[1] + (b[1] - a[1]) * .8], { speed: 9 }); await wait(700); await 남은(p, 3, '다음 정류장에 닿기 250m 앞'); } if (k === 5) ok(!(await 폰알림(p)).length, '두 정거장 전에 이미 알림'); }
      for (let k = 0; k < 30 && !(await 폰알림(p)).length; k++) await wait(100); same((await 폰알림(p)).join('/'), '이수역까지 1정거장 남았어요!', '한 정거장 전의 폰 알림'); await p.look();
      await p.move(앞(65), { speed: 0 }); await wait(4000); ok(await 알림(p), '내릴 곳 65m 앞에 선 지 4초 만에 꺼짐'); await p.move(앞(64), { speed: 0 }); await wait(6500); await p.move(앞(62), { speed: 1 }); await p.until('!JSON.parse(localStorage.getItem("cafemap.ride")||"null")', 4000, '내릴 곳 65m 앞에서 내려 10초 넘게 서 있는데 하차 알림이 켜져 있음'); await p.gone({ css: '#alfab' }); await p.look();
    }],
    ['B1390', '버스도 세 정거장 안에서는 앱을 보고 있어도 서버가 같이 따라가서, 폰을 잠그는 순간 신호가 끊겨도 알림이 늦지 않음', async (p) => {
      await 켜기(p); await p.move(정류장[2], { speed: 0 }); await 남은(p, 5, '세 번째 정류장'); await p.until('1', 10); for (let k = 0; k < 250 && !(물음(p).slice(-1)[0] || {}).h; k++) await wait(100); ok((물음(p).slice(-1)[0] || {}).h === 1, '다섯 정거장 전인데 서버가 쉬지 않음'); await wait(15500);
      const n = 물음(p).length; await p.move(정류장[4], { speed: 0 }); await 남은(p, 3, '다섯 번째 정류장'); for (let k = 0; k < 120 && 물음(p).length === n; k++) await wait(100); const b = 물음(p).slice(n); ok(b.length && b[b.length - 1].h === 0, '세 정거장 전인데 서버가 쉬고 있음 ' + JSON.stringify(b.map((x) => x.h)));
    }],
    ['B1390', '서버는 1정거장 전 알림을 보냈다는데 폰에 뜨지 않았으면, 앱에 들어왔을 때 알림을 띄움', async (p) => {
      await 켜기(p); await p.move(정류장[2], { speed: 0 }); await 남은(p, 5, '세 번째 정류장'); await wait(300); p.answer('/push/ride', (q, now, b) => b && b.log ? { ok: 1, rl: [{ t: now - 3e5, c: '11', m: 's1', s: now - 4e4 }] } : { ok: 1, old: 1 });
      await p.leave(); await wait(300); ok(!(await 폰알림(p)).length, '나가기 전에 이미 띄움'); await p.move(정류장[5], { speed: 0 }); await p.enter();   // 폰으로는 두 정거장 전
      await p.sees({ css: '#alfab.soon' }, { ms: 15000 }); for (let k = 0; k < 100 && !(await 폰알림(p)).length; k++) await wait(100);
      same((await 폰알림(p)).join('/'), '이수역까지 1정거장 남았어요!', '들어왔을 때의 폰 알림'); await p.look(); p.world.answers.delete('/push/ride'); p.world.answers.delete('/transit');
    }],
  ]);
}

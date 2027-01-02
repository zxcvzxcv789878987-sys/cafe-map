// 지도에 쓰인 도로와 건물 이름이 정류장 아이콘을 덮지 않는지(B1151). 점검용 지도에는 도로 이름이 없어서 도로는 층의 차례로, 건물은 정류장 바로 위에 하나 놓아 본다
import { ok, route, wait, 사람 } from '../틀/손.mjs';
const { ME, PAL, SPOT, phone, people } = 사람;
// 둘레가 빈 정류장 하나를 골라 그 18px 위에 건물을 놓는다. 그런 정류장이 없으면 null
const 놓기 = (p) => p.run(async () => {
  const m = cafeMap, W = innerWidth, H = innerHeight, near = (q, w, h, l) => m.queryRenderedFeatures([[q.x - w, q.y - h], [q.x + w, q.y + h]], { layers: l.filter((k) => m.getLayer(k)) });
  const 다른 = ['lm-bus', 'lm-taxi', 'lm-exit', 'lm-parking', 'lm-station-ic', 'lm-station', 'lm-cafeblk'];
  // 위로 50px, 옆으로 34px 안에 다른 아이콘이 없는 정류장
  const b = m.queryRenderedFeatures({ layers: ['lm-bus'] }).map((f) => m.project(f.geometry.coordinates)).find((q) => q.x > 45 && q.x < W - 70 && q.y > 170 && q.y < H - 160 && !near({ x: q.x, y: q.y - 32 }, 34, 18, 다른).length);
  if (!b) return null;
  const at = m.unproject([b.x, b.y - 18]), s = m.getSource('lm-apts'); s.setData({ type: 'FeatureCollection', features: [{ type: 'Feature', properties: { name: '예시아파트' }, geometry: { type: 'Point', coordinates: [at.lng, at.lat] } }] });
  await new Promise((f) => setTimeout(f, 1500)); const q = m.project([at.lng, at.lat]);
  return { 건물: near(q, 2, 2, ['lm-apt']).length, 덮음: near({ x: q.x, y: q.y + 18 }, 4, 3, ['lm-apt']).length, 위이름: near({ x: q.x, y: q.y - 17 }, 8, 2, ['lm-apt']).length };
});
export default function (add) {
  add('지도 글자와 아이콘', { phone: { ...phone(ME, SPOT.강남), w: 390, h: 844 }, seed: (db, now) => people(db, now, ME, PAL) }, [
    ['B1151', '정류장 바로 위에 있는 건물의 이름이 정류장 아이콘을 덮지 않고 건물 위쪽에 쓰임', async (p) => {
      let r = null; for (const [a, z] of [[SPOT.강남, 15.6], [SPOT.판교, 15.8], [SPOT.강남, 16]]) {
        await p.run((a, z) => { cafeMap.jumpTo({ center: a, zoom: z }); }, a, z); await p.until("cafeMap.getLayer('lm-bus') && cafeMap.queryRenderedFeatures({ layers: ['lm-bus'] }).length", 8000, '정류장이 안 보임'); await p.calm(2500, 1); await wait(900); r = await 놓기(p); if (r) break;
      }
      ok(r, '볼 만한 정류장이 없음'); await p.look(); ok(r.건물, '건물 아이콘이 안 보임'); ok(!r.덮음, '건물 이름이 정류장 아이콘을 덮음'); ok(r.위이름, '건물 이름이 위쪽에 쓰이지 않음');
    }, { 길이: 40000 }],
    ['B1151', '길찾기의 길 선, 도로 이름, 건물 이름, 정류장 아이콘이 이 차례로 위에 그려짐', async (p) => {
      await route(p, '강남역', '도보'); await p.until("!!cafeMap.getLayer('walk')", 8000, '길 선이 없음'); const o = await p.run(() => { const l = cafeMap.getLayersOrder(); return ['lm-subway-line', 'walk', 'lm-road-small', 'lm-road', 'lm-apt', 'lm-exit', 'lm-bus'].map((k) => l.indexOf(k)); });
      ok(o.every((x, i) => x >= 0 && (!i || x > o[i - 1])), '층의 차례가 다름(지하철 선, 길 선, 작은 길 이름, 큰길 이름, 건물 이름, 출구, 정류장) ' + o.join(' '));
    }, { 길이: 40000 }],
  ]);
}

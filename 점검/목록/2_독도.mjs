// 독도가 제자리에, 어느 확대 단계에서나 보이는지(B1201)
import { ok, same, wait, 사람 } from '../틀/손.mjs';
const { ME, SPOT, phone, people } = 사람, seed = (db, now) => people(db, now, ME), 서도 = [131.8649, 37.2419], 동도 = [131.8697, 37.2399];
export default function (add) {
  for (const [nm, t] of [['밝은', 'light'], ['어두운', 'dark']]) add('독도: ' + nm + ' 지도', { 전체: t === 'dark', phone: phone(ME, SPOT.강남, { store: { 'cafemap.theme': JSON.stringify(t) } }), seed }, [['B1201', nm + ' 지도에서 축소해도 확대해도 독도가 제자리에 보임', async (p) => {
    for (const z of [6, 8, 9.5, 11, 12.4]) {
      await p.run((c, z) => cafeMap.jumpTo({ center: c, zoom: z }), 서도, z);
      // 6단계는 갈 수 있는 범위 끝에 걸려 독도가 화면 밖이면 오른쪽 위로 치우친다. 화면에 든 때만 본다
      await p.until(() => cafeMap.loaded() && cafeMap.areTilesLoaded(), 12000, z + '단계 지도를 못 그림');
      const r = await p.run((a, b, z) => { const m = cafeMap, q = m.project(a), w = m.project(b), W = innerWidth, H = innerHeight; if (q.x < 4 || q.x > W - 4 || q.y < 4 || q.y > H - 4) return { out: 1 };
        const f2 = (l, v) => m.queryRenderedFeatures([[v.x - 30, v.y - 30], [v.x + 60, v.y + 90]], { layers: [l] }).length, f = (l, v) => m.getLayer(l) ? m.queryRenderedFeatures([[v.x - 2, v.y - 2], [v.x + 2, v.y + 2]], { layers: [l] }).length : 0, o = { d: f('dokdo-line', q), dd: f('dokdo-line', w), e: f('dokdo', q), nm: f2('lm-dokdo', q), gl: f('dokdo-glow', m.project([131.8671, 37.2409])), sea: z >= 9 ? m.queryRenderedFeatures(q, { layers: ['water'] }).length : 0 }; return o; }, 서도, 동도, z);
      if (z > 6) ok(!r.out, z + '단계에서 독도가 화면 밖'); if (r.out) continue; ok(z > 11 ? r.e : r.d && r.dd, z + '단계에 독도가 없음 ' + JSON.stringify(r)); same(r.nm, 0, z + '단계에 벌써 이름 "독도"가 나옴(이스터 에그가 열리는 13단계부터여야 함)'); same(!!r.gl, z < 9.8, z + '단계 독도 둘레의 빛(다른 섬처럼 9.8단계에서 꺼져야 함)'); same(r.sea, 0, z + '단계 바탕 지도에서 독도 자리가 바다');
    }
    await p.run((c) => cafeMap.jumpTo({ center: c, zoom: 13.1 }), 동도); await p.until(() => cafeMap.queryRenderedFeatures({ layers: ['lm-dokdo'] }).length, 9000, '13단계에 이름 "독도"가 없음');
    await p.until(() => !!window.REGION_SHAPES, 12000, '지역 경계를 받지 않음'); ok(await p.run(() => /regions\.js\?v=/.test([...document.scripts].map((x) => x.src).join())), '폰에 넣어 둔 옛 경계 자료를 한 번 더 씀');
    ok(await p.run(() => cafeMap.hasImage('ic-taegeukgi')), '이름 옆 태극기를 못 그림'); same(await p.run(() => cafeMap.getPaintProperty('lm-dokdo', 'text-color')), t === 'dark' ? '#b9d8b0' : '#3f6b46', '이름 색');
    await p.look();
    const s = await p.run(() => ['경북', '경북 울릉군', '경남', '경남 하동군'].map((n) => REGION_SHAPES[n].r.map((r) => { let x = 0, y = 0, X = 0, Y = 0; for (let k = 0; k < r.length; k += 2) { x += r[k]; y += r[k + 1]; X += x; Y += y; } return [X / r.length * 2 / 1e5, Y / r.length * 2 / 1e5]; })));
    for (const k of [0, 1]) { const f = s[k].filter((c) => c[0] > 131.5); same(f.length, 2, '울릉도 밖의 섬 수'); ok(f.every((c) => Math.abs(c[0] - 131.867) < .006 && Math.abs(c[1] - 37.241) < .004), '독도 경계가 다른 자리 ' + JSON.stringify(f)); }
    ok(s[3].every((c) => c[1] < 35.5), '하동군 경계가 다른 도에 있음 ' + JSON.stringify(s[3]));
    if (t === 'light') { await p.go('?test'); await p.run(() => { testEggReset('dokdo'); cafeMap.jumpTo({ center: [131.8686, 37.2413], zoom: 13.4 }); }); await p.until(() => testEggHas('dokdo'), 6000, '독도에 가도 이스터 에그가 안 열림'); }   // 실제 앱에서는 출시 56일 뒤에 열린다
  }, { 길이: 70000 }]]);
}

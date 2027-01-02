// 지도 위의 점, 이름, 내 위치. 사용자가 찾았던 버그를 한 줄씩
import { ok, same, near, alone, see, settings, openCafe, spotOf, INK, inkOn, dots, stacks, icons, wait, 사람 } from '../틀/손.mjs';
const { ME, PAL, SPOT, phone, people } = 사람;
const mid = (p, css) => p.run((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, css);
// 누르고 있는 동안 버튼 가운데가 움직였는지
const press = async (p, css) => { const a = await mid(p, css); let m = 0; await p.touch('touchStart', [a]); for (let k = 0; k < 8; k++) { await wait(35); const b = await mid(p, css); m = Math.max(m, Math.hypot(b[0] - a[0], b[1] - a[1])); } await p.touch('touchMove', [[a[0], a[1] - 90]]); await p.touch('touchEnd', []); await wait(300); return m; };
// B1044 바탕 지도의 그림판이 지도 칸에 꼭 맞나. 어긋나면 카페 점과 이름이 바탕 지도와 다른 자리에 놓인다
const 그림판 = (p) => p.run(() => { const c = cafeMap.getCanvas(), e = cafeMap.getContainer(); return { 폭: c.clientWidth - e.clientWidth, 높이: c.clientHeight - e.clientHeight, 점: Math.abs(c.width - e.clientWidth * Math.min(devicePixelRatio, 2)) <= 1, 비율: cafeMap.getPixelRatio(), was: window.__was }; });
const 맞음 = (r, pr) => { same([r.폭, r.높이].join(), '0,0', '바탕 지도와 지도 칸의 차이(폭, 높이)'); ok(r.점 && r.비율 === pr, '바탕 지도를 그리는 비율 ' + r.비율 + ', 화면 ' + pr); };
// B1136 어두운 지도의 빛: 보이는 빛 층, 바탕 지도에 찍힌 노란 점의 수(노란 점은 카페 불빛뿐이다)
const 빛층 = (p) => p.run('cafeMap.getStyle().layers.filter(function(l){return /^g-/.test(l.id)&&(!l.layout||l.layout.visibility!=="none")}).map(function(l){return l.id}).sort().join()');
const 노란점 = (p) => p.run(() => { const m = cafeMap, c = m.getCanvas(), gl = c.getContext('webgl2') || c.getContext('webgl'), b = new Uint8Array(c.width * c.height * 4); m.redraw(); gl.readPixels(0, 0, c.width, c.height, gl.RGBA, gl.UNSIGNED_BYTE, b); let n = 0; for (let i = 0; i < b.length; i += 4) if (b[i] > 110 && b[i] > b[i + 2] + 25) n++; return n; });
// B1218 화면에 든 카페를 고른 지역의 안과 밖으로 나누어, 점(점 캔버스)과 불빛(바탕 지도)이 있는 비율을 잰다
const 안팎 = (p, reg) => p.run((reg) => {
  const m = cafeMap, C = window.CAFES, c = m.getCanvas(), gl = c.getContext('webgl2') || c.getContext('webgl'), d = document.getElementById('dots'); m.redraw(); const w = c.width, h = c.height, b = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, b);
  const e = d.getContext('2d').getImageData(0, 0, d.width, d.height).data, r = m.getContainer().getBoundingClientRect(), q = d.getBoundingClientRect(), k = d.width / q.width, kc = w / r.width, o = { 안: [0, 0, 0], 밖: [0, 0, 0] };
  for (let i = 0; i < C.lng.length; i++) { const z = m.project([C.lng[i] / 1e5, C.lat[i] / 1e5]); if (z.x < 5 || z.y < 5 || z.x > r.width - 5 || z.y > r.height - 5) continue; const t = o[C.sgg[C.dong[C.dongOf[i]][1]][0].split(' ').includes(reg) ? '안' : '밖'], a = ((h - 1 - Math.round(z.y * kc)) * w + Math.round(z.x * kc)) * 4; t[0]++; if (e[(Math.round((z.y + r.top - q.top) * k) * d.width + Math.round((z.x + r.left - q.left) * k)) * 4 + 3] > 20) t[1]++; if (b[a] > 90 && b[a] > b[a + 2] + 25) t[2]++; }
  const f = (t) => ({ 수: t[0], 점: t[1] / t[0], 불빛: t[2] / t[0] }); return { 안: f(o.안), 밖: f(o.밖), 배율: +m.getZoom().toFixed(2) };
}, reg);
const 지역 = async (p, path) => { const r = await p.run((s) => cafeTest.go(s), path); ok(r !== null, path + ' 없음'); await p.until((r) => cafeTest.cur() === r && !cafeMap.isMoving(), 6000, path + '에 가지 않음', r); await wait(700); await p.calm(3000, 1); };
export default function (add) {
  for (const [nm, o] of [['폰', phone(ME, SPOT.강남)], ['컴퓨터', { ...phone(ME, SPOT.강남), phone: 'pc', w: 1366, h: 768 }]]) add(nm + '의 지도 크기', { phone: o, seed: (db, now) => people(db, now, ME) }, [
    ['B1044 ' + nm, nm + '에서 앱을 여는 순간에 창 크기가 바뀌어도 바탕 지도가 지도 칸에 꼭 맞음', async (p) => {
      await p.before(() => { const s = document.createElement('style'); s.textContent = '#map{right:auto!important;bottom:auto!important;width:60vw!important;height:70vh!important}'; new MutationObserver((_, m) => { if (!s.parentNode && !window.__was && document.documentElement) document.documentElement.appendChild(s); const c = document.querySelector('#map .maplibregl-canvas'); if (c) { window.__was = c.clientWidth; m.disconnect(); s.remove(); } }).observe(document, { childList: true, subtree: true }); });
      await p.go(''); const r = await 그림판(p); ok(r.was && r.was < await p.run('cafeMap.getContainer().clientWidth') - 50, '지도를 만들 때의 폭을 줄이지 못함 ' + r.was); 맞음(r, 1); await p.look();
    }, { 길이: 50000 }],
    ['B1044 확대 ' + nm, nm + '에서 쓰는 중에 화면 비율이 바뀌면 바탕 지도도 그 비율로 그림', async (p) => {
      const w = o.w || 375, h = o.h || 812, 배 = (d) => p.cdp('Emulation.setDeviceMetricsOverride', { width: Math.round(w / d), height: Math.round(h / d), deviceScaleFactor: d, mobile: nm === '폰', screenWidth: w, screenHeight: h });
      try { await 배(1.25); await wait(600); await p.calm(1500); 맞음(await 그림판(p), 1.25); await p.look(); } finally { await p.size(); } await wait(400); 맞음(await 그림판(p), 1);
    }],
  ]);
  add('지도의 점과 이름', { phone: phone(ME, SPOT.강남, { store: { 'cafemap.v6': { outline: false } } }), seed: (db, now, w) => { people(db, now, ME); w.roads = 1; }, 전체: true }, [
    ['B743 B546', '카페 점이 역, 정류장, 출구, 택시, 주차장 아이콘을 덮지 않음', async (p) => {
      const out = []; let sum = 0;
      for (const [n, x, y] of [['평내호평역', 127.24435, 37.65315], ['홍대입구역', 126.9239, 37.5570], ['동대문역사문화공원역', 127.0079, 37.5651]]) for (const z of [16, 17]) {
        await see(p, x, y, z); await inkOn(p); const d = await dots(p); ok(d.length > 8, n + ' ' + z + '단계에 카페 점이 ' + d.length + '개뿐');
        const ic = await p.run(() => { const L = ['lm-bus', 'lm-taxi', 'lm-taxi-air', 'lm-exit', 'lm-parking', 'lm-kparking', 'lm-station-ic'].filter((l) => cafeMap.getLayer(l)), s = {}, o = []; for (const f of cafeMap.queryRenderedFeatures({ layers: L })) { const c = f.geometry.coordinates, k = c.join(); if (typeof c[0] !== 'number' || s[k]) continue; s[k] = 1; const q = cafeMap.project(c); o.push([q.x, q.y, f.layer.id]); } return o; });
        sum += ic.length;
        for (const a of d) for (const b of ic) { const dx = Math.max(0, Math.abs(a[0] - b[0]) - 8), dy = Math.max(0, Math.abs(a[1] - b[1]) - 8); if (Math.hypot(dx, dy) < a[2] - 1) out.push(n + ' ' + z + '단계 ' + b[2] + ' ' + Math.round(b[0]) + ',' + Math.round(b[1])); }
      }
      ok(sum > 20, '여섯 화면의 교통 아이콘이 모두 ' + sum + '개뿐'); ok(!out.length, '아이콘을 덮은 점 ' + out.length + '개: ' + out.slice(0, 5).join(' / ')); await see(p, SPOT.강남[0], SPOT.강남[1], 16);
    }],
    ['B1027', '가까이 확대하면 지하철 출구 번호가 지도에 나옴', async (p) => { await see(p, 126.9239, 37.5570, 17); await p.until(() => cafeMap.queryRenderedFeatures({ layers: ['lm-exit'] }).length > 2, 6000, '홍대입구역에 출구 번호가 없음'); await see(p, SPOT.강남[0], SPOT.강남[1], 16); }],
    ['B857', '겹친 카페의 목록은 끌어도 점에 붙어 있고, 축소해서 숫자 점이 없어지면 닫힘', async (p) => {
      const q = await stacks(p); ok(q.length, '숫자가 적힌 점이 화면에 없음'); await p.tapAt(q[0][0], q[0][1]); await p.sees({ css: '.pile' }, { what: '숫자 점(' + q[0].map(Math.round).join() + ')을 눌러도 목록이 안 열림' }); await p.calm(); await p.look({ skip: ['.pile'] }); const x = async () => { const r = await p.rect('.pile'); return r.x + r.w / 2; }, a = await x();
      await p.run('cafeMap.panBy([-40,0],{duration:0})'); await wait(300); ok(await p.has({ css: '.pile' }), '지도를 조금 끌었을 뿐인데 목록이 닫힘'); near(await x() - a, 40, 3, '지도를 40px 끌었을 때 목록이 움직인 거리'); await p.run('cafeMap.zoomTo(8,{duration:500})'); await wait(700); await p.calm(2000, 1); await p.gone({ css: '.pile' }); same(await p.depth(), 1, '목록이 닫힌 뒤 남은 칸'); await see(p, SPOT.강남[0], SPOT.강남[1], 16);
    }],
    ['B851', '이 화면 버튼을 누르고 있어도 제자리', async (p) => { await p.home(); await p.sees({ css: '#count' }); near(await press(p, '#count'), 0, .6, '누르는 동안 움직인 거리'); await p.home(); }],
    ['B498', '꾹 눌러 꽂은 핀의 끝이 누른 자리에 있고, 확대해도 그 자리를 따라감', async (p) => {
      await see(p, 127.0290, 37.5005, 16.5); const s = await p.run(() => { const C = window.CAFES, L = cafeMap.getStyle().layers.map((l) => l.id).filter((x) => /^lm-/.test(x)); for (let y = 300; y < 560; y += 22) for (let x = 60; x < 320; x += 22) { let m = 1e9; for (let i = 0; i < C.lng.length; i++) { const q = cafeMap.project([C.lng[i] / 1e5, C.lat[i] / 1e5]); m = Math.min(m, Math.hypot(q.x - x, q.y - y)); } if (m > 34 && !cafeMap.queryRenderedFeatures([[x - 14, y - 14], [x + 14, y + 14]], { layers: L }).length) return [x, y]; } return null; });
      ok(s, '빈 자리를 못 찾음'); const at = await p.run((x, y) => { const q = cafeMap.unproject([x, y]); return [q.lng, q.lat]; }, s[0], s[1]); await p.hold(s[0], s[1], 750); await p.sees({ css: '.lppin' }); await wait(300);
      const tip = () => p.run(() => { const r = document.querySelector('.lppin').getBoundingClientRect(); return [r.left + r.width / 2, r.bottom]; }); let t = await tip(); near(t[0], s[0], 2.5, '핀 끝의 가로'); near(t[1], s[1], 4, '핀 끝의 세로');
      await p.run('cafeMap.zoomTo(17.3,{duration:300})'); await wait(500); await p.calm(2000, 1); t = await tip(); const e = await p.run((a) => { const q = cafeMap.project(a); return [q.x, q.y]; }, at); near(t[0], e[0], 2.5, '확대한 뒤 핀 끝의 가로'); near(t[1], e[1], 4, '확대한 뒤 핀 끝의 세로'); await p.back1(); same(await p.top(), 'map', '핀에서 뒤로 가면'); await see(p, SPOT.강남[0], SPOT.강남[1], 16);
    }],
    ['B982', '큰길이 골목과 다른 색이고, 지하차도와 고가가 따로 그려지고, 옆길은 한 번만 그리고, 가까이 봐도 건물이 남음', async (p) => {
      const r = await p.run(() => { const L = cafeMap.getStyle().layers, at = (f) => L.findIndex(f), id = (k) => at((l) => l.id === k), col = (k) => JSON.stringify(cafeMap.getPaintProperty(k, 'line-color')), b = L[id('building')];
        return { 띠: id('tunnel_tube'), 테두리: Math.max(...L.map((l, i) => /^road_.*_casing$/.test(l.id) ? i : -1)), 길: at((l) => /^road_(?!area|path)/.test(l.id) && !/_casing$/.test(l.id)), 점선: id('tunnel_dash_one'), 길끝: Math.max(...['road_minor', 'road_secondary_tertiary', 'road_trunk_primary'].map(id)), 그늘: id('bridge_shade'), 고가: at((l) => /^bridge_/.test(l.id) && l.id !== 'bridge_shade'), 옆길: L.filter((l) => /^(road|bridge|tunnel)_(trunk_primary|secondary_tertiary)/.test(l.id) && !JSON.stringify(l.filter).includes('"ramp"')).map((l) => l.id), 건물: b ? b.maxzoom || 24 : 0, 큰길색: col('road_secondary_tertiary'), 골목색: col('road_minor') }; });
      ok(r.띠 > r.테두리 && r.띠 < r.길, '지하차도 띠가 길 테두리와 길 사이에 없음 ' + JSON.stringify(r)); ok(r.점선 > r.길끝, '지하차도 점선이 길에 가림'); ok(r.그늘 > 0 && r.그늘 < r.고가, '고가 그늘이 고가 바로 밑에 없음'); same(r.옆길.join(), '', '옆길을 큰길 폭으로도 그리는 층'); ok(r.건물 >= 22, '건물이 ' + r.건물 + '단계에서 사라짐'); ok(r.큰길색 !== r.골목색, '큰길 색 ' + r.큰길색);
    }],
    ['B580', '지역 경계를 꺼도 지도 배율이 그대로', async (p) => { const z = () => p.run('+cafeMap.getZoom().toFixed(2)'), a = await z(), r = await p.text('#chips .on, #chips button'); await p.tap('지역 경계', { in: '#chips' }); await wait(900); await p.calm(2000, 1); near(await z(), a, .02, '끈 뒤 배율'); await p.tap('지역 경계', { in: '#chips' }); await wait(900); await p.calm(2000, 1); near(await z(), a, .02, '다시 켠 뒤 배율'); same(await p.text('#chips .on, #chips button'), r, '지역 이름'); }],
  ]);
  add('늦게 오는 정류장과 카페 점', { phone: phone(ME, SPOT.강남, { store: { 'cafemap.v6': { outline: false } } }), seed: (db, now, w) => { people(db, now, ME); w.roads = 1; }, 전체: true }, [
    ['B1197', '정류장과 길 자료가 늦게 와도 카페 점이 처음 보인 자리에서 움직이지 않음', async (p) => {
      await inkOn(p); const 늦게 = async (b) => { await wait(700); return b; }; p.world.files.set('bus/*', 늦게); p.world.files.set('taxi/*', 늦게); p.world.slow.set('tiles.openfreemap.org', 400); const out = []; let 옮김 = 0;
      const 본다 = async (n, js, ...v) => {   // 지도는 한 번에 옮겨 세워 두고, 그 뒤 장면마다 그린 원의 자리를 모은다
        await p.run(js, ...v); await p.run(() => { const S = window.__S = { all: new Map(), n: 0, on: 1 }, r = (d) => Math.round(d[0]) + ',' + Math.round(d[1]); (function f() { const l = window.__ink.n; if (S.l !== l) { S.l = l; S.n++; } for (const d of l) if (d[2] > 5 && d[2] < 24 && d[0] > 0 && d[1] > 0 && d[0] < innerWidth && d[1] < innerHeight) S.all.set(r(d), d); if (S.on) requestAnimationFrame(f); })(); });
        await wait(2600); await p.calm(2000, 1); const x = await p.run(() => { const S = window.__S, C = window.CAFES, l = window.__ink.n.filter((d) => d[2] > 6 && d[2] < 24); S.on = 0; const at = []; for (let i = 0; i < C.lng.length; i++) { const q = cafeMap.project([C.lng[i] / 1e5, C.lat[i] / 1e5]); if (q.x > -60 && q.y > -60 && q.x < innerWidth + 60 && q.y < innerHeight + 60) at.push([q.x, q.y]); } const on = l.filter((d) => d[0] > 0 && d[1] > 0 && d[0] < innerWidth && d[1] < innerHeight); return { 원: on.length, 장면: S.n, 옮김: on.filter((d) => !at.some((q) => Math.hypot(q[0] - d[0], q[1] - d[1]) < 1.5)).length, 다름: [...S.all.values()].filter((d) => !l.some((e) => Math.hypot(e[0] - d[0], e[1] - d[1]) < 1.5)).map((d) => d.map(Math.round).join()) }; });
        ok(x.원 > 5, n + '에 카페 원이 ' + x.원 + '개뿐'); 옮김 += x.옮김; if (x.다름.length) out.push(n + ' ' + x.다름.length + '자리(' + x.다름.slice(0, 3).join(' ') + ')');
      };
      const 가기 = (x, y, z) => { cafeMap.jumpTo({ center: [x, y], zoom: z }); };
      await 본다('평내호평역 16단계', 가기, 127.24435, 37.65315, 16); await 본다('홍대입구역 17단계', 가기, 126.9239, 37.5570, 17); await 본다('옆으로 민 자리', () => { cafeMap.panBy([330, 0], { duration: 0 }); }); await 본다('동대문역사문화공원역 16단계', 가기, 127.0079, 37.5651, 16);
      ok(옮김 > 2, '아이콘을 비켜 그린 원이 모두 ' + 옮김 + '개뿐'); ok(!out.length, '처음 보인 자리와 멈춘 자리가 다른 원: ' + out.join(' / '));
    }, { 길이: 60000 }],
  ]);
  add('카페 이름 보이기', { phone: phone(ME, SPOT.강남, { store: { 'cafemap.v6': { names: 'tap' } } }), seed: (db, now) => people(db, now, ME), start: async (p) => { await p.before(INK); await p.go(''); }, 전체: true }, [
    ['B845', '카페 이름이 누를 때만이면 누른 카페의 이름만 나옴', async (p) => {
      await inkOn(p); await p.run('cafeMap.panBy([3,0],{duration:0})'); await wait(500); const a = await p.run('window.__ink.names()'); same(a.length, 0, '누르기 전에 그린 카페 이름 ' + a.slice(0, 3).join(', ') + ' 수'); await inkOn(p);
      const nm = await openCafe(p); await wait(500); const b = await p.run('window.__ink.names()'); ok(b.length, '누른 카페의 이름이 지도에 없음'); ok(b.length === 1, '누른 카페 말고도 이름이 나옴: ' + b.join(', ')); ok(b[0] === '?' || nm.replace(/\s/g, '').startsWith(b[0].replace(/…$/, '').replace(/\s/g, '')), '누른 카페(' + nm + ')가 아닌 이름 ' + b[0]);
    }],
  ]);
  add('내 위치 버튼', { phone: phone(ME, SPOT.강남, { store: { 'cafemap.shell': 2 } }), seed: (db, now) => people(db, now, ME), 전체: true }, [
    ['B207', '새 위치가 3초 뒤에 와도 누르면 바로 지도가 움직임', async (p) => { for (let k = 0; k < 2; k++) await p.drag(300, 500, 60, 260, 160); await p.calm(2000, 1); await p.move(SPOT.강남); await p.run('window.__geo.wait=3000'); await p.film('Math.round(cafeMap.getCenter().lng*1e5)'); await p.tap('#locate', { calm: 0 }); await wait(700); const l = await p.run('(window.__film.on=0,window.__film.l)'); ok(l.some((x) => x[0] < 650 && x[1] !== l[0][1]), '0.6초 안에 지도가 움직이지 않음'); await p.run('window.__geo.wait=0'); await wait(3200); await p.calm(2500, 1); }],
    ['B622', '내 위치 아이콘의 동그라미가 25px', async (p) => { const r = await p.rect('.me .dot'); near(r.w, 25, .6, '동그라미 너비'); }],
    ['B776', '가만히 있으면 오차 안에서 흔들리는 위치에 캐릭터가 움직이지 않고, 걸으면 따라감', async (p) => {
      await p.tap('#locate'); await p.calm(3000, 1); await wait(600); const at = () => p.run(() => { const e = document.querySelector('.me'), m = new DOMMatrix(getComputedStyle(e.closest('.maplibregl-marker') || e).transform), c = cafeMap.getCenter(); return [m.m41, m.m42, c.lng, c.lat]; }); let a = null, m = 0, s = 7;   // 버튼을 누른 뒤 처음 받은 자리로 한 번 미끄러져 맞춘 뒤부터 잰다
      for (let k = 0; k < 14; k++) { s = (s * 16807) % 2147483647; const g = (s % 628) / 100, d = .00006; await p.move([SPOT.강남[0] + Math.cos(g) * d, SPOT.강남[1] + Math.sin(g) * d], { speed: 0, acc: 20 }); await wait(k ? 450 : 2800); const b = await at(); a = a || b; m = Math.max(m, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])); } near(m, 0, 1.5, '흔들리는 위치에 움직인 거리');
      for (let k = 1; k < 9; k++) { await p.move([SPOT.강남[0] + k * .00012, SPOT.강남[1]], { speed: 1.4, acc: 8 }); await wait(500); } const c = await at(); ok(Math.abs(c[2] - a[2]) > .0004 || Math.abs(c[0] - a[0]) > 20, '걸어도 캐릭터가 따라오지 않음'); await p.move(SPOT.강남); await wait(1500);
    }],
    ['B503', '권한이 있는데 위치를 못 찾으면 설정 창 대신 알림만', async (p) => { await p.before('if(window.__geo&&sessionStorage.__late)window.__geo.mode="late"'); await p.run('sessionStorage.__late=1'); await p.go('', { fly: false }); await p.calm(1500, 1); await p.run('sessionStorage.removeItem("__late")'); await p.tap('#locate', { calm: 0 }); await p.sees(/지난 위치를 보여 드려요|찾지 못했어요/, { ms: 6000 }); ok(!await p.has({ css: '#xinfo' }), '위치 켜는 법 창이 뜸'); }],
  ]);
  for (const [nm, o] of [['폰', {}], ['컴퓨터', { phone: 'pc', w: 1366, h: 768 }]]) add(nm + '에서 내 위치 뒤에 홈', { phone: { ...phone(ME, SPOT.강남), ...o }, seed: (db, now) => people(db, now, ME) }, [
    ['B1220', nm + ': 내 위치를 누르고 바로 홈을 눌러도, 확대하다 홈을 눌러도 전국으로 돌아와 시도 이름과 불빛이 나옴', async (p) => {
      const 눌러 = (s) => p.run((s) => { document.querySelector(s).click(); }, s), 전국 = async (n) => { await wait(2300); await p.calm(3000, 1); const r = await p.run(() => [cafeTest.cur(), cafeMap.getZoom()]); ok(r[0] === -1 && r[1] < 8, n + ' 홈을 눌렀는데 고른 지역이 ' + r[0] + ', 배율 ' + r[1].toFixed(1)); };
      const 가기 = async () => { await 눌러('#locate'); await wait(2300); await p.calm(3000, 1); }; await wait(1500); await 가기(); ok(await p.run('cafeTest.cur()>=0'), '내 위치로 가도 동이 골라지지 않음');
      await 눌러('#locate'); await 눌러('#navHome'); await 전국('내 위치를 누르고 바로'); await p.look(); await 눌러('#locate'); await wait(600); await 눌러('#navHome'); await 전국('내 위치로 가는 중에'); await 가기(); await 눌러('#zin'); await wait(60); await 눌러('#navHome'); await 전국('확대하다');
    }],
  ]);
  add('늦게 온 위치', { phone: phone(ME, SPOT.강남), seed: (db, now) => people(db, now, ME) }, [
    ['B1220', '앱에 들어오자마자 홈을 누르면 늦게 온 위치가 지도를 다시 끌고 가지 않음', async (p) => {
      await p.before('if(window.__geo)window.__geo.wait=4000'); await p.go('', { fly: false }); await p.run(() => { document.querySelector('#navHome').click(); }); await wait(5500); await p.calm(3000, 1); const r = await p.run(() => [cafeTest.cur(), cafeMap.getZoom()]); ok(r[0] === -1 && r[1] < 8, '고른 지역 ' + r[0] + ', 배율 ' + r[1].toFixed(1)); ok(await p.has({ css: '.me' }), '늦게 온 내 위치 아이콘이 없음');
    }],
  ]);
  add('위치 권한이 없는 앱', { phone: { ...phone(ME, SPOT.강남, { store: { 'cafemap.shell': 2, 'cafemap.locOk': 0 } }), geo: { mode: 'off', at: SPOT.강남 }, noPerm: true }, seed: (db, now) => people(db, now, ME), 전체: true }, [
    ['B271', '앱에서 위치를 못 받으면 위치 켜는 법 창이 뜨고 설정으로 갈 수 있음', async (p) => { await p.tap('#locate', { calm: 0 }); await p.sees({ css: '#xinfo' }, { ms: 5000, what: '위치 켜는 법 창이 뜨지 않음' }); await p.look(); ok(/설정/.test(await p.text('#xinfo')), '설정 버튼이 없음'); await p.back1(); same(await p.top(), 'map', '뒤로 가면'); }],
  ]);
  add('인터넷이 잠깐 끊겼을 때', { phone: phone(ME), seed: (db, now, w) => { people(db, now, ME); w.roads = 1; }, 전체: true }, [
    ['B894', '지도와 정류장을 받다가 잠깐 끊겨도 스스로 다시 받음', async (p) => {
      // 지도 모양, 조각 목록, 조각, 글자 모양, 정류장 칸을 저마다 처음 부른 때부터 0.3초 동안 끊는다
      const T = 'tiles.openfreemap.org', at = {}, cut = (k) => Date.now() - (at[k] = at[k] || Date.now()) < 300;
      p.world.slow.set(T, (u) => cut(u.startsWith('/planet/') ? '조각' : u.split('/')[1]) ? 'cut' : 0); p.world.files.set('bus/*', (b) => cut('정류장') ? { __code: 503 } : b);
      try {
        await p.cdp('Network.clearBrowserCache'); await p.run('caches.keys().then(function(k){return Promise.all(k.map(function(x){return caches.delete(x)}))})'); await p.go('', { fly: false });
        const see = () => { const m = window.cafeMap, s = m.style.sourceCaches || {}, bad = Object.keys(s).filter((k) => Object.values(s[k]._tiles).some((t) => t.state === 'errored')), n = (l) => m.queryRenderedFeatures({ layers: l.filter((x) => m.getLayer(x)) }).length; return { 바탕: !!s.openmaptiles && s.openmaptiles.getSource().loaded(), 다뜸: m.loaded(), 못받은조각: bad.join(), 길: m.queryRenderedFeatures().filter((f) => f.source === 'openmaptiles').length, 정류장: n(['lm-bus']), 역: n(['lm-station-ic']) }; };
        let s; for (let k = 0; k < 60; k++) { s = await p.run(see); if (s.바탕 && s.다뜸 && !s.못받은조각 && s.길 && s.정류장 && s.역) break; await wait(250); }
        ok(['styles', 'planet', '조각', 'fonts', '정류장'].every((k) => at[k]), '끊어 보지 못한 것이 있음: 끊은 것 ' + Object.keys(at).join(', ')); ok(s.바탕 && s.다뜸 && !s.못받은조각 && s.길 && s.정류장 && s.역, '이어진 뒤에도 돌아오지 않음 ' + JSON.stringify(s)); await p.look(); p.errs.splice(0, p.errs.length, ...p.errs.filter((x) => !/지도 오류 Failed to fetch/.test(x)));   // 일부러 끊은 것
      } finally { p.world.slow.delete(T); p.world.files.delete('bus/*'); }
    }],
  ]);
  add('넓은 화면의 지도 누르기', { phone: { ...phone(ME, SPOT.강남), phone: 'pc', w: 1366, h: 768 }, seed: (db, now) => people(db, now, ME), 전체: true }, [
    ['', '컴퓨터에서도 카페 점과 숫자 점, 택시 승강장 아이콘을 그 자리에서 누를 수 있음', async (p) => {
      await openCafe(p); await p.home(); await see(p, SPOT.강남[0], SPOT.강남[1], 16); const q = await stacks(p); ok(q.length, '숫자가 적힌 점이 화면에 없음'); await p.tapAt(q[0][0], q[0][1]); await p.sees({ css: '.pile' }, { what: '숫자 점(' + q[0].map(Math.round).join() + ')을 눌러도 목록이 안 열림' }); await p.home();
      await see(p, 126.96917, 37.55438, 17); const l = await icons(p, 'lm-taxi'); ok(l.length, '택시 승강장 아이콘이 없음'); await p.tapAt(l[0][0], l[0][1]); await p.sees({ css: '#nsheet .oshbox' }, { ms: 4000, what: '택시 승강장(' + l[0].slice(0, 2).map(Math.round).join() + ')을 눌러도 창이 안 열림' }); await p.look();
    }],
  ]);
  for (const [nm, th, 켬] of [['어두운', 'dark', '동 이름과 그 구의 불빛만'], ['밝은', 'light', '동 이름만']]) add(nm + ' 모드의 지역 경계', { phone: phone(ME, SPOT.강남, { store: { 'cafemap.theme': JSON.stringify(th) } }), seed: (db, now) => people(db, now, ME) }, [
    ['B1218', nm + ' 모드: 구에서 지역 경계를 켜면 ' + 켬 + ', 끄면 구 밖의 카페도 모두 점으로 나오고 배율은 그대로', async (p) => {
      const 말 = (r) => JSON.stringify(r), dk = th === 'dark'; await wait(1500); await p.calm(3000, 1);
      if (dk) { await 지역(p, '경기 수원시'); const c = await 안팎(p, '수원시'); ok(c.안.수 > 500 && c.안.불빛 > .4 && c.밖.불빛 < .05, '수원시 밖의 불빛 ' + 말(c)); }
      await 지역(p, '경기 수원시 장안구'); const a = await 안팎(p, '장안구'); ok(a.안.수 > 200 && a.밖.수 > 200, '화면에 카페가 적음 ' + 말(a)); ok(a.밖.점 < .1, '켰는데 구 밖에 카페 점이 있음 ' + 말(a)); if (dk) ok(a.안.불빛 > .5 && a.밖.불빛 < .05, '켰을 때의 불빛 ' + 말(a)); await p.look();
      await p.tap({ css: '#chips .bndsw' }); await wait(700); await p.calm(2500, 1); const b = await 안팎(p, '장안구'), 큼 = dk ? '불빛' : '점', 선 = dk ? .5 : .9; ok(b.안[큼] > 선 && b.밖[큼] > 선, '껐는데 카페 ' + 큼 + '이 없음 ' + 말(b));
      await inkOn(p); await p.run('(cafeMap.panBy([1,0],{duration:0}),0)'); await wait(500); const s = (await p.run('window.__ink.n.map(function(d){return d[2]}).filter(function(r){return r<4})')).sort((x, y) => x - y); /* B1221 작은 점의 크기 */ if (dk) ok(s.length < 60, '불빛 위에 점을 또 그림 ' + s.length + '개'); else ok(s.length > 300 && s[s.length >> 1] < 1.5, '작은 점 ' + s.length + '개의 반지름 ' + s[s.length >> 1]); near(b.배율, a.배율, .02, '끈 뒤 배율'); await p.look();
      await p.tap({ css: '#chips .bndsw' }); await wait(700); await p.calm(2500, 1); const e = await 안팎(p, '장안구'); ok(e.밖.점 < .1 && (!dk || e.안.불빛 > .5 && e.밖.불빛 < .05), '다시 켠 뒤 ' + 말(e));
    }],
  ]);
  // B1226 점 캔버스에 쓴 동 이름표의 글자와 자리, 로고의 자리를 적어 둔다
  const 표적기 = () => { if (window.__pl) return; const P = CanvasRenderingContext2D.prototype, f = P.fillText, c = P.clearRect; window.__pl = []; P.clearRect = function (x, y, w) { if (this.canvas.id === 'dots' || w > innerWidth) window.__pl = []; return c.apply(this, arguments); }; P.fillText = function (t, x, y) { if (/^600 12\.5px/.test(this.font)) window.__pl.push([t, x, y]); return f.apply(this, arguments); }; };
  for (const [nm, o] of [['폰', {}], ['태블릿', { w: 820, h: 1180 }], ['컴퓨터', { phone: 'pc', w: 1366, h: 768 }]]) add(nm + '에서 끈 구의 동 이름표', { phone: { ...phone(ME, SPOT.강남), ...o }, seed: (db, now) => people(db, now, ME), start: async (p) => { await p.before(표적기); await p.go(''); } }, [
    ['B1226', nm + ': 구에서 지역 경계를 꺼도 동 이름표가 켰을 때와 똑같이 나오고, 확대해도 남고, 누르면 그 동으로 감', async (p) => {
      const 표 = async () => { await p.calm(3000, 1); await p.run('(cafeMap.panBy([1,0],{duration:0}),0)'); await wait(350); return p.run(() => window.__pl.map((a) => a[0]).sort().join()); };
      await wait(1500); await p.calm(3000, 1); await 지역(p, '경기 수원시 장안구'); const a = await 표(); ok(a.split(',').length > 6, '켰을 때 동 이름표가 적음 ' + a);
      await p.tap({ css: '#chips .bndsw' }); await wait(700); same(await 표(), a, '껐을 때의 동 이름표'); await p.look();
      const 겹 = await p.run(() => { const h = window.testThin().big.map((i) => cafeMap.project([CAFES.lng[i] / 1e5, CAFES.lat[i] / 1e5])); return window.__pl.filter((a) => h.some((q) => q.x > a[1] - 8 && q.x < a[1] + 36 && Math.abs(q.y - a[2]) < 12)).map((a) => a[0]).join(); }); same(겹, '', '로고와 겹친 동 이름표');
      const z = await p.run('cafeMap.getZoom()'); if (z > 12.6) { const n = await p.run(() => { const f = cafeMap.queryRenderedFeatures({ layers: ['lm-lgdong'] }).map((x) => x.properties); return [f.filter((x) => x.g === cafeTest.cur()).length, f.length]; }); ok(n[0] === 0 && n[1] > 0, '바탕의 동 이름 ' + n); }
      await p.run('(cafeMap.jumpTo({zoom:13.4}),0)'); await wait(400); ok((await 표()).split(',').length > 3, '확대하면 동 이름표가 없음');
      const t = await p.run(() => { const r = cafeMap.getContainer().getBoundingClientRect(), g = window.__pl.filter((a) => a[1] > 60 && a[1] < r.width - 100 && a[2] > 160 && a[2] < r.height - 200)[0]; return g && [r.left + g[1] + 14, r.top + g[2], g[0]]; }); ok(t, '누를 이름표가 없음'); await p.tapAt(t[0], t[1]); await wait(1500); await p.calm(3000, 1); ok((await p.run('document.querySelector("#chips").textContent')).includes(t[2]), t[2] + ' 이름표를 눌러도 그 동으로 가지 않음');
    }],
  ]);
  for (const [nm, o] of [['폰', {}], ['컴퓨터', { phone: 'pc', w: 1366, h: 768 }]]) add(nm + '에서 카페가 없는 화면', { phone: { ...phone(ME, SPOT.강남, { store: { 'cafemap.v6': { hbase: 'map' } } }), ...o }, seed: (db, now) => people(db, now, ME) }, [
    ['B1236', nm + ': 화면에 카페가 없을 때 가까운 곳의 거리와 눌러 가는 카페가 고른 기준(지도 중심)을 따름', async (p) => {
      await wait(2000); await p.calm(3000, 1); await p.run('(cafeMap.jumpTo({center:[127.0,37.45],zoom:16}),0)'); await wait(900); await p.calm(3000, 1); const 이름 = nm === '폰' ? '가까운 곳' : '가장 가까운 곳 보기';
      const r = await p.run((이름) => { const C = CAFES, d = document.querySelector('.hcdot'), m = cafeMap.getContainer().getBoundingClientRect(), q = d && d.getBoundingClientRect(), c = d ? cafeMap.unproject([q.left + q.width / 2 - m.left, q.top + q.height / 2 - m.top]) : cafeMap.getCenter(), k = Math.cos(c.lat * Math.PI / 180); let b = 1e18, j = -1; for (let i = 0; i < C.lng.length; i++) { const y = C.lat[i] / 1e5 - c.lat, x = (C.lng[i] / 1e5 - c.lng) * k, s = y * y + x * x; if (s < b) { b = s; j = i; } } const u = [...document.querySelectorAll('.emptygo button, #nohere button')].find((e) => e.getClientRects().length && e.textContent.startsWith(이름)); return { m: Math.sqrt(b) * 111320, 이름: C.name[j], 글: u ? u.textContent.replace(이름, '') : '' }; }, 이름);
      ok(r.글, 이름 + ' 단추가 없음'); near(parseFloat(r.글) * (/km/.test(r.글) ? 1000 : 1), r.m, r.m >= 1000 ? 60 : 12, 이름 + '의 거리'); await p.look(); await p.tap(이름); await p.sees({ css: '#panel h1.hcopy' }, { ms: 8000, what: '카드가 열리지 않음' }); same(await p.text('#panel h1.hcopy'), r.이름, '눌러 간 카페');
    }],
  ]);
  add('주차장 옆 카페', { phone: phone(ME, SPOT.강남), seed: (db, now) => people(db, now, ME) }, [
    ['B1235', '카페를 누르면 주차장이 나올 때 카페 점도 같이 비키고, 비킨 뒤에는 주차장을 덮지 않음', async (p) => {
      await wait(1500); await 지역(p, '서울 강남구 역삼동'); await p.run('(cafeMap.jumpTo({center:[127.02968,37.50091],zoom:16.6}),0)'); await wait(1200); await p.calm(3000, 1); await inkOn(p);
      await p.run(() => { const T = window.__q = [], M = cafeMap; (function f() { const c = M.getLayer('lm-parking') ? M.getPaintProperty('lm-parking', 'icon-opacity') : 0, q = M.project([127.02968, 37.50091]), r = M.getContainer().getBoundingClientRect(), l = __ink.n.length ? __ink.n : __ink.l, b = l.filter((a) => a[2] > 9 && Math.hypot(a[0] - q.x - r.left, a[1] - q.y - r.top) < 45).sort((x, y) => y[2] - x[2])[0]; T.push([performance.now(), typeof c === 'number' ? c : 0, b ? b[0] - q.x - r.left : 0, b ? b[1] - q.y - r.top : 0, b ? b[2] : 0]); if (T.length < 400) requestAnimationFrame(f); })(); });
      await openCafe(p, '피스커피'); await wait(1500); await p.calm(2000, 1);
      const r = await p.run(() => { const T = window.__q, z = T.length - 1, 끝 = T[z], i = T.findIndex((a) => a[4] > 11.5), t0 = T[Math.max(0, i)][0], 주 = T.find((a, k) => k >= i && a[1] > .05), 비 = T.find((a, k) => k >= i && Math.hypot(a[2] - 끝[2], a[3] - 끝[3]) < 1.5), f = cafeMap.queryRenderedFeatures({ layers: ['lm-parking'] }).map((x) => cafeMap.project(x.geometry.coordinates)), q = cafeMap.project([127.02968, 37.50091]); return { 주: 주 && 주[0] - t0, 비: 비 && 비[0] - t0, 끝: 끝.map((v) => Math.round(v * 10) / 10), 틈: Math.min(...f.map((g) => Math.max(Math.abs(g.x - q.x - 끝[2]), Math.abs(g.y - q.y - 끝[3])))) }; });
      ok(r.주 !== undefined && r.틈 < 60, '카페 옆 주차장이 나오지 않음 ' + JSON.stringify(r)); ok(r.비 !== undefined && r.비 < r.주 + 450, '카페 점이 주차장보다 늦게 비킴 ' + JSON.stringify(r)); ok(r.틈 > 21, '비킨 뒤에도 주차장을 덮음 ' + JSON.stringify(r)); await p.look();
    }],
  ]);
  add('어두운 모드의 작은 점', { phone: phone(ME, SPOT.강남, { store: { 'cafemap.theme': '"dark"' } }), seed: (db, now) => people(db, now, ME) }, [
    ['B1234', '어두운 모드의 작은 점은 프랜차이즈가 파란 불빛, 저가커피가 주황 불빛, 나머지가 노란 불빛', async (p) => {
      await wait(1500); await 지역(p, '서울 성동구 성수동2가'); await wait(1200); await p.calm(3000, 1);
      const r = await p.run(() => {
        const C = CAFES, m = cafeMap, b = m.getBounds(), d = document.getElementById('dots'), g = d.getContext('2d'), R = d.getBoundingClientRect(), M = m.getContainer().getBoundingClientRect(), k = d.width / R.width, D = g.getImageData(0, 0, d.width, d.height).data, l = [], o = { 프랜차이즈: [0, 0], 저가커피: [0, 0], 나머지: [0, 0] };
        for (let i = 0; i < C.lng.length; i++) { const x = C.lng[i] / 1e5, y = C.lat[i] / 1e5; if (x > b.getWest() && x < b.getEast() && y > b.getSouth() && y < b.getNorth()) { const q = m.project([x, y]); l.push([q.x + M.left, q.y + M.top, C.name[i]]); } }
        for (const a of l) { if (a[1] < 110 || a[1] > innerHeight - 180 || a[0] < 5 || a[0] > innerWidth - 60 || l.some((c) => c !== a && Math.hypot(c[0] - a[0], c[1] - a[1]) < 7)) continue;
          const at = (Math.round((a[1] - R.top) * k) * d.width + Math.round((a[0] - R.left) * k)) * 4, r = D[at], gg = D[at + 1], bb = D[at + 2]; if (D[at + 3] < 200 || r < 150) continue;
          const 색 = bb > r ? '프랜차이즈' : gg < 185 ? '저가커피' : '나머지', 종 = /^(스타벅스|투썸|이디야|할리스|파스쿠찌|커피빈|폴바셋|엔제리너스|탐앤탐스)/.test(a[2]) ? '프랜차이즈' : /^(메가|컴포즈|빽다방|더벤티|매머드|매머드익스프레스|바나프레소)/.test(a[2]) ? '저가커피' : '나머지'; o[종][0]++; if (색 === 종) o[종][1]++; }
        return o; });
      const 말 = JSON.stringify(r); ok(r.프랜차이즈[0] > 1 && r.저가커피[0] > 1 && r.나머지[0] > 30, '잰 점이 적음 ' + 말); ok(r.프랜차이즈[1] >= r.프랜차이즈[0] * .7, '프랜차이즈의 색 ' + 말); ok(r.저가커피[1] >= r.저가커피[0] * .7, '저가커피의 색 ' + 말); ok(r.나머지[1] >= r.나머지[0] * .6, '개인카페의 색 ' + 말); await p.look();
    }],
  ]);
  add('컴퓨터의 나침반', { phone: { ...phone(ME, SPOT.강남), phone: 'pc', w: 1366, h: 768 }, seed: (db, now) => people(db, now, ME) }, [
    ['B1232', '컴퓨터에서 나침반이 내 위치 버튼 위에 늘 있고, 잡고 끌면 지도가 돌고, 누르면 북쪽이 위로 옴', async (p) => {
      await wait(1500); await p.calm(3000, 1); const 잰 = () => p.run(() => { const f = (n) => { const r = document.getElementById(n).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2, r.width]; }; return { 북: f('north'), 내: f('locate'), 방향: cafeMap.getBearing() }; }), 쥐 = (type, x, y, bs) => p.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: bs, clickCount: type === 'mouseMoved' ? 0 : 1 });
      const a = await 잰(); ok(a.북[2] > 30 && Math.abs(a.북[0] - a.내[0]) < 2 && a.내[1] - a.북[1] > 40 && a.내[1] - a.북[1] < 60, '나침반의 자리 ' + JSON.stringify(a)); const 점 = (d, R) => [a.북[0] + Math.cos((d - 90) * Math.PI / 180) * R, a.북[1] + Math.sin((d - 90) * Math.PI / 180) * R];
      await 쥐('mousePressed', ...점(0, 14), 1); for (let d = 6; d <= 90; d += 6) { await 쥐('mouseMoved', ...점(-d, 14 + d / 3), 1); await wait(20); } await wait(300); await 쥐('mouseReleased', ...점(-90, 44), 0); await wait(500); near((await 잰()).방향, 90, 6, '끈 뒤 지도의 방향'); await p.look();
      await 쥐('mousePressed', a.북[0], a.북[1], 1); await 쥐('mouseReleased', a.북[0], a.북[1], 0); await wait(900); near((await 잰()).방향, 0, .5, '누른 뒤 지도의 방향');
    }],
  ]);
  add('어두운 지도의 빛', { phone: phone(ME, SPOT.강남), seed: (db, now) => people(db, now, ME, PAL) }, [
    ['B1136', '어둡게로 바꾸면 전국 지도부터 해안선과 카페 불빛이 나오고, 다시 밝게로 바꾸면 모두 사라짐', async (p) => {
      const go = async (t) => { await settings(p); await p.tap(t, { in: '#panel' }); await p.home(); await p.run('cafeTest.go("")'); await wait(500); await see(p, 127.75, 35.95, 5.75); };
      same(await 빛층(p), '', '밝은 지도의 빛'); ok(!await p.run('!!(cafeMap.getSource("g-haze")||cafeMap.getSource("g-rim"))'), '밝은 지도에서 밤 지도의 자료를 넣음');
      await go('어둡게'); same(await 빛층(p), 'g-haze,g-rim,g-road,g-road-line', '어두운 지도의 빛'); const n = await 노란점(p); ok(n > 150, '전국 지도에 카페 불빛이 없음(노란 점 ' + n + ')'); await p.look();
      await p.run('(function(){var g=cafeMap.getCanvas(),x=(g.getContext("webgl2")||g.getContext("webgl")).getExtension("WEBGL_lose_context");x.loseContext();setTimeout(function(){x.restoreContext()},200)})()'); await wait(900); await p.calm(4000, 1); const m = await 노란점(p); ok(m > n * .7, '그래픽이 끊겼다 돌아온 뒤 카페 불빛이 없음(노란 점 ' + n + '에서 ' + m + ')');
      await go('밝게'); same(await 빛층(p), '', '밝게로 돌아온 지도의 빛'); await p.look();
    }],
  ]);
  // B1327 가만히 둘 때 쉬지 않고 그리는 것. 방향 이벤트를 보내고 앱이 읽은 수와, 읽은 뒤 건 장면 수를 센다
  const 방향 = (p, 도들) => p.run((도들) => new Promise((done) => {
    let 읽음 = 0, 장면 = 0, k = 0, 안 = 0; const R = window.requestAnimationFrame; window.requestAnimationFrame = function (f) { if (안) 장면++; return R.call(window, f); };
    const go = () => { if (k >= 도들.length) { window.requestAnimationFrame = R; setTimeout(() => { const m = new DOMMatrix(getComputedStyle(document.querySelector('.me .cone')).transform); done({ 읽음, 장면, 도: Math.round((Math.atan2(m.b, m.a) * 180 / Math.PI + 360) % 360) }); }, 200); return; }
      const a = 도들[k++], e = new Event('deviceorientationabsolute'); Object.defineProperty(e, 'absolute', { value: true }); Object.defineProperty(e, 'alpha', { get: () => { 읽음++; return (360 - a) % 360; } }); 안 = 1; dispatchEvent(e); 안 = 0; setTimeout(go, 20); }; go();
  }), 도들);
  const 가만 = (a, n) => Array.from({ length: n }, (x, k) => a + (k % 3 - 1) * .3);
  add('가만히 둘 때 쉬기', { 전체: true, phone: phone(ME, SPOT.강남), seed: (db, now) => people(db, now, ME) }, [
    ['B1327', '폰이 가만히 있으면 나침반이 와도 화면을 새로 그리지 않고, 돌리면 부채꼴이 따라옴', async (p) => {
      await p.until('!!document.querySelector(".me .cone")', 9000, '내 위치 아이콘이 없음'); await p.calm(2500, 1); await 방향(p, 가만(90, 5)); const a = await 방향(p, 가만(90, 50)); ok(a.읽음 >= 50, '나침반을 듣지 않음 ' + JSON.stringify(a)); ok(a.장면 <= 2, '가만히 있는데 건 장면 ' + a.장면); near(a.도, 90, 2, '가만히 있을 때 부채꼴');
      near((await 방향(p, [110, 140, 170, 200])).도, 200, 1.5, '돌린 뒤 부채꼴'); near((await 방향(p, [203])).도, 203, 1.5, '조금 돌린 뒤 부채꼴'); await p.run('(cafeMap.jumpTo({bearing:60}),0)'); near((await 방향(p, [203, 203])).도, 143, 1.5, '지도를 돌린 뒤 부채꼴'); await p.run('(cafeMap.jumpTo({bearing:0}),0)');
    }],
    ['B1327', '다른 화면이 내 위치를 가리면 나침반을 듣지 않고, 지도로 돌아오면 바로 다시 들음', async (p) => {
      await p.until('!!document.querySelector(".me .cone")', 9000, '내 위치 아이콘이 없음'); await p.run('(cafeMap.jumpTo({bearing:0}),0)'); await p.calm(2500, 1); await 방향(p, [30, 30]); await p.tap('[data-tab=me]'); await wait(4300); same((await 방향(p, [60, 90, 120])).읽음, 0, '마이를 보는 동안 읽은 나침반');
      await p.tap('[data-tab=map]'); const a = await 방향(p, [250, 250, 250]); ok(a.읽음 >= 3, '지도로 돌아왔는데 나침반을 듣지 않음'); near(a.도, 250, 1.5, '돌아온 지도의 부채꼴'); await wait(4300); ok((await 방향(p, [250, 250])).읽음 >= 2, '지도를 보고 있는데 나침반을 듣지 않음');
      await p.run('(cafeMap.jumpTo({center:[129.0756,35.1796]}),0)'); await wait(4300); same((await 방향(p, [60, 90])).읽음, 0, '내 위치가 지도 밖에 있는 동안 읽은 나침반'); await p.run((c) => { cafeMap.jumpTo({ center: c }); }, SPOT.강남); await wait(300); near((await 방향(p, [70, 70])).도, 70, 1.5, '지도를 되돌린 뒤 부채꼴');
    }, { 길이: 40000 }],
    ['B1327', '마이를 켜 두면 처음 움직임이 끝난 뒤 반짝이를 1초에 열 번쯤만 그림', async (p) => {
      await p.tap('[data-tab=me]'); await p.sees({ css: '#panel .xtierw .sp' }); await wait(4200); const r = await p.run(() => new Promise((done) => { const e = document.querySelector('#panel .xtierw .sp'), s = [], t0 = performance.now(), go = (n) => { s.push(getComputedStyle(e).transform); if (n - t0 < 2000) requestAnimationFrame(go); else done({ 바뀜: s.filter((x, i) => i && x !== s[i - 1]).length, 장면: s.length }); }; requestAnimationFrame(go); }));
      ok(r.바뀜 >= 8 && r.바뀜 <= 24, '2초 동안 반짝이가 바뀐 수 ' + JSON.stringify(r));
    }],
    ['B1327', '앱을 열자마자 연 카드도 같은 이름 카페 수를 맞게 보냄', async (p) => {
      await openCafe(p); await p.until(() => !!document.querySelector('#panel h1.hcopy'), 4000, '카드가 안 열림'); await wait(800); const q = p.asked('/blog').filter((x) => x.q.u)[0].q; const n = await p.run((q) => { const f = (t) => String(t).replace(/[\s\p{P}\p{S}_]+/gu, '').toLowerCase(), k = f(q); return [].filter.call(window.CAFES.name, (x) => f(x) === k).length; }, q.q); same(+q.u, n, q.q + '의 같은 이름 수');
    }, { 길이: 30000 }],
  ]);
}

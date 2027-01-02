// B1166 지도에 남긴 길은 둥근 버튼과 알약이 아니라 카페 보기 옆의 칩(사용자 2026-12-27)
import { ok, same, near, route, wait, 사람 } from '../틀/손.mjs';
const { ME, PAL, SPOT, phone, people } = 사람;
const seed = (db, now) => people(db, now, ME, PAL);
const X = { css: '.rtkc .sub' }, 칩 = (p) => p.run(() => [].map.call(document.querySelectorAll('.rtkc'), (e) => e.innerText.trim()).join(','));
const 남김 = async (p) => { if (await p.run('innerWidth<=760')) { await p.tapAt(188, 250); await p.tap('이 길로 가기'); } else await p.tap('닫기', { in: '#panel' }); await p.sees({ css: '.rtkc' }, { what: '남긴 길의 칩이 없음' }); await p.calm(2000, 1); };
// 칩과 X가 화면 안에 있고, 다른 것에 가리지 않는지
const 보임 = async (p, w) => { const r = await p.run(() => [document.querySelector('.rtkc'), document.querySelector('.rtkc .sub')].map((e) => { const b = e.getBoundingClientRect(), t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return b.left >= 0 && b.right <= innerWidth && e.contains(t) ? '' : [Math.round(b.left), Math.round(b.right), t && (t.id || t.className)].join(' '); })); same(r.join(), ',', w + ' 칩과 X가 잘리거나 가려진 자리'); };
export default function (add) {
  add('남긴 길의 칩', { phone: phone(ME, SPOT.판교, { store: { 'cafemap.rtLast': 'transit' } }), seed }, [
    ['B1166', '하차 알림과 남긴 길이 같이 있어도 둥근 버튼에는 하차 알림만 나오고, 길은 칩의 X로 지움', async (p) => {
      await route(p, '강남역', '대중교통'); await p.tap('.trrow'); await p.calm(1500); await p.tap('하차 알림', { in: '#panel' }); await p.sees('하차 알림 켜짐', { in: '#panel' }); await p.calm(1500); await 남김(p);
      same(await 칩(p), '강남역까지', '길 칩'); await 보임(p, '폰'); const t = await p.text('#alfab'); ok(/^\d+\/\d+$/.test(t.trim()), '둥근 버튼의 글자가 ' + t); await p.look(); await p.tap('#alfab'); await p.sees('하차 알림 끄기', { in: '.alfd' }); ok(!await p.has(/가는 길|모두 끄기/, '.alfd'), '알림 목록에 길이 있음'); await p.look(); await p.back();
      await p.tap(X); await p.gone({ css: '.rtkc' }); ok(!await p.run("!!cafeMap.getLayer('transit-line')"), '지웠는데 지도에 길이 남음'); ok(await p.has({ css: '#alfab' }), '길을 지우니 하차 알림까지 꺼짐'); await p.tap('#alfab'); await p.tap('하차 알림 끄기', { in: '.alfd' }); await p.gone({ css: '#alfab' });
    }, { 길이: 40000 }],
    ['B1166', '길만 남으면 둥근 버튼이 없고, 칩을 누르면 그 길이 다시 열리고, 카페 보기를 켜면 칩이 숨고 끄면 나옴', async (p) => {
      await p.go(''); await route(p, '강남역', '도보'); await 남김(p); ok(!await p.has({ css: '#alfab' }), '길만 남겼는데 둥근 버튼이 뜸'); await p.tap('.rtkc'); await p.sees({ css: '#rttop' }); await p.calm(1500); ok(!await p.has({ css: '.rtkc' }), '길 판을 연 동안 칩이 남음'); await p.back(); await p.sees({ css: '.rtkc' }, { what: '뒤로 가니 남긴 길이 없어짐' }); await p.calm(1500);
      await p.tap('.rtcf'); await wait(900); ok(!await p.has({ css: '.rtkc' }), '카페 보기를 켰는데 길 칩이 보임(B1182)'); ok(await p.run("!!cafeMap.getSource('walk')"), '카페 보기를 켜니 길이 사라짐'); await p.look(); await p.tap('.rtcf'); await p.sees({ css: '.rtkc' }, { what: '카페 보기를 껐는데 길 칩이 안 나옴' }); await wait(500); await 보임(p, '카페 보기를 끈'); await p.tap(X); await p.gone({ css: '.rtkc' });
    }, { 길이: 40000 }],
  ]);
  add('걷는 길에서 벗어났을 때', { phone: phone(ME, SPOT.판교, { store: { 'cafemap.rtLast': 'transit' } }), seed }, [
    ['B1166', '걷는 길에서 벗어나면 다시 찾을지 묻고, 취소하면 칩과 길이 그대로이고, 다시 찾기를 누르면 지금 자리에서 찾음', async (p) => {
      const at = SPOT.판교, 밖 = async () => { for (let k = 0; k < 4; k++) { await p.move([at[0] + .02, at[1] - .012 - k * .0004], { speed: 1.2 }); await wait(350); } };
      await route(p, '강남역', '도보'); await wait(500); await 남김(p); await p.move([at[0] + .00005, at[1]], { speed: 1 }); await wait(400); await 밖(); await p.sees('걷는 길에서 벗어났어요', { what: '걷는 길인데 묻지 않음' }); await p.sees('현위치에서 길을 다시 찾을까요?'); await p.look(); await p.tap('취소'); await p.calm(1500);
      same(await 칩(p), '강남역까지', '취소한 뒤의 칩'); ok(await p.run("!!cafeMap.getSource('walk')"), '취소했는데 길이 지워짐'); await 밖(); ok(!await p.has(/길을 다시 찾을까요/), '취소했는데 또 물음'); await p.look();
      await p.move([at[0] + .00005, at[1]], { speed: 1 }); await wait(600); await 밖(); await p.sees('현위치에서 길을 다시 찾을까요?', { what: '돌아왔다가 또 벗어났는데 묻지 않음' });
      const n = p.asked('/walk').length; await p.tap('다시 찾기'); await p.sees({ css: '#rttop' }, { ms: 8000, what: '다시 찾은 길이 없음' }); await p.calm(2500, 1); const q = p.asked('/walk').slice(n); ok(q.length, '길을 다시 묻지 않음'); await p.look();
    }, { 길이: 40000 }],
  ]);
  add('다른 곳에서 출발하는 걷는 길', { 전체: true, phone: phone(ME, SPOT.판교, { store: { 'cafemap.rtLast': 'walk', 'cafemap.recentRt': [{ f: { name: '강남역', lat: 37.49794, lng: 127.02762 }, t: { name: '사당역', lat: 37.47656, lng: 126.98155 }, at: 1 }] } }), seed }, [
    ['B1166', '멀리 있는 걷는 길을 찾아 남겨도 벗어났는지 묻지 않고, 그 길에 가서 걷다가 벗어나면 물음', async (p) => {
      const at = SPOT.판교; await p.tap('[data-tab=route]'); await p.tap({ css: '#panel .grgo' }); await p.calm(2500); if (await p.has('도보', '.rtseg')) await p.tap('도보', { in: '.rtseg' }); await p.calm(2500); await 남김(p); same(await 칩(p), '사당역까지', '길 칩');
      for (let k = 0; k < 6; k++) { await p.move([at[0] + k * .0002, at[1]], { speed: 1.2 }); await wait(400); } ok(!await p.has(/길을 다시 찾을까요/), '그 길에 간 적이 없는데 물음'); await p.look();
      await p.move([127.02762, 37.49794], { speed: 1 }); await wait(500); for (let k = 0; k < 4; k++) { await p.move([127.0335, 37.4905 + k * .0003], { speed: 1.2 }); await wait(400); } await p.sees('걷는 길에서 벗어났어요', { what: '그 길을 걷다가 벗어났는데 묻지 않음' }); await p.tap('취소');
    }, { 길이: 40000 }],
  ]);
  // 동쪽으로 400m 갔다가 25m 옆길로 300m 되돌아오는 걷는 길
  add('옆길로 되돌아오는 걷는 길', { 전체: true, phone: phone(ME, SPOT.판교, { store: { 'cafemap.rtLast': 'walk' } }), seed }, [
    ['B1168', '갔던 길을 거꾸로 걸어도 아직 안 간 옆길이 회색이 되지 않고, 다시 앞으로 걸으면 이어서 칠해짐', async (p) => {
      const [x0, y0] = SPOT.판교, 점 = (x, y) => [x0 + x / 88400, y0 + y / 110540], 길 = []; for (let x = 0; x <= 400; x += 20) 길.push(점(x, 0)); for (let x = 400; x >= 100; x -= 20) 길.push(점(x, 25));
      p.answer('/walk', () => ({ coords: 길, dist: 725, src: 'tmap' })); await p.go(''); await route(p, '강남역', '도보'); await 남김(p);
      const 회색 = () => p.run(() => { const s = cafeMap.getSource('rtk-done'), l = s ? s.serialize().data.features : []; let m = 0; l.forEach((f) => { const c = f.geometry.coordinates; for (let i = 1; i < c.length; i++) m += Math.hypot((c[i][0] - c[i - 1][0]) * 88400, (c[i][1] - c[i - 1][1]) * 110540); }); return Math.round(m); }), 걷기 = async (a, b, y) => { for (let x = a; b > a ? x <= b : x >= b; x += b > a ? 30 : -30) { await p.move(점(x, y), { speed: 1.3 }); await wait(230); } };
      await 걷기(0, 330, 3); const a = await 회색(); near(a, 330, 25, '330m 걸은 뒤 회색 길이'); await 걷기(300, 120, 3); await p.look(); near(await 회색(), a, 10, '거꾸로 210m 걸은 뒤 회색 길이');
      ok(!await p.has(/길을 다시 찾을까요/), '길 위에서 거꾸로 걷는데 벗어났는지 물음'); await 걷기(150, 390, 3); near(await 회색(), 390, 25, '다시 앞으로 걸은 뒤 회색 길이'); await 걷기(390, 240, 22); await p.look(); near(await 회색(), 585, 30, '옆길로 들어선 뒤 회색 길이'); p.world.answers.delete('/walk');
    }, { 길이: 60000 }],
  ]);
  // 컴퓨터는 길 판을 떠나면 길찾기가 끝난다(B1183, 2_컴퓨터길찾기칩.mjs)
  for (const [k, o] of [['태블릿', { w: 820, h: 1180 }]]) add(k + '의 남긴 길 칩', { 전체: true, phone: { ...phone(ME, SPOT.강남), ...o }, seed }, [
    ['B1166', k + '에서도 남긴 길이 칩으로 나오고 X로 지워짐', async (p) => {
      await route(p, '서울역', '도보'); await wait(500); await 남김(p); same(await 칩(p), '서울역까지', '길 칩'); await 보임(p, k); ok(!await p.has({ css: '#alfab' }), '둥근 버튼이 뜸'); await p.look(); await p.tap(X); await p.gone({ css: '.rtkc' });
    }, { 길이: 40000 }],
  ]);
}

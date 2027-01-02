// B1179, B1180, B1181, B1182, B1183 컴퓨터와 태블릿에서 길찾기 중 카페 보기와 칩(사용자 2026-12-27)
import { ok, same, route, sharing, G, wait, 사람 } from '../틀/손.mjs';
const { ME, SPOT, phone, people } = 사람, seed = (db, now) => people(db, now, ME), 폭 = (o) => ({ ...phone(ME, SPOT.강남), ...o }), 컴 = (w, h = 700) => 폭({ phone: 'pc', w, h });
const 길 = (p) => p.run(() => ['walk', 'transit', 'drive'].some((x) => !!cafeMap.getSource(x))), 판 = (p) => p.run(() => { const e = document.querySelector('#panel'); return e.hidden ? '' : e.dataset.kind; }), 글 = (p) => p.run(() => document.querySelector('#panel').innerText.replace(/\s+/g, ' ').replace(/오[전후] \d+:\d+/g, '').slice(0, 80));
const 센 = (p) => p.run(() => +(/[\d,]+/.exec((document.querySelector('#count') || {}).textContent) || ['0'])[0].replace(/,/g, '')), 켬 = (p) => p.run(() => (document.querySelector('.chip.rtcf') || { getAttribute() { return '없음'; } }).getAttribute('aria-checked'));
const 한줄 = async (p, 안) => { const r = await p.run(() => [...document.querySelectorAll('#chips > *')].filter((e) => e.offsetHeight).map((e) => { const b = e.getBoundingClientRect(); return [Math.round(b.top), Math.round(b.right)]; })); ok(r.length > 2 && r.every((x) => x[0] === r[0][0]), '칩이 두 줄로 나뉨: ' + r.join(' / ')); if (안) { const w = await p.run('innerWidth'); ok(r[r.length - 1][1] <= w, '마지막 칩의 오른쪽 끝이 ' + r[r.length - 1][1] + '이라 화면 폭 ' + w + '을 넘음'); } };
const 그대로 = async (p, g, w) => { same(await 판(p), 'route', w + ' 뒤의 판'); same(await 글(p), g, w + ' 뒤의 길 판'); ok(await 길(p), w + ' 뒤에 지도의 길이 사라짐'); same(await 켬(p), 'true', w + ' 뒤의 카페 보기'); };
const 끝남 = async (p, w) => { await wait(700); ok(!await 길(p), w + ' 뒤에 지도에 길이 남음'); ok(!await p.has({ css: '.rtkc' }) && !await p.has({ css: '.rtcf' }), w + ' 뒤에 길 칩이나 카페 보기가 남음'); };
const 닫기 = { css: '#panel [aria-label="닫기"]' }, 지역 = { css: '#chips .crumb .cur, #chips > [data-act=region]' };
export default function (add) {
  add('컴퓨터의 길찾기 중 칩', { phone: 컴(1100), seed }, [
    ['B1179', '카페 보기를 켜면 길찾기 전처럼 고른 지역의 카페만 보이고, 칩은 한 줄로 나옴', async (p) => {
      await route(p, '서울역', '도보'); await wait(500); await p.tap('.rtcf'); await wait(900); await 한줄(p, true); const n = await 센(p); ok(await 길(p), '카페 보기를 켜니 길이 사라짐'); await p.look();
      await p.tap('[data-tab=map]'); await 끝남(p, '지도 탭을 누른'); ok(n > 0, '카페가 하나도 안 보임'); same(n, await 센(p), '카페 보기를 켠 동안의 카페 수가 길찾기를 끝낸 뒤와');
    }, { 길이: 30000 }],
    ['B1181', '보너스 카페, 필터, 지역을 열고 고르고 닫아도 길 판과 길이 그대로이고, 메뉴를 연 채 지도 탭을 누르면 길찾기가 끝남', async (p) => {
      await p.go(''); await route(p, '서울역', '도보'); await wait(400); await p.tap('.rtcf'); await wait(700); const g = await 글(p); await p.tap('[data-act=bonus]'); await wait(400); ok(await 길(p), '보너스 카페를 여니 길이 사라짐'); await p.look(); await p.tap('안 모은 브랜드', { in: '#panel' }); await p.tap('적용하기', { in: '#panel' }); await wait(600); await 그대로(p, g, '보너스 카페를 고른'); await 한줄(p, true);
      await p.tap('[data-act=filter]'); await wait(300); await p.tap(지역); await wait(400); ok(await 길(p), '지역을 여니 길이 사라짐'); await p.tap(닫기); await wait(500); await 그대로(p, g, '필터와 지역을 닫은'); await p.tap('[data-act=bonus]'); await wait(400); await p.tap('[data-tab=map]'); await 끝남(p, '보너스 카페를 연 채 지도 탭을 누른');
    }, { 길이: 40000 }],
  ]);
  add('컴퓨터에서 위치 공유에 올린 길', { 전체: true, phone: { ...phone(ME, SPOT.판교, { store: { 'cafemap.rtLast': 'walk', ['cafemap.lgDev.' + ME.u]: { [G]: 1 } } }), phone: 'pc', w: 1280, h: 720 }, seed: (db, now) => { people(db, now, ME, 사람.PAL); sharing(db, now, ME, 사람.PAL, { at: [127.03, 37.5] }); } }, [
    ['B1183', '친구에게 보이는 내 길은 필터를 여는 동안 그대로이고, 지도 탭을 누르면 없어짐', async (p) => {
      const mine = () => !!p.world.db.get('v2/lgr/' + G + '/' + ME.u), till = async (f, ms, why) => { const t = Date.now(); while (Date.now() - t < ms) { if (f()) return; await wait(100); } throw new Error(why); };
      await route(p, '강남역', '도보'); await till(mine, 8000, '찾은 길이 그룹에 없음'); await p.tap('.rtcf'); await wait(500); await p.tap('[data-act=filter]'); await wait(6500); ok(mine(), '필터를 여는 동안 그룹의 길이 지워짐'); await p.back(); await wait(500); ok(await 길(p), '필터를 닫으니 길이 사라짐'); await p.tap('[data-tab=map]'); await till(() => !mine(), 8000, '지도 탭으로 갔는데 친구에게 길이 남음'); await 끝남(p, '위치 공유 중에 지도 탭을 누른');
    }, { 길이: 50000 }],
  ]);
  add('컴퓨터에서 길찾기를 끝내는 다른 길', { 전체: true, phone: { ...폭({ phone: 'pc', w: 1440, h: 800 }), ...phone(ME, SPOT.판교, { store: { 'cafemap.rtLast': 'transit' } }), phone: 'pc', w: 1440, h: 800 }, seed }, [
    ['B1183', '하차 알림을 켠 채 지도 탭을 눌러도 하차 알림은 그대로이고, Esc와 새로고침 뒤에도 길이 남지 않고, 좁은 창에서 남긴 길도 넓히고 탭을 누르면 끝남', async (p) => {
      await route(p, '강남역', '대중교통'); await p.tap('.trrow'); await p.calm(1500); await p.tap(/^하차/, { in: '#panel' }); await p.sees({ css: '#alfab' }); await p.tap('[data-tab=map]'); await 끝남(p, '하차 알림을 켜고 지도 탭을 누른'); ok(await p.has({ css: '#alfab' }), '지도 탭을 누르니 하차 알림이 꺼짐'); await p.look(); await p.tap('#alfab'); await p.tap('하차 알림 끄기'); await p.gone({ css: '#alfab' });
      const esc = async () => { for (const type of ['rawKeyDown', 'keyUp']) await p.cdp('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); }; await route(p, '서울역', '도보'); await wait(500); for (let k = 0; k < 3 && await 길(p); k++) { await esc(); await wait(700); } await 끝남(p, 'Esc를 누른');
      const 남긴것 = () => p.run('localStorage.getItem("cafemap.rtKeepSave")||""'); await route(p, '서울역', '도보'); await wait(500); await p.size(0, 900); await p.tap(닫기); await p.sees({ css: '.rtkc' }); ok(/서울역/.test(await 남긴것()), '좁은 창에서 남긴 길이 적히지 않음'); await p.size(); await wait(600); await p.go(''); await wait(2500); await 끝남(p, '새로고침'); ok(!/서울역/.test(await 남긴것()), '새로고침한 뒤에도 남긴 길이 적혀 있음');
      await route(p, '서울역', '도보'); await wait(500); await p.size(0, 900); await p.tap(닫기); await p.sees({ css: '.rtkc' }); await p.size(); await wait(600); await p.tap('[data-tab=want]'); await 끝남(p, '넓힌 뒤 찜 탭을 누른');
    }, { 길이: 70000 }],
  ]);
  for (const [k, o] of [['태블릿', 폭({ w: 1024, h: 768 })], ['컴퓨터', 컴(1280)]]) add(k + '에서 길찾기 칸을 채우다 누른 칩', { 전체: true, phone: o, seed }, [
    ['B1188', k + ': 경유지를 넣고 보너스 카페와 필터를 열었다 닫아도 길찾기 칸으로 돌아오고 넣은 곳이 그대로임', async (p) => {
      await p.tap('[data-tab=route]'); await p.calm(900); await p.tap('경유지 추가'); await wait(300); await p.tap('지도에서 선택'); await p.calm(1200, 1); await wait(500); await p.tap('경유지로 정하기'); await wait(600); const 칸 = () => p.run(() => [...document.querySelectorAll('#panel .rtbox .end')].map((e) => e.innerText.trim() || '빈 칸').join(' / ')), a = await 칸(); ok(a.split(' / ').length === 3, '경유지 칸이 없음 ' + a);
      await p.tap('[data-act=bonus]'); await wait(500); await p.tap('[data-act=filter]'); await wait(500); await p.tap(닫기); await wait(700); same(await 판(p), 'menu', '메뉴를 닫은 뒤의 판'); const b = await 칸(); ok(b.split(' / ').length === 3 && b.split(' / ')[1] === a.split(' / ')[1], '넣은 경유지가 달라짐 ' + a + ' > ' + b); await p.look();
    }, { 길이: 40000 }],
  ]);
  for (const [k, o] of [['컴퓨터', 컴(1366)], ['가로 태블릿', 폭({ w: 1180, h: 820 })], ['세로 태블릿', 폭({ w: 820, h: 1180 })]]) add(k + '의 길찾기 중 칩, 더', { 전체: true, phone: o, seed }, [
    ['B1181', k + ': 대중교통과 자동차도 필터를 고르고 지워도 길이 그대로이고, 컴퓨터는 찜 탭을 누르면 길찾기가 끝나고 태블릿은 닫으면 길 칩이 남음', async (p) => {
      for (const m of ['대중교통', '자동차']) {
        await p.go(''); await route(p, '서울역', m); if (m === '대중교통') await p.tap('.trrow'); await p.calm(1500); await p.tap('.rtcf'); await wait(700); const g = await 글(p);
        await p.tap('[data-act=filter]'); await wait(500); await p.tap('개인카페', { in: '#panel' }); await wait(400); await p.back(); await wait(700); await 그대로(p, g, m + ' 필터를 고르고 뒤로 간');
        await p.tap({ css: '#chips [data-act=reset]' }); await wait(600); await 그대로(p, g, m + ' 필터를 지운');
        await 한줄(p); await p.look();
      }
      if (await p.run('innerWidth>=1060')) { await p.tap('[data-tab=want]'); await 끝남(p, '찜 탭을 누른'); await p.tap('[data-tab=route]'); await wait(600); ok(!await 길(p), '길찾기 탭을 다시 누르니 앞의 길이 나옴'); await p.sees(/→ 서울역/, { in: '#panel', what: '끝낸 길이 검색 기록에 없음' }); await route(p, '서울역', '도보'); await wait(500); await p.tap('#q'); await 끝남(p, '검색창을 누른'); }
      else { await p.tap(닫기); await wait(700); ok(await 길(p), '태블릿에서 닫으니 길이 사라짐'); ok(!await p.has({ css: '.rtkc' }), '카페 보기를 켰는데 길 칩이 보임'); await 한줄(p); await p.tap('.rtcf'); await p.sees({ css: '.rtkc' }, { what: '카페 보기를 껐는데 길 칩이 안 보임' }); await p.look(); await p.tap('.rtcf'); await p.gone({ css: '.rtkc' }); }
    }, { 길이: 60000 }],
    ['B1179', k + ': 전국을 고르고 카페 보기를 켜면 지역 이름표가 나오고, 카페를 눌러 카드를 보고 닫아도 카페 보기가 켜진 채 길 판으로 돌아옴', async (p) => {
      await p.go(''); await route(p, '서울역', '도보'); await wait(400); await p.tap('.rtcf'); await wait(600); const g = await 글(p); await p.tap(지역); await wait(400); await p.tap('전국', { in: '#panel .crumbs' }); await wait(1200); await p.back(); await wait(900); await 그대로(p, g, '전국을 고른'); await p.look();
      await p.run(() => { cafeMap.jumpTo({ center: [127.0276, 37.4979], zoom: 16.5 }); }); await wait(1500); const c = await p.run(() => { const C = window.CAFES, r = cafeMap.getContainer().getBoundingClientRect(), L = Math.max(500, innerWidth * .5); for (let i = 0; i < C.lng.length; i++) { const q = cafeMap.project([C.lng[i] / 1e5, C.lat[i] / 1e5]), x = q.x + r.left, y = q.y + r.top; if (x > L && x < innerWidth - 150 && y > 200 && y < innerHeight - 200) { const e = document.elementFromPoint(x, y); if (e && e.closest('.maplibregl-canvas-container')) return [x, y]; } } return null; });
      ok(c, '누를 카페가 없음'); await p.tapAt(c[0], c[1]); await wait(1000); if (await p.has({ css: '.pile .prow' })) { await p.tap({ css: '.pile .prow' }); await wait(1000); } if (await 판(p) === 'detail') { same(await 켬(p), 'true', '카드를 연 동안의 카페 보기'); ok(await 길(p), '카드를 여니 길이 사라짐'); await p.tap('[data-act=filter]'); await wait(400); await p.back(); await wait(600); same(await 판(p), 'detail', '필터를 닫은 뒤의 판'); await p.back(); await wait(700); await 그대로(p, g, '카드를 닫은'); if (await p.run('innerWidth>=1060')) { await p.tapAt(c[0], c[1]); await wait(1000); if (await p.has({ css: '.pile .prow' })) { await p.tap({ css: '.pile .prow' }); await wait(1000); } same(await 판(p), 'detail', '카페를 다시 누른 뒤의 판'); await p.tap('[data-tab=map]'); await 끝남(p, '카드를 연 채 지도 탭을 누른'); } } else throw new Error(k + '에서 카페를 눌렀는데 카드가 안 열림: ' + await 판(p));
    }, { 길이: 60000 }],
  ]);
}

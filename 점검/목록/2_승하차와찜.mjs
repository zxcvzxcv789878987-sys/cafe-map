// 승하차 알림과 찜. 사용자가 찾았던 버그를 한 줄씩
import { ok, same, near, openCafe, route, search, wait, 사람 } from '../틀/손.mjs';
const { ME, SPOT, phone, people } = 사람;
const bell = async (p) => { await search(p, '강남역', /정류장 번호/); await p.sees('146', { in: '#nsheet' }); await p.tap('승차 알림 받기', { in: '#nsheet', nth: 1 }); await p.sees(/도착 \d+분 전에 알려 드릴게요/, { in: '#nsheet' }); await p.home(); await p.sees({ css: '#alfab' }); };
export default function (add) {
  add('승차 알림', { phone: phone(ME), seed: (db, now) => people(db, now, ME), 전체: true }, [
    ['B805 B835', '이미 울렸거나 다른 폰에서 바꾼 승차 알림은 앱에 들어오면 꺼져 있음', async (p) => {
      for (const [say, v] of [['이미 울린', { ok: 1, on: false }], ['다른 폰에서 바꾼', { ok: 1, on: true, k: 'anotherboard01' }]]) { p.world.answers.delete('/push/board'); await bell(p); await p.leave(); p.answer('/push/board', (q, now, b) => b && b.q ? v : { ok: 1, k: 'exampleboard01' }); await wait(300); await p.enter(); await p.gone({ css: '#alfab' }, { ms: 5000 }).catch(() => { throw new Error(say + ' 승차 알림이 켜진 채로 남음'); }); }
      p.world.answers.delete('/push/board');
    }],
    ['B585 B467', '펼친 알림은 접기로 줄어들고, 버튼을 끌어도 탭 바를 덮지 않음', async (p) => {
      await bell(p); await p.tap('#alfab'); await p.look(); const m = await p.rect('#omenu'), t = (await p.rect('#tabbar')).y; ok(m.b <= t, '펼친 알림이 탭 바를 덮음 ' + m.b + ' > ' + t); await p.tap('접기', { in: '#omenu', calm: 0 }); await wait(620); ok(!await p.has({ css: '#omenu' }), '접기를 눌러도 0.6초 안에 안 접힘');
      const b = await p.rect('#alfab'); await p.drag(b.x + b.w / 2, b.y + b.h / 2, 60, 790, 400); await p.calm(1500); const c = await p.rect('#alfab'); ok(c.b <= t + .5, '버튼이 탭 바 위로 겹침 ' + c.b + ' > ' + t); await p.look({ skip: ['#alfab'] }); await p.tap('#alfab'); await p.tap('끄기'); await p.gone({ css: '#alfab' });
    }],
  ]);
  add('하차 알림', { phone: phone(ME, SPOT.판교, { store: { 'cafemap.rtLast': 'transit' } }), seed: (db, now) => people(db, now, ME), 전체: true }, [
    ['B794 B420 B771', '한 정거장 전에 켜면 바로 내리라고 하고, 알림 이름은 내릴 곳이고, 누르면 내릴 곳이 보임', async (p) => {
      const M = [(127.1106 + 127.0269) / 2 + .004, (37.3941 + 37.4972) / 2], B = [127.0269, 37.4972]; await route(p, '강남역'); await p.tap({ css: '.trrow' }, { nth: 1 }); await p.move([M[0] + (B[0] - M[0]) * .9, M[1] + (B[1] - M[1]) * .9], { speed: 9 }); await wait(500); await p.tap('하차 알림', { in: '#panel', calm: 0 }); await p.sees('다음에 바로 내려야 해요', { ms: 3000 });
      await p.home(); await p.tap('#alfab'); await p.sees(/강남역/, { in: '#omenu', what: '알림에 내릴 곳이 없음' }); await p.look(); await p.tap(/강남역/, { in: '#omenu' }); await wait(2200); await p.calm(2000, 1);
      const q = await p.run((b) => { const z = cafeMap.project(b); return [z.x, z.y]; }, B); ok(q[0] > 0 && q[0] < 375 && q[1] > 60 && q[1] < 740, '눌러도 내릴 곳이 화면에 안 들어옴 ' + q.map(Math.round)); await p.home(); await p.tap('#alfab'); await p.tap(/끄기$/, { in: '#omenu' }); await p.move(SPOT.판교, { speed: null });
    }],
  ]);
  add('찜 탭', { phone: phone(ME), seed: (db, now) => people(db, now, ME), 전체: true }, [
    ['B651 B734', '찜 탭에서 하트를 눌러도 줄이 남고, 되돌리면 그 자리로', async (p) => {
      const nm = await openCafe(p), n0 = await p.run('(document.querySelector("#panel .oact.ohw").getAttribute("aria-pressed")||document.querySelector("#panel .oact.ohw").className)'); await p.tap('#panel .oact.ohw'); ok(await p.run('(document.querySelector("#panel .oact.ohw").getAttribute("aria-pressed")||document.querySelector("#panel .oact.ohw").className)') !== n0, '하트를 눌러도 모습이 그대로'); await p.home();
      await search(p, '강남역', /정류장 번호/); await p.tap('정류장 찜', { in: '#nsheet' }); await p.home(); await p.tap('[data-tab=want]'); const list = () => p.run(() => [].map.call(document.querySelectorAll('#panel .mcrow .name'), (e) => e.textContent).join('|')), a = await list(); ok(a.includes(nm), '찜한 카페가 목록에 없음'); await p.tap({ css: '#panel .mcrow .mcmark.like' }, { nth: 0 }); await wait(300); same(await list(), a, '하트를 뺀 직후 줄'); await p.tap('되돌리기'); await p.calm(); same(await list(), a, '되돌린 뒤 줄'); await p.look();
      await p.tap({ css: '#panel .mcrow .mcmark.like' }, { nth: 0 }); await p.home(); await p.tap('[data-tab=want]'); ok((await list()) !== a, '나갔다 와도 뺀 줄이 남음'); await p.home();
    }],
    ['B875 B733', '찜 순서를 끄는 중에 계정 자료가 늦게 와도 끌던 줄이 그대로 있고, 놓으면 그 차례로 남음', async (p) => {
      const list = () => p.run(() => [].map.call(document.querySelectorAll('#panel .mcrow'), (e) => (/정류장 번호/.test(e.textContent) ? '정류장 ' : '') + (e.querySelector('.name') || {}).textContent).join(', ')); await p.home();
      for (const [r, t] of [[/정류장 번호/, '정류장 찜'], [/^강남역.*신분당/, '역 찜']]) { await search(p, '강남역', r); const q = '#nsheet [aria-label="' + t + '"]'; await p.sees({ css: q }); if (await p.run((q) => document.querySelector(q).getAttribute('aria-pressed') !== 'true', q)) await p.tap({ css: q }); await p.home(); }
      let give; const late = new Promise((r) => { give = r; }), K = ['/v2/favx', '/v2/save', '/v2/want']; for (const k of K) p.world.slow.set(k, late);   // 계정 자료를 쥐고 있다가 끄는 도중에 준다
      try {
        await p.go('', { fly: false, calm: 100 }); await p.tap('[data-tab=want]', { calm: 0 }); await p.tap('순서 바꾸기', { in: '#panel', calm: 300 }); const a = await list(), h = await p.run(() => { const b = [...document.querySelectorAll('#panel .mcbox')].find((x) => x.querySelectorAll('.mchand').length > 1); return b && [].map.call(b.querySelectorAll('.mchand'), (e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); });
        ok(h, '끌 줄이 둘이 아님: ' + a); await p.drag(h[0][0], h[0][1], h[0][0], h[1][1] + 14, 400, { keep: 1 }); await p.run('(window.__w=document.querySelector("#panel .sdz"),0)'); give(); await wait(1200); ok(await p.run('!!window.__w&&window.__w.isConnected&&window.__w.classList.contains("sdz")'), '끌던 줄이 새것으로 바뀜');
        await p.touch('touchEnd', []); await wait(900); await p.calm(1500); const b = await list(); ok(b !== a, '놓아도 차례가 그대로: ' + b); await p.tap('완료', { in: '#panel' }); same(await list(), b, '완료를 누른 뒤 차례'); await p.look();
      } finally { give(); for (const k of K) p.world.slow.delete(k); await p.touch('touchEnd', []).catch(() => {}); } await p.home();
    }],
    ['B819', '찜 탭을 누를 때 하트가 검게 변하지 않음', async (p) => { await p.film('getComputedStyle(document.querySelector("#tabbar [data-tab=want] svg")).fill+"|"+getComputedStyle(document.querySelector("#tabbar [data-tab=want]")).color'); await p.tap('[data-tab=want]', { calm: 0 }); await wait(600); const l = [...new Set((await p.run('(window.__film.on=0,window.__film.l)')).map((x) => x[1]))]; const bad = l.filter((x) => /rgb\((\d+), (\d+), (\d+)\)\|/.test(x) && x.split('|')[0].match(/\d+/g).slice(0, 3).every((v) => +v < 60)); ok(!bad.length, '검은 하트가 보임 ' + bad[0]); await p.home(); }],
    ['B603', '찜 줄을 누르는 동안 줄 전체가 칠해짐', async (p) => {
      if (!await p.run('Object.keys(JSON.parse(localStorage["cafemap.want"]||"{}")).length')) { await openCafe(p); await p.tap('#panel .oact.ohw'); await p.home(); } await p.tap('[data-tab=want]'); await p.sees({ css: '#panel .mcrow' });
      const w = await p.pressed('#panel .mcrow', () => p.run(() => { const e = document.querySelector('#panel .mcrow'), all = [e, ...e.querySelectorAll('*')].filter((x) => { const c = getComputedStyle(x).backgroundColor; return !/rgba\(0, 0, 0, 0\)|rgb\(255, 255, 255\)/.test(c); }).map((x) => x.getBoundingClientRect().width); return [Math.max(0, ...all), e.getBoundingClientRect().width]; }));
      ok(w[0] > w[1] - 2, '누른 칠의 너비 ' + Math.round(w[0]) + ', 줄 너비 ' + Math.round(w[1])); await p.home();
    }],
  ]);
  add('하차 알림 문구', { phone: phone(ME, SPOT.판교, { noti: 'granted', store: { 'cafemap.rtLast': 'transit' } }), seed: (db, now) => people(db, now, ME), 전체: true }, [
    ['B1138', '하차 알림이 "강남역까지 1정거장 남았어요"라고 말함', async (p) => {
      const A = [127.1106, 37.3941], B = [127.0269, 37.4972], M = [(A[0] + B[0]) / 2 + .004, (A[1] + B[1]) / 2], at = (t) => [M[0] + (B[0] - M[0]) * t, M[1] + (B[1] - M[1]) * t];
      await p.run(() => { window.__ride = []; Object.defineProperty(navigator.serviceWorker, 'ready', { configurable: true, value: Promise.resolve({ active: { postMessage: (m) => window.__ride.push(m) } }) }); });
      const 글 = () => p.run(() => window.__ride.filter((m) => m && m.type === 'ride').map((m) => m.title));
      await route(p, '강남역'); await p.tap({ css: '.trrow' }, { nth: 1 }); await p.tap('하차 알림', { in: '#panel' }); await p.sees('하차 알림 켜짐', { in: '#panel' }); await p.move(at(.3), { speed: 10 }); await wait(300); await p.move(at(.88), { speed: 10 });
      let l = []; for (let k = 0; k < 40 && !l.length; k++) { l = await 글(); await wait(100); } ok(l.length, '한 정거장 전인데 폰 알림을 띄우지 않음'); ok(l.every((t) => /^강남역까지 \d+(역|정거장|분) 남았어요$/.test(t)), '하차 알림 문구가 다름: ' + l.join(' / ')); await p.move(SPOT.판교, { speed: null });
    }],
  ]);
}

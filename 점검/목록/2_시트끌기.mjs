// 아래에서 올라오는 시트(설정의 앱 고르기, 공유하기, 시각 고르기, 공유로 찜하기, 커뮤니티)를 손으로 끌어 닫기와 끝까지 내려가는 움직임(B1198)
import { ok, same, near, openCafe, route, search, settings, wait, 사람 } from '../틀/손.mjs';
const { ME, SPOT, phone, people } = 사람;
const 자리 = (p, css) => p.run((s) => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top, h: r.height }; }, css);
const 시트 = '#vsheet .oshbox';
// 손가락으로 끄는 도중에 시트가 손을 따라오는지 보고, 놓으면 닫히는지 본다
const 끌어닫기 = async (p, 이름, 잡을곳, css = 시트) => {
  const a = await 자리(p, css), g = await 자리(p, 잡을곳), y = g.y + Math.min(g.h / 2, 20); let 중간 = 0;
  await p.drag(g.x, y, g.x, y + 150, 260, { stay: 60, each: async (k) => { if (k === 1) 중간 = (await 자리(p, css)).y; } });
  ok(중간 - a.y > 110, 이름 + '를 끌어도 따라 내려오지 않음(' + Math.round(중간 - a.y) + 'px)'); await p.gone({ css: css.split(' ')[0] }, { what: 이름 + '를 끌어내려도 닫히지 않음' });
};
// B1322 손가락을 길(pts: [ms, 움직인 거리])대로 움직여 놓는다. 되잡기: 놓은 시트가 60px 더 내려갔을 때 다시 잡아 처음 자리까지 올리고 놓는다. 시트의 위 끝이 처음에서 얼마나 떨어졌는지 돌려준다
const 손길 = (p, css, pts, 되잡기) => p.run((css, pts, 되잡기) => new Promise((done) => {
  const q = () => document.querySelector(css), top = () => { const e = q(); return e && e.getClientRects().length ? e.getBoundingClientRect().top : null; }, a = top(), x = 188;
  const ev = (k, y, t) => t.dispatchEvent(new PointerEvent(k, { bubbles: true, cancelable: true, pointerId: 77, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y, button: k === 'pointermove' ? -1 : 0, buttons: k === 'pointerup' ? 0 : 1 }));
  const el = document.elementFromPoint(x, a + 14), end = pts[pts.length - 1][0], r = {}, 끝 = () => setTimeout(() => { const b = top(); r.끝 = b === null ? null : Math.round(b - a); done(r); }, 900);
  const at = (t) => { let i = 0; while (i < pts.length - 2 && pts[i + 1][0] <= t) i++; const m = pts[i], n = pts[i + 1]; return m[1] + (n[1] - m[1]) * Math.min(1, (t - m[0]) / (n[0] - m[0])); };
  let t0 = 0, up = 0, n = 0, g = 0, e2 = null; ev('pointerdown', a + 14, el);
  requestAnimationFrame(function f(t) {
    t0 = t0 || t; const d = t - t0;
    if (!up) { const y = a + 14 + at(d); ev('pointermove', y, el); if (d >= end) { r.끌었을때 = Math.round(top() - a); ev('pointerup', y, el); up = top(); if (!되잡기) return 끝(); } }
    else if (!g) { const b = top(); if (b === null) { r.못잡음 = 1; return 끝(); } if (b - up >= 60) { g = b + 14; e2 = document.elementFromPoint(x, Math.min(innerHeight - 2, g)); ev('pointerdown', g, e2); r.튐 = Math.round(Math.abs(top() - b)); } }
    else if (++n > 6) { const y = g + (a + 14 - g) * (n - 6) / 12; ev('pointermove', y, e2); if (n >= 18) { ev('pointerup', y, e2); return 끝(); } }
    requestAnimationFrame(f);
  });
}), css, pts, 되잡기 || 0);
const 튕김 = [[0, 0], [90, 90]], 다시잡기 = async (p, css, 이름) => {
  const r = await 손길(p, css, 튕김, 1); ok(!r.못잡음, 이름 + ': 다시 잡기 전에 시트가 사라짐'); ok(r.튐 <= 3, 이름 + ': 내려가는 것을 잡으니 ' + r.튐 + 'px 튐'); ok(r.끝 !== null, 이름 + ': 다시 잡아 올렸는데 닫힘'); ok(r.끝 <= 2, 이름 + ': 다시 잡아 올린 뒤 처음보다 ' + r.끝 + 'px 아래');
}, 더올리기 = async (p, css, 이름) => { const r = await 손길(p, css, [[0, 0], [250, -120], [330, -120]]); ok(r.끌었을때 < -25 && r.끌었을때 > -90, 이름 + ': 맨 위에서 120px 더 올리니 ' + -r.끌었을때 + 'px 따라옴'); ok(r.끝 !== null, 이름 + ': 더 올렸는데 닫힘'); near(r.끝, 0, 1, 이름 + ': 더 올렸다 놓은 뒤의 위 끝'); };
const 정류장 = '#nsheet .oshbox', 정류장열기 = async (p) => { await search(p, '강남역', /정류장 번호/); await p.sees('146', { in: '#nsheet' }); await wait(600); await p.calm(1200); };
const 앱열기 = async (p) => { await settings(p); await p.tap('내비 앱', { in: '#panel' }); await p.sees({ css: '#vsheet .nvr' }); await wait(500); };
export default function (add) {
  add('손으로 끄는 시트의 움직임', { phone: phone(ME, SPOT.강남), seed: (db, now) => people(db, now, ME) }, [
    ['B1322', '내려가는 카페 카드와 정류장 창을 다시 잡으면 그 자리에서 멈추고, 올리면 닫히지 않음', async (p) => {
      await openCafe(p); await wait(500); await 다시잡기(p, '#panel', '카페 카드'); await p.home(); await 정류장열기(p); await 다시잡기(p, 정류장, '정류장 창');
    }, { 길이: 40000 }],
    ['B1322', '내려가는 이 화면 목록, 필터, 앱 고르는 시트도 다시 잡으면 그 자리에서 멈춤', async (p) => {
      await p.tap('#count'); await wait(600); await 다시잡기(p, '#panel', '이 화면 목록'); await p.home(); await p.tap('필터', { in: '#chips' }); await wait(600); await 다시잡기(p, '#panel', '필터'); await p.home(); await 앱열기(p); await 다시잡기(p, 시트, '내비 앱 시트');
    }, { 전체: true, 길이: 50000 }],
    ['B1322', '다 올라온 시트를 더 올리면 조금만 따라왔다가 제자리로 돌아옴', async (p) => {
      await p.tap('필터', { in: '#chips' }); await wait(600); await 더올리기(p, '#panel', '필터'); await p.home(); await 앱열기(p); await 더올리기(p, 시트, '내비 앱 시트'); await p.go(''); await 정류장열기(p); await p.drag(188, (await 자리(p, 정류장)).y + 14, 188, 60, 160); await wait(600); await 더올리기(p, 정류장, '정류장 창');
    }, { 전체: true, 길이: 50000 }],
    ['B1322', '콘센트 인증 시트도 잠깐 멈췄다가 빠르게 내리면 닫히고, 많이 내렸다가 되올리며 놓으면 안 닫힘', async (p) => {
      await openCafe(p); await p.drag(188, 440, 188, 60, 160); await p.calm(900); await p.tap('콘센트 인증하기', { in: '#panel' }); await p.sees({ css: '#osheet.on' }); await wait(500);
      let r = await 손길(p, '#osheet .oshbox', [[0, 0], [300, 160], [350, 110]]); ok(r.끝 !== null, '되올리며 놓았는데 닫힘'); near(r.끝, 0, 1, '되올리며 놓은 뒤의 위 끝'); r = await 손길(p, '#osheet .oshbox', [[0, 0], [300, 15], [800, 15], [850, 60]]); same(r.끝, null, '멈췄다가 빠르게 내린 뒤'); await p.gone({ css: '#osheet' });
    }, { 전체: true, 길이: 40000 }],
  ]);
  add('설정의 앱 고르는 시트', { phone: phone(ME, SPOT.강남), seed: (db, now) => people(db, now, ME) }, [
    ['B1198', '설정에서 앱을 고르는 시트 두 가지가 손잡이와 앱 줄 어디를 잡고 내려도 닫히고, 조금만 내리면 제자리로 돌아옴', async (p) => {
      await settings(p); const 열기 = async (n) => { await p.tap(n, { in: '#panel' }); await p.sees({ css: '#vsheet .nvr' }); await p.calm(900); };
      await 열기('내비 앱'); const g = await 자리(p, 시트), 전 = await p.text('#vsheet .nvr[aria-checked=true]'); await p.drag(188, g.y + 12, 188, g.y + 52, 300, { stay: 120 }); near((await 자리(p, 시트)).y, g.y, 1, '조금 내렸다 놓은 시트의 위 끝'); await p.look();
      await 끌어닫기(p, '내비 앱 시트', '#vsheet .oshgrab'); await 열기('내비 앱'); await 끌어닫기(p, '내비 앱 시트의 앱 줄', '#vsheet .nvr:nth-of-type(2)');
      await 열기('내비 앱'); same(await p.text('#vsheet .nvr[aria-checked=true]'), 전, '끌기만 했는데 고른 앱'); await p.tapAt(188, 120); await p.gone({ css: '#vsheet' });
      for (const n of ['열차 예매 앱']) { await 열기(n); await 끌어닫기(p, n + ' 시트', '#vsheet .oshgrab'); }
    }, { 전체: true, 길이: 40000 }],
    ['B1198', '앱을 고른 뒤 화면을 다시 그리느라 늦어져도 시트가 화면 아래까지 다 내려간 뒤 사라짐', async (p) => {
      await settings(p);
        await p.tap('열차 예매 앱', { in: '#panel' }); await p.sees({ css: '#vsheet .nvr' }); await wait(900);
        await p.run(() => { addEventListener('click', () => { const t = performance.now(); while (performance.now() - t < 180); }, { once: true });   // 누른 뒤 0.18초 동안 화면이 멈춘 폰
          const o = document.querySelector('#vsheet'), s = o.querySelector('.oshbox'); window.__끝 = null; let y = 0; (function f() { if (!o.isConnected) { window.__끝 = y; return; } y = Math.round((s.getBoundingClientRect().top - (innerHeight - s.offsetHeight)) / s.offsetHeight * 100); requestAnimationFrame(f); })(); });
        await p.tap({ css: '#vsheet .nvr:nth-of-type(2)' }, { calm: 0 }); await p.until('window.__끝 !== null', 5000, '시트가 사라지지 않음'); const y = await p.run('window.__끝'); ok(y >= 97, '시트가 ' + y + '%만 내려가고 사라짐');
    }, { 전체: true, 길이: 30000 }],
  ]);
  add('같은 모양의 다른 시트', { 전체: true, phone: phone(ME, SPOT.판교, { store: { 'cafemap.rtLast': 'transit' } }), seed: (db, now) => people(db, now, ME) }, [
    ['B1198', '시각을 고르는 시트는 휠을 돌려도 닫히지 않고 제목을 잡고 내리면 닫힘', async (p) => {
      await route(p, '강남역', '대중교통'); await p.tap('지금 출발', { in: '#panel' }); await p.sees({ css: '#vsheet .atcol' }); await p.calm(900); const c = await 자리(p, '#vsheet .atcol:nth-child(3)'), g = await 자리(p, 시트);
      await p.drag(c.x, c.y + 60, c.x, c.y + 180, 250); await wait(500); near((await 자리(p, 시트)).y, g.y, 1, '휠을 돌린 뒤 시트의 위 끝'); await 끌어닫기(p, '시각 고르는 시트', '#vsheet h2');
    }],
    ['B1198', '공유로 찜하는 시트도 끌어내리면 닫힘', async (p) => { await p.go('?sht=' + encodeURIComponent('예시로 공유한 글'), { fly: false }); await p.sees('어느 카페인가요?'); await p.calm(1200); await 끌어닫기(p, '공유로 찜하는 시트', '#ssheet h2', '#ssheet .oshbox'); }],
    ['B1198', '피드의 댓글 시트도 손잡이를 끌어내리면 닫히고 보던 피드가 그대로 있음', async (p) => {
      await openCafe(p); await p.drag(188, 440, 188, 60, 160); await p.tap('피드', { in: '.otseg' }); await p.tap('첫 피드 올리기', { in: '#panel' }); await p.type('창가 자리가 넓고 조용해요', '.cmta'); await p.tap('올리기', { in: '.fdw' }); await p.tap(/창가 자리가 넓고/, { in: '#panel' }); await p.sees({ css: '#fdview' }); await p.tap(/^댓글/, { in: '#fdview' }); await p.sees({ css: '#cmsheet .cmgrab' }); await p.calm(900);
      await 끌어닫기(p, '댓글 시트', '#cmsheet .cmgrab', '#cmsheet .cmsheet'); await p.sees({ css: '#fdview' });
    }, { 길이: 40000 }],
  ]);
}

// 아래에서 올라오는 시트(설정의 앱 고르기, 공유하기, 시각 고르기, 공유로 찜하기, 커뮤니티)를 손으로 끌어 닫기와 끝까지 내려가는 움직임(B1198)
import { ok, same, near, openCafe, route, settings, wait, 사람 } from '../틀/손.mjs';
const { ME, SPOT, phone, people } = 사람;
const 자리 = (p, css) => p.run((s) => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top, h: r.height }; }, css);
const 시트 = '#vsheet .oshbox';
// 손가락으로 끄는 도중에 시트가 손을 따라오는지 보고, 놓으면 닫히는지 본다
const 끌어닫기 = async (p, 이름, 잡을곳, css = 시트) => {
  const a = await 자리(p, css), g = await 자리(p, 잡을곳), y = g.y + Math.min(g.h / 2, 20); let 중간 = 0;
  await p.drag(g.x, y, g.x, y + 150, 260, { stay: 60, each: async (k) => { if (k === 1) 중간 = (await 자리(p, css)).y; } });
  ok(중간 - a.y > 110, 이름 + '를 끌어도 따라 내려오지 않음(' + Math.round(중간 - a.y) + 'px)'); await p.gone({ css: css.split(' ')[0] }, { what: 이름 + '를 끌어내려도 닫히지 않음' });
};
export default function (add) {
  add('설정의 앱 고르는 시트', { phone: phone(ME, SPOT.강남), seed: (db, now) => people(db, now, ME) }, [
    ['B1198', '설정에서 앱을 고르는 시트 세 가지가 손잡이와 앱 줄 어디를 잡고 내려도 닫히고, 조금만 내리면 제자리로 돌아옴', async (p) => {
      await settings(p); const 열기 = async (n) => { await p.tap(n, { in: '#panel' }); await p.sees({ css: '#vsheet .nvr' }); await p.calm(900); };
      await 열기('내비 앱'); const g = await 자리(p, 시트), 전 = await p.text('#vsheet .nvr[aria-checked=true]'); await p.drag(188, g.y + 12, 188, g.y + 52, 300, { stay: 120 }); near((await 자리(p, 시트)).y, g.y, 1, '조금 내렸다 놓은 시트의 위 끝'); await p.look();
      await 끌어닫기(p, '내비 앱 시트', '#vsheet .oshgrab'); await 열기('내비 앱'); await 끌어닫기(p, '내비 앱 시트의 앱 줄', '#vsheet .nvr:nth-of-type(2)');
      await 열기('내비 앱'); same(await p.text('#vsheet .nvr[aria-checked=true]'), 전, '끌기만 했는데 고른 앱'); await p.tapAt(188, 120); await p.gone({ css: '#vsheet' });
      for (const n of ['다른 앱으로 길찾기', '열차 예매']) { await 열기(n); await 끌어닫기(p, n + ' 시트', '#vsheet .oshgrab'); }
    }, { 전체: true, 길이: 40000 }],
    ['B1198', '앱을 고른 뒤 화면을 다시 그리느라 늦어져도 시트가 화면 아래까지 다 내려간 뒤 사라짐', async (p) => {
      await settings(p);
        await p.tap('열차 예매', { in: '#panel' }); await p.sees({ css: '#vsheet .nvr' }); await wait(900);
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

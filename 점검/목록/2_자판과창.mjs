// 자판이 뜬 창에서도 안내 글이 줄을 바꿔 창 안에 다 보인다(B1361)
import { ok, openCafe, wait, 사람 } from '../틀/손.mjs';
const { ME, PAL, SPOT, phone, people } = 사람;
// 아이폰과 크롬의 자판: 앱과 달리 보이는 칸의 높이만 줄어든다
const 자판 = async (p, h) => { await p.run((h) => { const v = visualViewport; if (!window.__wkb) { window.__wkb = { h: 0 }; Object.defineProperty(v, 'height', { configurable: true, get: () => innerHeight - window.__wkb.h }); } window.__wkb.h = h; v.dispatchEvent(new Event('resize')); }, h); await wait(900); };
// 창 안에 보이는 글 가운데 창의 왼쪽이나 오른쪽으로 나간 것과 본 글의 수
const 잘림 = (p) => p.run(() => {
  const b = document.querySelector('#xinfo .xbox').getBoundingClientRect(), w = document.createTreeWalker(document.querySelector('#xinfo .xbox'), NodeFilter.SHOW_TEXT), out = []; let n = 0;
  while (w.nextNode()) { const t = w.currentNode; if (!t.data.trim() || t.parentElement.closest('textarea, .sr, [hidden]')) continue; const r = document.createRange(); r.selectNodeContents(t); const q = [...r.getClientRects()].filter((x) => x.width > 1 && x.height > 1); if (!q.length) continue; n++; if (q.some((x) => x.right > Math.min(b.right, innerWidth) + 1 || x.left < b.left - 1)) out.push(t.data.trim().slice(0, 40)); }
  return { n, out, kb: document.querySelector('#xinfo').classList.contains('kb') };
});
const 보기 = async (p, 이름, 칸) => {
  await p.sees({ css: 칸 }); await p.calm(); await p.tap(칸); await 자판(p, 300); const a = await 잘림(p); await p.look();
  ok(a.kb && a.n > 1, 이름 + ' 창에 자판이 뜬 모양이 아님 ' + JSON.stringify(a)); ok(!a.out.length, 이름 + ' 창 밖으로 나간 글: ' + a.out.join(' | '));
  await 자판(p, 0);
};
export default function (add) {
  add('자판이 뜬 창의 글', { phone: phone(ME, SPOT.강남), seed: (db, now) => people(db, now, ME, PAL), 전체: true }, [
    ['B1361', '정보 수정 제안에서 자판이 떠도 안내 글이 창 밖으로 잘리지 않음', async (p) => {
      await openCafe(p); await p.drag(188, 440, 188, 60, 160); await p.tap('매장 정보', { in: '.otseg' }); await p.tap({ css: '#panel .ofix' }); await p.tap('그 밖에 틀린 정보', { in: '#xinfo' }); await 보기(p, '정보 수정 제안', '#xinfo .rpta');
    }, { 길이: 60000 }],
    ['B1361', '문의하기와 없는 카페 제보에서 자판이 떠도 글이 창 밖으로 잘리지 않음', async (p) => {
      for (const [줄, 칸] of [['문의하기', '#xinfo textarea'], ['없는 카페 제보', '#xinfo input.cafin']]) { await p.home(); await p.tap('[data-tab=me]'); await p.tap(/^문의와 제보/, { in: '#panel' }); await p.tap(new RegExp('^' + 줄), { in: '#xinfo' }); await 보기(p, 줄, 칸); }
    }, { 길이: 60000 }],
    ['B1361', '신고에서 자판이 떠도 글이 창 밖으로 잘리지 않음', async (p) => {
      await p.home(); await p.tap('[data-tab=me]'); await p.tap('전체 랭킹', { in: '#panel' }); await p.tap('누적', { in: '#xinfo' }); await p.tap('보리', { in: '#xinfo' }); await p.tap('더 보기', { in: '#xinfo' }); await p.tap('신고하기', { in: '#xinfo' }); await 보기(p, '신고', '#xinfo .rpta');
    }, { 길이: 60000 }],
  ]);
}

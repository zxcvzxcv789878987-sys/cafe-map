// B1119 낮은 화면(가로로 돌린 폰, 크게 키운 컴퓨터 화면)에서 목록이 보이는 만큼 보이는지(2026-12-24 B1049에서 찾음)
import { ok, wait, 사람 } from '../틀/손.mjs';
const { ME, PAL, PAL2, SPOT, phone, people } = 사람;
export default function (add) {
  for (const [이름, w, h] of [['가로로 돌린 폰', 844, 390], ['크게 키운 컴퓨터 화면', 911, 433]]) add(이름, { phone: { ...phone(ME, SPOT.강남), w, h, ...(w > 900 ? { phone: 'pc' } : {}) }, seed: (db, now) => people(db, now, ME, PAL, PAL2) }, [
    ['B1119', 이름 + '에서 전체 랭킹을 밀면 순위가 두 줄 넘게 보이고 내 순위는 아래에 있음', async (p) => {
      await p.tap('[data-tab=me]'); await p.tap(/^전체 랭킹/, { in: '#panel' }); await p.sees({ css: '#xinfo .xll.rkl .xli' }, { ms: 8000, what: '순위 줄이 없음' }); await p.calm(2000, 1);
      const n = await p.run(() => { const q = (s) => document.querySelector(s), b = q('#xinfo.xpage > .xbox'), l = q('#xinfo .xll.rkl'), m = q('#xinfo .rkmine'); b.scrollTop = l.scrollTop = 9999; const top = q('#xinfo .xpghd').getBoundingClientRect().bottom, end = m.getBoundingClientRect(), o = q('#xinfo.xpage').getBoundingClientRect();
        const lt = Math.max(top, l.getBoundingClientRect().top), n = [...l.querySelectorAll('.xli')].filter((e) => { const r = e.getBoundingClientRect(); return r.height && r.top >= lt - 1 && r.bottom <= end.top + 1; }).length; return [n, end.bottom <= o.bottom + 1 && end.height > 40 ? 1 : 0]; });
      ok(n[0] >= 2, '밀어도 순위가 ' + n[0] + '줄만 보임'); ok(n[1], '내 순위가 아래에서 잘림'); await wait(300); await p.look();
    }],
  ]);
}

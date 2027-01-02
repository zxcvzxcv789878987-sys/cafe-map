// B1161 공유로 찜하면 고른 줄의 아이콘이 스티커로 떨어져 카페 자리에 붙었다가 원래 점으로 바뀐다
import { ok, near, same, wait, 사람 } from '../틀/손.mjs';
const { ME, SPOT, phone, people } = 사람, seed = (db, now) => people(db, now, ME);
const 열기 = async (p, q, R) => { await p.go('?sht=' + encodeURIComponent('예시로 공유한 글'), { fly: false }); await p.sees('어느 카페인가요?'); await p.type(q, '#ssheet input'); await wait(600); for (const k of R) await p.tap({ css: '#ssheet .ssr:nth-of-type(' + (k + 1) + ')' }); await p.sees(R.length + '곳 찜하기', { in: '#ssheet' }); };
const 누름 = (p, n) => p.tap(n + '곳 찜하기', { in: '#ssheet' }), 셈 = (p) => p.run('document.querySelectorAll(".stk").length');
const 자리 = (p) => p.film(() => [].map.call(document.querySelectorAll('.stk'), (e) => { const m = new DOMMatrix(getComputedStyle(e).transform); return [m.e, m.f, Math.hypot(m.a, m.b), getComputedStyle(e.firstChild).clipPath !== 'none']; }));
export default function (add) {
  add('공유로 찜할 때 스티커', { phone: phone(ME, SPOT.강남), seed, 전체: true }, [
    ['B1161', '세 곳을 찜하면 아이콘 셋이 떠올랐다가 펴진 채 붙고 사라짐', async (p) => {
      await 열기(p, '스타벅스 강남', [0, 2, 4]); const 끝 = await 자리(p); await 누름(p, 3); await p.sees('3곳을 찜했어요', { ms: 6000 }); await wait(5000); const l = (await 끝()).filter((x) => x[1] && x[1].length); same(await 셈(p), 0, '끝난 뒤 남은 스티커');
      ok(l.length > 20 && l[0][1].length === 3, '스티커가 셋이 아님'); const t = l[l.length - 1][0] - l[0][0]; ok(t > 2500 && t < 6500, '움직인 시간 ' + t + 'ms'); const 큰 = Math.max(...l.map((x) => x[1][0][2])); ok(큰 > .9 && 큰 < 1.4, '가장 큰 크기 ' + 큰);
      ok(l.some((x) => x[1][0][3]), '모서리가 들리지 않음'); ok(!l.slice(-20).some((x) => x[1].some((s) => s[3])), '붙은 뒤에도 접혀 있음'); await p.look();
    }],
    ['B1161', '구석에 몰린 카페도 떠 있는 스티커끼리 포개지지 않음', async (p) => {
      await 열기(p, '역삼', [0, 1, 3, 5]); const 끝 = await 자리(p); await 누름(p, 4); await wait(4500); const l = (await 끝()).filter((x) => x[1] && x[1].length), m = l.find((x) => x[0] > l[0][0] + 1250); ok(m, '스티커가 없음');
      for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) { const d = Math.hypot(m[1][i][0] - m[1][j][0], m[1][i][1] - m[1][j][1]); ok(d > 60, i + 1 + '번째와 ' + (j + 1) + '번째 사이 ' + Math.round(d)); }
    }],
    ['B1161', '떠 있을 때 지도를 만지거나 뒤로 가면 스티커가 사라지고 찜은 남음', async (p) => {
      await 열기(p, '커피빈 강남', [0, 1]); await 누름(p, 2); await p.until('document.querySelectorAll(".stk").length===2', 3000, '스티커가 안 나옴'); await wait(500); await p.tapAt(190, 600); await p.until('!document.querySelector(".stk")', 700, '만졌는데 남음');
      await p.home(); await 열기(p, '투썸플레이스 강남', [0]); await 누름(p, 1); await p.sees({ css: '#panel h1.hcopy' }, { ms: 6000 }); await p.until('document.querySelectorAll(".stk").length===1', 1500, '한 곳인데 스티커가 안 나옴'); await wait(300); await p.back(); await p.until('!document.querySelector(".stk")', 700, '뒤로 갔는데 남음');
      same(await p.run('Object.keys(JSON.parse(localStorage.getItem("cafemap.want")||"{}")).length>=3'), true, '찜');
    }],
  ]);
  add('움직임 줄이기에서 공유로 찜하기', { phone: phone(ME, SPOT.강남, { o: { less: true } }), seed, 전체: true }, [
    ['B1161', '움직임 줄이기면 스티커 없이 찜함', async (p) => { await 열기(p, '스타벅스 강남', [0, 2]); const 끝 = await 자리(p); await 누름(p, 2); await p.sees('2곳을 찜했어요', { ms: 6000 }); await wait(1200); ok(!(await 끝()).some((x) => x[1] && x[1].length), '스티커가 나옴'); }],
  ]);
}

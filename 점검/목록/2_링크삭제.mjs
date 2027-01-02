// 내가 올린 후기 링크는 내 피드와 링크에서 삭제한다(B1402, 사용자 2027-01-03)
import { ok, same, wait, 사람 } from '../틀/손.mjs';
const { ME, SPOT, phone, people } = 사람, X = 'v2/xp/' + ME.u, U = 'https://blog.naver.com/example_z/10000000';
const seed = (db, now) => { people(db, now, ME); db.set(X, { ...db.get(X), log: [0, 1, 2].map((k) => ({ t: now - (k + 1) * 864e5, a: 5000, r: '링크 올리기', u: U + k, k: 'examplecafe' + k, c: '예시 카페' })) }); };
export default function (add) {
  add('올린 링크 삭제', { phone: phone(ME, SPOT.강남), seed }, [
    ['B1402', '내가 올린 링크를 두 번 눌러 삭제하면 목록에서 빠지고 받은 원두가 빠짐', async (p) => {
      let 내것 = [0, 1].map((k) => ({ c: 'examplecafe' + k, u: U + k, t: '예시로 쓴 카페 후기 ' + k, b: '예시 블로그', d: '20261222' })), 막힘 = 1; const 보냄 = [];
      p.answer('/share', async (q, now, b) => { if (b && b.del) { if (막힘) return { ok: 0, why: 'srv' }; 보냄.push(b.c + ' ' + b.u); 내것 = 내것.filter((x) => x.u !== b.u); return { ok: 1 }; } return { ok: 1, p: b && b.mine ? 내것 : [] }; });
      await p.tap('[data-tab=me]'); await p.tap('내 피드와 링크', { in: '#panel' }); await p.tap(/^링크/, { in: '.askseg' }); await p.until('document.querySelectorAll(".myln").length===3', 9000, '링크 줄');
      same(await p.run('document.querySelectorAll(".myln .mypft .cmlink").length'), 2, '삭제 버튼 수(누가 올렸는지 적히기 전의 링크에는 없음)'); await p.calm(900); await p.look(); await p.shot('점검/결과/그림1402/링크.jpg');
      await p.tap('삭제', { in: '.myln' }); await p.sees('한 번 더 누르면 삭제돼요', { in: '.myln' }); await p.shot('점검/결과/그림1402/한번더.jpg'); await p.tap('한 번 더 누르면 삭제돼요', { in: '.myln' }); await p.sees(/삭제하지 못했어요/); same(await p.run('document.querySelectorAll(".myln").length'), 3, '못 삭제했을 때의 링크 줄');
      막힘 = 0; await wait(3200); await p.tap('삭제', { in: '.myln' }); await p.tap('한 번 더 누르면 삭제돼요', { in: '.myln' }); await p.until('document.querySelectorAll(".myln").length===2', 5000, '삭제한 링크가 목록에 남음'); same(보냄.length, 1, '서버에 보낸 수'); const u = 보냄[0].split(' ')[1]; await p.shot('점검/결과/그림1402/지금.jpg');
      let l = []; for (let k = 0; k < 40; k++) { l = ((p.world.db.get(X) || {}).log || []); l = Array.isArray(l) ? l : Object.values(l); if (l.some((e) => e.a === -5000)) break; await wait(300); } const m = l.filter((e) => e.a === -5000); same(m.map((e) => e.r + ' ' + e.u).join(), '삭제한 링크 ' + u, '원두 내역에 적힌 것'); await p.home(); await p.tap('[data-tab=me]'); await p.tap('내 피드와 링크', { in: '#panel' }); await p.tap(/^링크/, { in: '.askseg' }); await wait(2500); same(await p.run('document.querySelectorAll(".myln").length'), 2, '다시 들어간 링크 줄 수'); await p.look();
    }, { 길이: 60000 }],
  ]);
}

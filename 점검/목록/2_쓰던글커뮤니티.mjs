// B1388, B1386 피드, 커뮤니티 글, 댓글에 쓰던 글이 새로고침해도 남는지, 댓글을 올리는 동안 이어서 쓴 말이 남는지
import { ok, same, wait, openCafe, 사람 } from '../틀/손.mjs';
const { ME, PAL, SPOT, phone, people } = 사람, ID = 'mypost000001';
const 값 = (p, 칸) => p.run((c) => [...document.querySelectorAll(c)].map((e) => e.value).join('|'), 칸), 켬 = (p) => p.go('', { fly: false });
const 나감 = async (p, 칸) => { await p.back(); await p.sees('쓰던 글을 지우고 나갈까요?'); await p.calm(900); await p.tap('나가기'); await p.gone({ css: 칸 }); };
const 붙이기 = (p, 칸, 색 = '#a06040') => p.run(async (s, k) => { const c = document.createElement('canvas'), x = c.getContext('2d'), d = new DataTransfer(); c.width = 400; c.height = 500; x.fillStyle = k; x.fillRect(0, 0, 400, 500); d.items.add(new File([await new Promise((f) => c.toBlob(f, 'image/jpeg'))], 'a.jpg', { type: 'image/jpeg' })); const i = document.querySelector(s + ' input[type=file]'); i.files = d.files; i.dispatchEvent(new Event('change')); }, 칸, 색);
const 사진 = (p, 칸, n) => p.until('document.querySelectorAll("' + 칸 + ' .cmth").length===' + n, 6000, '붙인 사진이 ' + n + '장이 아님');
const 커뮤 = async (p) => {
  const h = ((p.world.over && p.world.over['index.html']) || await p.net.file('index.html')).toString('utf8'), a = 'COMM_STAGE = (function () {'; same(h.split(a).length, 2, '커뮤니티를 여는 자리'); p.world.files.set('index.html', () => Buffer.from(h.replace(a, 'COMM_STAGE = 2 || (function () {')));
  const 동네 = () => p.asked('/v2/comm.json').map((x) => x.q).filter((q) => q.orderBy === '"d"').pop(); await p.go(''); await p.tap('[data-tab=comm]'); for (let k = 0; k < 50 && !동네(); k++) await wait(100); ok(동네(), '동네를 묻지 않음');
  const d = JSON.parse(동네().equalTo), now = p.net.clock.now(); p.world.db.set('v2/comm/' + ID, { a: PAL.u, n: PAL.n, lv: 3, t: now - 9e6, x: '오늘 2층은 공사 중이에요', d, dn: '역삼동' });
};
const 들기 = async (p) => { await 켬(p); await p.tap('[data-tab=comm]'); await p.sees('오늘 2층은 공사 중이에요', { in: '#panel', ms: 8000 }); await p.calm(900); };
const 쓰기 = async (p) => { await 들기(p); await p.run(() => [...document.querySelectorAll('#panel button')].filter((b) => /글쓰기/.test(b.textContent + b.getAttribute('aria-label')))[0].click()); await p.sees('카페 붙이기', { in: '#cmsheet' }); await p.calm(700); };
const 댓글 = async (p) => { await 들기(p); await p.tap(/^댓글/, { in: '#panel .cmpost' }); await p.sees({ css: '.cmtta' }); await p.calm(900); };
export default function (add) {
  add('쓰던 피드', { phone: phone(ME, SPOT.강남), seed: (db, now) => people(db, now, ME, PAL) }, [
    ['B1388', '피드를 쓰다가 새로고침해도 글과 사진과 마신 날이 남고, 나가기를 누르면 지워짐', async (p) => {
      const 열 = async () => { await 켬(p); await openCafe(p); await p.drag(188, 440, 188, 60, 160); await p.tap('피드', { in: '.otseg' }); await p.tap('첫 피드 올리기', { in: '#panel' }); await p.sees({ css: '.stkday' }); await p.calm(900); }, 날 = () => p.run('document.querySelector(".stkday span").textContent');
      await 열(); const 오늘 = await 날(); await p.type('창가 자리가 넓어요', '.fdw .cmta'); await 붙이기(p, '.fdw'); await 사진(p, '.fdw', 1);
      await p.run(() => { const i = document.querySelector('.stkday input'), d = new Date(Date.parse(i.max) - 2 * 864e5).toISOString().slice(0, 10); i.value = d; i.dispatchEvent(new Event('change', { bubbles: true })); }); const 그날 = await 날(); ok(그날 !== 오늘, '마신 날이 바뀌지 않음'); await wait(500);
      await 열(); same(await 값(p, '.fdw .cmta'), '창가 자리가 넓어요', '다시 연 창의 글'); await 사진(p, '.fdw', 1); same(await 날(), 그날, '다시 연 창의 마신 날'); await p.look();
      await 나감(p, '.fdw'); await 열(); await wait(700); same(await 값(p, '.fdw .cmta'), '', '나가기를 누른 뒤의 글'); await 사진(p, '.fdw', 0); same(await 날(), 오늘, '나가기를 누른 뒤의 마신 날');
    }, { 전체: true, 길이: 90000 }],
  ]);
  add('쓰던 커뮤니티 글과 댓글', { phone: phone(ME, SPOT.강남), seed: (db, now) => people(db, now, ME, PAL), 전체: true }, [
    ['B1388', '커뮤니티 글을 쓰다가 새로고침해도 글과 사진과 붙인 카페가 남고, 올리면 지워짐', async (p) => {
      await 커뮤(p); await 쓰기(p); await p.type('콘센트 많은 곳을 찾아요', '#cmsheet .cmta'); await 붙이기(p, '#cmsheet'); await 사진(p, '#cmsheet', 1);
      await p.tap('카페 붙이기', { in: '#cmsheet' }); await p.sees('카페 고르기'); await p.calm(500); await p.run(() => document.querySelectorAll('#cmpick .cmrow')[1].click()); await p.gone({ css: '#cmpick' }); const 카페 = () => p.run('document.querySelector("#cmsheet .cmopt .v").textContent'), c = await 카페(); ok(c !== '고르기', '카페를 붙이지 못함'); await wait(500);
      await 쓰기(p); same(await 값(p, '#cmsheet .cmta'), '콘센트 많은 곳을 찾아요', '다시 연 창의 글'); await 사진(p, '#cmsheet', 1); same(await 카페(), c, '다시 연 창의 카페'); await p.look();
      await p.tap('올리기', { in: '#cmsheet' }); await p.sees('콘센트 많은 곳을 찾아요', { in: '#panel', ms: 9000 }); await 쓰기(p); await wait(700); same(await 값(p, '#cmsheet .cmta'), '', '올린 뒤의 글'); await 사진(p, '#cmsheet', 0); same(await 카페(), '고르기', '올린 뒤의 카페');
    }, { 길이: 90000 }],
    ['B1388', '댓글을 쓰다가 새로고침해도 글이 남고, 뒤로 가면 지울지 묻고, 나가기를 누르면 지워짐', async (p) => {
      await 커뮤(p); await 댓글(p); await p.type('언제까지 공사하나요', '.cmtta'); await wait(200); await 댓글(p); same(await 값(p, '.cmtta'), '언제까지 공사하나요', '다시 연 창의 댓글'); ok(await p.run('!document.querySelector(".cmtgo").disabled'), '돌아온 댓글을 올릴 수 없음'); await p.look();
      await 나감(p, '.cmtta'); await 댓글(p); same(await 값(p, '.cmtta'), '', '나가기를 누른 뒤의 댓글'); await p.back(); await p.gone({ css: '.cmtta' });
    }, { 길이: 90000 }],
    ['B1386', '댓글을 올리는 동안 이어서 쓴 말은 입력칸에 남고, 올린 말만 지워짐', async (p) => {
      await 커뮤(p); await 댓글(p); await p.type('고마워요', '.cmtta'); p.world.slow.set('/v2/cmt/', 2500);
      try { await p.tap('올리기', { in: '.cmtsheet', calm: 0 }); await wait(500); await p.type('고마워요 다음 주에 갈게요', '.cmtta'); await p.sees('고마워요', { in: '.cmtlist', ms: 9000 }); await wait(400); } finally { p.world.slow.delete('/v2/cmt/'); }
      same(await 값(p, '.cmtta'), '다음 주에 갈게요', '이어서 쓴 말'); same(Object.values(p.world.db.get('v2/cmt') || {}).map((m) => m.x).join('|'), '고마워요', '서버의 댓글'); await p.look();
      await p.tap('올리기', { in: '.cmtsheet' }); await p.sees('다음 주에 갈게요', { in: '.cmtlist', ms: 9000 }); await wait(300); same(await 값(p, '.cmtta'), '', '둘째 댓글을 올린 뒤의 입력칸');
    }, { 길이: 90000 }],
  ]);
}

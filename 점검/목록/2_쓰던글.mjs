// B1378 쓰던 글이 새로고침해도 남는지. 창마다 쓰다가 새로 켜고 같은 창을 다시 연다(2027-01-02 B765에서 찾음)
import { ok, same, openCafe, sharing, chat, settings, G, wait, 사람 } from '../틀/손.mjs';
const { ME, PAL, SPOT, phone, people } = 사람;
const 판 = async (p, 줄) => { await p.home(); await p.tap('[data-tab=me]'); await p.tap(/^문의와 제보/, { in: '#panel' }); await p.tap(줄, { in: '#xinfo' }); };
const 카드 = async (p) => { await p.home(); await openCafe(p); await p.drag(188, 440, 188, 60, 160); await p.calm(1200); };
const 값 = (p, 칸) => p.run((c) => [...document.querySelectorAll(c)].map((e) => e.value).join('|'), 칸);
const 켬 = (p) => p.go('', { fly: false }), 나감 = async (p, 칸) => { await p.back(); await p.sees('쓰던 글을 지우고 나갈까요?'); await p.calm(900); await p.tap('나가기'); await p.gone({ css: 칸 }); };
export default function (add) {
  add('쓰던 글', { phone: phone(ME, SPOT.강남), seed: (db, now) => { people(db, now, ME, PAL); db.set('v2/xp/' + ME.u + '/egs', { qmark2: now - 9e5 }); sharing(db, now, ME, PAL, { at: [127.0290, 37.4990] }); chat(db, now - 4e5, PAL, '앞 이야기'); }, 전체: true }, [
    ['B1378', '문의를 쓰다가 새로고침해도 글과 고른 종류와 사진이 남고, 나가기를 누르거나 보내면 지워짐', async (p) => {
      const 칸 = '#xinfo textarea', 열 = () => 판(p, /^문의하기/), 사진 = (n) => p.until('document.querySelectorAll("#xinfo .fbpic img").length===' + n, 5000, '붙인 사진이 ' + n + '장이 아님'); await 열(); await p.tap(/개선|제안/, { in: '#xinfo .fbk' }); await p.type('글씨가 겹쳐 보여요', 칸);
      await p.run(async () => { const c = document.createElement('canvas'), d = new DataTransfer(); c.width = 400; c.height = 500; c.getContext('2d').fillRect(0, 0, 400, 500); d.items.add(new File([await new Promise((f) => c.toBlob(f, 'image/jpeg'))], 'a.jpg', { type: 'image/jpeg' })); const i = document.querySelector('#xinfo input[type=file]'); i.files = d.files; i.dispatchEvent(new Event('change')); }); await 사진(1); await wait(400);
      await 켬(p); await 열(); same(await 값(p, 칸), '글씨가 겹쳐 보여요', '다시 연 창의 글'); await 사진(1); ok(await p.run('/개선|제안/.test(document.querySelector("#xinfo .fbk [aria-pressed=true]").textContent)'), '고른 종류가 바뀜'); await p.look();
      await 나감(p, 칸); await 켬(p); await 열(); await wait(600); same(await 값(p, 칸), '', '나가기를 누른 뒤의 글'); await 사진(0);
      await p.type('보낼 글이에요', 칸); await p.tap('보내기', { in: '#xinfo' }); await p.sees('문의를 보냈어요', { ms: 8000 }); await 켬(p); await 열(); await wait(600); same(await 값(p, 칸), '', '보낸 뒤의 글'); same(Object.values(p.world.db.get('v2/feedback')).length, 1, '서버의 문의');
    }, { 길이: 90000 }],
    ['B1378', '없는 카페 제보, 메모, 정보 수정 제안, 신고도 쓰다가 새로고침하면 남고, 나가기를 누르면 지워짐', async (p) => {
      const 본 = async (이름, 열, 칸, 글 = '창가 자리가 넓어요') => { await 켬(p); await 열(); await p.type(글, 칸); await wait(200); await 켬(p); await 열(); ok((await 값(p, 칸)).split('|')[0] === 글, 이름 + '에 쓰던 글이 없음'); await 나감(p, 칸); await 켬(p); await 열(); await wait(300); same((await 값(p, 칸)).replace(/\|/g, ''), '', 이름 + '에서 나가기를 누른 뒤의 글'); };
      await 본('없는 카페 제보', () => 판(p, /^없는 카페 제보/), '#xinfo input.cafin');
      await 본('메모', async () => { await 카드(p); await p.tap('메모, 공유', { in: '#panel' }); await p.tap('메모', { in: '#omenu' }); }, '#xinfo .memota');
      await 본('정보 수정 제안', async () => { await 카드(p); await p.tap('매장 정보', { in: '.otseg' }); await p.tap({ css: '#panel .ofix' }); await p.calm(900); if (await p.run('document.querySelector("#xinfo .rpta").hidden')) await p.tap('그 밖에 틀린 정보', { in: '#xinfo' }); }, '#xinfo .rpta');
      await 본('신고', async () => { await p.home(); await p.tap('[data-tab=me]'); await wait(700); if (await p.has('이스터 에그를 찾았어요')) await p.tap('확인', { in: '#xinfo' }); await p.tap('전체 랭킹', { in: '#panel' }); await p.tap('누적', { in: '#xinfo' }); await p.tap('보리', { in: '#xinfo' }); await p.tap('더 보기', { in: '#xinfo' }); await p.tap('신고하기', { in: '#xinfo' }); }, '#xinfo .rpta');
    }, { 길이: 200000 }],
    ['B1378', '영업시간을 고르다가 새로고침해도 고른 쉬는 날이 남음', async (p) => {
      const 열 = async () => { await 카드(p); await p.tap('영업시간 제보', { in: '#panel' }); await p.sees({ css: '#xinfo .dys' }); await p.calm(900); }, 쉼 = () => p.run('[].map.call(document.querySelectorAll("#xinfo .dy.on"),function(b){return b.textContent}).join()');
      await 켬(p); await 열(); same(await 쉼(), '', '처음 고른 쉬는 날'); await p.tap('일', { in: '#xinfo .dys' }); await wait(300); await 켬(p); await 열(); same(await 쉼(), '일', '다시 연 창의 쉬는 날'); await p.back(); await p.sees('고른 시간을 지우고 나갈까요?'); await p.calm(900); await p.tap('나가기'); await p.gone({ css: '#xinfo .dys' }); await 켬(p); await 열(); same(await 쉼(), '', '나가기를 누른 뒤의 쉬는 날');
    }, { 길이: 60000 }],
    ['B1378', '채팅에 쓰던 글이 새로고침해도 남고, 보내면 지워지고, 로그아웃하면 이 기기에서 지워짐', async (p) => {
      const 칸 = '#xinfo .chin input', 열 = async () => { await p.home(); await p.tap('.frmapbtn'); await p.tap(/^채팅/, { in: '#xinfo' }); }; await 열(); await p.type('곧 도착해', 칸); await wait(200); await 켬(p); await 열(); same(await 값(p, 칸), '곧 도착해', '다시 연 채팅의 글');
      await p.tap('#xinfo .chin button', { calm: 0 }); await p.sees('곧 도착해', { in: '#xinfo .chls' }); await wait(1200); await 켬(p); await 열(); same(await 값(p, 칸), '', '보낸 뒤의 글'); await p.type('아직 안 보낸 말', 칸); await p.home(); await settings(p); await p.tap('로그아웃', { in: '#panel' }); await p.calm(1500);
      ok(!/아직 안/.test(await p.run('JSON.stringify(Object.assign({},localStorage))')), '로그아웃했는데 쓰던 글이 기기에 남음');
    }, { 길이: 80000 }],
  ]);
}

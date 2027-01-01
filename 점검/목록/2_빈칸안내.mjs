// 비운 채 보내기를 누르면 그 칸에 빨간 테두리와 안내가 남고, 채우면 없어진다. 토스트는 뜨지 않는다(B1321)
import { ok, same, openCafe, settings, wait, 사람 } from '../틀/손.mjs';
const { ME, PAL, SPOT, phone, people } = 사람;
// 안내의 글, 빨간 칸 수, 안내와 칸 사이, 안내가 화면 안에 다 보이는지, 토스트
const 재기 = (p) => p.run(() => { const e = [...document.querySelectorAll('.badtx')], t = document.getElementById('toast'); return { 글: e.map((x) => x.textContent).join(' / '), 칸: document.querySelectorAll('.bad1').length, 사이: e.map((x) => { const q = x.previousElementSibling, l = [...(q.matches('.bad1') ? [q] : q.querySelectorAll('.bad1'))]; return Math.round(x.getBoundingClientRect().top - Math.max(...l.map((y) => y.getBoundingClientRect().bottom))); }), 밖: e.slice(0, 1).some((x) => { const r = x.getBoundingClientRect(), b = document.elementFromPoint(r.left + 8, r.top + r.height / 2); return !b || !(x === b || x.contains(b) || b.contains(x)); }), 토스트: t && !t.hidden ? t.textContent : '', 줄: e.map((x) => Math.round(x.getBoundingClientRect().height)) }; });
const 빈칸 = async (p, 단추, inn, 글, 칸) => { await p.tap(단추, { in: inn }); await wait(600); const r = await 재기(p), 색 = await p.run(() => getComputedStyle(document.querySelector('.badtx') || document.body).color); same(색, 'rgb(201, 68, 68)', 글 + ': 안내의 색'); same(r.글, 글, 단추 + '를 눌렀을 때 안내'); same(r.칸, 칸, 글 + ': 빨간 칸 수'); ok(r.사이.every((x) => x === 6), 글 + ': 칸과 안내 사이 ' + r.사이); ok(!r.밖, 글 + ': 안내가 가려짐'); ok(r.줄.every((x) => x < 24), 글 + ': 안내가 두 줄로 꺾임 ' + r.줄); same(r.토스트, '', 글 + ': 토스트'); await p.look(); };
const 없어짐 = async (p, w) => { await wait(150); const r = await 재기(p); same(r.글 + r.칸, '0', w + ' 뒤에 남은 안내와 빨간 칸'); };
const 지움 = (p, css) => p.run((c) => { const e = document.querySelector(c); e.value = ''; }, css);

export default function (add) {
  add('빈칸 안내', { phone: phone(ME, SPOT.강남), seed: (db, now) => people(db, now, ME, PAL) }, [
    ['B1321', '문의, 없는 카페 제보, 닉네임, 신고를 비운 채 보내면 그 칸 아래에 무엇을 채울지 나오고 채우면 없어짐', async (p) => {
      await p.home(); await p.tap('[data-tab=me]'); await p.tap(/^문의와 제보/, { in: '#panel' }); await p.tap(/^문의하기/, { in: '#xinfo' }); await 빈칸(p, '보내기', '#xinfo', '내용을 적어 주세요', 1); await p.type('글씨', '#xinfo textarea'); await 없어짐(p, '문의를 적은'); await 지움(p, '#xinfo textarea'); await p.back();
      await p.tap(/^없는 카페 제보/, { in: '#xinfo' }); await 빈칸(p, '보내기', '#xinfo', '가게 이름을 적어 주세요 / 위치나 주소를 적어 주세요', 2); await p.type('예시 커피집', '#xinfo .cafin'); same((await 재기(p)).글, '위치나 주소를 적어 주세요', '이름만 적은 뒤 안내'); await 지움(p, '#xinfo .cafin');
      await p.go(''); await settings(p); await p.tap('바꾸기', { in: '#panel' }); await 지움(p, '#xinfo .nkfield input'); await 빈칸(p, '저장', '#xinfo', '닉네임을 적어 주세요', 1); await p.tap({ css: '#xinfo .nkre' }); await 없어짐(p, '다른 이름을 뽑은'); await p.tap('취소', { in: '#xinfo' });
      await p.home(); await p.tap('[data-tab=me]'); await p.tap('전체 랭킹', { in: '#panel' }); await p.tap('누적', { in: '#xinfo' }); await p.tap('보리', { in: '#xinfo' }); await p.tap('더 보기', { in: '#xinfo' }); await p.tap('신고하기', { in: '#xinfo' }); await 빈칸(p, '신고 보내기', '#xinfo', '이유를 골라 주세요', 4); await p.tap('불쾌한 닉네임', { in: '#xinfo' }); await 없어짐(p, '이유를 고른');
    }, { 길이: 70000 }],
    ['B1321', '카드의 정보 수정 제안, 영업시간, 링크, 피드를 비우거나 잘못 적고 올리면 그 칸 아래에 이유가 나옴', async (p) => {
      await p.go(''); await openCafe(p); await p.drag(188, 440, 188, 60, 160); await p.tap('매장 정보', { in: '.otseg' }); await p.tap({ css: '#panel .ofix' }); await 빈칸(p, '보내기', '#xinfo', '무엇이 틀렸는지 골라 주세요', 3); await p.tap('그 밖에 틀린 정보', { in: '#xinfo' }); await 없어짐(p, '이유를 고른'); await 빈칸(p, '보내기', '#xinfo', '무엇이 틀렸는지 적어 주세요', 1); await p.tap('문을 닫았어요', { in: '#xinfo' }); await 없어짐(p, '적지 않아도 되는 이유로 바꾼'); await p.tap('닫기', { in: '#xinfo' });
      await p.tap('피드', { in: '.otseg' }); await p.tap('첫 피드 올리기', { in: '#panel' }); await 빈칸(p, '올리기', '.fdw', '내용을 적어 주세요', 1); await p.type('창', '.cmta'); await 없어짐(p, '피드를 적은'); await 빈칸(p, '올리기', '.fdw', '두 글자 이상 적어 주세요', 1); await 지움(p, '.cmta'); await p.back();
      p.answer('/share', (q, now, b) => b ? { ok: 0, why: 'name' } : { p: [] }); await p.tap('SNS', { in: '.otseg' }); await p.tap({ css: '#panel .obadd' }); await p.tap('후기 링크 올리기', { in: '#panel .obupl' }); await 빈칸(p, '올리기', '#panel .obshf', '주소를 붙여 넣어 주세요', 1); await p.type('https://blog.naver.com/example_a/100000123', { css: '#panel .obshf input' }); await 없어짐(p, '주소를 적은'); await 빈칸(p, '올리기', '#panel .obshf', '글에서 이 카페 이름을 찾지 못했어요', 1); p.world.answers.delete('/share');
    }, { 길이: 70000 }],
    ['B1321', '영업시간을 고르지 않고 보내면 빈 시간 칸만 빨갛고, 고른 칸부터 빨간색이 없어짐', async (p) => {
      await p.go(''); await openCafe(p); await p.drag(188, 440, 188, 60, 160); await p.run(() => { const b = [...document.querySelectorAll('#panel button')].find((x) => /영업시간/.test(x.textContent + (x.getAttribute('aria-label') || ''))); if (!b) throw new Error('영업시간 버튼이 없음 ' + [...document.querySelectorAll('#panel button')].map((x) => x.textContent || x.getAttribute('aria-label')).join(',').slice(0, 400)); b.click(); }); await wait(600); if (!await p.has({ css: '#xinfo .hrsf' })) await p.tap(/시간이 달라요|알려 주기|제보/, { in: '#panel' });
      await p.sees({ css: '#xinfo .hrsf' }); await 빈칸(p, '보내기', '#xinfo', '여는 시간과 닫는 시간을 골라 주세요', 2); const 고름 = (n, v) => p.run((i, x) => { const e = document.querySelectorAll('#xinfo select')[i]; e.value = x; e.dispatchEvent(new Event('change', { bubbles: true })); }, n, v);
      await 고름(0, '0900'); same((await 재기(p)).칸, 1, '여는 시간만 고른 뒤 빨간 칸 수'); await 고름(1, '0900'); await 없어짐(p, '둘 다 고른'); await 빈칸(p, '보내기', '#xinfo', '여는 시간과 닫는 시간이 같아요', 2);
      await p.run(() => document.querySelectorAll('#xinfo .dy').forEach((b) => b.click())); await 없어짐(p, '쉬는 날을 고른'); await 빈칸(p, '보내기', '#xinfo', '문을 여는 요일을 하나 이상 골라 주세요', 7);
    }, { 길이: 60000 }],
  ]);
}

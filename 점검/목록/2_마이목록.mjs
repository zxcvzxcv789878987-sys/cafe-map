// 마이와 설정에서 들어간 목록 화면의 모양, 랭킹 보상 창, 피드 달력(B1277, B1278)
import { ok, openCafe, same, settings, wait, 사람 } from '../틀/손.mjs';
const { ME, PAL, SPOT, phone, people } = 사람, D = 864e5;
const 색 = (p, css) => p.run((c) => { const e = document.querySelector(c); return e ? getComputedStyle(e).backgroundColor : '없음 ' + c; }, css);
export default function (add) {
  for (const 모드 of ['light', 'dark']) add('마이 목록 화면 ' + 모드, { phone: phone(ME, SPOT.강남, { store: { 'cafemap.theme': JSON.stringify(모드) } }), seed: (db, now) => people(db, now, ME) }, [
    ['B1278', (모드 === 'dark' ? '어두운 모드' : '밝은 모드') + '에서 앱 정보, 지난 소식, 지도 자료, 내 기록 공개, 사용법, 문의와 제보가 설정과 같은 바탕에 상자로 보임', async (p) => {
      await settings(p); await p.calm(1500); const 바탕 = await 색(p, '#panel'), 높이 = await p.run(() => document.querySelector('#panel .ph.mphc').getBoundingClientRect().height);
      const 상자 = await p.run(() => { const d = document.createElement('div'); d.style.background = 'var(--surface)'; document.body.appendChild(d); const c = getComputedStyle(d).backgroundColor; d.remove(); return c; }); ok(바탕 !== 상자, '설정의 바탕과 상자가 같은 색 ' + 바탕);
      const 본다 = async (이름, css) => {
        await p.sees({ css: '#xinfo.xpage ' + css }); await p.calm(2000);
        for (const c of ['#xinfo.xpage', '#xinfo > .xpghd', '#xinfo > .xbox']) same(await 색(p, c), 바탕, 이름 + '의 바탕 ' + c);
        same(await 색(p, '#xinfo ' + css), 상자, 이름 + '의 상자 색'); same(await p.run(() => document.querySelector('#xinfo > .xpghd').getBoundingClientRect().height - 1 <= 52), true, 이름 + '의 제목 줄 높이');
        const 밖 = await p.run(() => [...document.querySelectorAll('#xinfo > .xbox *')].filter((e) => e.getClientRects().length && e.getBoundingClientRect().right > innerWidth + 1).length); same(밖, 0, 이름 + '에서 화면 오른쪽으로 나간 칸'); await p.look();
      };
      same(Math.round(높이), 52, '설정의 제목 줄 높이');
      await p.tap(/^앱 정보/, { in: '#panel' }); await 본다('앱 정보', '.fbhub > .xrow.xlink');
      await p.tap(/^지난 소식/, { in: '#xinfo' }); await 본다('지난 소식', '.news > .faq'); await p.back1('지도 자료');
      await p.tap(/^지도 자료/, { in: '#xinfo' }); await 본다('지도 자료', '.srcs > .faq'); await p.home();
      await settings(p); await p.tap(/^내 기록 공개/, { in: '#panel' }); await 본다('내 기록 공개', '.pubset > .pubck'); await p.home();
      await p.tap('[data-tab=me]'); await p.tap(/^사용법/, { in: '#panel' }); await 본다('사용법', '.guide > .gsecs'); await p.home();
      await p.tap('[data-tab=me]'); await p.tap(/^문의와 제보/, { in: '#panel' }); await 본다('문의와 제보', '.fbhub > .xrow.xlink');
      await p.tap(/^내 정보 수정 제안/, { in: '#xinfo' }); await p.sees({ css: '#xinfo .xnone' }); await p.calm(1500);
      const r = await p.run(() => { const e = document.querySelector('#xinfo .xnone'), g = document.createRange(); g.selectNodeContents(e); const q = g.getBoundingClientRect(); return { 가운데: Math.round(q.left + q.width / 2 - innerWidth / 2), 위: q.top / innerHeight }; });
      ok(Math.abs(r.가운데) <= 3, '빈 화면의 글이 가로 가운데에서 ' + r.가운데 + 'px 벗어남'); ok(r.위 > .25 && r.위 < .6, '빈 화면의 글이 위아래 가운데쯤이 아님 ' + r.위.toFixed(2)); await p.look();
    }, { 길이: 90000, 전체: 모드 === 'dark' }],
  ]);
  add('랭킹 보상과 프로필', { phone: phone(ME, SPOT.강남), seed: (db, now) => people(db, now, ME, PAL) }, [
    ['B1277', '보상 원두를 누르면 순위 목록은 그대로 있고 가운데 창으로 뜨고, 뒤로 한 번에 창만 닫힘', async (p) => {
      await p.tap('[data-tab=me]'); await p.tap(/^전체 랭킹/, { in: '#panel' }); await p.tap('이번 주', { in: '#xinfo' }); await p.calm(2000); const 자리 = () => p.run(() => Math.round(document.querySelector('#xinfo .rkl').getBoundingClientRect().top)), 전 = await 자리();
      await p.tap({ css: '#xinfo .rkpzb' }); await p.sees('주간 랭킹 보상', { in: '#nbpop' }); await p.calm(1000); same(await 자리(), 전, '순위 목록의 자리');
      const r = await p.rect('#nbpop .xbox'); ok(Math.abs(r.y + r.h / 2 - await p.run('innerHeight') / 2) < 30, '창이 가운데가 아님 ' + JSON.stringify(r)); await p.look();
      await p.back1('이번 주'); ok(!await p.has({ css: '#nbpop' }), '뒤로 갔는데 보상 창이 남음'); ok(await p.has({ css: '#xinfo .rkl' }), '뒤로 한 번에 랭킹까지 닫힘');
      await p.tap({ css: '#xinfo .rkpzb' }); await p.tap('확인', { in: '#nbpop' }); await wait(300); ok(!await p.has({ css: '#nbpop' }), '확인을 눌렀는데 창이 남음'); ok(await p.has({ css: '#xinfo .rkl' }), '확인을 누르니 랭킹까지 닫힘');
    }],
    ['B1278', '프로필의 제목은 프로필이고 이름은 한 번만 보이며, 제목 줄의 더 보기로 신고하기가 나옴', async (p) => {
      await p.home(); await p.tap('[data-tab=me]'); await p.tap(/^전체 랭킹/, { in: '#panel' }); await p.tap('누적', { in: '#xinfo' }); await p.tap('보리', { in: '#xinfo' }); await p.sees({ css: '#xinfo .person' }); await p.calm(2000);
      same(await p.run(() => document.querySelector('#xinfo > .xpghd h2').textContent), '프로필', '제목'); same(await p.run(() => [...document.querySelectorAll('#xinfo h2')].filter((e) => e.textContent === '보리').length), 1, '이름이 보이는 수');
      const r = await p.run(() => { const b = document.querySelector('#xinfo .psmore > button').getBoundingClientRect(), h = document.querySelector('#xinfo > .xpghd').getBoundingClientRect(); return { 안: b.top >= h.top && b.bottom <= h.bottom + 1, 폭: innerWidth - b.right }; }); ok(r.안, '더 보기가 제목 줄 밖에 있음'); ok(r.폭 >= 0 && r.폭 < 20, '더 보기가 오른쪽 끝에서 ' + r.폭 + 'px'); await p.look();
      await p.tap('더 보기', { in: '#xinfo' }); await p.sees('신고하기', { in: '#xinfo' }); await p.look(); await p.run(() => document.querySelector('#xinfo .pshero').click()); await wait(200); ok(!await p.run(() => [...document.querySelectorAll('#xinfo .psmenu button')].some((e) => e.getClientRects().length)), '다른 곳을 눌렀는데 메뉴가 남음');
    }],
  ]);
  add('새해의 피드 달력', { phone: phone(ME, SPOT.강남), seed: (db, now) => { people(db, now, ME); [40, 75].forEach((a, k) => db.set('v2/comm/mypost0' + k, { a: ME.u, n: ME.n, lv: 6, t: now - a * D, x: '자리가 넓어요 ' + k, d: 'exdong', dn: '역삼동', c: 'examplecafe' + k, cn: '예시 카페 ' + k })); } }, [
    ['B1277', '이번 달에 올린 피드가 없으면 달력이 피드가 있는 가장 최근 달부터 보이고, 다음 달 버튼으로 이번 달까지 갈 수 있음', async (p) => {
      await p.tap('[data-tab=me]'); await p.tap('내 피드와 링크', { in: '#panel' }); await p.sees({ css: '.fdcal .fdmo' }); await p.calm(900); const 달 = () => p.run(() => document.querySelector('.fdmo b').textContent);
      same(await 달(), '11월', '처음 보이는 달'); await p.look(); await p.run(() => document.querySelectorAll('.fdmo .ib')[1].click()); same(await 달(), '12월', '다음 달');
    }],
  ]);
  // 마우스를 올린 바탕은 칸 자체가 아니라 그 위에 까는 둥근 칸(::after)이나 둥근 모서리로 나온다
  const 올림 = async (p, css, 이름) => {
    await p.run((s) => [...document.querySelectorAll(s)].find((e) => e.getClientRects().length).scrollIntoView({ block: 'center' }), css); await p.calm(1200);
    const r = await p.run((s) => { const q = [...document.querySelectorAll(s)].find((e) => e.getClientRects().length).getBoundingClientRect(); return [q.left + q.width * .4, q.top + q.height / 2]; }, css);
    await p.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 5, y: 5 }); await p.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: r[0], y: r[1] }); await wait(400);
    const c = await p.run((s) => { const e = [...document.querySelectorAll(s)].find((e) => e.getClientRects().length), a = getComputedStyle(e), b = getComputedStyle(e, '::after'), 없음 = (x) => x === 'rgba(0, 0, 0, 0)'; return { 올라감: e.matches(':hover'), 칸: !없음(a.backgroundColor), 칸둥글기: parseFloat(a.borderTopLeftRadius), 위칸: b.content !== 'none' && !없음(b.backgroundColor), 위칸둥글기: parseFloat(b.borderTopLeftRadius) }; }, css);
    ok(c.올라감, 이름 + '에 마우스가 올라가지 않음'); ok(c.칸 || c.위칸, 이름 + '에 마우스를 올려도 바탕이 그대로임'); ok(!(c.칸 && c.칸둥글기 < 6), 이름 + '의 바탕이 네모남'); ok(!(c.위칸 && c.위칸둥글기 < 6), 이름 + '의 바탕이 네모남');
  };
  add('마우스를 올린 바탕', { phone: phone(ME, SPOT.강남, { o: { phone: 'pc', w: 1280, h: 800 } }), seed: (db, now) => people(db, now, ME, PAL) }, [
    ['B1316', '컴퓨터에서 길찾기 칸, 내 프로필, 부탁 내역, 계정 삭제, 평수, 지난주에 마우스를 올리면 바탕이 둥글게 나옴', async (p) => {
      await openCafe(p); await 올림(p, 'button.obig', '평수'); await p.home(); await p.tap('[data-tab=route]'); await 올림(p, '.rtbox .end.to', '도착지 칸'); await p.home();
      await p.tap('[data-tab=me]'); await 올림(p, 'button.xlvbtn', '내 프로필'); await 올림(p, '.xrow.askrw', '부탁 내역'); await p.tap(/^전체 랭킹/, { in: '#panel' }); await 올림(p, '.rkper button:not(.on)', '지난주'); await p.home(); await settings(p); await 올림(p, '.mbox > .link', '계정 삭제');
    }, { 길이: 90000 }],
  ]);
  add('누르고 돌아온 계정 삭제', { phone: phone(ME, SPOT.강남), seed: (db, now) => people(db, now, ME) }, [
    ['B1316', '폰에서 계정 삭제를 눌렀다가 뒤로 나오면 회색 바탕이 남지 않음', async (p) => {
      await settings(p); await p.run(() => document.querySelector('.mbox > .link').scrollIntoView({ block: 'center' })); await wait(400); await p.tap('계정 삭제', { in: '#panel' }); await p.back1('계정 삭제'); await wait(400); same(await 색(p, '.mbox > .link'), 'rgba(0, 0, 0, 0)', '계정 삭제의 바탕');
    }],
  ]);
}

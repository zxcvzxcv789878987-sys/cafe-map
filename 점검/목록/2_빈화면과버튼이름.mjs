// 빈 화면에는 다음에 할 일이 한 문장으로 나온다(B1355). 버튼과 메뉴 이름은 삭제, 변경, 추가, 수정으로 쓴다(B1357)
import { ok, same, wait, 사람 } from '../틀/손.mjs';
const { ME, PAL, SPOT, phone, people } = 사람;
const 처음 = (db, now, w) => { people(db, now, ME, PAL); db.set('v2/myp/' + ME.u + '/home', { lat: 37.4979, lng: 127.0276, n: '', p: '가온빌라', t: now - 1e6 }); w.inbox = [{ t: now - 6e5, k: 'cmt', ti: '보리 님이 내 글에 댓글을 남겼어요', bo: '창가 자리가 좋아요', id: 'n1' }]; db.set('v2/xp/' + ME.u, { xp: 0, nick: ME.n, nickOk: 1, rv: 5, dv: 2, vote: {}, dong: {}, log: [], ad: 1, mad: 1, adf: 1, adk: Math.floor((Date.parse('2026-12-23T14:00:00+09:00') + 324e5) / 864e5) }); };
const 마이 = async (p) => { await p.tap('[data-tab=me]'); await p.sees('원두 모으는 법', { in: '#panel' }); };
const 버튼 = (p, css) => p.run((c) => [...document.querySelectorAll(c)].filter((b) => b.getClientRects().length).map((b) => b.textContent.trim()).join('/'), css);

export default function (add) {
  add('빈 화면과 버튼 이름', { phone: phone(ME, SPOT.강남, { store: { 'cafemap.shell': 2 } }), seed: 처음 }, [
    ['B1355', '인증한 카페가 없으면 콘센트 인증을 알려 줌', async (p) => {
      await 마이(p); await p.tap({ css: '#panel .xlvbtn' }); await p.sees('콘센트 인증한 카페', { in: '#xinfo' }); await p.sees('카페 카드에서 콘센트를 인증해보세요!', { in: '#xinfo' }); await p.look();
    }],
    ['B1355', '위젯에 넣을 정류장과 역을 찜하지 않았으면 하트를 알려 줌', async (p) => {
      await p.tap('[data-tab=me]'); await p.tap('설정', { in: '#panel' }); await p.tap(/^홈 화면 위젯/, { in: '#panel' }); await p.tap('찜한 정류장과 역에서 고르기', { in: '#panel' }); await p.sees('정류장이나 역의 하트를 눌러 찜해보세요!', { in: '#panel' }); await p.look();
    }],
    ['B1355', '모은 것과 보낸 것이 없는 창마다 다음에 할 일을 알려 줌', async (p) => {
      for (const [줄, 안, 말] of [['문의와 제보', '내 문의', '궁금한 점을 문의해보세요!'], ['문의와 제보', '내 정보 수정 제안', '카페 카드에서 틀린 정보를 알려주세요!'], ['문의와 제보', '내 없는 카페 제보', '지도에 없는 카페를 제보해보세요!']]) {
        await p.tap('[data-tab=me]'); await p.tap(new RegExp('^' + 줄), { in: '#panel' }); await p.sees(줄, { in: '#xinfo' }); if (안) await p.tap(안, { in: '#xinfo' }); await p.sees(말, { in: '#xinfo', ms: 6000 }); await p.look(); await p.home();
      }
      await p.tap('[data-tab=me]'); await p.tap(/^브랜드 도감/, { in: '#panel' }); await p.sees({ css: '#xinfo .dxg .dxc' }); await p.tap(/^전체/, { in: '#xinfo' }); await p.tap('모은 것', { in: '#xinfo' }); await p.sees('콘센트를 인증하고 브랜드를 모아보세요!', { in: '#xinfo' }); await p.look();
    }, { 길이: 60000 }],
    ['B1357', '내 장소의 버튼 이름이 장소 변경과 삭제이고, 삭제한 뒤의 말도 같음', async (p) => {
      await p.tap('#q'); await p.tap('내 장소 편집', { in: '#panel' }); await p.tap('집', { in: '#xinfo' }); same(await 버튼(p, '#xinfo .mypact'), '장소 변경/삭제', '내 장소의 버튼'); await p.look(); await p.tap('삭제', { in: '#xinfo' }); await p.sees('집을 삭제했어요');
    }],
    ['B1357', '받은 알림을 밀면 삭제가 나오고 글자가 잘리지 않음', async (p) => {
      await p.tap('[data-tab=me]'); await p.tap('#nbBell'); await p.sees({ css: '#panel .nbl .frsw' }); const r = await p.rect('#panel .nbl .frsw'); await p.drag(300, r.y + r.h / 2, 150, r.y + r.h / 2, 160); await wait(500);
      const b = await p.run(() => { const e = [...document.querySelectorAll('#panel .nbl .frsa button')].find((x) => x.getClientRects().length && getComputedStyle(x).visibility === 'visible'); return e ? [e.textContent.trim(), e.scrollWidth <= e.clientWidth && e.getBoundingClientRect().height > 0 && getComputedStyle(e).whiteSpace + ' ' + Math.round(e.getBoundingClientRect().width)] : []; });
      same(b[0], '삭제', '알림 줄의 버튼'); ok(b[1], '버튼 글자가 잘림 ' + b); await p.look();
    }],
  ]);
}

// B1373 글, 피드, 댓글 고치기. 댓글, 하트, 받은 원두, 올린 때는 그대로 두고 글자, 사진, 카페만 바뀐다
import { ok, same, wait, openCafe, 사람 } from '../틀/손.mjs';
const { ME, PAL, SPOT, phone, people } = 사람, X = 'v2/xp/' + ME.u, A = 'abcdef01000000000a', B = 'abcdef01000000000b', G = 'abcdef01000000000c', ID = 'mypost000001', DAY = 864e5;
const 까지 = async (f, ms, why) => { for (let k = 0; k < ms / 100; k++) { if (await f()) return; await wait(100); } throw new Error(why); };
const cid = async (p) => { for (let k = 0; k < 60; k++) { const l = p.asked('/share').filter((x) => x.q.c); if (l.length) return l[l.length - 1].q.c; await wait(50); } throw new Error('카페 이름표를 알 수 없음'); };
const 글 = (p) => p.world.db.get('v2/comm/' + ID), 적기 = (p, t, css) => p.run((t, c) => { const e = document.querySelector(c); e.value = t; e.dispatchEvent(new Event('input', { bubbles: true })); }, t, css);
const 지운 = (p) => p.world.asked.filter((x) => x.p === '/pic/del').length, 때 = (p, css) => p.run((c) => document.querySelector(c + ' .cmpa time').textContent, css);
export default function (add) {
  const 씨 = (db, now) => {
    people(db, now, ME, PAL);
    db.set('v2/comm/' + ID, { a: ME.u, n: ME.n, lv: 6, t: now - 3 * 36e5, x: '창가 자리가 넓고 조용해요', d: 'exdong', dn: '역삼동', c: 'excafe1', cn: '예시 카페', p: [A, B] });
    db.set('v2/like/excafe1/' + ID, { aaa1: 1, aaa2: 1 }); db.set('v2/cmt/mycmt0000001', { p: ID, d: 'exdong', a: PAL.u, n: PAL.n, lv: 3, t: now - 36e5, x: '콘센트도 있나요?' });
    db.set(X, { ...db.get(X), xp: 12000, log: [{ t: now - 99e8, a: 7000, r: '로그인' }, { t: now - 3 * 36e5, a: 5000, r: '피드 올리기', c: '예시 카페', k: 'excafe1', u: 'comm/' + ID }], seen: { stk: { [ID]: { i: G, d: '2026-12-20', t: now } } } });
  };
  const 내피드 = async (p) => { p.answer('/pic/del', () => ({ ok: 1 })); await p.tap('[data-tab=me]'); await p.tap('내 피드와 링크', { in: '#panel' }); await p.sees({ css: '.fdcg .d.on' }); await p.calm(900); await p.run(() => document.querySelector('.fdcg .d.on').click()); await p.sees({ css: '#fdview .fdp' }); await p.calm(600); };
  const 고치기 = async (p, css = '#fdview') => { await p.tap({ css: css + ' .psmore .ib' }); await p.sees('수정', { in: css }); await p.calm(400); await p.shot('점검/결과/그림1373/메뉴.jpg'); await p.tap('수정', { in: css }); await p.sees({ css: '.fdw .cmta' }); await p.calm(900); };
  const 저장 = async (p) => { await p.tap('저장', { in: '.cmsheet' }); await p.gone({ css: '.cmsheet' }, { ms: 10000 }); await p.calm(600); };
  add('피드 수정', { phone: phone(ME, SPOT.강남), seed: 씨, 전체: true }, [
    ['B1373', '내 피드의 글자를 고치고 사진을 빼고 마신 날을 바꾸면 그것만 바뀌고, 댓글, 하트, 원두, 올린 때는 그대로이고 수정됨이 보임', async (p) => {
      await 내피드(p); const w = 글(p), xp = p.world.db.get(X).xp; await 고치기(p); await p.shot('점검/결과/그림1373/피드창.jpg');
      same(await p.run(() => [document.querySelector('.fdw .cmta').value, document.querySelectorAll('.fdw .cmth').length, document.querySelectorAll('.fdw .stkbig').length, document.querySelector('.stkday span').textContent].join('|')), '창가 자리가 넓고 조용해요|2|1|12월 20일 일요일', '채워진 창'); await p.look();
      await p.run(() => document.querySelector('.fdw .cmthx').click()); await 적기(p, '창가 자리가 넓고 콘센트도 많아요', '.fdw .cmta'); await p.run(() => { const i = document.querySelector('.stkday input'); i.value = '2026-12-21'; i.dispatchEvent(new Event('change')); }); await 저장(p); await 까지(() => 지운(p) === 1, 4000, '뺀 사진을 지우지 않음');
      const q = 글(p); same([q.x, q.t, q.c, q.a, JSON.stringify(Object.values(q.p)), !!q.ed].join('|'), ['창가 자리가 넓고 콘센트도 많아요', w.t, w.c, w.a, JSON.stringify([B]), true].join('|'), '서버의 글'); same(Object.keys(p.world.db.get('v2/like/excafe1/' + ID)).length + Object.keys(p.world.db.get('v2/cmt')).length, 3, '하트 둘과 댓글 하나');
      same(await 때(p, '#fdview'), '3시간 전 (수정됨)', '때'); ok(await p.has('창가 자리가 넓고 콘센트도 많아요', '#fdview'), '고친 글이 보이지 않음'); same(await p.run(() => document.querySelectorAll('#fdview .fdim').length), 1, '보이는 사진'); await p.look(); await p.shot('점검/결과/그림1373/피드뒤.jpg');
      await 까지(() => p.world.db.get(X).seen.stk[ID].d === '2026-12-21', 9000, '마신 날이 그대로'); same(p.world.db.get(X).seen.stk[ID].i, G, '스티커'); same(p.world.db.get(X).xp, xp, '원두'); same(지운(p), 1, '지운 사진 수');
    }, { 길이: 60000 }],
    ['B1373', '피드를 고치다 나가면 묻고, 바꾼 것이 없으면 묻지 않고 서버에도 적지 않음', async (p) => {
      const 전 = JSON.stringify(글(p)); await 내피드(p); await 고치기(p); await p.tap('저장', { in: '.cmsheet' }); await p.gone({ css: '.cmsheet' }); await wait(700); same(JSON.stringify(글(p)), 전, '바꾸지 않았는데 서버의 글');
      await 고치기(p); await 적기(p, '다른 글', '.fdw .cmta'); await p.back(); await p.sees('수정한 내용을 지우고 나갈까요?'); await p.calm(300); await p.shot('점검/결과/그림1373/나가기.jpg'); await p.look(); await p.tap('나가기'); await p.gone({ css: '.cmsheet' }); same(JSON.stringify(글(p)), 전, '나갔는데 서버의 글');
    }],
    ['B1373', '스티커를 빼고 저장하면 달력에서 빠지고 스티커 사진도 지움', async (p) => {
      const 앞 = 지운(p), 장 = Object.keys(글(p).p).length; await 내피드(p); await 고치기(p); await p.run(() => document.querySelector('.fdw .stkx').click()); ok(await p.has('스티커 만들기', '.fdw'), '다시 만드는 버튼이 없음'); await 저장(p); await 까지(() => 지운(p) === 앞 + 1 && !p.world.db.get(X).seen.stk[ID].i, 9000, '스티커가 남음 ' + JSON.stringify(p.world.db.get(X).seen.stk)); same(Object.keys(글(p).p).length, 장, '피드 사진');
    }],
    ['B1373', '고치기가 실패하면 쓴 것이 창에 남고 알려 줌', async (p) => {
      const 전 = JSON.stringify(글(p)); await 내피드(p); await 고치기(p); await 적기(p, '고친 글이 남아야 해요', '.fdw .cmta'); await p.run(() => { const f = window.fetch; window.fetch = function (u, o) { return o && o.method === 'PATCH' && /v2\/comm/.test(String(u)) ? Promise.resolve(new Response('{}', { status: 401 })) : f.apply(this, arguments); }; });
      await p.tap('저장', { in: '.cmsheet' }); await p.sees('수정하지 못했어요. 잠시 뒤 다시 해 주세요', { ms: 9000 }); await wait(700); same(await p.run(() => document.querySelector('.fdw .cmta').value), '고친 글이 남아야 해요', '창에 남은 글'); same(JSON.stringify(글(p)), 전, '서버의 글'); await p.back(); await p.tap('나가기'); await p.gone({ css: '.cmsheet' }); p.errs.length = 0;
    }],
  ]);
  // 카페를 바꿔 붙이기: 카드에서
  const 카드 = async (p, o = {}) => {
    await openCafe(p); const c = await cid(p), now = p.net.clock.now(), db = p.world.db; await p.home();
    db.set('v2/comm/' + ID, { a: ME.u, n: ME.n, lv: 6, t: now - 2 * DAY, x: '창가 자리가 넓고 조용해요', d: 'exdong', dn: '역삼동', c, cn: '예시 카페' }); db.set('v2/like/' + c + '/' + ID, { aaa1: 1, aaa2: 1 });
    if (o.got) { const w = db.get(X) || {}; db.set(X, { ...w, xp: (w.xp || 0) + 5000, rv: (w.rv || 0) + 1, log: [...Object.values(w.log || {}), { t: now - 2 * DAY, a: 5000, r: '피드 올리기', c: '예시 카페', k: c, u: 'comm/' + ID }] }); }
    await p.go(''); await openCafe(p); await p.drag(188, 440, 188, 60, 160); await p.tap('피드', { in: '.otseg' }); await p.sees({ css: '#panel .fdc' }); await p.calm(700); await p.tap({ css: '#panel .fdc' }); await p.sees({ css: '#fdview .fdp' }); await p.calm(600); return c;
  };
  add('피드의 카페 바꾸기', { phone: phone(ME, SPOT.강남), seed: (db, now) => people(db, now, ME), 전체: true }, [
    ['B1373', '카페를 바꿔도 하트 둘이 남고, 받은 원두는 그대로이며, 지우면 받은 카페의 원두가 빠짐', async (p) => {
      const c = await 카드(p, { got: 1 }), 원두 = p.world.db.get(X).xp; p.answer('/pic/del', () => ({ ok: 1 })); await 고치기(p); await p.tap('카페', { in: '.fdw' }); await p.sees('카페 고르기'); await p.calm(600); await p.shot('점검/결과/그림1373/카페고르기.jpg'); await p.look(); await p.run(() => document.querySelectorAll('#cmpick .cmrow')[3].click()); await p.gone({ css: '#cmpick' }); await 저장(p);
      const q = 글(p); ok(q.c !== c && q.cn && q.lc === c, '카페 ' + JSON.stringify(q)); same(Object.keys(p.world.db.get('v2/like/' + c + '/' + ID)).length, 2, '하트'); same(p.world.db.get(X).xp, 원두, '원두'); ok(!await p.has('창가 자리가 넓고 조용해요', '#fdview'), '옮긴 피드가 앞 카페에 남음');
      await p.home(); await p.tap('[data-tab=me]'); await p.tap('내 피드와 링크', { in: '#panel' }); await p.sees({ css: '.fdcg .d.on' }); await p.calm(900); await p.run(() => document.querySelector('.fdcg .d.on').click()); await p.sees({ css: '#fdview .cmlike' }); await 까지(() => p.run(() => /2/.test(document.querySelector('#fdview .cmlike').textContent)), 5000, '옮긴 피드에 하트 둘이 보이지 않음'); ok(await p.has(q.cn, '#fdview'), '새 카페 이름이 없음');
      await p.tap({ css: '#fdview .cmlike' }); await 까지(() => Object.keys(p.world.db.get('v2/like/' + c + '/' + ID)).length === 3, 5000, '옮긴 피드에 하트가 눌리지 않음');
      await p.run(() => { const b = [...document.querySelectorAll('#fdview .psmenu button')].find((b) => b.textContent === '삭제'); b.click(); b.click(); }); await 까지(() => !글(p), 6000, '글이 남음'); await 까지(() => p.world.db.get(X).xp === 원두 - 5000, 9000, '원두가 빠지지 않음'); const e = Object.values(p.world.db.get(X).log).find((e) => e.r === '삭제한 피드'); same(e.k, c, '원두가 빠진 카페');
    }, { 길이: 90000 }],
  ]);
  // 커뮤니티의 글과 댓글
  const 커뮤 = async (p) => {
    const h = ((p.world.over && p.world.over['index.html']) || await p.net.file('index.html')).toString('utf8'), a = 'COMM_STAGE = (function () {'; same(h.split(a).length, 2, '커뮤니티를 여는 자리'); p.world.files.set('index.html', () => Buffer.from(h.replace(a, 'COMM_STAGE = 2 || (function () {')));
    const 동네 = () => p.asked('/v2/comm.json').map((x) => x.q).filter((q) => q.orderBy === '"d"').pop(); await p.go(''); await p.tap('[data-tab=comm]'); await 까지(() => 동네(), 5000, '동네를 묻지 않음'); const d = JSON.parse(동네().equalTo), now = p.net.clock.now();
    p.world.db.set('v2/comm/' + ID, { a: ME.u, n: ME.n, lv: 3, t: now - 9e6, x: '창가 자리가 넓고 조용해요', d, dn: '역삼동' }); p.world.db.set('v2/comm/hispost00002', { a: PAL.u, n: PAL.n, lv: 3, t: now - 8e6, x: '오늘 2층은 공사 중이에요', d, dn: '역삼동', ed: now - 1e6 });
    p.world.db.set('v2/cmt/mycmt0000001', { p: ID, d, a: ME.u, n: ME.n, lv: 3, t: now - 36e5, x: '콘센트도 있어요' }); p.world.db.set('v2/cmt/hiscmt000002', { p: ID, d, a: PAL.u, n: PAL.n, lv: 3, t: now - 3e6, x: '고마워요' });
    await p.go(''); await p.tap('[data-tab=comm]'); await p.sees('창가 자리가 넓고 조용해요', { in: '#panel', ms: 8000 }); await p.calm(1200);
  };
  add('커뮤니티 글과 댓글 고치기', { phone: phone(ME, SPOT.강남), seed: (db, now) => people(db, now, ME, PAL), 전체: true }, [
    ['B1373', '커뮤니티 글을 고치면 글만 바뀌고 카페를 붙일 수 있으며, 남의 글에는 고치기가 없음', async (p) => {
      await 커뮤(p); const t = 글(p).t; same(await p.run(() => [...document.querySelectorAll('#panel .cmpost .cmact')].filter((e) => /수정/.test(e.textContent)).length), 1, '고치기가 있는 글'); same(await p.run(() => [...document.querySelectorAll('#panel .cmpost time')].filter((e) => /수정됨/.test(e.textContent)).length), 1, '수정됨이 붙은 글'); await p.shot('점검/결과/그림1373/이야기.jpg'); await p.look();
      await p.tap('수정', { in: '#panel' }); await p.sees('글 수정'); await p.calm(900); await p.shot('점검/결과/그림1373/글창.jpg'); await p.look(); await 적기(p, '창가 자리에 콘센트가 있어요', '.cmsheet .cmta'); await p.tap('카페 붙이기', { in: '#cmsheet' }); await p.sees('카페 고르기'); await p.calm(500); await p.run(() => document.querySelectorAll('#cmpick .cmrow')[1].click()); await p.gone({ css: '#cmpick' }); await 저장(p);
      const q = 글(p); ok(q.x === '창가 자리에 콘센트가 있어요' && q.t === t && q.ed && q.c && !q.lc && !q.up, '서버의 글 ' + JSON.stringify(q)); ok(await p.has('창가 자리에 콘센트가 있어요', '#panel'), '고친 글이 안 보임'); await p.shot('점검/결과/그림1373/이야기뒤.jpg');
    }, { 길이: 60000 }],
    ['B1373', '댓글 고치기를 누르면 쓰는 칸에 그 댓글이 들어가고, 저장하면 댓글만 바뀌고 알림을 다시 보내지 않음', async (p) => {
      await 커뮤(p); await p.run(() => [...document.querySelectorAll('#panel .cmpost')].find((e) => /조용해요/.test(e.textContent)).querySelector('.cmcmt').click()); await p.sees('콘센트도 있어요', { in: '.cmtsheet' }); await p.calm(900); await 적기(p, '쓰던 댓글', '.cmtta'); const t = p.world.db.get('v2/cmt/mycmt0000001/t'), n = p.world.asked.filter((x) => /push/.test(x.p)).length;
      await p.tap('수정', { in: '.cmtlist' }); await p.sees('댓글 수정', { in: '.cmtsheet' }); await p.calm(500); await p.shot('점검/결과/그림1373/댓글.jpg'); await p.look(); same(await p.run(() => document.querySelector('.cmtta').value), '콘센트도 있어요', '쓰는 칸');
      await 적기(p, '콘센트는 창가에 있어요', '.cmtta'); await p.tap('저장', { in: '.cmtfoot' }); await 까지(() => p.world.db.get('v2/cmt/mycmt0000001/x') === '콘센트는 창가에 있어요', 5000, '댓글이 안 바뀜'); await p.calm(600);
      const m = p.world.db.get('v2/cmt/mycmt0000001'); ok(m.t === t && m.ed, '때 ' + JSON.stringify(m)); same(await p.run(() => [document.querySelector('.cmtta').value, document.querySelector('.cmtgo').textContent, document.querySelector('.cmtfix').hidden, document.querySelectorAll('.cmtrow').length, [...document.querySelectorAll('.cmtrow time')].filter((e) => /수정됨/.test(e.textContent)).length].join('|')), '쓰던 댓글|올리기|true|2|1', '고친 뒤'); same(p.world.asked.filter((x) => /push/.test(x.p)).length, n, '보낸 알림');
      // 고치다 나가도 쓰던 댓글은 남는다
      await p.tap('수정', { in: '.cmtlist' }); await p.sees('댓글 수정', { in: '.cmtsheet' }); await 적기(p, '고치다 만 말', '.cmtta'); await p.back(); await p.sees('수정한 내용을 지우고 나갈까요?'); await p.calm(900); await p.tap('나가기'); await p.gone({ css: '.cmtta' }); await p.calm(600);
      await p.run(() => [...document.querySelectorAll('#panel .cmpost')].find((e) => /조용해요/.test(e.textContent)).querySelector('.cmcmt').click()); await p.sees('콘센트는 창가에 있어요', { in: '.cmtsheet' }); same(await p.run(() => document.querySelector('.cmtta').value), '쓰던 댓글', '고치다 나온 뒤 다시 연 쓰는 칸'); await p.calm(600); await p.back(); await p.sees('쓰던 글을 지우고 나갈까요?'); await p.calm(900); await p.tap('나가기'); await p.gone({ css: '.cmtta' });
    }, { 길이: 60000 }],
    ['B1373', '신고하면 그때의 글이 신고에 남아, 쓴 사람이 나중에 고쳐도 운영자가 봄', async (p) => {
      await 커뮤(p); await p.run(() => [...document.querySelectorAll('#panel .cmpost')].find((e) => /공사/.test(e.textContent)).querySelector('.psmore .ib').click()); await p.tap('신고하기', { in: '#panel' }); await p.sees('글 신고'); await 적기(p, '사실이 아니에요', '#xinfo textarea'); await p.tap(/신고|보내기/, { in: '#xinfo .two' }); await 까지(() => p.world.db.get('v2/feedback'), 6000, '신고가 가지 않음');
      const f = Object.values(p.world.db.get('v2/feedback'))[0]; same(JSON.stringify(f.q), JSON.stringify({ i: 'comm/hispost00002', x: '오늘 2층은 공사 중이에요' }), '신고한 때의 글');
    }],
    ['B1373', '서버 규칙: 남의 글은 못 고치고, 수정됨을 남기지 않고는 못 고치며, 올린 때와 지어낸 신고 글은 막힘', async (p) => {
      await 커뮤(p); const db = p.world.db, sv = { '.sv': 'timestamp' }, w = (path, v, u) => !db.write(path, v, u, true), c = 'v2/comm/' + ID, m = 'v2/cmt/mycmt0000001';
      same([w(c, { x: '남이 고침', ed: sv }, PAL.u), w(c, { x: '표시 없이' }, ME.u), w(c, { x: '때를 바꿈', ed: sv, t: sv }, ME.u), w(m, { x: '남이 고침', ed: sv }, PAL.u), w(m, { x: '표시 없이' }, ME.u), w(m, { p: 'hispost00002', ed: sv }, ME.u)].join(), 'false,false,false,false,false,false', '막혀야 하는 쓰기');
      ok(w(c, { x: '제대로 고침', ed: sv }, ME.u) && w(m, { x: '제대로 고침', ed: sv }, ME.u), '고치기가 막힘'); ok(!w(c, { ed: null }, ME.u) && !w(m, { ed: null }, ME.u), '수정됨을 지울 수 있음');
      const r = (x) => !db.write('v2/feedback/exampleexample01' + Math.random().toString(36).slice(2, 6), { k: 'etc', m: '[커뮤니티 글 신고] 예시', t: sv, u: PAL.u, q: { i: 'comm/' + ID, x } }, PAL.u); ok(r('제대로 고침') && !r('지어낸 글'), '신고한 때의 글 확인'); db.set('v2/mute/' + ME.u, 1); ok(!w(c, { x: '막힌 사람', ed: sv }, ME.u) && !w(m, { x: '막힌 사람', ed: sv }, ME.u), '글쓰기가 막힌 사람이 고침');
    }],
  ]);
  add('영업시간 제보 고치기', { phone: phone(ME, SPOT.강남), seed: (db, now) => people(db, now, ME), 전체: true }, [
    ['B1373', '보낸 영업시간 제보를 다시 열면 내가 낸 시간과 사진이 채워져 있고, 쉬는 날만 바꿔 보내면 사진은 그대로 남음', async (p) => {
      p.answer('/pic/del', () => ({ ok: 1 })); await openCafe(p); const c = await cid(p), now = p.net.clock.now(), db = p.world.db; await p.home();
      db.set('v2/hrsdec/' + c, { d: 1, h: '0900-2200,'.repeat(6) + 'x', t: now - 9 * DAY, a: now - 9 * DAY }); db.set('v2/hrs/' + c, { [사람.own(db, ME, c)]: { h: '1000-2100,'.repeat(6) + 'x', t: now - 36e5, p: A } });
      const 열기 = async () => { await p.go(''); await openCafe(p); await p.drag(188, 440, 188, 60, 160); await p.tap(/에 닫아요|쉬는 날|에 열어요/, { in: '#panel .obasic' }); await p.tap('시간이 달라요', { in: '#panel' }); await p.sees({ css: '#xinfo .dys' }); await p.calm(900); };
      await 열기(); same(await p.run(() => [[...document.querySelectorAll('#xinfo .hl select')].map((e) => e.value).join(), document.querySelectorAll('#xinfo .dy.on').length, document.querySelectorAll('#xinfo img').length].join('|')), '1000,2100|1|1', '채워진 시간, 쉬는 날, 사진'); await p.look(); await p.shot('점검/결과/그림1373/영업시간.jpg');
      await p.tap({ css: '#xinfo h2' }); await wait(200); ok(!await p.run(() => /hrs\|/.test(localStorage.getItem('cafemap.drafts') || '')), '바꾼 것이 없는데 쓰던 것으로 남음'); await p.tap('토', { in: '#xinfo .dys' }); await p.tap('보내기', { in: '#xinfo' }); await p.sees('영업시간 제보를 보냈어요', { in: '#xinfo', ms: 8000 }); const r = Object.values(db.get('v2/hrs/' + c)); same(r.length, 1, '제보 수'); same([r[0].h, r[0].p].join('|'), '1000-2100,'.repeat(5) + 'x,x|' + A, '고친 제보'); same(지운(p), 0, '지운 사진');
      await 열기(); await p.run(() => document.querySelector('#xinfo .hpicx').click()); await p.tap('보내기', { in: '#xinfo' }); await p.sees('영업시간 제보를 보냈어요', { in: '#xinfo', ms: 8000 }); await 까지(() => 지운(p) === 1, 5000, '뺀 사진을 지우지 않음'); ok(!Object.values(db.get('v2/hrs/' + c))[0].p, '뺀 사진이 제보에 남음');
    }, { 길이: 60000 }],
  ]);
}

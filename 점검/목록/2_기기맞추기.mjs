// B1176 계정의 것인데 기기에만 저장되던 것이 같은 계정의 다른 기기에서도 같은지(사용자 2026-12-27 "네 가지 고치기"). 모두 지어낸 사람과 글이다
import { ok, same, openCafe, search, spotOf, wait, 사람 } from '../틀/손.mjs';
const { ME, PAL, PAL2, SPOT, phone, people } = 사람;
const 둘째 = phone(ME, SPOT.강남), PC = { ...phone(ME, SPOT.강남), phone: 'pc', w: 1366, h: 768 };
const cid = async (p) => { for (let k = 0; k < 40; k++) { const l = p.asked('/share').filter((x) => x.q.c); if (l.length) return l[l.length - 1].q.c; await wait(50); } throw new Error('카페 이름표를 못 찾음'); };
const 되면 = async (f, want, what, ms = 9000) => { const t = Date.now(); let v; while (Date.now() - t < ms) { if ((v = await f()) === want) return; await wait(120); } same(v, want, what); };
const 올림 = async (p) => { await p.drag(188, 440, 188, 60, 160); await p.calm(600); };
const 후기로 = async (p) => { await 올림(p); await p.run(() => document.querySelector('#panel .otseg').scrollIntoView({ block: 'start' })); await p.calm(600); };
const 점 = (p) => p.run('document.querySelector("#tabbar [data-tab=me]").classList.contains("dot")');
const 그림 = (c) => 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="700" height="700"><rect width="700" height="700" fill="' + c + '"/></svg>');
export default function (add) {
  add('신고해서 숨긴 것을 두 기기에서', { phone: phone(ME, SPOT.강남), 전체: true, seed: (db, now) => people(db, now, ME, PAL) }, [
    ['B1176', '폰에서 신고해 숨긴 피드와 올라온 글, 사진이 다른 기기에서도 보이지 않음', async (p, cast) => {
      const U = 'https://www.instagram.com/p/exampleAA01/', N = 'https://blog.naver.com/example_a/100000009';
      p.answer('/share', (q, now, b) => b && b.rep ? { ok: 1 } : { p: q.c ? [{ t: '신고할 글', u: U, b: 'Instagram', d: '20261220', p: 그림('tomato') }] : [] });
      p.answer('/blog', (q) => q.v === 'yt' ? { p: [] } : { p: [{ t: (q.q || '카페') + ' 남는 글', u: N, b: '예시 블로그 가', d: '20261120', p: 그림('teal') }], i: ['teal', 'gold'].map((c) => ({ s: 그림(c), i: 그림(c), u: N, t: '남는 글', b: '예시 블로그 가', w: 700, h: 700 })) });
      const 색 = (q) => q.run('[...new Set([].map.call(document.querySelectorAll("#panel .opc img"),function(e){return (/fill="(\\w+)"/.exec(decodeURIComponent(e.src))||[])[1]}))].sort().join()');
      try {
        await p.go(''); const nm = await openCafe(p), id = await cid(p); p.world.db.set('v2/comm/hid1a', { a: PAL.u, n: '보리', lv: 6, t: p.net.clock.now() - 6e5, x: '창가 자리가 넓어요', d: 'exdong', dn: '역삼동', c: id, cn: nm });
        await p.go(''); await openCafe(p, nm); await 되면(() => 색(p), 'gold,teal,tomato', '신고하기 전 카드 맨 위 사진'); await p.tap({ css: '#panel .opc' }); await p.tap('이 사진 신고'); await p.type('카페 사진이 아니에요', '#xinfo textarea'); await p.tap('보내기', { in: '#xinfo' }); await p.calm(1200); await p.home();
        await openCafe(p, nm); const 남은 = await 색(p); same(남은.split(',').length, 2, '사진을 신고한 뒤 남은 사진 ' + 남은);
        await 후기로(p); await p.sees('신고할 글', { in: '#panel' }); await p.tap('더 보기', { in: '#panel .obrows' }); await p.tap('신고하기', { in: '#panel .psmenu' }); await p.type('광고 글이에요', '#xinfo textarea'); await p.tap('보내기', { in: '#xinfo' }); await p.sees('신고해서 이 글을 숨겼어요'); await p.calm(1200);
        await p.tap('피드', { in: '.otseg' }); await p.sees('창가 자리가 넓어요', { in: '#panel' }); await p.tap(/창가 자리가 넓어요/, { in: '#panel' }); await p.sees({ css: '#fdview' }); await p.tap('더 보기', { in: '#fdview' }); await p.tap('신고하기', { in: '#fdview' }); await p.type('광고 글이에요', '#xinfo textarea'); await p.tap('보내기', { in: '#xinfo' }); await p.sees('신고해서 이 피드를 숨겼어요'); await p.calm(1500);
        const 끝 = (await 색(p)); const c = await cast.phone(둘째); await c.go(''); await wait(1500); await openCafe(c, nm); await wait(1500); same(await 색(c), 끝, '다른 기기의 카드 맨 위 사진'); await 후기로(c); await c.sees(/남는 글/, { in: '#panel' }); ok(!await c.has('신고할 글', '#panel'), '신고한 글이 다른 기기에 보임'); await c.look();
        await c.tap('피드', { in: '.otseg' }); await c.sees('아직 피드가 없어요', { in: '#panel' }); ok(!await c.has('창가 자리가 넓어요', '#panel'), '신고한 피드가 다른 기기에 보임');
      } finally { p.world.answers.delete('/share'); p.world.answers.delete('/blog'); }
    }, { 길이: 90000 }],
  ]);
  add('본 친구 신청을 두 기기에서', { phone: phone(ME, SPOT.강남), 전체: true, seed: (db, now) => { people(db, now, ME, PAL); people(db, now, PAL2); db.set('v2/fan/' + ME.u + '/' + PAL2.u, now - 6e4); db.set('v2/fol/' + PAL2.u + '/' + ME.u, now - 6e4); } }, [
    ['B1176', '폰에서 본 친구 신청의 빨간 점이 컴퓨터에서 또 뜨지 않음', async (p, cast) => {
      const c = await cast.phone(PC); await p.go(''); await c.go(''); await 되면(() => 점(p), true, '보기 전 폰의 빨간 점'); await 되면(() => 점(c), true, '보기 전 컴퓨터의 빨간 점');
      await p.home(); await p.tap('[data-tab=me]'); await p.tap(/^친구 관리/, { in: '#panel' }); await p.tap(/^친구 신청/, { in: '#xinfo' }); await p.sees('받은 신청 1', { in: '#xinfo' }); await 되면(() => 점(p), false, '본 뒤 폰의 빨간 점'); await wait(1500);
      await c.leave(); await wait(3100); await c.enter(); await 되면(() => 점(c), false, '폰에서 본 뒤 켜 둔 컴퓨터의 빨간 점'); await c.go(''); await wait(4000); same(await 점(c), false, '다시 들어온 컴퓨터의 빨간 점'); await c.look();
    }, { 길이: 60000 }],
  ]);
  add('인증을 기다리는 피드를 두 기기에서', { phone: phone(ME, SPOT.강남), 전체: true, seed: (db, now) => people(db, now, ME, PAL) }, [
    ['B1176', '폰에서 피드를 올리고 다른 폰에서 그 카페를 인증해도 피드 원두를 한 번 받음', async (p, cast) => {
      const 센 = () => Object.values((p.world.db.get('v2/xp/' + ME.u) || {}).log || []).filter((e) => /피드 올리기$/.test(e.r)).length;
      await p.go(''); const nm = await openCafe(p); await 올림(p); await p.tap('피드', { in: '.otseg' }); await p.tap('첫 피드 올리기', { in: '#panel' }); await p.sees('원두는 이 카페를 인증하면 받아요'); await p.type('창가 자리가 넓고 조용해요', '.cmta'); await p.tap('올리기', { in: '.fdw' }); await p.gone({ css: '.fdw' }); await wait(2500); await p.sees(/창가 자리가 넓고/, { in: '#panel' }); same(센(), 0, '인증하기 전 피드 원두');
      const c = await cast.phone(둘째); await c.go(''); await wait(1500); await c.move(await spotOf(c, nm), { speed: null }); await openCafe(c, nm); await 올림(c); await c.tap('콘센트 인증하기', { in: '#panel' }); await c.tap('기록 없이 방문 인증', { in: '#osheet' }); await c.tap('인증하기', { in: '#osheet .oshgo, #osheet' }); await 되면(센, 1, '다른 폰에서 인증한 뒤 피드 원두', 15000);
      await p.go(''); await wait(14500); same(센(), 1, '피드를 올린 폰으로 다시 들어온 뒤 피드 원두');
    }, { 길이: 90000 }],
  ]);
  add('승차 알림에서 고른 분을 두 기기에서', { phone: phone(ME, SPOT.강남), 전체: true, seed: (db, now) => people(db, now, ME) }, [
    ['B1176', '폰에서 1분 전으로 바꾼 승차 알림이 다른 기기에서도 1분 전으로 나옴', async (p, cast) => {
      const 종 = async (q) => { await search(q, '강남역', /정류장 번호/); await q.sees('146', { in: '#nsheet' }); await q.tap('승차 알림 받기', { in: '#nsheet', nth: 1 }); await q.sees(/도착 \d+분 전에 알려 드릴게요/, { in: '#nsheet' }); return q.run('/도착 (\\d+)분 전에/.exec(document.querySelector("#nsheet").textContent)[1]'); };
      await p.go(''); same(await 종(p), '2', '처음 고른 분'); await p.tap('바꾸기', { in: '#nsheet' }); await p.tap('1분 줄이기', { in: '#nsheet' }); await p.tap('확인', { in: '#nsheet' }); await p.sees('도착 1분 전에 알려 드릴게요', { in: '#nsheet' }); await wait(1500);
      const c = await cast.phone(둘째); await c.go(''); await wait(1500); same(await 종(c), '1', '다른 기기에서 처음 고른 분'); await c.look();
    }, { 길이: 60000 }],
  ]);
  // B1225(사용자 2026-12-28 "컴퓨터에서 알림함 빨간점있어서 확인했는데 안사라지고 새로고침하니까 그제서야사라짐. 그리고 이건 폰에서 이미 본것으로 알고있어서 고쳐야해")
  const 종점 = (p) => p.run('!!document.querySelector("#nbBell .nbdot")'), 마이로 = async (p) => { await p.home(); await p.tap('[data-tab=me]'); await p.sees({ css: '#nbBell' }); }, 새알림 = (w, now) => { w.inbox = [{ t: now - 6e4, k: 'cmt', ti: '보리 님이 내 글에 댓글을 남겼어요', bo: '창가 자리가 좋아요', id: 'n1' }]; w.inboxSeen = now - 36e5; };
  for (const [기기, 폭] of [['폰', 둘째], ['태블릿', { ...둘째, w: 820, h: 1180 }], ['컴퓨터', PC]]) add('늦게 온 알림함 답, ' + 기기, { phone: 폭, 전체: true, seed: (db, now, w) => { people(db, now, ME, PAL); 새알림(w, now); } }, [
    ['B1225', 기기 + ': 알림함을 보면 앞서 물은 답이 늦게 와도 종의 빨간 점이 다시 생기지 않음', async (p) => {
      let n = 0; const 옛 = p.net.clock.now() - 36e5; p.answer('/push/inbox', async (q, now, b, w) => { if (b && b.seen) w.inboxSeen = now; const r = { ok: 1, l: w.inbox, s: w.inboxSeen }; if (!(b && b.seen) && ++n === 1) { await wait(3000); r.s = 옛; } return r; });
      try {
        await p.go(''); await p.tap('[data-tab=me]', { calm: 0 }); await p.tap('#nbBell', { calm: 0 }); await p.sees('창가 자리가 좋아요', { in: '#panel' }); await p.back(); await p.sees({ css: '#nbBell' }); same(await 종점(p), false, '보고 나온 바로 뒤의 빨간 점'); await p.run(() => { window.__점 = 0; new MutationObserver(() => { if (document.querySelector('#nbBell .nbdot')) window.__점 = 1; }).observe(document.body, { childList: true, subtree: true }); }); await wait(3600); same(await p.run('window.__점'), 0, '앞서 물은 답이 늦게 온 뒤에 생긴 빨간 점');
        await p.tap('[data-tab=want]'); await 마이로(p); same(await 종점(p), false, '다른 탭에 다녀온 뒤의 빨간 점'); await p.look();
      } finally { p.world.answers.delete('/push/inbox'); }
    }, { 길이: 40000 }],
  ]);
  add('알림함을 두 기기에서', { phone: 둘째, 전체: true, seed: (db, now, w) => { people(db, now, ME, PAL); 새알림(w, now); } }, [
    ['B1225', '폰에서 본 알림의 빨간 점이 켜 둔 컴퓨터에서 없어지고, 컴퓨터에서 본 것도 폰에서 없어짐', async (p, cast) => {
      const c = await cast.phone(PC), 본다 = async (q) => { await q.tap('#nbBell'); await q.sees('창가 자리가 좋아요', { in: '#panel' }); await wait(600); }; await p.go(''); await c.go('');
      for (const [한, 다른, 이름] of [[p, c, '컴퓨터'], [c, p, '폰']]) {
        새알림(p.world, p.net.clock.now()); await 한.go(''); await 다른.go(''); await 마이로(다른); await 되면(() => 종점(다른), true, '보기 전 ' + 이름 + '의 빨간 점'); await 다른.leave(); await 마이로(한); await 본다(한); await wait(3100); await 다른.enter(); await 되면(() => 종점(다른), false, '다른 기기에서 본 뒤 돌아온 ' + 이름 + '의 빨간 점', 6000);
      }
    }, { 길이: 60000 }],
  ]);
  add('알림함을 켜 둔 컴퓨터', { phone: 둘째, 전체: true, seed: (db, now, w) => { people(db, now, ME, PAL); 새알림(w, now); } }, [
    ['B1225', '폰에서 본 알림의 빨간 점이 건드리지 않은 컴퓨터에서도 없어지고, 점이 없으면 더 묻지 않음', async (p, cast) => {
      const c = await cast.phone(PC), 본다 = async (q) => { await q.tap('#nbBell'); await q.sees('창가 자리가 좋아요', { in: '#panel' }); await wait(600); };
      await p.go(''); await c.go(''); await 마이로(c); await 되면(() => 종점(c), true, '보기 전 컴퓨터의 빨간 점'); await 마이로(p); await 본다(p); const n = c.asked('/push/inbox').length; await 되면(() => 종점(c), false, '그대로 켜 둔 컴퓨터의 빨간 점', 34000);
      const m = c.asked('/push/inbox').length; ok(m - n <= 2, '알림함을 ' + (m - n) + '번이나 물음'); await wait(33000); same(c.asked('/push/inbox').length, m, '빨간 점이 없는데 또 물은 수'); await c.look();
    }, { 길이: 95000 }],
  ]);
  add('문의 답변을 두 기기에서', { phone: 둘째, 전체: true, seed: (db, now) => { people(db, now, ME, PAL); db.set('v2/feedback/fbx1', { k: 'idea', m: '지도 글씨를 크게 해 주세요', t: now - 3 * 864e5, u: ME.u }); db.set('v2/feedback/fbx2', { k: 'idea', m: '필터를 저장하고 싶어요', t: now - 4 * 864e5, u: ME.u }); } }, [
    ['B1225', '폰에서 본 문의 답변의 빨간 점이 켜 둔 컴퓨터의 마이 탭과 줄에서 없어지고, 반대로도 같음', async (p, cast) => {
      const c = await cast.phone(PC), 답 = (k, x) => p.world.db.set('v2/fbreply/' + k, { m: x, ok: 0, t: p.net.clock.now() - 6e4 }), 줄점 = (q) => q.run('!!document.querySelector("#panel .fbdot")'), 본다 = async (q, 글) => { await 마이로(q); await q.tap(/^문의와 제보/, { in: '#panel' }); await q.tap(/^내 문의/, { in: '#xinfo' }); await q.tap(글, { in: '#xinfo' }); await q.sees('운영자 답변', { in: '#xinfo' }); await 되면(() => 점(q), false, '본 기기의 마이 탭 빨간 점'); };
      for (const [한, 다른, 이름, k, 글] of [[p, c, '컴퓨터', 'fbx1', /지도 글씨를 크게/], [c, p, '폰', 'fbx2', /필터를 저장하고/]]) {
        답(k, '다음에 넣을게요'); await 한.go(''); await 다른.go(''); await 되면(() => 점(다른), true, '보기 전 ' + 이름 + '의 마이 탭 빨간 점'); await 마이로(다른); await 되면(() => 줄점(다른), true, '보기 전 ' + 이름 + '의 문의와 제보 빨간 점'); await 다른.leave(); await 본다(한, 글); await wait(3100); await 다른.enter();
        await 되면(() => 점(다른), false, '다른 기기에서 본 뒤 돌아온 ' + 이름 + '의 마이 탭 빨간 점', 6000); await 되면(() => 줄점(다른), false, '돌아온 ' + 이름 + '의 문의와 제보 빨간 점', 3000); await 다른.look();
      }
    }, { 길이: 90000 }],
  ]);
}

// 위치 공유와 채팅. 사용자가 찾았던 버그를 한 줄씩. 친구가 하는 일은 자료실에 바로 써서 흉내 낸다
import { ok, same, near, route, sharing, chat, appKb, seen, G, wait, 사람 } from '../틀/손.mjs';
const { ME, PAL, PAL2, SPOT, phone, people } = 사람;
const KEY = 'examplekey000001', hour = 36e5;
const open = async (p, chatting) => { await p.tap('.frmapbtn'); await p.sees('위치 공유 중', { in: '#xinfo' }); if (chatting) { await p.tap(/^채팅/, { in: '#xinfo' }); await p.sees({ css: '#xinfo .chls' }); await p.calm(); } };
const lg = (p, k, v) => p.world.db.set('v2/lg/' + G + '/' + k, v);
const now = (p) => p.net.clock.now();
const clock = (t) => { const d = new Date(t + 9 * hour), h = d.getUTCHours(); return (h < 12 ? '오전 ' : '오후 ') + (h % 12 || 12) + ':' + String(d.getUTCMinutes()).padStart(2, '0'); };
export default function (add) {
  add('위치 공유 창', { phone: phone(ME), seed: (db, now) => { people(db, now, ME, PAL, PAL2); sharing(db, now, ME, PAL, { at: [127.0290, 37.4990] }); }, 전체: true }, [
    ['B853', '연장하면 떠 있는 창의 끝나는 시각이 그 자리에서 바뀌고 창이 그대로', async (p) => {
      await open(p); const a = await p.text('#xinfo .frerow'); await p.tap('.frerow', { in: '#xinfo' }); await p.look(); await p.tap('연장하기'); await p.sees('위치 공유 중', { in: '#xinfo', what: '연장하니 위치 공유 창이 닫힘' }); await p.until((a) => document.querySelector('#xinfo .frerow').innerText.replace(/\s+/g, ' ').trim() !== a, 3000, '창의 끝나는 시각이 그대로 ' + a, a); await p.look();
      const b = await p.text('#xinfo .frerow'); lg(p, 'e', p.world.db.get('v2/lg/' + G + '/e') + 2 * hour); await p.until((a) => document.querySelector('#xinfo .frerow').innerText.replace(/\s+/g, ' ').trim() !== a, 8000, '친구가 연장해도 창의 시각이 그대로 ' + b, b);
      lg(p, 'd', { a: 37.3950, o: 127.1112, n: '판교역', u: PAL.u, t: now(p) }); await p.sees('판교역', { in: '#xinfo .frshare, #xinfo', ms: 8000, what: '친구가 약속 장소를 정해도 창에 안 보임' }); await p.look(); lg(p, 'd', null);
    }],
    ['B644 B648', '창이 떠 있어도 친구가 참여하면 6초 안에 창 위로 알림이 보임', async (p) => {
      await open(p); lg(p, 'm/' + PAL2.u, KEY); p.world.db.set('v2/lgc/' + PAL2.u, G); p.world.db.set('v2/lgm/' + PAL2.u + '/' + G, now(p) + hour); await p.sees('들깨 님이 위치 공유에 참여했어요', { ms: 8000 }); ok(await seen(p, '#toast'), '알림이 창 뒤에 깔림'); lg(p, 'm/' + PAL2.u, null); await wait(300);
    }],
    ['B615', '위치 공유 버튼이 지도 버튼들과 겹치지 않음', async (p) => { await p.sees({ css: '.frmapbtn' }); await p.look(); const a = await p.rect('.frmapbtn'), b = await p.rect('#locate'); ok(a.b <= b.y || a.y >= b.b, '내 위치 버튼과 겹침 ' + a.y + '~' + a.b + ', ' + b.y + '~' + b.b); await p.drag(188, 400, 120, 360, 200); await p.calm(1500, 1); same(await p.run('document.querySelectorAll(".frmapbtn").length'), 1, '위치 공유 버튼 수'); await p.look(); }],
    ['B337 B424', '5분 넘게 안 바뀐 친구는 지도에서 회색', async (p) => { p.world.db.set('v2/lgl/' + G + '/' + PAL.u + '/t', now(p) - 6 * 6e4); await p.go(''); await p.sees({ css: '.frmk.old .frme' }, { ms: 24000, what: '오래된 친구 위치가 회색이 아님' });   // 앱에 들어온 뒤 15초는 넣어 둔 위치라 회색으로 하지 않는다
      p.world.db.set('v2/lgl/' + G + '/' + PAL.u + '/t', now(p)); }],
    ['B627', '맡은 기기가 2분 넘게 안 보냈으면 다른 기기에서 보내고 있다고 하지 않음', async (p) => { p.world.db.set('v2/lgl/' + G + '/' + ME.u, { a: 37.4979, o: 127.0276, t: now(p) - 4 * 6e4, d: 'other-device-1' }); await p.go(''); await open(p); await wait(1500); ok(!await p.has(/다른 기기에서/, '#xinfo'), '다른 기기에서 보내고 있다고 나옴'); }],
  ]);
  add('위치 공유 초대', { phone: phone(ME), seed: (db, now) => { people(db, now, ME, PAL); sharing(db, now, PAL, PAL2, { at: [127.0290, 37.4990] }); }, 전체: true }, [
    ['B534', '친구 목록 맨 아래 사람의 점 셋 메뉴가 잘리지 않음', async (p) => { await p.go(''); await p.tap('[data-tab=route]'); await p.tap('위치 공유', { in: '#panel' }); await p.calm(); const n = await p.run('document.querySelectorAll("#xinfo .frkb").length'); ok(n, '점 셋 버튼이 없음'); await p.tap({ css: '#xinfo .frkb' }, { nth: n - 1 }); await p.sees({ css: '.frmenu' }); await p.look(); ok(await seen(p, '.frmenu'), '메뉴가 창에 갇혀 잘림'); await p.home(); }],
    ['B571 B649', '초대장 링크로 들어오면 바텀 시트 하나만 뜨고 참여할 수 있음', async (p) => {
      await p.go('?lj=' + G + '.' + KEY); await p.sees({ css: '.frmapsh .frshp' }, { ms: 8000 }); let m = 0; for (let k = 0; k < 12; k++) { m = Math.max(m, await p.run('document.querySelectorAll("#fral").length')); await wait(300); } same(m, 0, '시트 뒤에 겹친 창 수'); same(await p.run('document.querySelectorAll(".frmapsh").length'), 1, '초대장 시트 수'); await p.look(); await p.tap('수락하기'); await p.sees(/위치 공유에 참여했어요|수락하면 위치 공유에 참여해요/, { ms: 6000 }); await p.look();
    }],
  ]);
  add('위치 공유에 올리는 길', { phone: phone(ME, SPOT.판교, { store: { 'cafemap.rtLast': 'walk', ['cafemap.lgDev.' + ME.u]: { [G]: 1 } } }), seed: (db, now) => { people(db, now, ME, PAL); sharing(db, now, ME, PAL, { at: [127.03, 37.5] }); }, 전체: true }, [
    ['B679 B590 B759 B833', '남긴 길은 바로 친구에게 가고, 지우면 끊겼다 이어져도 없어짐', async (p) => {
      const mine = () => p.world.db.get('v2/lgr/' + G + '/' + ME.u), till = async (f, ms, why) => { const t = Date.now(); while (Date.now() - t < ms) { if (f()) return; await wait(100); } throw new Error(why); };
      await route(p, '강남역', '도보'); await p.tapAt(188, 250); await p.tap('이 길로 가기'); await till(mine, 6000, '남긴 길이 6초가 지나도 그룹에 없음'); await p.sees({ css: '#alfab' }); await p.tap('#alfab'); p.world.slow.set('/v2/lgr', 4000); await p.tap('지우기'); await wait(400); p.world.slow.delete('/v2/lgr'); await till(() => !mine(), 12000, '길을 지웠는데 친구에게 남음');
    }],
  ]);
  add('채팅', { phone: phone(ME), seed: (db, now) => { people(db, now, ME, PAL); sharing(db, now, ME, PAL, { at: [127.0290, 37.4990] }); for (let k = 0; k < 24; k++) chat(db, now - 4e5, k % 3 ? PAL : ME, '앞 이야기 ' + k, k * 1000); }, 전체: true }, [
    ['B841', '채팅 알림으로 새로 들어오면 채팅방이 바로 열림', async (p) => { p.world.slow.set('/v2/lgt', 900); await p.go('?nt=chat&nid=' + G, { fly: false }); await p.sees({ css: '#xinfo .chpg' }, { ms: 9000, what: '채팅방이 열리지 않음' }); ok(!await p.has('아직 주고받은 메시지가 없어요'), '받는 동안 메시지가 없다고 나옴'); p.world.slow.delete('/v2/lgt'); await p.sees('앞 이야기 23', { in: '#xinfo .chls', ms: 6000 }); await p.look(); await p.home(); }],
    ['B753', '시계가 느린 친구의 말이 늦게 와도 보임', async (p) => { await open(p, 1); chat(p.world.db, now(p), PAL, '제때 온 말'); await p.sees('제때 온 말', { in: '#xinfo .chls', ms: 7000 }); chat(p.world.db, now(p) - 8000, PAL, '늦게 온 말'); p.world.db.set('v2/lgs/' + G + '/' + PAL.u, now(p).toString(36) + 'zzzzzz'); await p.sees('늦게 온 말', { in: '#xinfo .chls', ms: 7000 }); await p.look(); }],
    ['B813', '보낸 풍선이 제자리 위로 튀지 않고 앞 풍선을 덮지 않음', async (p) => {
      await open(p, 1); await p.type('여러 줄이 되도록 조금 길게 쓴 말입니다. 풍선이 입력창에서 올라와 제자리에 앉아야 합니다. 한 줄 더 적습니다.', '#xinfo .chin input');
      await p.film('(function(){var L=document.querySelector("#xinfo .chls"),b=document.querySelector("#xinfo .chflb .chb, #xinfo .chflb > *"),r=L.querySelectorAll(".chm"),q=r[r.length-2],c=q&&q.querySelector(".chb")||q;return [L.clientWidth,b?Math.round(b.getBoundingClientRect().top):null,c?Math.round(c.getBoundingClientRect().bottom):null]})()');
      await p.run('(function(){window.__fly=0;new MutationObserver(function(l){l.forEach(function(x){window.__fly+=x.addedNodes.length})}).observe(document.querySelector("#xinfo .chflb"),{childList:true})})()'); await p.tap('보내기', { in: '#xinfo', calm: 0 }); await wait(900); const l = (await p.run('(window.__film.on=0,window.__film.l)')).map((x) => x[1]).filter(Boolean); same(new Set(l.map((x) => x[0])).size, 1, '보내는 동안 채팅 칸 너비의 가짓수'); const f = l.filter((x) => x[1] !== null); ok(await p.run('window.__fly'), '보낸 풍선이 날아가지 않고 바로 나타남'); if (f.length < 3) return void console.log('     B813: 컴퓨터가 느려 0.9초에 ' + l.length + '장면만 찍힘. 튀는지는 못 봄'); const end = await p.run('(function(){var r=document.querySelectorAll("#xinfo .chls .chm"),e=r[r.length-1].querySelector(".chx");return Math.round(e.getBoundingClientRect().top)})()'); ok(Math.min(...f.map((x) => x[1])) >= end - 1.5, '제자리보다 ' + (end - Math.min(...f.map((x) => x[1]))) + 'px 위로 튐'); await p.look();
    }],
    ['B537', '보내기를 서버가 막으면 이유를 알리고 쓴 글이 남음', async (p) => { await open(p, 1); p.world.slow.set('/v2/lgt', 'deny'); await p.type('못 갈 말', '#xinfo .chin input'); await p.tap('보내기', { in: '#xinfo', calm: 0 }); await p.sees(/보내지 못했어요. 위치 공유가 이미 끝났을 수 있어요/, { ms: 6000 }); same(await p.run('document.querySelector("#xinfo .chin input").value'), '못 갈 말', '못 보낸 글이 입력창에 남음'); p.world.slow.delete('/v2/lgt'); p.errs.length = 0; }],
    ['B796 B620', '안드로이드 앱에서 자판이 올라오면 입력창이 자판 바로 위', async (p) => {
      await open(p, 1); await p.run('document.querySelector("#xinfo .chin input").focus({preventScroll:true})'); await appKb(p, 291); let b = await p.rect('#xinfo .chin'); near(812 - 291 - b.b, 8, 3, '자판과 입력창 사이'); await p.sees('앞 이야기 23', { in: '#xinfo .chls' }); await appKb(p, 0); b = await p.rect('#xinfo .chin'); ok(812 - b.b < 40, '자판을 내려도 입력창이 떠 있음 ' + (812 - b.b));
      await p.back1(/나가기/); await p.tap(/^채팅/, { in: '#xinfo' }); await p.run('document.querySelector("#xinfo .chin input").focus({preventScroll:true})'); await appKb(p, 291); await wait(3300); b = await p.rect('#xinfo .chin'); near(812 - 291 - b.b, 8, 3, '닫고 바로 다시 연 채팅의 자판과 입력창 사이'); await appKb(p, 0);
    }],
  ]);
  add('아이폰 채팅', { phone: { ...phone(ME), phone: 'iphone', h: 844, w: 390, inset: [47, 34] }, seed: (db, now) => { people(db, now, ME, PAL); sharing(db, now, ME, PAL, { at: [127.0290, 37.4990] }); for (let k = 0; k < 24; k++) chat(db, now - 4e5, PAL, '앞 이야기 ' + k, k * 1000); }, 전체: true }, [
    ['B562', '아이폰에서 자판이 올라오면 채팅 입력창이 자판 바로 위', async (p) => { await open(p, 1); await p.run('document.querySelector("#xinfo .chin input").focus({preventScroll:true})'); await p.run((h) => { const v = window.visualViewport; Object.defineProperty(v, 'height', { configurable: true, get: () => h }); v.dispatchEvent(new Event('resize')); }, 508); await wait(500); const b = await p.rect('#xinfo .xbox'), c = await p.rect('#xinfo .chin'); ok(b.b > 507, '창과 자판 사이가 빔 ' + b.b); near(508 - c.b, 8, 4, '자판과 입력창 사이'); await p.sees('앞 이야기 23', { in: '#xinfo .chls' }); }],
  ]);
}

// 지도에서 없어진 카페는 찜에도 없다(B1362). 가운데 글의 마지막 줄에 한두 마디만 남지 않는다(B1363). 빈 화면의 안내 글은 어느 화면에서나 같은 자리, 같은 모양(B1364)
import { ok, same, near, openCafe, settings, sharing, wait, 사람 } from '../틀/손.mjs';
const { ME, PAL, SPOT, phone, people } = 사람;
const 처음 = (db, now) => { people(db, now, ME, PAL); db.set('v2/xp/' + ME.u + '/egs', { qmark2: now - 9e5 }); };
// [첫 줄의 높이, 가로 가운데, 글자 크기와 굵기]
const 자리 = (p, css) => p.run((css) => { const e = [...document.querySelectorAll(css)].filter((x) => x.getClientRects().length).pop(); if (!e) return null; const r = document.createRange(); r.selectNodeContents(e); const q = r.getClientRects()[0], b = { top: q.top, height: q.height, left: r.getBoundingClientRect().left, width: r.getBoundingClientRect().width }, c = getComputedStyle(e); return [b.top + b.height / 2, b.left + b.width / 2, c.fontSize + ' ' + c.fontWeight]; }, css);
const 마이 = async (p, 줄, 안) => { await p.home(); await p.tap('[data-tab=me]'); await p.tap(new RegExp('^' + 줄), { in: '#panel' }); await p.calm(1000); if (안) { await p.tap(new RegExp('^' + 안), { in: '#xinfo' }); await p.calm(1000); } };
export default function (add) {
  add('지도에서 없어진 카페의 찜', { phone: phone(ME, SPOT.강남, { store: { 'cafemap.want': { exgone0000: 1 }, 'cafemap.wantinfo': { exgone0000: ['문 닫은 예시 카페', '서울 강남구 역삼동', 37.5, 127.03] } } }), seed: (db, now) => { 처음(db, now); db.set('v2/want/' + ME.u + '/exgone0000', true); } }, [
    ['B1362', '지도에서 없어진 카페는 찜 탭에 없고 찜 수에도 세지 않음', async (p) => {
      await openCafe(p); await p.tap('#panel .oact.ohw'); await p.calm(1200); await p.home(); await p.tap('[data-tab=want]'); await p.sees({ css: '#panel .mcrow' }); await wait(1500);
      ok(!await p.has('문 닫은 예시 카페', '#panel'), '지도에 없는 카페가 찜 탭에 있음'); same(await p.run(() => document.querySelectorAll('#panel .mcrow').length), 1, '찜 탭의 줄'); await p.sees('찜 1', { in: '#panel' }); await p.look();
    }],
  ]);
  add('채팅 알림 안내의 줄', { phone: phone(ME, SPOT.강남, { store: { 'cafemap.shell': 2, 'cafemap.push': { inv: 1, join: 1, chat: 1 } } }), seed: (db, now) => { 처음(db, now); sharing(db, now, ME, PAL, { at: [127.0290, 37.4990] }); } }, [
    ['B1363', '채팅 알림을 크게 받을지 묻는 창의 글이 두 줄로 고르게 나뉨', async (p) => {
      await p.tap('.frmapbtn'); await p.sees('위치 공유 중', { in: '#xinfo' }); await p.calm(); await p.tap(/^채팅/, { in: '#xinfo' }); await p.sees('채팅 알림을 크게 받을까요?', { in: '#fral' }); await p.calm();
      const w = await p.run(() => { const r = document.createRange(), L = {}; r.selectNodeContents(document.querySelector('#fral .xexp')); for (const q of r.getClientRects()) { const k = Math.round(q.bottom / 6), m = L[k] = L[k] || [q.left, q.right]; m[0] = Math.min(m[0], q.left); m[1] = Math.max(m[1], q.right); } return Object.keys(L).map(Number).sort((a, b) => a - b).map((k) => Math.round(L[k][1] - L[k][0])); });
      same(w.length, 2, '글의 줄 수 ' + w); ok(w[1] > w[0] * .5, '마지막 줄이 짧음 ' + w); await p.look();
    }],
  ]);
  add('제보 창의 말풍선', { phone: phone(ME, SPOT.강남), seed: 처음, 전체: true }, [
    ['B1363', '영업시간 제보와 정보 수정 제안의 말풍선에서 원두 문장이 한 줄에 보임', async (p) => {
      const 줄 = async (n) => { await p.sees({ css: '#xinfo .gbub .ks' }); await p.calm(900); const r = await p.run(() => { const g = document.createRange(); g.selectNodeContents(document.querySelector('#xinfo .gbub .ks')); const s = new Set(); for (const q of g.getClientRects()) s.add(Math.round((q.top + q.bottom) / 12)); return s.size; }); same(r, 1, n + '의 원두 문장이 나뉜 줄 수'); await p.look(); await p.shot('점검/결과/그림1363/' + n + '.jpg'); };
      await openCafe(p); let l = []; for (let k = 0; k < 60 && !l.length; k++) { l = p.asked('/share').filter((x) => x.q.c); await wait(50); } const id = l[l.length - 1].q.c, t = p.net.clock.now() - 9 * 864e5; await p.home(); p.world.db.set('v2/hrsdec/' + id, { d: 1, h: '0900-2200,'.repeat(6) + 'x', t, a: t });
      await p.go(''); await openCafe(p); await p.drag(188, 440, 188, 60, 160); await p.tap('매장 정보', { in: '.otseg' }); await p.tap({ css: '#panel .ofix' }); await p.tap('그 밖에 틀린 정보', { in: '#xinfo' }); await 줄('정보 수정 제안'); await p.back(); await p.gone({ css: '#xinfo' });
      await p.tap(/에 닫아요|쉬는 날|에 열어요/, { in: '#panel .obasic' }); await p.tap('시간이 달라요', { in: '#panel' }); await 줄('영업시간 제보');
    }, { 길이: 60000 }],
  ]);
  add('도감의 긴 브랜드 이름', { phone: phone(ME, SPOT.강남), seed: 처음 }, [
    ['B1363', '브랜드 도감에서 띄어쓰기 없는 긴 이름의 마지막 글자만 아랫줄에 남지 않고, 두 줄을 넘어 잘리지 않음', async (p) => {
      await 마이(p, '브랜드 도감'); await p.sees({ css: '#xinfo .dxg .dxc' }); await p.calm(800);
      const r = await p.run(() => { const 짧음 = [], 잘림 = []; let n = 0; for (const e of document.querySelectorAll('#xinfo .dxc .nm')) { const g = document.createRange(), L = {}; g.selectNodeContents(e); for (const q of g.getClientRects()) { const k = Math.round((q.top + q.bottom) / 16), m = L[k] = L[k] || [q.left, q.right]; m[0] = Math.min(m[0], q.left); m[1] = Math.max(m[1], q.right); } const w = Object.keys(L).map(Number).sort((a, b) => a - b).map((k) => L[k][1] - L[k][0]); n++; if (w.length > 1 && w[w.length - 1] < 16) 짧음.push(e.textContent); if (e.scrollHeight > e.clientHeight + 2) 잘림.push(e.textContent); } return { n, 짧음: 짧음.join(), 잘림: 잘림.join() }; });
      ok(r.n > 100, '도감의 칸이 적음 ' + r.n); same(r.짧음, '', '마지막 글자만 아랫줄에 남은 이름'); same(r.잘림, '', '잘린 이름');
    }],
  ]);
  add('빈 화면의 안내 글', { phone: phone(ME, SPOT.강남, { store: { 'cafemap.shell': 2 } }), seed: 처음, 전체: true }, [
    ['B1364', '빈 화면의 안내 글이 어느 화면에서나 같은 높이, 가운데, 같은 크기', async (p) => {
      const 본 = {}, 적기 = async (n, css) => { await p.sees({ css }); await p.calm(1200); 본[n] = await 자리(p, css); await p.look(); };
      await 마이(p, '문의와 제보', '내 문의'); await 적기('내 문의', '#xinfo .xnone'); await 마이(p, '부탁 내역'); await 적기('부탁 내역', '#xinfo .askpe'); const 줄 = await p.run(() => { const r = document.createRange(); r.selectNodeContents(document.querySelectorAll('#xinfo .askpe .ks')[1]); const L = {}; for (const q of r.getClientRects()) { const k = Math.round(q.bottom / 8); L[k] = (L[k] || 0) + q.width; } return Object.keys(L).map(Number).sort((a, b) => a - b).map((k) => Math.round(L[k])); }); ok(줄[줄.length - 1] > Math.max(...줄) * .5, '부탁 내역의 마지막 줄이 짧음 ' + 줄);
      await 마이(p, '브랜드 도감'); await p.tap(/^전체/, { in: '#xinfo' }); await p.tap('모은 것', { in: '#xinfo' }); await 적기('브랜드 도감', '#xinfo .dxg .xnone');
      await p.home(); await p.tap('[data-tab=me]'); await p.tap('#nbBell'); await 적기('알림', '#panel .nbl > .xnone'); await p.home(); await p.tap('[data-tab=want]'); await 적기('찜', '#panel .mycafe > .empty b');
      await p.home(); await settings(p); await p.tap(/^홈 화면 위젯/, { in: '#panel' }); await p.tap('찜한 정류장과 역에서 고르기', { in: '#panel' }); await 적기('위젯', '#panel .scroll > .xnone');
      await p.home(); await p.tap('[data-tab=me]'); await p.tap({ css: '#panel .xlvbtn' }); await p.sees('콘센트 인증한 카페', { in: '#xinfo' }); await 적기('콘센트 인증한 카페', '#xinfo .xnone'); await p.home();
      for (const n in 본) { near(본[n][0], 본['내 문의'][0], 1, n + '의 글 높이'); near(본[n][1], 187.5, 2, n + '의 글 가로 가운데'); same(본[n][2], '15px 400', n + '의 글자'); }
    }, { 길이: 90000 }],
    ['B1364', '이 화면에 주차장이 없을 때 글이 보이는 목록의 가운데쯤에 있음', async (p) => {
      await openCafe(p); await p.home(); await p.run(() => cafeMap.jumpTo({ zoom: 19.5 })); await p.calm(2000); await p.tap('#count'); await p.calm(1500); await p.tap({ css: '#panel .hkindb' }); await p.tap('주차장', { in: '#omenu' }); await p.sees({ css: '#panel .empty b' }); await p.calm(1200);
      const a = await 자리(p, '#panel .empty b'), h = await p.rect('#panel .hkindb'), 비 = (a[0] - h.b) / (812 - h.b); ok(비 > .25 && 비 < .45, '보이는 빈 자리에서의 비율 ' + 비.toFixed(2)); near(a[1], 187.5, 2, '가로 가운데'); same(a[2], '15px 400', '글자'); await p.look();
    }, { 길이: 60000 }],
  ]);
}

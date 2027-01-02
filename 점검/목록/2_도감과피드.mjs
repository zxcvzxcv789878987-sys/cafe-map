// 사용자가 2026-12-23 밤에 말한 마이 쪽 고침 둘(B961, B963)
import { readFileSync } from 'node:fs';
import { ok, same, near, wait, openCafe, 사람 } from '../틀/손.mjs';
const { ME, SPOT, phone, people } = 사람, X = 'v2/xp/' + ME.u;
export default function (add) {
  const 도감 = (db, now) => { people(db, now, ME); const br = {}; ['스타벅스', '투썸플레이스', '이디야커피'].forEach((b, k) => { br[b] = now - (k + 3) * 864e5; }); db.set(X, { ...db.get(X), br }); };
  for (const [nm, o, bar] of [['안드로이드', { bars: [24, 48] }, 48], ['아이폰', { phone: 'iphone', inset: [47, 34] }, 34]]) add('마이의 브랜드 도감 ' + nm, { phone: { ...phone(ME, SPOT.강남), ...o }, seed: 도감, 전체: true }, [
    ['B961', nm + '에서 브랜드 도감의 종이가 화면 끝까지 가고, 맨 아래 칸은 폰 아래 바 위에서 끝남', async (p) => {
      await p.tap('[data-tab=me]'); await p.tap('브랜드 도감', { in: '#panel' }); await p.sees({ css: '.dxpaper .dxc' }); await p.calm(1200);
      const r = await p.run('(function(){var b=function(e){return e.getBoundingClientRect()},g=document.querySelector(".dxg");g.scrollTop=g.scrollHeight;var c=g.querySelectorAll(".dxc");return {H:innerHeight,종이:b(document.querySelector(".dxpaper")).bottom,칸:b(c[c.length-1]).bottom}})()');
      near(r.종이, r.H, 1, '종이의 아래 끝'); ok(r.칸 <= r.H - bar && r.칸 > r.H - bar - 40, '끝까지 내렸을 때 맨 아래 칸이 바에 깔리거나 너무 위에 있음 ' + JSON.stringify(r)); await p.look();
    }],
  ]);
  const 링크 = (db, now) => { people(db, now, ME); const log = []; for (let k = 0; k < 6; k++) log.push({ t: now - (k + 1) * 864e5, a: 5000, r: '링크 올리기', u: 'https://blog.naver.com/example_z/10000000' + k, k: 'examplecafe' + (k % 3) }); db.set(X, { ...db.get(X), log }); for (let k = 0; k < 2; k++) db.set('v2/comm/examplepost0' + k, { a: ME.u, n: ME.n, c: 'examplecafe0', cn: '예시 카페', d: '1165010100', x: '예시로 쓴 피드 ' + k, t: now - (k + 1) * 864e5, k: 'rv' }); };
  add('마이의 내 피드와 링크', { phone: phone(ME, SPOT.강남), seed: 링크, 전체: true }, [
    ['B963', '피드와 링크의 숫자가 같이 나오고, 옛 링크의 제목이 늦어도 숫자는 기다리지 않음', async (p) => {
      let old = 0; p.answer('/share', async (q, now, b) => { if (b && b.mine) return { p: [{ c: 'examplecafe0', u: 'https://blog.naver.com/example_z/100000099', t: '서버에 있는 글', b: '예시 블로그', d: '20261222' }] }; if (q.c) { old++; await wait(4000); } return { p: [] }; });
      await p.tap('[data-tab=me]'); await p.run('(function(){window.__n=[];var t0=performance.now(),f=function(){var b=document.querySelectorAll(".askseg button");if(b.length){var s=b[0].textContent+"|"+b[1].textContent,l=window.__n[window.__n.length-1];if(!l||l[1]!==s)window.__n.push([Math.round(performance.now()-t0),s])}requestAnimationFrame(f)};f()})()');
      await p.tap('내 피드와 링크', { in: '#panel' }); await p.until('window.__n.length&&/\\d.*\\|.*\\d/.test(window.__n[window.__n.length-1][1])', 3000, '두 숫자가 3초 안에 나오지 않음'); const l = await p.run('window.__n');
      ok(old > 0, '옛 링크의 제목을 묻지 않아 재지 못함'); same(l.filter((a) => /\d/.test(a[1].split('|')[0]) !== /\d/.test(a[1].split('|')[1])).length, 0, '숫자가 한쪽에만 나온 때 ' + JSON.stringify(l)); same(l[l.length - 1][1], '피드 2|링크 7', '나온 숫자');
      await p.tap('링크', { in: '.askseg' }); await wait(4500); same(await p.run('document.querySelectorAll(".myln").length'), 7, '링크 줄 수'); same(await p.run('document.querySelectorAll(".askseg button")[1].textContent'), '링크 7', '다 받은 뒤의 숫자'); await p.look();
    }, { 길이: 40000 }],
  ]);
  add('마이의 링크 사진과 숫자', { phone: phone(ME, SPOT.강남), seed: 링크 }, [
    ['B1263', '처음 들어간 내 피드와 링크도 창과 숫자가 같이 뜨고, 링크 사진은 부르는 사이트를 알리지 않고 받음', async (p) => {
      let 늦게 = 0; const 사진 = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"><path d="M0 0h9v9H0z"/></svg>');
      p.answer('/share', async (q, now, b) => { if (늦게) await wait(2500); return b && b.mine ? { p: [{ c: 'examplecafe0', u: 'https://blog.naver.com/example_z/100000099', t: '서버에 있는 글', b: '예시 블로그', d: '20261222', p: 사진 }] } : { p: [] }; });
      const 숫자 = () => p.run(() => { [...document.querySelectorAll('#panel .xrow')].find((b) => b.textContent.includes('내 피드와 링크')).click(); return [...document.querySelectorAll('.askseg button')].map((b) => b.textContent).join('|'); });
      await p.tap('[data-tab=me]'); await p.until('(JSON.parse(localStorage.getItem("cafemap.mypn")||"0")||{}).ln===7', 8000, '마이에 들어와도 미리 세지 않음'); 늦게 = 1;
      same(await 숫자(), '피드 2|링크 7', '창이 뜬 그 순간의 숫자'); await p.tap('링크', { in: '.askseg' }); await p.until('document.querySelectorAll(".myln").length===7', 9000, '링크 줄');
      await p.until('(document.querySelector(".myln .mypph img") || {}).naturalWidth > 0', 5000, '링크 사진');   // 사진은 줄이 그려진 뒤에 온다. 기다리지 않고 읽으면 빠를 때만 통과한다
      same(await p.run(() => { const i = document.querySelector('.myln .mypph img'); return i ? i.referrerPolicy + ',' + (i.naturalWidth > 0) + ',' + Math.round(i.getBoundingClientRect().width) : '없음'; }), 'no-referrer,true,72', '링크 사진'); await p.look();
    }, { 길이: 30000 }],
  ]);
  // B962(사용자 2026-12-24 "B안으로") 빨간 점을 보고 들어가면 무엇이 새것인지 바로 보인다
  const D1 = 864e5, 새것 = (db, now) => { people(db, now, ME); const br = {}; ['스타벅스', '투썸플레이스', '컴포즈커피'].forEach((b, k) => { br[b] = now - (k + 3) * D1; }); br['아틀리에빈'] = now - 6e5; br['메가MGC커피'] = now - 7e5; const egg = { drag: now - 20 * D1, metap: now - 15 * D1, corner: now - 12 * D1, hour: now - 9 * D1, offroute: now - 8 * D1, news: now - 7 * D1, corner2: now - 6 * D1, metap2: now - 5 * D1, idle: now - 7e5 }; db.set(X, { ...db.get(X), br, egg, ega: { ...egg }, egs: { drag: now - 19 * D1 }, seen: { dex: now - D1, egv: now - D1 } }); };
  const 보임 = (nm) => '(function(){var g=document.querySelector(".dxg"),q=g.getBoundingClientRect();return [].some.call(g.querySelectorAll(".dxc.dxlook"),function(c){var r=c.getBoundingClientRect();return c.querySelector(".new")&&c.querySelector(".nm").textContent==="' + nm + '"&&r.top>=q.top-1&&r.bottom<=q.bottom+1})})()', 탭 = '(function(){var t=document.querySelector(".dxtabs [aria-pressed=true]");return t&&t.dataset.k})()', 점 = '[].map.call(document.querySelectorAll(".dxtabs .fbdot"),function(e){return e.parentNode.dataset.k}).join()';
  add('마이의 빨간 점', { phone: phone(ME, SPOT.강남), seed: 새것, 전체: true }, [
    ['B962', '빨간 점을 보고 도감에 들어가면 새로 모은 브랜드의 칸까지 내려가고, 다른 탭의 새것은 그 탭의 빨간 점으로 알림', async (p) => {
      await p.tap('[data-tab=me]'); await p.sees({ css: '#panel .dxdot' }); await p.tap('브랜드 도감', { in: '#panel' }); await p.sees({ css: '.dxpaper .dxc' }); await p.until(보임('아틀리에빈'), 4000, '가장 새로 모은 브랜드의 칸이 화면에 안 나옴'); await p.calm(1500); same(await p.run(탭), 'P', '열린 탭'); same(await p.run(점), 'L', '빨간 점이 있는 탭'); await p.look(); await p.tap('아틀리에빈', { in: '.dxg' }); await p.calm(1500); await p.back(); await p.sees({ css: '.dxpaper .dxc' }); await p.calm(800); same(await p.run(점), 'L', '브랜드를 보고 돌아온 뒤 빨간 점이 있는 탭');
      await p.tap('저가커피', { in: '.dxtabs' }); await p.until(보임('메가MGC커피'), 3000, '저가커피의 새 칸이 화면에 안 나옴'); await p.calm(1000); same(await p.run(점), '', '누른 뒤에 남은 빨간 점'); await p.look();
      await p.tap('컴포즈커피', { in: '.dxg' }); await p.calm(1500); await p.back(); await p.sees({ css: '.dxpaper .dxc' }); await p.calm(1000); same(await p.run(탭), 'L', '브랜드를 보고 돌아온 탭'); await p.home();
      await p.tap('[data-tab=me]'); ok(!await p.has({ css: '#panel .dxdot' }), '보고 나왔는데 마이의 빨간 점이 남음'); await p.tap('브랜드 도감', { in: '#panel' }); await p.sees({ css: '.dxpaper .dxc' }); await p.calm(1200); same(await p.run('document.querySelectorAll(".dxg .new").length'), 0, '다시 들어갔을 때의 NEW'); await p.home();
    }, { 길이: 45000 }],
  ]);
  add('마이의 새로 찾은 알', { phone: { ...phone(ME, SPOT.강남), h: 640 }, seed: 새것, 전체: true }, [
    ['B962', '이스터 에그에 들어가면 새로 찾은 알이 있는 쪽이 열리고 그 알에만 NEW가 붙음', async (p) => {
      await p.tap('[data-tab=me]'); await p.until('document.querySelector("#panel .egdot")', 4000, '이스터 에그 줄에 빨간 점이 없음'); await p.run('document.querySelector("#panel .egdot").closest(".xrow").scrollIntoView({block:"center"})'); await p.calm(1000); await p.tap('이스터 에그', { in: '#panel' }); await p.sees({ css: '.egslot' }); await p.calm(1500); same(await p.run('document.querySelectorAll(".egslot .new").length'), 1, 'NEW가 붙은 알'); ok(await p.run('[].some.call(document.querySelectorAll("#xinfo span"),function(e){return /^- [2-9] -$/.test(e.textContent)})'), '새 알이 뒤쪽에 있게 만든 예시인데 첫 쪽이 열림'); await p.look();
    }],
  ]);
  // B1250 음료 스티커와 피드 달력. 사진은 예시/커피.jpg(위키미디어 공용의 카푸치노 사진, CC0)
  const 붙이기 = (p, b) => p.run((b) => { const a = Uint8Array.from(atob(b), (c) => c.charCodeAt(0)), d = new DataTransfer(); d.items.add(new File([a], 'a.jpg', { type: 'image/jpeg' })); const i = document.querySelector('.fdw input[type=file]'); i.files = d.files; i.dispatchEvent(new Event('change')); }, b);
  const 사진 = () => readFileSync(new URL('../예시/커피.jpg', import.meta.url)).toString('base64');
  const 벽 = (p) => p.run(() => { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 400; c.height = 500; x.fillStyle = '#c9b79c'; x.fillRect(0, 0, 400, 500); return c.toDataURL('image/jpeg').split(',')[1]; });
  const 올리기창 = async (p) => { await openCafe(p); await p.drag(188, 440, 188, 60, 160); await p.tap('피드', { in: '.otseg' }); await p.tap('첫 피드 올리기', { in: '#panel' }); await p.sees({ css: '.stkday' }); };
  add('음료 스티커', { phone: phone(ME, SPOT.강남), seed: (db, now) => people(db, now, ME), 전체: true }, [
    ['B1250', '음료 사진을 붙이면 배경 없는 스티커가 나오고, 꾸미기에서 뒤로 가면 올리기 창에 남고, 올리면 스티커 사진과 마신 날이 계정에 남음', async (p) => {
      let n = 0; p.answer('/pic', () => ({ ok: 1, id: 'abcdef01' + String(++n).padStart(10, '0') })); await 올리기창(p); await 붙이기(p, 사진());
      await p.until('document.querySelector(".stkbig")', 30000, '스티커가 만들어지지 않음'); await p.calm(1500);
      const r = await p.run(() => { const c = document.querySelector('.stkbig'), x = c.getContext('2d'), a = (i, j) => x.getImageData(c.width * i, c.height * j, 1, 1).data[3]; return { 모서리: [a(.01, .01), a(.98, .01), a(.01, .98), a(.98, .98)], 가운데: a(.5, .5), 비: c.height / c.width }; });
      same(r.모서리.join(), '0,0,0,0', '스티커의 네 모서리에 배경이 남음'); same(r.가운데, 255, '음료 가운데가 비어 있음'); ok(r.비 > 1.1 && r.비 < 1.6, '오린 모양이 컵이 아님 ' + r.비);
      await p.tap('꾸미기', { in: '.stkp' }); await p.sees({ css: '.stkw .stktr button' }); await p.calm(600); await p.back1('피드 올리기'); await p.sees({ css: '.stkbig' });
      await p.tap('꾸미기', { in: '.stkp' }); await p.calm(600); await p.run(() => document.querySelector('.stktr button').click()); await wait(400); await p.tap('완료', { in: '.stkw' }); await wait(500);
      await p.run(() => { const i = document.querySelector('.stkday input'); i.value = '2026-12-20'; i.dispatchEvent(new Event('change')); }); same(await p.text('.stkday span'), '12월 20일 일요일', '고른 날');
      await p.type('창가 자리가 넓고 조용해요', '.cmta'); await p.tap('올리기', { in: '.fdw' }); await p.gone({ css: '.fdw' }, { ms: 10000 }); for (let k = 0; k < 100 && !(((p.world.db.get('v2/xp/' + ME.u) || {}).seen || {}).stk); k++) await wait(100); await wait(500);
      const post = Object.keys(p.world.db.get('v2/comm') || {})[0], s = ((p.world.db.get('v2/xp/' + ME.u) || {}).seen || {}).stk || {}; ok(post && s[post], '계정에 스티커가 없음 ' + JSON.stringify(s)); same(s[post].d, '2026-12-20', '마신 날'); ok(/^abcdef01/.test(s[post].i), '스티커 사진 번호'); ok(p.world.db.get('v2/comm/' + post + '/p/0') !== s[post].i, '피드 사진 자리에 스티커가 들어감');
    }, { 길이: 60000 }],
  ]);
  add('스티커 글자와 자판', { phone: phone(ME, SPOT.강남), seed: (db, now) => people(db, now, ME), 전체: true }, [
    ['B1387', '스티커에 넣을 글자의 마지막 글자가 끝나지 않은 채 자판의 완료를 눌러도 자판이 내려가고 글자가 남음', async (p) => {
      await 올리기창(p); await 붙이기(p, 사진()); await p.until('document.querySelector(".stkbig")', 30000, '스티커가 만들어지지 않음'); await p.calm(1500); await p.tap('꾸미기', { in: '.stkp' }); await p.calm(600); await p.tap('글자', { in: '.stkw' }); await p.tap('.stktr input');
      await p.cdp('Input.insertText', { text: '창가자' }); await p.cdp('Input.imeSetComposition', { text: '리', selectionStart: 1, selectionEnd: 1 }); await wait(300); for (const type of ['rawKeyDown', 'char', 'keyUp']) await p.cdp('Input.dispatchKeyEvent', { type, key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: type === 'char' ? '\r' : undefined });
      await wait(500); same(await p.run('document.activeElement === document.querySelector(".stktr input")'), false, '완료를 누른 뒤에도 글 칸이 잡혀 있음'); same(await p.run('document.querySelector(".stktr input").value'), '창가자리', '남은 글자');
    }, { 길이: 60000 }],
  ]);
  add('스티커 모으기 안내', { phone: phone(ME, SPOT.강남), seed: (db, now) => people(db, now, ME) }, [
    ['B1261', '카드 피드 칸의 스티커 모으기 버튼이 안내 창을 열고, 뒤로 가면 카드에 남고, 피드 올리기를 누르면 올리기 창이 뜸', async (p) => {
      await openCafe(p); await p.drag(188, 440, 188, 60, 160); await p.tap('피드', { in: '.otseg' }); await p.sees('첫 피드 올리기', { in: '#panel' }); await p.tap({ css: '#panel .fdhow' }); await p.sees('스티커 모으기', { in: '#xinfo' });
      same(await p.run('document.querySelectorAll("#xinfo .stp svg").length'), 3, '안내 그림'); await p.calm(700); await p.look(); await p.back1('첫 피드 올리기'); await p.gone({ css: '#xinfo' });
      await p.tap({ css: '#panel .fdhow' }); await p.sees({ css: '#xinfo .two' }); await p.calm(500); await p.tap('피드 올리기', { in: '#xinfo' }); await p.sees({ css: '.fdw .cmta' }); await p.gone({ css: '#xinfo' });
    }],
  ]);
  add('음료가 없는 사진', { phone: phone(ME, SPOT.강남), seed: (db, now) => people(db, now, ME), 전체: true }, [
    ['B1250', '음료가 없는 사진은 스티커 만들기 버튼만 나오고, 사진의 음료를 눌러서도 만들 수 있음', async (p) => {
      await 올리기창(p); await 붙이기(p, await 벽(p)); await p.until('document.querySelector(".stkmk")', 30000, '스티커 만들기 버튼이 없음'); await p.tap('스티커 만들기', { in: '.stkp' }); await p.sees('음료를 눌러 주세요'); ok(await p.run(() => document.querySelector('.stkw .cmgo').disabled), '오리기 전인데 완료가 눌림'); await p.back1('피드 올리기'); await p.sees({ css: '.stkmk' });
    }, { 길이: 60000 }],
  ]);
  const 달 = (db, now) => {
    people(db, now, ME); const D = 864e5, stk = {}, pic = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="32" height="64"><path fill="#a63" d="M0 0h32v32H0z"/><path d="M0 32h32v32H0z"/><path fill="#fff" d="M8 40h16v16H8z"/></svg>');
    [[0, 1], [3, 1], [3, 0], [6, 0], [40, 0]].forEach(([ago, s], k) => { db.set('v2/comm/mypost0' + k, { a: ME.u, n: ME.n, lv: 6, t: now - ago * D, x: '자리가 넓어요 ' + k, d: 'exdong', dn: '역삼동', c: 'examplecafe' + k, cn: '예시 카페 ' + k }); if (s) stk['mypost0' + k] = { i: k ? pic : 'abcdef010000000001', d: k ? '2026-12-20' : '2026-12-22', t: now }; });
    db.set(X, { ...db.get(X), seen: { stk } });
  };
  add('내 피드의 달력', { phone: phone(ME, SPOT.강남), seed: 달 }, [
    ['B1250', '내 피드가 달력으로 보이고, 마신 날로 고친 피드는 그날에, 같은 날 둘이면 2가 붙고, 모아 보기로 바꾸면 다음에도 모아 보기로 열림', async (p) => {
      await p.tap('[data-tab=me]'); await p.tap('내 피드와 링크', { in: '#panel' }); await p.sees({ css: '.fdcg .d.on' }); await p.calm(900);
      const on = () => p.run(() => [...document.querySelectorAll('.fdcg .d.on')].map((b) => b.getAttribute('aria-label')).join('/')); same(await on(), '12월 17일 피드 1개/12월 20일 피드 2개/12월 22일 피드 1개', '달력에 보이는 날');
      const 넘침 = await p.run(() => { const l = document.querySelector('.mypl'), m = document.querySelector('.fdmo').getBoundingClientRect(), v = document.querySelector('.fdvw').getBoundingClientRect(); return { 옆: l.scrollWidth - l.clientWidth, 겹침: m.right > v.left }; }); same(넘침.옆, 0, '달력이 옆으로 넘친 폭'); ok(!넘침.겹침, '달 이름이 보기 버튼과 겹침');
      await p.run(() => document.querySelector('.fdmo .l').click()); same(await on(), '11월 13일 피드 1개', '앞 달'); await p.run(() => document.querySelectorAll('.fdmo .ib')[1].click());
      await p.run(() => document.querySelectorAll('.fdcg .d.on')[1].click()); await p.sees({ css: '#fdview .fdp' }); same(await p.run(() => document.querySelectorAll('#fdview .fdp').length), 2, '그날의 피드 수'); await p.calm(500); await p.back1('내 피드와 링크');
      await p.run(() => document.querySelectorAll('.fdvw button')[1].click()); same(await p.run(() => [document.querySelectorAll('.fdcal').length, document.querySelectorAll('.mypl .fdc').length].join()), '0,5', '모아 보기의 칸'); await p.back1(); await p.tap('내 피드와 링크', { in: '#panel' }); await p.sees({ css: '.mypl .fdc' }); same(await p.run(() => document.querySelectorAll('.fdcal').length), 0, '다시 들어가면 모아 보기');
    }],
  ]);
  add('내 피드의 달력과 모아 보기 버튼', { phone: phone(ME, SPOT.강남), seed: 달 }, [
    ['B1266', '달력에서 모아 보기와 달력으로 보기를 손가락으로 눌러 오가고, 달력의 앞 달 버튼도 눌림', async (p) => {
      const 달력 = () => p.run(() => document.querySelectorAll('.fdcal').length); await p.tap('[data-tab=me]'); await p.tap('내 피드와 링크', { in: '#panel' }); await p.sees({ css: '.fdcg .d.on' }); await p.calm(900);
      const 덮임 = () => p.run(() => [...document.querySelectorAll('.fdvw button, .fdmo .ib')].filter((b) => { const r = b.getBoundingClientRect(); return !b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); }).map((b) => b.getAttribute('aria-label')).join()); same(await 덮임(), '', '다른 칸에 덮인 버튼');
      await p.tap({ css: '.fdvw button:last-child' }); await wait(300); same(await 달력(), 0, '모아 보기를 눌렀는데 달력이 남음'); await p.tap({ css: '.fdvw button:first-child' }); await wait(300); same(await 달력(), 1, '달력으로 보기를 눌렀는데 달력이 없음');
      await p.tap({ css: '.fdmo .l' }); await wait(300); same(await p.text('.fdmo b'), '11월', '앞 달');
    }],
    ['B1266', '시험 모드의 예시 내 피드에 꾸민 스티커 다섯 장이 달력에 보임', async (p) => {
      await p.go('?test'); await p.tap('닫기', { in: '[aria-label="상황 시험 모드"]' }); await p.calm(500); await p.tap('[data-tab=me]'); await p.tap('내 피드와 링크', { in: '#panel' }); await p.sees({ css: '.mypl .fdc.stkc, .fdcg .s' });
      await p.until('[...document.querySelectorAll(".mypl .fdi")].filter((e) => /^url\\("data:image.png/.test(e.style.backgroundImage)).length > 0', 6000, '예시 스티커가 안 보임');
    }],
  ]);
  add('꾸민 스티커 예시', { phone: phone(ME, SPOT.강남), seed: (db, now) => people(db, now, ME) }, [
    ['B1268', '피드와 링크가 없으면 예시가 실제 폰 비율의 그림 안에 나오고 눌리지 않음', async (p) => {
      await p.tap('[data-tab=me]'); await p.tap('내 피드와 링크', { in: '#panel' }); await p.sees('피드를 올리면 이렇게 보여요', { in: '#xinfo' }); await p.until('[...document.querySelectorAll(".exc .fdcg .s")].filter((e) => e.style.backgroundImage).length === 5', 8000, '예시 스티커 다섯 장이 안 나옴'); await p.calm(900); await p.look();
      const 폰 = () => p.run(() => { const q = (e) => e.getBoundingClientRect(), a = q(document.querySelector('.exc')), l = q(document.querySelector('.mypl')), z = [...document.querySelectorAll('.exc .mpw, .exc .fdcg > *')].map((e) => q(e).bottom); return { 비율: a.height / a.width, 옆: a.left - l.left > 40 && l.right - a.right > 40, 안: Math.max(...z) < a.bottom, 줄: document.querySelectorAll('.exc .mpw').length, 누름: document.querySelectorAll('.exc button:not(:disabled)').length, 보기: document.querySelectorAll('.exc .fdvw svg').length }; });
      const r = await 폰(); near(r.비율, 812 / 375, 0.06, '폰 그림의 비율'); ok(r.옆 && r.안, '폰 그림이 화면만큼 크거나 내용이 넘침 ' + JSON.stringify(r)); same(r.누름, 0, '예시에 누르는 것이 있음'); same(r.보기, 2, '달력과 모아 보기 그림');
      await p.tap(/^링크/, { in: '.askseg' }); await p.sees('링크를 올리면 이렇게 보여요', { in: '#xinfo' }); await p.calm(700); const n = await 폰(); near(n.비율, 812 / 375, 0.06, '링크 쪽 폰 그림의 비율'); same(n.줄, 3, '예시 링크의 수'); ok(n.안, '링크가 폰 그림을 넘침'); await p.look();
    }],
  ]);
  add('스티커 모으기의 사진', { phone: phone(ME, SPOT.강남), seed: (db, now) => people(db, now, ME) }, [
    ['B1266', '스티커 모으기 창의 그림 셋이 진짜 사진과 스티커로 보임', async (p) => {
      await openCafe(p); await p.drag(188, 440, 188, 60, 160); await p.tap('피드', { in: '.otseg' }); await p.sees('첫 피드 올리기', { in: '#panel' }); await p.tap({ css: '#panel .fdhow' }); await p.sees('스티커 모으기', { in: '#xinfo' });
      await p.until('[...document.querySelectorAll("#xinfo .stp svg")].map((s) => s.querySelectorAll("image").length).join() === "1,1,5"', 6000, '사진과 스티커가 안 나옴'); await p.calm(700); await p.look();
    }],
  ]);
  add('부탁 내역의 빈 글', { phone: phone(ME, SPOT.강남), seed: (db, now) => people(db, now, ME) }, [
    ['B1267', '부탁이 없을 때의 첫 문장이 가운데에 한 줄로 나옴', async (p) => {
      await p.tap('[data-tab=me]'); await p.tap('부탁 내역', { in: '#panel' }); await p.sees(/아직 건 부탁이 없어요/, { in: '#xinfo' }); await p.calm(700);
      same(await p.run(() => { const e = document.querySelector('#xinfo .askpe'), k = [...e.querySelectorAll('.ks')], r = document.createRange(), L = (n) => { r.selectNodeContents(n); return new Set([...r.getClientRects()].map((q) => Math.round(q.top / 4))).size; }; return k.length + ' ' + (L(k[0]) === 1) + ' ' + (k[1].getBoundingClientRect().top >= k[0].getBoundingClientRect().bottom - 1) + ' ' + getComputedStyle(e).textAlign; }), '2 true true center', '첫 문장과 다음 문장의 줄'); await p.look();
    }],
  ]);
  add('카드의 인스타 링크', { phone: phone(ME, SPOT.강남), seed: (db, now) => people(db, now, ME) }, [
    ['B1270', '카드의 SNS 탭에서 올린 인스타 링크에 사진과 신고 버튼이 나오고, 올라온 글 표시는 없음', async (p) => {
      const 사진 = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="64" height="114"><path fill="#c86dd7" d="M0 0h64v114H0z"/></svg>');
      p.answer('/share', () => ({ p: [{ u: 'https://www.instagram.com/p/exampleAA01/', t: '예시 카페 인스타 글', b: 'example_ig', d: '2026-12-20', p: 사진 }] }));
      await openCafe(p); await p.drag(188, 440, 188, 60, 160); await p.tap('SNS', { in: '.otseg' }); await p.sees('예시 카페 인스타 글', { in: '#panel' }); await p.calm(900);
      const r = await p.run((s) => { const b = [...document.querySelectorAll('#panel b, #panel span, #panel div')].find((e) => e.childElementCount === 0 && e.textContent === '예시 카페 인스타 글'); let w = b; while (w && !w.querySelector('img')) w = w.parentElement; const i = w && [...w.querySelectorAll('img')].find((e) => e.src === s); return { 사진: !!i && i.naturalWidth > 0, 표시: document.querySelector('#panel').textContent.includes('올라온 글'), 신고: !!w && !!w.querySelector('.obmw button') }; }, 사진);
      ok(r.사진, '인스타 사진이 안 나옴'); same(r.표시, false, '올라온 글 표시'); ok(r.신고, '⋮ 버튼이 없음'); await p.look();
    }],
  ]);
  add('내 피드의 달력에서 지우기', { phone: phone(ME, SPOT.강남), seed: 달 }, [
    ['B1250', '피드를 지우면 스티커 사진도 서버에서 지우고 계정에서 뺌', async (p) => {
      p.answer('/pic/del', () => ({ ok: 1 })); await p.tap('[data-tab=me]'); await p.tap('내 피드와 링크', { in: '#panel' }); await p.sees({ css: '.fdcg .d.on' }); await p.run(() => document.querySelectorAll('.fdcg .d.on')[2].click()); await p.sees({ css: '#fdview .fdp' }); await p.calm(500);
      await p.run(() => { const b = [...document.querySelectorAll('#fdview .psmenu button')].find((b) => b.textContent === '지우기'); b.click(); b.click(); }); await wait(1500);
      const s = p.world.db.get(X + '/seen/stk') || {}; ok(!s.mypost00 && s.mypost01, '계정에 남은 스티커 ' + Object.keys(s)); same(p.world.asked.filter((x) => x.p === '/pic/del').length, 1, '지운 사진'); same(await p.run(() => document.querySelectorAll('.fdcg .d.on').length), 2, '달력에 남은 날');
    }],
  ]);
}

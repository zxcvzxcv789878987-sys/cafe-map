// B1372 다시 온 사람과 기능마다 쓴 사람. 무엇을 언제 보내는지와 운영자 화면. 숫자는 지어낸 것
import { ok, same, wait, openCafe, search, route, 사람 } from '../틀/손.mjs';
const { ME, PAL, SPOT, phone, people } = 사람;
const 온것 = (p) => p.asked('/visit').map((x) => x.body), 방문 = (p) => 온것(p).filter((b) => b[0] !== '=').join(), 기능 = (p) => 온것(p).filter((b) => b[0] === '=').map((b) => b.slice(1)).join('').split('').sort().join(''), 비우기 = (p) => { p.world.asked.length = 0; };
const 날 = (p, n = 0) => new Date(p.net.clock.now() + 324e5 + n * 864e5).toISOString().slice(0, 10);
const 칸 = (p, k, v) => p.run('(function(k,v){v===null?localStorage.removeItem(k):localStorage.setItem(k,v)})(' + JSON.stringify(k) + ',' + JSON.stringify(v) + ')'), 본 = (p, k) => p.run('localStorage.getItem(' + JSON.stringify(k) + ')');
const start = async (p) => { await p.cdp('Page.addScriptToEvaluateOnNewDocument', { source: 'Object.defineProperty(Navigator.prototype,"webdriver",{get:function(){return false}})' }); await p.go(''); };
const 들어옴 = async (p) => { await p.leave(); await wait(400); await p.enter(); await wait(3600); };
export default function (add) {
  add('다시 온 사람 세기', { phone: phone(null, SPOT.강남), 전체: true, start, seed: (db, now) => people(db, now, ME) }, [
    ['B1372 다시 옴', '처음 온 날을 기기에만 적고 다음 날, 일주일 뒤, 한 달 뒤에 온 것을 한 번씩만 보냄. 못 보내면 다음에 다시 보냄', async (p) => {
      const 온 = async (어제, 처음, want, 적, what) => { await 칸(p, 'cafemap.vs', 어제); await 칸(p, 'cafemap.vs1', 처음); 비우기(p); await 들어옴(p); same(방문(p).replace(/^b1[01]{2}/, ''), want, what); same(await 본(p, 'cafemap.vs1'), 적, what + ' 기기에 적힌 것'); };
      const a = 날(p, -1); await 온(null, null, '-0', 날(p), '처음'); await 온(a + ',', a, '-1', a + ',1', '다음 날'); await 온(a + ',', a + ',1', '', a + ',1', '이미 센 다음 날');
      for (const [n, k] of [[3, ''], [7, '7'], [13, '7'], [14, ''], [29, ''], [30, '30'], [59, '30'], [60, '']]) { const f = 날(p, -n); await 온(a + ',', f, k ? '-' + n : '', f + (k ? ',' + k : ''), n + '일 뒤'); }
      await 온(a + ',', null, '', null, '전부터 쓰던 기기'); const f = 날(p, -8); p.answer('/visit', () => ({ __code: 502, v: { ok: 0 } })); await 온(a + ',', f, '-8', f, '못 보냈을 때'); p.world.answers.delete('/visit'); p.errs.length = 0;
    }, { 길이: 120000 }],
  ]);
  add('기능마다 쓴 사람 세기', { phone: phone(ME, SPOT.강남), 전체: true, start, seed: (db, now) => people(db, now, ME) }, [
    ['B1372 기능', '카드, 검색, 길찾기, 콘센트 인증, 피드, 제보를 열었는지와 끝까지 했는지를 앱에서 나갈 때 한 달에 한 번만 보냄', async (p) => {
      await 칸(p, 'cafemap.vu', null); await 칸(p, 'cafemap.vs', 날(p) + ','); 비우기(p); await openCafe(p); same(기능(p), '', '나가기 전'); await p.leave(); await wait(500); same(기능(p), 'k', '카드를 본 뒤'); await p.enter(); await wait(500);
      비우기(p); await p.drag(188, 440, 188, 60, 160); await p.calm(600); await p.tap(/콘센트 인증하기/, { in: '#panel' }); await wait(500); ok(await p.has({ css: '#osheet' }), '인증 창이 안 뜸'); await p.leave(); await wait(500); same(기능(p), 'o', '인증 창만 연 뒤'); await p.enter(); await p.back(); await wait(500);
      const u = JSON.parse(await 본(p, 'cafemap.vu')); same(u.s.split('').sort().join('') + '|' + u.p + '|' + u.m, 'ko||' + 날(p).slice(0, 7), '기기에 적힌 것'); await 칸(p, 'cafemap.vu', JSON.stringify({ m: '2026-01', s: 'ko', p: '' })); await p.home(); 비우기(p); await openCafe(p); await p.leave(); await wait(500); same(기능(p), 'k', '달이 바뀐 뒤'); await p.enter();
    }, { 길이: 90000 }],
    ['B1372 못 보냄', '기능 수를 보내지 못하면 다음에 나갈 때 다시 보냄. 운영자 기기는 보내지 않음', async (p) => {
      await 칸(p, 'cafemap.vu', null); await 칸(p, 'cafemap.vs', 날(p) + ','); await p.home(); p.answer('/visit', () => ({ __code: 502, v: { ok: 0 } })); await openCafe(p); await p.leave(); await wait(700); p.world.answers.delete('/visit'); p.errs.length = 0; await p.enter(); 비우기(p); await p.leave(); await wait(700); same(기능(p), 'k', '다시 보낸 것'); await p.enter();
      await 칸(p, 'cafemap.vu', null); await 칸(p, 'cafemap.vsMe', '1'); await p.home(); 비우기(p); await openCafe(p); await p.leave(); await wait(600); same(온것(p).join(), '', '운영자 기기'); await p.enter(); await 칸(p, 'cafemap.vsMe', null);
    }, { 길이: 60000 }],
  ]);
  add('기능을 끝까지 쓴 사람 세기', { phone: phone(ME, SPOT.판교, { store: { 'cafemap.rtLast': 'transit' } }), 전체: true, start, seed: (db, now) => people(db, now, ME, PAL) }, [
    ['B1372 끝까지', '검색에서 고르기, 길찾기, 승하차 알림, 피드, 위치 공유를 끝까지 하면 연 것과 끝까지 한 것을 둘 다 보냄', async (p) => {
      const 셈 = async (want, what) => { await p.leave(); await wait(600); same(기능(p), want, what); await p.enter(); 비우기(p); await p.home(); }; await 칸(p, 'cafemap.vu', null); await 칸(p, 'cafemap.vs', 날(p) + ','); await p.home(); 비우기(p);
      await openCafe(p); await p.drag(188, 440, 188, 60, 160); await p.calm(600); await p.tap('피드', { in: '.otseg' }); await p.tap('첫 피드 올리기', { in: '#panel' }); await p.type('창가 자리가 넓고 조용해요', '.cmta'); await p.tap('올리기', { in: '.fdw' }); await p.gone({ css: '.fdw' }); await wait(2500); await 셈('Ffk', '피드');
      await search(p, '강남역', /정류장 번호/); await p.sees('146', { in: '#nsheet' }); await p.tap('승차 알림 받기', { in: '#nsheet', nth: 1 }); await p.calm(1500); await wait(800); await 셈('QUqu', '검색과 승차 알림');
      await route(p, '강남역'); await p.sees({ css: '.trrow' }); await p.tap('.trrow'); await p.tap('하차 알림', { in: '#panel' }); await p.calm(1500); await 셈('DRdr', '길찾기와 하차 알림');
      await p.tap('[data-tab=route]'); await p.tap('위치 공유', { in: '#panel' }); await p.tap({ css: '#xinfo .frrow:not(.frkakao) .frtx' }); await p.sees('보리 님과 위치 공유'); await p.tap('위치 공유 시작'); await p.sees('위치 공유 중', { in: '#xinfo' }); await 셈('Ww', '위치 공유');
    }, { 길이: 120000 }],
  ]);
  add('다시 온 사람 보기', { phone: phone(ME, SPOT.강남), 전체: true, start, seed: (db, now) => people(db, now, ME) }, [
    ['B1372 화면', '운영자가 방문자 창에서 한 달을 고르면 처음 온 사람 가운데 다시 온 사람과 기능마다 쓴 사람이 나옴', async (p) => {
      p.world.files.set('share.js', (b) => b.toString('utf8').replace(/( admin: ')[^']*/, '$1' + ME.u)); const d = 날(p), m = {}, 달 = d.slice(0, 7); let 전 = null;
      for (let k = 0; k < 130; k++) { const x = 날(p, -k), M = x.slice(0, 7), t = m[M] = m[M] || {}, n = 20 + k % 7; t[x.slice(8) + '|a'] = n * 2; t['m|a'] = (t['m|a'] || 0) + n; t[x.slice(8) + '#0'] = n; if (k > 0) t[x.slice(8) + '#1'] = 5; if (k > 6) t[x.slice(8) + '#7'] = 3; if (k > 29) t[x.slice(8) + '#30'] = 2; if (M !== 달 && !전) 전 = M; }
      const 기 = { k: 612, q: 288, Q: 241, r: 190, R: 171, g: 96, G: 58, o: 74, O: 31, f: 22, F: 9, c: 11, C: 7, l: 8, L: 5, w: 27, W: 18, u: 44, U: 37, d: 21, D: 19, h: 16, H: 12 }; for (const M of [달, 전]) for (const c in 기) m[M]['m!' + c] = 기[c];
      p.answer('/visit/get', () => ({ ok: 1, d, m })); await p.go(''); await p.tap('[data-tab=me]'); await p.until('document.querySelector("#panel .vsum")', 6000, '마이에 방문자가 없음'); await p.tap({ css: '#panel .vsum' }); await p.tap('한 달', { in: '#xinfo' }); await wait(400);
      const 줄 = () => p.run('[].map.call(document.querySelectorAll("#xinfo .qrow"),function(e){return e.textContent})'), 막 = '[].slice.call(document.querySelectorAll("#xinfo .vbars button"))'; await p.run(막 + '[10].click()'); await wait(300);
      const z = await 줄(), 처음 = Object.keys(m[전]).filter((k) => /#0$/.test(k)).reduce((s, k) => s + m[전][k], 0); ok(z.includes('처음 온 사람' + 처음 + '명'), '처음 온 사람: ' + z.join(' / ')); ok(z.some((x) => x.startsWith('다음 날 다시 옴') && x.endsWith(처음 + '명 중')), '다음 날'); ok(z.includes('길찾기190명19명이 도중에 그만둠') && z.includes('카페 카드612명'), '기능: ' + z.join(' / '));
      await p.calm(400); if (process.env.SHOT) { await p.run('document.querySelectorAll("#xinfo .vgrp")[2].scrollIntoView({block:"start"})'); await wait(300); await p.shot(process.env.SHOT + '/u1.jpg'); await p.run('document.querySelectorAll("#xinfo .vgrp")[3].scrollIntoView({block:"start"})'); await wait(300); await p.shot(process.env.SHOT + '/u2.jpg'); } await p.look();
      await p.tap('하루', { in: '#xinfo' }); await wait(300); ok(!(await 줄()).some((x) => /다시 옴|그만둠/.test(x)), '하루에서도 보임'); p.world.answers.delete('/visit/get');
    }, { 길이: 50000 }],
  ]);
}

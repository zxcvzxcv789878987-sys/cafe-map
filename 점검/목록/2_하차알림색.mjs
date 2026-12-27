// 승하차 알림의 색(2026-12-26): 평소에는 내 위치 색(B1157), 한 정거장 전부터 내릴 때까지 연분홍(B1158, B1167), 붉은 계열이면 노란색(B1169). 설정에서 고르는 색(B1170)
import { settings, ok, same, route, wait, 사람 } from '../틀/손.mjs';
const { ME, phone, people } = 사람;
const seed = (db, now) => people(db, now, ME), D = [127.02762, 37.49794], Y = D[1] - .0001, X0 = D[0] - .014, X1 = D[0] + .0005;
const 버스길 = Array.from({ length: 41 }, (_, k) => [X0 + (X1 - X0) * k / 40, Y]);
const 길 = (p) => p.answer('/transit', () => ({ r: [{ t: 1200, d: 1500, x: 0, f: 1500, k: 'BUS', o: 0, s: [{ m: 'W', sec: 60, d: 50, p: [[X0 - .0005, Y], [X0, Y]] }, { m: 'B', sec: 700, d: 1300, p: 버스길, n: ['1001'], v: ['간선'], a: '예시 앞', b: '예시 뒤', c: 4, ns: ['예시 앞', '1', '2', '3', '예시 뒤'] }, { m: 'W', sec: 60, d: 60, p: [[X1, Y], D] }] }], st: 'OK', src: 'kakao' }));
const 색 = (c) => ({ 'cafemap.v6': { frc: [c, '#3182F6', '#16A34A', '#F5B400', '#8B5CF6', '#EC4899', '#0EA5A4'] } });
const 폰 = (c) => ({ ...phone(ME, [X0 - .0005, Y], { store: { 'cafemap.rtLast': 'transit', ...(c ? 색(c) : {}) } }) });
const 켬 = async (p, isl) => { 길(p); await route(p, '강남역'); await p.tap('.trrow'); await p.tap('하차 알림', { in: '#panel' }); await p.sees('하차 알림 켜짐', { in: '#panel' }); if (isl) await p.run(() => { window.CafeApp = Object.assign(window.CafeApp || {}, { barHide() {}, barInfo() { return '7:42,82,0'; } }); window.cafeHole('173,9,28,28'); }); await p.home(); await p.sees({ css: '#alfab' }); await wait(900); };
const 가기 = async (p, k) => { for (let x = p.__x || X0; x < X1 && !await p.run((k) => document.querySelector('#alfab').classList.contains(k), k); x += .0008) { p.__x = x; await p.move([x, Y + .00003], { speed: 6 }); await wait(260); } ok(await p.run((k) => document.querySelector('#alfab').classList.contains(k), k), k + ' 상태가 되지 않음'); await wait(700); };
const 모양 = (p, s) => p.run((s) => { const c = getComputedStyle(document.querySelector(s)); return c.backgroundColor + ' ' + c.color; }, s), INK = ' rgb(20, 23, 28)';
export default function (add) {
  for (const [이름, c, isl, 평소] of [['처음 색이면 흰 버튼', null, false, 'rgb(255, 255, 255)' + INK], ['진한 색이면 버튼이 그 색에 흰 글자', '#08707A', false, 'rgb(8, 112, 122) rgb(255, 255, 255)'], ['밝은 색이면 카메라를 감싸는 알림이 그 색에 검은 글자', '#FADB4B', true, 'rgb(250, 219, 75)' + INK]])
    add('승하차 알림의 색, ' + 이름, { phone: 폰(c), seed, ...(c === '#08707A' ? {} : { 전체: true }) }, [
      ['B1157', '내 위치 색이 ' + 이름, async (p) => { await 켬(p, isl); same(await 모양(p, '#alfab'), 평소, '평소'); await p.tap('#alfab'); await p.sees('하차 알림 끄기'); await wait(500); same(await 모양(p, '.omenu.alfd'), 평소, '펼친 판'); await p.look(); await p.home(); }, { 길이: 40000 }],
      ['B1158', 이름 + ': 한 정거장 전부터 내릴 곳 앞까지 연분홍', async (p) => {
        await 가기(p, 'soon'); same(await 모양(p, '#alfab'), 'rgb(250, 206, 212)' + INK, '한 정거장 전'); await p.tap('#alfab'); await p.sees('하차 알림 끄기'); await wait(500); same(await 모양(p, '.omenu.alfd'), 'rgb(250, 206, 212)' + INK, '한 정거장 전의 펼친 판'); await p.look(); await p.home();
        await p.move([X1 - .0006, Y], { speed: 6 }); await wait(700); same(await 모양(p, '#alfab'), 'rgb(250, 206, 212)' + INK, '내릴 곳 앞'); ok(!await p.has(/지금 .*내리세요/), '내릴 곳 앞에서 지금 내리라고 함'); await p.look();
      }, { 길이: 60000 }],
    ]);
  const 구멍 = (p) => p.run(() => { window.CafeApp = Object.assign(window.CafeApp || {}, { barHide() {}, barInfo() { return '7:42,82,0'; } }); window.cafeHole('173,9,28,28'); });
  const 그림색 = (p) => p.run(() => [...document.querySelectorAll('[aria-label="승하차 알림 색"] button')].map((b) => { const e = b.querySelector('.pl, .fb'); return e.className + ' ' + getComputedStyle(e).backgroundColor + ' ' + b.getAttribute('aria-pressed'); }).join(' / '));
  const 이름 = (p) => p.run(() => [...document.querySelectorAll('[aria-label="승하차 알림 색"] button')].map((b) => b.textContent.replace('6/12', '') + (b.getAttribute('aria-pressed') === 'true' ? '*' : '')).join(' ')), 노랑 = 'rgb(255, 225, 74)' + INK;
  const 들어감 = async (p) => { await settings(p); await p.tap(/^알림/, { in: '#panel' }); await p.calm(1200); await p.sees('승하차 알림 색'); }, 줄수 = async (p) => { ok(await p.run(() => { const b = [...document.querySelectorAll('[aria-label="승하차 알림 색"] button')], t = b.map((x) => x.getBoundingClientRect()); return t.every((x) => Math.abs(x.top - t[0].top) < 1 && Math.abs(x.height - t[0].height) < 1) && b.every((x) => x.scrollWidth <= x.clientWidth + 1); }), '칸의 줄이 어긋나거나 글자가 넘침'); };
  add('설정의 승하차 알림 색', { phone: 폰('#8A1F4B'), seed }, [
    ['B1159', '기본 색을 고르면 알림이 흰 버튼으로, 내 위치 색을 고르면 그 색으로 바뀌고, 지도 위를 고르면 그림도 지도 위 모양이 됨', async (p) => {
      await 켬(p, false); same(await 모양(p, '#alfab'), 'rgb(138, 31, 75) rgb(255, 255, 255)', '고르기 전'); await 구멍(p); await 들어감(p);
      same(await 그림색(p), 'pl rgb(255, 255, 255) false / pl rgb(11, 11, 14) false / pl rgb(67, 75, 88) false / pl rgb(138, 31, 75) true', '처음 그림'); await 줄수(p); await p.tap('지도 위', { in: '#panel' }); await wait(500); same(await 그림색(p), 'fb rgb(255, 255, 255) false / fb rgb(11, 11, 14) false / fb rgb(67, 75, 88) false / fb rgb(138, 31, 75) true', '지도 위를 고른 뒤의 그림'); await p.look();
      await p.tap('흰색', { in: '#panel' }); await wait(500); same(await 이름(p), '흰색* 검은색 회색 내 위치 색', '흰색을 고른 뒤'); same(await p.run(() => { const k = Object.keys(localStorage).find((k) => /cafemap\.sets$/.test(k)); return JSON.parse(localStorage[k]).v.alc; }), '"w"', '계정에 맞출 값');
      await p.home(); await wait(900); same(await 모양(p, '#alfab'), 'rgb(255, 255, 255)' + INK, '흰색의 버튼'); await 들어감(p); same(await 이름(p), '흰색* 검은색 회색 내 위치 색', '다시 들어온 설정'); await p.tap('내 위치 색', { in: '#panel' }); await wait(500); await p.home(); await wait(700); same(await 모양(p, '#alfab'), 'rgb(138, 31, 75) rgb(255, 255, 255)', '내 위치 색의 버튼');
    }, { 길이: 60000 }],
  ]);
  add('붉은 계열의 한 정거장 전', { phone: 폰('#8A1F4B'), seed, 전체: true }, [
    ['B1169', '내 위치 색이 붉은 계열이면 한 정거장 전부터 노란색이고, 회색을 고르면 평소에는 회색, 한 정거장 전에는 연분홍', async (p) => {
      await 켬(p, false); await 가기(p, 'soon'); same(await 모양(p, '#alfab'), 노랑, '한 정거장 전'); await p.tap('#alfab'); await p.sees('하차 알림 끄기'); await wait(500); same(await 모양(p, '.omenu.alfd'), 노랑, '한 정거장 전의 펼친 판'); await p.look(); await p.home();
      await 들어감(p); await p.tap('회색', { in: '#panel' }); await wait(400); await p.home(); await wait(700); same(await 모양(p, '#alfab'), 'rgb(250, 206, 212)' + INK, '회색을 고른 뒤의 한 정거장 전'); await p.run(() => document.querySelector('#alfab').classList.remove('soon')); await wait(500); same(await 모양(p, '#alfab'), 'rgb(67, 75, 88) rgb(255, 255, 255)', '회색의 버튼');
    }, { 길이: 60000 }],
  ]);
  add('설정의 승하차 알림 색, 처음 색', { phone: 폰(null), seed }, [
    ['B1170', '내 위치 색을 바꾼 적이 없으면 흰색, 검은색, 회색이 보이고, 고르기 전에는 지금 보이는 색이 골라져 있음', async (p) => {
      await 구멍(p); await 들어감(p); same(await 이름(p), '흰색 검은색* 회색', '화면 맨 위'); await 줄수(p); await p.tap('지도 위', { in: '#panel' }); await wait(400); same(await 이름(p), '흰색* 검은색 회색', '지도 위'); await p.tap('검은색', { in: '#panel' }); await wait(400); await p.tap('화면 맨 위', { in: '#panel' }); await wait(300); await p.tap('지도 위', { in: '#panel' }); await wait(400); same(await 이름(p), '흰색 검은색* 회색', '검은색을 고른 뒤');
    }, { 길이: 40000 }],
  ]);
  add('설정의 승하차 알림 색, 다른 기기에서 고른 회색', { phone: 폰('#434B58'), seed: (db, now) => { seed(db, now); const x = db.get('v2/xp/' + ME.u) || {}; db.set('v2/xp/' + ME.u, { ...x, seen: { ...x.seen, set: { alc: { v: '"g"', t: now - 1000 } } } }); } }, [
    ['B1170', '같은 계정에서 고른 회색이 이 기기에도 맞춰지고, 내 위치 색이 먹색이면 회색 대신 내 위치 색이 골라져 있음', async (p) => {
      await p.until("(() => { const k = Object.keys(localStorage).find((k) => /cafemap\\.alInk$/.test(k)); return k && localStorage[k] === '\"g\"'; })()", 12000, '계정의 회색이 이 기기에 오지 않음'); await 들어감(p); same(await 이름(p), '흰색 검은색 내 위치 색*', '먹색일 때');
    }, { 길이: 40000 }],
  ]);
  for (const [n, c, y] of [['살구', '#FFAB85', 1], ['분홍', '#FF93D2', 1], ['연보라', '#DE94FF', 1], ['벽돌색', '#B02A30', 1], ['자주', '#A0309E', 1], ['보라', '#B08CFF', 0], ['갈색', '#A0522D', 0]]) add('한 정거장 전의 색, ' + n, { phone: 폰(c), seed, 전체: true }, [
    ['B1169', n + ': 한 정거장 전에 ' + (y ? '노란색' : '연분홍'), async (p) => { await 켬(p, true); await 가기(p, 'soon'); same(await 모양(p, '#alfab'), y ? 노랑 : 'rgb(250, 206, 212)' + INK, '한 정거장 전'); }, { 길이: 50000 }],
  ]);
}

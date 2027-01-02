// 가운데에 뜨는 창, 작은 메뉴, 펼침 칸이 열릴 때와 닫힐 때의 움직임(B1347, 사용자 2027-01-02 "시안대로")
import { ok, same, near, wait, openCafe, route, 사람 } from '../틀/손.mjs';
const { ME, PAL, PAL2, SPOT, phone, people } = 사람, seed = (db, now) => people(db, now, ME, PAL, PAL2);
// 장면마다 [열린 창의 크기 배율, 진하기, 바탕 진하기], [닫히는 모양의 진하기, 내린 자리]
const 창 = (p, id) => p.film('(function(){var l=[].slice.call(document.querySelectorAll("#' + id + '")),a=l.filter(function(e){return !e.closest(".winbyes")})[0],g=l.filter(function(e){return e.closest(".winbyes")})[0],b=a&&a.querySelector(".xbox"),s=function(e){return +getComputedStyle(e).opacity},r=g&&g.querySelector(".xbox");return [b?[Math.round(b.getBoundingClientRect().width/b.offsetWidth*1000)/1000,s(b),+(getComputedStyle(a).backgroundColor.match(/[\\d.]+(?=\\))/)||[0])[0]]:null,g?[s(g),r.scrollTop,Math.round(r.getBoundingClientRect().top)]:null]})()');
const 창연다 = async (p, id, 말, 누름) => {
  const 끝 = await 창(p, id); await 누름(); await p.sees({ css: '#' + id }); await wait(500); const l = (await 끝()).filter((x) => x[1][0]); ok(l.length > 3, 말 + ' 장면이 모자람');
  const [z, o] = l[0][1][0], e = l[l.length - 1][1][0]; ok(z > 1.04 && z <= 1.301 && o < .9, 말 + '이 열릴 때 움직이지 않음 ' + JSON.stringify(l.slice(0, 4).map((x) => x[1][0]))); same(e.join(), '1,1,0.5', '다 열린 ' + 말);
  for (let k = 1; k < l.length; k++) ok(l[k][1][0][0] <= l[k - 1][1][0][0] + .002, 말 + '이 줄다가 다시 커짐'); const 다 = l.find((x) => x[1][0][0] === 1); ok(다[0] - l[0][0] < 300, 말 + '이 늦게 열림');
};
const 창닫는다 = async (p, id, 말, 닫기) => {
  await wait(300); const 끝 = await 창(p, id); await 닫기(); await wait(500); const l = await 끝(), 남 = l.filter((x) => x[1][1]); ok(l[0][1][0], 말 + '이 열려 있지 않음');
  ok(남.length > 1, 말 + '이 닫힐 때 움직이지 않음 ' + 남.length + '장면'); ok(남.every((x) => !x[1][0]), 말 + '과 사라지는 모양이 같이 보임'); ok(남[남.length - 1][1][1][0] < .8, 말 + '이 엷어지지 않음 ' + JSON.stringify(남.map((x) => x[1][1]))); ok(남[남.length - 1][0] - 남[0][0] < 220, 말 + '이 늦게 사라짐'); same(l[l.length - 1][1].join(), ',', '닫힌 뒤 남은 ' + 말); return 남;
};
// 누른 펼침 칸의 높이와 안의 글의 진하기
const 칸 = (p, 식) => p.film('(function(){var e=' + 식 + ';if(!e)return null;var d=e.tagName==="DETAILS",k=d?e.children[1]:e,n=e.nextElementSibling;return [e.offsetHeight,+getComputedStyle(k).opacity,(n||e.parentNode).getBoundingClientRect().bottom,d?e.open:!e.hidden]})()');
const 펼친다 = async (p, 식, 말, 누름, on) => {
  const 끝 = await 칸(p, 식); await 누름(); await wait(650); const l = (await 끝()).filter((x) => x[1]), h = l.map((x) => x[1][0]), a = Math.min(...h), z = Math.max(...h), 중 = new Set(h.filter((x) => x > a + 2 && x < z - 2)); ok(중.size > 3, 말 + (on ? '이 펼쳐질' : '이 접힐') + ' 때 움직이지 않음 ' + [...new Set(h)].join());
  for (let k = 1; k < h.length; k++) ok(on ? h[k] >= h[k - 1] - 1 : h[k] <= h[k - 1] + 1, 말 + '의 높이가 튐 ' + h[k - 1] + ' ' + h[k]);
  const d = l.filter((x, k) => k && h[k] === h[k - 1]).pop(), e = l[l.length - 1][1]; if (on) same(e[3], true, 말 + '의 마지막 모습'); else ok(!await p.run('(function(){var e=' + 식 + ';return !!e&&(e.tagName==="DETAILS"?e.open:!e.hidden)})()'), 말 + '이 접히지 않음'); if (on) same(e[1], 1, 말 + '의 글의 진하기'); return [a, z, d];
};
export default function (add) {
  add('가운데 창의 움직임', { phone: phone(ME, SPOT.강남), seed: (db, now) => { seed(db, now); db.set('v2/xp/' + ME.u + '/egs', { qmark2: now - 9e5 }); } }, [
    ['B1347', '묻는 창이 줄며 나타나고 옅어지며 사라지고, 닫자마자 다시 열어도 하나만 뜸', async (p) => {
      await p.tap('[data-tab=me]'); await p.tap(/^친구 관리/, { in: '#panel' }); await p.sees('보리', { in: '#xinfo' }); await p.calm(900); const 삭제 = () => p.run(() => { [...document.querySelectorAll('#xinfo button')].find((b) => b.textContent.trim() === '삭제').click(); });
      await 창연다(p, 'fral', '묻는 창', 삭제); await 창닫는다(p, 'fral', '묻는 창', () => p.run(() => { document.querySelector('#fral .two button').click(); }));
      await 삭제(); await p.sees({ css: '#fral' }); await wait(300); same(await p.run(() => { document.querySelector('#fral .two button').click(); return new Promise((g) => setTimeout(() => { [...document.querySelectorAll('#xinfo button')].find((b) => b.textContent.trim() === '삭제').click(); setTimeout(() => g(document.querySelectorAll('#fral').length), 30); }, 40)); }), 1, '닫자마자 다시 연 묻는 창의 수');
      await wait(300); await p.back(); await wait(300); ok(!await p.has({ css: '#fral' }), '뒤로 가도 묻는 창이 남음'); await p.sees('보리', { in: '#xinfo' });
      await 삭제(); await p.sees({ css: '#fral' }); await wait(300); const r = await p.run(() => new Promise((g) => { document.querySelector('#fral .two button').click(); requestAnimationFrame(() => requestAnimationFrame(() => { const a = document.querySelectorAll('.winbyes > *').length, c = document.createElement('div'); c.id = 'celeb'; c.hidden = true; document.body.appendChild(c); requestAnimationFrame(() => { g([a, document.querySelectorAll('.winbyes > *').length]); c.remove(); }); })); }));
      same(r.join(), '1,0', '묻는 창이 사라지는 중에 축하 창이 뜨기 전과 뜬 뒤에 남은 모양의 수');
    }, { 길이: 50000 }],
    ['B1347', '카드에서 여는 메모 창이 줄며 나타나고, 적은 글이 보이는 채로 옅어지며 사라짐', async (p) => {
      await p.home(); await openCafe(p); await p.drag(188, 440, 188, 60, 160); await p.tap('메모, 공유', { in: '#panel' }); await 창연다(p, 'xinfo', '메모 창', () => p.tap('메모', { in: '#omenu', calm: 0 }));
      await p.type('창가 자리', '#xinfo .memota'); await p.run(() => { window.__글 = []; new MutationObserver(() => { const e = document.querySelector('.winbyes .memota'); if (e) window.__글.push(e.value); }).observe(document.body, { childList: true, subtree: true }); });
      await 창닫는다(p, 'xinfo', '메모 창', () => p.run(() => { document.getElementById('xinfo').remove(); })); same(await p.run('window.__글[0]'), '창가 자리', '사라지는 창의 글'); ok(await p.has({ css: '#panel h1.hcopy' }), '창을 닫으니 카드까지 닫힘');
    }, { 길이: 30000 }],
  ]);
  add('펼침 칸의 움직임', { phone: phone(ME, SPOT.강남), seed }, [
    ['B1347', '사용법의 묶음과 질문이 서서히 펼쳐지고 접히며, 접는 중에 다시 눌러도 펼쳐짐', async (p) => {
      await p.tap('[data-tab=me]'); await p.calm(900); await p.tap('사용법', { in: '#panel' }); await p.sees({ css: '#xinfo .gsec' }); await p.calm(900); await p.run(() => { document.querySelectorAll('#xinfo details[open]').forEach((d) => { d.open = false; }); window.__d = document.querySelectorAll('#xinfo details.gsec')[1]; window.__누 = () => window.__d.querySelector('summary').click(); });
      await 펼친다(p, 'window.__d', '묶음', () => p.run('window.__누()'), true); ok(!await p.run('window.__d.style.overflow||window.__d.getAnimations().length'), '다 펼친 뒤에도 움직임이 남음');
      await 펼친다(p, 'window.__d', '묶음', () => p.run('window.__누()'), false); ok(!await p.run('window.__d.className.includes("shut")'), '접은 표시가 남음');
      await p.run('window.__누()'); await wait(500); await p.run('window.__누()'); await wait(120); const h = await p.run('window.__d.offsetHeight'); await p.run('window.__누()'); await wait(40); near(await p.run('window.__d.offsetHeight'), h, 60, '접다가 다시 누른 순간의 높이'); await wait(500); ok(await p.run('window.__d.open&&!window.__d.classList.contains("shut")'), '접다가 다시 눌렀는데 접힘');
      if (await p.run(() => { const q = window.__d.querySelector('details'); if (q) window.__d = q; return !!q; })) { await 펼친다(p, 'window.__d', '질문', () => p.run('window.__누()'), true); await 펼친다(p, 'window.__d', '질문', () => p.run('window.__누()'), false); }
      await p.look();
    }, { 길이: 40000 }],
    ['B1347', '카페 카드의 영업시간과 길찾기의 지나는 곳이 서서히 펼쳐지고 접힘', async (p) => {
      await p.home(); await openCafe(p); let id = ''; for (let k = 0; k < 40 && !id; k++) { const l = p.asked('/share').filter((x) => x.q.c); if (l.length) id = l[l.length - 1].q.c; else await wait(50); } ok(id, '카페 이름을 모름');
      const t = p.net.clock.now() - 9 * 864e5; await p.home(); p.world.db.set('v2/hrsdec/' + id, { d: 1, h: '0900-2200,'.repeat(6) + 'x', t, a: t }); await p.go(''); await openCafe(p); await p.drag(188, 440, 188, 60, 160); await p.sees({ css: '#panel button.ohrs' }); await p.calm(900);
      const 시간 = 'document.querySelector("#panel .ohrsx")', 누름 = () => p.tap('#panel button.ohrs', { calm: 0 }); let r = await 펼친다(p, 시간, '영업시간', 누름, true); near(r[0], 0, 60, '펼치기 시작할 때의 높이'); await 펼친다(p, 시간, '영업시간', 누름, false); ok(!await p.has({ css: '#panel .ohrsx' }), '접은 칸이 남음'); await p.home();
      const A = [127.1106, 37.3941], B = [127.0269, 37.4972], w = (q) => ({ m: 'W', sec: 120, d: 100, p: [q, [q[0] + .0005, q[1]]] }); p.answer('/transit', () => ({ r: [{ t: 3000, d: 15000, x: 0, f: 3000, k: 'BUS', o: 0, s: [w(A), { m: 'B', sec: 2400, d: 15000, p: [A, [127.07, 37.45], B], n: ['1001'], v: ['광역'], a: '예시 앞', b: '예시 뒤', c: 6, ns: ['예시 앞', '1', '2', '3', '4', '5', '예시 뒤'] }, w(B)] }], st: 'OK', src: 'kakao' }));
      await route(p, '강남역', '대중교통'); await p.tap('.trrow'); await p.sees({ css: '#panel .trcnt' }); await p.calm(900); const 곳 = 'document.querySelector("#panel .trmid")', 눌 = () => p.tap('#panel .trcnt', { calm: 0 });
      r = await 펼친다(p, 곳, '지나는 곳', 눌, true); near(r[1], 140, 4, '다 펼친 높이'); same(await p.run('document.querySelector("#panel .trcnt").getAttribute("aria-expanded")'), 'true', '펼침 표시'); await 펼친다(p, 곳, '지나는 곳', 눌, false); ok(await p.run('document.querySelector("#panel .trmid").hidden'), '접은 칸이 숨지 않음');
    }, { 길이: 60000 }],
  ]);
}

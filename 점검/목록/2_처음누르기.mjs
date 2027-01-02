// 앱에 들어와 처음 누를 때 멈추지 않는다(B1366). 시간은 컴퓨터마다 달라서 재지 않고, 멈추게 하던 일이 누르기 전에 끝나 있는지와 누르는 순간에 하지 않는지를 본다.
import { ok, wait, 사람 } from '../틀/손.mjs';
const { ME, PAL, SPOT, phone, people } = 사람, NEW = { u: 'u-new', n: '새싹', s: 'snew' + 'a'.repeat(20) };   // NEW: 가짜 구글 로그인이 주는 계정
const 지켜보기 = () => {
  if (window.__장치) return;   // 앞 점검이 걸어 둔 것이 남아 있으면 두 번 세지 않는다
  window.__먼저 = {}; window.__장치 = [];
  const A = window.AudioContext; if (A) window.AudioContext = class extends A { constructor(o) { super(o); window.__장치.push(window.event ? window.event.type : ''); } };
  new MutationObserver((l) => l.forEach((m) => m.addedNodes.forEach((e) => { if (e.nodeType !== 1 || !e.style.fontWeight || m.target.nodeType !== 1 || m.target.style.visibility !== 'hidden') return; const k = e.style.fontWeight + ' ' + parseFloat(e.style.fontSize); window.__먼저[k] = (window.__먼저[k] || '') + e.textContent; }))).observe(document, { childList: true, subtree: true });
};
// 지금 화면의 글자 가운데 그 굵기와 크기로 미리 배치해 둔 글자의 몫
const 몫 = (p, css) => p.run((s) => { const w = document.createTreeWalker(document.querySelector(s), NodeFilter.SHOW_TEXT), 없음 = {}; let a = 0, b = 0; const 봄 = {}; for (let n; (n = w.nextNode());) { const e = n.parentElement, r = e.getBoundingClientRect(); if (!r.width || r.top > innerHeight) continue; const c = getComputedStyle(e), k = c.fontWeight + ' ' + Math.round(parseFloat(c.fontSize) * 10) / 10; for (const x of n.data.replace(/[^가-힣]/g, '')) { if (봄[k + x]) continue; 봄[k + x] = 1; a++; if ((window.__먼저[k] || '').includes(x)) b++; else 없음[k] = (없음[k] || '') + x; } } return { 모두: a, 미리: b, 없음 }; }, css);
export default function (add) {
  add('처음 누르기', { 전체: true, phone: phone(ME, SPOT.강남, {}), seed: (db, now) => people(db, now, ME, PAL) }, [
    ['B1366', '찜, 마이, 길찾기, 필터, 보너스 카페를 처음 열 때 쓰는 글자가 누르기 전에 그 크기로 배치돼 있음', async (p) => {
      await p.before(지켜보기); await p.go(''); await p.until('window.__장치.length>0', 20000, '쉬는 동안 글자와 소리 장치를 준비하지 않음'); ok(await p.run('window.__장치[0]===""'), '소리 장치를 누르는 순간에 만듦');
      // 한 화면의 글자 모양만 바뀐 것으로는 실패하지 않게 다섯 화면을 모아서 본다. 모자라면 index.html의 WARM_TXT에 없는 것을 더한다
      let 모두 = 0, 미리 = 0; const 없음 = {};
      for (const [이름, q] of [['찜', '[data-tab=want]'], ['마이', '[data-tab=me]'], ['길찾기', '[data-tab=route]'], ['필터', '#chips [data-act=filter]'], ['보너스 카페', '보너스 카페 고르기']]) {
        await p.tap(q); await p.calm(900); const r = await 몫(p, '#panel'); ok(r.모두 > 8, 이름 + ' 화면의 글자를 못 셈'); 모두 += r.모두; 미리 += r.미리; if (r.미리 < r.모두) 없음[이름] = r.없음; await p.home(); await wait(400);
      }
      ok(미리 / 모두 >= .75, '다섯 화면의 글자 ' + 모두 + '개 가운데 ' + 미리 + '개만 미리 배치됨. 없는 것 ' + JSON.stringify(없음));
    }, { 길이: 70000 }],
    ['B1366', '들어오자마자 눌러도 소리 장치를 누르는 순간에 만들지 않고, 화면이 뜬 뒤에 만들어 둠', async (p) => {
      await p.before(지켜보기); await p.go('', { fly: false, calm: 1 }); await p.tap('[data-tab=me]', { calm: 0 }); await p.until('window.__장치.length>0', 9000, '누른 뒤에 소리 장치를 만들지 않음'); const l = await p.run('window.__장치'); ok(l.length === 1 && l[0] === '', '소리 장치를 만든 때 ' + JSON.stringify(l));
    }],
  ]);
  add('로그인한 뒤 계정 기록이 늦을 때', { 전체: true, phone: phone(null, SPOT.강남, { store: { 'cafemap.coach': undefined, 'cafemap.locAsk': undefined, 'cafemap.locOk': undefined, 'cafemap.lastMe': undefined } }), seed: (db, now) => people(db, now, NEW), start: async () => {} }, [
    ['B1389', '쓰던 계정의 기록이 늦게 와도 위치를 묻는 창이 다시 오셨네요 창에 지워지지 않고 그 뒤에 나옴', async (p) => {
      await p.before(() => { Permissions.prototype.query = function (d) { return Promise.resolve({ state: d.name === 'geolocation' ? 'prompt' : 'granted', addEventListener() {} }); }; });
      await p.cdp('Page.navigate', { url: 'https://cafemap.kr/' }); await p.sees('로그인 없이 보기', { in: '#login.first', ms: 12000 }); await p.until('!document.getElementById("splash")', 9000, '시작 화면이 걷히지 않음'); await p.until('window.__gsi', 6000, '구글 로그인을 못 불러옴');
      p.world.slow.set('/v2/favx', 5000); await p.run(() => { __gsi.callback({ credential: 'x' }); });
      await p.sees('다시 오셨네요', { in: '#xinfo', ms: 15000 }); p.world.slow.delete('/v2/favx'); await p.tap('확인', { in: '#xinfo', calm: 0 }); await p.sees('내 근처 카페부터 보여 드릴게요', { in: '#xinfo', ms: 9000, what: '위치를 묻는 창이 다시 나오지 않음' }); await p.look();
    }, { 길이: 70000 }],
  ]);
}

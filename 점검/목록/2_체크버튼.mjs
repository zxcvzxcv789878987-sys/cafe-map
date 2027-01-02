// 보내기, 올리기 버튼은 누르자마자 로딩 없이 체크로 바뀌고 일은 뒤에서 한다. 못 보냈으면 쓴 글이 남은 창으로 돌아온다(B1320)
import { ok, same, openCafe, wait, 사람 } from '../틀/손.mjs';
const { ME, PAL, SPOT, phone, people } = 사람;
// 버튼을 누르고 바로 본 모습: 체크, 로딩, 폭
const 누름 = async (p, css, 글) => {
  const r = await p.run((c, t) => { const b = [...document.querySelectorAll(c)].filter((x) => x.textContent.trim() === t && x.getBoundingClientRect().width).pop(); if (!b) return null; const w = b.getBoundingClientRect().width; b.click(); return { 체크: !!b.querySelector('.okmk'), 로딩: !!b.querySelector('.spin1'), 글자: b.textContent.trim(), 폭: Math.round(b.getBoundingClientRect().width - w), 흐림: getComputedStyle(b).opacity }; }, css, 글);
  ok(r, 글 + ' 버튼이 없음'); same(JSON.stringify(r), JSON.stringify({ 체크: true, 로딩: false, 글자: '', 폭: 0, 흐림: '1' }), 글 + '를 누른 바로 뒤 버튼');
};
// 그 주소에 쓰는 것만 ms 뒤에 끊는다. ms가 없으면 되돌린다
const 늦게끊기 = (p, at, ms) => p.run((a, n) => { window.__f0 = window.__f0 || window.fetch; window.fetch = n ? function (u, o) { const s = String((u && u.url) || u); return s.includes(a) ? new Promise((_, no) => setTimeout(() => no(new TypeError('Failed to fetch')), n)) : window.__f0.apply(this, arguments); } : window.__f0; }, at, ms);
const 토스트 = (p) => p.run(() => { const t = document.getElementById('toast'); return t && !t.hidden ? t.textContent : ''; });
const 됨 = async (p, fn, why, ms = 9000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await fn()) return; await wait(100); } ok(0, why); };
const 문의창 = async (p) => { await p.home(); await p.tap('[data-tab=me]'); await p.tap(/^문의와 제보/, { in: '#panel' }); await p.tap(/^문의하기/, { in: '#xinfo' }); };
const 문의들 = (p) => Object.values(p.world.db.get('v2/feedback') || {}).filter((x) => x.k !== 'report').length;

export default function (add) {
  add('체크로 바뀌는 버튼', { phone: phone(ME, SPOT.강남), seed: (db, now) => people(db, now, ME, PAL) }, [
    ['B1320', '문의를 보내면 바로 체크로 바뀐 뒤 보냈다고 나오고, 뒤에서 못 보냈으면 쓴 글이 남은 창으로 돌아와 다시 보낼 수 있음', async (p) => {
      await 문의창(p); await p.type('지도가 잘 보여요', '#xinfo textarea'); await 누름(p, '#xinfo .two button', '보내기'); await p.sees('문의를 보냈어요', { in: '#xinfo', ms: 1500 }); await p.look(); await p.tap('확인', { in: '#xinfo' }); const n = 문의들(p);
      await 문의창(p); await p.type('두 번째 문의예요', '#xinfo textarea'); await 늦게끊기(p, '/v2/feedback', 1500); await 누름(p, '#xinfo .two button', '보내기'); await p.sees('문의를 보냈어요', { in: '#xinfo', ms: 1500 });
      await 됨(p, () => p.run(() => { const t = document.querySelector('#xinfo textarea'); return !!t && t.value === '두 번째 문의예요'; }), '쓴 글이 남은 창으로 돌아오지 않음', 40000); await p.sees(/문의를 보내지 못했어요/); p.errs.length = 0; ok(!await p.has('문의를 보냈어요', '#xinfo'), '보냈다는 창이 남음'); await p.look();
      await 늦게끊기(p, '', 0); await 누름(p, '#xinfo .two button', '보내기'); await p.sees('문의를 보냈어요', { in: '#xinfo', ms: 1500 }); await p.tap('확인', { in: '#xinfo' }); await 됨(p, () => 문의들(p) === n + 1, '다시 보낸 문의가 서버에 하나 더 있지 않음: ' + 문의들(p) + ' ' + n);
    }, { 길이: 90000 }],
    ['B1320', '못 보냈을 때 다른 창을 보고 있으면 그 창이 닫힌 뒤에 쓴 글이 남은 창으로 돌아옴', async (p) => {
      await p.go(''); await 문의창(p); await p.type('나중에 돌아올 글', '#xinfo textarea'); await 늦게끊기(p, '/v2/feedback', 1800); await 누름(p, '#xinfo .two button', '보내기'); await p.tap('확인', { in: '#xinfo', calm: 0 }); await p.tap(/^브랜드 도감/, { in: '#panel', calm: 0 });
      await p.sees(/문의를 보내지 못했어요/, { ms: 40000 }); p.errs.length = 0; await wait(900); ok(!await p.has({ css: '#xinfo textarea' }), '보고 있던 도감을 덮음'); await p.back();
      await 됨(p, () => p.run(() => { const t = document.querySelector('#xinfo textarea'); return !!t && t.value === '나중에 돌아올 글'; }), '도감을 닫아도 쓴 글이 돌아오지 않음'); await 늦게끊기(p, '', 0); await p.run(() => { document.querySelector('#xinfo textarea').value = ''; }); await p.home();
    }, { 길이: 90000 }],
    ['B1320', '피드 올리기는 바로 체크로 바뀐 뒤 창이 닫히고 토스트 없이 카드에 보이며, 못 올렸으면 쓴 글이 남은 창으로 돌아옴', async (p) => {
      await p.go(''); await openCafe(p); await p.drag(188, 440, 188, 60, 160); await p.tap('피드', { in: '.otseg' }); await p.tap('첫 피드 올리기', { in: '#panel' }); await p.type('창가 자리가 넓고 조용해요', '.cmta'); await 늦게끊기(p, '/v2/comm/', 1200); await 누름(p, '.fdw button', '올리기');
      await 됨(p, () => p.run(() => !document.querySelector('.fdw')), '0.65초 뒤에도 창이 그대로임', 1600); await 됨(p, () => p.run(() => { const t = document.querySelector('#cmsheet .cmta'); return !!t && t.value === '창가 자리가 넓고 조용해요'; }), '쓴 글이 남은 창으로 돌아오지 않음', 40000); await p.sees(/올리지 못했어요/); p.errs.length = 0; await p.look();
      await 늦게끊기(p, '', 0); await 누름(p, '.fdw button', '올리기'); await 됨(p, () => p.run(() => !document.querySelector('.fdw')), '창이 안 닫힘', 3000); await p.sees(/창가 자리가 넓고/, { in: '#panel', ms: 8000 }); ok(!/올렸어요/.test(await 토스트(p)), '올렸다는 토스트가 뜸');
    }, { 길이: 90000 }],
  ]);
}

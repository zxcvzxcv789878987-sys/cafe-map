// 다른 방이 바꾼 화면을 훑다가 찾은 버그(2026-12-24)
import { ok, near, top, search, route, wait, 사람 } from '../틀/손.mjs';
import { RELAY } from '../예시/답.mjs';
const { ME, SPOT, phone, people } = 사람;
const 버스 = { 'cafemap.rtLast': 'transit' }, seed = (db, now) => people(db, now, ME);
const 가운데 = (p, css) => p.run((c) => { const r = document.querySelector(c).getBoundingClientRect(), b = document.querySelector('.rvl').getBoundingClientRect(); return Math.round(r.top + r.height / 2 - b.top - b.height / 2); }, css);
export default function (add) {
  add('역의 노선 창', { 전체: true, phone: phone(ME, SPOT.강남), seed }, [
    ['B1029', '역의 노선 창을 열면 창이 다 올라온 뒤에도 보던 역이 가운데 있음', async (p) => {
      const h = '보정역'; const w = (k, a, e) => ({ k, h: a + ' 방면', t: [[420, e + '행', '', 0, 0, 0, '6201', '', 0, '오리', '', '', '', 0, 0, '']], m: [], f: '05:30', e: '00:20', et: e }); p.answer('/sub', (q, now) => ({ ts: now, day: '01', hol: 0, hd: 1, L: [{ l: '수인분당선', rt: 1, ag: 3, g: [w('U', '죽전', '왕십리'), w('D', '구성', '인천')] }] })); p.answer('/subpos', (q, now) => ({ ts: now, age: 2, off: 0, t: [['오리', '1', '1', '인천', '6201', '', '', now - 2000]] }));
      await search(p, h, /^보정역.*수인분당선/); await p.tap({ css: '#nsheet .substrip button.sd.r' }); await p.sees({ css: '#nsheet .rvl .rs.cur' }, { ms: 6000 }); await wait(1300); near(await 가운데(p, '#nsheet .rvl .rs.cur'), 0, 45, '노선 창 가운데에서 보던 역까지'); await p.look();
    }],
  ]);
  add('폭이 좁은 폰의 고른 길', { 전체: true, phone: { ...phone(ME, SPOT.판교, { store: 버스 }), w: 360, h: 740 }, seed }, [
    ['B1037', '고른 길 시트의 내용을 내려 보다 반으로 내리면 맨 위의 시간부터 다시 보임', async (p) => {
      await route(p, '강남역'); await p.tap({ css: '.trrow' }, { nth: 2 }); await p.calm(2000); let y = await top(p); await p.drag(180, y + 20, 180, 80, 220); await p.calm(1200); const s = await p.run(() => { const e = document.querySelector('#panel .rtbody'); e.scrollTop = 1e5; return e.scrollTop; }); ok(s > 10, '시험 준비: 내용이 내려가지 않음 ' + s);
      y = await top(p); await p.drag(180, y + 20, 180, y + 320, 220); await p.calm(1500); const v = await p.run('document.querySelector("#panel .rtbody").scrollTop'); ok(v < 1, '반으로 내린 뒤에도 내용이 ' + v + 'px 내려가 있음'); await p.look(); await p.home();
    }],
    ['B1038', '하차 알림의 토스트와 동그란 버튼이 겹치지 않음', async (p) => {
      p.answer('/transit', (q) => { const d = RELAY['/transit'](q); d.r.forEach((x) => x.s.forEach((g) => { if (g.m === 'B') { g.c = 1; g.ns = [g.a, g.b]; } })); return d; }); await p.size(812, 375);
      await route(p, '강남역'); await p.tap({ css: '.trrow' }, { nth: 1 }); await p.calm(1500); await p.tap('하차 알림', { in: '#panel', calm: 0 }); await p.sees({ css: '#toast' }); await p.sees({ css: '#alfab' }); await wait(500); const a = await p.rect('#toast'), b = await p.rect('#alfab'); ok(a.b <= b.y || a.r <= b.x, '토스트가 버튼을 덮음 ' + JSON.stringify([a, b]));
      await p.home(); await p.tap('#alfab'); await p.tap(/끄기$/, { in: '#omenu' }); p.world.answers.delete('/transit'); await p.size();
    }],
  ]);
  add('컴퓨터의 길 목록', { 전체: true, phone: { ...phone(ME, SPOT.판교, { store: 버스 }), phone: 'pc', w: 1366, h: 768 }, seed }, [
    ['B1039', '컴퓨터에서 맨 아래 길을 고르면 펼친 내용이 목록 안에 보임', async (p) => {
      await route(p, '강남역'); await p.tap({ css: '.trrow' }, { nth: 2 }); await p.calm(2000); await wait(600); const r = await p.run(() => { const s = document.querySelector('#panel .rtbody').getBoundingClientRect(), a = document.querySelector('.trrow.on'), t = a.getBoundingClientRect(), b = a.nextElementSibling.getBoundingClientRect(); return { 위: Math.round(t.top - s.top), 보임: Math.round(Math.min(b.bottom, s.bottom) - b.top), 전체: Math.round(b.height), 목록: Math.round(s.height) }; });
      ok(r.위 >= -1 && r.보임 >= Math.min(r.전체, r.목록 - 120), '고른 길이 덜 보임 ' + JSON.stringify(r)); await p.look();
    }],
  ]);
}

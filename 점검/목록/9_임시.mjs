// B1374 피드에 1분까지 영상 올리기: 고르기, 길이, 폰에서 줄이기, 올리기, 재생, 지우기. 사용자 2027-01-02, 2027-01-03
import { readFileSync } from 'node:fs';
import { ok, same, near, wait, openCafe, 사람 } from '../틀/손.mjs';
const { ME, SPOT, phone, people } = 사람, VID = 'abcdef01000000000v';
const 까지 = async (f, ms, why) => { for (let k = 0; k < ms / 100; k++) { if (await f()) return; await wait(100); } throw new Error(why); };
const 영상 = () => readFileSync(new URL('../예시/영상.mp4', import.meta.url)), 그림 = (p, n) => p.shot('점검/결과/그림1374/' + n + '.jpg');
const 글 = (p) => Object.entries(p.world.db.get('v2/comm') || {}).filter(([, q]) => q.a === ME.u);
const 묻기 = (p, a) => p.world.asked.filter((x) => x.p === a && x.m === 'POST').length;
const 적기 = (p, t) => p.run((t) => { const e = document.querySelector('.fdw .cmta'); e.value = t; e.dispatchEvent(new Event('input', { bubbles: true })); }, t);
const 준비 = async (p, why) => {
  let n = 0; p.answer('/pic', () => ({ ok: 1, id: 'abcdef01' + String(++n).padStart(10, '0') })); p.answer('/pic/del', () => ({ ok: 1 })); p.answer('/pic/vid/del', () => ({ ok: 1 })); p.answer('/pic/vid', () => (why ? { ok: 0, why } : { ok: 1, id: VID }));
  p.world.files.set('점검영상.mp4', 영상);
  // 올린 본문을 모아 두고, 서버의 영상 주소는 점검 영상으로 바꿔 튼다
  await p.run(() => { const f = window.fetch; window.fetch = function (u, o) { if (/\/pic\/vid\?/.test(String(u))) { window.__v = o.body; window.__h = o.headers.Authorization; window.__u = String(u); } return f.apply(this, arguments); }; const d = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'src'); Object.defineProperty(HTMLMediaElement.prototype, 'src', { ...d, set(x) { d.set.call(this, /\/pic\/vid\//.test(x) ? (window.__p = x, '/점검영상.mp4') : x); } }); });
};
const 창 = async (p) => { await openCafe(p); await p.drag(188, 440, 188, 60, 160); await p.tap('피드', { in: '.otseg' }); await p.calm(500); await p.tap(await p.has('첫 피드 올리기', '#panel') ? '첫 피드 올리기' : '올리기', { in: '#panel' }); await p.sees({ css: '.stkday' }); await p.calm(600); };
const 고르기 = (p) => p.run(async () => { const b = await (await fetch('/점검영상.mp4')).blob(), d = new DataTransfer(), i = document.querySelector('.fdw input[accept="video/*"]'); d.items.add(new File([b], 'a.mp4', { type: 'video/mp4' })); i.files = d.files; i.dispatchEvent(new Event('change')); });
const 칸 = (p) => p.run(() => { const r = (q) => { const b = document.querySelector(q).getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom].map(Math.round); }; return { bar: r('.vcbar'), sel: r('.vcsel'), t: document.querySelector('.vcln').textContent, e: [...document.querySelectorAll('.vcen span')].map((x) => x.textContent).join() }; });
// 오른쪽 손잡이를 끌어 6초쯤으로 줄인다
const 줄이기 = async (p) => { const q = await 칸(p), y = (q.bar[1] + q.bar[3]) / 2, w = q.bar[2] - q.bar[0]; await p.drag(q.sel[2] - 6, y, q.bar[0] + w * 6 / 70 + 8, y, 500); await p.calm(500); };
export default function (add) {
  const seed = (db, now) => people(db, now, ME);
  add('피드에 영상 올리기', { phone: phone(ME, SPOT.강남), seed, 전체: true }, [
    ['B1374', '70초 영상을 고르면 1분까지만 남고, 길이를 줄여 올리면 줄인 영상과 첫 장면이 글에 붙고, 피드에서 눌러야 재생함', async (p) => {
      await 준비(p); await 창(p); ok(await p.has('영상', '.fdw .cmthumbs'), '영상 칸이 없음'); await p.look(); await 그림(p, '1_올리기');
      await 고르기(p); await p.sees({ css: '#vcut' }, { ms: 15000 }); await wait(2500); await p.calm(600); let q = await 칸(p); same(q.t + ' ' + q.e, '1분 0:00,1:00', '처음 고른 길이'); ok(q.sel[2] < q.bar[2] - 10 && q.bar[0] >= 30 && q.bar[2] <= 345, '고른 칸의 자리 ' + JSON.stringify(q)); await p.look(); await 그림(p, '2_길이');
      const y = (q.bar[1] + q.bar[3]) / 2; await p.drag(180, y, 260, y, 400); await p.calm(300); q = await 칸(p); same(q.t + ' ' + q.e, '1분 0:10,1:10', '가운데를 끌면 길이 그대로 옮겨짐'); await p.back(); await p.gone({ css: '#vcut' }); ok(await p.has({ css: '.fdw .cmta' }), '뒤로 가니 올리기 창도 닫힘');
      await 고르기(p); await p.sees({ css: '#vcut' }, { ms: 15000 }); await wait(800); await 줄이기(p); q = await 칸(p); const 초 = parseInt(q.t, 10); near(초, 6, 2, '줄인 길이'); await 그림(p, '3_줄인길이'); await p.tap('완료', { in: '#vcut' }); await p.gone({ css: '#vcut' }, { ms: 8000 });
      await p.sees({ css: '.fdw .cmth .vdt' }); same(await p.run(() => document.querySelector('.cmth .vdt').textContent), '0:0' + 초, '칸의 길이'); await 그림(p, '4_줄이는중'); ok(!(await p.run(() => [...document.querySelectorAll('.fdwadd')].some((b) => b.textContent === '영상'))), '한 개를 붙였는데 영상 칸이 남음'); await 적기(p, '라테 만드는 모습을 볼 수 있어요');
      await 까지(() => p.run(() => !document.querySelector('.cmth .vdr')), 60000, '영상을 줄이지 못함'); await p.look(); await 그림(p, '5_다줄임'); await p.tap('올리기', { in: '.fdw' }); await 까지(() => 글(p).length, 20000, '글이 올라가지 않음');
      const [id, g] = 글(p)[0]; same(JSON.stringify([g.v.i, g.v.s, g.v.p === Object.values(g.p)[0]]), JSON.stringify([VID, 초, true]), '글의 영상 ' + JSON.stringify(g));
      const m = await p.run(async () => { const a = new Uint8Array(await window.__v.arrayBuffer()), s = new TextDecoder('latin1').decode(a), v = new DataView(a.buffer), l = []; for (let o = 0; o < a.length; o += v.getUint32(o)) l.push(s.slice(o + 4, o + 8)); const e = document.createElement('video'); e.src = URL.createObjectURL(window.__v); await new Promise((r, j) => { e.onloadedmetadata = r; e.onerror = () => j(new Error('재생 안 됨')); }); return { l: l.join(), t: /TestTitle|udta|Lavf/.test(s), len: e.duration, h: /^Bearer t-/.test(window.__h), u: /[?&]n=[0-9a-z]{10}$/.test(window.__u) && !/t-u/.test(window.__u), n: a.length }; });
      same([m.l, m.t, m.h, m.u].join('|'), 'ftyp,moov,mdat|false|true|true', '올린 파일 ' + JSON.stringify(m)); near(m.len, 초, .8, '올린 영상의 길이');
      await p.gone({ css: '.cmsheet' }); await p.sees({ css: '#panel .fdc .fdm' }, { ms: 9000 }); await p.calm(900); await p.look(); await 그림(p, '6_모아보기'); await p.tap({ css: '#panel .fdc' }); await p.sees({ css: '#fdview .vdp' }); await p.calm(600); ok(!await p.has({ css: '.vdv' }), '누르지 않았는데 재생함'); await p.look(); await 그림(p, '7_피드');
      await p.run(() => document.querySelector('#fdview .vdb').click()); await 까지(() => p.run(() => { const v = document.querySelector('.vdv'); return v && v.currentTime > .3; }), 9000, '재생되지 않음'); ok(await p.run((i) => window.__p.endsWith('/pic/vid/' + i + '.mp4'), VID), '영상 주소'); await 그림(p, '8_재생'); await p.back(); await p.gone({ css: '#fdview' }); ok(!await p.has({ css: '.vdv' }), '닫았는데 영상이 남음');
      await p.calm(500); await p.tap({ css: '#panel .fdc' }); await p.sees({ css: '#fdview .vdp' }); await p.run(() => { const b = [...document.querySelectorAll('#fdview .psmenu button')].find((b) => b.textContent === '삭제'); b.click(); b.click(); }); await 까지(() => !p.world.db.get('v2/comm/' + id), 6000, '글이 남음'); await 까지(() => 묻기(p, '/pic/vid/del') === 1, 5000, '영상을 지우지 않음');
    }, { 길이: 150000 }],
  ]);
  add('영상 올리기가 안 될 때', { phone: phone(ME, SPOT.강남), seed, 전체: true }, [
    ['B1374', '하루 세 개를 넘으면 알리고 쓴 것이 창에 남고, 앱이 꺼졌다 켜져도 줄인 영상이 남아 있음', async (p) => {
      await 준비(p, 'day'); await 창(p); await 고르기(p); await p.sees({ css: '#vcut' }, { ms: 15000 }); await wait(800); await 줄이기(p); await p.tap('완료', { in: '#vcut' }); await p.sees({ css: '.fdw .cmth .vdt' }, { ms: 8000 }); await 적기(p, '라테 만드는 모습을 볼 수 있어요'); await 까지(() => p.run(() => !document.querySelector('.cmth .vdr')), 60000, '영상을 줄이지 못함');
      await p.tap('올리기', { in: '.fdw' }); await p.sees('영상은 하루에 3개까지 올릴 수 있어요', { ms: 15000 }); await wait(700); same(await p.run(() => document.querySelector('.fdw .cmta').value), '라테 만드는 모습을 볼 수 있어요', '창에 남은 글'); same(글(p).length, 0, '올라간 글'); await 까지(() => 묻기(p, '/pic/del') >= 1, 5000, '먼저 올라간 첫 장면을 지우지 않음'); await p.look();
      await p.go(''); await 준비(p); await 창(p); await p.sees({ css: '.fdw .cmth .vdt' }, { ms: 5000, what: '줄인 영상이 남지 않음' }); await p.tap('올리기', { in: '.fdw' }); await 까지(() => 글(p).length, 20000, '다시 올리지 못함'); ok(글(p)[0][1].v, '글에 영상이 없음');
    }, { 길이: 120000 }],
    ['B1374', '영상이 아닌 파일을 고르면 알리고, 영상을 빼면 다시 고를 수 있음', async (p) => {
      await p.go(''); await 준비(p); await 창(p);
      await p.run(() => { const d = new DataTransfer(), i = document.querySelector('.fdw input[accept="video/*"]'); d.items.add(new File(['x'.repeat(900)], 'a.mp4', { type: 'video/mp4' })); i.files = d.files; i.dispatchEvent(new Event('change')); }); await p.sees('이 폰에서 열 수 없는 영상이에요', { ms: 9000 });
      await 고르기(p); await p.sees({ css: '#vcut' }, { ms: 15000 }); await wait(800); await 줄이기(p); await p.tap('완료', { in: '#vcut' }); await p.sees({ css: '.fdw .cmth .vdt' }, { ms: 8000 }); await p.run(() => document.querySelector('.cmthx').click()); await wait(300); ok(await p.run(() => !document.querySelector('.fdw .cmth') && [...document.querySelectorAll('.fdwadd')].some((b) => b.textContent === '영상')), '뺐는데 칸이 돌아오지 않음'); await wait(2500); ok(!await p.has(/줄이지 못했어요/), '뺀 영상을 줄이지 못했다고 알림');
    }, { 길이: 90000 }],
  ]);
  add('커뮤니티 글의 영상', { phone: phone(ME, SPOT.강남), seed, 전체: true }, [
    ['B1374', '커뮤니티 글에도 영상을 붙이면 줄어들고, 빼면 영상 줄이 돌아오고, 올리면 글에서 눌러 재생함', async (p) => {
      const h = ((p.world.over && p.world.over['index.html']) || await p.net.file('index.html')).toString('utf8'), a = 'COMM_STAGE = (function () {'; same(h.split(a).length, 2, '커뮤니티를 여는 자리'); p.world.files.set('index.html', () => Buffer.from(h.replace(a, 'COMM_STAGE = 2 || (function () {')));
      await p.go(''); await 준비(p); await p.tap('[data-tab=comm]'); await p.sees('글쓰기', { ms: 9000 }); await p.calm(700); await p.tap('글쓰기'); await p.sees({ css: '.cmsheet .cmta' }); await p.calm(600); const 줄 = () => p.run(() => [...document.querySelectorAll('.cmsheet .cmopt')].filter((b) => b.offsetHeight).map((b) => b.querySelector('b').textContent).join()); same(await 줄(), '카페 붙이기,사진,영상', '고르는 줄'); await p.look(); await 그림(p, '9_커뮤니티');
      const 붙이기 = async () => { await p.run(async () => { const b = await (await fetch('/점검영상.mp4')).blob(), d = new DataTransfer(), i = document.querySelector('.cmsheet input[accept="video/*"]'); d.items.add(new File([b], 'a.mp4', { type: 'video/mp4' })); i.files = d.files; i.dispatchEvent(new Event('change')); }); await p.sees({ css: '#vcut' }, { ms: 15000 }); await wait(800); await 줄이기(p); await p.tap('완료', { in: '#vcut' }); await p.sees({ css: '.cmsheet .cmth .vdt' }, { ms: 8000 }); };
      await 붙이기(); same(await 줄(), '카페 붙이기,사진', '영상을 붙인 뒤의 줄'); await p.run(() => document.querySelector('.cmsheet .cmthx').click()); await wait(300); same(await 줄(), '카페 붙이기,사진,영상', '영상을 뺀 뒤의 줄'); await 붙이기();
      await p.run(() => { const e = document.querySelector('.cmsheet .cmta'); e.value = '라테 만드는 모습을 볼 수 있어요'; e.dispatchEvent(new Event('input', { bubbles: true })); }); await p.calm(300); await 그림(p, '10_커뮤니티영상'); await p.tap('올리기', { in: '.cmsheet' }); await 까지(() => 글(p).length, 60000, '글이 올라가지 않음'); const g = 글(p)[0][1]; ok(g.v && g.v.i === VID && g.v.p === Object.values(g.p)[0], '글의 영상 ' + JSON.stringify(g));
      await p.gone({ css: '.cmsheet' }, { ms: 9000 }); await p.sees('라테 만드는 모습을 볼 수 있어요', { ms: 9000 }); await p.calm(700); await p.look(); await 그림(p, '11_커뮤니티글');
    }, { 길이: 120000 }],
    ['B1374', '서버 규칙: 1분이 넘는 영상, 글에 없는 사진을 첫 장면으로 적은 영상, 남의 글에 붙인 영상, 수정됨 없이 바꾼 영상은 막힘', async (p) => {
      const db = p.world.db, sv = { '.sv': 'timestamp' }, P1 = 'abcdef010000000001', now = p.net.clock.now(), 새 = (v, n) => !db.write('v2/comm/ruletest' + n, { a: ME.u, n: ME.n, lv: 6, t: sv, x: '예시 글이에요', d: 'exdong', dn: '역삼동', p: [P1], v }, ME.u), v = { i: VID, s: 60, p: P1 };
      ok(새(v, '01'), '맞는 영상이 막힘'); same([새({ ...v, s: 61 }, '02'), 새({ ...v, s: 0 }, '03'), 새({ ...v, i: 'x' }, '04'), 새({ ...v, p: 'abcdef010000000009' }, '05'), 새({ i: VID, s: 5 }, '06'), 새({ ...v, z: 1 }, '07')].join(), 'false,false,false,false,false,false', '막혀야 하는 새 영상');
      db.set('v2/comm/mypost000001', { a: ME.u, n: ME.n, lv: 6, t: now - 9e6, x: '예시 글이에요', d: 'exdong', dn: '역삼동', p: [P1], v }); const c = 'v2/comm/mypost000001', w = (x, u) => !db.write(c, x, u, true); same([w({ v: { ...v, s: 5 } }, ME.u), w({ v: { ...v, s: 5 }, ed: sv }, 'u-other'), w({ v: { ...v, s: 5 }, ed: sv }, ME.u), w({ v: null, ed: sv }, ME.u)].join(), 'false,false,true,true', '영상 바꾸기');
    }],
  ]);
}

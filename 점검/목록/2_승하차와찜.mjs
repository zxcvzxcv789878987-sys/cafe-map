// 승하차 알림과 찜. 사용자가 찾았던 버그를 한 줄씩
import { ok, same, near, openCafe, route, search, wait, 사람 } from '../틀/손.mjs';
import { RELAY } from '../예시/답.mjs';
const { ME, SPOT, phone, people } = 사람;
const bell = async (p) => { await search(p, '강남역', /정류장 번호/); await p.sees('146', { in: '#nsheet' }); await p.tap('승차 알림 받기', { in: '#nsheet', nth: 1 }); await p.sees(/도착 \d+분 전에 알려 드릴게요/, { in: '#nsheet' }); await p.home(); await p.sees({ css: '#alfab' }); };
export default function (add) {
  add('승차 알림', { phone: phone(ME), seed: (db, now) => people(db, now, ME), 전체: true }, [
    ['B805 B835', '이미 울렸거나 다른 폰에서 바꾼 승차 알림은 앱에 들어오면 꺼져 있음', async (p) => {
      for (const [say, v] of [['이미 울린', { ok: 1, on: false }], ['다른 폰에서 바꾼', { ok: 1, on: true, k: 'anotherboard01' }]]) { p.world.answers.delete('/push/board'); await bell(p); await p.leave(); p.answer('/push/board', (q, now, b) => b && b.q ? v : { ok: 1, k: 'exampleboard01' }); await wait(300); await p.enter(); await p.gone({ css: '#alfab' }, { ms: 5000 }).catch(() => { throw new Error(say + ' 승차 알림이 켜진 채로 남음'); }); }
      p.world.answers.delete('/push/board');
    }],
    ['B585 B467', '펼친 알림은 접기로 줄어들고, 버튼을 끌어도 탭 바를 덮지 않음', async (p) => {
      await bell(p); await p.tap('#alfab'); await p.look(); const m = await p.rect('#omenu'), t = (await p.rect('#tabbar')).y; ok(m.b <= t, '펼친 알림이 탭 바를 덮음 ' + m.b + ' > ' + t); await p.tap('접기', { in: '#omenu', calm: 0 }); await wait(620); ok(!await p.has({ css: '#omenu' }), '접기를 눌러도 0.6초 안에 안 접힘');
      const b = await p.rect('#alfab'); await p.drag(b.x + b.w / 2, b.y + b.h / 2, 60, 790, 400); await p.calm(1500); const c = await p.rect('#alfab'); ok(c.b <= t + .5, '버튼이 탭 바 위로 겹침 ' + c.b + ' > ' + t); await p.look({ skip: ['#alfab'] }); await p.tap('#alfab'); await p.tap('끄기'); await p.gone({ css: '#alfab' });
    }],
  ]);
  add('하차 알림', { phone: phone(ME, SPOT.판교, { store: { 'cafemap.rtLast': 'transit' } }), seed: (db, now) => people(db, now, ME), 전체: true }, [
    ['B794 B420 B771', '한 정거장 전에 켜면 바로 내리라고 하고, 알림 이름은 내릴 곳이고, 누르면 내릴 곳이 보임', async (p) => {
      const M = [(127.1106 + 127.0269) / 2 + .004, (37.3941 + 37.4972) / 2], B = [127.0269, 37.4972]; await route(p, '강남역'); await p.tap({ css: '.trrow' }, { nth: 1 }); await p.move([M[0] + (B[0] - M[0]) * .9, M[1] + (B[1] - M[1]) * .9], { speed: 9 }); await wait(500); await p.tap('하차 알림', { in: '#panel', calm: 0 }); await p.sees('다음에 바로 내려야 해요', { ms: 3000 });
      await p.home(); await p.tap('#alfab'); await p.sees(/강남역/, { in: '#omenu', what: '알림에 내릴 곳이 없음' }); await p.look(); await p.tap(/강남역/, { in: '#omenu' }); await wait(2200); await p.calm(2000, 1);
      const q = await p.run((b) => { const z = cafeMap.project(b); return [z.x, z.y]; }, B); ok(q[0] > 0 && q[0] < 375 && q[1] > 60 && q[1] < 740, '눌러도 내릴 곳이 화면에 안 들어옴 ' + q.map(Math.round)); await p.home(); await p.tap('#alfab'); await p.tap(/끄기$/, { in: '#omenu' }); await p.move(SPOT.판교, { speed: null });
    }],
  ]);
  // B1171 하차 알림은 로그인과 위치 권한이 모두 있어야 켜진다
  const 하차 = async (p) => { await p.go(''); await route(p, '강남역'); await p.tap({ css: '.trrow' }, { nth: 1 }); await p.sees({ css: '#panel .offr .alp' }); await p.tap('하차 알림', { in: '#panel' }); }, 켬 = (p) => p.run('!!localStorage.getItem("cafemap.ride") && localStorage.getItem("cafemap.ride") !== "null"');
  add('하차 알림, 로그인 전', { phone: phone(null, SPOT.판교, { store: { 'cafemap.rtLast': 'transit' } }) }, [
    ['B1171', '로그인하지 않고 하차 알림을 누르면 로그인 창이 뜨고, 로그인하면 이어서 켜짐', async (p) => {
      await 하차(p); await p.sees('로그인하고 알림 받기', { in: '#login' }); await p.look(); ok(!await 켬(p), '로그인하지 않았는데 하차 알림이 켜짐'); await p.until('!!window.__gsi', 6000, '구글 단추가 안 뜸'); await p.run(() => window.__gsi.callback({ credential: 'example' })); await p.sees({ css: '#alfab' }, { ms: 9000, what: '로그인한 뒤 하차 알림이 이어서 켜지지 않음' }); ok(await 켬(p), '하차 알림이 적히지 않음');
    }, { 길이: 40000 }],
  ]);
  add('하차 알림, 위치 권한', { phone: phone(ME, SPOT.판교, { store: { 'cafemap.rtLast': 'transit' } }), seed: (db, now) => people(db, now, ME) }, [
    ['B1171', '위치 권한이 없으면 하차 알림이 켜지지 않고 위치 켜는 법이 뜨고, 허용하면 켜짐', async (p) => {
      for (const 전 of [1, 0]) {
        await p.run((v) => { localStorage.setItem('cafemap.locOk', v); }, 전); await p.run(() => { __geo.mode = 'deny'; }); await p.go('');
        await p.run(() => { __geo.mode = 'deny'; }); await route(p, '강남역'); await p.tap({ css: '.trrow' }, { nth: 1 }); await p.run(() => { __geo.mode = 'deny'; const o = Date.now; Date.now = () => o() + 12e4; }); await p.tap('하차 알림', { in: '#panel' }); await p.sees('위치가 막혀 있어요', { ms: 6000 }); await p.sees('하차 알림을 받으려면 위치를 허용해 주세요.'); await p.look(); await wait(300); ok(!await 켬(p) && !await p.has({ css: '#alfab' }), '위치 권한이 없는데 하차 알림이 켜져 있음');
        await p.tap('확인', { in: '#xinfo' });
      }
      await p.run(() => { __geo.mode = 'ok'; }); await p.tap('하차 알림', { in: '#panel' }); await p.sees({ css: '#alfab' }, { what: '위치를 허용했는데 켜지지 않음' }); await p.tap('하차 알림 켜짐', { in: '#panel' }); await p.gone({ css: '#alfab' });
    }, { 길이: 60000, 전체: true }],
    ['B1171', '위치 권한은 있는데 폰이 위치를 못 찾으면(지하) 하차 알림이 그대로 켜짐', async (p) => {
      await p.go(''); await route(p, '강남역'); await p.tap({ css: '.trrow' }, { nth: 1 }); await p.run(() => { __geo.mode = 'late'; const o = Date.now; Date.now = () => o() + 12e4; }); await p.tap('하차 알림', { in: '#panel' }); await p.sees({ css: '#alfab' }); await wait(700); ok(await 켬(p) && !await p.has('위치가 막혀 있어요'), '권한이 있는데 위치 켜는 법이 뜨거나 꺼짐'); await p.run(() => { __geo.mode = 'ok'; });
    }, { 길이: 30000 }],
  ]);
  add('하차 알림, 앱 껍데기의 위치 권한', { phone: phone(ME, SPOT.판교, { store: { 'cafemap.rtLast': 'transit', 'cafemap.shell': 2 } }), seed: (db, now) => people(db, now, ME), 전체: true }, [
    ['B1171', '앱의 위치 권한이 꺼져 있거나 폰이 10초 동안 답하지 않으면 하차 알림이 켜지지 않고 위치 켜는 법이 뜸', async (p) => {
      for (const st of ['denied', 'prompt']) {
        await p.run(() => { __geo.mode = 'ok'; }); await p.go(''); await route(p, '강남역'); await p.tap({ css: '.trrow' }, { nth: 1 });
        await p.run((st) => { __geo.mode = 'mute'; navigator.permissions.query = () => Promise.resolve({ state: st, addEventListener() {}, removeEventListener() {} }); const g = Storage.prototype.getItem; Storage.prototype.getItem = function (k) { return k === 'cafemap.locOk' ? '0' : g.call(this, k); }; const m = window.matchMedia; window.matchMedia = (q) => /standalone/.test(q) ? { matches: true, addEventListener() {}, removeEventListener() {} } : m.call(window, q); const o = Date.now; Date.now = () => o() + 12e4; }, st);
        const t = Date.now(); await p.tap('하차 알림', { in: '#panel' }); await p.sees('위치가 막혀 있어요', { ms: 15000 }); ok(st === 'denied' ? Date.now() - t < 5000 : Date.now() - t > 8000, st + '에서 창이 뜬 때가 다름 ' + (Date.now() - t)); await p.sees('하차 알림을 받으려면 위치를 허용해 주세요.'); await p.sees({ css: '#xinfo .two .pri' }); await p.look(); ok(!await 켬(p), '위치 권한이 없는데 하차 알림이 켜짐');
      }
    }, { 길이: 70000 }],
  ]);
  const A46 = [127.1106, 37.3941], B46 = [127.0269, 37.4972], M46 = [(A46[0] + B46[0]) / 2 + .004, (A46[1] + B46[1]) / 2], at46 = (t) => [M46[0] + (B46[0] - M46[0]) * t, M46[1] + (B46[1] - M46[1]) * t], ride46 = async (p, nth = 1) => { await p.move(SPOT.판교, { speed: null }); await p.go(''); if (await p.has('이스터 에그를 찾았어요')) await p.tap('확인'); if (await p.has({ css: '#alfab' })) { await p.tap('#alfab'); await p.tap(/끄기$/, { in: '#omenu' }); await p.gone({ css: '#alfab' }); } await route(p, '강남역'); await p.tap({ css: '.trrow' }, { nth }); await p.tap('하차 알림', { in: '#panel' }); await p.sees('하차 알림 켜짐', { in: '#panel' }); };
  add('승하차 알림을 폰 알림으로', { phone: phone(ME, SPOT.판교, { noti: 'granted', store: { 'cafemap.rtLast': 'transit' } }), seed: (db, now) => people(db, now, ME), 전체: true }, [
    ['B1167', '앱을 보는 동안 하차 알림은 1정거장 전에 폰 알림으로 한 번만 뜨고, 내릴 곳에 닿으면 떨림이나 문구 없이 꺼짐', async (p) => {
      await p.go(''); await p.run(() => { window.__ride = []; Object.defineProperty(navigator.serviceWorker, 'ready', { configurable: true, value: Promise.resolve({ active: { postMessage: (m) => window.__ride.push(m) }, pushManager: { getSubscription: () => Promise.resolve({ endpoint: 'https://x/e', toJSON: () => ({ endpoint: 'https://x/e' }) }) } }) }); });
      const 글 = () => p.run(() => window.__ride.filter((m) => m && m.type === 'ride').map((m) => m.title + (m.body || ''))), 물음 = () => p.asked('/push/ride').map((x) => (typeof x.body === 'string' ? JSON.parse(x.body) : x.body) || {}), 떨림 = () => p.run('window.__did.buzz');
      p.answer('/push/ride', () => ({ ok: 1, nw: 1 })); await route(p, '강남역'); await p.tap({ css: '.trrow' }, { nth: 1 }); await p.tap('하차 알림', { in: '#panel' }); await p.sees('하차 알림 켜짐', { in: '#panel' }); await wait(500); const c = await p.run('(function(){var g=JSON.parse(localStorage.getItem("cafemap.ride")).g;return g.c||g.p.length-1})()'); await p.move(at46(.3), { speed: 10 }); await wait(300); await p.move(at46(.88), { speed: 10 });
      for (let k = 0; k < 40 && !(await 글()).length; k++) await wait(100); const l = await 글(); ok(l.length === 1 && /^강남역까지 1(역|정거장) 남았어요!$/.test(l[0]), '1정거장 전의 폰 알림이 다름 ' + l.join('/') + ' 정거장 ' + c); const b0 = await 떨림(); await p.move(at46(.985), { speed: 9 }); await wait(500); await p.sees({ css: '#alfab.soon' }); await p.tap('#alfab'); await p.sees(/^강남역까지 1(역|정거장) 남았어요!/, { in: '#omenu', what: '내릴 곳 앞에서 1정거장 전 모습이 아님' }); await p.look(); await p.home();
      await p.move(at46(.999), { speed: 3 }); await wait(5600); await p.move(at46(.9995), { speed: 0 }); await p.until('!JSON.parse(localStorage.getItem("cafemap.ride")||"null")', 6000, '내릴 곳에 닿았는데 하차 알림이 켜져 있음'); ok(!await p.has(/하차 알림을 껐|지금 .*내리세요|[하승]차하셨나요/), '끄면서 말함'); same(await 떨림(), b0, '1정거장 전 뒤의 진동'); same((await 글()).length, 1, '폰 알림 수'); await p.gone({ css: '#alfab' }); await p.look();
      ok(!물음().some((b) => b.nw || b.sg), '서버에 이어서 알려 달라고 함'); p.world.answers.delete('/push/ride');
    }],
    ['B1146', '나가 있는 동안 버스나 열차가 내릴 곳을 떠났으면 앱에 들어왔을 때 묻지 않고 꺼짐', async (p) => {
      await ride46(p); await wait(500); const t = await p.run('Date.now()'); p.answer('/push/ride', (q, now, b) => b && b.log ? { ok: 1, rl: [{ t, c: 'sub', m: 's1', s: now - 6e4 }] } : { ok: 1, old: 1 });
      await p.leave(); await wait(300); await p.move(at46(.988), { speed: 0 }); await p.enter(); await p.sees({ css: '#alfab.soon' }, { ms: 15000 }); await p.run(() => { const o = Date.now; Date.now = () => o() + 61000; }); await p.move(at46(.9882), { speed: 0 }); await p.until('!JSON.parse(localStorage.getItem("cafemap.ride")||"null")', 8000, '내린 곳에 1분 있었는데 하차 알림이 남음'); await wait(300); await p.look(); ok(!await p.has(/하차 알림을 껐|지금 .*내리세요|[하승]차하셨나요/), '끄면서 말함'); p.world.answers.delete('/push/ride');
    }],
    ['B1160', '승차했는지 묻지 않음. 서버에도 묻지 말라고 하고, 옛 알림을 눌러도 창이 뜨지 않음', async (p) => {
      const at = await p.run('Date.now()') - 60000, 물음 = (u) => p.asked(u).map((x) => (typeof x.body === 'string' ? JSON.parse(x.body) : x.body) || {}); p.answer('/push/board', () => ({ ok: 1, k: 'exampleboard01', qa: 1 })); await bell(p); await wait(300); p.answer('/push/board', (q, now, b) => b && b.q ? { ok: 1, on: false, bl: { at, qt: now - 1000 } } : { ok: 1, k: 'exampleboard01', qa: 1 });
      await p.go('?nt=bdq', { fly: false }); await wait(8000); ok(!await p.has(/[하승]차하셨나요/), '승차했는지 물음'); ok(!await p.has({ css: '#alfab' }), '승차 알림이 켜진 채로 남음'); await p.look(); const l = 물음('/push/board').filter((b) => b.s); ok(l.length, '승차 알림을 서버에 걸지 않음'); ok(!l.some((b) => b.qa), '서버에 승차했는지 물어 달라고 함'); p.world.answers.delete('/push/board');
    }],
    ['B1160 B1167', '서버가 1정거장 전 알림을 보내고 내릴 때가 지나면, 폰 위치가 움직이지 않는 지하에서도 하차 알림이 말없이 꺼짐', async (p) => {
      await ride46(p); await wait(500); const t = await p.run('Date.now()'), 초 = await p.run('(function(){var g=JSON.parse(localStorage.getItem("cafemap.ride")).g;return (g.sec||0)/(g.c||g.p.length-1)||120})()'); p.answer('/push/ride', (q, now, b) => b && b.log ? { ok: 1, rl: [{ t, c: 'sub', m: 's1', s: now - 6e4 }] } : { ok: 1, old: 1 });
      await p.leave(); await wait(300); await p.move(at46(.88), { speed: 0 }); await p.enter(); await p.sees({ css: '#alfab.soon' }, { ms: 15000, what: '서버가 알렸는데 1정거장 전 모습이 아님' }); await p.run((ms) => { const o = Date.now; Date.now = () => o() + ms; }, (초 + Math.max(240, 초 * 1.5)) * 1000 - 3e4); await p.until('!JSON.parse(localStorage.getItem("cafemap.ride")||"null")', 24000, '내릴 때가 지났는데 하차 알림이 남음'); ok(!await p.has(/하차 알림을 껐|지금 .*내리세요|[하승]차하셨나요/), '끄면서 말함'); p.world.answers.delete('/push/ride');
    }],
    ['B1238 B1325', '지하라 폰 위치가 안 잡히면 서버가 따라가는 차의 자리로 남은 정거장을 보이고, 인터넷까지 끊기면 시간을 재서 "약 3역"처럼 보임', async (p) => {
      let 끊김 = 0, 물은 = 0; await ride46(p); await wait(500); const [c, 초] = await p.run('(function(){var g=JSON.parse(localStorage.getItem("cafemap.ride")).g,c=g.c||g.p.length-1;return [c,(g.sec||0)/c||120]})()'), 남 = Math.min(c, 5), 흐름 = async (s) => { for (; s > 0; s -= 9) { await p.run((ms) => { const o = Date.now; Date.now = () => o() + ms; }, Math.min(9, s) * 1000); await wait(60); } };
      p.answer('/push/ride', (q, now, b) => { if (b && b.log) return { ok: 1, rl: [] }; 물은++; return 끊김 ? { ok: 0 } : { ok: 1, g: { on: 1, left: 남, a: (남 - 1) * 초, b: 남 * 초 } }; }); await p.run(() => { __geo.mode = 'late'; }); await 흐름(70); await wait(11000); ok(물은, '위치가 안 잡히는데 서버에 묻지 않음');
      same((await p.text('#alfab')).trim(), c - 남 + '/' + c, '서버가 보는 자리'); await p.tap('#alfab'); await p.sees(new RegExp((c - 남) + '\\s*/\\s*' + c), { in: '#omenu' }); ok(!/약 \d/.test(await p.text('#omenu')), '서버와 이어져 있는데 어림이라고 함');
      await p.run(() => { window.__뜬 = []; const t = document.getElementById('toast'); new MutationObserver(() => { if (!t.hidden && t.textContent) __뜬.push(t.textContent); }).observe(t, { childList: true, characterData: true, subtree: true, attributes: true }); });
      끊김 = 1; await 흐름(Math.max(60, 초 * 2)); await p.sees(/약 \d+(역|정거장)/, { in: '#omenu', ms: 24000, what: '인터넷이 끊겼는데 어림한 정거장이 안 보임' }); const l = +(await p.text('#omenu')).match(/약 (\d+)/)[1]; ok(l < 남 && l >= 1, '시간이 지나도 남은 정거장이 그대로 ' + l); ok(!/남았어요!/.test(await p.text('#omenu')), '어림인데 1정거장 남았다고 잘라 말함'); await p.look(); await wait(14000); same((await p.run('__뜬')).filter((x) => /하차 알림을 받/.test(x)).join(), '', 'B1325 서버에 이미 걸린 하차 알림을 받지 못한다고 함'); await p.home(); p.world.answers.delete('/push/ride'); await p.run(() => { __geo.mode = 'ok'; });
    }, { 길이: 90000 }],
    ...['버스', '지하철'].map((탈것) =>
      ['B1160', 탈것 + ' 하차 알림이 타기 전에 나가 있는 동안 끝까지 왔으면, 앱에 들어와도 창이 뜨지 않고 켜진 채 서버에 처음부터 다시 걸림', async (p) => {
        for (const nth of [1, 0, 2]) { await ride46(p, nth); if (await p.run('JSON.parse(localStorage.getItem("cafemap.ride")).g.m') === (탈것 === '지하철' ? 'S' : 'B')) break; } await wait(500); const t = await p.run('Date.now()'), 물음 = () => p.asked('/push/ride').map((x) => (typeof x.body === 'string' ? JSON.parse(x.body) : x.body) || {}), 앞 = (물음().filter((b) => b.id && b.s && !b.stop).pop() || {}).id; ok(앞, '하차 알림을 서버에 걸지 않음'); const 처음 = 물음().length;
        p.answer('/push/ride', (q, now, b) => b && b.log ? { ok: 1, rl: [{ t, c: 탈것 === '지하철' ? 'sub' : 31, m: 's1', s: t + 10 }] } : b && b.id === 앞 ? { ok: 1, old: 1 } : { ok: 1, nw: 1 });
        await p.leave(); await wait(300); await p.enter(); const 새 = () => 물음().slice(처음).find((b) => b.id && b.id !== 앞 && b.s && !b.stop); for (let k = 0; k < 120 && !새(); k++) await wait(100);
        const n = 새(); ok(n, '새 번호로 다시 걸지 않음'); same(n.c === 'sub' ? '지하철' : '버스', 탈것, '본 탈것'); same(n.on, 0, '다시 건 하차 알림(탐)'); await wait(1500); ok(!await p.has('하차하셨나요?'), '타지 않았는데 하차했는지 물음'); ok(await p.has({ css: '#alfab' }), '하차 알림이 꺼짐'); await p.look();
        const 수 = 물음().length; await p.leave(); await wait(300); await p.enter(); await wait(3000); ok(!await p.has('하차하셨나요?') && await p.has({ css: '#alfab' }), '다시 들어오니 앞의 알림으로 꺼짐'); same(new Set(물음().slice(수).filter((b) => b.id).map((b) => b.id)).size <= 1, true, '들어올 때마다 다시 걺'); p.world.answers.delete('/push/ride');
      }]),
    ['B1162', '안드로이드 앱에서는 하차 알림마다 다른 열쇠를 서버와 하차 현황 서비스에 같이 주고, 다른 곳에서는 주지 않음', async (p) => {
      const 물음 = () => p.asked('/push/ride').map((x) => (typeof x.body === 'string' ? JSON.parse(x.body) : x.body) || {}).filter((b) => b.s), 켠것 = () => p.run('JSON.parse(localStorage.getItem("cafemap.ride"))');
      await ride46(p); for (let k = 0; k < 40 && !물음().length; k++) await wait(100); ok(물음().length, '하차 알림을 서버에 걸지 않음'); ok(!물음().some((b) => b.rk), '안드로이드 앱이 아닌데 열쇠를 보냄');
      await p.run(() => { localStorage.setItem('cafemap.shellv', '8'); const m = window.matchMedia.bind(window); window.matchMedia = (q) => (/display-mode/.test(q) ? { matches: true, addEventListener() {}, addListener() {} } : m(q)); });
      const 앞 = 물음().length, 열쇠 = []; for (let i = 0; i < 2; i++) { const n = 물음().length; await p.tap('#alfab'); await p.tap(/끄기$/, { in: '#omenu' }); await p.gone({ css: '#alfab' }); await wait(1200); await p.tap('하차 알림', { in: '#panel' }); await p.sees('하차 알림 켜짐', { in: '#panel' }); for (let k = 0; k < 60 && 물음().length === n; k++) await wait(100); await wait(1500); const b = 물음().pop(), r = await 켠것(); ok(/^[0-9a-z]{24}$/.test(b.rk || ''), '서버에 열쇠를 주지 않음'); same(r.rk, b.rk, '앱이 적어 둔 열쇠'); same(r.u, await p.run('JSON.parse(localStorage.getItem("cafemap.auth")).u'), '서비스에 주는 계정 번호'); 열쇠.push(b.rk); }
      ok(물음().length > 앞 && 열쇠[0] !== 열쇠[1], '하차 알림을 새로 받아도 열쇠가 같음'); await p.run(() => localStorage.removeItem('cafemap.shellv')); await p.look(); p.errs = p.errs.filter((x) => !/Failed to launch 'intent:/.test(x));   // 시험용 크롬에는 앱이 없다
    }],
    ['B1160', '앱을 보는 동안 한자리에 있어 새 위치가 오지 않아도 위치를 다시 물어, 앞차를 보고 온 알림으로 하차 알림을 끄지 않음', async (p) => {
      await ride46(p, 1); await wait(500); await p.run(() => { const o = Date.now; Date.now = () => o() + 6e4; });   // 새 위치 없이 1분이 지난 것으로
      await wait(11500); await p.run(() => { navigator.serviceWorker.dispatchEvent(new MessageEvent('message', { data: { type: 'live', k: 'ride' } })); }); await wait(700); ok(!await p.has({ css: '#alfab.soon' }), '타지 않았는데 온 알림을 믿음');
      ok(await p.has({ css: '#alfab' }), '하차 알림이 꺼짐'); await p.look();
    }],
  ]);
  add('길찾기에서 승차 알림', { phone: phone(ME, SPOT.판교, { noti: 'granted', store: { 'cafemap.rtLast': 'transit' } }), seed: (db, now) => people(db, now, ME), 전체: true }, [
    ['B1143', '길찾기의 정류장 박스에서 버스마다 승차 알림을 받고, 때를 바꾸고, 끔. 정류장 창의 종도 같이 켜짐', async (p) => {
      p.answer('/push/board', () => ({ ok: 1, k: 'exampleboard01', qa: 1 })); await route(p, '강남역'); await p.tap({ css: '.trrow' }, { nth: 1 }); await p.sees({ css: '#panel .trbx .alp' }); await p.look(); const 종 = () => p.run(() => [...document.querySelectorAll('#panel .trbx .alp')].map((b) => b.getAttribute('aria-pressed')).join());
      const 박스 = await p.rect('#panel .trbx'), 단추 = await p.rect('#panel .trbx .alp'); ok(단추.x >= 박스.x && 단추.x + 단추.w <= 박스.x + 박스.w + .5 && 단추.b <= 박스.b, '단추가 정류장 칸 밖으로 나감');
      await p.tap('승차 알림 받기', { in: '#panel .trbx' }); await p.sees('도착 2분 전에 알려 드릴게요', { in: '#panel .trbx' }); await p.sees({ css: '#alfab' }); await p.look(); const q = p.asked('/push/board').map((x) => (typeof x.body === 'string' ? JSON.parse(x.body) : x.body) || x.b || {}).filter((b) => b.rno).pop(); ok(q && q.m === 'm2' && q.rno === '9404', '서버에 9404번을 2분 전으로 걸지 않음 ' + JSON.stringify(q && [q.rno, q.m]));
      await p.tap('바꾸기', { in: '#panel .trbx' }); await p.tap('1분 늘리기', { in: '#panel .trbx' }); await p.look(); await p.tap('확인', { in: '#panel .trbx' }); await p.sees('도착 3분 전에 알려 드릴게요', { in: '#panel .trbx' });
      await p.tap('도착 정보 전체 보기', { in: '#panel' }); await p.until('!!document.querySelector("#nsheet .bdb[aria-pressed=true]")', 6000, '정류장 창의 종이 켜지지 않음'); await p.sees('도착 3분 전에 알려 드릴게요', { in: '#nsheet' }); await p.run(() => document.querySelector('#nsheet .bdb[aria-pressed=true]').scrollIntoView({ block: 'center' })); await p.calm(); await p.tap('승차 알림 끄기', { in: '#nsheet' }); await p.back(); for (let k = 0; k < 30 && /true/.test(await 종()); k++) await wait(100); ok(!/true/.test(await 종()), '정류장 창에서 껐는데 길찾기의 종은 켜진 채로 남음'); ok(!await p.has({ css: '#panel .trbx .bdln' }), '꺼진 뒤에도 알림 줄이 남음');
      await p.tap('승차 알림 받기', { in: '#panel .trbx' }); await p.sees({ css: '#alfab' }); await p.tap('승차 알림 끄기', { in: '#panel .trbx' }); await p.gone({ css: '#alfab' }); p.world.answers.delete('/push/board');
    }],
    ['B1165', '길찾기의 승차와 하차 단추가 같은 모양으로 오른쪽 끝에 맞고, 하차를 누르면 언제 알리는지 한 번만 말하고, 끄면 사라짐', async (p) => {
      p.answer('/push/board', () => ({ ok: 1, k: 'exampleboard03', qa: 1 })); await p.go(''); await route(p, '강남역'); await p.tap({ css: '.trrow' }, { nth: 1 }); await p.sees({ css: '#panel .trbx .alp' }); await p.look(); const 말 = () => p.run('(function(){var t=document.getElementById("toast");return !t.hidden&&/알려 드릴게요$/.test(t.textContent)})()');
      await p.run(() => document.querySelector('#panel .offr .alp').click()); await p.sees({ css: '#alfab' }); const 밖 = await p.run(() => document.querySelector('#panel .offr + .bdln').getBoundingClientRect().bottom > innerHeight); ok(밖, '시험 준비: 반만 열린 시트에서 안내 줄이 화면 안에 있음'); ok(await 말(), '안내 줄이 화면 밖인데 아무 말도 없음'); await p.run(() => document.querySelector('#panel .offr .alp').click()); await p.gone({ css: '#alfab' });
      const y = (await p.rect('#panel')).y; await p.drag(180, y + 12, 180, 60, 250); await p.calm(1500);
      const 줄 = '도착 1정거장 전에 알려 드릴게요', u = await p.rect('#panel .trbx .alp'), d = await p.rect('#panel .offr .alp'); near(d.r, u.r, 1, '승차 단추와 하차 단추의 오른쪽 끝'); near(d.h, u.h, .5, '두 단추의 높이'); near(d.w, u.w, 1, '두 단추의 너비');
      const r = await p.run(() => { const b = document.querySelector('#panel .offr .alp').getBoundingClientRect(), k = document.querySelector('#panel .offr').closest('.tl').querySelector('.mk').getBoundingClientRect(); return [b.top + b.height / 2, k.top + k.height / 2]; }); near(r[0], r[1], 1, '내리는 정류장의 점과 단추의 높이');
      await p.tap('하차 알림', { in: '#panel' }); await p.sees(줄, { in: '#panel' }); await p.sees({ css: '#alfab' }); ok(!await 말(), '같은 말을 토스트로 또 함');
      await p.tap('승차 알림 받기', { in: '#panel .trbx' }); await p.sees(/도착 \d+분 전에 알려 드릴게요/, { in: '#panel .trbx' }); await p.sees(줄, { in: '#panel' }); await p.look();
      await p.tap('하차 알림 켜짐', { in: '#panel' }); await p.gone(줄); await p.sees('하차 알림', { in: '#panel' }); await p.sees(/도착 \d+분 전에 알려 드릴게요/, { in: '#panel .trbx' }); await p.tap('승차 알림 끄기', { in: '#panel .trbx' }); await p.gone({ css: '#alfab' }); p.world.answers.delete('/push/board');
    }],
    ['B1143', '길찾기의 역 박스에서 내릴 역까지 가는 열차로 승차 알림을 받음', async (p) => {
      p.answer('/sub', (q, now) => { const d = RELAY['/sub'](q, now); d.L.forEach((L) => { if (L.l === '신분당선') { L.g[0].h = '청계산입구 방면'; L.g[0].t = [[60, '신사', '', 0, 0, 0, 'D1001'], [400, '신사', '', 0, 0, 0, 'D1003']]; L.g[0].m = []; } }); return d; }); p.answer('/push/board', () => ({ ok: 1, k: 'exampleboard02', qa: 1 }));
      await p.go(''); await route(p, '강남역'); await p.tap('.trrow'); await p.tap('승차 알림 받기', { in: '#panel .trbx' }); await p.sees(/신사(행)? 도착 \d분 전에 알려 드릴게요/, { in: '#panel .trbx' }); await p.look(); const q = p.asked('/push/board').map((x) => (typeof x.body === 'string' ? JSON.parse(x.body) : x.body) || x.b || {}).filter((b) => b.rno).pop(); ok(q && q.c === 'sub' && q.rid === 'D1003', '1분 뒤 열차 다음의 열차로 걸지 않음 ' + JSON.stringify(q && [q.c, q.rid]));
      await p.tap('승차 알림 끄기', { in: '#panel .trbx' }); await p.gone({ css: '#alfab' }); p.world.answers.delete('/sub'); p.world.answers.delete('/push/board');
    }],
  ]);
  add('찜 탭', { phone: phone(ME), seed: (db, now) => people(db, now, ME), 전체: true }, [
    ['B651 B734', '찜 탭에서 하트를 눌러도 줄이 남고, 되돌리면 그 자리로', async (p) => {
      const nm = await openCafe(p), n0 = await p.run('(document.querySelector("#panel .oact.ohw").getAttribute("aria-pressed")||document.querySelector("#panel .oact.ohw").className)'); await p.tap('#panel .oact.ohw'); ok(await p.run('(document.querySelector("#panel .oact.ohw").getAttribute("aria-pressed")||document.querySelector("#panel .oact.ohw").className)') !== n0, '하트를 눌러도 모습이 그대로'); await p.home();
      await search(p, '강남역', /정류장 번호/); await p.tap('정류장 찜', { in: '#nsheet' }); await p.home(); await p.tap('[data-tab=want]'); const list = () => p.run(() => [].map.call(document.querySelectorAll('#panel .mcrow .name'), (e) => e.textContent).join('|')), a = await list(); ok(a.includes(nm), '찜한 카페가 목록에 없음'); await p.tap({ css: '#panel .mcrow .mcmark.like' }, { nth: 0 }); await wait(300); same(await list(), a, '하트를 뺀 직후 줄'); await p.tap('되돌리기'); await p.calm(); same(await list(), a, '되돌린 뒤 줄'); await p.look();
      await p.tap({ css: '#panel .mcrow .mcmark.like' }, { nth: 0 }); await p.home(); await p.tap('[data-tab=want]'); ok((await list()) !== a, '나갔다 와도 뺀 줄이 남음'); await p.home();
    }],
    ['B875 B733', '찜 순서를 끄는 중에 계정 자료가 늦게 와도 끌던 줄이 그대로 있고, 놓으면 그 차례로 남음', async (p) => {
      const list = () => p.run(() => [].map.call(document.querySelectorAll('#panel .mcrow'), (e) => (/정류장 번호/.test(e.textContent) ? '정류장 ' : '') + (e.querySelector('.name') || {}).textContent).join(', ')); await p.home();
      for (const [r, t] of [[/정류장 번호/, '정류장 찜'], [/^강남역.*신분당/, '역 찜']]) { await search(p, '강남역', r); const q = '#nsheet [aria-label="' + t + '"]'; await p.sees({ css: q }); if (await p.run((q) => document.querySelector(q).getAttribute('aria-pressed') !== 'true', q)) await p.tap({ css: q }); await p.home(); }
      let give; const late = new Promise((r) => { give = r; }), K = ['/v2/favx', '/v2/save', '/v2/want']; for (const k of K) p.world.slow.set(k, late);   // 계정 자료를 쥐고 있다가 끄는 도중에 준다
      try {
        await p.go('', { fly: false, calm: 100 }); await p.tap('[data-tab=want]', { calm: 0 }); await p.tap('순서 바꾸기', { in: '#panel', calm: 300 }); const a = await list(), h = await p.run(() => { const b = [...document.querySelectorAll('#panel .mcbox')].find((x) => x.querySelectorAll('.mchand').length > 1); return b && [].map.call(b.querySelectorAll('.mchand'), (e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); });
        ok(h, '끌 줄이 둘이 아님: ' + a); await p.drag(h[0][0], h[0][1], h[0][0], h[1][1] + 14, 400, { keep: 1 }); await p.run('(window.__w=document.querySelector("#panel .sdz"),0)'); give(); await wait(1200); ok(await p.run('!!window.__w&&window.__w.isConnected&&window.__w.classList.contains("sdz")'), '끌던 줄이 새것으로 바뀜');
        await p.touch('touchEnd', []); await wait(900); await p.calm(1500); const b = await list(); ok(b !== a, '놓아도 차례가 그대로: ' + b); await p.tap('완료', { in: '#panel' }); same(await list(), b, '완료를 누른 뒤 차례'); await p.look();
      } finally { give(); for (const k of K) p.world.slow.delete(k); await p.touch('touchEnd', []).catch(() => {}); } await p.home();
    }],
    ['B819', '찜 탭을 누를 때 하트가 검게 변하지 않음', async (p) => { await p.film('getComputedStyle(document.querySelector("#tabbar [data-tab=want] svg")).fill+"|"+getComputedStyle(document.querySelector("#tabbar [data-tab=want]")).color'); await p.tap('[data-tab=want]', { calm: 0 }); await wait(600); const l = [...new Set((await p.run('(window.__film.on=0,window.__film.l)')).map((x) => x[1]))]; const bad = l.filter((x) => /rgb\((\d+), (\d+), (\d+)\)\|/.test(x) && x.split('|')[0].match(/\d+/g).slice(0, 3).every((v) => +v < 60)); ok(!bad.length, '검은 하트가 보임 ' + bad[0]); await p.home(); }],
    ['B603', '찜 줄을 누르는 동안 줄 전체가 칠해짐', async (p) => {
      if (!await p.run('Object.keys(JSON.parse(localStorage["cafemap.want"]||"{}")).length')) { await openCafe(p); await p.tap('#panel .oact.ohw'); await p.home(); } await p.tap('[data-tab=want]'); await p.sees({ css: '#panel .mcrow' });
      const w = await p.pressed('#panel .mcrow', () => p.run(() => { const e = document.querySelector('#panel .mcrow'), all = [e, ...e.querySelectorAll('*')].filter((x) => { const c = getComputedStyle(x).backgroundColor; return !/rgba\(0, 0, 0, 0\)|rgb\(255, 255, 255\)/.test(c); }).map((x) => x.getBoundingClientRect().width); return [Math.max(0, ...all), e.getBoundingClientRect().width]; }));
      ok(w[0] > w[1] - 2, '누른 칠의 너비 ' + Math.round(w[0]) + ', 줄 너비 ' + Math.round(w[1])); await p.home();
    }],
  ]);
  add('하차 알림 문구', { phone: phone(ME, SPOT.판교, { noti: 'granted', store: { 'cafemap.rtLast': 'transit' } }), seed: (db, now) => people(db, now, ME), 전체: true }, [
    ['B1138', '하차 알림이 "강남역까지 1정거장 남았어요!"라고 말함', async (p) => {
      const A = [127.1106, 37.3941], B = [127.0269, 37.4972], M = [(A[0] + B[0]) / 2 + .004, (A[1] + B[1]) / 2], at = (t) => [M[0] + (B[0] - M[0]) * t, M[1] + (B[1] - M[1]) * t];
      await p.run(() => { window.__ride = []; Object.defineProperty(navigator.serviceWorker, 'ready', { configurable: true, value: Promise.resolve({ active: { postMessage: (m) => window.__ride.push(m) } }) }); });
      const 글 = () => p.run(() => window.__ride.filter((m) => m && m.type === 'ride').map((m) => m.title));
      await route(p, '강남역'); await p.tap({ css: '.trrow' }, { nth: 1 }); await p.tap('하차 알림', { in: '#panel' }); await p.sees('하차 알림 켜짐', { in: '#panel' }); await p.move(at(.3), { speed: 10 }); await wait(300); await p.move(at(.88), { speed: 10 });
      let l = []; for (let k = 0; k < 40 && !l.length; k++) { l = await 글(); await wait(100); } ok(l.length, '한 정거장 전인데 폰 알림을 띄우지 않음'); ok(l.every((t) => /^강남역까지 \d+(역|정거장|분) 남았어요!?$/.test(t)), '하차 알림 문구가 다름: ' + l.join(' / ')); await p.move(SPOT.판교, { speed: null });
    }],
  ]);
}

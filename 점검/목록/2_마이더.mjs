// 마이, 도감, 동네 지도, 피드, 운영자 창에서 찾은 버그(B1046): 늦게 온 자료, 날짜와 수를 적는 법, 올리다 실패했을 때
import { ok, same, openCafe, settings, wait, 사람 } from '../틀/손.mjs';
const { ME, PAL, SPOT, phone, people, own } = 사람;
const 원두 = (db, more) => db.set('v2/xp/' + ME.u, { xp: 12000, nick: ME.n, nickOk: 1, rv: 5, dv: 2, vote: {}, dong: {}, log: [], ad: 4, mad: 5, adf: 1, adk: Math.floor((Date.parse('2026-12-23T14:00:00+09:00') + 324e5) / 864e5), ...more });
const 마이 = async (p) => { await p.tap('[data-tab=me]'); await p.run(() => { const s = document.querySelector('#panel .scroll'); if (s) s.scrollTop = 0; }); await p.sees('원두 모으는 법', { in: '#panel' }); };   // 마이는 보던 자리를 지키니 맨 위로
const 올 = Date.parse('2026-12-23T14:00:00+09:00'), 전 = (글) => Date.parse(글 + '+09:00');
const 운영자 = async (p) => { p.world.files.set('share.js', (b) => b.toString('utf8').replace(/( admin: ')[^']*/, '$1' + ME.u)); const R = JSON.stringify(p.world.db.rules), 운 = /auth\.uid === '(\w{28})'/.exec(R)[1]; p.world.db.rules = JSON.parse(R.split(운).join(ME.u)); await p.go(''); };   // 자료 규칙의 운영자도 점검의 사람으로

export default function (add) {
  // 새 동네 지도: 자료를 쥐고 있다가 놓는다. 앱이 켤 때 미리 받는 것(첫)은 못 받은 것으로 한다. 지도마다 창에 이름을 남겨 안을 본다
  const 쥐기 = (p, f, 첫) => { let 놓 = [], on = 1; p.world.files.set(f, (b) => 첫 ? (첫 = 0, { __code: 503 }) : on ? new Promise((r) => 놓.push(() => r(b))) : b); return () => { on = 0; 놓.splice(0).forEach((g) => g()); }; };
  const 지도엿보기 = (p) => p.run(() => { const M = maplibregl.Map; window.__ms = []; maplibregl.Map = class extends M { constructor(o) { super(o); window.__ms.push(this); } }; });
  const 칠한동 = (p) => p.run(() => { const m = window.__ms[window.__ms.length - 1], s = m && m.getSource && m.getSource('dm-dong'), d = s && (s._data.geojson || s._data); return d && d.features ? d.features.filter((f) => f.properties.v === 1).length : -1; });
  const 동 = { '서울 강남구 역삼동': 올 - 9e8, '서울 강남구 논현동': 올 - 8e8 };
  add('늦게 온 새 동네 지도', { phone: phone(ME), seed: (db, now) => { people(db, now, ME); 원두(db, { dong: 동 }); } }, [
    ['B1075', '새 동네 지도의 자료가 늦으면 다른 탭으로 옮긴 뒤에는 뜨지 않음', async (p) => {
      const 놓기 = 쥐기(p, 'legal.js', 1); await p.go(''); await 마이(p); p.errs.length = 0; await p.tap('새 동네 지도', { in: '#panel', calm: 0 }); await p.sees('새 동네 지도를 준비하고 있어요'); await p.tap('[data-tab=map]'); 놓기(); await wait(1800);
      ok(!await p.has({ css: '#dmap' }), '지도 탭으로 옮겼는데 새 동네 지도가 뜸');
    }],
    ['B1075', '새 동네 지도의 자료가 늦어도 마이에서 연 다른 화면처럼 페이지로 뜸', async (p) => {
      const 놓기 = 쥐기(p, 'legal.js', 1); await p.go(''); await 마이(p); p.errs.length = 0; await p.tap('새 동네 지도', { in: '#panel', calm: 0 }); await wait(2000); 놓기(); await p.sees({ css: '#dmap' }, { ms: 8000 });
      ok(await p.has({ css: '#dmap.xpage' }), '작은 창으로 뜸'); await p.back1('원두 모으는 법');
    }],
    ['B1075', '새 동네 지도를 닫고 바로 다시 열어도 다녀온 동의 색이 칠해짐', async (p) => {
      원두(p.world.db, { dong: { '부산 해운대구 우동': 올 - 9e8, '부산 해운대구 중동': 올 - 8e8 } }); const 놓기 = 쥐기(p, 'legal/*'); await p.go(''); await 지도엿보기(p); await 마이(p); await p.tap('새 동네 지도', { in: '#panel' }); await p.sees({ css: '#dmap.xpage' }); await p.back1('원두 모으는 법'); await p.tap('새 동네 지도', { in: '#panel' }); await p.sees({ css: '#dmap.xpage' }); await wait(1500);
      same(await 칠한동(p), 0, '경계를 받기 전에 칠한 동'); 놓기(); await wait(1500); same(await 칠한동(p), 2, '경계를 받은 뒤 칠한 동');
    }, { 전체: true, 길이: 30000 }],
    ['B1075', '새 동네 지도에서 구까지 들어가면 다녀온 동의 도장이 한 개씩 뜨고, 누르면 그 동의 카드가 열림', async (p) => {
      원두(p.world.db, { dong: 동 }); await p.go(''); await 마이(p); await p.tap('새 동네 지도', { in: '#panel' }); await p.sees({ css: '#dmap.xpage' }); const 도장 = () => p.run(() => [...document.querySelectorAll('#dmap .dmstamp.hit .nm')].map((e) => e.textContent).sort().join('|'));
      same(await 도장(), '', '전국에서 뜬 도장'); await p.tap(/^서울/, { in: '#dmap' }); await wait(900); await p.tap(/^강남구/, { in: '#dmap' }); await p.until('document.querySelectorAll("#dmap .dmstamp.hit .nm").length>1', 8000, '강남구에 들어가도 도장이 안 뜸'); await wait(400); same(await 도장(), '논현동|역삼동', '강남구에서 뜬 도장');
      await p.tap('역삼동', { in: '#dmap .dmstamp' }); await p.sees(/다녀왔어요/, { in: '#dmap .dmcard' });
    }, { 전체: true, 길이: 30000 }],
  ]);
  // B1211(사용자 2026-12-28) 어두운 모드에서 알약만 어둡고 바다와 땅은 밝았다
  add('어두운 모드의 새 동네 지도', { 전체: true, phone: phone(ME, SPOT.강남, { store: { 'cafemap.theme': '"auto"' } }), seed: (db, now) => { people(db, now, ME); 원두(db, { dong: 동 }); } }, [
    ['B1211', '어두운 모드에서 새 동네 지도의 바다와 땅이 어둡고, 연 채로 모드가 바뀌면 따라 바뀜', async (p) => {
      const 모드 = (v) => p.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: v }] });
      const 색 = async (어둠, 말) => { await wait(400); const r = await p.run(() => { const m = window.__ms[window.__ms.length - 1], b = (c) => { const v = /^#/.test(c) ? [1, 3, 5].map((k) => parseInt(c.slice(k, k + 2), 16)) : c.match(/[\d.]+/g).map(Number); return Math.round((v[0] * 2 + v[1] * 5 + v[2]) / 8); }; return { 바다: b(m.getPaintProperty('sea', 'background-color')), 땅: b(m.getPaintProperty('land', 'fill-color')), 동이름: b(m.getPaintProperty('dm-lab', 'text-color')), 도장: b(getComputedStyle(document.querySelector('#dmap .dmstamp .nm')).color) }; }), s = 말 + ' ' + JSON.stringify(r); ok(어둠 ? r.바다 < 70 && r.땅 < 90 && r.동이름 > 130 && r.도장 > 180 : r.바다 > 180 && r.땅 > 220 && r.동이름 < 170 && r.도장 < 130, s); };
      await 모드('dark'); await p.go(''); await 지도엿보기(p); await 마이(p); await p.tap('새 동네 지도', { in: '#panel' }); await p.sees({ css: '#dmap .ready' }, { ms: 15000 }); await p.tap(/^서울/, { in: '#dmap' }); await wait(900); await p.tap(/^강남구/, { in: '#dmap' }); await p.until('document.querySelectorAll("#dmap .dmstamp.hit .nm").length>1', 8000, '도장이 안 뜸');
      await 색(true, '어두운 모드'); await p.look(); await 모드('light'); await 색(false, '밝은 모드로 바뀐 뒤'); await 모드('dark'); await 색(true, '다시 어두운 모드로 바뀐 뒤');
    }, { 길이: 50000 }],
  ]);
  add('다녀온 시군구가 많은 새 동네 지도', { 전체: true, phone: phone(ME), seed: (db, now) => people(db, now, ME) }, [
    ['B1075', '새 동네 지도를 여는 동안 받은 경계를 하나하나 다시 올리지 않음', async (p) => {
      const n = await p.run(() => { const s = {}, o = []; for (const k of window.CAFES.ldk) { const g = k.split(' ').slice(0, -1).join(' '); if (!s[g]) { s[g] = 1; o.push(k.replace(/[.$#[\]/]/g, '_')); } } return o.slice(0, 80); });
      원두(p.world.db, { dong: Object.fromEntries(n.map((k, i) => [k, 올 - i * 1e7])) }); await p.go(''); await 지도엿보기(p);
      await p.run(() => { window.__put = 0; const 원 = window.maplibregl.Map; window.maplibregl.Map = class extends 원 { constructor(o) { super(o); const g = this.getSource; this.getSource = function (id) { const s = g.call(this, id); if (s && id === 'dm-dong' && !s.__w) { s.__w = 1; const f = s.setData; s.setData = function (d) { window.__put++; return f.call(this, d); }; } return s; }; } }; });
      await 마이(p); await p.tap('새 동네 지도', { in: '#panel', calm: 0 }); await p.sees({ css: '#dmap .ready' }, { ms: 15000 }); for (let k = 0; k < 40 && await 칠한동(p) < 80; k++) await wait(300);
      same(await 칠한동(p), 80, '칠한 동'); const c = await p.run('window.__put'); ok(c > 0 && c <= 25, '시군구 80곳의 경계를 ' + c + '번에 나누어 올림');
    }, { 길이: 60000 }],
  ]);
  // 카드의 피드를 열 때 서버에 묻는 카페 이름표
  const 카페번호 = async (p) => { await p.run(() => { performance.setResourceTimingBufferSize(5000); }); await openCafe(p); await p.drag(188, 440, 188, 60, 160); await p.tap('피드', { in: '.otseg' }); return p.until('(function(){for(const e of performance.getEntriesByType("resource")){const m=/v2\\/comm\\.json.*equalTo=%22([0-9a-z]+)%22/.exec(e.name)||/v2\\/comm\\.json.*equalTo="([0-9a-z]+)"/.exec(decodeURIComponent(e.name));if(m)return m[1]}})()', 15000, '피드를 받지 않아 볼 수 없음'); };
  const 긴 = '바움 제주커피박물관 서초점(BAUM Jeju Coffee Museum Seocho Branch)';
  add('이름이 아주 긴 카페', { phone: phone(ME), seed: (db, now) => { people(db, now, ME); 원두(db, { log: [1, 2].map((k) => ({ t: now - k * 864e5, a: 5000, r: '링크 올리기', u: 'https://blog.naver.com/example_z/20000000' + k, k: 'exlong' + k, c: 긴 })) }); } }, [
    ['B1093', '이름이 긴 카페가 부탁 내역에서 원두 수를 덮지 않음', async (p) => {
      const c = await 카페번호(p), 이름 = await p.run(() => document.querySelector('#panel .otl h1').textContent); p.world.db.set('v2/asks/' + c + '/' + own(p.world.db, ME, c), { a: 3000, t: 올 - 9e8 }); await p.home(); await p.go('');
      ok(await p.run((a, b) => { const D = window.CAFES, i = D.name.indexOf(a); if (i < 0) return false; D.cname = D.cname || {}; D.cname[i] = D.cname[i] || a; D.name[i] = b; return true; }, 이름, 긴), '카페를 찾지 못해 볼 수 없음');
      await 마이(p); await p.tap('부탁 내역', { in: '#panel' }); await p.sees(/바움 제주커피박물관/, { in: '#xinfo' }); const r = await p.run(() => [...document.querySelectorAll('#xinfo .askrow')].map((e) => [Math.round(e.querySelector('.asknm b').getBoundingClientRect().right), Math.round(e.querySelector('em').getBoundingClientRect().left)]));
      ok(r.length && r.every((x) => x[0] <= x[1]), '이름의 끝과 원두 수의 시작 ' + JSON.stringify(r)); await p.look();
    }, { 길이: 30000 }],
    ['B1093', '내 링크에서 긴 카페 이름과 날짜가 왼쪽부터 이어짐', async (p) => {
      await 마이(p); await p.tap('내 피드와 링크', { in: '#panel' }); await p.tap(/^링크/, { in: '.askseg' }); await p.sees(/바움 제주커피박물관/, { in: '#xinfo' });
      const r = await p.run(() => { const e = document.querySelector('.mypwh'), g = document.createRange(), t = e.lastChild, a = e.querySelector('.mypcn').getClientRects(); g.setStart(t, 0); g.setEnd(t, 1); const c = g.getBoundingClientRect(), z = a[a.length - 1]; return { 왼: e.getBoundingClientRect().left, 줄: [...a].map((x) => Math.round(x.left)), 끝줄: Math.round(z.top), 쉼표줄: Math.round(c.top) }; });
      ok(/, 12월 22일$/.test(await p.run(() => document.querySelector('.mypwh').textContent)), '날짜 글이 틀림 ' + await p.run(() => document.querySelector('.mypwh').textContent));
      ok(r.줄.every((x) => Math.abs(x - r.왼) < 2), '이름이 왼쪽에서 시작하지 않음 ' + JSON.stringify(r)); ok(Math.abs(r.끝줄 - r.쉼표줄) < 6, '쉼표가 다음 줄에서 시작 ' + JSON.stringify(r)); await p.look();
    }],
  ]);
  add('날짜를 적는 법', { phone: phone(ME), seed: (db, now) => { people(db, now, ME, PAL); 원두(db, { log: [{ t: 전('2025-12-30T21:00:00'), a: 1000, r: '콘센트 인증', c: '작년에 간 카페', k: 'exold1' }, { t: 전('2026-12-20T09:05:00'), a: 1000, r: '콘센트 인증', c: '올해 간 카페', k: 'exnew1' }] }); } }, [
    ['B1076', '원두 기록에서 작년 것에는 연도가 있고 올해 것에는 없음', async (p) => {
      await 마이(p); await p.tap('원두 기록', { in: '#panel' }); await p.sees('2025년 12월 30일 오후 9:00', { in: '#xinfo' }); await p.sees('12월 20일 오전 9:05', { in: '#xinfo' }); ok(!await p.has(/2026년/, '#xinfo'), '올해 것에도 연도가 붙음'); await p.look();
    }],
    ['B1076', '어젯밤에 건 부탁은 오늘 2일째', async (p) => {
      const c = await 카페번호(p); p.world.db.set('v2/asks/' + c + '/' + own(p.world.db, ME, c), { a: 3000, t: 전('2026-12-22T23:30:00') }); await p.home(); await p.go(''); await 마이(p); await p.tap('부탁 내역', { in: '#panel' }); await p.sees(/인증 부탁, \d+일째/, { in: '#xinfo' });
      ok(await p.has('인증 부탁, 2일째', '#xinfo'), '부탁 줄 ' + await p.run(() => document.querySelector('#xinfo .askrow').innerText.replace(/\s+/g, ' '))); p.world.db.set('v2/asks/' + c, null);
    }, { 길이: 30000 }],
    ['B1076', '카페 피드에서 그저께 밤에 올라온 글은 어제가 아님', async (p) => {
      const c = await 카페번호(p);
      [['exp1', '2026-12-21T23:00:00', '그저께 밤에 쓴 글'], ['exp2', '2026-12-22T10:00:00', '어제 아침에 쓴 글'], ['exp3', '2025-12-24T10:00:00', '작년에 쓴 글']].forEach(([id, t, x]) => p.world.db.set('v2/comm/' + id, { a: PAL.u, n: PAL.n, lv: 3, t: 전(t), x, d: 'exdong', dn: '역삼동', c, cn: '카페' }));
      await p.home(); await p.go(''); await openCafe(p); await p.drag(188, 440, 188, 60, 160); await p.tap('피드', { in: '.otseg' }); await p.tap(/그저께 밤에 쓴 글/, { in: '#panel' }); await p.sees({ css: '#fdview' });
      const 때 = await p.run(() => [...document.querySelectorAll('#fdview time')].map((e) => e.textContent).sort().join('|')); same(때, ['2025년 12월 24일', '12월 21일', '어제'].sort().join('|'), '글마다의 때');
    }, { 길이: 40000 }],
  ]);
  add('1000이 넘는 수', { phone: { ...phone(ME), w: 360, h: 740 }, seed: (db, now) => { people(db, now, ME); 원두(db, { mv: 1230, vote: Object.fromEntries(Array.from({ length: 1234 }, (_, k) => ['exv' + k, [1, 1, 1000, now - k * 36e5]])) }); } }, [
    ['B1077', '인증한 카페가 1,234곳이면 마이와 원두 모으는 법에 쉼표가 있음', async (p) => {
      await 마이(p); await p.sees(/1,234\s*곳/, { in: '#panel' }); await p.tap('원두 모으는 법', { in: '#panel' }); await p.tap(/^콘센트 인증/, { in: '#xinfo' }); await p.sees('1,234/1,240곳', { in: '#xinfo' }); ok(!await p.has(/(^|[^,\d])1\d{3}곳/, '#xinfo'), '쉼표 없는 수가 남음'); await p.look();
    }],
  ]);
  add('피드를 올리다 실패할 때', { phone: phone(ME), seed: (db, now) => people(db, now, ME) }, [
    ['B1078', '둘째 사진이 안 올라가면 먼저 올라간 사진을 서버에서 지움', async (p) => {
      let n = 0; p.answer('/pic', () => ++n === 2 ? { ok: 0, why: 'net' } : { ok: 1, id: String(n).repeat(18) }); await openCafe(p); await p.drag(188, 440, 188, 60, 160); await p.tap('피드', { in: '.otseg' }); await p.tap('첫 피드 올리기', { in: '#panel' }); await p.type('창가 자리가 넓고 조용해요', '.cmta');
      await p.run(async () => { const c = document.createElement('canvas'), d = new DataTransfer(); c.width = 400; c.height = 500; for (let k = 0; k < 2; k++) { const x = c.getContext('2d'); x.fillStyle = ['#c86', '#68c'][k]; x.fillRect(0, 0, 400, 500); d.items.add(new File([await new Promise((f) => c.toBlob(f))], k + '.png', { type: 'image/png' })); } const i = document.querySelector('.fdw input[type=file]'); i.files = d.files; i.dispatchEvent(new Event('change')); }); await wait(900);
      await p.tap('올리기', { in: '.fdw' }); await p.sees(/올리지 못했어요/, { ms: 8000 }); await wait(600); const 지움 = p.world.asked.filter((x) => x.p === '/pic/del').length; p.world.answers.delete('/pic'); same(지움, 1, '지운 사진'); ok(!p.world.db.get('v2/comm') || !Object.keys(p.world.db.get('v2/comm')).length, '글이 올라감');
    }, { 길이: 30000 }],
  ]);
  const 밀린 = Object.fromEntries(Array.from({ length: 5 }, (_, k) => ['exw' + k, { id: 'expw' + k, cn: '밀린 카페 ' + k, f: 0 }]));
  add('밀린 피드 원두', { 전체: true, phone: phone(ME, SPOT.강남, { store: { ['cafemap.rvWait.' + ME.u]: 밀린 } }), seed: (db, now) => { people(db, now, ME); 원두(db, { vote: Object.fromEntries(Object.keys(밀린).map((k) => [k, [1, 1, 1000, now - 9e8]])) }); Object.keys(밀린).forEach((c, k) => db.set('v2/comm/expw' + k, { a: ME.u, n: ME.n, lv: 6, t: now - 9e8, x: '자리가 넓어요', d: 'exdong', dn: '역삼동', c, cn: '밀린 카페 ' + k })); } }, [
    ['B1078', '밀린 피드 원두도 하루 3건까지만 들어옴', async (p) => {
      const 센 = () => Object.values((p.world.db.get('v2/xp/' + ME.u) || {}).log || []).filter((e) => /피드 올리기$/.test(e.r)).length; for (let k = 0; k < 60 && !센(); k++) await wait(500); await wait(4000); same(센(), 3, '들어온 피드 원두');
    }, { 길이: 60000 }],
  ]);
  add('운영자 창의 뒤로', { phone: phone(ME), start: 운영자, seed: (db, now) => { people(db, now, ME, PAL); db.set('v2/feedback/exf1', { k: 'cafe', m: '카페 이름: 숨은 카페\n주소: 서울 강남구 역삼동 1', t: now - 9e6 }); db.set('v2/feedback/exf2', { k: 'idea', m: '글씨를 크게 해 주세요', t: now - 8e6 }); } }, [
    ['B1079', '받은 없는 카페 제보를 보다 뒤로 가면 그 목록으로, 받은 정보 수정 제안과 영업시간 제보에서 뒤로 가면 받은 문의와 제보로', async (p) => {
      const 제목 = () => p.run(() => { const e = document.querySelector('#xinfo .xpghd h2, #xinfo h2'); return e ? e.textContent : ''; });
      await 마이(p); await p.tap(/^받은 문의와 제보/, { in: '#panel' }); await p.tap(/^받은 없는 카페 제보/, { in: '#xinfo' }); await p.tap(/숨은 카페/, { in: '#xinfo' }); await p.sees('답변', { in: '#xinfo' }); await p.back1('카페 이름: 숨은 카페'); same(await 제목(), '받은 없는 카페 제보', '제목'); await p.back1('받은 없는 카페 제보');
      for (const t of ['받은 정보 수정 제안', '받은 영업시간 제보']) { await p.tap(new RegExp('^' + t), { in: '#xinfo' }); await wait(500); same(await 제목(), t, '제목'); await p.back(); same(await 제목(), '받은 문의와 제보', t + '에서 뒤로 간 화면'); }
    }, { 길이: 30000 }],
  ]);
  add('마이를 가만히 볼 때', { phone: phone(ME), seed: (db, now) => people(db, now, ME) }, [
    ['B1052', '마이를 보고 있는 동안 안 보이는 로딩 움직임이 돌지 않음', async (p) => {
      await 마이(p); await p.calm(2500); await wait(1500); const l = await p.run(() => document.getAnimations().filter((a) => a.animationName === 'shimmer').map((a) => a.effect.target.getAttribute('class')).join('|')); same(l, '', '도는 로딩 움직임');
    }],
  ]);
  add('마이에 온 뒤 끊긴 전체 랭킹', { phone: phone(ME), seed: (db, now) => people(db, now, ME, PAL) }, [
    ['B1097', '마이에 온 뒤 인터넷이 끊기면 전체 랭킹에 나 혼자 1등으로 나오지 않음', async (p) => {
      p.world.slow.set('/v2/rank', 'cut'); try { await 마이(p); await wait(1500); await p.tap('전체 랭킹', { in: '#panel' }); await p.sees('랭킹을 불러오지 못했어요', { in: '#xinfo' }); ok(!await p.has('누군가', '#xinfo'), '못 받았는데 빈자리를 그림'); } finally { p.world.slow.delete('/v2/rank'); }
      await p.sees('보리', { in: '#xinfo', ms: 17000 }); p.errs.length = 0;
    }, { 길이: 30000 }],
    ['B1097', '지난주 순위를 본 뒤 인터넷이 끊겨도 지난주 순위에서 내가 0으로 나오지 않음', async (p) => {
      const w = Math.floor((올 - 3132e5) / 6048e5); for (const [x, v] of [[PAL, 3000], [ME, 5000]]) p.world.db.set('v2/week/' + (w - 1) + '/' + x.u, { n: x.n, k: w - 1, x: v, b: 1, d: 1, t: 올 - 5 * 864e5 });
      await p.go(''); await 마이(p); await p.tap('전체 랭킹', { in: '#panel' }); await p.sees('보리', { in: '#xinfo' }); await p.tap('지난주', { in: '.rkper' }); await p.sees('5,000', { in: '.rkmine' }); await p.tap('누적', { in: '.rkper' }); await wait(600);
      p.world.slow.set('firebase', 'cut'); try { await p.tap('지난주', { in: '.rkper' }); await p.sees('랭킹을 불러오지 못했어요', { in: '#xinfo' }); } finally { p.world.slow.delete('firebase'); }
      await p.sees('5,000', { in: '.rkmine', ms: 17000 }); p.errs.length = 0;
    }, { 길이: 40000 }],
  ]);
  add('가로로 돌린 작은 폰', { 전체: true, phone: { ...phone(ME), w: 667, h: 375 }, seed: (db, now) => people(db, now, ME) }, [
    ['B1098', '가로로 돌린 작은 폰에서 내비 앱 시트의 제목이 보이고 맨 아래 줄까지 밀어 볼 수 있음', async (p) => {
      await settings(p); await p.tap('내비 앱', { in: '#panel' }); await p.sees({ css: '#vsheet .nvr' }); await p.calm(1200);
      const 자리 = () => p.run(() => { const b = (e) => e.getBoundingClientRect(), s = document.querySelector('#vsheet .oshbox'), r = s.querySelectorAll('.nvr'); return { 제목: Math.round(b(s.querySelector('h2')).top), 끝: Math.round(b(r[r.length - 1]).bottom), H: innerHeight }; });
      const a = await 자리(); ok(a.제목 >= 0, '제목이 위로 잘림 ' + JSON.stringify(a)); for (let k = 0; k < 3; k++) await p.drag(333, 300, 333, 90, 300); await p.calm(1200); const z = await 자리(); ok(z.끝 <= z.H, '맨 아래 줄이 안 보임 ' + JSON.stringify(z)); await p.look();
    }],
  ]);
  // 사람이 단추를 0.25초 안에 두 번 누른다. 앱은 0.35초 안의 두 번째만 버린다. 서버가 느리면 누르는 데만 0.2초가 더 걸려 0.12초만 쉰다
  const 두번 = async (p, q, o = {}) => { const a = await p.aim(q, o); await p.tapAt(a.x, a.y); await wait(120); await p.tapAt(a.x, a.y); await wait(200); await p.calm(2000); };
  add('빨리 두 번 누르기', { 전체: true, phone: phone(ME, SPOT.강남), seed: (db, now) => { people(db, now, ME); 원두(db, { log: [{ r: '콘센트 인증', a: 1000, t: now - 864e5, c: '예시 카페' }] }); } }, [
    ['B1104', '마이의 전체 랭킹과 문의하기를 빨리 두 번 눌러도 새로 뜬 창의 단추가 눌리지 않음', async (p) => {
      await 마이(p); await 두번(p, '전체 랭킹', { in: '#panel' }); await p.sees('이번 주', { in: '#xinfo' }); await p.back1('원두 모으는 법');
      await p.tap('문의와 제보', { in: '#panel' }); await 두번(p, '문의하기', { in: '#xinfo' }); same(await p.run(() => [...document.querySelectorAll('#xinfo [aria-pressed=true], #xinfo .on')].map((e) => e.textContent).join()), '앱 오류', '고른 종류');
      await p.back1('없는 카페 제보'); await p.back1('내 피드와 링크');
    }],
    ['B1104', 'i 단추를 빨리 두 번 눌러도 안내가 떠 있고, 뒤로 단추는 빨리 두 번 누르면 두 번 다 먹음', async (p) => {
      await 마이(p); await p.tap('원두 기록', { in: '#panel' }); await 두번(p, '원두 기록 보는 법', { in: '#xinfo' }); ok(await p.has({ css: '#xinfo .egrule' }), '안내가 떴다 바로 닫힘'); await p.back1('총 원두');
      await p.home(); await 마이(p); await p.tap('문의와 제보', { in: '#panel' }); await p.tap('문의하기', { in: '#xinfo' }); await p.sees('개선 제안'); await 두번(p, '뒤로', { in: '#xinfo' }); await p.gone({ css: '#xinfo' }); await p.sees('내 피드와 링크', { in: '#panel' });
    }],
  ]);
  // 답을 쥐고 있다가 놓는다. 그사이 다른 화면으로 옮긴다
  const 쥠 = (p, k) => { let 놓; p.world.slow.set(k, new Promise((r) => { 놓 = r; })); return () => { 놓(); p.world.slow.delete(k); }; };
  const 문의쓰기 = async (p) => { await p.home(); await 마이(p); await p.tap('문의와 제보', { in: '#panel' }); await p.tap(/^문의하기/, { in: '#xinfo' }); await p.type('글씨가 겹쳐 보여요', '#xinfo textarea'); };
  const 글그대로 = (p) => p.run(() => { const x = document.querySelector('#xinfo textarea'); return x ? x.value : '창이 없음'; });
  add('답을 기다리는 동안 다른 화면으로', { 전체: true, phone: phone(ME, SPOT.강남), seed: (db, now, w) => { people(db, now, ME, PAL); 원두(db); db.set('v2/comm/excomm0001', { a: ME.a, n: ME.n, lv: 6, t: now - 9e8, x: '창가 자리가 넓고 조용해요', d: 'exdong', dn: '역삼동' }); w.inbox = [{ t: now - 7e5, k: 'cmt', ti: '보리 님이 내 글에 댓글을 남겼어요', bo: '', go: 'post', id: 'excomm0001' }]; } }, [
    ['B1105', '문의를 보내는 동안 다른 창으로 옮기면, 다 보낸 뒤에도 그 창이 그대로 있고 토스트로 알림', async (p) => {
      const 놓 = 쥠(p, '/v2/feedback'); await 문의쓰기(p); await p.tap('보내기', { in: '#xinfo', calm: 0 }); await wait(300);
      await p.back(); await p.sees('없는 카페 제보', { in: '#xinfo' }); await p.back1('내 피드와 링크'); await p.tap('내 피드와 링크', { in: '#panel' }); await p.sees('내 피드', { in: '#xinfo' });
      놓(); await p.sees('문의를 보냈어요', { ms: 6000 }); ok(!await p.has({ css: '#xinfo .xexp' }), '확인 창이 보던 창을 지우고 뜸'); await p.sees('내 피드', { in: '#xinfo' });
    }, { 길이: 40000 }],
    ['B1105', '문의를 보내고 기다리면 전처럼 확인 창이 뜸', async (p) => {
      await 문의쓰기(p); await p.tap('보내기', { in: '#xinfo' }); await p.sees('문의를 보냈어요', { in: '#xinfo' }); await p.tap('확인', { in: '#xinfo' });
    }],
    ['B1105', '원두를 거는 동안 창을 닫고 문의를 쓰면, 다 걸린 뒤에도 쓰던 글이 그대로 있음', async (p) => {
      await p.home(); await openCafe(p); await p.drag(188, 440, 188, 60, 160); const 놓 = 쥠(p, '/v2/asks'); await p.tap('원두 걸고 인증 부탁하기', { in: '#panel' }); await p.tap('원두 걸기', { in: '#xinfo', calm: 0 }); await wait(300); await p.tap('취소', { in: '#xinfo' });
      await 문의쓰기(p); 놓(); await p.sees('인증을 부탁했어요', { ms: 6000 }); await wait(600); same(await 글그대로(p), '글씨가 겹쳐 보여요', '쓰던 글');
      await p.back(); await p.tap('나가기');
    }, { 길이: 50000 }],
    ['B1105', '랭킹에서 사람을 누르고 답이 오기 전에 나가면 그 사람의 창이 뒤늦게 뜨지 않고, 기다리면 열림', async (p) => {
      await p.home(); await 마이(p); await p.tap('전체 랭킹', { in: '#panel' }); await p.sees('보리', { in: '#xinfo' }); const 놓 = 쥠(p, '/v2/rank/' + PAL.u); await p.tap('보리', { in: '#xinfo', calm: 0 }); await wait(400); await p.back1('원두 모으는 법'); 놓(); await wait(1500);
      ok(!await p.has({ css: '#xinfo' }), '나간 뒤에 사람 창이 뜸'); await p.tap('전체 랭킹', { in: '#panel' }); await p.tap('보리', { in: '#xinfo' }); await p.sees({ css: '#xinfo .person' });
    }, { 길이: 40000 }],
    ['B1105', '댓글 알림을 누르고 답이 오기 전에 탭을 옮기면 댓글 창이 뒤늦게 뜨지 않고, 기다리면 열림', async (p) => {
      await p.go(''); await p.tap('[data-tab=me]'); await p.tap('#nbBell'); await p.sees(/내 글에 댓글을/, { in: '#panel' }); const 놓 = 쥠(p, '/v2/comm/excomm0001'); await p.tap(/내 글에 댓글을/, { in: '#panel', calm: 0 }); await wait(300); await p.tap('[data-tab=want]', { calm: 0 }); await wait(300); 놓(); await wait(1500);
      ok(!await p.has({ css: '.cmtsheet' }), '탭을 옮긴 뒤에 댓글 창이 뜸'); await p.go(''); await p.tap('[data-tab=me]'); await p.tap('#nbBell'); await p.tap(/내 글에 댓글을/, { in: '#panel' }); await p.sees({ css: '.cmtsheet' }); await p.sees('창가 자리가 넓고 조용해요', { in: '.cmtsheet' });
    }, { 길이: 50000 }],
    ['B1105', '운영자가 닉네임을 바꿨다는 창은 쓰던 글을 지우지 않고, 다 쓴 뒤에 뜸', async (p) => {
      p.world.db.set('v2/nickreset/' + ME.u, { n: '부지런한 다람쥐' }); p.world.db.set('v2/rank/' + ME.u + '/n', '부지런한 다람쥐'); const 놓 = 쥠(p, '/v2/nickreset'); await p.go(''); await 문의쓰기(p); await wait(1500); 놓(); await wait(1500); same(await 글그대로(p), '글씨가 겹쳐 보여요', '쓰던 글');
      await p.back(); await p.tap('나가기'); await p.home(); await p.sees('운영자가 닉네임을 변경했어요', { in: '#xinfo', ms: 9000 }); await p.sees('부지런한 다람쥐', { in: '#xinfo' });
      const L = p.world.db.log; L.splice(0, L.length, ...L.filter((x) => !(x.bad && x.path.endsWith('/rank/' + ME.u) && x.val && x.val.n === ME.n)));   // 바뀐 것을 알기 전에 옛 닉네임으로 올린 순위를 규칙이 막은 것은 정해진 일
    }, { 길이: 60000 }],
  ]);
  add('시계 줄이 있는 폰의 제목', { 전체: true, phone: phone(ME), seed: (db, now) => { people(db, now, ME, PAL); 원두(db, { log: [{ t: now - 864e5, a: 5000, r: '링크 올리기', u: 'https://blog.naver.com/example_z/200000001', k: 'exhead1', c: '예시 카페' }] }); }, start: async (p) => { await p.before("document.addEventListener('DOMContentLoaded',function(){document.documentElement.style.setProperty('--sat','36px')})"); await p.go(''); } }, [
    ['B1113', '시계 줄이 있는 폰에서 페이지와 설정의 제목이 가운데에, 뒤로 단추와 같은 높이로 있음', async (p) => {
      const 봄 = async (이름, css) => { const r = await p.run((css) => { const o = document.querySelector(css), h = o.querySelector('h2'), g = document.createRange(), 가 = (r) => [r.left + r.width / 2, r.top + r.height / 2]; g.selectNodeContents(h); const t = 가(g.getBoundingClientRect()), b = 가(o.querySelector('button[aria-label="뒤로"]').getBoundingClientRect()), w = 가(o.getBoundingClientRect()); return { 옆으로: Math.round((t[0] - w[0]) * 10) / 10, 위아래로: Math.round((t[1] - b[1]) * 10) / 10 }; }, css); ok(Math.abs(r.옆으로) <= 1 && Math.abs(r.위아래로) <= 1, 이름 + ' 제목이 벗어남 ' + JSON.stringify(r)); };
      for (const r of ['전체 랭킹', '원두 기록', '친구 관리', '문의와 제보']) { await 마이(p); await p.tap(new RegExp('^' + r), { in: '#panel .scroll' }); await p.sees({ css: '#xinfo .xpghd h2' }); await p.calm(); await 봄(r, '#xinfo .xpghd'); await p.back(); }
      await 마이(p); await p.tap('새 동네 지도', { in: '#panel .scroll' }); await p.sees({ css: '#dmap .dmhead h2' }); await p.calm(); await 봄('새 동네 지도', '#dmap .dmhead'); await p.back();
      await 마이(p); await p.tap('#nbBell'); await p.sees({ css: '#panel .ph.mphc h2' }); await p.calm(); await 봄('알림함', '#panel .ph.mphc'); await p.back(); await p.tap({ css: '#panel .ph button[aria-label="설정"]' }); await p.sees({ css: '#panel .ph.mphc h2' }); await p.calm(); await 봄('설정', '#panel .ph.mphc');
    }, { 길이: 50000 }],
    ['B1113', '시계 줄이 있는 폰에서 링크 창과 사진 창의 닫기 단추가 머리 줄 안에 있음', async (p) => {
      const 봄 = async (이름, css) => { const r = await p.run((css) => { const o = document.querySelector(css), a = o.getBoundingClientRect(), b = o.querySelector('button[aria-label="닫기"]').getBoundingClientRect(); return { 시계줄아래로: Math.round(b.top - 36), 머리줄끝까지: Math.round(a.bottom - b.bottom) }; }, css); ok(r.시계줄아래로 >= 0 && r.머리줄끝까지 >= 0, 이름 + '의 닫기 단추가 벗어남 ' + JSON.stringify(r)); };
      await openCafe(p); await p.tap({ css: '#panel .ophbox img, #panel .ophoto button' }); await p.sees({ css: '.pview .pvhd' }); await p.calm(); await 봄('사진 창', '.pview .pvhd'); await p.home();
      await 마이(p); await p.tap('내 피드와 링크', { in: '#panel' }); await p.tap(/^링크/, { in: '.askseg' }); await p.tap({ css: '#xinfo .mypopen' }); await p.sees({ css: '.bview .bvhd' }); await p.calm(); await 봄('링크 창', '.bview .bvhd');
    }, { 길이: 50000 }],
  ]);
  add('안 보일 때 쉬는 레벨 캐릭터', { 전체: true, phone: phone(ME), seed: (db, now) => people(db, now, ME, PAL) }, [
    ['B1052', '마이의 레벨 캐릭터는 페이지에 덮이거나 위로 밀려 올라가면 쉬고, 다시 보이면 움직임', async (p) => {
      const 모양 = () => p.run(() => [].map.call(document.querySelectorAll('#panel .xtierw .sp'), (e) => getComputedStyle(e).transform + getComputedStyle(e).opacity).join()), 도나 = async () => { const a = await 모양(); await wait(450); return a !== await 모양(); }, 밀기 = (y) => p.run((y) => { document.querySelector('#panel .scroll').scrollTop = y; }, y);
      const 될때까지 = async (v, 말) => { for (const t = Date.now(); Date.now() - t < 5000;) if (await 도나() === v) return; ok(false, 말); };
      await 마이(p); ok(await 모양(), '레벨 캐릭터에 반짝이가 없음'); await wait(3600); await 될때까지(true, '마이에서 레벨 캐릭터가 움직이지 않음'); await p.tap('전체 랭킹', { in: '#panel' }); await p.sees('보리', { in: '#xinfo' }); await wait(300); ok(!await 도나(), '페이지에 덮인 동안에도 움직임');
      await p.back1('원두 모으는 법'); await 될때까지(true, '돌아온 뒤에 움직이지 않음'); await 밀기(9999); await 될때까지(false, '위로 밀려 올라간 뒤에도 움직임'); await 밀기(0); await 될때까지(true, '다시 내려온 뒤에 움직이지 않음');
    }, { 길이: 40000 }],
  ]);
  add('지도에서 없어진 카페', { 전체: true, phone: phone(ME, SPOT.강남), seed: (db, now, w) => { people(db, now, ME, PAL); w.inbox = [{ t: now - 6e5, k: 'gone', ti: '보내신 정보 수정 제안대로 예시 카페를 지도에서 뺐어요', bo: '', go: 'cafe', id: 'zzzzzz' }]; } }, [
    ['B1118', '지도에서 없어진 카페의 알림을 누르면 지금 지도에 없는 카페라고 알려 줌', async (p) => { await 마이(p); await p.tap('#nbBell'); await p.tap('예시 카페를 지도에서 뺐어요', { in: '#panel' }); await p.sees('지금 지도에 없는 카페예요', { in: '#toast', ms: 2500 }); ok(await p.has('예시 카페를 지도에서 뺐어요', '#panel'), '알림함이 닫힘'); }],
    ['B1118', '지도에서 없어진 카페의 공유 링크로 들어오면 지금 지도에 없는 카페라고 알려 줌', async (p) => { await p.go('#c=zzzzzz'); await p.sees('지금 지도에 없는 카페예요', { in: '#toast', ms: 9000 }); same(await p.top(), 'map', '맨 위 화면'); }],
  ]);
  add('로그인하지 않은 사람의 전체 랭킹', { 전체: true, phone: phone(null, SPOT.강남), seed: (db, now) => people(db, now, ME, PAL) }, [
    ['B1121', '로그인하지 않고 전체 랭킹을 열어도 회색 예시 줄에 나 이름표와 내 줄 색이 붙지 않음', async (p) => {
      await 마이(p); await p.tap(/^전체 랭킹/, { in: '#panel .scroll' }); await p.until(() => document.querySelectorAll('#xinfo .rkghost').length > 0, 9000, '예시 줄이 나옴'); await p.calm();
      const 나 = await p.run(() => document.querySelectorAll('#xinfo .rkme, #xinfo .rktag').length); same(나, 0, '나로 칠한 줄과 이름표'); await p.look();
    }],
  ]);
  add('새 동네 지도의 뒤로', { 전체: true, phone: phone(ME, SPOT.강남), seed: (db, now) => { people(db, now, ME); 원두(db, { dong: { '서울 강남구 역삼동': 올 - 9e8, '서울 강남구 논현동': 올 - 9e8 } }); } }, [
    ['B1047', '새 동네 지도에서 강남구를 보다가 뒤로 가면 서울, 전국, 마이 차례로 감', async (p) => {
      const 구 = "window.__J.btns('#dmap').some(function(b){return /^강남구/.test(b.k)})", 시 = "window.__J.btns('#dmap').some(function(b){return /^(경기|인천)/.test(b.k)})";   // 서울을 볼 때만 강남구가, 전국을 볼 때만 경기와 인천이 버튼으로 있다
      await 마이(p); await p.tap('새 동네 지도', { in: '#panel' }); await p.sees({ css: '#dmap.xpage' }); await p.until(시, 6000, '전국에 경기와 인천 버튼이 없음'); await p.tap(/^서울/, { in: '#dmap' }); await p.until(구, 6000, '서울에 강남구 버튼이 없음'); await wait(1200); await p.tap(/^강남구/, { in: '#dmap' }); await p.until('document.querySelectorAll("#dmap .dmstamp.hit .nm").length>1', 8000, '강남구에 들어가지 못함'); await wait(900); ok(!await p.run(구), '강남구를 볼 때도 강남구 버튼이 있음');
      await p.back(); await p.until(구, 5000, '강남구에서 뒤로 가니 서울이 아님'); await wait(900); await p.look();
      await p.back(); await p.until(시, 5000, '서울에서 뒤로 가니 전국이 아님'); await wait(900);
      await p.back1('원두 모으는 법'); await p.gone({ css: '#dmap' });
    }, { 길이: 50000 }],
  ]);
  add('어두운 화면의 고른 칸과 마이의 시계 줄', { 전체: true, phone: phone(ME, SPOT.강남, { store: { 'cafemap.theme': '"dark"' } }), seed: (db, now) => { people(db, now, ME); 원두(db); } }, [
    ['B1047', '어두운 화면에서 부탁 내역의 고른 칸이 칸 바탕보다 밝고, 마이의 맨 위는 머리 줄과 같은 색', async (p) => {
      await 마이(p); const 색 = await p.run(() => [getComputedStyle(document.querySelector('#panel')).backgroundColor, getComputedStyle(document.querySelector('#panel .ph')).backgroundColor]); same(색[0], 색[1], '마이의 맨 위와 머리 줄의 색');
      await p.tap('부탁 내역', { in: '#panel .scroll' }); await p.sees({ css: '#xinfo .cmseg button.on, #xinfo .otseg button.on' }); await wait(500);
      const 밝기 = await p.run(() => { const b = document.querySelector('#xinfo .cmseg button.on, #xinfo .otseg button.on'), f = (e) => getComputedStyle(e).backgroundColor.match(/[0-9.]+/g).slice(0, 3).reduce((a, c) => a + +c, 0); return [f(b), f(b.parentNode)]; }); ok(밝기[0] > 밝기[1] + 20, '고른 칸과 바탕의 밝기 ' + 밝기.join(', ')); await p.look();
    }],
  ]);
}

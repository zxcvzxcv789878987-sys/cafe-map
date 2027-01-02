// 바깥 서버가 답하지 않거나 실패를 알릴 때. 불러오는 중에 멈추지 않고 이미 있는 말로 끝나는지, 못 받은 것을 없음으로 기억하지 않는지 본다(B888, B889).
import { ok, same, search, openCafe, sharing, chat, settings, G, wait, 사람, cheer, spotOf } from '../틀/손.mjs';
const { ME, PAL, SPOT, phone, people } = 사람;
const never = () => new Promise(() => {});   // 끝내 답하지 않음
// 앱이 기다리는 25초와 15초만 열 배 빨리 가게 하고 새로 켠다. 다른 시계는 그대로다
const fast = async (p) => { if (p.fast) return; await p.before("var s=window.setTimeout;window.setTimeout=function(f,ms){arguments[1]=ms===25000?2500:ms===15000?1500:ms;return s.apply(window,arguments)}"); await p.go(''); p.fast = 1; };
// 서버에는 저장되고 답만 끊긴다. window.__lost가 든 주소에 쓴 것은 보낸 뒤 한 번 끊고, window.__blind면 그 주소를 읽는 것도 끊는다(B1315)
const 답끊기 = "if(!window.__cutter){window.__cutter=1;let f1=window.fetch;window.fetch=function(u,o){var s=String(u&&u.url||u),w=o&&/^(PUT|POST)$/.test(o.method||''),cut=function(){throw new TypeError('Failed to fetch')};if(window.__lost&&s.indexOf(window.__lost)>=0){if(w&&!window.__done){window.__done=1;return f1.apply(this,arguments).then(cut)}if(!w&&window.__blind)return Promise.reject(new TypeError('Failed to fetch'))}return f1.apply(this,arguments)}}";
const 끊기 = (p, at, blind) => p.run((a, b) => { window.__lost = a; window.__blind = b; window.__done = 0; }, at, blind), 잇기 = (p) => p.run('window.__blind=0');
const 몇 = (p, at, x) => Object.values(p.world.db.get(at) || {}).filter((v) => (v.x || v.m || '').indexOf(x) >= 0).length;
export default function (add) {
  add('바깥 서버가 답하지 않을 때', { phone: phone(ME), seed: (db, now) => people(db, now, ME) }, [
    ['B888', '정류장과 역의 도착 정보가 끝내 오지 않으면 못 불러왔다고 알려 줌', async (p) => {
      await fast(p); p.answer('/bus', never); p.answer('/sub', never);
      try {
        await search(p, '강남역', /정류장 번호/); await p.sees('도착 정보를 불러오지 못했어요', { in: '#nsheet', ms: 9000, what: '버스 도착 정보를 끝없이 기다림' }); await p.look(); await p.home();
        await search(p, '강남역', /^강남역.*신분당/); await p.sees('도착 정보를 불러오지 못했어요', { in: '#nsheet', ms: 9000, what: '지하철 도착 정보를 끝없이 기다림' }); await p.look();
      } finally { p.world.answers.delete('/bus'); p.world.answers.delete('/sub'); }
    }, { 전체: true, 길이: 60000 }],
    ['B889', '버스 번호를 못 받았으면 없는 것으로 기억하지 않고 다시 찾음', async (p) => {
      await fast(p); const n = () => p.asked('/routes').length; p.answer('/routes', () => ({ r: [], err: 1 })); await search(p, '7016'); ok(n() > 0, '버스 번호를 묻지 않음'); await p.home();
      p.world.answers.delete('/routes'); await wait(1800); const a = n(); await search(p, '7016'); ok(n() > a, '다시 찾아도 서버에 묻지 않음'); await p.sees('상계주공7단지', { in: '#panel', what: '다시 찾은 버스가 나오지 않음' });
    }, { 전체: true }],
  ]);
  const 칸 = (p) => p.run('document.querySelector("#xinfo .chin input").value'), 보냄 = async (p, x) => { await p.type(x, '#xinfo .chin input'); await p.tap('#xinfo .chin button', { calm: 0 }); };
  add('답만 끊긴 채팅', { phone: phone(ME), seed: (db, now) => { people(db, now, ME, PAL); sharing(db, now, ME, PAL, { at: [127.0290, 37.4990] }); chat(db, now - 4e5, PAL, '앞 이야기'); } }, [
    ['B1315', '채팅이 서버에 저장됐는데 답만 끊기면 보낸 것으로 나오고, 확인도 못 했으면 인터넷이 돌아왔을 때 입력칸의 글이 없어짐', async (p) => {
      await p.before(답끊기); await p.go(''); await p.tap('.frmapbtn'); await p.tap(/^채팅/, { in: '#xinfo' }); await p.sees('앞 이야기', { in: '#xinfo .chls' });
      await 끊기(p, '/v2/lgt/', 0); await 보냄(p, '하나만 갈 말'); await wait(1500); ok(!await p.has(/보내지 못했어요/), '간 글을 보내지 못했다고 알림'); await p.sees('하나만 갈 말', { in: '#xinfo .chls' }); same(await 칸(p), '', '입력칸'); same(몇(p, 'v2/lgt/' + G, '하나만 갈 말'), 1, '서버의 글');
      await 끊기(p, '/v2/lgt/', 1); await 보냄(p, '나중에 확인될 말'); await p.sees(/보내지 못했어요/); same(await 칸(p), '나중에 확인될 말', '돌아온 글');
      await 잇기(p); await p.sees('나중에 확인될 말', { in: '#xinfo .chls', ms: 15000 }); await p.until('!document.querySelector("#xinfo .chin input").value', 3000, '간 글이 입력칸에 그대로 남음'); same(몇(p, 'v2/lgt/' + G, '나중에 확인될 말'), 1, '서버의 글');
      await 보냄(p, '나중에 확인될 말'); await wait(1500); same(몇(p, 'v2/lgt/' + G, '나중에 확인될 말'), 2, '일부러 한 번 더 보낸 글');
    }, { 전체: true, 길이: 60000 }],
  ]);
  add('답만 끊긴 글', { phone: phone(ME, SPOT.강남), seed: (db, now) => people(db, now, ME, PAL) }, [
    ['B1315', '답만 끊겨 올리지 못했다고 나온 피드와 댓글을 다시 올려도 하나만 올라감', async (p) => {
      await p.before(답끊기); await p.go(''); await openCafe(p); await p.drag(188, 440, 188, 60, 160); await p.tap('피드', { in: '.otseg' }); await p.tap('첫 피드 올리기', { in: '#panel' }); await p.type('창가 자리가 넓고 조용해요', '.cmta');
      await 끊기(p, '/v2/comm/', 1); await p.tap('올리기', { in: '.fdw' }); await p.sees(/올리지 못했어요/, { ms: 8000 }); same(몇(p, 'v2/comm', '창가'), 1, '서버에 남은 피드'); await 잇기(p); await p.tap('올리기', { in: '.fdw' }); await p.gone({ css: '.fdw' }); await p.sees('창가 자리가 넓고 조용해요', { in: '#panel', ms: 8000 }); same(몇(p, 'v2/comm', '창가'), 1, '다시 올린 뒤 피드');
      await p.tap(/창가 자리가 넓고/, { in: '#panel' }); await p.tap(/^댓글/, { in: '#fdview' }); await p.type('콘센트도 많아요', '.cmtta'); await 끊기(p, '/v2/cmt/', 1); await p.tap('올리기', { in: '.cmtsheet' }); await p.sees(/올리지 못했어요/, { ms: 8000 });
      await 잇기(p); await p.tap('올리기', { in: '.cmtsheet' }); await p.until('!document.querySelector(".cmtta").value', 8000, '다시 올린 댓글이 입력칸에 남음'); await p.sees('콘센트도 많아요', { in: '.cmtlist' }); same(몇(p, 'v2/cmt', '콘센트도'), 1, '다시 올린 뒤 댓글');
    }, { 전체: true, 길이: 60000 }],
    ['B1315', '답만 끊겨 보내지 못했다고 나온 문의와 카페 제보를 다시 보내도 하나만 감', async (p) => {
      await p.before(답끊기); await p.go(''); await p.tap('[data-tab=me]'); await p.tap(/^문의와 제보/, { in: '#panel' }); await p.tap(/^문의하기/, { in: '#xinfo' }); await p.type('글씨가 겹쳐 보여요', '#xinfo textarea');
      await 끊기(p, '/v2/feedback', 1); await p.tap('보내기', { in: '#xinfo' }); await p.sees(/보내지 못했어요/, { ms: 8000 }); await 잇기(p); await p.tap('보내기', { in: '#xinfo' }); await p.sees('문의를 보냈어요', { ms: 8000 }); same(몇(p, 'v2/feedback', '겹쳐'), 1, '문의');
      await p.home(); await p.tap('[data-tab=me]'); await p.tap(/^문의와 제보/, { in: '#panel' }); await p.tap(/^없는 카페 제보/, { in: '#xinfo' }); await p.type('예시 커피집', '#xinfo .cafin'); await p.run(() => { document.querySelectorAll('#xinfo .cafin')[1].focus(); }); await p.type('서울 강남구 역삼동 1');
      await 끊기(p, '/v2/feedback', 0); await p.tap('보내기', { in: '#xinfo' }); await p.until('!document.querySelector("#xinfo .cafin")', 8000, '간 제보를 보내지 못했다고 함'); ok(!await p.has(/보내지 못했어요/), '간 제보를 보내지 못했다고 알림'); same(몇(p, 'v2/feedback', '예시 커피집'), 1, '제보');
    }, { 전체: true, 길이: 60000 }],
  ]);
  // 중계 서버의 /ask 흉내. 같은 번호가 이미 있으면 새로 적지 않고 저장된 것으로 답한다(카페지도-서버/src/ask.js와 같게)
  const 문의받기 = (q, now, b, w) => { const at = 'v2/feedback/', had = b.id && w.db.get(at + b.id); if (!had) w.db.set(at + (b.id || '-Oold' + now), { k: b.k, m: b.m, t: now }); else if (had.m !== b.m) return { __code: 502, v: { ok: 0 } }; return { ok: 1, name: b.id }; };
  add('답만 끊긴 로그인하지 않은 문의', { phone: phone(ME, SPOT.강남), seed: (db, now) => people(db, now, ME) }, [
    ['B1319', '로그인하지 않고 보낸 문의가 저장됐는데 답만 끊겨도 하나만 가고, 다시 보내도 하나만 감', async (p) => {
      const 열기 = async (x) => { await p.home(); await p.tap('[data-tab=me]'); await p.tap(/^문의와 제보/, { in: '#panel' }); await p.tap(/^문의하기/, { in: '#xinfo' }); await p.type(x, '#xinfo textarea'); }, 보내기 = () => p.tap('보내기', { in: '#xinfo' });
      await p.before(답끊기); await p.go(''); await settings(p); await p.tap('로그아웃', { in: '#panel' }); await p.calm(1500); p.answer('/ask', 문의받기);
      try {
        await 열기('답만 끊긴 문의'); await 끊기(p, '/ask', 0); await 보내기(); await p.sees('문의를 보냈어요', { ms: 9000 }); same(몇(p, 'v2/feedback', '답만 끊긴'), 1, '답만 끊긴 문의');
        await 열기('둘 다 끊긴 문의'); await 끊기(p, '/ask', 0); let n = 0; p.answer('/ask', (...a) => n++ ? { __code: 502, v: { ok: 0 } } : 문의받기(...a)); await 보내기(); await p.sees(/보내지 못했어요/, { ms: 9000 }); same(몇(p, 'v2/feedback', '둘 다 끊긴'), 1, '서버에 남은 문의');
        p.answer('/ask', 문의받기); await 보내기(); await p.sees('문의를 보냈어요', { ms: 9000 }); same(몇(p, 'v2/feedback', '둘 다 끊긴'), 1, '다시 보낸 뒤 문의');
        await 열기('둘 다 끊긴 문의'); await 보내기(); await p.sees('문의를 보냈어요', { ms: 9000 }); same(몇(p, 'v2/feedback', '둘 다 끊긴'), 2, '일부러 한 번 더 보낸 문의');
      } finally { p.world.answers.delete('/ask'); }
    }, { 전체: true, 길이: 70000 }],
  ]);
  // B1317 원두가 오가는 일. 여러 자리를 한 번에 쓰거나(PATCH) 지우는 것(DELETE)도 끊고, 보낸 글에 그 말이 있는지도 본다. blind가 글자면 그 말이 든 물음도 끊는다
  const 쓰기끊기 = "if(!window.__cutw){window.__cutw=1;let f1=window.fetch;window.fetch=function(u,o){var s=String(u&&u.url||u),m=o&&o.method||'GET',b=o&&typeof o.body==='string'?o.body:'',L=window.__lost,B=window.__blind,hit=L&&(s.indexOf(L)>=0||b.indexOf(L)>=0),cut=function(){throw new TypeError('Failed to fetch')};if(hit&&m!=='GET'&&!window.__done){window.__done=1;return f1.apply(this,arguments).then(cut)}if(B&&(hit&&m==='GET'||typeof B==='string'&&b.indexOf(B)>=0))return Promise.reject(new TypeError('Failed to fetch'));return f1.apply(this,arguments)}}";
  const 내것 = (p) => p.world.db.get('v2/xp/' + ME.u) || {}, 쓴 = (p) => 내것(p).sp || 0, 올림 = async (p) => { await p.drag(188, 440, 188, 60, 160); await p.calm(1500); }, 이름표 = async (p) => { for (let k = 0; k < 60; k++) { const l = p.asked('/share').filter((x) => x.q.c); if (l.length) return l[l.length - 1].q.c; await wait(50); } throw new Error('카페 이름표를 알 수 없음'); };
  const 되면 = async (f, v, what, ms = 9000) => { for (let t = 0; t < ms && f() !== v; t += 100) await wait(100); same(f(), v, what); }, 그대로 = async (f, v, what) => { await 되면(f, v, what); await wait(2500); same(f(), v, '조금 뒤 ' + what); };
  const 걸기 = async (p) => { await p.tap('원두 걸고 인증 부탁하기', { in: '#panel' }); await p.tap('원두 걸기', { in: '#xinfo' }); }, 취소 = async (p) => { await p.tap('취소', { in: '#panel' }); await p.tap('부탁 취소', { in: '#xinfo' }); };
  const 하나 = (name, title, f, no) => add(name, { phone: phone(ME, SPOT.강남), seed: (db, now) => { people(db, now, ME, PAL); db.set('v2/xp/' + ME.u + '/sp', 3000); db.set('v2/xp/' + ME.u + '/spl', [{ t: now - 1e6, a: 3000, r: '닉네임 변경' }]); }, 전체: true }, [[no || 'B1317', title, async (p) => { await p.before(쓰기끊기); await p.go(''); await f(p, p.world.db); }, { 길이: 80000 }]]);
  하나('답만 끊긴 부탁', '원두를 걸거나 취소할 때 답만 끊기면 된 것으로 나오고 원두가 한 번만 나가고 한 번만 돌아옴', async (p, db) => {
    await openCafe(p); const id = await 이름표(p), 수 = () => Object.keys(db.get('v2/asks/' + id) || {}).length; await 올림(p); await 끊기(p, 'asks/', 0); await 걸기(p); await p.sees('인증을 부탁했어요', { in: '#xinfo', ms: 6000 }); same(수(), 1, '서버의 부탁'); await 그대로(() => 쓴(p), 5000, '쓴 원두'); await p.tap('확인', { in: '#xinfo' });
    await 끊기(p, 'asks/', 0); await 취소(p); await p.sees(/부탁을 취소했어요/, { ms: 6000 }); same(수(), 0, '취소한 뒤 서버의 부탁'); await 그대로(() => 쓴(p), 3000, '취소한 뒤 쓴 원두');
  });
  하나('확인도 못 한 부탁', '원두를 걸 때 답과 확인이 다 끊겨도 나중에 원두가 나가서, 취소하면 건 만큼만 돌아옴', async (p, db) => {
    await openCafe(p); const id = await 이름표(p), 수 = () => Object.keys(db.get('v2/asks/' + id) || {}).length; await 올림(p); await 끊기(p, 'asks/', 1); await 걸기(p); await p.sees(/부탁을 올리지 못했어요/, { ms: 6000 }); same(수(), 1, '서버의 부탁'); same(쓴(p), 3000, '확인하기 전 쓴 원두');
    await p.go(''); await openCafe(p); await 올림(p); await 그대로(() => 쓴(p), 5000, '확인한 뒤 쓴 원두'); await 취소(p); await p.sees(/부탁을 취소했어요/, { ms: 6000 }); same(수(), 0, '취소한 뒤 서버의 부탁'); await 그대로(() => 쓴(p), 3000, '취소한 뒤 쓴 원두');
  });
  하나('다시 건 부탁', '원두를 걸 때 답과 확인이 다 끊긴 뒤 다시 걸어도 원두가 한 번만 나감', async (p, db) => {
    await openCafe(p); const id = await 이름표(p); await 올림(p); await 끊기(p, 'asks/', 1); await 걸기(p); await p.sees(/부탁을 올리지 못했어요/, { ms: 6000 }); await 잇기(p); await p.tap('원두 걸기', { in: '#xinfo', calm: 0 }); await p.sees('인증을 부탁했어요', { in: '#xinfo', ms: 6000 });
    same(Object.keys(db.get('v2/asks/' + id) || {}).length, 1, '서버의 부탁'); await 그대로(() => 쓴(p), 5000, '쓴 원두');
  });
  하나('확인도 못 한 취소', '부탁을 취소할 때 답과 확인이 다 끊겨도 다시 들어오면 원두가 한 번 돌아오고, 인증이 올라왔다고 알리지 않음', async (p, db) => {
    await openCafe(p); const id = await 이름표(p); await 올림(p); await 걸기(p); await p.sees('인증을 부탁했어요', { in: '#xinfo', ms: 6000 }); await 되면(() => 쓴(p), 5000, '쓴 원두'); await p.tap('확인', { in: '#xinfo' });
    await 끊기(p, 'asks/', 1); await 취소(p); await p.sees(/취소하지 못했어요/, { ms: 6000 }); ok(!db.get('v2/asks/' + id), '부탁이 서버에 남음'); same(쓴(p), 5000, '확인하기 전 쓴 원두'); await p.go(''); await 그대로(() => 쓴(p), 3000, '확인한 뒤 쓴 원두'); await wait(3500); ok(!await p.has('부탁한 콘센트 인증이 올라왔어요'), '취소한 부탁을 누가 들어줬다고 알림');
  });
  for (const 못봄 of [0, 1]) 하나(못봄 ? '확인도 못 한 부탁 들어주기' : '답만 끊긴 부탁 들어주기', 못봄 ? '피드 부탁을 들어줬는데 답과 확인이 다 끊겨도 다시 들어오면 걸린 원두를 한 번 받음' : '피드 부탁을 들어줬는데 답만 끊겨도 걸린 원두를 한 번 받음', async (p, db) => {
    await openCafe(p); const id = await 이름표(p), 받음 = () => Object.values(내것(p).log || {}).filter((e) => e.r === '피드 부탁' && e.a === 2000).length; await p.home(); db.set('v2/rasks/' + id + '/' + 사람.own(db, PAL, id), { a: 2000, t: p.net.clock.now() - 864e5 }); await p.go(''); await openCafe(p); await 올림(p); await 끊기(p, 'rdone/', 못봄);
    await p.tap('피드', { in: '.otseg' }); await p.tap('첫 피드 올리기', { in: '#panel' }); await p.type('창가 자리가 넓고 조용해요', '.cmta'); await p.tap('올리기', { in: '.fdw' }); await p.sees('창가 자리가 넓고 조용해요', { in: '#panel', ms: 8000 }); if (못봄) { await wait(2500); same(받음(), 0, '확인하기 전 받은 부탁 원두'); await p.go(''); }
    await 그대로(받음, 1, '받은 부탁 원두'); await 되면(() => db.get('v2/rasks/' + id) ? 1 : 0, 0, '서버에 남은 부탁');
  });
  for (const 못봄 of [0, 1]) 하나(못봄 ? '확인도 못 한 링크' : '답만 끊긴 링크', 못봄 ? '후기 링크의 답과 확인이 다 끊겨 다시 올려도 링크와 원두가 하나씩임' : '후기 링크의 답만 끊기면 올린 것으로 나오고 원두를 한 번 받음', async (p, db) => {
    const 저장 = [], 준 = ({ c, ...x }) => x, 받음 = () => Object.values(내것(p).log || {}).filter((e) => e.r === '첫 링크 올리기' && e.a === 10000).length;
    p.answer('/share', (q, now, b) => { if (!b) return { p: 저장.filter((x) => x.c === q.c).map(준) }; if (b.mine) return { ok: 1, p: 저장.slice() }; if (!b.u || b.chk) return { ok: 0 }; if (저장.some((x) => x.u === b.u)) return { ok: 0, why: 'dup' }; const x = { c: b.c, t: '예시 글', u: b.u, b: '예시', p: '', d: new Date(now + 324e5).toISOString().slice(0, 10) }; 저장.push(x); return { ok: 1, x: 준(x), first: 1, pay: 1, lt: 0 }; });
    await p.go(''); await openCafe(p); await 올림(p); await p.until('!document.querySelector("#panel .oblog.wait")', 6000, '글 칸이 회색으로 남음'); await p.tap({ css: '#panel .obadd' }); await p.tap('후기 링크 올리기', { in: '#panel .obupl' }); await p.type('https://blog.naver.com/example_a/100000123', { css: '#panel .obshf input' }); await 끊기(p, 'example_a', 못봄 ? '"mine":1' : 0); await p.tap('올리기', { in: '#panel .obshf' });
    if (못봄) { await p.sees('인터넷을 확인하고 다시 올려 주세요', { ms: 6000 }); same(받음(), 0, '확인하기 전 받은 원두'); await p.tap('올리기', { in: '#panel .obshf', calm: 0 }); await wait(1500); await 잇기(p); } else ok(!await p.has('인터넷을 확인하고 다시 올려 주세요'), '올라간 링크를 못 올렸다고 알림');
    await 그대로(받음, 1, '받은 링크 원두'); same(저장.length, 1, '서버의 링크');
  });
  for (const 못봄 of [0, 1]) 하나(못봄 ? '확인도 못 한 끌어올리기' : '답만 끊긴 끌어올리기', 못봄 ? '글을 끌어올렸는데 답과 확인이 다 끊겨도 나중에 원두가 한 번 나감' : '글을 끌어올렸는데 답만 끊기면 된 것으로 나오고 원두가 한 번 나감', async (p, db) => {
    const h = ((p.world.over && p.world.over['index.html']) || await p.net.file('index.html')).toString('utf8'), a = 'COMM_STAGE = (function () {'; same(h.split(a).length, 2, '커뮤니티를 여는 자리'); p.world.files.set('index.html', () => Buffer.from(h.replace(a, 'COMM_STAGE = 2 || (function () {')));
    const g = 'examplepost01', 동네 = () => p.asked('/v2/comm.json').map((x) => x.q).filter((q) => q.orderBy === '"d"').pop(); await p.go(''); await p.tap('[data-tab=comm]'); for (let k = 0; k < 60 && !동네(); k++) await wait(50);
    db.set('v2/comm/' + g, { a: ME.u, n: ME.n, lv: 3, t: p.net.clock.now() - 864e5, x: '창가 자리가 넓고 조용해요', d: JSON.parse(동네().equalTo), dn: '역삼동' }); await p.go(''); await p.tap('[data-tab=comm]'); await p.tap('끌어올리기', { in: '#panel' });
    await 끊기(p, '/v2/comm/', 못봄); await p.tap(/내고 맨 위로/); if (못봄) { await p.sees(/끌어올리지 못했어요/, { ms: 6000 }); same(쓴(p), 3000, '확인하기 전 쓴 원두'); await 잇기(p); } else await 되면(() => db.get('v2/comm/' + g).uc, 1, '끌어올린 수'); same(db.get('v2/comm/' + g).uc, 1, '끌어올린 수'); await 그대로(() => 쓴(p), 4000, '쓴 원두'); await p.until('[].some.call(document.querySelectorAll("#panel .cmlink"),function(e){return /분 뒤 끌어올리기/.test(e.textContent)})', 4000, '끌어올린 글인데 또 끌어올리는 버튼이 나옴');
  });
  하나('답만 끊긴 영업시간 제보', '영업시간 제보의 답만 끊기면 보낸 것으로 나오고 제보가 하나임', async (p, db) => {
    await openCafe(p); const id = await 이름표(p), t = p.net.clock.now() - 9 * 864e5; await p.home(); db.set('v2/hrsdec/' + id, { d: 1, h: '0900-2200,'.repeat(6) + 'x', t, a: t }); await p.go(''); await openCafe(p); await 올림(p); await p.tap(/에 닫아요|쉬는 날|에 열어요/, { in: '#panel .obasic' }); await p.tap('시간이 달라요', { in: '#panel' }); await p.tap('일', { in: '#xinfo .dys' });
    await 끊기(p, 'hrs/', 0); await p.tap('보내기', { in: '#xinfo' }); await p.sees('영업시간 제보를 보냈어요', { in: '#xinfo', ms: 6000 }); same(Object.keys(db.get('v2/hrs/' + id)).length, 1, '서버의 제보');
  });
  하나('답만 끊긴 콘센트 인증', '콘센트 인증의 답만 끊겨도 인증과 그날 횟수와 원두가 하나씩만 남음', async (p, db) => {
    const nm = await openCafe(p), id = await 이름표(p), 첫 = () => Object.values(내것(p).log || {}).filter((e) => e.r === '첫 콘센트 인증').length; await p.move(await spotOf(p, nm), { speed: null }); await 올림(p); await 끊기(p, 'seats/', 1); await p.tap('콘센트 인증하기', { in: '#panel' }); await p.tap({ css: '#osheet .oshop' }, { nth: 0 }); await p.tap('인증하기', { in: '#osheet .oshgo, #osheet' }); await cheer(p); await 잇기(p);
    await p.go(''); await 그대로(첫, 1, '받은 원두'); await p.until('(localStorage.getItem("cafemap.seatPend")||"{}").length<3', 9000, '다시 올릴 인증이 남음'); same(Object.keys(db.get('v2/seats/' + id)).length, 1, '서버의 인증'); same(Object.keys(db.get('v2/kd/' + ME.u)).length, 1, '그날 쓴 횟수');
  });
  // B1324 사진을 번호로 세는 가짜 사진 서버. 앱이 보낸 n으로 번호를 만들고, n이나 번호로 지운다
  const 사진서버 = (p) => {
    const 남음 = {}, 칸 = (b, k) => (new RegExp('name="' + k + '"\\r\\n\\r\\n([^\\r]*)').exec(b) || [])[1] || '', 앞 = (b) => 칸(b, 'c') ? '11112222' : 'aaaabbbb', 글 = (w, at) => w.asked.filter((x) => x.p === at).pop().body; let 수 = 0;
    p.answer('/pic', (q, now, b, w) => { const s = 글(w, '/pic'), id = 앞(s) + (칸(s, 'n') || String(++수).padStart(10, '0')); 남음[id] = 1; return { ok: 1, id }; });
    p.answer('/pic/del', (q, now, b, w) => { const s = 글(w, '/pic/del'), id = 칸(s, 'id') || 앞(s) + 칸(s, 'n'), gone = 남음[id] ? 1 : 0; delete 남음[id]; return { ok: 1, gone }; }); return 남음;
  };
  const 사진붙이기 = async (p, css) => { await p.run((css) => { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 400; c.height = 500; x.fillStyle = '#c9b79c'; x.fillRect(0, 0, 400, 500); const a = Uint8Array.from(atob(c.toDataURL('image/jpeg').split(',')[1]), (v) => v.charCodeAt(0)), d = new DataTransfer(); d.items.add(new File([a], 'a.jpg', { type: 'image/jpeg' })); const i = document.querySelector(css); i.files = d.files; i.dispatchEvent(new Event('change')); }, css); await wait(1500); };
  const 사진피드 = async (p) => { await p.go(''); await openCafe(p); await 올림(p); await p.tap('피드', { in: '.otseg' }); await p.tap('첫 피드 올리기', { in: '#panel' }); await 사진붙이기(p, '.fdw input[type=file]'); await p.type('창가 자리가 넓고 조용해요', '.cmta'); }, 피드사진 = (db) => Object.values(db.get('v2/comm') || {}).map((x) => Object.values(x.p || {}).join()).join('|'), 번호 = (o) => Object.keys(o).join();
  하나('답만 끊긴 피드 사진', '피드 사진의 답만 끊겨 다시 올려도 서버에 사진이 한 장만 남음', async (p, db) => {
    const o = 사진서버(p); await 사진피드(p); await 끊기(p, '/pic', 0); await p.tap('올리기', { in: '.fdw' }); await p.sees(/다시 (올려|해) 주세요/, { ms: 8000 }); ok(!db.get('v2/comm'), '사진 없이 글이 올라감'); await p.tap('올리기', { in: '.fdw' }); await 되면(() => Object.keys(db.get('v2/comm') || {}).length, 1, '서버의 피드');
    await 그대로(() => Object.keys(o).length, 1, '서버의 사진 수'); same(피드사진(db), 번호(o), '피드에 적힌 사진');
  }, 'B1324');
  하나('올리지 못한 피드의 사진', '사진은 올라갔는데 글을 못 올렸으면 그 사진을 지우고, 글이 올라갔으면 지우지 않음', async (p, db) => {
    const o = 사진서버(p); await 사진피드(p); p.world.slow.set('/v2/comm', 'cut'); try { await p.tap('올리기', { in: '.fdw' }); await p.sees(/다시 (올려|해) 주세요/, { ms: 8000 }); same(Object.keys(o).length, 1, '글보다 먼저 올라간 사진'); } finally { p.world.slow.delete('/v2/comm'); }
    await 되면(() => Object.keys(o).length, 0, '글이 없는 사진'); await p.go(''); await openCafe(p); await 올림(p); await p.tap('피드', { in: '.otseg' }); await p.tap('첫 피드 올리기', { in: '#panel' }); await p.until('document.querySelectorAll(".fdw .cmth").length === 1', 5000, '실패한 뒤 남은 사진'); await p.calm(500); await 끊기(p, '/v2/comm/', 1); await p.tap('올리기', { in: '.fdw' }); await 되면(() => Object.keys(db.get('v2/comm') || {}).length, 1, '서버의 글'); await p.sees(/다시 (올려|해) 주세요/, { ms: 8000 }); await 잇기(p); await p.go(''); await wait(3000); await 그대로(() => Object.keys(o).length, 1, '글에 쓰인 사진'); same(피드사진(db), 번호(o), '피드에 적힌 사진');
  }, 'B1324');
  하나('지우지 못한 피드 사진', '피드를 지울 때 사진을 못 지웠으면 앱에 다시 들어왔을 때 지움', async (p, db) => {
    const o = 사진서버(p); await 사진피드(p); await p.tap('올리기', { in: '.fdw' }); await 되면(() => Object.keys(db.get('v2/comm') || {}).length, 1, '서버의 피드'); same(Object.keys(o).length, 1, '올린 사진'); p.world.slow.set('/pic/del', 'cut');
    try { await p.tap(/창가 자리가 넓고/, { in: '#panel' }); await p.tap({ css: '#fdview .psmore, #fdview .fdp .cmpa button' }); await p.tap('삭제', { in: '#fdview' }); await p.tap('한 번 더 누르면 삭제돼요', { in: '#fdview' }); await p.gone({ css: '#fdview' }); ok(!db.get('v2/comm'), '글이 남음'); same(Object.keys(o).length, 1, '아직 못 지운 사진'); await p.go('', { fly: false }); await wait(1000); } finally { p.world.slow.delete('/pic/del'); }
    await 되면(() => Object.keys(o).length, 0, '지운 피드의 사진', 15000);
  }, 'B1324');
  하나('답만 끊긴 영업시간 사진', '영업시간 제보의 사진이나 제보의 답이 끊겨 다시 보내도 서버에 사진이 한 장만 남음', async (p, db) => {
    const o = 사진서버(p); await openCafe(p); const id = await 이름표(p), t = p.net.clock.now() - 9 * 864e5, 적힘 = () => Object.values(db.get('v2/hrs/' + id) || {}).map((x) => x.p || '').join(); await p.home(); db.set('v2/hrsdec/' + id, { d: 1, h: '0900-2200,'.repeat(6) + 'x', t, a: t }); await p.go(''); await openCafe(p); await 올림(p); await p.tap(/에 닫아요|쉬는 날|에 열어요/, { in: '#panel .obasic' }); await p.tap('시간이 달라요', { in: '#panel' }); await p.tap('일', { in: '#xinfo .dys' }); await 사진붙이기(p, '#xinfo input[type=file]');
    await 끊기(p, '/pic', 0); await p.tap('보내기', { in: '#xinfo' }); await p.sees(/보내지 못했어요|다시 올려 주세요/, { ms: 8000 }); await 끊기(p, 'hrs/', 1); await p.tap('보내기', { in: '#xinfo' }); await p.sees(/보내지 못했어요/, { ms: 8000 }); await wait(500); await 잇기(p); await p.tap('보내기', { in: '#xinfo' }); await p.sees('영업시간 제보를 보냈어요', { in: '#xinfo', ms: 8000 });
    await 그대로(() => Object.keys(o).length, 1, '서버의 사진 수'); same(적힘(), 번호(o), '제보에 적힌 사진');
  }, 'B1324');
}

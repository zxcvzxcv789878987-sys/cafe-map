// 마이, 알림함, 문의, 부탁: 뒤로 가기는 맨 위 하나만 닫고, 끊겨서 못 받은 것은 없다고 하지 않고 이어지면 스스로 다시 받는다
import { ok, same, openCafe, settings, search, sharing, cheer, G, wait, 사람 } from '../틀/손.mjs';
import { RELAY } from '../예시/답.mjs';
const { ME, PAL, PAL2, SPOT, phone, people, own } = 사람;
const 끊 = (p) => p.world.slow.set('firebase', 'cut'), 잇 = (p) => p.world.slow.delete('firebase');
// 그 글이 나올 때까지(다시 받기는 1, 2, 4, 8초 뒤에 온다)
const 나옴 = async (p, q, inn, why, ms = 17000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await p.has(q, inn)) { p.errs.length = 0; return; } await wait(150); } ok(0, why); };
const 없음 = async (p, css, why) => ok(!await p.has({ css }), why);
const esc = async (p) => { for (const type of ['keyDown', 'keyUp']) await p.cdp('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await wait(500); };
const 카드 = async (p, nm) => { const n = await openCafe(p, nm); await p.drag(188, 440, 188, 60, 160); return n; };
const 피드 = async (p) => { await p.tap('피드', { in: '.otseg' }); await p.tap('첫 피드 올리기', { in: '#panel' }); await p.type('창가 자리가 넓고 조용해요', '.cmta'); };
const 댓글 = (p) => { const id = Object.keys(p.world.db.get('v2/comm'))[0], c = p.world.db.get('v2/comm/' + id); p.world.db.set('v2/cmt/exc1', { p: id, d: c.d, a: PAL.u, n: '보리', lv: 6, t: p.net.clock.now() - 6e4, x: '다음에 같이 가요' }); };

export default function (add) {
  add('마이의 작은 메뉴와 뒤로', { phone: phone(ME), seed: (db, now) => people(db, now, ME, PAL) }, [
    ['B903', '마이의 사진 메뉴와 칭호 창은 뒤로 한 번에 그것만 닫힘', async (p) => {
      await p.tap('[data-tab=me]'); await p.tap({ css: '#panel .xtier' }); await p.sees({ css: '#panel .psmenu' }); await p.back1('원두 기록'); await 없음(p, '.psmenu', '사진 메뉴가 남음');
      await p.tap(/^내 칭호/, { in: '#panel' }); await p.tap({ css: '#xinfo .nbcell' }); await p.sees({ css: '#nbpop' }); await p.back1({ css: '#xinfo .nbcell' }); await 없음(p, '#nbpop', '칭호 창이 남음');
    }],
    ['B903', '친구 관리, 랭킹 프로필, 브랜드 도감의 메뉴는 뒤로 한 번에 메뉴만 닫힘', async (p) => {
      await p.tap('[data-tab=me]'); await p.tap(/^친구 관리/, { in: '#panel' }); await p.tap('친구 관리 메뉴', { in: '#xinfo' }); await p.sees({ css: '.frmenu' }); await p.back1('친구 관리'); await 없음(p, '.frmenu', '친구 관리의 메뉴가 남음'); await p.back1('원두 기록');
      await p.tap('전체 랭킹', { in: '#panel' }); await p.tap('누적', { in: '#xinfo' }); await p.tap('보리', { in: '#xinfo' }); await p.tap('더 보기', { in: '#xinfo' }); await p.sees('신고하기', { in: '#xinfo' }); await p.back1('원두 기록'); ok(!await p.has('신고하기', '#xinfo'), '프로필의 메뉴가 남음'); same(await p.run('document.getElementById("xinfo").getAttribute("aria-label")'), '보리', '메뉴에서 뒤로 가면');
      await p.home(); await p.tap('[data-tab=me]'); await p.tap(/^브랜드 도감/, { in: '#panel' }); await p.tap({ css: '#xinfo [aria-haspopup=menu], #xinfo .dxdd, #xinfo .dxv' }); await p.sees({ css: '.dxmenu' }); await p.back1({ css: '#xinfo .dxc' }); await 없음(p, '.dxmenu', '도감의 고르기가 남음');
    }, { 전체: true, 길이: 40000 }],
  ]);
  add('지도 위에 저절로 뜬 새 칭호', { phone: phone(ME, SPOT.강남, { store: { ['cafemap.nb.' + ME.u]: { s: {}, r: '' } } }), 전체: true, seed: (db, now) => { people(db, now, ME); db.set('v2/xp/' + ME.u, { ...db.get('v2/xp/' + ME.u), ml: 30, pp: null }); } }, [
    ['B903', '새 칭호 창은 뒤로 한 번에 닫히고 종료 안내가 뜨지 않음', async (p) => {
      await p.tapAt(188, 120); await p.home(); await p.until('!!document.getElementById("nbpop")', 9000, '새 칭호 창이 뜨지 않아 볼 수 없음'); await p.back(); await wait(400);
      ok(!await p.has('한 번 더 누르면 종료돼요'), '창을 닫지 않고 종료 안내가 뜸'); await 없음(p, '#nbpop', '새 칭호 창이 남음');
    }, { 길이: 25000 }],
  ]);
  // B1175 대표 칭호는 계정의 것이다. 한 화면에서 저장소를 바꿔 끼워 폰과 컴퓨터를 흉내 낸다. 칸: 폰, 컴퓨터가 처음에 들고 있는 cafemap.nb, 랭킹 칸
  const 칸 = 'cafemap.nb.' + ME.u, 기기것 = ['cafemap.nb.', 'cafemap.xp.', 'cafemap.sets', 'cafemap.mePick', 'cafemap.meR', 'cafemap.xpDirty'], 줄 = 'v2/rank/' + ME.u, 상자 = {};
  const 바꿔 = async (p, 이제, 다음, 처음) => { await wait(1500); 상자[이제] = await p.run((ks) => { const o = {}; for (const k of Object.keys(localStorage)) if (ks.some((x) => k.indexOf(x) === 0)) { o[k] = localStorage[k]; localStorage.removeItem(k); } return o; }, 기기것); await p.run((o) => { for (const k in o) localStorage[k] = o[k]; }, 처음 ? { [칸]: JSON.stringify(처음) } : 상자[다음] || {}); await p.go(''); await wait(2500); };
  const 시작 = async (p, 폰, 랭킹) => { await wait(2500); for (const k in 상자) delete 상자[k]; const db = p.world.db, v = { ...db.get('v2/xp/' + ME.u) }; delete v.seen; v.rv = (v.rv || 0) + 1; db.set('v2/xp/' + ME.u, v); db.set(줄 + '/nb', 랭킹 || null); await 바꿔(p, '전', '폰', 폰); };
  const 대표 = async (p) => { await p.tap('[data-tab=me]'); await p.tap(/^내 칭호/, { in: '#panel' }); await p.sees({ css: '#xinfo .nbtop b' }); const t = await p.run('document.querySelector("#xinfo .nbtop b").textContent'); await p.home(); return t; }, 칭호 = (p) => p.world.db.get(줄 + '/nb') || '';
  const 고름 = async (p, 이름, 단추) => { await p.tap('[data-tab=me]'); await p.tap(/^내 칭호/, { in: '#panel' }); await p.run((n) => { [...document.querySelectorAll('#xinfo .nbcell')].filter((c) => c.textContent.indexOf(n) >= 0)[0].click(); }, 이름); await p.tap(단추, { in: '#nbpop' }); await p.home(); }, 다봄 = { link1: 1, link2: 1, link3: 1, link4: 1 };
  const 칭호둘 = () => ({ phone: phone(ME, SPOT.강남), 전체: true, seed: (db, now) => { people(db, now, ME); db.set('v2/xp/' + ME.u, { ...db.get('v2/xp/' + ME.u), ml: 60, pp: null }); } });
  add('대표 칭호를 여러 기기에서', 칭호둘(), [
    ['B1175', '폰에서 정한 대표 칭호가 컴퓨터로 들어가도 그대로이고, 컴퓨터에서 빼면 폰에서도 빠짐', async (p) => {
      await 시작(p, { s: 다봄, r: '' }); await 고름(p, '링크 배달부', '대표로 쓰기'); await wait(1500); same(칭호(p), 'link1', '정한 뒤 랭킹 칸'); await 바꿔(p, '폰', '컴퓨터'); same(칭호(p), 'link1', '컴퓨터로 들어간 뒤 랭킹 칸'); same(await 대표(p), '링크 배달부', '컴퓨터의 대표 칭호'); await p.look();
      await 고름(p, '링크 배달부', '대표 빼기'); await 바꿔(p, '컴퓨터', '폰'); same(칭호(p), '', '컴퓨터에서 뺀 뒤 랭킹 칸'); same(await 대표(p), '받은 칭호를 눌러 골라요', '컴퓨터에서 뺀 뒤 폰의 대표 칭호'); await 고름(p, '소문 수집가', '대표로 쓰기'); await 바꿔(p, '폰', '컴퓨터'); same(await 대표(p), '소문 수집가', '폰에서 새로 고른 뒤 컴퓨터의 대표 칭호'); same(칭호(p), 'link2', '새로 고른 뒤 랭킹 칸');
    }, { 길이: 90000 }],
  ]);
  add('대표 칭호를 계정으로 옮기기', 칭호둘(), [
    ['B1175', '전에 이 기기에 정해 둔 대표 칭호를 잃지 않고 계정으로 옮김', async (p) => {
      await 시작(p, { s: 다봄, r: 'link1' }); same(칭호(p), 'link1', '랭킹 칸이 지워져 있던 폰'); await 바꿔(p, '폰', '컴퓨터'); same(await 대표(p), '링크 배달부', '폰에서 옮긴 뒤 컴퓨터');
    }, { 길이: 60000 }],
    ['B1175', '정한 적 없는 기기로 먼저 들어와도 랭킹 칸의 대표 칭호를 지우지 않고 계정으로 옮김', async (p) => {
      await 시작(p, null, 'link2'); same(칭호(p), 'link2', '정한 적 없는 기기로 먼저 들어온 뒤 랭킹 칸'); same(await 대표(p), '소문 수집가', '랭킹 칸에서 옮긴 대표 칭호');
    }, { 길이: 60000 }],
  ]);
  add('대표 칭호를 받아 오지 못한 기기', 칭호둘(), [
    ['B1175', '정한 적 없는 기기가 랭킹 칸을 읽지 못해도 대표 칭호를 지우지 않고, 다시 들어오면 옮김', async (p) => {
      p.world.slow.set('/v2/rank/' + ME.u + '/nb.json', 'cut'); try { await 시작(p, null, 'link2'); await wait(2500); same(칭호(p), 'link2', '읽지 못한 뒤 랭킹 칸'); } finally { p.world.slow.delete('/v2/rank/' + ME.u + '/nb.json'); }
      await p.go(''); await wait(2500); same(await 대표(p), '소문 수집가', '다시 들어온 뒤 대표 칭호');
    }, { 길이: 60000 }],
  ]);
  add('두 기기에 다른 대표 칭호가 있을 때', 칭호둘(), [
    ['B1175', '두 기기에 정해 둔 대표 칭호가 다르면 랭킹 칸에 있던 것으로 같아짐', async (p) => {
      await 시작(p, { s: 다봄, r: 'link1' }, 'link2'); same(await 대표(p), '소문 수집가', '기기와 랭킹 칸이 다르면'); await 바꿔(p, '폰', '컴퓨터', { s: 다봄, r: 'link1' }); same(await 대표(p), '소문 수집가', '다른 것을 들고 있던 컴퓨터'); same(칭호(p), 'link2', '다른 것을 들고 있던 컴퓨터로 들어간 뒤 랭킹 칸');
    }, { 길이: 90000 }],
  ]);
  add('새 칭호 창을 여러 기기에서', 칭호둘(), [
    ['B1175', '한 기기에서 본 새 칭호 창이 다른 기기에서 또 뜨지 않음', async (p) => {
      await 시작(p, { s: { link1: 1 }, r: '' }); const 닫음 = async () => { let n = 0; for (let k = 0; k < 24; k++) { if (await p.has({ css: '#nbpop' })) { n++; await p.run('document.getElementById("nbpop")._close()'); } await wait(250); } return n; }; await p.until('!!document.getElementById("nbpop")', 15000, '시험 준비: 폰에서 새 칭호 창이 뜨지 않음'); await 닫음(); await wait(1500); p.world.db.set('v2/xp/' + ME.u + '/adk', 1); await 바꿔(p, '폰', '컴퓨터', { s: { link1: 1 }, r: '' }); same(await 닫음(), 0, '컴퓨터에서 또 뜬 새 칭호 창');
    }, { 길이: 60000 }],
  ]);
  add('컴퓨터의 Esc', { 전체: true, phone: { ...phone(ME), phone: 'pc', w: 1366, h: 768 }, seed: (db, now) => people(db, now, ME, PAL) }, [
    ['B903', '댓글 시트 위 신고 창에서 Esc는 한 번에 하나씩 닫음', async (p) => {
      await openCafe(p); await 피드(p); await p.tap('올리기', { in: '.fdw' }); await p.sees('창가 자리가 넓고 조용해요', { in: '#panel' }); 댓글(p);
      await p.tap(/창가 자리가 넓고/, { in: '#panel' }); await p.sees({ css: '#fdview' }); await p.tap(/^댓글/, { in: '#fdview' }); await p.sees('다음에 같이 가요', { in: '.cmtlist' }); await p.tap('더 보기', { in: '.cmtlist' }); await p.tap('신고하기', { in: '.cmtlist' }); await p.sees('댓글 신고');
      await esc(p); ok(!await p.has('댓글 신고'), '신고 창이 안 닫힘'); ok(await p.has({ css: '.cmtsheet' }), '밑의 댓글 시트까지 닫힘'); await esc(p); await 없음(p, '.cmtsheet', '댓글 시트가 안 닫힘'); ok(await p.has({ css: '#fdview' }), '피드까지 닫힘');
    }, { 길이: 30000 }],
  ]);
  add('알림함과 문의를 못 받았을 때', { phone: phone(ME), seed: (db, now, w) => { people(db, now, ME, PAL); w.inbox = [{ t: now - 6e5, k: 'cmt', ti: '보리 님이 내 글에 댓글을 남겼어요', bo: '창가 자리가 좋아요', id: 'n1' }]; db.set('v2/feedback/fbx1', { k: 'idea', m: '지도 글씨를 크게 할 수 있으면 좋겠어요', t: now - 3 * 864e5, u: ME.u }); db.set('v2/fbreply/fbx1', { m: '다음 판에 넣을게요', ok: 0, t: now - 864e5 }); } }, [
    ['B904', '알림함을 못 받았다가 이어지면 스스로 나옴', async (p) => {
      let cut = 1; const f = RELAY['/push/inbox']; p.answer('/push/inbox', (q, now, b, w) => cut ? 'cut' : f(q, now, b, w)); await p.go(''); await p.tap('[data-tab=me]'); await p.tap('#nbBell'); await p.sees('알림을 불러오지 못했어요', { in: '#panel' }); await wait(2500); await p.calm(3000); cut = 0;
      await 나옴(p, '창가 자리가 좋아요', '#panel', '이어진 뒤에도 알림을 다시 받지 않음'); p.world.answers.delete('/push/inbox');
    }, { 길이: 30000 }],
    ['B904', '문의를 못 받으면 보낸 문의가 없다고 하지 않고, 이어지면 답까지 나옴', async (p) => {
      끊(p); try { await p.go(''); await p.tap('[data-tab=me]'); await p.tap(/^문의와 제보/, { in: '#panel' }); await p.tap(/^내 문의/, { in: '#xinfo' }); await p.sees('문의를 불러오지 못했어요', { in: '#xinfo' }); } finally { 잇(p); }
      await 나옴(p, '답변 왔어요', '#xinfo', '이어진 뒤에도 문의가 안 나옴');
    }, { 전체: true, 길이: 30000 }],
    ['B904', '폰 시계가 5분 늦어도 알림함을 보면 종의 빨간 점이 지워짐', async (p) => {
      await p.before('var D0=Date,n0=D0.now;D0.now=function(){return n0.call(D0)-3e5};'); p.world.inbox[0].t = p.net.clock.now() - 6e4; p.world.inboxSeen = p.net.clock.now() - 36e5; p.answer('/push/inbox', (q, now, b, w) => ({ ok: 1, l: w.inbox, s: w.inboxSeen })); await p.go(''); await p.tap('[data-tab=me]'); await p.until('!!document.querySelector("#nbBell .nbdot")', 5000, '빨간 점이 없어 볼 수 없음');
      await p.tap('#nbBell'); await p.sees('창가 자리가 좋아요', { in: '#panel' }); await wait(500); await p.back(); await p.sees({ css: '#nbBell' }); await 없음(p, '#nbBell .nbdot', '알림을 봤는데 빨간 점이 남음');
    }, { 전체: true, 길이: 30000 }],
  ]);
  add('열어 둔 창이 못 받았을 때', { 전체: true, phone: phone(ME, SPOT.강남), seed: (db, now, w) => { people(db, now, ME, PAL); sharing(db, now, ME, PAL, { at: [127.03, 37.5] }); w.inbox = [{ t: now - 6e5, k: 'join', ti: '보리 님이 위치 공유에 참여했어요', bo: '', go: 'share', id: G }, { t: now - 7e5, k: 'cmt', ti: '보리 님이 내 글에 댓글을 남겼어요', bo: '', go: 'post', id: 'excomm0001' }]; db.set('v2/pub/' + PAL.u, { log: [{ t: now - 864e5, a: 1000, r: '콘센트 인증', c: '예시 카페', d: '2026-12-22' }] }); } }, [
    ['B904', '전체 랭킹과 프로필의 원두 기록', async (p) => {
      끊(p); try { await p.tap('[data-tab=me]'); await p.tap('전체 랭킹', { in: '#panel' }); await p.tap('누적', { in: '#xinfo' }); await p.sees('랭킹을 불러오지 못했어요', { in: '#xinfo' }); } finally { 잇(p); } await 나옴(p, '보리', '#xinfo', '이어진 뒤에도 랭킹이 안 나옴'); await wait(600);
      const no = '원두 기록을 불러오지 못했어요. 인터넷을 확인하고 다시 열어 주세요'; 끊(p); try { await p.tap('보리', { in: '#xinfo' }); await p.sees(no, { in: '#xinfo' }); } finally { 잇(p); } await p.gone(no, { in: '#xinfo', ms: 17000, what: '이어진 뒤에도 원두 기록을 다시 받지 않음' }); p.errs.length = 0;
    }, { 길이: 50000 }],
    ['B904', '내 피드와 링크, 댓글', async (p) => {
      await 카드(p); await 피드(p); await p.tap('올리기', { in: '.fdw' }); await p.sees('창가 자리가 넓고 조용해요', { in: '#panel' }); 댓글(p); await p.home(); await p.tap('[data-tab=me]');
      끊(p); try { await p.tap(/^내 피드와 링크/, { in: '#panel' }); await p.sees(/불러오지 못했어요/, { in: '#xinfo' }); } finally { 잇(p); } await 나옴(p, /창가 자리가 넓고/, '#xinfo', '이어진 뒤에도 내 피드가 안 나옴');
      await p.tap(/창가 자리가 넓고/, { in: '#xinfo' }); await p.sees({ css: '#fdview' }); 끊(p); try { await p.tap(/^댓글/, { in: '#fdview' }); await p.sees('댓글을 불러오지 못했어요', { in: '.cmtsheet' }); } finally { 잇(p); } await 나옴(p, '다음에 같이 가요', '.cmtsheet', '이어진 뒤에도 댓글이 안 나옴');
    }, { 길이: 60000 }],
    ['B904', '친구 관리와, 알림을 눌러 연 위치 공유 창', async (p) => {
      const no = '불러오지 못했어요. 인터넷을 확인하고 다시 열어 주세요'; 끊(p); try { await p.go(''); await p.tap('[data-tab=me]'); await p.tap('친구 관리', { in: '#panel', calm: 0 }); await p.sees(no, { in: '#xinfo', ms: 14000 }); } finally { 잇(p); } await 나옴(p, '보리', '#xinfo', '이어진 뒤에도 친구가 안 나옴');
      끊(p); try { await p.go(''); await p.tap('[data-tab=me]'); await p.tap('#nbBell'); await p.tap(/위치 공유에 참여했어요/, { in: '#panel', calm: 0 }); await p.sees(no, { in: '#xinfo', ms: 14000 }); } finally { 잇(p); } await 나옴(p, '보리', '#xinfo', '이어진 뒤에도 위치 공유 화면이 안 나옴');
    }, { 길이: 70000 }],
    ['B904', '끊겼을 때 댓글 알림을 누르면 못 받았다고 알림', async (p) => { await p.go(''); await p.tap('[data-tab=me]'); await p.tap('#nbBell'); await p.sees(/내 글에 댓글을/, { in: '#panel' }); 끊(p); try { await p.tap(/내 글에 댓글을/, { in: '#panel', calm: 0 }); await p.sees('댓글을 불러오지 못했어요', { ms: 3000 }); } finally { 잇(p); } p.errs.length = 0; }],
  ]);
  add('사진을 붙이는 중에 올리기', { 전체: true, phone: phone(ME), seed: (db, now) => people(db, now, ME) }, [
    ['B905', '사진을 줄이는 동안 올리기를 눌러도 사진 없이 올라가지 않음', async (p) => {
      await 카드(p); await 피드(p);
      await p.run(async () => { window.__f = []; for (let n = 0; n < 4; n++) { const c = document.createElement('canvas'); c.width = 4000; c.height = 3000; const x = c.getContext('2d'); for (let k = 0; k < 900; k++) { x.fillStyle = 'hsl(' + (k * 37 + n * 50) % 360 + ',60%,60%)'; x.fillRect((k * 131) % 4000, (k * 97) % 3000, 300, 220); } window.__f.push(new File([await new Promise((r) => c.toBlob(r, 'image/jpeg', .9))], 'p' + n + '.jpg', { type: 'image/jpeg' })); } });
      await p.run(() => { const i = document.querySelector('.fdw input[type=file]'), d = new DataTransfer(); window.__f.forEach((f) => d.items.add(f)); i.files = d.files; i.dispatchEvent(new Event('change', { bubbles: true })); [].find.call(document.querySelectorAll('.fdw button'), (x) => x.textContent === '올리기').click(); });
      const l = () => Object.values(p.world.db.get('v2/comm') || {}); await p.until('document.querySelectorAll(".fdw .cmth").length>=4||!document.querySelector(".fdw")', 20000, '사진 네 장이 붙지 않음'); same(l().length, 0, '줄이는 동안 누른 것으로 올라간 글');
      await wait(300); await p.tap('올리기', { in: '.fdw' }); for (let k = 0; k < 60 && !l().length; k++) await wait(200); same(l().length, 1, '올라간 글'); same(Object.keys(l()[0].p || {}).length, 4, '올라간 사진');
    }, { 길이: 50000 }],
  ]);
  add('들어온 순간 끊겼다가 이어지면', { 전체: true, phone: phone(ME, SPOT.강남), seed: (db, now) => people(db, now, ME, PAL) }, [
    ['B912', '콘센트 인증이 보던 카드에, 부탁과 찜이 제자리에 나옴', async (p) => {
      const nm = await openCafe(p), now = p.net.clock.now(); await p.tap('공유', { in: '#panel' }); await p.tap('공유', { in: '#omenu' }); await p.tap('링크 복사', { in: '#vsheet' }); await p.until('window.__did.copy.length', 3000, '링크가 복사되지 않음'); const id = (await p.run('window.__did.copy[0]')).split('/c/')[1], db = p.world.db;
      db.set('v2/seats/' + id + '/astranger0001', { o: 1, c: 'n', t: now - 864e5 }); db.set('v2/pasks/' + id + '/' + own(db, ME, id), { a: 2000, t: now - 864e5 });
      끊(p); try { await p.go(''); await 카드(p, nm); await p.sees('아직 인증이 없어요', { in: '#panel' }); } finally { 잇(p); } await 나옴(p, '1명 인증', '#panel', '이어진 뒤에도 콘센트 인증이 안 나옴');
      끊(p); try { await p.go(''); await p.tap('[data-tab=me]'); await p.tap(/^부탁 내역/, { in: '#panel' }); await p.sees('부탁을 불러오지 못했어요', { in: '#xinfo' }); } finally { 잇(p); } await 나옴(p, nm, '#xinfo', '이어진 뒤에도 건 부탁이 안 나옴');
      db.set('v2/want/' + ME.u + '/' + id, true); 끊(p); try { await p.go(''); await p.tap('[data-tab=want]'); } finally { 잇(p); } await 나옴(p, nm.slice(0, 12), '#panel', '이어진 뒤에도 다른 기기에서 한 찜이 안 나옴');
    }, { 길이: 80000 }],
    ['B912', '찜 목록을 받는 사이에 누른 찜이 늦게 온 옛 목록에 지워지지 않음', async (p) => {
      p.world.db.set('v2/want/' + ME.u, null); await p.before('var F0=window.fetch;window.fetch=function(u,o){var s=String(u&&u.url||u);if(!(o&&o.method)&&/\\/v2\\/want\\/u-me\\.json/.test(s))return F0.apply(this,arguments).then(function(r){return r.text().then(function(t){return new Promise(function(f){setTimeout(function(){window.__came=1;f(new Response(t,{status:200}));},6000);});});});return F0.apply(this,arguments);};');
      await p.run(() => { for (const k of Object.keys(localStorage)) if (/cafemap\.want$/.test(k)) localStorage.removeItem(k); }); await p.go(''); await openCafe(p); await p.tap({ css: '#panel .cbar .ohw' }); await wait(600); ok(!await p.run('window.__came'), '찜하기 전에 목록이 와서 볼 수 없음'); ok(p.world.db.get('v2/want/' + ME.u), '찜이 서버에 안 올라가 볼 수 없음');
      await p.until('window.__came', 9000, '늦은 목록이 오지 않음'); await wait(900); same(await p.run(() => Object.keys(JSON.parse(localStorage.getItem(Object.keys(localStorage).find((k) => /cafemap\.want$/.test(k))) || '{}')).length), 1, '늦은 목록이 온 뒤 이 기기에 남은 찜');
    }, { 길이: 40000 }],
  ]);
  add('받을 동네', { phone: phone(ME, SPOT.강남, { noti: 'granted', store: { 'cafemap.push': { newc: 1 }, 'cafemap.pushNd': ['서울특별시 강남구 역삼동'] } }), seed: (db, now) => people(db, now, ME) }, [
    ['B930', '받을 동네를 다시 열면 앞에 찾던 글자가 남지 않음', async (p) => { await settings(p); await p.tap(/^알림/, { in: '#panel' }); await p.tap(/^받을 동네/, { in: '#panel' }); await p.tap('동 이름으로 찾기', { in: '#panel' }); await p.type('서초'); await p.sees('서초동', { in: '#panel' }); await p.back1('동네 새 카페'); await p.tap(/^받을 동네/, { in: '#panel' }); same(await p.run('document.querySelector("#panel .ndpage input").value'), '', '다시 연 찾는 칸'); }],
  ]);
  add('마이의 긴 이름과 한 건 보기', { phone: phone(ME, SPOT.강남), seed: (db, now) => { people(db, now, ME); db.set('v2/feedback/fbcafe1', { k: 'cafe', m: '예시 커피집\n서울 강남구 역삼동 1', t: now - 864e5, u: ME.u }); } }, [
    ['B931', '내 없는 카페 제보에서 한 건을 열면 맨 위에 카페 이름이 나옴', async (p) => { await p.tap('[data-tab=me]'); await p.tap(/^문의와 제보/, { in: '#panel' }); await p.tap(/^내 없는 카페 제보/, { in: '#xinfo' }); await p.tap(/^예시 커피집/, { in: '#xinfo' }); await p.sees('서울 강남구 역삼동 1', { in: '#xinfo' }); await p.sees('예시 커피집', { in: '#xinfo', what: '한 건을 열었는데 카페 이름이' }); }],
    ['B932', '닉네임과 레벨 이름이 길어도 인증한 카페 수와 화살표가 칸 안에 있음', async (p) => {
      // 앱은 들어온 뒤 2초쯤까지 내 자료를 두 번 올린다. 그 전에 자료실을 바꾸면 두 번째 올리기가 앞의 값으로 덮으므로, 1.5초 넘게 조용해진 뒤에 바꾼다
      for (let k = 0, q = 0; k < 60 && q < 10; k++) { await wait(150); q = await p.run(() => JSON.parse(localStorage.getItem('cafemap.xpDirty') || 'null')) ? 0 : q + 1; }
      const at = 'v2/xp/' + ME.u; p.world.db.set(at, { ...(p.world.db.get(at) || {}), xp: 1300000, nick: '열두글자닉네임으로꽉채움', nickOk: 1 }); p.world.db.set('v2/rank/' + ME.u, { n: '열두글자닉네임으로꽉채움', x: 1300000, t: p.net.clock.now() - 36e5 });
      for (const w of [360, 375]) {
        await p.size(780, w); await p.go(''); await p.tap('[data-tab=me]'); await p.sees('라떼 아티스트', { in: '#panel' });
        same(await p.run(() => { const R = (q) => document.querySelector('#panel .xlvcard ' + q).getBoundingClientRect(), c = document.querySelector('#panel .mprof').getBoundingClientRect(), t = R('.xlvtxt'), out = []; for (const q of ['.xtier', '.xnick', '.lvb b', '.lvb em', '.xvc b', '.xvc small', '.xvcgo']) { const r = R(q); if (r.left < c.left + 12 || r.right > c.right - 12) out.push(q + '가 칸 밖 ' + Math.round(c.right - r.right)); } for (const q of ['.xnick', '.lvb b', '.lvb em']) if (R(q).right > R('.xvc').left + 1) out.push(q + '가 인증 수와 겹침'); return out.join(', '); }), '', w + ' 폭에서');
      }
    }, { 길이: 40000 }],
  ]);
  add('작은 폰의 친구 신청 목록', { 전체: true, phone: { ...phone(ME), w: 360, h: 640 }, seed: (db, now) => { people(db, now, ME); for (let k = 0; k < 6; k++) { const u = 'u-ex' + k; db.set('v2/rank/' + u, { n: '사람' + k, x: 5000 * k, t: now }); db.set('v2/fan/' + ME.u + '/' + u, now - 864e5); db.set('v2/fol/' + u + '/' + ME.u, now - 864e5); } } }, [
    ['B933', '친구 신청이 많아도 목록이 화면 중간에서 잘리지 않음', async (p) => {
      for (let k = 0, q = 0; k < 24 && q < 4; k++) { await wait(500); q = await p.run('(function(){var f=document.getElementById("fral");if(f)f._shut();return !f})()') ? q + 1 : 0; }
      await p.tap('[data-tab=me]'); await p.tap(/^친구 관리/, { in: '#panel' }); await p.tap(/^친구 신청/, { in: '#xinfo' }); await p.sees('받은 신청 6', { in: '#xinfo' }); same(await p.run('(function(){var c=document.querySelector("#xinfo .frscr");return c.scrollHeight-c.clientHeight})()'), 0, '목록이 저만 따로 밀리는 칸에 갇힘'); p.errs.length = 0;
    }, { 길이: 40000 }],
  ]);
  add('마이에서 저절로 뜨는 작은 창', { 전체: true, phone: phone(ME), seed: (db, now) => { people(db, now, ME); db.set('v2/xp/' + ME.u, { ...db.get('v2/xp/' + ME.u), egg: { metap: now - 35e3 } }); } }, [
    ['B934', '마이에서 무엇을 누른 직후에 저절로 뜬 이스터 에그 창이 페이지로 바뀌지 않음', async (p) => {
      await p.tap('[data-tab=me]'); await wait(27000); ok(!await p.has('이스터 에그를 찾았어요'), '이스터 에그 창이 벌써 떠서 볼 수 없음');
      await p.run(() => new Promise((f) => { [].find.call(document.querySelectorAll('#panel .mpage button'), (b) => /전체 랭킹/.test(b.textContent)).click(); setTimeout(() => { history.back(); setTimeout(() => { document.querySelector('[data-tab=map]').click(); document.querySelector('[data-tab=me]').click(); f(); }, 260); }, 120); }));
      await p.sees('이스터 에그를 찾았어요', { in: '#xinfo' }); same(await p.run('document.getElementById("xinfo").className'), '', '작은 창이 페이지로 바뀜');
    }, { 길이: 50000 }],
  ]);
  add('어두운 화면의 브랜드 도감', { 전체: true, phone: phone(ME, SPOT.강남, { store: { 'cafemap.theme': '"dark"' } }), seed: (db, now) => { people(db, now, ME); db.set('v2/xp/' + ME.u, { ...db.get('v2/xp/' + ME.u), br: { 스타벅스: now - 864e5 }, mb: 3 }); } }, [
    // B1211(사용자 2026-12-28 "화면이 어두워져야하니까", "2안 갈색으로") 전에는 종이를 밝게 두고 글자를 어둡게 했다(B936)
    ['B936', '어두운 화면에서 도감의 종이가 어둡고 이름, 번호, 찾기 칸 글자가 그 위에서 읽힘', async (p) => {
      await p.tap('[data-tab=me]'); await p.tap(/^브랜드 도감/, { in: '#panel' }); await p.sees({ css: '#xinfo .dxc:not(.off) .nm' }); same(await p.run('document.documentElement.getAttribute("data-theme")'), 'dark', '화면 모드');
      // 글자 뒤에 겹친 바탕을 차례로 칠해 실제 색으로 대비를 잰다
      const 대비 = (q) => p.run((q) => { const g = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), e = document.querySelector(q), L = (c) => { const v = [...c].slice(0, 3).map((x) => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; }, 칠 = (c) => { g.fillStyle = c; g.fillRect(0, 0, 1, 1); return L(g.getImageData(0, 0, 1, 1).data); }, 줄 = []; for (let x = e; x; x = x.parentElement) 줄.unshift(getComputedStyle(x).backgroundColor); 줄.forEach(칠); const b = L(g.getImageData(0, 0, 1, 1).data), a = 칠(getComputedStyle(e).color); return [+((Math.max(a, b) + .05) / (Math.min(a, b) + .05)).toFixed(2), +b.toFixed(3)]; }, q);
      for (const [q, what, 최소] of [['#xinfo .dxc:not(.off) .nm', '모은 브랜드 이름', 4.5], ['#xinfo .dxc:not(.off) .no', '모은 브랜드 번호', 4.5], ['#xinfo .dxc.off .nm', '못 모은 브랜드 이름', 4.5], ['#xinfo .dxq input', '찾기 칸 글자', 4.5], ['#xinfo .dxsec', '등급 이름', 4.5], ['#xinfo .dxtabs button[aria-pressed=false]', '안 고른 탭', 4.5], ['#xinfo .dxtabs button[aria-pressed=true]', '고른 탭', 4.5], ['#xinfo .dxcnt b', '모은 수', 4.5], ['#xinfo .dxdd', '전체 버튼', 4.5]]) { const [c, b] = await 대비(q); ok(b < .1, what + ' 뒤의 바탕이 밝음(' + b + ')'); ok(c >= 최소, what + '이 흐림(' + c + '배)'); }
      await p.look();
    }],
  ]);
  add('태블릿의 마이 페이지', { 전체: true, phone: { ...phone(ME), w: 820, h: 1180 }, seed: (db, now) => people(db, now, ME, PAL) }, [
    ['B937', '페이지가 떠 있는 동안 탐색 바가 반쯤 가려진 채 남지 않고, 닫으면 다시 나옴', async (p) => {
      const 바 = (on, why) => p.until('(function(){var b=document.getElementById("tabbar"),r=b.getBoundingClientRect();return (getComputedStyle(b).opacity>.9&&r.bottom<=innerHeight&&r.height>40)===' + on + '})()', 3000, why);
      await p.tap('[data-tab=me]'); await 바(true, '마이에 탐색 바가 없음');
      for (const t of ['전체 랭킹', '새 동네 지도']) { await p.tap(t, { in: '#panel' }); await p.calm(); await 바(false, t + ' 페이지에서 탐색 바가 반쯤 가려진 채 남음'); await p.back(); await 바(true, t + ' 페이지를 닫은 뒤 탐색 바가 나오지 않음'); }
      await p.tap('설정', { in: '#panel' }); await 바(true, '설정에서 탐색 바가 사라짐');
    }, { 길이: 30000 }],
  ]);
  add('로그인하지 않은 사람의 마이', { phone: phone(null, SPOT.강남) }, [
    ['B954', '로그인하지 않은 사람에게 받은 적 없는 원두 기록이 안 보이고, 로그인 안내 글이 잘리지 않음', async (p) => {
      await p.tap('[data-tab=me]'); await p.sees('원두 모으는 법', { in: '#panel' }); ok(!await p.has('원두 기록', '#panel'), '로그인하지 않았는데 원두 기록 줄이 있음');
      same(await p.run('(function(){var e=document.querySelector("#panel .macc .who small");return e.scrollWidth>e.clientWidth})()'), false, '로그인 안내 글이 잘렸는지');
    }],
  ]);
  // 오늘 처음 들어오면 누적 접속 100일이 되어 보너스 달성, 레벨 업, 새 칭호가 이어지고, 받은 친구 신청도 하나 있다. 창이 뜨면 창마다(붙들[창] 또는 2.8초) 두었다가 닫는다
  const 창들 = ['celeb', 'lvup', 'nbpop', 'fral'], 하나씩 = async (p, 붙들 = {}, 뜰때 = {}) => {
    await p.before('window.__겹침=[];new MutationObserver(function(){queueMicrotask(function(){var l=["celeb","lvup","nbpop","fral"].filter(function(i){var e=document.getElementById(i);return e&&!e.classList.contains("out")});if(l.length>1)window.__겹침.push(l.join("+"))})}).observe(document,{childList:true,subtree:true});'); await p.go(''); const 본 = []; let 지금 = '', 때 = 0;
    for (let k = 0; k < 200 && !창들.every((x) => 본.includes(x)); k++) { await wait(250);
      const id = await p.run((l) => l.find((i) => { const e = document.getElementById(i); return e && !e.classList.contains('out'); }) || '', 창들); if (id !== 지금) { 지금 = id; 때 = Date.now(); if (id && 뜰때[id]) 뜰때[id](); }
      if (id && Date.now() - 때 >= (붙들[id] || 2800)) { 본.push(id); await p.run((i) => { const e = document.getElementById(i), b = [...e.querySelectorAll('button')].find((x) => /^(확인|거절|닫기|나중에)$/.test(x.innerText.trim())); if (b) b.click(); else e.click(); }, id); } }
    const 겹 = await p.run('window.__겹침'); ok(!겹.length, '두 창이 겹쳐 뜸 ' + [...new Set(겹)].join(', ')); for (const x of 창들) ok(본.includes(x), x + ' 창이 안 뜸. 뜬 차례 ' + 본.join(', ')); return 본.join();
  };
  for (const 늦게 of [0, 1]) add(늦게 ? '저절로 뜨는 창, 친구 신청이 늦게 옴' : '저절로 뜨는 창', { phone: phone(ME, SPOT.강남, { store: { ['cafemap.nb.' + ME.u]: { s: { att1: 1, att2: 1 }, r: '' }, ['cafemap.frAl.' + ME.u]: { inv: {}, grp: {}, fan: [] } } }), seed: (db, now) => {
    people(db, now, ME); people(db, now, PAL2); db.set('v2/xp/' + ME.u, { xp: 12000, nick: ME.n, nickOk: 1, rv: 5, ad: 99, adf: 1, adk: Math.floor((now + 324e5) / 864e5) - 1, mad: 30 }); db.set('v2/fan/' + ME.u + '/' + PAL2.u, now - 6e4); db.set('v2/fol/' + PAL2.u + '/' + ME.u, now - 6e4);
  }, start: () => {} }, [
    늦게 ? ['B978', '보너스 달성 창이 뜬 뒤에 온 친구 신청 창은 레벨 업과 겹치지 않고 닫힌 뒤에 뜸', async (p) => {
      let 놓기; p.world.slow.set('/v2/fan/' + ME.u, new Promise((f) => { 놓기 = f; })); await 하나씩(p, { lvup: 5000 }, { celeb: () => 놓기() });
    }, { 길이: 90000 }] : ['B978', '친구 신청 창이 떠 있는 동안에는 보너스 달성, 레벨 업, 새 칭호 창이 기다렸다가 하나씩 뜸', async (p) => {
      const l = await 하나씩(p, { fral: 11000 }); ok(/^fral,/.test(l), '친구 신청 창이 먼저 뜨지 않아 볼 수 없음. 뜬 차례 ' + l);
    }, { 길이: 90000 }],
  ]);
  add('작은 폰의 레벨 업', { phone: { ...phone(ME, SPOT.강남), w: 360, h: 640 }, seed: (db, now) => { people(db, now, ME); for (let k = 0; k < 16; k++) { db.set('v2/feedback/exfb00' + k.toString(36), { k: 'etc', m: '예시 문의 ' + k, t: now - 864e5, u: ME.u }); db.set('v2/fbreply/exfb00' + k.toString(36), { m: '고쳤어요', ok: 1, t: now - 36e5 }); } } }, [
    ['B979', '한 번에 받은 것이 많아도 레벨 업 창의 그림과 확인 단추가 모두 화면 안에 있음', async (p) => {
      await p.until('!!document.querySelector("#lvup .got")', 60000, '레벨 업 창이 안 뜸'); await p.calm(2500);
      const r = await p.run(() => { const b = document.querySelector('#lvup .box > button').getBoundingClientRect(), g = document.querySelector('#lvup .got'); return { 줄: g.children.length, 단추아래: Math.round(innerHeight - b.bottom), 단추위: Math.round(b.top), 그림위: Math.round(document.querySelector('#lvup .lart').getBoundingClientRect().top) }; }); ok(r.줄 >= 14, '받은 것이 적어 볼 수 없음 ' + JSON.stringify(r)); ok(r.단추아래 >= 0 && r.단추위 >= 0 && r.그림위 >= 0, '그림이나 확인 단추가 화면 밖 ' + JSON.stringify(r)); await p.tap('확인', { in: '#lvup' }); await p.gone('LEVEL UP');
    }, { 길이: 90000 }],
  ]);
  // 움직임 줄이기는 앱이 뜰 때 한 번 본다. 그래서 앱이 뜨기 전에 켜 둔다
  add('움직임을 줄인 폰의 마이', { phone: phone(ME, SPOT.강남), seed: (db, now) => people(db, now, ME), start: async (p) => { await p.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }); await p.go(''); } }, [
    ['B999', '움직임을 줄인 폰에서 보너스 그림이 빈칸으로 있지 않고 바로 보임', async (p) => {
      ok(await p.run(() => matchMedia('(prefers-reduced-motion: reduce)').matches), '움직임 줄이기가 켜지지 않아 볼 수 없음'); await p.tap('[data-tab=me]'); await p.tap('보너스', { in: '#panel', calm: 0 }); await p.until('document.querySelectorAll(".fxg > .g3").length > 3', 4000, '보너스 페이지가 안 뜸'); await wait(200);
      const r = await p.run(() => { const n = document.querySelector('.fxg'), at = performance.now(); return { 그림: [...document.querySelectorAll('.fxg')].filter((g) => ![...g.children].some((c) => +getComputedStyle(c).opacity > .9)).length, 모두: document.querySelectorAll('.fxg').length }; }); same(r.그림, 0, '비어 보이는 보너스 그림(모두 ' + r.모두 + '개)'); await p.back();
    }],
  ]);
  // 앱이 꺼지지 않고 남아 있다가 돌아온 때. 앱과 서버의 시계를 함께 앞으로 당긴다
  const 시계 = (p, ms) => { const 앞 = p.world.db.now; p.world.db.now = () => 앞() + ms; return p.run((ms) => { const f = Date.now; Date.now = () => f() + ms; }, ms); };
  const 될때까지 = async (f, ms = 7000) => { for (let k = 0; k < ms / 150 && !f(); k++) await wait(150); return f(); };
  add('앱에 머문 채 돌아왔을 때', { phone: phone(ME, SPOT.강남), seed: (db, now) => { people(db, now, ME, PAL); db.set('v2/feedback/exfbback', { k: 'etc', m: '지도 글씨를 크게 할 수 있으면 좋겠어요', t: now - 864e5, u: ME.u }); } }, [
    ['B1001', '부탁한 카페에 인증이 올라왔다는 알림을 눌러 돌아오면 카드에 그 인증이 보임', async (p) => {
      const nm = await openCafe(p); await 될때까지(() => p.asked('/share').some((x) => x.q.c)); const id = p.asked('/share').filter((x) => x.q.c).pop().q.c; await p.home(); await p.leave(); p.world.db.set('v2/seats/' + id + '/astranger0001', { o: 1, c: 'n', t: p.net.clock.now() });
      await p.run((id) => { navigator.serviceWorker.dispatchEvent(new MessageEvent('message', { data: { type: 'nt', go: 'cafe', id } })); }, id); await p.enter(); await p.sees(nm.slice(0, 12), { in: '#panel' }); await p.drag(188, 440, 188, 60, 160); await 나옴(p, '1명 인증', '#panel', '알림을 눌러 돌아왔는데 카드에 새 인증이 안 나옴');
    }],
    ['B1001', '주가 바뀐 뒤 돌아오면 지난주 랭킹을 봄', async (p) => {
      const w = () => p.world.db.get('v2/xp/' + ME.u + '/wkr'); ok(await 될때까지(() => w() > 2900), '이번 주를 아직 안 봐서 볼 수 없음 ' + w()); const w0 = w(); await wait(1500); await p.leave(); await 시계(p, 5 * 864e5); await p.enter(); await 될때까지(() => w() !== w0); same(w(), w0 + 1, '마지막으로 본 주');
    }],
    ['B1001', '앱에서 나간 사이 문의가 반영되면 돌아왔을 때 마이의 빨간 점과 원두가 나옴', async (p) => {
      const xp = () => p.world.db.get('v2/xp/' + ME.u + '/xp'), x0 = xp(); await 없음(p, '#tabbar [data-tab=me].dot', '답변이 오기 전부터 빨간 점이 있어 볼 수 없음'); await p.leave(); p.world.db.set('v2/fbreply/exfbback', { m: '고쳤어요', ok: 1, t: p.net.clock.now() }); await 시계(p, 11 * 6e4); await p.enter();
      await p.until('document.querySelector("#tabbar [data-tab=me].dot")', 6000, '돌아왔는데 마이에 빨간 점이 안 뜸'); await 될때까지(() => xp() > x0); same(xp() - x0, 10000, '반영된 문의로 받은 원두');
    }],
  ]);
  const NEW = { u: 'u-new', n: '새싹', s: 'snew' + 'a'.repeat(20) };   // 가짜 구글 로그인이 주는 계정
  add('다른 계정으로 바꿔 로그인', { 전체: true, phone: (now) => phone(ME, SPOT.강남, { store: { 'cafemap.myfb': [{ id: 'exfbme', k: 'etc', m: '콩이가 보낸 문의', t: now - 864e5, acc: ME.u }], 'cafemap.recentRt': [{ f: { me: true }, t: { name: '콩이가 찾은 곳', lat: 37.55, lng: 126.97 }, at: now - 864e5 }], 'cafemap.push': { board: 1 }, 'cafemap.board': { k: '11/100000001/01001', rno: '140', rid: '100100022', m: 's1', m0: 's1', la: 3749790, ln: 12702760, s: 0, gk: '', until: now + 54e5, post: { c: 11, n: '100000001', a: '01001', rid: '100100022', rno: '140', sn: '강남역', la: 3749790, ln: 12702760 } } } }), seed: (db, now) => {
    people(db, now, ME); people(db, now, NEW); for (const [k, u, m] of [['exfbme', ME.u, '콩이가 보낸 문의'], ['exfbnew', NEW.u, '새싹이 보낸 문의']]) { db.set('v2/feedback/' + k, { k: 'etc', m, t: now - 864e5, u }); db.set('v2/fbreply/' + k, { m: '확인했어요', t: now - 36e5 }); }
  } }, [
    ['B1003', '로그아웃하고 다른 계정으로 로그인하면 앞 계정의 정류장 찜, 최근 길찾기, 문의가 넘어가지 않음', async (p) => {
      const db = p.world.db, 점 = '#tabbar [data-tab=me].dot', 칸 = () => p.run(() => ['busfav', 'recentRt'].map((k) => (JSON.parse(localStorage.getItem('cafemap.' + k) || '[]') || []).length).join()), 들음 = async () => { await p.home(); await p.tap('[data-tab=me]'); await p.tap(/^문의와 제보/, { in: '#panel' }); await p.tap(/^내 문의/, { in: '#xinfo' }); };
      await search(p, '강남역', /정류장 번호/); await p.tap('정류장 찜', { in: '#nsheet' }); await p.home(); ok(await 될때까지(() => db.get('v2/favx/' + ME.u) && db.get('v2/xp/' + ME.u + '/rtr')), '앞 계정의 찜과 길찾기가 서버에 없어 볼 수 없음'); same(await 칸(), '1,1', '로그아웃하기 전 이 기기의 찜과 길찾기'); ok(await p.run('JSON.parse(localStorage.getItem("cafemap.board")||"null")'), '승차 알림이 걸려 있지 않아 볼 수 없음'); ok(await p.has({ css: 점 }), '앞 계정에 답변의 빨간 점이 없어 볼 수 없음');
      await settings(p); await p.tap('로그아웃', { in: '#panel' }); same(await 칸(), '0,0', '로그아웃한 뒤 이 기기에 남은 찜과 길찾기'); ok(!await p.run('JSON.parse(localStorage.getItem("cafemap.board")||"null")'), '로그아웃했는데 승차 알림이 켜진 채로 남음'); ok(p.asked('/push/board').some((x) => /"stop":1/.test(JSON.stringify(x.body).replace(/\\/g, ''))), '서버의 승차 알림을 끄지 않음'); ok(!await p.has({ css: 점 }), '로그아웃했는데 앞 계정의 빨간 점이 남음'); await 들음(); await p.sees('아직 보낸 문의가 없어요', { in: '#xinfo' }); await p.look();
      await p.home(); await p.tap('[data-tab=me]'); await p.tap(/로그인/, { in: '#panel' }); await p.until('window.__gsi', 5000, '구글 로그인을 못 불러옴'); await p.run(() => { __gsi.callback({ credential: 'x' }); }); await p.sees('다시 오셨네요', { in: '#xinfo', ms: 9000 }); await p.look(); await p.tap('확인', { in: '#xinfo' });
      await p.until('document.querySelector("' + 점 + '")', 5000, '로그인했는데 이 계정 문의의 답변에 빨간 점이 안 뜸'); await wait(1500); ok(!db.get('v2/favx/' + NEW.u), '앞 계정의 정류장 찜이 새 계정에 올라감'); ok(!db.get('v2/xp/' + NEW.u + '/rtr'), '앞 계정의 길찾기가 새 계정에 올라감'); same(await 칸(), '0,0', '로그인한 뒤 이 기기의 찜과 길찾기');
      await 들음(); await p.sees('새싹이 보낸 문의', { in: '#xinfo' }); ok(!await p.has('콩이가 보낸 문의', '#xinfo'), '앞 계정이 보낸 문의가 보임');
    }, { 길이: 60000 }],
  ]);
  add('앞 계정이 보낸 참여 요청', { phone: (now) => phone(NEW, SPOT.강남, { store: { 'cafemap.frReq': { [G]: { k: 'examplekey01', e: now + 54e5, o: PAL.u, u: ME.u } } } }), seed: (db, now) => { people(db, now, NEW); sharing(db, now, PAL, ME, { at: [127.03, 37.5] }); } }, [
    ['B1003', '앞 계정이 위치 공유에 보낸 참여 요청이 새 계정에 거절됐다고 뜨지 않음', async (p) => {
      ok(await 될때까지(() => p.world.asked.some((x) => /\/v2\/(lgm|lgi)\/u-new/.test(x.p))), '친구 자료를 받지 않아 볼 수 없음'); await wait(1500); ok(!await p.has({ css: '#fral' }), '받은 적 없는 답이 뜸: ' + await p.run('(document.getElementById("fral")||{}).innerText')); ok(await p.run((g) => !!JSON.parse(localStorage.getItem('cafemap.frReq') || '{}')[g], G), '앞 계정의 요청이 지워짐');
    }],
  ]);
  // 켜진 글씨와 바로 뒤 바탕의 밝기 차이(대비). 어두운 화면에서 바탕이나 글씨 하나만 바뀌면 여기서 잡힌다
  const 대비 = (p, css) => p.run((css) => {
    const v = (c) => (c.match(/[\d.]+/g) || [0, 0, 0, 0]).map(Number), l = (c) => { const f = (x) => { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
    const e = document.querySelector(css); if (!e) return null; let q = e; while (q) { const b = v(getComputedStyle(q).backgroundColor); if (b.length < 4 || b[3] > .98) break; q = q.parentElement; }
    const a = l(v(getComputedStyle(e).color)), b = l(v(getComputedStyle(q).backgroundColor)); return Math.round((Math.max(a, b) + .05) / (Math.min(a, b) + .05) * 100) / 100;
  }, css);
  add('마이의 인스타와 유튜브', { phone: phone(ME), seed: (db, now) => people(db, now, ME) }, [
    ['B1248', '마이 도움말 아래의 두 로고가 카페지도 인스타와 유튜브를 엶', async (p) => {
      await p.tap('[data-tab=me]'); await p.until('document.querySelector("#panel .snsl")', 6000, '로고 줄이 없음'); await p.run(() => { window.__연곳 = []; window.open = (u) => { window.__연곳.push(u); return null; }; });
      for (const c of ['ig', 'yt']) await p.tap({ css: '#panel .snsb.' + c });
      same(await p.run('window.__연곳.join() || window.testSnsUrl || ""'), 'https://www.instagram.com/cafemap_app/,https://www.youtube.com/@cafemap_app', '연 주소'); await p.look();
    }],
  ]);
  add('사용법의 점 색', { phone: phone(ME), seed: (db, now) => people(db, now, ME) }, [
    ['B1033', '사용법의 지도의 점 색이 지도에 그리는 점과 같음', async (p) => {
      await p.tap('[data-tab=me]'); await p.tap('사용법', { in: '#panel' }); await p.tap('지도의 점', { in: '#xinfo' }); await p.sees({ css: '#xinfo .clegend' });
      const r = await p.run(() => { const v = (n) => { const e = document.createElement('i'); e.style.color = 'var(' + n + ')'; document.body.appendChild(e); const c = getComputedStyle(e).color; e.remove(); return c; }; return [[...document.querySelectorAll('#xinfo .clegend .clrow')].slice(0, 3).map((e) => getComputedStyle(e.querySelector('circle')).fill), ['--c-fr', '--c-low', '--c-ind'].map(v)]; });
      same(r[0].join(' '), r[1].join(' '), '프랜차이즈, 저가커피, 개인카페의 색');
    }],
  ]);
  add('어두운 화면의 글씨', { phone: phone(ME, SPOT.강남, { store: { 'cafemap.theme': '"dark"' } }), seed: (db, now) => people(db, now, ME) }, [
    ['B1030', '어두운 화면의 역 창에서 노선 띠 가운데의 역 이름이 읽힘', async (p) => { await search(p, '강남역', /^강남역.*신분당/); await p.sees('성수행', { in: '#nsheet' }); const k = await 대비(p, '#nsheet .substrip .stn span'); ok(k >= 4.5, '역 이름과 바탕의 밝기 차이가 ' + k + '배'); await p.look(); await p.home(); }],
    ['B1031', '어두운 화면에서 새 동네와 새 브랜드 보너스의 숫자가 흐리지 않음', async (p) => {
      for (const [줄, css] of [['새 동네 지도', '.dmbonus b'], ['브랜드 도감', '.dxbon2 b']]) { await p.home(); await p.tap('[data-tab=me]'); await p.tap(줄, { in: '#panel' }); await p.sees({ css }, { ms: 8000 }); const k = await 대비(p, css); ok(k >= 4.5, 줄 + '의 숫자와 바탕의 밝기 차이가 ' + k + '배'); await p.back(); }
    }],
  ]);
  add('어두운 화면의 약관', { phone: phone(ME, SPOT.강남, { store: { 'cafemap.theme': '"dark"' } }), seed: (db, now) => people(db, now, ME) }, [
    ['B1004', '어두운 화면에서 약관의 링크가 앱의 보라 글씨색으로 보임', async (p) => {
      await settings(p); await p.tap('앱 정보', { in: '#panel' }); await p.tap('이용약관', { in: '#xinfo' }); await p.until('(function(){var f=document.querySelector(".xdoc iframe");return f&&!f.hidden&&f.contentDocument.querySelector("main a[href*=privacy]")})()', 6000, '이용약관이 안 나옴'); await p.look();
      const r = await p.run(() => { const f = document.querySelector('.xdoc iframe'), t = document.createElement('i'); t.style.color = 'var(--pri-t)'; document.getElementById('xinfo').appendChild(t); const c = getComputedStyle(t).color; t.remove(); return [getComputedStyle(f.contentDocument.querySelector('main a[href*=privacy]')).color, c]; }); same(r[0], r[1], '링크 색');
    }],
  ]);
  add('주가 끝나는 때의 랭킹', { 전체: true, phone: phone(ME, SPOT.강남), seed: (db, now) => people(db, now, ME), start: async (p) => { await p.before('var s=window.setInterval;window.setInterval=function(f,ms){return s.call(window,f,ms===3e4?500:ms)};'); await p.go(''); } }, [
    ['B1002', '이번 주 랭킹을 보는 동안 주가 끝나면 새 주의 순위와 남은 시간으로 바뀜', async (p) => {
      await p.tap('[data-tab=me]'); await p.tap('전체 랭킹', { in: '#panel' }); await p.sees('남은 시간', { in: '#xinfo' }); const 남음 = () => p.run(() => document.querySelector('.rkleft b').textContent), a = await 남음(); ok(/^4일/.test(a), '예시의 때가 달라 볼 수 없음 ' + a);
      const 물음 = () => p.world.asked.filter((x) => /\/v2\/week\//.test(x.p)).length, n = 물음(); await 시계(p, 5 * 864e5); await wait(1500); const b = await 남음(); ok(/^6일/.test(b), '주가 끝났는데 남은 시간이 ' + b); ok(물음() > n, '새 주의 순위를 받지 않음');
    }],
  ]);
  // B997 큰 버튼은 앱 어디서나 높이 48px, 글자 16px, 모서리 14px이고 글이 한 줄로 다 들어간다
  const 큰버튼 = async (p, q, n) => { const l = await p.run((q) => [...document.querySelectorAll(q)].filter((e) => e.offsetHeight).map((e) => { const g = document.createRange(); g.selectNodeContents(e); const c = getComputedStyle(e), b = e.getBoundingClientRect(), r = [...g.getClientRects()].filter((x) => x.width > 1), 끝 = (k, f) => f(...r.map((x) => x[k])); return [e.innerText.trim(), e.offsetHeight + 'px ' + c.fontSize + ' ' + c.borderTopLeftRadius, r.length > 0 && 끝('left', Math.min) >= b.left + 6 && 끝('right', Math.max) <= b.right - 6 && 끝('bottom', Math.max) - 끝('top', Math.min) < 30]; }), q); same(l.length, n, q + ' 버튼 수'); const 틀림 = l.filter((a) => a[1] !== '48px 16px 14px' || !a[2]); ok(!틀림.length, '48px, 16px, 14px이 아니거나 글이 한 줄에 안 들어감 ' + JSON.stringify(틀림)); };
  add('저절로 뜨는 창의 버튼', { 전체: true, phone: { ...phone(ME, SPOT.강남, { store: { ['cafemap.nb.' + ME.u]: { s: { att1: 1, att2: 1 }, r: '' } } }), w: 320, h: 568 }, seed: (db, now) => { people(db, now, ME); db.set('v2/xp/' + ME.u, { xp: 12000, nick: ME.n, nickOk: 1, rv: 5, ad: 99, adf: 1, adk: Math.floor((now + 324e5) / 864e5) - 1, mad: 30 }); }, start: async (p) => { await p.go(''); } }, [
    ['B997', '폭이 320인 폰에서 보너스 달성, 레벨 업, 새 칭호 창의 버튼이 앱의 다른 큰 버튼과 같은 크기', async (p) => {
      for (const id of ['celeb', 'lvup', 'nbpop']) { await p.until('document.getElementById("' + id + '")', 25000, id + ' 창이 안 뜸'); await wait(id === 'lvup' ? 2200 : 900); await 큰버튼(p, id === 'lvup' ? '#lvup button' : '#' + id + ' .btn', id === 'nbpop' ? 2 : 1); await p.tap(/^(확인|나중에|닫기)$/, { in: '#' + id }); }
    }, { 길이: 60000 }],
  ]);
  add('이스터 에그 창의 버튼', { 전체: true, phone: { ...phone(ME, SPOT.강남), w: 320, h: 568 }, seed: (db, now) => { people(db, now, ME); db.set('v2/xp/' + ME.u, { xp: 90000, nick: ME.n, nickOk: 1, rv: 5, mb: 200, md: 200, mv: 200, ad: 5, adk: Math.floor((now + 324e5) / 864e5), adf: now - 9 * 864e5, egg: { qmark: now - 9e7 }, ega: { qmark: 1 } }); } }, [
    ['B997', '폭이 320인 폰에서 이스터 에그를 여는 창, 카드, 규칙 창의 버튼이 앱의 다른 큰 버튼과 같은 크기', async (p) => {
      await p.home(); await p.tap('[data-tab=me]'); await p.tap(/^이스터 에그/, { in: '#panel' }); await p.tap({ css: '#xinfo .egrib' }); await p.calm(); await 큰버튼(p, '.egsheet .btn', 1); await p.tap('확인', { in: '.egsheet' });
      await p.tap(/\?\?\?/, { in: '#xinfo' }); await p.calm(); await 큰버튼(p, '.egsheet .btn', 2); await p.tap(/로 열기/, { in: '.egsheet' }); await p.calm(); await 큰버튼(p, '.egsheet .btn', 2); await p.tap(/한 번 더/, { in: '.egsheet' }); await p.until('document.querySelector("#egrev .late.on")', 9000, '카드가 안 뜸'); await wait(700); await 큰버튼(p, '#egrev button.ok', 1); await p.look();
    }, { 길이: 40000 }],
  ]);
  add('로그인하지 않은 사람의 댓글 창', { 전체: true, phone: { ...phone(ME, SPOT.강남), w: 360, h: 640 }, seed: (db, now) => people(db, now, ME, PAL) }, [
    ['B997', '로그인하고 댓글 쓰기 버튼이 앱의 다른 큰 버튼과 같은 크기', async (p) => {
      const nm = await 카드(p); await 피드(p); await p.tap('올리기', { in: '.fdw' }); await p.sees('창가 자리가 넓고 조용해요', { in: '#panel' }); await p.home(); await settings(p); await p.tap('로그아웃', { in: '#panel' }); await p.home();
      await 카드(p, nm); await p.tap('피드', { in: '.otseg' }); await p.tap(/창가 자리가 넓고/, { in: '#panel' }); await p.tap(/^댓글/, { in: '#fdview' }); await p.sees('로그인하고 댓글 쓰기', { in: '.cmtsheet' }); await p.calm(); await 큰버튼(p, '.cmtsheet .cmgo', 1); await p.look();
    }, { 길이: 40000 }],
  ]);
  add('마이의 사진 메뉴', { phone: phone(ME, SPOT.강남), seed: (db, now) => { people(db, now, ME); db.set('v2/xp/' + ME.u, { xp: 12000, nick: ME.n, nickOk: 1, rv: 5, ad: 5, adf: 1, adk: Math.floor((now + 324e5) / 864e5) - 1, mad: 5 }); }, start: async (p) => { await p.before('var s=window.setTimeout;window.setTimeout=function(f,ms){if(f&&f.name==="attendTick")ms=6e5;return s.call(window,f,ms)};'); await p.go(''); } }, [
    ['B980', '사진 메뉴를 연 동안 뒤늦은 자료가 와도 메뉴가 사라지지 않음', async (p) => {
      await p.tap('[data-tab=me]'); await p.tap({ css: '#panel .xtier' }); await p.sees('사진 올리기', { in: '#panel' }); ok(p.world.db.get('v2/xp/' + ME.u + '/ad') === 5, '메뉴를 열기 전에 오늘 접속이 이미 세어져 볼 수 없음');
      await p.run('document.dispatchEvent(new Event("visibilitychange"))'); for (let k = 0; k < 40 && p.world.db.get('v2/xp/' + ME.u + '/ad') !== 6; k++) await wait(250); same(p.world.db.get('v2/xp/' + ME.u + '/ad'), 6, '오늘 접속'); await wait(600); ok(await p.has('사진 올리기', '#panel'), '사진 메뉴가 저절로 사라짐');
      await p.tap('사진 올리기', { in: '#panel' }); await wait(400); ok(!(await p.has('사진 올리기', '#panel')), '고른 뒤에도 메뉴가 남음');
    }],
  ]);
  add('사람이 많은 랭킹', { phone: phone(ME, SPOT.강남), seed: (db, now) => { people(db, now, ME); for (let k = 0; k < 60; k++) db.set('v2/rank/u-ex' + k, { n: '사람' + k, x: 3000 * (60 - k), t: now }); } }, [
    ['B959', '랭킹에 사람이 많아도 맨 아래 내 순위 줄이 잘리지 않음', async (p) => {
      await p.tap('[data-tab=me]'); await p.tap('전체 랭킹', { in: '#panel' }); await p.tap('누적', { in: '#xinfo' }); await p.sees('사람5', { in: '#xinfo' });
      const r = await p.run(() => { const e = document.querySelector('#xinfo .rkmine'), b = e.getBoundingClientRect(); return { 잘린: e.scrollHeight - e.clientHeight, 아래: Math.round(innerHeight - b.bottom), 높이: Math.round(b.height) }; }); ok(r.잘린 <= 1 && r.아래 >= 0 && r.높이 > 40, '내 순위 줄이 잘림 ' + JSON.stringify(r));
    }],
  ]);
  // B1209(사용자 2026-12-28) 사람이 적으면 빈 줄이 높이 없이 눌려 구분선만 촘촘히 몰렸다. 빠른 점검은 누적만, 전체 점검은 세 기간 모두. 칸 높이가 바뀐 뒤에도 본다
  for (const [모드, 이름] of [['dark', '어두운'], ['light', '밝은']]) add(이름 + ' 모드에서 사람이 적은 랭킹', { 전체: 모드 === 'light', phone: phone(ME, SPOT.강남, { store: { 'cafemap.theme': JSON.stringify(모드) } }), seed: (db, now) => { people(db, now, ME, PAL); for (let k = 0; k < 3; k++) db.set('v2/rank/u-ex' + k, { n: '사람' + k, x: 40 - k, b: 0, d: 0, t: now }); const w = Math.floor((now - 3132e5) / 6048e5) - 1; for (const [x, v] of [[PAL, 3000], [ME, 5000]]) db.set('v2/week/' + w + '/' + x.u, { n: x.n, k: w, x: v, b: 1, d: 1, t: now - 5 * 864e5 }); } }, [
    ['B1209', 이름 + ' 모드의 폰에서 사람이 적은 랭킹의 빈 줄이 다른 줄처럼 벌어지고 내 순위 줄이 그대로 보임', async (p) => {
      const 재기 = async (말) => { await wait(350); const r = await p.run(() => { const q = (x) => [...document.querySelectorAll('#xinfo ' + x)], l = q('.xll.rkl')[0], b = l.getBoundingClientRect(), m = q('.rkmine')[0], c = m.getBoundingClientRect(), e = q('.rkempty').map((x) => x.getBoundingClientRect()); return { 높이: [...new Set(e.map((x) => Math.round(x.height)))], 수: e.length, 남음: e.length ? Math.round(b.bottom - e[e.length - 1].bottom) : 0, 넘침: l.scrollHeight - l.clientHeight, 내줄: Math.round(c.height), 잘림: m.scrollHeight - m.clientHeight, 아래: Math.round(innerHeight - c.bottom), 줄: q('.xll.rkl .xli:not(.rkempty)').length }; });
        const s = 말 + ' ' + JSON.stringify(r); ok(r.줄 > 0, '순위 줄이 없음 ' + s); ok(r.높이.every((h) => h === 49), '빈 줄이 눌림 ' + s); ok(!r.수 || r.넘침 <= 1, '빈 줄 때문에 목록이 밀림 ' + s); if (r.수) ok(r.남음 >= 0 && r.남음 < 60, '빈 줄이 칸 끝까지 차지 않음 ' + s); if (r.내줄) ok(r.내줄 > 40 && r.잘림 <= 1 && r.아래 >= 0, '내 순위 줄이 눌리거나 밀림 ' + s); return r.수; };
      await p.tap('[data-tab=me]'); await p.tap('전체 랭킹', { in: '#panel' });
      for (const 탭 of ['원두', '브랜드 도감', '새 동네 지도']) { await p.tap(탭, { in: '#xinfo' }); for (const 기간 of 모드 === 'dark' ? ['누적'] : ['이번 주', '지난주', '누적']) { await p.tap(기간, { in: '.rkper' }); await p.until('!document.querySelector("#xinfo .rkl .skl")', 5000, 탭 + ' ' + 기간 + '이 안 나옴'); const c = await 재기(탭 + ' ' + 기간); ok(c > 0, 탭 + ' ' + 기간 + '에 빈 줄이 없음'); } }
      await p.look(); await p.size(375, 740); await wait(400); const a = await 재기('화면이 낮아진 뒤'); await p.size(375, 920); await wait(400); const b = await 재기('화면이 높아진 뒤'); ok(b > a, '높아진 칸이 빈 줄로 안 참 ' + a + ' ' + b);
    }, { 길이: 60000 }],
  ]);
  add('앱 정보의 약관', { phone: phone(ME, SPOT.강남), seed: (db, now) => people(db, now, ME) }, [
    ['B960', '약관을 받는 동안 회색 줄이 나오고, 못 받으면 알린 뒤 이어지면 스스로 나옴', async (p) => {
      const 열기 = async (t) => { await p.home(); await settings(p); await p.tap('앱 정보', { in: '#panel' }); await p.tap(t, { in: '#xinfo' }); }, 나옴 = (ms, 말) => p.until('(function(){var f=document.querySelector("#xinfo iframe");return f&&!f.hidden&&f.contentDocument&&/시행일/.test(f.contentDocument.body.innerText)&&!document.querySelector("#xinfo .skl")})()', ms, 말), F = p.world.files;
      let 놓기 = null; F.set('terms.html', (b) => new Promise((f) => { 놓기 = () => f(b); })); await 열기('이용약관'); for (let k = 0; k < 30 && !놓기; k++) await wait(100); ok(놓기, '약관을 받으러 가지 않음'); ok(await p.has({ css: '#xinfo .skl .skb' }), '받는 동안 회색 줄이 없음'); F.delete('terms.html'); 놓기(); await 나옴(6000, '이용약관이 안 나옴');
      F.set('privacy.html', () => ({ __code: 503 })); await 열기('개인정보처리방침'); await p.sees('개인정보처리방침을 불러오지 못했어요', { in: '#xinfo' }); F.delete('privacy.html'); await 나옴(20000, '이어진 뒤에도 개인정보처리방침이 안 나옴'); p.errs.length = 0;
    }, { 길이: 60000 }],
  ]);
  add('늦게 올라간 프로필 사진', { 전체: true, phone: phone(ME, SPOT.강남), seed: (db, now) => people(db, now, ME) }, [
    ['B956', '프로필 사진이 늦게 올라가도 그사이 길찾기 칸에 치던 글자가 남음', async (p) => {
      await p.tap('[data-tab=me]'); p.world.slow.set('/pic', 4000); await wait(1500); await p.tap({ css: '#panel .xtier' }); await p.tap('사진 올리기', { in: '#panel' });
      await p.run(async () => { const c = document.createElement('canvas'); c.width = c.height = 400; const b = await new Promise((r) => c.toBlob(r, 'image/jpeg')), i = [...document.querySelectorAll('body > input[type=file]')].pop(), d = new DataTransfer(); d.items.add(new File([b], 'a.jpg', { type: 'image/jpeg' })); i.files = d.files; i.dispatchEvent(new Event('change')); });
      await p.tap('[data-tab=route]'); await p.tap('도착지 검색'); await p.type('강남'); ok(!await p.has('프로필 사진을 바꿨어요'), '글자를 치기 전에 사진이 올라가서 볼 수 없음'); await p.run('document.getElementById("rtq").__was = 1'); await p.sees('프로필 사진을 바꿨어요', { ms: 9000 }); await wait(500);
      same(await p.run('(document.getElementById("rtq")||{}).value'), '강남', '사진이 올라간 뒤 길찾기 칸'); ok(await p.run('(function () { var q = document.getElementById("rtq"); return !!q && q.__was === 1 && document.activeElement === q; })()'), '사진이 올라가며 치던 칸이 새것으로 바뀌어 자판이 닫힘');
    }, { 길이: 40000 }],
  ]);
  add('앱이 알려 준 위젯 목록', { phone: phone(ME, SPOT.강남, { store: { 'cafemap.shell': 2 } }), seed: (db, now) => people(db, now, ME) }, [
    ['B898', '이 기기의 기록이 없어도 위젯에 저장된 줄이 설정에 그대로 보임', async (p) => {
      await p.before('window.CafeApp={widget:function(){return JSON.stringify({n:3,d:[{k:"b",n:"예시 정류장",no:"146",col:"#3182f6",dir:"강남역 방면",u:"c=1&n=2",r:"146",ri:"100100146",go:JSON.stringify({b:[37.5,127.03,"예시 정류장","22009","서울","122000009"]})},{k:"s",n:"강남역",no:"2",col:"#00a84d",dir:"역삼 방면",u:"n=1",dk:"1",go:JSON.stringify({s:[127.0276,37.4979,"강남"]})}]})}};');
      await p.go(''); await settings(p); await p.tap(/^홈 화면 위젯/, { in: '#panel' }); await p.sees(/예시 정류장/, { in: '#panel' }); await p.sees(/강남역/, { in: '#panel' }); await p.look();
    }],
  ]);
  // 사용자가 시안을 보고 정한 일곱 가지(2026-12-24)
  add('랭킹의 시상대', { phone: phone(ME), seed: (db, now) => people(db, now, ME, PAL, PAL2) }, [
    ['B1011', '이번 주 랭킹의 시상대와 메달은 원두를 모은 사람만 받고, 아무도 없으면 시상대 없이 줄만 나옴', async (p) => {
      const db = p.world.db, now = p.net.clock.now(), k = Object.keys(db.get('v2/week') || {})[0], N = ['하늘', '밤샘개발', '라떼한잔']; ok(k, '예시에 이번 주 랭킹이 없음');
      const 넣 = (i, x) => db.set('v2/week/' + k + '/u-ex' + i, { n: N[i], k: +k, x, b: 0, d: 0, t: now - (i + 1) * 36e5, ax: now, ab: now, ad: now });
      const 봄 = async () => { await p.home(); await p.tap('[data-tab=me]'); await p.tap('전체 랭킹', { in: '#panel' }); await p.calm(2000); await p.sees('하늘', { in: '#xinfo' }); return p.run(() => { const v = (e) => +(e.textContent.replace(/[^0-9]/g, '') || 0), P = document.querySelector('#xinfo .rkpod'), L = [...document.querySelectorAll('#xinfo .rkl .xli:not(.rkempty):not(.rkghost)')]; return { 받침: P ? P.querySelectorAll('.rkps').length : 0, 사람: P ? [...P.querySelectorAll('.rkpv')].map(v) : [], 줄: L.length, 메달: [...document.querySelectorAll('#xinfo .xli')].filter((e) => e.querySelector('.rt') && !v(e.querySelector('.rt')) && !e.querySelector('.rkn')).length }; }); };
      N.forEach((_, i) => 넣(i, 0)); const a = await 봄(); same(a.사람.length, 0, '아무도 안 모은 주의 시상대에 선 사람 수'); same(a.받침, 0, '아무도 안 모은 주의 시상대 받침 수'); same(a.메달, 0, '원두 0인데 메달을 단 줄 수'); ok(a.줄 >= 3, '원두 0인 사람이 줄에 없음 ' + JSON.stringify(a));
      넣(0, 4500); await p.go(''); const b = await 봄(); same(b.사람.length, 1, '한 명만 모은 주의 시상대에 선 사람 수'); ok(b.사람[0] > 0, '시상대에 원두 0인 사람이 섬'); same(b.받침, 3, '시상대 받침 수'); same(b.메달, 0, '원두 0인데 메달을 단 줄 수'); await p.look();
    }, { 길이: 50000 }],
  ]);
  const 묻기 = async (p, 말) => { await p.sees('쓰던 글을 지우고 나갈까요?', { ms: 3000 }); await p.calm(1200); };
  add('쓰던 글 묻기', { phone: phone(ME), seed: (db, now) => { people(db, now, ME, PAL); db.set('v2/xp/' + ME.u + '/egs', { qmark2: now - 9e5 }); } }, [
    ['B1012', '피드를 쓰다가 뒤로 가거나 X를 누르면 묻고, 계속 쓰면 글이 그대로고, 나가면 닫히고, 쓴 것이 없으면 바로 닫힘', async (p) => {
      const 열 = async () => { await p.home(); await openCafe(p); await p.drag(188, 440, 188, 60, 160); await p.tap('피드', { in: '.otseg' }); await p.tap('첫 피드 올리기', { in: '#panel' }); await p.sees({ css: '.cmta' }); };
      await 열(); await p.back(); await p.gone({ css: '#cmsheet' }); await p.gone({ css: '#lvask' });
      await p.tap('첫 피드 올리기', { in: '#panel' }); await p.type('창가 자리가 넓어요', '.cmta'); await p.back(); await 묻기(p); await p.look(); await p.back(); await p.gone({ css: '#lvask' }); same(await p.run('document.querySelector(".cmta").value'), '창가 자리가 넓어요', '묻는 창에서 뒤로 간 뒤의 글');
      await p.tap({ css: '#cmsheet .cmsh .ib' }); await 묻기(p); await p.tap('계속 쓰기'); await p.gone({ css: '#lvask' }); same(await p.run('document.querySelector(".cmta").value'), '창가 자리가 넓어요', '계속 쓰기를 누른 뒤의 글');
      await p.back(); await 묻기(p); await p.tap('나가기'); await p.gone({ css: '#cmsheet' }); await p.gone({ css: '#lvask' }); await p.sees('첫 피드 올리기', { in: '#panel' });
    }, { 길이: 60000 }],
    ['B1012', '문의하기와 없는 카페 제보도 쓰던 글이 있으면 묻고, 나가면 앞 화면으로 한 칸만 감', async (p) => {
      for (const [줄, 글칸] of [[/^문의하기/, '#xinfo textarea'], [/^없는 카페 제보/, '#xinfo input.cafin']]) {
        await p.home(); await p.tap('[data-tab=me]'); await p.tap(/^문의와 제보/, { in: '#panel' }); await p.tap(줄, { in: '#xinfo' }); await p.type('글씨가 겹쳐 보여요', 글칸); await p.back(); await 묻기(p); await p.tap('계속 쓰기'); await p.gone({ css: '#lvask' }); same(await p.run((c) => document.querySelector(c).value, 글칸), '글씨가 겹쳐 보여요', 줄 + ' 계속 쓰기를 누른 뒤의 글');
        await p.back(); await 묻기(p); await p.tap('나가기'); await p.gone({ css: '#lvask' }); await p.sees('내 없는 카페 제보', { in: '#xinfo' }); await p.back(); await p.gone({ css: '#xinfo' }); await p.sees('문의와 제보', { in: '#panel' });
      }
    }, { 길이: 60000 }],
    ['B1032', '신고, 정보 수정 제안, 메모도 쓰던 글이 있으면 묻고, 계속 쓰면 글이 그대로고, 나가면 그 창만 닫힘', async (p) => {
      const 본 = async (칸, 창, 닫기) => {
        await p.type('글씨가 겹쳐 보여요', 칸); await p.back(); await 묻기(p); await p.tap('계속 쓰기'); await p.gone({ css: '#lvask' }); same(await p.run((c) => document.querySelector(c).value, 칸), '글씨가 겹쳐 보여요', 창 + ' 계속 쓰기를 누른 뒤의 글');
        if (닫기) { await p.tap(닫기, { in: '#xinfo' }); await 묻기(p); await p.back(); await p.gone({ css: '#lvask' }); }
        await p.back(); await 묻기(p); await p.tap('나가기'); await p.gone({ css: '#lvask' }); await p.gone({ css: 칸 });
      };
      await p.home(); await p.tap('[data-tab=me]'); await p.tap('전체 랭킹', { in: '#panel' }); await p.tap('누적', { in: '#xinfo' }); await p.tap('보리', { in: '#xinfo' }); await p.tap('더 보기', { in: '#xinfo' }); await p.tap('신고하기', { in: '#xinfo' }); await 본('#xinfo .rpta', '신고', '취소');
      await p.home(); await openCafe(p); await p.drag(188, 440, 188, 60, 160); await p.tap('메모, 공유', { in: '#panel' }); await p.tap('메모', { in: '#omenu' }); await 본('#xinfo .memota', '메모', '닫기'); await p.sees({ css: '#panel h1.hcopy' });
      await p.tap('매장 정보', { in: '.otseg' }); await p.tap({ css: '#panel .ofix' }); await p.tap('그 밖에 틀린 정보', { in: '#xinfo' }); await 본('#xinfo .rpta', '정보 수정 제안', '닫기'); await p.sees({ css: '#panel .ofix' });
      await p.tap({ css: '#panel .ofix' }); await p.tap('그 밖에 틀린 정보', { in: '#xinfo' }); await p.back(); await p.gone({ css: '#xinfo' }); ok(!await p.has({ css: '#lvask' }), '쓴 것이 없는데 물음');
    }, { 길이: 70000 }],
    ['B1015', '문의를 보낸 뒤 화면에 제목이 한 번만 나옴', async (p) => {
      await p.home(); await p.tap('[data-tab=me]'); await p.tap(/^문의와 제보/, { in: '#panel' }); await p.tap(/^문의하기/, { in: '#xinfo' }); await p.type('글씨가 겹쳐 보여요', '#xinfo textarea'); await p.tap('보내기', { in: '#xinfo' }); await p.sees('문의를 보냈어요'); await p.calm(1500);
      same(await p.run(() => [...document.querySelectorAll('#xinfo h2')].filter((e) => e.textContent.trim() === '문의를 보냈어요' && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden').length), 1, '문의를 보냈어요 제목이 보이는 수');
    }, { 길이: 40000 }],
    ['B1323', '쓰는 창에 안 써도 된다는 말이 없고, 문의를 보낸 뒤 창의 글이 한 문장임', async (p) => {
      await p.home(); await p.tap('[data-tab=me]'); await p.tap(/^문의와 제보/, { in: '#panel' }); await p.tap(/^없는 카페 제보/, { in: '#xinfo' }); await p.sees('한마디', { in: '#xinfo' }); await p.look();
      ok(!await p.run('/안 써도|선택[)]/.test([].map.call(document.querySelectorAll("#xinfo, #xinfo textarea, #xinfo input"), function(e){return (e.innerText||"")+(e.placeholder||"")}).join(" "))'), '안 써도 된다는 말이 남음');
      await p.back(); await p.tap(/^문의하기/, { in: '#xinfo' }); await p.type('글씨가 겹쳐 보여요', '#xinfo textarea'); await p.tap('보내기', { in: '#xinfo' }); await p.sees('문의를 보냈어요'); await p.calm(1500); await p.look();
      same(await p.run('[].map.call(document.querySelectorAll("#xinfo .xexp"), function(e){return e.textContent.replace(/\u00a0/g," ")}).pop()'), '답변은 마이의 문의와 제보에서 볼 수 있어요.', '보낸 뒤 창의 글');
    }, { 길이: 40000 }],
    ['B1325', '닉네임을 바꾼 지 6개월이 안 됐으면 6개월마다 무료라는 것과 다시 무료인 날, 바꾸는 값을 보여 줌', async (p) => {
      const k = 'v2/xp/' + ME.u, 전 = p.world.db.get(k); p.world.db.set(k, { ...전, nickT: Date.now(), nickOk: 1 }); await p.go(''); await settings(p); await p.tap('바꾸기', { in: '#panel' });
      await p.sees(/6개월마다 무료로 바꿀 수 있어요\. \d+년 \d+월 \d+일부터 다시 무료예요\./, { in: '#xinfo' }); await p.sees(/지금 바꾸는 값\s*50,000/, { in: '#xinfo' }); await p.look(); p.world.db.set(k, 전);
    }, { 길이: 40000 }],
  ]);
  add('로그인하지 않은 문의', { phone: phone(ME, SPOT.강남), seed: (db, now) => people(db, now, ME) }, [
    ['B826', '로그인하지 않고 보낸 문의는 서버가 받고, 문의함에 바로 쓰지 않음', async (p) => {
      const l = []; await settings(p); await p.tap('로그아웃', { in: '#panel' }); await p.calm(1500); p.answer('/ask', (q, now, b) => { l.push(b); return { ok: 1, name: '-Oexampleexample0001' }; });
      await p.home(); await p.tap('[data-tab=me]'); await p.tap(/^문의와 제보/, { in: '#panel' }); await p.tap(/^문의하기/, { in: '#xinfo' }); await p.type('글씨가 겹쳐 보여요', '#xinfo textarea'); await p.tap('보내기', { in: '#xinfo' }); await p.sees('문의를 보냈어요');
      same(l.length, 1, '서버가 받은 문의'); ok(!p.world.db.get('v2/feedback'), '문의함에 바로 씀'); p.world.answers.delete('/ask');
    }],
    ['B1082', '로그인하지 않고 문의를 쓰다가 사진을 붙이려고 로그인해도 쓰던 글이 그대로 있고, 이어서 사진을 붙일 수 있음', async (p) => {
      await settings(p); if (await p.run('Object.keys(localStorage).some(function(k){return /cafemap\\.auth$/.test(k)&&/"u"/.test(localStorage[k])})')) { await p.tap('로그아웃', { in: '#panel' }); await p.calm(1500); } await p.home(); await p.tap('[data-tab=me]'); await p.tap(/^문의와 제보/, { in: '#panel' }); await p.tap(/^문의하기/, { in: '#xinfo' }); await p.type('글씨가 겹쳐 보여요', '#xinfo textarea'); await p.tap('사진 붙이기', { in: '#xinfo' }); await p.sees('로그인하고 사진 붙이기'); await p.until('window.__gsi', 5000, '구글 로그인을 못 불러옴'); p.world.db.set('v2/ks/u-new', 'anewanewanewanewanew0001'); await p.run(() => { __gsi.callback({ credential: 'x' }); });
      await p.sees(/이제 사진을 붙일 수 있어요|로그인 보너스/, { ms: 9000 }); await p.calm(1500); await p.look(); same(await p.run('(document.querySelector("#xinfo textarea")||{}).value'), '글씨가 겹쳐 보여요', '로그인한 뒤 쓰던 글'); same(await p.run('document.querySelectorAll("#xinfo").length'), 1, '떠 있는 창의 수');
      await p.tap('보내기', { in: '#xinfo' }); await p.sees('문의를 보냈어요'); const f = p.world.db.get('v2/feedback'); same(Object.values(f || {}).map((x) => x.u + ' ' + x.m).join(), 'u-new 글씨가 겹쳐 보여요', '문의함에 든 문의');
    }, { 길이: 50000 }],
  ]);
  add('검색은 한 번에', { phone: phone(ME), seed: (db, now) => people(db, now, ME) }, [
    ['B1013', '장소 답이 오기 전에는 회색 줄만 있다가 한 번에 나오고, 답이 늦으면 1초쯤 뒤 있는 것부터 나옴', async (p) => {
      await p.run(() => {
        window.__kakaoMore = [{ id: '9100001', place_name: '서초구청', x: '127.0326', y: '37.4837', address_name: '서울 서초구 서초동 1376-3', road_address_name: '서울 서초구 서초동 1376-3', category_name: '사회,공공기관 > 행정기관 > 구청', category_group_code: '', phone: '', distance: '', place_url: '' }];
        const P = kakao.maps.services.Places.prototype, f = P.keywordSearch; window.__late = 250; P.keywordSearch = function (...a) { setTimeout(() => f.apply(this, a), window.__late); };
        window.__see = []; const 봄 = () => { const s = document.querySelector('#panel .scroll'); const h = s && document.getElementById('q').value.trim() ? [...s.querySelectorAll('.ssec b')].map((b) => b.textContent.split(' ')[0]).join() : ''; if (h && window.__see[window.__see.length - 1] !== h) window.__see.push(h); requestAnimationFrame(봄); }; 봄();
      });
      await p.tap('#q'); await p.type('서초구청', '#q'); await p.sees('장소 1곳', { in: '#panel', ms: 5000 }); await wait(700); const a = await p.run('window.__see.filter((x) => !/이렇게|검색/.test(x))'), 끝 = a[a.length - 1]; ok(/장소/.test(끝), '장소가 안 나옴 ' + a); ok(a.length === 1, '묶음이 한 번에 나오지 않고 나중에 끼어듦 ' + JSON.stringify(a));
      await p.run('window.__late = 6000; window.__see = []'); await p.type('서초', '#q'); const t = Date.now(); await p.sees(/카페 [\d,]{2,}곳/, { in: '#panel', ms: 4500 }); ok(Date.now() - t < 4500, '장소 답이 늦으면 다른 결과도 안 나옴');
    }, { 길이: 40000 }],
  ]);
  add('작은 버튼과 문구', { phone: phone(ME, SPOT.강남, { store: { 'cafemap.push': { newc: 1 }, 'cafemap.pushNd': ['서울특별시 강남구 역삼동', '서울특별시 서초구 서초동', '서울특별시 강남구 논현동'] } }), seed: (db, now) => people(db, now, ME, PAL, PAL2) }, [
    ['B1017', '설정, 닉네임, 받을 동네의 작은 버튼이 높이 36px, 글자 14px, 모서리 8px로 같고 3곳을 넘기면 해요체로 알림', async (p) => {
      const 잼 = (css) => p.run((css) => [...document.querySelectorAll(css)].filter((e) => e.getClientRects().length).map((e) => { const c = getComputedStyle(e); return [Math.round(e.getBoundingClientRect().height), c.fontSize, c.borderRadius].join(' '); }), css), 봄 = async (css, 말) => { const a = await 잼(css); ok(a.length && a.every((x) => x === '36 14px 8px'), 말 + '의 작은 버튼 크기가 다름 ' + JSON.stringify(a)); };
      await settings(p); await p.calm(1200); await 봄('#panel .btn.sm', '설정'); await p.tap('바꾸기', { in: '#panel' }); await p.calm(1200); await 봄('.nkfield .nkre', '닉네임'); await p.home(); await settings(p); await p.tap(/^알림/, { in: '#panel' }); await p.tap(/^받을 동네/, { in: '#panel' }); await p.calm(1200); await 봄('#panel .btn.sm', '받을 동네');
      await p.tap('더하기', { in: '#panel' }); await p.sees('3곳까지 고를 수 있어요');
    }, { 길이: 50000 }],
  ]);
}

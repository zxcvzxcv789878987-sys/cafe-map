// 바깥 서버가 답하지 않거나 실패를 알릴 때. 불러오는 중에 멈추지 않고 이미 있는 말로 끝나는지, 못 받은 것을 없음으로 기억하지 않는지 본다(B888, B889).
import { ok, same, search, openCafe, sharing, chat, G, wait, 사람 } from '../틀/손.mjs';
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
      await 끊기(p, '/v2/comm/', 1); await p.tap('올리기', { in: '.fdw' }); await p.sees(/올리지 못했어요/, { ms: 8000 }); same(몇(p, 'v2/comm', '창가'), 1, '서버에 남은 피드'); await 잇기(p); await p.tap('올리기', { in: '.fdw' }); await p.sees(/피드를 올렸어요/, { ms: 8000 }); same(몇(p, 'v2/comm', '창가'), 1, '다시 올린 뒤 피드');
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
}

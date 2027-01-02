// 목록을 넘겨도 찾기 칸과 친구 신청은 제자리이고 목록만 넘어감(B1272)
import { ok, same, near, settings, sharing, wait, 사람 } from '../틀/손.mjs';
const { ME, PAL, SPOT, phone, people } = 사람;
const 친구들 = (db, now) => { people(db, now, ME, PAL); for (let k = 0; k < 14; k++) { const u = 'u-ex' + k; db.set('v2/rank/' + u, { n: '사람' + k, x: 5000 * k, t: now }); for (const [a, b] of k > 1 ? [[u, ME.u], [ME.u, u]] : [[u, ME.u]]) { db.set('v2/fol/' + a + '/' + b, now - 864e5); db.set('v2/fan/' + b + '/' + a, now - 864e5); } } };
const 자리 = (p, ...ss) => p.run((ss) => ss.map((s) => { const e = document.querySelector(s); return e ? Math.round(e.getBoundingClientRect().top) : null; }).join(), ss);
const 내림 = (p, s) => p.run((s) => Math.round(document.querySelector(s).scrollTop), s);
const 밀기 = async (p, y = 640) => { await p.drag(188, y, 188, y - 170, 500, { stay: 200 }); await wait(700); };
const 소리켜기 = async (p) => { await settings(p); if (!await p.run('[].filter.call(document.querySelectorAll("#panel .switch"),function(l){return l.textContent==="스크롤 소리"})[0].querySelector("input").checked')) await p.tap('스크롤 소리', { in: '#panel' }); await p.go(''); };
const 세기 = (p) => p.run(() => { window.__틱 = 0; const f = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (t) { window.__틱++; return f.call(this, t); }; });
export default function (add) {
  add('친구 관리의 찾기 칸', { phone: phone(ME, SPOT.강남), seed: 친구들 }, [
    ['B1272', '친구 관리에서 친구를 넘겨도 찾기 칸과 친구 신청은 제자리이고, 한 명에 한 번 소리가 나고, 친구 신청에 다녀와도 보던 자리', async (p) => {
      await 소리켜기(p); await p.tap('[data-tab=me]'); await p.tap(/^친구 관리/, { in: '#panel' }); await p.sees({ css: '#xinfo .frcsw .frrow' }); await p.calm(1200); await 세기(p);
      const 위 = () => 자리(p, '#xinfo .frsrch', '#xinfo .frqrow', '#xinfo .frcsw'), a = await 위(); await 밀기(p); const y = await 내림(p, '#xinfo .frcsw'); ok(y > 100, '친구가 넘어가지 않음 ' + y); same(await 위(), a, '찾기 칸, 친구 신청, 친구 칸의 자리'); near(await p.run('window.__틱'), y / 60, 1.5, '틱 수'); await p.look();
      await p.tap(/^친구 신청/, { in: '#xinfo' }); await p.sees('받은 신청 2', { in: '#xinfo' }); await p.back(); await p.sees({ css: '#xinfo .frcsw' }); await p.calm(900); near(await 내림(p, '#xinfo .frcsw'), y, 2, '친구 신청에서 돌아온 뒤 보던 자리');
      await p.tap('닉네임으로 찾기', { in: '#xinfo' }); await p.type('사람', '#xinfo .frsrch input'); await p.sees({ css: '#xinfo .frres .frrow' }); await p.size(470); await wait(500); const b = await 자리(p, '#xinfo .frsrch'); await 밀기(p, 400); ok(await 내림(p, '#xinfo .frres') > 60, '찾은 친구가 넘어가지 않음'); same(await 자리(p, '#xinfo .frsrch'), b, '자판이 뜬 때 찾기 칸 자리'); await p.look();
    }, { 전체: true, 길이: 60000 }],
  ]);
  add('둥근 상자로 맞춘 목록', { phone: phone(ME, SPOT.강남, { store: { 'cafemap.recentQ': ['스타벅스 강남', '연남동', '7016'] } }), seed: (db, now) => { 친구들(db, now); sharing(db, now, ME, PAL); }, 전체: true }, [
    ['B1274', '지도 검색 기록, 정보 수정 제안, 친구 초대, 친구 관리의 목록이 모두 바탕과 다른 색의 모서리 16px 상자', async (p) => {
      const 봄 = async (이름, css) => { await p.sees({ css }); await p.calm(900); const r = await p.run((s) => { const e = document.querySelector(s), c = getComputedStyle(e); let q = e.parentElement; while (q && /rgba\(0, 0, 0, 0\)|transparent/.test(getComputedStyle(q).backgroundColor)) q = q.parentElement; return [c.borderTopLeftRadius, c.borderBottomRightRadius, c.backgroundColor !== getComputedStyle(q).backgroundColor].join(); }, css); same(r, '16px,16px,true', 이름 + '의 모서리와 바탕'); await p.look(); };
      await p.tap('#q'); await 봄('지도 검색 기록', '#panel .recl'); await p.go('');
      await p.tap('[data-tab=me]'); await p.tap(/^문의와 제보/, { in: '#panel' }); await p.tap(/^정보 수정 제안/, { in: '#xinfo' }); await p.type('커피', '#xinfo .gfind input'); await 봄('정보 수정 제안', '#xinfo .gfl:not(:empty)'); await p.go('');
      await p.tap('[data-tab=me]'); await p.tap(/^친구 관리/, { in: '#panel' }); await 봄('친구 관리', '#xinfo .frcsw'); await p.go('');
      await p.tap('[data-tab=route]'); await p.tap(/^위치 공유/, { in: '#panel' }); await p.sees('위치 공유 중', { in: '#xinfo' }); await p.tap('친구 초대', { in: '#xinfo' }); await 봄('친구 초대', '#xinfo .frinv .frpick');
    }, { 길이: 60000 }],
  ]);
  add('친구 초대의 찾기 칸', { phone: phone(ME, SPOT.강남), seed: (db, now) => { 친구들(db, now); sharing(db, now, ME, PAL); }, 전체: true }, [
    ['B1272', '친구 초대에서 친구를 넘겨도 찾기 칸이 제자리에 남음', async (p) => {
      await p.tap('[data-tab=route]'); await p.tap(/^위치 공유/, { in: '#panel' }); await p.sees('위치 공유 중', { in: '#xinfo' }); await p.tap('친구 초대', { in: '#xinfo' }); await p.sees('초대 보내기', { in: '#xinfo' }); await p.calm(1000);
      await 밀기(p, 560); const r = await p.run(() => { const s = document.querySelector('#xinfo .frpg > .frsrch').getBoundingClientRect(), h = document.querySelector('#xinfo .xpghd, #xinfo .xmbar').getBoundingClientRect(), f = document.querySelector('#xinfo .frpick .frrow').getBoundingClientRect(); return [s.top - h.bottom, f.top - s.top].map(Math.round); }); await p.look(); ok(r[1] < 0, '친구가 넘어가지 않음 ' + r); ok(r[0] >= -1, '찾기 칸이 맨 위 막대 뒤로 올라감 ' + r);
    }],
  ]);
  add('정류장, 동네, 공유한 카페의 찾기 칸', { 전체: true, phone: phone(ME, SPOT.강남, { noti: 'granted', store: { 'cafemap.shell': 2, 'cafemap.push': { newc: 1 }, 'cafemap.pushNd': ['서울특별시 강남구 역삼동'] } }), seed: 친구들 }, [
    ['B1272', '정류장, 동네, 공유한 글의 카페를 이름으로 찾아 넘겨도 찾기 칸이 화면에 남음', async (p) => {
      p.answer('/share', async (q) => q.peek ? { ok: 1, t: '예시 글', d: '' } : { p: [] });
      const 봄 = async (이름, sc, q, 줄) => { await p.sees({ css: sc + ' ' + 줄 }); await wait(900); await 밀기(p); const r = await p.run((a) => { const s = document.querySelector(a[0]), q = document.querySelector(a[1]).getBoundingClientRect(), t = s.getBoundingClientRect(), h = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return { 내림: s.scrollTop, 안: Math.round(q.top - t.top), 위에: !!h && !!h.closest(a[1]), 가림: parseFloat(getComputedStyle(document.querySelector(a[1]), '::after').height) || 0 }; }, [sc, q]); await p.look(); ok(r.내림 > 60, 이름 + ' 목록이 넘어가지 않음'); ok(r.안 >= 0 && r.안 <= 20 && r.위에, 이름 + '의 찾기 칸이 가려지거나 밀려남 ' + JSON.stringify(r)); ok(r.가림 >= 8, 이름 + '의 찾기 칸 아래 양끝으로 목록이 삐져나옴 ' + r.가림); };
      await settings(p); await p.tap(/^홈 화면 위젯/, { in: '#panel' }); await p.tap('정류장, 역 이름으로 찾기', { in: '#panel' }); await p.type('강남', '#panel .wsq input'); await 봄('정류장', '#panel .scroll', '#panel .wsq', '.wsr');
      await p.go(''); await settings(p); await p.tap(/^알림/, { in: '#panel' }); await p.tap(/^받을 동네/, { in: '#panel' }); await p.tap('동 이름으로 찾기', { in: '#panel' }); await p.type('동', '#panel .wsq input'); await p.run('document.querySelector("#panel .scroll").scrollTop=200'); await 봄('동네', '#panel .scroll', '#panel .wsq', '.ndrow');
      await p.go('?shx=' + encodeURIComponent('예시 글') + '&shu=' + encodeURIComponent('https://www.instagram.com/reel/Example0001/')); await p.sees('어느 카페인가요?'); await wait(1200); await p.type('커피', '#ssheet .ssf input'); await 봄('공유한 카페', '#ssheet .ssl', '#ssheet .ssf', '.ssr');
    }, { 길이: 70000 }],
  ]);
}

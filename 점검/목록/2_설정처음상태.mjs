// 설정의 처음 상태(B1301): 스크롤 소리는 켜짐, 폰 알림은 처음 허용할 때 정한 것만 켜짐. 직접 바꾼 것은 그대로
import { ok, same, settings, wait, 사람 } from '../틀/손.mjs';
const { ME, SPOT, phone, people } = 사람, X = 'v2/xp/' + ME.u;
const 소리 = (p) => p.run('[].filter.call(document.querySelectorAll("#panel .switch"),function(l){return l.textContent==="스크롤 소리"})[0].querySelector("input").checked');
const 켠것 = (p) => p.run('[].filter.call(document.querySelectorAll("#panel .nts,#panel .ntg"),function(l){return l.querySelector("input").checked}).map(function(l){return l.textContent}).join()');
const 모두 = '위치 공유,초대,친구 참여,약속 장소,채팅,끝날 때,친구와 피드,친구 신청,내 글의 댓글,내 부탁 응답,문의와 제보,문의 답변,제보 반영,찜과 동네,찜한 카페 폐업';
const 설정값 = (o) => (db, now) => { people(db, now, ME); const x = db.get(X), set = {}; for (const k in o) set[k] = { v: o[k], t: now - 864e5 }; db.set(X, { ...x, seen: { ...(x.seen || {}), set } }); };
const 알림 = async (p) => { await settings(p); await p.tap(/^알림/, { in: '#panel' }); await p.sees('친구와 피드', { in: '#panel' }); await p.calm(); };
export default function (add) {
  const 첫 = { phone: phone(ME, SPOT.강남), 전체: true };
  add('스크롤 소리의 처음 상태: 처음 온 사람', { ...첫, seed: 설정값({}) }, [
    ['B1301', '처음 들어오면 스크롤 소리가 켜져 있고, 끄면 다시 들어와도 꺼져 있음', async (p) => {
      await settings(p); same(await 소리(p), true, '처음 상태'); await p.tap('스크롤 소리', { in: '#panel' }); await wait(400); await p.go(''); await settings(p); same(await 소리(p), false, '끄고 다시 들어온 뒤'); await p.look();
    }],
  ]);
  const 전 = (set, more) => ({ 전체: true, phone: phone(more ? null : ME, SPOT.강남, { store: { 'cafemap.v6': { tick: 0 }, 'cafemap.sets': { u: more ? '' : ME.u, v: { tick: 'false' }, p: more || {}, pu: more ? '' : ME.u } } }), seed: 설정값(set) });
  for (const [nm, a, 켬] of [['켠 적 없는 사람', [{}], true], ['직접 끈 사람', [{ tick: 'false' }], false], ['로그인하지 않고 끈 사람', [{}, { tick: { v: 'false', t: 1 } }], false]]) add('스크롤 소리의 처음 상태: ' + nm, 전(...a), [
    ['B1301', '전부터 쓰던 기기에서 ' + nm + '의 스크롤 소리는 ' + (켬 ? '켜짐' : '꺼짐 그대로'), async (p) => { await wait(1500); await settings(p); same(await 소리(p), 켬, '들어온 뒤'); await p.go(''); await wait(1500); await settings(p); same(await 소리(p), 켬, '다시 들어온 뒤'); }],
  ]);
  add('폰 알림의 처음 상태: 처음 허용', { 전체: true, phone: phone(ME, SPOT.강남, { o: { noti: 'default' } }), seed: 설정값({}) }, [
    ['B1301', '폰 알림을 처음 허용하면 동네 새 카페, 지난주 3위 안, 새 소식만 빼고 모두 켜지고, 끈 것은 다시 들어와도 꺼져 있음', async (p) => {
      let 보냄 = null; p.answer('/push/sub', (q, now, b) => { if (b && b.get) return { ok: 1, p: {}, nd: [] }; 보냄 = b; return { ok: 1 }; });
      await 알림(p); same(await 켠것(p), '', '허용하기 전'); await p.tap('위치 공유', { in: '#panel' }); await p.until('[].filter.call(document.querySelectorAll("#panel .nts input,#panel .ntg input"),function(i){return i.checked}).length>=15', 6000, '열한 가지가 켜지지 않음'); same(await 켠것(p), 모두, '켜진 알림'); await p.look();
      await p.tap('친구 신청', { in: '#panel' }); await wait(1500); await p.go(''); await wait(1500); await 알림(p); same(await 켠것(p), 모두.replace('친구 신청,', ''), '끄고 다시 들어온 뒤'); same(await p.run('JSON.parse(localStorage["cafemap.push"]).fol'), 0, '끈 친구 신청을 적은 값');
    }, { 길이: 50000 }],
  ]);
  add('폰 알림의 처음 상태: 다른 기기에서 고른 사람', { 전체: true, phone: phone(ME, SPOT.강남, { o: { noti: 'default' } }), seed: 설정값({ n_fol: '0' }) }, [
    ['B1301', '폰 설정에서 알림을 처음 허용하고 돌아와도 켜지고, 다른 기기에서 끈 알림은 꺼져 있음', async (p) => {
      await wait(1500); await p.run('localStorage.setItem("__jnp","granted");document.dispatchEvent(new Event("visibilitychange"))'); await wait(1500); await 알림(p); same(await 켠것(p), 모두.replace('친구 신청,', ''), '켜진 알림');
    }, { 길이: 40000 }],
  ]);
  add('폰 알림의 처음 상태: 다른 기기에서 알림을 쓰던 사람', { 전체: true, phone: phone(ME, SPOT.강남, { o: { noti: 'default' } }), seed: 설정값({ n_cmt: '1' }) }, [
    ['B1301', '다른 기기에서 알림을 쓰던 사람은 이 기기에서 처음 허용해도 켜 둔 것과 방금 켠 것만 켜짐', async (p) => {
      await 알림(p); await p.tap('위치 공유', { in: '#panel' }); await wait(2500); same(await 켠것(p), '위치 공유,초대,친구 참여,약속 장소,채팅,끝날 때,친구와 피드,내 글의 댓글,새 소식', '켜진 알림');
    }, { 길이: 40000 }],
  ]);
  add('폰 알림의 처음 상태: 전부터 허용한 사람', { 전체: true, phone: phone(ME, SPOT.강남, { o: { noti: 'granted' } }), seed: 설정값({}) }, [
    ['B1301', '전부터 알림을 허용해 두고 켜지 않은 사람의 알림은 켜지지 않음', async (p) => {
      await wait(2000); await 알림(p); const a = await 켠것(p); await p.run('[].filter.call(document.querySelectorAll("#panel .ntg"),function(l){return l.textContent==="랭킹"})[0].querySelector("input").click()'); await wait(1500); same(a, '', '처음 켜진 알림'); ok(!/친구와 피드|찜과/.test(await 켠것(p)), '하나를 켜니 다른 것도 켜짐 ' + await 켠것(p));
    }],
  ]);
}

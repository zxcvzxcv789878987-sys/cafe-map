// 화면마다 보이는 버튼을 하나도 빠짐없이 눌러 본다(전체 점검에서만). 하나 누를 때마다 콘솔 오류, 겹친 버튼, 빈 화면, 뒤로 한 칸을 본다.
import { ok, openCafe, search, route, settings, sharing, 사람 } from '../틀/손.mjs';
const { ME, PAL, SPOT, phone, people } = 사람;
const SKIP = /로그아웃|계정 삭제|탈퇴|나가기|카카오톡|피드백 보내기/;   // 누르면 점검이 이어지지 않는 것
const all = (open, o = {}) => async (p) => { await open(p); const bad = await p.walk({ skip: SKIP, open: () => open(p), ...o }); ok(!bad.length, bad.length + '가지. ' + bad.slice(0, 6).join(' / ')); };
const L = { 길이: 240000 };
export default function (add) {
  const one = (name, line, fn, o = {}) => add('모두 누르기: ' + name, { 전체: true, 길게: 4, phone: phone(ME, o.at, o.phone), seed: (db, now, w) => { people(db, now, ME, PAL); if (o.seed) o.seed(db, now, w); }, open: o.open }, [['', line, fn, L]]);
  one('지도', '지도 위 버튼을 모두 눌러 봄', all(async (p) => { await p.home(); }, { in: '#app' }));
  one('카드', '카페 카드의 버튼을 모두 눌러 봄', all(async (p) => { await p.home(); await openCafe(p); await p.drag(188, 440, 188, 60, 160); }, { deep: 1 }));
  one('마이', '마이의 버튼을 모두 눌러 봄', all(async (p) => { await p.home(); await p.tap('[data-tab=me]'); }, { deep: 1 }));
  one('설정', '설정의 버튼을 모두 눌러 봄', all(async (p) => { await p.home(); await settings(p); }, { deep: 1 }));
  one('찜', '찜의 버튼을 모두 눌러 봄', all(async (p) => { await p.home(); await p.tap('[data-tab=want]'); }, { deep: 1 }), { seed: (db) => { db.set('v2/want/' + ME.u, { t: 1, d: '' }); } });
  one('역', '역 창의 버튼을 모두 눌러 봄', all(async (p) => { await p.home(); await search(p, '강남역', /^강남역.*신분당/); }, { deep: 1 }));
  one('정류장', '정류장 창의 버튼을 모두 눌러 봄', all(async (p) => { await p.home(); await search(p, '강남역', /정류장 번호/); await p.sees('146', { in: '#nsheet' }); }, { deep: 1 }));
  one('길찾기', '고른 길의 버튼을 모두 눌러 봄', all(async (p) => { await p.home(); await route(p, '강남역'); await p.tap('.trrow'); await p.calm(2000); }, { deep: 1 }), { at: SPOT.판교 });
  one('위치 공유', '위치 공유 창의 버튼을 모두 눌러 봄', all(async (p) => { await p.home(); await p.tap('.frmapbtn'); }, { deep: 1 }), { seed: (db, now) => sharing(db, now, ME, PAL, { at: [127.03, 37.5] }) });
}

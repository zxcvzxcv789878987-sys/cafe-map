// B1371 두 기기가 같은 보상을 따로 받았을 때
import { same, wait, 사람 } from '../틀/손.mjs';
const { ME, PAL, SPOT, phone, people } = 사람;
const 가족 = (db, now) => people(db, now, ME, PAL);
const 까지 = async (f, ms, why) => { for (let k = 0; k < ms / 100; k++) { if (await f()) return; await wait(100); } throw new Error(why); };
const 내것 = (p, u = ME.u) => p.world.db.get('v2/xp/' + u) || {}, 줄 = (p, r, u) => Object.values(내것(p, u).log || {}).filter((e) => e.r === r);
export default function (add) {
  const r = '지난주 원두 2등', 로그인 = (now) => ({ t: now - 99e8, a: 1000, r: '로그인' }), 기억 = (now, x) => ({ xp: 30000, nick: ME.n, nickOk: 1, rv: 5, ...x });
  const 둘 = (now, 여기) => [로그인(now), { t: now - (여기 ? 5e6 : 7e6), a: 3000, r }, { t: now - (여기 ? 4e6 : 6e6), a: 500, r: '새 동네', c: 여기 ? '역삼동' : '삼성동' }];
  add('두 기기 보상', { 전체: true, phone: (now) => phone(ME, SPOT.강남, { store: { ['cafemap.xp.' + ME.u]: 기억(now, { log: 둘(now, 1) }), 'cafemap.xpDirty': '"' + ME.u + '"' } }), seed: (db, now) => { 가족(db, now); db.set('v2/xp/' + ME.u, 기억(now, { rv: 6, log: 둘(now, 0) })); } }, [
    ['B1371', '폰과 컴퓨터에서 같은 보상을 따로 받았어도 합치면 한 번만 들어가고, 서로 다른 보상은 둘 다 남음', async (p) => {
      await 까지(() => 줄(p, '새 동네').length === 2, 15000, '두 기기의 기록이 합쳐지지 않아 볼 수 없음'); await wait(1500);
      same(줄(p, r).length, 1, '지난주 랭킹 원두를 받은 줄'); same(내것(p).xp, 30500, '합친 뒤의 원두');
    }],
  ]);
}

// 바깥 서버가 답하지 않거나 실패를 알릴 때. 불러오는 중에 멈추지 않고 이미 있는 말로 끝나는지, 못 받은 것을 없음으로 기억하지 않는지 본다(B888, B889).
import { ok, search, wait, 사람 } from '../틀/손.mjs';
const { ME, phone, people } = 사람;
const never = () => new Promise(() => {});   // 끝내 답하지 않음
// 앱이 기다리는 25초와 15초만 열 배 빨리 가게 하고 새로 켠다. 다른 시계는 그대로다
const fast = async (p) => { if (p.fast) return; await p.before("var s=window.setTimeout;window.setTimeout=function(f,ms){arguments[1]=ms===25000?2500:ms===15000?1500:ms;return s.apply(window,arguments)}"); await p.go(''); p.fast = 1; };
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
}

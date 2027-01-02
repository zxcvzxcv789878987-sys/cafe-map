// B1163 레벨 업 창의 원두 내역 칸. 한두 줄이면 줄 높이만큼만, 많으면 목록만 줄어든다(B979)
import { ok, 사람 } from '../틀/손.mjs';
const { ME, SPOT, phone, people } = 사람;
const 재기 = () => { const g = document.querySelector('#lvup .got'), a = g.getBoundingClientRect(), f = g.firstChild.getBoundingClientRect(), z = g.lastChild.getBoundingClientRect(), b = document.querySelector('#lvup .box > button').getBoundingClientRect(); return { 줄: g.children.length, 칸: Math.round(a.height), 위: Math.round(f.top - a.top), 아래: Math.round(a.bottom - z.bottom), 밀기: g.scrollHeight - g.clientHeight, 단추위: Math.round(b.top - a.bottom), 단추아래: Math.round(innerHeight - b.bottom), 그림위: Math.round(document.querySelector('#lvup .lart').getBoundingClientRect().top) }; };
const 씨 = (n) => (db, now) => { people(db, now, ME); db.set('v2/xp/' + ME.u, { xp: 13990, nick: ME.n, nickOk: 1, rv: 5 }); for (let k = 0; k < n; k++) { const id = 'exfb00' + k.toString(36); db.set('v2/feedback/' + id, { k: 'etc', m: '예시 문의 ' + k, t: now - 864e5, u: ME.u }); db.set('v2/fbreply/' + id, { m: '고쳤어요', ok: 1, t: now - 36e5 }); } };
export default function (add) {
  for (const [w, h] of [[375, 812], [360, 640], [320, 568]]) for (const n of [1, 2, 16]) add('레벨 업 내역 ' + n + '줄 ' + w, { phone: { ...phone(ME, SPOT.강남), w, h }, seed: 씨(n), ...(w === 360 && n === 1 ? {} : { 전체: true }) }, [
    ['B1163', w + ' 폭에서 원두 내역이 ' + n + '줄일 때 ' + (n < 3 ? '아래가 비지 않음' : '목록만 줄고 확인 단추가 보임'), async (p) => {
      await p.until('!!document.querySelector("#lvup .got")', 60000, '레벨 업 창이 안 뜸'); await p.calm(2500); const r = await p.run(재기), t = JSON.stringify(r);
      if (process.env.LV_OUT) { console.log('잰것 ' + w + ' ' + n + ' ' + t); await p.shot(process.env.LV_OUT + '/' + w + '_' + n + '.jpg'); }
      ok(n < 3 ? r.줄 === n : r.줄 > 9, '내역 줄 수가 다름 ' + t); if (r.밀기 < 2) ok(Math.abs(r.위 - r.아래) <= 1, '아래가 빔 ' + t); ok(n > 2 || r.밀기 < 2, '한두 줄인데 밀어야 보임 ' + t);
      ok(r.단추위 >= 0 && r.단추아래 >= 0 && r.그림위 >= 0, '그림이나 확인 단추가 화면 밖 ' + t); await p.tap('확인', { in: '#lvup' }); await p.gone('LEVEL UP');
    }, { 길이: 90000 }],
  ]);
}

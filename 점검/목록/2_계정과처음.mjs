// 처음 쓰는 사람과 계정. 사용자가 찾았던 버그를 한 줄씩
import { ok, same, near, openCafe, settings, search, sharing, G, wait, 사람 } from '../틀/손.mjs';
const { ME, PAL, SPOT, phone, people } = 사람;
export default function (add) {
  add('처음 쓰는 사람', { phone: phone(null, SPOT.강남, { store: { 'cafemap.coach': undefined, 'cafemap.locAsk': undefined } }), 전체: true }, [
    ['B75 B74 B73 B262', '처음 안내를 끝까지 넘기는 동안 말풍선이 화면 안에 있고 밝힌 칸을 덮지 않음', async (p) => {
      await p.sees({ css: '#coach .ctip:not(.hid)' }, { ms: 9000, what: '처음 안내가 뜨지 않음' }); let n = 0, lit = 0;
      for (; n < 12 && await p.has({ css: '#coach' }); n++) {
        await p.until('(function(){var t=document.querySelector("#coach .ctip");return !document.getElementById("coach")||t&&!t.classList.contains("hid")&&+getComputedStyle(t).opacity>.95})()', 9000, n + 1 + '째 안내 말풍선이 안 나옴'); await wait(350); if (!await p.has({ css: '#coach' })) break;
        const g = await p.run(() => { const t = document.querySelector('#coach .ctip').getBoundingClientRect(), h = [].map.call(document.querySelectorAll('#coach .mr rect'), (e) => e.getBoundingClientRect()); return { t: [t.left, t.top, t.right, t.bottom], h: h.map((r) => [r.left, r.top, r.right, r.bottom]), s: document.querySelector('#coach .ctip').innerText.slice(0, 14) }; });
        ok(g.t[0] >= 0 && g.t[1] >= 0 && g.t[2] <= 375 && g.t[3] <= 812, '"' + g.s + '" 말풍선이 화면 밖 ' + g.t.map(Math.round)); if (g.h.length) lit++; for (const r of g.h) { ok(r[3] > 0 && r[1] < 812 && r[2] > 0 && r[0] < 375, '"' + g.s + '"에서 밝힌 칸이 화면 밖 ' + r.map(Math.round)); ok(g.t[3] <= r[1] + 1 || g.t[1] >= r[3] - 1 || g.t[2] <= r[0] + 1 || g.t[0] >= r[2] - 1, '"' + g.s + '" 말풍선이 밝힌 칸을 덮음'); }
        for (let i = 0; i < g.h.length; i++) for (let j = 0; j < i; j++) { const a = g.h[i], b = g.h[j]; ok(a[2] <= b[0] + .5 || b[2] <= a[0] + .5 || a[3] <= b[1] + .5 || b[3] <= a[1] + .5, '"' + g.s + '"에서 밝힌 두 칸이 겹침'); }
        await p.tap({ css: '#coach .ctip button:last-child' }, { calm: 0 }); await wait(500);
      }
      ok(n >= 4, '안내가 ' + n + '단계뿐'); ok(lit >= 3, '밝힌 칸이 있는 안내가 ' + lit + '단계뿐'); ok(!await p.has({ css: '#coach' }), '안내가 끝나지 않음'); await wait(2300); await p.calm(3000, 1); await p.look(); same(await p.top(), 'map', '안내가 끝난 뒤');
    }],
  ]);
  add('계정', { phone: phone(ME), seed: (db, now) => { people(db, now, ME, PAL); sharing(db, now, ME, PAL, { at: [127.03, 37.5] }); db.set('v2/lgr/' + G + '/' + ME.u, { p: '_p~iF~ps|U', e: now + 126e4, a: 37.5, o: 127.03, m: 'w', n: '강남역', t: now }); db.set('v2/lgs/' + G + '/' + ME.u, now.toString(36)); const w = now - ((new Date(now + 324e5).getUTCDay() + 6) % 7) * 864e5; db.set('v2/week/' + new Date(w + 324e5).toISOString().slice(0, 10) + '/' + ME.u, { n: ME.n, x: 300, t: now }); }, 전체: true }, [
    ['B134', '탭을 바꿔도 뒤로 기록이 쌓이지 않음', async (p) => { await p.tap('[data-tab=me]'); await p.home(); const n = await p.run('history.length'); for (const t of ['route', 'want', 'me', 'route', 'want', 'me']) await p.tap('[data-tab=' + t + ']'); ok(await p.run('history.length') <= n + 1, '뒤로 기록이 ' + n + '에서 ' + await p.run('history.length') + '로 늘어남'); await p.back(); same(await p.top(), 'map', '탭을 여러 번 바꾼 뒤 한 번 뒤로 가면'); }],
    ['B135', '지난 소식에 같은 날짜가 두 번 나오지 않음', async (p) => { await settings(p); await p.tap('앱 정보', { in: '#panel' }); await p.tap('지난 소식', { in: '#xinfo' }); await p.calm(); const l = (await p.text('#xinfo')).match(/\d{4}년 \d+월 \d+일/g) || []; ok(l.length > 3, '날짜 줄이 ' + l.length + '개'); const d = l.filter((x, i) => l.indexOf(x) !== i); ok(!d.length, '같은 날짜가 두 번: ' + d[0]); await p.look(); await p.home(); }],
    ['B340 B1019', '계정을 지우면 서버에 내 자료가 남지 않음', async (p) => {
      const nm = await openCafe(p); await p.tap('#panel .oact.ohw'); await p.home(); await search(p, '강남역', /정류장 번호/); await p.tap('정류장 찜', { in: '#nsheet' }); await p.home(); await wait(1800); const mine = () => { const o = []; const go = (v, path) => { if (v === null || v === undefined) return; if (typeof v !== 'object') { if (v === ME.u || v === ME.a) o.push(path + ' 의 값'); return; } for (const k in v) { if (k === ME.u || k === ME.a) o.push(path + '/' + k); else go(v[k], path + '/' + k); } }; go(p.world.db.get('v2'), 'v2'); return o; };
      ok(mine().length > 5, '지우기 전에 올라간 자료가 ' + mine().length + '곳뿐(' + nm + ')'); await settings(p); await p.tap('계정 삭제', { in: '#panel' }); await p.sees('계정을 삭제할까요?', { in: '#xinfo' }); await p.look(); await p.tap('삭제하기', { in: '#xinfo', calm: 0 }); await wait(2500); await p.calm(4000); const l = mine().filter((x) => !/^v2\/(lgi|anon)\//.test(x));   // 무작위 번호 짝(anon)은 남기기로 정한 것(개인정보처리방침에도 적음)
      ok(!l.length, '남은 자료: ' + l.slice(0, 6).join(', ')); ok(!await p.run('JSON.parse(localStorage["cafemap.auth"]||"null")'), '이 기기에 로그인이 남음');
    }],
  ]);
}

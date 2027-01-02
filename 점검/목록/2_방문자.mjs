// B1194 하루, 일주일, 한 달에 몇 명이 어디서 들어왔는지(사용자 2026-12-27). 앱이 언제 무엇을 보내는지와 운영자만 보는 화면. 숫자는 지어낸 것
import { ok, same, wait, 사람 } from '../틀/손.mjs';
const { ME, SPOT, phone, people } = 사람;
const 온것 = (p) => p.asked('/visit').map((x) => x.body).join(), 비우기 = (p) => { p.world.asked.length = 0; }, 적힌 = (p) => p.run('localStorage.getItem("cafemap.vs")');
const 날 = (p, n = 0) => new Date(p.net.clock.now() + 324e5 + n * 864e5).toISOString().slice(0, 10), 켬 = async (p, q = '') => { await p.go(q, { fly: false }); await wait(6500); };
const 온다 = async (p, want, what) => { for (let k = 0; k < 60 && !온것(p); k++) await wait(100); await wait(300); same(온것(p), want, what); };
const 월요일 = (d) => { const t = new Date(d + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() - (t.getUTCDay() + 6) % 7); return t.toISOString().slice(0, 10); }, 세자리 = (v, d) => '1' + (월요일(v) === 월요일(d) ? 0 : 1) + (v.slice(0, 7) === d.slice(0, 7) ? 0 : 1);
const 적기 = (p, v) => p.run('localStorage.setItem("cafemap.vs",' + JSON.stringify(v) + ')'), 지우기 = (p) => p.run('localStorage.removeItem("cafemap.vs");localStorage.removeItem("cafemap.vsMe")');
const 운영자 = (p) => p.world.files.set('share.js', (b) => b.toString('utf8').replace(/( admin: ')[^']*/, '$1' + ME.u));
const 숫자 = (p) => { const m = {}, d = 날(p); for (let k = 0; k < 75; k++) { const x = 날(p, -k), t = m[x.slice(0, 7)] = m[x.slice(0, 7)] || {}, n = Math.round(90 + 46 * Math.sin(k * .9) + (74 - k) * 1.1); t[x.slice(8) + '|a'] = Math.round(n * .46); t[x.slice(8) + '|i'] = Math.round(n * .27); t[x.slice(8) + '|b'] = Math.round(n * .17); t[x.slice(8) + '|p'] = Math.round(n * .1); t[x.slice(8) + '@i'] = Math.round(n * .22); t[x.slice(8) + '@y'] = Math.round(n * .09);
    if (월요일(x) === x) { const g = Math.round(n * 4.1); Object.assign(t, { ['w' + x.slice(8) + '|a']: Math.round(g * .46), ['w' + x.slice(8) + '|i']: Math.round(g * .27), ['w' + x.slice(8) + '|b']: Math.round(g * .17), ['w' + x.slice(8) + '|p']: Math.round(g * .1), ['w' + x.slice(8) + '@i']: Math.round(g * .24), ['w' + x.slice(8) + '@y']: Math.round(g * .1) }); } }
  Object.keys(m).forEach((k, i) => { m[k]['m|a'] = 902 - i * 240; m[k]['m|i'] = 541 - i * 150; m[k]['m|b'] = 388 - i * 110; m[k]['m|p'] = 201 - i * 60; m[k]['m@i'] = 498 - i * 140; m[k]['m@y'] = 214 - i * 65; }); return { ok: 1, d, m }; };
// 점검용 크롬은 navigator.webdriver가 켜져 있어 앱이 세지 않는다. 사람이 쓰는 크롬처럼 끈다
const 끔 = (p) => p.cdp('Page.addScriptToEvaluateOnNewDocument', { source: 'Object.defineProperty(Navigator.prototype,"webdriver",{get:function(){return !!window.__wd}})' }), start = async (p) => { await 끔(p); await p.go(''); };
export default function (add) {
  add('방문 수 보내기', { phone: phone(ME, SPOT.강남), 전체: true, start, seed: (db, now) => people(db, now, ME) }, [
    ['B1194', '하루에 한 번만 기기 종류와 이번 주, 이번 달 처음인지를 보내고, 다음 날과 다음 주, 다음 달에 다시 보냄', async (p) => {
      await 지우기(p); 비우기(p); await 켬(p); await 온다(p, 'b111', '처음 들어왔을 때 보낸 것'); same(await 적힌(p), 날(p) + ',', '기기에 적은 날'); const x = p.asked('/visit')[0]; same(x.host + ' ' + Object.keys(x.q).length, 'cafemap-blog.rdh0811.workers.dev 0', '보낸 곳');
      비우기(p); await p.leave(); await wait(300); await p.enter(); await wait(3500); same(온것(p), '', '같은 날 다시 들어왔을 때');
      const 다시 = async (v, want, what) => { 비우기(p); await 적기(p, v); await p.leave(); await wait(300); await p.enter(); await 온다(p, want, what); };
      await 다시(날(p, -1) + ',', 'b' + 세자리(날(p, -1), 날(p)), '다음 날'); const 지난주 = new Date(Date.parse(월요일(날(p))) - 864e5).toISOString().slice(0, 10); await 다시(지난주 + ',', 'b' + 세자리(지난주, 날(p)), '지난주 일요일 다음에 들어왔을 때'); ok(세자리(지난주, 날(p))[1] === '1', '주가 바뀌지 않음'); await 다시('2026-10-31,', 'b111', '다음 달'); await 다시('이상한 글자', 'b111', '적힌 것이 망가졌을 때');
    }, { 길이: 60000 }],
    ['B1194 온 곳', '주소는 그대로 두고 인스타와 유튜브에서 온 것을 알아봄. 인스타가 붙인 글자는 주소창에서 지우고, 오늘 이미 센 기기는 온 곳의 수만 올림', async (p) => {
      const 주소 = () => p.run('location.search+location.hash'), A = 'Mozilla/5.0 (Linux; Android 14; SM-S921N; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/139.0.0.0 Mobile Safari/537.36', I = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148';
      const 온 = async (ref, ua, q) => { await p.cdp('Network.setUserAgentOverride', { userAgent: ua || A }); const { identifier } = await p.cdp('Page.addScriptToEvaluateOnNewDocument', { source: 'Object.defineProperty(Document.prototype,"referrer",{get:function(){return ' + JSON.stringify(ref || '') + '}})' }); 비우기(p); await 켬(p, q); await p.cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier }); return 온것(p); };
      await 지우기(p); same(await 온('', A + ' Instagram 410.0.0.30.115 Android'), 'b111i111', '안드로이드 인스타 앱 안'); await 지우기(p); same(await 온('', I + ' Instagram 410.0.0.30.115 (iPhone16,2; iOS 18_5; ko_KR)'), 'i111i111', '아이폰 인스타 앱 안');
      await 지우기(p); same(await 온('https://l.instagram.com/', '', '?utm_source=ig&utm_medium=social&utm_content=link_in_bio&fbclid=abc'), 'b111i111', '인스타에서 바깥 브라우저로'); same(await 주소(), '', '인스타가 붙인 글자를 지운 주소창'); same(await 적힌(p), 날(p) + ',' + 날(p), '기기에 적은 날');
      same(await 온('https://www.youtube.com/'), '', '같은 날 유튜브에서 다시'); await 적기(p, 날(p) + ','); same(await 온('https://m.youtube.com/'), 'b000y111', '이미 센 날 유튜브에서 처음'); await 지우기(p); same(await 온('https://notyoutube.com/'), 'b111', '이름만 비슷한 곳');
    }, { 길이: 90000 }],
    ['B1194 못 보냄', '방문 수를 보내지 못하면 다음에 들어올 때 다시 보냄', async (p) => {
      const 하루 = 'b' + 세자리(날(p, -1), 날(p)) + 'i111'; await 적기(p, 날(p, -1) + ','); p.answer('/visit', () => ({ __code: 502, v: { ok: 0 } })); 비우기(p); await 켬(p, '?utm_source=ig'); await 온다(p, 하루, '막혔을 때'); same(await 적힌(p), 날(p, -1) + ',', '막힌 뒤 기기에 적힌 날');
      p.world.answers.delete('/visit'); p.errs.length = 0; 비우기(p); await p.leave(); await wait(300); await p.enter(); await 온다(p, 하루, '다시 들어왔을 때'); same(await 적힌(p), 날(p) + ',' + 날(p), '보낸 뒤 기기에 적힌 날');
    }, { 길이: 50000 }],
    ['B1194 기기', '안드로이드 앱, 아이폰, 아이패드, 컴퓨터를 나눠 보내고 검색 로봇과 시험 모드는 보내지 않음', async (p) => {
      const 로 = async (ua, q) => { await p.cdp('Network.setUserAgentOverride', { userAgent: ua }); await 지우기(p); 비우기(p); await 켬(p, q); return 온것(p); };
      const A = 'Mozilla/5.0 (Linux; Android 14; SM-S921N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/139.0.0.0 Mobile Safari/537.36';
      same(await 로(A + ' CafeMapApp/29'), 'a111', '안드로이드 앱'); same(await 로('Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 Version/18.5 Mobile/15E148 Safari/604.1'), 'i111', '아이폰'); same(await 로('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.5 Safari/605.1.15'), 'i111', '아이패드');
      same(await 로('Mozilla/5.0 (Linux; Android 12; CUBOT X70) AppleWebKit/537.36 Chrome/139.0.0.0 Mobile Safari/537.36'), 'b111', '이름에 bot이 든 폰'); same(await 로(A.replace('Mozilla/5.0', 'Mozilla/5.0 (compatible; Googlebot/2.1)')), '', '검색 로봇'); same(await 로(A, '?test'), '', '시험 모드');
      const { identifier } = await p.cdp('Page.addScriptToEvaluateOnNewDocument', { source: 'window.__wd=1' }); same(await 로(A), '', '자동으로 움직이는 크롬'); await p.cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier }); same(await 로(A), 'b111', '다시 사람이 쓰는 크롬');
    }, { 길이: 90000 }],
  ]);
  add('방문 수 보내기: 컴퓨터', { phone: { ...phone(ME, SPOT.강남), phone: 'pc', w: 1366, h: 768 }, 전체: true, start, seed: (db, now) => people(db, now, ME) }, [
    ['B1194 컴퓨터', '컴퓨터는 컴퓨터로 보냄', async (p) => { 비우기(p); await 지우기(p); await 켬(p); await 온다(p, 'p111', '컴퓨터'); }, { 길이: 40000 }],
  ]);
  add('방문 수 보기', { phone: phone(ME, SPOT.강남), 전체: true, start, seed: (db, now) => people(db, now, ME) }, [
    ['B1194 남', '운영자가 아니면 마이에 방문자가 없음', async (p) => { await p.tap('[data-tab=me]'); await wait(500); const t = await p.run('document.querySelector("#panel").textContent'); ok(/사용법/.test(t), '마이가 뜨지 않음'); ok(!/방문자/.test(t), '보통 사용자의 마이에 방문자가 보임'); same(p.asked('/visit/get').length, 0, '보통 사용자가 방문 수를 물음'); await p.home(); }, { 길이: 30000 }],
    ['B1194 운영자', '운영자의 마이에 오늘, 이번 주, 이번 달 방문자가 있고, 누르면 들어온 곳과 기기별로 나옴. 운영자 폰과 검증판은 세지 않음', async (p) => {
      운영자(p); p.world.files.set('next.html', async () => (p.world.over && p.world.over['index.html']) || await p.net.file('index.html')); const d = 숫자(p), 합 = (m, k) => ['a', 'i', 'b', 'p'].reduce((s, x) => s + (d.m[m][k + '|' + x] || 0), 0), 오늘 = d.d, 달 = 오늘.slice(0, 7), 월 = 월요일(오늘), 주수 = 합(월.slice(0, 7), 'w' + 월.slice(8)), 줄들 = (m, k) => { const t = d.m[m], i = t[k + '@i'], y = t[k + '@y']; return [i, y, 합(m, k) - i - y, ...['a', 'i', 'b', 'p'].map((x) => t[k + '|' + x])].map(수).join(); }, 수 = (n) => n.toLocaleString('en-US') + '명'; p.answer('/visit/get', (q, now, b) => b && b.t ? d : { __code: 403, v: { ok: 0 } });
      try {
        await 지우기(p); 비우기(p); await 켬(p); same(온것(p), '', '운영자 폰이 보낸 방문'); { p.world.files.delete('share.js'); await 켬(p); same(온것(p), '', '운영자가 로그아웃한 기기가 보낸 방문'); 운영자(p); await p.go(''); }
        await p.tap('[data-tab=me]'); await p.until('document.querySelector("#panel .vsum")', 6000, '마이에 방문자가 없음'); const 글 = await p.run('document.querySelector("#panel .vsum").textContent'); same(글, '오늘' + 수(합(달, 오늘.slice(8))) + '이번 주' + 수(주수) + '이번 달' + 수(합(달, 'm')), '마이의 방문자');
        await p.run('document.querySelector("#panel .vsum").scrollIntoView({block:"center"})'); await p.calm(600); await p.look(); if (process.env.SHOT) await p.shot(process.env.SHOT + '/v1.jpg');
        await p.tap({ css: '#panel .vsum' }); await p.sees(수(합(달, 오늘.slice(8))), { in: '#xinfo .vday' }); await p.calm(500); await p.look(); if (process.env.SHOT) await p.shot(process.env.SHOT + '/v2.jpg');
        same(await p.run('document.querySelectorAll("#xinfo .vbars button").length'), 30, '하루 막대 수'); await p.run('document.querySelectorAll("#xinfo .vbars button")[9].click()'); const y = 날(p, -20), 줄 = () => p.run('[].map.call(document.querySelectorAll("#xinfo .qrow .qr"),function(e){return e.textContent}).join()');
        await p.sees(수(합(y.slice(0, 7), y.slice(8))), { in: '#xinfo .vday' }); same(await 줄(), 줄들(y.slice(0, 7), y.slice(8)), '스무 날 전의 줄');
        await p.tap('일주일', { in: '#xinfo' }); await p.sees(수(주수), { in: '#xinfo .vday' }); same(await 줄(), 줄들(월.slice(0, 7), 'w' + 월.slice(8)), '이번 주의 줄'); const 끝 = new Date(Date.parse(월) + 6 * 864e5).toISOString().slice(0, 10), 말 = (x) => +x.slice(5, 7) + '월 ' + +x.slice(8) + '일'; await p.sees(말(월) + '부터 ' + 말(끝) + '까지', { in: '#xinfo .vday' }); same(await p.run('document.querySelectorAll("#xinfo .vbars button").length'), 12, '일주일 막대 수'); await p.calm(500); await p.look(); await wait(500); if (process.env.SHOT) await p.shot(process.env.SHOT + '/v4.jpg');
        await p.tap('한 달', { in: '#xinfo' }); await p.sees(수(합(달, 'm')), { in: '#xinfo .vday' }); same(await p.run('document.querySelectorAll("#xinfo .vbars button").length'), 12, '한 달 막대 수'); same(await 줄(), 줄들(달, 'm'), '이번 달의 줄'); await p.calm(500); await p.look(); await wait(500); if (process.env.SHOT) await p.shot(process.env.SHOT + '/v3.jpg');
        await p.back(); await p.gone({ css: '#xinfo' }); await p.home(); 비우기(p); await 지우기(p); await p.run('localStorage.setItem("cafemap.next","1")'); await 켬(p); same(await p.run('window.CAFE_NEXT'), 1, '검증판'); same(온것(p), '', '검증판이 보낸 방문');
      } finally { p.world.answers.delete('/visit/get'); }
    }, { 길이: 70000 }],
  ]);
}

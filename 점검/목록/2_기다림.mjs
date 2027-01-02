// 먼저 온 것은 늦게 오는 것을 기다리지 않고 보인다(B1365). 늦는 답을 일부러 붙잡아 두고, 그동안 무엇이 보이는지와 답이 온 뒤 보던 것이 흔들리지 않는지 본다.
import { ok, same, near, wait, openCafe, settings, 사람 } from '../틀/손.mjs';
const { ME, PAL, SPOT, phone, people } = 사람;
const up = async (p) => { await p.drag(188, 440, 188, 60, 160); await p.calm(1200); };
const 그림 = (c) => 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="700" height="700"><rect width="700" height="700" fill="' + c + '"/></svg>');
const 색 = ['tomato', 'teal', 'gold', 'navy', 'plum'], 글 = (k) => ({ t: '예시 글 ' + k, u: 'https://blog.naver.com/example_a/10000000' + k, b: '예시 블로그 가', d: '20261120', p: 그림(색[k]) }), 장 = (k) => ({ s: 그림(색[k]), i: 그림(색[k]), u: 글(k).u, t: '예시 글 ' + k, b: '예시 블로그 가', w: 700, h: 700 });
const 영상 = { t: '늦게 온 영상', u: 'https://www.youtube.com/watch?v=exampleA001', b: '예시 채널', d: '20261120', p: 그림('black') };
// 유튜브 답만 붙잡는다. 풀면 vids를 준다
const 카드답 = (p, vids) => { let 놓기; const 늦게 = new Promise((f) => { 놓기 = f; }); p.answer('/blog', async (q) => { if (q.v === 'yt') { await 늦게; return { p: vids }; } return { p: [0, 1, 2, 3].map(글), i: [0, 1, 2, 3, 4].map(장) }; }); return 놓기; };
// 유튜브 답을 기다리는 1.5초를 길게 잡는다(카드가 뜨는 데 걸리는 시간이 컴퓨터마다 달라서)
const 길게 = async (p) => { await p.before('(function(){var s=window.setTimeout;window.setTimeout=function(f,ms){if(ms===1500&&arguments.length===3&&arguments[2]===null)arguments[1]=12000;return s.apply(window,arguments)}})()'); await p.go(''); };
const 칸 = (p) => p.run(() => [...document.querySelectorAll('#panel .ophoto .opc')].map((a) => { const m = a.querySelector('img'), c = m && /fill%3D%22(\w+)|fill="(\w+)"/.exec(m.src); return [c ? c[1] || c[2] : a.classList.contains('ld') ? '기다림' : '빈칸', a.querySelector('.vplay') ? '영상' : '', (a.querySelector('.obgm') || {}).textContent || '', m && m.__먼저 ? '그대로' : '', m && m.classList.contains('on') ? '보임' : ''].join('/'); }));
const 줄들 = (p) => p.run(() => [...document.querySelectorAll('#panel .obrows .obp')].map((a) => a.querySelector('b').textContent + (a.__먼저 ? '*' : '')));
const 먼저것 = async (p, n) => { await p.until('document.querySelectorAll("#panel .ophoto .opc img.on").length===2&&document.querySelectorAll("#panel .obrows .obp").length===2', 1300, '유튜브 답을 기다리느라 사진과 글이 나오지 않음'); return p.run(() => { document.querySelectorAll('#panel .ophoto .opc img, #panel .obrows .obp').forEach((e) => { e.__먼저 = 1; }); }); };
export default function (add) {
  add('먼저 온 것 먼저: 카페 카드', { 전체: true, phone: phone(ME), seed: (db, now) => people(db, now, ME, PAL) }, [
    ['B1365', '카페 카드의 작은 사진과 글은 유튜브 답을 기다리지 않고, 영상이 오면 큰 칸에 들어가며 먼저 보인 것은 그대로', async (p) => {
      const 놓기 = 카드답(p, [영상]);
      try {
        await 길게(p); await openCafe(p); await 먼저것(p); same((await 칸(p)).join(' '), '기다림//// teal///그대로/보임 gold///그대로/보임', '기다리는 동안의 사진 칸'); same((await 줄들(p)).join(), '예시 글 0*,예시 글 1*', '기다리는 동안의 글'); await up(p); await p.run('document.querySelector("#panel .dours").scrollTop=9999'); await p.sees({ css: '#panel .oblog .skk-ob' }, { what: '나머지 글 자리에 회색 줄이 없음' });
        const y0 = (await p.rect('#panel .oblog .obp')).y; 놓기(); await p.sees('늦게 온 영상', { in: '#panel', ms: 4000 }); await p.calm(900); const k = await 칸(p); ok(/영상/.test(k[0]), '큰 칸이 영상이 아님 ' + k); same(k.slice(1).join(' '), 'teal///그대로/보임 gold//+3/그대로/보임', '영상이 온 뒤의 작은 칸'); same((await 줄들(p)).join(), '예시 글 0*,예시 글 1*,늦게 온 영상,예시 글 2,예시 글 3', '영상이 온 뒤의 글'); near((await p.rect('#panel .oblog .obp')).y, y0, 1, '첫 글의 자리'); ok(!await p.has({ css: '#panel .oblog .skk-ob' }), '회색 줄이 남음'); await p.look();
      } finally { 놓기(); p.world.answers.delete('/blog'); }
    }],
    ['B1365', '카페 카드에 영상이 없으면 큰 칸은 첫 사진으로 채워지고, 먼저 보인 작은 사진을 눌러 크게 봐도 됨', async (p) => {
      const 놓기 = 카드답(p, []);
      try {
        await 길게(p); await openCafe(p); await 먼저것(p); await p.tap({ css: '#panel .ophoto .opc' }, { nth: 1, calm: 0 }); await p.sees({ css: '#pview' }); 놓기(); await wait(900); await p.back(); await p.gone({ css: '#pview' }); await p.calm(900);
        same((await 칸(p)).join(' '), 'tomato////보임 teal///그대로/보임 gold//+2/그대로/보임', '답이 온 뒤의 사진 칸'); same((await 줄들(p)).join(), '예시 글 0*,예시 글 1*,예시 글 2,예시 글 3', '답이 온 뒤의 글'); await p.look(); await p.tap({ css: '#panel .ophoto .opc' }, { nth: 2 }); await p.sees('사진 접기', { in: '#panel' }); same(await p.run('document.querySelectorAll("#panel .obgrid .obgc").length'), 5, '펼친 사진 수');
      } finally { 놓기(); p.world.answers.delete('/blog'); }
    }],
    ['B1365', '사진을 누르고 있는 동안 유튜브 답이 와도 누른 사진이 열림', async (p) => {
      const 놓기 = 카드답(p, [영상]);
      try {
        await 길게(p); await openCafe(p); await 먼저것(p); const b = await p.rect('#panel .ophoto .opc:nth-child(2)'), at = [b.x + b.w / 2, b.y + b.h / 2]; await p.run('document.querySelector("#panel .ophoto .opc:nth-child(2)").__누름=1'); await p.touch('touchStart', [at]); 놓기(); await wait(900); const 그칸 = await p.run('!!document.querySelector("#panel .ophoto .opc:nth-child(2)").__누름'); await p.touch('touchEnd', []); ok(그칸, '누르고 있는 동안 사진 칸을 새로 그림'); await p.sees({ css: '#pview' }, { ms: 3000, what: '누른 사진이 열리지 않음' }); await p.back(); await p.calm(900); ok(/영상/.test((await 칸(p))[0]), '손을 뗀 뒤에도 영상이 안 들어감');
      } finally { 놓기(); p.world.answers.delete('/blog'); }
    }],
  ]);
  add('먼저 온 것 먼저: 정류장 찾기', { 전체: true, phone: phone(ME, SPOT.강남, { noti: 'granted', store: { 'cafemap.shell': 2 } }), seed: (db, now) => people(db, now, ME, PAL) }, [
    ['B1365', '위젯의 정류장 찾기에서 역은 정류장 자료를 받는 동안에도 바로 보이고, 정류장은 그 아래에 이어서 나옴', async (p) => {
      let 놓기; const 늦게 = new Promise((f) => { 놓기 = f; }); p.world.files.set('busidx/*', async (b) => { await 늦게; return b; });
      try {
        await settings(p); await p.tap(/^홈 화면 위젯/, { in: '#panel' }); await p.tap('정류장, 역 이름으로 찾기', { in: '#panel' }); await p.type('강남', '#panel .wsq input'); await p.sees(/^강남역/, { in: '#panel .mbox', ms: 1500, what: '정류장 자료를 기다리느라 역이 나오지 않음' }); ok(await p.has({ css: '#panel .skk-wsr' }), '정류장 자리에 회색 줄이 없음');
        const y0 = (await p.rect('#panel .mbox')).y; 놓기(); await p.gone({ css: '#panel .skk-wsr' }, { ms: 8000 }); await p.sees(/정류장 번호/, { in: '#panel' }); near((await p.rect('#panel .mbox')).y, y0, 1, '역의 자리'); same(await p.run('[].map.call(document.querySelectorAll("#panel .mgt"),function(e){return e.textContent}).join()'), '역,정류장', '묶음'); await p.look();
      } finally { 놓기(); p.world.files.delete('busidx/*'); }
    }],
  ]);
  add('먼저 온 것 먼저: 나란히 묻기', { 전체: true, phone: phone(ME, SPOT.강남, { store: { 'cafemap.myfb': [{ id: 'fbx1', k: 'idea', m: '예시로 쓴 첫 문의', t: 1, acc: ME.u }] } }), seed: (db, now) => { people(db, now, ME, PAL); db.set('v2/feedback/fbx1', { k: 'idea', m: '예시로 쓴 첫 문의', t: now - 3 * 864e5, u: ME.u }); db.set('v2/fbreply/fbx1', { m: '예시 답변입니다', t: now - 2 * 864e5 }); } }, [
    ['B1365', '문의의 답과 초대장은 앞의 답을 기다리지 않고 나란히 받음', async (p) => {
      const 물음 = (w) => p.world.asked.filter((x) => String(x.path || x.p || x).includes(w)).length; await p.calm(3000); await wait(800);   // 앞 화면이 묻던 것이 끝난 뒤에 센다
      let 놓기; const 붙잡음 = () => new Promise((f) => { 놓기 = f; }); p.world.slow.set('/v2/feedback', 붙잡음()); const a0 = 물음('/fbreply/');
      try { await p.go(''); await p.tap('[data-tab=me]'); await wait(1500); ok(물음('/fbreply/') > a0, '문의 목록을 다 받은 뒤에야 답을 물음'); } finally { 놓기(); p.world.slow.clear(); }
      const g = 'exampleshare0011', t = p.net.clock.now(); p.world.db.set('v2/lg/' + g, { o: PAL.u, e: t + 36e5, t, k: 'examplekey000001', m: { [PAL.u]: 'examplekey000001' } }); p.world.slow.set('/v2/fol/', 붙잡음()); const b0 = 물음('/lg/' + g + '/o');
      try { await p.go('?lj=' + g + '.examplekey000001'); await p.sees({ css: '.frmapsh .skl' }, { ms: 9000 }); await wait(500); ok(물음('/lg/' + g + '/o') > b0, '친구 목록을 다 받은 뒤에야 초대장을 물음'); 놓기(); await p.sees('수락하기', { in: '.frmapsh', ms: 9000 }); } finally { 놓기(); p.world.slow.clear(); }
    }, { 길이: 50000 }],
  ]);
}

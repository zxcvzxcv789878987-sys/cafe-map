// 내 위치 아이콘 색: 밝은 색과 진한 색, 전에 고른 색을 새 색으로 옮기기(B1024)
import { ok, same, settings, sharing, wait, 사람 } from '../틀/손.mjs';
const { ME, PAL, SPOT, phone, people } = 사람;
const 옛 = ['#16A34A', '#3182F6', '#16A34A', '#F5B400', '#8B5CF6', '#EC4899', '#0EA5A4'];
const 칠 = (p) => p.run(() => document.body.style.getPropertyValue('--mec').trim().toUpperCase()), 이름 = (p) => p.run(() => document.querySelector('.fcsw').getAttribute('aria-valuetext'));
export default function (add) {
  add('위치 색 고르기', { 전체: true, phone: phone(ME), seed: (db, now) => people(db, now, ME) }, [
    ['B1024', '진한 색 탭을 누르면 진한 색 열 가지가 나오고, 고른 색은 다시 들어와도 그대로임', async (p) => {
      const 들어가기 = async () => { await settings(p); await p.tap('내 위치 아이콘', { in: '#panel' }); await p.calm(); }; await 들어가기(); same(await 이름(p), '다홍', '처음 색'); await p.look();
      const 돌기 = async () => { const l = [await 이름(p)]; for (let k = 0; k < 9; k++) { await p.tap('내 위치 다음 색'); for (let i = 0; i < 40 && await 이름(p) === l[k]; i++) await wait(100); await wait(450); l.push(await 이름(p)); } const t = new Set(l); t.차례 = l.join(); return t; }; const a = await 돌기(); same(a.size, 10, '밝은 색에서 지나간 색 ' + a.차례 + '의 수');
      await p.tap('진한 색', { in: '#panel' }); await wait(700); const b = await 돌기(); same(b.size, 10, '진한 색에서 지나간 색 ' + b.차례 + '의 수'); ok(![...b].some((x) => a.has(x)), '두 탭에 같은 색이 있음'); await p.look(); const 색 = await 칠(p), 말 = await 이름(p); ok(b.has(말), '고른 색이 진한 색이 아님 ' + 말);
      await p.home(); await wait(800); await p.go(''); await 들어가기(); same(await 칠(p), 색, '다시 들어온 뒤의 색'); same(await 이름(p), 말, '다시 들어온 뒤의 색 이름'); ok(await p.run(() => document.querySelector('.fctn [aria-pressed="true"]').textContent === '진한 색'), '다시 들어오니 밝은 색 탭이 열림');
      await p.tap('초기화', { in: '#panel' }); await wait(900); same(await 이름(p), '다홍', '초기화한 뒤의 색'); await p.look();
    }],
  ]);
  add('위치 색을 넘기는 사이 서버 답', { phone: phone(ME), seed: (db, now) => people(db, now, ME) }, [
    ['B1311', '내 위치 색을 넘기는 사이에 서버 답이 와도 고른 색이 그대로임', async (p) => {
      await settings(p); await p.tap('내 위치 아이콘', { in: '#panel' }); await p.calm(1500); same(await 이름(p), '다홍', '처음 색');
      // 앱에 10분 만에 돌아온 것처럼 해서, 색을 넘긴 지 [ms] 뒤에 서버에 다시 묻고 화면을 그리게 한다
      const l = []; for (const ms of [40, 100, 150, 190]) { await p.run((ms) => { const f = Date.now; Date.now = () => f() + 66e4; document.querySelector('#panel .fcrow .next').click(); setTimeout(() => document.dispatchEvent(new Event('visibilitychange')), ms); }, ms); await wait(1300); l.push(await 이름(p)); }
      same(l.join(), '살구,레몬,연두,민트', '넘긴 색');
    }, { 전체: true }],
  ]);
  // 테두리(첫 그림자)를 지도 바탕(bg) 위에 겹친 색과 그 바탕의 명도 대비
  const 테두리 = (p, css, nth = 0, bg = '#2a3250') => p.run((c, n, bg) => { const e = document.querySelector(c); if (!e) return -1; const l = getComputedStyle(e).boxShadow.match(/(?:color|rgba?)\([^)]*\)/g) || [], cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), px = (x) => { cv.fillStyle = bg; cv.fillRect(0, 0, 1, 1); if (x) { cv.fillStyle = x; cv.fillRect(0, 0, 1, 1); } return [...cv.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0); }; const a = px(l[n]) + .05, b = px() + .05; return +(Math.max(a, b) / Math.min(a, b)).toFixed(2); }, css, nth, bg);
  for (const [이름표, 색, 모드] of [['어두운 모드의 진한 색', '#33389A', 'dark'], ['어두운 모드의 밝은 색', '#8FA2FF', 'dark'], ['밝은 모드의 진한 색', '#33389A', 'light'], ['밝은 모드의 밝은 색', '#8FA2FF', 'light']]) add('위치 테두리 ' + 이름표, { phone: phone(ME, SPOT.강남, { store: { 'cafemap.theme': JSON.stringify(모드) } }), seed: (db, now) => { people(db, now, ME, PAL); db.set('v2/xp/' + ME.u + '/seen', { me: { c: 색, ct: now - 9e6 } }); db.set('v2/rank/' + ME.u + '/fc', 색); db.set('v2/rank/' + PAL.u + '/fc', 색); sharing(db, now, ME, PAL, { at: [127.0290, 37.4990] }); } }, [
    ['B1196', 이름표 + '에서 내 위치와 친구 아이콘이 똑같은 얇은 테두리로 보임', async (p) => {
      await p.sees({ css: '.frmk .frme' }, { ms: 8000 }); await p.until((c) => document.body.style.getPropertyValue('--mec').trim().toUpperCase() === c, 8000, '내 색이 ' + 색 + '이 아님', 색); await p.until((c) => document.querySelector('.frmk .frme').style.getPropertyValue('--fc').trim().toUpperCase() === c, 8000, '친구 색이 ' + 색 + '이 아님', 색); await wait(400); await p.look();
      const [나, 친구] = await p.run(() => ['.me .dot', '.frmk .frme .dot'].map((c) => getComputedStyle(document.querySelector(c)).boxShadow)); same(나, 친구, '내 위치와 친구의 테두리'); ok(/ 0px 0px 0px 2px,/.test(나), '2px 선이 아님 ' + 나);
      const 선 = await 테두리(p, '.me .dot', 0, 모드 === 'dark' ? '#2a3250' : 색 === '#33389A' ? 색 : '#e9e9e9'), 적어도 = 3; ok(선 >= 적어도, '테두리와 바탕(밝은 모드의 진한 색은 아이콘)의 대비가 ' + 적어도 + '배보다 낮음 ' + 선 + '배'); same(/ 0px 0px 0px 3px,/.test(나), 모드 === 'light' && 색 === '#33389A', '바깥의 가는 선이 있는지 ' + 나);
    }],
  ]);
  // 레벨 캐릭터는 고른 색 테두리만 있고 덧붙인 선과 빛이 없다(B1213). 그림자는 아래로 1px 하나뿐
  const 얼굴 = (p, css) => p.run((c) => { const e = document.querySelector(c); if (!e) return '없음'; const s = getComputedStyle(e), v = document.createElement('canvas').getContext('2d'); v.fillStyle = s.borderTopColor; return [v.fillStyle.toUpperCase(), Math.floor(parseFloat(s.borderTopWidth)), s.boxShadow].join(' '); }, css);
  for (const [이름표, 색, 모드] of [['어두운 모드의 진한 색', '#33389A', 'dark'], ['어두운 모드의 밝은 색', '#8FA2FF', 'dark'], ['밝은 모드의 진한 색', '#33389A', 'light'], ['밝은 모드의 밝은 색', '#8FA2FF', 'light']]) add('레벨 캐릭터 테두리 ' + 이름표, { phone: phone(ME, SPOT.강남, { store: { 'cafemap.theme': JSON.stringify(모드) } }), seed: (db, now) => { people(db, now, ME, PAL); db.set('v2/xp/' + ME.u + '/seen', { me: { c: 색, ct: now - 9e6, i: 'lv', it: now - 9e6 } }); for (const u of [ME.u, PAL.u]) { db.set('v2/rank/' + u + '/fc', 색); db.set('v2/rank/' + u + '/mi', 'l'); } sharing(db, now, ME, PAL, { at: [127.0290, 37.4990] }); } }, [
    ['B1213', 이름표 + '에서 레벨 캐릭터인 내 위치와 친구 아이콘, 설정의 미리 보기가 고른 색 테두리만 있음', async (p) => {
      await p.sees({ css: '.frmk .frme.face' }, { ms: 8000 }); await p.sees({ css: '.me.face' }, { ms: 8000 }); await p.until((c) => document.querySelector('.frmk .frme').style.getPropertyValue('--fc').trim().toUpperCase() === c, 8000, '친구 색이 ' + 색 + '이 아님', 색); await wait(400); await p.look();
      const 맞음 = 색 + ' 2 rgba(0, 0, 0, 0.3) 0px 1px 4px 0px'; same(await 얼굴(p, '.me .dot'), 맞음, '내 위치 아이콘'); same(await 얼굴(p, '.frmk .frme .dot'), 맞음, '친구 아이콘');
      await settings(p); await p.tap('내 위치 아이콘', { in: '#panel' }); await p.sees({ css: '.mipv .me.face' }, { ms: 4000 }); await p.calm(); same(await 얼굴(p, '.mipv .me .dot'), 맞음, '설정의 미리 보기'); await p.look();
    }],
  ]);
  add('레벨 캐릭터인 화면 밖 친구', { phone: phone(ME, SPOT.강남, { store: { 'cafemap.theme': '"dark"' } }), seed: (db, now) => { people(db, now, ME, PAL); db.set('v2/rank/' + PAL.u + '/mi', 'l'); sharing(db, now, ME, PAL, { at: [127.0290, 37.4990] }); } }, [
    ['B1213', '어두운 모드에서 레벨 캐릭터인 화면 밖 친구 말풍선에 빛이 없음', async (p) => {
      await p.sees({ css: '.frmk .frme.face' }, { ms: 8000 }); await p.run('(cafeMap.jumpTo({center:[127.05,37.499],zoom:15}),0)'); await p.sees({ css: '.fredge.face' }, { ms: 6000 }); await wait(500); await p.look();
      same(await p.run(() => getComputedStyle(document.querySelector('.fredge.face')).boxShadow), 'rgba(0, 0, 0, 0.22) 0px 2px 6px 0px', '말풍선의 그림자');
    }],
  ]);
  // 지도의 카페 이름(B1199 테두리 색, B1200 크기와 겹침). 이름 조각에 쓴 글꼴과 테두리 색, 그 조각을 지도에 찍은 자리를 적는다
  for (const [이름표, 모드, 색] of [['어두운 모드', 'dark', '#2a3250'], ['밝은 모드', 'light', '#ffffff']]) add('지도의 카페 이름 ' + 이름표, { phone: phone(ME, [126.9262, 37.5575], { store: { 'cafemap.theme': JSON.stringify(모드) } }), seed: (db, now) => people(db, now, ME) }, [
    ['B1199 B1200', 이름표 + '에서 카페 이름의 크기와 테두리 색이 맞고, 빽빽한 곳에서도 이름끼리 겹치지 않음', async (p) => {
      await p.before(() => { const C = CanvasRenderingContext2D.prototype, st = C.strokeText, di = C.drawImage; window.__글 = new Map(); window.__찍 = []; let 틀 = 0; (function 돎() { 틀++; requestAnimationFrame(돎); })();
        C.strokeText = function (t) { if (!this.canvas.isConnected) window.__글.set(this.canvas, [t, this.font, String(this.strokeStyle)]); return st.apply(this, arguments); };
        C.drawImage = function (im, x, y, w, h) { if (arguments.length === 5 && window.__글.has(im)) { if (window.__틀 !== 틀) { window.__틀 = 틀; window.__찍 = []; } window.__찍.push([...window.__글.get(im), x + 4, y + 2, w - 8]); } return di.apply(this, arguments); }; });
      await p.go(''); await p.calm(); await p.tap({ css: '.bndsw' }); await p.calm(); await p.run('(cafeMap.jumpTo({center:[126.9240,37.5605],zoom:16.4}),0)'); await p.until(() => window.__찍.length > 40, 9000, '연남동에 카페 이름이 40개 넘게 나오지 않음'); await wait(900); await p.look();
      const l = await p.run(() => window.__찍); const 다름 = l.filter((v) => !/^600 11px/.test(v[1]) || v[2] !== 색); same(다름.length, 0, '크기나 테두리 색이 다른 이름 ' + JSON.stringify(다름.slice(0, 2)));
      const 겹 = []; l.forEach((v, i) => l.slice(i + 1).forEach((w) => { if (v[3] < w[3] + w[5] - 1 && w[3] < v[3] + v[5] - 1 && Math.abs(v[4] - w[4]) < 14) 겹.push(v[0] + ' / ' + w[0]); })); same(겹.length, 0, '겹친 이름 ' + 겹.slice(0, 3).join(', '));
    }],
  ]);
  add('전에 고른 위치 색', { 전체: true, phone: phone(ME, SPOT.강남, { store: { 'cafemap.v6': { frc: 옛 }, 'cafemap.fcS': '"#16A34A"' } }), seed: (db, now) => { people(db, now, ME, PAL); db.set('v2/xp/' + ME.u + '/seen', { me: { c: '#16A34A', ct: now - 9e6 } }); db.set('v2/rank/' + ME.u + '/fc', '#16A34A'); db.set('v2/rank/' + PAL.u + '/fc', '#0ea5a4'); sharing(db, now, ME, PAL, { at: [127.0290, 37.5000] }); } }, [
    ['B1024', '전에 고른 내 색과 친구 색이 새 색으로 보이고, 친구가 볼 내 색도 새 색으로 올라감', async (p) => {
      same(await 칠(p), '#36611A', '초록을 골랐던 내 색'); await p.sees({ css: '.frmk .frme' }, { ms: 8000 }); same(await p.run(() => getComputedStyle(document.querySelector('.frmk .frme')).getPropertyValue('--fc').trim().toUpperCase()), '#08707A', '청록을 골랐던 친구의 색');
      await p.until(() => { try { return JSON.parse(localStorage.getItem('cafemap.fcS')) === '#36611A'; } catch (e) { return false; } }, 6000, '새 색을 서버에 올리지 않음'); await settings(p); await p.tap('내 위치 아이콘', { in: '#panel' }); await p.calm(); same(await 이름(p), '숲색', '색 고르는 화면의 이름'); await p.look();
    }],
  ]);
}

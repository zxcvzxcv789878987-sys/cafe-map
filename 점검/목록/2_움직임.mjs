// 창, 알림, 메뉴의 움직임(사용자 2027-01-02 릴스 검토에서 고르신 것: B1346 동작 줄이기, B1347 메뉴 닫힘, B1349 스티커 만드는 동안의 빛)
import { ok, same, near, wait, openCafe, 사람 } from '../틀/손.mjs';
const { ME, PAL, PAL2, SPOT, phone, people } = 사람, seed = (db, now) => people(db, now, ME, PAL, PAL2);
const 줄임 = async (p) => { await p.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }); await p.go(''); };
// 메뉴와, 닫힌 뒤 잠깐 남는 같은 모양의 투명도
const 메뉴 = (p, c) => p.film('(function(){var f=function(s){var e=document.querySelector(s);return e&&e.offsetWidth?+getComputedStyle(e).opacity:null};return [f("' + c + ':not(.popbye)"),f("' + c + '.popbye")]})()');
const 닫힘 = async (p, c, 말, 닫기) => {
  await wait(400); const 끝 = await 메뉴(p, c); await 닫기(); await wait(500); const l = await 끝(), 남 = l.filter((x) => x[1][1] !== null);
  ok(l[0][1][0] === 1, 말 + '가 열려 있지 않음'); ok(남.length > 2, 말 + '가 닫힐 때 움직이지 않음 ' + 남.length + '장면'); ok(남.every((x) => x[1][0] === null), 말 + '와 사라지는 모양이 같이 보임');
  ok(남[남.length - 1][1][1] < .7, 말 + '가 엷어지지 않음 ' + JSON.stringify(남.map((x) => x[1][1]))); ok(남[남.length - 1][0] - 남[0][0] < 260, 말 + '가 늦게 사라짐'); same(l[l.length - 1][1].join(), ',', '닫힌 뒤 남은 ' + 말);
};
const 연다 = async (p, c, 말, 누름) => { const 끝 = await 메뉴(p, c); await 누름(); await wait(500); const l = (await 끝()).filter((x) => x[1][0] !== null); ok(l.length > 3 && l[0][1][0] < .8, 말 + '가 열릴 때 움직이지 않음 ' + JSON.stringify(l.slice(0, 4))); same(l[l.length - 1][1][0], 1, '다 열린 ' + 말); };
// 열릴 때만 움직이던 창(알 창, 안내 창, 카드, 레벨 업, 초대장, 앱 받기)이 닫힐 때도 움직이는지. c: 창, 흐림: 투명해지며 닫히는 창
const 창닫힘 = async (p, c, 말, 닫기) => {
  await wait(500); const 끝 = await p.film('(function(){var f=function(s){var e=document.querySelector(s);if(!e||!e.offsetWidth)return null;var b=e.getBoundingClientRect();return [Math.round(b.top),Math.round(getComputedStyle(e).opacity*100)]};return [f("' + c + ':not(.bye)"),f("' + c + '.bye")]})()');
  await 닫기(); await wait(700); const l = await 끝(), 남 = l.filter((x) => x[1][1]); ok(l[0][1][0], 말 + '이 열려 있지 않음'); ok(남.length > 2, 말 + '이 닫힐 때 움직이지 않음 ' + 남.length + '장면');
  const a = 남[0][1][1], z = 남[남.length - 1][1][1]; ok(a[1] - z[1] > 30 || z[0] - a[0] > 30, 말 + '이 닫히는 모양이 바뀌지 않음 ' + JSON.stringify([a, z])); ok(남[남.length - 1][0] - 남[0][0] < 330, 말 + '이 늦게 사라짐'); same(l[l.length - 1][1].join(), ',', '닫힌 뒤 남은 ' + 말);
};
const 알씨 = (db, now) => { people(db, now, ME); db.set('v2/xp/' + ME.u, { xp: 90000, nick: ME.n, nickOk: 1, rv: 5, mb: 200, md: 200, mv: 200, ad: 5, adk: Math.floor((now + 324e5) / 864e5), adf: now - 9 * 864e5, egg: { qmark: now - 9e7 }, ega: { qmark: 1 } }); };
const 벽 = (p) => p.run(() => { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 400; c.height = 400; x.fillStyle = '#efe7db'; x.fillRect(0, 0, 400, 400); return c.toDataURL('image/jpeg').split(',')[1]; });
// 데이터 절약을 켠 폰으로 만들어, 사진을 붙일 때 미리 받지 않고 음료를 누른 뒤에 받게 한다. 그래야 만드는 동안이 길다
const 스티커창 = async (p) => {
  await p.run(() => Object.defineProperty(navigator.connection, 'saveData', { configurable: true, get: () => true }));
  await openCafe(p); await p.drag(188, 440, 188, 60, 160); await p.tap('피드', { in: '.otseg' }); await p.tap('첫 피드 올리기', { in: '#panel' }); await p.sees({ css: '.stkday' });
  await p.run((b) => { const a = Uint8Array.from(atob(b), (c) => c.charCodeAt(0)), d = new DataTransfer(); d.items.add(new File([a], 'a.jpg', { type: 'image/jpeg' })); const i = document.querySelector('.fdw input[type=file]'); i.files = d.files; i.dispatchEvent(new Event('change')); }, await 벽(p));
  await p.until('document.querySelector(".stkmk")', 30000, '스티커 만들기 버튼이 없음'); await p.tap('스티커 만들기', { in: '.stkp' }); await p.sees('음료를 눌러 주세요'); await p.calm(900); p.world.files.set('seg/vision.js', async (b) => { await wait(1500); return b; });
};
const 빛 = '(function(){var g=document.querySelector(".stkgl.on"),c=document.querySelector(".stkcv");if(!g)return null;var r=g.getBoundingClientRect(),q=c.getBoundingClientRect(),z=Math.min(q.width/c.width,q.height/c.height),s=getComputedStyle(g.lastChild.firstChild,"::before");return {폭:r.width,높이:r.height,왼:r.left-q.left-(q.width-c.width*z)/2,위:r.top-q.top-(q.height-c.height*z)/2,사진폭:c.width*z,사진높이:c.height*z,각:s.transform,흐림:getComputedStyle(c).opacity,글:document.querySelector(".stktip").textContent,동그라미:document.querySelectorAll(".stktip i").length}})()';
export default function (add) {
  add('움직임을 줄인 폰', { phone: phone(ME, SPOT.강남), seed, start: 줄임 }, [
    ['B1346', '동작 줄이기를 켜면 앱의 모든 창, 알림, 그림이 움직이지 않음', async (p) => {
      const r = await p.run(() => {
        const 모두 = new Set(), 남음 = [], 초 = (t) => Math.max(0, ...String(t).split(',').map((x) => parseFloat(x) * (/ms/.test(x) ? .001 : 1) || 0));
        const 훑 = (l) => { for (const c of l) { if (c.selectorText === undefined) { if (c.cssRules && c.type !== 7 && (!c.media || matchMedia(c.media.mediaText).matches)) 훑(c.cssRules); continue; } const a = c.style.animationName, t = c.style.transitionDuration; if (a && a !== 'none' && a !== 'initial' || t && 초(t) > .01) for (const s of c.selectorText.split(/,(?![^(]*\))/)) 모두.add(s.trim()); } };
        for (const s of document.styleSheets) try { 훑(s.cssRules); } catch (e) { /* 다른 곳의 모양 파일 */ }
        for (const s of 모두) {
          const pe = (s.match(/::(after|before)$/) || [null])[0]; let 위 = null, at = null;
          for (const q of s.replace(/::[\w-]+(\([^)]*\))?$/, '').replace(/:(not|has|is|where)\((\([^)]*\)|[^()])*\)/g, '').split(/[\s>+~]+/).filter(Boolean)) { const e = document.createElement('div'); for (const c of q.match(/\.[\w-]+/g) || []) e.classList.add(c.slice(1)); const d = q.match(/#([\w-]+)/); if (d && !/^(app|panel|map|tabbar|bar)$/.test(d[1])) e.id = d[1]; (at || document.body).appendChild(e); at = e; 위 = 위 || e; }
          if (!at) continue; const g = getComputedStyle(at, pe); if (!/spin/.test(s) && (g.animationName !== 'none' && 초(g.animationDuration) > .01 || 초(g.transitionDuration) > .01)) 남음.push(s); 위.remove();
        }
        return { 켜짐: matchMedia('(prefers-reduced-motion: reduce)').matches, 모두: 모두.size, 남음 };
      });
      ok(r.켜짐 && r.모두 > 100, '볼 수 없음 ' + JSON.stringify(r)); same(r.남음.join(' | '), '', '그래도 움직이는 것(모두 ' + r.모두 + '개)');
    }],
    ['B1346', '동작 줄이기를 켜면 찜 하트, 찜 취소 알림, 작은 메뉴가 바로 제 모양으로 나오고 바로 사라짐', async (p) => {
      await openCafe(p); const 끝 = await p.film('document.querySelectorAll(".hburst").length?Math.max.apply(0,[].map.call(document.querySelectorAll(".hburst"),function(e){return +getComputedStyle(e).opacity})):0'); await p.tap('#panel .ohw'); await wait(900); const h = await 끝(); ok(h.filter((x) => x[1] > .05).length < 2, '하트 조각이 날아감 ' + h.filter((x) => x[1] > .05).length + '장면');
      await p.tap('#panel .oact.omore'); await p.sees({ css: '#omenu' }); const 끝2 = await 메뉴(p, '.omenu'); await p.tap('#panel .oact.omore'); await wait(300); ok((await 끝2()).every((x) => x[1][1] === null), '메뉴가 사라지는 움직임이 남음'); await p.home();
      await p.tap('[data-tab=want]'); await p.sees({ css: '#panel .mcrow' }); await p.calm(900); const 끝3 = await p.film('(function(){var e=document.getElementById("mcundo");return e?[Math.round(e.getBoundingClientRect().top),+getComputedStyle(e).opacity].join():""})()');
      await p.run(() => document.querySelector('#panel .mcrow .heart, #panel .mcrow [aria-label*="찜"]').click()); await p.sees('찜을 취소했어요'); await wait(600); const u = [...new Set((await 끝3()).map((x) => x[1]).filter(Boolean))]; ok(u.length <= 2 && / ?,1$/.test(u[u.length - 1]), '알림이 움직임 ' + u.join(' | '));
    }, { 길이: 40000, 전체: true }],
    ['B1346', '동작 줄이기를 켜고 카드, 아래 탭, 친구 관리를 돌아다녀도 움직이는 것이 하나도 없음', async (p) => {
      // 모양 파일, 코드(animate), 밀기(transition)로 만든 움직임을 모두 브라우저에 물어 0.02초보다 긴 것을 적는다. 새로고침 아이콘만 뺀다
      await p.run(() => { const w = window, l = w.__움 = new Set(), f = () => { for (const a of document.getAnimations()) { const t = a.effect && a.effect.getComputedTiming(), e = a.effect && a.effect.target; if (!t || t.activeDuration <= 20 || a.playState !== 'running') continue; if (e && e.closest && e.closest('.spin')) continue; l.add((a.animationName || a.transitionProperty || '코드') + ' ' + (e ? e.id || String(e.className && e.className.baseVal || e.className || e.tagName).slice(0, 40) : '')); } w.__움직 = requestAnimationFrame(f); }; f(); });
      const 본다 = async (말) => { await wait(350); const l = await p.run(() => { const r = [...window.__움]; window.__움.clear(); return r; }); same(l.join(' | '), '', 말 + '에서 움직이는 것'); };
      await openCafe(p); await 본다('카페 카드'); await p.drag(188, 440, 188, 60, 160); await 본다('카드 올리기'); await p.tap('피드', { in: '.otseg' }); await 본다('카드의 탭'); await p.home();
      for (const k of ['route', 'want', 'me', 'map']) { await p.run((t) => { const b = document.querySelector('[data-tab=' + t + ']'); if (b) b.click(); }, k); await 본다('아래 탭 ' + k); }
      await p.tap('[data-tab=me]'); await p.tap(/^친구 관리/, { in: '#panel' }); await p.sees('보리', { in: '#xinfo' }); await 본다('친구 관리'); await p.home();
      same(await p.run(() => document.body.animate([{ opacity: 1 }, { opacity: 1 }], 400).effect.getTiming().duration), 1, '코드로 만든 움직임의 길이');
    }, { 길이: 60000, 전체: true }],
  ]);
  add('작은 메뉴의 움직임', { phone: phone(ME, SPOT.강남), seed }, [
    ['B1347', '카드의 더보기 메뉴가 열릴 때처럼 닫힐 때도 움직이고, 닫히는 중에 다시 눌러도 바로 열림', async (p) => {
      await openCafe(p); await 연다(p, '.omenu', '더보기 메뉴', () => p.tap('#panel .oact.omore', { calm: 0 })); await p.look(); await 닫힘(p, '.omenu', '더보기 메뉴', () => p.tap('#panel .oact.omore', { calm: 0 }));
      await p.tap('#panel .oact.omore'); await p.sees({ css: '#omenu' }); await wait(300); same(await p.run(() => { const b = document.querySelector('#panel .oact.omore'); b.click(); b.click(); return document.querySelectorAll('.omenu:not(.popbye)').length; }), 1, '닫자마자 다시 누른 뒤의 메뉴 수'); await wait(300);
      same(await p.run('document.querySelectorAll(".omenu").length'), 1, '남은 메뉴'); await p.back(); await wait(300); ok(!await p.has({ css: '.omenu' }), '뒤로 가도 메뉴가 남음'); ok(await p.has({ css: '#panel h1.hcopy' }), '뒤로 한 번에 카드까지 닫힘');
    }, { 길이: 30000 }],
    ['B1347', '친구 메뉴가 열릴 때와 닫힐 때 움직임', async (p) => {
      await p.home(); await p.tap('[data-tab=me]'); await p.tap(/^친구 관리/, { in: '#panel' }); await p.sees('보리', { in: '#xinfo' }); await p.calm(900);
      await p.run(() => { [...document.querySelectorAll('#xinfo .frkb')].filter((b) => b.getClientRects().length).forEach((b) => b.setAttribute('data-k', 1)); });
      await 연다(p, '.frmenu', '친구 메뉴', () => p.tap('[data-k="1"]', { calm: 0 })); await 닫힘(p, '.frmenu', '친구 메뉴', () => p.tapAt(120, 700)); await p.tap('[data-k="1"]'); await p.sees({ css: '.frmenu' }); await 닫힘(p, '.frmenu', '친구 메뉴', () => p.back1('친구 관리'));
    }, { 길이: 30000 }],
    ['B1347', '마이의 프로필 사진 메뉴와 도감의 고르기 메뉴도 열릴 때와 닫힐 때 움직임', async (p) => {
      await p.home(); await p.tap('[data-tab=me]'); await p.calm(900); await 연다(p, '.psmenu', '프로필 사진 메뉴', () => p.run(() => { const e = document.querySelector('#panel .xtierw button, #panel .xtierw'); (e.matches('button') ? e : e.firstElementChild).click(); })); await 닫힘(p, '.psmenu', '프로필 사진 메뉴', () => p.tapAt(188, 620));
      await p.home(); await p.tap('[data-tab=me]'); await p.tap('브랜드 도감', { in: '#panel' }); await p.sees({ css: '.dxpaper .dxc' }); await p.calm(1200); await 연다(p, '.dxmenu', '도감 메뉴', () => p.tap('.dxdd', { calm: 0 })); await 닫힘(p, '.dxmenu', '도감 메뉴', () => p.tap('모은 것', { in: '.dxmenu', calm: 0 }));
    }, { 길이: 40000, 전체: true }],
  ]);
  add('이스터 에그 창의 움직임', { phone: phone(ME, SPOT.강남), seed: 알씨, 전체: true }, [
    ['B1347', '이스터 에그의 안내 창, 알을 여는 창, 카드가 닫힐 때도 움직이고 뒤로 한 번에 하나만 닫힘', async (p) => {
      await p.home(); await p.tap('[data-tab=me]'); await p.tap(/^이스터 에그/, { in: '#panel' }); await p.tap({ css: '#xinfo .egrib' }); await 창닫힘(p, '.egsheet', '안내 창', () => p.tap('확인', { in: '.egsheet', calm: 0 }));
      await p.tap({ css: '#xinfo .egrib' }); await p.sees({ css: '.egsheet' }); await 창닫힘(p, '.egsheet', '안내 창', () => p.back()); ok(await p.has({ css: '#xinfo .egrib' }), '뒤로 한 번에 도감까지 닫힘');
      await p.tap(/\?\?\?/, { in: '#xinfo' }); await p.sees({ css: '.egsheet' }); await 창닫힘(p, '.egsheet', '알을 여는 창', () => p.tap('닫기', { in: '.egsheet', calm: 0 }));
      await p.tap(/\?\?\?/, { in: '#xinfo' }); await p.tap(/로 열기/, { in: '.egsheet' }); await p.calm(); await p.tap(/한 번 더/, { in: '.egsheet' }); await p.until('document.querySelector("#egrev .late.on")', 9000, '카드가 안 뜸'); await wait(700); await 창닫힘(p, '#egrev', '카드', () => p.tap('확인', { in: '#egrev', calm: 0 }));
    }, { 길이: 60000 }],
  ]);
  add('레벨 업 창의 움직임', { phone: phone(ME, SPOT.강남), 전체: true, seed: (db, now) => { people(db, now, ME); db.set('v2/xp/' + ME.u, { xp: 13990, nick: ME.n, nickOk: 1, rv: 5 }); db.set('v2/feedback/exfb000', { k: 'etc', m: '예시 문의', t: now - 864e5, u: ME.u }); db.set('v2/fbreply/exfb000', { m: '고쳤어요', ok: 1, t: now - 36e5 }); } }, [
    ['B1347', '레벨 업 창이 닫힐 때도 흐려지며 사라짐', async (p) => { await p.until('!!document.querySelector("#lvup .got")', 60000, '레벨 업 창이 안 뜸'); await p.calm(2500); await 창닫힘(p, '#lvup', '레벨 업 창', () => p.tap('확인', { in: '#lvup', calm: 0 })); }, { 길이: 90000 }],
  ]);
  add('초대장의 움직임', { phone: phone(ME, SPOT.강남), seed: (db, now) => { people(db, now, ME, PAL, PAL2); db.set('v2/lg/exampleshare0003', { o: PAL2.u, e: now + 18e6, t: now, k: 'examplekey000001', m: { [PAL2.u]: 'examplekey000001' } }); }, 전체: true }, [
    ['B1347', '위치 공유 초대장이 닫힐 때도 내려가며 사라짐', async (p) => { await p.go('?lj=exampleshare0003.examplekey000001'); await p.sees('수락하기', { in: '.frmapsh', ms: 9000 }); await 창닫힘(p, '.frsh', '초대장', () => p.tapAt(188, 120)); }, { 길이: 30000 }],
  ]);
  add('새 동네 지도의 동 카드', { phone: phone(ME), 전체: true, seed: (db, now) => { people(db, now, ME); db.set('v2/xp/' + ME.u, { xp: 12000, nick: ME.n, nickOk: 1, rv: 5, dv: 2, vote: {}, dong: { '서울 강남구 역삼동': now - 9e8, '서울 강남구 논현동': now - 8e8 }, log: [], ad: 4, mad: 5, adf: 1, adk: Math.floor((now + 324e5) / 864e5) }); } }, [
    ['B1347', '새 동네 지도의 동 카드가 닫힐 때도 내려가며 사라짐', async (p) => {
      await p.go(''); await p.tap('[data-tab=me]'); await p.sees('원두 모으는 법', { in: '#panel' }); await p.tap('새 동네 지도', { in: '#panel' }); await p.sees({ css: '#dmap.xpage' }, { ms: 9000 }); await p.tap(/^서울/, { in: '#dmap' }); await wait(900); await p.tap(/^강남구/, { in: '#dmap' }); await p.sees({ css: '#dmap .dmstamp' }, { ms: 9000 }); await wait(600);
      await p.tap('역삼동', { in: '#dmap .dmstamp' }); await p.sees({ css: '#dmap .dmcard' }); await 창닫힘(p, '.dmcard', '동 카드', () => p.tap('닫기', { in: '.dmcard', calm: 0 }));
    }, { 길이: 40000 }],
  ]);
  for (const 적게 of [0, 1]) add('스티커 만드는 동안의 빛' + (적게 ? ' 움직임을 줄인 폰' : ''), { phone: phone(ME, SPOT.강남), seed, 전체: true, ...(적게 ? { start: 줄임 } : {}) }, [
    ['B1349', 적게 ? '동작 줄이기를 켜면 스티커를 만드는 동안의 빛이 돌지 않음' : '스티커를 만드는 동안 사진은 그대로이고 사진 가장자리에만 빛이 돌다가 끝나면 사라짐', async (p) => {
      await 스티커창(p);
      await p.run(() => { const r = window.requestAnimationFrame; window.__l = []; const f = () => { const g = document.querySelector('.stkgl'); if (g) window.__l.push(getComputedStyle(g.lastChild.firstChild, '::before').transform); r(f); }; f(); });
      const q = await p.rect('.stkcv'); await p.tapAt(q.x + q.w / 2, q.y + q.h / 2); const a = await p.run(빛); ok(a, '누른 뒤 빛이 없음');
      same(a.글, '스티커 만드는 중이에요', '만드는 동안의 글'); same(a.동그라미, 0, '글 앞의 도는 동그라미'); same(a.흐림, '1', '사진의 투명도'); near(a.폭, a.사진폭, 1, '빛의 폭'); near(a.높이, a.사진높이, 1, '빛의 높이'); near(a.왼, 0, 1, '사진에서 벗어난 거리'); near(a.위, 0, 1, '사진에서 벗어난 거리');
      await p.until('!document.querySelector(".stkgl")', 30000, '끝나도 빛이 남음'); const l = [...new Set(await p.run('window.__l'))]; if (적게) ok(l.length < 3, '빛이 돎 ' + l.length); else ok(l.length > 3, '빛이 돌지 않음 ' + l.join());
    }, { 길이: 70000 }],
  ]);
}

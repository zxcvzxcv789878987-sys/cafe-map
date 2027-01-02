// 컴퓨터(1060px부터)와 태블릿(761~1059px) 화면. 사용자가 찾았던 버그를 한 줄씩
import { ok, same, near, openCafe, search, wait, 사람 } from '../틀/손.mjs';
import { openPile } from './2_뒤로가기.mjs';
const { ME, PAL, SPOT, phone, people } = 사람;
const seed = (db, now) => people(db, now, ME, PAL);
const pc = (o = {}) => ({ ...phone(ME, SPOT.강남), phone: 'pc', w: 1366, h: 768, ...o }), tab = (w, h = 1100) => ({ ...phone(ME, SPOT.강남), w, h });
const on = (p) => p.run('(function(){var e=document.querySelector("#tabbar [aria-current=page]");return e&&e.getAttribute("data-tab")})()');
const CHIPS = [['region', '지역'], ['filter', '필터'], ['bonus', '보너스 카페']];
// 칩을 누르면 판의 왼쪽 끝이 그 칩에 맞는다. 화면을 넘칠 때만 오른쪽 끝에 붙는다. 태블릿의 지역은 넘쳐도 칩에 맞추고 판을 좁힌다
const menus = async (p, W) => {
  for (const [a, t] of CHIPS) {
    const c = await p.rect('#chips [data-act=' + a + ']'); ok(c && c.x >= 0 && c.r <= W + 1, t + ' 칩이 화면 밖으로 나감 ' + (c && Math.round(c.x) + '~' + Math.round(c.r))); await p.tap({ css: '#chips [data-act=' + a + ']' }); await p.sees({ css: '#panel' }); await p.calm();
    const r = await p.rect('#panel'); ok(Math.abs(r.x - c.x) <= 6 || (a !== 'region' || W >= 1060) && r.r >= W - 24 && r.x < c.x + 6, t + ' 판이 칩(' + Math.round(c.x) + ')에 맞지 않고 ' + Math.round(r.x) + '~' + Math.round(r.r) + '에 뜸'); const s = await p.run('(function(){var o=[document.getElementById("panel")].concat([].slice.call(document.querySelectorAll("#panel .scroll")));return Math.max.apply(0,o.map(function(e){return e.scrollWidth-e.clientWidth}))})()'); ok(s <= 1, t + ' 판이 가로로 ' + s + 'px 넘침'); await p.look(); await p.back();
  }
};
export default function (add) {
  add('컴퓨터 화면', { 전체: true, phone: pc(), seed }, [
    ['B140 B137', '컴퓨터에서 마이 안의 페이지가 밀려오지 않고 제자리에 뜨고, 탭을 누르면 닫힘', async (p) => {
      await p.tap('[data-tab=me]'); await p.look(); const end = await p.film('(function(){var e=document.getElementById("xinfo");if(!e||!e.getClientRects().length)return null;var r=(e.querySelector(".xbox")||e).getBoundingClientRect();return Math.round(r.left)})()'); await p.tap('전체 랭킹', { in: '#panel' }); await p.calm(2500); const x = (await end()).map((a) => a[1]).filter((v) => v !== null); ok(x.length, '전체 랭킹이 안 열림'); ok(Math.max(...x) - Math.min(...x) <= 2, '페이지가 옆에서 밀려옴 ' + Math.max(...x) + '에서 ' + Math.min(...x)); await p.look();
      await p.tap('[data-tab=want]'); await wait(80); ok(!await p.run('(function(){var e=document.getElementById("xinfo");return e&&e.getClientRects().length&&getComputedStyle(e).visibility!=="hidden"})()'), '탭을 눌러도 페이지가 남음'); same(await on(p), 'want', '고른 탭'); await p.look();
    }],
    ['B140', '컴퓨터에서 마이 안의 페이지가 떠 있을 때 지도의 카페를 누르면 카드가 보임', async (p) => { await p.home(); await p.tap('[data-tab=me]'); await p.tap('전체 랭킹', { in: '#panel' }); await p.calm(2500); await openCafe(p); const s = await p.run('(function(){var h=document.querySelector("#panel h1.hcopy"),r=h.getBoundingClientRect(),t=document.elementFromPoint(r.left+10,r.top+r.height/2);return !!t&&h.closest("#panel").contains(t)})()'); ok(s, '카드가 페이지 뒤에 열림'); await p.look(); }],
    ['B236 B225', '컴퓨터에서 찜을 연 채 필터를 열고 닫거나 처음부터를 눌러도 찜에 그대로', async (p) => { await p.tap('[data-tab=want]'); await p.calm(); for (const a of ['filter', 'bonus', 'region']) { await p.tap({ css: '#chips [data-act=' + a + ']' }); await p.calm(); same(await on(p), 'want', '칩 메뉴를 연 동안 왼쪽 탭'); await p.look(); await p.back(); same(await on(p), 'want', '칩 메뉴를 닫은 뒤 왼쪽 탭'); } await p.tap('#navHome'); await wait(2500); await p.calm(3000, 1); same(await on(p), 'want', '처음부터를 누른 뒤 왼쪽 탭'); await p.run((a) => { cafeMap.jumpTo({ center: a, zoom: 15 }); }, SPOT.강남); await p.calm(2500, 1); }],
    ['B140', '컴퓨터에서 겹친 카페를 누르면 고르는 창이 그 점 가운데에 뜨고 지도를 따라 움직임', async (p) => { await openPile(p); const c = () => p.run('(function(){var e=document.querySelector(".pile"),r=e.getBoundingClientRect(),a=cafeMap.getContainer().getBoundingClientRect();return [r.left+r.width/2,r.top]})()'), a = await c(), m = await p.run('(function(){var r=cafeMap.getContainer().getBoundingClientRect(),q=cafeMap.project(cafeMap.getCenter());return r.left+q.x})()'); near(a[0], m, 60, '고르는 창의 가운데'); await p.run('cafeMap.panBy([-60,0],{duration:0})'); await wait(120); const b = await c(); near(b[0] - a[0], 60, 6, '지도를 60px 끌었을 때 창이 움직인 거리'); }],
    ['', '컴퓨터에서 카드, 정류장, 길찾기를 열어도 잘리거나 겹친 버튼이 없음', async (p) => { await openCafe(p); await p.look(); await p.home(); await search(p, '강남역', /정류장 번호/); await p.sees({ css: '#nsheet .oshbox' }, { ms: 9000 }); await p.look(); await p.home(); await p.tap('[data-tab=route]'); await p.look(); await p.tap('[data-tab=me]'); await p.tap('설정', { in: '#panel' }); await p.look(); }],
  ]);
  // 탭 화면과 마이 안의 페이지에는 X가 없다. 왼쪽 줄이나 아래 탭 바, 뒤로 버튼으로 나간다. 오른쪽 끝의 버튼은 아래 카드의 끝에 맞는다
  for (const [nm, o] of [['컴퓨터', pc({ w: 1280, h: 800 })], ['세로 태블릿', tab(820, 1180)], ['가로 태블릿', tab(1024, 768)], ['넓은 가로 태블릿', tab(1180, 820)]]) add(nm + '의 탭 화면', { 전체: true, phone: { ...o, store: { ...o.store, 'cafemap.shell': 2, 'cafemap.push': { newc: 1 } } }, seed }, [
    ['B1173', nm + '의 길찾기, 찜, 마이와 그 안의 페이지에 X가 없고, 지도 탭과 뒤로와 Esc로 나갈 수 있음', async (p) => {
      const 끝 = (css) => p.run((s) => { const e = [...document.querySelectorAll('#panel ' + s)].find((x) => x.getClientRects().length); return e ? Math.round(document.getElementById('panel').getBoundingClientRect().right - e.getBoundingClientRect().right) : null; }, css);
      const 봄 = async (이름, 뒤로) => { await p.calm(1200); ok(await p.has({ css: '#panel > .ph h2' }), 이름 + ' 화면이 안 열림'); ok(!await p.has({ css: '#panel > .ph [aria-label="닫기"]' }), 이름 + ' 화면에 X가 있음'); if (뒤로) ok(await p.has({ css: '#panel > .ph .back' }), 이름 + ' 화면에 뒤로 버튼이 없음'); await p.look(); };
      const 나감 = async (이름) => { await p.calm(900); same(await p.top(), 'map', 이름 + '에서 나간 뒤'); same(await on(p), 'map', 이름 + '에서 나간 뒤 고른 탭'); }, 탭 = async (t) => { await p.tap('[data-tab=' + t + ']'); await p.calm(900); };
      await 탭('route'); await 봄('길찾기'); near(await 끝('.rtshare'), await 끝('.rtbox'), 1, '길찾기에서 위치 공유의 오른쪽 끝'); await 탭('map'); await 나감('길찾기');
      await 탭('route'); await p.key('Escape'); await 나감('길찾기에서 Esc로'); if (!p.pc) { await 탭('route'); await p.back(); await 나감('길찾기에서 뒤로'); }   // 컴퓨터의 브라우저 뒤로는 탭을 한 칸으로 세지 않는다(B134)
      await 탭('route'); await p.tap('도착지 검색'); await p.type('강남'); await p.key('Escape'); await p.calm(900); ok(!await p.has({ css: '.rtbox input' }), '도착지를 쓰다 Esc를 눌러도 글자 칸이 남음'); await p.sees('도착지 검색', { in: '#panel' }); await p.tap('도착지 검색'); await p.type('강남'); await 탭('map'); await 나감('도착지를 쓰다가');
      await 탭('route'); await p.tap(/^집/, { in: '#panel' }); await p.sees(/집 등록/, { in: '#panel' }); await p.back(); await p.sees('도착지 검색', { in: '#panel', what: '집을 등록하다 뒤로 가니 길찾기가 아님' }); await 탭('map'); await 나감('집 등록을 그만두고 길찾기');
      await 탭('want'); await 봄('찜'); await 탭('map'); await 나감('찜');
      await 탭('me'); await 봄('마이'); await p.tap('#nbBell'); await 봄('알림함', 1); ok(await 끝('.ph .mset') <= 20, '알림함의 톱니바퀴가 오른쪽 끝에 없음 ' + await 끝('.ph .mset')); await p.tap('알림 설정', { in: '#panel' }); await 봄('알림 설정', 1); await 탭('map'); await 나감('알림 설정');
      await 탭('me'); await p.tap('설정', { in: '#panel' }); await 봄('설정', 1); await p.tap(/^알림/, { in: '#panel' }); await p.tap(/^받을 동네/, { in: '#panel' }); await 봄('받을 동네', 1); await p.tap('뒤로', { in: '#panel' }); await p.tap('뒤로', { in: '#panel' }); await p.calm(900);
      await p.tap('내 위치 아이콘', { in: '#panel' }); await 봄('내 위치 아이콘', 1); await p.tap('뒤로', { in: '#panel' }); await p.calm(1200); await p.tap(/^홈 화면 위젯/, { in: '#panel' }); await 봄('홈 화면 위젯', 1); await p.tap('뒤로', { in: '#panel' }); await p.calm(900); await p.tap('뒤로', { in: '#panel' }); await 봄('뒤로 돌아온 마이'); await p.key('Escape'); await 나감('마이에서 Esc로');
      await openCafe(p); ok(await p.run('[].some.call(document.querySelectorAll("#panel [aria-label=닫기]"),function(b){return b.getClientRects().length})'), '카페 카드의 X까지 사라짐');
    }, { 길이: 90000 }],
  ]);
  add('컴퓨터로 들어가기', { 전체: true, phone: pc(), seed, start: async (p) => { await p.before(() => { window.__sp = 0; const go = () => { const e = document.getElementById('splash'); if (e && getComputedStyle(e).display !== 'none' && +getComputedStyle(e).opacity > .05) window.__sp++; if (performance.now() < 8000) requestAnimationFrame(go); }; go(); }); } }, [
    ['B237', '마우스로 쓰는 컴퓨터에서는 보라 시작 화면이 나오지 않음', async (p) => { await p.go(''); ok(await p.run('matchMedia("(pointer:fine)").matches'), '시험용 크롬이 마우스로 보이지 않음'); same(await p.run('window.__sp'), 0, '보라 시작 화면이 보인 장면 수'); await p.look(); }],
  ]);
  for (const W of [1000, 820]) add('태블릿 화면 ' + W, { 전체: true, phone: tab(W), seed }, [
    ['B230 B239 B227 B248', '태블릿 폭 ' + W + '에서 칩이 한 줄에 다 보이고, 메뉴가 누른 칩에 맞춰 뜸', async (p) => { const y = await p.run('[].map.call(document.querySelectorAll("#chips .chip"),function(e){return Math.round(e.getBoundingClientRect().top)})'); same(new Set(y).size, 1, '칩 줄 수'); await menus(p, W); }],
    ['B222 B243 B245', '태블릿 폭 ' + W + '에서 지도 출처가 왼쪽 아래에 있고 펼친 글이 탭 바에 가리지 않음', async (p) => { const b = '.maplibregl-ctrl-attrib-button', r = await p.rect(b); ok(r && r.x < 60 && r.b > 1100 - 90, '출처 버튼이 왼쪽 아래에 없음 ' + JSON.stringify(r)); await p.tap({ css: b }); await p.calm(); const i = await p.rect('.maplibregl-ctrl-attrib-inner'), t = await p.rect('#tabbar'); ok(i.w > 60, '출처 글이 안 나옴'); ok(i.b <= t.y || i.r <= t.x || i.x >= t.r, '출처 글이 탭 바에 가림'); await p.look(); await p.tap({ css: b }); await p.tap('[data-tab=me]'); await p.calm(); ok(!await p.has({ css: b }), '판이 열렸는데 출처 표시가 걸쳐 보임'); }],
    ['B219 B313', '태블릿 폭 ' + W + '에서 마이 안의 페이지가 제자리에 뜨고, 카드의 공유가 앱 고르는 창을 부름', async (p) => {
      await p.tap('[data-tab=me]'); const end = await p.film('(function(){var e=document.getElementById("xinfo");if(!e||!e.getClientRects().length)return null;return Math.round((e.querySelector(".xbox")||e).getBoundingClientRect().left)})()'); await p.tap('전체 랭킹', { in: '#panel' }); await p.calm(2500); const x = (await end()).map((a) => a[1]).filter((v) => v !== null); ok(x.length && Math.max(...x) - Math.min(...x) <= 2, '페이지가 옆에서 밀려옴'); await p.look(); await p.home();
      await openCafe(p); await p.look(); await p.tap('#panel .oact.omore'); await p.tap('공유', { in: '#omenu' }); await p.calm(); await p.look(); await p.tap('다른 앱', { in: '#vsheet' }); await wait(300); same(await p.run('__did.share.length'), 1, '앱 고르는 창을 부른 수');
    }],
    ['B241 B228', '태블릿 폭 ' + W + '에서 이 화면 목록이 검색창에 붙어 있고, 지도를 움직여도 잘리지 않음', async (p) => { await p.tap('#count'); await p.calm(2000); const a = await p.rect('#panel'), s = await p.rect('#bar .search'); ok(a.y <= s.y + 4 && a.b > s.b, '목록 판이 검색창에 붙지 않고 ' + Math.round(a.y) + '에 뜸(검색창 ' + Math.round(s.y) + ')'); await p.look(); await p.run('cafeMap.panBy([40,0],{duration:0})'); await wait(300); await p.calm(2000, 1); near((await p.rect('#panel')).b, a.b, 60, '지도를 움직인 뒤 판의 아래 끝'); await p.look(); }],
  ]);
}

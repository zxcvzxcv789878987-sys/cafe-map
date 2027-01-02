// 정해 둔 모양이 그대로인지: 사진 위 버튼의 진하기(B1348), 탭 모양 버튼의 안쪽 모서리(B1350), 없는 카페 제보의 여백(B1351)
import { ok, same, near, openCafe, settings, wait, 사람 } from '../틀/손.mjs';
const { ME, PAL, SPOT, phone, people } = 사람, 진한색 = 'rgba(20, 23, 28, 0.66)';
const 그림 = (c) => 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="700" height="700"><rect width="700" height="700" fill="' + c + '"/><text x="40" y="120" font-size="60">MENU</text></svg>');
const 사진답 = (p) => { const u = 'https://blog.naver.com/example_a/100000009'; p.answer('/blog', (q) => q.v === 'yt' ? { p: [] } : { p: [{ t: '예시 글', u, b: '예시 블로그', d: '20261120', p: 그림('white') }], i: ['white', 'snow', 'ivory', 'azure', 'mintcream', 'beige', 'linen'].map((c) => ({ s: 그림(c), i: 그림(c), u, t: '예시 글', b: '예시 블로그', w: 700, h: 700 })) }); };
const 색 = (p, css) => p.run((c) => [...document.querySelectorAll(c)].filter((e) => e.getClientRects().length).map((e) => getComputedStyle(e).backgroundColor), css);
const 진함 = async (p, css, 이름) => { const l = await 색(p, css); ok(l.length, 이름 + '이 안 보임'); for (const c of l) same(c, 진한색, 이름 + '의 바탕'); };
// 바깥 모서리 = 안쪽 모서리 + 여백
const 모서리 = async (p, css, 이름) => { await p.sees({ css }); const r = await p.run((c) => { const o = [...document.querySelectorAll(c)].find((e) => e.getClientRects().length), f = (e, k) => parseFloat(getComputedStyle(e)[k]); return { 밖: f(o, 'borderTopLeftRadius'), 여백: f(o, 'paddingTop'), 안: [...o.children].filter((e) => !e.matches('.segghost') && e.getClientRects().length).map((e) => f(e, 'borderTopLeftRadius')) }; }, css); ok(r.안.length, 이름 + '에 칸이 없음'); for (const q of r.안) same(q, r.밖 - r.여백, 이름 + '의 안쪽 모서리'); };
export default function (add) {
  for (const 기기 of ['폰', '컴퓨터']) add('흰 사진 위의 버튼 ' + 기기, { phone: phone(ME, SPOT.강남, 기기 === '폰' ? {} : { o: { phone: 'pc', w: 1280, h: 800 } }), seed: (db, now) => people(db, now, ME) }, [
    ['B1348', 기기 + '에서 흰 사진 위의 닫기, 뒤로, 3열 보기, 화살표 버튼이 진해서 잘 보임', async (p) => {
      사진답(p); await p.go(''); await openCafe(p); await p.sees({ css: '#panel .opc' }); await p.calm(1500); await 진함(p, '#panel .ohov > button', '사진 위의 닫기'); await p.look();
      await p.tap({ css: '#panel .opc' }); await p.sees({ css: '#pview .pvarr' }); await p.calm(1500); await 진함(p, '#pview .pvarr', '크게 보기의 화살표'); await p.look(); await p.back1({ css: '#panel .opc' }); await wait(400);
      await p.tap({ css: '#panel .obgm' }); await p.sees({ css: '#panel .obcols' }); await p.calm(1500); await 진함(p, '#panel .obcols', '2열과 3열 보기'); await 진함(p, '#panel .ohov > button', '펼친 사진 위의 닫기'); await p.look();
      if (기기 === '컴퓨터') for (const c of ['#panel .ohov > .oclose', '#panel .obcols']) { const r = await p.rect(c); await p.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: r.x + r.w / 2, y: r.y + r.h / 2 }); await wait(400); same((await 색(p, c))[0], 'rgba(20, 23, 28, 0.8)', '마우스를 올린 ' + c); }
    }, { 길이: 60000, 전체: true }],
  ]);
  add('탭 모양 버튼과 제보 여백', { phone: phone(ME, SPOT.강남), seed: (db, now) => people(db, now, ME, PAL) }, [
    ['B1350', '카페 카드, 찜, 랭킹, 부탁 내역의 탭 모양 버튼은 안쪽 모서리가 바깥 모서리와 나란함', async (p) => {
      await openCafe(p); await p.drag(188, 440, 188, 60, 160); await p.calm(1500); await 모서리(p, '#panel .otseg', '카페 카드의 탭'); await p.look(); await p.home();
      await p.tap('[data-tab=want]'); await 모서리(p, '#panel .eggseg', '찜의 탭'); await p.calm(1200); await p.look(); await p.home();
      await p.tap('[data-tab=me]'); await p.tap(/^전체 랭킹/, { in: '#panel' }); await 모서리(p, '#xinfo .rktabs', '랭킹의 탭'); await p.calm(1200); await p.look(); await p.home();
      await p.tap('[data-tab=me]'); await p.tap('부탁 내역', { in: '#panel .scroll' }); await 모서리(p, '#xinfo .cmseg, #xinfo .otseg', '부탁 내역의 탭'); await p.calm(1200); await p.look();
    }, { 길이: 60000, 전체: true }],
    ['B1350 메뉴', '도감의 탭, 카드의 메뉴, 닉네임 칸의 다른 이름 버튼도 안쪽 모서리가 바깥 모서리와 나란함', async (p) => {
      await openCafe(p); await p.tap('공유', { in: '#panel' }); await p.sees({ css: '#omenu .omi' }); await p.calm(800); await 모서리(p, '#omenu', '카드의 메뉴'); await p.look(); await p.home();
      await p.tap('[data-tab=me]'); await p.tap(/도감/, { in: '#panel' }); await 모서리(p, '.dxtabs', '도감의 탭'); await p.calm(1200); await p.look(); await p.home();
      await settings(p); await p.tap('바꾸기', { in: '#panel' }); await p.sees({ css: '#xinfo .nkre' }); await p.calm(800); same(await p.run('getComputedStyle(document.querySelector("#xinfo .nkre")).borderTopLeftRadius'), '6px', '다른 이름 버튼의 모서리'); await p.look();
    }, { 길이: 60000, 전체: true }],
    ['B1351', '없는 카페 제보에서 이름과 제 칸은 가깝고 다른 칸과는 멀어 어느 칸의 이름인지 보임', async (p) => {
      await p.home(); await p.tap('[data-tab=me]'); await p.tap(/^문의와 제보/, { in: '#panel' }); await p.tap(/^없는 카페 제보/, { in: '#xinfo' }); await p.sees({ css: '#xinfo .cafl' }); await p.calm(1500);
      const r = await p.run(() => { const q = (e) => e.getBoundingClientRect(), L = [...document.querySelectorAll('#xinfo .cafl')]; return { 안: L.map((e) => q(e.children[1]).top - q(e.children[0]).bottom), 사이: L.slice(1).map((e, k) => q(e).top - q(L[k]).bottom), 버튼: q(document.querySelector('#xinfo .two')).top - q(L[L.length - 1]).bottom, 끝: q(document.querySelector('#xinfo .two')).bottom, 화면: innerHeight }; });
      for (const v of r.안) near(v, 6, .6, '이름과 제 칸 사이'); for (const v of r.사이) near(v, 20, .6, '칸과 칸 사이'); near(r.버튼, 30, .6, '버튼 앞'); ok(r.끝 <= r.화면, '보내기 버튼이 화면 밖에 있음'); await p.look();
    }],
  ]);
}

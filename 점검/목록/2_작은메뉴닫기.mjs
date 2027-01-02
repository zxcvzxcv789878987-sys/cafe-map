// B1379 작은 메뉴를 닫으려고 바깥을 누르면 메뉴만 닫히는지. 전에는 그 아래에 있던 것도 같이 눌렸다(2027-01-02 B765에서 찾음)
import { ok, same, openCafe, wait, 사람 } from '../틀/손.mjs';
import { 찜하기 } from './2_뒤로가기.mjs';
const { ME, PAL, SPOT, phone, people } = 사람;
const 탭 = (p) => p.run(() => { const b = [...document.querySelectorAll('#panel .otseg button')].find((x) => x.classList.contains('on') || x.getAttribute('aria-selected') === 'true' || x.getAttribute('aria-pressed') === 'true'); return b ? b.textContent.trim() : '없음'; });
export default function (add) {
  add('작은 메뉴 닫기', { phone: phone(ME, SPOT.강남), seed: (db, now) => people(db, now, ME, PAL) }, [
    ['B1379', '카페 카드의 메뉴를 바깥을 눌러 닫으면 그 아래 것은 눌리지 않고, 다시 누르면 눌림', async (p) => {
      await openCafe(p); await p.drag(188, 440, 188, 60, 160); await p.calm(1200); const 앞 = await 탭(p); ok(앞 !== '없음' && !/매장 정보/.test(앞), '처음 탭이 ' + 앞);
      await p.tap('#panel .oact.omore'); await p.sees({ css: '#omenu .omi' }); await p.tap('매장 정보', { in: '#panel .otseg' }); await p.gone({ css: '#omenu' }); await wait(500); same(await 탭(p), 앞, '메뉴를 닫은 뒤의 탭');
      await p.tap('매장 정보', { in: '#panel .otseg' }); await wait(500); ok(/매장 정보/.test(await 탭(p)), '메뉴가 닫힌 뒤에도 눌리지 않음');
      await p.tap('#panel .oact.omore'); await p.sees({ css: '#omenu .omi' }); await p.tap('#panel .oact.omore'); await p.gone({ css: '#omenu' }); await wait(200); await p.tap(new RegExp('^' + 앞.slice(0, 2)), { in: '#panel .otseg' }); await wait(400); same(await 탭(p), 앞, '같은 버튼으로 닫은 다음의 첫 누름');
    }, { 길이: 50000 }],
    ['B1379', '찜의 종류 메뉴를 바깥을 눌러 닫으면 그 아래 찜한 곳이 열리지 않음', async (p) => {
      await 찜하기(p); await p.tap('[data-tab=want]'); await p.sees({ css: '#panel .mcrow .row' }); await p.calm(900);
      await p.tap('.mckind'); await p.sees({ css: '#mcdd' }); await wait(400); const r = await p.rect('#panel .mcrow .row'); await p.tapAt(r.x + 40, r.y + r.h / 2); await p.gone({ css: '#mcdd' }); await wait(900); ok(await p.has({ css: '#panel .mcrow' }) && !await p.has({ css: '#nsheet' }), '메뉴를 닫았는데 찜한 곳이 열림');
      await p.tapAt(r.x + 40, r.y + r.h / 2); await p.until('!document.querySelector("#panel .mcrow") || !!document.querySelector("#nsheet")', 5000, '메뉴가 닫힌 뒤에도 눌리지 않음');
    }, { 길이: 40000 }],
    ['B1379', '프로필의 메뉴를 뒤로 버튼을 눌러 닫으면 메뉴만 닫히고 프로필은 그대로', async (p) => {
      await p.home(); await p.tap('[data-tab=me]'); await p.tap('전체 랭킹', { in: '#panel' }); await p.tap('누적', { in: '#xinfo' }); await p.tap('보리', { in: '#xinfo' }); await p.calm(900); const 이름 = () => p.run('(document.getElementById("xinfo")||document.body).getAttribute("aria-label")'), a = await 이름();
      await p.tap('더 보기', { in: '#xinfo' }); await p.sees('신고하기', { in: '#xinfo' }); await wait(400); await p.tap('뒤로', { in: '#xinfo' }); await p.until('!document.querySelector("#xinfo .psmenu:not([hidden]):not(.popbye)")', 3000, '메뉴가 닫히지 않음'); await wait(700); same(await 이름(), a, '메뉴를 닫은 뒤의 창');
      await p.tap('뒤로', { in: '#xinfo' }); await wait(900); ok(await 이름() !== a, '메뉴가 닫힌 뒤에도 눌리지 않음');
    }, { 길이: 40000, 전체: true }],
  ]);
}

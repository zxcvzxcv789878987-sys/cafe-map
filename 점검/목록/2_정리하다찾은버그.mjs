// 폰 크기에서는 보이지 않거나 켤 때 자료에 달린 버그. 컴퓨터 화면은 왼쪽 칸에 늘 목록이 있어 p.home()이 끝나지 않으니, 컴퓨터로 보는 줄은 묶음 하나에 한 줄만 둔다.
import { ok, same, wait, alone, spotOf, search, settings, 사람 } from '../틀/손.mjs';
const { ME, PAL, SPOT, phone, people } = 사람, 가족 = (db, now) => people(db, now, ME, PAL);
export default function (add) {
  add('지난 버그: 자료 날짜', { 전체: true, phone: phone(ME), seed: 가족 }, [
    ['B702', '카페 자료를 만든 뒤에 닫은 카페가 지도에서 빠짐', async (p) => {
      await p.calm(3000, 1); const c = (await alone(p, 170, 520, 1))[0], at = await spotOf(p, c.name), n = p.asked('/licgone').length, g = [c.name, Math.round(at[1] * 1e5), Math.round(at[0] * 1e5), '20261220'];
      p.answer('/licgone', () => ({ g: [g] })); await p.go(''); for (let k = 0; k < 200 && p.asked('/licgone').length === n; k++) await wait(50); ok(p.asked('/licgone').length > n, '닫은 카페를 서버에 묻지 않음'); await wait(400); await p.calm(2000, 1);
      await search(p, c.name); ok(!await p.has(c.name, '#panel .hrow'), '닫은 카페가 검색에 나옴: ' + c.name);
    }, { 길이: 40000 }],
  ]);
  add('지난 버그: 홈 화면 위젯', { 전체: true, phone: phone(ME, SPOT.강남, { store: { 'cafemap.shell': 2 } }), seed: 가족 }, [
    ['B300', '위젯 설정에서 노선마다 보일 오는 차를 2대와 3대 가운데 고름', async (p) => {
      await settings(p); await p.tap(/^홈 화면 위젯/, { in: '#panel' }); await p.sees('노선마다 보일 오는 차', { in: '#panel' }); await p.look(); await p.tap('3대', { in: '#panel' });
      same(await p.run(() => { const e = [].find.call(document.querySelectorAll('#panel button'), (x) => x.textContent.trim() === '3대'); return e.classList.contains('on') || e.getAttribute('aria-checked') === 'true' || e.getAttribute('aria-pressed') === 'true' || e.getAttribute('aria-selected') === 'true'; }), true, '고른 표시');
    }],
  ]);
  add('위젯 설정의 확인 버튼', { 전체: true, phone: phone(ME, SPOT.강남, { store: { 'cafemap.shell': 2 } }), seed: 가족 }, [
    ['B998', '위젯 설정의 확인 버튼이 앱의 다른 큰 버튼과 같은 크기', async (p) => {
      await settings(p); await p.tap(/^홈 화면 위젯/, { in: '#panel' }); await p.sees('노선마다 보일 오는 차', { in: '#panel' });
      await p.tap(await p.run(() => document.querySelector('#panel [role=radio][aria-checked=false]').textContent), { in: '#panel' }); await p.sees('확인', { in: '#panel' }); await p.calm();   // 바꿨을 때만 나온다
      same((await p.run(() => { const e = document.querySelector('#panel .wsok .btn'), c = getComputedStyle(e); return [e.offsetHeight, c.fontSize, c.borderTopLeftRadius]; })).join(' '), '48 16px 14px', '확인 버튼의 높이, 글자, 모서리'); await p.look();
    }],
  ]);
  add('지난 버그: 날아가는 동안', { 전체: true, phone: phone(ME), seed: 가족 }, [
    ['B884', '장소를 고르고 지도가 날아가는 동안 마이에 들어가면 마이가 그대로 있음', async (p) => {
      await search(p, '예시빌딩');
      // 컴퓨터가 느릴 때도 날아가는 사이에 누르도록, 장소를 고른 0.3초 뒤에 화면 안에서 마이를 누른다
      await p.run(() => { document.addEventListener('click', () => { setTimeout(() => document.querySelector('[data-tab=me]').click(), 300); }, { once: true, capture: true }); });
      await p.tap(/^예시빌딩/, { in: '#panel', calm: 0 }); await wait(1500); await p.until('!cafeMap.isMoving()', 8000, '지도가 멈추지 않음'); await wait(900); ok(await p.has('콩이', '#panel'), '장소 목록이 마이를 덮음. 판: ' + (await p.text('#panel') || '').slice(0, 60));
    }],
  ]);
  add('지난 버그: 컴퓨터 화면', { 전체: true, phone: { ...phone(ME), phone: 'pc', w: 1280, h: 800 }, seed: 가족 }, [
    ['B883', '컴퓨터에서 검색한 정류장, 역, 주차장의 창이 뜸', async (p) => {
      for (const [말, 줄, 이름] of [['강남역', /정류장 번호/, '정류장'], ['강남역', /^강남역.*신분당/, '역'], ['역삼문화공원 주차장', /^역삼문화공원 제1호/, '주차장']]) { await search(p, 말, 줄); await p.sees({ css: '#nsheet .oshbox' }, { ms: 5000, what: 이름 + ' 창이 뜨지 않음' }); await p.back(); await p.gone({ css: '#nsheet .oshbox' }); }
    }, { 길이: 40000 }],
  ]);
}

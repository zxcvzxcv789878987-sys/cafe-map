// 검색 결과의 차례와 카페 카드. 사용자가 찾았던 버그를 한 줄씩
import { ok, same, near, top, openCafe, search, spotOf, wait, 사람 } from '../틀/손.mjs';
const { ME, PAL, SPOT, phone, people } = 사람;
// 카카오가 줄 장소를 더 넣는다: [이름, 경도, 위도, 갈래]
const more = (p, l) => p.run((l) => { window.__kakaoMore = l.map((x, i) => ({ id: '8000000' + i, place_name: x[0], x: String(x[1]), y: String(x[2]), address_name: '서울 강남구 예시로 ' + (i + 1), road_address_name: '서울 강남구 예시로 ' + (i + 1), category_name: x[3] || '부동산 > 빌딩', category_group_code: '', phone: '', distance: '', place_url: 'https://place.map.kakao.com/8000000' + i })); }, l);
// 검색 결과 줄들의 글
const rows = (p) => p.run(() => [].filter.call(document.querySelectorAll('#panel .row, #panel .hrow'), (e) => e.getBoundingClientRect().height > 4).map((e) => e.innerText.replace(/\s+/g, ' ').trim()));
const find = async (p, w, ms = 1200) => { await search(p, w); await wait(ms); await p.calm(1500); return rows(p); };
// 카드의 점 셋 버튼에서 공유 창까지
const share = async (p) => { await p.tap('공유', { in: '#panel' }); await p.tap('공유', { in: '#omenu' }); await p.sees({ css: '#vsheet' }); };
export default function (add) {
  add('검색 결과', { phone: phone(ME), seed: (db, now) => people(db, now, ME, PAL), 전체: true }, [
    ['B616', '가게 이름으로 찾으면 카페가, 역 이름으로 찾으면 역이 맨 위', async (p) => {
      for (const w of ['스타벅스', '메가커피']) { const l = await find(p, w); ok(l.length && !/승강장|정류장/.test(l[0]), w + '의 첫 줄이 카페가 아님: ' + l[0]); await p.home(); }
      const l = await find(p, '강남역'); ok(/^강남역.*(신분당|2호선)/.test(l[0]), '강남역의 첫 줄이 역이 아님: ' + l[0]);
    }],
    ['A36 B472', '서울역은 역 한 줄만 맨 위에 나옴', async (p) => {
      const l = await find(p, '서울역'); ok(/^서울역.*(호선|KTX|공항)/.test(l[0]), '첫 줄이 서울역이 아님: ' + l[0]); same(l.filter((x) => /기차역/.test(x)).length, 0, '카카오가 준 서울역 줄');
      await p.home(); const t = await find(p, '택시'); ok(t.some((x) => /승강장/.test(x)), '택시를 쳐도 승강장이 없음: ' + t.slice(0, 4).join(' / '));
    }],
    ['B214', '운정을 치면 운정역과 운정중앙역이 사라지지 않음', async (p) => { const l = await find(p, '운정', 3500); ok(l.some((x) => /^운정중앙역/.test(x)), '운정중앙역이 없음: ' + l.slice(0, 5).join(' / ')); ok(l.some((x) => /^운정역/.test(x)), '운정역이 없음: ' + l.slice(0, 5).join(' / ')); }],
    ['B501', '같은 정류장은 한 줄만 나옴', async (p) => { const l = await find(p, '강남역10번출구', 2500); same(l.filter((x) => /22173/.test(x)).length, 1, '정류장 번호 22173인 줄'); }],
    ['B160 B36', '우리 카페는 장소에 또 나오지 않고, 장소는 받은 차례대로', async (p) => {
      const nm = await openCafe(p), at = await spotOf(p, nm); await p.home(); await more(p, [[nm, at[0], at[1], '음식점 > 간식 > 제과,베이커리'], ['예시 상가 멀리', 127.09, 37.52], ['예시 상가 가까이', 127.0277, 37.4980]]);
      const l = await find(p, nm); same(l.filter((x) => x.replace(/\s/g, '').startsWith(nm.replace(/\s/g, '')) && /베이커리/.test(x)).length, 0, '카카오가 준 같은 가게 줄'); await p.home();
      const m = (await find(p, '예시 상가')).filter((x) => /예시 상가/.test(x)); ok(m.length === 2 && /멀리/.test(m[0]), '받은 차례와 다름: ' + m.join(' / '));
    }],
    ['A35', '이름이 그대로인 장소는 카페보다 위에 나옴', async (p) => { await more(p, [['궐리사', 127.0453, 37.1637, '여행 > 관광,명소']]); const l = await find(p, '궐리사', 2500); ok(/^궐리사/.test(l[0]), '첫 줄이 궐리사가 아님: ' + l[0]); }],
    ['A35', '다른 동의 장소를 골라도 둘레 카페가 나오고, 닫으면 핀과 검색어가 없어짐', async (p) => {
      await search(p, '남산서울타워'); await p.tap(/관광,명소/, { in: '#panel' }); await p.calm(2000); await p.sees({ css: '#panel .hrow' }, { ms: 7000, what: '장소 둘레의 카페가 나오지 않음' }); await p.calm(1500); await p.look(); ok(await p.has({ css: '.plpin' }), '장소 핀이 없음'); await p.home(); await p.gone({ css: '.plpin' }, { ms: 2000 }).catch(() => { throw new Fail('닫아도 핀이 남음'); }); same(await p.run('document.getElementById("q").value'), '', '닫은 뒤 검색 칸');
    }],
    ['B609', '택시 승강장 창은 내용만큼만 열리고 지도 버튼과 겹치지 않음', async (p) => { const l = await find(p, '택시'); await p.tap(/승강장/, { in: '#panel' }); await p.calm(3000, 1); await p.sees({ css: '#nsheet .oshbox' }); await p.calm(1500); await p.look(); const b = await p.rect('#nsheet .oshbox'), c = await p.run('[].reduce.call(document.querySelectorAll("#nsheet .oshbox button, #nsheet .oshbox .row"),function(m,e){return Math.max(m,e.getBoundingClientRect().bottom)},0)'); near(812 - c, 0, 60, '맨 아래 버튼 밑의 빈 자리'); ok(b.h < 320, '창이 너무 높음 ' + b.h); }],
  ]);
  // 안드로이드는 폰의 전체 화면을 쓰고 뒤로도 폰이 맡아서, 앱이 직접 키우는 아이폰에서 본다
  add('아이폰의 카페 영상', { phone: { ...phone(ME), phone: 'iphone' }, seed: (db, now) => people(db, now, ME, PAL), 전체: true }, [
    ['B658 B746', '영상 전체 화면이 화면을 꽉 채우고, 돌려도 맞고, 뒤로 한 번에 카드로', async (p) => {
      await openCafe(p); await p.drag(188, 440, 188, 60, 160); await p.tap('SNS', { in: '.otseg' }); await p.tap(/예시 카페 영상/, { in: '#panel', nth: 1 }); await p.sees({ css: '#panel .obyt' }); await p.calm(1500); await p.tap('전체 화면', { in: '#panel' }); await p.calm(1500);
      const box = () => p.run(() => { const e = document.querySelector('.obyt'), r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round).join(); }); same(await box(), '0,0,375,812', '전체 화면의 자리'); await p.size(375, 812); await p.calm(1500); same(await box(), '0,0,812,375', '가로로 돌린 전체 화면의 자리'); await p.size(812, 375); await p.calm(1500); same(await box(), '0,0,375,812', '다시 세로로 돌린 자리');
      await p.back1({ css: '#panel .otseg' }); ok((await box()) !== '0,0,375,812', '뒤로 가도 전체 화면이 남음');
    }],
  ]);
  add('카페 카드', { phone: phone(ME), seed: (db, now) => people(db, now, ME, PAL), 전체: true }, [
    ['B836 B837 B715', '카드를 끝까지 넘기는 동안 탭 줄이 맨 위에 붙어 있고 카드 길이가 그대로', async (p) => {
      await openCafe(p); await p.calm(2000); await p.drag(188, 440, 188, 60, 160); await p.calm(1500);
      const r = await p.run(async () => {
        const s = document.querySelector('#panel .otstick'); let q = s; while (q && !(/auto|scroll/.test(getComputedStyle(q).overflowY) && q.scrollHeight > q.clientHeight + 4)) q = q.parentElement; if (!q) return { why: '넘길 칸이 없음' };
        const h = new Set(), over = [], tops = new Set(); q.scrollTop = 0; await new Promise((f) => setTimeout(f, 60)); const stuck = s.offsetTop;
        for (let y = 0; y <= q.scrollHeight - q.clientHeight; y += 55) { q.scrollTop = y; await new Promise((f) => requestAnimationFrame(() => requestAnimationFrame(f))); h.add(q.scrollHeight); const b = s.querySelector('.otseg').getBoundingClientRect(), top = q.getBoundingClientRect().top; if (b.top < top + 40) { tops.add(Math.round(b.top)); for (const x of [30, 100, 188, 280, 345]) { const e = document.elementFromPoint(x, b.top + b.height / 2); if (e && !s.contains(e)) over.push(e.className + ' ' + (e.innerText || '').slice(0, 12)); } } }
        return { h: [...h], over: [...new Set(over)], tops: [...tops], range: q.scrollHeight - q.clientHeight };
      });
      ok(!r.why, r.why); ok(r.range > 200, '카드가 넘겨지지 않음 ' + r.range); same(r.h.length, 1, '넘기는 동안 카드 길이의 가짓수 ' + r.h.join(',')); ok(!r.over.length, '탭 줄을 덮은 것: ' + r.over.join(', ')); ok(r.tops.length && r.tops.length <= 2, '탭 줄이 맨 위에 붙어 있지 않음 ' + r.tops.join(','));
    }],
    ['B838', '카드 맨 아래 버튼 줄의 아래 여백이 10px', async (p) => { await openCafe(p); near(812 - (await p.rect('#panel .cbar .oact')).b, 10, 3, '버튼 아래 여백'); }],
    ['B143', '카카오맵에서 보기는 앱 안에서 열림', async (p) => { await openCafe(p); await p.tap(/카카오맵 보기/, { in: '#panel' }); await p.calm(1500); same((await p.run('window.__did.open')).length, 0, '새 창을 연 횟수'); ok(await p.has({ css: 'iframe' }), '카카오맵 화면이 없음'); await p.look(); }],
    ['B1052', '카페 카드를 보기만 하면 카카오맵 화면을 받지 않고, 카카오맵 보기를 누르면 받음', async (p) => {
      await openCafe(p); await wait(3200); const 칸 = () => p.run(() => { const f = document.querySelector('#panel .dbody iframe'); return f ? f.getAttribute('src') || '' : '칸이 없음'; }); same(await 칸(), '', '카드를 3초 본 뒤 카카오맵 주소');
      await p.tap(/카카오맵 보기/, { in: '#panel' }); await p.calm(1200); ok(/^https:\/\/place\.map\.kakao\.com\/\d+/.test(await 칸()), '누른 뒤 카카오맵 주소'); ok(await p.run(() => { const f = document.querySelector('#panel .dbody iframe'), r = f.getBoundingClientRect(); return !f.hidden && r.height > 300 && !document.querySelector('#panel .dksk:not([hidden])'); }), '카카오맵 화면이 보이지 않음');
    }],
    ['B779', '카페를 카카오톡으로 공유하면 버튼이 있는 카드로 감', async (p) => { const nm = await openCafe(p); await share(p); await p.tap('카카오톡', { in: '#vsheet' }); await p.until('window.__kakaoSent&&window.__kakaoSent.length', 4000, '카카오톡으로 보내지 않음'); const o = (await p.run('window.__kakaoSent'))[0]; same(o.content.title, nm, '카드의 제목'); ok(o.buttons && o.buttons.length && /[?&]cafe=/.test(o.buttons[0].link.mobileWebUrl), '버튼이나 카페 주소가 없음'); }],
    ['B288', '프로필을 공개하지 않은 사람의 인증을 누르면 안내가 나옴', async (p) => {
      const nm = await openCafe(p); await share(p); await p.tap('링크 복사', { in: '#vsheet' }); await p.until('window.__did.copy.length', 3000, '링크가 복사되지 않음'); const id = (await p.run('window.__did.copy[0]')).split('/c/')[1]; ok(id, '카페 번호를 못 찾음');
      p.world.db.set('v2/seats/' + id + '/astranger0001', { o: 1, c: 'n', t: p.net.clock.now() - 864e5 }); await p.go(''); await openCafe(p, nm); await p.drag(188, 440, 188, 60, 160); await p.tap('1명 인증', { in: '#panel' }); await p.look(); await p.tap(/^사용자/, { in: '#xinfo' }); await p.sees('프로필을 공개하지 않은 사용자예요'); await p.back1({ css: '#panel h1.hcopy' }); p.world.db.set('v2/seats', null);
    }],
  ]);
}

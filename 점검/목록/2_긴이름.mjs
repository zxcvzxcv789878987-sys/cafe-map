// 긴 이름이 "..."으로 잘리지 않고 줄을 바꿔 끝까지 보이는지(B1219). 가장 긴 실제 이름으로 본다
import { ok, same, wait, search, 사람 } from '../틀/손.mjs';
const { ME, SPOT, phone, people } = 사람, seed = (db, now) => people(db, now, ME);
// 일부러 한두 줄로 자르는 자리. 이름을 새로 적는 자리는 여기에 더하지 말고 줄을 바꾸게(white-space: normal) 한다
const 그대로 = ['.chip.rtkc > span:first-of-type', '.trst .s.lv > span', '.mnick b', '.obtx b', '.obtx > span', '#rbar .rbt small', '.nshseg button b', '.subseg.many button b', '.pltag b', '.rtbox .end .n', '.nearpin b', '#ssheet .sslk b', '.bvhd b', '.pvhd b', '.dmwhere', '.dxc .nm', '.rkpc .rkpn', '.xbox.person .psbt b', '.xll .fbi .rs', '#xinfo .frdtop .frdtx b', '.frdtx small.chlast', '.chnw .chnx', '.xpghd h2', '#rttop .ph h2', '.cmntw span', '.fdt', '.fdc.tx:has(.fdn) .fdt', '.fdc.tx:has(.fdn):has(em) .fdt', '.mypl .myplt', '.xlvtxt .xnick'];
// 화면에 보이는 그 자리의 글과, 잘렸는지
const 글 = (p, q) => p.run((q) => { const e = [...document.querySelectorAll(q)].find((x) => x.getClientRects().length); if (!e) return null; const c = getComputedStyle(e), r = document.createRange(); r.selectNodeContents(e); const b = r.getBoundingClientRect(), a = e.getBoundingClientRect(); return { t: e.textContent, cut: c.textOverflow === 'ellipsis' || e.scrollWidth > e.clientWidth + 1 || b.right > a.right + 1.5 || b.right > innerWidth, h: Math.round(a.height), b: Math.round(a.bottom), lh: parseFloat(c.lineHeight) }; }, q);
const 다보임 = async (p, q, t, what) => { const r = await 글(p, q); ok(r, what + ' 자리가 없음'); ok(r.t.includes(t), what + '에 이름이 다 없음: ' + r.t); ok(!r.cut, what + '이 잘림: ' + r.t); return r; };
export default function (add) {
  for (const [nm, w, pc] of [['폰', 360, 0], ['컴퓨터', 1280, 1]]) add('긴 이름: ' + nm, { phone: { ...phone(ME, SPOT.강남), w, ...(pc ? { phone: 'pc', h: 800 } : {}) }, seed }, [['B1219', nm + '에서 정류장, 택시 승강장, 카페의 긴 이름이 카드와 목록에 끝까지 보임', async (p) => {
    const 열기 = async (q, re, css) => { await p.home(); await search(p, q); await p.sees({ css: '#panel .row .name' }, { ms: 9000 }); await wait(500); await p.calm(2000); if (!pc) await p.look(); const r = await 글(p, '#panel .row .name'); await p.tap(re, { in: '#panel', ms: 8000 }); await p.sees({ css }, { ms: 6000 }); await p.calm(3000, 1); return r; };
    let r = await 열기('성남혜은학교.산성역', /성남혜은학교/, '#nsheet .nshhd h2'); ok(r && !r.cut, '검색 줄의 정류장 이름이 잘림'); r = await 다보임(p, '#nsheet .nshhd h2', '산성역자이3단지.', '정류장 카드 제목'); ok(r.h > r.lh * 1.5, '긴 정류장 이름이 한 줄'); ok(await p.run(() => { const h = document.querySelector('#nsheet .nshhd'); let n = h.nextElementSibling; while (n && !n.getClientRects().length) n = n.nextElementSibling; return n && h.querySelector('h2').getBoundingClientRect().bottom <= n.getBoundingClientRect().top + 1; }), '제목이 아래 칸을 덮음'); await p.look();
    r = await 열기('천천동 558', /천천동 558/, '#nsheet .nshhd h2'); r = await 다보임(p, '#nsheet .nshhd h2', '천천동 558-4 택시 승강장', '택시 승강장 제목'); ok(!/경기도|수원시/.test(r.t), '승강장 이름 앞에 시도가 남음: ' + r.t);
    await p.home(); await search(p, '고산지구 서광로'); await p.sees('고산지구 서광로 144 택시승강장', { in: '#panel', ms: 9000, what: '시군구가 아닌 고산지구까지 빠짐' });
    r = await 열기('제주커피박물관 서초', /제주커피박물관/, '#panel .otl h1'); await 다보임(p, '#panel .otl h1', 'Coffee Museum', '카페 카드 제목'); await p.look();
  }, { 길이: 90000, 전체: true }], ...(pc ? [] : [['B1219', '이름을 자르는 자리를 새로 만들지 않음', async (p) => {
    const l = await p.run(() => { const o = []; const go = (L) => { for (const r of L) { if (r.selectorText && r.style && (r.style.textOverflow === 'ellipsis' || +r.style.webkitLineClamp > 0)) o.push(r.selectorText); else if (r.cssRules) go(r.cssRules); } }; for (const s of document.styleSheets) { try { go(s.cssRules); } catch { /* 다른 곳의 모양 파일 */ } } return o; });
    const x = l.filter((q) => !/maplibre|mapbox/.test(q) && !그대로.includes(q)); ok(l.length > 5, '모양 규칙을 못 읽음'); ok(!x.length, '글을 "..."으로 자르는 자리가 새로 생김. 이름이면 줄을 바꾸고, 일부러 자르는 자리면 이 점검의 그대로 목록에 더한다: ' + x.join(' / '));
  }]])]);
}

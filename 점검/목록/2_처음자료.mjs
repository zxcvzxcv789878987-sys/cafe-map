// B1368 처음에 쓰지 않는 자료(지역 경계, 아파트 이름, 시도와 시군구 점선)를 지도가 뜬 뒤에 받는 것
import { ok, same, wait, 사람 } from '../틀/손.mjs';
import { createHash } from 'node:crypto';
const { ME, SPOT, phone, people } = 사람, o = { 전체: true, phone: phone(ME, SPOT.강남), seed: (db, now) => people(db, now, ME), start: async () => {} };
const 켜짐 = (p) => p.until('window.cafeMap&&!document.getElementById("splash")&&document.getElementById("loading").hidden', 20000, '앱이 켜지지 않음');
const 늦은것 = ['regions.js', 'data/apts.js', 'bounds.json'], 자리 = (p) => p.run(() => { cafeMap.jumpTo({ center: [127.0565, 37.4985], zoom: 15.6 }); });
const 아파트 = (p, ms) => p.until(() => cafeMap.getSource('lm-apts') && cafeMap.querySourceFeatures('lm-apts').length > 0, ms || 12000, '아파트 이름이 없음'), 점선 = (p) => p.until(() => cafeMap.querySourceFeatures('off-bnd').length > 0, 12000, '시도, 시군구 점선이 없음');
const 글 = (p) => p.run(() => (document.querySelector('#panel') || {}).innerText || ''), 들기 = (p) => p.cdp('Page.navigate', { url: 'https://cafemap.kr/' });
export default function (add) {
  add('처음 자료', o, [['B1368', '지역 경계와 아파트 이름을 기다리지 않고 지도와 카페가 나오고, 그동안 나온 카페 수가 맞고, 오는 대로 그려짐', async (p) => {
    const 쥔것 = []; for (const f of 늦은것) p.world.files.set(f, async (b) => { await new Promise((r) => 쥔것.push(r)); return b; });
    await 들기(p); await 켜짐(p); await wait(2500); ok(await p.run(() => !window.REGION_SHAPES && !window.APTS), '붙들어 둔 자료가 벌써 옴'); await 자리(p); await wait(1500);
    const 칩 = await p.run(() => document.querySelector('#chips [data-act=region]').innerText.trim()); ok(!/동$/.test(칩) || 칩 === '역삼동' || 칩 === '도곡동', '경계가 오기 전에 잡힌 동이 틀림 ' + 칩); await p.tap('#chips [data-act=filter]'); await p.calm(2500); const 수 = async () => ((await 글(p)).match(/\d[\d,]*/g) || []).join(' '), 앞 = await 수(); ok(앞.length > 2, '필터 창에 카페 수가 없음 ' + 앞);
    for (const f of 늦은것) p.world.files.delete(f); 쥔것.forEach((f) => f()); await p.until(() => !!window.REGION_SHAPES && !!window.APTS, 15000, '경계와 아파트 이름을 받지 않음'); await 아파트(p); await 점선(p); await p.calm(2500);
    await p.until(() => /동$/.test(document.querySelector('#chips [data-act=region]').innerText.trim()), 6000, '경계가 왔는데 내가 있는 동이 잡히지 않음');
    same(await 수(), 앞, '경계가 온 뒤의 카페 수'); await p.home();
    await p.run(() => cafeMap.jumpTo({ center: [127.03, 37.5], zoom: 8.2 })); await p.until(() => cafeMap.loaded(), 9000, '지도를 못 그림'); ok(await p.run(() => window.cafeTest ? true : !!cafeMap.getSource('off-bnd')), '점선 자리 없음'); await p.look();
  }, { 길이: 60000 }]]);
  add('처음 자료: 못 받을 때', o, [['B1368 못 받음', '지역 경계와 아파트 이름을 못 받아도 앱이 켜지고, 인터넷이 돌아오면 그려짐', async (p) => {
    for (const f of 늦은것) p.world.files.set(f, () => ({ __code: 503 })); await 들기(p); await 켜짐(p); await wait(3500); ok(await p.run(() => !window.REGION_SHAPES), '막은 자료가 옴'); await 자리(p);
    for (const f of 늦은것) p.world.files.delete(f); await p.run('dispatchEvent(new Event("online"))'); await p.until(() => !!window.REGION_SHAPES, 20000, '경계를 다시 받지 않음'); await 아파트(p, 20000); await 점선(p); p.errs.length = 0;
  }, { 길이: 70000 }]]);
  add('처음 자료: 원본과 짝', { 전체: true, phone: phone(ME, SPOT.강남), seed: (db, now) => people(db, now, ME) }, [['B1368 원본과 짝', '앱이 읽는 카페, 지하철, 아파트 자료가 지금 원본(cafes.js, landmarks.js)으로 만든 것임', async (p) => {
    const 값 = async (f) => { const t = (await p.net.file(f)).toString('utf8'); return createHash('sha1').update(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)).digest('hex').slice(0, 12); }, 적힌 = JSON.parse((await p.net.file('data/from.json')).toString('utf8'));
    for (const f of ['cafes.js', 'landmarks.js']) same(적힌[f], await 값(f), f + '를 고친 뒤 "데이터 만들기/first_data.js"를 다시 돌리지 않음');
  }]]);
}

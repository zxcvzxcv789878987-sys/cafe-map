# 앱의 경계(법정동 legal/, 시군구와 시도 regions.js)가 공식 주소 찾기와 같은 답을 내는지 센다(2026-12-02).
# 점: 전국 무작위 점(땅 위) N개와 카페 자리 N개. 점마다 브이월드 getAddress(지번)의 법정동 코드와
#  앱 경계로 찾은 시도, 시군구, 법정동을 견준다. 틀린 점은 작업/경계대조.json에 남긴다.
# 사용법: python -X utf8 check_bounds_official.py [N=1000]
import sys, os, json, time, random, urllib.request, urllib.parse, concurrent.futures as cf
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '작업', 'pylib'))
import shapely
from shapely.geometry import Polygon

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
from build_legal import SIDO_CODE
DOMAIN = 'zxcvzxcv789878987-sys.github.io'
KEY = next(open(p).read().strip() for p in (os.path.join(ROOT, 'vworld_key.txt'), os.path.join(ROOT.split(os.sep + '.claude' + os.sep)[0], 'vworld_key.txt')) if os.path.exists(p))


def js(p):
    s = open(p, encoding='utf-8').read()
    return json.loads(s[s.index('{'):s.rindex('}') + 1])


def rings(flat_list):
    out = []
    for f in flat_list:
        x = y = 0
        pts = []
        for i in range(0, len(f), 2):
            x += f[i]; y += f[i + 1]
            pts.append((x / 1e5, y / 1e5))
        if len(pts) >= 3:
            out.append(Polygon(pts).buffer(0))
    return out


class EvenOdd:
    """고리마다 다각형을 만들고, 점을 품은 고리 수가 홀수인 것을 그 구역으로 본다(구멍 처리)."""
    def __init__(self):
        self.polys, self.owner = [], []

    def add(self, owner, rs):
        for r in rs:
            self.polys.append(r); self.owner.append(owner)

    def build(self):
        self.tree = shapely.STRtree(self.polys)

    def find(self, pt):
        cnt = {}
        for g in self.tree.query(pt, predicate='intersects'):
            o = self.owner[int(g)]
            cnt[o] = cnt.get(o, 0) + 1
        hit = [o for o, c in cnt.items() if c % 2 == 1]
        return hit


def main(n):
    L = js(os.path.join(ROOT, 'legal.js'))
    names = L['n'].split('|')
    code_of_g = dict(enumerate(L['gc']))
    dong = EvenOdd()
    for gc in L['gc']:
        F = json.load(open(os.path.join(ROOT, 'legal', gc + '.json'), encoding='utf-8'))
        for k, rr in zip(F['i'], F['r']):
            if L['up'][k] == -1:
                dong.add(k, rings(rr))
    dong.build()
    R = js(os.path.join(ROOT, 'regions.js'))
    sido_names = [k for k in R if ' ' not in k]
    sido, sgg = EvenOdd(), EvenOdd()
    for k, v in R.items():
        (sido if ' ' not in k else sgg).add(k, rings(v['r']))
    sido.build(); sgg.build()
    g_of_code = {c: L['g'][i] for i, c in enumerate(L['gc'])}
    rnd = random.Random(1)
    pts = []
    while len(pts) < n:
        p = shapely.Point(rnd.uniform(124.6, 131.0), rnd.uniform(33.1, 38.65))
        if dong.find(p):
            pts.append(('무작위', p.x, p.y))
    C = js(os.path.join(ROOT, 'cafes.js'))
    for i in rnd.sample(range(len(C['lng'])), n):
        pts.append(('카페', C['lng'][i] / 1e5, C['lat'][i] / 1e5))

    def ask(t):
        q = dict(service='address', request='getAddress', point='%f,%f' % (t[1], t[2]), type='parcel', key=KEY, domain=DOMAIN, format='json')
        for n_try in range(4):
            time.sleep(0.15 if n_try == 0 else 10 * n_try)   # 빨리 물으면 브이월드가 연결을 끊는다(2026-12-02)
            try:
                r = json.loads(urllib.request.urlopen('https://api.vworld.kr/req/address?' + urllib.parse.urlencode(q), timeout=30).read().decode('utf-8'))['response']
                return t, (r['result'][0]['structure'] if r.get('status') == 'OK' else None)
            except Exception:
                pass
        return t, None
    stat = {k: [0, 0] for k in ('시도', '시군구', '법정동')}
    bad, none = [], 0
    with cf.ThreadPoolExecutor(1) as ex:
        for t, s in ex.map(ask, pts):
            if not s or not s.get('level4LC'):
                none += 1
                continue
            p = shapely.Point(t[1], t[2])
            lc = s['level4LC']
            want_sido = SIDO_CODE.get(lc[:2], '?')
            want_sgg = g_of_code.get(lc[:5], '?' + lc[:5])
            want_dong = want_sgg + ' ' + s.get('level4L', '')
            got_sido = sido.find(p)
            got_sgg = sgg.find(p)
            got_dong = [L['g'][L['gi'][k]] + ' ' + names[k] for k in dong.find(p)]
            for what, want, got in (('시도', want_sido, got_sido), ('시군구', want_sgg, got_sgg), ('법정동', want_dong, got_dong)):
                ok = want in got
                stat[what][0 if ok else 1] += 1
                if not ok:
                    bad.append({'종류': t[0], '대상': what, '점': [round(t[1], 6), round(t[2], 6)], '공식': want, '앱': got, '주소': s.get('level1', '') + ' ' + s.get('level2', '') + ' ' + s.get('level4L', '')})
    for k, (o, x) in stat.items():
        print('%s 맞음 %d 틀림 %d (%.2f%%)' % (k, o, x, 100 * o / max(1, o + x)))
    print('주소 찾기가 답하지 않은 점', none)
    json.dump(bad, open(os.path.join(HERE, '작업', '경계대조.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    for b in bad[:40]:
        print(b['종류'], b['대상'], b['점'], '공식', b['공식'], '앱', b['앱'])


if __name__ == '__main__':
    main(int(sys.argv[1]) if len(sys.argv) > 1 else 1000)

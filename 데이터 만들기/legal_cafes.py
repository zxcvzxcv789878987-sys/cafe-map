# 카페마다 법정동(법정 읍면동)을 붙인다. 새 동네 지도와 새 동네 보너스가 법정동으로 센다(사용자 2026-11-27).
# 자료: 국토교통부 브이월드 법정구역정보(build_legal.py와 같은 zip이나 API 폴더). 카페의 공공데이터 좌표(건물 점)가 어느 법정동 경계 안에 있는지 본다.
# cafes.js(와 있으면 cafes.local.js)에 두 칸을 더한다.
#   ldk: 법정동 이름표 목록("경기 수원시 장안구 이목동", legal.js의 시군구 이름과 같은 꼴)
#   ld:  카페마다 ldk 안의 번호
# 사용법: python -X utf8 legal_cafes.py <AL_D001_..._YYYYMMDD.zip 또는 vworld_api_해시 폴더> <cafes.js> [cafes.local.js]
#  legal.js를 만든 것과 같은 자료를 써야 동 이름이 맞는다(refresh.py가 legal.js의 src로 고른다).
import sys, os, json, math, zipfile, tempfile
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '작업', 'pylib'))   # shapely, pyshp, numpy(갱신 프로그램이 -I로 돌려서 PYTHONPATH를 못 쓴다)
import numpy as np
import shapely
from shapely.geometry import shape
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_legal import Source, DROP_EMD, SIDO_SHORT, A, E2, EP2, M0, E1, K0, FE, FN, LON0


def to_lonlat_np(xy):
    """build_legal.to_lonlat과 같은 계산을 배열로(경계 좌표가 많아서)."""
    x, y = xy[:, 0], xy[:, 1]
    m = M0 + (y - FN) / K0
    mu = m / (A * (1 - E2 / 4 - 3 * E2 * E2 / 64 - 5 * E2 ** 3 / 256))
    p1 = (mu + (3 * E1 / 2 - 27 * E1 ** 3 / 32) * np.sin(2 * mu) + (21 * E1 * E1 / 16 - 55 * E1 ** 4 / 32) * np.sin(4 * mu)
          + (151 * E1 ** 3 / 96) * np.sin(6 * mu) + (1097 * E1 ** 4 / 512) * np.sin(8 * mu))
    s, c, t = np.sin(p1), np.cos(p1), np.tan(p1)
    c1, t1 = EP2 * c * c, t * t
    n1 = A / np.sqrt(1 - E2 * s * s)
    r1 = A * (1 - E2) / (1 - E2 * s * s) ** 1.5
    d = (x - FE) / (n1 * K0)
    lat = p1 - (n1 * t / r1) * (d * d / 2 - (5 + 3 * t1 + 10 * c1 - 4 * c1 * c1 - 9 * EP2) * d ** 4 / 24
                                + (61 + 90 * t1 + 298 * c1 + 45 * t1 * t1 - 252 * EP2 - 3 * c1 * c1) * d ** 6 / 720)
    lon = LON0 + (d - (1 + 2 * t1 + c1) * d ** 3 / 6 + (5 - 2 * c1 + 28 * t1 - 3 * c1 * c1 + 8 * EP2 + 24 * t1 * t1) * d ** 5 / 120) / c
    return np.column_stack([np.degrees(lon), np.degrees(lat)])


def load(path):
    s = open(path, encoding='utf-8').read()
    return json.loads(s[s.index('{'):s.rindex('}') + 1])


def save(path, d):
    with open(path, 'w', encoding='utf-8') as o:
        o.write('window.CAFES=')
        json.dump(d, o, ensure_ascii=False, separators=(',', ':'))
        o.write(';')


def main(src, cafes, local=None):
    S = Source(src)
    sig = S.sig()
    keys, polys, codes = [], [], []
    for code, name, g in S.feats('EMD'):
        if code in DROP_EMD:   # 두 번 든 법정동(build_legal.py 참고)
            continue
        if g.is_empty:
            continue
        if not g.is_valid:
            g = g.buffer(0)
        g = shapely.transform(g.simplify(3, preserve_topology=True), to_lonlat_np)
        keys.append(sig.get(code[:5], '') + ' ' + name)
        polys.append(g)
        codes.append(code)
    tree = shapely.STRtree(polys)
    D = load(cafes)
    lon = np.array(D['lng'], dtype=float) / 1e5
    lat = np.array(D['lat'], dtype=float) / 1e5
    pts = shapely.points(lon, lat)
    hit = np.full(len(pts), -1, dtype=np.int64)
    pi, gi = tree.query(pts, predicate='intersects')
    hit[pi] = gi                      # 경계 위에 걸친 점은 둘 중 하나(나중 것)
    miss = np.where(hit < 0)[0]
    if len(miss):                     # 바다 위나 경계 밖에 찍힌 점은 가장 가까운 동
        mi, mg = tree.query_nearest(pts[miss], return_distance=False)
        hit[miss[mi]] = mg
    # 시군구 경계 바로 위의 카페(2026-12-02, 대구 팔달로처럼 경계가 도로 가운데인 곳): 점이 주소의 시군구와 다른 동에 들었는데
    #  주소의 시군구 동이 30m 안에 있으면 그 동으로 한다. 브이월드 주소 찾기와 맞대 보니 이런 7곳은 모두 주소 쪽이 맞았다.
    sgg_names = [(SIDO_SHORT.get(D['sido'][g[1]], D['sido'][g[1]]), g[0]) for g in D['sgg']]
    def addr_pre(i):
        sd, sg = sgg_names[D['dong'][D['dongOf'][i]][1]]
        return '세종 세종특별자치시' if sd == '세종' else sd + ' ' + sg
    pre = [k.rsplit(' ', 1)[0] for k in keys]
    fixed = 0
    for i in range(len(hit)):
        ap = addr_pre(i)
        if pre[hit[i]] == ap:
            continue
        near = [int(g) for g in tree.query(pts[i].buffer(0.0003), predicate='intersects') if pre[int(g)] == ap]
        if near:
            hit[i] = min(near, key=lambda g: polys[g].distance(pts[i]))
            fixed += 1
    print('주소 시군구 쪽으로 옮긴 경계 위 카페', fixed)
    # 경계 가까운 카페는 공식 주소 찾기(지번)의 법정동을 따른다(2026-12-03, addr_dong.py가 물어 둔 저장본).
    #  경계 파일과 지적도가 어긋나는 곳이 있어서다(제천 수도사니아: 경계로는 화산동, 주소는 남천동). 그 동이 50m 안에 있을 때만 쓴다.
    ap = os.path.join(os.path.dirname(os.path.abspath(__file__)), '작업', 'addr_dong.json')
    if os.path.exists(ap):
        ad = json.load(open(ap, encoding='utf-8'))
        by_code = {c: n for n, c in enumerate(codes)}
        moved = 0
        for i in range(len(hit)):
            c = ad.get('%d,%d' % (D['lng'][i], D['lat'][i]), '')[:8]
            g = by_code.get(c)
            if g is None or g == hit[i]:
                continue
            if polys[g].distance(pts[i]) <= 50 / 111000:
                hit[i] = g
                moved += 1
        print('주소 찾기의 법정동으로 옮긴 카페', moved)
    used = sorted(set(int(h) for h in hit))
    ix = {h: n for n, h in enumerate(used)}
    ldk = [keys[h] for h in used]
    ld = [ix[int(h)] for h in hit]
    for path in [cafes] + ([local] if local and os.path.exists(local) else []):
        d = D if path == cafes else load(path)
        if len(d['name']) != len(ld):
            print('건너뜀(카페 수가 다름)', path)
            continue
        d['ldk'], d['ld'] = ldk, ld
        save(path, d)
        print('저장', path, '법정동', len(ldk), '경계 밖이라 가까운 동으로', len(miss))


if __name__ == '__main__':
    main(*sys.argv[1:4])

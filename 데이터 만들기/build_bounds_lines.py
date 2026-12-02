# 일반 지도에 늘 보이는 시도, 시군구 점선을 공식 경계로 만든다(2026-12-02). 결과: 카페지도/bounds.json
# 까닭: 예전 점선은 바탕 지도(오픈스트리트맵) 것이라 공식 경계에서 시군구 선은 최대 815m, 시도 선은 최대 2km 벗어나 있었다
#  (check_basemap_bounds.py로 잼). 시군구 경계와 같은 자료(국토교통부 법정동 경계, legal/)로 선을 다시 만든다.
# 선은 이웃끼리 맞닿은 안쪽 경계만 둔다(해안선은 바다 색으로 보이니 빼고), 같은 선을 두 번 그리지 않는다.
#  (처음에는 그린 선을 쌓아 빼는 방식이었는데 37분 걸린 끝에 도형 계산 오류로 멈춰서, 이웃 둘씩 맞대는 방식으로 바꿈)
#  s: 시도 경계, g: 시군구 경계(시도 경계와 겹치는 부분은 뺌). 시군구는 바탕 지도처럼 시, 군, 자치구까지(일반구는 없음).
# 사용법: python -X utf8 build_bounds_lines.py   (build_sgg_from_legal.py 다음에 돌린다)
import os, sys, json, collections
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '작업', 'pylib'))
import shapely
from shapely.ops import unary_union, linemerge
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_sgg_from_legal import load_js, rings_to_geom, GAP

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NEAR = 0.0002      # 이만큼(약 20m) 안의 선은 같은 선으로 본다
TOL = 0.0001       # 선을 펴는 정도(약 10m)
MIN_LEN = 0.002    # 이보다 짧은 조각(약 200m)은 버린다(겹친 선을 빼고 남은 부스러기)


def lines_of(geom):
    if geom.is_empty:
        return []
    if geom.geom_type == 'LineString':
        return [geom]
    if geom.geom_type in ('MultiLineString', 'GeometryCollection'):
        return [g for g in geom.geoms if g.geom_type == 'LineString']
    return []


def flat_lines(g):
    if g.is_empty:
        return []
    if g.geom_type == 'LineString':
        return [g]
    if hasattr(g, 'geoms'):
        return [x for p in g.geoms for x in flat_lines(p)]
    return []


def internal(regs, group=None):
    """이웃한 두 구역이 맞닿은 선만, 한 번씩(앞 구역의 경계 가운데 뒤 구역 가까이 있는 부분). 해안선은 이웃이 없어 저절로 빠진다.
    group이 있으면 같은 무리끼리만(시군구 선에서 시도 경계를 빼려고)."""
    regs = [shapely.make_valid(r.simplify(0.00005)) for r in regs]
    near = [r.buffer(NEAR) for r in regs]
    tree = shapely.STRtree(regs)
    out = []
    for i, a in enumerate(regs):
        for j in tree.query(near[i]):
            j = int(j)
            if j <= i or (group and group[i] != group[j]):
                continue
            try:
                seg = a.boundary.intersection(near[j])
            except Exception:
                continue
            out += flat_lines(seg)
    merged = linemerge(out) if out else None
    res = []
    for l in flat_lines(merged) if merged is not None else []:
        l = l.simplify(TOL)
        if l.length >= MIN_LEN:
            res.append(l)
    return res


def enc(lines):
    out = []
    for l in lines:
        flat, px, py = [], 0, 0
        for x, y in l.coords:
            ix, iy = round(x * 1e5), round(y * 1e5)
            if flat and ix == px and iy == py:
                continue
            flat += [ix - px, iy - py]
            px, py = ix, iy
        if len(flat) >= 4:
            out.append(flat)
    return out


def main():
    G = load_js(os.path.join(ROOT, 'legal.js'), 'window.LEGAL=')
    by_sgg = {}
    for gi, name in enumerate(G['g']):
        f = os.path.join(ROOT, 'legal', str(G['gc'][gi]) + '.json')
        L = json.load(open(f, encoding='utf-8'))
        gs = [rings_to_geom(rr) for rr in L['r']]
        gs = [g for g in gs if g is not None and not g.is_empty]
        by_sgg[name] = unary_union(gs).buffer(GAP).buffer(-GAP)
    # 시, 군, 자치구: 일반구(수원시 장안구)는 시(수원시)로 묶는다
    lv6 = collections.defaultdict(list)
    sido = collections.defaultdict(list)
    for name, g in by_sgg.items():
        t = name.split(' ')
        lv6[' '.join(t[:2])].append(g)
        sido[t[0]].append(g)
    lv6_names = list(lv6)
    lv6 = [unary_union(lv6[k]).buffer(GAP).buffer(-GAP) for k in lv6_names]
    sido = [unary_union(v).buffer(GAP).buffer(-GAP) for v in sido.values()]
    print("구역 준비 끝", len(lv6), len(sido), flush=True)
    s_lines = internal(sido)
    print("시도 선 끝", flush=True)
    g_lines = internal(lv6, [k.split(' ')[0] for k in lv6_names])
    body = json.dumps({'src': G.get('src'), 's': enc(s_lines), 'g': enc(g_lines)}, separators=(',', ':'))
    open(os.path.join(ROOT, 'bounds.json'), 'w', encoding='utf-8').write(body)
    print('시도 선', len(s_lines), '시군구 선', len(g_lines), '크기', len(body) // 1024, 'KB')


if __name__ == '__main__':
    main()

# 구(시군구)와 시 경계를 법정동 경계(legal.js, legal/<시군구코드>.json)를 합쳐 다시 만든다(2026-12-02).
#
# 까닭: regions.js의 구 경계는 행정안전부 행정동 경계를 합친 뒤 선을 70m까지 곧게 편 것이라, 시군구 경계 근처에서
#  옆 동네의 법정동과 겹쳤다(수원 영통구 경계가 용인 기흥구 영덕동의 흥덕1로 카페까지 넘어옴, 사용자 사진).
#  동 경계와 같은 자료(국토교통부 법정동)로 구 경계를 만들면 두 선이 같은 길을 따라가 겹치지 않는다.
# 시도 경계도 같은 법정동 경계를 합쳐 만든다(2026-12-02). 예전 통계청 시도 경계는 굵게 편 탓에 김제, 남해안 등에
#  어느 시도에도 들지 않는 틈이 있었다(공식 주소 찾기와 대조해 찾음).
#
# 사용법: python -X utf8 build_sgg_from_legal.py   (카페지도 폴더의 legal.js, legal/, regions.js를 읽고 regions.js를 고친다)
#  build_shapes.py로 regions.js를 새로 만들었으면 이 스크립트를 이어서 돌린다.
import json, os, sys, collections
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '작업', 'pylib'))   # 갱신 프로그램이 -I로 돌려서 PYTHONPATH를 못 쓴다
import shapely
from shapely.geometry import Polygon
from shapely.ops import unary_union

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TOL = 0.0002        # 합친 뒤 선을 펴는 정도(약 20m). 10m는 압축해도 0.9MB, 30m는 겹침이 다시 보일 수 있어 20m(압축 0.7MB).
GAP = 0.00004       # 동끼리 따로 편 선 사이의 틈(수 m)을 메우는 폭
MIN_PART = 4e-6     # 이보다 작은 섬과 구멍은 버린다(도 단위 넓이, 약 0.05km2)


def load_js(path, prefix):
    s = open(path, encoding='utf-8').read()
    return json.loads(s[s.index('{'):s.rindex('}') + 1])


def rings_to_geom(flat_rings):
    """법정동 한 곳의 고리들(바깥 고리 다음에 그 구멍들이 이어 나옴)을 도형으로 되살린다."""
    geom = None
    for fl in flat_rings:
        pts, x, y = [], 0, 0
        for k in range(0, len(fl), 2):
            x += fl[k]; y += fl[k + 1]
            pts.append((x / 1e5, y / 1e5))
        if len(pts) < 4:
            continue
        p = Polygon(pts).buffer(0)
        if p.is_empty:
            continue
        if geom is not None and geom.contains(p.representative_point()) and geom.buffer(1e-7).contains(p):
            geom = geom.difference(p)       # 앞 고리 안에 든 고리는 구멍
        else:
            geom = p if geom is None else geom.union(p)
    return geom


def encode(geom):
    geom = geom.buffer(GAP).buffer(-GAP).simplify(TOL, preserve_topology=True)
    parts = list(geom.geoms) if geom.geom_type == 'MultiPolygon' else [geom]
    parts = [p for p in parts if p.geom_type == 'Polygon' and not p.is_empty]
    if not parts:
        return None
    big = max(p.area for p in parts)
    parts = [p for p in parts if p.area >= MIN_PART or p.area >= big * 0.2]
    rings = []
    for p in parts:
        for ring in [p.exterior] + [h for h in p.interiors if Polygon(h).area >= MIN_PART]:
            flat, px, py = [], 0, 0
            for x, y in ring.coords:
                ix, iy = round(x * 1e5), round(y * 1e5)
                if flat and ix == px and iy == py:
                    continue
                flat += [ix - px, iy - py]
                px, py = ix, iy
            rings.append(flat)
    main = max(parts, key=lambda p: p.area)
    try:
        c = shapely.maximum_inscribed_circle(main)
        lx, ly = c.coords[0]
    except Exception:
        q = main.representative_point(); lx, ly = q.x, q.y
    return {'p': [round(lx * 1e5), round(ly * 1e5)], 'r': rings}


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    G = load_js(os.path.join(ROOT, 'legal.js'), 'window.LEGAL=')
    R = load_js(os.path.join(ROOT, 'regions.js'), 'window.REGION_SHAPES=')
    groups, codes = G['g'], G['gc']
    by_sgg, by_city, by_sido, miss = {}, collections.defaultdict(list), collections.defaultdict(list), []
    for gi, name in enumerate(groups):
        code = codes[gi]
        f = os.path.join(ROOT, 'legal', str(code) + '.json')
        if not code or not os.path.exists(f):
            miss.append(name); continue
        L = json.load(open(f, encoding='utf-8'))
        if L.get('src') != G.get('src'):
            miss.append(name + '(자료 날짜 다름)'); continue
        geoms = [rings_to_geom(rr) for rr in L['r']]
        geoms = [g for g in geoms if g is not None and not g.is_empty]
        if not geoms:
            miss.append(name); continue
        g = unary_union(geoms)
        by_sgg[name] = g
        t = name.split(' ')
        by_sido[t[0]].append(g)
        if len(t) >= 3:
            by_city[t[0] + ' ' + t[1]].append(g)
    stat = collections.Counter()
    for name, g in by_sgg.items():
        e = encode(g)
        if e:
            stat['바꿈' if name in R else '새로'] += 1
            R[name] = e
    for name, gs in by_city.items():
        e = encode(unary_union(gs))
        if e:
            stat['시 바꿈' if name in R else '시 새로'] += 1
            R[name] = e
    for name, gs in by_sido.items():
        e = encode(unary_union(gs))
        if e:
            stat['시도 바꿈' if name in R else '시도 새로'] += 1
            R[name] = e
    out = os.path.join(ROOT, 'regions.js')
    body = 'window.REGION_SHAPES=' + json.dumps(R, ensure_ascii=False, separators=(',', ':')) + ';'
    open(out, 'w', encoding='utf-8').write(body)
    print(dict(stat), '못 만든 곳', miss[:20], len(miss), '크기', len(body.encode('utf-8')) // 1024, 'KB')


if __name__ == '__main__':
    main()

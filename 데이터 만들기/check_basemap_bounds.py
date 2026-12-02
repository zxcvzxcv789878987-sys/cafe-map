# 일반 지도에 늘 보이는 시도, 시군구 선(바탕 지도 openfreemap, 오픈스트리트맵 자료)이 공식 경계에서 얼마나 벗어나는지 잰다(2026-12-02).
# 바탕 지도 타일(z12)의 boundary 층에서 admin_level 4(시도), 6(시군구) 선을 꺼내 100m마다 점을 찍고,
#  공식 경계(regions.js: 시군구는 국토교통부 법정동 경계를 합친 것)의 가장 가까운 선까지 거리를 잰다.
# 사용법: python -X utf8 check_basemap_bounds.py
import sys, os, json, math, gzip, urllib.request, concurrent.futures as cf
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '작업', 'pylib'))
import shapely
from shapely.geometry import Polygon, LineString, Point

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
TILES = 'https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/{z}/{x}/{y}.pbf'
Z = 12


def varint(b, i):
    r = s = 0
    while True:
        c = b[i]; i += 1
        r |= (c & 0x7f) << s; s += 7
        if c < 0x80:
            return r, i


def fields(b):
    i = 0
    while i < len(b):
        k, i = varint(b, i)
        f, w = k >> 3, k & 7
        if w == 0:
            v, i = varint(b, i)
        elif w == 2:
            n, i = varint(b, i); v = b[i:i + n]; i += n
        elif w == 5:
            v = b[i:i + 4]; i += 4
        elif w == 1:
            v = b[i:i + 8]; i += 8
        else:
            raise ValueError(w)
        yield f, v


def packed(b):
    out, i = [], 0
    while i < len(b):
        v, i = varint(b, i); out.append(v)
    return out


def zz(n):
    return (n >> 1) ^ -(n & 1)


def boundary_lines(data, x, y):
    out = []
    for f, layer in fields(data):
        if f != 3:
            continue
        name, feats, keys, vals, ext = None, [], [], [], 4096
        for g, v in fields(layer):
            if g == 1: name = v.decode()
            elif g == 2: feats.append(v)
            elif g == 3: keys.append(v.decode())
            elif g == 4:
                val = None
                for h, w in fields(v):
                    val = w.decode() if h == 1 else (zz(w) if h == 6 else w) if isinstance(w, int) else w
                vals.append(val)
            elif g == 5: ext = v
        if name != 'boundary':
            continue
        for ft in feats:
            tags, geom = {}, []
            for g, v in fields(ft):
                if g == 2:
                    t = packed(v); tags = {keys[t[k]]: vals[t[k + 1]] for k in range(0, len(t), 2)}
                elif g == 4:
                    geom = packed(v)
            lv = tags.get('admin_level')
            if lv not in (4, 6) or tags.get('maritime') == 1:
                continue
            i, cx, cy, line = 0, 0, 0, []
            while i < len(geom):
                cmd, cnt = geom[i] & 7, geom[i] >> 3; i += 1
                for _ in range(cnt):
                    if cmd in (1, 2):
                        cx += zz(geom[i]); cy += zz(geom[i + 1]); i += 2
                        if cmd == 1 and len(line) > 1:
                            out.append((lv, line)); line = []
                        if cmd == 1:
                            line = []
                        n = 2 ** Z
                        lon = (x + cx / ext) / n * 360 - 180
                        lat = math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * (y + cy / ext) / n))))
                        line.append((lon, lat))
            if len(line) > 1:
                out.append((lv, line))
    return out


def js(p):
    s = open(p, encoding='utf-8').read()
    return json.loads(s[s.index('{'):s.rindex('}') + 1])


def rings(flat_list):
    out = []
    for f in flat_list:
        x = y = 0; pts = []
        for i in range(0, len(f), 2):
            x += f[i]; y += f[i + 1]; pts.append((x / 1e5, y / 1e5))
        if len(pts) >= 3:
            out.append(LineString(pts + [pts[0]]))
    return out


def main():
    R = js(os.path.join(ROOT, 'regions.js'))
    sido_l, sgg_l = [], []
    for k, v in R.items():
        (sido_l if ' ' not in k else sgg_l).extend(rings(v['r']))
    # 시도 경계는 시군구 경계 위에 있으니(바다 쪽 해안선 제외) 시도 선은 시군구 선과도 견준다
    tree_sgg = shapely.STRtree(sgg_l)
    land = shapely.union_all([Polygon(l.coords) .buffer(0) for l in sido_l])
    n = 2 ** Z
    def tx(lon): return int((lon + 180) / 360 * n)
    def ty(lat): return int((1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n)
    jobs = [(x, y) for x in range(tx(124.5), tx(131.0) + 1) for y in range(ty(38.7), ty(33.0) + 1)]
    lb = land.buffer(0.05)
    def tile_box(x, y):
        def lo(xx): return xx / n * 360 - 180
        def la(yy): return math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * yy / n))))
        return shapely.box(lo(x), la(y + 1), lo(x + 1), la(y))
    jobs = [j for j in jobs if lb.intersects(tile_box(*j))]
    print('타일', len(jobs))
    def get(j):
        for _ in range(3):
            try:
                b = urllib.request.urlopen(urllib.request.Request(TILES.format(z=Z, x=j[0], y=j[1]), headers={'User-Agent': 'cafe-map-check'}), timeout=60).read()
                if b[:2] == b'\x1f\x8b':
                    b = gzip.decompress(b)
                return j, boundary_lines(b, *j)
            except Exception as e:
                err = e
        return j, None
    dist = {4: [], 6: []}
    far = {4: [], 6: []}
    fail = 0
    with cf.ThreadPoolExecutor(8) as ex:
        for j, lines in ex.map(get, jobs):
            if lines is None:
                fail += 1; continue
            for lv, line in lines:
                ls = LineString(line)
                L = ls.length
                k = max(1, int(L / 0.001))     # 약 100m마다
                for t in range(k + 1):
                    p = ls.interpolate(t / k, normalized=True)
                    if not land.contains(p):    # 바다 위 선(나라 바깥 경계 등)은 빼고
                        continue
                    g = tree_sgg.nearest(p)
                    d = sgg_l[int(g)].distance(p) * 111000 * math.cos(math.radians(p.y)) ** 0.5
                    dist[lv].append(d)
                    if d > 300:
                        far[lv].append((round(d), round(p.x, 5), round(p.y, 5)))
    print('받지 못한 타일', fail)
    for lv, nm in ((4, '시도 선'), (6, '시군구 선')):
        a = sorted(dist[lv])
        if not a:
            print(nm, '없음'); continue
        def pct(th): return 100 * sum(1 for d in a if d <= th) / len(a)
        print('%s 점 %d개: 30m 안 %.1f%%, 100m 안 %.1f%%, 300m 안 %.1f%%, 1km 안 %.1f%%, 가장 먼 %dm' % (nm, len(a), pct(30), pct(100), pct(300), pct(1000), a[-1]))
    json.dump(far, open(os.path.join(HERE, '작업', '바탕지도경계.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    for lv in (4, 6):
        for f in sorted(far[lv], reverse=True)[:12]:
            print(lv, f)


if __name__ == '__main__':
    main()

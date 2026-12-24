# B744 도로 가운데 정류장(중앙버스전용차로) 승강장 모양을 OpenStreetMap(Overpass API, 키 없음)에서 받아 busisle.json을 만든다.
#  앱은 지도를 15.5단계까지 확대했을 때 한 번 받아 도로 위에 그리고, 가까운 정류장 아이콘을 승강장 위로 옮긴다.
# 넣을 승강장은 bus_isle_ids.json에 적힌 번호(ok: 눈으로 보고 넣은 것, skip: 눈으로 보고 뺀 것)로 정한다.
#  처음 나온 승강장은 아래에 맞을 때만 저절로 넣고, 나머지는 번호를 알려 주기만 한다(사람이 보고 ok나 skip에 적는다).
#   길이 25~200m, 그리고 (이름에 "(중)"이 붙은 정류장이 20m 안에 있고 양쪽에 같은 방향 차도가 있거나, 버스전용차로가 옆에 있고 양쪽이 큰길)
#  모양이 없는 정류장은 지어 그리지 않는다.
# 받은 원본은 작업/osm/에 둔다. 받기가 실패하거나 지난번보다 10% 넘게 줄면 옛 파일을 그대로 둔다. 실패해도 끝 코드는 0이다(매달 갱신을 멈추지 않는다).
# 사용법: python -I -X utf8 bus_isle.py          (받아서 만든다)
#         python -I -X utf8 bus_isle.py --keep   (받아 둔 원본으로 만들기만)
import os, sys, json, time, glob, math, shutil, urllib.request, urllib.parse

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OSM = os.path.join(HERE, '작업', 'osm')
OUT = os.path.join(ROOT, 'busisle.json')
IDS = os.path.join(HERE, 'bus_isle_ids.json')
SERVERS = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter']
X, Y = 88000, 111000   # 우리나라에서 경도, 위도 1도의 길이(m). 승강장 하나의 크기에서는 이 정도로 충분하다
BIG = {'trunk', 'primary', 'secondary', 'tertiary', 'busway'}


def fetch(name, q, least):
    path = os.path.join(OSM, name + '.json'); tmp = path + '.new'; last = ''
    for t in range(3):
        for url in SERVERS:
            try:
                req = urllib.request.Request(url, data=urllib.parse.urlencode({'data': q}).encode(), headers={'User-Agent': 'cafe-map/1.0'})
                with urllib.request.urlopen(req, timeout=150) as r, open(tmp, 'wb') as f:
                    shutil.copyfileobj(r, f)
                d = json.load(open(tmp, encoding='utf-8'))
                if d.get('remark'):
                    last = str(d['remark'])[:80]
                elif len(d['elements']) >= least:
                    os.replace(tmp, path); return
                else:
                    last = '%d개뿐' % len(d['elements'])
            except Exception as e:
                last = type(e).__name__ + ' ' + str(e)[:80]
        time.sleep(20)
    raise RuntimeError(name + ' 받기 실패: ' + last)


def load(name):
    return json.load(open(os.path.join(OSM, name + '.json'), encoding='utf-8'))['elements']


def get():
    fetch('isle_platform', '[out:json][timeout:100];area["ISO3166-1"="KR"][admin_level=2]->.k;'
          '(way["public_transport"="platform"](area.k);way["highway"="platform"](area.k);way["highway"="bus_stop"](area.k);'
          'relation["public_transport"="platform"](area.k);relation["highway"="platform"](area.k););out tags geom;', 300)
    E = [e for e in load('isle_platform') if not rail(e)]
    w = ','.join(str(e['id']) for e in E if e['type'] == 'way'); r = ','.join(str(e['id']) for e in E if e['type'] == 'relation')
    fetch('isle_road', '[out:json][timeout:90];(way(id:%s);%s)->.p;way(around.p:30)[highway~"^(trunk|primary|secondary|tertiary|busway|unclassified|residential)(_link)?$"];out tags geom;'
          % (w, 'rel(id:%s);' % r if r else ''), 1000)


def rail(e):   # 철도, 지하철, 나루터, 케이블카, 택시만 서는 승강장
    t = e.get('tags', {})
    if t.get('taxi') == 'yes' and t.get('bus') != 'yes': return True
    return t.get('railway') or t.get('train') == 'yes' or t.get('subway') == 'yes' or t.get('light_rail') == 'yes' or t.get('monorail') == 'yes' or t.get('ferry') == 'yes' or t.get('aerialway')


def make():
    from shapely.geometry import LineString, Polygon, Point, MultiPoint
    from shapely.strtree import STRtree
    from shapely.ops import nearest_points, substring
    xy = lambda p: (p['lon'] * X, p['lat'] * Y)
    deg = lambda c: [round(c[0] / X, 6), round(c[1] / Y, 6)]

    def shape(e):   # (모양, 면인가)
        if e['type'] == 'relation':
            P = [xy(p) for m in e['members'] if m.get('role') != 'inner' for p in m.get('geometry', []) if p]
            return MultiPoint(P).convex_hull, 1
        P = [xy(p) for p in e['geometry'] if p]
        return (Polygon(P).buffer(0), 1) if len(P) > 3 and P[0] == P[-1] else (LineString(P), 0)

    def axis(s):   # 긴 쪽의 길이와 방향
        r = s.minimum_rotated_rectangle
        c = list(r.exterior.coords) if r.geom_type == 'Polygon' else list(r.coords)
        a, b = max((c[0:2], c[1:3]), key=lambda q: math.dist(*q)) if len(c) > 2 else (c[0], c[-1])
        L = math.dist(a, b) or 1
        return L, (b[0] - a[0]) / L, (b[1] - a[1]) / L

    roads = [e for e in load('isle_road') if len(e.get('geometry', [])) > 1]
    RG = [LineString([xy(p) for p in e['geometry']]) for e in roads]; RT = STRtree(RG)
    kind = [e['tags']['highway'].replace('_link', '') for e in roads]

    def along(i, m, ux, uy):   # 길 i가 점 m 가까이에서 가는 방향과 승강장 방향이 나란한 만큼(-1~1)과 그 방향
        d = RG[i].project(m); p = RG[i].interpolate(max(0, d - 4)); q = RG[i].interpolate(d + 4); l = math.dist((p.x, p.y), (q.x, q.y)) or 1
        v = ((q.x - p.x) / l, (q.y - p.y) / l)
        return v[0] * ux + v[1] * uy, v

    def sides(s):   # 양옆 30m 안의 나란한 차도 종류
        L, ux, uy = axis(s); m = s.centroid; out = []
        for sg in (1, -1):
            ray = LineString([(m.x, m.y), (m.x - uy * 30 * sg, m.y + ux * 30 * sg)]); hit = set()
            for i in RT.query(ray):
                I = RG[i].intersection(ray)
                if not I.is_empty and abs(along(i, I.centroid, ux, uy)[0]) > .85: hit.add(kind[i])
            out.append(hit)
        return L, out

    def middle(f):   # 면의 가운데 줄: 긴 방향으로 4m마다 잘라 가운데를 잇는다(휘어진 승강장도 따라가게)
        L, ux, uy = axis(f); m = f.centroid; P = []
        for k in range(-int(L // 8), int(L // 8) + 1):
            x, y = m.x + ux * k * 4, m.y + uy * k * 4
            I = f.intersection(LineString([(x - uy * 40, y + ux * 40), (x + uy * 40, y - ux * 40)]))
            if I.is_empty: continue
            if I.geom_type != 'LineString': I = max((g for g in getattr(I, 'geoms', []) if g.geom_type == 'LineString'), key=lambda g: g.length, default=None)
            if I is not None: P.append((I.centroid.x, I.centroid.y))
        return LineString(P) if len(P) > 1 else None

    stops = []; info = []; rows = []
    for p in glob.glob(os.path.join(ROOT, 'bus', '*.json')):
        d = json.load(open(p, encoding='utf-8'))
        if isinstance(d, list): rows += d; info += [(Point(s[1] / 1e5 * X, s[0] / 1e5 * Y), '(중)' in str(s[2]) or '(BRT)' in str(s[2]), '%s|%s' % (s[3], s[4])) for s in d]
    stops = [q[0] for q in info if q[1]]   # 이름으로 가운데 정류장임을 아는 것
    if not stops: raise RuntimeError('정류장 자료(bus/)에 (중) 정류장이 없음')
    ST = STRtree(stops)
    ids = json.load(open(IDS, encoding='utf-8')); ok = set(ids['ok']); skip = {int(k) for k in ids['skip']}
    P = []; new = []; ask = []
    for e in load('isle_platform'):
        if rail(e) or e['id'] in skip or len(e.get('geometry', e.get('members', []))) < 2: continue
        s, poly = shape(e)
        if s.is_empty or s.geom_type not in ('Polygon', 'LineString'): continue
        if e['id'] not in ok:
            L, (a, b) = sides(s); near = len(ST.query(s, predicate='dwithin', distance=20)) > 0
            big = 'busway' in a | b and a & BIG and b & BIG
            if 25 <= L <= 200 and (near and a and b or big): new.append(e['id'])
            else:
                if near or big: ask.append('%d (%.5f, %.5f) %dm' % (e['id'], s.centroid.y / Y, s.centroid.x / X, L))
                continue
        P.append((e['id'], s, poly))
    # 면과 선으로 두 번 그려진 것은 면을, 선이 겹치면 하나만 남긴다
    gone = set()
    for i, s, poly in P:
        if not poly and any(q and s.intersection(t.buffer(3)).length > .5 * s.length for _, t, q in P): gone.add(i)
    L = [p for p in P if not p[2] and p[0] not in gone]
    for a in range(len(L)):
        if any(L[b][0] not in gone and L[a][1].intersection(L[b][1].buffer(2)).length > .5 * L[a][1].length for b in range(a)): gone.add(L[a][0])
    isle, arrow, polys, mids = [], [], [], []
    for i, s, poly in P:
        if i in gone: continue
        if poly:   # 모서리를 둥글게
            k = s.buffer(-1.2); f = k.buffer(1.2, quad_segs=3) if k.geom_type == 'Polygon' and k.area > 0 else s
        else: f = s.buffer(1.75, quad_segs=3)   # 폭이 없는 것은 3.5m로
        f = f.simplify(.15)
        if f.geom_type != 'Polygon': continue
        c = middle(f) if poly else s
        if c is not None and c.length > 10: c = substring(c, 3, c.length - 3)   # 아이콘이 끝에 걸치지 않게
        polys.append(f); mids.append(c if c is not None else f.centroid)
        isle.append([deg(c) for c in f.exterior.coords])
        n, ux, uy = axis(f); m = f.centroid; best = None
        for k in RT.query(m.buffer(20)):   # 바로 옆 버스 차로나 한 방향 길이 가는 쪽
            if kind[k] != 'busway' and roads[k]['tags'].get('oneway') != 'yes': continue
            d = RG[k].distance(m); c, v = along(k, m, ux, uy)
            if d <= 14 and abs(c) >= .85 and (best is None or d < best[0]): best = (d, v)
        if best: v = best[1]; arrow.append(deg((m.x + v[0] * n * .36, m.y + v[1] * n * .36)) + [round(math.degrees(math.atan2(v[0], v[1]))) % 360])
    # 정류장 아이콘을 둘 자리: 12m 안에 승강장이 있으면 승강장의 가운데 줄에서 가장 가까운 곳.
    #  승강장과 정류장 사이로 차도가 지나가고 그 차도의 가운데 선을 3m 넘게 건너갔으면 길가(인도) 정류장이라 옮기지 않는다. 이름에 "(중)"이나 "(BRT)"가 있으면 옮긴다.
    #  세 번째 값은 승강장 차례: 이름이 같아도 승강장이 다르면 앱이 하나로 합치지 않는다
    PT = STRtree(polys); at = {}
    for p, jung, key in info:
        near = [int(k) for k in PT.query(p, predicate='dwithin', distance=12)]
        if not near: continue
        k = min(near, key=lambda q: polys[q].distance(p)); q = nearest_points(mids[k], p)[0]
        if not jung and p.distance(q) > 0:
            seg = LineString([p, q])
            if any(kind[i] != 'busway' and RG[i].intersects(seg) and RG[i].distance(p) > 3 for i in RT.query(seg)): continue
        at[key] = deg((q.x, q.y)) + [k]
    own_at(at, rows)
    return isle, arrow, at, new, ask, sorted(ok - {p[0] for p in P})


def own_at(at, rows):   # B1130 이웃 도시 자료에 또 든 정류장(bus_tiles.py가 줄 끝에 1)만 승강장에 닿았으면, 앱이 찍는 그 자리 도시의 것(이름이 같고 12m 안이거나 번호까지 같고 40m 안)도 같은 자리로
    far = {}
    for s in rows:
        if len(s) > 6 and '%s|%s' % (s[3], s[4]) in at: far.setdefault(s[2], []).append(s)
    n = 0
    for s in rows:
        key = '%s|%s' % (s[3], s[4])
        if len(s) > 6 or key in at: continue
        for o in far.get(s[2], []):
            dy, dx = abs(o[0] - s[0]), abs(o[1] - s[1])
            if dy < 11 and dx < 14 or s[5].lstrip('0') and s[5].lstrip('0') == o[5].lstrip('0') and dy < 36 and dx < 45: at[key] = at['%s|%s' % (o[3], o[4])]; n += 1; break
    return n


def main():
    old = json.load(open(OUT, encoding='utf-8')) if os.path.exists(OUT) else {'p': []}
    try:
        if '--keep' not in sys.argv: get()
        isle, arrow, at, new, ask, lost = make()
    except Exception as e:
        print('가운데 정류장 승강장: 옛 파일 그대로 둠(%s)' % str(e)[:160]); return
    if len(isle) < len(old['p']) * .9:
        print('가운데 정류장 승강장: 옛 파일 그대로 둠(%d곳에서 %d곳으로 줄어듦)' % (len(old['p']), len(isle))); return
    json.dump({'p': isle, 'a': arrow, 's': at}, open(OUT, 'w', encoding='utf-8'), separators=(',', ':'))
    if new: print('저절로 넣은 새 승강장:', ', '.join(map(str, new)))
    if ask: print('눈으로 볼 승강장 %d개(bus_isle_ids.json의 ok나 skip에 적기):' % len(ask), '; '.join(ask))
    if lost: print('오픈스트리트맵에서 없어진 승강장:', ', '.join(map(str, lost)))
    print('가운데 정류장 승강장 %d곳, 방향 화살표 %d개, 옮길 정류장 %d곳, %dKB' % (len(isle), len(arrow), len(at), os.path.getsize(OUT) // 1024))


if __name__ == '__main__':
    main()

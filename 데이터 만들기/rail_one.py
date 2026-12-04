# 한 노선(같은 색)의 선로가 여러 가닥(복선, 복복선, 나란한 일반 선로)으로 들어와 확대하면 여러 줄로 보이는 것을 한 줄로 줄인다
# (2026-12-05 사용자: 확대하니 철도선이 여러 개, 정렬도 안 되어 징그럽다, 한 줄로 깔끔하게).
# 긴 가닥부터 남기고, 이미 남긴 선에서 BUF(m) 안에 있는 부분은 버린다.
# 남은 조각(갈라져 나가는 선로)은 잘린 끝에서 제 선로를 따라 되짚어 가서, 남긴 선에 가장 가까워지는 곳(TOUCH m 안이면 거기서 멈춤)부터 잇는다.
# 그 자리에서 남긴 선까지 짧게 붙인다. 잘린 끝을 곧장 남긴 선의 가장 가까운 점에 붙이면 ㄱ자로 꺾였다(2026-12-05 사용자 지적).
import math
from shapely.geometry import LineString, Point
from shapely.ops import unary_union, nearest_points, substring

KX, KY = 111320 * math.cos(math.radians(36.5)), 110540
BUF, MIN_LEN, TOUCH, BACK, STEP, BYPASS, JOIN_MAX, JOIN_ON = 80, 150, 4, 400, 5, 600, 300, 35


def _parts(g):
    if g.is_empty:
        return []
    if g.geom_type == 'LineString':
        return [g]
    if hasattr(g, 'geoms'):
        return [p for q in g.geoms for p in _parts(q)]
    return []


def _walk(m, base, at, sign):
    """선로 m 위의 거리 at에서 sign 쪽으로 되짚어 간다. 남긴 선과의 거리가 TOUCH m 안이 되거나,
    더 줄지 않게 되면(나란히 달리는 구간에 들어서면) 멈춘다. 멈춘 거리를 돌려준다."""
    d, prev = at, base.distance(m.interpolate(at))
    while True:
        nd = d + sign * STEP * 4
        if nd < 0 or nd > m.length or abs(nd - at) > BACK:
            return d
        dist = base.distance(m.interpolate(nd))
        if dist <= TOUCH:
            return nd
        if prev - dist < 2:   # 20m 가서 2m도 안 가까워지면 나란히 달리는 곳
            return d
        d, prev = nd, dist


def _turn(a, b, c):
    v1, v2 = (b[0] - a[0], b[1] - a[1]), (c[0] - b[0], c[1] - b[1])
    l1, l2 = math.hypot(*v1), math.hypot(*v2)
    if l1 < 1 or l2 < 1:
        return 0
    return math.degrees(math.acos(max(-1, min(1, (v1[0] * v2[0] + v1[1] * v2[1]) / l1 / l2))))


def _bypass(kept, p):
    e0, e1 = Point(p.coords[0]), Point(p.coords[-1])
    i0 = min(range(len(kept)), key=lambda i: kept[i].distance(e0))
    i1 = min(range(len(kept)), key=lambda i: kept[i].distance(e1))
    if i0 != i1 or kept[i0].distance(e0) > BUF + 5 or kept[i1].distance(e1) > BUF + 5:
        return False
    k = kept[i0]
    along = abs(k.project(e0) - k.project(e1))
    if not (.5 * p.length <= along <= 2 * p.length + 200):
        return False
    return max(k.distance(p.interpolate(j * 20)) for j in range(int(p.length // 20) + 1)) <= BYPASS


def one_track(segs):
    """segs: 경위도 LineString 목록 → 한 줄로 줄인 경위도 LineString 목록"""
    ms = sorted((LineString([(x * KX, y * KY) for x, y in s.coords]) for s in segs), key=lambda m: -m.length)
    kept, cover = [], None
    for m in ms:
        pieces = [m] if cover is None else [p for p in _parts(m.difference(cover)) if p.length >= MIN_LEN]
        if pieces and kept:
            base = unary_union(kept)
            out = []
            for p in pieces:
                # 두 끝이 다 남긴 선 가까이(BUF 안)에 있고 남긴 선에서 BYPASS m보다 멀어지지 않는 조각은 같은 노선이 잠깐 갈라졌다 다시 만나는 곳
                # (터널, 역 앞에서 선로가 벌어진 곳)이라 버린다. 두 줄로 그리면 고리처럼 보였다(노량진, 선바위).
                #  두 끝이 같은 남긴 선에 붙고, 그 선을 따라 잰 두 끝 사이 거리가 조각 길이와 비슷할 때만 버린다.
                #  서로 다른 선을 잇는 조각(구로에서 가산 쪽, 소요산역 앞)은 남긴다(버렸더니 노선이 끊겼다).
                if _bypass(kept, p):
                    continue
                a, b = m.project(Point(p.coords[0])), m.project(Point(p.coords[-1]))
                if a > b:
                    a, b = b, a
                # 잘린 끝이 선로 맨 끝이 아니면(남긴 선 가까이에서 잘렸으면) 제 선로를 따라 되짚는다
                a2 = _walk(m, base, a, -1) if a > 1 else a
                b2 = _walk(m, base, b, 1) if b < m.length - 1 else b
                q = list(substring(m, a2, b2).coords)
                out.append(LineString(q))
            pieces = out
        for p in pieces:
            kept.append(p)
        for p in pieces:
            b = p.buffer(BUF)
            cover = b if cover is None else cover.union(b)
    kept = _swap(kept, ms)
    kept = _join(kept, unary_union(ms).buffer(JOIN_ON))
    return [LineString([(x / KX, y / KY) for x, y in k.coords]) for k in kept]


def _swap(kept, ms):
    """한 구간에 거의 같은 선로가 둘(오가는 방향 선로)일 때 긴 것을 골랐더니, 앞뒤 구간과 다른 쪽 선로라 옆으로 건너뛰는 곳이 생겼다(9호선 방이).
    통째로 남긴 선로마다 나란한 다른 선로(거리 60m 안, 길이 10% 안)가 앞뒤 선로 끝과 더 잘 맞으면 그것으로 바꾼다."""
    def gaps(g, others):
        if not others:
            return 0
        o = unary_union(others)
        return o.distance(Point(g.coords[0])) + o.distance(Point(g.coords[-1]))
    for _ in range(2):
        for i, k in enumerate(kept):
            others = [kept[j] for j in range(len(kept)) if j != i]
            now = gaps(k, others)
            if now <= 3:
                continue
            for m in ms:
                if m.equals(k) or not (.9 <= m.length / k.length <= 1.1) or m.hausdorff_distance(k) > 60:
                    continue
                if gaps(m, others) < now - 5:
                    kept[i], now = m, gaps(m, others)
    return kept


def _join(kept, orig):
    """끊긴 끝 잇기: 조각 끝이 다른 조각과 떨어져 있으면(3m 넘게, JOIN_MAX m 안) 가장 잘 맞는 다른 조각의 점에 잇는다.
    이음선이 원래 선로 위(JOIN_ON m 안)를 지나고 꺾임이 45도 안일 때만. 다른 조각 위 점은 가까운 점부터 선로 방향으로 조금씩 옮겨 가며 고른다."""
    out = [list(k.coords) for k in kept]
    for i in range(len(out)):
        for end in (0, -1):
            c = out[i]
            if len(c) < 2:
                continue
            e = Point(c[end])
            prev = c[1] if end == 0 else c[-2]
            others = [LineString(out[j]) for j in range(len(out)) if j != i and len(out[j]) >= 2]
            if not others:
                continue
            o = unary_union(others)
            gap = o.distance(e)
            if gap <= 3 or gap > JOIN_MAX:
                continue
            best = None
            for k in others:
                if k.distance(e) > JOIN_MAX:
                    continue
                d0 = k.project(e)
                for sh in range(-JOIN_MAX, JOIN_MAX + 1, 10):
                    dd = d0 + sh
                    if dd < 0 or dd > k.length:
                        continue
                    n = k.interpolate(dd)
                    link = LineString([c[end], (n.x, n.y)])
                    if link.length > JOIN_MAX or link.length < 1:
                        continue
                    if link.difference(orig).length > .1 * link.length:
                        continue
                    ang = _turn(prev, c[end], (n.x, n.y))
                    if ang > 45:
                        continue
                    score = link.length + ang * 2
                    if best is None or score < best[0]:
                        best = (score, (n.x, n.y))
            if best:
                c.insert(0, best[1]) if end == 0 else c.append(best[1])
    return [LineString(c) for c in out if len(c) >= 2]

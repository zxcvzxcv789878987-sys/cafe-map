# 한 노선(같은 색)의 선로가 여러 가닥(복선, 복복선, 나란한 일반 선로)으로 들어와 확대하면 여러 줄로 보이는 것을 한 줄로 줄인다
# (2026-12-05 사용자: 확대하니 철도선이 여러 개, 정렬도 안 되어 징그럽다, 한 줄로 깔끔하게).
# 긴 가닥부터 남기고, 이미 남긴 선에서 BUF(m) 안에 있는 부분은 버린다. 남은 조각 끝이 남긴 선 가까이에 있으면 그 선에 이어 붙인다.
import math
from shapely.geometry import LineString, Point
from shapely.ops import unary_union, nearest_points

KX, KY = 111320 * math.cos(math.radians(36.5)), 110540
BUF, MIN_LEN, JOIN = 80, 150, 100


def _parts(g):
    if g.is_empty:
        return []
    if g.geom_type == 'LineString':
        return [g]
    if hasattr(g, 'geoms'):
        return [p for q in g.geoms for p in _parts(q)]
    return []


def one_track(segs):
    """segs: 경위도 LineString 목록 → 한 줄로 줄인 경위도 LineString 목록"""
    ms = sorted((LineString([(x * KX, y * KY) for x, y in s.coords]) for s in segs), key=lambda m: -m.length)
    kept, cover = [], None
    for m in ms:
        pieces = [m] if cover is None else [p for p in _parts(m.difference(cover)) if p.length >= MIN_LEN]
        for p in pieces:
            pts = list(p.coords)
            if kept:
                base = unary_union(kept)
                for end in (0, -1):
                    q = Point(pts[end])
                    if 0 < base.distance(q) <= JOIN:
                        n = nearest_points(base, q)[0]
                        if end == 0:
                            pts.insert(0, (n.x, n.y))
                        else:
                            pts.append((n.x, n.y))
            kept.append(LineString(pts))
            b = p.buffer(BUF)
            cover = b if cover is None else cover.union(b)
    return [LineString([(x / KX, y / KY) for x, y in k.coords]) for k in kept]

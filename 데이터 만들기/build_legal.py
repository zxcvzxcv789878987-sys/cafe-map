# 법정동, 법정리 이름으로 검색하면 그곳으로 가게 하는 목록(legal.js)을 만든다.
# 자료: 국토교통부 브이월드 "법정구역정보"(dsId=21, 전체데이터 SHP, 라이선스 CC BY 출처 표시).
#  받는 곳: https://www.vworld.kr/dtmk/dtmk_ntads_s002.do?svcCde=NA&dsId=21 (로그인 필요)
#  받은 zip 안에 (SIG) 시군구, (EMD) 법정 읍면동, (LIO) 법정리 zip이 들어 있다.
# 좌표는 EPSG:5186(GRS80, 원점 127E 38N, 축척 1, 가산 200,000 / 600,000). pyproj를 쓸 수 없어 역변환을 직접 계산한다.
# 경계선은 올리지 않고, 이름, 시군구, 안쪽 한 점, 네모 범위만 올린다.
# 사용법: python -X utf8 build_legal.py <AL_D001_..._YYYYMMDD.zip 또는 작업/법정구역/vworld_api_해시 폴더> <출력 legal.js>
#  폴더는 fetch_legal_api.py가 매달 브이월드 API로 받는다(refresh.py가 돌림).
import sys, io, os, math, json, zipfile, tempfile
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '작업', 'pylib'))   # shapely, pyshp, numpy(갱신 프로그램이 -I로 돌려서 PYTHONPATH를 못 쓴다)
import shapefile
from shapely.geometry import shape, Polygon

TOL_M = 3         # 경계선 단순화 허용 오차(m). 12m였는데 경계 바로 옆 점이 이웃 동에 드는 일이 있어(공식 주소 찾기와 대조, 2026-12-03) 3m로 줄임. 시군구 파일이 1.7배쯤 커진다.
MIN_M2 = 2000     # 이보다 작은 섬과 구멍은 버린다(m²)

A, F = 6378137.0, 1 / 298.257222101
LAT0, LON0, K0, FE, FN = math.radians(38), math.radians(127.0), 1.0, 200000.0, 600000.0
E2 = F * (2 - F)
EP2 = E2 / (1 - E2)


def meridian(phi):
    e4, e6 = E2 * E2, E2 ** 3
    return A * ((1 - E2 / 4 - 3 * e4 / 64 - 5 * e6 / 256) * phi - (3 * E2 / 8 + 3 * e4 / 32 + 45 * e6 / 1024) * math.sin(2 * phi)
                + (15 * e4 / 256 + 45 * e6 / 1024) * math.sin(4 * phi) - (35 * e6 / 3072) * math.sin(6 * phi))


M0 = meridian(LAT0)
E1 = (1 - math.sqrt(1 - E2)) / (1 + math.sqrt(1 - E2))


def to_lonlat(x, y):
    m = M0 + (y - FN) / K0
    mu = m / (A * (1 - E2 / 4 - 3 * E2 * E2 / 64 - 5 * E2 ** 3 / 256))
    p1 = (mu + (3 * E1 / 2 - 27 * E1 ** 3 / 32) * math.sin(2 * mu) + (21 * E1 * E1 / 16 - 55 * E1 ** 4 / 32) * math.sin(4 * mu)
          + (151 * E1 ** 3 / 96) * math.sin(6 * mu) + (1097 * E1 ** 4 / 512) * math.sin(8 * mu))
    s, c, t = math.sin(p1), math.cos(p1), math.tan(p1)
    c1, t1 = EP2 * c * c, t * t
    n1 = A / math.sqrt(1 - E2 * s * s)
    r1 = A * (1 - E2) / (1 - E2 * s * s) ** 1.5
    d = (x - FE) / (n1 * K0)
    lat = p1 - (n1 * t / r1) * (d * d / 2 - (5 + 3 * t1 + 10 * c1 - 4 * c1 * c1 - 9 * EP2) * d ** 4 / 24
                                + (61 + 90 * t1 + 298 * c1 + 45 * t1 * t1 - 252 * EP2 - 3 * c1 * c1) * d ** 6 / 720)
    lon = LON0 + (d - (1 + 2 * t1 + c1) * d ** 3 / 6 + (5 - 2 * c1 + 28 * t1 - 3 * c1 * c1 + 8 * EP2 + 24 * t1 * t1) * d ** 5 / 120) / c
    return math.degrees(lon), math.degrees(lat)


# 앱(index.html의 SIDO_SHORT)과 같은 시도 줄임말
SIDO_SHORT = {'서울특별시': '서울', '경기도': '경기', '인천광역시': '인천', '강원특별자치도': '강원', '대전광역시': '대전', '세종특별자치시': '세종',
              '충청북도': '충북', '충청남도': '충남', '전남광주통합특별시': '전남광주', '광주광역시': '광주', '전라남도': '전남',
              '전북특별자치도': '전북', '부산광역시': '부산', '대구광역시': '대구', '울산광역시': '울산', '경상북도': '경북',
              '경상남도': '경남', '제주특별자치도': '제주'}
SIDO_CODE = {'11': '서울', '26': '부산', '27': '대구', '28': '인천', '29': '전남광주', '46': '전남광주', '12': '전남광주',
             '30': '대전', '31': '울산', '36': '세종', '41': '경기', '42': '강원', '51': '강원', '43': '충북', '44': '충남',
             '45': '전북', '52': '전북', '47': '경북', '48': '경남', '50': '제주'}


# 원자료에서 뺄 법정동(법정동 코드 8자리). 지금은 없다.
#  2026-12-02에 동탄구 능동(41597101)을 병점구 능동(41595103)과 같은 모양이라 뺐는데, 실제로는 능동이 두 구로 나뉘어 있었다
#  (주소 찾기로 확인, 2026-12-03). 그래서 빼지 않고 split_emd.json으로 두 동의 경계를 바르게 바꿔 끼운다(split_emd.py 참고).
DROP_EMD = set()
# 경계를 바꿔 끼울 법정동: {코드: 경위도 GeoJSON 도형}. split_emd.py가 만든다.
_SPLIT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'split_emd.json')
FIX_GEOM = json.load(open(_SPLIT, encoding='utf-8')) if os.path.exists(_SPLIT) else {}
# zip의 이름 오타를 공식 이름으로(브이월드 API 이름과 주소 찾기가 이 이름이다, 2026-12-03 대조).
NAME_FIX = {'43111102': '북문로1가', '43111104': '북문로3가', '43111105': '남문로1가', '43111106': '남문로2가', '48125145': '장군동5가',
            '4729025332': '평사리(平沙)', '4729025331': '평사리(坪沙)', '4886032024': '일물리'}


# B1201 2026-11-09 zip의 틀린 자리. API 자료는 바르다.
#  독도(울릉읍, 독도리)가 실제보다 북동쪽으로 22km쯤 어긋나 있다. 다른 원점(동해, 131도)의 좌표를 옮기며 생긴 어긋남이라 모양은 같다.
#  섬 40개의 가운데를 API와 맞춰 얻은 돌리기와 옮기기를 건다(맞춘 뒤 남은 차이 1.4m 아래).
#  하동읍, 금남면, 군산 개사동, 완도 관산리에는 100km쯤 떨어진 곳에 엉뚱한 조각이 있어 뺀다.
DOKDO = (131.8669, 37.2409)
FAR_M = 80000   # 같은 읍면동과 리의 땅은 80km 안에 모여 있다(가장 먼 흑산면 가거도가 70km쯤)


def zip_fix(code, g):
    import shapely
    if code[:8] == '47940250':
        z0, w0, k = complex(638022.274, 548729.896), complex(631855.473, 527017.176), complex(0.99964036, 0.02005257)
        def move(a):
            w = k * (a[:, 0] + 1j * a[:, 1] - z0) + w0
            a = a.copy(); a[:, 0], a[:, 1] = w.real, w.imag
            return a
        far = lambda p: p.bounds[0] > 630000 and p.bounds[1] > 540000
        return shapely.MultiPolygon([shapely.transform(p, move) if far(p) else p for p in shapely.get_parts(g)])
    ps = list(shapely.get_parts(g))
    if len(ps) < 2:
        return g
    big = max(ps, key=lambda p: p.area)
    keep = [p for p in ps if p.distance(big) <= FAR_M]
    return g if len(keep) == len(ps) else shapely.MultiPolygon(keep)


def far_parts(code, name, g):
    """제자리가 아닌 조각이 있으면 그 글. 독도만 더 멀다."""
    ps = list(g.geoms) if g.geom_type == 'MultiPolygon' else [g]
    big = max(ps, key=lambda p: p.area)
    bad = []
    for p in ps:
        lo, la = to_lonlat(p.centroid.x, p.centroid.y)
        if abs(lo - DOKDO[0]) < .02 and abs(la - DOKDO[1]) < .02 and code[:8] == '47940250':
            continue
        if p.distance(big) > FAR_M or code == '4794025027':
            bad.append('%s %s (%.4f, %.4f)' % (code, name, lo, la))
    return bad


def bad_ri(tag, code):
    """리 칸에 잘못 끼어든 면이나 동(리 코드 끝 두 자리가 00). zip에 11개 있고 API에는 없다."""
    return tag == 'LIO' and code.endswith('00')


def layer(z, tmp, tag):
    inner = [n for n in z.namelist() if n.endswith('(%s).zip' % tag)][0]
    zz = zipfile.ZipFile(io.BytesIO(z.read(inner)))
    zz.extractall(os.path.join(tmp, tag))
    base = [n for n in zz.namelist() if n.endswith('.shp')][0][:-4]
    return shapefile.Reader(os.path.join(tmp, tag, base), encoding='cp949')


def sig_path(code5, full):
    """시군구 이름표: 앱의 지역 단계와 같게 '경기 수원시 장안구', 세종은 '세종 세종특별자치시'."""
    parts = full.split()
    # 원본의 시도 이름은 틀리거나 옛것일 때가 있다("전북특별차지도", "제주도"). 시군구 코드 앞 두 자리로 정한다.
    sido = SIDO_CODE.get(code5[:2]) or SIDO_SHORT.get(parts[0], parts[0])
    return '세종 세종특별자치시' if sido == '세종' else ' '.join([sido] + parts[1:])


def to_tm_np(ll):
    """경위도 배열을 EPSG:5186 미터 좌표로(to_lonlat의 반대). API 경계를 zip과 같은 좌표로 맞춰 아래 계산을 그대로 쓴다."""
    import numpy as np
    phi, lam = np.radians(ll[:, 1]), np.radians(ll[:, 0])
    s, c, t = np.sin(phi), np.cos(phi), np.tan(phi)
    n = A / np.sqrt(1 - E2 * s * s)
    tt, cc, a = t * t, EP2 * c * c, (lam - LON0) * c
    e4, e6 = E2 * E2, E2 ** 3
    m = A * ((1 - E2 / 4 - 3 * e4 / 64 - 5 * e6 / 256) * phi - (3 * E2 / 8 + 3 * e4 / 32 + 45 * e6 / 1024) * np.sin(2 * phi)
             + (15 * e4 / 256 + 45 * e6 / 1024) * np.sin(4 * phi) - (35 * e6 / 3072) * np.sin(6 * phi))
    x = FE + K0 * n * (a + (1 - tt + cc) * a ** 3 / 6 + (5 - 18 * tt + tt * tt + 72 * cc - 58 * EP2) * a ** 5 / 120)
    y = FN + K0 * (m - M0 + n * t * (a * a / 2 + (5 - tt + 9 * cc + 4 * cc * cc) * a ** 4 / 24
                                     + (61 - 58 * tt + tt * tt + 600 * cc - 330 * EP2) * a ** 6 / 720))
    return np.column_stack([x, y])


class Source:
    """법정구역 자료 하나. 브이월드에서 사람이 받은 zip(AL_D001_..._날짜.zip)이나 fetch_legal_api.py가 받은 폴더(vworld_api_해시)."""

    def __init__(self, src):
        self.src = src
        self.api = os.path.isdir(src)
        if not self.api:
            self.z, self.tmp = zipfile.ZipFile(src), tempfile.mkdtemp()

    def sig(self):
        """{시군구 코드: 이름표}"""
        if self.api:
            rows = [json.loads(l) for l in open(os.path.join(self.src, 'SIG.jsonl'), encoding='utf-8') if l.strip()]
            return {a['A1']: sig_path(a['A1'], a['A2']) for a in rows}
        return {a['A1']: sig_path(a['A1'], a['A2']) for a in (r.as_dict() for r in layer(self.z, self.tmp, 'SIG').records())}

    def feats(self, tag):
        """(코드, 이름, EPSG:5186 경계)를 하나씩. tag는 EMD(법정동)나 LIO(리)."""
        import shapely
        if self.api:
            for l in open(os.path.join(self.src, tag + '.jsonl'), encoding='utf-8'):
                if l.strip():
                    a = json.loads(l)
                    if bad_ri(tag, a['A1']):
                        continue
                    yield a['A1'], NAME_FIX.get(a['A1'], a['A2']), shapely.transform(shape(FIX_GEOM.get(a['A1'], a['g'])), to_tm_np)
            return
        for sr in layer(self.z, self.tmp, tag).iterShapeRecords():
            a = sr.record.as_dict()
            if bad_ri(tag, a['A1']):
                continue
            name = NAME_FIX.get(a['A1'], a['A2'])
            if a['A1'] in FIX_GEOM:
                yield a['A1'], name, shapely.transform(shape(FIX_GEOM[a['A1']]), to_tm_np)
            else:
                yield a['A1'], name, zip_fix(a['A1'], shape(sr.shape.__geo_interface__))


def main(src, out):
    S = Source(src)
    sig = S.sig()
    groups, gidx, gcode = [], {}, []
    rows, emd_row, rings_all = [], {}, []

    def rings_of(g):
        # 경계선: 미터 좌표에서 먼저 단순하게 한 뒤(점 수가 줄어 변환이 빠르다) 경위도로 바꿔 정수 차이값으로 줄인다.
        g = g.simplify(TOL_M, preserve_topology=True)
        parts = list(g.geoms) if g.geom_type == 'MultiPolygon' else [g]
        parts = [p for p in parts if p.geom_type == 'Polygon' and not p.is_empty]
        if not parts:
            return []
        big = max(p.area for p in parts)
        out = []
        for p in parts:
            if p.area < MIN_M2 and p.area < big * 0.2:
                continue
            for ring in [p.exterior] + [h for h in p.interiors if Polygon(h).area >= MIN_M2]:
                flat, px, py = [], 0, 0
                for x, y in ring.coords:
                    lo, la = to_lonlat(x, y)
                    ix, iy = round(lo * 1e5), round(la * 1e5)
                    if flat and ix == px and iy == py:
                        continue
                    flat += [ix - px, iy - py]
                    px, py = ix, iy
                out.append(flat)
        return out

    wrong = []

    def add(name, g, code, up):
        code5 = code[:5]
        if g.is_empty:
            return None
        wrong.extend(far_parts(code, name, g))
        if not g.is_valid:
            g = g.buffer(0)
        rings_all.append(rings_of(g))
        p = g.representative_point()
        cx, cy = to_lonlat(p.x, p.y)
        x0, y0, x1, y1 = g.bounds
        xs, ys = zip(*[to_lonlat(x, y) for x, y in ((x0, y0), (x0, y1), (x1, y0), (x1, y1))])
        path = sig.get(code5, '')
        if path not in gidx:
            gidx[path] = len(groups)
            groups.append(path)
            gcode.append(code5)
        rows.append([name, gidx[path], up, round(cx * 1e5), round(cy * 1e5),
                     round(min(xs) * 1e5), round(min(ys) * 1e5), round(max(xs) * 1e5), round(max(ys) * 1e5)])
        return len(rows) - 1

    for code, name, g in S.feats('EMD'):
        if code in DROP_EMD:
            continue
        # A4는 시 단위 코드(수원시 41110)라 구가 빠진다. 법정동 코드 앞 다섯 자리가 시군구(장안구 41111)다.
        k = add(name, g, code, -1)
        if k is not None:
            emd_row[code] = k
    nli = 0
    for code, name, g in S.feats('LIO'):
        if add(name, g, code, emd_row.get(code[:8], -1)) is not None:
            nli += 1
    if wrong:   # B1201 아무것도 쓰지 않고 멈춘다
        sys.exit('경계가 제자리가 아닌 조각 %d개. 원본을 확인하고 zip_fix에 바로잡기를 더할 것: %s' % (len(wrong), ', '.join(wrong[:20])))
    # 작게 담기: 이름은 | 로 이은 글자 하나, 숫자는 칸마다 한 줄씩. 네모 범위는 안쪽 점에서 떨어진 거리로 적는다.
    pack = {'src': os.path.basename(os.path.normpath(src)), 'g': groups, 'gc': gcode, 'n': '|'.join(r[0] for r in rows),
            'gi': [r[1] for r in rows], 'up': [r[2] for r in rows],
            'c': [v for r in rows for v in (r[3], r[4])],
            'b': [v for r in rows for v in (r[3] - r[5], r[4] - r[6], r[7] - r[3], r[8] - r[4])]}
    js = 'window.LEGAL=' + json.dumps(pack, ensure_ascii=False, separators=(',', ':')) + ';\n'
    open(out, 'w', encoding='utf-8').write(js)
    print('시군구', len(groups), '읍면동', len(emd_row), '리', nli, '크기', len(js.encode()) // 1024, 'KB')
    # 경계선은 전국을 다 담으면 17MB라서 시군구마다 나눠 legal/<시군구 코드>.json으로 둔다. 그 시군구를 볼 때만 받는다.
    # 파일 안의 i는 legal.js 안의 순서 번호다. src(자료 날짜)가 legal.js와 다르면 앱이 쓰지 않는다.
    sdir = os.path.join(os.path.dirname(os.path.abspath(out)), 'legal')
    os.makedirs(sdir, exist_ok=True)
    for f in os.listdir(sdir):
        if f.endswith('.json'):
            os.remove(os.path.join(sdir, f))
    by_g, total = {}, 0
    for k, r in enumerate(rows):
        by_g.setdefault(r[1], []).append(k)
    for gi_, ks in by_g.items():
        body = json.dumps({'src': os.path.basename(os.path.normpath(src)), 'i': ks, 'r': [rings_all[k] for k in ks]}, separators=(',', ':'))
        open(os.path.join(sdir, gcode[gi_] + '.json'), 'w', encoding='utf-8').write(body)
        total += len(body)
    print('경계선 파일', len(by_g), '개, 합계', total // 1024, 'KB')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])

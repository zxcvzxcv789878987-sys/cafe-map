# 택시 승강장(D5, 2026-12-04)을 지도용 작은 파일로 나눈다.
# 전국 자료가 없어서(행정안전부 사물주소 시설 기준점은 신청해 둠) 공공데이터포털에 시군구, 시도가 올린 택시 승강장(승차대) 파일을 모아 쓴다.
# 좌표가 없는 파일은 국토교통부 브이월드 주소 검색(getcoord)으로 도로명주소, 안 되면 지번주소의 자리를 찾는다(작업/taxi_geo.json에 저장).
# 칸은 버스정류장, 주차장과 같다(0.05도, taxi/<위도칸>_<경도칸>.json).
# 한 줄: [위도*1e5, 경도*1e5, 이름, 쉘터형|표지판형|'', 자료 번호(SRC 순번), { n 택시 정차면 수 }]
# 전국 자료(2026-12-09): 행정안전부 사물주소 시설 기준점(사용자가 승인받아 내려받은 시도별 zip 16개)의 택시 승강장(TI_SPOT_TAXIST).
#  _M 파일에 이름, _ADRES 파일에 주소와 좌표(UTM-K, EPSG:5179)가 있다. 작업/taxi_src/mois/ 에 풀어 둔다.
#  시군구 자료를 먼저 넣고, 전국 자료는 이미 넣은 승강장에서 50m 넘게 떨어진 것만 더한다(같은 승강장을 두 번 그리지 않게). 자료 번호 15.
#  한 줄 끝 { a: 시도 시군구 }는 전국 자료 줄에만 붙는다(앱 목록의 작은 글씨).
# 실행: python -I -X utf8 taxi_tiles.py          (파일을 새로 받고 칸을 만든다)
#       python -I -X utf8 taxi_tiles.py --local  (받아 둔 파일로 칸만 다시)
import csv, glob, io, json, math, os, re, shutil, sys, time, urllib.parse, urllib.request
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tm_wgs import tm_inv

HERE = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(HERE, '작업', 'taxi_src')
GEO = os.path.join(HERE, '작업', 'taxi_geo.json')
OUT = os.path.join(HERE, '..', 'taxi')
UA = 'Mozilla/5.0'
DOMAIN = 'zxcvzxcv789878987-sys.github.io'

# 앱의 지도 자료 창과 택시 승강장 창이 같은 순번을 쓴다(index.html TAXI_SRC). 순번을 바꾸면 앱도 같이 고친다.
SRC = [
    ('15086412', '서울특별시'),
    ('15074713', '서울특별시 광진구'),
    ('15074678', '서울특별시 서대문구'),
    ('15048907', '인천광역시'),
    ('15084387', '대구광역시'),
    ('15077249', '대전광역시'),
    ('15087925', '경기도 군포시'),
    ('15126773', '경기도 파주시'),
    ('15088028', '경기도 포천시'),
    ('15169750', '경기도 하남시'),
    ('15098640', '경상남도 김해시'),
    ('15143630', '경상북도 김천시'),
    ('15178376', '전북특별자치도 전주시'),
]


def fetch(pk):
    page = urllib.request.urlopen(urllib.request.Request('https://www.data.go.kr/data/%s/fileData.do' % pk, headers={'User-Agent': UA}), timeout=60).read().decode('utf-8', 'replace')
    m = re.search(r"fn_fileDataDown\('%s',\s*'(uddi:[0-9a-f-]+)'" % pk, page)
    if not m:
        raise RuntimeError('%s 파일 번호를 찾지 못했다' % pk)
    body = urllib.parse.urlencode({'publicDataPk': pk, 'publicDataDetailPk': m.group(1), 'fileDetailSn': '1'}).encode()
    info = json.load(urllib.request.urlopen(urllib.request.Request('https://www.data.go.kr/tcs/dss/selectFileDataDownload.do', data=body,
                                                                    headers={'User-Agent': UA, 'Referer': 'https://www.data.go.kr/data/%s/fileData.do' % pk}), timeout=60))
    a = re.search(r'"atchFileId"\s*:\s*"([^"]+)"', json.dumps(info))
    data = urllib.request.urlopen(urllib.request.Request('https://www.data.go.kr/cmm/cmm/fileDownload.do?atchFileId=%s&fileDetailSn=1' % a.group(1), headers={'User-Agent': UA}), timeout=120).read()
    open(os.path.join(RAW, pk + '.csv'), 'wb').write(data)


def rows(pk):
    b = open(os.path.join(RAW, pk + '.csv'), 'rb').read()
    for enc in ('utf-8-sig', 'cp949'):
        try:
            t = b.decode(enc)
            break
        except UnicodeDecodeError:
            pass
    return [{k.strip(): (v or '').strip() for k, v in r.items() if k} for r in csv.DictReader(io.StringIO(t))]


def kind(t):
    t = t or ''
    if '쉘터' in t:
        return '쉘터형'
    if re.search('폴|표지|포스트', t):
        return '표지판형'
    return ''


def num(t):
    m = re.search(r'\d+', t or '')
    return int(m.group()) if m else 0


def ll(la, lo):
    try:
        la, lo = float(la), float(lo)
    except ValueError:
        return None
    return (la, lo) if 33 < la < 39 and 124 < lo < 132 else None


# 자료마다 [이름, 종류, 좌표 또는 None, [찾을 주소들], 정차면 수]
def parse(i, pk):
    out = []
    for r in rows(pk):
        if pk == '15086412':
            out.append([r['위치명'], kind(r['종류']), ll(r['좌표(Poi_Y)'], r['좌표(Poi_X)']), ['서울특별시 %s %s' % (r['행정구'], r['도로명 주소']), '서울특별시 %s %s' % (r['행정구'], r['지번 주소'])], 0])
        elif pk == '15074713':
            out.append([r['인근 표적물'], '쉘터형' if r['가로시설물'] == 'TS' else '', None, [r['도로명'], r['지번주소']], 0])
        elif pk == '15074678':
            out.append([r['명칭'], '', None, [r['위 치']], 0])
        elif pk == '15048907':
            road = re.sub(r',.*$', '', r['사물주소'])
            out.append([r['사물명'], '', None, [road], 0])
        elif pk == '15084387':
            out.append([r['정류소명'], kind(r['유형']), None, ['대구광역시 %s %s' % (r['소 재 지(구별)'], r['소재지(주소)'])], 0])
        elif pk == '15077249':
            out.append([r['사물명'], kind(r['시설형태']), None, [r['사물주소']], 0])
        elif pk == '15087925':
            out.append([r['시설명'], kind(r['시설형태']), None, [r['도로명주소'], re.sub(r'^(\S+ \S+ \S+ [\d-]+).*$', r'\1', r['지번주소'])],
                        num(r['택시전용 정차면수(도로노면)']) + num(r['택시전용 정차면수(전용)'])])
        elif pk == '15126773':
            nm = r['설치장소명']
            out.append([nm, kind(r['설치형태']), ll(r['위도'], r['경도']), [r['소재지도로명주소'], r['소재지지번주소']], 0])
        elif pk == '15088028':
            out.append([r['택시승강장명'], kind(r['형태']), None, [re.sub(r'\s+', ' ', r['택시승차장 주소'])], 0])
        elif pk == '15169750':
            out.append([r['택시승강장명'], '', ll(r['위도'], r['경도']), [], 0])
        elif pk == '15098640':
            out.append([re.sub(r'\s*택시(승강장|승차대)$', '', r['택시승차대명']), kind(r['승차대유형']), ll(r['위도'], r['경도']), [r['도로명주소'], r['지번주소']], 0])
        elif pk == '15143630':
            out.append([r['상세위치'], kind(r['설치형태']), None, [r['소재지도로명주소'], r['소재지지번주소']], num(r['택시전용정차면수'])])
        elif pk == '15178376':
            out.append([r['위치명'], kind(r['유형']), None, [r['소재지주소']], 0])
    return out


MOIS = os.path.join(RAW, 'mois')
MOIS_I = 15   # 앱 TAXI_SRC 15번(13, 14는 공항)


def mois_rows():
    # [이름, 위도, 경도, 시도 시군구]
    nm, out = {}, []
    for f in glob.glob(os.path.join(MOIS, '*TAXIST_M.*.TXT')):
        for ln in open(f, encoding='cp949', errors='replace'):
            c = ln.rstrip(chr(13) + chr(10)).split('|')
            if len(c) > 1:
                nm[c[0]] = c[1].strip()
    for f in glob.glob(os.path.join(MOIS, '*TAXIST_ADRES.*.TXT')):
        for ln in open(f, encoding='cp949', errors='replace'):
            c = ln.rstrip(chr(13) + chr(10)).split('|')
            if len(c) < 16:
                continue
            try:
                la, lo = tm_inv(float(c[14]), float(c[15]), lat0=38.0, lon0=127.5, k0=0.9996, fe=1000000.0, fn=2000000.0, a=6378137.0, f=1 / 298.257222101)
            except ValueError:
                continue
            la, lo = math.degrees(la), math.degrees(lo)
            if 33 < la < 39 and 124 < lo < 132:
                out.append([nm.get(c[0], ''), la, lo, (c[4] + ' ' + c[5]).strip()])
    return out


def geocode(addr, cache, key):
    if addr in cache:
        return cache[addr]
    got = None
    for typ in ('road', 'parcel'):
        q = dict(service='address', request='getcoord', address=addr, type=typ, key=key, domain=DOMAIN, format='json', crs='epsg:4326')
        for t in range(3):
            time.sleep(0.15 if t == 0 else 5 * t)
            try:
                r = json.loads(urllib.request.urlopen('https://api.vworld.kr/req/address?' + urllib.parse.urlencode(q), timeout=30).read().decode('utf-8'))['response']
                if r.get('status') == 'OK':
                    p = r['result']['point']
                    got = [float(p['y']), float(p['x'])]
                break
            except Exception:
                pass
        if got:
            break
    cache[addr] = got
    return got


def main():
    os.makedirs(RAW, exist_ok=True)
    if '--local' not in sys.argv:
        for pk, _ in SRC:
            fetch(pk)
    kp = os.path.join(HERE, '..', 'vworld_key.txt')
    key = open(kp, encoding='utf-8').read().strip() if os.path.exists(kp) else ''
    cache = json.load(open(GEO, encoding='utf-8')) if os.path.exists(GEO) else {}
    tiles, seen, miss, per = {}, set(), [], {}
    for i, (pk, ag) in enumerate(SRC):
        n0 = 0
        for nm, kd, at, addrs, cnt in parse(i, pk):
            nm = re.sub(r'\s+', ' ', nm or '').strip()
            if not at:
                for a in addrs:
                    a = re.sub(r'\s+', ' ', a or '').strip()
                    if a and key:
                        p = geocode(a, cache, key)
                        if p and 33 < p[0] < 39 and 124 < p[1] < 132:
                            at = tuple(p)
                            break
            if not at:
                miss.append((ag, nm, addrs))
                continue
            y, x = round(at[0] * 1e5), round(at[1] * 1e5)
            if (y // 3, x // 3) in seen:   # 같은 자리(30m 안팎)에 두 번이면 하나만
                continue
            seen.add((y // 3, x // 3))
            k = '%d_%d' % (int(at[0] * 20 // 1), int(at[1] * 20 // 1))
            ex = {'n': cnt} if cnt else {}
            tiles.setdefault(k, []).append([y, x, nm or '택시 승강장', kd, i, ex] if ex else [y, x, nm or '택시 승강장', kd, i])
            n0 += 1
        per[ag] = n0
    # 전국 자료: 이미 넣은 승강장에서 50m 넘게 떨어진 것만(0.0005도 칸으로 이웃만 본다)
    near = {}
    for v in tiles.values():
        for r in v:
            near.setdefault((r[0] // 50, r[1] // 50), []).append((r[0], r[1]))
    n0 = dup = 0
    for nm, la, lo, area in mois_rows():
        y, x = round(la * 1e5), round(lo * 1e5)
        cy, cx = y // 50, x // 50
        if any((yy - y) ** 2 + ((xx - x) * 0.8) ** 2 < 45 ** 2 for dy in (-1, 0, 1) for dx in (-1, 0, 1) for yy, xx in near.get((cy + dy, cx + dx), ())):
            dup += 1
            continue
        near.setdefault((cy, cx), []).append((y, x))
        nm = re.sub(r'\s+', ' ', nm).strip()
        k = '%d_%d' % (int(la * 20 // 1), int(lo * 20 // 1))
        tiles.setdefault(k, []).append([y, x, nm or '택시 승강장', '', MOIS_I, {'a': area}])
        n0 += 1
    per['행정안전부 사물주소(전국)'] = n0
    print('전국 자료 중 이미 있는 승강장과 겹쳐 뺀 것', dup)
    json.dump(cache, open(GEO, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    if sum(per.values()) < 3000:
        raise SystemExit('택시 승강장이 너무 적다(%d).' % sum(per.values()))
    os.makedirs(OUT, exist_ok=True)
    for f in glob.glob(os.path.join(OUT, '*.json')):   # 폴더째 지우면 OneDrive가 잡고 있어 막힐 때가 있어 파일만 지운다
        os.remove(f)
    for k, v in tiles.items():
        v.sort(key=lambda a: (a[0], a[1]))
        with open(os.path.join(OUT, k + '.json'), 'w', encoding='utf-8', newline='') as f:
            json.dump(v, f, ensure_ascii=False, separators=(',', ':'))
    # 검색용 목록 하나(taxi/idx.json): 칸 파일 줄을 모두 모은 것. 앱의 검색이 한 번만 받는다(600곳 남짓이라 작다).
    allrows = [r for v in tiles.values() for r in v]
    allrows.sort(key=lambda a: (a[0], a[1]))
    with open(os.path.join(OUT, 'idx.json'), 'w', encoding='utf-8', newline='') as f:
        json.dump(allrows, f, ensure_ascii=False, separators=(',', ':'))
    for ag, n in per.items():
        print(ag, n)
    print('칸', len(tiles), '승강장', sum(per.values()), '자리 못 찾음', len(miss))
    for m in miss:
        print('  못 찾음', m[0], m[1], m[2])


main()

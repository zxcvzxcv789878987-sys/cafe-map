# -*- coding: utf-8 -*-
"""지도에 찍는 지하철역 목록(subway.js)을 만든다(2026-11-28, 지하철을 버스처럼).

재료(공식 자료만):
  1) 전국도시철도역사정보 표준데이터(국가철도공단, 철도 데이터 포털 엑셀): 역 이름, 노선, 좌표. cafe_info.py와 같은 주소에서 받는다.
  2) 국토교통부 TAGO 지하철정보(공공데이터포털 15098554): 역 이름으로 찾아 노선별 역 번호(시간표를 물을 때 쓴다)를 붙인다.

결과 한 줄: [경도*1e5, 위도*1e5, 이름, [[노선 이름, 색, TAGO 역 번호, 서울 실시간 여부], ...]]
  환승역은 같은 이름이 600m 안에 있으면 한 역으로 묶는다(노선마다 좌표가 조금씩 다르다). 좌표는 노선들의 가운데.

쓰는 법: python subway_build.py  (키는 datago_key.txt, 엑셀은 작업/info_src/subway.xlsx, 없으면 받는다)
"""
import json, math, os, re, sys, time, urllib.parse, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SRC = os.path.join(HERE, '작업', 'info_src')
UA = 'Mozilla/5.0 (cafemap data build)'
sys.stdout.reconfigure(encoding='utf-8')

# 철도 이름(노선번호) → 사람들이 부르는 노선 이름. 표준데이터는 경부선, 경원선처럼 철도 이름으로 적혀 있다.
LINE_BY_NO = {
    'I1101': '1호선', 'I4101': '1호선', 'I4102': '1호선', 'I4401': '1호선',
    'I1103': '3호선', 'I4106': '3호선', 'I1104': '4호선', 'I4103': '4호선', 'I4104': '4호선',
    'S1102': '2호선', 'S1121': '2호선', 'S1122': '2호선', 'S1105': '5호선', 'S1106': '6호선', 'S1107': '7호선',
    'S1108': '8호선', 'S4108': '8호선', 'S1109': '9호선',
    'I4105': '수인분당선', 'I28K1': '수인분당선', 'I11D1': '신분당선', 'I4108': '경의중앙선', 'I41K2': '경춘선',
    'I41K5': '경강선', 'I41WS': '서해선', 'I28A1': '공항철도', 'L11SL': '신림선', 'L11UI': '우이신설선',
    'L41E1': '에버라인', 'L41G1': '김포골드라인', 'L41U1': '의정부경전철',
    'S2801': '인천1호선', 'S2802': '인천2호선', 'S28M1': '인천자기부상',
    'S2601': '부산1호선', 'S2602': '부산2호선', 'S2603': '부산3호선', 'L2604': '부산4호선', 'L48B1': '부산김해경전철', 'I26K6': '동해선',
    'S2701': '대구1호선', 'S2702': '대구2호선', 'S2703': '대구3호선', 'I27K7': '대경선',
    'S2901': '광주1호선', 'S3001': '대전1호선',
}
# 노선 색(각 운영기관이 노선도에 쓰는 색).
COLOR = {
    '1호선': '#0052A4', '2호선': '#00A84D', '3호선': '#EF7C1C', '4호선': '#00A5DE', '5호선': '#996CAC', '6호선': '#CD7C2F',
    '7호선': '#747F00', '8호선': '#E6186C', '9호선': '#BDB092', '수인분당선': '#F5A200', '신분당선': '#D4003B', '경의중앙선': '#77C4A3',
    '경춘선': '#0C8E72', '경강선': '#0054A6', '서해선': '#8FC31F', '공항철도': '#0090D2', '신림선': '#6789CA', '우이신설선': '#B0CE18',
    '에버라인': '#56AD2D', '김포골드라인': '#A17800', '의정부경전철': '#FDA600', '인천1호선': '#7CA8D5', '인천2호선': '#ED8B00',
    '인천자기부상': '#FFCD12', '부산1호선': '#F06A00', '부산2호선': '#81BF48', '부산3호선': '#BB8C00', '부산4호선': '#217DCB',
    '부산김해경전철': '#8652A1', '동해선': '#0066B3', '대구1호선': '#D93F5C', '대구2호선': '#00AA80', '대구3호선': '#FFB100',
    '대경선': '#3A8AC4', '광주1호선': '#009088', '대전1호선': '#007448', 'GTX-A': '#9A6292',
}
# 표준데이터의 이름이 지금 역 이름과 다른 것(B896, 2026-12-23). (표준데이터 이름, 노선) → 지금 이름
#  서해구청: 2026년 7월 1일에 서구청에서 바뀜(인천시 고시 2026-156호). TAGO와 레일포털도 서해구청이다.
#  신길온천: 표준데이터는 능길역이지만 이름 바꾸기가 법원 결정으로 멈춰 역과 노선도, TAGO, 레일포털, 서울 실시간이 모두 신길온천이다.
#   이름이 달라 TAGO 역 번호를 못 붙였고, 그래서 이 두 역은 도착 정보와 시간표가 비어 있었다.
NAME_NOW = {('서구청', '인천2호선'): '서해구청', ('능길역', '4호선'): '신길온천', ('능길역', '수인분당선'): '신길온천'}
# TAGO에 다른 이름으로 있는 역(7호선 이수는 TAGO에 총신대입구(이수)).
TAGO_NAME = {('이수', '7호선'): '총신대입구'}
# 서울 열린데이터광장 실시간 도착정보가 주는 노선(서울시 안의 역만). 그 밖은 시간표로 "예정"을 보여 준다.
SEOUL_RT = {'1호선', '2호선', '3호선', '4호선', '5호선', '6호선', '7호선', '8호선', '9호선', '수인분당선', '신분당선', '경의중앙선',
            '경춘선', '공항철도', '우이신설선', '서해선', '경강선', '신림선'}
# TAGO 역 번호 앞머리로 지역을 가른다(같은 이름의 역이 여러 도시에 있다: 시청, 중앙, 동대구 등).
REGION_PREFIX = {'부산': ('MTRBS', 'MTRBG', 'MTRKRK6'), '대구': ('MTRDG', 'MTRKRK7'), '광주': ('MTRGJ',), '대전': ('MTRDJ',)}


def region_of(line):
    for r in ('부산', '대구', '광주', '대전'):
        if line.startswith(r):
            return r
    if line == '동해선':
        return '부산'
    if line == '대경선':
        return '대구'
    return '수도권'


def short(n):
    """괄호(부역명)와 끝의 '역'을 뗀 이름. 표준데이터는 철도공사 역에 '연천역'처럼 '역'이 붙어 있고 TAGO는 '서울역'만 붙어 있다."""
    n = re.sub(r'\(.*?\)', '', n).strip()
    return n[:-1] if len(n) > 2 and n.endswith('역') else n


def show_name(n):
    """지도와 창에 쓰는 이름. 서울역만 '역'을 붙인다(그냥 '서울'은 어색하다)."""
    n = short(n)
    return '서울역' if n == '서울' else n


def norm_line(t):
    """노선 이름을 견주기 쉽게: 공백, '선', '도시철도', '지하철', '경전철' 같은 말을 뗀다."""
    t = re.sub(r'\s', '', t or '')
    for w in ('도시철도', '지하철', '광역철도', '경량'):
        t = t.replace(w, '')
    return t.replace('호선', '').replace('선', '').replace('라인', '')


# 표준데이터 좌표가 크게 틀린 역(2026-12-02 서울시 역사마스터 정보 OA-21232와 맞대어 찾음, 값도 역사마스터).
#  양원역: 표준데이터에 위도 36.96, 경도 129.09(경북)로 적혀 있음. 주소는 서울 중랑구 송림길 147.
#  나머지 서울 역은 역사마스터와 1.6km 안으로 맞음(입구와 가운데 차이 정도라 그대로 둠).
# B993(2026-12-24) 전국의 역을 서울시 역사마스터, 출구 자리, 표준데이터에 적힌 주소와 맞대어 네 곳을 더 찾음. 이 넷 말고는 220m 넘게 다른 역이 없다.
#  마곡(5호선)은 발산역 자리(1.1km), 이촌(4호선)은 신용산역 자리(0.9km), 동래(동해선)는 1, 4호선 동래역 자리(1.5km)로 적혀 있었다. 동구릉은 출구에서 250m 떨어져 있었다.
#  값은 역사마스터. 부산 동래역은 역사마스터에 없어 표준데이터의 주소(부산 동래구 낙민동 130-4) 자리.
FIX = {('양원역', '경의중앙선'): (37.606596, 127.107906), ('마곡', '5호선'): (37.560183, 126.825448), ('이촌(국립중앙박물관)', '4호선'): (37.52229, 126.97473),
       ('동구릉', '8호선'): (37.61105, 127.13793), ('동래역', '동해선'): (35.197216, 129.091215)}


def read_rows():
    p = os.path.join(SRC, 'subway.xlsx')
    if not os.path.exists(p):
        os.makedirs(SRC, exist_ok=True)
        req = urllib.request.Request('https://data.kric.go.kr/rips/dataset/download.file?type=filedata&id=32&operation=1',
                                     headers={'User-Agent': UA, 'Referer': 'https://data.kric.go.kr/rips/M_01_01/detail.do?id=32'})
        data = urllib.request.urlopen(req, timeout=120).read()
        if data[:2] != b'PK':
            raise RuntimeError('지하철역 파일이 엑셀이 아니다.')
        open(p, 'wb').write(data)
    import openpyxl
    ws = openpyxl.load_workbook(p, read_only=True, data_only=True).active
    rows = [[('' if c is None else str(c)) for c in r] for r in ws.iter_rows(values_only=True)]
    h = rows[0]
    ix = {k: h.index(k) for k in ('역사명', '노선번호', '노선명', '역위도', '역경도', '운영기관명')}
    out, skip = [], {}
    for r in rows[1:]:
        no = r[ix['노선번호']].strip()
        line = LINE_BY_NO.get(no)
        if not line:
            skip[no + ' ' + r[ix['노선명']]] = skip.get(no + ' ' + r[ix['노선명']], 0) + 1
            continue
        try:
            la, lo = float(r[ix['역위도']]), float(r[ix['역경도']])
        except ValueError:
            continue
        # 경춘선 상봉, 중랑, 광운대는 노선번호가 경의중앙선(I4108)으로 적혀 있다. 노선 이름을 믿는다(B896)
        if r[ix['노선명']].strip() == '경춘선':
            line = '경춘선'
        nm = r[ix['역사명']].strip()
        la, lo = FIX.get((nm, line), (la, lo))
        out.append({'name': NAME_NOW.get((nm, line), nm), 'line': line, 'la': la, 'lo': lo})
    if skip:
        print('노선 이름을 모르는 줄(빠짐):', skip)
    out += gtx_rows()
    return out + rail_rows(out)


# GTX-A(B214, 2026-12-11): 국가철도공단 표준데이터(2026-06-18 기준)에 GTX-A가 없다. 서울시 역사마스터 정보(열린데이터광장 OA-21232,
#  subwayStationMaster)에는 "수도권 광역급행철도"로 10곳이 좌표와 함께 있어 그것을 쓴다. 키는 카페지도-서버/seoul_key.txt(서버 SEOUL_KEY).
#  받은 것은 작업/info_src/seoul_station_master.json에 둔다. 아직 서지 않는 역(삼성)은 TAGO 역 번호가 없어서 main()에서 뺀다.
GTX_NAME = {'운정': '운정중앙'}   # 역사마스터 이름 → 실제 역 이름(TAGO와 역 안내 이름)


def gtx_rows():
    p = os.path.join(SRC, 'seoul_station_master.json')
    if not os.path.exists(p):
        k = open(os.path.join(ROOT, '카페지도-서버', 'seoul_key.txt'), encoding='utf-8').read().strip()
        d = json.load(urllib.request.urlopen('http://openapi.seoul.go.kr:8088/%s/json/subwayStationMaster/1/1000/' % k, timeout=60))
        json.dump(d['subwayStationMaster']['row'], open(p, 'w', encoding='utf-8'), ensure_ascii=False)
    rows = json.load(open(p, encoding='utf-8'))
    return [{'name': GTX_NAME.get(x['BLDN_NM'], x['BLDN_NM']), 'line': 'GTX-A', 'la': float(x['LAT']), 'lo': float(x['LOT']), 'gtx': 1}
            for x in rows if x['ROUTE'] == '수도권 광역급행철도']


# 표준데이터에 역은 있는데 그 역에 서는 노선 하나가 빠진 것(B896, 2026-12-23: 용산역 경의중앙선, 청량리역 수인분당선과 경춘선, 회기역 경춘선, 까치산역 2호선).
#  레일포털 "도시철도 전체노선정보"(작업/kric/routes.json, subway_lines_build.py가 받는다)에 그 노선의 역으로 적혀 있고
#  같은 이름의 역이 표준데이터의 다른 노선에 있으면 그 역에 노선을 더한다. 좌표는 그 역의 것을 쓰고 역의 가운데 셈에는 넣지 않는다(더한 노선 때문에 역 자리가 움직이지 않게).
def rail_rows(rows):
    from subway_lines_build import LINE, NAME, RAW
    if not os.path.exists(RAW):
        print('레일포털 노선정보가 없어 빠진 노선을 못 찾음:', RAW)
        return []
    k = lambda n: re.sub(r'[·.\s]', '', short(n))
    reg = lambda line: region_of(line)
    have, by = set(), {}
    for r in rows:
        nm = TAGO_NAME.get((r['name'], r['line']), r['name'])
        have.add((k(nm), r['line']))
        by.setdefault((k(r['name']), reg(r['line'])), r)
    out = []
    for code, L in json.load(open(RAW, encoding='utf-8')).items():
        line = LINE.get(code)
        for x in L if line else []:
            n = k(NAME.get((line, x['stinNm']), x['stinNm']))
            r = by.get((n, reg(line)))
            if (n, line) not in have and r:
                have.add((n, line))
                out.append({'name': r['name'], 'line': line, 'la': r['la'], 'lo': r['lo'], 'rail': 1})
    print('레일포털로 더한 노선:', [(r['name'], r['line']) for r in out])
    return out


def dist(a, b, c, d):
    k = math.cos(math.radians((a + c) / 2))
    return math.hypot((a - c) * 111320, (b - d) * 111320 * k)


TAGO = 'https://apis.data.go.kr/1613000/SubwayInfo/GetKwrdFndSubwaySttnList'


def tago_search(key, name, cache):
    if name in cache:
        return cache[name]
    url = TAGO + '?serviceKey=' + key + '&_type=json&numOfRows=100&subwayStationName=' + urllib.parse.quote(name)
    for t in range(3):
        try:
            d = json.load(urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=30))
            it = (d['response']['body'].get('items') or {}) or {}
            it = it.get('item', []) if isinstance(it, dict) else []
            if isinstance(it, dict):
                it = [it]
            cache[name] = it
            return it
        except Exception as e:  # 잠깐 실패하면 다시
            err = e
            time.sleep(1 + t)
    raise RuntimeError('TAGO 실패 %s: %s' % (name, err))


# TAGO 노선 이름이 표준데이터와 다르게 적힌 것(TAGO 이름 → 우리 노선 이름 후보).
TAGO_ALIAS = {'GTX-A': 'GTX-A', '자기부상': '인천자기부상', '동해': '동해선','공항': '공항철도', '수인분당': '수인분당선', '신분당': '신분당선', '김포골드라인': '김포골드라인', '에버라인': '에버라인',
              '의정부': '의정부경전철', '우이신설': '우이신설선', '신림': '신림선', '경의중앙': '경의중앙선', '경춘': '경춘선', '경강': '경강선', '서해': '서해선'}


def tago_line_ok(tago_name, tago_id, line):
    """TAGO 한 줄이 우리 노선과 같은지. 지역 앞머리부터 보고, 이름을 견준다."""
    reg = region_of(line)
    if reg != '수도권':
        if not tago_id.startswith(REGION_PREFIX[reg]):
            return False
        num = re.sub(r'\D', '', line)
        if line in ('동해선', '대경선', '부산김해경전철'):
            return norm_line(tago_name) in norm_line(line) or norm_line(line) in norm_line(tago_name)
        return re.sub(r'\D', '', tago_name) == num
    if any(tago_id.startswith(p) for ps in REGION_PREFIX.values() for p in ps):
        return False
    a, b = norm_line(TAGO_ALIAS.get(tago_name, tago_name)), norm_line(line)
    return a == b


def main():
    key = open(os.path.join(HERE, 'datago_key.txt'), encoding='utf-8').read().strip()
    rows = read_rows()
    print('표준데이터 줄', len(rows))
    cache_p = os.path.join(SRC, 'tago_subway_cache.json')
    cache = json.load(open(cache_p, encoding='utf-8')) if os.path.exists(cache_p) else {}
    miss = []
    for k, r in enumerate(rows):
        cands = []
        # 가운뎃점이 든 이름(시청·용인대)은 TAGO에 점(.)으로 적혀 있어 앞마디로 찾고, 견줄 때는 점들을 뗀다.
        same = lambda a, b: re.sub(r'[·.\s]', '', short(a)) == re.sub(r'[·.\s]', '', short(b))
        nm = TAGO_NAME.get((r['name'], r['line']), r['name'])
        for q in dict.fromkeys([short(nm), re.sub(r'\(.*?\)', '', nm).strip(), re.split(r'[·.]', short(nm))[0]]):
            cands += [c for c in tago_search(key, q, cache) if same(c['subwayStationName'], nm)]
        cands = list({c['subwayStationId']: c for c in cands}.values())
        ok = [c for c in cands if tago_line_ok(c['subwayRouteName'], c['subwayStationId'], r['line'])]
        # 철도 이름 하나에 노선이 둘인 곳: 경원선 용산~망우(이촌, 옥수, 왕십리 등)는 경의중앙선이 다니고,
        #  표준데이터의 경의중앙선 번호에 든 광운대는 경춘선이 다닌다. 원래 노선이 TAGO에 없으면 이 순서로 바꿔 본다.
        for alt in ({'1호선': ['경의중앙선'], '경의중앙선': ['경춘선']}.get(r['line'], []) if not ok else []):
            ok = [c for c in cands if tago_line_ok(c['subwayRouteName'], c['subwayStationId'], alt)]
            if ok:
                r['line'] = alt
                break
        # 같은 노선에 번호가 둘(지선 등)이면 다 둔다.
        r['ids'] = sorted(set(c['subwayStationId'] for c in ok))
        if not r['ids']:
            miss.append((r['name'], r['line'], [(c['subwayStationId'], c['subwayRouteName']) for c in cands]))
        if k % 100 == 0:
            json.dump(cache, open(cache_p, 'w', encoding='utf-8'), ensure_ascii=False)
    json.dump(cache, open(cache_p, 'w', encoding='utf-8'), ensure_ascii=False)
    # GTX-A는 TAGO 번호가 있는 역만 둔다(아직 서지 않는 삼성역은 번호가 없다).
    gone = [r['name'] for r in rows if r.get('gtx') and not r['ids']]
    rows = [r for r in rows if not (r.get('gtx') and not r['ids'])]
    miss = [m for m in miss if not (m[1] == 'GTX-A' and m[0] in gone)]
    if gone:
        print('GTX-A 가운데 TAGO 번호가 없어 뺀 역(아직 안 섬):', gone)
    print('TAGO 번호를 못 붙인 줄', len(miss))
    for m in miss:
        print('  ', m)
    # 같은 이름 600m 안은 한 역으로. B993: 전에는 800m라 갈아탈 수 없는 신촌역 둘(2호선과 경의중앙선, 700m)이 묶여 아무 역도 없는 가운데에 찍혔다. 갈아타는 역은 멀어도 410m(서울역)
    groups = []
    for r in rows:
        nm = show_name(r['name'])
        g = next((g for g in groups if g['name'] == nm and dist(g['la'], g['lo'], r['la'], r['lo']) < 600), None)
        if not g:
            g = {'name': nm, 'la': r['la'], 'lo': r['lo'], 'rows': []}
            groups.append(g)
        g['rows'].append(r)
        own = [x for x in g['rows'] if not x.get('rail')]   # B896 레일포털로 더한 노선은 자리 셈에서 뺀다
        g['la'] = sum(x['la'] for x in own) / len(own)
        g['lo'] = sum(x['lo'] for x in own) / len(own)
    order = list(COLOR)
    out = []
    for g in groups:
        lines = {}
        for r in g['rows']:
            L = lines.setdefault(r['line'], [r['line'], COLOR[r['line']], [], 1 if r['line'] in SEOUL_RT else 0])
            L[2] = sorted(set(L[2]) | set(r['ids']))
        ls = sorted(lines.values(), key=lambda L: order.index(L[0]))
        for L in ls:
            L[2] = ','.join(L[2])
        out.append([round(g['lo'] * 1e5), round(g['la'] * 1e5), g['name'], ls])
    out.sort(key=lambda s: (s[1], s[0]))
    js = '// 지하철역(데이터 만들기/subway_build.py가 만듦). [경도*1e5, 위도*1e5, 이름, [[노선, 색, TAGO 역 번호, 서울 실시간]]]\nwindow.SUBWAY=' + \
         json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n'
    open(os.path.join(ROOT, 'subway.js'), 'w', encoding='utf-8').write(js)
    print('역', len(out), '곳, subway.js', len(js.encode('utf-8')) // 1024, 'KB')
    import sys as _s, os as _o; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); from stamp import stamp; stamp('sub')   # 지도 자료 창의 역 갱신일(dates.js). subway.js와 같이 커밋한다


if __name__ == '__main__':
    main()

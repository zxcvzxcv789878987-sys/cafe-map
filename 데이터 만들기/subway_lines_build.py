# 지하철 노선의 역 순서(subway_lines.js)를 만든다(2026-12-02, B9 세로 노선 창과 지도로 노선보기).
#
# 재료(공식 자료만):
#  1) 국가철도공단 철도 데이터 포털(레일포털) "도시철도 전체노선정보"(trainUseInfo/subwayRouteInfo): 노선별 역 순서(stinConsOrdr).
#     키는 카페지도-서버/kric_key.txt(서버 비밀값 KRIC_KEY와 같음). 레일포털 요청: 하루 한 번만 받기. 그래서 받은 것을 작업/kric/routes.json에 두고,
#     --fetch를 줄 때만 다시 받는다.
#  2) subway.js(우리 역 목록, subway_build.py): 레일포털 역을 이름과 노선으로 우리 역에 잇는다.
#
# 갈래: 레일포털은 갈래가 있는 노선(1호선 구로 뒤 경인선과 경부선, 2호선 성수지선 등)에서 같은 순번에 두 역을 적는다.
#  그래서 각 역을 바로 앞 순번(없으면 그 앞)의 역 가운데 가장 가까운 역과 잇는다. 그렇게 생긴 선(e)이 노선 모양이다.
#  레일포털의 순번이 노선 모양과 다른 곳은 JOIN에 적어 바로잡는다(B896).
#
# 결과: window.SUBWAY_LINES = { 노선 이름: { n: [[SUBWAY 순번, 레일포털 순번], ...], e: [[n의 순번 a, n의 순번 b], ...], o: 한쪽으로만 다니는 이음 [[앞 역, 다음 역], ...](6호선 응암 순환만) } }
# 사용법: python -X utf8 subway_lines_build.py [--fetch]
import json, math, os, re, sys, time, urllib.parse, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
RAW = os.path.join(HERE, '작업', 'kric', 'routes.json')
KEY = os.path.join(os.path.dirname(ROOT), '카페지도-서버', 'kric_key.txt')
sys.stdout.reconfigure(encoding='utf-8')

# 레일포털 권역 코드/노선 코드 → 우리 노선 이름(subway_build.py의 이름)
LINE = {}
for k in range(1, 10):
    LINE['01/%d' % k] = '%d호선' % k
LINE.update({'01/A1': '공항철도', '01/D1': '신분당선', '01/E1': '에버라인', '01/G1': '김포골드라인', '01/I1': '인천1호선', '01/I2': '인천2호선',
             '01/K1': '수인분당선', '01/K2': '경춘선', '01/K4': '경의중앙선', '01/K5': '경강선', '01/WS': '서해선', '01/L1': '신림선',
             '01/UI': '우이신설선', '01/U1': '의정부경전철', '01/M1': '인천자기부상',
             '02/1': '부산1호선', '02/2': '부산2호선', '02/3': '부산3호선', '02/4': '부산4호선', '02/B1': '부산김해경전철', '02/K6': '동해선',
             '03/1': '대구1호선', '03/2': '대구2호선', '03/3': '대구3호선', '03/K7': '대경선', '04/1': '광주1호선', '05/1': '대전1호선'})


# 레일포털 이름 → 우리 역 이름(B896)
NAME = {('인천자기부상', '인천공항1터미널'): '인천국제공항'}
# 순번으로는 알 수 없는 이음: 노선 → {역: 이어질 역}. 경의중앙선 서울역 갈래(신촌, 서울역)는 레일포털 순번이 한국항공대 다음(21, 22)으로 적혀 있지만 가좌에서 갈라진다
#  (2026-12-23 TAGO 시간표: 서울역행이 가좌와 신촌에 똑같이 29대 선다).
JOIN = {'경의중앙선': {'신촌': '가좌'}}
# 한쪽으로만 도는 구간: 노선 → [도는 차례, 끊을 이음, 이을 역]. 6호선은 응암에서 역촌, 불광, 독바위, 연신내, 구산을 지나 응암으로 돌아온 뒤 새절로 간다.
#  레일포털 순번(응암 1 ... 구산 6, 새절 7)만 보고 구산과 새절을 바로 이어서, 새절의 응암 쪽이 구산부터 거꾸로 나왔다(2026-12-23 서울 실시간 자료의 앞 역과 맞대어 확인).
LOOP = {'6호선': [['응암', '역촌', '불광', '독바위', '연신내', '구산', '응암'], ['구산', '새절'], ['응암', '새절']]}


def fetch():
    key = open(KEY, encoding='utf-8').read().strip()
    out = {}
    for code in LINE:
        m, l = code.split('/')
        u = ('https://openapi.kric.go.kr/openapi/trainUseInfo/subwayRouteInfo?serviceKey=' + urllib.parse.quote(key, safe='') +
             '&format=json&mreaWideCd=' + m + '&lnCd=' + urllib.parse.quote(l))
        d = json.loads(urllib.request.urlopen(u, timeout=40).read().decode('utf-8', 'replace'))
        out[code] = d.get('body') or []
        time.sleep(.3)
    os.makedirs(os.path.dirname(RAW), exist_ok=True)
    json.dump(out, open(RAW, 'w', encoding='utf-8'), ensure_ascii=False)


def short(n):
    n = re.sub(r'\(.*?\)', '', str(n or '')).strip()
    return n[:-1] if len(n) > 2 and n.endswith('역') else n


def key(n):
    return re.sub(r'[·.\s]', '', short(n))


def dist(a, b):
    k = math.cos(math.radians(a[1] / 1e5))
    return math.hypot((a[0] - b[0]) * k, a[1] - b[1]) * 1.1132   # 미터


def main():
    if '--fetch' in sys.argv or not os.path.exists(RAW):
        fetch()
    raw = json.load(open(RAW, encoding='utf-8'))
    s = open(os.path.join(ROOT, 'subway.js'), encoding='utf-8').read()
    SUB = json.loads(s[s.index('=[') + 1:s.rindex(';')])
    by = {}
    for i, st in enumerate(SUB):
        for L in st[3]:
            by.setdefault((L[0], key(st[2])), []).append(i)
    out, miss = {}, []
    for code, rows in raw.items():
        ln = LINE.get(code)
        if not ln:
            continue
        nodes, seen, codes = [], set(), []
        for r in sorted(rows, key=lambda x: (x['stinConsOrdr'], x['stinCd'])):
            c = by.get((ln, key(NAME.get((ln, r['stinNm']), r['stinNm']))))
            if not c:
                miss.append(ln + ' ' + r['stinNm']); continue
            i = c[0]
            if i in seen:
                continue
            seen.add(i)
            nodes.append([i, int(r['stinConsOrdr'])])
            m = re.match(r'\d+$', str(r.get('stinCd') or ''))
            codes.append(int(m.group()) if m else None)
        if len(nodes) < 2:
            continue
        # 좌표가 크게 틀린 역은 뺀다(2026-12-02: 표준데이터의 경의중앙선 양원역이 경북에 찍혀 있어 노선이 끊겼다). 앞뒤 두 순번 안의 역이 모두 40km 밖이면 틀린 것.
        pos = [(SUB[i][0], SUB[i][1]) for i, _ in nodes]
        bad = [a for a, (_, o) in enumerate(nodes) if min([dist(pos[a], pos[b]) for b, (_, o2) in enumerate(nodes) if o2 != o and abs(o2 - o) <= 2] or [0]) > 40000]
        for a in reversed(bad):
            miss.append(ln + ' ' + SUB[nodes[a][0]][2] + '(좌표 틀림)')
            del nodes[a]; del codes[a]
        pos = [(SUB[i][0], SUB[i][1]) for i, _ in nodes]
        code = codes
        edges, late = [], []
        fix = JOIN.get(ln, {})
        for a, (i, o) in enumerate(nodes):
            if SUB[i][2] in fix:   # 다른 이음 뒤에 붙인다(앱이 갈래에서 먼저 적힌 이음을 고른다)
                late.append([[SUB[j][2] for j, _ in nodes].index(fix[SUB[i][2]]), a])
                continue
            for back in (1, 2, 3):
                cand = [b for b, (_, o2) in enumerate(nodes) if o2 == o - back]
                if cand:
                    # 같은 갈래의 역은 역 코드가 이어진다(2호선 한양대 209와 뚝섬 210, 성수지선 용답 244). 코드 차이가 5 안인 역이 있으면 그 역,
                    #  없으면 가장 가까운 역(2026-12-02: 거리만 보면 한양대가 용답에 이어졌다).
                    cc = [(abs(code[a] - code[b]), b) for b in cand if code[a] is not None and code[b] is not None]
                    #  번호가 이어져도 가장 가까운 역보다 세 배 넘게 멀면 다른 갈래다(B896, 5호선 강일 2562는 개롱 2559와 번호가 가깝지만 7.5km 떨어져 있고, 실제로는 0.9km 앞의 상일동 2554에서 이어진다).
                    near = min(dist(pos[a], pos[b]) for b in cand)
                    cc = [x for x in cc if x[0] <= 5 and dist(pos[a], pos[x[1]]) <= near * 3]
                    b = min(cc)[1] if cc else min(cand, key=lambda b: dist(pos[a], pos[b]))
                    if dist(pos[a], pos[b]) < 40000:   # 대경선 서대구와 왜관 사이가 15km 넘음
                        edges.append([b, a])
                    break
        edges += late
        # 2호선은 순환선이라 맨 끝(을지로입구)과 맨 앞(시청)을 잇는다.
        if ln == '2호선':
            nm = {SUB[i][2]: a for a, (i, _) in enumerate(nodes)}
            if '을지로입구' in nm and '시청' in nm:
                edges.append([nm['을지로입구'], nm['시청']])
        out[ln] = {'n': nodes, 'e': edges}
        if ln in LOOP:
            ring, cut, add = LOOP[ln]
            nm = {SUB[i][2]: a for a, (i, _) in enumerate(nodes)}
            one = [[nm[a], nm[b]] for a, b in zip(ring, ring[1:])]
            out[ln]['e'] = [e for e in edges if set(e) != {nm[x] for x in cut}] + [p for p in one if p not in edges and p[::-1] not in edges] + [[nm[x] for x in add]]
            out[ln]['o'] = one
    # GTX-A(B214, 2026-12-11): 레일포털 노선정보에 없다. 국토부 TAGO 역 번호가 운정중앙 101부터 동탄 111까지 차례로 붙어 있어(MTRGXAX101, MTRSRAX111)
    #  그 번호를 순번으로 쓴다. 서울역(106)과 수서(108) 사이는 아직 안 다녀서(2027년 상반기 개통 예정) 잇지 않는다.
    gx = sorted((int(L[2][-3:]), i) for i, st in enumerate(SUB) for L in st[3] if L[0] == 'GTX-A' and L[2][-3:].isdigit())
    if len(gx) >= 2:
        out['GTX-A'] = {'n': [[i, o] for o, i in gx],
                        'e': [[a - 1, a] for a in range(1, len(gx)) if not (gx[a - 1][0] <= 106 and gx[a][0] >= 108)]}
    body = '// 지하철 노선의 역 순서(데이터 만들기/subway_lines_build.py, 레일포털 도시철도 전체노선정보). n: [[SUBWAY 순번, 레일포털 순번]], e: 이웃한 역 짝(n의 순번), o: 한쪽으로만 다니는 짝(앞 역, 다음 역)\nwindow.SUBWAY_LINES=' + \
           json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n'
    open(os.path.join(ROOT, 'subway_lines.js'), 'w', encoding='utf-8').write(body)
    print('노선', len(out), '역 이음', sum(len(v['n']) for v in out.values()), '못 이은 역', len(miss), miss[:30], len(body) // 1024, 'KB')


if __name__ == '__main__':
    main()

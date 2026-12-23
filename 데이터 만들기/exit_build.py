# 빠른 하차(B973, 2026-12-24): 서울교통공사가 맡지 않은 역의 에스컬레이터, 승강기와 가까운 칸-문을 앱용 exits.js로 만든다.
#  앱의 빠른 하차(D19)는 서울교통공사 자료(중계 서버 /fastexit, 1~8호선 역)만 써서 수원, 성균관대 같은 코레일 역과 다른 도시에는 나오지 않았다.
# 자료: 국가철도공단이 레일포털(data.kric.go.kr)에 올린 전국 도시광역철도 역사 에스컬레이터 현황(932), 엘리베이터 현황(933), 2025-12-30 판.
#  받은 파일은 데이터 만들기/작업/lift 에 둔다(사용자가 2026-12-24에 내려받기를 허락함).
#  상세 위치 칸에 "(1F)의왕역 방향 6-2출입문 앞"처럼 적힌 줄에서 방향(다음 역이나 종착역)과 칸-문을 읽는다. 방향이나 칸이 없는 줄은 쓰지 않는다.
# 한 줄: EXITS["노선|역"] = [[방면 역, 'E'(에스컬레이터) 또는 'L'(승강기), '칸-문'], ...]. 방면이 ''이면 이 역에서 끝나는 열차.
#  노선과 역 이름은 앱의 fastLine, fastSta와 같게 줄인다. 서울교통공사 자료에 있는 역은 계단까지 있는 그 자료를 쓰도록 넣지 않는다(작업/lift/fstexit_all.json).
# 역 이름은 가운뎃점과 마침표도 뺀다(경성대·부경대, 4.19민주묘지).
# 실행: python -I -X utf8 "데이터 만들기/exit_build.py" [검사]
import collections, json, os, re, sys, warnings

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '작업', 'lift')
ROOT = os.path.join(HERE, '..')
OUT = os.path.join(ROOT, 'exits.js')

DOOR = re.compile(r'(?<![\d-])(\d{1,2})\s*-\s*([1-4])(?![\d-])')
DIR = re.compile(r'([가-힣A-Za-z0-9·./,]+?(?:\([^)]*\))?)\s*(?:행\s*(?:방향|방면|뱡향)|방향|방면|뱡향|벙향|방행|행(?=\s|승|$|\())')
LINES = {'분당선': '수인분당', '수인선': '수인분당', '수인분당선': '수인분당', '진접선': '4호', '공항철도선': '공항철도', '부산김해선': '부산김해경전철', '에버라인': '에버', '의정부': '의정부경전철', 'GTX-A노선': 'GTX-A'}
# 자료의 이름 → 앱의 이름(노선마다). 없는 이름은 버린다
NAMES = {('공항철도', '인천공항'): '인천공항1터미널', ('4호', '당고개'): '불암산', ('광주1호', '학동'): '학동증심사입구', ('대전1호', '정부청'): '정부청사', ('대구3호', '어린이회관'): '어린이세상',
         ('대구3호', '대공원'): '수성알파시티', ('대구2호', '대공원'): '수성알파시티', ('대구2호', '성서산단'): '성서산업단지', ('인천2호', '서구청'): '서해구청', ('동해', '원동'): '부산원동', ('7호', '뚝섬유원지'): '자양',
         ('2호', '서울대'): '서울대입구', ('부산4호', '미남광장'): '미남', ('부산4호', '반여농산물'): '반여농산물시장', ('부산4호', '반여'): '반여농산물시장', ('부산2호', '경성대부경대'): '경성대·부경대',
         ('부산2호', '국제금융부산은행'): '국제금융센터·부산은행', ('부산2호', '국제금융센터'): '국제금융센터·부산은행', ('부산1호', '해수욕장'): '다대포해수욕장', ('7호', '용마산'): '용마산'}


# 상행, 하행으로만 적힌 역 가운데 두 이름(서울 쪽이 상행, 노선 번호 순서)이 어느 쪽인지 갈리지 않는 역: (상행 다음 역, 하행 다음 역)
UPDOWN = {('1호', '동인천'): ('도원', '인천'), ('1호', '부평'): ('부개', '백운'), ('1호', '제물포'): ('도화', '도원'), ('1호', '중동'): ('부천', '송내'), ('1호', '금정'): ('명학', '군포'),
          ('4호', '산본'): ('금정', '수리산'), ('4호', '정부과천청사'): ('과천', '인덕원'), ('경의중앙', '양정'): ('도농', '덕소'), ('7호', '상동'): ('부천시청', '삼산체육관'), ('7호', '삼산체육관'): ('상동', '굴포천')}
# 열차가 끝나는 역(방면이 '' 인 줄을 두는 역). 다른 역의 '종착'이나 제 역 이름은 잘못 적힌 것이라 뺀다
ENDS = {('경강', '판교'), ('경춘', '춘천'), ('공항철도', '서울'), ('공항철도', '인천공항2터미널'), ('대구2호', '영남대'), ('대구3호', '용지'), ('부산1호', '노포'), ('부산1호', '다대포해수욕장'), ('신분당', '광교'),
        ('신분당', '신사'), ('인천1호', '검단호수공원'), ('인천1호', '계양'), ('인천2호', '검단오류'), ('인천2호', '운연')}
# 길이 갈라지는 역: 어느 쪽 열차인지 앱이 모르므로 갈라지는 두 방면에 다 있는 칸만 둔다
FORK = {('1호', '구로'): ('구일', '가산디지털단지'), ('1호', '병점'): ('세마', '서동탄'), ('경의중앙', '가좌'): ('홍대입구', '신촌')}
# 자료 안에서 칸과 남북이 서로 어긋나는 역(매탄권선: 북쪽이라 적힌 칸이 셈으로는 남쪽 끝)
# 칸 수(앞뒤로 뒤집힌 칸을 셈할 때)
CARS = {'1호': 10, '3호': 10, '4호': 10, '7호': 8, '8호': 6, '9호': 6, 'GTX-A': 8, '경강': 4, '경의중앙': 8, '경춘': 8, '공항철도': 6, '광주1호': 4, '대경': 2, '대구1호': 6, '대구2호': 6, '대구3호': 3, '대전1호': 4,
        '동해': 4, '부산1호': 8, '부산2호': 6, '부산3호': 4, '부산4호': 6, '서해': 4, '수인분당': 6, '신림': 3, '신분당': 6, '우이신설': 2, '인천1호': 8, '인천2호': 2}
# 번호가 열차 칸이 아니라 더 긴 승강장의 칸으로 적힌 노선은 뺀다. 섬식 승강장은 같은 설비가 두 방면에 앞뒤로 뒤집힌 번호(p + q = 4N + 1)로 적히는데, 맞는 N이 열차 칸 수가 아니라
#  대구 1, 2호선 8(열차 6), 대전 1호선 6(열차 4), 서해선 6(열차 4), 수인분당선 8(열차 6), 대경선 3(열차 2)이었다. 열차가 승강장 어디에 서는지 자료가 없어 옮겨 셈할 수 없다(2026-12-24)
LONG = {'대구1호', '대구2호', '대전1호', '서해', '수인분당', '대경'}
SKIP = {('수인분당', '매탄권선')}


def line(n):
    return re.sub(r'(선|라인)$', '', re.sub(r'^용인', '', re.sub(r'^수도권', '', re.sub(r'\s+', '', n or ''))))


def sta(n):
    return re.sub(r'역$', '', re.sub(r'\s+', '', re.sub(r'\(.*?\)', '', n or '')))


def subway():
    t = open(os.path.join(ROOT, 'subway.js'), encoding='utf-8').read()
    a, _ = json.JSONDecoder().raw_decode(t[t.index('[', t.index('window.SUBWAY=')):])
    S = collections.defaultdict(dict)
    for r in a:
        for l in r[3]:
            S[line(l[0])].setdefault(sta(r[2]), (r[0], r[1]))
    return S


ST = subway()


def lineof(org, l):
    for c in ('부산', '대구', '광주', '대전'):
        if org.startswith(c) and re.match(r'\d호선', l):
            return c + l[0] + '호'
    return LINES.get(l, line(l))


def name(ln, raw):
    S, p = ST[ln], sta(raw)
    for q in (p, re.sub(r'^\d', '', p)):
        q = NAMES.get((ln, q), q)
        if q in S:
            return q
    return ''


def heads(ln, raw):
    raw = re.sub(r'\([^)]*\)', '', raw)
    out = []
    for q in [raw] if name(ln, raw) else re.split(r'[/,.]', raw):
        q = name(ln, q) or name(ln, re.sub(r'^.*\s', '', q))
        if q:
            out.append(q)
    return out


def doors(ln, own, t):
    """한 칸의 글에서 (방면, 칸-문)들. 읽지 못한 것은 None"""
    out, pos, last = [], 0, None
    for m in DOOR.finditer(t):
        ch, tail, pos = t[pos:m.start()], t[m.end():], m.end()
        if re.match(r'\s*번?\s*(출구|출입구|번|승강기)', tail) or not 1 <= int(m.group(1)) <= 10:
            continue
        other = [x for x in re.findall(r'(\d호선|신분당선|수인분당선|분당선|경춘선|경의중앙선|공항철도|서해선|경강선|국철)', ch) if LINES.get(x, line(x)) != re.sub(r'^(부산|대구|광주|대전|인천)', '', ln)]
        got, d = [], ''
        if not other:
            ds = [x.group(1) for x in DIR.finditer(ch) if x.group(1) not in ('상', '하')]
            for x in reversed(ds):
                got = heads(ln, x)
                if got:
                    break
            if not ds:
                k = re.search(r'([가-힣A-Za-z0-9·.]+역)\s*$', ch)   # "가양역 1-1 방향 승강장"
                if k and re.match(r'\s*방향', tail):
                    got = heads(ln, k.group(1))
                elif (ln, own) in UPDOWN and re.search(r'(상|하)(행|선)?\s*(승강장)?\s*$', ch):
                    got = [UPDOWN[(ln, own)][0 if re.search(r'(상|하)(?=(행|선)?\s*(승강장)?\s*$)', ch).group(1) == '상' else 1]]
                elif re.search(r'종착|종점', ch):
                    got = [own]
                elif last and re.match(r'^[\s,/·및와과]*$', ch):
                    got = last
        last = got or None
        n = '%d-%s' % (int(m.group(1)), m.group(2))
        out += [(('' if g == own else g), n) for g in got] or [None]
    return out


def rows():
    import openpyxl
    warnings.filterwarnings('ignore')
    for kind, f in (('E', 'kric_escalator_20251230.xlsx'), ('L', 'kric_elevator_20251230.xlsx')):
        ws = openpyxl.load_workbook(os.path.join(SRC, f), read_only=True).worksheets[0]
        for r in list(ws.iter_rows(values_only=True))[1:]:
            r = ['' if x is None else str(x) for x in r]
            if r[2] and '철거' not in (r[12]):
                yield (kind, lineof(r[0].strip(), r[1].strip()), r[2], r[8] if kind == 'E' else r[5], r[11] if kind == 'E' else '')


def num(n):
    c, d = n.split('-')
    return (int(c) - 1) * 4 + int(d)


def read():
    T, bad, unk = collections.defaultdict(set), [], collections.Counter()
    for kind, ln, s, a, b in rows():
        own = name(ln, s) if ln in ST else ''
        if not own:
            unk[ln + '|' + sta(s)] += 1
            continue
        for t, out in ((a, 1), (b, 0)):
            for x in doors(ln, own, t):
                if x is None:
                    bad.append((kind, ln, own, t))
                else:
                    T[(ln, own)].add((x[0], kind, x[1], out))
    return T, bad, unk


def build(T):
    G = {(line(r['lineNm']), sta(r['stnNm'])) for r in json.load(open(os.path.join(SRC, 'fstexit_all.json'), encoding='utf-8'))}
    X, drop = {}, []
    for k in sorted(T):
        if k in G or k in SKIP or k[0] in LONG:
            continue
        E = {(d, n) for d, f, n, o in T[k] if f == 'E' and o == 1}   # 승강장에서 떠나는 쪽(승강장으로 내려오기만 하는 것은 뺀다)
        L = {(d, n) for d, f, n, o in T[k] if f == 'L'}
        V = []
        for f, Z in (('E', E), ('L', L)):
            if any(num(n) > 4 * CARS[k[0]] for d, n in Z):   # 열차보다 큰 칸 번호가 섞임
                drop.append(('칸 수를 넘음', k, f, sorted(Z)))
                continue
            if k not in ENDS:
                Z = {(d, n) for d, n in Z if d}
                m = 4 * CARS[k[0]] + 1
                for d in {d for d, n in Z}:   # 앞뒤로 뒤집힌 두 칸이 한 방면으로만 적힘: 한 줄은 반대 방면을 잘못 적은 것(회기, 금정). 반대 방면에도 같은 칸이 있으면 정말 두 곳이다
                    mine, rest = {num(n) for q, n in Z if q == d}, {num(n) for q, n in Z if q != d}
                    two = {a for a in mine if m - a in mine and not any(abs(a - r) < 3 or abs(m - a - r) < 3 for r in rest)}
                    if two:
                        drop.append(('한 방면에 뒤집힌 두 칸', k, f, sorted(Z)))
                        Z = {(q, n) for q, n in Z if q != d or num(n) not in two}
            if k in FORK:
                a, b = ({n for d, n in Z if d == q} for q in FORK[k])
                Y = {(d, n) for d, n in Z if d not in FORK[k] or n in a & b}
                if Y != Z:
                    drop.append(('갈라지는 역', k, f, sorted(Z - Y)))
                Z = Y
            V += [[d, f, n] for d, n in Z]
        if V:
            X[k[0] + '|' + re.sub(r'[·.∙,]', '', k[1])] = sorted(V, key=lambda x: (x[0], x[1], num(x[2])))
    return X, drop


if __name__ == '__main__':
    T, bad, unk = read()
    X, drop = build(T)
    if len(sys.argv) > 1:
        json.dump([[list(k), sorted(v)] for k, v in T.items()], open(os.path.join(SRC, 'read.json'), 'w', encoding='utf-8'), ensure_ascii=False)
        json.dump(bad, open(os.path.join(SRC, 'bad.json'), 'w', encoding='utf-8'), ensure_ascii=False)
        print('모르는 역', unk.most_common(40)); print('못 읽은 줄', len(bad)); [print('뺌', d) for d in drop]
    s = '// 빠른 하차(데이터 만들기/exit_build.py가 만듦). 국가철도공단_전국 도시광역철도 역사 에스컬레이터, 엘리베이터 현황(레일포털, 2025-12-30).\n// EXITS["노선|역"] = [[방면 역, E 에스컬레이터 또는 L 승강기, 칸-문]]\nwindow.EXITS=' + json.dumps(X, ensure_ascii=False, separators=(',', ':')) + ';\n'
    open(OUT if len(sys.argv) < 2 else os.path.join(SRC, 'exits_try.js'), 'w', encoding='utf-8', newline='\n').write(s)
    print('역', len(X), '줄', sum(map(len, X.values())), '크기', len(s.encode()))

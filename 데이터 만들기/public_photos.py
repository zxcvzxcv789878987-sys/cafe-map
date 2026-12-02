# 공공 사진(2026-12-03 사용자 B13: 다음 검색 API가 2027-04-02에 끝나서, 우리가 저장해 둘 수 있는 공식 사진을 최대한 모은다).
# 받는 곳(모두 출처 표시 조건, 광고 앱에서도 쓸 수 있음):
#  1. 한국관광공사 국문 관광정보(KorService2): 음식점 > 카페/전통찻집 전부, 그리고 카페, 커피 등 이름 검색. 공공누리 1, 3유형 사진만.
#     짝지은 곳은 이미지정보(detailImage2)로 사진을 더 받는다. 3유형은 변경 금지라서 앱은 자르지 않고 그대로 보여 준다.
#  2. 한국관광공사 관광사진(PhotoGalleryService1): 좌표가 없어서 이름이 같고 촬영 장소에 우리 카페의 동(읍면) 이름이 있을 때만.
#  3. 비짓제주(제주관광공사): 음식점 전부의 대표 사진.
# 짝짓기: 150m 안에서 이름(카페, 커피 같은 말을 뺀 것)이 서로 들어 있으면. 이름이 두 글자 이하면 50m 안이어야 한다.
# 결과: ../photos.js  window.PUB_PHOTOS = { 카페 이름표(cid): [[사진 주소, 출처 번호, 원문 쪽 주소], ...] }
#  출처 번호 0: 한국관광공사(공공누리 1유형), 1: 한국관광공사(공공누리 3유형), 2: 비짓제주
# 키: datago_key.txt(공공데이터포털), visitjeju_key.txt. 키는 결과 파일에 들어가지 않는다.
# 돌리기: python -I -X utf8 public_photos.py
import json, math, os, re, sys, time, urllib.parse, urllib.request
from collections import defaultdict

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)


def key(n):
    # 키 파일은 이 폴더에 둔다. 다른 작업 폴더에서 돌릴 때는 KEYDIR로 키가 있는 폴더를 알려 준다.
    p = os.path.join(os.environ.get('KEYDIR') or HERE, n)
    return open(p, encoding='utf-8').read().strip()


def get(url, tries=3):
    for k in range(tries):
        try:
            return json.load(urllib.request.urlopen(url, timeout=60))
        except Exception:
            if k == tries - 1:
                return None
            time.sleep(2)


# ----- 카페 자료와 이름표(cafe_info.py와 같은 방식) -----
def imul(a, b):
    return ((a & 0xffffffff) * (b & 0xffffffff)) & 0xffffffff


def hash36(s):
    h1, h2 = 0xdeadbeef, 0x41c6ce57
    b = s.encode('utf-16-le')
    for k in range(0, len(b), 2):
        ch = b[k] | (b[k + 1] << 8)
        h1 = imul(h1 ^ ch, 2654435761)
        h2 = imul(h2 ^ ch, 1597334677)
    h1 = imul(h1 ^ (h1 >> 16), 2246822507) ^ imul(h2 ^ (h2 >> 13), 3266489909)
    h2 = imul(h2 ^ (h2 >> 16), 2246822507) ^ imul(h1 ^ (h1 >> 13), 3266489909)
    n = 4294967296 * (2097151 & h2) + (h1 & 0xffffffff)
    digits = '0123456789abcdefghijklmnopqrstuvwxyz'
    out = ''
    while True:
        n, r = divmod(n, 36)
        out = digits[r] + out
        if not n:
            return out


s = open(os.path.join(ROOT, 'cafes.js'), encoding='utf-8').read()
D = json.loads(s[s.index('{'):s.rindex('}') + 1])
N = len(D['name'])


def cid(i):
    d = D['dong'][D['dongOf'][i]]
    g = D['sgg'][d[1]]
    sido, sg = D['sido'][g[1]], g[0]
    return hash36(D.get('cname', {}).get(str(i), D['name'][i]) + '|' + (sido if sg == sido else sido + ' ' + sg) + ' ' + D['road'][i])


def norm(x):
    return re.sub(r'(카페|커피|cafe|coffee)', '', re.sub(r'[^0-9a-z가-힣]', '', (x or '').lower()))


grid = defaultdict(list)
for i in range(N):
    grid[(D['lat'][i] // 100, D['lng'][i] // 100)].append(i)


def find(name, la, lo):
    a, b = int(la * 1e5) // 100, int(lo * 1e5) // 100
    n2, best = norm(name), None
    if len(n2) < 2:
        return None
    for da in (-1, 0, 1):
        for db in (-1, 0, 1):
            for i in grid.get((a + da, b + db), []):
                dist = math.hypot((D['lat'][i] / 1e5 - la) * 111000, (D['lng'][i] / 1e5 - lo) * 88000)
                n1 = norm(D['name'][i])
                if dist > 150 or len(n1) < 2 or not (n1 in n2 or n2 in n1):
                    continue
                if min(len(n1), len(n2)) <= 2 and dist > 50:
                    continue
                if not best or dist < best[1]:
                    best = (i, dist)
    return best[0] if best else None


out = defaultdict(list)       # 카페 번호 → [[주소, 출처, 쪽]]
seen = set()


def add(i, url, src, page=''):
    if not url or url in seen:
        return
    url = url.replace('http://', 'https://', 1)
    seen.add(url)
    out[i].append([url, src, page])


# ----- 1. 한국관광공사 관광정보 -----
K = key('datago_key.txt')
TOUR = 'https://apis.data.go.kr/B551011/KorService2/'


def tour(op, **q):
    rows, p = [], 1
    while True:
        qq = {'serviceKey': K, 'MobileOS': 'ETC', 'MobileApp': 'cafemap', '_type': 'json', 'numOfRows': 1000, 'pageNo': p, **q}
        j = get(TOUR + op + '?' + urllib.parse.urlencode(qq, safe='%'))
        b = (j or {}).get('response', {}).get('body') or {}
        rows += ((b.get('items') or {}).get('item')) or []
        if not b or p * 1000 >= int(b.get('totalCount') or 0):
            return rows
        p += 1


items = {x['contentid']: x for x in tour('areaBasedList2', contentTypeId=39, cat3='A05020900')}
for kw in ['카페', '커피', '베이커리', '찻집', '디저트', '로스터리']:
    for x in tour('searchKeyword2', keyword=kw):
        items[x['contentid']] = x
tour_hit = {}
for x in items.values():
    if not x.get('firstimage') or x.get('cpyrhtDivCd') not in ('Type1', 'Type3'):
        continue
    try:
        i = find(x['title'], float(x['mapy']), float(x['mapx']))
    except ValueError:
        i = None
    if i is not None and i not in tour_hit:
        tour_hit[i] = x
print('관광정보 받은 곳', len(items), '짝', len(tour_hit))
for n, (i, x) in enumerate(tour_hit.items()):
    src = 0 if x['cpyrhtDivCd'] == 'Type1' else 1
    add(i, x['firstimage'], src)
    more = tour('detailImage2', contentId=x['contentid'], imageYN='Y')
    for m in more[:6]:
        if m.get('cpyrhtDivCd') in ('Type1', 'Type3'):
            add(i, m.get('originimgurl'), 0 if m['cpyrhtDivCd'] == 'Type1' else 1)
    if n % 100 == 0:
        print('  사진 더 받는 중', n)

# ----- 2. 한국관광공사 관광사진 -----
GAL = 'https://apis.data.go.kr/B551011/PhotoGalleryService1/gallerySearchList1'
gal = {}
for kw in ['카페', '커피', '찻집', '베이커리', '디저트', '로스터리', '다원', '티하우스']:
    p = 1
    while True:
        q = {'serviceKey': K, 'MobileOS': 'ETC', 'MobileApp': 'cafemap', '_type': 'json', 'numOfRows': 1000, 'pageNo': p, 'keyword': kw}
        b = ((get(GAL + '?' + urllib.parse.urlencode(q, safe='%')) or {}).get('response') or {}).get('body') or {}
        for x in ((b.get('items') or {}).get('item')) or []:
            gal[x['galContentId']] = x
        if not b or p * 1000 >= int(b.get('totalCount') or 0):
            break
        p += 1
byname = defaultdict(list)
for i in range(N):
    byname[norm(D['name'][i])].append(i)
g_n = 0
for x in gal.values():
    t = norm(x['galTitle'])
    loc = x.get('galPhotographyLocation') or ''
    if len(t) < 2:
        continue
    for i in byname.get(t, []):
        dn = re.sub(r'[0-9.]', '', D['dong'][D['dongOf'][i]][0])
        if len(dn) >= 2 and dn in loc:
            add(i, x.get('galWebImageUrl'), 0)   # 관광사진은 공공누리 1유형
            g_n += 1
print('관광사진 짝', g_n)

# ----- 3. 비짓제주 -----
JK = key('visitjeju_key.txt')
j_n, p = 0, 1
while True:
    j = get(f'https://api.visitjeju.net/vsjApi/contents/searchList?apiKey={JK}&locale=kr&category=c4&page={p}')
    if not j:
        break
    for x in j.get('items') or []:
        ph = ((x.get('repPhoto') or {}).get('photoid') or {})
        if not ph.get('imgpath') or not x.get('latitude'):
            continue
        try:
            i = find(x['title'], float(x['latitude']), float(x['longitude']))
        except (TypeError, ValueError):
            i = None
        if i is not None:
            add(i, ph['imgpath'], 2, 'https://www.visitjeju.net/kr/detail/view?contentsid=' + x['contentsid'])
            j_n += 1
    if p >= int(j.get('pageCount') or 0):
        break
    p += 1
print('비짓제주 짝', j_n)

res = {cid(i): v for i, v in out.items() if v}
with open(os.path.join(ROOT, 'photos.js'), 'w', encoding='utf-8') as o:
    o.write('window.PUB_PHOTOS=')
    json.dump(res, o, ensure_ascii=False, separators=(',', ':'))
    o.write(';')
print('카페', len(res), '사진', sum(len(v) for v in res.values()))

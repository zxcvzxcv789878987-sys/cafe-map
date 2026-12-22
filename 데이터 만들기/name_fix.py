# 브랜드 매장 이름 띄어쓰기 고치기(2026-12-02 사용자 A16: 던킨동 수원점, 던킨수원 터미널점).
# 공식 상가정보는 상호명과 지점명을 아무 데서나 잘라 둔다(상호명 "던킨동" + 지점명 "수원점"). 그래서 브랜드 매장은
#  "브랜드 이름 + 띄움 + 지점 이름(붙여 쓰기)"로 맞춘다: 던킨동 수원점 → 던킨 동수원점, 메가커피속초중앙 시장점 → 메가커피 속초중앙시장점.
# 띄어쓰기는 카카오맵과 같은 방식이다(2026-12-02 조사: 던킨 동수원점, 컴포즈커피 강릉역육거리점, 빽다방 대전가수원중앙점).
#  브랜드 글자는 매장 이름에 적힌 그대로 둔다. 도감 이름으로 바꾸면 한 묶음으로 둔 다른 브랜드가 틀어진다(매머드익스프레스 → 매머드커피). 개인 카페는 건드리지 않는다.
# 카페 이름표(이름|주소 해시)는 찜, 기록, 카드 정보 파일이 붙어 있어서, 고친 매장은 원래 이름을 cafes.js의 cname {번호: 원래 이름}에 남기고
#  앱(cidOf)과 cafe_info.py, building_info.py는 이름표를 만들 때 원래 이름을 쓴다.
# 따로 돌리기: python -I -X utf8 name_fix.py <cafes.js>  (build.py도 자료를 만들 때 부른다)
import json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from brands import BRANDS, CLOSED, NOT_BRAND, NOT_BRAND_AT

# 브랜드 뒤에 붙어도 지점 이름이 아닌 말(커피, 코리아 등). 이런 말로 시작하면 고치지 않는다.
# 매장 이름 앞에 붙은 운영 회사 이름. 이름을 고칠 때 떼어 낸다(풍전에프앤비그라찌에동남보건대혜주 정관점 → 그라찌에 동남보건대혜주정관점).
CORP = ('풍전에프앤비', '풍전에프엔비', '케이에스에이프로젝트', '리라인')
GENERIC = re.compile(r'^(커피|카페|커피숍|코리아|도너츠|도넛|베이커리|스토어|본점|직영|에스프레소|로스터스|컴퍼니|커피전문점|앤|점|플레이스|레스토랑)')
_pref = {}


def _prefixes(b):
    if b not in _pref:
        nm, _, pats = BRANDS[b]
        al = [nm.replace(' ', '')] + [p.lstrip('^') for p in pats if re.fullmatch(r'\^?[가-힣A-Za-z0-9]+', p)]
        _pref[b] = sorted(set(al), key=len, reverse=True)
    return _pref[b]


# 공공 자료에 브랜드 이름이 틀리게 적힌 것(2026-12-22). 바른 이름으로 보여 준다.
TYPO = (('투섬플레이스', '투썸플레이스'), ('더밴티', '더벤티'), ('메머드커피익스프레스', '매머드익스프레스'), ('메머드', '매머드'), ('쥬시', '쥬씨'), ('디에떼 아이에떼 커피', '아이에떼커피'), ('캔버스서 구청', '캔버스 서구청'), ('캔버스사천 중앙', '캔버스 사천중앙'), ('캔버스진량', '캔버스 진량'), ('캔버스본리', '캔버스 본리'), ('데이원금빛 마을', '데이원 금빛마을'), ('데이원곤양', '데이원 곤양'), ('데이원지리산', '데이원 지리산'), ('자스민해양', '자스민 해양'))


def fix_name(name, b):
    """고친 이름. 고칠 게 없으면 그대로."""
    # 세라젬 웰카페는 2026년에 웰라운지로 이름을 바꿨다(사용자 2026-12-22 "이름만 고치기"). 인허가에는 옛 이름으로 남아 있다. 음료도 팔아서 지도에 둔다
    z = name.replace(' ', '')
    if z == '세라젬' or z.startswith('세라젬웰카페'):
        return ('세라젬 웰라운지 ' + z[len('세라젬웰카페'):]).strip()
    if b is None or b < 0 or b >= len(BRANDS):
        return name
    for w, r in TYPO:
        if name.startswith(w):
            name = r + name[len(w):]
    raw = name.replace(' ', '')
    for a in _prefixes(b):
        if raw == a:
            return name          # 이름이 브랜드 이름 그대로(정지영커피로스터즈)면 더 짧은 이름으로 가르지 않는다
        if raw.startswith(a) and len(raw) > len(a):
            rest = raw[len(a):]
            # "메가엠지씨" + "커피" + "대전성모오거리점"처럼 브랜드 글자 뒤에 붙은 커피, 플레이스 같은 말은 브랜드 쪽에 붙인다.
            m = GENERIC.match(rest)
            while m and len(rest) > len(m.group(0)) and not re.fullmatch(r'점', m.group(0)):
                a, rest = a + m.group(0), rest[len(m.group(0)):]
                m = GENERIC.match(rest)
            if not re.match(r'[가-힣]', rest) or m:
                return name
            if name.startswith(a + ' '):
                return name          # 이미 "브랜드 지점"으로 띄어 쓴 이름
            for c in CORP:
                if a.startswith(c) and len(a) > len(c):
                    a = a[len(c):]
            return a + ' ' + rest
    return name


# 이름 속 ;(B145, 2026-12-09): 공식 상가정보 원본에 "카페;그날", "헤이;칠러"처럼 ;가 든 상호명이 600곳쯤 있다(2026-09 판 강원 파일만 385줄).
#  카카오맵은 같은 가게를 "카페그날", "카페 라", "양양그곳 카페이룸"처럼 붙이거나 띄어 쓴다. 그래서 ;는 띄어쓰기로 바꾸고 끝에 남은 ;("곳;")는 뗀다.
def fix_semi(name):
    if ';' not in name:
        return name
    return re.sub(r'\s+', ' ', re.sub(r'\s*;\s*', ' ', name)).strip() or name


def prune_brands(d):
    """매장이 한 곳도 없는 브랜드를 브랜드 목록(도감)에서 뺀다(사용자 2026-12-02 A17). 매장의 브랜드 번호는 새 목록에 맞춰 다시 매긴다.
    도감 기록은 브랜드 이름으로 저장돼서 번호가 바뀌어도 이어진다. 뺀 브랜드 이름 목록을 돌려준다."""
    # 이름만 같은 남의 가게(brands.NOT_BRAND)는 개인 카페로 돌린다.
    d['brand'] = [-1 if k and int(k) in NOT_BRAND else b for b, k in zip(d['brand'], d['kid'])]
    d['brand'] = [-1 if not k and (n, r) in NOT_BRAND_AT else b for b, k, n, r in zip(d['brand'], d['kid'], d['name'], d['road'])]
    cnt = [0] * len(d['brands'])
    for b in d['brand']:
        if b is not None and 0 <= b < len(cnt):
            cnt[b] += 1
    # 한국에서 사업을 접은 브랜드(brands.CLOSED)도 뺀다. 그 매장은 개인 카페 번호(-1)가 되고 removed.js로 지도에서 빠진다.
    keep = [j for j in range(len(cnt)) if cnt[j] > 0 and d['brands'][j][0] not in CLOSED]
    if len(keep) == len(cnt):
        return []
    new = {j: k for k, j in enumerate(keep)}
    gone = [d['brands'][j][0] for j in range(len(cnt)) if j not in new]
    d['brands'] = [d['brands'][j] for j in keep]
    d['brand'] = [new.get(b, -1) if b is not None and b >= 0 else b for b in d['brand']]
    return gone


DEX_MIN = 10


def dex_flag(d, now=None, removed=()):
    """브랜드 도감에 넣을 브랜드를 정한다(사용자 2026-12-22). 우리 지도에 매장이 DEX_MIN곳 이상이면 도감에 넣는다(직영, 가맹, 지역 분포는 보지 않는다. 난이도는 앱이 따로 정한다).
    도감에 넣지 않는 브랜드는 brands 줄을 [이름, 묶음, 0]으로 적는다. 지도 로고와 필터에는 그대로 나온다.
    한 번 도감에 들어간 브랜드는 매장이 줄어도 빼지 않는다: now(지금 올라가 있는 cafes.js 자료)에서 도감에 있던 이름. removed는 removed.js의 이름표."""
    from gone_report import hash36
    was = {b[0] for b in (now or {}).get('brands', []) if len(b) < 3 or b[2] != 0} if now and any(len(b) > 2 for b in now['brands']) else set()
    cnt = [0] * len(d['brands'])
    for i, b in enumerate(d['brand']):
        if b is None or b < 0:
            continue
        g = d['sgg'][d['dong'][d['dongOf'][i]][1]]
        sd = d['sido'][g[1]]
        if removed and hash36((d.get('cname') or {}).get(str(i), d['name'][i]) + '|' + (sd if g[0] == sd else sd + ' ' + g[0]) + ' ' + d['road'][i]) in removed:
            continue
        cnt[b] += 1
    d['brands'] = [b[:2] if cnt[j] >= DEX_MIN or b[0] in was else b[:2] + [0] for j, b in enumerate(d['brands'])]
    return sum(len(b) == 2 for b in d['brands'])


def apply(d):
    """d(cafes.js 자료)의 이름을 고치고 원래 이름을 cname에 남긴다. 고친 수를 돌려준다."""
    cname = d.get('cname') or {}
    # 자료의 브랜드 번호는 도감 목록(d['brands']) 기준이라, 브랜드 이름으로 brands.py 번호를 찾는다(매장 없는 브랜드를 빼면 번호가 어긋난다).
    pos = {nm: j for j, (nm, _, _) in enumerate(BRANDS)}
    bmap = [pos.get(b[0], -1) for b in d['brands']]
    n = 0
    for i, nm in enumerate(d['name']):
        orig = cname.get(str(i), nm)
        b = d['brand'][i]
        f = fix_semi(fix_name(orig, bmap[b] if b is not None and 0 <= b < len(bmap) else -1))
        if f != orig:
            cname[str(i)] = orig
            d['name'][i] = f
            n += 1
    d['cname'] = cname
    return n


if __name__ == '__main__':
    p = sys.argv[1]
    s = open(p, encoding='utf-8').read()
    d = json.loads(s[s.index('{'):s.rindex('}') + 1])
    print('고친 이름', apply(d))
    print('매장 없는 브랜드 뺌', prune_brands(d))
    with open(p, 'w', encoding='utf-8') as o:
        o.write('window.CAFES=')
        json.dump(d, o, ensure_ascii=False, separators=(',', ':'))
        o.write(';')

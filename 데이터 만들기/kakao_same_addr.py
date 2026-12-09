# 공공 이름이 옛 이름으로 남은 카페에 카카오 장소 번호 붙이기(B152, 사용자 2026-12-09).
# 가게가 간판을 바꿔도 인허가와 상가정보에는 처음 신고한 이름이 남는다(수원 서호로 16 둥지카페, 카카오맵은 카페폴룩).
# 이런 카페는 카카오 이름이 너무 달라 build.py가 짝을 짓지 않아서 장소 번호가 없다.
# 같은 도로명주소(시군구, 도로, 건물 번호)에 짝 없는 우리 카페도 하나, 짝 없는 카카오 카페도 하나뿐이면 같은 가게로 보고 장소 번호만 붙인다.
# 카카오 운영정책상 카카오 이름은 저장하지 않는다(장소 번호 저장은 된다, devtalk 2026-10-19 답변). 대신 이 카페 번호를 kq에 적어 두면
#  앱이 화면을 볼 때 카카오에 물어(실시간 호출) 받은 지금 이름을 그때만 보인다(index.html liveAsk). 이름표(cidOf)는 공공 이름 그대로라 찜과 기록이 이어진다.
# 따로 돌리기: python -I -X utf8 kakao_same_addr.py <cafes.js> [cafes.local.js]   (build.py도 자료를 만들 때 부른다)
import collections, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
SIDO_SHORT = {'강원특별자치도': '강원', '경기도': '경기', '경상남도': '경남', '경상북도': '경북', '광주광역시': '광주', '대구광역시': '대구',
              '대전광역시': '대전', '부산광역시': '부산', '서울특별시': '서울', '세종특별자치시': '세종', '울산광역시': '울산', '인천광역시': '인천',
              '전라남도': '전남', '전북특별자치도': '전북', '제주특별자치도': '제주', '충청남도': '충남', '충청북도': '충북'}
BAD_CAT = re.compile(r'PC|만화|보드|키즈|룸|방탈출|VR|오락|노래')   # 카카오 카페 분류 가운데 카페 가게가 아닌 곳
RECENT = 12      # 최근 열두 달 안에 문 연 카페는 카카오에 아직 없을 수 있어서(그 자리의 카카오 카페는 옛 가게일 수 있다) 짝을 짓지 않는다


def bigrams(s):
    s = re.sub(r'카페|커피|까페|cafe|coffee|\s', '', s.lower())
    return set(s[k:k + 2] for k in range(len(s) - 1))


def road_tail(r):
    t = (r or '').split()
    return ' '.join(t[-2:]) if len(t) >= 2 and re.fullmatch(r'\d+(-\d+)?', t[-1]) else ''


def apply(d, places, today=None):
    """d(cafes.js 자료)에 장소 번호를 붙이고 d['kq'](카카오 이름을 그때그때 보일 카페 번호 목록)를 만든다. 붙인 수를 돌려준다."""
    used = set(str(k) for k in d['kid'] if k)
    ours = collections.defaultdict(list)
    for i, k in enumerate(d['kid']):
        if k:
            continue
        tail = road_tail(d['road'][i])
        if not tail:
            continue
        dn, gi = d['dong'][d['dongOf'][i]]
        sg, si = d['sgg'][gi]
        sido = d['sido'][si]
        ours[(SIDO_SHORT.get(sido, sido), sg if sg != sido else '', tail)].append(i)
    kak = collections.defaultdict(list)
    for pid, v in places.items():
        if pid in used or not v[1] or BAD_CAT.search(v[5] or ''):
            continue
        a = v[1].split()
        tail = road_tail(v[1])
        if not tail or not a:
            continue
        kak[(a[0], tail)].append((pid, v[1]))
    import datetime
    t = today or datetime.date.today()
    recent = (t.year - 1) * 100 + t.month     # 이 달 이후(YYYYMM)에 문 연 카페는 최근 개업
    kq, n = [], 0
    for (sd, sg, tail), rows in ours.items():
        if len(rows) != 1:
            continue
        cand = [p for p, addr in kak.get((sd, tail), ()) if not sg or (' ' + sg + ' ') in (' ' + addr + ' ')]
        if len(cand) != 1:
            continue
        i = rows[0]
        v = places[cand[0]]
        if not (bigrams(d['name'][i]) & bigrams(v[0])):
            # 이름이 전혀 다르면 더 따진다. 문 연 달을 모르거나 최근 개업이면 그 자리의 카카오 카페가 옛 가게일 수 있어 두고,
            #  카카오 쪽만 브랜드 매장(분류 끝이 브랜드 이름)이면 같은 건물의 다른 가게일 수 있어 둔다.
            cat = [x.strip() for x in (v[5] or '').split('>')]
            kbrand = len(cat) >= 4 and cat[2] in ('커피전문점', '디저트카페', '카페')
            b = d['brand'][i]
            if not d['since'][i] or d['since'][i] >= recent or (kbrand and (b is None or b < 0)):
                continue
        d['kid'][i] = int(cand[0])
        kq.append(i)
        n += 1
    d['kq'] = sorted(set(d.get('kq') or []) | set(kq))
    return n


if __name__ == '__main__':
    places = json.load(open(os.path.join(HERE, 'kakao_places.json'), encoding='utf-8'))['places']
    for p in sys.argv[1:]:
        s = open(p, encoding='utf-8').read()
        pre = s[:s.index('{')]
        d = json.loads(s[s.index('{'):s.rindex('}') + 1])
        print(p, '장소 번호 붙임', apply(d, places))
        with open(p, 'w', encoding='utf-8') as o:
            o.write(pre)
            json.dump(d, o, ensure_ascii=False, separators=(',', ':'))
            o.write(';')

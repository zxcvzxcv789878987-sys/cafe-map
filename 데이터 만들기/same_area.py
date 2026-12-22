# 같은 가게의 인허가가 여럿일 때 가장 큰 넓이를 고른다(B748, 2026-12-22).
#  카페가 매장(휴게음식점, 일반음식점) 신고와 별도로 빵 굽는 칸만 제과점으로 신고한 경우가 많다.
#  build.py는 이름이 같으면 먼저 나온 신고를 써서 블루마운틴(353㎡)이 3㎡로, 그레이펭귄커피(92㎡)가 5㎡로 나왔다.
import re

SKIP_TYPES = ('뷔페식',)      # 예식장 전체 넓이라 쓰지 않는다
CORP = ('주', '유', '주식회사')


def _same(rname, rnorm, names, x, norm):
    """신고 이름이 이 카페와 똑같은가. 괄호 안에 다른 한글 이름(주방, 음악당 등)이 있으면 다른 칸으로 본다."""
    ins = [norm(p) for p in re.findall(r'\(([^)]*)\)', rname)]
    ins = [p for p in ins if re.search('[가-힣]', p) and p not in CORP]
    if x in ins:
        return True
    return rnorm in names and not any(p not in x for p in ins)


def best_area(name, area, cands, norm, similar):
    """cands: 같은 주소의 영업 중 신고 (norm 이름, 넓이, 업태, 신고 이름). 고칠 것이 없으면 area 그대로."""
    if area <= 0:
        return area
    x = norm(name)
    pick = {c[0] for c in cands if round(c[1]) == area and similar(x, c[0]) >= 0.6}
    if not pick:
        return area
    same = [c for c in cands if c[1] > 0 and c[2] not in SKIP_TYPES and _same(c[3], c[0], pick | {x}, x, norm)]
    if not same:
        return area
    m = max(same, key=lambda c: c[1])
    # 지금 쓴 신고와 이름이 다른데 1,000㎡가 넘으면 다른 시설로 본다(배방읍 엘도라도 1,796㎡)
    if m[0] not in pick and m[1] > 1000:
        return area
    return max(area, round(m[1]))

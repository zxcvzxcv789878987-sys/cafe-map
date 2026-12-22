# 브랜드로 안 잡혔는데 같은 간판으로 여러 매장을 낸 것 같은 이름을 찾는다. 월간 갱신(refresh.py) 끝에 돌고, 고치지는 않는다.
# 새 브랜드를 brands.py에 넣을지는 사람이 보고 정한다. 기준은 매장 5곳 이상이고 한 회사일 것(사용자 2026-12-19 B706).
# 이름에 띄어쓰기가 없는 곳("쮸커커피유림점")이 많아, 이름 앞부분이 같은 카페를 묶고 뒤가 지점 이름(…점, 동네나 역 이름)인지 본다(2026-12-22).
#  예전에는 띄어 쓴 지점 이름만 보고 10곳부터 세어 카멜커피, 에슬로우커피 같은 곳이 빠졌다.
# 카카오맵 매장 수(5곳이 안 되면 이미 닫은 곳이 많다)와 공정위 가맹 등록 여부를 옆에 적는다.
# 사용법: python brand_candidates.py <cafes.js> [최소 곳 수, 기본 5]
#   전체 목록은 작업/brand_candidates.txt, 이미 보고 안 넣기로 한 이름은 brand_skip.txt(한 줄에 하나, 뒤에 이유)
import collections, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from brands import BRANDS, pat_in


def nz(x):
    return re.sub(r'[^0-9a-z가-힣]', '', re.sub(r'\([^)]*\)', '', x.lower()))


def load(p, d):
    return json.load(open(p, encoding='utf-8')) if os.path.exists(p) else d


def main():
    src = open(sys.argv[1], encoding='utf-8').read()
    d = json.loads(src[src.index('{'):src.rindex('}') + 1])
    least = int(sys.argv[2]) if len(sys.argv) > 2 else 5
    skip = set()
    sp = os.path.join(HERE, 'brand_skip.txt')
    if os.path.exists(sp):
        skip = {nz(l.split('\t')[0]) for l in open(sp, encoding='utf-8') if l.strip() and l[0] != '#'}
    place = set()
    for g in d['dong']:
        n = re.sub(r'[0-9.]+', '', g[0])
        place |= {n, re.sub(r'(동|가|읍|면|리)$', '', n)}
    for g in d['sgg']:
        for t in g[0].split():
            place |= {t, re.sub(r'(시|군|구)$', '', t)}
    place = {p for p in place if len(p) >= 2}

    def branch(r):
        return bool(re.search(r'점$', r) and 2 <= len(r) <= 14) or re.sub(r'(역|\d+호)$', '', r) in place

    pre = collections.defaultdict(dict)
    for i, (n, b) in enumerate(zip(d['name'], d['brand'])):
        if b < 0:
            c = nz(n)
            for k in range(2, min(len(c), 12) + 1):
                pre[c[:k]][i] = c[k:]
    S = {}
    for p, m in pre.items():
        if len(m) < least:
            continue
        br = sum(branch(r) for r in m.values())
        ex = sum(r == '' for r in m.values())
        # 두 글자 이름(심재)은 거의 다 지점이어야 한다
        if br >= 4 and br + ex >= (.6 if len(p) > 2 else .85) * len(m):
            S[p] = (m, br, ex)
    # 더 긴 앞부분이 지점을 그대로 다 담으면 긴 것을, 짧은 앞부분과 거의 같으면 짧은 것 하나만 둔다
    K = {p for p in S if not any(q != p and q.startswith(p) and S[q][1] + S[q][2] >= S[p][1] + S[p][2] for q in S)}
    K = {p for p in K if not any(q != p and p.startswith(q) and len(S[q][0]) <= len(S[p][0]) * 1.6 for q in K)}
    ftc = {nz(k) for k in load(os.path.join(HERE, '작업', 'ftc_brands.json'), {})}
    kk = [nz(v[0]) for v in load(os.path.join(HERE, 'kakao_places.json'), {'places': {}})['places'].values()]
    rows = []
    for p in K:
        if any(p.startswith(s) or s.startswith(p) for s in skip) or any(pat_in(p, q) for b in BRANDS for q in b[2]):
            continue
        m, br, ex = S[p]
        ad = {(d['road'][i], d['dongOf'][i]) for i in m}
        if len(ad) < least:
            continue
        rows.append((len(ad), sum(x.startswith(p) for x in kk), p in ftc or p + '커피' in ftc, p, ', '.join(d['name'][i] for i in list(m)[:3])))
    rows.sort(reverse=True)
    good = [r for r in rows if r[1] >= least]
    print('새 브랜드 후보(우리 지도와 카카오맵에 모두 %d곳 이상) %d개, 전체 %d개' % (least, len(good), len(rows)))
    lines = ['  %s 우리 %d곳, 카카오 %d곳%s (예: %s)' % (p, n, k, ', 가맹 등록' if f else '', ex) for n, k, f, p, ex in good + [r for r in rows if r[1] < least]]
    for l in lines[:min(10, len(good))]:      # 갱신 기록에는 위 10개만, 전체는 작업/brand_candidates.txt
        print(l)
    open(os.path.join(HERE, '작업', 'brand_candidates.txt'), 'w', encoding='utf-8').write(''.join(l + chr(10) for l in lines))


if __name__ == '__main__':
    main()

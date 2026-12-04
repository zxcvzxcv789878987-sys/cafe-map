# 검색어 짝 보고(사용자 2026-12-05): 앱의 장소 검색에서 사람들이 어떤 말로 쳐서 어느 장소를 골랐는지 모은 것(v2/qpick)을 읽어,
# 여러 번 쌓인 짝만 보여 준다. 넣을지는 사용자가 정하고, 정한 것은 index.html의 PLACE_ALIAS에 넣는다.
# 한 줄은 q(고를 때 친 글자), p(고른 장소 이름), a(그 전에 쳤다가 지운 다른 말, 있을 때만), t(시각). 누가 쳤는지는 없다.
# v2/qpick은 아무도 읽을 수 없게 막혀 있어서 운영자만 가진 데이터베이스 비밀 키(firebase_secret.txt)로 읽는다. 키를 화면에 찍지 않는다.
# 개인정보처리방침에 적은 대로 6개월 지난 줄은 읽을 때 지운다.
# 사용법: python -I -X utf8 "데이터 만들기/qpick_report.py"            (3번 넘게 쌓인 짝)
#         python -I -X utf8 "데이터 만들기/qpick_report.py" --min 2    (2번 넘게)
import sys, os, json, time, urllib.request, urllib.parse
from collections import Counter
HERE = os.path.dirname(os.path.abspath(__file__))
DB = 'https://cafe-map-486ae-default-rtdb.firebaseio.com'
KEY_FILE = os.path.join(HERE, 'firebase_secret.txt')
KEEP_MS = 183 * 24 * 3600 * 1000


def norm(s):
    return ''.join(str(s or '').split())


def main():
    if not os.path.exists(KEY_FILE):
        print('비밀 키 파일이 없다: 데이터 만들기/firebase_secret.txt')
        return 1
    secret = open(KEY_FILE, encoding='utf-8').read().strip()
    n_min = int(sys.argv[sys.argv.index('--min') + 1]) if '--min' in sys.argv else 3
    try:
        with urllib.request.urlopen(DB + '/v2/qpick.json?auth=' + urllib.parse.quote(secret), timeout=60) as r:
            items = json.load(r) or {}
    except Exception as e:
        # 오류 문구에 주소(비밀 키 포함)가 섞이지 않게 종류만 적는다.
        print('검색어 짝을 받지 못했다:', type(e).__name__)
        return 1
    now = time.time() * 1000
    old = [k for k, v in items.items() if (v or {}).get('t', now) < now - KEEP_MS]
    for k in old:
        try:
            req = urllib.request.Request(DB + '/v2/qpick/' + urllib.parse.quote(k) + '.json?auth=' + urllib.parse.quote(secret), method='DELETE')
            urllib.request.urlopen(req, timeout=30).close()
            items.pop(k, None)
        except Exception as e:
            print('6개월 지난 줄을 지우지 못했다:', type(e).__name__)
            break
    print('모인 줄 %d개 (6개월 지나 지운 것 %d개)' % (len(items), len(old)))
    # 짝: (친 말, 고른 장소). 쳤다가 지운 말(a)이 있으면 그 말이 진짜로 찾으려던 말이라 그것도 센다.
    #  고른 장소 이름에 친 말이 그대로 들어 있으면(스타벅스 → 스타벅스 강남점) 줄임말이 아니라서 세지 않는다.
    pairs = Counter()
    for v in items.values():
        v = v or {}
        p = v.get('p', '')
        for w in (v.get('a'), v.get('q')):
            if w and norm(w) not in norm(p):
                pairs[(w.strip(), p)] += 1
    rows = [(n, w, p) for (w, p), n in pairs.items() if n >= n_min]
    rows.sort(key=lambda x: (-x[0], x[1]))
    if not rows:
        print('%d번 넘게 쌓인 짝이 아직 없다' % n_min)
        return 0
    print('%d번 넘게 쌓인 짝 (친 말 -> 고른 장소: 횟수)' % n_min)
    for n, w, p in rows:
        print('  %s -> %s: %d번' % (w, p, n))
    return 0


if __name__ == '__main__':
    sys.exit(main())

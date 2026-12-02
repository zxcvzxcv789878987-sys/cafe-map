# 법정동 경계선 가까이(50m 안) 있는 카페의 법정동을 공식 주소 찾기(브이월드 getAddress, 지번)에 물어 저장한다(2026-12-03).
# 까닭: 경계 파일과 지적도(필지)가 어긋나는 곳이 있다. 제천 수도사니아는 경계 파일로는 화산동인데 지번 주소는 남천동이다(38m).
#  주소는 지적도를 따르므로 경계 가까운 카페는 주소의 동을 쓴다. legal_cafes.py가 이 저장본을 읽어 카페의 법정동을 정한다.
# 저장본: 작업/addr_dong.json {"경도,위도(1e5 정수)": "법정동 코드 10자리" 또는 ""(답 없음)}. 한 번 물은 자리는 다시 묻지 않는다.
# 빨리 물으면 브이월드가 연결을 끊어서 한 번에 하나씩 천천히 묻는다. 하루에 --max 곳까지.
# 사용법: python -X utf8 addr_dong.py <법정구역 자료(zip 또는 API 폴더)> <cafes.js> [--max 20000]
import sys, os, json, time, urllib.request, urllib.parse
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '작업', 'pylib'))
import numpy as np
import shapely
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_legal import Source
from legal_cafes import to_lonlat_np, load

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
DOMAIN = 'zxcvzxcv789878987-sys.github.io'
NEAR_M = 50
CACHE = os.path.join(HERE, '작업', 'addr_dong.json')


def key_of():
    for p in (os.path.join(ROOT, 'vworld_key.txt'), os.path.join(ROOT.split(os.sep + '.claude' + os.sep)[0], 'vworld_key.txt')):
        if os.path.exists(p):
            return open(p).read().strip()


def near_border(src, D):
    lines = [shapely.transform(g.boundary.simplify(1), to_lonlat_np) for code, name, g in Source(src).feats('EMD')]
    tree = shapely.STRtree(lines)
    pts = shapely.points(np.array(D['lng']) / 1e5, np.array(D['lat']) / 1e5)
    idx, _ = tree.query(pts, predicate='dwithin', distance=NEAR_M / 111000)
    return sorted(set(int(i) for i in idx))


def main(src, cafes, mx=20000):
    key = key_of()
    if not key:
        print('주소 찾기 건너뜀: vworld_key.txt가 없다')
        return
    D = load(cafes)
    cache = json.load(open(CACHE, encoding='utf-8')) if os.path.exists(CACHE) else {}
    todo = [i for i in near_border(src, D) if '%d,%d' % (D['lng'][i], D['lat'][i]) not in cache]
    print('경계 %dm 안 카페 가운데 새로 물을 곳 %d' % (NEAR_M, len(todo)))
    asked = fail = 0
    for i in todo[:mx]:
        k = '%d,%d' % (D['lng'][i], D['lat'][i])
        q = dict(service='address', request='getAddress', point='%f,%f' % (D['lng'][i] / 1e5, D['lat'][i] / 1e5), type='parcel',
                 key=key, domain=DOMAIN, format='json')
        for t in range(4):
            time.sleep(0.2 if t == 0 else 15 * t)
            try:
                r = json.loads(urllib.request.urlopen('https://api.vworld.kr/req/address?' + urllib.parse.urlencode(q), timeout=30).read().decode('utf-8'))['response']
                cache[k] = r['result'][0]['structure'].get('level4LC', '') if r.get('status') == 'OK' else ''
                break
            except Exception:
                pass
        else:
            fail += 1
            if fail >= 20:
                print('주소 찾기가 계속 실패해 멈춤(다음에 이어서 묻는다)')
                break
            continue
        asked += 1
        if asked % 200 == 0:
            json.dump(cache, open(CACHE, 'w', encoding='utf-8'), separators=(',', ':'))
    json.dump(cache, open(CACHE, 'w', encoding='utf-8'), separators=(',', ':'))
    print('물음 %d, 실패 %d, 저장본 %d곳' % (asked, fail, len(cache)))


if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if not x.startswith('--')]
    mx = int(sys.argv[sys.argv.index('--max') + 1]) if '--max' in sys.argv else 20000
    main(a[0], a[1], mx)

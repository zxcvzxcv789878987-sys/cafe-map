# 법정구역 zip에 잘못 든 법정동 경계를 브이월드 API 경계로 바꿔 끼운다(2026-12-03). 결과: split_emd.json(깃에 올림)
# 까닭: 화성시 능동은 병점구 능동(41595103, 서쪽)과 동탄구 능동(41597101, 동쪽)으로 나뉘어 있다(주소 찾기로 12점 확인).
#  법정구역 zip(2026-11-09)에는 두 코드가 똑같은 모양(둘을 합친 모양)으로 들어 있어, 동탄구 땅도 병점구 능동으로 잡혔다.
#  브이월드 API 경계(LT_C_ADEMD_INFO)는 두 동을 제대로 나눠 준다. 연속지적도(LP_PA_CBND_BUBUN) 필지와 맞대 보니
#  병점구 능동 필지 892개의 99.9%, 동탄구 능동 필지 992개의 99.9%가 각자의 API 경계 안에 들었다.
#  전국에서 두 코드가 같은 모양으로 든 곳은 능동 하나였다(build_legal.Source로 전부 견줌).
# build_legal.Source가 이 파일을 읽어 그 코드의 경계를 바꿔 끼운다. 필지와 99% 넘게 맞지 않으면 저장하지 않는다.
# 사용법: python -X utf8 split_emd.py
import sys, os, json, urllib.request, urllib.parse, time
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '작업', 'pylib'))
import shapely
from shapely.geometry import shape, mapping
from shapely.ops import unary_union

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
DOMAIN = 'zxcvzxcv789878987-sys.github.io'
KEY = next(open(p).read().strip() for p in (os.path.join(ROOT, 'vworld_key.txt'), os.path.join(ROOT.split(os.sep + '.claude' + os.sep)[0], 'vworld_key.txt')) if os.path.exists(p))
CODES = ['41595103', '41597101']


def get(data, flt):
    out, page, total = [], 1, 1
    while page <= total:
        q = dict(service='data', request='GetFeature', data=data, key=KEY, domain=DOMAIN, format='json', size='1000',
                 page=str(page), geometry='true', attribute='true', crs='EPSG:4326', attrFilter=flt)
        r = json.loads(urllib.request.urlopen('https://api.vworld.kr/req/data?' + urllib.parse.urlencode(q), timeout=120).read().decode('utf-8'))['response']
        if r.get('status') != 'OK':
            raise RuntimeError(str(r.get('error')))
        total = int(r['page']['total'])
        out += r['result']['featureCollection']['features']
        page += 1
        time.sleep(0.3)
    return out


def main():
    res = {}
    for code in CODES:
        f = [x for x in get('LT_C_ADEMD_INFO', 'emd_cd:=:' + code) if x['properties']['emd_cd'] == code]
        g = shape(f[0]['geometry']).buffer(0)
        ps = [shape(x['geometry']).buffer(0) for x in get('LP_PA_CBND_BUBUN', 'pnu:like:' + code + '00') if x['properties']['pnu'].startswith(code)]
        u = unary_union(ps)
        fit = u.intersection(g).area / u.area
        print(code, f[0]['properties']['full_nm'], '필지', len(ps), '경계 안에 든 필지 넓이 %.4f' % fit)
        if fit < 0.99:
            print('저장하지 않음: 필지와 맞지 않는다')
            return
        res[code] = mapping(shapely.set_precision(g, 1e-6))
    json.dump(res, open(os.path.join(HERE, 'split_emd.json'), 'w', encoding='utf-8'), separators=(',', ':'))
    print('저장 split_emd.json', os.path.getsize(os.path.join(HERE, 'split_emd.json')) // 1024, 'KB')


if __name__ == '__main__':
    main()

# 법정동 경계를 매달 브이월드 2D 데이터 API로 받는다(2026-12-02, B15). 예전에는 사람이 브이월드에 로그인해 zip을 받았다.
# 자료: 국토교통부 브이월드 LT_C_ADSIGG_INFO(시군구), LT_C_ADEMD_INFO(법정 읍면동), LT_C_ADRI_INFO(법정리). 경위도(EPSG:4326).
# 키: 카페지도/vworld_key.txt(깃 밖). 받는 곳은 사이트 주소(domain)를 함께 보내야 한다.
#
# 하는 일
#   1. 시도마다 1000개씩 쪽을 넘겨 셋을 다 받는다. 받은 것은 작업/법정구역/vworld_api_<내용 해시>/ 에 SIG, EMD, LIO.jsonl로 둔다.
#      내용이 같으면 폴더 이름도 같아서, 경계가 안 바뀐 달에는 다시 만들 것이 없다.
#   2. 지금 올린 legal.js의 법정동, 리 이름과 대조한다. 1% 넘게 사라졌으면 API가 덜 준 것으로 보고 쓰지 않는다.
# 끝 줄
#   "법정구역 API 바뀜 <폴더>"   : 새 경계로 다시 만들면 된다
#   "법정구역 API 같음 <폴더>"   : legal.js가 이미 이 자료로 만든 것
#   "법정구역 API 쓰지 않음: ..." : 받기 실패나 대조 실패(끝 코드는 0, 예전 경계를 그대로 쓴다)
import sys, os, json, time, hashlib, shutil, urllib.request, urllib.parse

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
from build_legal import SIDO_CODE, DROP_EMD, sig_path

OUT = os.path.join(HERE, '작업', '법정구역')
# 키는 카페지도 폴더에 있다(작업 사본 폴더에서 돌릴 때는 원래 폴더 쪽)
KEY_PATHS = [os.path.join(ROOT, 'vworld_key.txt'), os.path.join(ROOT.split(os.sep + '.claude' + os.sep)[0], 'vworld_key.txt')]
DOMAIN = 'zxcvzxcv789878987-sys.github.io'
LAYERS = [('SIG', 'LT_C_ADSIGG_INFO', 'sig_cd', 'full_nm'), ('EMD', 'LT_C_ADEMD_INFO', 'emd_cd', 'emd_kor_nm'),
          ('LIO', 'LT_C_ADRI_INFO', 'li_cd', 'li_kor_nm')]


def rnd(c):
    return [rnd(x) for x in c] if isinstance(c[0], list) else [round(c[0], 6), round(c[1], 6)]


def get(key, data, flt, page):
    q = dict(service='data', request='GetFeature', data=data, key=key, domain=DOMAIN, format='json', size='1000',
             page=str(page), geometry='true', attribute='true', crs='EPSG:4326', attrFilter=flt)
    for t in range(4):
        try:
            r = json.loads(urllib.request.urlopen('https://api.vworld.kr/req/data?' + urllib.parse.urlencode(q), timeout=120).read().decode('utf-8'))['response']
            if r.get('status') == 'NOT_FOUND':
                return 0, []
            if r.get('status') != 'OK':
                raise RuntimeError(str(r.get('error'))[:200])
            return int(r['page']['total']), r['result']['featureCollection']['features']
        except Exception as e:
            err = e
            time.sleep(5 * (t + 1))
    raise RuntimeError('%s %s 쪽 %d: %s' % (data, flt, page, err))


def legal_keys():
    """지금 올린 legal.js의 법정동(EMD)과 리(LIO) 이름표 집합."""
    p = os.path.join(ROOT, 'legal.js')
    if not os.path.exists(p):
        return None, None, ''
    s = open(p, encoding='utf-8').read()
    L = json.loads(s[s.index('{'):s.rindex('}') + 1])
    n = L['n'].split('|')
    emd, lio = set(), set()
    for j, nm in enumerate(n):
        (emd if L['up'][j] < 0 else lio).add(L['g'][L['gi'][j]] + ' ' + nm)
    return emd, lio, L.get('src', '')


def main():
    key = next((open(p).read().strip() for p in KEY_PATHS if os.path.exists(p)), None)
    if not key:
        print('법정구역 API 쓰지 않음: vworld_key.txt가 없다')
        return
    rows = {}
    try:
        for tag, data, cd, nm in LAYERS:
            seen, out = set(), []
            for sd in sorted(SIDO_CODE):
                page, total = 1, 1
                while page <= total:
                    total, fs = get(key, data, '%s:like:%s' % (cd, sd), page)
                    for f in fs:
                        p = f['properties']
                        if p[cd] in seen or not p[cd].startswith(sd):
                            continue
                        seen.add(p[cd])
                        g = f['geometry']
                        out.append(json.dumps({'A1': p[cd], 'A2': p[nm], 'g': {'type': g['type'], 'coordinates': rnd(g['coordinates'])}},
                                              ensure_ascii=False, separators=(',', ':')))
                    page += 1
            out.sort()
            rows[tag] = out
            print(tag, len(out))
    except Exception as e:
        print('법정구역 API 쓰지 않음: 받기 실패', str(e)[:300])
        return
    h = hashlib.sha1('\n'.join(l for t in ('SIG', 'EMD', 'LIO') for l in rows[t]).encode('utf-8')).hexdigest()[:10]
    name = 'vworld_api_' + h
    d = os.path.join(OUT, name)
    if not os.path.isdir(d):
        tmp = d + '.part'
        shutil.rmtree(tmp, ignore_errors=True)
        os.makedirs(tmp)
        for t, ls in rows.items():
            open(os.path.join(tmp, t + '.jsonl'), 'w', encoding='utf-8').write('\n'.join(ls) + '\n')
        os.replace(tmp, d)
    # 대조: 시군구 이름은 build_legal.py와 같은 방법으로 만든다
    sig = {}
    for l in rows['SIG']:
        a = json.loads(l)
        sig[a['A1']] = sig_path(a['A1'], a['A2'])
    emd = {sig.get(json.loads(l)['A1'][:5], '') + ' ' + json.loads(l)['A2'] for l in rows['EMD'] if json.loads(l)['A1'] not in DROP_EMD}
    lio = {sig.get(json.loads(l)['A1'][:5], '') + ' ' + json.loads(l)['A2'] for l in rows['LIO']}
    old_e, old_l, src = legal_keys()
    # 한 번 받은 것이 240MB쯤이라, 이번 것과 legal.js가 쓰는 것 말고는 지운다
    for f in os.listdir(OUT):
        if f.startswith('vworld_api_') and f not in (name, src):
            shutil.rmtree(os.path.join(OUT, f), ignore_errors=True)
    if old_e is not None:
        for what, new, old in (('법정동', emd, old_e), ('리', lio, old_l)):
            gone, add = sorted(old - new), sorted(new - old)
            print('%s 지금 %d, 받은 것 %d, 없어짐 %d %s, 새로 %d %s' % (what, len(old), len(new), len(gone), gone[:8], len(add), add[:8]))
            if len(gone) > 0.01 * len(old):
                print('법정구역 API 쓰지 않음: %s이 1%% 넘게 사라졌다(API가 덜 준 것으로 본다)' % what)
                return
    print('법정구역 API %s %s' % ('같음' if src == name else '바뀜', name))


if __name__ == '__main__':
    main()

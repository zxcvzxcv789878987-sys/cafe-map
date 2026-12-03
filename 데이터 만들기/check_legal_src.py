# 새 법정구역 자료(브이월드 API로 받은 폴더 등)로 바꿔도 되는지 본다(B15, 2026-12-02).
# 까닭: 2026-12-02에 API 경계로 다시 만들어 보니 카페 328곳의 동이 바뀌었는데, 브이월드 주소 찾기(getAddress)에
#  물어보니 예전 zip이 맞은 곳 21, API가 맞은 곳 9였다. API 경계가 늘 더 나은 것은 아니어서 바꾸기 전에 견준다.
# 하는 일: 새 자료로 카페 동을 다시 붙여 본 뒤(임시 파일), 동이 바뀐 카페를 (예전 동, 새 동) 짝마다 한 곳씩 40곳까지
#  주소 찾기에 물어 어느 쪽이 맞는지 센다. 새 쪽이 맞은 수가 예전 쪽의 두 배 이상이고 3곳 이상이면 바꾼다.
# 사용법: python -X utf8 check_legal_src.py <새 자료> <cafes.js>
# 끝 줄: "법정구역 바꿈 ..." 또는 "법정구역 안 바꿈 ..."(끝 코드는 늘 0)
import sys, os, json, shutil, tempfile, subprocess, urllib.request, urllib.parse, random

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
DOMAIN = 'zxcvzxcv789878987-sys.github.io'
KEY_PATHS = [os.path.join(ROOT, 'vworld_key.txt'), os.path.join(ROOT.split(os.sep + '.claude' + os.sep)[0], 'vworld_key.txt')]
SAMPLE = 40


def load(p):
    s = open(p, encoding='utf-8').read()
    return json.loads(s[s.index('{'):s.rindex('}') + 1])


def dong_at(key, lon, lat):
    q = dict(service='address', request='getAddress', point='%f,%f' % (lon, lat), type='parcel', key=key, domain=DOMAIN, format='json')
    r = json.loads(urllib.request.urlopen('https://api.vworld.kr/req/address?' + urllib.parse.urlencode(q), timeout=30).read().decode('utf-8'))['response']
    return r['result'][0]['structure'].get('level4L', '') if r.get('status') == 'OK' else ''


def main(src, cafes):
    key = next((open(p).read().strip() for p in KEY_PATHS if os.path.exists(p)), None)
    if not key:
        print('법정구역 안 바꿈: vworld_key.txt가 없다')
        return
    # 예전 동도 여기서 다시 붙인다(B19, 2026-12-03). refresh.py는 build.py로 cafes.js를 새로 만든 직후(아직 ld 칸이 없을 때) 이 대조를 불러서,
    #  cafes.js의 ld를 그대로 읽으면 KeyError로 갱신 전체가 멈췄다. 예전 자료는 legal.js를 만든 자료(src)다.
    try:
        old_src = os.path.join(HERE, '작업', '법정구역', load(os.path.join(ROOT, 'legal.js'))['src'])
    except (OSError, ValueError, KeyError):
        old_src = ''
    if not os.path.exists(old_src):
        print('법정구역 안 바꿈: 예전 법정구역 자료가 없다', old_src)
        return
    out = {}
    for name, s in (('예전', old_src), ('새', src)):
        tmp = os.path.join(tempfile.mkdtemp(), 'cafes.js')
        shutil.copy2(cafes, tmp)
        p = subprocess.run([sys.executable, '-I', '-X', 'utf8', os.path.join(HERE, 'legal_cafes.py'), s, tmp], capture_output=True, text=True, encoding='utf-8', errors='replace')
        if p.returncode != 0:
            print('법정구역 안 바꿈: %s 자료로 동 붙이기 실패' % name, (p.stderr or '')[-300:])
            return
        out[name] = load(tmp)
    a, b = out['예전'], out['새']
    pairs = {}
    for i in range(len(a['ld'])):
        o, n = a['ldk'][a['ld'][i]], b['ldk'][b['ld'][i]]
        if o != n:
            pairs.setdefault((o, n), []).append(i)
    changed = sum(len(v) for v in pairs.values())
    picks = list(pairs.items())
    random.Random(0).shuffle(picks)
    new_ok = old_ok = 0
    for (o, n), ix in picks[:SAMPLE]:
        i = ix[0]
        try:
            d = dong_at(key, b['lng'][i] / 1e5, b['lat'][i] / 1e5)
        except Exception:
            continue
        if d and n.endswith(' ' + d):
            new_ok += 1
        elif d and o.endswith(' ' + d):
            old_ok += 1
    msg = '동이 바뀌는 카페 %d곳, 주소 찾기와 맞음 새 자료 %d, 예전 %d' % (changed, new_ok, old_ok)
    if changed == 0 or (new_ok >= 3 and new_ok >= 2 * old_ok):
        print('법정구역 바꿈:', msg)
    else:
        print('법정구역 안 바꿈:', msg)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])

# 카페 링크 미리보기용 이름표 표(B11, 2026-12-03). 사용법: python -I -X utf8 cafe_names.py [cafes.js 경로]
# 중계 서버의 /c/이름표 페이지가 이 표에서 그 카페의 진짜 이름과 주소를 찾아 미리보기 상자에 넣는다.
#  링크에 붙은 이름과 주소는 믿지 않는다(누구나 우리 주소로 아무 문구 상자를 만들 수 있어서).
# 결과: 저장소의 cn/<이름표 앞 두 글자>.json = {이름표: [화면에 보이는 이름, 시도 시군구 도로명 주소]}.
#  이름표는 index.html의 cidOf와 같은 방법(원래 이름|주소의 해시, cafe_info.py의 hash36을 그대로 씀).
# refresh.py가 매달 cafe_info.py 다음에 부른다. 공개 cafes.js에 있는 이름과 주소만 담는다.
import os, sys, json, shutil

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(ROOT, 'cn')


def imul(a, b):
    return ((a & 0xffffffff) * (b & 0xffffffff)) & 0xffffffff


def hash36(s):
    """index.html의 hash36과 같은 값. 자바스크립트 charCodeAt처럼 UTF-16 단위로 센다."""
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


src = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'cafes.js')
s = open(src, encoding='utf-8').read()
D = json.loads(s[s.index('=') + 1:s.rindex(';')])
N = len(D['name'])
dong, dongOf = D.get('dongA') or D['dong'], D.get('dongOfA') or D['dongOf']
files = {}
for i in range(N):
    g = D['sgg'][dong[dongOf[i]][1]]
    sido, sg = D['sido'][g[1]], g[0]
    addr = (sido if sg == sido else sido + ' ' + sg) + ' ' + D['road'][i]
    cid = hash36(D.get('cname', {}).get(str(i), D['name'][i]) + '|' + addr)
    files.setdefault(cid[:2], {}).setdefault(cid, [D['name'][i], addr])
tmp = OUT + '.tmp'
shutil.rmtree(tmp, ignore_errors=True)
os.makedirs(tmp)
total = 0
for k, v in files.items():
    p = os.path.join(tmp, k + '.json')
    with open(p, 'w', encoding='utf-8') as f:
        json.dump(v, f, ensure_ascii=False, separators=(',', ':'), sort_keys=True)
    total += os.path.getsize(p)
shutil.rmtree(OUT, ignore_errors=True)
os.replace(tmp, OUT)
print('저장 cn/', len(files), '개 파일', total // 1024, 'KB, 카페', sum(len(v) for v in files.values()), '/', N, flush=True)

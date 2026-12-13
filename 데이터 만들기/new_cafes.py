# 동네 새 카페 표(C8 3단계, B321, 2026-12-14). 사용법: python -I -X utf8 new_cafes.py [cafes.js 경로]
# refresh.py가 cafe_names.py 바로 앞에서 부른다(그때 cn/에는 지난달 이름표가 남아 있다).
# 이번 달 cafes.js에 새로 들어온 이름표 가운데 문 연 달(인허가일자)이 열두 달 안인 카페만 새 카페로 센다.
#  이름표는 이름과 주소로 만들어서 간판만 바꿔 달아도 새 이름표가 되는데, 문 연 달을 보면 예전부터 있던 가게가 섞이지 않는다.
# 결과: 저장소의 newc.json = {"ym": "2026-12", "d": {"서울 강남구 역삼동": [이름표, ...]}}. 동네는 cafes.js의 ldk(법정동) 이름.
#  같은 달에 두 번 돌리면 앞서 적은 것에 더한다(두 번째에는 지난번과 같은 cn과 비교해서 거의 비기 때문).
#  중계 서버가 날마다 이 파일을 보고 그 동네를 고른 사람에게 폰 알림을 보내고, 앱은 알림을 눌렀을 때 목록을 보인다.
import os, sys, json, glob, datetime

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
src = open(os.path.join(HERE, 'cafe_names.py'), encoding='utf-8').read()
ns = {'__file__': os.path.join(HERE, 'cafe_names.py')}
exec(src[:src.index('src = sys.argv')], ns)
hash36 = ns['hash36']

old = set()
for f in glob.glob(os.path.join(ROOT, 'cn', '*.json')):
    old.update(json.load(open(f, encoding='utf-8')).keys())
if len(old) < 50000:
    print('지난달 이름표가 없다(', len(old), '). 새 카페 표를 만들지 않는다.', flush=True)
    sys.exit(0)
p = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'cafes.js')
s = open(p, encoding='utf-8').read()
D = json.loads(s[s.index('=') + 1:s.rindex(';')])
dong, dongOf = D.get('dongA') or D['dong'], D.get('dongOfA') or D['dongOf']
today = datetime.date.today()
cur = today.year * 12 + today.month
ym = today.strftime('%Y-%m')
out_p = os.path.join(ROOT, 'newc.json')
prev = json.load(open(out_p, encoding='utf-8')) if os.path.exists(out_p) else {}
d = prev.get('d', {}) if prev.get('ym') == ym else {}
n = 0
for i in range(len(D['name'])):
    y = D['since'][i]
    if not y or cur - (y // 100 * 12 + y % 100) > 12:
        continue
    g = D['sgg'][dong[dongOf[i]][1]]
    sido, sg = D['sido'][g[1]], g[0]
    addr = (sido if sg == sido else sido + ' ' + sg) + ' ' + D['road'][i]
    cid = hash36(D.get('cname', {}).get(str(i), D['name'][i]) + '|' + addr)
    if cid in old:
        continue
    k = D['ldk'][D['ld'][i]]
    if cid not in d.setdefault(k, []):
        d[k].append(cid); n += 1
with open(out_p, 'w', encoding='utf-8') as f:
    json.dump({'ym': ym, 'd': d}, f, ensure_ascii=False, separators=(',', ':'), sort_keys=True)
print('새 카페', n, '곳 더함, 동네', len(d), '곳', flush=True)

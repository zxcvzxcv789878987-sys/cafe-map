# 전국 버스정류장(국토교통부 정류소 목록, 작업/info_src/bus_stops.csv)을 지도용 작은 파일로 나눈다(2026-11-28).
# 지도의 파란 정류장 표시가 OpenStreetMap 자료라 빠진 곳이 많아서(수원 정자동 26%, 강남역 7%) 공공데이터로 직접 그린다.
# 한 칸은 위도, 경도 0.05도(가로세로 약 4~5km). 파일 이름은 bus/<위도칸>_<경도칸>.json(칸 = floor(좌표 * 20)).
# 한 줄: [위도*1e5, 경도*1e5, 이름, 정류장 아이디(nodeid), 도시 코드, 정류장 번호(서울은 arsId)]
# 지나가기만 하는 정류장(이름에 미정차)은 뺀다.
# 검색 색인(2026-11-28 사용자: 정류장 이름, 번호로 검색): busidx/n<첫 글자 코드>.json, busidx/a<번호 앞 두 자리>.json.
#  이름은 점(.)으로 나눈 조각마다 첫 글자 칸에 넣는다(SK스카이뷰.다솔초등학교는 's' 칸과 '다' 칸). 같은 이름은 한 줄로 묶는다.
#  한 줄: [이름, 도시 이름, [[칸, 칸 안 순번, 정류장 번호], ...]]
# 실행: python -I -X utf8 bus_tiles.py
import csv, json, os, shutil

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '작업', 'info_src', 'bus_stops.csv')
OUT = os.path.join(HERE, '..', 'bus')

rows = list(csv.reader(open(SRC, encoding='cp949')))[1:]
# 국토부 정류장 목록에 빠진 시군(B162, 2026-12-11): 익산은 TAGO에 실시간이 있는데 목록에는 15곳뿐이었다.
#  TAGO 정류소 목록(getSttnNoList cityCode=35030)으로 받은 것을 같은 모양으로 bus_stops_extra.csv에 두고 더한다. 이미 있는 아이디는 건너뛴다.
EXTRA = os.path.join(HERE, '작업', 'info_src', 'bus_stops_extra.csv')
if os.path.exists(EXTRA):
    have = {r[0] for r in rows}
    rows += [r for r in list(csv.reader(open(EXTRA, encoding='cp949')))[1:] if r[0] not in have]
# B404(사용자 2026-12-15: 카카오는 남태령역(중)인데 우리는 왜 없나) 서울시 자료(서울BIS)는 중앙버스전용차로 정류장 이름에 (중)을 붙이지 않는다(경기도 자료는 붙인다).
#  서울 열린데이터광장 '서울시 중앙차로 버스정류소 리스트'(OA-21288, 달마다 새 파일)를 작업/info_src/seoul_center_stops.csv로 두고, 표준ID(SEB+표준ID)가 맞는 정류장 이름 끝에 (중)을 붙인다.
CENTER = os.path.join(HERE, '작업', 'info_src', 'seoul_center_stops.csv')
center = {'SEB' + r[0] for r in list(csv.reader(open(CENTER, encoding='utf-8')))[1:]} if os.path.exists(CENTER) else set()
tiles = {}
for r in rows:
    nm = r[1].strip()
    nm0 = nm   # 칸 안 차례는 (중)을 붙이기 전 이름으로 정한다(즐겨찾기 등이 칸, 순번으로 정류장을 기억해서 차례가 바뀌면 안 된다)
    if r[0] in center and not nm.endswith('(중)'):
        nm += '(중)'
    if not nm or '미정차' in nm:
        continue
    try:
        la, lo = float(r[2]), float(r[3])
    except ValueError:
        continue
    if not (33 < la < 39 and 124 < lo < 132):
        continue
    k = '%d_%d' % (int(la * 20 // 1), int(lo * 20 // 1))
    tiles.setdefault(k, []).append([round(la * 1e5), round(lo * 1e5), nm, r[0], r[6], r[5], r[7], nm0])

# 폴더째 지우면 OneDrive나 켜 둔 서버가 폴더를 잡고 있을 때 지우기에 실패한다(2026-12-11). 폴더는 두고 안의 파일만 지운다.
def clear(d):
    os.makedirs(d, exist_ok=True)
    for f in os.listdir(d):
        if f.endswith('.json'):
            os.remove(os.path.join(d, f))
clear(OUT)
def city(t):
    t = t.split()[-1] if t.split() else ''
    for a, b in (('특별자치시', ''), ('특별자치도', ''), ('특별시', ''), ('광역시', '')):
        if t.endswith(a) and len(t) > len(a):
            return t[:-len(a)] + b
    return t

total = 0
names, nums = {}, {}
for k, v in tiles.items():
    v.sort(key=lambda x: x[:2] + [x[7]] + x[3:7])
    for j, x in enumerate(v):
        g = names.setdefault((x[2], city(x[6])), [])
        g.append([k, j, x[5]])
        if len(x[5]) >= 2 and x[5].isdigit():
            nums.setdefault(x[5][:2], []).append([x[2], city(x[6]), [[k, j, x[5]]]])
    with open(os.path.join(OUT, k + '.json'), 'w', encoding='utf-8', newline='') as f:
        json.dump([x[:6] for x in v], f, ensure_ascii=False, separators=(',', ':'))
    total += len(v)

IDX = os.path.join(HERE, '..', 'busidx')
clear(IDX)
shards = {}
for (nm, ct), ps in names.items():
    heads = set()
    for part in [nm.replace(' ', '')] + nm.split('.'):
        part = part.strip().lower()
        if part:
            heads.add(part[0])
    for h in heads:
        shards.setdefault('n%x' % ord(h), []).append([nm, ct, ps])
for k, v in nums.items():
    shards['a' + k] = v
for k, v in shards.items():
    with open(os.path.join(IDX, k + '.json'), 'w', encoding='utf-8', newline='') as f:
        json.dump(v, f, ensure_ascii=False, separators=(',', ':'))
isz = sum(os.path.getsize(os.path.join(IDX, f)) for f in os.listdir(IDX))
print('색인 파일', len(shards), '크기 %.1fMB' % (isz / 1e6), '가장 큰 파일 %.0fKB' % (max(os.path.getsize(os.path.join(IDX, f)) for f in os.listdir(IDX)) / 1e3))
size = sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT))
print('칸', len(tiles), '정류장', total, '크기 %.1fMB' % (size / 1e6), '가장 큰 칸', max(len(v) for v in tiles.values()))
import sys as _s, os as _o; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); from stamp import stamp; stamp('bus')   # 지도 자료 창의 정류장 갱신일(dates.js). bus/, busidx/와 같이 커밋한다


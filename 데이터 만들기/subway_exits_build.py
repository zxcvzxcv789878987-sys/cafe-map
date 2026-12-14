# B345 지하철 출구 번호(subway_exits.js)를 만든다.
# 자료: OpenStreetMap(© OpenStreetMap contributors, ODbL). Geofabrik south-korea-latest.osm.pbf를 받아
#   python osm_exits_pbf.py <pbf> <출구.json> 으로 출구를 뽑은 뒤 python subway_exits_build.py <출구.json> 으로 만든다.
# 번호(ref)가 있는 출구만 쓴다. "한강진역 2번출구"처럼 적힌 것은 "2"로 줄이고, 숫자가 없는 것(엘리베이터, 공사중)은 뺀다.
import json, re, sys, os
d = json.load(open(sys.argv[1], encoding='utf-8'))
out, seen = [], set()
for e in d['ent']:
    r = (e.get('ref') or '').strip()
    m = re.search(r'(\d{1,2}(?:-\d)?)\s*번?\s*(?:출구)?$', r) or re.fullmatch(r'(\d{1,2}(?:-\d)?)', r)
    if not m: continue
    x, y, r = round(e['lng'] * 1e5), round(e['lat'] * 1e5), m.group(1)
    if (x, y, r) in seen: continue
    seen.add((x, y, r)); out.append([x, y, r])
out.sort()
dst = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'subway_exits.js')
with open(dst, 'w', encoding='utf-8', newline='\n') as f:
    f.write('// 지하철 출구 번호(데이터 만들기/subway_exits_build.py가 만듦). [경도*1e5, 위도*1e5, 번호]. 자료: © OpenStreetMap contributors (ODbL)\n')
    f.write('window.SUBWAY_EXITS=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(len(out), os.path.getsize(dst))

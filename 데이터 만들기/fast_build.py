# 빠른 환승(D4, 2026-12-05): 국토교통부_철도역 빠른 환승 정보(공공데이터포털 15151816, 파일 데이터)를 앱용 fast.js로 만든다.
# 대중교통 길에서 지하철을 갈아탈 때, 내리기 전 구간 아래에 "빠른 환승 3-2"(몇째 칸, 몇째 문)를 보여 준다.
# 받은 파일은 데이터 만들기/작업/fast_transfer.csv에 둔다(파일 내려받기는 사용자가 허락한 뒤에, 2026-12-04에 받아 둠).
# 한 줄: FAST["노선|역"] = [[종착역, 갈아탈 노선, 갈아탄 뒤 다음 역, 칸, 문], ...]
#   노선과 역 이름은 앱과 같은 방법으로 줄인다(fastLine, fastSta와 같게): 띄어쓰기, 괄호, 끝의 "역", "선", "라인"을 뗀다.
#   운영 기관이 부산, 대구교통공사면 노선 앞에 부산, 대구를 붙인다(앱 지하철 자료의 "부산1호선"과 맞춘다).
# 칸이나 문이 비어 있는 줄(10줄)은 뺀다.
# 실행: python -I -X utf8 "데이터 만들기/fast_build.py"
import csv, io, json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '작업', 'fast_transfer.csv')
OUT = os.path.join(HERE, '..', 'fast.js')

ALIAS = {'용인에버라인': '에버라인', '자기부상': '인천자기부상', '우이신설': '우이신설선'}


def line(org, name):
    name = ALIAS.get(name, name)
    if org.startswith('부산교통공사'):
        name = '부산' + name
    elif org.startswith('대구교통공사'):
        name = '대구' + name
    s = re.sub(r'\s+', '', name)
    s = re.sub(r'^수도권', '', s)
    return re.sub(r'(선|라인)$', '', s)


def sta(name):
    s = re.sub(r'\(.*?\)', '', name or '')
    s = re.sub(r'\s+', '', s)
    return re.sub(r'역$', '', s)


def main():
    b = open(SRC, 'rb').read()
    for enc in ('utf-8-sig', 'cp949'):
        try:
            t = b.decode(enc)
            break
        except UnicodeDecodeError:
            pass
    rows = list(csv.DictReader(io.StringIO(t)))
    out, n, skip = {}, 0, 0
    for r in rows:
        car, door = (r.get('차량순서') or '').strip(), (r.get('차량출입문번호') or '').strip()
        if not car or not door:
            skip += 1
            continue
        k = line(r['철도운영기관명'], r['노선명']) + '|' + sta(r['역명'])
        v = [sta(r['종착역명']), line(r['환승철도운영기관'], r['환승선명']), sta(r['환승이후역명']), int(car), int(door)]
        if v not in out.setdefault(k, []):
            out[k].append(v)
            n += 1
    js = ('// 빠른 환승(데이터 만들기/fast_build.py가 만듦). 국토교통부_철도역 빠른 환승 정보(공공데이터포털 15151816).\n'
          '// FAST["노선|역"] = [[종착역, 갈아탈 노선, 갈아탄 뒤 다음 역, 칸, 문]]\n'
          'window.FAST=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
    open(OUT, 'w', encoding='utf-8', newline='\n').write(js)
    print('줄 %d개(뺀 줄 %d), 역과 노선 %d개, %d바이트' % (n, skip, len(out), len(js.encode('utf-8'))))


if __name__ == '__main__':
    main()

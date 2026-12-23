# 자료별 갱신 날짜(dates.js)를 오늘로 적는다. 앱(index.html의 licGonePull, licNewPull)이 cafe 날짜를 읽으니 파일을 지우지 않는다. 자료를 새로 만든 스크립트가 끝에서 부른다(B11, 2026-12-03).
#   cafe: 카페 목록(refresh.py)   park: 주차장(refresh.py)   legal: 동, 시군구 경계(refresh.py, 바뀐 달만)
#   bus: 버스 정류장(bus_tiles.py)   sub: 지하철역(subway_build.py)
# dates.js를 바꾼 뒤에는 만든 자료와 같이 커밋한다(refresh.py는 저절로 같이 올린다).
import os, json, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PATH = os.path.join(ROOT, 'dates.js')
HEAD = 'window.DATA_DATES='


def stamp(*keys):
    try:
        s = open(PATH, encoding='utf-8').read()
        d = json.loads(s[s.index(HEAD) + len(HEAD):s.rindex('}') + 1])
    except (OSError, ValueError):
        d = {}
    today = datetime.date.today().isoformat()
    for k in keys:
        d[k] = today
    with open(PATH, 'w', encoding='utf-8', newline='\n') as f:
        f.write('// 자료별 마지막 갱신일. 앱(B702)이 cafe 날짜로 그 뒤에 닫은 카페와 새로 연 카페를 서버에서 받는다. 데이터 만들기/stamp.py가 고친다.\n' + HEAD + json.dumps(d, ensure_ascii=False, sort_keys=True) + ';\n')

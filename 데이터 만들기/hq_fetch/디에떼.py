# 디에떼 본사 매장 목록 받기. run_all.py가 불러 쓴다(csv는 run_all.py가 쓴다).
# 이 누리집은 디에떼에스프레소와 아이에떼커피를 한 목록에 둔다. 아이에떼는 아이에떼커피.py가 받는다(2026-12-22, 전에는 모두 디에떼로 들어가 같은 매장이 두 번 생겼다).
# 지점 이름 없이 화면 제목("매장찾기 40")이 이름 자리에 온 줄은 어느 브랜드인지 몰라 뺀다.
import os, re, importlib.util
_s = importlib.util.spec_from_file_location('_hq_common', os.path.join(os.path.dirname(os.path.abspath(__file__)), '_common.py'))
C = importlib.util.module_from_spec(_s); _s.loader.exec_module(C)

SOURCE = 'https://etecoffee.kr/find'


def fetch():
    rows = C.imweb_map(SOURCE)
    return C.need([r for r in rows if '디에떼' in r[0]], 15, '디에떼')

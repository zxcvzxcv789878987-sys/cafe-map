# 아이에떼커피 본사 매장 목록 받기. run_all.py가 불러 쓴다(csv는 run_all.py가 쓴다).
# 디에떼에스프레소와 한 누리집, 한 목록을 쓴다(디에떼.py 참고).
import os, re, importlib.util
_s = importlib.util.spec_from_file_location('_hq_common', os.path.join(os.path.dirname(os.path.abspath(__file__)), '_common.py'))
C = importlib.util.module_from_spec(_s); _s.loader.exec_module(C)

SOURCE = 'https://etecoffee.kr/find'


def fetch():
    rows = C.imweb_map(SOURCE)
    return C.need([r for r in rows if re.search(r'아이에떼', r[0])], 5, '아이에떼커피')

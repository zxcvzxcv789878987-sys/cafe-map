# 순수 파이썬으로 OSM PBF에서 지하철 출구(railway=subway_entrance)와 역 노드를 뽑는다(osmium은 윈도 정책에 막힘)
import sys, struct, zlib, json
def varint(b, i):
    r = s = 0
    while True:
        c = b[i]; i += 1; r |= (c & 0x7f) << s
        if c < 0x80: return r, i
        s += 7
def fields(b):
    i, n = 0, len(b)
    while i < n:
        k, i = varint(b, i); f, t = k >> 3, k & 7
        if t == 0: v, i = varint(b, i)
        elif t == 2: l, i = varint(b, i); v = b[i:i+l]; i += l
        elif t == 1: v = b[i:i+8]; i += 8
        elif t == 5: v = b[i:i+4]; i += 4
        else: raise ValueError(t)
        yield f, v
def packed(b):
    out, i, n = [], 0, len(b)
    while i < n:
        v, i = varint(b, i); out.append(v)
    return out
def zz(v): return (v >> 1) ^ -(v & 1)
src, dst = sys.argv[1], sys.argv[2]
ent, sta = [], []
WANT = (b'subway_entrance', b'station')
with open(src, 'rb') as fh:
    nb = 0
    while True:
        h = fh.read(4)
        if len(h) < 4: break
        hl = struct.unpack('>I', h)[0]; hdr = dict(fields(fh.read(hl)))
        blob = dict(fields(fh.read(hdr[3])))
        if hdr[1] != b'OSMData': continue
        data = zlib.decompress(blob[3]) if 3 in blob else blob[1]
        nb += 1
        if b'subway_entrance' not in data and b'subway' not in data and b'light_rail' not in data: continue
        st, groups, gran, lao, loo = [], [], 100, 0, 0
        for f, v in fields(data):
            if f == 1: st = [x for g, x in fields(v) if g == 1]
            elif f == 2: groups.append(v)
            elif f == 17: gran = v
            elif f == 19: lao = v
            elif f == 20: loo = v
        def keep(tags, nid, la, lo):
            la = (lao + gran * la) * 1e-9; lo = (loo + gran * lo) * 1e-9
            if tags.get('railway') == 'subway_entrance' or (tags.get('entrance') and tags.get('railway') == 'train_station_entrance'):
                ent.append({'id': nid, 'lat': la, 'lng': lo, 'ref': tags.get('ref', ''), 'name': tags.get('name', '')})
            elif (tags.get('railway') in ('station', 'halt') or tags.get('public_transport') == 'station') and (tags.get('station') in ('subway', 'light_rail', 'monorail') or tags.get('subway') == 'yes' or tags.get('light_rail') == 'yes'):
                sta.append({'id': nid, 'lat': la, 'lng': lo, 'name': tags.get('name', '')})
        for g in groups:
            for f, v in fields(g):
                if f == 2:
                    d = dict((a, b) for a, b in fields(v) if a in (1, 8, 9, 10))
                    ids, las, los = packed(d.get(1, b'')), packed(d.get(8, b'')), packed(d.get(9, b''))
                    kv = packed(d.get(10, b''))
                    nid = la = lo = 0; p = 0
                    for k in range(len(ids)):
                        nid += zz(ids[k]); la += zz(las[k]); lo += zz(los[k])
                        tags = {}
                        while p < len(kv) and kv[p] != 0:
                            tags[st[kv[p]].decode('utf-8', 'replace')] = st[kv[p+1]].decode('utf-8', 'replace'); p += 2
                        p += 1
                        if tags: keep(tags, nid, la, lo)
                elif f == 1:
                    d = {}; 
                    for a, b in fields(v): d[a] = b
                    ks, vs = packed(d.get(2, b'')), packed(d.get(3, b''))
                    tags = {st[a].decode(): st[b].decode() for a, b in zip(ks, vs)}
                    if tags: keep(tags, d[1] if isinstance(d.get(1), int) else 0, zz(d.get(8, 0)), zz(d.get(9, 0)))
json.dump({'ent': ent, 'sta': sta}, open(dst, 'w', encoding='utf-8'), ensure_ascii=False)
print('blocks', nb, 'entrances', len(ent), 'with ref', sum(1 for e in ent if e['ref']), 'stations', len(sta))

#!/usr/bin/env python3
"""Nướng lớp phủ MẶT NƯỚC · BÃI CÁT từ OpenStreetMap thành src/data/cover.png.

  src/data/osm/cover.json   hình dạng lấy từ OSM (© OpenStreetMap contributors, ODbL):
                            mặt nước (natural=water), sông/suối/kênh (waterway=*),
                            bãi biển & cát (natural=beach|sand)
  src/data/cover.png        ảnh bảng màu 1024×2048, mỗi điểm ảnh = một ô DEM:
                            0 không có gì · 2 bãi cát
                            16 + q  mặt nước, mực nước = q/4 khối
                            80 + q  đất giữ nguyên nhóm, nóc nâng lên q/4 khối (bờ hồ Dương Đông)

  python3 tools/bake_cover.py                        nướng cover.png từ cover.json
  python3 tools/bake_cover.py --osm ways.json rel.json   dựng lại cover.json từ hai tệp Overpass, rồi nướng

Hai truy vấn Overpass (khung 9.85,103.82,10.48,104.10):
  ways.json:  way[natural=water]; way[waterway~"^(river|stream|canal)$"]; way[natural=beach];
              way[natural=sand]; way[landuse=reservoir];  → out tags geom;
  rel.json:   relation[natural=water]; relation[natural=beach];  → out geom;

Luật nướng (ô = 1 pixel DEM ≈ 37,6 m, tâm ô ở toạ độ nguyên — khớp clsAt trong mã):
  · chỉ tô ô ĐẤT (cao độ > 0,5 m và nằm trong vùng có số liệu địa mạo) — nước ở ô biển đã là biển;
  · mặt nước: ô bị đa giác phủ ≥ 40 %;
  · suối, kênh: chuỗi ô liền cạnh dọc theo tim dòng (rộng 1 ô — ký hiệu, không theo tỉ lệ);
    suối ngắn hơn STREAM_MIN_M bỏ qua; sông: thêm các ô kề để rộng ~RIVER_W ô;
  · bãi cát: ô bị phủ ≥ 15 %; phần bãi rơi vào ô biển của DEM (bờ DEM lệch bờ OSM) thì dời
    sang ô đất gần nhất trong 2 ô;
  · ao đứng riêng dưới POND_MIN ô bỏ qua: khoét xuống chỉ thành một hố vuông;
  · nước đè lên cát.

MỰC NƯỚC. Khối đất cao từng nấc 1 khối (25 m); nước nằm THẤP hơn bờ nửa khối hoặc hơn, nên
tính bằng phần tư khối. Mốc là nóc bờ thấp nhất quanh ô (nước không bao giờ cao hơn bờ).
  · dòng chảy: đi từ nguồn xuống, mực nước không bao giờ tăng (DEM nhiễu thì bị cắt, nhưng
    không cắt sâu quá một khối dưới bờ); · ao, hồ: phẳng, một mực cho cả mặt nước;
  · thấp nhất là 2/4 khối — vừa trên mặt biển (0,45 khối);
  · hồ Dương Đông là hồ ĐẬP: mực nước DAM_Q cao hơn thung lũng hạ lưu, bờ nào của DEM thấp
    hơn thì nâng lên; phía nam để trống cho thân đập (dap-tram-bom.js).
"""
import json, math, pathlib, sys
from PIL import Image, ImageDraw
import numpy as np

HERE = pathlib.Path(__file__).resolve().parent.parent
DATA = HERE / 'src' / 'data'
W, H, Z, X0, Y0 = 1024, 2048, 12, 3229, 1927
SS = 4
STREAM_MIN_M = 800
RIVER_W = 1.9
POND_MIN = 3
CUBE_M = 40075016.686 / 2 ** Z / 256 * math.cos(math.radians(10.22)) / 1.5     # mét cao độ mỗi khối
#  Hồ Dương Đông: mực nước (phần tư khối), hàng ô cuối cùng của lòng hồ, quãng cột thân đập.
#  Công trình phóng cỡ ký hiệu nên lấn ra ao, ra sông bên cạnh: trả lại nền đất dưới chân nó.
#  (x0, x1, y0, y1) theo pixel DEM, kể cả hai đầu. WET: dòng sông dời sang đúng bấy nhiêu ô.
DRY = [(471, 472, 1056, 1057), (472, 474, 1058, 1058), (473, 474, 1059, 1059), (474, 474, 1060, 1060),      # chợ đêm Dinh Cậu
       (173, 179, 734, 737),                                                                                # Grand World (kênh vẽ riêng)
       (150, 157, 703, 716), (163, 168, 695, 713), (147, 152, 651, 652),                                    # VinWonders, Corona, sân golf
       (534, 538, 1365, 1371)]                                                                              # InterContinental
WET = [(474, 475, 1057, 1057), (475, 475, 1058, 1058), (476, 476, 1059, 1059)]
DAM_ID, DAM_Q, DAM_Y, DAM_X0, DAM_X1 = 'r17193756', 6, 959, 646, 660

def to_px(lon, lat):
    r = math.radians(lat)
    return (((lon + 180) / 360 * 2 ** Z - X0) * 256,
            ((1 - math.log(math.tan(r) + 1 / math.cos(r)) / math.pi) / 2 * 2 ** Z - Y0) * 256)

def from_overpass(ways_path, rel_path):
    rd = lambda g: [[round(p['lon'], 5), round(p['lat'], 5)] for p in g]
    def stitch(parts):
        parts = [p[:] for p in parts if len(p) > 1]
        rings = []
        while parts:
            ring = parts.pop(0)
            while ring[0] != ring[-1]:
                for i, p in enumerate(parts):
                    if p[0] == ring[-1]: ring += p[1:]; parts.pop(i); break
                    if p[-1] == ring[-1]: ring += p[::-1][1:]; parts.pop(i); break
                else: break
            if ring[0] == ring[-1] and len(ring) > 3: rings.append(ring)
        return rings
    out = []
    for e in json.load(open(ways_path))['elements']:
        t = e.get('tags', {}); g = e.get('geometry')
        if e['type'] != 'way' or not g: continue
        f = {'id': 'w%d' % e['id']}
        if t.get('name'): f['name'] = t['name']
        if 'waterway' in t: f.update(k=t['waterway'], line=rd(g))
        elif t.get('natural') in ('beach', 'sand'):
            if g[0] != g[-1]: continue
            f.update(k='beach', outer=[rd(g)])
        elif t.get('natural') == 'water' or t.get('landuse') == 'reservoir':
            if g[0] != g[-1]: continue
            f.update(k='water', outer=[rd(g)])
            if t.get('water'): f['water'] = t['water']
        else: continue
        out.append(f)
    for e in json.load(open(rel_path))['elements']:
        t = e.get('tags', {})
        ms = [m for m in e.get('members', []) if m.get('geometry')]
        f = {'id': 'r%d' % e['id'], 'k': 'beach' if t.get('natural') == 'beach' else 'water',
             'outer': stitch([rd(m['geometry']) for m in ms if m.get('role') != 'inner']),
             'inner': stitch([rd(m['geometry']) for m in ms if m.get('role') == 'inner'])}
        if t.get('name'): f['name'] = t['name']
        if t.get('water'): f['water'] = t['water']
        if f['outer']: out.append(f)
    (DATA / 'osm').mkdir(exist_ok=True)
    (DATA / 'osm' / 'cover.json').write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
    print('cover.json: %d hình' % len(out))

def bake():
    feats = json.loads((DATA / 'osm' / 'cover.json').read_text(encoding='utf-8'))
    dem = np.asarray(Image.open(DATA / 'dem.png').convert('RGB')).astype(np.int32)
    elev = np.round(dem[..., 0] * 256 + dem[..., 1] + dem[..., 2] / 256).astype(np.int32) - 32768
    lf = np.asarray(Image.open(DATA / 'landform.png').convert('RGBA').resize((W, H), Image.NEAREST))
    land = (elev > 0.5) & (lf[..., 3] >= 10)
    land[:85, :] = False; land[:500, :110] = False            # như isLandAt: ngoài vùng số liệu

    def coverage(kind):
        im = Image.new('L', (W * SS, H * SS), 0); d = ImageDraw.Draw(im)
        for f in feats:
            if f['k'] != kind: continue
            for role, val in (('outer', 255), ('inner', 0)):
                for ring in f.get(role, []):
                    d.polygon([((x + 0.5) * SS, (y + 0.5) * SS) for x, y in (to_px(*p) for p in ring)], fill=val)
        return np.asarray(im.resize((W, H), Image.BOX)).astype(np.float32) / 255

    cover = np.zeros((H, W), np.uint8)
    #  bãi cát
    sand = coverage('beach') >= 0.15
    ys, xs = np.nonzero(sand)
    moved = 0
    for y, x in zip(ys, xs):
        if land[y, x]: cover[y, x] = 2; continue
        best = None
        for dy in range(-2, 3):
            for dx in range(-2, 3):
                yy, xx = y + dy, x + dx
                if 0 <= yy < H and 0 <= xx < W and land[yy, xx]:
                    dd = dx * dx + dy * dy
                    if best is None or dd < best[0]: best = (dd, yy, xx)
        if best: cover[best[1], best[2]] = 2; moved += 1
    #  mặt nước
    poly = (coverage('water') >= 0.40) & land
    k = np.maximum(1, np.floor(np.maximum(elev, 0) / CUBE_M + 0.5)).astype(np.int32)        # nóc cột theo luật topOf
    lo = k.copy()                                                                            # bờ thấp nhất trong 3×3 ô
    pad = np.pad(np.where(land, k, 99), 1, constant_values=99)
    for dy in range(3):
        for dx in range(3): lo = np.minimum(lo, pad[dy:dy + H, dx:dx + W])
    q = np.zeros((H, W), np.int32)                                                           # mực nước, phần tư khối; 0 = cạn
    def put(y, x, v):
        if q[y, x] == 0 or v < q[y, x]: q[y, x] = v

    #  sông suối: đi từng ô, mỗi bước chỉ đổi một trục → chuỗi ô liền cạnh
    km = {'river': 0.0, 'stream': 0.0, 'canal': 0.0}; skipped = 0; nline = 0
    for f in feats:
        if 'line' not in f: continue
        pts = [to_px(*p) for p in f['line']]
        L = sum(math.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(pts, pts[1:])) * 37.6
        if f['k'] == 'stream' and L < STREAM_MIN_M: skipped += 1; continue
        km[f['k']] = km.get(f['k'], 0) + L / 1000
        chain = []
        for (ax, ay), (bx, by) in zip(pts, pts[1:]):
            n = max(1, int(math.ceil(max(abs(bx - ax), abs(by - ay)) * 4)))
            px, py = int(round(ax)), int(round(ay))
            for i in range(n + 1):
                x, y = int(round(ax + (bx - ax) * i / n)), int(round(ay + (by - ay) * i / n))
                for c in ([(px, y)] if x != px and y != py else []) + [(x, y)]:             # bước chéo: lấp ô góc
                    if 0 <= c[1] < H and 0 <= c[0] < W and land[c[1], c[0]] and (not chain or chain[-1] != c): chain.append(c)
                px, py = x, y
        if not chain: continue
        m = max(1, len(chain) // 5)
        if np.mean([elev[y, x] for x, y in chain[:m]]) < np.mean([elev[y, x] for x, y in chain[-m:]]): chain.reverse()
        cur, deep = 99, 3 if f['k'] == 'river' else 2
        for x, y in chain:
            cur = max(min(cur, lo[y, x]), lo[y, x] - 1, 1)
            put(y, x, max(2, 4 * cur - deep)); nline += 1
        if f['k'] == 'river':                                                                # nới rộng sang ô kề
            im = Image.new('L', (W * SS, H * SS), 0)
            ImageDraw.Draw(im).line([((x + 0.5) * SS, (y + 0.5) * SS) for x, y in pts], fill=255, width=round(RIVER_W * SS), joint='curve')
            wide = (np.asarray(im.resize((W, H), Image.BOX)) >= 128) & land & (q == 0)
            for y, x in zip(*np.nonzero(wide)):
                near = [q[yy, xx] for yy in range(max(0, y - 1), min(H, y + 2)) for xx in range(max(0, x - 1), min(W, x + 2)) if q[yy, xx] and not wide[yy, xx]]
                if near: put(y, x, max(2, min(min(near), 4 * lo[y, x] - 2)))

    #  ao, hồ, lòng sông rộng: mỗi vùng liền nhau một mực
    seen = np.zeros((H, W), bool)
    for y0, x0 in zip(*np.nonzero(poly)):
        if seen[y0, x0]: continue
        comp = [(y0, x0)]; seen[y0, x0] = True
        for y, x in comp:
            for yy, xx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
                if 0 <= yy < H and 0 <= xx < W and poly[yy, xx] and not seen[yy, xx]: seen[yy, xx] = True; comp.append((yy, xx))
        if len(comp) < POND_MIN and not any(q[max(0, y - 1):y + 2, max(0, x - 1):x + 2].any() for y, x in comp): continue
        v = max(2, 4 * min(lo[c] for c in comp) - 2)
        for c in comp: q[c] = v

    for x0, x1, y0, y1 in DRY: q[y0:y1 + 1, x0:x1 + 1] = 0
    for x0, x1, y0, y1 in WET: q[y0:y1 + 1, x0:x1 + 1] = 2

    #  hồ Dương Đông: dâng nước tới mực đập, đắp bờ thấp
    rim = np.zeros((H, W), np.int32)
    im = Image.new('L', (W * SS, H * SS), 0); d = ImageDraw.Draw(im)
    dam = next(f for f in feats if f['id'] == DAM_ID)
    for ring in dam['outer']: d.polygon([((x + 0.5) * SS, (y + 0.5) * SS) for x, y in (to_px(*p) for p in ring)], fill=255)
    for ring in dam.get('inner', []): d.polygon([((x + 0.5) * SS, (y + 0.5) * SS) for x, y in (to_px(*p) for p in ring)], fill=0)
    lake = np.asarray(im.resize((W, H), Image.BOX)) >= 40
    lake[DAM_Y, DAM_X0:DAM_X1 + 1] = True; lake[DAM_Y + 1:] = False
    todo = list(zip(*np.nonzero(lake)))
    for c in todo: q[c] = DAM_Q
    for y, x in todo:                                                                        # suối đổ vào hồ không được thấp hơn mặt hồ
        for yy in range(y - 1, y + 2):
            for xx in range(x - 1, x + 2):
                if yy <= DAM_Y and 0 < q[yy, xx] < DAM_Q: q[yy, xx] = DAM_Q; todo.append((yy, xx))
    for y, x in todo:
        for yy in range(y - 1, y + 2):
            for xx in range(x - 1, x + 2):
                if yy <= DAM_Y and not q[yy, xx] and k[yy, xx] < 2: rim[yy, xx] = 8
    #  hai vai đập: nối thân đập vào sườn đồi
    for y in range(DAM_Y + 1, DAM_Y + 4):
        for x in list(range(DAM_X0 - 4 + (y - DAM_Y) // 2, DAM_X0)) + [DAM_X1 + 1, DAM_X1 + 2]:
            if k[y, x] < 2: rim[y, x] = 8; q[y, x] = 0
    assert q.max() < 64
    cover[q > 0] = 16 + q[q > 0]
    cover[rim > 0] = 80 + rim[rim > 0]

    im = Image.frombytes('P', (W, H), cover.tobytes()); im.putpalette([0, 0, 0, 0, 0, 0, 236, 220, 174] + [0] * (13 * 3) + [v for i in range(64) for v in (40 + i * 2, 110 + i * 2, 170 + i)] + [150, 120, 80] * 176)
    im.save(DATA / 'cover.png', optimize=True)
    nl = int(land.sum()); nw = int((q > 0).sum()); ns = int((cover == 2).sum())
    print('đất %d ô · mặt nước %d ô (%.2f %%; đa giác %d, bước tim dòng %d) · bãi cát %d ô (%.2f %%; %d ô dời vào bờ)'
          % (nl, nw, nw / nl * 100, int(poly.sum()), nline, ns, ns / nl * 100, moved))
    print('mực nước (phần tư khối → số ô):', dict(zip(*(v.tolist() for v in np.unique(q[q > 0], return_counts=True)))), '· bờ đắp %d ô' % (rim > 0).sum())
    print('sông %.1f km · suối %.1f km (bỏ %d suối < %d m) · kênh %.1f km · cover.png %d byte'
          % (km['river'], km['stream'], skipped, STREAM_MIN_M, km['canal'], (DATA / 'cover.png').stat().st_size))

if __name__ == '__main__':
    if '--osm' in sys.argv:
        i = sys.argv.index('--osm'); from_overpass(sys.argv[i + 1], sys.argv[i + 2])
    bake()

#!/usr/bin/env python3
"""Nướng lớp phủ MẶT NƯỚC · BÃI CÁT từ OpenStreetMap thành src/data/cover.png.

  src/data/osm/cover.json   hình dạng lấy từ OSM (© OpenStreetMap contributors, ODbL):
                            mặt nước (natural=water), sông/suối/kênh (waterway=*),
                            bãi biển & cát (natural=beach|sand)
  src/data/cover.png        ảnh bảng màu 1024×2048, mỗi điểm ảnh = một ô DEM:
                            0 không có gì · 1 mặt nước · 2 bãi cát

  python3 tools/bake_cover.py                        nướng cover.png từ cover.json
  python3 tools/bake_cover.py --osm ways.json rel.json   dựng lại cover.json từ hai tệp Overpass, rồi nướng

Hai truy vấn Overpass (khung 9.85,103.82,10.48,104.10):
  ways.json:  way[natural=water]; way[waterway~"^(river|stream|canal)$"]; way[natural=beach];
              way[natural=sand]; way[landuse=reservoir];  → out tags geom;
  rel.json:   relation[natural=water]; relation[natural=beach];  → out geom;

Luật nướng (ô = 1 pixel DEM ≈ 37,6 m, tâm ô ở toạ độ nguyên — khớp clsAt trong mã):
  · chỉ tô ô ĐẤT (cao độ > 0,5 m và nằm trong vùng có số liệu địa mạo) — nước ở ô biển đã là biển;
  · mặt nước: ô bị đa giác phủ ≥ 40 %;
  · sông, suối, kênh: chuỗi ô liền cạnh dọc theo tim dòng (rộng 1 ô — ký hiệu, không theo tỉ lệ);
    suối ngắn hơn STREAM_MIN_M bỏ qua;
  · bãi cát: ô bị phủ ≥ 15 %; phần bãi rơi vào ô biển của DEM (bờ DEM lệch bờ OSM) thì dời
    sang ô đất gần nhất trong 2 ô;
  · nước đè lên cát.
"""
import json, math, pathlib, sys
from PIL import Image, ImageDraw
import numpy as np

HERE = pathlib.Path(__file__).resolve().parent.parent
DATA = HERE / 'src' / 'data'
W, H, Z, X0, Y0 = 1024, 2048, 12, 3229, 1927
SS = 4
STREAM_MIN_M = 800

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
    water = (coverage('water') >= 0.40) & land
    #  sông suối: đi từng ô, mỗi bước chỉ đổi một trục → chuỗi ô liền cạnh
    lines = np.zeros((H, W), bool); km = {'river': 0.0, 'stream': 0.0, 'canal': 0.0}; skipped = 0
    for f in feats:
        if 'line' not in f: continue
        pts = [to_px(*p) for p in f['line']]
        L = sum(math.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(pts, pts[1:])) * 37.6
        if f['k'] == 'stream' and L < STREAM_MIN_M: skipped += 1; continue
        km[f['k']] = km.get(f['k'], 0) + L / 1000
        for (ax, ay), (bx, by) in zip(pts, pts[1:]):
            n = max(1, int(math.ceil(max(abs(bx - ax), abs(by - ay)) * 4)))
            px, py = int(round(ax)), int(round(ay))
            for i in range(n + 1):
                x, y = int(round(ax + (bx - ax) * i / n)), int(round(ay + (by - ay) * i / n))
                if x != px and y != py and 0 <= y < H and 0 <= px < W: lines[y, px] = True     # bước chéo: lấp ô góc
                if 0 <= y < H and 0 <= x < W: lines[y, x] = True
                px, py = x, y
    lines &= land
    cover[water | lines] = 1

    im = Image.frombytes('P', (W, H), cover.tobytes()); im.putpalette([0, 0, 0, 106, 169, 207, 236, 220, 174] + [0] * (253 * 3))
    im.save(DATA / 'cover.png', optimize=True)
    nl = int(land.sum()); nw = int((cover == 1).sum()); ns = int((cover == 2).sum())
    print('đất %d ô · mặt nước %d ô (%.2f %%; đa giác %d, tim dòng %d) · bãi cát %d ô (%.2f %%; %d ô dời vào bờ)'
          % (nl, nw, nw / nl * 100, int(water.sum()), int(lines.sum()), ns, ns / nl * 100, moved))
    print('sông %.1f km · suối %.1f km (bỏ %d suối < %d m) · kênh %.1f km · cover.png %d byte'
          % (km['river'], km['stream'], skipped, STREAM_MIN_M, km['canal'], (DATA / 'cover.png').stat().st_size))

if __name__ == '__main__':
    if '--osm' in sys.argv:
        i = sys.argv.index('--osm'); from_overpass(sys.argv[i + 1], sys.argv[i + 2])
    bake()

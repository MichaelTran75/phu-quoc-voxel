#!/usr/bin/env python3
"""Dựng bản đồ voxel Phú Quốc từ mã nguồn src/ (nơi sửa mã).

  src/page.html            khung trang (head, importmap, giao diện) với 7 chỗ trống
                           @@CSS@@ @@DEM@@ @@LANDFORM@@ @@BATHY@@ @@COVER@@ @@ROADS@@ @@APP@@
  src/css/app.css          kiểu giao diện
  src/data/*.png           ảnh cao độ, địa mạo, độ sâu — PNG nguyên bản, build tự mã hoá base64
  src/data/roads.geojson   đường bộ, đường băng, cáp treo
  src/data/cover.png       lớp phủ mặt nước · bãi cát, nướng từ OSM bằng tools/bake_cover.py
  src/app/manifest.txt     thứ tự ghép các mảnh mã src/app/**.js
  src/app/landmarks/       MỖI CÔNG TRÌNH LINE-ART MỘT TỆP; landmarks/danh-sach.js quyết định dựng
                           công trình nào. Ghim & thẻ thông tin nằm ở base/02-diem-moc.js.

Đầu ra — MỘT tệp tự chứa (nhúng Wix không cho đường dẫn tương đối), ghi giống hệt ở hai nơi:
  index.html                                  GitHub Pages → iframe Wix
  ../Phu Quoc — Voxel & Map Data 3D.html      bản mở trên máy

  python3 build.py           dựng
  python3 build.py --check   dựng + kiểm tra cú pháp JS bằng node
  python3 build.py --force   ghi đè bản trên máy kể cả khi tệp đó đã bị sửa tay
"""
import base64, hashlib, pathlib, re, subprocess, sys, tempfile

HERE = pathlib.Path(__file__).resolve().parent
SRC = HERE / 'src'
OUT = HERE / 'index.html'
SINGLE = HERE.parent / 'Phu Quoc — Voxel & Map Data 3D.html'
STAMP = HERE / '.build-stamp'            # băm của bản dựng lần trước (không đưa lên git)
args = set(sys.argv[1:])

def die(msg):
    sys.exit('build.py: ' + msg)

def read(rel):
    p = SRC / rel
    if not p.exists(): die('thiếu tệp src/' + rel)
    t = p.read_text(encoding='utf-8')
    if not t.endswith('\n'): die('src/' + rel + ' phải kết thúc bằng một dấu xuống dòng')
    return t[:-1]                        # mỗi tệp nguồn kết thúc bằng đúng 1 dấu xuống dòng

def b64(rel):
    p = SRC / rel
    if not p.exists(): die('thiếu tệp src/' + rel)
    return base64.b64encode(p.read_bytes()).decode()

# ---- ghép mã theo manifest ----
parts = []
for line in (SRC / 'app' / 'manifest.txt').read_text(encoding='utf-8').splitlines():
    rel = line.split('#', 1)[0].strip()
    if rel: parts.append(rel)
if len(parts) != len(set(parts)): die('manifest có tệp trùng')
APP = SRC / 'app'
stray = sorted(str(p.relative_to(APP)) for p in APP.rglob('*.js') if str(p.relative_to(APP)) not in set(parts))
if stray: die('có tệp chưa ghi trong src/app/manifest.txt: ' + ', '.join(stray))
app = '\n'.join(read('app/' + r) for r in parts)

# ---- đổ vào khung trang: một lượt duy nhất, nội dung đã đổ không bị thay tiếp ----
fills = {'CSS': read('css/app.css'), 'DEM': b64('data/dem.png'), 'LANDFORM': b64('data/landform.png'),
         'BATHY': b64('data/bathy.png'), 'COVER': b64('data/cover.png'), 'ROADS': read('data/roads.geojson'), 'APP': app}
page = (SRC / 'page.html').read_text(encoding='utf-8')
for k in fills:
    if page.count('@@' + k + '@@') != 1: die('page.html phải có đúng một chỗ trống @@' + k + '@@')
out = re.sub(r'@@(' + '|'.join(fills) + r')@@', lambda m: fills[m.group(1)], page).encode('utf-8')

if '--check' in args:
    with tempfile.NamedTemporaryFile('w', suffix='.js', delete=False, encoding='utf-8') as f:
        f.write(app)
    r = subprocess.run(['node', '--check', f.name], capture_output=True, text=True)
    pathlib.Path(f.name).unlink()
    if r.returncode: die('lỗi cú pháp JS:\n' + r.stderr)

# ---- ghi ra: index.html, rồi bản trên máy (trừ khi bản đó đã bị sửa tay) ----
h = hashlib.sha256(out).hexdigest()
OUT.write_bytes(out)
if SINGLE.exists() and '--force' not in args:
    cur = hashlib.sha256(SINGLE.read_bytes()).hexdigest()
    last = STAMP.read_text().strip() if STAMP.exists() else None
    if cur not in (h, last):
        die('"' + SINGLE.name + '" đã bị sửa tay sau lần dựng trước — chép thay đổi đó vào src/ rồi dựng lại,'
            ' hoặc chạy --force để ghi đè (index.html đã được ghi)')
SINGLE.write_bytes(out)
STAMP.write_text(h + '\n')
print('build.py: %d mảnh mã · %.0f KB → index.html + ../%s' % (len(parts), len(out) / 1024, SINGLE.name))

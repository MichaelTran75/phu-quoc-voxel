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

BẢN MÀU NƯỚC & BÚT CHÌ — cùng dữ liệu, cùng công trình, khác cách vẽ. src/mau-nuoc/ chỉ chứa
phần KHÁC: tệp mã thêm vào, và va.py ghi các chỗ thay trong src/. Sửa một công trình trong
src/app/landmarks/ là cả hai bản cùng đổi. Ghi ra HAI tệp khác nhau:
  mau-nuoc.html + du-lieu/<băm>.bin          bản trên mạng, lưới tải từng đoạn từ tệp .bin (DATA_URL)
  ../Phu Quoc — Màu nước & Bút chì 3D.html   bản trên máy, nhúng hết trong một tệp

  python3 build.py           dựng cả hai bản
  python3 build.py --check   dựng + kiểm tra cú pháp JS bằng node
Công trình của bản màu nước là lưới NƯỚNG SẴN (src/mau-nuoc/cong-trinh.*, tools/nuong.py ghi).
Mã đổi mà chưa nướng lại thì bản màu nước dừng dựng và báo.

  python3 build.py --tho=F   chỉ ghi bản màu nước chưa nướng ra tệp F (nuong.py dùng)
  python3 build.py --force   ghi đè bản trên máy kể cả khi tệp đó đã bị sửa tay
"""
import base64, hashlib, json, pathlib, re, subprocess, sys, tempfile

HERE = pathlib.Path(__file__).resolve().parent
SRC = HERE / 'src'
OUT = HERE / 'index.html'
SINGLE = HERE.parent / 'Phu Quoc — Voxel & Map Data 3D.html'
DATA_URL = 'https://michaeltran75.github.io/phu-quoc-voxel/du-lieu/'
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
app = {r: read('app/' + r) for r in parts}

# ---- đổ vào khung trang: một lượt duy nhất, nội dung đã đổ không bị thay tiếp ----
fills = {'CSS': read('css/app.css'), 'DEM': b64('data/dem.png'), 'LANDFORM': b64('data/landform.png'),
         'BATHY': b64('data/bathy.png'), 'COVER': b64('data/cover.png'), 'ROADS': read('data/roads.geojson')}
page = (SRC / 'page.html').read_text(encoding='utf-8')

def fill(page, css, code):
    f = dict(fills, CSS=css, APP=code)
    for k in f:
        if page.count('@@' + k + '@@') != 1: die('page.html phải có đúng một chỗ trống @@' + k + '@@')
    return re.sub(r'@@(' + '|'.join(f) + r')@@', lambda m: f[m.group(1)], page).encode('utf-8')

def check(code, name):
    if '--check' not in args: return
    with tempfile.NamedTemporaryFile('w', suffix='.js', delete=False, encoding='utf-8') as f:
        f.write(code)
    r = subprocess.run(['node', '--check', f.name], capture_output=True, text=True)
    pathlib.Path(f.name).unlink()
    if r.returncode: die('lỗi cú pháp JS (' + name + '):\n' + r.stderr)

# ---- bản màu nước: áp src/mau-nuoc/va.py lên bản sao của các mảnh mã ----
def watercolour():
    ns = {}
    exec(compile((SRC / 'mau-nuoc' / 'va.py').read_text(encoding='utf-8'), 'va.py', 'exec'), ns)
    def same(rel, old, sub, want):
        got = hashlib.sha256(old.encode('utf-8')).hexdigest()[:12]
        if want and got != want: die('va.py: phần gốc trong %s đã đổi (băm %s, đang ghi %s) — xem lại src/mau-nuoc/%s rồi cập nhật băm' % (rel, got, want, sub))
    code, extra = dict(app), {'css/app.css': fills['CSS'], 'page.html': page}
    for rel, old, new in ns['THAY']:
        d = code if rel in code else extra if rel in extra else die('va.py nhắc tới tệp lạ: ' + rel)
        n = d[rel].count(old)
        if n != 1: die('va.py: đoạn cần thay trong %s xuất hiện %d lần (phải đúng 1):\n%s' % (rel, n, old[:200]))
        d[rel] = d[rel].replace(old, new)
    for rel, a, b, sub, want in ns['KHOI']:
        if code[rel].count(a) != 1 or code[rel].count(b) != 1: die('va.py: không thấy đúng một khối cần thay trong ' + rel)
        i, j = code[rel].index(a), code[rel].index(b) + len(b)
        if j < i: die('va.py: mốc cuối đứng trước mốc đầu trong ' + rel)
        same(rel, app[rel][app[rel].index(a):app[rel].index(b) + len(b)], sub, want)
        code[rel] = code[rel][:i] + read('mau-nuoc/' + sub) + code[rel][j:]
    for rel, (sub, want) in ns['THE'].items():
        if rel not in code: die('va.py nhắc tới tệp lạ: ' + rel)
        same(rel, app[rel], sub, want)
        code[rel] = read('mau-nuoc/' + sub)
    def join():
        out = []
        for r in parts:
            out.append(code[r])
            out += [read('mau-nuoc/' + s) for s in ns['CHEN'].get(r, [])]
        return '\n'.join(out)
    css, raw = extra['css/app.css'] + '\n' + read('mau-nuoc/kieu.css'), join()
    #  Mã băm của mọi thứ quyết định hình công trình: toàn bộ mã và dữ liệu, trừ giao diện.
    ma = hashlib.sha256('\0'.join([raw] + [fills[k] for k in sorted(fills) if k != 'CSS']).encode('utf-8')).hexdigest()[:16]
    tho = next((a[6:] for a in args if a.startswith('--tho=')), None)
    if tho:                              # bản chưa nướng, cho tools/nuong.py
        pathlib.Path(tho).write_bytes(fill(extra['page.html'], css, raw))
        print(ma)
        sys.exit()
    meta = json.loads(read('mau-nuoc/cong-trinh.json'))
    rs = hashlib.sha256((SRC / 'mau-nuoc' / 'giai-luoi.rs').read_bytes()).hexdigest()[:16]
    if meta.pop('rs') != rs: die('bản màu nước: giai-luoi.rs đã đổi — chạy python3 tools/nuong.py rồi dựng lại')
    sizes = meta.pop('L')
    if meta.pop('ma') != ma: die('bản màu nước: mã hoặc dữ liệu đã đổi so với lưới công trình nướng sẵn — chạy python3 tools/nuong.py rồi dựng lại')
    for rel, a, *b in ns['NUONG']:
        d = code if rel in code else extra
        if d[rel].count(a) != 1 or len(b) == 2 and d[rel].count(b[0]) != 1: die('va.py, NUONG: không thấy đúng một chỗ cần thay trong %s:\n%s' % (rel, a[:200]))
        if len(b) == 1: d[rel] = d[rel].replace(a, b[0]); continue
        i, j = d[rel].index(a), d[rel].index(b[0]) + len(b[0])
        new = read('mau-nuoc/' + b[1]) + ('\n' if b[0].endswith('\n') else '')
        d[rel] = d[rel][:i] + new.replace('@@NUONG_META@@', json.dumps(meta, ensure_ascii=False, separators=(',', ':'))).replace('@@NUONG_WASM@@', b64('mau-nuoc/giai-luoi.wasm')) + d[rel][j:]
    #  Khối đầu: địa hình và đường; khối hai: công trình hiện ở toàn đảo; còn lại mỗi lưới một khối.
    raw, at = (SRC / 'mau-nuoc' / 'cong-trinh.bin').read_bytes(), [0]
    for n in sizes: at.append(at[-1] + n)
    if at[-1] != len(raw): die('cong-trinh.bin không khớp cong-trinh.json — chạy lại tools/nuong.py')
    out, pages = join().replace('@@NUONG_AT@@', json.dumps(at, separators=(',', ':'))), []
    #  Bản trên máy: nhúng hết. Bản trên mạng: trang nhẹ, dữ liệu ở du-lieu/<băm>.bin, địa chỉ tuyệt đối
    #  (trang nhúng trong Wix không hiểu đường dẫn tương đối); hai khối đầu xin ngay khi bản đồ được mở (bia.js).
    url = DATA_URL + hashlib.sha256(raw).hexdigest()[:12] + '.bin'
    tags = ''.join('    <script type="application/octet-stream" id="ng-%d">%s</script>\n' % (i, base64.b64encode(raw[a:b]).decode()) for i, (a, b) in enumerate(zip(at, at[1:])))
    early = ("    <script>window.NGmo = () => { window.NG = [[0, %d], [%d, %d]].map((r, i) => fetch('%s?' + i, { headers: { Range: 'bytes=' + r.join('-') } })); NG.forEach(p => p.catch(() => { })); };</script>\n"
             % (at[1] - 1, at[1], at[2] - 1, url))
    extra['page.html'] = extra['page.html'].replace('@@BIA@@', b64('mau-nuoc/bia.webp'))       # tools/anh_bia.py chụp
    for u, t in ((url, early), ('', tags)):
        js = out.replace('@@NUONG_URL@@', u)
        pages.append(fill(extra['page.html'].replace('@@NUONG@@', t), css, js))
    return pages[0], pages[1], js, url.rsplit('/', 1)[1], raw

# ---- ghi ra: bản trên Pages, rồi bản trên máy (trừ khi bản đó đã bị sửa tay) ----
def write(out, dst, single, stamp, local=None):
    dst.write_bytes(out)
    kb = len(out) / 1024
    out = local or out
    h = hashlib.sha256(out).hexdigest()
    if single.exists() and '--force' not in args:
        cur = hashlib.sha256(single.read_bytes()).hexdigest()
        last = stamp.read_text().strip() if stamp.exists() else None
        if cur not in (h, last):
            die('"' + single.name + '" đã bị sửa tay sau lần dựng trước — chép thay đổi đó vào src/ rồi dựng lại,'
                ' hoặc chạy --force để ghi đè (' + dst.name + ' đã được ghi)')
    single.write_bytes(out)
    stamp.write_text(h + '\n')
    print('build.py: %.0f KB → %s · %.0f KB → ../%s' % (kb, dst.name, len(out) / 1024, single.name))

code0 = '\n'.join(app[r] for r in parts)
check(code0, 'bản gốc')
out0 = fill(page, fills['CSS'], code0)
if not any(a.startswith('--tho=') for a in args): write(out0, OUT, SINGLE, STAMP)          # ghi trước: va.py lệch thì bản gốc vẫn dựng xong
page1, local1, code1, name1, data1 = watercolour()
check(code1, 'bản màu nước')

#  Dữ liệu đặt tên theo băm: trang cũ còn trong bộ đệm của người xem vẫn tìm thấy tệp cũ. Dọn các tệp
#  của những lần dựng thử, giữ tệp đã đưa lên git.
box = HERE / 'du-lieu'
box.mkdir(exist_ok=True)
kept = subprocess.run(['git', 'ls-files', 'du-lieu'], cwd=HERE, capture_output=True, text=True).stdout.split()
for f in box.glob('*.bin'):
    if f.name != name1 and 'du-lieu/' + f.name not in kept: f.unlink()
(box / name1).write_bytes(data1)
write(page1, HERE / 'mau-nuoc.html', HERE.parent / 'Phu Quoc — Màu nước & Bút chì 3D.html', HERE / '.build-stamp-mau-nuoc', local1)

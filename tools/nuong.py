#!/usr/bin/env python3
"""Nướng sẵn địa hình, đường và lưới công trình cho bản màu nước → src/mau-nuoc/cong-trinh.{bin,json}.

Chạy lại mỗi khi build.py báo "công trình đã đổi" (cần playwright + Google Chrome;
sửa giai-luoi.rs thì cần thêm rustc với đích wasm32-unknown-unknown):

  python3 tools/nuong.py && python3 build.py

Mở bản màu nước chưa nướng trong Chrome, chép mọi lưới mountKit dựng ra, rồi nén:
  toạ độ    làm tròn 1/1024 đơn vị (~4 cm), hiệu với đỉnh trước, zigzag 24 bit, ba mặt phẳng byte
  mặt       chỉ số trước; đỉnh xếp theo thứ tự trong mặt; đỉnh thứ tư đoán theo hình bình hành;
            màu: lục trước, đỏ và lam đoán theo tỉ lệ của lục (lệch tối đa TOL/255), rồi độ đục
  nét       đầu nét tính từ cuối nét trước; màu 4 mặt phẳng byte, hiệu liên tiếp
  địa hình  các mảng của buildVoxels, ribbonFrom và vùng rê HIT: mặt phẳng byte, hiệu liên tiếp
Mặt khối mức 0 được tách đôi: vật nhỏ hơn NHO (cửa, cột, tán cây…) ở mọi mức phóng trước FINE_AT chỉ
cỡ một điểm ảnh, nên thành lưới mức 1, nạp khi máy quay lại gần — chừng 40% số tam giác.
rồi gzip thành nhiều khối (xem build.py). Trang giải ngược bằng src/mau-nuoc/giai-luoi.rs.
"""
import asyncio, base64, hashlib, json, os, pathlib, shutil, subprocess, sys, tempfile, zlib
import numpy as np
from playwright.async_api import async_playwright

HERE = pathlib.Path(__file__).resolve().parent.parent
OUT = HERE / 'src' / 'mau-nuoc'
Q, TOL = 1024, 2
NHO, VUNG = 0.5, 320       # khối nhỏ hơn NHO đơn vị (~19 m) chỉ nạp khi lại gần, chia theo ô VUNG đơn vị

def once(s, a, b):
    if s.count(a) != 1: sys.exit('nuong.py: mốc xuất hiện %d lần: %s' % (s.count(a), a))
    return s.replace(a, b)

def hook(s):
    s = once(s, "    function mountKit(A, K, group) {", "    window.__M = []; window.__S = [];\n    function mountKit(A, K, group) {\n        const REC = []; REC.now = !!S.show[Object.keys(ART).find(k => ART[k] === A)]; __M.push(REC);")
    for call, k, l in (("faceMeshes(t.p.all(), t.c.all(), t.i.all(), faceMat, l, 0)", 'f', 'l'), ("shadowMeshes(G.hp.all(), G.hn.all())", 's', '0'), ("strokeMeshes(b.p.all(), b.c.all(), l)", 'l', 'l')):
        s = once(s, "for (const m of %s) add(m, %s);" % (call, l), "for (const m of %s) { add(m, %s); REC.push(['%s', %s, m]); }" % (call, l, k, l))
    s = once(s, "            const m = new THREE.Mesh(once(g), mat);", "            g.__r = [pos.slice(), c ? col.slice() : null, Uint32Array.from(ix)];\n            const m = new THREE.Mesh(once(g), mat);")
    s = once(s, "            m.userData.seg = seg;", "            m.userData.seg = seg; m.geometry.__r = [seg.slice(), col.slice()];")
    s = once(s, "        const grp = new THREE.Group();\n        const add = (geo, data", "        window.__V = { A: [fullData, capData, fullLit, capLit, shadeTex.image.data].map(a => a.slice()), N: [nCap, nFull, topMax, cells, minX, maxX, minZ, maxZ] };\n        const grp = new THREE.Group();\n        const add = (geo, data")
    s = once(s, "ROAD_STYLE.minor, cube);\n        if (gr) {", "ROAD_STYLE.minor, cube);\n        __V.A.push(gr.attributes.position.array.slice(), gr.attributes.rgb.array.slice(), gr.index.array.slice());\n        if (gr) {")
    s = once(s, "        HIT.seal();\n", "        HIT.seal(); __V.A.push(HIT.key, HIT.who, HIT.lo, HIT.hi);\n")
    s = once(s, "        K.first = null;\n        fn();", "        K.first = null;\n        fn(); __S.push(_sd);")
    return once(s, "        S.fineOn = null;\n    }", "        S.fineOn = null;\n        window.__R = { F: JSON.parse(JSON.stringify(FOCUS)), X: [S.artSegs, S.artTris] };\n    }")

GOM = """(() => { const B = __V.A.map(a => new Uint8Array(a.buffer)); const H = __M.map(R => R.map(([k, l, m]) => { const s = m.geometry.boundingSphere, a = m.geometry.__r;
  for (const x of a) if (x) B.push(new Uint8Array(x.buffer));
  return [k, l, a[0].length / (k === 'l' ? 6 : 3), a[2] ? a[2].length : 0, s.center.x, s.center.y, s.center.z, s.radius, R.now && !l]; }));
  const u = new Uint8Array(B.reduce((n, x) => n + x.length, 0)); let o = 0; for (const b of B) { u.set(b, o); o += b.length; }
  window.__U = u; return JSON.stringify({ H, S: __S, F: __R.F, X: __R.X, N: __V.N, G: __V.A.map(a => [a.constructor.name, a.byteLength]), n: u.length }); })()"""
KHUC = "o => { const a = __U.subarray(o, o + 6e6); let s = ''; for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode(...a.subarray(i, i + 32768)); return btoa(s); }"

async def capture(html):
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', headless=True, args=['--enable-unsafe-webgpu'])
        pg = await b.new_page(viewport={'width': 900, 'height': 600})
        err = []
        pg.on('pageerror', lambda e: err.append(str(e)))
        await pg.goto(html.as_uri())
        try: await pg.wait_for_function('window.__R', timeout=30000)
        except Exception: sys.exit('nuong.py: trang không dựng xong. ' + ' | '.join(err)[:500])
        m = json.loads(await pg.evaluate(GOM))
        raw = b''.join([base64.b64decode(await pg.evaluate(KHUC, o)) for o in range(0, m['n'], 6000000)])
        await b.close()
    return m, raw

def gz(b):
    z = zlib.compressobj(9, zlib.DEFLATED, 31)
    return z.compress(b) + z.flush()

def fits(g):
    if np.abs(g).max() >= 1 << 20: sys.exit('nuong.py: lưới ra ngoài ±1024 đơn vị, không gói được 21 bit')
    return g

def planes(d):
    z = np.where(d >= 0, 2 * d, -2 * d - 1).astype(np.int64)
    if z.size and z.max() >= 1 << 24: sys.exit('nuong.py: toạ độ vượt 24 bit')
    return b''.join(((z >> s) & 255).astype(np.uint8).tobytes() for s in (0, 8, 16))

def stroke(p, c):
    g = fits(np.round(p.reshape(-1, 6).astype(float) * Q).astype(np.int64))
    a, b = g[:, :3], g[:, 3:]
    da = a - np.vstack([np.zeros((1, 3), int), b[:-1]])
    return b''.join(planes(d[:, j]) for d in (da, b - a) for j in range(3)) + np.diff(c.astype(int), axis=0, prepend=0).astype(np.uint8).T.tobytes()

def faces(p, c, ix):
    g = fits(np.round(p.reshape(-1, 3).astype(float) * Q).astype(np.int64))
    n, t = len(g), ix.astype(np.int64).reshape(-1, 3)
    head, four = np.zeros(n, bool), np.zeros(n, bool)
    head[t[:, 0]] = True
    four[t[(t[:, 2] - t[:, 0] == 3) & (t[:, 1] == t[:, 2] - 1)][:, 2]] = True
    if not head[0]: sys.exit('nuong.py: lưới không mở đầu bằng đỉnh đầu mặt')
    st = np.minimum(np.arange(n) - np.maximum.accumulate(np.where(head, np.arange(n), 0)), 3)
    order, i = np.argsort(st, kind='stable'), np.where(four)[0]
    pred = np.vstack([np.zeros((1, 3), int), g[:-1]])
    pred[i] = g[i - 1] + g[i - 3] - g[i - 2]
    d = (g - pred)[order]
    out = planes(np.diff(t.ravel(), prepend=0)) + b''.join(planes(d[:, j]) for j in range(3))
    if c is None: return out
    R = np.zeros((n, 4), np.uint8)
    D = []                                        # màu đã giải, đúng như trang sẽ thấy
    al = 0
    for v, (cc, f) in enumerate(zip(c.tolist(), four.tolist())):
        q = D[v - 1] if v else (0, 0, 0)
        G = min(255, max(0, q[1] + D[v - 3][1] - D[v - 2][1])) if f else q[1]
        R[v, 0] = (cc[1] - G) & 255
        new = [0, cc[1], 0]
        for s, k in ((1, 0), (2, 2)):
            e = min(255, (q[k] * cc[1] + (q[1] >> 1)) // q[1]) if q[1] else q[k]
            if abs(cc[k] - e) <= TOL: new[k] = e
            else: new[k] = cc[k]; R[v, s] = (cc[k] - e) & 255
        R[v, 3] = (cc[3] - al) & 255; al = cc[3]
        D.append(new)
    return out + R[order].T.tobytes()

def tach(p, c, ix):
    """Một lưới mặt → (phần khối to, [(tâm, bán kính, phần khối nhỏ của từng vùng)])."""
    P, C, t = p.reshape(-1, 3), c, ix.astype(np.int64).reshape(-1, 3)
    u, inv = np.unique(np.round(P * 256).astype(np.int64), axis=0, return_inverse=True)
    a = inv.ravel()[t]
    L = np.arange(len(u))                         # nhãn khối: lan số nhỏ nhất qua các tam giác chung đỉnh
    while True:
        K, lo = L.copy(), L[a].min(1)
        for j in range(3): np.minimum.at(K, a[:, j], lo)
        K = K[K]
        if (K == L).all(): break
        L = K
    lo, hi = np.full((len(u), 3), 1e9), np.full((len(u), 3), -1e9)
    np.minimum.at(lo, L, u / 256); np.maximum.at(hi, L, u / 256)
    lab = L[a[:, 0]]
    nho, o = (hi - lo).max(1)[lab] < NHO, np.floor((lo + hi)[lab][:, [0, 2]] / 2 / VUNG).astype(int)
    def lay(chon):
        s, giu = t[chon], np.zeros(len(P), bool)
        giu[s] = True
        return P[giu], C[giu], (np.cumsum(giu) - 1)[s].ravel()
    ra = []
    for k in np.unique(o[nho], axis=0):
        q = lay(nho & (o == k).all(1))
        tam = (q[0].min(0) + q[0].max(0)) / 2
        ra.append((tam, float(np.linalg.norm(q[0] - tam, axis=1).max()), q))
    return lay(~nho), ra

def wasm():
    rs, out = OUT / 'giai-luoi.rs', OUT / 'giai-luoi.wasm'
    ma = hashlib.sha256(rs.read_bytes()).hexdigest()[:16]
    cu = json.loads((OUT / 'cong-trinh.json').read_text(encoding='utf-8')).get('rs') if (OUT / 'cong-trinh.json').exists() else None
    if cu == ma and out.exists(): return ma
    rustc = shutil.which('rustc') or os.path.expanduser('~/.cargo/bin/rustc')
    r = subprocess.run([rustc, '--edition', '2021', '--target', 'wasm32-unknown-unknown', '-O', '-C', 'panic=abort', '-C', 'strip=symbols', '--crate-type', 'cdylib', str(rs), '-o', str(out)], capture_output=True, text=True)
    if r.returncode: sys.exit(r.stderr)
    return ma

def main():
    rs = wasm()
    with tempfile.TemporaryDirectory() as tmp:
        tho = pathlib.Path(tmp) / 'tho.html'
        r = subprocess.run([sys.executable, str(HERE / 'build.py'), '--tho=' + str(tho)], capture_output=True, text=True)
        if r.returncode: sys.exit(r.stderr or r.stdout)
        ma = r.stdout.strip().split()[-1]
        tho.write_text(hook(tho.read_text(encoding='utf-8')), encoding='utf-8')
        m, raw = asyncio.run(capture(tho))
    o, now, late = 0, [], []
    def get(n, t):
        nonlocal o
        a = np.frombuffer(raw, t, n, o); o += a.nbytes
        return a
    ground = []
    for g, w in zip(m['G'], [8, 8, 4, 4, 1, 12, 4, 2 if m['G'][7][0] == 'Uint16Array' else 4, 4, 1, 2, 2]):      # byte một phần tử
        P = get(g[1], np.uint8).reshape(-1, w).T.astype(np.int16)
        ground.append(np.diff(P, axis=1, prepend=0).astype(np.uint8).tobytes())
        g.append(w)
    for R in m['H']:
        them = []
        for r in R:
            k, l, n, ni = r[:4]
            p = get(n * (6 if k == 'l' else 3), '<f4')
            c = None if k == 's' else get(n * 4, np.uint8).reshape(-1, 4)
            ix = None if k == 'l' else get(ni, '<u4')
            if k == 'f' and l == 0 and ni > 3000:
                (p, c, ix), nho = tach(p, c, ix)
                r[2:4] = [len(p), len(ix)]
                them += nho
            d = stroke(p, c) if k == 'l' else faces(p, c, ix)
            r[4:] = [round(v, 2) for v in r[4:7]] + [round(r[7] + 0.03, 2), -1 if r[8] else len(late)]
            if r[8] < 0: now.append(d)
            else: late.append(gz(d))
        for tam, bk, (p, c, ix) in them:
            R.append(['f', 1, len(p), len(ix)] + [round(float(v), 2) for v in tam] + [round(bk + 0.03, 2), len(late)])
            late.append(gz(faces(p, c, ix)))
    assert o == len(raw)
    Z = [gz(b''.join(ground)), gz(b''.join(now))] + late
    F = {n: {k: v if v is None else round(v, 4) for k, v in f.items()} for n, f in m['F'].items()}
    (OUT / 'cong-trinh.bin').write_bytes(b''.join(Z))
    (OUT / 'cong-trinh.json').write_text(json.dumps({'ma': ma, 'rs': rs, 'L': [len(z) for z in Z], 'N': m['N'], 'G': m['G'], 'H': m['H'], 'S': m['S'], 'F': F, 'X': m['X']}, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
    print('nuong.py: %d lưới, %.1f MB → %.2f MB (địa hình, đường %.2f · nạp ngay %.2f · nạp sau %.2f)' % (sum(map(len, m['H'])), len(raw) / 1e6, *[sum(map(len, x)) / 1e6 for x in (Z, Z[:1], Z[1:2], late)]))

main()

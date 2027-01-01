# Bản màu nước & bút chì = mã gốc trong src/app + các chỗ thay dưới đây.
# build.py đọc tệp này. THAY: (tệp, đoạn cũ, đoạn mới) — đoạn cũ phải xuất hiện ĐÚNG MỘT lần,
# không thì dừng dựng (mã gốc đã đổi, phải xem lại chỗ thay). THE: thay hẳn cả tệp.
# CHEN: chèn thêm tệp ngay sau một tệp gốc. KHOI: thay một khối dài giữa hai mốc.
# THE và KHOI kèm băm (12 ký tự sha256) của phần gốc bị thay: gốc đổi thì build.py dừng và in băm
# mới, xem lại tệp thay rồi mới ghi băm đó vào đây. None = gốc đổi cũng không liên quan.

THE = {
    'scene/03-day-bien.js': ('khong-day-bien.js', None),
    'scene/04-mat-bien.js': ('mat-bien.js', '9f195195e54e'),
}
CHEN = {
    'base/07-chieu-sang.js': ['giay.js'],
    'scene/01-trang-thai.js': ['to-giay.js'],
}

THAY = [
    # ── trang ──
    ('page.html', '<title>Phú Quốc — Địa mạo Voxel 3D</title>', '<title>Phú Quốc — Màu nước & Bút chì 3D</title>'),
    ('page.html', '<h1>Phú Quốc <span>· Địa mạo Voxel</span></h1>', '<h1>Phú Quốc</h1>'),
    ('scene/07-dieu-phoi.js', 'Đang dựng đáy biển, đường và điểm mốc…', 'Đang dựng mặt biển, đường và điểm mốc…'),

    # ── bảng màu: màu lá mạ, ô-liu, lam cô-ban pha loãng ──
    ('base/04-tien-ich.js', """    [0.00, '#ccd196'], [0.10, '#b3c17c'], [0.28, '#9aaf64'], [0.48, '#849e52'],
    [0.68, '#6e8c44'], [0.85, '#5c7a39'], [1.00, '#506d31']""",
     """    [0.00, '#e6e3b4'], [0.10, '#d3dba0'], [0.28, '#b8cd86'], [0.48, '#9dbb74'],
    [0.68, '#86a869'], [0.85, '#749762'], [1.00, '#6a8a60']"""),
    ('base/04-tien-ich.js', "['#8a3a1c', 0.74],   // 0 Đỉnh", "['#c07a4c', 0.72],   // 0 Đỉnh"),
    ('base/04-tien-ich.js', "['#a85c30', 0.60],   // 1 Sống núi", "['#cb925e', 0.55],   // 1 Sống núi"),
    ('base/04-tien-ich.js', "['#bd8a55', 0.32],   // 2 Mũi đất", "['#d8b07c', 0.40],   // 2 Mũi đất"),
    ('base/04-tien-ich.js', "['#8fb6ac', 0.20],   // 6 Chân dốc", "['#a9cdb9', 0.30],   // 6 Chân dốc"),
    ('base/04-tien-ich.js', "['#5f9ebd', 0.44],   // 7 Lòng trũng", "['#8abfc2', 0.44],   // 7 Lòng trũng"),
    ('base/04-tien-ich.js', "['#3f7fa0', 0.62],   // 8 Thung lũng", "['#6ba5b4', 0.58],   // 8 Thung lũng"),
    ('base/04-tien-ich.js', "['#295a75', 0.74],   // 9 Hố trũng", "['#4f88a0', 0.70],   // 9 Hố trũng"),
    ('base/04-tien-ich.js', "['#4a9ccb', 0.96],", "['#5fa8cd', 0.95],"),
    ('base/04-tien-ich.js', "['#f0e2b8', 0.92]", "['#f3e4bb', 0.94]"),
    ('base/05-giai-ma.js', """    [0.00, '#c3e2ea'], [0.22, '#96c8da'], [0.45, '#6aa9c6'],
    [0.70, '#4585ae'], [1.00, '#2c6291']""",
     """    [0.00, '#e2f0ec'], [0.22, '#c3e1e6'], [0.45, '#9ccbdb'],
    [0.70, '#74aecb'], [1.00, '#5a93bb']"""),

    # ── chiếu sáng: đo độ dốc trên địa hình đã làm mượt, mảng bóng mới liền như vệt cọ ──
    ('base/07-chieu-sang.js', "    const { amb, sun, hsZ, soft, relK, relLo, relHi, capMax, relMax } = SHADE;",
     """    //  Cao độ làm mượt (nhoè hộp 5 ô, hai lượt mỗi chiều), đơn vị 1/16 m.
    let sm = new Int16Array(nx * nz), sq = new Int16Array(nx * nz);
    for (let z = 0, i = 0; z < nz; z++) for (let x = 0; x < nx; x++, i++) sm[i] = eM(x, z) * 16;
    const box = (src, dst, n, m, sn, sm2) => {
        for (let a = 0; a < m; a++) {
            const o = a * sm2;
            let s = src[o] * 3 + src[o + sn] + src[o + 2 * sn];
            for (let b = 0; b < n; b++) {
                dst[o + b * sn] = s / 5;
                s += src[o + Math.min(n - 1, b + 3) * sn] - src[o + Math.max(0, b - 2) * sn];
            }
        }
    };
    for (let k = 0; k < 2; k++) { box(sm, sq, nx, nz, 1, nx); box(sq, sm, nz, nx, nx, 1); }
    drop(sq); sq = null;
    const eS = (jx, jz) => sm[(jz < 0 ? 0 : jz >= nz ? nz - 1 : jz) * nx + (jx < 0 ? 0 : jx >= nx ? nx - 1 : jx)] / 16;
    const { amb, sun, hsZ, soft, relK, relLo, relHi, capMax, relMax } = SHADE;"""),
    ('base/07-chieu-sang.js', """        const a = eM(jx - R, jz - R), b = eM(jx, jz - R), c = eM(jx + R, jz - R);
        const d = eM(jx - R, jz), f = eM(jx + R, jz);
        const g = eM(jx - R, jz + R), h = eM(jx, jz + R), i = eM(jx + R, jz + R);""",
     """        const a = eS(jx - R, jz - R), b = eS(jx, jz - R), c = eS(jx + R, jz - R);
        const d = eS(jx - R, jz), f = eS(jx + R, jz);
        const g = eS(jx - R, jz + R), h = eS(jx, jz + R), i = eS(jx + R, jz + R);"""),

    # ── lớp Du lịch bật sẵn khi mở ──
    ('scene/01-trang-thai.js', "dulich: false", "dulich: true"),

    # ── khởi động: vật liệu mới, bộ giấy ──
    ('scene/00-khoi-dong.js', "PR_MAX = 1.5, PR_FAR = PR_MAX;", "PR_MAX = 0.75, PR_FAR = 1;"),      # nét chì, màu loang vốn mềm: toàn đảo 1×, phóng vào 0,75×
    ('scene/00-khoi-dong.js', "{ antialias: MSAA, alpha: false }", "{ antialias: MSAA, alpha: false, depth: false }"),      # độ sâu nằm ở rtWash
    ('scene/00-khoi-dong.js', """    const atlas = grainAtlas(THREE, 4, 4);
""", """    const atlas = { dispose() { } };         // hạt giấy thay cho vân đá
    const PAP = paperKit(THREE, TSL), LEAD = [0.95, 0.80, 0.80], clsTex = classTexture(THREE), shadeTex = shadeTexture(THREE);
"""),
    ('scene/00-khoi-dong.js', "voxelMaterial(THREE, TSL, atlas, palette, hypso, 4, 4)", "washVoxelMaterial(THREE, TSL, palette, hypso, PAP, clsTex, shadeTex)"),
    ('scene/00-khoi-dong.js', "seabedMaterial(THREE, TSL, bathyRamp)", "{ dispose() { } }     // đáy biển không dựng khối"),

    ('scene/99-chay.js', "await decodeSources();", "await decodeSources(); fillHoles();"),

    # ── khối: ghi thêm cạnh nào hở, cạnh nào nằm trên bình độ chính ──
    ('scene/02-voxel.js', "        const light = makeLighting(nx, nz, stp);", "        if (!clsTex.image.data) { clsTex.image.data = cls; clsTex.needsUpdate = true; }\n        let shSum = new Uint16Array(W * H / 4), shCnt = new Uint8Array(W * H / 4);\n        const light = makeLighting(nx, nz, stp);"),
    ('scene/02-voxel.js', "                    rL[jx] = lt[0]; rV[jx] = lt[1]; rR[jx] = lt[2];",
     "                    rL[jx] = lt[0]; rV[jx] = lt[1]; rR[jx] = lt[2];\n                    if (shSum) { const q = Math.min(H / 2 - 1, jz * stp >> 1) * (W / 2) + Math.min(W / 2 - 1, jx * stp >> 1); shSum[q] += lt[0]; shCnt[q]++; }"),
    ('scene/02-voxel.js', "        if (!nCap && !nFull) throw", "        fillShade(shadeTex, shSum, shCnt); drop(shSum); drop(shCnt); shSum = shCnt = null;\n        if (!nCap && !nFull) throw"),
    #  Màu nhóm và độ sáng nay tra từ bản đồ → mặt nóc chỉ cần cùng độ cao, cùng bóng góc là gộp.
    ('scene/02-voxel.js', "                            && rA[k] === a0 && Math.abs(rL[k] - l0) <= tol\n                            && clsAt(k * stp, jz * stp) === c0) k++;", "                            && rA[k] === a0) k++;"),
    ('scene/02-voxel.js', "                    if (!buried(jx)) { onFull(jx, jz, t); continue; }",
     """                    if (!buried(jx)) {
                        const nb = [jx > 0 ? cur[jx - 1] : 0, jx < nx - 1 ? cur[jx + 1] : 0, prev[jx], next[jx]];
                        let mk = 0;
                        for (let q = 0; q < 4; q++) if (nb[q] < t) { mk |= 1 << q; if (!nb[q] || (nb[q] + 3 >> 4) !== (t + 3 >> 4)) mk |= 16 << q; }
                        onFull(jx, jz, t, mk); continue;
                    }"""),
    ('scene/02-voxel.js', "        }, (jx, jz, t) => {\n            const w = fi; fi += 4;", "        }, (jx, jz, t, mk) => {\n            const w = fi; fi += 4;"),
    ('scene/02-voxel.js', "            fullData[w + 3] = clsAt(jx * stp, jz * stp) * 16 + seedOf(jx, jz);",
     "            fullData[w + 3] = clsAt(jx * stp, jz * stp) * 16 + seedOf(jx, jz) + mk * 256;"),

    # ── đường: để trắng giấy, viền chì hai mép; byte thứ tư của màu là vị trí ngang lòng đường ──
    #  Màu đỉnh đổi nghĩa: r, g = quãng dọc đường tính từ hai đầu đoạn (−8…8 nửa bề rộng),
    #  b = độ sáng (vách bậc sẫm hơn), a = vị trí ngang. Đủ để bo tròn đầu mỗi đoạn.
    ('scene/05-duong-pha.js', "            rgb[c] = r; rgb[c + 1] = g; rgb[c + 2] = b; rgb[c + 3] = edgeByte(x + CX - px0, z + CZ - pz0);",
     """            const rx = x + CX - px0, rz = z + CZ - pz0, al = rx * dx + rz * dz, q8 = v => Math.max(0, Math.min(255, Math.round((v * 0.5 + 0.5) * 255)));
            rgb[c] = q8(al / hw / 8); rgb[c + 1] = q8((segL - al) / hw / 8); rgb[c + 2] = r === cr ? 255 : 219; rgb[c + 3] = q8((rz * dx - rx * dz) / hw);"""),
    ('scene/05-duong-pha.js', "let dx = 0, dz = 0, px0 = 0, pz0 = 0, hw = 0,", "let segL = 0, dx = 0, dz = 0, px0 = 0, pz0 = 0, hw = 0,"),
    ('scene/05-duong-pha.js', "const L = Math.hypot(dx, dz);", "const L = segL = Math.hypot(dx, dz);"),
    ('scene/05-duong-pha.js', """            const eb = TSL.attribute('rgb', 'vec4').w.mul(255), ea = eb.div(250).sub(0.5).mul(2 * Math.PI);
            m.positionNode = TSL.positionLocal.add(TSL.vec3(TSL.cos(ea), 0, TSL.sin(ea)).mul(roadGrow).mul(TSL.step(eb, 252)));
            m.fragmentNode = TSL.vec4(TSL.attribute('rgb', 'vec4').xyz, TSL.float(1));""",
     """            //  Hai lượt: lượt đầu có viền chì, lượt sau chỉ phủ LÒNG đường — xoá mọi viền
            //  của đoạn này lọt vào lòng đoạn khác ở chỗ gấp khúc và ngã ba.
            //  Hai vật liệu CÙNG mã, khác số `inner`: three dùng chung một chương trình vẽ.
            const roadInk = inner => TSL.Fn(() => {
                const { attribute, vec2, vec3, vec4, float, dFdx, dFdy, clamp, max, min, mix, smoothstep } = TSL;
                const c = attribute('rgb', 'vec4'), e = c.a.mul(2).sub(1), pr = PAP.u.pr, half = float(1).div(max(vec2(dFdx(e), dFdy(e)).length(), 1e-4)).div(pr).toVar();
                const over = max(min(c.r, c.g).mul(2).sub(1).mul(-8), 0), rr = vec2(e, over).length().toVar();     // quá đầu đoạn: bo tròn
                rr.greaterThan(1).discard();
                const inset = rr.oneMinus().mul(half).toVar(), col = vec3(...SHEET).mul(c.b);                     // điểm CSS tính từ mép
                inset.lessThan(inner.mul(1.1)).discard();
                const edge = clamp(float(0.9).sub(inset).mul(pr).add(0.5), 0, 1), thin = smoothstep(1.1, 2.6, half).oneMinus();
                const press = smoothstep(0.1, 0.7, PAP.at(PAP.world(), 0.5).a).mul(0.5).add(0.5);
                return vec4(col, max(mix(edge.mul(0.8), float(0.32), thin).mul(press).oneMinus(), inner));
            })();
            const mi = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide });
            for (const [q, v] of [[m, 0], [mi, 1]]) {
                const inner = TSL.uniform(v);
                q.positionNode = TSL.positionLocal.add(TSL.vec3(0, inner.mul(0.003), 0));      // nửa bậc RANK: trên viền cùng hạng, dưới đường hạng trên
                q.fragmentNode = roadInk(inner);
            }"""),
    ('scene/05-duong-pha.js', "            roads.frustumCulled = false;\n", "            roads.frustumCulled = false;\n            const lane = new THREE.Mesh(gr, mi); lane.frustumCulled = false; lane.renderOrder = 0.5; roads.add(lane);\n"),
    ('scene/05-duong-pha.js', "        o.material.dispose();", "        o.material.dispose();\n        for (const c of o.children) c.material.dispose();"),

    ('landmarks/giao-thong/tuyen-tau.js', "LANE_HEX = 0xfff3d2;", "LANE_HEX = 0x8a4a3a;"),

    # ── công trình: nét chì, mảng màu nước ──
    ('lineart/00-bo-net.js', "                    t.p.push(W[i * 3], y, W[i * 3 + 2]);\n                    t.c.push(fr * q | 0, fg * q | 0, fb * q | 0, 255);",
     "                    const P4 = pigment(fr, fg, fb, sh, H > 0.02 ? (y - lo) / H : 0.5, jit);\n                    t.p.push(W[i * 3], y, W[i * 3 + 2]);\n                    t.c.push(P4[0], P4[1], P4[2], P4[3]);"),
    ('lineart/00-bo-net.js', "                const fr = (fill >> 16) & 255, fg = (fill >> 8) & 255, fb = fill & 255;",
     "                const fr = (fill >> 16) & 255, fg = (fill >> 8) & 255, fb = fill & 255, jq = Math.sin(W[0] * 12.99 + W[1] * 37.7 + W[2] * 78.23) * 43758.5453, jit = jq - Math.floor(jq) - 0.5;"),

    ('lineart/00-bo-net.js', "const FINE_AT = 2.2, MICRO_AT = 42;", "const FINE_AT = 5, MICRO_AT = 42;"),
    ('lineart/05-kien-truc.js', "            K.fill(bg).face([q(w0, y0), q(w1, y0), q(w1, y1), q(w0, y1)]", "            K.fill(str ? paleOf(bg) : bg).lit(!!str).face([q(w0, y0), q(w1, y0), q(w1, y1), q(w0, y1)]"),
    ('lineart/05-kien-truc.js', "P((w0 + w1) / 2, y0, -1), 0).poly([q(w0, y0)", "P((w0 + w1) / 2, y0, -1), 0).lit(false).poly([q(w0, y0)"),
    ('lineart/05-kien-truc.js', "K.fill(f).face(out.map(", "K.fill(o.door ? f : glassOf(f)).face(out.map("),
    ('lineart/05-kien-truc.js', "            if (str) { K.fine().text(", "            if (str) { K.fine().col(INK).text("),

    #  K.lit(true): mặt đón sáng đều, không gạch bóng (bảng hiệu, mặt đồng hồ, màn nước).
    ('lineart/00-bo-net.js', "        let L = 0, cr = 246,", "        let litF = 0, dph = 0, run = 0, L = 0, cr = 246,"),
    ('lineart/00-bo-net.js', "            hollow(on) {", "            lit(on) { litF = on ? 1 : 0; return K; },\n            hollow(on) {"),
    ('lineart/00-bo-net.js', "const sh = 0.66 + 0.46 *", "const sh = litF ? 1.12 : 0.66 + 0.46 *"),
    #  Nét đứt giữ nhịp dọc đường cong: bể tròn, hồ quy hoạch không còn bị vẽ liền.
    ('lineart/00-bo-net.js', "for (let s = 0; s < len; s += dash * 1.8) {\n                    const f0 = s / len, f1 = Math.min(len, s + dash) / len;",
     "for (let s = -dph; s < len; s += dash * 1.8) {\n                    const f0 = Math.max(0, s) / len, f1 = Math.min(len, s + dash) / len;\n                    if (f1 <= f0) continue;"),
    ('lineart/00-bo-net.js', "ax + dx * f1, ay + dy * f1, az + dz * f1);\n                }\n", "ax + dx * f1, ay + dy * f1, az + dz * f1);\n                }\n                if (run) dph = (dph + len) % (dash * 1.8);\n"),
    ('lineart/00-bo-net.js', "                let p = fn(0);\n                for (let i = 1; i <= n; i++) { const q = fn(i / n); K.seg(p[0], p[1], p[2], q[0], q[1], q[2]); p = q; }\n",
     "                let p = fn(0);\n                run = 1; dph = 0;\n                for (let i = 1; i <= n; i++) { const q = fn(i / n); K.seg(p[0], p[1], p[2], q[0], q[1], q[2]); p = q; }\n                run = dph = 0;\n"),
    #  Dò đường gần nhất: bỏ qua đoạn mà khung bao đã xa hơn kết quả đang có. Cùng kết quả, dựng nhanh hơn ~39%.
    ('lineart/02-dia-hinh.js', "            const x0 = R[i], y0 = R[i + 1], dx = R[i + 2] - x0, dy = R[i + 3] - y0, l2 = dx * dx + dy * dy || 1;\n            const t = Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / l2)), qx",
     """            const x0 = R[i], y0 = R[i + 1], x1 = R[i + 2], y1 = R[i + 3], far = d + R[i + 4];
            if (px < (x0 < x1 ? x0 : x1) - far || px > (x0 > x1 ? x0 : x1) + far || py < (y0 < y1 ? y0 : y1) - far || py > (y0 > y1 ? y0 : y1) + far) continue;
            const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
            const t = Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / l2)), qx"""),

    # ── từng công trình: chỗ bản gốc dựa vào nét SÁNG trên nền tối thì đổi màu ──
    #  Quy hoạch: chì xanh, để không lẫn với nét bình độ của đất.
    ('landmarks/ha-tang/nha-may-nuoc.js', ".dashed(0.35).coarse().col(AC.line, 0.8);", ".dashed(0.35).coarse().col(PLAN_BLUE);"),
    ('landmarks/ha-tang/nha-may-nuoc.js', "K.box(4.6, 0, 2, 1.3, h, 0.8).col(AC.roof, 0.8)", "K.box(4.6, 0, 2, 1.3, h, 0.8)"),
    ('landmarks/ha-tang/nha-may-nuoc.js', "            K.fine().col(AC.detail, 0.64);\n            for (let i = 0; i < 3; i++) K.cyl(6.2", "            for (let i = 0; i < 3; i++) K.cyl(6.2"),
    ('landmarks/ha-tang/ho-quy-hoach.js', ".dashed(0.4).coarse().col(AC.water, 0.9);", ".dashed(0.4).coarse().col(PLAN_BLUE);"),
    ('landmarks/ha-tang/ho-quy-hoach.js', "K.col(AC.line, 0.85).seg(0, 0.4, -3.8", "K.seg(0, 0.4, -3.8"),
    ('landmarks/du-lich/golf.js', "hole % 2 ? 0x8fb25a : 0x86a953", "hole % 2 ? 0x5f9a45 : 0x57903f"),
    ('landmarks/du-lich/sunset-town.js', ".fill(0x20303a).face(disk(cR, 0.012), [0, cY, 0], 0);", ".fill(0xf2ead6).lit(true).face(disk(cR, 0.012), [0, cY, 0], 0).lit(false);"),
    ('landmarks/du-lich/sunset-town.js', "linePool(8, i => rgba(i % 2 ? AC.detail : AC.warm, 1));", "linePool(8, i => rgba(INK, 1));"),
    #  Thác: màn nước sáng đều, đưa các vệt rơi ra trước màn (ở bản gốc chúng nằm khuất phía sau).
    ('landmarks/du-lich/suoi-tranh.js', "K.col(AC.water).fill(0xa9d3de).surf((f, b) => { const v = -hw + 2 * hw * b;", "K.lit(true).col(AC.water).fill(0xa9d3de).surf((f, b) => { const v = -hw + 2 * hw * b;"),
    ('landmarks/du-lich/suoi-tranh.js', "yT + 0.04 + (yB - yT) * f, v]; }, 5, 12, 0, 0).fill(0x6fb0c4)", "yT + 0.04 + (yB - yT) * f, v]; }, 5, 12, 0, 0).lit(false).fill(0x6fb0c4)"),
    ('landmarks/du-lich/suoi-tranh.js', "            K.col(AC.water);                                                  // màn nước", "            K.fine().col(0x4f93c4, 0.6);                                      // màn nước"),
    ('landmarks/du-lich/suoi-tranh.js', "K.curve(f => [x0 + 0.3 * f * f + 0.03 * Math.sin(f * 9 + i), yT", "K.curve(f => [x0 + 0.1 + 0.3 * f * f + 0.03 * Math.sin(f * 9 + i), yT"),
    #  Dây rào nhà máy rác: vạch đứt bằng chì mảnh quá thì mất hút, kẻ liền.
    ('landmarks/ha-tang/nha-may-rac.js', "K.dashed(0.3).rect(x0, z0, x1, z1, y).dashed(0);", "K.rect(x0, z0, x1, z1, y);"),
    #  Đất đã lấp lỗ (fillHoles) nên bờ cảng nằm đúng chỗ hơn; chợ cá dạt sang bên cho khỏi mỏm đá Dinh Cậu.
    ('landmarks/giao-thong/cang.js', "localPx(c, yaw, -2.6, 0);", "localPx(c, yaw, -2.6, s.it.name === 'Cảng cá Dương Đông' ? 3.4 : 0);"),
    #  Dây cáp: nét `skyMat` thấy được từ xa. Bản nét tĩnh để trong suốt, chỉ còn cho FOCUS đo khung.
    ('landmarks/giao-thong/cap-treo.js', "        K.coarse().col(AC.line);\n        for (const P of lanes) K.poly(P);\n",
     """        K.coarse().col(AC.line, 0);
        for (const P of lanes) K.poly(P);
        const wire = linePool(lanes.reduce((n, P) => n + P.length - 1, 0), () => rgba(INK, 0.8));
        let wi = 0;
        for (const P of lanes) for (let k = 1; k < P.length; k++, wi += 6) { wire.arr.set(P[k - 1], wi); wire.arr.set(P[k], wi + 3); }
        wire.mesh.material = skyMat;
        A.group.add(wire.mesh);
"""),
    ('landmarks/danh-sach.js', "r: Math.max(2.5, pct(d, 0.9))", "r: Math.min(30, Math.max(2.5, pct(d, 0.9)))"),
    ('landmarks/sinh-hoat/chim.js', "() => rgba(0x4a4636, 0.75));", "() => rgba(INK, 0.62)); P.mesh.material = skyMat;"),
    #  Sóng đuôi tàu, tia hải đăng: bột trắng thay cho chì.
    ('landmarks/giao-thong/tuyen-tau.js', "F = {}, W = linePool(boats.length * 4, () => rgba(AC.wake, 0.7));", "F = {}, W = linePool(boats.length * 4, () => rgba(AC.wake, 0.9)); W.mesh.material = whiteMat;"),
    ('landmarks/sinh-hoat/thuyen.js', "const W = linePool(V.length * 4, () => rgba(AC.wake, 0.75));", "const W = linePool(V.length * 4, () => rgba(AC.wake, 0.9)); W.mesh.material = whiteMat;"),
    ('landmarks/sinh-hoat/ngoai-khoi.js', "i % 8 < 4 ? 0.85 : 0.5));", "i % 8 < 4 ? 0.95 : 0.6)); W.mesh.material = whiteMat;"),
    ('landmarks/sinh-hoat/ngoai-khoi.js', "        const W = linePool(V.length * 8", "        for (const k in F) F[k].fleet.line.material = skyMat;       // nhìn xa vẫn rõ viền\n        const W = linePool(V.length * 8"),
    ('landmarks/sinh-hoat/ca-voi.js', "() => rgba(AC.line, 0.9));", "() => rgba(INK, 0.7)); P.mesh.material = skyMat;"),
    ('landmarks/sinh-hoat/ca-voi.js', "() => rgba(AC.wake, 0));", "() => rgba(AC.wake, 0)); W.mesh.material = whiteMat;"),
    ('landmarks/du-lich/dinh-cau.js', "P = linePool(NR, () => rgba(AC.warm, 0));", "P = linePool(NR, () => rgba(0xffd98a, 0)); P.mesh.material = whiteMat;"),

    ('ui/02-hud.js', 'Chạm vào đảo để đọc cao độ, tên công trình · hai ngón để xoay & phóng', 'Một ngón xoay · hai ngón dời & phóng · chạm để đọc cao độ'),

    # ── khung toàn đảo ôm cả lề giấy ──
    ('ui/01-may-quay.js', "fitBox(theta, phi, -CX, CX, 0, BOX.topY, -CZ, CZ, 1.03, false)", "fitBox(theta, phi, -CX - MARGIN, CX + MARGIN, 0, BOX.topY, -CZ - MARGIN, CZ + MARGIN, 1.0, false)"),

    # ── vòng vẽ ──
    ('ui/03-vong-ve.js', "            renderer.render(scene, camera);\n", "            drawFrame();\n"),
    ('ui/03-vong-ve.js', "        artU.w[0].value = (0.6 + 0.75 * k) * pr; artU.w[1].value = (0.5 + 0.3 * k) * pr; artU.w[2].value = 0.5 * pr;",
     "        artU.w[0].value = (0.65 + 0.55 * k) * pr; artU.w[1].value = (0.5 + 0.3 * k) * pr; artU.w[2].value = 0.5 * pr;"),
    ('ui/03-vong-ve.js', "S.pr = pr; S.fbW = Math.floor(w * pr); S.fbH = Math.floor(h * pr);", "S.pr = pr; S.fbW = Math.floor(w * pr); S.fbH = Math.floor(h * pr); sizeWash();"),
    ('ui/03-vong-ve.js', "        disposeSea();\n        voxMat.dispose();", "        disposeSea(); disposeWash(); clsTex.dispose(); shadeTex.dispose();\n        voxMat.dispose();"),
    ('scene/99-chay.js', "    renderer.render(scene, camera);          // khung đầu: nền kem, không chớp đen", "    drawFrame();                             // khung đầu: nền kem, không chớp đen"),
]

# KHOI: (tệp, mốc đầu, mốc cuối, tệp thay, băm) — thay trọn đoạn từ mốc đầu tới HẾT mốc cuối.
KHOI = [
    ('lineart/00-bo-net.js', '    /*  ── vật liệu ──  Bề dày nét', 'faceMat, faceMatI, shadowMat]) m.dispose(); };', 'but-chi.js', 'ad26ea6ddf84'),
]

# ── công trình nướng sẵn ── áp SAU mọi chỗ thay ở trên, chỉ cho bản xuất ra; tools/nuong.py chạy
# bản chưa áp phần này để đo lưới. (tệp, cũ, mới) hoặc (tệp, mốc đầu, mốc cuối, tệp thay khối).
NUONG = [
    ('lineart/04-tien-ich.js', "    /*  Dựng lưới từ túi rồi XOÁ túi", "            b.p.free(); b.c.free();\n        });\n    }", 'nuong-san.js'),
    ('lineart/00-bo-net.js', "    function lineKit() {", "    function lineKit(mute) {                 // mute: bút câm, giữ khung toạ độ nhưng không ghi gì"),
    ('lineart/00-bo-net.js', "        const put = (x0, y0, z0, x1, y1, z1) => {\n", "        const put = (x0, y0, z0, x1, y1, z1) => {\n            if (mute) return;\n"),
    ('lineart/00-bo-net.js', "            face(pts, ctr, ao) {\n", "            face(pts, ctr, ao) {\n                if (mute) return K;\n"),
    ('lineart/00-bo-net.js', "            foot(q, y) {\n", "            foot(q, y) {\n                if (mute) return K;\n"),
    ('lineart/00-bo-net.js', "            cast(pts) {\n", "            cast(pts) {\n                if (mute) return K;\n"),
    ('landmarks/danh-sach.js', "K: lineKit() }", "K: lineKit(1) }"),
    ('landmarks/du-lich/vinwonders.js', "const W = lineKit(), N = 48", "const W = lineKit(1), N = 48"),
    ('landmarks/du-lich/mat-dai-bang.js', "H = 5.6, T = lineKit();", "H = 5.6, T = lineKit(1);"),
    #  Công trình không có phần động (không nhận A) thì khỏi chạy; hạt ngẫu nhiên và khung cận cảnh lấy từ lúc nướng.
    ('landmarks/danh-sach.js', "        K.first = null;\n        fn();\n", """        if (/\\b([TLGH])\\.K, \\1\\b/.test(fn.toString())) fn();
        _sd = BK.M.S[BK.spot++];
        if (s && BK.M.F[s.it.name]) FOCUS[s.it.name] = { ...BK.M.F[s.it.name] };
        return;
"""),
    ('landmarks/danh-sach.js', "        S.fineOn = null;\n    }", "        S.fineOn = null;\n        Object.assign(FOCUS, BK.M.F);\n        [S.artSegs, S.artTris] = BK.M.X;\n    }"),
    ('landmarks/danh-sach.js', "        HIT.seal();\n", "        HIT.load(BK.hit);\n"),
    ('scene/07-dieu-phoi.js', "            buildArt();\n", "            await loadBaked();\n            buildArt();\n"),
    ('scene/07-dieu-phoi.js', "            const { n, hiE } = buildVoxels(S.step);", "            await loadGround();\n            const { n, hiE } = buildVoxels(S.step);"),
    ('scene/02-voxel.js', "        let shSum = new Uint16Array(", "        rows = null;\n", 'nuong-khoi.js'),
    ('scene/05-duong-pha.js', "        const gr = ribbonFrom(", "ROAD_STYLE.minor, cube);\n", 'nuong-duong.js'),
    ('ui/01-may-quay.js', "    function flyFit(target, zoom, theta, phi, ms) {\n", "    function flyFit(target, zoom, theta, phi, ms) {\n        aimBaked(target, zoom);\n"),
    ('ui/03-vong-ve.js', "        if (lv === S.fineOn) return;\n", "        wantBaked(z);\n        if (lv === S.fineOn) return;\n"),
    # ── ảnh bìa: chỉ chạy bản đồ khi có người xem, khuất lâu thì nghỉ ──
    ('scene/00-khoi-dong.js', "const _V = 'https://esm.sh/three@0.171.0';\n", "Promise.all([\n", 'bia.js'),
    ('scene/00-khoi-dong.js', "CSS2DRenderer.js?external=three')\n])\n", "CSS2DRenderer.js?external=three')\n]))\n"),
    ('ui/03-vong-ve.js', "    io.observe(container);\n", "if (!document.hidden) invalidate(); });\n", 'nghi.js'),
    ('ui/03-vong-ve.js', "ro.disconnect(); io.disconnect();", "ro.disconnect(); io.disconnect(); ioRest.disconnect(); clearTimeout(restIn);"),
    ('scene/07-dieu-phoi.js', "if (first) { goHome(0); first = false; }", "if (first) { goHome(0); first = false; restore(); bocBia(() => !BK.busy && !BK.queue.length); }"),
    ('page.html', '</head>\n<body>', '</head>\n<body class="cho">'),
    ('page.html', '        <div id="loading">', '        <div id="bia"><img alt="Bản đồ màu nước đảo Phú Quốc" src="data:image/webp;base64,@@BIA@@"><button type="button">Mở bản đồ 3D</button></div>\n        <div id="loading">'),
    ('page.html', '    <script type="application/octet-stream" id="dat-dem">', '@@NUONG@@    <script type="application/octet-stream" id="dat-dem">'),
]

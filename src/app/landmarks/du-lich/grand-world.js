    /*  GRAND WORLD — "Venice" của Phú Quốc: kênh uốn lượn có ba cầu vòm, dãy nhà
        phố hai bờ (mái dốc, cửa, ban công); thuyền gondola chạy dọc kênh là bể nét động.
        Theo ảnh (Wikimedia Commons): "Huyền thoại Tre" ở đầu kênh là KHỐI HỘP giàn
        tre, vách loe ra đỡ mái phẳng, cửa vòm nhọn giữa mặt tiền (bản trước vẽ mái
        vòm cầu); đầu kênh kia là toà cổng vòm có hai tháp mái củ hành. */
    function grandWorld(K, A, s) {
        const yaw = dirTo(s.px, s.py, false) + Math.PI / 2;
        const zc = x => 1.4 * Math.sin(x * 0.35);
        K.frame(s.x, 0, s.z, yaw);
        //  Mặt kênh: một mức nước cho cả kênh (thấp nhất dọc tuyến), bờ kênh bám đất.
        let wl = Infinity;
        for (let x = -10; x <= 10; x += 0.5) wl = Math.min(wl, K.gy(x, zc(x)));
        const base = wl;
        //  Mặt nước đặc, bờ kè đá hai bên, vệt nước giữa kênh.
        K.coarse().col(AC.water).surf((a, b) => { const x = -10 + 20 * a; return [x, wl + 0.05, zc(x) - 0.86 + 1.72 * b]; }, 40, 1, 0, 0);
        for (const sd of [-1, 1]) for (let i = 0; i < 40; i++) {
            const x0 = -10 + i / 2, x1 = x0 + 0.5, z0 = zc(x0) + sd * 0.86, z1 = zc(x1) + sd * 0.86, g = Math.max(K.gy(x0 + 0.25, zc(x0) + sd * 1.1), wl) + 0.1;
            K.col(AC.line).fill(FC.stone).face([[x0, wl, z0], [x1, wl, z1], [x1, g, z1], [x0, g, z0]], [x0, wl, z0 + sd], 0).face([[x0, g, z0], [x1, g, z1], [x1, g, z1 + sd * 0.3], [x0, g, z0 + sd * 0.3]], null, 0).seg(x0, g, z0, x1, g, z1);
            K.micro().col(AC.detail, 0.6).seg(x0, g, z0, x0, g, z0 + sd * 0.3).coarse();
        }
        K.fine().col(AC.wake, 0.5); for (let k = 0; k < 24; k++) { const x = -9.6 + k * 0.82, z = zc(x) + 0.5 * Math.sin(k * 2.4); K.seg(x, wl + 0.055, z, x + 0.35, wl + 0.055, zc(x + 0.35) + 0.5 * Math.sin(k * 2.4)); }
        for (const xb of [-4.5, 0.2, 4.6]) {                                   // cầu vòm đá: mặt cầu, thành cầu có vòm khoét, lan can
            const gb = Math.max(K.gy(xb, zc(xb) - 1.3), K.gy(xb, zc(xb) + 1.3)), N = 12;
            const at = f => [gb + 0.1 + 0.6 * Math.sin(f * Math.PI), zc(xb) - 1.3 + 2.6 * f], lo = f => { const q = Math.abs(2 * f - 1); return q > 0.68 ? wl : Math.max(wl, at(f)[0] - 0.14 - 0.42 * q * q); };
            K.coarse().col(AC.line).fill(FC.stone);
            for (let i = 0; i < N; i++) {
                const f0 = i / N, f1 = (i + 1) / N, [y0, z0] = at(f0), [y1, z1] = at(f1);
                K.face([[xb - 0.36, y0, z0], [xb + 0.36, y0, z0], [xb + 0.36, y1, z1], [xb - 0.36, y1, z1]], null, 0);
                for (const e of [-0.36, 0.36]) K.face([[xb + e, y0, z0], [xb + e, y1, z1], [xb + e, lo(f1), z1], [xb + e, lo(f0), z0]], [xb, y0, z0], 0).seg(xb + e, y0, z0, xb + e, y1, z1).seg(xb + e, lo(f0), z0, xb + e, lo(f1), z1);
                K.micro().seg(xb - 0.36, y0, z0, xb + 0.36, y0, z0).coarse();
            }
            K.cast([0, 0.25, 0.5, 0.75, 1].flatMap(f => { const [y, z] = at(f); return [[xb - 0.36, y, z], [xb + 0.36, y, z]]; }));
            for (const e of [-0.34, 0.34]) K.col(AC.detail).rail(Array.from({ length: 9 }, (_, i) => { const [y, z] = at(i / 8); return [xb + e, y, z]; }), 0.24, 0.08);
        }
        //  Nhà phố hai bờ: mỗi căn một màu tường, tầng trệt hàng quán có mái bạt, cửa
        //  sổ vòm + ban công các tầng trên, phào mái, mái ngói.
        const TINT = [[AC.warm, 0xb98a4a], [AC.roof, 0xa8604a], [AC.line, 0xbfae8a], [AC.green, 0x5f8a78], [AC.blue, 0x5b7f99], [AC.star, 0xb8764e]];
        for (const side of [-1, 1]) for (let x = -9.4, i = 0; x <= 9.4; x += 1.25, i++) {
            if (Math.abs(x - -4.5) < 0.8 || Math.abs(x - 0.2) < 0.8 || Math.abs(x - 4.6) < 0.8) continue;
            const v = zc(x) + side * 2.0, h = 1.2 + 0.3 * (Math.abs(Math.round(x * 4) + (side > 0 ? 1 : 0)) % 3), [lc, fc] = TINT[(i * 5 + (side > 0 ? 2 : 0)) % 6];
            const g = Math.max(K.gy(x - 0.5, v - 0.6), K.gy(x + 0.5, v - 0.6), K.gy(x - 0.5, v + 0.6), K.gy(x + 0.5, v + 0.6)), P = K.on(x, v, side > 0 ? 3 : 1, 0.7), Q = K.on(x, v, side > 0 ? 1 : 3, 0.7);
            K.coarse().col(lc).fill(fc).box(x, v, 1.1, 1.4, g, h);
            K.fine().cornice(x, v, 1.1, 1.4, g + h - 0.07, 0.04, 0.07).cornice(x, v, 1.1, 1.4, g + 0.48, 0.02, 0.03);
            K.col(AC.detail).pane(P, -0.26, g, 0.42, 0.38, { door: true, mul: [3, 1] }).pane(P, 0.3, g, 0.24, 0.4, { door: true, mul: [2, 3], fill: FC.wood });
            K.col(i % 2 ? AC.red : AC.green).plate([P(-0.5, g + 0.44, 0.01), P(-0.02, g + 0.44, 0.01), P(-0.02, g + 0.36, 0.2), P(-0.5, g + 0.36, 0.2)], [x, g, v]);
            const nf = Math.max(1, Math.floor((h - 0.5) / 0.42));
            for (let k = 0; k < nf; k++) {
                const y = g + 0.56 + k * 0.44;
                K.col(AC.detail); for (const w of [-0.3, 0, 0.3]) K.pane(P, w, y, 0.18, 0.29, { arch: true, door: true, mul: [2, 2] });
                K.fill(FC.white).plate([P(-0.44, y, 0), P(0.44, y, 0), P(0.44, y, 0.13), P(-0.44, y, 0.13)]).rail([P(-0.44, y, 0.13), P(0.44, y, 0.13)], 0.11, 0.05);
            }
            for (let k = 0; k <= nf; k++) for (const w of [-0.25, 0.25]) K.pane(Q, w, g + 0.14 + k * 0.44, 0.18, 0.24, { mul: [2, 2] });
            if (i % 3 === 1) K.coarse().col(AC.roof).hip(x, v, 1.1, 1.4, g + h, 0.36, 0.06); else K.coarse().col(AC.roof).gable(x, v, 1.1, 1.4, g + h, 0.5, 0.06);
        }
        //  Huyền thoại Tre: hộp loe đỉnh, lưới tre ngang dọc, cửa vòm nhọn.
        const dx = 12.8, dz = zc(10), BH = 2.7, hw = 1.15, hd = 2.0, fl = f => 1 + 0.5 * f * f * f;
        const gd = Math.max(K.gy(dx - 1.2, dz - 2), K.gy(dx + 1.2, dz - 2), K.gy(dx - 1.2, dz + 2), K.gy(dx + 1.2, dz + 2));
        const ring = f => K.rect(dx - hw * fl(f), dz - hd * fl(f), dx + hw * fl(f), dz + hd * fl(f), gd + BH * f);
        K.coarse().col(AC.crane).fill(0x6e5b34).surf((f, t) => {                  // vách tre loe: bốn mặt nối vòng
            const q = t * 4, s = Math.floor(q) % 4, e = -1 + 2 * (q - Math.floor(q)), [a, b] = [[-1, e], [e, 1], [1, -e], [-e, -1]][s];
            return [dx + a * hw * fl(f), gd + BH * f, dz + b * hd * fl(f)];
        }, 8, 16, 0, 0, [dx, gd + 1, dz]);
        ring(0); ring(1);
        K.fill(0x9b8450).box(dx, dz, 2 * (hw * 1.5 + 0.1), 2 * (hd * 1.5 + 0.1), gd + BH, 0.12);
        K.fine().tiles([dx - hw * 1.5, gd + BH + 0.122, dz - hd * 1.5], [dx - hw * 1.5, gd + BH + 0.122, dz + hd * 1.5], [dx + hw * 1.5, gd + BH + 0.122, dz - hd * 1.5], [dx + hw * 1.5, gd + BH + 0.122, dz + hd * 1.5]).coarse();
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) K.curve(f => [dx + sx * hw * fl(f), gd + BH * f, dz + sz * hd * fl(f)], 8);
        K.fine().col(AC.crane, 0.6);
        for (let k = 1; k < 9; k++) ring(k / 9);
        for (let k = 1; k < 12; k++) { const q = -1 + k / 6; for (const sx of [-1, 1]) K.curve(f => [dx + sx * hw * fl(f), gd + BH * f, dz + q * hd * fl(f)], 6); }
        for (let k = 1; k < 7; k++) { const q = -1 + k / 3.5; for (const sz of [-1, 1]) K.curve(f => [dx + q * hw * fl(f), gd + BH * f, dz + sz * hd * fl(f)], 6); }
        const door = f => [dx - hw * fl(f * 0.5) - 0.03, gd + 1.35 * f, dz], ds = Array.from({ length: 9 }, (_, i) => i / 8);   // cửa vòm nhọn
        K.coarse().col(AC.detail).fill(0x2f2a1e).plate([...ds.map(f => { const p = door(f); return [p[0], p[1], p[2] - 0.48 * (1 - f * f)]; }), ...ds.slice(0, 8).reverse().map(f => { const p = door(f); return [p[0], p[1], p[2] + 0.48 * (1 - f * f)]; })], [dx, gd, dz]);
        //  Toà cổng đầu kênh: thân có vòm cho thuyền qua, hai tháp mái củ hành.
        const tx = -11.6, tz = zc(-10), gt = Math.max(K.gy(tx, tz - 1.3), K.gy(tx, tz + 1.3));
        K.coarse().col(AC.warm).box(tx, tz, 0.9, 3.4, gt, 1.3);
        K.fine().cornice(tx, tz, 0.9, 3.4, gt + 1.2, 0.05, 0.1).cornice(tx, tz, 0.9, 3.4, gt, 0.03, 0.08);
        for (const s of [0, 2]) {
            const P = K.on(tx, tz, s, 0.45);
            K.coarse().col(AC.detail).pane(P, 0, gt, 1.1, 0.98, { arch: 0.9, door: true, mul: [1, 1], fill: 0x2c4a58 });
            K.fine(); for (const w of [-0.78, 0.78]) K.pane(P, w, gt + 0.3, 0.2, 0.5, { arch: true, mul: [2, 2] });
        }
        for (const sz of [-1, 1]) {
            const z = tz + sz * 1.3;
            K.coarse().col(AC.warm).box(tx, z, 0.75, 0.75, gt, 2.1); K.fine().cornice(tx, z, 0.75, 0.75, gt + 1.98, 0.09, 0.12).cornice(tx, z, 0.75, 0.75, gt + 1.3, 0.04, 0.05).col(AC.detail).openings(tx, z, 0.75, 0.75, gt + 1.38, 0.6, { step: 0.36, ww: 0.17, hh: 0.42, sill: 0.08, arch: true, mul: [2, 2] });
            K.coarse().col(AC.blue).turn(tx, z, Array.from({ length: 10 }, (_, k) => { const f = k / 9; return [k === 9 ? 0 : 0.42 * (1 - f) * (1 + 1.3 * Math.sin(f * Math.PI)), gt + 2.1 + 0.95 * f]; }), 16, { rings: [0], ribs: 8 });
            K.col(AC.warm).turn(tx, z, [[0.02, gt + 3.0], [0.06, gt + 3.1], [0.02, gt + 3.18], [0, gt + 3.4]], 6, { rings: [1], ribs: 1 });
        }
        //  Gondola: 3 chiếc lượn dọc kênh, đi rồi quay lại.
        const NG = 3, F = fleet(A, NG, K => MODEL.gondola(K));
        const fr = { ox: s.x, oz: s.z, c: Math.cos(yaw), s: Math.sin(yaw), y: base + 0.12 };
        A.upd.push(tt => {
            for (let g = 0; g < NG; g++) {
                const ph = (tt * 0.035 + g / NG) % 2, f = ph < 1 ? ph : 2 - ph, dir = ph < 1 ? 1 : -1;
                const x = -9 + 18 * f, z = zc(x) + (g - 1) * 0.3, dzdx = 1.4 * 0.35 * Math.cos(x * 0.35) * dir;
                const lx = dir, lz = dzdx, L = Math.hypot(lx, lz);
                const hx = (lx * fr.c - lz * fr.s) / L, hz = (lx * fr.s + lz * fr.c) / L;
                F.set(g, fr.ox + x * fr.c - z * fr.s, fr.y, fr.oz + x * fr.s + z * fr.c, hx, hz, 0.55);
            }
            F.moved();
        });
    }


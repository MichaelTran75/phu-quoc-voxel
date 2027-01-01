    /*  DI TÍCH NHÀ TÙ PHÚ QUỐC — phân khu B2 phục dựng, mặt bằng theo OSM: 18 nhà tôn
        đánh số xếp 3 cột × 6 hàng, bốn chòi canh ở bốn góc, dãy bếp và nhà ăn phía tây,
        chuồng cọp kẽm gai ở góc tây nam, nhà trưng bày phía bắc. Phóng 1,8 lần, dời
        khoảng 100 m sang đông cho hàng rào khỏi trùm lên đường. */
    function prisonCamp(K, s) {
        const q = 1.8, O = lonLatToPx(104.018775, 10.04335);
        mapFrame(K, O[0] + 2.3, O[1] - 2.6, 2.25);
        const U = lon => (lon - 104.018775) * 2912 * q, V = lat => (10.04335 - lat) * 2957 * q, g0 = K.gy(0, 0);
        const tin = (u, v, w, d, h, r, alongV) => {                               // nhà tôn: vách gân đứng, mái hai mái
            const y = K.gy(u, v);
            K.coarse().col(AC.line).fill(0xa5a599).box(u, v, w, d, y, h).fill(0x8f958f);
            if (!alongV) K.gable(u, v, w, d, y + h, r, 0.05);
            else {                                                              // nóc chạy theo v
                const a = w / 2 + 0.05, b = d / 2 + 0.05, t = y + h;
                for (const e of [-1, 1]) { K.plate([[u + e * a, t, v - b], [u + e * a, t, v + b], [u, t + r, v + b], [u, t + r, v - b]], [u, t - 1, v]).fill(0xa5a599).plate([[u - w / 2, t, v + e * d / 2], [u + w / 2, t, v + e * d / 2], [u, t + r * 0.9, v + e * d / 2]], [u, t, v]).fill(0x8f958f); }
                K.cast([[u - a, t, v - b], [u + a, t, v - b], [u + a, t, v + b], [u - a, t, v + b], [u, t + r, v - b], [u, t + r, v + b]]);
            }
            K.micro().col(AC.detail, 0.7);
            const L = alongV ? d : w; for (let i = 1; i < L / 0.07; i++) { const p = -L / 2 + i * 0.07; for (const e of [-1, 1]) if (alongV) K.seg(u + e * (w / 2 + 0.004), y, v + p, u + e * (w / 2 + 0.004), y + h, v + p); else K.seg(u + p, y, v + e * (d / 2 + 0.004), u + p, y + h, v + e * (d / 2 + 0.004)); }
            return y;
        };
        const COL = [104.018563, 104.018827, 104.019092], ROW = [10.04303, 10.04315, 10.04327, 10.0434, 10.04352, 10.04365];
        K.fine().col(AC.detail, 0.4).fill(0xd9c9a2); K.face([[-3.6, g0 + 0.012, -2.55], [3.6, g0 + 0.012, -2.55], [3.6, g0 + 0.012, 2.55], [-3.6, g0 + 0.012, 2.55]], null, 0);   // sân đất nện
        COL.forEach((lon, c) => ROW.forEach((lat, r) => {
            const u = U(lon), v = V(lat), y = tin(u, v, 1.02, 0.4, 0.27, 0.17);
            const no = [[1, 2, 3, 4, 5, 6], [7, 8, 9, 10, 11, 12], [13, 14, 15, 16, 17, 18]][c][r];
            for (const e of [2, 0]) K.fine().col(AC.detail).pane(K.on(u, v, e, 0.51), 0, y, 0.13, 0.22, { door: true, mul: [1, 1], fill: FC.wood });
            K.fine().openings(u, v, 1.02, 0.4, y, 0.27, { sides: [1], step: 0.24, ww: 0.1, hh: 0.07, sill: 0.15, mul: [1, 1], fill: 0x4a4b46 });
            K.fine().col(AC.warm).sign(K.on(u, v, 1, 0.2), -0.09, 0.09, y + 0.28, y + 0.4, 0xe9e2cf, 0.06, String(no));
        }));
        for (const [lon, lat] of [[104.01837, 10.04359], [104.018245, 10.04358], [104.01837, 10.04335]]) tin(U(lon), V(lat), 0.4, 0.98, 0.3, 0.2, true);        // bếp, nhà ăn
        for (const lat of [10.04317, 10.0435, 10.04364]) tin(U(104.01927), V(lat), 0.3, 0.46, 0.26, 0.14, true);
        //  Rào kẽm gai: hai lớp quanh trại, cọc nghiêng ngọn, cuộn thép gai chạy giữa.
        const wire = (P, h, step, coil) => {
            for (let i = 0; i + 1 < P.length; i++) {
                const [a, b] = P[i], [c, d] = P[i + 1], L = Math.hypot(c - a, d - b), at = f => [a + (c - a) * f, b + (d - b) * f], n = Math.max(1, Math.round(L / step));
                for (let k = 0; k <= n; k++) { const [u, v] = at(k / n), y = K.gy(u, v); K.coarse().col(AC.trunk).seg(u, y, v, u, y + h, v); }
                for (const f of [0.25, 0.5, 0.75, 1]) K.fine().col(AC.detail, 0.85).drape(at, Math.ceil(L / 0.9), h * f - 0.02);
                if (coil) K.fine().col(AC.line, 0.8).curve(t => { const [u, v] = at(t), w = t * L / 0.17 * Math.PI, y = K.gy(u, v); return [u + 0.05 * Math.cos(w), y + coil + 0.09 * Math.sin(w), v + 0.05 * Math.sin(w)]; }, Math.round(L / 0.085));
            }
        };
        const box = (a, b) => [[-a, -0.42], [-a, -b], [a, -b], [a, b], [-a, b], [-a, 0.42]];      // chừa cổng ở mặt tây
        wire(box(3.72, 2.67), 0.62, 0.42, 0.66); wire(box(3.42, 2.37), 0.46, 0.5, 0); wire([[-3.57, -0.5], [-3.57, -2.52], [3.57, -2.52], [3.57, 2.52], [-3.57, 2.52], [-3.57, 0.5]], 0.14, 2.2, 0.1);
        //  Chòi canh bốn góc: chân gỗ có giằng chéo, thang, vách ván, mái tôn chóp.
        for (const [a, b] of [[-3.72, -2.67], [3.72, -2.67], [3.72, 2.67], [-3.72, 2.67]]) {
            const y = K.gy(a, b), w = 0.2, H = 1.05;
            K.coarse().col(AC.trunk).fill(FC.wood);
            for (const p of [-1, 1]) for (const r of [-1, 1]) K.box(a + p * w, b + r * w, 0.05, 0.05, y, H);
            for (const [m, n] of [[0, 0.5], [0.5, 1]]) for (const e of [-w, w]) K.fine().seg(a - w, y + H * m, b + e, a + w, y + H * n, b + e).seg(a + e, y + H * n, b - w, a + e, y + H * m, b + w);
            K.coarse().box(a, b, 0.58, 0.58, y + H, 0.05).fill(0x8a7a5c).box(a, b, 0.52, 0.52, y + H + 0.05, 0.2);
            for (const p of [-1, 1]) for (const r of [-1, 1]) K.seg(a + p * 0.24, y + H + 0.25, b + r * 0.24, a + p * 0.24, y + H + 0.5, b + r * 0.24);
            K.col(AC.roof).fill(0x7f867f).pyramid(a, b, 0.52, 0.52, y + H + 0.5, 0.24, 0.09);
            K.fine().col(AC.trunk).person(a, y + H + 0.08, b, 0.36, AC.leaf);
            const e = Math.sign(a) * -0.28; for (const r of [-0.06, 0.06]) K.seg(a + e * 1.5, y, b + r, a + e, y + H, b + r); for (let i = 1; i < 8; i++) K.micro().seg(a + e * (1.5 - 0.5 * i / 8), y + H * i / 8, b - 0.06, a + e * (1.5 - 0.5 * i / 8), y + H * i / 8, b + 0.06);
        }
        //  Chuồng cọp: khung kẽm gai thấp ngoài trời và thùng sắt kín (Catso).
        for (let i = 0; i < 4; i++) {
            const u = -3.05 + i * 0.36, v = 2.02, y = K.gy(u, v);
            K.fine().col(AC.line).hollow().box(u, v, 0.26, 0.42, y, 0.2).hollow(false); K.micro();
            for (let k = 1; k < 6; k++) K.seg(u - 0.13, y + 0.2, v - 0.21 + k * 0.07, u + 0.13, y + 0.2, v - 0.21 + k * 0.07).seg(u - 0.13, y, v - 0.21 + k * 0.07, u - 0.13, y + 0.2, v - 0.21 + k * 0.07).seg(u + 0.13, y, v - 0.21 + k * 0.07, u + 0.13, y + 0.2, v - 0.21 + k * 0.07);
        }
        { const y = K.gy(-2.9, 1.3); K.coarse().col(AC.line).fill(0x6f7570).box(-2.9, 1.3, 0.5, 0.26, y, 0.26); K.micro(); for (let i = 1; i < 8; i++) K.seg(-3.15 + i * 0.0625, y, 1.432, -3.15 + i * 0.0625, y + 0.26, 1.432); }
        for (const [u, v] of [[-3.0, 0.2], [-2.75, 0.45], [-0.45, 2.2], [1.0, 2.2], [2.45, 0.1], [2.5, -0.4]]) K.fine().person(u, K.gy(u, v), v, 0.24, AC.trunk);   // tượng người tù
        //  Cổng mặt tây, đường vào, bia di tích, nhà trưng bày.
        const y = K.gy(-3.9, 0); K.coarse().col(AC.line).fill(FC.stone);
        for (const v of [-0.4, 0.4]) K.box(-3.72, v, 0.14, 0.14, y, 0.95);
        K.fill(FC.wood).box(-3.72, 0, 0.1, 1.02, y + 0.95, 0.07).fine().col(AC.warm).sign(K.on(-3.72, 0, 2, 0.05), -0.46, 0.46, y + 0.68, y + 0.92, 0x3f4d3a, 0.02, 'TRẠI GIAM PHÚ QUỐC');
        const mu = U(104.01834), mv = V(10.04421), my = Math.max(K.gy(mu, mv - 0.8), K.gy(mu, mv + 0.8));
        K.coarse().col(AC.line).fill(0xe2d6b8).box(mu, mv, 0.95, 1.9, my, 0.46).col(AC.roof).hip(mu, mv, 0.95, 1.9, my + 0.46, 0.36, 0.13);
        K.fine().col(AC.detail).openings(mu, mv, 0.95, 1.9, my, 0.46, { sides: [0, 1, 2, 3], step: 0.3, ww: 0.16, hh: 0.2, sill: 0.14, mul: [2, 1] });
        const by = K.gy(-3.3, -3.5); K.coarse().col(AC.line).fill(FC.stone).box(-3.3, -3.5, 0.5, 0.7, by, 0.1).fill(0xb9ae98).box(-3.3, -3.5, 0.14, 0.56, by + 0.1, 0.44);
        K.fine().col(AC.warm).sign(K.on(-3.3, -3.5, 2, 0.07), -0.24, 0.24, by + 0.2, by + 0.46, 0x8c3a2e, 0.01, 'DI TÍCH');
        for (const [u, v, h] of [[-1.0, -3.6, 0.9], [0.3, -4.0, 1.0], [1.8, -3.6, 0.85], [-1.1, -5.6, 1.0], [0.2, -5.4, 0.9]]) K.coarse().tree(u, K.gy(u, v), v, h, h * 0.34);
    }


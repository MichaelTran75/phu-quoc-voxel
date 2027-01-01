    /*  JW MARRIOTT PHÚ QUỐC EMERALD BAY — Bãi Khem, mở cửa 2017. Bill Bensley dựng
        cả khu như khuôn viên "Đại học Lamarck" giả tưởng thế kỷ XIX. Theo ảnh
        (Wikimedia Commons, chụp từ trên cao):
          · các toà 4–5 tầng tường kem / vàng đất, MÁI MANSARD kiểu Pháp (dốc gãy,
            phần dưới gần đứng), cửa mái nhô, ống khói;
          · toà chính giữa khu có tháp vuông, mái vòm nhỏ và đèn lồng trên đỉnh;
          · BỂ BƠI VỎ SÒ hình quạt có múi sát bãi cát, gân toả từ bản lề;
          · đình tròn mái vòm xanh có sống gân, rừng dừa dày dọc bãi, ghế dù.
        Vị trí bể bơi theo OSM; dãy toà nhà xếp song song bờ trong khuôn viên OSM
        (~550 m dọc bờ); khối nhà vẽ cỡ ký hiệu. */
    const JW_POOL = [104.03004, 10.03272];
    function jwMarriott(K, s) {
        const [px0, py0] = snapLand(s.px, s.py), c = coastSite(px0, py0), yaw = c.sea;
        const okAt = (u, v) => { const [x, y] = localPx(c, yaw, u, v); return isLand(x, y); };
        const yAt = (u, v, r) => { const [x, y] = localPx(c, yaw, u, v); return footY(x, y, r || 1); };
        const loc = (lon, lat) => { const [px, py] = lonLatToPx(lon, lat), dx = px - c.px, dz = py - c.py; return [dx * Math.cos(yaw) + dz * Math.sin(yaw), -dx * Math.sin(yaw) + dz * Math.cos(yaw)]; };
        K.frame(c.x, 0, c.z, yaw);
        //  Mái Mansard: phần dưới dốc gần đứng (lùi m), phần trên thoải gần phẳng.
        const mansard = (u, v, w, d, y, col) => {
            const m = 0.16, h1 = 0.4, h2 = 0.12, a = w / 2, b = d / 2, C = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
            const E = ([p, q]) => [u + p * (a + 0.05), y, v + q * (b + 0.05)], T = ([p, q]) => [u + p * (a - m), y + h1, v + q * (b - m)], R = ([, q]) => [u, y + h1 + h2, v + q * (b - m - 0.4)];
            K.coarse().col(col).fill(0x5c6f77);                                  // ngói đá xám xanh
            for (let i = 0; i < 4; i++) {
                const p = C[i], q = C[(i + 1) % 4];
                K.face([E(p), E(q), T(q), T(p)], [u, y - 1, v], 0.1).tiles(E(p), E(q), T(p), T(q)).face([T(p), T(q), R(q), R(p)], [u, y - 1, v], 0);
                K.seg(...E(p), ...E(q)).seg(...T(p), ...T(q)).seg(...E(p), ...T(p)).seg(...T(p), ...R(p));
            }
            K.seg(...R(C[0]), ...R(C[3])).cast(C.flatMap(p => [E(p), T(p)])).fascia(a + 0.05, b + 0.05, u, v, y, 0.05);
            //  Cửa mái nhô có mái riêng trên hai mặt dài.
            for (const s of [0, 2]) for (let z = -b + 0.35; z < b - 0.2; z += 0.4) {
                const P = K.on(u, v, s, a - 0.02), Q = K.on(u, v, s, a - m), W = (w, yy) => P(z + w, y + yy);
                K.fine().col(AC.detail).fill(FC.white).face([W(-0.09, 0.06), W(0.09, 0.06), W(0.09, 0.27), W(0, 0.36), W(-0.09, 0.27)], [u, y, v], 0).pane(P, z, y + 0.08, 0.12, 0.2, { arch: 0.8, mul: [2, 2] });
                K.col(col).fill(0x4f6068); for (const e of [-1, 1]) K.plate([W(e * 0.12, 0.25), W(0, 0.37), Q(z, y + 0.37), Q(z + e * 0.12, y + 0.25)], [u, y - 1, v]);
            }
            for (const sz of [-1, 1]) K.coarse().col(AC.roof).box(u, v + sz * (b - m - 0.15), 0.14, 0.2, y + h1, 0.24).fine().cornice(u, v + sz * (b - m - 0.15), 0.14, 0.2, y + h1 + 0.2, 0.02, 0.04);   // ống khói
        };
        const block = (u, v, w, d, fl, col) => {
            if (!okAt(u, v)) return;
            const y = yAt(u, v, 2), h = fl * 0.32;
            const WALL = [0xc9b48a, 0xb98f5a, 0xb7a78c][(Math.abs(u * 3 + v) | 0) % 3];
            K.coarse().col(AC.line).fill(WALL).box(u, v, w, d, y, h);
            K.fine().cornice(u, v, w, d, y + h - 0.05, 0.05, 0.05).cornice(u, v, w, d, y + 0.3, 0.02, 0.025).col(AC.detail);
            K.openings(u, v, w, d, y, h, { floors: fl, step: 0.3, ww: 0.14, hh: 0.2, sill: 0.06, mul: [2, 2], sides: [1, 2, 3] });
            K.openings(u, v, w, d, y, h, { floors: fl, step: 0.36, ww: 0.2, hh: 0.24, sill: 0.02, door: true, arch: 0.5, mul: [2, 2], sides: [0] });
            const PB = K.on(u, v, 0, w / 2), n = Math.round((d - 0.22) / 0.36);
            for (let f = 1; f < fl; f++) { const yb = y + f * 0.32; K.fill(FC.white).plate([PB(-d / 2 + 0.12, yb), PB(d / 2 - 0.12, yb), PB(d / 2 - 0.12, yb, 0.11), PB(-d / 2 + 0.12, yb, 0.11)]).rail([PB(-d / 2 + 0.12, yb, 0.11), PB(d / 2 - 0.12, yb, 0.11)], 0.1, 0.05); }   // ban công hướng biển
            mansard(u, v, w, d, y + h, col);
        };
        //  Dãy toà Mansard song song bờ.
        block(-5.4, -5.2, 1.5, 2.6, 4, AC.glass);
        block(-5.0, -2.2, 1.5, 2.2, 5, AC.glass);
        block(-5.0, 2.2, 1.5, 2.2, 5, AC.glass);
        block(-5.4, 5.2, 1.5, 2.6, 4, AC.glass);
        block(-7.6, -3.6, 1.3, 2.0, 3, AC.glass);
        block(-7.6, 3.6, 1.3, 2.0, 3, AC.glass);
        //  Toà chính "Lamarck": tường vàng, tháp giữa mái vòm + đèn lồng.
        if (okAt(-5.6, 0)) {
            const y = yAt(-5.6, 0, 2), h = 1.05;
            K.coarse().col(AC.warm).box(-5.6, 0, 1.5, 1.8, y, h);
            K.fine().col(AC.warm, 0.6).floors(-5.6, 0, 1.5, 1.8, y, h, 3);
            const PA = K.on(-5.6, 0, 0, 0.75);
            K.col(AC.detail); for (let z = -0.7; z <= 0.71; z += 0.35) { K.pane(PA, z, y, 0.22, 0.31, { arch: true, door: true, mul: [2, 2], fill: z * z < 0.01 ? FC.wood : FC.dark }); for (const f of [0.4, 0.73]) K.pane(PA, z, y + f, 0.17, 0.24, { arch: 0.6, mul: [2, 2] }); }
            K.openings(-5.6, 0, 1.5, 1.8, y, h, { floors: 3, sides: [1, 3], step: 0.34, ww: 0.16, hh: 0.22, mul: [2, 2] }).cornice(-5.6, 0, 1.5, 1.8, y + 0.34, 0.03, 0.04);
            mansard(-5.6, 0, 1.5, 1.8, y + h, AC.glass);
            const ty = y + h, T = 0.55;
            K.coarse().col(AC.warm).box(-5.3, 0, T, T, ty, 1.0);
            K.fine().cornice(-5.3, 0, T, T, ty + 0.94, 0.05, 0.06).cornice(-5.3, 0, T, T, ty + 0.5, 0.03, 0.04);
            for (const s of [0, 1, 2, 3]) {
                const P = K.on(-5.3, 0, s, T / 2), ring = r => Array.from({ length: 14 }, (_, i) => { const q = i / 7 * Math.PI; return P(Math.cos(q) * r, ty + 0.74 + Math.sin(q) * r, 0.008); });
                K.col(AC.detail).fill(FC.marble).plate(ring(0.14), P(0, ty + 0.7, -1)).seg(...P(0, ty + 0.74, 0.012), ...P(0, ty + 0.84, 0.012)).seg(...P(0, ty + 0.74, 0.012), ...P(-0.07, ty + 0.7, 0.012));   // mặt đồng hồ
                K.pane(P, 0, ty + 0.1, 0.2, 0.34, { arch: true, mul: [2, 2] });
            }
            K.coarse().col(AC.green).dome(-5.3, 0, T * 0.55, ty + 1.0, 0.45, 8, 16).col(AC.warm).prism(-5.3, 0, 0.09, ty + 1.42, 0.17, 8).turn(-5.3, 0, [[0.12, ty + 1.59], [0.05, ty + 1.68], [0, ty + 1.9]], 8, { rings: [0], ribs: 4 });
        }
        //  Bể bơi vỏ sò: bản lề phía đất, mép múi phía biển, gân toả từ bản lề.
        let [pu, pv] = loc(...JW_POOL);
        if (!okAt(pu, pv) || pu > -1.6 || pu < -4.5 || Math.abs(pv) > 6) { pu = -2.8; pv = -1.2; }
        if (okAt(pu, pv)) {
            const y = yAt(pu, pv, 2) + 0.05, hu0 = pu - 0.9, R = 1.55, A0 = -1.15, A1 = 1.15, NL = 9;
            const edge = a => { const k = (a - A0) / (A1 - A0) * NL, f = k - Math.floor(k); return R * (0.88 + 0.12 * Math.sin(f * Math.PI)); };
            K.coarse().col(AC.line).fill(FC.stone).face([[hu0 - 0.3, y - 0.012, pv], ...Array.from({ length: 19 }, (_, i) => { const a = A0 + (A1 - A0) * i / 18; return [hu0 + Math.cos(a) * (R + 0.3), y - 0.012, pv + Math.sin(a) * (R + 0.3)]; })], null, 0);
            K.col(AC.water);
            for (let i = 0; i < NL * 4; i++) { const p = q => { const a = A0 + (A1 - A0) * q / (NL * 4), r = edge(a); return [hu0 + Math.cos(a) * r, y, pv + Math.sin(a) * r]; }; K.fill(i % 4 < 2 ? 0x4f9ab8 : 0x468ca9).face([[hu0, y, pv], p(i), p(i + 1 - 1e-6)], null, 0); }
            K.curve(t => { const a = A0 + (A1 - A0) * t, r = edge(a); return [hu0 + Math.cos(a) * r, y, pv + Math.sin(a) * r]; }, NL * 6);
            K.seg(hu0, y, pv, hu0 + Math.cos(A0) * edge(A0), y, pv + Math.sin(A0) * edge(A0)).seg(hu0, y, pv, hu0 + Math.cos(A1) * edge(A1), y, pv + Math.sin(A1) * edge(A1));
            K.fine().col(AC.water, 0.9);
            for (let i = 1; i < NL; i++) { const a = A0 + (A1 - A0) * i / NL; K.seg(hu0 + 0.12 * Math.cos(a), y, pv + 0.12 * Math.sin(a), hu0 + Math.cos(a) * R * 0.88, y, pv + Math.sin(a) * R * 0.88); }
            K.col(AC.detail, 0.7).curve(t => { const a = A0 + (A1 - A0) * t, r = edge(a) + 0.3; return [hu0 + Math.cos(a) * r, y, pv + Math.sin(a) * r]; }, NL * 4);   // sàn đá viền
            for (let i = 0; i < 6; i++) { const a = A0 + (A1 - A0) * (i + 0.5) / 6, r = R + 0.55; K.lounger(hu0 + Math.cos(a) * r, y, pv + Math.sin(a) * r); }
        }
        //  Đình tròn mái vòm xanh có sống gân.
        if (okAt(-2.4, -3.0)) {
            const y = yAt(-2.4, -3.0, 1), r = 0.42;
            K.coarse().col(AC.line).fill(FC.stone).turn(-2.4, -3.0, [[r + 0.14, y - 0.04], [r + 0.14, y + 0.05], [0, y + 0.05]], 16, { rings: [0, 1] }).fill(FC.marble);
            for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; K.pillar(-2.4 + Math.cos(a) * r, -3.0 + Math.sin(a) * r, 0.034, y + 0.05, 0.5); }
            K.turn(-2.4, -3.0, [[r + 0.05, y + 0.55], [r + 0.09, y + 0.63], [0, y + 0.63]], 16, { rings: [0, 1] }).col(AC.green).dome(-2.4, -3.0, r + 0.05, y + 0.63, 0.4, 8, 16).col(AC.warm).turn(-2.4, -3.0, [[0.02, y + 1.02], [0.045, y + 1.08], [0, y + 1.22]], 6, { rings: [1], ribs: 1 });
        }
        //  Rừng dừa dọc bãi, ghế dù sát mép cát.
        K.coarse();
        for (let v = -6.8; v <= 6.8; v += 0.95) {
            const u = -1.3 - 0.45 * ((Math.abs(v * 13) | 0) % 3);
            if (Math.abs(v - pv) < 1.6) continue;                               // chừa khoảng nhìn bể vỏ sò
            if (okAt(u, v)) K.palm(u, yAt(u, v, 0), v, 1.5 + 0.25 * ((Math.abs(v * 7) | 0) % 3), 0.28, 0.8 + v * 0.41);
        }
        K.fine();
        for (let v = -6.2; v <= 6.3; v += 1.4) {
            if (!okAt(-0.55, v)) continue;
            const y = yAt(-0.55, v, 0) + 0.05;
            K.parasol(-0.55, y, v, 0.36, 0.45, v > 0 ? FC.white : 0x5b7f99);
            K.lounger(-0.12, y, v - 0.24).lounger(-0.12, y, v + 0.24);
        }
    }


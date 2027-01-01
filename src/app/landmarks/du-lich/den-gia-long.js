    /*  ĐỀN THỜ VUA GIA LONG (Hàm Ninh, mặt bằng OSM 54×47 m) — theo ảnh: nền đá cao,
        thang đá có đôi rồng vàng làm tay vịn, ba bộ cửa vàng chạm nổi, hai tầng mái cong
        ngói nâu đỏ, cổ lầu ở giữa. +x là mặt tiền, quay ra biển phía đông. */
    function giaLongTemple(K, s) {
        const yaw = dirTo(s.px, s.py, false), f = flatSite(s, yaw, 2.2, 1.7, 2.5), y0 = f.g + 0.02;
        K.frame(f.px - CX, y0, f.py - CZ, yaw).coarse();
        K.col(AC.line).fill(0xb9ae96).slab(-1.7, -1.7, 2.2, 1.7, 0);                                                    // sân đá
        K.micro().col(AC.detail, 0.5); for (let v = -1.5; v < 1.7; v += 0.2) K.seg(0.9, 0.004, v, 2.2, 0.004, v); for (let u = 1.0; u < 2.2; u += 0.2) K.seg(u, 0.004, -1.7, u, 0.004, 1.7);
        K.coarse().col(AC.line).fill(0x857f72).box(-0.35, 0, 2.5, 3.0, 0, 0.42).fine().cornice(-0.35, 0, 2.5, 3.0, 0.36, 0.05, 0.07);   // nền cao
        for (const e of [-1, 0, 1]) { const w = e ? 0.3 : 0.42; K.coarse().col(AC.line).fill(0xa39a84).stairs(0.9, 0.43, 1.6, 0, e * 0.98 - w, e * 0.98 + w, 7); }
        for (const v of [-0.5, 0.5]) {                                                                        // rồng vàng tay vịn
            K.coarse().col(AC.warm).fill(0xc79a35).tube(t => [0.86 + 0.86 * t, 0.62 - 0.46 * t + 0.05 * Math.sin(t * 15), v, 0.035 + 0.02 * Math.sin(t * Math.PI)], 14, 6, { lr: 2, ll: 3 });
            K.rock(1.76, 0.12, v, 0.085, 0.16, v * 3); K.fine().seg(1.78, 0.26, v, 1.9, 0.34, v).seg(1.8, 0.2, v, 1.9, 0.17, v);
        }
        K.coarse().col(AC.warm).fill(0xc99b3c).box(-0.45, 0, 1.75, 2.3, 0.43, 0.72);                             // chính điện vàng
        const P = K.on(-0.45, 0, 0, 0.875);
        for (const [w, ww, h] of [[0, 0.52, 0.56], [-0.78, 0.4, 0.5], [0.78, 0.4, 0.5]]) {
            K.fine().col(AC.warm).pane(P, w, 0.45, ww, h, { door: true, mul: [4, 5], fill: 0x8a5f1f });
            K.micro(); for (let i = 0; i < 4; i++) for (const y of [0.55, 0.72]) K.curve(t => P(w - ww / 2 + ww * (i + 0.5) / 4 + Math.cos(t * 6.283) * ww * 0.07, y + Math.sin(t * 6.283) * 0.05, 0.012), 8);
        }
        K.fine().col(AC.warm).sign(P, -0.4, 0.4, 1.03, 1.14, FC.red, 0.02, 'GIA LONG');
        K.openings(-0.45, 0, 1.75, 2.3, 0.43, 0.72, { sides: [1, 3], step: 0.44, ww: 0.24, hh: 0.4, mul: [3, 4], fill: 0x7a4a26 });
        for (const v of [-1.28, -0.42, 0.42, 1.28]) { K.coarse().col(AC.red).fill(0x9c3a2a).pillar(0.72, v, 0.05, 0.43, 0.74); K.fine().col(AC.warm).curve(t => [0.72 + 0.056 * Math.cos(t * 16), 0.52 + 0.56 * t, v + 0.056 * Math.sin(t * 16)], 18); }
        K.coarse().col(AC.roof).fill(0x8a4a33).curvedRoof(-0.35, 0, 2.55, 3.05, 1.16, 0.42, 0.13);
        K.col(AC.warm).fill(0xc99b3c).box(-0.45, 0, 1.0, 1.35, 1.34, 0.36).openings(-0.45, 0, 1.0, 1.35, 1.36, 0.3, { step: 0.26, ww: 0.15, hh: 0.17, mul: [2, 2] });
        K.coarse().col(AC.roof).fill(0x8a4a33).curvedRoof(-0.45, 0, 1.6, 1.95, 1.7, 0.42, 0.12);
        K.col(AC.warm); K.dragon(-0.45, 2.16, -0.1, 0, -1, 0.42, 0.055); K.dragon(-0.45, 2.16, 0.1, 0, 1, 0.42, 0.055); K.turn(-0.45, 0, [[0.05, 2.14], [0.06, 2.22], [0, 2.32]], 8, { rings: [1] });
        //  Lư hương, cờ hội, cây trong sân.
        K.coarse().col(AC.detail).fill(FC.stone).turn(1.95, 0, [[0.1, 0], [0.06, 0.08], [0.13, 0.18], [0.14, 0.24], [0, 0.24]], 10, { rings: [0, 2, 3] });
        for (const v of [-1.5, 1.5]) for (const u of [1.2, 1.7]) { K.coarse().col(AC.trunk).seg(u, 0, v, u, 1.0, v); K.fine().col(AC.star).fill(v * u > 0 ? 0xb8325a : 0xc79a35).plate([[u, 0.98, v], [u + 0.2, 0.94, v], [u + 0.2, 0.62, v], [u, 0.66, v]]); }
        for (const [u, v] of [[-1.45, -1.5], [-1.45, 1.5], [0.3, 1.62], [0.3, -1.62]]) K.coarse().tree(u, 0, v, 0.75, 0.26);
    }

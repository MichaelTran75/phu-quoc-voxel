    /*  BÃI ÔNG LANG — các vũng cát nhỏ xen gành đá, cây rừng xuống sát biển (đường bờ
        và mảng rừng theo OSM). Theo ảnh: nhà hàng mái lá lớn trên sân đá, kè ngay mép
        gành, dù trắng và ghế dài nhìn ra biển; bungalow nằm rải dưới tán cây. */
    function ongLangBeach(K, s) {
        const S = shoreFrame(K, s.it.lon, s.it.lat, 9), SY = S.SY;
        sandStrip(K, S, -8, -2.4, 0xe8d8b0); sandStrip(K, S, 2.6, 8, 0xe8d8b0);
        for (const [v0, v1, n, k0] of [[-2.7, 2.9, 34, 0], [-8.8, -7.6, 8, 60], [7.6, 8.8, 8, 90]]) for (let i = 0; i < n; i++) {   // gành đá
            const v = v0 + (v1 - v0) * hashOf(i + k0), u = S.U(v) + 0.15 + 1.15 * hashOf(i + k0 + 17), r = 0.24 + 0.26 * hashOf(i + k0 + 31);
            K.coarse().col(AC.line, 0.85).fill(i % 3 ? 0x8a7a68 : 0x75695c).rock(u, SY - 0.12, v, r, 0.2 + r * (1.5 - 0.9 * (u - S.U(v))), i * 3 + k0);
        }
        for (const [v, u] of [[-1.9, 2], [0.4, 2.3], [2.1, 1.9]]) K.fine().col(AC.wake, 0.8).curve(t => [S.U(v) + u + 0.15 * Math.sin(t * 9), SY + 0.02, v - 0.8 + 1.6 * t], 10);
        //  Nhà hàng: sân đá, mái lá bốn phía, cột gỗ.
        const e = Math.min(S.U(-1.6), S.U(0), S.U(1.6)), u0 = e - 1.7, y = Math.max(...[-2.6, -1.3, 0, 0.9].flatMap(a => [-1.9, 0, 1.9].map(b => K.gy(e + a, b)))) + 0.16, g = K.gy(e - 1, 0);
        K.coarse().col(AC.line).fill(FC.stone).box(e - 1.25, 0, 3.7, 4.2, g - 0.05, y - g + 0.05);
        K.micro().col(AC.detail, 0.5); for (let a = -2.9; a < 0.6; a += 0.3) K.seg(e + a, y + 0.004, -2.1, e + a, y + 0.004, 2.1);
        K.coarse().col(AC.trunk).fill(FC.wood); for (const a of [-1.05, 0, 1.05]) for (const b of [-1.5, -0.5, 0.5, 1.5]) K.pillar(u0 + a, b, 0.05, y, 0.72);
        K.box(u0 - 0.7, 0, 0.35, 2.2, y, 0.34).thatch(u0, 0, 2.3, 3.2, y + 0.72, 1.15, 0.28, 0, 1.4);
        K.fine().col(AC.trunk).rail([[e + 0.55, y, -2.05], [e + 0.55, y, 0], [e + 0.55, y, 2.05]], 0.24, 0.12);
        for (const b of [-1.5, -0.5, 0.5, 1.5]) K.parasol(e + 0.02, y, b, 0.34, 0.56, 0xf0e9da).lounger(e + 0.18, y, b - 0.24).lounger(e + 0.18, y, b + 0.24);
        //  Bungalow dưới tán cây.
        const hut = (d, v) => {
            const u = S.U(v) + d, cs = [-0.65, 0.65].flatMap(p => [-0.55, 0.55].map(q => [u + p, v + q]));
            if (cs.concat([[u, v]]).some(p => !S.free(p[0], p[1], 0.55))) return;
            const yb = Math.max(...cs.map(p => K.gy(...p)));
            K.coarse().col(AC.trunk).fill(FC.wood).box(u + 0.1, v, 1.4, 1.1, yb, 0.12).col(AC.line).fill(0xb08d63).box(u - 0.1, v, 0.9, 0.95, yb + 0.12, 0.44);
            const P = K.on(u - 0.1, v, 0, 0.45);
            K.fine().col(AC.detail).pane(P, 0, yb + 0.12, 0.44, 0.34, { door: true, mul: [2, 1], fill: FC.glass });
            K.coarse().thatch(u, v, 1.15, 0.95, yb + 0.56, 0.55, 0.16);
        };
        for (const [d, v] of [[-2.6, -6.6], [-2.8, -4.8], [-2.5, -3.1], [-5.0, -5.6], [-5.2, -2.6], [-2.6, 3.7], [-2.7, 5.4], [-2.5, 7.0], [-5.0, 4.5], [-5.1, 6.4], [-5.4, 1.0]]) hut(d, v);
        for (let i = 0; i < 34; i++) {
            const v = -8.5 + 17 * hashOf(i + 5), d = -1.7 - 5.6 * hashOf(i + 55), u = S.U(v) + d;
            if (!S.free(u, v) || (Math.abs(v) < 2.8 && d > -4)) continue;
            if ([[-2.6, -6.6], [-2.8, -4.8], [-2.5, -3.1], [-5.0, -5.6], [-5.2, -2.6], [-2.6, 3.7], [-2.7, 5.4], [-2.5, 7.0], [-5.0, 4.5], [-5.1, 6.4], [-5.4, 1.0]].some(([a, b]) => Math.abs(d - a) < 1.05 && Math.abs(v - b) < 0.95)) continue;
            i % 4 ? K.fine().tree(u, K.gy(u, v), v, 1.3 + 0.5 * hashOf(i), 0.42 + 0.12 * hashOf(i + 8)) : K.coarse().palm(u, K.gy(u, v), v, 1.6, 0.25, hashOf(i) * 6.28);
        }
        //  Vùng lặn ống thở ngoài gành (điểm "Snorkeling spot" của OSM).
        S.float(S.U(4.4) + 2.4, 4.4, 1.2, 1, KAYAK(0xd0a53c)); S.float(S.U(-5) + 3.6, -5, 1.5, 0.95, MODEL.speed);
        for (const [d, v] of [[2.9, -0.6], [3.3, 0.5], [2.8, 1.2]]) { const u = S.U(v) + d; if (!S.land(u, v)) K.fine().col(AC.warm).block(u, v, 0.16, 0.12, SY, 0.08).seg(u, SY + 0.05, v + 0.05, u, SY + 0.24, v + 0.05); }
    }

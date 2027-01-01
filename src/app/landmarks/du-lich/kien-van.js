    /*  PHẾ TÍCH NHÀ THỜ KIẾN VĂN — bắc khu di tích Nhà tù Phú Quốc. Nền 32×11 m trục
        đông–tây, hậu cung nhô về phía đông, lối vào từ đường phía tây: theo OSM. Tư liệu
        ghi chỉ còn cột xi măng, phần móng và vài mảnh tường; số cột và độ cao từng cột
        còn lại là vẽ phỏng theo. */
    function kienVanRuins(K, s) {
        const yaw = Math.PI, HL = 2.3, HW = 0.95, Z = 0.76;                      // Z: tỉ lệ thu cho vừa thềm đất bằng cạnh đường
        const o = flatSite(s, yaw, (HL + 0.75) * Z, (HW + 0.3) * Z, 6);
        K.frame(o.px - CX, 0, o.py - CZ, yaw, Z);
        let g = 0; for (let u = -HL - 0.6; u <= HL + 0.3; u += 0.3) for (let v = -HW - 0.1; v <= HW + 0.11; v += 0.3) g = Math.max(g, K.gy(u, v));
        const lo = Math.min(K.gy(-HL, 0), K.gy(HL, 0), K.gy(HL, HW), K.gy(HL, -HW)), y = g + 0.2;
        //  Móng đá hai cấp, hậu cung nửa bát giác.
        for (const [q, yb, h] of [[[[HL + 0.14, -HW - 0.14], [HL + 0.14, HW + 0.14], [-HL - 0.1, HW + 0.14], [-HL - 0.1, -HW - 0.14]], lo - 0.02, g - lo + 0.1], [[[HL, -HW], [HL, HW], [-HL, HW], [-HL, -HW]], g + 0.06, 0.14], [[[-HL + 0.02, -0.6], [-HL + 0.02, 0.6], [-HL - 0.4, 0.34], [-HL - 0.4, -0.34]], lo - 0.02, y - lo + 0.02]]) K.coarse().col(AC.line).fill(0x9a9283).extrude(q, yb, h);
        K.fine().col(AC.detail, 0.6);                                             // vết nứt, gạch nền còn sót
        for (const [a, b, c, d] of [[2.1, -0.6, 1.2, -0.1], [1.2, -0.1, 0.9, 0.5], [0.2, 0.8, -0.5, 0.2], [-0.5, 0.2, -1.4, 0.3], [-0.5, 0.2, -0.7, -0.7]]) K.seg(a, y + 0.004, b, c, y + 0.004, d);
        K.micro(); for (let i = 0; i < 9; i++) { const u = -2 + i * 0.22; K.seg(u, y + 0.004, -0.45, u, y + 0.004, 0.45); }
        for (let i = 0; i < 5; i++) K.seg(-2, y + 0.004, -0.45 + i * 0.225, -0.24, y + 0.004, -0.45 + i * 0.225);
        K.coarse().col(AC.line).fill(FC.stone).stairs(HL + 0.7, g, HL + 0.14, y, -0.5, 0.5, 3);
        //  Hai hàng cột: gãy cao thấp khác nhau, chân cột vuông, thép chờ trên đầu gãy.
        const HT = [[1.55, 1.2, 0.42, 1.4, 0.95, 1.5], [1.35, 0.6, 1.45, 0.25, 1.15, 1.55]];
        for (const r of [0, 1]) for (let i = 0; i < 6; i++) {
            const u = HL - 0.2 - i * (2 * HL - 0.4) / 5, v = (r ? 1 : -1) * (HW - 0.16), h = HT[r][i], a = 0.085, t = 0.1 * hashOf(i + r * 7);
            K.coarse().col(AC.line).fill(0xa69e8e).box(u, v, 0.28, 0.28, y, 0.1);
            const T = [[u - a, y + h - t, v - a], [u + a, y + h, v - a], [u + a, y + h - t * 0.4, v + a], [u - a, y + h - t * 1.4, v + a]], B = T.map(p => [p[0], y + 0.1, p[2]]);
            K.fill(0xb5ad9c).face(T, [u, y, v]).poly(T, true).cast(T); for (let k = 0; k < 4; k++) K.face([B[k], B[(k + 1) % 4], T[(k + 1) % 4], T[k]], [u, y + h / 2, v]).seg(...B[k], ...T[k]);
            K.fine().col(AC.trunk, 0.8); for (const [p, q] of [[-0.04, -0.03], [0.05, 0.02]]) K.seg(u + p, y + h - t, v + q, u + p * 1.6, y + h + 0.12, v + q);
            if (h > 1) { K.micro().col(AC.leaf, 0.8).curve(w => [u + a * 1.05, y + 0.1 + h * 0.6 * w, v + 0.05 * Math.sin(w * 9)], 8); }
        }
        //  Vài mảnh tường: đỉnh răng cưa. Góc hậu cung còn cao nhất.
        const wall = (a, b, H) => {
            const n = H.length - 1, L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L * 0.05, nz = (b[0] - a[0]) / L * 0.05, P = (i, sd, yy) => [a[0] + (b[0] - a[0]) * i / n + nx * sd, yy, a[1] + (b[1] - a[1]) * i / n + nz * sd];
            K.coarse().col(AC.line).fill(0xbdb29a);
            for (let i = 0; i < n; i++) {
                const c = P(i + 0.5, 0, y); for (const sd of [-1, 1]) K.face([P(i, sd, y), P(i + 1, sd, y), P(i + 1, sd, y + H[i + 1]), P(i, sd, y + H[i])], c).seg(...P(i, sd, y + H[i]), ...P(i + 1, sd, y + H[i + 1]));
                K.face([P(i, -1, y + H[i]), P(i + 1, -1, y + H[i + 1]), P(i + 1, 1, y + H[i + 1]), P(i, 1, y + H[i])], [c[0], y - 1, c[2]], 0);
            }
            for (const i of [0, n]) K.face([P(i, -1, y), P(i, 1, y), P(i, 1, y + H[i]), P(i, -1, y + H[i])], P(n / 2, 0, y)).seg(...P(i, -1, y), ...P(i, -1, y + H[i])).seg(...P(i, 1, y), ...P(i, 1, y + H[i]));
            K.micro().col(AC.detail, 0.5); for (const sd of [-1.05, 1.05]) for (let q = 0.12; q < 0.9; q += 0.12) for (let i = 0; i < n; i++) if (Math.min(H[i], H[i + 1]) > q) K.seg(...P(i, sd, y + q), ...P(i + 1, sd, y + q));
        };
        wall([-HL, -HW], [-HL, -0.55], [1.3, 1.05, 0.9]); wall([-HL, 0.55], [-HL, HW], [0.5, 0.8, 1.2]);
        wall([-HL, HW], [-HL + 0.85, HW], [1.2, 0.9, 0.95, 0.35]); wall([-HL, -HW], [-HL + 0.7, -HW], [1.3, 0.8, 0.3]);
        wall([HL, -HW], [HL, -0.5], [0.9, 0.55, 0.2]); wall([HL - 0.8, HW], [HL - 1.7, HW], [0.2, 0.45, 0.3, 0.15]);
        K.coarse().col(AC.line).fill(FC.stone).box(-HL - 0.02, 0, 0.26, 0.62, y, 0.3);   // bệ thờ
        for (let i = 0; i < 11; i++) { const u = -2 + 4.2 * hashOf(i + 2), v = -0.65 + 1.3 * hashOf(i + 21); K.fine().col(AC.line, 0.8).fill(0xa69e8e).rock(u, y - 0.03, v, 0.07 + 0.06 * hashOf(i), 0.13, i); }
        for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283, u = Math.cos(a) * (HL + 0.55), v = Math.sin(a) * (HW + 0.5), q = K.gy(u, v); K.fine().col(AC.leaf, 0.9); for (const w of [-0.08, 0, 0.08]) K.seg(u, q, v, u + w, q + 0.2, v + w * 0.4); }
        for (const [u, v] of [[-3.4, 1.6], [-3.6, -1.4], [-1.2, 2.3], [0.9, 2.5], [-1.6, -2.4], [0.5, -2.6], [-4.6, 0.2]]) { const [x, z] = localPx(o, yaw, u * Z, v * Z); if (isLand(x, z) && !roadHit(x, z, 0.4)) K.fine().tree(u, K.gy(u, v), v, 1.5 + 0.4 * hashOf(u + 9), 0.5); }
        const gs = K.gy(HL + 0.75, -1.0);
        K.coarse().col(AC.trunk).fill(FC.wood); for (const v of [-1.55, -0.75]) K.box(HL + 0.75, v, 0.05, 0.05, gs, 0.62);
        K.fine().col(AC.warm).sign(K.on(HL + 0.75, -1.15, 0, 0.03), -0.42, 0.42, gs + 0.32, gs + 0.6, 0x4a4035, 0.01, 'KIẾN VĂN');
    }

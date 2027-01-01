    /*  QUẢNG TRƯỜNG HỒ CHÍ MINH, Dương Đông — theo ảnh: tượng đồng đứng trên bệ đá sẫm,
        phía sau là bức phù điêu dài bằng đá sáng tạo dáng dãy núi; sân lát rộng, bồn cỏ
        hai bên, hàng cột cờ. +x là hướng tượng nhìn, quay ra đường gần nhất. */
    function hoChiMinhSquare(K, s) {
        const r = roadNear(s.px, s.py), yaw = Math.atan2(r.fy - s.py, r.fx - s.px);
        const pts = []; for (let u = -2.2; u <= 2.4; u += 0.5) for (let v = -2.6; v <= 2.6; v += 0.5) pts.push([u, v]);
        const c = clearSite(s, yaw, pts, 3, 0.15), g = footY(c.px, c.py, 3);
        K.frame(c.px - CX, g + 0.03, c.py - CZ, yaw).coarse();
        K.col(AC.line).fill(0xcdc3ad).slab(-2.2, -2.6, 2.4, 2.6, 0);
        K.micro().col(AC.detail, 0.5); for (let u = -2.0; u < 2.4; u += 0.2) K.seg(u, 0.003, -2.6, u, 0.003, 2.6); for (let v = -2.4; v < 2.6; v += 0.2) K.seg(-2.2, 0.003, v, 2.4, 0.003, v);
        K.fine().col(AC.red, 0.8).fill(0xa8705a).slab(-0.6, -0.42, 2.4, 0.42, 0.008);                                   // lối giữa
        //  Bậc và bệ tượng.
        for (let i = 0; i < 3; i++) K.coarse().col(AC.line).fill(0xd8d0bd).box(-1.25, 0, 1.7 - i * 0.22, 3.4 - i * 0.3, i * 0.055, 0.055);
        K.fill(0x4b4642).box(-1.1, 0, 0.5, 0.5, 0.165, 0.1).box(-1.1, 0, 0.38, 0.38, 0.265, 0.42).fine().cornice(-1.1, 0, 0.38, 0.38, 0.66, 0.03, 0.04);
        K.pane(K.on(-1.1, 0, 0, 0.19), 0, 0.4, 0.22, 0.14, { door: true, mul: [1, 1], fill: 0xb98a45 });
        //  Tượng đứng: chân, áo dài tới gối, tay phải đặt lên ngực, tay trái buông.
        const Y = 0.7, H = 1.15, B = 0x6d5136, tx = -1.1;
        K.coarse().col(AC.trunk).fill(B);
        for (const e of [-0.055, 0.055]) K.turn(tx, e, [[0.06, Y], [0.05, Y + H * 0.3], [0.055, Y + H * 0.42]], 8, { rings: [0], ribs: 3 });
        K.turn(tx, 0, [[0.135, Y + H * 0.3], [0.125, Y + H * 0.5], [0.14, Y + H * 0.7], [0.12, Y + H * 0.8], [0.045, Y + H * 0.845], [0.045, Y + H * 0.87]], 12, { sx: 0.72, rings: [0, 3], ribs: 6 });
        K.turn(tx, 0, [[0.03, Y + H * 0.86], [0.062, Y + H * 0.91], [0.06, Y + H * 0.96], [0.035, Y + H * 0.995], [0, Y + H]], 10, { sx: 1.05, rings: [1], ribs: 3 });
        const arm = P => { for (let i = 1; i < P.length; i++) K.tube(t => [0, 1, 2].map(k => P[i - 1][k] + (P[i][k] - P[i - 1][k]) * t).concat(0.034), 1, 6, { lr: 1, ll: 2 }); };
        arm([[tx, Y + H * 0.78, 0.13], [tx + 0.02, Y + H * 0.6, 0.19], [tx + 0.11, Y + H * 0.67, 0.05]]);
        arm([[tx, Y + H * 0.78, -0.13], [tx + 0.01, Y + H * 0.6, -0.17], [tx + 0.03, Y + H * 0.45, -0.16]]);
        K.fine().seg(tx + 0.095, Y + H * 0.35, 0, tx + 0.1, Y + H * 0.78, 0);
        //  Phù điêu dáng núi: hai lớp lệch nhau, đường khắc theo dáng núi.
        const ridge = z => 0.52 + 0.34 * Math.exp(-Math.pow(z / 0.7, 2)) + 0.16 * Math.exp(-Math.pow((z - 1.35) / 0.35, 2)) + 0.13 * Math.exp(-Math.pow((z + 1.4) / 0.4, 2)) + 0.05 * Math.sin(z * 9);
        for (const [x, k, w, f] of [[-1.95, 1, 2.2, 0xd8cbb0], [-1.78, 0.72, 1.9, 0xc8b998]]) {
            const N = 26, z = i => -w + 2 * w * i / N, d = 0.09;
            K.coarse().col(AC.line).fill(f);
            for (let i = 0; i < N; i++) {
                const a = z(i), b = z(i + 1), ya = ridge(a + (k < 1 ? 0.5 : 0)) * k, yb = ridge(b + (k < 1 ? 0.5 : 0)) * k;
                for (const e of [0, d]) K.face([[x + e, 0, a], [x + e, 0, b], [x + e, yb, b], [x + e, ya, a]], [x + d / 2, 0.3, 0], 0.15).seg(x + e, ya, a, x + e, yb, b);
                K.face([[x, ya, a], [x + d, ya, a], [x + d, yb, b], [x, yb, b]], [x, -1, a], 0);
                K.keep(() => { K.fine().col(AC.trunk, 0.65); for (const q of [0.35, 0.6, 0.82]) K.seg(x + d + 0.004, ya * q, a, x + d + 0.004, yb * q, b); });
            }
            for (const e of [-w, w]) { const h = ridge(e + (k < 1 ? 0.5 : 0)) * k; K.plate([[x, 0, e], [x + d, 0, e], [x + d, h, e], [x, h, e]], [x, 0.3, 0]); }
            K.cast([[x, 0, -w], [x, 0, w], [x, 0.85 * k, 0]]);
        }
        //  Bồn cỏ, cột cờ, đèn, người đi dạo.
        for (const e of [-1, 1]) {
            K.fine().col(AC.leaf).fill(0x86a953).slab(-0.2, e * 0.75, 1.9, e * 2.2, 0.03);
            for (let i = 0; i < 4; i++) K.coarse().tree(0.05 + i * 0.58, 0.03, e * 2.0, 0.5, 0.18);
            for (let i = 0; i < 4; i++) { const u = -0.45 + i * 0.16, v = e * (0.85 + i * 0.28); K.coarse().col(AC.line).seg(u, 0, v, u, 1.05, v); K.fine().col(AC.red).fill(FC.red).plate([[u, 1.04, v], [u + 0.26, 1.02, v], [u + 0.26, 0.86, v], [u, 0.88, v]]); }
            for (let i = 0; i < 4; i++) { const u = 0.3 + i * 0.6; K.fine().col(AC.detail).seg(u, 0, e * 0.56, u, 0.42, e * 0.56).col(AC.warm).fill(0xf2e2b4).turn(u, e * 0.56, [[0.03, 0.42], [0.03, 0.48], [0, 0.5]], 6, { rings: [0] }); }
        }
        for (const [u, v] of [[0.6, 0.1], [1.2, -0.2], [1.7, 0.25], [2.1, -1.2], [-0.2, 0.3]]) K.person(u, 0.01, v, 0.13, u > 1 ? AC.blue : AC.red);
    }

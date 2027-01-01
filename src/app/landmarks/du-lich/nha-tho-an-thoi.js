    /*  NHÀ THỜ AN THỚI. Theo ảnh: mái trắng như cánh buồm, bốn mặt võng vút từ diềm
        thấp lên một đỉnh nhọn có thánh giá đỏ; mũi mái chìa ra trước như mũi thuyền;
        dưới mái là tường gạch thông gió trắng và hàng cửa nhọn; bậc tam cấp rộng trải
        thảm đỏ; ô chớp đỏ gần đỉnh. Mặt bằng OSM là hình vuông xoay chéo cỡ 43×48 m,
        nên cửa đặt ở góc nam, phía có đường (suy từ mặt bằng, chưa đối chiếu tại chỗ). */
    function anThoiChurch(K, s) {
        const yaw = 1.72, o = clearSite(s, yaw, [[2.9, 0], [2.9, 1.2], [2.9, -1.2], [0, 2.4], [0, -2.4], [-2.3, 0]], 4);
        K.frame(o.px - CX, 0, o.py - CZ, yaw);
        const g = K.gy(0, 0) + 0.02, y0 = g + 0.2;
        K.fine().col(AC.detail, 0.7).fill(0x9d968a).slab(-2.6, -2.6, 2.9, 2.6, g);
        K.micro().col(AC.detail, 0.4); for (let i = 1; i < 14; i++) K.seg(1.75, g + 0.003, -2.6 + i * 0.371, 2.9, g + 0.003, -2.6 + i * 0.371);
        //  Nền và tường: mặt trước phẳng, các mặt bên chạy xiên về góc sau.
        const W = [[0.95, -0.85], [0.95, 0.85], [-0.1, 1.68], [-1.6, 0.28], [-1.6, -0.28], [-0.1, -1.68]];
        K.coarse().col(AC.line).fill(FC.stone).extrude(W.map(([a, b]) => [a * 1.09, b * 1.06]), g, 0.2);
        const PK = [-0.55, g + 3.35, 0], C = [[2.1, g + 1.2, 0], [-0.1, g + 0.86, 2.02], [-1.95, g + 0.8, 0], [-0.1, g + 0.86, -2.02]];
        const gg = t => 0.32 * t + 0.68 * t * t;
        const R = i => (a, t) => { const A = C[i], B = C[(i + 1) % 4], ex = A[0] + (B[0] - A[0]) * a, ez = A[2] + (B[2] - A[2]) * a, ey = A[1] + (B[1] - A[1]) * a - 0.1 * Math.sin(a * Math.PI); return [ex + (PK[0] - ex) * t, ey + (PK[1] - ey) * gg(t), ez + (PK[2] - ez) * t]; };
        const wall = (a, b, ya, yb) => { K.face([[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], yb, b[1]], [a[0], ya, a[1]]], [0, y0, 0]).seg(a[0], y0, a[1], a[0], ya, a[1]).seg(b[0], y0, b[1], b[0], yb, b[1]).seg(a[0], ya, a[1], b[0], yb, b[1]); };
        K.coarse().col(AC.detail).fill(0xd3cbb8);
        for (let i = 1; i < 6; i++) wall(W[i], W[(i + 1) % 6], g + 1.0, g + 1.0);
        //  Mặt tiền: tường năm cạnh lên tới nóc, gạch thông gió ở trên, cửa nhọn ở dưới.
        const PF = K.on(0, 0, 0, 0.95), top = 1.56;
        const FW = [PF(-0.85, y0, 0), PF(0.85, y0, 0), PF(0.85, g + 0.92, 0), PF(0, g + top, 0), PF(-0.85, g + 0.92, 0)];
        K.face(FW, [0, y0, 0]).poly(FW, true);
        K.keep(() => {
            K.fine().fill(0x8d8778).face([PF(-0.76, g + 0.84, 0.006), PF(0.76, g + 0.84, 0.006), PF(0.76, g + 0.94, 0.006), PF(0, g + 1.48, 0.006), PF(-0.76, g + 0.94, 0.006)], [0, g + 1, 0], 0);
            for (let i = 0; i <= 20; i++) { const v = -0.76 + 0.076 * i, h = g + 0.94 + 0.54 * (1 - Math.abs(v) / 0.76); (i % 5 ? K.micro() : K.fine()).seg(...PF(v, g + 0.84, 0.012), ...PF(v, h, 0.012)); }
            for (let j = 0; j < 8; j++) { const y = g + 0.84 + 0.08 * j, c = y < g + 0.94 ? 0.76 : 0.76 * (1 - (y - g - 0.94) / 0.54); if (c > 0) K.micro().seg(...PF(-c, y, 0.012), ...PF(c, y, 0.012)); }
            K.col(AC.blue).fill(0x3f78b5).face(Array.from({ length: 14 }, (_, i) => PF(0.1 * Math.cos(i * 0.4488), g + 1.2 + 0.1 * Math.sin(i * 0.4488), 0.02)), [0, g + 1.2, 0], 0).fine().curve(t => PF(0.1 * Math.cos(t * 6.2832), g + 1.2 + 0.1 * Math.sin(t * 6.2832), 0.022), 14);
        });
        K.fine().col(AC.detail); for (const v of [-0.66, -0.33, 0, 0.33, 0.66]) K.lancet(PF, v, y0, 0.25, v ? 0.5 : 0.58, { trim: 0.2, mul: 2, rows: 3 });
        //  Cửa sổ nhọn và ô gạch thông gió ở các mặt bên.
        for (const [i, j] of [[1, 2], [2, 3], [4, 5], [5, 0]]) {
            const a = W[i], b = W[j], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / L, nz = -(b[0] - a[0]) / L, sg = (nx * (a[0] + b[0]) + nz * (a[1] + b[1])) > 0 ? 1 : -1, n = Math.round(L / 0.34);
            for (let k = 0; k < n; k++) { const f = (k + 0.5) / n, cx = a[0] + (b[0] - a[0]) * f, cz = a[1] + (b[1] - a[1]) * f, P = (w, y, e) => [cx + (b[0] - a[0]) / L * w + nx * sg * e, y, cz + (b[1] - a[1]) / L * w + nz * sg * e]; K.lancet(P, 0, y0 + 0.14, 0.17, 0.44, { trim: 0.18, fill: 0x46606c }); }
        }
        //  Mái buồm: bốn mặt võng, sống nổi, khe gió, ô chớp đỏ.
        K.coarse().col(AC.detail).fill(0xe9e5da);
        for (let i = 0; i < 4; i++) {
            K.surf(R(i), 6, 8, 6, 8, [-0.4, g, 0]);
            K.keep(() => { K.fill(0x8f897c); for (let k = 0; k < 6; k++) { const p = R(i)(k / 6, 0), q = R(i)((k + 1) / 6, 0); K.face([p, q, [q[0], q[1] - 0.06, q[2]], [p[0], p[1] - 0.06, p[2]]], [0, g, 0], 0); K.fine().seg(p[0], p[1] - 0.06, p[2], q[0], q[1] - 0.06, q[2]); } });
            K.keep(() => {
                K.micro(); for (const t of [0.14, 0.28, 0.42, 0.56, 0.7]) K.curve(a => { const p = R(i)(a, t); return [p[0], p[1] + 0.008, p[2]]; }, 6);
                K.fine().col(0x6f6a60); for (const [t, n] of [[0.2, 6], [0.36, 5], [0.52, 3]]) for (let k = 0; k < n; k++) { const a = (k + 0.5) / n, p = R(i)(a - 0.05, t), q = R(i)(a + 0.02, t + 0.06); K.seg(p[0], p[1] + 0.012, p[2], q[0], q[1] + 0.012, q[2]); }
            });
        }
        const F0 = R(3), sh = (a, t) => { const p = F0(a, t); return [p[0] + 0.02, p[1] + 0.02, p[2] - 0.015]; };
        K.coarse().col(AC.red).fill(FC.red).plate([sh(0.93, 0.6), sh(0.6, 0.6), sh(0.6, 0.7), sh(0.93, 0.7)], [-0.6, g, 0]);
        K.micro(); for (const t of [0.62, 0.64, 0.66, 0.68]) K.seg(...sh(0.93, t), ...sh(0.6, t));
        K.coarse().col(AC.red).seg(PK[0], PK[1], 0, PK[0], PK[1] + 0.42, 0).seg(PK[0], PK[1] + 0.29, -0.12, PK[0], PK[1] + 0.29, 0.12);
        K.fill(FC.red).box(PK[0], 0, 0.03, 0.035, PK[1] - 0.04, 0.46).box(PK[0], 0, 0.03, 0.26, PK[1] + 0.27, 0.035);
        //  Cột xiên đỡ mũi mái, bậc tam cấp, thảm đỏ.
        for (const e of [-1, 1]) K.coarse().col(AC.detail).fill(0xe0d9c8).tube(t => [1.62 - 0.5 * t, g + 0.02 + 0.95 * t, e * (0.93 - 0.3 * t), 0.045, 0.045], 2, 6, { lr: 2, ll: 3, side: [0, 0, 1] });
        K.fine().col(AC.detail).fill(0xa8a090).stairs(1.03, y0, 1.75, g, -0.86, 0.86, 6);
        K.col(AC.red).fill(0x9e4334); for (let i = 0; i < 6; i++) { const x = 1.03 + 0.12 * i, y = y0 - (i + 1) * (0.2 / 6) + 0.004; K.plate([[x, y, -0.2], [x + 0.12, y, -0.2], [x + 0.12, y, 0.2], [x, y, 0.2]]); }
        K.slab(1.75, -0.2, 2.8, 0.2, g + 0.006);
        //  Tượng Đức Mẹ và cây quanh sân.
        K.coarse().col(AC.detail).fill(FC.stone).box(2.2, 1.55, 0.3, 0.3, g, 0.2); K.fill(FC.marble).statue(2.2, 1.55, g + 0.2, 0.5);
        for (const [x, z, h] of [[2.6, -2.1, 0.8], [1.5, -2.3, 0.7], [-1.6, 2.1, 0.8], [-2.3, 1.2, 0.65], [-1.7, -2.0, 0.75], [-2.3, -1.1, 0.7]]) K.coarse().tree(x, g, z, h, h * 0.36);
        for (const z of [-1.4, 2.25]) K.palm(2.5, g, z, 1.3, 0.1, z);
        for (const z of [-0.9, -0.62, 0.62, 0.9]) K.fine().bonsai(1.95, g, z, 0.06, 0.24);
    }


    /*  TRẠM BIẾN ÁP 110 kV — hai trạm cấp điện cho cả đảo, nối với lưới quốc gia
        bằng cáp ngầm xuyên biển Hà Tiên – Phú Quốc (đóng điện 02/2014). Theo ảnh công
        trường và OSM (hàng rào, máy biến áp, cột): máy biến áp thân hộp có cánh tản
        nhiệt, bầu dầu nằm, sứ xiên; dàn cột thép thanh cái; dao cách ly trên trụ đỡ;
        nhà điều khiển; cột đường dây 110 kV hai mạch. Vị trí thiết bị là phỏng dựng. */
    function substation(K, s, nT, yaw) {
        const o = clearSite(s, yaw, [[2.3, 2.1], [2.3, -2.1], [-2.3, 2.1], [-2.3, -2.1], [0, 2.1], [0, -2.1], [4.6, 1.2]], 4);
        K.frame(o.px - CX, 0, o.py - CZ, yaw);
        const g = Math.max(K.gy(0, 0), K.gy(2, 2), K.gy(-2, -2), K.gy(2, -2), K.gy(-2, 2)) + 0.02;
        //  Thanh giàn vuông từ A tới B, bề w: bốn thanh cánh + chéo zíc zắc.
        const truss = (A, B, w0, w1, n) => {
            const L = [0, 1, 2].map(i => B[i] - A[i]), up = Math.abs(L[1]) > Math.abs(L[0]) + Math.abs(L[2]);
            const P = (t, i) => { const w = (w0 + (w1 - w0) * t) / 2, a = [w, w, -w, -w][i], b = [w, -w, -w, w][i]; return [A[0] + L[0] * t + (up ? a : Math.abs(L[0]) > Math.abs(L[2]) ? 0 : a), A[1] + L[1] * t + (up ? 0 : b), A[2] + L[2] * t + (up ? b : Math.abs(L[0]) > Math.abs(L[2]) ? a : 0)]; };
            K.fine(); for (let i = 0; i < 4; i++) K.seg(...P(0, i), ...P(1, i));
            for (let j = 0; j < n; j++) for (let i = 0; i < 4; i++) { K.fine().seg(...P(j / n, j % 2 ? i : (i + 1) % 4), ...P((j + 1) / n, j % 2 ? (i + 1) % 4 : i)); K.micro().seg(...P(j / n, i), ...P(j / n, (i + 1) % 4)); }
        };
        const sag = (A, B, d) => K.curve(t => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t - d * 4 * t * (1 - t), A[2] + (B[2] - A[2]) * t], 10);
        const insul = (x, y, z, h) => K.keep(() => { K.col(AC.star).fill(0x7a4030).turn(x, z, [[0.028, y], [0.036, y + h * 0.2], [0.022, y + h * 0.3], [0.034, y + h * 0.5], [0.02, y + h * 0.6], [0.03, y + h * 0.8], [0.012, y + h], [0, y + h]], 7, { rings: [1, 3, 5] }); });
        //  Nền đá dăm, đường nội bộ, hàng rào.
        K.coarse().col(AC.detail, 0.8).fill(0x9a968a).slab(-2.25, -2.05, 2.25, 2.05, g);
        K.fine().fill(0x77756e).slab(-2.25, -0.95, 1.55, -0.55, g + 0.008).slab(-1.5, -0.55, -1.1, 2.05, g + 0.008);
        const F = [[-2.25, g, -0.95], [-2.25, g, -2.05], [2.25, g, -2.05], [2.25, g, 2.05], [-2.25, g, 2.05], [-2.25, g, -0.55]];
        K.col(AC.detail).fill(0xb9ae98);
        for (let i = 1; i < F.length; i++) K.face([F[i - 1], F[i], [F[i][0], g + 0.09, F[i][2]], [F[i - 1][0], g + 0.09, F[i - 1][2]]], [0, g, 0], 0);
        K.rail(F.map(p => [p[0], g + 0.09, p[2]]), 0.15, 0.09);
        for (const z of [-0.98, -0.52]) K.coarse().box(-2.25, z, 0.09, 0.09, g, 0.32);
        //  Nhà điều khiển mái tôn xanh.
        K.coarse().col(AC.line).fill(FC.white).box(-1.95 + 0.12, 0.9, 0.5, 1.7, g, 0.4);
        K.fine().col(AC.detail).openings(-1.83, 0.9, 0.5, 1.7, g, 0.4, { sides: [0, 2], step: 0.3, mul: [2, 1] }).pane(K.on(-1.83, 0.9, 0, 0.25), 0, g, 0.16, 0.3, { door: true, mul: [2, 1] });
        K.coarse().col(AC.blue).fill(0x3f6f94); K.frame(o.px - CX, 0, o.py - CZ, yaw + Math.PI / 2); K.gable(0.9, 1.83, 1.7, 0.5, g + 0.4, 0.15, 0.07); K.frame(o.px - CX, 0, o.py - CZ, yaw);
        K.fine().col(AC.warm).sign(K.on(-1.83, 0.9, 0, 0.25), 0.2, 0.8, g + 0.27, g + 0.38, FC.blue, 0.012, 'EVN');
        //  Máy biến áp.
        for (let i = 0; i < nT; i++) {
            const x = -0.55, z = (i - (nT - 1) / 2) * 1.05 + 0.65, y = g + 0.08;
            K.coarse().col(AC.detail).fill(0x8b877c).box(x, z, 0.95, 0.72, g, 0.08);
            K.col(AC.detail).fill(0x9aa39a).box(x, z, 0.5, 0.34, y, 0.4);
            K.fine().rect(x - 0.26, z - 0.18, x + 0.26, z + 0.18, y + 0.36);
            for (const e of [-1, 1]) for (let k = 0; k < 7; k++) K.fine().fill(0x7f887f).box(x - 0.21 + 0.07 * k, z + e * 0.235, 0.028, 0.11, y + 0.05, 0.28);
            K.coarse().fill(0xa7afa5).tube(t => [x - 0.24, y + 0.56, z - 0.2 + 0.4 * t, 0.075, 0.075], 4, 10, { lr: 4, ll: 5 });
            K.fine().seg(x - 0.24, y + 0.4, z - 0.12, x - 0.24, y + 0.5, z - 0.12).seg(x - 0.24, y + 0.4, z + 0.12, x - 0.24, y + 0.5, z + 0.12);
            for (const d of [-0.12, 0, 0.12]) { insul(x + 0.15, y + 0.4, z + d, 0.3); insul(x - 0.05, y + 0.4, z + d, 0.16); }
            //  Tường ngăn cháy giữa hai máy.
            if (i) K.coarse().col(AC.line).fill(0xada38e).box(x, z - 0.525, 1.0, 0.05, g, 0.66);
        }
        //  Hai dàn thanh cái ngang sân, sứ treo, dây; trụ đỡ dao cách ly.
        const PX = [0.45, 1.65], PZ = [-0.35, 0.65, 1.65], yB = g + 1.15;
        K.col(AC.wake);
        for (const x of PX) {
            for (const z of PZ) truss([x, g, z], [x, yB + 0.05, z], 0.15, 0.08, 8);
            for (let i = 1; i < PZ.length; i++) truss([x, yB, PZ[i - 1]], [x, yB, PZ[i]], 0.09, 0.09, 8);
        }
        const wires = [-0.15, 0.15, 0.45, 0.85, 1.15, 1.45];
        for (const z of wires) {
            for (const x of PX) insul(x, yB - 0.2, z, 0.15);
            K.fine().col(AC.wake); sag([PX[0], yB - 0.2, z], [PX[1], yB - 0.2, z], 0.05);
            for (const x of [0.8, 1.3]) {
                K.coarse().col(AC.detail).fill(FC.stone).box(x, z, 0.05, 0.05, g, 0.32); insul(x, g + 0.32, z, 0.2);
                K.fine().col(AC.wake).seg(x, g + 0.52, z, x, yB - 0.24, z);
            }
            K.seg(0.8, g + 0.52, z, 1.3, g + 0.52, z);
        }
        for (let i = 0; i < nT; i++) for (const d of [-0.12, 0, 0.12]) K.fine().col(AC.wake).curve(t => [-0.4 + 0.85 * t, g + 0.78 + (0.17) * t - 0.1 * Math.sin(t * Math.PI), (i - (nT - 1) / 2) * 1.05 + 0.65 + d * (1 + t)], 8);
        //  Cột thu lôi.
        for (const [x, z] of [[2.05, -1.8], [-2.0, -1.75]]) K.coarse().col(AC.detail).turn(x, z, [[0.045, g], [0.02, g + 1.5], [0.006, g + 1.95], [0, g + 1.96]], 6, { rings: [0, 1], ribs: 2 });
        //  Đường dây 110 kV hai mạch rời trạm: cột tháp ba tầng xà.
        const tower = (x, z, y) => {
            K.col(AC.wake).coarse(); const h = 2.7;
            truss([x, y, z], [x, y + h * 0.62, z], 0.52, 0.17, 7); truss([x, y + h * 0.62, z], [x, y + h, z], 0.17, 0.05, 6);
            for (const [q, w] of [[0.62, 0.52], [0.75, 0.46], [0.88, 0.38]]) for (const e of [-1, 1]) { K.coarse().seg(x - 0.07, y + h * q, z, x, y + h * q + 0.02, z + e * w).seg(x + 0.07, y + h * q, z, x, y + h * q + 0.02, z + e * w).fine().seg(x, y + h * q + 0.16, z, x, y + h * q + 0.02, z + e * w); insul(x, y + h * q - 0.13, z + e * w, 0.14); }
            K.cast([[x - 0.05, y, z - 0.05], [x + 0.05, y, z + 0.05], [x, y + h, z]]);
            return [0.62, 0.75, 0.88].flatMap(q => [-1, 1].map(e => [x, y + h * q - 0.13, z + e * { 0.62: 0.52, 0.75: 0.46, 0.88: 0.38 }[q]]));
        };
        const zt = 0.65, free = c => c.find(([x, z]) => { const [a, b] = localPx(o, yaw, x, z); return isLand(a, b) && !roadHit(a, b, 0.7); }), T = [free([[3.0, zt], [3.0, zt - 0.6], [3.2, zt - 1.2]]), free([[6.4, zt + 0.5], [6.4, zt - 0.8], [6.2, zt - 2], [6.0, zt - 3.2], [5.4, zt - 1.6]])].filter(Boolean).map(([x, z]) => tower(x, z, K.gy(x, z)));
        K.fine().col(AC.wake);
        if (T[0]) T[0].forEach((p, i) => sag([PX[1], yB - 0.2, wires[i]], p, 0.1));
        if (T[0] && T[1]) T[0].forEach((p, i) => sag(p, T[1][i], 0.22));
    }


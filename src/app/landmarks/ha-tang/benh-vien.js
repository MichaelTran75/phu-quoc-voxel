    /*  BỆNH VIỆN MẶT TRỜI (Sun Group International Hospital) — theo ảnh: hai khối kính
        xanh xám nối nhau, mảng tường xanh ngọc ở góc, sảnh mái hiên lớn đỡ bằng cột vuông,
        thang và bồn cây bậc xuống đường, khối sau ốp nâu. +x là mặt tiền. */
    function sunHospital(K, s) {
        const r = roadNear(s.px, s.py), yaw = Math.atan2(r.fy - s.py, r.fx - s.px), pts = [];
        for (let u = -1.5; u <= 1.9; u += 0.45) for (let v = -2.3; v <= 2.3; v += 0.45) pts.push([u, v]);
        const c = clearSite(s, yaw, pts, 3, 0.1), g = footY(c.px, c.py, 2), TEAL = 0x2f8f8a;
        K.frame(c.px - CX, g + 0.03, c.py - CZ, yaw).coarse();
        K.col(AC.line).fill(0xc3b9a3).slab(-1.5, -2.3, 1.9, 2.3, 0);
        const wing = (v, w, h, n) => {
            K.coarse().col(AC.line).fill(0x8a9aa0).box(-0.45, v, 1.5, w, 0.12, h);
            K.grid(K.on(-0.45, v, 0, 0.75), -w / 2 + 0.04, w / 2 - 0.04, 0.16, 0.1 + h, Math.round(w / 0.13), n, { mw: 0.05, mh: 0.1, lit: 11 });
            K.grid(K.on(-0.45, v, 2, 0.75), -w / 2 + 0.04, w / 2 - 0.04, 0.16, 0.1 + h, Math.round(w / 0.2), n, { mw: 0.1, mh: 0.2 });
            for (const q of [1, 3]) K.grid(K.on(-0.45, v, q, w / 2), -0.71, 0.71, 0.16, 0.1 + h, 9, n, { mw: 0.06, mh: 0.1 });
            K.fine().cornice(-0.45, v, 1.5, w, 0.12 + h, 0.02, 0.05); K.coarse().col(AC.detail).fill(0x9aa0a0).box(-0.6, v, 0.6, w * 0.5, 0.17 + h, 0.12);
        };
        wing(1.05, 1.7, 1.25, 6); wing(-1.05, 1.7, 1.25, 6);
        K.coarse().col(AC.line).fill(0x6f6257).box(-0.55, 0, 1.2, 0.42, 0.12, 1.42); K.grid(K.on(-0.55, 0, 0, 0.6), -0.18, 0.18, 0.5, 1.5, 2, 5, { mw: 0.08 });
        for (const e of [-1, 1]) { K.fill(TEAL).box(0.24, e * 1.78, 0.16, 0.28, 0.12, 1.36); K.coarse().col(AC.line).fill(TEAL).box(0.31, e * 1.2, 0.06, 1.0, 0.12, 0.22); }
        K.coarse().col(AC.line).fill(0xdfe3e0).box(0.29, 0, 0.07, 3.0, 1.37, 0.19);
        K.fine().col(AC.warm).sign(K.on(-0.45, 0, 0, 0.75), -1.5, 1.5, 1.4, 1.56, 0xdfe3e0, 0.03).col(0x1f5f78).text(K.on(-0.45, 0, 0, 0.75), 'SUN INTERNATIONAL HOSPITAL', -1.2, 1.2, 1.43, 1.53, 0.045);
        //  Mái hiên sảnh, thang, bồn cây bậc.
        K.coarse().col(AC.trunk).fill(0x5b4a3d).nofoot(() => K.box(0.75, 0, 0.95, 1.4, 0.56, 0.08)); K.fine().cornice(0.75, 0, 0.95, 1.4, 0.64, 0.04, 0.03);
        for (const v of [-0.55, -0.2, 0.2, 0.55]) K.coarse().col(AC.line).fill(FC.stone).box(1.12, v, 0.08, 0.08, 0.12, 0.44);
        K.fine().col(AC.warm).pane(K.on(0.04, 0, 0, 0.27), 0, 0.13, 0.7, 0.34, { door: true, mul: [6, 2], fill: 0xb58f52 });
        K.coarse().col(AC.line).fill(0xb9ae96).box(0.75, 0, 0.95, 1.5, 0, 0.12).stairs(1.22, 0.12, 1.55, 0, -0.35, 0.35, 4);
        for (const e of [-1, 1]) for (let i = 0; i < 3; i++) { K.coarse().col(AC.leaf).fill(0x86a953).box(1.32 + i * 0.13, e * 0.75, 0.13, 0.7, 0, 0.12 - i * 0.035); K.tree(1.38, 0.05, e * (0.55 + i * 0.22), 0.3, 0.1); }
        //  Xe cứu thương, bãi trực thăng trên mái, cây.
        K.fine().col(AC.red).fill(FC.white).box(1.62, 1.35, 0.13, 0.28, 0.02, 0.13).fill(FC.red).box(1.62, 1.35, 0.08, 0.05, 0.15, 0.025);
        for (let i = 0; i < 6; i++) for (const e of [-1, 1]) K.coarse().tree(1.72, 0, e * (0.95 + i * 0.24), 0.36, 0.12);
        for (let i = 0; i < 8; i++) K.tree(-1.36, 0, -2.0 + i * 0.57, 0.45, 0.16);
    }

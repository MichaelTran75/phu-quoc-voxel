    /*  NHÀ THỜ DƯƠNG ĐÔNG — giáo xứ thuộc giáo phận Long Xuyên. Theo ảnh: kiểu
        gô-tích, tường xám xanh viền trắng, mái đá đen xanh; hai tháp vuông trước
        mặt, tầng chuông có bốn tháp nhọn góc; đầu hồi giữa có vòm nhọn lớn; hông có
        cánh ngang; dãy nhà ba tầng hành lang cuốn vòm nối bên trái. Mặt bằng OSM là
        hình chữ thập 35×33 m, nhánh dài về phía đông nên mặt tiền quay về đông. */
    function duongDongChurch(K, s) {
        const yaw = -0.15, o = clearSite(s, yaw, [[3.3, 0], [3.3, 2.0], [3.3, -2.0], [-2.3, -1.9], [-2.3, 4.1], [2.0, 4.1]], 4);
        const home = () => K.frame(o.px - CX, 0, o.py - CZ, yaw);
        const across = fn => { K.frame(o.px - CX, 0, o.py - CZ, yaw + Math.PI / 2); fn(); home(); };
        home();
        const g = K.gy(0, 0) + 0.02, y0 = g + 0.22, WALL = 0x9badb6, TRIM = 0xe6e7e2, SLATE = 0x4a5a68;
        K.fine().col(AC.detail, 0.7).fill(0x9a958b).slab(-2.3, -1.9, 3.3, 4.1, g);
        K.col(AC.leaf).fill(FC.leaf).slab(2.1, 1.0, 3.1, 3.9, g + 0.008).slab(2.1, -1.8, 3.1, -1.0, g + 0.008);
        const pin = (x, z, y, r, h) => K.keep(() => { K.fine().col(AC.detail).fill(TRIM).box(x, z, r * 2, r * 2, y, h * 0.45); K.pyramid(x, z, r * 2, r * 2, y + h * 0.45, h * 0.55, r * 0.35); });
        const cross = (x, z, y, h) => K.coarse().col(AC.detail).seg(x, y, z, x, y + h, z).seg(x, y + h * 0.68, z - h * 0.24, x, y + h * 0.68, z + h * 0.24);
        //  Thân: gian dọc, cánh ngang, gian cung thánh.
        K.coarse().col(AC.line).fill(FC.stone).box(-0.05, 0, 3.6, 1.4, g, 0.22); K.box(-0.55, 0, 1.3, 2.9, g, 0.22);
        K.col(AC.detail).fill(WALL).box(-0.1, 0, 3.4, 1.15, y0, 0.95);
        K.box(-0.55, 0, 1.05, 2.65, y0, 0.95);
        K.fine().fill(TRIM).cornice(-0.1, 0, 3.4, 1.15, y0 + 0.88, 0.03, 0.05).cornice(-0.55, 0, 1.05, 2.65, y0 + 0.88, 0.03, 0.05);
        K.coarse().fill(SLATE).gable(-0.1, 0, 3.4, 1.15, y0 + 0.95, 0.66, 0.07);
        across(() => { K.coarse().col(AC.detail).fill(SLATE).gable(0, 0.55, 2.65, 1.05, y0 + 0.95, 0.62, 0.07); });
        for (const e of [1, 3]) {
            const P = K.on(-0.1, 0, e, 0.575), sg = e === 1 ? 1 : -1;
            for (const x of [0.25, 0.62, 0.99, 1.36]) K.fine().col(AC.detail).lancet((w, y, d) => { const q = P(0, y, d); return [x - 0.1 + w, y, q[2]]; }, 0, y0 + 0.2, 0.2, 0.62, { trim: 0.22, fill: 0x33506e, rows: 4 });
            for (const x of [0.06, 0.43, 0.8, 1.17]) { K.coarse().fill(TRIM).box(x, sg * 0.62, 0.07, 0.1, y0, 0.78); pin(x, sg * 0.62, y0 + 0.78, 0.028, 0.24); }
            //  Đầu hồi cánh ngang: tường tam giác, cửa sổ nhọn lớn, tháp nhọn hai góc.
            const Q = K.on(-0.55, 0, e, 1.325);
            K.coarse().fill(WALL).face([Q(-0.52, y0 + 0.95, 0.01), Q(0.52, y0 + 0.95, 0.01), Q(0, y0 + 1.55, 0.01)], [-0.55, y0 + 1, 0], 0).seg(...Q(-0.52, y0 + 0.95, 0.02), ...Q(0, y0 + 1.6, 0.02)).seg(...Q(0.52, y0 + 0.95, 0.02), ...Q(0, y0 + 1.6, 0.02));
            K.fine().lancet(Q, 0, y0 + 0.16, 0.42, 0.95, { trim: 0.16, fill: 0x33506e, mul: 4, rows: 5 });
            for (const w of [-0.38, 0.38]) K.lancet(Q, w, y0 + 0.2, 0.14, 0.55, { trim: 0.2, fill: 0x33506e });
            K.lancet(K.on(-0.55, 0, 0, 0.525), sg * 0.95, y0 + 0.2, 0.2, 0.62, { trim: 0.22, fill: 0x33506e, rows: 4 }).lancet(K.on(-0.55, 0, 2, 0.525), -sg * 0.95, y0 + 0.2, 0.2, 0.62, { trim: 0.22, fill: 0x33506e, rows: 4 });
            for (const x of [-1.08, -0.02]) { K.coarse().fill(TRIM).box(x, sg * 1.33, 0.11, 0.11, y0, 1.0); pin(x, sg * 1.33, y0 + 1.0, 0.045, 0.4); }
        }
        K.fine().col(AC.detail).lancet(K.on(-0.1, 0, 2, 1.7), 0, y0 + 0.2, 0.4, 0.9, { trim: 0.16, fill: 0x33506e, mul: 4, rows: 4 });
        //  Tháp nhỏ giữa giao điểm hai mái.
        K.coarse().col(AC.detail).fill(TRIM).prism(-0.55, 0, 0.11, y0 + 1.5, 0.28, 8); K.fill(SLATE).turn(-0.55, 0, [[0.14, y0 + 1.78], [0.05, y0 + 2.05], [0, y0 + 2.35]], 8, { rings: [0], ribs: 8 }); cross(-0.55, 0, y0 + 2.33, 0.2);
        //  Hai tháp trước: ba tầng, trụ góc, tầng chuông, chóp nhọn.
        for (const z of [-0.72, 0.72]) {
            const x = 1.62, w = 0.52;
            K.coarse().col(AC.detail).fill(WALL).box(x, z, w, w, g, 2.42);
            for (const [y, t] of [[y0 + 0.02, 0.05], [g + 1.16, 0.05], [g + 1.78, 0.05], [g + 2.42, 0.07]]) K.fine().fill(TRIM).cornice(x, z, w, w, y, 0.035, t);
            for (const a of [-1, 1]) for (const b of [-1, 1]) { K.coarse().fill(TRIM).box(x + a * w / 2, z + b * w / 2, 0.09, 0.09, g, 2.45); pin(x + a * w / 2, z + b * w / 2, g + 2.45, 0.05, 0.52); }
            for (const e of [0, 1, 2, 3]) {
                const P = K.on(x, z, e, w / 2);
                K.fine().lancet(P, 0, g + 0.42, 0.2, 0.62, { trim: 0.2, fill: 0x33506e }).lancet(P, 0, g + 1.27, 0.2, 0.44, { trim: 0.2, fill: 0x33506e });
                for (const q of [-0.1, 0.1]) K.lancet(P, q, g + 1.88, 0.13, 0.48, { trim: 0.16, mul: 1, rows: 7 });
            }
            K.coarse().fill(WALL).prism(x, z, 0.2, g + 2.49, 0.34, 8, Math.PI / 8);
            for (let k = 0; k < 8; k++) pin(x + 0.19 * Math.cos(k * 0.7854 + 0.3927), z + 0.19 * Math.sin(k * 0.7854 + 0.3927), g + 2.83, 0.022, 0.2);
            K.coarse().col(AC.detail).fill(SLATE).turn(x, z, [[0.18, g + 2.83], [0.075, g + 3.12], [0, g + 3.5]], 8, { rings: [0], ribs: 8, a0: Math.PI / 8 }); cross(x, z, g + 3.48, 0.24);
        }
        //  Đầu hồi giữa: vòm nhọn lớn, cửa chính, huy hiệu, bậc cấp.
        const PF = K.on(0, 0, 0, 1.72);
        K.coarse().col(AC.detail).fill(WALL).box(1.58, 0, 0.28, 0.92, g, 1.2);
        K.face([PF(-0.47, g + 1.2, 0), PF(0.47, g + 1.2, 0), PF(0, g + 2.02, 0)], [0, g + 1, 0], 0);
        for (const e of [-1, 1]) K.fill(TRIM).plate([PF(e * 0.47, g + 1.2, 0.03), PF(0, g + 2.02, 0.03), PF(0, g + 2.02, -0.2), PF(e * 0.47, g + 1.2, -0.2)], [1.5, g, 0]);
        cross(1.72, 0, g + 2.02, 0.26);
        K.fine().lancet(PF, 0, y0, 0.66, 1.12, { trim: 0.12, fill: 0xb9c2c4, mul: 1, rows: 0, e: 0.012 }).lancet(PF, 0, y0, 0.52, 0.94, { trim: 0.1, fill: 0x3a4650, mul: 4, rows: 3, e: 0.03 });
        K.fill(0x6b3a2a).pane(PF, 0, y0, 0.3, 0.46, { door: true, mul: [2, 3], fill: 0x6b3a2a });
        K.col(AC.blue).fill(0x3f78b5).face(Array.from({ length: 14 }, (_, i) => PF(0.075 * Math.cos(i * 0.4488), g + 1.62 + 0.075 * Math.sin(i * 0.4488), 0.012)), [0, g + 1.6, 0], 0); K.col(AC.detail).curve(t => PF(0.09 * Math.cos(t * 6.2832), g + 1.62 + 0.09 * Math.sin(t * 6.2832), 0.014), 14);
        K.col(AC.detail).fill(0xa8a297).stairs(1.9, y0, 2.45, g, -0.9, 0.9, 7); K.box(1.82, 0, 0.18, 1.8, g, 0.22);
        K.rail([[1.95, y0, -0.9], [2.45, g + 0.03, -0.9]], 0.13).rail([[1.95, y0, 0.9], [2.45, g + 0.03, 0.9]], 0.13);
        //  Dãy nhà ba tầng bên trái: hành lang cuốn vòm, mái dốc.
        const ax = -0.25, az = 2.75;
        K.coarse().col(AC.detail).fill(WALL).box(ax, az, 0.75, 2.4, g, 1.02);
        for (let f = 0; f < 3; f++) {
            K.fine().fill(TRIM).cornice(ax, az, 0.75, 2.4, g + 0.34 * f + 0.29, 0.04, 0.04);
            K.openings(ax, az, 0.75, 2.4, g + 0.34 * f, 0.34, { sides: [0], step: 0.24, ww: 0.17, hh: 0.26, sill: 0.01, arch: true, mul: [1, 1], door: true }).openings(ax, az, 0.75, 2.4, g + 0.34 * f, 0.34, { sides: [1, 2], step: 0.3, mul: [2, 1] });
            if (f) K.rail([[ax + 0.4, g + 0.34 * f, az - 1.2], [ax + 0.4, g + 0.34 * f, az + 1.2]], 0.09, 0.05);
        }
        across(() => K.coarse().col(AC.detail).fill(SLATE).hip(az, -ax, 2.4, 0.75, g + 1.02, 0.3, 0.08));
        //  Tượng giữa sân, cây.
        K.coarse().col(AC.detail).fill(FC.stone).turn(2.75, 1.15, [[0.2, g], [0.16, g + 0.12], [0.1, g + 0.14], [0.1, g + 0.3], [0, g + 0.3]], 8, { rings: [0, 1, 3] }); K.fill(FC.marble).statue(2.75, 1.15, g + 0.3, 0.48);
        for (const [x, z, h] of [[2.8, 2.0, 0.7], [2.5, 3.0, 0.75], [2.9, 3.7, 0.65], [2.8, -1.5, 0.75], [-1.9, -1.5, 0.7], [-1.95, 1.6, 0.75], [-1.6, 3.6, 0.7]]) K.coarse().tree(x, g, z, h, h * 0.35);
        for (const z of [-1.2, 0.85]) K.palm(2.35, g, z, 1.25, 0.08, z);
    }


    /*  CORONA CASINO — trong Corona Resort, bắc Grand World. Mở cửa 19/01/2019,
        ký hiệu dạt về tây khoảng 170 m để không chạm nhà tre Grand World. Đây là
        casino đầu tiên ở Việt Nam cho người Việt vào chơi. Theo ảnh: sảnh vòm kính
        kẹp giữa hai cánh trắng cong nhọn như sừng, tường ốp đá thấp toả hai bên có
        bảng tên, sân tròn có đài phun nước; phía sau là khối casino mái xám xếp lớp
        và các dãy khách sạn cao tầng. Số tầng và số cửa là phỏng theo ảnh. */
    function coronaCasino(K, s) {
        const yaw = Math.PI / 2 + 0.25;
        const o = clearSite(s, yaw, [[3, 0], [2.6, 2], [2.6, -2], [0, 3.2], [0, -3.2], [-3, 3], [-3, -3], [-3, 0]], 5);
        K.frame(o.px - CX, 0, o.py - CZ, yaw);
        const g = K.gy(0, 0) + 0.02;
        //  Nền sân, vòng xoay, đài phun nước.
        K.fine().col(AC.detail, 0.7).fill(0x8b857a).slab(-3.3, -3.4, 3.3, 3.4, g);
        K.col(AC.leaf).fill(FC.leaf).plate([[1.3, g + 0.01, -3.3], [3.2, g + 0.01, -3.3], [3.2, g + 0.01, -1.6], [1.3, g + 0.01, -1.3]]).plate([[1.3, g + 0.01, 3.3], [3.2, g + 0.01, 3.3], [3.2, g + 0.01, 1.6], [1.3, g + 0.01, 1.3]]);
        K.coarse().col(AC.detail).fill(FC.marble).turn(2.25, 0, [[0.72, g], [0.72, g + 0.09], [0.64, g + 0.09], [0.64, g + 0.05]], 28, { rings: [0, 1, 2] });
        K.fine().col(AC.water).fill(FC.water).disc(2.25, g + 0.06, 0, 0.64, 0.64, 28);
        for (const r of [0.5, 0.34]) K.micro().ell(2.25, g + 0.063, 0, r, r, 24);
        K.fine().col(AC.detail).fill(FC.marble).turn(2.25, 0, [[0.2, g + 0.06], [0.16, g + 0.16], [0, g + 0.16]], 12, { rings: [1] });
        K.col(AC.wake);
        for (let i = 0; i < 12; i++) { const c = Math.cos(i * 0.5236), d = Math.sin(i * 0.5236); K.curve(t => [2.25 + c * (0.52 - 0.4 * t), g + 0.06 + 1.1 * t * (1 - t) + 0.1 * t, d * (0.52 - 0.4 * t)], 5); }
        K.seg(2.25, g + 0.16, 0, 2.25, g + 0.55, 0);
        for (let i = 0; i < 40; i++) { const t = i / 40 * 6.2832; K.micro().col(AC.detail, 0.6).seg(2.25 + 0.74 * Math.cos(t), g + 0.012, 0.74 * Math.sin(t), 2.25 + 0.95 * Math.cos(t), g + 0.012, 0.95 * Math.sin(t)); }
        //  Khối casino: ba lớp mái xám lệch nhau.
        for (const [x, z, w, d, h] of [[-0.75, 0, 1.9, 5.6, 0.62], [-0.9, -1.5, 1.4, 2.0, 0.84], [-0.9, 1.5, 1.4, 2.0, 0.84], [-1.0, 0, 1.2, 1.3, 1.0]]) {
            K.coarse().col(AC.line).fill(0xb8aa92).box(x, z, w, d, g, h).col(AC.detail).fill(0x7d8084).cornice(x, z, w, d, g + h, 0.09, 0.06);
            K.keep(() => { K.micro().col(AC.detail, 0.6); for (let i = 1; i < 12; i++) K.seg(x - w / 2, g + h + 0.063, z - d / 2 + d * i / 12, x + w / 2, g + h + 0.063, z - d / 2 + d * i / 12); });
        }
        for (const z of [-2.2, -1.5, -0.8, 0.8, 1.5, 2.2]) K.fine().col(AC.detail).fill(0x6e7276).box(-1.0, z, 0.35, 0.3, g + 0.9, 0.09);
        //  Tường đá cong toả hai bên sảnh.
        for (const e of [-1, 1]) {
            const W = t => { const v = 0.82 + 2.1 * t; return [0.72 - 0.42 * t * t, e * v]; };
            K.coarse().col(AC.detail).fill(0xbdb09a).surf((a, b) => { const p = W(a); return [p[0], g + 0.62 * b, p[1]]; }, 10, 3, 10, 3, [-1, g, e * 1.8]);
            K.surf((a, b) => { const p = W(a); return [p[0] - 0.75 * b, g + 0.62, p[1]]; }, 10, 1, 0, 1);
            K.micro().col(AC.detail, 0.8);
            for (let i = 0; i < 20; i++) { const p = W(i / 20); K.seg(p[0] + 0.004, g, p[1], p[0] + 0.004, g + 0.62, p[1]); }
            for (const y of [0.15, 0.31, 0.47]) K.curve(t => { const p = W(t); return [p[0] + 0.004, g + y, p[1]]; }, 10);
        }
        const S = K.on(0.83, 0, 0, 0);
        K.coarse().col(AC.warm).sign(S, -2.35, -1.15, g + 0.2, g + 0.52, 0x4a4038, 0.0, 'CASINO');
        K.sign(S, 1.15, 2.35, g + 0.2, g + 0.52, 0x4a4038, 0.0, 'CORONA');
        //  Vòm kính loe ra trước.
        const V = (a, b) => { const x = -0.5 + 1.45 * a, q = b * Math.PI, rv = 0.55 + 0.17 * a, ry = 0.95 + 0.42 * a * a; return [x + 0.12 * Math.sin(q) * a, g + ry * Math.sin(q), Math.cos(q) * rv]; };
        K.coarse().col(AC.glass).fill(0x6d929d).surf(V, 6, 12, 6, 0, [0, g - 0.2, 0]);
        K.fine(); for (const a of [0.2, 0.4, 0.6, 0.8]) K.curve(t => V(a, t), 14);
        for (let j = 1; j < 12; j++) K.curve(t => V(t, j / 12), 4);
        //  Mặt kính trước: tối, đố dọc ngang, cửa và mái đón.
        const front = Array.from({ length: 15 }, (_, i) => { const p = V(0.93, i / 14); return p; });
        K.fill(0x39525c).face(front, [-1, g, 0], 0);
        K.fine(); for (let i = 1; i < 14; i++) { const p = front[i]; K.seg(p[0] + 0.012, g, p[2], p[0] + 0.012, p[1], p[2]); }
        for (const y of [0.4, 0.62, 0.84, 1.06]) { const c = Math.sqrt(Math.max(0, 1 - Math.pow(y / 1.33, 2))) * 0.71; K.seg(0.97, g + y, -c, 0.97, g + y, c); }
        K.col(AC.warm).fill(FC.warm);
        for (const z of [-0.33, -0.11, 0.11, 0.33]) K.pane(K.on(0.99, 0, 0, 0), z, g, 0.18, 0.3, { door: true, mul: [2, 1], fill: 0xc79a55 });
        K.coarse().col(AC.detail).fill(FC.marble).box(1.2, 0, 0.5, 1.15, g + 0.36, 0.05);
        for (const z of [-0.5, 0.5]) K.pillar(1.38, z, 0.035, g, 0.36);
        //  Hai cánh sừng trắng.
        for (const e of [-1, 1]) {
            const h = t => [1.02 - 0.18 * t + 0.42 * Math.sin(t * 2.6) * 0.5, g + 1.95 * Math.pow(t, 0.86), e * (0.95 - 0.12 * t - 0.72 * t * t), 0.05 * (1 - t) + 0.012, 0.27 * Math.pow(1 - t, 0.7) + 0.015];
            K.coarse().col(AC.detail).fill(0xe6e0d2).tube(t => { const p = h(t); return [p[0], p[1], p[2], p[4], p[3]]; }, 12, 6, { lr: 12, ll: 3, side: [1, 0, 0] });
        }
        //  Ba dãy khách sạn phía sau.
        for (const [x, z, w, d, n] of [[-2.55, -1.95, 0.62, 2.5, 13], [-2.55, 1.95, 0.62, 2.5, 13], [-2.9, 0, 0.55, 1.2, 6]]) {
            const h = n > 6 ? 1.72 : 1.95, nf = n > 6 ? 8 : 9;
            K.coarse().col(AC.line).fill(0xc4ae86).box(x, z, w, d, g, h).col(AC.detail).fill(FC.white).cornice(x, z, w, d, g + h, 0.04, 0.06);
            for (const sd of [0, 2]) K.col(AC.warm).grid(K.on(x, z, sd, w / 2), -d / 2 + 0.06, d / 2 - 0.06, g + 0.12, g + h - 0.03, n, nf, { fill: 0x4e6670, lit: 7 });
            for (const sd of [1, 3]) K.grid(K.on(x, z, sd, d / 2), -w / 2 + 0.05, w / 2 - 0.05, g + 0.12, g + h - 0.03, 3, nf, { fill: 0x4e6670 });
            K.fine().col(AC.detail).fill(0x8d8a82).box(x, z, w * 0.45, d * 0.22, g + h + 0.06, 0.14);
        }
        //  Cọ quanh sân.
        for (let i = 0; i < 12; i++) { const e = i % 2 ? 1 : -1, k = i >> 1; K.coarse().palm(3.1 - k * 0.38, g, e * 3.18, 0.75 + 0.07 * (k % 3), 0.06, i); }
        for (const e of [-1, 1]) for (let i = 0; i < 4; i++) K.tree(2.95, g, e * (1.45 + 0.4 * i), 0.36, 0.15);
    }


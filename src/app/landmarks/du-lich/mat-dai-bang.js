    /*  THÁP MẮT ĐẠI BÀNG (Eagle Eye), Hòn Thơm — theo ảnh: trụ trắng mảnh, cabin vòng
        kính trắng – đỏ trượt lên xuống quanh trụ, đỉnh đỏ loe hình phễu và cột thu lôi;
        dưới chân là nhà chờ tròn, cổng gỗ hình đại bàng. */
    function eagleEye(K, A, s) {
        //  Lùi ra ngoài vòng sông lười của Aquatopia (vẽ cỡ ký hiệu nên rộng hơn thật).
        const f = { px: s.px - 1.6, py: s.py + 1.6, g: footY(s.px - 1.6, s.py + 1.6, 1) }, H = 5.6, T = lineKit();
        const base = X => X.frame(f.px - CX, f.g + 0.02, f.py - CZ, 0.4);
        base(K).coarse();
        K.col(AC.line).fill(0xc9bda3).disc(0, 0, 0, 1.15, 1.15, 28).ell(0, 0.004, 0, 1.15, 1.15, 28);
        K.fine().col(AC.detail, 0.6); for (const r of [0.75, 0.95]) K.ell(0, 0.008, 0, r, r, 24);
        K.coarse().col(AC.line).fill(FC.white).turn(0, 0, [[0.62, 0], [0.62, 0.3], [0.74, 0.34], [0.7, 0.42], [0.2, 0.5]], 20, { rings: [0, 1, 2, 3], ribs: 0 });
        for (let i = 0; i < 14; i++) { const a = i / 14 * 6.2832, c = Math.cos(a), q = Math.sin(a); K.fine().col(AC.detail).pane((w, y, o) => [c * (0.61 + o) - q * w, y, q * (0.61 + o) + c * w], 0, 0.03, 0.2, 0.24, { mul: [2, 1], fill: FC.glass }); }
        K.coarse().col(AC.line).fill(0xe6e2d8).turn(0, 0, [[0.13, 0.4], [0.105, H]], 12, { rings: [0, 1], ribs: 4 });
        K.fine().col(AC.detail, 0.7); for (let y = 0.8; y < H; y += 0.4) K.ell(0, y, 0, 0.125, 0.125, 12);
        K.coarse().col(AC.red).fill(FC.red).turn(0, 0, [[0.11, H - 0.12], [0.3, H + 0.22], [0.3, H + 0.3], [0.08, H + 0.36], [0, H + 0.36]], 16, { rings: [0, 1, 2], ribs: 8 }).seg(0, H + 0.36, 0, 0, H + 0.95, 0);
        //  Cổng gỗ: hai trụ, đại bàng xoè cánh.
        K.coarse().col(AC.trunk).fill(FC.wood); for (const v of [-0.42, 0.42]) K.box(1.0, v, 0.09, 0.09, 0, 0.62);
        K.box(1.0, 0, 0.08, 1.05, 0.52, 0.12).sign(K.on(1.0, 0, 0, 0.04), -0.4, 0.4, 0.38, 0.52, 0x8a6a42, 0.02, 'MẮT ĐẠI BÀNG');
        for (const e of [-1, 1]) K.plate([[1.0, 0.68, e * 0.04], [1.0, 0.95, e * 0.5], [0.97, 0.8, e * 0.58], [0.97, 0.66, e * 0.3]], [0.5, 0.7, 0]); K.rock(1.0, 0.64, 0, 0.09, 0.24, 2);
        for (let i = 0; i < 7; i++) { const a = 0.9 + i * 0.75; K.coarse().palm(Math.cos(a) * 1.02, 0, Math.sin(a) * 1.02, 0.85 + 0.12 * (i % 3), 0.15, a); }
        //  Cabin quay chậm và lên xuống: nhóm con tĩnh, mỗi khung chỉ đổi ma trận.
        T.frame(0, 0, 0, 0).coarse().col(AC.line).fill(FC.white).nofoot(() => {
            T.turn(0, 0, [[0.16, -0.1], [0.56, 0], [0.6, 0.05], [0.6, 0.11]], 20, { rings: [0, 1, 3], ribs: 0 });
            T.col(AC.glass).fill(FC.glass).turn(0, 0, [[0.6, 0.11], [0.57, 0.32]], 20, { rings: [0, 1], ribs: 20 });
            T.col(AC.red).fill(FC.red).turn(0, 0, [[0.61, 0.32], [0.6, 0.39], [0.2, 0.46], [0.16, 0.6], [0, 0.6]], 20, { rings: [0, 1, 2, 3], ribs: 0 });
        });
        const C = new THREE.Group(); C.position.set(f.px - CX, f.g + 2.6, f.py - CZ);
        mountKit(A, T, C); A.group.add(C);
        A.upd.push(tt => { C.position.y = f.g + 0.95 + (H - 1.7) * (0.5 - 0.5 * Math.cos(tt * 0.22)); C.rotation.y = tt * 0.25; });
    }

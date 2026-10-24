    /*  CỤM APEC 2027 (Bãi Đất Đỏ, An Thới — khu lấn biển >16 ha): nền lấn biển có
        kè, trung tâm hội nghị–triển lãm mái sóng, nhà hát đa năng mái vỏ, công viên
        APEC, quảng trường 21 cột cờ (21 nền kinh tế thành viên) — và một cẩu tháp,
        vì công trình đang thi công. */
    function apecCluster(K, s) {
        const c = coastSite(s.px, s.py), yaw = c.sea;
        const py0 = Math.max(footY(s.px, s.py, 3), SEA_Y() + 0.7);
        K.frame(c.x, py0, c.z, yaw).coarse().col(AC.line);
        K.rect(-10, -9, 6.5, 9, 0);                                             // nền lấn biển
        K.fine().col(AC.detail, 0.7).rect(-10.5, -9.5, 7, 9.5, -0.55);
        for (let i = -9; i <= 9; i += 1.5) K.seg(6.5, 0, i, 7, -0.55, i);       // mái kè
        //  Trung tâm hội nghị: bệ kính + mái sóng (sóng chạy dọc chiều dài).
        K.coarse().col(AC.line).box(-2, 0, 5, 12, 0, 1.0);
        const roofY = (x, z) => 1.05 + (0.85 + 0.45 * Math.sin(0.5 * z + 0.8)) * Math.sin(Math.PI * (x + 4.8) / 5.9);
        for (const x of [-4.8, 1.1]) K.curve(f => { const z = -6.6 + 13.2 * f; return [x, 1.05, z]; }, 1);
        K.curve(f => { const z = -6.6 + 13.2 * f; return [-1.85, roofY(-1.85, z), z]; }, 30);
        for (let i = 0; i <= 17; i++) {
            const z = -6.6 + i * 13.2 / 17;
            (i % 2 ? K.fine().col(AC.detail, 0.75) : K.coarse().col(AC.line)).curve(f => { const x = -4.8 + 5.9 * f; return [x, roofY(x, z), z]; }, 12);
        }
        K.fine().col(AC.glass, 0.85);
        for (let z = -5.5; z <= 5.51; z += 0.5) K.seg(0.5, 0, z, 0.5, 1.0, z);  // mặt kính hướng biển
        K.seg(0.5, 0.5, -6, 0.5, 0.5, 6);
        K.col(AC.detail, 0.8).rect(0.5, -2.5, 2.4, 2.5, 0.85);                  // ô văng sảnh
        for (const z of [-2.3, 0, 2.3]) K.seg(2.3, 0, z, 2.3, 0.85, z);
        //  Nhà hát đa năng: trống tròn + mái vỏ.
        K.coarse().col(AC.line).cyl(-7, -5, 2.1, 0, 1.4, 24, 8);
        K.fine().col(AC.detail, 0.8);
        for (let i = 0; i < 10; i++) {
            const a = i / 10 * Math.PI * 2;
            K.curve(f => [-7 + Math.cos(a) * 2.1 * (1 - f * 0.92), 1.4 + Math.sin(f * Math.PI / 2) * 1.1, -5 + Math.sin(a) * 2.1 * (1 - f * 0.92)], 6);
        }
        K.ell(-7, 2.45, -5, 0.2, 0.2, 8);
        //  Công viên APEC.
        K.col(AC.leaf, 0.8).ell(-6.6, 0.02, 4.5, 2.8, 3.2, 24);
        for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; K.tree(-6.6 + Math.cos(a) * 1.8, 0, 4.5 + Math.sin(a) * 2.2, 1.2, 0.45); }
        //  21 cột cờ xếp cung trước sảnh.
        for (let i = 0; i < 21; i++) {
            const a = -1.05 + 2.1 * i / 20, px = 3.2 + Math.cos(a) * 3.0, pz = Math.sin(a) * 3.9;
            K.coarse().col(AC.line).seg(px, 0, pz, px, 1.5, pz);
            K.fine().col(i % 2 ? AC.warm : AC.detail, 0.9).poly([[px, 1.48, pz], [px + 0.36, 1.46, pz], [px + 0.36, 1.28, pz], [px, 1.3, pz]]);
        }
        //  Cẩu tháp đang thi công.
        const cx = -4.6, cz = 6.2, mh = 8.6, ja = 0.65, jx = Math.cos(ja), jz = Math.sin(ja);
        K.coarse().col(AC.crane);
        for (const [a, b] of [[-0.3, -0.3], [0.3, -0.3], [0.3, 0.3], [-0.3, 0.3]]) K.seg(cx + a, 0, cz + b, cx + a, mh, cz + b);
        K.seg(cx - jx * 2.6, mh + 0.3, cz - jz * 2.6, cx + jx * 8.5, mh + 0.3, cz + jz * 8.5)        // cần chính & đối trọng
            .seg(cx, mh + 1.6, cz, cx + jx * 8.5, mh + 0.3, cz + jz * 8.5).seg(cx, mh + 1.6, cz, cx - jx * 2.6, mh + 0.3, cz - jz * 2.6)
            .seg(cx, mh, cz, cx, mh + 1.6, cz);
        K.box(cx - jx * 2.2, cz - jz * 2.2, 0.6, 0.6, mh - 0.3, 0.5);
        K.col(AC.warm).seg(cx + jx * 5.5, mh + 0.3, cz + jz * 5.5, cx + jx * 5.5, 3.2, cz + jz * 5.5)
            .rect(cx + jx * 5.5 - 0.2, cz + jz * 5.5 - 0.2, cx + jx * 5.5 + 0.2, cz + jz * 5.5 + 0.2, 3.2);
        K.fine().col(AC.crane, 0.8);
        for (let y = 0; y < mh - 0.5; y += 0.6)
            for (const [a0, b0, a1, b1] of [[-0.3, -0.3, 0.3, -0.3], [0.3, -0.3, 0.3, 0.3], [0.3, 0.3, -0.3, 0.3], [-0.3, 0.3, -0.3, -0.3]])
                K.seg(cx + a0, y, cz + b0, cx + a1, y + 0.6, cz + b1);
        for (let d = 0; d < 8.4; d += 0.7) K.seg(cx + jx * d, mh + 0.3, cz + jz * d, cx + jx * (d + 0.35), mh + 0.3 + 1.3 * (1 - (d + 0.35) / 8.5), cz + jz * (d + 0.35));
        K.box(cx + jx * 0.6, cz + jz * 0.6, 0.45, 0.45, mh - 0.55, 0.45);    // ca-bin lái cẩu
    }


    /*  NHÀ GA VIP — theo phối cảnh của Marco Casamonti: mái vảy xanh xám dáng chim biển /
        cá đuối sải cánh, đầu chĩa ra sân đỗ, đuôi vươn qua vườn bầu dục phía đường vào;
        giếng trời rải như sao; sảnh kính ánh đèn vàng. Nằm phía tây nhà ga T1, giữa
        đường lăn S và Đường tỉnh 975 (toạ độ gần đúng: hồ sơ chỉ công bố phối cảnh). */
    function terminalVIP(K) {
        const F = airportSite();
        if (!F) return;
        //  Chỗ đất bằng giữa đường cũ và chân núi: (u, v) = (3,9 · 15,9).
        const f = { px: F.px + 3.9 * Math.cos(F.yaw) - 15.9 * Math.sin(F.yaw), py: F.py + 3.9 * Math.sin(F.yaw) + 15.9 * Math.cos(F.yaw) };
        //  Sân đỗ riêng, sát đường lăn, năm chuyên cơ và một tàu thân rộng.
        K.frame(F.x, F.y, F.z, F.yaw);
        apronPlate(K, [[-1.2, 6.0], [15.5, 6.0], [15.5, 10.0], [-1.2, 10.0]]);
        parkedPlane(K, F, 7.2, 8.0, Math.PI / 2, 0.95);
        for (const u of [0.2, 1.7, 3.2, 11, 12.5, 14]) parkedPlane(K, F, u, 8.2, Math.PI / 2, 0.42);
        //  Khung nhà ga: +x là đuôi / lối vào (phía nam), −x là đầu chĩa ra sân đỗ.
        const g = footY(f.px, f.py, 1), k = 1.1;
        K.frame(f.px - CX, g + 0.03, f.py - CZ, F.yaw + Math.PI / 2, k).coarse();
        K.col(AC.line).fill(0xd0c7b2).slab(-1.6, -2.1, 0.95, 2.1, 0.0);
        K.micro().col(AC.detail, 0.45); for (let q = -2.0; q < 2.05; q += 0.2) K.seg(-1.6, 0.004, q, 0.95, 0.004, q); for (let q = -1.5; q < 0.95; q += 0.2) K.seg(q, 0.004, -2.1, q, 0.004, 2.1);
        //  Nửa bề rộng của mái tại x (đầu tròn → sải cánh → thắt lại → đuôi).
        const W = [[-1.35, 0.02], [-1.25, 0.28], [-1.05, 0.55], [-0.75, 1.05], [-0.5, 1.6], [-0.3, 1.78], [-0.05, 1.72], [0.2, 1.3], [0.45, 0.85], [0.7, 0.52], [1.0, 0.32], [1.35, 0.2], [1.6, 0.06]];
        const xs = t => -1.35 + 2.95 * t, hw = x => { let i = 1; while (i < W.length - 1 && W[i][0] < x) i++; const q = Math.min(1, Math.max(0, (x - W[i - 1][0]) / (W[i][0] - W[i - 1][0]))), e = q * q * (3 - 2 * q); return W[i - 1][1] + (W[i][1] - W[i - 1][1]) * e; };
        const ridge = x => 0.42 + 0.5 * Math.exp(-Math.pow((x + 0.25) / 0.75, 2)) + (x > 0.9 ? 0.1 * (x - 0.9) : 0);
        const R = (s, t) => { const x = xs(s), q = 2 * t - 1, w = hw(x), a = Math.abs(q); return [x, 0.3 + (ridge(x) - 0.3) * Math.pow(1 - a, 1.35) + 0.1 * Math.pow(a, 4) * Math.min(1, w / 1.4), q * w]; };
        K.coarse().col(AC.line).fill(0x5d6b7a).surf(R, 32, 16, 0, 16);
        for (const t of [0, 1]) for (let i = 0; i < 32; i++) { const p = R(i / 32, t), q = R((i + 1) / 32, t); K.face([p, q, [q[0], q[1] - 0.04, q[2]], [p[0], p[1] - 0.04, p[2]]], [0, 0.3, 0], 0); }
        K.curve(t => R(t, 0.5), 24);
        K.fine().col(AC.detail, 0.7); for (let i = 1; i < 32; i++) K.curve(t => R(i / 32, t), 14);                        // hàng vảy
        K.micro().col(AC.detail, 0.55); for (let j = 1; j < 16; j++) if (j !== 8) K.curve(t => R(0.03 + 0.94 * t, j / 16), 30);
        K.fine().col(AC.warm).fill(0xf2e2b4);                                                                      // giếng trời rải sao
        for (let i = 0; i < 34; i++) { const s = 0.16 + ((i * 0.7549) % 1) * 0.5, t = 0.14 + ((i * 0.5698 + 0.07) % 1) * 0.72; if (Math.abs(t - 0.5) < 0.05) continue; const q = [R(s, t), R(s + 0.014, t), R(s + 0.014, t + 0.018), R(s, t + 0.018)].map(p => [p[0], p[1] + 0.012, p[2]]); K.face(q, null, 0).poly(q, true); }
        //  Vách kính lùi dưới mái, ánh đèn vàng.
        for (const e of [-1, 1]) for (let i = 0; i < 24; i++) {
            const a = -1.12 + 1.95 * i / 24, b = a + 1.95 / 24, p = hw(a) * 0.74 * e, q = hw(b) * 0.74 * e, ya = R((a + 1.35) / 2.95, 0.5 + 0.37 * e)[1], yb = R((b + 1.35) / 2.95, 0.5 + 0.37 * e)[1];
            K.fine().col(AC.detail).fill(i % 3 ? 0xb58f52 : FC.glass).face([[a, 0, p], [b, 0, q], [b, yb, q], [a, ya, p]], [-0.2, 0.2, 0], 0.2).seg(a, 0, p, a, ya, p).seg(a, 0, p, b, 0, q);
        }
        K.coarse().col(AC.line).fill(FC.white); for (const e of [-1, 1]) for (const x of [-0.6, -0.3, 0.0]) { const w = hw(x) * 0.93 * e; K.seg(x, 0, w * 0.96, x, 0.34, w); }     // cột đỡ cánh
        //  Vườn bầu dục, đường vòng, chỗ đỗ xe phía đuôi mái.
        K.fine().col(AC.detail).fill(0x8d8b82).disc(1.75, 0.006, 0, 1.12, 1.95, 32).ell(1.75, 0.01, 0, 1.12, 1.95, 32);
        K.col(AC.leaf, 0.9).fill(0x86a953).disc(1.75, 0.014, 0, 0.92, 1.7, 32).ell(1.75, 0.02, 0, 0.92, 1.7, 32);
        K.col(AC.detail).fill(0x77766f).slab(1.72, -0.95, 2.16, 0.95, 0.024);
        for (let i = 0; i < 13; i++) K.fine().fill([FC.white, 0x3a3f42, 0x8b8f8c][i % 3]).block(1.94, -0.84 + i * 0.14, 0.15, 0.07, 0.03, 0.05);
        for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + 0.2; K.coarse().tree(1.75 + Math.cos(a) * 0.72, 0.01, Math.sin(a) * 1.42, 0.26, 0.1); }
        for (let i = 0; i < 6; i++) for (const e of [-1, 1]) { const x = -1.4 + i * 0.28, z = e * 2.0; K.fine().col(AC.detail).seg(x, 0, z, x, 0.42, z).col(AC.red).fill(FC.red).plate([[x, 0.42, z], [x + 0.15, 0.41, z], [x + 0.15, 0.3, z], [x, 0.31, z]]); }
    }

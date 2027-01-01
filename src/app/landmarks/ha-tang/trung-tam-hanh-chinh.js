    /*  TRUNG TÂM HÀNH CHÍNH ĐẶC KHU — khởi công 6/11/2026, vẽ theo phối cảnh đã công bố:
        bệ có thảm cỏ dốc hai bên thềm, sảnh kính lùi sau hàng cột, đai kính nhô ra, khối
        chính ba tầng nan đồng, quốc huy giữa mặt tiền, tầng lùi và tầng áp mái sẫm màu.
        Đang xây nên có hai cần trục tháp và rào công trường. */
    function adminCentre(K, s) {
        const yaw = 0.785, f = flatSite(s, yaw, 1.75, 2.3, 4), y0 = f.g + 0.02;
        K.frame(f.px - CX, y0, f.py - CZ, yaw);
        const slab = (u, d, w, y, h, hex, ink) => K.coarse().col(ink || AC.line).fill(hex).box(u, 0, d, w, y, h);
        K.coarse().col(AC.line).fill(0xb9ae96).slab(-1.35, -2.3, 1.75, 2.3, 0);
        slab(-0.3, 1.9, 3.7, 0, 0.2, 0xa9a08c); K.grid(K.on(-0.3, 0, 0, 0.95), -1.82, -0.62, 0.04, 0.17, 14, 1); K.grid(K.on(-0.3, 0, 0, 0.95), 0.62, 1.82, 0.04, 0.17, 14, 1);
        K.fine().col(AC.line).fill(0xc9c1ae).stairs(0.65, 0.2, 1.05, 0, -0.52, 0.52, 8);
        for (const e of [-1, 1]) K.coarse().col(AC.leaf).fill(0x86a953).face([[0.7, 0.18, e * 0.56], [0.7, 0.05, e * 1.8], [1.05, 0.01, e * 1.8], [1.05, 0.01, e * 0.56]], null, 0).poly([[0.7, 0.18, e * 0.56], [0.7, 0.05, e * 1.8], [1.05, 0.01, e * 1.8], [1.05, 0.01, e * 0.56]], true);
        slab(-0.35, 1.3, 3.0, 0.2, 0.2, 0x8f7a55); K.grid(K.on(-0.35, 0, 0, 0.65), -1.45, 1.45, 0.22, 0.38, 16, 1, { fill: 0xc9a668 });
        for (let i = 0; i < 8; i++) K.coarse().col(AC.line).fill(0x3a3c40).pillar(0.5, -1.4 + i * 0.4, 0.026, 0.2, 0.2);
        slab(-0.3, 1.8, 3.75, 0.4, 0.15, FC.glass, AC.glass); for (const q of [0, 1, 2, 3]) K.grid(K.on(-0.3, 0, q, q % 2 ? 1.875 : 0.9), q % 2 ? -0.86 : -1.84, q % 2 ? 0.86 : 1.84, 0.41, 0.54, q % 2 ? 12 : 30, 1, { mw: 0.06, mh: 0.06 });
        slab(-0.3, 1.94, 3.9, 0.55, 0.04, 0xd8cfbb); slab(0.72, 0.5, 1.2, 0.38, 0.04, 0x3a3c40); for (const v of [-0.42, 0.42]) K.pillar(0.9, v, 0.035, 0.2, 0.18);
        slab(-0.3, 1.8, 3.75, 0.59, 0.56, 0x41525b);                               // khối chính: kính sẫm sau nan đồng
        for (const q of [0, 1, 2, 3]) {
            const P = K.on(-0.3, 0, q, q % 2 ? 1.875 : 0.9), hw = q % 2 ? 0.88 : 1.85, n = q % 2 ? 11 : 24;
            for (let i = 0; i <= n; i++) {
                const w = -hw + 2 * hw * i / n;
                if (q === 0 && Math.abs(w) < 0.24) continue;
                K.coarse().col(AC.crane).fill(0x9a7440).plate([P(w - 0.02, 0.6, 0.03), P(w + 0.02, 0.6, 0.03), P(w + 0.02, 1.14, 0.03), P(w - 0.02, 1.14, 0.03)], P(w, 0.8, -1));
                if (i < n) for (const y of [0.66, 0.84, 1.02]) K.fine().fill(0xb98a4c).plate([P(w + 0.03, y, 0.016), P(w + 2 * hw / n - 0.03, y, 0.016), P(w + 2 * hw / n - 0.03, y + 0.05, 0.016), P(w + 0.03, y + 0.05, 0.016)], P(w, y, -1));
            }
        }
        const F0 = K.on(-0.3, 0, 0, 0.9);                                          // quốc huy: đĩa đỏ viền vàng, sao
        K.keep(() => { const ring = (r, o) => Array.from({ length: 16 }, (_, i) => F0(Math.cos(i / 8 * Math.PI) * r, 0.9 + Math.sin(i / 8 * Math.PI) * r, o)); K.coarse().col(AC.warm).fill(FC.warm).plate(ring(0.11, 0.035), F0(0, 0.9, -1)); K.fine().fill(0xc8322a).plate(ring(0.08, 0.042), F0(0, 0.9, -1)).fill(0xffd84a).plate(Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.02 : 0.05; return F0(Math.cos(a) * r, 0.905 + Math.sin(a) * r, 0.05); }), F0(0, 0.9, -1)); });
        slab(-0.3, 1.96, 3.95, 1.15, 0.045, 0xd8cfbb); slab(-0.35, 1.4, 2.95, 1.195, 0.09, 0x41525b, AC.glass); slab(-0.35, 1.7, 3.25, 1.285, 0.03, 0x4a4742);
        slab(-0.35, 1.6, 3.15, 1.315, 0.16, 0x55504a); for (const q of [0, 1, 2, 3]) K.grid(K.on(-0.35, 0, q, q % 2 ? 1.575 : 0.8), q % 2 ? -0.75 : -1.5, q % 2 ? 0.75 : 1.5, 1.33, 1.46, q % 2 ? 7 : 15, 1, { mw: 0.2, mh: 0.1 });
        slab(-0.35, 1.76, 3.3, 1.475, 0.035, 0x4a4742);
        //  Công trường: hai cần trục tháp, rào tôn, cây dọc phố.
        for (const [u, v, h, a] of [[-1.2, -2.12, 2.3, 0.5], [-1.2, 2.12, 2.0, -0.9]]) {
            K.coarse().col(AC.crane); for (const p of [-0.035, 0.035]) for (const q of [-0.035, 0.035]) K.seg(u + p, 0, v + q, u + p, h, v + q);
            K.fine(); for (let y = 0; y < h - 0.1; y += 0.12) K.seg(u - 0.035, y, v + 0.035, u + 0.035, y + 0.12, v + 0.035).seg(u + 0.035, y, v - 0.035, u - 0.035, y + 0.12, v - 0.035);
            const c = Math.cos(a), n = Math.sin(a), A = (t, y) => [u + c * t, h + y, v + n * t];
            K.coarse().seg(...A(-0.55, 0), ...A(1.6, 0)).seg(...A(0, 0.09), ...A(1.5, 0.07)).seg(...A(0, 0.32), ...A(1.1, 0.07)).seg(...A(0, 0.32), ...A(-0.5, 0)).seg(...A(0, 0), ...A(0, 0.32)).seg(...A(1.15, 0), ...A(1.15, -0.5)); K.fill(FC.stone).block(u - c * 0.5, v - n * 0.5, 0.12, 0.12, h - 0.13, 0.13);
            K.fine(); for (let t = 0; t < 1.5; t += 0.1) K.seg(...A(t, 0), ...A(t + 0.05, 0.08)).seg(...A(t + 0.05, 0.08), ...A(t + 0.1, 0));
        }
        K.fine().col(AC.blue).fill(0x4d7f9c); for (let v = -2.2; v < 2.25; v += 0.3) K.plate([[-1.33, 0, v], [-1.33, 0, v + 0.28], [-1.33, 0.13, v + 0.28], [-1.33, 0.13, v]], [0, 0, v]);
        for (let v = -2.1; v < 2.2; v += 0.42) if (Math.abs(v) > 0.6) K.coarse().tree(1.55, 0, v, 0.42, 0.14);
    }

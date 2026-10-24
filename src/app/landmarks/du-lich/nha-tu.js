    /*  DI TÍCH NHÀ TÙ PHÚ QUỐC — khu trại: hàng rào cọc có dây thép gai, bốn chòi
        canh ở bốn góc, bốn dãy nhà giam mái dốc, cổng có bảng. */
    function prisonCamp(K, s) {
        const yaw = dirTo(s.px, s.py, false);
        K.frame(s.x, 0, s.z, yaw).coarse().col(AC.line);
        const fence = [[-5, -3.6], [5, -3.6], [5, 3.6], [-5, 3.6]];
        for (let i = 0; i < 4; i++) {
            const [u0, v0] = fence[i], [u1, v1] = fence[(i + 1) % 4], L = Math.hypot(u1 - u0, v1 - v0);
            const P = f => [u0 + (u1 - u0) * f, v0 + (v1 - v0) * f];
            K.coarse().col(AC.line).drape(P, Math.ceil(L / 0.5), 0.6);
            K.fine().col(AC.detail, 0.75);
            for (let d = 0; d <= L; d += 0.5) { const [u, v] = P(d / L), g = K.gy(u, v); K.seg(u, g, v, u, g + 0.75, v); }
            const n = Math.round(L / 0.25);                                  // dây thép gai: răng cưa trên đỉnh rào
            for (let k = 0; k < n; k++) {
                const [ua, va] = P(k / n), [ub, vb] = P((k + 1) / n);
                K.seg(ua, K.gy(ua, va) + 0.68 + (k % 2) * 0.12, va, ub, K.gy(ub, vb) + 0.68 + ((k + 1) % 2) * 0.12, vb);
            }
        }
        K.coarse().col(AC.line);
        for (const [a, b] of fence) {
            const g = K.gy(a, b);
            for (const [dx, dz] of [[-0.35, -0.35], [0.35, -0.35], [0.35, 0.35], [-0.35, 0.35]]) K.seg(a + dx, g, b + dz, a + dx * 0.7, g + 2.3, b + dz * 0.7);
            K.box(a, b, 0.6, 0.6, g + 2.3, 0.45).col(AC.roof).pyramid(a, b, 0.6, 0.6, g + 2.75, 0.4, 0.15).col(AC.line);
        }
        for (const v of [-2.4, -0.8, 0.8, 2.4]) {
            const g = Math.max(K.gy(-3.4, v), K.gy(-0.6, v), K.gy(2.2, v));
            K.box(-0.6, v, 6, 1.0, g, 0.55).col(AC.roof).gable(-0.6, v, 6, 1.0, g + 0.55, 0.4, 0.1).col(AC.line);
            K.fine().col(AC.detail, 0.7);
            for (let u = -3.2; u <= 2.2; u += 0.9) K.seg(-0.6 + u + 0.3, g + 0.15, v + 0.5, -0.6 + u + 0.3, g + 0.4, v + 0.5);
            K.coarse().col(AC.line);
        }
        const gG = K.gy(5, 0);
        K.seg(5, gG, -0.6, 5, gG + 1.4, -0.6).seg(5, gG, 0.6, 5, gG + 1.4, 0.6).seg(5, gG + 1.4, -0.75, 5, gG + 1.4, 0.75);
        K.fine().col(AC.detail, 0.8).rect(5, -0.55, 5.02, 0.55, gG + 1.25);
    }


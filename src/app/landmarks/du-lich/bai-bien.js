    /*  BÃI BIỂN THEO ĐÚNG MÉP BỜ — dùng chung cho Bãi Khem, Rạch Tràm, Ông Lang.
        Khung cục bộ: u hướng ra biển, v dọc bờ. `U(v)` là mép đất tại từng v (lấy chỗ
        nhô nhất trong ±0,6 rồi làm mượt), nên dải cát phủ kín bậc khối ở bờ. */
    const hashOf = i => { const q = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return q - Math.floor(q); };
    function shoreFrame(K, lon, lat, V) {
        const [px0, py0] = snapLand(...lonLatToPx(lon, lat)), c = coastSite(px0, py0), yaw = c.sea, N = Math.round(V * 4);
        const land = (u, v) => { const [x, y] = localPx(c, yaw, u, v); return isLand(x, y); };
        const free = (u, v, g) => { const [x, y] = localPx(c, yaw, u, v); return isLand(x, y) && !roadHit(x, y, g === undefined ? 0.2 : g); };
        const raw = Array.from({ length: 2 * N + 1 }, (_, i) => { const v = (i - N) / 4; let u = 5; while (u > -7 && !land(u, v)) u -= 0.2; return u; });
        const top = raw.map((_, i) => { let m = -9; for (let k = -3; k <= 3; k++) m = Math.max(m, raw[Math.min(2 * N, Math.max(0, i + k))]); return m; });
        const sm = top.map((_, i) => { let s = 0; for (let k = -3; k <= 3; k++) s += top[Math.min(2 * N, Math.max(0, i + k))]; return s / 7 + 0.24; });                    // nhích ra ngoài cho mép khối không ló qua cát
        const U = v => { const f = Math.min(2 * N - 1e-6, Math.max(0, (v * 4) + N)), i = Math.floor(f); return sm[i] + (sm[i + 1] - sm[i]) * (f - i); };
        const S = { c, yaw, land, free, U, V, SY: SEA_Y(), home: () => K.frame(c.x, 0, c.z, yaw) };
        //  Vật nổi: đặt theo khung riêng để hình mẫu quay đúng hướng.
        S.float = (u, v, a, s, m) => { if (land(u, v) || land(u - 0.7, v)) return; K.frame(K.wx(u, v), S.SY, K.wz(u, v), yaw + a, s); m(K); S.home(); };
        S.home();
        return S;
    }
    //  Dải cát từ mép cỏ xuống nước, hai vệt sóng, bờ cỏ lượn.
    function sandStrip(K, S, v0, v1, hex) {
        const n = Math.round((v1 - v0) * 2), g = v => K.gy(S.U(v) - 0.8, v), end = v => Math.min(1, (v - v0) / 1.2, (v1 - v) / 1.2);
        const back = v => S.U(v) - (0.35 + 1.15 * Math.max(0, end(v))) - 0.12 * Math.sin(v * 1.7);
        //  Mặt cát không đổ bóng (K.surf thì có): bóng của chính nó làm cát xám đi.
        const sheet = (f, m) => { for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) K.face([f(i / n, j / m), f((i + 1) / n, j / m), f((i + 1) / n, (j + 1) / m), f(i / n, (j + 1) / m)], null, 0); };
        K.nofoot(() => {
            K.fine().col(AC.warm, 0.55).fill(hex || 0xe6d6ae);
            sheet((a, b) => { const v = v0 + (v1 - v0) * a, u = back(v) + (S.U(v) - back(v)) * b; return [u, Math.max(g(v), K.gy(u, v)) + 0.012, v]; }, 2);
            sheet((a, b) => { const v = v0 + (v1 - v0) * a, w = 0.95 * Math.max(0.15, end(v)); return [S.U(v) + w * b, g(v) + 0.012 + (S.SY - 0.03 - g(v)) * (b * (1.5 - 0.5 * b)), v]; }, 3);
        });
        K.fine().col(AC.trunk, 0.7).curve(t => { const v = v0 + (v1 - v0) * t; return [back(v), Math.max(g(v), K.gy(back(v), v)) + 0.04, v]; }, n);
        for (const [d, l] of [[1.05, 0.9], [1.5, 0.55]]) K.fine().col(AC.wake, l).curve(t => { const v = v0 + 0.8 + (v1 - v0 - 1.6) * t; return [S.U(v) + d + 0.08 * Math.sin(v * 2.3 + d * 5), S.SY + 0.02, v]; }, n);
    }
    //  Một chiếc kayak có người chèo (khung của nó: mũi theo +x).
    const KAYAK = hex => K => {
        const q = [[0.42, 0], [0.2, 0.085], [-0.2, 0.085], [-0.42, 0], [-0.2, -0.085], [0.2, -0.085]];
        K.fine().col(AC.line).fill(hex).extrude(q, -0.02, 0.1).person(0, 0.05, 0, 0.3, AC.red).col(AC.detail).seg(0.06, 0.13, -0.3, 0.06, 0.24, 0.3);
    };

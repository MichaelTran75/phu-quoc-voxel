    /*  SUỐI TRANH — theo ảnh (Wikimedia Commons): thác THẤP VÀ RỘNG, nước đổ thành
        màn qua gờ đá, nhiều tầng nối nhau giữa đá tảng (bản trước vẽ một thác cao
        mảnh). Thác đặt ở chỗ dốc nhất quanh ghim, đổ theo đúng hướng xuống dốc;
        số tầng lấy theo độ chênh địa hình. Có vũng thác, cầu gỗ, lối bậc đá. */
    function waterfall(K, s) {
        //  Ghim nằm ở đáy suối; thác thì ở vách. Dò quanh 10 pixel tìm chỗ dốc
        //  nhất, đặt thác ở đó và cho nước đổ theo đúng hướng xuống dốc.
        let best = 0, bx0 = s.px, by0 = s.py, gxB = 0, gzB = 1;
        for (let dy = -10; dy <= 10; dy++) for (let dx = -10; dx <= 10; dx++) {
            const x = s.px + dx, y = s.py + dy;
            if (!isLand(x, y) || dx * dx + dy * dy > 100) continue;
            const gx = eleAt(x + 1, y) - eleAt(x - 1, y), gz = eleAt(x, y + 1) - eleAt(x, y - 1), m = gx * gx + gz * gz;
            if (m > best) { best = m; bx0 = x; by0 = y; gxB = gx; gzB = gz; }
        }
        const yaw = Math.atan2(-gzB, -gxB), o = { px: bx0, py: by0 };
        const [ux, uy] = localPx(o, yaw, -1.2, 0), [dx2, dy2] = localPx(o, yaw, 2.6, 0);
        const D = Math.max(0.8, groundY(ux, uy) - groundY(dx2, dy2) + 0.07);
        const NT = Math.min(3, Math.max(1, Math.round(D / 0.9))), sh = (NT - 1) * 0.95;
        K.frame(bx0 - CX, 0, by0 - CZ, yaw);
        //  Mực nước từng tầng: cao hơn nóc ô khối cao nhất nằm dưới tầng đó, dò từ vũng thác ngược lên.
        const peak = (u0, u1, w) => { let m = -1e9; for (let u = u0; u <= u1 + 1e-6; u += 0.08) for (let v = -w; v <= w + 1e-6; v += 0.08) m = Math.max(m, K.gy(u, v)); return m; };
        const L = []; L[NT] = peak(0.1 + sh, 2.5 + sh, 1.1) + 0.08;
        for (let k = NT - 1; k >= 0; k--) L[k] = Math.max(peak(-0.8 + k * 0.95, 0.2 + k * 0.95, 1.85) + 0.06, L[k + 1] + 0.55);
        const bot = L[NT];
        const boulder = (u, y, v, r) => K.fill(FC.stone).rock(u, y - r * 0.25, v, r * 1.15, r * 1.35, u * 5 + v * 3);
        for (let k = 0; k < NT; k++) {
            const x0 = 0.15 + k * 0.95, yT = L[k], yB = L[k + 1], hw = 1.5 - 0.3 * (k % 2);
            K.coarse().col(AC.line).fill(0x7c6a54);                          // vách đá sau màn nước, khối đá đặc xuống tận đất
            { const w = 2 * hw + 0.7; let g = yB; for (let u = x0 - 0.75; u <= x0 - 0.05; u += 0.17) for (let v = -w / 2; v <= w / 2; v += 0.2) g = Math.min(g, K.gy(u, v)); K.block(x0 - 0.4, 0, 0.68, w, g, yT + 0.02 - g); for (const sv of [-1, 1]) for (const u of [x0 - 0.74, x0 - 0.06]) K.seg(u, g, sv * w / 2, u, yT + 0.02, sv * w / 2); }
            for (let i = 0; i < 8; i++) { const w = 2 * hw + 0.7, v0 = -hw - 0.35 + w * i / 8, v1 = v0 + w / 8, e = 0.08 * Math.sin(i * 2.7 + k), e2 = 0.08 * Math.sin((i + 1) * 2.7 + k), c0 = [x0 - 1, yB, 0]; K.fill(i % 2 ? 0x7c6a54 : 0x8b775e).face([[x0 + 0.1 + e, yB - 0.05, v0], [x0 + 0.1 + e2, yB - 0.05, v1], [x0 - 0.1 + e2, yT + 0.03, v1], [x0 - 0.1 + e, yT + 0.03, v0]], c0, 0).face([[x0 - 0.1 + e, yT + 0.03, v0], [x0 - 0.1 + e2, yT + 0.03, v1], [x0 - 0.75, yT + 0.03, v1], [x0 - 0.75, yT + 0.03, v0]], null, 0); }
            K.col(AC.water).fill(0xa9d3de).surf((f, b) => { const v = -hw + 2 * hw * b; return [x0 + 0.05 + 0.3 * f * f + 0.03 * Math.sin(b * 25), yT + 0.04 + (yB - yT) * f, v]; }, 5, 12, 0, 0).fill(0x6fb0c4).disc(x0 + 0.5, yB + 0.012, 0, 0.45, hw + 0.1, 16);
            K.coarse().col(AC.line)                                           // gờ đá gồ ghề
                .curve(f => [x0 - 0.12 + 0.07 * Math.sin(f * 17 + k), yT + 0.05 + 0.05 * Math.sin(f * 11 + k * 2), -hw - 0.35 + (2 * hw + 0.7) * f], 14);
            K.col(AC.water);                                                  // màn nước
            for (let i = 0; i <= 12; i++) {
                const v = -hw + 2 * hw * i / 12;
                K.curve(f => [x0 + 0.3 * f * f + 0.03 * Math.sin(f * 9 + i), yT + (yB - yT) * f, v + 0.03 * Math.sin(f * 7 + i * 1.3)], 5);
            }
            K.fine().col(AC.water, 0.7).ell(x0 + 0.5, yB + 0.02, 0, 0.4, hw, 16);                // bọt chân thác
            K.coarse().col(AC.line, 0.85);
            for (const sv of [-1, 1]) boulder(x0 + 0.25, yB, sv * (hw + 0.4), 0.32).fine().col(AC.line, 0.7), boulder(x0 - 0.3, yT, sv * (hw + 0.2), 0.22), K.coarse().col(AC.line, 0.85);
        }
        const PC = 1.35 + sh, rim = (a, e) => { const r = 1.05 + 0.12 * Math.sin(a * 3 + 1) + e; return [PC + Math.cos(a) * r, Math.sin(a) * r * 1.12]; };
        K.coarse().col(AC.water).face(Array.from({ length: 24 }, (_, i) => { const [u, v] = rim(i / 12 * Math.PI, 0); return [u, bot + 0.02, v]; }), null, 0).curve(f => { const [u, v] = rim(f * Math.PI * 2, 0); return [u, bot + 0.025, v]; }, 28);
        for (let i = 0; i < 15; i++) {                                         // đá tảng quây vũng, chân đá cắm xuống đất
            const a = -2.1 + 4.2 * i / 14, [u, v] = rim(a, 0.1); if (Math.abs(a) < 0.25) continue; const g = Math.min(bot, K.gy(u, v)), r = 0.24 + 0.09 * Math.abs(Math.sin(i * 2.3));
            K.coarse().col(AC.line, 0.8).fill(i % 3 ? FC.stone : 0x7c6a54).rock(u, g - 0.1, v, r * (1 + 0.35 * (bot - g)), bot - g + 0.22 + r * 0.5, i * 7 + 3);
        }
        const yS = K.gy(PC + 1.6, 0) + 0.05;                                   // nước tràn ra suối
        K.coarse().col(AC.water).fill(0xa9d3de).surf((f, b) => [PC + 1.0 + 0.55 * f, bot + 0.05 + (yS - bot) * f * f, -0.24 + 0.48 * b], 5, 3, 1, 0);
        let yC = null;                                                           // suối: mỗi mảnh nằm trên nóc ô, chỗ hụt bậc có mặt nước đứng
        for (let i = 0; i < 24; i++) { const p = (f, s) => { const u = 3.3 + sh + f * 6.2; return [u, 0.35 * Math.sin(f * 4) + s * 0.24]; }, a = p(i / 24, -1), b = p((i + 1) / 24, -1), c1 = p((i + 1) / 24, 1), d = p(i / 24, 1), y = K.gy((a[0] + b[0]) / 2, (a[1] + d[1]) / 2) + 0.04; if (yC !== null && Math.abs(y - yC) > 0.01) K.face([[a[0], yC, a[1]], [d[0], yC, d[1]], [d[0], y, d[1]], [a[0], y, a[1]]], null, 0); yC = y; K.face([a, b, c1, d].map(q => [q[0], y, q[1]]), null, 0); }                    // vũng thác
        K.fine().col(AC.water, 0.7).ell(PC, bot + 0.03, 0, 0.6, 0.65, 14)
            .drape(f => [3.5 + sh + f * 6, 0.35 * Math.sin(f * 4)], 24, 0.05);                  // suối chảy tiếp
        K.col(AC.detail, 0.85);
        const b0 = 4.3 + sh, b1 = 4.9 + sh, gB = K.gy(4.6 + sh, 0) + 0.55;                       // cầu gỗ qua suối
        K.coarse().col(AC.trunk).fill(FC.wood).box((b0 + b1) / 2, 0, b1 - b0, 2.6, gB - 0.08, 0.08);
        K.micro(); for (let v = -1.2; v <= 1.21; v += 0.1) K.seg(b0, gB, v, b1, gB, v);
        for (const u of [b0, b1]) { K.coarse().rail([[u, gB, -1.25], [u, gB, 0], [u, gB, 1.25]], 0.36, 0.14); for (const v of [-1.2, 1.2]) K.coarse().box(u, v, 0.09, 0.09, gB - 0.75, 0.75); }
        //  Bậc đá lên đỉnh thác: mỗi bậc là khối đặc từ đất lên, dốc dần tới từng bậc địa hình.
        const NS = 10 + NT * 2, us = i => 2.4 + sh - i * 0.28, gs = Array.from({ length: NS }, (_, i) => Math.max(...[-0.14, 0, 0.14].flatMap(a => [2.1, 2.4, 2.7].map(v => K.gy(us(i) + a, v)))));
        for (let i = 0; i < NS; i++) {
            let y = gs[i]; for (let j = i + 1; j < NS; j++) y = Math.max(y, gs[j] - 0.17 * (j - i));
            K.coarse().col(AC.detail).fill(FC.stone).box(us(i), 2.4, 0.28, 0.6, gs[i], y - gs[i] + 0.06);
        }
        K.coarse().col(AC.line, 0.8);
        for (const [u, v, r] of [[1.2 + sh, -1.9, 0.3], [2.9 + sh, 1.6, 0.26], [3.3 + sh, -1.3, 0.34], [2.3 + sh, -1.7, 0.2]]) boulder(u, K.gy(u, v), v, r);
    }


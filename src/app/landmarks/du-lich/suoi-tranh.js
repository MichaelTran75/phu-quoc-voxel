    /*  SUỐI TRANH — vách đá, thác nước chảy theo đúng hướng dốc của địa hình tại
        chỗ, vũng thác, cầu gỗ bắc qua suối, lối bậc thang. */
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
        const top = groundY(ux, uy) + 0.15, bot = Math.min(top - 1.6, groundY(dx2, dy2) + 0.08);
        K.frame(bx0 - CX, 0, by0 - CZ, yaw).coarse().col(AC.line);
        K.poly([[-0.6, top, -1.8], [0.0, top + 0.12, -0.9], [0.15, top + 0.06, 0], [0.0, top + 0.1, 0.9], [-0.5, top, 1.8]]);   // mép vách
        K.col(AC.water);
        for (let i = 0; i < 7; i++) {                                         // bảy dải nước đổ, cong ra theo quán tính
            const v = -1.05 + i * 0.35;
            K.curve(f => [0.15 + 1.2 * f * f + 0.05 * Math.sin(f * 9 + i), top + (bot - top) * f, v + 0.05 * Math.sin(f * 7 + i * 1.3)], 12);
        }
        K.ell(1.9, bot + 0.02, 0, 1.6, 1.3, 22);                               // vũng thác
        K.fine().col(AC.water, 0.7).ell(1.9, bot + 0.03, 0, 0.9, 0.7, 14).ell(1.9, bot + 0.03, 0, 0.45, 0.35, 10)
            .drape(f => [3.5 + f * 6, 0.35 * Math.sin(f * 4)], 24, 0.05);    // suối chảy tiếp
        K.col(AC.detail, 0.85);
        const gB = K.gy(4.6, 0) + 0.55;                                       // cầu gỗ qua suối
        for (const u of [4.3, 4.9]) K.seg(u, gB, -1.3, u, gB, 1.3);
        for (let v = -1.2; v <= 1.21; v += 0.3) K.seg(4.3, gB, v, 4.9, gB, v);
        for (const u of [4.3, 4.9]) K.seg(u, gB + 0.4, -1.2, u, gB + 0.4, 1.2).seg(u, gB, -1.2, u, gB + 0.4, -1.2).seg(u, gB, 1.2, u, gB + 0.4, 1.2);
        for (let i = 0; i < 8; i++) {                                         // bậc đá lên đỉnh thác
            const u = 1.6 - i * 0.28, g = K.gy(u, 2.2) + 0.05;
            K.seg(u, g, 1.9, u, g, 2.5);
        }
        K.coarse().col(AC.line, 0.8);
        for (const [u, v] of [[0.6, -1.6], [1.0, 1.7], [3.2, -1.3]]) { const g = K.gy(u, v); K.box(u, v, 0.4, 0.35, g, 0.25); }   // đá tảng
    }


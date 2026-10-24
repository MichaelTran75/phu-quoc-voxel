    /*  LÀNG CHÀI — cầu tàu gỗ vươn ra biển (mép mặt cầu, lan can, ván, cọc, đầu chữ
        T), nhà sàn mái dốc dựng trên cọc hai bên, thuyền neo dọc cầu (vài chiếc có
        dàn đèn câu mực), giàn phơi trên bờ. Rạch Vẹm có thêm sao biển dưới nước
        nông — đặc sản làm nên tên "làng chài sao biển". */
    function fishingVillage(K, lon, lat, kind) {
        const [px0, py0] = snapLand(...lonLatToPx(lon, lat));
        const c = coastSite(px0, py0), yaw = c.sea, SY = SEA_Y(), dk = SY + 1.3;
        const LEN = kind === 'river' ? 15 : 26;
        K.frame(c.x, 0, c.z, yaw);
        K.coarse().col(AC.line);
        for (const v of [-0.45, 0.45]) K.seg(-1, Math.max(dk, c.y), v, LEN, dk, v);
        K.rect(LEN - 2.4, -2, LEN + 0.6, 2, dk);
        for (let u = 1; u <= LEN; u += 2) for (const v of [-0.45, 0.45]) K.seg(u, SY - 1.0, v, u, dk, v);
        K.fine().col(AC.detail, 0.8);
        for (const v of [-0.42, 0.42]) K.seg(-1, Math.max(dk, c.y) + 0.45, v, LEN - 2.4, dk + 0.45, v);
        for (let u = -0.6; u < LEN; u += 0.6) K.seg(u, dk, -0.45, u, dk, 0.45);
        //  Nhà sàn hai bên cầu.
        for (let i = 0; i < 6 && 6 + i * 3 < LEN - 3; i++) {
            const u = 6 + i * 3, v = (i % 2 ? 1 : -1) * 2.2;
            K.coarse().col(AC.line).rect(u - 1.1, v - 1, u + 1.1, v + 1, dk);
            for (const [a, b] of [[-1, -0.9], [1, -0.9], [1, 0.9], [-1, 0.9]]) K.seg(u + a, SY - 1.0, v + b, u + a, dk, v + b);
            K.box(u, v, 1.9, 1.6, dk, 0.95).col(AC.roof).gable(u, v, 1.9, 1.6, dk + 0.95, 0.7, 0.2);
            K.fine().col(AC.detail, 0.8).seg(u - 0.2, dk, v - Math.sign(v) * 0.8, u - 0.2, dk + 0.7, v - Math.sign(v) * 0.8)
                .seg(u + 0.2, dk, v - Math.sign(v) * 0.8, u + 0.2, dk + 0.7, v - Math.sign(v) * 0.8)
                .seg(u - 0.35, dk, v - Math.sign(v) * 0.45, u - 0.35, dk, v - Math.sign(v) * 1.0).seg(u + 0.35, dk, v - Math.sign(v) * 0.45, u + 0.35, dk, v - Math.sign(v) * 1.0);
        }
        //  Thuyền neo dọc cầu: hướng mũi ra biển, đóng dấu từ hình mẫu.
        const hx = Math.cos(yaw), hz = Math.sin(yaw);
        const moor = [[LEN - 4.5, 3.4, 1], [LEN - 0.8, -3.0, 1], [LEN - 9, -3.6, 0], [LEN + 2.2, 0.0, 1], [4, 3.4, 0]];
        for (const [u, v, squid] of moor) {
            if (u > LEN + 3) continue;
            const wx = K.wx(u, v), wz = K.wz(u, v);
            K.frame(0, 0, 0, 0).coarse().col(AC.line).stamp(SHP_FISH, wx, SY, wz, hx, hz, 1.5, 0, 7);
            K.fine().col(AC.detail, 0.85).stamp(SHP_FISH, wx, SY, wz, hx, hz, 1.5, 7);
            if (squid) K.col(AC.warm).stamp(SHP_SQUID, wx, SY, wz, hx, hz, 1.5);
            K.frame(c.x, 0, c.z, yaw);
        }
        //  Giàn phơi cá, mực trên bờ.
        K.fine().col(AC.detail, 0.75);
        for (const v of [-4, 0, 4]) {
            const [x, y] = localPx(c, yaw, -3, v);
            if (!isLand(x, y)) continue;
            const g = groundY(x, y);
            K.rect(-3.9, v - 0.1, -2.1, v + 0.1, g + 0.8);
            for (const u of [-3.8, -2.2]) K.seg(u, g, v, u, g + 0.8, v);
            for (let j = 1; j <= 3; j++) K.seg(-3.9, g + 0.8 - j * 0.15, v, -2.1, g + 0.8 - j * 0.15, v);
        }
        if (kind === 'starfish') {
            K.col(AC.star, 0.95);
            _sd = 20261011;
            for (let i = 0; i < 14; i++) {
                const u = rnd(3, 20), v = rnd(-9, 9), r = rnd(0.25, 0.4), rot = rnd(0, 6.28);
                const [x, y] = localPx(c, yaw, u, v);
                if (isLand(x, y)) continue;
                const pts = [];
                for (let k = 0; k < 10; k++) { const a = rot + k / 10 * Math.PI * 2, rr = k % 2 ? r * 0.42 : r; pts.push([u + Math.cos(a) * rr, SY + 0.03, v + Math.sin(a) * rr]); }
                K.poly(pts, true);
            }
        }
    }


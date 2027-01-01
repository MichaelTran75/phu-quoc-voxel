    /*  LÀNG CHÀI — cầu tàu gỗ vươn ra biển (mép mặt cầu, lan can, ván, cọc, đầu chữ
        T), nhà sàn mái dốc dựng trên cọc hai bên, thuyền neo dọc cầu (vài chiếc có
        dàn đèn câu mực), giàn phơi trên bờ. Rạch Vẹm có thêm sao biển dưới nước
        nông — đặc sản làm nên tên "làng chài sao biển". */
    function fishingVillage(K, lon, lat, kind) {
        const [px0, py0] = snapLand(...lonLatToPx(lon, lat));
        const c = coastSite(px0, py0), yaw = c.sea, SY = SEA_Y(), dk = SY + 1.3;
        const LEN = kind === 'river' ? 15 : 26;
        K.frame(c.x, 0, c.z, yaw);
        //  Cầu gỗ: mặt ván đặc trên dầm, cọc tròn, lan can.
        const yd = u => u < 0 ? dk + (Math.max(dk, c.y) - dk) * -u : dk;
        K.coarse().col(AC.line).fill(FC.wood);
        for (const [u0, u1, b] of [[-1, 0, 0.45], [0, LEN - 2.4, 0.45], [LEN - 2.4, LEN + 0.6, 2]]) {
            const y0 = yd(u0), y1 = yd(u1), q = [[u0, y0, -b], [u1, y1, -b], [u1, y1, b], [u0, y0, b]];
            K.plate(q).cast(q);
            for (let i = 0; i < 4; i++) { const p = q[i], r = q[(i + 1) % 4]; K.plate([p, r, [r[0], r[1] - 0.12, r[2]], [p[0], p[1] - 0.12, p[2]]], [(u0 + u1) / 2, y1, 0]); }
        }
        const post = (u, v, y) => K.skin(u, v, [[0.06, SY - 1.0], [0.05, y]], 6).seg(u, SY - 1.0, v, u, y, v);
        K.col(AC.trunk);
        for (let u = 1; u <= LEN - 2; u += 2) for (const v of [-0.4, 0.4]) post(u, v, dk);
        for (const u of [LEN - 2.2, LEN - 0.9, LEN + 0.4]) for (const v of [-1.8, 1.8]) post(u, v, dk);
        for (const v of [-0.42, 0.42]) K.col(AC.detail).rail(Array.from({ length: 13 }, (_, i) => { const u = -1 + (LEN - 1.4) * i / 12; return [u, yd(u), v]; }), 0.42, 0.45);
        K.fine().col(AC.trunk, 0.8);
        for (let u = -0.8; u < LEN + 0.6; u += 0.2) { K.micro(); const b = u > LEN - 2.4 ? 2 : 0.45; K.seg(u, yd(u), -b, u, yd(u), b); }
        //  Nhà sàn hai bên cầu: sàn ván, vách ván đứng, mái tôn đỏ/lá, hiên có lan can.
        for (let i = 0; i < 6 && 6 + i * 3 < LEN - 3; i++) {
            const u = 6 + i * 3, v = (i % 2 ? 1 : -1) * 2.2, sv = Math.sign(v), W = [AC.blue, AC.warm, AC.green][i % 3], face = K.on(u, v, sv > 0 ? 3 : 1, 0.6);
            K.coarse().col(AC.trunk);
            for (const a of [-1, 0, 1]) for (const b of [-0.9, 0, 0.9]) post(u + a, v + b, dk);
            K.col(AC.line).fill(FC.wood).box(u, v, 2.2, 2.0, dk - 0.08, 0.08).col(W).box(u, v + sv * 0.1, 1.8, 1.2, dk, 0.85);
            K.micro().col(AC.detail, 0.5); for (let k = -8; k <= 8; k++) for (const e of [-0.602, 0.602]) K.seg(u + k * 0.105, dk, v + sv * 0.1 + e, u + k * 0.105, dk + 0.85, v + sv * 0.1 + e);
            const P = (w, y, o) => { const p = face(w, y, o); return [p[0], p[1], p[2] + sv * 0.1]; };
            K.fine().col(AC.detail).pane(P, -0.45, dk, 0.36, 0.66, { door: true, mul: [2, 3], fill: FC.wood }).pane(P, 0.3, dk + 0.28, 0.5, 0.34, { mul: [4, 2] });
            K.coarse().col(i % 2 ? AC.roof : AC.trunk).fill(i % 2 ? FC.roof : FC.thatch).gable(u, v, 1.9, 1.7, dk + 0.85, 0.62, 0.2);
            K.col(AC.trunk); for (const a of [-0.95, 0.95]) K.box(u + a, v - sv * 0.88, 0.06, 0.06, dk, 0.85);
            K.col(AC.detail).rail([[u - 1.05, dk, v - sv * 0.95], [u + 0.1, dk, v - sv * 0.95]], 0.3, 0.12);
            K.col(AC.line).fill(FC.wood).box(u + 0.6, sv * 0.82, 0.5, 0.78, dk - 0.06, 0.06);             // cầu ván nối nhà với cầu chính
        }
        //  Thuyền neo dọc cầu: hướng mũi ra biển, đóng dấu từ hình mẫu.
        const hx = Math.cos(yaw), hz = Math.sin(yaw);
        const moor = [[LEN - 4.5, 3.4, 1], [LEN - 0.8, -3.0, 1], [LEN - 9, -3.6, 0], [LEN + 2.2, 0.0, 1], [4, 3.4, 0]];
        for (const [u, v, squid] of moor) {
            if (u > LEN + 3) continue;
            const wx = K.wx(u, v), wz = K.wz(u, v);
            K.frame(wx, SY, wz, Math.atan2(hz, hx), 1.5);
            MODEL.fish(K, squid);
            K.frame(c.x, 0, c.z, yaw);
        }
        //  Giàn phơi cá, mực trên bờ.
        K.fine().col(AC.detail, 0.75);
        for (const v of [-4, 0, 4]) {
            const [x, y] = localPx(c, yaw, -3, v);
            if (!isLand(x, y)) continue;
            const g = Math.max(K.gy(-3.8, v), K.gy(-3, v), K.gy(-2.2, v));
            K.fill(FC.wood); for (const u of [-3.8, -2.2]) K.box(u, v, 0.06, 0.06, g, 0.8);
            for (const y of [0.62, 0.8]) for (let k = 0; k < 12; k++) K.keep(() => K.micro().col(k % 3 ? AC.detail : AC.roof).plate([[-3.7 + k * 0.125, g + y, v], [-3.63 + k * 0.125, g + y, v], [-3.65 + k * 0.125, g + y - 0.14, v], [-3.68 + k * 0.125, g + y - 0.14, v]]));   // cá, mực treo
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
                K.fill(FC.roof).poly(pts, true);
                for (let k = 0; k < 5; k++) K.face([pts[k * 2], pts[k * 2 + 1], [u, SY + 0.09, v]], [u, SY - 1, v], 0).face([pts[k * 2], pts[(k * 2 + 9) % 10], [u, SY + 0.09, v]], [u, SY - 1, v], 0);
            }
        }
    }


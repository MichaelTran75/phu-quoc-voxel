    /*  CẢNG — cầu cảng nhô ra theo đúng hướng ra biển tại chỗ, có cọc, cột bích,
        đầu chữ T; mỗi cảng mang đúng "tính cách" của nó: An Thới có tàu cao tốc
        cập, Bãi Vòng có cầu dẫn ro-ro và phà chở xe, Dương Đông có tàu du lịch
        quốc tế 5 sao neo dọc bến, hai cảng cá có đê chắn sóng và đội thuyền neo. */
    function port(K, s, kind) {
        const c = coastSite(s.px, s.py), yaw = c.sea, SY = SEA_Y(), dk = SY + 0.8;
        const hx = Math.cos(yaw), hz = Math.sin(yaw);
        K.frame(c.x, 0, c.z, yaw);
        const jetty = (len, w, tw) => {
            K.coarse().col(AC.line);
            for (const v of [-w / 2, w / 2]) K.seg(-0.5, Math.max(dk, c.y), v, len, dk, v);
            if (tw) K.rect(len, -tw / 2, len + 1.6, tw / 2, dk);
            K.fine().col(AC.detail, 0.75);
            for (let u = 1; u < len; u += 1.5) for (const v of [-w / 2, w / 2]) K.seg(u, SY - 0.8, v, u, dk, v);
            for (let u = 2; u < len; u += 2) for (const v of [-w / 2, w / 2]) K.seg(u, dk, v, u, dk + 0.18, v);
        };
        const shed = (u, v, w, d, h) => {
            const [x, y] = localPx(c, yaw, u, v);
            if (!isLand(x, y)) return;
            const g = footY(x, y, 2);
            K.coarse().col(AC.line).box(u, v, w, d, g, h).col(AC.roof).gable(u, v, w, d, g + h, 0.45, 0.15);
            K.fine().col(AC.glass, 0.8).mullions(u, v, w, d, g, h, 0.5, [1]);
        };
        const ship = (shape, u, v, s, dirSign) => {
            const wx = K.wx(u, v), wz = K.wz(u, v);
            const ux = Math.cos(yaw + Math.PI / 2) * dirSign, uz = Math.sin(yaw + Math.PI / 2) * dirSign;   // neo dọc bến (song song bờ)
            K.frame(0, 0, 0, 0).coarse().col(AC.line).stamp(shape, wx, SY, wz, ux, uz, s);
            K.frame(c.x, 0, c.z, yaw);
        };
        if (kind === 'ferry') {                                               // An Thới
            jetty(9, 1.2, 6);
            ship(SHP_FERRY, 11.5, 0, 1.9, 1);
            shed(-3.2, 0, 2, 4, 1.1);
        } else if (kind === 'roro') {                                         // Bãi Vòng
            jetty(8, 1.4, 5);
            K.coarse().col(AC.line).seg(9.6, dk, -1.2, 11.2, SY - 0.1, -1.0).seg(9.6, dk, 1.2, 11.2, SY - 0.1, 1.0);
            //  Phà ro-ro: thân hộp, cầu dẫn đuôi hạ xuống, buồng lái ở mũi.
            const wx = K.wx(14.6, 0), wz = K.wz(14.6, 0);
            K.frame(0, 0, 0, 0).col(AC.line);
            const rox = [[-3, -1], [3, -1], [3.6, 0], [3, 1], [-3, 1]];
            K.poly(rox.map(([u, q]) => [wx + hx * u - hz * q, SY + 0.45, wz + hz * u + hx * q]), true);
            K.poly(rox.map(([u, q]) => [wx + hx * u - hz * q, SY + 0.1, wz + hz * u + hx * q]), true);
            K.box(wx + hx * 2.4, wz + hz * 2.4, 1.0, 1.0, SY + 0.45, 0.8);
            K.fine().col(AC.detail, 0.8);
            for (let u = -2.5; u <= 1.5; u += 0.5) K.seg(wx + hx * u - hz * -0.9, SY + 0.46, wz + hz * u + hx * -0.9, wx + hx * u - hz * 0.9, SY + 0.46, wz + hz * u + hx * 0.9);
            K.frame(c.x, 0, c.z, yaw);
            shed(-3, -2.5, 2.2, 3.2, 1.0);
            const [x, y] = localPx(c, yaw, -4, 3);
            if (isLand(x, y)) {
                const g = groundY(x, y) + 0.02;
                K.fine().col(AC.detail, 0.5).rect(-6, 1.5, -2.5, 4.5, g);
                for (let v = 1.5; v <= 4.51; v += 0.5) K.seg(-6, g, v, -4.8, g, v);
            }
        } else if (kind === 'cruise') {                                       // Dương Đông quốc tế
            jetty(10, 1.2, 0);
            K.coarse().col(AC.line).rect(10, -8, 11.6, 8, dk);
            cruiseShip(K, K.wx(13.0, 0), K.wz(13.0, 0), Math.cos(yaw + Math.PI / 2), Math.sin(yaw + Math.PI / 2));
            K.frame(c.x, 0, c.z, yaw);
            const [x, y] = localPx(c, yaw, -3, 0);
            if (isLand(x, y)) {
                const g = footY(x, y, 2);
                K.coarse().col(AC.line).box(-3, 0, 2.2, 5, g, 1.0);
                K.curve(f => { const v = -2.9 + 5.8 * f; return [-3, g + 1.25 + 0.2 * Math.sin(v * 1.6), v]; }, 16);
                K.fine().col(AC.glass, 0.85).mullions(-3, 0, 2.2, 5, g, 1.0, 0.45, [1]);
            }
        } else {                                                              // cảng cá
            jetty(5, 1.0, 0);
            K.coarse().col(AC.line).curve(f => { const a = -0.9 + 1.5 * f; return [3 + Math.cos(a) * 7, SY + 0.3, Math.sin(a) * 7 - 2]; }, 16);
            K.fine().col(AC.detail, 0.75).curve(f => { const a = -0.9 + 1.5 * f; return [3 + Math.cos(a) * 7.4, SY + 0.1, Math.sin(a) * 7.4 - 2]; }, 16);
            for (let i = 0; i < 7; i++) {
                const v = -4.2 + i * 1.2, u = 2.2 + (i % 2) * 0.4, wx = K.wx(u, v), wz = K.wz(u, v);
                K.frame(0, 0, 0, 0).coarse().col(AC.line).stamp(SHP_FISH, wx, SY, wz, hx, hz, 1.1, 0, 7);
                K.fine().col(AC.detail, 0.8).stamp(SHP_FISH, wx, SY, wz, hx, hz, 1.1, 7);
                if (i % 3 === 0) K.col(AC.warm).stamp(SHP_SQUID, wx, SY, wz, hx, hz, 1.1);
                K.frame(c.x, 0, c.z, yaw);
            }
            const [x, y] = localPx(c, yaw, -2.6, 0);
            if (isLand(x, y)) {                                               // chợ cá: mái lớn, cột trống
                const g = footY(x, y, 2);
                K.coarse().col(AC.roof).gable(-2.6, 0, 3.6, 2.2, g + 0.9, 0.6, 0.2);
                K.col(AC.line);
                for (const [u, v] of [[-1.7, -1.0], [1.7, -1.0], [1.7, 1.0], [-1.7, 1.0], [0, -1.0], [0, 1.0]]) K.seg(-2.6 + u * 0.95, g, v, -2.6 + u * 0.95, g + 0.9, v);
            }
        }
    }

    //  Tàu du lịch quốc tế neo dọc bến: thân, 6 tầng boong bậc thang, vách ban
    //  công, ống khói, xuồng cứu sinh, cột ăng-ten.
    function cruiseShip(K, x, z, hx, hz) {
        const SY = SEA_Y(), L = 7.0, B = 1.0;
        const P = (u, y, q) => [x + hx * u - hz * q, SY + y, z + hz * u + hx * q];
        K.frame(0, 0, 0, 0).coarse().col(AC.detail);
        const hull = [[L, 0], [L * 0.8, -B], [-L * 0.95, -B], [-L, -B * 0.6], [-L, B * 0.6], [-L * 0.95, B], [L * 0.8, B]];
        K.poly(hull.map(([u, q]) => P(u, 0.9, q)), true).poly(hull.map(([u, q]) => P(u * 0.98, 0.05, q * 0.9)), true);
        K.seg(...P(L, 0.9, 0), ...P(L * 0.93, 0.05, 0));
        const decks = [[0.9, -6.3, 5.4], [1.25, -6.0, 5.0], [1.6, -5.6, 4.6], [1.95, -5.0, 4.0], [2.3, -4.0, 3.0], [2.65, -2.6, 1.6]];
        for (const [y, u0, u1] of decks) K.poly([P(u0, y, -B * 0.92), P(u1, y, -B * 0.92), P(u1 + 0.4, y, 0), P(u1, y, B * 0.92), P(u0, y, B * 0.92)], true);
        K.box(...[x + hx * -3.2, z + hz * -3.2], 0.8, 0.8, SY + 2.65, 0.7);
        K.seg(...P(-0.5, 2.65, 0), ...P(-0.5, 3.6, 0));
        K.fine().col(AC.detail, 0.7);
        for (let u = -6; u < 5; u += 0.35) for (const q of [-B * 0.92, B * 0.92]) K.seg(...P(u, 0.9, q), ...P(u, 1.6, q));
        K.col(AC.warm, 0.95);
        for (let u = -4.5; u <= 3.5; u += 1.0) for (const q of [-1.02, 1.02]) K.seg(...P(u, 0.7, q), ...P(u + 0.6, 0.7, q));
        K.col(AC.line);
    }


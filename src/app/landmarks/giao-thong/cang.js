    /*  CẢNG — cầu cảng nhô ra theo đúng hướng ra biển tại chỗ, có cọc, cột bích,
        đầu chữ T; mỗi cảng mang đúng "tính cách" của nó: An Thới có tàu cao tốc
        cập, Bãi Vòng có cầu dẫn ro-ro và phà chở xe, Dương Đông có tàu du lịch
        quốc tế 5 sao neo dọc bến, hai cảng cá có đê chắn sóng và đội thuyền neo. */
    const PORT_TIP = {};
    //  Phà chở xe: gốc ở giữa thân, mũi theo +x, y = 0 là mặt nước.
    function roroFerry(K) {
        K.coarse().col(AC.blue).extrude([[-3, -1], [2.8, -1], [3.6, -0.35], [3.6, 0.35], [2.8, 1], [-3, 1]], -0.1, 0.5);
        K.col(AC.line).fill(0x7d827c).extrude([[-3, -0.94], [2.7, -0.94], [3.4, -0.32], [3.4, 0.32], [2.7, 0.94], [-3, 0.94]], 0.4, 0.03);
        for (const s of [-0.97, 0.97]) K.fill(FC.white).box(-0.4, s, 5.0, 0.07, 0.42, 0.34);             // be mạn
        K.box(2.2, 0, 0.9, 1.7, 0.43, 0.5).box(2.25, 0, 0.7, 1.4, 0.93, 0.3).fine().col(AC.detail).openings(2.25, 0, 0.7, 1.4, 0.93, 0.3, { step: 0.2, ww: 0.17, hh: 0.16, sill: 0.08, mul: [1, 1] }).openings(2.2, 0, 0.9, 1.7, 0.43, 0.5, { sides: [1, 3], step: 0.25, mul: [1, 1] });
        K.coarse().col(AC.red).box(2.0, -0.4, 0.2, 0.2, 1.23, 0.3).box(2.0, 0.4, 0.2, 0.2, 1.23, 0.3).col(AC.line).seg(2.4, 1.23, 0, 2.4, 1.9, 0);
        for (let i = 0; i < 5; i++) for (const q of [-0.5, 0.05, 0.55]) if ((i * 3 + q * 10 | 0) % 4) {  // xe trên boong
            const big = i % 3 === 0 && q < 0;
            K.fine().col([AC.red, AC.line, AC.blue, AC.warm][(i + (q > 0 ? 1 : 0)) % 4]).box(-2.4 + i * 0.85, q, big ? 0.7 : 0.4, 0.24, 0.45, big ? 0.32 : 0.12);
            if (!big) K.fill(FC.dark).box(-2.42 + i * 0.85, q, 0.2, 0.2, 0.57, 0.08);
        }
        K.coarse().col(AC.warm).fill(0x7d827c).plate([[-3, 0.42, -0.7], [-3, 0.42, 0.7], [-3.9, 0.75, 0.7], [-3.9, 0.75, -0.7]]);
    }
    function port(K, s, kind) {
        const c = coastSite(s.px, s.py), yaw = c.sea, SY = SEA_Y(), dk = SY + 0.8;
        const hx = Math.cos(yaw), hz = Math.sin(yaw);
        K.frame(c.x, 0, c.z, yaw);
        //  Chỗ tuyến tàu bắt đầu: ngay ngoài tàu đang cập; cảng cá thì qua cửa đê.
        const tip = { ferry: [13.6, 0], roro: [19, 0], cruise: [15, 0], fish: [6.5, 6.5], mole: [15, 0] }[kind];
        PORT_TIP[s.it.name] = [K.wx(...tip), K.wz(...tip)];
        const jetty = (len, w, tw) => {
            //  Mặt cầu bê tông dày 0,16 trên dầm và cọc tròn; đệm va, cột bích, đèn.
            const y0 = Math.max(dk, c.y);
            K.coarse().col(AC.line).fill(FC.white);
            for (let k = 0; k < 6; k++) { const a = -0.5 + (len + 0.5) * k / 6, b = -0.5 + (len + 0.5) * (k + 1) / 6, ya = y0 + (dk - y0) * k / 6, yb = y0 + (dk - y0) * (k + 1) / 6, m = [(a + b) / 2, dk - 1, 0];
                K.face([[a, ya, -w / 2], [b, yb, -w / 2], [b, yb, w / 2], [a, ya, w / 2]], m, 0);
                for (const v of [-w / 2, w / 2]) K.face([[a, ya - 0.16, v], [b, yb - 0.16, v], [b, yb, v], [a, ya, v]], m, 0).seg(a, ya, v, b, yb, v).seg(a, ya - 0.16, v, b, yb - 0.16, v); }
            K.cast([[-0.5, y0, -w / 2], [-0.5, y0, w / 2], [len, dk, -w / 2], [len, dk, w / 2]]);
            if (tw) K.box(len + 0.8, 0, 1.6, tw, dk - 0.18, 0.18);
            const pile = (u, v) => K.fine().col(AC.detail).fill(FC.stone).turn(u, v, [[0.09, SY - 0.8], [0.09, dk - 0.16]], 8, { rings: [], ribs: 2 });
            for (let u = 1; u < len; u += 1.5) for (const v of [-w * 0.38, w * 0.38]) pile(u, v);
            if (tw) for (const u of [len + 0.25, len + 1.35]) for (let v = -tw / 2 + 0.3; v <= tw / 2 - 0.29; v += 1.1) pile(u, v);
            const bol = (u, v) => K.fine().col(AC.warm).turn(u, v, [[0.05, dk], [0.04, dk + 0.12], [0.08, dk + 0.15], [0, dk + 0.19]], 7, { rings: [2] });
            for (let u = 2; u < len; u += 2) for (const v of [-w / 2 + 0.1, w / 2 - 0.1]) bol(u, v);
            if (tw) for (let v = -tw / 2 + 0.4; v <= tw / 2 - 0.39; v += 0.9) { bol(len + 1.48, v); K.fine().col(AC.detail).fill(FC.dark).box(len + 1.66, v + 0.3, 0.1, 0.14, dk - 0.42, 0.42); }
            for (let u = 1.5; u < len; u += 3) { K.coarse().col(AC.line).seg(u, dk, w / 2 - 0.06, u, dk + 1.1, w / 2 - 0.06).seg(u, dk + 1.1, w / 2 - 0.06, u, dk + 1.14, w / 2 - 0.4).fine().col(AC.warm).box(u, w / 2 - 0.42, 0.07, 0.14, dk + 1.1, 0.03); }
            K.micro().col(AC.detail, 0.5); for (let u = 0.5; u < len; u += 0.5) K.seg(u, dk + (y0 - dk) * Math.max(0, 1 - (u + 0.5) / (len + 0.5)) + 0.003, -w / 2, u, dk + (y0 - dk) * Math.max(0, 1 - (u + 0.5) / (len + 0.5)) + 0.003, w / 2);
        };
        const shed = (u, v, w, d, h) => {
            const [x, y] = localPx(c, yaw, u, v);
            if (!isLand(x, y)) return;
            const g = footY(x, y, 2);
            K.coarse().col(AC.line).box(u, v, w, d, g, h).col(AC.roof).gable(u, v, w, d, g + h, 0.45, 0.15);
            K.fine().col(AC.detail).openings(u, v, w, d, g, h, { sides: [1, 3], step: 0.45, mul: [3, 2] }).openings(u, v, w, d, g, h, { sides: [0, 2], step: 0.8, ww: 0.5, hh: h * 0.7, sill: 0, door: true, mul: [5, 4], fill: 0x55666b });
        };
        const ship = (model, u, v, s, dirSign) => {
            const wx = K.wx(u, v), wz = K.wz(u, v);
            const ux = Math.cos(yaw + Math.PI / 2) * dirSign, uz = Math.sin(yaw + Math.PI / 2) * dirSign;   // neo dọc bến (song song bờ)
            K.frame(wx, SY, wz, Math.atan2(uz, ux), s);
            model(K);
            K.frame(c.x, 0, c.z, yaw);
        };
        if (kind === 'ferry') {                                               // An Thới
            jetty(9, 1.2, 6);
            ship(MODEL.ferry, 11.5, 0, 1.9, 1);
            shed(-3.2, 0, 2, 4, 1.1);
        } else if (kind === 'roro') {                                         // Bãi Vòng
            jetty(8, 1.4, 5);
            K.coarse().col(AC.line).seg(9.6, dk, -1.2, 11.2, SY - 0.1, -1.0).seg(9.6, dk, 1.2, 11.2, SY - 0.1, 1.0);
            //  Phà ro-ro: thân hộp, cầu dẫn đuôi hạ xuống, buồng lái ở mũi.
            K.frame(K.wx(14.6, 0), SY, K.wz(14.6, 0), yaw);
            roroFerry(K);
            K.frame(c.x, 0, c.z, yaw);
            shed(-3, -2.5, 2.2, 3.2, 1.0);
            const [x, y] = localPx(c, yaw, -4, 3);
            if (isLand(x, y)) {
                const g = groundY(x, y) + 0.02;
                K.fine().col(AC.detail, 0.5).rect(-6, 1.5, -2.5, 4.5, g);
                for (let v = 1.5; v <= 4.51; v += 0.5) K.seg(-6, g, v, -4.8, g, v);
            }
        } else if (kind === 'mole') {                                         // Đá Chồng: hai kè đá ôm vũng, bến dốc, nhà chờ mái xanh, cổng đá
            const mole = Q => {
                const T = smoothLine(Q, 7), n = T.length - 1, S2 = (i, w) => { const a = T[Math.max(0, i - 1)], b = T[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [T[i][0] - (b[1] - a[1]) / l * w, T[i][1] + (b[0] - a[0]) / l * w]; };
                K.nofoot(() => K.coarse().col(AC.line).fill(FC.white).surf((f, q) => { const [x, z] = S2(Math.round(f * n), (q - 0.5) * 1.1); return [x, q < 0.01 || q > 0.99 ? SY - 0.3 : dk, z]; }, n, 6, 0, 1));
                for (let i = 0; i <= n; i++) for (const w of [-0.68, 0.68]) if (i % 2 === (w > 0 ? 0 : 1)) { const [x, z] = S2(i, w); if (!isLand(...localPx(c, yaw, x, z))) K.fine().col(AC.detail, 0.7).fill(i % 3 ? FC.stone : 0x75695c).rock(x, SY - 0.1, z, 0.26 + 0.07 * (i % 3), 0.42 + 0.06 * (i % 2), i * 3 + w); }
            };
            mole([[-0.8, -4.2], [2.2, -4.6], [5.0, -4.4], [7.6, -2.9]]); mole([[-0.8, 4.4], [2.6, 4.6], [5.2, 3.9], [6.6, 2.4]]);
            const y0 = Math.max(dk, c.y);
            K.coarse().col(AC.line).fill(FC.white).box(0.6, 0, 2.6, 5.4, SY - 0.4, dk - SY + 0.4);                         // sân bến
            K.fill(0xa9a294).plate([[1.9, dk, -1.1], [1.9, dk, 1.1], [4.4, SY - 0.05, 1.1], [4.4, SY - 0.05, -1.1]]);      // bến dốc cho phà hạ cầu
            K.micro().col(AC.detail, 0.6); for (let k = 1; k < 12; k++) { const u = 1.9 + k * 0.2, y = dk + (SY - 0.05 - dk) * k / 12.5; K.seg(u, y + 0.01, -1.1, u, y + 0.01, 1.1); }
            for (const v of [-2.4, -1.4, 1.4, 2.4]) K.fine().col(AC.warm).turn(1.75, v, [[0.06, dk], [0.05, dk + 0.12], [0.09, dk + 0.15], [0, dk + 0.19]], 7, { rings: [2] });
            const g = footY(...localPx(c, yaw, -2.6, -2.2), 2);                   // nhà chờ
            K.coarse().col(AC.line).fill(0xd8d0bd).box(-2.6, -2.2, 2.0, 3.0, g, 0.85).col(AC.blue).fill(0x4f7fa3).gable(-2.6, -2.2, 2.0, 3.0, g + 0.85, 0.5, 0.2);
            K.fine().col(AC.detail).openings(-2.6, -2.2, 2.0, 3.0, g, 0.85, { step: 0.5, ww: 0.32, hh: 0.4, mul: [2, 2] });
            const gc = K.gy(-5.0, 1.2);                                          // cổng: hai trụ đá, biển xanh
            K.coarse().col(AC.line).fill(0xbca98a); for (const v of [0.2, 2.2]) K.box(-5.0, v, 0.26, 0.26, gc, 1.15);
            K.fine().col(AC.detail).sign(K.on(-5.0, 1.2, 0, 0.06), -1.15, 1.15, gc + 1.12, gc + 1.5, 0x2f5f93, 0.02, 'BẾN PHÀ ĐÁ CHỒNG').sign(K.on(-5.0, 1.2, 2, 0.06), -1.15, 1.15, gc + 1.12, gc + 1.5, 0x2f5f93, 0.02, 'BẾN PHÀ ĐÁ CHỒNG');
            for (let k = 0; k < 4; k++) { const u = -3.6 + 0.75 * k, v = 2.1, q = K.gy(u, v); K.fine().col([AC.red, AC.line, AC.blue, AC.warm][k]).box(u, v, 0.42, 0.24, q, 0.13).fill(FC.dark).box(u - 0.02, v, 0.2, 0.2, q + 0.13, 0.08); }
            K.frame(K.wx(14, 1.2), SY, K.wz(14, 1.2), yaw + 0.35); roroFerry(K); K.frame(c.x, 0, c.z, yaw);
            for (const [u, v, a, q] of [[2.6, 3.0, 1.4, 0], [3.9, 2.6, 1.7, 1], [2.6, -3.2, 1.5, 0]]) { K.frame(K.wx(u, v), SY, K.wz(u, v), yaw + a, 1.05); MODEL.fish(K, q); K.frame(c.x, 0, c.z, yaw); }
            //  Xóm bè phía nam bến: 12 bè đúng cụm OSM, dời ra mép nước.
            for (let k = 0; k < 12; k++) {
                const u = 1.6 + (k % 4) * 1.15 + 0.2 * hashOf(k), v = 8.2 + Math.floor(k / 4) * 1.25 + 0.25 * hashOf(k + 5);
                if (isLand(...localPx(c, yaw, u, v)) || isLand(...localPx(c, yaw, u - 0.6, v))) continue;
                K.nofoot(() => K.coarse().col(AC.trunk).fill(FC.wood).box(u, v, 1.0, 1.05, SY, 0.12)); K.fine().col(AC.line).fill([0x6d8794, 0x8d7a5c, 0x7f8f7a][k % 3]).box(u, v, 0.6, 0.6, SY + 0.12, 0.34).col(AC.roof).fill(k % 2 ? 0x8a8f88 : 0x4f7fa3).gable(u, v, 0.6, 0.6, SY + 0.46, 0.2, 0.1);
                for (const e of [-0.42, 0.42]) K.fine().col(AC.blue).fill(FC.blue).block(u + e, v, 0.12, 0.9, SY - 0.06, 0.1);
            }
        } else if (kind === 'cruise') {                                       // Dương Đông quốc tế
            jetty(10, 1.2, 0);
            K.coarse().col(AC.line).fill(FC.white).box(10.8, 0, 1.6, 16, dk - 0.2, 0.2);
            for (let v = -7.5; v <= 7.51; v += 1.5) { K.fine().col(AC.detail).fill(FC.stone); for (const u of [10.2, 11.4]) K.turn(u, v, [[0.1, SY - 0.8], [0.1, dk - 0.2]], 8, { rings: [], ribs: 2 }); K.fill(FC.dark).box(11.66, v + 0.5, 0.12, 0.16, dk - 0.45, 0.45).col(AC.warm).turn(11.42, v, [[0.05, dk], [0.04, dk + 0.12], [0.08, dk + 0.15], [0, dk + 0.19]], 7, { rings: [2] }); }
            cruiseShip(K, K.wx(13.0, 0), K.wz(13.0, 0), Math.cos(yaw + Math.PI / 2), Math.sin(yaw + Math.PI / 2));
            K.frame(c.x, 0, c.z, yaw);
            const [x, y] = localPx(c, yaw, -3, 0);
            if (isLand(x, y)) {
                const g = footY(x, y, 2);
                K.coarse().col(AC.line).box(-3, 0, 2.2, 5, g, 1.0);            // nhà ga khách: vách kính, mái sóng
                K.col(AC.line).fill(FC.white).surf((a, b) => { const v = -2.9 + 5.8 * a; return [-4.4 + 2.8 * b, g + 1.12 + 0.16 * Math.sin(v * 1.6) + 0.14 * Math.sin(b * Math.PI), v]; }, 24, 4, 4, 4);
                for (const s of [0, 2]) { const Pg = K.on(-3, 0, s, 1.1); K.fine().col(AC.glass).fill(FC.glass).plate([Pg(-2.4, g + 0.06, 0.01), Pg(2.4, g + 0.06, 0.01), Pg(2.4, g + 0.94, 0.01), Pg(-2.4, g + 0.94, 0.01)], [-3, g, 0]); for (let k = 1; k < 12; k++) K.seg(...Pg(-2.4 + 0.4 * k, g + 0.06, 0.014), ...Pg(-2.4 + 0.4 * k, g + 0.94, 0.014)); K.seg(...Pg(-2.4, g + 0.5, 0.014), ...Pg(2.4, g + 0.5, 0.014)); }
                K.openings(-3, 0, 2.2, 5, g, 1, { sides: [1, 3], step: 0.5 });
            }
        } else {                                                              // cảng cá
            jetty(5, 1.0, 0);
            const dyke = (a, r) => [3 + Math.cos(a) * r, Math.sin(a) * r - 2];      // đê chắn sóng đá hộc: lõi đặc + đá hai bên
            K.coarse().col(AC.line).fill(FC.stone).surf((f, q) => { const [x, z] = dyke(-0.9 + 1.5 * f, 6.75 + 0.75 * q); return [x, q < 0.01 || q > 0.99 ? SY - 0.3 : SY + 0.32, z]; }, 20, 3, 0, 1);
            for (let i = 0; i < 26; i++) for (const r of [6.75, 7.5]) { const [x, z] = dyke(-0.9 + 1.5 * i / 25, r); K.fine().col(AC.detail, 0.65).fill(FC.stone).rock(x, SY - 0.05, z, 0.22 + 0.05 * (i % 3), 0.28 + 0.05 * (i % 2), i + r); }
            //  Bảy thuyền neo trong vũng: cả thân phải nằm trên nước, trong lòng đê, không
            //  chạm nhau. Thử cắm mũi ra khơi trước, vũng hẹp thì neo dọc bờ.
            const hullAt = (u, v, t) => [-1.3, -0.65, 0, 0.65, 1.3].map(a => [u + a * Math.cos(t), v + a * Math.sin(t)]), berth = [];
            for (let i = 0; i < 7; i++) {
                let spot = null;
                //  Lượt 0: đúng hàng neo quen; lượt 1: mọi hướng trong lòng đê; lượt 2: neo chờ ngoài đê.
                for (let turn = 0; turn < 3 && !spot; turn++) for (let u = 2.2 + (i % 2) * 0.4; u <= (turn > 1 ? 13 : 9) && !spot; u += 0.25) for (let k = 0; k < (turn ? 30 : 1) && !spot; k++) for (let t = 0; t < (turn ? 3 : 0.1) && !spot; t += Math.PI / 8) {
                    const v = -4.2 + i * 1.2 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.35, H = hullAt(u, v, t);
                    if (H.every(([a, b]) => { const r = Math.hypot(a - 3, b + 2); return (turn > 1 ? r > 8.4 && r < 12 : r < 6.1) && (a > 6 || Math.abs(b) > 0.95) && [-0.55, 0.55].every(w => { const [x, y] = localPx(c, yaw, a - w * Math.sin(t), b + w * Math.cos(t)); return !isLand(x, y); }) && berth.every(o => Math.hypot(a - o[0], b - o[1]) > 1.05); })) spot = [u, v, t, H];
                }
                if (!spot) continue;
                berth.push(...spot[3]);
                K.frame(K.wx(spot[0], spot[1]), SY, K.wz(spot[0], spot[1]), yaw + spot[2], 1.1);
                MODEL.fish(K, i % 3 === 0);
                K.frame(c.x, 0, c.z, yaw);
            }
            const [x, y] = localPx(c, yaw, -2.6, 0);
            if (isLand(x, y)) {                                               // chợ cá: mái lớn, cột trống
                const g = footY(x, y, 2);
                //  Kẹp chợ cá theo bờ và lùi khỏi lòng đường: mái phẳng cỡ thật hơn bản trước.
                const o = clearSite({ px: x, py: y }, yaw, [[-1.1, -0.8], [1.1, -0.8], [1.1, 0.8], [-1.1, 0.8], [0, 0]], 3), g2 = footY(o.px, o.py, 1);
                K.frame(o.px - CX, 0, o.py - CZ, yaw);
                K.coarse().col(AC.line).fill(FC.white).box(0, 0, 2.1, 1.5, g2 - 0.04, 0.08);
                for (const u of [-0.95, -0.32, 0.32, 0.95]) for (const v of [-0.65, 0.65]) K.coarse().col(AC.line).fill(FC.white).box(u, v, 0.07, 0.07, g2 + 0.04, 0.68);
                for (let i = 0; i < 6; i++) for (const v of [-0.3, 0.3]) K.fine().col(i % 2 ? AC.blue : AC.star).box(-0.8 + i * 0.32, v, 0.2, 0.24, g2 + 0.04, 0.12);   // thùng cá
                K.coarse().col(AC.roof).gable(0, 0, 2.1, 1.5, g2 + 0.72, 0.4, 0.14);
            }
        }
    }

    //  Tàu du lịch quốc tế neo dọc bến: thân, 6 tầng boong bậc thang, vách ban
    //  công, ống khói, xuồng cứu sinh, cột ăng-ten.
    function cruiseShip(K, x, z, hx, hz) {
        const L = 7.0, B = 1.0, bow = (b, u1, n) => [[u1, -b], [u1 + (n - u1) * 0.6, -b * 0.6], [n, 0], [u1 + (n - u1) * 0.6, b * 0.6], [u1, b]];
        K.frame(x, SEA_Y(), z, Math.atan2(hz, hx));
        K.coarse().col(AC.line).fill(FC.white).hull([[-L, B * 0.8, 0.95, -0.2], [-L * 0.93, B, 0.92, -0.2], [L * 0.62, B, 0.92, -0.2], [L * 0.8, B * 0.72, 0.98, -0.2], [L * 0.92, B * 0.34, 1.04, -0.2], [L, 0, 1.1, 0]], { k: 0.94, rake: 0.4 });
        K.col(AC.blue); for (const s of [-1, 1]) K.plate([[-L * 0.93, 0.2, s * 0.99], [L * 0.6, 0.2, s * 0.99], [L * 0.6, 0.34, s * 0.995], [-L * 0.93, 0.34, s * 0.995]], [0, 0.2, 0]);
        //  Các tầng boong lùi dần, mũi tròn; mỗi tầng một dãy ban công kính.
        const decks = [[0.92, -6.3, 4.3, 5.4], [1.27, -6.1, 4.0, 5.0], [1.62, -5.8, 3.6, 4.6], [1.97, -5.2, 3.0, 4.0], [2.32, -4.2, 2.0, 3.0], [2.67, -2.8, 0.7, 1.6]];
        for (const [y, u0, u1, n] of decks) {
            const b = B * 0.92;
            K.coarse().col(AC.line).fill(FC.white).extrude([[u0, -b], ...bow(b, u1, n), [u0, b]], y, 0.33);
            for (const s of [-1, 1]) {
                const e = s * (b + 0.004), N = Math.round((u1 - u0) / 0.32);
                K.fine().col(AC.detail).fill(0x3d525a).plate([[u0 + 0.12, y + 0.08, e], [u1, y + 0.08, e], [u1, y + 0.28, e], [u0 + 0.12, y + 0.28, e]], [0, y, 0]);
                K.seg(u0, y + 0.15, s * (b + 0.03), u1, y + 0.15, s * (b + 0.03));
                K.micro(); for (let i = 1; i < N; i++) { const u = u0 + 0.12 + (u1 - u0 - 0.12) * i / N; K.seg(u, y + 0.08, e * 1.002, u, y + 0.28, e * 1.002); }
            }
        }
        K.coarse().col(AC.blue).turn(-3.4, 0, [[0.42, 2.65], [0.34, 3.35], [0.36, 3.4], [0, 3.4]], 12, { sz: 0.75, rings: [0, 1, 2], ribs: 4 });                    // ống khói
        K.col(AC.glass).box(1.6, 0, 0.5, 1.5, 2.65, 0.28).col(AC.line).seg(-0.5, 3.0, 0, -0.5, 3.9, 0).seg(-0.5, 3.6, -0.25, -0.5, 3.6, 0.25).turn(-1.3, 0, [[0.1, 3.0], [0.2, 3.14], [0.1, 3.3], [0, 3.32]], 10, { rings: [1] });
        K.col(AC.water).box(-4.9, 0, 1.1, 0.9, 2.31, 0.03).col(AC.line);                                      // bể bơi boong sau
        for (let u = -4.5; u <= 3.0; u += 1.0) for (const s of [-1, 1]) K.fine().col(AC.warm).box(u, s * 1.0, 0.6, 0.14, 0.96, 0.13);   // xuồng cứu sinh
        K.frame(0, 0, 0, 0).coarse().col(AC.line);
    }


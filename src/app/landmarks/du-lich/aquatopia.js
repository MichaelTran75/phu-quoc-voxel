    /*  AQUATOPIA — công viên nước Sun World Hòn Thơm: tháp cầu trượt ba tầng sàn,
        máng xoắn ốc, máng sóng dài, máng phễu, bể sóng hình quạt, sông lười bao
        quanh. (Bản trước đặt ở đây một vòng đu quay — Hòn Thơm không có.) */
    function aquatopia(K, s) {
        const yaw = dirTo(s.px, s.py, false);
        const ox = s.px - Math.cos(yaw) * 5, oy = s.py - Math.sin(yaw) * 5;     // lùi vào đất 5 đơn vị
        K.frame(ox - CX, 0, oy - CZ, yaw);
        const T = -2, gT = Math.max(K.gy(T - 1, -1), K.gy(T + 1, 1), K.gy(T, 0));   // chân tháp
        K.coarse().col(AC.line);
        for (const [a, b] of [[-0.9, -0.9], [0.9, -0.9], [0.9, 0.9], [-0.9, 0.9]]) K.seg(T + a, gT, b, T + a, gT + 8.4, b);
        for (const y of [2.6, 5.2, 7.8]) K.rect(T - 1.1, -1.1, T + 1.1, 1.1, gT + y);
        K.col(AC.roof).pyramid(T, 0, 2.2, 2.2, gT + 8.4, 1.2);
        K.fine().col(AC.detail, 0.8);
        for (let l = 0; l < 3; l++) {                                           // giằng chéo mỗi tầng, mỗi mặt
            const y0 = gT + l * 2.6, y1 = y0 + 2.6;
            for (const [a0, b0, a1, b1] of [[-0.9, -0.9, 0.9, -0.9], [0.9, -0.9, 0.9, 0.9], [0.9, 0.9, -0.9, 0.9], [-0.9, 0.9, -0.9, -0.9]])
                K.seg(T + a0, y0, b0, T + a1, y1, b1).seg(T + a1, y0, b1, T + a0, y1, b0);
        }
        for (let i = 0; i < 9; i++) K.seg(T - 0.9 + (i % 2) * 1.8, gT + i * 0.87, 1.0, T + 0.9 - (i % 2) * 1.8, gT + (i + 1) * 0.87, 1.0);   // cầu thang
        //  Máng xoắn ốc: ống = hai mép song song + vòng ống mỗi 20°, xuống tới đất.
        const hEnd = K.gy(T + 2.6 * Math.cos(Math.PI * 4.5), 2.6 * Math.sin(Math.PI * 4.5)) + 0.4;
        const helix = (r, f) => { const a = f * Math.PI * 4.5, y = gT + 7.6 + (hEnd - gT - 7.6) * f; return [T + Math.cos(a) * r, y, Math.sin(a) * r]; };
        K.coarse().col(AC.line).curve(f => helix(2.3, f), 64).curve(f => helix(2.9, f), 64);
        K.fine().col(AC.detail, 0.75);
        for (let i = 0; i <= 40; i++) { const p = helix(2.3, i / 40), q = helix(2.9, i / 40); K.seg(p[0], p[1] + 0.25, p[2], q[0], q[1] + 0.25, q[2]); }
        //  Máng sóng: từ sàn trên cùng chạy thẳng ra phía biển, hai lượn sóng, hạ đúng mặt đất.
        const wEnd = K.gy(T + 10.9, 0) + 0.4;
        const wave = (q, f) => [T + 0.9 + f * 10, gT + 7.6 + (wEnd - gT - 7.6) * f + 0.7 * Math.sin(f * Math.PI * 3) * (1 - f), q];
        K.coarse().col(AC.line).curve(f => wave(-0.32, f), 40).curve(f => wave(0.32, f), 40);
        K.fine().col(AC.detail, 0.75);
        for (let i = 0; i <= 24; i++) { const p = wave(-0.32, i / 24), q = wave(0.32, i / 24); K.seg(p[0], p[1], p[2], q[0], q[1], q[2]); }
        for (let i = 2; i <= 22; i += 4) { const p = wave(0, i / 24); K.seg(p[0], p[1] - 0.05, 0, p[0], K.gy(p[0], 0), 0); }   // cột đỡ máng
        //  Máng phễu: vào từ sàn giữa, xoáy trong phễu, thoát xuống bể.
        const gF = K.gy(T + 2.5, -4);
        K.coarse().col(AC.line);
        for (const [r, y] of [[1.7, 2.7], [1.25, 2.4], [0.75, 2.0]]) K.ell(T + 2.5, gF + y, -4, r, r, 20);
        K.seg(T + 0.9, gT + 5.2, -0.9, T + 2.5, gF + 2.7, -2.3).seg(T + 2.5, gF + 2.0, -4, T + 4.2, K.gy(T + 4.2, -5.4) + 0.4, -5.4);
        K.fine().col(AC.detail, 0.75);
        for (const a of [0.5, 2.1, 3.7, 5.3]) K.seg(T + 2.5 + Math.cos(a) * 1.7, gF + 2.7, -4 + Math.sin(a) * 1.7, T + 2.5 + Math.cos(a) * 1.7, gF, -4 + Math.sin(a) * 1.7);
        K.coarse().col(AC.water);
        K.drape(f => [T + 9.6 + 3.2 * f, -1.6], 6).drape(f => [T + 12.8, -1.6 + 3.2 * f], 6).drape(f => [T + 12.8 - 3.2 * f, 1.6], 6).drape(f => [T + 9.6, 1.6 - 3.2 * f], 6);
        K.drape(f => [T + 3.4 + 2 * f, -6.4], 4).drape(f => [T + 5.4, -6.4 + 1.8 * f], 4).drape(f => [T + 5.4 - 2 * f, -4.6], 4).drape(f => [T + 3.4, -4.6 - 1.8 * f], 4);
        //  Bể sóng hình quạt + sóng — bám đất.
        const fan = (r, f, a0, a1) => { const a = a0 + (a1 - a0) * f; return [T - 2.5 + Math.cos(a) * r, -8.5 + Math.sin(a) * r * 0.57]; };
        K.drape(f => fan(4.6, f, Math.PI * 0.05, Math.PI * 0.95), 30).drape(f => { const p0 = fan(4.6, 0, Math.PI * 0.05, 1), p1 = fan(4.6, 1, 0, Math.PI * 0.95); return [p0[0] + (p1[0] - p0[0]) * f, p0[1] + (p1[1] - p0[1]) * f]; }, 12);
        K.fine();
        for (const r of [1.4, 2.4, 3.4]) K.drape(f => fan(r, f, Math.PI * 0.15, Math.PI * 0.85), 14, 0.1);
        //  Sông lười: hai vòng lượn bao quanh khu, chảy theo địa hình.
        const lazy = (r, f) => { const a = f * Math.PI * 2; return [T + 1.5 + Math.cos(a) * r * 1.25, Math.sin(a) * r * (1 + 0.12 * Math.sin(a * 3))]; };
        K.coarse().col(AC.water).drape(f => lazy(10.5, f), 120);
        K.fine().drape(f => lazy(9.6, f), 110);
        K.coarse();
        for (let i = 0; i < 8; i++) {
            const a = i / 8 * Math.PI * 2 + 0.3, r = 11.8, u = T + 1.5 + Math.cos(a) * r * 1.25, v = Math.sin(a) * r;
            const [px, py] = localPx({ px: ox, py: oy }, yaw, u, v);
            if (isLand(px, py)) K.palm(u, K.gy(u, v), v, 2.0, 0.22, a);
        }
    }


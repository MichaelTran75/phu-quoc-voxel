    /*  AQUATOPIA — công viên nước Sun World Hòn Thơm: tháp cầu trượt ba tầng sàn,
        máng xoắn ốc, máng sóng dài, máng phễu, bể sóng hình quạt, sông lười bao
        quanh. (Bản trước đặt ở đây một vòng đu quay — Hòn Thơm không có.) */
    function aquatopia(K, s) {
        const yaw = dirTo(s.px, s.py, false);
        const ox = s.px - Math.cos(yaw) * 5, oy = s.py - Math.sin(yaw) * 5;     // lùi vào đất 5 đơn vị
        K.frame(ox - CX, 0, oy - CZ, yaw);
        const T = -2, gT = Math.max(K.gy(T - 1, -1), K.gy(T + 1, 1), K.gy(T, 0));   // chân tháp
        K.coarse().col(AC.line);
        for (const [a, b] of [[-0.9, -0.9], [0.9, -0.9], [0.9, 0.9], [-0.9, 0.9]]) K.fill(FC.white).box(T + a, b, 0.16, 0.16, gT, 8.4);
        for (const y of [2.6, 5.2, 7.8]) { K.coarse().col(AC.line).fill(FC.wood).box(T, 0, 2.2, 2.2, gT + y - 0.1, 0.1).rail([[-1.05, -1.05], [1.05, -1.05], [1.05, 1.05], [-1.05, 1.05], [-1.05, -1.05]].map(([a, b]) => [T + a, gT + y, b]), 0.4, 0.14); }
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
        //  Lòng máng: mặt cắt chữ U quét dọc đường máng fn(q, f), q từ −1 tới 1.
        const flume = (fn, n, hex, dep) => {
            const U = (f, b) => { const a = Math.PI * b, p = fn(-Math.cos(a), f); return [p[0], p[1] - Math.sin(a) * dep, p[2]]; };
            K.coarse().col(AC.line).fill(hex).surf((f, b) => U(f, b), n, 6, 0, 0);
            for (const b of [0, 1]) K.curve(f => U(f, b), n);
            K.fine().col(AC.water).fill(0x9fd0de); for (let i = 0; i < n; i++) K.face([U(i / n, 0.25), U((i + 1) / n, 0.25), U((i + 1) / n, 0.75), U(i / n, 0.75)], null, 0);
            K.col(AC.detail, 0.8); for (let i = 0; i <= n; i += 3) K.curve(b => U(i / n, b), 6);
        };
        flume((q, f) => { const p = helix(2.6 + q * 0.3, f); return [p[0], p[1] + 0.22, p[2]]; }, 72, 0xc9983f, 0.3);
        for (let i = 1; i < 14; i++) { const p = helix(2.6, i / 14), g0 = K.gy(p[0], p[2]); K.coarse().col(AC.line).fill(FC.white).skin(p[0], p[2], [[0.07, g0], [0.07, p[1] - 0.06]], 6).seg(p[0], g0, p[2], p[0], p[1] - 0.06, p[2]); }
        //  Máng sóng: từ sàn trên cùng chạy thẳng ra phía biển, hai lượn sóng, hạ đúng mặt đất.
        const wEnd = K.gy(T + 10.9, 0) + 0.4;
        const wave = (q, f) => [T + 0.9 + f * 10, gT + 7.6 + (wEnd - gT - 7.6) * f + 0.7 * Math.sin(f * Math.PI * 3) * (1 - f), q];
        flume((q, f) => { const p = wave(q * 0.36, f); return [p[0], p[1] + 0.2, p[2]]; }, 42, 0x35708f, 0.28);
        for (let i = 2; i <= 22; i += 4) { const p = wave(0, i / 24); K.coarse().col(AC.line).fill(FC.white).skin(p[0], 0, [[0.08, K.gy(p[0], 0)], [0.08, p[1] - 0.08]], 6).seg(p[0], p[1] - 0.05, 0, p[0], K.gy(p[0], 0), 0); }   // cột đỡ máng
        //  Máng phễu: vào từ sàn giữa, xoáy trong phễu, thoát xuống bể.
        const gF = K.gy(T + 2.5, -4);
        K.coarse().col(AC.line);
        K.col(AC.red).fill(0xb5553f).turn(T + 2.5, -4, [[0.3, gF + 1.8], [0.75, gF + 2.0], [1.25, gF + 2.4], [1.7, gF + 2.75], [1.78, gF + 2.9]], 20, { rings: [1, 2, 3, 4], ribs: 10 }).col(AC.water).disc(T + 2.5, gF + 2.2, -4, 0.95, 0.95, 16);
        flume((q, f) => [T + 0.9 + 1.6 * f + q * 0.24, gT + 5.35 + (gF + 2.95 - gT - 5.35) * f, -0.9 - 1.5 * f + q * 0.2], 12, 0xb5553f, 0.24);
        flume((q, f) => [T + 2.5 + 1.7 * f + q * 0.2, gF + 1.95 + (K.gy(T + 4.2, -5.4) + 0.4 - gF - 1.95) * f, -4 - 1.4 * f + q * 0.24], 10, 0xb5553f, 0.24);
        K.fine().col(AC.detail, 0.75);
        for (const a of [0.5, 2.1, 3.7, 5.3]) K.coarse().col(AC.line).fill(FC.white).skin(T + 2.5 + Math.cos(a) * 1.7, -4 + Math.sin(a) * 1.7, [[0.07, gF], [0.07, gF + 2.75]], 6).seg(T + 2.5 + Math.cos(a) * 1.7, gF + 2.7, -4 + Math.sin(a) * 1.7, T + 2.5 + Math.cos(a) * 1.7, gF, -4 + Math.sin(a) * 1.7);
        //  Mặt nước bám nóc ô: chia lưới p(a, b), mỗi mảnh nằm đúng cao độ ô của nó.
        const pond = (p, na, nb) => {
            const Y = (i, j) => { const m = p((i + 0.5) / na, (j + 0.5) / nb); return K.gy(m[0], m[1]) + 0.05; };
            K.coarse().col(AC.water);
            for (let i = 0; i < na; i++) for (let j = 0; j < nb; j++) {
                const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => p(a / na, b / nb)), y = Y(i, j);
                K.face(q.map(u => [u[0], y, u[1]]), null, 0);
                //  Hụt bậc sang mảnh kế: mặt nước đứng nối hai mức, không để hở.
                for (const [a, b, s, t] of [[i + 1, j, 1, 2], [i, j + 1, 2, 3]]) { if (a >= na || b >= nb) continue; const y2 = Y(a, b); if (Math.abs(y2 - y) > 0.01) K.face([[q[s][0], y, q[s][1]], [q[t][0], y, q[t][1]], [q[t][0], y2, q[t][1]], [q[s][0], y2, q[s][1]]], null, 0); }
            }
        };
        pond((a, b) => [T + 9.6 + 3.2 * a, -1.6 + 3.2 * b], 6, 6); pond((a, b) => [T + 3.4 + 2 * a, -6.4 + 1.8 * b], 4, 4);
        pond((a, b) => { const t = a * Math.PI * 2, r = 9.6 + 0.9 * b; return [T + 1.5 + Math.cos(t) * r * 1.25, Math.sin(t) * r * (1 + 0.12 * Math.sin(t * 3))]; }, 220, 1);
        K.coarse().col(AC.water);
        K.drape(f => [T + 9.6 + 3.2 * f, -1.6], 6).drape(f => [T + 12.8, -1.6 + 3.2 * f], 6).drape(f => [T + 12.8 - 3.2 * f, 1.6], 6).drape(f => [T + 9.6, 1.6 - 3.2 * f], 6);
        K.drape(f => [T + 3.4 + 2 * f, -6.4], 4).drape(f => [T + 5.4, -6.4 + 1.8 * f], 4).drape(f => [T + 5.4 - 2 * f, -4.6], 4).drape(f => [T + 3.4, -4.6 - 1.8 * f], 4);
        //  Bể sóng hình quạt: mặt nước PHẲNG, dời vài đơn vị trong lòng sông lười tới chỗ
        //  đất bằng nhất, phía thấp hơn có tường bể xuống tới đất.
        let W = null;
        const fan = (r, f, a0, a1, o) => { const a = a0 + (a1 - a0) * f, q = o || W; return [q[0] + Math.cos(a) * r, q[1] + q[2] * Math.sin(a) * r * 0.57]; }, FR = 3.7;
        const ends = CABLE.flatMap(r => [r[0], r[r.length - 1]]).map(([a, b]) => lonLatToPx(a, b));
        for (let u = T - 9; u <= T + 11; u += 0.5) for (let v = -8; v <= 8; v += 0.5) for (const sv of [1, -1]) {
            const o = [u, v, sv];
            let lo = Infinity, hi = -Infinity;
            for (const r of [0, 1.3, 2.6, FR + 0.2]) for (let i = 0; i <= 8 && hi < Infinity; i++) {
                const p = fan(r, i / 8, 0, Math.PI, o), g = K.gy(p[0], p[1]), [x, y] = localPx({ px: ox, py: oy }, yaw, p[0], p[1]);
                lo = Math.min(lo, g); hi = Math.max(hi, g);
                if (Math.hypot((p[0] - T - 1.5) / 12, p[1] / 9.6) > 0.84 || Math.hypot(p[0] - T, p[1]) < 3.5 || Math.hypot(p[0] - T - 3.2, p[1] + 4.8) < 2.6 || (p[0] > T && p[0] < T + 13.2 && Math.abs(p[1]) < 2) || ends.some(e => Math.hypot(e[0] - x, e[1] - y) < 3.4) || !isLand(x, y)) hi = Infinity;
            }
            const cost = (hi - lo) * 10 + Math.hypot(u - T + 2.5, v + 8.5);
            if (hi < Infinity && (!W || cost < W[4])) W = [u, v, sv, hi, cost];
        }
        if (W) {
            const rim = (r, y) => Array.from({ length: 25 }, (_, i) => { const p = fan(r, i / 24, Math.PI * 0.05, Math.PI * 0.95); return [p[0], y, p[1]]; }), yw = W[3] + 0.1;
            K.coarse().col(AC.line).fill(FC.white).extrude(rim(FR + 0.15, 0).map(p => [p[0], p[2]]), W[3], 0.08);
            K.col(AC.water).face(rim(FR, yw), null, 0).poly(rim(FR, yw), true).fine();
            for (const r of [1.1, 1.9, 2.8]) K.curve(f => { const p = fan(r, f, Math.PI * 0.15, Math.PI * 0.85); return [p[0], yw + 0.01, p[1]]; }, 14);
        }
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


    /*  CUNG ĐIỆN HẢI VƯƠNG — thủy cung hình rùa trong VinWonders. Theo ảnh chụp từ
        trên cao: mai vàng nâu chia vảy, mỗi vảy có tia toả từ tâm; đầu và bốn chân
        chèo màu đất hồng, hai chèo trước xoè rộng chống đất; lối vào dưới cổ; quanh
        rùa là sân xi măng trắng và các mảng cỏ bầu dục.
        Chỗ đúng theo OSM (103,8530 · 10,3359) đang có khu nghỉ dưỡng và vành đu
        quay cỡ ký hiệu, nên con rùa đứng lệch khoảng 350 m về phía đông nam. */
    function thuyCung(K, s) {
        const yaw = 0.42;
        K.frame(s.x, 0, s.z, yaw);
        const g = K.gy(0, 0) + 0.02, FLESH = 0xa9705a, a = 2.15, b = 1.85, y0 = g + 0.42, H = 1.12;
        const Y = (p, q) => y0 + H * Math.pow(Math.max(0, 1 - p * p - q * q), 0.62), at = (p, q, e) => [p * a, Y(p, q) + (e || 0), q * b];
        //  Sân, lối dạo và mảng cỏ.
        K.fine().col(AC.detail, 0.8).fill(0xa8a294).disc(0.5, g, 0, 4.0, 3.35, 36);
        for (const [x, z, rx, rz] of [[3.0, 1.75, 0.75, 0.42], [3.0, -1.75, 0.75, 0.42], [3.75, 0, 0.42, 0.5], [-2.55, 1.75, 0.55, 0.55], [-2.55, -1.75, 0.55, 0.55], [0.1, 2.75, 0.75, 0.24], [0.1, -2.75, 0.75, 0.24]]) {
            K.fine().col(AC.leaf).fill(FC.leaf).disc(x, g + 0.012, z, rx, rz, 18);
            for (let i = 0; i < 3; i++) K.tree(x + rx * 0.5 * Math.cos(i * 2.1 + x), g, z + rz * 0.5 * Math.sin(i * 2.1 + x), 0.34 + 0.05 * i, 0.13);
        }
        //  Yếm và gầm mai.
        K.col(AC.star).fill(FLESH).turn(0, 0, [[0.8, g], [0.86, g + 0.2], [1, y0]], 32, { sx: a, sz: b, rings: [0], ribs: 0 });
        //  Mai: tô màu theo vảy — vàng ở tâm vảy, sẫm dần ra mép.
        const VX = [-0.86, -0.5, -0.16, 0.18, 0.52, 0.86], RIM = 0.87;
        const cs = [];
        for (let i = 0; i < 5; i++) cs.push([(VX[i] + VX[i + 1]) / 2, 0]);
        for (const e of [-1, 1]) for (let i = 0; i < 4; i++) cs.push([(VX[i + 1]) * 0.94, e * 0.56]);
        const mix = (k, A, B) => { let r = 0; for (const sh of [16, 8, 0]) r |= Math.round(((A >> sh) & 255) + (((B >> sh) & 255) - ((A >> sh) & 255)) * k) << sh; return r; };
        const NR = 11, NA = 52, rr = j => 1 - Math.pow(1 - j / NR, 1.5);
        for (let j = 0; j < NR; j++) for (let i = 0; i < NA; i++) {
            const A = i / NA * Math.PI * 2, B = (i + 1) / NA * Math.PI * 2, r0 = rr(j), r1 = rr(j + 1), rm = (r0 + r1) / 2, m = (A + B) / 2;
            const p = Math.cos(m) * rm, q = Math.sin(m) * rm, d = Math.min(...cs.map(c => Math.hypot(p - c[0], (q - c[1]) * 1.05)));
            K.fill(rm > RIM ? 0x8f5a35 : mix(Math.min(1, d / 0.27), 0xd9a03f, 0x8e5128));
            K.face([at(Math.cos(A) * r0, Math.sin(A) * r0), at(Math.cos(B) * r0, Math.sin(B) * r0), at(Math.cos(B) * r1, Math.sin(B) * r1), at(Math.cos(A) * r1, Math.sin(A) * r1)], [0, g - 1, 0], 0);
        }
        K.cast(Array.from({ length: 24 }, (_, i) => at(Math.cos(i / 24 * 6.283), Math.sin(i / 24 * 6.283))).concat([at(0, 0), at(0.4, 0), at(-0.4, 0), at(0, 0.4), at(0, -0.4)]));
        //  Đường ranh vảy bám mặt mai.
        const E = 0.014, arc = (p0, q0, p1, q1, n) => K.curve(t => at(p0 + (p1 - p0) * t, q0 + (q1 - q0) * t, E), n || 5);
        K.coarse().col(AC.warm).curve(t => at(Math.cos(t * 6.2832), Math.sin(t * 6.2832), E), 44).curve(t => at(RIM * Math.cos(t * 6.2832), RIM * Math.sin(t * 6.2832), E), 44);
        for (let i = 0; i < 5; i++) {
            const x0 = VX[i], x1 = VX[i + 1], m = (x0 + x1) / 2, w0 = i === 0 ? 0.1 : 0.2, w1 = i === 4 ? 0.1 : 0.2, wm = i === 0 || i === 4 ? 0.29 : 0.33;
            for (const e of [-1, 1]) { arc(x0, e * w0, m, e * wm); arc(m, e * wm, x1, e * w1); const k = Math.atan2(e, m * 1.5); arc(m, e * wm, RIM * Math.cos(k), RIM * Math.sin(k), 7); }
            arc(x1, -w1, x1, w1);
        }
        K.fine();
        for (let i = 0; i < 26; i++) { const k = (i + 0.5) / 26 * 6.2832; arc(RIM * Math.cos(k), RIM * Math.sin(k), Math.cos(k), Math.sin(k), 2); }
        K.micro().col(AC.warm, 0.75);
        for (const [i, c] of cs.entries()) for (let k = 0; k < 14; k++) { const t = k / 14 * 6.2832, l = i < 5 ? 0.15 + 0.05 * Math.abs(Math.sin(t)) : 0.17; arc(c[0] + 0.045 * Math.cos(t), c[1] + 0.045 * Math.sin(t), c[0] + l * Math.cos(t), c[1] + l * 1.15 * Math.sin(t), 2); }
        //  Đầu vươn về +x, cổ dày; mắt, miệng, vảy trán.
        K.coarse().col(AC.star).fill(FLESH);
        K.tube(t => { const bulge = Math.exp(-Math.pow((t - 0.72) / 0.2, 2)); return [1.55 + 1.75 * t, g + 0.42 + 0.34 * t - 0.16 * Math.pow(Math.max(0, t - 0.7) / 0.3, 2), 0, (0.43 - 0.2 * t) + 0.2 * bulge - 0.235 * Math.pow(Math.max(0, t - 0.78) / 0.22, 1.7), (0.34 - 0.12 * t) + 0.16 * bulge - 0.225 * Math.pow(Math.max(0, t - 0.78) / 0.22, 1.7)]; }, 20, 16, { lr: 5, ll: 8 });
        for (const e of [-1, 1]) {
            K.fine().col(AC.detail).fill(FC.dark).turn(2.93, e * 0.35, [[0.07, g + 0.78], [0.075, g + 0.83], [0, g + 0.9]], 8, { rings: [1] });
            K.fine().col(AC.star).curve(t => [2.72 + 0.62 * t, g + 0.6 - 0.03 * Math.sin(t * 3), e * (0.42 - 0.3 * t * t)], 6);
        }
        //  Bốn chân chèo.
        for (const e of [-1, 1]) {
            K.coarse().fill(FLESH);
            const F = t => [1.35 + 0.75 * Math.sin(t * 2.3) - 0.35 * t, g + 0.5 - 0.42 * Math.pow(t, 0.8), e * (1.15 + 1.95 * t), 0.3 + 0.24 * Math.sin(Math.PI * Math.min(1, t * 0.85 + 0.12)) - 0.24 * t * t, 0.17 * (1 - t) + 0.045];
            const B = t => [-1.45 - 0.75 * t, g + 0.32 - 0.24 * t, e * (1.0 + 0.8 * t), 0.24 + 0.1 * Math.sin(t * 3) - 0.1 * t, 0.13 * (1 - t) + 0.04];
            K.tube(F, 10, 8, { lr: 10, ll: 4 }).tube(B, 6, 8, { lr: 6, ll: 4 });
            //  Vảy trên mặt chèo.
            K.micro().col(AC.star, 0.8);
            for (let i = 1; i < 9; i++) { const p = F(i / 9.5); for (const k of [-0.55, 0, 0.55]) K.ell(p[0] + k * p[3], p[1] + p[4] * Math.sqrt(1 - k * k) + 0.012, p[2], p[3] * 0.2, 0.075, 6); }
            K.coarse().col(AC.star);
        }
        //  Lối vào dưới cổ: vòm tối, bậc và hai hàng đèn.
        const P = K.on(1.76, 0, 0, 0);
        K.fine().col(AC.warm);
        for (const w of [-0.78, 0.78]) K.pane((q, y, o) => P(q, y, o + 0.02), w, g, 0.34, 0.34, { arch: true, door: true, mul: [3, 2] });
        for (let i = 0; i < 5; i++) for (const e of [-1, 1]) K.fine().col(AC.detail).seg(2.3 + i * 0.4, g, e * 0.62, 2.3 + i * 0.4, g + 0.24, e * 0.62).col(AC.warm).fill(FC.warm).turn(2.3 + i * 0.4, e * 0.62, [[0.02, g + 0.24], [0.035, g + 0.27], [0, g + 0.31]], 6, { rings: [1] });
        for (let i = 0; i < 9; i++) K.person(2.6 + 0.24 * i, g, 0.35 * Math.sin(i * 2.4), 0.13, [AC.blue, AC.red, AC.leaf][i % 3]);
    }


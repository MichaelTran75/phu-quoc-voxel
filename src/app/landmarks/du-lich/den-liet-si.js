    /*  ĐỀN THỜ LIỆT SĨ PHÚ QUỐC và nghĩa trang liệt sĩ, chân núi đông bắc Dương Đông.
        Khởi công 2/12/2021, xong sau khoảng 5 tháng; đền chính một tầng, khoảng 1.121 m².
        Theo ảnh: ba lớp mái ngói cam, tường vàng, cột đỏ, tiền sảnh đầu hồi; sân lát
        gạch xanh xám có lối giữa đỏ nhạt; hai nhà lầu tròn mái sáu cạnh hai bên; phía
        trước là nghĩa trang xếp mộ theo vòng cung quanh đài tròn. Hướng đền và chỗ hai
        nhà lầu theo OSM; số mộ và vị trí nghĩa trang phỏng theo ảnh. */
    function denLietSi(K, s) {
        const yaw = 2.766, o = { px: s.px, py: s.py };
        const home = () => K.frame(o.px - CX, 0, o.py - CZ, yaw);
        const roof = (u, w, d, y, h, l) => { K.frame(o.px - CX, 0, o.py - CZ, yaw + Math.PI / 2); K.curvedRoof(0, -u, w, d, y, h, l); home(); };
        const ok = (u, v) => { const [x, y] = localPx(o, yaw, u, v); return isLand(x, y) && !roadHit(x, y, 0.15); };
        home();
        let yB = 0; for (let u = -1.6; u <= 3.2; u += 0.4) for (let v = -2.4; v <= 2.4; v += 0.4) yB = Math.max(yB, K.gy(u, v));
        yB += 0.05;
        const low = K.gy(6.2, 0);
        //  Sân đền trên bệ kè đá.
        //  Taluy cỏ ôm chân, tường kè đá thấp phía trên.
        const yW = Math.max(low, yB - 0.3), Q = (e, y) => [[-1.6 - e, y, -2.4 - e], [3.2 + e, y, -2.4 - e], [3.2 + e, y, 2.4 + e], [-1.6 - e, y, 2.4 + e]], q0 = Q(0.62, low), q1 = Q(0.04, yW);
        K.coarse().col(AC.leaf).fill(0x6a8a4b);
        for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; K.face([q0[i], q0[j], q1[j], q1[i]], [0.8, low - 1, 0], 0.1).seg(...q0[i], ...q1[i]).seg(...q0[i], ...q0[j]); K.keep(() => {
                K.fine();
                for (let k = 1; k < 16; k++) {
                    const f = k / 16, h = 0.35 + 0.3 * (k % 2), p = [0, 1, 2].map(n => { const a = q0[i][n] + (q0[j][n] - q0[i][n]) * f, b = q1[i][n] + (q1[j][n] - q1[i][n]) * f; return a + (b - a) * h; });
                    if ((i !== 1 || Math.abs(p[2]) > 0.65) && p[1] > K.gy(p[0], p[2]) - 0.02) K.skin(p[0], p[2], [[0.05, p[1] - 0.02], [0.08, p[1] + 0.05], [0, p[1] + 0.13]], 6);
                }
            });
        }
        K.coarse().col(AC.detail).fill(FC.stone).box(0.8, 0, 4.8, 4.8, yW, yB - yW);
        K.fine().col(AC.detail, 0.6).fill(0x93a09c).slab(-1.6, -2.4, 3.2, 2.4, yB + 0.005);
        K.micro().col(AC.detail, 0.4); for (let i = 1; i < 16; i++) K.seg(1.2, yB + 0.008, -2.4 + 0.3 * i, 3.2, yB + 0.008, -2.4 + 0.3 * i); for (let i = 1; i < 7; i++) K.seg(1.2 + 0.3 * i, yB + 0.008, -2.4, 1.2 + 0.3 * i, yB + 0.008, 2.4);
        K.fine().col(AC.star, 0.8).fill(0xb08a7c).slab(1.35, -0.36, 3.2, 0.36, yB + 0.012);
        K.col(AC.detail).fill(FC.white).rail([[3.15, yB, 0.5], [3.15, yB, 2.35], [-1.55, yB, 2.35]], 0.14, 0.1).rail([[3.15, yB, -0.5], [3.15, yB, -2.35], [-1.55, yB, -2.35]], 0.14, 0.1);
        K.col(AC.detail).fill(0xa8a090).stairs(3.2, yB, 3.2 + Math.max(0.3, (yB - low) * 0.75), low + 0.02, -0.45, 0.45, Math.max(3, Math.round((yB - low) * 10)));
        //  Đền chính.
        const y0 = yB + 0.16, OR = 0xc4703c, WY = 0xcfae62;
        K.coarse().col(AC.line).fill(FC.stone).box(0, 0, 2.1, 2.9, yB, 0.16);
        K.col(AC.detail).fill(WY).box(-0.08, 0, 1.5, 2.2, y0, 0.52);
        K.fine().col(AC.warm).openings(-0.08, 0, 1.5, 2.2, y0, 0.52, { step: 0.36, ww: 0.24, hh: 0.36, sill: 0.04, mul: [3, 3], fill: 0x5a2a22 });
        for (let i = 0; i <= 8; i++) { const v = -1.3 + 0.325 * i; for (const u of [0.92, -0.98]) if (!(u > 0 && Math.abs(v) < 0.2)) K.coarse().col(AC.red).pillar(u, v, 0.035, y0, 0.54); }
        for (const u of [-0.6, -0.2, 0.2, 0.55]) for (const e of [-1, 1]) K.pillar(u, e * 1.3, 0.035, y0, 0.54);
        K.coarse().col(AC.star).fill(OR); roof(0, 3.3, 2.5, y0 + 0.54, 0.42, 0.09);
        K.coarse().col(AC.detail).fill(WY).box(0, 0, 1.2, 1.95, y0 + 0.78, 0.26);
        K.fine().col(AC.warm).openings(0, 0, 1.2, 1.95, y0 + 0.86, 0.18, { step: 0.2, ww: 0.13, hh: 0.12, sill: 0.02, mul: [2, 1], fill: 0x5a2a22 });
        K.coarse().col(AC.star).fill(OR); roof(0, 2.35, 1.65, y0 + 1.04, 0.36, 0.08);
        K.coarse().col(AC.detail).fill(WY).box(0, 0, 0.62, 1.2, y0 + 1.26, 0.22);
        K.fine().col(AC.warm).openings(0, 0, 0.62, 1.2, y0 + 1.32, 0.16, { step: 0.18, ww: 0.11, hh: 0.1, sill: 0.02, mul: [2, 1], fill: 0x5a2a22 });
        K.coarse().col(AC.star).fill(OR); roof(0, 1.55, 1.0, y0 + 1.48, 0.36, 0.1);
        //  Tiền sảnh: bốn cột, mái đầu hồi quay ra trước, bậc cấp.
        K.coarse().col(AC.line).fill(FC.stone).box(1.2, 0, 0.42, 1.0, yB, 0.16);
        for (const z of [-0.42, 0.42]) K.col(AC.red).pillar(1.33, z, 0.04, y0, 0.52);
        K.coarse().col(AC.star).fill(OR).gable(1.08, 0, 0.66, 1.0, y0 + 0.52, 0.34, 0.1);
        K.fine().col(AC.detail).fill(FC.white).plate([[1.42, y0 + 0.52, -0.52], [1.42, y0 + 0.52, 0.52], [1.42, y0 + 0.84, 0]], [0, y0, 0]);
        K.col(AC.warm).fill(0xd9a93c).face(Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.03 : 0.07; return [1.435, y0 + 0.64 + Math.sin(a) * r, Math.cos(a) * r]; }), [0, y0 + 0.64, 0], 0);
        K.col(AC.detail).fill(0xa9654c).stairs(1.41, y0, 1.75, yB + 0.01, -0.4, 0.4, 4);
        K.fine().col(AC.warm).fill(0x5a2a22).pane(K.on(-0.08, 0, 0, 0.75), 0, y0, 0.34, 0.44, { door: true, mul: [2, 3], fill: 0x7a2f22 });
        //  Lư hương lớn, cây kiểng, hai nhà lầu mái sáu cạnh.
        K.coarse().col(AC.warm).turn(2.2, 0, [[0.08, yB], [0.06, yB + 0.08], [0.14, yB + 0.17], [0.15, yB + 0.26], [0.12, yB + 0.28], [0, yB + 0.25]], 12, { rings: [0, 2, 3, 4] });
        for (const e of [-1, 1]) {
            K.fine().bonsai(1.85, yB, e * 0.62, 0.09, 0.42).bonsai(2.7, yB, e * 0.62, 0.09, 0.36);
            const u = 2.35, v = e * 1.72;
            K.coarse().col(AC.line).fill(FC.stone).prism(u, v, 0.4, yB, 0.1, 6);
            for (let k = 0; k < 6; k++) K.col(AC.red).pillar(u + 0.31 * Math.cos(k * 1.0472), v + 0.31 * Math.sin(k * 1.0472), 0.022, yB + 0.1, 0.4);
            K.coarse().col(AC.star).fill(OR).ngonRoof(u, v, 0.5, 0.16, yB + 0.5, 0.2, 6, 0, 0.05); K.fill(WY).prism(u, v, 0.15, yB + 0.68, 0.1, 6); K.fill(OR).ngonRoof(u, v, 0.28, 0.02, yB + 0.78, 0.2, 6, 0, 0.04);
            for (const [a, b] of [[0.2, 2.05], [-0.9, 2.05], [1.2, 2.1]]) K.coarse().tree(a, yB, e * b, 0.55, 0.2);
        }
        //  Nghĩa trang: đài tròn, các hàng mộ trắng theo vòng cung, lối toả tia.
        const cu = 6.45, yc = low + 0.02;
        K.fine().col(AC.leaf, 0.7).fill(0x5f7d45).disc(cu, yc, 0, 2.15, 2.15, 36);
        K.col(AC.detail).fill(0xada597); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3, c = Math.cos(a), d = Math.sin(a), w = 0.055; K.plate([[cu + c * 0.5 - d * w, yc + 0.008, d * 0.5 + c * w], [cu + c * 2.12 - d * w, yc + 0.008, d * 2.12 + c * w], [cu + c * 2.12 + d * w, yc + 0.008, d * 2.12 - c * w], [cu + c * 0.5 + d * w, yc + 0.008, d * 0.5 - c * w]]); }
        K.coarse().col(AC.detail).fill(FC.marble).turn(cu, 0, [[0.52, yc], [0.52, yc + 0.06], [0.4, yc + 0.06], [0.4, yc + 0.12], [0, yc + 0.12]], 24, { rings: [0, 1, 3] });
        K.fill(0xb8ad9a).prism(cu, 0, 0.13, yc + 0.12, 0.95, 4, Math.PI / 4, 0.05); K.col(AC.warm).fill(0xd9a93c).turn(cu, 0, [[0.03, yc + 1.07], [0.07, yc + 1.14], [0, yc + 1.24]], 5, { rings: [1] });
        for (let r = 0.78; r < 2.05; r += 0.21) {
            const n = Math.round(r * 6.2832 / 0.17);
            for (let i = 0; i < n; i++) {
                const a = (i + 0.5) / n * 6.2832, m = ((a + Math.PI / 6) % (Math.PI / 3)) - Math.PI / 6;
                if (Math.abs(m) * r < 0.1 || !ok(cu + Math.cos(a) * r, Math.sin(a) * r) || K.gy(cu + Math.cos(a) * r, Math.sin(a) * r) > low + 0.05) continue;
                const c = Math.cos(a), d = Math.sin(a), P = (x, z, y) => [cu + c * (r + x) - d * z, y, d * (r + x) + c * z], B = [[-0.055, -0.035], [0.055, -0.035], [0.055, 0.035], [-0.055, 0.035]];
                K.fine().col(AC.detail).fill(0xdcd8cc).face(B.map(([x, z]) => P(x, z, yc + 0.05)), null, 0);
                for (const k of [0, 1, 2]) K.face([P(...B[k], yc), P(...B[k + 1], yc), P(...B[k + 1], yc + 0.05), P(...B[k], yc + 0.05)], P(0, 0, yc), 0);
                K.micro().poly(B.map(([x, z]) => P(x, z, yc + 0.05)), true);
                K.fill(0xb9b2a2).face([P(0.055, -0.035, yc + 0.05), P(0.055, 0.035, yc + 0.05), P(0.055, 0.035, yc + 0.11), P(0.055, -0.035, yc + 0.11)], P(1, 0, yc), 0).fine().poly([P(0.055, -0.035, yc + 0.05), P(0.055, -0.035, yc + 0.11), P(0.055, 0.035, yc + 0.11), P(0.055, 0.035, yc + 0.05)]);
            }
        }
        for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832 + 0.26, u = cu + 2.3 * Math.cos(a), v = 2.3 * Math.sin(a); if (u > 3.8 && ok(u, v)) K.coarse().tree(u, K.gy(u, v), v, 0.5, 0.17); }
    }


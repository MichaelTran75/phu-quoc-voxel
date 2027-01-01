    /*  DINH BÀ THỦY LONG THÁNH MẪU (44 Võ Thị Sáu, Dương Đông) — theo ảnh: cổng tam
        quan vàng, cột đỏ, hai tầng mái ngói viền trắng đầu đao cong; chính điện hai
        tầng mái ngói xanh lục, rồng chầu trên nóc, cột đỏ, cửa giữa sáng đèn; hai dãy
        nhà bên mái xanh lam; cột phướn giữa sân; chậu kiểng. +x là mặt tiền. */
    function dinhBa(K, s) {
        const yaw = 1.178, f = clearSite(s, yaw, [[0, 0], [1.7, 0], [1.7, 1], [1.7, -1], [-1, 1.3], [-1, -1.3], [0.4, 1.3], [0.4, -1.3]], 3), y0 = footY(f.px, f.py, 1) + 0.02;
        K.frame(f.px - CX, y0, f.py - CZ, yaw).coarse();
        K.col(AC.line).fill(FC.stone).slab(-1.15, -1.35, 1.75, 1.35, 0);
        K.micro().col(AC.detail, 0.4); for (let v = -1.2; v < 1.3; v += 0.2) K.seg(0.1, 0.004, v, 1.7, 0.004, v); for (let u = 0.2; u < 1.7; u += 0.2) K.seg(u, 0.004, -1.35, u, 0.004, 1.35);
        const roofX = (u, v, w, d, y, h, l) => K.curvedRoof(u, v, w, d, y, h, l);
        //  Chính điện: bệ, thân vàng, bốn cột đỏ, ba cửa; mái dưới rộng, cổ lầu, mái trên.
        K.coarse().col(AC.line).fill(FC.stone).box(-0.45, 0, 1.2, 1.5, 0, 0.12).fine().stairs(0.15, 0.12, 0.35, 0, -0.35, 0.35, 3);
        K.coarse().col(AC.warm).box(-0.55, 0, 0.85, 1.35, 0.12, 0.58);
        const P = K.on(-0.55, 0, 0, 0.425);
        K.fine().col(AC.warm).pane(P, 0, 0.12, 0.34, 0.42, { door: true, mul: [2, 3], fill: 0xd9572f });
        for (const w of [-0.44, 0.44]) K.pane(P, w, 0.12, 0.24, 0.38, { door: true, mul: [2, 3], fill: FC.red });
        K.col(AC.warm).sign(P, -0.3, 0.3, 0.57, 0.68, FC.red, 0.02, 'DINH BÀ');
        K.openings(-0.55, 0, 0.85, 1.35, 0.12, 0.58, { sides: [1, 3], step: 0.3, mul: [2, 2] });
        for (const v of [-0.62, -0.24, 0.24, 0.62]) K.coarse().col(AC.red).pillar(0.05, v, 0.036, 0.12, 0.58);
        K.coarse().col(AC.green); roofX(-0.45, 0, 1.45, 1.75, 0.7, 0.26, 0.13);
        K.col(AC.red).box(-0.5, 0, 0.6, 0.95, 0.84, 0.24).fine().col(AC.warm).openings(-0.5, 0, 0.6, 0.95, 0.86, 0.2, { sides: [0, 2], step: 0.18, mul: [2, 1], fill: FC.warm });
        K.coarse().col(AC.green); roofX(-0.5, 0, 0.95, 1.3, 1.07, 0.28, 0.13);
        K.col(AC.warm); for (const e of [-1, 1]) K.dragon(-0.5, 1.36, e * 0.06, 0, e, 0.42, 0.055).dragon(0.18, 0.84, e * 0.1, 0, e, 0.42, 0.04);
        K.turn(-0.5, 0, [[0.03, 1.34], [0.05, 1.42], [0, 1.52]], 8, { rings: [1], ribs: 4 });
        //  Hai dãy nhà bên mái xanh lam.
        for (const e of [-1, 1]) {
            K.coarse().col(AC.warm).box(-0.4, e * 1.08, 1.1, 0.46, 0, 0.4).col(AC.blue).gable(-0.4, e * 1.08, 1.1, 0.46, 0.4, 0.2, 0.07);
            K.fine().col(AC.detail).openings(-0.4, e * 1.08, 1.1, 0.46, 0, 0.4, { sides: [e > 0 ? 3 : 1], step: 0.27, sill: 0, hh: 0.3, door: true, mul: [2, 2] });
        }
        //  Cột phướn ba dải cờ, lư hương, chậu kiểng.
        K.coarse().col(AC.warm).seg(0.75, 0, 0, 0.75, 1.75, 0).col(AC.line).fill(FC.stone).box(0.75, 0, 0.26, 0.26, 0, 0.1);
        K.fine(); for (const [v, c, l] of [[0.02, FC.red, 0.95], [0.12, FC.warm, 0.75], [-0.1, 0xb8325a, 0.6]]) K.col(AC.red).fill(c).plate([[0.75, 1.68, v], [0.75, 1.68, v + 0.07], [0.77, 1.68 - l, v + 0.09], [0.77, 1.68 - l, v + 0.02]]);
        K.coarse().col(AC.warm).turn(0.42, 0, [[0.05, 0], [0.09, 0.08], [0.1, 0.15], [0, 0.15]], 10, { rings: [1, 2] });
        for (const e of [-1, 1]) { K.bonsai(0.5, 0, e * 0.62, 0.14, 0.42).bonsai(1.15, 0, e * 0.72, 0.11, 0.34); K.tree(1.45, 0, e * 1.18, 0.8, 0.26); }
        //  Cổng tam quan trước sân: gian giữa hai tầng mái, hai gian bên thấp hơn.
        const gu = 1.6;
        for (const [v, h] of [[-0.62, 0.42], [-0.27, 0.6], [0.27, 0.6], [0.62, 0.42]]) { K.coarse().col(AC.warm).box(gu, v, 0.11, 0.11, 0, h).fine().col(AC.red).sign(K.on(gu, v, 0, 0.055), -0.035, 0.035, 0.08, h - 0.1, FC.red, 0.006); }
        K.coarse().col(AC.warm).box(gu, 0, 0.09, 0.5, 0.5, 0.12).box(gu, -0.45, 0.08, 0.3, 0.34, 0.08).box(gu, 0.45, 0.08, 0.3, 0.34, 0.08);
        K.fine().col(AC.warm).sign(K.on(gu, 0, 0, 0.05), -0.2, 0.2, 0.51, 0.61, FC.red, 0.012);
        K.coarse().col(AC.roof).fill(FC.tile); roofX(gu, 0, 0.4, 0.86, 0.62, 0.11, 0.08);
        K.col(AC.red).box(gu, 0, 0.16, 0.42, 0.72, 0.1).col(AC.roof).fill(FC.tile); roofX(gu, 0, 0.34, 0.66, 0.82, 0.13, 0.08);
        for (const e of [-1, 1]) { K.coarse().col(AC.roof).fill(FC.tile); roofX(gu, e * 0.47, 0.32, 0.5, 0.42, 0.09, 0.06); K.fine().col(AC.detail).rail([[gu, 0, e * 0.3], [gu, 0, e * 0.59]], 0.26, 0.04); }
        K.col(AC.warm); for (const e of [-1, 1]) K.dragon(gu, 0.95, e * 0.03, 0, e, 0.24, 0.035);
    }

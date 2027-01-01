    /*  CHÙA SÙNG ĐỨC (An Thới) — theo ảnh: chánh điện dài mái tôn đỏ, tường vàng, cửa gỗ
        cam xen cột trắng, hai lầu vuông hai tầng mái đỏ đầu đao trên nóc; cổng lầu vàng
        ba tầng mái đỏ giữa sân; hai hàng trụ đèn vàng bệ xanh chóp đỏ; tượng Quan Âm. */
    function sungDuc(K, s) {
        const yaw = 3.5, f = flatSite(s, yaw, 2.4, 1.7, 3), y0 = f.g + 0.02;
        K.frame(f.px - CX, y0, f.py - CZ, yaw).coarse();
        K.col(AC.line).fill(FC.stone).slab(-2.3, -1.7, 2.4, 1.7, 0);
        K.micro().col(AC.detail, 0.4); for (let u = -0.7; u < 2.4; u += 0.22) K.seg(u, 0.004, -1.7, u, 0.004, 1.7); for (let v = -1.5; v < 1.7; v += 0.22) K.seg(-0.8, 0.004, v, 2.4, 0.004, v);
        //  Chánh điện: nền, thân, dãy cửa cam giữa các trụ trắng, mái dài.
        K.coarse().col(AC.line).fill(FC.stone).box(-1.5, 0, 1.35, 3.1, 0, 0.1).col(AC.warm).box(-1.55, 0, 1.1, 2.9, 0.1, 0.5);
        const P = K.on(-1.55, 0, 0, 0.55);
        for (let i = 0; i < 7; i++) { const w = -1.2 + i * 0.4; K.fine().col(AC.warm).pane(P, w, 0.1, 0.24, 0.36, { door: true, mul: [2, 1], fill: i % 2 ? FC.dark : 0xc0662f }); }
        for (let i = 0; i < 8; i++) K.coarse().col(AC.line).fill(FC.white).box(-0.93, -1.4 + i * 0.4, 0.07, 0.07, 0.1, 0.44);
        K.openings(-1.55, 0, 1.1, 2.9, 0.1, 0.5, { sides: [1, 3], step: 0.36, mul: [2, 2] });
        K.coarse().col(AC.red).hip(-1.5, 0, 1.3, 3.05, 0.6, 0.3, 0.1);
        for (const e of [-1, 1]) {                                              // hai lầu trên nóc
            K.coarse().col(AC.warm).box(-1.5, e * 0.85, 0.42, 0.42, 0.72, 0.34).col(AC.red).curvedRoof(-1.5, e * 0.85, 0.64, 0.64, 1.06, 0.13, 0.1);
            K.fine().col(AC.warm).openings(-1.5, e * 0.85, 0.42, 0.42, 0.8, 0.24, { step: 0.36, mul: [2, 2] });
            K.coarse().col(AC.warm).box(-1.5, e * 0.85, 0.26, 0.26, 1.14, 0.18).col(AC.red).curvedRoof(-1.5, e * 0.85, 0.46, 0.46, 1.32, 0.18, 0.1);
        }
        K.keep(() => K.coarse().col(AC.warm).turn(-1.5, 0, [[0.08, 0.88], [0.1, 0.96], [0.03, 1.05], [0, 1.16]], 8, { rings: [1], ribs: 4 }));
        //  Cổng lầu ba tầng mái: tầng trệt rỗng bốn cột, lên cao thu dần.
        const gu = 0.55;
        for (const u of [-0.2, 0.2]) for (const v of [-0.55, -0.2, 0.2, 0.55]) K.coarse().col(AC.warm).box(gu + u, v, 0.08, 0.08, 0, 0.5);
        K.col(AC.red).curvedRoof(gu, 0, 0.72, 1.5, 0.5, 0.13, 0.09);
        K.col(AC.warm).box(gu, 0, 0.42, 0.9, 0.58, 0.26).fine().openings(gu, 0, 0.42, 0.9, 0.6, 0.22, { step: 0.24, ww: 0.13, hh: 0.15, arch: true, mul: [2, 1] });
        K.coarse().col(AC.red).curvedRoof(gu, 0, 0.62, 1.12, 0.84, 0.12, 0.09).col(AC.warm).box(gu, 0, 0.32, 0.62, 0.93, 0.2);
        K.fine().col(AC.warm).sign(K.on(gu, 0, 0, 0.16), -0.26, 0.26, 0.98, 1.1, FC.red, 0.012, 'SÙNG ĐỨC');
        K.coarse().col(AC.red).curvedRoof(gu, 0, 0.54, 0.86, 1.13, 0.2, 0.1);
        K.col(AC.warm); for (const e of [-1, 1]) K.dragon(gu, 1.33, e * 0.04, 0, e, 0.24, 0.035);
        //  Hai hàng trụ đèn dẫn vào.
        for (const e of [-1, 1]) for (let i = 0; i < 5; i++) {
            const u = 1.05 + i * 0.29, v = e * 0.5;
            K.coarse().col(AC.blue).box(u, v, 0.1, 0.1, 0, 0.06).col(AC.warm).box(u, v, 0.06, 0.06, 0.06, 0.2).col(AC.red).turn(u, v, [[0.04, 0.26], [0.045, 0.3], [0, 0.35]], 6, { rings: [1] });
        }
        //  Tượng Quan Âm trên đài sen, tháp nhỏ, bồn hoa, cây.
        K.coarse().col(AC.line).fill(FC.stone).turn(0.4, 1.2, [[0.24, 0], [0.24, 0.1], [0, 0.1]], 14, { rings: [0, 1] }).fine().col(AC.star).lotus(0.4, 1.2, 0.1, 0.12, 0.08).coarse().col(AC.detail).fill(FC.marble).statue(0.4, 1.2, 0.17, 0.62, { halo: 0.1 });
        K.col(AC.line).fill(FC.marble); for (let k = 0; k < 4; k++) K.prism(0.4, -1.2, 0.15 - k * 0.028, k * 0.2, 0.15, 6).ngonRoof(0.4, -1.2, 0.2 - k * 0.03, 0.11 - k * 0.028, 0.15 + k * 0.2, 0.05, 6, 0, 0.02);
        for (const [u, v] of [[-0.6, 1.5], [-0.6, -1.5], [1.3, 1.45], [1.3, -1.45], [2.1, 1.45], [2.1, -1.45]]) K.coarse().tree(u, 0, v, 0.8, 0.27);
    }

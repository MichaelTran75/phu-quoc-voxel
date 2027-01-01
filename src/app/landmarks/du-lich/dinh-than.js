    /*  ĐÌNH THẦN DƯƠNG ĐÔNG — mặt bằng OSM 16×23 m, nhà đình ba gian mái ngói đỏ.
        Chưa có ảnh chụp chuẩn nên vẽ phỏng theo kiểu đình Nam Bộ: võ ca phía trước, chính
        điện phía sau, bình phong hổ giữa sân. */
    function dinhThan(K, s) {
        const yaw = 0.393, f = clearSite(s, yaw, [[0, 0], [1.5, 0], [1.5, 0.8], [1.5, -0.8], [-1.1, 0.8], [-1.1, -0.8]], 3), y0 = footY(f.px, f.py, 1) + 0.02;
        K.frame(f.px - CX, y0, f.py - CZ, yaw).coarse();
        K.col(AC.line).fill(FC.stone).slab(-1.2, -0.95, 1.6, 0.95, 0);
        K.box(-0.35, 0, 1.6, 1.4, 0, 0.1).fine().stairs(0.45, 0.1, 0.62, 0, -0.45, 0.45, 2);
        K.coarse().col(AC.warm).fill(0xbf9a58).box(-0.7, 0, 0.75, 1.2, 0.1, 0.52).col(AC.roof).fill(FC.tile).curvedRoof(-0.7, 0, 1.0, 1.5, 0.62, 0.42, 0.08);
        for (const v of [-0.58, -0.2, 0.2, 0.58]) for (const u of [-0.12, 0.36]) K.coarse().col(AC.red).fill(0x8a4a33).pillar(u, v, 0.032, 0.1, 0.46);
        K.coarse().col(AC.roof).fill(FC.tile).curvedRoof(0.12, 0, 0.8, 1.46, 0.56, 0.3, 0.08);
        const P = K.on(-0.7, 0, 0, 0.375);
        K.fine().col(AC.warm); for (const w of [-0.38, 0, 0.38]) K.pane(P, w, 0.1, 0.28, 0.4, { door: true, mul: [4, 3], fill: FC.red });
        K.sign(K.on(0.12, 0, 0, 0.36), -0.3, 0.3, 0.47, 0.57, FC.red, 0.01, 'ĐÌNH THẦN');
        K.openings(-0.7, 0, 0.75, 1.2, 0.1, 0.52, { sides: [1, 3], step: 0.36, mul: [3, 2] });
        K.col(AC.warm); for (const e of [-1, 1]) K.dragon(-0.7, 1.03, e * 0.05, 0, e, 0.36, 0.045);
        K.coarse().col(AC.warm).box(1.05, 0, 0.08, 0.62, 0, 0.4).col(AC.roof).fill(FC.tile).gable(1.05, 0, 0.08, 0.62, 0.4, 0.06, 0.05);
        K.fine().col(AC.star).sign(K.on(1.05, 0, 0, 0.04), -0.24, 0.24, 0.08, 0.34, 0xc79a4a, 0.008);
        for (const e of [-1, 1]) K.coarse().tree(1.3, 0, e * 0.75, 0.85, 0.28).fine().rail([[1.58, 0, e * 0.22], [1.58, 0, e * 0.93]], 0.2, 0.05);
    }

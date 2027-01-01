    /*  SÂN KHẤU TINH HOA VIỆT NAM (Grand World) — khu diễn thực cảnh ngoài trời, ô đất OSM
        khoảng 110×110 m. Chưa có ảnh toàn cảnh nên vẽ phỏng theo: khán đài bậc, sân khấu
        nước có đầm sen, cổng làng, mái đình và luỹ tre làm nền, hai trụ đèn. */
    function tinhHoaStage(K, s) {
        const yaw = 0.41 + Math.PI, f = clearSite(s, yaw, [[-1.8, -1.6], [-1.8, 1.6], [1.8, -1.6], [1.8, 1.6], [0, 0], [0, 1.6], [0, -1.6]], 4), y0 = footY(f.px, f.py, 2) + 0.02;
        K.frame(f.px - CX, y0, f.py - CZ, yaw);
        K.coarse().col(AC.line).fill(FC.stone).slab(-1.8, -1.6, 1.8, 1.6, 0);
        for (let i = 0; i < 6; i++) {                                            // khán đài sáu bậc
            K.coarse().col(AC.line).fill(FC.white).box(0.95 + i * 0.14, 0, 0.14, 2.6, 0, 0.08 + i * 0.08);
            K.fine().col(AC.red); for (let v = -1.2; v <= 1.21; v += 0.1) if (Math.abs(Math.abs(v) - 0.45) > 0.06) K.block(0.96 + i * 0.14, v, 0.05, 0.07, 0.08 + i * 0.08, 0.05);
        }
        K.coarse().col(AC.water).slab(-0.75, -1.4, 0.75, 1.4, 0.02);             // mặt nước, sàn diễn nổi
        K.col(AC.trunk).fill(FC.wood).box(-0.05, 0, 0.6, 1.0, 0.02, 0.05).box(-0.5, 0, 0.5, 0.24, 0.02, 0.05);
        for (const [u, v, r] of [[0.45, -0.9, 0.09], [0.2, -1.12, 0.07], [0.5, 0.85, 0.09], [0.1, 1.1, 0.08], [-0.45, 0.8, 0.08], [-0.4, -0.95, 0.09], [0.6, 0.1, 0.07]]) { K.coarse().col(AC.green).turn(u, v, [[r * 1.5, 0.026], [0, 0.028]], 9, { rings: [0] }).fine().col(AC.star).lotus(u, v, 0.03, r, r * 0.9); }
        //  Nền sân khấu: mái đình giữa, hai nhà tranh, cổng làng, luỹ tre.
        K.coarse().col(AC.line).fill(FC.stone).box(-1.25, 0, 0.8, 1.7, 0, 0.1).col(AC.trunk).fill(FC.wood).box(-1.3, 0, 0.45, 1.1, 0.1, 0.36);
        for (const v of [-0.62, -0.22, 0.22, 0.62]) K.pillar(-0.95, v, 0.03, 0.1, 0.36);
        K.fine().col(AC.warm); for (const w of [-0.36, 0, 0.36]) K.pane(K.on(-1.3, 0, 0, 0.225), w, 0.1, 0.26, 0.3, { door: true, mul: [4, 2], fill: FC.warm });
        K.coarse().col(AC.roof).fill(FC.tile).curvedRoof(-1.25, 0, 0.95, 1.65, 0.46, 0.42, 0.14);
        for (const e of [-1, 1]) {
            K.coarse().col(AC.trunk).fill(FC.wood).box(-1.15, e * 1.22, 0.4, 0.44, 0, 0.22); K.thatch(-1.15, e * 1.22, 0.4, 0.44, 0.22, 0.24, 0.08, 0, 0.3);
            K.fine().col(AC.leaf); for (let k = 0; k < 9; k++) { const u = -1.68 + 0.04 * (k % 3), v = e * (0.15 + k * 0.17), h = 0.85 + 0.12 * (k % 4); for (const q of [-0.1, 0, 0.1]) K.curve(t => [u + 0.02 * k % 0.05 + 0.1 * t * t, h * t * (1 - 0.12 * t * t), v + q * (0.3 + t * t)], 6); K.keep(() => K.fill(FC.leaf).turn(u + 0.06, v, [[0.05, h * 0.45], [0.15, h * 0.72], [0.09, h * 0.95], [0, h * 1.05]], 6, { rings: [1] })); }
            K.coarse().col(AC.detail).fill(FC.dark).box(0.85, e * 1.48, 0.09, 0.09, 0, 1.0); K.fine().col(AC.warm).box(0.8, e * 1.46, 0.08, 0.22, 0.92, 0.12);
        }
        K.coarse().col(AC.warm); for (const v of [-0.17, 0.17]) K.box(-0.72, v, 0.07, 0.07, 0.02, 0.36);
        K.box(-0.72, 0, 0.07, 0.42, 0.36, 0.08).col(AC.roof).fill(FC.tile).curvedRoof(-0.72, 0, 0.2, 0.5, 0.44, 0.09, 0.05);
    }

    /*  NHÀ MÁY RÁC — Đồng Cây Sao (cơ sở tạm đang chạy): xưởng phân loại mái răng
        cưa, nhà xưởng phụ, luống ủ phân, trạm cân, hàng rào. Bãi Bổn (chưa vận
        hành): lò đốt, nhà tiếp nhận, ống khói có sàn thao tác, hệ xử lý khí,
        băng tải — nét mờ hơn vì nhà máy chưa chạy. */
    function wastePlant(K, s, kind) {
        const base = footY(s.px, s.py, 5);
        //  Hàng rào: trụ đứng từ đúng mặt đất tại chỗ, dây rào nét đứt.
        const fence = (x0, z0, x1, z1) => {
            for (const [a, b, c, d] of [[x0, z0, x1, z0], [x1, z0, x1, z1], [x1, z1, x0, z1], [x0, z1, x0, z0]]) for (let i = 0, n = Math.round(Math.hypot(c - a, d - b) / 1.1); i < n; i++) { const u = a + (c - a) * i / n, v = b + (d - b) * i / n, g = K.gy(u, v); K.box(u, v, 0.05, 0.05, g, Math.max(0.5, 0.52 - g)); }
            for (const y of [0.25, 0.5]) K.dashed(0.3).rect(x0, z0, x1, z1, y).dashed(0);
        };
        K.frame(s.x, base, s.z, dirTo(s.px, s.py, false));
        if (kind === 'sort') {
            K.coarse().col(AC.line).fill(0x8f9a94).box(0, 0, 6, 2.6, 0, 1.0).fine().col(AC.detail).openings(0, 0, 6, 2.6, 0, 1.0, { sides: [1, 3], step: 1.0, ww: 0.62, hh: 0.72, sill: 0, door: true, mul: [1, 7], fill: 0x5d6b6e }).openings(0, 0, 6, 2.6, 0, 1.0, { sides: [0, 2], step: 0.6, ww: 0.36, hh: 0.3, sill: 0.5, mul: [3, 1] }).coarse().col(AC.line);
            for (let i = 0; i < 4; i++) { const u0 = -3 + i * 1.5, c0 = [u0 + 0.8, 0.5, 0]; K.fill(0x7d8a86).face([[u0, 1.0, -1.3], [u0, 1.0, 1.3], [u0 + 1.2, 1.7, 1.3], [u0 + 1.2, 1.7, -1.3]], c0, 0).fill(FC.glass).face([[u0 + 1.2, 1.7, -1.3], [u0 + 1.2, 1.7, 1.3], [u0 + 1.5, 1.0, 1.3], [u0 + 1.5, 1.0, -1.3]], c0, 0).cast([[u0, 1.0, -1.3], [u0, 1.0, 1.3], [u0 + 1.2, 1.7, 1.3], [u0 + 1.2, 1.7, -1.3], [u0 + 1.5, 1.0, -1.3], [u0 + 1.5, 1.0, 1.3]]); for (const z of [-1.3, 1.3]) K.fill(0x8f9a94).face([[u0, 1.0, z], [u0 + 1.2, 1.7, z], [u0 + 1.5, 1.0, z]], [u0, 1, 0], 0); K.fine().tiles([u0, 1.0, -1.3], [u0, 1.0, 1.3], [u0 + 1.2, 1.7, -1.3], [u0 + 1.2, 1.7, 1.3]); for (let z = -1; z < 1.3; z += 0.33) K.seg(u0 + 1.2, 1.7, z, u0 + 1.5, 1.0, z); K.coarse(); }
            for (let i = 0; i < 4; i++) { const u0 = -3 + i * 1.5; K.seg(u0, 1.0, -1.3, u0 + 1.2, 1.7, -1.3).seg(u0 + 1.2, 1.7, -1.3, u0 + 1.5, 1.0, -1.3).seg(u0, 1.0, 1.3, u0 + 1.2, 1.7, 1.3).seg(u0 + 1.2, 1.7, 1.3, u0 + 1.5, 1.0, 1.3).seg(u0 + 1.2, 1.7, -1.3, u0 + 1.2, 1.7, 1.3); }
            K.box(-1.2, 3.4, 3, 2, 0, 0.8).col(AC.roof).gable(-1.2, 3.4, 3, 2, 0.8, 0.5);
            K.fine().col(AC.detail, 0.75);
            for (let i = 0; i < 5; i++) { const v = -4.6 + i * 0.75; K.keep(() => { K.fill(0x5b4a35); for (const s of [-1, 1]) K.face([[-2.5, 0.35, v], [2.5, 0.35, v], [2.5, 0, v + s * 0.3], [-2.5, 0, v + s * 0.3]], [0, -1, v], 0); for (const e of [-2.5, 2.5]) K.face([[e, 0.35, v], [e, 0, v - 0.3], [e, 0, v + 0.3]], [0, 0, v], 0); K.cast([[-2.5, 0.35, v], [2.5, 0.35, v], [2.5, 0, v], [-2.5, 0, v]]); }).seg(-2.5, 0.35, v, 2.5, 0.35, v).seg(-2.5, 0, v - 0.3, -2.5, 0.35, v).seg(-2.5, 0.35, v, -2.5, 0, v + 0.3); }
            K.box(4.4, 2.6, 0.6, 0.6, 0, 0.5).rect(3.2, 3.2, 4.8, 3.8, 0.04);
            fence(-5.5, -5.5, 5.8, 5.2);
        } else {
            const a = 0.75;
            K.coarse().col(AC.line, a).fill(0x9aa39c).box(0, 0, 4, 3, 0, 2.2).fine().openings(0, 0, 4, 3, 0, 2.2, { floors: 2, step: 0.7, ww: 0.42, hh: 0.5, mul: [3, 2] }).coarse().gable(0, 0, 4, 3, 2.2, 0.5, 0.05).box(-3.6, 0, 3, 2.4, 0, 1.4);
            K.cyl(2.8, -2.0, 0.28, 0, 5.6, 12, 4);
            K.fine().col(AC.detail, 0.7 * a);
            for (const y of [2.2, 3.8, 5.0]) K.ell(2.8, y, -2.0, 0.55, 0.55, 12);
            K.cyl(2.6, 1.6, 0.5, 0, 1.6, 12, 4).cyl(3.8, 1.6, 0.35, 0, 1.2, 10, 2);
            K.seg(-2.1, 0.2, 0, -0.5, 1.8, 0).seg(-2.1, 0.2, 0.4, -0.5, 1.8, 0.4);
            K.mullions(0, 0, 4, 3, 0, 2.2, 0.5);
            fence(-6, -4.5, 5.2, 4.5);
        }
    }


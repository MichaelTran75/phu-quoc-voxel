    /*  NHÀ MÁY RÁC — Đồng Cây Sao (cơ sở tạm đang chạy): xưởng phân loại mái răng
        cưa, nhà xưởng phụ, luống ủ phân, trạm cân, hàng rào. Bãi Bổn (chưa vận
        hành): lò đốt, nhà tiếp nhận, ống khói có sàn thao tác, hệ xử lý khí,
        băng tải — nét mờ hơn vì nhà máy chưa chạy. */
    function wastePlant(K, s, kind) {
        const base = footY(s.px, s.py, 5);
        K.frame(s.x, base, s.z, dirTo(s.px, s.py, false));
        if (kind === 'sort') {
            K.coarse().col(AC.line).box(0, 0, 6, 2.6, 0, 1.0);
            for (let i = 0; i < 4; i++) { const u0 = -3 + i * 1.5; K.seg(u0, 1.0, -1.3, u0 + 1.2, 1.7, -1.3).seg(u0 + 1.2, 1.7, -1.3, u0 + 1.5, 1.0, -1.3).seg(u0, 1.0, 1.3, u0 + 1.2, 1.7, 1.3).seg(u0 + 1.2, 1.7, 1.3, u0 + 1.5, 1.0, 1.3).seg(u0 + 1.2, 1.7, -1.3, u0 + 1.2, 1.7, 1.3); }
            K.box(-1.2, 3.4, 3, 2, 0, 0.8).col(AC.roof).gable(-1.2, 3.4, 3, 2, 0.8, 0.5);
            K.fine().col(AC.detail, 0.75);
            for (let i = 0; i < 5; i++) { const v = -4.6 + i * 0.75; K.seg(-2.5, 0.35, v, 2.5, 0.35, v).seg(-2.5, 0, v - 0.3, -2.5, 0.35, v).seg(-2.5, 0.35, v, -2.5, 0, v + 0.3); }
            K.box(4.4, 2.6, 0.6, 0.6, 0, 0.5).rect(3.2, 3.2, 4.8, 3.8, 0.04);
            K.dashed(0.3).rect(-5.5, -5.5, 5.8, 5.2, 0.5).dashed(0);
        } else {
            const a = 0.75;
            K.coarse().col(AC.line, a).box(0, 0, 4, 3, 0, 2.2).gable(0, 0, 4, 3, 2.2, 0.5, 0.05).box(-3.6, 0, 3, 2.4, 0, 1.4);
            K.cyl(2.8, -2.0, 0.28, 0, 5.6, 12, 4);
            K.fine().col(AC.detail, 0.7 * a);
            for (const y of [2.2, 3.8, 5.0]) K.ell(2.8, y, -2.0, 0.55, 0.55, 12);
            K.cyl(2.6, 1.6, 0.5, 0, 1.6, 12, 4).cyl(3.8, 1.6, 0.35, 0, 1.2, 10, 2);
            K.seg(-2.1, 0.2, 0, -0.5, 1.8, 0).seg(-2.1, 0.2, 0.4, -0.5, 1.8, 0.4);
            K.mullions(0, 0, 4, 3, 0, 2.2, 0.5);
            K.dashed(0.3).rect(-6, -4.5, 5.2, 4.5, 0.5).dashed(0);
        }
    }


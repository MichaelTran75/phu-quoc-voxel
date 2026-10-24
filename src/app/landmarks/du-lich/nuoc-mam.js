    /*  NHÀ THÙNG NƯỚC MẮM KHẢI HOÀN — xưởng mái tôn hai mái trên cột, bên trong hai
        dãy thùng gỗ ủ chượp (thùng cao 2–4 m, ủ cá cơm với muối ít nhất 12 tháng):
        mỗi thùng có đai, nắp; vài thùng nữa ngoài sân. */
    function fishSauce(K, s) {
        const LU = 5.6, LV = 2.8, H = 1.25;
        //  Xưởng dọc theo đường, lùi vào lề; +1,3 ở đầu xưởng cho dãy thùng ngoài sân.
        const o = besideRoad(s.px, s.py, LU / 2 + 1.3, LV / 2 + 0.2), yaw = o.yaw;
        const okAt = (u, v) => { const [x, y] = localPx(o, yaw, u, v); return isLand(x, y); };
        K.frame(o.px - CX, footY(o.px, o.py, 3), o.py - CZ, yaw);
        K.coarse().col(AC.line);
        for (let i = 0; i <= 6; i++) { const u = -LU / 2 + i * LU / 6; for (const v of [-LV / 2, LV / 2]) K.seg(u, 0, v, u, H, v); }
        K.rect(-LU / 2, -LV / 2, LU / 2, LV / 2, H).gable(0, 0, LU, LV, H, 0.65, 0.18);
        K.fine().col(AC.detail, 0.55);
        for (let u = -LU / 2 - 0.1; u <= LU / 2 + 0.11; u += 0.28)              // tôn sóng
            for (const sv of [-1, 1]) K.seg(u, H, sv * (LV / 2 + 0.18), u, H + 0.65, 0);
        const barrel = (u, v, r, h) => {
            K.coarse().col(AC.trunk).cyl(u, v, r, 0, h, 14, 4);
            K.fine().col(AC.detail, 0.75).ell(u, h * 0.25, v, r * 1.03, r * 1.03, 14).ell(u, h * 0.6, v, r * 1.03, r * 1.03, 14).ell(u, h + 0.05, v, r * 0.85, r * 0.85, 12);
            K.seg(u - r * 0.5, h + 0.05, v, u + r * 0.5, h + 0.05, v);
        };
        for (let i = 0; i < 5; i++) for (const v of [-0.62, 0.62]) barrel(-2.2 + i * 1.1, v, 0.44, 0.95);
        for (const v of [-0.9, 0, 0.9]) if (okAt(LU / 2 + 0.9, v)) barrel(LU / 2 + 0.9, v, 0.36, 0.8);
        K.fine().col(AC.detail, 0.8);                                             // thang lên miệng thùng
        for (const sv of [-1, 1]) K.seg(-2.2 + 0.5, 0, sv * 0.1, -2.2 + 0.5, 1.15, sv * 0.1);
        for (let y = 0.2; y < 1.1; y += 0.2) K.seg(-1.7, y, -0.1, -1.7, y, 0.1);
    }


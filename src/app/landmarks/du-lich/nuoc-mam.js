    /*  NHÀ THÙNG NƯỚC MẮM KHẢI HOÀN — chi tiết theo ảnh nhà thùng Phú Quốc
        (Wikimedia Commons): xưởng dài mái tôn trên vì kèo gỗ, lối đi giữa, HAI DÃY
        thùng gỗ ủ chượp sơn đỏ cao hơn người (thùng cao 2–4 m, ủ cá cơm với muối ít
        nhất 12 tháng). Mỗi thùng quấn nhiều đai mây dày, kê trên chân đế cho ráo
        đáy, có nắp và vòi rút; thang dựa để leo lên miệng thùng; vài thùng ngoài sân. */
    function fishSauce(K, s) {
        const LU = 5.6, LV = 2.8, H = 1.6, RH = 0.7;
        //  Xưởng dọc theo đường, lùi vào lề; +1,3 ở đầu xưởng cho dãy thùng ngoài sân.
        const o = besideRoad(s.px, s.py, LU / 2 + 1.3, LV / 2 + 0.2), yaw = o.yaw;
        const okAt = (u, v) => { const [x, y] = localPx(o, yaw, u, v); return isLand(x, y); };
        K.frame(o.px - CX, footY(o.px, o.py, 3), o.py - CZ, yaw);
        K.coarse().col(AC.line);
        K.fill(0x9c958a).box(0, 0, LU + 0.3, LV + 0.3, -0.1, 0.11);
        for (let i = 0; i <= 6; i++) { const u = -LU / 2 + i * LU / 6; for (const v of [-LV / 2, LV / 2]) K.coarse().col(AC.trunk).box(u, v, 0.09, 0.09, 0, H); }
        for (const v of [-LV / 2, LV / 2]) K.col(AC.trunk).box(0, v, LU, 0.07, H - 0.1, 0.1);
        //  Mái: tôn lợp nửa sau; nửa trước để lộ vì kèo và hai dãy thùng (mặt cắt mô hình).
        for (const sv of [-1, 1]) { const q = [[-LU / 2 - 0.18, H, sv * (LV / 2 + 0.18)], [LU * 0.08, H, sv * (LV / 2 + 0.18)], [LU * 0.08, H + RH, 0], [-LU / 2 - 0.18, H + RH, 0]]; K.coarse().col(AC.roof).plate(q, [0, 0, 0]).cast(q).fine().tiles(q[0], q[1], q[3], q[2]); }
        K.coarse().col(AC.line).hollow().rect(-LU / 2, -LV / 2, LU / 2, LV / 2, H).gable(0, 0, LU, LV, H, RH, 0.18).hollow(false);
        K.fine().col(AC.detail, 0.5);
        for (let u = LU * 0.08 + 0.1; u <= LU / 2 + 0.11; u += 0.28)              // tôn sóng
            for (const sv of [-1, 1]) K.seg(u, H, sv * (LV / 2 + 0.18), u, H + RH, 0);
        K.col(AC.trunk, 0.85);
        for (let i = 0; i <= 6; i++) {                                         // vì kèo gỗ: thanh cái, trụ giữa, thanh chống
            const u = -LU / 2 + i * LU / 6;
            K.seg(u, H, -LV / 2, u, H, LV / 2).seg(u, H, 0, u, H + RH, 0)
                .seg(u, H, -LV / 4, u, H + RH, 0).seg(u, H, LV / 4, u, H + RH, 0);
        }
        K.seg(-LU / 2, H + RH * 0.5, -LV / 4, LU / 2, H + RH * 0.5, -LV / 4).seg(-LU / 2, H + RH * 0.5, LV / 4, LU / 2, H + RH * 0.5, LV / 4);   // xà gồ
        K.col(AC.detail, 0.45).seg(-LU / 2, 0.01, -0.35, LU / 2, 0.01, -0.35).seg(-LU / 2, 0.01, 0.35, LU / 2, 0.01, 0.35);   // lối đi giữa
        //  Thùng: thân đỏ, 6 đai mây, chân đế, nắp, vòi rút ở chân thùng phía lối đi.
        const barrel = (u, v, r, h, tap) => {
            const y0 = 0.12;
            K.coarse().col(AC.red, 0.95).cyl(u, v, r, y0, h, 14, 4);
            K.micro().col(AC.red, 0.7); for (let k = 0; k < 18; k++) { const a = k / 9 * Math.PI; K.seg(u + Math.cos(a) * r * 1.003, y0, v + Math.sin(a) * r * 1.003, u + Math.cos(a) * r * 1.003, y0 + h, v + Math.sin(a) * r * 1.003); }
            K.fine().col(AC.warm).fill(0x9a7444); for (let k = 1; k <= 6; k++) { const y = y0 + h * (k - 0.5) / 6; K.skin(u, v, [[r * 1.04, y], [r * 1.04, y + 0.03]], 14); }
            K.fill(FC.wood).skin(u, v, [[r * 0.94, y0 + h + 0.04], [0, y0 + h + 0.04]], 14).col(AC.trunk, 0.9);
            for (let k = 1; k <= 6; k++) { const y = y0 + h * (k - 0.5) / 6; K.ell(u, y, v, r * 1.04, r * 1.04, 14).ell(u, y + 0.03, v, r * 1.04, r * 1.04, 14); }
            for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2 + Math.PI / 4; K.seg(u + Math.cos(a) * r * 0.7, 0, v + Math.sin(a) * r * 0.7, u + Math.cos(a) * r * 0.7, y0, v + Math.sin(a) * r * 0.7); }
            K.col(AC.detail, 0.75).ell(u, y0 + h + 0.04, v, r * 0.88, r * 0.88, 12).seg(u - r * 0.5, y0 + h + 0.04, v, u + r * 0.5, y0 + h + 0.04, v);
            if (tap) K.seg(u, y0 + 0.08, v - tap * r, u, y0 + 0.08, v - tap * (r + 0.12)).seg(u, y0 + 0.08, v - tap * (r + 0.12), u, y0 - 0.02, v - tap * (r + 0.12));
        };
        for (let i = 0; i < 6; i++) for (const sv of [-1, 1]) barrel(-2.25 + i * 0.9, sv * 0.85, 0.4, 1.15, sv);
        for (const v of [-0.9, 0, 0.9]) if (okAt(LU / 2 + 0.9, v)) barrel(LU / 2 + 0.9, v, 0.36, 0.9, 0);
        K.fine().col(AC.detail, 0.8);                                           // thang dựa vào thùng đầu dãy
        for (const du of [-0.1, 0.1]) K.seg(-2.25 + du, 0, -0.35, -2.25 + du, 1.35, -0.42);
        for (let y = 0.2; y < 1.3; y += 0.2) K.seg(-2.35, y, -0.35 - y * 0.05, -2.15, y, -0.35 - y * 0.05);
    }


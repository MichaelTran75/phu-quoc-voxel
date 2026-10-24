    /* ════════ HẠ TẦNG ════════ */

    /*  ĐẬP HỒ DƯƠNG ĐÔNG & TRẠM BƠM — đập đất mặt cắt hình thang (đỉnh đập có
        đường, mái thượng lưu, mái hạ lưu, cơ đập), tràn xả lũ bậc nước, tháp lấy
        nước giữa lòng hồ có cầu công tác nối ra đỉnh đập, trạm bơm nước thô phía
        hạ lưu với hai đường ống. Tuyến đập đặt VUÔNG GÓC với hướng từ lòng hồ ra
        đập — đúng cách một con đập chặn ngang thung lũng. */
    function damAndPump(K, dam, lake) {
        const yaw = Math.atan2(dam.py - lake.py, dam.px - lake.px);             // +x: xuôi về hạ lưu
        const cy = footY(dam.px, dam.py, 3) + 0.3;
        K.frame(dam.x, cy, dam.z, yaw).coarse().col(AC.line);
        for (const u of [-0.35, 0.35]) K.seg(u, 0, -5, u, 0, 5);
        K.seg(-2.4, -1.3, -5.5, -2.4, -1.3, 5.5).seg(2.8, -1.6, -5.8, 2.8, -1.6, 5.8);
        for (const v of [-5, 5]) K.seg(-0.35, 0, v, -2.4, -1.3, v * 1.1).seg(0.35, 0, v, 2.8, -1.6, v * 1.16);
        K.fine().col(AC.detail, 0.7).seg(1.5, -0.8, -5.4, 1.5, -0.8, 5.4);
        for (let v = -4.5; v <= 4.51; v += 0.75) K.seg(-0.35, 0, v, -2.4, -1.3, v * 1.1);
        //  Tràn xả lũ bậc nước ở đầu đập.
        K.coarse().col(AC.line).seg(0.35, 0, 3.6, 4.5, -1.8, 3.6).seg(0.35, 0, 4.6, 4.5, -1.8, 4.6);
        K.fine().col(AC.water, 0.85);
        for (let i = 0; i < 8; i++) { const u = 0.35 + i * 0.52, y = -i * 0.225; K.seg(u, y, 3.6, u, y, 4.6).seg(u, y, 4.1, u + 0.52, y - 0.225, 4.1); }
        //  Tháp lấy nước + cầu công tác.
        K.coarse().col(AC.line).cyl(-4.2, -1.5, 0.45, -1.4, 2.2, 12, 4).seg(-0.35, 0.2, -1.4, -3.75, 0.2, -1.4).seg(-0.35, 0.2, -1.65, -3.75, 0.2, -1.65);
        K.col(AC.roof).pyramid(-4.2, -1.5, 0.9, 0.9, 0.8, 0.35, 0.05);
        //  Trạm bơm hạ lưu + đường ống.
        const pu = 4.6, pv = -2.4, pg = footY(...localPx(dam, yaw, pu, pv), 2) - cy;
        K.coarse().col(AC.line).box(pu, pv, 1.8, 1.3, pg, 0.9).col(AC.roof).gable(pu, pv, 1.8, 1.3, pg + 0.9, 0.5);
        K.col(AC.line);
        for (const v of [-0.25, 0.25]) K.seg(-0.4, -0.6, pv + v, pu - 0.9, pg + 0.3, pv + v).seg(pu + 0.9, pg + 0.3, pv + v, pu + 6, pg + 0.25, pv + v * 1.4);
        K.fine().col(AC.detail, 0.8);
        for (let u = pu + 1.6; u < pu + 6; u += 1.0) K.seg(u, pg, pv - 0.45, u, pg + 0.3, pv - 0.45).seg(u, pg, pv + 0.45, u, pg + 0.3, pv + 0.45);
    }


    /*  HỒ QUY HOẠCH (Cửa Cạn, Suối Lớn) — nét đứt: tuyến đập chặn và đường viền
        mặt hồ dự kiến phía thượng lưu (phía xa biển). */
    function plannedLake(K, s) {
        const yaw = dirTo(s.px, s.py, false);
        const base = footY(s.px, s.py, 2);
        K.frame(s.x, base, s.z, yaw).dashed(0.4).coarse().col(AC.water, 0.9);
        K.ell(-5.5, 0.1, 0, 5, 3.6, 36);
        K.col(AC.line, 0.85).seg(0, 0.4, -3.8, 0, 0.4, 3.8).seg(0.8, -0.2, -4.2, 0.8, -0.2, 4.2);
        K.dashed(0);
    }


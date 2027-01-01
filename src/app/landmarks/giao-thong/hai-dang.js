    /*  HẢI ĐĂNG AN THỚI, HÒN DĂM — tháp đèn (xem lightTower) trên đúng vị trí OSM,
        nhà trực đèn mái bốn mái cạnh chân tháp. Chưa tìm được đặc tính chớp của hai
        đèn này nên KHÔNG cho nhấp nháy — chỉ đèn Dương Đông có nhịp lấy từ hải đồ. */
    function lighthouse(K, lon, lat) {
        const [px, py] = lonLatToPx(lon, lat), yaw = dirTo(px, py, false), o = { px, py };
        K.frame(px - CX, footY(px, py, 1), py - CZ, yaw);
        const [lu, ly, lv] = lightTower(K, 0, 0, 0, 2.4);
        K.fine().col(AC.warm, 0.9).ell(lu, ly, lv, 0.36, 0.36, 12);
        for (const [u, v] of [[-1.1, 0.7], [-1.1, -0.7], [0.9, 0.9]]) {
            const [x, y] = localPx(o, yaw, u, v);
            if (!isLand(x, y)) continue;
            const g = Math.max(K.gy(u - 0.45, v - 0.35), K.gy(u + 0.45, v - 0.35), K.gy(u + 0.45, v + 0.35), K.gy(u - 0.45, v + 0.35));
            K.coarse().col(AC.line).fill(FC.white).box(u, v, 0.9, 0.7, g, 0.42).fine().col(AC.detail).openings(u, v, 0.9, 0.7, g, 0.42, { step: 0.34, ww: 0.17, hh: 0.2, mul: [2, 2] }).coarse().col(AC.roof).hip(u, v, 0.9, 0.7, g + 0.42, 0.3, 0.1);
            break;
        }
    }


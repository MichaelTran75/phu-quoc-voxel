    /*  VƯỜN TIÊU NGỌC HÀ — hàng trụ tiêu bám đất, dây tiêu leo xoắn quanh trụ, tán
        lá trên đỉnh, chùm hạt chín đỏ; nhà vườn kiêm quầy bán, nong phơi tiêu. */
    function pepperFarm(K, s) {
        const o = besideRoad(s.px, s.py, 3.6, 2.0), yaw = o.yaw;
        const okAt = (u, v) => { const [x, y] = localPx(o, yaw, u, v); return isLand(x, y); };
        K.frame(o.px - CX, 0, o.py - CZ, yaw);
        for (let i = 0; i < 8; i++) for (let j = 0; j < 7; j++) {
            const u = -3.4 + i * 0.6, v = (j - 3) * 0.6;
            if (!okAt(u, v)) continue;
            const g = K.gy(u, v), h = 0.85;
            K.coarse().col(AC.trunk).seg(u, g, v, u, g + h, v);
            K.col(AC.leaf).ell(u, g + h + 0.02, v, 0.17, 0.17, 7);
            K.fine().col(AC.leaf, 0.8).curve(t => { const a = t * Math.PI * 6 + i + j; return [u + Math.cos(a) * 0.11, g + 0.08 + t * (h - 0.1), v + Math.sin(a) * 0.11]; }, 18);
            if ((i * 3 + j) % 4 === 0) K.col(AC.red).seg(u + 0.1, g + h * 0.62, v - 0.05, u + 0.13, g + h * 0.48, v + 0.04).seg(u - 0.11, g + h * 0.4, v + 0.06, u - 0.13, g + h * 0.28, v - 0.03);
        }
        const hu = 1.9;
        if (okAt(hu, 0)) {
            const g = Math.max(K.gy(hu, -0.8), K.gy(hu, 0.8), K.gy(hu, 0));
            K.coarse().col(AC.line).box(hu, 0, 1.0, 1.7, g, 0.6).col(AC.roof).hip(hu, 0, 1.0, 1.7, g + 0.6, 0.4, 0.18);
            K.fine().col(AC.detail, 0.8).seg(hu + 0.5, g, -0.2, hu + 0.5, g + 0.42, -0.2).seg(hu + 0.5, g + 0.42, -0.2, hu + 0.5, g + 0.42, 0.2).seg(hu + 0.5, g + 0.42, 0.2, hu + 0.5, g, 0.2);
            K.col(AC.warm, 0.85);
            for (const v of [-1.5, -0.9, 0.9, 1.5]) if (okAt(hu + 1.1, v)) K.ell(hu + 1.1, K.gy(hu + 1.1, v) + 0.05, v, 0.25, 0.25, 12);   // nong phơi tiêu
        }
    }


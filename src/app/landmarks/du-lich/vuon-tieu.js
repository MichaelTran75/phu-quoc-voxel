    /*  VƯỜN TIÊU NGỌC HÀ — theo ảnh vườn tiêu (Wikimedia Commons): dây tiêu phủ kín
        trụ thành những CỘT LÁ cao thẳng hàng, đầu trụ nhô lên trên tán; chùm hạt
        chín đỏ; hàng cọc rào phía trước vườn; nhà vườn kiêm quầy bán, nong phơi tiêu. */
    function pepperFarm(K, s) {
        const o = besideRoad(s.px, s.py, 3.6, 2.1), yaw = o.yaw;
        const okAt = (u, v) => { const [x, y] = localPx(o, yaw, u, v); return isLand(x, y); };
        K.frame(o.px - CX, 0, o.py - CZ, yaw);
        for (let i = 0; i < 8; i++) for (let j = 0; j < 7; j++) {
            const u = -3.4 + i * 0.6, v = (j - 3) * 0.6;
            if (!okAt(u, v)) continue;
            const g = K.gy(u, v), h = 1.15, r0 = 0.15, r1 = 0.1, rAt = f => r0 + (r1 - r0) * f;
            //  Cột lá: vòng chân, vòng giữa, vòng ngọn, bốn đường sinh; đầu trụ gỗ nhô lên.
            K.coarse().col(AC.leaf);
            K.turn(u, v, [[r0 * 0.85, g], [r0 * 1.1, g + h * 0.12], [r0 * 0.92, g + h * 0.34], [r0 * 1.04, g + h * 0.55], [r1 * 1.05, g + h * 0.8], [r1 * 0.9, g + h], [0, g + h * 1.03]], 8, { rings: [1, 3, 5], a0: i + j });
            K.seg(u, g + 0.04, v, u, g + h, v);
            K.col(AC.trunk).seg(u, g + h, v, u, g + h + 0.12, v);
            K.fine().col(AC.leaf, 0.75);
            for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2 + i + j; K.seg(u + Math.cos(a) * r0, g + h * 0.08, v + Math.sin(a) * r0, u + Math.cos(a) * r1, g + h, v + Math.sin(a) * r1); }
            K.curve(t => { const a = t * Math.PI * 8 + i + j, r = rAt(t) * 1.05; return [u + Math.cos(a) * r, g + 0.1 + t * (h - 0.12), v + Math.sin(a) * r]; }, 24);
            if ((i * 3 + j) % 4 === 0) K.col(AC.red).seg(u + 0.14, g + h * 0.62, v - 0.05, u + 0.16, g + h * 0.48, v + 0.04).seg(u - 0.14, g + h * 0.4, v + 0.06, u - 0.16, g + h * 0.28, v - 0.03);
        }
        //  Hàng cọc rào phía trước vườn (phía v âm), căng một sợi dây.
        K.fine().col(AC.trunk, 0.85);
        let prev = null;
        for (let u = -3.6; u <= 0.85; u += 0.3) {
            if (!okAt(u, -2.05)) { prev = null; continue; }
            const g = K.gy(u, -2.05);
            K.box(u, -2.05, 0.045, 0.045, g, 0.3);
            if (prev) K.col(AC.detail, 0.5).seg(prev[0], prev[1] + 0.24, -2.05, u, g + 0.24, -2.05).col(AC.trunk, 0.85);
            prev = [u, g];
        }
        const hu = 1.9;
        if (okAt(hu, 0)) {
            const g = Math.max(K.gy(hu, -0.8), K.gy(hu, 0.8), K.gy(hu, 0));
            K.coarse().col(AC.line).fill(FC.wood).box(hu, 0, 1.0, 1.7, g, 0.6).fine().col(AC.detail).openings(hu, 0, 1.0, 1.7, g, 0.6, { sides: [1, 2, 3], step: 0.5, ww: 0.24, hh: 0.26, mul: [2, 2] }).pane(K.on(hu, 0, 0, 0.5), 0.5, g + 0.2, 0.34, 0.26, { mul: [2, 2] }).pane(K.on(hu, 0, 0, 0.5), -0.5, g + 0.2, 0.34, 0.26, { mul: [2, 2] }).pane(K.on(hu, 0, 0, 0.5), 0, g, 0.36, 0.44, { door: true, mul: [2, 2], fill: 0x4a3524 }).coarse().col(AC.roof).hip(hu, 0, 1.0, 1.7, g + 0.6, 0.4, 0.18);
            K.fine().col(AC.detail, 0.8).seg(hu + 0.5, g, -0.2, hu + 0.5, g + 0.42, -0.2).seg(hu + 0.5, g + 0.42, -0.2, hu + 0.5, g + 0.42, 0.2).seg(hu + 0.5, g + 0.42, 0.2, hu + 0.5, g, 0.2);
            for (const v of [-1.5, -0.9, 0.9, 1.5]) {                           // nong phơi tiêu, hạt tiêu rải trong nong
                if (!okAt(hu + 1.1, v)) continue;
                const y = K.gy(hu + 1.1, v) + 0.05;
                K.col(AC.warm).turn(hu + 1.1, v, [[0.25, y], [0.27, y + 0.03], [0.24, y + 0.03], [0.23, y + 0.012], [0, y + 0.012]], 14, { rings: [1] }).fill(0x3a3026).disc(hu + 1.1, y + 0.015, v, 0.2, 0.2, 12);
                K.col(AC.trunk, 0.9);
                for (let k = 0; k < 6; k++) { const a = k * 2.4, r = 0.06 + 0.025 * k; K.seg(hu + 1.1 + Math.cos(a) * r, y + 0.01, v + Math.sin(a) * r, hu + 1.1 + Math.cos(a) * r + 0.03, y + 0.01, v + Math.sin(a) * r); }
            }
        }
    }


    /*  KHU NGHỈ DƯỠNG — xếp THEO ĐƯỜNG BỜ chứ không rải ngẫu nhiên: hàng ô dù &
        ghế nằm sát cát, hàng dừa, dãy biệt thự mái chảy nhìn ra biển, bể bơi, khối
        khách sạn nhiều tầng có ban công, sảnh mái lớn. Bốn kiểu theo đúng chất
        từng bãi: khu nghỉ lớn (Bãi Dài), dãy khách sạn (Bãi Trường), phố Địa Trung
        Hải có tháp đồng hồ (Sunset Town), bungalow mái lá (Bãi Sao). */
    function resort(K, lon, lat, kind) {
        const [px0, py0] = snapLand(...lonLatToPx(lon, lat));
        const c = coastSite(px0, py0), yaw = c.sea;
        const okAt = (u, v) => { const [x, y] = localPx(c, yaw, u, v); return isLand(x, y); };
        const yAt = (u, v, r) => { const [x, y] = localPx(c, yaw, u, v); return footY(x, y, r || 1); };
        K.frame(c.x, 0, c.z, yaw);
        const villa = (u, v) => {
            if (!okAt(u, v)) return;
            const y = yAt(u, v, 1);
            K.coarse().col(AC.line).box(u, v, 1.3, 1.5, y, 0.62).col(AC.roof).hip(u, v, 1.3, 1.5, y + 0.62, 0.55, 0.18);
            K.fine().col(AC.detail, 0.8).seg(u + 0.65, y, v - 0.3, u + 0.65, y + 0.45, v - 0.3).seg(u + 0.65, y + 0.45, v - 0.3, u + 0.65, y + 0.45, v + 0.3)
                .seg(u + 0.65, y + 0.45, v + 0.3, u + 0.65, y, v + 0.3);
            K.col(AC.water, 0.9).rect(u + 0.95, v - 0.45, u + 1.75, v + 0.45, y + 0.05);
        };
        const hotel = (u, v, len, fl) => {
            if (!okAt(u, v)) return;
            const y = yAt(u, v, 3), h = fl * 0.4;
            K.coarse().col(AC.line).box(u, v, 1.8, len, y, h).box(u, v, 0.8, 1.0, y + h, 0.45);
            K.fine().col(AC.detail, 0.7).floors(u, v, 1.8, len, y, h, fl);
            for (let z = -len / 2 + 0.6; z < len / 2 - 0.3; z += 0.6) K.seg(u + 0.9, y, v + z, u + 0.9, y + h, v + z);   // vách ban công hướng biển
            K.col(AC.detail, 0.6).rect(u - 0.6, v - len / 2 + 0.4, u + 0.6, v - len / 2 + 2.2, y + h + 0.35);            // giàn rooftop bar
        };
        const pool = (u, v, w, d) => {
            if (!okAt(u, v)) return;
            const y = yAt(u, v, 2) + 0.06;
            K.coarse().col(AC.water).curve(f => { const a = f * Math.PI * 2; return [u + Math.cos(a) * w / 2, y, v + Math.sin(a) * d / 2 * (1 + 0.15 * Math.cos(a * 2))]; }, 28);
            K.fine().col(AC.water, 0.6);
            for (let i = -1; i <= 1; i++) K.seg(u + i * w * 0.18, y, v - d * 0.35, u + i * w * 0.18, y, v + d * 0.35);
            K.col(AC.detail, 0.8);
            for (let i = 0; i < 6; i++) { const z = v - d * 0.4 + i * d * 0.16; K.rect(u + w / 2 + 0.25, z, u + w / 2 + 0.75, z + 0.18, y + 0.08); }
        };
        const beach = (z0, z1) => {
            K.fine();
            for (let z = z0; z <= z1; z += 1.6) {
                if (!okAt(-0.8, z)) continue;
                const y = yAt(-0.8, z, 0) + 0.05;
                K.col(AC.warm, 0.9).ell(-0.8, y + 0.5, z, 0.42, 0.42, 8).seg(-0.8, y, z, -0.8, y + 0.5, z);
                K.col(AC.detail, 0.8).rect(-0.5, z - 0.35, -0.1, z - 0.18, y).rect(-0.5, z + 0.18, -0.1, z + 0.35, y);
            }
            K.coarse();
            for (let z = z0 + 0.8; z <= z1; z += 2.2) if (okAt(-1.9, z)) K.palm(-1.9, yAt(-1.9, z, 0), z, 1.9, 0.3, 0.6 + z * 0.37);
        };
        if (kind === 'resort') {
            beach(-11, 11);
            for (let z = -10.4; z <= 10.5; z += 2.6) villa(-3.8, z);
            pool(-6.2, 0, 3.4, 5.4);
            hotel(-9.4, -5.6, 7, 8); hotel(-9.4, 5.6, 7, 8);
            if (okAt(-12.4, 0)) { const y = yAt(-12.4, 0, 2); K.coarse().col(AC.line).box(-12.4, 0, 2.4, 4.4, y, 1.0).col(AC.roof).hip(-12.4, 0, 2.4, 4.4, y + 1.0, 1.1, 0.35); }
        } else if (kind === 'long') {
            beach(-12, 12);
            for (let z = -7.5; z <= 7.6; z += 3) villa(-3.4, z);
            pool(-5.8, 0, 3, 4.2);
            hotel(-8.2, -8.6, 6.5, 6); hotel(-8.2, 0, 6.5, 7); hotel(-8.2, 8.6, 6.5, 6);
        } else if (kind === 'town') {
            //  Phố Sunset Town: dãy nhà phố mái dốc san sát + tháp đồng hồ đầu phố.
            for (const u of [-3.8, -6.6, -9.4]) for (let v = -7.5; v <= 7.6; v += 1.5) {
                if (!okAt(u, v)) continue;
                const y = yAt(u, v, 1), h = 1.1 + 0.35 * ((Math.abs(v * 7 + u * 3) | 0) % 3);
                K.coarse().col(AC.line).box(u, v, 2.0, 1.25, y, h).col(AC.roof).gable(u, v, 2.0, 1.25, y + h, 0.55, 0.08);
                K.fine().col(AC.detail, 0.75).seg(u + 1.0, y + h * 0.55, v - 0.4, u + 1.0, y + h * 0.55, v + 0.4)
                    .seg(u + 1.0, y + 0.08, v - 0.15, u + 1.0, y + 0.55, v - 0.15).seg(u + 1.0, y + 0.55, v - 0.15, u + 1.0, y + 0.55, v + 0.15).seg(u + 1.0, y + 0.55, v + 0.15, u + 1.0, y + 0.08, v + 0.15);
            }
            if (okAt(-2.0, 0)) {
                const y = yAt(-2.0, 0, 1);
                K.coarse().col(AC.line).box(-2.0, 0, 0.9, 0.9, y, 4.2).col(AC.roof).pyramid(-2.0, 0, 0.9, 0.9, y + 4.2, 1.1, 0.12);
                K.fine().col(AC.warm).curve(t => [-1.54, y + 3.6 + Math.sin(t * Math.PI * 2) * 0.3, Math.cos(t * Math.PI * 2) * 0.3], 12);
                K.col(AC.detail).seg(-1.53, y + 3.6, 0, -1.53, y + 3.82, 0).seg(-1.53, y + 3.6, 0, -1.53, y + 3.6, 0.17);
            }
            K.fine().col(AC.detail, 0.6).seg(-0.6, yAt(-0.6, -9, 0) + 0.05, -9, -0.6, yAt(-0.6, 9, 0) + 0.05, 9);   // đường dạo ven biển
        } else {
            //  Bãi Sao: bungalow sàn gỗ mái lá dốc, quán bar mái tranh, ghế dù.
            beach(-8, 8);
            for (let v = -7.2; v <= 7.3; v += 2.4) {
                if (!okAt(-3.0, v)) continue;
                const y = yAt(-3.0, v, 1);
                K.fine().col(AC.detail, 0.8);
                for (const [a, b] of [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]) K.seg(-3.0 + a, y, v + b, -3.0 + a, y + 0.3, v + b);
                K.coarse().col(AC.line).box(-3.0, v, 1.0, 1.0, y + 0.3, 0.5).col(AC.roof).pyramid(-3.0, v, 1.0, 1.0, y + 0.8, 0.85, 0.25);
            }
            if (okAt(-1.4, 0)) {
                const y = yAt(-1.4, 0, 1);
                K.coarse().col(AC.roof).gable(-1.4, 0, 1.4, 3.2, y + 0.75, 0.6, 0.25);
                K.col(AC.line);
                for (const [a, b] of [[-0.6, -1.5], [0.6, -1.5], [0.6, 1.5], [-0.6, 1.5]]) K.seg(-1.4 + a, y, b, -1.4 + a, y + 0.75, b);
                K.fine().col(AC.detail, 0.8).rect(-1.75, -1.1, -1.05, 1.1, y + 0.45);
            }
        }
    }


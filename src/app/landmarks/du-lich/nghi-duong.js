    /*  KHU NGHỈ DƯỠNG — xếp THEO ĐƯỜNG BỜ chứ không rải ngẫu nhiên: hàng ô dù &
        ghế nằm sát cát, hàng dừa, dãy biệt thự mái chảy nhìn ra biển, bể bơi, khối
        khách sạn nhiều tầng có ban công, sảnh mái lớn. Ba kiểu theo đúng chất
        từng bãi: khu nghỉ lớn (Bãi Dài), dãy khách sạn (Bãi Trường), bungalow mái lá (Bãi Sao). */
    function resort(K, lon, lat, kind) {
        const [px0, py0] = snapLand(...lonLatToPx(lon, lat));
        const c = coastSite(px0, py0), yaw = c.sea;
        const okAt = (u, v) => { const [x, y] = localPx(c, yaw, u, v); return isLand(x, y); };
        const yAt = (u, v, r) => { const [x, y] = localPx(c, yaw, u, v); return footY(x, y, r || 1); };
        K.frame(c.x, 0, c.z, yaw);
        const villa = (u, v) => {
            if (!okAt(u, v)) return;
            const y = yAt(u, v, 1);
            K.coarse().col(AC.line).fill(FC.stone).box(u + 0.35, v, 2.3, 1.9, y - 0.06, 0.1);
            K.col(AC.line).fill(0xc9bda2).box(u, v, 1.3, 1.5, y + 0.04, 0.6).col(AC.roof).hip(u, v, 1.3, 1.5, y + 0.64, 0.55, 0.18);
            const P = K.on(u, v, 0, 0.65);
            K.fine().col(AC.detail).pane(P, 0, y + 0.04, 0.8, 0.44, { door: true, mul: [4, 1], fill: FC.glass }).pane(P, -0.58, y + 0.18, 0.2, 0.28, { mul: [1, 2] }).pane(P, 0.58, y + 0.18, 0.2, 0.28, { mul: [1, 2] });
            K.openings(u, v, 1.3, 1.5, y + 0.04, 0.6, { sides: [1, 2, 3], step: 0.55, ww: 0.26, hh: 0.28, mul: [2, 2] });
            for (const e of [-0.7, 0.7]) K.col(AC.trunk).pillar(u + 0.78, v + e, 0.028, y + 0.04, 0.6);
            K.col(AC.water).slab(u + 0.95, v - 0.45, u + 1.45, v + 0.45, y + 0.05);
        };
        const hotel = (u, v, len, fl) => {
            if (!okAt(u, v)) return;
            const y = yAt(u, v, 3), h = fl * 0.4;
            K.coarse().col(AC.line).fill(0xc6bba4).box(u, v, 1.8, len, y, h).fill(FC.white).box(u, v, 0.8, 1.0, y + h, 0.45);
            K.fine().cornice(u, v, 1.8, len, y + h, 0.03, 0.09);
            const P = K.on(u, v, 0, 0.9), n = Math.round(len / 0.6);
            for (let k = 0; k < n; k++) {                                        // mỗi gian: cửa kính lùa + ban công, vách ngăn
                const w = -len / 2 + (k + 0.5) * len / n;
                for (let q = 0; q < fl; q++) {
                    const yb = y + q * 0.4;
                    K.fine().col(AC.detail, 0.9).pane(P, w, yb + 0.04, 0.4, 0.27, { door: true, mul: [2, 1], fill: q ? FC.dark : FC.glass });
                    if (q) K.fill(FC.white).face([P(w - len / n / 2, yb, 0), P(w + len / n / 2, yb, 0), P(w + len / n / 2, yb, 0.16), P(w - len / n / 2, yb, 0.16)], null, 0).face([P(w - len / n / 2, yb - 0.02, 0.16), P(w + len / n / 2, yb - 0.02, 0.16), P(w + len / n / 2, yb + 0.12, 0.16), P(w - len / n / 2, yb + 0.12, 0.16)], P(w, yb, 0), 0);
                }
                if (k) K.fill(FC.white).face([P(w - len / n / 2, y + 0.38, 0), P(w - len / n / 2, y + 0.38, 0.16), P(w - len / n / 2, y + h, 0.16), P(w - len / n / 2, y + h, 0)], P(w, y, 0), 0);
            }
            for (let q = 1; q < fl; q++) K.fine().col(AC.line, 0.9).seg(...P(-len / 2, y + q * 0.4 + 0.12, 0.162), ...P(len / 2, y + q * 0.4 + 0.12, 0.162)).seg(...P(-len / 2, y + q * 0.4 - 0.02, 0.162), ...P(len / 2, y + q * 0.4 - 0.02, 0.162));
            K.micro().col(AC.detail, 0.8).openings(u, v, 1.8, len, y, h, { sides: [1, 2, 3], floors: fl, step: 0.6, ww: 0.24, hh: 0.2, mul: [1, 1] });
            K.fine().col(AC.water).slab(u - 0.5, v + len / 2 - 2.2, u + 0.5, v + len / 2 - 0.5, y + h + 0.1).col(AC.trunk);          // bể tầng thượng, giàn bar
            for (const a of [-0.6, 0.6]) for (const b of [0.4, 1.3, 2.2]) K.box(u + a, v - len / 2 + b, 0.05, 0.05, y + h, 0.36);
            for (const a of [-0.6, 0.6]) K.box(u + a, v - len / 2 + 1.3, 0.05, 1.96, y + h + 0.32, 0.04);
            for (let b = 0.4; b <= 2.21; b += 0.2) K.box(u, v - len / 2 + b, 1.3, 0.04, y + h + 0.36, 0.04);
        };
        const pool = (u, v, w, d) => {
            if (!okAt(u, v)) return;
            const y = yAt(u, v, 2) + 0.06;
            const rim = (e, yy) => Array.from({ length: 28 }, (_, i) => { const a = i / 14 * Math.PI; return [u + Math.cos(a) * (w / 2 + e), yy, v + Math.sin(a) * (d / 2 + e) * (1 + 0.15 * Math.cos(a * 2))]; });
            K.coarse().col(AC.line).fill(FC.stone).plate(rim(0.22, y - 0.012)).col(AC.water).face(rim(0, y), null, 0);
            K.curve(f => { const a = f * Math.PI * 2; return [u + Math.cos(a) * w / 2, y, v + Math.sin(a) * d / 2 * (1 + 0.15 * Math.cos(a * 2))]; }, 28);
            K.fine().col(AC.water, 0.6);
            for (let i = -1; i <= 1; i++) K.seg(u + i * w * 0.18, y, v - d * 0.35, u + i * w * 0.18, y, v + d * 0.35);
            K.col(AC.detail, 0.8);
            for (let i = 0; i < 6; i++) { const z = v - d * 0.4 + i * d * 0.16; K.lounger(u + w / 2 + 0.45, y, z + 0.09); }
        };
        const beach = (z0, z1) => {
            K.fine();
            for (let z = z0; z <= z1; z += 1.6) {
                if (!okAt(-0.8, z)) continue;
                const y = yAt(-0.8, z, 0) + 0.05;
                K.parasol(-0.8, y, z, 0.42, 0.5, kind === 'resort' ? 0xb98a4a : kind === 'long' ? 0x5b7f99 : 0xa8604a);
                if (okAt(-0.15, z - 0.3) && okAt(-0.15, z + 0.3)) K.lounger(-0.3, y, z - 0.27).lounger(-0.3, y, z + 0.27);
            }
            K.coarse();
            for (let z = z0 + 0.8; z <= z1; z += 2.2) if (okAt(-1.9, z)) K.palm(-1.9, yAt(-1.9, z, 0), z, 1.9, 0.3, 0.6 + z * 0.37);
        };
        if (kind === 'resort') {
            beach(-11, 11);
            for (let z = -10.4; z <= 10.5; z += 2.6) villa(-3.8, z);
            pool(-6.2, 0, 3.4, 5.4);
            hotel(-9.4, -5.6, 7, 8); hotel(-9.4, 5.6, 7, 8);
            if (okAt(-12.4, 0)) { const y = yAt(-12.4, 0, 2); K.coarse().col(AC.warm).box(-12.4, 0, 2.4, 4.4, y, 1.0).fine().col(AC.detail).openings(-12.4, 0, 2.4, 4.4, y, 1.0, { step: 0.55, ww: 0.4, hh: 0.75, sill: 0, door: true, mul: [3, 4], fill: FC.glass }); for (let k = 0; k < 6; k++) K.coarse().col(AC.trunk).pillar(-11.0, -2.1 + k * 0.84, 0.06, y, 1.0); K.coarse().col(AC.roof).hip(-12.4, 0, 2.4, 4.4, y + 1.0, 1.1, 0.35); }
        } else if (kind === 'long') {
            beach(-12, 12);
            for (let z = -7.5; z <= 7.6; z += 3) villa(-3.4, z);
            pool(-5.8, 0, 3, 4.2);
            hotel(-8.2, -8.6, 6.5, 6); hotel(-8.2, 0, 6.5, 7); hotel(-8.2, 8.6, 6.5, 6);
        } else {
            //  Bãi Sao: bungalow sàn gỗ mái lá dốc, quán bar mái tranh, ghế dù.
            beach(-8, 8);
            for (let v = -7.2; v <= 7.3; v += 2.4) {
                if (!okAt(-3.0, v)) continue;
                const y = yAt(-3.0, v, 1);
                K.coarse().col(AC.trunk); for (const [a, b] of [[-0.55, -0.55], [0.75, -0.55], [0.75, 0.55], [-0.55, 0.55]]) K.box(-3.0 + a, v + b, 0.07, 0.07, y, 0.3);
                K.fill(FC.wood).box(-2.9, v, 1.5, 1.3, y + 0.24, 0.06).col(AC.line).fill(FC.wood).box(-3.0, v, 1.0, 1.0, y + 0.3, 0.5);
                const P = K.on(-3.0, v, 0, 0.5);
                K.fine().col(AC.detail).pane(P, 0.15, y + 0.3, 0.42, 0.4, { door: true, mul: [2, 1], fill: FC.glass }).pane(P, -0.28, y + 0.42, 0.2, 0.24, { mul: [2, 2] }).openings(-3.0, v, 1, 1, y + 0.3, 0.5, { sides: [1, 3], step: 0.5, ww: 0.3, hh: 0.24, mul: [3, 1] });
                K.rail([[-2.17, y + 0.3, v + 0.62], [-2.17, y + 0.3, v + 0.2]], 0.18, 0.07).rail([[-2.17, y + 0.3, v - 0.2], [-2.17, y + 0.3, v - 0.62]], 0.18, 0.07).stairs(-2.15, y + 0.3, -1.85, y, v - 0.18, v + 0.18, 3);
                K.coarse().thatch(-3.0, v, 1.0, 1.0, y + 0.8, 0.85, 0.32);
            }
            if (okAt(-1.4, 0)) {
                const y = yAt(-1.4, 0, 1);
                K.coarse().thatch(-1.4, 0, 1.4, 3.2, y + 0.75, 0.75, 0.25, 0.05, 2.2).col(AC.trunk);
                for (const a of [-0.6, 0.6]) for (const b of [-1.5, -0.5, 0.5, 1.5]) K.pillar(-1.4 + a, b, 0.04, y, 0.75);
                K.fill(FC.wood).box(-1.4, 0, 0.5, 2.2, y, 0.4).box(-1.4, 0, 0.6, 2.3, y + 0.4, 0.04);
                for (let b = -0.9; b <= 0.91; b += 0.36) K.fine().col(AC.trunk).fill(FC.wood).turn(-0.95, b, [[0.03, y], [0.03, y + 0.24], [0.08, y + 0.25], [0, y + 0.27]], 7, { rings: [2] });
            }
        }
    }


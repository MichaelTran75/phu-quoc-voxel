    /*  GRAND WORLD — "Venice" của Phú Quốc: kênh uốn lượn có ba cầu vòm, dãy nhà
        phố hai bờ (mái dốc, cửa, ban công), mái vòm tre "Huyền thoại Tre" ở đầu
        kênh; thuyền gondola chạy dọc kênh là bể nét động. */
    function grandWorld(K, A, s) {
        const yaw = dirTo(s.px, s.py, false) + Math.PI / 2;
        const zc = x => 1.4 * Math.sin(x * 0.35);
        K.frame(s.x, 0, s.z, yaw);
        //  Mặt kênh: một mức nước cho cả kênh (thấp nhất dọc tuyến), bờ kênh bám đất.
        let wl = Infinity;
        for (let x = -10; x <= 10; x += 0.5) wl = Math.min(wl, K.gy(x, zc(x)));
        const base = wl;
        K.coarse().col(AC.water);
        for (const off of [-0.9, 0.9]) K.drape(f => { const x = -10 + 20 * f; return [x, zc(x) + off]; }, 60);
        K.fine().col(AC.water, 0.6).curve(f => { const x = -10 + 20 * f; return [x, wl + 0.06, zc(x)]; }, 40).coarse();
        for (const xb of [-4.5, 0.2, 4.6]) {                                   // cầu vòm bắc ngang kênh
            const gb = Math.max(K.gy(xb, zc(xb) - 1.3), K.gy(xb, zc(xb) + 1.3));
            const arc = (ex, dy) => f => [xb + ex, gb + 0.1 + dy + 0.6 * Math.sin(f * Math.PI), zc(xb) - 1.3 + 2.6 * f];
            K.coarse().col(AC.line).curve(arc(-0.35, 0), 10).curve(arc(0.35, 0), 10);
            K.fine().col(AC.detail, 0.8).curve(arc(-0.33, 0.4), 10).curve(arc(0.33, 0.4), 10);
            for (let i = 0; i <= 10; i++) { const p = arc(0, 0)(i / 10); K.seg(xb - 0.35, p[1], p[2], xb + 0.35, p[1], p[2]); }
            K.coarse();
        }
        //  Nhà phố hai bờ — chiều cao xen kẽ cho ra dáng phố cổ.
        for (const side of [-1, 1]) for (let x = -9.4; x <= 9.4; x += 1.25) {
            if (Math.abs(x - -4.5) < 0.8 || Math.abs(x - 0.2) < 0.8 || Math.abs(x - 4.6) < 0.8) continue;
            const v = zc(x) + side * 2.0, h = 1.2 + 0.3 * ((Math.round(x * 4) + (side > 0 ? 1 : 0)) % 3);
            const g = Math.max(K.gy(x - 0.5, v - 0.6), K.gy(x + 0.5, v - 0.6), K.gy(x - 0.5, v + 0.6), K.gy(x + 0.5, v + 0.6));
            K.coarse().col(AC.line).box(x, v, 1.1, 1.4, g, h).col(AC.roof).gable(x, v, 1.1, 1.4, g + h, 0.5, 0.06);
            K.fine().col(AC.detail, 0.75);
            const fz = v - side * 0.7;
            for (const fy of [0.45, 0.95]) if (fy < h - 0.1) K.seg(x - 0.3, g + fy, fz, x + 0.3, g + fy, fz);
            K.seg(x - 0.15, g, fz, x - 0.15, g + 0.35, fz).seg(x + 0.15, g, fz, x + 0.15, g + 0.35, fz);
        }
        //  Mái vòm tre ở đầu kênh: kinh tuyến + vĩ tuyến.
        const dx = 12.2, dz = zc(10), gd = Math.max(K.gy(dx - 1.5, dz), K.gy(dx + 1.5, dz), K.gy(dx, dz - 1.5), K.gy(dx, dz + 1.5));
        K.coarse().col(AC.line);
        for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; K.curve(f => [dx + Math.cos(a) * 2.4 * Math.cos(f * Math.PI / 2), gd + 2.4 * Math.sin(f * Math.PI / 2), dz + Math.sin(a) * 2.4 * Math.cos(f * Math.PI / 2)], 8); }
        K.ell(dx, gd, dz, 2.4, 2.4, 28);
        K.fine().col(AC.detail, 0.8);
        for (const e of [0.35, 0.7, 1.05, 1.35]) K.ell(dx, gd + 2.4 * Math.sin(e), dz, 2.4 * Math.cos(e), 2.4 * Math.cos(e), 24);
        //  Gondola: 3 chiếc lượn dọc kênh, đi rồi quay lại.
        const NG = 3, P = linePool(NG * 8, i => (i % 8) >= 6 ? rgba(AC.warm) : rgba(AC.detail, 0.95));
        A.group.add(P.mesh);
        const fr = { ox: s.x, oz: s.z, c: Math.cos(yaw), s: Math.sin(yaw), y: base + 0.12 };
        A.upd.push(tt => {
            pen.at(P.arr, 0);
            for (let g = 0; g < NG; g++) {
                const ph = (tt * 0.035 + g / NG) % 2, f = ph < 1 ? ph : 2 - ph, dir = ph < 1 ? 1 : -1;
                const x = -9 + 18 * f, z = zc(x) + (g - 1) * 0.3, dzdx = 1.4 * 0.35 * Math.cos(x * 0.35) * dir;
                const lx = dir, lz = dzdx, L = Math.hypot(lx, lz);
                const hx = (lx * fr.c - lz * fr.s) / L, hz = (lx * fr.s + lz * fr.c) / L;
                pen.frame(fr.ox + x * fr.c - z * fr.s, fr.y, fr.oz + x * fr.s + z * fr.c, hx, hz, 0.55);
                pen.shape(SHP_GONDOLA);
            }
            P.mesh.geometry.attributes.position.needsUpdate = true;
        });
    }


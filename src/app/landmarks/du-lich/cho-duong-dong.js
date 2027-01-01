    /*  CHỢ DƯƠNG ĐÔNG — nhà lồng mới ba tầng (OSM: 43×44 m, cao 15 m). Theo ảnh: góc nhà
        vát, ban công chạy vòng, diềm mái trắng dày viền đỏ, chữ xanh trên nóc; quanh chân
        là sạp dù vàng – xanh, xe máy, người bán hàng rong. */
    function duongDongMarket(K, s) {
        const yaw = 0.79, pts = []; for (let u = -1.5; u <= 1.6; u += 0.34) for (let v = -1.5; v <= 1.5; v += 0.33) pts.push([u, v]);
        const c = clearSite(s, yaw, pts, 3, 0.08), g = footY(c.px, c.py, 1), k = 0.88;
        K.frame(c.px - CX, g + 0.03, c.py - CZ, yaw, k).coarse();
        K.col(AC.line).fill(0xb7ac95).slab(-1.65, -1.65, 1.8, 1.65, 0);
        const oct = (h, q) => [[h, -h + q], [h, h - q], [h - q, h], [-h + q, h], [-h, h - q], [-h, -h + q], [-h + q, -h], [h - q, -h]], fh = 0.36;
        for (let f = 0; f < 3; f++) {
            K.coarse().col(AC.line).fill(f ? 0xd8d2c2 : 0xbfa987).extrude(oct(1.05, 0.32), f * fh, fh - 0.05);
            K.fill(FC.white).extrude(oct(1.05 + (f < 2 ? 0.14 : 0.22), 0.36), f * fh + fh - 0.05, f < 2 ? 0.05 : 0.16);
            const y = f * fh + fh - 0.055, q = oct(1.05 + (f < 2 ? 0.145 : 0.225), 0.36); K.col(AC.red).fill(FC.red); for (let i = 0; i < 8; i++) { const a = q[i], b = q[(i + 1) % 8]; K.plate([[a[0], y, a[1]], [b[0], y, b[1]], [b[0], y + 0.045, b[1]], [a[0], y + 0.045, a[1]]], [0, y, 0]); }
            for (const t of [0, 1, 2, 3]) { const P = K.on(0, 0, t, 1.05); if (f) K.grid(P, -0.7, 0.7, f * fh + 0.03, f * fh + fh - 0.06, 9, 1, { mw: 0.06, mh: 0.1 }); else for (let i = 0; i < 4; i++) K.fine().col(AC.detail).pane(P, -0.525 + i * 0.35, 0.02, 0.29, 0.25, { door: true, mul: [1, 1], fill: [0x5a4634, 0x6b4d33, 0x3f4b46, 0x74503a][i] }); }
            for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2, d = (2.1 - 0.32) / Math.SQRT2, P = (w, yy, o) => [Math.cos(a) * (d + o) - Math.sin(a) * w, yy, Math.sin(a) * (d + o) + Math.cos(a) * w]; K.grid(P, -0.2, 0.2, f * fh + 0.03, f * fh + fh - 0.06, 3, 1, { mw: 0.06, mh: 0.1, lit: 3 }); }
            if (f === 1) { const q2 = oct(1.18, 0.36); K.fine().col(AC.detail).rail(q2.concat([q2[0]]).map(p => [p[0], fh, p[1]]), 0.1, 0.1); }
        }
        const top = 3 * fh + 0.11;
        K.coarse().col(AC.line).fill(0x9aa0a0).box(-0.1, 0, 1.3, 1.3, top, 0.12).hip(-0.1, 0, 1.3, 1.3, top + 0.12, 0.2, 0.06);
        K.coarse().col(AC.line).fill(0xdfe3e0).box(1.165, 0, 0.06, 1.76, top - 0.01, 0.2);          // lưng biển: nhìn từ sau không thấy chữ ngược
        K.fine().sign(K.on(0, 0, 0, 1.2), -0.88, 0.88, top - 0.01, top + 0.19, 0xdfe3e0, 0.01); K.col(0x2f5fa0).text(K.on(0, 0, 0, 1.2), 'CHỢ DƯƠNG ĐÔNG', -0.8, 0.8, top + 0.03, top + 0.15, 0.02);
        //  Sạp dù, thùng hàng, xe máy, người.
        for (let i = 0; i < 22; i++) {
            const e = i < 13, t = e ? -1.5 + i * 0.25 : -1.2 + (i - 13) * 0.29, u = e ? 1.5 : t, v = e ? t : (i % 2 ? 1.5 : -1.5);
            K.parasol(u, 0, v, 0.125, 0.23, [0xe0b13a, 0x3f6fae, 0xc9473a, 0x4f9468][i % 4]);
            K.fine().col(AC.warm).fill([0xc98a3a, 0x7d9a4a, 0xb8523a][i % 3]).box(u - 0.03, v + 0.03, 0.12, 0.09, 0, 0.05);
            if (i % 2) K.person(u + 0.1, 0, v + 0.08, 0.17, i % 4 === 1 ? AC.red : AC.blue);
        }
        for (let i = 0; i < 8; i++) { const u = 1.22, v = -0.9 + i * 0.24; K.fine().col(AC.detail).fill([0xa33d31, 0x2f3436, 0x3f6c98][i % 3]).box(u, v, 0.13, 0.04, 0.03, 0.05); K.vring(u - 0.05, 0.03, v, 0.025, 6).vring(u + 0.05, 0.03, v, 0.025, 6); }
    }

    /*  INTERCONTINENTAL LONG BEACH — Bãi Trường. Theo ảnh từ trên cao: Sky Tower ở
        giữa (quán INK 360 ở tầng 19), hai cánh dài toả về phía biển và hai cánh ngắn
        về phía đất, đầu cánh bo tròn, ban công giật cấp, mái trồng cỏ có giếng trời
        thuôn dài; hồ bơi chạy dọc trục giữa hai cánh, có mái che trắng hình vỏ sò;
        biệt thự mái cam sát bãi cát. Tỉ lệ các khối phóng theo cỡ ký hiệu. */
    function interContinental(K, s) {
        const yaw = Math.PI + 0.06;
        const o = clearSite(s, yaw, Array.from({ length: 55 }, (_, i) => [5.4 - (i / 11 | 0) * 1.0, -3 + 0.6 * (i % 11)]).concat([[-2.6, 1.6], [-2.6, 0], [-2.6, -1.6]]), 9);
        K.frame(o.px - CX, 0, o.py - CZ, yaw);
        const g = K.gy(0, 0) + 0.02;
        const stad = (x0, z0, x1, z1, r) => { const a = Math.atan2(z1 - z0, x1 - x0), q = []; for (let i = 0; i <= 6; i++) { const t = a - Math.PI / 2 + i / 6 * Math.PI; q.push([x1 + Math.cos(t) * r, z1 + Math.sin(t) * r]); } for (let i = 0; i <= 6; i++) { const t = a + Math.PI / 2 + i / 6 * Math.PI; q.push([x0 + Math.cos(t) * r, z0 + Math.sin(t) * r]); } return q; };
        const ring = (q, y, h, top) => { const n = q.length, c = [q.reduce((t, p) => t + p[0], 0) / n, y, q.reduce((t, p) => t + p[1], 0) / n]; for (let i = 0; i < n; i++) { const a = q[i], b = q[(i + 1) % n]; K.face([[a[0], y, a[1]], [b[0], y, b[1]], [b[0], y + h, b[1]], [a[0], y + h, a[1]]], c, 0); } if (top) K.face(q.map(p => [p[0], y + h, p[1]]), c, 0); return K; };
        const loop = (q, y) => K.poly(q.map(p => [p[0], y, p[1]]), true);
        //  Vườn và lối dạo.
        K.fine().col(AC.leaf, 0.7).fill(0x6c8a4c).plate([[-2.6, g, -2.2], [0.5, g, -2.9], [5.1, g, -2.9], [5.1, g, 2.9], [0.5, g, 2.9], [-2.6, g, 2.2]]);
        K.col(AC.detail).fill(0xb3a68c).disc(-1.9, g + 0.008, 0, 0.62, 0.62, 24).col(AC.leaf).fill(FC.leaf).disc(-1.9, g + 0.016, 0, 0.36, 0.36, 20);
        K.col(AC.detail, 0.8).fill(0xbdb096);
        for (const e of [-1, 1]) K.surf((a, b) => [0.7 + 4.2 * a, g + 0.01, e * (0.62 + 0.18 * Math.sin(a * 9) + 0.09 * b)], 18, 1, 0, 1);
        //  Bốn cánh: 6 tầng, ban công trắng, kính lùi, mái cỏ.
        for (const [x0, z0, x1, z1, nf, r] of [[0.55, 0.85, 3.3, 1.95, 6, 0.34], [0.55, -0.85, 3.3, -1.95, 6, 0.34], [-0.55, 0.75, -1.75, 1.75, 5, 0.29], [-0.55, -0.75, -1.75, -1.75, 5, 0.29]]) {
            const fh = 0.152, L = Math.hypot(x1 - x0, z1 - z0), dx = (x1 - x0) / L, dz = (z1 - z0) / L;
            let q;
            for (let f = 0; f < nf; f++) {
                const k = 0.085 * f, y = g + f * fh;
                q = stad(x0, z0, x1 - dx * k, z1 - dz * k, r);
                const i = stad(x0, z0, x1 - dx * k, z1 - dz * k, r - 0.055);
                K.coarse().col(AC.glass).fill(0x4d666c); ring(i, y, fh);
                K.fine().col(AC.detail).fill(0xe2dccd); ring(q, y + fh - 0.045, 0.045, true); loop(q, y + fh); K.micro(); loop(q, y + fh - 0.045);
                //  Lan can kính và vách ngăn phòng.
                const n = Math.round(L / 0.17);
                for (let t = 0; t <= n; t++) for (const e of [-1, 1]) { const c = (L - k) * t / n, px = x0 + dx * c - dz * e * r, pz = z0 + dz * c + dx * e * r; K.seg(px, y, pz, px, y + fh - 0.045, pz); }
            }
            const yt = g + nf * fh, k = 0.085 * (nf - 1);
            K.cast(q.flatMap(p => [[p[0], g, p[1]], [p[0], yt, p[1]]]));
            K.coarse().col(AC.leaf).fill(0x6f9145); K.face(stad(x0, z0, x1 - dx * k, z1 - dz * k, r - 0.05).map(p => [p[0], yt + 0.02, p[1]]), null, 0); loop(stad(x0, z0, x1 - dx * k, z1 - dz * k, r - 0.05), yt + 0.02);
            const w = stad(x0 + dx * L * 0.22, z0 + dz * L * 0.22, x0 + dx * L * 0.7, z0 + dz * L * 0.7, 0.075);
            K.fine().col(AC.detail).fill(FC.dark).face(w.map(p => [p[0], yt + 0.028, p[1]]), null, 0); loop(w, yt + 0.028);
            K.micro().col(AC.detail, 0.8); for (let i = 1; i < 9; i++) { const c = L * (0.22 + 0.48 * i / 9); K.seg(x0 + dx * c - dz * 0.075, yt + 0.03, z0 + dz * c + dx * 0.075, x0 + dx * c + dz * 0.075, yt + 0.03, z0 + dz * c - dx * 0.075); }
            K.fine().col(AC.leaf); for (let i = 0; i < 9; i++) for (const e of [-1, 1]) { const c = (L - k) * (i + 0.5) / 9; K.skin(x0 + dx * c - dz * e * 0.2, z0 + dz * c + dx * e * 0.2, [[0.04, yt + 0.02], [0.05, yt + 0.06], [0, yt + 0.1]], 6); }
        }
        //  Sảnh đế và mái đón phía đất.
        K.coarse().col(AC.detail).fill(FC.white).prism(0, 0, 0.98, g, 0.42, 8, Math.PI / 8);
        K.fine().col(AC.warm).openings(0, 0, 1.8, 0.8, g, 0.42, { sides: [0, 2], step: 0.22, sill: 0, hh: 0.33, door: true, mul: [2, 2], fill: 0x8d7746 });
        K.coarse().col(AC.detail).fill(FC.marble).box(-1.15, 0, 0.6, 0.9, g + 0.34, 0.05); for (const z of [-0.36, 0.36]) K.pillar(-1.38, z, 0.03, g, 0.34);
        //  Sky Tower: thân tám cạnh bẹt, 19 tầng.
        const oct = (a, b, c) => [[a, -b + c], [a, b - c], [a - c, b], [-a + c, b], [-a, b - c], [-a, -b + c], [-a + c, -b], [a - c, -b]];
        const FH = 0.158, y1 = g + 0.42;
        for (let f = 0; f < 17; f++) {
            const y = y1 + f * FH, k = f > 14 ? 0.07 : 0, q = oct(0.5 - k, 0.74 - k, 0.2);
            K.coarse().col(AC.glass).fill(0x587078); ring(oct(0.45 - k, 0.69 - k, 0.19), y, FH);
            K.fine().col(AC.detail).fill(0xe6dcc4); ring(q, y + FH - 0.05, 0.05, f === 14 || f === 16); loop(q, y + FH); K.micro(); loop(q, y + FH - 0.05);
        }
        const yT = y1 + 17 * FH;
        K.cast(oct(0.5, 0.74, 0.2).flatMap(p => [[p[0], g, p[1]], [p[0], yT, p[1]]]));
        K.coarse().col(AC.detail).fill(0xe2d6bb);
        for (const [x, z] of oct(0.485, 0.725, 0.2)) K.box(x * 0.985, z * 0.985, 0.075, 0.075, y1, 15 * FH);
        for (const [x, w] of [[0.49, 0.1], [-0.49, 0.1]]) K.box(x, 0, 0.05, w, y1, 16 * FH);
        //  Đỉnh: lầu kính INK 360 hai tầng, giàn chóp vàng, kim thu lôi.
        for (const [r, b, y, h] of [[0.36, 0.52, yT, 0.17], [0.26, 0.36, yT + 0.22, 0.15]]) {
            K.coarse().col(AC.warm).fill(0xa8854c); ring(oct(r, b, 0.13), y, h, true); loop(oct(r, b, 0.13), y + h);
            K.fine().col(AC.detail).fill(0xe6dcc4); ring(oct(r + 0.05, b + 0.05, 0.14), y + h, 0.045, true); loop(oct(r + 0.05, b + 0.05, 0.14), y + h + 0.045); loop(oct(r + 0.05, b + 0.05, 0.14), y + h);
            K.micro(); for (const [x, z] of oct(r, b, 0.13)) K.seg(x, y, z, x, y + h, z);
        }
        K.coarse().col(AC.warm).fill(0xc49a4e); K.pyramid(0, 0, 0.3, 0.42, yT + 0.415, 0.3, 0.05); K.seg(0, yT + 0.7, 0, 0, yT + 1.02, 0);
        K.fine(); for (const e of [-1, 1]) for (const d of [-1, 1]) K.seg(e * 0.2, yT + 0.4, d * 0.28, e * 0.1, yT + 0.72, d * 0.12);
        //  Hồ bơi trục giữa: bể dài, cầu ngang, hồ tự do; mái vỏ sò trắng.
        const pool = q => { K.coarse().col(AC.detail).fill(0xc9bda3).face(q.map(([x, z]) => [x, g + 0.03, z]), null, 0); loop(q, g + 0.03); };
        pool([[1.05, -0.36], [3.05, -0.46], [3.05, 0.46], [1.05, 0.36]]);
        K.col(AC.water).fill(FC.water).plate([[1.12, g + 0.04, -0.28], [2.98, g + 0.04, -0.37], [2.98, g + 0.04, 0.37], [1.12, g + 0.04, 0.28]]);
        const blob = Array.from({ length: 26 }, (_, i) => { const t = i / 26 * 6.2832; return [4.0 + 0.78 * Math.cos(t), 0.52 * Math.sin(t) * (1 + 0.12 * Math.cos(3 * t))]; });
        pool(blob.map(([x, z]) => [4 + (x - 4) * 1.14, z * 1.16]));
        K.col(AC.water).fill(FC.water).face(blob.map(([x, z]) => [x, g + 0.04, z]), null, 0); loop(blob, g + 0.04);
        K.micro().col(AC.water, 0.8); for (let i = 1; i < 8; i++) K.curve(t => [1.12 + 1.86 * i / 8 + 0.015 * Math.sin(t * 20), g + 0.044, -0.27 + 0.54 * t], 8);
        for (const k of [0.75, 0.5]) loop(blob.map(([x, z]) => [4 + (x - 4) * k, z * k]), g + 0.044);
        K.coarse().col(AC.detail).fill(FC.marble).surf((a, b) => [3.12 + 0.62 * a, g + 0.16 + 0.17 * Math.sin(a * Math.PI) * (0.6 + 0.4 * Math.sin(b * 9)), 0.42 + 0.42 * b + 0.08 * Math.sin(a * 6)], 8, 6, 4, 3);
        for (const [x, z] of [[3.3, 0.55], [3.6, 0.75], [3.35, 0.78]]) K.fine().seg(x, g, z, x, g + 0.24, z);
        for (let i = 0; i < 7; i++) for (const e of [-1, 1]) { K.lounger(1.2 + 0.27 * i, g + 0.03, e * 0.52); if (i % 2) K.parasol(1.2 + 0.27 * i, g + 0.03, e * 0.62, 0.09, 0.17, FC.red); }
        //  Biệt thự mái cam và dừa.
        for (const e of [-1, 1]) for (let i = 0; i < 5; i++) {
            const x = 4.75 - 0.72 * i, z = e * 2.62;
            K.coarse().col(AC.line).fill(FC.white).box(x, z, 0.4, 0.3, g, 0.18).fine().openings(x, z, 0.4, 0.3, g, 0.18, { sides: [0, e > 0 ? 3 : 1], step: 0.16, mul: [2, 1] });
            K.coarse().col(AC.star).fill(0xb8653a).hip(x, z, 0.4, 0.3, g + 0.18, 0.13, 0.06);
            K.fine().col(AC.water).fill(FC.water).slab(x + 0.27, z - 0.09, x + 0.36, z + 0.09, g + 0.015);
        }
        for (let i = 0; i < 26; i++) { const t = i * 2.399, x = 0.9 + ((i * 0.61) % 1) * 4.1, z = (i % 2 ? 1 : -1) * (x < 3.4 ? 2.28 - 0.05 * (i % 3) : 0.95 + (i * 0.37) % 1.3); if (Math.abs(z) > 0.75) K.coarse().palm(x, g, z, 0.5 + 0.16 * ((i * 0.77) % 1), 0.06, t); }
        for (let i = 0; i < 8; i++) K.tree(-2.35 + 0.1 * (i % 3), g, -1.4 + 0.4 * i, 0.4, 0.16);
    }


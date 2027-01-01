    /*  ĐÀI TƯỞNG NIỆM LIỆT SĨ ĐỒI SIM — cạnh Nhà tù Phú Quốc, tưởng nhớ khoảng
        4.000 tù binh đã mất. Theo ảnh: bậc đá dài lên đồi, hai bên lan can có trụ;
        trên nền tròn nhiều bậc là hai ngọn sóng xanh nhạt cuộn vào nhau (sóng trái
        cao hơn) và khối nhọn ở giữa khoét rỗng hình người, trước mặt là một tượng
        đứng. Khu đài thật sát tỉnh lộ; ký hiệu lùi về phía tây cho khỏi đè đường. */
    function doiSim(K, s) {
        const o = clearSite(s, 0, Array.from({ length: 28 }, (_, i) => [4.3 - (i % 14) * 0.5, i < 14 ? 0.75 : -0.75]).concat([[0, 2.4], [0, -2.4], [1.7, 1.7], [1.7, -1.7]]), 9);
        K.frame(o.px - CX, 0, o.py - CZ, 0);
        const g = K.gy(0, 0) + 0.02, yT = g + 0.6, SEA = 0x86b9cc;
        //  Đồi đắp và sân trên.
        K.coarse().col(AC.leaf).fill(0x67864a).turn(0, 0, [[2.35, g], [2.05, g + 0.35], [1.85, yT], [0, yT]], 26, { rings: [0, 2] });
        K.fine().col(AC.detail).fill(0xa79e8f).disc(0, yT + 0.006, 0, 1.72, 1.72, 30);
        K.micro().col(AC.detail, 0.5); for (let i = 0; i < 30; i++) K.seg(1.32 * Math.cos(i * 0.2094), yT + 0.01, 1.32 * Math.sin(i * 0.2094), 1.72 * Math.cos(i * 0.2094), yT + 0.01, 1.72 * Math.sin(i * 0.2094));
        K.coarse().col(AC.detail).fill(FC.stone).turn(0, 0, [[1.36, yT], [1.36, yT + 0.06], [1.24, yT + 0.06], [1.24, yT + 0.12], [1.12, yT + 0.12], [1.12, yT + 0.18], [0, yT + 0.18]], 30, { rings: [1, 3, 5] });
        //  Bậc đá dài, tường hông và trụ có chậu.
        K.fine().col(AC.detail).fill(0xa98d7c).stairs(1.6, yT, 4.0, g, -0.5, 0.5, 18);
        for (const e of [-1, 1]) {
            const z = e * 0.62;
            K.coarse().col(AC.line).fill(FC.stone).face([[1.6, g, z + 0.08 * e], [4.05, g, z + 0.08 * e], [4.05, g + 0.12, z + 0.08 * e], [1.6, yT + 0.1, z + 0.08 * e]], [2, g, 0]).plate([[1.6, yT + 0.1, z - 0.08], [4.05, g + 0.12, z - 0.08], [4.05, g + 0.12, z + 0.08], [1.6, yT + 0.1, z + 0.08]]);
            K.face([[1.6, g, z - 0.08 * e], [4.05, g, z - 0.08 * e], [4.05, g + 0.12, z - 0.08 * e], [1.6, yT + 0.1, z - 0.08 * e]], [2, g, z], 0);
            for (let i = 0; i < 6; i++) { const x = 1.7 + 0.46 * i, y = yT + 0.1 - (x - 1.6) / 2.45 * (yT - g - 0.02); K.fine().col(AC.detail).fill(0xb4aa97).box(x, z, 0.15, 0.17, y - 0.04, 0.2).fill(FC.marble).cornice(x, z, 0.15, 0.17, y + 0.16, 0.015, 0.025); if (i % 2 === 0) K.bonsai(x, y + 0.185, z, 0.05, 0.2); }
        }
        //  Khối nhọn giữa, khoét hình người; tượng đứng trước.
        const yB = yT + 0.18, R0 = [[0.02, -0.33], [0.13, -0.12], [0.13, 0.12], [0.02, 0.33], [-0.2, 0.2], [-0.2, -0.2]], lv = [[0, 1], [0.55, 0.92], [0.85, 0.7], [1.02, 0.42]];
        K.coarse().col(AC.water).fill(SEA);
        const ring = l => R0.map(([x, z], i) => [x * (0.6 + 0.4 * l[1]), yB + l[0] * (1 + 0.05 * Math.sin(i * 2.4)), z * l[1] + (l[0] > 0.8 ? 0.04 : 0)]);
        const top = [-0.03, yB + 1.32, 0.07];
        for (let l = 0; l < 4; l++) { const a = ring(lv[l]), b = l < 3 ? ring(lv[l + 1]) : null; for (let i = 0; i < 6; i++) { const j = (i + 1) % 6; K.face(b ? [a[i], a[j], b[j], b[i]] : [a[i], a[j], top], [0, a[i][1], 0], 0).seg(...a[i], ...(b ? b[i] : top)); if (l === 1 || l === 3) K.seg(...a[i], ...a[j]); } }
        K.cast([...ring(lv[0]), ...ring(lv[2]), top]);
        const man = [[-0.05, 0], [0.05, 0], [0.055, 0.3], [0.1, 0.42], [0.1, 0.56], [0.045, 0.62], [0.05, 0.68], [0.04, 0.74], [0, 0.77], [-0.04, 0.74], [-0.05, 0.68], [-0.045, 0.62], [-0.1, 0.56], [-0.1, 0.42], [-0.055, 0.3]];
        const M = ([w, y]) => [0.142 - Math.max(0, y - 0.5) * 0.1, yB + 0.04 + y, w * 1.15];
        K.fill(0x2e4a55); for (const part of [[0, 1, 2, 14], [2, 3, 4, 12, 13, 14], [4, 5, 11, 12], [5, 6, 7, 8, 9, 10, 11]]) K.face(part.map(i => M(man[i])), [-1, yB, 0], 0);
        K.fine().poly(man.map(M), true);
        K.coarse().col(AC.trunk).fill(0x5b5348).box(0.42, 0, 0.2, 0.2, yB, 0.07); K.statue(0.42, 0, yB + 0.07, 0.56);
        //  Hai ngọn sóng: thân cuộn, các nhánh bọt nhỏ, gốc sóng.
        const wave = (e, S) => {
            const z0 = e * 0.98, curl = (zb, yb, h, r, dir, w) => {
                const f = t => { const q = Math.min(1, t / 0.5), a = Math.max(0, (t - 0.5) / 0.5) * 4.4; const cz = zb + dir * r, cy = yb + h; return t < 0.5 ? [0, yb + h * q, zb - dir * 0.05 * Math.sin(q * Math.PI)] : [0, cy + Math.sin(a) * r * (1 - 0.08 * a), cz - dir * Math.cos(a) * r * (1 - 0.08 * a)]; };
                K.tube(t => { const p = f(t), k = 1 - 0.78 * t; return [p[0], p[1], p[2], w * 1.15 * k, w * 0.85 * k]; }, 16, 7, { side: [1, 0, 0], lr: 16, ll: 2 });
            };
            K.coarse().col(AC.wake).fill(SEA);
            curl(z0, yB, 0.86 * S, 0.2 * S, -e, 0.27 * S);
            curl(z0 + e * 0.2 * S, yB, 0.48 * S, 0.14 * S, e, 0.2 * S);
            curl(z0 - e * 0.22 * S, yB, 0.3 * S, 0.12 * S, -e, 0.16 * S);
            K.fine(); curl(z0 + e * 0.08 * S, yB + 0.5 * S, 0.24 * S, 0.1 * S, e, 0.12 * S); curl(z0 - e * 0.1 * S, yB + 0.3 * S, 0.22 * S, 0.09 * S, -e, 0.1 * S);
            K.coarse().fill(0x6fa3b8).turn(0, z0, [[0.4 * S, yB], [0.36 * S, yB + 0.12 * S], [0.2 * S, yB + 0.2 * S], [0, yB + 0.22 * S]], 12, { sx: 0.7, rings: [0, 1] });
            K.fine().col(AC.wake).fill(0xc3dbe2); for (let i = 0; i < 9; i++) { const a = i * 1.1; K.rock(0.2 * S * Math.cos(a), yB + 0.02, z0 + 0.42 * S * Math.sin(a), 0.06 * S, 0.09 * S, i); }
        };
        wave(1, 1.12); wave(-1, 0.78);
        //  Lư hương, vòng hoa, dừa quanh đồi.
        K.fine().col(AC.warm).turn(0.85, 0, [[0.05, yB], [0.03, yB + 0.05], [0.09, yB + 0.12], [0.1, yB + 0.17], [0, yB + 0.15]], 10, { rings: [0, 2, 3] });
        for (let i = 0; i < 11; i++) { const a = 0.75 + i * 0.48, r = 2.12 + 0.12 * (i % 2); K.coarse().palm(Math.cos(a) * r, g + 0.2, Math.sin(a) * r, 0.95 + 0.12 * (i % 3), 0.1, a); }
    }


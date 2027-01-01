    /*  NHÀ GA T2 — dựng trong hệ toạ độ sân bay từ đường viền OSM (way 1587339052,
        684×491 m) và phối cảnh của CPG Consultants: thân cong ôm sân đỗ, một cánh dài
        vươn về phía đường băng; mái trắng lượn, khe chớp phía đường vào, dải giếng trời
        đỏ sẫm phía sân đỗ; dãy mái ống trắng che làn trả khách; đường dẫn trên cao;
        bãi xe. Đang hoàn thiện, dự kiến khai thác 5/2027 — vẽ theo phối cảnh. */
    function terminalT2(K) {
        const F = airportSite();
        if (!F) return;
        K.frame(F.x, F.y, F.z, F.yaw);
        //  Hai mép thân: O phía đường vào (nam), I phía sân đỗ (bắc) — chép từ OSM, bỏ răng cưa.
        const O = [[63.1, 21.01], [65.53, 21.86], [67.95, 22.72], [70.21, 23.83], [72.1, 25.07], [73.41, 26.05], [74.31, 26.33]];
        const I = [[65.03, 16.75], [67.53, 17.83], [69.4, 18.42], [71.4, 18.99], [72.9, 20.1], [74.6, 21.2], [76.32, 22.05]];
        const lineAt = P => {
            const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
            return t => { const d = t * L[L.length - 1]; let i = 1; while (i < P.length - 1 && L[i] < d) i++; const f = (d - L[i - 1]) / (L[i] - L[i - 1]); return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * f, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * f]; };
        };
        const Oa = lineAt(O), Ia = lineAt(I);
        const mid = [69.6, 21.4], TAU = Math.PI * 2;
        const pt = (a, b) => { const p = Oa(a), q = Ia(a); return [p[0] + (q[0] - p[0]) * b, p[1] + (q[1] - p[1]) * b]; };
        const H = (a, b) => 0.95 + (0.5 + 0.55 * Math.sin(a * Math.PI)) * Math.pow(Math.sin(Math.PI * Math.min(1, b * 0.92 + 0.04)), 0.8) - 0.1 * (1 - b);
        const S1 = (a, b) => { const p = pt(a, b); return [p[0], H(a, b), p[1]]; };
        //  Sân đỗ mới quanh cánh dài.
        apronPlate(K, [[66.65, 11.8], [85.5, 11.8], [85.5, 15.8], [66.65, 16.15]]);
        apronPlate(K, [[66.65, 16.15], [78.0, 15.95], [76.2, 21.9], [67.2, 18.2]]);
        apronPlate(K, [[78.0, 15.95], [85.5, 15.8], [85.2, 18.2], [79.8, 23.8], [76.2, 21.9]]);
        //  Nền quảng trường trước ga.
        K.fine().col(AC.detail, 0.6).fill(0xc9c3b4); for (let i = 0; i < 12; i++) { const a = pt(i / 12, -0.42), b = pt((i + 1) / 12, -0.42), c = pt((i + 1) / 12, 0.1), d = pt(i / 12, 0.1); K.face([[a[0], 0.022, a[1]], [b[0], 0.022, b[1]], [c[0], 0.022, c[1]], [d[0], 0.022, d[1]]], null, 0); }
        //  Vách kính quanh thân, lùi vào trong mái: đố đứng, sàn giữa.
        const wall = (f, n, top) => {
            for (let i = 0; i < n; i++) {
                const p = f(i / n), q = f((i + 1) / n), y0 = top(i / n), y1 = top((i + 1) / n);
                K.coarse().col(AC.line).fill(i % 5 === 2 ? 0x86795a : FC.glass).face([[p[0], 0, p[1]], [q[0], 0, q[1]], [q[0], y1, q[1]], [p[0], y0, p[1]]], [mid[0], 0.5, mid[1]], 0.25).seg(p[0], 0, p[1], q[0], 0, q[1]);
                K.fine().col(AC.detail, 0.85).seg(p[0], 0, p[1], p[0], y0, p[1]).seg(p[0], 0.42, p[1], q[0], 0.42, q[1]);
            }
        };
        wall(t => pt(t, 0.09), 44, t => H(t, 0.09) - 0.02);
        wall(t => pt(t, 0.95), 40, t => H(t, 0.95) - 0.02);
        wall(t => pt(0.015, 0.09 + 0.86 * t), 14, t => H(0.015, 0.09 + 0.86 * t) - 0.02);
        wall(t => pt(0.985, 0.09 + 0.86 * t), 14, t => H(0.985, 0.09 + 0.86 * t) - 0.02);
        //  Mái trắng lượn, diềm dày.
        K.coarse().col(AC.line).fill(0xe6e2d8).surf(S1, 30, 12, 30, 12);
        const edge = (f, n) => { for (let i = 0; i < n; i++) { const p = f(i / n), q = f((i + 1) / n); K.face([p, q, [q[0], q[1] - 0.07, q[2]], [p[0], p[1] - 0.07, p[2]]], [mid[0], 0.8, mid[1]], 0); K.seg(p[0], p[1] - 0.07, p[2], q[0], q[1] - 0.07, q[2]); } };
        edge(t => S1(t, 0), 30); edge(t => S1(t, 1), 30); edge(t => S1(0, t), 12); edge(t => S1(1, t), 12);
        const strip = (a0, a1, b0, b1, n, dy) => { for (let i = 0; i < n; i++) { const c = b0 + (b1 - b0) * i / n, d = b0 + (b1 - b0) * (i + 1) / n, q = [S1(a0, c), S1(a1, c), S1(a1, d), S1(a0, d)].map(p => [p[0], p[1] + dy, p[2]]); K.face(q, null, 0).seg(...q[1], ...q[2]).seg(...q[3], ...q[0]); if (!i) K.seg(...q[0], ...q[1]); if (i === n - 1) K.seg(...q[2], ...q[3]); } };
        K.fine().col(AC.detail, 0.8).fill(0x55524b); for (let i = 0; i < 26; i++) { const a = 0.13 + i * 0.0285, m = 0.5 + 0.5 * Math.sin((i + 0.5) / 26 * Math.PI); strip(a, a + 0.011, 0.31 - 0.2 * m, 0.33 + 0.07 * m, 4, 0.012); }   // khe chớp
        K.fine().col(AC.red, 0.9).fill(0x8f322b); for (let i = 0; i < 10; i++) { const a = 0.12 + i * 0.08; strip(a, a + 0.032, 0.52, 0.9, 5, 0.035); }                                                                                      // giếng trời đỏ
        //  Cánh dài ra phía đường băng.
        const B0 = [75.41, 21.62], B1 = [76.32, 22.05], E0 = [79.6, 12.59], E1 = [80.58, 12.99];
        const pr = (q, b) => { const o = 0.08; const x0 = B0[0] + (E0[0] - B0[0]) * q, z0 = B0[1] + (E0[1] - B0[1]) * q, x1 = B1[0] + (E1[0] - B1[0]) * q, z1 = B1[1] + (E1[1] - B1[1]) * q, t = -o + (1 + 2 * o) * b; return [x0 + (x1 - x0) * t, z0 + (z1 - z0) * t]; };
        const Hp = (q, b) => 0.82 + 0.3 * Math.sin(b * Math.PI) + 0.1 * Math.cos(q * Math.PI);
        const c0 = q => { const p = pr(q, 0.5); return [p[0], 0.4, p[1]]; };
        for (const b of [0.12, 0.88]) for (let i = 0; i < 34; i++) {
            const p = pr(i / 34, b), q = pr((i + 1) / 34, b), h = Hp(i / 34, b) - 0.02;
            K.coarse().col(AC.line).fill(i % 6 === 3 ? 0x86795a : FC.glass).face([[p[0], 0, p[1]], [q[0], 0, q[1]], [q[0], h, q[1]], [p[0], h, p[1]]], c0(i / 34), 0.25).seg(p[0], 0, p[1], q[0], 0, q[1]);
            K.fine().col(AC.detail, 0.85).seg(p[0], 0, p[1], p[0], h, p[1]).seg(p[0], 0.4, p[1], q[0], 0.4, q[1]);
        }
        { const p = pr(1, 0.12), q = pr(1, 0.88); K.coarse().col(AC.line).fill(FC.glass).face([[p[0], 0, p[1]], [q[0], 0, q[1]], [q[0], Hp(1, 0.5), q[1]], [p[0], Hp(1, 0.5), p[1]]], c0(0.5), 0.2); }
        const Sp = (q, b) => { const p = pr(q * 1.02, b); return [p[0], Hp(q, b), p[1]]; };
        K.coarse().col(AC.line).fill(0xe6e2d8).surf(Sp, 20, 6, 20, 6);
        for (const b of [0, 1]) for (let i = 0; i < 20; i++) { const p = Sp(i / 20, b), q = Sp((i + 1) / 20, b); K.face([p, q, [q[0], q[1] - 0.06, q[2]], [p[0], p[1] - 0.06, p[2]]], c0(i / 20), 0); }
        K.fine().col(AC.red, 0.9).fill(0x8f322b); for (let i = 0; i < 5; i++) { const a = 0.5 + i * 0.1; for (const [b, e] of [[0.12, 0.42], [0.58, 0.88]]) { const q = [Sp(a, b), Sp(a + 0.03, b), Sp(a + 0.03, e), Sp(a, e)].map(p => [p[0], p[1] + 0.025, p[2]]); K.face(q, null, 0).poly(q, true); } }
        //  Tàu bay hai bên cánh dài và dọc thân, mỗi vị trí một ống lồng.
        const dp = Math.atan2(E0[1] - B0[1], E0[0] - B0[0]);
        const bridge = (p, q) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = -(q[1] - p[1]) / L * 0.055, nz = (q[0] - p[0]) / L * 0.055; K.fine().col(AC.line).fill(FC.white).nofoot(() => K.extrude([[p[0] + nx, p[1] + nz], [q[0] + nx, q[1] + nz], [q[0] - nx, q[1] - nz], [p[0] - nx, p[1] - nz]], 0.2, 0.12)); K.col(AC.detail).fill(FC.dark).box(q[0], q[1], 0.05, 0.05, 0, 0.2); };
        for (const [b, s] of [[-0.1, 1], [1.1, -1]]) for (let i = 0; i < 4; i++) {
            const p = pr(0.27 + i * 0.21, b), d = dp + s * Math.PI / 2, nx = -Math.cos(d), nz = -Math.sin(d);       // mũi quay vào cánh
            const u = p[0] + nx * 1.05, v = p[1] + nz * 1.05;
            parkedPlane(K, F, u, v, d);
            bridge(p, [p[0] + nx * 0.5 + 0.22 * Math.cos(dp), p[1] + nz * 0.5 + 0.22 * Math.sin(dp)]);
        }
        for (const t of [0.24, 0.5]) { const p = pt(t, 1.02), q = pt(t, 0.9), L = Math.hypot(q[0] - p[0], q[1] - p[1]), dx = (q[0] - p[0]) / L, dz = (q[1] - p[1]) / L; parkedPlane(K, F, p[0] - dx * 1.1, p[1] - dz * 1.1, Math.atan2(dz, dx)); bridge(p, [p[0] - dx * 0.55 + dz * 0.22, p[1] - dz * 0.55 - dx * 0.22]); }
        //  Dãy mái ống trắng che làn trả khách.
        for (let i = 0; i < 14; i++) {
            const t = 0.24 + i * 0.036, p = pt(t, 0.03), q = pt(t, -0.02), L = Math.hypot(q[0] - p[0], q[1] - p[1]), dx = (q[0] - p[0]) / L, dz = (q[1] - p[1]) / L;
            K.coarse().col(AC.line).fill(FC.marble).tube(f => [p[0] + dx * 1.75 * f, 0.7 + 0.08 * Math.sin(f * Math.PI), p[1] + dz * 1.75 * f, 0.13, 0.09], 4, 8, { lr: 4, ll: 4 });
            K.fine().col(AC.red).seg(p[0] + dx * 0.15 + dz * 0.14, 0.64, p[1] + dz * 0.15 - dx * 0.14, p[0] + dx * 1.6 + dz * 0.14, 0.64, p[1] + dz * 1.6 - dx * 0.14);
            if (i % 2) K.col(AC.line).fill(FC.white).box(p[0] + dx * 1.55, p[1] + dz * 1.55, 0.06, 0.06, 0, 0.64);
        }
        //  Đường dẫn trên cao uốn theo mặt ga, dốc xuống hai đầu.
        const road = t => { const p = pt(Math.min(1, Math.max(0, t)), -0.27); return [p[0] + (t < 0 ? t * 9 : t > 1 ? (t - 1) * 6 : 0), p[1] + (t > 1 ? (t - 1) * 5 : t < 0 ? -t * 1.5 : 0)]; };
        const rh = t => 0.03 + 0.36 * Math.min(1, Math.max(0, (0.62 - Math.abs(t - 0.42)) / 0.22));
        for (let i = 0; i < 40; i++) {
            const t0 = -0.2 + 1.24 * i / 40, t1 = t0 + 1.24 / 40, a = road(t0), b = road(t1), L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L * 0.24, nz = (b[0] - a[0]) / L * 0.24, y0 = rh(t0), y1 = rh(t1);
            const q = [[a[0] + nx, y0, a[1] + nz], [b[0] + nx, y1, b[1] + nz], [b[0] - nx, y1, b[1] - nz], [a[0] - nx, y0, a[1] - nz]];
            K.coarse().col(AC.line).fill(0x9a978c).face(q, null, 0).seg(...q[0], ...q[1]).seg(...q[2], ...q[3]);
            K.fill(0xb7b3a6); for (const [m, n] of [[q[0], q[1]], [q[3], q[2]]]) K.face([m, n, [n[0], Math.max(0, n[1] - 0.08), n[2]], [m[0], Math.max(0, m[1] - 0.08), m[2]]], [a[0], 0.2, a[1]], 0);
            if (i % 4 === 2 && y0 > 0.25) K.fill(FC.white).box(a[0], a[1], 0.1, 0.1, 0, y0 - 0.07);
        }
        //  Bãi xe trước ga: ô xe xen hàng cây, xoay theo mặt ga.
        const m0 = pt(0.5, 0), m1 = pt(0.5, -0.1), na = Math.atan2(m1[1] - m0[1], m1[0] - m0[0]), ca = Math.cos(na), sa = Math.sin(na);
        const cx = m0[0] + ca * 4.0, cz = m0[1] + sa * 4.0, wx = K.wx(cx, cz), wz = K.wz(cx, cz);
        K.frame(wx, F.y, wz, F.yaw + na - Math.PI / 2);
        carPark(K, -3.3, -1.25, 3.3, 1.25);
        for (let r = 0; r < 4; r++) for (let i = 0; i < 12; i++) K.coarse().tree(-3.1 + i * 0.56 + (r % 2) * 0.2, 0, -1.0 + r * 0.62, 0.26, 0.1);
        K.frame(F.x, F.y, F.z, F.yaw);
    }

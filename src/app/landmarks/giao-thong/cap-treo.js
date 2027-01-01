    /*  CÁP TREO HÒN THƠM — tuyến 3 dây dài 7,9 km. Dữ liệu OSM chỉ có hai đầu ga,
        nên bản trước dựng đúng 2 trụ và một sợi cáp thẳng băng qua 8 km biển.
        Nay trụ đặt theo địa hình THẬT dọc tuyến: lấy mẫu từng pixel, trụ dựng trên
        từng đảo, mỏm đất mà tuyến vắt qua, thêm trụ giữa biển (móng giếng chìm)
        nơi nhịp quá dài. Theo ảnh (Wikimedia Commons) trụ là CỘT BÊ-TÔNG TRÒN thuôn dần
        lên đỉnh, đầu trụ có sàn và xà ngang đỡ hai làn cáp (bản trước vẽ giàn thép);
        ga An Thới dựng kiểu đấu trường La Mã hai tầng vòm, ga Hòn Thơm mái gỗ dốc; cáp võng xuống giữa nhịp; hai ga có nhà ga và bánh xe quay đầu; cabin
        chạy ngược chiều nhau trên hai làn. */
    function cableCar(K, A) {
        const route = CABLE.slice().sort((x, y) => routeLen(y) - routeLen(x))[0];
        if (!route) return;
        const pts = route.map(([lon, lat]) => lonLatToPx(lon, lat));
        const a = pts[0], b = pts[pts.length - 1], Lr = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const dx = (b[0] - a[0]) / Lr, dz = (b[1] - a[1]) / Lr, nx = -dz, nz = dx;
        //  Đất / nước dọc tuyến, từng pixel.
        const land = [], gnd = [];
        for (let i = 0; i <= Lr; i++) { const x = a[0] + dx * i, y = a[1] + dz * i; land.push(isLand(x, y)); gnd.push(groundY(x, y)); }
        const towers = [0];
        let i = 1;
        while (i < land.length - 1) {                                         // giữa mỗi dải đất ≥ 4 px
            if (!land[i]) { i++; continue; }
            let j = i; while (j < land.length - 1 && land[j]) j++;
            if (j - i >= 4) { let m = i; for (let k = i; k < j; k++) if (gnd[k] > gnd[m]) m = k; towers.push(m); }
            i = j + 1;
        }
        towers.push(Math.floor(Lr));
        const clean = [towers[0]];
        for (const t of towers.slice(1)) if (t - clean[clean.length - 1] >= 14 || t === towers[towers.length - 1]) clean.push(t);
        const full = [clean[0]];
        for (let k = 1; k < clean.length; k++) {                              // nhịp dài > 48 px → trụ giữa biển
            const span = clean[k] - clean[k - 1], n = Math.floor(span / 48);
            for (let q = 1; q <= n; q++) full.push(Math.round(clean[k - 1] + span * q / (n + 1)));
            full.push(clean[k]);
        }
        const SY = SEA_Y();
        //  Nền ga: nóc cao nhất dưới cả nhà ga (3,4 × 2,8, lệch 0,8 về phía sau).
        const stationY = (x, y, sgn) => { let m = 0; for (let u = -1.8; u <= 1.81; u += 0.3) for (let v = -1.45; v <= 1.46; v += 0.29) { const w = u - sgn * 0.8; m = Math.max(m, groundY(x + dx * w + nx * v, y + dz * w + nz * v)); } return m; };
        const T = full.map((d, k) => {
            const x = a[0] + dx * d, y = a[1] + dz * d, end = k === 0 || k === full.length - 1, g = !isLand(x, y) ? SY : end ? stationY(x, y, k ? -1 : 1) : groundY(x, y);
            return { d, x: x - CX, z: y - CZ, g, top: end ? g + (y < 1700 ? 1.5 : 2.2) : Math.max(g + 4.6, SY + 7.5), sea: !isLand(x, y), end };
        });
        K.frame(0, 0, 0, 0);
        for (const t of T) {
            if (t.end) continue;
            const P = (u, y, v) => [t.x + dx * u + nx * v, y, t.z + dz * u + nz * v];
            const H = t.top - t.g, r0 = 0.55, r1 = 0.25, yN = t.top - 0.28;
            K.coarse().col(AC.line);
            K.fill(FC.white).turn(t.x, t.z, [[r0, t.g], [r1, yN - 0.12], [0.55, yN], [0.55, t.top], [0, t.top]], 16, { rings: [0, 1, 2, 3], ribs: 4 });   // cột bê-tông thuôn, đầu trụ loe
            K.frame(t.x, 0, t.z, Math.atan2(dz, dx)).box(0, 0, 0.3, 1.8, t.top, 0.14).fine().rail(Array.from({ length: 9 }, (_, i) => { const q = i / 8 * Math.PI * 2; return [Math.cos(q) * 0.52, t.top, Math.sin(q) * 0.52]; }), 0.22, 0.1).frame(0, 0, 0, 0).coarse();
            if (t.sea) { K.fill(FC.stone).turn(t.x, t.z, [[0.95, SY - 1.0], [0.95, SY + 0.35], [0.8, SY + 0.45], [0, SY + 0.45]], 16, { rings: [1, 2], ribs: 0 }); for (let k = 0; k < 9; k++) { const q = k / 9 * Math.PI * 2; K.fine().col(AC.detail, 0.7).fill(FC.stone).rock(t.x + Math.cos(q) * 1.1, SY - 0.05, t.z + Math.sin(q) * 1.1, 0.26, 0.28, k); } K.coarse().col(AC.line); }
            K.fine().col(AC.detail, 0.6);
            const n = Math.max(3, Math.round(H / 1.2));
            for (let k = 1; k < n; k++) { const f = k / n, r = r0 + (r1 - r0) * f * (H / (H - 0.28)); K.ell(t.x, t.g + H * f, t.z, r, r, 10); }
            for (const s of [-1, 1]) K.seg(...P(-0.2, t.top + 0.12, s * 0.6), ...P(0.2, t.top + 0.12, s * 0.6));   // yên đỡ cáp
        }
        //  Hai làn cáp võng: mỗi nhịp là parabol, võng 3,5% chiều dài nhịp.
        const lanes = [-0.6, 0.6].map(off => {
            const P = [];
            for (let k = 0; k < T.length - 1; k++) {
                const A0 = T[k], B0 = T[k + 1], span = B0.d - A0.d, sag = Math.max(0.3, span * 0.035);
                for (let q = 0; q < 14; q++) {
                    const f = q / 14;
                    P.push([A0.x + (B0.x - A0.x) * f + nx * off, A0.top + (B0.top - A0.top) * f - 4 * sag * f * (1 - f), A0.z + (B0.z - A0.z) * f + nz * off]);
                }
            }
            const L = T[T.length - 1];
            P.push([L.x + nx * off, L.top, L.z + nz * off]);
            return P;
        });
        K.coarse().col(AC.line);
        for (const P of lanes) K.poly(P);
        K.fine().col(AC.detail, 0.6);
        for (const P of lanes) K.poly(P.map(p => [p[0], p[1] + 0.2, p[2]]));
        //  Ga hai đầu: nhà ga mái dốc + bánh xe quay đầu cáp.
        for (const t of [T[0], T[T.length - 1]]) {
            const sgn = t === T[0] ? 1 : -1;
            const cx = -sgn * 0.8, roman = t.z === Math.min(T[0].z, T[T.length - 1].z);   // ga An Thới ở đầu bắc
            K.frame(t.x, t.g, t.z, Math.atan2(dz, dx), roman ? 0.62 : 1).coarse().col(AC.line);
            if (roman) {                                                        // hai tầng vòm cuốn kiểu La Mã
                K.col(AC.line).fill(0xb9a27c).box(cx, 0, 3.4, 2.6, 0, 1.0).box(cx, 0, 3.4, 2.6, 1.0, 0.8);
                K.fine().cornice(cx, 0, 3.4, 2.6, 0.92, 0.06, 0.08).cornice(cx, 0, 3.4, 2.6, 1.74, 0.08, 0.1).coarse();
                for (const [u, w, h] of [[1.35, 0.7, 0.5], [0.7, 0.6, 0.26], [-1.4, 0.6, 0.3]]) K.box(cx + u, -1.2, w, 0.2, 1.84, h);   // mép tường "đổ nát"
                K.fine().col(AC.detail).openings(cx, 0, 3.4, 2.6, 0, 1.84, { floors: 2, step: 0.56, ww: 0.34, hh: 0.62, sill: 0.1, arch: true, door: true, mul: [1, 1], fill: 0x4b4438 });
                for (let k = 0; k < 7; k++) for (const v of [-1.36, 1.36]) for (const y of [0, 1.0]) K.pillar(cx - 1.68 + k * 0.56, v, 0.05, y, 0.92 - y * 0.18);
                K.coarse();
            } else {                                                            // ga Hòn Thơm: vách kính, mái gỗ dốc lớn
                K.box(cx, 0, 3.2, 2.4, 0, 1.2).fine().col(AC.detail).openings(cx, 0, 3.2, 2.4, 0, 1.15, { step: 0.45, ww: 0.38, hh: 0.95, sill: 0.1, mul: [2, 3], fill: FC.glass });
                const q = [[cx - 1.9, 1.15, -1.5], [cx + 1.9, 2.05, -1.5], [cx + 1.9, 2.05, 1.5], [cx - 1.9, 1.15, 1.5]];
                K.coarse().col(AC.trunk).fill(FC.wood).face(q, [cx, 0, 0], 0).tiles(q[0], q[3], q[1], q[2]).poly(q, true).cast(q);
                for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4]; K.plate([a, b, [b[0], b[1] - 0.08, b[2]], [a[0], a[1] - 0.08, a[2]]], [cx, 1.5, 0]); }
                for (const v of [-1.3, 1.3]) for (let k = 0; k < 4; k++) { const u = -1.7 + k * 1.13; K.box(cx + u, v, 0.09, 0.09, 0, 1.15 + 0.9 * (u + 1.9) / 3.8 - 0.06); }
            }
            const yq = roman ? 1.14 : 1.84;
            K.frame(t.x, t.g, t.z, Math.atan2(dz, dx)).coarse().col(AC.detail).fill(0x6f7776).turn(sgn * 0.6, 0, [[0.75, yq], [0.75, yq + 0.1], [0.2, yq + 0.12], [0.12, yq + 0.26], [0, yq + 0.26]], 18, { rings: [0, 1, 2], ribs: 6 }).box(sgn * 0.6, 0, 0.2, 0.2, 0, yq);   // bánh quay đầu cáp
            K.frame(0, 0, 0, 0);
        }
        //  Ô bao đất ga (vòng lặp nhỏ trong OSM).
        K.fine().col(AC.detail, 0.6);
        for (const r of CABLE) if (r !== route && r.length > 2) K.poly(r.map(([lon, lat]) => { const [px, py] = lonLatToPx(lon, lat); return [px - CX, groundY(px, py) + 0.05, py - CZ]; }), false);
        //  Cabin: 7 mỗi làn, hai làn chạy ngược chiều nhau.
        const paths = lanes.map(lengthPath), NC = 7, F = fleet(A, NC * 2, K => MODEL.cabin(K));
        A.upd.push(tt => {
            for (let l = 0; l < 2; l++) {
                const path = paths[l];
                for (let c = 0; c < NC; c++) {
                    let d = (tt * 3.2 + c / NC * path.len) % path.len;
                    if (l) d = path.len - d;
                    pathAt(path, d, _pp);
                    F.set(l * NC + c, _pp[0], _pp[1], _pp[2], _pp[3], _pp[4], 1);
                }
            }
            F.moved();
        });
    }
    const routeLen = r => { let L = 0; for (let i = 1; i < r.length; i++) L += Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1]); return L; };


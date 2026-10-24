    /*  CÁP TREO HÒN THƠM — tuyến 3 dây dài 7,9 km. Dữ liệu OSM chỉ có hai đầu ga,
        nên bản trước dựng đúng 2 trụ và một sợi cáp thẳng băng qua 8 km biển.
        Nay trụ đặt theo địa hình THẬT dọc tuyến: lấy mẫu từng pixel, trụ dựng trên
        từng đảo, mỏm đất mà tuyến vắt qua, thêm trụ giữa biển (móng giếng chìm)
        nơi nhịp quá dài. Trụ giàn thép thu nhỏ dần lên đỉnh có xà ngang đỡ hai làn
        cáp; cáp võng xuống giữa nhịp; hai ga có nhà ga và bánh xe quay đầu; cabin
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
        const T = full.map((d, k) => {
            const x = a[0] + dx * d, y = a[1] + dz * d, g = Math.max(groundY(x, y), SY), end = k === 0 || k === full.length - 1;
            return { d, x: x - CX, z: y - CZ, g, top: end ? g + 2.2 : Math.max(g + 4.6, SY + 7.5), sea: !isLand(x, y), end };
        });
        K.frame(0, 0, 0, 0);
        for (const t of T) {
            if (t.end) continue;
            const P = (u, y, v) => [t.x + dx * u + nx * v, y, t.z + dz * u + nz * v];
            K.coarse().col(AC.line);
            for (const s of [-1, 1]) K.seg(...P(0, t.g, s * 1.0), ...P(0, t.top, s * 0.35));
            K.seg(...P(0, t.top, -0.85), ...P(0, t.top, 0.85));
            if (t.sea) K.cyl(t.x, t.z, 0.75, SY - 1.0, 1.4, 12, 4);
            K.fine().col(AC.detail, 0.75);
            const H = t.top - t.g, n = Math.max(3, Math.round(H / 1.0));
            for (let k = 0; k < n; k++) {
                const f0 = k / n, f1 = (k + 1) / n, w0 = 1.0 - 0.65 * f0, w1 = 1.0 - 0.65 * f1;
                K.seg(...P(0, t.g + H * f0, -w0), ...P(0, t.g + H * f1, w1)).seg(...P(0, t.g + H * f0, w0), ...P(0, t.g + H * f1, -w1));
            }
            K.rect(t.x - 0.9, t.z - 0.9, t.x + 0.9, t.z + 0.9, t.g + 0.02);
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
            K.frame(t.x, t.g, t.z, Math.atan2(dz, dx)).coarse().col(AC.line).box(-sgn * 0.8, 0, 3.2, 2.4, 0, 1.2);
            K.col(AC.roof).seg(-sgn * 0.8 - 1.8, 1.2, -1.4, -sgn * 0.8 + 1.8, 2.0, -1.4).seg(-sgn * 0.8 - 1.8, 1.2, 1.4, -sgn * 0.8 + 1.8, 2.0, 1.4)
                .seg(-sgn * 0.8 - 1.8, 1.2, -1.4, -sgn * 0.8 - 1.8, 1.2, 1.4).seg(-sgn * 0.8 + 1.8, 2.0, -1.4, -sgn * 0.8 + 1.8, 2.0, 1.4);
            K.fine().col(AC.detail, 0.8).ell(sgn * 0.6, 1.9, 0, 0.75, 0.75, 14).mullions(-sgn * 0.8, 0, 3.2, 2.4, 0, 1.2, 0.45);
            K.frame(0, 0, 0, 0);
        }
        //  Ô bao đất ga (vòng lặp nhỏ trong OSM).
        K.fine().col(AC.detail, 0.6);
        for (const r of CABLE) if (r !== route && r.length > 2) K.poly(r.map(([lon, lat]) => { const [px, py] = lonLatToPx(lon, lat); return [px - CX, groundY(px, py) + 0.05, py - CZ]; }), false);
        //  Cabin: 7 mỗi làn, hai làn chạy ngược chiều nhau.
        const paths = lanes.map(lengthPath), NC = 7, CS = 14;
        const Pc = linePool(NC * 2 * CS, i => (i % CS) >= 12 ? rgba(AC.detail) : rgba(AC.warm, 0.95));
        A.group.add(Pc.mesh);
        const CAB = [
            -0.45, -0.95, -0.3, 0.45, -0.95, -0.3, 0.45, -0.95, -0.3, 0.45, -0.95, 0.3, 0.45, -0.95, 0.3, -0.45, -0.95, 0.3, -0.45, -0.95, 0.3, -0.45, -0.95, -0.3,
            -0.45, -0.3, -0.3, 0.45, -0.3, -0.3, 0.45, -0.3, -0.3, 0.45, -0.3, 0.3, 0.45, -0.3, 0.3, -0.45, -0.3, 0.3, -0.45, -0.3, 0.3, -0.45, -0.3, -0.3,
            -0.45, -0.95, -0.3, -0.45, -0.3, -0.3, 0.45, -0.95, 0.3, 0.45, -0.3, 0.3, 0.45, -0.95, -0.3, 0.45, -0.3, -0.3, -0.45, -0.95, 0.3, -0.45, -0.3, 0.3,
            0, -0.3, 0, 0, 0.02, 0, -0.25, 0.02, 0, 0.25, 0.02, 0
        ];
        A.upd.push(tt => {
            pen.at(Pc.arr, 0);
            for (let l = 0; l < 2; l++) {
                const path = paths[l];
                for (let c = 0; c < NC; c++) {
                    let d = (tt * 3.2 + c / NC * path.len) % path.len;
                    if (l) d = path.len - d;
                    pathAt(path, d, _pp);
                    pen.frame(_pp[0], _pp[1], _pp[2], _pp[3], _pp[4], 1);
                    pen.shape(CAB);
                }
            }
            Pc.mesh.geometry.attributes.position.needsUpdate = true;
        });
    }
    const routeLen = r => { let L = 0; for (let i = 1; i < r.length; i++) L += Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1]); return L; };


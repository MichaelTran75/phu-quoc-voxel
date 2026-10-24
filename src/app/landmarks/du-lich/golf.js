    /*  SÂN GOLF VINPEARL PHÚ QUỐC (27 hố, Bãi Dài) — ĐÚNG TỈ LỆ, trong đúng đường
        biên OSM. Bố cục hố là phỏng dựng: chia sân thành các làn song song theo trục
        dài, rải đủ 27 hố đi ziczac qua các làn như một lộ trình golf thật — tee, đường
        lăn có hố ngoặt, green với cờ, bẫy cát, vài hồ nước, đường xe điện; nhà câu lạc
        bộ ở góc sân gần VinWonders. */
    const GOLF_RING = [[103.85427, 10.34392], [103.85394, 10.34602], [103.85417, 10.34672], [103.85353, 10.34929], [103.85225, 10.35284],
        [103.85132, 10.35464], [103.85034, 10.35614], [103.85013, 10.35705], [103.84978, 10.35704], [103.84918, 10.3568], [103.84853, 10.35659],
        [103.84803, 10.35593], [103.84796, 10.35527], [103.8479, 10.35462], [103.84794, 10.35425], [103.84799, 10.3538], [103.84861, 10.35301],
        [103.84887, 10.35256], [103.84891, 10.35168], [103.84911, 10.35054], [103.84994, 10.34929], [103.85057, 10.34906], [103.84997, 10.348],
        [103.84992, 10.34767], [103.84997, 10.34734], [103.85025, 10.34673], [103.85115, 10.34541], [103.85114, 10.34485], [103.85075, 10.34354],
        [103.85042, 10.3431], [103.85026, 10.34291], [103.85118, 10.34097], [103.85187, 10.3408], [103.85245, 10.34239], [103.85356, 10.34285],
        [103.85363, 10.34358], [103.85409, 10.34362]];
    function golfCourse(K) {
        const ring = GOLF_RING.map(p => lonLatToPx(...p)), nR = ring.length;
        const inside = (x, y) => {
            let c = false;
            for (let i = 0, j = nR - 1; i < nR; j = i++) {
                const [xi, yi] = ring[i], [xj, yj] = ring[j];
                if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
            }
            return c;
        };
        //  Trục dài của sân (thành phần chính của các đỉnh biên): a dọc, b ngang.
        let mx = 0, my = 0, sxx = 0, syy = 0, sxy = 0;
        for (const [x, y] of ring) { mx += x / nR; my += y / nR; }
        for (const [x, y] of ring) { sxx += (x - mx) ** 2; syy += (y - my) ** 2; sxy += (x - mx) * (y - my); }
        const th = 0.5 * Math.atan2(2 * sxy, sxx - syy), ca = Math.cos(th), sa = Math.sin(th);
        const P = (a, b) => [mx + ca * a - sa * b, my + sa * a + ca * b];
        let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
        for (const [x, y] of ring) {
            const a = (x - mx) * ca + (y - my) * sa, b = -(x - mx) * sa + (y - my) * ca;
            a0 = Math.min(a0, a); a1 = Math.max(a1, a); b0 = Math.min(b0, b); b1 = Math.max(b1, b);
        }
        const ok = (a, b) => { const [x, y] = P(a, b); return inside(x, y) && isLand(x, y); };
        //  Làn: mỗi làn lấy đoạn trong-sân dài nhất (đủ rộng cho đường lăn).
        const lanes = [];
        for (let b = b0 + 1.5; b <= b1 - 1.4; b += 3.0) {
            let best = null, run = null;
            for (let a = a0; a <= a1 + 1e-6; a += 0.25) {
                if (ok(a, b) && ok(a, b - 0.7) && ok(a, b + 0.7)) { if (run) run[1] = a; else run = [a, a]; }
                else if (run) { if (!best || run[1] - run[0] > best[1] - best[0]) best = run; run = null; }
            }
            if (run && (!best || run[1] - run[0] > best[1] - best[0])) best = run;
            if (best && best[1] - best[0] > 5) lanes.push({ b, a0: best[0] + 0.4, a1: best[1] - 0.4 });
        }
        if (!lanes.length) return;
        //  Chia đủ 27 hố theo độ dài làn (phần dư dồn cho làn thiếu/thừa nhiều nhất).
        const total = lanes.reduce((t, l) => t + l.a1 - l.a0, 0);
        for (const l of lanes) { l.f = (l.a1 - l.a0) * 27 / total; l.n = Math.max(1, Math.round(l.f)); }
        for (let sum = lanes.reduce((t, l) => t + l.n, 0); sum !== 27;) {
            const d = sum < 27 ? 1 : -1;
            const l = lanes.filter(x => d > 0 || x.n > 1).sort((p, q) => d * ((q.f - q.n) - (p.f - p.n)))[0];
            l.n += d; sum += d;
        }
        K.frame(0, 0, 0, 0);
        const W = (a, b) => { const [x, y] = P(a, b); return [x - CX, y - CZ]; };
        const G = (a, b) => { const [x, y] = P(a, b); return groundY(x, y); };
        const blob = (a, b, ra, rb, wob, n, lift) => K.drape(t => { const q = t * Math.PI * 2, k = 1 + wob * Math.sin(2 * q + a); return W(a + Math.cos(q) * ra * k, b + Math.sin(q) * rb * k); }, n, lift);
        let hole = 0, prev = null;
        lanes.forEach((l, li) => {
            const dir = li % 2 ? -1 : 1, len = (l.a1 - l.a0) / l.n;
            for (let j = 0; j < l.n; j++, hole++) {
                const s0 = dir > 0 ? l.a0 + j * len : l.a1 - j * len, s1 = s0 + dir * len, dog = (hole % 3 - 1) * 0.45;
                const C = t => [s0 + (s1 - s0) * t, l.b + dog * Math.sin(Math.PI * t)];
                const wAt = t => 0.5 * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, (t - 0.16) / 0.66))), 0.4);
                //  Đường lăn: vòng kín, hai mép nối nhau ở hai đầu thuôn.
                K.coarse().col(AC.green, 0.85).drape(q => {
                    const sd = q < 0.5 ? 1 : -1, t = q < 0.5 ? 0.16 + q * 1.32 : 0.82 - (q - 0.5) * 1.32, [a, b] = C(t);
                    return W(a, b + sd * wAt(t));
                }, 44, 0.05);
                const [ag, bg] = C(0.93), [at, bt] = C(0.04);
                blob(ag, bg, 0.42, 0.34, 0.08, 16, 0.06);                        // green
                const [fx, fz] = W(ag, bg), gf = G(ag, bg);                      // cờ
                K.coarse().col(AC.line).seg(fx, gf, fz, fx, gf + 0.9, fz);
                K.col(AC.red).poly([[fx, gf + 0.9, fz], [fx + ca * dir * 0.35, gf + 0.81, fz + sa * dir * 0.35], [fx, gf + 0.72, fz]]);
                K.fine().col(AC.detail, 0.8);
                for (const e of [0, 0.35 * dir]) blob(at + e, bt, 0.16, 0.11, 0, 6, 0.05);   // tee
                K.col(AC.warm, 0.9);
                const sb = hole % 2 ? 1 : -1;
                if (ok(ag - 0.25 * dir, bg + sb * 0.6)) blob(ag - 0.25 * dir, bg + sb * 0.6, 0.24, 0.15, 0.25, 12, 0.05);   // bẫy cát cạnh green
                if (len > 6.5) { const [ab, bb] = C(0.6); if (ok(ab, bb - sb * 0.75)) blob(ab, bb - sb * 0.75, 0.3, 0.14, 0.2, 12, 0.05); }
                if (hole % 7 === 3) {                                            // hồ nước
                    const [aw, bw] = C(0.45), bw2 = bw + sb * 1.05;
                    if (ok(aw, bw2)) { K.col(AC.water, 0.9); blob(aw, bw2, 0.7, 0.4, 0.12, 20, 0.04); }
                }
                if (prev) {                                                      // đường xe điện: green trước → tee này
                    const [pa, pb] = prev;
                    K.col(AC.detail, 0.5).dashed(0.22).drape(t => W(pa + (at - pa) * t, pb + (bt - pb) * t + 0.35 * Math.sin(Math.PI * t)), 10, 0.04).dashed(0);
                }
                prev = [ag, bg];
            }
        });
        //  Biên sân: nét đứt bám đất theo đúng đường viền OSM.
        K.fine().col(AC.detail, 0.5).dashed(0.35);
        for (let i = 0; i < nR; i++) {
            const [x0, y0] = ring[i], [x1, y1] = ring[(i + 1) % nR], n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 0.8));
            K.drape(t => [x0 + (x1 - x0) * t - CX, y0 + (y1 - y0) * t - CZ], n, 0.05);
        }
        K.dashed(0);
        //  Nhà câu lạc bộ: điểm trong sân gần VinWonders nhất.
        const [vx, vy] = lonLatToPx(103.85449, 10.33800);
        let cb = null, cd = Infinity;
        for (let a = a0; a <= a1; a += 0.5) for (let b = b0; b <= b1; b += 0.5) {
            if (!ok(a, b) || !ok(a + 1.2, b) || !ok(a - 1.2, b)) continue;
            const [x, y] = P(a, b), d = Math.hypot(x - vx, y - vy);
            if (d < cd) { cd = d; cb = [x, y]; }
        }
        if (cb) {
            K.frame(cb[0] - CX, footY(cb[0], cb[1], 2), cb[1] - CZ, th).coarse().col(AC.line).box(0, 0, 2.2, 1.3, 0, 0.6).col(AC.roof).hip(0, 0, 2.2, 1.3, 0.6, 0.5, 0.25);
            K.fine().col(AC.detail, 0.8).mullions(0, 0, 2.2, 1.3, 0, 0.6, 0.36);
        }
    }


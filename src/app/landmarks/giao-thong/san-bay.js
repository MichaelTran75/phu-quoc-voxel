    /* ════════ GIAO THÔNG ════════ */

    /*  HỆ TOẠ ĐỘ SÂN BAY — gốc ở đầu tây đường băng 1 (đường nam), u dọc đường băng về
        phía đông, v vuông góc, dương về phía nam. Mọi toạ độ (u, v) trong ba tệp sân
        bay (san-bay, nha-ga-t2, nha-ga-vip) đổi từ kinh vĩ độ OSM sang hệ này, nên mặt
        bằng nằm đúng chỗ và ĐÚNG TỈ LỆ (1 đơn vị ≈ 37,6 m); chỉ chiều cao phóng ~2 lần. */
    let RUNWAYS = [];
    function airportSite() {
        const rw = RUNWAYS.map(c => c.map(([lon, lat]) => lonLatToPx(lon, lat)))
            .map(p => ({ a: p[0], b: p[p.length - 1] })).sort((x, y) => y.a[1] - x.a[1])[0];
        if (!rw) return null;
        const [a, b] = rw.a[0] < rw.b[0] ? [rw.a, rw.b] : [rw.b, rw.a];
        return { px: a[0], py: a[1], x: a[0] - CX, z: a[1] - CZ, yaw: Math.atan2(b[1] - a[1], b[0] - a[0]),
            RL: Math.hypot(b[0] - a[0], b[1] - a[1]), y: footY((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 2) };
    }
    //  Tàu bay đỗ tại (u, v) của khung hiện hành F, mũi quay theo góc `dir` (0 = +u, π/2 = +v).
    function parkedPlane(K, F, u, v, dir, s) {
        const x = K.wx(u, v), z = K.wz(u, v);
        K.frame(x, F.y + 0.05, z, F.yaw + dir, s || 0.62);
        MODEL.plane(K);
        K.frame(F.x, F.y, F.z, F.yaw);
    }
    //  Sân đỗ: tấm bê-tông lồi [[u, v]…] có mạch tấm.
    function apronPlate(K, q) {
        K.fine().col(AC.detail, 0.6).fill(0xb4b0a4).nofoot(() => K.plate(q.map(([u, v]) => [u, 0.03, v])));
    }
    //  Bãi xe: mặt nhựa, vạch ô, vài hàng xe. Chạy dọc u, hai dãy.
    function carPark(K, u0, v0, u1, v1) {
        K.fine().col(AC.detail, 0.6).fill(0x6d6f69).slab(u0, v0, u1, v1, 0.02);
        const rows = Math.max(1, Math.floor((v1 - v0) / 0.62));
        for (let r = 0; r < rows; r++) {
            const v = v0 + 0.1 + r * (v1 - v0 - 0.1) / rows;
            K.micro().col(AC.detail, 0.6);
            for (let u = u0 + 0.1; u <= u1 - 0.05; u += 0.13) K.seg(u, 0.026, v, u, 0.026, v + 0.22);
            for (let i = 0, u = u0 + 0.165; u < u1 - 0.1; u += 0.13, i++) if ((i * 7 + r * 5) % 5 > 1)
                K.keep(() => K.fine().fill([FC.white, FC.red, 0x4c6a86, 0x8b8f8c, 0x3a3f42][(i * 3 + r) % 5]).block(u, v + 0.11, 0.07, 0.15, 0.03, 0.05));
        }
    }

    /*  SÂN BAY QUỐC TẾ PHÚ QUỐC — nhà ga T1 dựng theo đúng đường viền OSM (thân ngang
        8,2 đơn vị ≈ 308 m dọc sân đỗ, sảnh nhô ra phía đường vào), bốn vị trí ống lồng
        thật, 14 vị trí đỗ, sân đỗ, vạch sơn hai đường băng. Đường băng 2 (phía bắc,
        3.300 m) khai thác từ 29/10/2026 nên máy bay cất hạ cánh Ở ĐÓ; đường băng 1
        đang đóng để nâng cấp. */
    function airport(K, A) {
        const F = airportSite();
        if (!F) return;
        const RL = F.RL, gy = F.y;
        K.frame(F.x, F.y, F.z, F.yaw);
        //  Vạch sơn đường băng: phím đàn hai đầu, vạch tim, ô chạm bánh.
        for (const [u0, u1, v] of [[0.2, RL - 0.2, 0], [0.5, 87.4, -9.56]]) {
            K.fine().col(AC.line).fill(FC.marble);
            for (const [e, s] of [[u0, 1], [u1, -1]]) {
                for (let i = 0; i < 8; i++) { const q = v - 0.49 + i * 0.14; K.face([[e, 0.095, q], [e + s * 0.8, 0.095, q], [e + s * 0.8, 0.095, q + 0.07], [e, 0.095, q + 0.07]], null, 0); }
                for (const q of [-0.36, 0.22]) K.face([[e + s * 8, 0.095, v + q], [e + s * 9.4, 0.095, v + q], [e + s * 9.4, 0.095, v + q + 0.14], [e + s * 8, 0.095, v + q + 0.14]], null, 0);
            }
            for (let u = u0 + 1.6; u < u1 - 1.6; u += 1.33) K.face([[u, 0.095, v - 0.03], [u + 0.8, 0.095, v - 0.03], [u + 0.8, 0.095, v + 0.03], [u, 0.095, v + 0.03]], null, 0);
        }
        //  Sân đỗ T1 và vạch dẫn vào từng vị trí đỗ (toạ độ các taxilane 1–14 trong OSM).
        apronPlate(K, [[46.2, 11.8], [66.65, 11.8], [66.65, 16.15], [46.2, 16.15]]);
        const stands = [46.87, 48.02, 49.19, 50.73, 53.1, 55.01, 56.96, 58.89, 60.84, 61.97, 63.15, 64.3];
        K.fine().col(AC.warm, 0.9); for (const u of stands) K.seg(u, 0.045, 12.4, u, 0.045, 15.45);
        //  Nhà ga T1: thân ngang có kính hai mặt, sảnh trước, hai mái cong hất mép.
        K.coarse().col(AC.line).fill(FC.white).box(55.7, 17.12, 8.2, 1.5, 0, 0.62).box(56.44, 18.92, 3.8, 2.1, 0, 0.8);
        K.fine().col(AC.detail, 0.8);
        K.grid(K.on(55.7, 17.12, 3, 0.75), -4.0, 4.0, 0.05, 0.6, 32, 2, { mw: 0.08, mh: 0.12, lit: 9 });
        K.grid(K.on(56.44, 18.92, 1, 1.05), -1.85, 1.85, 0.05, 0.78, 16, 2, { mw: 0.08, mh: 0.12, lit: 7 });
        for (const s of [0, 2]) { K.grid(K.on(55.7, 17.12, s, 4.1), -0.7, 0.7, 0.05, 0.6, 6, 2, { mw: 0.1, mh: 0.12 }); K.grid(K.on(56.44, 18.92, s, 1.9), 0.0, 1.0, 0.05, 0.78, 4, 2, { mw: 0.1, mh: 0.12 }); }
        const roof = (u0, u1, v0, v1, y, bow, lip) => {                     // mái cong: võng giữa nhô, hai mép dài hất lên
            const at = (a, b) => [u0 + (u1 - u0) * a, y + bow * Math.sin(a * Math.PI) + lip * Math.pow(Math.abs(2 * b - 1), 3), v0 + (v1 - v0) * b];
            K.coarse().col(AC.line).fill(0xd9d6cb).surf(at, 16, 6, 16, 6);
            for (const [f, n] of [[t => at(t, 0), 16], [t => at(t, 1), 16], [t => at(0, t), 6], [t => at(1, t), 6]]) for (let i = 0; i < n; i++) {
                const p = f(i / n), q = f((i + 1) / n);
                K.face([p, q, [q[0], q[1] - 0.05, q[2]], [p[0], p[1] - 0.05, p[2]]], [(u0 + u1) / 2, y, (v0 + v1) / 2], 0);
            }
            K.fine().col(AC.detail, 0.65); for (let i = 1; i < 28; i++) K.curve(t => at(i / 28, t), 6);
        };
        roof(51.2, 60.2, 16.05, 18.15, 0.66, 0.16, 0.07);
        roof(53.9, 59.0, 17.75, 20.75, 0.9, 0.14, 0.16);
        K.coarse().col(AC.line).fill(FC.white);
        for (let i = 0; i < 6; i++) K.pillar(54.4 + i * 0.82, 20.5, 0.035, 0, 0.98);
        K.sign(K.on(56.44, 18.92, 1, 1.05), -1.5, 1.5, 0.84, 1.02, 0x35708f, 0.55, 'PHÚ QUỐC INTERNATIONAL AIRPORT');
        //  Đường dẫn trên cao trước sảnh (tầng đi).
        const ry = u => 0.38 * Math.min(1, Math.max(0, (6.6 - Math.abs(u - 56.44)) / 2.8));
        for (let i = 0; i < 30; i++) {
            const a = 49.9 + 13.1 * i / 30, b = a + 13.1 / 30, A0 = [a, ry(a) + 0.03, 20.95], B0 = [b, ry(b) + 0.03, 20.95], B1 = [b, ry(b) + 0.03, 21.4], A1 = [a, ry(a) + 0.03, 21.4];
            K.coarse().col(AC.line).fill(0x9a978c).face([A0, B0, B1, A1], null, 0).seg(...A0, ...B0).seg(...A1, ...B1);
            K.fill(0xb7b3a6); for (const [p, q] of [[A0, B0], [A1, B1]]) K.face([p, q, [q[0], Math.max(0, q[1] - 0.09), q[2]], [p[0], Math.max(0, p[1] - 0.09), p[2]]], [a, 0, 21.17], 0);
            if (i % 3 === 1 && ry(a) > 0.2) K.fill(FC.white).box(a, 21.17, 0.08, 0.2, 0, ry(a) - 0.06);
        }
        //  Ống lồng: bốn cửa thật (u 53,7 · 55,6 · 57,6 · 59,5), mỗi cửa một đoạn chéo ra mũi tàu.
        for (const u of [53.7, 55.63, 57.6, 59.55]) {
            const P = [[u, 16.35], [u, 15.85], [u - 0.42, 15.35]];
            for (let i = 1; i < 3; i++) {
                const [a, b] = [P[i - 1], P[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L * 0.06, nz = (b[0] - a[0]) / L * 0.06;
                K.fine().col(AC.line).fill(FC.white).nofoot(() => K.extrude([[a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz], [b[0] - nx, b[1] - nz], [a[0] - nx, a[1] - nz]], 0.2, 0.13));
            }
            K.col(AC.detail).fill(FC.dark).box(u - 0.42, 15.38, 0.06, 0.06, 0, 0.2);
        }
        for (const [u, v] of [[53.1, 14.7], [55.01, 14.7], [56.96, 14.7], [58.89, 14.7], [61.97, 14.9], [64.3, 14.9], [49.19, 14.9]]) parkedPlane(K, F, u, v, Math.PI / 2);
        for (const [u, v] of [[52.3, 15.5], [57.9, 15.6], [60.2, 15.3], [50.1, 15.6]]) K.fine().col(AC.warm).box(u, v, 0.16, 0.08, 0.04, 0.07);   // xe phục vụ
        //  Đài kiểm soát không lưu.
        const cu = 48.2, cv = 17.5;
        K.coarse().col(AC.line).fill(FC.white).box(cu + 0.7, cv + 0.1, 1.2, 0.8, 0, 0.36).turn(cu, cv, [[0.26, 0], [0.19, 0.36], [0.16, 1.9], [0.38, 2.18], [0.4, 2.22], [0, 2.22]], 12, { rings: [0, 1, 2, 4], ribs: 4 });
        K.col(AC.glass).turn(cu, cv, [[0.37, 2.22], [0.46, 2.52], [0, 2.52]], 12, { rings: [0, 1], ribs: 12 });
        K.col(AC.line).fill(FC.white).turn(cu, cv, [[0.5, 2.52], [0.5, 2.58], [0.18, 2.68], [0, 2.68]], 12, { rings: [0, 1, 2] }).col(AC.red).seg(cu, 2.68, cv, cu, 3.1, cv);
        K.fine().col(AC.detail); for (let y = 0.5; y < 1.8; y += 0.3) K.pane((w, yy, o) => [cu + 0.18 + o, yy, cv + w], 0, y, 0.08, 0.13, { mul: [1, 1] });
        //  Nhà chứa máy bay mái vòm, bồn nhiên liệu.
        const hu = 40.5, hv = 13.4, vault = f => [Math.sin(f * Math.PI) * 0.8, hv - 0.9 + 1.8 * f];
        K.coarse().col(AC.line).fill(0xb8bcb4).surf((a, b) => { const [y, z] = vault(b); return [hu - 1.2 + 2.4 * a, y, z]; }, 8, 12, 8, 12);
        K.fine().col(AC.detail, 0.6); for (let i = 1; i < 14; i++) K.curve(f => { const [y, z] = vault(f); return [hu - 1.2 + i * 2.4 / 14, y, z]; }, 10);
        for (const e of [-1.2, 1.2]) { K.coarse().col(AC.line).fill(0x8f958f).plate(Array.from({ length: 13 }, (_, i) => { const [y, z] = vault(i / 12); return [hu + e, y, z]; }), [hu, 0.3, hv]); K.fine().col(AC.detail); for (let v = -0.6; v <= 0.61; v += 0.2) K.seg(hu + e * 1.003, 0, hv + v, hu + e * 1.003, 0.55, hv + v); }
        for (let i = 0; i < 3; i++) { const fu = 43.1 + i * 0.75; K.coarse().col(AC.line).fill(FC.white).turn(fu, 13.8, [[0.3, 0], [0.3, 0.32], [0.14, 0.38], [0, 0.39]], 14, { rings: [0, 1], ribs: 4 }); K.fine().col(AC.red).ell(fu, 0.25, 13.8, 0.303, 0.303, 14); }
        carPark(K, 52.6, 21.65, 55.2, 22.9);
        carPark(K, 57.7, 21.65, 60.3, 23.3);
        for (let i = 0; i < 9; i++) K.coarse().tree(52.2 + i * 1.02, 0, 21.56, 0.34, 0.13);

        /*  Máy bay đang bay — VÒNG LƯỢN quanh đường băng 2: tiếp cận chót dọc tim
            đường băng, chạm bánh, chạy đà, cất cánh lại, vòng gió xuôi — và một
            chiếc chờ hạ cánh trên đường bay vòng cao hơn. */
        const R2 = 87.4, RV = -9.56, W = (u, v, alt) => [K.wx(u, v), gy + alt, K.wz(u, v)];
        const circuit = [[-80, RV, 10], [1, RV, 0.42], [R2 * 0.45, RV, 0.3], [R2, RV, 3.2], [R2 + 50, RV, 11], [R2 + 90, -42, 16],
            [R2 + 40, -76, 18], [-25, -76, 18], [-85, -58, 15], [-110, -24, 12]].map(([u, v, h]) => W(u, v, h));
        const hold = []; for (let i = 0; i < 24; i++) { const t = i / 24 * Math.PI * 2; hold.push(W(RL * 0.5 + Math.cos(t) * 55, -115 + Math.sin(t) * 26, 36)); }
        const paths = [splinePath(circuit, 12), splinePath(hold, 6)];
        const NP = 2, FL = fleet(A, NP, K => { MODEL.plane(K); K.coarse().col(AC.red).box(-0.24, -0.95, 0.03, 0.03, 0.15, 0.03).col(AC.green).box(-0.24, 0.95, 0.03, 0.03, 0.15, 0.03); });
        A.upd.push(tt => {
            for (let p = 0; p < NP; p++) {
                const path = paths[p];
                pathAt(path, (tt * (p ? 9 : 12) + p * 40) % path.len, _pp);
                FL.set(p, _pp[0], _pp[1] - 0.2, _pp[2], _pp[3], _pp[4], 1.7);
            }
            FL.moved();
        });
    }

    /*  Đường cong khép kín Catmull–Rom qua các điểm, lấy mẫu thành đa tuyến có
        độ dài tích luỹ — để vật chạy đều tốc độ và quay đầu theo tiếp tuyến. */
    function splinePath(P, per) {
        const n = P.length, pts = [];
        for (let i = 0; i < n; i++) {
            const p0 = P[(i - 1 + n) % n], p1 = P[i], p2 = P[(i + 1) % n], p3 = P[(i + 2) % n];
            for (let k = 0; k < per; k++) {
                const t = k / per, t2 = t * t, t3 = t2 * t;
                pts.push([0, 1, 2].map(j => 0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3)));
            }
        }
        pts.push(pts[0]);
        return lengthPath(pts);
    }
    function lengthPath(pts) {
        const flat = new Float64Array(pts.length * 4);
        let L = 0;
        for (let i = 0; i < pts.length; i++) {
            if (i) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2]);
            flat[i * 4] = pts[i][0]; flat[i * 4 + 1] = pts[i][1]; flat[i * 4 + 2] = pts[i][2]; flat[i * 4 + 3] = L;
        }
        return { p: flat, n: pts.length, len: L };
    }
    //  Vị trí + hướng tại độ dài d trên đa tuyến → out = [x, y, z, hx, hz].
    const _pp = [0, 0, 0, 1, 0];
    function pathAt(path, d, out) {
        const p = path.p;
        let lo = 0, hi = path.n - 1;
        while (hi - lo > 1) { const m = (lo + hi) >> 1; if (p[m * 4 + 3] < d) lo = m; else hi = m; }
        const i = lo * 4, j = hi * 4, seg = p[j + 3] - p[i + 3] || 1, f = Math.min(1, Math.max(0, (d - p[i + 3]) / seg));
        const dx = p[j] - p[i], dz = p[j + 2] - p[i + 2], L = Math.hypot(dx, dz) || 1;
        out[0] = p[i] + dx * f; out[1] = p[i + 1] + (p[j + 1] - p[i + 1]) * f; out[2] = p[i + 2] + dz * f;
        out[3] = dx / L; out[4] = dz / L;
        return out;
    }


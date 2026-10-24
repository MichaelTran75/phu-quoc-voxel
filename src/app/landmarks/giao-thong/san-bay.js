    /* ════════ GIAO THÔNG ════════ */

    /*  SÂN BAY QUỐC TẾ PHÚ QUỐC — dựng trong hệ toạ độ CỦA ĐƯỜNG BĂNG 10/28 lấy từ
        dữ liệu (u dọc đường băng từ đầu tây, v vuông góc, dương về phía nam). Theo
        chính các đường lăn trong dữ liệu, sân đỗ nằm ở phía nam, đoạn u ≈ 47–66,
        tới v ≈ 12,4 — nhà ga đặt ngay sau mép sân đỗ đó: mái sóng, mặt kính, 5 ống
        lồng, tàu bay đỗ đầu vào ống lồng; đài kiểm soát, nhà chứa máy bay mái vòm,
        bồn nhiên liệu, bãi xe. */
    function airport(K, A) {
        const rw = RUNWAYS.map(c => c.map(([lon, lat]) => lonLatToPx(lon, lat)))
            .map(p => ({ a: p[0], b: p[p.length - 1], L: Math.hypot(p[p.length - 1][0] - p[0][0], p[p.length - 1][1] - p[0][1]) }))
            .sort((x, y) => x.L - y.L)[0];
        if (!rw) return;
        const [a, b] = rw.a[0] < rw.b[0] ? [rw.a, rw.b] : [rw.b, rw.a];
        const yaw = Math.atan2(b[1] - a[1], b[0] - a[0]), RL = rw.L;
        const gy = footY((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 2);
        K.frame(a[0] - CX, gy, a[1] - CZ, yaw);
        //  Nhà ga: bệ kính + mái sóng nhẹ, mặt kính phía sân đỗ.
        const tu = RL * 0.715, tv = 15.2, TL = 13;
        K.coarse().col(AC.line).box(tu, tv, TL, 2.8, 0, 0.9);
        const ry = u => 1.1 + 0.22 * Math.sin((u - tu) * 0.75);
        for (const v of [tv - 1.75, tv + 1.75]) K.curve(f => { const u = tu - TL / 2 - 0.4 + (TL + 0.8) * f; return [u, ry(u) - 0.18, v]; }, 26);
        K.curve(f => { const u = tu - TL / 2 - 0.4 + (TL + 0.8) * f; return [u, ry(u) + 0.12, tv]; }, 26);
        K.fine().col(AC.detail, 0.75);
        for (let u = tu - TL / 2 - 0.4; u <= tu + TL / 2 + 0.41; u += 0.8)
            K.seg(u, ry(u) - 0.18, tv - 1.75, u, ry(u) + 0.12, tv).seg(u, ry(u) + 0.12, tv, u, ry(u) - 0.18, tv + 1.75);
        K.col(AC.glass, 0.85).mullions(tu, tv, TL, 2.8, 0, 0.9, 0.5, [-1]);
        //  Ống lồng & tàu bay đỗ (mũi quay vào nhà ga, tức hướng +v).
        const hx = -Math.sin(yaw), hz = Math.cos(yaw);
        for (let i = 0; i < 5; i++) {
            const u = tu - 6.5 + i * 3.25, v0 = tv - 1.4, v1 = 11.0;
            K.coarse().col(AC.line).seg(u - 0.15, 0.75, v0, u - 0.55, 0.75, v1).seg(u + 0.15, 0.75, v0, u - 0.25, 0.75, v1);
            K.fine().col(AC.detail, 0.8).ell(u, 0.75, v0 - 0.2, 0.3, 0.3, 8).seg(u - 0.4, 0, v1 + 0.3, u - 0.4, 0.75, v1 + 0.3);
            const wx = K.wx(u - 0.4, 9.4), wz = K.wz(u - 0.4, 9.4);
            K.frame(0, 0, 0, 0).coarse().col(AC.line).stamp(SHP_PLANE, wx, gy + 0.08, wz, hx, hz, 1.25, 0, PLANE_LIGHTS - 2);
            K.fine().col(AC.detail, 0.8).stamp(SHP_PLANE, wx, gy + 0.08, wz, hx, hz, 1.25, PLANE_LIGHTS - 2, PLANE_LIGHTS);
            K.frame(a[0] - CX, gy, a[1] - CZ, yaw);
        }
        K.fine().col(AC.detail, 0.55).dashed(0.4).rect(tu - TL / 2 - 2.5, 5.7, tu + TL / 2 + 1.2, 12.6, 0.03).dashed(0);
        //  Đài kiểm soát không lưu.
        const cu = tu - TL / 2 - 3.2, cv = 15.4;
        K.coarse().col(AC.line).cyl(cu, cv, 0.3, 0, 3.4, 10, 4);
        K.ell(cu, 3.4, cv, 0.66, 0.66, 8).ell(cu, 3.95, cv, 0.66, 0.66, 8);
        for (let i = 0; i < 8; i++) { const t = i / 8 * Math.PI * 2; K.seg(cu + Math.cos(t) * 0.66, 3.4, cv + Math.sin(t) * 0.66, cu + Math.cos(t) * 0.66, 3.95, cv + Math.sin(t) * 0.66); }
        K.col(AC.roof).pyramid(cu, cv, 1.2, 1.2, 3.95, 0.22, 0.05).col(AC.line).seg(cu, 4.17, cv, cu, 4.9, cv);
        K.fine().col(AC.glass, 0.9).ell(cu, 3.7, cv, 0.67, 0.67, 8);
        //  Nhà chứa máy bay mái vòm, bồn nhiên liệu, bãi đỗ xe.
        const hu = RL * 0.39, hv = 12.4;
        K.coarse().col(AC.line);
        for (let i = 0; i <= 5; i++) { const u = hu - 2 + i * 0.8; K.curve(f => [u, Math.sin(f * Math.PI) * 1.4, hv - 1.5 + 3 * f], 10); }
        K.seg(hu - 2, 0, hv - 1.5, hu + 2, 0, hv - 1.5).seg(hu - 2, 0, hv + 1.5, hu + 2, 0, hv + 1.5).curve(f => [hu - 2 + 4 * f, 1.4, hv], 1);
        K.fine().col(AC.detail, 0.8);
        for (let i = 0; i < 3; i++) K.cyl(hu + 4.2 + i * 1.1, hv + 2.6, 0.45, 0, 0.45, 12, 4);
        K.col(AC.detail, 0.5).rect(tu - 6, tv + 2.4, tu + 6, tv + 5, 0.02);
        for (let u = tu - 5.5; u <= tu + 5.6; u += 0.5) K.seg(u, 0.02, tv + 2.4, u, 0.02, tv + 3.3).seg(u, 0.02, tv + 4.1, u, 0.02, tv + 5);

        /*  Máy bay đang bay — bay ĐÚNG VÒNG LƯỢN quanh đường băng: tiếp cận chót
            dọc tim đường băng, chạm bánh, chạy đà, cất cánh lại, vòng gió xuôi —
            và một chiếc chờ hạ cánh trên đường bay vòng cao hơn. */
        const W = (u, v, alt) => [K.wx(u, v), gy + alt, K.wz(u, v)];
        const circuit = [[-80, 0, 10], [0, 0, 0.7], [RL * 0.45, 0, 0.55], [RL, 0, 3.5], [RL + 50, 0, 11], [RL + 90, -32, 16],
            [RL + 40, -66, 18], [-25, -66, 18], [-85, -48, 15], [-110, -14, 12]].map(([u, v, h]) => W(u, v, h));
        const hold = []; for (let i = 0; i < 24; i++) { const t = i / 24 * Math.PI * 2; hold.push(W(RL * 0.5 + Math.cos(t) * 55, -105 + Math.sin(t) * 26, 36)); }
        const paths = [splinePath(circuit, 12), splinePath(hold, 6)];
        const NP = 2, segN = SHP_PLANE.length / 6;
        const P = linePool(NP * segN, i => { const k = i % segN; return k === PLANE_LIGHTS ? rgba(AC.red) : k === PLANE_LIGHTS + 1 ? rgba(AC.green) : k === PLANE_LIGHTS + 2 ? rgba(0xffffff) : rgba(AC.line, 0.95); });
        A.group.add(P.mesh);
        A.upd.push(tt => {
            pen.at(P.arr, 0);
            for (let p = 0; p < NP; p++) {
                const path = paths[p], d = (tt * (p ? 9 : 12) + p * 40) % path.len;
                pathAt(path, d, _pp);
                pen.frame(_pp[0], _pp[1], _pp[2], _pp[3], _pp[4], 2.3);
                pen.shape(SHP_PLANE);
            }
            P.mesh.geometry.attributes.position.needsUpdate = true;
        });
    }
    let RUNWAYS = [];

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


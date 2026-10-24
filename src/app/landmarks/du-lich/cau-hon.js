    /*  CẦU HÔN — hai nhịp vươn ra biển từ hai điểm trên bờ, uốn cong đón nhau và
        dừng lại cách nhau một khe. Có mặt cầu, lan can + con tiện, trụ chữ Y
        xuống nước, đèn ở hai đầu mút; tia sáng chạy qua khe là bể nét động. */
    function kissBridge(K, A, s) {
        const c = coastSite(s.px, s.py), yaw = c.sea;
        const y0 = Math.max(c.y, SEA_Y() + 0.6), y1 = y0 + 0.95, SY = SEA_Y();
        K.frame(c.x, 0, c.z, yaw);
        const arm = (zs) => {
            const P0 = [0, zs * 6.5], C1 = [9.6, zs * 6.5], P1 = [9, zs * 0.24];
            const at = t => {
                const a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, cc = t * t;
                return [a * P0[0] + b * C1[0] + cc * P1[0], y0 + (y1 - y0) * Math.sin(t * Math.PI / 2), a * P0[1] + b * C1[1] + cc * P1[1]];
            };
            const N = 30, pts = [];
            for (let i = 0; i <= N; i++) pts.push(at(i / N));
            const side = (i, off, dy) => {
                const p = pts[i], q = pts[Math.min(N, i + 1)], r = pts[Math.max(0, i - 1)];
                let tx = q[0] - r[0], tz = q[2] - r[2]; const L = Math.hypot(tx, tz) || 1; tx /= L; tz /= L;
                return [p[0] - tz * off, p[1] + dy, p[2] + tx * off];
            };
            K.coarse().col(AC.line);
            for (const off of [-0.34, 0.34]) for (let i = 0; i < N; i++) K.seg(...side(i, off, 0), ...side(i + 1, off, 0));
            K.fine().col(AC.detail, 0.85);
            for (const off of [-0.32, 0.32]) for (let i = 0; i < N; i++) {
                K.seg(...side(i, off, 0.42), ...side(i + 1, off, 0.42));
                if (i % 2 === 0) K.seg(...side(i, off, 0), ...side(i, off, 0.42));
            }
            for (let i = 0; i < N; i++) K.seg(...side(i, 0, -0.12), ...side(i + 1, 0, -0.12));
            K.coarse().col(AC.line);
            for (const t of [0.28, 0.52, 0.76]) {                           // trụ chữ Y
                const i = Math.round(t * N), p = pts[i], a = side(i, -0.3, 0), b = side(i, 0.3, 0);
                K.seg(p[0], SY - 0.6, p[2], p[0], p[1] - 0.45, p[2]);
                K.fine().col(AC.detail, 0.85).seg(p[0], p[1] - 0.45, p[2], ...a).seg(p[0], p[1] - 0.45, p[2], ...b).coarse().col(AC.line);
            }
            K.fine().col(AC.warm).ell(pts[N][0], pts[N][1] + 0.5, pts[N][2], 0.12, 0.12, 8);
            return pts[N];
        };
        const ta = arm(-1), tb = arm(1);
        K.fine().col(AC.detail, 0.6).rect(-2.2, -7.4, 0.2, 7.4, Math.max(c.y, SY + 0.6) - 0.05);   // quảng trường bờ
        for (let i = 0; i < 4; i++) K.seg(0.2 + i * 0.25, y0 - 0.1 - i * 0.12, -1.2, 0.2 + i * 0.25, y0 - 0.1 - i * 0.12, 1.2);
        //  Tia sáng qua khe: độ đục nhấp nháy — bể 1 nét có màu đổi theo khung.
        const P = linePool(1, () => rgba(AC.warm, 1));
        P.arr.set([K.wx(ta[0], ta[2]), ta[1] + 0.45, K.wz(ta[0], ta[2]), K.wx(tb[0], tb[2]), tb[1] + 0.45, K.wz(tb[0], tb[2])]);
        P.mesh.geometry.attributes.position.needsUpdate = true;
        const ca = P.mesh.geometry.attributes.rgba;
        A.group.add(P.mesh);
        A.upd.push(tt => {
            const v = Math.round(255 * (0.25 + 0.75 * (0.5 + 0.5 * Math.sin(tt * 2.2))));
            P.col[3] = P.col[7] = v; ca.needsUpdate = true;
        });
    }


    /*  DINH CẬU — miếu trên ghềnh đá cửa biển Dương Đông (xây kiên cố năm 1937,
        trùng tu 1997): khối đá nhô lên khỏi mặt nước, 29 bậc đá có lan can dẫn từ
        bờ lên, cổng nhỏ đầu bậc, miếu mái ngói cong đầu đao nhìn ra biển. Kề miếu,
        phía biển, là HẢI ĐĂNG DƯƠNG ĐÔNG — hải đồ ghi Fl(3) W 9s, cao 15 m, tầm 10
        hải lý: tia sáng là bể nét bật đúng ba chớp rồi tối hết chu kỳ 9 giây. Trên
        bờ phía sau là Dinh Bà Thủy Long Thánh Mẫu và cổng của nó; kè chắn sóng phía
        bắc dựng theo đúng đường viền OSM, có đèn nhỏ ở đầu kè. Ghềnh và miếu thật
        chỉ hơn chục mét — phóng lên cỡ ký hiệu; Dinh Bà và kè giữ đúng vị trí. */
    const DC_KE = [[103.95629, 10.21746], [103.95571, 10.21801], [103.9542, 10.21853], [103.95411, 10.21851],
        [103.95408, 10.21845], [103.9541, 10.2184], [103.95563, 10.21789], [103.95619, 10.21736]];
    const DC_KE_LIGHT = [103.95419, 10.21846], DC_BA = [103.95740, 10.21668], DC_BA_GATE = [103.95728, 10.21693];
    function dinhCau(K, A, s) {
        const yaw = dirTo(s.px, s.py, false), SY = SEA_Y(), cy = Math.cos(yaw), sy = Math.sin(yaw);
        const loc = (lon, lat) => { const [px, py] = lonLatToPx(lon, lat), dx = px - s.px, dz = py - s.py; return [dx * cy + dz * sy, -dx * sy + dz * cy]; };
        const home = () => K.frame(s.x, 0, s.z, yaw);
        //  Mái có nóc chạy NGANG mặt tiền: vẽ trong khung xoay 90°, ở đó (x, z) = (v, −u).
        const across = fn => { K.frame(s.x, 0, s.z, yaw + Math.PI / 2); fn(); home(); };
        home();
        //  Ghềnh đá: vòng đồng mức méo theo hai sóng sin, thu dần lên đỉnh phẳng.
        const RC = 0.7, TOP = SY + 1.7;
        const rr = (a, R) => R * (1 + 0.12 * Math.sin(3 * a + 0.5) + 0.07 * Math.sin(5 * a + 1.3));
        const ring = (y, R) => K.curve(t => { const a = t * Math.PI * 2; return [RC + Math.cos(a) * rr(a, R), y, Math.sin(a) * rr(a, R)]; }, 36);
        K.coarse().col(AC.line);
        ring(SY + 0.04, 2.0); ring(TOP, 1.25);
        K.fine().col(AC.detail, 0.75);
        ring(SY + 0.65, 1.82); ring(SY + 1.2, 1.55);
        for (let i = 0; i < 12; i++) {                                          // khe đá dọc sườn
            const a = (i + 0.3 * Math.sin(i * 2.1)) / 12 * Math.PI * 2;
            K.curve(t => { const R = 2.0 + (1.25 - 2.0) * Math.pow(t, 0.8); return [RC + Math.cos(a) * rr(a, R), SY + 0.04 + (TOP - SY - 0.04) * t, Math.sin(a) * rr(a, R)]; }, 5);
        }
        //  29 bậc đá từ bờ lên đỉnh ghềnh: hai thành bậc, lan can, trụ lan can mỗi 4 bậc.
        const u0 = RC - 1.2, u1 = -2.5, g1 = Math.max(K.gy(u1, -0.3), K.gy(u1, 0.3), SY + 0.1) + 0.02, N = 29;
        const st = i => [u0 + (u1 - u0) * i / N, TOP + (g1 - TOP) * i / N];
        K.coarse().col(AC.line);
        for (const v of [-0.32, 0.32]) K.seg(u0, TOP, v, u1, g1, v);
        K.fine().col(AC.detail, 0.8);
        for (let i = 1; i < N; i++) { const [u, y] = st(i); K.seg(u, y, -0.3, u, y, 0.3); }
        for (const v of [-0.34, 0.34]) {
            K.seg(u0, TOP + 0.3, v, u1, g1 + 0.3, v);
            for (let i = 0; i <= N; i += 4) { const [u, y] = st(i); K.seg(u, y, v, u, y + 0.3, v); }
        }
        //  Cổng nhỏ đầu bậc.
        K.coarse().col(AC.line);
        for (const v of [-0.38, 0.38]) K.seg(u0 + 0.06, TOP, v, u0 + 0.06, TOP + 0.55, v);
        across(() => K.col(AC.roof).curvedRoof(0, -(u0 + 0.06), 1.0, 0.36, TOP + 0.55, 0.2, 0.1));
        //  Miếu: thân, hàng cột hiên, cửa nhìn ra biển, mái hai tầng nóc ngang.
        const tu = RC - 0.1;
        K.coarse().col(AC.line).box(tu, 0, 0.85, 1.1, TOP, 0.55);
        K.fine().col(AC.detail, 0.85);
        for (const v of [-0.52, -0.17, 0.17, 0.52]) K.seg(tu + 0.55, TOP, v, tu + 0.55, TOP + 0.55, v);
        K.seg(tu + 0.43, TOP, -0.16, tu + 0.43, TOP + 0.38, -0.16).seg(tu + 0.43, TOP + 0.38, -0.16, tu + 0.43, TOP + 0.38, 0.16).seg(tu + 0.43, TOP + 0.38, 0.16, tu + 0.43, TOP, 0.16);
        across(() => {
            K.coarse().col(AC.roof).curvedRoof(0, -tu, 1.5, 1.2, TOP + 0.55, 0.3, 0.16).curvedRoof(0, -tu, 1.0, 0.68, TOP + 0.9, 0.28, 0.12);
            K.fine().col(AC.warm, 0.9).vring(0, TOP + 1.28, -tu, 0.08, 10);        // lưỡng long chầu nguyệt: mặt nguyệt
        });
        //  Hải đăng Dương Đông ở mép đá phía biển + tia chớp Fl(3) 9 s.
        const [lu, ly, lv] = lightTower(K, RC + 0.85, -0.55, TOP - 0.02, 2.0);
        const NR = 12, P = linePool(NR, () => rgba(AC.warm, 0));
        for (let i = 0; i < NR; i++) {
            const a = i / NR * Math.PI * 2, r0 = 0.24, r1 = i % 2 ? 0.75 : 1.15;
            P.arr.set([K.wx(lu + Math.cos(a) * r0, lv + Math.sin(a) * r0), K.wy(ly), K.wz(lu + Math.cos(a) * r0, lv + Math.sin(a) * r0),
                K.wx(lu + Math.cos(a) * r1, lv + Math.sin(a) * r1), K.wy(ly), K.wz(lu + Math.cos(a) * r1, lv + Math.sin(a) * r1)], i * 6);
        }
        P.mesh.geometry.attributes.position.needsUpdate = true;
        const ca = P.mesh.geometry.attributes.rgba;
        A.group.add(P.mesh);
        A.upd.push(tt => {
            //  Ba chớp 0,5 s, cách nhau 1,5 s, rồi tối tới hết chu kỳ 9 s.
            const ph = tt % 9, k = ph < 4 && ph % 1.5 < 0.5 ? Math.sin(ph % 1.5 / 0.5 * Math.PI) : 0;
            for (let i = 0; i < NR; i++) P.col[i * 8 + 3] = P.col[i * 8 + 7] = Math.round(255 * k * (i % 2 ? 0.7 : 1));
            ca.needsUpdate = true;
        });
        //  Dinh Bà Thủy Long Thánh Mẫu trên bờ + cổng tam quan nhỏ, đúng vị trí OSM;
        //  miếu quay mặt về cổng. Khoảng sân giãn ×1,7 cho khớp cỡ ký hiệu. Khung
        //  `face`: x chạy dọc mặt tiền, mặt trước ở phía −z.
        const [bu, bv] = loc(...DC_BA), [gu0, gv0] = loc(...DC_BA_GATE), fa = Math.atan2(gv0 - bv, gu0 - bu);
        const face = (u, v, fn) => { const x = K.wx(u, v), z = K.wz(u, v); K.frame(x, 0, z, yaw + fa + Math.PI / 2); fn(); home(); };
        face(bu, bv, () => {
            const g = Math.max(K.gy(-0.5, 0), K.gy(0.5, 0), K.gy(0, 0));
            K.coarse().col(AC.line).box(0, 0, 1.1, 0.8, g, 0.5);
            K.col(AC.roof).curvedRoof(0, 0, 1.7, 1.25, g + 0.5, 0.28, 0.15).curvedRoof(0, 0, 1.1, 0.7, g + 0.82, 0.26, 0.12);
        });
        face(bu + (gu0 - bu) * 1.7, bv + (gv0 - bv) * 1.7, () => {
            const g = K.gy(0, 0);
            K.coarse().col(AC.line);
            for (const d of [-0.55, -0.2, 0.2, 0.55]) K.seg(d, g, 0, d, g + (Math.abs(d) < 0.3 ? 0.62 : 0.48), 0);
            K.col(AC.roof).curvedRoof(0, 0, 0.62, 0.3, g + 0.62, 0.16, 0.08).curvedRoof(-0.42, 0, 0.42, 0.26, g + 0.48, 0.12, 0.06).curvedRoof(0.42, 0, 0.42, 0.26, g + 0.48, 0.12, 0.06);
        });
        //  Kè chắn sóng đá hộc: đường viền thật + vạch đá, đèn nhỏ ở đầu kè.
        const ke = DC_KE.map(p => loc(...p)), yk = SY + 0.28;
        K.coarse().col(AC.line).poly(ke.map(([u, v]) => [u, yk, v]), true);
        K.fine().col(AC.detail, 0.7);
        for (let i = 0; i < ke.length - 1; i++) {
            const [ua, va] = ke[i], [ub, vb] = ke[i + 1], L = Math.hypot(ub - ua, vb - va);
            for (let d = 0.3; d < L; d += 0.35) { const f = d / L, u = ua + (ub - ua) * f, v = va + (vb - va) * f; K.seg(u, yk, v, u, SY + 0.02, v); }
        }
        const [ku, kv] = loc(...DC_KE_LIGHT);
        K.coarse().col(AC.line).seg(ku, yk, kv, ku, yk + 0.95, kv).ell(ku, yk + 0.95, kv, 0.12, 0.12, 8);
        K.fine().col(AC.warm).ell(ku, yk + 1.05, kv, 0.08, 0.08, 8);
    }


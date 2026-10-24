    /*  DINH CẬU — miếu trên ghềnh đá cửa biển Dương Đông (xây kiên cố năm 1937,
        trùng tu 1997). Chi tiết theo ảnh chụp tại chỗ (Wikimedia Commons):
          · ghềnh đá trầm tích xếp lớp, vài tảng tách rời ngoài mép nước, trên đỉnh
            có cây lớn tán rộng và cây phi lao;
          · cổng "DINH – CẬU" ở CHÂN bậc: hai cột đỏ, bảng hiệu, mái nhỏ; 29 bậc đá
            lan can đỏ len giữa hai khối đá; miếu nhỏ màu vàng ở chân ghềnh;
          · miếu MÁI BẰNG: hiên bốn cột đỏ (hai cột giữa có rồng vàng quấn), diềm mái
            cam, trên nóc đôi rồng xanh chầu một tháp lục giác nhỏ có ngọc, hai cá hoá
            long ở góc;
          · HẢI ĐĂNG DƯƠNG ĐÔNG: thân tròn sọc xanh trắng đứng sau một nhà sàn trắng
            có lan can trên các cột chôn trong đá. Hải đồ ghi Fl(3) W 9s, cao 15 m,
            tầm 10 hải lý — tia sáng là bể nét bật đúng ba chớp rồi tối hết 9 giây;
          · trên bờ: Dinh Bà Thủy Long Thánh Mẫu mái ngói xanh, cổng tam quan ba tầng
            mái có rồng trên nóc, đôi sư tử đá, tường lan can hai bên;
          · kè chắn sóng phía bắc theo đúng đường viền OSM, lan can, đèn ở đầu kè.
        Ghềnh và miếu thật chỉ hơn chục mét — phóng lên cỡ ký hiệu; Dinh Bà và kè
        giữ đúng vị trí. */
    const DC_KE = [[103.95629, 10.21746], [103.95571, 10.21801], [103.9542, 10.21853], [103.95411, 10.21851],
        [103.95408, 10.21845], [103.9541, 10.2184], [103.95563, 10.21789], [103.95619, 10.21736]];
    const DC_KE_LIGHT = [103.95419, 10.21846], DC_BA = [103.95740, 10.21668], DC_BA_GATE = [103.95728, 10.21693];
    function dinhCau(K, A, s) {
        const yaw = dirTo(s.px, s.py, false), SY = SEA_Y(), cy = Math.cos(yaw), sy = Math.sin(yaw);
        const loc = (lon, lat) => { const [px, py] = lonLatToPx(lon, lat), dx = px - s.px, dz = py - s.py; return [dx * cy + dz * sy, -dx * sy + dz * cy]; };
        const isSea = (u, v) => { const [x, y] = localPx(s, yaw, u, v); return !isLand(x, y); };
        const home = () => K.frame(s.x, 0, s.z, yaw);
        //  Mái có nóc chạy NGANG mặt tiền: vẽ trong khung xoay 90°, ở đó (x, z) = (v, −u).
        const across = fn => { K.frame(s.x, 0, s.z, yaw + Math.PI / 2); fn(); home(); };
        home();
        //  Ghềnh đá: vòng đồng mức méo theo hai sóng sin, thu dần lên đỉnh phẳng;
        //  vân đá xếp lớp (cung ngang phía biển), tảng đá rời ngoài mép nước.
        const RC = 0.7, TOP = SY + 1.7;
        const rr = (a, R) => R * (1 + 0.12 * Math.sin(3 * a + 0.5) + 0.07 * Math.sin(5 * a + 1.3));
        const Rat = y => 2.0 + (1.25 - 2.0) * Math.pow(Math.max(0, (y - SY - 0.04) / (TOP - SY - 0.04)), 0.8);
        const ring = (y, R, a0, a1, n) => K.curve(t => { const a = a0 + (a1 - a0) * t; return [RC + Math.cos(a) * rr(a, R), y, Math.sin(a) * rr(a, R)]; }, n);
        K.coarse().col(AC.line);
        ring(SY + 0.04, 2.0, 0, Math.PI * 2, 36); ring(TOP, 1.25, 0, Math.PI * 2, 36);
        K.fine().col(AC.detail, 0.75);
        ring(SY + 0.65, 1.82, 0, Math.PI * 2, 36); ring(SY + 1.2, 1.55, 0, Math.PI * 2, 36);
        for (let i = 0; i < 12; i++) {                                          // khe đá dọc sườn
            const a = (i + 0.3 * Math.sin(i * 2.1)) / 12 * Math.PI * 2;
            K.curve(t => { const R = 2.0 + (1.25 - 2.0) * Math.pow(t, 0.8); return [RC + Math.cos(a) * rr(a, R), SY + 0.04 + (TOP - SY - 0.04) * t, Math.sin(a) * rr(a, R)]; }, 5);
        }
        K.col(AC.detail, 0.55);
        for (const y of [SY + 0.35, SY + 0.95, SY + 1.45]) ring(y, Rat(y) * 1.02, -1.3, 1.3, 14);   // vân xếp lớp
        for (const [u, v, r] of [[2.9, 1.1, 0.34], [2.55, 2.0, 0.28], [3.15, 0.1, 0.3], [1.6, 2.35, 0.24]]) {
            if (!isSea(u, v)) continue;
            const blob = (y, k) => K.curve(t => { const a = t * Math.PI * 2, w = 1 + 0.18 * Math.sin(3 * a + u * 5); return [u + Math.cos(a) * r * k * w, y, v + Math.sin(a) * r * 0.75 * k * w]; }, 12);
            K.coarse().col(AC.line, 0.9); blob(SY + 0.03, 1);
            K.fine().col(AC.detail, 0.7); blob(SY + 0.32, 0.6);
            for (const a of [0.4, 2.0, 3.6, 5.0]) K.seg(u + Math.cos(a) * r, SY + 0.03, v + Math.sin(a) * r * 0.75, u + Math.cos(a) * r * 0.6, SY + 0.32, v + Math.sin(a) * r * 0.45);
        }
        //  Cây trên đỉnh ghềnh: cây lớn tán rộng phía bờ, phi lao bên hông miếu.
        K.coarse().col(AC.trunk).seg(-0.05, TOP, 0.75, -0.05, TOP + 0.6, 0.75);
        K.col(AC.leaf).ell(-0.05, TOP + 0.9, 0.75, 0.65, 0.65, 16).curve(t => { const a = t * Math.PI * 2; return [-0.05 + Math.cos(a) * 0.65, TOP + 0.9 + Math.sin(a) * 0.35, 0.75]; }, 16);
        K.col(AC.trunk).seg(0.35, TOP, -0.85, 0.35, TOP + 1.45, -0.85);
        K.col(AC.leaf);
        for (let k = 0; k < 3; k++) {                                           // phi lao: ba tầng tán nón
            const y = TOP + 0.45 + k * 0.32, r = 0.3 - k * 0.07;
            K.ell(0.35, y, -0.85, r, r, 10);
            for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + 0.3; K.seg(0.35 + Math.cos(a) * r, y, -0.85 + Math.sin(a) * r, 0.35, y + 0.3, -0.85); }
        }
        //  29 bậc đá từ bờ lên đỉnh ghềnh: hai thành bậc, lan can đỏ, trụ mỗi 4 bậc.
        const u0 = RC - 1.2, u1 = -2.5, g1 = Math.max(K.gy(u1, -0.3), K.gy(u1, 0.3), SY + 0.1) + 0.02, N = 29;
        const st = i => [u0 + (u1 - u0) * i / N, TOP + (g1 - TOP) * i / N];
        K.coarse().col(AC.line);
        for (const v of [-0.32, 0.32]) K.seg(u0, TOP, v, u1, g1, v);
        K.fine().col(AC.detail, 0.8);
        for (let i = 1; i < N; i++) { const [u, y] = st(i); K.seg(u, y, -0.3, u, y, 0.3); }
        for (const v of [-0.34, 0.34]) {
            for (let i = 0; i <= N; i += 4) { const [u, y] = st(i); K.col(AC.detail, 0.8).seg(u, y, v, u, y + 0.3, v); }
            K.col(AC.red, 0.9).seg(u0, TOP + 0.3, v, u1, g1 + 0.3, v);
        }
        //  Cổng "DINH – CẬU" ở chân bậc: hai cột đỏ, bảng hiệu ngang, mái nhỏ.
        K.coarse().col(AC.red);
        for (const v of [-0.42, 0.42]) K.seg(u1 - 0.05, g1, v, u1 - 0.05, g1 + 0.72, v);
        K.fine().col(AC.detail, 0.9).poly([[u1 - 0.05, g1 + 0.52, -0.45], [u1 - 0.05, g1 + 0.52, 0.45], [u1 - 0.05, g1 + 0.7, 0.45], [u1 - 0.05, g1 + 0.7, -0.45]], true);
        K.col(AC.warm);
        for (const v of [-0.42, 0.42]) K.ell(u1 - 0.05, g1 + 0.5, v, 0.05, 0.05, 6);
        across(() => K.coarse().col(AC.roof).curvedRoof(0, -(u1 - 0.05), 1.05, 0.3, g1 + 0.72, 0.14, 0.08));
        //  Miếu nhỏ màu vàng ở chân ghềnh.
        const mu = u1 + 0.55, mv = 0.95;
        if (!isSea(mu, mv)) {
            const g = K.gy(mu, mv);
            K.coarse().col(AC.warm).box(mu, mv, 0.32, 0.32, g, 0.32).curvedRoof(mu, mv, 0.5, 0.5, g + 0.32, 0.14, 0.08).curvedRoof(mu, mv, 0.3, 0.3, g + 0.48, 0.14, 0.06);
            K.fine().seg(mu, g + 0.62, mv, mu, g + 0.72, mv);
        }
        //  Miếu mái bằng nhìn ra biển: tường trong, hiên bốn cột đỏ (hai cột giữa có
        //  rồng quấn), bảng "DINH CẬU", tấm mái có diềm cam & dải trắng.
        const tu = RC - 0.1;
        K.coarse().col(AC.line).box(tu - 0.05, 0, 0.75, 1.1, TOP, 0.5);
        K.col(AC.red);
        for (const v of [-0.5, -0.17, 0.17, 0.5]) K.seg(tu + 0.42, TOP, v, tu + 0.42, TOP + 0.55, v);
        K.fine().col(AC.warm, 0.95);
        for (const v of [-0.17, 0.17]) K.curve(t => { const a = t * Math.PI * 7; return [tu + 0.42 + Math.cos(a) * 0.05, TOP + 0.04 + t * 0.48, v + Math.sin(a) * 0.05]; }, 28);
        K.poly([[tu + 0.36, TOP + 0.38, -0.18], [tu + 0.36, TOP + 0.38, 0.18], [tu + 0.36, TOP + 0.48, 0.18], [tu + 0.36, TOP + 0.48, -0.18]], true);
        K.col(AC.detail, 0.8).poly([[tu + 0.33, TOP, -0.16], [tu + 0.33, TOP + 0.36, -0.16], [tu + 0.33, TOP + 0.36, 0.16], [tu + 0.33, TOP, 0.16]]);
        K.coarse().col(AC.roof).box(tu, 0, 1.0, 1.25, TOP + 0.55, 0.1);
        K.fine().col(AC.detail, 0.85).rect(tu - 0.5, -0.625, tu + 0.5, 0.625, TOP + 0.72);
        //  Trên nóc: tháp lục giác ba tầng có ngọc, đôi rồng xanh chầu, cá hoá long ở góc.
        const yr = TOP + 0.66, ru = tu - 0.05;
        K.coarse().col(AC.detail);
        for (let k = 0; k < 3; k++) {
            const y = yr + k * 0.13, r = 0.13 - 0.025 * k;
            K.ell(ru, y, 0, r, r, 6);
            for (let i = 0; i < 6; i += 2) { const a = i / 6 * Math.PI * 2; K.seg(ru + Math.cos(a) * r, y, Math.sin(a) * r, ru + Math.cos(a) * r, y + 0.1, Math.sin(a) * r); }
            K.fine().col(AC.roof).ell(ru, y + 0.1, 0, r + 0.05, r + 0.05, 6);
            K.coarse().col(AC.detail);
        }
        K.col(AC.green).vring(ru, yr + 0.46, 0, 0.055, 8).curve(t => { const a = t * Math.PI * 2; return [ru, yr + 0.46 + Math.sin(a) * 0.055, Math.cos(a) * 0.055]; }, 8);
        for (const sv of [-1, 1]) {
            K.coarse().col(AC.green).curve(t => [ru, yr + 0.08 + 0.07 * Math.sin(t * Math.PI * 3), sv * (0.58 - 0.38 * t)], 14);
            K.fine().vring(ru, yr + 0.14, sv * 0.2, 0.045, 6)
                .curve(t => [tu + 0.45, yr + 0.26 * t, sv * (0.58 + 0.05 * Math.sin(t * Math.PI))], 5)
                .seg(tu + 0.45, yr + 0.26, sv * 0.58, tu + 0.45, yr + 0.34, sv * 0.52).seg(tu + 0.45, yr + 0.26, sv * 0.58, tu + 0.45, yr + 0.34, sv * 0.64);
        }
        //  Nhà sàn trắng của hải đăng phía biển: cột chôn trong đá, sàn có lan can,
        //  chòi mái đỏ trên sàn; tháp sọc xanh trắng đứng ở góc sau.
        const deck = SY + 1.2, U0 = 1.25, U1 = 2.45, V0 = -1.75, V1 = -0.6;
        K.coarse().col(AC.detail, 0.95);
        for (const u of [U0, (U0 + U1) / 2, U1]) for (const v of [V0, (V0 + V1) / 2, V1]) K.seg(u, SY - 0.1, v, u, deck, v);
        K.rect(U0, V0, U1, V1, deck);
        K.fine().col(AC.detail, 0.85).rect(U0, V0, U1, V1, deck - 0.08).rect(U0, V0, U1, V1, deck + 0.22);
        for (let u = U0; u <= U1 + 1e-6; u += 0.12) for (const v of [V0, V1]) K.seg(u, deck, v, u, deck + 0.22, v);
        for (let v = V0; v <= V1 + 1e-6; v += 0.12) K.seg(U1, deck, v, U1, deck + 0.22, v);
        K.coarse().col(AC.line).box(1.55, -0.85, 0.32, 0.32, deck, 0.3).col(AC.roof).curvedRoof(1.55, -0.85, 0.5, 0.5, deck + 0.3, 0.14, 0.08);
        const [lu, ly, lv] = lightTower(K, 2.12, -1.35, deck, 2.2, { round: true, bands: AC.blue });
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
        //  Dinh Bà Thủy Long Thánh Mẫu trên bờ, đúng vị trí OSM, quay mặt về cổng;
        //  khoảng sân giãn ×1,7 cho khớp cỡ ký hiệu. Khung `face`: x chạy dọc mặt
        //  tiền, mặt trước ở phía −z. Mái ngói men xanh như ảnh.
        const [bu, bv] = loc(...DC_BA), [gu0, gv0] = loc(...DC_BA_GATE), fa = Math.atan2(gv0 - bv, gu0 - bu);
        const face = (u, v, fn) => { const x = K.wx(u, v), z = K.wz(u, v); K.frame(x, 0, z, yaw + fa + Math.PI / 2); fn(); home(); };
        face(bu, bv, () => {
            const g = Math.max(K.gy(-0.5, 0), K.gy(0.5, 0), K.gy(0, 0));
            K.coarse().col(AC.line).box(0, 0, 1.1, 0.8, g, 0.5);
            K.col(AC.green).curvedRoof(0, 0, 1.7, 1.25, g + 0.5, 0.28, 0.15).curvedRoof(0, 0, 1.1, 0.7, g + 0.82, 0.26, 0.12);
        });
        //  Cổng tam quan: gian giữa ba tầng mái, hai gian bên một tầng, rồng trên nóc,
        //  bảng hiệu đỏ, đôi sư tử đá trước cổng, tường lan can hai bên.
        face(bu + (gu0 - bu) * 1.7, bv + (gv0 - bv) * 1.7, () => {
            const g = K.gy(0, 0);
            K.coarse().col(AC.red);
            for (const d of [-0.72, -0.3, 0.3, 0.72]) K.seg(d, g, 0, d, g + (Math.abs(d) < 0.5 ? 0.78 : 0.55), 0);
            K.col(AC.green).curvedRoof(0, 0, 0.95, 0.45, g + 0.78, 0.16, 0.09).curvedRoof(0, 0, 0.7, 0.36, g + 0.98, 0.15, 0.08).curvedRoof(0, 0, 0.45, 0.26, g + 1.16, 0.14, 0.07)
                .curvedRoof(-0.51, 0, 0.55, 0.4, g + 0.55, 0.13, 0.07).curvedRoof(0.51, 0, 0.55, 0.4, g + 0.55, 0.13, 0.07);
            K.fine().col(AC.warm);
            for (const sx of [-1, 1]) K.curve(t => [sx * (0.2 - 0.15 * t), g + 1.32 + 0.05 * Math.sin(t * Math.PI * 2), 0], 6);
            K.vring(0, g + 1.34, 0, 0.035, 6);
            K.col(AC.red, 0.95).poly([[-0.28, g + 0.6, -0.02], [0.28, g + 0.6, -0.02], [0.28, g + 0.74, -0.02], [-0.28, g + 0.74, -0.02]], true);
            K.col(AC.detail, 0.85);
            for (const sx of [-1, 1]) {
                const x = sx * 0.45;
                K.box(x, -0.4, 0.14, 0.14, g, 0.08).poly([[x, g + 0.08, -0.47], [x, g + 0.2, -0.47], [x, g + 0.26, -0.42], [x, g + 0.2, -0.35], [x, g + 0.08, -0.33]], true);
                K.seg(sx * 0.8, g + 0.3, 0, sx * 1.5, g + 0.3, 0).seg(sx * 0.8, g + 0.04, 0, sx * 1.5, g + 0.04, 0);
                for (let d = 0.8; d <= 1.5 + 1e-6; d += 0.1) K.seg(sx * d, g + 0.04, 0, sx * d, g + 0.3, 0);
            }
        });
        //  Kè chắn sóng đá hộc: đường viền thật + vạch đá, lan can mép bắc, đèn đầu kè.
        const ke = DC_KE.map(p => loc(...p)), yk = SY + 0.28;
        K.coarse().col(AC.line).poly(ke.map(([u, v]) => [u, yk, v]), true);
        K.fine().col(AC.detail, 0.7);
        for (let i = 0; i < ke.length - 1; i++) {
            const [ua, va] = ke[i], [ub, vb] = ke[i + 1], L = Math.hypot(ub - ua, vb - va);
            for (let d = 0.3; d < L; d += 0.35) { const f = d / L, u = ua + (ub - ua) * f, v = va + (vb - va) * f; K.seg(u, yk, v, u, SY + 0.02, v); }
        }
        K.col(AC.detail, 0.8);
        for (let i = 0; i < 2; i++) {
            const [ua, va] = ke[i], [ub, vb] = ke[i + 1], L = Math.hypot(ub - ua, vb - va);
            K.seg(ua, yk + 0.25, va, ub, yk + 0.25, vb);
            for (let d = 0; d <= L; d += 0.3) { const f = d / L, u = ua + (ub - ua) * f, v = va + (vb - va) * f; K.seg(u, yk, v, u, yk + 0.25, v); }
        }
        const [ku, kv] = loc(...DC_KE_LIGHT);
        K.coarse().col(AC.line).seg(ku, yk, kv, ku, yk + 0.95, kv).ell(ku, yk + 0.95, kv, 0.12, 0.12, 8);
        K.fine().col(AC.warm).ell(ku, yk + 1.05, kv, 0.08, 0.08, 8);
    }


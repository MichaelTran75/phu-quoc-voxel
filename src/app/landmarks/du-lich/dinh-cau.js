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
        //  Mặt ghềnh: lưới góc × cao có vách gãy bậc theo lớp trầm tích.
        const NA = 40, NL = 9, jag = (i, j) => { const q = Math.sin(i * 12.99 + j * 78.23) * 43758.5; return q - Math.floor(q); };
        const RK = Array.from({ length: NL + 1 }, (_, j) => Array.from({ length: NA }, (_, i) => {
            const a = i / NA * Math.PI * 2, f = j / NL, y = SY - 0.1 + (TOP - SY + 0.1) * f, R = (j === NL ? 1.27 : Rat(Math.max(SY + 0.04, y))) * (1 + (j === NL ? 0 : 0.07 * (jag(i, j) - 0.5) + 0.05 * (j % 2 ? -1 : 1)));
            return [RC + Math.cos(a) * rr(a, R), y, Math.sin(a) * rr(a, R)];
        }));
        K.coarse().col(AC.line).fill(0x7c6a54);
        const ctr = [RC, SY + 0.4, 0];
        for (let j = 0; j < NL; j++) for (let i = 0; i < NA; i++) { const k = (i + 1) % NA; K.fill(j % 2 ? 0x7c6a54 : 0x8b775e).face([RK[j][i], RK[j][k], RK[j + 1][k]], ctr, 0).face([RK[j][i], RK[j + 1][k], RK[j + 1][i]], ctr, 0); }
        K.fill(0x9a8a70).face(RK[NL], null, 0).poly(RK[NL], true).cast(RK[NL].concat(RK[2]));
        K.fine().col(AC.line, 0.75); for (const j of [2, 4, 6, 8]) K.poly(RK[j], true);
        K.micro().col(AC.detail, 0.6);
        for (let j = 0; j < NL; j++) for (let i = 0; i < NA; i++) if (jag(i, j + 40) > 0.45) K.seg(...RK[j][i], ...RK[j + 1][i]);
        for (const [u, v, r] of [[2.9, 1.1, 0.34], [2.55, 2.0, 0.28], [3.15, 0.1, 0.3], [1.6, 2.35, 0.24], [2.3, -2.2, 0.3], [0.9, 2.55, 0.2], [3.3, 0.75, 0.18]])
            if (isSea(u, v)) K.fine().col(AC.line, 0.85).fill(0x7c6a54).rock(u, SY - 0.06, v, r, r * 1.25, u * 3 + v);
        //  Cây trên đỉnh ghềnh: cây lớn tán rộng phía bờ, phi lao bên hông miếu.
        K.coarse().tree(-0.05, TOP, 0.85, 1.35, 0.62);
        K.col(AC.trunk).skin(0.35, -0.9, [[0.04, TOP], [0.015, TOP + 1.45]], 5).seg(0.35, TOP, -0.9, 0.35, TOP + 1.45, -0.9);
        for (let k = 0; k < 5; k++) {                                           // phi lao: năm tầng tán nón rủ
            const y = TOP + 0.38 + k * 0.23, r = 0.3 - k * 0.045;
            K.coarse().col(AC.leaf).turn(0.35, -0.9, [[r, y], [r * 0.55, y + 0.16], [0, y + 0.38]], 9, { rings: [0] });
            K.micro(); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + k; K.seg(0.35 + Math.cos(a) * r * 1.08, y - 0.04, -0.9 + Math.sin(a) * r * 1.08, 0.35 + Math.cos(a) * r * 0.5, y + 0.17, -0.9 + Math.sin(a) * r * 0.5); }
        }
        //  29 bậc đá từ bờ lên đỉnh ghềnh: hai thành bậc, lan can đỏ, trụ mỗi 4 bậc.
        const u0 = RC - 1.2, u1 = -2.5, g1 = Math.max(K.gy(u1, -0.3), K.gy(u1, 0.3), SY + 0.1) + 0.02, N = 29;
        K.coarse().col(AC.detail).fill(FC.stone).stairs(u0, TOP, u1, g1, -0.32, 0.32, N);
        for (const v of [-0.34, 0.34]) {                                        // lan can đỏ, trụ trắng
            const at = i => [u0 + (u1 - u0) * i / 7, TOP + (g1 - TOP) * i / 7, v];
            K.coarse().col(AC.red).rail(Array.from({ length: 8 }, (_, i) => at(i)), 0.3, 0.07);
            K.fine().col(AC.detail).fill(FC.marble); for (let i = 0; i <= 7; i++) { const [u, y] = at(i); K.box(u, v, 0.05, 0.05, y - 0.03, 0.37); }
        }
        //  Cổng "DINH – CẬU" ở chân bậc: hai cột đỏ, bảng hiệu ngang, mái nhỏ.
        for (const v of [-0.42, 0.42]) { K.coarse().col(AC.red).box(u1 - 0.05, v, 0.09, 0.09, g1, 0.72); K.fine().cornice(u1 - 0.05, v, 0.09, 0.09, g1, 0.02, 0.06).cornice(u1 - 0.05, v, 0.09, 0.09, g1 + 0.64, 0.015, 0.03); }
        K.coarse().box(u1 - 0.05, 0, 0.06, 0.78, g1 + 0.63, 0.08);
        for (const s of [0, 2]) K.fine().col(AC.warm).sign(K.on(u1 - 0.05, 0, s, 0.03), -0.36, 0.36, g1 + 0.46, g1 + 0.64, FC.red, 0.012, 'DINH CẬU');
        for (const v of [-0.3, 0.3]) K.fine().col(AC.warm).fill(FC.red).turn(u1 - 0.05, v, [[0.02, g1 + 0.3], [0.05, g1 + 0.35], [0.05, g1 + 0.39], [0.02, g1 + 0.44]], 8, { rings: [0, 1, 2, 3], ribs: 4 });
        across(() => K.coarse().col(AC.roof).curvedRoof(0, -(u1 - 0.05), 1.05, 0.34, g1 + 0.72, 0.16, 0.08));
        //  Miếu nhỏ màu vàng ở chân ghềnh.
        const mu = u1 + 0.55, mv = 0.95;
        if (!isSea(mu, mv)) {
            const g = K.gy(mu, mv);
            K.coarse().col(AC.warm).box(mu, mv, 0.32, 0.32, g, 0.32); K.fine().pane(K.on(mu, mv, 2, 0.16), 0, g, 0.16, 0.24, { arch: true, door: true, mul: [1, 1], fill: 0x5a2a22 }).coarse().col(AC.roof).curvedRoof(mu, mv, 0.5, 0.5, g + 0.32, 0.14, 0.08).curvedRoof(mu, mv, 0.3, 0.3, g + 0.48, 0.14, 0.06);
            K.fine().seg(mu, g + 0.62, mv, mu, g + 0.72, mv);
        }
        //  Miếu mái bằng nhìn ra biển: tường trong, hiên bốn cột đỏ (hai cột giữa có
        //  rồng quấn), bảng "DINH CẬU", tấm mái có diềm cam & dải trắng.
        const tu = RC - 0.1;
        K.coarse().col(AC.line).fill(FC.stone).box(tu, 0, 1.06, 1.3, TOP - 0.02, 0.06);
        K.col(AC.warm).box(tu - 0.05, 0, 0.75, 1.1, TOP + 0.04, 0.51);
        const PM = K.on(tu - 0.05, 0, 0, 0.375);
        for (const v of [-0.33, 0, 0.33]) K.fine().col(AC.red).pane(PM, v, TOP + 0.04, v ? 0.2 : 0.28, 0.36, { arch: 0.6, door: true, mul: [2, 3], fill: 0x5a2a22 });
        K.col(AC.detail).openings(tu - 0.05, 0, 0.75, 1.1, TOP + 0.04, 0.5, { sides: [1, 3], step: 0.34, mul: [3, 2] });
        for (const v of [-0.5, -0.17, 0.17, 0.5]) K.coarse().col(AC.red).pillar(tu + 0.42, v, 0.034, TOP + 0.04, 0.51);
        K.coarse().col(AC.warm);
        for (const v of [-0.17, 0.17]) K.curve(t => { const a = t * Math.PI * 7; return [tu + 0.42 + Math.cos(a) * 0.045, TOP + 0.1 + t * 0.4, v + Math.sin(a) * 0.045]; }, 32);
        K.coarse().col(AC.roof).box(tu, 0, 1.0, 1.25, TOP + 0.55, 0.1);
        K.fine().col(AC.detail).cornice(tu, 0, 1.0, 1.25, TOP + 0.61, 0.03, 0.035).col(AC.warm).sign(K.on(tu, 0, 0, 0.5), -0.22, 0.22, TOP + 0.5, TOP + 0.64, FC.red, 0.035, 'DINH CẬU');
        K.col(AC.detail).rail([[tu - 0.48, TOP + 0.64, -0.6], [tu + 0.48, TOP + 0.64, -0.6], [tu + 0.48, TOP + 0.64, 0.6], [tu - 0.48, TOP + 0.64, 0.6]], 0.08, 0.05);
        //  Trên nóc: tháp lục giác ba tầng có ngọc, đôi rồng xanh chầu, cá hoá long ở góc.
        const yr = TOP + 0.65, ru = tu - 0.05;
        for (let k = 0; k < 3; k++) {
            const y = yr + k * 0.13, r = 0.13 - 0.025 * k;
            K.coarse().col(AC.warm).prism(ru, 0, r, y, 0.1, 6, 0.5).col(AC.roof).ngonRoof(ru, 0, r + 0.055, r * 0.6, y + 0.09, 0.05, 6, 0.5, 0.015);
        }
        K.col(AC.green).turn(ru, 0, [[0.02, yr + 0.39], [0.055, yr + 0.45], [0.05, yr + 0.49], [0, yr + 0.53]], 8, { rings: [1], ribs: 4 });
        for (const sv of [-1, 1]) {
            K.coarse().col(AC.green).dragon(ru, yr + 0.03, sv * 0.58, 0, -sv, 0.38, 0.07);
            K.fine().curve(t => [tu + 0.45, yr + 0.26 * t, sv * (0.58 + 0.05 * Math.sin(t * Math.PI))], 5)
                .poly([[tu + 0.45, yr + 0.34, sv * 0.52], [tu + 0.45, yr + 0.26, sv * 0.58], [tu + 0.45, yr + 0.34, sv * 0.64]]);
        }
        //  Nhà sàn trắng của hải đăng phía biển: cột chôn trong đá, sàn có lan can,
        //  chòi mái đỏ trên sàn; tháp sọc xanh trắng đứng ở góc sau.
        const deck = SY + 1.2, U0 = 1.25, U1 = 2.45, V0 = -1.75, V1 = -0.6;
        K.coarse().col(AC.detail).fill(FC.marble);
        for (const u of [U0, (U0 + U1) / 2, U1]) for (const v of [V0, (V0 + V1) / 2, V1]) K.box(u, v, 0.06, 0.06, SY - 0.15, deck - SY + 0.1);
        K.box((U0 + U1) / 2, (V0 + V1) / 2, U1 - U0 + 0.08, V1 - V0 + 0.08, deck - 0.08, 0.08);
        K.fine(); for (const v of [V0, V1]) K.seg(U0, SY + 0.2, v, U1, deck - 0.1, v).seg(U1, SY + 0.2, v, U0, deck - 0.1, v);
        K.rail([[U0, deck, V0], [U1, deck, V0], [U1, deck, V1], [U0, deck, V1]], 0.22, 0.07);
        K.coarse().col(AC.line).box(1.55, -0.85, 0.32, 0.32, deck, 0.3).fine().openings(1.55, -0.85, 0.32, 0.32, deck, 0.3, { step: 0.3, mul: [2, 2] }).coarse().col(AC.roof).curvedRoof(1.55, -0.85, 0.5, 0.5, deck + 0.3, 0.14, 0.08);
        const [lu, ly, lv] = lightTower(K, 2.12, -1.35, deck, 2.2, { round: true, bands: AC.blue });
        const NR = 12, P = linePool(NR, () => rgba(AC.warm, 0));
        for (let i = 0; i < NR; i++) {
            const a = i / NR * Math.PI * 2, r0 = 0.24, r1 = i % 2 ? 0.75 : 1.15;
            P.arr.set([K.wx(lu + Math.cos(a) * r0, lv + Math.sin(a) * r0), K.wy(ly), K.wz(lu + Math.cos(a) * r0, lv + Math.sin(a) * r0),
                K.wx(lu + Math.cos(a) * r1, lv + Math.sin(a) * r1), K.wy(ly), K.wz(lu + Math.cos(a) * r1, lv + Math.sin(a) * r1)], i * 6);
        }
        P.moved();
        A.group.add(P.mesh);
        A.upd.push(tt => {
            //  Ba chớp 0,5 s, cách nhau 1,5 s, rồi tối tới hết chu kỳ 9 s.
            const ph = tt % 9, k = ph < 4 && ph % 1.5 < 0.5 ? Math.sin(ph % 1.5 / 0.5 * Math.PI) : 0;
            for (let i = 0; i < NR; i++) P.col[i * 4 + 3] = Math.round(255 * k * (i % 2 ? 0.7 : 1));
            P.tinted();
        });
        //  Dinh Bà Thủy Long Thánh Mẫu trên bờ, đúng vị trí OSM, quay mặt về cổng;
        //  khoảng sân giãn ×1,7 cho khớp cỡ ký hiệu. Khung `face`: x chạy dọc mặt
        //  tiền, mặt trước ở phía −z. Mái ngói men xanh như ảnh.
        const [bu, bv] = loc(...DC_BA), [gu0, gv0] = loc(...DC_BA_GATE), fa = Math.atan2(gv0 - bv, gu0 - bu);
        const face = (u, v, fn) => { const x = K.wx(u, v), z = K.wz(u, v); K.frame(x, 0, z, yaw + fa + Math.PI / 2); fn(); home(); };
        face(bu, bv, () => {
            const g = Math.max(K.gy(-0.5, 0), K.gy(0.5, 0), K.gy(0, 0));
            K.coarse().col(AC.line).fill(FC.stone).box(0, 0, 1.4, 1.0, g - 0.02, 0.06).col(AC.warm).box(0, 0, 1.1, 0.8, g, 0.5);
            for (const d of [-0.33, 0, 0.33]) K.fine().col(AC.red).pane(K.on(0, 0, 3, 0.4), d, g + 0.04, 0.26, 0.38, { door: true, mul: [4, 3], fill: 0x5a2a22 });
            for (const d of [-0.6, -0.2, 0.2, 0.6]) K.coarse().col(AC.red).pillar(d, -0.48, 0.03, g + 0.03, 0.49);
            K.col(AC.green).curvedRoof(0, 0, 1.7, 1.25, g + 0.5, 0.28, 0.15).curvedRoof(0, 0, 1.1, 0.7, g + 0.82, 0.26, 0.12);
        });
        //  Cổng tam quan: gian giữa ba tầng mái, hai gian bên một tầng, rồng trên nóc,
        //  bảng hiệu đỏ, đôi sư tử đá trước cổng, tường lan can hai bên.
        face(bu + (gu0 - bu) * 1.7, bv + (gv0 - bv) * 1.7, () => {
            const g = K.gy(0, 0);
            K.coarse().col(AC.red);
            for (const d of [-0.72, -0.3, 0.3, 0.72]) K.pillar(d, 0, 0.042, g, Math.abs(d) < 0.5 ? 0.78 : 0.55);
            K.box(0, 0, 0.64, 0.07, g + 0.7, 0.08).box(-0.51, 0, 0.4, 0.06, g + 0.48, 0.07).box(0.51, 0, 0.4, 0.06, g + 0.48, 0.07);
            K.col(AC.green).curvedRoof(0, 0, 0.95, 0.45, g + 0.78, 0.16, 0.09).curvedRoof(0, 0, 0.7, 0.36, g + 0.98, 0.15, 0.08).curvedRoof(0, 0, 0.45, 0.26, g + 1.16, 0.14, 0.07)
                .curvedRoof(-0.51, 0, 0.55, 0.4, g + 0.55, 0.13, 0.07).curvedRoof(0.51, 0, 0.55, 0.4, g + 0.55, 0.13, 0.07);
            K.fine().col(AC.warm);
            for (const sx of [-1, 1]) K.curve(t => [sx * (0.2 - 0.15 * t), g + 1.32 + 0.05 * Math.sin(t * Math.PI * 2), 0], 6);
            K.vring(0, g + 1.34, 0, 0.035, 6);
            K.col(AC.warm).sign(K.on(0, 0, 3, 0.035), -0.27, 0.27, g + 0.57, g + 0.71, FC.red, 0.02, 'DINH BÀ');
            K.col(AC.detail, 0.85);
            for (const sx of [-1, 1]) {
                const x = sx * 0.45;
                K.fill(FC.marble).box(x, -0.4, 0.14, 0.16, g, 0.08).turn(x, -0.38, [[0.06, g + 0.08], [0.065, g + 0.14], [0.045, g + 0.2], [0, g + 0.22]], 8, { rings: [], ribs: 4 }).turn(x, -0.43, [[0.02, g + 0.17], [0.05, g + 0.21], [0.045, g + 0.26], [0, g + 0.29]], 8, { rings: [1], ribs: 4 });   // sư tử đá
                K.col(AC.warm).box(sx * 1.15, 0, 0.7, 0.05, g, 0.12).rail([[sx * 0.8, g + 0.12, 0], [sx * 1.15, g + 0.12, 0], [sx * 1.5, g + 0.12, 0]], 0.18, 0.05).col(AC.detail);
            }
        });
        //  Kè chắn sóng đá hộc: đường viền thật + vạch đá, lan can mép bắc, đèn đầu kè.
        const ke = DC_KE.map(p => loc(...p)), yk = SY + 0.28;
        const kh = ke.length / 2, kt = [];                                       // mặt kè: dải tứ giác nối mép bắc với mép nam
        for (let i = 0; i < kh; i++) kt.push([ke[i], ke[ke.length - 1 - i]]);
        K.coarse().col(AC.line).fill(FC.stone);
        for (let i = 1; i < kt.length; i++) { const [a, b] = kt[i - 1], [c, d] = kt[i]; K.face([[a[0], yk, a[1]], [c[0], yk, c[1]], [d[0], yk, d[1]], [b[0], yk, b[1]]], null, 0); }
        for (let i = 0; i < ke.length; i++) { const a = ke[i], b = ke[(i + 1) % ke.length]; K.face([[a[0], SY - 0.2, a[1]], [b[0], SY - 0.2, b[1]], [b[0], yk, b[1]], [a[0], yk, a[1]]], [(ke[0][0] + ke[4][0]) / 2, yk, (ke[0][1] + ke[4][1]) / 2]); }
        K.poly(ke.map(([u, v]) => [u, yk, v]), true).cast(ke.map(([u, v]) => [u, yk, v]));
        for (let i = 0; i < ke.length - 1; i++) {                                // đá hộc đổ dọc chân kè
            const [ua, va] = ke[i], [ub, vb] = ke[i + 1], L = Math.hypot(ub - ua, vb - va), nx = (vb - va) / L, nz = -(ub - ua) / L;
            for (let d = 0.2, k = 0; d < L; d += 0.32, k++) for (const sd of [1, -1]) {
                const f = d / L, u = ua + (ub - ua) * f + nx * sd * 0.16, v = va + (vb - va) * f + nz * sd * 0.16;
                if (isSea(u, v)) K.fine().col(AC.detail, 0.65).fill(FC.stone).rock(u, SY - 0.05, v, 0.14 + 0.05 * (k % 3), 0.2 + 0.05 * (k % 2), k + i * 7 + sd);
            }
        }
        K.col(AC.detail, 0.8);
        for (let i = 0; i < 2; i++) {
            const [ua, va] = ke[i], [ub, vb] = ke[i + 1], L = Math.hypot(ub - ua, vb - va);
            const np = Math.max(1, Math.round(L / 0.6));
            K.rail(Array.from({ length: np + 1 }, (_, k) => [ua + (ub - ua) * k / np, yk, va + (vb - va) * k / np]), 0.22, 0.1);
        }
        const [ku, kv] = loc(...DC_KE_LIGHT);
        K.coarse().col(AC.red).turn(ku, kv, [[0.11, yk], [0.08, yk + 0.85], [0.13, yk + 0.88], [0.13, yk + 0.93], [0, yk + 0.93]], 10, { rings: [0, 2, 3], ribs: 3 });
        K.fine().col(AC.warm).fill(0xffd98a).turn(ku, kv, [[0.06, yk + 0.93], [0.06, yk + 1.05], [0, yk + 1.13]], 8, { rings: [1], ribs: 4 });
    }


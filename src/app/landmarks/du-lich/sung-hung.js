    /*  CHÙA SÙNG HƯNG (Sùng Hưng Cổ Tự) — Dương Đông, cách Dinh Cậu vài trăm mét.
        Hình thành cuối thế kỷ XIX khi dân gộp hai chùa nhỏ Hưng Nhân và Sùng Nghĩa;
        trùng tu 1924, đại trùng tu 1960. Theo ảnh (Wikimedia Commons, 2006–2013):
          · cổng tam quan vàng bốn cột: gian giữa hai tầng mái ngói cong, đôi rồng
            chầu ngọc trên nóc; hai gian bên một tầng mái; bảng đỏ "SÙNG HƯNG CỔ TỰ",
            câu đối đỏ trên cột; cửa sắt thấp giữa các cột; tường rào hai bên;
          · giữa sân: tượng Quan Âm trắng đứng trên đài sen trong bồn tròn có rào,
            che dù xanh trên cột; lư hương phía trước; hai chậu cau kiểng; đôi tháp
            đèn đá trắng;
          · chánh điện hàng cột xanh, mái ngói; trên mái là lầu bát giác ba tầng mái
            xanh; dãy nhà hai bên sân mái ngói đỏ.
        Trục cổng → chánh điện theo OSM, giãn ×2,2 quanh cổng; cả khuôn viên lùi
        khỏi lòng đường nếu cổng cỡ ký hiệu chạm đường (clearSite). */
    const SH = { gate: [103.95970, 10.21490], hall: [103.95987, 10.21454] };
    function sungHung(K) {
        const gp = lonLatToPx(...SH.gate), hp = lonLatToPx(...SH.hall);
        const yaw = Math.atan2(gp[1] - hp[1], gp[0] - hp[0]);
        const hu = -Math.max(2.4, Math.hypot(gp[0] - hp[0], gp[1] - hp[1]) * 2.2);
        const o = clearSite({ px: gp[0], py: gp[1] }, yaw, [[0.15, 0], [0.15, -1.0], [0.15, 1.0], [0, -2.1], [0, 2.1], [hu - 0.8, -1.35], [hu - 0.8, 1.35], [hu + 0.85, 0], [-0.6, -1.7], [-0.6, 1.7], [hu + 0.4, -1.7], [hu + 0.4, 1.7]], 3);
        const okAt = (u, v) => { const [x, y] = localPx(o, yaw, u, v); return isLand(x, y); };
        const home = () => K.frame(o.px - CX, 0, o.py - CZ, yaw);
        const across = fn => { K.frame(o.px - CX, 0, o.py - CZ, yaw + Math.PI / 2); fn(); home(); };
        const roofX = (u, v, w, d, y, h, lift) => across(() => K.curvedRoof(v, -u, w, d, y, h, lift));
        home();
        const gG = Math.max(K.gy(0, -1), K.gy(0, 1), K.gy(0, 0), K.gy(-1, 0));
        const yP = Math.max(gG, K.gy(hu * 0.5, 0)) + 0.02;

        //  Cổng tam quan: cột gian giữa cao 1,05, cột biên 0,75; mỗi cột có đế, gờ đấu.
        K.coarse().col(AC.warm);
        for (const [v, w, h] of [[-0.4, 0.14, 1.05], [0.4, 0.14, 1.05], [-0.98, 0.12, 0.75], [0.98, 0.12, 0.75]]) {
            K.box(0, v, w, w, gG, h);
            K.fine().cornice(0, v, w, w, gG, 0.02, 0.07).cornice(0, v, w, w, gG + h - 0.08, 0.018, 0.035).coarse();
            K.keep(() => { K.fine().col(AC.red).sign(K.on(0, v, 0, w / 2), -w * 0.3, w * 0.3, gG + 0.14, gG + h * 0.62, FC.red, 0.008); });   // câu đối
        }
        K.box(0, 0, 0.12, 0.66, gG + 0.94, 0.11); K.box(0, -0.69, 0.1, 0.44, gG + 0.66, 0.09); K.box(0, 0.69, 0.1, 0.44, gG + 0.66, 0.09);   // đà ngang
        K.col(AC.roof).fill(FC.tile);
        roofX(0, 0, 1.15, 0.6, gG + 1.05, 0.18, 0.1);
        K.col(AC.warm).box(0, 0, 0.3, 0.7, gG + 1.2, 0.18);                    // cổ diêm giữa hai tầng mái
        K.fine().openings(0, 0, 0.3, 0.7, gG + 1.23, 0.12, { sides: [0, 2], step: 0.12, ww: 0.07, hh: 0.07, sill: 0.03, mul: [3, 1], fill: FC.red }).coarse();
        K.col(AC.roof).fill(FC.tile);
        roofX(0, 0, 0.95, 0.5, gG + 1.38, 0.2, 0.1);
        roofX(0, -0.69, 0.72, 0.52, gG + 0.75, 0.15, 0.08); roofX(0, 0.69, 0.72, 0.52, gG + 0.75, 0.15, 0.08);
        K.fine().col(AC.warm).sign(K.on(0, 0, 0, 0.07), -0.32, 0.32, gG + 0.76, gG + 0.93, FC.red, 0.02, 'SÙNG HƯNG CỔ TỰ');        // bảng hiệu
        K.coarse().col(AC.green);                                                // đôi rồng chầu ngọc
        for (const sv of [-1, 1]) K.dragon(0, gG + 1.62, sv * 0.4, 0, -sv, 0.28, 0.045);
        K.col(AC.warm).turn(0, 0, [[0.01, gG + 1.62], [0.045, gG + 1.68], [0.045, gG + 1.72], [0, gG + 1.79]], 8, { rings: [1], ribs: 4 });
        for (const [v0, v1] of [[-0.33, 0.33], [-0.91, -0.47], [0.47, 0.91]]) K.col(AC.detail, 0.8).rail([[0, gG + 0.02, v0], [0, gG + 0.02, (v0 + v1) / 2], [0, gG + 0.02, v1]], 0.4, 0.045);   // cửa sắt thấp
        //  Tường rào hai bên cổng.
        for (const sv of [-1, 1]) {
            const v0 = sv * 1.05, v1 = sv * 2.1;
            if (!okAt(0, v1)) continue;
            const wall = (ua, va, ub, vb, y, h) => {                             // tường rào: bệ đặc, song hoa, mũ tường
                const L = Math.hypot(ub - ua, vb - va), ax = Math.abs(ub - ua) > Math.abs(vb - va);
                K.coarse().col(AC.warm).box((ua + ub) / 2, (va + vb) / 2, ax ? L : 0.07, ax ? 0.07 : L, y, h * 0.45);
                K.col(AC.warm, 0.9).rail(Array.from({ length: Math.max(2, Math.round(L / 0.5)) + 1 }, (_, i, a) => { const t = i / Math.max(2, Math.round(L / 0.5)); return [ua + (ub - ua) * t, y + h * 0.45, va + (vb - va) * t]; }), h * 0.5, 0.06);
            };
            wall(0, v0, 0, v1, gG, 0.38); wall(0, v1, hu - 0.4, v1, yP - 0.02, 0.36);
        }
        //  Sân lát gạch: mặt sân đặc, mạch gạch.
        K.fine().col(AC.detail, 0.5).fill(FC.stone).slab(hu + 0.9, -2.0, -0.15, 2.0, yP);
        K.micro().col(AC.detail, 0.28);
        for (let u = hu + 1.05; u < -0.2; u += 0.16) K.seg(u, yP, -2, u, yP, 2);
        for (let v = -1.84; v < 2; v += 0.16) K.seg(hu + 0.9, yP, v, -0.15, yP, v);

        //  Tượng Quan Âm trên đài sen, bồn tròn rào thấp, dù xanh che trên cột.
        const qu = hu * 0.48;
        K.coarse().col(AC.detail).turn(qu, 0, [[0.5, yP], [0.5, yP + 0.1], [0.46, yP + 0.12], [0, yP + 0.12]], 24, { rings: [0, 1, 2] });
        K.col(AC.detail, 0.85).rail(Array.from({ length: 17 }, (_, i) => { const a = i / 16 * Math.PI * 2; return [qu + Math.cos(a) * 0.47, yP + 0.12, Math.sin(a) * 0.47]; }), 0.15, 0.06);
        K.fine().col(AC.roof).lotus(qu, 0, yP + 0.12, 0.17, 0.12);
        K.coarse().col(AC.detail).fill(FC.marble).statue(qu, 0, yP + 0.25, 0.92, { halo: 0.1 });
        const pu = qu - 0.22, yu = yP + 1.5;                                    // dù xanh: tám múi, diềm rủ, cột lệch
        K.col(AC.detail).turn(pu, 0, [[0.022, yP + 0.12], [0.016, yu + 0.2]], 6, { rings: [], ribs: 3 });
        K.col(AC.green).ngonRoof(pu, 0, 0.55, 0.02, yu, 0.2, 8, 0, 0);
        K.fine().col(AC.green, 0.9);
        for (let i = 0; i < 8; i++) {
            const e = k => { const a = k / 8 * Math.PI * 2; return [pu + Math.cos(a) * 0.55, Math.sin(a) * 0.55]; }, [ax, az] = e(i), [bx, bz] = e(i + 1);
            K.plate([[ax, yu, az], [bx, yu, bz], [bx, yu - 0.06, bz], [(ax + bx) / 2, yu - 0.1, (az + bz) / 2], [ax, yu - 0.06, az]], [pu, yu, 0]);
        }
        //  Lư hương ba chân trước bồn, hai quai.
        K.coarse().col(AC.warm).turn(qu + 0.8, 0, [[0.05, yP + 0.09], [0.12, yP + 0.16], [0.13, yP + 0.25], [0.1, yP + 0.29], [0.125, yP + 0.31], [0, yP + 0.31]], 12, { rings: [1, 2, 4] });
        K.fine();
        for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; K.skin(qu + 0.8 + Math.cos(a) * 0.08, Math.sin(a) * 0.08, [[0.022, yP], [0.03, yP + 0.13]], 5).seg(qu + 0.8 + Math.cos(a) * 0.1, yP, Math.sin(a) * 0.1, qu + 0.8 + Math.cos(a) * 0.09, yP + 0.13, Math.sin(a) * 0.09); }
        for (const s of [-1, 1]) K.curve(t => [qu + 0.8, yP + 0.24 + 0.13 * t, s * (0.13 + 0.05 * Math.sin(t * Math.PI))], 5);
        //  Đôi tháp đèn đá trắng, hai chậu cau kiểng.
        for (const sv of [-1, 1]) {
            const v = sv * 0.78;
            K.coarse().col(AC.detail).fill(FC.marble).box(qu + 0.15, v, 0.22, 0.22, yP, 0.07);
            K.prism(qu + 0.15, v, 0.06, yP + 0.07, 0.22, 6, 0.52).ngonRoof(qu + 0.15, v, 0.12, 0.07, yP + 0.29, 0.04, 6, 0.52, 0);
            K.prism(qu + 0.15, v, 0.075, yP + 0.33, 0.12, 6, 0.52); K.fine();
            for (let i = 0; i < 6; i++) { const a = 0.52 + (i + 0.5) / 6 * Math.PI * 2; K.keep(() => K.col(AC.warm).fill(FC.warm).plate([[-0.025, 0.36], [0.025, 0.36], [0.025, 0.42], [-0.025, 0.42]].map(([w, y]) => [qu + 0.15 + Math.cos(a) * 0.069 - Math.sin(a) * w, yP + y, v + Math.sin(a) * 0.069 + Math.cos(a) * w]), [qu + 0.15, yP + 0.4, v])); }
            K.coarse().ngonRoof(qu + 0.15, v, 0.16, 0.02, yP + 0.45, 0.1, 6, 0.52, 0.02).turn(qu + 0.15, v, [[0.025, yP + 0.55], [0.03, yP + 0.59], [0, yP + 0.66]], 6, { rings: [1] });
            const cu = qu + 0.75, cv = sv * 1.2;
            K.col(AC.trunk).fill(FC.tile).turn(cu, cv, [[0.1, yP], [0.15, yP + 0.15], [0.165, yP + 0.18], [0, yP + 0.18]], 12, { rings: [0, 2] });
            K.palm(cu, yP + 0.18, cv, 0.75, 0.15, sv);
        }

        //  Chánh điện: nền cao, hàng cột xanh, mái ngói; lầu bát giác ba tầng trên mái.
        const yH = Math.max(yP, K.gy(hu, -1.2), K.gy(hu, 1.2), K.gy(hu - 0.7, 0)) + 0.12;
        K.coarse().col(AC.line).fill(FC.stone).box(hu + 0.025, 0, 1.65, 2.7, yP - 0.02, yH - yP + 0.02);
        K.col(AC.warm).box(hu - 0.15, 0, 1.2, 2.4, yH, 0.75);
        for (let i = 0; i < 6; i++) { const v = -1.1 + i * 0.44; K.coarse().col(AC.blue).pillar(hu + 0.72, v, 0.045, yH, 0.75); K.fine().col(AC.warm, 0.95).curve(t => [hu + 0.72 + 0.055 * Math.cos(t * 18), yH + 0.09 + t * 0.56, v + 0.055 * Math.sin(t * 18)], 22); }
        K.fine().col(AC.detail).fill(FC.stone).stairs(hu + 0.85, yH, hu + 1.2, yP, -0.5, 0.5, 4);
        const PH = K.on(hu - 0.15, 0, 0, 0.6);
        K.col(AC.red);
        for (const v of [-0.66, 0, 0.66]) K.pane(PH, v, yH, 0.4, 0.52, { door: true, mul: [4, 3], fill: 0x5a2a22 });
        K.col(AC.warm).sign(PH, -0.36, 0.36, yH + 0.57, yH + 0.69, FC.red);
        K.col(AC.detail).openings(hu - 0.15, 0, 1.2, 2.4, yH, 0.75, { sides: [1, 3], step: 0.36, mul: [3, 1] });
        K.coarse().col(AC.roof);
        K.fill(FC.tile); roofX(hu - 0.1, 0, 3.0, 2.0, yH + 0.75, 0.42, 0.2);
        for (const sv of [-1, 1]) K.coarse().col(AC.green).dragon(hu - 0.1, yH + 1.22, sv * 0.78, 0, -sv, 0.26, 0.05);
        const lu = hu + 0.05, ly = yH + 1.05;
        for (let k = 0; k < 3; k++) {
            const y = ly + k * 0.36, r = 0.36 - k * 0.07, h = 0.24;
            const a8 = Math.PI / 8;
            K.coarse().col(AC.warm).prism(lu, 0, r, y - 0.1, h + 0.1, 8, a8); K.fine().col(AC.detail);
            for (let i = 0; i < 8; i++) {                                         // cửa tròn chữ thọ mỗi mặt
                const a = i / 8 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), d = r * Math.cos(a8) + 0.006, q = r * 0.2;
                K.keep(() => K.fill(FC.dark).plate(Array.from({ length: 10 }, (_, j) => { const b = j / 10 * Math.PI * 2; return [lu + c * d - s * q * Math.cos(b), y + h * 0.52 + q * Math.sin(b), s * d + c * q * Math.cos(b)]; }), [lu, y, 0]));
            }
            K.coarse().col(AC.green).ngonRoof(lu, 0, r + 0.17, r * 0.72, y + h, 0.13, 8, a8, 0.05);
        }
        K.keep(() => K.coarse().col(AC.warm).turn(lu, 0, [[0.2, ly + 1.08], [0.06, ly + 1.12], [0.03, ly + 1.16], [0.055, ly + 1.21], [0.02, ly + 1.28], [0, ly + 1.38]], 8, { rings: [1, 3] }));

        //  Dãy nhà hai bên sân: mái ngói đỏ hai mái, nóc chạy dọc sân.
        for (const sv of [-1, 1]) {
            const v = sv * 1.65, uc = (hu + 0.4 - 0.5) / 2, Ln = -0.5 - (hu + 0.4);
            if (!okAt(uc, v)) continue;
            const y = Math.max(yP, K.gy(uc, v));
            K.coarse().col(AC.warm).box(uc, v, Ln, 0.7, y, 0.42).col(AC.roof).fill(FC.tile).gable(uc, v, Ln, 0.7, y + 0.42, 0.28, 0.1);
            const PS = K.on(uc, v, sv > 0 ? 3 : 1, 0.35), nd = Math.max(2, Math.round(Ln / 0.42));
            K.fine().col(AC.detail);
            for (let k = 0; k < nd; k++) K.pane(PS, -Ln / 2 + (k + 0.5) * Ln / nd, k % 2 ? y + 0.12 : y, k % 2 ? 0.16 : 0.2, k % 2 ? 0.2 : 0.32, { door: k % 2 === 0, mul: k % 2 ? [3, 1] : [2, 3], fill: k % 2 ? FC.dark : FC.wood });
        }
        //  Cây: dừa sau tường, cây sứ trong sân.
        K.coarse();
        for (const [u, v, h] of [[-0.4, -2.4, 1.6], [hu + 0.2, 2.3, 1.8], [hu - 0.9, -1.9, 1.7], [-1.2, 2.4, 1.4]]) if (okAt(u, v)) K.palm(u, K.gy(u, v), v, h, 0.2, u + v);
        for (const [u, v] of [[-0.9, -1.15], [hu + 1.3, 1.15]]) if (okAt(u, v)) K.tree(u, yP, v, 0.9, 0.32);
    }


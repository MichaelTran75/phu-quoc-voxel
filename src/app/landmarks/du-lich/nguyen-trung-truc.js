    /*  ĐỀN THỜ NGUYỄN TRUNG TRỰC — mũi Gành Dầu, bắc đảo. Xây năm 1993, bố cục chữ
        tam: chánh điện giữa, đông lang và tây lang hai bên; di tích cấp tỉnh từ
        8/8/2011. Theo ảnh (Wikimedia Commons, 2005 và 2015):
          · chánh điện tường hồng, mái ngói đỏ hai tầng: tầng dưới mái bốn mái, tầng
            trên là lầu nhỏ mái bốn mái, nóc có đôi rồng chầu ngọc;
          · hai dãy lang thấp hai bên, hiên cuốn vòm;
          · lối đi lát xi măng thẳng từ cổng tới điện, hai bên là chậu kiểng đặt trên
            gốc cây cưa ngang; cột cờ trước sân; đôi hạc đứng chầu trước điện;
          · dừa cao quanh khuôn viên.
        Trục cổng → điện theo OSM, giãn ×2 quanh cổng; cả khuôn viên lùi khỏi lòng
        đường nếu cổng cỡ ký hiệu chạm đường (clearSite). */
    const NTT = { gate: [103.84283, 10.37367], hall: [103.84297, 10.37325] };
    function nguyenTrungTruc(K) {
        const gp = lonLatToPx(...NTT.gate), hp = lonLatToPx(...NTT.hall);
        const yaw = Math.atan2(gp[1] - hp[1], gp[0] - hp[0]);
        const hu = -Math.max(2.6, Math.hypot(gp[0] - hp[0], gp[1] - hp[1]) * 2.0);
        const o = clearSite({ px: gp[0], py: gp[1] }, yaw, [[0.15, 0], [0.15, -0.9], [0.15, 0.9], [hu - 0.7, -2.1], [hu - 0.7, 2.1], [hu + 0.7, -2.1], [hu + 0.7, 2.1], [hu - 0.8, 0], [hu * 0.5, -0.9], [hu * 0.5, 0.9]], 3);
        const okAt = (u, v) => { const [x, y] = localPx(o, yaw, u, v); return isLand(x, y); };
        const home = () => K.frame(o.px - CX, 0, o.py - CZ, yaw);
        const across = fn => { K.frame(o.px - CX, 0, o.py - CZ, yaw + Math.PI / 2); fn(); home(); };
        const roofX = (u, v, w, d, y, h, lift) => across(() => K.curvedRoof(v, -u, w, d, y, h, lift));
        home();
        const gG = Math.max(K.gy(0, -0.8), K.gy(0, 0.8), K.gy(0, 0)) + 0.02;
        const yH = Math.max(gG, K.gy(hu, 0), K.gy(hu, -1.8), K.gy(hu, 1.8), K.gy(hu - 0.7, 0)) + 0.1;
        //  Cổng: hai trụ lớn, hai trụ nhỏ có đế và gờ, đà ngang, mái cong, bảng hiệu.
        K.coarse().col(AC.roof).fill(FC.pink);
        for (const [v, w, h] of [[-0.38, 0.14, 0.85], [0.38, 0.14, 0.85], [-0.85, 0.11, 0.6], [0.85, 0.11, 0.6]]) {
            K.coarse().box(0, v, w, w, gG, h);
            K.fine().cornice(0, v, w, w, gG, 0.02, 0.06).cornice(0, v, w, w, gG + h - 0.07, 0.016, 0.03);
            K.keep(() => K.col(AC.warm).sign(K.on(0, v, 0, w / 2), -w * 0.3, w * 0.3, gG + 0.12, gG + h * 0.66, FC.red, 0.008));
        }
        K.coarse().box(0, 0, 0.11, 0.62, gG + 0.76, 0.09); K.box(0, -0.61, 0.09, 0.36, gG + 0.52, 0.08); K.box(0, 0.61, 0.09, 0.36, gG + 0.52, 0.08);
        K.col(AC.red);
        roofX(0, 0, 1.0, 0.5, gG + 0.85, 0.2, 0.1);
        roofX(0, -0.62, 0.6, 0.42, gG + 0.6, 0.14, 0.07); roofX(0, 0.62, 0.6, 0.42, gG + 0.6, 0.14, 0.07);
        K.fine().col(AC.warm).sign(K.on(0, 0, 0, 0.065), -0.3, 0.3, gG + 0.6, gG + 0.76, FC.red, 0.02, 'NGUYỄN TRUNG TRỰC');
        //  Lối đi giữa sân + hai hàng chậu kiểng trên gốc cây.
        const yP = (u) => Math.max(K.gy(u, 0), gG + (yH - gG) * (u / hu)) + 0.02;
        K.fine().col(AC.detail, 0.7).fill(FC.stone).surf((a, b) => { const u = -0.2 + (hu + 0.55) * a; return [u, yP(u), -0.42 + 0.84 * b]; }, 14, 1, 0, 1);
        K.micro().col(AC.detail, 0.45);
        for (let i = 1; i < 28; i++) { const u = -0.2 + (hu + 0.55) * i / 28; K.seg(u, yP(u) + 0.003, -0.42, u, yP(u) + 0.003, 0.42); }
        for (let u = -0.6; u > hu + 1.0; u -= 0.55) for (const sv of [-1, 1]) {
            const v = sv * 0.68;
            if (!okAt(u, v)) continue;
            const y = Math.max(yP(u), K.gy(u, v));
            K.coarse().col(AC.trunk).turn(u, v, [[0.13, y], [0.1, y + 0.05], [0.12, y + 0.1], [0, y + 0.1]], 9, { rings: [0, 2] });   // gốc cây cưa ngang
            K.micro().ell(u, y + 0.103, v, 0.07, 0.07, 8).ell(u, y + 0.103, v, 0.035, 0.035, 6);
            K.fine().bonsai(u, y + 0.1, v, 0.09, 0.36);
        }
        //  Cột cờ và cờ đỏ sao vàng (lá cờ gợn theo gió).
        const fu = hu + 1.35, fv = -0.15, yf = yP(fu);
        K.coarse().col(AC.detail).turn(fu, fv, [[0.13, yf], [0.13, yf + 0.06], [0.09, yf + 0.06], [0.09, yf + 0.12], [0.016, yf + 0.12], [0.01, yf + 2.3], [0, yf + 2.33]], 8, { rings: [0, 1, 3], ribs: 1 });
        const wv = t => [fu + 0.05 * Math.sin(t * 5), -0.03 * t];
        K.col(AC.red).surf((a, b) => { const [du, dy] = wv(a); return [fu + (du - fu), yf + 1.9 + 0.35 * b + dy, fv - 0.55 * a]; }, 8, 1, 8, 1);
        K.fine().col(AC.warm).fill(0xd9a93c);
        for (const e of [0.012, -0.012]) K.face(Array.from({ length: 5 }, (_, i) => i).map(i => { const a = -Math.PI / 2 + i * 4 * Math.PI / 5; return [fu + wv(0.5)[0] - fu + e, yf + 2.06 - Math.sin(a) * 0.1, fv - 0.275 + Math.cos(a) * 0.1]; }), null, 0);
        K.poly(Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.04 : 0.1; return [wv(0.5)[0] + 0.014, yf + 2.06 - Math.sin(a) * r, fv - 0.275 + Math.cos(a) * r]; }), true);
        //  Đôi hạc đứng trên lưng rùa, chầu trước điện.
        for (const sv of [-1, 1]) {
            const cu = hu + 1.0, cv = sv * 0.62, y = Math.max(yP(cu), K.gy(cu, cv));
            K.fine().col(AC.detail).fill(FC.marble).turn(cu, cv, [[0.1, y], [0.09, y + 0.04], [0, y + 0.08]], 8, { rings: [0], ribs: 4 });
            K.seg(cu, y + 0.07, cv - 0.03, cu, y + 0.28, cv - 0.015).seg(cu, y + 0.07, cv + 0.03, cu, y + 0.28, cv + 0.015);
            const B = t => [cu - 0.14 + 0.26 * t, y + 0.33 + 0.05 * t, 0.055 * Math.sin(Math.PI * Math.min(1, 0.1 + t))];
            K.surf((a, b) => { const p = B(a), q = b * Math.PI * 2; return [p[0], p[1] + Math.sin(q) * p[2] * 0.9, cv + Math.cos(q) * p[2]]; }, 5, 6, 0, 3, [cu, y + 0.35, cv]);
            K.curve(t => [cu + 0.1 + 0.06 * Math.sin(t * Math.PI * 0.9), y + 0.38 + 0.32 * t, cv], 6).seg(cu + 0.12, y + 0.7, cv, cu + 0.24, y + 0.665, cv).seg(cu + 0.12, y + 0.71, cv, cu + 0.06, y + 0.73, cv);
        }
        //  Chánh điện: nền bậc, tường hồng có cửa vòm, mái hai tầng, rồng chầu ngọc.
        K.coarse().col(AC.line).fill(FC.stone).box(hu, 0, 1.7, 1.9, yH - 0.12, 0.12);
        K.col(AC.roof).fill(FC.pink).box(hu, 0, 1.4, 1.6, yH, 0.6);
        K.fine().cornice(hu, 0, 1.4, 1.6, yH, 0.02, 0.05).cornice(hu, 0, 1.4, 1.6, yH + 0.5, 0.02, 0.03);
        K.col(AC.detail).fill(FC.stone).stairs(hu + 0.85, yH, hu + 1.15, yH - 0.12, -0.4, 0.4, 3);
        const PD = K.on(hu, 0, 0, 0.7);
        K.col(AC.warm);
        for (const v of [-0.5, 0, 0.5]) K.pane(PD, v, yH, 0.3, 0.47, { arch: true, door: true, mul: [2, 3], fill: 0x5a2a22 });
        for (const v of [-0.74, -0.25, 0.25, 0.74]) K.col(AC.red).pillar(hu + 0.79, v, 0.032, yH, 0.6);
        K.col(AC.detail).openings(hu, 0, 1.4, 1.6, yH, 0.6, { sides: [1, 3], step: 0.36, arch: true, mul: [2, 2] });
        K.coarse().col(AC.red).hip(hu, 0, 1.4, 1.6, yH + 0.6, 0.34, 0.2);
        K.col(AC.roof).fill(FC.pink).box(hu, 0, 0.6, 0.7, yH + 0.78, 0.27);
        K.fine().openings(hu, 0, 0.6, 0.7, yH + 0.86, 0.18, { step: 0.17, ww: 0.09, hh: 0.11, sill: 0.03, mul: [3, 1] });
        K.coarse().col(AC.red).hip(hu, 0, 0.6, 0.7, yH + 1.04, 0.3, 0.16);
        K.col(AC.warm).turn(hu, 0, [[0.02, yH + 1.33], [0.05, yH + 1.39], [0.05, yH + 1.43], [0, yH + 1.49]], 8, { rings: [1], ribs: 4 });
        for (const sv of [-1, 1]) K.coarse().col(AC.green).dragon(hu, yH + 1.32, sv * 0.36, 0, -sv, 0.26, 0.045);
        //  Đông lang, tây lang: hai dãy thấp hai bên, hiên cuốn vòm trên cột.
        for (const sv of [-1, 1]) {
            const v = sv * 1.55, lu = hu + 0.1;
            if (!okAt(lu, v)) continue;
            const y = Math.max(yH - 0.05, K.gy(lu, v));
            K.coarse().col(AC.line).fill(FC.stone).box(lu, v, 1.24, 1.2, y - 0.08, 0.08);
            K.col(AC.roof).fill(FC.pink).box(lu, v, 1.1, 1.1, y, 0.45);
            K.fine().cornice(lu, v, 1.1, 1.1, y + 0.4, 0.015, 0.025).col(AC.detail).openings(lu, v, 1.1, 1.1, y, 0.45, { step: 0.3, ww: 0.2, hh: 0.33, sill: 0, arch: true, door: true, mul: [2, 2], sides: [0] });
            K.openings(lu, v, 1.1, 1.1, y, 0.45, { step: 0.3, sides: [1, 2, 3], mul: [2, 1] });
            K.coarse().col(AC.red).hip(lu, v, 1.1, 1.1, y + 0.45, 0.28, 0.16);
        }
        //  Dừa cao quanh khuôn viên.
        K.coarse();
        for (const [u, v, h] of [[-0.5, 1.5, 2.0], [-1.4, -1.6, 2.3], [hu + 0.3, 2.6, 2.1], [hu - 0.9, -2.3, 2.2], [-2.2, 1.9, 1.8], [hu - 1.2, 1.0, 2.4]])
            if (okAt(u, v)) K.palm(u, K.gy(u, v), v, h, 0.22, u * 1.7 + v);
    }


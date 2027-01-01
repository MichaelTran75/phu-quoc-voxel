    /*  CHỢ ĐÊM DINH CẬU — phố chợ chạy theo đúng trục dải chợ trong OSM (~100 m,
        phóng ~1,5 lần — dài hơn nữa là cắt ngang đường lớn phía nam). Theo ảnh chụp
        chợ (Wikimedia Commons): hai dãy sạp mái hiên MỘT MÁI dốc ra lối đi, tủ kính
        bày hàng ở mép sạp, đèn ống dưới mép hiên; dây đèn giăng chữ chi qua lối —
        bóng đèn là bể nét nhấp nháy lệch pha; cổng có bảng "CHỢ ĐÊM DINH CẬU" hình
        chữ nhật dưới vòm và đèn lồng đỏ ở đầu phố phía bắc. */
    const NM_AXIS = [[103.96031, 10.21592], [103.96083, 10.21667]];
    function nightMarket(K, A) {
        const [a, b] = NM_AXIS.map(p => lonLatToPx(...p)), yaw = Math.atan2(b[1] - a[1], b[0] - a[0]);
        const HL = 2.0, VS = 0.95, tint = [AC.roof, AC.warm, AC.red, AC.detail];
        let o = { px: (a[0] + b[0]) / 2, py: (a[1] + b[1]) / 2 };
        //  Phóng cỡ ký hiệu thì đầu phố chợ chạm đường lớn: trượt cả phố dọc trục tới
        //  chỗ gần nhất (±2) mà không sạp, không cổng nào nằm trên lòng đường.
        const clear = sh => {
            for (let u = -HL - 0.4; u <= HL + 0.75; u += 0.25) for (const v of [-1.3, 0, 1.3]) {
                const [x, y] = localPx(o, yaw, u + sh, v);
                if (roadHit(x, y, 0.1)) return false;
            }
            return true;
        };
        let sh = 0;
        if (!clear(0)) for (let k = 1; k <= 20 && !sh; k++) sh = clear(k / 10) ? k / 10 : clear(-k / 10) ? -k / 10 : 0;
        o = { px: o.px + Math.cos(yaw) * sh, py: o.py + Math.sin(yaw) * sh };
        const okAt = (u, v) => { const [x, y] = localPx(o, yaw, u, v); return isLand(x, y); };
        K.frame(o.px - CX, 0, o.py - CZ, yaw);
        let n = 0;
        for (let u = -HL + 0.4; u <= HL - 0.35; u += 0.8) for (const sv of [-1, 1]) {
            const v = sv * VS;
            if (!okAt(u, v)) continue;
            //  f: mép sạp phía lối đi; b: mép sau. Hiên một mái: cao ở sau, thấp & chìa ra lối.
            const g = K.gy(u, v), f = v - sv * 0.29, b = v + sv * 0.29, fe = v - sv * 0.42, hb = g + 0.66, hf = g + 0.5;
            for (const du of [-0.33, 0.33]) K.fine().col(AC.detail).fill(0x8d8f8c).box(u + du, f, 0.025, 0.025, g, hf - g).box(u + du, b, 0.025, 0.025, g, hb - g);
            K.fill(0x7a6a52).plate([[u - 0.33, g + 0.02, b], [u + 0.33, g + 0.02, b], [u + 0.33, hb - 0.02, b], [u - 0.33, hb - 0.02, b]], [u, g, v]);     // vách sau
            for (const y of [0.32, 0.44]) K.col(AC.detail).fill(FC.wood).box(u, b - sv * 0.06, 0.6, 0.09, g + y, 0.015);                                    // kệ hàng
            for (let k = 0; k < 9; k++) for (const y of [0.335, 0.455]) K.micro().col([AC.red, AC.warm, AC.leaf, AC.blue, AC.star][(k + n) % 5]).fine().block(u - 0.26 + k * 0.065, b - sv * 0.06, 0.045, 0.05, g + y, 0.04 + 0.02 * (k % 3));
            K.fine().col(AC.detail).fill(FC.white).box(u, f + sv * 0.08, 0.6, 0.18, g, 0.17).col(AC.glass).box(u, f + sv * 0.08, 0.58, 0.16, g + 0.17, 0.11);   // quầy + tủ kính bày hàng
            for (let k = 0; k < 8; k++) K.keep(() => K.col([AC.star, AC.warm, AC.detail][k % 3]).block(u - 0.24 + k * 0.069, f + sv * 0.08, 0.045, 0.1, g + 0.28, 0.018));
            K.coarse().col(AC.warm).seg(u - 0.25, hf - 0.04, fe + sv * 0.03, u + 0.25, hf - 0.04, fe + sv * 0.03);   // đèn ống dưới mép hiên
            const tc = tint[n++ % 4], A = [u - 0.37, hf - 0.02, fe], B = [u + 0.37, hf - 0.02, fe], C = [u - 0.37, hb, b], D = [u + 0.37, hb, b];
            K.coarse().col(tc);
            for (let k = 0; k < 6; k++) {                                       // bạt sọc hai màu, diềm răng cưa
                const x0 = u - 0.37 + k * 0.1233, x1 = x0 + 0.1233;
                K.keep(() => { if (k % 2) K.fill(FC.marble); K.face([[x0, hf - 0.02, fe], [x1, hf - 0.02, fe], [x1, hb, b], [x0, hb, b]], [u, g - 3, v], 0).fine()
                    .plate([[x0, hf - 0.02, fe], [x1, hf - 0.02, fe], [x1, hf - 0.05, fe], [(x0 + x1) / 2, hf - 0.085, fe], [x0, hf - 0.05, fe]], [u, hf, v]); });
            }
            K.poly([A, B, D, C], true).cast([A, B, C, D]);
        }
        //  Dây đèn chữ chi: dây là nét tĩnh, bóng đèn là bể nét.
        const BULB = [], gL = K.gy(0, 0);
        K.fine().col(AC.warm, 0.45);
        for (let u = -HL; u < HL - 0.1; u += 0.8) {
            const p = t => [u + 0.4 * t, gL + 0.9 - 0.16 * Math.sin(Math.PI * t), -VS + 2 * VS * t];
            K.curve(p, 8);
            for (const t of [0, 1]) { const e = p(t), g = K.gy(e[0], e[2]); K.keep(() => K.col(AC.detail).skin(e[0], e[2], [[0.018, g], [0.014, e[1] + 0.03]], 5).seg(e[0], g, e[2], e[0], e[1] + 0.03, e[2])); }   // cột căng dây
            for (const t of [0.12, 0.31, 0.5, 0.69, 0.88]) BULB.push(p(t));
        }
        const P = linePool(BULB.length * 2, () => rgba(AC.warm, 0.9));
        BULB.forEach(([u, y, v], i) => {
            const x = K.wx(u, v), z = K.wz(u, v), wy = K.wy(y);
            P.arr.set([x - 0.05, wy, z, x + 0.05, wy, z, x, wy - 0.05, z, x, wy + 0.05, z], i * 12);
        });
        P.moved();
        A.group.add(P.mesh);
        A.upd.push(tt => {
            for (let i = 0; i < BULB.length; i++) {
                const al = Math.round(255 * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(tt * 2.6 + i * 1.7))));
                P.col[i * 8 + 3] = P.col[i * 8 + 7] = al;
            }
            P.tinted();
        });
        //  Cổng chợ đầu phố phía bắc: hai trụ, bảng tên uốn vòm, đèn lồng.
        const gu = HL + 0.35, gg = Math.max(K.gy(gu, -1.3), K.gy(gu, 1.3));
        for (const v of [-1.3, 1.3]) { K.coarse().col(AC.line).fill(FC.white).box(gu, v, 0.13, 0.13, gg, 1.35); K.fine().cornice(gu, v, 0.13, 0.13, gg, 0.03, 0.09).cornice(gu, v, 0.13, 0.13, gg + 1.3, 0.025, 0.05); }
        const arcG = (t, r) => [gu, gg + r + 0.28 * Math.sin(Math.PI * t), -1.3 + 2.6 * t];
        K.coarse().col(AC.warm).fill(FC.red);
        for (const e of [-0.04, 0.04]) for (let i = 0; i < 16; i++) { const p = arcG(i / 16, 1.0), q = arcG((i + 1) / 16, 1.0), r = arcG((i + 1) / 16, 1.35), s = arcG(i / 16, 1.35); K.face([p, q, r, s].map(([x, y, z]) => [x + e, y, z]), [gu - e, gg, 0], 0); }
        for (const r of [1.0, 1.35]) K.curve(t => { const p = arcG(t, r); return [p[0] + 0.045, p[1], p[2]]; }, 16);
        for (const s of [0, 2]) K.fine().col(AC.warm).sign(K.on(gu, 0, s, 0.05), -0.85, 0.85, gg + 1.13, gg + 1.45, FC.red, 0.01, 'CHỢ ĐÊM DINH CẬU');
        K.col(AC.red);
        for (const v of [-0.85, -0.3, 0.3, 0.85]) {
            const yl = gg + 1.0 + 0.28 * Math.sin(Math.PI * (v + 1.3) / 2.6);
            K.seg(gu, yl, v, gu, yl - 0.08, v).turn(gu, v, [[0.035, yl - 0.3], [0.085, yl - 0.24], [0.1, yl - 0.18], [0.085, yl - 0.12], [0.035, yl - 0.07]], 10, { rings: [0, 2, 4], ribs: 8 }).keep(() => K.fine().col(AC.warm).seg(gu, yl - 0.3, v, gu, yl - 0.4, v));
        }
    }


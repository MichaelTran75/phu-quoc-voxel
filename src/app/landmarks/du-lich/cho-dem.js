    /*  CHỢ ĐÊM DINH CẬU — phố chợ chạy theo đúng trục dải chợ trong OSM (~100 m,
        phóng ~1,5 lần — dài hơn nữa là cắt ngang đường lớn phía nam): hai dãy sạp
        mái bạt màu quay vào lối giữa, dây đèn giăng
        chữ chi qua lối — bóng đèn là bể nét nhấp nháy lệch pha, cổng chợ có bảng tên
        uốn vòm và đèn lồng đỏ ở đầu phố phía bắc. */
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
                if (roadNear(x, y).d < 0.1) return false;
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
            const g = K.gy(u, v), f = v - sv * 0.29;
            K.fine().col(AC.detail, 0.75);
            for (const [du, dv] of [[-0.33, -0.29], [0.33, -0.29], [0.33, 0.29], [-0.33, 0.29]]) K.seg(u + du, g, v + dv, u + du, g + 0.5, v + dv);
            K.seg(u - 0.33, g + 0.3, f, u + 0.33, g + 0.3, f).seg(u - 0.33, g + 0.3, f, u - 0.33, g + 0.3, f + sv * 0.25).seg(u + 0.33, g + 0.3, f, u + 0.33, g + 0.3, f + sv * 0.25);
            K.coarse().col(tint[n++ % 4], 0.95).gable(u, v, 0.74, 0.66, g + 0.5, 0.22, 0.05);
        }
        //  Dây đèn chữ chi: dây là nét tĩnh, bóng đèn là bể nét.
        const BULB = [], gL = K.gy(0, 0);
        K.fine().col(AC.warm, 0.45);
        for (let u = -HL; u < HL - 0.1; u += 0.8) {
            const p = t => [u + 0.4 * t, gL + 0.9 - 0.16 * Math.sin(Math.PI * t), -VS + 2 * VS * t];
            K.curve(p, 8);
            for (const t of [0.12, 0.31, 0.5, 0.69, 0.88]) BULB.push(p(t));
        }
        const P = linePool(BULB.length * 2, () => rgba(AC.warm, 0.9));
        BULB.forEach(([u, y, v], i) => {
            const x = K.wx(u, v), z = K.wz(u, v), wy = K.wy(y);
            P.arr.set([x - 0.05, wy, z, x + 0.05, wy, z, x, wy - 0.05, z, x, wy + 0.05, z], i * 12);
        });
        P.mesh.geometry.attributes.position.needsUpdate = true;
        const ca = P.mesh.geometry.attributes.rgba;
        A.group.add(P.mesh);
        A.upd.push(tt => {
            for (let i = 0; i < BULB.length; i++) {
                const al = Math.round(255 * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(tt * 2.6 + i * 1.7))));
                const o8 = i * 16;
                P.col[o8 + 3] = P.col[o8 + 7] = P.col[o8 + 11] = P.col[o8 + 15] = al;
            }
            ca.needsUpdate = true;
        });
        //  Cổng chợ đầu phố phía bắc: hai trụ, bảng tên uốn vòm, đèn lồng.
        const gu = HL + 0.35, gg = Math.max(K.gy(gu, -1.3), K.gy(gu, 1.3));
        K.coarse().col(AC.line);
        for (const v of [-1.3, 1.3]) K.seg(gu, gg, v, gu, gg + 1.35, v);
        K.seg(gu, gg + 1.0, -1.3, gu, gg + 1.0, 1.3).curve(t => [gu, gg + 1.35 + 0.28 * Math.sin(Math.PI * t), -1.3 + 2.6 * t], 16);
        K.fine().col(AC.detail, 0.8).curve(t => [gu, gg + 1.2 + 0.22 * Math.sin(Math.PI * t), -1.15 + 2.3 * t], 14);
        K.col(AC.red);
        for (const v of [-0.85, -0.3, 0.3, 0.85]) {
            K.seg(gu, gg + 1.0, v, gu, gg + 0.93, v);
            K.curve(t => { const a = t * Math.PI * 2; return [gu, gg + 0.8 + Math.sin(a) * 0.12, v + Math.cos(a) * 0.09]; }, 10);
        }
    }


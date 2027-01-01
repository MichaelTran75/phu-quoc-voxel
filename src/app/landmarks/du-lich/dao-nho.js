    /*  CÁC ĐẢO NHỎ CỦA TOUR 4 ĐẢO (quần đảo An Thới) — mỗi đảo một bãi đón khách ở đúng
        phía có nhà trên OSM: cầu phao, ca nô neo, chòi lá, dù và ghế, dừa; ngoài nước là
        vùng lặn san hô khoanh dây phao, vài người lặn ống thở.
          swing : Hòn Móng Tay — xích đu giữa hai thân dừa nghiêng;
          house : Hòn Mây Rút Ngoài — nhà hàng mái lá hai gian sát bãi;
          coral : Hòn Gầm Ghì — vùng san hô rộng, bè nổi cho khách lặn. */
    function islet(K, lon, lat, kind) {
        const [px0, py0] = snapLand(...lonLatToPx(lon, lat)), c = coastSite(px0, py0), yaw = c.sea, SY = SEA_Y(), dk = SY + 0.32;
        const land = (u, v) => { const [x, y] = localPx(c, yaw, u, v); return isLand(x, y); }, home = () => K.frame(c.x, 0, c.z, yaw);
        home();
        const wet = (u, v) => !land(u, v) && !land(u - 0.8, v) && !land(u, v - 0.8) && !land(u, v + 0.8);
        //  Cầu phao: dốc từ bờ xuống, phao xếp, cuối cầu chữ T.
        const y0 = Math.max(dk, c.y), LEN = 7;
        K.nofoot(() => {
            K.coarse().col(AC.trunk).fill(0xa98d62).plate([[-0.4, y0, -0.28], [1.1, dk, -0.28], [1.1, dk, 0.28], [-0.4, y0, 0.28]]);
            K.box((1.1 + LEN) / 2, 0, LEN - 1.1, 0.56, dk - 0.1, 0.1).box(LEN + 0.45, 0, 0.9, 2.6, dk - 0.1, 0.1);
        });
        K.micro().col(AC.trunk, 0.7); for (let u = 1.2; u < LEN; u += 0.16) K.seg(u, dk + 0.004, -0.28, u, dk + 0.004, 0.28);
        K.fine().col(AC.detail).fill(FC.blue); for (let u = 1.4; u < LEN; u += 0.8) for (const v of [-0.24, 0.24]) K.block(u, v, 0.4, 0.16, SY - 0.05, 0.27);
        for (const v of [-0.26, 0.26]) K.rail([[1.1, dk, v], [2.6, dk, v], [4.2, dk, v], [LEN, dk, v]], 0.3, 0.3);
        const put = (u, v, a, s, m) => { if (!wet(u, v)) return; K.frame(K.wx(u, v), SY, K.wz(u, v), yaw + a, s); m(K); home(); };
        put(LEN + 1.5, 0.9, Math.PI / 2, 0.95, MODEL.speed); put(LEN - 1.2, 1.5, 0.15, 0.95, MODEL.speed); put(LEN - 1.6, -1.5, -0.1, 0.95, MODEL.speed); put(LEN + 3.6, -3.4, 0.7, 1.3, k => MODEL.fish(k, 0));
        //  Bãi: chòi lá, dù ghế, dừa — chỗ nào còn đất và không quá dốc thì đặt.
        const near = (u, v) => land(u, v) && K.gy(u, v) < c.y + 3.2;
        for (const v of [-4.6, -3.1, 2.4, 3.9]) for (const u of [-1.3, -1.9]) if (near(u, v)) {
            const g = K.gy(u, v);
            K.coarse().col(AC.trunk).fill(FC.wood).box(u, v, 0.8, 0.8, g, 0.08); for (const a of [-0.34, 0.34]) for (const b of [-0.34, 0.34]) K.box(u + a, v + b, 0.05, 0.05, g + 0.08, 0.5);
            K.thatch(u, v, 0.8, 0.8, g + 0.58, 0.45, 0.16); break;
        }
        for (let i = 0; i < 9; i++) { const v = -5 + i * 1.25, u = -0.45; if (Math.abs(v) > 0.7 && near(u, v)) { const g = K.gy(u, v); K.parasol(u, g, v, 0.3, 0.48, [FC.red, FC.warm, FC.blue][i % 3]).lounger(u, g, v + 0.3); } }
        for (let i = 0; i < 12; i++) { const v = -6 + i * 1.1, u = -0.95 - (i * 7 % 4) * 0.45; if (Math.abs(v) > 0.6 && near(u, v)) K.coarse().palm(u, K.gy(u, v), v, 1.25 + 0.15 * (i % 3), 0.26, i * 1.9); }
        //  San hô dưới nước nông trong vòng dây phao.
        const cu = kind === 'coral' ? 5.5 : 4.5, cv = kind === 'coral' ? 5.6 : 5.2, R = kind === 'coral' ? 2.9 : 2.1, sv = wet(cu, cv) && wet(cu + 1, cv + 1) ? 1 : -1;
        K.fine().col(AC.red).fill(FC.red);
        for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2, b = (i + 1) / 22 * Math.PI * 2, p = [cu + Math.cos(a) * R, sv * (cv + Math.sin(a) * R)], q = [cu + Math.cos(b) * R, sv * (cv + Math.sin(b) * R)]; if (wet(...p)) { K.block(p[0], p[1], 0.13, 0.13, SY - 0.02, 0.12); if (wet(...q)) K.seg(p[0], SY + 0.05, p[1], q[0], SY + 0.05, q[1]); } }
        const CO = [0xb0566a, 0xc98a3c, 0x7a5a98, 0x3f8a7c, 0xc06a48];
        for (let i = 0; i < (kind === 'coral' ? 26 : 13); i++) {
            const a = i * 2.4, r = R * 0.88 * Math.sqrt((i + 0.5) / (kind === 'coral' ? 26 : 13)), u = cu + Math.cos(a) * r, v = sv * (cv + Math.sin(a) * r), q = 0.14 + 0.05 * (i % 4);
            if (!wet(u, v)) continue;
            K.fine().col(AC.star, 0.8).fill(CO[i % 5]);
            if (i % 2) K.turn(u, v, [[q, SY + 0.012], [q * 0.8, SY + 0.05], [0, SY + 0.07]], 7, { rings: [0], ribs: 0 });
            else for (let k = 0; k < 5; k++) { const t = k / 5 * Math.PI * 2 + i, w = 0.35; K.plate([[u, SY + 0.02, v], [u + Math.cos(t - w) * q * 1.2, SY + 0.02, v + Math.sin(t - w) * q * 1.2], [u + Math.cos(t + w) * q * 1.2, SY + 0.02, v + Math.sin(t + w) * q * 1.2]]); }
        }
        for (const [u, v] of [[0.6, 0.4], [-0.9, 0.7], [0.2, -1.0]]) { const x = cu + u, z = sv * (cv + v); if (wet(x, z)) K.fine().col(AC.warm).block(x, z, 0.16, 0.12, SY, 0.08).seg(x, SY + 0.05, z + 0.05, x, SY + 0.24, z + 0.05).col(AC.blue).fill(FC.blue).plate([[x - 0.08, SY + 0.03, z - 0.06], [x - 0.42, SY + 0.03, z - 0.05], [x - 0.42, SY + 0.03, z + 0.05], [x - 0.08, SY + 0.03, z + 0.06]]); }
        if (kind === 'swing') {
            const g = Math.max(c.y, SY), v0 = -1.6, T = (e, t) => [-0.2 + 1.5 * t, g + 1.75 * t - 0.3 * t * t, v0 + e * (0.42 + 0.1 * t)];
            for (const e of [-1, 1]) { K.coarse().col(AC.trunk).tube(t => [...T(e, t), 0.05 - 0.015 * t], 5, 6, { lr: 1, ll: 0 }); const p = T(e, 1); K.fine().col(AC.leaf); for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2; K.curve(t => [p[0] + Math.cos(a) * 0.6 * t, p[1] + 0.22 * t - 0.5 * t * t, p[2] + Math.sin(a) * 0.6 * t], 4); } }
            const p = T(-1, 0.86), q = T(1, 0.86); K.coarse().col(AC.trunk).seg(...p, ...q).col(AC.detail).seg(p[0], p[1], v0 - 0.2, p[0], SY + 0.35, v0 - 0.2).seg(p[0], p[1], v0 + 0.2, p[0], SY + 0.35, v0 + 0.2).fill(FC.wood).box(p[0], v0, 0.16, 0.46, SY + 0.31, 0.04);
        }
        if (kind === 'house') for (const v of [-7.4, 6.6]) if (near(-1.6, v)) {
            const g = Math.max(K.gy(-1.6, v), K.gy(-2.3, v)); K.coarse().col(AC.trunk).fill(FC.wood).box(-1.7, v, 1.5, 2.4, g, 0.12);
            for (const a of [-0.65, 0, 0.65]) for (const b of [-1.1, 0, 1.1]) K.box(-1.7 + a, v + b, 0.06, 0.06, g + 0.12, 0.62); K.thatch(-1.7, v, 1.5, 2.4, g + 0.74, 0.75, 0.2, 0, 1.2);
        }
        if (kind === 'coral') { const u = cu, v = sv * (cv - R - 0.9); if (wet(u, v)) { K.nofoot(() => K.coarse().col(AC.line).fill(FC.white).box(u, v, 1.7, 1.3, SY, 0.16)); K.fine().col(AC.blue).rail([[u - 0.8, SY + 0.16, v - 0.6], [u + 0.8, SY + 0.16, v - 0.6], [u + 0.8, SY + 0.16, v + 0.6]], 0.26, 0.2).person(u, SY + 0.16, v, 0.42, AC.red).person(u - 0.4, SY + 0.16, v + 0.2, 0.42, AC.blue); K.coarse().parasol(u + 0.35, SY + 0.16, v - 0.2, 0.45, 0.6, FC.blue); } }
    }

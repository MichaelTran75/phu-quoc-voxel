    /*  BÃI RẠCH TRÀM — bắc đảo, bãi cát hẹp còn hoang sơ (đường bờ theo OSM). Theo ảnh:
        dừa nghiêng hẳn ra mặt nước, nước nông trong, làng chài nhà gỗ sau hàng cây;
        sau làng là rừng tràm thân thẳng, tán hẹp. Số nhà vẽ phỏng theo. */
    function rachTramBeach(K, s) {
        const S = shoreFrame(K, s.it.lon, s.it.lat, 9);
        sandStrip(K, S, -8, 8, 0xe9dcbc);
        for (let i = 0; i < 12; i++) {                                          // dừa nghiêng ra biển
            const v = -7 + i * 1.25, u = S.U(v) - 0.95 - 0.35 * hashOf(i + 3), out = i % 3 === 0;
            if (S.free(u, v)) K.coarse().palm(u, K.gy(u, v), v, 1.5 + 0.4 * hashOf(i), out ? 0.85 : 0.3, out ? 0.25 * (hashOf(i + 5) - 0.5) : hashOf(i + 5) * 6.28);
        }
        for (const [d, v, a] of [[-2.5, -5.6, 0], [-3.6, -3.4, 1], [-2.4, -1.4, 0], [-3.8, 1.2, 1], [-2.5, 3.0, 0], [-3.4, 5.4, 1]]) {
            const u = S.U(v) + d, cs = [-0.6, 0.6].flatMap(p => [-0.6, 0.6].map(q => [u + p, v + q]));
            if (cs.some(p => !S.free(...p))) continue;
            const y = Math.max(...cs.map(p => K.gy(...p)));
            K.coarse().col(AC.trunk).fill(FC.wood); for (const [p, q] of cs) K.box(p * 0.86 + u * 0.14, q * 0.86 + v * 0.14, 0.06, 0.06, K.gy(p, q), y + 0.26 - K.gy(p, q));
            K.box(u + 0.1, v, 1.4, 1.15, y + 0.24, 0.05).col(AC.line).fill([0x8d7a5c, 0x6d8794][a]).box(u - 0.1, v, 1.0, 1.0, y + 0.29, 0.5);
            const P = K.on(u - 0.1, v, 0, 0.5);
            K.fine().col(AC.detail).pane(P, 0.18, y + 0.29, 0.26, 0.38, { door: true, mul: [1, 1], fill: FC.wood }).pane(P, -0.24, y + 0.42, 0.24, 0.2, { mul: [2, 1] }).stairs(u + 0.8, y + 0.29, u + 1.15, y, v - 0.18, v + 0.18, 3);
            if (a) K.coarse().col(AC.roof).fill(0x8a8f88).gable(u, v, 1.3, 1.0, y + 0.79, 0.42, 0.14); else K.coarse().thatch(u, v, 1.2, 1.0, y + 0.79, 0.55, 0.18);
        }
        //  Rừng tràm: thân trắng thẳng, tán hẹp, đứng dày sau làng.
        for (let i = 0; i < 46; i++) {
            const v = -8 + 16 * hashOf(i + 11), u = S.U(v) - 5.2 - 4.8 * hashOf(i + 200), h = 1.5 + 0.7 * hashOf(i + 90);
            if (!S.free(u, v)) continue;
            const y = K.gy(u, v), w = 0.2 + 0.07 * hashOf(i + 33);
            K.fine().col(AC.detail).fill(0xd8cfba).skin(u, v, [[0.05, y], [0.03, y + h * 0.6]], 5).seg(u, y, v, u, y + h * 0.6, v);
            K.col(AC.leaf).fill(i % 3 ? 0x6b8550 : 0x7d9460).turn(u, v, [[w * 0.45, y + h * 0.42], [w, y + h * 0.6], [w * 0.75, y + h * 0.85], [0, y + h]], 6, { rings: [1], ribs: 2 });
        }
        for (const [d, v, a, q] of [[3.2, -4.6, 0.3, 0], [4.4, -2.6, -0.2, 1], [3.0, 4.2, 0.1, 0]]) S.float(S.U(v) + d, v, a, 1.25, k => MODEL.fish(k, q));
        S.float(S.U(0.8) + 2.0, 0.8, 1.3, 1, KAYAK(0xb0566a)); S.float(S.U(1.9) + 2.6, 1.9, 1.1, 1, KAYAK(0xc98a3c));
        for (const [v, h] of [[0.2, AC.red], [0.5, AC.blue]]) K.fine().person(S.U(v), K.gy(S.U(v) - 0.8, v) + 0.02, v, 0.34, h);
    }

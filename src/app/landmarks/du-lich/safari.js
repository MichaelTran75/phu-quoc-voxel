    /*  VINPEARL SAFARI — cổng vòm, ba khu chuồng thả có hàng rào cọc, tháp quan
        sát, và vài con vật vẽ nét (hươu cao cổ, voi) trong khu thả. */
    function safari(K, s) {
        const yaw = dirTo(s.px, s.py, false) + Math.PI;
        K.frame(s.x, 0, s.z, yaw).coarse().col(AC.line);
        const gG = Math.max(K.gy(0, -1.4), K.gy(0, 1.4));
        K.box(0, -1.4, 0.6, 0.6, gG, 2.2).box(0, 1.4, 0.6, 0.6, gG, 2.2).seg(0, gG + 2.2, -1.7, 0, gG + 2.2, 1.7);
        K.col(AC.roof).gable(0, 0, 1.0, 3.8, gG + 2.2, 0.7, 0.15);
        const pens = [[[2, -6], [8, -7], [10, -2], [6, 0.5], [2.5, -2]], [[2.5, 1.5], [7, 1], [9.5, 5.5], [5, 8], [2, 5]], [[-3, 3], [-8, 2], [-9, 7], [-4, 8.5]]];
        for (const pg of pens) {
            for (let i = 0; i < pg.length; i++) {
                const [u0, v0] = pg[i], [u1, v1] = pg[(i + 1) % pg.length], L = Math.hypot(u1 - u0, v1 - v0);
                K.coarse().col(AC.line, 0.9).drape(f => [u0 + (u1 - u0) * f, v0 + (v1 - v0) * f], Math.ceil(L / 0.7), 0.45);
                K.fine().col(AC.detail, 0.75);
                for (let d = 0; d < L; d += 0.7) { const f = d / L, u = u0 + (u1 - u0) * f, v = v0 + (v1 - v0) * f, g = K.gy(u, v); K.seg(u, g, v, u, g + 0.45, v); }
            }
        }
        K.coarse().col(AC.line);
        const gW = K.gy(-6, -4);
        for (const [a, b] of [[-0.4, -0.4], [0.4, -0.4], [0.4, 0.4], [-0.4, 0.4]]) K.seg(-6 + a, gW, -4 + b, -6 + a * 0.6, gW + 3, -4 + b * 0.6);
        K.rect(-6.45, -4.45, -5.55, -3.55, gW + 3).col(AC.roof).pyramid(-6, -4, 0.9, 0.9, gW + 3.4, 0.5);
        //  Hươu cao cổ & voi — nét nghiêng mặt bên, đứng trên đúng mặt đất.
        K.fine().col(AC.warm, 0.95);
        const giraffe = (u, v, sc) => { const g = K.gy(u, v); K.poly([[u, g, v], [u + 0.1 * sc, g + 0.9 * sc, v], [u + 0.9 * sc, g + 1.0 * sc, v], [u + 1.0 * sc, g, v]])
            .poly([[u + 0.1 * sc, g + 0.9 * sc, v], [u - 0.25 * sc, g + 2.0 * sc, v], [u - 0.55 * sc, g + 2.0 * sc, v]]).seg(u + 0.9 * sc, g + 1.0 * sc, v, u + 1.25 * sc, g + 0.75 * sc, v); };
        const elephant = (u, v, sc) => { const g = K.gy(u, v); K.poly([[u, g, v], [u, g + 0.9 * sc, v], [u + 1.4 * sc, g + 1.05 * sc, v], [u + 1.6 * sc, g + 0.6 * sc, v], [u + 1.6 * sc, g, v]])
            .poly([[u, g + 0.9 * sc, v], [u - 0.35 * sc, g + 0.75 * sc, v], [u - 0.42 * sc, g + 0.1 * sc, v]]).seg(u + 0.2 * sc, g + 0.8 * sc, v + 0.02, u + 0.25 * sc, g + 0.35 * sc, v + 0.02); };
        giraffe(5, -3.5, 1.1); giraffe(7.2, -4.5, 0.9); elephant(4.5, 4.2, 1.0); elephant(-6.5, 5.5, 0.8);
    }


    /*  VƯỜN QUỐC GIA — trạm kiểm lâm, chòi quan sát, rừng cây quanh, đường mòn. */
    function nationalPark(K, s) {
        const base = footY(s.px, s.py, 4);
        K.frame(s.x, base, s.z, 0).coarse().col(AC.line).fill(FC.wood).box(0, 0, 2, 1.4, 0, 0.7).fine().col(AC.detail).openings(0, 0, 2, 1.4, 0, 0.7, { step: 0.5, ww: 0.28, hh: 0.34, mul: [2, 2], sides: [0, 2, 3] }).openings(0, 0, 2, 1.4, 0, 0.7, { step: 0.5, ww: 0.3, hh: 0.52, sill: 0, door: true, mul: [2, 3], sides: [1], fill: 0x4a3524 });
        for (const u of [-1.05, -0.35, 0.35, 1.05]) K.coarse().col(AC.trunk).pillar(u, 0.85, 0.04, 0, 0.7);
        K.coarse().col(AC.roof).hip(0, 0, 2, 1.4, 0.7, 0.6, 0.2);
        K.col(AC.line);
        for (const [a, b] of [[-0.45, -0.45], [0.45, -0.45], [0.45, 0.45], [-0.45, 0.45]]) K.col(AC.trunk).fill(FC.wood).box(3.2 + a * 0.8, -1.5 + b * 0.8, 0.08, 0.08, 0, 3.75);
        for (let k = 0; k < 3; k++) for (const e of [-0.36, 0.36]) K.fine().seg(2.84, k, -1.5 + e, 3.56, k + 1, -1.5 + e).seg(3.2 + e, k, -1.86, 3.2 + e, k + 1, -1.14);
        K.coarse().box(3.2, -1.5, 0.96, 0.96, 3.1, 0.08).rail([[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]].map(([a, b]) => [3.2 + a * 0.44, 3.18, -1.5 + b * 0.44]), 0.26, 0.09).coarse().col(AC.roof).pyramid(3.2, -1.5, 0.8, 0.8, 3.7, 0.5);
        K.fine();
        _sd = 7071;
        for (let i = 0; i < 18; i++) {
            const a = rnd(0, 6.28), r = rnd(3.5, 9), u = Math.cos(a) * r, v = Math.sin(a) * r;
            const [px, py] = [s.px + u, s.py + v];
            if (isLand(px, py)) K.frame(0, 0, 0, 0).tree(px - CX, groundY(px, py), py - CZ, rnd(1.4, 2.2), rnd(0.45, 0.7));
        }
        K.frame(s.x, base, s.z, 0).col(AC.detail, 0.7).dashed(0.3);
        K.curve(f => [1 + f * 9, 0.05, 0.8 + Math.sin(f * 5) * 1.6], 30);
        K.dashed(0);
    }


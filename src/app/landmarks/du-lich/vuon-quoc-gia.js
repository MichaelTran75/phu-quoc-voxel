    /*  VƯỜN QUỐC GIA — trạm kiểm lâm, chòi quan sát, rừng cây quanh, đường mòn. */
    function nationalPark(K, s) {
        const base = footY(s.px, s.py, 4);
        K.frame(s.x, base, s.z, 0).coarse().col(AC.line).box(0, 0, 2, 1.4, 0, 0.7).col(AC.roof).hip(0, 0, 2, 1.4, 0.7, 0.6, 0.2);
        K.col(AC.line);
        for (const [a, b] of [[-0.45, -0.45], [0.45, -0.45], [0.45, 0.45], [-0.45, 0.45]]) K.seg(3.2 + a, 0, -1.5 + b, 3.2 + a * 0.6, 3.2, -1.5 + b * 0.6);
        K.rect(2.8, -1.9, 3.6, -1.1, 3.2).col(AC.roof).pyramid(3.2, -1.5, 0.8, 0.8, 3.7, 0.5);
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


    /*  BẢO TÀNG CỘI NGUỒN — nhà chính mái cong hai tầng, sân trong có tường bao,
        cổng tam quan ba gian với mái nhỏ. */
    function museum(K, s) {
        const yaw = dirTo(s.px, s.py, false);
        const base = footY(s.px, s.py, 4);
        K.frame(s.x, base, s.z, yaw).coarse().col(AC.line);
        K.box(-1.2, 0, 2.4, 4.4, 0, 1.0).col(AC.roof).curvedRoof(-1.2, 0, 4.4, 2.4, 1.0, 0.6, 0.25).curvedRoof(-1.2, 0, 3.0, 1.5, 1.45, 0.5, 0.18);
        K.col(AC.line).rect(-3.2, -3.4, 3.2, 3.4, 0.4);
        for (const v of [-1.1, 0, 1.1]) K.box(3.2, v, 0.5, 0.8, 0, v ? 0.75 : 0.95);
        K.col(AC.roof).curvedRoof(3.2, 0, 0.7, 1.0, 0.95, 0.3, 0.12).curvedRoof(3.2, -1.1, 0.7, 0.9, 0.75, 0.25, 0.1).curvedRoof(3.2, 1.1, 0.7, 0.9, 0.75, 0.25, 0.1);
        K.fine().col(AC.detail, 0.8).mullions(-1.2, 0, 2.4, 4.4, 0, 1.0, 0.55);
        K.col(AC.leaf, 0.8);
        for (const [u, v] of [[1.6, -2.2], [1.6, 2.2], [-2.6, -2.6], [-2.6, 2.6]]) K.tree(u, 0, v, 1.1, 0.4);
    }


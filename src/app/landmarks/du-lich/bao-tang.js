    /*  BẢO TÀNG CỘI NGUỒN — nhà chính mái cong hai tầng, sân trong có tường bao,
        cổng tam quan ba gian với mái nhỏ. */
    function museum(K, s) {
        const yaw = dirTo(s.px, s.py, false);
        //  Sườn đồi: dời vài ô tới chỗ bằng nhất cho cả khuôn viên, phần còn hẫng xây tường kè.
        const o = flatSite(s, yaw, 3.0, 3.4, 4), base = o.g;
        s = { ...s, px: o.px, py: o.py, x: o.px - CX, z: o.py - CZ };
        K.frame(s.x, base, s.z, yaw).coarse().col(AC.line);
        K.fill(FC.stone).box(-1.2, 0, 3.0, 5.0, -0.06, 0.12).col(AC.warm).box(-1.2, 0, 2.4, 4.4, 0, 1.0).fine().col(AC.warm).openings(-1.2, 0, 2.4, 4.4, 0.06, 0.94, { sides: [0], step: 0.72, ww: 0.5, hh: 0.7, sill: 0, door: true, mul: [4, 4], fill: 0x5a3322 }).col(AC.detail).openings(-1.2, 0, 2.4, 4.4, 0, 1.0, { sides: [1, 2, 3], step: 0.6, ww: 0.32, hh: 0.45, mul: [3, 3] });
        for (let k = 0; k < 7; k++) K.coarse().col(AC.trunk).fill(FC.wood).pillar(0.2, -2.1 + k * 0.7, 0.055, 0.06, 0.94);
        K.coarse().col(AC.roof).frame(s.x, base, s.z, yaw + Math.PI / 2).curvedRoof(0, 1.2, 5.4, 3.4, 1.0, 0.6, 0.25).col(AC.warm).box(0, 1.2, 2.6, 1.3, 1.3, 0.35).col(AC.roof).curvedRoof(0, 1.2, 3.5, 2.1, 1.62, 0.55, 0.2).frame(s.x, base, s.z, yaw);
        K.col(AC.line).fill(0xa39a84).slab(-3.2, -3.4, 3.2, 3.4, 0.025).fill(FC.white);
        K.box(-3.2, 0, 0.1, 6.8, 0, 0.42).box(0, -3.4, 6.4, 0.1, 0, 0.42).box(0, 3.4, 6.4, 0.1, 0, 0.42).box(3.2, -2.5, 0.1, 1.8, 0, 0.42).box(3.2, 2.5, 0.1, 1.8, 0, 0.42);
        for (const v of [-1.1, 0, 1.1]) { const h = v ? 0.75 : 0.95; K.coarse().col(AC.warm).box(3.2, v, 0.5, 0.8, 0, h); for (const s of [0, 2]) K.fine().col(AC.detail).pane(K.on(3.2, v, s, 0.25), 0, 0, 0.48, h * 0.75, { arch: true, door: true, mul: [2, 3], fill: 0x5a3322 }); K.coarse(); }
        K.col(AC.roof).curvedRoof(3.2, 0, 0.7, 1.0, 0.95, 0.3, 0.12).curvedRoof(3.2, -1.1, 0.7, 0.9, 0.75, 0.25, 0.1).curvedRoof(3.2, 1.1, 0.7, 0.9, 0.75, 0.25, 0.1);
        K.fine();
        K.col(AC.leaf, 0.8);
        for (const [u, v] of [[1.6, -2.2], [1.6, 2.2], [-2.6, -2.6], [-2.6, 2.6]]) K.tree(u, 0, v, 1.1, 0.4);
    }


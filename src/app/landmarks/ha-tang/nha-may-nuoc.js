    /*  NHÀ MÁY NƯỚC — bể lắng ly tâm (cầu gạt quay), dãy bể lọc chia ngăn, bể
        chứa nước sạch có ống thông hơi, nhà điều hành, bồn hoá chất, đường ống.
        Bản quy hoạch (Dương Đông 2) vẽ cùng sơ đồ bằng nét đứt. */
    function waterPlant(K, s, plan) {
        const base = footY(s.px, s.py, 5);
        K.frame(s.x, base, s.z, 0).dashed(plan ? 0.35 : 0);
        const a = plan ? 0.8 : 1;
        K.coarse().col(AC.line, a);
        for (const v of [-1.9, 1.9]) K.cyl(-3.2, v, 1.3, 0, 0.45, 24, 4);
        K.box(1.0, -1.6, 4.2, 2.4, 0, 0.45).box(1.0, 1.9, 3, 2, 0, 0.55).box(4.6, 0, 2, 1.3, 0, 0.8);
        K.col(AC.roof, a).hip(4.6, 0, 2, 1.3, 0.8, 0.5);
        K.fine().col(AC.detail, 0.8 * a);
        for (const v of [-1.9, 1.9]) {
            K.ell(-3.2, 0.3, v, 0.9, 0.9, 18).ell(-3.2, 0.5, v, 0.15, 0.15, 6);
            K.seg(-3.2 - 1.3, 0.5, v, -3.2 + 1.3, 0.5, v);
        }
        for (let i = 1; i < 3; i++) K.seg(1.0 - 2.1 + i * 1.4, 0.45, -2.8, 1.0 - 2.1 + i * 1.4, 0.45, -0.4);
        K.seg(-1.1, 0.45, -1.6, 3.1, 0.45, -1.6);
        for (const u of [0.2, 1.0, 1.8]) K.seg(u, 0.55, 1.9, u, 0.85, 1.9);
        for (let i = 0; i < 3; i++) K.cyl(6.2, -1.0 + i * 0.6, 0.22, 0, 0.6, 8, 2);
        K.col(AC.water, 0.8 * a).seg(-1.9, 0.25, -1.9, -1.1, 0.25, -1.6).seg(-1.9, 0.25, 1.9, -0.5, 0.25, 1.9).seg(3.1, 0.25, -1.6, 3.6, 0.25, -0.4);
        K.dashed(0);
    }


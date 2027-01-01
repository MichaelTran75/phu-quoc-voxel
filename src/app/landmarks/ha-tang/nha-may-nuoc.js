    /*  NHÀ MÁY NƯỚC — bể lắng ly tâm (cầu gạt quay), dãy bể lọc chia ngăn, bể
        chứa nước sạch có ống thông hơi, nhà điều hành, bồn hoá chất, đường ống.
        Bản quy hoạch (Dương Đông 2) vẽ cùng sơ đồ bằng nét đứt. */
    function waterPlant(K, s, plan) {
        const base = footY(s.px, s.py, 5);
        if (plan) {
            //  Quy hoạch trên sườn đồi: mỗi hạng mục đứng trên nóc cao nhất dưới chân nó,
            //  góc nào hẫng thì có nét đứt dóng thẳng xuống đất.
            K.frame(s.x, 0, s.z, 0).dashed(0.35).coarse().col(AC.line, 0.8);
            const at = (u, v, w, d) => {
                let g = 0;
                for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) g = Math.max(g, K.gy(u + w * i / 4.04, v + d * j / 4.04));
                for (const [p, q] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const x = u + p * w / 2, z = v + q * d / 2, y = K.gy(x, z); if (g - y > 0.05) K.seg(x, y, z, x, g, z); }
                return g + 0.02;
            };
            for (const v of [-1.9, 1.9]) { const g = at(-3.2, v, 1.84, 1.84); K.cyl(-3.2, v, 1.3, g, 0.45, 24, 4).ell(-3.2, g + 0.3, v, 0.9, 0.9, 18); }
            K.box(1.0, -1.6, 4.2, 2.4, at(1.0, -1.6, 4.2, 2.4), 0.45).box(1.0, 1.9, 3, 2, at(1.0, 1.9, 3, 2), 0.55);
            const h = at(4.6, 0, 2, 1.3);
            K.box(4.6, 0, 2, 1.3, h, 0.8).col(AC.roof, 0.8).hip(4.6, 0, 2, 1.3, h + 0.8, 0.5);
            K.fine().col(AC.detail, 0.64);
            for (let i = 0; i < 3; i++) K.cyl(6.2, -1.0 + i * 0.6, 0.22, at(6.2, -1.0 + i * 0.6, 0.3, 0.3), 0.6, 8, 2);
            K.dashed(0);
            return;
        }
        K.frame(s.x, base, s.z, 0);
        const a = 1;
        K.coarse().col(AC.line, a);
        for (const v of [-1.9, 1.9]) { K.fill(FC.white).turn(-3.2, v, [[1.3, 0], [1.3, 0.45], [1.18, 0.45], [1.18, 0.36]], 28, { rings: [0, 1, 2], ribs: 4 }).col(AC.water, a).disc(-3.2, 0.37, v, 1.18, 1.18, 28).col(AC.line, a).fill(FC.white).box(-3.2, v, 2.6, 0.14, 0.45, 0.05).rail([[-4.5, 0.5, v + 0.07], [-1.9, 0.5, v + 0.07]], 0.14, 0.12).coarse().cyl(-3.2, v, 0.16, 0.3, 0.35, 10, 2); }
        K.fill(FC.white).box(1.0, -1.6, 4.2, 2.4, 0, 0.45).box(1.0, 1.9, 3, 2, 0, 0.55).fill(0xb9a27c).box(4.6, 0, 2, 1.3, 0, 0.8);
        { K.fine().col(AC.detail).openings(4.6, 0, 2, 1.3, 0, 0.8, { step: 0.45, ww: 0.28, hh: 0.4, mul: [2, 2] }); for (const u of [-0.4, 1.0, 2.4]) for (const v of [-2.2, -1.0]) K.col(AC.water).slab(u - 0.62, v - 0.52, u + 0.62, v + 0.52, 0.456); K.col(AC.leaf).fill(0x86a953).slab(-0.4, 1.0, 2.4, 2.8, 0.556); K.coarse().col(AC.line); }
        K.col(AC.roof, a).hip(4.6, 0, 2, 1.3, 0.8, 0.5);
        K.fine().col(AC.detail, 0.8 * a);
        for (const v of [-1.9, 1.9]) {
            K.ell(-3.2, 0.3, v, 0.9, 0.9, 18).ell(-3.2, 0.5, v, 0.15, 0.15, 6);
            K.seg(-3.2 - 1.3, 0.5, v, -3.2 + 1.3, 0.5, v);
        }
        for (let i = 1; i < 3; i++) K.seg(1.0 - 2.1 + i * 1.4, 0.45, -2.8, 1.0 - 2.1 + i * 1.4, 0.45, -0.4);
        K.seg(-1.1, 0.45, -1.6, 3.1, 0.45, -1.6);
        for (const u of [0.2, 1.0, 1.8]) K.fill(FC.white).cyl(u, 1.9, 0.06, 0.55, 0.3, 8, 2);
        for (let i = 0; i < 3; i++) K.cyl(6.2, -1.0 + i * 0.6, 0.22, 0, 0.6, 8, 2);
        K.col(AC.water, 0.8 * a).seg(-1.9, 0.25, -1.9, -1.1, 0.25, -1.6).seg(-1.9, 0.25, 1.9, -0.5, 0.25, 1.9).seg(3.1, 0.25, -1.6, 3.6, 0.25, -0.4);
    }


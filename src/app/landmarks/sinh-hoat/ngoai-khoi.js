    /*  TÀU NGOÀI KHƠI — tàu hàng, du thuyền, tàu câu mực, thuyền buồm đi chậm theo
        các luồng cong băng qua vùng biển trống. Luồng dò một lần lúc dựng: cả dải
        rộng hai bên phải là nước, các luồng cách xa nhau.

        CỠ KÝ HIỆU: nhìn toàn đảo thì một con tàu dài 400 m chưa tới 5 điểm ảnh, nên
        tàu được phóng to cho không bao giờ ngắn hơn `px` điểm ảnh; lại gần thì thu
        về cỡ thật của nó. */
    const symU = (unit, px, cap) => VW < 2 ? unit : Math.min(cap, Math.max(unit, px * (camera.right - camera.left) / camera.zoom / VW));
    //  Vòng tròn bán kính r quanh (x, z) có nằm trọn trên nước, trong khung bản đồ?
    const openSea = (x, z, r) => {
        if (Math.abs(x) > CX - 6 || Math.abs(z) > CZ - 6) return false;
        for (let q = r; q > 1; q -= 14) for (let k = 0; k < 8; k++) if (isLand(x + CX + Math.cos(k * 0.785) * q, z + CZ + Math.sin(k * 0.785) * q)) return false;
        return !isLand(x + CX, z + CZ);
    };
    const SHIPS = [];                                       // [x, z] từng tàu, cho cá voi tránh
    function offshoreShips(A) {
        const KIND = {
            cargo: { s: 4.4, px: 27, v: 2.4, w: 0.17 }, cruise: { s: 4.0, px: 26, v: 2.8, w: 0.19 },
            fish: { s: 1.9, px: 15, v: 1.3, w: 0.3 }, sail: { s: 1.9, px: 15, v: 1.1, w: 0.18 }
        };
        const want = ['cargo', 'cruise', 'fish', 'cargo', 'sail', 'fish', 'cargo', 'fish', 'cruise', 'sail', 'fish'], V = [];
        let miss = 0;
        _sd = 77123;
        for (let i = 0; i < 6000 && V.length < want.length; i++) {
            const near = 1 - 0.55 * Math.min(1, miss++ / 500);              // dò mãi không được thì nhận luồng ngắn hơn, sát nhau hơn
            const big = KIND[want[V.length]].s > 3, x0 = rnd(-470, 470), z0 = rnd(-980, 980), a = rnd(0, 6.283), len = (big ? rnd(520, 1300) : rnd(260, 620)) * near, bend = rnd(-0.16, 0.16) * len;
            const x1 = x0 + Math.cos(a) * len, z1 = z0 + Math.sin(a) * len;
            if (Math.abs(x1) > 480 || Math.abs(z1) > 990) continue;
            const n = 26, P = [];
            for (let k = 0; k <= n; k++) {
                const t = k / n, b = 4 * t * (1 - t) * bend, x = x0 + (x1 - x0) * t - Math.sin(a) * b, z = z0 + (z1 - z0) * t + Math.cos(a) * b;
                if (!openSea(x, z, big ? 44 : 28) || V.some(v => v.path.pts.some(p => Math.hypot(p[0] - x, p[2] - z) < (big && v.big ? 62 : 46) * near))) break;
                P.push([x, 0, z]);
            }
            if (P.length > n) miss = 0, V.push({ k: want[V.length], big, path: Object.assign(lengthPath(P), { pts: P }), at: rnd(0.15, 0.85) });
        }
        const F = {};
        for (const v of V) { const f = F[v.k] = F[v.k] || { n: 0 }; v.f = f; v.i = f.n++; v.p = [0, 0]; SHIPS.push(v.p); }
        for (const k in F) F[k].fleet = fleet(A, F[k].n, K => MODEL[k](K, k === 'fish'));
        const W = linePool(V.length * 8, i => rgba(AC.wake, i % 8 < 4 ? 0.85 : 0.5));
        A.group.add(W.mesh);
        for (const v of V) {
            const w = KIND[v.k].w, e = -0.95, S = v.wake = [];
            for (const q of [-1, 1]) S.push(0.75, 0, q * w * 0.8, -0.2, 0, q * w * 2.1, e, 0, q * w * 0.7, e - 1.1, 0, q * w * 1.5);
            for (const q of [-1, 1]) S.push(-0.2, 0, q * w * 2.1, -1.1, 0, q * w * 3.2, e - 0.2, 0, q * w * 0.25, e - 1.7, 0, q * w * 0.5);
        }
        A.upd.push(tt => {
            const y = SEA_Y() + 0.03;
            for (let i = 0; i < V.length; i++) {
                const v = V[i], K = KIND[v.k], L = v.path.len, d = (v.at * L + tt * K.v) % L;
                pathAt(v.path, d, _pp);
                //  Hai đầu luồng: hiện ra và khuất đi từ từ.
                const s = symU(K.s, K.px / 2.05, K.s * 9) * Math.min(1, d / 50, (L - d) / 50);
                v.p[0] = _pp[0]; v.p[1] = _pp[2];
                v.f.fleet.set(v.i, _pp[0], y + Math.sin(tt * 0.8 + i) * 0.008 * s, _pp[2], _pp[3], _pp[4], s);
                pen.at(W.arr, i * 48).frame(_pp[0], y, _pp[2], _pp[3], _pp[4], s).shape(v.wake);
            }
            for (const k in F) F[k].fleet.moved();
            W.moved();
        });
    }
    //  Tàu hàng: thân sẫm, sáu khoang container xếp so le, đài chỉ huy và ống khói phía lái.
    MODEL.cargo = K => {
        K.coarse().col(AC.red).fill(0x3c5568).hull([[-1, 0.15, 0.15, -0.08], [-0.8, 0.17, 0.13, -0.08], [0.62, 0.17, 0.13, -0.08], [0.86, 0.1, 0.18, -0.07], [1.05, 0, 0.22, -0.02]], { k: 0.85, deck: 0x8a5a46 });
        const C = [0xb5533f, 0x4f7f9c, 0xc79a4a, 0x5f8a62, 0xb9b2a2, 0x9a4a3c];
        K.col(AC.line);
        for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) K.fill(C[(i * 5 + j * 2) % 6]).block(-0.46 + i * 0.2, (j - 1) * 0.1, 0.18, 0.094, 0.12, 0.09 + 0.06 * ((i * 7 + j * 3) % 3));
        for (let i = 0; i < 6; i++) K.seg(-0.55 + i * 0.2, 0.24, -0.147, -0.55 + i * 0.2, 0.24, 0.147);
        K.fill(FC.marble).box(-0.76, 0, 0.16, 0.3, 0.12, 0.3).fill(FC.glass).block(-0.755, 0, 0.18, 0.32, 0.33, 0.045).fill(FC.red).block(-0.92, 0, 0.09, 0.1, 0.12, 0.28);
        K.seg(-0.76, 0.42, 0, -0.76, 0.56, 0);
    };
    //  Du thuyền: thân trắng, bốn tầng khoang lùi dần có dải kính, hồ bơi, ống khói vát.
    MODEL.cruise = K => {
        K.coarse().col(AC.line).fill(FC.marble).hull([[-1, 0.15, 0.16, -0.07], [-0.7, 0.18, 0.15, -0.07], [0.55, 0.18, 0.15, -0.07], [0.85, 0.09, 0.19, -0.06], [1.05, 0, 0.23, 0]], { k: 0.8, deck: 0xb99468 });
        for (let i = 0; i < 4; i++) {
            const u0 = -0.86 + i * 0.05, u1 = 0.62 - i * 0.1, b = 0.165 - i * 0.012, y = 0.14 + i * 0.07, q = (e, f) => [[u0 + e, -b + e], [u1 - e, -b + e], [u1 + 0.07 - e, 0], [u1 - e, b - e], [u0 + e, b - e]].map(p => [p[0], f, p[1]]);
            const lo = q(0.006, y), hi = q(0.006, y + 0.045), c = [0, y, 0];
            K.fill(FC.glass); for (let k = 0; k < 5; k++) K.face([lo[k], lo[(k + 1) % 5], hi[(k + 1) % 5], hi[k]], c, 0);
            const L0 = q(0, y + 0.045), L1 = q(0, y + 0.07);
            K.fill(FC.marble); for (let k = 0; k < 5; k++) K.face([L0[k], L0[(k + 1) % 5], L1[(k + 1) % 5], L1[k]], c, 0);
            K.face(L1, null, 0).poly(L1, true);
        }
        K.fill(0x5fa9c4).face([[-0.02, 0.424, -0.06], [0.2, 0.424, -0.06], [0.2, 0.424, 0.06], [-0.02, 0.424, 0.06]], null, 0);
        K.col(AC.blue).fill(FC.blue); for (const s of [-1, 1]) K.face([[-0.6, 0.42, s * 0.05], [-0.4, 0.42, s * 0.05], [-0.5, 0.6, s * 0.04], [-0.64, 0.6, s * 0.04]], [-0.5, 0.5, 0], 0);
        K.face([[-0.4, 0.42, -0.05], [-0.4, 0.42, 0.05], [-0.5, 0.6, 0.04], [-0.5, 0.6, -0.04]], [-0.7, 0.5, 0], 0).face([[-0.5, 0.6, -0.04], [-0.5, 0.6, 0.04], [-0.64, 0.6, 0.04], [-0.64, 0.6, -0.04]], null, 0).poly([[-0.4, 0.42, 0], [-0.5, 0.6, 0], [-0.64, 0.6, 0]]);
    };

    /*  VINPEARL SAFARI — cổng chào theo ảnh (Wikimedia Commons): hai chòi mái tranh dốc
        đứng, dãy quầy vé nối giữa, biển hiệu tán cây + bảng chữ SAFARI. Phía sau, theo
        các điểm OSM: vườn thú đi bộ (voi, hà mã, sư tử trắng, lạc đà, hồng hạc, sân khấu
        thú) và vòng xe buýt qua khu hươu nai, hổ, gấu, sư tử, tê giác, hươu cao cổ theo
        đúng thứ tự trạm. Góc đông thu ngắn cho vòng đường nằm trên một bậc đất; thú vẽ
        to hơn thật nhiều lần, số con vẽ phỏng theo. */
    function safari(K, A, s) {
        const O = lonLatToPx(103.8906, 10.3340);
        K.frame(s.x, 0, s.z, -Math.PI / 2).coarse().col(AC.line);
        const gG = Math.max(K.gy(0, -2.1), K.gy(0, 2.1), K.gy(0, 0));
        const mix = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
        for (const zs of [-1, 1]) {
            const z = zs * 2.1, ye = gG + 0.6, yt = gG + 2.7;
            K.coarse().col(AC.warm).box(0, z, 1.6, 2.2, gG, 0.6);
            for (const s of [0, 2]) K.fine().col(AC.trunk).pane(K.on(0, z, s, 0.8), 0, gG, 0.8, 0.5, { arch: 0.5, door: true, mul: [4, 2], fill: 0x3a2f20 });
            for (const a of [-0.92, 0.92]) for (const b of [-1.2, -0.4, 0.4, 1.2]) K.coarse().col(AC.trunk).pillar(a, z + b, 0.05, gG, 0.66);
            K.thatch(0, z, 1.6, 2.2, ye, yt - ye, 0.28, 0.4, 1.4).coarse().col(AC.trunk).box(0, z, 0.3, 1.5, yt, 0.12);
        }
        K.coarse().col(AC.warm).box(0, 0, 1.2, 2.0, gG, 0.75);                 // dãy quầy vé nối hai chòi
        for (const w of [-0.66, -0.22, 0.22, 0.66]) K.fine().col(AC.detail).pane(K.on(0, 0, 0, 0.6), w, gG + 0.28, 0.34, 0.3, { mul: [2, 1] });
        K.coarse().col(AC.trunk).fill(FC.wood).box(0.68, 0, 0.16, 1.9, gG + 0.22, 0.04).thatch(0, 0, 1.2, 1.7, gG + 0.75, 0.55, 0.16, 0.1, 1.9);
        const crown = Array.from({ length: 19 }, (_, i) => { const q = i / 18; return [0.82, gG + 2.2 + 0.55 * Math.sin(q * Math.PI) * (1 + 0.1 * Math.sin(q * Math.PI * 7)), -0.95 + 1.9 * q]; });
        K.coarse().col(AC.green).fill(FC.leaf); for (let i = 0; i < 18; i++) K.face([crown[i], crown[i + 1], [0.82, gG + 2.1, crown[i + 1][2]], [0.82, gG + 2.1, crown[i][2]]], [0, gG + 2, 0], 0);   // biển hiệu: tán cây
        K.poly(crown).cast(crown).col(AC.trunk); for (const w of [-0.6, 0.6]) K.box(0.78, w, 0.07, 0.07, gG + 0.75, 1.4);
        K.col(AC.warm).sign(K.on(0, 0, 0, 0.83), -0.85, 0.85, gG + 1.55, gG + 2.12, 0x6b4d33, 0.01, 'SAFARI');
        mapFrame(K, O[0], O[1], 0);
        //  Thú bốn chân nói chung: thân, cổ, đầu, chân, đuôi theo tỉ lệ từng loài.
        const beast = o => (u, v, sc) => {
            const g = K.gy(u, v), p = (a, b, c) => [u + a * sc, g + b * sc, v + (c || 0) * sc], H = o.h, r = o.r;
            K.fine().col(AC.detail).fill(o.hex); tube(p(0, H), p(o.l, H * 0.97), r * sc, r * 0.9 * sc, 4); tube(p(0.05, H + r * 0.3), p(-o.n[0], H + o.n[1]), r * 0.62 * sc, r * 0.45 * sc, 2);
            if (o.mane) { K.fill(o.mane); tube(p(-o.n[0] * 0.55, H + o.n[1] * 0.8), p(-o.n[0] * 1.1, H + o.n[1]), r * 0.95 * sc, r * 0.8 * sc, 2); K.fill(o.hex); }
            tube(p(-o.n[0] * 0.9, H + o.n[1]), p(-o.n[0] - o.m, H + o.n[1] - 0.06), r * 0.5 * sc, r * 0.26 * sc, 2);
            for (const [a, c] of [[0.05, 1], [0.05, -1], [o.l * 0.95, 1], [o.l * 0.95, -1]]) tube(p(a, H * 0.9, c * r * 0.5), p(a, 0, c * r * 0.5), r * (o.leg || 0.3) * sc, r * (o.leg || 0.3) * 0.7 * sc, 1);
            K.seg(...p(o.l + r * 0.5, H), ...p(o.l + r * 1.3, H * 0.45));
            if (o.horn) K.keep(() => { K.fill(0xe9e0c8); tube(p(-o.n[0] - o.m * 0.8, H + o.n[1]), p(-o.n[0] - o.m * 1.15, H + o.n[1] + 0.26), 0.05 * sc, 0.012 * sc, 1); });
            if (o.antler) for (const c of [-1, 1]) K.col(AC.trunk).seg(...p(-o.n[0], H + o.n[1] + 0.05, 0), ...p(-o.n[0] + 0.12, H + o.n[1] + 0.4, c * 0.16)).seg(...p(-o.n[0] + 0.06, H + o.n[1] + 0.22, c * 0.08), ...p(-o.n[0] - 0.12, H + o.n[1] + 0.36, c * 0.2));
            if (o.hump) for (const a of o.hump) tube(p(a, H + r * 0.5), p(a + 0.02, H + r * 1.75), r * 0.6 * sc, r * 0.2 * sc, 2);
            if (o.stripe) { K.fine().col(o.stripe); for (let i = 0; i < 7; i++) { const a = o.l * (0.06 + i * 0.145); for (const c of [-1, 1]) K.seg(...p(a, H + r * 0.85, c * r * 0.5), ...p(a + 0.03, H - r * 0.4, c * r * 0.88)); } }
        };
        const deer = beast({ h: 0.62, l: 0.62, r: 0.15, n: [0.2, 0.36], m: 0.2, leg: 0.2, hex: 0xa9744a, antler: 1 });
        const zebra = beast({ h: 0.66, l: 0.8, r: 0.2, n: [0.28, 0.34], m: 0.26, leg: 0.24, hex: 0xe8e2d2, stripe: 0x2f2d2a });
        const tiger = beast({ h: 0.46, l: 0.92, r: 0.2, n: [0.2, 0.14], m: 0.18, leg: 0.34, hex: 0xd0853a, stripe: 0x33271c });
        const lion = beast({ h: 0.48, l: 0.9, r: 0.21, n: [0.22, 0.2], m: 0.18, leg: 0.34, hex: 0xc79c58, mane: 0x7d4f27 });
        const whiteLion = beast({ h: 0.48, l: 0.9, r: 0.21, n: [0.22, 0.2], m: 0.18, leg: 0.34, hex: 0xe9dfc9, mane: 0xd8c39a });
        const bear = beast({ h: 0.46, l: 0.74, r: 0.29, n: [0.2, 0.12], m: 0.2, leg: 0.36, hex: 0x3d3530 });
        const rhino = beast({ h: 0.62, l: 1.2, r: 0.36, n: [0.32, 0.02], m: 0.36, leg: 0.34, hex: 0x8f8c84, horn: 1 });
        const hippo = beast({ h: 0.4, l: 1.0, r: 0.35, n: [0.28, 0.06], m: 0.3, leg: 0.3, hex: 0x857579 });
        const camel = beast({ h: 0.8, l: 0.85, r: 0.22, n: [0.42, 0.42], m: 0.24, leg: 0.24, hex: 0xc9a066, hump: [0.28, 0.62] });
        const flamingo = (u, v, sc) => { const g = K.gy(u, v) + 0.03; K.fine().col(AC.red).seg(u, g, v, u, g + 0.42 * sc, v).seg(u + 0.05, g, v, u + 0.03, g + 0.42 * sc, v).fill(0xe58f92); tube([u - 0.12 * sc, g + 0.48 * sc, v], [u + 0.18 * sc, g + 0.44 * sc, v], 0.1 * sc, 0.04 * sc, 2); K.curve(t => [u - 0.12 * sc - 0.12 * sc * Math.sin(t * 4), g + (0.5 + 0.36 * t) * sc, v], 6); };
        const tube = (A0, B0, r0, r1, n) => { const dy = B0[1] - A0[1], up = Math.abs(dy) > Math.hypot(B0[0] - A0[0], B0[2] - A0[2]); K.surf((a, b) => { const t = b * Math.PI * 2, r = (r0 + (r1 - r0) * a) * (0.82 + 0.18 * Math.sin(a * Math.PI)), p = [0, 1, 2].map(k => A0[k] + (B0[k] - A0[k]) * a); return up ? [p[0] + Math.cos(t) * r, p[1], p[2] + Math.sin(t) * r] : [p[0], p[1] + Math.sin(t) * r, p[2] + Math.cos(t) * r * 0.85]; }, n || 3, 7, 0, 7, [(A0[0] + B0[0]) / 2, (A0[1] + B0[1]) / 2, (A0[2] + B0[2]) / 2]); };
        const giraffe = (u, v, sc) => {
            const g = K.gy(u, v), p = (a, b, c) => [u + a * sc, g + b * sc, v + (c || 0) * sc];
            K.fine().col(AC.warm).fill(0xc79a55); tube(p(0, 1.0), p(0.95, 0.88), 0.2 * sc, 0.17 * sc, 5); tube(p(0.05, 1.05), p(-0.3, 1.95), 0.12 * sc, 0.06 * sc, 4); tube(p(-0.24, 2.0), p(-0.6, 1.9), 0.075 * sc, 0.04 * sc, 3);
            for (const [a, c] of [[0.08, 0.1], [0.08, -0.1], [0.85, 0.1], [0.85, -0.1]]) tube(p(a, 0.95, c), p(a, 0, c), 0.055 * sc, 0.03 * sc, 2);
            K.seg(...p(-0.28, 2.05, 0.03), ...p(-0.28, 2.18, 0.04)).seg(...p(-0.28, 2.05, -0.03), ...p(-0.28, 2.18, -0.04)).seg(...p(0.95, 0.95), ...p(1.08, 0.55));
            K.micro().fill(0x7a4f2a); for (let i = 0; i < 14; i++) { const a = 0.08 + 0.8 * ((i * 0.37) % 1), t = i % 2 ? 1 : -1, y = 0.86 + 0.2 * ((i * 0.61) % 1); K.poly([p(a, y, t * 0.17), p(a + 0.08, y + 0.02, t * 0.17), p(a + 0.07, y + 0.09, t * 0.16), p(a - 0.01, y + 0.08, t * 0.16)], true); }
        };
        const elephant = (u, v, sc) => {
            const g = K.gy(u, v), p = (a, b, c) => [u + a * sc, g + b * sc, v + (c || 0) * sc];
            K.fine().col(AC.detail).fill(0x8d8a80); tube(p(0.1, 0.78), p(1.45, 0.76), 0.36 * sc, 0.32 * sc, 6); tube(p(0.2, 0.92), p(-0.3, 0.84), 0.27 * sc, 0.18 * sc, 4); tube(p(-0.28, 0.82), p(-0.42, 0.1), 0.1 * sc, 0.04 * sc, 4);
            for (const [a, c] of [[0.25, 0.17], [0.25, -0.17], [1.25, 0.17], [1.25, -0.17]]) tube(p(a, 0.62, c), p(a, 0, c), 0.12 * sc, 0.1 * sc, 2);
            for (const s of [-1, 1]) { K.fill(0x7c796f).plate([p(0.05, 1.12, s * 0.2), p(0.28, 1.08, s * 0.38), p(0.3, 0.75, s * 0.42), p(0.1, 0.6, s * 0.3)], p(0, 0.9)); K.keep(() => K.col(AC.line).seg(...p(-0.3, 0.7, s * 0.1), ...p(-0.55, 0.6, s * 0.12))); }
            K.seg(...p(1.48, 0.8), ...p(1.6, 0.35));
        };
        //  Bốn chân phải cùng một bậc: dịch con thú ít nhất có thể tới chỗ bằng.
        const stand = (fn, u, v, sc) => {
            const flat = (x, z) => { const g = K.gy(x, z); return [-0.1, 0.4, 0.9, 1.45].every(a => [-0.35, 0, 0.35].every(c => K.gy(x + a * sc, z + c * sc) === g)); };
            for (let r = 0; r <= 2; r += 0.2) for (let k = 0; k < (r ? 12 : 1); k++) { const x = u + r * Math.cos(k * 0.5236), z = v + r * Math.sin(k * 0.5236); if (flat(x, z)) return fn(x, z, sc); }
            return fn(u, v, sc);
        };
        //  Hồ nước, chuồng có rào cọc quanh vườn thú đi bộ.
        const pond = (u, v, a, b) => { const y = K.gy(u, v); K.coarse().col(AC.line).fill(0xcdbb90).disc(u, y + 0.014, v, a + 0.16, b + 0.14, 20).col(AC.water).fill(0x7fb4c9).disc(u, y + 0.03, v, a, b, 20).fine().col(AC.wake, 0.8).ell(u - a * 0.2, y + 0.036, v, a * 0.4, b * 0.3, 10); };
        const pen = (u, v, a, b, hex) => {
            const y = K.gy(u, v), n = Math.round((a + b) * 3), P = i => { const t = i / n * Math.PI * 2, c = Math.cos(t), q = Math.sin(t); return [u + a * Math.sign(c) * Math.pow(Math.abs(c), 0.7), v + b * Math.sign(q) * Math.pow(Math.abs(q), 0.7)]; };
            K.fine().col(AC.detail, 0.4).fill(hex); for (let i = 0; i < n; i++) K.face([[u, y + 0.012, v], [P(i)[0], y + 0.012, P(i)[1]], [P(i + 1)[0], y + 0.012, P(i + 1)[1]]], null, 0);
            for (let i = 0; i < n; i++) { const [x, z] = P(i), g = K.gy(x, z); K.col(AC.trunk).box(x, z, 0.05, 0.05, g, 0.42); }
            for (const h of [0.2, 0.38]) K.col(AC.trunk, 0.9).drape(t => P(t * n), n, h);
        };
        pen(-9.2, -2.9, 2.5, 1.8, 0xd6bf8c); pen(-4.9, -3.2, 1.7, 1.5, 0xc9c08c); pen(-0.9, 0.2, 1.5, 1.2, 0xd2c790); pen(0.9, -2.9, 1.6, 1.1, 0xdcc896);
        pond(-8.3, -3.7, 0.9, 0.5); pond(-4.5, -2.8, 1.05, 0.75); pond(-2.0, -7.0, 1.2, 0.7); pond(-7.0, 6.9, 1.5, 0.8); pond(1.0, 6.6, 1.0, 0.6);
        //  Vòng xe buýt tham quan.
        const LOOP = ringOf([[-2.2, 3.8], [-4.7, 3.1], [-6.5, 3.3], [-8.9, 3.5], [-11.7, 1.9], [-13.5, 1.6], [-15.2, 3.4], [-15.4, 5.6], [-15.2, 8.7], [-10.8, 9.9], [-7.0, 10.6], [-3, 10.8], [1.4, 10.7], [4.3, 9.8], [5.7, 7.2], [5.0, 4.3], [2.6, 3.7]]);
        pathway(K, LOOP, 110, 0.52, 0xd9cdb2);
        for (const P of [[[1.7, -9.4], [0.4, -6.6], [-1.2, -5.2], [-2.8, -1.4], [-2.4, 1.4], [-2.2, 3.6]], [[-2.9, -1.2], [-6.6, -0.7], [-9.4, -0.5]], [[0.4, -6.6], [3.4, -7.4], [4.7, -8.2]]]) pathway(K, lineOf(P), P.length * 5, 0.34, 0xe6dcc4);
        const put = (fn, sc, L) => { for (const [u, v] of L) stand(fn, u, v, sc); };
        put(elephant, 1.15, [[-10.6, -3.3], [-9.6, -2.1]]); put(hippo, 1.2, [[-5.9, -3.7], [-5.6, -2.3]]); put(whiteLion, 1.15, [[-1.7, 0.0], [-0.6, 0.6]]); put(camel, 1.15, [[0.0, -3.1], [1.1, -2.7]]);
        put(deer, 1.25, [[-4.6, 4.6], [-5.8, 4.9], [-7.4, 4.8], [-6.4, 2.0], [-7.9, 2.1]]); put(tiger, 1.3, [[-13.2, 3.2], [-12.0, 3.6]]); put(bear, 1.2, [[-13.3, 5.4], [-12.2, 5.7]]);
        put(lion, 1.3, [[-13.4, 8.0], [-12.2, 7.6], [-11.3, 8.3]]); put(rhino, 1.25, [[-9.5, 8.6], [-8.3, 8.0]]); put(zebra, 1.25, [[-4.9, 8.9], [-3.6, 8.4], [-3.9, 7.0], [-2.4, 9.3]]);
        put(giraffe, 1.25, [[-0.6, 8.3], [2.3, 8.2], [3.2, 5.9], [-0.7, 5.4]]);
        K.coarse(); for (const [u, v] of [[-2.8, -7.1], [-2.2, -6.8], [-1.6, -7.2], [-1.3, -6.7], [-2.4, -7.4], [-1.9, -7.3]]) flamingo(u, v, 1.1);
        //  Sân khấu thú: khán đài bậc nửa vòng, mái che trắng; nhà hàng mái tranh; trạm xe.
        { const u = 5.6, v = -8.6, y = Math.max(...[-1.4, 0, 1.4].flatMap(a => [-1.2, 0, 1.2].map(b => K.gy(u + a, v + b))));
            K.coarse().col(AC.line).fill(0xd8c592).disc(u, y + 0.03, v, 0.75, 0.75, 20);
            for (let r = 0; r < 4; r++) { const R0 = 0.9 + r * 0.2, R1 = R0 + 0.2, h = 0.1 * (r + 1), at = (i, R) => [u + Math.cos(-0.35 + i / 14 * 3.84) * R, v + Math.sin(-0.35 + i / 14 * 3.84) * R]; K.fine().col(AC.line).fill(0xd9d2c0); for (let i = 0; i < 14; i++) { const a = at(i, R0), b = at(i + 1, R0), c = at(i + 1, R1), d = at(i, R1); K.face([[a[0], y + h, a[1]], [b[0], y + h, b[1]], [c[0], y + h, c[1]], [d[0], y + h, d[1]]], null, 0).face([[a[0], y + h - 0.1, a[1]], [b[0], y + h - 0.1, b[1]], [b[0], y + h, b[1]], [a[0], y + h, a[1]]], [u, y - 2, v + 9], 0).seg(a[0], y + h, a[1], b[0], y + h, b[1]); if (r === 3) K.face([[d[0], y, d[1]], [c[0], y, c[1]], [c[0], y + h, c[1]], [d[0], y + h, d[1]]], [u, y, v], 0).seg(d[0], y + h, d[1], c[0], y + h, c[1]); } }
            for (let i = 0; i < 5; i++) { const a = -0.35 + (i + 0.5) / 5 * 3.84, x = u + Math.cos(a) * 1.35, z = v + Math.sin(a) * 1.35; K.coarse().col(AC.line).pillar(u + Math.cos(a) * 1.72, v + Math.sin(a) * 1.72, 0.035, y, 1.25).fill(0xf1ebdc).turn(x, z, [[0.55, y + 1.15], [0.2, y + 1.35], [0, y + 1.75]], 6, { rings: [0], ribs: 6 }); } }
        { const u = 1.5, v = 1.6, y = Math.max(...[-0.9, 0.9].flatMap(a => [-0.7, 0.7].map(b => K.gy(u + a, v + b)))); K.coarse().col(AC.warm).box(u, v, 1.7, 1.2, y, 0.5).fine().col(AC.detail).openings(u, v, 1.7, 1.2, y, 0.5, { sides: [0, 1, 2, 3], step: 0.4, ww: 0.26, hh: 0.3, sill: 0.1, mul: [2, 1] }).coarse().thatch(u, v, 1.7, 1.2, y + 0.5, 0.8, 0.24, 0.3, 1.0); }
        for (const [u, v] of [[-2.2, 3.0], [-8.4, 4.3], [-14.2, 2.6], [3.6, 9.2]]) { const y = K.gy(u, v); K.coarse().col(AC.trunk); for (const a of [-0.35, 0.35]) K.pillar(u + a, v, 0.035, y, 0.55); K.thatch(u, v, 0.85, 0.45, y + 0.55, 0.3, 0.1); }
        //  Cây rải trong vườn, tránh đường, chuồng, hồ và chỗ thú đứng.
        const keep = [[-9.2, -2.9, 2.8], [-4.9, -3.2, 2], [-0.9, 0.2, 1.8], [0.9, -2.9, 1.9], [-2, -7, 1.6], [-7, 6.9, 1.8], [1, 6.6, 1.3], [5.6, -8.6, 2.4], [1.5, 1.6, 1.6], [1.7, -10.4, 3.6], [-12.7, 3.8, 1.5], [-12.7, 5.6, 1.4], [-12.2, 8, 1.7], [-8.8, 8.3, 1.5], [-3.8, 8.4, 1.8], [2.6, 7.4, 1.6], [-6, 4.8, 1.7], [-6.9, 2, 1.3], [-0.6, 7, 1.7]];
        const near = Array.from({ length: 80 }, (_, i) => LOOP(i / 80));
        for (let i = 0, n = 0; i < 260 && n < 62; i++) {
            const u = -17.4 + 24 * hashOf(i + 401), v = -9.5 + 22 * hashOf(i + 907);
            if (keep.some(([a, b, r]) => Math.hypot(u - a, v - b) < r) || near.some(p => Math.hypot(u - p[0], v - p[1]) < 0.75) || Math.abs(u + 1.2) < 1.4 && v < 4) continue;
            n++; const h = 0.95 + 0.6 * hashOf(i + 55); K.coarse(); if (i % 5 === 0) K.palm(u, K.gy(u, v), v, h * 1.15, 0.15, hashOf(i) * 6.28); else K.tree(u, K.gy(u, v), v, h, h * 0.36);
        }
        //  Ba xe buýt chạy chậm quanh vòng.
        const N = 3, F = fleet(A, N, K => {
            K.coarse().col(AC.line).fill(0x6f8f4e).box(0, 0, 0.86, 0.34, 0.08, 0.36).fill(0xf0ead8).box(0, 0, 0.8, 0.3, 0.44, 0.03).fine().col(AC.detail).openings(0, 0, 0.86, 0.34, 0.08, 0.36, { sides: [0, 1, 2, 3], step: 0.17, ww: 0.13, hh: 0.14, sill: 0.17, mul: [1, 1], fill: FC.glass });
            for (const u of [-0.26, 0.26]) for (const v of [-0.175, 0.175]) K.fine().col(AC.line).fill(0x3a3a38).plate(Array.from({ length: 8 }, (_, i) => [u + 0.08 * Math.cos(i * Math.PI / 4), 0.08 + 0.08 * Math.sin(i * Math.PI / 4), v]), [u, 0, 0]);
        });
        const ox = O[0] - CX, oz = O[1] - CZ, Q = 400, tab = Array.from({ length: Q }, (_, i) => { const [u, v] = LOOP(i / Q), [a, b] = LOOP((i + 1) / Q), l = Math.hypot(a - u, b - v) || 1; return [ox + u, K.gy(u, v) + 0.03, oz + v, (a - u) / l, (b - v) / l]; });
        A.upd.push(t => { for (let i = 0; i < N; i++) { const f = ((t * 0.0045 + i / N) % 1) * Q, k = Math.floor(f), s = f - k, a = tab[k], b = tab[(k + 1) % Q]; F.set(i, a[0] + (b[0] - a[0]) * s, a[1], a[2] + (b[2] - a[2]) * s, a[3], a[4], 1); } F.moved(); });
    }


    /*  CẦU HÔN (Marco Casamonti / Archea Associati, F&M Ingegneria). Mặt bằng theo đường bao
        OSM (relation 20340998), dáng theo ảnh Wikimedia Commons và thuyết minh thiết kế:
          · đê đá hình cung ôm vụng nước, mặt đê lát đá xám có gờ thép nâu; hai nhà hàng
            Mr. Bridge (bắc) và Mrs. Bridge (nam) mái cong lát đá mọc lên từ mặt đê;
          · mỗi đầu cầu tách thành hai dải dầm hộp thép nâu, chụm lại ở mũi rồi dừng, hai mũi
            không chạm nhau; dải thứ ba thấp hơn đi liền từ bắc sang nam làm chỗ chụp ảnh;
          · chân đôi chữ V, cặp sát mũi ngả về phía khe;
          · sân khấu tròn "Nụ hôn của biển": ba vòm lồng nhau nhỏ dần về phía biển.
        Bề ngang đúng tỉ lệ bản đồ, chiều cao phóng khoảng 1,6 lần như địa hình. */
    const LLZ = (a, b) => { const [x, y] = lonLatToPx(104 + a / 1e5, 10 + b / 1e5); return [x - CX, y - CZ]; };      // phần trăm nghìn độ
    const LLs = s => s.trim().split(/\s+/).map(q => LLZ(...q.split(',').map(Number)));
    const lerp3 = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
    //  Đường mượt Catmull–Rom qua các điểm (mấy chiều cũng được), chia đều n đoạn theo chiều dài.
    function smoothLine(P, n) {
        const D = [], N = P.length, at = i => P[Math.max(0, Math.min(N - 1, i))];
        for (let i = 0; i < N - 1; i++) for (let k = 0; k < 12; k++) {
            const t = k / 12, a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
            D.push(b.map((_, j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)));
        }
        D.push(P[N - 1]);
        const L = [0];
        for (let i = 1; i < D.length; i++) L.push(L[i - 1] + Math.hypot(D[i][0] - D[i - 1][0], D[i][1] - D[i - 1][1]));
        const out = [];
        for (let i = 0, j = 0; i <= n; i++) { const d = L[L.length - 1] * i / n; while (j < L.length - 2 && L[j + 1] < d) j++; out.push(lerp3(D[j], D[j + 1], Math.min(1, (d - L[j]) / (L[j + 1] - L[j] || 1)))); }
        return out;
    }
    //  Dải mặt giữa hai đường cùng số điểm A, B ([x, y, z]).
    function loft(K, A, B, hex, ctr) { K.fill(hex); for (let i = 1; i < A.length; i++) K.face([A[i - 1], A[i], B[i], B[i - 1]], ctr ? ctr(i) : null, 0); return K; }
    //  Dừa nhỏ đúng tỉ lệ: thân một nét, tàu lá gập đôi.
    function tinyPalm(K, x, y, z, h, rot) {
        const lx = Math.cos(rot) * h * 0.14, lz = Math.sin(rot) * h * 0.14, T = [x + lx, y + h, z + lz], w = h * 0.03;
        K.fine().col(AC.trunk).face([[x - w, y, z + w], [x + w, y, z - w], [T[0] + w * 0.5, T[1], T[2] - w * 0.5], [T[0] - w * 0.5, T[1], T[2] + w * 0.5]], null, 0).seg(x, y, z, ...T).col(AC.leaf);
        for (let i = 0; i < 8; i++) {
            const a = rot + i * 0.785, c = Math.cos(a), s = Math.sin(a), r = h * (i % 2 ? 0.42 : 0.36), M = [T[0] + c * r * 0.55, T[1] + h * 0.09, T[2] + s * r * 0.55], E = [T[0] + c * r, T[1] - h * 0.12, T[2] + s * r], q = h * 0.07;
            K.face([T, [M[0] - s * q, M[1], M[2] + c * q], E, [M[0] + s * q, M[1], M[2] - c * q]], null, 0).seg(...T, ...M).seg(...M, ...E);
        }
        K.cast([T, ...[0, 1, 2, 3, 4, 5].map(i => [T[0] + Math.cos(i * 1.05) * h * 0.28, T[1] - h * 0.04, T[2] + Math.sin(i * 1.05) * h * 0.28])]);
    }
    const BRONZE = 0xa0654a, PAVE = 0xc9c1b2, ROCK = 0xa8795c;

    function kissBridge(K, A) {
        const SY = SEA_Y(), YD = SY + 0.36, pc = LLZ(375.5, 2807.5);
        K.frame(pc[0], 0, pc[1], Math.PI * 0.93).frame(0, 0, 0, 0);
        K.nofoot(() => {
            //  ── đê đá ── mép biển O, mép vụng I; `cut`: tỉ lệ chiều dài còn mặt đê, sau đó chỉ còn mỏm đá thấp dưới gầm cầu.
            const mole = (O, I, cut, sd) => {
                const N = 64, a = smoothLine(LLs(O), N), b = smoothLine(LLs(I), N), sea = [], de = [], di = [], in0 = [], nc = Math.round(N * cut);
                for (let i = 0; i <= N; i++) {
                    const w = Math.hypot(a[i][0] - b[i][0], a[i][1] - b[i][1]) || 1e-3, low = i > nc, e = Math.min(0.42, 0.2 / w), y = low ? SY + 0.13 : i < 8 ? 1.02 + (YD - 1.02) * i / 8 : YD, p = lerp3(a[i], b[i], e), q = lerp3(a[i], b[i], 1 - Math.min(low ? 0.42 : 0.12, 0.05 / w));
                    sea.push([a[i][0], SY - 0.05, a[i][1]]); de.push([p[0], y, p[1]]); di.push([q[0], y, q[1]]); in0.push([b[i][0], SY - 0.05, b[i][1]]);
                }
                K.coarse().col(AC.detail); loft(K, sea, de, ROCK); loft(K, di, in0, ROCK);
                loft(K, de.slice(0, nc + 1), di.slice(0, nc + 1), PAVE); loft(K, de.slice(nc), di.slice(nc), ROCK);
                K.poly(de.slice(0, nc + 1)).poly(di.slice(0, nc + 1)).fine().poly(sea).poly(in0);
                for (let i = 1; i <= nc; i++) for (const L of [de, di]) { const p = L[i - 1], q = L[i], u = v => [v[0], v[1] + 0.055, v[2]]; K.fill(BRONZE).face([p, q, u(q), u(p)], null, 0).seg(...u(p), ...u(q)); }
                K.micro().col(AC.detail, 0.45); for (let i = 2; i < nc; i++) { K.seg(...de[i], ...di[i]); if (i % 2) for (const t of [0.3, 0.55, 0.8]) K.seg(...lerp3(de[i], di[i], t), ...lerp3(de[i + 1], di[i + 1], t)); }
                //  Đá hộc: tảng lớn nhỏ xếp trên mái dốc phía biển, thêm mỏm đá ở đầu đê.
                const j = k => { const q = Math.sin(k * 91.7 + sd * 37.1) * 9173.3; return q - Math.floor(q); };
                K.fine().col(AC.detail, 0.55);
                for (let i = 6; i < N * 3; i++) {
                    const f = i / 3, k = Math.min(N - 1, f | 0), t = f - k, low = k > nc, q = low ? 0.1 + 0.9 * j(i) : 0.12 + 0.75 * j(i), lo = lerp3(sea[k], sea[k + 1], t), hi = lerp3(low ? di[k] : de[k], low ? di[k + 1] : de[k + 1], t), p = lerp3(lo, hi, q), r = 0.045 + 0.045 * j(i + 400), y = Math.max(p[1], SY) - 0.01;
                    K.fill([0xa8795c, 0x96694f, 0xb68c6c, 0x8d7462][i & 3]);
                    const B = [0, 1, 2, 3].map(m => { const g = m * 1.571 + j(i + m) * 0.8; return [p[0] + Math.cos(g) * r, y, p[2] + Math.sin(g) * r]; }), T = [p[0] + r * 0.3 * (j(i + 9) - 0.5), y + r * 1.1, p[2]];
                    for (let m = 0; m < 4; m++) K.face([B[m], B[(m + 1) % 4], T], [p[0], y - 1, p[2]], 0); K.seg(...B[0], ...T).seg(...B[2], ...T);
                }
                return { de, di, nc };
            };
            const mN = mole('386,3198 384,3168 357,3115 343,3073 335,3028 328,2946 341,2875 344,2866 350,2859', '421,3137 409,3124 395,3104 375,3094 373,3080 380,3050 383,3027 379,3016 363,2995 357,2977 358,2939 365,2880 366,2866 356,2859', 0.72, 1);
            const mS = mole('651,2640 618,2647 566,2651 524,2664 485,2681 447,2699 415,2730 402,2748 398,2758', '606,2710 592,2690 569,2670 546,2683 529,2700 510,2710 480,2709 465,2715 435,2741 413,2769 404,2769', 0.70, 2);
            for (const [m, g] of [[mN, 1], [mS, 0]]) for (let i = 3; i < m.nc - 3; i += 1) if ((i * 7) % 5 < (g ? 2 : 3)) { const p = lerp3(m.de[i], m.di[i], i % 2 ? 0.86 : 0.7); tinyPalm(K, p[0], p[1], p[2], 0.34 + 0.05 * (i % 3), i * 1.9); }
            //  Hai nhà hàng: mái cong lát đá từ mặt đê dâng lên, vách kính nhìn vào vụng.
            for (const [I, O] of [['362,2995 379,3016 383,3027 382,3036 380,3050 374,3066', '361,2997 359,3012 365,3026 366,3038 363,3050 368,3062'], ['481,2709 497,2711 510,2710 521,2707 529,2700 545,2684', '482,2703 494,2700 506,2697 517,2692 525,2684 539,2682']]) {
                const n = 18, a = smoothLine(LLs(O), n), b = smoothLine(LLs(I), n), R = 5, G = [];
                for (let i = 0; i <= n; i++) { const s = Math.pow(Math.sin(Math.PI * Math.min(0.985, Math.max(0.015, i / n))), 0.7); G.push(Array.from({ length: R + 1 }, (_, k) => { const t = k / R, p = lerp3(a[i], b[i], t * 1.12); return [p[0], YD + 0.015 + 0.36 * s * Math.pow(t, 1.15), p[1]]; })); }
                K.fine().col(AC.detail, 0.6).fill(0xd8d2c6);
                for (let i = 0; i < n; i++) for (let k = 0; k < R; k++) K.face([G[i][k], G[i + 1][k], G[i + 1][k + 1], G[i][k + 1]], null, 0);
                K.micro(); for (let k = 1; k < R; k++) K.poly(G.map(r => r[k])); for (let i = 1; i < n; i++) K.poly(G[i]);
                const e = G.map(r => r[R]), wall = e.map((p, i) => [b[i][0], p[1] - 0.03, b[i][1]]), ft = b.map(p => [p[0], SY + 0.05, p[1]]);
                K.fine(); loft(K, ft, wall, 0x54707a); for (let i = 1; i < n; i++) K.seg(...ft[i], ...wall[i]);
                K.coarse().col(AC.line).poly(e).poly(G.map(r => r[0])).cast([...e, ...G.map(r => r[0])]);
            }
            //  ── cầu ── mỗi dải: đường tim [kinh, vĩ, cao so với mặt đê]; hai mũi cao nhất ở khe.
            const HK = 0.6, HP = 0.2, W = 0.115, strands = [];
            const strand = (S, kiss) => {
                const N = 34, P = smoothLine(S.map(q => [...LLZ(q[0], q[1]), q[2]]), N), G = [];
                for (let i = 0; i <= N; i++) {
                    const a = P[Math.max(0, i - 1)], b = P[Math.min(N, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l;
                    const k = kiss ? Math.min(1, (N - i) / 7 + 0.16) : 1, w = W * (kiss ? Math.min(1, (N - i) / 5 + 0.22) : 1), y = YD + P[i][2], d = 0.15 * k;
                    G.push({ p: [P[i][0], y, P[i][1]], a: [P[i][0] - nx * w, y, P[i][1] - nz * w], b: [P[i][0] + nx * w, y, P[i][1] + nz * w], c: [P[i][0] - nx * w * 0.45, y - d, P[i][1] - nz * w * 0.45], e: [P[i][0] + nx * w * 0.45, y - d, P[i][1] + nz * w * 0.45], tx: (b[0] - a[0]) / l, tz: (b[1] - a[1]) / l, nx, nz });
                }
                const up = (p, h) => [p[0], p[1] + h, p[2]], mid = i => { const q = lerp3(G[i - 1].p, G[i].p, 0.5); return [q[0], q[1] - 0.05, q[2]]; };
                K.coarse().col(AC.detail);
                loft(K, G.map(g => g.a), G.map(g => g.b), PAVE); loft(K, G.map(g => up(g.a, 0.035)), G.map(g => g.c), BRONZE, mid); loft(K, G.map(g => up(g.b, 0.035)), G.map(g => g.e), BRONZE, mid);
                loft(K, G.map(g => g.c), G.map(g => g.e), 0x55342a, i => up(mid(i), 1));
                for (const s of 'ab') K.poly(G.map(g => up(g[s], 0.035)));
                K.fine().col(AC.detail, 0.7).poly(G.map(g => g.c)).poly(G.map(g => g.e)); for (const s of 'ab') K.poly(G.map(g => up(g[s], 0.085)));
                K.micro(); for (let i = 1; i < N; i++) { for (const s of 'ab') K.seg(...up(G[i][s], 0.035), ...up(G[i][s], 0.085)); K.seg(...G[i].a, ...G[i].b); }
                for (let i = 1; i <= N; i++) K.cast([G[i - 1].a, G[i - 1].b, G[i].a, G[i].b, G[i].c, G[i - 1].e]);
                strands.push(G);
                return G;
            };
            //  Chân chữ V: hai thanh thuôn từ mặt nước toè ra tới đáy dầm; `lean` ngả dọc cầu.
            const vee = (g, lean) => {
                for (const s of [-1, 1]) {
                    const T = [g.p[0] + g.nx * s * 0.05, g.c[1] + 0.02, g.p[2] + g.nz * s * 0.05], o = s * (lean ? 0.05 : 0.02), B = [g.p[0] + g.nx * o - g.tx * (lean + s * 0.07), SY - 0.06, g.p[2] + g.nz * o - g.tz * (lean + s * 0.07)], U = [T[0] + g.tx * s * 0.05, T[1], T[2] + g.tz * s * 0.05];
                    const q = (p, r) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [p[0] + g.tx * a * r + g.nx * b * r, p[1], p[2] + g.tz * a * r + g.nz * b * r]), a = q(B, 0.034), b = q(U, 0.044), c = lerp3(B, U, 0.5);
                    K.coarse().col(AC.detail).fill(0x8d5a42); for (let i = 0; i < 4; i++) K.face([a[i], a[(i + 1) % 4], b[(i + 1) % 4], b[i]], c, 0); K.seg(...a[0], ...b[0]).seg(...a[2], ...b[2]).cast([...a, ...b]);
                }
            };
            const n1 = strand([[347, 2966, 0], [345, 2940, 0.02], [345, 2926, 0.06], [352, 2879, 0.3], [361, 2844, 0.48], [373.6, 2810, HK]], 1), n2 = strand([[352, 2950, 0], [362, 2920, 0.05], [365, 2909, 0.1], [382, 2858, 0.36], [380, 2834, 0.5], [374.6, 2810, HK]], 1);
            const s1 = strand([[461, 2706, 0], [444, 2716, 0.04], [418, 2742, 0.2], [405, 2757, 0.32], [394, 2772, 0.44], [376.7, 2804.6, HK]], 1), s2 = strand([[463, 2708, 0], [452, 2722, 0.06], [436, 2751, 0.24], [420, 2777, 0.42], [406, 2788, 0.5], [377.6, 2805, HK]], 1);
            const ph = strand([[355, 2944, 0], [362, 2921, 0.03], [370, 2907, 0.07], [395, 2867, HP], [424, 2820, HP], [439, 2768, HP - 0.05], [452, 2724, 0.04], [461, 2707, 0]]);
            for (const G of [n1, n2, s1, s2]) { vee(G[14], 0); vee(G[19], 0); vee(G[26], 0.26); }
            for (const i of [9, 14, 20, 25]) vee(ph[i], 0);
            //  Lan can kính ở hai mũi, khách đi dạo, đôi tình nhân với tay qua khe.
            const man = (x, y, z, k) => K.fine().col([AC.red, AC.blue, AC.detail, AC.warm, AC.green][k % 5]).fill([0xb8433a, 0x3f6c98, 0xe8e0d0, 0xcf9a4a, 0x4c7d5a][k % 5]).face([[x - 0.012, y, z], [x + 0.012, y, z], [x + 0.009, y + 0.055, z], [x - 0.009, y + 0.055, z]], null, 0).seg(x, y, z, x, y + 0.07, z);
            for (const G of [n1, s1]) { const g = G[34], h = G[31]; K.fine().col(AC.glass).fill(0xa9ccd6); for (const s of 'ab') K.plate([h[s], g[s], [g[s][0], g[s][1] + 0.08, g[s][2]], [h[s][0], h[s][1] + 0.08, h[s][2]]]); man(g.p[0] - g.tx * 0.02, g.p[1], g.p[2] - g.tz * 0.02, G === n1 ? 0 : 1); }
            const ca = n1[34].p, cb = s1[34].p; K.col(AC.detail).seg(ca[0], ca[1] + 0.05, ca[2], cb[0], cb[1] + 0.05, cb[2]);
            strands.forEach((G, q) => { for (let i = 3; i < 33; i++) if ((i * 5 + q * 3) % 7 < 3) { const g = G[i], o = ((i * 13) % 7 / 7 - 0.43) * 0.14; man(g.p[0] + g.nx * o, g.p[1], g.p[2] + g.nz * o, i + q); } });

            //  ── hai tháp bê tông đặt vòi nước và đèn chiếu giữa vụng ──
            for (const [lo, la, r, h] of [[465, 2829, 0.15, 0.32], [488, 2777, 0.22, 0.4]]) {
                const [x, z] = LLZ(lo, la);
                K.coarse().col(AC.line).fill(0xb5afa3).turn(x, z, [[r * 0.72, SY - 0.1], [r * 0.78, SY + h * 0.45], [r * 1.08, SY + h * 0.72], [r * 1.08, SY + h], [r * 0.94, SY + h], [r * 0.94, SY + h * 0.86], [0, SY + h * 0.86]], 18, { rings: [1, 2, 3, 4], ribs: 0 });
                K.fine().fill(FC.dark); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, c = Math.cos(a), s = Math.sin(a), q = r * 1.085, w = 0.17; K.face([[x + Math.cos(a - w) * q, SY + h * 0.77, z + Math.sin(a - w) * q], [x + Math.cos(a + w) * q, SY + h * 0.77, z + Math.sin(a + w) * q], [x + Math.cos(a + w) * q, SY + h * 0.92, z + Math.sin(a + w) * q], [x + Math.cos(a - w) * q, SY + h * 0.92, z + Math.sin(a - w) * q]], [x, SY, z], 0); K.fill(0x4a4f52).block(x + c * r * 0.5, z + s * r * 0.5, 0.03, 0.03, SY + h * 0.86, 0.07).fill(FC.dark); }
            }

            //  ── sân khấu ── khung đặt ở tâm đĩa, +x quay về khán đài.
            const c = LLZ(566, 2761), ys = SY + 0.36, R = 1.54;
            K.frame(c[0], 0, c[1], 0.26);
            K.coarse().col(AC.line).fill(0x55585a).turn(0, 0, [[R, SY - 0.2], [R + 0.03, ys - 0.03]], 56, { rings: [1], ribs: 0 }).fill(0xd2cabb).turn(0, 0, [[R + 0.05, ys - 0.03], [R + 0.05, ys + 0.03], [0, ys + 0.03]], 56, { rings: [0, 1], ribs: 0 });
            K.micro().col(AC.detail, 0.55); for (const [y, q] of [[0.09, 0], [0.17, 1.2], [0.25, 2.4]]) K.curve(t => { const a = t * 6.283; return [Math.cos(a) * (R + 0.025), SY + y + 0.035 * Math.sin(a * 22 + q), Math.sin(a) * (R + 0.025)]; }, 132);      // hoạ tiết sóng trên thành
            K.fine().col(AC.water).fill(0x79aebb).disc(0.12, ys + 0.034, 0, 1.24, 1.3, 40).ell(0.12, ys + 0.036, 0, 1.24, 1.3, 48).col(AC.detail).fill(0xc7bda9).disc(-0.2, ys + 0.04, 0, 0.78, 0.92, 32).ell(-0.2, ys + 0.042, 0, 0.78, 0.92, 40);
            K.fill(0x2f5d86).disc(0.78, ys + 0.05, 0, 0.4, 0.46, 28).ell(0.78, ys + 0.052, 0, 0.4, 0.46, 32); K.micro(); for (const q of [0.3, 0.52, 0.74]) K.curve(t => { const a = t * 6.283, w = q + 0.05 * Math.sin(a * 9); return [0.78 + Math.cos(a) * 0.4 * w, ys + 0.054, Math.sin(a) * 0.46 * w]; }, 54);
            K.fine().col(AC.water, 0.8); for (let i = 0; i < 22; i++) { const a = -1.25 + 2.5 * i / 21, x = 0.12 + Math.cos(a) * 1.16, z = Math.sin(a) * 1.22, h = i % 2 ? 0.14 : 0.22; K.curve(t => [x - 0.1 * t * Math.cos(a), ys + 0.04 + h * 4 * t * (1 - t) * 0.9, z - 0.1 * t * Math.sin(a)], 4); }
            /*  Một vòm: bán khẩu độ a, cao h, tâm x0. Tiết diện hộp, loe rộng ở hai chân; mặt trong
                gắn hai hàng ô đèn sẫm so le, mặt ngoài chia tấm. */
            const arch = (x0, a, h) => {
                const N = 26, prof = i => {
                    const q = Math.PI * i / N, s = Math.sin(q), co = Math.cos(q), f = Math.pow(Math.abs(co), 3), y = ys + 0.03, tk = a * (0.17 + 0.05 * f), dp = a * (0.19 + 0.27 * f), e = a * (1 + 0.1 * f);
                    const O = [co * e, y + s * h], I = [co * (a - tk), y + s * (h - tk * h / a)];
                    return { f0: [x0 + dp, O[1], O[0]], b0: [x0 - dp * 0.75, O[1], O[0]], f1: [x0 + dp * 0.82, I[1], I[0]], b1: [x0 - dp * 0.7, I[1], I[0]] };
                }, G = Array.from({ length: N + 1 }, (_, i) => prof(i)), in0 = [x0, ys + h * 0.3, 0], ax = i => { const g = G[i], k = G[i - 1]; return lerp3(lerp3(g.f0, g.b1, 0.5), lerp3(k.f0, k.b1, 0.5), 0.5); };
                K.coarse().col(AC.line);
                loft(K, G.map(g => g.f0), G.map(g => g.b0), 0xd6cebf, ax); loft(K, G.map(g => g.f0), G.map(g => g.f1), 0xc9c0b0, ax); loft(K, G.map(g => g.b0), G.map(g => g.b1), 0xb9b0a0, ax); loft(K, G.map(g => g.f1), G.map(g => g.b1), 0xa79f91, ax);
                for (const s of ['f0', 'b0', 'f1', 'b1']) K.poly(G.map(g => g[s]));
                K.fine().col(AC.detail, 0.55); for (let i = 1; i < N; i++) K.poly([G[i].f1, G[i].f0, G[i].b0]); K.micro(); for (const t of [0.33, 0.67]) K.poly(G.map(g => lerp3(g.f0, g.b0, t))); K.poly(G.map(g => lerp3(g.f0, g.f1, 0.5)));
                K.fine().fill(0x34414e); for (let i = 2; i < N - 1; i++) for (const m of [0, 1]) { if ((i + m) % 2) continue; const t0 = m ? 0.55 : 0.12, t1 = t0 + 0.33, L = (g, t) => { const p = lerp3(g.f1, g.b1, t); return lerp3(p, in0, 0.012); }; K.face([L(G[i], t0), L(G[i + 1], t0), L(G[i + 1], t1), L(G[i], t1)], ax(i + 1), 0); }
                for (let i = 2; i <= N; i += 3) K.cast([G[i - 1].f0, G[i - 1].b0, G[i].f0, G[i].b0, G[i - 1].f1, G[i].b1]);
            };
            arch(0.3, 1.02, 1.12); arch(-0.33, 0.76, 0.84); arch(-0.84, 0.54, 0.6);
            K.frame(0, 0, 0, 0);

            //  ── khán đài ── bậc cấp dốc lên phía đất liền, ghế sọc xanh – vàng, nhà cổng đen viền đỏ ở lưng.
            const [a0, b0, b1, a1] = [[603, 2719], [645, 2701], [658, 2771], [619, 2779]].map(q => LLZ(...q)), NT = 11, y0 = ys + 0.02, y1 = 1.66, at = (s, t, y) => { const p = lerp3(lerp3(a0, a1, s), lerp3(b0, b1, s), t); return [p[0], y, p[1]]; };
            const yk = k => y0 + (y1 - y0) * k / NT;
            K.fine().col(AC.detail, 0.8);
            for (let k = 0; k < NT; k++) for (const [u, v, h] of [[0, 0.2, 0], [0.2, 0.23, 1], [0.23, 0.48, 0], [0.48, 0.52, 1], [0.52, 0.77, 0], [0.77, 0.8, 1], [0.8, 1, 0]]) {
                K.fill(h ? 0x8d867a : [0x4f86ab, 0xe0b04c, 0x4f86ab, 0xd9d2c4][k % 4]).face([at(u, k / NT, yk(k)), at(v, k / NT, yk(k)), at(v, k / NT, yk(k + 1)), at(u, k / NT, yk(k + 1))], at(u, 1, yk(k)), 0).face([at(u, k / NT, yk(k + 1)), at(v, k / NT, yk(k + 1)), at(v, (k + 1) / NT, yk(k + 1)), at(u, (k + 1) / NT, yk(k + 1))], null, 0);
                K.seg(...at(u, k / NT, yk(k + 1)), ...at(v, k / NT, yk(k + 1)));
            }
            for (const s of [0, 1]) for (let k = 0; k < NT; k++) K.fill(0xb7ae9e).face([at(s, k / NT, SY - 0.05), at(s, (k + 1) / NT, SY - 0.05), at(s, (k + 1) / NT, yk(k + 1)), at(s, k / NT, yk(k + 1))], at(0.5, 0.5, y0), 0);
            K.coarse().col(AC.line).fill(0xb7ae9e).face([at(0, 1, SY), at(1, 1, SY), at(1, 1, y1), at(0, 1, y1)], at(0.5, 0, 1), 0).poly([at(0, 0, y0), at(0, 1, y1), at(1, 1, y1), at(1, 0, y0)], true).cast([at(0, 0, y0), at(1, 0, y0), at(0, 1, y1), at(1, 1, y1), at(0, 1, SY), at(1, 1, SY)]);
            const g0 = LLZ(661, 2730), gy = Math.max(1, K.gy(...g0)); K.frame(g0[0], 0, g0[1], 0.26);
            K.fill(0x3a3637).box(0, 0, 0.46, 1.5, gy - 0.2, 0.78).fill(0xb8322b).box(0.02, 0, 0.56, 1.62, gy + 0.58, 0.16); K.fine().col(AC.detail).grid(K.on(0, 0, 0, 0.23), -0.7, 0.7, gy + 0.05, gy + 0.5, 9, 2, { fill: 0x8fb0bd }).col(AC.red).fill(0xd8483c).slab(-0.2, -0.72, 0.24, 0.72, gy + 0.745);
            K.frame(0, 0, 0, 0);
        });
        //  Tia sáng nối hai mũi, nhấp nháy: bể một nét đổi độ đục.
        const kz = LLZ(375.6, 2807.3), P = linePool(1, () => rgba(AC.warm, 1));
        P.arr.set([kz[0], YD + 0.62, kz[1] - 0.06, kz[0] + 0.03, YD + 0.62, kz[1] + 0.08]);
        P.moved();
        A.group.add(P.mesh);
        A.upd.push(tt => { P.col[3] = Math.round(255 * (0.25 + 0.75 * (0.5 + 0.5 * Math.sin(tt * 2.2)))); P.tinted(); });
    }

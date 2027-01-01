    /*  THỊ TRẤN HOÀNG HÔN (Sunset Town, An Thới) — phố Địa Trung Hải trên sườn dốc quanh vụng
        Cầu Hôn. Từng dãy nhà đúng vị trí, bề ngang và hướng trong OSM (SUNSET_TOWN.homes);
        số tầng phần lớn ước theo ảnh. Theo ảnh Wikimedia Commons:
          · nhà phố 3–5 tầng tường vàng, cam, kem, xanh; mái ngói đỏ xen sân thượng trắng;
          · THÁP ĐỒNG HỒ kiểu campanile Venice: bệ và thân gạch đỏ xẻ rãnh, lầu chuông đá
            trắng, bốn mặt đồng hồ, chóp xanh đồng. Kim chạy theo giờ Việt Nam;
          · toà nhà xanh ngọc nhiều tháp tròn mái chóp cạnh quảng trường đài phun nước;
          · bãi cát cong ôm vụng, đường dạo có rặng dừa. */
    function sunsetTown(K, A) {
        const TS = 0.5, tw = LLZ(743, 2918), yaw = 2.765;
        townShore(K);
        K.first = null;
        K.frame(tw[0], 0, tw[1], yaw, TS);
        const g = Math.max(K.gy(0, 0), K.gy(0.7, 0.7), K.gy(-0.7, -0.7), K.gy(0.7, -0.7), K.gy(-0.7, 0.7));
        //  Điểm trên mặt thứ s (0…3) của tháp: d ra ngoài theo pháp tuyến, w dọc mặt, y cao.
        const CS = [1, 0, -1, 0], SN = [0, 1, 0, -1];
        const fp = (s, d, w, y) => [CS[s] * d - SN[s] * w, y, SN[s] * d + CS[s] * w];
        const arch = (s, d, wc, y0, r, y1) => {                                // vòm + hai chân
            K.curve(q => { const a = Math.PI * (1 - q); return fp(s, d, wc + Math.cos(a) * r, y0 + Math.sin(a) * r); }, 8);
            if (y1 !== undefined) K.seg(...fp(s, d, wc - r, y0), ...fp(s, d, wc - r, y1)).seg(...fp(s, d, wc + r, y0), ...fp(s, d, wc + r, y1));
        };
        const B0 = g + 0.75, S0 = B0, S1 = g + 4.3, BH = S1 + 0.1, BT = BH + 0.72, CT = BT + 0.48, SP = CT + 1.25;
        const PF = (s, d) => K.on(0, 0, s, d);
        //  Bệ gạch: khối rộng, chân và diềm đá trắng, cửa vòm.
        K.coarse().col(AC.detail).fill(0xa9705c).box(0, 0, 1.2, 1.2, g, 0.75);
        K.fine().col(AC.detail).fill(FC.marble).cornice(0, 0, 1.2, 1.2, g, 0.04, 0.08).cornice(0, 0, 1.2, 1.2, B0 - 0.07, 0.05, 0.07);
        for (let s = 0; s < 4; s++) for (const w of [-0.36, 0, 0.36]) K.pane(PF(s, 0.6), w, g + 0.08, w ? 0.22 : 0.28, 0.5, { arch: true, door: !w, mul: [2, 3], fill: w ? FC.dark : FC.wood });
        //  Thân: gạch đỏ, gờ đứng nổi, mạch gạch, hàng vòm mù dưới đỉnh.
        const H = 0.42;
        K.coarse().col(AC.detail).fill(0xb87c66).box(0, 0, H * 2, H * 2, S0, S1 - S0);
        for (let s = 0; s < 4; s++) {
            const P = PF(s, H);
            for (let i = 0; i <= 7; i++) {                                       // gờ gạch nổi giữa các rãnh
                const w = Math.max(-H + 0.03, Math.min(H - 0.03, -H + i * H * 2 / 7)), a = 0.022;
                K.fine().col(AC.red, 0.8).fill(0xb5634c).face([P(w - a, S0, 0.025), P(w + a, S0, 0.025), P(w + a, S1 - 0.16, 0.025), P(w - a, S1 - 0.16, 0.025)], P(w, S0, -1), 0).seg(...P(w - a, S0, 0.025), ...P(w - a, S1 - 0.16, 0.025)).seg(...P(w + a, S0, 0.025), ...P(w + a, S1 - 0.16, 0.025));
            }
            K.fill(FC.marble).col(AC.detail, 0.9); for (let i = 0; i < 7; i++) arch(s, H + 0.03, -H + (i + 0.5) * H * 2 / 7, S1 - 0.16, H / 7 - 0.01);
            for (const y of [0.9, 1.9, 2.9]) K.pane(P, 0, S0 + y, 0.09, 0.26, { arch: true, mul: [1, 1] });
            K.micro().col(AC.red, 0.4); for (let y = S0 + 0.08; y < S1 - 0.2; y += 0.08) K.seg(...P(-H, y, 0.004), ...P(H, y, 0.004));
        }
        //  Bao lơn đá trắng nhô ra, con tiện.
        K.coarse().col(AC.detail).fill(FC.marble).cornice(0, 0, H * 2, H * 2, S1 - 0.06, 0.05, 0.06).cornice(0, 0, H * 2, H * 2, S1, 0.1, 0.1);
        const q5 = [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5], [-0.5, -0.5]];
        K.rail(q5.map(([a, b]) => [a, BH, b]), 0.13, 0.06);
        //  Lầu chuông: bốn trụ góc, hàng cột đỡ ba vòm mỗi mặt, quả chuông treo giữa.
        const L = 0.4;
        for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) K.coarse().col(AC.detail).fill(FC.marble).box(a * (L - 0.05), b * (L - 0.05), 0.1, 0.1, BH, BT - BH);
        for (let s = 0; s < 4; s++) {
            const P = PF(s, L - 0.04);
            for (const w of [-0.125, 0.125]) { const [x, , z] = P(w, 0); K.coarse().col(AC.detail).fill(FC.marble).pillar(x, z, 0.026, BH, 0.46); }
            for (const wc of [-0.25, 0, 0.25]) {                                 // tường trên vòm: dải tứ giác ôm cung
                for (let i = 0; i < 8; i++) { const a = Math.PI * i / 8, b = Math.PI * (i + 1) / 8, x0 = wc + Math.cos(a) * 0.1, x1 = wc + Math.cos(b) * 0.1; K.fill(FC.marble).face([P(x0, BT - 0.26 + Math.sin(a) * 0.1), P(x1, BT - 0.26 + Math.sin(b) * 0.1), P(x1, BT), P(x0, BT)], P(wc, BT, -1), 0); }
                K.fine(); arch(s, L - 0.03, wc, BT - 0.26, 0.1);
            }
            for (const wc of [-0.375, -0.125, 0.125, 0.375]) K.face([P(wc - 0.025, BT - 0.26), P(wc + 0.025, BT - 0.26), P(wc + 0.025, BT), P(wc - 0.025, BT)], P(wc, BT, -1), 0);
        }
        K.coarse().col(AC.warm).turn(0, 0, [[0.14, BH + 0.24], [0.12, BH + 0.29], [0.09, BH + 0.42], [0.04, BH + 0.48], [0, BH + 0.49]], 12, { rings: [0, 1, 3], ribs: 4 }).seg(0, BH + 0.49, 0, 0, BT, 0).col(AC.detail);
        //  Tầng đồng hồ: mỗi mặt một vòm bán nguyệt ôm mặt số tròn có vạch giờ.
        K.coarse().col(AC.detail).fill(FC.marble).box(0, 0, L * 2, L * 2, BT, CT - BT); K.fine().cornice(0, 0, L * 2, L * 2, BT, 0.05, 0.05).cornice(0, 0, L * 2, L * 2, CT - 0.05, 0.06, 0.06);
        const cY = BT + 0.25, cR = 0.17, faces = new Float32Array(4 * 5);
        for (let s = 0; s < 4; s++) {
            K.coarse().col(AC.detail);
            const disk = (r, d) => Array.from({ length: 20 }, (_, i) => { const a = i / 10 * Math.PI; return fp(s, L + d, Math.cos(a) * r, cY + Math.sin(a) * r); });
            K.fill(FC.warm).face(disk(cR + 0.03, 0.008), [0, cY, 0], 0).poly(disk(cR + 0.03, 0.008), true).fill(0x20303a).face(disk(cR, 0.012), [0, cY, 0], 0);
            K.fill(FC.marble).plate(Array.from({ length: 11 }, (_, i) => { const a = Math.PI * i / 10; return fp(s, L + 0.03, Math.cos(a) * 0.3, CT + Math.sin(a) * 0.22); }), [0, CT, 0]);   // vòm bán nguyệt trên mặt số
            K.curve(q => { const a = q * Math.PI * 2; return fp(s, L + 0.016, Math.cos(a) * cR, cY + Math.sin(a) * cR); }, 16);
            K.fine().col(AC.detail, 0.8);
            for (let h = 0; h < 12; h++) { const a = h / 12 * Math.PI * 2, r0 = h % 3 ? 0.14 : 0.12; K.seg(...fp(s, L + 0.016, Math.cos(a) * r0, cY + Math.sin(a) * r0), ...fp(s, L + 0.016, Math.cos(a) * cR, cY + Math.sin(a) * cR)); }
            //  Tâm mặt số và vectơ "sang phải" (nhìn từ ngoài vào) ra hệ thế giới cho bể nét kim.
            const [cu, , cv] = fp(s, L + 0.03, 0, 0), [ru, , rv] = fp(s, 0, -1, 0);
            faces.set([K.wx(cu, cv), K.wy(cY), K.wz(cu, cv), K.wx(ru, rv) - K.wx(0, 0), K.wz(ru, rv) - K.wz(0, 0)], s * 5);
        }
        //  Chóp: tháp bốn mặt ngói xám xanh, gờ chân chóp, cột thu lôi.
        K.coarse().col(AC.green).fill(0x56786f).pyramid(0, 0, L * 2, L * 2, CT + 0.01, SP - CT, 0.06);
        K.fine(); for (let s = 0; s < 4; s++) K.pane((w, y, o) => { const d = (L + 0.06) * (1 - (CT + 0.42 - CT) / (SP - CT)) + 0.04; return fp(s, d + o, w, y); }, 0, CT + 0.28, 0.12, 0.2, { arch: true, mul: [2, 1] });   // cửa mái
        K.coarse().col(AC.warm).turn(0, 0, [[0.02, SP - 0.02], [0.06, SP + 0.08], [0.02, SP + 0.16], [0, SP + 0.4]], 8, { rings: [1], ribs: 2 });
        //  Kim giờ, kim phút: 8 nét động, chỉ ghi lại khi phút đổi.
        const KP = linePool(8, i => rgba(i % 2 ? AC.detail : AC.warm, 1));
        A.group.add(KP.mesh);
        let lastMin = -1;
        A.upd.push(() => {
            const t = (Date.now() / 1000 + 7 * 3600) % 43200, m = Math.floor(t / 60);
            if (m === lastMin) return;
            lastMin = m;
            const ah = t / 43200 * Math.PI * 2, am = (t % 3600) / 3600 * Math.PI * 2, a = KP.arr;
            for (let s = 0; s < 4; s++) {
                const o = s * 5, x = faces[o], y = faces[o + 1], z = faces[o + 2], rx = faces[o + 3], rz = faces[o + 4];
                for (let k = 0; k < 2; k++) {
                    const an = k ? am : ah, Lh = k ? 0.15 : 0.1, j = (s * 2 + k) * 6;
                    a[j] = x; a[j + 1] = y; a[j + 2] = z;
                    a[j + 3] = x + rx * Math.sin(an) * Lh; a[j + 4] = y + Math.cos(an) * Lh * TS; a[j + 5] = z + rz * Math.sin(an) * Lh;
                }
            }
            KP.moved();
        });

        townBlocks(K);
        townSquare(K);
        K.frame(0, 0, 0, 0);
    }

    //  Bờ đất liền theo bờ thật: bãi cát thoải ôm vụng, kè đá ở hai đầu; che mép vuông của khối.
    function townShore(K) {
        const SY = SEA_Y(), YT = 1.012;
        K.frame(0, 0, 0, 0).nofoot(() => {
            const band = (P, n, D, col) => {                                     // D: [khoảng lùi vào đất, cao]…; col: màu từng dải
                const W = smoothLine(LLs(P), n), nor = W.map((_, i) => { const a = W[Math.max(0, i - 2)], b = W[Math.min(n, i + 2)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; });
                const L = D.map(([d, y]) => W.map((p, i) => [p[0] + nor[i][0] * d, y, p[1] + nor[i][1] * d]));
                K.fine().col(AC.detail, 0.6); for (let k = 1; k < L.length; k++) loft(K, L[k - 1], L[k], col[k - 1]);
                return L;
            };
            const B = band('432,3134 444,3126 455,3108 458,3092 492,3050 532,2995 548,2980 570,2966 598,2950 607,2938 624,2903 630,2886 635,2857 632,2839 617,2786', 60, [[-0.12, SY - 0.06], [0.1, SY + 0.03], [0.45, YT], [0.85, YT], [0.88, YT + 0.05], [1.1, YT + 0.05], [1.12, YT], [2.0, YT - 0.004]], [0xcdb48a, 0xe3cfa2, 0xecdcb4, 0x9d9382, 0xcfc6b6, 0x9d9382, 0x9fb56b]);
            K.poly(B[1]).poly(B[4]).poly(B[5]); K.micro(); for (let i = 1; i < 60; i++) K.seg(...B[4][i], ...B[5][i]);
            for (let i = 2; i < 58; i++) { const q = B[i % 2 ? 3 : 6][i]; tinyPalm(K, q[0], YT, q[2], 0.34 + 0.06 * (i % 3), i * 2.3); if (i > 8 && i % 3 === 0) { const u = B[2][i]; K.fine().col(AC.warm).fill([0xf2efe6, 0xd97b52, 0x5a9bb0][i % 3]).turn(u[0] + 0.12, u[2], [[0.075, YT + 0.09], [0, YT + 0.13]], 7, { rings: [0], ribs: 0 }).seg(u[0] + 0.12, YT, u[2], u[0] + 0.12, YT + 0.12, u[2]); } }
            for (const P of ['314,3376 311,3307 325,3280 343,3254 370,3219 386,3198 402,3170', '640,2643 651,2640 671,2626 684,2606 689,2573 690,2540']) { const L = band(P, 24, [[-0.1, SY - 0.06], [0.28, YT + 0.02], [0.42, YT + 0.02], [1.9, YT - 0.004]], [0xa8795c, 0xcfc6b6, 0x9fb56b]); K.poly(L[1]).poly(L[2]); for (let i = 1; i < 24; i += 2) tinyPalm(K, L[2][i][0], YT, L[2][i][2], 0.36, i * 1.7); }
            //  Vườn dừa sau sân khấu, chân đê nam.
            const Q = LLs('592,2690 606,2710 645,2706 668,2662 655,2638 618,2648 572,2668').map(p => [p[0], YT + 0.004, p[1]]), c = [Q.reduce((s, p) => s + p[0], 0) / 7, 0, Q.reduce((s, p) => s + p[2], 0) / 7];
            K.coarse().col(AC.detail).fill(0x9fb56b).face(Q, null, 0); for (let i = 0; i < 7; i++) { const p = Q[i], q = Q[(i + 1) % 7]; K.fill(0xb7ae9e).face([[p[0], SY - 0.05, p[2]], [q[0], SY - 0.05, q[2]], q, p], c, 0); }
            for (let i = 0; i < 26; i++) { const a = i * 2.4, r = Math.sqrt(i / 26) * 0.62; tinyPalm(K, c[0] + Math.cos(a) * r * 1.25, YT, c[2] + Math.sin(a) * r * 0.8, 0.36 + 0.05 * (i % 3), a); }
        });
    }

    //  Một dãy nhà liền kề: chia căn ~0,4 ô, mỗi căn một màu tường, mái ngói hoặc sân thượng.
    function townBlocks(K) {
        const WARM = [0xe0a94c, 0xd98452, 0xead9b8, 0xe8c98c, 0xd7a08a, 0x5fa3ad, 0xefe6d2, 0xc9774f], PALE = [0xf0eadc, 0xe9dcc2, 0xf3efe6, 0xe6c9b4, 0xe9d7a4], ROOF = [0xb5553a, 0xa84c36, 0xbf6243], SHUT = [0x3f6f63, 0x35566e, 0x6d4a35, 0x3d4a50];
        SUNSET_TOWN.homes.forEach(([hx, hz, hw, hd, deg, fl], b) => {
            const x = 84 + hx / 100, z = 588 + hz / 100, w = hw / 100, d = hd / 100, a = deg * Math.PI / 180, tall = fl > 9, n = tall ? 1 : Math.max(1, Math.round(w / 0.42)), cw = w / n, pale = hx > 1080 || hz > -60;
            K.frame(x, 0, z, a);
            let y = 0, yb = 99; for (const u of [-1, -0.5, 0, 0.5, 1]) for (const v of [-1, 0, 1]) { const q = K.gy(u * w / 2, v * d / 2); y = Math.max(y, q); yb = Math.min(yb, q); }
            for (let i = 0; i < n; i++) {
                const q = (b * 7 + i * 3 + (b * i) % 5) % 97, u = -w / 2 + cw * (i + 0.5), FH = tall ? 0.105 : 0.15, h = fl * FH + (tall ? 0 : [0, 0.05, -0.03][q % 3]), pal = pale ? PALE : WARM, wall = pal[q % pal.length], flat = tall || (pale ? q % 3 !== 0 : q % 4 === 0) && d > 0.25;
                K.coarse().col(AC.line).fill(wall).box(u, 0, cw, d, yb, h + y - yb);
                if (flat) {                                                        // sân thượng: tường chắn, buồng thang, mái ngói con
                    K.fill(0xdcd4c6).cornice(u, 0, cw - 0.03, d - 0.03, y + h, 0.02, 0.035).box(u + cw * 0.12, d * 0.08, cw * 0.42, d * 0.4, y + h + 0.03, tall ? 0.14 : 0.1);
                    if (!tall) K.col(AC.roof).fill(ROOF[q % 3]).hip(u + cw * 0.12, d * 0.08, cw * 0.42, d * 0.4, y + h + 0.13, 0.05, 0.02);
                } else K.col(AC.roof).fill(ROOF[q % 3]).hip(u, 0, cw, d, y + h, Math.min(0.16, d * 0.32), 0.025);
                //  Cửa: tầng trệt vòm cao, các tầng trên cửa chớp màu; ban công là gờ mảnh theo tầng.
                const nc = Math.max(2, Math.round(cw / 0.13)), sides = [[1, d / 2, cw, nc], [3, d / 2, cw, nc]];
                if (i === 0) sides.push([2, cw / 2, d, Math.max(1, Math.round(d / 0.15))]); if (i === n - 1) sides.push([0, cw / 2, d, Math.max(1, Math.round(d / 0.15))]);
                for (const [s, dd, len, m] of sides) {
                    const P = K.on(u, 0, s, dd), c = len / m;
                    K.fine().col(AC.detail, 0.7);
                    for (let f = 0; f < fl; f++) {
                        const y0 = y + f * FH + (f ? FH * 0.3 : 0.004), y2 = y + f * FH + FH * (f ? 0.8 : 0.74), hw2 = c * (f ? 0.2 : 0.3);
                        for (let k = 0; k < m; k++) {
                            const o = -len / 2 + c * (k + 0.5); if (f && f === fl - 1 && (q + k) % 5 === 0) continue;
                            K.fill(f ? SHUT[q % 4] : (q + k) % 4 ? 0x463a34 : 0xd9a24e).face([P(o - hw2, y0, 0.005), P(o + hw2, y0, 0.005), P(o + hw2, y2, 0.005), P(o - hw2, y2, 0.005)], P(o, y0, -1), 0);
                        }
                        if (f) K.seg(...P(-len / 2, y + f * FH, 0.006), ...P(len / 2, y + f * FH, 0.006));
                    }
                }
            }
        });
    }

    //  Quảng trường: nền lát vòng cung, đài phun nước tượng ngựa, toà nhà xanh ngọc, nhà ga lục giác.
    function townSquare(K) {
        const f = LLZ(726, 2998), Y = 1.262;
        K.frame(f[0], 0, f[1], 0).nofoot(() => {
            K.fine().col(AC.detail).fill(0xc3bbac).disc(0, Y, 0, 0.82, 0.82, 36).ell(0, Y + 0.002, 0, 0.82, 0.82, 40).fill(0xddd6c8).disc(0, Y + 0.004, 0, 0.46, 0.46, 28).ell(0, Y + 0.006, 0, 0.46, 0.46, 32);
            K.micro(); for (let i = 0; i < 14; i++) K.curve(t => { const a = i / 14 * 6.283 + t * 1.3, r = 0.3 + 0.5 * t; return [Math.cos(a) * r, Y + 0.007, Math.sin(a) * r]; }, 7);
        });
        K.coarse().col(AC.line).fill(FC.marble).turn(0, 0, [[0.27, Y], [0.27, Y + 0.05], [0.24, Y + 0.05], [0.24, Y + 0.03]], 24, { rings: [1, 2], ribs: 0 }).fine().fill(0x79aebb).disc(0, Y + 0.035, 0, 0.24, 0.24, 24).fill(FC.marble).turn(0, 0, [[0.12, Y + 0.03], [0.13, Y + 0.12], [0.11, Y + 0.12], [0, Y + 0.11]], 16, { rings: [1], ribs: 0 });
        for (let i = 0; i < 5; i++) { const a = i * 1.257, x = Math.cos(a) * 0.06, z = Math.sin(a) * 0.06; K.fine().col(AC.detail).fill(FC.marble).turn(x, z, [[0.03, Y + 0.12], [0.022, Y + 0.18], [0.03, Y + 0.21], [0, Y + 0.24]], 6, { rings: [], ribs: 2 }).col(AC.water, 0.8).curve(t => [Math.cos(a + 0.6) * (0.1 + 0.11 * t), Y + 0.12 + 0.28 * t * (1 - t) - 0.08 * t, Math.sin(a + 0.6) * (0.1 + 0.11 * t)], 5); }
        for (let i = 0; i < 10; i++) { const a = i * 0.628 + 0.2; if (i % 5 !== 1) tinyPalm(K, Math.cos(a) * 0.7, Y, Math.sin(a) * 0.7, 0.32, i); }
        //  Toà nhà xanh ngọc: thân lăng trụ theo đường bao OSM, tháp tròn mái chóp, vòm thấp giữa.
        K.frame(0, 0, 0, 0);
        const C = [[934, -323], [987, -234], [1019, -191], [1115, -141], [1132, -150], [1121, -221], [1042, -336], [992, -376], [966, -394], [915, -361]].map(([a, b]) => [84 + a / 100, 588 + b / 100]);
        let y = 1; for (const p of C) y = Math.max(y, K.gy(...p));
        const c = [C.reduce((s, p) => s + p[0], 0) / 10, y + 0.4, C.reduce((s, p) => s + p[1], 0) / 10], TEAL = 0x4fa99b, H = 0.78;
        K.coarse().col(AC.line);
        C.forEach((p, i) => {
            const q = C[(i + 1) % 10], l = Math.hypot(q[0] - p[0], q[1] - p[1]), P = (t, h, o) => { const v = [p[0] + (q[0] - p[0]) * t, h, p[1] + (q[1] - p[1]) * t], e = 1 + (o || 0) / 0.8; return [c[0] + (v[0] - c[0]) * e, h, c[2] + (v[2] - c[2]) * e]; };
            K.coarse().fill([0x86c3b1, 0x7fb4cc, 0xd9b48c, 0x9ed0bd][i % 4]).face([P(0, y - 0.3), P(1, y - 0.3), P(1, y + H), P(0, y + H)], c, 0).seg(...P(0, y), ...P(0, y + H)).seg(...P(0, y + H), ...P(1, y + H)).seg(...P(0, y), ...P(1, y));
            const m = Math.max(1, Math.round(l / 0.17)); K.fine();
            for (let fl = 0; fl < 4; fl++) for (let k = 0; k < m; k++) { const a = (k + 0.28) / m, b = (k + 0.72) / m, h = y + fl * H / 4; K.fill(0x33525a).face([P(a, h + 0.04, 0.006), P(b, h + 0.04, 0.006), P(b, h + 0.145, 0.006), P(a, h + 0.145, 0.006)], c, 0); }
        });
        K.coarse().fill(TEAL).face(C.map(p => [p[0], y + H, p[1]]), null, 0).cast([...C.map(p => [p[0], y, p[1]]), ...C.map(p => [p[0], y + H, p[1]])]);
        K.turn(94.15, 585.18, [[0.52, y + H], [0.5, y + H + 0.08], [0.16, y + H + 0.24], [0.15, y + H + 0.3], [0, y + H + 0.36]], 20, { rings: [0, 1, 2, 3], ribs: 12 });
        for (const [x, z, r, h, wall] of [[94.98, 586.24, 0.27, 0.94, 0xcfe3d2], [93.42, 584.62, 0.24, 0.9, 0x8cc6b4], [94.5, 586.0, 0.15, 1.08, 0x7fb4cc], [94.98, 585.6, 0.14, 1.0, 0xe3c39a]]) {
            K.coarse().col(AC.line).fill(wall).turn(x, z, [[r, y - 0.2], [r, y + h]], 18, { rings: [1], ribs: 0 }).fill(TEAL).turn(x, z, [[r * 1.12, y + h], [r * 0.5, y + h + r * 0.42], [0, y + h + r * 0.75]], 18, { rings: [0], ribs: 9 }).seg(x, y + h + r * 0.75, z, x, y + h + r * 1.1, z);
            K.fine().fill(0x33525a); const m = Math.round(r * 40); for (let f1 = 1; f1 < 5; f1++) for (let k = 0; k < m; k++) { const a = k / m * 6.283, t = 1.9 / m, e = (q, v) => [x + Math.cos(q) * r * 1.01, y + v, z + Math.sin(q) * r * 1.01], v0 = f1 * h / 5.2; K.face([e(a - t, v0), e(a + t, v0), e(a + t, v0 + 0.11), e(a - t, v0 + 0.11)], [x, y, z], 0); }
        }
        const k = LLZ(683, 2790), ky = K.gy(...k); K.coarse().col(AC.line).fill(0xd9a85c).prism(k[0], k[1], 0.17, ky, 0.26, 6, 0.5).col(AC.roof).fill(0xb5553a).ngonRoof(k[0], k[1], 0.21, 0.02, ky + 0.26, 0.13, 6, 0.5);
    }

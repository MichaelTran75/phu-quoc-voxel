    /*  ĐẠI LỘ APEC — mặt đường là dải ribbon chung với các đường khác (APEC_AVENUE.built,
        xem 05-duong-pha.js); ở đây thêm phần cây và biển: dải phân cách trồng hoa giấy, hai
        hàng chà là, cột đèn, đảo hoa ở đầu phía quảng trường. Đoạn ĐT.975 – ĐT.46 chưa rõ vị
        trí nên chỉ kẻ hai mép bằng nét đứt. */
    function apecAvenue(K) {
        const XZ = P => P.map(([lon, lat]) => { const [px, py] = lonLatToPx(lon, lat); return [px - CX, 0, py - CZ]; });
        const L = lengthPath(XZ(APEC_AVENUE.built)), HW = 0.65, q = [];
        //  Điểm ở quãng d, lệch ngang o (dương: bên phải chiều đi), cao h so với nóc khối.
        const P = (d, o, h) => { pathAt(L, Math.max(0, Math.min(L.len, d)), q); const x = q[0] - q[4] * o, z = q[2] + q[3] * o; return [x, groundY(x + CX, z + CZ) + h, z]; };
        //  Chỗ một con đường khác cắt qua thì chừa dải phân cách và cây.
        const own = new Set(), R = ROAD_SEGS;
        for (let i = 0; i < R.length; i += 5) if (Math.abs(R[i + 4] - HW) < 1e-4) own.add(i);
        const crossed = (p, g) => {
            for (let i = 0; i < R.length; i += 5) {
                if (own.has(i)) continue;
                const dx = R[i + 2] - R[i], dy = R[i + 3] - R[i + 1], x = p[0] + CX - R[i], y = p[2] + CZ - R[i + 1], t = Math.max(0, Math.min(1, (x * dx + y * dy) / (dx * dx + dy * dy || 1)));
                if (Math.hypot(x - dx * t, y - dy * t) < R[i + 4] + g) return true;
            }
            return false;
        };
        K.frame(0, 0, 0, 0);
        K.nofoot(() => {
            const st = 0.5, Y = 0.085;
            for (let d = 0.9; d + st < L.len - 0.5; d += st) {
                const a = P(d, 0, 0), b = P(d + st, 0, 0);
                if (crossed(a, 0.15) || crossed(b, 0.15)) continue;
                const w = 0.12, e = d + st;
                K.coarse().col(AC.leaf).fill(0x86a953).face([P(d, -w, Y), P(e, -w, Y), P(e, w, Y), P(d, w, Y)], null, 0);
                K.fine().seg(...P(d, -w, Y), ...P(e, -w, Y)).seg(...P(d, w, Y), ...P(e, w, Y));
                K.fine().col(0xd9578c).fill(0xb8497a);                             // hoa giấy
                for (const f of [0.25, 0.75]) { const c = P(d + st * f, f > 0.5 ? 0.04 : -0.04, Y); K.turn(c[0], c[2], [[0.055, c[1]], [0.045, c[1] + 0.05], [0, c[1] + 0.065]], 6, { rings: [1] }); }
                K.col(AC.line, 0.8); for (const o of [-0.38, 0.38]) K.seg(...P(d, o, 0.07), ...P(d + st * 0.5, o, 0.07));   // vạch chia làn
            }
            for (let d = 1.3, i = 0; d < L.len - 0.6; d += 0.8, i++) for (const s of [-1, 1]) {
                const o = s * (HW + 0.13), p = P(d, o, 0.01);
                if (crossed(p, 0.2)) continue;
                if (i % 2) { K.coarse().palm(p[0], p[1], p[2], 0.56, 0.05, d * 2.3 + s); continue; }
                K.fine().col(AC.detail); const t = P(d, o - s * 0.22, 0.6); K.seg(p[0], p[1], p[2], p[0], p[1] + 0.58, p[2]).seg(p[0], p[1] + 0.58, p[2], ...t);
            }
            {
                const G = XZ(APEC_AVENUE.guess), D = lengthPath(G), n = Math.ceil(D.len);
                const E = (d, o) => { pathAt(D, d, q); const x = q[0] - q[4] * o, z = q[2] + q[3] * o; return [x, groundY(x + CX, z + CZ) + 0.12, z]; };
                K.coarse().col(0x8a5c9e).dashed(0.3);
                for (const o of [-HW, HW]) for (let i = 0; i < n; i++) K.seg(...E(D.len * i / n, o), ...E(D.len * (i + 1) / n, o));
                K.dashed(0);
            }
        });
        //  Đảo hoa ở đầu phía quảng trường, quanh chân trụ tàu điện.
        const c = P(0, 0, 0.06); pathAt(L, 0, q);
        K.frame(c[0], c[1], c[2], Math.atan2(q[4], q[3]));
        K.coarse().col(AC.leaf).fill(0x86a953).turn(0, 0, [[0.5, 0], [0.46, 0.05], [0, 0.07]], 20, { rings: [0, 1] });
        K.fine().col(0xd9578c).fill(0xb8497a); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; K.turn(Math.cos(a) * 0.4, Math.sin(a) * 0.4, [[0.06, 0.05], [0.045, 0.1], [0, 0.12]], 6, { rings: [1] }); }
    }

    /*  ĐẠI LỘ KHÁCH SẠN — khu đô thị Bãi Đất Đỏ. Ô đất, hướng bờ và lưới đường theo khu đang
        thi công trong OSM (way 1492265156) khớp ảnh chụp từ trên cao; dáng nhà theo phối cảnh
        đã công bố: tháp cong mái vườn, khối đất nung có khoảng trống giữa thân, cặp tháp bậc
        kính sẫm, cặp tháp ôm chung khối đế, và đôi tháp xoắn ở cuối dãy phía đông nam. Vị trí
        từng toà là ước chừng. Khung: gốc giữa đường ven biển, +x ra biển, +z dọc bờ lên bắc. */
    function hotelRow(K, s) {
        const yaw = 158.5 * Math.PI / 180, U0 = 2.4, TAU = Math.PI * 2;
        const x0 = s.x + U0 * Math.cos(yaw), z0 = s.z + U0 * Math.sin(yaw), y0 = footY(s.px, s.py, 6) + 0.02;
        const F = (u, v, a) => K.frame(u === undefined ? x0 : x0 + u * Math.cos(yaw) - v * Math.sin(yaw), y0, u === undefined ? z0 : z0 + u * Math.sin(yaw) + v * Math.cos(yaw), yaw + (a || 0));
        const land = (u, v) => isLand(x0 + u * Math.cos(yaw) - v * Math.sin(yaw) + CX, z0 + u * Math.sin(yaw) + v * Math.cos(yaw) + CZ);
        F();
        //  Bãi cát, rặng dừa, đường ven biển, đường ngang, đường trong.
        K.coarse().col(AC.line).fill(0xd9c79c).plate([[2.3, 0, -8.2], [2.3, 0, 2.6], [1.0, 0, 3.4], [1.0, 0, -8.2]]);
        K.fill(0x9fb06a).slab(0.12, -8.2, 1.0, 7.0, 0.004);
        const road = (a, b, c, d) => { K.coarse().col(AC.detail).fill(0x8d8b82).slab(a, b, c, d, 0.012); };
        road(-0.45, -8.4, 0.05, 8.2);
        for (const v of [-5.95, -3.35, 0.0, 3.35, 5.85]) road(-5.6, v - 0.15, -0.45, v + 0.15);
        road(-5.9, -8.4, -5.6, 6.6); road(-3.05, -8.4, -2.8, 6.6);
        K.fine().col(AC.line); for (let v = -8.2; v < 8; v += 0.5) K.seg(-0.2, 0.018, v, -0.2, 0.018, v + 0.25);
        for (let i = 0; i < 26; i++) { const v = -7.9 + i * 0.56, u = 0.32 + 0.45 * ((i * 7) % 5) / 4; K.coarse().palm(u, 0, v, 0.58 + 0.05 * (i % 4), 0.12, i * 2.4); }
        for (let i = 0; i < 11; i++) { const v = -7.6 + i * 0.95; if (land(1.6, v)) K.parasol(1.45 + 0.25 * (i % 2), 0, v, 0.17, 0.26, [FC.red, FC.warm, FC.blue][i % 3]); }

        const GR = 0x86a953, skin = 0x93a5ab;
        const garden = (u, v, w, d, y) => { K.coarse().col(AC.leaf).fill(GR).box(u, v, w, d, y, 0.04); K.fine(); for (let i = 0; i < 3; i++) K.tree(u, y + 0.04, v + d * (i - 1) * 0.3, 0.17, 0.08); };
        const podium = (u, v, w, d, h) => { K.coarse().col(AC.line).fill(FC.white).box(u, v, w, d, 0, h); for (const q of [0, 1, 2, 3]) { const a = (q % 2 ? w : d) / 2 - 0.06; K.grid(K.on(u, v, q, (q % 2 ? d : w) / 2), -a, a, 0.05, h - 0.04, Math.round(a * 7), 2, { mw: 0.08, mh: 0.12, lit: 5 }); } };
        //  Tháp hộp: ban công chạy suốt mỗi tầng trên hai mặt dài, kính ở hai đầu hồi, mái chìa.
        const slabTower = (u, v, w, d, y, h, fill) => {
            K.coarse().col(AC.line).fill(fill || FC.white).box(u, v, w, d, y, h);
            for (const q of [0, 1, 2, 3]) { const a = (q % 2 ? w : d) / 2 - 0.05; K.grid(K.on(u, v, q, (q % 2 ? d : w) / 2), -a, a, y + 0.05, y + h - 0.05, Math.max(3, Math.round(a * 11)), Math.round(h / 0.19), { mw: 0.08, mh: 0.22, lit: 7 }); }
            K.coarse().fill(FC.white).box(u, v, w + 0.12, d + 0.12, y + h, 0.05); garden(u, v, w * 0.7, d * 0.7, y + h + 0.05);
        };
        //  Tháp bầu dục: vành ban công từng tầng, sống đứng, mái vườn.
        const oval = (u, v, r, sz, y, h, fill) => {
            const n = Math.round(h / 0.17), pr = [[r, y], [r, y + h], [0, y + h]];
            K.coarse().col(AC.line).fill(fill || skin).turn(u, v, pr, 24, { rings: [0, 1], sz });
            K.fine().col(AC.detail, 0.9); for (let i = 1; i < n; i++) K.ell(u, y + h * i / n, v, r * 1.015, r * sz * 1.015, 24);
            K.micro(); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; K.seg(u + Math.cos(a) * r * 1.01, y, v + Math.sin(a) * r * sz * 1.01, u + Math.cos(a) * r * 1.01, y + h, v + Math.sin(a) * r * sz * 1.01); }
            K.coarse().col(AC.leaf).fill(GR).turn(u, v, [[r * 0.8, y + h], [r * 0.72, y + h + 0.07], [0, y + h + 0.1]], 18, { rings: [0], sz });
        };
        const pool = (u, v, w, d, y) => K.coarse().col(AC.water).fill(FC.water).slab(u - w / 2, v - d / 2, u + w / 2, v + d / 2, y);

        //  1 · Tháp cong đôi lớp, cạnh trung tâm hội nghị.
        podium(-1.6, 6.9, 1.9, 1.5, 0.4); pool(-0.95, 6.9, 0.3, 0.9, 0.41); oval(-1.85, 6.9, 0.48, 1.3, 0.4, 2.7);
        //  2 · Khối đất nung: hai chân, thân bắc cầu, khoảng trống ở giữa, đỉnh giật cấp.
        {
            const v = 4.6, c = 0xb98468; podium(-1.6, v, 1.8, 2.0, 0.32);
            for (const e of [-1, 1]) slabTower(-1.7, v + e * 0.62, 0.85, 0.55, 0.32, e > 0 ? 2.55 : 2.2, c);
            K.coarse().col(AC.line).fill(c).nofoot(() => K.box(-1.7, v, 0.8, 0.7, 1.45, 0.7).box(-1.7, v, 0.8, 0.7, 0.32, 0.42));
            K.grid(K.on(-1.7, v, 0, 0.4), -0.32, 0.32, 1.5, 2.1, 4, 3, { mw: 0.1, mh: 0.2, lit: 3 }); K.grid(K.on(-1.7, v, 2, 0.4), -0.32, 0.32, 1.5, 2.1, 4, 3, { mw: 0.1, mh: 0.2 });
        }
        //  3–4 · Tháp bậc kính sẫm và tháp tròn đứng cạnh.
        podium(-1.6, 1.7, 1.8, 2.5, 0.36); slabTower(-1.75, 2.25, 0.9, 0.7, 0.36, 2.7, 0x71858c); slabTower(-1.75, 1.6, 0.9, 0.5, 0.36, 1.9, 0x71858c); oval(-1.6, 0.92, 0.42, 1, 0.36, 2.3); pool(-0.9, 1.9, 0.26, 0.8, 0.37);
        //  5–6 · Cặp tháp ôm chung khối đế.
        podium(-1.65, -1.7, 1.9, 2.7, 0.42); for (const e of [-1, 1]) oval(-1.85, -1.7 + e * 0.75, 0.42, 1.25, 0.42, e > 0 ? 2.15 : 2.4, 0x9db2b8); pool(-0.98, -1.7, 0.3, 1.3, 0.43);
        //  7 · Tháp bậc xếp hộp.
        podium(-1.6, -4.65, 1.8, 2.0, 0.36);
        for (let i = 0; i < 4; i++) { const a = 1.0 - i * 0.03, y = 0.36 + i * 0.66; K.coarse().col(AC.line).fill(i % 2 ? FC.white : skin).nofoot(() => K.box(-1.7 + (i % 2) * 0.12, -4.65 + (i % 2 ? 0.12 : -0.08), a, 1.2, y, 0.6)); for (const q of [0, 1, 2, 3]) K.grid(K.on(-1.7 + (i % 2) * 0.12, -4.65 + (i % 2 ? 0.12 : -0.08), q, q % 2 ? 0.6 : a / 2), q % 2 ? -0.42 : -0.55, q % 2 ? 0.42 : 0.55, y + 0.04, y + 0.57, q % 2 ? 5 : 7, 3, { mw: 0.08, mh: 0.2, lit: 6 }); K.coarse().col(AC.leaf).fill(GR).nofoot(() => K.box(-1.7, -4.65, a + 0.1, 1.3, y + 0.6, 0.06)); }
        //  8–9 · Đôi tháp xoắn cuối dãy: mặt cắt vuông xoay dần, đỉnh vát.
        podium(-1.6, -7.2, 1.7, 2.0, 0.3);
        for (const e of [-1, 1]) {
            const H = e > 0 ? 3.7 : 3.3, N = 20, cv = -7.2 + e * 0.48, lv = i => { const t = i / N, a = Math.PI / 4 + e * t * 0.75, r = 0.52 * (1 - 0.16 * Math.sin(t * Math.PI) - 0.06 * t); return [0, 1, 2, 3].map(k => { const b = a + k * Math.PI / 2; return [-1.65 + Math.cos(b) * r, 0.3 + H * t + (i === N ? 0.16 * Math.cos(b) : 0), cv + Math.sin(b) * r * 0.9]; }); };
            let A = lv(0);
            for (let i = 1; i <= N; i++) {
                const B = lv(i), m = [-1.65, B[0][1], cv];
                for (let k = 0; k < 4; k++) { const j = (k + 1) % 4; K.coarse().col(AC.line).fill(0x7fa3b0).face([A[k], A[j], B[j], B[k]], m, 0).seg(...A[k], ...B[k]); K.micro().col(AC.detail, 0.7); for (const f of [0.25, 0.5, 0.75]) K.seg(...[0, 1, 2].map(c => A[k][c] + (A[j][c] - A[k][c]) * f), ...[0, 1, 2].map(c => B[k][c] + (B[j][c] - B[k][c]) * f)); }
                K.fine().col(AC.detail, 0.9).poly(B, true); A = B;
            }
            K.coarse().col(AC.line).fill(FC.white).face(A, null, 0).poly(A, true); K.cast(lv(0).concat(A));
        }
        //  10–13 · Hàng sau: bốn tháp hộp cao thấp khác nhau.
        for (const [v, h, c] of [[4.6, 2.9, skin], [1.7, 3.2, FC.white], [-1.7, 2.7, 0xb39a84], [-4.65, 3.1, skin]]) { podium(-4.2, v, 1.5, 1.8, 0.3); slabTower(-4.25, v, 0.8, 1.25, 0.3, h, c); pool(-3.65, v, 0.22, 0.9, 0.31); }
        //  Quảng trường và hai dãy nhà phố mái cỏ.
        K.coarse().col(AC.line).fill(0xd0c7b2).slab(-5.4, -8.2, -3.2, -6.2, 0.01).col(AC.water).fill(FC.water).disc(-4.3, 0.02, -7.2, 0.5, 0.5, 20);
        K.coarse().col(AC.wake); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; K.curve(t => [-4.3 + Math.cos(a) * 0.36 * t, 0.03 + 1.5 * t * (1 - t), -7.2 + Math.sin(a) * 0.36 * t], 6); } K.seg(-4.3, 0.03, -7.2, -4.3, 0.6, -7.2);
        for (const u of [-5.15, -3.45]) for (const v of [-7.9, -7.2, -6.5]) K.coarse().tree(u, 0, v, 0.36, 0.15);
        //  Hai cần trục tháp: khu này còn đang thi công.
        for (const [u, v, a] of [[-2.55, 3.6, 0.7], [-3.4, -3.1, 2.5]]) {
            F(u, v, a); K.coarse().col(AC.crane).fill(FC.crane).nofoot(() => K.box(0, 0, 0.07, 0.07, 0, 3.7)); K.seg(-0.5, 3.72, 0, 1.7, 3.72, 0).seg(0, 4.0, 0, 1.5, 3.72, 0).seg(0, 4.0, 0, -0.5, 3.72, 0).seg(0, 3.7, 0, 0, 4.0, 0).nofoot(() => K.box(-0.45, 0, 0.14, 0.09, 3.56, 0.14));
            K.fine(); for (let i = 0; i < 14; i++) K.seg(i % 2 ? 0.036 : -0.036, i * 0.264, 0.036, i % 2 ? -0.036 : 0.036, (i + 1) * 0.264, 0.036); K.seg(1.2, 3.72, 0, 1.2, 2.9, 0);
        }
    }

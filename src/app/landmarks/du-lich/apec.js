    /*  KHU APEC 2027 — dải lấn biển dưới chân núi, phía BẮC Thị trấn Hoàng Hôn. Vị trí
        lấy từ ba dấu mốc khớp nhau: khu đất đang thi công trong OSM, ga cuối "Đảo Ngọc"
        của tàu điện, và ảnh công trường chụp từ trên cao (núi – nhà hát – trung tâm hội
        nghị – khách sạn, xếp dọc bờ từ tây bắc sang đông nam). Hình dáng theo phối cảnh
        đã công bố: mái trung tâm hội nghị là một dãy sóng bạc đổ xuống phía biển; nhà
        hát mái vỏ vàng nghiêng, vân vảy rồng, trên vành cột xiên; bến du thuyền.
        Khung: +x ra biển (nam), +z dọc bờ về phía tây. */
    function apecCluster(K, s) {
        const yaw = 100 * Math.PI / 180, y0 = footY(s.px, s.py, 3) + 0.05, dn = y0 - SEA_Y() + 0.25;
        const F = () => K.frame(s.x, y0, s.z, yaw);
        const sub = (u, v, dir, k) => K.frame(K.wx(u, v), y0, K.wz(u, v), yaw + dir, k);
        F().coarse();
        //  Nền lấn biển: bờ kè, mặt lát, đường dạo lát gỗ ven nước.
        K.col(AC.line).fill(0xb9ae96).nofoot(() => K.extrude([[-3.4, -9.6], [4.1, -9.6], [4.1, 12.4], [-3.4, 12.4]], -dn, dn));
        K.fine().col(AC.trunk, 0.8).fill(0xa98f68).slab(3.35, -9.6, 4.1, 12.4, 0.012); K.micro().col(AC.trunk, 0.5); for (let v = -9.5; v < 12.4; v += 0.16) K.seg(3.35, 0.016, v, 4.1, 0.016, v);
        K.coarse().col(AC.detail).fill(FC.stone); for (let v = -9.2; v < 12.3; v += 0.9) K.nofoot(() => K.box(4.16, v, 0.1, 0.1, -dn, dn));
        K.fine().col(AC.detail).rail([[4.08, 0.01, -9.6], [4.08, 0.01, 12.4]], 0.1, 0.4);
        //  Đường nội khu phía núi.
        K.col(AC.detail).fill(0x8d8b82).slab(-3.3, -9.6, -2.75, 12.4, 0.012); K.col(AC.line); for (let v = -9.4; v < 12.2; v += 0.5) K.seg(-3.02, 0.018, v, -3.02, 0.018, v + 0.25);

        /*  TRUNG TÂM HỘI NGHỊ – TRIỂN LÃM: khối kính bốn tầng, mái gồm 14 dải bạc. Mỗi
            dải lượn từ phía núi ra biển rồi gập xuống như ngọn sóng; dải sau cao thấp
            lệch pha dải trước nên khe giữa hai dải hở ra một vệt kính. */
        const NS = 14, V0 = -7.0, V1 = 2.4, dv = (V1 - V0) / NS, X0 = -2.5, X1 = 2.75;
        K.coarse().col(AC.line).fill(0xc8b48e).box(-0.1, (V0 + V1) / 2, 4.2, V1 - V0 - 0.35, 0, 0.92);
        K.fine().col(AC.detail, 0.85);
        K.grid(K.on(-0.1, (V0 + V1) / 2, 0, 2.1), -4.4, 4.4, 0.04, 0.9, 34, 3, { mw: 0.07, mh: 0.12, lit: 8 });
        K.grid(K.on(-0.1, (V0 + V1) / 2, 2, 2.1), -4.4, 4.4, 0.04, 0.9, 34, 3, { mw: 0.07, mh: 0.12, lit: 8 });
        for (const q of [1, 3]) { const P = K.on(-0.1, (V0 + V1) / 2, q, (V1 - V0 - 0.35) / 2); K.fill(FC.glass).face([P(-1.5, 0.03, 0.01), P(1.5, 0.03, 0.01), P(1.5, 0.9, 0.01), P(-1.5, 0.9, 0.01)], P(0, 0.4, -1), 0); for (let i = 0; i < 9; i++) K.seg(...P(-1.5, 0.1 + i * 0.09, 0.02), ...P(1.5, 0.1 + i * 0.09, 0.02)); }
        const wave = (f, i) => {
            const c = i / (NS - 1), body = 1.14 + 0.26 * Math.sin(c * Math.PI) + 0.17 * Math.sin(f * 5.6 + 0.7 + (i % 2 ? 0.55 : 0) + c * 1.6), t = Math.max(0, (f - 0.8) / 0.2);
            return body * (1 - t * t * t * 0.8) - 0.12 * Math.pow(Math.max(0, 1 - f / 0.1), 2);
        };
        for (let i = 0; i < NS; i++) {
            const a = V0 + dv * i + 0.02, b = a + dv - 0.05, m = (a + b) / 2, N = 18;
            const at = (f, q) => { const t = Math.max(0, (f - 0.8) / 0.2); return [X0 + (X1 - X0) * (f < 0.8 ? f : 0.8 + 0.2 * Math.sin(t * Math.PI / 2)), wave(f, i) + 0.05 * Math.sin(q * Math.PI), a + (b - a) * q]; };
            K.coarse().col(AC.line).fill(i % 2 ? 0xc3c8cb : 0xd3d5d3).surf(at, N, 3, 0, 3);
            for (const q of [0, 1]) for (let j = 0; j < N; j++) { const p = at(j / N, q), r = at((j + 1) / N, q); K.fill(0xa79c82).face([p, r, [r[0], r[1] - 0.09, r[2]], [p[0], p[1] - 0.09, p[2]]], [p[0], p[1], m], 0); }
            K.fine().col(AC.detail, 0.55); for (const q of [0.33, 0.67]) K.curve(f => at(f, q), N);
            K.micro().col(AC.detail, 0.5); for (let j = 1; j < 24; j++) K.curve(q => at(j / 24, q), 3);
        }
        K.coarse().col(AC.line).fill(FC.white).box(-0.3, V1 + 0.35, 1.7, 0.7, 0.62, 0.05); for (const u of [-1.0, 0.4]) K.pillar(u, V1 + 0.6, 0.035, 0, 0.62);
        K.sign(K.on(-0.3, V1, 1, 0.7), -0.8, 0.8, 0.66, 0.84, 0x35708f, 0.01, 'APEC PHÚ QUỐC');

        /*  QUẢNG TRƯỜNG & CÔNG VIÊN giữa hai công trình: hồ cạn, 21 cột cờ của 21 nền
            kinh tế thành viên, bãi cỏ sọc, hàng dừa. */
        K.fine().col(AC.water).fill(FC.water).slab(-2.3, 3.35, -0.6, 3.85, 0.02).slab(0.2, 3.35, 1.9, 3.85, 0.02);
        //  Đài phun nước: mỗi hồ một hàng vòi, tia toả hai bên, cột nước cao ở giữa.
        for (const [a, b] of [[-2.3, -0.6], [0.2, 1.9]]) for (let i = 0; i < 6; i++) {
            const u = a + (b - a) * (i + 0.5) / 6, h = i === 2 || i === 3 ? 0.62 : 0.4;
            K.coarse().col(AC.wake); for (const e of [-1, 1]) K.curve(t => [u, 0.03 + h * 0.62 * 4 * t * (1 - t), 3.6 + e * 0.2 * t], 7);
            K.seg(u, 0.03, 3.6, u, h, 3.6); K.fine(); for (const e of [-1, 1]) K.curve(t => [u + e * 0.1 * t, h * (1 - 0.5 * t * t), 3.6], 4);
        }
        for (let i = 0; i < 7; i++) K.fine().col(AC.leaf, 0.8).fill(i % 2 ? 0x86a953 : 0x97b765).slab(-2.3 + i * 0.62, 4.15, -1.68 + i * 0.62, 5.45, 0.018);
        for (let i = 0; i < 21; i++) { const v = 3.1, u = -2.4 + i * 0.24; K.coarse().col(AC.line).seg(u, 0, v, u, 0.72, v); K.fine().col([AC.red, AC.blue, AC.detail, AC.green, AC.warm][i % 5]).plate([[u, 0.71, v], [u + 0.17, 0.7, v], [u + 0.17, 0.59, v], [u, 0.6, v]]); }

        /*  NHÀ HÁT: gò cỏ, thân kính ánh vàng, vành cột xiên loe ra đỡ mái, mái vỏ lệch
            đỉnh vân vảy rồng (hai họ đường xoắn chéo nhau). */
        const cx = 0.1, cv = 8.6, TAU = Math.PI * 2;
        K.coarse().col(AC.leaf).fill(0x86a953).turn(cx, cv, [[2.75, 0], [2.2, 0.16], [1.75, 0.2], [0, 0.2]], 36, { rings: [0, 2] });
        K.fine().col(AC.detail).fill(0xd0c7b2); for (const a of [0.5, 2.3, 4.0, 5.4]) K.curve(t => [cx + Math.cos(a + t * 0.9) * (2.7 - 1.0 * t), 0.03 + 0.18 * t, cv + Math.sin(a + t * 0.9) * (2.7 - 1.0 * t)], 10);
        K.coarse().col(AC.line).fill(0xc79a52).turn(cx, cv, [[1.36, 0.2], [1.55, 1.0], [0, 1.0]], 36, { rings: [0, 1], ribs: 0 });
        K.fine().col(AC.detail); for (let i = 0; i < 36; i++) { const a = i / 36 * TAU; K.seg(cx + Math.cos(a) * 1.36, 0.2, cv + Math.sin(a) * 1.36, cx + Math.cos(a) * 1.55, 1.0, cv + Math.sin(a) * 1.55); }
        for (const [r, y] of [[1.41, 0.4], [1.455, 0.6], [1.5, 0.8]]) K.ell(cx, y, cv, r, r, 36);
        const RX = 2.35, RZ = 2.12, hr = (r, a) => 1.06 + 0.2 * Math.cos(a - 2.5) * r + 0.62 * Math.pow(Math.max(0, 1 - Math.pow(r, 2.1)), 0.9) + 0.07 * Math.sin(2 * a + 0.6) * r * r;
        const shell = (r, a) => [cx + Math.cos(a) * RX * r - 0.55 * (1 - r), hr(r, a), cv + Math.sin(a) * RZ * r + 0.45 * (1 - r)];
        for (let i = 0; i < 26; i++) {                                              // cột xiên
            const a = i / 26 * TAU, b = a + 0.1, p = [cx + Math.cos(a) * 1.55, 0.18, cv + Math.sin(a) * 1.55], q = [cx + Math.cos(b) * 1.98, hr(0.88, b) - 0.06, cv + Math.sin(b) * 1.82];
            K.coarse().col(AC.trunk).fill(FC.wood).tube(t => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t, 0.035], 1, 5, { lr: 0, ll: 0 }).seg(...p, ...q);
        }
        K.coarse().col(AC.warm).fill(0xcfa873).surf((r, t) => shell(1 - r, t * TAU), 9, 36, 9, 0);
        K.fill(0x7d6546).surf((r, t) => { const p = shell(1 - 0.3 * r, t * TAU); return [p[0], hr(1, t * TAU) - 0.05 - 0.02 * r, p[2]]; }, 1, 36, 0, 0, [cx, 9, cv]);     // bụng mái
        for (let i = 0; i < 36; i++) { const p = shell(1, i / 36 * TAU), q = shell(1, (i + 1) / 36 * TAU); K.fill(0xa9834f).face([p, q, [q[0], q[1] - 0.06, q[2]], [p[0], p[1] - 0.06, p[2]]], [cx, 0.8, cv], 0); }
        K.fine().col(AC.roof, 0.6); for (const d of [-1, 1]) for (let i = 0; i < 30; i++) K.curve(t => { const p = shell(1 - 0.9 * t, i / 30 * TAU + d * t * 1.1); return [p[0], p[1] + 0.006, p[2]]; }, 9);

        /*  KHÁCH SẠN phía đông nam: khối đế có vườn, hai tháp ban công xanh. */
        K.coarse().col(AC.line).fill(0xd0c7b2).box(-0.4, -8.45, 3.6, 1.9, 0, 0.5); K.grid(K.on(-0.4, -8.45, 0, 1.8), -0.85, 0.85, 0.05, 0.46, 9, 2, { mh: 0.12 });
        K.fine().col(AC.water).fill(FC.water).slab(0.5, -9.1, 1.2, -7.8, 0.51);
        for (const [u, h, w] of [[-1.35, 3.1, 1.0], [-0.1, 2.5, 0.9]]) {
            K.coarse().col(AC.line).fill(FC.white).box(u, -8.45, w, 1.5, 0.5, h);
            for (const q of [0, 1, 2, 3]) { const P = K.on(u, -8.45, q, q % 2 ? 0.75 : w / 2), a = (q % 2 ? w : 1.5) / 2 - 0.05; K.grid(P, -a, a, 0.56, 0.5 + h - 0.05, q % 2 ? 5 : 8, Math.round(h / 0.2), { lit: 6 }); }
            K.coarse().col(AC.leaf).fill(0x86a953).box(u, -8.45, w * 0.8, 1.2, 0.5 + h, 0.05);
        }

        //  BẾN DU THUYỀN trước nhà hát: đê chắn hình chữ L, bốn cầu phao, thuyền đậu hai bên.
        const wy = SEA_Y() - y0 + 0.07;
        K.nofoot(() => {
            K.coarse().col(AC.line).fill(FC.stone).box(6.0, 11.9, 3.8, 0.32, wy - 0.3, 0.42).box(7.9, 8.6, 0.32, 6.9, wy - 0.3, 0.42).box(6.9, 5.25, 1.8, 0.28, wy - 0.3, 0.42);
            K.fine().col(AC.trunk).fill(0xb79f78); for (let i = 0; i < 4; i++) K.box(5.55, 6.5 + i * 1.4, 2.9, 0.12, wy, 0.05);
        });
        for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) for (const e of [-1, 1]) {
            if ((i * 3 + j * 5 + e) % 7 === 0) continue;
            sub(4.6 + j * 0.52, 6.5 + i * 1.4 + e * 0.32, -e * Math.PI / 2, 0.24); K.frame(K.wx(0, 0), y0 + wy, K.wz(0, 0), yaw + e * Math.PI / 2, 0.24); (j + i) % 3 ? MODEL.speed(K) : MODEL.sail(K); F();
        }
        //  Hàng dừa dọc đường dạo và quanh công viên.
        for (let v = -9.2; v < 12.2; v += 0.62) K.coarse().palm(3.12, 0, v, 0.62 + 0.06 * (Math.round(v * 5) % 3), 0.1, v * 1.7);
        for (let i = 0; i < 7; i++) for (const v of [2.95, 5.65]) K.palm(-2.3 + i * 0.72, 0, v, 0.6, 0.1, i * 2.1 + v);
        for (let v = -9; v < 12.3; v += 0.9) K.tree(-2.5, 0, v, 0.42, 0.16);
    }

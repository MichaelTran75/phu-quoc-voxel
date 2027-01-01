    /* ════════ DU LỊCH ════════ */

    /*  VÒNG ĐU QUAY (VinWonders). Hai vành giàn, nan hoa cáp, trục, hai khung chữ
        A có giằng, sàn đón khách. Mặt bánh xe quay ra biển. Phần quay là một nhóm
        riêng xoay quanh trục; cabin là bể nét tính lại mỗi khung để LUÔN THẲNG
        ĐỨNG như cabin thật — bản trước cabin quay nghiêng theo vành. */
    function ferrisWheel(K, A, s, R) {
        const yaw = dirTo(s.px, s.py, false) - Math.PI / 2;
        const base = footY(s.px, s.py, 4), hubH = R * 1.12, t = R * 0.085, legX = R * 0.6, zL = t + R * 0.14;
        K.frame(s.x, base, s.z, yaw).coarse().col(AC.line);
        for (const zs of [-1, 1]) {
            const z = zs * zL, za = zs * (t + 0.12);
            K.seg(-legX, 0, z, 0, hubH, za).seg(legX, 0, z, 0, hubH, za)
                .seg(-legX * 0.64, hubH * 0.36, z * 0.92, legX * 0.64, hubH * 0.36, z * 0.92);
            K.fine().col(AC.detail, 0.8);
            for (const sx of [-1, 1]) {              // chân giàn: thanh thứ hai + bậc chéo
                const ix = sx * legX * 0.86;
                K.seg(ix, 0, z, 0, hubH * 0.94, za);
                for (let i = 0; i < 6; i++) {
                    const f0 = i / 6, f1 = (i + 1) / 6;
                    K.seg(sx * legX * (1 - f0), hubH * f0, z + (za - z) * f0, ix * (1 - f1), hubH * 0.94 * f1, z + (za - z) * f1);
                }
            }
            K.coarse().col(AC.line);
        }
        K.seg(0, hubH, -zL * 0.95, 0, hubH, zL * 0.95);                         // trục
        K.fill(FC.stone).box(0, 0, R * 1.72, zL * 2 + 1.4, -0.12, 0.17);         // sàn
        for (const zs of [-1, 1]) for (const sx of [-1, 1]) {                     // chân chữ A: hộp thép đặc
            const w = R * 0.028, A0 = [sx * legX, 0.05, zs * zL], B0 = [0, hubH, zs * (t + 0.12)];
            K.fill(FC.white); for (const [e, f] of [[[-w, 0], [w, 0]], [[0, -w], [0, w]]]) K.plate([[A0[0] + e[0], A0[1], A0[2] + e[1]], [A0[0] + f[0], A0[1], A0[2] + f[1]], [B0[0] + f[0] * 0.6, B0[1], B0[2] + f[1] * 0.6], [B0[0] + e[0] * 0.6, B0[1], B0[2] + e[1] * 0.6]]);
            K.cast([[A0[0] - w, 0.05, A0[2]], [A0[0] + w, 0.05, A0[2]], B0]).fill(FC.stone).box(sx * legX, zs * zL, w * 5, w * 5, 0, 0.25);
        }
        for (let i = 0; i < 24; i++) { const q = j => { const a = j / 24 * Math.PI * 2; return [Math.cos(a) * R, hubH + Math.sin(a) * R, 0]; }, q2 = j => { const a = j / 24 * Math.PI * 2; return [Math.cos(a) * R * 0.95, hubH + Math.sin(a) * R * 0.95, 0]; }; K.cast([q(i), q(i + 1), q2(i), q2(i + 1)]); }   // bóng vành
        K.fine().col(AC.detail, 0.85);
        for (const sx of [-1, 1]) K.seg(sx * legX, 0, -zL, sx * legX * 0.5, hubH * 0.5, zL).seg(sx * legX, 0, zL, sx * legX * 0.5, hubH * 0.5, -zL);
        K.col(AC.line).box(0, 0, R * 0.55, t * 2 + 0.7, 0.05, R * 0.1).fill(FC.blue).box(0, 0, R * 0.72, t * 2 + 1.2, R * 0.1 + 0.05, R * 0.02).col(AC.detail).openings(0, 0, R * 0.55, t * 2 + 0.7, 0.05, R * 0.1, { step: R * 0.07, mul: [2, 2], fill: FC.glass });
        for (let i = 0; i < 5; i++) K.seg(-R * 0.3, 0.3, zL + 0.9 + i * 0.35, R * 0.3, 0.3, zL + 0.9 + i * 0.35);   // rào xếp hàng

        //  Phần quay — dựng trong hệ của chính nó (tâm trục ở gốc).
        const W = lineKit(), N = 48, Ri = R * 0.9, KS = 16;
        W.coarse().col(AC.line);
        for (const z of [-t, t]) W.vring(0, 0, z, R, N);
        for (let i = 0; i < KS; i++) {
            const a = i / KS * Math.PI * 2;
            for (const z of [-t, t]) W.seg(Math.cos(a) * R * 0.07, Math.sin(a) * R * 0.07, z * 0.55, Math.cos(a) * R, Math.sin(a) * R, z);
        }
        W.fine().col(AC.detail, 0.8);
        for (const z of [-t, t]) {
            W.vring(0, 0, z, Ri, N);
            for (let i = 0; i < N; i++) {           // giàn tam giác giữa vành ngoài và vành trong
                const a0 = i / N * Math.PI * 2, a1 = (i + 0.5) / N * Math.PI * 2;
                W.seg(Math.cos(a0) * R, Math.sin(a0) * R, z, Math.cos(a1) * Ri, Math.sin(a1) * Ri, z);
                W.seg(Math.cos(a1) * Ri, Math.sin(a1) * Ri, z, Math.cos(a0 + Math.PI * 2 / N) * R, Math.sin(a0 + Math.PI * 2 / N) * R, z);
            }
            W.vring(0, 0, z * 0.55, R * 0.07, 10);
        }
        for (const [r0, r1] of [[0.975, 1], [0.9, 0.912]]) for (let i = 0; i < N; i++) { const p = (j, r, z) => { const a = j / N * Math.PI * 2; return [Math.cos(a) * R * r, Math.sin(a) * R * r, z]; }; W.fill(FC.white); for (const z of [-t, t]) W.face([p(i, r0, z), p(i + 1, r0, z), p(i + 1, r1, z), p(i, r1, z)], [0, 0, 0], 0); for (const z of [-t, t]) W.face([p(i, r1, z * 0.88), p(i + 1, r1, z * 0.88), p(i + 1, r1, z), p(i, r1, z)], [0, 0, 0], 0); }
        for (const z of [-t * 0.7, t * 0.7]) W.fill(0x6f7776).face(Array.from({ length: 16 }, (_, i) => { const a = i / 8 * Math.PI; return [Math.cos(a) * R * 0.08, Math.sin(a) * R * 0.08, z]; }), [0, 0, 0], 0);
        W.hulls.length = 0;
        for (let i = 0; i < N; i += 3) { const a = i / N * Math.PI * 2; W.seg(Math.cos(a) * R, Math.sin(a) * R, -t, Math.cos(a) * R, Math.sin(a) * R, t); }
        W.col(AC.warm);
        for (let i = 0; i < N; i += 2) W.vring(0, 0, t + 0.02, R * 1.012, 1, i / N * Math.PI * 2, (i + 1) / N * Math.PI * 2);
        const spin = new THREE.Group(), hub = new THREE.Group();
        mountKit(A, W, spin);
        hub.add(spin);
        hub.position.set(s.x, base + hubH, s.z);
        hub.rotation.y = -yaw;                   // three quay ngược chiều quy ước của bộ nét
        A.group.add(hub);

        //  Cabin luôn thẳng đứng: 16 cabin kính, đội xe riêng tính lại mỗi khung.
        const G = 16, w = R * 0.065, h = R * 0.08, cy = Math.cos(yaw), sy = Math.sin(yaw);
        const F = fleet(A, G, K => {
            K.coarse().col(AC.warm).fill(FC.glass).turn(0, 0, [[w * 0.55, -h * 2.3], [w, -h * 1.9], [w, -h * 0.95], [w * 0.6, -h * 0.45], [0, -h * 0.4]], 8, { rings: [0, 1, 2, 3], ribs: 8 });
            K.fill(FC.warm).skin(0, 0, [[w * 0.6, -h * 2.32], [w * 1.02, -h * 1.9], [w * 1.02, -h * 1.6]], 8).skin(0, 0, [[w * 1.02, -h * 0.95], [w * 0.6, -h * 0.42], [0, -h * 0.38]], 8).seg(0, 0, 0, 0, -h * 0.4, 0);
        });
        A.upd.push(tt => {
            const ang = -tt * 0.12;
            for (let g = 0; g < G; g++) { const p = g / G * Math.PI * 2 + ang, x = Math.cos(p) * R; F.set(g, s.x + cy * x, base + hubH + Math.sin(p) * R, s.z + sy * x, cy, sy, 1); }
            F.moved();
            spin.rotation.z = ang;
        });
    }

    /*  LÂU ĐÀI & NÚI ĐÁ (VinWonders) — theo ảnh (Wikimedia Commons): lâu đài cổ
        tích nhiều tháp chóp nhọn (tháp chính cao ở giữa, tháp tròn mái nón ở các
        góc, cổng vòm trước hồ) và khối núi đá nhân tạo lởm chởm đứng ngay cạnh vòng
        đu quay. Dựng trong cùng khung với vòng quay: +z hướng ra biển, lâu đài lùi
        vào phía đất liền. */
    function fairyCastle(K, s) {
        const yaw = dirTo(s.px, s.py, false) - Math.PI / 2;
        //  Chọn chỗ đặt trong các vị trí quanh vòng quay: trên đất và xa lòng đường nhất.
        const o = { px: s.px, py: s.py };
        const pick = (cands, r) => {
            let best = null, bd = -1;
            for (const [u, v] of cands) {
                let d = 1e9;
                for (const [a, b] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) { const [x, y] = localPx(o, yaw, u + a, v + b); d = Math.min(d, isLand(x, y) ? roadNear(x, y).d : -1); }
                if (d > bd) { bd = d; best = [u, v]; }
            }
            return best;
        };
        const cc = pick([[12.5, 1], [-12.5, 1], [12.5, -5], [-12.5, -5], [0, 11], [0, -12]], 3);
        //  Núi đá đứng sát vòng quay, cùng phía với lâu đài; ưu tiên mặt quay vào đất liền nếu không chạm đường.
        const sd = Math.sign(cc[0]) || 1, front = localPx(o, yaw, sd * 7.5, -8.5);
        const mm = isLand(front[0], front[1]) && roadNear(front[0], front[1]).d > 1.5 ? [sd * 7.5, -5] : [sd * 7.5, 6];
        const [cpx, cpy] = localPx(o, yaw, cc[0], cc[1]);
        K.frame(cpx - CX, 0, cpy - CZ, yaw, 1.6);
        const cx = 0, cz = 0, g = Math.max(K.gy(cx - 1.3, cz - 1), K.gy(cx + 1.3, cz - 1), K.gy(cx - 1.3, cz + 1), K.gy(cx + 1.3, cz + 1));
        const cone = (x, z, r, y, h) => { for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; K.seg(x + Math.cos(a) * r, y, z + Math.sin(a) * r, x, y + h, z); } return K.ell(x, y, z, r, r, 8); };
        const merlon = (x, z, w, d, y) => { K.fine(); for (let s = 0; s < 4; s++) { const P = K.on(x, z, s, (s % 2 ? d : w) / 2 - 0.03), L = s % 2 ? w : d, n = Math.max(2, Math.round(L / 0.16)); for (let i = 0; i < n; i++) { const [a, , b] = P(-L / 2 + (i + 0.5) * L / n, 0); K.box(a, b, 0.07, 0.07, y, 0.1); } } };
        const spire = (x, z, r, y, h, col) => K.keep(() => K.coarse().col(col).turn(x, z, [[r * 1.12, y], [r, y + h * 0.04], [r * 0.5, y + h * 0.42], [r * 0.2, y + h * 0.76], [0, y + h]], 12, { rings: [0, 2], ribs: 6 }).col(AC.warm).seg(x, y + h, z, x, y + h * 1.14, z).fill(FC.red).plate([[x, y + h * 1.14, z], [x + r * 0.7, y + h * 1.11, z], [x, y + h * 1.07, z]]));
        K.coarse().col(AC.line).fill(0xc4ae92).box(cx, cz, 2.4, 1.7, g, 1.5);
        K.fine().cornice(cx, cz, 2.4, 1.7, g, 0.05, 0.12).cornice(cx, cz, 2.4, 1.7, g + 1.4, 0.06, 0.08); merlon(cx, cz, 2.46, 1.76, g + 1.5);
        K.col(AC.detail).openings(cx, cz, 2.4, 1.7, g + 0.75, 0.6, { step: 0.36, ww: 0.15, hh: 0.38, sill: 0.08, arch: true, mul: [2, 3] });
        K.coarse().col(AC.blue).hip(cx, cz, 1.9, 1.2, g + 1.55, 1.05, 0.05);     // mái dốc đứng của thân chính
        K.col(AC.line).fill(0xcdb89c).box(cx, cz, 0.7, 0.7, g + 1.5, 2.3);         // tháp chính
        K.fine().cornice(cx, cz, 0.7, 0.7, g + 3.66, 0.08, 0.14).col(AC.detail).openings(cx, cz, 0.7, 0.7, g + 2.3, 1.3, { floors: 2, step: 0.36, ww: 0.16, hh: 0.36, arch: true, mul: [2, 2] }); merlon(cx, cz, 0.86, 0.86, g + 3.8);
        spire(cx, cz, 0.42, g + 3.8, 1.9, AC.blue);
        for (const [sx, sz, h, r] of [[-1, -1, 2.1, 0.32], [1, -1, 2.1, 0.32], [-1, 1, 1.7, 0.3], [1, 1, 1.7, 0.3], [-0.45, 1, 2.4, 0.2], [0.45, 1, 2.4, 0.2]]) {
            const x = cx + sx * 1.25, z = cz + sz * 0.9;
            K.coarse().col(AC.line).fill(0xc4ae92).turn(x, z, [[r * 1.12, g], [r, g + 0.12], [r, g + h - 0.22], [r * 1.22, g + h - 0.1], [r * 1.22, g + h], [0, g + h]], 12, { rings: [0, 2, 3, 4], ribs: 4 });
            for (const y of [0.5, 0.75]) for (let k = 0; k < 3; k++) { const a = Math.atan2(sz, sx) + (k - 1) * 0.9, c = Math.cos(a), q = Math.sin(a); K.fine().col(AC.detail).pane((w, yy, o) => [x + c * (r + o) - q * w, yy, z + q * (r + o) + c * w], 0, g + h * y, r * 0.32, 0.2, { arch: true, mul: [1, 1] }); }
            spire(x, z, r * 1.22, g + h, r * 3.4, sz > 0 ? AC.blue : AC.roof);
        }
        const PG = K.on(cx, cz, 1, 0.85);
        K.coarse().col(AC.warm).pane(PG, 0, g, 0.5, 0.86, { arch: true, door: true, mul: [4, 5], fill: FC.wood }).col(AC.detail).fill(FC.stone).box(cx, cz + 1.05, 0.7, 0.4, g - 0.02, 0.08);
        const gl = K.gy(cx, cz + 2.4);                                           // hồ trước lâu đài, vành đá
        K.coarse().col(AC.line).fill(FC.stone).disc(cx, gl + 0.03, cz + 2.4, 1.92, 1.0, 28).col(AC.water).disc(cx, gl + 0.05, cz + 2.4, 1.8, 0.9, 28);
        K.fine().col(AC.wake, 0.7).ell(cx, gl + 0.055, cz + 2.4, 0.5, 0.3, 14).ell(cx, gl + 0.055, cz + 2.4, 0.9, 0.5, 18).col(AC.water).fill(0xbfe0ea).turn(cx, cz + 2.4, [[0.05, gl + 0.05], [0.03, gl + 0.5], [0, gl + 0.62]], 6, { rings: [], ribs: 3 });
        //  Núi đá nhân tạo: các sống đá gãy khúc chụm về ba đỉnh, hai vòng chân.
        const [mpx, mpy] = localPx(o, yaw, mm[0], mm[1]);
        K.frame(mpx - CX - 1.3, 0, mpy - CZ, yaw, 1);
        const mx = 0, mz = 0, gm = K.gy(mx, mz);
        for (const [u, v, r, h, sd] of [[0, 0, 1.9, 4.6, 1], [-1.4, 0.6, 1.5, 3.3, 2], [1.3, -0.7, 1.4, 2.7, 3], [0.7, 1.3, 1.1, 1.7, 4], [-0.9, -1.4, 1.1, 1.9, 5], [2.2, 0.6, 0.7, 0.9, 6], [-2.3, -0.5, 0.7, 1.1, 7]])
            K.coarse().col(AC.trunk).fill(0x8b6f50).rock(mx + u, Math.min(gm, K.gy(mx + u, mz + v)) - 0.1, mz + v, r, h, sd);
        K.coarse().col(AC.water).fill(0x9fd0de).surf((a, b) => [mx + 0.55 + 0.5 * b, gm + 2.7 * (1 - a) + 0.05, mz + 1.55 + 0.75 * a * a - 0.12 * Math.sin(b * Math.PI)], 6, 4, 0, 1).disc(mx + 0.8, gm + 0.06, mz + 2.75, 0.7, 0.5, 14);   // thác nhỏ đổ từ núi
    }

    /*  KHU VUI CHƠI quanh vòng quay (VinWonders). Đường ray tàu lượn theo hình OSM của
        "Cơn thịnh nộ của Zeus", tháp rơi, vòng ghế bay; vị trí dồn vào chỗ trống quanh
        vòng quay vì vòng quay và lâu đài vẽ to hơn thật. Độ cao ray, cổng chào, khu
        máng trượt nước vẽ phỏng theo. */
    function vinRides(K, A) {
        const O = lonLatToPx(103.8549, 10.3380); mapFrame(K, O[0], O[1], 0);
        const RAIL = ringOf([[3.3, -1.1, 0.35], [3.3, -1.4, 0.5], [3.5, -1.7, 1.2], [4.1, -1.8, 2.3], [4.4, -1.4, 2.9], [4.6, -0.6, 2.0], [4.4, -0.3, 0.9], [4.8, 1.4, 0.5], [5.1, 1.6, 1.3], [5.2, 2.1, 2.1], [4.5, 2.5, 1.7], [3.8, 2.1, 0.8], [3.7, 1.6, 0.5], [2.8, 1.4, 1.2], [2.4, -0.2, 1.6], [2.7, -0.8, 0.7]]
            .map(([u, v, h]) => [(u - 3.8) * 1.45 - 7.2, (v - 0.35) * 1.45 - 5.7, h]));
        const N = 120, gR = Math.max(...Array.from({ length: 40 }, (_, i) => { const [u, v] = RAIL(i / 40); return K.gy(u, v); }));
        const R = Array.from({ length: N + 1 }, (_, i) => { const [u, v, h] = RAIL(i / N), [a, b] = RAIL(i / N + 0.003), l = Math.hypot(a - u, b - v) || 1; return [u, gR + h, v, -(b - v) / l * 0.085, (a - u) / l * 0.085]; });
        for (let i = 0; i < N; i++) {
            const a = R[i], b = R[i + 1];
            for (const e of [-1, 1]) K.coarse().col(AC.red).seg(a[0] + e * a[3], a[1], a[2] + e * a[4], b[0] + e * b[3], b[1], b[2] + e * b[4]);
            K.fine().fill(0xb5483c).face([[a[0] - a[3], a[1] - 0.02, a[2] - a[4]], [a[0] + a[3], a[1] - 0.02, a[2] + a[4]], [b[0] + b[3], b[1] - 0.02, b[2] + b[4]], [b[0] - b[3], b[1] - 0.02, b[2] - b[4]]], null, 0).col(AC.detail).seg(a[0] - a[3], a[1], a[2] - a[4], a[0] + a[3], a[1], a[2] + a[4]);
            if (i % 5 === 0) { const y = K.gy(a[0], a[2]), w = 0.05 + 0.06 * (a[1] - y); K.coarse().col(AC.line).seg(a[0], a[1], a[2], a[0] - w * 2, y, a[2] - w).seg(a[0], a[1], a[2], a[0] + w * 2, y, a[2] + w); if (a[1] - y > 1.3) K.fine().seg(a[0] - w, (a[1] + y) / 2, a[2] - w / 2, a[0] + w, (a[1] + y) / 2, a[2] + w / 2); }
        }
        const [sx, sy, sz] = R[0]; K.coarse().col(AC.line).fill(FC.stone).box(sx - 0.1, sz, 0.9, 1.0, K.gy(sx, sz), 0.12).col(AC.trunk); for (const a of [-0.45, 0.25]) for (const b of [-0.4, 0.4]) K.pillar(sx + a, sz + b, 0.03, sy - 0.2, 0.9); K.col(AC.blue).hip(sx - 0.1, sz, 0.8, 0.95, sy + 0.7, 0.3, 0.1);
        const T = 5, F = fleet(A, T, K => K.coarse().col(AC.line).fill(0x3f6c98).box(0, 0, 0.24, 0.17, 0.03, 0.1).fine().col(AC.warm).box(-0.04, 0, 0.05, 0.15, 0.13, 0.09));
        const wx = O[0] - CX, wz = O[1] - CZ, len = [0]; for (let i = 0; i < N; i++) len.push(len[i] + Math.hypot(R[i + 1][0] - R[i][0], R[i + 1][1] - R[i][1], R[i + 1][2] - R[i][2]));
        const at = d => { d = ((d % len[N]) + len[N]) % len[N]; let a = 0, b = N; while (b - a > 1) { const m = (a + b) >> 1; if (len[m] <= d) a = m; else b = m; } return [a, (d - len[a]) / (len[b] - len[a] || 1)]; };
        A.upd.push(t => { for (let i = 0; i < T; i++) { const [k, s] = at(t * 1.1 - i * 0.29), a = R[k], b = R[k + 1], dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1; F.set(i, wx + a[0] + dx * s, a[1] + (b[1] - a[1]) * s, wz + a[2] + dz * s, dx / l, dz / l, 1); } F.moved(); });
        const top = (u, v, r) => Math.max(...[[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].map(p => K.gy(u + p[0], v + p[1])));
        //  Tháp rơi "Xibalba": thân bậc kiểu Maya, cột giàn, vòng ghế.
        { const u = 2.5, v = 2.4, y = top(u, v, 0.6); K.coarse().col(AC.line).fill(0xb79a6c); for (let i = 0; i < 4; i++) K.box(u, v, 1.3 - i * 0.24, 1.3 - i * 0.24, y + i * 0.17, 0.17); K.fill(0x9a5540).box(u, v, 0.3, 0.3, y + 0.68, 3.5); for (let i = 0; i < 9; i++) for (const e of [-0.152, 0.152]) K.fine().col(AC.detail).seg(u - 0.15, y + 0.7 + i * 0.38, v + e, u + 0.15, y + 1.08 + i * 0.38, v + e).seg(u + e, y + 0.7 + i * 0.38, v - 0.15, u + e, y + 1.08 + i * 0.38, v + 0.15); K.coarse().col(AC.warm).turn(u, v, [[0.2, y + 2.9], [0.4, y + 2.95], [0.4, y + 3.1], [0.2, y + 3.15]], 12, { rings: [1, 2], ribs: 12 }).col(AC.red).pyramid(u, v, 0.34, 0.34, y + 4.18, 0.4, 0.06); }
        //  Ghế bay: dù tròn, ghế treo xoè ra.
        { const u = 2.5, v = -3.4, y = top(u, v, 0.8); K.coarse().col(AC.line).fill(FC.stone).disc(u, y + 0.04, v, 0.95, 0.95, 20).pillar(u, v, 0.1, y, 1.9).col(AC.warm).turn(u, v, [[0, y + 1.75], [0.75, y + 1.8], [0.78, y + 1.95], [0, y + 2.4]], 14, { rings: [1, 2], ribs: 14 }); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, c = Math.cos(a), q = Math.sin(a); K.fine().col(AC.detail).seg(u + c * 0.72, y + 1.8, v + q * 0.72, u + c * 1.05, y + 0.85, v + q * 1.05).col(i % 2 ? AC.red : AC.blue).box(u + c * 1.06, v + q * 1.06, 0.09, 0.09, y + 0.72, 0.13); } }
        //  Công viên nước: tháp trượt ba máng xoắn đổ xuống hồ.
        { const u = -7.6, v = -0.4, y = top(u, v, 1.0); K.coarse().col(AC.line).fill(0xd8d0bb).disc(u, y + 0.02, v + 2.1, 1.35, 1.05, 24).col(AC.water).fill(0x86c5da).disc(u, y + 0.04, v + 2.1, 1.2, 0.9, 24); for (const r of [0.35, 0.7]) K.fine().col(AC.wake).ell(u, y + 0.048, v + 2.1, 1.2 * r, 0.9 * r, 16);
            K.coarse().col(AC.trunk); for (const a of [-0.35, 0.35]) for (const b of [-0.35, 0.35]) K.pillar(u + a, v + b, 0.045, y, 1.9); K.fill(FC.wood).box(u, v, 0.95, 0.95, y + 1.8, 0.07).thatch(u, v, 0.8, 0.8, y + 2.35, 0.5, 0.18); for (const a of [-0.4, 0.4]) for (const b of [-0.4, 0.4]) K.pillar(u + a, v + b, 0.025, y + 1.87, 0.5);
            [[AC.warm, 0xe0a13c, -1, 1.0], [AC.red, 0xc8553f, 1, 1.0], [AC.blue, 0x4f86b8, 1, 0.45]].forEach(([c, hex, sg, tw], j) => { const f = t => { const a = Math.PI / 2 + sg * (0.5 + (1 - t) * Math.PI * 2 * tw), r = 0.5 + 0.55 * Math.sin(t * Math.PI) + j * 0.12; const e = t * t; return [u + Math.cos(a) * r * (1 - e) + (j - 1) * 0.55 * e, y + 1.8 * (1 - t) + 0.1, v + Math.sin(a) * r * (1 - e) + 1.55 * e]; }; const n = 26; K.fine().col(c).fill(hex); for (let i = 0; i < n; i++) { const p = f(i / n), q = f((i + 1) / n), l = Math.hypot(q[0] - p[0], q[2] - p[2]) || 1, x = -(q[2] - p[2]) / l * 0.1, z = (q[0] - p[0]) / l * 0.1; K.face([[p[0] - x, p[1], p[2] - z], [p[0] + x, p[1], p[2] + z], [q[0] + x, q[1], q[2] + z], [q[0] - x, q[1], q[2] - z]], null, 0); for (const s of [-1, 1]) K.seg(p[0] + s * x, p[1] + 0.05, p[2] + s * z, q[0] + s * x, q[1] + 0.05, q[2] + s * z); } }); }
        //  Cổng chào phía bắc: hai tháp chóp, vòm giữa, quầy vé hai bên, sân lát.
        { const u = -1.4, v = -15.2, y = Math.max(...[-1.9, 0, 1.9].flatMap(a => [-0.6, 0, 0.6].map(b => K.gy(u + a, v + b)))); K.coarse().col(AC.line).fill(0xd9cdb2).slab(u - 2.1, v - 1.2, u + 2.1, v + 1.0, y + 0.02);
            for (const e of [-1, 1]) { K.coarse().col(AC.line).fill(0xd8bf98).box(u + e * 0.85, v, 0.5, 0.5, y, 1.5).fine().col(AC.detail).openings(u + e * 0.85, v, 0.5, 0.5, y + 0.6, 0.8, { sides: [0, 1, 2, 3], step: 0.3, ww: 0.16, hh: 0.4, arch: true, mul: [2, 2] }).cornice(u + e * 0.85, v, 0.5, 0.5, y + 1.4, 0.06, 0.1).coarse().col(AC.blue).pyramid(u + e * 0.85, v, 0.5, 0.5, y + 1.5, 0.95, 0.08).col(AC.line).fill(0xe2d6b8).box(u + e * 1.6, v, 0.9, 0.46, y, 0.5).col(AC.roof).hip(u + e * 1.6, v, 0.9, 0.46, y + 0.5, 0.26, 0.08); K.fine().col(AC.detail).openings(u + e * 1.6, v, 0.9, 0.46, y, 0.5, { sides: [1, 3], step: 0.28, ww: 0.18, hh: 0.2, sill: 0.16, mul: [2, 1] }); }
            K.coarse().col(AC.line).fill(0xd8bf98).box(u, v, 1.2, 0.3, y + 0.92, 0.42).col(AC.warm).curve(t => [u + 0.6 * Math.cos(Math.PI * t), y + 0.45 + 0.47 * Math.sin(Math.PI * t), v + 0.16], 12); for (const e of [1, 3]) K.fine().col(AC.warm).sign(K.on(u, v, e, 0.15), -0.56, 0.56, y + 0.98, y + 1.28, 0x7c4a86, 0.02, 'VINWONDERS');
            for (let i = 0; i < 7; i++) K.fine().person(u - 1.4 + i * 0.45, y + 0.02, v - 0.7 - 0.25 * hashOf(i + 3), 0.26, [AC.red, AC.blue, AC.leaf][i % 3]); }
        //  Lối đi nối các khu và cây dọc lối.
        const W = [[[1.2, -4.4], [1.4, -1.5], [1.4, 1.2], [1.6, 4.2], [2.0, 6.6]], [[-1.4, -14.2], [-2.7, -12], [-3.1, -9.8], [-4.6, -7.6], [-4.9, -4.4], [-5.2, -1.4], [-6.0, 0.4]]];
        for (const P of W) pathway(K, lineOf(P), P.length * 5, 0.36, 0xe6dcc4);
        for (let i = 0; i < 26; i++) { const P = lineOf(W[i % 2]), [a, b] = P((Math.floor(i / 2) + 0.5) / 13), e = i % 4 < 2 ? 0.5 : -0.5, u = a + (i % 2 ? 0 : e), v = b + (i % 2 ? e : 0), [x, z] = [O[0] + u, O[1] + v]; if (!isLand(x, z) || roadHit(x, z, 0.25) || Math.hypot(u - 2.5, v - 2.4) < 0.9 || Math.hypot(u - 2.5, v + 3.4) < 1.3) continue; K.coarse(); if (i % 3) K.tree(u, K.gy(u, v), v, 0.75, 0.27); else K.palm(u, K.gy(u, v), v, 1.0, 0.1, i); }
    }

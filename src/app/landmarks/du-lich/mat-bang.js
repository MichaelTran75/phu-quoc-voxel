    /*  KHU RỘNG THEO TOẠ ĐỘ THẬT — dùng chung cho Nhà tù, VinWonders, Safari.
        Khung thẳng hướng bản đồ: u sang đông, v xuống nam, gốc tại (px, py); `cam` là
        hướng máy quay đứng nhìn vào (xem K.first). */
    function mapFrame(K, px, py, cam) { K.frame(px - CX, 0, py - CZ, cam).frame(px - CX, 0, py - CZ, 0); return { px, py }; }
    //  Đường cong kín trơn (Catmull–Rom) qua các điểm; t ∈ [0, 1) → toạ độ.
    function ringOf(P) {
        const n = P.length;
        return t => {
            const f = ((t % 1) + 1) % 1 * n, i = Math.floor(f), s = f - i, [a, b, c, d] = [-1, 0, 1, 2].map(k => P[(i + k + n) % n]);
            return b.map((_, k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * s + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * s * s + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * s * s * s));
        };
    }
    //  Lối đi: dải mặt đường sát đất qua hàm f(t), rộng w, chia n đoạn.
    function pathway(K, f, n, w, hex) {
        const E = Array.from({ length: n + 1 }, (_, i) => {
            const [u, v] = f(i / n), [a, b] = f(Math.max(0, i / n - 0.004)), [c, d] = f(Math.min(1, i / n + 0.004)), l = Math.hypot(c - a, d - b) || 1;
            return [u, v, -(d - b) / l * w / 2, (c - a) / l * w / 2, K.gy(u, v) + 0.022];
        });
        K.fine().col(AC.detail, 0.6).fill(hex || 0xe3d8bd);
        for (let i = 0; i < n; i++) {
            const [u, v, x, z, y] = E[i], [u1, v1, x1, z1, y1] = E[i + 1];
            K.face([[u + x, y, v + z], [u1 + x1, y1, v1 + z1], [u1 - x1, y1, v1 - z1], [u - x, y, v - z]], null, 0).seg(u + x, y, v + z, u1 + x1, y1, v1 + z1).seg(u - x, y, v - z, u1 - x1, y1, v1 - z1);
        }
        return K;
    }
    const lineOf = P => t => { const f = Math.min(P.length - 1.000001, Math.max(0, t * (P.length - 1))), i = Math.floor(f), s = f - i; return [P[i][0] + (P[i + 1][0] - P[i][0]) * s, P[i][1] + (P[i + 1][1] - P[i][1]) * s]; };

    /*  SUỐI ĐÁ BÀN — lòng suối theo tim đường OSM, chảy về phía hồ Dương Đông. Theo ảnh:
        đá phiến lớn mặt phẳng như mặt bàn xếp thành bậc thấp và rộng, nước tràn qua
        từng bậc thành màn trắng, rừng khép hai bên. */
    const DA_BAN = [[104.03490, 10.24492], [104.03340, 10.24469], [104.03250, 10.24479], [104.03157, 10.24465], [104.03129, 10.24439], [104.03072, 10.24430], [104.02970, 10.24412], [104.02850, 10.24400]];
    function daBanStream(K, s) {
        const [bx, by] = lonLatToPx(s.it.lon, s.it.lat);
        K.frame(bx - CX, 0, by - CZ, Math.PI + 0.35).frame(bx - CX, 0, by - CZ, 0);      // khung đầu: máy quay nhìn từ hạ lưu lên
        const line = smoothLine(DA_BAN.map(p => { const [x, y] = lonLatToPx(...p); return [x - bx, y - by]; }), 9);
        const D = [0]; for (let i = 1; i < line.length; i++) D.push(D[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
        const at = d => { let i = 1; while (i < D.length - 1 && D[i] < d) i++; const f = Math.max(0, Math.min(1, (d - D[i - 1]) / (D[i] - D[i - 1] || 1))); return [line[i - 1][0] + (line[i][0] - line[i - 1][0]) * f, line[i - 1][1] + (line[i][1] - line[i - 1][1]) * f]; };
        const ST = 0.3, N = Math.floor(D[D.length - 1] / ST), W = i => 0.62 + 0.16 * Math.sin(i * 0.37) + 0.08 * Math.sin(i * 0.9);
        const nor = i => { const a = at(Math.max(0, i * ST - 0.4)), b = at(Math.min(N * ST, i * ST + 0.4)), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
        const P = (i, w) => { const p = at(i * ST), n = nor(i); return [p[0] + n[0] * w, p[1] + n[1] * w]; };
        const BW = i => W(i) + 0.42, pk = [], H = [];
        for (let i = 0; i < N; i++) { let m = 0; for (const f of [0, 0.5, 1]) for (const w of [-1, -0.5, 0, 0.5, 1]) m = Math.max(m, K.gy(...P(i + f, BW(i) * w))); pk.push(m + 0.1); }
        for (let i = N - 2; i >= 0; i--) pk[i] = Math.max(pk[i], pk[i + 1]);
        //  Bậc: mỗi lần hạ tối đa 0,34 rồi chạy bằng ít nhất ba mảnh; suối bằng cũng có bậc thấp.
        let h = pk[0] + 0.24, last = -9;
        for (let i = 0; i < N; i++) { if (h - pk[i] > 0.02 && i - last >= 4) { h -= Math.min(0.34, h - pk[i]); last = i; } H.push(h); }
        for (let i = 0; i < N; i++) {
            const b0 = BW(i), b1 = BW(i + 1), L0 = P(i, -b0), L1 = P(i + 1, -b1), R0 = P(i, b0), R1 = P(i + 1, b1), y = H[i], c = [...P(i + 0.5, 0)], ctr = [c[0], y - 2, c[1]];
            const low = Math.min(...[L0, L1, R0, R1].map(p => K.gy(...p))) - 0.05, v3 = (p, yy) => [p[0], yy, p[1]];
            K.coarse().col(AC.line, 0.8).fill(i % 5 ? 0x8b8172 : 0x7b7164);
            K.face([v3(L0, y), v3(L1, y), v3(R1, y), v3(R0, y)], ctr);
            for (const [a, b] of [[L0, L1], [R0, R1]]) K.face([v3(a, low), v3(b, low), v3(b, y), v3(a, y)], ctr).seg(...v3(a, y), ...v3(b, y));
            const w0 = W(i), w1 = W(i + 1), nx = i < N - 1 ? H[i + 1] : K.gy(...P(N, 0)) + 0.03, dr = y - nx;
            K.fine().col(AC.water).fill(0x86bccb).face([P(i, -w0), P(i + 1, -w1), P(i + 1, w1), P(i, w0)].map(p => v3(p, y + 0.02)), ctr, 0);
            for (const w of [-0.55, 0.05, 0.5]) K.micro().col(AC.wake, 0.75).seg(...v3(P(i, w0 * w), y + 0.03), ...v3(P(i + 1, w1 * (w + 0.06)), y + 0.03));
            if (dr > 0.05) {                                                      // màn nước qua mép bậc
                K.coarse().col(AC.line).fill(0x6f665a).face([v3(L1, nx - 0.02), v3(R1, nx - 0.02), v3(R1, y), v3(L1, y)], ctr).seg(...v3(L1, y), ...v3(R1, y));
                const Q = (w, f) => { const p = P(i + 1 + 0.55 * f * f, w1 * w); return [p[0], y + 0.03 + (nx - y + 0.01) * f, p[1]]; };
                K.fine().col(AC.wake).fill(0xdcebee); for (let k = 0; k < 3; k++) for (let j = 0; j < 6; j++) K.face([Q(-0.94 + j * 0.313, k / 3), Q(-0.94 + (j + 1) * 0.313, k / 3), Q(-0.94 + (j + 1) * 0.313, (k + 1) / 3), Q(-0.94 + j * 0.313, (k + 1) / 3)], ctr, 0);
                for (let j = 0; j <= 12; j++) K.fine().curve(f => Q(-0.94 + j * 0.1567, f), 3);
            }
        }
        //  Phiến đá "bàn": đa giác dẹt cạnh vát, nằm hai mép và lấn vào dòng.
        for (let i = 1; i < N - 1; i += 2) {
            const sd = (i >> 1) % 2 ? 1 : -1, w = sd * (W(i) + 0.12 + 0.3 * hashOf(i)), [x, z] = P(i, w), r = 0.42 + 0.26 * hashOf(i + 13), a0 = hashOf(i + 3) * 6.28, y = H[i], n = 7;
            const q = Array.from({ length: n }, (_, k) => { const a = a0 + k / n * 6.283, e = r * (0.8 + 0.35 * hashOf(i * 7 + k)); return [x + Math.cos(a) * e * 1.2, z + Math.sin(a) * e * 0.85]; });
            K.coarse().col(AC.line).fill([0xa39885, 0x948a78, 0x887d6c][i % 3]).extrude(q, y - 0.25, 0.25 + 0.1 + 0.12 * hashOf(i + 5));
            if (i % 6 === 1) K.fine().person(x, y + 0.2, z, 0.34, [AC.red, AC.blue, AC.warm][i % 3]);
        }
        for (let i = 0; i < N; i += 1) for (const sd of [-1, 1]) {
            const k = i * 2 + (sd > 0 ? 1 : 0), w = sd * (BW(i) + 0.12 + 0.25 * hashOf(k)), [x, z] = P(i, w), r = 0.14 + 0.16 * hashOf(k + 7), y = K.gy(x, z);
            if (k % 3 === 0) K.fine().col(AC.line, 0.8).fill(i % 2 ? 0x7f8a63 : 0x857a69).rock(x, y - 0.05, z, r, Math.max(r * 1.2, H[i] - y + r * 0.6), k);
            if (k % 3 === 1) { const [tx, tz] = P(i, sd * (BW(i) + 0.9 + 1.7 * hashOf(k + 50))); K.fine().tree(tx, K.gy(tx, tz), tz, 1.5 + 0.8 * hashOf(k + 4), 0.5 + 0.18 * hashOf(k + 6)); }
        }
    }

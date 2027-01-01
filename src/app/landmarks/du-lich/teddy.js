    /*  BẢO TÀNG GẤU TEDDY (Grand World) — theo ảnh: khối bầu dục loe lên trên, ốp tấm vàng
        đồng, đai kính có giàn tam giác ở lưng chừng và sát mái, chân là các cột chéo chữ V
        quanh sảnh kính; gấu trắng khối đa diện quàng khăn vàng tựa bên hông. */
    function teddyMuseum(K, s) {
        const f = flatSite(s, 0, 1.5, 1.5, 4), y0 = f.g + 0.02, yaw = Math.atan2(729 - f.py, 180 - f.px) + 0.5, TAU = Math.PI * 2, H = 1.25;
        K.frame(f.px - CX, y0, f.py - CZ, yaw);
        const R = t => 0.98 + 0.3 * t, pt = (a, t, o) => { const r = R(t) + (o || 0); return [Math.cos(a) * r, H * t + 0.1 * (t > 0.99 ? Math.cos(a) : 0), Math.sin(a) * r * 1.12]; };
        K.coarse().col(AC.line).fill(FC.stone).disc(0, 0, 0, 1.4, 1.55, 28);
        K.col(AC.glass).fill(0x9fb7a8).surf((a, b) => { const q = a * TAU; return [Math.cos(q) * 0.82, 0.36 * b, Math.sin(q) * 0.92]; }, 28, 1, 4, 1, [0, 0.2, 0]);
        const band = (t0, t1, hex, ls) => K.fill(hex).surf((a, b) => pt(a * TAU, t0 + (t1 - t0) * b), 36, 1, ls, 1, [0, H / 2, 0]);
        K.col(AC.warm); band(0.3, 0.38, 0xb8904a, 0); K.col(AC.glass); band(0.38, 0.56, 0x35505a, 0); K.col(AC.warm); band(0.56, 0.84, 0xb8904a, 0); K.col(AC.glass); band(0.84, 0.95, 0x35505a, 0); K.col(AC.warm); band(0.95, 1, 0xd8b56a, 0);
        K.fill(0xc9b483).face(Array.from({ length: 28 }, (_, i) => pt(i / 28 * TAU, 1, -0.02)), null, 0);
        for (const [t0, t1, n, w] of [[0, 0.3, 13, 0.035], [0.38, 0.56, 18, 0.014], [0.84, 0.95, 24, 0.01]]) for (let i = 0; i < n; i++) for (const d of [-0.5, 0.5]) {
            const p = pt(i / n * TAU, t0, 0.01), q = pt((i + d) / n * TAU, t1, 0.01);
            K.coarse().col(AC.warm).fill(0xc79f52); if (w > 0.03) K.tube(t => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t, w], 1, 5, { lr: 0, ll: 0 });
            K.seg(...p, ...q);
        }
        K.micro().col(AC.warm, 0.55); for (let k = 1; k < 5; k++) K.poly(Array.from({ length: 41 }, (_, i) => pt(i / 40 * TAU, 0.56 + 0.056 * k, 0.004))); for (let i = 0; i < 44; i++) K.seg(...pt(i / 44 * TAU, 0.56, 0.004), ...pt(i / 44 * TAU, 0.84, 0.004));
        const Q = (w, y, o) => { const a = -w / R(0.7), p = pt(a, y / H, 0.02 + (o || 0)); return p; };
        K.fine().col(AC.warm).fill(0xf0dfae).plate([Q(-0.13, 0.76), Q(0.13, 0.76), Q(0, 1.0)], [0, 0.8, 0]);
        K.fine().col(AC.detail).text((w, y, e) => Q(w, y, e), 'TEDDY BEAR', -0.4, 0.4, 0.71, 0.76, 0.01);
        //  Gấu trắng: thân, bụng, đầu, tai, tay vẫy — khối tám cạnh cho ra mặt gấp.
        K.frame(K.wx(0.75, 1.42), y0, K.wz(0.75, 1.42), yaw + 0.25, 0.95);
        const ball = (x, y, z, r, h) => K.turn(x, z, [[r * 0.55, y - h], [r, y - h * 0.25], [r * 0.92, y + h * 0.35], [r * 0.5, y + h * 0.85], [0, y + h]], 8, { rings: [1, 2, 3], ribs: 8 });
        K.coarse().col(AC.detail).fill(0xe9ebec);
        for (const e of [-1, 1]) { ball(0.06, 0.14, e * 0.14, 0.13, 0.14); K.tube(t => [0.02 + 0.06 * t, 0.5 + (e > 0 ? 0.3 : -0.12) * t, e * (0.17 + 0.17 * t), 0.075], 2, 6, { lr: 1, ll: 2 }); ball(0, 1.0, e * 0.15, 0.065, 0.07); }
        ball(0, 0.4, 0, 0.23, 0.28); ball(0, 0.82, 0, 0.21, 0.2); ball(0.17, 0.77, 0, 0.08, 0.06);
        K.col(AC.warm).fill(0xe0b23c).turn(0, 0, [[0.19, 0.6], [0.23, 0.64], [0.18, 0.68]], 10, { rings: [0, 1, 2] }).plate([[0.2, 0.64, -0.04], [0.23, 0.48, -0.08], [0.23, 0.46, 0.04], [0.2, 0.64, 0.05]], [0, 0.6, 0]);
        K.fine().fill(FC.dark); for (const e of [-1, 1]) K.block(0.185, e * 0.08, 0.03, 0.035, 0.85, 0.04); K.block(0.245, 0, 0.03, 0.05, 0.79, 0.03);
    }

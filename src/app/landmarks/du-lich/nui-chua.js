    /*  NÚI CHÚA — đỉnh cao nhất của đảo, trong lõi rừng Vườn quốc gia: khối đá lộ trên
        đỉnh, mốc độ cao, rừng già quanh sườn. Đá và mốc vẽ phỏng theo. */
    function nuiChuaPeak(K, s) {
        const o = flatSite(s, 0, 0.9, 0.9, 3), y = o.g;
        K.frame(o.px - CX, 0, o.py - CZ, 0);
        for (const [u, v, r, h] of [[0, 0, 0.95, 0.75], [-0.9, 0.35, 0.6, 0.55], [0.8, -0.45, 0.6, 0.45], [0.35, 0.95, 0.5, 0.4], [-0.5, -0.85, 0.5, 0.5]]) { const q = Math.min(y, K.gy(u, v)); K.coarse().col(AC.line).fill(u ? 0x857a69 : 0x968b79).rock(u, q - 0.1, v, r, y - q + h + 0.1, u * 7 + v * 3); }
        const t = y + 0.62;
        K.coarse().col(AC.line).fill(FC.white).box(0, 0, 0.3, 0.3, t - 0.2, 0.3).turn(0, 0, [[0.11, t + 0.1], [0.07, t + 0.62], [0, t + 0.7]], 4, { a0: Math.PI / 4, rings: [0, 1], ribs: 4 });
        K.fine().col(AC.red).fill(FC.red).box(0, 0, 0.17, 0.17, t + 0.34, 0.08);
        for (let i = 0; i < 78; i++) {
            const a = i * 2.39996, r = 1.5 + 5.6 * Math.sqrt(i / 78), u = Math.cos(a) * r, v = Math.sin(a) * r, h = 1.35 + 0.8 * hashOf(i);
            K.fine().tree(u, K.gy(u, v), v, h, 0.58 + 0.2 * hashOf(i + 20));
        }
    }

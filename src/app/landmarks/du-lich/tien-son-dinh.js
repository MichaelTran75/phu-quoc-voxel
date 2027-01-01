    /*  TIÊN SƠN ĐỈNH — chòi ngắm cảnh trên đỉnh: bốn cột, mái hai tầng đầu đao
        cong kiểu đình, lan can bao, cột cờ. */
    function viewpoint(K, s) {
        const o = flatSite(s, 0, 1.3, 1.3, 3), base = o.g;
        K.frame(o.px - CX, base, o.py - CZ, 0).coarse().col(AC.line);
        K.fill(FC.stone).box(0, 0, 2.6, 2.6, -0.1, 0.1).box(0, 0, 2.2, 2.2, 0, 0.06);
        for (const a of [-0.85, 0, 0.85]) for (const b of [-0.85, 0, 0.85]) if (a || b) K.coarse().col(AC.red).pillar(a, b, 0.06, 0.06, 1.05);
        K.fine().col(AC.warm).fill(FC.wood); for (const s of [0, 1, 2, 3]) { const P = K.on(0, 0, s, 0.85); K.plate([P(-0.85, 0.95), P(0.85, 0.95), P(0.85, 1.1), P(-0.85, 1.1)]); }
        K.coarse().col(AC.warm).box(0, 0, 0.9, 0.9, 1.4, 0.3);
        K.col(AC.roof).curvedRoof(0, 0, 2.6, 2.6, 1.1, 0.45, 0.28).curvedRoof(0, 0, 1.5, 1.5, 1.6, 0.55, 0.2);
        K.col(AC.detail).rail([[1, 0.06, 0.4], [1, 0.06, 1], [-1, 0.06, 1], [-1, 0.06, -1], [1, 0.06, -1], [1, 0.06, -0.4]], 0.34, 0.09);
        K.fill(FC.stone).box(0, 0, 0.5, 0.5, 0.06, 0.24).stairs(1.3, 0, 1.75, -0.1, -0.4, 0.4, 2);
        const fy = K.gy(1.6, 1.6);                                            // cột cờ đứng trên nóc ô của chính nó
        K.coarse().col(AC.line).fill(FC.white).turn(1.6, 1.6, [[0.12, fy], [0.12, fy + 0.08], [0.03, fy + 0.1], [0.02, 2.7], [0, 2.73]], 8, { rings: [1], ribs: 1 });
        K.col(AC.red).surf((a, b) => [1.6 + 0.6 * a, 2.25 + 0.4 * b - 0.03 * a, 1.6 + 0.05 * Math.sin(a * 5)], 8, 1, 8, 1);
    }


    /*  TIÊN SƠN ĐỈNH — chòi ngắm cảnh trên đỉnh: bốn cột, mái hai tầng đầu đao
        cong kiểu đình, lan can bao, cột cờ. */
    function viewpoint(K, s) {
        const base = footY(s.px, s.py, 2);
        K.frame(s.x, base, s.z, 0).coarse().col(AC.line);
        for (const [a, b] of [[-0.8, -0.8], [0.8, -0.8], [0.8, 0.8], [-0.8, 0.8]]) K.seg(a, 0, b, a, 1.1, b);
        K.rect(-1.1, -1.1, 1.1, 1.1, 0.02);
        K.col(AC.roof).curvedRoof(0, 0, 2.6, 2.6, 1.1, 0.45, 0.28).curvedRoof(0, 0, 1.5, 1.5, 1.6, 0.55, 0.2);
        K.fine().col(AC.detail, 0.8).rect(-1.0, -1.0, 1.0, 1.0, 0.45);
        for (let i = -1; i <= 1; i += 0.25) K.seg(i, 0, -1.0, i, 0.45, -1.0).seg(i, 0, 1.0, i, 0.45, 1.0);
        K.seg(1.6, 0, 1.6, 1.6, 2.6, 1.6).col(AC.red).rect(1.6, 1.6, 2.1, 1.61, 2.55);
    }


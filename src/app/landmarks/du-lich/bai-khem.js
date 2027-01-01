    /*  BÃI KHEM — vịnh cát trắng hình cung ở bờ đông nam (đường bờ theo OSM). Theo ảnh
        chụp từ trên cao: dải cát rộng, hàng dừa sát cát, dù ghế thành hàng, phía sau là
        khu biệt thự mái dốc. Phần nam vịnh là JW Marriott, vẽ ở jw-marriott.js. */
    function khemBeach(K, s) {
        const S = shoreFrame(K, s.it.lon, s.it.lat, 9), V0 = -7.5, V1 = 4.9;
        sandStrip(K, S, V0, V1, 0xf1e8d0);
        for (let v = V0 + 1.6, i = 0; v < V1 - 1.4; v += 0.95, i++) {
            const u = S.U(v) - 0.55, y = K.gy(u, v) + 0.04;
            if (!S.free(u, v, 0)) continue;
            K.fine().parasol(u, y, v, 0.33, 0.5, i % 2 ? 0xd9cfb4 : 0x5b8f97).lounger(u + 0.1, y, v - 0.24).lounger(u + 0.1, y, v + 0.24);
        }
        for (let i = 0; i < 17; i++) { const v = V0 + 0.6 + i * 0.75, u = S.U(v) - 1.75 - 0.5 * hashOf(i); if (S.free(u, v)) K.coarse().palm(u, K.gy(u, v), v, 1.45 + 0.5 * hashOf(i + 40), 0.26, hashOf(i + 9) * 6.28); }
        //  Biệt thự: thân trắng, mái dốc nâu, hiên và hồ bơi nhỏ quay ra biển.
        const villa = (u, v) => {
            for (const a of [-0.7, 0, 1.1]) for (const b of [-0.6, 0.6]) if (!S.free(u + a, v + b)) return;
            const y = Math.max(...[-0.6, 0.6].flatMap(a => [-0.5, 0.5].map(b => K.gy(u + a, v + b))));
            K.coarse().col(AC.line).fill(FC.stone).box(u + 0.2, v, 1.9, 1.2, y - 0.02, 0.07).fill(FC.white).box(u, v, 1.0, 0.95, y + 0.05, 0.46).col(AC.roof).fill(0x7a5b45).hip(u, v, 1.0, 0.95, y + 0.51, 0.42, 0.14);
            const P = K.on(u, v, 0, 0.5);
            K.fine().col(AC.detail).pane(P, 0, y + 0.05, 0.56, 0.34, { door: true, mul: [4, 1], fill: FC.glass }).openings(u, v, 1.0, 0.95, y + 0.05, 0.46, { sides: [1, 2, 3], step: 0.45, ww: 0.2, hh: 0.2, mul: [2, 1] });
            K.col(AC.water).fill(0x6fb0c4).slab(u + 0.66, v - 0.36, u + 1.06, v + 0.36, y + 0.06);
        };
        for (const du of [-3.6, -5.8, -8.0]) for (let v = -6.4; v <= 5.0; v += 1.75) villa(S.U(v) + du, v);
        for (let i = 0; i < 14; i++) { const v = -7 + 12.5 * hashOf(i + 70), u = S.U(v) - 4.75 - 2.2 * (i % 3); if (S.free(u, v)) K.fine().tree(u, K.gy(u, v), v, 0.95, 0.32); }
        S.float(S.U(-3) + 3.2, -3, 1.2, 0.95, MODEL.speed); S.float(S.U(2) + 4.2, 2, 1.7, 0.95, MODEL.speed); S.float(S.U(-0.5) + 2.2, -0.5, 0.6, 1, KAYAK(0xc98a3c));
        for (const [v, d, h] of [[-4.4, 0.35, AC.red], [-4.1, 0.4, AC.blue], [0.7, 0.5, AC.warm], [3.2, 0.3, AC.green]]) { const u = S.U(v) + d * 0.3; K.fine().person(u, K.gy(S.U(v) - 0.8, v) - 0.05, v, 0.34, h); }
    }

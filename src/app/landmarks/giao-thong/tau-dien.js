    /*  TÀU ĐIỆN LRT PHÚ QUỐC — đang xây, gần 18 km, sáu ga: Tây Bắc (sân bay) · Hà Nội ·
        Huế · Tây Nguyên · Sài Gòn · Đảo Ngọc (trung tâm hội nghị APEC).
        Tuyến chép từ OSM (rút gọn sai số < 5 m), đi từ bắc xuống nam. Hai đoạn t1 (chân núi
        cạnh nhà ga T1) và t2 (Sunset Town → ga Đảo Ngọc) ngoài đời đi HẦM; ở đây vẽ cầu cạn
        liền một mạch cho cả tuyến, để nhìn ra đường ray nối từ sân bay tới APEC và tàu
        không biến mất giữa chừng. */
    const LRT = {
        a: [[103.99803, 10.16197], [103.99782, 10.15989]],
        t1: [[103.99782, 10.15989], [103.99752, 10.15735], [103.99722, 10.15693], [103.99702, 10.15677], [103.99654, 10.15659], [103.99628, 10.15657]],
        b: [[103.99628, 10.15657], [103.99602, 10.1566], [103.99251, 10.15782], [103.99162, 10.15827], [103.99102, 10.15875], [103.99047, 10.1593], [103.98751, 10.16339], [103.98693, 10.164], [103.98661, 10.1642], [103.98608, 10.16437], [103.98534, 10.16447], [103.98422, 10.16445], [103.97918, 10.16333], [103.97881, 10.16311], [103.97848, 10.1628], [103.97822, 10.16244], [103.97803, 10.16204], [103.97791, 10.16117], [103.98021, 10.1462], [103.98038, 10.14557], [103.98068, 10.14494], [103.98114, 10.14435], [103.98182, 10.14376], [103.98508, 10.14133], [103.98591, 10.14062],
            [103.9865, 10.13985], [103.98698, 10.13869], [103.98945, 10.12892], [103.98965, 10.12843], [103.99013, 10.12768], [103.99158, 10.12615], [103.99201, 10.12559], [103.99226, 10.12519], [103.99255, 10.12451], [103.99596, 10.10845], [103.99599, 10.10738], [103.99583, 10.10657], [103.99406, 10.10213], [103.99393, 10.10175], [103.99381, 10.10082], [103.99389, 10.10003], [103.99545, 10.09258], [103.99574, 10.09182], [103.99607, 10.09125], [104.00105, 10.08475], [104.00653, 10.07858], [104.00694, 10.07793], [104.00733, 10.07687], [104.00745, 10.07603], [104.00739, 10.07509], [104.00686, 10.07314], [104.00627, 10.07136], [104.00602, 10.07015], [104.0061, 10.05081]],
        t2: [[104.0061, 10.05081], [104.00597, 10.04917], [104.00586, 10.04873], [104.00567, 10.04837], [104.00504, 10.0478], [104.00322, 10.0468], [104.00085, 10.04595], [103.99977, 10.04578], [103.99443, 10.04587]]
    };
    //  Vị trí ga Hà Nội chưa thấy nguồn nào công bố: đặt gần giữa hai ga kề. Năm ga kia theo OSM.
    const LRT_STOPS = [['bac', 103.99801, 10.16172, 'GA TÂY BẮC'], ['hanoi', 103.97912, 10.15345, 'GA HÀ NỘI'], ['hue', 103.9878, 10.13517, 'GA HUẾ'],
        ['rong', 103.99429, 10.11611, 'GA TÂY NGUYÊN'], ['sg', 104.00638, 10.07184, 'GA SÀI GÒN'], ['ngoc', 103.99525, 10.04584, 'GA ĐẢO NGỌC']];
    const LRT_INK = 0xd2491f;                         // mặt và gờ cầu màu cam đỏ của đoàn tàu: nhìn cả đảo vẫn lần ra tuyến, không lẫn với đường bộ
    function lightRail(K, A) {
        const XZ = P => P.map(([lon, lat]) => { const [px, py] = lonLatToPx(lon, lat); return [px - CX, 0, py - CZ]; });
        //  Lấy mẫu đều ~1 đơn vị, cao độ = nóc khối cao nhất quanh đó, làm trơn rồi cộng chiều cao trụ.
        const sample = P => {
            const L = lengthPath(XZ(P)), n = Math.max(2, Math.round(L.len / 1.1)), Q = [];
            for (let i = 0; i <= n; i++) { pathAt(L, L.len * i / n, _pp); Q.push([_pp[0], 0, _pp[2], _pp[3], _pp[4]]); }
            const G = Q.map(p => footY(p[0] + CX, p[2] + CZ, 1));
            const M = G.map((_, i) => { let m = 0; for (let j = -4; j <= 4; j++) m = Math.max(m, G[Math.min(n, Math.max(0, i + j))]); return m; });
            for (let i = 0; i <= n; i++) { let s = 0, c = 0; for (let j = -5; j <= 5; j++) { const q = Math.min(n, Math.max(0, i + j)); s += M[q]; c++; } Q[i][1] = Math.max(s / c, G[i]) + 0.62; }
            return Q;
        };
        K.frame(0, 0, 0, 0);
        const HW = 0.29, runs = [];
        {
            const Q = sample([].concat(LRT.a, LRT.t1.slice(1), LRT.b.slice(1), LRT.t2.slice(1)));
            runs.push(Q);
            const off = (p, o, dy) => [p[0] - p[4] * o, p[1] + dy, p[2] + p[3] * o];
            for (let i = 1; i < Q.length; i++) {
                const p = Q[i - 1], q = Q[i], c = [(p[0] + q[0]) / 2, p[1] - 0.06, (p[2] + q[2]) / 2];
                K.coarse().col(LRT_INK).fill(0xd4714a).face([off(p, -HW, 0), off(q, -HW, 0), off(q, HW, 0), off(p, HW, 0)], null, 0);
                for (const s of [-1, 1]) {
                    K.fill(0xaaa698).face([off(p, s * HW, 0.05), off(q, s * HW, 0.05), off(q, s * HW * 0.5, -0.14), off(p, s * HW * 0.5, -0.14)], c, 0);
                    K.col(LRT_INK).seg(...off(p, s * HW, 0.05), ...off(q, s * HW, 0.05)).col(AC.line);
                    K.keep(() => { K.fine().col(0x9a3413, 0.9); for (const r of [0.09, 0.19]) K.seg(...off(p, s * r, 0.015), ...off(q, s * r, 0.015)); K.col(LRT_INK, 0.8).seg(...off(p, s * HW * 0.5, -0.14), ...off(q, s * HW * 0.5, -0.14)); });
                }
                K.cast([off(p, -HW, 0), off(q, -HW, 0), off(q, HW, 0), off(p, HW, 0)]);
                if (i % 2 === 0) {                                                // trụ đơn, xà mũ
                    const g = groundY(p[0] + CX, p[2] + CZ);
                    K.keep(() => { K.fine().col(AC.line, 0.85).fill(0xa39f92).nofoot(() => K.block(p[0], p[2], 0.13, 0.13, g, p[1] - 0.14 - g)); for (const e of [-0.065, 0.065]) K.seg(p[0] + e, g, p[2] + 0.065, p[0] + e, p[1] - 0.14, p[2] + 0.065); });
                }
            }
        }
        //  Hai đầu tuyến: ụ chắn.
        for (const [p, s] of [[runs[0][0], -1], [runs[0][runs[0].length - 1], 1]]) {
            K.frame(p[0], p[1], p[2], Math.atan2(p[4] * s, p[3] * s)).coarse().col(AC.line).fill(FC.white).nofoot(() => K.box(0, 0, 0.1, 0.62, -0.14, 0.3)).fine().col(AC.red).fill(FC.red).nofoot(() => K.box(-0.07, 0, 0.03, 0.5, 0.06, 0.05));
        }
        //  Ga trên cao: ke hai bên, thang bộ, mái theo vùng miền mang tên ga.
        for (const [kind, lon, lat, name] of LRT_STOPS) {
            const [px, py] = lonLatToPx(lon, lat), sx = px - CX, sz = py - CZ;
            let b = null, bd = 12; for (const Q of runs) for (const p of Q) { const d = Math.hypot(p[0] - sx, p[2] - sz); if (d < bd) { bd = d; b = p; } }
            if (!b) continue;
            const g = footY(b[0] + CX, b[2] + CZ, 1), D = b[1] - g, L = 2.6;
            K.frame(b[0], g, b[2], Math.atan2(b[4], b[3]));
            for (const s of [-1, 1]) {
                K.coarse().col(AC.line).fill(0xc9c0aa).nofoot(() => K.box(0, s * 0.5, L, 0.4, D - 0.02, 0.09));
                for (let i = 0; i < 5; i++) K.fill(FC.white).box(-1.15 + i * 0.575, s * 0.62, 0.07, 0.07, 0, D - 0.02);
                K.fine().col(AC.detail).rail([[-L / 2, D + 0.07, s * 0.69], [L / 2, D + 0.07, s * 0.69]], 0.12, 0.13);
                for (let i = 0; i < 4; i++) K.coarse().col(kind === 'sg' ? AC.line : AC.trunk).fill(kind === 'sg' ? FC.white : FC.wood).box(-0.95 + i * 0.633, s * 0.6, 0.045, 0.045, D + 0.07, 0.5);
                K.coarse().col(AC.line).fill(0xb7b3a6).stairs(s * (L / 2), D + 0.05, s * (L / 2 + 0.75), 0, s * 0.5 - 0.13, s * 0.5 + 0.13, 8);
            }
            for (const sd of [1, 3]) K.keep(() => K.fine().col(AC.line).sign(K.on(0, 0, sd, 0.7), -0.72, 0.72, D + 0.1, D + 0.27, kind === 'ngoc' ? 0x2f7fa8 : kind === 'hue' ? 0x7d2f28 : 0x35505c, 0.01, name));
            const y = D + 0.57;
            K.coarse();
            if (kind === 'bac') K.col(AC.roof).fill(FC.thatch).hip(0, 0, L - 0.2, 1.4, y, 0.55, 0.12);                                   // mái bốn dốc kiểu nhà sàn
            else if (kind === 'hue') { K.col(AC.warm).fill(0xc08a35).curvedRoof(0, 0, L + 0.1, 1.75, y, 0.42, 0.09); K.fill(0xd8c79a).box(0, 0, 1.3, 0.62, y + 0.3, 0.14).col(AC.warm).fill(0xc08a35).curvedRoof(0, 0, 1.75, 1.0, y + 0.44, 0.32, 0.07); }   // hai tầng mái ngói vàng
            else if (kind === 'rong') { K.col(AC.trunk).thatch(0, 0, 1.5, 1.1, y, 1.35, 0.14, 1.75, 0.05); for (const e of [-1, 1]) K.col(AC.roof).fill(FC.thatch).gable(e * 1.05, 0, 0.55, 1.1, y, 0.3, 0.06); }   // mái nhà rông cao vút
            else if (kind === 'hanoi') {                                         // dãy nhà ống phố cổ: tường vàng đồng, mái ngói so le
                [[-0.98, 0.62, 0.30], [-0.36, 0.56, 0.16], [0.24, 0.62, 0.36], [0.88, 0.62, 0.22]].forEach(([u, w, up], i) => {
                    K.coarse().col(AC.line).fill(i % 2 ? 0xd2a24e : 0xc08f45).nofoot(() => K.box(u, 0, w, 1.42, y, up)).col(AC.roof).fill(0x9a4a34).gable(u, 0, w, 1.42, y + up, 0.26, 0.05);
                    for (const sd of [1, 3]) K.pane(K.on(u, 0, sd, 0.71), 0, y + 0.03, w * 0.42, up * 0.72, { mul: [2, 2] });
                });
            }
            else if (kind === 'ngoc') {                                          // vỏ trắng cuộn sóng, gờ xanh biển
                const at = (a, b) => [-L / 2 - 0.15 + (L + 0.3) * a, y + 0.14 + 0.5 * Math.sin(b * Math.PI) * (0.72 + 0.28 * Math.cos(a * Math.PI * 4)), (b - 0.5) * 1.8];
                K.col(AC.line).fill(0xf2f1ea).surf(at, 20, 8, 5, 4);
                K.col(AC.water); for (const b of [0, 1]) K.curve(t => at(t, b), 20);
                K.fine().col(0x2f7fa8, 0.9); for (let i = 0; i <= 10; i++) K.curve(t => { const p = at(i / 10, t); return [p[0], p[1] + 0.008, p[2]]; }, 8);
            }
            else {                                                               // vòm cuốn, tháp đồng hồ kiểu Sài Gòn
                K.col(AC.roof).fill(FC.tile).gable(0, 0, L, 1.35, y, 0.34, 0.08);
                K.col(AC.line).fill(0xd8c79a).box(0, 0.86, 0.5, 0.42, 0, D + 1.25).col(AC.roof).fill(FC.tile).pyramid(0, 0.86, 0.5, 0.42, D + 1.25, 0.26, 0.05);
                K.fine().col(AC.detail).fill(FC.marble); { const P = K.on(0, 0.86, 1, 0.21); K.face(Array.from({ length: 12 }, (_, i) => P(Math.cos(i / 6 * Math.PI) * 0.13, D + 1.02 + Math.sin(i / 6 * Math.PI) * 0.13, 0.01)), [0, D, 0.86], 0).poly(Array.from({ length: 13 }, (_, i) => P(Math.cos(i / 6 * Math.PI) * 0.13, D + 1.02 + Math.sin(i / 6 * Math.PI) * 0.13, 0.012))).seg(...P(0, D + 1.02, 0.015), ...P(0, D + 1.12, 0.015)).seg(...P(0, D + 1.02, 0.015), ...P(-0.07, D + 1.02, 0.015)); K.pane(P, 0, 0.05, 0.26, 0.5, { arch: true, door: true, mul: [2, 2] }); }
            }
        }
        K.frame(0, 0, 0, 0);
        //  ĐOÀN TÀU: bốn đoàn, mỗi đoàn ba toa, chạy hai chiều suốt tuyến.
        const path = lengthPath(runs[0].map(p => [p[0], p[1], p[2]])), NT = 4, NC = 3, CL = 0.86;
        const T = fleet(A, NT * NC, K => {
            K.coarse().col(AC.line).fill(0xd9d6cb).extrude([[-0.4, -0.115], [0.4, -0.115], [0.4, 0.115], [-0.4, 0.115]], 0.05, 0.27);
            K.col(AC.star).fill(0xcf5a2c); for (const s of [-1, 1]) K.plate([[-0.4, 0.06, s * 0.118], [0.4, 0.06, s * 0.118], [0.4, 0.15, s * 0.118], [-0.4, 0.15, s * 0.118]], [0, 0.1, 0]);
            K.fine().col(AC.glass).fill(FC.dark); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) K.plate([[-0.36 + i * 0.15, 0.18, s * 0.119], [-0.25 + i * 0.15, 0.18, s * 0.119], [-0.25 + i * 0.15, 0.27, s * 0.119], [-0.36 + i * 0.15, 0.27, s * 0.119]], [0, 0.2, 0]);
            for (const s of [-1, 1]) K.plate([[s * 0.402, 0.17, -0.09], [s * 0.402, 0.17, 0.09], [s * 0.402, 0.28, 0.09], [s * 0.402, 0.28, -0.09]], [0, 0.2, 0]);
            K.col(AC.detail).fill(0x8f958f).box(0, 0, 0.4, 0.12, 0.32, 0.03);
        });
        A.upd.push(tt => {
            for (let t = 0; t < NT; t++) {
                const ph = (tt * 4.2 / path.len + t * 0.53) % 2, fwd = ph < 1, head = (fwd ? ph : 2 - ph) * (path.len - 3) + (fwd ? 2.2 : 0.4), o = fwd ? 0.14 : -0.14;
                for (let c = 0; c < NC; c++) {
                    const d = head - (fwd ? c : -c) * CL;
                    pathAt(path, Math.min(path.len, Math.max(0, d)), _pp);
                    T.set(t * NC + c, _pp[0] - _pp[4] * o, _pp[1] + 0.01, _pp[2] + _pp[3] * o, _pp[3], _pp[4], 1);
                }
            }
            T.moved();
        });
    }

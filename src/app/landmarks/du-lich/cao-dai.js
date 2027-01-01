    /*  THÁNH THẤT CAO ĐÀI DƯƠNG ĐÔNG — thuộc Hội Thánh Cao Đài Tòa Thánh Tây Ninh.
        Mặt tiền theo ảnh (Wikimedia Commons, 2012):
          · hai tháp vuông tường vàng ở hai góc, bốn tầng, mỗi tầng một diềm mái
            ngói đỏ, cửa sổ tròn, ô tranh hình chữ T; đỉnh tháp có bao lơn, búp sen
            và vòng hào quang;
          · giữa hai tháp: mái ngói đỏ lớn, trên là trán tường tam giác mái đỏ,
            trên cùng tượng đặt giữa hai tháp; bảng "THÁNH THẤT DƯƠNG ĐÔNG" nền xanh;
          · hai chái thấp mái ngói đỏ: cửa NỮ bên trái, cửa NAM bên phải (nhìn từ
            đường vào); cổng sắt sơn xanh.
        Phía sau mặt tiền ảnh không chụp tới: dựng theo bố cục chuẩn của thánh thất
        Tây Ninh — Hiệp Thiên Đài (mặt tiền hai tháp), Cửu Trùng Đài (gian thờ dài),
        Bát Quái Đài (tháp bát giác ở hậu).
        Khối OSM dài 24 m, sâu 11 m — chính là mặt tiền rộng (hai tháp + hai chái),
        nên mặt tiền chạy DỌC cạnh dài, quay về phía có đường gần hơn. Sông Dương
        Đông ở ngay sau: cả khối trượt khỏi ô nước và lòng đường (clearSite). */
    const CD_ENDS = [[103.95986, 10.217415], [103.960075, 10.21751]];
    function caoDai(K) {
        const [e0, e1] = CD_ENDS.map(p => lonLatToPx(...p));
        const cx = (e0[0] + e1[0]) / 2, cz = (e0[1] + e1[1]) / 2, la = Math.atan2(e1[1] - e0[1], e1[0] - e0[0]);
        const nx = -Math.sin(la), nz = Math.cos(la), sd = roadNear(cx + nx, cz + nz).d <= roadNear(cx - nx, cz - nz).d ? 1 : -1;
        const yaw = Math.atan2(nz * sd, nx * sd);
        const o = clearSite({ px: cx + nx * sd * 0.15, py: cz + nz * sd * 0.15 }, yaw,
            [[0.12, 0], [0.12, -1.2], [0.12, 1.2], [-0.55, -1.2], [-0.55, 1.2], [-1.2, -0.6], [-1.2, 0.6], [-2.5, 0], [-2.3, -0.4], [-2.3, 0.4]], 3);
        K.frame(o.px - CX, 0, o.py - CZ, yaw);
        const g = Math.max(K.gy(0, -1), K.gy(0, 1), K.gy(0, 0), K.gy(-1.2, 0), K.gy(-2.2, 0)) + 0.02;
        //  Diềm mái ngói một tầng tháp: bốn tấm dốc chìa ra o2, có hàng ngói và mép dày.
        const eave = (u, v, w, y, o2) => {
            const a = w / 2, b = a + o2, C = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
            K.coarse().col(AC.red);
            for (let i = 0; i < 4; i++) {
                const [ax, az] = C[i], [bx, bz] = C[(i + 1) % 4];
                const A = [u + ax * b, y - 0.06, v + az * b], B = [u + bx * b, y - 0.06, v + bz * b], P = [u + ax * a, y + 0.05, v + az * a], Q = [u + bx * a, y + 0.05, v + bz * a];
                K.face([A, B, Q, P], [u, y - 1, v], 0.1).tiles(A, B, P, Q).seg(...A, ...B).seg(...A, ...P);
            }
            K.fascia(b, b, u, v, y - 0.06, 0.025);
        };
        //  Hai tháp: tầng 0…1,2 | 1,3…1,75 | 1,8…2,45 | 2,5…2,85 | bao lơn | búp sen.
        const W = 0.38, TU = -0.19, round = (P, w, y, r) => K.keep(() => {      // cửa sổ tròn: gờ ngoài, lòng tối, song hoa
            const ring = (q, e) => Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2; return P(w + Math.cos(a) * q, y + Math.sin(a) * q, e); });
            K.fine().col(AC.detail).poly(ring(r * 1.18, 0.008), true).fill(FC.glass).face(ring(r, 0.008), P(w, y, -1), 0).poly(ring(r, 0.008), true);
            K.micro(); for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI; K.seg(...P(w - Math.cos(a) * r, y - Math.sin(a) * r, 0.01), ...P(w + Math.cos(a) * r, y + Math.sin(a) * r, 0.01)); }
        });
        for (const sv of [-1, 1]) {
            const v = sv * 0.46;
            for (const [y0, y1] of [[0, 1.22], [1.28, 1.75], [1.8, 2.45], [2.5, 2.86]]) {
                K.coarse().col(AC.warm).box(TU, v, W, W, g + y0, y1 - y0);
                K.fine();                                                        // trụ góc đắp nổi
                for (let s = 0; s < 4; s++) { const P = K.on(TU, v, s, W / 2); for (const w of [-W / 2 + 0.045, W / 2 - 0.045]) K.seg(...P(w, g + y0, 0.004), ...P(w, g + y1, 0.004)); }
            }
            K.cornice(TU, v, W, W, g, 0.025, 0.1);
            eave(TU, v, W, g + 1.25, 0.1); eave(TU, v, W, g + 1.78, 0.08); eave(TU, v, W, g + 2.48, 0.12); eave(TU, v, W, g + 2.88, 0.08);
            for (const s of [0, 1, 2, 3]) {
                const P = K.on(TU, v, s, W / 2);
                round(P, 0, g + 1.52, 0.09); round(P, 0, g + 2.68, 0.08);
                K.fine().col(AC.detail).fill(FC.marble).pane(P, 0, g + 1.88, 0.24, 0.48, { arch: 0.7, mul: [1, 1], fill: 0x7e6238 });
                K.fill(FC.marble).plate([[-0.13, 2.32], [0.13, 2.32], [0.13, 2.22], [0.05, 2.22], [0.05, 1.92], [-0.05, 1.92], [-0.05, 2.22], [-0.13, 2.22]].map(([w, y]) => P(w, g + y - 0.02, 0.012)), P(0, g + 2, -1));   // ô chữ T
                if (s !== (sv > 0 ? 3 : 1)) K.col(AC.detail).pane(P, 0, g + 0.28, 0.17, 0.55, { arch: true, mul: [2, 4] });
            }
            const b = W / 2 + 0.03, pts = [[-b, -b], [b, -b], [b, b], [-b, b], [-b, -b]].map(([x, z]) => [TU + x, g + 2.94, v + z]);
            K.coarse().col(AC.warm).cornice(TU, v, W, W, g + 2.9, 0.05, 0.04); K.col(AC.detail).rail(pts, 0.12, 0.05);        // bao lơn đỉnh
            K.coarse().col(AC.warm).box(TU, v, 0.2, 0.2, g + 2.94, 0.16).lotus(TU, v, g + 3.1, 0.09, 0.07);
            K.col(AC.warm).turn(TU, v, [[0.04, g + 3.16], [0.085, g + 3.24], [0.075, g + 3.32], [0.03, g + 3.42], [0, g + 3.5]], 10, { rings: [1], ribs: 5 });   // búp sen
            K.fine();                                                             // hào quang: hai vành + tia
            for (const r of [0.13, 0.105]) K.curve(t => { const a = t * Math.PI * 2; return [TU, g + 3.58 + Math.sin(a) * r, v + Math.cos(a) * r]; }, 20);
            for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; K.seg(TU, g + 3.58 + Math.sin(a) * 0.13, v + Math.cos(a) * 0.13, TU, g + 3.58 + Math.sin(a) * 0.165, v + Math.cos(a) * 0.165); }
            for (const y of [1.3, 2.53]) K.fine().col(AC.green).dragon(TU + W / 2 + 0.06, g + y, v - sv * 0.12, 0, sv, 0.24, 0.035);   // rồng góc diềm
        }
        //  Khối giữa: hai cột rồng quấn, bảng hiệu, cổng sắt xanh, mái lớn, trán tường có Thiên Nhãn.
        K.coarse().col(AC.warm).box(TU, 0, 0.38, 0.54, g, 1.9);
        for (const v of [-0.22, 0.22]) { K.coarse().col(AC.warm).pillar(0.05, v, 0.042, g, 1.05); K.fine().col(AC.green).curve(t => [0.05 + Math.cos(t * 20) * 0.052, g + 0.1 + t * 0.85, v + Math.sin(t * 20) * 0.052], 26); }
        const PF = K.on(TU, 0, 0, 0.19);
        K.fine().col(AC.blue).pane(PF, 0, g, 0.32, 0.72, { arch: 0.5, door: true, mul: [6, 3], fill: 0x27333a });
        K.col(AC.detail).sign(PF, -0.24, 0.24, g + 0.98, g + 1.13, 0x35708f, 0.09, 'THÁNH THẤT DƯƠNG ĐÔNG');
        K.coarse().col(AC.red).hip(TU + 0.05, 0, 0.5, 0.56, g + 1.2, 0.2, 0.14);
        K.gable(TU + 0.05, 0, 0.5, 0.46, g + 1.6, 0.26, 0.1);
        K.fine().col(AC.warm).fill(0xcdb27a).plate([[0.118, g + 1.6, -0.25], [0.118, g + 1.6, 0.25], [0.118, g + 1.83, 0]], [-1, g + 1.7, 0]);
        K.col(AC.detail).fill(FC.marble).plate(Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2; return [0.124, g + 1.67 + Math.sin(a) * 0.028, Math.cos(a) * 0.07]; }), [-1, g + 1.67, 0]);   // Thiên Nhãn
        K.fill(0x274a63).plate(Array.from({ length: 8 }, (_, i) => { const a = i / 8 * Math.PI * 2; return [0.128, g + 1.67 + Math.sin(a) * 0.02, Math.cos(a) * 0.02]; }), [-1, g + 1.67, 0]);
        K.micro(); for (let i = 1; i < 10; i++) { const a = i / 10 * Math.PI; K.seg(0.124, g + 1.67 + Math.sin(a) * 0.045, Math.cos(a) * 0.085, 0.124, g + 1.67 + Math.sin(a) * 0.085, Math.cos(a) * 0.12); }
        K.coarse().col(AC.detail).fill(FC.marble).statue(TU, 0, g + 1.9, 0.42);
        //  Hai chái thấp: NỮ bên trái, NAM bên phải khi đứng ngoài nhìn vào (trái = +z).
        for (const sv of [-1, 1]) {
            const v = sv * 0.92;
            K.coarse().col(AC.warm).box(-0.25, v, 0.6, 0.5, g, 0.85); K.fine().cornice(-0.25, v, 0.6, 0.5, g, 0.02, 0.08);
            K.coarse().col(AC.red).hip(-0.25, v, 0.6, 0.5, g + 0.85, 0.24, 0.16);
            const P = K.on(-0.25, v, 0, 0.3);
            K.fine().col(AC.blue).pane(P, 0, g, 0.38, 0.56, { door: true, mul: [6, 3], fill: 0x27333a });
            K.col(AC.detail).sign(P, -0.12, 0.12, g + 0.62, g + 0.74, sv > 0 ? FC.red : FC.blue, 0.02, sv > 0 ? 'NỮ' : 'NAM');
            K.pane(K.on(-0.25, v, sv > 0 ? 1 : 3, 0.25), 0, g + 0.28, 0.2, 0.36, { mul: [2, 3] });
        }
        //  Cửu Trùng Đài: gian thờ dài, hai tầng mái chồng (mái hông thấp, mái giữa cao có
        //  hàng cửa thông hơi), hàng cột hiên và cửa sổ vòm hai bên.
        const n0 = -0.4, n1 = -1.9, nc = (n0 + n1) / 2, nl = n0 - n1;
        K.coarse().col(AC.warm).box(nc, 0, nl, 1.1, g, 0.85);
        for (const s of [1, 3]) {
            const P = K.on(nc, 0, s, 0.55);
            for (let k = 0; k < 5; k++) K.fine().col(AC.detail).pane(P, -nl / 2 + (k + 0.5) * nl / 5, g + 0.22, 0.16, 0.44, { arch: true, mul: [2, 3] });
            for (let k = 0; k <= 5; k++) { const [x, , z] = P(-nl / 2 + 0.03 + k * (nl - 0.06) / 5, 0, 0.06); K.col(AC.warm).pillar(x, z, 0.026, g, 0.85); }
            const sz = s === 1 ? 1 : -1, A = [n1 - 0.08, g + 0.82, sz * 0.7], B = [n0 + 0.08, g + 0.82, sz * 0.7], C = [n1 - 0.08, g + 1.0, sz * 0.34], D = [n0 + 0.08, g + 1.0, sz * 0.34];
            K.coarse().col(AC.red).face([A, B, D, C], [nc, 0, 0], 0.1).tiles(A, B, C, D).poly([A, B, D, C], true);
        }
        K.coarse().col(AC.warm).box(nc, 0, nl, 0.68, g + 0.85, 0.33);
        K.fine().col(AC.detail).openings(nc, 0, nl, 0.68, g + 1.0, 0.18, { sides: [1, 3], step: 0.2, ww: 0.11, hh: 0.1, sill: 0.04, mul: [3, 1] });
        K.coarse().col(AC.red).gable(nc, 0, nl, 0.68, g + 1.18, 0.32, 0.1);
        //  Bát Quái Đài: tháp bát giác ba tầng mái ở hậu, chóp hồ lô.
        const bu = -2.15, a8 = Math.PI / 8;
        for (const [r, y, h, R2, hr] of [[0.38, 0, 1.1, 0.54, 0.16], [0.28, 1.2, 0.34, 0.42, 0.14], [0.19, 1.62, 0.26, 0.31, 0.2]]) {
            K.coarse().col(AC.warm).prism(bu, 0, r, g + y, h, 8, a8);
            K.fine().col(AC.detail);
            for (let i = 0; i < 8; i++) {
                const a = i / 8 * Math.PI * 2, d = r * Math.cos(a8), P = (w, yy, o) => [bu + Math.cos(a) * (d + (o || 0)) - Math.sin(a) * w, yy, Math.sin(a) * (d + (o || 0)) + Math.cos(a) * w];
                K.pane(P, 0, g + y + h * 0.3, r * 0.34, h * 0.5, { arch: true, mul: [2, 2] });
            }
            K.coarse().col(AC.red).ngonRoof(bu, 0, R2, r * 0.55, g + y + h, hr, 8, a8, 0.03);
        }
        K.coarse().col(AC.warm).turn(bu, 0, [[0.1, g + 2.06], [0.04, g + 2.12], [0.075, g + 2.2], [0.03, g + 2.28], [0.045, g + 2.33], [0, g + 2.46]], 8, { rings: [2, 4] });
    }

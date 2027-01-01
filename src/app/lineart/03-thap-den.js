    /*  THÁP ĐÈN BIỂN dựng trong khung hiện hành của bộ nét: thân côn bát giác có
        vạch sơn ngang, ban công lan can, buồng đèn kính, chóp. Trả về tâm buồng đèn
        (toạ độ cục bộ) để gắn tia sáng. `opt.round`: thân tròn thẳng đứng thay vì
        côn bát giác; `opt.bands`: màu các khoang sơn — 4 khoang, mỗi khoang 3 vòng
        sát nhau để đọc ra dải màu (hải đăng Dương Đông sọc xanh trắng). */
    function lightTower(K, u, v, y0, H, opt) {
        const round = opt && opt.round, bands = opt && opt.bands;
        const r0 = H * (round ? 0.1 : 0.13), r1 = round ? r0 : H * 0.085, rAt = f => r0 + (r1 - r0) * f, a8 = Math.PI / 8;
        const oct = (y, r) => round ? K.ell(u, y, v, r, r, 14) : K.ell(u, y, v, r, r, 8, a8, a8 + Math.PI * 2);
        const prof = [[r0 * 1.25, y0], [r0 * 1.25, y0 + H * 0.03], [r0, y0 + H * 0.03]], n = round ? 14 : 8, a0 = round ? 0 : a8;
        K.coarse().col(AC.line).fill(FC.marble).skin(u, v, [...prof, [r1, y0 + H], [0, y0 + H]], n, 1, 1, a0);
        if (bands) for (let b = 0; b < 4; b++) {                                // khoang sơn: đai màu đặc ôm thân
            const f0 = 0.1 + b * 0.22, f1 = f0 + 0.11;
            K.keep(() => { K.coarse().col(bands).skin(u, v, [[rAt(f0) * 1.012, y0 + H * f0], [rAt(f1) * 1.012, y0 + H * f1]], n); oct(y0 + H * f0, rAt(f0) * 1.012); oct(y0 + H * f1, rAt(f1) * 1.012); });
        }
        for (let i = 0; i < 8; i += round ? 4 : 1) {
            const a = a8 + i / 8 * Math.PI * 2;
            K.seg(u + Math.cos(a) * r0, y0, v + Math.sin(a) * r0, u + Math.cos(a) * r1, y0 + H, v + Math.sin(a) * r1);
        }
        oct(y0, r0 * 1.25); oct(y0 + H * 0.03, r0 * 1.25);
        K.fine().col(AC.detail);
        if (!bands) for (let f = 0.2; f < 0.95; f += 0.2) oct(y0 + H * f, rAt(f));                    // mạch thân tháp
        const PD = (f, d) => K.on(u, v, d, rAt(f) * Math.cos(round ? 0 : a8) + 0.004);
        K.pane(PD(0, 0), 0, y0 + H * 0.03, Math.min(0.17, r0), 0.3, { arch: true, door: true, mul: [2, 3], fill: FC.wood });
        if (!round) for (const [f, d] of [[0.32, 0], [0.55, 0], [0.76, 0], [0.42, 1], [0.66, 1], [0.42, 3], [0.66, 3]]) K.pane(PD(f + 0.06, d), 0, y0 + H * f, r1 * 0.5, r1 * 0.8, { arch: true, mul: [2, 2] });
        const yb = y0 + H, rb = r1 * 1.6, rl = r1 * 0.8, hl = H * 0.14;
        K.coarse().col(AC.line).fill(FC.marble).turn(u, v, [[r1, yb - H * 0.05], [rb, yb - H * 0.012], [rb, yb], [0, yb]], 12, { rings: [1, 2] });   // ban công trên gờ đỡ
        K.col(AC.detail).rail(Array.from({ length: 13 }, (_, i) => { const a = i / 12 * Math.PI * 2; return [u + Math.cos(a) * rb * 0.96, yb, v + Math.sin(a) * rb * 0.96]; }), 0.15, 0.05);
        K.coarse().col(AC.glass).cyl(u, v, rl, yb, hl, 10, 6);                   // buồng đèn kính
        K.fine().ell(u, yb + hl * 0.5, v, rl, rl, 10).col(AC.warm).fill(0xffd98a).turn(u, v, [[rl * 0.4, yb + hl * 0.2], [rl * 0.55, yb + hl * 0.5], [rl * 0.4, yb + hl * 0.8]], 8, { rings: [1] });
        K.coarse().col(AC.red).turn(u, v, [[rl * 1.25, yb + hl], [rl * 0.7, yb + hl * 1.45], [rl * 0.2, yb + hl * 1.75], [0, yb + hl * 1.8]], 12, { rings: [0], ribs: 6 }).turn(u, v, [[0.02, yb + hl * 1.76], [0.035, yb + hl * 1.88], [0, yb + hl * 1.98]], 6, { rings: [1] });
        K.col(AC.line).seg(u, yb + hl * 1.8, v, u, yb + hl * 2.4, v);
        return [u, yb + hl * 0.5, v];
    }


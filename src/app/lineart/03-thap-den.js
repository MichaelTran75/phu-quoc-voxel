    /*  THÁP ĐÈN BIỂN dựng trong khung hiện hành của bộ nét: thân côn bát giác có
        vạch sơn ngang, ban công lan can, buồng đèn kính, chóp. Trả về tâm buồng đèn
        (toạ độ cục bộ) để gắn tia sáng. `opt.round`: thân tròn thẳng đứng thay vì
        côn bát giác; `opt.bands`: màu các khoang sơn — 4 khoang, mỗi khoang 3 vòng
        sát nhau để đọc ra dải màu (hải đăng Dương Đông sọc xanh trắng). */
    function lightTower(K, u, v, y0, H, opt) {
        const round = opt && opt.round, bands = opt && opt.bands;
        const r0 = H * (round ? 0.1 : 0.13), r1 = round ? r0 : H * 0.085, rAt = f => r0 + (r1 - r0) * f, a8 = Math.PI / 8;
        const oct = (y, r) => round ? K.ell(u, y, v, r, r, 14) : K.ell(u, y, v, r, r, 8, a8, a8 + Math.PI * 2);
        if (bands) {
            K.coarse().col(bands, 0.95);
            for (let b = 0; b < 4; b++) for (let k = 0; k < 3; k++) { const f = 0.1 + b * 0.22 + k * 0.045; oct(y0 + H * f, rAt(f) * 1.01); }
        }
        K.coarse().col(AC.line);
        for (let i = 0; i < 8; i += 2) {
            const a = a8 + i / 8 * Math.PI * 2;
            K.seg(u + Math.cos(a) * r0, y0, v + Math.sin(a) * r0, u + Math.cos(a) * r1, y0 + H, v + Math.sin(a) * r1);
        }
        oct(y0, r0);
        K.fine().col(AC.detail, 0.8);
        for (let i = 1; i < 8; i += 2) {
            const a = a8 + i / 8 * Math.PI * 2;
            K.seg(u + Math.cos(a) * r0, y0, v + Math.sin(a) * r0, u + Math.cos(a) * r1, y0 + H, v + Math.sin(a) * r1);
        }
        for (let f = 0.2; f < 0.95; f += 0.2) oct(y0 + H * f, rAt(f));          // vạch sơn ngang
        K.seg(u + r0 * 0.98, y0, v - 0.08, u + r0 * 0.98, y0 + 0.32, v - 0.08).seg(u + r0 * 0.98, y0 + 0.32, v - 0.08, u + r0 * 0.98, y0 + 0.32, v + 0.08)
            .seg(u + r0 * 0.98, y0 + 0.32, v + 0.08, u + r0 * 0.98, y0, v + 0.08);   // cửa chân tháp
        const yb = y0 + H, rb = r1 * 1.6, rl = r1 * 0.8, hl = H * 0.14;
        K.coarse().col(AC.line).ell(u, yb, v, rb, rb, 12);                       // ban công
        K.fine().col(AC.detail, 0.8).ell(u, yb + 0.15, v, rb, rb, 12);
        for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; K.seg(u + Math.cos(a) * rb, yb, v + Math.sin(a) * rb, u + Math.cos(a) * rb, yb + 0.15, v + Math.sin(a) * rb); }
        K.coarse().col(AC.glass, 0.95).cyl(u, v, rl, yb, hl, 10, 6);             // buồng đèn kính
        K.col(AC.line);
        for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; K.seg(u + Math.cos(a) * rl, yb + hl, v + Math.sin(a) * rl, u, yb + hl * 1.8, v); }
        K.seg(u, yb + hl * 1.8, v, u, yb + hl * 2.3, v);
        return [u, yb + hl * 0.5, v];
    }


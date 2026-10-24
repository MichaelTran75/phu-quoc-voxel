    /*  THIỀN VIỆN TRÚC LÂM HỘ QUỐC — Bãi Vòng, bờ đông (khởi công 2011, khánh thành
        cuối 2012), "tựa sơn hướng hải". Bố cục theo ảnh chụp tại chỗ (Wikimedia
        Commons, 2021) và vị trí hạng mục trong OSM:
          · cổng tam quan tường vàng, cửa vòm giữa, mái cong chồng tầng, bậc trước cổng;
          · sân dưới lát gạch đỏ: tượng Phật ngọc ngồi dưới cây bồ đề ngay chân bậc,
            hai chậu sen lớn, dây cờ phướn năm màu giăng qua sân;
          · BẬC LỚN: hai dãy thang kẹp giữa một dốc phù điêu rồng vàng nền xanh, bốn
            hàng rồng đá chạy dọc thành thang (đầu rồng cuộn ở chân);
          · sân trên: lầu chuông – lầu trống hai bên, điện Tam Bảo mái hai tầng, nhà
            Tổ phía sau, điện Quốc Mẫu, Địa Tạng, hồ sen có thuỷ đình;
          · tượng Quan Âm trắng hơn 30 m đứng trên bệ mây ở NÓC điện Quan Âm trên đồi
            (OSM đặt nút tượng ngay trong toà điện đó).
        Vị trí lấy từ OSM rồi giãn ×2,6 quanh cổng (khuôn viên thật chỉ ~300 m); trục
        chùa là hướng điện chính → cổng, đúng hướng ra biển. */
    const HQ = {
        hall: [104.02812, 10.11050], to: [104.02789, 10.11066], bell: [104.02822, 10.11025], drum: [104.02840, 10.11058],
        gate: [104.02889, 10.11010], pond: [104.02898, 10.11072], diaTang: [104.02920, 10.11089],
        quocMau: [104.02822, 10.10990], quanAm: [104.02786, 10.11009]
    };
    function hoQuoc(K) {
        const W = {};
        for (const k in HQ) W[k] = lonLatToPx(...HQ[k]);
        const o = { px: W.gate[0], py: W.gate[1] }, yaw = Math.atan2(o.py - W.hall[1], o.px - W.hall[0]);
        const cy = Math.cos(yaw), sy = Math.sin(yaw), KS = 2.6, L = {};
        for (const k in W) { const dx = W[k][0] - o.px, dz = W[k][1] - o.py; L[k] = [(dx * cy + dz * sy) * KS, (-dx * sy + dz * cy) * KS]; }
        const okAt = (u, v) => { const [x, y] = localPx(o, yaw, u, v); return isLand(x, y); };
        const home = () => K.frame(o.px - CX, 0, o.py - CZ, yaw);
        const across = fn => { K.frame(o.px - CX, 0, o.py - CZ, yaw + Math.PI / 2); fn(); home(); };
        //  Mái nóc ngang mặt tiền tại (u, v): rộng w theo v, sâu d theo u.
        const roofX = (u, v, w, d, y, h, lift) => across(() => K.curvedRoof(v, -u, w, d, y, h, lift));
        //  Hình bóng đối xứng trong mặt phẳng đứng: `prof` là [nửa bề ngang, cao],
        //  `side(w)` trả về độ lệch [du, dv] — vẽ hai mặt vuông góc cho tượng tròn.
        const sil = (u, v, y0, prof, sc, side) => K.poly(prof.map(([w, y]) => [-w, y]).concat(prof.slice().reverse().map(([w, y]) => [w, y]))
            .map(([w, y]) => { const [du, dv] = side(w * sc); return [u + du, y0 + y * sc, v + dv]; }), true);
        home();
        const gG = Math.max(K.gy(0, -1.2), K.gy(0, 1.2), K.gy(0, 0)), hu = L.hall[0];
        const uF = Math.max(L.bell[0], L.drum[0]) + 1.0;                        // mép sân trên, đỉnh bậc lớn
        const yT = Math.max(gG + 1.0, K.gy(hu, 0), K.gy(hu, -1.4), K.gy(hu, 1.4), K.gy(uF, 0)) + 0.02;
        const uB = -2.35, yP = gG + 0.02;                                        // chân bậc lớn, mặt sân dưới

        //  Cổng tam quan: khối giữa cao, hai khối bên thấp, tường vàng, cửa vòm.
        K.coarse().col(AC.line).box(0, 0, 0.6, 1.0, gG, 1.25).box(0, -0.85, 0.55, 0.7, gG, 0.9).box(0, 0.85, 0.55, 0.7, gG, 0.9);
        const arch = (u, v, w, h) => K.poly([[u, gG, v - w]].concat(Array.from({ length: 9 }, (_, i) => {
            const a = Math.PI - i / 8 * Math.PI; return [u, gG + h - w + Math.sin(a) * w, v + Math.cos(a) * w];
        }), [[u, gG, v + w]]));
        K.col(AC.warm, 0.95); arch(0.3, 0, 0.25, 0.75);
        K.fine().col(AC.detail, 0.8); arch(-0.3, 0, 0.25, 0.75); arch(0.28, -0.85, 0.12, 0.45); arch(0.28, 0.85, 0.12, 0.45);
        K.col(AC.warm, 0.9).poly([[0.31, gG + 0.85, -0.36], [0.31, gG + 0.85, 0.36], [0.31, gG + 1.05, 0.36], [0.31, gG + 1.05, -0.36]], true);   // bảng hiệu
        for (let i = 1; i <= 5; i++) K.col(AC.detail, 0.7).seg(0.3 + i * 0.12, gG - i * 0.05, -0.55, 0.3 + i * 0.12, gG - i * 0.05, 0.55);  // bậc trước cổng
        K.coarse().col(AC.roof);
        roofX(0, 0, 1.45, 0.95, gG + 1.25, 0.24, 0.14); roofX(0, 0, 1.05, 0.7, gG + 1.55, 0.3, 0.13);
        roofX(0, -0.85, 0.95, 0.8, gG + 0.9, 0.2, 0.1); roofX(0, 0.85, 0.95, 0.8, gG + 0.9, 0.2, 0.1);

        //  Sân dưới lát gạch đỏ: viền + mạch gạch.
        K.fine().col(AC.detail, 0.6).rect(uB, -2.8, -0.3, 2.8, yP);
        K.col(AC.roof, 0.35);
        for (let u = uB + 0.35; u < -0.3; u += 0.35) K.seg(u, yP, -2.8, u, yP, 2.8);
        for (let v = -2.45; v < 2.8; v += 0.35) K.seg(uB, yP, v, -0.3, yP, v);
        //  Cây bồ đề + tượng Phật ngọc (xanh ngọc) ngồi thiền trên bệ, quay ra cổng.
        K.coarse().col(AC.trunk).seg(-2.05, yP, 0, -2.05, yP + 0.7, 0);
        K.col(AC.leaf).ell(-2.05, yP + 1.0, 0, 0.7, 0.7, 18).curve(t => { const a = t * Math.PI * 2; return [-2.05, yP + 1.0 + Math.sin(a) * 0.4, Math.cos(a) * 0.7]; }, 18);
        K.fine().col(AC.leaf, 0.75).ell(-2.05, yP + 1.25, 0, 0.45, 0.45, 12);
        const SEAT = [[0.25, 0], [0.22, 0.1], [0.15, 0.16], [0.13, 0.36], [0.06, 0.44]];
        K.fine().col(AC.green, 0.9).box(-1.6, 0, 0.4, 0.55, yP, 0.1);
        K.coarse().col(AC.green);
        sil(-1.6, 0, yP + 0.1, SEAT, 1.1, w => [0, w]); sil(-1.6, 0, yP + 0.1, SEAT, 1.1, w => [w * 0.8, 0]);
        K.curve(t => { const a = t * Math.PI * 2; return [-1.6, yP + 0.67 + Math.sin(a) * 0.08, Math.cos(a) * 0.07]; }, 10);
        //  Hai chậu sen lớn hai bên tượng.
        for (const sv of [-1, 1]) {
            const pu = -1.0, pv = sv * 1.7;
            K.coarse().col(AC.trunk).ell(pu, yP + 0.24, pv, 0.28, 0.28, 14);
            K.fine().col(AC.trunk, 0.8).ell(pu, yP, pv, 0.2, 0.2, 12);
            for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + 0.4; K.seg(pu + Math.cos(a) * 0.2, yP, pv + Math.sin(a) * 0.2, pu + Math.cos(a) * 0.28, yP + 0.24, pv + Math.sin(a) * 0.28); }
            K.col(AC.leaf, 0.9);
            for (const [du, dv] of [[0.08, 0.06], [-0.1, 0.04], [0.02, -0.11]]) K.ell(pu + du, yP + 0.26, pv + dv, 0.09, 0.09, 7);
        }

        //  BẬC LỚN: hai dãy thang + dốc phù điêu giữa, bốn hàng rồng đá.
        const sAt = t => [uB + (uF - uB) * t, yP + (yT - yP) * t];
        for (const sv of [-1, 1]) {
            const vi = sv * 0.95, vo = sv * 1.85;
            K.coarse().col(AC.line);
            for (const v of [vi, vo]) K.seg(uB, yP, v, uF, yT, v);
            K.fine().col(AC.detail, 0.75);
            for (let i = 1; i < 30; i++) { const [u, y] = sAt(i / 30); K.seg(u, y, vi, u, y, vo); }
        }
        K.coarse().col(AC.warm, 0.95);
        for (const v of [-0.85, 0.85]) K.seg(uB, yP, v, uF, yT, v);
        K.seg(uB, yP, -0.85, uB, yP, 0.85).seg(uF, yT, -0.85, uF, yT, 0.85);
        K.fine().col(AC.warm, 0.85);
        for (const ph of [0, Math.PI]) K.curve(t => { const [u, y] = sAt(0.06 + t * 0.88); return [u, y + 0.02, 0.42 * Math.sin(t * Math.PI * 3 + ph)]; }, 40);   // đôi rồng phù điêu
        for (const sv of [-1, 1]) K.curve(t => { const [u, y] = sAt(t); return [u, y + 0.02, sv * (Math.floor(t * 34) % 2 ? 0.78 : 0.72)]; }, 68);   // viền hồi văn
        K.col(AC.water, 0.8);
        for (const [t, v] of [[0.2, 0.3], [0.35, -0.45], [0.55, 0.15], [0.7, -0.25], [0.85, 0.4]]) {   // mây
            const [u, y] = sAt(t);
            K.curve(q => { const a = q * Math.PI * 2; return [u + Math.cos(a) * 0.12, y + 0.02 + Math.cos(a) * 0.12 * (yT - yP) / (uF - uB), v + Math.sin(a) * 0.1]; }, 10);
        }
        for (const v of [-1.9, -0.9, 0.9, 1.9]) {
            const ph = v * 2;
            K.coarse().col(AC.detail, 0.9).curve(t => { const [u, y] = sAt(t); return [u, y + 0.3 + 0.1 * Math.sin(t * Math.PI * 9 + ph), v]; }, 72);
            K.fine().curve(t => { const [u, y] = sAt(t); return [u, y + 0.16 + 0.1 * Math.sin(t * Math.PI * 9 - 0.6 + ph), v]; }, 72)
                .vring(uB + 0.15, yP + 0.46, v, 0.17, 10).seg(uB - 0.02, yP + 0.46, v, uB - 0.2, yP + 0.36, v);   // đầu rồng cuộn
        }
        //  Dây cờ phướn năm màu: từ nóc cổng lên sân trên, cờ tam giác rủ dưới dây.
        const FLAG = [AC.warm, AC.red, AC.detail, AC.water, AC.green];
        for (const sv of [-1, 1]) {
            const a = [-0.1, gG + 1.4, sv * 0.9], b = [uF - 0.3, yT + 1.35, sv * 1.95];
            const at = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 0.35 * Math.sin(Math.PI * t), a[2] + (b[2] - a[2]) * t];
            K.fine().col(AC.detail, 0.5).curve(at, 20);
            for (let i = 1; i < 16; i++) {
                const p = at(i / 16), q = at((i + 0.6) / 16);
                K.col(FLAG[i % 5], 0.95).poly([p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - 0.16, (p[2] + q[2]) / 2], q]);
            }
        }

        //  Tường kè sân trên (hai bên bậc lớn): mép trên, chân tường bám đất, mạch đá.
        K.coarse().col(AC.line).seg(uF, yT, -3.0, uF, yT, -1.95).seg(uF, yT, 1.95, uF, yT, 3.0);
        K.fine().col(AC.detail, 0.6);
        for (const sv of [-1, 1]) {
            const vA = sv * 1.95, vB = sv * 3.0, gAt = v => Math.min(yT, K.gy(uF + 0.05, v));
            K.curve(t => { const v = vA + (vB - vA) * t; return [uF, gAt(v), v]; }, 6);
            for (const v of [vA, vB]) K.seg(uF, gAt(v), v, uF, yT, v);
            for (const f of [0.33, 0.66]) for (let i = 0; i < 5; i++) {
                const v0 = vA + (vB - vA) * i / 5, v1 = vA + (vB - vA) * (i + 1) / 5, y = yT - (yT - gG) * f;
                if (y > gAt(v0) + 0.05 && y > gAt(v1) + 0.05) K.seg(uF, y, v0, uF, y, v1);
            }
        }
        K.rect(hu + 1.15, -2.9, uF, 2.9, yT);
        //  Lầu chuông, lầu trống: hai tầng mái, chuông đồng / trống treo giữa.
        const tower = (u, v, bell) => {
            if (!okAt(u, v)) return;
            const g = Math.max(yT, K.gy(u, v)), w = 0.7, h = 1.0;
            K.coarse().col(AC.line);
            for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) K.seg(u + a * w / 2, g, v + b * w / 2, u + a * w / 2, g + h, v + b * w / 2);
            K.fine().col(AC.detail, 0.8).rect(u - w / 2, v - w / 2, u + w / 2, v + w / 2, g + h * 0.45);
            K.coarse().col(AC.roof).curvedRoof(u, v, w + 0.4, w + 0.4, g + h, 0.24, 0.14).curvedRoof(u, v, w * 0.8, w * 0.8, g + h + 0.32, 0.3, 0.12);
            K.fine().col(AC.warm);
            if (bell) K.poly([[u - 0.15, g + 0.5, v], [u - 0.12, g + 0.56, v], [u - 0.09, g + 0.78, v], [u - 0.04, g + 0.84, v], [u + 0.04, g + 0.84, v], [u + 0.09, g + 0.78, v], [u + 0.12, g + 0.56, v], [u + 0.15, g + 0.5, v]], true).seg(u, g + 0.84, v, u, g + h, v);
            else K.vring(u, g + 0.7, v, 0.2, 14).vring(u, g + 0.7, v + 0.12, 0.2, 14);
        };
        //  Đẩy hai lầu ra phía sân một chút: điện chính vẽ cỡ ký hiệu nên lớn hơn tỉ lệ.
        tower(L.bell[0] + 0.25, L.bell[1], true);
        tower(L.drum[0] + 0.25, L.drum[1], false);
        //  Điện Tam Bảo: nền cao, hàng cột hiên gỗ lim, cửa bức bàn, mái hai tầng,
        //  cổ diêm giữa hai tầng mái.
        const hy = yT + 0.15;
        K.coarse().col(AC.line).rect(hu - 1.1, -1.6, hu + 1.1, 1.6, hy).box(hu - 0.1, 0, 1.5, 2.6, hy, 0.9);
        K.fine().col(AC.detail, 0.75);
        for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) K.seg(hu + a * 1.1, yT, b * 1.6, hu + a * 1.1, hy, b * 1.6);
        for (let i = 0; i < 4; i++) K.seg(hu + 1.1 + i * 0.12, hy - 0.04 * (i + 1), -0.6, hu + 1.1 + i * 0.12, hy - 0.04 * (i + 1), 0.6);   // bậc lên điện
        for (let v = -1.2; v <= 1.21; v += 0.4) K.seg(hu + 0.65, hy, v, hu + 0.65, hy + 0.75, v);
        K.seg(hu + 0.65, hy + 0.75, -1.2, hu + 0.65, hy + 0.75, 1.2);
        K.coarse().col(AC.line);
        for (let i = 0; i < 6; i++) { const v = -1.25 + i * 0.5; K.seg(hu + 0.9, hy, v, hu + 0.9, hy + 0.9, v); }
        K.col(AC.roof);
        roofX(hu, 0, 3.4, 2.3, hy + 0.9, 0.4, 0.24);
        K.fine().col(AC.line, 0.8);
        across(() => K.box(0, -hu, 1.9, 0.9, hy + 1.3, 0.2));
        K.coarse().col(AC.roof);
        roofX(hu, 0, 2.4, 1.4, hy + 1.5, 0.46, 0.22);
        K.fine().col(AC.warm, 0.9);
        across(() => {
            K.vring(0, hy + 2.1, -hu, 0.13, 12);                                  // lưỡng long chầu nguyệt
            for (const sv of [-1, 1]) K.curve(t => [sv * (0.25 + 0.45 * t), hy + 1.98 + 0.08 * Math.sin(t * Math.PI * 3), -hu], 10);
        });
        //  Nhà Tổ phía sau điện chính.
        const [tu, tv] = L.to;
        if (okAt(tu, tv)) {
            const g = Math.max(yT, K.gy(tu, tv), K.gy(tu - 0.6, tv));
            K.coarse().col(AC.line).box(tu, tv, 1.2, 2.0, g, 0.7);
            K.col(AC.roof); roofX(tu, tv, 2.5, 1.6, g + 0.7, 0.38, 0.18);
        }
        //  Điện Quốc Mẫu, Địa Tạng — nóc ngang, một tầng mái.
        for (const k of ['quocMau', 'diaTang']) {
            const [u, v] = L[k];
            if (!okAt(u, v)) continue;
            const g = Math.max(K.gy(u - 0.5, v - 0.5), K.gy(u + 0.5, v + 0.5), K.gy(u, v));
            K.coarse().col(AC.line).box(u, v, 1.0, 1.3, g, 0.6);
            K.col(AC.roof); roofX(u, v, 1.9, 1.4, g + 0.6, 0.34, 0.18);
        }
        //  Điện Quan Âm trên đồi, tượng Quan Âm trắng đứng trên bệ mây ở nóc điện:
        //  bệ ba tầng mây cuộn (vòng có múi), hai hình bóng vuông góc cho thân tượng,
        //  hào quang sau đầu; tượng nhìn ra biển.
        const [qu, qv] = L.quanAm;
        if (okAt(qu, qv)) {
            const g = Math.max(K.gy(qu - 0.6, qv - 0.6), K.gy(qu + 0.6, qv + 0.6), K.gy(qu + 0.6, qv - 0.6), K.gy(qu - 0.6, qv + 0.6), K.gy(qu, qv));
            K.coarse().col(AC.line).box(qu, qv, 1.3, 1.3, g, 0.6);
            K.col(AC.roof).curvedRoof(qu, qv, 2.0, 2.0, g + 0.6, 0.3, 0.18);
            const lobe = (y, r) => K.curve(t => { const a = t * Math.PI * 2, k = 1 + 0.14 * Math.abs(Math.sin(a * 4)); return [qu + Math.cos(a) * r * k, y, qv + Math.sin(a) * r * k]; }, 32);
            K.coarse().col(AC.detail);
            [[0, 0.55], [0.24, 0.46], [0.46, 0.37]].forEach(([dy, r]) => lobe(g + 0.78 + dy, r));
            K.fine().col(AC.detail, 0.75);
            for (let i = 0; i < 8; i++) {                                       // nếp mây giữa các tầng
                const a = i / 8 * Math.PI * 2;
                K.curve(t => { const r = 0.55 - 0.18 * t + 0.05 * Math.sin(t * Math.PI); return [qu + Math.cos(a) * r, g + 0.78 + t * 0.46, qv + Math.sin(a) * r]; }, 4);
            }
            const H = 2.6, sc = H / 2.1, y0 = g + 1.26, prof = [[0.27, 0], [0.24, 0.35], [0.2, 0.9], [0.22, 1.35], [0.25, 1.6], [0.17, 1.72], [0.07, 1.8]];
            K.coarse().col(AC.detail);
            sil(qu, qv, y0, prof, sc, w => [0, w]); sil(qu, qv, y0, prof, sc, w => [w * 0.7, 0]);
            const yh = y0 + 1.92 * sc;
            K.curve(t => { const a = t * Math.PI * 2; return [qu, yh + Math.sin(a) * 0.12 * sc, qv + Math.cos(a) * 0.1 * sc]; }, 12);
            K.fine().col(AC.warm, 0.85).curve(t => { const a = t * Math.PI * 2; return [qu - 0.08, yh + Math.sin(a) * 0.28 * sc, qv + Math.cos(a) * 0.28 * sc]; }, 20);
            K.col(AC.detail, 0.6);
            for (const w of [-0.09, 0.09]) K.seg(qu, y0 + 0.06 * sc, qv + w * sc, qu, y0 + 1.45 * sc, qv + w * 0.7 * sc);
            K.seg(qu + 0.05, y0 + 1.25 * sc, qv - 0.2 * sc, qu + 0.05, y0 + 1.25 * sc, qv + 0.2 * sc);           // tay áo ngang ngực
        }
        //  Hồ sen: thuỷ đình trên đảo nhỏ, cầu cong nối bờ.
        const [pu, pv] = L.pond;
        if (okAt(pu, pv)) {
            const g = K.gy(pu, pv) + 0.06;
            K.coarse().col(AC.water).ell(pu, g, pv, 1.25, 0.95, 28);
            K.fine().col(AC.water, 0.6).ell(pu, g, pv, 0.38, 0.38, 14);
            K.col(AC.leaf, 0.85);
            for (const [a, r] of [[0.6, 0.85], [2.0, 0.9], [3.4, 0.8], [4.6, 0.95], [5.6, 0.7]]) K.ell(pu + Math.cos(a) * r, g + 0.01, pv + Math.sin(a) * r * 0.75, 0.12, 0.12, 7);
            K.coarse().col(AC.line);
            for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) K.seg(pu + a * 0.2, g, pv + b * 0.2, pu + a * 0.2, g + 0.45, pv + b * 0.2);
            K.col(AC.roof).curvedRoof(pu, pv, 0.65, 0.65, g + 0.45, 0.28, 0.12);
            K.fine().col(AC.detail, 0.85);
            for (const d of [-0.12, 0.12]) K.curve(t => [pu + 0.38 + 0.9 * t, g + 0.06 + 0.22 * Math.sin(Math.PI * t), pv + d], 8);
        }
    }


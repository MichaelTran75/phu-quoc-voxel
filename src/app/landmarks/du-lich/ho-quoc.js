    /*  THIỀN VIỆN TRÚC LÂM HỘ QUỐC — Bãi Vòng, bờ đông (khởi công 2011, khánh thành
        cuối 2012), "tựa sơn hướng hải". Theo đúng trình tự vào chùa: tượng Quan Âm
        lộ thiên cao hơn 30 m trước cổng; cổng tam quan ba lối, mái cong chồng tầng;
        70 bậc đá có đôi rồng chạy dọc thành bậc; sân Thiên Tỉnh với tượng Phật dưới
        cây bồ đề; lầu chuông – lầu trống hai bên sân; điện Tam Bảo mái hai tầng; nhà
        Tổ phía sau; hồ sen có thuỷ đình và cầu; điện Quốc Mẫu, Địa Tạng, Quan Âm.
        Vị trí từng hạng mục lấy từ OSM rồi giãn ×2,6 quanh cổng (khuôn viên thật chỉ
        ~300 m); trục chùa là hướng điện chính → cổng, đúng hướng ra biển. Tượng Quan
        Âm lớn chưa có toạ độ trong dữ liệu — đặt trước cổng theo mô tả lối vào. */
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
        home();
        const gG = Math.max(K.gy(0, -1.2), K.gy(0, 1.2), K.gy(0, 0)), hu = L.hall[0];
        const uF = Math.max(L.bell[0], L.drum[0]) + 1.0;                        // mép sân trên, đầu dốc bậc
        const yT = Math.max(gG + 1.0, K.gy(hu, 0), K.gy(hu, -1.4), K.gy(hu, 1.4), K.gy(uF, 0)) + 0.02;
        //  Cổng tam quan: gian giữa cao hai tầng mái, hai gian bên một tầng.
        K.coarse().col(AC.line);
        for (const v of [-0.5, 0.5]) for (const u of [-0.3, 0.3]) K.seg(u, gG, v, u, gG + 1.25, v);
        for (const v of [-1.2, 1.2]) for (const u of [-0.25, 0.25]) K.seg(u, gG, v, u, gG + 0.9, v);
        K.fine().col(AC.detail, 0.8).rect(-0.3, -0.5, 0.3, 0.5, gG + 1.0).rect(-0.25, -1.2, 0.25, -0.5, gG + 0.7).rect(-0.25, 0.5, 0.25, 1.2, gG + 0.7);
        K.coarse().col(AC.roof);
        roofX(0, 0, 1.45, 0.95, gG + 1.25, 0.24, 0.14); roofX(0, 0, 1.05, 0.7, gG + 1.55, 0.3, 0.13);
        roofX(0, -0.85, 0.95, 0.8, gG + 0.9, 0.2, 0.1); roofX(0, 0.85, 0.95, 0.8, gG + 0.9, 0.2, 0.1);
        //  70 bậc đá: thành bậc, mặt bậc (vẽ cách một), đôi rồng uốn khúc dọc hai bên.
        const s0 = -0.45, sAt = t => [s0 + (uF - s0) * t, gG + (yT - gG) * t];
        K.coarse().col(AC.line);
        for (const v of [-0.55, 0.55]) K.seg(s0, gG, v, uF, yT, v);
        K.fine().col(AC.detail, 0.75);
        for (let i = 1; i < 35; i++) { const [u, y] = sAt(i / 35); K.seg(u, y, -0.53, u, y, 0.53); }
        for (const sv of [-1, 1]) {
            const v = sv * 0.78;
            K.coarse().col(AC.warm, 0.9).curve(t => { const [u, y] = sAt(t); return [u, y + 0.3 + 0.1 * Math.sin(t * Math.PI * 9), v]; }, 72);
            K.fine().curve(t => { const [u, y] = sAt(t); return [u, y + 0.16 + 0.1 * Math.sin(t * Math.PI * 9 - 0.6), v]; }, 72)
                .vring(s0 + 0.15, gG + 0.48, v, 0.17, 10).seg(s0 - 0.02, gG + 0.48, v, s0 - 0.2, gG + 0.38, v);      // đầu rồng cuộn
        }
        //  Tường kè sân trên: mép trên, chân tường bám đất, hai hàng mạch đá chỉ vẽ
        //  ở phần tường nhô trên mặt đất; trụ ở hai đầu và hai bên đầu bậc.
        K.coarse().col(AC.line).seg(uF, yT, -3.0, uF, yT, -0.8).seg(uF, yT, 0.8, uF, yT, 3.0);
        K.fine().col(AC.detail, 0.6);
        for (const sv of [-1, 1]) {
            const vA = sv * 0.8, vB = sv * 3.0, gAt = v => Math.min(yT, K.gy(uF + 0.05, v));
            K.curve(t => { const v = vA + (vB - vA) * t; return [uF, gAt(v), v]; }, 12);
            for (const v of [vA, vB]) K.seg(uF, gAt(v), v, uF, yT, v);
            for (const f of [0.33, 0.66]) for (let i = 0; i < 11; i++) {
                const v0 = vA + (vB - vA) * i / 11, v1 = vA + (vB - vA) * (i + 1) / 11, y = yT - (yT - gG) * f;
                if (y > gAt(v0) + 0.05 && y > gAt(v1) + 0.05) K.seg(uF, y, v0, uF, y, v1);
            }
        }
        K.rect(hu + 1.15, -2.9, uF, 2.9, yT);
        //  Tượng Phật Thích Ca ngọc cẩm thạch dưới cây bồ đề, góc sân.
        const bu = uF - 0.75, bv = 2.4;
        K.coarse().col(AC.trunk).seg(bu, yT, bv, bu, yT + 0.75, bv);
        K.col(AC.leaf).ell(bu, yT + 0.95, bv, 0.55, 0.55, 14).curve(t => { const a = t * Math.PI * 2; return [bu + Math.cos(a) * 0.55, yT + 0.95 + Math.sin(a) * 0.32, bv]; }, 14);
        K.fine().col(AC.detail).rect(bu + 0.25, bv - 0.16, bu + 0.55, bv + 0.16, yT + 0.1).curve(t => { const a = t * Math.PI; return [bu + 0.4, yT + 0.1 + Math.sin(a) * 0.3, bv - 0.14 * Math.cos(a)]; }, 8)
            .vring(bu + 0.4, yT + 0.48, bv, 0.07, 8);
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
        //  Các điện phụ: Quốc Mẫu, Quan Âm, Địa Tạng — nóc ngang, một tầng mái.
        for (const k of ['quocMau', 'quanAm', 'diaTang']) {
            const [u, v] = L[k];
            if (!okAt(u, v)) continue;
            const g = Math.max(K.gy(u - 0.5, v - 0.5), K.gy(u + 0.5, v + 0.5), K.gy(u, v));
            K.coarse().col(AC.line).box(u, v, 1.0, 1.3, g, 0.6);
            K.col(AC.roof); roofX(u, v, 1.9, 1.4, g + 0.6, 0.34, 0.18);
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
        //  Tượng Quan Âm lộ thiên trước cổng: bệ sen + hai hình bóng vuông góc (chính
        //  diện, mặt bên) để nhìn hướng nào cũng ra dáng tượng; hào quang sau đầu.
        let qa = null;
        for (const [u, v] of [[1.5, -2.3], [1.5, 2.3], [1.0, -3.2]]) if (okAt(u, v) && okAt(u + 0.5, v)) { qa = [u, v]; break; }
        if (qa) {
            const [u, v] = qa, g = Math.max(K.gy(u, v), K.gy(u + 0.4, v), K.gy(u - 0.4, v)), H = 2.9, sc = H / 2.1;
            K.coarse().col(AC.detail).ell(u, g, v, 0.55, 0.55, 16).ell(u, g + 0.24, v, 0.46, 0.46, 16);
            K.fine().col(AC.detail, 0.8);
            for (let i = 0; i < 12; i++) {                                     // cánh sen
                const a = i / 12 * Math.PI * 2;
                K.curve(t => { const r = 0.46 + 0.14 * Math.sin(t * Math.PI); return [u + Math.cos(a) * r, g + 0.24 + t * 0.22, v + Math.sin(a) * r]; }, 4);
            }
            const y0 = g + 0.46, prof = [[0.27, 0], [0.24, 0.35], [0.2, 0.9], [0.22, 1.35], [0.25, 1.6], [0.17, 1.72], [0.07, 1.8]];
            const sil = side => K.poly(prof.map(([w, y]) => [-w, y]).concat(prof.slice().reverse().map(([w, y]) => [w, y]))
                .map(([w, y]) => { const [du, dv] = side(w * sc); return [u + du, y0 + y * sc, v + dv]; }), true);
            K.coarse().col(AC.detail);
            sil(w => [0, w]); sil(w => [w * 0.7, 0]);
            const yh = y0 + 1.92 * sc;
            K.curve(t => { const a = t * Math.PI * 2; return [u, yh + Math.sin(a) * 0.12 * sc, v + Math.cos(a) * 0.1 * sc]; }, 12);
            K.fine().col(AC.warm, 0.85).curve(t => { const a = t * Math.PI * 2; return [u - 0.08, yh + Math.sin(a) * 0.28 * sc, v + Math.cos(a) * 0.28 * sc]; }, 20);
            K.col(AC.detail, 0.6);
            for (const w of [-0.09, 0.09]) K.seg(u, y0 + 0.06 * sc, v + w * sc, u, y0 + 1.45 * sc, v + w * 0.7 * sc);
            K.seg(u + 0.05, y0 + 1.25 * sc, v - 0.2 * sc, u + 0.05, y0 + 1.25 * sc, v + 0.2 * sc);                 // tay áo ngang ngực
        }
    }


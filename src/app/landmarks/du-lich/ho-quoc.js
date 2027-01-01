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
        home();
        const gG = Math.max(K.gy(0, -1.2), K.gy(0, 1.2), K.gy(0, 0)), hu = L.hall[0];
        const uF = Math.max(L.bell[0], L.drum[0]) + 1.0;                        // mép sân trên, đỉnh bậc lớn
        const yT = Math.max(gG + 1.0, K.gy(hu, 0), K.gy(hu, -1.4), K.gy(hu, 1.4), K.gy(uF, 0)) + 0.02;
        const uB = -2.35, yP = gG + 0.02;                                        // chân bậc lớn, mặt sân dưới

        //  Cổng tam quan: khối giữa cao, hai khối bên thấp, tường vàng, cửa vòm.
        K.coarse().col(AC.warm).box(0, 0, 0.6, 1.0, gG, 1.25).box(0, -0.85, 0.55, 0.7, gG, 0.9).box(0, 0.85, 0.55, 0.7, gG, 0.9);
        K.fine();
        for (const [v, w, d, h] of [[0, 0.6, 1.0, 1.25], [-0.85, 0.55, 0.7, 0.9], [0.85, 0.55, 0.7, 0.9]]) K.cornice(0, v, w, d, gG, 0.025, 0.08).cornice(0, v, w, d, gG + h - 0.07, 0.02, 0.035);
        for (const s of [0, 2]) {
            const P = K.on(0, 0, s, 0.3);
            K.col(AC.detail).pane(P, 0, gG, 0.5, 0.76, { arch: true, door: true, mul: [4, 4], fill: 0x4d2b20 });
            for (const v of [-0.85, 0.85]) K.pane(K.on(0, v, s, 0.275), 0, gG, 0.28, 0.5, { arch: true, door: true, mul: [2, 3], fill: 0x4d2b20 });
            K.col(AC.warm).sign(P, -0.36, 0.36, gG + 0.87, gG + 1.05, FC.red, 0.02, 'THIỀN VIỆN HỘ QUỐC');
            for (const v of [-0.4, 0.4]) K.sign(P, v - 0.035, v + 0.035, gG + 0.14, gG + 0.8, FC.red, 0.01);     // câu đối
        }
        K.col(AC.detail).fill(FC.stone).stairs(0.3, gG, 0.9, gG - 0.25, -0.55, 0.55, 5);
        K.coarse().col(AC.roof);
        roofX(0, 0, 1.45, 0.95, gG + 1.25, 0.24, 0.14); roofX(0, 0, 1.05, 0.7, gG + 1.55, 0.3, 0.13);
        roofX(0, -0.85, 0.95, 0.8, gG + 0.9, 0.2, 0.1); roofX(0, 0.85, 0.95, 0.8, gG + 0.9, 0.2, 0.1);

        //  Sân dưới lát gạch đỏ: viền + mạch gạch.
        K.fine().col(AC.detail, 0.6).fill(0x94553f).slab(uB, -2.8, -0.3, 2.8, yP);
        K.micro().col(AC.roof, 0.45);
        for (let u = uB + 0.15; u < -0.3; u += 0.15) K.seg(u, yP, -2.8, u, yP, 2.8);
        for (let v = -2.65; v < 2.8; v += 0.15) K.seg(uB, yP, v, -0.3, yP, v);
        //  Cây bồ đề + tượng Phật ngọc (xanh ngọc) ngồi thiền trên đài sen, quay ra cổng.
        K.coarse().tree(-2.0, yP, 0, 1.75, 0.75);
        K.fine().col(AC.detail).fill(FC.stone).box(-1.35, 0, 0.5, 0.6, yP, 0.12).box(-1.35, 0, 0.4, 0.48, yP + 0.12, 0.05).col(AC.green).lotus(-1.35, 0, yP + 0.17, 0.2, 0.09);
        K.coarse().col(AC.green).fill(0x5fa383).statue(-1.35, 0, yP + 0.25, 0.6, { seated: true });
        //  Hai chậu sen lớn hai bên tượng: chậu gốm, mặt nước, lá và búp.
        for (const sv of [-1, 1]) {
            const pu = -1.0, pv = sv * 1.7;
            K.coarse().col(AC.trunk).fill(FC.tile).turn(pu, pv, [[0.17, yP], [0.25, yP + 0.12], [0.28, yP + 0.24], [0.25, yP + 0.24]], 14, { rings: [0, 1, 2] });
            K.fine().col(AC.water, 0.8).disc(pu, yP + 0.215, pv, 0.25, 0.25, 14).col(AC.leaf);
            for (const [du, dv, r] of [[0.1, 0.07, 0.09], [-0.11, 0.05, 0.1], [0.02, -0.12, 0.09]]) K.disc(pu + du, yP + 0.25 + r * 0.3, pv + dv, r, r, 8);
            K.col(AC.roof).fill(0xc98a92); for (const [du, dv] of [[-0.03, 0.03], [0.09, -0.08]]) K.turn(pu + du, pv + dv, [[0.015, yP + 0.33], [0.035, yP + 0.37], [0, yP + 0.43]], 6, { rings: [1], ribs: 3 });
        }

        //  BẬC LỚN: hai dãy thang + dốc phù điêu giữa, bốn hàng rồng đá.
        const sAt = t => [uB + (uF - uB) * t, yP + (yT - yP) * t];
        for (const sv of [-1, 1]) {
            const vi = sv * 0.95, vo = sv * 1.85;
            K.col(AC.detail).fill(FC.stone).stairs(uF, yT, uB, yP, Math.min(vi, vo), Math.max(vi, vo), 30);
        }
        //  Dốc phù điêu: tấm nền xanh nghiêng, viền vàng.
        K.coarse().col(AC.warm).fill(0x3d6f8c).face([[uB, yP, -0.85], [uB, yP, 0.85], [uF, yT, 0.85], [uF, yT, -0.85]], null, 0)
            .poly([[uB, yP, -0.85], [uB, yP, 0.85], [uF, yT, 0.85], [uF, yT, -0.85]], true);
        K.fine().col(AC.warm, 0.85);
        for (const ph of [0, Math.PI]) K.curve(t => { const [u, y] = sAt(0.06 + t * 0.88); return [u, y + 0.02, 0.42 * Math.sin(t * Math.PI * 3 + ph)]; }, 40);   // đôi rồng phù điêu
        for (const sv of [-1, 1]) K.curve(t => { const [u, y] = sAt(t); return [u, y + 0.02, sv * (Math.floor(t * 34) % 2 ? 0.78 : 0.72)]; }, 68);   // viền hồi văn
        K.col(AC.water, 0.8);
        for (const [t, v] of [[0.2, 0.3], [0.35, -0.45], [0.55, 0.15], [0.7, -0.25], [0.85, 0.4]]) {   // mây
            const [u, y] = sAt(t);
            K.curve(q => { const a = q * Math.PI * 2; return [u + Math.cos(a) * 0.12, y + 0.02 + Math.cos(a) * 0.12 * (yT - yP) / (uF - uB), v + Math.sin(a) * 0.1]; }, 10);
        }
        //  Bốn hàng rồng đá trên thành thang: thành đặc, thân rồng lượn có vây, đầu cuộn ở chân.
        for (const v of [-1.9, -0.9, 0.9, 1.9]) {
            const ph = v * 2, B = t => { const [u, y] = sAt(t); return [u, y + 0.24 + 0.08 * Math.sin(t * Math.PI * 9 + ph), v]; };
            K.coarse().col(AC.detail).fill(FC.marble);
            for (const e of [-0.045, 0.045]) K.face([[uB, yP, v + e], [uF, yT, v + e], [uF, yT + 0.14, v + e], [uB, yP + 0.14, v + e]], [0, yP, v - e * 9], 0);
            K.face([[uB, yP + 0.14, v - 0.045], [uF, yT + 0.14, v - 0.045], [uF, yT + 0.14, v + 0.045], [uB, yP + 0.14, v + 0.045]], null, 0);
            K.surf((a, b) => { const p = B(a), q = b * Math.PI * 2; return [p[0], p[1] + Math.sin(q) * 0.055, v + Math.cos(q) * 0.05]; }, 54, 6, 0, 0);
            K.curve(t => { const p = B(t); return [p[0], p[1] + 0.055, p[2]]; }, 54);
            K.fine(); for (const e of [-0.045, 0.045]) K.seg(uB, yP + 0.14, v + e, uF, yT + 0.14, v + e);
            K.micro(); for (let i = 0; i < 54; i++) { const p = B(i / 54); K.seg(p[0], p[1] + 0.05, v, p[0] + 0.03, p[1] + 0.1, v).seg(p[0], p[1] - 0.04, v + 0.03, p[0] + 0.02, p[1] + 0.04, v + 0.045); }
            K.coarse().turn(uB + 0.05, v, [[0.07, yP], [0.1, yP + 0.12], [0.12, yP + 0.34], [0.07, yP + 0.46], [0, yP + 0.5]], 8, { rings: [1, 2, 3], sz: 0.7 })
                .poly([[uB - 0.05, yP + 0.42, v], [uB - 0.2, yP + 0.36, v], [uB - 0.1, yP + 0.32, v], [uB - 0.18, yP + 0.27, v], [uB - 0.05, yP + 0.24, v]]);
        }
        //  Dây cờ phướn năm màu: từ nóc cổng lên sân trên, cờ tam giác rủ dưới dây.
        const FLAG = [AC.warm, AC.red, AC.detail, AC.water, AC.green];
        for (const sv of [-1, 1]) {
            const a = [-0.1, gG + 1.4, sv * 0.9], b = [uF - 0.3, yT + 1.35, sv * 1.95];
            const at = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 0.35 * Math.sin(Math.PI * t), a[2] + (b[2] - a[2]) * t];
            K.fine().col(AC.detail, 0.5).curve(at, 20);
            for (let i = 1; i < 16; i++) {
                const p = at(i / 16), q = at((i + 0.6) / 16);
                K.col(FLAG[i % 5], 0.95).plate([p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - 0.16, (p[2] + q[2]) / 2], q]);
            }
        }

        //  Tường kè sân trên (hai bên bậc lớn): mép trên, chân tường bám đất, mạch đá.
        for (const sv of [-1, 1]) {
            const vA = sv * 1.95, vB = sv * 3.0, gAt = v => Math.min(yT, K.gy(uF + 0.05, v)) - 0.6, lo = Math.min(gAt(vA), gAt(vB), gAt((vA + vB) / 2));
            K.coarse().col(AC.line).fill(FC.stone).plate([[uF, lo, vA], [uF, lo, vB], [uF, yT, vB], [uF, yT, vA]], [uF - 1, yT, (vA + vB) / 2]);
            K.face([[uF, lo, vB], [hu + 1.0, lo, vB], [hu + 1.0, yT, vB], [uF, yT, vB]], [uF, yT, 0]).seg(uF, yT, vB, hu + 1.0, yT, vB);
            K.micro().col(AC.detail, 0.5);                                       // mạch đá xây so le
            for (let y = lo + 0.12, r = 0; y < yT; y += 0.12, r++) { K.seg(uF + 0.004, y, vA, uF + 0.004, y, vB); for (let k = 0; k < 5; k++) { const v = vA + (vB - vA) * (k + (r % 2 ? 0.5 : 0.95)) / 5; K.seg(uF + 0.004, y - 0.12, v, uF + 0.004, y, v); } }
            K.col(AC.detail).rail([[uF, yT, vA], [uF, yT, vB], [hu + 1.0, yT, vB]], 0.2, 0.08);
        }
        K.fine().col(AC.detail, 0.5).fill(FC.stone).slab(hu - 1.3, -3.0, uF, 3.0, yT);
        K.micro().col(AC.detail, 0.3);
        for (let u = hu + 1.3; u < uF; u += 0.2) K.seg(u, yT, -3, u, yT, 3);
        for (let v = -2.8; v < 3; v += 0.2) K.seg(hu + 1.1, yT, v, uF, yT, v);
        //  Lầu chuông, lầu trống: hai tầng mái, chuông đồng / trống treo giữa.
        const tower = (u, v, bell) => {
            if (!okAt(u, v)) return;
            const g = Math.max(yT, K.gy(u, v)), w = 0.7, h = 1.0, q = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
            K.coarse().col(AC.line).fill(FC.stone).box(u, v, w + 0.24, w + 0.24, g, 0.1);
            K.col(AC.red); for (const [a, b] of q) K.pillar(u + a * w / 2, v + b * w / 2, 0.045, g + 0.1, h - 0.1);
            K.col(AC.detail).rail([...q, q[0]].map(([a, b]) => [u + a * w / 2, g + 0.1, v + b * w / 2]), 0.26, 0.06);
            K.fine().col(AC.warm).fill(FC.wood); for (const s of [0, 1, 2, 3]) { const P = K.on(u, v, s, w / 2); K.plate([P(-w / 2, g + h - 0.12), P(w / 2, g + h - 0.12), P(w / 2, g + h), P(-w / 2, g + h)]); }
            K.coarse().col(AC.roof).curvedRoof(u, v, w + 0.4, w + 0.4, g + h, 0.24, 0.14);
            K.col(AC.warm).box(u, v, w * 0.5, w * 0.5, g + h + 0.14, 0.2);
            K.col(AC.roof).curvedRoof(u, v, w * 0.8, w * 0.8, g + h + 0.32, 0.3, 0.12);
            if (bell) K.coarse().col(AC.warm).turn(u, v, [[0.15, g + 0.42], [0.135, g + 0.48], [0.115, g + 0.62], [0.1, g + 0.72], [0.05, g + 0.78], [0, g + 0.79]], 12, { rings: [0, 1, 3], ribs: 6 }).seg(u, g + 0.79, v, u, g + h, v);
            else K.coarse().col(AC.red).surf((a, b) => { const t = b * Math.PI * 2, r = 0.17 + 0.03 * Math.sin(a * Math.PI); return [u - 0.17 + 0.34 * a, g + 0.62 + Math.sin(t) * r, v + Math.cos(t) * r]; }, 6, 14, 6, 0, [u, g + 0.62, v]).col(AC.detail).fill(FC.marble)
                .plate(Array.from({ length: 14 }, (_, i) => { const t = i / 14 * Math.PI * 2; return [u + 0.171, g + 0.62 + Math.sin(t) * 0.16, v + Math.cos(t) * 0.16]; }), [u, g + 0.62, v]);
        };
        //  Đẩy hai lầu ra phía sân một chút: điện chính vẽ cỡ ký hiệu nên lớn hơn tỉ lệ.
        tower(L.bell[0] + 0.25, L.bell[1], true);
        tower(L.drum[0] + 0.25, L.drum[1], false);
        //  Điện Tam Bảo: nền cao, hàng cột hiên gỗ lim, cửa bức bàn, mái hai tầng,
        //  cổ diêm giữa hai tầng mái.
        const hy = yT + 0.15;
        K.coarse().col(AC.line).fill(FC.stone).box(hu, 0, 2.2, 3.2, yT, 0.15);
        K.col(AC.warm).box(hu - 0.1, 0, 1.5, 2.6, hy, 0.9);
        K.col(AC.detail).fill(FC.stone).stairs(hu + 1.1, hy, hu + 1.5, yT, -0.6, 0.6, 4);
        const PT = K.on(hu - 0.1, 0, 0, 0.75);
        K.fine().col(AC.warm);
        for (let k = 0; k < 5; k++) K.pane(PT, -1.04 + k * 0.52, hy, 0.44, 0.66, { door: true, mul: [4, 4], fill: 0x5a3322 });      // cửa bức bàn
        K.sign(PT, -0.4, 0.4, hy + 0.7, hy + 0.84, FC.red);
        K.col(AC.detail).openings(hu - 0.1, 0, 1.5, 2.6, hy, 0.9, { sides: [1, 3], step: 0.42, mul: [3, 2] });
        for (let i = 0; i < 6; i++) K.coarse().col(AC.trunk).fill(FC.wood).pillar(hu + 0.95, -1.35 + i * 0.54, 0.05, hy, 0.9);
        K.col(AC.detail).rail([[hu + 1.08, hy, 0.62], [hu + 1.08, hy, 1.58], [hu - 1.08, hy, 1.58]], 0.17, 0.07).rail([[hu + 1.08, hy, -0.62], [hu + 1.08, hy, -1.58], [hu - 1.08, hy, -1.58]], 0.17, 0.07).coarse();
        K.col(AC.roof);
        roofX(hu, 0, 3.4, 2.3, hy + 0.9, 0.4, 0.24);
        K.coarse().col(AC.warm).box(hu, 0, 0.9, 1.9, hy + 1.18, 0.34);
        K.fine().col(AC.detail).openings(hu, 0, 0.9, 1.9, hy + 1.3, 0.2, { step: 0.2, ww: 0.13, hh: 0.12, sill: 0.04, mul: [4, 1] });
        K.coarse().col(AC.roof);
        roofX(hu, 0, 2.4, 1.4, hy + 1.5, 0.46, 0.22);
        for (const sv of [-1, 1]) K.coarse().col(AC.warm).dragon(hu, hy + 2.02, sv * 0.68, 0, -sv, 0.46, 0.07);   // lưỡng long chầu nguyệt
        K.fine().fill(0xd9a93c).plate(Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2; return [hu, hy + 2.18 + Math.sin(a) * 0.1, Math.cos(a) * 0.1]; }));
        //  Nhà Tổ phía sau điện chính.
        const [tu, tv] = L.to;
        if (okAt(tu, tv)) {
            const g = Math.max(yT, ...[-0.6, 0, 0.6].flatMap(a => [-1, -0.5, 0, 0.5, 1].map(b => K.gy(tu + a, tv + b) + 0.02)));   // cả bốn góc: lưng nhà áp sườn đồi
            K.coarse().col(AC.warm).box(tu, tv, 1.2, 2.0, g, 0.7).fine().col(AC.detail).openings(tu, tv, 1.2, 2.0, g, 0.7, { step: 0.4, mul: [3, 3] }).coarse();
            K.col(AC.roof); roofX(tu, tv, 2.5, 1.6, g + 0.7, 0.38, 0.18);
        }
        //  Điện Quốc Mẫu, Địa Tạng — nóc ngang, một tầng mái.
        for (const k of ['quocMau', 'diaTang']) {
            const [u, v] = L[k];
            if (!okAt(u, v)) continue;
            const g = Math.max(K.gy(u - 0.5, v - 0.5), K.gy(u + 0.5, v + 0.5), K.gy(u, v));
            K.coarse().col(AC.warm).box(u, v, 1.0, 1.3, g, 0.6).fine().col(AC.warm).openings(u, v, 1.0, 1.3, g, 0.6, { sides: [0], step: 0.42, hh: 0.44, sill: 0, ww: 0.3, door: true, mul: [4, 3], fill: 0x5a3322 }).col(AC.detail).openings(u, v, 1.0, 1.3, g, 0.6, { sides: [1, 2, 3], step: 0.36, mul: [3, 2] });
            for (const dv of [-0.58, -0.2, 0.2, 0.58]) K.coarse().col(AC.red).pillar(u + 0.62, v + dv, 0.035, g, 0.6);
            K.col(AC.roof); roofX(u, v, 1.9, 1.4, g + 0.6, 0.34, 0.18);
        }
        //  Điện Quan Âm trên đồi, tượng Quan Âm trắng đứng trên bệ mây ở nóc điện:
        //  bệ ba tầng mây cuộn (vòng có múi), hai hình bóng vuông góc cho thân tượng,
        //  hào quang sau đầu; tượng nhìn ra biển.
        const [qu, qv] = L.quanAm;
        if (okAt(qu, qv)) {
            const g = Math.max(K.gy(qu - 0.6, qv - 0.6), K.gy(qu + 0.6, qv + 0.6), K.gy(qu + 0.6, qv - 0.6), K.gy(qu - 0.6, qv + 0.6), K.gy(qu, qv));
            K.coarse().col(AC.line).fill(FC.stone).box(qu, qv, 1.6, 1.6, g - 0.02, 0.1).col(AC.warm).box(qu, qv, 1.3, 1.3, g, 0.6).fine().col(AC.detail).openings(qu, qv, 1.3, 1.3, g + 0.08, 0.5, { step: 0.4, ww: 0.26, hh: 0.38, sill: 0.02, arch: 0.6, mul: [3, 3], fill: 0x5a3322 });
            K.col(AC.roof).curvedRoof(qu, qv, 2.0, 2.0, g + 0.6, 0.3, 0.18);
            //  Bệ mây ba tầng rồi đài sen, tượng trắng nhìn ra biển.
            for (const [dy, r, h] of [[0, 0.56, 0.26], [0.22, 0.47, 0.24], [0.42, 0.38, 0.2]]) for (let i = 0; i < 9; i++) {
                const a = i / 9 * Math.PI * 2 + dy * 7;
                K.fine().col(AC.detail).fill(FC.marble).turn(qu + Math.cos(a) * r * 0.72, qv + Math.sin(a) * r * 0.72, [[r * 0.2, g + 0.72 + dy], [r * 0.34, g + 0.72 + dy + h * 0.45], [r * 0.24, g + 0.72 + dy + h * 0.85], [0, g + 0.72 + dy + h]], 7, { rings: [1] });
            }
            K.skin(qu, qv, [[0.42, g + 0.7], [0.3, g + 1.3], [0, g + 1.3]], 12).lotus(qu, qv, g + 1.24, 0.34, 0.2);
            K.coarse().col(AC.detail).fill(FC.marble).statue(qu, qv, g + 1.42, 2.6, { halo: 0.085 });
        }
        //  Hồ sen: thuỷ đình trên đảo nhỏ, cầu cong nối bờ.
        const [pu, pv] = L.pond;
        if (okAt(pu, pv)) {
            const g = K.gy(pu, pv) + 0.06;
            K.coarse().col(AC.line).fill(FC.stone).disc(pu, g - 0.015, pv, 1.36, 1.05, 30);
            K.col(AC.water).disc(pu, g, pv, 1.25, 0.95, 28);
            K.fine().col(AC.line).fill(FC.stone).turn(pu, pv, [[0.38, g], [0.36, g + 0.05], [0, g + 0.05]], 14, { rings: [0, 1] });
            K.col(AC.leaf);
            for (const [a, r] of [[0.6, 0.85], [2.0, 0.9], [3.4, 0.8], [4.6, 0.95], [5.6, 0.7]]) K.disc(pu + Math.cos(a) * r, g + 0.012, pv + Math.sin(a) * r * 0.75, 0.12, 0.12, 8);
            K.coarse().col(AC.red);
            for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) K.pillar(pu + a * 0.2, pv + b * 0.2, 0.025, g + 0.05, 0.4);
            K.col(AC.roof).curvedRoof(pu, pv, 0.65, 0.65, g + 0.45, 0.28, 0.12);
            K.fine().col(AC.detail, 0.85);
            const arcB = t => g + 0.06 + 0.22 * Math.sin(Math.PI * t);           // cầu cong: mặt cầu đặc + lan can
            K.fill(FC.stone).surf((a, b) => [pu + 0.36 + 0.95 * a, arcB(a), pv - 0.12 + 0.24 * b], 8, 1, 0, 1);
            for (const d of [-0.12, 0.12]) K.rail(Array.from({ length: 7 }, (_, i) => [pu + 0.36 + 0.95 * i / 6, arcB(i / 6), pv + d]), 0.12, 0.05);
        }
    }


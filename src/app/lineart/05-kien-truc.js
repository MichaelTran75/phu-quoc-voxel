    /*  CẤU KIỆN KIẾN TRÚC — gắn thêm vào bộ nét K: khối tiện tròn xoay, cột có đế và
        đấu, ô cửa có khung và song, lan can con tiện, bậc thang đặc, mặt cong, đá.
        Mọi hàm vẽ bằng bút hiện hành (mức + màu) rồi trả bút về như cũ. */
    function kitParts(K) {
        const TAU = Math.PI * 2;
        /*  Khối tiện: prof = [[bán kính, cao]…]; `rings` vẽ vòng ở mọi gờ (hoặc mảng
            chỉ số), `ribs` số đường sinh. sx/sz ≠ 1 thì tiết diện bầu dục (tượng). */
        K.turn = (x, z, prof, n, o) => {
            o = o || {}; n = n || 12;
            const sx = o.sx || 1, sz = o.sz || 1, a0 = o.a0 || 0, rings = o.rings === undefined ? prof.map((_, i) => i) : o.rings;
            K.skin(x, z, prof, n, sx, sz, a0);
            for (const i of rings) if (prof[i][0] > 1e-3) K.ell(x, prof[i][1], z, prof[i][0] * sx, prof[i][0] * sz, n, a0, a0 + TAU);
            for (let k = 0; k < (o.ribs || 0); k++) {
                const a = a0 + k / o.ribs * TAU, c = Math.cos(a) * sx, s = Math.sin(a) * sz;
                K.poly(prof.map(([r, y]) => [x + c * r, y, z + s * r]));
            }
            return K;
        };
        //  Vòm bán cầu / vòm dẹt, `rib` sống nổi.
        K.dome = (x, z, r, y, h, rib, n) => K.turn(x, z, Array.from({ length: 7 }, (_, i) => { const a = i / 6 * Math.PI / 2; return [i === 6 ? 0 : r * Math.cos(a), y + h * Math.sin(a)]; }), n || 16, { rings: [0], ribs: rib === undefined ? 8 : rib });
        //  Lăng trụ n cạnh có cạnh đứng (lầu bát giác, tháp).
        K.prism = (x, z, r, y, h, n, a0, r2) => K.turn(x, z, [[r, y], [r2 === undefined ? r : r2, y + h], [0, y + h]], n, { a0, rings: [0, 1], ribs: 0 })
            && K.keep(() => { for (let i = 0; i < n; i++) { const a = (a0 || 0) + i / n * TAU, q = r2 === undefined ? r : r2; K.seg(x + Math.cos(a) * r, y, z + Math.sin(a) * r, x + Math.cos(a) * q, y + h, z + Math.sin(a) * q); } });
        //  Mái n cạnh đầu đao vểnh (lầu bát giác): diềm R, thu về r trên đỉnh cao h.
        K.ngonRoof = (x, z, R, r, y, h, n, a0, lift) => {
            a0 = a0 || 0; lift = lift || 0;
            const E = i => { const a = a0 + i / n * TAU; return [x + Math.cos(a) * R, y + lift, z + Math.sin(a) * R]; };
            const T = i => { const a = a0 + i / n * TAU; return [x + Math.cos(a) * r, y + h, z + Math.sin(a) * r]; };
            const c = [x, y - 1, z];
            for (let i = 0; i < n; i++) {
                const a = E(i), b = E(i + 1), p = T(i), q = T(i + 1), m = [(a[0] + b[0]) / 2, y, (a[2] + b[2]) / 2], mt = [(p[0] + q[0]) / 2, y + h, (p[2] + q[2]) / 2];
                K.face([a, m, mt, p], c, 0.1).face([m, b, q, mt], c, 0.1).seg(...a, ...m).seg(...m, ...b).seg(...a, ...p);
                K.keep(() => {
                    K.micro();
                    for (const f of [0.25, 0.5, 0.75]) K.seg(a[0] + (b[0] - a[0]) * f, y + lift * Math.pow(2 * f - 1, 2), a[2] + (b[2] - a[2]) * f, p[0] + (q[0] - p[0]) * f, y + h, p[2] + (q[2] - p[2]) * f);
                    K.fill(FC.dark).face([a, m, [m[0], m[1] - 0.03, m[2]], [a[0], a[1] - 0.03, a[2]]], [x, y, z], 0).face([m, b, [b[0], b[1] - 0.03, b[2]], [m[0], m[1] - 0.03, m[2]]], [x, y, z], 0);
                });
            }
            return K.cast(Array.from({ length: n }, (_, i) => E(i)).concat([[x, y + h, z]]));
        };
        //  Cột tròn: đế, thân, đấu. Thân chỉ vẽ bốn đường sinh — đủ đọc ra khối tròn.
        K.pillar = (x, z, r, y, h, o) => {
            const b = Math.min(0.07, h * 0.1);
            return K.keep(() => {
                K.skin(x, z, [[r * 1.5, y], [r * 1.5, y + b * 0.6], [r, y + b], [r * 0.9, y + h - b], [r * 1.45, y + h - b * 0.3], [r * 1.45, y + h]], 8);
                for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.6; K.seg(x + Math.cos(a) * r, y + b, z + Math.sin(a) * r, x + Math.cos(a) * r * 0.9, y + h - b, z + Math.sin(a) * r * 0.9); }
                K.fine();
                for (const [q, yy] of [[1.5, y + b * 0.6], [1, y + b], [0.92, y + h - b], [1.45, y + h - b * 0.3]]) K.ell(x, yy, z, r * q, r * q, 8);
            });
        };
        /*  Mặt đứng thứ s (0 +x · 1 +z · 2 −x · 3 −z) cách tâm d: P(w, y, o) là điểm
            lệch w dọc mặt (dương sang trái khi nhìn từ ngoài vào), cao y, nhô ra o. */
        const CS = [1, 0, -1, 0], SN = [0, 1, 0, -1];
        K.on = (cx, cz, s, d) => (w, y, o) => [cx + CS[s] * (d + (o || 0)) - SN[s] * w, y, cz + SN[s] * (d + (o || 0)) + CS[s] * w];
        /*  Ô CỬA trên mặt P, tâm w, từ y cao h, rộng ww: lòng cửa tối, khung nổi, song
            (`mul` = [cột, hàng]), bậu cửa, vòm nếu `arch`. `fill` đổi màu lòng cửa. */
        K.pane = (P, w, y, ww, h, o) => {
            o = o || {};
            const a = ww / 2, yr = o.arch ? y + h - a * (o.arch === true ? 1 : o.arch) : y + h, k = yr - y, e = 0.006;
            const out = [[w - a, y], [w + a, y], [w + a, yr]];
            if (o.arch) for (let i = 1; i < 8; i++) { const t = i / 8 * Math.PI; out.push([w + a * Math.cos(t), yr + (y + h - yr) * Math.sin(t)]); }
            out.push([w - a, yr]);
            return K.keep(() => {
                const f = o.fill === undefined ? FC.dark : o.fill;
                K.fill(f).face(out.map(([q, v]) => P(q, v, e)), P(w, y + k / 2, -1), 0.25);
                K.poly(out.map(([q, v]) => P(q, v, e)), true);
                K.micro();
                const m = Math.min(0.022, ww * 0.12);                        // khung trong, song
                K.poly(out.map(([q, v]) => P(w + (q - w) * (1 - m / a), y + (v - y) * (1 - m / h) + (o.door ? 0 : m * 0.5), e)), true);
                const [mx, my] = o.mul || [2, 2];
                for (let i = 1; i < mx; i++) { const q = w - a + ww * i / mx, t = Math.abs(q - w) / a; K.seg(...P(q, y, e), ...P(q, o.arch ? yr + (y + h - yr) * Math.sqrt(1 - t * t) : y + h, e)); }
                for (let i = 1; i < my; i++) K.seg(...P(w - a, y + k * i / my, e), ...P(w + a, y + k * i / my, e));
                if (!o.door) { K.fine(); K.seg(...P(w - a * 1.25, y - 0.012, 0.02), ...P(w + a * 1.25, y - 0.012, 0.02)); }
            });
        };
        //  Dãy cửa đều trên các mặt của hộp W×D: `floors` tầng, bước ~step.
        K.openings = (cx, cz, W, D, y, h, o) => {
            o = o || {};
            const nf = o.floors || 1, fh = h / nf, st = o.step || 0.3;
            for (const s of o.sides || [0, 1, 2, 3]) {
                const len = (s % 2 ? W : D) - 2 * (o.margin === undefined ? st * 0.3 : o.margin), n = Math.max(1, Math.round(len / st)), P = K.on(cx, cz, s, (s % 2 ? D : W) / 2);
                const ww = o.ww || Math.min(st, len / n) * 0.52, hh = o.hh || fh * 0.56;
                for (let f = 0; f < nf; f++) for (let i = 0; i < n; i++) {
                    if (o.skip && o.skip(s, f, i, n)) continue;
                    K.pane(P, -len / 2 + (i + 0.5) * len / n, y + f * fh + (o.sill === undefined ? fh * 0.24 : o.sill), ww, hh, o);
                }
            }
            return K;
        };
        //  Gờ phào quanh hộp W×D ở cao y: nhô ra o, dày t.
        K.cornice = (cx, cz, W, D, y, o, t) => {
            const a = W / 2 + o, b = D / 2 + o, q = [[cx - a, cz - b], [cx + a, cz - b], [cx + a, cz + b], [cx - a, cz + b]], c = [cx, y, cz];
            for (let i = 0; i < 4; i++) { const [ax, az] = q[i], [bx, bz] = q[(i + 1) % 4]; K.face([[ax, y, az], [bx, y, bz], [bx, y + t, bz], [ax, y + t, az]], c, 0); }
            K.face(q.map(([u, v]) => [u, y + t, v]), c, 0);
            return K.rect(cx - a, cz - b, cx + a, cz + b, y + t).keep(() => K.fine().rect(cx - a, cz - b, cx + a, cz + b, y));
        };
        //  Lan can theo đường gấp khúc pts ([x, y, z] mặt sàn): tay vịn, đố dưới, con tiện, trụ.
        K.rail = (pts, h, step) => K.keep(() => {
            for (let i = 1; i < pts.length; i++) {
                const p = pts[i - 1], q = pts[i], L = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]), n = Math.max(1, Math.round(L / (step || 0.07)));
                const at = (t, dy) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t + dy, p[2] + (q[2] - p[2]) * t];
                K.fine().seg(...at(0, h), ...at(1, h)).seg(...at(0, 0), ...at(0, h * 1.12)).seg(...at(1, 0), ...at(1, h * 1.12));
                K.micro().seg(...at(0, h * 0.16), ...at(1, h * 0.16)).seg(...at(0, h * 0.86), ...at(1, h * 0.86));
                for (let k = 1; k < n; k++) K.seg(...at(k / n, h * 0.16), ...at(k / n, h * 0.86));
            }
        });
        //  Thang ĐẶC chạy theo x: đỉnh (x0, y0) xuống chân (x1, y1), từ z0 tới z1, n bậc.
        K.stairs = (x0, y0, x1, y1, z0, z1, n) => K.keep(() => {
            const dx = (x1 - x0) / n, dy = (y1 - y0) / n, s = Math.sign(dx) || 1, c = [x0 - s * 9, y1 - 9, (z0 + z1) / 2];
            K.foot([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y1);
            for (let i = 0; i < n; i++) {
                const a = x0 + dx * i, b = a + dx, y = y0 + dy * (i + 1), yp = y0 + dy * i;
                K.face([[a, y, z0], [a, y, z1], [a, yp, z1], [a, yp, z0]], c, 0).face([[a, y, z0], [b, y, z0], [b, y, z1], [a, y, z1]], c, 0);
                for (const z of [z0, z1]) K.face([[a, y1, z], [b, y1, z], [b, y, z], [a, y, z]], [a, y, (z0 + z1) / 2], 0);
                K.fine().seg(a, yp, z0, a, yp, z1);
                K.micro().seg(a, y, z0, a, y, z1);
                for (const z of [z0, z1]) K.seg(a, yp, z, a, y, z).seg(a, y, z, b, y, z);
            }
        });
        //  Mặt cong fn(s, t) trên lưới ns×nt; `ls`, `lt` = cứ mấy ô thì một đường nét (0: không).
        K.surf = (fn, ns, nt, ls, lt, ctr) => {
            const G = [];
            for (let i = 0; i <= ns; i++) { G.push([]); for (let j = 0; j <= nt; j++) G[i].push(fn(i / ns, j / nt)); }
            for (let i = 0; i < ns; i++) for (let j = 0; j < nt; j++) K.face([G[i][j], G[i + 1][j], G[i + 1][j + 1], G[i][j + 1]], ctr, 0);
            if (ls) for (let i = 0; i <= ns; i += ls) K.poly(G[i]);
            if (lt) for (let j = 0; j <= nt; j += lt) K.poly(G.map(r => r[j]));
            return K.cast(G.reduce((o, r, i) => { if (i % 3 === 0 || i === ns) for (let j = 0; j <= nt; j += Math.max(1, nt >> 2)) o.push(r[j]); return o; }, []));
        };
        //  Đĩa nằm (mặt nước, sân tròn).
        K.disc = (x, y, z, rx, rz, n) => K.foot(Array.from({ length: n || 24 }, (_, i) => { const a = i / (n || 24) * TAU; return [x + Math.cos(a) * rx, z + Math.sin(a) * rz]; }), y).face(Array.from({ length: n || 24 }, (_, i) => { const a = i / (n || 24) * TAU; return [x + Math.cos(a) * rx, y, z + Math.sin(a) * rz]; }), null, 0).ell(x, y, z, rx, rz, n || 24);
        /*  CHỮ NÉT: mỗi chữ là vài đường gấp khúc trên lưới 4×6 (cặp số xy, dấu cách
            ngắt nét). Dấu tiếng Việt tách ra bằng chuẩn NFD rồi vẽ chồng lên. */
        const GL = { A: '002640 1232', B: '00062635342303 2332312000', C: '3526160501102031', D: '00062635312000', E: '36060030 0323', F: '360600 0323', G: '35261605011020313323',
            H: '0006 3036 0333', I: '1016', K: '0006 360330', L: '060030', M: '0006234640', N: '00063036', O: '100105162635312010', P: '00062635342303', Q: '100105162635312010 1230',
            R: '00062635342303 1330', S: '352616050413233231201001', T: '0646 2620', U: '060110203136', V: '062046', W: '0610233046', X: '0036 0630', Y: '0623 4623 2320', Z: '06360030', '&': '4004152625021020', '-': '0323' };
        const WIDE = 'AMTVWY', MARK = { '\u0300': [[1, 8.2], [2, 7.2]], '\u0301': [[1, 7.2], [2, 8.2]], '\u0302': [[0.6, 6.7], [1.5, 7.6], [2.4, 6.7]], '\u0303': [[0.6, 7.2], [1.2, 7.7], [1.8, 7.2], [2.4, 7.7]],
            '\u0306': [[0.6, 7.6], [1.5, 6.8], [2.4, 7.6]], '\u0309': [[1.2, 8.2], [1.8, 7.8], [1.4, 7.2]], '\u0323': [[1.3, -1.2], [1.8, -1.2]], '\u031b': [[3, 5.4], [3.7, 6.2], [3.6, 6.9]] };
        K.text = (P, str, w0, w1, y0, y1, e) => {
            const S1 = [];
            let x = 0;
            for (const ch of str.replace(/Đ/g, '\u0110').normalize('NFD')) {
                if (ch === ' ') { x += 2.4; continue; }
                if (MARK[ch]) { const l = S1.length ? S1.lx : 0, o = S1.wd ? 0.5 : 0; S1.push(MARK[ch].map(([a, b]) => [l + a + o, b + (S1.hat && ch < '\u0302' ? 0.9 : 0)])); if (ch === '\u0302' || ch === '\u0306') S1.hat = 1; continue; }
                const c = ch === '\u0110' ? 'D' : ch, g = GL[c];
                if (!g) continue;
                S1.lx = x; S1.wd = WIDE.includes(c); S1.hat = 0;
                for (const s of g.split(' ')) S1.push(s.match(/../g).map(q => [x + +q[0], +q[1]]));
                if (ch === '\u0110') S1.push([[x - 0.6, 3], [x + 1.3, 3]]);
                x += c === 'I' ? 2.6 : S1.wd ? 5.1 : 4.3;
            }
            const W = Math.max(1, x - 1.2), k = Math.min((w1 - w0) / W, (y1 - y0) / 6), cx = (w0 + w1) / 2 + W * k / 2, by = (y0 + y1) / 2 - 3 * k;
            for (const s of S1) K.poly(s.map(([a, b]) => P(cx - a * k, by + b * k, e)));   // w tăng về bên TRÁI người xem
            return K;
        };
        //  Bảng hiệu trên mặt P: nền màu, viền kép; có `str` thì viết chữ, bảng dọc thì xếp ô chữ.
        K.sign = (P, w0, w1, y0, y1, bg, o, str) => K.keep(() => {
            const e = o || 0.02, W = w1 - w0, H = y1 - y0, m = Math.min(W, H) * 0.12, q = (a, b) => P(a, b, e);
            K.fill(bg).face([q(w0, y0), q(w1, y0), q(w1, y1), q(w0, y1)], P((w0 + w1) / 2, y0, -1), 0).poly([q(w0, y0), q(w1, y0), q(w1, y1), q(w0, y1)], true);
            if (str) { K.fine().text(P, str, w0 + m * 2, w1 - m * 2, y0 + H * 0.26, y1 - H * 0.26, e + 0.004); return; }
            K.micro().poly([q(w0 + m, y0 + m), q(w1 - m, y0 + m), q(w1 - m, y1 - m), q(w0 + m, y1 - m)], true);
            if (H > W) for (let i = 0, n = Math.max(2, Math.round(H / W / 1.1)); i < n; i++) {      // câu đối: mỗi chữ một ô
                const c = y1 - H * (i + 0.5) / n, a = W * 0.25, w = (w0 + w1) / 2;
                K.seg(...q(w - a, c + a), ...q(w + a, c + a)).seg(...q(w, c + a * 1.3), ...q(w, c - a)).seg(...q(w - a, c), ...q(w + a, c)).seg(...q(w - a * 0.2, c), ...q(w - a, c - a)).seg(...q(w + a * 0.2, c), ...q(w + a, c - a));
            } else for (const t of [0.4, 0.62]) K.seg(...q(w0 + W * 0.18, y0 + H * t), ...q(w1 - W * 0.18, y0 + H * t));
        });
        //  Tảng đá: khối nhiều mặt méo theo `sd`, cạnh gãy là nét.
        K.rock = (x, y, z, r, h, sd) => K.keep(() => {
            const n = 7, j = k => { const q = Math.sin((sd + 1) * 37.7 + k * 91.3) * 9173.31; return q - Math.floor(q); };
            const R = [0, 1, 2].map(l => Array.from({ length: n }, (_, i) => { const a = (i + 0.35 * l + 0.4 * j(i)) / n * TAU, q = r * [1, 0.86, 0.42][l] * (0.78 + 0.4 * j(i + l * 9)); return [x + Math.cos(a) * q, y + h * [0, 0.52, 0.96][l] * (0.85 + 0.25 * j(i + l * 17)), z + Math.sin(a) * q]; }));
            const c = [x, y + h * 0.2, z], T = [x, y + h, z];
            for (let i = 0; i < n; i++) {
                const k = (i + 1) % n;
                for (let l = 0; l < 2; l++) K.face([R[l][i], R[l][k], R[l + 1][k]], c, 0).face([R[l][i], R[l + 1][k], R[l + 1][i]], c, 0);
                K.face([R[2][i], R[2][k], T], c, 0).seg(...R[1][i], ...R[1][k]).seg(...R[2][i], ...R[2][k]).seg(...R[0][i], ...R[1][i]).seg(...R[1][i], ...R[2][i]);
            }
            K.foot(hull2(R[0].map(p => [p[0], p[2]])), y).cast([...R[0], ...R[1], T]);
        });
        //  Đài sen: hai lớp cánh ngửa quanh đĩa bán kính r.
        K.lotus = (x, z, y, r, h) => K.keep(() => {
            K.skin(x, z, [[r * 0.6, y], [r * 0.95, y + h], [0, y + h]], 12);
            for (const [n, k, o] of [[10, 1.15, 0], [10, 1, 0.31]]) for (let i = 0; i < n; i++) {
                const a = i / n * TAU + o, w = Math.PI / n * 1.15, at = (q, e, yy) => [x + Math.cos(q) * r * e, yy, z + Math.sin(q) * r * e];
                const A = at(a - w * 0.55, 0.62, y), B = at(a + w * 0.55, 0.62, y), C = at(a + w * 0.8, k * 0.95, y + h * 0.6), T = at(a, k * 1.12, y + h * 1.12), D = at(a - w * 0.8, k * 0.95, y + h * 0.6);
                K.face([A, B, C, T, D], [x, y + h, z], 0.2).poly([A, D, T, C, B]);
            }
        });
        /*  TƯỢNG TRÒN cao h, mặt quay về +x: áo choàng tiện bầu dục có nếp, hai tay
            chắp, đầu, khăn trùm. `seated`: ngồi kiết già. `halo`: hào quang sau đầu. */
        K.statue = (x, z, y, h, o) => K.keep(() => {
            o = o || {};
            const S1 = o.seated ? [[0.34, 0], [0.36, 0.07], [0.3, 0.17], [0.2, 0.24], [0.2, 0.42], [0.24, 0.56], [0.2, 0.64], [0.08, 0.69]]
                : [[0.135, 0], [0.14, 0.03], [0.118, 0.16], [0.104, 0.36], [0.11, 0.54], [0.13, 0.66], [0.12, 0.74], [0.07, 0.79], [0.045, 0.82]];
            const hy = o.seated ? 0.67 : 0.8, hr = o.seated ? 0.115 : 0.062, ht = o.seated ? 0.33 : 0.2;
            const body = S1.map(([r, q]) => [r * h, y + q * h]);
            K.turn(x, z, body, 14, { sx: o.seated ? 0.82 : 0.78, rings: [0], ribs: 0 });
            K.turn(x, z, [[hr * 0.6, hy], [hr, hy + ht * 0.3], [hr * 0.98, hy + ht * 0.6], [hr * 0.55, hy + ht * 0.88], [0, hy + ht]].map(([r, q]) => [r * h, y + q * h]), 10, { rings: [1], ribs: 4, a0: 0.78 });
            //  Viền ngoài nhìn từ trước và từ bên.
            for (const a of [0, 1, 2, 3]) { const c = Math.cos(a * Math.PI / 2) * 0.8, s = Math.sin(a * Math.PI / 2); K.poly(body.map(([r, q]) => [x + c * r, q, z + s * r])); }
            K.fine();
            const ch = (o.seated ? 0.47 : 0.6) * h, rr = (o.seated ? 0.2 : 0.11) * h;           // hai tay áo chụm trước ngực
            for (const s of [-1, 1]) K.poly([[x + rr * 0.2, y + ch + h * 0.06, z + s * rr], [x + rr * 0.75, y + ch - h * 0.05, z + s * rr * 0.75], [x + rr * 0.95, y + ch + h * 0.01, z]]);
            if (!o.seated) for (const s of [-1, 1]) K.curve(t => [x - hr * h * 0.2 + 0.02 * h, y + h * (0.97 - 0.32 * t), z + s * h * (hr * 0.9 + 0.055 * t)], 5);   // khăn trùm
            K.micro();
            const n = body.length - 1;
            for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + 0.13; K.poly(body.slice(0, n - 1).map(([r, q], j) => { const b = a + 0.08 * Math.sin(j * 1.4 + i); return [x + Math.cos(b) * r * 0.79, q, z + Math.sin(b) * r * 1.01]; })); }
            if (o.halo) { K.fine().col(AC.warm); for (const q of [1, 0.86]) K.curve(t => { const a = t * TAU; return [x - hr * h, y + (hy + ht * 0.5) * h + Math.sin(a) * o.halo * h * q, z + Math.cos(a) * o.halo * h * q]; }, 24); }
        });
        //  Chậu tròn có cây uốn tán (kiểng).
        K.bonsai = (x, y, z, r, h) => K.keep(() => {
            K.col(AC.trunk).fill(FC.tile).turn(x, z, [[r * 0.7, y], [r, y + h * 0.3], [r * 1.08, y + h * 0.34], [0, y + h * 0.34]], 10, { rings: [0, 2] });
            K.col(AC.trunk).seg(x, y + h * 0.34, z, x + r * 0.2, y + h * 0.55, z).seg(x + r * 0.2, y + h * 0.55, z, x, y + h * 0.8, z);
            K.col(AC.leaf);
            for (const [q, k, d] of [[0.5, 0.95, 0.35], [0.7, 0.72, -0.25], [0.88, 0.48, 0.08]]) K.turn(x + r * d, z, [[r * k * 0.6, y + h * (q - 0.05)], [r * k, y + h * q], [r * k * 0.6, y + h * (q + 0.07)], [0, y + h * (q + 0.1)]], 8, { rings: [1] });
        });
        //  Ô cửa GÔ-TÍCH: hai cung bán kính bằng bề rộng gặp nhau ở đỉnh nhọn.
        K.lancet = (P, w, y, ww, h, o) => {
            o = o || {};
            const a = ww / 2, e = o.e || 0.006, sh = Math.min(h * 0.6, ww * 0.95), yr = y + h - sh, out = [[-a, y], [a, y]];
            for (let i = 0; i <= 5; i++) { const t = i / 5 * Math.PI / 3; out.push([-a + ww * Math.cos(t), yr + sh * Math.sin(t) / 0.866]); }
            for (let i = 4; i >= 0; i--) { const t = i / 5 * Math.PI / 3; out.push([a - ww * Math.cos(t), yr + sh * Math.sin(t) / 0.866]); }
            return K.keep(() => {
                K.fill(o.fill === undefined ? FC.dark : o.fill).face(out.map(([q, v]) => P(w + q, v, e)), P(w, y + h / 2, -1), 0.2).poly(out.map(([q, v]) => P(w + q, v, e)), true);
                if (o.trim) K.fine().poly(out.slice(1).concat([out[0]]).map(([q, v]) => P(w + q * (1 + o.trim), v > yr ? yr + (v - yr) * (1 + o.trim) : v, e + 0.012)));
                K.micro();
                for (let i = 1, n = o.mul || 2; i < n; i++) { const q = -a + ww * i / n, c = Math.acos((Math.abs(q) + a) / ww); K.seg(...P(w + q, y, e), ...P(w + q, yr + sh * Math.sin(c) / 0.866, e)); }
                for (let i = 1, n = o.rows || 3; i <= n; i++) K.seg(...P(w - a, y + (yr - y) * i / n, e), ...P(w + a, y + (yr - y) * i / n, e));
            });
        };
        //  Lưới cửa sổ rẻ nét cho nhà cao tầng: mỗi ô một mặt kính và một khung.
        K.grid = (P, w0, w1, y0, y1, nc, nf, o) => K.keep(() => {
            o = o || {};
            const cw = (w1 - w0) / nc, fh = (y1 - y0) / nf, mw = o.mw || 0.18, mh = o.mh || 0.24;
            for (let f = 0; f < nf; f++) for (let c = 0; c < nc; c++) {
                const a = w0 + cw * (c + mw), b = w0 + cw * (c + 1 - mw), d = y0 + fh * (f + mh), u = y0 + fh * (f + 1 - mh * 0.7), q = [P(a, d, 0.006), P(b, d, 0.006), P(b, u, 0.006), P(a, u, 0.006)];
                K.fill(o.lit && (c * 7 + f * 13 + c * f) % o.lit === 0 ? FC.warm : o.fill === undefined ? FC.glass : o.fill).face(q, P((a + b) / 2, d, -1), 0);
                (f + c) % 2 ? K.micro() : K.fine();
                K.poly(q, true);
            }
        });
        /*  ỐNG THUÔN theo đường fn(t) → [x, y, z, bán kính ngang, bán kính đứng]: thân
            thú, chân chèo, sóng cuộn. `side` cố định phương ngang khi ống dựng đứng. */
        K.tube = (fn, ns, nr, o) => {
            o = o || {};
            const G = [], C = [];
            for (let i = 0; i <= ns; i++) {
                const t = i / ns, p = fn(t), a = fn(Math.max(0, t - 0.01)), b = fn(Math.min(1, t + 0.01));
                let T = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const l = Math.hypot(...T) || 1; T = T.map(v => v / l);
                let s = o.side || [-T[2], 0, T[0]]; const m = Math.hypot(...s) || 1; s = s.map(v => v / m);
                const u = [s[1] * T[2] - s[2] * T[1], s[2] * T[0] - s[0] * T[2], s[0] * T[1] - s[1] * T[0]];
                C.push([p[0], p[1], p[2]]);
                G.push(Array.from({ length: nr }, (_, k) => { const q = k / nr * TAU, c = Math.cos(q) * p[3], d = Math.sin(q) * (p[4] === undefined ? p[3] : p[4]); return [0, 1, 2].map(j => p[j] + s[j] * c + u[j] * d); }));
            }
            for (let i = 0; i < ns; i++) {
                const m = [0, 1, 2].map(j => (C[i][j] + C[i + 1][j]) / 2);
                for (let k = 0; k < nr; k++) K.face([G[i][k], G[i + 1][k], G[i + 1][(k + 1) % nr], G[i][(k + 1) % nr]], m, 0);
                K.cast(G[i].concat(G[i + 1]));
            }
            K.face(G[ns], C[ns - 1], 0).face(G[0], C[1], 0);
            if (o.lr !== 0) for (let i = 0; i <= ns; i += o.lr || 2) K.poly(G[i], true);
            if (o.ll) for (let k = 0; k < nr; k += o.ll) K.poly(G.map(r => r[k]));
            return K;
        };
        //  Khối ĐÙN từ đa giác lồi q = [[x, z]…]: mặt bên, mặt trên, cạnh.
        K.extrude = (q, y, h, noTop) => {
            const n = q.length, c = [q.reduce((s, p) => s + p[0], 0) / n, y + h / 2, q.reduce((s, p) => s + p[1], 0) / n];
            for (let i = 0; i < n; i++) { const a = q[i], b = q[(i + 1) % n]; K.face([[a[0], y, a[1]], [b[0], y, b[1]], [b[0], y + h, b[1]], [a[0], y + h, a[1]]], c).seg(a[0], y, a[1], a[0], y + h, a[1]); }
            if (!noTop) K.face(q.map(p => [p[0], y + h, p[1]]), c, 0);
            K.foot(q, y);
            return K.poly(q.map(p => [p[0], y, p[1]]), true).poly(q.map(p => [p[0], y + h, p[1]]), true).cast(q.map(p => [p[0], y, p[1]]).concat(q.map(p => [p[0], y + h, p[1]])));
        };
        /*  THÂN TÀU từ các sườn st = [[u, nửa rộng, cao mạn, đáy]…] đuôi → mũi. Mạn
            loe, sàn boong, nẹp mạn. `o.deck` màu boong, `o.k` độ thu ở đáy. */
        K.hull = (st, o) => K.keep(() => {
            o = o || {};
            const q = o.k || 0.62, U = (s, e) => [s[0], s[2], e * s[1]], D = (s, e) => [s[0] - (s[1] < 0.02 ? (o.rake || 0.12) : 0), s[3], e * s[1] * q];
            for (let i = 1; i < st.length; i++) for (const e of [-1, 1]) {
                const a = st[i - 1], b = st[i], m = [(a[0] + b[0]) / 2, (a[3] + b[3]) / 2, 0];
                K.face([D(a, e), D(b, e), U(b, e), U(a, e)], m, 0.2).seg(...U(a, e), ...U(b, e));
                K.keep(() => { K.fine(); const f = 0.72, M = s => { const u = U(s, e), d = D(s, e); return [0, 1, 2].map(k => d[k] + (u[k] - d[k]) * f); }; K.seg(...M(a), ...M(b)); });
            }
            const s0 = st[0], s1 = st[st.length - 1];
            K.face([D(s0, -1), D(s0, 1), U(s0, 1), U(s0, -1)], [s0[0] + 1, s0[2], 0], 0.2).seg(...U(s0, -1), ...U(s0, 1)).seg(...D(s1, 1), ...U(s1, 1));
            K.cast(st.flatMap(s => [U(s, -1), U(s, 1)]));
            K.fill(o.deck === undefined ? FC.wood : o.deck);
            for (let i = 1; i < st.length; i++) { const a = st[i - 1], b = st[i], d = o.inset || 0.02; K.face([[a[0], a[2] - d, -a[1] * 0.94], [b[0], b[2] - d, -b[1] * 0.94], [b[0], b[2] - d, b[1] * 0.94], [a[0], a[2] - d, a[1] * 0.94]], null, 0); }
        });
        //  Người đứng: áo, đầu, nón lá.
        K.person = (x, y, z, h, col) => K.keep(() => {
            K.fine().col(col || AC.blue).skin(x, z, [[h * 0.09, y], [h * 0.13, y + h * 0.6], [h * 0.05, y + h * 0.78], [0, y + h * 0.8]], 6).seg(x, y, z, x, y + h * 0.8, z);
            K.col(AC.warm).skin(x, z, [[h * 0.06, y + h * 0.78], [h * 0.06, y + h * 0.9], [0, y + h * 0.95]], 6).turn(x, z, [[h * 0.17, y + h * 0.88], [0, y + h * 1.02]], 7, { rings: [0] });
        });
        //  Dù bãi biển tám múi và ghế nằm.
        K.parasol = (x, y, z, r, h, hex) => K.keep(() => {
            K.fine().col(AC.trunk).skin(x, z, [[0.016, y], [0.016, y + h]], 4).seg(x, y, z, x, y + h, z).col(AC.detail);
            const E = i => { const a = i / 8 * TAU; return [x + Math.cos(a) * r, y + h, z + Math.sin(a) * r]; }, T = [x, y + h + r * 0.42, z];
            for (let i = 0; i < 8; i++) K.fill(i % 2 ? FC.marble : hex).face([E(i), E(i + 1), T], [x, y, z], 0).seg(...E(i), ...E(i + 1)).seg(...E(i), ...T);
            K.cast(Array.from({ length: 8 }, (_, i) => E(i)).concat([T]));
        });
        K.lounger = (x, y, z) => K.keep(() => {
            K.fine().col(AC.detail).fill(FC.marble).plate([[x - 0.06, y + 0.06, z - 0.06], [x + 0.18, y + 0.06, z - 0.06], [x + 0.18, y + 0.06, z + 0.06], [x - 0.06, y + 0.06, z + 0.06]]).plate([[x - 0.06, y + 0.06, z - 0.06], [x - 0.15, y + 0.15, z - 0.06], [x - 0.15, y + 0.15, z + 0.06], [x - 0.06, y + 0.06, z + 0.06]]);
        });
        //  Mái lá/tranh dốc: bốn tấm dày, diềm tua, nếp lá.
        K.thatch = (x, z, w, d, y, h, o, rw, rd) => K.keep(() => {
            const a = w / 2 + o, b = d / 2 + o, C = [[-1, -1], [1, -1], [1, 1], [-1, 1]], B = ([p, q]) => [x + p * a, y, z + q * b], T = ([p, q]) => [x + p * (rw || 0) / 2, y + h, z + q * (rd || 0) / 2], M = (p, f) => { const u = B(p), v = T(p), k = f - 0.1 * Math.sin(f * Math.PI); return [u[0] + (v[0] - u[0]) * f, y + h * k, u[2] + (v[2] - u[2]) * f]; };
            K.col(AC.trunk).fill(FC.thatch).cast(C.map(B).concat(C.map(T)));
            for (let i = 0; i < 4; i++) {
                const p = C[i], q = C[(i + 1) % 4], mx = (A, D, t) => [0, 1, 2].map(k => A[k] + (D[k] - A[k]) * t);
                for (let j = 0; j < 4; j++) { K.face([M(p, j / 4), M(q, j / 4), M(q, (j + 1) / 4), M(p, (j + 1) / 4)], [x, y - 1, z], 0.18).seg(...M(p, j / 4), ...M(p, (j + 1) / 4)); if (j) K.keep(() => K.fine().col(AC.trunk, 0.7).seg(...M(p, j / 4), ...M(q, j / 4))); }
                K.seg(...B(p), ...B(q)).seg(...T(p), ...T(q));
                K.keep(() => { K.micro().col(AC.trunk, 0.75); const n = 22; for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, e = mx(B(p), B(q), t); K.seg(e[0], e[1] - 0.05 - 0.02 * (k % 3), e[2], ...mx(M(p, 0.3 + 0.2 * (k % 4)), M(q, 0.3 + 0.2 * (k % 4)), t)); } });
                K.keep(() => K.fill(0x6e5a38).face([B(p), B(q), [B(q)[0], y - 0.06, B(q)[2]], [B(p)[0], y - 0.06, B(p)[2]]], [x, y, z], 0));
            }
        });
        //  Rồng uốn trên nóc mái: thân lượn, vây lưng, đầu ngẩng. Chạy theo hướng (dx, dz).
        K.dragon = (x, y, z, dx, dz, len, amp) => K.keep(() => {
            const P = t => [x + dx * len * t, y + amp * (0.6 * t + Math.sin(t * Math.PI * 2.6) * 0.75 + 0.75), z + dz * len * t];
            K.curve(P, 16); K.fine().curve(t => { const p = P(t); return [p[0], p[1] - amp * 0.45 * (0.4 + 0.6 * t), p[2]]; }, 16);
            K.micro(); for (let i = 1; i < 14; i++) { const p = P(i / 14), q = P(i / 14 + 0.03); K.seg(...p, q[0], q[1] + amp * 0.45, q[2]); }
            const h = P(1);
            K.fine().poly([h, [h[0] + dx * amp * 1.4, h[1] + amp * 0.5, h[2] + dz * amp * 1.4], [h[0] + dx * amp * 1.2, h[1] - amp * 0.3, h[2] + dz * amp * 1.2], [h[0], h[1] - amp * 0.5, h[2]]]);
            K.seg(...h, h[0] - dx * amp, h[1] + amp * 1.2, h[2] - dz * amp);
        });
    }

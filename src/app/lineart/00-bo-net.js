    /* ── 5c bis · CÔNG TRÌNH LINE-ART ──────────────────────────────────────
       Vẽ bằng NÉT, không đổ khối: nền đã là hàng trăm nghìn khối đặc, thêm khối
       đặc nữa thì công trình chìm nghỉm; nét sáng mảnh nổi hẳn lên và giữ đúng
       tinh thần bản vẽ.

       MỖI LỚP MỘT BỘ CÔNG TRÌNH, bật tắt cùng ghim của lớp đó:
         · Du lịch   — công viên VinWonders, Aquatopia Hòn Thơm, Grand World, Safari,
                       Cầu Hôn, cụm APEC, nhà tù, vườn quốc gia, Suối Tranh, Tiên Sơn
                       Đỉnh, bảo tàng, Dinh Cậu & hải đăng Dương Đông, Thiền viện Hộ
                       Quốc, chợ đêm Dinh Cậu, nhà thùng nước mắm, vườn tiêu, sân golf
                       27 hố, 4 cụm nghỉ dưỡng, 3 làng chài, thuyền, chim;
         · Giao thông — sân bay (nhà ga, đài kiểm soát, máy bay đỗ & bay), 5 cảng,
                       phà chạy ĐÚNG 4 tuyến trong dữ liệu, cáp treo Hòn Thơm, hải
                       đăng An Thới & Hòn Dăm;
         · Hạ tầng    — đập & trạm bơm Dương Đông, 2 nhà máy nước, 2 hồ quy hoạch,
                       2 nhà máy rác. Hạng mục quy hoạch vẽ NÉT ĐỨT, như viền thẻ ghim.

       HAI MỨC CHI TIẾT. Nét "thô" là khung chính — luôn hiện. Nét "mịn" là lan can,
       cửa kính, giằng chéo, ván cầu… — chỉ hiện khi phóng ≥ FINE_AT lần khung toàn
       đảo; xa hơn thế mỗi nét chưa tới nửa điểm ảnh, vẽ ra chỉ thành lớp nhiễu.

       GỘP NÉT TĨNH. Bản trước mỗi công trình là một LineSegments riêng, ~20 lượt
       vẽ cho 9 công trình. Nay mọi nét tĩnh của một lớp nằm trong 2 hình học
       (thô/mịn), 16 byte mỗi đỉnh (vị trí Float32 + màu RGBA 8 bit), dùng chung
       MỘT vật liệu. Phần chuyển động là vài "bể nét" ghi đè tại chỗ mỗi khung —
       không cấp phát gì trong vòng vẽ.

       CỠ. Công trình hạ tầng (sân bay, cảng, nhà máy) gần đúng tỉ lệ thật vì nằm
       sát đường băng, đường bộ vốn vẽ đúng tỉ lệ; biểu tượng du lịch phóng to cỡ
       ký hiệu bản đồ để còn đọc được. */
    const FINE_AT = 2.2;
    const AC = {
        line: 0xf6eddb, detail: 0xfff9ee, roof: 0xf2c6ad, glass: 0xd8ecf3, water: 0xc4e4f1,
        warm: 0xffc97e, crane: 0xf2bd45, leaf: 0xd6e8bf, trunk: 0xe8d7b6, red: 0xff7765,
        green: 0x8be39a, wake: 0xeef8fc, star: 0xffb08a, blue: 0x6fb1e8
    };
    //  Mọi nét line-art dùng chung một vật liệu: màu & độ đục đọc thẳng từ đỉnh.
    const artMat = new THREE.LineBasicNodeMaterial({ transparent: true });
    artMat.fragmentNode = TSL.attribute('rgba', 'vec4');

    /*  BỘ NÉT TĨNH. Khung toạ độ cục bộ (gốc, góc quay quanh trục đứng, tỉ lệ)
        để mỗi công trình được vẽ trong hệ của chính nó: +x là hướng "mặt tiền"
        (thường quay ra biển hoặc dọc đường băng), +z vuông góc, +y lên. */
    function lineKit() {
        const buf = [{ p: [], c: [] }, { p: [], c: [] }];
        let L = 0, cr = 246, cg = 237, cb = 219, ca = 255, dash = 0;
        let ox = 0, oy = 0, oz = 0, cs = 1, sn = 0, k = 1, kv = 1;
        const put = (x0, y0, z0, x1, y1, z1) => {
            const b = buf[L];
            b.p.push(x0, y0, z0, x1, y1, z1);
            b.c.push(cr, cg, cb, ca, cr, cg, cb, ca);
        };
        const K = {
            buf,
            //  Hướng +x ("mặt tiền") của khung đặt ĐẦU TIÊN kể từ khi được gán null —
            //  máy quay cận cảnh đứng về phía đó (xem spot trong danh-sach.js).
            first: null,
            frame(x, y, z, yaw, s, sv) {
                ox = x; oy = y; oz = z; cs = Math.cos(yaw || 0); sn = Math.sin(yaw || 0);
                k = s || 1; kv = sv || k;
                if (K.first === null && (x || z)) K.first = yaw || 0;
                return K;
            },
            //  Từ hệ cục bộ ra thế giới — để các bể nét động dùng chung khung.
            wx: (x, z) => ox + (x * cs - z * sn) * k,
            wz: (x, z) => oz + (x * sn + z * cs) * k,
            wy: y => oy + y * kv,
            coarse() { L = 0; return K; },
            fine() { L = 1; return K; },
            col(hex, a) {
                cr = (hex >> 16) & 255; cg = (hex >> 8) & 255; cb = hex & 255;
                ca = Math.round((a === undefined ? 1 : a) * 255); return K;
            },
            //  Nét đứt cho hạng mục quy hoạch: `len` là độ dài một vạch (đơn vị thế giới).
            dashed(len) { dash = len || 0; return K; },
            seg(x0, y0, z0, x1, y1, z1) {
                const ax = K.wx(x0, z0), ay = K.wy(y0), az = K.wz(x0, z0);
                const bx = K.wx(x1, z1), by = K.wy(y1), bz = K.wz(x1, z1);
                if (!dash) { put(ax, ay, az, bx, by, bz); return K; }
                const dx = bx - ax, dy = by - ay, dz = bz - az, len = Math.hypot(dx, dy, dz);
                if (len < 1e-6) return K;
                for (let s = 0; s < len; s += dash * 1.8) {
                    const f0 = s / len, f1 = Math.min(len, s + dash) / len;
                    put(ax + dx * f0, ay + dy * f0, az + dz * f0, ax + dx * f1, ay + dy * f1, az + dz * f1);
                }
                return K;
            },
            poly(pts, closed) {
                for (let i = 1; i < pts.length; i++) K.seg(...pts[i - 1], ...pts[i]);
                if (closed && pts.length > 2) K.seg(...pts[pts.length - 1], ...pts[0]);
                return K;
            },
            rect(x0, z0, x1, z1, y) { return K.poly([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], true); },
            //  Hộp dây: tâm đáy (x, z), rộng w theo x, sâu d theo z, từ y0 cao h.
            box(x, z, w, d, y0, h) {
                const a = w / 2, b = d / 2, y1 = y0 + h;
                K.rect(x - a, z - b, x + a, z + b, y0).rect(x - a, z - b, x + a, z + b, y1);
                for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]])
                    K.seg(x + sx * a, y0, z + sz * b, x + sx * a, y1, z + sz * b);
                return K;
            },
            //  Mái hai mái, nóc chạy theo trục x, mái chìa ra `o`.
            gable(x, z, w, d, y, h, o) {
                o = o === undefined ? 0.12 : o;
                const a = w / 2 + o, b = d / 2 + o;
                K.seg(x - a, y + h, z, x + a, y + h, z);
                for (const sx of [-1, 1])
                    K.seg(x + sx * a, y, z - b, x + sx * a, y + h, z).seg(x + sx * a, y + h, z, x + sx * a, y, z + b);
                return K.seg(x - a, y, z - b, x + a, y, z - b).seg(x - a, y, z + b, x + a, y, z + b);
            },
            //  Mái bốn mái (mái chảy nhiệt đới).
            hip(x, z, w, d, y, h, o) {
                o = o === undefined ? 0.12 : o;
                const a = w / 2 + o, b = d / 2 + o, r = Math.max(0, a - b);
                K.rect(x - a, z - b, x + a, z + b, y).seg(x - r, y + h, z, x + r, y + h, z);
                for (const sx of [-1, 1]) for (const sz of [-1, 1]) K.seg(x + sx * a, y, z + sz * b, x + sx * r, y + h, z);
                return K;
            },
            pyramid(x, z, w, d, y, h, o) {
                o = o === undefined ? 0.1 : o;
                const a = w / 2 + o, b = d / 2 + o;
                K.rect(x - a, z - b, x + a, z + b, y);
                for (const sx of [-1, 1]) for (const sz of [-1, 1]) K.seg(x + sx * a, y, z + sz * b, x, y + h, z);
                return K;
            },
            //  Mái cong đầu đao kiểu đình Việt: bốn góc diềm vểnh lên `lift`.
            curvedRoof(x, z, w, d, y, h, lift) {
                const a = w / 2, b = d / 2, r = Math.max(0, a - b) * 0.8, up = t => lift * Math.pow(2 * t - 1, 4);
                for (const sz of [-1, 1]) K.curve(t => [x - a + w * t, y + up(t), z + sz * b], 12);
                for (const sx of [-1, 1]) K.curve(t => [x + sx * a, y + up(t), z - b + d * t], 8);
                for (const sx of [-1, 1]) for (const sz of [-1, 1])
                    K.curve(t => [x + sx * (a + (r - a) * t), y + lift + (h - lift) * Math.sin(t * Math.PI / 2), z + sz * b * (1 - t)], 6);
                K.seg(x - r, y + h, z, x + r, y + h, z);
                for (const sx of [-1, 1]) K.seg(x + sx * r, y + h, z, x + sx * (r + 0.25), y + h + 0.18, z);   // đầu kìm
                return K;
            },
            //  Elip / cung nằm ngang.
            ell(x, y, z, rx, rz, n, a0, a1) {
                n = n || 24; a0 = a0 || 0; a1 = a1 === undefined ? Math.PI * 2 : a1;
                return K.curve(t => { const a = a0 + (a1 - a0) * t; return [x + Math.cos(a) * rx, y, z + Math.sin(a) * rz]; }, n);
            },
            //  Vòng đứng trong mặt phẳng x–y (tại độ sâu z).
            vring(x, y, z, r, n, a0, a1) {
                n = n || 24; a0 = a0 || 0; a1 = a1 === undefined ? Math.PI * 2 : a1;
                return K.curve(t => { const a = a0 + (a1 - a0) * t; return [x + Math.cos(a) * r, y + Math.sin(a) * r, z]; }, n);
            },
            cyl(x, z, r, y0, h, n, nv) {
                n = n || 16; nv = nv === undefined ? 4 : nv;
                K.ell(x, y0, z, r, r, n).ell(x, y0 + h, z, r, r, n);
                for (let i = 0; i < nv; i++) {
                    const a = i / nv * Math.PI * 2 + Math.PI / 4;
                    K.seg(x + Math.cos(a) * r, y0, z + Math.sin(a) * r, x + Math.cos(a) * r, y0 + h, z + Math.sin(a) * r);
                }
                return K;
            },
            //  Mặt đất (nóc khối) tại điểm cục bộ, tính tương đối với gốc khung.
            gy(x, z) { return (groundY(K.wx(x, z) + CX, K.wz(x, z) + CZ) - oy) / kv; },
            //  Đường cong BÁM ĐỊA HÌNH: fn(t) → [x, z], y = mặt đất + lift. Lấy mẫu dày
            //  để nét không cắt ngang các bậc khối.
            drape(fn, n, lift) { return K.curve(t => { const p = fn(t); return [p[0], K.gy(p[0], p[1]) + (lift || 0.08), p[1]]; }, n); },
            curve(fn, n) {
                let p = fn(0);
                for (let i = 1; i <= n; i++) { const q = fn(i / n); K.seg(p[0], p[1], p[2], q[0], q[1], q[2]); p = q; }
                return K;
            },
            //  Vạch tầng quanh thân nhà.
            floors(x, z, w, d, y0, h, n) {
                for (let i = 1; i < n; i++) K.rect(x - w / 2, z - d / 2, x + w / 2, z + d / 2, y0 + h * i / n);
                return K;
            },
            //  Song cửa đứng trên hai mặt vuông góc với z (mặt dài nằm theo x).
            mullions(x, z, w, d, y0, h, step, sides) {
                const a = w / 2, b = d / 2;
                for (let u = -a + step; u < a - 1e-6; u += step)
                    for (const sz of sides || [-1, 1]) K.seg(x + u, y0, z + sz * b, x + u, y0 + h, z + sz * b);
                return K;
            },
            //  Cây dừa: thân cong 3 đốt + 6 tàu lá rủ.
            palm(x, y, z, h, lean, rot) {
                const lx = Math.cos(rot) * lean * h, lz = Math.sin(rot) * lean * h;
                let px = x, py = y, pz = z;
                K.col(AC.trunk);
                for (let i = 1; i <= 3; i++) {
                    const t = i / 3, qx = x + lx * t * t, qy = y + h * t, qz = z + lz * t * t;
                    K.seg(px, py, pz, qx, qy, qz); px = qx; py = qy; pz = qz;
                }
                K.col(AC.leaf);
                for (let i = 0; i < 6; i++) {
                    const a = i / 6 * Math.PI * 2 + rot, r = h * 0.42;
                    const mx = px + Math.cos(a) * r * 0.55, mz = pz + Math.sin(a) * r * 0.55, my = py + h * 0.08;
                    K.seg(px, py, pz, mx, my, mz).seg(mx, my, mz, px + Math.cos(a) * r, py - h * 0.22, pz + Math.sin(a) * r);
                }
                return K;
            },
            //  Cây tán tròn: thân + tán là hai vòng (nằm, đứng).
            tree(x, y, z, h, r) {
                K.col(AC.trunk).seg(x, y, z, x, y + h * 0.5, z);
                K.col(AC.leaf).ell(x, y + h * 0.7, z, r, r, 10);
                return K.curve(t => { const a = t * Math.PI * 2; return [x + Math.cos(a) * r, y + h * 0.7 + Math.sin(a) * h * 0.3, z]; }, 10);
            },
            //  Đóng dấu một hình mẫu dạng mảng 6 số (u0,y0,q0,u1,y1,q1) theo hướng
            //  (hx, hz) và tỉ lệ s — dùng cho máy bay đỗ, thuyền neo.
            stamp(shape, x, y, z, hx, hz, s, from, to) {
                const a = (from || 0) * 6, b = to === undefined ? shape.length : to * 6;
                for (let i = a; i < b; i += 6) {
                    const u0 = shape[i] * s, y0 = shape[i + 1] * s, q0 = shape[i + 2] * s;
                    const u1 = shape[i + 3] * s, y1 = shape[i + 4] * s, q1 = shape[i + 5] * s;
                    K.seg(x + hx * u0 - hz * q0, y + y0, z + hz * u0 + hx * q0, x + hx * u1 - hz * q1, y + y1, z + hz * u1 + hx * q1);
                }
                return K;
            }
        };
        return K;
    }

    //  Bể nét động: vị trí ghi đè mỗi khung, màu cố định theo từng nét.
    function linePool(nSeg, colorOf) {
        const pos = new Float32Array(nSeg * 6), col = new Uint8Array(nSeg * 8);
        for (let i = 0; i < nSeg; i++) { const c = colorOf(i); col.set(c, i * 8); col.set(c, i * 8 + 4); }
        const g = new THREE.BufferGeometry();
        const pa = new THREE.BufferAttribute(pos, 3);
        pa.setUsage(THREE.DynamicDrawUsage);
        g.setAttribute('position', pa);
        g.setAttribute('rgba', new THREE.BufferAttribute(col, 4, true));
        const mesh = new THREE.LineSegments(g, artMat);
        mesh.frustumCulled = false;
        S.geoBytes += pos.byteLength + col.byteLength;
        return { mesh, arr: pos, col, n: nSeg };
    }
    const rgba = (hex, a) => [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255, Math.round((a === undefined ? 1 : a) * 255)];

    /*  BÚT CỦA BỂ NÉT: ghi nét theo khung của một vật đang chạy — u dọc mũi,
        q sang mạn phải, y lên. Một đối tượng dùng lại mãi, không tạo mảng mới. */
    const pen = {
        a: null, o: 0, x: 0, y: 0, z: 0, hx: 1, hz: 0, s: 1,
        at(arr, o) { this.a = arr; this.o = o; return this; },
        frame(x, y, z, hx, hz, s) { this.x = x; this.y = y; this.z = z; this.hx = hx; this.hz = hz; this.s = s; return this; },
        seg(u0, y0, q0, u1, y1, q1) {
            const a = this.a, o = this.o, s = this.s, hx = this.hx, hz = this.hz;
            a[o] = this.x + (hx * u0 - hz * q0) * s; a[o + 1] = this.y + y0 * s; a[o + 2] = this.z + (hz * u0 + hx * q0) * s;
            a[o + 3] = this.x + (hx * u1 - hz * q1) * s; a[o + 4] = this.y + y1 * s; a[o + 5] = this.z + (hz * u1 + hx * q1) * s;
            this.o = o + 6;
        },
        //  Cả hình mẫu trong MỘT vòng lặp: gọi seg() cho từng nét thì mỗi lời gọi
        //  phải đóng hộp 6 số thực khi mã chưa được JIT tối ưu — đo được ~2,5 MB
        //  rác/giây chỉ riêng 34 con thuyền.
        shape(sh) {
            const a = this.a, s = this.s, hx = this.hx, hz = this.hz, x = this.x, y = this.y, z = this.z;
            let o = this.o;
            for (let i = 0; i < sh.length; i += 3, o += 3) {
                const u = sh[i], q = sh[i + 2];
                a[o] = x + (hx * u - hz * q) * s; a[o + 1] = y + sh[i + 1] * s; a[o + 2] = z + (hz * u + hx * q) * s;
            }
            this.o = o;
        },
        //  Nét thừa của một ô: dồn xuống sâu dưới đáy biển, không bao giờ lộ ra.
        hide(end) { const a = this.a; for (let o = this.o; o < end; o += 3) { a[o] = 0; a[o + 1] = -500; a[o + 2] = 0; } this.o = end; }
    };


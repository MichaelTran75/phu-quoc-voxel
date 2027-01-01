    /* ── 5c bis · CÔNG TRÌNH LINE-ART ──────────────────────────────────────
       Vẽ bằng NÉT SÁNG TRÊN KHỐI TRẦM. Bản đầu chỉ có nét: nhìn xuyên qua tường,
       mặt sau, sàn, cột trong nhà chồng hết lên nhau nên không ra khối nhà. Nay
       mỗi khối có thêm MẶT ĐẶC tông trầm nằm dưới nét, và bốn thứ làm nên bản vẽ
       kiến trúc:
         · khuất nét: mặt đặc ghi độ sâu, nét ở mặt sau tự mất;
         · cỡ bút: khung nhà đậm, chi tiết mảnh, ngói / song cửa mảnh nhất;
         · sáng tối theo ĐÚNG hướng nắng của bản đồ (SUN), chân tường tối hơn;
         · bóng đổ xuống nóc khối, cắt theo từng ô nên bậc địa hình cũng nhận bóng.

       MỖI LỚP MỘT BỘ CÔNG TRÌNH, bật tắt cùng ghim của lớp đó:
         · Du lịch   — công viên VinWonders, Aquatopia Hòn Thơm, Grand World, Safari,
                       Cầu Hôn, cụm APEC, nhà tù, vườn quốc gia, Suối Tranh, Tiên Sơn
                       Đỉnh, bảo tàng, Dinh Cậu & hải đăng Dương Đông, Thiền viện Hộ
                       Quốc, chợ đêm Dinh Cậu, nhà thùng nước mắm, vườn tiêu, sân golf
                       27 hố, chùa Sùng Hưng, thánh thất Cao Đài Dương Đông, đền Nguyễn
                       Trung Trực, Thị trấn Hoàng Hôn (tháp đồng hồ, sân khấu Nụ hôn
                       của biển), JW Marriott Bãi Khem, 4 cụm nghỉ dưỡng, 3 làng chài,
                       quảng trường Hồ Chí Minh, đền vua Gia Long, chợ Dương Đông,
                       tháp Mắt Đại Bàng, thuyền, chim;
         · Giao thông — sân bay (nhà ga T1, T2, VIP, hai đường băng, đài kiểm soát,
                       máy bay đỗ & bay), tàu điện LRT, 5 cảng,
                       tàu chạy trên các tuyến của SEA_ROUTES, cáp treo Hòn Thơm, hải
                       đăng An Thới & Hòn Dăm;
         · Hạ tầng    — đập & trạm bơm Dương Đông, 2 nhà máy nước, 2 hồ quy hoạch,
                       2 nhà máy rác, bệnh viện Mặt Trời. Hạng mục quy hoạch vẽ NÉT ĐỨT, như viền thẻ ghim.

       BA MỨC CHI TIẾT. `coarse` là khung chính — luôn hiện. `fine` là lan can, cửa,
       giằng chéo… — hiện khi phóng ≥ FINE_AT lần khung toàn đảo. `micro` là hàng
       ngói, mạch gạch, song cửa — chỉ hiện từ MICRO_AT; xa hơn mỗi nét chưa tới
       một điểm ảnh, vẽ ra chỉ thành lớp nhiễu.

       NÉT CÓ BỀ DÀY. Nét 1 điểm ảnh của GPU mảnh như tơ trên màn Retina và răng cưa
       trên màn thường. Nay mỗi nét là một dải 4 đỉnh nở ra trong trình đổ bóng
       đỉnh, mép mờ dần nên tự khử răng cưa. 28 byte mỗi nét (hai đầu Float32 + màu
       RGBA 8 bit) — ít hơn 32 byte của cặp đỉnh cũ. Mọi nét tĩnh của một lớp gộp
       trong 3 hình học (một mức một cái), mặt đặc 3 cái, bóng đổ 1 cái. Phần chuyển
       động là vài "bể nét" ghi đè tại chỗ mỗi khung — không cấp phát trong vòng vẽ.

       CỠ. Công trình hạ tầng (sân bay, cảng, nhà máy) gần đúng tỉ lệ thật vì nằm
       sát đường băng, đường bộ vốn vẽ đúng tỉ lệ; biểu tượng du lịch phóng to cỡ
       ký hiệu bản đồ để còn đọc được. */
    const FINE_AT = 2.2, MICRO_AT = 42;
    const AC = {
        line: 0xf6eddb, detail: 0xfff9ee, roof: 0xf2c6ad, glass: 0xd8ecf3, water: 0xc4e4f1,
        warm: 0xffc97e, crane: 0xf2bd45, leaf: 0xd6e8bf, trunk: 0xe8d7b6, red: 0xff7765,
        green: 0x8be39a, wake: 0xeef8fc, star: 0xffb08a, blue: 0x6fb1e8
    };
    /*  Màu MẶT ĐẶC đi cùng màu nét: cùng sắc nhưng trầm hẳn xuống, để nét sáng
        luôn là thứ nổi nhất. Vật liệu thật: tường vôi, ngói, kính, gỗ, lá. */
    const FC = {
        line: 0xb7a582, detail: 0xbfb296, roof: 0xa8593e, glass: 0x5c7f8c, water: 0x4d8aa1,
        warm: 0xb98a45, crane: 0x9a7a2e, leaf: 0x5d7d42, trunk: 0x7d6546, red: 0xa33d31,
        green: 0x3f7f5c, wake: 0xa9c3cc, star: 0xb06a48, blue: 0x3f6c98,
        dark: 0x34403f, pink: 0xb98a78, tile: 0x9a5540, marble: 0xece7da, stone: 0x857f72, wood: 0x6b4d33, white: 0xc9c3b4, thatch: 0x8c7142, brick: 0x8e4a37
    };
    const FILL_OF = {};
    for (const k in AC) FILL_OF[AC[k]] = FC[k];

    /*  ── vật liệu ──  Bề dày nét tính bằng ĐIỂM ẢNH của bộ đệm; updateLOD ghi lại
        theo mức phóng: xa thì mảnh cho khỏi bết, gần thì dày cho ra khung nhà. */
    const artU = { view: TSL.uniform(new THREE.Vector2(1, 1)), w: [0, 1, 2].map(() => TSL.uniform(1)) };
    const artMats = artU.w.map(uw => {
        const { Fn, attribute, positionGeometry, cameraProjectionMatrix, modelViewMatrix, vec2, vec4, float, varying, clamp, max, length, step } = TSL;
        const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide });
        const PADPX = 0.75;
        const hw = max(uw.mul(0.5), 0.5);
        //  Nhấc nét 0,014 đơn vị về phía mắt để nó thắng mặt đặc nằm trùng.
        const clip = p => cameraProjectionMatrix.mul(modelViewMatrix.mul(vec4(p, 1)).add(vec4(0, 0, 0.014, 0)));
        m.vertexNode = Fn(() => {
            const a = clip(attribute('iA', 'vec3')).toVar(), b = clip(attribute('iB', 'vec3')).toVar();
            const d = b.xy.sub(a.xy).mul(artU.view).mul(0.5).toVar(), L = length(d).toVar();
            const e = d.div(max(L, 1e-4)), n = vec2(e.y.negate(), e.x);
            const t = positionGeometry.x, sd = positionGeometry.y, r = hw.add(PADPX);
            //  Đầu nét kéo dài nửa bề dày để các góc khép kín; nét dài 0 thì co về một điểm.
            const off = n.mul(sd).mul(r).add(e.mul(t.mul(2).sub(1)).mul(hw.mul(0.6))).mul(step(1e-3, L));
            const p = a.add(b.sub(a).mul(t));
            return vec4(p.xy.add(off.mul(2).div(artU.view)), p.z, p.w);
        })();
        const dist = varying(positionGeometry.y.mul(hw.add(PADPX))), rgba4 = varying(attribute('iC', 'vec4'));
        m.fragmentNode = vec4(rgba4.rgb, rgba4.a.mul(clamp(hw.add(0.5).sub(dist.abs()), 0, 1)).mul(clamp(uw, 0, 1)));
        return m;
    });
    //  Mặt đặc: màu đã nướng sẵn sáng tối ở đỉnh; đẩy lùi độ sâu cho nét nằm trên.
    const faceMat = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
    faceMat.fragmentNode = TSL.vec4(TSL.attribute('rgba', 'vec4').rgb, 1);
    //  Bản cho đội tàu, cabin: ma trận từng chiếc đọc từ m0…m3 (xem fleet).
    const faceMatI = faceMat.clone();
    faceMatI.fragmentNode = faceMat.fragmentNode;
    faceMatI.positionNode = TSL.Fn(() => {
        const p = TSL.positionGeometry, M = k => TSL.attribute('m' + k, 'vec4').xyz;
        return M(0).mul(p.x).add(M(1).mul(p.y)).add(M(2).mul(p.z)).add(M(3));
    })();
    const shadowMat = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide });
    shadowMat.fragmentNode = TSL.vec4(0.07, 0.10, 0.06, 0.34);
    const disposeArtMats = () => { for (const m of [...artMats, faceMat, faceMatI, shadowMat]) m.dispose(); };

    //  Dải nét: `seg` là 6 số mỗi nét, `col` 4 byte mỗi nét.
    const QUAD = { p: new Float32Array([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0]), i: [0, 1, 2, 0, 2, 3] };
    function strokeMesh(seg, col, lvl, dynamic) {
        const g = new THREE.InstancedBufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(QUAD.p, 3));
        g.setIndex(QUAD.i);
        const ib = new THREE.InstancedInterleavedBuffer(seg, 6, 1), ca = new THREE.InstancedBufferAttribute(col, 4, true);
        if (dynamic) { ib.setUsage(THREE.DynamicDrawUsage); ca.setUsage(THREE.DynamicDrawUsage); }
        g.setAttribute('iA', new THREE.InterleavedBufferAttribute(ib, 3, 0));
        g.setAttribute('iB', new THREE.InterleavedBufferAttribute(ib, 3, 3));
        g.setAttribute('iC', ca);
        g.instanceCount = seg.length / 6;
        S.geoBytes += seg.byteLength + col.byteLength;
        const m = new THREE.Mesh(g, artMats[lvl]);
        m.frustumCulled = false;                 // hộp bao của tứ giác mẫu không nói gì về vị trí thật
        m.renderOrder = 2;
        return m;
    }

    /*  BỘ NÉT TĨNH. Khung toạ độ cục bộ (gốc, góc quay quanh trục đứng, tỉ lệ)
        để mỗi công trình được vẽ trong hệ của chính nó: +x là hướng "mặt tiền"
        (thường quay ra biển hoặc dọc đường băng), +z vuông góc, +y lên. */
    /*  Túi mảng kiểu tự nới. Mảng thường giữ mỗi số 8 byte, cộng phần nới dư: gom nét của
        cả đảo trong đó thì heap lên 175 MB lúc dựng, và Chrome không trả lại đỉnh ấy. */
    function bag(T) {
        let a = null, n = 0;
        return {
            get n() { return n; },
            add(src, off) {
                const m = src.length;
                if (!m) return;
                if (!a || n + m > a.length) {
                    const b = new T(Math.max(a ? a.length * 1.5 | 0 : 0, n + m));
                    if (a) { b.set(a.subarray(0, n)); drop(a); }
                    a = b;
                }
                if (off) for (let i = 0; i < m; i++) a[n + i] = src[i] + off; else a.set(src, n);
                n += m;
                src.length = 0;
            },
            all: () => a.subarray(0, n),
            free() { if (a) drop(a); a = null; n = 0; }
        };
    }
    function lineKit() {
        const buf = [0, 1, 2].map(() => ({ p: [], c: [] }));
        //  Mặt đặc: đỉnh, màu, chỉ số tam giác. `hulls`: bao lồi của bóng đổ (xem 05-bong-do.js).
        const tri = [0, 1].map(() => ({ p: [], c: [], i: [] })), hulls = [];
        const bags = { buf: buf.map(() => ({ p: bag(Float32Array), c: bag(Uint8Array) })), tri: tri.map(() => ({ p: bag(Float32Array), c: bag(Uint8Array), i: bag(Uint32Array) })),
            hp: bag(Float64Array), hn: bag(Uint16Array) };          // bóng: toạ độ nối đuôi, số phần tử mỗi bao lồi
        let L = 0, cr = 246, cg = 237, cb = 219, ca = 255, dash = 0, fill = FC.line, hollow = 0;
        let ox = 0, oy = 0, oz = 0, cs = 1, sn = 0, k = 1, kv = 1, noFoot = 0;
        const feet = [];                                   // chân móng đã xây (xem foot)
        const put = (x0, y0, z0, x1, y1, z1) => {
            const b = buf[L];
            b.p.push(x0, y0, z0, x1, y1, z1);
            b.c.push(cr, cg, cb, ca);
        };
        const K = {
            buf, tri, hulls, bags,
            //  Cất phần đã vẽ vào túi. Gọi giữa hai công trình (xem spot, mountKit).
            pack() {
                buf.forEach((b, l) => { bags.buf[l].p.add(b.p); bags.buf[l].c.add(b.c); });
                tri.forEach((t, l) => { const g = bags.tri[l], v0 = g.p.n / 3; g.p.add(t.p); g.c.add(t.c); g.i.add(t.i, v0); });
                for (const w of hulls) { bags.hn.add([w.length]); bags.hp.add(w); }
                hulls.length = 0;
                return K;
            },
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
            micro() { L = 2; return K; },
            //  Chạy fn rồi trả bút (mức, màu, nét đứt, màu mặt) về như trước.
            keep(fn) {
                const s0 = [L, cr, cg, cb, ca, dash, fill, hollow];
                fn();
                [L, cr, cg, cb, ca, dash, fill, hollow] = s0;
                return K;
            },
            //  Màu mặt đặc, tính từ lần gọi col() gần nhất trở đi.
            fill(hex) { fill = hex; return K; },
            //  Khối rỗng: chỉ nét, không mặt, không bóng (giàn, khung cột, chuồng…).
            hollow(on) { hollow = on === false ? 0 : 1; return K; },
            get solid() { return !hollow && !dash; },
            col(hex, a) {
                cr = (hex >> 16) & 255; cg = (hex >> 8) & 255; cb = hex & 255;
                ca = Math.round((a === undefined ? 1 : a) * 255);
                fill = FILL_OF[hex] === undefined ? FC.line : FILL_OF[hex];
                return K;
            },
            /*  MỘT MẶT PHẲNG LỒI (các đỉnh cục bộ theo vòng). Sáng tối nướng ngay vào
                màu đỉnh: nắng SUN cộng ánh trời nhẹ từ đông nam cho hai mặt khuất nắng
                vẫn khác tông nhau. `ctr` là tâm khối — pháp tuyến quay ra xa nó; không
                có thì quay lên. `ao`: đỉnh thấp nhất tối đi (chân tường). */
            face(pts, ctr, ao) {
                if (hollow || dash) return K;
                const n = pts.length, W = [];
                for (const p of pts) W.push(K.wx(p[0], p[2]), K.wy(p[1]), K.wz(p[0], p[2]));
                //  Pháp tuyến Newell: đúng cả khi có đỉnh trùng hay ba đỉnh thẳng hàng.
                let nx = 0, ny = 0, nz = 0, lo = Infinity, hi = -Infinity;
                for (let i = 0; i < n; i++) {
                    const a = i * 3, b = (i + 1) % n * 3;
                    nx += (W[a + 1] - W[b + 1]) * (W[a + 2] + W[b + 2]);
                    ny += (W[a + 2] - W[b + 2]) * (W[a] + W[b]);
                    nz += (W[a] - W[b]) * (W[a + 1] + W[b + 1]);
                    lo = Math.min(lo, W[a + 1]); hi = Math.max(hi, W[a + 1]);
                }
                const l = Math.hypot(nx, ny, nz);
                if (l < 1e-9) return K;
                nx /= l; ny /= l; nz /= l;
                let flip = ny < 0;
                if (ctr) {
                    const cx = K.wx(ctr[0], ctr[2]), cy = K.wy(ctr[1]), cz = K.wz(ctr[0], ctr[2]);
                    flip = (W[0] - cx) * nx + (W[1] - cy) * ny + (W[2] - cz) * nz < 0;
                }
                if (flip) { nx = -nx; ny = -ny; nz = -nz; }
                const sh = 0.66 + 0.46 * Math.max(0, nx * SUN[0] + ny * SUN[1] + nz * SUN[2]) + 0.10 * nx + 0.05 * nz + 0.05 * ny;
                const t = tri[Math.min(L, 1)], v0 = t.p.length / 3, k = ao === undefined ? 0.16 : ao, H = hi - lo;
                const fr = (fill >> 16) & 255, fg = (fill >> 8) & 255, fb = fill & 255;
                for (let i = 0; i < n; i++) {
                    const y = W[i * 3 + 1], q = Math.min(1, sh * (H > 0.02 ? 1 - k * (1 - (y - lo) / H) : 1)) ;
                    t.p.push(W[i * 3], y, W[i * 3 + 2]);
                    t.c.push(fr * q | 0, fg * q | 0, fb * q | 0, 255);
                }
                for (let i = 2; i < n; i++) t.i.push(v0, v0 + i - 1, v0 + i);
                return K;
            },
            /*  CHÂN MÓNG. Mỗi bậc khối cao cả một ô nên khối nhà đặt trên nóc cao nhất
                sẽ hẫng ra ngoài mép bậc. Hàm này đi dọc đường bao đáy q = [[x, z]…] ở
                cao y, tách theo từng ô khối, chỗ nào đất thấp hơn đáy thì xây tường
                xuống tới nóc ô đó. Chỉ áp cho khối THẬT SỰ chạm đất: có ít nhất một
                điểm đáy nằm sát mặt đất — khối chồng trên khối khác, mái, sàn nhà sàn
                trên cọc đều bỏ qua. Trên nước chỉ xây khi quá nửa đáy nằm trên đất
                (kè), còn cầu cảng, cầu gỗ thì để nguyên cọc. */
            foot(q, y) {
                if (hollow || dash || noFoot) return K;
                const st = S.step, Y = K.wy(y), P = q.map(p => [K.wx(p[0], p[1]), K.wz(p[0], p[1])]), n = P.length;
                const cell = (x, z) => { const a = x + CX, b = z + CZ, l = isLand(Math.round(a / st) * st, Math.round(b / st) * st); return [l, l ? groundY(a, b) : SEA_Y()]; };
                const E = [];
                let cx = 0, cz = 0, per = 0, land = 0, all = 0, touch = false;
                for (const p of P) { cx += p[0] / n; cz += p[1] / n; }
                const see = (x, z, w) => { const [l, g] = cell(x, z); all += w; if (l) { land += w; if (g > Y - 0.13) touch = true; } return [l, g]; };
                for (let i = 0; i < n; i++) {
                    const a = P[i], b = P[(i + 1) % n], dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz), T = [0, 1];
                    if (len < 1e-6) continue;
                    per += len;
                    for (const [o, d, C] of [[a[0], dx, CX], [a[1], dz, CZ]]) {           // các mặt ranh ô mà cạnh cắt qua
                        if (Math.abs(d) < 1e-9) continue;
                        const u = (o + C) / st - 0.5, v = u + d / st;
                        for (let m = Math.ceil(Math.min(u, v)); m <= Math.max(u, v); m++) { const t = (m - u) / (v - u); if (t > 1e-4 && t < 1 - 1e-4) T.push(t); }
                    }
                    T.sort((p, r) => p - r);
                    for (let j = 1; j < T.length; j++) {
                        const m = (T[j - 1] + T[j]) / 2, w = (T[j] - T[j - 1]) * len;
                        if (w < 1e-5) continue;
                        //  Lấy đất ở ngay phía ngoài mép: cạnh trùng ranh ô thì chân tường theo ô thấp.
                        const ox1 = a[0] + dx * m, oz1 = a[1] + dz * m, s1 = 1e-3 / Math.max(1e-6, Math.hypot(ox1 - cx, oz1 - cz));
                        const [l, g] = see(ox1 + (ox1 - cx) * s1, oz1 + (oz1 - cz) * s1, w);
                        E.push([a[0] + dx * T[j - 1], a[1] + dz * T[j - 1], a[0] + dx * T[j], a[1] + dz * T[j], l, g]);
                    }
                }
                const N = Math.min(12, Math.ceil(per / 4 / st) + 1);                     // vài điểm trong lòng đáy
                for (let i = 0; i < n; i++) for (let j = 0; j < N; j++) { const f = j / N; see(cx + (P[i][0] - cx) * f, cz + (P[i][1] - cz) * f, per / n / N); }
                if (!touch) return K;
                const quay = land > all * 0.5, W = E.filter(e => (e[4] || quay) && Y - e[5] > 0.05);
                if (!W.length) return K;
                //  Đáy nằm lọt trong một chân móng đã xây (tường trên bệ): khỏi xây lần nữa.
                for (const F of feet) if (F.y > Y - 0.3 && F.y < Y + 0.3 && P.every(p => F.in(p[0], p[1]))) return K;
                let sg = 0;
                for (let i = 0; i < n; i++) sg += P[i][0] * P[(i + 1) % n][1] - P[(i + 1) % n][0] * P[i][1];
                sg = Math.sign(sg);
                feet.push({ y: Y, in: (x, z) => P.every((a, i) => { const b = P[(i + 1) % n]; return sg * ((b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0])) > -1e-3; }) });
                return K.keep(() => {
                    const F0 = [ox, oy, oz, cs, sn, k, kv], big = per > 1.6, lv = L;
                    ox = oy = oz = 0; cs = k = kv = 1; sn = 0;                           // vẽ thẳng bằng toạ độ thế giới
                    if (big) K.col(AC.line).fill(FC.stone);
                    for (const [x0, z0, x1, z1, l, g0] of W) {
                        const g = l ? g0 : g0 - 0.25;
                        L = lv; K.face([[x0, g, z0], [x1, g, z1], [x1, Y, z1], [x0, Y, z0]], [cx, (g + Y) / 2, cz], 0.22);
                        K.seg(x0, g, z0, x1, g, z1);
                        if (!big) continue;
                        const h = Y - g, r = Math.max(1, Math.round(h / 0.22)), w = Math.hypot(x1 - x0, z1 - z0), c = Math.max(1, Math.round(w / 0.42));
                        L = 2;                                                           // mạch đá: hàng ngang, mạch đứng so le
                        for (let i = 0; i < r; i++) {
                            const y0 = g + h * i / r, y1 = g + h * (i + 1) / r;
                            if (i) K.seg(x0, y0, z0, x1, y0, z1);
                            for (let j = 0; j < c; j++) { const f = (j + (i % 2 ? 0.25 : 0.75)) / c; K.seg(x0 + (x1 - x0) * f, y0, z0 + (z1 - z0) * f, x0 + (x1 - x0) * f, y1, z0 + (z1 - z0) * f); }
                        }
                    }
                    L = lv;                                                              // cạnh đứng ở góc và ở chỗ đổi bậc
                    if (big) for (let i = 0; i < n; i++) { const p = P[i], [l, g] = cell(p[0] + (p[0] - cx) * 1e-3, p[1] + (p[1] - cz) * 1e-3); if ((l || quay) && Y - g > 0.05 && n <= 6) K.seg(p[0], g, p[1], p[0], Y, p[1]); }
                    [ox, oy, oz, cs, sn, k, kv] = F0;
                });
            },
            //  Đặt trong nofoot(fn): không xây chân móng (cầu, sàn trên cọc, vật treo).
            nofoot(fn) { const f = noFoot; noFoot = 1; fn(); noFoot = f; return K; },
            //  Bóng đổ của một khối lồi, từ các đỉnh cục bộ của nó.
            cast(pts) {
                if (hollow || dash) return K;
                const w = [];
                let lo = Infinity, hi = -Infinity;
                for (const p of pts) { const y = K.wy(p[1]); w.push(K.wx(p[0], p[2]), y, K.wz(p[0], p[2])); lo = Math.min(lo, y); hi = Math.max(hi, y); }
                hulls.push(w);
                return K;
            },
            //  Mặt có viền: nét kín + mặt đặc (bảng hiệu, sân, tấm mái).
            plate(pts, ctr) { if (pts.length > 2 && pts.every(p => Math.abs(p[1] - pts[0][1]) < 1e-6)) K.foot(pts.map(p => [p[0], p[2]]), pts[0][1]); return K.face(pts, ctr, 0).poly(pts, true); },
            slab(x0, z0, x1, z1, y) { return K.plate([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]]); },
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
                return K.block(x, z, w, d, y0, h);
            },
            //  Khối hộp ĐẶC không nét: bốn mặt bên, mặt trên, bóng đổ.
            block(x, z, w, d, y0, h) {
                if (!K.solid) return K;
                const a = w / 2, b = d / 2, y1 = y0 + h, c = [x, y0 + h / 2, z];
                const q = [[x - a, z - b], [x + a, z - b], [x + a, z + b], [x - a, z + b]];
                for (let i = 0; i < 4; i++) {
                    const [ax, az] = q[i], [bx, bz] = q[(i + 1) % 4];
                    K.face([[ax, y0, az], [bx, y0, bz], [bx, y1, bz], [ax, y1, az]], c);
                }
                K.face(q.map(([u, v]) => [u, y1, v]), c).foot(q, y0);
                return K.cast([...q.map(([u, v]) => [u, y0, v]), ...q.map(([u, v]) => [u, y1, v])]);
            },
            /*  MÁI. Mỗi tấm mái là một mặt đặc; hàng ngói là nét `micro` chạy đúng
                chiều dốc; diềm có bề dày; nóc và sống mái là khung. */
            //  Hàng ngói trên tấm mái có diềm A→B và nóc C→D (A ứng C, B ứng D).
            tiles(A, B, C, D) {
                if (!K.solid) return K;
                const len = Math.hypot(B[0] - A[0], B[2] - A[2]), n = Math.max(3, Math.min(26, Math.round(len / Math.max(0.065, len / 26))));
                const top = Math.hypot(D[0] - C[0], D[2] - C[2]), mx = [(B[0] - A[0]) / len, (B[2] - A[2]) / len];
                const c0 = (C[0] - A[0]) * mx[0] + (C[2] - A[2]) * mx[1], d0 = c0 + top;          // chân nóc chiếu xuống diềm
                const mid = [(C[0] + D[0]) / 2, (C[1] + D[1]) / 2, (C[2] + D[2]) / 2];
                return K.keep(() => {
                    L = 2; ca = 118;
                    for (let i = 1; i < n; i++) {
                        const s = len * i / n, f = s < c0 ? s / c0 : s > d0 ? (len - s) / Math.max(1e-6, len - d0) : 1;
                        const ex = A[0] + mx[0] * s, ez = A[2] + mx[1] * s;
                        //  Điểm trên nóc đối diện, đi theo pháp tuyến của diềm.
                        const k = (mid[0] - A[0]) * mx[0] + (mid[2] - A[2]) * mx[1], hx = mid[0] + mx[0] * (s - k), hz = mid[2] + mx[1] * (s - k);
                        K.seg(ex, A[1], ez, ex + (hx - ex) * f, A[1] + (mid[1] - A[1]) * f, ez + (hz - ez) * f);
                    }
                });
            },
            //  Diềm mái dày `t` quanh chữ nhật: mặt đứng + mép dưới.
            fascia(a, b, x, z, y, t) {
                if (!K.solid) return K;
                const q = [[x - a, z - b], [x + a, z - b], [x + a, z + b], [x - a, z + b]], c = [x, y, z];
                return K.keep(() => {
                    for (let i = 0; i < 4; i++) { const [ax, az] = q[i], [bx, bz] = q[(i + 1) % 4]; K.face([[ax, y - t, az], [bx, y - t, bz], [bx, y, bz], [ax, y, az]], c, 0); }
                    fill = FC.dark; K.face(q.map(([u, v]) => [u, y - t, v]), [x, y + 1, z], 0);
                    L = 1; K.rect(x - a, z - b, x + a, z + b, y - t);
                });
            },
            //  Mái hai mái, nóc chạy theo trục x, mái chìa ra `o`.
            gable(x, z, w, d, y, h, o) {
                o = o === undefined ? 0.12 : o;
                const a = w / 2 + o, b = d / 2 + o, t = Math.min(0.045, h * 0.12);
                K.seg(x - a, y + h, z, x + a, y + h, z);
                for (const sx of [-1, 1])
                    K.seg(x + sx * a, y, z - b, x + sx * a, y + h, z).seg(x + sx * a, y + h, z, x + sx * a, y, z + b);
                K.seg(x - a, y, z - b, x + a, y, z - b).seg(x - a, y, z + b, x + a, y, z + b);
                if (!K.solid) return K;
                for (const sz of [-1, 1]) {
                    const A = [x - a, y, z + sz * b], B = [x + a, y, z + sz * b], C = [x - a, y + h, z], D = [x + a, y + h, z];
                    K.face([A, B, D, C], [x, y - 1, z], 0.1).tiles(A, B, C, D);
                    K.keep(() => { K.face([A, B, [B[0], y - t, B[2]], [A[0], y - t, A[2]]], [x, y, z], 0); L = 1; K.seg(A[0], y - t, A[2], B[0], y - t, B[2]); });
                }
                K.keep(() => {                                               // đầu hồi: tường tam giác lùi vào trong diềm
                    fill = FC.line;
                    for (const sx of [-1, 1]) K.face([[x + sx * w / 2, y, z - d / 2], [x + sx * w / 2, y, z + d / 2], [x + sx * w / 2, y + h * d / 2 / b, z]], [x, y, z], 0);
                });
                return K.cast([[x - a, y, z - b], [x + a, y, z - b], [x + a, y, z + b], [x - a, y, z + b], [x - a, y + h, z], [x + a, y + h, z]]);
            },
            //  Mái bốn mái; nóc nằm dọc cạnh DÀI. Cạnh bằng nhau thì thành chóp.
            hip(x, z, w, d, y, h, o) {
                o = o === undefined ? 0.12 : o;
                const a = w / 2 + o, b = d / 2 + o, rx = Math.max(0, a - b), rz = Math.max(0, b - a);
                const P = (sx, sz) => [x + sx * a, y, z + sz * b], R = (sx, sz) => [x + sx * rx, y + h, z + sz * rz];
                K.rect(x - a, z - b, x + a, z + b, y);
                if (rx + rz > 1e-6) K.seg(x - rx, y + h, z - rz, x + rx, y + h, z + rz);
                for (const sx of [-1, 1]) for (const sz of [-1, 1]) K.seg(...P(sx, sz), ...R(sx, sz));
                if (!K.solid) return K;
                for (const s of [-1, 1]) {
                    K.face([P(-1, s), P(1, s), R(1, s), R(-1, s)], [x, y - 1, z], 0.1).tiles(P(-1, s), P(1, s), R(-1, s), R(1, s));
                    K.face([P(s, -1), P(s, 1), R(s, 1), R(s, -1)], [x, y - 1, z], 0.1).tiles(P(s, -1), P(s, 1), R(s, -1), R(s, 1));
                }
                K.fascia(a, b, x, z, y, Math.min(0.045, h * 0.12));
                return K.cast([P(-1, -1), P(1, -1), P(1, 1), P(-1, 1), R(-1, -1), R(1, 1)]);
            },
            pyramid(x, z, w, d, y, h, o) {
                o = o === undefined ? 0.1 : o;
                const a = w / 2 + o, b = d / 2 + o, T = [x, y + h, z], q = [[x - a, y, z - b], [x + a, y, z - b], [x + a, y, z + b], [x - a, y, z + b]];
                K.rect(x - a, z - b, x + a, z + b, y);
                for (const p of q) K.seg(...p, ...T);
                if (!K.solid) return K;
                for (let i = 0; i < 4; i++) K.face([q[i], q[(i + 1) % 4], T], [x, y - 1, z], 0.1).tiles(q[i], q[(i + 1) % 4], T, T);
                K.fascia(a, b, x, z, y, Math.min(0.045, h * 0.08));
                return K.cast([...q, T]);
            },
            /*  MÁI ĐAO kiểu đình chùa Việt. Mặt mái VÕNG: thoải ở diềm, dốc dần lên nóc;
                bốn góc diềm vểnh lên `lift`; sống nóc và bốn sống góc đắp nổi; hàng
                ngói ống chạy thẳng theo chiều dốc. */
            curvedRoof(x, z, w, d, y, h, lift) {
                const a = w / 2, b = d / 2, r = Math.max(0, a - b) * 0.8, up = s => lift * Math.pow(Math.abs(s), 4), g = f => 0.42 * f + 0.58 * f * f;
                //  Mặt trước/sau (dọc x) và hai mặt hồi; s ∈ [−1, 1] dọc diềm, f ∈ [0, 1] lên nóc.
                const main = sz => (s, f) => { const e = up(s); return [x + s * (a + (r - a) * f), y + e + (h - e) * g(f), z + sz * b * (1 - f)]; };
                const side = sx => (s, f) => { const e = up(s); return [x + sx * (a + (r - a) * f), y + e + (h - e) * g(f), z + s * b * (1 - f)]; };
                const NS = 10, NF = 5, c = [x, y - h, z];
                for (const [fn, len] of [[main(-1), a], [main(1), a], [side(-1), b], [side(1), b]]) {
                    K.curve(t => fn(2 * t - 1, 0), 12);
                    if (!K.solid) continue;
                    for (let i = 0; i < NS; i++) for (let j = 0; j < NF; j++) {
                        const s0 = -1 + 2 * i / NS, s1 = -1 + 2 * (i + 1) / NS, f0 = j / NF, f1 = (j + 1) / NF;
                        K.face([fn(s0, f0), fn(s1, f0), fn(s1, f1), fn(s0, f1)], c, 0);
                    }
                    K.keep(() => {
                        const top = len === a ? r : 0, n = Math.max(4, Math.min(24, Math.round(2 * len / 0.075)));
                        L = 2; ca = 125;
                        for (let i = 1; i < n; i++) {                       // ngói ống: x không đổi, dừng ở sống góc
                            const u = -len + 2 * len * i / n, fm = Math.abs(u) <= top ? 1 : (len - Math.abs(u)) / Math.max(1e-6, len - top);
                            K.curve(t => { const f = fm * t, s = u / Math.max(1e-6, len + (top - len) * f); return fn(Math.max(-1, Math.min(1, s)), f); }, 4);
                        }
                        const e = 0.035;                                     // diềm: dải đứng dưới mép ngói
                        for (let i = 0; i < NS; i++) {
                            const p = fn(-1 + 2 * i / NS, 0), q = fn(-1 + 2 * (i + 1) / NS, 0);
                            K.face([p, q, [q[0], q[1] - e, q[2]], [p[0], p[1] - e, p[2]]], [x, y, z], 0);
                            L = 1; K.seg(p[0], p[1] - e, p[2], q[0], q[1] - e, q[2]); L = 2;
                        }
                    });
                }
                for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
                    K.curve(t => main(sz)(sx, t), 6);
                    //  Đao góc: mũi cong hất lên quá diềm.
                    const p = main(sz)(sx, 0), k = Math.min(0.16, lift * 0.7 + 0.02);
                    K.curve(t => [p[0] + sx * k * t, p[1] + k * t * t * 1.2, p[2] + sz * k * t], 3);
                }
                K.seg(x - r, y + h, z, x + r, y + h, z);
                //  Bờ nóc đắp nổi + hai đầu kìm.
                const rh = Math.min(0.07, h * 0.16);
                for (const sx of [-1, 1]) K.curve(t => [x + sx * (r + 0.05 * Math.sin(t * Math.PI) + 0.1 * t), y + h + (rh + 0.12) * t, z], 4);
                if (!K.solid) return K;
                K.face([[x - r, y + h, z], [x + r, y + h, z], [x + r, y + h + rh, z], [x - r, y + h + rh, z]], null, 0).seg(x - r, y + h + rh, z, x + r, y + h + rh, z);
                return K.cast([[x - a, y + lift, z - b], [x + a, y + lift, z - b], [x + a, y + lift, z + b], [x - a, y + lift, z + b], [x - r, y + h, z], [x + r, y + h, z]]);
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
                return K.skin(x, z, [[r, y0], [r, y0 + h], [0, y0 + h]], n);
            },
            //  Bề mặt tròn xoay KHÔNG nét: prof = [[bán kính, cao]…] từ dưới lên.
            skin(x, z, prof, n, sx, sz, a0) {
                if (!K.solid) return K;
                n = n || 12; sx = sx || 1; sz = sz || 1; a0 = a0 || 0;
                const at = (r, y, i) => { const a = a0 + i / n * Math.PI * 2; return [x + Math.cos(a) * r * sx, y, z + Math.sin(a) * r * sz]; };
                for (let j = 1; j < prof.length; j++) {
                    const [r0, y0] = prof[j - 1], [r1, y1] = prof[j], c = [x, Math.min(y0, y1) - (Math.abs(r1 - r0) > Math.abs(y1 - y0) ? 1 : 0), z];
                    if (r1 < 1e-6 && Math.abs(y1 - y0) < 1e-6) { K.face(Array.from({ length: n }, (_, i) => at(r0, y0, i)), c, 0); continue; }
                    for (let i = 0; i < n; i++) K.face(r1 < 1e-6 ? [at(r0, y0, i), at(r0, y0, i + 1), at(r1, y1, i)]
                        : r0 < 1e-6 ? [at(r0, y0, i), at(r1, y1, i + 1), at(r1, y1, i)]
                        : [at(r0, y0, i), at(r0, y0, i + 1), at(r1, y1, i + 1), at(r1, y1, i)], c, 0.08);
                }
                if (prof[0][0] > 0.01) K.foot(Array.from({ length: n }, (_, i) => { const p = at(prof[0][0], 0, i); return [p[0], p[2]]; }), prof[0][1]);
                const pts = [];
                for (const [r, y] of prof) for (let i = 0; i < n; i += Math.max(1, n >> 3)) pts.push(at(r, y, i));
                return K.cast(pts);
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
            /*  CÂY DỪA: thân cong thuôn có vòng sẹo lá, 9 tàu lá võng xuống; mỗi tàu là
                sống lá + hai phiến gập chữ V, lá chét là nét `micro`. */
            palm(x, y, z, h, lean, rot) {
                const lx = Math.cos(rot) * lean * h, lz = Math.sin(rot) * lean * h, r0 = h * 0.028, NT = 5;
                const P = t => [x + lx * t * t, y + h * t, z + lz * t * t], lv = L;
                return K.keep(() => {
                    K.col(AC.trunk);
                    for (let i = 0; i < NT; i++) {
                        const p = P(i / NT), q = P((i + 1) / NT), a = r0 * (1.3 - 0.5 * i / NT), b = r0 * (1.3 - 0.5 * (i + 1) / NT), c = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2];
                        for (let k = 0; k < 4; k++) {
                            const A = k * Math.PI / 2, B = A + Math.PI / 2, ca2 = Math.cos(A), sa = Math.sin(A), cb2 = Math.cos(B), sb = Math.sin(B);
                            K.face([[p[0] + ca2 * a, p[1], p[2] + sa * a], [p[0] + cb2 * a, p[1], p[2] + sb * a], [q[0] + cb2 * b, q[1], q[2] + sb * b], [q[0] + ca2 * b, q[1], q[2] + sa * b]], c, 0);
                        }
                        L = lv; K.seg(...p, ...q); L = 2;
                        for (let k = 0; k < 3; k++) { const m = P((i + k / 3) / NT); K.ell(m[0], m[1], m[2], a, a, 5); }
                    }
                    const T = P(1), R = h * 0.4;
                    K.col(AC.leaf);
                    for (let i = 0; i < 11; i++) {
                        const a = i / 11 * Math.PI * 2 + rot, ca2 = Math.cos(a), sa = Math.sin(a), up = i % 3 === 0 ? 0.24 : i % 3 === 1 ? 0.14 : 0.06, len = R * (i % 3 === 0 ? 0.88 : 1.05);
                        const M = t => [T[0] + ca2 * len * t, T[1] + h * (up * 2.2 * t - (up * 2.2 + 0.2) * t * t), T[2] + sa * len * t], NF = 5;
                        const W = t => h * 0.055 * Math.sin(Math.PI * Math.min(1, 0.14 + t * 0.9));
                        const E = (t, s) => { const m = M(t), w = W(t); return [m[0] - sa * w * s, m[1] - w * 0.75, m[2] + ca2 * w * s]; };
                        for (let j = 0; j < NF; j++) {
                            const t0 = j / NF, t1 = (j + 1) / NF, m0 = M(t0), m1 = M(t1);
                            for (const s of [-1, 1]) K.face([m0, m1, E(t1, s), E(t0, s)], null, 0);
                            L = lv; K.seg(...m0, ...m1);
                        }
                        L = 2; ca = 150;
                        for (let j = 1; j < 9; j++) for (const s of [-1, 1]) K.seg(...M(j / 9 - 0.06), ...E(j / 9 + 0.03, s));
                        ca = 255;
                    }
                    K.cast([P(0), T]); K.cast(Array.from({ length: 8 }, (_, i) => [T[0] + Math.cos(i * 0.785) * R * 0.75, T[1] - h * 0.02, T[2] + Math.sin(i * 0.785) * R * 0.75]));
                });
            },
            /*  CÂY TÁN TRÒN: thân có mặt, tán là hai–ba khối lá lệch nhau, viền tán răng
                cưa mềm. Góc lệch lấy theo toạ độ nên mỗi cây một dáng mà không cần số
                ngẫu nhiên. */
            tree(x, y, z, h, r) {
                const lv = L, q = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453, rot = (q - Math.floor(q)) * 6.283;
                return K.keep(() => {
                    K.col(AC.trunk).skin(x, z, [[r * 0.13, y], [r * 0.09, y + h * 0.55]], 5);
                    K.seg(x, y, z, x, y + h * 0.5, z);
                    for (let k = 0; k < 3; k++) {
                        const a = rot + k * 2.1, d = r * 0.36, rr = r * (0.74 - 0.1 * k), cx = x + Math.cos(a) * d, cz = z + Math.sin(a) * d, cy = y + h * (0.62 + 0.09 * k), ry = Math.min(h * 0.27, rr * 1.05);
                        L = Math.min(lv, 1); K.col(AC.leaf);
                        K.skin(cx, cz, [[rr * 0.5, cy - ry * 0.85], [rr, cy - ry * 0.15], [rr * 0.82, cy + ry * 0.5], [rr * 0.35, cy + ry * 0.92], [0, cy + ry]], 7, 1, 1, a);
                        L = lv; ca = 215;
                        K.curve(t => { const b = t * Math.PI * 2, w = rr * (1 + 0.06 * Math.sin(b * 7)); return [cx + Math.cos(b) * w, cy - ry * 0.15, cz + Math.sin(b) * w]; }, 14);
                        L = 2; ca = 150;                                     // cụm lá: vài nét móc trên tán
                        for (let i = 0; i < 9; i++) { const b = i * 2.4 + a, f = 0.25 + 0.6 * ((i * 0.37) % 1), w = rr * (1 - f * 0.55), yy = cy + ry * (f * 0.95 - 0.1); K.curve(t => [cx + Math.cos(b + 0.35 * t) * w, yy + ry * 0.12 * Math.sin(t * Math.PI), cz + Math.sin(b + 0.35 * t) * w], 3); }
                    }
                });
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
        kitParts(K);                              // cột, cửa, lan can, bậc, khối tiện (05-kien-truc.js)
        return K;
    }

    /*  Bể nét động: vị trí ghi đè mỗi khung (6 số mỗi nét), màu 4 byte mỗi nét.
        Ghi xong gọi moved(); đổi độ đục (P.col[i * 4 + 3]) xong gọi tinted(). */
    function linePool(nSeg, colorOf) {
        const pos = new Float32Array(nSeg * 6), col = new Uint8Array(nSeg * 4);
        for (let i = 0; i < nSeg; i++) col.set(colorOf(i), i * 4);
        const mesh = strokeMesh(pos, col, 1, true), at = mesh.geometry.attributes, ib = at.iA.data;
        return { mesh, arr: pos, col, n: nSeg, moved() { ib.needsUpdate = true; }, tinted() { at.iC.needsUpdate = true; } };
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


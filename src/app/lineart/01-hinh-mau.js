    /* ── MẪU PHƯƠNG TIỆN — vẽ bằng chính bộ nét K, trong hệ cục bộ: +x là mũi, +z mạn
       phải, y = 0 là mặt nước (máy bay: mặt đường băng). Vật đứng yên thì gọi thẳng
       trong khung của nó; vật chạy thì qua fleet() ở dưới — cùng một hình. ── */
    const MODEL = {
        //  Tàu cá gỗ: thân xanh nẹp đỏ, ca-bin sau, cột cẩu; `squid` thêm dàn đèn câu mực.
        fish(K, squid) {
            K.coarse().col(AC.blue).hull([[-1, 0.2, 0.24, -0.1], [-0.6, 0.31, 0.17, -0.12], [0.1, 0.33, 0.16, -0.12], [0.62, 0.24, 0.22, -0.1], [1.05, 0, 0.4, -0.02]]);
            K.col(AC.line).fill(FC.white).box(-0.42, 0, 0.44, 0.36, 0.15, 0.3).col(AC.red).box(-0.4, 0, 0.56, 0.44, 0.45, 0.035);
            K.fine().col(AC.detail).fill(FC.glass);
            for (const s of [-1, 1]) K.plate([[-0.56, 0.3, s * 0.183], [-0.28, 0.3, s * 0.183], [-0.28, 0.41, s * 0.183], [-0.56, 0.41, s * 0.183]], [-0.4, 0.3, 0]);
            K.plate([[-0.197, 0.3, -0.13], [-0.197, 0.3, 0.13], [-0.197, 0.41, 0.13], [-0.197, 0.41, -0.13]], [-0.4, 0.3, 0]);
            K.col(AC.warm).box(0.3, 0, 0.26, 0.24, 0.14, 0.07);
            K.col(AC.trunk).seg(0.08, 0.15, 0, 0.08, 1.0, 0).seg(0.08, 1.0, 0, 1.0, 0.39, 0).seg(0.08, 1.0, 0, -0.62, 0.48, 0).seg(0.08, 0.5, 0, 0.55, 0.78, 0);
            K.col(AC.red).fill(FC.red).plate([[0.08, 1.0, 0], [-0.1, 0.97, 0], [-0.1, 0.87, 0], [0.08, 0.9, 0]]);
            if (squid) { K.col(AC.warm).fill(0xffe2a0); for (const s of [-0.26, 0.26]) { K.seg(-0.75, 0.68, s, 0.85, 0.68, s); for (let i = 0; i < 7; i++) K.block(-0.68 + i * 0.24, s, 0.07, 0.07, 0.56, 0.1).seg(-0.68 + i * 0.24, 0.68, s, -0.68 + i * 0.24, 0.56, s); } }
        },
        speed(K) {
            K.coarse().col(AC.line).fill(0xd9d6cb).hull([[-0.9, 0.27, 0.16, -0.06], [0.1, 0.29, 0.17, -0.06], [0.6, 0.2, 0.2, -0.04], [1.1, 0, 0.26, 0.04]], { deck: 0xb9a888 });
            K.fine().col(AC.glass).plate([[0.12, 0.18, -0.21], [0.12, 0.18, 0.21], [0.0, 0.36, 0.17], [0.0, 0.36, -0.17]], [-1, 0.2, 0]);
            K.col(AC.red); for (const s of [-0.12, 0.12]) K.box(-0.25, s, 0.16, 0.16, 0.14, 0.12);
            K.col(AC.detail).fill(FC.dark).box(-0.95, 0, 0.12, 0.14, 0.02, 0.3).person(-0.1, 0.12, -0.1, 0.34, AC.red);
        },
        sail(K) {
            K.coarse().col(AC.line).fill(0xd9d6cb).hull([[-0.9, 0.18, 0.14, -0.08], [-0.2, 0.23, 0.12, -0.1], [0.45, 0.17, 0.14, -0.08], [1.0, 0, 0.2, 0.02]]);
            K.col(AC.trunk).seg(0.15, 0.1, 0, 0.15, 2.2, 0);
            const sail = (a, b, c, d) => K.fill(0xe9e3d2).surf((s, t) => { const p = [0, 1, 2].map(k => (a[k] + (b[k] - a[k]) * s) * (1 - t) + c[k] * t); p[2] += d * Math.sin(Math.PI * s) * (1 - t) * Math.sin(Math.PI * Math.min(1, t + 0.25)); return p; }, 5, 6, 5, 6);
            K.col(AC.line); sail([0.13, 0.36, 0], [-0.78, 0.36, 0.1], [0.13, 2.15, 0], 0.16); sail([0.95, 0.24, 0], [0.22, 0.34, 0.08], [0.16, 1.85, 0], 0.12);
            K.fine().col(AC.warm).box(-0.35, 0, 0.4, 0.2, 0.1, 0.1);
        },
        basket(K) {                                                             // thúng chai, người chèo
            K.coarse().col(AC.trunk).fill(0x8a6b45).turn(0, 0, [[0.2, -0.05], [0.4, 0.05], [0.46, 0.17]], 12, { rings: [2], ribs: 6 });
            K.fine().fill(0x5d4a33).face(Array.from({ length: 12 }, (_, i) => { const a = i / 6 * Math.PI; return [Math.cos(a) * 0.43, 0.12, Math.sin(a) * 0.43]; }), null, 0);
            K.person(-0.1, 0.1, 0, 0.55, AC.blue).col(AC.trunk).seg(0, 0.45, 0.08, 0.8, -0.02, 0.4);
        },
        //  Phà cao tốc hai thân: hai tầng khách vách kính, buồng lái, ống khói đôi.
        ferry(K) {
            K.coarse().col(AC.blue);
            for (const s of [-1, 1]) K.extrude([[-0.95, s * 0.46], [0.8, s * 0.44], [1.02, s * 0.34], [0.8, s * 0.24], [-0.95, s * 0.24]], -0.05, 0.2);
            const deck = (u0, u1, n, b, y, h, f) => { K.coarse().col(AC.line).fill(f).extrude([[u0, -b], [u1, -b], [n, -b * 0.45], [n, b * 0.45], [u1, b], [u0, b]], y, h); };
            deck(-0.92, 0.72, 0.95, 0.45, 0.15, 0.04, 0xcfcabc); deck(-0.88, 0.62, 0.84, 0.41, 0.19, 0.19, 0xdad6ca); deck(-0.78, 0.5, 0.64, 0.37, 0.38, 0.16, 0xdad6ca);
            K.box(0.3, 0, 0.3, 0.42, 0.54, 0.14).fine().col(AC.glass);
            for (const [u0, u1, b, y] of [[-0.8, 0.58, 0.413, 0.25], [-0.7, 0.46, 0.373, 0.43]]) for (const s of [-1, 1]) {
                K.fill(FC.dark).plate([[u0, y, s * b], [u1, y, s * b], [u1, y + 0.075, s * b], [u0, y + 0.075, s * b]], [0, y, 0]);
                for (let i = 1; i < 7; i++) K.seg(u0 + (u1 - u0) * i / 7, y, s * b, u0 + (u1 - u0) * i / 7, y + 0.075, s * b);
            }
            K.plate([[0.453, 0.58, -0.18], [0.453, 0.58, 0.18], [0.453, 0.65, 0.18], [0.453, 0.65, -0.18]], [0, 0.6, 0]);
            K.col(AC.red); for (const s of [-0.2, 0.2]) K.box(-0.5, s, 0.14, 0.1, 0.54, 0.16);
            K.col(AC.detail).seg(0.22, 0.68, 0, 0.18, 0.95, 0).seg(0.12, 0.84, -0.08, 0.12, 0.84, 0.08);
        },
        gondola(K) {
            K.coarse().col(AC.detail).fill(0x2f3436).hull([[-1.2, 0, 0.42, 0.2], [-0.65, 0.17, 0.16, -0.04], [0.6, 0.18, 0.15, -0.04], [1.2, 0, 0.42, 0.2]], { deck: 0x7a4038 });
            K.col(AC.warm).poly([[1.2, 0.4, 0], [1.24, 0.62, 0], [1.14, 0.66, 0]]);
            K.fine().col(AC.red).box(0.05, 0, 0.3, 0.22, 0.1, 0.12).person(-0.8, 0.14, 0, 0.85, AC.blue).col(AC.trunk).seg(-0.75, 0.75, 0.1, -1.3, 0.0, 0.5);
        },
        //  Máy bay thân hẹp: thân trụ thuôn, cánh vuốt sau có cánh lái chót, hai động cơ, càng.
        plane(K) {
            const y = 0.12, prof = [[-1.0, 0.012, 0.045], [-0.8, 0.05, 0.02], [-0.55, 0.078, 0], [0.72, 0.078, 0], [0.88, 0.056, -0.008], [0.97, 0.028, -0.014], [1.0, 0.004, -0.016]], N = prof.length - 1;
            K.coarse().col(AC.line).fill(0xe0ddd2).surf((s, t) => { const p = prof[Math.round(s * N)], a = t * Math.PI * 2; return [p[0], y + p[2] + Math.sin(a) * p[1], Math.cos(a) * p[1]]; }, N, 10, 0, 5, [0, y, 0]);
            K.poly(prof.map(p => [p[0], y + p[2] + p[1], 0]));
            const wing = (q, h) => { const c = [0, q[0][1] - 1, 0]; K.fill(0xc9c6bb).face(q, c, 0).poly(q, true).cast(q); K.fill(0x9f9d94).face(q.map(p => [p[0], p[1] - h, p[2]]), [0, 9, 0], 0); };
            for (const s of [-1, 1]) {
                wing([[0.3, y - 0.03, s * 0.06], [-0.1, y + 0.03, s * 0.93], [-0.22, y + 0.03, s * 0.93], [-0.12, y - 0.03, s * 0.06]], 0.015);
                wing([[-0.72, y + 0.03, s * 0.04], [-0.88, y + 0.05, s * 0.33], [-0.97, y + 0.05, s * 0.33], [-0.9, y + 0.03, s * 0.03]], 0.01);
                K.col(AC.blue).plate([[-0.1, y + 0.03, s * 0.93], [-0.22, y + 0.03, s * 0.93], [-0.27, y + 0.12, s * 0.96], [-0.21, y + 0.12, s * 0.96]]);
                K.fine().col(AC.detail).fill(0xb9b6ab).surf((a, b) => { const t = b * Math.PI * 2, r = 0.042 - 0.012 * a; return [0.24 - 0.2 * a, y - 0.062 + Math.sin(t) * r, s * 0.33 + Math.cos(t) * r]; }, 2, 8, 2, 0, [0.14, y - 0.062, s * 0.33]);
                K.col(AC.glass).seg(-0.5, y + 0.018, s * 0.079, 0.7, y + 0.018, s * 0.079).col(AC.detail).fill(FC.dark).box(-0.05, s * 0.09, 0.05, 0.025, 0, 0.05);
                K.coarse().col(AC.line);
            }
            K.col(AC.blue).plate([[-0.7, y + 0.07, 0], [-0.93, y + 0.33, 0], [-1.02, y + 0.33, 0], [-0.94, y + 0.05, 0]]);
            K.fine().col(AC.star).seg(-0.8, y + 0.18, 0.003, -0.94, y + 0.24, 0.003).col(AC.detail).fill(FC.dark).box(0.76, 0, 0.04, 0.02, 0, 0.05).col(AC.glass).seg(0.88, y + 0.03, -0.035, 0.88, y + 0.03, 0.035);
        },
        //  Cabin cáp treo ba dây: hộp kính bo cạnh, sàn và nóc đậm, càng treo.
        cabin(K) {
            K.coarse().col(AC.warm).fill(FC.glass).extrude([[-0.45, -0.2], [-0.35, -0.3], [0.35, -0.3], [0.45, -0.2], [0.45, 0.2], [0.35, 0.3], [-0.35, 0.3], [-0.45, 0.2]], -0.88, 0.5);
            K.col(AC.warm).box(0, 0, 0.8, 0.54, -0.98, 0.1).box(0, 0, 0.8, 0.54, -0.38, 0.08);
            K.fine().col(AC.detail); for (const s of [-0.302, 0.302]) for (const u of [-0.12, 0.12]) K.seg(u, -0.88, s, u, -0.38, s);
            K.coarse().fill(FC.dark).seg(0, -0.3, 0, 0, 0.02, 0).block(0, 0, 0.05, 0.05, -0.3, 0.3).box(0, 0, 0.5, 0.07, 0, 0.07);
        }
    };

    /*  ĐỘI XE: n bản của một mẫu cùng chạy. Nét đi qua một bể nét ghi lại mỗi khung;
        mặt đặc vẽ MỘT lần cho cả đội, ma trận từng chiếc là thuộc tính m0…m3 của lưới.
        Không dùng InstancedMesh: three r171 ghi số chiếc vào mã shader, mỗi đội thành một
        chương trình vẽ riêng (~1 MB) dù giống hệt nhau. */
    //  Lưới mặt đặc vẽ n lần, ma trận mỗi lần ở `e` (16 số). Vật tự sửa đỉnh mỗi khung (chim, cá voi) cũng
    //  đi lối này với một ma trận đơn vị, để dùng chung chương trình vẽ với các đội tàu.
    function teamMesh(src, e = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1])) {
        const g = new THREE.InstancedBufferGeometry(), ib = new THREE.InstancedInterleavedBuffer(e, 16, 1).setUsage(THREE.DynamicDrawUsage);
        for (const k in src.attributes) g.setAttribute(k, src.attributes[k]);
        g.setIndex(src.index);
        for (let k = 0; k < 4; k++) g.setAttribute('m' + k, new THREE.InterleavedBufferAttribute(ib, 4, k * 4));
        g.instanceCount = e.length / 16;
        const M = new THREE.Mesh(g, faceMatI);
        M.frustumCulled = false;
        M.moved = () => { ib.needsUpdate = true; };
        return M;
    }
    function fleet(A, n, build) {
        const T = lineKit();
        T.frame(0, 0, 0, 0); build(T);
        const sh = new Float32Array(T.buf[0].p.concat(T.buf[1].p)), sc = T.buf[0].c.concat(T.buf[1].c), per = sh.length / 6;
        const P = linePool(n * per, i => { const k = i % per * 4; return [sc[k], sc[k + 1], sc[k + 2], sc[k + 3]]; });
        const v0 = T.tri[0].p.length / 3, g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(T.tri[0].p.concat(T.tri[1].p)), 3));
        g.setAttribute('rgba', new THREE.BufferAttribute(new Uint8Array(T.tri[0].c.concat(T.tri[1].c)), 4, true));
        g.setIndex(new THREE.BufferAttribute(new Uint16Array(T.tri[0].i.concat(T.tri[1].i.map(i => i + v0))), 1));
        S.geoBytes += geoBytes(g);
        const e = new Float32Array(n * 16), M = teamMesh(g, e);
        for (let i = 15; i < e.length; i += 16) e[i] = 1;
        A.group.add(P.mesh); A.group.add(M);
        return {
            line: P.mesh,
            set(i, x, y, z, hx, hz, s) {
                pen.at(P.arr, i * per * 6).frame(x, y, z, hx, hz, s).shape(sh);
                const o = i * 16;
                e[o] = hx * s; e[o + 2] = hz * s; e[o + 5] = s; e[o + 8] = -hz * s; e[o + 10] = hx * s;
                e[o + 12] = x; e[o + 13] = y; e[o + 14] = z;
            },
            moved() { P.moved(); M.moved(); }
        };
    }

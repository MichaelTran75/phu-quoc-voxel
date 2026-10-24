    /* ════════ DU LỊCH ════════ */

    /*  VÒNG ĐU QUAY (VinWonders). Hai vành giàn, nan hoa cáp, trục, hai khung chữ
        A có giằng, sàn đón khách. Mặt bánh xe quay ra biển. Phần quay là một nhóm
        riêng xoay quanh trục; cabin là bể nét tính lại mỗi khung để LUÔN THẲNG
        ĐỨNG như cabin thật — bản trước cabin quay nghiêng theo vành. */
    function ferrisWheel(K, A, s, R) {
        const yaw = dirTo(s.px, s.py, false) - Math.PI / 2;
        const base = footY(s.px, s.py, 4), hubH = R * 1.12, t = R * 0.085, legX = R * 0.6, zL = t + R * 0.14;
        K.frame(s.x, base, s.z, yaw).coarse().col(AC.line);
        for (const zs of [-1, 1]) {
            const z = zs * zL, za = zs * (t + 0.12);
            K.seg(-legX, 0, z, 0, hubH, za).seg(legX, 0, z, 0, hubH, za)
                .seg(-legX * 0.64, hubH * 0.36, z * 0.92, legX * 0.64, hubH * 0.36, z * 0.92);
            K.fine().col(AC.detail, 0.8);
            for (const sx of [-1, 1]) {              // chân giàn: thanh thứ hai + bậc chéo
                const ix = sx * legX * 0.86;
                K.seg(ix, 0, z, 0, hubH * 0.94, za);
                for (let i = 0; i < 6; i++) {
                    const f0 = i / 6, f1 = (i + 1) / 6;
                    K.seg(sx * legX * (1 - f0), hubH * f0, z + (za - z) * f0, ix * (1 - f1), hubH * 0.94 * f1, z + (za - z) * f1);
                }
            }
            K.coarse().col(AC.line);
        }
        K.seg(0, hubH, -zL * 0.95, 0, hubH, zL * 0.95);                         // trục
        K.rect(-R * 0.86, -zL - 0.7, R * 0.86, zL + 0.7, 0.05);                 // sàn
        K.fine().col(AC.detail, 0.85);
        for (const sx of [-1, 1]) K.seg(sx * legX, 0, -zL, sx * legX * 0.5, hubH * 0.5, zL).seg(sx * legX, 0, zL, sx * legX * 0.5, hubH * 0.5, -zL);
        K.box(0, 0, R * 0.55, t * 2 + 0.7, 0.05, R * 0.1).rect(-R * 0.36, -t - 0.6, R * 0.36, t + 0.6, R * 0.12);
        for (let i = 0; i < 5; i++) K.seg(-R * 0.3, 0.3, zL + 0.9 + i * 0.35, R * 0.3, 0.3, zL + 0.9 + i * 0.35);   // rào xếp hàng

        //  Phần quay — dựng trong hệ của chính nó (tâm trục ở gốc).
        const W = lineKit(), N = 48, Ri = R * 0.9, KS = 16;
        W.coarse().col(AC.line);
        for (const z of [-t, t]) W.vring(0, 0, z, R, N);
        for (let i = 0; i < KS; i++) {
            const a = i / KS * Math.PI * 2;
            for (const z of [-t, t]) W.seg(Math.cos(a) * R * 0.07, Math.sin(a) * R * 0.07, z * 0.55, Math.cos(a) * R, Math.sin(a) * R, z);
        }
        W.fine().col(AC.detail, 0.8);
        for (const z of [-t, t]) {
            W.vring(0, 0, z, Ri, N);
            for (let i = 0; i < N; i++) {           // giàn tam giác giữa vành ngoài và vành trong
                const a0 = i / N * Math.PI * 2, a1 = (i + 0.5) / N * Math.PI * 2;
                W.seg(Math.cos(a0) * R, Math.sin(a0) * R, z, Math.cos(a1) * Ri, Math.sin(a1) * Ri, z);
                W.seg(Math.cos(a1) * Ri, Math.sin(a1) * Ri, z, Math.cos(a0 + Math.PI * 2 / N) * R, Math.sin(a0 + Math.PI * 2 / N) * R, z);
            }
            W.vring(0, 0, z * 0.55, R * 0.07, 10);
        }
        for (let i = 0; i < N; i += 3) { const a = i / N * Math.PI * 2; W.seg(Math.cos(a) * R, Math.sin(a) * R, -t, Math.cos(a) * R, Math.sin(a) * R, t); }
        W.col(AC.warm);
        for (let i = 0; i < N; i += 2) W.vring(0, 0, t + 0.02, R * 1.012, 1, i / N * Math.PI * 2, (i + 1) / N * Math.PI * 2);
        const [wc, wf] = kitMeshes(W);
        const spin = new THREE.Group(), hub = new THREE.Group();
        if (wc) spin.add(wc);
        if (wf) { spin.add(wf); A.fine.push(wf); }
        hub.add(spin);
        hub.position.set(s.x, base + hubH, s.z);
        hub.rotation.y = -yaw;                   // three quay ngược chiều quy ước của bộ nét
        A.group.add(hub);

        //  Cabin luôn thẳng đứng: 16 cabin × (8 nét vỏ + 1 thanh treo).
        const G = 16, w = R * 0.065, h = R * 0.08;
        const P = linePool(G * 9, () => rgba(AC.warm, 0.95));
        const cy = Math.cos(yaw), sy = Math.sin(yaw), wx0 = s.x, wy0 = base + hubH, wz0 = s.z;
        const OUT = [];                          // vỏ cabin: bát giác bo tròn, treo dưới chốt
        for (let i = 0; i < 8; i++) {
            const a = (i + 0.5) / 8 * Math.PI * 2;
            OUT.push(Math.cos(a) * w, -h * 1.35 + Math.sin(a) * h);
        }
        A.group.add(P.mesh);
        const a = P.arr;
        //  Mỗi cabin: thanh treo + 8 cạnh vỏ, viết thành 9 cặp điểm (x dọc mặt bánh xe,
        //  y lên) rồi ghi thẳng ra thế giới — không gọi hàm cho từng nét.
        const CAP = [0, 0, 0, -h * 0.35];
        for (let i = 0; i < 8; i++) { const j = (i + 1) % 8; CAP.push(OUT[i * 2], OUT[i * 2 + 1], OUT[j * 2], OUT[j * 2 + 1]); }
        A.upd.push(tt => {
            const ang = -tt * 0.12;
            let o = 0;
            for (let g = 0; g < G; g++) {
                const phi = g / G * Math.PI * 2 + ang, lx = Math.cos(phi) * R, ly = Math.sin(phi) * R;
                for (let k = 0; k < CAP.length; k += 2, o += 3) {
                    const x = lx + CAP[k];
                    a[o] = wx0 + cy * x; a[o + 1] = wy0 + ly + CAP[k + 1]; a[o + 2] = wz0 + sy * x;
                }
            }
            P.mesh.geometry.attributes.position.needsUpdate = true;
            spin.rotation.z = ang;
        });
    }


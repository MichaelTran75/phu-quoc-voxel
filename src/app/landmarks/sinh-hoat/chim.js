    /*  ĐÀN CHIM — nhàn biển bay đội hình chữ V. Mỗi con có thân thoi, đuôi chẻ, hai
        cánh ba đốt (vai, khuỷu, mút) phẳng màu trắng ngà, mút sẫm. Góc từng đốt
        nối nhau nên sải cánh giữ nguyên chiều dài; vỗ vài nhịp rồi xoè cánh lượn.
        Cả đàn là MỘT lưới và MỘT bể nét, ghi đè tại chỗ mỗi khung. */
    function birdFlocks(A) {
        const NF = 5, PER = 9, N = NF * PER, F = [], NV = 20, NL = 10;
        _sd = 4242;
        for (let i = 0; i < NF; i++)
            F.push({ cx: rnd(-360, 360), cz: rnd(-800, 800), r: rnd(70, 190), y: rnd(28, 46), a: rnd(0, 6.28), sp: rnd(0.05, 0.13) });
        const pos = new Float32Array(N * NV * 3), col = new Uint8Array(N * NV * 4), idx = new Uint16Array(N * 48);
        //  Đỉnh: 0–5 thân (mỏ, hai vai, lưng, hai chót đuôi); mỗi cánh 7: vai T/S, khuỷu T/S, cổ cánh T/S, mút.
        const TRI = [0, 1, 3, 0, 3, 2, 1, 4, 3, 2, 3, 5, 3, 4, 5].concat(...[6, 13].map(k => [k, k + 1, k + 3, k, k + 3, k + 2, k + 2, k + 3, k + 5, k + 2, k + 5, k + 4, k + 4, k + 5, k + 6]));
        for (let b = 0; b < N; b++) {
            for (let i = 0; i < TRI.length; i++) idx[b * TRI.length + i] = b * NV + TRI[i];
            for (let i = 0; i < NV; i++) {
                const w = i < 6 ? -1 : (i - 6) % 7, h = i === 0 ? 0xc98a3a : w === 6 ? 0x4a4d50 : w === 4 || w === 5 ? 0xa9adaa : w === 1 || w === 3 ? 0xd9d8cf : 0xefece2;
                col.set([h >> 16 & 255, h >> 8 & 255, h & 255, 0], (b * NV + i) * 4);
            }
        }
        const g = new THREE.BufferGeometry(), pa = new THREE.BufferAttribute(pos, 3);
        pa.setUsage(THREE.DynamicDrawUsage);
        g.setAttribute('position', pa); g.setAttribute('rgba', new THREE.BufferAttribute(col, 4, true));
        g.setIndex(new THREE.BufferAttribute(idx.subarray(0, N * TRI.length), 1));
        S.geoBytes += geoBytes(g);
        const M = teamMesh(g), P = linePool(N * NL, () => rgba(0x4a4636, 0.75));
        A.group.add(M); A.group.add(P.mesh);
        //  Nét: mép trước và mép sau hai cánh, hai mép đuôi.
        const LN = [6, 8, 8, 10, 10, 12, 13, 15, 15, 17, 17, 19, 12, 11, 19, 18, 3, 4, 3, 5];
        A.upd.push(tt => {
            const a = P.arr, far = symU(1, 2.3, 2.4);                // nhìn toàn đảo thì đàn chim lớn lên một chút
            let o = 0, v = 0;
            for (let fi = 0; fi < NF; fi++) {
                const f = F[fi], an = f.a + tt * f.sp, bx = f.cx + Math.cos(an) * f.r, bz = f.cz + Math.sin(an) * f.r;
                const hx = -Math.sin(an), hz = Math.cos(an), px = -hz, pz = hx;
                for (let b = 0; b < PER; b++) {
                    const rank = (b + 1) >> 1, side = b === 0 ? 0 : b % 2 ? -1 : 1, id = fi * PER + b, v0 = v;
                    const ph = tt * (4.3 + (id % 3) * 0.25) + b * 0.8, flap = 0.5 + 0.5 * Math.tanh(3 * Math.sin(tt * 0.45 + id * 1.7) + 1.2);
                    const s1 = 0.16 + 0.62 * flap * Math.sin(ph), s2 = s1 - 0.22 + 0.5 * flap * Math.sin(ph - 0.9), s3 = s2 - 0.14 + 0.35 * flap * Math.sin(ph - 1.5);
                    const ox = bx + (-hx * rank * 5.5 + px * side * rank * 4.5) * far, oz = bz + (-hz * rank * 5.5 + pz * side * rank * 4.5) * far;
                    const oy = f.y + Math.sin(tt * 0.9 + b) * 0.6 - 0.22 * flap * Math.sin(ph) * far;
                    const put = (u, y, q) => { pos[v++] = ox + (hx * u + px * q) * far; pos[v++] = oy + y * far; pos[v++] = oz + (hz * u + pz * q) * far; };
                    put(0.95, 0, 0); put(0.25, -0.02, -0.17); put(0.25, -0.02, 0.17); put(0.05, 0.14, 0); put(-1.15, 0.02, -0.24); put(-1.15, 0.02, 0.24);
                    const q1 = 0.95 * Math.cos(s1), y1 = 0.95 * Math.sin(s1), q2 = q1 + 0.85 * Math.cos(s2), y2 = y1 + 0.85 * Math.sin(s2), q3 = q2 + 0.85 * Math.cos(s3), y3 = y2 + 0.85 * Math.sin(s3);
                    for (let sd = -1; sd <= 1; sd += 2) {
                        const k = sd * 0.10;                         // nghiêng cánh vào tâm vòng lượn
                        put(0.4, 0.05, sd * 0.1); put(-0.3, 0.05, sd * 0.1);
                        put(0.62, y1 + k * q1, sd * q1); put(-0.12, y1 + k * q1, sd * q1);
                        put(0.42, y2 + k * q2, sd * q2); put(-0.1, y2 + k * q2, sd * q2);
                        put(-0.35, y3 + k * q3, sd * q3);
                    }
                    for (let i = 0; i < LN.length; i++) { const c = v0 + LN[i] * 3; a[o++] = pos[c]; a[o++] = pos[c + 1]; a[o++] = pos[c + 2]; }
                }
            }
            pa.needsUpdate = true; P.moved();
        });
    }

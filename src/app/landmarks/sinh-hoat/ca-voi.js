    /*  CÁ VOI — thỉnh thoảng một con (đôi khi mẹ dắt con) trồi lên thở, lượn lưng,
        rồi giương đuôi lặn xuống. Thân là 13 vòng trượt dọc một đường lượn cố định
        trong không gian, như đoàn tàu qua đồi: đầu nhô trước, lưng cuộn theo, đuôi
        dựng lên sau cùng. Phần chìm sâu tự thót nhỏ rồi biến mất, nên không cần vật
        liệu trong suốt. Chỗ trồi chọn ngẫu nhiên trên vùng nước trống ĐANG NHÌN THẤY.
        Tất cả là một lưới và một bể nét nhỏ, ghi đè tại chỗ mỗi khung. */
    function whales(A) {
        const NR = 13, NS = 10, NB = 3, FIN = 17, NV = NR * NS + FIN, TAU = Math.PI * 2;
        const RAD = [0.012, 0.05, 0.082, 0.104, 0.114, 0.114, 0.104, 0.088, 0.068, 0.049, 0.033, 0.021, 0.015];
        const pos = new Float32Array(NB * NV * 3), col = new Uint8Array(NB * NV * 4), idx = [];
        const tint = (o, h, k, a) => { col[o] = (h >> 16 & 255) * k; col[o + 1] = (h >> 8 & 255) * k; col[o + 2] = (h & 255) * k; col[o + 3] = a; };
        for (let b = 0; b < NB; b++) {
            const v0 = b * NV;
            for (let i = 0; i < NR; i++) for (let j = 0; j < NS; j++) {
                const up = Math.sin(j / NS * TAU);           // 1 = sống lưng, −1 = bụng
                tint((v0 + i * NS + j) * 4, up < -0.4 && i < 8 ? 0xc9cdc8 : 0x566c7e, up < -0.4 ? 0.9 : 0.82 + 0.32 * Math.max(0, up), up > 0.3 ? 40 : 130);
                if (i < NR - 1) { const p = v0 + i * NS + j, q = v0 + i * NS + (j + 1) % NS; idx.push(p, q, q + NS, p, q + NS, p + NS); }
            }
            const f = v0 + NR * NS;
            for (let i = 0; i < FIN; i++) tint((f + i) * 4, 0x4a5b69, i < 3 ? 1 : 1.08, 60);
            idx.push(f, f + 1, f + 2);                        // vây lưng
            for (const k of [3, 7]) idx.push(f + k, f + k + 1, f + k + 2, f + k, f + k + 2, f + k + 3);           // vây ngực, thuỳ đuôi: mỗi cái hai tam giác
            idx.push(f + 11, f + 12, f + 13, f + 14, f + 15, f + 16);
        }
        //  3 đỉnh vây lưng · 4 thuỳ đuôi trái · 4 thuỳ đuôi phải · 3 + 3 vây ngực.
        const g = new THREE.BufferGeometry(), pa = new THREE.BufferAttribute(pos, 3);
        pa.setUsage(THREE.DynamicDrawUsage);
        g.setAttribute('position', pa); g.setAttribute('rgba', new THREE.BufferAttribute(col, 4, true)); g.setIndex(idx);
        S.geoBytes += geoBytes(g);
        const M = teamMesh(g);
        M.visible = false;
        const NL = 34, P = linePool(NB * NL, () => rgba(AC.line, 0.9));              // nét thân
        const RS = 16, JET = 14, NW = 3 * RS + JET, W = linePool(NB * NW, () => rgba(AC.wake, 0));      // vòng sóng, cột nước
        A.group.add(M); A.group.add(P.mesh); A.group.add(W.mesh);
        P.mesh.visible = W.mesh.visible = false;

        //  Đường lượn: hai gò. Gò đầu lấy hơi, gò sau cuộn lưng (`b.hi` cao hơn = nhảy khỏi mặt nước).
        const LOW = -0.34, X2 = 1.25, RUN = 3.7, SPD = 0.27;
        const hump = (d, c, w) => { const q = (d - c) / w; return Math.exp(-q * q); };
        const H = (d, hi) => LOW + 0.35 * hump(d, 0, 0.42) + hi * hump(d, X2, 0.36);
        const B = Array.from({ length: NB }, () => ({ on: false, x: 0, z: 0, hx: 1, hz: 0, t0: 0, k: 1, hi: 0.5, off: 0 }));
        const pods = [{ next: 5, rest: 60, bodies: [B[0], B[1]] }, { next: 45, rest: 110, bodies: [B[2]] }];
        const U = new Float32Array(NR), Y = new Float32Array(NR), dir = new THREE.Vector3();
        const size = () => symU(4.6, 27, 74);

        //  Tìm chỗ trồi trong khung nhìn: bắn vài điểm ngẫu nhiên xuống mặt biển.
        function place(b) {
            const s = size(), y = SEA_Y();
            camera.getWorldDirection(dir);
            if (dir.y > -0.05) return false;
            for (let n = 0; n < 14; n++) {
                _fv.set(Math.random() * 1.5 - 0.75, Math.random() * 1.4 - 0.7, 0).unproject(camera);
                const q = (y - _fv.y) / dir.y, x = _fv.x + dir.x * q, z = _fv.z + dir.z * q, a = Math.random() * TAU, hx = Math.cos(a), hz = Math.sin(a);
                let ok = true;
                for (let d = -0.9; ok && d <= 0.91; d += 0.6) ok = openSea(x + hx * d * s, z + hz * d * s, s * 0.55);
                for (let i = 0; ok && i < SHIPS.length; i++) ok = Math.hypot(SHIPS[i][0] - x, SHIPS[i][1] - z) > s * 1.5 + 20;
                for (const o of B) if (ok && o.on) ok = Math.hypot(o.x - x, o.z - z) > s * 3;
                if (!ok) continue;
                b.x = x - hx * 0.65 * s; b.z = z - hz * 0.65 * s; b.hx = hx; b.hz = hz;
                return true;
            }
            return false;
        }
        function start(b, tt, k, hi, off) { b.on = true; b.t0 = tt; b.k = k; b.hi = hi; b.off = off; }

        const hide = i => {
            pos.fill(0, i * NV * 3, (i + 1) * NV * 3);
            P.arr.fill(0, i * NL * 6, (i + 1) * NL * 6); W.arr.fill(0, i * NW * 6, (i + 1) * NW * 6);
        };
        function body(b, i, tt, sz) {
            const s = sz * b.k, y0 = SEA_Y(), D = -0.75 + (tt - b.t0) * SPD / Math.sqrt(b.k), hx = b.hx, hz = b.hz, off = b.off * sz;
            if (D > RUN) { b.on = false; hide(i); return; }
            const bx = b.x - hz * off, bz = b.z + hx * off;
            //  Vị trí từng vòng: lùi dọc đường lượn theo đúng chiều dài thân.
            let d = D;
            for (let r = 0; r < NR; r++) {
                U[r] = d; Y[r] = H(d, b.hi);
                for (let q = 0; q < 3; q++) { const m = (H(d, b.hi) - H(d - 0.02, b.hi)) / 0.02; d -= 1 / (NR - 1) / 3 / Math.sqrt(1 + m * m); }
            }
            const v = (o, u, y, q) => { pos[o] = bx + (hx * u - hz * q) * s; pos[o + 1] = y0 + y * s; pos[o + 2] = bz + (hz * u + hx * q) * s; };
            const thin = y => Math.max(0, Math.min(1, (y + 0.30) / 0.16));
            const v0 = i * NV * 3;
            for (let r = 0; r < NR; r++) {
                const a = Math.max(0, r - 1), c = Math.min(NR - 1, r + 1), tu = U[a] - U[c], ty = Y[a] - Y[c], l = Math.hypot(tu, ty) || 1, nu = -ty / l, ny = tu / l, w = RAD[r] * thin(Y[r]);
                for (let j = 0; j < NS; j++) { const t = j / NS * TAU, up = Math.sin(t) * w * (r < 3 ? 0.8 : 1), sd = Math.cos(t) * w; v(v0 + (r * NS + j) * 3, U[r] + nu * up, Y[r] + ny * up, sd); }
            }
            //  Vây: đặt theo tiếp tuyến tại vòng gắn vây.
            const fin = (o, r, along, up, q) => {
                const a = Math.max(0, r - 1), c = Math.min(NR - 1, r + 1), tu = U[a] - U[c], ty = Y[a] - Y[c], l = Math.hypot(tu, ty) || 1, e = thin(Y[r]);
                v(o, U[r] + (tu / l * along - ty / l * up) * e, Y[r] + (ty / l * along + tu / l * up) * e, q * e);
            };
            const f = v0 + NR * NS * 3;
            fin(f, 8, 0.05, 0.06, 0); fin(f + 3, 8, -0.05, 0.125, 0); fin(f + 6, 8, -0.045, 0.055, 0);
            for (const [k, sg] of [[9, -1], [21, 1]]) { fin(f + k, 12, 0.03, 0, 0); fin(f + k + 3, 12, -0.035, 0.012, sg * 0.11); fin(f + k + 6, 12, -0.12, 0.022, sg * 0.19); fin(f + k + 9, 12, -0.055, 0, 0); }
            for (const [k, sg] of [[33, 1], [42, -1]]) { fin(f + k, 3, 0.02, -0.05, sg * 0.09); fin(f + k + 3, 4, 0.0, -0.06, sg * 0.1); fin(f + k + 6, 5, -0.03, -0.1, sg * 0.25); }
            //  Nét: sống lưng, hai mép miệng, viền vây và đuôi — nối các đỉnh đã có.
            const A6 = P.arr; let o = i * NL * 6;
            const ln = (p, q) => { for (let k = 0; k < 3; k++) { A6[o + k] = pos[p + k]; A6[o + 3 + k] = pos[q + k]; } o += 6; };
            const at = (r, j) => v0 + (r * NS + j) * 3;
            for (let r = 0; r < 4; r++) { ln(at(r, 0), at(r + 1, 0)); ln(at(r, 5), at(r + 1, 5)); }          // miệng
            for (let r = 4; r < NR - 1; r++) { ln(at(r, 0), at(r + 1, 0)); ln(at(r, 5), at(r + 1, 5)); }     // hông
            ln(f, f + 3); ln(f + 3, f + 6);
            for (const k of [9, 21]) { ln(f + k, f + k + 3); ln(f + k + 3, f + k + 6); ln(f + k + 6, f + k + 9); }
            o = (i + 1) * NL * 6;
            //  Vòng sóng lan ở ba chỗ thân cắt mặt nước; cột nước khi lấy hơi, tia bắn khi lao xuống.
            const Q = W.arr, C = W.col; let w = i * NW;
            const ring = (cu, born) => {
                const e = (D - born) / 0.95, on = e > 0 && e < 1, r = 0.07 + 0.42 * Math.sqrt(Math.max(0, e)), al = on ? 235 * (1 - e) * Math.min(1, e * 8) : 0;
                for (let k = 0; k < RS; k++, w++) {
                    const a = k / RS * TAU, c = (k + 0.8) / RS * TAU, z = w * 6;
                    if (on) { Q[z] = bx + (hx * (cu + Math.cos(a) * r) - hz * Math.sin(a) * r * 0.8) * s; Q[z + 1] = y0 + 0.03; Q[z + 2] = bz + (hz * (cu + Math.cos(a) * r) + hx * Math.sin(a) * r * 0.8) * s; Q[z + 3] = bx + (hx * (cu + Math.cos(c) * r) - hz * Math.sin(c) * r * 0.8) * s; Q[z + 4] = y0 + 0.03; Q[z + 5] = bz + (hz * (cu + Math.cos(c) * r) + hx * Math.sin(c) * r * 0.8) * s; }
                    else Q.fill(0, z, z + 6);
                    C[w * 4 + 3] = al;
                }
            };
            ring(-0.1, -0.12); ring(X2 + 0.3, X2 + 0.3); ring(X2 + 0.42, X2 + 1.35);
            const dive = D > X2 + 0.2, e = dive ? (D - X2 - 0.25) / 0.45 : (D - 0.12) / 0.62, on = e > 0 && e < 1 && (!dive || b.hi > 0.6), cu = dive ? X2 + 0.36 : 0.02, vy = dive ? 0.95 : 3.0, vr = dive ? 0.36 : 0.2;
            for (let k = 0; k < JET; k++, w++) {
                const z = w * 6, a = k * 2.4, p = vr * (0.35 + (k % 4) / 4), up = vy * (0.72 + (k * 7 % 5) / 16), t1 = e, t0 = Math.max(0, e - 0.3);
                if (on) for (let h = 0; h < 2; h++) {
                    const t = h ? t1 : t0, u = cu + Math.cos(a) * p * t, q = Math.sin(a) * p * t, yy = Math.max(0, (dive ? 0 : 0.09) + up * 0.5 * t * (1 - t) * (dive ? 1.4 : 1.5));
                    Q[z + h * 3] = bx + (hx * u - hz * q) * s; Q[z + h * 3 + 1] = y0 + 0.03 + yy * s; Q[z + h * 3 + 2] = bz + (hz * u + hx * q) * s;
                } else Q.fill(0, z, z + 6);
                C[w * 4 + 3] = on ? 240 * (1 - e * e) : 0;
            }
        }
        A.upd.push(tt => {
            for (const p of pods) {
                if (tt < p.next || p.bodies.some(b => b.on)) continue;
                const b = p.bodies[0];
                if (!place(b)) { p.next = tt + 3; continue; }
                start(b, tt, 1, Math.random() < 0.4 ? 0.95 : 0.5, 0);
                const c = p.bodies[1];
                if (c && Math.random() < 0.5) { c.x = b.x - b.hx * 0.3 * size(); c.z = b.z - b.hz * 0.3 * size(); c.hx = b.hx; c.hz = b.hz; start(c, tt + 0.8, 0.5, 0.5, 0.3); }
                p.next = tt + p.rest * (1 + Math.random() * 0.8);
            }
            const on = B.some(b => b.on), was = M.visible;
            M.visible = P.mesh.visible = W.mesh.visible = on;
            if (!on && !was) return;
            const sz = size();
            for (let i = 0; i < NB; i++) if (B[i].on) body(B[i], i, tt, sz);
            pa.needsUpdate = true; P.moved(); W.moved(); W.tinted();
        });
        A.whales = { B, pods, start, place };
    }

    /*  BÓNG ĐỔ CỦA CÔNG TRÌNH. Mặt trời và công trình đều đứng yên nên bóng tính một
        lần lúc dựng: mỗi khối lồi chiếu theo hướng nắng SUN xuống mặt đất thành một
        đa giác lồi, rồi cắt theo từng Ô KHỐI và đặt lên đúng nóc ô đó — bóng gập
        theo bậc địa hình, không lơ lửng. Bóng là lớp tối trong suốt: hai mảnh chồng
        nhau sẽ tối gấp đôi, nên trong mỗi ô mảnh sau được TRỪ đi mọi mảnh trước. */
    //  Cắt đa giác phẳng p = [x, z, …] giữ phần s·(n·q − d) ≤ 0.
    function clipHalf(p, nx, nz, d, s) {
        const out = [], n = p.length;
        for (let i = 0; i < n; i += 2) {
            const j = (i + 2) % n, a = s * (p[i] * nx + p[i + 1] * nz - d), b = s * (p[j] * nx + p[j + 1] * nz - d);
            if (a <= 0) out.push(p[i], p[i + 1]);
            if ((a < 0 && b > 0) || (a > 0 && b < 0)) { const t = a / (a - b); out.push(p[i] + (p[j] - p[i]) * t, p[i + 1] + (p[j + 1] - p[i + 1]) * t); }
        }
        return out;
    }
    const areaOf = p => { let s = 0; for (let i = 0, n = p.length; i < n; i += 2) { const j = (i + 2) % n; s += p[i] * p[j + 1] - p[j] * p[i + 1]; } return s / 2; };
    //  Bao lồi, ngược chiều kim đồng hồ (Andrew).
    function hull2(P) {
        P.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
        const half = L => { const o = []; for (const p of L) { while (o.length > 1) { const a = o[o.length - 2], b = o[o.length - 1]; if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 1e-9) break; o.pop(); } o.push(p); } o.pop(); return o; };
        return half(P).concat(half(P.slice().reverse()));
    }
    function shadowMeshes(hp, hn) {
        const kx = -SUN[0] / SUN[1], kz = -SUN[2] / SUN[1], st = S.step, cells = new Map(), MIN = 4e-4;
        const topOf = (i, j) => isLand(i * st, j * st) ? groundY(i * st, j * st) : SEA_Y();
        const polys = [];
        let at = 0;
        for (const len of hn) {
            const w = hp.subarray(at, at += len);
            let cx = 0, cz = 0;
            const n = w.length / 3;
            for (let i = 0; i < w.length; i += 3) { cx += w[i] / n; cz += w[i + 2] / n; }
            const g = topOf(Math.round((cx + CX) / st), Math.round((cz + CZ) / st)), Q = [];
            for (let i = 0; i < w.length; i += 3) { const h = Math.max(0, w[i + 1] - g); Q.push([w[i] + kx * h + CX, w[i + 2] + kz * h + CZ]); }
            const p = hull2(Q).flat();
            if (p.length < 6) continue;
            const a = areaOf(p);
            if (a > 0.003) polys.push({ p, a });
        }
        //  Mảnh to trước: mảnh nhỏ nằm lọt trong thì mất ngay ở phép trừ đầu tiên.
        polys.sort((a, b) => b.a - a.a);
        const pos = [], idx = [];
        for (const { p } of polys) {
            let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
            for (let i = 0; i < p.length; i += 2) { x0 = Math.min(x0, p[i]); x1 = Math.max(x1, p[i]); z0 = Math.min(z0, p[i + 1]); z1 = Math.max(z1, p[i + 1]); }
            for (let j = Math.round(z0 / st); j <= Math.round(z1 / st); j++) for (let i = Math.round(x0 / st); i <= Math.round(x1 / st); i++) {
                let q = clipHalf(p, 1, 0, (i + 0.5) * st, 1); q = clipHalf(q, 1, 0, (i - 0.5) * st, -1);
                q = clipHalf(q, 0, 1, (j + 0.5) * st, 1); q = clipHalf(q, 0, 1, (j - 0.5) * st, -1);
                if (q.length < 6 || areaOf(q) < MIN) continue;
                const key = j * 4096 + i;
                let c = cells.get(key);
                if (!c) cells.set(key, c = { y: topOf(i, j) + 0.035, L: [] });
                let part = [q];
                for (const o of c.L) {
                    const next = [];
                    for (let r of part) {
                        for (let e = 0, m = o.length; e < m && r.length >= 6; e += 2) {       // phần nằm ngoài từng cạnh của o
                            const f = (e + 2) % m, nx = o[f + 1] - o[e + 1], nz = o[e] - o[f], d = o[e] * nx + o[e + 1] * nz;
                            const outp = clipHalf(r, nx, nz, d, -1);
                            if (outp.length >= 6 && areaOf(outp) > MIN) next.push(outp);
                            r = clipHalf(r, nx, nz, d, 1);
                        }
                    }
                    part = next;
                    if (!part.length) break;
                }
                if (part.length) c.L.push(q);
                for (const r of part) {
                    const v = pos.length / 3;
                    for (let e = 0; e < r.length; e += 2) pos.push(r[e] - CX, c.y, r[e + 1] - CZ);
                    for (let e = 2; e < r.length / 2; e++) idx.push(v, v + e - 1, v + e);
                }
            }
        }
        return faceMeshes(pos, null, idx, shadowMat, 0, 1);
    }

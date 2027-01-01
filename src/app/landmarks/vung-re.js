    /*  VÙNG RÊ: con trỏ đang ở trên công trình nào. Lúc dựng, `spot` giao mọi nét và mặt của một
        nơi cho HIT.mark; chúng được rải xuống lưới ô HIT_C đơn vị, mỗi ô giữ nơi cao nhất cùng
        khoảng cao độ [đáy, đỉnh] — có đáy thì dây cáp treo không thành bức màn xuống tận biển.
        Cất thành bốn mảng xếp theo ô (dò nhị phân), vài trăm KB cho cả đảo. */
    const HIT_C = 0.5, HIT_W = 2 * CX / HIT_C, HIT_Q = 32, HIT_PX = 7;
    const HIT = {
        raw: new Map(), key: null, who: null, lo: null, hi: null, top: 0, pos: new THREE.Vector3(),      // pos: chỗ vừa trúng
        cell: (x, z) => Math.floor((z + CZ) / HIT_C) * HIT_W + Math.floor((x + CX) / HIT_C),
        put(w, x, y, z) {
            if (Math.abs(x) >= CX || Math.abs(z) >= CZ) return;
            const k = HIT.cell(x, z), o = HIT.raw.get(k);
            if (!o) { HIT.raw.set(k, [w, y, y]); return; }
            if (o[0] === w) { if (y < o[1]) o[1] = y; if (y > o[2]) o[2] = y; }
            else if (y > o[2]) { o[0] = w; o[1] = o[2] = y; }
        },
        line(w, a, b) {
            const n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[2] - a[2])) / HIT_C * 2) || 1;
            for (let i = 0; i <= n; i++) { const t = i / n; HIT.put(w, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t); }
        },
        //  Một nơi: nét thô + nét mịn, mặt đặc, và nhóm con tĩnh (vành đu quay…) kể từ con thứ c0.
        mark(it, K, A, c0) {
            const w = INFRA.indexOf(it), at = (p, i) => [p[i], p[i + 1], p[i + 2]];
            if (w < 0) return;
            for (const l of [0, 1]) {
                const b = K.buf[l].p, t = K.tri[l];
                for (let i = 0; i < b.length; i += 6) HIT.line(w, at(b, i), at(b, i + 3));
                for (let i = 0; i < t.i.length; i += 3) {
                    const a = at(t.p, t.i[i] * 3), e = at(t.p, t.i[i + 1] * 3), f = at(t.p, t.i[i + 2] * 3);
                    const n = Math.ceil(Math.max(Math.hypot(e[0] - a[0], e[2] - a[2]), Math.hypot(f[0] - a[0], f[2] - a[2])) / HIT_C * 2) || 1;
                    for (let u = 0; u <= n; u++) HIT.line(w, a.map((v, k) => v + (e[k] - v) * u / n), a.map((v, k) => v + (f[k] - v) * u / n));
                }
            }
            for (const o of A.group.children.slice(c0)) o.traverse(m => {
                const p = m.userData.seg;
                if (!p) return;
                for (let i = 0; i < p.length; i += 6) HIT.line(w, _fv.fromArray(p, i).applyMatrix4(m.matrixWorld).toArray(), _fv.fromArray(p, i + 3).applyMatrix4(m.matrixWorld).toArray());
            });
        },
        seal() {
            const k = Uint32Array.from(HIT.raw.keys()).sort(), q = v => Math.max(0, Math.min(65535, Math.round(v * HIT_Q)));
            const d = [k, new Uint8Array(k.length), new Uint16Array(k.length), new Uint16Array(k.length)];
            k.forEach((c, i) => { const o = HIT.raw.get(c); d[1][i] = o[0]; d[2][i] = q(o[1]); d[3][i] = q(o[2]); });
            HIT.raw.clear();
            HIT.load(d);
        },
        load(d) {
            [HIT.key, HIT.who, HIT.lo, HIT.hi] = d;
            HIT.top = HIT.hi.reduce((a, b) => Math.max(a, b), 0) / HIT_Q + 0.1;
        },
        find(c) {
            const K = HIT.key;
            let a = 0, b = K.length - 1;
            while (a <= b) { const m = a + b >> 1; if (K[m] === c) return m; if (K[m] < c) a = m + 1; else b = m - 1; }
            return -1;
        },
        on: i => { const it = INFRA[HIT.who[i]]; return S.show[LAYER_OF(it)] ? it : null; },
        /*  (px, py): điểm trên màn hình; `hit`: kết quả pick() ở đó — mặt đất, mặt biển chặn tia.
            Dò đúng tia trước. Nhìn xa, cả công trình chỉ vài điểm ảnh, nên trượt thì lấy ô gần
            nhất trong vòng HIT_PX điểm ảnh quanh chỗ tia chạm đất. */
        at(px, py, hit) {
            if (!HIT.key || !hit) return null;
            _o.set(px / VW * 2 - 1, -py / VH * 2 + 1, 0.5).unproject(camera);
            _d.set(0, 0, -1).transformDirection(camera.matrixWorld);
            const gy = hit.land ? hit.top : SEA_Y(), flat = Math.hypot(_d.x, _d.z), pad = 0.06;
            const t0 = (HIT.top - _o.y) / _d.y, t1 = (gy - 0.1 - _o.y) / _d.y, n = Math.min(6000, Math.ceil((t1 - t0) * Math.max(flat, 0.2) / HIT_C * 2)), dt = (t1 - t0) / n;
            for (let i = 0, last = -1, at = -1; i < n; i++) {
                const t = t0 + (i + 0.5) * dt, x = _o.x + _d.x * t, z = _o.z + _d.z * t;
                if (Math.abs(x) >= CX || Math.abs(z) >= CZ) continue;
                const c = HIT.cell(x, z), y = _o.y + _d.y * t, h = Math.abs(_d.y * dt) / 2 + pad;
                if (c !== last) { last = c; at = HIT.find(c); }
                if (at < 0 || y - h > HIT.hi[at] / HIT_Q || y + h < HIT.lo[at] / HIT_Q) continue;
                const it = HIT.on(at);
                if (it) { HIT.pos.set(x, y, z); return it; }
            }
            const R = Math.min(60, Math.round(HIT_PX * 2 * FRUSTUM / camera.zoom / VH / HIT_C));
            if (R < 2) return null;
            const t = (gy - _o.y) / _d.y, c = HIT.cell(_o.x + _d.x * t, _o.z + _d.z * t);
            HIT.pos.copy(_o).addScaledVector(_d, t);
            let best = null, bd = R * R + 1;
            for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
                const d = i * i + j * j;
                if (d >= bd) continue;
                const k = HIT.find(c + j * HIT_W + i), it = k < 0 ? null : HIT.on(k);
                if (it) { best = it; bd = d; }
            }
            return best;
        }
    };


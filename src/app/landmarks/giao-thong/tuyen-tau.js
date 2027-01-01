    /*  TUYẾN TÀU — nét đứt từ đầu mỗi cầu cảng ra nơi đến (SEA_ROUTES), cộng tàu chạy
        trên các tuyến có `run`. Cả bộ là MỘT lưới, một lệnh vẽ.

        VẠCH ĐỀU THEO MÀN HÌNH: chiều dài vạch tính bằng điểm ảnh trong trình đổ bóng
        (quãng đường × điểm ảnh mỗi đơn vị), nên nhìn toàn đảo hay sát cầu cảng đều ra
        nét đứt, không dính liền cũng không thành vạch dài cả màn hình. Rê vào tên một
        cảng thì tuyến của cảng đó giữ nguyên, tuyến khác mờ đi. */
    const LANES = [], LANE_HEX = 0xfff3d2;
    const laneU = { k: TSL.uniform(1), pr: TSL.uniform(1), w: TSL.uniform(1), hot: TSL.uniform(-1) };
    const laneMat = (() => {
        const { Fn, attribute, positionGeometry, cameraProjectionMatrix, modelViewMatrix, vec2, vec4, float, varying, clamp, max, mix, length, step, fract, abs } = TSL;
        const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true });
        const hw = laneU.w.mul(0.5), clip = p => cameraProjectionMatrix.mul(modelViewMatrix.mul(vec4(p, 1)));
        m.vertexNode = Fn(() => {
            const a = clip(attribute('iA', 'vec3')).toVar(), b = clip(attribute('iB', 'vec3')).toVar();
            const d = b.xy.sub(a.xy).mul(artU.view).mul(0.5).toVar(), e = d.div(max(length(d), 1e-4));
            const p = a.add(b.sub(a).mul(positionGeometry.x));
            return vec4(p.xy.add(vec2(e.y.negate(), e.x).mul(positionGeometry.y).mul(hw.add(0.75)).mul(2).div(artU.view)), p.z, p.w);
        })();
        const D = attribute('iD', 'vec3');
        const run = varying(mix(D.x, D.y, positionGeometry.x).mul(laneU.k)), side = varying(positionGeometry.y.mul(hw.add(0.75))), id = varying(D.z);
        const P = laneU.pr.mul(13), on = laneU.pr.mul(3.6);                       // chu kỳ 13, nửa vạch 3,6 điểm CSS
        const off = abs(fract(run.div(P)).sub(0.5)).mul(P);
        const mine = step(abs(id.sub(laneU.hot)), 0.5), dim = mix(float(1), mix(float(0.22), float(1), mine), step(-0.5, laneU.hot));
        const c = new THREE.Color(LANE_HEX);
        m.fragmentNode = vec4(c.r, c.g, c.b, clamp(on.add(0.5).sub(off), 0, 1).mul(clamp(hw.add(0.5).sub(abs(side)), 0, 1)).mul(dim).mul(0.95));
        return m;
    })();
    function seaLanes(A) {
        LANES.length = 0;
        const y = SEA_Y() + 0.05, seg = [], dist = [];
        for (const r of SEA_ROUTES) {
            const it = INFRA.find(i => i.name === r.port), t = PORT_TIP[r.port];
            if (!it || !t) continue;
            const P = [t, ...r.pts.map(q => { const [px, py] = lonLatToPx(...q); return [px - CX, py - CZ]; })];
            if (r.loop) P.push(t);
            //  Khúc ngoặt bo tròn: thay mỗi đỉnh bằng một cung bậc hai.
            const S1 = [P[0]];
            for (let i = 1; i < P.length - 1; i++) {
                const a = P[i - 1], b = P[i], c = P[i + 1], q = (u, v) => { const l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1, f = Math.min(0.45, 10 / l); return [u[0] + (v[0] - u[0]) * f, u[1] + (v[1] - u[1]) * f]; };
                const p0 = q(b, a), p1 = q(b, c);
                for (let k = 0; k <= 6; k++) { const s = k / 6, w = 1 - s; S1.push([0, 1].map(j => p0[j] * w * w + 2 * b[j] * w * s + p1[j] * s * s)); }
            }
            S1.push(P[P.length - 1]);
            const path = lengthPath(S1.map(p => [p[0], y, p[1]])), id = INFRA.indexOf(it);
            LANES.push({ it, to: r.to, run: r.run, tag: r.tag, loop: r.loop, path });
            let d = 0;
            for (let i = 1; i < S1.length; i++) {
                const a = S1[i - 1], b = S1[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
                seg.push(a[0], y, a[1], b[0], y, b[1]); dist.push(d, d + l, id);
                d += l;
            }
        }
        const m = strokeMesh(new Float32Array(seg), new Uint8Array(seg.length / 6 * 4), 0, false);
        m.geometry.deleteAttribute('iC');
        m.geometry.setAttribute('iD', new THREE.InstancedBufferAttribute(new Float32Array(dist), 3));
        m.material = laneMat;
        m.renderOrder = 1;                                                       // dưới nét công trình, tàu đè lên tuyến
        A.group.add(m);

        //  Tàu cao tốc đi hết tuyến rồi quay lại; ca nô chạy vòng 4 đảo.
        const boats = LANES.filter(L => L.run === 'ferry').map((L, r) => ({ L, r, m: 'ferry', s: 1.8, v: 7 }));
        for (const L of LANES) if (L.run === 'speed') for (const r of [0, 1]) boats.push({ L, r, m: 'speed', s: 1.5, v: 9 });
        const F = {}, W = linePool(boats.length * 4, () => rgba(AC.wake, 0.7));
        for (const b of boats) { const f = F[b.m] = F[b.m] || { n: 0 }; b.i = f.n++; }
        for (const k in F) F[k].fleet = fleet(A, F[k].n, K => MODEL[k](K));
        const WAKE = [-0.95, 0.02, -0.44, -2.4, 0.02, -1.0, -0.95, 0.02, 0.44, -2.4, 0.02, 1.0, -0.95, 0.02, -0.2, -1.8, 0.02, -0.35, -0.95, 0.02, 0.2, -1.8, 0.02, 0.35];
        A.group.add(W.mesh);
        A.upd.push(tt => {
            for (let i = 0; i < boats.length; i++) {
                const b = boats[i], len = b.L.path.len;
                let ph = tt * b.v / len + b.r * (b.L.loop ? 0.5 : 0.37), fwd = true;
                if (b.L.loop) ph %= 1; else { ph %= 2; fwd = ph < 1; if (!fwd) ph = 2 - ph; }
                pathAt(b.L.path, ph * len, _pp);
                const hx = fwd ? _pp[3] : -_pp[3], hz = fwd ? _pp[4] : -_pp[4];
                F[b.m].fleet.set(b.i, _pp[0], _pp[1], _pp[2], hx, hz, b.s);
                pen.at(W.arr, i * 24).frame(_pp[0], _pp[1], _pp[2], hx, hz, b.s).shape(WAKE);
            }
            for (const k in F) F[k].fleet.moved();
            W.moved();
        });
    }

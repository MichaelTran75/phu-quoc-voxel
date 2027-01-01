    /*  Dò về đất liền gần nhất — lưới an toàn cho toạ độ chép từ bản đồ khác. */
    function snapLand(px, py, maxR) {
        if (eleAt(px, py) > 0.5) return [px, py];
        for (let r = 2; r <= (maxR || 60); r += 2)
            for (let a = 0; a < 24; a++) {
                const t = a / 24 * 6.283, x = px + Math.cos(t) * r, y = py + Math.sin(t) * r;
                if (eleAt(x, y) > 0.5) return [x, y];
            }
        return [px, py];
    }
    let _sd = 20260810;
    const rnd = (a, b) => { _sd = (_sd * 1664525 + 1013904223) >>> 0; return a + (_sd / 4294967296) * (b - a); };

    /*  CHIA VÙNG. Mỗi lớp công trình trải khắp đảo; gộp thành một lưới thì phóng vào
        một ngôi chùa vẫn phải xử lý đỉnh của cả đảo. Nay cắt theo ô vuông, mỗi vùng một
        lưới có hình cầu bao riêng: three tự bỏ vùng ngoài khung, và nét mịn của vùng
        chưa ai ghé thì chưa tốn bộ nhớ card đồ hoạ. Nhiều mảnh thì toàn đảo lại chậm (mỗi mảnh một lệnh vẽ), nên
        nét lớn — thứ duy nhất hiện ở toàn đảo — cắt thô, nét càng mịn cắt càng nhỏ.
        Trả về danh sách [các chỉ số phần tử] theo vùng; vật nhỏ hơn một ô thì để nguyên. */
    const REGION = [640, 320, 160];
    function regionsOf(n, lvl, xAt, zAt) {
        const D = REGION[lvl];
        let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
        for (let i = 0; i < n; i++) { const x = xAt(i), z = zAt(i); if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; }
        const whole = Math.max(x1 - x0, z1 - z0) < D, R = new Map();
        for (let i = 0; i < n; i++) {
            const k = whole ? 0 : Math.floor(xAt(i) / D) * 4096 + Math.floor(zAt(i) / D);
            let L = R.get(k);
            if (!L) R.set(k, L = []);
            L.push(i);
        }
        return [...R.values()];
    }
    function faceMeshes(p, c, idx, mat, lvl, order) {
        const to = new Int32Array(p.length / 3), out = [];
        for (const T of regionsOf(idx.length / 3, lvl, i => p[idx[i * 3] * 3], i => p[idx[i * 3] * 3 + 2])) {
            to.fill(-1);
            let n = 0;
            for (const i of T) for (let k = 0; k < 3; k++) { const v = idx[i * 3 + k]; if (to[v] < 0) to[v] = n++; }
            const pos = new Float32Array(n * 3), col = c && new Uint8Array(n * 4), ix = n > 65535 ? new Uint32Array(T.length * 3) : new Uint16Array(T.length * 3);
            let o = 0;
            for (const i of T) for (let k = 0; k < 3; k++) {
                const v = idx[i * 3 + k], w = ix[o++] = to[v];
                for (let q = 0; q < 3; q++) pos[w * 3 + q] = p[v * 3 + q];
                if (c) for (let q = 0; q < 4; q++) col[w * 4 + q] = c[v * 4 + q];
            }
            const g = new THREE.BufferGeometry();
            g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
            if (c) g.setAttribute('rgba', new THREE.BufferAttribute(col, 4, true));
            g.setIndex(new THREE.BufferAttribute(ix, 1));
            S.geoBytes += geoBytes(g);
            g.computeBoundingSphere();                       // trước khi mảng bị trả
            const m = new THREE.Mesh(once(g), mat);
            m.renderOrder = order;
            out.push(m);
        }
        return out;
    }
    function strokeMeshes(p, c, lvl) {
        return regionsOf(p.length / 6, lvl, i => (p[i * 6] + p[i * 6 + 3]) / 2, i => (p[i * 6 + 2] + p[i * 6 + 5]) / 2).map(T => {
            const seg = new Float32Array(T.length * 6), col = new Uint8Array(T.length * 4), box = new THREE.Box3();
            T.forEach((i, j) => {
                for (let q = 0; q < 6; q++) seg[j * 6 + q] = p[i * 6 + q];
                for (let q = 0; q < 4; q++) col[j * 4 + q] = c[i * 4 + q];
                for (let q = 0; q < 6; q += 3) box.expandByPoint(_v.set(seg[j * 6 + q], seg[j * 6 + q + 1], seg[j * 6 + q + 2]));
            });
            const m = strokeMesh(seg, col, lvl, false);
            m.geometry.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
            m.geometry.boundingSphere.radius += 8;           // bề dày nét khi nhìn toàn đảo
            m.frustumCulled = true;
            once(m.geometry);
            m.userData.seg = seg;
            return m;
        });
    }

    /*  Dựng lưới từ túi rồi XOÁ túi ngay tại chỗ. Không thể trông vào việc bộ nét `K` bị bỏ
        đi: hàm nào trong một công trình có hàm con nhắc tới `K` thì V8 giữ `K` trong ngữ
        cảnh chung, và hàm cập nhật hoạt cảnh (sống suốt đời trang) dùng chính ngữ cảnh ấy. */
    function mountKit(A, K, group) {
        const add = (m, lvl) => { group.add(m); if (lvl) A.lod.push({ m, lvl }); };
        const G = K.pack().bags;
        [0, 1].forEach(l => {                                  // mặt đặc
            const t = G.tri[l];
            if (!t.i.n) return;
            for (const m of faceMeshes(t.p.all(), t.c.all(), t.i.all(), faceMat, l, 0)) add(m, l);
            S.artTris += t.i.n / 3;
            t.p.free(); t.c.free(); t.i.free();
        });
        if (G.hn.n) for (const m of shadowMeshes(G.hp.all(), G.hn.all())) add(m, 0);
        G.hp.free(); G.hn.free();
        [0, 1, 2].forEach(l => {                               // nét
            const b = G.buf[l];
            if (!b.p.n) return;
            for (const m of strokeMeshes(b.p.all(), b.c.all(), l)) add(m, l);
            S.artSegs += b.p.n / 6;
            b.p.free(); b.c.free();
        });
    }

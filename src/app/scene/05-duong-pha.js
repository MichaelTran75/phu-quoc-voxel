    /* ── 5c · đường & tuyến phà ────────────────────────────────────────────
       ĐƯỜNG LÀ DẢI TAM GIÁC, KHÔNG PHẢI ĐƯỜNG KẺ — cả WebGPU lẫn WebGL đều kẹp
       `linewidth` về đúng 1 pixel, muốn nét dày thì buộc phải tự dựng dải hình.

       DẢI ĐƯỜNG NẰM SÁT NÓC KHỐI. Mặt đất là bậc thang: một tứ giác phẳng nối hai
       đỉnh đường thì chỗ chui xuyên bậc, chỗ hổng chân. Bản trước né bằng cách
       nhấc cả dải lên MỘT KHỐI + 0,34 — hết bị cắt nhưng nhìn nghiêng thì đường
       lơ lửng đúng một bậc trên mặt đất. Nay mỗi đoạn đường được CẮT THEO LƯỚI Ô:
       phần nằm trong ô nào thì đặt phẳng trên nóc cột của đúng ô đó (cách nóc
       LIFT, đủ để không tranh độ sâu với mặt khối), và ở mép hai ô lệch nhau một
       bậc thì thêm một VÁCH đứng nối hai mức — đường leo bậc thang cùng địa hình,
       không còn khe hở nào. Ô không có cột (mặt biển) lấy mức một khối, như cột bờ.

       Các hạng đường chồng lên nhau ở ngã ba cùng nằm một mặt phẳng; mỗi hạng
       nhích cao thêm `z`·RANK để hạng lớn luôn đè hạng nhỏ, không nhấp nháy. */
    const ROAD_STYLE = {
        runway: { w: 2.30, c: 0xE2D6C0, z: 5 },   // đường băng — nét đậm nhất, đọc ra ngay
        taxiway: { w: 1.05, c: 0xf2f0e8, z: 4 },
        primary: { w: 1.05, c: 0xE2D6C0, z: 3 },
        secondary: { w: 0.80, c: 0xfaf8f1, z: 2 },
        tertiary: { w: 0.62, c: 0xf2efe6, z: 1 },
        minor: { w: 0.42, c: 0xe9e6da, z: 0 },
        cable: { w: 0.50, c: 0xe6dcef, z: 0 }
    };

    function ribbonFrom(features, styleOf, cube) {
        const LIFT = 0.04, RANK = 0.006, OUT = 0.02, half = cube / 2;
        const pos = [], rgb = [], idx = [];
        //  Nóc cột của ô (i, j) — đúng luật dựng khối; ô trống lấy mức một khối.
        const topAt = (i, j) => Math.max(1, colTopCubes(i, j, cube)) * cube;
        //  Sutherland–Hodgman với một nửa mặt phẳng song song trục: giữ phần có
        //  toạ độ trục `a` ≤ v (less) hoặc ≥ v. Giao điểm được gán ĐÚNG bằng v để
        //  lát nữa nhận ra cạnh nào của đa giác nằm trên mép ô.
        const cut = (P, a, v, less) => {
            const Q = [];
            for (let k = 0, n = P.length; k < n; k += 2) {
                const m = (k + 2) % n, c0 = P[k + a], c1 = P[m + a];
                const in0 = less ? c0 <= v : c0 >= v, in1 = less ? c1 <= v : c1 >= v;
                if (in0) Q.push(P[k], P[k + 1]);
                if (in0 !== in1) {
                    const o = P[k + 1 - a] + (P[m + 1 - a] - P[k + 1 - a]) * (v - c0) / (c1 - c0);
                    if (a) Q.push(o, v); else Q.push(v, o);
                }
            }
            return Q;
        };
        const SIDES = [[0, 1, 1, 0], [0, -1, -1, 0], [1, 1, 0, 1], [1, -1, 0, -1]];   // trục, phía, di, dj
        for (const f of features || []) {
            const gm = f.geometry;
            if (!gm || gm.type !== 'LineString' || gm.coordinates.length < 2) continue;
            const st = styleOf(f), hw = st.w / 2, lift = LIFT + (st.z || 0) * RANK;
            const r = (st.c >> 16) & 255, g = (st.c >> 8) & 255, b = st.c & 255;
            const r2 = Math.round(r * 0.86), g2 = Math.round(g * 0.86), b2 = Math.round(b * 0.86);   // vách tối hơn mặt đường
            let prev = null;
            for (const [lon, lat] of gm.coordinates) {
                const cur = lonLatToPx(lon, lat);
                if (prev) {
                    let dx = cur[0] - prev[0], dz = cur[1] - prev[1];
                    const L = Math.hypot(dx, dz);
                    if (L > 1e-6) {
                        dx /= L; dz /= L;
                        const ex = dx * hw, ez = dz * hw;          // mũ hai đầu: chỗ gấp khúc không hở
                        const nx = -dz * hw, nz = dx * hw;         // pháp tuyến trong mặt phẳng ngang
                        const ax = prev[0] - ex, az = prev[1] - ez, bx = cur[0] + ex, bz = cur[1] + ez;
                        const quad = [ax + nx, az + nz, ax - nx, az - nz, bx - nx, bz - nz, bx + nx, bz + nz];
                        const i0 = Math.round((Math.min(quad[0], quad[2], quad[4], quad[6])) / cube), i1 = Math.round((Math.max(quad[0], quad[2], quad[4], quad[6])) / cube);
                        const j0 = Math.round((Math.min(quad[1], quad[3], quad[5], quad[7])) / cube), j1 = Math.round((Math.max(quad[1], quad[3], quad[5], quad[7])) / cube);
                        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
                            const cx = i * cube, cz = j * cube;
                            //  Ô cách tim đường quá nửa bề rộng + nửa đường chéo ô thì chắc chắn không chạm.
                            if (Math.abs((cx - prev[0]) * dz - (cz - prev[1]) * dx) > hw + cube * 0.7072) continue;
                            const P = cut(cut(cut(cut(quad, 0, cx + half, true), 0, cx - half, false), 1, cz + half, true), 1, cz - half, false);
                            const n = P.length / 2;
                            if (n < 3) continue;
                            let area = 0;
                            for (let k = 0; k < n; k++) { const m = (k + 1) % n; area += P[k * 2] * P[m * 2 + 1] - P[m * 2] * P[k * 2 + 1]; }
                            if (Math.abs(area) < 2e-5) continue;
                            const top = topAt(i, j), y = top + lift, base = pos.length / 3;
                            for (let k = 0; k < n; k++) { pos.push(P[k * 2] - CX, y, P[k * 2 + 1] - CZ); rgb.push(r, g, b, 255); }
                            for (let k = 1; k < n - 1; k++) idx.push(base, base + k, base + k + 1);
                            /*  Vách nối xuống ô kề thấp hơn ĐÚNG MỘT BẬC, và chỉ khi đường CẮT NGANG
                                mép ô đó (góc ≥ 30°) — tức đường thật sự leo bậc. Hai trường hợp để
                                lộ sườn khối tự nhiên, không dựng vách:
                                · mép ô chạy DỌC theo đường (mép đường lấn sang một ô cao hơn): vách
                                  sẽ thành một bức tường màu đường kéo dài bên lề;
                                · lệch từ hai bậc trở lên (đường vắt qua một mỏm đồi của DEM): vách
                                  cao hai ba khối trông như tường bê-tông chắn ngang. */
                            for (const [a, sg, di, dj] of SIDES) {
                                if (Math.abs(a ? dz : dx) < 0.5) continue;
                                const low = topAt(i + di, j + dj);
                                if (low >= top - 1e-6 || top - low > cube * 1.5) continue;
                                const v = (a ? cz : cx) + sg * half;
                                let lo = Infinity, hi = -Infinity;
                                for (let k = 0; k < n; k++) if (P[k * 2 + a] === v) { const o = P[k * 2 + 1 - a]; if (o < lo) lo = o; if (o > hi) hi = o; }
                                if (hi - lo < 1e-4) continue;
                                const w = v + sg * OUT, yl = low + lift, vb = pos.length / 3;
                                if (a) pos.push(lo - CX, y, w - CZ, hi - CX, y, w - CZ, hi - CX, yl, w - CZ, lo - CX, yl, w - CZ);
                                else pos.push(w - CX, y, lo - CZ, w - CX, y, hi - CZ, w - CX, yl, hi - CZ, w - CX, yl, lo - CZ);
                                for (let k = 0; k < 4; k++) rgb.push(r2, g2, b2, 255);
                                idx.push(vb, vb + 1, vb + 2, vb, vb + 2, vb + 3);
                            }
                        }
                    }
                }
                prev = cur;
            }
        }
        if (!idx.length) return null;
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
        g.setAttribute('rgb', new THREE.BufferAttribute(new Uint8Array(rgb), 4, true));
        g.setIndex(new THREE.BufferAttribute(pos.length / 3 > 65535 ? new Uint32Array(idx) : new Uint16Array(idx), 1));
        return g;
    }

    /*  Tuyến phà vẫn là đường kẻ nét đứt: nó chạy trên mặt nước phẳng nên không
        vướng bậc thang nào, mà nét đứt thì chỉ vật liệu đường kẻ mới làm được.
        Không có sàn một khối: không thì cả hải trình bị nâng lên bằng nóc khối bờ. */
    function segmentsFrom(features, cube) {
        const pos = [];
        for (const f of features || []) {
            const gm = f.geometry;
            if (!gm || gm.type !== 'LineString' || gm.coordinates.length < 2) continue;
            let prev = null;
            for (const [lon, lat] of gm.coordinates) {
                const [px, py] = lonLatToPx(lon, lat);
                const p = [px - CX, topOf(Math.max(0, eleAt(px, py)), cube, false) + cube * 0.16, py - CZ];
                if (prev) pos.push(prev[0], prev[1], prev[2], p[0], p[1], p[2]);
                prev = p;
            }
        }
        if (!pos.length) return null;
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        return g;
    }

    function disposeLines(o) {
        if (!o) return;
        scene.remove(o);
        o.geometry.dispose();
        o.material.dispose();
    }

    function buildRoads(cube) {
        disposeLines(roads); disposeLines(ferries);
        roads = ferries = null;
        const data = JSON.parse(takeBlock('dat-roads'));

        //  Tuyến cáp treo KHÔNG trải thành dải trên mặt đất/mặt biển: cáp thật treo
        //  trên trụ, và mô hình nét vẽ (cap-treo.js) đã dựng trụ + dây võng + cabin.
        const gr = ribbonFrom(data.features.filter(f => !(f.properties && f.properties.c === 'cable')), f => ROAD_STYLE[f.properties && f.properties.c] || ROAD_STYLE.minor, cube);
        if (gr) {
            //  Không tô sáng: đường phải trắng đúng màu trắng ở mọi sườn dốc. Viết
            //  thẳng mảnh điểm ảnh từ thuộc tính màu — vật liệu không còn đòi pháp
            //  tuyến, hết luôn cảnh báo "normal not found" của bản trước.
            const m = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide });   // nhìn nghiêng từ dưới vẫn còn
            m.fragmentNode = TSL.vec4(TSL.attribute('rgb', 'vec4').xyz, TSL.float(1));
            roads = new THREE.Mesh(gr, m);
            roads.frustumCulled = false;
            scene.add(roads);
            S.geoBytes += geoBytes(gr);
        }

        const gf = segmentsFrom(FERRY_ROUTES.features, cube);
        if (gf) {
            ferries = new THREE.LineSegments(gf, new THREE.LineDashedNodeMaterial({
                color: 0xE2D6C0, dashSize: 14, gapSize: 10, transparent: true, opacity: 0.9
            }));
            ferries.computeLineDistances();
            scene.add(ferries);
            S.geoBytes += geoBytes(gf);
        }
        //  Giữ riêng tuyến cáp treo để dựng mô hình công trình — nó là đường đi
        //  thật của cabin, không phải đường bộ. Phần GeoJSON còn lại bỏ luôn.
        CABLE = data.features.filter(
            f => f.properties && f.properties.c === 'cable' && f.geometry
                && f.geometry.type === 'LineString').map(f => f.geometry.coordinates);
        //  …và hai đường băng: sân bay line-art dựng trong hệ toạ độ của chúng.
        RUNWAYS = data.features.filter(
            f => f.properties && f.properties.c === 'runway' && f.geometry
                && f.geometry.type === 'LineString').map(f => f.geometry.coordinates);
        //  …và đường bộ thành mảng đoạn phẳng [x0, y0, x1, y1, nửa bề rộng dải] theo
        //  pixel DEM: công trình dựng cạnh đường quay theo hướng đường và lùi ra khỏi
        //  lòng đường (xem besideRoad). ~1.900 đoạn, 38 KB.
        const rs = [];
        for (const f of data.features) {
            const c = f.properties && f.properties.c, g = f.geometry;
            if (!g || g.type !== 'LineString' || c === 'cable' || c === 'runway' || c === 'taxiway') continue;
            const hw = (ROAD_STYLE[c] || ROAD_STYLE.minor).w / 2;
            let p = lonLatToPx(...g.coordinates[0]);
            for (let i = 1; i < g.coordinates.length; i++) {
                const q = lonLatToPx(...g.coordinates[i]);
                rs.push(p[0], p[1], q[0], q[1], hw);
                p = q;
            }
        }
        ROAD_SEGS = new Float32Array(rs);
    }
    let CABLE = [], ROAD_SEGS = new Float32Array(0);


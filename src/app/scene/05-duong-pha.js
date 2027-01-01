    /* ── 5c · đường bộ ────────────────────────────────────────────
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
        avenue: { w: 1.30, c: 0xE2D6C0, z: 4 },   // Đại lộ APEC
        primary: { w: 1.05, c: 0xE2D6C0, z: 3 },
        secondary: { w: 0.80, c: 0xfaf8f1, z: 2 },
        tertiary: { w: 0.62, c: 0xf2efe6, z: 1 },
        minor: { w: 0.42, c: 0xe9e6da, z: 0 },
        cable: { w: 0.50, c: 0xe6dcef, z: 0 }
    };

    const roadGrow = TSL.uniform(0);              // nới mỗi bên lề, đơn vị cảnh — đặt theo mức phóng ở updateLOD

    function ribbonFrom(features, styleOf, cube) {
        const LIFT = 0.04, RANK = 0.006, OUT = 0.02, half = cube / 2;
        /*  Bộ đệm ra là MẢNG KIỂU cấp một lần (gấp đôi khi thiếu), đa giác cắt nằm
            trong hai mảng nháp dùng lại mãi. Bản trước đẩy từng số vào mảng thường
            và mỗi nhát cắt tạo một mảng mới: 59 MB rác cho ~127 nghìn đỉnh. */
        let pos = new Float32Array(3 * 144000), rgb = new Uint8Array(4 * 144000), idx = new Uint32Array(3 * 160000), nv = 0, ni = 0;
        const room = (v, t) => {
            if ((nv + v) * 3 > pos.length) {
                const p2 = new Float32Array(pos.length * 2), c2 = new Uint8Array(rgb.length * 2);
                p2.set(pos); c2.set(rgb); drop(pos); drop(rgb); pos = p2; rgb = c2;
            }
            if (ni + t > idx.length) { const i2 = new Uint32Array(idx.length * 2); i2.set(idx); drop(idx); idx = i2; }
        };
        /*  Byte thứ tư của màu: đỉnh nằm trên LỀ nào thì ghi hướng từ tim đường ra lề đó
            (0…250 = trọn vòng); đỉnh giữa lòng đường ghi 255. Nhìn xa, mặt đường mảnh hơn
            một điểm ảnh thì đứt thành đoạn — vật liệu đẩy lề ra theo hướng này. */
        let edgeL = 255, edgeR = 255;
        const angByte = (x, z) => Math.round((Math.atan2(z, x) / (2 * Math.PI) + 0.5) * 250);
        const edgeByte = (rx, rz) => { const q = (rz * dx - rx * dz) / hw; return q > 0.9 ? edgeL : q < -0.9 ? edgeR : 255; };
        const vert = (x, y, z, r, g, b) => {
            const o = nv * 3, c = nv * 4;
            pos[o] = x; pos[o + 1] = y; pos[o + 2] = z;
            rgb[c] = r; rgb[c + 1] = g; rgb[c + 2] = b; rgb[c + 3] = edgeByte(x + CX - px0, z + CZ - pz0);
            nv++;
        };
        //  Nóc cột của ô (i, j) — đúng luật dựng khối; ô trống lấy mức một khối. Ô nước
        //  lấy mức BỜ: đường qua sông là mặt cầu, nước chảy bên dưới.
        const topAt = (i, j) => Math.max(1, landTopCubes(i, j, cube), colTopCubes(i, j, cube)) * cube;
        //  Sutherland–Hodgman với một nửa mặt phẳng song song trục: giữ phần có
        //  toạ độ trục `a` ≤ v (less) hoặc ≥ v. Đọc n đỉnh từ P, ghi sang Q, trả số
        //  đỉnh. Giao điểm được gán ĐÚNG bằng v để lát nữa nhận ra cạnh nào của đa
        //  giác nằm trên mép ô.
        const cut = (P, n, a, v, less, Q) => {
            let m = 0;
            for (let k = 0; k < n; k++) {
                const k2 = k * 2, j2 = (k + 1 === n ? 0 : k + 1) * 2, c0 = P[k2 + a], c1 = P[j2 + a];
                const in0 = less ? c0 <= v : c0 >= v, in1 = less ? c1 <= v : c1 >= v;
                if (in0) { Q[m * 2] = P[k2]; Q[m * 2 + 1] = P[k2 + 1]; m++; }
                if (in0 !== in1) {
                    Q[m * 2 + 1 - a] = P[k2 + 1 - a] + (P[j2 + 1 - a] - P[k2 + 1 - a]) * (v - c0) / (c1 - c0);
                    Q[m * 2 + a] = v; m++;
                }
            }
            return m;
        };
        const quad = new Float64Array(8), SA = new Float64Array(32), SB = new Float64Array(32), P = SB;
        const SIDES = [[0, 1, 1, 0], [0, -1, -1, 0], [1, 1, 0, 1], [1, -1, 0, -1]];   // trục, phía, di, dj
        /*  Phần của MỘT đoạn đường nằm trong MỘT ô. Tách thành hàm riêng nhận hai số
            nguyên: gọi hàng chục nghìn lần nên được biên dịch tối ưu sớm, số thực
            bên trong là biến máy chứ không phải đối tượng. Để nguyên trong vòng lặp
            lớn thì cả lượt dựng chạy ở chế độ thông dịch, mỗi phép tính ra một số
            đóng hộp (đo: ~30 MB rác). Trạng thái của đoạn đang xét nằm ở các biến dưới. */
        let dx = 0, dz = 0, px0 = 0, pz0 = 0, hw = 0, lift = 0, cr = 0, cg = 0, cb = 0, cr2 = 0, cg2 = 0, cb2 = 0;
        const cell = (i, j) => {
            const cx = i * cube, cz = j * cube;
            //  Ô cách tim đường quá nửa bề rộng + nửa đường chéo ô thì chắc chắn không chạm.
            if (Math.abs((cx - px0) * dz - (cz - pz0) * dx) > hw + cube * 0.7072) return;
            let n = cut(quad, 4, 0, cx + half, true, SA);
            n = cut(SA, n, 0, cx - half, false, SB);
            n = cut(SB, n, 1, cz + half, true, SA);
            n = cut(SA, n, 1, cz - half, false, SB);
            if (n < 3) return;
            let area = 0;
            for (let k = 0; k < n; k++) { const m = (k + 1) % n; area += P[k * 2] * P[m * 2 + 1] - P[m * 2] * P[k * 2 + 1]; }
            if (Math.abs(area) < 2e-5) return;
            room(n + 16, (n - 2) * 3 + 24);
            const top = topAt(i, j), y = top + lift, base = nv;
            for (let k = 0; k < n; k++) vert(P[k * 2] - CX, y, P[k * 2 + 1] - CZ, cr, cg, cb);
            for (let k = 1; k < n - 1; k++) { idx[ni++] = base; idx[ni++] = base + k; idx[ni++] = base + k + 1; }
            /*  Cầu: qua ô nước thì hai mép đường có thêm thành dầm, nhìn nghiêng không
                thấy mặt đường mỏng như tờ giấy. Mép đường là cạnh KHÔNG nằm trên mép ô. */
            if (HYDRO.has(j * cube * PQDEM.w + i * cube) && colTopCubes(i, j, cube) * cube < top - 0.1) for (let k = 0; k < n; k++) {
                const m = (k + 1) % n, x0 = P[k * 2], z0 = P[k * 2 + 1], x1 = P[m * 2], z1 = P[m * 2 + 1];
                if (Math.abs((x1 - x0) * dz - (z1 - z0) * dx) > 1e-3 || Math.hypot(x1 - x0, z1 - z0) < 0.02) continue;
                if (x0 === x1 && Math.abs(Math.abs(x0 - cx) - half) < 1e-9 || z0 === z1 && Math.abs(Math.abs(z0 - cz) - half) < 1e-9) continue;
                room(4, 6);
                const vb = nv;
                vert(x0 - CX, y, z0 - CZ, cr2, cg2, cb2); vert(x1 - CX, y, z1 - CZ, cr2, cg2, cb2); vert(x1 - CX, y - 0.16, z1 - CZ, cr2, cg2, cb2); vert(x0 - CX, y - 0.16, z0 - CZ, cr2, cg2, cb2);
                idx[ni++] = vb; idx[ni++] = vb + 1; idx[ni++] = vb + 2; idx[ni++] = vb; idx[ni++] = vb + 2; idx[ni++] = vb + 3;
            }
            /*  Vách nối xuống ô kề thấp hơn ĐÚNG MỘT BẬC, và chỉ khi đường CẮT NGANG
                mép ô đó (góc ≥ 30°) — tức đường thật sự leo bậc. Hai trường hợp để
                lộ sườn khối tự nhiên, không dựng vách:
                · mép ô chạy DỌC theo đường (mép đường lấn sang một ô cao hơn): vách
                  sẽ thành một bức tường màu đường kéo dài bên lề;
                · lệch từ hai bậc trở lên (đường vắt qua một mỏm đồi của DEM): vách
                  cao hai ba khối trông như tường bê-tông chắn ngang. */
            for (let q = 0; q < 4; q++) {
                const S4 = SIDES[q], a = S4[0], sg = S4[1];
                if (Math.abs(a ? dz : dx) < 0.5) continue;
                const low = topAt(i + S4[2], j + S4[3]);
                if (low >= top - 1e-6 || top - low > cube * 1.5) continue;
                const v = (a ? cz : cx) + sg * half;
                let lo = Infinity, hi = -Infinity;
                for (let k = 0; k < n; k++) if (P[k * 2 + a] === v) { const o = P[k * 2 + 1 - a]; if (o < lo) lo = o; if (o > hi) hi = o; }
                if (hi - lo < 1e-4) continue;
                const w = v + sg * OUT, yl = low + lift, vb = nv;
                if (a) { vert(lo - CX, y, w - CZ, cr2, cg2, cb2); vert(hi - CX, y, w - CZ, cr2, cg2, cb2); vert(hi - CX, yl, w - CZ, cr2, cg2, cb2); vert(lo - CX, yl, w - CZ, cr2, cg2, cb2); }
                else { vert(w - CX, y, lo - CZ, cr2, cg2, cb2); vert(w - CX, y, hi - CZ, cr2, cg2, cb2); vert(w - CX, yl, hi - CZ, cr2, cg2, cb2); vert(w - CX, yl, lo - CZ, cr2, cg2, cb2); }
                idx[ni++] = vb; idx[ni++] = vb + 1; idx[ni++] = vb + 2; idx[ni++] = vb; idx[ni++] = vb + 2; idx[ni++] = vb + 3;
            }
        };
        for (const f of features || []) {
            const gm = f.geometry;
            if (!gm || gm.type !== 'LineString' || gm.coordinates.length < 2) continue;
            const st = styleOf(f);
            hw = st.w / 2; lift = LIFT + (st.z || 0) * RANK;
            cr = (st.c >> 16) & 255; cg = (st.c >> 8) & 255; cb = st.c & 255;
            cr2 = Math.round(cr * 0.86); cg2 = Math.round(cg * 0.86); cb2 = Math.round(cb * 0.86);   // vách tối hơn mặt đường
            let prev = null;
            for (const [lon, lat] of gm.coordinates) {
                const cur = lonLatToPx(lon, lat);
                if (prev) {
                    dx = cur[0] - prev[0]; dz = cur[1] - prev[1]; px0 = prev[0]; pz0 = prev[1];
                    const L = Math.hypot(dx, dz);
                    if (L > 1e-6) {
                        dx /= L; dz /= L;
                        edgeL = angByte(-dz, dx); edgeR = angByte(dz, -dx);
                        const ex = dx * hw, ez = dz * hw;          // mũ hai đầu: chỗ gấp khúc không hở
                        const nx = -dz * hw, nz = dx * hw;         // pháp tuyến trong mặt phẳng ngang
                        const ax = prev[0] - ex, az = prev[1] - ez, bx = cur[0] + ex, bz = cur[1] + ez;
                        quad[0] = ax + nx; quad[1] = az + nz; quad[2] = ax - nx; quad[3] = az - nz;
                        quad[4] = bx - nx; quad[5] = bz - nz; quad[6] = bx + nx; quad[7] = bz + nz;
                        const i0 = Math.round((Math.min(quad[0], quad[2], quad[4], quad[6])) / cube), i1 = Math.round((Math.max(quad[0], quad[2], quad[4], quad[6])) / cube);
                        const j0 = Math.round((Math.min(quad[1], quad[3], quad[5], quad[7])) / cube), j1 = Math.round((Math.max(quad[1], quad[3], quad[5], quad[7])) / cube);
                        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) cell(i, j);
                    }
                }
                prev = cur;
            }
        }
        if (!ni) return null;
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(pos.slice(0, nv * 3), 3));
        g.setAttribute('rgb', new THREE.BufferAttribute(rgb.slice(0, nv * 4), 4, true));
        g.setIndex(new THREE.BufferAttribute(nv > 65535 ? idx.slice(0, ni) : new Uint16Array(idx.subarray(0, ni)), 1));
        drop(pos); drop(rgb); drop(idx);
        return g;
    }

    function disposeLines(o) {
        if (!o) return;
        scene.remove(o);
        o.geometry.dispose();
        o.material.dispose();
    }

    function buildRoads(cube) {
        disposeLines(roads);
        roads = null;
        const data = JSON.parse(takeBlock('dat-roads'));
        data.features.push({ properties: { c: 'avenue' }, geometry: { type: 'LineString', coordinates: APEC_AVENUE.built } });

        //  Tuyến cáp treo KHÔNG trải thành dải trên mặt đất/mặt biển: cáp thật treo
        //  trên trụ, và mô hình nét vẽ (cap-treo.js) đã dựng trụ + dây võng + cabin.
        const gr = ribbonFrom(data.features.filter(f => !(f.properties && f.properties.c === 'cable')), f => ROAD_STYLE[f.properties && f.properties.c] || ROAD_STYLE.minor, cube);
        if (gr) {
            //  Không tô sáng: đường phải trắng đúng màu trắng ở mọi sườn dốc. Viết
            //  thẳng mảnh điểm ảnh từ thuộc tính màu — vật liệu không còn đòi pháp
            //  tuyến, hết luôn cảnh báo "normal not found" của bản trước.
            const m = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide });   // nhìn nghiêng từ dưới vẫn còn
            const eb = TSL.attribute('rgb', 'vec4').w.mul(255), ea = eb.div(250).sub(0.5).mul(2 * Math.PI);
            m.positionNode = TSL.positionLocal.add(TSL.vec3(TSL.cos(ea), 0, TSL.sin(ea)).mul(roadGrow).mul(TSL.step(eb, 252)));
            m.fragmentNode = TSL.vec4(TSL.attribute('rgb', 'vec4').xyz, TSL.float(1));
            roads = new THREE.Mesh(once(gr), m);
            roads.frustumCulled = false;
            scene.add(roads);
            S.geoBytes += geoBytes(gr);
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


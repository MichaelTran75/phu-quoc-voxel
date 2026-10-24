    /* ── 5c · đường & tuyến phà ────────────────────────────────────────────
       ĐƯỜNG LÀ DẢI TAM GIÁC, KHÔNG PHẢI ĐƯỜNG KẺ.
       1) Bề dày. Cả WebGPU lẫn WebGL đều kẹp `linewidth` về đúng 1 pixel — muốn
          nét dày thì buộc phải tự dựng dải hình.
       2) Đứt đoạn. Đỉnh trong GeoJSON thưa, có đoạn dài hàng cây số, trong khi mặt
          đất là bậc thang. Đoạn thẳng nối hai đỉnh xa nhau chui xuyên qua các bậc
          ở giữa — nên chia nhỏ đoạn để nó bám theo bậc.
       Bản trước: 6 đỉnh rời mỗi tứ giác, màu Float32 (12 B/đỉnh) và giữ thêm một
       mảng cao độ để đặt lại khi đổi cạnh khối. Nay cạnh khối cố định nên cao độ
       nướng thẳng vào vị trí; tứ giác dùng 4 đỉnh + chỉ số, màu 4 byte/đỉnh. */
    const ROAD_STYLE = {
        runway: { w: 2.30, c: 0xE2D6C0 },   // đường băng — nét đậm nhất, đọc ra ngay
        taxiway: { w: 1.05, c: 0xf2f0e8 },
        primary: { w: 1.05, c: 0xE2D6C0 },
        secondary: { w: 0.80, c: 0xfaf8f1 },
        tertiary: { w: 0.62, c: 0xf2efe6 },
        minor: { w: 0.42, c: 0xe9e6da },
        cable: { w: 0.50, c: 0xe6dcef }
    };
    const SEG_MAX = 1.0;                    // chia nhỏ tới ~38 m mỗi đoạn

    function ribbonFrom(features, styleOf, cube) {
        //  Hai lượt cùng một phép chia: lượt đầu chỉ đếm để cấp mảng đúng cỡ.
        const walk = emit => {
            for (const f of features || []) {
                const gm = f.geometry;
                if (!gm || gm.type !== 'LineString' || gm.coordinates.length < 2) continue;
                const st = styleOf(f);
                let prev = null;
                for (const [lon, lat] of gm.coordinates) {
                    const [px, py] = lonLatToPx(lon, lat);
                    if (prev) {
                        const n = Math.max(1, Math.ceil(Math.hypot(px - prev[0], py - prev[1]) / SEG_MAX));
                        for (let i = 0; i < n; i++) {
                            const t0 = i / n, t1 = (i + 1) / n;
                            const x0 = prev[0] + (px - prev[0]) * t0, y0 = prev[1] + (py - prev[1]) * t0;
                            const x1 = prev[0] + (px - prev[0]) * t1, y1 = prev[1] + (py - prev[1]) * t1;
                            if (Math.hypot(x1 - x0, y1 - y0) < 1e-6) continue;
                            emit(x0, y0, x1, y1, st);
                        }
                    }
                    prev = [px, py];
                }
            }
        };
        let nQ = 0;
        walk(() => { nQ++; });
        if (!nQ) return null;
        const pos = new Float32Array(nQ * 12), rgb = new Uint8Array(nQ * 16);
        const idx = nQ * 4 > 65535 ? new Uint32Array(nQ * 6) : new Uint16Array(nQ * 6);
        //  Nhấc lên hơn một bậc thang để dải đường nổi hẳn trên mặt khối, không bị
        //  chính bậc mình đang nằm cắt ngang.
        const yAt = (x, y) => topOf(Math.max(0, eleAt(x, y)), cube, true) + cube + 0.34;
        let q = 0;
        walk((x0, y0, x1, y1, st) => {
            let dx = x1 - x0, dz = y1 - y0;
            const L = Math.hypot(dx, dz), hw = st.w / 2;
            dx /= L; dz /= L;
            const ex = dx * hw, ez = dz * hw;          // mũ hai đầu: chỗ gấp khúc không hở
            const px = -dz * hw, pz = dx * hw;         // pháp tuyến trong mặt phẳng ngang
            const ax = x0 - CX - ex, az = y0 - CZ - ez, bx = x1 - CX + ex, bz = y1 - CZ + ez;
            const ya = yAt(x0, y0), yb = yAt(x1, y1);
            const p = q * 12;
            pos[p] = ax + px; pos[p + 1] = ya; pos[p + 2] = az + pz;
            pos[p + 3] = ax - px; pos[p + 4] = ya; pos[p + 5] = az - pz;
            pos[p + 6] = bx - px; pos[p + 7] = yb; pos[p + 8] = bz - pz;
            pos[p + 9] = bx + px; pos[p + 10] = yb; pos[p + 11] = bz + pz;
            const r = (st.c >> 16) & 255, g = (st.c >> 8) & 255, b = st.c & 255;
            for (let v = 0, o = q * 16; v < 4; v++, o += 4) { rgb[o] = r; rgb[o + 1] = g; rgb[o + 2] = b; rgb[o + 3] = 255; }
            //  Thứ tự NGƯỢC KIM ĐỒNG HỒ nhìn từ trên xuống để pháp tuyến hướng lên.
            const i = q * 6, b0 = q * 4;
            idx[i] = b0; idx[i + 1] = b0 + 2; idx[i + 2] = b0 + 1;
            idx[i + 3] = b0; idx[i + 4] = b0 + 3; idx[i + 5] = b0 + 2;
            q++;
        });
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        g.setAttribute('rgb', new THREE.BufferAttribute(rgb, 4, true));
        g.setIndex(new THREE.BufferAttribute(idx, 1));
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

        const gr = ribbonFrom(data.features, f => ROAD_STYLE[f.properties && f.properties.c] || ROAD_STYLE.minor, cube);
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


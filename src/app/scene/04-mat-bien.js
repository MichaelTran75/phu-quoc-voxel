    /* ── 5b · mặt biển ──────────────────────────────────────────────────── */
    /*  KHUNG BẢN ĐỒ — mặt biển là một hình chữ nhật ĐẶC, mép sắc, trùng đúng mép
        ảnh dữ liệu; ngoài khung là nền kem. Có khung viền và lưới toạ độ rồi thì
        cạnh thẳng đọc ra đúng cái nó là: mép tờ bản đồ.
        Lưới nằm NGAY TRÊN mặt nước và THẤP HƠN nóc khối bờ, nên nó tự bị đất che —
        chỉ hiện trên biển, y như bản đồ giấy. */
    const SEA_Y = () => S.step * 0.45;      // cắt ngang lưng khối bờ
    function buildSea() {
        disposeSea();
        sea = new THREE.Group();

        const g = new THREE.PlaneGeometry(PQDEM.w, PQDEM.h);
        g.rotateX(-Math.PI / 2);
        //  Nước trong VỪA ĐỦ để nhìn thấy đáy: đặc quá thì lớp độ sâu coi như không
        //  tồn tại, trong quá thì mất hẳn cảm giác có mặt nước.
        const water = new THREE.Mesh(g, new THREE.MeshBasicNodeMaterial({
            color: 0xb4ccd4, transparent: true, opacity: 0.42, depthWrite: false
        }));
        water.position.y = SEA_Y();
        water.renderOrder = -1;
        sea.add(water);

        //  Lưới kinh–vĩ + khung viền gộp trong MỘT hình học, phân biệt bằng màu
        //  đỉnh: lưới nhỏ 0,05° mảnh mờ, lưới chính 0,10° rõ hơn, viền đậm nhất.
        const pos = [], col = [], c = new THREE.Color();
        const push = (x0, z0, x1, z1, hex, a) => {
            c.set(hex);
            const r = c.r + (1 - c.r) * (1 - a), gg = c.g + (1 - c.g) * (1 - a), b = c.b + (1 - c.b) * (1 - a);
            pos.push(x0, 0, z0, x1, 0, z1);
            col.push(r, gg, b, r, gg, b);
        };
        const eps = 1e-9;
        for (const [stepDeg, hex, a] of [[0.05, '#E2D6C0', 0.42], [0.10, '#E2D6C0', 0.78]]) {
            for (let k = Math.ceil((W_ - eps) / stepDeg); k * stepDeg <= E_ + eps; k++) {
                const lon = k * stepDeg;
                if (stepDeg === 0.05 && Math.abs(lon / 0.10 - Math.round(lon / 0.10)) < 1e-6) continue;
                const px = lonLatToPx(lon, N_)[0] - CX;
                push(px, -CZ, px, CZ, hex, a);
            }
            for (let k = Math.ceil((S_ - eps) / stepDeg); k * stepDeg <= N_ + eps; k++) {
                const lat = k * stepDeg;
                if (stepDeg === 0.05 && Math.abs(lat / 0.10 - Math.round(lat / 0.10)) < 1e-6) continue;
                const pz = lonLatToPx(W_, lat)[1] - CZ;
                push(-CX, pz, CX, pz, hex, a);
            }
        }
        const F = [[-CX, -CZ], [CX, -CZ], [CX, CZ], [-CX, CZ]];
        for (let i = 0; i < 4; i++) {
            const p = F[i], q = F[(i + 1) % 4];
            push(p[0], p[1], q[0], q[1], '#5f6b70', 1);
        }
        const gg = new THREE.BufferGeometry();
        gg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        gg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
        const grid = new THREE.LineSegments(gg, new THREE.LineBasicNodeMaterial({ vertexColors: true }));
        grid.position.y = SEA_Y() + 0.02;
        sea.add(grid);

        //  Số độ trên mép khung — vĩ độ ở cạnh tây, kinh độ ở cạnh nam. Đặt NGOÀI
        //  mép khung như bản đồ giấy: số độ là chú thích của khung, không phải nội dung.
        //  Khoảng cách tới mép khung tính theo PIXEL (xem `layoutGrat`), không theo
        //  đơn vị thế giới: cách cũ cố định 34 đơn vị nên khung nhỏ thì số độ đè lên
        //  mép khung, phóng to thì trôi xa khỏi nó.
        gratLabels = [];
        const lab = (txt, x, z, side) => {
            const d = document.createElement('div');
            d.className = 'grat';
            d.textContent = txt;
            const o = new CSS2DObject(d);
            o.position.set(x, SEA_Y() + 0.05, z);
            o.userData.side = side;
            sea.add(o);
            gratLabels.push(o);
        };
        const deg = (v, pos1, neg) => fmtDeg(v, pos1, neg, 2);
        for (let k = Math.ceil(S_ / 0.10); k * 0.10 <= N_; k++) {
            const lat = k * 0.10;
            lab(deg(lat, 'N', 'S'), -CX - 34, lonLatToPx(W_, lat)[1] - CZ, 'w');
        }
        for (let k = Math.ceil(W_ / 0.10); k * 0.10 <= E_; k++) {
            const lon = k * 0.10;
            lab(deg(lon, 'E', 'W'), lonLatToPx(lon, N_)[0] - CX, CZ + 30, 's');
        }
        gratZoom = 0;

        sea.visible = S.sea;
        scene.add(sea);
    }

    //  Đặt lại số độ mỗi khi độ phóng đổi: tâm nhãn cách mép khung đúng nửa bề
    //  rộng (hoặc nửa bề cao) của chính nó + vài pixel. Kích thước đo một lần.
    let gratLabels = [], gratZoom = 0;
    function layoutGrat() {
        if (!sea || camera.zoom === gratZoom) return;
        gratZoom = camera.zoom;
        const upp = (camera.right - camera.left) / camera.zoom / VW;     // đơn vị thế giới / px
        for (const o of gratLabels) {
            const u = o.userData;
            if (!u.hw && o.element.offsetWidth) { u.hw = o.element.offsetWidth / 2; u.hh = o.element.offsetHeight / 2; }
            if (u.side === 'w') o.position.x = -CX - ((u.hw || 22) + 7) * upp;
            else o.position.z = CZ + ((u.hh || 5) + 6) * upp;
        }
    }

    function disposeSea() {
        if (!sea) return;
        for (const o of sea.children) {
            if (o.element) o.element.remove();
            if (o.geometry) o.geometry.dispose();
            if (o.material) o.material.dispose();
        }
        sea.clear();
        scene.remove(sea);
        sea = null;
    }


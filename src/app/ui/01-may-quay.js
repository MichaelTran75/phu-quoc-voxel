    /* ══════════════════════════════════════════════════════════════════════
       6 · MÁY QUAY
       ══════════════════════════════════════════════════════════════════════ */
    /*  Phương vị 0 — nhìn thẳng trục bắc–nam. Máy quay TRỰC GIAO không có phối
        cảnh, nên khung bản đồ hiện ra thẳng thớm đúng như tờ bản đồ giấy. Đảo dài
        1.900 đơn vị mà rộng 880 nên để trục dài dựng đứng cũng là cách tiêu bề
        ngang tiết kiệm nhất — thứ khan hiếm nhất trong khung Wix. */
    const HOME = { theta: 0, phi: 0.02 };
    const TILT = Math.PI * 0.30;
    /*  Phóng tối đa 240× khung toàn đảo (trước là 60×): ở 60× một công trình cỡ ký
        hiệu như Dinh Cậu chỉ rộng ~75 điểm ảnh, lớp nét mịn — lan can, rồng quấn
        cột, đai thùng — vẽ ra mà không ai phóng tới được. 240× thì một khối 38 m
        rộng ~80 điểm ảnh: vẫn còn thấy địa hình quanh công trình. */
    const MAX_ZOOM = 240;
    const CLOSE_PHI = 1.0, CLOSE_TURN = 0.5;      // cận cảnh: chếch 57° so với phương đứng, lệch 29° khỏi chính diện
    const DIST = 4000;
    const _sph = new THREE.Spherical();
    const _v = new THREE.Vector3(), _t = new THREE.Vector3(), _q = new THREE.Quaternion();
    let tweens = [], homeZoom = 1;

    const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    //  Mọi tween máy quay dùng chung một nhãn: cái mới thay cái cũ, không giằng co.
    function tween(ms, fn) {
        tweens = [];
        if (REDUCED || ms <= 0) { fn(1); invalidate(); return; }
        const t0 = performance.now();
        tweens.push(now => { const k = Math.min(1, (now - t0) / ms); fn(ease(k)); return k >= 1; });
        invalidate();
    }
    const shortest = d => ((d + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
    const angles = () => _sph.setFromVector3(_v.copy(camera.position).sub(controls.target));

    function place(theta, phi, target) {
        _sph.set(DIST, phi, theta);
        camera.position.copy(target).add(_v.setFromSpherical(_sph));
        controls.target.copy(target);
        camera.lookAt(target);
    }

    /*  Khớp khung nhìn vào KHUNG BẢN ĐỒ theo đúng góc cần nhìn: chiếu 8 đỉnh hộp
        về không gian máy quay rồi đo bề ngang, bề cao thật trên màn hình. Trừ luôn
        phần bị hai bảng bên và cụm đáy che, rồi dời tâm về giữa khoảng trống còn
        lại — không thì trong khung Wix hẹp, nửa đảo nằm khuất dưới bảng chú giải.
        Chỉ ĐO: đặt tạm máy quay, đo, rồi trả nguyên trạng — để còn bay tới mượt. */
    const _m = new THREE.Matrix4(), _right = new THREE.Vector3(), _up = new THREE.Vector3();
    function fitView(theta, phi) {
        return fitBox(theta, phi, -CX, CX, 0, BOX.topY, -CZ, CZ, 1.03, false);
    }
    /*  Khớp một hộp bất kỳ (khung toàn đảo, hay khung cận cảnh của một công trình).
        `pad` là hệ số chừa lề; `deep` đặt tâm xoay vào đúng độ sâu của tâm hộp —
        cần cho cận cảnh, để kéo xoay tiếp thì công trình quay tại chỗ. */
    function fitBox(theta, phi, bx0, bx1, by0, by1, bz0, bz1, pad, deep) {
        const w = container.clientWidth || 1, h = container.clientHeight || 1;
        const keepP = camera.position.clone(), keepQ = camera.quaternion.clone(), keepT = controls.target.clone();
        place(theta, phi, _t.set(0, 0, 0));
        camera.updateMatrixWorld();

        const inv = _m.copy(camera.matrixWorld).invert();
        let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
        for (let i = 0; i < 8; i++) {
            _v.set(i & 1 ? bx1 : bx0, i & 2 ? by1 : by0, i & 4 ? bz1 : bz0).applyMatrix4(inv);
            if (_v.x < x0) x0 = _v.x; if (_v.x > x1) x1 = _v.x;
            if (_v.y < y0) y0 = _v.y; if (_v.y > y1) y1 = _v.y;
        }

        /*  Mỗi bảng HUD có thể "ăn" vào lề cạnh (nằm bên trái/phải bản đồ) HOẶC vào
            lề trên/dưới (bản đồ nằm hẳn dưới/trên nó). Trên màn rộng thì ăn lề cạnh
            gần như không tốn gì vì khung bản đồ vốn dựng đứng; trên điện thoại thì
            ngược lại — bảng chú giải mà chiếm lề trái là bản đồ còn mỗi khe hẹp.
            Thử đủ các tổ hợp, giữ tổ hợp cho bản đồ to nhất. */
        const seen = el => { const s = getComputedStyle(el); return s.display !== 'none' ? el.getBoundingClientRect() : null; };
        const cr = container.getBoundingClientRect();
        const bl = seen($('.hud-tl')), br = seen($('.hud-tr')), bt = seen($('.tools')), bb = seen($('.hud-bc'));
        const bs = seen($('.hud-bl')), bd = seen($('#detail'));      // thẻ chi tiết: chỉ hiện khi đang chọn ghim
        //  Cụm đáy (thanh lớp + dòng số liệu) luôn chừa, cộng chỗ cho nhãn kinh độ ở mép nam.
        const gb0 = bb ? cr.bottom - bb.top + 22 : 62;
        const opts = [
            bl ? [{ l: bl.right - cr.left + 10 }, { t: bl.bottom - cr.top + 10 }] : [{}],
            br ? [{ r: cr.right - br.left + 10 }, { t: br.bottom - cr.top + 10 }] : [{}],
            bt ? [{ r: cr.right - bt.left + 10 }, { b: cr.bottom - bt.top + 10 }] : [{}],
            bs ? [{ l: bs.right - cr.left + 10 }, { b: cr.bottom - bs.top + 22 }] : [{}],
            bd ? [{ r: cr.right - bd.left + 10 }, { b: cr.bottom - bd.top + 10 }] : [{}]
        ];
        let zoom = 0, gl = 12, gr = 12, gt = 12, gb = gb0;
        for (const a of opts[0]) for (const b of opts[1]) for (const c of opts[2]) for (const d of opts[3]) for (const e of opts[4]) {
            const L = Math.max(12, a.l || 0, d.l || 0), R = Math.max(12, b.r || 0, c.r || 0, e.r || 0);
            const T = Math.max(12, a.t || 0, b.t || 0), B = Math.max(gb0, c.b || 0, d.b || 0, e.b || 0);
            const uw = Math.max(140, w - L - R), uh = Math.max(140, h - T - B);
            const z = Math.min(FRUSTUM * (w / h) * 2 * (uw / w) / (x1 - x0), FRUSTUM * 2 * (uh / h) / (y1 - y0)) / pad;
            if (z > zoom) { zoom = z; gl = L; gr = R; gt = T; gb = B; }
        }
        const perPx = (FRUSTUM / zoom * 2) / h;
        const wantX = (gl - gr) / 2 * perPx, wantY = (gb - gt) / 2 * perPx;
        _right.setFromMatrixColumn(camera.matrixWorld, 0);
        _up.setFromMatrixColumn(camera.matrixWorld, 1);
        const target = _right.clone().multiplyScalar((x0 + x1) / 2 - wantX)
            .add(_up.clone().multiplyScalar((y0 + y1) / 2 - wantY));
        if (deep) {
            _v.setFromMatrixColumn(camera.matrixWorld, 2);
            target.add(_v.multiplyScalar(_v.dot(_t.set((bx0 + bx1) / 2, (by0 + by1) / 2, (bz0 + bz1) / 2))));
        }

        camera.position.copy(keepP); camera.quaternion.copy(keepQ); controls.target.copy(keepT);
        camera.updateMatrixWorld();
        return { zoom, target };
    }

    //  Bay tới góc (theta, phi), khớp khung toàn đảo. ms = 0 là đặt thẳng.
    function flyView(theta, phi, ms) {
        const fit = fitView(theta, phi);
        angles();
        const th0 = _sph.theta, ph0 = _sph.phi, dth = shortest(theta - th0);
        const t0 = controls.target.clone(), z0 = camera.zoom;
        tween(ms, k => {
            controls.target.lerpVectors(t0, fit.target, k);
            camera.zoom = z0 * Math.pow(fit.zoom / z0, k);
            camera.updateProjectionMatrix();
            _sph.set(DIST, ph0 + (phi - ph0) * k, th0 + dth * k);
            camera.position.copy(controls.target).add(_v.setFromSpherical(_sph));
            camera.lookAt(controls.target);
        });
        return fit;
    }

    function goHome(ms) {
        hideDetail();
        if (S.spin) toggleSpin();
        const fit = flyView(HOME.theta, HOME.phi, ms);
        homeZoom = fit.zoom;
        //  Giới hạn phóng theo khung toàn đảo: thu nhỏ quá thì đảo thành một chấm,
        //  phóng quá thì một khối 38 m chiếm cả màn hình.
        controls.minZoom = homeZoom * 0.55;
        controls.maxZoom = homeZoom * MAX_ZOOM;
        S.atHome = true;
        setTiltButtons(false);
    }

    function orbitBy(d) {
        angles();
        const from = _sph.theta, phi = _sph.phi;
        S.atHome = false;
        tween(420, k => {
            _sph.set(DIST, phi, from + d * k);
            camera.position.copy(controls.target).add(_v.setFromSpherical(_sph));
            camera.lookAt(controls.target);
        });
    }

    function flyTo(x, z, zoom) {
        const t0 = controls.target.clone(), z0 = camera.zoom;
        const z1 = Math.max(controls.minZoom, Math.min(controls.maxZoom, zoom));
        angles();
        const keep = _sph.clone();
        S.atHome = false;
        tween(620, k => {
            controls.target.set(t0.x + (x - t0.x) * k, t0.y * (1 - k), t0.z + (z - t0.z) * k);
            camera.position.copy(controls.target).add(_v.setFromSpherical(keep));
            camera.zoom = z0 * Math.pow(z1 / z0, k);
            camera.updateProjectionMatrix();
            camera.lookAt(controls.target);
        });
    }

    /*  CẬN CẢNH một công trình: bay tới góc chếch, đứng về phía mặt tiền (lệch đi
        CLOSE_TURN để các nét song song không chồng lên nhau trong phép chiếu trực
        giao), phóng vừa khít khung `F` đo lúc dựng (xem spot). Trả về mức phóng. */
    function flyClose(F, ms) {
        angles();
        const th0 = _sph.theta, ph0 = _sph.phi;
        const theta = F.yaw === null ? th0 : Math.PI / 2 - F.yaw + CLOSE_TURN, dth = shortest(theta - th0);
        const fit = fitBox(theta, CLOSE_PHI, F.x - F.r, F.x + F.r, F.y0, F.y1, F.z - F.r, F.z + F.r, 1.25, true);
        const z1 = Math.max(controls.minZoom, Math.min(controls.maxZoom, fit.zoom));
        const t0 = controls.target.clone(), z0 = camera.zoom;
        S.atHome = false;
        tween(ms, k => {
            controls.target.lerpVectors(t0, fit.target, k);
            camera.zoom = z0 * Math.pow(z1 / z0, k);
            camera.updateProjectionMatrix();
            _sph.set(DIST, ph0 + (CLOSE_PHI - ph0) * k, th0 + dth * k);
            camera.position.copy(controls.target).add(_v.setFromSpherical(_sph));
            camera.lookAt(controls.target);
        });
        setTiltButtons(true);
        return z1;
    }

    function toAngles(theta, phi, ms) {
        angles();
        const t0 = _sph.theta, p0 = _sph.phi, dth = shortest(theta - t0);
        tween(ms, k => {
            _sph.set(DIST, p0 + (phi - p0) * k, t0 + dth * k);
            camera.position.copy(controls.target).add(_v.setFromSpherical(_sph));
            camera.lookAt(controls.target);
        });
    }

    function zoomBy(f) {
        const z0 = camera.zoom, z1 = Math.max(controls.minZoom, Math.min(controls.maxZoom, z0 * f));
        S.atHome = false;
        tween(260, k => { camera.zoom = z0 * Math.pow(z1 / z0, k); camera.updateProjectionMatrix(); });
    }

    /*  Mặc định nhìn thẳng xuống; nút này lật giữa nhìn xuống và góc chếch. Nhãn
        nút ghi HÀNH ĐỘNG sẽ làm ("Nghiêng 3D" / "Nhìn xuống"), không ghi trạng thái
        hiện tại. Đang xem toàn đảo thì khớp lại khung theo góc mới (nghiêng làm khung
        ngắn lại, không khớp thì bỏ trống cả nửa màn hình); đang phóng gần một chỗ
        thì giữ nguyên chỗ đó, chỉ đổi góc. */
    function toggleTilt() {
        angles();
        const flat = _sph.phi < 0.15, phi = flat ? TILT : HOME.phi;
        if (S.atHome || Math.abs(camera.zoom / homeZoom - 1) < 0.2) { flyView(_sph.theta, phi, 700); S.atHome = true; }
        else toAngles(_sph.theta, phi, 700);
        setTiltButtons(flat);
    }
    function setTiltButtons(tilted) {
        for (const b of document.querySelectorAll('[data-tilt]')) {
            b.querySelector('use').setAttribute('href', tilted ? '#i-topology-ring-2' : '#i-mountain');
            const s = b.querySelector('span');
            if (s) s.textContent = tilted ? 'Nhìn xuống' : 'Nghiêng 3D';
            b.classList.toggle('on', tilted);
        }
    }

    function toggleSpin() {
        S.spin = !S.spin;
        controls.autoRotate = S.spin;
        const b = $('#btnSpin');
        b.classList.toggle('on', S.spin);
        b.querySelector('use').setAttribute('href', S.spin ? '#i-pause' : '#i-play');
        b.querySelector('span').textContent = S.spin ? 'Dừng xoay' : 'Tự xoay';
        if (S.spin) S.atHome = false;
        invalidate();
    }

    //  Không cho kéo bản đồ trôi khỏi khung: tâm xoay kẹp trong mép khung dữ liệu.
    function clampTarget() {
        const t = controls.target;
        const x = Math.max(-CX, Math.min(CX, t.x)), z = Math.max(-CZ, Math.min(CZ, t.z));
        const y = Math.max(-20, Math.min(BOX.topY + 20, t.y));
        if (x !== t.x || y !== t.y || z !== t.z) {
            camera.position.x += x - t.x; camera.position.y += y - t.y; camera.position.z += z - t.z;
            t.set(x, y, z);
        }
    }


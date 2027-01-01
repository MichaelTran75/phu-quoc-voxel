    io.observe(container);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) invalidate(); });

    /*  NGHỈ KHI KHÔNG AI XEM (xem bia.js). Khung cuộn khuất 30 giây, hoặc cả tab bị ẩn 5 phút. */
    const REST_OUT = 30000, REST_TAB = 300000;
    let restIn = 0, shown = true;
    const away = () => !shown ? REST_OUT : document.hidden ? REST_TAB : 0;
    const planRest = () => { clearTimeout(restIn); const w = away(); if (w) restIn = setTimeout(rest, w); };
    const ioRest = new IntersectionObserver(es => { shown = es[es.length - 1].isIntersecting; planRest(); });
    ioRest.observe(container);
    document.addEventListener('visibilitychange', planRest);
    async function rest() {
        if (S.busy || first) return planRest();
        //  Đang mất mạng mà tải lại thì khung thành trang báo lỗi: đợi lượt sau.
        if (/^http/.test(location.protocol)) {
            try { if (!(await fetch(location.href, { method: 'HEAD', cache: 'no-store' })).ok) return planRest(); }
            catch (e) { return planRest(); }
        }
        if (!away()) return;
        for (const f of tweens) f(Infinity);                                      // đang bay dở: tới nơi luôn
        tweens = [];
        angles();
        const keep = {
            t: controls.target.toArray(), theta: _sph.theta, phi: _sph.phi, z: camera.zoom / homeZoom, home: S.atHome, parked: S.parked,
            show: { ...S.show }, sel: S.sel, clock: animClock, focus: S.focus && (S.focus.name || S.focus)
        };
        let shot = '';
        try { drawFrame(); shot = canvas.toDataURL('image/jpeg', 0.8); } catch (e) { console.warn(e); }
        //  Ảnh quá nhỏ là khung trống, quá to thì trình duyệt không cho cất: dùng ảnh bìa có sẵn.
        if (shot.length > 2e4 && shot.length < 4e6 && !S.atHome) keep.anh = shot;
        try { history.replaceState({ phuQuoc: keep }, ''); }
        catch (e) { delete keep.anh; history.replaceState({ phuQuoc: keep }, ''); }
        location.reload();
    }
    //  Mở lại đúng chỗ cũ. Mức phóng ghi theo khung toàn đảo nên cỡ khung đổi vẫn đúng.
    function restore() {
        const L = LUU;
        if (!L) return;
        animClock = L.clock;
        LAYERS.forEach(([k], i) => { if (S.show[k] !== L.show[k]) bar.children[i].click(); });
        if (L.sel >= 0) selectLandform(L.sel);
        const ref = L.focus && [...rows.keys()].find(r => (r.name || r) === L.focus);
        if (ref) openPlace(ref);
        tweens = [];
        if (L.home) flyView(L.theta, L.phi, 0);
        else {
            place(L.theta, L.phi, new THREE.Vector3(...L.t));
            camera.zoom = clampZoom(L.z * homeZoom);
            camera.updateProjectionMatrix();
        }
        S.atHome = L.home; S.parked = L.parked;
        setTiltButtons(L.phi > 0.15);
        invalidate();
    }

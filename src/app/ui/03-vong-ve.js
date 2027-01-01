    /* ══════════════════════════════════════════════════════════════════════
       8 · VÒNG VẼ — chỉ vẽ khi có thay đổi, và NGỦ hẳn khi không có gì để làm
       Bản cũ để requestAnimationFrame chạy 60–120 lần/giây vĩnh viễn, kể cả
       khi màn hình đứng yên. Nay vòng lặp tự tắt sau ~0,5 giây yên tĩnh và chỉ
       thức dậy khi có thao tác, tween hay hoạt cảnh. Hoạt cảnh công
       trình chạy ở 30 khung/giây là đủ mượt cho thuyền và chim — trên màn
       120 Hz như MacBook thì đó là bớt 3/4 số lần vẽ cả cảnh.

       TĨNH LẶNG KHI VẮNG NGƯỜI. Hoạt cảnh chỉ là trang trí: 60 giây không có
       thao tác nào (chuột, chạm, phím, cuộn) thì thuyền, chim, cabin, máy bay
       đứng lại và vòng vẽ ngủ hẳn — trang nhúng Wix để mở cả buổi không còn
       vẽ 30 khung/giây cho ai cả. Chạm vào là chạy tiếp từ đúng chỗ cũ.
       ══════════════════════════════════════════════════════════════════════ */
    let dirty = true, looping = false, quiet = 0, frames = 0, fps = 0, VW = 1, VH = 1;
    let tLast = performance.now(), lastAnim = 0, inView = true, lastInput = performance.now(), animClock = 0;
    const ANIM_MS = 1000 / 30, CALM_MS = 60000;
    const ARTL = () => { const out = []; for (const k in ART) out.push(ART[k]); return out; };
    let artList = [];
    //  Mức chi tiết theo độ phóng: nét mịn chỉ hiện khi đủ gần để đọc được.
    function updateLOD() {
        const z = camera.zoom / homeZoom, lv = z >= MICRO_AT ? 2 : z >= FINE_AT ? 1 : 0;
        //  Bề dày nét theo mức phóng, đổi ra điểm ảnh bộ đệm.
        const k = Math.min(1, Math.max(0, Math.log(z / 4) / Math.log(20))), pr = S.pr;
        artU.view.value.set(S.fbW || 1, S.fbH || 1);
        //  Nửa điểm ảnh (đơn vị cảnh) trừ nửa bề rộng tỉnh lộ: tỉnh lộ không bao giờ mảnh dưới một điểm ảnh.
        roadGrow.value = Math.max(0, FRUSTUM / (camera.zoom * (S.fbH || 1)) - ROAD_STYLE.primary.w / 2);
        artU.w[0].value = (0.6 + 0.75 * k) * pr; artU.w[1].value = (0.5 + 0.3 * k) * pr; artU.w[2].value = 0.5 * pr;
        laneU.k.value = camera.zoom * (S.fbH || 1) / (2 * FRUSTUM); laneU.pr.value = pr; laneU.w.value = (1.5 + 0.7 * k) * pr;
        laneU.hot.value = S.hot && S.hot.cat === 'port' ? INFRA.indexOf(S.hot) : -1;
        if (lv === S.fineOn) return;
        S.fineOn = lv;
        for (const A of artList) for (const o of A.lod) o.m.visible = lv >= o.lvl;
    }
    const onInput = () => { const was = performance.now() - lastInput > CALM_MS; lastInput = performance.now(); if (was) invalidate(); };
    for (const ev of ['pointerdown', 'pointermove', 'wheel', 'keydown', 'touchstart'])
        addEventListener(ev, onInput, { passive: true, capture: true });

    function runArt() {
        for (let i = 0; i < artList.length; i++) {
            const A = artList[i];
            if (!A.group.visible) continue;
            for (let j = 0; j < A.upd.length; j++) A.upd[j](animClock);
        }
    }

    function loop() {
        const now = performance.now();
        let busy = false;
        if (tweens.length) { tweens = tweens.filter(f => !f(now)); dirty = true; busy = true; }
        if (controls.update()) busy = true;        // tự bắn 'change' khi có chuyển động
        clampTarget();
        //  Toàn đảo ↔ phóng vào: đổi độ phân giải khi máy quay đã đứng; hai ngưỡng lệch
        //  nhau để không đổi qua đổi lại quanh một mức phóng.
        if (PR_FAR !== PR_MAX && !busy && S.wide !== camera.zoom < homeZoom * (S.wide ? 2 : 1.6)) {
            S.wide = !S.wide;
            fitBuffer();
            dirty = true;
        }
        //  Đồng hồ hoạt cảnh chỉ chạy khi hoạt cảnh chạy: dừng lúc vắng người rồi
        //  tiếp tục thì vật đi tiếp từ chỗ cũ, không nhảy cóc.
        if (!REDUCED && now - lastInput < CALM_MS) {
            let any = false;
            for (let i = 0; i < artList.length; i++) if (artList[i].group.visible && artList[i].upd.length) { any = true; break; }
            if (any) {
                busy = true;
                if (now - lastAnim >= ANIM_MS) {
                    animClock += Math.min(100, now - (lastAnim || now)) / 1000;
                    lastAnim = now;
                    runArt();
                    dirty = true;
                }
            } else lastAnim = 0;
        } else lastAnim = 0;
        if (dirty) {
            dirty = false;
            updateLOD();
            layoutGrat();
            renderer.render(scene, camera);
            syncPins();
            labels.render(scene, camera);
            updateOverlays();
            frames++;
        }
        if (now - tLast > 500) {
            fps = Math.round(frames * 1000 / (now - tLast));
            frames = 0; tLast = now;
        }
        quiet = busy || dirty ? 0 : quiet + 1;
        if (quiet > 30) {                          // ~0,5 giây không có gì → ngủ
            looping = false;
            fps = 0;
            renderer.setAnimationLoop(null);
        }
    }
    function wake() {
        quiet = 0;
        if (!looping && inView && !document.hidden) { looping = true; renderer.setAnimationLoop(loop); }
    }
    const invalidate = () => { dirty = true; wake(); };
    controls.addEventListener('change', invalidate);
    controls.addEventListener('start', () => { S.atHome = S.parked = false; tweens = []; wake(); });

    /*  Khung Wix cuộn khuất, hoặc tab bị ẩn: dừng hẳn vòng lặp. Trình duyệt đã tự
        hãm requestAnimationFrame của iframe khuất, nhưng tự dừng thì chắc chắn
        hoạt cảnh không ăn pin ở đâu đó ngoài tầm mắt. */
    const io = new IntersectionObserver(es => {
        inView = es[es.length - 1].isIntersecting;
        if (inView) invalidate();
        else if (looping) { looping = false; renderer.setAnimationLoop(null); }
    });
    io.observe(container);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) invalidate(); });

    /*  Tỉ lệ điểm ảnh: tối đa PR_MAX (1,5×; bản màu nước 0,75×,
        riêng khung toàn đảo PR_FAR = 1×), rồi hạ xuống cho vừa NGÂN
        SÁCH tổng số điểm ảnh. Ví dụ: 1440×900 → 1,5× (2,9 triệu điểm); cửa sổ đầy màn 6K → ~1,25× (8 triệu điểm, ~128 MB bộ đệm thay vì
        ~1,2 GB của bản cũ). */
    function pixelRatioFor(w, h) {
        const dpr = window.devicePixelRatio || 1;
        //  Màn thường: vẽ dư 1,5 lần thay cho khử răng cưa đa mẫu (xem 00-khoi-dong.js).
        //  Màn mật độ cao cũng dừng ở 1,5: bớt 44% điểm ảnh so với 2×, nét chỉ mềm đi chút ít.
        return Math.max(0.5, Math.min(dpr * 1.5, S.wide ? PR_FAR : PR_MAX, Math.sqrt(PX_BUDGET / (w * h))));
    }
    const ro = new ResizeObserver(resize);
    ro.observe(container);
    function fitBuffer() {
        const w = VW, h = VH, pr = pixelRatioFor(w, h);
        //  MỘT lần cấp lại bộ đệm (setPixelRatio rồi setSize là hai lần).
        renderer.setDrawingBufferSize(w, h, pr);
        dropIdleColorBuffer();
        S.pr = pr; S.fbW = Math.floor(w * pr); S.fbH = Math.floor(h * pr);
    }
    function resize() {
        const w = container.clientWidth || 1, h = container.clientHeight || 1;
        const a = w / h;
        VW = w; VH = h;
        camera.left = -FRUSTUM * a; camera.right = FRUSTUM * a;
        camera.top = FRUSTUM; camera.bottom = -FRUSTUM;
        camera.updateProjectionMatrix();
        fitBuffer();
        renderer.domElement.style.width = w + 'px';
        renderer.domElement.style.height = h + 'px';
        labels.setSize(w, h);
        //  Đang ở khung toàn đảo thì khớp lại theo cỡ mới — khung Wix co giãn theo
        //  bề ngang trang, không khớp lại thì đảo lệch hoặc tràn.
        if (!first && S.atHome && !tweens.length) {
            angles();
            const tilted = _sph.phi > 0.15;
            const fit = flyView(_sph.theta, _sph.phi, 0);
            if (!tilted) { homeZoom = fit.zoom; controls.minZoom = homeZoom * 0.55; controls.maxZoom = homeZoom * MAX_ZOOM; }
        }
        lastScale = '';
        gratZoom = 0;
        invalidate();
    }
    //  Kéo cửa sổ sang màn có mật độ điểm ảnh khác: tính lại tỉ lệ.
    let dprMQ = null;
    const watchDpr = () => {
        if (dprMQ) dprMQ.removeEventListener('change', onDpr);
        dprMQ = matchMedia('(resolution: ' + (window.devicePixelRatio || 1) + 'dppx)');
        dprMQ.addEventListener('change', onDpr);
    };
    const onDpr = () => { watchDpr(); resize(); };
    watchDpr();

    /*  Dọn sạch khi rời trang thật sự. Trang được cất vào bộ đệm lùi/tiến
        (persisted) thì GIỮ NGUYÊN — tháo hết ra thì lúc người xem bấm "Quay lại"
        trang hiện về chỉ còn khung trống. */
    let disposed = false;
    addEventListener('pagehide', e => {
        if (e.persisted || disposed) return;
        disposed = true;
        renderer.setAnimationLoop(null);
        ro.disconnect(); io.disconnect();
        disposeVoxels(); disposePins(); disposeSeabed(); disposeArt(); disposeArtMats();
        disposeLines(roads); laneMat.dispose();
        disposeSea();
        voxMat.dispose(); seaMat.dispose();
        atlas.dispose(); palette.dispose(); hypso.dispose(); bathyRamp.dispose();
        controls.dispose();
        renderer.dispose();
    });


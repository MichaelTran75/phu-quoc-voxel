    /* ══════════════════════════════════════════════════════════════════════
       8 · VÒNG VẼ — chỉ vẽ khi có thay đổi, và NGỦ hẳn khi không có gì để làm
       Bản cũ để requestAnimationFrame chạy 60–120 lần/giây vĩnh viễn, kể cả
       khi màn hình đứng yên. Nay vòng lặp tự tắt sau ~0,5 giây yên tĩnh và chỉ
       thức dậy khi có thao tác, tween, tự xoay hay hoạt cảnh. Hoạt cảnh công
       trình chạy ở 30 khung/giây là đủ mượt cho thuyền và chim — trên màn
       120 Hz như MacBook thì đó là bớt 3/4 số lần vẽ cả cảnh.

       TĨNH LẶNG KHI VẮNG NGƯỜI. Hoạt cảnh chỉ là trang trí: 60 giây không có
       thao tác nào (chuột, chạm, phím, cuộn) thì thuyền, chim, cabin, máy bay
       đứng lại và vòng vẽ ngủ hẳn — trang nhúng Wix để mở cả buổi không còn
       vẽ 30 khung/giây cho ai cả. Chạm vào là chạy tiếp từ đúng chỗ cũ. Tự xoay
       thì KHÔNG dừng: đó là lệnh người xem tự bật.
       ══════════════════════════════════════════════════════════════════════ */
    let dirty = true, looping = false, quiet = 0, frames = 0, fps = 0, draws = 0, VW = 1, VH = 1;
    let tLast = performance.now(), lastAnim = 0, inView = true, lastInput = performance.now(), animClock = 0;
    const ANIM_MS = 1000 / 30, CALM_MS = 60000;
    const ARTL = () => { const out = []; for (const k in ART) out.push(ART[k]); return out; };
    let artList = [];
    //  Mức chi tiết theo độ phóng: nét mịn chỉ hiện khi đủ gần để đọc được.
    function updateLOD() {
        const on = camera.zoom >= homeZoom * FINE_AT;
        if (on === S.fineOn) return;
        S.fineOn = on;
        for (const A of artList) for (const m of A.fine) m.visible = on;
    }
    const onInput = () => { const was = performance.now() - lastInput > CALM_MS; lastInput = performance.now(); if (was) invalidate(); };
    for (const ev of ['pointerdown', 'pointermove', 'wheel', 'keydown', 'touchstart'])
        addEventListener(ev, onInput, { passive: true, capture: true });

    function loop() {
        const now = performance.now();
        let busy = false;
        if (tweens.length) { tweens = tweens.filter(f => !f(now)); dirty = true; busy = true; }
        if (controls.update()) busy = true;        // tự bắn 'change' khi có chuyển động
        clampTarget();
        if (S.spin) busy = true;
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
                    for (let i = 0; i < artList.length; i++) {
                        const A = artList[i];
                        if (!A.group.visible) continue;
                        for (let j = 0; j < A.upd.length; j++) A.upd[j](animClock);
                    }
                    dirty = true;
                }
            } else lastAnim = 0;
        } else lastAnim = 0;
        if (dirty) {
            dirty = false;
            updateLOD();
            layoutGrat();
            renderer.render(scene, camera);
            labels.render(scene, camera);
            if (pins) declutter();
            updateOverlays();
            frames++;
            //  info.render là số liệu CỦA KHUNG VỪA VẼ; đọc nó ở nhịp nghỉ luôn ra 0.
            draws = renderer.info.render.drawCalls || draws;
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
    controls.addEventListener('start', () => { S.atHome = false; tweens = []; wake(); });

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

    /*  Tỉ lệ điểm ảnh: tối đa 2× (độ phân giải gốc của màn Retina), rồi hạ xuống
        cho vừa NGÂN SÁCH tổng số điểm ảnh. Ví dụ: 1440×900 @2x → 2× đủ (5,2 triệu
        điểm); cửa sổ đầy màn 6K → ~1,25× (8 triệu điểm, ~128 MB bộ đệm thay vì
        ~1,2 GB của bản cũ). */
    function pixelRatioFor(w, h) {
        const dpr = window.devicePixelRatio || 1;
        return Math.max(0.5, Math.min(dpr, 2, Math.sqrt(PX_BUDGET / (w * h))));
    }
    const ro = new ResizeObserver(resize);
    ro.observe(container);
    function resize() {
        const w = container.clientWidth || 1, h = container.clientHeight || 1;
        const a = w / h, pr = pixelRatioFor(w, h);
        VW = w; VH = h;
        camera.left = -FRUSTUM * a; camera.right = FRUSTUM * a;
        camera.top = FRUSTUM; camera.bottom = -FRUSTUM;
        camera.updateProjectionMatrix();
        //  MỘT lần cấp lại bộ đệm (setPixelRatio rồi setSize là hai lần).
        renderer.setDrawingBufferSize(w, h, pr);
        renderer.domElement.style.width = w + 'px';
        renderer.domElement.style.height = h + 'px';
        dropIdleColorBuffer();
        labels.setSize(w, h);
        S.pr = pr; S.fbW = Math.floor(w * pr); S.fbH = Math.floor(h * pr);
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
        ro.disconnect(); io.disconnect(); clearInterval(statTimer);
        disposeVoxels(); disposePins(); disposeSeabed(); disposeArt(); artMat.dispose();
        disposeLines(roads); disposeLines(ferries);
        disposeSea();
        voxMat.dispose(); seaMat.dispose();
        atlas.dispose(); palette.dispose(); hypso.dispose(); bathyRamp.dispose();
        controls.dispose();
        renderer.dispose();
    });


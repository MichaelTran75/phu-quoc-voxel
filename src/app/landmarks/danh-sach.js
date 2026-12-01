    /* ── lắp ráp ba lớp ───────────────────────────────────────────────────── */
    const ART = {};
    function disposeArt() {
        for (const k in ART) {
            const A = ART[k];
            A.group.traverse(o => { if (o.geometry) o.geometry.dispose(); });
            scene.remove(A.group);
            delete ART[k];
        }
    }
    /*  KHUNG CẬN CẢNH của từng điểm mốc, đo ngay lúc dựng: `spot` chạy hàm dựng
        rồi xem nó vừa thêm những nét nào (cả nhóm con tĩnh như vành đu quay), lấy
        các đầu nét trong bán kính FOCUS_R quanh ghim — tâm là trung vị, bán kính là
        phân vị 90, cao độ phân vị 2–98 — nên vài nét vươn xa (tuyến cáp, kè, đường
        băng) không kéo khung rộng ra. Bấm ghim thì máy quay bay tới khung này (xem
        flyClose). Không đo được (ghim không có công trình) thì dùng khung mặc định. */
    const FOCUS = {}, FOCUS_R = 40;
    const pct = (a, f) => a[Math.min(a.length - 1, Math.max(0, Math.round((a.length - 1) * f)))];
    function spot(A, s, fn) {
        const K = A.K, n0 = K.buf[0].p.length, n1 = K.buf[1].p.length, c0 = A.group.children.length;
        K.first = null;
        fn();
        if (!s) return;
        const xs = [], ys = [], zs = [];
        const take = (x, y, z) => { if (Math.hypot(x - s.x, z - s.z) <= FOCUS_R) { xs.push(x); ys.push(y); zs.push(z); } };
        for (const [b, n] of [[K.buf[0].p, n0], [K.buf[1].p, n1]]) for (let i = n; i < b.length; i += 3) take(b[i], b[i + 1], b[i + 2]);
        for (let i = c0; i < A.group.children.length; i++) {
            const o = A.group.children[i];
            o.updateMatrixWorld(true);
            o.traverse(m => {
                const pa = m.geometry && m.geometry.attributes.position;
                if (!pa || pa.usage === THREE.DynamicDrawUsage) return;      // bể nét động: chưa có toạ độ
                for (let j = 0; j < pa.count; j++) { _fv.fromBufferAttribute(pa, j).applyMatrix4(m.matrixWorld); take(_fv.x, _fv.y, _fv.z); }
            });
        }
        if (xs.length < 8) return;
        const num = (a, b) => a - b, x = pct(xs.slice().sort(num), 0.5), z = pct(zs.slice().sort(num), 0.5);
        const d = xs.map((v, i) => Math.hypot(v - x, zs[i] - z)).sort(num);
        ys.sort(num);
        FOCUS[s.it.name] = { x, z, y0: pct(ys, 0.02), y1: pct(ys, 0.98), r: Math.max(2.5, pct(d, 0.9)), yaw: K.first };
    }
    const _fv = new THREE.Vector3();

    function buildArt() {
        disposeArt();
        S.artSegs = 0;
        for (const k in FOCUS) delete FOCUS[k];
        const mk = key => {
            const A = { group: new THREE.Group(), fine: [], upd: [], K: lineKit() };
            ART[key] = A;
            return A;
        };
        const T = mk('dulich'), G = mk('giaothong'), H = mk('hatang');
        const at = siteOf;
        //  Du lịch
        const vw = at('VinWonders Phú Quốc'); if (vw) spot(T, vw, () => ferrisWheel(T.K, T, vw, 7.2));
        const sw = at('Sun World Hòn Thơm'); if (sw) spot(T, sw, () => aquatopia(T.K, sw));
        const kb = at('Cầu Hôn'); if (kb) spot(T, kb, () => kissBridge(T.K, T, kb));
        const ap = at('Trung tâm hội nghị APEC 2027'); if (ap) spot(T, ap, () => apecCluster(T.K, ap));
        const gw = at('Grand World Phú Quốc'); if (gw) spot(T, gw, () => grandWorld(T.K, T, gw));
        const sf = at('Vinpearl Safari'); if (sf) spot(T, sf, () => safari(T.K, sf));
        const pr = at('Di tích Nhà tù Phú Quốc'); if (pr) spot(T, pr, () => prisonCamp(T.K, pr));
        const np = at('Vườn quốc gia Phú Quốc'); if (np) spot(T, np, () => nationalPark(T.K, np));
        const st = at('Khu du lịch Suối Tranh'); if (st) spot(T, st, () => waterfall(T.K, st));
        const ts = at('Tiên Sơn Đỉnh'); if (ts) spot(T, ts, () => viewpoint(T.K, ts));
        const ms = at('Bảo tàng Cội Nguồn'); if (ms) spot(T, ms, () => museum(T.K, ms));
        const dc = at('Dinh Cậu'); if (dc) spot(T, dc, () => dinhCau(T.K, T, dc));
        const hq = at('Thiền viện Trúc Lâm Hộ Quốc'); if (hq) spot(T, hq, () => hoQuoc(T.K));
        const nm = at('Chợ đêm Dinh Cậu'); if (nm) spot(T, nm, () => nightMarket(T.K, T));
        const fs = at('Nhà thùng nước mắm Khải Hoàn'); if (fs) spot(T, fs, () => fishSauce(T.K, fs));
        const pf = at('Vườn tiêu Ngọc Hà'); if (pf) spot(T, pf, () => pepperFarm(T.K, pf));
        const gc = at('Sân golf Vinpearl Phú Quốc'); if (gc) spot(T, gc, () => golfCourse(T.K));
        _sd = 20260810;
        resort(T.K, 103.84897, 10.33447, 'resort');      // Bãi Dài — Vinpearl
        resort(T.K, 103.97370, 10.13802, 'long');        // Bãi Trường — Long Beach
        resort(T.K, 104.00750, 10.03450, 'town');        // Sunset Town, An Thới
        resort(T.K, 104.03000, 10.04500, 'bungalow');    // Bãi Sao
        fishingVillage(T.K, 104.05260, 10.18172, 'pier');        // Hàm Ninh — bờ đông
        fishingVillage(T.K, 103.94166, 10.38602, 'starfish');    // Rạch Vẹm — bờ bắc
        fishingVillage(T.K, 103.92205, 10.27799, 'river');       // Cửa Cạn — cửa sông
        vessels(T);
        birdFlocks(T);
        //  Giao thông
        spot(G, at('Sân bay Quốc tế Phú Quốc'), () => airport(G.K, G));
        const portSites = [['Cảng An Thới', 'ferry'], ['Cảng Bãi Vòng', 'roro'], ['Cảng Hành khách Quốc tế Dương Đông', 'cruise'],
            ['Cảng cá Dương Đông', 'fish'], ['Cảng cá Hàm Ninh', 'fish']];
        for (const [n, kind] of portSites) { const p = at(n); if (p) spot(G, p, () => port(G.K, p, kind)); }
        spot(G, at('Cáp treo Hòn Thơm'), () => cableCar(G.K, G));
        lighthouse(G.K, 104.01204, 10.01184);            // Hải đăng An Thới
        lighthouse(G.K, 104.03356, 10.00137);            // Hải đăng Hòn Dăm
        ferryTraffic(G);
        //  Hạ tầng
        const dam = at('Đập & trạm bơm nước thô Dương Đông'), lake = at('Hồ Dương Đông');
        if (dam && lake) spot(H, dam, () => damAndPump(H.K, dam, lake));
        for (const n of ['Nhà máy nước Dương Đông', 'Nhà máy nước Dương Đông 2']) { const p = at(n); if (p) spot(H, p, () => waterPlant(H.K, p, p.plan)); }
        for (const n of ['Hồ Cửa Cạn', 'Hồ Suối Lớn']) { const p = at(n); if (p) spot(H, p, () => plannedLake(H.K, p)); }
        const w1 = at('Nhà máy xử lý rác Đồng Cây Sao'); if (w1) spot(H, w1, () => wastePlant(H.K, w1, 'sort'));
        const w2 = at('Nhà máy xử lý rác Bãi Bổn'); if (w2) spot(H, w2, () => wastePlant(H.K, w2, 'burn'));

        for (const key in ART) {
            const A = ART[key], [c, f] = kitMeshes(A.K);
            if (c) A.group.add(c);
            if (f) { A.group.add(f); A.fine.push(f); }
            A.K = null;                                    // trả mảng tạm cho bộ thu gom
            for (const u of A.upd) u(0);
            A.group.visible = !!S.show[key];
            scene.add(A.group);
        }
        S.fineOn = null;
    }


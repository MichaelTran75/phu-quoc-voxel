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
    function buildArt() {
        disposeArt();
        S.artSegs = 0;
        const mk = key => {
            const A = { group: new THREE.Group(), fine: [], upd: [], K: lineKit() };
            ART[key] = A;
            return A;
        };
        const T = mk('dulich'), G = mk('giaothong'), H = mk('hatang');
        const at = siteOf;
        //  Du lịch
        const vw = at('VinWonders Phú Quốc'); if (vw) ferrisWheel(T.K, T, vw, 7.2);
        const sw = at('Sun World Hòn Thơm'); if (sw) aquatopia(T.K, sw);
        const kb = at('Cầu Hôn'); if (kb) kissBridge(T.K, T, kb);
        const ap = at('Trung tâm hội nghị APEC 2027'); if (ap) apecCluster(T.K, ap);
        const gw = at('Grand World Phú Quốc'); if (gw) grandWorld(T.K, T, gw);
        const sf = at('Vinpearl Safari'); if (sf) safari(T.K, sf);
        const pr = at('Di tích Nhà tù Phú Quốc'); if (pr) prisonCamp(T.K, pr);
        const np = at('Vườn quốc gia Phú Quốc'); if (np) nationalPark(T.K, np);
        const st = at('Khu du lịch Suối Tranh'); if (st) waterfall(T.K, st);
        const ts = at('Tiên Sơn Đỉnh'); if (ts) viewpoint(T.K, ts);
        const ms = at('Bảo tàng Cội Nguồn'); if (ms) museum(T.K, ms);
        const dc = at('Dinh Cậu'); if (dc) dinhCau(T.K, T, dc);
        if (at('Thiền viện Trúc Lâm Hộ Quốc')) hoQuoc(T.K);
        if (at('Chợ đêm Dinh Cậu')) nightMarket(T.K, T);
        const fs = at('Nhà thùng nước mắm Khải Hoàn'); if (fs) fishSauce(T.K, fs);
        const pf = at('Vườn tiêu Ngọc Hà'); if (pf) pepperFarm(T.K, pf);
        if (at('Sân golf Vinpearl Phú Quốc')) golfCourse(T.K);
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
        airport(G.K, G);
        const portSites = [['Cảng An Thới', 'ferry'], ['Cảng Bãi Vòng', 'roro'], ['Cảng Hành khách Quốc tế Dương Đông', 'cruise'],
            ['Cảng cá Dương Đông', 'fish'], ['Cảng cá Hàm Ninh', 'fish']];
        for (const [n, kind] of portSites) { const p = at(n); if (p) port(G.K, p, kind); }
        cableCar(G.K, G);
        lighthouse(G.K, 104.01204, 10.01184);            // Hải đăng An Thới
        lighthouse(G.K, 104.03356, 10.00137);            // Hải đăng Hòn Dăm
        ferryTraffic(G);
        //  Hạ tầng
        const dam = at('Đập & trạm bơm nước thô Dương Đông'), lake = at('Hồ Dương Đông');
        if (dam && lake) damAndPump(H.K, dam, lake);
        for (const n of ['Nhà máy nước Dương Đông', 'Nhà máy nước Dương Đông 2']) { const p = at(n); if (p) waterPlant(H.K, p, p.plan); }
        for (const n of ['Hồ Cửa Cạn', 'Hồ Suối Lớn']) { const p = at(n); if (p) plannedLake(H.K, p); }
        const w1 = at('Nhà máy xử lý rác Đồng Cây Sao'); if (w1) wastePlant(H.K, w1, 'sort');
        const w2 = at('Nhà máy xử lý rác Bãi Bổn'); if (w2) wastePlant(H.K, w2, 'burn');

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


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
    function spot(A, s, fn, near) {                  // near: bán kính lấy nét riêng (tuyến dài)
        const K = A.K.pack(), n0 = K.buf.map(b => b.p.length), c0 = A.group.children.length;
        K.first = null;
        fn();
        if (!s) return;
        const xs = [], ys = [], zs = [];
        const R2 = Math.pow(near || FOCUS_R, 2);
        const take = (x, y, z) => { const dx = x - s.x, dz = z - s.z; if (dx * dx + dz * dz <= R2) { xs.push(x); ys.push(y); zs.push(z); } };
        for (const l of [0, 1]) { const b = K.buf[l].p; for (let i = n0[l]; i < b.length; i += 3) take(b[i], b[i + 1], b[i + 2]); }
        for (let i = c0; i < A.group.children.length; i++) {
            const o = A.group.children[i];
            o.updateMatrixWorld(true);
            o.traverse(m => {
                const pa = m.userData.seg;
                if (!pa) return;                                             // bể nét động: chưa có toạ độ
                for (let j = 0; j < pa.length; j += 3) { _fv.fromArray(pa, j).applyMatrix4(m.matrixWorld); take(_fv.x, _fv.y, _fv.z); }
            });
        }
        HIT.mark(s.it, K, A, c0);
        if (xs.length < 8) return;
        //  Sắp xếp bằng mảng kiểu: sort() của nó so số trực tiếp, không gọi hàm so
        //  sánh (hàm ấy trả số thực, mỗi lần gọi là một số đóng hộp).
        const sx = Float64Array.from(xs).sort(), sz = Float64Array.from(zs).sort(), sy = Float64Array.from(ys).sort();
        const x = pct(sx, 0.5), z = pct(sz, 0.5), d = new Float64Array(xs.length);
        for (let i = 0; i < d.length; i++) { const dx = xs[i] - x, dz = zs[i] - z; d[i] = Math.sqrt(dx * dx + dz * dz); }
        d.sort();
        FOCUS[s.it.name] = { x, z, y0: pct(sy, 0.02), y1: pct(sy, 0.98), r: Math.max(2.5, pct(d, 0.9)), yaw: K.first };
    }
    const _fv = new THREE.Vector3();

    function buildArt() {
        disposeArt();
        S.artSegs = S.artTris = 0;
        for (const k in FOCUS) delete FOCUS[k];
        const mk = key => {
            const A = { group: new THREE.Group(), lod: [], upd: [], K: lineKit() };
            ART[key] = A;
            return A;
        };
        const T = mk('dulich'), G = mk('giaothong'), H = mk('hatang');
        const L = mk('luon');                            // sân bay, tàu điện, đập: luôn hiện, không theo nút lớp nào
        const at = siteOf;
        //  Du lịch
        const vw = at('VinWonders Phú Quốc'); if (vw) spot(T, vw, () => { mapFrame(T.K, vw.px, vw.py, -2.2); ferrisWheel(T.K, T, vw, 7.2); fairyCastle(T.K, vw); vinRides(T.K, T); });
        const sw = at('Sun World Hòn Thơm'); if (sw) spot(T, sw, () => aquatopia(T.K, sw));
        const kb = at('Cầu Hôn'); if (kb) spot(T, kb, () => kissBridge(T.K, T), 4.2);
        const ap = at('Trung tâm hội nghị APEC 2027'); if (ap) spot(T, ap, () => apecCluster(T.K, ap));
        const kh = at('Đại lộ khách sạn APEC'); if (kh) spot(T, kh, () => hotelRow(T.K, kh), 10);
        const dl = at('Đại lộ APEC'); if (dl) spot(T, dl, () => apecAvenue(T.K), 9);
        const gw = at('Grand World Phú Quốc'); if (gw) spot(T, gw, () => grandWorld(T.K, T, gw));
        const sf = at('Vinpearl Safari'); if (sf) { spot(T, sf, () => safari(T.K, T, sf)); FOCUS[sf.it.name].r *= 0.7; }      // khu trải dẹt: hộp khung hình thừa nhiều, thu lại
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
        const sh = at('Chùa Sùng Hưng'); if (sh) spot(T, sh, () => sungHung(T.K));
        const cd = at('Thánh thất Cao Đài Dương Đông'); if (cd) spot(T, cd, () => caoDai(T.K));
        const nt = at('Đền thờ Nguyễn Trung Trực'); if (nt) spot(T, nt, () => nguyenTrungTruc(T.K));
        const su = at('Thị trấn Hoàng Hôn'); if (su) spot(T, su, () => sunsetTown(T.K, T), 7);
        const jw = at('JW Marriott Phú Quốc Emerald Bay'); if (jw) spot(T, jw, () => jwMarriott(T.K, jw));
        const tq = at('Cung điện Hải Vương'); if (tq) spot(T, tq, () => thuyCung(T.K, tq));
        const cc = at('Corona Casino'); if (cc) spot(T, cc, () => coronaCasino(T.K, cc));
        const ic = at('InterContinental Phú Quốc Long Beach'); if (ic) spot(T, ic, () => interContinental(T.K, ic));
        const ca = at('Nhà thờ An Thới'); if (ca) spot(T, ca, () => anThoiChurch(T.K, ca));
        const ch = at('Nhà thờ Dương Đông'); if (ch) spot(T, ch, () => duongDongChurch(T.K, ch));
        const ds = at('Đài tưởng niệm đồi Sim'); if (ds) spot(T, ds, () => doiSim(T.K, ds));
        const ls = at('Đền thờ Liệt sĩ Phú Quốc'); if (ls) spot(T, ls, () => denLietSi(T.K, ls));
        const hc = at('Quảng trường Hồ Chí Minh'); if (hc) spot(T, hc, () => hoChiMinhSquare(T.K, hc));
        const gl = at('Đền thờ vua Gia Long'); if (gl) spot(T, gl, () => giaLongTemple(T.K, gl));
        const cm = at('Chợ Dương Đông'); if (cm) spot(T, cm, () => duongDongMarket(T.K, cm));
        const ee = at('Tháp Mắt Đại Bàng'); if (ee) spot(T, ee, () => eagleEye(T.K, T, ee));
        _sd = 20260810;
        resort(T.K, 103.84897, 10.33447, 'resort');      // Bãi Dài — Vinpearl
        spot(T, at('Bãi Trường'), () => resort(T.K, 103.97370, 10.13802, 'long'));
        spot(T, at('Bãi Sao'), () => resort(T.K, 104.03650, 10.05600, 'bungalow'));
        spot(T, at('Làng chài Hàm Ninh'), () => fishingVillage(T.K, 104.05260, 10.18172, 'pier'));      // bờ đông
        spot(T, at('Làng chài Rạch Vẹm'), () => fishingVillage(T.K, 103.94166, 10.38602, 'starfish'));  // bờ bắc
        spot(T, at('Làng chài Cửa Cạn'), () => fishingVillage(T.K, 103.92205, 10.27799, 'river'));      // cửa sông
        for (const [n, fn] of [['Dinh Bà Thủy Long Thánh Mẫu', dinhBa], ['Đình thần Dương Đông', dinhThan], ['Chùa Sùng Đức', sungDuc],
            ['Bảo tàng Gấu Teddy', teddyMuseum], ['Sân khấu Tinh hoa Việt Nam', tinhHoaStage]]) { const p = at(n); if (!p) continue;
            //  Công trình vẽ to hơn thật nên hai nơi này dạt 60–80 m cho khỏi chồng Dinh Cậu, Sùng Hưng.
            const to = { 'Dinh Bà Thủy Long Thánh Mẫu': [103.95795, 10.21613], 'Đình thần Dương Đông': [103.96175, 10.21410] }[n];
            if (to) [p.px, p.py] = lonLatToPx(...to);
            spot(T, p, () => fn(T.K, p)); }
        for (const [n, kind] of [['Hòn Móng Tay', 'swing'], ['Hòn Mây Rút Ngoài', 'house'], ['Hòn Gầm Ghì', 'coral']]) { const p = at(n); if (p) spot(T, p, () => islet(T.K, p.it.lon, p.it.lat, kind), 14); }
        for (const [n, fn, r] of [['Bãi Khem', khemBeach, 9], ['Bãi Rạch Tràm', rachTramBeach, 9], ['Bãi Ông Lang', ongLangBeach, 8], ['Phế tích nhà thờ Kiến Văn', kienVanRuins, 5],
            ['Suối Đá Bàn', daBanStream, 7], ['Núi Chúa', nuiChuaPeak, 8]]) { const p = at(n); if (p) spot(T, p, () => fn(T.K, p), r); }
        vessels(T);
        offshoreShips(T);
        whales(T);
        birdFlocks(T);
        //  Giao thông
        spot(L, at('Sân bay Quốc tế Phú Quốc'), () => airport(L.K, L), 14);
        spot(L, at('Nhà ga T2'), () => terminalT2(L.K));
        spot(L, at('Nhà ga VIP'), () => terminalVIP(L.K), 7);
        spot(L, at('Tàu điện LRT Phú Quốc'), () => lightRail(L.K, L), 5);
        const portSites = [['Cảng An Thới (Cảng Mặt Trời)', 'ferry'], ['Cảng Bãi Vòng', 'roro'], ['Cảng Hành khách Quốc tế Dương Đông', 'cruise'],
            ['Cảng cá Dương Đông', 'fish'], ['Cảng cá Hàm Ninh', 'fish'], ['Cảng Đá Chồng', 'mole']];
        for (const [n, kind] of portSites) { const p = at(n); if (p) spot(G, p, () => port(G.K, p, kind)); }
        spot(G, at('Cáp treo Hòn Thơm'), () => cableCar(G.K, G));
        spot(G, at('Hải đăng An Thới'), () => lighthouse(G.K, 104.01204, 10.01184), 6);
        spot(G, at('Hải đăng Hòn Dăm'), () => lighthouse(G.K, 104.03356, 10.00137), 6);
        seaLanes(G);
        //  Hạ tầng
        const dam = at('Đập & trạm bơm nước thô Dương Đông'); if (dam) spot(L, dam, () => damAndPump(L.K), 15);       // luôn hiện: tắt lớp Hạ tầng mà mất đập thì hồ hở toang
        for (const n of ['Nhà máy nước Dương Đông', 'Nhà máy nước Dương Đông 2']) { const p = at(n); if (p) spot(H, p, () => waterPlant(H.K, p, p.plan)); }
        for (const n of ['Hồ Cửa Cạn', 'Hồ Suối Lớn']) { const p = at(n); if (p) spot(H, p, () => plannedLake(H.K, p)); }
        const w1 = at('Nhà máy xử lý rác Đồng Cây Sao'); if (w1) spot(H, w1, () => wastePlant(H.K, w1, 'sort'));
        const w2 = at('Nhà máy xử lý rác Bãi Bổn'); if (w2) spot(H, w2, () => wastePlant(H.K, w2, 'burn'));
        const e1 = at('Trạm biến áp 110 kV Phú Quốc'); if (e1) spot(H, e1, () => substation(H.K, e1, 3, 0));
        const hp = at('Bệnh viện Mặt Trời'); if (hp) spot(H, hp, () => sunHospital(H.K, hp));
        const hq2 = at('Trung tâm hành chính đặc khu Phú Quốc'); if (hq2) spot(H, hq2, () => adminCentre(H.K, hq2));
        const e2 = at('Trạm biến áp 110 kV Nam Phú Quốc'); if (e2) spot(H, e2, () => substation(H.K, e2, 2, 0));

        HIT.seal();
        for (const key in ART) {
            const A = ART[key];
            mountKit(A, A.K, A.group);
            A.K = null;                                    // trả mảng tạm cho bộ thu gom
            for (const u of A.upd) u(0);
            A.group.visible = !!S.show[key];
            scene.add(A.group);
        }
        S.fineOn = null;
    }


    /* ══════════════════════════════════════════════════════════════════════
       7 · HUD
       ══════════════════════════════════════════════════════════════════════ */
    /*  Mở thì để height:auto, gập thì 0. Chỉ khoá thành số pixel trong đúng một
        khung hình để phép chuyển tiếp có điểm đầu và điểm cuối cụ thể. */
    function initGroup(el, onToggle) {
        const head = el.querySelector('.grp-h'), body = el.querySelector('.grp-b');
        body.style.height = el.classList.contains('collapsed') ? '0px' : 'auto';
        body.addEventListener('transitionend', e => {
            if (e.propertyName === 'height' && !el.classList.contains('collapsed')) body.style.height = 'auto';
        });
        head.addEventListener('click', () => {
            const open = el.classList.contains('collapsed');
            body.style.height = body.scrollHeight + 'px';
            requestAnimationFrame(() => {
                if (open) { el.classList.remove('collapsed'); body.style.height = body.scrollHeight + 'px'; }
                else { body.style.height = '0px'; el.classList.add('collapsed'); }
                head.setAttribute('aria-expanded', open ? 'true' : 'false');
                if (onToggle) onToggle(open);
            });
        });
    }

    // 7a · chú giải địa mạo — bấm để soi riêng một dạng
    const legendBox = $('#legendItems');
    function selectLandform(i) {
        S.sel = i;
        U.sel.value = S.sel;
        [...legendBox.children].forEach((c, k) => {
            c.classList.toggle('on', k === S.sel);
            c.setAttribute('aria-pressed', k === S.sel ? 'true' : 'false');
        });
        invalidate();
    }
    LANDFORM_LEGEND.forEach(([, name, pct], i) => {
        const row = document.createElement('button');
        row.type = 'button';
        row.className = 'lm';
        row.setAttribute('aria-pressed', 'false');
        row.innerHTML = '<i style="background:' + legendSwatch(i) + '"></i><b>' + name + '</b><em>' + pct + '</em>';
        row.addEventListener('click', () => selectLandform(S.sel === i ? -1 : i));
        legendBox.appendChild(row);
    });
    //  Lớp phủ nối tiếp ngay sau: thứ tự hàng PHẢI trùng chỉ số nhóm (selectLandform dò theo vị trí).
    COVER.forEach(([name, pct], j) => {
        const i = LANDFORM_LEGEND.length + j, row = document.createElement('button');
        row.type = 'button';
        row.className = 'lm' + (j ? '' : ' sep');
        row.setAttribute('aria-pressed', 'false');
        row.innerHTML = '<i style="background:' + legendSwatch(i) + '"></i><b>' + name + '</b><em>' + pct + '</em>';
        row.addEventListener('click', () => selectLandform(S.sel === i ? -1 : i));
        legendBox.appendChild(row);
    });
    $('#nLegend').textContent = LANDFORM_LEGEND.length;

    // 7b · điểm xem
    const VIEWS = [
        ['Bãi Dài · VinWonders', 'Tây bắc · Grand World', 103.84897, 10.33447],
        ['Mũi Gành Dầu', 'Cực tây bắc', 103.85569, 10.37605],
        ['Bãi Thơm', 'Cực đông bắc', 104.04834, 10.40845],
        ['Rạch Vẹm', 'Làng chài sao biển', 103.94166, 10.38602],
        ['Suối Tranh', 'Thác giữa rừng', 104.01534, 10.18378],
        ['Bãi Trường', 'Long Beach · hoàng hôn', 103.97370, 10.13802],
        ['Cửa Cạn', 'Cửa sông', 103.92205, 10.27799],
        ['Dãy Hàm Ninh', 'Núi Đá Bạc 448 m', 104.06978, 10.25450]
    ];
    const viewBox = $('#viewList');
    for (const [name, sub, lon, lat] of VIEWS) {
        const el = document.createElement('button');
        el.type = 'button';
        el.className = 'lm';
        el.innerHTML = '<svg class="ic"><use href="#i-map-pin"/></svg><b>' + name
            + '<small>' + sub + '</small></b>';
        el.addEventListener('click', () => {
            const [px, py] = lonLatToPx(lon, lat);
            flyTo(px - CX, py - CZ, homeZoom * 3.6);
        });
        viewBox.appendChild(el);
    }
    $('#nViews').textContent = VIEWS.length;

    /*  7c · THANH LỚP + DANH SÁCH ĐỊA ĐIỂM. Bật một lớp thì tên các nơi của lớp
        đó hiện ở bảng bên phải, lớp vừa bật nằm trên cùng. Bản đồ không mang nhãn
        nào: rê tới tên nào, hoặc lên chính công trình, thì nhãn và đường dẫn của nơi đó mới hiện; bấm vào tên
        thì bay tới, bấm lần nữa (hoặc ×) thì về toàn đảo. Màn cảm ứng không có
        "rê" nên nhãn hiện theo cú chạm. */
    function applyLayers() {
        if (roads) roads.visible = S.show.duong;
        //  Công trình line-art đi theo lớp của mình — chỉ lớp nào đang bật thì
        //  hoạt cảnh của lớp đó mới chạy; còn lại vẫn giữ nếp vẽ-khi-cần.
        for (const k in ART) ART[k].group.visible = !!S.show[k];
        invalidate();
    }
    //  Sân bay, tàu điện luôn hiện trên bản đồ, còn tên thì nằm ở danh sách Giao thông.
    const LIST_OF = ref => typeof ref === 'string' ? 'duong' : ref.always ? 'giaothong' : LAYER_OF(ref);
    const LAYERS = [
        ['hatang', 'building-community', 'Hạ tầng'],
        ['dulich', 'map-pin', 'Du lịch'],
        ['giaothong', 'plane-departure', 'Giao thông'],
        ['duong', 'road', 'Đường']
    ];
    const bar = $('#layerBar'), placeBox = $('#places'), rows = new Map(), groups = {};
    const narrow = () => (container.clientWidth || 999) < 560;
    let touch = false;                           // cú chạm gần nhất vào danh sách là ngón tay
    function setHot(ref) {
        if (S.hot === ref) return;
        const a = rows.get(S.hot), b = rows.get(ref);
        if (a) a.classList.remove('hot');
        if (b) b.classList.add('hot');
        S.hot = ref;
        invalidate();
    }
    //  Rê lên chính công trình trên bản đồ (xem vung-re.js) cũng như rê vào tên nó trong danh sách.
    let over = null;
    function setOver(ref) {
        if (ref === over) return;
        if (ref) {
            tip.position.copy(HIT.pos);
            tip.element.style.setProperty('--pc', CAT_COLOR[ref.cat] || '#8d876f');
            tip.element.innerHTML = '<div class="pin-stack"><div class="pin-card"><span class="pin-em">' + (ref.icon || '') + '</span><span>'
                + ref.name + '</span></div><div class="pin-stem"></div><div class="pin-dot"></div></div>';
        }
        if (ref || S.hot === over) { if (ref) S.rehot = true; setHot(ref); }
        over = ref;
    }
    /*  Nhãn các ga của một tuyến: ga sát nhau hơn bề cao nhãn khi xem toàn đảo, nên
        nhãn dạt ra hai cột kẹp hai bên tuyến — nửa số ga bên trái màn hình ra cột
        trái, nửa kia ra cột phải — rồi giãn đều trong cột, nối về chấm ga bằng nét
        xiên. Tính theo vị trí trên MÀN HÌNH nên xoay, nghiêng kiểu gì cũng không đè. */
    const ROW_H = 30, OUT = 26, FAR = 70;
    function spreadStops(ga) {
        for (const o of ga) {
            _v.copy(o.position).project(camera);
            o.userData.ga.x = (_v.x * 0.5 + 0.5) * VW; o.userData.ga.y = (0.5 - _v.y * 0.5) * VH;
        }
        ga.sort((a, b) => a.userData.ga.x - b.userData.ga.x);
        const half = ga.length >> 1, x0 = ga[0].userData.ga.x - OUT, x1 = ga[ga.length - 1].userData.ga.x + OUT;
        for (const right of [false, true]) {
            const col = (right ? ga.slice(half) : ga.slice(0, half)).sort((a, b) => a.userData.ga.y - b.userData.ga.y);
            const Y = col.map(o => o.userData.ga.y);
            for (let n = 0; n < 24; n++) for (let i = 1; i < Y.length; i++) {
                const d = (ROW_H - (Y[i] - Y[i - 1])) / 2;
                if (d > 0) { Y[i] += d; Y[i - 1] -= d; }
            }
            col.forEach((o, i) => {
                //  Phóng gần thì hai cột ở tít ngoài khung: nhãn bám cách chấm ga tối đa FAR.
                const g = o.userData.ga, dy = Y[i] - g.y, wide = x1 - x0 > VW * 0.6;
                const dx = right ? (wide ? Math.min(FAR, x1 - g.x) : x1 - g.x) : (wide ? Math.max(-FAR, x0 - g.x) : x0 - g.x);
                const st = o.element.style, r = v => v.toFixed(1);
                o.element.classList.toggle('phai', right);
                st.setProperty('--x', r(Math.abs(dx)) + 'px'); st.setProperty('--y', r(dy) + 'px');
                st.setProperty('--l', r(Math.hypot(dx, dy)) + 'px'); st.setProperty('--a', Math.atan2(dy, dx).toFixed(3) + 'rad');
            });
        }
    }
    //  Gọi ngay trước mỗi lần vẽ nhãn. Đã bay tới cận cảnh thì nhãn của nơi đang
    //  chọn tự ẩn (nó đè lên chính công trình), rê lại vào tên thì hiện.
    function syncPins() {
        if (!pins) return;
        const hide = S.hot === S.focus && !S.rehot && camera.zoom >= S.nearZoom;
        const ga = [];
        for (const o of pins.children) {
            o.visible = !hide && o.userData.ref === S.hot;
            if (o.visible && o.userData.ga) ga.push(o);
        }
        if (ga.length) spreadStops(ga);
        tip.visible = !!over && S.hot === over && !pins.children.some(o => o.visible && inSight(o.position));
    }
    //  Nhãn cắm ở p có đọc được không: nằm trong khung và không bị bảng nào che.
    function inSight(p) {
        const r = canvas.getBoundingClientRect();
        _v.copy(p).project(camera);
        return document.elementFromPoint(r.left + (_v.x * 0.5 + 0.5) * VW, r.top + (0.5 - _v.y * 0.5) * VH - 44) === canvas;
    }
    function openGroup(g, open) {
        g.classList.toggle('collapsed', !open);
        g.querySelector('.grp-b').style.height = open ? 'auto' : '0px';
        g.querySelector('.grp-h').setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    function placeRow(ref, name, mark) {
        const el = document.createElement('button');
        el.type = 'button';
        el.className = 'lm';
        el.setAttribute('aria-pressed', 'false');
        el.innerHTML = mark + '<b>' + name + '</b>';
        const enter = () => { S.rehot = true; setHot(ref); invalidate(); };
        el.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') enter(); });
        el.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') setHot(null); });
        el.addEventListener('focus', () => { if (el.matches(':focus-visible')) enter(); });
        el.addEventListener('blur', () => { if (!touch) setHot(null); });
        el.addEventListener('pointerdown', e => { touch = e.pointerType === 'touch'; });
        el.addEventListener('click', () => {
            if (S.focus === ref) return closePlace();
            openPlace(ref);
            S.rehot = false;
            if (touch) setHot(ref);
        });
        rows.set(ref, el);
        return el;
    }
    function showList(key, on) {
        const g = groups[key];
        g.hidden = !on;
        if (on) { placeBox.prepend(g); placeBox.scrollTop = 0; }
        placeBox.hidden = !LAYERS.some(([k]) => S.show[k]);
    }
    for (const [key, icon, text] of LAYERS) {
        const ic = '<svg class="ic"><use href="#i-' + icon + '"/></svg>';
        const g = groups[key] = document.createElement('div');
        g.className = 'grp' + (narrow() ? ' collapsed' : '');
        g.innerHTML = '<button class="grp-h" type="button" aria-expanded="' + !narrow() + '">' + ic + text
            + '<span class="grp-n"></span><svg class="ic chev"><use href="#i-chevron-down"/></svg></button>'
            + '<div class="grp-b"><div class="inner"></div></div>';
        const inner = g.querySelector('.inner');
        if (key === 'duong') {
            for (const sh of SHIELDS) if (!rows.has(sh.r))
                inner.appendChild(placeRow(sh.r, sh.r, '<i style="background:' + ROAD_COLOR(sh.c) + '"></i>'));
        } else {
            //  Nơi chính lên trước, còn lại giữ thứ tự khai báo.
            for (const it of INFRA.filter(i => LIST_OF(i) === key).sort((a, b) => b.major - a.major))
                inner.appendChild(placeRow(it, it.name, '<span class="pin-em">' + (it.icon || '') + '</span>'));
        }
        const n = inner.children.length;
        g.querySelector('.grp-n').textContent = n;
        initGroup(g);

        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn' + (S.show[key] ? ' on' : '');
        b.setAttribute('aria-pressed', S.show[key] ? 'true' : 'false');
        b.innerHTML = ic + text + '<span class="grp-n">' + n + '</span>';
        b.addEventListener('click', () => {
            const on = S.show[key] = !S.show[key];
            b.classList.toggle('on', on);
            b.setAttribute('aria-pressed', on ? 'true' : 'false');
            if (on) openGroup(groups[key], true);
            else {
                if (S.focus && LIST_OF(S.focus) === key) hideDetail();
                if (S.hot && LIST_OF(S.hot) === key) setHot(null);
            }
            showList(key, on);
            applyLayers();
        });
        bar.appendChild(b);
    }
    for (const [key] of LAYERS.slice().reverse()) showList(key, S.show[key]);

    // 7d · chọn một nơi: thẻ chi tiết (cao độ, toạ độ của chính điểm đó) rồi bay tới
    const SRC_TXT = { osm: 'toạ độ đo từ OSM', approx: 'vị trí gần đúng', plan: 'theo quy hoạch' };
    const detail = $('#detail');
    function openPlace(ref) {
        hideDetail();
        S.focus = ref;
        S.parked = true;
        const row = rows.get(ref);
        row.classList.add('on');
        row.setAttribute('aria-pressed', 'true');
        //  Khung hẹp: gập danh sách lại để thấy nơi vừa bay tới.
        if (narrow()) for (const k in groups) openGroup(groups[k], false);
        if (typeof ref === 'string') { flyPins(ref, 900); return; }
        const it = ref, [px, py] = lonLatToPx(it.lon, it.lat);
        const e = Math.max(0, Math.round(eleLerp(px, py)));
        detail.innerHTML = '<div class="dt"><span>' + (it.icon || '') + '</span>' + it.name
            + '<button type="button" aria-label="Đóng">×</button></div>'
            + '<div class="ds">' + it.sub + '</div>'
            + '<div class="dm">cao độ ' + nf(e) + ' m · ' + fmtLL(it.lat, it.lon) + '</div>'
            + '<span class="src ' + it.src + '">' + (SRC_TXT[it.src] || it.src) + '</span>';
        detail.querySelector('button').addEventListener('click', closePlace);
        detail.classList.add('on');
        //  Cả một tuyến: khung vừa đủ các ga, nhãn ga vẫn đọc được.
        if (it.stops) { flyPins(it, 900); return; }
        //  Bay tới cận cảnh công trình. Nơi không có công trình (hồ, vườn quốc gia
        //  chỉ có trạm kiểm lâm…) thì dùng khung mặc định quanh điểm neo.
        const o = pins && pins.children.find(p => p.userData.ref === it), gy = o ? o.position.y : 0;
        const F = FOCUS[it.name] || { x: px - CX, z: py - CZ, y0: gy, y1: gy + 3, r: 12, yaw: null };
        S.nearZoom = flyClose(F, 900) * 0.4;
    }
    function hideDetail() {
        const row = rows.get(S.focus);
        if (row) { row.classList.remove('on'); row.setAttribute('aria-pressed', 'false'); }
        if (touch) S.hot = null;
        S.nearZoom = Infinity;
        S.focus = null;
        S.parked = false;
        detail.classList.remove('on');
        detail.innerHTML = '';
        invalidate();
    }
    //  Bỏ chọn. Người xem chưa tự đổi góc từ lúc bay tới thì đưa về toàn đảo.
    function closePlace() {
        if (S.parked) goHome(700); else hideDetail();
    }

    // 7e · máy quay & thanh công cụ — mọi nút mang data-act, một bộ nghe chung
    const ACT = {
        tilt: toggleTilt,
        home: () => goHome(650),
        zoomIn: () => zoomBy(1.6),
        zoomOut: () => zoomBy(1 / 1.6),
        north: () => { angles(); toAngles(0, _sph.phi, 600); }
    };
    document.addEventListener('click', e => {
        const b = e.target.closest && e.target.closest('[data-act]');
        if (b && ACT[b.dataset.act]) { S.parked = false; ACT[b.dataset.act](); }
    });
    addEventListener('keydown', e => {
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        const k = e.key;
        if (k === 'Escape') { if (S.focus) closePlace(); if (S.sel >= 0) selectLandform(-1); return; }
        const map = { '+': 'zoomIn', '=': 'zoomIn', '-': 'zoomOut', '_': 'zoomOut', n: 'north', N: 'north', h: 'home', H: 'home', t: 'tilt', T: 'tilt' };
        if (map[k]) { S.parked = false; ACT[map[k]](); e.preventDefault(); }
    });

    // 7f · thước tỉ lệ & la bàn — chỉ ghi DOM khi giá trị đổi
    const scaleBar = $('#scale i'), scaleTxt = $('#scale span'), compass = $('#compass');
    let lastScale = '', lastBearing = NaN;
    function updateOverlays() {
        const w = VW;
        const mPerPx = (camera.right - camera.left) / camera.zoom / w * M_PER_UNIT;
        const want = mPerPx * 96, p10 = Math.pow(10, Math.floor(Math.log10(want))), r = want / p10;
        const nice = (r >= 5 ? 5 : r >= 2 ? 2 : 1) * p10;
        const key = nice + '|' + (nice / mPerPx).toFixed(1);
        if (key !== lastScale) {
            lastScale = key;
            scaleBar.style.width = (nice / mPerPx).toFixed(1) + 'px';
            scaleTxt.textContent = nice >= 1000 ? nf(nice / 1000) + ' km' : nf(nice) + ' m';
        }
        const th = controls.getAzimuthalAngle();
        if (Math.abs(th - lastBearing) > 0.002) {
            lastBearing = th;
            compass.style.transform = 'rotate(' + th.toFixed(4) + 'rad)';
        }
    }

    /*  7g · ĐỌC SỐ LIỆU DƯỚI CON TRỎ. Dò tia trên lưới cột khối (2D DDA): đi từ
        chỗ tia cắt nóc cao nhất của đảo xuống tới mặt biển, ô nào nóc cột cao hơn
        chỗ tia đi qua thì đó là cột đang nhìn thấy. Máy quay trực giao nên tia
        nào cũng song song — vài chục ô mỗi lần, không cần cây tìm kiếm nào. */
    const readout = $('#readout');
    const HINT = matchMedia('(hover: none)').matches
        ? 'Chạm vào đảo để đọc cao độ, tên công trình · hai ngón để xoay & phóng'
        : 'Kéo để xoay · cuộn để phóng · rê chuột lên đảo để đọc cao độ, tên công trình';
    readout.textContent = HINT;
    const _o = new THREE.Vector3(), _d = new THREE.Vector3();
    let lastPick = '';
    function pick(px, py) {
        _o.set(px / VW * 2 - 1, -py / VH * 2 + 1, 0.5).unproject(camera);
        _d.set(0, 0, -1).transformDirection(camera.matrixWorld);
        if (_d.y > -1e-3) return null;
        const stp = S.step, yTop = BOX.topY + 0.01, yBot = 0;
        const ta = (yTop - _o.y) / _d.y, tb = (yBot - _o.y) / _d.y;
        let x = (_o.x + _d.x * ta + CX) / stp + 0.5, z = (_o.z + _d.z * ta + CZ) / stp + 0.5;
        const dx = (_o.x + _d.x * tb + CX) / stp + 0.5 - x, dz = (_o.z + _d.z * tb + CZ) / stp + 0.5 - z;
        let jx = Math.floor(x), jz = Math.floor(z);
        const sx = dx > 0 ? 1 : -1, sz = dz > 0 ? 1 : -1;
        const ddx = dx ? Math.abs(1 / dx) : Infinity, ddz = dz ? Math.abs(1 / dz) : Infinity;
        let tx = dx ? (sx > 0 ? jx + 1 - x : x - jx) * ddx : Infinity;
        let tz = dz ? (sz > 0 ? jz + 1 - z : z - jz) * ddz : Infinity;
        for (let it = 0; it < 8192; it++) {
            const sOut = Math.min(tx, tz, 1);
            const top = colTopCubes(jx, jz, stp) * stp;
            if (top > 0 && yTop + (yBot - yTop) * sOut <= top) return { land: true, jx, jz, top };
            if (sOut >= 1) break;
            if (tx < tz) { jx += sx; tx += ddx; } else { jz += sz; tz += ddz; }
        }
        const ts = (SEA_Y() - _o.y) / _d.y, wx = _o.x + _d.x * ts, wz = _o.z + _d.z * ts;
        if (Math.abs(wx) > CX || Math.abs(wz) > CZ) return null;
        return { land: false, wx, wz };
    }
    function showPick(hit) {
        if (!hit) {
            if (ring.visible) { ring.visible = false; invalidate(); }
            if (lastPick !== '') { lastPick = ''; readout.textContent = HINT; }
            return;
        }
        let html, key, px, py;
        if (hit.land) {
            px = hit.jx * S.step; py = hit.jz * S.step;
            key = 'L' + hit.jx + ',' + hit.jz;
            ring.position.set(px - CX, hit.top, py - CZ);
            if (key !== lastPick) {
                const c = clsAt(px, py), e = Math.max(0, Math.round(eleLerp(px, py)));
                html = '<i style="background:' + (clsName(c) ? legendSwatch(c) : '#ccc') + '"></i>'
                    + '<b>' + nf(e) + ' m</b>' + (clsName(c) ? ' · ' + clsName(c) : '')
                    + ' · ' + fmtLL(pxToLat(py), pxToLon(px));
            }
        } else {
            px = hit.wx + CX; py = hit.wz + CZ;
            key = 'S' + Math.round(px / 4) + ',' + Math.round(py / 4);
            ring.position.set(hit.wx, SEA_Y(), hit.wz);
            if (key !== lastPick) {
                const d = Math.round(depthAt(px, py));
                const t = Math.pow(Math.min(1, d / PQBATHY.max), 0.55);
                html = '<i style="background:' + toHex(bathyColor(t)) + '"></i>Biển · sâu <b>~' + nf(d) + ' m</b> · '
                    + fmtLL(pxToLat(py), pxToLon(px));
            }
        }
        if (key !== lastPick) { lastPick = key; readout.innerHTML = html; ring.visible = true; invalidate(); }
    }
    let pickEv = null, pickRaf = 0, downAt = null;
    function hoverAt(e) { const hit = pick(e.offsetX, e.offsetY); showPick(hit); setOver(HIT.at(e.offsetX, e.offsetY, hit)); }
    const canvas = renderer.domElement;
    canvas.addEventListener('pointermove', e => {
        if (e.pointerType !== 'mouse' || e.buttons) return;     // đang kéo xoay thì thôi
        pickEv = e;
        if (!pickRaf) pickRaf = requestAnimationFrame(() => { pickRaf = 0; if (pickEv) hoverAt(pickEv); });
    });
    //  Ngón tay nhấc lên cũng phát 'pointerleave': nhãn vừa chạm phải ở lại.
    canvas.addEventListener('pointerleave', e => { if (e.pointerType === 'touch') return; pickEv = null; showPick(null); setOver(null); });
    //  Màn cảm ứng không có "rê": chạm nhẹ (không kéo) là đọc số liệu tại đó.
    canvas.addEventListener('pointerdown', e => { downAt = [e.clientX, e.clientY]; if (e.pointerType === 'mouse') { pickEv = null; showPick(null); setOver(null); } });
    canvas.addEventListener('pointerup', e => {
        if (e.pointerType === 'mouse' || !downAt) return;
        if (Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) < 8) { over = null; setHot(null); hoverAt(e); }
        downAt = null;
    });

    //  Chú giải và điểm xem gập sẵn (page.html): bản đồ là chính, bấm tiêu đề là mở.
    ['#grpLegend', '#grpViews'].forEach(q => initGroup($(q)));

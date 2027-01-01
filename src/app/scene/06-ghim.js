    /* ── 5d · ghim CSS2D ──────────────────────────────────────────────────
       Mỗi nơi một ghim: nhãn, đường dẫn, chấm neo. Ghim luôn ẩn, chỉ hiện cái
       đang được rê tới trong danh sách bên phải (S.hot, xem syncPins ở 02-hud).
       CSS2DObject gỡ thẻ DOM của nó khi chính nó nhận sự kiện 'removed'. Gọi
       scene.remove(nhóm) thì sự kiện bắn vào NHÓM, các ghim con không nghe thấy
       — nên phải tự gỡ từng thẻ. */
    function disposePins() {
        if (!pins) return;
        for (const o of pins.children) if (o.element) o.element.remove();
        pins.clear();
        scene.remove(pins);
        pins = null;
    }

    const GRP_OF = c => ['airport', 'port', 'cable'].includes(c) ? 'giaothong'
        : ['tour', 'park', 'apec'].includes(c) ? 'dulich' : 'hatang';
    //  Lớp của một điểm mốc; `always` = luôn hiện, không theo nút lớp nào.
    const LAYER_OF = it => it.always ? 'luon' : it.grp === 'tour' ? 'dulich' : GRP_OF(it.cat);
    const CAT_COLOR = {
        water: '#1b75bc', lake: '#008b8b', waste: '#2e7d32', airport: '#d97706',
        port: '#7b5ea7', cable: '#c0473a', apec: '#8a5c9e', tour: '#c47a2b', park: '#4a7d3f', power: '#c2571a', health: '#2f8f8a', gov: '#a5443a'
    };

    const ROAD_COLOR = c => c === 'primary' ? '#c0562c' : '#c99a7c';
    function buildPins(cube) {
        disposePins();
        pins = new THREE.Group();
        const pin = (ref, name, icon, color, plan, lon, lat, ga) => {
            const el = document.createElement('div');
            el.className = 'pin' + (plan ? ' plan' : '');
            el.style.setProperty('--pc', color);
            el.innerHTML = '<div class="pin-stack"><div class="pin-card">'
                + (icon ? '<span class="pin-em">' + icon + '</span>' : '') + '<span>' + name + '</span></div>'
                + '<div class="pin-stem"></div><div class="pin-dot"></div></div>';
            const [px, py] = lonLatToPx(lon, lat);
            const o = new CSS2DObject(el);
            o.position.set(px - CX, topOf(Math.max(0, eleAt(px, py)), cube, true), py - CZ);
            o.visible = false;
            o.userData.ref = ref;
            if (ga) { el.classList.add('ga'); o.userData.ga = {}; }
            pins.add(o);
        };
        for (const it of INFRA) {
            const put = (name, lon, lat, ga) => pin(it, name, it.icon, CAT_COLOR[it.cat] || '#8d876f', it.src === 'plan', lon, lat, ga);
            if (!it.stops) { put(it.name, it.lon, it.lat); continue; }
            //  Tàu điện: mỗi ga một ghim, chỗ đặt nhãn do spreadStops (02-hud.js) tính.
            for (const [kind, lon, lat, sign] of LRT_STOPS) {
                const name = sign.toLowerCase().replace(/(^|\s)\S/g, c => c.toUpperCase());
                put(name + (kind === 'hanoi' ? '<span class="t-long"> · ước chừng</span>' : ''), lon, lat, true);
            }
        }
        //  Nơi đến của từng tuyến tàu: hiện cùng nhãn cảng.
        for (const L of LANES) {
            const at = pathAt(L.path, L.path.len * L.tag, []);
            pin(L.it, '→ ' + L.to, '', CAT_COLOR.port, false, pxToLon(at[0] + CX), pxToLat(at[2] + CZ));
        }
        //  Một con đường có thể có vài ghim (ĐT.973 dài suốt đảo): cùng tên thì cùng hiện.
        for (const sh of SHIELDS) pin(sh.r, sh.r, '', ROAD_COLOR(sh.c), false, sh.p[0], sh.p[1]);
        scene.add(pins);
    }

    //  Nhãn dự phòng: rê lên công trình mà ghim của nó nằm ngoài khung hình thì nhãn mọc ngay chỗ con trỏ.
    const tip = new CSS2DObject(Object.assign(document.createElement('div'), { className: 'pin' }));
    tip.visible = false;
    scene.add(tip);

    //  Vòng đánh dấu cột khối dưới con trỏ — một thẻ CSS2D dùng lại mãi.
    const ring = new CSS2DObject(Object.assign(document.createElement('div'), { className: 'cursor-ring' }));
    ring.visible = false;
    scene.add(ring);


    /* ── 5d · ghim CSS2D ──────────────────────────────────────────────────
       CSS2DObject gỡ thẻ DOM của nó khi chính nó nhận sự kiện 'removed'. Gọi
       scene.remove(nhóm) thì sự kiện bắn vào NHÓM, các ghim con không nghe thấy
       — nên phải tự gỡ từng thẻ, không thì mỗi lần dựng lại là 41 <div> nằm lại. */
    let LABELS = [];                           // nhãn theo thứ tự ưu tiên khi chống chồng
    function disposePins() {
        if (!pins) return;
        for (const o of pins.children) if (o.element) o.element.remove();
        pins.clear();
        scene.remove(pins);
        pins = null;
        LABELS = [];
    }

    const GRP_OF = c => ['airport', 'port', 'cable'].includes(c) ? 'giaothong'
        : ['tour', 'park', 'apec'].includes(c) ? 'dulich' : 'hatang';
    const CAT_COLOR = {
        water: '#1b75bc', lake: '#008b8b', waste: '#2e7d32', airport: '#d97706',
        port: '#7b5ea7', cable: '#c0473a', apec: '#8a5c9e', tour: '#c47a2b', park: '#4a7d3f'
    };

    function buildPins(cube) {
        disposePins();
        pins = new THREE.Group();

        for (const it of INFRA) {
            const el = document.createElement('div');
            el.className = 'pin' + (it.src === 'plan' ? ' plan' : '');
            el.style.setProperty('--pc', CAT_COLOR[it.cat] || '#8d876f');
            /*  Chiều cao cuống lấy từ `len` có sẵn trong dữ liệu (vốn là độ dài
                đường dẫn của bản đồ 2D cũ). Nó khiến các thẻ trong cùng một cụm nằm
                so le theo chiều dọc thay vì chồng khít lên nhau. */
            const stem = Math.round(10 + ((it.len || 110) - 96) * 0.42);
            el.innerHTML = '<div class="pin-stack">'
                + '<div class="pin-card"><span class="pin-em">' + (it.icon || '') + '</span>'
                + '<span>' + it.name + '</span></div>'
                + '<div class="pin-stem" style="height:' + stem + 'px"></div>'
                + '<div class="pin-dot"></div></div>';
            el.querySelector('.pin-card').addEventListener('click', () => showDetail(it, el));

            const [px, py] = lonLatToPx(it.lon, it.lat);
            const o = new CSS2DObject(el);
            o.position.set(px - CX, topOf(Math.max(0, eleAt(px, py)), cube, true), py - CZ);
            o.userData.layer = it.grp === 'tour' ? 'dulich' : GRP_OF(it.cat);
            o.userData.prio = it.major ? 3 : 2;
            o.userData.stem = stem;
            o.userData.it = it;
            pins.add(o);
        }

        for (const sh of SHIELDS) {
            const el = document.createElement('div');
            el.className = 'shield ' + (sh.c === 'primary' ? 'p1' : 'p2');
            el.textContent = sh.r;
            const [px, py] = lonLatToPx(sh.p[0], sh.p[1]);
            const o = new CSS2DObject(el);
            o.position.set(px - CX, topOf(Math.max(0, eleAt(px, py)), cube, true), py - CZ);
            o.userData.layer = 'duong';
            o.userData.prio = sh.c === 'primary' ? 1 : 0;
            pins.add(o);
        }
        //  Sắp xếp ổn định: cùng mức ưu tiên thì giữ thứ tự khai báo.
        LABELS = pins.children.slice().sort((a, b) => b.userData.prio - a.userData.prio);
        scene.add(pins);
    }

    //  Vòng đánh dấu cột khối dưới con trỏ — một thẻ CSS2D dùng lại mãi.
    const ring = new CSS2DObject(Object.assign(document.createElement('div'), { className: 'cursor-ring' }));
    ring.visible = false;
    scene.add(ring);


    /* ── địa hình quanh công trình ── */
    //  Nóc cột khối chứa điểm (px, py) — hỏi thẳng luật dựng khối, nên chân nét vẽ
    //  luôn trùng mặt khối đang hiển thị ở mọi cỡ lưới. Chỗ không có cột: một khối.
    const groundY = (px, py) => Math.max(1, colTopCubes(Math.round(px / S.step), Math.round(py / S.step), S.step)) * S.step;
    //  Nóc cao nhất trong bán kính r (pixel DEM): đặt móng lên đó để công trình
    //  không cắm xuống bậc khối cao hơn bên cạnh.
    function footY(px, py, r) {
        let m = 0;
        for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++)
            if (dx * dx + dy * dy <= r * r + 1) m = Math.max(m, groundY(px + dx, py + dy));
        return m;
    }
    const isLand = (px, py) => eleAt(px, py) > 0.5;
    /*  Hướng (radian trong mặt phẳng x–z) tới nước / tới đất. Không lấy hướng của
        điểm chạm ĐẦU TIÊN: một lạch nhỏ sát ghim là đủ kéo lệch — cầu cảng Bãi Vòng
        từng chạy dọc bờ vì thế. Tìm bán kính chạm đầu tiên r0, rồi cộng vectơ mọi
        hướng chạm đích trên cả dải vòng r0 … r0+12: ra hướng CHUNG của biển khơi
        (hay của đất liền), đúng thứ một cầu cảng hay một mặt tiền cần quay về. */
    function dirTo(px, py, wantLand) {
        let r0 = 0;
        for (let r = 2; r <= 140 && !r0; r++)
            for (let a = 0; a < 48; a++) {
                const t = a / 48 * Math.PI * 2;
                if (isLand(px + Math.cos(t) * r, py + Math.sin(t) * r) === wantLand) { r0 = r; break; }
            }
        if (!r0) return 0;
        let sx = 0, sz = 0;
        for (let r = r0; r <= r0 + 12; r += 2)
            for (let a = 0; a < 64; a++) {
                const t = a / 64 * Math.PI * 2;
                if (isLand(px + Math.cos(t) * r, py + Math.sin(t) * r) === wantLand) { sx += Math.cos(t); sz += Math.sin(t); }
            }
        return Math.atan2(sz, sx);
    }
    //  Mép bờ: từ một điểm trên đất đi theo hướng `a` tới ô đất cuối cùng.
    function shoreFrom(px, py, a) {
        let lx = px, ly = py;
        for (let r = 0; r <= 160; r += 0.5) {
            const x = px + Math.cos(a) * r, y = py + Math.sin(a) * r;
            if (isLand(x, y)) { lx = x; ly = y; } else if (r > 1) break;
        }
        return [lx, ly];
    }
    //  Mọi công trình ven biển đặt theo một "bến": điểm mép bờ + hướng ra biển.
    function coastSite(px, py) {
        if (!isLand(px, py)) {
            const la = dirTo(px, py, true);
            for (let r = 0; r <= 140; r += 0.5) {
                const x = px + Math.cos(la) * r, y = py + Math.sin(la) * r;
                if (isLand(x, y)) { px = x; py = y; break; }
            }
        }
        const sea = dirTo(px, py, false);
        const [sx, sy] = shoreFrom(px, py, sea);
        return { px: sx, py: sy, x: sx - CX, z: sy - CZ, sea, y: Math.max(groundY(sx, sy), SEA_Y() + 0.4) };
    }
    const siteOf = name => {
        const it = INFRA.find(i => i.name === name);
        if (!it) return null;
        const [px, py] = lonLatToPx(it.lon, it.lat);
        return { it, px, py, x: px - CX, z: py - CZ, plan: it.src === 'plan' };
    };
    //  Điểm cục bộ (u, v) của một khung → pixel DEM, để thử đất/nước tại đó.
    const localPx = (o, yaw, u, v) => [o.px + u * Math.cos(yaw) - v * Math.sin(yaw), o.py + u * Math.sin(yaw) + v * Math.cos(yaw)];
    //  Đoạn đường gần nhất: khoảng cách tới MÉP dải đường, hướng đoạn, chân vuông góc.
    function roadNear(px, py) {
        const R = ROAD_SEGS;
        let d = Infinity, a = 0, fx = px, fy = py;
        for (let i = 0; i < R.length; i += 5) {
            const x0 = R[i], y0 = R[i + 1], dx = R[i + 2] - x0, dy = R[i + 3] - y0, l2 = dx * dx + dy * dy || 1;
            const t = Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / l2)), qx = x0 + dx * t, qy = y0 + dy * t;
            const e = Math.hypot(px - qx, py - qy) - R[i + 4];
            if (e < d) { d = e; a = Math.atan2(dy, dx); fx = qx; fy = qy; }
        }
        return { d, a, fx, fy };
    }
    /*  Đặt một khu chữ nhật (nửa dài hu dọc đường, nửa rộng hv) cạnh đường gần
        nhất: quay theo hướng đường, lùi về phía có ghim tới khi cả khu nằm trên
        đất và không chạm lòng đường nào. Toạ độ chép từ OSM thường là một điểm
        ngay mép đường — dựng nguyên chỗ thì công trình đè lên dải đường. */
    function besideRoad(px, py, hu, hv) {
        const r = roadNear(px, py), c = Math.cos(r.a), s = Math.sin(r.a);
        const nx = -s, ny = c, side = (px - r.fx) * nx + (py - r.fy) * ny >= 0 ? 1 : -1;
        const clear = (x0, y0) => {
            for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
                const x = x0 + c * a * hu - s * b * hv, y = y0 + s * a * hu + c * b * hv;
                if (!isLand(x, y) || roadNear(x, y).d < 0.25) return false;
            }
            return true;
        };
        if (clear(px, py)) return { px, py, yaw: r.a };
        for (let off = hv + 0.4; off <= hv + 5; off += 0.25) {
            const x = r.fx + nx * side * off, y = r.fy + ny * side * off;
            if (clear(x, y)) return { px: x, py: y, yaw: r.a };
        }
        return { px, py, yaw: r.a };
    }


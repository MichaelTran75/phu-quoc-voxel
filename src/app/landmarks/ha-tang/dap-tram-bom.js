    /* ════════ HẠ TẦNG ════════ */

    /*  ĐẬP HỒ DƯƠNG ĐÔNG & TRẠM BƠM — đập đất mặt cắt hình thang (đỉnh đập có
        đường, mái thượng lưu lát đá, mái hạ lưu trồng cỏ, cơ đập), tràn xả lũ bậc
        nước, tháp lấy nước giữa lòng hồ có cầu công tác nối ra đỉnh đập, trạm bơm
        nước thô phía hạ lưu với hai đường ống.
        Chỗ đặt lấy từ chính hình hồ trong OSM: bờ nam hồ là một đoạn THẲNG dài ~530 m
        giữa hai sườn đồi — đó là thân đập. Đập phủ trọn đoạn ấy và cắm hai vai vào
        sườn đồi; mực nước hồ, bờ hồ và hai vai đất nướng sẵn ở tools/bake_cover.py. */
    const DAM_END = [[104.02095, 10.25042], [104.02576, 10.25060]];           // hai đầu bờ thẳng, tây → đông
    function damAndPump(K) {
        const [w, e] = DAM_END.map(([lon, lat]) => lonLatToPx(lon, lat)), px = (w[0] + e[0]) / 2, py = (w[1] + e[1]) / 2 + 1.7;
        const yaw = Math.atan2(e[1] - w[1], e[0] - w[0]) + Math.PI / 2;          // +x: xuôi về hạ lưu (nam); +z: bờ tây
        const M = Math.hypot(e[0] - w[0], e[1] - w[1]) / 2 + 1.15, cy = 2.12 * S.step, dam = { px, py };
        const lake = colTopCubes(Math.round(px), Math.round(py) - 4, S.step) * S.step - cy, dn = S.step - cy, UU = -2.1, UD = 2.2, yU = -1.3, yD = -1.24;
        K.frame(px - CX, cy, py - CZ, yaw).coarse().col(AC.line);
        const slope = (p, q, r, s, hex) => K.fill(hex).face([p, q, r, s], null, 0);
        K.nofoot(() => {
            slope([-0.35, 0, -M], [-0.35, 0, M], [UU, yU, M], [UU, yU, -M], FC.stone);
            slope([-0.35, 0, -M - 0.9], [0.35, 0, -M - 0.9], [0.35, 0, M + 0.9], [-0.35, 0, M + 0.9], 0x8f8d86);
            slope([0.35, 0, -M], [0.35, 0, M], [UD, yD, M], [UD, yD, -M], 0x86a953);
            for (const s of [-1, 1]) K.fill(FC.stone).face([[-0.35, 0, s * M], [0.35, 0, s * M], [UD, yD, s * M], [UU, yU, s * M]], [0, -1, 0], 0);
        });
        K.cast([[-0.35, 0, -M], [0.35, 0, -M], [0.35, 0, M], [-0.35, 0, M]]);
        const nr = Math.round(M * 2 / 1.25);
        for (const u of [-0.33, 0.33]) K.col(AC.detail).rail(Array.from({ length: nr + 1 }, (_, i) => [u, 0, -M + i * 2 * M / nr]), 0.16, 0.2);
        K.coarse().col(AC.line);
        for (const u of [-0.35, 0.35]) K.seg(u, 0, -M - 0.9, u, 0, M + 0.9);
        const upAt = y => -0.35 + (UU + 0.35) * y / yU, dnAt = y => 0.35 + (UD - 0.35) * y / yD;       // u trên hai mái tại cao độ y
        K.seg(upAt(lake) - 0.01, lake + 0.01, -M, upAt(lake) - 0.01, lake + 0.01, M).seg(dnAt(dn), dn + 0.01, -M, dnAt(dn), dn + 0.01, M);
        //  Cơ đập giữa mái hạ lưu, rãnh thoát nước xuôi mái, mạch lát đá mái thượng lưu.
        K.fine().col(AC.detail, 0.8).seg(dnAt(-0.55), -0.54, -M, dnAt(-0.55), -0.54, M).seg(dnAt(-0.62), -0.61, -M, dnAt(-0.62), -0.61, M);
        for (let v = -M + 1.2; v < M; v += 1.2) K.seg(0.35, 0.005, v, dnAt(dn), dn + 0.01, v);
        for (let v = -M + 0.4; v < M; v += 0.4) K.seg(-0.35, 0.005, v, upAt(lake), lake + 0.01, v);
        K.seg(upAt(lake / 2), lake / 2 + 0.005, -M, upAt(lake / 2), lake / 2 + 0.005, M);
        //  Tràn xả lũ bậc nước ở vai đông, đổ thẳng vào đầu nguồn Rạch Dương Đông.
        const v0 = -M + 1.9, v1 = v0 + 1.0, vm = (v0 + v1) / 2, yt = -0.1, yb = Math.max(-1.55, K.gy(2.6, vm)) + 0.03, nb = 9, ub = 2.45, du = (ub - 0.35) / nb, dy = (yt - yb) / nb;
        K.coarse().col(AC.line).fill(FC.white).nofoot(() => K.stairs(0.35, yt, ub, yb, v0, v1, nb)).col(AC.water).fill(0x8fc3d3);
        for (let i = 0; i < nb; i++) { const u = 0.35 + i * du, y = yt - (i + 1) * dy + 0.01; K.face([[u, y, v0 + 0.12], [u + du, y, v0 + 0.12], [u + du, y, v1 - 0.12], [u, y, v1 - 0.12]], null, 0); if (i < nb - 1) K.face([[u + du + 0.005, y, v0 + 0.12], [u + du + 0.005, y, v1 - 0.12], [u + du + 0.005, y - dy, v1 - 0.12], [u + du + 0.005, y - dy, v0 + 0.12]], [0, 0, vm], 0); }
        for (const v of [v0 - 0.04, v1 + 0.04]) K.col(AC.line).fill(FC.white).nofoot(() => K.plate([[0.35, 0.12, v], [ub, yb + 0.2, v], [ub, yb - 0.1, v], [0.35, yb - 0.1, v]]));
        K.fine().col(AC.water, 0.85);
        for (let i = 0; i < nb; i++) { const u = 0.35 + i * du, y = yt + 0.012 - (i + 1) * dy; K.seg(u, y, v0 + 0.12, u, y, v1 - 0.12).seg(u, y, vm, u + du, y, vm); }
        //  Ba cửa van trên ngưỡng tràn, nhìn từ phía hồ.
        K.coarse().col(AC.line).fill(FC.white); for (let i = 0; i < 4; i++) K.nofoot(() => K.box(-0.4, v0 + i / 3, 0.22, 0.07, lake - 0.05, 0.4 - lake));
        K.box(-0.4, vm, 0.26, 1.15, 0.4, 0.07).col(AC.red).fill(0xa8553a); for (let i = 0; i < 3; i++) K.nofoot(() => K.box(-0.42, v0 + (i + 0.5) / 3, 0.05, 0.25, lake - 0.05, 0.42));
        //  Tháp lấy nước + cầu công tác.
        K.coarse().col(AC.line).fill(FC.white).nofoot(() => K.cyl(-4.2, 1.5, 0.45, -1.4, 2.2, 12, 4).box(-2.05, 1.525, 3.4, 0.25, 0.14, 0.06)).seg(-0.35, 0.2, 1.4, -3.75, 0.2, 1.4).seg(-0.35, 0.2, 1.65, -3.75, 0.2, 1.65);
        for (const u of [-1.5, -2.7]) K.nofoot(() => K.box(u, 1.525, 0.1, 0.1, lake - 0.1, 0.24 - lake));
        K.col(AC.roof).pyramid(-4.2, 1.5, 0.9, 0.9, 0.8, 0.35, 0.05);
        //  Trạm bơm hạ lưu + đường ống.
        const pu = 4.3, pv = 5.2, pg = footY(...localPx(dam, yaw, pu, pv), 2) - cy;
        K.coarse().col(AC.line).fill(0xb9a27c).box(pu, pv, 1.8, 1.3, pg, 0.9).fine().col(AC.detail).openings(pu, pv, 1.8, 1.3, pg, 0.9, { step: 0.5, ww: 0.3, hh: 0.45, mul: [3, 3] }).coarse().col(AC.roof).gable(pu, pv, 1.8, 1.3, pg + 0.9, 0.5);
        K.col(AC.line);
        for (const v of [-0.25, 0.25]) for (const [a, b] of [[[dnAt(-0.7), -0.7, pv + v], [pu - 0.9, pg + 0.3, pv + v]], [[pu + 0.9, pg + 0.3, pv + v], [pu + 6, pg + 0.25, pv + v * 1.4]]]) { K.fill(0x5b7f99).surf((s, t) => { const q = t * Math.PI * 2; return [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s + Math.sin(q) * 0.11, a[2] + (b[2] - a[2]) * s + Math.cos(q) * 0.11]; }, 8, 8, 2, 4); }
        K.fine().col(AC.detail, 0.8);
        for (let u = pu + 1.6; u < pu + 6; u += 1.0) K.seg(u, pg, pv - 0.45, u, pg + 0.3, pv - 0.45).seg(u, pg, pv + 0.45, u, pg + 0.3, pv + 0.45);
    }


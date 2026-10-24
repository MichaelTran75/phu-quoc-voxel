    /*  PHÀ — chạy ĐÚNG 4 tuyến trong dữ liệu (đường nét đứt trên mặt biển): đi
        hết tuyến, quay đầu, chạy về. Thân phà là hình mẫu catamaran hai thân. */
    function ferryTraffic(A) {
        const routes = FERRY_ROUTES.features.map(f => lengthPath(f.geometry.coordinates.map(([lon, lat]) => {
            const [px, py] = lonLatToPx(lon, lat); return [px - CX, SEA_Y() + 0.05, py - CZ];
        })));
        const segN = SHP_FERRY.length / 6 + 4;
        const P = linePool(routes.length * segN, i => (i % segN) >= segN - 4 ? rgba(AC.wake, 0.7) : rgba(AC.line, 0.95));
        A.group.add(P.mesh);
        A.upd.push(tt => {
            pen.at(P.arr, 0);
            for (let r = 0; r < routes.length; r++) {
                const path = routes[r], ph = (tt * 7 / path.len + r * 0.37) % 2, fwd = ph < 1;
                pathAt(path, (fwd ? ph : 2 - ph) * path.len, _pp);
                const hx = fwd ? _pp[3] : -_pp[3], hz = fwd ? _pp[4] : -_pp[4];
                pen.frame(_pp[0], _pp[1], _pp[2], hx, hz, 1.8);
                pen.shape(SHP_FERRY);
                pen.shape(SHP_FERRY_WAKE);
            }
            P.mesh.geometry.attributes.position.needsUpdate = true;
        });
    }


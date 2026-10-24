    /* ════════ SINH HOẠT (Du lịch) ════════ */

    /*  TÀU THUYỀN — rải trên vùng nước NÔNG (2–30 m, lấy từ lớp độ sâu): thuyền
        đánh cá (một phần có dàn đèn câu mực), ca-nô có vệt sóng đuôi dài, thuyền
        buồm, thúng chai. Mỗi chiếc giữ đúng 24 nét trong bể; nét thừa dồn xuống
        đáy. Vệt sóng đuôi dài theo tốc độ. */
    function vessels(A) {
        /*  Cả VÒNG CHẠY phải nằm trên nước, không chỉ tâm vòng: bản trước chỉ thử
            tâm (nước nông 2–30 m) rồi cho chạy vòng bán kính tới 26 đơn vị (~1 km)
            — thuyền ở sát bờ cứ thế chạy xuyên qua đất liền. Thử 16 điểm trên vòng,
            hụt thì thu bán kính lại, ba lần không được thì bỏ chỗ đó. */
        const kindOf = i => i < 14 ? 'fish' : i < 21 ? 'speed' : i < 28 ? 'sail' : 'basket';
        const wet = (x, z, r) => {
            for (let k = 0; k < 16; k++) {
                const t = k / 16 * Math.PI * 2, px = x + CX + Math.cos(t) * r, py = z + CZ + Math.sin(t) * r;
                if (isLand(px, py) || depthAt(px, py) < 1.5) return false;
            }
            return true;
        };
        const spots = [];
        _sd = 20260810;
        for (let i = 0; i < 12000 && spots.length < 34; i++) {
            const x = rnd(-500, 500), z = rnd(-1010, 1010), d = depthAt(x + CX, z + CZ);
            if (d <= 2 || d >= 30 || isLand(x + CX, z + CZ)) continue;
            let r = rnd(6, 26) * (kindOf(spots.length) === 'basket' ? 0.3 : 1);
            for (let k = 0; k < 3 && !wet(x, z, r); k++) r *= 0.6;
            if (wet(x, z, r)) spots.push([x, z, r]);
        }
        const kinds = spots.map((_, i) => kindOf(i));
        const V = spots.map(([x, z, r], i) => ({
            cx: x, cz: z, k: kinds[i], squid: kinds[i] === 'fish' && i % 3 === 0,
            r, a: rnd(0, 6.28), wake: null,
            sp: (kinds[i] === 'speed' ? rnd(0.18, 0.3) : kinds[i] === 'basket' ? rnd(0.02, 0.05) : rnd(0.05, 0.14)) * (rnd(0, 1) < 0.5 ? -1 : 1),
            s: kinds[i] === 'fish' ? rnd(1.3, 1.9) : kinds[i] === 'speed' ? 1.3 : kinds[i] === 'sail' ? 1.6 : 1.4
        }));
        const PER = 28, WAKE = 23;
        const P = linePool(V.length * PER, i => {
            const v = V[(i / PER) | 0], k = i % PER;
            if (k >= WAKE) return rgba(AC.wake, 0.75);
            if (v.squid && k >= SHP_FISH.length / 6) return rgba(AC.warm);
            return rgba(v.k === 'sail' && k >= 6 ? AC.detail : AC.line, 0.95);
        });
        A.group.add(P.mesh);
        const SHP = { fish: SHP_FISH, speed: SHP_SPEED, sail: SHP_SAIL, basket: SHP_BASKET };
        for (const v of V) {
            v.shp = SHP[v.k];
            if (v.k === 'basket') continue;
            const w = Math.min(3.2, Math.abs(v.sp * v.r) * 0.9 + 0.4);
            v.wake = [-0.95, 0, -0.2, -0.95 - w, 0, -0.2 - w * 0.45, -0.95, 0, 0.2, -0.95 - w, 0, 0.2 + w * 0.45,
                -0.95, 0, -0.05, -0.95 - w * 0.6, 0, -0.12, -0.95, 0, 0.05, -0.95 - w * 0.6, 0, 0.12];
        }
        A.upd.push(tt => {
            const y = SEA_Y() + 0.02;
            pen.at(P.arr, 0);
            for (let i = 0; i < V.length; i++) {
                const v = V[i], a = v.a + tt * v.sp, dir = v.sp > 0 ? 1 : -1, base = i * PER * 6;
                const x = v.cx + Math.cos(a) * v.r, z = v.cz + Math.sin(a) * v.r;
                pen.o = base;
                pen.frame(x, y, z, -Math.sin(a) * dir, Math.cos(a) * dir, v.s);
                pen.shape(v.shp);
                if (v.squid) pen.shape(SHP_SQUID);
                pen.hide(base + WAKE * 6);
                if (v.wake) pen.shape(v.wake);
                pen.hide(base + PER * 6);
            }
            P.mesh.geometry.attributes.position.needsUpdate = true;
        });
    }


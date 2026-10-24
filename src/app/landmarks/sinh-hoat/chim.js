    /*  ĐÀN CHIM — đội hình chữ V thật (chim đầu đàn, hai cánh lùi chéo), mỗi cánh
        hai đốt (khuỷu & mút cánh) vỗ lệch pha nhau. */
    function birdFlocks(A) {
        const NF = 5, PER = 9, F = [];
        _sd = 4242;
        for (let i = 0; i < NF; i++)
            F.push({ cx: rnd(-360, 360), cz: rnd(-800, 800), r: rnd(70, 190), y: rnd(28, 46), a: rnd(0, 6.28), sp: rnd(0.05, 0.13) });
        const P = linePool(NF * PER * 4, () => rgba(0x4a4636, 0.6));
        A.group.add(P.mesh);
        A.upd.push(tt => {
            const a = P.arr;
            let o = 0;
            for (let fi = 0; fi < NF; fi++) {
                const f = F[fi], an = f.a + tt * f.sp, bx = f.cx + Math.cos(an) * f.r, bz = f.cz + Math.sin(an) * f.r;
                const hx = -Math.sin(an), hz = Math.cos(an), px = -hz, pz = hx;
                for (let b = 0; b < PER; b++) {
                    const rank = (b + 1) >> 1, side = b === 0 ? 0 : b % 2 ? -1 : 1;
                    const ox = bx - hx * rank * 5.5 + px * side * rank * 4.5, oz = bz - hz * rank * 5.5 + pz * side * rank * 4.5;
                    const oy = f.y + Math.sin(tt * 0.9 + b) * 0.6, ph = tt * 3.4 + b * 0.8;
                    const e = Math.sin(ph) * 0.7, t = Math.sin(ph - 0.6) * 1.5, w1 = 1.3, w2 = 2.6;
                    for (let sd = -1; sd <= 1; sd += 2) {
                        const ex = ox + px * sd * w1, ez = oz + pz * sd * w1, ey = oy + e;
                        a[o++] = ox; a[o++] = oy; a[o++] = oz; a[o++] = ex; a[o++] = ey; a[o++] = ez;
                        a[o++] = ex; a[o++] = ey; a[o++] = ez; a[o++] = ox + px * sd * w2 - hx * 0.5; a[o++] = oy + t; a[o++] = oz + pz * sd * w2 - hz * 0.5;
                    }
                }
            }
            P.mesh.geometry.attributes.position.needsUpdate = true;
        });
    }


    /*  ── vật liệu · BẢN MÀU NƯỚC & BÚT CHÌ ──
        Nét: than chì, ghi vào kênh alpha bằng phép nhân (xem giay.js). Mỗi nét là một
        dải rộng hơn thân nét vài điểm ảnh, đủ chỗ cho HAI lượt chì hơi cong, lệch
        nhau: tay người không kẻ hai lần trùng khít. Hai đầu kéo lố qua góc và nhẹ
        tay dần. Nét ngắn (đoạn của đường cong) thì thẳng, không lố, để cung vẫn trơn.
        Bề dày tính bằng ĐIỂM ẢNH của bộ đệm; updateLOD ghi lại theo mức phóng. */
    const artU = { view: TSL.uniform(new THREE.Vector2(1, 1)), w: [0, 1, 2].map(() => TSL.uniform(1)) };
    //  0 khi nhìn xa, 1 khi một ô đất rộng hơn 13 điểm CSS. Ở xa, hàng trăm nét dồn vào vài
    //  chục điểm ảnh thì công trình thành cục than: nét nhẹ tay hẳn, màu mặt pha loãng.
    const nearArt = TSL.smoothstep(2, 13, PAP.u.cell.div(PAP.u.pr));
    /*  Ba bậc nét và nét trên trời chỉ khác nhau ở các SỐ dưới đây. Để chúng là uniform thì mọi vật
        liệu nét sinh ra cùng một mã shader, three dùng chung một chương trình vẽ (~1 MB mỗi cái). */
    const strokeMat = (uw, lvl, white, far = 0.14, at = n => TSL.attribute(n, 'vec3')) => {
        const { Fn, attribute, positionGeometry, cameraProjectionMatrix, modelViewMatrix, vec2, vec3, vec4, float, varying, clamp, max, min, mix, length, step, sin, smoothstep, instanceIndex, hash, texture, fract } = TSL;
        const m = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, forceSinglePass: true });
        if (!white) multiplyBlend(THREE, m);
        const pr = PAP.u.pr, hw = max(uw.mul(0.5), 0.45), micro = TSL.uniform(lvl === 2 ? 1 : 0), lead = TSL.uniform(LEAD[lvl]), fade = mix(TSL.uniform(far), float(1), nearArt);
        const clip = p => cameraProjectionMatrix.mul(modelViewMatrix.mul(vec4(p, 1)).add(vec4(0, 0, 0.014, 0)));
        const a = clip(at('iA')), b = clip(at('iB'));
        const dpx = b.xy.sub(a.xy).mul(artU.view).mul(0.5), Lpx = length(dpx);
        const long = smoothstep(14, 40, Lpx.div(pr)).mul(micro.oneMinus());   // 0 = nét ngắn, 1 = nét dài
        const amp = min(Lpx.mul(0.014), pr.mul(1.7)).mul(long);
        const h1 = hash(instanceIndex), h2 = hash(instanceIndex.add(7919));
        const over = long.mul(pr).mul(h1.mul(3.5).add(1.2)).add(hw.mul(0.6));
        const rr = hw.add(0.75).add(amp.mul(1.6));
        m.vertexNode = Fn(() => {
            const A = a.toVar(), B = b.toVar(), d = B.xy.sub(A.xy).mul(artU.view).mul(0.5).toVar(), L = length(d).toVar();
            const e = d.div(max(L, 1e-4)), n = vec2(e.y.negate(), e.x), t = positionGeometry.x;
            const off = n.mul(positionGeometry.y).mul(rr).add(e.mul(t.mul(2).sub(1)).mul(over)).mul(step(1e-3, L));
            const p = A.add(B.sub(A).mul(t));
            return vec4(p.xy.add(off.mul(2).div(artU.view)), p.z, p.w);
        })();
        const y = varying(positionGeometry.y.mul(rr)), x = varying(positionGeometry.x.mul(Lpx.add(over.mul(2))).sub(over));
        const LV = varying(Lpx), aV = varying(amp), lV = varying(long), oV = varying(over), hV = varying(vec2(h1, h2)), c4 = varying(attribute('iC', 'vec4'));
        m.fragmentNode = Fn(() => {
            const t = clamp(x.div(max(LV, 1)), 0, 1).toVar(), arc = t.mul(t.oneMinus()).mul(4);
            const s1 = hV.x.sub(0.5).mul(2), s2 = hV.y.sub(0.5).mul(2);
            const y1 = arc.mul(s1).mul(0.8).add(sin(t.mul(11).add(hV.y.mul(6.28))).mul(0.22)).mul(aV);
            const y2 = arc.mul(s2).mul(-0.7).add(t.sub(0.5).mul(s1).mul(1.3)).mul(aV);
            const line = v => clamp(hw.add(0.5).sub(y.sub(v).abs()), 0, 1);
            //  Lực tay: nhẹ ở hai đầu, chập chờn dọc nét.
            const tip = smoothstep(oV.negate(), oV.mul(0.6).add(1), x).mul(smoothstep(oV.negate(), oV.mul(0.6).add(1), LV.sub(x)));
            const wave = texture(PAP.tex, vec2(x.div(pr).div(260).add(hV.x.mul(17)), hV.y)).a;
            const press = mix(float(0.86), tip.mul(wave.mul(0.9).add(0.52)), lV);
            const cov = clamp(line(y1).add(line(y2).mul(lV).mul(0.5)), 0, 1).mul(clamp(press, 0, 1))
                .mul(clamp(uw.div(pr).mul(mix(float(1.6), float(2), micro)), 0, 1)).mul(mix(c4.a, c4.a.pow(0.45), micro)).mul(fade).toVar();
            if (white) return vec4(c4.rgb, cov);
            /*  Nét có sắc mạnh (đỏ, xanh, vàng cẩu…) là CHÌ MÀU: nhuộm lớp màu bên dưới,
                than nhạt đi. Nét kem, trắng ngà của bản gốc thành than chì. */
            const hi = max(c4.r, max(c4.g, c4.b)), lo = min(c4.r, min(c4.g, c4.b)), sat = smoothstep(0.30, 0.62, hi.sub(lo).div(max(hi, 1e-3)));
            //  Nét than thật (chữ trên bảng hiệu, kim đồng hồ) thì tì tay đậm hơn.
            const ink = smoothstep(0.20, 0.26, hi).oneMinus();
            const tint = mix(vec3(1), c4.rgb.div(max(hi, 1e-3)).mul(c4.rgb), cov.mul(sat).mul(0.75));
            return vec4(tint, clamp(cov.mul(mix(lead, float(0.42), sat)).mul(ink.mul(0.9).add(1)), 0, 1).oneMinus());
        })();
        return m;
    };
    //  Ba bậc nét chì, và một bậc BỘT TRẮNG (trộn thường) cho sóng đuôi tàu, tia hải đăng:
    //  phép nhân chỉ làm tối đi được, vẽ nét sáng bằng nó thì thành sợi than.
    const artMats = artU.w.map((uw, lvl) => strokeMat(uw, lvl)), whiteMat = strokeMat(artU.w[0], 0, true);
    //  Nét đứng một mình giữa trời (dây cáp, đàn chim): nhìn xa không nhạt đi, vì không có gì dồn cục.
    const skyMat = strokeMat(artU.w[0], 0, false, 1);
    /*  MẶT ĐẶC: mảng màu nước. Sáng tối đã nướng ở đỉnh (xem K.face); byte thứ tư là
        độ tối để gạch bóng bút chì lên những mặt khuất nắng. */
    //  Không dùng polygonOffset như bản gốc: three r171 bỏ qua nó trên WebGPU nhưng WebGL2 thì
    //  áp dụng, làm mọi mặt sát đất (thảm cỏ golf, kênh Grand World, sân đỗ) chìm xuống dưới đất.
    //  Nét chì đã tự nhích về phía mắt 0,014 (xem clip ở trên) nên không cần đẩy mặt lùi lại.
    const faceMat = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide });
    faceMat.fragmentNode = TSL.Fn(() => {
        const c = TSL.attribute('rgba', 'vec4'), pw = PAP.world().toVar(), n4 = PAP.at(pw, 0.5);
        const h = PAP.hatch(pw, 34, 34, n4, 0.55).mul(TSL.smoothstep(0.25, 0.8, c.a)).mul(0.6);
        return TSL.vec4(TSL.mix(TSL.vec3(...SHEET), c.rgb, TSL.mix(TSL.float(0.75), TSL.float(1), nearArt)), h.mul(nearArt).oneMinus());
    })();
    //  Bản cho đội tàu, cabin: ma trận từng chiếc đọc từ m0…m3 (xem fleet).
    const faceMatI = faceMat.clone();
    faceMatI.fragmentNode = faceMat.fragmentNode;
    faceMatI.positionNode = TSL.Fn(() => {
        const p = TSL.positionGeometry, M = k => TSL.attribute('m' + k, 'vec4').xyz;
        return M(0).mul(p.x).add(M(1).mul(p.y)).add(M(2).mul(p.z)).add(M(3));
    })();
    //  Bóng đổ: một lớp lam tím trong phủ lên màu đất, thêm vài gạch chì.
    const shadowMat = multiplyBlend(THREE, new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide }));
    shadowMat.fragmentNode = TSL.Fn(() => {
        const pw = PAP.world().toVar(), n4 = PAP.at(pw, 0.5);
        return TSL.vec4(0.655, 0.690, 0.790, PAP.hatch(pw, 34, 34, n4, 0.55).mul(0.38).oneMinus());
    })();
    /*  Bản cho lưới nướng sẵn: mỗi điểm bốn số 16 bit — ba số thấp, số thứ tư giữ ba nhóm 5 bit
        cao; bước 1/1024 đơn vị, gốc dời 2^20 (giai-luoi.rs ghi cùng khuôn). */
    const unpack = n => TSL.Fn(() => {
        const v = TSL.attribute(n, 'vec4').mul(65535).round().toVar(), h = v.w;
        return TSL.vec3(h.mod(32), h.div(32).floor().mod(32), h.div(1024).floor()).mul(65536).add(v.xyz).sub(1048576).div(1024);
    })();
    const packed = m => { const c = m.clone(); c.fragmentNode = m.fragmentNode; c.positionNode = unpack('iP'); return c; };
    const packMats = { line: artU.w.map((uw, lvl) => strokeMat(uw, lvl, false, undefined, unpack)), face: packed(faceMat), shadow: packed(shadowMat) };
    const disposeArtMats = () => { for (const m of [...packMats.line, packMats.face, packMats.shadow, ...artMats, whiteMat, skyMat, faceMat, faceMatI, shadowMat]) m.dispose(); };

    /*  PHA MÀU cho một mặt: `f` là màu gốc của bản line-art (trầm), `sh` là độ sáng
        của mặt (~0,6 khuất … 1,15 đón nắng). Đón nắng thì pha loãng cho giấy lọt
        qua; khuất thì chồng thêm lớp lam tím, không chỉ tối đi. */
    const PIG = [0, 0, 0, 0];
    function pigment(fr, fg, fb, sh, y01, jit) {
        const m = (fr + fg + fb) / 3, sat = 1.32, dark = Math.max(0, Math.min(1, (1.02 - sh) / 0.36)), lum = m / 255;
        //  Màu gốc càng tối càng phải nâng: nước không bao giờ đặc như sơn.
        const lit = Math.max(0, Math.min(1, (sh - 0.94) / 0.24));
        const body = 0.80 - 0.10 * lum + 0.08 * dark - 0.20 * lit + jit * 0.12 + (0.5 - y01) * 0.16;
        for (let k = 0; k < 3; k++) {
            const c = Math.max(0, Math.min(255, m + ([fr, fg, fb][k] - m) * sat)) / 255;
            const lifted = Math.pow(c, 0.68);                                   // nâng trung gian
            const v = SHEET[k] * (1 - body) + SHEET[k] * lifted * body;
            PIG[k] = Math.max(0, Math.min(255, 255 * v * (1 - dark * [0.30, 0.27, 0.15][k])));
        }
        PIG[3] = Math.round(dark * 255);
        return PIG;
    }
    //  Trộn mã màu a với b theo tỉ lệ k. Bảng hiệu: chì không viết được chữ sáng trên nền
    //  sẫm — nền pha loãng, chữ than. Kính cửa sổ sáng lên để song cửa bằng chì còn đọc được.
    const blendHex = (a, b, k) => [16, 8, 0].reduce((o, s) => o | Math.round(((a >> s) & 255) * k + ((b >> s) & 255) * (1 - k)) << s, 0);
    const paleOf = h => blendHex(h, 0xf6f6f6, 0.42), glassOf = h => blendHex(h, 0x9fbcc8, 0.5);
    const INK = 0x2a2930, PLAN_BLUE = 0x4a86ee;      // than đặc · chì xanh của công trình quy hoạch

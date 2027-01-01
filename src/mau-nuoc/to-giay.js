    /* ── BẢN MÀU NƯỚC · VẼ LÊN GIẤY ────────────────────────────────────────
       Ba lượt vẽ mỗi khung: cảnh → `rtWash` (cỡ canvas, RGBA8 + độ sâu), thu nhỏ →
       `rtBlur` (1/4 mỗi chiều), rồi trộn ra canvas. Xem đầu giay.js. */
    const rtOpt = { type: THREE.UnsignedByteType, format: THREE.RGBAFormat, colorSpace: THREE.NoColorSpace,
        minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, stencilBuffer: false, samples: 0 };
    const rtWash = new THREE.RenderTarget(4, 4, { ...rtOpt, depthBuffer: true, depthTexture: new THREE.DepthTexture(4, 4, THREE.FloatType) });      // lượt trộn đọc lại chiều sâu
    const rtBlur = new THREE.RenderTarget(1, 1, { ...rtOpt, depthBuffer: false });
    const blurTexel = TSL.uniform(new THREE.Vector2(1, 1));
    const quadMat = node => { const m = new THREE.MeshBasicNodeMaterial({ depthTest: false, depthWrite: false }); m.fragmentNode = node; return m; };

    //  Bốn lần tra tuyến tính = trung bình 4×4 điểm ảnh của ô thu nhỏ.
    const blurMat = quadMat(TSL.Fn(() => {
        const { uv, vec2, texture } = TSL, p = uv(), e = blurTexel, t = (x, y) => texture(rtWash.texture, p.add(e.mul(vec2(x, y))));
        return t(-1, -1).add(t(1, -1)).add(t(-1, 1)).add(t(1, 1)).mul(0.25);
    })());

    const outMat = quadMat(TSL.Fn(() => {
        const { uv, vec2, vec3, vec4, float, texture, mix, clamp, smoothstep, step, cross, dot, max, min } = TSL;
        const pr = PAP.u.pr, res = PAP.u.res, p0 = uv(), px = p0.mul(res).toVar();
        //  Chỗ của điểm ảnh này trên tờ giấy: `W` theo đúng mặt đang thấy (mái nhà, sườn núi, biển),
        //  `F` theo mặt đất phẳng — trơn liền, dành cho phép xê dịch mép để mép không bị xé.
        const U = PAP.u, c = px.sub(res.mul(0.5)).toVar(), zAt = (x, y) => texture(rtWash.depthTexture, p0.add(vec2(x, y).div(res))).x;
        const z = zAt(0, 0).toVar();
        //  Độ dốc của mặt: mỗi trục lấy phía chênh ÍT hơn, để không vắt qua mép vật. Cách 2 điểm
        //  ảnh vì ở mức phóng sâu, chênh 1 điểm ảnh gần bằng sai số của bộ đệm chiều sâu.
        const lean = (p, q) => { const a = p.sub(z).toVar(), b = z.sub(q).toVar(); return mix(b, a, step(a.abs(), b.abs())).mul(0.5); };
        const dx = U.a.add(U.e.mul(lean(zAt(2, 0), zAt(-2, 0)))).toVar(), dy = U.b.add(U.e.mul(lean(zAt(0, 2), zAt(0, -2)))).toVar();
        const face = PAP.facing(cross(dx, dy));
        const W = PAP.onto(U.o.add(U.a.mul(c.x)).add(U.b.mul(c.y)).add(U.e.mul(z)), face).toVar(), F = U.fo.add(U.pa.mul(c.x)).add(U.pb.mul(c.y)).toVar();
        const P = PAP.at(W, 1).toVar(), T = PAP.at2(W, 0.25, 0.375).toVar(), G = PAP.at(W, 2).r;
        const f1 = PAP.at(F, 1).sub(0.5).toVar(), f2 = PAP.at(F, 0.25).sub(0.5).toVar(), onMap = v => U.gx.mul(v.x).add(U.gz.mul(v.y));
        const sheet = vec3(...SHEET), LUM = vec3(0.35, 0.45, 0.20);

        /*  1 · Mép tay vẽ: mảng màu xê dịch vài điểm ảnh theo hai cỡ nhiễu. Nét chì
            xê dịch ít hơn hẳn và lệch pha — nên màu không bao giờ khớp khít nét. Hướng
            xê dịch cũng xoay theo bản đồ, không thì mép phập phồng lúc xoay. */
        const wob = onMap(f1.ba.mul(3.2).add(f2.ba.mul(5.5))).mul(pr);
        const pw = p0.add(wob.div(res)), pl = p0.add(onMap(f2.ab.mul(2.6).add(f1.ab.mul(0.7))).mul(pr).div(res));
        //  Bốn mẫu lệch nửa điểm ảnh: không có khử răng cưa ở lượt vẽ cảnh nên làm mềm ở đây.
        const h1 = vec2(0.62).div(res), tw = (x, y) => texture(rtWash.texture, pw.add(h1.mul(vec2(x, y)))).rgb;
        const C0 = tw(-0.4, -1).add(tw(1, -0.4)).add(tw(0.4, 1)).add(tw(-1, 0.4)).mul(0.25).toVar(), b1 = pr.mul(5).div(res);
        const tb = (x, y) => texture(rtBlur.texture, pw.add(b1.mul(vec2(x, y))));
        const B4 = tb(-1, -0.4).add(tb(0.4, -1)).add(tb(1, 0.4)).add(tb(-0.4, 1)).mul(0.25).toVar(), B = B4.rgb;

        //  2 · Loang ướt: đây đó màu nhoè sang nhau; chỗ khác mép vẫn sắc. Quanh đó có nét chì
        //      (alpha trung bình < 1) thì thôi: thuyền, cửa kính không được tan vào nước.
        const C = mix(C0, B, smoothstep(0.56, 0.80, T.r).mul(0.75).mul(smoothstep(0.86, 0.985, B4.a))).toVar();

        /*  3 · Mật độ bột màu (Bousseau 2006): d = 1 giữ nguyên, > 1 đậm lên. Cộng ba
            nguồn: loang rộng, hạt lắng vào hõm giấy, và màu đọng ở mép mảng — nơi
            trung bình xung quanh SÁNG hơn chính nó. */
        const t = clamp(C.div(sheet), 0, 1).toVar();
        const edge = clamp(dot(B.sub(C), LUM).sub(0.012).mul(4.5), 0, 0.9);
        const dens = float(1).add(T.g.sub(0.5).mul(1.25)).add(P.g.sub(0.5).mul(0.5)).add(float(0.5).sub(P.r).mul(0.75)).add(edge);
        const wash = clamp(t.mul(float(1).sub(t.oneMinus().mul(dens.sub(1)))), 0, 1);

        //  4 · Mặt giấy: gờ hứng sáng từ trên trái, rất nhẹ.
        const Q = PAP.at(W.sub(PAP.onto(dx.add(dy), face).mul(pr.mul(1.2))), 1);
        const relief = float(1).add(P.r.sub(Q.r).mul(0.055));

        //  5 · Chì: bám gờ giấy, hõm giấy còn trắng; đè mạnh thì lấp kín.
        const cov = texture(rtWash.texture, pl).a.oneMinus();
        const tooth = P.r.mul(0.55).add(G.mul(0.45));
        const lead = cov.mul(smoothstep(0.22, 0.66, tooth.add(cov.mul(0.26)))).mul(0.84);
        /*  Chỗ mang đúng mã be của trang thì không loang màu: ngoài tờ giấy (không có chiều sâu)
            giữ PHẲNG để liền với nền trang Wix, còn lề giấy thì chỉ thêm gờ giấy. Chì vẽ sau cùng. */
        const desk = vec3(...hex3('#E2D6C0')), far = smoothstep(0.002, 0.010, C0.sub(desk).abs().dot(vec3(1)));
        const bare = desk.mul(mix(relief, float(1), step(0.99999, z)));
        const out = mix(mix(bare, sheet.mul(wash).mul(relief), far), vec3(0.215, 0.205, 0.220), lead);
        return vec4(out, 1);
    })());
    const quadBlur = new THREE.QuadMesh(blurMat), quadOut = new THREE.QuadMesh(outMat);

    /*  Đặt tờ giấy lên bản đồ. Phép tính không nhớ khung trước: cùng một góc máy luôn ra
        cùng một chỗ giấy. Bậc phóng tính theo diện tích nên nghiêng máy hạt vẫn cỡ đó. */
    function trackPaper() {
        const w = S.fbW || 1, h = S.fbH || 1, pr = S.pr || 1, u = PAP.u, t = controls.target;
        camera.updateMatrixWorld();
        const m = camera.matrixWorld.elements, tilt = Math.max(0.16, m[9]), sq = Math.sqrt(tilt);      // m[9] = cos(góc nghiêng)
        const lz = Math.log2(Math.max(1e-6, camera.zoom * sq)), lv = Math.floor(lz), ppu = camera.zoom * h / (2 * FRUSTUM);
        const g = ppu / (camera.zoom * pr * PAPER_CSS) * 2 ** lv, k = g / ppu, far = camera.far - camera.near, wrap = v => v - Math.floor(v / 8) * 8;
        const ox = wrap(t.x * g), oy = wrap(t.y * g), oz = wrap(t.z * g), dn = t.y / tilt;
        //  Điểm trên màn hình = máy quay + phải·x − lên·y − lùi·xa (máy trực giao nên tất cả đều tuyến tính).
        u.tgt.value.copy(t); u.g.value = g; u.off.value.set(ox, oy, oz);
        u.o.value.set(ox + g * (m[12] - t.x - m[8] * camera.near), oy + g * (m[13] - t.y - m[9] * camera.near), oz + g * (m[14] - t.z - m[10] * camera.near));
        u.a.value.set(k * m[0], k * m[1], k * m[2]); u.b.value.set(-k * m[4], -k * m[5], -k * m[6]); u.e.value.set(-g * m[8] * far, -g * m[9] * far, -g * m[10] * far);
        //  Kéo dọc lúc nghiêng làm tâm nhìn đổi độ cao, nên dò theo tia nhìn xuống đúng y = 0.
        u.fo.value.set(wrap((t.x - m[8] * dn) * g), wrap((t.z - m[10] * dn) * g));
        u.pa.value.set(k * m[0], k * m[2]); u.pb.value.set(-k * m[2] / tilt, k * m[0] / tilt);
        u.gx.value.set(m[0], -m[4]); u.gz.value.set(m[2], -m[6]);
        u.s.value = 2 ** (lz - lv); u.k.value = lz - lv; u.sq.value = sq; u.res.value.set(w, h); u.pr.value = pr;
        u.cell.value = ppu * S.step;
    }
    //  three r171 không trừ bộ đếm texture khi ảnh đích đổi cỡ (GPU thì có nhả thật);
    //  tự trừ để bảng Chẩn đoán không trông như rò bộ nhớ. n = số texture của ảnh đích.
    const fitRT = (rt, w, h, n) => {
        if (rt.width === w && rt.height === h) return;
        if (rt.drawn) { renderer.info.memory.textures -= n; rt.drawn = false; }
        rt.setSize(w, h);
    };
    function sizeWash() {
        const w = Math.max(4, S.fbW), h = Math.max(4, S.fbH);
        fitRT(rtWash, w, h, 2); fitRT(rtBlur, Math.ceil(w / 4), Math.ceil(h / 4), 1);
        blurTexel.value.set(1 / w, 1 / h);
    }
    function drawFrame() {
        trackPaper();
        renderer.setRenderTarget(rtWash); renderer.render(scene, camera);
        renderer.setRenderTarget(rtBlur); quadBlur.render(renderer);
        renderer.setRenderTarget(null); quadOut.render(renderer);
        rtWash.drawn = rtBlur.drawn = true;
    }
    const disposeWash = () => { rtWash.dispose(); rtBlur.dispose(); blurMat.dispose(); outMat.dispose(); PAP.dispose(); };

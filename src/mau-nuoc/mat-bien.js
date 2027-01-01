    /* ── 5b · mặt biển · BẢN MÀU NƯỚC ───────────────────────────────────────
       Biển là MỘT mảng màu phẳng trên tờ giấy, không còn đáy biển dựng khối: tranh
       màu nước không có vách nước nhìn ngang. Độ sâu thành năm lớp màu chồng, mép
       lớp loang theo nhiễu; sát bờ chừa một dải giấy trắng rồi tới vệt nước đậm; các
       đường gờn nước bằng chì chạy song song bờ như bản đồ khắc cổ. Mặt biển ĐỤC và
       ghi độ sâu, nên chân cọc, đáy thuyền tự khuất dưới mực nước. */
    const SEA_Y = () => S.step * 0.45;      // cắt ngang lưng khối bờ
    const MARGIN = 74;                      // lề giấy quanh khung bản đồ
    let seaTex = null, paperSheet = null;
    function buildSeabed() { S.seabed = S.seaShapes = 0; }
    function buildSea() {
        disposeSea();
        sea = new THREE.Group();
        const { texture, uv, attribute, vec2, vec3, vec4, float, mix, smoothstep, clamp, fract, floor, min, max, sign, dFdx, dFdy, varying, Fn, positionWorld,
            positionGeometry, cameraProjectionMatrix, modelViewMatrix } = TSL;
        seaTex = seaTexture(THREE);

        const g = new THREE.PlaneGeometry(PQDEM.w, PQDEM.h);
        g.rotateX(-Math.PI / 2);
        const wm = new THREE.MeshBasicNodeMaterial();
        wm.fragmentNode = Fn(() => {
            const u = PAP.u, xz = positionWorld.xz, c = uv(), sd = texture(seaTex, vec2(c.x.add(0.5 / PQDEM.w), c.y.oneMinus().add(0.5 / PQDEM.h))).toVar();   // tâm cột nằm ở pixel nguyên
            const n = texture(PAP.tex, xz.mul(1 / 90)), nw = texture(PAP.tex, xz.mul(1 / 620)), n4 = PAP.at(PAP.world(), 0.5).toVar();
            brushEdge(TSL, xz, PAP).lessThan(0).discard();
            const d = sd.r.mul(85).toVar(), dn = d.add(n.b.sub(0.5).mul(4)).toVar();
            //  Năm lớp màu theo độ sâu, mép lớp mềm và nhấp nhô.
            //  Xê dịch CHỖ tra độ sâu (±1 km), không chỉ cộng nhiễu vào giá trị: đáy biển dốc thì
            //  mép lớp màu lộ nguyên đường đồng mức thẳng 3–4 km của số liệu. sd.r giữ nguyên để
            //  dải trắng và gờn nước vẫn ôm sát bờ.
            const wq = texture(PAP.tex, xz.mul(1 / 260)).ba.sub(0.5).mul(48).add(texture(PAP.tex, xz.mul(1 / 90)).ba.sub(0.5).mul(14));
            const dg = texture(seaTex, vec2(c.x.add(wq.x.add(0.5).div(PQDEM.w)), c.y.oneMinus().add(wq.y.add(0.5).div(PQDEM.h)))).g;
            const t = clamp(dg.add(nw.g.sub(0.5).mul(0.10)).add(n.g.sub(0.5).mul(0.025)), 0, 1), v = t.mul(5.5).toVar(), f = fract(v);
            const step5 = floor(v).add(smoothstep(0.72, 1.0, f)).div(5.5);
            const col = texture(bathyRamp, vec2(clamp(mix(t, step5, 0.75), 0, 1).mul(HYP_W - 1).add(0.5).div(HYP_W), 0.5)).rgb;
            //  Dải giấy trắng sát bờ. Lại gần thì thôi phình theo mức phóng và ngả màu cát.
            const css1 = u.cell.div(u.pr), shore = mix(vec3(...SHEET), vec3(...hex3('#f3e4bb')), smoothstep(6, 20, css1).mul(0.7));
            const foam = smoothstep(0.9, 3.6, dn.mul(clamp(css1.mul(0.1), 1, 2.2))).oneMinus(), wet = smoothstep(2.6, 4.6, dn).mul(smoothstep(5, 15, dn).oneMinus());
            const wash = mix(col.mul(mix(vec3(1), vec3(0.83, 0.92, 0.94), wet)), shore, foam.mul(0.88));
            //  Gờn nước: cách đều theo ĐIỂM ẢNH ở mọi mức phóng (cùng luật hai bậc như vân giấy).
            const css = d.mul(u.cell).div(u.pr), D = 6.5, q = css.mul(u.sq).div(u.s.mul(D)).add(n4.b.sub(0.5).mul(0.35).div(u.s)).toVar();
            //  Chia cho độ dốc THẬT của q: giữa hai đảo gần nhau q đi ngang, chia hằng số thì cả mảng thành vệt chì bẩn.
            const gq = vec2(dFdx(q), dFdy(q)).length().max(u.s.mul(D).mul(u.pr).reciprocal().mul(0.35));
            const line = (v, m) => { const f = fract(v), e = min(f, f.oneMinus()).div(gq.mul(m)); return clamp(u.pr.mul(0.32).add(0.5).sub(e), 0, 1); };
            const cov = max(line(q, 1), line(q.mul(2), 2).mul(u.k));
            const fade = smoothstep(6, 40, css).oneMinus().mul(smoothstep(50, 80, d).oneMinus()).mul(smoothstep(2.5, 4.5, css)).mul(smoothstep(24, 60, u.cell.div(u.pr)).oneMinus());
            return vec4(wash, cov.mul(fade).mul(smoothstep(0.2, 0.6, n4.a)).mul(0.62).oneMinus());
        })();
        const water = new THREE.Mesh(g, wm);
        water.position.y = SEA_Y();
        sea.add(water);

        //  TỜ GIẤY: rộng hơn khung bản đồ, mép xé theo nhiễu, ngay dưới mặt nước.
        const sg = new THREE.PlaneGeometry(PQDEM.w + MARGIN * 2, PQDEM.h + MARGIN * 2);
        sg.rotateX(-Math.PI / 2);
        const sm = new THREE.MeshBasicNodeMaterial();
        sm.fragmentNode = Fn(() => {
            const xz = positionWorld.xz, n = texture(PAP.tex, xz.mul(1 / 420)), n2 = texture(PAP.tex, xz.mul(1 / 60));
            const d = min(float(PQDEM.w / 2 + MARGIN).sub(xz.x.abs()), float(PQDEM.h / 2 + MARGIN).sub(xz.y.abs())).sub(n.a.mul(6)).sub(n2.r.mul(3)).toVar();
            d.lessThan(0).discard();
            const paper = vec3(...hex3('#E2D6C0'));                  // lề cùng màu be với nền trang, chỉ còn mép xé sẫm nhẹ
            return vec4(mix(paper.mul(0.90), paper, smoothstep(0, 3.5, d)), 1);
        })();
        const sheet = new THREE.Mesh(sg, sm);
        sheet.position.y = SEA_Y() - 0.05;
        sheet.frustumCulled = false;
        scene.add(sheet);                        // tắt "Mặt biển" thì đảo vẫn nằm trên giấy
        paperSheet = sheet;

        //  Lưới kinh–vĩ + khung viền kép: nét chì, độ đậm nằm ở alpha đỉnh.
        const pos = [], al = [];
        const push = (x0, z0, x1, z1, a) => { pos.push(x0, 0, z0, x1, 0, z1); al.push(a, a); };
        const eps = 1e-9;
        for (const [stepDeg, a] of [[0.05, 0.13], [0.10, 0.26]]) {
            for (let k = Math.ceil((W_ - eps) / stepDeg); k * stepDeg <= E_ + eps; k++) {
                const lon = k * stepDeg;
                if (stepDeg === 0.05 && Math.abs(lon / 0.10 - Math.round(lon / 0.10)) < 1e-6) continue;
                const px = lonLatToPx(lon, N_)[0] - CX;
                push(px, -CZ, px, CZ, a);
            }
            for (let k = Math.ceil((S_ - eps) / stepDeg); k * stepDeg <= N_ + eps; k++) {
                const lat = k * stepDeg;
                if (stepDeg === 0.05 && Math.abs(lat / 0.10 - Math.round(lat / 0.10)) < 1e-6) continue;
                const pz = lonLatToPx(W_, lat)[1] - CZ;
                push(-CX, pz, CX, pz, a);
            }
        }
        for (const [e, a] of [[0, 0.52], [9, 0.32]]) {
            const F = [[-CX - e, -CZ - e], [CX + e, -CZ - e], [CX + e, CZ + e], [-CX - e, CZ + e]];
            for (let i = 0; i < 4; i++) { const p = F[i], q = F[(i + 1) % 4]; push(p[0], p[1], q[0], q[1], a); }
        }
        const gg = new THREE.BufferGeometry();
        //  Mỗi đoạn là một dải rộng theo ĐIỂM ẢNH, mép mềm: đường kẻ 1 pixel của GPU vỡ thành
        //  chuỗi chấm khi máy nghiêng. `lead` = (độ đậm, phía ±1); `other` = đầu kia của đoạn.
        const P = [], Q = [], LD = [], IX = [];
        for (let i = 0; i < pos.length; i += 6) {
            const b = P.length / 3;
            for (let k = 0; k < 4; k++) {
                const e = k >> 1, a = i + e * 3, o = i + 3 - e * 3;
                P.push(pos[a], 0, pos[a + 2]); Q.push(pos[o], 0, pos[o + 2]); LD.push(al[i / 3], (k & 1 ? 1 : -1) * (e ? -1 : 1));
            }
            IX.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
        }
        gg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
        gg.setAttribute('other', new THREE.Float32BufferAttribute(Q, 3));
        gg.setAttribute('lead', new THREE.Float32BufferAttribute(LD, 2));
        gg.setIndex(IX);
        const gm = multiplyBlend(THREE, new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide }));
        const ld = attribute('lead', 'vec2'), oth = attribute('other', 'vec3'), hw = PAP.u.pr.mul(0.42), rr = hw.add(0.75);
        const clip = p => cameraProjectionMatrix.mul(modelViewMatrix).mul(vec4(p, 1));
        gm.vertexNode = Fn(() => {
            const A = clip(positionGeometry).toVar(), B = clip(oth).toVar(), d = B.xy.sub(A.xy).mul(PAP.u.res).normalize(), n = vec2(d.y.negate(), d.x);
            return vec4(A.xy.add(n.mul(ld.y).mul(rr).mul(2).div(PAP.u.res)), A.z, A.w);
        })();
        const across = varying(ld.y.mul(sign(positionGeometry.x.sub(oth.x).add(positionGeometry.z.sub(oth.z)))).mul(rr));
        gm.fragmentNode = vec4(1, 1, 1, clamp(hw.add(0.5).sub(across.abs()), 0, 1).mul(ld.x).oneMinus());
        const grid = new THREE.Mesh(gg, gm);
        grid.frustumCulled = false;
        grid.position.y = SEA_Y() + 0.02;
        sea.add(grid);

        gratLabels = [];
        const lab = (txt, x, z, side) => {
            const d = document.createElement('div');
            d.className = 'grat ' + side;             // vĩ độ viết dọc theo khung, như bản đồ in
            d.appendChild(document.createElement('span')).textContent = txt;
            const o = new CSS2DObject(d);
            o.position.set(x, SEA_Y() + 0.05, z);
            o.userData.side = side;
            sea.add(o);
            gratLabels.push(o);
        };
        const deg = (v, pos1, neg) => fmtDeg(v, pos1, neg, 2);
        for (let k = Math.ceil(S_ / 0.10); k * 0.10 <= N_; k++) {
            const lat = k * 0.10;
            lab(deg(lat, 'N', 'S'), -CX - 34, lonLatToPx(W_, lat)[1] - CZ, 'w');
        }
        for (let k = Math.ceil(W_ / 0.10); k * 0.10 <= E_; k++) {
            const lon = k * 0.10;
            lab(deg(lon, 'E', 'W'), lonLatToPx(lon, N_)[0] - CX, CZ + 30, 's');
        }
        gratZoom = 0;

        scene.add(sea);
    }

    //  Đặt lại số độ mỗi khi độ phóng đổi: tâm nhãn cách mép khung ngoài đúng nửa bề
    //  rộng (hoặc nửa bề cao) của chính nó + vài pixel. Kích thước đo một lần.
    let gratLabels = [], gratZoom = 0;
    function layoutGrat() {
        if (!sea || camera.zoom === gratZoom) return;
        gratZoom = camera.zoom;
        const upp = (camera.right - camera.left) / camera.zoom / VW;     // đơn vị thế giới / px
        for (const o of gratLabels) {
            const u = o.userData;
            if (!u.hw && o.element.offsetWidth) { u.hw = o.element.offsetWidth / 2; u.hh = o.element.offsetHeight / 2; }
            if (u.side === 'w') o.position.x = -CX - 9 - ((u.hw || 6) + 4) * upp;
            else o.position.z = CZ + 9 + ((u.hh || 5) + 4) * upp;
        }
    }

    function disposeSea() {
        if (!sea) return;
        for (const o of sea.children) {
            if (o.element) o.element.remove();
            if (o.geometry) o.geometry.dispose();
            if (o.material) o.material.dispose();
        }
        if (paperSheet) { scene.remove(paperSheet); paperSheet.geometry.dispose(); paperSheet.material.dispose(); paperSheet = null; }
        if (seaTex) { seaTex.dispose(); seaTex = null; }
        sea.clear();
        scene.remove(sea);
        sea = null;
    }
    function disposeSeabed() { }


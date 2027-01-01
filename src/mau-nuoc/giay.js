/* ══════════════════════════════════════════════════════════════════════════
   BẢN MÀU NƯỚC & BÚT CHÌ · GIẤY VÀ BỘT MÀU  (phần ngoài hàm build)

   Cách dựng một khung hình:
     1) cả cảnh vẽ vào MỘT ảnh RGBA 8 bit. RGB là lớp MÀU NƯỚC (màu mảng, chưa có
        chất liệu); ALPHA là phần giấy CHƯA bị chì phủ (1 = sạch, 0 = chì đặc).
        Mọi nét bút chì nhân dồn vào alpha nên không bao giờ làm bẩn mảng màu;
     2) thu nhỏ ảnh đó còn 1/4 mỗi chiều để biết màu trung bình quanh mỗi điểm;
     3) một tứ giác phủ màn hình trộn lại: mảng màu bị xê dịch theo nhiễu (mép tay
        vẽ), loang đậm nhạt, đọng màu ở mép, bột màu lắng vào hõm giấy, rồi chì
        bám trên gờ giấy (xem to-giay.js).

   VÂN GIẤY DÍNH VÀO BẢN ĐỒ. Vân đứng yên trên màn hình, hay chỉ xoay phẳng theo góc
   máy, thì lúc nghiêng 3D trông như một tấm kính có vân trượt trên cảnh ("shower
   door"). Ở đây mỗi điểm ảnh tự tính nó nằm ở đâu trên bản đồ (từ bộ đệm chiều sâu)
   rồi lấy mẩu giấy tại đúng chỗ đó, nên kéo, xoay, nghiêng đều không trượt. Dán thẳng
   thì phóng gần vân to như gạch, nên khi phóng trộn dần hai cỡ vân cách nhau đúng 2
   lần — hạt giấy luôn cỡ đó.
   ══════════════════════════════════════════════════════════════════════════ */
//  Giấy của tờ bản đồ (sáng hơn nền trang #E2D6C0 để trắng của giấy còn là chỗ sáng nhất).
const SHEET = [0.972, 0.949, 0.898];
const hex3 = h => hex2rgb(h).map(v => v / 255);

/*  Tấm nhiễu 512² lặp kín bốn phía, bốn kênh độc lập, đều đưa về trung bình 0,5 ·
    độ lệch chuẩn 0,2:
      R hạt giấy ép lạnh   G loang rộng   B, A độ xê dịch theo x, y (và lực tay).
    Mỗi quãng là nhiễu trắng nhoè hộp ba lượt (≈ Gauss) — đẳng hướng, không lộ vân ô
    vuông như nhiễu lưới Perlin, và tốn như nhau ở mọi bán kính. */
function paperTexture(THREE) {
    const N = 512, NN = N * N, out = new Uint8Array(NN * 4), acc = new Float32Array(NN);
    let a = new Float32Array(NN), b = new Float32Array(NN), sd = 1;
    const box = (src, dst, r, st, ln) => {                    // nhoè một chiều, quấn vòng
        const k = 1 / (2 * r + 1), M = N - 1;
        for (let l = 0; l < N; l++) {
            const o = l * ln;
            let s = 0;
            for (let i = -r; i <= r; i++) s += src[o + (i & M) * st];
            for (let i = 0; i < N; i++) { dst[o + i * st] = s * k; s += src[o + (i + r + 1 & M) * st] - src[o + (i - r & M) * st]; }
        }
    };
    const norm = v => { let s = 0, m = 0; for (let i = 0; i < NN; i++) m += v[i]; m /= NN; for (let i = 0; i < NN; i++) s += (v[i] - m) * (v[i] - m); return [m, Math.sqrt(s / NN) || 1]; };
    const chan = (k, seed, octs) => {
        sd = seed; acc.fill(0);
        for (const [r, amp] of octs) {
            for (let i = 0; i < NN; i++) { sd = (Math.imul(sd, 1664525) + 1013904223) >>> 0; a[i] = (sd >>> 8) / 16777216; }
            for (let p = 0; p < 3; p++) { box(a, b, r, 1, N); box(b, a, r, N, 1); }
            const [m, s] = norm(a);
            for (let i = 0; i < NN; i++) acc[i] += (a[i] - m) / s * amp;
        }
        const [m, s] = norm(acc);
        for (let i = 0; i < NN; i++) out[i * 4 + k] = Math.max(0, Math.min(255, Math.round((0.5 + (acc[i] - m) / s * 0.2) * 255)));
    };
    chan(0, 11, [[1, 0.8], [2, 1], [4, 0.45]]);
    chan(1, 23, [[44, 1], [22, 0.8], [10, 0.5], [5, 0.3]]);
    chan(2, 37, [[18, 1], [9, 0.7], [4, 0.4]]);
    chan(3, 53, [[18, 1], [9, 0.7], [4, 0.4]]);
    a = b = null;
    const t = new THREE.DataTexture(out, N, N, THREE.RGBAFormat);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = 4;                       // nghiêng máy thì vân bị ép dẹt theo mặt đất
    t.colorSpace = THREE.NoColorSpace;
    t.needsUpdate = true;
    return t;
}

/*  BỘ GIẤY: tấm nhiễu + các biến khung hình + hàm tra dùng chung cho mọi vật liệu.
    Toạ độ giấy tính bằng "số tấm"; dời tâm luôn lấy dư theo 8 tấm nên mọi hệ số
    phóng 1/8 · 1/4 · 1/2 · 1 vẫn liền mạch. */
const PAPER_CSS = 215;                 // một tấm nhiễu rộng 215 điểm CSS ở cỡ vân gốc
function paperKit(THREE, TSL) {
    const { texture, uniform, vec2, vec4, float, mix, fract, min, max, clamp, dot, sqrt, smoothstep, step, cross, positionWorld, dFdx, dFdy } = TSL;
    const tex = paperTexture(THREE);
    const v2 = () => uniform(new THREE.Vector2()), v3 = () => uniform(new THREE.Vector3());
    const u = {
        s: uniform(1), k: uniform(0), sq: uniform(1),               // bậc phóng: lẻ trong quãng 1…2, tỉ lệ trộn, bù nghiêng
        res: uniform(new THREE.Vector2(1, 1)), pr: uniform(1), cell: uniform(1),
        tgt: v3(), g: uniform(1), off: v3(),                         // thế giới → giấy (ba chiều)
        o: v3(), a: v3(), b: v3(), e: v3(),                          // điểm ảnh + chiều sâu → giấy (cùng phép trên)
        fo: v2(), pa: v2(), pb: v2(),                                // điểm ảnh → giấy, coi như mọi thứ nằm trên mặt phẳng y = 0
        gx: v2(), gz: v2()                                           // trục x, z của bản đồ nhìn trên màn hình
    };
    /*  Giấy có hai chiều, bản đồ có ba. Mặt nằm và mái thoai thoải lấy (x, z); mặt dốc hơn
        ~50° lấy (y, z) hoặc (x, y) — chọn theo hướng mặt `n`, không thì vân kéo thành sọc và
        gạch chì biến mất. Hai ngưỡng cố ý lệch khỏi 45° là góc hay gặp, để khỏi nhấp nháy. */
    const facing = n => { const a = n.abs().toVar(); return vec2(step(a.y, vec2(a.x, a.z).length().mul(0.84)), step(a.z.mul(1.13), a.x)).toVar(); };
    const onto = (p, f) => mix(p.xz, mix(p.xy, p.yz, f.y), f.x);
    const world = () => { const v = positionWorld.sub(u.tgt); return onto(v.mul(u.g).add(u.off), facing(cross(dFdx(v), dFdy(v)))); };
    //  Tra nhiễu ở cỡ f (1 = hạt giấy, 1/4 = loang rộng…), đã trộn hai bậc phóng.
    const at = (w, f) => {
        const p = w.mul(f === undefined ? 1 : f), k = u.k;
        const norm = sqrt(k.mul(k).add(k.oneMinus().mul(k.oneMinus())));
        return mix(texture(tex, p), texture(tex, p.mul(2)), k).sub(0.5).div(norm).add(0.5);
    };
    /*  Cộng thêm một lượt tra xoay 90° ở cỡ f2: hai chu kỳ lệch nhau nên mắt không bắt
        được nhịp lặp của tấm nhiễu. f và f2 phải là bội của 1/8 (xem trên). */
    const at2 = (w, f, f2) => {
        const q = w.yx.mul(f2), k = u.k, norm = sqrt(k.mul(k).add(k.oneMinus().mul(k.oneMinus())));
        const b = mix(texture(tex, q), texture(tex, q.mul(2)), k).sub(0.5).div(norm);
        return at(w, f).sub(0.5).add(b).mul(0.7071).add(0.5);
    };
    /*  GẠCH BÓNG BÚT CHÌ: các vạch song song theo lưới nguyên (m, n) — nguyên để nối
        kín qua mép tấm. Phóng dần lên thì vạch xen giữa hiện dần. `n4` là một lần
        tra nhiễu sẵn có, cho vạch run và đứt quãng. Trả về độ phủ 0…1. */
    const hatch = (w, m, n, n4, wide) => {
        const q0 = dot(w, vec2(m, n)), gq = vec2(dFdx(q0), dFdy(q0)).length().max(1e-5);      // số vạch trên một điểm ảnh, đúng cả khi mặt nghiêng
        const q = q0.add(n4.b.sub(0.5).mul(0.9).div(u.s));                   // chia s: qua bậc 2× không giật
        const line = (v, d) => { const f = fract(v), e = min(f, f.oneMinus()).div(gq.mul(d)); return clamp(u.pr.mul((wide || 0.5) * 0.5).add(0.5).sub(e), 0, 1); };
        const gap = gq.mul(u.pr).reciprocal();                               // khoảng cách vạch, điểm CSS; sít quá thì thôi vạch
        const A = line(q, 1).mul(smoothstep(1.2, 2.4, gap)), B = line(q.mul(2), 2).mul(smoothstep(2.4, 4.8, gap));
        return max(A, B.mul(u.k)).mul(smoothstep(0.18, 0.62, n4.a));
    };
    return { tex, u, world, facing, onto, at, at2, hatch, dispose() { tex.dispose(); } };
}

//  Trộn NHÂN: màu × màu nguồn, alpha × alpha nguồn. Nét chì, bóng đổ, lưới đều dùng.
const multiplyBlend = (THREE, m) => {
    m.transparent = true; m.depthWrite = false;
    m.forceSinglePass = true;            // phép nhân không kể thứ tự: khỏi tách lượt mặt sau, mặt trước
    m.blending = THREE.CustomBlending; m.blendEquation = THREE.AddEquation;
    m.blendSrc = THREE.ZeroFactor; m.blendDst = THREE.SrcColorFactor;
    m.blendSrcAlpha = THREE.ZeroFactor; m.blendDstAlpha = THREE.SrcAlphaFactor;
    return m;
};

/*  Bản đồ nhóm địa mạo, một byte mỗi pixel DEM, dùng chung mảng `cls` (2 MB trên GPU).
    Vật liệu đất tra bốn ô quanh điểm đang tô rồi trộn: ranh giữa hai nhóm thành vệt
    màu loang thay cho mép ô vuông. Đọc bằng textureLoad nên không dính lỗi mép của
    phép lọc "gần nhất" trên Safari. Lúc tạo vật liệu thì `cls` CHƯA giải mã: buildVoxels gắn
    dữ liệu vào sau (xem va.py). */
function classTexture(THREE) {
    const t = new THREE.DataTexture(null, PQDEM.w, PQDEM.h, THREE.RedFormat);
    t.magFilter = t.minFilter = THREE.NearestFilter;
    t.generateMipmaps = false;
    t.colorSpace = THREE.NoColorSpace;
    return t;
}

/*  Độ sáng mặt nóc, 512×1024 một byte (0,5 MB): mảng bóng núi thành vệt màu liền,
    không còn viền bậc thang theo ô. buildVoxels cộng dồn 4 ô một, `fillShade` lấy
    trung bình; ô biển lấy mức sáng của đất phẳng để mép bờ không sẫm. */
function shadeTexture(THREE) {
    const t = new THREE.DataTexture(null, PQDEM.w / 2, PQDEM.h / 2, THREE.RedFormat);
    t.magFilter = t.minFilter = THREE.LinearFilter;
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    t.generateMipmaps = false;
    t.colorSpace = THREE.NoColorSpace;
    return t;
}
function fillShade(t, sum, cnt) {
    const o = new Uint8Array(sum.length), flat = Math.round((SHADE.amb + SHADE.sun) / SHADE.capMax * 255);
    for (let i = 0; i < o.length; i++) o[i] = cnt[i] ? sum[i] / cnt[i] : flat;
    t.image.data = o; t.needsUpdate = true;
}

/*  VẬT LIỆU KHỐI ĐẤT. Cùng cách gói dữ liệu như bản gốc, thêm 8 bit cao của iPos.w:
    bit 0–3 = cạnh tây · đông · bắc · nam có hàng xóm THẤP HƠN (nơi cần nét viền),
    bit 4–7 = cạnh đó nằm trên đường bình độ chính (mỗi 100 m, và mép bờ biển).
    Sáng tối không tô liền mà chồng ba LỚP MÀU LẠNH có mép loang theo nhiễu — cách
    người vẽ màu nước phủ bóng núi. */
function washVoxelMaterial(THREE, TSL, palette, hypso, PAP, clsTex, shadeTex) {
    const { attribute, texture, uv, float, vec2, vec3, vec4, mix, step, max, clamp, round, exp2, varying, smoothstep, fwidth,
        positionGeometry, normalGeometry, uniform, positionWorld, textureLoad, ivec2, floor, fract } = TSL;
    const m = new THREE.MeshBasicNodeMaterial();
    const U = { sel: uniform(-1), cube: uniform(1), maxTop: uniform(1), ox: uniform(0), oz: uniform(0), relief: uniform(1) };
    const raw = attribute('iPos', 'vec4'), lit = attribute('iLit', 'vec4');
    const gx = round(raw.x.mul(U16)), gz = round(raw.y.mul(U16)), packT = round(raw.z.mul(U16));
    const run = packT.div(128).floor(), topY = packT.sub(run.mul(128)).mul(U.cube).div(PER_CUBE);
    const pack = round(raw.w.mul(U16)), mask = pack.div(256).floor(), grpSeed = pack.sub(mask.mul(256)), grp = grpSeed.div(16).floor();
    const lx = positionGeometry.x.mul(run).add(run.sub(1).mul(0.5));
    m.positionNode = vec3(gx.add(lx).mul(U.cube).sub(U.ox), positionGeometry.y.mul(topY), gz.add(positionGeometry.z).mul(U.cube).sub(U.oz));

    const isCap = step(0.5, normalGeometry.y), rise = topY.div(U.maxTop);
    const ground = texture(hypso, vec2(rise.mul(HYP_W - 1).add(0.5).div(HYP_W), 0.5)).rgb;
    const groundV = varying(ground);
    const soilV = varying(mix(vec3(...hex3('#dcc093')), vec3(...hex3('#b99a74')), rise));
    const depthV = varying(uv().y.oneMinus().mul(topY)), capV = varying(isCap);

    const corner = step(0, positionGeometry.x).add(step(0, positionGeometry.z).mul(2));
    const aoLv = round(lit.w.mul(255)).div(exp2(corner.mul(2))).floor().mod(4);
    const aoV = varying(mix(float(1), aoLv.mul(SHADE.ao).add(1 - 3 * SHADE.ao), isCap));
    const ndl = max(normalGeometry.x.mul(SUN[0]).add(normalGeometry.z.mul(SUN[2])), 0);
    const sideL = lit.z.mul(SHADE.relMax).mul(float(SHADE.sideAmb).add(ndl.mul(lit.y).mul(SHADE.sideSun))).mul(mix(float(0.80), float(1), uv().y));
    const sideV = varying(sideL);

    //  Bốn cạnh có viền, bốn cạnh bình độ; với mặt bên: hai góc đứng lồi.
    const bit = (v, i) => v.div(2 ** i).floor().mod(2);
    const lowV = varying(vec4(bit(mask, 0), bit(mask, 1), bit(mask, 2), bit(mask, 3)));
    const idxV = varying(vec4(bit(mask, 4), bit(mask, 5), bit(mask, 6), bit(mask, 7)));
    const nX = step(0.5, normalGeometry.x), nx = step(0.5, normalGeometry.x.negate()), nZ = step(0.5, normalGeometry.z), nz = step(0.5, normalGeometry.z.negate());
    const W = bit(mask, 0), E = bit(mask, 1), N = bit(mask, 2), S4 = bit(mask, 3);
    const endV = varying(vec2(nX.mul(S4).add(nx.mul(N)).add(nZ.mul(W)).add(nz.mul(E)), nX.mul(N).add(nx.mul(S4)).add(nZ.mul(E)).add(nz.mul(W))));

    const pw = PAP.world(), n4 = PAP.at2(pw, 0.5, 0.375), grit = PAP.at(pw, 1);

    //  Màu nhóm địa mạo: trộn bốn ô gần nhất quanh điểm đã xê dịch theo nhiễu của bản đồ.
    const mp = positionWorld.xz, mn = texture(PAP.tex, mp.mul(1 / 26)).ba.sub(0.5).mul(2.6);
    const cp = mp.add(vec2(PQDEM.w / 2, PQDEM.h / 2)).add(mn).toVar(), c0 = floor(cp), cf = smoothstep(0.12, 0.88, fract(cp)).toVar();
    const near4 = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, j]) => {
        const q = clamp(c0.add(vec2(i, j)), vec2(0), vec2(PQDEM.w - 1, PQDEM.h - 1)), id = round(textureLoad(clsTex, ivec2(q)).r.mul(255)).toVar();
        const t = texture(palette, vec2(clamp(id, 0, PAL_W - 1).add(0.5).div(PAL_W), 0.5)).toVar();
        const w = (i ? cf.x : cf.x.oneMinus()).mul(j ? cf.y : cf.y.oneMinus()).mul(step(id, PAL_W - 1)).toVar();      // ô biển không góp màu
        return [vec4(t.rgb.mul(t.a), t.a).mul(w), w, w.mul(step(0.5, U.sel.sub(id).abs()).oneMinus())];
    });
    const total = near4.map(v => v[1]).reduce((a, b) => a.add(b)).toVar();
    const selV = max(step(0, U.sel).oneMinus(), near4.map(v => v[2]).reduce((a, b) => a.add(b)).div(max(total, 1e-3)));
    const tint = near4.map(v => v[0]).reduce((a, b) => a.add(b)).div(max(total, 1e-3)).toVar();
    const surfaceV = groundV.mul(tint.a.oneMinus()).add(tint.rgb);

    /*  Sáng tối: mặt nóc theo bản đồ bóng, mặt bên theo hướng nắng (kéo nhẹ về giữa cho đỡ
        gắt). Nhìn xa thì vách bậc nhận gần đúng độ sáng của nóc, không thì sườn đón nắng
        lấm tấm vụn sẫm; lại gần mới tách hẳn để đọc ra khối. */
    const wallV = mix(sideV, float(0.80), 0.35), showWall = smoothstep(3.5, 11, PAP.u.cell.div(PAP.u.pr)).mul(0.75).add(0.25);
    const capL = texture(shadeTex, cp.add(0.5).div(vec2(PQDEM.w, PQDEM.h))).r.mul(SHADE.capMax);
    const shade = mix(float(0.97), mix(mix(capL.mul(0.90), wallV, showWall), capL, capV).mul(mix(float(1), aoV, 0.55)), U.relief).add(n4.g.sub(0.5).mul(mix(float(0.20), mix(float(0.07), float(0.20), smoothstep(0.02, 0.10, capL.sub(1).abs())), capV))).add(grit.r.sub(0.5).mul(0.05)).toVar();
    const under = (a, b) => smoothstep(a, b, shade).oneMinus();             // 1 khi tối hơn ngưỡng
    const body = mix(mix(soilV, surfaceV, 0.8), surfaceV, max(capV, step(depthV, U.cube)));
    const g1 = under(0.86, 0.94), g2 = under(0.68, 0.75), g3 = under(0.50, 0.57);
    const col = body.mul(mix(vec3(1), vec3(0.835, 0.870, 0.880), g1)).mul(mix(vec3(1), vec3(0.740, 0.770, 0.850), g2)).mul(mix(vec3(1), vec3(0.70, 0.70, 0.82), g3));
    const lift = mix(col, vec3(...SHEET), smoothstep(1.0, 1.2, shade).mul(0.42));
    const wash = mix(mix(lift, vec3(...SHEET), 0.86), lift, selV);

    //  Nét chì: viền bậc khối. `cell` = số điểm ảnh của một ô; ô nhỏ hơn vài điểm
    //  ảnh thì chỉ còn đường bình độ chính, không thì cả sườn núi đen kịt.
    const q = uv(), fw = max(fwidth(q), vec2(1e-5)), d0 = q.div(fw), d1 = q.oneMinus().div(fw), c1 = PAP.u.cell.div(PAP.u.pr);
    const hw = PAP.u.pr.mul(0.42), ln = d => clamp(hw.add(0.5).sub(d), 0, 1);
    const e4 = vec4(ln(d0.x), ln(d1.x), ln(d1.y), ln(d0.y));                // tây · đông · bắc · nam
    const near = smoothstep(2.5, 9, c1), allE = e4.mul(lowV), idxE = e4.mul(idxV);
    const top4 = v => max(max(v.x, v.y), max(v.z, v.w));
    const capLine = max(top4(allE).mul(near).mul(0.85), top4(idxE).mul(mix(float(0.62), float(0.9), near)));
    const sideLine = max(ln(d0.x).mul(endV.x), ln(d1.x).mul(endV.y)).mul(near).mul(0.8);
    const press = smoothstep(0.05, 0.75, n4.b).mul(0.55).add(0.45);
    const tone = max(g2.mul(0.45), g3.mul(0.8)).mul(U.relief);
    const cov = max(mix(sideLine, capLine, capV).mul(press), PAP.hatch(pw, 37, 28, n4, 0.6).mul(tone));
    m.fragmentNode = vec4(wash, float(1).sub(cov.mul(mix(float(0.35), float(1), selV))));
    m.userData.u = U;
    return m;
}

//  Khoảng cách tới mép mảng biển (đơn vị thế giới), đã nham nhở theo nhiễu. Âm = ngoài mảng.
function brushEdge(TSL, xz, PAP) {
    const { texture, min, vec2, float } = TSL;
    const n = texture(PAP.tex, xz.mul(1 / 700)), n2 = texture(PAP.tex, xz.mul(1 / 150));
    const d = min(float(PQDEM.w / 2).sub(xz.x.abs()), float(PQDEM.h / 2).sub(xz.y.abs()));
    return d.sub(n.b.mul(26).max(7.5)).sub(n2.r.sub(0.5).mul(9)).add(2);
}

/*  VÁ SỐ LIỆU: lấp ô trống, hạ gai nhọn. Ảnh địa mạo có ~250 lỗ một vài ô không dữ liệu nằm lọt giữa đất;
    bản gốc gần như không lộ, còn ở đây chúng thành lỗ giấy trắng có vách sẫm. Vùng
    trống kín không quá 12 ô thì lấy nhóm địa mạo của ô bên cạnh, cao tối thiểu 1 m. */
function fillHoles() {
    const W = PQDEM.w, N = W * PQDEM.h, seen = new Uint8Array(N), st = new Int32Array(16), none = i => cls[i] === CLS_NONE;
    for (let i0 = W + 1; i0 < N - W; i0++) {
        if (!none(i0) || seen[i0] || none(i0 - 1) || none(i0 - W)) continue;
        let n = 1, ok = true;
        st[0] = i0; seen[i0] = 1;
        for (let k = 0; k < n && ok; k++) for (const j of [st[k] - 1, st[k] + 1, st[k] - W, st[k] + W]) {
            if (j < 0 || j >= N) { ok = false; break; }
            if (!none(j) || seen[j] === 1) continue;
            if (n >= 12 || seen[j]) { ok = false; break; }
            seen[j] = 1; st[n++] = j;
        }
        //  Bỏ dở thì đánh dấu 2: đây là mép một vùng LỚN (biển), lượt dò sau chạm vào phải dừng theo.
        if (!ok) for (let k = 0; k < n; k++) seen[st[k]] = 2;
        else for (let k = 0; k < n; k++) { const i = st[k]; cls[i] = none(i - 1) ? cls[i0 - 1] : cls[i - 1]; if (elev[i] < 1) elev[i] = 1; }
    }
    //  Gai số liệu: một ô cao vọt hơn CẢ bốn ô kề quá 35 m (gần Hòn Thơm có ô 294 m giữa đất 13 m)
    //  dựng thành cột chọc trời. Hạ về ô kề cao nhất.
    for (let i = W; i < N - W; i++) { const m = Math.max(1, elev[i - 1], elev[i + 1], elev[i - W], elev[i + W]); if (elev[i] > m + 35) elev[i] = m; }
}

/*  BẢN ĐỒ BIỂN 512×1024, hai kênh:
      R khoảng cách tới bờ, 1/3 đơn vị mỗi nấc, tới 85 đơn vị (~3,2 km) — dải giấy
        trắng sát bờ và các đường gờn nước chạy song song bờ;
      G độ sâu, đã nhoè cho hết ô vuông 300 m của nguồn số liệu. */
function seaTexture(THREE) {
    const W = PQDEM.w, H = PQDEM.h, d = new Uint8Array(W * H);
    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) d[i] = colTopCubes(x, y, 1) ? 0 : 255;
    //  Khoảng cách Euclid chính xác (Meijster 2000). Cách đếm 3–4 cũ làm gờn nước quanh
    //  đảo nhỏ thành hình tám cạnh. Lượt dọc đếm ô tới đất gần nhất trong cột…
    for (let x = 0; x < W; x++) {
        for (let y = 1, i = x + W; y < H; y++, i += W) if (d[i] > d[i - W]) d[i] = Math.min(255, d[i - W] + 1);
        for (let y = H - 2, i = x + W * (H - 2); y >= 0; y--, i -= W) if (d[i] > d[i + W]) d[i] = Math.min(255, d[i + W] + 1);
    }
    //  …lượt ngang lấy bao dưới của các parabol dựng trên từng cột.
    const g2 = new Int32Array(W), sv = new Int32Array(W), tv = new Int32Array(W);
    for (let y = 0; y < H; y++) {
        const o = y * W;
        for (let x = 0; x < W; x++) g2[x] = d[o + x] * d[o + x];
        let q = 0; sv[0] = 0; tv[0] = 0;
        for (let x = 1; x < W; x++) {
            while (q >= 0 && (tv[q] - sv[q]) ** 2 + g2[sv[q]] > (tv[q] - x) ** 2 + g2[x]) q--;
            if (q < 0) { q = 0; sv[0] = x; tv[0] = 0; }
            else { const w = 1 + Math.floor((x * x - sv[q] * sv[q] + g2[x] - g2[sv[q]]) / (2 * (x - sv[q]))); if (w < W) { q++; sv[q] = x; tv[q] = w; } }
        }
        for (let x = W - 1; x >= 0; x--) { d[o + x] = Math.min(255, Math.round(Math.sqrt((x - sv[q]) ** 2 + g2[sv[q]]) * 3)); if (x === tv[q]) q--; }
    }
    //  Độ sâu trên lưới 4 pixel, nhoè hộp bán kính 3 ô hai lượt; đất tính là 0 m.
    const gw = W / 4, gh = H / 4;
    let g = new Float32Array(gw * gh), q = new Float32Array(gw * gh);
    for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) g[y * gw + x] = d[(y * 4 + 2) * W + x * 4 + 2] ? depthAt(x * 4 + 2, y * 4 + 2) : 0;
    const box = (src, dst, n, m, st, ln) => {
        for (let l = 0; l < m; l++) for (let i = 0; i < n; i++) {
            let s = 0;
            for (let k = -3; k <= 3; k++) s += src[l * ln + Math.max(0, Math.min(n - 1, i + k)) * st];
            dst[l * ln + i * st] = s / 7;
        }
    };
    for (let p = 0; p < 2; p++) { box(g, q, gw, gh, 1, gw); box(q, g, gh, gw, gw, 1); }
    const w = W / 2, h = H / 2, o = new Uint8Array(w * h * 2);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * 2 * W + x * 2, k = (y * w + x) * 2;
        o[k] = (d[i] + d[i + 1] + d[i + W] + d[i + W + 1]) >> 2;
        const u = Math.max(0, Math.min(gw - 1.001, x / 2 - 0.25)), v = Math.max(0, Math.min(gh - 1.001, y / 2 - 0.25)), a = u | 0, b = v | 0, fu = u - a, fv = v - b, c = b * gw + a;
        o[k + 1] = Math.min(255, Math.round(((g[c] * (1 - fu) + g[c + 1] * fu) * (1 - fv) + (g[c + gw] * (1 - fu) + g[c + gw + 1] * fu) * fv) / PQBATHY.max * 255));
    }
    drop(d); g = q = null;
    const t = new THREE.DataTexture(o, w, h, THREE.RGFormat);
    t.magFilter = t.minFilter = THREE.LinearFilter;
    t.generateMipmaps = false;
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    t.colorSpace = THREE.NoColorSpace;
    t.needsUpdate = true;
    return t;
}

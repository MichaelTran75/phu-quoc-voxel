/* ══════════════════════════════════════════════════════════════════════════
   4 · HÌNH HỌC & VẬT LIỆU VOXEL
   ══════════════════════════════════════════════════════════════════════════ */

/*  MẶT NÓC RỜI — 4 đỉnh · 2 tam giác.
    Dùng cho cột nào có CẢ BỐN hàng xóm cao bằng hoặc cao hơn: bốn mặt bên của nó
    bị lấp kín, vẽ ra cũng không ai thấy. Đây là chỗ cắt tam giác lớn nhất — 10
    tam giác xuống còn 2. Không sợ hở ở góc chéo: mỗi mặt bên bị che trọn bởi
    đúng hàng xóm vuông góc với nó, hàng xóm chéo không liên quan. */
function capGeometry(THREE) {
    const a = 0.5;
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-a, 1, a, a, 1, a, a, 1, -a, -a, 1, -a], 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    return g;
}

/*  Cột 5 mặt, có chỉ số: 20 đỉnh · 10 tam giác. BoxGeometry là 24 đỉnh · 12 tam
    giác và mặt đáy thì không bao giờ nhìn thấy — bỏ nó đi là bớt 1/6 tam giác.
    Hộp cao đúng 1 đơn vị: chiều cao thật do trình đổ bóng nhân vào. */
function columnGeometry(THREE) {
    const a = 0.5, P = [], NR = [], UV = [], IX = [];
    const face = (q, n) => {
        const b = P.length / 3;
        for (const v of q) { P.push(v[0], v[1], v[2]); NR.push(n[0], n[1], n[2]); }
        UV.push(0, 0, 1, 0, 1, 1, 0, 1);
        IX.push(b, b + 1, b + 2, b, b + 2, b + 3);
    };
    face([[-a, 1, a], [a, 1, a], [a, 1, -a], [-a, 1, -a]], [0, 1, 0]);
    face([[a, 0, a], [a, 0, -a], [a, 1, -a], [a, 1, a]], [1, 0, 0]);
    face([[-a, 0, -a], [-a, 0, a], [-a, 1, a], [-a, 1, -a]], [-1, 0, 0]);
    face([[-a, 0, a], [a, 0, a], [a, 1, a], [-a, 1, a]], [0, 0, 1]);
    face([[a, 0, -a], [-a, 0, -a], [-a, 1, -a], [a, 1, -a]], [0, 0, -1]);

    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(NR, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
    g.setIndex(IX);
    return g;
}

/*  Vân đá: 16 ô nhiễu 16×16 px. Nền TRẮNG NGÀ gần trung tính: vân chỉ được làm
    mặt khối bớt phẳng lì như nhựa, không được nhuộm màu. Bản trước nền đúng màu
    giấy #E2D6C0 — nhân vào màu cỏ là cả đảo ám vàng nâu (×0,89 / 0,84 / 0,75),
    lệch hẳn khỏi ô màu chú giải. Hạt giống cố định để mỗi lần tải ra cùng một vân. */
function grainAtlas(THREE, cols, rows) {
    const T = 16, c = document.createElement('canvas');
    c.width = cols * T; c.height = rows * T;
    const x = c.getContext('2d');
    let sd = 7;
    const rnd = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
    const spots = ['#e9e6dd', '#f2f0ea', '#e2ded2', '#faf9f5', '#ebe8e0'];
    for (let ty = 0; ty < rows; ty++) for (let tx = 0; tx < cols; tx++) {
        const ox = tx * T, oy = ty * T;
        x.fillStyle = '#f7f5f0'; x.fillRect(ox, oy, T, T);
        for (let n = 0; n < 110; n++) {
            x.globalAlpha = 0.06 + rnd() * 0.14;
            x.fillStyle = spots[(rnd() * spots.length) | 0];
            x.fillRect(ox + ((rnd() * T) | 0), oy + ((rnd() * T) | 0), 1, 1);
        }
        x.globalAlpha = 1;
    }
    const t = new THREE.CanvasTexture(c);
    t.magFilter = t.minFilter = THREE.NearestFilter;
    t.generateMipmaps = false;
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    t.colorSpace = THREE.NoColorSpace;       // đọc nguyên giá trị — xem mục 5
    return t;
}

/*  Bảng đánh sắc: RGB là màu nhấn của nhóm, KÊNH ALPHA là cường độ nhấn. Nhét
    cường độ vào alpha để chỉ phải lấy mẫu một lần thay vì hai. Lọc gần nhất —
    đây là tra cứu theo chỉ số nhóm, không được nội suy giữa hai nhóm. */
const PAL_W = 16;
function paletteTexture(THREE) {
    const buf = new Uint8Array(PAL_W * 4);
    LF_TINT.forEach(([hex, s], i) => {
        const c = hex2rgb(hex);
        buf[i * 4] = c[0]; buf[i * 4 + 1] = c[1]; buf[i * 4 + 2] = c[2];
        buf[i * 4 + 3] = Math.round(s * 255);
    });
    const t = new THREE.DataTexture(buf, PAL_W, 1, THREE.RGBAFormat);
    t.magFilter = t.minFilter = THREE.NearestFilter;
    t.generateMipmaps = false;
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    t.colorSpace = THREE.NoColorSpace;
    t.needsUpdate = true;
    return t;
}

/*  Dải màu theo cao độ, 128 mẫu + lọc TUYẾN TÍNH — chuyển màu mượt liền, không
    thấy ranh giữa các chặng. Đây là nguồn màu chính của cả mô hình. */
const HYP_W = 128;
function rampTexture(THREE, colorAt) {
    const buf = new Uint8Array(HYP_W * 4);
    for (let i = 0; i < HYP_W; i++) {
        const c = colorAt(i / (HYP_W - 1));
        buf[i * 4] = c[0]; buf[i * 4 + 1] = c[1]; buf[i * 4 + 2] = c[2]; buf[i * 4 + 3] = 255;
    }
    const t = new THREE.DataTexture(buf, HYP_W, 1, THREE.RGBAFormat);
    t.magFilter = t.minFilter = THREE.LinearFilter;
    t.generateMipmaps = false;
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    t.colorSpace = THREE.NoColorSpace;
    t.needsUpdate = true;
    return t;
}

/*  MỖI CỘT = 8 BYTE VỊ TRÍ + 4 BYTE ÁNH SÁNG.
    `iPos` — bốn số nguyên 16 bit chuẩn hoá:
      x — chỉ số ô theo trục X trên lưới khối     y — chỉ số ô theo trục Z
      z — 7 bit chiều cao (phần tư khối) + 9 bit độ dài đoạn gộp
      w — nhóm địa mạo × 16 + hạt giống vân
    Dạng "chuẩn hoá" (số nguyên → [0,1]) để trình đổ bóng vẫn đọc ra số thực mà
    vẫn khôi phục đúng từng đơn vị (16 bit nằm gọn trong phần định trị 24 bit).
    `iLit` — bốn byte chuẩn hoá, nướng sẵn trên CPU (xem mục 4 bis):
      x — độ sáng mặt nóc   y — phần nắng không bị che   z — hệ số địa hình cục bộ
      w — bóng 4 góc mặt nóc, 2 bit mỗi góc. */
const U16 = 65535, RUN_MAX = 511, TOP_MAX = 127;
function voxelMaterial(THREE, TSL, atlas, palette, hypso, cols, rows) {
    const { attribute, texture, uv, float, vec2, vec3, vec4, mix, step, max, min, clamp, round, exp2, varying,
        positionGeometry, normalGeometry, uniform } = TSL;
    //  Không dùng vật liệu có đèn: toàn bộ ánh sáng đã nướng vào `iLit`, trình đổ
    //  bóng chỉ còn nhân màu với một hệ số — không vòng lặp đèn, không bản đồ bóng.
    const m = new THREE.MeshBasicNodeMaterial();

    const U = {
        sel: uniform(-1), cube: uniform(1), maxTop: uniform(1),
        ox: uniform(0), oz: uniform(0), relief: uniform(1)
    };
    const raw = attribute('iPos', 'vec4');
    const lit = attribute('iLit', 'vec4');
    const gx = round(raw.x.mul(float(U16)));
    const gz = round(raw.y.mul(float(U16)));
    const packT = round(raw.z.mul(float(U16)));
    const run = packT.div(float(128)).floor();
    const topY = packT.sub(run.mul(float(128))).mul(U.cube).div(float(PER_CUBE));
    const pack = round(raw.w.mul(float(U16)));
    const grp = pack.div(float(16)).floor();
    const seed = pack.sub(grp.mul(float(16))).div(float(16));

    /*  Toạ độ hình học nằm trong ĐƠN VỊ KHỐI (±0,5), nhân ra thế giới tại đây —
        một đoạn dài `run` ô chỉ cần kéo giãn theo X rồi đẩy sang phải nửa đoạn.
        Cột đơn lẻ mang run = 1 nên công thức thu về đúng trường hợp cũ. */
    const lx = positionGeometry.x.mul(run).add(run.sub(float(1)).mul(float(0.5)));
    m.positionNode = vec3(
        gx.add(lx).mul(U.cube).sub(U.ox),
        positionGeometry.y.mul(topY),
        gz.add(positionGeometry.z).mul(U.cube).sub(U.oz)
    );

    /*  Vân đá LẶP LẠI theo từng ô trong đoạn đã gộp, không kéo giãn suốt đoạn.
        `min(floor, run−1)` để ô cuối vẫn nhận trọn [0,1] thay vì rơi về 0 ở mép. */
    const tx = uv().x.mul(run);
    const cellU = tx.sub(min(tx.floor(), run.sub(float(1))));
    const nT = cols * rows, tw = 1 / cols, th = 1 / rows;
    const tile = seed.mul(float(nT)).floor();
    /*  KẸP toạ độ trong ô vân, lùi vào nửa texel. Ảnh lọc "gần nhất" được three
        r171 đọc bằng textureLoad tại chỉ số floor(u·64), không qua bộ lấy mẫu:
        u chạm 1 tròn — ô vân ở cột/hàng cuối của ảnh, tại mép khối hay ở điểm ảnh
        mép mà khử răng cưa (MSAA) ngoại suy ra ngoài mặt — cho chỉ số 64, vượt
        khỏi ảnh. Chrome kẹp về texel mép; Safari trả về ĐEN, thành vạch đen 1 điểm
        ảnh dọc ranh các khối, nhấp nháy theo từng nhích máy quay (three sửa từ
        r183, PR #32826). Toạ độ đã nằm trong ô thì kẹp không đổi gì. */
    const e = 0.5 * cols / atlas.image.width;
    const grain = texture(atlas, vec2(clamp(cellU, float(e), float(1 - e)), clamp(uv().y, float(e), float(1 - e)))
        .mul(vec2(tw, th))
        .add(vec2(tile.mod(float(cols)).mul(tw), tile.div(float(cols)).floor().mul(th))));

    /*  MỌI THỨ KHÔNG ĐỔI TRÊN MỘT MẶT thì tính ở ĐỈNH (varying), không tính lại ở
        từng điểm ảnh: màu nền, màu đất thân cột, độ sáng, cờ soi nhóm. Mảnh điểm
        ảnh chỉ còn một lần lấy mẫu vân đá. */
    const isCap = step(float(0.5), normalGeometry.y);
    const rise = topY.div(U.maxTop);
    //  Tra dải màu tại TÂM texel, (rise·(W−1) + ½)/W, vì dải dựng mẫu i tại
    //  t = i/(W−1). three r171 nội suy dải này ở bước đỉnh bằng hàm tự viết có
    //  QUẤN VÒNG (% W): tra thẳng `rise` thì khối cao nhất (rise = 1) quấn về
    //  mẫu 0 — đỉnh núi mang màu bờ biển.
    const ground = texture(hypso, vec2(rise.mul(float(HYP_W - 1)).add(float(0.5)).div(float(HYP_W)), float(0.5))).rgb;
    const tint = texture(palette, vec2(grp.add(0.5).div(float(PAL_W)), float(0.5)));
    const surfaceV = varying(mix(ground, tint.rgb, tint.a));
    //  Thân cột ngả tối dần theo cao độ để vách núi không bị bệt một màu đất.
    const SOIL = vec3(0.70, 0.60, 0.47);
    const soilV = varying(SOIL.mul(mix(float(1.04), float(0.80), rise)));
    //  Mặt bên có V = 0 ở chân, 1 ở nóc, nên `(1−V)·topY` là độ sâu tính từ nóc —
    //  sâu chưa quá một cạnh khối thì vẫn là "khối mặt" mang màu cỏ.
    const depthV = varying(uv().y.oneMinus().mul(topY));
    const capV = varying(isCap);

    /*  Ánh sáng. Mặt nóc: độ sáng nướng sẵn × bóng góc khối của đúng góc đỉnh này
        (chỉ số góc suy từ dấu x, z của đỉnh, khớp thứ tự bit khi nướng). Mặt bên:
        mặt quay về tây/bắc đón nắng, đông/nam chỉ có ánh trời; tối dần xuống chân. */
    const corner = step(float(0), positionGeometry.x).add(step(float(0), positionGeometry.z).mul(float(2)));
    const aoLv = round(lit.w.mul(float(255))).div(exp2(corner.mul(float(2)))).floor().mod(float(4));
    const capL = lit.x.mul(float(SHADE.capMax)).mul(aoLv.mul(float(SHADE.ao)).add(float(1 - 3 * SHADE.ao)));
    const ndl = max(normalGeometry.x.mul(float(SUN[0])).add(normalGeometry.z.mul(float(SUN[2]))), float(0));
    const sideL = lit.z.mul(float(SHADE.relMax))
        .mul(float(SHADE.sideAmb).add(ndl.mul(lit.y).mul(float(SHADE.sideSun))))
        .mul(mix(float(0.80), float(1), uv().y));
    const lightV = varying(mix(sideL, capL, isCap));

    /*  Soi riêng một nhóm địa mạo. Chỉ là hai phép step trên một uniform: đổi
        lựa chọn không đụng vào đệm đỉnh, không dựng lại gì. Nhóm không được
        chọn nhạt về màu kem chứ không tô đen — vẫn đọc được khối núi. */
    const isAll = float(1).sub(step(float(0), U.sel));
    const isHit = float(1).sub(step(float(0.5), U.sel.sub(grp).abs()));
    const selV = varying(max(isAll, isHit));

    const body = mix(soilV, surfaceV, max(capV, step(depthV, U.cube)));
    const shade = mix(float(1), lightV, U.relief);
    const pale = vec3(0.905, 0.893, 0.858).mul(mix(float(1), lightV, U.relief.mul(float(0.7))));
    m.fragmentNode = vec4(mix(pale, body.mul(grain.rgb).mul(shade), selV), float(1));

    m.userData.u = U;
    return m;
}

/*  VẬT LIỆU ĐÁY BIỂN. Cùng cách gói như phần đất, nhưng cột MỌC NGƯỢC: đứng trên
    một mặt sàn phẳng ở độ sâu lớn nhất, cao lên tới đáy biển thật, nên nóc cột
    chính là mặt đáy. Nay cũng được gộp đoạn như phần đất (7 bit chiều cao + 9 bit
    độ dài đoạn). Không tô sáng: độ sâu mới là thứ cần đọc, chở bằng MÀU. */
function seabedMaterial(THREE, TSL, ramp) {
    const { attribute, texture, float, vec2, vec3, vec4, round, step, mix, varying,
        positionGeometry, normalGeometry, uniform } = TSL;
    const m = new THREE.MeshBasicNodeMaterial();
    const U = { cube: uniform(4), quant: uniform(0.25), floorY: uniform(-4) };

    const raw = attribute('iPos', 'vec4');
    const gx = round(raw.x.mul(float(U16)));
    const gz = round(raw.y.mul(float(U16)));
    const packT = round(raw.z.mul(float(U16)));
    const run = packT.div(float(128)).floor();
    const h = packT.sub(run.mul(float(128))).mul(U.quant);
    const lx = positionGeometry.x.mul(run).add(run.sub(float(1)).mul(float(0.5)));

    m.positionNode = vec3(
        gx.add(lx).mul(U.cube).sub(float(PQDEM.w / 2)),
        positionGeometry.y.mul(h).add(U.floorY),
        gz.add(positionGeometry.z).mul(U.cube).sub(float(PQDEM.h / 2))
    );
    //  Cột càng THẤP thì đáy càng SÂU: sàn nằm ở đáy sâu nhất nên chiều cao cột
    //  chính là phần nước bị lấp mất. Vách bậc tối hơn mặt đáy một chút.
    const deep = float(1).sub(h.div(U.floorY.abs()));
    const side = mix(float(0.93), float(1), step(float(0.5), normalGeometry.y));
    //  Tra tại tâm texel như dải cao độ (xem voxelMaterial): đáy sâu nhất không quấn về màu nước nông.
    m.fragmentNode = vec4(varying(texture(ramp, vec2(deep.mul(float(HYP_W - 1)).add(float(0.5)).div(float(HYP_W)), float(0.5))).rgb.mul(side)), float(1));
    m.userData.u = U;
    return m;
}


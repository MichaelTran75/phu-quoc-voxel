/* ══════════════════════════════════════^^!══════════════════════════════════
   3 · GIẢI MÃ DỮ LIỆU — MỘT LẦN, KHÔNG QUA CANVAS
   Bản trước: <img> data-URL → vẽ lên canvas 2D → getImageData, ba ảnh giải
   song song. Lúc cao điểm nằm cùng lúc hai ảnh RGBA 1024×2048 đã giải (8 MB
   mỗi ảnh), mặt canvas (8 MB) và ImageData (8 MB) — chưa kể bản giải mã ảnh
   trình duyệt còn giữ trong bộ đệm ảnh sau khi ta đã bỏ <img>.
   Nay đọc thẳng định dạng PNG: tách các khối IDAT, giải nén bằng
   DecompressionStream có sẵn trong trình duyệt, gỡ bộ lọc từng hàng rồi đổ vào
   mảng đích. Mỗi lúc chỉ có MỘT bộ đệm đã giải nén (6 MB với ảnh cao độ RGB),
   và giữa dữ liệu với con số không còn chặng quản lý màu hay nhân sẵn alpha nào.
   Kết quả thường trú vẫn là 3 mảng gọn:
     · elev — Int16Array cao độ mét (4 MB)   · cls — Uint8Array nhóm địa mạo (2 MB)
     · bathy — Uint8Array độ sâu mét (32 KB)
   Cả ba được GIỮ LẠI sau khi dựng: dòng đọc số liệu dưới con trỏ cần chúng.
   ══════════════════════════════════════════════════════════════════════════ */
let elev = null, cls = null, bathy = null;
const PER_CUBE = 4, CLS_WATER = LANDFORM_LEGEND.length;     // cao độ nóc cột tính bằng phần tư khối
const HYDRO = new Map();                               // chỉ số pixel → nóc cột (phần tư khối) của ô nước và bờ hồ đập
const CLS_NONE = 255;

/*  Dải màu độ sâu — nông sát bờ đến sâu ngoài khơi. Ở đây độ nổi của đáy biển
    quá nhỏ để đọc bằng hình khối (87 m so với đỉnh đảo 552 m, lại còn nhìn qua
    mặt nước), nên MÀU mới là thứ chở thông tin, không phải bậc khối. */
const BATHY = [
    [0.00, '#c3e2ea'], [0.22, '#96c8da'], [0.45, '#6aa9c6'],
    [0.70, '#4585ae'], [1.00, '#2c6291']
];
function bathyColor(t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    let i = 0;
    while (i < BATHY.length - 2 && t > BATHY[i + 1][0]) i++;
    const [t0, c0] = BATHY[i], [t1, c1] = BATHY[i + 1];
    const f = t1 === t0 ? 0 : (t - t0) / (t1 - t0);
    const a = hex2rgb(c0), b = hex2rgb(c1);
    // Đậm thêm 6% — bản trước 20%, nhưng khi đó còn ACES làm sáng ngược lại.
    return [0, 1, 2].map(k => Math.round((a[k] + (b[k] - a[k]) * f) * 0.94));
}

function b64bytes(s) {
    const bin = atob(s), n = bin.length, u = new Uint8Array(n);
    for (let i = 0; i < n; i++) u[i] = bin.charCodeAt(i);
    return u;
}

/*  Gỡ bộ lọc PNG tại chỗ. Mỗi hàng là 1 byte loại lọc + `stride` byte dữ liệu;
    xử lý từ trên xuống, trái sang phải nên hàng trên và điểm bên trái lúc dùng
    tới đều đã là giá trị thật. */
function unfilter(raw, h, stride, bpp) {
    const row = stride + 1;
    for (let y = 0; y < h; y++) {
        const p = y * row + 1, q = p - row, up = y > 0;
        switch (raw[p - 1]) {
            case 0: break;
            case 1:
                for (let i = bpp; i < stride; i++) raw[p + i] = (raw[p + i] + raw[p + i - bpp]) & 255;
                break;
            case 2:
                if (up) for (let i = 0; i < stride; i++) raw[p + i] = (raw[p + i] + raw[q + i]) & 255;
                break;
            case 3:
                for (let i = 0; i < stride; i++) {
                    const a = i >= bpp ? raw[p + i - bpp] : 0, b = up ? raw[q + i] : 0;
                    raw[p + i] = (raw[p + i] + ((a + b) >> 1)) & 255;
                }
                break;
            case 4:
                for (let i = 0; i < stride; i++) {
                    const a = i >= bpp ? raw[p + i - bpp] : 0, b = up ? raw[q + i] : 0;
                    const c = i >= bpp && up ? raw[q + i - bpp] : 0;
                    const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c);
                    raw[p + i] = (raw[p + i] + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c)) & 255;
                }
                break;
            default: throw new Error('PNG: loại bộ lọc lạ ' + raw[p - 1]);
        }
    }
}

//  Chỉ đọc đúng dạng PNG có trong trang: 8 bit, không xen dòng (Adam7).
async function readPNG(b64) {
    const b = b64bytes(b64), dv = new DataView(b.buffer);
    let w = 0, h = 0, depth = 0, ct = -1, lace = 0, pal = null, trns = null, pos = 8;
    const idat = [];
    while (pos + 8 <= b.length) {
        const len = dv.getUint32(pos);
        const type = String.fromCharCode(b[pos + 4], b[pos + 5], b[pos + 6], b[pos + 7]);
        const body = b.subarray(pos + 8, pos + 8 + len);
        if (type === 'IHDR') { w = dv.getUint32(pos + 8); h = dv.getUint32(pos + 12); depth = b[pos + 16]; ct = b[pos + 17]; lace = b[pos + 20]; }
        else if (type === 'PLTE') pal = body;
        else if (type === 'tRNS') trns = body;
        else if (type === 'IDAT') idat.push(body);
        else if (type === 'IEND') break;
        pos += 12 + len;
    }
    const bpp = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[ct];
    if (depth !== 8 || lace || !bpp) throw new Error('PNG ngoài dạng hỗ trợ');
    //  IDAT là dòng zlib — đúng định dạng 'deflate' của DecompressionStream.
    /*  Đọc từng mẩu của dòng giải nén THẲNG vào mảng đích rồi trả mẩu ngay. Bản
        trước gom bằng `new Response(z).arrayBuffer()`: mọi mẩu (cộng lại đúng bằng
        ảnh thô, ~10 MB cho bốn ảnh) nằm chờ lượt dọn rác kế tiếp. */
    const stride = w * bpp, need = h * (stride + 1);
    const raw = new Uint8Array(need), rd = new Blob(idat).stream().pipeThrough(new DecompressionStream('deflate')).getReader();
    let got = 0;
    for (;;) {
        const { done, value } = await rd.read();
        if (done) break;
        if (got < need) raw.set(got + value.length > need ? value.subarray(0, need - got) : value, got);
        got += value.length;
        drop(value);
    }
    if (got < need) throw new Error('PNG thiếu dữ liệu');
    unfilter(raw, h, stride, bpp);
    return { w, h, bpp, stride, raw, pal, trns };
}

async function decodeSources() {
    const W = PQDEM.w, H = PQDEM.h, N = W * H;

    //  Cao độ: mã Terrarium (r·256 + g + b/256 − 32768), làm tròn về mét.
    let im = await readPNG(takeBlock('dat-dem'));
    if (im.w !== W || im.h !== H || im.bpp < 3) throw new Error('ảnh cao độ sai khuôn');
    elev = new Int16Array(N);
    for (let y = 0; y < H; y++) {
        const r = im.raw, o = y * W;
        let p = y * (im.stride + 1) + 1;
        for (let x = 0; x < W; x++, p += im.bpp)
            elev[o + x] = r[p] * 256 + r[p + 1] + (r[p + 2] >> 7) - 32768;   // làm tròn b/256: b ≥ 128 thì +1 — toàn số nguyên
    }
    drop(im.raw); im = null;                 // nhả 6 MB trước khi giải ảnh kế tiếp

    //  Nhóm địa mạo. Ảnh dùng BẢNG MÀU: mỗi pixel là một chỉ số vào PLTE, nên chỉ
    //  cần dò màu gần nhất cho từng mục bảng màu (≤ 256 lần), không phải từng pixel.
    //  Mục có alpha < 10 (tRNS) là ngoài vùng số liệu — y như phép thử alpha cũ.
    im = await readPNG(takeBlock('dat-landform'));
    const pal = LANDFORM_LEGEND.map(([hex]) => hex2rgb(hex));
    const nearest = (r, g, b) => {
        let best = 0, bd = Infinity;
        for (let k = 0; k < pal.length; k++) {
            const d = (pal[k][0] - r) ** 2 + (pal[k][1] - g) ** 2 + (pal[k][2] - b) ** 2;
            if (d < bd) { bd = d; best = k; }
        }
        return best;
    };
    const lut = new Uint8Array(256).fill(CLS_NONE);
    if (im.pal) {
        for (let i = 0; i < im.pal.length / 3; i++) {
            const a = im.trns && i < im.trns.length ? im.trns[i] : 255;
            lut[i] = a < 10 ? CLS_NONE : nearest(im.pal[i * 3], im.pal[i * 3 + 1], im.pal[i * 3 + 2]);
        }
    }
    const memo = new Map();                  // chỉ dùng nếu ảnh không phải dạng bảng màu
    cls = new Uint8Array(N);
    const sx = im.w / W, sy = im.h / H, bp = im.bpp, rw = im.raw;
    for (let y = 0; y < H; y++) {
        const row = ((y * sy) | 0) * (im.stride + 1) + 1, out = y * W;
        for (let x = 0; x < W; x++) {
            const p = row + ((x * sx) | 0) * bp;
            if (im.pal) { cls[out + x] = lut[rw[p]]; continue; }
            if (bp === 4 && rw[p + 3] < 10) { cls[out + x] = CLS_NONE; continue; }
            const key = (rw[p] << 16) | (rw[p + 1] << 8) | rw[p + 2];
            let v = memo.get(key);
            if (v === undefined) { v = nearest(rw[p], rw[p + 1], rw[p + 2]); memo.set(key, v); }
            cls[out + x] = v;
        }
    }
    drop(im.raw); im = null;

    //  Hai lượt: lượt sau dọn nốt những ô trở thành đơn độc sau lượt trước.
    despeckle(W, H, 2);

    //  Lớp phủ mặt nước · bãi cát: đè lên SAU khi lọc đốm — sông suối chỉ rộng một
    //  ô, lọc đốm sẽ xoá sạch. Mỗi byte: 0 · 2 bãi cát · 16+q nước cao q/4 khối · 80+q đất
    //  nâng tới q/4 khối (xem tools/bake_cover.py).
    HYDRO.clear();
    im = await readPNG(takeBlock('dat-cover'));
    if (im.w !== W || im.h !== H || im.bpp !== 1) throw new Error('ảnh lớp phủ sai khuôn');
    for (let y = 0; y < H; y++) {
        const o = y * W, p = y * (im.stride + 1) + 1;
        for (let x = 0; x < W; x++) {
            const v = im.raw[p + x];
            if (!v || cls[o + x] === CLS_NONE) continue;
            if (v < 16) { cls[o + x] = LANDFORM_LEGEND.length - 1 + v; continue; }
            if (v < 80) cls[o + x] = CLS_WATER;
            HYDRO.set(o + x, v < 80 ? v - 16 : v - 80);
        }
    }
    drop(im.raw); im = null;

    //  Vụng Cầu Hôn: DEM cũ hơn khu lấn biển nên bờ lệch 3–5 ô. Ô nằm ngoài bờ thật trả về
    //  biển; phố trên dốc lên từng phần tư khối thay vì từng khối.
    for (const k in SUNSET_TOWN.land) for (let x = 588; x < SUNSET_TOWN.land[k]; x++) { cls[k * W + x] = CLS_NONE; elev[k * W + x] = Math.min(0, elev[k * W + x]); }
    for (const k in SUNSET_TOWN.top) SUNSET_TOWN.top[k].forEach((q, i) => { const o = k * W + SUNSET_TOWN.land[k] + i; if (cls[o] !== CLS_NONE) HYDRO.set(o, q); });

    //  Độ sâu: một byte mỗi ô, ảnh xám nên chỉ cần kênh đỏ.
    const BW = PQBATHY.w, BH = PQBATHY.h;
    im = await readPNG(takeBlock('dat-bathy'));
    bathy = new Uint8Array(BW * BH);
    for (let y = 0; y < BH; y++)
        for (let x = 0; x < BW; x++) bathy[y * BW + x] = im.raw[y * (im.stride + 1) + 1 + x * im.bpp];
    drop(im.raw); im = null;

    // Lan truyền độ sâu từ các ô biển sang các ô khuyết số liệu (bờ bắc Campuchia, góc tây bắc, rạn nông quanh đảo)
    // để phủ kín màu đáy biển, triệt tiêu hoàn toàn các đốm trắng thủng đáy
    for (let p = 0; p < 30; p++) {
        let hasZero = false;
        const nextBathy = new Uint8Array(bathy);
        for (let y = 0; y < BH; y++) {
            const r = y * BW;
            for (let x = 0; x < BW; x++) {
                if (bathy[r + x] > 0) continue;
                hasZero = true;
                let sum = 0, cnt = 0;
                for (let dy = -1; dy <= 1; dy++) {
                    const ny = y + dy;
                    if (ny < 0 || ny >= BH) continue;
                    const nr = ny * BW;
                    for (let dx = -1; dx <= 1; dx++) {
                        if (dx === 0 && dy === 0) continue;
                        const nx = x + dx;
                        if (nx < 0 || nx >= BW) continue;
                        const v = bathy[nr + nx];
                        if (v > 0) { sum += v; cnt++; }
                    }
                }
                if (cnt > 0) nextBathy[r + x] = Math.round(sum / cnt);
            }
        }
        bathy = nextBathy;
        if (!hasZero) break;
    }
}

//  Độ sâu nội suy song tuyến, toạ độ tính theo pixel DEM (lưới độ sâu thưa hơn 8 lần).
function depthAt(x, y) {
    const BW = PQBATHY.w, BH = PQBATHY.h;
    const u = Math.min(BW - 1, Math.max(0, x / 8 - 0.5));
    const v = Math.min(BH - 1, Math.max(0, y / 8 - 0.5));
    const x0 = Math.floor(u), y0 = Math.floor(v);
    const x1 = Math.min(BW - 1, x0 + 1), y1 = Math.min(BH - 1, y0 + 1);
    const fx = u - x0, fy = v - y0, r0 = y0 * BW, r1 = y1 * BW;
    //  Ô cạn (giá trị 0 = đất) không được kéo tụt mấy ô lân cận xuống nông giả —
    //  nội suy thẳng thì viền bờ bị bậc. Bỏ qua ô 0 khi trộn.
    //  Viết thẳng bốn phép cộng: một hàm con ở đây là một closure mới cho mỗi lần gọi.
    let s = 0, w = 0, d, k;
    d = bathy[r0 + x0]; if (d > 0) { k = (1 - fx) * (1 - fy); s += d * k; w += k; }
    d = bathy[r0 + x1]; if (d > 0) { k = fx * (1 - fy); s += d * k; w += k; }
    d = bathy[r1 + x0]; if (d > 0) { k = (1 - fx) * fy; s += d * k; w += k; }
    d = bathy[r1 + x1]; if (d > 0) { k = fx * fy; s += d * k; w += k; }
    return w > 0 ? s / w : 0;
}

/*  LỌC ĐỐM cho bản phân loại địa mạo.
    Trên đất bằng, cao độ DEM chỉ làm tròn tới mét là đủ khiến ô lật nhóm lung
    tung, ra một lớp "muối tiêu" rải khắp đồng bằng. Đây là nhiễu của khâu phân
    loại, không phải địa hình thật, nên lọc ở ngay bản đồ nhóm là đúng chỗ —
    lọc ở khâu tô màu thì chỉ giấu được chứ không bỏ được.

    Chỉ thay ô nào có TỐI ĐA MỘT hàng xóm cùng nhóm (trong 8 ô quanh nó). Ô nằm
    trên một đường mảnh — sống núi, khe suối rộng một ô — luôn có ít nhất hai
    hàng xóm cùng nhóm nối tiếp nên được giữ nguyên. Nếu dùng phép lấy đa số
    thông thường thì chính những đường mảnh ấy bị xoá sạch, mà chúng lại là nét
    đọc ra địa hình. */
function despeckle(W, H, passes) {
    const out = new Uint8Array(cls.length);
    const cnt = new Uint8Array(16);
    for (let p = 0; p < passes; p++) {
        //  Đọc từ `cls`, ghi sang `out`, xong mới chép ngược — không thì ô vừa sửa
        //  lại làm đầu vào cho ô kế bên và nhiễu bị kéo lem theo hướng quét.
        out.set(cls);
        for (let y = 1; y < H - 1; y++) {
            for (let x = 1; x < W - 1; x++) {
                const i = y * W + x, c = cls[i];
                if (c === CLS_NONE) continue;
                cnt.fill(0);
                let same = 0;
                for (let dy = -1; dy <= 1; dy++) {
                    const r = i + dy * W;
                    for (let dx = -1; dx <= 1; dx++) {
                        if (!dx && !dy) continue;
                        const v = cls[r + dx];
                        if (v === CLS_NONE) continue;
                        cnt[v]++;
                        if (v === c) same++;
                    }
                }
                if (same > 1) continue;             // còn nối với đồng loại → giữ
                let best = c, bestN = 0;
                for (let k = 0; k < LANDFORM_LEGEND.length; k++) if (cnt[k] > bestN) { bestN = cnt[k]; best = k; }
                out[i] = best;
            }
        }
        cls.set(out);
    }
    drop(out);
}

/*  Ô GẦN NHẤT, không phải cắt phần thập phân: cột khối của pixel k có tâm đúng
    tại toạ độ k và phủ [k − 0,5; k + 0,5]. Cắt (`x | 0`) thì nửa sau của mỗi ô
    đọc nhầm cao độ ô bên trái/trên — chân nét vẽ hở hoặc chìm một bậc ở sườn dốc. */
const eleAt = (x, y) => elev[Math.max(0, Math.min(PQDEM.h - 1, Math.round(y))) * PQDEM.w
    + Math.max(0, Math.min(PQDEM.w - 1, Math.round(x)))];

/*  Cao độ nội suy song tuyến — cần khi cạnh khối NHỎ HƠN một pixel DEM, tức lúc
    lưới khối mịn hơn chính dữ liệu gốc. Ở toạ độ nguyên, phép này trả về đúng
    giá trị pixel, nên khi cạnh khối ≥ 1 px thì kết quả không đổi chút nào so với
    cách đọc thẳng — không có bước lùi chất lượng nào cả. */
function eleLerp(x, y) {
    const W = PQDEM.w, H = PQDEM.h;
    const x0 = Math.min(W - 1, Math.max(0, Math.floor(x)));
    const y0 = Math.min(H - 1, Math.max(0, Math.floor(y)));
    const x1 = Math.min(W - 1, x0 + 1), y1 = Math.min(H - 1, y0 + 1);
    const fx = x - x0, fy = y - y0, r0 = y0 * W, r1 = y1 * W;
    return (elev[r0 + x0] * (1 - fx) + elev[r0 + x1] * fx) * (1 - fy)
        + (elev[r1 + x0] * (1 - fx) + elev[r1 + x1] * fx) * fy;
}

/*  Nhóm địa mạo thì KHÔNG nội suy: đây là dữ liệu phân loại, "nửa sườn dốc cộng
    nửa lòng trũng" không có nghĩa gì. Lấy ô gần nhất, nên ở lưới mịn gấp đôi màu
    sẽ đi theo mảng 2×2 khối. */
const clsAt = (x, y) => cls[Math.min(PQDEM.h - 1, Math.round(y)) * PQDEM.w
    + Math.min(PQDEM.w - 1, Math.round(x))];

function isLandAt(x, y) {
    if (y < 85) return false;
    if (x < 110 && y < 500) return false;
    if (clsAt(x, y) === CLS_NONE) return false;
    return eleLerp(x, y) >= -5;
}

/*  Cao độ mét → nóc cột, làm tròn về BỘI SỐ NGUYÊN của cạnh khối. Đây chính là
    thứ tạo ra dáng Minecraft: mọi nóc cột đều rơi đúng một mức lưới, nên sườn
    đồi hiện ra thành bậc thang vuông vức chứ không phải mặt dốc trơn.
    `floor = 1` để ô đất ngang mực nước vẫn còn đúng một khối, không tụt mất. */
const topOf = (m, cube, floor) =>
    Math.max(floor ? 1 : 0, Math.round(Math.max(0, m) * UNIT_PER_M / cube)) * cube;

/*  Nóc của MỘT cột theo chỉ số lưới khối, đúng y luật của `rowTops` khi dựng —
    dò tia dưới con trỏ phải thấy đúng hình khối đang vẽ. 0 = không có khối. */
function colTopCubes(jx, jz, stp) {
    const t = landTopCubes(jx, jz, stp);
    //  Mặt nước và bờ hồ đập: nóc riêng, lẻ tới phần tư khối — lòng sông trũng hơn bờ.
    return t && HYDRO.get(jz * stp * PQDEM.w + jx * stp) / PER_CUBE || t;
}
//  Nóc cột theo riêng cao độ DEM, như thể không có nước: mặt cầu của đường bộ qua sông.
function landTopCubes(jx, jz, stp) {
    const x = jx * stp, y = jz * stp;
    if (jx < 0 || jz < 0 || x >= PQDEM.w || y >= PQDEM.h) return 0;
    if (y < 85 || (x < 110 && y < 500)) return 0;    // mép bắc liếm sang bờ Campuchia
    if (clsAt(x, y) === CLS_NONE) return 0;
    const e = eleLerp(x, y);
    if (e < -5) return 0;
    return Math.max(1, Math.round(Math.max(0, e) * UNIT_PER_M / stp));
}


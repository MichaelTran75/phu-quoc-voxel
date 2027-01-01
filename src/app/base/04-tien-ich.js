/* ══════════════════════════════════════════════════════════════════════════
   2 · TIỆN ÍCH
   ══════════════════════════════════════════════════════════════════════════ */
const $ = (s, r = document) => r.querySelector(s);
const POW = Math.pow(2, PQDEM.z);
//  Độ phân giải Web Mercator đã tính sẵn cho ô 256 px, KHÔNG chia thêm cho 256.
const CELL_M = 156543.03392 * Math.cos(10.22 * Math.PI / 180) / POW;   // ≈ 37,6 m mỗi pixel DEM

/*  Phóng cao độ cố định 1,5×. Không còn thanh trượt: khi cao độ đã được LÀM TRÒN
    THEO TỪNG KHỐI thì hệ số phóng không còn là thứ chỉnh liên tục được nữa —
    kéo trượt chỉ làm số lớp khối nhảy bậc giật cục. Muốn núi cao thấp khác nhau
    thì đổi cạnh khối, đó mới là nút đúng. */
const EXAG = 1.5;
const M_PER_UNIT = CELL_M;                 // 1 đơn vị thế giới = 1 pixel DEM
const UNIT_PER_M = EXAG / M_PER_UNIT;      // mét cao độ → đơn vị thế giới

/*  MÀU HIỂN THỊ — tách hẳn khỏi màu trong LANDFORM_LEGEND.
    Màu gốc trong LANDFORM_LEGEND là bảng màu THẬT của ảnh phân loại địa mạo:
    khâu giải mã dò từng mục bảng màu về đúng những mã màu đó để suy ra nhóm.
    Sửa thẳng vào đó là phá luôn phép dò, cả hòn đảo phân loại sai.

    ── Vì sao đổi cách tô ────────────────────────────────────────────────────
    Trước đây mỗi nhóm địa mạo là MỘT màu cứng. Nhưng bản phân loại vốn lấm tấm:
    trên đất bằng, cao độ chỉ nhấp nhô vài mét là ô lật qua lại giữa "bằng phẳng",
    "sườn dốc", "lòng trũng"… Với màu cứng thì mỗi ô lật là một chấm đỏ hoặc xanh
    lơ nảy hẳn ra khỏi nền cỏ — chính là thứ nhiễu nhìn thấy trên ảnh.
    Nay màu NỀN đi liên tục theo CAO ĐỘ (dải `HYPSO`), còn nhóm địa mạo chỉ ĐÁNH
    SẮC lên nền đó với một cường độ riêng. Ô bị phân loại nhầm giờ chỉ lệch sắc
    một chút thay vì đổi hẳn màu, và hai nhóm chiếm 63,5% mặt đảo (bằng phẳng &
    sườn dốc) gần như không đánh sắc gì — đất bằng trở lại thành một mảng cỏ liền.

    ── Vì sao dải màu dịu đi ────────────────────────────────────────────────
    Bản trước, các mã màu này còn đi qua ánh xạ tông ACES và bị nhân với vân đá
    màu giấy #E2D6C0 — ra màu ô-liu sậm. Nay màu ghi thẳng ra màn hình (xem mục 5)
    nên dải gốc hiện ra đúng mã: xanh nõn chuối chói. Dải dưới đây chỉnh lại cho
    đúng mắt — xanh xô thơm ngả ô-liu — và vì ô màu chú giải cũng tra từ chính
    dải này, chú giải và mặt khối giờ khớp nhau. */
const HYPSO = [
    [0.00, '#ccd196'], [0.10, '#b3c17c'], [0.28, '#9aaf64'], [0.48, '#849e52'],
    [0.68, '#6e8c44'], [0.85, '#5c7a39'], [1.00, '#506d31']
];

/*  Đảo cao nhất 552 m nhưng PHẦN LỚN diện tích nằm dưới 100 m. Tra dải màu theo
    tỉ lệ thẳng thì gần hết đảo dồn vào một quãng ngắn ở đầu dải, ra một mảng
    xanh phẳng như nhau — đúng lỗi thấy ở lần thử đầu. Bẻ cong bằng luỹ thừa 0,45
    để vùng thấp trải rộng ra, phần đỉnh vốn ít diện tích thì nén lại.
    Bẻ cong NƯỚNG LUÔN VÀO bảng tra, không tính trong trình đổ bóng. */
const HYP_GAMMA = 0.45;
const rampAt = r => hypsoAt(Math.pow(r < 0 ? 0 : r > 1 ? 1 : r, HYP_GAMMA));

//  [màu đánh sắc, cường độ]. Cường độ 0 = thuần theo cao độ.
const LF_TINT = [
    ['#8a3a1c', 0.74],   // 0 Đỉnh
    ['#a85c30', 0.60],   // 1 Sống núi
    ['#bd8a55', 0.32],   // 2 Mũi đất
    ['#d6e3aa', 0.12],   // 3 Vai dốc
    ['#bce08c', 0.00],   // 4 Bằng phẳng — thuần cao độ, không đánh sắc
    ['#92bc68', 0.07],   // 5 Sườn dốc   — chỉ hơn một hơi
    ['#8fb6ac', 0.20],   // 6 Chân dốc
    ['#5f9ebd', 0.44],   // 7 Lòng trũng
    ['#3f7fa0', 0.62],   // 8 Thung lũng
    ['#295a75', 0.74],   // 9 Hố trũng
    //  Lớp phủ (COVER): tô gần hết, chỉ để cao độ lọt qua một chút cho còn thấy bậc.
    ['#4a9ccb', 0.96],   // 10 Mặt nước — đậm hơn mặt biển để sông đọc ra được khi nhìn cả đảo
    ['#f0e2b8', 0.92]    // 11 Bãi cát
];

const hex2rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
function hypsoAt(t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    let i = 0;
    while (i < HYPSO.length - 2 && t > HYPSO[i + 1][0]) i++;
    const [t0, c0] = HYPSO[i], [t1, c1] = HYPSO[i + 1];
    const f = t1 === t0 ? 0 : (t - t0) / (t1 - t0);
    const a = hex2rgb(c0), b = hex2rgb(c1);
    return [0, 1, 2].map(k => Math.round(a[k] + (b[k] - a[k]) * f));
}
const toHex = c => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
//  Ô màu trong bảng chú giải: lấy nền cao độ tầm trung rồi đánh sắc đúng như trên
//  mô hình. Nay mô hình ghi màu ra màn hình đúng như mã sRGB (không còn ACES chen
//  giữa) nên ô chú giải và mặt khối mới thật sự cùng một màu.
const legendSwatch = i => {
    const base = rampAt(0.15), [hex, s] = LF_TINT[i], t = hex2rgb(hex);
    return toHex([0, 1, 2].map(k => base[k] + (t[k] - base[k]) * s));
};
const nf = n => n.toLocaleString('vi-VN');

/*  Nhường một nhịp cho trình duyệt vẽ lớp phủ "đang dựng". Phải có ĐƯỜNG LÙI
    bằng setTimeout: tab nền và iframe nằm ngoài tầm nhìn thì requestAnimationFrame
    KHÔNG bao giờ chạy — chờ suông ở đó là mô hình không bao giờ dựng xong và cờ
    `busy` kẹt vĩnh viễn. Trong khung Wix cuộn chưa tới thì đó đúng là tình huống
    thường gặp. */
const yieldUI = () => new Promise(r => {
    let fired = false;
    const go = () => { if (!fired) { fired = true; r(); } };
    requestAnimationFrame(go);
    setTimeout(go, 60);
});

/*  Hạt giống ổn định theo chỉ số ô. Bản cũ dùng Math.random() cho từng voxel:
    2 triệu lần gọi mỗi lần dựng, và cùng một ô đổi màu sau mỗi lần bấm "Dựng lại". */
function hash01(i) {
    let h = Math.imul(i ^ 0x9e3779b9, 0x85ebca6b);
    h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16;
    return ((h >>> 8) & 0xffff) / 65536 * 0.999;
}

/*  BIÊN KHUNG DỮ LIỆU — suy ngược từ chỉ số ô Web Mercator của ảnh DEM. Khung
    chữ nhật của bản đồ chính là mép ảnh dữ liệu, nên số độ ghi trên khung là số
    đo thật chứ không phải khung trang trí kéo tay. */
const tile2lon = x => x / POW * 360 - 180;
const tile2lat = y => Math.atan(Math.sinh(Math.PI * (1 - 2 * y / POW))) * 180 / Math.PI;
const W_ = tile2lon(PQDEM.x0), E_ = tile2lon(PQDEM.x0 + PQDEM.w / 256);
const N_ = tile2lat(PQDEM.y0), S_ = tile2lat(PQDEM.y0 + PQDEM.h / 256);

//  Web Mercator → pixel của ảnh DEM. Gốc thế giới đặt ở tâm ảnh.
function lonLatToPx(lon, lat) {
    const r = lat * Math.PI / 180;
    return [
        ((lon + 180) / 360 * POW - PQDEM.x0) * 256,
        ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * POW - PQDEM.y0) * 256
    ];
}
//  …và ngược lại, cho dòng đọc số liệu dưới con trỏ và thẻ chi tiết.
const pxToLon = px => tile2lon(PQDEM.x0 + px / 256);
const pxToLat = py => tile2lat(PQDEM.y0 + py / 256);
const fmtDeg = (v, pos, neg, d) => Math.abs(v).toFixed(d).replace('.', ',') + '°' + (v >= 0 ? pos : neg);
const fmtLL = (lat, lon) => fmtDeg(lat, 'N', 'S', 4) + ' ' + fmtDeg(lon, 'E', 'W', 4);

function fail(msg) {
    const e = $('#err');
    e.textContent = msg;
    e.classList.add('on');
    $('#loading').classList.remove('on');
}


/*  TRẢ NGAY bộ nhớ của một mảng tạm lớn, không đợi bộ dọn rác. Mảng kiểu nằm
    ngoài heap JS; để tự dọn thì nó sống tới lượt dọn kế tiếp, và mức đỉnh ấy
    trình duyệt không trả lại hệ điều hành (đo: tiến trình trang 133 MB so với
    79 MB khi dọn sớm). `transfer(0)` tách vùng nhớ khỏi mảng và giải phóng tại
    chỗ; trình duyệt cũ không có thì thôi, vẫn chạy đúng. CHỈ gọi cho mảng không
    còn ai dùng. */
function drop(a) {
    try { if (a && a.buffer && a.buffer.transfer && a.byteLength) a.buffer.transfer(0); } catch (e) { }
}

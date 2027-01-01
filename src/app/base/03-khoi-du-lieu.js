/*  ĐÁY BIỂN — nướng 10/08/2026 từ NOAA NCEI, dịch vụ ảnh ArcGIS
    DEM_mosaics/DEM_global_mosaic. Xin theo EPSG:3857 với ĐÚNG biên ô Mercator
    của PQDEM nên lưới độ sâu khớp tuyệt đối với lưới cao độ đất — không phải
    chiếu lại, không lệch nửa ô.
    Vì sao không lấy từ chính ô Terrarium như phần đất: đã tải lại 32/32 ô và
    đo — biển ở vùng này trong Terrarium bằng ĐÚNG 0 (77,4% số ô), tức nguồn đó
    không mang số liệu độ sâu, chứ không phải khâu nướng cũ làm mất.
    Lưới 128×256, mỗi ô 8 pixel DEM ≈ 301 m. Một byte = ĐỘ SÂU tính bằng mét,
    0 = đất hoặc ngoài vùng số liệu. Sâu nhất đo được 87 m. */
const PQBATHY = { w: 128, h: 256, max: 87 };

//  Đọc văn bản của khối dữ liệu trơ rồi gỡ luôn nút khỏi DOM: sau lần đọc này
//  trong trang không còn bản sao nào của chuỗi base64 / GeoJSON thô.
function takeBlock(id) {
    const el = document.getElementById(id);
    if (!el) throw new Error('thiếu khối dữ liệu ' + id);
    const s = el.textContent;
    el.remove();
    return s;
}


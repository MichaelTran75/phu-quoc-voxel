    /* ══════════════════════════════════════════════════════════════════════
       1 · DỮ LIỆU NHÚNG — số liệu giữ nguyên, chỉ đổi CHỖ ĐỂ
       Ảnh cao độ, ảnh địa mạo, ảnh độ sâu và GeoJSON đường nay nằm trong các
       khối <script type="application/…"> phía trên. Trước đây ~670 KB ấy là
       chuỗi literal ngay trong mã, và gán `png = null` sau khi giải mã KHÔNG
       trả được bộ nhớ: V8 giữ nguyên văn mã nguồn của script chừng nào còn hàm
       nào của nó sống (để biên dịch lười), mà vòng vẽ thì sống suốt đời trang.
       Mã lại có chữ Việt nên cả khối nằm ở dạng 2 byte mỗi ký tự.
       ══════════════════════════════════════════════════════════════════════ */
    const PQDEM = { z: 12, x0: 3229, y0: 1927, w: 1024, h: 2048, floor: -80 };

const LANDFORM_LEGEND = [
                ['#8c4526', 'Đỉnh', '2,4%'], ['#b3703f', 'Sống núi', '4,5%'],
                ['#cb9a63', 'Mũi đất', '3,5%'], ['#d9bb8e', 'Vai dốc', '9,4%'],
                ['#e0dac6', 'Bằng phẳng', '30,1%'], ['#c9c3a6', 'Sườn dốc', '33,4%'],
                ['#a9c3ca', 'Chân dốc', '2,6%'], ['#7fa9bd', 'Lòng trũng', '10,1%'],
                ['#4f88a3', 'Thung lũng', '4,1%'], ['#35637a', 'Hố trũng', '0,1%']
            ];
/*  LỚP PHỦ đè lên địa mạo: mặt nước (sông, suối, hồ) và bãi cát, nướng từ
    OpenStreetMap thành ảnh `dat-cover` (tools/bake_cover.py — luật nướng và số
    liệu ở đó). Mang chỉ số nhóm nối tiếp sau 10 dạng địa mạo: 10, 11. Tỉ lệ là
    phần ô đất bị phủ; các ô này vốn thuộc một dạng địa mạo, nên cộng cả bảng sẽ
    quá 100 % khoảng 1,5 điểm. */
const COVER = [['Mặt nước', '1,1%'], ['Bãi cát', '0,5%']];
const clsName = c => c < LANDFORM_LEGEND.length ? LANDFORM_LEGEND[c][1] : (COVER[c - LANDFORM_LEGEND.length] || [''])[0];

const FERRY_ROUTES = {
                type: 'FeatureCollection',
                features: [
                    {
                        type: 'Feature',
                        properties: { name: 'Tuyến Hà Tiên — Bãi Vòng' },
                        geometry: {
                            type: 'LineString',
                            coordinates: [
                                [104.1390, 10.2800],
                                [104.1050, 10.2100],
                                [104.0535, 10.1500],
                                [104.03624, 10.14825]
                            ]
                        }
                    },
                    {
                        type: 'Feature',
                        properties: { name: 'Tuyến Rạch Giá — Bãi Vòng' },
                        geometry: {
                            type: 'LineString',
                            coordinates: [
                                [104.1390, 9.9800],
                                [104.0900, 10.0500],
                                [104.0500, 10.1300],
                                [104.03624, 10.14825]
                            ]
                        }
                    },
                    {
                        type: 'Feature',
                        properties: { name: 'Hải trình Du thuyền Quốc tế ➔ Cảng Dương Đông' },
                        geometry: {
                            type: 'LineString',
                            coordinates: [
                                [103.8500, 10.1200],
                                [103.9000, 10.1700],
                                [103.9550, 10.2185]
                            ]
                        }
                    },
                    {
                        type: 'Feature',
                        properties: { name: 'Tuyến Hà Tiên / Rạch Giá ➔ Cảng An Thới' },
                        geometry: {
                            type: 'LineString',
                            coordinates: [
                                [104.1390, 9.9200],
                                [104.0700, 9.9700],
                                [104.01480, 10.01258]
                            ]
                        }
                    }
                ]
            };


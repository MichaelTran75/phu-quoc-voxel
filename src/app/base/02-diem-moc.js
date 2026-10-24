const INFRA = [
                {
                    name: 'Hồ Dương Đông',
                    sub: 'Hồ nước ngọt chính của đảo · tổng dung tích >6,4 triệu m³ (hữu ích 5,9) · mặt hồ đo được 0,52 km²',
                    cat: 'lake', icon: '🌊', major: 1, src: 'osm', dir: 55, len: 96,
                    lon: 104.02766, lat: 10.25584, zoom: 13.6, pitch: 66, bearing: 110
                },
                {
                    name: 'Đập & trạm bơm nước thô Dương Đông',
                    sub: 'Đập chắn phía tây hồ · bơm nước thô về nhà máy nước Dương Đông',
                    cat: 'water', icon: '💧', major: 0, src: 'osm', dir: -40, len: 104,
                    lon: 104.02299, lat: 10.25036, zoom: 14.4, pitch: 68, bearing: 90
                },
                {
                    name: 'Nhà máy nước Dương Đông',
                    sub: 'Cấp nước sạch chính cho đảo · công suất nâng lên 27.000 m³/ngày (2025)',
                    cat: 'water', icon: '💧', major: 1, src: 'approx', dir: -95, len: 128,
                    lon: 103.98600, lat: 10.23400, zoom: 14.2, pitch: 68, bearing: 90
                },
                {
                    name: 'Nhà máy nước Dương Đông 2',
                    sub: 'Khởi công 25/03/2026 · 36.000 m³/ngày · ~450 tỷ đồng · phục vụ APEC 2027',
                    cat: 'water', icon: '💧', major: 0, src: 'plan', dir: 92, len: 150,
                    lon: 104.04200, lat: 10.24200, zoom: 13.8, pitch: 66, bearing: 110
                },
                {
                    name: 'Hồ Cửa Cạn',
                    sub: 'Quy hoạch 7,5 triệu m³ (10 triệu m³ tới 2030) · nhà máy nước 50.000 m³/ngày',
                    cat: 'lake', icon: '🌊', major: 0, src: 'plan', dir: -70, len: 120,
                    lon: 103.92317, lat: 10.28403, zoom: 13.6, pitch: 68, bearing: 85
                },
                {
                    name: 'Hồ Suối Lớn',
                    sub: 'Quy hoạch 160 ha · 4,1 triệu m³ · cấp 20.000 m³/ngày cho nam đảo',
                    cat: 'lake', icon: '🌊', major: 0, src: 'plan', dir: 120, len: 128,
                    lon: 104.01488, lat: 10.10700, zoom: 13.8, pitch: 68, bearing: 330
                },
                {
                    name: 'Nhà máy xử lý rác Đồng Cây Sao',
                    sub: 'Cơ sở TẠM đang chạy · xã Cửa Dương · 12.000 m² · Licogi 13 · vận hành 09/05/2024',
                    cat: 'waste', icon: '♻️', major: 1, src: 'approx', dir: -120, len: 132,
                    lon: 103.99500, lat: 10.24800, zoom: 14.2, pitch: 70, bearing: 250
                },
                {
                    name: 'Nhà máy xử lý rác Bãi Bổn',
                    sub: 'Hàm Ninh · 300 tấn/ngày · ~300 tỷ đồng · 10–14 ha · CHƯA vận hành',
                    cat: 'waste', icon: '♻️', major: 0, src: 'approx', dir: 62, len: 122,
                    lon: 104.07000, lat: 10.30500, zoom: 13.8, pitch: 70, bearing: 240
                },
                {
                    name: 'Sân bay Quốc tế Phú Quốc',
                    sub: 'Đường băng 10/28 đo được 2.998 m · đường băng thứ 2 (10R/28L) 3.638 m đang xây cho APEC 2027',
                    cat: 'airport', icon: '✈️', major: 1, src: 'osm', dir: -108, len: 138,
                    lon: 103.99357, lat: 10.16833, zoom: 13.4, pitch: 62, bearing: 105
                },
                {
                    name: 'Cảng An Thới',
                    sub: 'Cảng biển & bến phà phía nam đảo',
                    cat: 'port', icon: '⚓', major: 0, src: 'osm', dir: -128, len: 116,
                    lon: 104.01480, lat: 10.01258, zoom: 14.0, pitch: 68, bearing: 340
                },
                {
                    name: 'Cáp treo Hòn Thơm',
                    sub: 'Ga An Thới → ga Hòn Thơm · chiều dài tuyến đo từ OSM: 7.841 m',
                    cat: 'cable', icon: '🚡', major: 1, src: 'osm', dir: 100, len: 124,
                    lon: 104.01379, lat: 9.98296, zoom: 12.9, pitch: 76, bearing: 352
                },
                {
                    name: 'Cảng Bãi Vòng',
                    sub: 'Đầu mối phà & tàu cao tốc của đảo · phà Thạnh Thới (Hà Tiên, Rạch Giá) · Superdong · Phú Quốc Express',
                    //  GỘP từ hai mục cũ. Trước có thêm "Bến phà Thạnh Thới (Bãi Vòng)" đặt ở
                    //  104,05180/10,14150 — quét DEM thấy cao độ 0 m và KHÔNG có đất liền trong
                    //  bán kính 300 m, tức nằm giữa biển, lệch ~1,4 km về phía đông. Mục đó lại
                    //  đánh `src:'osm'` trong khi OSM không có đối tượng nào ở đó.
                    //  Đã tra: cả hai tuyến Hà Tiên và Rạch Giá của Thạnh Thới đều cập CẢNG BÃI
                    //  VÒNG, không có chuyến nào ở Đá Chồng. Vậy Thạnh Thới là HÃNG khai thác,
                    //  không phải một bến riêng — để hai ghim cách nhau 200 m cho cùng một cảng
                    //  là sai dữ liệu, nên gộp làm một và ghi tên hãng vào mô tả.
                    //  Node ferry_terminal của OSM (104,03874/10,14575) nằm ở ĐẦU CẦU CẢNG, tức
                    //  ngoài mặt nước — quét DEM quanh đó thấy đất liền gần nhất còn cách 389 m.
                    //  Trên mô hình 3D thì chấm neo sẽ chìm dưới mặt biển và trông như đặt sai.
                    //  Nên lùi vào chân cầu cảng trên bờ; sai lệch ~0,4 km, ghi rõ là gần đúng.
                    cat: 'port', icon: '⚓', major: 0, src: 'approx', dir: 74, len: 108,
                    lon: 104.03624, lat: 10.14825, zoom: 14.2, pitch: 68, bearing: 280
                },
                {
                    name: 'Cảng Hành khách Quốc tế Dương Đông',
                    sub: 'Cảng hành khách du lịch quốc tế · đón siêu du thuyền 5 sao',
                    cat: 'port', icon: '🚢', major: 1, src: 'osm', dir: -110, len: 120,
                    lon: 103.94969, lat: 10.22352, zoom: 14.0, pitch: 68, bearing: 100
                },
                {
                    name: 'Cảng cá Dương Đông',
                    sub: 'Cảng cá & bến tàu đánh bắt hải sản cửa sông Dương Đông',
                    cat: 'port', icon: '⚓', major: 0, src: 'osm', dir: -80, len: 110,
                    lon: 103.96004, lat: 10.21916, zoom: 14.2, pitch: 68, bearing: 90
                },
                {
                    name: 'Cảng cá Hàm Ninh',
                    sub: 'Bến cảng cá lâu đời & làng nghề thủy hải sản phía đông đảo',
                    cat: 'port', icon: '⚓', major: 0, src: 'approx', dir: 80, len: 110,
                    lon: 104.05260, lat: 10.18172, zoom: 14.0, pitch: 68, bearing: 280
                }
            ];

            /*  ── APEC 2027 & DU LỊCH ──────────────────────────────────────────────────
                Toàn bộ nhóm này `grp:'tour'` nên rơi vào bảng thứ ba, không lẫn với hạ tầng.
                Toạ độ du lịch đều lấy từ OSM (theme_park / zoo / attraction / viewpoint /
                museum / bridge) nên `src:'osm'`.
                Riêng APEC: KHÔNG có trong OSM (khu lấn biển đang thi công, đường bờ trong OSM
                còn là bờ cũ). Vị trí đặt theo mô tả hành chính — Bãi Đất Đỏ, phường An Thới,
                bờ TÂY bán đảo, phía nam Cầu Hôn — nên đánh `approx`, đừng đọc như toạ độ đo. */
            INFRA.push(
                {
                    name: 'Trung tâm hội nghị APEC 2027',
                    sub: 'Khu lấn biển Bãi Đất Đỏ, An Thới · >16 ha · 21.860 tỷ đồng · khởi công 6/2025 · gồm trung tâm hội nghị–triển lãm, nhà hát đa năng, công viên APEC',
                    cat: 'apec', icon: '🏛️', major: 1, src: 'approx', grp: 'tour', dir: -100, len: 130,
                    lon: 104.00800, lat: 10.01850, zoom: 14.0, pitch: 0, bearing: 0
                },
                {
                    name: 'VinWonders Phú Quốc',
                    sub: 'Công viên chủ đề lớn nhất đảo · Bãi Dài',
                    cat: 'tour', icon: '🎡', major: 1, src: 'osm', grp: 'tour', dir: -90, len: 120,
                    lon: 103.85449, lat: 10.33800, zoom: 14.2, pitch: 0, bearing: 0
                },
                {
                    name: 'Vinpearl Safari',
                    sub: 'Vườn thú bán hoang dã · Gành Dầu',
                    cat: 'tour', icon: '🦁', major: 0, src: 'osm', grp: 'tour', dir: -80, len: 118,
                    lon: 103.89582, lat: 10.33987, zoom: 14.2, pitch: 0, bearing: 0
                },
                {
                    name: 'Grand World Phú Quốc',
                    sub: 'Khu vui chơi – mua sắm không ngủ · Bãi Dài',
                    cat: 'tour', icon: '🎡', major: 0, src: 'osm', grp: 'tour', dir: 100, len: 122,
                    lon: 103.85872, lat: 10.32543, zoom: 14.4, pitch: 0, bearing: 0
                },
                {
                    name: 'Sun World Hòn Thơm',
                    sub: 'Công viên trên đảo nam · có Aquatopia',
                    cat: 'tour', icon: '🎡', major: 1, src: 'osm', grp: 'tour', dir: 95, len: 118,
                    lon: 104.01697, lat: 9.95674, zoom: 14.2, pitch: 0, bearing: 0
                },
                {
                    name: 'Cầu Hôn',
                    sub: 'Cầu biểu tượng Sunset Town · hai nhịp không chạm nhau',
                    cat: 'tour', icon: '🌉', major: 1, src: 'osm', grp: 'tour', dir: -110, len: 126,
                    lon: 104.00403, lat: 10.02833, zoom: 15.0, pitch: 0, bearing: 0
                },
                {
                    name: 'Di tích Nhà tù Phú Quốc',
                    sub: 'Di tích lịch sử quốc gia đặc biệt · An Thới',
                    cat: 'tour', icon: '🏛️', major: 0, src: 'osm', grp: 'tour', dir: 88, len: 116,
                    lon: 104.01879, lat: 10.04379, zoom: 14.8, pitch: 0, bearing: 0
                },
                {
                    name: 'Vườn quốc gia Phú Quốc',
                    sub: 'Khu dự trữ sinh quyển thế giới · chiếm hơn nửa diện tích đảo',
                    cat: 'park', icon: '🌳', major: 1, src: 'osm', grp: 'tour', dir: -95, len: 128,
                    lon: 103.95561, lat: 10.32848, zoom: 12.6, pitch: 0, bearing: 0
                },
                {
                    name: 'Khu du lịch Suối Tranh',
                    sub: 'Thác suối giữa rừng nguyên sinh',
                    cat: 'tour', icon: '💦', major: 0, src: 'osm', grp: 'tour', dir: -85, len: 114,
                    lon: 104.01272, lat: 10.17669, zoom: 14.8, pitch: 0, bearing: 0
                },
                {
                    name: 'Tiên Sơn Đỉnh',
                    sub: 'Điểm ngắm toàn cảnh đông đảo',
                    cat: 'tour', icon: '⛰️', major: 0, src: 'osm', grp: 'tour', dir: 92, len: 112,
                    lon: 104.02561, lat: 10.18170, zoom: 14.6, pitch: 0, bearing: 0
                },
                {
                    name: 'Bảo tàng Cội Nguồn',
                    sub: 'Bảo tàng tư nhân về lịch sử – văn hoá đảo',
                    cat: 'tour', icon: '🏛️', major: 0, src: 'osm', grp: 'tour', dir: -78, len: 110,
                    lon: 103.96734, lat: 10.19285, zoom: 15.0, pitch: 0, bearing: 0
                },
                {
                    name: 'Dinh Cậu',
                    sub: 'Miếu trên ghềnh đá cửa biển Dương Đông · xây kiên cố năm 1937, trùng tu 1997 · 29 bậc đá · kề hải đăng Dương Đông (chớp nhóm 3, chu kỳ 9 giây, tầm 10 hải lý)',
                    cat: 'tour', icon: '🛕', major: 1, src: 'osm', grp: 'tour', dir: -100, len: 132,
                    lon: 103.95641, lat: 10.21722, zoom: 15.2, pitch: 0, bearing: 0
                },
                {
                    name: 'Thiền viện Trúc Lâm Hộ Quốc',
                    sub: 'Chùa lớn nhất đảo · khởi công 2011, khánh thành cuối 2012 · khuôn viên gần 12 ha trong quần thể 110 ha · tựa núi hướng biển: tượng Quan Âm cao hơn 30 m, tam quan mái cong chồng tầng, 70 bậc đá lên chánh điện',
                    cat: 'tour', icon: '☸️', major: 1, src: 'osm', grp: 'tour', dir: 80, len: 124,
                    lon: 104.02852, lat: 10.11071, zoom: 15.0, pitch: 0, bearing: 0
                },
                {
                    name: 'Chợ đêm Dinh Cậu',
                    sub: 'Hơn 100 gian hàng hải sản, ăn uống, quà lưu niệm · họp khoảng 17:00–23:00',
                    cat: 'tour', icon: '🏮', major: 0, src: 'osm', grp: 'tour', dir: 60, len: 104,
                    lon: 103.96058, lat: 10.21630, zoom: 15.4, pitch: 0, bearing: 0
                },
                {
                    name: 'Nhà thùng nước mắm Khải Hoàn',
                    sub: 'Ủ chượp cá cơm trong thùng gỗ ít nhất 12 tháng · nước mắm Phú Quốc là sản phẩm đầu tiên của Việt Nam được EU bảo hộ tên gọi xuất xứ (PDO, 10/2012)',
                    cat: 'tour', icon: '🐟', major: 0, src: 'osm', grp: 'tour', dir: 70, len: 118,
                    lon: 103.97150, lat: 10.21995, zoom: 15.2, pitch: 0, bearing: 0
                },
                {
                    name: 'Vườn tiêu Ngọc Hà',
                    sub: 'Vườn tiêu leo trụ mở cho khách tham quan · ven Dương Đông',
                    cat: 'tour', icon: '🌿', major: 0, src: 'osm', grp: 'tour', dir: 90, len: 110,
                    lon: 103.98348, lat: 10.21133, zoom: 15.2, pitch: 0, bearing: 0
                },
                {
                    name: 'Sân golf Vinpearl Phú Quốc',
                    sub: '27 hố · thiết kế IMG Worldwide · mở cửa 2014 · cạnh VinWonders, Bãi Dài · bố cục hố trên bản đồ là phỏng dựng trong đúng đường biên sân',
                    cat: 'tour', icon: '⛳', major: 0, src: 'osm', grp: 'tour', dir: -60, len: 120,
                    lon: 103.85074, lat: 10.34907, zoom: 13.8, pitch: 0, bearing: 0

                }
            );


const SHIELDS = [
                { "r": "Nguyễn Trung Trực", "c": "primary", "p": [103.97924, 10.22865] },
                { "r": "ĐH.81", "c": "secondary", "p": [103.98439, 10.179] },
                { "r": "ĐH.82", "c": "secondary", "p": [104.03233, 10.17619] },
                { "r": "ĐH.83", "c": "secondary", "p": [104.02743, 10.15947] },
                { "r": "ĐT.46", "c": "primary", "p": [104.008, 10.13504] },
                { "r": "ĐT.973", "c": "primary", "p": [104.00413, 10.38106] },
                { "r": "ĐT.973", "c": "primary", "p": [103.99146, 10.23007] },
                { "r": "ĐT.973", "c": "primary", "p": [104.01746, 10.04241] },
                { "r": "ĐT.974", "c": "secondary", "p": [103.87919, 10.35449] },
                { "r": "ĐT.975", "c": "secondary", "p": [103.97873, 10.15567] },
                { "r": "ĐT.975", "c": "secondary", "p": [104.00594, 10.05107] },
                { "r": "ĐT.975B", "c": "secondary", "p": [103.90966, 10.30896] },
                { "r": "ĐT.975C", "c": "secondary", "p": [104.07172, 10.33431] },
                { "r": "ĐT.975C", "c": "secondary", "p": [104.05716, 10.20932] },
                { "r": "Đường 30 Tháng 4", "c": "primary", "p": [103.97068, 10.21694] }
            ];


const INFRA = [
                {
                    name: 'Hồ Dương Đông',
                    sub: 'Hồ nước ngọt chính của đảo · tổng dung tích >6,4 triệu m³ (hữu ích 5,9) · mặt hồ đo được 0,52 km²',
                    cat: 'lake', icon: '🌊', major: 1, src: 'osm', dir: 55, len: 96,
                    lon: 104.02766, lat: 10.25584, zoom: 13.6, pitch: 66, bearing: 110
                },
                {
                    name: 'Đập & trạm bơm nước thô Dương Đông',
                    sub: 'Đập đất chắn đầu nam hồ, dài khoảng 530 m · bơm nước thô về nhà máy nước Dương Đông',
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
                    sub: 'Nhà ga T1 · đường băng 2 dài 3.300 m khai thác từ 29/10/2026 · đường băng 1 đang nâng cấp lên 3.500 m, dự kiến xong 5/2027',
                    cat: 'airport', icon: '✈️', major: 1, always: 1, src: 'osm', dir: -108, len: 138,
                    lon: 103.99790, lat: 10.16330, zoom: 13.4, pitch: 62, bearing: 105
                },
                {
                    name: 'Cảng An Thới (Cảng Mặt Trời)',
                    sub: 'Từ 1/11/2026 mang tên thương mại Cảng Mặt Trời Phú Quốc · tàu tới 3.000 tấn · đi Hòn Thơm và các đảo phía nam',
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
                Riêng APEC: tên công trình chưa có trong OSM. Vị trí đặt theo ba dấu mốc khớp nhau —
                khu đất "construction" (way 1492265156), ga cuối Đảo Ngọc của tuyến LRT (103.99443,
                10.04587) và ảnh công trường chụp từ trên cao — nên vẫn đánh `approx`. Bản trước đặt
                ở 104.008, 10.0185 (phía nam Cầu Hôn) là SAI. */
            INFRA.push(
                {
                    name: 'Trung tâm hội nghị APEC 2027',
                    sub: 'Khu lấn biển phía bắc Thị trấn Hoàng Hôn · trung tâm hội nghị 153.130 m² sàn, nhà hát hơn 4.000 chỗ, quảng trường có đài phun nước · xong 79,3%, dự kiến hoàn thành 30/6/2027 · vẽ theo phối cảnh',
                    cat: 'apec', icon: '🏛️', major: 1, src: 'approx', grp: 'tour', dir: -100, len: 130,
                    lon: 103.99750, lat: 10.04430, zoom: 14.0, pitch: 0, bearing: 0
                },
                {
                    name: 'Đại lộ khách sạn APEC',
                    sub: 'Khu đô thị Bãi Đất Đỏ 88,4 ha, đang xây · cụm 15 tòa khách sạn, gần 6.500 phòng, có SO/, Conrad, W: vẽ hai tòa cạnh trung tâm hội nghị, 13 tòa ở đây · theo phối cảnh, vị trí từng tòa gần đúng',
                    cat: 'apec', icon: '🏨', major: 1, src: 'approx', grp: 'tour', dir: 60, len: 130,
                    lon: 104.00306, lat: 10.04148, zoom: 14.4, pitch: 0, bearing: 0
                },
                {
                    name: 'Đại lộ APEC',
                    sub: 'Dài 2,81 km, rộng 68 m, nối ĐT.46 với ĐT.975 và khu hội nghị · xong 62,8% cuối tháng 11/2026 · hướng tuyến ước chừng theo ảnh công trường, nét đứt là đoạn chưa rõ vị trí',
                    cat: 'apec', icon: '🛣️', major: 0, src: 'approx', grp: 'tour', dir: 20, len: 120,
                    lon: 104.00389, lat: 10.04383, zoom: 14.4, pitch: 0, bearing: 0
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
                    lon: 103.89118, lat: 10.33752, zoom: 14.2, pitch: 0, bearing: 0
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
                    sub: 'Marco Casamonti thiết kế, khánh thành 22/12/2023 · dài chừng 800 m · hai nhánh thép dừng cách nhau 30 cm, vừa một cái chạm môi · dải cầu thấp phía vụng để chụp ảnh · đê đá hình cung với nhà hàng Mr. Bridge và Mrs. Bridge',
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

                },
                {
                    name: 'Chùa Sùng Hưng',
                    sub: 'Sùng Hưng Cổ Tự · một trong những chùa cổ nhất đảo, hình thành cuối thế kỷ XIX khi gộp hai chùa nhỏ Hưng Nhân và Sùng Nghĩa · trùng tu 1924, đại trùng tu 1960 · cổng tam quan hai tầng mái, tượng Quan Âm giữa sân',
                    cat: 'tour', icon: '🛕', major: 0, src: 'osm', grp: 'tour', dir: 115, len: 132,
                    lon: 103.95987, lat: 10.21454, zoom: 15.4, pitch: 0, bearing: 0
                },
                {
                    name: 'Thánh thất Cao Đài Dương Đông',
                    sub: 'Thánh thất thuộc Hội Thánh Cao Đài Tòa Thánh Tây Ninh · mặt tiền hai tháp, cửa Nữ bên trái, cửa Nam bên phải',
                    cat: 'tour', icon: '🛕', major: 0, src: 'osm', grp: 'tour', dir: -55, len: 150,
                    lon: 103.95997, lat: 10.21746, zoom: 15.4, pitch: 0, bearing: 0
                },
                {
                    name: 'Đền thờ Nguyễn Trung Trực',
                    sub: 'Mũi Gành Dầu, bắc đảo · xây năm 1993, nhìn ra biển · bố cục chữ tam: chánh điện giữa, đông lang và tây lang hai bên · di tích cấp tỉnh từ 8/8/2011',
                    cat: 'tour', icon: '🛕', major: 0, src: 'osm', grp: 'tour', dir: -70, len: 112,
                    lon: 103.84297, lat: 10.37325, zoom: 15.2, pitch: 0, bearing: 0
                },
                {
                    name: 'Thị trấn Hoàng Hôn',
                    sub: 'Sunset Town, An Thới · phố Địa Trung Hải quanh vụng nước gốc Cầu Hôn · tháp đồng hồ thân gạch đỏ · sân khấu tròn giữa vụng diễn show "Nụ hôn của biển" 21:00 hằng tối trừ thứ Ba, kết bằng pháo hoa',
                    cat: 'tour', icon: '🕰️', major: 1, src: 'osm', grp: 'tour', dir: 35, len: 150,
                    lon: 104.00746, lat: 10.02919, zoom: 15.2, pitch: 0, bearing: 0
                },
                {
                    name: 'JW Marriott Phú Quốc Emerald Bay',
                    sub: 'Khu nghỉ dưỡng trên Bãi Khem · Bill Bensley thiết kế theo chủ đề trường đại học Lamarck giả tưởng thế kỷ XIX · mái Mansard kiểu Pháp, bể bơi hình vỏ sò · mở cửa năm 2017',
                    cat: 'tour', icon: '🏨', major: 0, src: 'osm', grp: 'tour', dir: 75, len: 120,
                    lon: 104.02817, lat: 10.03348, zoom: 15.0, pitch: 0, bearing: 0
                },
                {
                    name: 'Cung điện Hải Vương',
                    sub: 'Thủy cung hình rùa trong VinWonders, kỷ lục thủy cung hình rùa lớn nhất (2022) · bể chính có tấm kính khoảng 200 m² · ký hiệu dời khoảng 350 m về đông nam cho khỏi đè vành đu quay và khu nghỉ dưỡng',
                    cat: 'tour', icon: '🐢', major: 1, src: 'approx', grp: 'tour', dir: 95, len: 128,
                    lon: 103.85571, lat: 10.33424, zoom: 15.2, pitch: 0, bearing: 0
                },
                {
                    name: 'Corona Casino',
                    sub: 'Ký hiệu dạt về tây khoảng 170 m · mở cửa 19/01/2019 · casino đầu tiên ở Việt Nam cho người Việt vào chơi · Paul Steelman thiết kế · sảnh vòm kính giữa hai cánh sừng trắng',
                    cat: 'tour', icon: '🎰', major: 0, src: 'approx', grp: 'tour', dir: -110, len: 120,
                    lon: 103.85379, lat: 10.33011, zoom: 15.2, pitch: 0, bearing: 0
                },
                {
                    name: 'InterContinental Phú Quốc Long Beach',
                    sub: 'Khu nghỉ dưỡng trên Bãi Trường · Sky Tower có quán INK 360 ở tầng 19 · hai cánh mái cỏ toả ra biển quanh hồ bơi',
                    cat: 'tour', icon: '🏨', major: 0, src: 'osm', grp: 'tour', dir: 70, len: 130,
                    lon: 103.98329, lat: 10.11240, zoom: 15.0, pitch: 0, bearing: 0
                },
                {
                    name: 'Nhà thờ An Thới',
                    sub: 'Mái trắng hình cánh buồm vút lên một đỉnh thánh giá · mặt bằng vuông xoay chéo cỡ 43×48 m',
                    cat: 'tour', icon: '⛪', major: 0, src: 'osm', grp: 'tour', dir: 50, len: 112,
                    lon: 104.01386, lat: 10.01951, zoom: 15.4, pitch: 0, bearing: 0
                },
                {
                    name: 'Nhà thờ Dương Đông',
                    sub: 'Giáo xứ thuộc giáo phận Long Xuyên · kiểu gô-tích, hai tháp chuông, tường xám xanh viền trắng',
                    cat: 'tour', icon: '⛪', major: 0, src: 'osm', grp: 'tour', dir: -60, len: 120,
                    lon: 103.95742, lat: 10.23043, zoom: 15.4, pitch: 0, bearing: 0
                },
                {
                    name: 'Đài tưởng niệm đồi Sim',
                    sub: 'Tưởng nhớ khoảng 4.000 tù binh mất tại Nhà tù Phú Quốc · hai ngọn sóng hai bên, khối nhọn giữa khoét rỗng hình người',
                    cat: 'tour', icon: '🕯️', major: 0, src: 'osm', grp: 'tour', dir: -110, len: 118,
                    lon: 104.01694, lat: 10.04226, zoom: 15.4, pitch: 0, bearing: 0
                },
                {
                    name: 'Đền thờ Liệt sĩ Phú Quốc',
                    sub: 'Khởi công 2/12/2021, hoàn thành sau khoảng 5 tháng · đền chính một tầng, khoảng 1.121 m², ba lớp mái · nghĩa trang liệt sĩ xếp vòng cung phía trước',
                    cat: 'tour', icon: '🏯', major: 0, src: 'osm', grp: 'tour', dir: 40, len: 126,
                    lon: 103.97102, lat: 10.23213, zoom: 15.4, pitch: 0, bearing: 0
                },
                {
                    name: 'Trạm biến áp 110 kV Phú Quốc',
                    sub: '2×63 MVA từ năm 2018 · nhận điện lưới quốc gia qua cáp ngầm xuyên biển Hà Tiên – Phú Quốc dài khoảng 56 km, đóng điện 02/2014',
                    cat: 'power', icon: '⚡', major: 0, src: 'osm', dir: 95, len: 120,
                    lon: 104.00048, lat: 10.21335, zoom: 15.0, pitch: 0, bearing: 0
                },
                {
                    name: 'Trạm biến áp 110 kV Nam Phú Quốc',
                    sub: '2×63 MVA · cấp điện cho An Thới và nam đảo',
                    cat: 'power', icon: '⚡', major: 0, src: 'osm', dir: 80, len: 120,
                    lon: 104.01863, lat: 10.05923, zoom: 15.0, pitch: 0, bearing: 0
                },
                {
                    name: 'Nhà ga T2',
                    sub: '387.790 m² · mái dáng phượng hoàng, CPG Consultants thiết kế · xong 84% (11/2026), dự kiến khai thác 5/2027',
                    cat: 'airport', icon: '🛫', major: 0, src: 'plan', dir: 70, len: 134,
                    lon: 104.00344, lat: 10.16205, zoom: 14.6, pitch: 0, bearing: 0
                },
                {
                    name: 'Nhà ga VIP',
                    sub: 'Mái dáng chim biển sải cánh, Marco Casamonti thiết kế · đang hoàn thiện để đón khách APEC 2027 · vị trí gần đúng',
                    cat: 'airport', icon: '🛬', major: 0, src: 'approx', dir: -80, len: 116,
                    lon: 103.98027, lat: 10.16571, zoom: 14.6, pitch: 0, bearing: 0
                },
                {
                    name: 'Tàu điện LRT Phú Quốc',
                    sub: 'Đang xây, dự kiến xong quý II/2027 · gần 18 km, sáu ga: Tây Bắc (sân bay) · Hà Nội · Huế · Tây Nguyên · Sài Gòn · Đảo Ngọc (APEC) · tuyến chép từ OSM, vị trí ga Hà Nội là ước chừng; hai đoạn hầm vẽ thành cầu cạn cho liền tuyến',
                    cat: 'cable', icon: '🚆', major: 1, always: 1, stops: 1, src: 'plan', dir: 85, len: 120,
                    lon: 104.00638, lat: 10.07184, zoom: 14.0, pitch: 0, bearing: 0
                },
                {
                    name: 'Quảng trường Hồ Chí Minh',
                    sub: 'Trung tâm Dương Đông · tượng đài Bác Hồ trước phù điêu đá dáng núi',
                    cat: 'tour', icon: '🏛️', major: 0, src: 'osm', grp: 'tour', dir: -75, len: 132,
                    lon: 103.97713, lat: 10.22874, zoom: 15.4, pitch: 0, bearing: 0
                },
                {
                    name: 'Đền thờ vua Gia Long',
                    sub: 'Hàm Ninh · nền đá cao, thang rồng vàng, hai tầng mái cong',
                    cat: 'tour', icon: '🏯', major: 0, src: 'osm', grp: 'tour', dir: 70, len: 116,
                    lon: 104.02869, lat: 10.06622, zoom: 15.4, pitch: 0, bearing: 0
                },
                {
                    name: 'Chợ Dương Đông',
                    sub: 'Nhà lồng ba tầng, 43×44 m · chợ lớn nhất đảo, sạp dù quanh chân',
                    cat: 'tour', icon: '🧺', major: 0, src: 'osm', grp: 'tour', dir: 60, len: 144,
                    lon: 103.9598, lat: 10.22054, zoom: 15.6, pitch: 0, bearing: 0
                },
                {
                    name: 'Tháp Mắt Đại Bàng',
                    sub: 'Hòn Thơm · cabin vòng kính quay và trượt quanh trụ, ngắm toàn cảnh quần đảo',
                    cat: 'tour', icon: '🗼', major: 0, src: 'osm', grp: 'tour', dir: 95, len: 112,
                    lon: 104.01604, lat: 9.95386, zoom: 15.0, pitch: 0, bearing: 0
                },
                {
                    name: 'Bệnh viện Mặt Trời',
                    sub: 'Sun Group International Hospital · 21.600 m² · An Thới',
                    cat: 'health', icon: '🏥', major: 0, src: 'osm', dir: 75, len: 118,
                    lon: 104.0067, lat: 10.0388, zoom: 15.0, pitch: 0, bearing: 0
                },
                {
                    name: 'Dinh Bà Thủy Long Thánh Mẫu',
                    sub: '44 Võ Thị Sáu, Dương Đông · thờ Thủy Long Thánh Mẫu · chính điện hai tầng mái, rồng chầu trên nóc',
                    cat: 'tour', icon: '🏯', major: 0, src: 'osm', grp: 'tour', dir: 75, len: 118,
                    lon: 103.95740, lat: 10.21667, zoom: 15.0, pitch: 0, bearing: 0
                },
                {
                    name: 'Đình thần Dương Đông',
                    sub: 'Đình làng của khu phố cũ Dương Đông · vẽ phỏng theo kiểu đình Nam Bộ',
                    cat: 'tour', icon: '🏯', major: 0, src: 'osm', grp: 'tour', dir: 75, len: 118,
                    lon: 103.96130, lat: 10.21435, zoom: 15.0, pitch: 0, bearing: 0
                },
                {
                    name: 'Chùa Sùng Đức',
                    sub: 'An Thới · cổng lầu ba tầng mái, chánh điện mái đỏ có hai lầu trên nóc',
                    cat: 'tour', icon: '🛕', major: 0, src: 'osm', grp: 'tour', dir: 75, len: 118,
                    lon: 104.01054, lat: 10.01477, zoom: 15.0, pitch: 0, bearing: 0
                },
                {
                    name: 'Bảo tàng Gấu Teddy',
                    sub: 'Grand World · khối bầu dục ốp vàng đồng, gấu trắng khổng lồ bên hông',
                    cat: 'tour', icon: '🧸', major: 0, src: 'osm', grp: 'tour', dir: 75, len: 118,
                    lon: 103.86237, lat: 10.32559, zoom: 15.0, pitch: 0, bearing: 0
                },
                {
                    name: 'Sân khấu Tinh hoa Việt Nam',
                    sub: 'Grand World · sân khấu thực cảnh ngoài trời 11.200 m² · vẽ phỏng theo',
                    cat: 'tour', icon: '🎭', major: 0, src: 'osm', grp: 'tour', dir: 75, len: 118,
                    lon: 103.86352, lat: 10.32805, zoom: 15.0, pitch: 0, bearing: 0
                },
                {
                    name: 'Hòn Móng Tay',
                    sub: 'Quần đảo An Thới · bãi cát trắng, rặng dừa · một chặng của tour 4 đảo',
                    cat: 'tour', icon: '🏝️', major: 0, src: 'osm', grp: 'tour', dir: 75, len: 118,
                    lon: 104.02200, lat: 9.91750, zoom: 15.0, pitch: 0, bearing: 0
                },
                {
                    name: 'Hòn Mây Rút Ngoài',
                    sub: 'Quần đảo An Thới · bãi đón khách, vùng lặn san hô',
                    cat: 'tour', icon: '🏝️', major: 0, src: 'approx', grp: 'tour', dir: 75, len: 118,
                    lon: 103.99350, lat: 9.91050, zoom: 15.0, pitch: 0, bearing: 0
                },
                {
                    name: 'Hòn Gầm Ghì',
                    sub: 'Quần đảo An Thới · vùng san hô lặn ống thở',
                    cat: 'tour', icon: '🏝️', major: 0, src: 'osm', grp: 'tour', dir: 75, len: 118,
                    lon: 104.01313, lat: 9.91155, zoom: 15.0, pitch: 0, bearing: 0
                },
                {
                    name: 'Bãi Sao',
                    sub: 'Bờ đông nam · bãi cát trắng, bungalow mái lá',
                    cat: 'tour', icon: '🏖️', major: 0, src: 'osm', grp: 'tour', dir: 75, len: 118,
                    lon: 104.03650, lat: 10.05600, zoom: 15.0, pitch: 0, bearing: 0
                },
                {
                    name: 'Bãi Trường',
                    sub: 'Long Beach · bãi biển dài nhất đảo, ngắm hoàng hôn',
                    cat: 'tour', icon: '🏖️', major: 0, src: 'approx', grp: 'tour', dir: 75, len: 118,
                    lon: 103.97370, lat: 10.13802, zoom: 15.0, pitch: 0, bearing: 0
                },
                {
                    name: 'Làng chài Rạch Vẹm',
                    sub: 'Bờ bắc · nhà bè trên cọc, bãi sao biển',
                    cat: 'tour', icon: '⭐', major: 0, src: 'approx', grp: 'tour', dir: 75, len: 118,
                    lon: 103.94166, lat: 10.38602, zoom: 15.0, pitch: 0, bearing: 0
                },
                {
                    name: 'Làng chài Hàm Ninh',
                    sub: 'Bờ đông · làng chài cổ, cầu tàu, hải sản',
                    cat: 'tour', icon: '🛶', major: 0, src: 'approx', grp: 'tour', dir: 75, len: 118,
                    lon: 104.05260, lat: 10.18172, zoom: 15.0, pitch: 0, bearing: 0
                },
                {
                    name: 'Làng chài Cửa Cạn',
                    sub: 'Cửa sông Cửa Cạn · bờ tây',
                    cat: 'tour', icon: '🛶', major: 0, src: 'approx', grp: 'tour', dir: 75, len: 118,
                    lon: 103.92205, lat: 10.27799, zoom: 15.0, pitch: 0, bearing: 0
                },
                {
                    name: 'Hải đăng An Thới',
                    sub: 'Mũi nam đảo, cạnh cảng An Thới',
                    cat: 'port', icon: '🗼', major: 0, src: 'osm', dir: 75, len: 118,
                    lon: 104.01204, lat: 10.01184, zoom: 15.0, pitch: 0, bearing: 0
                },
                {
                    name: 'Hải đăng Hòn Dăm',
                    sub: 'Hòn Dăm Trong, phía đông nam An Thới',
                    cat: 'port', icon: '🗼', major: 0, src: 'osm', dir: 75, len: 118,
                    lon: 104.03356, lat: 10.00137, zoom: 15.0, pitch: 0, bearing: 0
                },
                {
                    name: 'Phế tích nhà thờ Kiến Văn',
                    sub: 'Bắc khu di tích Nhà tù Phú Quốc · chỉ còn cột xi măng, phần móng và vài mảnh tường · nền 32×11 m theo OSM, cột vẽ phỏng theo',
                    cat: 'tour', icon: '⛪', major: 0, src: 'osm', grp: 'tour', dir: 75, len: 118,
                    lon: 104.01822, lat: 10.04899, zoom: 15.0, pitch: 0, bearing: 0
                },
                {
                    name: 'Suối Đá Bàn',
                    sub: 'Phía đông hồ Dương Đông · đá phiến lớn phẳng như mặt bàn, nước tràn qua từng bậc thấp',
                    cat: 'tour', icon: '💧', major: 0, src: 'osm', grp: 'tour', dir: 75, len: 118,
                    lon: 104.03180, lat: 10.24460, zoom: 15.0, pitch: 0, bearing: 0
                },
                {
                    name: 'Bãi Khem',
                    sub: 'Bờ đông nam · vịnh cát trắng hình cung, JW Marriott ở nửa phía nam',
                    cat: 'tour', icon: '🏖️', major: 0, src: 'osm', grp: 'tour', dir: 75, len: 118,
                    lon: 104.03160, lat: 10.03800, zoom: 15.0, pitch: 0, bearing: 0
                },
                {
                    name: 'Bãi Rạch Tràm',
                    sub: 'Bắc đảo · bãi cát hoang sơ, làng chài, rừng tràm phía sau',
                    cat: 'tour', icon: '🏖️', major: 0, src: 'osm', grp: 'tour', dir: 75, len: 118,
                    lon: 103.97180, lat: 10.42850, zoom: 15.0, pitch: 0, bearing: 0
                },
                {
                    name: 'Bãi Ông Lang',
                    sub: 'Bờ tây, giữa Dương Đông và Cửa Cạn · vũng cát nhỏ xen gành đá, nơi lặn ống thở',
                    cat: 'tour', icon: '🏖️', major: 0, src: 'osm', grp: 'tour', dir: 75, len: 118,
                    lon: 103.93643, lat: 10.25755, zoom: 15.0, pitch: 0, bearing: 0
                },
                {
                    name: 'Núi Chúa',
                    sub: 'Đỉnh cao nhất đảo · 565 m theo OSM · trong lõi Vườn quốc gia',
                    cat: 'tour', icon: '⛰️', major: 0, src: 'osm', grp: 'tour', dir: 75, len: 118,
                    lon: 104.03881, lat: 10.37771, zoom: 15.0, pitch: 0, bearing: 0
                },
                {
                    name: 'Cảng Đá Chồng',
                    sub: 'Bãi Thơm · bến phà chở xe đi Hà Tiên, có xóm bè cạnh bến · nên hỏi hãng phà còn chuyến cập bến này không',
                    cat: 'port', icon: '⚓', major: 0, src: 'osm', dir: 75, len: 118,
                    lon: 104.08099, lat: 10.35645, zoom: 15.0, pitch: 0, bearing: 0
                },
                {
                    name: 'Trung tâm hành chính đặc khu Phú Quốc',
                    sub: 'Khởi công 6/11/2026 · 9 tầng, hơn 36.700 m² sàn · dự kiến xong trước 2/9/2027 · vẽ theo phối cảnh, vị trí ước chừng trong khu trung tâm Dương Đông',
                    cat: 'gov', icon: '🏢', major: 1, src: 'approx', dir: 75, len: 118,
                    lon: 103.96497, lat: 10.21681, zoom: 15.0, pitch: 0, bearing: 0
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


# Phú Quốc — Voxel & Map Data 3D

Bản đồ địa hình Phú Quốc dựng bằng khối voxel, viết thành một file HTML tự chứa để nhúng vào Wix. Dùng three.js r171 WebGPURenderer, tự chuyển sang WebGL2 khi trình duyệt không có WebGPU.

- **Địa hình:** mỗi khối rộng một điểm ảnh của dữ liệu cao độ (≈ 37,6 m). Màu lấy theo độ cao và lớp phủ mặt đất. Ánh sáng và bóng góc khối được tính sẵn.
- **Lớp dữ liệu:** đường, phà, hạ tầng, du lịch, giao thông và các công trình vẽ bằng nét.
- **Điều khiển:** kéo để xoay, lăn chuột để phóng to vào đúng chỗ con trỏ; có nút về khung toàn đảo và nút nghiêng.

## Sửa mã

Mã nguồn nằm trong `src/`. `index.html` và bản `../Phu Quoc — Voxel & Map Data 3D.html` là tệp **dựng ra** — không sửa tay (build.py từ chối ghi đè bản trên máy nếu nó đã bị sửa tay, trừ khi chạy `--force`).

```bash
python3 build.py           # dựng index.html + bản trên máy
python3 build.py --check   # dựng + kiểm tra cú pháp JS bằng node
```

| Muốn sửa | Tệp |
|---|---|
| Một công trình line-art | `src/app/landmarks/<lớp>/<tên>.js` |
| Dựng công trình nào, ở lớp nào | `src/app/landmarks/danh-sach.js` |
| Ghim, thẻ thông tin | `src/app/base/02-diem-moc.js` |
| Bộ nét dùng chung (hộp, mái cong, tháp đèn, đặt cạnh đường…) | `src/app/lineart/` |
| Giao diện, kiểu chữ | `src/page.html`, `src/css/app.css` |
| Ảnh cao độ, địa mạo, độ sâu, GeoJSON đường | `src/data/` |
| Sông, hồ, bãi cát (lớp phủ từ OSM) | `src/data/osm/cover.json`, rồi `python3 tools/bake_cover.py` ra `src/data/cover.png` |
| Khung cận cảnh khi bấm ghim | đo tự động lúc dựng (`spot` trong `landmarks/danh-sach.js`), bay bằng `flyClose` trong `ui/01-may-quay.js` |

Thêm một công trình: tạo tệp trong `src/app/landmarks/…`, ghi tên tệp vào `src/app/manifest.txt` (trước `landmarks/danh-sach.js`), gọi hàm của nó trong `danh-sach.js`, thêm ghim vào `base/02-diem-moc.js`, rồi `python3 build.py`.

Các tệp từ `scene/00-khoi-dong.js` tới `scene/99-chay.js` là thân của một hàm `build()` duy nhất, dùng chung biến của hàm đó — chúng là mảnh văn bản được ghép lại, không phải mô-đun độc lập.

Đường, sông hồ, bãi biển và vị trí công trình lấy từ OpenStreetMap (© OpenStreetMap contributors, ODbL).

## Ghi chú Safari

three r171 đọc texture lọc "Nearest" bằng `textureLoad` ở chỉ số `floor(u·size)`. Khi u = 1, chỉ số này vượt ra ngoài ảnh; Safari trả về màu đen nên hiện vạch đen dọc ranh khối. File kẹp toạ độ vân đá lùi vào nửa texel để tránh lỗi này. three đã sửa từ r183 ([PR #32826](https://github.com/mrdoob/three.js/pull/32826)).

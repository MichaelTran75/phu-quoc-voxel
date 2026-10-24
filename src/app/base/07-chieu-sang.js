/* ══════════════════════════════════════════════════════════════════════════
   4 bis · CHIẾU SÁNG NƯỚNG SẴN THEO TỪNG CỘT
   Thay hẳn bản đồ bóng thời gian thực, vì:
   1) Nó gần như vô hình: nắng cũ chiếu từ đông nam, cao 62°, bóng dài chưa tới
      12 đơn vị; nhìn thẳng xuống thì mọi mặt nóc nhận đúng một lượng sáng như
      nhau, địa hình đọc ra chỉ nhờ màu cao độ.
   2) Nó tốn: tấm 2048² mang cả ảnh màu lẫn ảnh độ sâu (32 MB bộ nhớ hình), thêm
      một lượt vẽ lại toàn bộ khối và một phép lọc PCF cho từng điểm ảnh.
   3) Nó dựng sai: lần dựng đầu (autoUpdate = false nên cũng là lần duy nhất) để
      lại một vệt tối thẳng dài ~10 km chéo qua đảo, phía trên Dương Đông.
   Địa hình và mặt trời đều đứng yên, nên ánh sáng chỉ cần tính MỘT LẦN rồi nhét
   vào 4 byte mỗi cột:
     · tô bóng theo độ dốc (kiểu Horn) — nắng từ TÂY BẮC, cao 40°, đúng quy ước
       bản đồ in: nắng rọi từ góc trên-trái màn hình thì mắt đọc núi ra núi; nắng
       đông nam như bản cũ dễ gây ảo giác lồi lõm đảo ngược;
     · bóng đổ thật: dò ngược hướng nắng xem có sườn nào che, biên bóng làm mềm;
     · địa hình cục bộ: cao hơn mặt bằng quanh nó thì sáng thêm, khe trũng tối đi;
     · bóng góc khối kiểu Minecraft ở 4 góc mặt nóc — bậc thang hiện rõ khi phóng.
   ══════════════════════════════════════════════════════════════════════════ */
const SUN_AZ = 315, SUN_ALT = 40;
const SUN = (() => {
    const az = SUN_AZ * Math.PI / 180, al = SUN_ALT * Math.PI / 180;
    //  +x đông, +z nam → hướng TỚI mặt trời.
    return [Math.sin(az) * Math.cos(al), Math.sin(al), -Math.cos(az) * Math.cos(al)];
})();
const TAN_SUN = Math.tan(SUN_ALT * Math.PI / 180);
const SHADE = {
    amb: 0.62, sun: 0.38,          // mặt nóc phẳng, trống trải, đủ nắng = 1,00
    hsZ: 2.2,                      // nhấn độ dốc khi tô bóng (ngoài hệ số phóng 1,5)
    soft: 0.12,                    // nửa bề rộng biên bóng, theo tan góc
    relK: 0.045, relLo: 0.80, relHi: 1.12,
    ao: 0.09,                      // mỗi bậc bóng góc khối bớt 9%
    sideAmb: 0.64, sideSun: 0.56,  // mặt bên
    capMax: 1.5, relMax: 1.5,      // thang mã hoá vào byte
    tol: 3                         // gộp đoạn khi độ sáng lệch ≤ 3/255 (~1,8%)
};

function makeLighting(nx, nz, stp) {
    const W = PQDEM.w, H = PQDEM.h, SQ2 = Math.SQRT2;
    //  Cao độ thế giới (đã phóng 1,5×) tại ô lưới, kẹp trong khung; biển = 0.
    const eW = (jx, jz) => {
        if (jx < 0) jx = 0; else if (jx >= nx) jx = nx - 1;
        if (jz < 0) jz = 0; else if (jz >= nz) jz = nz - 1;
        const v = elev[Math.min(H - 1, (jz * stp) | 0) * W + Math.min(W - 1, (jx * stp) | 0)];
        return v > 0 ? v * UNIT_PER_M : 0;
    };

    /*  Mặt bằng xung quanh: trung bình khối 8×8 ô rồi nhoè hai lượt 3×3 — tầm ảnh
        hưởng ~16 ô ≈ 600 m. Lưới thô 128×256 số thực = 128 KB, thay vì nhoè cả
        lưới 2 triệu ô. */
    const F = 8, mx = Math.ceil(nx / F), mz = Math.ceil(nz / F);
    let mean = new Float32Array(mx * mz), tmp = new Float32Array(mx * mz), eMax = 0;
    for (let bz = 0; bz < mz; bz++) for (let bx = 0; bx < mx; bx++) {
        let s = 0, n = 0;
        for (let z = bz * F, z1 = Math.min(nz, z + F); z < z1; z++)
            for (let x = bx * F, x1 = Math.min(nx, x + F); x < x1; x++) {
                const e = eW(x, z); s += e; n++;
                if (e > eMax) eMax = e;
            }
        mean[bz * mx + bx] = s / n;
    }
    for (let pass = 0; pass < 2; pass++) {
        for (let z = 0; z < mz; z++) for (let x = 0; x < mx; x++) {
            let s = 0, n = 0;
            for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
                const xx = x + dx, zz = z + dz;
                if (xx < 0 || zz < 0 || xx >= mx || zz >= mz) continue;
                s += mean[zz * mx + xx]; n++;
            }
            tmp[z * mx + x] = s / n;
        }
        const t = mean; mean = tmp; tmp = t;
    }
    tmp = null;
    const meanAt = (jx, jz) => {
        let u = (jx + 0.5) / F - 0.5, v = (jz + 0.5) / F - 0.5;
        u = u < 0 ? 0 : u > mx - 1 ? mx - 1 : u;
        v = v < 0 ? 0 : v > mz - 1 ? mz - 1 : v;
        const x0 = u | 0, z0 = v | 0, x1 = Math.min(mx - 1, x0 + 1), z1 = Math.min(mz - 1, z0 + 1);
        const fx = u - x0, fz = v - z0;
        return (mean[z0 * mx + x0] * (1 - fx) + mean[z0 * mx + x1] * fx) * (1 - fz)
            + (mean[z1 * mx + x0] * (1 - fx) + mean[z1 * mx + x1] * fx) * fz;
    };

    const { amb, sun, hsZ, soft, relK, relLo, relHi, capMax, relMax } = SHADE;
    const R = 2, span = 8 * R * stp, ds = SQ2 * stp;
    //  Ghi vào out[0..2]: độ sáng mặt nóc, phần nắng, hệ số địa hình — đã mã hoá byte.
    return function light(jx, jz, out) {
        const e0 = eW(jx, jz);
        //  Độ dốc theo Horn trên khoảng cách 2 ô: mượt hơn sai phân 1 ô, đỡ vân
        //  sọc do cao độ DEM chỉ làm tròn tới mét.
        const a = eW(jx - R, jz - R), b = eW(jx, jz - R), c = eW(jx + R, jz - R);
        const d = eW(jx - R, jz), f = eW(jx + R, jz);
        const g = eW(jx - R, jz + R), h = eW(jx, jz + R), i = eW(jx + R, jz + R);
        const sx = ((c + 2 * f + i) - (a + 2 * d + g)) / span * hsZ;
        const sz = ((g + 2 * h + i) - (a + 2 * b + c)) / span * hsZ;
        let hs = (SUN[1] - sx * SUN[0] - sz * SUN[2]) / Math.sqrt(1 + sx * sx + sz * sz) / SUN[1];
        if (hs < 0) hs = 0;                  // mặt phẳng = 1

        //  Bóng đổ: đi NGƯỢC hướng nắng (tây bắc = lùi chéo một ô mỗi bước), tìm
        //  góc chân trời cao nhất. Dừng khi khoảng cách đã đủ để không còn đỉnh
        //  nào trên đảo che nổi.
        let tmax = -1;
        const reach = Math.min(jx, jz, Math.ceil((eMax - e0) / ((TAN_SUN - soft) * ds)));
        for (let k = 1; k <= reach; k++) {
            const t = (eW(jx - k, jz - k) - e0) / (k * ds);
            if (t > tmax) tmax = t;
        }
        let vis = (TAN_SUN + soft - tmax) / (2 * soft);
        vis = vis <= 0 ? 0 : vis >= 1 ? 1 : vis * vis * (3 - 2 * vis);

        let rel = 1 + relK * (e0 - meanAt(jx, jz));
        rel = rel < relLo ? relLo : rel > relHi ? relHi : rel;

        out[0] = Math.min(255, Math.round(rel * (amb + sun * hs * vis) / capMax * 255));
        out[1] = Math.round(vis * 255);
        out[2] = Math.round(rel / relMax * 255);
    };
}

//  Bóng góc khối kiểu Minecraft: hai cạnh kề cùng cao hơn → tối nhất (0); còn
//  lại trừ dần theo số khối cao hơn quanh góc (2 cạnh + 1 chéo).
const aoLevel = (t, s1, s2, c) => (s1 > t && s2 > t) ? 0 : 3 - ((s1 > t) + (s2 > t) + (c > t));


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
    /*  Cao độ MÉT — số nguyên — tại ô lưới, kẹp trong khung; biển = 0. Đổi sang
        đơn vị thế giới (× UNIT_PER_M) ở nơi dùng chứ không ở đây: hàm trả số thực
        thì V8 phải đóng hộp một số cho MỖI lần gọi khi chưa nội tuyến — đo được
        54 MB rác lúc dựng, đủ làm vùng nhớ trẻ phình ra rồi không co lại. */
    const eM = (jx, jz) => {
        if (jx < 0) jx = 0; else if (jx >= nx) jx = nx - 1;
        if (jz < 0) jz = 0; else if (jz >= nz) jz = nz - 1;
        const v = elev[Math.min(H - 1, (jz * stp) | 0) * W + Math.min(W - 1, (jx * stp) | 0)];
        return v > 0 ? v : 0;
    };

    /*  Mặt bằng xung quanh: trung bình khối 8×8 ô rồi nhoè hai lượt 3×3 — tầm ảnh
        hưởng ~16 ô ≈ 600 m. Lưới thô 128×256 số thực = 128 KB, thay vì nhoè cả
        lưới 2 triệu ô. */
    const F = 8, mx = Math.ceil(nx / F), mz = Math.ceil(nz / F);
    let mean = new Float32Array(mx * mz), tmp = new Float32Array(mx * mz), eMaxM = 0;
    for (let bz = 0; bz < mz; bz++) for (let bx = 0; bx < mx; bx++) {
        let s = 0, n = 0;
        for (let z = bz * F, z1 = Math.min(nz, z + F); z < z1; z++)
            for (let x = bx * F, x1 = Math.min(nx, x + F); x < x1; x++) {
                const e = eM(x, z); s += e; n++;
                if (e > eMaxM) eMaxM = e;
            }
        mean[bz * mx + bx] = s / n * UNIT_PER_M;
    }
    const eMax = eMaxM * UNIT_PER_M, U = UNIT_PER_M;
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
    const { amb, sun, hsZ, soft, relK, relLo, relHi, capMax, relMax } = SHADE;
    const R = 2, span = 8 * R * stp, ds = SQ2 * stp;
    //  Ghi vào out[0..2]: độ sáng mặt nóc, phần nắng, hệ số địa hình — đã mã hoá byte.
    return function light(jx, jz, out) {
        const e0m = eM(jx, jz), e0 = e0m * U;
        //  Độ dốc theo Horn trên khoảng cách 2 ô: mượt hơn sai phân 1 ô, đỡ vân
        //  sọc do cao độ DEM chỉ làm tròn tới mét.
        const a = eM(jx - R, jz - R), b = eM(jx, jz - R), c = eM(jx + R, jz - R);
        const d = eM(jx - R, jz), f = eM(jx + R, jz);
        const g = eM(jx - R, jz + R), h = eM(jx, jz + R), i = eM(jx + R, jz + R);
        const sx = ((c + 2 * f + i) - (a + 2 * d + g)) * U / span * hsZ;
        const sz = ((g + 2 * h + i) - (a + 2 * b + c)) * U / span * hsZ;
        let hs = (SUN[1] - sx * SUN[0] - sz * SUN[2]) / Math.sqrt(1 + sx * sx + sz * sz) / SUN[1];
        if (hs < 0) hs = 0;                  // mặt phẳng = 1

        //  Bóng đổ: đi NGƯỢC hướng nắng (tây bắc = lùi chéo một ô mỗi bước), tìm
        //  góc chân trời cao nhất. Dừng khi khoảng cách đã đủ để không còn đỉnh
        //  nào trên đảo che nổi.
        let tmax = -1;
        const reach = Math.min(jx, jz, Math.ceil((eMax - e0) / ((TAN_SUN - soft) * ds)));
        for (let k = 1; k <= reach; k++) {
            const t = (eM(jx - k, jz - k) - e0m) * U / (k * ds);
            if (t > tmax) tmax = t;
        }
        let vis = (TAN_SUN + soft - tmax) / (2 * soft);
        vis = vis <= 0 ? 0 : vis >= 1 ? 1 : vis * vis * (3 - 2 * vis);

        //  Mặt bằng xung quanh: nội suy song tuyến lưới thô, viết thẳng tại chỗ.
        let mu = (jx + 0.5) / F - 0.5, mv = (jz + 0.5) / F - 0.5;
        mu = mu < 0 ? 0 : mu > mx - 1 ? mx - 1 : mu;
        mv = mv < 0 ? 0 : mv > mz - 1 ? mz - 1 : mv;
        const x0 = mu | 0, z0 = mv | 0, x1 = Math.min(mx - 1, x0 + 1), z1 = Math.min(mz - 1, z0 + 1);
        const fx = mu - x0, fz = mv - z0;
        const around = (mean[z0 * mx + x0] * (1 - fx) + mean[z0 * mx + x1] * fx) * (1 - fz)
            + (mean[z1 * mx + x0] * (1 - fx) + mean[z1 * mx + x1] * fx) * fz;
        let rel = 1 + relK * (e0 - around);
        rel = rel < relLo ? relLo : rel > relHi ? relHi : rel;

        out[0] = Math.min(255, Math.round(rel * (amb + sun * hs * vis) / capMax * 255));
        out[1] = Math.round(vis * 255);
        out[2] = Math.round(rel / relMax * 255);
    };
}

//  Bóng góc khối kiểu Minecraft: hai cạnh kề cùng cao hơn → tối nhất (0); còn
//  lại trừ dần theo số khối cao hơn quanh góc (2 cạnh + 1 chéo).
const aoLevel = (t, s1, s2, c) => (s1 > t && s2 > t) ? 0 : 3 - ((s1 > t) + (s2 > t) + (c > t));


// Giải dữ liệu lưới nướng sẵn (dạng nén: xem tools/nuong.py), ghi thẳng ra khuôn của card đồ hoạ.
// Không cấp phát: trang tự nới bộ nhớ rồi truyền địa chỉ vào. tools/nuong.py biên dịch ra giai-luoi.wasm.
#![no_std]
#[panic_handler] fn p(_: &core::panic::PanicInfo) -> ! { loop {} }

const GOC: i32 = 1 << 20;

// Số 24 bit tách ba mặt phẳng byte, mã zigzag.
#[inline(always)] unsafe fn num(b: *const u8, o: usize, n: usize) -> i32 {
    let z = *b.add(o) as u32 | (*b.add(o + n) as u32) << 8 | (*b.add(o + 2 * n) as u32) << 16;
    ((z >> 1) as i32) ^ -((z & 1) as i32)
}
// Ba toạ độ 21 bit vào bốn số 16 bit: ba số thấp, số thứ tư giữ ba nhóm 5 bit cao.
#[inline(always)] unsafe fn goi(o: *mut u16, v: [i32; 3]) {
    let (x, y, z) = (v[0] + GOC, v[1] + GOC, v[2] + GOC);
    *o = x as u16; *o.add(1) = y as u16; *o.add(2) = z as u16;
    *o.add(3) = (x >> 16 | (y >> 16) << 5 | (z >> 16) << 10) as u16;
}

// Mảng thường: w mặt phẳng byte, hiệu liên tiếp.
#[no_mangle] pub unsafe extern "C" fn mang(b: *const u8, n: usize, w: usize, o: *mut u8) {
    for k in 0..w { let mut a = 0u8; for i in 0..n { a = a.wrapping_add(*b.add(k * n + i)); *o.add(i * w + k) = a; } }
}

// Nét: đầu nét tính từ cuối nét trước, cuối nét từ đầu nét.
#[no_mangle] pub unsafe extern "C" fn net(b: *const u8, n: usize, p: *mut u16, c: *mut u8) {
    let mut a = [0i32; 3];
    for i in 0..n { for e in 0..2 {
        for k in 0..3 { a[k] += num(b, (e * 9 + k * 3) * n + i, n); }
        goi(p.add(i * 8 + e * 4), a);
    } }
    mang(b.add(18 * n), n, 4, c);
}

// Mặt: c = 0 nếu không có màu; t là vùng nháp 13 byte mỗi đỉnh (toạ độ nguyên 12, thứ tự trong mặt 1).
#[no_mangle] pub unsafe extern "C" fn mat(b: *const u8, nv: usize, ni: usize, p: *mut u16, c: *mut u8, ix: *mut u32, t: *mut u8) {
    let g = t as *mut i32;
    let s = t.add(12 * nv);
    for i in 0..nv { *s.add(i) = 0; }
    let mut v = 0i32;
    for i in 0..ni { v += num(b, i, ni); *ix.add(i) = v as u32; }
    let mut i = 0;
    while i < ni {
        let (x, y, z) = (*ix.add(i), *ix.add(i + 1), *ix.add(i + 2));
        *s.add(x as usize) |= 1;
        if z == x + 3 && y + 1 == z { *s.add(z as usize) |= 2; }
        i += 3;
    }
    let mut cnt = [0usize; 4];
    let mut q = 0usize;
    for i in 0..nv {
        let f = *s.add(i);
        q = if f & 1 == 1 { 0 } else if q < 3 { q + 1 } else { 3 };
        cnt[q] += 1;
        *s.add(i) = (f & 2) << 1 | q as u8;
    }
    let mut off = [0, cnt[0], cnt[0] + cnt[1], cnt[0] + cnt[1] + cnt[2]];
    let (pp, cc) = (3 * ni, 3 * ni + 9 * nv);
    let mut al = 0u8;
    for i in 0..nv {
        let f = *s.add(i);
        let j = off[(f & 3) as usize];
        off[(f & 3) as usize] += 1;
        let four = f & 4 != 0;
        let mut r = [0i32; 3];
        for k in 0..3 {
            let w = i * 3 + k;
            let a = if i > 0 { *g.add(w - 3) } else { 0 };
            r[k] = (if four { a + *g.add(w - 9) - *g.add(w - 6) } else { a }) + num(b, pp + k * 3 * nv + j, nv);
            *g.add(w) = r[k];
        }
        goi(p.add(i * 4), r);
        if c.is_null() { continue; }
        let w = i * 4;
        let pg = if i > 0 { *c.add(w - 3) as i32 } else { 0 };
        let mut e = pg;
        if four { e = (pg + *c.add(w - 11) as i32 - *c.add(w - 7) as i32).clamp(0, 255); }
        let gg = (e as u8).wrapping_add(*b.add(cc + j));
        *c.add(w + 1) = gg;
        for k in 0..2 {                          // đỏ, lam đi theo tỉ lệ của lục
            let q = w + k * 2;
            let a = if i > 0 { *c.add(q - 4) as i32 } else { 0 };
            let e = if pg != 0 { ((a * gg as i32 + (pg >> 1)) / pg).min(255) } else { a };
            *c.add(q) = (e as u8).wrapping_add(*b.add(cc + (k + 1) * nv + j));
        }
        al = al.wrapping_add(*b.add(cc + 3 * nv + j));
        *c.add(w + 3) = al;
    }
}

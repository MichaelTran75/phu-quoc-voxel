/*  ẢNH BÌA. Bản đồ chạy tốn vài trăm MB, kể cả khi nằm dưới chỗ người xem chưa cuộn tới. Nên lúc
    đầu trang chỉ có một tấm ảnh: chưa nạp three.js, chưa xin dữ liệu, chưa mở card đồ hoạ.
    MO xong khi khung lộ ra ít nhất 1/4 trong 0,4 giây (cuộn lướt qua thì thôi), hoặc có người bấm.
    Khuất lâu thì nghi() (nghi.js) chụp khung đang xem, cất góc nhìn vào history.state rồi tải lại
    trang: về đúng trạng thái này, RAM được trả hết. */
const BIA = $('#bia'), LUU = history.state && history.state.phuQuoc || null;
if (LUU && LUU.anh) { $('img', BIA).src = LUU.anh; BIA.classList.add('chup'); }
const MO = new Promise(go => {
    let t = 0, seen = false;
    const start = () => {
        clearTimeout(t); io.disconnect();
        document.removeEventListener('visibilitychange', plan);
        if (LUU) history.replaceState(null, '');
        BIA.classList.add('nap');
        $('#loadTxt').textContent = 'Đang mở bản đồ…';
        $('#loading').classList.add('on');
        if (window.NGmo) NGmo();
        go();
    };
    const plan = () => { clearTimeout(t); if (seen && !document.hidden) t = setTimeout(start, 400); };
    const io = new IntersectionObserver(es => { seen = es[es.length - 1].intersectionRatio >= 0.25; plan(); }, { threshold: [0, 0.25] });
    io.observe(BIA);
    document.addEventListener('visibilitychange', plan);
    BIA.addEventListener('click', start, { once: true });
});
//  Bản đồ đã vẽ xong (kể cả nét mịn của nơi đang xem, đợi tối đa 2 giây): bỏ ảnh, hiện bảng nút.
async function bocBia(ready) {
    for (let i = 0; i < 40 && (i < 3 || !ready()); i++) await new Promise(r => setTimeout(r, 50));
    document.body.classList.remove('cho');
    BIA.classList.add('mo');
    setTimeout(() => BIA.remove(), 450);
}

const _V = 'https://esm.sh/three@0.171.0';
MO.then(() => Promise.all([

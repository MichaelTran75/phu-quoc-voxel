/* ══════════════════════════════════════════════════════════════════════════
   5 · KHỞI ĐỘNG
   ══════════════════════════════════════════════════════════════════════════ */
const _V = 'https://esm.sh/three@0.171.0';
Promise.all([
    import(_V + '/webgpu'),
    import(_V + '/tsl'),
    import(_V + '/examples/jsm/controls/OrbitControls.js?external=three'),
    import(_V + '/examples/jsm/renderers/CSS2DRenderer.js?external=three')
])
    .then(([THREE, TSL, oc, css2d]) => build(THREE, TSL, oc.OrbitControls, css2d.CSS2DRenderer, css2d.CSS2DObject))
    .catch(e => { console.error(e); fail('Không nạp được thư viện three.js — kiểm tra kết nối mạng.'); });

async function build(THREE, TSL, OrbitControls, CSS2DRenderer, CSS2DObject) {
    /*  Mọi màu trong trang là mã sRGB viết tay, và nên được trộn như CSS trộn.
        Tắt quản lý màu để three KHÔNG đổi chúng sang không gian tuyến tính; đầu ra
        để "tuyến tính" (tức ghi nguyên giá trị) và không ánh xạ tông. Hệ quả quan
        trọng nhất nằm ở bộ nhớ — xem ghi chú ngay dưới. */
    THREE.ColorManagement.enabled = false;
    const container = $('#scene');

    /*  ── BỘ ĐỆM KHUNG HÌNH: chỗ ngốn RAM thật sự ─────────────────────────────
        Đo trên Chrome / Apple M4, tiến trình GPU trước → sau khi mở trang:
          · cửa sổ 1440×900 @2x: ~+300 MB · cửa sổ đầy màn 6K (3008×1692 @2x): ~+1,2 GB.
        Nguyên do: antialias + ACES khiến three r171 vẽ cả cảnh vào một bộ đệm
        trung gian RGBA16F khử răng cưa 4 mẫu (32 B/điểm ảnh) + bản giải mẫu (8) +
        độ sâu 4 mẫu (16), rồi vẽ thêm một tứ giác ra canvas CŨNG 4 mẫu (màu 16 +
        độ sâu 16) — chưa kể chuỗi ảnh trình chiếu: ~100 byte mỗi điểm ảnh.
        Nay không ánh xạ tông → three bỏ hẳn bộ đệm trung gian, và KHÔNG khử răng
        cưa đa mẫu ở màn nào cả: ~16 B/điểm ảnh.
          · Màn mật độ cao (dpr ≥ 1,5): vẽ ở 1,5× rồi phóng lên. So với 2× (Chrome, M4,
            1440×900 @2x) cả trang bớt ~95 MB, bản màu nước ~75 MB.
          · Màn thường (1×): vẽ ở 1,5× rồi để trình duyệt thu nhỏ canvas. Bản trước
            dùng 4 mẫu MSAA ở đây; đo lại 12/2026 (Chrome, M4, 1440×900) thì đó là
            trường hợp tốn nhất: GPU +144 MB, so với +85 MB khi vẽ 1,5× — nét gần
            như nhau. Bỏ hẳn khử răng cưa còn +55 MB nhưng đường xá lấm tấm, loại.
        Thêm trần tổng số điểm ảnh, để cửa sổ khổng lồ không kéo bộ nhớ phình theo
        diện tích. */
    const MSAA = false;
    const HIDPI = (window.devicePixelRatio || 1) >= 1.5;
    const PX_BUDGET = HIDPI ? 8e6 : 5e6, PR_MAX = 1.5, PR_FAR = PR_MAX;     // PR_FAR: khi nhìn toàn đảo
    const renderer = new THREE.WebGPURenderer({ antialias: MSAA, alpha: false });
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    //  Canvas ĐỤC tô sẵn đúng màu nền trang: nhìn y như canvas trong suốt đặt trên
    //  nền #E2D6C0, nhưng trình tổng hợp khỏi phải trộn alpha cả khung mỗi lần vẽ.
    renderer.setClearColor(0xE2D6C0, 1);
    container.appendChild(renderer.domElement);
    try { await renderer.init(); }
    catch (e) { console.error(e); return fail('Trình duyệt không khởi tạo được WebGPU/WebGL2.'); }

    /*  three r171 cấp lại một `colorBuffer` cỡ canvas MỖI lần đổi cỡ, kể cả khi
        không khử răng cưa — lúc đó nó không gắn vào lượt vẽ nào (đích vẽ là thẳng
        ảnh của canvas), chỉ chiếm 4 byte/điểm ảnh. Trả lại ngay sau mỗi lần đổi cỡ. */
    const dropIdleColorBuffer = () => {
        const b = renderer.backend;
        if (!MSAA && b && b.colorBuffer && typeof b.colorBuffer.destroy === 'function') {
            b.colorBuffer.destroy();
            b.colorBuffer = null;
        }
    };

    /*  Hình học TĨNH: card đồ hoạ đã có bản riêng thì bản trên trang là thừa (~28 MB).
        `once(geo)` đánh dấu; ngay sau lần chép đầu tiên, mảng gốc được trả lại. Chỉ dùng
        cho mảng không bao giờ ghi lại và không chung với lưới khác. */
    const once = g => {
        for (const a of [...Object.values(g.attributes), g.index]) if (a && a.array.byteLength > 16384) (a.data || a).once = true;
        return g;
    };
    for (const fn of ['createAttribute', 'createIndexAttribute']) {
        const f = renderer.backend[fn];
        renderer.backend[fn] = function (a) {
            const d = a.data || a, src = d.array, r = f.apply(this, arguments);
            if (d.once) { drop(src); if (d.array !== src) drop(d.array); }       // three có thể đã thay mảng 16 bit bằng 32 bit
            return r;
        };
    }

    /*  three tạo bộ đệm đỉnh bằng `mappedAtCreation`: trình duyệt dựng thêm một vùng trung chuyển
        cho từng bộ đệm và giữ lại khá lâu. Đổi thành tạo trống rồi writeBuffer: bớt ~18 MB. */
    const dev = renderer.backend.device;
    if (dev) {
        const make = dev.createBuffer.bind(dev);
        dev.createBuffer = d => {
            if (!d.mappedAtCreation) return make(d);
            const b = make({ label: d.label || '', size: d.size, usage: d.usage | GPUBufferUsage.COPY_DST });
            let a = null;
            b.getMappedRange = () => a = new ArrayBuffer(d.size);
            b.unmap = () => { dev.queue.writeBuffer(b, 0, a); drop(new Uint8Array(a)); a = null; };
            return b;
        };
    }

    const labels = new CSS2DRenderer();
    labels.domElement.style.position = 'absolute';
    labels.domElement.style.top = '0';
    labels.domElement.style.left = '0';
    //  Ngữ cảnh xếp chồng riêng: CSS2DRenderer đánh z-index cho TỪNG nhãn theo
    //  khoảng cách (có thể lên hàng chục); không gói lại thì nhãn tranh chỗ với
    //  HUD (z-index 5) và thẻ ghim nổi đè lên bảng chú giải.
    labels.domElement.style.zIndex = '1';
    container.appendChild(labels.domElement);

    const scene = new THREE.Scene();

    const FRUSTUM = 1000;
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 12000);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.maxPolarAngle = Math.PI * 0.495;
    //  Lăn chuột phóng VÀO ĐÚNG CHỖ con trỏ, như mọi bản đồ — không kéo về tâm.
    controls.zoomToCursor = true;

    const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const atlas = grainAtlas(THREE, 4, 4);
    const palette = paletteTexture(THREE);
    const hypso = rampTexture(THREE, rampAt);
    //  Cùng lý do như dải cao độ: thềm quanh đảo phần lớn nông, tra thẳng thì gần
    //  hết mặt biển dồn vào một quãng ngắn đầu dải. Bẻ cong để phần nông trải ra.
    const bathyRamp = rampTexture(THREE, t => bathyColor(Math.pow(t, 0.55)));
    const voxMat = voxelMaterial(THREE, TSL, atlas, palette, hypso, 4, 4);
    const seaMat = seabedMaterial(THREE, TSL, bathyRamp);
    const U = voxMat.userData.u;


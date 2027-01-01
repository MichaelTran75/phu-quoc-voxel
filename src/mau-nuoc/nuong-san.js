    /*  LƯỚI NƯỚNG SẴN (tools/nuong.py ghi, build.py nhúng). Dựng hình cả đảo ngay trên trang để
        lại hơn 100 MB rác nháp mà trình duyệt không trả; nạp lưới đã dựng thì mỗi mảng cấp đúng
        cỡ một lần, chép lên card đồ hoạ xong là trả. Giải nén bằng WASM (giai-luoi.rs), ghi thẳng
        ra khuôn của card: toạ độ 8 byte một điểm (xem unpack trong but-chi.js).
        Bộ bút của công trình tĩnh thành bút câm (lineKit(1)); đội tàu, chim, cabin… vẫn vẽ bằng bút thật.

        Hai đợt: lưới hiện ở khung toàn đảo nạp ngay; nét mịn và lớp đang tắt nằm nén trong trang,
        mỗi lưới một khối, tới khi máy quay lại gần (wantBaked) mới giải.

        Khối nằm ở đâu: bản trên máy nhúng base64 (thẻ ng-N). Bản trên mạng tải đúng đoạn byte của
        khối từ tệp BK.url — trình duyệt giữ nguyên văn trang HTML trong bộ nhớ, hai byte một chữ,
        nên nhúng là mất thêm ~17 MB. */
    const BK = { M: @@NUONG_META@@, at: @@NUONG_AT@@, url: '@@NUONG_URL@@', pre: window.NG || [], mount: 0, spot: 0, D: [], wait: [], queue: [], live: [], swept: 0, busy: false,
        wasm: WebAssembly.compile(Uint8Array.from(atob('@@NUONG_WASM@@'), c => c.charCodeAt(0))) };
    BK.wasm.catch(() => { });                                          // lỗi sẽ nổi lên ở unpacker()

    //  Đuôi ?i: Chrome bắt các lượt tải CÙNG địa chỉ xếp hàng chờ nhau, mỗi khối một địa chỉ thì song song.
    const request = i => fetch(BK.url + '?' + i, { headers: { Range: 'bytes=' + BK.at[i] + '-' + (BK.at[i + 1] - 1) } });
    async function download(i, wr) {
        const q = BK.pre[i] || request(i);
        delete BK.pre[i];
        const r = await q;
        if (!r.ok) throw new Error('không tải được dữ liệu bản đồ (' + r.status + ')');
        //  Máy chủ không hiểu Range thì gửi cả tệp (200): tự bỏ phần đầu.
        let skip = r.status === 206 ? 0 : BK.at[i], left = BK.at[i + 1] - BK.at[i];
        const rd = r.body.getReader();
        while (left) {
            const { done, value: v } = await rd.read();
            if (done) throw new Error('dữ liệu bản đồ tải về bị cụt');
            const a = Math.min(skip, v.length), p = v.subarray(a, Math.min(v.length, a + left));
            skip -= a; left -= p.length;
            if (p.length) await wr.write(p);
            drop(v);
        }
        rd.cancel().catch(() => { });
    }

    /*  Bộ nhớ WASM chỉ nới, không co. Lúc mở trang dùng một bộ rồi bỏ (lưới lớn nhất cần 13 MB);
        nạp dần khi xem dùng chung một bộ khác — mỗi lượt một bộ mới thì xác các bộ cũ chờ dọn. */
    async function unpacker() {
        const w = (await WebAssembly.instantiate(await BK.wasm, {})).exports, mem = w.memory, B = mem.buffer.byteLength, al = o => o + 3 & ~3;
        const room = end => { const d = end - mem.buffer.byteLength; if (d > 0) mem.grow(Math.ceil(d / 65536)); };
        const out = (T, o, n) => new T(mem.buffer, o, n).slice();
        let rd = null, cur = null, at = 0;
        const take = async n => {                                      // đọc đúng n byte vào đầu bộ nhớ
            room(B + n);
            for (let o = 0; o < n;) {
                if (!cur || at === cur.length) {
                    if (cur) drop(cur);                                // không trả ngay thì mảnh vụn nằm chờ dọn hàng chục MB
                    const r = await rd.read();
                    if (r.done) throw new Error('dữ liệu nướng sẵn bị cụt');
                    cur = r.value; at = 0;
                }
                const e = Math.min(n - o, cur.length - at);
                new Uint8Array(mem.buffer).set(cur.subarray(at, at + e), B + o); o += e; at += e;
            }
        };
        return {
            open(i) {
                const ds = new DecompressionStream('gzip'), wr = ds.writable.getWriter();
                rd = ds.readable.getReader(); cur = null; at = 0;
                //  Từng khúc 64 KB: giải base64 cả khối một lần thì tốn thêm hàng trăm MB lúc nạp.
                (async () => {
                    if (BK.url) await download(i, wr);
                    else {
                        const el = document.getElementById('ng-' + i), tx = el.firstChild;
                        for (let o = 0; o < tx.length; o += 65536) {
                            const q = atob(tx.substringData(o, 65536)), u = new Uint8Array(q.length);
                            for (let i = 0; i < q.length; i++) u[i] = q.charCodeAt(i);
                            await wr.write(u);
                            drop(u);
                        }
                    }
                    await wr.close();
                })().catch(e => wr.abort(e).catch(() => { }));
            },
            async array(T, bytes, width) {
                await take(bytes);
                const o = al(B + bytes);
                room(o + bytes); w.mang(B, bytes / width, width, o);
                return out(T, o, bytes / T.BYTES_PER_ELEMENT);
            },
            async mesh([k, , n, ni]) {
                if (k === 'l') {
                    await take(22 * n);
                    const P = al(B + 22 * n), C = P + 16 * n;
                    room(C + 4 * n); w.net(B, n, P, C);
                    return [out(Uint16Array, P, n * 8), out(Uint8Array, C, n * 4)];
                }
                const c = k === 'f', size = 3 * ni + (c ? 13 : 9) * n;
                await take(size);
                const P = al(B + size), C = P + 8 * n, I = C + 4 * n, t = I + 4 * ni;
                room(t + 13 * n); w.mat(B, n, ni, P, c ? C : 0, I, t);
                const ix = new Uint32Array(mem.buffer, I, ni);
                return [out(Uint16Array, P, n * 4), c ? out(Uint8Array, C, n * 4) : null, n > 65535 ? ix.slice() : Uint16Array.from(ix)];
            }
        };
    }

    //  Địa hình và đường: các mảng theo thứ tự ghi trong tools/nuong.py.
    async function loadGround() {
        const u = BK.u = await unpacker();
        u.open(0);
        BK.G = [];
        for (const [T, bytes, w] of BK.M.G) BK.G.push(await u.array({ Uint8Array, Uint16Array, Uint32Array, Float32Array }[T], bytes, w));
    }
    async function loadBaked() {
        const u = BK.u;
        u.open(1);
        for (const R of BK.M.H) {
            const L = [];
            BK.D.push(L);
            for (const r of R) {
                L.push(r[8] < 0 ? await u.mesh(r) : null);
                if (r[2] > 20000) await yieldUI();                     // cho bộ dọn rác một nhịp, vòng chờ tải vẫn quay
            }
        }
        BK.u = null;
    }
    function bakedMesh([k, l, , , x, y, z, r], [p, c, ix]) {
        let g, mat;
        if (k === 'l') {
            g = new THREE.InstancedBufferGeometry();
            g.setAttribute('position', new THREE.BufferAttribute(QUAD.p, 3));
            g.setIndex(QUAD.i);
            const ib = new THREE.InstancedInterleavedBuffer(p, 8, 1);
            g.setAttribute('iA', new THREE.InterleavedBufferAttribute(ib, 4, 0, true));
            g.setAttribute('iB', new THREE.InterleavedBufferAttribute(ib, 4, 4, true));
            g.setAttribute('iC', new THREE.InstancedBufferAttribute(c, 4, true));
            g.instanceCount = p.length / 8;
            mat = packMats.line[l];
        } else {
            g = new THREE.BufferGeometry();
            //  Hai tên, một vùng nhớ: three coi 'position' là vec3 nên số thứ tư phải đọc qua tên khác.
            const a = new THREE.BufferAttribute(p, 4, true);
            g.setAttribute('position', a); g.setAttribute('iP', a);
            if (c) g.setAttribute('rgba', new THREE.BufferAttribute(c, 4, true));
            g.setIndex(new THREE.BufferAttribute(ix, 1));
            mat = c ? packMats.face : packMats.shadow;
        }
        S.geoBytes += p.byteLength + (c ? c.byteLength : 0) + (ix ? ix.byteLength : 0);
        g.boundingSphere = new THREE.Sphere(new THREE.Vector3(x, y, z), r);
        const m = new THREE.Mesh(once(g), mat);
        m.renderOrder = k === 'l' ? 2 : k === 's' ? 1 : 0;
        return m;
    }
    //  Các lần gọi đi đúng thứ tự lúc nướng.
    function mountKit(A, K, group) {
        const D = BK.D[BK.mount];
        BK.M.H[BK.mount].forEach((r, j) => {
            if (!D[j]) { BK.wait.push({ A, group, r, s: new THREE.Sphere(new THREE.Vector3(r[4], r[5], r[6]), r[7]) }); return; }
            const m = bakedMesh(r, D[j]);
            group.add(m);
            if (r[1]) A.lod.push({ m, lvl: r[1] });
        });
        BK.D[BK.mount++] = null;
    }

    /*  Gọi mỗi khung hình: lưới nào cần thì xếp hàng giải. Người xem tự cuộn thì tính sớm hơn
        ngưỡng hiện một chút. Máy quay đang bay (aimBaked ghi nơi đến) thì chỉ nạp NƠI ĐẾN, ngay
        từ lúc cất cánh: nét mịn kịp có mặt khi dừng, mà các vùng bay ngang không bị kéo theo. */
    const _bf = new THREE.Frustum(), _bm = new THREE.Matrix4(), _bs = new THREE.Sphere(), BAKE_AHEAD = 1.3;
    let bakeAim = null;
    function aimBaked(t, zoom) { bakeAim = { s: new THREE.Sphere(t.clone(), FRUSTUM / zoom * Math.max(1, VW / VH) * 1.6), z: zoom / homeZoom }; }
    function wantBaked(z) {
        if (!tweens.length) bakeAim = null;
        const aim = bakeAim;
        if (aim) z = aim.z;
        else {
            camera.updateMatrixWorld();
            _bf.setFromProjectionMatrix(_bm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse), renderer.coordinateSystem);
            z *= BAKE_AHEAD;
        }
        const lv = z >= MICRO_AT ? 2 : z >= FINE_AT ? 1 : 0;
        const wanted = o => {
            if (!o.A.group.visible || lv < o.r[1]) return false;
            _bs.copy(o.s).applyMatrix4(o.group.matrixWorld);
            return aim ? aim.s.intersectsSphere(_bs) : _bf.intersectsSphere(_bs);
        };
        sweepBaked(wanted);
        BK.wait = BK.wait.filter(o => {
            if (!wanted(o)) return true;
            BK.queue.push(o);
            if (BK.url) (BK.pre[o.r[8] + 2] = request(o.r[8] + 2)).catch(() => { });      // xin cùng lúc, khỏi đợi nhau
            return false;
        });
        if (BK.queue.length && !BK.busy) pullBaked();
    }
    /*  Chi tiết của nơi đã rời đi: quá BAKE_KEEP không lọt khung (hoặc đã lùi ra xa) thì trả card đồ
        hoạ, lưới về lại hàng chờ. Quay lại thì giải lần nữa, tệp đã có trong bộ đệm trình duyệt. */
    const BAKE_KEEP = 12000;
    function sweepBaked(wanted) {
        const now = performance.now();
        if (now - BK.swept < 1000) return;
        BK.swept = now;
        BK.live = BK.live.filter(e => {
            if (wanted(e.o)) { e.at = now; return true; }
            if (now - e.at < BAKE_KEEP) return true;
            e.o.group.remove(e.m);
            e.o.A.lod = e.o.A.lod.filter(q => q.m !== e.m);
            e.m.geometry.dispose();
            BK.wait.push(e.o);
            return false;
        });
    }
    async function pullBaked() {
        BK.busy = true;
        let o = null;
        try {
            const u = BK.u || (BK.u = await unpacker());
            while (BK.queue.length) {
                o = BK.queue.shift();
                const lvl = o.r[1];
                u.open(o.r[8] + 2);
                const m = bakedMesh(o.r, await u.mesh(o.r));
                m.visible = S.fineOn >= lvl;
                o.group.add(m);
                if (lvl) { o.A.lod.push({ m, lvl }); BK.live.push({ o, m, at: performance.now() }); }
                o = null;
                invalidate();
            }
        } catch (e) {
            console.error(e);
            if (o) setTimeout(() => { BK.wait.push(o); invalidate(); }, 4000);        // rớt mạng: lát nữa thử lại
        }
        BK.busy = false;
    }

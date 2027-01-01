    /* ── 5a · dựng khối voxel ───────────────────────────────────────────── */
    function disposeVoxels() {
        if (!voxels) return;
        scene.remove(voxels);
        for (const m of voxels.children) m.geometry.dispose();   // gồm cả iPos, iLit
        voxels.clear();
        voxels = null;
    }

    /*  Phân loại cột "bị lấp" cần biết chiều cao BỐN HÀNG XÓM. Thay vì dựng sẵn
        bản đồ chiều cao cả lưới, dùng CỬA SỔ BA HÀNG trượt dần: hàng trên, hàng
        đang xét, hàng dưới — vài KB thay vì vài MB, mà vẫn đủ cả 8 ô quanh mỗi
        cột cho bóng góc khối. */
    function rowTops(jz, stp, nx, nz, out) {
        out.fill(0);
        if (jz < 0 || jz >= nz) return out;
        for (let jx = 0; jx < nx; jx++) out[jx] = colTopCubes(jx, jz, stp) * PER_CUBE;
        return out;
    }

    /*  Độ sáng mặt nước: phẳng nên không theo độ dốc của DEM; càng nhiều nước quanh
        ô (5×5) tức càng xa bờ thì càng sẫm — lòng hồ, lòng sông rộng đọc ra chỗ sâu. */
    function waterLight(jx, jz, stp) {
        let n = 0;
        for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) {
            const x = (jx + a) * stp, z = (jz + b) * stp;
            if (x >= 0 && z >= 0 && x < PQDEM.w && z < PQDEM.h && clsAt(x, z) === CLS_WATER) n++;
        }
        return Math.round((1.04 - 0.24 * Math.max(0, n - 7) / 18) / SHADE.capMax * 255);
    }

    function buildVoxels(stp) {
        const W = PQDEM.w, H = PQDEM.h;
        const nx = Math.round(W / stp), nz = Math.round(H / stp);
        if (nx > U16 || nz > U16) throw new Error('lưới khối vượt tầm chỉ số 16 bit');
        const light = makeLighting(nx, nz, stp);

        /*  GỘP ĐOẠN. Cột "bị lấp" chỉ còn mặt nóc, mà các nóc liền nhau rất hay
            CÙNG một mức khối. Gộp chúng thành một hình chữ nhật là bớt phần lớn số
            hình phải vẽ. Điều kiện gộp: cùng hàng, liền kề, cùng độ cao, cùng nhóm
            địa mạo, bản thân từng ô cũng bị lấp — và nay thêm: cùng mẫu bóng góc
            khối, mẫu ấy không đổi dọc theo trục X (để nội suy trên hình gộp vẫn
            đúng), độ sáng lệch không quá `SHADE.tol`. */
        let rows = [new Uint16Array(nx), new Uint16Array(nx), new Uint16Array(nx)];
        const rL = new Uint8Array(nx), rV = new Uint8Array(nx), rR = new Uint8Array(nx), rA = new Uint8Array(nx);
        const lt = [0, 0, 0], tol = SHADE.tol;
        const scan = (onCap, onFull) => {
            let prev = rows[0], cur = rows[1], next = rows[2];
            rowTops(-1, stp, nx, nz, prev);
            rowTops(0, stp, nx, nz, cur);
            for (let jz = 0; jz < nz; jz++) {
                rowTops(jz + 1, stp, nx, nz, next);
                for (let jx = 0; jx < nx; jx++) {
                    const t = cur[jx];
                    if (!t) continue;
                    light(jx, jz, lt);
                    if (clsAt(jx * stp, jz * stp) === CLS_WATER) lt[0] = waterLight(jx, jz, stp);
                    rL[jx] = lt[0]; rV[jx] = lt[1]; rR[jx] = lt[2];
                    const w = jx > 0 ? cur[jx - 1] : 0, e = jx < nx - 1 ? cur[jx + 1] : 0;
                    const n = prev[jx], s = next[jx];
                    const nw = jx > 0 ? prev[jx - 1] : 0, ne = jx < nx - 1 ? prev[jx + 1] : 0;
                    const sw = jx > 0 ? next[jx - 1] : 0, se = jx < nx - 1 ? next[jx + 1] : 0;
                    //  Thứ tự bit khớp chỉ số góc trong trình đổ bóng: (−x,−z) (+x,−z) (−x,+z) (+x,+z).
                    rA[jx] = aoLevel(t, w, n, nw) | aoLevel(t, e, n, ne) << 2
                        | aoLevel(t, w, s, sw) << 4 | aoLevel(t, e, s, se) << 6;
                }
                const buried = k => Math.min(
                    k > 0 ? cur[k - 1] : 0, k < nx - 1 ? cur[k + 1] : 0,
                    prev[k], next[k]) >= cur[k];
                for (let jx = 0; jx < nx; jx++) {
                    const t = cur[jx];
                    if (!t) continue;
                    if (!buried(jx)) { onFull(jx, jz, t); continue; }
                    const c0 = clsAt(jx * stp, jz * stp), a0 = rA[jx], l0 = rL[jx];
                    let k = jx + 1;
                    if ((a0 & 3) === ((a0 >> 2) & 3) && ((a0 >> 4) & 3) === (a0 >> 6))
                        while (k < nx && k - jx < RUN_MAX && cur[k] === t && buried(k)
                            && rA[k] === a0 && Math.abs(rL[k] - l0) <= tol
                            && clsAt(k * stp, jz * stp) === c0) k++;
                    onCap(jx, jz, t, k - jx, c0);
                    jx = k - 1;
                }
                const r = prev; prev = cur; cur = next; next = r;   // xoay vòng
            }
        };

        //  Đếm trước rồi mới cấp phát: cấp đúng số hình từng loại, không cấp theo lưới.
        let nCap = 0, nFull = 0, topMax = 1, cells = 0;
        let minX = 1e9, maxX = -1e9, minZ = 1e9, maxZ = -1e9;
        const bound = (jx, jz, t, run) => {
            cells += run;
            if (t > topMax) topMax = t;
            if (jx < minX) minX = jx;
            if (jx + run - 1 > maxX) maxX = jx + run - 1;
            if (jz < minZ) minZ = jz; if (jz > maxZ) maxZ = jz;
        };
        scan((jx, jz, t, run) => { nCap++; bound(jx, jz, t, run); },
            (jx, jz, t) => { nFull++; bound(jx, jz, t, 1); });
        if (!nCap && !nFull) throw new Error('không tìm thấy ô đất nào trong dữ liệu cao độ');
        if (topMax > TOP_MAX) throw new Error('cột cao quá 7 bit dành cho chiều cao');

        const capData = new Uint16Array(nCap * 4), fullData = new Uint16Array(nFull * 4);
        const capLit = new Uint8Array(nCap * 4), fullLit = new Uint8Array(nFull * 4);
        let ci = 0, fi = 0;
        //  Hạt giống theo ô LƯỚI KHỐI, không theo pixel DEM: nếu theo pixel thì các
        //  khối con cùng một pixel sẽ đội chung một mảng vân.
        const seedOf = (jx, jz) => (hash01(jz * nx + jx) * 16) | 0;
        const lit = (arr, w, jx) => { arr[w] = rL[jx]; arr[w + 1] = rV[jx]; arr[w + 2] = rR[jx]; arr[w + 3] = rA[jx]; };
        scan((jx, jz, t, run, c) => {
            const w = ci; ci += 4;
            capData[w] = jx; capData[w + 1] = jz;
            capData[w + 2] = t | (run << 7);
            capData[w + 3] = c * 16 + seedOf(jx, jz);
            lit(capLit, w, jx);
        }, (jx, jz, t) => {
            const w = fi; fi += 4;
            fullData[w] = jx; fullData[w + 1] = jz;
            fullData[w + 2] = t | 128;                 // run = 1
            fullData[w + 3] = clsAt(jx * stp, jz * stp) * 16 + seedOf(jx, jz);
            lit(fullLit, w, jx);
        });
        rows = null;

        const grp = new THREE.Group();
        const add = (geo, data, lt4, count) => {
            if (!count) return;
            //  `normalized = true` — số nguyên vào, số thực [0,1] ra.
            geo.setAttribute('iPos', new THREE.InstancedBufferAttribute(data, 4, true));
            geo.setAttribute('iLit', new THREE.InstancedBufferAttribute(lt4, 4, true));
            geo.instanceCount = count;
            const mesh = new THREE.Mesh(once(geo), voxMat);
            //  Vị trí đỉnh do positionNode quyết định nên hộp bao three tự tính không
            //  đúng; khối này phủ cả cảnh, cắt theo khung nhìn cũng vô nghĩa.
            mesh.frustumCulled = false;
            grp.add(mesh);
        };
        add(columnGeometry(THREE), fullData, fullLit, nFull);
        add(capGeometry(THREE), capData, capLit, nCap);
        scene.add(grp);
        voxels = grp;

        const wx0 = minX * stp - CX, wx1 = maxX * stp - CX;
        const wz0 = minZ * stp - CZ, wz1 = maxZ * stp - CZ;
        const topW = topMax * stp / PER_CUBE;
        Object.assign(BOX, {
            minX: wx0, maxX: wx1, minZ: wz0, maxZ: wz1,
            cx: (wx0 + wx1) / 2, cz: (wz0 + wz1) / 2,
            r: 0.5 * Math.hypot(wx1 - wx0, wz1 - wz0), topY: topW
        });
        U.cube.value = stp;
        U.maxTop.value = topW;
        U.ox.value = CX;
        U.oz.value = CZ;
        S.voxels = cells;                       // số cột khối thật trên mặt đất
        S.shapes = nCap + nFull;                // số hình phải dựng — thứ máy thật sự trả giá
        S.tris = nFull * 10 + nCap * 2;
        S.layers = Math.ceil(topMax / PER_CUBE);
        S.geoBytes = capData.byteLength + fullData.byteLength + capLit.byteLength + fullLit.byteLength;
        return { n: cells, hiE: Math.round(topW / UNIT_PER_M) };
    }


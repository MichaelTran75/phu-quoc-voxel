    /* ── 5a bis · đáy biển ──────────────────────────────────────────────────
       Nguồn độ sâu chỉ mịn ~301 m nên ô 150 m là đã lấy hết thông tin có thật.
       Bản trước dựng MỌI ô thành cột đủ 5 mặt: 105 nghìn cột, 1,05 triệu tam giác
       — hơn nửa số tam giác của cả cảnh cho một lớp nhìn qua mặt nước. Nay dùng
       đúng luật "bị lấp" + gộp đoạn như phần đất. */
    const SEA_CUBE = 4, SEA_QUANT = 0.25;
    function buildSeabed() {
        disposeSeabed();
        const nx = Math.round(PQDEM.w / SEA_CUBE), nz = Math.round(PQDEM.h / SEA_CUBE);
        const floorU = PQBATHY.max * UNIT_PER_M;               // sàn = chỗ sâu nhất
        const maxC = Math.round(floorU / SEA_QUANT);
        const hg = new Uint8Array(nx * nz);                    // 0 = ô đất, không dựng đáy
        for (let jz = 0; jz < nz; jz++) {
            for (let jx = 0; jx < nx; jx++) {
                const x = jx * SEA_CUBE, z = jz * SEA_CUBE;
                // Nếu là khối đất đảo Phú Quốc đứng cao trên mặt nước thì không cần dựng đáy biển bên dưới
                if (isLandAt(x, z) && eleLerp(x, z) > 1.5) continue;
                let d = depthAt(x, z);
                if (d <= 0.5) d = 1.2;                        // bảo đảm mọi ô biển đều có đáy, không bị thủng lỗ
                hg[jz * nx + jx] = Math.max(1, Math.min(maxC, Math.round((floorU - d * UNIT_PER_M) / SEA_QUANT)));
            }
        }
        //  Ô đất bên cạnh coi như cao vô hạn — mặt bên quay vào chân đảo không ai
        //  thấy; ra ngoài mép khung thì coi như 0 để khối bản đồ vẫn có vách.
        const at = (jx, jz) => (jx < 0 || jz < 0 || jx >= nx || jz >= nz) ? 0 : (hg[jz * nx + jx] || 255);
        const scan = (onCap, onFull) => {
            for (let jz = 0; jz < nz; jz++) {
                const r = jz * nx;
                const buried = k => Math.min(at(k - 1, jz), at(k + 1, jz), at(k, jz - 1), at(k, jz + 1)) >= hg[r + k];
                for (let jx = 0; jx < nx; jx++) {
                    const h = hg[r + jx];
                    if (!h) continue;
                    if (!buried(jx)) { onFull(jx, jz, h); continue; }
                    let k = jx + 1;
                    while (k < nx && k - jx < RUN_MAX && hg[r + k] === h && buried(k)) k++;
                    onCap(jx, jz, h, k - jx);
                    jx = k - 1;
                }
            }
        };
        let nCap = 0, nFull = 0, cells = 0;
        scan((jx, jz, h, run) => { nCap++; cells += run; }, () => { nFull++; cells++; });
        const capData = new Uint16Array(nCap * 4), fullData = new Uint16Array(nFull * 4);
        let ci = 0, fi = 0;
        scan((jx, jz, h, run) => {
            capData[ci] = jx; capData[ci + 1] = jz; capData[ci + 2] = h | (run << 7); ci += 4;
        }, (jx, jz, h) => {
            fullData[fi] = jx; fullData[fi + 1] = jz; fullData[fi + 2] = h | 128; fi += 4;
        });

        seabed = new THREE.Group();
        const add = (geo, data, count) => {
            if (!count) return;
            geo.setAttribute('iPos', new THREE.InstancedBufferAttribute(data, 4, true));
            geo.instanceCount = count;
            const mesh = new THREE.Mesh(geo, seaMat);
            mesh.frustumCulled = false;
            seabed.add(mesh);
        };
        add(columnGeometry(THREE), fullData, nFull);
        add(capGeometry(THREE), capData, nCap);
        seaMat.userData.u.cube.value = SEA_CUBE;
        seaMat.userData.u.quant.value = SEA_QUANT;
        seaMat.userData.u.floorY.value = -floorU;
        seabed.visible = S.sea;
        scene.add(seabed);
        S.seabed = cells;
        S.seaShapes = nCap + nFull;
        S.geoBytes += capData.byteLength + fullData.byteLength;
        S.tris += nFull * 10 + nCap * 2;
    }
    function disposeSeabed() {
        if (!seabed) return;
        scene.remove(seabed);
        for (const m of seabed.children) m.geometry.dispose();
        seabed.clear();
        seabed = null;
    }


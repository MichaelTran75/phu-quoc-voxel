    /*  Dò về đất liền gần nhất — lưới an toàn cho toạ độ chép từ bản đồ khác. */
    function snapLand(px, py, maxR) {
        if (eleAt(px, py) > 0.5) return [px, py];
        for (let r = 2; r <= (maxR || 60); r += 2)
            for (let a = 0; a < 24; a++) {
                const t = a / 24 * 6.283, x = px + Math.cos(t) * r, y = py + Math.sin(t) * r;
                if (eleAt(x, y) > 0.5) return [x, y];
            }
        return [px, py];
    }
    let _sd = 20260810;
    const rnd = (a, b) => { _sd = (_sd * 1664525 + 1013904223) >>> 0; return a + (_sd / 4294967296) * (b - a); };

    /*  Chép mảng nháp sang mảng định kiểu rồi XOÁ mảng nháp ngay tại chỗ. Không
        thể trông vào việc bộ nét `K` bị bỏ đi: hàm nào trong một công trình có hàm
        con nhắc tới `K` thì V8 đặt `K` vào ngữ cảnh chung của công trình đó — và
        hàm cập nhật hoạt cảnh (sống suốt đời trang) dùng chính ngữ cảnh ấy. Ảnh
        chụp heap đo được ~1 MB mảng nháp bị giữ lại như thế trước khi có dòng này. */
    function kitMeshes(K) {
        return [0, 1].map(l => {
            const b = K.buf[l];
            K.buf[l] = { p: [], c: [] };
            if (!b.p.length) return null;
            const g = new THREE.BufferGeometry();
            g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(b.p), 3));
            g.setAttribute('rgba', new THREE.BufferAttribute(new Uint8Array(b.c), 4, true));
            S.geoBytes += geoBytes(g);
            S.artSegs += b.p.length / 6;
            b.p.length = b.c.length = 0;
            return new THREE.LineSegments(g, artMat);
        });
    }


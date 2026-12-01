    /* ── trạng thái ─────────────────────────────────────────────────────── */
    const S = {
        /*  Cạnh khối 1,0 pixel DEM ≈ 37,6 m — cố định. Đường, ghim và công trình
            được đặt cao độ MỘT LẦN theo cạnh này lúc dựng. */
        step: 1.0, sel: -1, spin: false, sea: true, relief: true, busy: false,
        layers: 0, shapes: 0, seabed: 0, seaShapes: 0,
        show: { hatang: false, dulich: false, giaothong: false, duong: true },
        geoBytes: 0, voxels: 0, tris: 0, focus: null, focusObj: null, nearZoom: Infinity, atHome: true, pr: 1, fbW: 0, fbH: 0,
        artSegs: 0, fineOn: null
    };
    const BOX = { minX: 0, maxX: 0, minZ: 0, maxZ: 0, cx: 0, cz: 0, r: 800, topY: 0 };

    let voxels = null, roads = null, ferries = null, pins = null, sea = null, seabed = null, first = true;
    const CX = PQDEM.w / 2, CZ = PQDEM.h / 2;
    const geoBytes = g => Object.values(g.attributes).reduce((s, a) => s + a.array.byteLength, 0)
        + (g.index ? g.index.array.byteLength : 0);


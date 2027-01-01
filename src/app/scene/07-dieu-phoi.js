    /* ── 5e · điều phối dựng ────────────────────────────────────────────── */
    const setBar = (pct, txt) => {
        $('#bar > i').style.width = pct + '%';
        if (txt) $('#loadTxt').textContent = txt;
    };
    async function rebuild() {
        if (S.busy) return;
        S.busy = true;
        $('#loading').classList.add('on');
        setBar(40, 'Đang nướng chiếu sáng và dựng voxel…');
        await yieldUI(); await yieldUI();       // để lớp phủ kịp vẽ ra màn hình

        try {
            disposeVoxels();
            const { n, hiE } = buildVoxels(S.step);
            setBar(80, 'Đang dựng đáy biển, đường và điểm mốc…');
            await yieldUI();

            buildSeabed();
            buildSea();
            //  Đường, ghim và công trình bám vào cao độ của cạnh khối cố định —
            //  dựng đúng một lần.
            if (!roads) buildRoads(S.step);
            buildArt();
            artList = ARTL();
            if (!pins) buildPins(S.step);
            applyLayers();
            if (first) { goHome(0); first = false; }

            $('#brandSub').textContent = nf(n) + ' cột · khối ' + Math.round(S.step * CELL_M)
                + ' m · đỉnh ' + nf(hiE) + ' m (' + S.layers + ' tầng)';
            setBar(100);
            invalidate();
        } catch (e) {
            console.error(e);
            fail('Dựng mô hình thất bại: ' + e.message);
        } finally {
            S.busy = false;
            $('#loading').classList.remove('on');
            setBar(0);
        }
    }


    /* ── chạy ───────────────────────────────────────────────────────────── */
    resize();
    renderer.render(scene, camera);          // khung đầu: nền kem, không chớp đen
    $('#loading').classList.add('on');
    setBar(15, 'Đang giải mã dữ liệu cao độ…');
    try { await decodeSources(); }
    catch (e) { console.error(e); return fail('Không đọc được dữ liệu cao độ nhúng trong trang.'); }
    await rebuild();
}

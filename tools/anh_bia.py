#!/usr/bin/env python3
"""Chụp ảnh bìa của bản màu nước (tờ bản đồ toàn đảo) → src/mau-nuoc/bia.webp.

Chạy lại khi khung toàn đảo đổi nhiều (thêm lớp, đổi màu); cần playwright, Pillow + Google Chrome:

  python3 tools/anh_bia.py && python3 build.py
"""
import asyncio, io, pathlib, sys
from PIL import Image, ImageChops
from playwright.async_api import async_playwright

HERE = pathlib.Path(__file__).resolve().parent.parent
PAGE = pathlib.Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else HERE.parent / 'Phu Quoc — Màu nước & Bút chì 3D.html'

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', headless=True, args=['--enable-unsafe-webgpu'])
        pg = await b.new_page(viewport={'width': 1400, 'height': 1000})
        await pg.goto(PAGE.as_uri())
        await pg.wait_for_function("/tầng/.test(document.querySelector('#brandSub').textContent) && !document.querySelector('#loading').classList.contains('on')", timeout=30000)
        await asyncio.sleep(2.5)
        await pg.add_style_tag(content='.hud { visibility: hidden !important }')
        im = Image.open(io.BytesIO(await pg.screenshot())).convert('RGB')
        await b.close()
    box = ImageChops.difference(im, Image.new('RGB', im.size, (0xE2, 0xD6, 0xC0))).convert('L').point(lambda v: 255 * (v > 3)).getbbox()
    im = im.crop(box)
    out = HERE / 'src' / 'mau-nuoc' / 'bia.webp'
    im.save(out, quality=62, method=6)
    print('anh_bia.py: %d×%d, %.0f KB' % (*im.size, out.stat().st_size / 1024))
asyncio.run(main())

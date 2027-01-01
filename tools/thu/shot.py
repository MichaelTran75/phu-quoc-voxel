"""Chạy vài bước JS rồi chụp: python3 shot.py <test.html> <out.png> W H DPR '<js1>' ['<js2>' …]"""
import asyncio, sys
from playwright.async_api import async_playwright
html, out, W, H, DPR = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), float(sys.argv[5])
READY = "() => window.__T && !document.querySelector('#loading').classList.contains('on') && /\\d/.test(document.querySelector('#brandSub').textContent) && !/nạp/.test(document.querySelector('#brandSub').textContent)"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', headless=True, args=['--enable-unsafe-webgpu'])
        pg = await (await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=DPR)).new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)))
        pg.on('console', lambda m: errs.append(m.type + ' ' + m.text) if m.type in ('error', 'warning') else None)
        await pg.goto('file://' + html)
        for _ in range(240):
            await asyncio.sleep(0.25)
            if await pg.evaluate(READY): break
        for js in sys.argv[6:]:
            print('=>', await pg.evaluate(js)); await asyncio.sleep(1.6)
        await pg.screenshot(path=out)
        print('\n'.join(errs[:10]) or 'no console errors')
        await b.close()
asyncio.run(main())

"""Bay tới từng ghim và chụp cận cảnh: python3 focus.py <test.html> <outdir> W H DPR ['Tên A|Tên B']"""
import asyncio, sys, json
from playwright.async_api import async_playwright
html, out = sys.argv[1], sys.argv[2]
W, H, DPR = int(sys.argv[3]), int(sys.argv[4]), float(sys.argv[5])
only = sys.argv[6].split('|') if len(sys.argv) > 6 else None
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
        await pg.evaluate("__T.ev(\"for (const k of ['hatang','dulich','giaothong']) S.show[k] = true; applyLayers()\")")
        names = await pg.evaluate("__T.names()")
        print('backend', await pg.evaluate("__T.backend()"), 'pins', len(names), 'artSegs', await pg.evaluate("__T.S.artSegs"))
        for i, n in enumerate(names):
            if only and n not in only: continue
            f = await pg.evaluate("n => __T.focus(n)", n)
            for _ in range(40):
                await asyncio.sleep(0.1)
                if not await pg.evaluate("__T.tw()"): break
            await asyncio.sleep(0.35)
            await pg.screenshot(path=f'{out}/f{i:02d}.png')
            F = json.loads(f) if f and f != 'no pin' else None
            print(i, n, round(await pg.evaluate("__T.zoomRel()"), 1), F and round(F['r'], 1))
        print('\n'.join(errs[:10]) or 'no console errors')
        await b.close()
asyncio.run(main())

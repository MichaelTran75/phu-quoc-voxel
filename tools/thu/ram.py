"""Đo RAM thật (tiến trình GPU + renderer của Chrome) khi mở bản đồ.
   python3 ram.py <test.html> W H DPR [js chạy sau khi nạp]
   In: phys_footprint GPU trước/sau, renderer, heap JS (MB)."""
import asyncio, sys, subprocess, re
from playwright.async_api import async_playwright
html, W, H, DPR = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), float(sys.argv[4])
post = sys.argv[5] if len(sys.argv) > 5 else ''
READY = "() => window.__T && !document.querySelector('#loading').classList.contains('on') && /\\d/.test(document.querySelector('#brandSub').textContent) && !/nạp/.test(document.querySelector('#brandSub').textContent)"
def fp(pid):
    o = subprocess.run(['footprint', str(pid)], capture_output=True, text=True).stdout
    m = re.search(r'phys_footprint:\s*([\d.]+)\s*(KB|MB|GB)', o)
    return float(m.group(1)) * {'KB': 1 / 1024, 'MB': 1, 'GB': 1024}[m.group(2)] if m else float('nan')
async def procs(b):
    c = await b.new_browser_cdp_session()
    info = await c.send('SystemInfo.getProcessInfo')
    return {(p['type'], p['id']) for p in info['processInfo']}
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', headless=True, args=['--enable-unsafe-webgpu'])
        ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=DPR)
        pg = await ctx.new_page()
        await pg.goto('about:blank'); await asyncio.sleep(2)
        before = await procs(b)
        gpu = [i for t, i in before if t == 'GPU'][0]
        g0 = fp(gpu)
        await pg.goto('file://' + html)
        for _ in range(240):
            await asyncio.sleep(0.25)
            if await pg.evaluate(READY): break
        if post: print('post =>', await pg.evaluate(post))
        await asyncio.sleep(5)
        after = await procs(b)
        rend = [i for t, i in after if t == 'renderer']
        c = await ctx.new_cdp_session(pg)
        await c.send('HeapProfiler.collectGarbage')
        heap = (await c.send('Runtime.getHeapUsage'))['usedSize'] / 1048576
        st = await pg.evaluate("[__T.S.fbW, __T.S.fbH, __T.S.pr, __T.S.geoBytes / 1048576, __T.backend()]")
        g1 = fp(gpu)
        print(f'{W}x{H}@{DPR}  fb {st[0]}x{st[1]} pr {st[2]:.2f}  {st[4]}  GPU {g0:.0f} -> {g1:.0f} MB (+{g1 - g0:.0f})  renderer {" + ".join(f"{fp(r):.0f}" for r in rend)} MB  heapJS {heap:.1f} MB  geo {st[3]:.1f} MB')
        await b.close()
asyncio.run(main())

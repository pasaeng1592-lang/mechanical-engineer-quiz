# python3 tools/qshots.py <round-id> <n,n,...> [dark]  -> preview/q-<n>.png (question card after answering ①)
import sys, asyncio
from playwright.async_api import async_playwright
rid = sys.argv[1]; ns = [int(x) for x in sys.argv[2].split(',')]; dark = len(sys.argv) > 3
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 760, 'height': 1000}, color_scheme='dark' if dark else 'light')
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        await pg.goto('file:///home/claude/gm/dist/index.html')
        await pg.click(f'[data-go="round"][data-r="{rid}"]')
        for n in ns:
            k = await pg.evaluate(f'S.list.indexOf("{rid}:{n}")')
            await pg.evaluate(f'S.i = {k}; renderQ();')
            await pg.click('.opt[data-c="1"]')
            await pg.wait_for_timeout(100)
            el = await pg.query_selector('#qcard')
            await el.screenshot(path=f'/home/claude/gm/preview/q-{n}{"-d" if dark else ""}.png')
        print('errors:', errs[:5])
        await b.close()
asyncio.run(main())

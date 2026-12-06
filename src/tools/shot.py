# python3 tools/shot.py <html> <out.png> [width] [dark]
import sys, asyncio
from playwright.async_api import async_playwright
async def main():
    src, out = sys.argv[1], sys.argv[2]
    w = int(sys.argv[3]) if len(sys.argv) > 3 else 1300
    dark = len(sys.argv) > 4 and sys.argv[4] == 'dark'
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': w, 'height': 900}, color_scheme='dark' if dark else 'light')
        await pg.goto('file://' + src)
        await pg.wait_for_timeout(300)
        await pg.screenshot(path=out, full_page=True)
        await b.close()
asyncio.run(main())

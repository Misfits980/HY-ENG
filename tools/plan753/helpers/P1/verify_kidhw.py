import asyncio, sys, os
sys.path.insert(0, "/home/user/HY-ENG/tools/tests"); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import boot
from p1_admin_open import _route, DEAD, SEED, K, NOW
from playwright.async_api import async_playwright
O=os.path.dirname(os.path.abspath(__file__))+'/out/'
async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy=DEAD)
        ctx = await br.new_context(viewport={"width":390,"height":844}, has_touch=True, is_mobile=True, service_workers="block", locale="ko-KR", timezone_id="Asia/Seoul")
        await ctx.add_init_script("window.HY_FB_LOCAL=true;")
        pg = await ctx.new_page(); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", _route); await pg.clock.set_fixed_time(NOW)
        await boot(pg); E=pg.evaluate
        await E(SEED, K)
        await E("()=>{ const L=Object.keys(WORD_SETS); return FB.set('/hy/hw/cur/hw1/set', Study.BOOKS.g56.sets[0]); }")
        await E("()=>HyBoss.refresh(true)"); await pg.wait_for_timeout(500)
        await E("()=>{ Kid.set({id:'r2', n:'별사탕', t:'t1', pk:Date.now(), ok:1}); }")
        await E("()=>HyHW.check(true)"); await pg.wait_for_timeout(300)
        await E("()=>{ StudyUI.set=Study.BOOKS.g56.sets[0]; StudyUI.open(); }"); await pg.wait_for_timeout(1500)
        r = await E("()=>({on:HyHW.on(), card:(document.querySelector('#stPath .hwCard, #stPath [class*=hw]')||{}).className||'', txt:(document.getElementById('stPath')||{}).innerText.slice(0,200)})")
        print(r)
        await pg.screenshot(path=O+'verify_390_kid_hw.png')
        print('errs', errs[:3])
        await br.close()
asyncio.run(main())

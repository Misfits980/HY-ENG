"""P6 지금 화면 가는 길 확인 — proto/house.html 을 harness 길(가짜 Firebase · 죽은 프록시 · 진짜 3D)로 열고 🎯 다트 · 🎳 메뉴 · 🗼 타워 고르기 · 🗼 타워 안 을 찍음.
   python3 cur_p6.py [390x844|820x1180] → B/cur/P6/*.png (계획 단계 확인용 · 저장소는 안 고침)"""
import asyncio, os, sys
os.environ["HY_REAL3D"] = "1"
sys.path.insert(0, '/home/user/HY-ENG/tools/tests')
from harness import ORIGIN, real_errs
from fakefb import fake
from playwright.async_api import async_playwright
B = '/tmp/claude-0/-home-user-HY-ENG/df23b4ce-125e-55ff-abe7-7c90fc0ebc6b/scratchpad/b753/'
OUTD = B + 'cur/P6/'; os.makedirs(OUTD, exist_ok=True)
DEAD = {"server": "http://127.0.0.1:9", "bypass": "127.0.0.1,localhost"}
SZ = (sys.argv[1] if len(sys.argv) > 1 else '390x844').split('x'); W, H = int(SZ[0]), int(SZ[1])
PREP = """()=>{ Object.keys(localStorage).filter(k=>k.startsWith('hyeng_')).forEach(k=>localStorage.removeItem(k));
  localStorage.setItem('hyeng_proto_code', JSON.stringify('MT753')); localStorage.setItem('hyeng_nick','토토'); localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99}));
  localStorage.setItem('hyeng_isle_v5','1'); localStorage.setItem('hyeng_proto_twnight', JSON.stringify(Date.now()+864e5)); }"""
async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy=DEAD, args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        ctx = await br.new_context(viewport={"width": W, "height": H}, device_scale_factor=1.5, has_touch=True, is_mobile=W < 1000, service_workers="block", locale="ko-KR", timezone_id="Asia/Seoul")
        pg = await ctx.new_page(); pg.set_default_timeout(180000); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", fake)
        await pg.goto(ORIGIN + "proto/house.html?isle=1"); await pg.wait_for_timeout(300)
        await pg.evaluate(PREP); await pg.reload(wait_until="load")
        for _ in range(400):
            if await pg.evaluate("()=>!!(window.HOUSE && window.ISLE && window.MG && renderer.info.render.frame>2)"): break
            await pg.wait_for_timeout(250)
        await pg.wait_for_timeout(2500)
        tag = '%d' % W
        # 🎳🎯 메뉴
        await pg.evaluate("()=>MG.enter('bowl', {})"); await pg.wait_for_timeout(3500)
        await pg.screenshot(path=OUTD + 'bowl_menu_%s.png' % tag)
        await pg.evaluate("()=>MG.run.menuGo('dart')"); await pg.wait_for_timeout(2500)
        await pg.screenshot(path=OUTD + 'dart_%s.png' % tag)
        st = await pg.evaluate("()=>({mode:MG.run.mode, n:MG.run.dt.n})")
        await pg.evaluate("()=>MG.exit()"); await pg.wait_for_timeout(1500)
        # 🗼 타워 고르기 창 → 도전(sky)
        await pg.evaluate("()=>HOUSE.towerAsk()"); await pg.wait_for_timeout(1200)
        await pg.screenshot(path=OUTD + 'tower_ask_%s.png' % tag)
        await pg.evaluate("()=>{ document.getElementById('info').classList.remove('on'); HOUSE.twEnterGo('sky'); }")
        for _ in range(80):
            if await pg.evaluate("()=>HOUSE.TW.on"): break
            await pg.wait_for_timeout(250)
        await pg.wait_for_timeout(8000)   # 도움말(7초) 사라진 뒤
        await pg.screenshot(path=OUTD + 'tower_in_%s.png' % tag)
        tw = await pg.evaluate("()=>({on:HOUSE.TW.on, mode:HOUSE.TW.mode, floors:HOUSE.TW.cps.length-1, stars:(HOUSE.TW.stars||[]).length})")
        print('dart', st, 'tower', tw, 'errs', real_errs(errs)[:3])
        await br.close()
asyncio.run(main())

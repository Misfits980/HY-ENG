"""P3 계획용 — 마을 💬 글 칸에 키보드로 쓸 때 내가 걷거나 띄어쓰기가 안 되는지 (저장소 안 고침 · 가짜 Firebase · 죽은 프록시)"""
import asyncio, sys, os, json, math
os.environ["HY_REAL3D"]="1"
sys.path.insert(0, "/home/user/HY-ENG/tools/tests")
from harness import ORIGIN, real_errs
from fakefb import fake
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        br=await p.chromium.launch(proxy={"server":"http://127.0.0.1:9","bypass":"127.0.0.1,localhost"}, args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        ctx=await br.new_context(viewport={"width":1366,"height":900}, device_scale_factor=1, service_workers="block")
        pg=await ctx.new_page(); pg.set_default_timeout(150000)
        await pg.route("**/*", fake)
        await pg.goto(ORIGIN+"proto/house.html?isle=1&perf=off"); await pg.wait_for_timeout(300)
        await pg.evaluate("""()=>{ Object.keys(localStorage).filter(k=>k.startsWith('hyeng_')).forEach(k=>localStorage.removeItem(k)); localStorage.setItem('hyeng_proto_code', JSON.stringify('TOTO7')); localStorage.setItem('hyeng_nick','토토'); localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99})); }""")
        await pg.reload(); await pg.wait_for_timeout(2200)
        await pg.evaluate("()=>ISLE.enter()")
        for _ in range(240):
            try:
                if await pg.evaluate("()=>HOUSE.place()==='isle' && !HOUSE.trip().busy && VLN.on"): break
            except Exception: pass
            await pg.wait_for_timeout(250)
        await pg.wait_for_timeout(1500)
        await pg.evaluate("()=>{ renderer.render=()=>{}; }")
        r0=await pg.evaluate("()=>{ try{ HOUSE.vcOpen(); }catch(e){ return 'noopen '+e; } const t=document.getElementById('vcTxt'); if(!t) return 'notxt'; t.focus(); const P=HOUSE.hero().g.position; window.__p0=[P.x,P.z]; return [document.activeElement===t, getComputedStyle(document.getElementById('vcPane')).display]; }")
        await pg.keyboard.type("wwww dddd", delay=120)
        await pg.wait_for_timeout(400)
        r=await pg.evaluate("()=>{ const P=HOUSE.hero().g.position; return {val:document.getElementById('vcTxt').value, moved:+Math.hypot(P.x-__p0[0],P.z-__p0[1]).toFixed(2)}; }")
        print(json.dumps({"open":r0, **r}, ensure_ascii=False))
        await br.close()
asyncio.run(main())

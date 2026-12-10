"""P2 시안 가는 길 확인 — 🎯 오늘의 미션 상자 화면 (저장소 안 고침 · 바깥 막힘)"""
import asyncio, sys
sys.path.insert(0, '/tmp/claude-0/-home-user-HY-ENG/df23b4ce-125e-55ff-abe7-7c90fc0ebc6b/scratchpad/b753')
from mockkit import *
async def main():
    async with game(390, 844) as pg:
        n = await pg.evaluate("()=>{ DM.list().forEach(m=>{ if(!m.done) DM.add(m.k, m.goal); }); return DM.list().filter(m=>m.done).length; }")
        await pg.wait_for_selector("#dmBtn", state="visible", timeout=20000); await pg.locator("#dmBtn").click()
        await pg.wait_for_selector("#dmView .dmCh", state="visible", timeout=10000); await pg.wait_for_timeout(400)
        t = await pg.evaluate("()=>{ const c=document.querySelector('#dmView .dmChest'); return c ? c.innerText.slice(0,120) : null; }")
        print("done", n, "chest", t)
        await pg.screenshot(path='/tmp/claude-0/-home-user-HY-ENG/df23b4ce-125e-55ff-abe7-7c90fc0ebc6b/scratchpad/b753/plan/P2/dm_now_390.png')
asyncio.run(main())

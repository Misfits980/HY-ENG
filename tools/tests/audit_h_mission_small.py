"""(v754 P2 2-2 H) 작은 휴대폰(360×640)에서 🎯 오늘의 미션 창을 열면 아래 「닫기」·「📊 이달의 나」가 화면 밖이고 굴릴 수도 없어 못 닫는지

   무엇을 보나 (가짜 서버만 · 바깥 막음): 360×640 휴대폰 · 첫 화면 🎯 미션 단추 진짜 터치 → 창 안을 손가락으로 위로 밀기(진짜 터치 스크롤 흉내 = 마우스 휠)
   → 「닫기」가 화면 안으로 들어오는지 · 진짜 터치로 눌러 창이 닫히는지 (tour738 small 에서 찾음)
   버그가 있으면: 「BAD 360×640 미션 창 「닫기」가 화면 밖(아래 끝 …) · 창 안이 굴러가지 않음」 · exit 1 / 고쳐지면 「OK …」 · exit 0
   쓰는 법: cd tools/tests && timeout 300 python3 audit_h_mission_small.py"""
import asyncio, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from playwright.async_api import async_playwright

async def main():
    bad = []; errs = []
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9", "bypass": "127.0.0.1,localhost"})
        for w, h in ((360, 640), (390, 844)):
            ctx = await br.new_context(viewport={"width": w, "height": h}, service_workers="block", is_mobile=True, has_touch=True)
            await ctx.add_init_script("window.HY_FB_LOCAL=true;")
            pg = await ctx.new_page(); pg.on("pageerror", lambda e: errs.append(str(e)))
            await boot(pg)
            await pg.evaluate("()=>{ const b=document.getElementById('btnNewsOk'); if(b && b.offsetParent) b.click(); }"); await pg.wait_for_timeout(400)
            await pg.locator("#dmBtn").tap(); await pg.wait_for_timeout(900)
            cl = pg.locator("#dmView button", has_text="닫기").first
            if not await cl.count(): print("시험 준비 실패 — 미션 창이 안 열림"); await br.close(); sys.exit(2)
            box0 = await cl.bounding_box()
            # 창 안 가운데에서 위로 밀기(휠) 몇 번
            await pg.mouse.move(w / 2, h * 0.6)
            for _ in range(6): await pg.mouse.wheel(0, 300); await pg.wait_for_timeout(120)
            box = await cl.bounding_box()
            inside = box and box["y"] >= 0 and box["y"] + box["height"] <= h
            if inside:
                await cl.tap(); await pg.wait_for_timeout(600)
            gone = await pg.evaluate("()=>!document.getElementById('dmView')")
            print("   %dx%d 닫기 처음 %s → 밀고 난 뒤 %s · 닫힘 %s" % (w, h, box0 and int(box0['y']), box and int(box['y']), gone), flush=True)
            if not (inside and gone):
                bad.append("%d×%d 미션 창 「닫기」가 화면 밖(위치 y=%s · 화면 높이 %d) · 창 안을 밀어도 안 올라옴 → 아래(상자 · 📊 이달의 나 · 닫기)를 못 누름 (바깥 여백 16px 을 누르면 닫히기는 함)" % (w, h, box and int(box["y"]), h))
            await ctx.close()
        await br.close()
    print("errs", real_errs(errs)[:5])
    if bad:
        for b in bad: print("BAD " + b)
        sys.exit(1)
    print("OK 작은 휴대폰에서도 미션 창을 밀어 「닫기」를 누를 수 있음"); sys.exit(0)

if __name__ == "__main__":
    asyncio.run(main())

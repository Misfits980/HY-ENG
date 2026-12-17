"""(v754 P2 2-3) 알고 있는 작은 것 — ⑦ 360 컬러팡 이름표 겹침
   진짜 3D(swiftshader) · My Town 오락실 🃏 컬러팡 혼자 하기(자리 3) · 360×640 · 390×844 세로
   이름표 셋(.cpPlate .nm 상자)이 서로 겹치지 않고 4px 이상 떨어졌는지 (cp740 과 같은 여는 법)
   (④⑤⑥ My Town 채팅 띠 · 💬 안 읽은 수 · 유치부 말풍선은 P4 에서 고침 — 이 시험은 ⑦ 만)
   쓰는 법: cd tools/tests && timeout 600 python3 small753.py"""
import asyncio, sys, os, json
os.environ["HY_REAL3D"] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from fakefb import fake
from playwright.async_api import async_playwright
OUTD = OUT + "small753/"; os.makedirs(OUTD, exist_ok=True)

BOX = """()=>[...document.querySelectorAll('#cpHud .cpPlate')].filter(e=>e.style.display!=='none').map(e=>{ const r=e.querySelector('.nm').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]; })"""

def gap(a, b):
    dx = max(b[0] - a[2], a[0] - b[2]); dy = max(b[1] - a[3], a[1] - b[3])
    return max(dx, dy)   # 둘 중 하나라도 떨어져 있으면 양수

async def main():
    bad = []; errs = []
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        for w, h in ((360, 640), (390, 844)):
            ctx = await br.new_context(viewport={"width": w, "height": h}, is_mobile=True, has_touch=True, service_workers="block")
            pg = await ctx.new_page(); pg.on("pageerror", lambda e: errs.append(str(e)[:160]))
            await pg.route("**/*", fake); await pg.goto(ORIGIN + "proto/house.html?isle=1"); await pg.wait_for_timeout(300)
            await pg.evaluate("()=>{ localStorage.setItem('hyeng_proto_code', JSON.stringify('SM753A')); localStorage.setItem('hyeng_nick','새싹이'); localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99})); localStorage.setItem('hyeng_isle_v5','1'); }")
            await pg.reload(); await pg.wait_for_timeout(2600)
            for t in range(3):
                await pg.evaluate("()=>{ if(!MG.on) MG.enter('card',{}); }")
                for _ in range(60):
                    if await pg.evaluate("()=>!!(MG.on && MG.run && MG.run.ready)"): break
                    await pg.wait_for_timeout(200)
                if await pg.evaluate("()=>!!(MG.on && MG.run && MG.run.ready)"): break
            await pg.evaluate("()=>{ MG.run.menuGo('solo'); }"); await pg.wait_for_timeout(2500)
            B = await pg.evaluate(BOX)
            await pg.screenshot(path=OUTD + "cp_%dx%d.png" % (w, h))
            gs = [gap(B[i], B[j]) for i in range(len(B)) for j in range(i + 1, len(B))]
            print("   %d×%d 이름표 %s · 사이 %s" % (w, h, B, gs), flush=True)
            if len(B) < 3: bad.append("%d×%d 이름표가 %d개만 보임" % (w, h, len(B)))
            elif min(gs) < 4: bad.append("%d×%d 컬러팡 이름표가 겹치거나 4px 안으로 붙음 (가장 가까운 %dpx) %s" % (w, h, min(gs), B))
            await ctx.close()
        await br.close()
    print("errs", errs[:3])
    if bad:
        for b in bad: print("BAD " + b)
        sys.exit(1)
    print("OK 360·390 세로에서 컬러팡 이름표 셋이 겹치지 않음"); sys.exit(0)

if __name__ == "__main__":
    asyncio.run(main())

"""(v754 P2 2-2 G) 🏝 My Town — 곳(섬 ↔ 내 방 ↔ 마당)을 10번 오가면 그림 메모리(도형·그림)·JS 메모리·타이머가 쌓이는지

   무엇을 보나 (진짜 3D swiftshader · 가짜 서버만 · 바깥 막음):
   패드(820×1180)로 My Town(house.html?isle=1)을 켬 → 섬에서 시작 → HOUSE.go 로 「내 방 → 섬 → 마당 → 섬」 한 바퀴 × 10
   (지도에서 고르기와 같은 함수 · 페이드 끝까지 기다림) · 바퀴마다: three.js renderer.info(도형·그림·셰이더 수) · 쓰레기 치운 뒤 JS 힙(CDP) · DOM 수 · setInterval 수
   버그가 있으면: 2번째 바퀴 → 10번째 바퀴 사이에 도형 +40 · 그림 +20 · 힙 +8MB · setInterval +3 넘게 늘면 「BAD …」 · exit 1
   없으면 「OK …」 · exit 0 · 숫자는 out/audit_g_town_inout.json
   쓰는 법: cd tools/tests && timeout 1200 python3 audit_g_town_inout.py"""
import asyncio, sys, os, json
os.environ["HY_REAL3D"] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from listen_count import COUNT_INIT
from playwright.async_api import async_playwright

M = """()=>{ const r=HOUSE.renderer, i=r && r.info; return {geo:i ? i.memory.geometries : -1, tex:i ? i.memory.textures : -1, prog:i && i.programs ? i.programs.length : -1,
  dom:document.getElementsByTagName('*').length, iv:window.__cnt ? window.__cnt().iv : -1, L:window.__cnt ? window.__cnt().L : -1, place:HOUSE.place()}; }"""

async def main():
    bad = []; errs = []; rows = []
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"], proxy={"server": "http://127.0.0.1:9", "bypass": "127.0.0.1,localhost"})
        ctx = await br.new_context(viewport={"width": 820, "height": 1180}, has_touch=True, service_workers="block")
        await ctx.add_init_script(COUNT_INIT)
        pg = await ctx.new_page(); pg.set_default_timeout(120000)
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", route); await pg.goto(ORIGIN + "proto/house.html?isle=1"); await pg.wait_for_timeout(3000)
        cdp = await ctx.new_cdp_session(pg)
        async def heap():
            await cdp.send("HeapProfiler.collectGarbage"); await pg.wait_for_timeout(200)
            u = await cdp.send("Runtime.getHeapUsage"); return round(u["usedSize"] / 1048576, 1)
        keys = await pg.evaluate("()=>{ try{ HOUSE.setWx(false); }catch(e){} return Object.keys(window.PL || {}).length ? Object.keys(PL) : null; }")
        loop = ["room", "isle", "yard", "isle"]
        async def go(k):
            await pg.evaluate("(k)=>HOUSE.go(k)", k)
            for _ in range(60):
                await pg.wait_for_timeout(200)
                st = await pg.evaluate("()=>({p:HOUSE.place(), busy:HOUSE.trip ? HOUSE.trip().busy : false})")
                if st["p"] == k and not st["busy"]: break
            await pg.wait_for_timeout(700)
        start = await pg.evaluate("()=>HOUSE.place()")
        if start != "isle":
            await go("isle")
        for c in range(10):
            for k in loop: await go(k)
            m = await pg.evaluate(M); m["heap"] = await heap(); m["n"] = c + 1; rows.append(m)
            print("   바퀴 %2d: 도형 %d · 그림 %d · 셰이더 %d · 힙 %.1fMB · DOM %d · setInterval %d · 리스너 %d · 지금 %s" % (c + 1, m["geo"], m["tex"], m["prog"], m["heap"], m["dom"], m["iv"], m["L"], m["place"]), flush=True)
        await br.close()
    json.dump(rows, open(OUT + "audit_g_town_inout.json", "w"), ensure_ascii=False, indent=1)
    a, b = rows[1], rows[-1]
    if b["geo"] - a["geo"] > 40: bad.append("곳을 오갈수록 도형(geometry)이 쌓임 %d → %d" % (a["geo"], b["geo"]))
    if b["tex"] - a["tex"] > 20: bad.append("곳을 오갈수록 그림(texture)이 쌓임 %d → %d" % (a["tex"], b["tex"]))
    if b["heap"] - a["heap"] > 8: bad.append("곳을 오갈수록 JS 힙이 늘어남 %.1f → %.1f MB" % (a["heap"], b["heap"]))
    if b["iv"] - a["iv"] > 3: bad.append("곳을 오갈수록 setInterval 이 쌓임 %d → %d" % (a["iv"], b["iv"]))
    if b["L"] - a["L"] > 6: bad.append("곳을 오갈수록 window/document 리스너가 쌓임 %d → %d" % (a["L"], b["L"]))
    print("errs", errs[:5])
    if bad:
        for x in bad: print("BAD " + x)
        sys.exit(1)
    print("OK My Town 곳을 10바퀴 오가도 도형·그림·힙·타이머가 쌓이지 않음 (2→10바퀴: 도형 %+d · 그림 %+d · 힙 %+.1fMB · setInterval %+d)" % (b["geo"] - a["geo"], b["tex"] - a["tex"], b["heap"] - a["heap"], b["iv"] - a["iv"]))
    sys.exit(0)

if __name__ == "__main__":
    asyncio.run(main())

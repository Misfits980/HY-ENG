# perf738 의 「첫 화면까지」(start)만 — 죽은 프록시 · 서비스 워커 막음 · CPU 4배 느리게. 저장소는 읽기만.
import asyncio, sys, os, json, time
sys.path.insert(0, "/home/user/HY-ENG/tools/tests")
from harness import route, ORIGIN, real_errs
from playwright.async_api import async_playwright
RATE = float(os.environ.get("HY_CPU", "4")); N = int(os.environ.get("N", "2"))
INIT = """(()=>{ window.__lt=[]; try{ new PerformanceObserver(l=>{ l.getEntries().forEach(e=>__lt.push(e.duration)); }).observe({type:'longtask', buffered:true}); }catch(e){} })();"""
async def one(br):
    ctx = await br.new_context(viewport={"width": 1024, "height": 768}, service_workers="block")
    await ctx.add_init_script("window.HY_FB_LOCAL=true;" + INIT)
    pg = await ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
    cdp = await ctx.new_cdp_session(pg); await cdp.send("Emulation.setCPUThrottlingRate", {"rate": RATE})
    await pg.route("**/*", route)
    t0 = time.time(); await pg.goto(ORIGIN + "index.html")
    await pg.wait_for_function("()=>document.getElementById('scStart') && document.getElementById('scStart').classList.contains('on')", timeout=120000)
    ready = time.time() - t0
    await pg.wait_for_timeout(1500)
    s = await pg.evaluate("""()=>{ const lt=window.__lt||[]; const B=window.HY_BOOT||{}; const n=performance.getEntriesByType('navigation')[0]||{};
      return {longN:lt.length, longMs:Math.round(lt.reduce((a,b)=>a+b,0)), maxLong:Math.round(Math.max(0,...lt)), at:B.at, dcl:Math.round(n.domContentLoadedEventEnd||0), load:Math.round(n.loadEventEnd||0), heapMB: performance.memory ? +(performance.memory.usedJSHeapSize/1e6).toFixed(1) : null}; }""")
    s["readyS"] = round(ready, 2); s["errs"] = real_errs(errs)[:2]
    await ctx.close(); return s
async def main():
    out = []
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9", "bypass": "127.0.0.1,localhost"})
        for i in range(N):
            s = await one(br); out.append(s); print(json.dumps(s, ensure_ascii=False), flush=True)
        await br.close()
    json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "first753_v752.json"), "w"), ensure_ascii=False, indent=1)
asyncio.run(main())

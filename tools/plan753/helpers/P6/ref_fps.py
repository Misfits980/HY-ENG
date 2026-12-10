"""기준 재기 — 카트 빈 트랙과 같은 흉내(옛 아이패드 · CPU 4배 · swiftshader · 진짜 three r128)로 지금 My Town 섬 · 🟦 발판 게임 · 💦 물총 아레나 fps.
   (지금 게임이 실제 옛 아이패드에서 돌아가니 「같은 흉내에서 지금 것보다 가벼운가」로 카트를 판단하려고) — 바깥 연결은 죽은 프록시."""
import asyncio, os, sys, json, time
os.environ["HY_REAL3D"] = "1"
sys.path.insert(0, '/home/user/HY-ENG/tools/tests')
from harness import ORIGIN, real_errs
from fakefb import fake
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
DEAD = {"server": "http://127.0.0.1:9", "bypass": "127.0.0.1,localhost"}
OLDUA = "Mozilla/5.0 (iPad; CPU OS 15_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.6 Mobile/15E148 Safari/604.1"
RATE = float(os.environ.get("HY_CPU", "4")); SECS = 8000
GAPS = """()=>new Promise(res=>{ const G=[]; let last=0, stop=false; const tk=t=>{ if(stop) return; if(last) G.push(t-last); last=t; requestAnimationFrame(tk); }; requestAnimationFrame(tk);
  setTimeout(()=>{ stop=true; const S=G.slice().sort((a,b)=>a-b), q=p=>S.length?+S[Math.min(S.length-1,Math.floor(S.length*p))].toFixed(1):null, s=G.reduce((a,b)=>a+b,0);
    res({frames:G.length, fps:G.length?+(1000*G.length/s).toFixed(1):0, gapP50:q(.5), gapP95:q(.95), calls:renderer.info.render.calls, tri:renderer.info.render.triangles, pr:renderer.getPixelRatio()}); }, %d); })""" % SECS
async def main():
    out = {}
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy=DEAD, args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        ctx = await br.new_context(viewport={"width": 768, "height": 1024}, device_scale_factor=2, is_mobile=True, has_touch=True, service_workers="block", user_agent=OLDUA)
        await ctx.add_init_script("Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>4});")
        pg = await ctx.new_page(); pg.set_default_timeout(240000); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", fake)
        await pg.goto(ORIGIN + "proto/house.html?isle=1"); await pg.wait_for_timeout(300)
        await pg.evaluate("()=>{ Object.keys(localStorage).filter(k=>k.startsWith('hyeng_')).forEach(k=>localStorage.removeItem(k)); localStorage.setItem('hyeng_proto_code', JSON.stringify('MT753')); localStorage.setItem('hyeng_nick','토토'); localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99})); localStorage.setItem('hyeng_isle_v5','1'); }")
        cdp = await ctx.new_cdp_session(pg)
        if RATE > 1: await cdp.send("Emulation.setCPUThrottlingRate", {"rate": RATE})
        t0 = time.time(); await pg.reload(wait_until="load")
        for _ in range(600):
            if await pg.evaluate("()=>!!(window.HOUSE && window.ISLE && window.renderer && renderer.info.render.frame>2)"): break
            await pg.wait_for_timeout(200)
        print("boot", round(time.time() - t0, 1), "s", flush=True)
        if await pg.evaluate("()=>HOUSE.place()") != "isle":
            await pg.evaluate("()=>ISLE.enter()")
            for _ in range(300):
                try:
                    if await pg.evaluate("()=>HOUSE.place()==='isle' && !HOUSE.trip().busy"): break
                except Exception: pass
                await pg.wait_for_timeout(250)
        await pg.wait_for_timeout(4000)
        # 섬 — 가만히 서 있음(가만히면 안 그리는 곳이 있어 걷게 함)
        await pg.evaluate("()=>{ try{ const h=HOUSE.hero(); window.__wk=setInterval(()=>{ try{ h.g.position.x+=0.02; dirty=true; }catch(e){} }, 50); }catch(e){} }")
        out["isle"] = await pg.evaluate(GAPS); print("isle", out["isle"], flush=True)
        await pg.evaluate("()=>clearInterval(window.__wk)")
        await pg.screenshot(path=os.path.join(HERE, "ref_isle_old.png"))
        for k in ("grid", "arena"):
            ok = await pg.evaluate("(k)=>{ try{ return MG.enter(k, {}); }catch(e){ return 'ERR '+e; } }", k)
            await pg.wait_for_timeout(6000)
            st = await pg.evaluate("()=>({on:MG.on, k:MG.k, run:!!MG.run})")
            out[k] = await pg.evaluate(GAPS); out[k]["enter"] = ok; out[k]["st"] = st; print(k, out[k], flush=True)
            await pg.screenshot(path=os.path.join(HERE, "ref_%s_old.png" % k))
            await pg.evaluate("()=>{ try{ MG.exit(); }catch(e){} }"); await pg.wait_for_timeout(2500)
        out["errs"] = real_errs(errs)[:5]
        await br.close()
    json.dump(out, open(os.path.join(HERE, "ref_fps_cpu%g.json" % RATE), "w"), ensure_ascii=False, indent=1)
asyncio.run(main())

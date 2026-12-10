"""꼬마 카트 빈 트랙 fps — 옛 아이패드 흉내(mtperf 방식: 768x1024 · dsf2 · 사파리15 UA · 코어4 · CPU 느리게 · swiftshader · 진짜 three r128)
   바깥 연결은 죽은 프록시로 막음. 저장소는 읽기만(three.min.js).
   python3 kart_fps.py [rate=4] [secs=10]"""
import asyncio, os, sys, json, time
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
SITE = '/home/user/HY-ENG'
ORIGIN = 'https://misfits980.github.io/HY-ENG/'
DEAD = {"server": "http://127.0.0.1:9", "bypass": "127.0.0.1,localhost"}
OLDUA = "Mozilla/5.0 (iPad; CPU OS 15_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.6 Mobile/15E148 Safari/604.1"
RATE = float(sys.argv[1]) if len(sys.argv) > 1 else 4.0
SECS = float(sys.argv[2]) if len(sys.argv) > 2 else 10.0
CASES = [  # 이름, 쿼리, 기기
    ("old_k6", "pr=1&k=6", "old"),
    ("old_k6_noaa", "pr=1&k=6&aa=0", "old"),
    ("old_k6_nodeco", "pr=1&k=6&deco=0", "old"),
    ("old_empty", "pr=1&k=1&deco=0", "old"),
    ("pad_k6_pr15", "pr=1.5&k=6", "pad"),
    ("old_k6_pr075", "pr=0.75&k=6", "old"),
    ("old_k6_cpu1", "pr=1&k=6", "old1"),
]
if len(sys.argv) > 3: CASES = [c for c in CASES if c[0] in sys.argv[3].split(',')]
async def route(r):
    url = r.request.url
    if url.startswith(ORIGIN):
        p = url[len(ORIGIN):].split('?')[0]
        if p == '__p6/kart_blank.html': return await r.fulfill(path=os.path.join(HERE, 'kart_blank.html'), content_type='text/html')
        if p == '__p6/three.min.js': return await r.fulfill(path=os.path.join(SITE, 'three.min.js'), content_type='text/javascript')
    return await r.abort()
async def main():
    res = {}
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy=DEAD, args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        for name, q, dev in CASES:
            old = dev.startswith('old')
            ctx = await br.new_context(viewport={"width": 768, "height": 1024} if old else {"width": 820, "height": 1180}, device_scale_factor=2, is_mobile=old, has_touch=True,
                                       service_workers='block', **({"user_agent": OLDUA} if old else {}))
            await ctx.add_init_script("Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>%d});" % (4 if old else 8))
            pg = await ctx.new_page(); errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
            await pg.route('**/*', route)
            cdp = await ctx.new_cdp_session(pg)
            rate = RATE if dev == 'old' else 1
            if rate > 1: await cdp.send("Emulation.setCPUThrottlingRate", {"rate": rate})
            await pg.goto(ORIGIN + '__p6/kart_blank.html?' + q)
            await pg.wait_for_timeout(3000)
            await pg.evaluate("()=>__reset()")
            t0 = time.time(); await pg.wait_for_timeout(int(SECS * 1000)); el = time.time() - t0
            r = await pg.evaluate("""()=>{ const F=__F.slice(1).sort((a,b)=>a-b), q=p=>F.length?+F[Math.min(F.length-1,Math.floor(F.length*p))].toFixed(1):null, s=F.reduce((a,b)=>a+b,0);
              return {frames:F.length, fps:F.length? +(1000*F.length/s).toFixed(1):0, gapP50:q(.5), gapP95:q(.95), gapMax:q(.999), js:+__js().avg.toFixed(2),
                      draws:renderer.info.render.calls, tri:renderer.info.render.triangles, pr:renderer.getPixelRatio(), gl:(()=>{ try{ const g=renderer.getContext(), e=g.getExtension('WEBGL_debug_renderer_info'); return e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):'?'; }catch(e){ return '?'; } })()}; }""")
            r.update(name=name, q=q, dev=dev, cpu=rate, secs=round(el, 1), errs=errs[:3])
            print(json.dumps(r, ensure_ascii=False), flush=True)
            res[name] = r
            if name == 'old_k6': await pg.screenshot(path=os.path.join(HERE, 'kart_blank_old.png'))
            if rate > 1: await cdp.send("Emulation.setCPUThrottlingRate", {"rate": 1})
            await ctx.close()
        await br.close()
    out = os.path.join(HERE, 'kart_fps_cpu%g.json' % RATE)
    json.dump(res, open(out, 'w'), ensure_ascii=False, indent=1); print('→', out)
asyncio.run(main())

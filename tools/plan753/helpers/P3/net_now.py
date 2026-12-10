"""P3 계획용 측정 (저장소 안 고침) — 지금(v752) My Town 섬에서
   ① 내 자리 보내기(PUT /hy/day/i5<날>/<코드>/p) 횟수: 가만히 9초 · 조이스틱으로 빙글빙글 걷기 8초
   ② 조이스틱 누름 → 화면에 내가 움직인 첫 그림 ms (보통 CPU · CPU 4배 느리게)
   ③ 손 뗌 → 내가 멈춘 그림 ms · 뗀 뒤 더 간 거리 · 카메라가 따라와 멈추기까지 ms
   ④ 키보드: 한글 입력 상태(key='ㅈ', code='KeyW') vs 영어(key='w')
   바깥 연결 막기: 죽은 프록시 + 서비스 워커 막기 · 가짜 Firebase(fakefb) · 결과 = 이 폴더 net_now.json
   쓰는 법: PYTHONDONTWRITEBYTECODE=1 python3 net_now.py"""
import asyncio, sys, os, json, time, math
os.environ["HY_REAL3D"] = "1"
REPO_T = "/home/user/HY-ENG/tools/tests"
sys.path.insert(0, REPO_T)
from harness import ORIGIN, real_errs
from fakefb import fake
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
LOG = []

async def counting(r):
    u = r.request.url
    if "firebasedatabase.app" in u and r.request.method in ("PUT", "PATCH", "DELETE") and "/hy/day/" in u:
        LOG.append([time.time(), r.request.method, u.split(".app", 1)[1].split("?")[0], r.request.post_data or ""])
    return await fake(r)

HOOK = """()=>{ const H=HOUSE.hero(), P=H.g.position; window.__L={press:[], rel:[]};
  document.addEventListener('pointerdown', e=>{ if(!e.target.closest || !e.target.closest('#ijoy')) return; __L.cur={ets:e.timeStamp, p0:[P.x,P.z], first:null}; __L.press.push(__L.cur); }, true);
  document.addEventListener('pointerup', e=>{ __L.rc={ets:e.timeStamp, p0:[P.x,P.z], stop:null, cam:null, frames:0}; __L.rel.push(__L.rc); }, true);
  const od=TOON.draw; TOON.draw=function(){ const r=od.apply(this, arguments), t=performance.now();
    const c=__L.cur; if(c && c.first==null && Math.hypot(P.x-c.p0[0],P.z-c.p0[1])>1e-4) c.first=t;
    const q=__L.rc; if(q){ q.frames++; if(q.stop==null && !H.moving){ q.stop=t; q.slide=Math.hypot(P.x-q.p0[0],P.z-q.p0[1]); }
      if(q.cam==null && Math.hypot(camC.x-P.x, camC.z-P.z)<0.03) q.cam=t; }
    return r; }; return true; }"""

async def main():
    out = {}
    errs = []
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9", "bypass": "127.0.0.1,localhost"},
                                     args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        ctx = await br.new_context(viewport={"width": 820, "height": 1180}, device_scale_factor=1, service_workers="block")
        pg = await ctx.new_page(); pg.set_default_timeout(150000)
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", counting)
        await pg.goto(ORIGIN + "proto/house.html?isle=1&perf=off"); await pg.wait_for_timeout(300)
        await pg.evaluate("""()=>{ Object.keys(localStorage).filter(k=>k.startsWith('hyeng_')).forEach(k=>localStorage.removeItem(k));
            localStorage.setItem('hyeng_proto_code', JSON.stringify('TOTO7')); localStorage.setItem('hyeng_nick','토토'); localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99})); }""")
        await pg.reload(); await pg.wait_for_timeout(2200)
        await pg.evaluate("()=>ISLE.enter()")
        for _ in range(240):
            try:
                if await pg.evaluate("()=>HOUSE.place()==='isle' && !HOUSE.trip().busy && VLN.on"): break
            except Exception: pass
            await pg.wait_for_timeout(250)
        await pg.wait_for_timeout(3000)
        out["vlnPath"] = await pg.evaluate("()=>VLN.path")
        await pg.evaluate(HOOK)
        # ① 가만히
        LOG.clear(); t0 = time.time(); await pg.wait_for_timeout(9000); t1 = time.time()
        idle = [l for l in LOG if l[2].endswith("/p.json")]
        out["idle"] = {"sec": round(t1 - t0, 1), "puts": len(idle), "perSec": round(len(idle) / (t1 - t0), 2)}
        # ① 걷기: 조이스틱을 빙글빙글 (벽에 막혀 안 보내는 일이 없게)
        box = await pg.evaluate("()=>{ const r=document.getElementById('ijoy').getBoundingClientRect(); return [r.left+r.width/2, r.top+r.height/2, r.width]; }")
        cx, cy, w = box; out["joyBox"] = {"cx": cx, "cy": cy, "w": w}
        await pg.mouse.move(cx, cy); await pg.mouse.down(); LOG.clear(); t0 = time.time()
        k = 0
        while time.time() - t0 < 8:
            a = k * 0.25; await pg.mouse.move(cx + math.sin(a) * w * 0.33, cy - math.cos(a) * w * 0.33); k += 1
            await pg.wait_for_timeout(100)
        t1 = time.time(); await pg.mouse.up()
        walk = [l for l in LOG if l[2].endswith("/p.json")]
        out["walk"] = {"sec": round(t1 - t0, 1), "puts": len(walk), "perSec": round(len(walk) / (t1 - t0), 2),
                       "bodySample": [l[3] for l in walk[:3]], "bodyLen": [len(l[3]) for l in walk[:8]]}
        await pg.wait_for_timeout(1500)
        # ②③ 누름 → 첫 움직임 · 뗌 → 멈춤 (보통 CPU 5번, CPU 4배 5번)
        async def presses(n, tag):
            res = []
            for i in range(n):
                await pg.mouse.move(cx + (1 if i % 2 else -1) * w * 0.33, cy - w * 0.1); await pg.wait_for_timeout(300); await pg.mouse.down()   # 처음 누른 자리가 곧 방향 (누름 → 움직임만 잼)
                await pg.wait_for_timeout(1400); await pg.mouse.up(); await pg.wait_for_timeout(2600)
            L = await pg.evaluate("()=>({press:__L.press.slice(-%d).map(c=>c.first==null?null:+(c.first-c.ets).toFixed(1)), rel:__L.rel.slice(-%d).map(q=>({stopMs:q.stop==null?null:+(q.stop-q.ets).toFixed(1), slide:q.slide==null?null:+q.slide.toFixed(3), camMs:q.cam==null?null:+(q.cam-q.ets).toFixed(0), frames:q.frames}))})" % (n, n))
            fps = await pg.evaluate("()=>new Promise(res=>{ const G=[]; let l=0; const f=t=>{ if(l) G.push(t-l); l=t; if(G.length<40) requestAnimationFrame(f); else res(+(G.reduce((a,b)=>a+b,0)/G.length).toFixed(1)); }; requestAnimationFrame(f); })")
            return {"tag": tag, "rafMs": fps, **L}
        out["lat_cpu1"] = await presses(5, "cpu1")
        cdp = await ctx.new_cdp_session(pg); await cdp.send("Emulation.setCPUThrottlingRate", {"rate": 4})
        out["lat_cpu4"] = await presses(4, "cpu4")
        await cdp.send("Emulation.setCPUThrottlingRate", {"rate": 1})
        # ④ 키보드 (한글 입력 상태 = key 가 한글 자모 · code 는 KeyW)
        async def key(k, code):
            p0 = await pg.evaluate("()=>{ const P=HOUSE.hero().g.position; return [P.x,P.z]; }")
            await pg.evaluate("([k,c])=>dispatchEvent(new KeyboardEvent('keydown',{key:k, code:c, bubbles:true}))", [k, code])
            await pg.wait_for_timeout(700)
            await pg.evaluate("([k,c])=>dispatchEvent(new KeyboardEvent('keyup',{key:k, code:c, bubbles:true}))", [k, code])
            await pg.wait_for_timeout(400)
            p1 = await pg.evaluate("()=>{ const P=HOUSE.hero().g.position; return [P.x,P.z]; }")
            return round(math.hypot(p1[0] - p0[0], p1[1] - p0[1]), 3)
        out["key_ko_W"] = await key("ㅈ", "KeyW")
        out["key_en_w"] = await key("w", "KeyW")
        out["key_ArrowUp"] = await key("ArrowUp", "ArrowUp")
        # 키를 누른 채 창이 포커스를 잃으면(blur) 계속 걷는지
        p0 = await pg.evaluate("()=>{ const P=HOUSE.hero().g.position; return [P.x,P.z]; }")
        await pg.evaluate("()=>{ dispatchEvent(new KeyboardEvent('keydown',{key:'d', code:'KeyD', bubbles:true})); dispatchEvent(new Event('blur')); }")
        await pg.wait_for_timeout(1500)
        p1 = await pg.evaluate("()=>{ const P=HOUSE.hero().g.position; return [P.x,P.z]; }")
        out["key_blur_keepsWalking"] = round(math.hypot(p1[0] - p0[0], p1[1] - p0[1]), 3)
        await pg.evaluate("()=>dispatchEvent(new KeyboardEvent('keyup',{key:'d', code:'KeyD', bubbles:true}))")
        out["errs"] = real_errs(errs)[:5]
        await br.close()
    json.dump(out, open(os.path.join(HERE, "net_now.json"), "w"), ensure_ascii=False, indent=1)
    print(json.dumps(out, ensure_ascii=False, indent=1))

asyncio.run(main())

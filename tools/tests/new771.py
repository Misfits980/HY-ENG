"""(v771 시안) 새 기믹 다섯 — 사용자 12-28 「새기믹도 짜봐 이참에 그리고 참신했으면좋겠어」
  규칙을 아는 선수(smart)는 8번 중 6번 넘게 · 앞으로만 달리거나(run) 점프만 하는(dumb) 선수는 3번 이하 (nwplay.js)
  아직 구역 모음에 안 들어감: ZN.pool 에 있으면 안 됨 (사용자가 고른 뒤 넣기)"""
import asyncio, sys, os
os.environ["HY_REAL3D"] = "1"
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
from harness import *
from tower2_754 import boot
from playwright.async_api import async_playwright
async def main():
    bad = 0; tot = {}
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"], proxy={"server": "http://127.0.0.1:9", "bypass": "127.0.0.1,localhost"})
        c, pg, e = await boot(br, 390, 844); E = pg.evaluate; await E("()=>{ HOUSE.setWx(false); HOUSE.TW.seed='2026-12-26'; HOUSE.TW.t2wind='calm'; HOUSE.twEnterGo('t2c'); }")
        await pg.wait_for_function("()=>HOUSE.place()==='tower' && HOUSE.TW.on && !!HOUSE.TW.t2", timeout=60000); await E("()=>{ window.TW=HOUSE.TW; window.requestAnimationFrame=()=>1; }"); await E(open(os.path.join(D, "nwplay.js"), encoding="utf-8").read())
        pools = await E("()=>[].concat(...TW2.ZN.map(z=>z.pool))")
        for z, k in ((1, "flip"), (1, "cannon"), (2, "penguin"), (2, "mugung"), (3, "echo")):
            its = await E("([z,k])=>NWL(z,k)", [z, k]); R = {"smart": [], "run": [], "dumb": []}
            for it in its:
                for how in R:
                    r = await E("async([it,how])=>{ const o=[]; for(let i=1;i<=8;i++) o.push((await NWP(it,{how,rnd:i,clk:i*2.37,max:how==='smart'?40:25,one:true})).ok); return o.reduce((a,b)=>a+b,0); }", [it, how]); R[how].append(r)
            ok = len(its) >= 3 and min(R["smart"]) >= 6 and max(R["run"] + R["dumb"]) <= 3 and k not in pools; bad += 0 if ok else 1
            print(("OK  " if ok else "BAD ") + f"{k} 칸 {len(its)} · 규칙대로 {R['smart']} · 달리기만 {R['run']} · 점프만 {R['dumb']} (8번 중)", flush=True)
        e2 = [x for x in e if "ERR_" not in str(x) and "Failed to load" not in str(x)]; bad += 1 if e2 else 0; print(("BAD " if e2 else "OK  ") + f"오류 {e2[:2]}"); await br.close()
    print("BAD:", bad); sys.exit(1 if bad else 0)
asyncio.run(main())

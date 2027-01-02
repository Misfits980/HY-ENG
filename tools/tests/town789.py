# (v789) 마을: 🍔 변신 숨바꼭질 집(예전 OX 자리) · 도망 다니는 음식 친구들 · 눈밭 놀이 흔적 · 빈 땅 팻말
import os, sys, asyncio
os.environ["HY_REAL3D"] = "1"
from harness import *
from draw635 import boot
from playwright.async_api import async_playwright
BAD = []
def ck(n, ok, x=""):
    print(("OK  " if ok else "BAD ") + n, x)
    if not ok: BAD.append(n)

async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        ctx, pg, errs = await boot(br, "포포", "TOWN7", vp={"width": 900, "height": 700}, isle=False); pg.set_default_timeout(120000)
        pe = []; pg.on("pageerror", lambda e: pe.append(str(e)[:200]))
        await pg.add_init_script("window.__w=[]; (()=>{ const w=console.warn; console.warn=(...a)=>{ __w.push(a.map(String).join(' ').slice(0,200)); w(...a); }; })()")
        await pg.goto(ORIGIN + "proto/house.html?isle=1&season=winter"); await pg.wait_for_timeout(1500)
        await pg.evaluate("HOUSE.exitRoom()"); await pg.wait_for_function("HOUSE.place()==='isle' && !HOUSE.trip().busy", timeout=90000); await pg.wait_for_timeout(2500)
        await pg.evaluate("()=>{ HOUSE.setWx(false); }")
        r = await pg.evaluate("()=>({h:ISLE.SPOT.hideC, d:MG.DOOR.hide, ox:!!(ISLE.SPOT.ox||ISLE.SPOT.oxC||window.OXX), sp:!!ISLE.G.getObjectByName('snowPlay')})")
        ck("① 집 자리와 문 · OX 없음 · 눈밭 놀이 흔적", bool(r["h"]) and bool(r["d"]) and not r["ox"] and r["sp"], r)
        r = await pg.evaluate("""()=>{ const P=ISLE.plazaCell(), R=ISLE.reachFrom(P[0],P[1]), N=ISLE.N, near=(x,z)=>{ for(let r=0;r<4;r++) for(let a=-r;a<=r;a++) for(let b=-r;b<=r;b++) if(R[(Math.floor(x)+a)*N+Math.floor(z)+b]) return true; return false; }; const bad=[]; Object.keys(MG.DOOR).forEach(k=>{ const D=MG.DOOR[k]; if(!near(D[0],D[1])) bad.push(k); }); (ISLE.SPOT.shops||[]).forEach((s,i)=>{ if(!near(s.door[0],s.door[1])) bad.push('shop'+i); }); const h=ISLE.SPOT.school; if(!near(h[0],h[2]+2)) bad.push('school'); let lone=0; for(let i=0;i<N*N;i++) if(ISLE.W[i] && !R[i]) lone++; return {bad, lone}; }""")
        ck("② 광장에서 모든 문까지 걸어갈 수 있음", not r["bad"], r)
        d = await pg.evaluate("()=>{ const D=MG.DOOR.hide; TFAC.warp(Math.floor(D[0]),Math.floor(D[1]+1)); return D; }"); await pg.wait_for_timeout(2500)
        t = await pg.evaluate("(document.querySelector('#ihAct')||{}).textContent||''"); ck("③ 집 앞 = 단추 「변신 숨바꼭질」", "변신 숨바꼭질" in t, t)
        r = await pg.evaluate("()=>{ const f=HHX.focus(hero.g.position); return {f:!!f, pitch:f&&f.pitch}; }"); ck("④ 앞에 서면 집이 다 보이게 올려다봄", r["f"] and r["pitch"] < .5, r)
        await pg.screenshot(path="/tmp/town789_house.png")
        # 친구들: 가까이 가면 멈추고 눈을 감음 → 멀어지면 다시 뜀
        await pg.wait_for_function("HHX.S.cr.length>=1", timeout=30000)
        r = await pg.evaluate("""()=>{ const c=HHX.S.cr[0], C=ISLE.SPOT.hideC, p=hero.g.position, o=[p.x,p.z]; const near=()=>{ p.x=C[0]+Math.cos(c.a)*(c.r+1.4); p.z=C[1]+Math.sin(c.a)*(c.r+1.4); }; c.sc=0; c.near=0; near(); for(let i=0;i<20;i++){ near(); HHX.tick(.05); } const a=c.a, e0=c.ey.visible; for(let i=0;i<14;i++) HHX.tick(.05); const still=Math.abs(c.a-a)<1e-6; for(let i=0;i<60;i++) HHX.tick(.05); const ran=Math.abs(c.a-a)>.4; p.x=o[0]; p.z=o[1]; return {still, closed:!e0, ran}; }""")
        ck("⑤ 음식 친구: 가까이 = 진짜인 척 · 오래 보면 도망", all(r.values()), r)
        # 들어가기 → 나오기
        await pg.evaluate("()=>{ document.querySelector('#ihAct').click(); }"); 
        try: await pg.wait_for_function("MG.on && MG.k==='hide' && MG.run && MG.run.st && MG.run.st.ready", timeout=60000); ok = True
        except Exception: ok = False
        ck("⑥ 단추 → 놀이 열림", ok)
        await pg.evaluate("MG.exit()"); await pg.wait_for_function("!MG.on && HOUSE.place()==='isle'", timeout=30000); await pg.wait_for_timeout(1500)
        r = await pg.evaluate("()=>{ const D=MG.DOOR.hide, p=hero.g.position; return {d:+Math.hypot(p.x-D[0],p.z-D[1]).toFixed(1), snow:TOON.snowV()}; }"); ck("⑦ 나오면 집 앞 · 눈 되돌아옴", r["d"] < 4 and r["snow"] == 1, r)
        w = [x for x in await pg.evaluate("__w") if "503" not in x and "fetch" not in x.lower()]; ck("⑧ 오류 · 경고 없음", not pe and not w, (pe + w)[:5])
        await br.close()
    print("실패 %d" % len(BAD)); sys.exit(1 if BAD else 0)
asyncio.run(main())

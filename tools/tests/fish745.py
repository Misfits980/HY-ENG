"""(v745) 🎣 같이 낚시터 — 사용자: 「낚시터라는 느낌이 아니야 · 의자·텐트 · 호수 근처에 가면 낚시할 수 있게 · 같이 낚시하기 있는 곳이 어느 방향으로 보면 지지직 찢어짐」
   ① 부두가 물 위로 나감 (예전: 새 섬에서 물에서 4m 떨어진 풀밭 위 · 판 윗면 = 땅 0 → 깊이 겹침 줄무늬) · 판 윗면이 땅보다 살짝 위 · 부두 끝 = 물 위 · 걸어서 감
   ② 🏕 낚시 캠프 (의자 · 아이스박스 · 낚싯대 걸이 · 텐트 · 팻말 · 갈대 · 배)
   ③ 다른 물가(동쪽)에 서면 🎣 낚시 단추 → 누르면 그 자리에서 던짐 (부두로 안 감)
   ④ 부두 끝에서 「같이 낚시」 단추 → 그 자리에서 던짐
   ⑤ 물고기 그림자는 모두 타원 호수 안 (네모 모서리 = 땅 위에 안 생김)"""
import asyncio, sys, os, json
os.environ["HY_REAL3D"] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from fakefb import fake
from playwright.async_api import async_playwright
bad = []; errs = []
def ok(c, m):
    print(("OK  " if c else "BAD ") + m, flush=True)
    if not c: bad.append(m)
SETUP = """()=>{ localStorage.setItem('hyeng_proto_code', JSON.stringify('QAFS1')); localStorage.setItem('hyeng_nick', '포포'); localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99})); localStorage.setItem('hyeng_isle_v5','1'); localStorage.setItem('hyeng_proto_bait', '30'); localStorage.setItem('hyeng_proto_baitok','1'); }"""
async def idle(pg):
    """던진 낚시를 끝내고 다시 「가만히」"""
    await pg.evaluate("()=>{ try{ if(F.st!=='idle') endFish('', true); }catch(e){} }"); await pg.wait_for_timeout(600)
async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        ctx = await br.new_context(viewport={"width": 820, "height": 1180}, has_touch=True)
        pg = await ctx.new_page(); pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", fake); await pg.goto(ORIGIN + "proto/house.html?isle=1&v5=1"); await pg.wait_for_timeout(400)
        await pg.evaluate(SETUP); await pg.reload(); await pg.wait_for_timeout(2600)
        await pg.evaluate("()=>HOUSE.exitRoom()")
        for _ in range(280):
            if await pg.evaluate("()=>HOUSE.place()==='isle' && !HOUSE.trip().busy"): break
            await pg.wait_for_timeout(250)
        await pg.evaluate("()=>HOUSE.setWx(false)"); await pg.wait_for_timeout(1200)
        # ① 부두
        r = await pg.evaluate("""()=>{ const B=ISLE.G.userData.dock; B.updateMatrixWorld(true); let top=-9; B.children.forEach(c=>{ if(c.geometry && c.geometry.type==='BoxGeometry' && c.geometry.parameters.depth>=1.7){ const b=new THREE.Box3().setFromObject(c); top=Math.max(top,b.max.y); } });
            const e=ISLE.SPOT.dockEnd, s=ISLE.SPOT.lake, P=ISLE.plazaCell(), R=ISLE.reachFrom(P[0],P[1]);
            const tip=new THREE.Vector3(4.0,0,0).applyMatrix4(B.matrixWorld), root=new THREE.Vector3(-.2,0,0).applyMatrix4(B.matrixWorld);
            return {top:+top.toFixed(3), endWater:ISLE.waterCell(e[0],e[1]), endWalk:!ISLE.blocked(e[0],e[1]), endReach:!!R[e[0]*ISLE.N+e[1]], tipWater:ISLE.waterCell(Math.floor(tip.x),Math.floor(tip.z)), rootLand:!ISLE.waterCell(Math.floor(root.x),Math.floor(root.z)), labelWater:ISLE.waterCell(Math.floor(s[0]),Math.floor(s[2]))}; }""")
        ok(0.005 < r["top"] < 0.04, "① 부두 판 윗면이 땅(0)보다 살짝 위 — 깊이 겹침 줄무늬 없음 %s" % r["top"])
        ok(r["tipWater"] and r["rootLand"] and r["endWater"] and r["labelWater"], "① 부두가 물가에서 물 위로 나감 (끝 · 「같이 낚시」 자리 = 물 위 · 시작 = 땅) %s" % r)
        ok(r["endWalk"] and r["endReach"], "① 부두 끝까지 걸어서 감 (광장에서 이어짐) %s" % r)
        # ② 캠프
        r = await pg.evaluate("()=>({camp:ISLE.G.userData.fishCamp|0, sign:!!ISLE.G.userData.fishSign, tents:ISLE.G.userData.tents|0})")
        ok(r["camp"] == 1 and r["sign"], "② 🏕 낚시 캠프 · 「같이 낚시터」 팻말 %s" % r)
        # ③ 동쪽 물가 — 🎣 단추 → 그 자리에서
        sh = await pg.evaluate("""()=>{ const L=ISLE.lake(); for(let a=-.6;a<.6;a+=.04){ for(let k=1.0;k<1.4;k+=.04){ const x=Math.floor(L.x+Math.cos(a)*L.hw/.8*k), z=Math.floor(L.z+Math.sin(a)*L.hd/.8*k); if(!ISLE.blocked(x,z) && !ISLE.waterCell(x,z) && nextToWater(x,z)) return [x,z]; } } return null; }""")
        ok(bool(sh), "③ 동쪽 물가 칸 찾음 %s" % sh)
        if sh:
            await pg.evaluate("([x,z])=>{ TFAC.warp(x+.5, z+.5); }", sh); await pg.wait_for_timeout(1500)
            b = await pg.evaluate("()=>{ const b=document.getElementById('ihAct'); return b ? {on:b.classList.contains('on'), t:b.innerText.replace(/\\s+/g,' ')} : null; }")
            ok(bool(b and b["on"] and "낚시" in b["t"]), "③ 다른 물가에서도 🎣 낚시 단추 %s" % b)
            p0 = await pg.evaluate("()=>{ const p=HOUSE.hero().g.position; return [p.x,p.z]; }")
            if b and b["on"]:
                await pg.tap("#ihAct"); await pg.wait_for_timeout(1200)
                st = await pg.evaluate("()=>{ const p=HOUSE.hero().g.position; return {st:F.st, p:[p.x,p.z], w:F.target ? ISLE.waterCell(Math.floor(F.target.x), Math.floor(F.target.z)) : null}; }")
                mv = ((st["p"][0] - p0[0]) ** 2 + (st["p"][1] - p0[1]) ** 2) ** .5
                ok(st["st"] in ("cast", "wait", "bite") and mv < .4 and st["w"], "③ 누르면 그 자리에서 던짐 (움직인 거리 %.2f · 찌 = 물 위 %s · %s)" % (mv, st["w"], st["st"]))
            await idle(pg)
        # ④ 부두 끝 → 「같이 낚시」
        e = await pg.evaluate("()=>ISLE.SPOT.dockEnd")
        await pg.evaluate("([x,z])=>{ TFAC.warp(x+.5, z+.5); }", e); await pg.wait_for_timeout(1500)
        b = await pg.evaluate("()=>{ const b=document.getElementById('ihAct'); return b ? {on:b.classList.contains('on'), t:b.innerText.replace(/\\s+/g,' ')} : null; }")
        p0 = await pg.evaluate("()=>{ const p=HOUSE.hero().g.position; return [p.x,p.z]; }")
        ok(bool(b and b["on"]), "④ 부두 끝에서 낚시 단추 %s" % b)
        if b and b["on"]:
            await pg.tap("#ihAct"); await pg.wait_for_timeout(1200)
            st = await pg.evaluate("()=>{ const p=HOUSE.hero().g.position; return {st:F.st, p:[p.x,p.z]}; }")
            mv = ((st["p"][0] - p0[0]) ** 2 + (st["p"][1] - p0[1]) ** 2) ** .5
            ok(st["st"] in ("cast", "wait", "bite") and mv < .4, "④ 부두 끝에서 그 자리에서 던짐 (움직인 거리 %.2f · %s)" % (mv, st["st"]))
            await pg.screenshot(path=OUT + "fish745_dock.png")
        await idle(pg)
        # ⑤ 그림자 = 타원 안
        await pg.wait_for_timeout(5000)
        r = await pg.evaluate("()=>{ const L=ISLE.lake(); const out=PS.filter(o=>{ const u=(o.g.position.x-L.x)/(L.hw/.8), v=(o.g.position.z-L.z)/(L.hd/.8); return u*u+v*v>0.93; }).length; return {n:PS.length, out}; }")
        ok(r["n"] >= 1 and r["out"] == 0, "⑤ 물고기 그림자 %d마리 모두 물 안 (밖 %d)" % (r["n"], r["out"]))
        await br.close()
    ok(not real_errs(errs), "오류 없음 %s" % real_errs(errs)[:2])
    print("\nFAIL" if bad else "\nPASS", len(bad)); sys.exit(1 if bad else 0)
asyncio.run(main())

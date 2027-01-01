"""(v787) ⛏ 새 광산 — 사용자(01-01): 「마이타운에 다른게임들도 업데이트된거랑 관리자모드랑 다 이번에 한번다시해줘」
  ① 동굴이 생기고 옛 받침은 숨음 · 들어가면 카메라가 벽을 뒤로 · 나가면 섬 카메라 제자리
  ② 곡괭이 없으면 안내만 · 바위를 진짜로 누르면 시작 · 영웅이 바위를 봄
  ③ 여섯 광석 모두 손가락으로 끝까지 캐짐 · 약점이 화면 안 · 서로 안 겹침 · 내 몸 위에 안 생김
  ④ 얻는 수 = 예전 그대로(돌 2 · 나머지 1) · 세 번이면 끝 · 「언제 다시」 알려 줌 · 별 · 센 수 저장
  ⑤ 「그만」 · Esc · 캐는 중에 다른 곳으로 가기 → 팔 · 곡괭이 · 카메라 · 잠금(F.st) 제자리
  ⑥ 아무 데나 막 눌러도 안 멈춤 · 카드가 뜨자마자 안 닫힘 · 가방이 꽉 차면 시작 안 함"""
import asyncio, sys, os
os.environ["HY_REAL3D"] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from draw635 import boot
from playwright.async_api import async_playwright
bad = []
def ok(c, m):
    print(("OK  " if c else "BAD ") + m, flush=True)
    if not c: bad.append(m)
NEAR = """([i,t])=>{ if(MINEX.on()) MINEX.leave(true); if(t){ window._ot=window._ot||oreType; window._tt=window._tt||{}; _tt[i]=t; oreType=j=>_tt[j]||_ot(j); } mres.n[i]=3; drawOres(); const n=ORE_AT[i], adj=(x,z)=>Math.max(Math.abs(x-n[0]),Math.abs(z-n[1]))===1; const c=nearestFree(n[0]+1,n[1]+1,adj)||nearestFree(n[0],n[1],adj); hero.slide=null; hero.path=[]; hero.moving=false; hero.g.position.set(c[0]+.5,0,c[1]+.5); hero.cx=c[0]; hero.cz=c[1]; dirty=true; }"""
ST = "()=>({on:MINEX.on(), st:MINEX.S.st, f:F.st, n:MINEX.S.n, hp:MINEX.S.hp, sp:MINEX.S.sp.map(s=>({x:s.x,y:s.y,l:(s.T-s.t),no:s.no||0,need:s.need,w:!!(s.no&&s.no!==MINEX.S.nx)})), card:document.getElementById('mxCard').classList.contains('on')})"

async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        async def cave(code, vp):
            ctx, pg, errs = await boot(br, "포포", code, vp=vp, isle=False); pg.set_default_timeout(90000)
            await pg.goto(ORIGIN + "proto/house.html?isle=1&newyear=0&xmas=0"); await pg.wait_for_timeout(2600)
            await pg.evaluate("()=>{ window.tod=()=>'d'; HOUSE.setWx(false); HOUSE.setRush(false); renderer.setPixelRatio(.6); HOUSE.exitRoom(); }")
            await wait(pg, "()=>HOUSE.place()==='isle' && !HOUSE.trip().busy"); await pg.evaluate("()=>{ window.Y0=yaw; HOUSE.go('mine'); }"); await wait(pg, "()=>HOUSE.place()==='mine' && !HOUSE.trip().busy"); await pg.wait_for_timeout(900)
            return ctx, pg, errs
        async def wait(pg, js, n=200):
            for _ in range(n):
                try:
                    if await pg.evaluate(js): return True
                except Exception: pass
                await pg.wait_for_timeout(100)
            return False
        # 진짜 손가락으로 캐기: 약점이 뜨면 그 자리를 누름 (그림이 느려 시각은 게임 시계로 맞춤)
        async def dig(pg, seen):
            for _ in range(160):
                s = await pg.evaluate(ST)
                if not s["on"] or s["st"] in ("fly", "show"): return s
                if s["sp"]:
                    seen.append([(a["x"], a["y"]) for a in s["sp"]])
                    await pg.evaluate("()=>{ const S=MINEX.S; S.sp.forEach(s=>{ if(!s.no||s.no===S.nx) s.t=Math.max(s.t,s.T*.97); }); }")
                    q = [a for a in s["sp"] if not a["w"]][0]; await pg.mouse.click(q["x"], q["y"])
                    if q["need"] > 1: await pg.mouse.click(q["x"], q["y"])
                await pg.wait_for_timeout(60)
            return await pg.evaluate(ST)
        ctx, pg, errs = await cave("MIN787A", {"width": 390, "height": 844}); E = pg.evaluate
        r = await E("()=>({old:(scene.userData.mineOld||[]).filter(m=>m.visible).length, no:(scene.userData.mineOld||[]).length, y:yaw, b:document.body.classList.contains('inMine')})")
        ok(r["no"] > 0 and r["old"] == 0 and abs(r["y"]-.785) < .05 and r["b"], "① 동굴이 생기고 옛 받침은 숨음 · 카메라는 벽을 뒤로 " + str(r))
        await E("()=>{ pick=false; }"); await E(NEAR, [1, "stone"]); await E("()=>mineGo(1)"); r = await E("()=>({on:MINEX.on(), t:document.getElementById('toast').textContent})"); ok(not r["on"] and "곡괭이" in r["t"], "② 곡괭이가 없으면 안내만 「" + r["t"][:30] + "」")
        await E("()=>{ pick=true; }")
        await E(NEAR, [1, "stone"]); await pg.wait_for_timeout(700); q = await E("()=>{ const n=ORE_AT[1], v=new THREE.Vector3(n[0]+.5,.45,n[1]+.5).project(camera); return [(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]; }"); await pg.mouse.click(*q); await wait(pg, "()=>MINEX.on()", 60)
        ok((await E(ST))["f"] == "mine", "② 바위를 누르면 캐기 시작"); await pg.wait_for_timeout(700)
        r = await E("()=>{ const n=ORE_AT[1], a=Math.atan2(n[0]+.5-hero.g.position.x,n[1]+.5-hero.g.position.z); return Math.abs(Math.atan2(Math.sin(a-hero.face),Math.cos(a-hero.face))); }"); ok(r < .2, "② 바위를 보고 섬 (차이 %.2f)" % r)
        res = {}; over = []; out = []; me = []
        for i, t in ((1, "stone"), (4, "coal"), (0, "iron"), (2, "silver"), (3, "gold"), (5, "diamond")):
            b0 = await E("(t)=>mats[t]|0", t); await E(NEAR, [i, t]); await pg.wait_for_timeout(200); await E("(i)=>mineGo(i)", i); seen = []; s = await dig(pg, seen); await wait(pg, "()=>MINEX.S.st==='show'", 80); res[t] = (await E("(t)=>mats[t]|0", t)) - b0
            for v in seen:
                for x, y in v:
                    if not (20 < x < 370 and 110 < y < 790): out.append((t, round(x), round(y)))
                for a in range(len(v)):
                    for c in range(a): d = ((v[a][0]-v[c][0])**2+(v[a][1]-v[c][1])**2)**.5; over.append((round(d), t))
        ok(res == {"stone": 2, "coal": 1, "iron": 1, "silver": 1, "gold": 1, "diamond": 1}, "③④ 여섯 광석 모두 손가락으로 캐짐 · 얻는 수 그대로 " + str(res))
        ok(not out, "③ 약점이 늘 화면 안 " + str(out[:4])); ok(over and min(over)[0] >= 52, "③ 약점끼리 안 겹침 (가장 가까운 %s)" % (min(over),))
        r = await E("()=>({k:mres.k, c:mres.c, sv:!!store('hyeng_proto_mine').k})"); ok(all(1 <= r["k"][t] <= 3 for t in res) and r["sv"], "④ 솜씨 별 · 센 수 저장 " + str(r["k"]))
        # 카드가 뜨자마자 안 닫힘 · 이어서 세 번 → 끝
        await pg.mouse.click(195, 400); s = await E(ST); await E(NEAR, [5, "diamond"]); await E("()=>mineGo(5)"); await dig(pg, []); await wait(pg, "()=>MINEX.S.st==='show'", 80); await E("()=>{ MINEX.S.show=.1; }"); await pg.mouse.click(195, 300); s = await E(ST); ok(s["card"], "⑥ 카드가 뜨자마자 눌러도 안 닫힘")
        n = 0
        for _ in range(3):
            await wait(pg, "()=>!MINEX.on() || MINEX.S.st==='dig'", 90)
            if not (await E(ST))["on"]: break
            await dig(pg, []); await wait(pg, "()=>!MINEX.on() || MINEX.S.st==='show'", 80); n += 1
        await wait(pg, "()=>!MINEX.on()", 90); r = await E("()=>({n:mres.n[5], on:MINEX.on(), f:F.st, c:document.getElementById('mxCard').textContent})"); ok(r["n"] == 0 and not r["on"] and r["f"] == "idle" and "생겨요" in r["c"], "④ 세 번이면 다 캠 → 저절로 끝 · 「%s」" % r["c"][-18:])
        await E("()=>mineGo(5)"); r = await E("()=>({on:MINEX.on(), t:document.getElementById('toast').textContent})"); ok(not r["on"] and "생겨요" in r["t"], "④ 다 캔 바위 = 언제 다시 생기는지 「" + r["t"] + "」")
        # 그만 · Esc · 다른 곳
        for how in ("그만", "Esc", "섬"):
            await E(NEAR, [4, "coal"]); await pg.wait_for_timeout(500); y = await E("()=>yawTo"); await E("()=>mineGo(4)"); await wait(pg, "()=>MINEX.S.sp.length>0", 60); tl = await E("()=>!!MINEX.S.tool && !!MINEX.S.tool.parent")
            if how == "그만": await pg.click("#mxQuit")
            elif how == "Esc": await pg.keyboard.press("Escape")
            else: await E("()=>{ HOUSE.go('isle'); window._q=MINEX.on(); MINEX.quit(); HOUSE.go('isle'); }"); ok(await E("()=>window._q"), "⑤ 캐는 중에는 다른 곳으로 안 끌려감 (낚시와 같은 약속)"); await wait(pg, "()=>HOUSE.place()==='isle' && !HOUSE.trip().busy")
            await pg.wait_for_timeout(900); r = await E("()=>({on:MINEX.on(), f:F.st, z:Math.abs(hero.armR.rotation.z)+Math.abs(hero.armL.rotation.z), tl:!!MINEX.S.tool, m:document.body.classList.contains('mining'), y:yawTo, i:document.body.classList.contains('inMine'), y0:window.Y0})")
            g = tl and not r["on"] and r["f"] == "idle" and r["z"] < .01 and not r["tl"] and not r["m"] and (abs(r["y"]-y) < .05 if how != "섬" else (not r["i"] and abs(r["y"]-r["y0"]) < .12)); ok(g, "⑤ 「%s」 → 모두 제자리 %s" % (how, "" if g else str((r, y, tl))))
        # 막 누르기
        await E("()=>HOUSE.go('mine')"); await wait(pg, "()=>HOUSE.place()==='mine' && !HOUSE.trip().busy"); import random; random.seed(7)
        for k in range(3):
            await E(NEAR, [[0, 3, 2][k], ["iron", "gold", "silver"][k]]); await E("(i)=>mineGo(i)", [0, 3, 2][k])
            for _ in range(60): await pg.mouse.click(random.randint(20, 370), random.randint(120, 830)); await pg.wait_for_timeout(25)
            s = await E(ST); ok(s["f"] in ("idle", "mine") and s["on"] == (s["f"] == "mine"), "⑥ 막 눌러도 꼬이지 않음 " + str((s["st"], s["f"])))
        await E("()=>{ if(MINEX.on()) MINEX.leave(true); window._ca=canAdd; canAdd=()=>false; }"); await E(NEAR, [3, "gold"]); await E("()=>mineGo(3)"); r = await E("()=>{ const o=MINEX.on(); canAdd=window._ca; return o; }"); ok(not r, "⑥ 가방이 꽉 차면 시작 안 함")
        ok(not errs, "오류 0 " + str(errs[:3])); await ctx.close(); await br.close()
    print("\n결과:", "모두 통과" if not bad else "실패 " + str(len(bad)) + " " + str(bad)); sys.exit(1 if bad else 0)
asyncio.run(main())

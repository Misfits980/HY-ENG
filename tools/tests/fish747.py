"""(v747) 🎣 새 물고기 · 🌊 바다 낚시터 · 🍳 Rosa 식당 · 🍲 캠프 냄비
   ① 호수 섬 전용 6 (carp · catfish · trout · eel · koi · goldfish) — 호수 섬에서만 · 마당 연못 ✕ · 바다 ✕
   ② 바다 7 (salmon · tuna · mackerel · seaweed · jellyfish · starfish · seahorse) + 고래·상어·돌고래·물개 = 바다에서만 · 게·새우… = 바다에서도
   ③ 등대 모래섬 바다 부두 — 끝까지 걸어감 · 끝에서 「바다 낚시」 단추 · 누르면 바다로 던짐(물고기 그림자도 바다) · 호수로 돌아가면 호수
   ④ 도감 50 · 🏝/🌊 표시 · 같은 그림 물고기 = 색 (가방 칸)
   ⑤ 🍳 Rosa 식당 = 가게 거리 · 걸어서 감 · 누르면 주문 창 · 👩‍🍳 Rosa 가 서 있음
   ⑥ 🍲 캠프 냄비 → 요리 · 🍄 줍기 자리 3"""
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
W = "(names)=>Object.fromEntries(names.map(n=>[n, +fishW(FISH_BY[n]).toFixed(2)]))"
async def act_btn(pg):
    return await pg.evaluate("()=>{ const b=document.getElementById('ihAct'); return b ? {on:b.classList.contains('on'), t:b.innerText.replace(/\\s+/g,' ')} : null; }")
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
        await pg.evaluate("()=>{ HOUSE.setWx(false); tShift=0; }"); await pg.wait_for_timeout(600)
        # ① ② 어디서 무엇이
        r = await pg.evaluate("()=>{ pondCtx('isle'); return PKIND; }")
        lk = await pg.evaluate(W, ["carp", "trout", "koi", "goldfish", "frog", "fish", "mackerel", "starfish", "whale", "shark", "dolphin"])
        ok(r == "lake" and lk["carp"] > 0 and lk["koi"] > 0 and lk["goldfish"] > 0 and lk["frog"] > 0, "① 호수 섬 = 잉어·비단잉어·금붕어·개구리 나옴 %s" % lk)
        ok(lk["mackerel"] == 0 and lk["starfish"] == 0 and lk["whale"] == 0 and lk["shark"] == 0 and lk["dolphin"] == 0, "② 호수 = 바다 물고기·고래·상어·돌고래 안 나옴")
        pd = await pg.evaluate("()=>['carp','catfish','trout','eel','koi','goldfish','salmon','whale'].filter(n=>atOK(FISH_BY[n],'pond'))")
        ok(pd == [], "① 마당 연못 = 호수 섬·바다 물고기 ✕ %s" % pd)
        sea = await pg.evaluate("()=>{ pondCtx('isle','sea'); return PKIND; }")
        sw = await pg.evaluate(W, ["mackerel", "starfish", "seaweed", "seahorse", "tuna", "whale", "shark", "crab", "shrimp", "fish", "carp", "koi", "frog", "snail", "duck"])
        ok(sea == "sea" and sw["mackerel"] > 0 and sw["starfish"] > 0 and sw["seaweed"] > 0 and sw["tuna"] > 0 and sw["whale"] > 0 and sw["shark"] > 0, "② 바다 = 고등어·불가사리·미역·참치·고래·상어 %s" % sw)
        ok(sw["crab"] > 0 and sw["shrimp"] > 0 and sw["carp"] == 0 and sw["koi"] == 0 and sw["frog"] == 0 and sw["snail"] == 0 and sw["duck"] == 0, "② 바다 = 게·새우 O · 잉어·개구리·달팽이·오리 ✕")
        mon = await pg.evaluate("()=>({m:kMon(), salmon:fishW(FISH_BY.salmon), jelly:fishW(FISH_BY.jellyfish)})")
        ok((mon["salmon"] > 0) == (mon["m"] in (9, 10, 11)) and (mon["jelly"] > 0) == (mon["m"] in (6, 7, 8)), "② 연어 = 가을 · 해파리 = 여름 (%d월 %s)" % (mon["m"], mon))
        await pg.evaluate("()=>pondCtx('isle')")
        # ③ 바다 부두
        r = await pg.evaluate("""()=>{ const e=ISLE.SPOT.seaEnd, c=ISLE.plazaCell(), R=ISLE.reachFrom(c[0],c[1]); return {e, walk:!ISLE.blocked(e[0],e[1]), reach:!!R[e[0]*ISLE.N+e[1]], inIsle:ISLE.inIsle(e[0]+.5,e[1]+.5)}; }""")
        ok(r["walk"] and r["reach"] and not r["inIsle"], "③ 바다 부두 끝 = 바다 위 · 걸어서 감 %s" % r)
        e = await pg.evaluate("()=>ISLE.SPOT.sea")
        await pg.evaluate("([x,y,z])=>TFAC.warp(x, z)", e); await pg.wait_for_timeout(1400)
        b = await act_btn(pg)
        ok(bool(b and b["on"] and "바다 낚시" in b["t"]), "③ 부두 끝 = 🌊 바다 낚시 단추 %s" % b)
        await pg.tap("#ihAct"); await pg.wait_for_timeout(900); await pg.evaluate("()=>{ if(F.st==='aim'){ const a=FISHX.bestAim(); cast(a[0],a[1]); } }"); await pg.wait_for_timeout(400)   # (v780) 자리 잡기 → 던지기
        r = await pg.evaluate("()=>{ const L=ISLE.sea(), t=F.target; return {st:F.st, k:PKIND, tx:t&&t.x, tz:t&&t.z, in:t ? (((t.x-L.x)/L.hw)**2+((t.z-L.z)/L.hd)**2)<=1.01 : false, y:t&&+t.y.toFixed(3), bait:bait}; }")
        ok(r["st"] in ("cast", "wait", "bite") and r["k"] == "sea" and r["in"] and r["y"] < -0.6, "③ 바다로 던짐 · 찌 = 바다 위 %s" % r)
        await pg.wait_for_timeout(800)
        r = await pg.evaluate("()=>{ const L=ISLE.sea(); for(let i=0;i<3;i++) spawnShadow(); return PS.map(o=>(((o.g.position.x-L.x)/L.hw)**2+((o.g.position.z-L.z)/L.hd)**2)<=1.05); }")
        ok(len(r) > 0 and all(r), "③ 물고기 그림자 = 바다 (%d)" % len(r))
        await pg.screenshot(path=OUT + "fish747_sea.png")
        await pg.evaluate("()=>{ FISHX.leave(); }"); await pg.wait_for_timeout(300)
        pier = await pg.evaluate("()=>ISLE.SPOT.piers[0]")
        await pg.evaluate("([x,z])=>TFAC.warp(x+.5, z+.5)", pier); await pg.wait_for_timeout(1200)
        await pg.evaluate("()=>{ FISHX.leave(); ISLE.fishHere(); }"); await pg.wait_for_timeout(500)
        r = await pg.evaluate("()=>({k:PKIND, st:F.st})")
        ok(r["k"] == "lake", "③ 호수 낚시 자리에서 던지면 다시 호수 %s" % r)
        await pg.evaluate("()=>{ FISHX.leave(); }")
        # ④ 도감 · 색
        r = await pg.evaluate("()=>{ dex.carp=1; dex.salmon=1; drawDex(); const t=document.getElementById('dexBody').innerHTML; return {n:FISH.length, sea:/🌊/.test(t), lake:/🏝/.test(t), hu:new Set([...document.querySelectorAll('#dexBody .fi')].map(e=>e.style.backgroundPosition)).size===50}; }")
        ok(r["n"] == 50 and r["sea"] and r["lake"] and r["hu"], "④ 도감 50 (37 + 13) · 🏝/🌊 표시 · 색 물고기 %s" % r)
        r = await pg.evaluate("()=>{ bag=[{en:'carp',at:Date.now(),cm:40},{en:'salmon',at:Date.now(),cm:70}]; saveBag(); drawBagP(); const s=[...document.querySelectorAll('#bagGrid .slot')].filter(b=>FISH_BY[b.dataset.slot]).map(b=>b.querySelector('.fi') ? b.querySelector('.fi').style.backgroundPosition : ''); return s; }")
        ok(len(r) == 2 and all(r) and r[0] != r[1], "④ 가방 칸 — 잉어·연어 색이 다름 %s" % r)
        # ⑤ Rosa 식당
        r = await pg.evaluate("""()=>{ const S=ISLE.SPOT.shops.find(s=>s.k==='rest'), c=ISLE.plazaCell(), R=ISLE.reachFrom(c[0],c[1]), d=[Math.floor(S.door[0]), Math.floor(S.door[1])]; return {S:!!S, reach:!!R[d[0]*ISLE.N+d[1]], rosa:!!ISLE.G.userData.rosa, t:S&&S.t}; }""")
        ok(r["S"] and r["reach"] and r["rosa"], "⑤ 🍳 Rosa 식당 · 문까지 걸어감 · Rosa 가 서 있음 %s" % r)
        d = await pg.evaluate("()=>ISLE.SPOT.shops.find(s=>s.k==='rest').door")
        await pg.evaluate("([x,z])=>TFAC.warp(x, z)", d); await pg.wait_for_timeout(1300)
        b = await act_btn(pg)
        ok(bool(b and b["on"] and "Rosa" in b["t"]), "⑤ 문 앞 = 「Rosa 식당」 단추 %s" % b)
        await pg.tap("#ihAct"); await pg.wait_for_timeout(900)
        r = await pg.evaluate("()=>({on:document.getElementById('rsX').classList.contains('on'), n:document.querySelectorAll('#rsC .rsO').length})")
        ok(r["on"] and r["n"] == 3, "⑤ 누르면 오늘 주문 3개 %s" % r)
        await pg.screenshot(path=OUT + "fish747_rosa.png")
        await pg.evaluate("()=>document.getElementById('rsX').classList.remove('on')")
        # ⑥ 캠프 냄비 · 줍기
        cp = await pg.evaluate("()=>ISLE.SPOT.camppot")
        await pg.evaluate("([x,y,z])=>TFAC.warp(x+1.2, z+.6)", cp); await pg.wait_for_timeout(1300)
        b = await act_btn(pg)
        ok(bool(b and b["on"] and "요리" in b["t"]), "⑥ 🍲 캠프 냄비 = 「요리하기」 %s" % b)
        if b and b["on"]:
            await pg.tap("#ihAct"); await pg.wait_for_timeout(500)
            r = await pg.evaluate("()=>document.getElementById('craftP').classList.contains('on') && craftKind")
            ok(r == "cook", "⑥ 누르면 요리 목록 %s" % r)
            await pg.evaluate("()=>document.getElementById('craftP').classList.remove('on')")
        r = await pg.evaluate("()=>(ISLE.SPOT.fg||[]).map(f=>f.k)")
        ok(sorted(r) == ["chestnut", "honey", "mushroom"], "⑥ 🍄 줍기 자리 3 %s" % r)
        await br.close()
    ok(not real_errs(errs), "오류 없음 %s" % real_errs(errs)[:2])
    print("\nFAIL" if bad else "\nPASS", len(bad)); sys.exit(1 if bad else 0)
asyncio.run(main())

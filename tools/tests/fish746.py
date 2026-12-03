"""(v746) 🎣 호수 섬 = 낚시터 — 사용자: 「호수 섬 자체가 뭔가 낚시를 위한 공간이라는 느낌이 안 들어」
   ① 호수가 커짐(11.5 × 8.5) · 물 = 가운데 진하고 가장자리 옅게(꼭짓점 색) · 물가 3m 안에 나무 없음
   ② 섬 문 = 「낚시터」 나무판(앞뒤 2장)
   ③ 작은 낚시 자리 3곳 — 끝이 물 위 · 걸어서 감 · 끝에 서면 🎣 낚시 단추
   ④ 🧔 Finn — 이름표 → 「말 걸기」 → 영어 한마디 알림
   ⑤ 🐟 물고기 도감 오두막 → 도감 열림 · 🏆 게시판 → 대회 안내
   ⑥ 오리가 움직임(가까이) · 가벼운 모드(PLV 2)면 안 움직임
   ⑦ 처음 오면 「호수 섬 낚시터에 왔어요」 한 번"""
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
SETUP = """()=>{ localStorage.setItem('hyeng_proto_code', JSON.stringify('QAFS1')); localStorage.setItem('hyeng_nick', '루아'); localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99})); localStorage.setItem('hyeng_isle_v5','1'); localStorage.setItem('hyeng_proto_bait', '30'); localStorage.setItem('hyeng_proto_baitok','1'); }"""
async def lbl(pg, k):
    return await pg.evaluate("(k)=>{ const L=LBL.find(L=>L.d.k===k); if(!L) return null; L.d.act(); return true; }", k)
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
        await pg.evaluate("()=>HOUSE.setWx(false)"); await pg.wait_for_timeout(800)
        # ① 호수
        r = await pg.evaluate("""()=>{ const L=ISLE.lake(), rx=L.hw/.8, rz=L.hd/.8; let vc=null; ISLE.G.traverse(o=>{ if(o.isMesh && o.geometry && o.geometry.attributes.color && Math.abs(o.position.y+.2)<.001 && Math.abs(o.scale.x-rx)<.01) vc=o; });
            let near=0; (ISLE.trees()||[]).forEach(([x,z])=>{ const u=(x+ISLE.OX-L.x)/rx, v=(z+ISLE.OZ-L.z)/rz, q=Math.hypot(u,v); if(q>=1 && (q-1)*Math.min(rx,rz)<2.0) near++; });
            let grad=null; if(vc){ const c=vc.geometry.attributes.color, pz=vc.geometry.attributes.position; let ci=0, ce=0, bi=1e9, be=-1; for(let i=0;i<pz.count;i++){ const r=Math.hypot(pz.getX(i),pz.getY(i)); if(r<bi){ bi=r; ci=i; } if(r>be){ be=r; ce=i; } } grad=[c.getZ(ci)+c.getY(ci)+c.getX(ci), c.getZ(ce)+c.getY(ce)+c.getX(ce)]; }
            return {rx, rz, vc:!!vc, grad, near}; }""")
        ok(r["rx"] >= 11 and r["rz"] >= 8, "① 호수가 커짐 %s × %s" % (r["rx"], r["rz"]))
        ok(r["vc"] and r["grad"] and r["grad"][0] < r["grad"][1], "① 물 색 = 가운데가 더 진함 %s" % r["grad"])
        ok(r["near"] == 0, "① 물가 2m 안 나무 %d그루" % r["near"])
        # ② 문 나무판
        r = await pg.evaluate("()=>{ let n=0; ISLE.G.traverse(o=>{ if(o.isMesh && o.geometry && o.geometry.type==='PlaneGeometry' && o.geometry.parameters.width===2.8 && o.material && o.material.map) n++; }); return n; }")
        ok(r == 2, "② 섬 문 「낚시터」 나무판 앞뒤 %d장" % r)
        # ③ 낚시 자리 3곳
        r = await pg.evaluate("""()=>{ const P=ISLE.SPOT.piers||[], c=ISLE.plazaCell(), R=ISLE.reachFrom(c[0],c[1]); return P.map(([x,z])=>({w:ISLE.waterCell(x,z), walk:!ISLE.blocked(x,z), reach:!!R[x*ISLE.N+z]})); }""")
        ok(len(r) == 3 and all(x["w"] and x["walk"] and x["reach"] for x in r), "③ 작은 낚시 자리 3곳 — 끝 = 물 위 · 걸어서 감 %s" % r)
        e = await pg.evaluate("()=>ISLE.SPOT.piers[0]")
        await pg.evaluate("([x,z])=>{ TFAC.warp(x+.5, z+.5); }", e); await pg.wait_for_timeout(1400)
        b = await pg.evaluate("()=>{ const b=document.getElementById('ihAct'); return b ? {on:b.classList.contains('on'), t:b.innerText.replace(/\\s+/g,' ')} : null; }")
        ok(bool(b and b["on"] and "낚시" in b["t"]), "③ 낚시 자리 끝에서 🎣 낚시 단추 %s" % b)
        # ④ Finn
        f = await pg.evaluate("()=>ISLE.SPOT.finn")
        await pg.evaluate("([x,y,z])=>{ TFAC.warp(x, z+.01); }", f); await pg.wait_for_timeout(1400)
        b = await pg.evaluate("()=>{ const b=document.getElementById('ihAct'); return b ? {on:b.classList.contains('on'), t:b.innerText.replace(/\\s+/g,' ')} : null; }")
        ok(bool(b and b["on"] and "말 걸기" in b["t"]), "④ Finn 옆에서 「말 걸기」 단추 %s" % b)
        if b and b["on"]:
            await pg.evaluate("()=>{ window.__T=[]; const o=window.toast; window.toast=(t,ms)=>{ window.__T.push(String(t)); return o(t,ms); }; }")
            await pg.tap("#ihAct"); await pg.wait_for_timeout(500)
            t = await pg.evaluate("()=>(window.__T||[]).join(' | ').replace(/<[^>]+>/g,'')")
            ok("Finn" in t and "\"" in t, "④ Finn 이 영어로 한마디 %s" % t.replace("\n", " / ")[:80])
        # ⑤ 오두막 · 게시판
        await lbl(pg, "fdex"); await pg.wait_for_timeout(500)
        d = await pg.evaluate("()=>document.getElementById('dexP').classList.contains('on')")
        ok(d, "⑤ 🐟 오두막 → 물고기 도감 열림")
        await pg.evaluate("()=>document.getElementById('dexP').classList.remove('on')")
        await lbl(pg, "ftb"); await pg.wait_for_timeout(400)
        t = await pg.evaluate("()=>{ const e=document.getElementById('info'); return e.classList.contains('on') ? document.getElementById('infoT').innerText : ''; }")
        ok("낚시 대회" in t and "3:30" in t, "⑤ 🏆 게시판 → 대회 안내 %s" % t.replace("\n", " / ")[:70])
        await pg.evaluate("()=>{ document.getElementById('info').classList.remove('on'); }")
        # ⑥ 오리
        L = await pg.evaluate("()=>ISLE.lake()")
        await pg.evaluate("([x,z])=>{ TFAC.warp(x-12, z); }", [L["x"], L["z"]]); await pg.wait_for_timeout(600)
        q = "()=>ISLE.G.userData.lakeLife.ducks.map(d=>[+d.g.position.x.toFixed(3), +d.g.position.z.toFixed(3)])"
        a0 = await pg.evaluate(q); await pg.wait_for_timeout(1500); a1 = await pg.evaluate(q)
        mv = max(abs(a0[i][0]-a1[i][0]) + abs(a0[i][1]-a1[i][1]) for i in range(len(a0)))
        ok(len(a0) == 3 and mv > .05, "⑥ 오리 3마리가 떠다님 (1.5초에 %.2f)" % mv)
        await pg.evaluate("()=>{ GUARD.lv=2; }")
        a0 = await pg.evaluate(q); await pg.wait_for_timeout(1200); a1 = await pg.evaluate(q)
        mv2 = max(abs(a0[i][0]-a1[i][0]) + abs(a0[i][1]-a1[i][1]) for i in range(len(a0)))
        ok(mv2 < .001, "⑥ 가벼운 모드면 오리가 멈춤 (%.3f)" % mv2)
        await pg.evaluate("()=>{ GUARD.lv=0; }")
        # ⑦ 처음 왔어요 알림 (한 번 — 이미 위에서 지나감)
        seen = await pg.evaluate("()=>localStorage.getItem('hyeng_proto_fishisle')")
        ok(seen == "1", "⑦ 「호수 섬 낚시터에 왔어요」 알림 한 번 (기억 %s)" % seen)
        await pg.screenshot(path=OUT + "fish746.png")
        await br.close()
    ok(not real_errs(errs), "오류 없음 %s" % real_errs(errs)[:2])
    print("\nFAIL" if bad else "\nPASS", len(bad)); sys.exit(1 if bad else 0)
asyncio.run(main())

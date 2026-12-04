"""(v749) 🕹 오락실 다듬기 (mytown-polish 순서: 광장 → 입구 → 들어가기 → 돌아오기)
   ① 광장 🪧 이정표 — 광장 안 · 걸어갈 수 있음 · 「🕹 오락실 · 놀이 섬」 금색 판이 놀이 섬 쪽을 가리킴 · 가까이 가면 상황 단추 「이정표」 → 누르면 HY폰 지도
   ② 놀이 섬 문 = 네온 「🕹 오락실」 판 (앞뒤) · 광장에서 문까지 걸어서 이어짐
   ③ 게임 집 문 앞 = 상황 단추(물총 아레나) + 오늘 🪙 판 수 · 그 집 문만 빛남 · 멀어지면 꺼짐
   ④ 단추 → 로비 → 돌아가기 / ▶ 시작 → 게임 → 나가기 = 섬 · 문 앞 그대로 · 단추 다시 켜짐
   ⑤ 사진: 휴대폰·패드 (광장 이정표 · 오락실 문 · 문 빛)"""
import asyncio, sys, os, json, math
os.environ["HY_REAL3D"] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from fakefb import fake
from playwright.async_api import async_playwright
bad = []; errs = []
def ok(c, m):
    print(("OK  " if c else "BAD ") + m, flush=True)
    if not c: bad.append(m)
OUTD = OUT + "arcade749/"; os.makedirs(OUTD, exist_ok=True)
SETUP = """()=>{ localStorage.setItem('hyeng_proto_code', JSON.stringify('QAAR1')); localStorage.setItem('hyeng_nick', '콩콩'); localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99})); localStorage.setItem('hyeng_isle_v5','1'); }"""
async def act_btn(pg):
    return await pg.evaluate("()=>{ const b=document.getElementById('ihAct'); if(!b) return null; const r=b.getBoundingClientRect(), c=b.querySelector('.ihCnt'); return {on:b.classList.contains('on'), t:b.innerText.replace(/\\s+/g,' '), w:Math.round(b.offsetWidth), cnt:c?c.textContent:''}; }")
async def wait_btn(pg, sub, n=40):
    b = None
    for _ in range(n):
        b = await act_btn(pg)
        if b and b["on"] and sub in b["t"]: return b
        await pg.wait_for_timeout(250)
    return b
async def face_to(pg, x, z):
    await pg.evaluate("([x,z])=>{ const h=hero.g.position; const a=Math.atan2(x-h.x, z-h.z); yaw=yawTo=a+Math.PI; dirty=true; }", [x, z])
async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        for (W, H, tag) in ((820, 1180, "pad"), (390, 844, "phone")):
            ctx = await br.new_context(viewport={"width": W, "height": H}, has_touch=True, is_mobile=W < 700)
            pg = await ctx.new_page(); pg.on("pageerror", lambda e: errs.append(str(e)))
            await pg.route("**/*", fake); await pg.goto(ORIGIN + "proto/house.html?isle=1&v5=1"); await pg.wait_for_timeout(400)
            await pg.evaluate(SETUP); await pg.reload(); await pg.wait_for_timeout(2600)
            await pg.evaluate("()=>HOUSE.exitRoom()")
            for _ in range(280):
                if await pg.evaluate("()=>HOUSE.place()==='isle' && !HOUSE.trip().busy"): break
                await pg.wait_for_timeout(250)
            await pg.evaluate("()=>{ HOUSE.setWx(false); tShift=0; }"); await pg.wait_for_timeout(600)
            if tag == "pad":
                # ① 이정표
                r = await pg.evaluate("""()=>{ const S=ISLE.SPOT.sgpost, c=ISLE.plazaCell(), R=ISLE.reachFrom(c[0],c[1]); if(!S) return null; const x=Math.floor(S[0]), z=Math.floor(S[2]); let near=false;
                    for(let dx=-2;dx<=2;dx++) for(let dz=-2;dz<=2;dz++) if(R[(x+dx)*ISLE.N+(z+dz)]) near=true;
                    const pl=Math.hypot(S[0]-ISLE.OX, S[2]-ISLE.OZ); return {S, near, pl:+pl.toFixed(2)}; }""")
                ok(bool(r) and r["near"] and r["pl"] < 8, "① 광장 🪧 이정표 (광장 안 · 걸어서 감) %s" % r)
                s = r["S"] if r else [0, 0, 0]
                await pg.evaluate("([x,y,z])=>TFAC.warp(x+1.4, z+1.2)", s); await pg.wait_for_timeout(800)
                b = await wait_btn(pg, "이정표"); ok(bool(b and b["on"] and "이정표" in b["t"]), "① 가까이 = 상황 단추 「🪧 이정표」 %s" % b)
                await face_to(pg, s[0], s[2]); await pg.wait_for_timeout(900)
                await pg.screenshot(path=OUTD + "plaza_sign_pad.png")
                await pg.evaluate("()=>document.getElementById('ihAct').click()"); await pg.wait_for_timeout(700)
                mp = await pg.evaluate("()=>{ const m=document.querySelector('#ihMap.on, .ihMap.on, #ihm.on, [id^=ihMap].on'); return !!m || !!document.querySelector('.ihMapIn'); }")
                ok(mp, "① 누르면 HY폰 지도")
                await pg.evaluate("()=>{ document.querySelectorAll('.on').forEach(e=>{ if(/ihMap|ihm/.test(e.id||'')) e.classList.remove('on'); }); try{ IHUD.fan(false); }catch(e){} }"); await pg.wait_for_timeout(300)
                gold = await pg.evaluate("""()=>{ const S=ISLE.SPOT.sgpost, Z=ISLE_MAP.zones.find(z=>z.k==='park'), gx=Z.gate[0]+ISLE.OX, gz=Z.gate[1]+ISLE.OZ; const a=Math.atan2(gx-S[0], gz-S[2]);
                    let best=null; ISLE.G.traverse(m=>{ if(m.name==='sgBoard_park') best=m; });
                    if(!best) return null; const d=Math.atan2(best.position.x-S[0], best.position.z-S[2]); return {err:+Math.abs(((d-a+Math.PI*3)%(Math.PI*2))-Math.PI).toFixed(2)}; }""")
                ok(bool(gold) and gold["err"] < 0.35, "① 금색 「🕹 오락실」 판이 놀이 섬 쪽 %s" % gold)
                # ② 오락실 문
                r = await pg.evaluate("""()=>{ const G=ISLE.SPOT.parkGate, c=ISLE.plazaCell(), R=ISLE.reachFrom(c[0],c[1]); if(!G) return null; const x=Math.floor(G[0]), z=Math.floor(G[2]); let n=0; ISLE.G.traverse(m=>{ if(m.name==='arcSign') n++; });
                    let reach=false; for(let dx=-2;dx<=2;dx++) for(let dz=-2;dz<=2;dz++) if(R[(x+dx)*ISLE.N+(z+dz)]) reach=true; return {G, n, reach}; }""")
                ok(bool(r) and r["n"] == 2 and r["reach"], "② 놀이 섬 문 = 네온 「🕹 오락실」 판 앞뒤 · 광장에서 걸어서 이어짐 %s" % r)
                g = r["G"] if r else [0, 0, 0]
                await pg.evaluate("([x,y,z])=>TFAC.warp(x-7, z+.5)", g); await pg.wait_for_timeout(1200)
                await face_to(pg, g[0] + 4, g[2]); await pg.wait_for_timeout(1200)
                await pg.screenshot(path=OUTD + "park_gate_pad.png")
            # ③ 아레나 문 앞
            dr = await pg.evaluate("()=>{ const m=MG.DG.arena && MG.DG.arena.m; return m ? [m.position.x, m.position.z] : null; }")
            ok(bool(dr), "③ 게임 집 문 빛이 있음 (%s)" % tag)
            sp = await pg.evaluate("()=>MG.SPOT.arena")
            ax, az = await pg.evaluate("()=>MG.DOOR.arena")
            await pg.evaluate("([x,z])=>TFAC.warp(x, z)", [ax, az]); await pg.wait_for_timeout(800)
            b = await wait_btn(pg, "아레나"); await pg.wait_for_timeout(1500)
            ok(bool(b and b["on"] and "아레나" in b["t"] and b["cnt"] == "🪙3" and b["w"] >= 48), "③ 문 앞 = 「물총 아레나」 단추 + 오늘 🪙3 · 48px 넘음 %s (%s)" % (b, tag))
            gl = await pg.evaluate("()=>Object.fromEntries(Object.entries(MG.DG).map(([k,d])=>[k, d.m.visible ? +d.m.material.opacity.toFixed(2) : 0]))")
            ok(gl.get("arena", 0) > 0.1 and all(v == 0 for k, v in gl.items() if k != "arena"), "③ 아레나 문만 빛남 %s" % gl)
            await face_to(pg, sp[0], sp[2]); await pg.wait_for_timeout(900)
            await pg.screenshot(path=OUTD + "arena_door_%s.png" % tag)
            # ④ 들어가기 → 나가기 (아레나 = 자기 메뉴 화면) · 로비가 있는 게임 = 발판 게임
            h0 = await pg.evaluate("()=>[hero.g.position.x, hero.g.position.z]")
            await pg.evaluate("()=>document.getElementById('ihAct').click()"); await pg.wait_for_timeout(2500)
            ok(await pg.evaluate("()=>MG.on && MG.k==='arena'"), "④ 단추 → 💦 물총 아레나 메뉴 (%s)" % tag)
            if tag == "pad": await pg.screenshot(path=OUTD + "arena_menu_pad.png")
            await pg.evaluate("()=>MG.exit()"); await pg.wait_for_timeout(1600)
            st = await pg.evaluate("()=>({on:MG.on, place:HOUSE.place(), x:hero.g.position.x, z:hero.g.position.z})")
            ok(not st["on"] and st["place"] == "isle" and math.hypot(st["x"] - h0[0], st["z"] - h0[1]) < 0.6, "④ 나가기 = 섬 · 문 앞 그대로 %s (%s)" % (st, tag))
            b = await wait_btn(pg, "아레나"); ok(bool(b and b["on"] and "아레나" in b["t"]), "④ 나온 뒤 단추 다시 켜짐 (다시 하기 쉬움) (%s)" % tag)
            if tag == "pad":
                gx, gz = await pg.evaluate("()=>MG.DOOR.fruit")
                await pg.evaluate("([x,z])=>TFAC.warp(x, z)", [gx, gz]); await pg.wait_for_timeout(800)
                b = await wait_btn(pg, "과일"); ok(bool(b and b["on"] and "🪙" in b["cnt"] and "과일" in b["t"]), "③ 과일 합치기 문 앞 = 그 게임 단추 %s" % b)
                await pg.wait_for_timeout(2500)
                gl = await pg.evaluate("()=>Object.fromEntries(Object.entries(MG.DG).map(([k,d])=>[k, d.m.visible ? 1 : 0]))")
                ok(gl.get("fruit") == 1 and gl.get("arena") == 0, "③ 문을 옮기면 빛도 옮겨 감 (아레나 꺼짐) %s" % gl)
                await pg.evaluate("()=>document.getElementById('ihAct').click()"); await pg.wait_for_timeout(1500)
                ok(await pg.evaluate("()=>MG.on && MG.k==='fruit'"), "④ 과일 합치기 → 그 게임 메뉴")
                await pg.screenshot(path=OUTD + "fruit_menu_pad.png")
                await pg.evaluate("()=>MG.exit()"); await pg.wait_for_timeout(1600)
                b = await wait_btn(pg, "과일"); ok(bool(b and b["on"] and "과일" in b["t"]) and not await pg.evaluate("()=>MG.on"), "④ 나가기 → 과일 가게 문 앞 단추 그대로")
                await pg.evaluate("([x,z])=>TFAC.warp(x, z)", [gx + 12, gz - 12]); await pg.wait_for_timeout(1500)
                await pg.wait_for_timeout(2500); ok(not await pg.evaluate("()=>MG.DG.fruit.m.visible"), "③ 멀어지면 문 빛 꺼짐 (안 그림)")
            await ctx.close()
        ok(not errs, "화면 오류 없음 %s" % errs[:3])
        await br.close()
    print("BAD %d" % len(bad) if bad else "ALL OK"); sys.exit(1 if bad else 0)
asyncio.run(main())

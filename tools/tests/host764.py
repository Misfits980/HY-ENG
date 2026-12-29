"""(v764) 사용자: 「물총놀이랑 그림그리기는 ?」 — 방장 패드가 꺼졌다 켜지거나 와이파이가 끊겼다 이어질 때
   ① 🎨 그림 맞히기 셋: 방장이 잠든 사이 다음 아이가 이어받음 → 방장이 돌아와도 판이 안 되돌아가고 점수 그대로 · 방장은 한 명 (전: 1판으로 되돌아감 · 점수 사라짐)
      예전 받기(폴링) · 계속 받기(스트림) 둘 다 · 깨어난 뒤 계속 받기가 살아 있음 (전: 「막힌 망」으로 알고 끝까지 느린 받기)
   ② 🎨 방장 와이파이가 14초 끊겼다 이어짐 → 그 아이만 끝나지 않고 친구들이 하던 판으로 돌아옴
   ③ 🎨 방장이 나가면 5초 안에 이어감 (전: 8초)
   ④ 💦 물총 아레나 둘 + 봇: 방장이 돌아와도 봇 단계·점수 그대로 · 봇이 맵 밖으로 안 날아감 (전: 0 으로 · −85m)
   ⑤ 대기방에서 방장이 잠든 사이 바뀌면 「게임 시작」은 한 명만"""
import asyncio, sys, os
os.environ["HY_REAL3D"] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
import fakefb
from fakefb import fake
from draw635 import menu
from playwright.async_api import async_playwright
_t = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "mgnet714.py"), encoding="utf-8").read()
FAKE_ES = _t.split('FAKE_ES="""')[1].split('"""')[0]   # 가짜 「계속 받기」 (mgnet714 는 불러오면 바로 돌아서 글만 가져옴)
bad = []
def ok(c, m):
    print(("OK  " if c else "BAD ") + m, flush=True)
    if not c: bad.append(m)
OFF = "()=>{ window.__o=window.requestAnimationFrame; window.__q=[]; window.requestAnimationFrame=f=>{ __q.push(f); return 1; }; }"
ON = "()=>{ window.requestAnimationFrame=window.__o; __q.splice(0).forEach(f=>requestAnimationFrame(f)); }"
CUT = lambda r: r.abort() if "firebase" in r.request.url else r.fallback()
async def boot(br, nick, code, es):
    ctx = await br.new_context(viewport={"width": 844, "height": 390}, is_mobile=True, has_touch=True)
    if es: await ctx.add_init_script(FAKE_ES)
    pg = await ctx.new_page(); errs = []; pg.set_default_timeout(120000); pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
    await pg.route("**/*", fake); await pg.goto(ORIGIN + "proto/house.html?isle=1&perf=off"); await pg.wait_for_timeout(300)
    await pg.evaluate("([n,c])=>{ localStorage.setItem('hyeng_proto_code', JSON.stringify(c)); localStorage.setItem('hyeng_nick', n); localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99})); localStorage.setItem('hyeng_isle_v5','1'); }", [nick, code])
    await pg.reload(); await pg.wait_for_timeout(2600); return ctx, pg, errs
async def until(fn, sec):
    for _ in range(int(sec / .4)):
        if await fn(): return True
        await asyncio.sleep(.4)
    return False
G = "()=>{ const R=MG.run, G=R.G, S=G.sc||{}; return {ph:G.ph, rd:G.rd|0, sq:G.sq|0, sum:Object.values(S).reduce((a,b)=>a+(b|0),0), hc:((R.RM.d||{}).h||{}).c, end:!!document.querySelector('#mgUI .puRank'), net:R.RM.net()}; }"
JUMP = "(s)=>{ TWN8.test=(TWN8.test||0)+s; }"
async def draw(br, es, how):
    fakefb.DB.clear(); T = {}; nm = f"{'스트림' if es else '폴링'}"
    for n, c in (("포포", "HA"), ("민수", "HB"), ("지우", "HC")): T[c] = await boot(br, n, c, es); await menu(T[c][1])
    A, B, C = (T[k][1] for k in ("HA", "HB", "HC"))
    await A.evaluate("()=>MG.run.menuGo('co')"); await A.wait_for_timeout(400); await A.evaluate("()=>MG.run.RM.make()"); await A.wait_for_timeout(700)
    for x in (B, C):
        await x.evaluate("()=>MG.run.menuGo('co')")
        async def seen():
            await x.evaluate("()=>MG.run.RM.list()"); return await x.evaluate("()=>document.querySelectorAll('#mgUI [data-j]').length")
        await until(seen, 12); await x.evaluate("()=>document.querySelector('#mgUI [data-j]').click()"); await x.wait_for_timeout(700)
    async def three(): return await A.evaluate("()=>MG.run.RM.live(true).length") == 3
    await until(three, 10)
    if how == "wait":
        await A.evaluate(OFF); await asyncio.sleep(5)
        for x in (A, B, C): await x.evaluate(JUMP, 9000)
        async def got(): return await B.evaluate("()=>MG.run.RM.host")
        ok(await until(got, 12), "⑤ 방장이 잠들면 다음 아이가 👑"); await A.evaluate(ON)
        async def one():   # (v765) 「한 명만」이 뜻 — 누구인지는 안 따짐 (v764 에서도 두 번에 한 번은 셋째 아이가 👑 · 느린 기기에서 둘째의 소식이 늦으면)
            v = [await x.evaluate("()=>!!document.querySelector('#mgUI .mgRoomP [data-st]')") for x in (A, B, C)]; return sum(v) == 1 and not v[0]
        ok(await until(one, 8), f"⑤ 돌아온 뒤 「게임 시작」은 한 명만 {[await x.evaluate('()=>!!document.querySelector(`#mgUI .mgRoomP [data-st]`)') for x in (A, B, C)]}")
    else:
        await A.evaluate("()=>document.querySelector('#mgUI [data-st]').click()"); await A.wait_for_timeout(700)
        async def play(): return all([await x.evaluate("()=>MG.run.mode==='co-play' && MG.run.G.ph==='pick' && MG.run.G.rd===1") for x in (A, B, C)])
        ok(await until(play, 20), f"{nm} 셋이 같이 시작"); await A.evaluate("()=>MG.run.pick(0)")
        async def dr(): return all([await x.evaluate("()=>MG.run.G.ph==='draw'") for x in (A, B, C)])
        await until(dr, 10)
        if how == "leave":
            t0 = asyncio.get_event_loop().time(); await A.evaluate("()=>MG.exit()")
            async def go(): g = await B.evaluate(G); return g["ph"] == "show" or g["rd"] > 1
            await until(go, 15); t = asyncio.get_event_loop().time() - t0; g = await B.evaluate(G)
            ok(g["hc"] == "HB" and t < 9, f"③ 방장이 나감 → {t:.1f}초 뒤 이어감 {g}")
        else:
            w = await A.evaluate("()=>MG.run.ans()")
            if how == "sleep": await A.evaluate(OFF); await asyncio.sleep(5)
            else: await A.route("**/*", CUT); await asyncio.sleep(12)
            if how == "sleep":
                for x in (A, B, C): await x.evaluate(JUMP, 9000)
            async def took(): return await B.evaluate("()=>((MG.run.RM.d||{}).h||{}).c") == "HB"
            ok(await until(took, 14), f"{nm} {how}: 다음 아이(민수)가 이어받고 방에 적음")
            for x in (B, C): await x.evaluate("()=>{ MG.run.fast=true; }")
            async def nxt():
                await B.evaluate("()=>{ const b=document.querySelector('#mgUI .dwOv.on [data-p]'); if(b) b.click(); }"); g = await B.evaluate(G); return g["rd"] >= 2 and g["ph"] == "draw"
            await until(nxt, 40)
            await C.evaluate("(s)=>{ MG.run.typeWord(s); MG.run.submit(); }", await B.evaluate("()=>MG.run.ans()"))
            async def pts(): return (await B.evaluate(G))["sum"] > 0
            await until(pts, 8); g0 = await B.evaluate(G); a0 = await A.evaluate(G)
            if how == "sleep": await A.evaluate(ON)
            else: await A.unroute("**/*", CUT)
            low = []; same = 0
            for _ in range(24):
                await asyncio.sleep(.4); gs = [await x.evaluate(G) for x in (A, B, C)]
                low += [g for g in gs[1:] if g["rd"] < g0["rd"] or g["sum"] < g0["sum"]]
                if gs[0]["rd"] >= g0["rd"] and gs[0]["sum"] >= g0["sum"] and not (gs[0]["end"] and gs[1]["ph"] != "end"): same += 1
            ok(not low, f"①② {nm} {how}: 방장이 돌아와도 안 되돌아감 (그때 {g0['rd']}판 · {g0['sum']}점 / 잠든 화면 {a0['rd']}판) {low[:2]}")
            ok(same >= 14, f"①② {nm} {how}: 돌아온 아이도 같은 판 {same}/24 {gs[0]}")
            ok(all(g["hc"] == "HB" for g in gs), f"①② {nm} {how}: 방장은 한 명 {[g['hc'] for g in gs]}")
            if es: ok(gs[0]["net"]["stream"] and not gs[0]["net"]["dead"], f"① 깨어난 뒤에도 계속 받기 {gs[0]['net']}")
    ok(not sum((T[k][2] for k in T), []), f"{nm} {how} 오류 없음 {[T[k][2][:2] for k in T]}")
    for k in T: await T[k][0].close()
BOT = "()=>({au:MG.run.NETR.authority(), b:MG.run.ACT.filter(a=>a.bot).map(a=>[a.wi,a.kills,+a.p.x.toFixed(1),+a.p.z.toFixed(1)])})"
async def arena(br):
    fakefb.DB.clear(); cA, A, eA = await boot(br, "포포", "HA", True); cB, B, eB = await boot(br, "민수", "HB", True)
    for x in (A, B): await x.evaluate("()=>MG.enter('arena',{md:'gun',mode:'co', diff:'normal', quick:1})"); await x.wait_for_function("()=>MG.on && MG.run && MG.run.NETR", timeout=60000)
    await A.wait_for_timeout(800); await A.evaluate("()=>document.querySelector('#mgUI .mgRoomP [data-mk]').click()"); await A.wait_for_timeout(900)
    async def seen(): return await B.evaluate("()=>document.querySelectorAll('#mgUI .mgRoomP [data-j]').length")
    await until(seen, 15); await B.evaluate("()=>document.querySelector('#mgUI .mgRoomP [data-j]').click()"); await B.wait_for_timeout(900)
    await A.evaluate("()=>document.querySelector('#mgUI .mgRoomP [data-st]').click()"); await A.wait_for_timeout(500)
    for x in (A, B): await x.evaluate(JUMP, 10000)
    async def play(): return all([await x.evaluate("()=>MG.run.NETR.phase==='play' && MG.run.ACT.filter(a=>a.bot).length===4") for x in (A, B)])
    ok(await until(play, 30), "④ 아레나 둘 + 봇 4")
    for x in (A, B): await x.evaluate("()=>{ MG.run.D.dm=0; }"); await x.evaluate(JUMP, 6500)
    await asyncio.sleep(3); await A.evaluate(OFF); await asyncio.sleep(5)
    for x in (A, B): await x.evaluate(JUMP, 9000)
    async def took(): return await B.evaluate("()=>MG.run.NETR.d.h.c") == "HB"
    ok(await until(took, 14), "④ 방장이 잠들면 다음 아이가 봇을 이어받음")
    await B.evaluate("()=>{ MG.run.ACT.filter(a=>a.bot).forEach((a,i)=>{ a.wi=3; a.kills=7+i; }); }"); await asyncio.sleep(1.5); await A.evaluate(ON); R = []
    for _ in range(14): await asyncio.sleep(.5); R.append([await x.evaluate(BOT) for x in (A, B)])
    far = [r for q in R for g in q for r in g["b"] if abs(r[2]) > 32 or abs(r[3]) > 32]; drop = [g["b"] for q in R for g in q[1:] if any(r[0] < 3 or r[1] < 7 for r in g["b"])]
    ok(not far and not drop, f"④ 돌아온 뒤 봇 단계·점수 그대로 · 맵 안 {far[:2]} {drop[:1]}")
    ok(not R[-1][0]["au"] and R[-1][1]["au"] and all(r[0] >= 3 for r in R[-1][0]["b"]), f"④ 방장은 한 명 · 돌아온 화면도 같은 단계 {R[-1][0]}")
    ok(not (eA + eB), f"④ 오류 없음 {(eA + eB)[:3]}"); await cA.close(); await cB.close()
async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        for a in ((False, "sleep"), (True, "sleep"), (True, "cut"), (False, "leave"), (False, "wait")): await draw(br, *a)
        await arena(br); await br.close()
    print("BAD", len(bad)); sys.exit(1 if bad else 0)
if __name__ == "__main__": asyncio.run(main())

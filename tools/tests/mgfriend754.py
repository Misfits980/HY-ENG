"""(v754 · 4차 시안 P3-mgfriend) 🎮 오락실 문 위 칩 — 누가 하는지 · 「같이 하기」(기다리는 방 → 방 목록 없이 바로) / 「나도 하기」
   ① 게임 안 아이 = /hy/day/mgw<날>/<코드> {k, n, s, r, c, x, pc} · 방 만들면 s=w · 내 그림 pc
   ② 친구가 문 가까이 오면 문 이름표 위 칩 「🎮 1」
   ③ 칩 누르면 판: 게임 이름 · 여럿이 하는 게임 · 친구 그림·이름 · 「기다리는 방 · 1/6」 · 「같이 하기」
   ④ 「같이 하기」 = 물총 아레나가 열리고 방 목록 없이 바로 친구 방 (가짜 서버 방에 두 아이)
   ⑤ 나오면 칩 정보 지움
   ⑥ 혼자 하는 게임(과일 합치기) = 「지금 하는 중」 · 「나도 하기」 → 그 게임 안내 창
   ⑦ 휴대폰 사진"""
import asyncio, sys, os
os.environ["HY_REAL3D"] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from fakefb import fake, DB
from playwright.async_api import async_playwright

def mgw():
    d = DB.get("hy", {}).get("day", {})
    for k, v in d.items():
        if k.startswith("mgw") and isinstance(v, dict): return v
    return {}

async def main():
    bad = []; errs = []
    def ok(c, m):
        print(("OK  " if c else "BAD ") + m, flush=True)
        if not c: bad.append(m)
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        async def kid(code, name):
            ctx = await br.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
            pg = await ctx.new_page(); pg.on("pageerror", lambda e: errs.append(name + ": " + str(e)))
            await pg.route("**/*", fake); await pg.goto(ORIGIN + "proto/house.html?isle=1&iplay=test"); await pg.wait_for_timeout(600)
            await pg.evaluate("""([c,n])=>{ Object.keys(localStorage).filter(k=>k.startsWith('hyeng_proto_')||k.startsWith('hyeng_isle')||k==='hyeng_pic').forEach(k=>localStorage.removeItem(k));
                localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99})); localStorage.setItem('hyeng_proto_baitok','1');
                localStorage.setItem('hyeng_proto_code', JSON.stringify(c)); localStorage.setItem('hyeng_nick', n); }""", [code, name])
            await pg.reload(); await pg.wait_for_timeout(1800); return pg
        async def until(pg, js, n=120, arg=None):
            for _ in range(n):
                try:
                    if await (pg.evaluate(js, arg) if arg is not None else pg.evaluate(js)): return True
                except Exception: pass
                await pg.wait_for_timeout(250)
            return False
        async def enter(pg):
            await pg.evaluate("()=>HOUSE.exitRoom()"); return await until(pg, "()=>HOUSE.place()==='isle' && !HOUSE.trip().busy && !HOUSE.hero().slide")

        A = await kid("KONG2", "콩콩"); B = await kid("TOTO3", "토토")
        ok(await enter(A) and await enter(B), "두 아이 🏝 들어감")
        # ① 콩콩 = 물총 아레나 방 만들기
        await A.evaluate("()=>{ HYCHAT.setPic('c8.1'); MG.enter('arena',{md:'gun',mode:'co', quick:1}); }")
        ok(await until(A, "()=>MG.on && !!document.querySelector('#mgUI .mgRoomP [data-mk]')", 60), "① 콩콩 물총 아레나 같이 하기 방 목록")
        await A.evaluate("()=>document.querySelector('#mgUI .mgRoomP [data-mk]').click()"); await A.wait_for_timeout(1200)
        for _ in range(40):   # (v774) 방 뒤에 진짜 맵을 그려서 그래픽카드 없는 시험 기기에서는 조금 늦음
            if mgw().get("KONG2", {}).get("s") == "w": break
            await A.wait_for_timeout(250)
        w = mgw().get("KONG2", {})
        ok(w.get("k") == "arena" and w.get("s") == "w" and w.get("r") and w.get("x") == 6 and w.get("pc") == "c8.1" and w.get("n") == "콩콩", "① 누가 하는지 기록 = 아레나 · 기다리는 방 · 내 그림 %s" % w)
        room = w.get("r", "")
        # ② 토토 = 아레나 문 가까이 → 칩
        await B.evaluate("()=>{ const D=MG.DOOR.arena; TFAC.warp(D[0]+1.2, D[1]+3); }")
        ok(await until(B, "()=>{ const u=document.querySelector('.tl[data-k=mg_arena] .mgW'); return !!u && /1/.test(u.textContent); }", 60), "② 토토 화면: 아레나 문 이름표 위 칩 「🎮 1」")
        await B.evaluate("()=>{ const D=MG.DOOR.arena, S=MG.SPOT.arena; TFAC.warp(D[0], D[1]); }"); await B.wait_for_timeout(700)
        await B.evaluate("()=>{ const S=MG.SPOT.arena, h=hero.g.position; const a=Math.atan2(S[0]-h.x, S[2]-h.z); yaw=yawTo=a+Math.PI; dirty=true; }"); await B.wait_for_timeout(1500)
        r = await B.evaluate("()=>{ const u=document.querySelector('.tl[data-k=mg_arena] .mgW'); if(!u) return null; const q=u.getBoundingClientRect(), s=getComputedStyle(u.parentNode); return [Math.round(q.left), Math.round(q.top), Math.round(q.right), Math.round(q.bottom), s.display, +s.opacity, innerWidth, innerHeight]; }")
        cs = await B.evaluate("()=>{ const u=document.querySelector('.tl[data-k=mg_arena] .mgW'), s=getComputedStyle(u), l=u.parentNode.getBoundingClientRect(), q=u.getBoundingClientRect(); return [s.position, q.bottom<=l.top+2]; }")
        ok(cs == ["absolute", True], "② 칩 = 이름표 위 따로 뜬 알약 (판을 열기 전에도) %s" % cs)
        ok(bool(r) and r[4] != "none" and r[5] > 0.5 and r[0] >= 0 and r[1] >= 0 and r[2] <= r[6] and r[3] <= r[7], "② 문 앞에 서서 문을 보면 칩이 화면 안에 보임 %s" % r)
        await B.screenshot(path=OUT + "mgfriend754_chip.png")
        # ③ 판
        await B.evaluate("()=>document.querySelector('.tl[data-k=mg_arena] .mgW').click()"); await B.wait_for_timeout(400)
        r = await B.evaluate("""()=>{ const W=document.getElementById('mgWho'); const rw=[...W.querySelectorAll('.rw')]; return [W.classList.contains('on'), W.querySelector('.hd').innerText, rw.length, rw[0] && rw[0].innerText, (rw[0] && rw[0].querySelector('button')||{}).className, (rw[0] && rw[0].querySelector('.pc')||{getAttribute:()=>''}).getAttribute('style')||'']; }""")
        ok(r[0] and "물총 아레나" in r[1] and "여럿이" in r[1] and r[2] == 1 and "콩콩" in r[3] and "기다리는 방 · 1/6" in r[3] and "같이 하기" in r[3] and r[4] == "jn" and "char-portraits" in r[5], "③ 판: 물총 아레나 · 여럿이 · 콩콩 늑대 그림 · 기다리는 방 1/6 · 같이 하기 %s" % r[:4])
        bx = await B.evaluate("()=>{ const q=document.getElementById('mgWho').getBoundingClientRect(); return [q.left, q.right, q.top, q.bottom, innerWidth, innerHeight]; }")
        ok(bx[0] >= 0 and bx[1] <= bx[4] and bx[2] >= 0 and bx[3] <= bx[5], "③ 판이 화면 안 %s" % bx)
        await B.screenshot(path=OUT + "mgfriend754_who.png")
        # ④ 같이 하기 → 바로 콩콩 방
        await B.evaluate("()=>document.querySelector('#mgWho .jn').click()")
        ok(await until(B, "()=>MG.on && MG.k==='arena'", 80), "④ 같이 하기 → 물총 아레나 열림")
        ok(await until(B, "(rid)=>{ const P=document.querySelector('#mgUI .mgRoomP'); return !!P && /콩콩의 방/.test(P.innerText); }", 60, room), "④ 방 목록 없이 바로 「콩콩의 방」")
        await B.wait_for_timeout(800)
        rp = None
        for k, v in DB.get("hy", {}).get("day", {}).items():
            if k.startswith("mga") and isinstance(v, dict) and room in v: rp = v[room]
        ok(bool(rp) and "KONG2" in (rp.get("p") or {}) and "TOTO3" in (rp.get("p") or {}), "④ 가짜 서버 방에 콩콩 · 토토 %s" % (list((rp or {}).get("p", {}).keys())))
        for _ in range(40):
            if mgw().get("TOTO3", {}).get("s") == "w": break
            await B.wait_for_timeout(250)
        wb = mgw().get("TOTO3", {})
        ok(wb.get("s") == "w" and wb.get("r") == room and wb.get("c") == 2, "④ 토토 기록도 같은 방 · 2명 %s" % wb)
        await B.screenshot(path=OUT + "mgfriend754_joined.png")
        # ⑤ 나오면 지움
        await A.evaluate("()=>MG.exit()"); await B.evaluate("()=>MG.exit()"); await A.wait_for_timeout(900)
        ok("KONG2" not in mgw() and "TOTO3" not in mgw(), "⑤ 둘 다 나오면 기록 지움 %s" % list(mgw().keys()))
        # ⑥ 혼자 하는 게임
        await until(A, "()=>!MG.on && HOUSE.place()==='isle'", 40); await until(B, "()=>!MG.on && HOUSE.place()==='isle'", 40)
        await A.evaluate("()=>MG.enter('fruit',{})")
        ok(await until(A, "()=>MG.on && MG.k==='fruit'", 60), "⑥ 콩콩 과일 합치기")
        await A.wait_for_timeout(600)
        ok(mgw().get("KONG2", {}).get("k") == "fruit", "⑥ 기록 = 과일 합치기 %s" % mgw().get("KONG2"))
        await B.evaluate("()=>{ const D=MG.DOOR.fruit; TFAC.warp(D[0]+1.2, D[1]+3); MG.PW.rt=-1e9; }")
        ok(await until(B, "()=>!!document.querySelector('.tl[data-k=mg_fruit] .mgW')", 60), "⑥ 과일 문 위 칩")
        await B.evaluate("()=>document.querySelector('.tl[data-k=mg_fruit] .mgW').click()"); await B.wait_for_timeout(400)
        r = await B.evaluate("()=>{ const W=document.getElementById('mgWho'); return [W.querySelector('.hd').innerText, W.querySelector('.rw').innerText, W.querySelector('.rw button').className]; }")
        ok("혼자" in r[0] and "지금 하는 중" in r[1] and "나도 하기" in r[1] and r[2] == "mt", "⑥ 혼자 하는 게임 = 지금 하는 중 · 나도 하기 %s" % r)
        await B.evaluate("()=>document.querySelector('#mgWho .mt').click()")
        ok(await until(B, "()=>{ const L=document.getElementById('mgLob'); return (L && L.classList.contains('on') && /과일/.test(L.innerText)) || (MG.on && MG.k==='fruit'); }", 80), "⑥ 나도 하기 → 과일 합치기 안내 창(또는 바로)")
        ok(not await B.evaluate("()=>document.getElementById('mgWho').classList.contains('on')"), "⑥ 판 닫힘")
        await A.context.close(); await B.context.close(); await br.close()
    errs = [e for e in errs if "Failed to load" not in e and "GL Driver" not in e]
    ok(not errs, "오류 없음 %s" % errs[:5])
    print("\n결과:", "모두 통과 ✅" if not bad else "실패 %d개 ❌" % len(bad))
    for b in bad: print("BAD", b)
    sys.exit(1 if bad else 0)

asyncio.run(main())

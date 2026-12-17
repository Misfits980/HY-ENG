"""(v754 P2 2-2 E) 🏫 수업 게임(교실 배틀) — 늦게 들어온 아이 · 끝난 뒤 들어온 아이 · 9명 넘게 들어온 방에서 TV

   무엇을 보나 (HY_FB_LOCAL = 한 브라우저 안 가짜 Firebase · 바깥 막음 · 진짜 서버에 안 감):
   선생님 TV(1180×820) 한 탭 + 아이 휴대폰(390×844) 탭들 · 명단(지어낸 별명) 12명
   ① 배틀이 60초째 달리는 중(남은 4분)인 방에 아이가 들어옴(Battle.join — 방 번호 넣기와 같은 함수)
      → 3초 안에 문제와 보기 3~4개가 보이고 · 남은 시간이 4분 안팎(처음 5분으로 다시 시작하지 않음) · 서버 아이 줄에 이름이 생김
   ② 끝난 방(st.s='end')에 들어옴 → 문제가 안 나오고 「끝」 화면/안내가 보임 (빈 화면 · 멈춤이 아님)
   ③ 12명이 들어온 방 — 선생님 TV(Battle.reopen)에 오류가 없고 · 12명 모두 순위에 셈 (화면 밖으로 넘치지 않음)
   버그가 있으면 「BAD ① …」 처럼 찍고 exit 1 · 없으면 「OK …」 exit 0
   쓰는 법: cd tools/tests && timeout 600 python3 audit_e_late_join.py"""
import asyncio, sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from playwright.async_api import async_playwright

NM = ["토토", "별사탕", "콩콩", "몽글", "뭉치", "젤리", "쿠키", "마루", "포포", "방울", "새싹이", "구름"]
ROSTER = {"t": {"a": {"n": "사자반"}}, "k": {("k%d" % (i + 1)): {"n": n, "t": "a"} for i, n in enumerate(NM)}}
ROOM = {"cfg": {"set": "elem", "from": 0, "to": 3, "words": [], "dur": 300, "qt": ["mean"], "lvl": "easy"}}

async def main():
    bad = []; errs = []; info = []
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9", "bypass": "127.0.0.1,localhost"})
        ctx = await br.new_context(viewport={"width": 1180, "height": 820})
        await ctx.add_init_script("window.HY_FB_LOCAL=true; window.confirm=()=>true;")
        T = await ctx.new_page(); T.on("pageerror", lambda e: errs.append("T " + str(e)[:160])); await boot(T)
        await T.evaluate("(R)=>FB.set('/hy/roster', R)", ROSTER); await T.evaluate("()=>HyBoss.refresh(true)")
        K = await ctx.new_page(); await K.set_viewport_size({"width": 390, "height": 844}); K.on("pageerror", lambda e: errs.append("K " + str(e)[:160])); await boot(K)
        await K.evaluate("()=>HyBoss.refresh(true)")
        # ① 달리는 중인 방에 늦게
        room = dict(ROOM); now = await T.evaluate("()=>Date.now()")
        room["cfg"] = dict(ROOM["cfg"], made=now - 70000)
        room["st"] = {"s": "run", "t0": now - 60000}
        room["p"] = {"k2": {"n": "별사탕", "sc": 40, "ok": 4, "ng": 0, "at": now}, "k3": {"n": "콩콩", "sc": 30, "ok": 3, "ng": 1, "at": now}}
        await T.evaluate("(o)=>FB.set('/battle/5511', o)", room)
        await K.evaluate("()=>Battle.join('5511', {id:'k1', n:'토토', t:'a'})")
        got = None
        for _ in range(15):
            await K.wait_for_timeout(200)
            got = await K.evaluate("""()=>{ const o=document.getElementById('rdOpts'); return {q:!!Battle.q, opts:o ? o.children.length : 0, left:Math.round(Battle.left ? Battle.left()/1000 : -1), run:Battle.running(), txt:((document.getElementById('rdIn')||{}).innerText||'').slice(0,60).replace(/\\s+/g,' ')}; }""")
            if got["q"] and got["opts"] >= 3: break
        row = await T.evaluate("()=>FB.get('/battle/5511/p/k1')")
        print("   ① 늦게 들어옴:", got, "· 서버 줄", row, flush=True)
        if not (got["q"] and got["opts"] >= 3): bad.append("① 달리는 중인 배틀에 늦게 들어온 아이에게 3초 안에 문제가 안 나옴 %s" % got)
        if not (200 <= got["left"] <= 250): bad.append("① 늦게 들어온 아이의 남은 시간 %s초 (60초 지난 5분 배틀이면 약 240초)" % got["left"])
        if not (row and row.get("n") == "토토"): bad.append("① 늦게 들어온 아이가 서버 아이 줄에 안 생김 %s" % row)
        await K.evaluate("()=>{ Battle.role=null; clearInterval(Battle.t); if(Battle.h) Battle.h.close(); Battle.h=null; Battle.q=null; show('scStart'); }")
        # ② 끝난 방
        room2 = dict(ROOM); room2["st"] = {"s": "end", "t0": now - 400000, "endAt": now - 60000}
        room2["p"] = {"k2": {"n": "별사탕", "sc": 90, "ok": 9, "ng": 0, "at": now - 60000}}
        await T.evaluate("(o)=>FB.set('/battle/5512', o)", room2)
        await K.evaluate("()=>Battle.join('5512', {id:'k4', n:'몽글', t:'a'})"); await K.wait_for_timeout(2500)
        e2 = await K.evaluate("""()=>({q:!!Battle.q, ended:!!Battle.ended, txt:((document.getElementById('rdIn')||document.body).innerText||'').slice(0,120).replace(/\\s+/g,' ')})""")
        print("   ② 끝난 방:", e2, flush=True)
        if e2["q"] or not (e2["ended"] or "끝" in e2["txt"]): bad.append("② 끝난 배틀에 들어온 아이 — 문제가 나오거나 끝 안내가 없음 %s" % e2)
        await K.evaluate("()=>{ Battle.role=null; clearInterval(Battle.t); if(Battle.h) Battle.h.close(); Battle.h=null; Battle.q=null; show('scStart'); }")
        # ③ 12명 방 — 선생님 TV
        room3 = dict(ROOM); room3["st"] = {"s": "run", "t0": now - 30000}
        room3["p"] = {("k%d" % (i + 1)): {"n": n, "sc": (i * 7) % 50, "ok": i % 5, "ng": 0, "at": now} for i, n in enumerate(NM)}
        await T.evaluate("(o)=>FB.set('/battle/5513', o)", room3)
        await T.evaluate("()=>Battle.reopen('5513')"); await T.wait_for_timeout(3000)
        tv = await T.evaluate("""()=>{ const R=Battle.rank ? Battle.rank() : []; const el=document.getElementById('scRaid') || document.body; const W=innerWidth, H=innerHeight; let out=0;
          el.querySelectorAll('*').forEach(x=>{ const r=x.getBoundingClientRect(); if(r.width>0 && r.height>0 && (r.right>W+2 || r.bottom>H+2) && getComputedStyle(x).position!=='fixed') out++; });
          return {n:R.length, out, ox:document.documentElement.scrollWidth-W, txt:(el.innerText||'').slice(0,100).replace(/\\s+/g,' ')}; }""")
        print("   ③ 12명 TV:", tv, flush=True)
        await T.screenshot(path=OUT + "audit_e_late_join_tv12.png")
        if tv["n"] < 12: bad.append("③ 12명 방에서 TV 순위가 %d명만 셈" % tv["n"])
        if tv["ox"] > 2: bad.append("③ 12명 방에서 TV 화면이 옆으로 넘침 %dpx" % tv["ox"])
        await br.close()
    print("errs", real_errs(errs)[:5])
    if real_errs(errs): bad.append("페이지 오류 %s" % real_errs(errs)[:3])
    if bad:
        for b in bad: print("BAD " + b)
        sys.exit(1)
    print("OK 늦게 들어와도 지금 문제·남은 시간 · 끝난 방은 끝 안내 · 12명 방 TV 도 순위 다 셈"); sys.exit(0)

if __name__ == "__main__":
    asyncio.run(main())

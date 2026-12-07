"""🔐 같은 아이 · 같은 기기 · 탭 두 개 — 미리 열어 둔 탭이 옛 공부 기록을 통째로 덮고, 계정이면 그것이 서버까지 올라가는지 (audit 1차 · v742)

무엇을 보나
  아이 계정(toto)으로 로그인한 갤럭시 탭 한 대 · 크롬 탭 두 개(A · B, 같은 저장 칸).
  가짜 서버 = tools/tests/fake_acct_srv.js (진짜 Code.gs + 가짜 시트 + 가짜 Firebase /kacct · /kdev 규칙). 진짜 서버에는 아무 요청도 안 감.
  0) 선생님이 계정을 만들고(시트 서버) · 아이가 탭 A 에서 자판으로 아이디·비밀번호를 누름 → 선생님 승인 → 로그인
  1) 탭 A: Daily 30 지도 → 동그라미 1 → 시작 → Stage 1 을 끝냄 → 60초 저장 시계(시계 앞으로) → 서버 /kacct/<toto>/main 에 Stage 1
  2) 탭 B 를 새로 엶(같은 기기) → Daily 30 지도를 열어 둠 (Stage 1 까지 읽어 둠)
  3) 탭 A: 지도로 돌아가 동그라미 2 → Stage 2 도 끝냄 → 60초 저장 → 서버에 Stage 2 까지 (★ 2개 · 만난 단어 · My Town 셈)
  4) 탭 B 로 돌아와 지도 동그라미 하나만 누름 (진짜 탭) → 60초 저장
     기기 저장(hyeng_study_v1)과 서버 기록 둘 다 Stage 2 가 남아 있어야 하고, 서버가 줄어든 기록을 받았다면 맡겨 둔 것(park)이라도 있어야 한다.
  5) 탭 A: 칩 → 내 계정 → 「로그아웃」 2초 꾹 → 이 기기 공부 기록이 지워짐 → 탭 B 에서 동그라미 하나 누름
     로그아웃한 기기에 앞 아이 공부 기록이 다시 생기면 안 된다 (다음에 로그인하는 아이에게 섞임).

버그가 있으면
  「BAD 미리 열어 둔 탭 B 동그라미 한 번에 기기 공부 기록이 되돌아감 — ★ … → … · 만난 단어 20 → 10 · My Town 오늘 셈 2 → 1」 (Study 메모리 m 을 그대로 setItem)
  「BAD 서버 /kacct 기록이 Stage 2 → Stage 1 로 줄었는데 「충돌 없음」으로 저장되고 park 도 없음 …」 (두 탭이 hyeng_acct_sync 를 같이 써서 rev 가 맞음)
  「BAD 로그아웃한 뒤 탭 B 한 번 누름 → 비운 기기에 앞 아이 공부 기록이 다시 써짐 …」
  을 찍고 exit 1.
고쳐지면 「OK …」 · exit 0. 준비(로그인·Stage 끝내기 등)가 안 되면 「FAIL 준비: …」 · exit 2 (시험 문제 · 버그 아님).
페이지 오류는 real_errs 로 걸러 「errs [...]」.
쓰는 법: cd tools/tests && timeout 600 python3 audit_c_two_tab_stale.py"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, subprocess, json, time
from acct723 import http, db, wire, ui, typeId, pin, ROSTER
import acct723
from playwright.async_api import async_playwright

PORT = 8590 + (os.getpid() % 190)      # 다른 점검자 · acct723(8790~) 과 안 겹치게 프로세스마다
acct723.PORT = PORT                    # http()/db()/wire() 가 이 포트를 씀
OUTD = OUT + "audit_c_two_tab_stale/"; os.makedirs(OUTD, exist_ok=True)

def gs(o):
    st, b = http("POST", "/gs", json.dumps(dict(o, key="HYENG", tk="TK")))   # 앱이 보내는 것과 같은 모양 (key = 앱 공용 값 · tk = 선생님 열쇠)
    return json.loads(b)

def srv_main(uid):
    """서버 /kacct/<uid>/main 의 rev · 공부 기록 요약 · park 개수"""
    k = db()["db"].get("kacct", {}).get(uid, {})
    m = k.get("main") or {}
    st = {}
    try:
        data = json.loads(m.get("d") or "{}").get("data") or {}
        st = json.loads(data.get("hyeng_study_v1") or "{}")
    except Exception: pass
    lv = {x: v for x, v in (st.get("lv") or {}).items() if v > 0}
    return {"rev": m.get("rev"), "lv": lv, "seen": len(st.get("seen") or {}), "tw": st.get("tw"), "park": len(k.get("park") or {})}

LOCAL = """()=>{ let s=null; try{ s=JSON.parse(localStorage.getItem('hyeng_study_v1')||'null'); }catch(e){}
  if(!s) return {has:false, lv:{}, seen:0, tw:null, days:null};
  const lv={}; Object.keys(s.lv||{}).forEach(k=>{ if(s.lv[k]>0) lv[k]=s.lv[k]; });
  return {has:true, lv, seen:Object.keys(s.seen||{}).length, tw:s.tw||null, days:s.days||null}; }"""
DONE = "()=>{ const d=document.getElementById('stDone'); return !!d && d.style.display!=='none'; }"

async def main():
    bad = []; errs = []
    class Prep(Exception): pass
    def need(c, m):                    # 준비 단계 — 안 되면 시험 자체가 잘못된 것 (버그 아님) → exit 2
        print(("ok   준비: " if c else "FAIL 준비: ") + m, flush=True)
        if not c: raise Prep(m)
    def judge(c, good, badm):          # 판정 — 고쳐지면 OK <good> · 버그면 BAD <badm>
        print(("OK  " + good) if c else ("BAD " + badm), flush=True)
        if not c: bad.append(badm)
    node = subprocess.Popen(["node", os.path.join(os.path.dirname(os.path.abspath(__file__)), "fake_acct_srv.js"), str(PORT)], stdout=subprocess.PIPE, text=True)
    assert "READY" in node.stdout.readline()
    br = None
    try:
        # ── 0) 선생님: 계정 만들기 (시트 서버에 바로) ──
        r = gs({"type": "acctMake", "list": [{"rid": "r1", "n": "토토", "t": "t1", "id": "toto", "bd": "150309"}]})
        need(r.get("ok") and r.get("made") == 1, "계정 toto 만듦 (시트 서버) %s" % {k: r.get(k) for k in ("ok", "made", "err")})
        uid = [x for x in r.get("res", []) if x.get("ok")][0]["uid"]
        async with async_playwright() as p:
            br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
            ctx = await br.new_context(viewport={"width": 820, "height": 1180}, service_workers="block", has_touch=True)
            await ctx.clock.install()          # 시계는 그대로 흐름 · 60초 저장만 fast_forward 로 당김
            A = await ctx.new_page(); A.on("pageerror", lambda e: errs.append("A " + str(e)[:200]))
            await A.add_init_script("window.HY_FB_LOCAL=1; window.HY_TAB_LOCK=1"); await boot(A); await wire(A)
            await A.evaluate("""(R)=>FB.ready().then(()=>Promise.all([FB.set('/hy/roster', R), FB.set('/hy/acon', {on:1})]))""", ROSTER)
            await A.reload(); await A.wait_for_timeout(2200)
            need(await ui(A) == "home", "탭 A: 켜면 로그인 첫 화면 (%s)" % await ui(A))
            await A.click('#acctUI [data-s=home] .acGold'); await A.wait_for_timeout(400)
            await typeId(A, "toto"); await A.click("#acIdNext"); await A.wait_for_timeout(400)
            await pin(A, "150309")
            for _ in range(20):
                if await ui(A) == "wait": break
                await A.wait_for_timeout(300)
            need(await ui(A) == "wait", "탭 A: 자판으로 아이디·생일 → 처음 기기 → 선생님 승인 기다림")
            L = gs({"type": "acctList"}).get("list", []); me = [x for x in L if x.get("id") == "toto"][0]
            need(gs({"type": "acctApprove", "uid": me["uid"], "pid": me["pend"][0]["pid"], "yes": 1}).get("ok"), "선생님 승인 (시트 서버)")
            for _ in range(40):
                if await ui(A) == "wel": break
                await A.wait_for_timeout(500)
            need(await ui(A) == "wel", "탭 A: 「어서 와, 토토!」 (%s)" % await ui(A))
            await A.click('#acctUI [data-go=done]'); await A.wait_for_timeout(400)
            s0 = srv_main(uid); print("   서버 처음:", s0)

            async def open_daily(pg):
                await pg.click("#btnGo"); await pg.wait_for_timeout(600)
                await pg.click("#selRule [data-v=daily]"); await pg.wait_for_timeout(1200)
            async def tap(pg, sel):            # 진짜 손가락 탭 (동그라미가 통통 튀어서 click 은 「안 멈춤」으로 기다림)
                await pg.evaluate("(q)=>{ const e=document.querySelector(q); if(e) e.scrollIntoView({block:'center'}); }", sel); await pg.wait_for_timeout(250)
                b = await pg.locator(sel).first.bounding_box()
                await pg.touchscreen.tap(b["x"] + b["width"] / 2, b["y"] + b["height"] / 2)
            async def play(pg, i):
                await tap(pg, "#stPath .stDot[data-i='%d']" % i); await pg.wait_for_timeout(500)
                await tap(pg, "#stPop [data-act=go]"); await pg.wait_for_timeout(800)
                for _ in range(260):
                    await pg.evaluate(SOLVE, False); await pg.wait_for_timeout(25)   # 문제 풀기만 자동 (준비) — 버그가 생기는 곳은 아래 진짜 탭
                    if await pg.evaluate(DONE): break
                await pg.wait_for_timeout(600)
                return await pg.evaluate(DONE)
            async def wake(pg):                # (v751) 다른 탭이 쓰는 동안 쉬는 탭 = 「다른 탭에서 게임이 켜져 있어요」 → 눌러서 새로 켬 (지금 기록으로)
                if not await pg.evaluate("()=>!!document.getElementById('hyTab')"): return False
                b = await pg.locator("#hyTab button").bounding_box()
                async with pg.expect_navigation(timeout=90000):
                    await pg.mouse.click(b["x"] + b["width"] / 2, b["y"] + b["height"] / 2)
                await settle(pg, 1500); return True
            async def tick():                  # 60초 저장 시계 (acct.js loop: setInterval 60000 → Acct.save)
                await ctx.clock.fast_forward(61000); await A.wait_for_timeout(2500)

            # ── 1) 탭 A: Stage 1 ──
            await open_daily(A)
            need(await play(A, 0), "탭 A: Stage 1 끝 화면")
            await A.click("#stBack"); await A.wait_for_timeout(800)
            a1 = await A.evaluate(LOCAL); print("   탭 A Stage 1 뒤 기기:", json.dumps(a1, ensure_ascii=False)[:240])
            await tick(); s1 = srv_main(uid); print("   서버:", s1)
            need(len(s1["lv"]) >= 1 and (s1["rev"] or 0) >= 2, "60초 저장 → 서버에 Stage 1 (rev %s · ★ %s)" % (s1["rev"], s1["lv"]))

            # ── 2) 탭 B 를 엶 (같은 기기 · 같은 저장 칸) — 지도를 열어 둠 ──
            B = await ctx.new_page(); B.on("pageerror", lambda e: errs.append("B " + str(e)[:200]))
            await B.add_init_script("window.HY_FB_LOCAL=1; window.HY_TAB_LOCK=1"); await boot(B); await wire(B)
            await B.reload(); await B.wait_for_timeout(2200)
            need(await ui(B) == "" and await B.evaluate("()=>Acct.on()"), "탭 B: 이미 로그인된 기기 (로그인 화면 없음)")
            await open_daily(B)
            nb = await B.evaluate("()=>document.querySelectorAll('#stPath .stDot').length"); need(nb > 2, "탭 B: Daily 30 지도 열어 둠 (동그라미 %d)" % nb)

            # ── 3) 탭 A: Stage 2 ──
            await A.bring_to_front(); await A.wait_for_timeout(300)
            woke = await wake(A); print("   (v751) 탭 B 를 연 뒤 탭 A 는 쉬는 덮개 →", "눌러서 새로 켬" if woke else "덮개 없음", flush=True)
            if woke: await open_daily(A)
            need(await play(A, 1), "탭 A: Stage 2 끝 화면")
            await A.click("#stBack"); await A.wait_for_timeout(800)
            a2 = await A.evaluate(LOCAL); print("   탭 A Stage 2 뒤 기기:", json.dumps(a2, ensure_ascii=False)[:240])
            need(len(a2["lv"]) >= 2, "탭 A: 기기에 ★ 2개 %s" % a2["lv"])
            await tick(); s2 = srv_main(uid); print("   서버:", s2)
            need(len(s2["lv"]) >= 2, "60초 저장 → 서버에 Stage 2 까지 (rev %s · ★ %s)" % (s2["rev"], s2["lv"]))
            await A.screenshot(path=OUTD + "A_after_stage2.png")

            # ── 4) 탭 B 로 돌아와 지도 동그라미 하나만 누름 (진짜 탭) ──
            await B.bring_to_front(); await B.wait_for_timeout(400)
            bs = await B.evaluate("()=>!!document.getElementById('hyTab')")
            judge(bs, "(v751) 탭 A 가 쓰는 동안 탭 B = 「다른 탭에서 게임이 켜져 있어요」 덮개 (옛 기록으로 못 씀)", "탭 A 가 쓰는 동안에도 탭 B 가 덮개 없이 그대로 (옛 기록을 쓸 수 있음)")
            if await wake(B): await open_daily(B)
            await tap(B, "#stPath .stDot[data-i='0']"); await B.wait_for_timeout(700)
            pop = await B.evaluate("()=>{ const p=document.getElementById('stPop'); return !!p && p.innerText.trim().length>0; }")
            b4 = await B.evaluate(LOCAL); print("   탭 B 동그라미 누른 뒤 기기:", json.dumps(b4, ensure_ascii=False)[:240])
            await B.screenshot(path=OUTD + "B_after_tap.png")
            need(pop, "탭 B: 동그라미를 누르니 Stage 창이 뜸 (진짜 탭이 들어감)")
            judge(b4["lv"] == a2["lv"] and b4["seen"] == a2["seen"] and b4["tw"] == a2["tw"],
               "탭 B 동그라미를 눌러도 기기 공부 기록 그대로 (★ %d개 · 만난 단어 %d)" % (len(b4["lv"]), b4["seen"]),
               "미리 열어 둔 탭 B 동그라미 한 번에 기기 공부 기록이 되돌아감 — ★ %s → %s · 만난 단어 %d → %d · My Town 오늘 셈 %d → %d"
               % (a2["lv"], b4["lv"], a2["seen"], b4["seen"], len((a2["tw"] or {}).get("k") or {}), len((b4["tw"] or {}).get("k") or {})))
            await tick(); s4 = srv_main(uid); print("   서버:", s4)
            lost = [k for k in s2["lv"] if k not in s4["lv"]]
            judge(not lost or s4["park"] > s2["park"],
               "서버 /kacct 기록이 줄지 않음 (rev %s → %s · ★ %d개 · park %d)" % (s2["rev"], s4["rev"], len(s4["lv"]), s4["park"]),
               "서버 /kacct 기록이 Stage 2 → Stage 1 로 줄었는데 「충돌 없음」으로 저장되고 park 도 없음 — rev %s → %s · ★ %s → %s · 만난 단어 %d → %d · park %d → %d"
               % (s2["rev"], s4["rev"], s2["lv"], s4["lv"], s2["seen"], s4["seen"], s2["park"], s4["park"]))

            # ── 5) 탭 A 로그아웃 → 탭 B 한 번 누름 ──
            await A.bring_to_front(); await A.wait_for_timeout(300)
            if not await wake(A):
                await tap(A, "#scStudy [data-sb=close]"); await A.wait_for_timeout(900)   # 지도 위 ✕ → 첫 화면
            for _ in range(6):   # (v749~) 칩 → 「내 계정」 작은 창(#acPop) · 로그아웃 = 그 창 「🚪 로그아웃 2초 꾹」
                await tap(A, "#acChip"); await A.wait_for_timeout(900)
                if await A.evaluate("()=>!!document.querySelector('#acPop [data-pop=out]')"): break
                await A.wait_for_timeout(1200)
            need(await A.evaluate("()=>!!document.querySelector('#acPop [data-pop=out]')"), "탭 A: 칩 → 내 계정 창 (로그아웃 단추)")
            ob = await A.locator("#acPop [data-pop=out]").bounding_box()
            await A.mouse.move(ob["x"] + ob["width"] / 2, ob["y"] + ob["height"] / 2); await A.mouse.down(); await A.wait_for_timeout(2400); await A.mouse.up()
            for _ in range(20):
                await A.wait_for_timeout(500)
                try:
                    if not await A.evaluate("()=>Acct.on()") and await ui(A) in ("who", "home"): break
                except Exception: pass
            await A.wait_for_timeout(1200)
            a5 = await eval_ok(A, LOCAL); off = await eval_ok(A, "()=>!Acct.on()")
            need(off and not a5["lv"], "탭 A: 「로그아웃」 2초 꾹 → 이 기기 공부 기록 비움 (로그인 %s · ★ %s)" % (not off, a5["lv"]))
            await B.bring_to_front(); await B.wait_for_timeout(400)
            if await wake(B): await B.wait_for_timeout(800)   # (v751) 쉬던 탭 B = 새로 켜짐 → 로그아웃한 기기 그대로
            else:
                await tap(B, "#stPop [data-popx]"); await B.wait_for_timeout(500)        # 앞에서 뜬 Stage 창 ✕
                await tap(B, "#stPath .stDot[data-i='0']"); await B.wait_for_timeout(700)
            b5 = await B.evaluate(LOCAL); print("   로그아웃 뒤 탭 B 누른 다음 기기:", json.dumps(b5, ensure_ascii=False)[:240])
            judge(not b5["lv"] and b5["seen"] == 0,
               "로그아웃한 뒤 탭 B 를 눌러도 이 기기 공부 기록은 비어 있음",
               "로그아웃한 뒤 탭 B 한 번 누름 → 비운 기기에 앞 아이 공부 기록이 다시 써짐 (★ %s · 만난 단어 %d · 로그인 안 된 기기)" % (b5["lv"], b5["seen"]))
            await B.screenshot(path=OUTD + "B_after_logout_tap.png")
            await br.close(); br = None
    except Prep as e:
        print("준비가 안 돼서 판정 못 함 (시험 문제 · 버그 아님):", e); print("errs", real_errs(errs)[:5])
        sys.exit(2)
    finally:
        try:
            if br: await br.close()
        except Exception: pass
        node.kill()
    re_ = real_errs(errs); print("errs", re_[:5])
    print("결과:", "통과" if not bad else "실패 %d" % len(bad))
    sys.exit(1 if bad else 0)

if __name__ == "__main__":
    asyncio.run(main())

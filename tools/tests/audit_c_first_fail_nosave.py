"""🔐 로그인하는 순간 저장이 한 번 실패하면, 인터넷이 돌아와도 그 뒤로 계정 저장이 안 되고 로그아웃도 막히는지 (audit 1차 · v742)

무엇을 보나
  아이 계정(toto)으로 로그인하는 갤럭시 탭 한 대. 다른 기기는 없음.
  가짜 서버 = tools/tests/fake_acct_srv.js (진짜 Code.gs + 가짜 시트 + 가짜 Firebase /kacct · /kdev 규칙). 진짜 서버에는 아무 요청도 안 감.
  0) 선생님이 계정을 만들고 「처음 기기 승인 없이 3일」을 켬 (가짜 시트 서버에 바로)
  1) 아이가 🔑 로그인 → 자판으로 아이디 → 숫자판으로 생일. 이때 와이파이가 흔들려서 Firebase(/kacct · /kdev)만 안 됨
     (로그인 요청 = 시트 서버는 됨) → 「어서 와, 토토!」 아래에 「⚠️ 서버에 아직 저장 못 했어요 — 인터넷이 되면 저절로 해요」
  2) 바로 인터넷이 돌아옴 (브라우저 offline → online 이벤트도 남) → 「게임 시작」
  3) Daily 30 지도 → 동그라미 1 → 시작 → Stage 1 끝 → ✕ 로 첫 화면 (첫 화면으로 돌아옴)
  4) 60초 저장 시계 2번 (ctx.clock 으로 앞으로)
     → 안내 글대로라면 이제 서버 /kacct/<toto>/main 에 이 세션 공부(★ · 💎)가 올라가 있어야 함
  5) 칩 → 내 계정 → 「로그아웃」 2초 꾹 → 로그아웃이 되어야 함 (인터넷은 이미 돌아와 있음)
  (끝나고 참고로만: 버그일 때 새로 켜면 무엇이 뜨는지 찍음 — 판정에는 안 씀)

버그가 있으면
  「BAD 인터넷이 돌아오고 … 지났는데 서버 /kacct/<toto>/main 이 없음 — 이 세션 공부(★ … · 💎 …)가 계정에 안 올라감 …」
  「BAD 인터넷이 돌아왔는데 로그아웃 2초 꾹 → 「⚠️ 서버에 저장이 안 돼서 로그아웃을 멈췄어요 …」 — 다음 아이로 못 바꿈」
  을 찍고 exit 1.
고쳐지면 「OK …」 · exit 0. 준비(로그인 · 끊김 · Stage 끝내기)가 안 되면 「FAIL 준비: …」 · exit 2 (시험 문제 · 버그 아님).
페이지 오류는 real_errs 로 걸러 「errs [...]」.
진짜 조작: 로그인 자판 · 숫자판 · 「게임 시작」(page.click), 지도 동그라미 · 시작 · ✕ · 칩(touchscreen.tap), 로그아웃 2초 꾹(mouse down/up).
           (고친 판에서 「이 기기 기록 맞아요?」가 뜨면 ✅ 도 진짜로 누름)
준비로만 evaluate/route: 끊김(route abort · ctx.set_offline) · 시계(ctx.clock 60초 저장 당기기) · 문제 답(SOLVE) · 읽기(localStorage · Wallet).
쓰는 법: cd tools/tests && timeout 600 python3 audit_c_first_fail_nosave.py   (CTRL=1 을 붙이면 대조: 안 끊고 같은 길 → OK 여야 함)"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, subprocess, json, socket
import acct723
from acct723 import http, db, ui, typeId, pin, ROSTER, FBH
from playwright.async_api import async_playwright

def free_port():
    base = 10100 + (os.getpid() % 150)     # acct723(8790~) · two_tab(8590~) · park(9300~) · lost_ack(9640~) 과 안 겹치게
    for p in range(base, base + 60):
        s = socket.socket()
        try: s.bind(("127.0.0.1", p)); s.close(); return p
        except OSError: s.close()
    return base
PORT = free_port(); acct723.PORT = PORT   # http()/db() 가 이 포트를 씀
OUTD = OUT + "audit_c_first_fail_nosave/"; os.makedirs(OUTD, exist_ok=True)
CTRL = bool(os.environ.get("CTRL"))   # CTRL=1 = 대조(로그인 때 안 끊음) — 시험 자체가 맞는지 보는 것 · 이때는 OK 가 나와야 함

def gs(o):
    st, b = http("POST", "/gs", json.dumps(dict(o, key="HYENG", tk="TK")))   # 앱 공용 값 · 가짜 선생님 열쇠 (비밀 아님)
    try: return json.loads(b)
    except Exception: return {"ok": False, "raw": b[:200]}

def srv(uid):
    """서버 /kacct/<uid>/main 의 rev · 💎 · ★ (없으면 rev None)"""
    k = (db()["db"].get("kacct") or {}).get(uid) or {}
    m = k.get("main") or {}
    st = {}
    try:
        data = json.loads(m.get("d") or "{}").get("data") or {}
        st = json.loads(data.get("hyeng_study_v1") or "{}")
    except Exception: pass
    lv = sorted(x for x, v in (st.get("lv") or {}).items() if v > 0)
    return {"rev": m.get("rev"), "g": (m.get("sm") or {}).get("g"), "lv": lv, "park": len(k.get("park") or {})}

LOCAL = """()=>{ let s=null; try{ s=JSON.parse(localStorage.getItem('hyeng_study_v1')||'null'); }catch(e){}
  const lv=Object.keys((s&&s.lv)||{}).filter(k=>s.lv[k]>0).sort();
  let g=null; try{ g=Wallet.gems(); }catch(e){}
  return {lv, g, sync: !!localStorage.getItem('hyeng_acct_sync'), on: (()=>{ try{ return Acct.on(); }catch(e){ return null; } })(),
          home: (()=>{ const s=document.getElementById('scStart'); return !!s && s.classList.contains('on'); })()}; }"""
DONE = "()=>{ const d=document.getElementById('stDone'); return !!d && d.style.display!=='none'; }"

async def main():
    bad = []; errs = []; info = []
    class Prep(Exception): pass
    def need(c, m):                    # 준비 — 안 되면 시험이 잘못된 것 (버그 아님) → exit 2
        print(("ok   준비: " if c else "FAIL 준비: ") + m, flush=True)
        if not c: raise Prep(m)
    def judge(c, good, badm):          # 판정 — 고쳐지면 OK <good> · 버그면 BAD <badm>
        print(("OK  " + good) if c else ("BAD " + badm), flush=True)
        if not c: bad.append(badm)
    node = subprocess.Popen(["node", os.path.join(os.path.dirname(os.path.abspath(__file__)), "fake_acct_srv.js"), str(PORT)], stdout=subprocess.PIPE, text=True)
    assert "READY" in node.stdout.readline()
    br = None
    try:
        # ── 0) 선생님: 계정 만들기 · 처음 기기 승인 없이 3일 ──
        r = gs({"type": "acctMake", "list": [{"rid": "r1", "n": "토토", "t": "t1", "id": "toto", "bd": "150309"}]})
        need(r.get("ok") and r.get("made") == 1, "계정 toto 만듦 (시트 서버) %s" % {k: r.get(k) for k in ("ok", "made", "err")})
        uid = [x for x in r.get("res", []) if x.get("ok")][0]["uid"]
        need(gs({"type": "acctOpen", "days": 3}).get("ok"), "선생님: 처음 기기 승인 없이 3일")
        async with async_playwright() as p:
            br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
            ctx = await br.new_context(viewport={"width": 820, "height": 1180}, service_workers="block", has_touch=True)
            await ctx.clock.install()          # 시계는 그대로 흐름 · 60초 저장만 fast_forward 로 당김
            pg = await ctx.new_page()
            pg.on("pageerror", lambda e: errs.append("pg " + str(e)[:200]))
            pg.on("console", lambda m: errs.append("console " + m.text[:200]) if m.type == "error" else None)
            await pg.add_init_script("window.HY_FB_LOCAL=1")
            await boot(pg)
            FBOFF = {"on": False}; seen = []
            async def gsr(rq):                 # 시트 서버(로그인) — 늘 됨
                st, out = http("POST", "/gs", rq.request.post_data or "{}"); await rq.fulfill(status=200, body=out, content_type="application/json")
            async def fbr(rq):                 # Firebase /kacct · /kdev — FBOFF 이면 와이파이 끊김처럼
                pth = rq.request.url[len(FBH):]
                if not (pth.startswith("/kacct") or pth.startswith("/kdev")): return await rq.fallback()
                path, _, q = pth.partition("?")
                if FBOFF["on"]:
                    seen.append(("끊김", rq.request.method, path.split("/")[-1])); return await rq.abort("internetdisconnected")
                seen.append(("됨", rq.request.method, path.split("/")[-1]))
                st, out = http(rq.request.method, "/fb" + path + ("?" + q if q else ""), rq.request.post_data)
                await rq.fulfill(status=st, body=out, content_type="application/json")
            await pg.route("https://script.google.com/**", gsr); await pg.route(FBH + "/**", fbr)
            await pg.evaluate("""(R)=>FB.ready().then(()=>Promise.all([FB.set('/hy/roster', R), FB.set('/hy/acon', {on:1})]))""", ROSTER)
            await pg.reload(); await settle(pg, 1800)
            need(await ui(pg) == "home", "켜면 로그인 첫 화면 (%s)" % await ui(pg))

            # ── 1) 로그인 — 그 순간 Firebase 만 끊김 ──
            FBOFF["on"] = not CTRL
            await pg.click('#acctUI [data-s=home] .acGold'); await pg.wait_for_timeout(400)
            await typeId(pg, "toto"); await pg.click("#acIdNext"); await pg.wait_for_timeout(400)
            await pin(pg, "150309")
            for _ in range(40):
                if await ui(pg) in ("wel", "mine", "wait"): break
                await pg.wait_for_timeout(400)
            need(await ui(pg) == "wel", "자판으로 아이디 · 숫자판으로 생일 → 「어서 와, 토토!」 (%s)" % await ui(pg))
            hint = await pg.evaluate("()=>(document.getElementById('acWelH')||{}).textContent||''")
            l0 = await pg.evaluate(LOCAL)
            print("   어서 와 화면 안내:", repr(hint), "· 끊긴 요청:", [x for x in seen if x[0] == "끊김"][:4], flush=True)
            need(CTRL or (any(x[0] == "끊김" for x in seen) and l0["on"] and not l0["sync"]),
                 "로그인은 됐는데(Acct.on) 첫 Firebase 요청이 끊겨 hyeng_acct_sync 없음 (on=%s · sync=%s)" % (l0["on"], l0["sync"]))
            await pg.screenshot(path=OUTD + "1_wel_hint.png")

            # ── 2) 바로 인터넷이 돌아옴 → 게임 시작 ──
            await ctx.set_offline(True); await pg.wait_for_timeout(800)     # 와이파이 흔들림 (offline 이벤트)
            FBOFF["on"] = False
            await ctx.set_offline(False); await pg.wait_for_timeout(1500)   # 돌아옴 (online 이벤트)
            print("   인터넷 돌아옴: navigator.onLine =", await pg.evaluate("()=>navigator.onLine"), flush=True)
            await pg.click('#acctUI [data-go=done]'); await pg.wait_for_timeout(700)
            need(await ui(pg) == "", "「게임 시작」 → 첫 화면 (%s)" % await ui(pg))

            async def tap(sel):                # 진짜 손가락 탭
                await pg.evaluate("(q)=>{ const e=document.querySelector(q); if(e) e.scrollIntoView({block:'center'}); }", sel); await pg.wait_for_timeout(250)
                b = await pg.locator(sel).first.bounding_box()
                await pg.touchscreen.tap(b["x"] + b["width"] / 2, b["y"] + b["height"] / 2)
            async def answer_mine():           # 고친 판이 「이 기기 기록 맞아요?」를 다시 물으면 ✅ (진짜 누름)
                try:
                    if await ui(pg) == "mine":
                        print("   「이 기기 기록 맞아요?」가 뜸 → ✅ 누름", flush=True); info.append("세션 안에서 「이 기기 기록 맞아요?」가 다시 뜸 (✅ 누름)")
                        await pg.click('#acctUI [data-mine=mine]'); await pg.wait_for_timeout(2000)
                        if await ui(pg) == "wel": await pg.click('#acctUI [data-go=done]'); await pg.wait_for_timeout(500)
                except Exception as e: print("   (mine 처리 중 새로 켜짐?)", str(e)[:80]); await settle(pg, 800)
            async def tick():                  # 60초 저장 시계 (acct.js loop: setInterval 60000 → Acct.save)
                await ctx.clock.fast_forward(61000); await pg.wait_for_timeout(2500); await answer_mine()

            # ── 3) Daily 30 Stage 1 → ✕ 첫 화면 ──
            await answer_mine()
            await tap("#btnGo"); await pg.wait_for_timeout(600)
            await tap("#selRule [data-v=daily]"); await pg.wait_for_timeout(1200)
            await tap("#stPath .stDot[data-i='0']"); await pg.wait_for_timeout(500)
            await tap("#stPop [data-act=go]"); await pg.wait_for_timeout(800)
            for _ in range(300):
                await pg.evaluate(SOLVE, False); await pg.wait_for_timeout(25)
                if await pg.evaluate(DONE): break
            await pg.wait_for_timeout(600)
            done = await pg.evaluate(DONE)
            await tap("#stBack"); await pg.wait_for_timeout(800)
            await tap("#scStudy [data-sb=close]"); await pg.wait_for_timeout(1200)
            l1 = await eval_ok(pg, LOCAL); print("   Stage 1 뒤 기기:", l1, flush=True)
            need(done and l1["lv"] and l1["home"], "Stage 1 끝 · 기기에 ★ · 첫 화면으로 돌아옴 (%s)" % l1)
            await answer_mine()

            # ── 4) 60초 저장 시계 2번 ──
            await pg.evaluate("()=>{ window._tk=0; setInterval(()=>{ window._tk++; }, 60000); }")   # 시계가 정말 60초를 지났는지 세는 것 (읽기용)
            await tick(); await tick()
            need(await eval_ok(pg, "()=>window._tk|0") >= 2, "60초 시계가 정말 2번 지남 (시험 시계 확인)")
            l2 = await eval_ok(pg, LOCAL); s2 = srv(uid)
            print("   60초 저장 2번 뒤 — 기기:", l2, "· 서버:", s2, "· Firebase 요청(됨):", [x for x in seen if x[0] == "됨"][:6], flush=True)
            up = s2["rev"] is not None and (s2["rev"] | 0) >= 1 and set(l2["lv"]) <= set(s2["lv"]) and s2["g"] == l2["g"]
            judge(up,
                  "인터넷이 돌아온 뒤 서버 /kacct/<toto>/main 에 이 세션 공부가 올라감 (rev %s · ★ %s · 💎 %s)" % (s2["rev"], s2["lv"], s2["g"]),
                  "인터넷이 돌아오고(online 이벤트 · 첫 화면 돌아옴 · 60초 저장 시계 2번) 지났는데 서버 /kacct/<toto>/main 이 %s — "
                  "이 세션 공부(★ %s · 💎 %s)가 계정에 안 올라감 · hyeng_acct_sync %s (안내 글은 「%s」)"
                  % ("없음" if s2["rev"] is None else "rev %s ★ %s 💎 %s" % (s2["rev"], s2["lv"], s2["g"]),
                     l2["lv"], l2["g"], "있음" if l2["sync"] else "없음", hint.strip()))

            # ── 5) 칩 → 내 계정 → 로그아웃 2초 꾹 ──
            await tap("#acChip"); await pg.wait_for_timeout(700)
            # (v743~) 칩 → 「내 계정」 카드(#acPop) · 로그아웃 2초 꾹은 카드 안 (v742 까지는 전체 화면 「me」 · #acOut)
            pop = await pg.evaluate("()=>!!document.querySelector('#acPop [data-pop=out]')")
            need(pop or await ui(pg) == "me", "칩 → 내 계정 (%s)" % await ui(pg))
            await pg.screenshot(path=OUTD + "5_me.png")
            OUTB, OUTM = ("#acPop [data-pop=out]", "#acPop .ht") if pop else ("#acOut", "#acOutH")
            ob = await pg.locator(OUTB).bounding_box()
            await pg.mouse.move(ob["x"] + ob["width"] / 2, ob["y"] + ob["height"] / 2); await pg.mouse.down(); await pg.wait_for_timeout(2400); await pg.mouse.up()
            outh = ""; off = False; s5 = "?"
            for _ in range(20):
                await pg.wait_for_timeout(500)
                try:
                    outh = await pg.evaluate("(m)=>(document.querySelector(m)||{}).textContent||''", OUTM)
                    off = not await pg.evaluate("()=>Acct.on()"); s5 = await ui(pg)
                    if (off and s5 in ("who", "home")) or "멈췄" in outh: break
                except Exception: pass   # 로그아웃 되면 새로 켜짐
            await pg.wait_for_timeout(800)
            try:
                off = not await eval_ok(pg, "()=>Acct.on()"); s5 = await ui(pg)
                outh = await pg.evaluate("(m)=>(document.querySelector(m)||{}).textContent||''", OUTM)
            except Exception: pass
            await pg.screenshot(path=OUTD + "5_logout.png")
            print("   로그아웃 뒤: 로그인 풀림=%s · 창=%r · 안내=%r" % (off, s5, outh), flush=True)
            judge(off and s5 in ("who", "home"),
                  "인터넷이 돌아온 뒤 로그아웃 2초 꾹 → 로그아웃 됨 → 「누가 할까요?」 (%s)" % s5,
                  "인터넷이 돌아왔는데 로그아웃 2초 꾹 → 「%s」 — 그대로 로그인 상태(창 %r)라 다음 아이로 못 바꿈" % (outh.strip(), s5))

            # ── (참고) 버그일 때 새로 켜면 ──
            if not off:
                await pg.reload(); await settle(pg, 2500)
                s6 = await ui(pg)
                q = await pg.evaluate("()=>((document.getElementById('acMineQ')||{}).innerText||'')+' | '+((document.getElementById('acCmp')||{}).innerText||'').replace(/\\s+/g,' ')")
                info.append("참고: 새로 켜면 창 %r · %s" % (s6, q[:140] if s6 == "mine" else ""))
                if s6 == "mine": await pg.screenshot(path=OUTD + "6_reload_mine.png")
            await br.close(); br = None
    except Prep as e:
        print("준비가 안 돼서 판정 못 함 (시험 문제 · 버그 아님):", e); print("errs", real_errs(errs)[:5])
        sys.exit(2)
    finally:
        try:
            if br: await br.close()
        except Exception: pass
        node.terminate()
        try: node.wait(timeout=5)
        except Exception: node.kill()
    for x in info: print("   " + x)
    print("errs", real_errs(errs)[:5])
    if bad:
        print("BAD " + str(len(bad)) + "건 — 로그인 순간 저장이 한 번 실패하면 그 세션 동안 계정 저장 · 로그아웃이 다시 안 됨")
        sys.exit(1)
    print("OK 로그인 순간 끊겨도 인터넷이 돌아오면 저절로 서버에 저장되고 로그아웃도 됨")
    sys.exit(0)

if __name__ == "__main__":
    asyncio.run(main())

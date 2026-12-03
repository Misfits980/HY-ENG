"""🔐 내 저장이 서버에 들어갔는데 대답만 끊기면, 다음 저장이 나를 「다른 기기」로 보고 방금 한 공부를 맡겨 버리는지 (audit 1차 · v742)

무엇을 보나
  아이 계정(toto)으로 로그인한 갤럭시 탭 한 대뿐 (다른 기기 없음).
  가짜 서버 = tools/tests/fake_acct_srv.js (진짜 Code.gs + 가짜 시트 + 가짜 Firebase /kacct · /kdev 규칙). 진짜 서버에는 아무 요청도 안 감.
  0) 선생님이 계정을 만들고(시트 서버 · 처음 기기 승인 없이 3일) · 아이가 자판으로 아이디 · 숫자판으로 생일을 누름 → 로그인
  1) Daily 30 지도 → 동그라미 1 → 시작 → Stage 1 을 끝냄 → ✕ 로 첫 화면
  2) 와이파이가 잠깐 흔들림: 60초 저장 시계(시계 앞으로) → 저장(PUT /kacct/<toto>/main)은 서버에 들어가는데 대답만 끊김
     (route 로 그 PUT 을 가짜 서버에 넘긴 뒤 abort) → 서버는 rev 2 (Stage 1) · 기기는 「못 보냈다」고 앎
  3) 인터넷이 돌아옴 → 아이가 계속: 동그라미 2 → Stage 2 를 끝냄 → ✕ 로 첫 화면
  4) 다음 60초 저장 → 기기는 하나뿐이니
     · 방금 한 Stage 2(★ · 💎)가 기기에 그대로 있어야 하고
     · 「다른 기기에서 한 기록을 받아 왔어요 · 여기서 한 것은 선생님께 맡겨 뒀어요」 알림이나 /kacct/<toto>/park(맡김)가 생기면 안 되고
     · 서버 /kacct/<toto>/main 에 Stage 2 까지 올라가야 한다 (한 번 더 60초 저장까지 기다림)

버그가 있으면
  「BAD 기기는 하나뿐인데 끊긴 대답 뒤 다음 저장이 방금 한 Stage 2 를 되돌림 — ★ … → … · 💎 … → …」
  「BAD 내가 보낸 저장을 「다른 기기」로 봄 — park … 개(conflict) · 알림 「다른 기기에서 …」」
  「BAD 서버에 Stage 2 가 끝내 안 올라감 …」
  을 찍고 exit 1.
고쳐지면 「OK …」 · exit 0. 준비(로그인 · Stage 끝내기 · 끊긴 저장)가 안 되면 「FAIL 준비: …」 · exit 2 (시험 문제 · 버그 아님).
페이지 오류는 real_errs 로 걸러 「errs [...]」.
진짜 조작: 로그인 자판 · 숫자판(page.click), 지도 동그라미 · 시작 · ✕(touchscreen.tap). 문제 답만 SOLVE(준비).
준비로만 evaluate/route: 시계(ctx.clock 60초 저장 당기기) · 대답 끊기(route abort) · 읽기(localStorage · Wallet.gems).
쓰는 법: cd tools/tests && timeout 600 python3 audit_c_lost_ack_selfpark.py"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, subprocess, json, socket
import acct723
from acct723 import http, db, wire, ui, typeId, pin, ROSTER, FBH
from playwright.async_api import async_playwright

def free_port():
    base = 9640 + (os.getpid() % 150)      # 다른 점검자 · acct723(8790~) · two_tab(8590~) · park(9300~) 과 덜 겹치게
    for p in range(base, base + 60):
        s = socket.socket()
        try: s.bind(("127.0.0.1", p)); s.close(); return p
        except OSError: s.close()
    return base
PORT = free_port(); acct723.PORT = PORT   # http()/db()/wire() 가 이 포트를 씀
OUTD = OUT + "audit_c_lost_ack_selfpark/"; os.makedirs(OUTD, exist_ok=True)

def gs(o):
    st, b = http("POST", "/gs", json.dumps(dict(o, key="HYENG", tk="TK")))   # 앱 공용 값 · 가짜 선생님 열쇠 (비밀 아님)
    try: return json.loads(b)
    except Exception: return {"ok": False, "raw": b[:200]}

def srv_dev(uid):
    """서버 main 에 적힌 보낸 기기 (값은 안 찍고 같은지만 봄)"""
    return ((db()["db"].get("kacct", {}).get(uid, {}).get("main") or {}).get("dev") or "")

def srv(uid):
    """서버 /kacct/<uid>/main 의 rev · 💎 · ★ · park(맡김) 목록"""
    k = db()["db"].get("kacct", {}).get(uid, {})
    m = k.get("main") or {}
    st = {}
    try:
        data = json.loads(m.get("d") or "{}").get("data") or {}
        st = json.loads(data.get("hyeng_study_v1") or "{}")
    except Exception: pass
    lv = {x: v for x, v in (st.get("lv") or {}).items() if v > 0}
    park = k.get("park") or {}
    return {"rev": m.get("rev"), "g": (m.get("sm") or {}).get("g"), "lv": lv, "park": len(park), "why": [v.get("why") for v in park.values()]}

LOCAL = """()=>{ let s=null; try{ s=JSON.parse(localStorage.getItem('hyeng_study_v1')||'null'); }catch(e){}
  const lv={}; Object.keys((s&&s.lv)||{}).forEach(k=>{ if(s.lv[k]>0) lv[k]=s.lv[k]; });
  let as=null; try{ as=JSON.parse(localStorage.getItem('hyeng_acct_sync')||'null'); }catch(e){}
  let g=null; try{ g=Wallet.gems(); }catch(e){}
  return {lv, g, rev: as ? as.rev : null, on: (()=>{ try{ return Acct.on(); }catch(e){ return null; } })(),
          home: (()=>{ const s=document.getElementById('scStart'); return !!s && s.classList.contains('on'); })()}; }"""
DONE = "()=>{ const d=document.getElementById('stDone'); return !!d && d.style.display!=='none'; }"
TOAST = """()=>{ window._toasts=[]; const grab=()=>document.querySelectorAll('#hyToast .hyT').forEach(e=>{ const s=e.textContent; if(s && window._toasts.indexOf(s)<0) window._toasts.push(s); });
  new MutationObserver(grab).observe(document, {childList:true, subtree:true}); }"""

async def main():
    bad = []; errs = []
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
        # ── 0) 선생님: 계정 만들기 · 처음 기기 승인 없이 3일 (시트 서버에 바로) ──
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
            await pg.add_init_script("window.HY_FB_LOCAL=1"); await pg.add_init_script("(" + TOAST + ")()")
            await boot(pg); await wire(pg)
            await pg.evaluate("""(R)=>FB.ready().then(()=>Promise.all([FB.set('/hy/roster', R), FB.set('/hy/acon', {on:1})]))""", ROSTER)
            await pg.reload(); await settle(pg, 1800)
            need(await ui(pg) == "home", "켜면 로그인 첫 화면 (%s)" % await ui(pg))
            await pg.click('#acctUI [data-s=home] .acGold'); await pg.wait_for_timeout(400)
            await typeId(pg, "toto"); await pg.click("#acIdNext"); await pg.wait_for_timeout(400)
            await pin(pg, "150309")
            for _ in range(40):
                if await ui(pg) in ("wel", "mine"): break
                await pg.wait_for_timeout(400)
            need(await ui(pg) == "wel", "자판으로 아이디 · 숫자판으로 생일 → 「어서 와, 토토!」 (%s)" % await ui(pg))
            await pg.click('#acctUI [data-go=done]'); await pg.wait_for_timeout(500)
            s0 = srv(uid); print("   서버 처음:", s0, flush=True)
            need(s0["rev"] == 1, "로그인 → 서버 /kacct/<toto>/main rev 1")

            async def tap(sel):                # 진짜 손가락 탭
                await pg.evaluate("(q)=>{ const e=document.querySelector(q); if(e) e.scrollIntoView({block:'center'}); }", sel); await pg.wait_for_timeout(250)
                b = await pg.locator(sel).first.bounding_box()
                await pg.touchscreen.tap(b["x"] + b["width"] / 2, b["y"] + b["height"] / 2)
            async def stage(i):                # 첫 화면 → Daily 30 지도 → 동그라미 i → 시작 → (답만 SOLVE) → 지도 → ✕ 첫 화면
                await tap("#btnGo"); await pg.wait_for_timeout(600)
                await tap("#selRule [data-v=daily]"); await pg.wait_for_timeout(1200)
                await tap("#stPath .stDot[data-i='%d']" % i); await pg.wait_for_timeout(500)
                await tap("#stPop [data-act=go]"); await pg.wait_for_timeout(800)
                for _ in range(300):
                    await pg.evaluate(SOLVE, False); await pg.wait_for_timeout(25)
                    if await pg.evaluate(DONE): break
                await pg.wait_for_timeout(600)
                done = await pg.evaluate(DONE)
                await tap("#stBack"); await pg.wait_for_timeout(800)
                await tap("#scStudy [data-sb=close]"); await pg.wait_for_timeout(900)
                return done
            async def tick():                  # 60초 저장 시계 (acct.js loop: setInterval 60000 → Acct.save)
                await ctx.clock.fast_forward(61000); await pg.wait_for_timeout(2500)

            # (v745) 판 끝 「곧 저장」(Acct.soon · C9)은 이 시험의 저장 시점(60초 시계)을 흐리므로 준비로 끔 — 보는 것(C4 대답 끊김)은 그대로
            await pg.evaluate("()=>{ Acct.soon=()=>{}; }")
            # ── 1) Stage 1 ──
            need(await stage(0), "Stage 1 끝 화면")
            l1 = await pg.evaluate(LOCAL); print("   Stage 1 뒤 기기:", l1, flush=True)
            need(len(l1["lv"]) >= 1 and l1["home"], "기기에 ★ 1개 · 첫 화면으로 돌아옴 (%s)" % l1["lv"])

            # ── 2) 60초 저장 — 서버엔 들어가고 대답만 끊김 ──
            cut = []
            async def lost(rt):
                u = rt.request.url; path, _, q = u[len(FBH):].partition("?")
                if rt.request.method == "PUT" and path == "/kacct/%s/main.json" % uid:
                    http("PUT", "/fb" + path + "?" + q, rt.request.post_data)   # 서버에는 들어감
                    cut.append(path); return await rt.abort("connectionreset")   # 대답만 끊김
                return await rt.fallback()
            await pg.route(FBH + "/kacct/**", lost)
            await tick()
            await pg.unroute(FBH + "/kacct/**", lost)
            s2 = srv(uid); l2 = await pg.evaluate(LOCAL)
            print("   끊긴 저장 뒤 서버:", s2, "· 기기 rev", l2["rev"], "· 끊은 PUT", len(cut), flush=True)
            need(len(cut) >= 1 and s2["rev"] == 2 and s2["lv"] == l1["lv"] and s2["park"] == 0,
                 "60초 저장 PUT 이 서버에 들어감(rev 2 · Stage 1) · 대답만 끊김 (끊은 PUT %d개)" % len(cut))

            # ── 3) 인터넷이 돌아옴 → 아이가 계속 Stage 2 ──
            need(await stage(1), "Stage 2 끝 화면")
            l3 = await pg.evaluate(LOCAL); print("   Stage 2 뒤 기기:", l3, flush=True)
            need(len(l3["lv"]) >= 2 and l3["home"], "기기에 ★ 2개 · 첫 화면 (%s)" % l3["lv"])
            await pg.screenshot(path=OUTD + "1_after_stage2.png")

            # ── 4) 다음 60초 저장 ──
            await pg.evaluate("()=>{ window.__hyOld=1; }")
            await ctx.clock.fast_forward(61000)
            reloaded = False
            for _ in range(40):                # 버그면 apply → 0.5초 뒤 location.reload
                await pg.wait_for_timeout(250)
                try:
                    if not await pg.evaluate("()=>!!window.__hyOld"): reloaded = True; break
                except Exception: reloaded = True; break
            if reloaded: await settle(pg, 2600)
            else: await pg.wait_for_timeout(1500)
            l4 = await eval_ok(pg, LOCAL); toasts = await eval_ok(pg, "()=>window._toasts||[]")
            s4 = srv(uid)
            same_dev = srv_dev(uid) == await eval_ok(pg, "()=>(Acct.get()||{}).dk||''")   # 서버에 있는 기록 = 이 기기가 보낸 것
            print("   다음 저장 뒤 기기:", l4, "· 새로 켜짐", reloaded, "· 알림", toasts, flush=True)
            print("   다음 저장 뒤 서버:", s4, flush=True)
            await pg.screenshot(path=OUTD + "2_after_next_save.png")
            if not (len(s4["lv"]) >= len(l3["lv"])):   # 고친 방법에 따라 한 바퀴 더 걸릴 수 있음
                await tick(); s4 = srv(uid); print("   한 번 더 60초 저장 뒤 서버:", s4, flush=True)

            lost_lv = [k for k in l3["lv"] if k not in l4["lv"]]
            judge(not lost_lv and (l4["g"] or 0) >= (l3["g"] or 0),
                  "기기 하나 · 끊긴 대답 뒤에도 방금 한 Stage 2 가 그대로 (★ %d개 · 💎 %s)" % (len(l4["lv"]), l4["g"]),
                  "기기는 하나뿐인데 끊긴 대답 뒤 다음 60초 저장이 방금 한 Stage 2 를 되돌림 — ★ %s → %s · 💎 %s → %s (새로 켜짐 %s)"
                  % (l3["lv"], l4["lv"], l3["g"], l4["g"], reloaded))
            other = [t for t in toasts if "다른 기기" in t or "맡겨" in t]
            judge(s4["park"] == 0 and not other,
                  "내가 보낸 저장을 「다른 기기」로 보지 않음 (park 0 · 알림 없음)",
                  "내가 보낸 저장(서버 main.dev = 이 기기 %s)을 「다른 기기」로 봄 — park %d개 %s · 알림 %s" % (same_dev, s4["park"], s4["why"], other))
            judge(len(s4["lv"]) >= len(l3["lv"]) and all(k in s4["lv"] for k in l3["lv"]),
                  "서버 /kacct/<toto>/main 에 Stage 2 까지 올라감 (rev %s · ★ %d개)" % (s4["rev"], len(s4["lv"])),
                  "서버에 Stage 2 가 끝내 안 올라감 — 서버 rev %s · ★ %s (기기에서 한 것 ★ %s)" % (s4["rev"], s4["lv"], l3["lv"]))
            await br.close(); br = None
    except Prep as e:
        print("준비가 안 돼서 판정 못 함 (시험 문제 · 버그 아님):", e); print("errs", real_errs(errs)[:5])
        sys.exit(2)
    finally:
        try:
            if br: await br.close()
        except Exception: pass
        node.kill()
    re_ = [e for e in real_errs(errs) if "ERR_CONNECTION_RESET" not in e]   # 일부러 끊은 PUT 1개는 뺌
    print("errs", re_[:5])
    print("결과:", "통과" if not bad else "실패 %d" % len(bad))
    sys.exit(1 if bad else 0)

if __name__ == "__main__":
    asyncio.run(main())

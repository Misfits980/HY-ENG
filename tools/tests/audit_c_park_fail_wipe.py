"""🔐 맡기기(park) 저장이 끊겨도 확인 없이 이 기기 기록을 지우고 서버 것으로 바꾸는지 (audit 1차 · v742)

무엇을 보나
  가짜 서버 = tools/tests/fake_acct_srv.js (진짜 Code.gs + 가짜 시트 + 가짜 Firebase /kacct · /kdev 규칙). 진짜 서버에는 아무 요청도 안 감.
  선생님이 계정 2개(toto · kongkong)를 만들고 「처음 기기 승인 없이 3일」을 켬 (시트 서버에 바로 = 준비).
  느린 와이파이 흉내: 이 기기에서 /kacct/<uid>/park/… 로 가는 큰 PUT(기록 통째)만 끊김(route abort). 작은 GET · main 저장은 됨.

  (가) 다른 기기와 부딪힘 (acct.js conflict)
      태블릿 A: 자판으로 아이디 · 숫자판으로 생일 → 로그인 (빈 기기 → 서버 rev 1)
      휴대폰 B: 같은 계정으로 로그인 → 기록 받아 옴 → 💎 조금 더 모으고 저장 (서버 rev 2 · 준비)
      태블릿 A: Daily 30 지도 → 동그라미 1 → 시작 → Stage 1 을 끝냄(답만 SOLVE) → ✕ 첫 화면
                → (첫 화면으로 돌아오면 / 앱을 다시 켜면) 서버 rev 가 달라 「여기 것은 선생님께 맡기고 받아 오기」
                → 맡기기 PUT 이 끊김
      그 뒤 인터넷이 돌아오고 앱을 한 번 더 켬 → 다시 맡길 기회
      → A 에서 한 Stage 1(★ · 💎)이 이 기기 · 서버 main · 서버 park(맡김) 중 어딘가에는 남아 있어야 함
  (나) 처음 로그인 「📦 이 기기에 있던 기록 · 이게 콩콩 기록이 맞아요?」 (acct.js first → other)
      휴대폰 C: 동생이 게스트로 💎 를 모아 둔 기기(저장 넣기 = 준비) → 콩콩이 로그인 → 🙅 「동생 · 친구 거예요 · 지우지 않고 선생님께 맡겨요」를 누름
      → 맡기기 PUT 이 끊김 → 인터넷이 돌아오고 앱을 한 번 더 켬
      → 동생 💎 가 이 기기나 서버 park 에 남아 있어야 함

버그가 있으면
  「BAD (가) 맡기기(park) 가 끊겼는데 A 에서 한 Stage 1 을 지우고 서버 것으로 바꿈 — …」
  「BAD (나) 🙅 「지우지 않고 선생님께 맡겨요」를 눌렀는데 맡기기가 끊기자 동생 💎… 를 그냥 지움 — …」
  를 찍고 exit 1. (알림 「…선생님께 맡겨 뒀어요」가 떴는지도 같이 찍음)
고쳐지면 「OK …」 · exit 0. 준비가 안 되면 「FAIL 준비: …」 · exit 2 (시험 문제 · 버그 아님).
페이지 오류는 real_errs 로 걸러 「errs [...]」.
진짜 조작: 로그인 자판 · 숫자판 · 「게임 시작」(page.click), 지도 동그라미 · 시작 · ✕ · 🙅(touchscreen.tap), 앱 다시 켜기(page.reload).
준비로만 evaluate/route: 계정 켜기(FB.set) · 다른 기기 B 의 저장(Wallet.adjust + Acct.save) · 동생 💎 넣기 · 문제 답(SOLVE) · park PUT 끊기(route abort) · 읽기.
쓰는 법: cd tools/tests && timeout 600 python3 audit_c_park_fail_wipe.py"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, subprocess, json, socket
import acct723
from acct723 import http, db, wire, ui, typeId, pin, ROSTER, FBH
from playwright.async_api import async_playwright

def free_port():
    base = 10100 + (os.getpid() % 200)     # acct723(8790~) · 다른 점검자(8590~ · 9100~ · 9400~ · 9640~) 과 안 겹치게 프로세스마다
    for p in range(base, base + 60):
        s = socket.socket()
        try: s.bind(("127.0.0.1", p)); s.close(); return p
        except OSError: s.close()
    return base
PORT = free_port(); acct723.PORT = PORT   # http()/db()/wire() 가 이 포트를 씀
OUTD = OUT + "audit_c_park_fail_wipe/"; os.makedirs(OUTD, exist_ok=True)

def gs(o):
    st, b = http("POST", "/gs", json.dumps(dict(o, key="HYENG", tk="TK")))   # 앱 공용 값 · 가짜 선생님 열쇠 (비밀 아님)
    try: return json.loads(b)
    except Exception: return {"ok": False, "raw": b[:200]}

def unpack(rec):
    """서버 기록 한 개(main 이나 park 하나) → 요약 💎(sm.g) · 기록 몸통(d) 안 지갑 💎(dg) · ★"""
    rec = rec or {}
    lv = {}; dg = None
    try:
        data = json.loads(rec.get("d") or "{}").get("data") or {}
        st = json.loads(data.get("hyeng_study_v1") or "{}")
        lv = {x: v for x, v in (st.get("lv") or {}).items() if v > 0}
        if data.get("hyeng_wallet_v1"): dg = (json.loads(data["hyeng_wallet_v1"]) or {}).get("gems")
    except Exception: pass
    return {"g": (rec.get("sm") or {}).get("g"), "dg": dg, "lv": lv, "why": rec.get("why")}

def srv(uid):
    k = db()["db"].get("kacct", {}).get(uid, {})
    m = k.get("main") or {}
    return {"rev": m.get("rev"), "main": unpack(m), "park": [unpack(v) for v in (k.get("park") or {}).values()]}

LOCAL = """()=>{ let s=null; try{ s=JSON.parse(localStorage.getItem('hyeng_study_v1')||'null'); }catch(e){}
  const lv={}; Object.keys((s&&s.lv)||{}).forEach(k=>{ if(s.lv[k]>0) lv[k]=s.lv[k]; });
  let as=null; try{ as=JSON.parse(localStorage.getItem('hyeng_acct_sync')||'null'); }catch(e){}
  let g=null; try{ g=Wallet.gems(); }catch(e){}
  return {lv, g, rev: as ? as.rev : null, on: (()=>{ try{ return Acct.on(); }catch(e){ return null; } })(),
          home: (()=>{ const s=document.getElementById('scStart'); return !!s && s.classList.contains('on'); })()}; }"""
DONE = "()=>{ const d=document.getElementById('stDone'); return !!d && d.style.display!=='none'; }"
TOAST = """()=>{ const K='__hyToasts'; const grab=()=>document.querySelectorAll('#hyToast .hyT').forEach(e=>{ const s=e.textContent; let L=[]; try{ L=JSON.parse(sessionStorage.getItem(K)||'[]'); }catch(x){} if(s && L.indexOf(s)<0){ L.push(s); try{ sessionStorage.setItem(K, JSON.stringify(L)); }catch(x){} } });
  new MutationObserver(grab).observe(document, {childList:true, subtree:true}); }"""
TOASTS = "()=>{ try{ return JSON.parse(sessionStorage.getItem('__hyToasts')||'[]'); }catch(e){ return []; } }"

async def main():
    bad = []; errs = []
    class Prep(Exception): pass
    def need(c, m):                    # 준비 — 안 되면 시험이 잘못된 것 (버그 아님) → exit 2
        print(("ok   준비: " if c else "FAIL 준비: ") + m, flush=True)
        if not c: raise Prep(m)
    def judge(c, good, badm):          # 판정 — 고쳐지면 OK <good> · 버그면 BAD <badm>
        print(("OK  " + good) if c else ("BAD " + badm), flush=True)
        if not c: bad.append(badm)

    async def device(br, tag, vw, vh, seed=None, cut=None):
        """기기 하나 — cut = 끊은 park PUT 목록 (cut['on'] 이 True 인 동안 park PUT 만 끊김)"""
        ctx = await br.new_context(viewport={"width": vw, "height": vh}, service_workers="block", has_touch=True)
        pg = await ctx.new_page()
        pg.on("pageerror", lambda e: errs.append(tag + " " + str(e)[:200]))
        pg.on("console", lambda m: errs.append(tag + " console " + m.text[:200]) if m.type == "error" else None)
        await pg.add_init_script("window.HY_FB_LOCAL=1"); await pg.add_init_script("(" + TOAST + ")()")
        await boot(pg); await wire(pg)
        if cut is not None:
            async def park_cut(rt):    # 느린 와이파이 — 기록 통째로 올리는 큰 PUT(맡기기)만 끊김
                path = rt.request.url[len(FBH):].split("?")[0]
                if cut["on"] and rt.request.method == "PUT" and "/park/" in path:
                    cut["n"].append(path.split("/park/")[0]); return await rt.abort("connectionreset")
                return await rt.fallback()
            await pg.route(FBH + "/**", park_cut)   # wire 보다 뒤에 걸어서 먼저 봄
        await pg.evaluate("""(R)=>FB.ready().then(()=>Promise.all([FB.set('/hy/roster', R), FB.set('/hy/acon', {on:1})]))""", ROSTER)
        if seed: await pg.evaluate(seed)
        await pg.reload(); await settle(pg, 1800)
        return ctx, pg

    async def login(pg, acct_id, want=("wel", "mine")):
        """🔑 로그인 → 아이디 자판 → 다음 → 생일 숫자판 — 모두 진짜 누르기"""
        s = await ui(pg)
        if s not in ("home", "who"): return "첫 화면 없음 (%s)" % s
        await pg.click('#acctUI [data-s=home] .acGold'); await pg.wait_for_timeout(400)
        await typeId(pg, acct_id); await pg.click("#acIdNext"); await pg.wait_for_timeout(400)
        await pin(pg, "150309")
        for _ in range(40):
            try: s = await ui(pg)
            except Exception: s = "?"     # 서버 기록을 받으면 새로 켜짐
            if s in want: return s
            await pg.wait_for_timeout(400)
        return s

    async def tap(pg, sel):            # 진짜 손가락 탭
        await pg.evaluate("(q)=>{ const e=document.querySelector(q); if(e) e.scrollIntoView({block:'center'}); }", sel); await pg.wait_for_timeout(250)
        b = await pg.locator(sel).first.bounding_box()
        await pg.touchscreen.tap(b["x"] + b["width"] / 2, b["y"] + b["height"] / 2)

    async def wait_rev(pg, want, sec):
        """이 기기가 서버 기록을 받아 새로 켜질 때까지 (hyeng_acct_sync.rev == want) — 못 받으면 sec 초 뒤 그냥"""
        for _ in range(int(sec * 4)):
            try:
                if (await pg.evaluate(LOCAL))["rev"] == want: break
            except Exception: pass
            await pg.wait_for_timeout(250)
        await pg.wait_for_timeout(900)    # apply → 0.5초 뒤 location.reload
        await settle(pg, 2200)

    node = subprocess.Popen(["node", os.path.join(os.path.dirname(os.path.abspath(__file__)), "fake_acct_srv.js"), str(PORT)], stdout=subprocess.PIPE, text=True)
    assert "READY" in node.stdout.readline()
    br = None
    try:
        r = gs({"type": "acctMake", "list": [{"rid": "r1", "n": "토토", "t": "t1", "id": "toto", "bd": "150309"},
                                             {"rid": "r3", "n": "콩콩", "t": "t1", "id": "kongkong", "bd": "150309"}]})
        U = {x.get("id"): x.get("uid") for x in r.get("res", []) if x.get("ok")}
        need(r.get("ok") and len(U) == 2, "계정 toto · kongkong 만듦 (시트 서버) %s" % {k: r.get(k) for k in ("ok", "made", "err")})
        need(gs({"type": "acctOpen", "days": 3}).get("ok"), "선생님: 처음 기기 승인 없이 3일")
        async with async_playwright() as p:
            br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감

            # ══════════ (가) 다른 기기와 부딪힘 → conflict ══════════
            cutA = {"on": True, "n": []}
            actx, ap = await device(br, "A", 820, 1180, cut=cutA)
            s = await login(ap, "toto")
            need(s == "wel", "(가) 태블릿 A: 자판 · 숫자판으로 로그인 → 「어서 와, 토토!」 (%s)" % s)
            await ap.click('#acctUI [data-go=done]'); await ap.wait_for_timeout(500)
            need(srv(U["toto"])["rev"] == 1, "(가) 서버 /kacct/<toto>/main rev 1")

            bctx, bp = await device(br, "B", 390, 844)
            s = await login(bp, "toto", ("wel", "mine", ""))
            for _ in range(30):            # 빈 기기 → 토토 기록 받아 옴 → 새로 켜짐
                try:
                    if (await bp.evaluate(LOCAL))["rev"] == 1: break
                except Exception: pass
                await bp.wait_for_timeout(300)
            await bp.wait_for_timeout(900); await settle(bp, 1500)
            okB = await eval_ok(bp, "()=>{ try{ Wallet.adjust(23, '다른 기기에서 놂'); }catch(e){} return Acct.save(); }")   # 다른 기기 B 의 저장 (준비)
            sB = srv(U["toto"])
            need(okB is True and sB["rev"] == 2 and sB["main"]["g"] == 23, "(가) 휴대폰 B: 같은 계정 로그인 → 💎23 저장 → 서버 rev 2 (%s · 💎%s)" % (sB["rev"], sB["main"]["g"]))
            await bctx.close()

            # A: Daily 30 Stage 1 (진짜 탭 · 답만 SOLVE)
            await tap(ap, "#btnGo"); await ap.wait_for_timeout(600)
            await tap(ap, "#selRule [data-v=daily]"); await ap.wait_for_timeout(1200)
            await tap(ap, "#stPath .stDot[data-i='0']"); await ap.wait_for_timeout(500)
            await tap(ap, "#stPop [data-act=go]"); await ap.wait_for_timeout(800)
            for _ in range(300):
                await ap.evaluate(SOLVE, False); await ap.wait_for_timeout(25)
                if await ap.evaluate(DONE): break
            await ap.wait_for_timeout(600)
            need(await ap.evaluate(DONE), "(가) A: Stage 1 끝 화면")
            lA0 = await ap.evaluate(LOCAL)     # 끝 화면에서 (첫 화면으로 가면 바로 받아 오기가 될 수 있어서 여기서 봄)
            print("   (가) A 에서 Stage 1 을 끝낸 뒤 기기:", lA0, flush=True)
            need(len(lA0["lv"]) >= 1 and (lA0["g"] or 0) > 0, "(가) A 기기에 ★ · 💎 생김 (★ %s · 💎%s)" % (lA0["lv"], lA0["g"]))
            await ap.screenshot(path=OUTD + "a1_stage_done.png")
            await tap(ap, "#stBack"); await ap.wait_for_timeout(800)
            await tap(ap, "#scStudy [data-sb=close]"); await ap.wait_for_timeout(1500)
            # 첫 화면으로 돌아옴 → (60초 저장이 그새 부딪힘을 봤으면) 바로 받아 오기 · 아니면 아이가 앱을 닫았다 다시 켬
            got = False
            for _ in range(12):
                try:
                    if (await ap.evaluate(LOCAL))["rev"] == 2: got = True; break
                except Exception: got = True; break
                await ap.wait_for_timeout(250)
            if not got:
                await ap.reload(); await settle(ap, 600)
            await wait_rev(ap, 2, 14)
            lA1 = await eval_ok(ap, LOCAL); tA1 = await eval_ok(ap, TOASTS); sA1 = srv(U["toto"])
            print("   (가) 맡기기 끊긴 뒤 기기:", lA1, "· 알림", tA1, flush=True)
            print("   (가) 맡기기 끊긴 뒤 서버:", sA1, "· 끊은 park PUT", len(cutA["n"]), flush=True)
            await ap.screenshot(path=OUTD + "a2_after_cut.png")
            need(len(cutA["n"]) >= 1, "(가) A 가 서버 rev 2 를 보고 「선생님께 맡기기」(park PUT) 를 시도 → 끊김 (%d번)" % len(cutA["n"]))

            # 인터넷이 돌아옴 → 앱을 한 번 더 켬 (다시 맡길 기회)
            cutA["on"] = False
            await ap.reload(); await settle(ap, 600); await wait_rev(ap, 2, 8)
            lA2 = await eval_ok(ap, LOCAL); tA2 = await eval_ok(ap, TOASTS); sA2 = srv(U["toto"])
            print("   (가) 인터넷이 돌아오고 다시 켠 뒤 기기:", lA2, flush=True)
            print("   (가) 인터넷이 돌아오고 다시 켠 뒤 서버:", sA2, flush=True)
            await ap.screenshot(path=OUTD + "a3_after_retry.png")
            mine = set(lA0["lv"])
            here = mine.issubset(set(lA2["lv"]))
            in_main = mine.issubset(set(sA2["main"]["lv"]))
            in_park = any(mine.issubset(set(x["lv"])) for x in sA2["park"])
            said = list(dict.fromkeys(t for t in (tA1 + tA2) if "맡겨" in t))   # 다시 켜도 알림 기록이 남아 있어서 겹친 것은 하나로
            judge(here or in_main or in_park,
                  "(가) 맡기기가 끊겨도 A 에서 한 Stage 1 이 남음 (기기 %s · 서버 main %s · 맡김 %s)" % (here, in_main, in_park),
                  "(가) 맡기기(park) PUT 이 끊겼는데 A 에서 한 Stage 1 을 지우고 서버 것으로 바꿈 — 기기 ★ %s → %s · 💎 %s → %s · 서버 맡김 %d개 · 인터넷이 돌아와도 다시 맡기지 않음 · 알림 %s"
                  % (lA0["lv"], lA2["lv"], lA0["g"], lA2["g"], len(sA2["park"]), said or "없음"))
            await actx.close()

            # ══════════ (나) 처음 로그인 · 🙅 동생 거예요 → first other ══════════
            cutC = {"on": True, "n": []}
            cctx, cp = await device(br, "C", 390, 844, seed="()=>{ try{ Wallet.adjust(300, '동생이 게스트로 놂'); }catch(e){} }", cut=cutC)
            g0 = await cp.evaluate("()=>Wallet.gems()")
            s = await login(cp, "kongkong")
            need(s == "mine", "(나) 휴대폰 C: 로그인 → 「📦 이 기기에 있던 기록 · 이게 콩콩 기록이 맞아요?」 (%s)" % s)
            q = await cp.evaluate("()=>((document.getElementById('acMineQ')||{}).innerText||'')+' | '+((document.getElementById('acCmp')||{}).innerText||'').replace(/\\s+/g,' ')")
            print("   (나) 질문:", q, "· 기기 💎", g0, flush=True)
            await cp.screenshot(path=OUTD + "c1_mine.png")
            await tap(cp, '#acctUI [data-mine=other]')   # 🙅 동생 · 친구 거예요 · 지우지 않고 선생님께 맡겨요
            for _ in range(40):
                try:
                    if (await cp.evaluate(LOCAL))["rev"] == 1: break
                except Exception: break
                await cp.wait_for_timeout(250)
            await cp.wait_for_timeout(900); await settle(cp, 2200)
            lC1 = await eval_ok(cp, LOCAL); tC1 = await eval_ok(cp, TOASTS); sC1 = srv(U["kongkong"])
            print("   (나) 🙅 누르고 맡기기 끊긴 뒤 기기:", lC1, "· 알림", tC1, flush=True)
            print("   (나) 🙅 누르고 맡기기 끊긴 뒤 서버:", sC1, "· 끊은 park PUT", len(cutC["n"]), flush=True)
            await cp.screenshot(path=OUTD + "c2_after_cut.png")
            need(len(cutC["n"]) >= 1, "(나) 🙅 → 「선생님께 맡기기」(park PUT) 를 시도 → 끊김 (%d번)" % len(cutC["n"]))
            cutC["on"] = False
            await cp.reload(); await settle(cp, 4000)
            lC2 = await eval_ok(cp, LOCAL); sC2 = srv(U["kongkong"])
            print("   (나) 인터넷이 돌아오고 다시 켠 뒤 기기:", lC2, "· 서버:", sC2, flush=True)
            await cp.screenshot(path=OUTD + "c3_after_retry.png")
            herC = (lC2["g"] or 0) >= g0
            parkC = any((x["dg"] or 0) >= g0 for x in sC2["park"])     # 맡김 기록 몸통(d) 안 지갑
            mainC = (sC2["main"]["dg"] or 0) >= g0                     # (콩콩 main 몸통에 들어갔으면 지워진 건 아님)
            if (sC2["main"]["g"] or 0) >= g0 and not mainC:
                print("   (나) 참고: 서버 콩콩 main 요약(sm)은 💎%s 인데 기록 몸통(d)의 지갑은 %s — 요약만 남고 💎 는 없음" % (sC2["main"]["g"], sC2["main"]["dg"]), flush=True)
            saidC = [t for t in tC1 if "맡겨" in t]
            judge(herC or parkC or mainC,
                  "(나) 🙅 뒤 맡기기가 끊겨도 동생 💎%s 가 남음 (기기 %s · 맡김 %s · main %s)" % (g0, herC, parkC, mainC),
                  "(나) 🙅 「지우지 않고 선생님께 맡겨요」를 눌렀는데 맡기기(park) PUT 이 끊기자 동생 💎%s 를 그냥 지움 — 기기 💎 %s → %s · 서버 맡김 %d개 · 인터넷이 돌아와도 다시 맡기지 않음 · 알림 %s"
                  % (g0, g0, lC2["g"], len(sC2["park"]), saidC or "없음"))
            await cctx.close()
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
    e = real_errs(errs)
    print("errs", e[:5])
    print("== 문제 %d" % len(bad))
    sys.exit(1 if bad else 0)

if __name__ == "__main__":
    asyncio.run(main())

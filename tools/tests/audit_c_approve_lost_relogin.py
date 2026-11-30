"""🔐 선생님이 새 기기를 승인했는데, 그사이 아이가 앱을 닫았다가 다시 열고 로그인하면 승인이 버려지고 또 「선생님이 확인하고 있어요」가 뜨는지 (audit 1차 · v742)

무엇을 보나
  처음 쓰는 갤럭시 탭(태그 없음 · 「승인 없이 3일」 꺼짐)에서 아이(지어낸 별명 토토 · 아이디 toto)가 로그인.
  가짜 서버 = tools/tests/fake_acct_srv.js (진짜 Code.gs + 가짜 시트 + 가짜 Firebase /kacct · /kdev 규칙). 진짜 서버에는 아무 요청도 안 감.
  0) 계정 만들기 (가짜 시트 서버에 바로 — 준비)
  1) 아이: 🔑 로그인 → 자판으로 toto → 다음 → 숫자판으로 생일 6자리 → 「선생님이 확인하고 있어요」 (기다림 A)
  2) 아이가 기다리다 앱을 닫음 (탭을 닫음 · 같은 기기라 localStorage 는 그대로)
  3) 선생님 PC: 관리 → 👥 아이들 → ↻ → 「🔔 새 기기 승인 1」 → ✅ 승인 (진짜 클릭)
  4) 아이가 앱을 다시 켬 → 🔑 로그인 → toto → 생일 (진짜 클릭)
     → 승인이 이미 됐으니 바로 들어가야 함 (포털 · 「어서 와」 · 「이 기기 기록 맞아요?」 · 또는 다시 켜기 전에 이미 로그인)
  5) 선생님 화면 ↻ — 이미 승인한 기기가 또 「새 기기 승인」으로 뜨면 안 됨 · 그 기기가 계정 기기 목록에 있어야 함

버그가 있으면
  「BAD 선생님이 승인했는데 앱을 닫았다 다시 로그인하니 또 「선생님이 확인하고 있어요」 …」
  「BAD 서버가 승인을 버림 — 선생님 화면에 같은 기기가 또 「새 기기 승인 1」 · 기기 목록 0대 …」
  를 찍고 exit 1.
고쳐지면 「OK …」 · exit 0. 준비(계정 · 첫 로그인 기다림 · 선생님 승인)가 안 되면 「FAIL 준비: …」 · exit 2 (시험 문제 · 버그 아님).
페이지·콘솔 오류는 real_errs 로 걸러 「errs [...]」 (판정에는 안 씀).
진짜 조작: 로그인 자판 · 숫자판 · 다음(page.click), 선생님 ↻ · ✅ 승인(page.click), 앱 닫기 = page.close() · 다시 켜기 = 같은 기기(context)에 새 페이지.
준비로만 evaluate/HTTP: 계정 만들기 · 명단/계정 켜짐 넣기 · 선생님 관리 화면 열기 · 서버 목록 읽기(acctList).
대조: CTRL=1 을 붙이면 2) 에서 앱을 안 닫고 기다림 화면에 둠 → 승인되면 저절로 들어가야 함 (시험 자체가 맞는지) → OK 여야 함.
쓰는 법: cd tools/tests && timeout 600 python3 audit_c_approve_lost_relogin.py"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, subprocess, json, socket
import acct723
from acct723 import http, db, wire, ui, typeId, pin, ROSTER
from playwright.async_api import async_playwright

def free_port():
    base = 10520 + (os.getpid() % 150)     # acct723(8790~) · two_tab(8590~) · park(9300~) · lost_ack(9640~) · first_fail(10100~) 과 안 겹치게
    for p in range(base, base + 60):
        s = socket.socket()
        try: s.bind(("127.0.0.1", p)); s.close(); return p
        except OSError: s.close()
    return base
PORT = free_port(); acct723.PORT = PORT   # http()/db()/wire() 가 이 포트를 씀
OUTD = OUT + "audit_c_approve_lost_relogin/"; os.makedirs(OUTD, exist_ok=True)
CTRL = bool(os.environ.get("CTRL"))
KID_ID, KID_BD = "toto", "150309"      # 지어낸 아이디 · 지어낸 생일

def gs(o):
    st, b = http("POST", "/gs", json.dumps(dict(o, key="HYENG", tk="TK")))   # 앱 공용 값 · 가짜 선생님 열쇠 (비밀 아님)
    try: return json.loads(b)
    except Exception: return {"ok": False, "raw": b[:200]}

def acct_state():
    """선생님 목록(acctList)에서 토토 계정: 기다림(st w) pid 들 · 기기 수 + 시트 원본 「승인 기다림」 칸"""
    L = gs({"type": "acctList"}).get("list") or []
    a = next((x for x in L if x.get("id") == KID_ID), None) or {}
    raw = []
    try:
        for row in db()["sheet"][1:]:
            if len(row) > 13 and row[1] == KID_ID: raw = json.loads(row[13] or "[]")
    except Exception: pass
    return {"wait": [p.get("pid") for p in (a.get("pend") or [])], "devs": len(a.get("devs") or []), "raw": [(str(p.get("pid", ""))[:6], p.get("st")) for p in raw]}

async def kid_page(kctx, errs, tag):
    pg = await kctx.new_page()
    pg.on("pageerror", lambda e: errs.append(tag + " " + str(e)))
    pg.on("console", lambda m: errs.append(tag + " console " + m.text) if m.type == "error" else None)
    await pg.add_init_script("window.HY_FB_LOCAL=1"); await boot(pg); await wire(pg)
    await pg.evaluate("""(R)=>FB.ready().then(()=>Promise.all([FB.set('/hy/roster', R), FB.set('/hy/acon', {on:1})]))""", ROSTER)
    await pg.reload(); await settle(pg, 1500)
    return pg

async def kid_state(pg):
    try:
        return await pg.evaluate("""()=>{ const u=document.getElementById('acctUI'), s=u && u.classList.contains('on') ? (u.querySelector('.acS.on')||{dataset:{}}).dataset.s||'?' : '';
          let on=null; try{ on=Acct.on(); }catch(e){} return {ui:s, on}; }""")
    except Exception as e:
        return {"ui": "reload", "on": None}   # 서버 기록을 받으면 새로 켜짐

async def login_taps(pg, start="home"):
    if start == "who": await pg.click('#acctUI [data-s=who] [data-go=id]')   # ＋ 다른 친구
    else: await pg.click('#acctUI [data-s=home] .acGold')                    # 🔑 로그인
    await pg.wait_for_timeout(400)
    await typeId(pg, KID_ID); await pg.click("#acIdNext"); await pg.wait_for_timeout(400)
    await pin(pg, KID_BD)

async def main():
    bad = []; errs = []
    class Prep(Exception): pass
    def need(c, m):
        print(("ok   준비: " if c else "FAIL 준비: ") + m, flush=True)
        if not c: raise Prep(m)
    def judge(c, good, badm):
        print(("OK  " + good) if c else ("BAD " + badm), flush=True)
        if not c: bad.append(badm)
    node = subprocess.Popen(["node", os.path.join(os.path.dirname(os.path.abspath(__file__)), "fake_acct_srv.js"), str(PORT)], stdout=subprocess.PIPE, text=True)
    code = 0
    try:
        need("READY" in node.stdout.readline(), "가짜 서버 켜짐 (포트 %d)" % PORT)
        r = gs({"type": "acctMake", "list": [{"rid": "r1", "n": "토토", "t": "t1", "id": KID_ID, "bd": KID_BD}]})
        need(r.get("ok") and r.get("made") == 1, "계정 toto 만듦 %s" % str(r)[:120])
        async with async_playwright() as p:
            br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
            try:
                # ── 선생님 PC (관리 화면 열어 둠) ──
                tctx = await br.new_context(viewport={"width": 1100, "height": 900}); tp = await tctx.new_page()
                tp.on("pageerror", lambda e: errs.append("T " + str(e)))
                await tp.add_init_script("window.HY_FB_LOCAL=1"); await boot(tp); await wire(tp)
                await tp.evaluate("""(R)=>FB.ready().then(()=>FB.set('/hy/roster', R)).then(()=>{ sessionStorage.setItem('hyeng_admin_ok', String(Date.now())); sessionStorage.setItem('hyeng_admin_tk', 'TK'); localStorage.setItem('hyeng_teacher_dev','1'); })""", ROSTER)
                await tp.reload(); await settle(tp, 1200)
                await tp.evaluate("()=>{ sessionStorage.setItem('hyeng_admin_ok', String(Date.now())); Admin.open(); }"); await tp.wait_for_timeout(800)
                await tp.evaluate("()=>{ const b=document.querySelector('#shAdmin [data-ad=tab][data-t=class]'); if(b) b.click(); }"); await tp.wait_for_timeout(1500)
                t = await tp.evaluate("()=>(document.getElementById('acAdm')||{}).innerText||''")
                need("아이 계정" in t and "toto" in t, "선생님 관리 → 👥 아이들 → 🔐 아이 계정에 toto")

                # ── 1) 아이: 처음 쓰는 기기에서 로그인 → 기다림 A ──
                kctx = await br.new_context(viewport={"width": 800, "height": 1280}, has_touch=True)   # 갤럭시 탭 세로
                kp = await kid_page(kctx, errs, "K1")
                need(await ui(kp) == "home", "아이 기기: 켜면 로그인 첫 화면")
                await login_taps(kp)
                s = {}
                for _ in range(20):
                    s = await kid_state(kp)
                    if s["ui"] in ("wait", "mine", "wel") or s["on"]: break
                    await kp.wait_for_timeout(400)
                need(s["ui"] == "wait", "처음 쓰는 기기 → 「선생님이 확인하고 있어요」 (%s)" % s)
                await kp.screenshot(path=OUTD + "1_wait.png")
                A = acct_state(); need(len(A["wait"]) == 1 and A["devs"] == 0, "서버: 기다림 1개 · 기기 0대 %s" % A)
                pid1 = A["wait"][0]

                # ── 2) 앱 닫기 (대조: 안 닫음) ──
                if not CTRL:
                    await kp.close(); print("   (아이가 기다리다 앱을 닫음 — 같은 기기라 저장은 그대로)", flush=True)

                # ── 3) 선생님: ↻ → 🔔 새 기기 승인 1 → ✅ 승인 ──
                await tp.click("#acAdm [data-acx=re]"); await tp.wait_for_timeout(1500)
                t = await tp.evaluate("()=>document.getElementById('acAdm').innerText")
                need("새 기기 승인 1" in t, "선생님 화면에 「🔔 새 기기 승인 1」 (토토)")
                await tp.screenshot(path=OUTD + "2_teacher_pend.png")
                await tp.click('#acAdm [data-acx=ap][data-p="%s"]' % pid1); await tp.wait_for_timeout(1500)
                B = acct_state()
                need(pid1 not in B["wait"], "✅ 승인 누름 → 서버 기다림이 「승인됨」 (%s)" % B)

                # ── 4) 아이가 앱을 다시 켜고 로그인 (대조: 기다림 화면 그대로 → 저절로) ──
                if CTRL:
                    s = {}
                    for _ in range(30):
                        s = await kid_state(kp)
                        if s["on"] or s["ui"] in ("mine", "wel"): break
                        await kp.wait_for_timeout(500)
                    await settle(kp, 800); s = await kid_state(kp)
                else:
                    kp = await kid_page(kctx, errs, "K2")
                    for _ in range(20):   # 첫 화면(로그인)이 뜰 때까지
                        s = await kid_state(kp)
                        if s["on"] or s["ui"] in ("home", "who"): break
                        await kp.wait_for_timeout(400)
                    if not (s["on"] or s["ui"] in ("home", "who")):
                        print("   (디버그)", await kp.evaluate("""()=>({usable:Acct.usable(), acon:Acct.acon, skip:sessionStorage.getItem('hyeng_acct_skip'), list:Acct.list().length, ui:(document.getElementById('acctUI')||{}).className})"""), flush=True)
                    if not s["on"]:   # (고친 판이 다시 켤 때 이어서 기다리면 이미 로그인일 수 있음)
                        need(s["ui"] in ("home", "who"), "다시 켠 앱: 로그인 첫 화면 (%s)" % s)
                        await login_taps(kp, s["ui"])
                        for _ in range(25):
                            s = await kid_state(kp)
                            if s["ui"] == "reload": await settle(kp, 800); s = await kid_state(kp)
                            if s["on"] or s["ui"] in ("wait", "mine", "wel"): break
                            await kp.wait_for_timeout(400)
                        if s["ui"] == "wait": await kp.wait_for_timeout(1500); s = await kid_state(kp)
                try: await kp.screenshot(path=OUTD + "3_after.png")
                except Exception: pass
                C = acct_state()
                print("   (다시 로그인 뒤: 아이 화면 %s · 서버 %s)" % (s, C), flush=True)
                inside = bool(s.get("on")) or s.get("ui") in ("mine", "wel", "reload")
                judge(inside and s.get("ui") != "wait",
                      "선생님이 승인한 기기 — %s 바로 들어감 (%s)" % ("기다림 화면에서" if CTRL else "앱을 닫았다 다시 로그인해도", s),
                      "선생님이 승인했는데 앱을 닫았다 다시 로그인하니 또 「선생님이 확인하고 있어요」 — 승인이 소용없음 (아이 화면 %s · 로그인 %s)" % (s.get("ui"), s.get("on")))

                # ── 5) 선생님 화면 다시 ──
                await tp.click("#acAdm [data-acx=re]"); await tp.wait_for_timeout(1500)
                t = await tp.evaluate("()=>document.getElementById('acAdm').innerText")
                await tp.screenshot(path=OUTD + "4_teacher_again.png")
                again = "새 기기 승인" in t
                judge(not again and C["devs"] >= 1 and not C["wait"],
                      "이미 승인한 기기는 선생님 화면에 다시 안 뜸 · 계정 기기 %d대" % C["devs"],
                      "서버가 승인을 버림 — 선생님 화면에 같은 기기가 또 「새 기기 승인%s」 · 기기 목록 %d대 · 기다림 %d개(옛 승인 pid 남음=%s) · 시트 「승인 기다림」 %s"
                      % (" 1" if "새 기기 승인 1" in t else "", C["devs"], len(C["wait"]), pid1 in [x for x in C["wait"]], C["raw"]))
                if not CTRL and C["wait"] and C["wait"][0] != pid1:
                    print("   (참고: 옛 승인 pid %s… 는 시트에서 지워지고 새 기다림 pid %s… 가 생김 · 아이 화면은 옛 pid 를 기억하지 않음)" % (pid1[:6], C["wait"][0][:6]), flush=True)
            finally:
                await br.close()
    except Prep:
        code = 2
    finally:
        node.terminate()
        try: node.wait(timeout=5)
        except Exception: node.kill()
    print("errs %s" % real_errs(errs)[:4], flush=True)
    if code == 2: print("== 준비 실패 (시험 문제)"); sys.exit(2)
    print("== 문제 %d" % len(bad) + (" (대조 CTRL=1)" if CTRL else ""))
    sys.exit(1 if bad else 0)

if __name__ == "__main__":
    asyncio.run(main())

"""(audit 1차 · v742) C. 계정·저장 — 로그인한 채 앱을 다시 켜면 첫 화면에 「내 이름 칩」(#acChip)이 없음
   → 지금 누구 계정인지 안 보이고 「칩 → 내 계정 → 🚪 로그아웃」 길도 없음 (다른 화면에 갔다 와야 생김)

   무엇을 보나 (진짜 Code.gs + 가짜 시트 + 가짜 Firebase = fake_acct_srv.js · 진짜 서버에는 안 감 · 아이 이름은 지어낸 「토토」):
   ① 휴대폰 A: 🔑 로그인(아이디 자판 · 비밀번호 숫자판 = 진짜 누르기) → 「어서 와!」 → 게임 시작 → 첫 화면에 칩 「토토 ▾」 (여기까지는 원래 됨)
   ② 휴대폰 A 앱을 다시 켬(새로 고침) → 첫 화면에 칩이 다시 생기는지 · 칩을 누르면 「내 계정」(로그아웃 단추 있는 곳)이 열리는지
   ③ 같은 기기에서 새 탭으로 다시 엶(홈 화면 아이콘으로 다시 켠 것과 같음) → 칩이 있는지
   ④ 패드 B 에서 같은 계정으로 💎 50 을 모아 저장 → 휴대폰 A 를 다시 켜면 서버 기록을 받아 와서(apply) 한 번 더 새로 켜짐 → 그 뒤 칩이 있는지
   진짜 기기처럼 navigator.webdriver 는 false 로 숨김. 서비스 워커는 막음(다시 켤 때 이 저장소 acct.js 를 쓰게 · 바깥 요청 없게).

   버그가 있으면: 「BAD …」 줄(②·③·④ 중 칩이 없는 곳)이 찍히고 exit 1
     - 「② 다시 켠 첫 화면에 칩 없음 — Acct.on()=True · 첫 화면 on · 칩 없음 → 누구 계정인지 · 로그아웃 길 안 보임」
   고쳐지면: 「OK …」 · exit 0
   준비(계정 만들기 · 승인 없이 3일 · 패드 💎 · 뒤로 보내기 흉내)만 가짜 서버/evaluate 로, 아이 쪽 누르기는 page.click"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, subprocess, json, time
from acct723 import http, db, wire, ui, typeId, pin, PORT, ROSTER
from playwright.async_api import async_playwright

SHOT = OUT + "audit_c_chip_gone_reopen_"
REAL = "try{ Object.defineProperty(Navigator.prototype,'webdriver',{get:()=>false}); }catch(e){} window.HY_FB_LOCAL=1;"   # 진짜 기기처럼

def gs(o):
    st, body = http("POST", "/gs", json.dumps(dict(o, key="HYENG")))   # 게임 공용 KEY (Online.KEY 와 같은 값 · 비밀 아님)
    try: return json.loads(body)
    except Exception: return {"ok": False, "raw": body[:200]}

VIS = """(h)=>{ Object.defineProperty(document,'hidden',{configurable:true,get:()=>h}); Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>h?'hidden':'visible'});
  document.dispatchEvent(new Event('visibilitychange', {bubbles:true})); }"""
ST = """()=>{ const c=document.getElementById('acChip'), S=JSON.parse(localStorage.getItem('hyeng_acct_sync')||'{}'), u=document.getElementById('acctUI');
  const r=c ? c.getBoundingClientRect() : null;
  return {on:Acct.on(), usable:Acct.usable(), home:document.getElementById('scStart').classList.contains('on'),
    chip:!!c, chipT:c ? c.innerText.replace(/\\s+/g,' ').trim() : '', chipVis:!!r && r.width>0 && r.height>0,
    ui:(u && u.classList.contains('on')) ? 'open' : '', rev:S.rev, gems:Wallet.gems(), wd:navigator.webdriver}; }"""

async def device(br, errs, tag, vp):
    # 서비스 워커는 막음 — 켜 두면 SW 가 page.route 를 거치지 않고 바깥(진짜 사이트)에서 받아 둔 acct.js 로 다시 켜서, 이 저장소 코드가 아닌 걸 시험하게 됨
    ctx = await br.new_context(viewport=vp, service_workers="block"); pg = await ctx.new_page()
    pg.on("pageerror", lambda e: errs.append(tag + " " + str(e)))
    pg.on("console", lambda m: errs.append(tag + " console " + m.text) if m.type == "error" else None)
    await pg.add_init_script(REAL); await boot(pg); await wire(pg)
    await pg.evaluate("""(R)=>FB.ready().then(()=>Promise.all([FB.set('/hy/roster', R), FB.set('/hy/acon', {on:1})]))""", ROSTER)
    await pg.reload(); await pg.wait_for_timeout(2400)
    return ctx, pg

async def login(pg, acct_id="toto", bd="150309"):
    """🔑 로그인 → 아이디 자판 → 다음 → 비밀번호 숫자판 (모두 진짜 누르기) → 「어서 와!」 면 「게임 시작」 · 서버 기록을 받으면 새로 켜짐"""
    for _ in range(15):
        if await ui(pg) in ("home", "who"): break
        await pg.wait_for_timeout(300)
    await pg.click('#acctUI [data-s=home] .acGold'); await pg.wait_for_timeout(400)
    await typeId(pg, acct_id); await pg.click("#acIdNext"); await pg.wait_for_timeout(400)
    await pin(pg, bd)
    s = ""
    for _ in range(40):
        try: s = await ui(pg)
        except Exception: s = "nav"   # 새로 켜지는 중
        if s in ("wel", "mine", "wait"): break
        if s == "" and await eval_ok(pg, "()=>!!Acct.on() && !!localStorage.getItem('hyeng_acct_sync')"): break   # 받아 와서 새로 켜짐
        await pg.wait_for_timeout(400)
    if s == "wel":
        await pg.wait_for_timeout(600); await pg.click('#acctUI [data-s=wel] [data-go=done]'); await pg.wait_for_timeout(600)
    else:
        await settle(pg, 1500)
    return s

async def chip_after(pg, ms=6000):
    """다시 켠 뒤 칩이 생길 때까지 (최대 ms) — 돌려줌: 마지막 상태"""
    s = None; t0 = time.time()
    while time.time() - t0 < ms / 1000:
        s = await eval_ok(pg, ST)
        if s["chip"] and s["chipVis"]: break
        await pg.wait_for_timeout(300)
    return s

async def me_path(pg):
    """칩을 진짜로 눌러 「내 계정」(🚪 로그아웃 단추가 있는 곳)이 열리는지 — 칩이 없으면 길이 없음"""
    if not await pg.evaluate("()=>!!document.getElementById('acChip')"): return "칩 없음 → 누를 곳 없음"
    await pg.click("#acChip"); await pg.wait_for_timeout(500); s = await ui(pg)
    out = await pg.evaluate("()=>!!document.querySelector('#acctUI [data-s=me] #acOut')")
    if s == "me":
        await pg.click('#acctUI [data-s=me] [data-go=done]'); await pg.wait_for_timeout(300)
    return "내 계정 열림 · 로그아웃 단추 %s" % ("있음" if out else "없음") if s == "me" else "칩을 눌러도 %r" % s

async def wait_rev(want, uid, n=40):
    m = {}
    for _ in range(n):
        m = (db()["db"].get("kacct") or {}).get(uid, {}).get("main") or {}
        if (m.get("rev") or 0) >= want: return m
        await asyncio.sleep(0.25)
    return m

def short(s): return "on=%s 첫화면=%s 칩=%s %r 로그인창=%r rev=%s 💎%s" % (s["on"], s["home"], s["chip"], s["chipT"], s["ui"], s["rev"], s["gems"])

async def main():
    bad = []; info = []; errs = []
    node = subprocess.Popen(["node", os.path.join(os.path.dirname(os.path.abspath(__file__)), "fake_acct_srv.js"), str(PORT)], stdout=subprocess.PIPE, text=True)
    assert "READY" in node.stdout.readline()
    br = None
    try:
        r = gs({"type": "acctMake", "tk": "TK", "list": [{"id": "toto", "n": "토토", "t": "t1", "rid": "r1", "bd": "150309"}]})
        assert r.get("ok") and r.get("made") == 1, "계정 만들기 실패 " + str(r)[:200]
        uid = r["res"][0]["uid"]
        assert gs({"type": "acctOpen", "tk": "TK", "days": 3}).get("ok"), "승인 없이 3일 실패"   # 처음 기기도 선생님 승인 없이
        async with async_playwright() as p:
            br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
            # ① 휴대폰 A 로그인 → 첫 화면 칩 (원래 되는 것 = 시험이 칩을 제대로 보는지)
            actx, ap = await device(br, errs, "A", {"width": 390, "height": 844})
            s = await login(ap)
            s1 = await chip_after(ap, 3000)
            info.append("① 휴대폰 로그인(%s) 직후 · webdriver=%s → %s" % (s, s1["wd"], short(s1)))
            if not (s1["on"] and s1["chip"] and "토토" in s1["chipT"]):
                raise SystemExit("BAD 시험 준비 실패 — 로그인 직후에도 칩이 없음 %s" % short(s1))
            info.append("① 칩 누르기 → " + await me_path(ap))
            await ap.screenshot(path=SHOT + "1_login.png")
            # ② 앱 다시 켜기 (새로 고침)
            await ap.reload(); await settle(ap, 800)
            s2 = await chip_after(ap)
            p2 = await me_path(ap)
            info.append("② 다시 켬 → %s · %s" % (short(s2), p2))
            await ap.screenshot(path=SHOT + "2_reopen.png")
            if not (s2["on"] and s2["home"]):
                raise SystemExit("BAD 시험 준비 실패 — 다시 켠 뒤 로그인이 풀렸거나 첫 화면이 아님 %s" % short(s2))
            if not (s2["chip"] and s2["chipVis"] and "토토" in s2["chipT"]):
                bad.append("② 로그인한 채 앱을 다시 켜면 첫 화면에 내 이름 칩이 없음 (6초 기다림) — Acct.on()=%s · 첫 화면 on · 칩 %s %r · %s → 누구 계정인지 · 로그아웃 길 안 보임"
                           % (s2["on"], s2["chip"], s2["chipT"], p2))
            # ③ 같은 기기 새 탭 (홈 화면 아이콘으로 다시 켠 것과 같음)
            yp = await actx.new_page(); yp.on("pageerror", lambda e: errs.append("A2 " + str(e)))
            await yp.add_init_script(REAL); await yp.route("**/*", route); await wire(yp)
            await yp.goto(ORIGIN + "index.html"); await settle(yp, 800)
            s3 = await chip_after(yp)
            info.append("③ 새 탭 → %s" % short(s3))
            await yp.screenshot(path=SHOT + "3_newtab.png")
            if s3["on"] and s3["home"] and not (s3["chip"] and s3["chipVis"]):
                bad.append("③ 같은 기기에서 새 탭으로 다시 열어도 첫 화면에 칩이 없음 — Acct.on()=%s · 칩 %s" % (s3["on"], s3["chip"]))
            await yp.close(); await ap.wait_for_timeout(500)
            # ④ 패드 B 에서 같은 계정 · 💎 50 → 저장 → 휴대폰 A 다시 켬 → 받아 옴(apply) → 또 새로 켜짐 → 칩?
            bctx, bp = await device(br, errs, "B", {"width": 820, "height": 1180})
            sb = await login(bp)
            for _ in range(20):
                b = await eval_ok(bp, ST)
                if b["on"] and b["rev"] is not None: break
                await bp.wait_for_timeout(400)
            rb = (db()["db"]["kacct"][uid]["main"])["rev"]
            info.append("④ 패드 로그인(%s) → 패드 rev %s · 서버 rev %s" % (sb or "받아 와서 새로 켜짐", b["rev"], rb))
            if b["rev"] != rb: raise SystemExit("BAD 시험 준비 실패 — 패드가 서버 rev 와 안 맞음 %s · 서버 %s" % (short(b), rb))
            await bp.evaluate("()=>{ Wallet.adjust(50, '패드에서 공부'); }")
            await bp.evaluate(VIS, True)   # 패드를 뒤로 → 앱이 스스로 저장
            m = await wait_rev(rb + 1, uid); ra = m.get("rev")
            info.append("④ 패드 뒤로 → 서버 rev %s · 💎 %s" % (ra, (m.get("sm") or {}).get("g")))
            if ra != rb + 1: raise SystemExit("BAD 시험 준비 실패 — 패드 저장이 서버에 안 감 %s" % m.get("sm"))
            await bctx.close()
            g0 = (await eval_ok(ap, ST))["gems"]
            await ap.reload(); await settle(ap, 800)
            s4 = None
            for _ in range(40):   # 받아 와서(apply) 또 새로 켜질 때까지
                s4 = await eval_ok(ap, ST)
                if s4["rev"] == ra and s4["gems"] >= 50: break
                await ap.wait_for_timeout(400)
            await settle(ap, 1200)
            s4 = await chip_after(ap)
            p4 = await me_path(ap)
            info.append("④ 휴대폰 다시 켬 → 받아 옴 💎 %s → %s · %s · %s" % (g0, s4["gems"], short(s4), p4))
            await ap.screenshot(path=SHOT + "4_apply.png")
            if not (s4["rev"] == ra and s4["gems"] >= 50):
                raise SystemExit("BAD 시험 준비 실패 — 휴대폰이 패드 기록을 못 받음 %s · 서버 rev %s" % (short(s4), ra))
            if s4["on"] and s4["home"] and not (s4["chip"] and s4["chipVis"]):
                bad.append("④ 다른 기기 기록을 받아 와서(apply) 새로 켜진 뒤에도 첫 화면에 칩이 없음 — 💎 %s 받음 · 칩 %s · %s" % (s4["gems"], s4["chip"], p4))
            await br.close(); br = None
    except SystemExit as e:
        bad.append(str(e).replace("BAD ", "", 1))
    finally:
        try:
            if br: await br.close()
        except Exception: pass
        node.terminate()
        try: node.wait(timeout=5)
        except Exception: node.kill()
    for x in info: print("   " + x, flush=True)
    print("errs", real_errs(errs)[:5])
    if bad:
        for b in bad: print("BAD " + b)
        sys.exit(1)
    print("OK 로그인한 채 다시 켜도(새로 고침 · 새 탭 · 받아 와서 새로 켜짐) 첫 화면에 내 이름 칩 · 칩 → 내 계정(로그아웃) 길이 있음")
    sys.exit(0)

if __name__ == "__main__":
    asyncio.run(main())

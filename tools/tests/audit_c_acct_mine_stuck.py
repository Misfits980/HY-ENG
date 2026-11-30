"""(audit 1차 · v742) C. 계정·저장 — 「📦 이 기기에 있던 기록 · 이게 OO 기록이 맞아요?」에서 ✅ 를 누르면 로그인 창이 안 닫혀 게임이 멈춤 · 이름도 계정으로 안 묶임

   무엇을 보나 (진짜 Code.gs + 가짜 시트 + 가짜 Firebase = fake_acct_srv.js · 진짜 서버에는 안 감):
   (나) 새 기기 · 게스트로 💎 를 모은 아이 → 🔑 로그인 → 아이디 자판 → 비밀번호 숫자판 → 「선생님이 확인하고 있어요」
        → 「🙋 그동안 게스트로 놀기」 → 선생님이 승인 → (첫 화면) 「이 기기 기록 맞아요?」 → ✅ 누름
        → 창이 닫히거나 「어서 와!」가 떠야 함 · hyeng_nick = 계정 이름 · hyeng_me.id = 명단 아이(rid)
   (가) 새 기기 · 로그인 → 승인 → 「이 기기 기록 맞아요?」에서 답하지 않고 앱을 닫음(새로 켬) → 같은 질문 → ✅ 누름
        → 창이 닫히거나 「어서 와!」가 떠야 함
   버그가 있으면: ✅ 를 눌러도(두 번 눌러도) #acctUI 가 'mine' 화면 그대로 → 「BAD …」 를 찍고 exit 1
                (나) 에서는 이름이 「플레이어」/빈 칸 · hyeng_me 없음(Kid.me().tmp) 도 함께 찍힘
   고쳐지면: 「OK …」 · exit 0
   준비(계정 만들기 · 선생님 승인)만 가짜 서버에 바로 보내고, 아이 쪽은 다 진짜 누르기(page.click)"""
import asyncio, sys, os, subprocess, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from acct723 import http, db, wire, ui, typeId, pin, PORT, ROSTER
from playwright.async_api import async_playwright

SEED = "()=>{ try{ Wallet.adjust(300, '게스트로 놀기'); }catch(e){} }"   # 게스트로 놀면서 모은 💎 (이 기기 기록이 빈 서버보다 많음)
ST = """()=>{ const u=document.getElementById('acctUI'); const on=!!(u && u.classList.contains('on')); const s=on ? (u.querySelector('.acS.on')||{dataset:{}}).dataset.s : '';
  let me=null; try{ me=JSON.parse(localStorage.getItem('hyeng_me')||'null'); }catch(e){}
  let km=null; try{ const k=Kid.me(); km={id:String(k.id||'').slice(0,3), n:k.n, tmp:!!k.tmp}; }catch(e){ km=String(e); }
  return {on, s, nick:localStorage.getItem('hyeng_nick'), meId:me && me.id, kid:km, sync:!!localStorage.getItem('hyeng_acct_sync'),
          chip:((document.getElementById('acChip')||{}).innerText||'').replace(/\\s+/g,' ')}; }"""

def gs(o):
    st, body = http("POST", "/gs", json.dumps(dict(o, key="HYENG")))   # 게임 공용 KEY (Online.KEY 와 같은 값 · 비밀 아님)
    try: return json.loads(body)
    except Exception: return {"ok": False, "raw": body[:200]}

def approve(acct_id):
    """선생님 「✅ 승인」 (관리 화면 대신 가짜 서버에 바로) — 기다리는 기기 하나"""
    L = gs({"type": "acctList", "tk": "TK"}).get("list") or []
    a = next((x for x in L if x.get("id") == acct_id), None)
    if not a or not a.get("pend"): return False
    r = gs({"type": "acctApprove", "tk": "TK", "uid": a["uid"], "pid": a["pend"][0]["pid"], "yes": 1})
    return bool(r.get("ok"))

async def safe(pg, expr):
    try: return await pg.evaluate(expr)
    except Exception as e:
        if any(k in str(e) for k in ("destroyed", "navigat", "detached")):   # 새로 켜짐 — 다 뜰 때까지
            await settle(pg); return await pg.evaluate(expr)
        raise

async def wait_ui(pg, want, n=40, step=400):
    s = ""
    for _ in range(n):
        try: s = await ui(pg)
        except Exception: s = "?"
        if s in want: return s
        await pg.wait_for_timeout(step)
    return s

async def device(br, errs, tag):
    ctx = await br.new_context(viewport={"width": 390, "height": 844}); pg = await ctx.new_page()
    pg.on("pageerror", lambda e: errs.append(tag + " " + str(e)))
    pg.on("console", lambda m: errs.append(tag + " console " + m.text) if m.type == "error" else None)
    await pg.add_init_script("window.HY_FB_LOCAL=1"); await boot(pg); await wire(pg)
    await pg.evaluate("""(R)=>FB.ready().then(()=>Promise.all([FB.set('/hy/roster', R), FB.set('/hy/acon', {on:1})]))""", ROSTER)
    await pg.evaluate(SEED)
    await pg.reload(); await pg.wait_for_timeout(2400)
    return ctx, pg

async def login_to_wait(pg, acct_id):
    """🔑 로그인 → 아이디 → 비밀번호 → (처음 기기) 선생님 확인 기다림 — 모두 진짜 누르기"""
    if await wait_ui(pg, ("home", "who"), 15) not in ("home", "who"): return "첫 화면 없음 (" + await ui(pg) + ")"
    await pg.click('#acctUI [data-s=home] .acGold'); await pg.wait_for_timeout(400)
    await typeId(pg, acct_id); await pg.click("#acIdNext"); await pg.wait_for_timeout(400)
    await pin(pg, "150309")
    return await wait_ui(pg, ("wait", "mine", "wel"), 25)

async def press_yes(pg, label, bad, info):
    """「✅ 네, 제 기록이에요」 진짜 누름 → 창이 닫히거나 「어서 와」 → (어서 와면 「게임 시작」 누름)"""
    has_back = await pg.evaluate("()=>!!document.querySelector('#acctUI [data-s=mine] [data-go]')")
    info.append("%s mine 화면에 ✕/◀ 단추 %s" % (label, "있음" if has_back else "없음"))
    await pg.click('#acctUI [data-mine=mine]')
    s = await wait_ui(pg, ("", "wel"), 20)
    if s == "wel":
        await pg.click('#acctUI [data-s=wel] [data-go=done]'); await pg.wait_for_timeout(500); s = await ui(pg)
    if s == "mine":   # 한 번 더 눌러 봄 (아이가 또 누르는 것)
        await pg.click('#acctUI [data-mine=mine]'); await pg.wait_for_timeout(2500)
    st = await safe(pg, ST)
    print("   %s ✅ 누른 뒤: %s" % (label, st), flush=True)
    if st["on"] and st["s"] == "mine":
        bad.append("%s ✅ 를 (두 번) 눌러도 로그인 창이 「이 기기 기록 맞아요?」 그대로 — 화면을 덮고 ✕/뒤로 단추도 없어 게임 멈춤" % label)
    elif st["on"]:
        bad.append("%s ✅ 뒤 로그인 창이 안 닫힘 (%s)" % (label, st["s"]))
    return st

async def main():
    bad = []; info = []; errs = []
    node = subprocess.Popen(["node", os.path.join(os.path.dirname(os.path.abspath(__file__)), "fake_acct_srv.js"), str(PORT)], stdout=subprocess.PIPE, text=True)
    assert "READY" in node.stdout.readline()
    br = None
    try:
        r = gs({"type": "acctMake", "tk": "TK", "list": [{"id": "toto", "n": "토토", "t": "t1", "rid": "r1", "bd": "150309"},
                                                         {"id": "kongkong", "n": "콩콩", "t": "t1", "rid": "r3", "bd": "150309"}]})
        assert r.get("ok") and r.get("made") == 2, "계정 만들기 실패 " + str(r)[:200]
        async with async_playwright() as p:
            br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
            # ── (나) 게스트로 놀다가 승인 ──
            ctx, pg = await device(br, errs, "나")
            s = await login_to_wait(pg, "toto")
            if s != "wait":
                bad.append("(나) 새 기기인데 「선생님이 확인하고 있어요」가 안 뜸 (%s) — 시험 준비 실패" % s)
            else:
                await pg.click('#acctUI [data-s=wait] [data-go=guest]'); await pg.wait_for_timeout(500)
                print("   (나) 게스트로 놀기 → 창:", repr(await ui(pg)), flush=True)
                ok_ap = approve("toto"); print("   (나) 선생님 승인:", ok_ap, flush=True)
                s = await wait_ui(pg, ("mine", "wel"), 40, 500)   # 첫 확인 4초 · 그 뒤 5초마다
                q = await pg.evaluate("()=>((document.getElementById('acMineQ')||{}).innerText||'')+' | '+((document.getElementById('acCmp')||{}).innerText||'').replace(/\\s+/g,' ')")
                print("   (나) 승인 뒤 창:", s, q, flush=True)
                if s != "mine":
                    bad.append("(나) 승인 뒤 「이 기기 기록 맞아요?」가 안 뜸 (%s) — 시험 준비 실패" % s)
                else:
                    await pg.screenshot(path=OUT + "audit_c_mine_na_before.png")
                    st = await press_yes(pg, "(나)", bad, info)
                    await pg.screenshot(path=OUT + "audit_c_mine_na_after.png")
                    m = (db()["db"].get("kacct") or {})
                    up = any((v.get("main") or {}).get("sm", {}).get("g") == 300 for v in m.values())
                    info.append("(나) 서버에 이 기기 기록 올라감(💎300): %s" % up)
                    if st["nick"] != "토토" or st["meId"] != "r1":
                        bad.append("(나) 이름이 계정으로 안 묶임 — hyeng_nick=%r · hyeng_me.id=%r · Kid.me()=%s (토토 · r1 이어야 함)" % (st["nick"], st["meId"], st["kid"]))
            await ctx.close()
            # ── (가) 질문에 답하지 않고 앱을 닫았다가 다시 켬 ──
            ctx, pg = await device(br, errs, "가")
            s = await login_to_wait(pg, "kongkong")
            if s == "wait":
                approve("kongkong"); s = await wait_ui(pg, ("mine", "wel"), 40, 500)   # 기다리는 화면 그대로 → 저절로 비밀번호 포털 → 질문
            if s != "mine":
                bad.append("(가) 승인 뒤 「이 기기 기록 맞아요?」가 안 뜸 (%s) — 시험 준비 실패" % s)
            else:
                print("   (가) 질문이 뜸 → 답하지 않고 앱을 닫았다가 다시 켬", flush=True)
                await pg.reload(); await settle(pg, 1500)
                s = await wait_ui(pg, ("mine",), 20)
                print("   (가) 다시 켠 뒤 창:", s, flush=True)
                if s != "mine":
                    info.append("(가) 다시 켜도 질문이 안 뜸 (%s)" % s)
                else:
                    await press_yes(pg, "(가)", bad, info)
                    await pg.screenshot(path=OUT + "audit_c_mine_ga_after.png")
            await ctx.close()
            await br.close(); br = None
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
        for b in bad: print("BAD " + b)
        sys.exit(1)
    print("OK 「이 기기 기록 맞아요?」 ✅ → 창이 닫힘 · 이름이 계정(토토 · r1)으로 묶임 — (나) 게스트로 놀다 승인 · (가) 답 안 하고 다시 켬 둘 다")
    sys.exit(0)

if __name__ == "__main__":
    asyncio.run(main())

"""(v754 P2 2-2 D) 🔐 nick_player_run — 처음 로그인(새로 안 켜짐) 바로 뒤 달리기 이름이 「PLAYER」 (1차 점검 §8 C)

   무엇을 보나 (진짜 Code.gs + 가짜 시트 + 가짜 Firebase = fake_acct_srv.js · /hy/… 는 HY_FB_LOCAL · 진짜 서버에는 안 감):
   이름 없는 빈 새 기기 · 🔑 로그인(아이디 자판 · 생일 숫자판 진짜 누르기) → 「어서 와, 토토!」 → 「게임 시작」(진짜 누르기)
   → 그때 이름 칸 #nick(달리기가 시작할 때 G.nick 으로 읽는 칸)과 ⚙ 설정 이름 카드가 「토토」인지
   버그가 있으면: 「BAD 로그인 바로 뒤 #nick = '' → 달리기 이름 PLAYER …」 · exit 1 / 고쳐지면 「OK …」 · exit 0
   쓰는 법: cd tools/tests && timeout 600 python3 audit_d_nick_after_login.py"""
import asyncio, sys, os, subprocess, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from acct723 import http, db, ui, typeId, pin, PORT, ROSTER, FBH
from audit_c_kicked_dev_stuck import gs, device, wait_ui, safe, PW
from playwright.async_api import async_playwright

async def main():
    bad = []; errs = []; prep = []
    node = subprocess.Popen(["node", os.path.join(os.path.dirname(os.path.abspath(__file__)), "fake_acct_srv.js"), str(PORT)], stdout=subprocess.PIPE, text=True)
    assert "READY" in node.stdout.readline()
    br = None
    try:
        r = gs({"type": "acctMake", "tk": "TK", "list": [{"id": "toto", "n": "토토", "t": "t1", "rid": "r1", "bd": PW}]})
        assert r.get("ok") and r.get("made") == 1, "계정 만들기 실패 " + str(r)[:200]
        assert gs({"type": "acctOpen", "tk": "TK", "days": 3}).get("ok"), "승인 없이 기간 실패"
        async with async_playwright() as p:
            br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})
            ctx, pg = await device(br, errs, "A", [])
            s = await wait_ui(pg, ("home", "who"), 15)
            if s != "home": prep.append("첫 화면 로그인이 안 뜸 (%s)" % s); raise SystemExit
            n0 = await pg.evaluate("()=>document.getElementById('nick').value")
            await pg.click('#acctUI [data-s=home] .acGold'); await pg.wait_for_timeout(400)
            await typeId(pg, "toto"); await pg.click("#acIdNext"); await pg.wait_for_timeout(400); await pin(pg, PW)
            s = await wait_ui(pg, ("wel", "mine", "wait"), 30)
            if s != "wel": prep.append("로그인 뒤 「어서 와」가 안 뜸 (%s)" % s); raise SystemExit
            await pg.click('#acctUI [data-s=wel] [data-go=done]'); await pg.wait_for_timeout(600)
            st = await safe(pg, """()=>({nick:document.getElementById('nick').value, ls:localStorage.getItem('hyeng_nick'),
                run:((document.getElementById('nick').value||'PLAYER').trim().slice(0,10).toUpperCase()||'PLAYER'), on:Acct.on()})""")
            print("   로그인 전 #nick %r → 로그인 뒤 %s" % (n0, st), flush=True)
            if not st["on"] or st["ls"] != "토토": prep.append("로그인이 덜 됨 %s" % st); raise SystemExit
            if st["nick"] != "토토":
                bad.append("로그인 바로 뒤 #nick = %r (저장 이름은 %r) → 달리기를 하면 이름이 %r 로 시트·결과 랭킹에 감 (다시 켜야 풀림)" % (st["nick"], st["ls"], st["run"]))
            await ctx.close()
    except SystemExit:
        pass
    finally:
        try:
            if br: await br.close()
        except Exception: pass
        node.terminate()
        try: node.wait(timeout=5)
        except Exception: node.kill()
    print("errs", real_errs(errs)[:5])
    if prep: print("FAIL 준비 — " + " · ".join(prep)); sys.exit(2)
    if bad:
        for b in bad: print("BAD " + b)
        sys.exit(1)
    print("OK 로그인 바로 뒤에도 달리기 이름 칸이 계정 이름(토토)"); sys.exit(0)

if __name__ == "__main__":
    asyncio.run(main())

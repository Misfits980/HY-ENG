"""(v754 P2 2-2 D) 🔐 priv_login_loop — 저장이 막힌 브라우저(사생활 보호 모드 · 저장 꽉 참)에서 로그인하면 말없이 첫 화면으로 돌아오는지 (1차 점검 §8 C)

   무엇을 보나 (진짜 Code.gs + 가짜 시트 + 가짜 Firebase = fake_acct_srv.js · /hy/… 는 HY_FB_LOCAL · 진짜 서버에는 안 감):
   새 기기 · 🔑 로그인 → 아이디 자판(진짜 누르기) → 비밀번호 숫자판을 누르기 직전에 이 브라우저 저장(localStorage.setItem)이 막힘(준비 — 사생활 보호 모드 흉내)
   → 생일 누르고 「들어가기 ▶」(진짜 누르기) → 서버는 출입증을 줌 → 이 기기는 그걸 저장 못 함
   그때 아이 화면에 「이 브라우저는 저장이 안 돼요」 같은 말이 있는지 (말없이 첫 화면/어서 와로 가지 않는지)
   버그가 있으면: 「BAD 저장이 막힌 기기에서 로그인 → 아무 말 없이 …」 · exit 1 / 고쳐지면 「OK …」 · exit 0
   (서버 쪽 「같은 기기가 켤 때마다 새 기기로 등록 → 6대 넘으면 진짜 기기가 밀려남」은 판정하지 않고 /kdev 대수만 찍음)
   쓰는 법: cd tools/tests && timeout 600 python3 audit_d_priv_login.py"""
import asyncio, sys, os, subprocess, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from acct723 import http, db, ui, typeId, pin, PORT, ROSTER, FBH
from audit_c_kicked_dev_stuck import gs, device, wait_ui, safe, PW
from playwright.async_api import async_playwright

BLOCK = """()=>{ const f=function(){ const e=new Error('QuotaExceededError'); e.name='QuotaExceededError'; throw e; }; Storage.prototype.setItem=f; window.__blocked=1; }"""
TXT = """()=>{ const u=document.getElementById('acctUI'); const s=u && u.querySelector('.acS.on'); return {
  scr:s ? s.dataset.s : '', msg:((s && s.querySelector('.acMsg'))||{}).innerText||'', toast:((document.getElementById('hyToast')||{}).innerText||''),
  on:(()=>{ try{ return Acct.on(); }catch(e){ return null; } })(), get:(()=>{ try{ return !!Acct.get(); }catch(e){ return null; } })() }; }"""

async def main():
    bad = []; errs = []; prep = []; info = []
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
            await pg.click('#acctUI [data-s=home] .acGold'); await pg.wait_for_timeout(400)
            await typeId(pg, "toto"); await pg.click("#acIdNext"); await pg.wait_for_timeout(400)
            await pg.evaluate(BLOCK)
            await pin(pg, PW)
            seen = []
            for _ in range(20):
                t = await safe(pg, TXT); seen.append(t)
                if t["scr"] not in ("pw",) or ("확인하는 중" not in t["msg"]): 
                    if len(seen) > 3: break
                await pg.wait_for_timeout(400)
            await pg.wait_for_timeout(1500)
            t = await safe(pg, TXT)
            uid = None
            try: uid = [k for k in (db()["db"].get("kdev") or {}).keys()][0]
            except Exception: pass
            nd = len(((db()["db"].get("kdev") or {}).get(uid) or {})) if uid else 0
            print("   저장 막힘 뒤 화면:", t, "· /kdev 기기 수", nd, flush=True)
            info.append("서버 /kdev 에 등록된 이 아이 기기 %d대 (켤 때마다 새 기기 코드면 늘어남 · 판정 안 함)" % nd)
            words = t["msg"] + " " + t["toast"]
            told = ("저장" in words) and ("브라우저" in words or "기기" in words)
            if not told:
                bad.append("저장이 막힌 기기에서 로그인 → 서버는 출입증을 줬는데 이 기기는 저장 못 함 · 아무 말 없음 (화면 %r · 글 %r · 알림 %r · 로그인 %s) — 아이는 다시 하고 또 하다 기기 6대가 차서 진짜 기기가 밀려남"
                           % (t["scr"], t["msg"][:60], t["toast"][:60], t["on"]))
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
    for x in info: print("   " + x)
    print("errs", real_errs(errs)[:5])
    if prep: print("FAIL 준비 — " + " · ".join(prep)); sys.exit(2)
    if bad:
        for b in bad: print("BAD " + b)
        sys.exit(1)
    print("OK 저장이 막힌 기기에서 로그인하면 「이 브라우저는 저장이 안 돼요」를 알려 줌"); sys.exit(0)

if __name__ == "__main__":
    asyncio.run(main())

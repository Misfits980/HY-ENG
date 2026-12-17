"""(v754 P2 2-2 D) 🔐 kicked_public_up — 선생님이 기기를 빼면(👋 기기 내보내기) 그 아이 기록이 누구나 읽는 공개 ☁️ /hy/acct 로 올라가는지 (1차 점검 §8 C 「2차 D 에서 먼저 볼 것」)

   무엇을 보나 (진짜 Code.gs + 가짜 시트 + 가짜 Firebase = fake_acct_srv.js · /hy/… 는 HY_FB_LOCAL(이 브라우저 안 가짜) · 진짜 서버에는 안 감):
   새 기기 · 🔑 로그인(진짜 누르기) → 💎 조금 모음 → 선생님이 그 기기를 내보냄(acctDev) → 앱을 다시 켬 → 서버가 401 → 이 기기 로그인이 풀림(kicked)
   → ☁️ 예전 백업 저장(Cloud.save — 3분마다 도는 것을 한 번 부름 · 준비) → /hy/acct 아래에 이 아이 기록 묶음이 생겼는지
   버그가 있으면: 「BAD 내보낸 기기의 기록(💎·이름 …)이 공개 ☁️ /hy/acct/<…> 로 올라감」 · exit 1
   고쳐지면: 「OK …」 · exit 0 · 준비가 안 되면 「FAIL 준비 …」 · exit 2
   쓰는 법: cd tools/tests && timeout 600 python3 audit_d_kicked_public_up.py"""
import asyncio, sys, os, subprocess, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from acct723 import http, db, ui, typeId, pin, PORT, ROSTER, FBH
from audit_c_kicked_dev_stuck import gs, device, wait_ui, safe, ST, PW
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
            calls = []
            ctx, pg = await device(br, errs, "A", calls)
            s = await wait_ui(pg, ("home", "who"), 15)
            if s != "home": prep.append("첫 화면 로그인이 안 뜸 (%s)" % s); raise SystemExit
            await pg.click('#acctUI [data-s=home] .acGold'); await pg.wait_for_timeout(400)
            await typeId(pg, "toto"); await pg.click("#acIdNext"); await pg.wait_for_timeout(400); await pin(pg, PW)
            s = await wait_ui(pg, ("wel", "mine", "wait"), 30)
            if s != "wel": prep.append("로그인 뒤 「어서 와」가 안 뜸 (%s)" % s); raise SystemExit
            await pg.click('#acctUI [data-s=wel] [data-go=done]'); await pg.wait_for_timeout(500)
            await pg.evaluate("()=>Wallet.adjust(120, '공부')")
            a = await pg.evaluate("()=>{ const a=Acct.get(); return {uid:a.uid, dk:a.dk}; }")
            r = gs({"type": "acctDev", "tk": "TK", "uid": a["uid"], "dk": a["dk"]})
            if not r.get("ok"): prep.append("선생님 기기 내보내기 실패 %s" % r.get("err")); raise SystemExit
            await pg.reload(); await settle(pg, 2500)
            st = None
            for _ in range(30):
                st = await safe(pg, ST)
                if not st["on"]: break
                try: await pg.evaluate("()=>Acct.save && Acct.save()")   # 저장 시도(켤 때·1분마다 도는 것) → 401 → 출입증 확인 → 내보내짐
                except Exception: pass
                await pg.wait_for_timeout(700)
            print("   내보낸 뒤:", st, flush=True)
            if st["on"]: prep.append("내보낸 기기가 로그인 그대로 (audit_c_kicked_dev_stuck 몫)"); raise SystemExit
            await safe(pg, "()=>FB.ready().then(()=>FB.set('/hy/acct', null))")   # 앞에서 쓰인 것 비우고 지금부터만 봄
            who = await safe(pg, "()=>{ const w=Cloud.who(); return w ? String(w.id||'') : null; }")
            await safe(pg, "()=>Cloud.save(true)")
            await pg.wait_for_timeout(800)
            up = await safe(pg, "()=>FB.get('/hy/acct').then(v=>{ const o={}; Object.keys(v||{}).forEach(k=>{ const x=v[k]||{}; let d=''; try{ d=String(x.d||''); }catch(e){} o[k]={n:x.n||'', len:d.length, gems:/hyeng_wallet_v1/.test(d)}; }); return o; })")
            print("   Cloud.who() =", who, "· /hy/acct 에 올라간 것:", up, flush=True)
            if up: bad.append("내보낸 기기의 기록이 공개 ☁️ /hy/acct/%s 로 올라감 %s — 선생님이 뺀 아이 기록(지갑 💎 포함)을 누구나 읽을 수 있음" % (",".join(up.keys()), up))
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
    if prep:
        print("FAIL 준비 — " + " · ".join(prep)); sys.exit(2)
    if bad:
        for b in bad: print("BAD " + b)
        sys.exit(1)
    print("OK 선생님이 뺀 기기는 공개 ☁️ /hy/acct 로 기록을 올리지 않음"); sys.exit(0)

if __name__ == "__main__":
    asyncio.run(main())

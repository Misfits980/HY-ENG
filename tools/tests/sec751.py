"""(v751 · 서버 v33) 🔐 아는 기기 = 기기 코드 + 기기 비밀값(ds)
   ① 승인받은 기기에서 로그아웃 → 다시 로그인 = 승인 없이 바로 (이 기기가 아이디별 비밀값을 기억 · hyeng_acct_list)
   ② 기억한 비밀값이 없는 옛 목록(v750 까지 로그아웃한 기기) = 승인 기다림 (한 번)
   ③ 다른 기기에 기기 코드만 심음 = 승인 기다림 (audit_c_known_dev_no_secret 와 같은 것 · 짧게)
   ④ 비밀값은 계정 묶음(서버 /kacct)에 안 실림
   진짜 Code.gs + 가짜 시트 + 가짜 Firebase(fake_acct_srv.js) · 바깥 요청 없음."""
import asyncio, sys, os, subprocess, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import audit_c_known_dev_no_secret as K
from harness import real_errs
from playwright.async_api import async_playwright

async def main():
    errs = []; bad = []
    def ok(c, m):
        print(("OK  " if c else "BAD ") + m, flush=True)
        if not c: bad.append(m)
    node = subprocess.Popen(["node", os.path.join(K.HERE, "fake_acct_srv.js"), str(K.PORT)], stdout=subprocess.PIPE, text=True)
    if "READY" not in node.stdout.readline():
        print("시험 준비 실패: 가짜 서버가 안 뜸"); node.kill(); sys.exit(2)
    try:
        mk = K.T("acctMake", list=[{"rid": "r1", "n": "토토", "t": "돌고래반", "id": "toto", "bd": K.BD}])
        uid = next((x["uid"] for x in mk.get("res", []) if x.get("id") == "toto"), "")
        if not uid: print("시험 실수: 계정 없음", mk); sys.exit(2)
        K.T("acctOn", on=1)
        async def approve(pg):
            for _ in range(30):
                pend = [pp for r in K.T("acctList")["list"] if r["uid"] == uid for pp in r.get("pend", [])]
                if pend: K.T("acctApprove", uid=uid, pid=pend[0]["pid"], yes=True); return True
                await pg.wait_for_timeout(300)
            return False
        async with async_playwright() as p:
            br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})
            try:
                actx, ap = await K.device(br, errs, "A")
                await K.login_click(ap, "toto")
                ok(await approve(ap), "준비: 처음 기기 → 승인 기다림 → 선생님 승인")
                for _ in range(30):
                    if await K.safe(ap, "()=>!!(window.Acct && Acct.on())"): break
                    await ap.wait_for_timeout(500)
                if await K.ui(ap) == "mine":
                    await ap.click("#acctUI [data-mine=mine]"); await ap.wait_for_timeout(1500)
                ok(await K.safe(ap, "()=>!!Acct.on()"), "준비: A 로그인됨")
                L = await K.safe(ap, "()=>JSON.parse(localStorage.getItem('hyeng_acct_list')||'[]')", [])
                a = await K.safe(ap, "()=>Acct.get()", {})
                ok(L and L[0].get("ds") == a.get("ds") and L[0].get("dk") == a.get("dk"), "이 기기 목록에 아이디별 비밀값(ds)·기기 코드 기억")
                # ④ 계정 묶음에 안 실림
                r4 = await K.safe(ap, "()=>{ const t=JSON.stringify(HYSYNC.pack()); return [t.length>50, t.indexOf(Acct.get().ds)<0, t.indexOf('hyeng_acct_list')<0]; }", [])
                ok(r4 == [True, True, True], "④ 비밀값·기억 목록은 계정 묶음(서버 /kacct 에 올리는 것)에 안 실림 %s" % r4)
                # ① 로그아웃 → 다시 로그인 = 바로
                await ap.evaluate("()=>Acct.logout()"); await ap.wait_for_timeout(2500); await K.settle(ap, 1200) if hasattr(K, "settle") else None
                ok(not await K.safe(ap, "()=>Acct.on()", True), "① 로그아웃됨")
                r = await K.safe(ap, "()=>Acct.login('toto', '%s').then(r=>({ok:r.ok, tok:!!r.tok, wait:!!r.wait}))" % K.BD, {})
                ok(r.get("tok") and not r.get("wait"), "① 이 기기에서 로그아웃 → 다시 로그인 = 승인 없이 바로 %s" % r)
                L2 = await K.safe(ap, "()=>JSON.parse(localStorage.getItem('hyeng_acct_list')||'[]')", [])
                a2 = await K.safe(ap, "()=>Acct.get()", {})
                ok(L2 and a2 and L2[0].get("ds") == a2.get("ds") and a2.get("ds") != a.get("ds"), "① 새로 받은 비밀값으로 바뀜 (옛 값은 끝)")
                # ② 비밀값 없는 옛 목록 = 승인 기다림
                await ap.evaluate("()=>Acct.logout()"); await ap.wait_for_timeout(2500)
                await ap.evaluate("()=>{ const L=JSON.parse(localStorage.getItem('hyeng_acct_list')||'[]'); L.forEach(x=>{ delete x.ds; delete x.dk; }); localStorage.setItem('hyeng_acct_list', JSON.stringify(L)); }")
                r = await K.safe(ap, "()=>Acct.login('toto', '%s').then(r=>({tok:!!r.tok, wait:!!r.wait}))" % K.BD, {})
                ok(r.get("wait") and not r.get("tok"), "② 비밀값을 기억 못 한 옛 기기 = 승인 기다림 (한 번) %s" % r)
                # ③ 다른 기기에 기기 코드만
                bctx, bp = await K.device(br, errs, "B")
                await bp.evaluate("(d)=>{ localStorage.setItem('hyeng_dev', d); localStorage.setItem('hyeng_acct_list', JSON.stringify([{id:'toto', n:'토토', c:'hero', at:Date.now(), dk:d, ds:'0'.repeat(32)}])); }", a.get("dk"))
                r = await K.safe(bp, "()=>Acct.login('toto', '%s').then(r=>({tok:!!r.tok, wait:!!r.wait}))" % K.BD, {})
                ok(r.get("wait") and not r.get("tok"), "③ 기기 코드만 같은(비밀값 틀림) 다른 기기 = 승인 기다림 %s" % r)
            finally:
                await br.close()
    finally:
        node.terminate()
        try: node.wait(timeout=5)
        except Exception: node.kill()
    re_ = real_errs(errs)
    ok(not re_, "JS 오류 없음 %s" % re_[:2])
    print("ALL OK" if not bad else "FAIL %d" % len(bad), flush=True)
    sys.exit(1 if bad else 0)

if __name__ == "__main__":
    asyncio.run(main())

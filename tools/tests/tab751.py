"""(v751) 🗂 같은 기기에서 게임 탭 두 개 — 마지막으로 연·만진 탭만 기록을 씀 (guard.js HY_TAB · 1차 점검 audit_c_two_tab_stale)
   ① 로그인한 아이 기기: 탭 B 를 열면 탭 A 는 「다른 탭에서 게임이 켜져 있어요」 덮개 + 쉬기
   ② 쉬는 탭 A 의 기록 칸 쓰기(💎 지갑 · 공부 기록 · 계정 맞춤 표시)는 막힘 · 기기 칸(효과음 등)은 됨 · 서버 저장(Acct.save)도 안 함
   ③ 탭 B 에서 번 💎 는 그대로 남음
   ④ 탭 A 덮개를 누르면 새로 켜져 지금 기록(B 가 번 것까지)으로 이어 함 → 이번엔 탭 B 가 쉼
   ⑤ 로그인 안 한 기기(선생님·TV 처럼 탭 여러 개를 같이 쓰는 곳)는 덮개 없음
   바깥 요청 없음 (harness route 가 막음)."""
import asyncio, sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from playwright.async_api import async_playwright

ACCT = {"uid": "k_test0001", "ds": "d" * 32, "tok": "t.t.t", "exp": 9e15, "dk": "devtest0001", "id": "toto", "n": "토토", "t": "돌고래반", "rid": "r1"}
W = "()=>{ try{ return JSON.parse(localStorage.getItem('hyeng_wallet_v1')||'{}').gems|0; }catch(e){ return -1; } }"

async def main():
    bad = []; errs = []
    def ok(c, m):
        print(("OK  " if c else "BAD ") + m, flush=True)
        if not c: bad.append(m)
    async with async_playwright() as p:
        br = await p.chromium.launch()
        try:
            ctx = await br.new_context(viewport={"width": 820, "height": 1180}, service_workers="block", has_touch=True)
            async def tab(tag):
                pg = await ctx.new_page(); pg.on("pageerror", lambda e: errs.append(tag + " " + str(e)[:200]))
                await pg.add_init_script("window.HY_TAB_LOCK=1"); await boot(pg); return pg
            A = await tab("A")
            await A.evaluate("(a)=>{ localStorage.setItem('hyeng_acct', JSON.stringify(a)); localStorage.setItem('hyeng_wallet_v1', JSON.stringify({gems:100, pts:0, owned:[], wear:{}, paid:{}, earned:100})); }", ACCT)
            await A.reload(); await settle(A, 1200)
            ok(await A.evaluate("()=>!!window.HY_TAB && !HY_TAB.off()") and await A.evaluate(W) == 100, "준비: 탭 A 로그인한 아이 기기 · 💎100 · 쉬지 않음")
            # ① 탭 B 를 엶
            B = await tab("B"); await settle(B, 1200)
            await A.wait_for_timeout(600)
            st = await A.evaluate("()=>[HY_TAB.off(), !!document.getElementById('hyTab'), (document.getElementById('hyTab')||{}).innerText||'']")
            ok(st[0] and st[1] and "다른 탭" in st[2], "① 탭 B 를 열면 탭 A = 「다른 탭에서 게임이 켜져 있어요」 덮개 %s" % st[:2])
            ok(not await B.evaluate("()=>HY_TAB.off()") and not await B.evaluate("()=>!!document.getElementById('hyTab')"), "① 탭 B 는 그대로")
            await A.screenshot(path=OUT + "tab751_A_sleep.png")
            # ② 쉬는 탭 A 의 쓰기
            r = await A.evaluate("""()=>{ const s0=localStorage.getItem('hyeng_study_v1'); try{ Wallet.adjust(50, '시험'); }catch(e){} localStorage.setItem('hyeng_study_v1', '{"lv":{"x":3}}'); localStorage.setItem('hyeng_acct_sync', '{"uid":"zz"}');
                localStorage.setItem('hyeng_sound_v1', '{"t":1}'); localStorage.removeItem('hyeng_wallet_v1');
                return [JSON.parse(localStorage.getItem('hyeng_wallet_v1')||'{}').gems|0, localStorage.getItem('hyeng_study_v1')===s0, localStorage.getItem('hyeng_acct_sync')!=='{"uid":"zz"}', localStorage.getItem('hyeng_sound_v1')==='{"t":1}', HY_TAB.blocked()>=4]; }""")
            ok(r == [100, True, True, True, True], "② 쉬는 탭: 💎 지갑·공부 기록·계정 맞춤 표시 쓰기·지우기 막힘 · 기기 칸(효과음)은 됨 %s" % r)
            r = await A.evaluate("()=>Promise.race([Acct.save(true).then(v=>'save:'+v), new Promise(z=>setTimeout(()=>z('slow'), 3000))])")
            ok(r == "save:false", "② 쉬는 탭은 서버에 저장 안 함 (%s)" % r)
            # ③ 탭 B 에서 💎
            await B.evaluate("()=>{ Wallet.adjust(30, '시험'); }")
            ok(await B.evaluate(W) == 130 and await A.evaluate(W) == 130, "③ 탭 B 에서 번 💎30 → 기기 지갑 130 (A 가 덮지 않음)")
            # ④ 탭 A 덮개 누르기 → 새로 켜짐
            await A.bring_to_front()
            box = await A.locator("#hyTab button").bounding_box()
            async with A.expect_navigation(timeout=60000):
                await A.mouse.click(box["x"] + box["width"] / 2, box["y"] + box["height"] / 2)
            await settle(A, 1500)
            r = await A.evaluate("()=>[HY_TAB.off(), !!document.getElementById('hyTab'), Wallet.gems()]")
            ok(r == [False, False, 130], "④ 덮개를 누르면 탭 A 가 새로 켜져 지금 기록으로 (💎130) %s" % r)
            await B.wait_for_timeout(800)
            ok(await B.evaluate("()=>HY_TAB.off() && !!document.getElementById('hyTab')"), "④ 이번엔 탭 B 가 쉼")
            await A.evaluate("()=>Wallet.adjust(5, '시험')")
            ok(await A.evaluate(W) == 135, "④ 탭 A 에서 다시 💎 저장됨 (135)")
            # ⑤ 로그인 안 한 기기 = 덮개 없음
            ctx2 = await br.new_context(viewport={"width": 820, "height": 1180}, service_workers="block")
            C = await ctx2.new_page(); await C.add_init_script("window.HY_TAB_LOCK=1"); await boot(C)
            D = await ctx2.new_page(); await D.add_init_script("window.HY_TAB_LOCK=1"); await boot(D)
            await C.wait_for_timeout(800)
            ok(not await C.evaluate("()=>HY_TAB.off()") and not await D.evaluate("()=>HY_TAB.off()"), "⑤ 로그인 안 한 기기(선생님·TV)는 탭 여러 개 그대로")
        finally:
            await br.close()
    re_ = real_errs(errs)
    ok(not re_, "JS 오류 없음 %s" % re_[:3])
    print("ALL OK" if not bad else "FAIL %d" % len(bad), flush=True)
    sys.exit(1 if bad else 0)

if __name__ == "__main__":
    asyncio.run(main())

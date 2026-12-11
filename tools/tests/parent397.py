"""(v397) 💬 학부모 문자 — (v753 P1-F) 사용자: 「그냥 그 기능 없애도 되고 아이디 바뀌었다 · 채팅 기록 뽑을 때 외엔 없어」 → 기능을 없앰.
   이 시험은 이제 「없어졌는지」만 본다: Admin._pMsg 없음 · 관리 화면 코드에 학부모 문자 만들기(pMsg · pmOf · copyAllTxt · kdCopy · v2Pm · v2Hw · v2Wk) 없음.
   남는 것(계정 카드 「🖨 부모님께 로그인 쪽지」 · 채팅 기록 보관)은 adm753 part_F 가 봄. 서버 Code.gs 의 pMsg 만들기는 P7(v34)에서 뺄 수 있음."""
import asyncio, sys, os, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from playwright.async_api import async_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
async def main():
    bad=[]; errs=[]
    def ok(c,m):
        print(("OK  " if c else "BAD ")+m)
        if not c: bad.append(m)
    src=open(os.path.join(ROOT, "js", "admin.js"), encoding="utf-8").read()
    hit=re.findall(r"function pMsg|function pmOf|copyAllTxt|kdCopy|data-ad=\"v2Pm\"|data-ad=\"v2Hw\"|data-ad=\"v2Wk\"|_pMsg", src)
    ok(not hit, "관리 화면 코드에 학부모 문자 만들기 없음 %s" % hit[:4])
    async with async_playwright() as p:
        br=await p.chromium.launch(); ctx=await br.new_context(viewport={"width":390,"height":844}, service_workers="block"); await ctx.add_init_script("window.HY_FB_LOCAL=true;")
        pg=await ctx.new_page(); pg.on("pageerror", lambda e: errs.append(str(e))); await boot(pg)
        await pg.evaluate("()=>{ sessionStorage.setItem('hyeng_admin_ok', String(Date.now())); sessionStorage.setItem('hyeng_admin_tk', 'testkey'); }")
        await pg.reload(); await pg.wait_for_timeout(1500)
        await pg.evaluate("()=>{ document.querySelectorAll('.sheet.on').forEach(s=>s.classList.remove('on')); Admin.open(); }"); await pg.wait_for_timeout(1500)
        r=await pg.evaluate("()=>[Admin.isOn(), typeof Admin._pMsg]")
        ok(r[0] and r[1] == "undefined", "관리 화면이 열림 · Admin._pMsg 없음 %s" % r)
        er=real_errs(errs); ok(not er, "오류 없음 "+str(er[:2]))
        await br.close()
    print("결과:", "통과" if not bad else "실패 "+str(bad))
    sys.exit(1 if bad else 0)
asyncio.run(main())

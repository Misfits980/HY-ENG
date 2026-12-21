"""(v756) 🎨 그림 맞히기 혼자 — 사용자 12-21 「혼자 그리기 할 때 창이 겹쳐서 안 나가진다」
   ① 그려 보기: 진짜로 선을 긋고 「✔ 다 그렸어요」 터치 → 결과 창만 (도구판 숨김 · 겹침 없음) · 또 눌러도 그림첩에 한 장만
   ② 그림첩(휴대폰 390 · 12장): 위에 늘 「◀ 메뉴」 (그림을 내려 보지 않아도) · 왼쪽 위 자리를 누르면 메뉴로 · 반투명이 아니라 「✕ 나가기」 유령이 안 비침
   ③ 메뉴 → 「섬으로」 로 오락실에서 나감 · 오류 0"""
import asyncio, sys, os
os.environ["HY_REAL3D"]="1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from draw635 import boot, menu
from playwright.async_api import async_playwright
async def main():
    bad=[]
    def ok(c,m):
        print(("OK  " if c else "BAD ")+m, flush=True)
        if not c: bad.append(m)
    async with async_playwright() as p:
        br=await p.chromium.launch(args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        ctx, pg, errs = await boot(br, "포포", "DW756", vp={"width":390,"height":844}, isle=False)
        await menu(pg); await pg.wait_for_timeout(400)
        XY="(s)=>{ const b=document.querySelector(s); if(!b) return null; const q=b.getBoundingClientRect(); const t=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2); return [q.left+q.width/2, q.top+q.height/2, !!t && (t===b||b.contains(t))]; }"
        async def tap(sel):
            r=await pg.evaluate(XY, sel)
            if r and r[2]: await pg.touchscreen.tap(r[0], r[1]); await pg.wait_for_timeout(600)
            return r
        r=await tap("#mgUI [data-k=sketch], #mgUI [data-m=sketch]"); ok(r and r[2], f"메뉴 「그려 보기」 터치 {r}")
        r=await tap('#mgUI .dwOv.on [data-p="0"]'); ok(r and r[2], f"단어 고르기 터치 {r}")
        n0=await pg.evaluate("()=>(JSON.parse(localStorage.getItem('hyeng_proto_dwg')||'[]')).length")
        bd=await pg.evaluate("()=>{ const q=document.querySelector('#mgUI .dwBd').getBoundingClientRect(); return [q.left,q.top,q.width,q.height]; }")
        for k in range(2):
            x0=bd[0]+bd[2]*(0.3+0.3*k); y0=bd[1]+bd[3]*0.35
            await pg.mouse.move(x0, y0); await pg.mouse.down()
            for j in range(12): await pg.mouse.move(x0+j*5, y0+j*8)
            await pg.mouse.up()
        r=await tap("#mgUI [data-t=done]"); ok(r and r[2], f"「✔ 다 그렸어요」 터치 {r}")
        st=await pg.evaluate("()=>{ const tl=document.querySelector('#mgUI .dwTl'), ov=document.querySelector('#mgUI .dwOv'); const vis=e=>!!e && getComputedStyle(e).display!=='none' && e.getBoundingClientRect().height>0; return {ov:ov.classList.contains('on'), tools:vis(tl), done:!!document.querySelector('#mgUI [data-t=done]') && vis(document.querySelector('#mgUI [data-t=done]'))}; }")
        ok(st["ov"] and not st["tools"] and not st["done"], f"① 결과 창만 보임 · 도구판·「다 그렸어요」 숨김 {st}")
        await pg.evaluate("()=>{ MG.run.sketchDone && MG.run.sketchDone(); }"); await pg.wait_for_timeout(300)
        n1=await pg.evaluate("()=>(JSON.parse(localStorage.getItem('hyeng_proto_dwg')||'[]')).length")
        ok(n1==n0+1, f"① 또 눌러도 그림첩에 한 장만 ({n0} → {n1})")
        r=await tap("#mgUI .dwOv.on [data-a=menu]"); ok(r and r[2], f"결과 창 「☰ 메뉴」 터치 {r}")
        # ② 그림첩 12장
        await pg.evaluate("()=>{ const L=JSON.parse(localStorage.getItem('hyeng_proto_dwg')||'[]'); while(L.length<12) L.push(L[0]); localStorage.setItem('hyeng_proto_dwg', JSON.stringify(L.slice(0,12))); MG.run.menuShow(); }"); await pg.wait_for_timeout(400)
        r=await tap("#mgUI [data-k=gal], #mgUI [data-m=gal]"); ok(r and r[2], f"메뉴 「그림첩」 터치 {r}")
        g=await pg.evaluate("""()=>{ const G=document.querySelector('#mgUI .dwGal'), b=G.querySelector('.gh button'), q=b.getBoundingClientRect(), x=document.querySelector('#mgUI .mgX').getBoundingClientRect();
            const t=document.elementFromPoint(x.left+x.width/2, x.top+x.height/2); const last=[...G.querySelectorAll('button')].pop().getBoundingClientRect();
            return {on:G.classList.contains('on'), top:Math.round(q.top), bottom:Math.round(q.bottom), H:innerHeight, corner: t===b||b.contains(t), bg:getComputedStyle(G).backgroundColor, lastBtn:Math.round(last.top)}; }""")
        ok(g["on"] and g["bottom"]<120 and g["corner"], f"② 그림첩 위에 늘 「◀ 메뉴」 · 왼쪽 위(예전 ✕ 나가기 자리)를 누르면 이 단추 {g}")
        ok("0.97" not in g["bg"] and g["lastBtn"]>g["H"], f"② 불투명 바탕 (유령 「✕ 나가기」 없음) · 아래 「☰ 메뉴」는 화면 밖이어도 위 단추로 나감 {g['bg']} · {g['lastBtn']}")
        r=await tap("#mgUI .dwGal .gh button"); md=await pg.evaluate("()=>[MG.run.mode, document.querySelector('#mgUI .dwGal').classList.contains('on'), !!document.querySelector('#mgUI .puM')]")
        ok(r and r[2] and not md[1] and md[2], f"② 「◀ 메뉴」 터치 → 메뉴로 {md}")
        # ③ 메뉴 「섬으로」
        r=await pg.evaluate("()=>{ const b=[...document.querySelectorAll('#mgUI .puM button')].find(b=>/섬으로/.test(b.innerText)); if(!b) return null; const q=b.getBoundingClientRect(); const t=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2); return [q.left+q.width/2, q.top+q.height/2, !!t && (t===b||b.contains(t))]; }")
        if r and r[2]: await pg.touchscreen.tap(r[0], r[1])
        for _ in range(40):
            if not await pg.evaluate("()=>MG.on"): break
            await pg.wait_for_timeout(200)
        ok(r and r[2] and not await pg.evaluate("()=>MG.on"), f"③ 메뉴 「섬으로」 터치 → 오락실에서 나감 {r}")
        ok(not real_errs(errs), f"오류 0 {real_errs(errs)[:3]}")
        await ctx.close(); await br.close()
    print("BAD:", len(bad)); sys.exit(1 if bad else 0)
if __name__=="__main__": asyncio.run(main())

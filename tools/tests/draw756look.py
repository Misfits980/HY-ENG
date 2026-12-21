"""(v756 조사 · 시험 아님) 🎨 그림 맞히기 — 혼자(그려 보기 · 혼자 연습)에서 창이 겹쳐 못 나가는지
   패드 820×1180 · 휴대폰 390×844 · 진짜 터치 · 화면마다 사진 + 「나가기」 단추가 눌리는지(위에 덮인 것)"""
import asyncio, sys, os
os.environ["HY_REAL3D"]="1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from draw635 import boot, menu, STEP
from playwright.async_api import async_playwright
D=OUT+"draw756/"; os.makedirs(D, exist_ok=True)
HIT="""()=>{ const out=[]; document.querySelectorAll('#mgUI button, #mgUI [data-a], #mgUI [data-t], .mgX, #mgX, [class*=exit], [class*=Exit]').forEach(b=>{ const r=b.getBoundingClientRect(); if(r.width<2||r.height<2) return; const cs=getComputedStyle(b); if(cs.visibility==='hidden'||cs.display==='none') return;
    const x=r.left+r.width/2, y=r.top+r.height/2, t=document.elementFromPoint(x,y); const ok=!!t && (t===b || b.contains(t));
    out.push([ (b.innerText||b.className||'').replace(/\\s+/g,' ').slice(0,18), Math.round(x), Math.round(y), ok ? '' : ((t && (t.id || String(t.className).slice(0,24) || t.tagName)) || 'none') ]); }); return out; }"""
async def snap(pg, nm):
    await pg.screenshot(path=D+nm+".png")
    h=await pg.evaluate(HIT); blocked=[x for x in h if x[3]]
    print(nm, "· 가려진 단추:", blocked[:8], flush=True)
    return h

async def run(br, W, H, tag):
    ctx, pg, errs = await boot(br, "포포", "DW756"+tag[:1].upper(), vp={"width":W,"height":H}, isle=False)
    await menu(pg); await pg.wait_for_timeout(500)
    await snap(pg, f"{tag}_0menu")
    # 그려 보기 타일 진짜 누르기
    r=await pg.evaluate("()=>{ const b=document.querySelector('#mgUI [data-m=sketch], #mgUI [data-k=sketch]'); if(!b) return null; const q=b.getBoundingClientRect(); return [q.left+q.width/2, q.top+q.height/2]; }")
    print(tag, "sketch tile", r)
    if r: await pg.touchscreen.tap(r[0], r[1])
    else: await pg.evaluate("()=>MG.run.menuGo('sketch')")
    await pg.wait_for_timeout(700); await snap(pg, f"{tag}_1pick")
    await pg.evaluate("()=>{ const b=document.querySelector('#mgUI [data-p=\"0\"]'); b && b.click(); }"); await pg.wait_for_timeout(500)
    # 진짜로 선 그리기 (마우스 끌기)
    bd=await pg.evaluate("()=>{ const c=document.querySelector('#mgUI canvas.dwC, #mgUI .dwBd canvas'); const q=(c||document.querySelector('#mgUI .dwBd')).getBoundingClientRect(); return [q.left,q.top,q.width,q.height]; }")
    for k in range(3):
        x0=bd[0]+bd[2]*(0.25+0.2*k); y0=bd[1]+bd[3]*0.3
        await pg.mouse.move(x0, y0); await pg.mouse.down()
        for j in range(12): await pg.mouse.move(x0+j*6, y0+j*9)
        await pg.mouse.up()
    await pg.wait_for_timeout(300)
    await snap(pg, f"{tag}_2draw")
    async def tapq(sel, nm):
        r=await pg.evaluate("(s)=>{ const b=document.querySelector(s); if(!b) return null; const q=b.getBoundingClientRect(); const t=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2); return [q.left+q.width/2, q.top+q.height/2, !!t && (t===b||b.contains(t)), t && (t.id||String(t.className).slice(0,30))]; }", sel)
        print(tag, "누르기", nm, r, flush=True)
        if r: await pg.touchscreen.tap(r[0], r[1])
        await pg.wait_for_timeout(700)
        return r
    await tapq("#mgUI [data-t=done]", "다 그렸어요")
    await snap(pg, f"{tag}_3done")
    await tapq("#mgUI .dwOv.on [data-a=again]", "또 그리기")
    await snap(pg, f"{tag}_3again")
    await tapq("#mgUI .dwOv.on [data-p=\"1\"]", "두 번째 단어")
    for k in range(2):
        x0=bd[0]+bd[2]*(0.3+0.3*k); y0=bd[1]+bd[3]*0.5
        await pg.mouse.move(x0, y0); await pg.mouse.down()
        for j in range(10): await pg.mouse.move(x0+j*7, y0-j*5)
        await pg.mouse.up()
    await tapq("#mgUI [data-t=done]", "다 그렸어요 2")
    await tapq("#mgUI .dwOv.on [data-a=menu]", "메뉴")
    await snap(pg, f"{tag}_4menu")
    # 그림첩 — 그림 12장
    await pg.evaluate("()=>{ const L=JSON.parse(localStorage.getItem('hyeng_proto_dwg')||'[]'); const x=L[0]; for(let i=0;i<12;i++) L.push(x); localStorage.setItem('hyeng_proto_dwg', JSON.stringify(L)); }")
    await pg.evaluate("()=>{ MG.run.menuShow && MG.run.menuShow(); }"); await pg.wait_for_timeout(400)
    await tapq("#mgUI [data-k=gal], #mgUI [data-m=gal]", "그림첩")
    await snap(pg, f"{tag}_6gal")
    xs=await pg.evaluate("()=>{ const b=document.querySelector('#mgUI .mgX'); const q=b.getBoundingClientRect(); const t=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2); const g=document.querySelector('#mgUI .dwGal button'); const gq=g.getBoundingClientRect(); return {x_ok: t===b||b.contains(t), x_top: t && (t.id||String(t.className)), menuBtnY: Math.round(gq.top), H: innerHeight}; }")
    print(tag, "그림첩에서 나가기·메뉴:", xs, flush=True)
    print(tag, "errs", real_errs(errs)[:3], flush=True)
    await ctx.close()

async def main():
    async with async_playwright() as p:
        br=await p.chromium.launch(args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"], proxy={"server":"http://127.0.0.1:9","bypass":"127.0.0.1,localhost"})
        await run(br, 820, 1180, "pad"); await run(br, 390, 844, "phone")
        await br.close()
asyncio.run(main())

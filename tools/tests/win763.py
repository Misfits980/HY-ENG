"""(v763) 🪟 창 고침
  ① 🍳 가로로 눕힌 휴대폰(667×375 · 568×320) — 요리 단추(꾹 누르기 · Stop! · Flip!)가 화면 안에 있고 눌림 · 식당 「여기서 요리하기」 는 밀어서 닿음
  ② 🪟 패드 — 아래 창이 열린 채 위쪽 단추를 진짜로 눌러도 아래 창은 하나만 (나중에 더해지는 의뢰판 창 포함) · 가운데 창(은행)은 그대로 위에 뜸
  ③ ✉️ 편지 쓰기 — 친구를 찾는 사이 창이 바뀌어도 오류 없음"""
import asyncio, sys, os
os.environ["HY_REAL3D"]="1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from draw635 import boot
from playwright.async_api import async_playwright
bad=[]
def ok(c,t): print(("OK  " if c else "BAD ")+t, flush=True); (c or bad.append(t))
ON="()=>[...document.querySelectorAll('.sheet.on')].map(e=>e.id)"
async def main():
    async with async_playwright() as p:
        br=await p.chromium.launch(args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"]); E=[]
        for W,H in ((667,375),(568,320),(390,844)):
            ctx,pg,errs=await boot(br,"포포","WIN763",vp={"width":W,"height":H},isle=False); r={}
            for v in ("fry","bake","flip","stir"):
                await pg.evaluate("(v)=>COOKX.play(Object.assign({}, COOK.find(r=>(r.v||[]).includes(v)), {need:{}, v:[v]}))",v); await pg.wait_for_timeout(350)
                r[v]=await pg.evaluate("""()=>{ const C=document.getElementById('ckC').getBoundingClientRect(), S=document.getElementById('ckStage').getBoundingClientRect(); const B=[...document.querySelectorAll('#ckStage .hold,#ckStage .bigT,#ckQ,#ckSay')].map(b=>{ const r=b.getBoundingClientRect(), e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2); return r.bottom<=innerHeight && !!e && (e===b||b.contains(e)); }); return [S.bottom<=C.bottom+1 && C.bottom<=innerHeight && C.top>=0, B.every(Boolean), B.length]; }""")
            ok(all(x[0] and x[1] for x in r.values()) and r["fry"][2]>=3, f"① {W}×{H} 요리판과 단추가 다 보임 {r}")
            await pg.evaluate("()=>{ COOKX.close(); COOKX.openRest(); }"); await pg.wait_for_timeout(500)
            g=await pg.evaluate("""()=>{ const b=document.getElementById('rsGo'), C=document.getElementById('rsC'); C.scrollTop=9999; const r=b.getBoundingClientRect(), e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2); return [r.bottom<=innerHeight, !!e&&(e===b||b.contains(e)), getComputedStyle(C).overflowY]; }""")
            ok(g[0] and g[1] and g[2]=="auto", f"① {W}×{H} 식당 「여기서 요리하기」 {g}"); E+=errs; await ctx.close()
        ctx,pg,errs=await boot(br,"포포","WIN764",vp={"width":768,"height":954},isle=False); L=[]
        async def tap(s):
            b=await pg.evaluate("(s)=>{ const r=document.querySelector(s).getBoundingClientRect(); return [r.left+r.width/2,r.top+r.height/2]; }",s); await pg.mouse.click(*b); await pg.wait_for_timeout(420)
        for a in ("openBag()","HOUSE.openFurn()","HOUSE.openAv()","VIL.open()","openCraft()"):
            for s,w in (("#bMap","mapP"),("#bFr","frP"),("#bDex","dexP")):
                await pg.evaluate("(a)=>{ document.querySelectorAll('.sheet.on').forEach(e=>e.classList.remove('on')); (0,eval)(a); }",a); await pg.wait_for_timeout(380); await tap(s); o=await pg.evaluate(ON)
                if o!=[w]: L.append((a,s,o))
        ok(not L, f"② 아래 창은 하나만 (15짝) {L[:4]}")
        await pg.evaluate("()=>{ document.querySelectorAll('.sheet.on').forEach(e=>e.classList.remove('on')); openBag(); }"); await pg.wait_for_timeout(300); await pg.evaluate("()=>TECO.openBank()"); await pg.wait_for_timeout(400)
        k=await pg.evaluate("()=>[document.getElementById('teBank').classList.contains('on'), document.getElementById('bagP').classList.contains('on')]"); ok(k==[True,True], f"② 은행은 가방 위에 뜨고 가방은 그대로 {k}")
        await pg.evaluate("()=>{ document.getElementById('teBank').classList.remove('on'); HOUSE.openAv(); HOUSE.openFr(); }"); await pg.wait_for_timeout(400); ok(await pg.evaluate(ON)==["frP"], "② 옷장 → 친구: 옷장이 닫힘")
        # ③
        n0=len(errs); await pg.evaluate("()=>{ const o=NET.get; NET.get=function(u){ return /life\\/fr/.test(u) ? new Promise(r=>setTimeout(()=>r({}),900)) : o.apply(this,arguments); }; TFAC.openPost(); }"); await pg.wait_for_timeout(500)
        await pg.evaluate("()=>{ [...document.querySelectorAll('#tfPo button')].find(b=>/편지 쓰기/.test(b.textContent)).click(); setTimeout(()=>[...document.querySelectorAll('#tfPo button')].find(b=>/받은 편지/.test(b.textContent)).click(), 120); }"); await pg.wait_for_timeout(2200)
        ok(len(errs)==n0, f"③ 편지 쓰기 도중 칸을 바꿔도 오류 없음 {errs[n0:n0+2]}"); E+=errs
        ok(not E, f"오류 없음 {E[:3]}"); await br.close()
    print("\nBAD:",len(bad)); return len(bad)
if __name__=="__main__": sys.exit(1 if asyncio.run(main()) else 0)

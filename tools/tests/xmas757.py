"""(12-22) 🎄 크리스마스 마을 — 사용자: 「마이타운을 좀 그래픽 업데이트해 주고 싶어 · 고유성을 깨면 안 된다」
   ① 날짜: 12/15 ~ 12/31 만 켜짐 · 1/1 부터는 새해 마을(newyear778) · ?xmas=0 이면 안 켜짐
   ② 꾸미기: 트리 · 기차 · 불빛 · 가로등 · 산타 · 보석/코인 안 바뀜 · 가게 자리 · 문 수가 크리스마스 전과 같음(고유성) · 막힌 문 0
   ③ 밤 = 창문 불빛 · 화면 막(xmN) · 낮으로 돌아오면 꺼짐 · 방에 들어가면 xmN 없음
   ④ 산타 썰매 한 번 지나감 · 종 울리기 · 산타 모자 = 공짜
   ⑤ 무게: 광장에서 그리는 횟수가 안 켰을 때보다 60 넘게 안 늘어남"""
import asyncio, sys, os, json
os.environ["HY_REAL3D"]="1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from draw635 import boot
from playwright.async_api import async_playwright
bad=[]
def ok(c,m):
    print(("OK  " if c else "BAD ")+m, flush=True)
    if not c: bad.append(m)
ST="""()=>{ const R=[]; ISLE.reachFrom; return {on:XMAS.on(), x:!!XMAS.X(), n:XMAS.X()?XMAS.X().n:null, shops:(ISLE.SPOT.shops||[]).map(s=>s.k+':'+s.door.map(v=>v.toFixed(1)).join('/')).join(' '), stuck:ISLE.stuckDoors().length, snow:ISLE.snowOn(), g:[gems, typeof coins!=='undefined'?coins:0]}; }"""
CALLS="""async ()=>{ HOUSE.setWx(false); TFAC.warp(ISLE.OX, ISLE.OZ+7); yaw=yawTo=.35; ISLE.CAM.zoom=2.4; ISLE.CAM.pitch=.45; ISLE.CAM.dragAt=performance.now()+1e6; dirty=true; await new Promise(z=>setTimeout(z,2500)); dirty=true; await new Promise(z=>setTimeout(z,600)); return renderer.info.render.calls; }"""
async def main():
    async with async_playwright() as p:
        br=await p.chromium.launch(args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"]); base={}
        for xm in ("0","1"):
            old=globals().get("ORIGIN"); ctx,pg,errs=await boot(br,"포포","XM757"+xm,vp={"width":820,"height":1180},isle=False)
            await pg.goto(ORIGIN+"proto/house.html?isle=1&season=winter&xmas="+xm); await pg.wait_for_timeout(2600); await pg.evaluate("()=>HOUSE.exitRoom()")
            for _ in range(240):
                if await pg.evaluate("()=>HOUSE.place()==='isle' && !HOUSE.trip().busy"): break
                await pg.wait_for_timeout(250)
            await pg.wait_for_timeout(3500); s=await pg.evaluate(ST); c=await pg.evaluate(CALLS); base[xm]=(s,c)
            if xm=="0": ok(not s["on"] and not s["x"] and s["snow"], "① ?xmas=0 = 꾸미기 없음 · 눈은 그대로"); ok(not errs,"오류 없음 %s"%errs[:2]); await ctx.close(); continue
            a,b=base["0"][0],s
            ok(b["on"] and b["x"] and b["n"]["bulbs"]>500 and b["n"]["lamps"]>50, "② 꾸미기 켜짐 %s"%b["n"])
            ok(a["shops"]==b["shops"] and len(a["shops"])>100, "② 가게 자리 · 문 = 그대로"); ok(b["stuck"]<=a["stuck"], "② 막힌 집 문 %d (안 켰을 때 %d)"%(b["stuck"],a["stuck"])); ok(a["g"]==b["g"], "② 보석·코인 그대로 %s"%b["g"])
            ok(c-base["0"][1]<=60, "⑤ 그리기 %d → %d번"%(base["0"][1],c))
            r=await pg.evaluate("""async ()=>{ window.tod=()=>'n'; envApply(true); await new Promise(z=>setTimeout(z,900)); const n=[TOON.glowV(), document.body.classList.contains('xmN'), hemiL.intensity]; window.tod=()=>'d'; envApply(true); await new Promise(z=>setTimeout(z,900)); return [n,[TOON.glowV(), document.body.classList.contains('xmN'), hemiL.intensity]]; }""")
            ok(r[0][0]==1 and r[0][1] and r[0][2]<.4 and r[1][0]==0 and not r[1][1] and r[1][2]>.6, "③ 밤 창문 불 · 낮에 꺼짐 %s"%r)
            r=await pg.evaluate("""()=>{ const X=XMAS.X(); XMAS.fly(); const seen=[]; for(let i=0;i<300;i++){ XMAS.tick(.05); if(X.sl.visible) seen.push(+X.sl.position.x.toFixed(1)); } return [seen.length, Math.abs(seen[0]-seen[seen.length-1]), X.sl.visible]; }""")
            ok(r[0]>150 and r[1]>40 and not r[2], "④ 산타 썰매가 지나가고 사라짐 %s"%r)
            r=await pg.evaluate("()=>{ XMAS.ring(); const L=[]; XMAS.labels(L); av.hat='santa'; makeHero(); return [L.length, avOwned('hat','santa'), !!hero.g]; }"); ok(r==[1,True,True], "④ 종 울리기 이름표 · 산타 모자 공짜 %s"%r)
            r=await pg.evaluate("""()=>{ history.replaceState(null,'',location.pathname+'?isle=1'); const out={}; [[12,14],[12,15],[12,25],[12,31],[1,1],[1,4],[7,1]].forEach(([m,d])=>{ out[m+'/'+d]=XMAS.onAt(Date.UTC(m===1?2027:2026,m-1,d,3)); }); return out; }""")
            ok(r=={'12/14':False,'12/15':True,'12/25':True,'12/31':True,'1/1':False,'1/4':False,'7/1':False}, "① 날짜 12/15 ~ 12/31 만 %s"%r)
            await pg.evaluate("()=>HOUSE.enterRoom ? HOUSE.enterRoom() : 0"); ok(not errs,"오류 없음 %s"%errs[:2]); await ctx.close()
        await br.close()
    print("\nFAIL" if bad else "\nPASS", len(bad)); sys.exit(1 if bad else 0)
asyncio.run(main())

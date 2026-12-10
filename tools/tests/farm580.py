"""(v580) 사용자:
   ① 「기차가 있는데 지도로 텔포하면 기차 의미가 있을까 · 집 가는 거랑 광산은 하게 해 줘」 → 지도 🚀 = ⭐ 내 집(무료)·⛏ 광산(🪙)만 · 먼 곳 = 🚶/🚉 기차역으로
   (v753) 옛 섬 v4 를 지우며 새 섬(5판)으로 옮김 — 마당 밭 일구기(②의 옛 모습)는 옛 섬 전용이라 뺌 · 새 섬 지도엔 ⛏ 핀이 없어 ⭐ 내 집 🚀 만 봄
   ② 「마당에 자유롭게 땅을 가꾸게」 → 꾸미기 🌱 밭 일구기: 빈 풀밭 = 밭 · 빈 밭 = 풀밭 · 칸 수(plotN)까지 · 🪙 로 늘리면 새 칸 자동 · 저장 · 친구 마당엔 친구 밭 자리
   ③ 「개인 연못에는 작은 물고기만」 → 마당 연못 = 40cm 이하·잡동사니만 (고래·상어·보물 없음) · 섬 호수는 그대로"""
import asyncio, sys, os
os.environ["HY_REAL3D"]="1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from fakefb import fake
from playwright.async_api import async_playwright

async def main():
    bad=[]; errs=[]
    def ok(c,m):
        print(("OK  " if c else "BAD ")+m, flush=True)
        if not c: bad.append(m)
    async with async_playwright() as p:
        br=await p.chromium.launch(args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        ctx=await br.new_context(viewport={"width":390,"height":844}, is_mobile=True, has_touch=True)
        pg=await ctx.new_page(); pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", fake); await pg.goto(ORIGIN+"proto/house.html?isle=1"); await pg.wait_for_timeout(400)
        await pg.evaluate("()=>{ localStorage.setItem('hyeng_proto_code', JSON.stringify('FARM8')); localStorage.setItem('hyeng_nick','포포'); localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99})); }")
        await pg.reload(); await pg.wait_for_timeout(2800)
        # ③ 연못
        r=await pg.evaluate("""()=>{ const out={}; go('yard', [DOOR[0],DOOR[1]+1]); return 1; }""")
        await pg.wait_for_timeout(2200)
        r=await pg.evaluate("""()=>{ const W=n=>fishW(FISH_BY[n]); return [place===PL.yard, W('whale'), W('shark'), W('treasure'), W('crown'), W('fish')>0, W('frog')>0, W('crab')>0, W('can')>0]; }""")
        ok(r[0] and r[1:5]==[0,0,0,0] and all(r[5:]), f"③ 마당 연못: 고래·상어·보물·왕관 0 · 물고기·개구리·게·캔은 나옴 {r}")
        # ② 밭 = 텃밭 섬 (v753 옛 섬 v4 를 지우며 옮김 — 마당 밭 일구기 검사는 옛 섬 전용이라 뺌)
        r=await pg.evaluate("()=>[PLOTS.length, plotN, plots.length, PLOTS.every(c=>c[0]<0 && c[1]<0)]")
        ok(r==[6,6,6,True], f"② 처음 = 밭 6칸 (자리는 마당 밖 = 텃밭 섬 「내 밭」) {r}")
        await pg.evaluate("()=>{ setEdit(true); yTool='farm'; yDrawInv(); }"); await pg.wait_for_timeout(500)
        t=await pg.evaluate("()=>document.getElementById('inv').innerText.replace(/\\s+/g,' ')")
        ok("텃밭 섬으로 이사" in t, f"② 꾸미기 🌱 = 밭은 텃밭 섬으로 이사 안내 {t[:120]!r}")
        r=await pg.evaluate("""()=>{ ystock.flowers=(ystock.flowers|0)+1; let c=null; for(let x=4;x<YN && !c;x++) for(let z=4;z<YN && !c;z++) if(yFits('flowers',x,z,0)===1) c=[x,z]; return c; }""")
        ok(r is not None, f"② 마당에 물건 놓을 자리 있음 (밭이 마당 밖이어도) {r}")
        await pg.evaluate("()=>{ ystock.flowers--; setEdit(false); }")
        # 🪙 로 늘리기 → 새 칸 바로
        r=await pg.evaluate("""()=>{ TECO.addCoin ? TECO.addCoin(500) : 0; const c0=TECO.coins(); const ok=buyLand(); return [ok, plotN, PLOTS.length, plots.length, c0-TECO.coins(), new Set(PLOTS.map(c=>c+'')).size===PLOTS.length, localStorage.getItem('hyeng_proto_plotxy')]; }""")
        ok(r[0] is True and r[1]==8 and r[2]==8 and r[3]==8 and r[4]>0 and r[5] and r[6] is None, f"② 🪙 로 2칸 더 → 내 밭 8칸 (겹침 없음 · 마당 자리 저장 안 함) {r}")
        lay=await pg.evaluate("()=>JSON.stringify(PLOTS)")
        await pg.evaluate("()=>{ plots[1]={s:'carrot', g:0, wt:0}; saveFarm(); }")
        await pg.reload(); await pg.wait_for_timeout(2800)
        r=await pg.evaluate("()=>[JSON.stringify(PLOTS)===%r, plotN, plots.length, plots.some(p=>p.s==='carrot'), scene.userData.plotG.length]" % lay)
        ok(r[0] and r[1]==8 and r[2]==8 and r[3] and r[4]==8, f"② 다시 열어도 칸 수·작물 그대로 {r}")
        # 친구 마당
        r=await pg.evaluate("""()=>{ const mine=JSON.stringify(PLOTS); const v={code:'ZZZZZ', n:'콩콩', data:{y:{v:1, fp:[[8,2],[9,2]], p:[], g:{}, pc:[0,0,0], db:{}, hx:{}}, av:{}}};
            yEnterVisit(v); return mine; }""")
        await pg.wait_for_timeout(2500)
        r2=await pg.evaluate("()=>[place.key, JSON.stringify(PLOTS), !!scene.userData.yvPlots && scene.userData.yvPlots.children.length]")
        ok(r2[0]=="yvisit" and r2[1]=="[[8,2],[9,2]]" and r2[2]==2, f"② 친구 마당 = 친구 밭 자리(2칸) {r2}")
        await pg.screenshot(path=OUT+"farm580_visit.png")
        await pg.evaluate("()=>{ go('yard', [DOOR[0],DOOR[1]+1]); }"); await pg.wait_for_timeout(2500)
        r3=await pg.evaluate("()=>[place.key, JSON.stringify(PLOTS), !scene.userData.yvPlots, localStorage.getItem('hyeng_proto_plotxy')]")
        ok(r3[0]=="yard" and r3[1]==r and r3[2] and r3[3] is None, f"② 돌아오면 내 밭 자리 그대로 · 저장 안 바뀜 {r3}")
        # ① 섬 지도
        await pg.evaluate("()=>ISLE.enter()")
        for _ in range(160):
            if await pg.evaluate("()=>HOUSE.place()==='isle' && !HOUSE.trip().busy"): break
            await pg.wait_for_timeout(250)
        await pg.wait_for_timeout(1200)
        await pg.evaluate("()=>{ const P=ISLE_MAP.spots.park, H=ISLE.doorCell(); let best=null, bd=0; for(const [dx,dz] of [[-20,0],[20,0],[0,-20],[0,20],[0,0]]){ const x=H[0]+dx, z=H[1]+dz; if(ISLE.blocked(x,z)) continue; const d=Math.hypot(x-P.x-ISLE.OX, z-P.z-ISLE.OZ); if(d>bd){ bd=d; best=[x,z]; } } if(best) TFAC.warp(best[0]+.5, best[1]+.5); }")
        await pg.wait_for_timeout(600)
        r=await pg.evaluate("""()=>{ IHUD.openMap(); const z=k=>!!document.querySelector('#ihMap [data-z='+k+']'); return [!!document.querySelector('#ihMap svg'), z('myhome'), z('park'), z('farm')]; }""")
        ok(all(r), f"① 지도에 ⭐ 내 집 · 🎡 놀이 섬 · 🌾 텃밭 섬 {r}")
        r=await pg.evaluate("""()=>{ document.querySelector('#ihMap [data-z=park] circle').dispatchEvent(new MouseEvent('click',{bubbles:true})); const t=document.getElementById('ask').innerText; return [document.getElementById('ask').classList.contains('on'), t.replace(/\\s+/g,' ')]; }""")
        ok(r[0] and "기차역" in r[1] and "바로" not in r[1], f"① 먼 곳(놀이 섬) = 🚶 걸어가기 · 🚉 기차역으로 (🚀 없음) {r}")
        await pg.screenshot(path=OUT+"farm580_far.png")
        await pg.evaluate("()=>document.querySelector('#ask [data-gz=\"1\"]').click()"); await pg.wait_for_timeout(400)
        await pg.evaluate("()=>{ try{ HOUSE.hero().path=[]; }catch(e){} const H=ISLE.doorCell(); let c=null; for(const [dx,dz] of [[-20,0],[20,0],[0,-20],[0,20]]){ if(!ISLE.blocked(H[0]+dx,H[1]+dz)){ c=[H[0]+dx,H[1]+dz]; break; } } if(c) TFAC.warp(c[0]+.5,c[1]+.5); }")
        await pg.wait_for_timeout(500)
        r=await pg.evaluate("""()=>{ IHUD.openMap(); document.querySelector('#ihMap [data-z=myhome] circle').dispatchEvent(new MouseEvent('click',{bubbles:true})); const t=document.getElementById('ask').innerText.replace(/\\s+/g,' '); return [t]; }""")
        ok("바로 집으로" in r[0], f"① ⭐ 내 집 = 🚀 바로 가기 있음 {r}")
        await pg.evaluate("()=>document.querySelector('#ask [data-gz=\"1\"]').click()")
        for _ in range(80):
            if await pg.evaluate("()=>HOUSE.place()==='room' && !HOUSE.trip().busy"): break
            await pg.wait_for_timeout(250)
        ok(await pg.evaluate("()=>HOUSE.place()==='room'"), "① 멀리서 ⭐ 내 집 🚀 → 바로 집 안")
        await br.close()
    ok(not errs, f"오류 없음 {errs[:2]}")
    print("\nFAIL" if bad else "\nPASS", len(bad)); sys.exit(1 if bad else 0)

asyncio.run(main())

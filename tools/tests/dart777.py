"""(v777) 🎯 다트 새 단장 — 사용자 「하나씩 다 뜯어고치자 이번에」 · 「다트 리워크 한번해보자」
   ① 첫 화면(대회 · 9개 · 둘이서 · 연습 · 날개) 단추가 다 눌리고 화면 안 · 겹침 없음  ② 점수 카드가 판을 안 가림(가로 · 세로 · 휴대폰)
   ③ 대회 8강 → 4강 → 결승 → 우승 · 지면 그대로  ④ 둘이서 = 차례마다 손으로 · 상대 차례에 봇이 안 던짐  ⑤ 날개는 해낸 것으로만 열림 · 고르면 다트 색
   ⑥ 다트 → 뒤로 → 볼링 : 화면 자리 되돌아옴 · 다트 화면이 안 남음  ⑦ 차례 안 기다리고 막 눌러도 안 멈춤 · 나가도 오류 없음"""
import asyncio, sys, os
os.environ["HY_REAL3D"]="1"; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from draw635 import boot
from playwright.async_api import async_playwright
STEP="""async (n)=>{ for(let i=0;i<n;i++){ MG.step(.05,false); if(i%8===7) await null; } }"""
bad=[]
def ok(c,m):
    print(("OK  " if c else "BAD ")+m, flush=True)
    if not c: bad.append(m)
async def lob(pg):
    await pg.evaluate("()=>MG.lobby('bowl')")
    for _ in range(80):
        if await pg.evaluate("()=>!!(MG.on && MG.run && MG.run.ready)"): break
        await pg.wait_for_timeout(200)
    await pg.wait_for_timeout(300)
SET="(o)=>{ const r=JSON.parse(localStorage.getItem('hyeng_proto_spr')||'{}'); localStorage.setItem('hyeng_proto_spr',JSON.stringify(Object.assign(r,o))); }"
OVER="""(root)=>{ const B=[...document.querySelectorAll(root+' button')].filter(b=>b.offsetParent && b.getBoundingClientRect().width), out=[]; B.forEach((b,i)=>{ const r=b.getBoundingClientRect(); if(r.left<-1||r.top<-1||r.right>innerWidth+1||r.bottom>innerHeight+1) out.push('밖:'+b.innerText.slice(0,8)); if(r.height<40) out.push('작음:'+b.innerText.slice(0,8)+Math.round(r.height)); const e=document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2); if(!e||!b.contains(e)) out.push('가림:'+b.innerText.slice(0,8)); B.slice(i+1).forEach(c=>{ const q=c.getBoundingClientRect(); if(Math.min(r.right,q.right)-Math.max(r.left,q.left)>2 && Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top)>2) out.push('겹침'); }); }); return out; }"""
async def main():
    async with async_playwright() as p:
        br=await p.chromium.launch(args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"],proxy={"server":"http://127.0.0.1:9","bypass":"127.0.0.1,localhost"})
        for (W,H) in [(1180,820),(820,1180),(390,844),(844,390)]:
            ctx,pg,errs=await boot(br,"포포","DT777%d"%W,vp={"width":W,"height":H},isle=False); E=pg.evaluate; await lob(pg); tag="%dx%d"%(W,H)
            await E("()=>{ window.requestAnimationFrame=()=>1; }"); r=await E("()=>!!document.querySelector('#mgUI .puM [data-m=dartL]')"); await pg.locator("#mgUI .puM [data-m=dartL]").click(); await E(STEP,3); await E("()=>MG.step(.02,true)")
            o=await E(OVER,"#mgUI .dtL"); ok(r and await E("()=>MG.run.A.lob") and not o, "① %s 첫 화면 단추 %s"%(tag,o or "모두 보임"))
            t=await E("()=>document.querySelector('#mgUI .dtL').innerText"); ok(all(x in t for x in ("다트 대회","9개 던지기","둘이서","301 연습","다트 날개")) and not __import__("re").search("[A-Za-z]{3}",t), "① %s 글 · 영어 없음"%tag)
            await pg.locator("#mgUI .dtL [data-k=cup]").click(); await E(STEP,4); await E("()=>MG.step(.02,true)")
            c=await E("""()=>{ const R=MG.run, V=(x,y)=>{ const v=new THREE.Vector3(x,1.7+y,-5.2).project(R.cam); return [(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]; }, m=V(0,0), e=V(1.13,0), rr=e[0]-m[0], hit=[]; [...document.querySelectorAll('#mgUI .dtP,#mgUI .dtT,#mgUI .mgX,#mgUI .spPw')].forEach(b=>{ const q=b.getBoundingClientRect(), x=Math.max(q.left,Math.min(m[0],q.right)), y=Math.max(q.top,Math.min(m[1],q.bottom)); if(q.width && Math.hypot(x-m[0],y-m[1])<rr) hit.push(b.className); }); const X=document.querySelector('#mgUI .mgX').getBoundingClientRect(), L=document.querySelector('#mgUI .dtP.l').getBoundingClientRect(); return {hit, rr:Math.round(rr), min:Math.round(Math.min(innerWidth,innerHeight)*.27), cov:X.bottom-L.top, in:[m[0]-rr,m[1]-rr,m[0]+rr-innerWidth,m[1]+rr-innerHeight].map(Math.round)}; }""")
            ok(not c["hit"] and c["rr"]>=c["min"] and c["cov"]<=6 and c["in"][0]>=0 and c["in"][1]>=0 and c["in"][2]<=0 and c["in"][3]<=0, "② %s 숫자까지 판 전체가 보임 · 점수 카드가 안 가림 %s"%(tag,c))
            await pg.screenshot(path=OUT+"dart777_%d.png"%W); ok(not errs,"오류 없음 %s %s"%(tag,errs[:3]))
            if W!=1180: await ctx.close(); continue
            # ③ 대회
            async def play(win):
                for _ in range(900):
                    s=await E("()=>[MG.run.dt.turn, !!MG.run.dt.fly, MG.run.dt.clr, MG.run.dt.over]")
                    if s[3]: break
                    if not s[0] and not s[1] and not s[2]:
                        await E("(w)=>{ const R=MG.run; if(!w){ R.dart(1.3,1.3); return; } R.dt.b.left=Math.max(R.dt.b.left,60); const p=R.sugXY(R.sug(R.dt.left)); R.dart(p[0],p[1]); }",win)
                    await E(STEP,2)
                await E(STEP,45); return await E("()=>{ const e=document.querySelector('#mgUI .dtE'); return [e.classList.contains('on'), e.innerText.replace(/\\s+/g,' '), JSON.parse(localStorage.getItem('hyeng_proto_spr')).cupi|0, JSON.parse(localStorage.getItem('hyeng_proto_spr')).cup|0, MG.run.dt.left, MG.run.dt.start]; }")
            await E("()=>{ MG.run.fast=true; }"); r=await play(True); ok(r[0] and "이겼다" in r[1] and "4강" in r[1] and r[2]==1 and r[5]==101, "③ 8강 이김 %s"%r)
            o=await E(OVER,"#mgUI .dtE"); ok(not o,"③ 끝 화면 단추 %s"%(o or "모두 보임")); await pg.locator("#mgUI .dtE [data-k=again]").click(); await E(STEP,2); r=await E("()=>[MG.run.dt.start, MG.run.dt.foe.nm, MG.run.dt.turn, MG.run.dt.over]"); ok(r==[201,"톰",0,0],"③ 바로 4강 %s"%r)
            r=await play(False); ok(r[0] and "톰 승리" in r[1] and r[2]==1, "③ 지면 4강 그대로 %s"%r[1:3]); await pg.locator("#mgUI .dtE [data-k=again]").click(); await E(STEP,2); r=await play(True); ok(r[2]==2,"③ 4강 이김 %s"%r[1:3])
            await pg.locator("#mgUI .dtE [data-k=again]").click(); await E(STEP,2); r=await play(True); ok("우승" in r[1] and r[2]==0 and r[3]==1,"③ 우승 → 새 대회 %s"%r[1:4])
            # ⑤ 날개
            await pg.locator("#mgUI .dtE [data-k=lob]").click(); await E(STEP,2); await pg.locator("#mgUI .dtL [data-k=wing]").click(); r=await E("()=>[...document.querySelectorAll('#mgUI .dtL .wg [data-w]')].map(b=>b.dataset.w+(b.classList.contains('lk')?'-':'+')).join(' ')"); ok("red+" in r and "sky+" in r and "gold+" in r and "ink-" in r,"⑤ 해낸 만큼 열림 %s"%r)
            await pg.locator("#mgUI .dtL [data-w=ink]").click(); a=await E("()=>MG.run.A.wing().k"); await pg.locator("#mgUI .dtL [data-w=gold]").click(); b=await E("()=>MG.run.A.wing().k"); ok(a=="red" and b=="gold","⑤ 잠긴 것은 안 골라짐 · 황금 고름 %s %s"%(a,b)); o=await E(OVER,"#mgUI .dtL .wg"); ok(not o,"⑤ 날개 창 단추 %s"%(o or "모두 보임")); await pg.locator("#mgUI .dtL .wg .ok").click()
            # ④ 둘이서
            await E("()=>{ MG.run.fast=false; }"); await pg.locator("#mgUI .dtL [data-k=duo]").click(); await E(STEP,3)
            for i in range(3): await E("(x)=>MG.run.dart(x,.3)",-.05+i*.05); await E(STEP,14)
            await E(STEP,40); r=await E("()=>[MG.run.dt.turn, MG.run.dt.b.n, MG.run.dt.clr, MG.run.dt.n]"); await E(STEP,120); r2=await E("()=>[MG.run.dt.turn, MG.run.dt.b.n]"); ok(r==[1,0,0,3] and r2==[1,0],"④ 친구 차례 = 기다려 줌 %s %s"%(r,r2))
            for i in range(3): await E("(x)=>MG.run.flick({ax:x,ay:.3,pow:1})",-.05+i*.05); await E(STEP,14)
            await E(STEP,40); r=await E("()=>[MG.run.dt.turn, MG.run.dt.b.n, MG.run.dt.b.left<201, MG.run.dt.n]"); ok(r==[0,3,True,3],"④ 친구가 3개 던지고 내 차례 %s"%r)
            # ⑦ 막 누르기
            for i in range(60):
                await E("()=>{ MG.run.flick({ax:0,ay:.6,pow:1}); MG.run.dart(0,0); MG.step(.05,false); }")
            r=await E("()=>[MG.run.dt.n, MG.run.dt.b.n, MG.run.dt.darts.length]"); await E(STEP,80); r2=await E("()=>[!!MG.run.dt.fly, MG.run.dt.over||!MG.run.dt.clr]"); ok(r2[0] is False and r2[1],"⑦ 막 눌러도 안 멈춤 %s %s"%(r,r2))
            # ⑥ 뒤로 → 볼링
            await E("()=>{ MG.run.menuShow(); }"); await E(STEP,3); await E("()=>MG.step(.02,true)"); r=await E("()=>[document.querySelector('#mgUI .spR').classList.contains('dtOn'), document.querySelector('#mgUI').classList.contains('dtLob')]"); ok(r==[False,False],"⑥ 다트 화면이 안 남음 %s"%r)
            await E("()=>{ MG.run.SET.vs='0'; MG.run.menuGo('bowl'); }"); await E(STEP,6); await E("()=>MG.step(.02,true)"); r=await E("()=>[MG.run.mode, !!(MG.run.cam.view&&MG.run.cam.view.enabled), getComputedStyle(document.querySelector('#mgUI .spSc')).display, getComputedStyle(document.querySelector('#mgUI .dtH')).display]"); ok(r[0]=="bowl" and r[1] is False and r[2]!="none" and r[3]=="none","⑥ 볼링 화면 그대로 %s"%r)
            await E("()=>{ MG.run.menuGo('dartL'); MG.exit(); }"); await pg.wait_for_timeout(900); ok(not errs and not await E("()=>MG.on"),"⑦ 나가기 · 오류 없음 %s"%errs[:4]); await ctx.close()
        await br.close()
    print("\nBAD:",len(bad)); [print("BAD",b) for b in bad]; sys.exit(1 if bad else 0)
if __name__=="__main__": asyncio.run(main())

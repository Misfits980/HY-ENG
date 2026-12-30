"""(v777) 🎯 다트 다시 만들기 — 사용자 「하나씩 다 뜯어고치자 이번에」 · 「어느것 하나 변한거없고 너무 쉽기만하고 그래픽은 아쉽고」
   ① 첫 화면 단추 · 영어 없음  ② 점수 카드가 판을 안 가림 · 내 손이 다트를 쥔 게 보임 (가로 · 세로 · 휴대폰)  ③ 조준 원 = 꽂히는 범위
   ④ 더블로 끝내기  ⑤ 대회 다섯 판  ⑥ 크리켓  ⑦ 날개  ⑧ 둘이서  ⑨ 막 눌러도 · 나가도 안 멈춤"""
import asyncio, sys, os, re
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
            await E("()=>{ window.requestAnimationFrame=()=>1; }"); await pg.locator("#mgUI .hbL [data-m=dartL]").click(); await E(STEP,3); await E("()=>MG.step(.02,true)")
            o=await E(OVER,"#mgUI .dtL"); ok(await E("()=>MG.run.A.lob") and not o, "① %s 첫 화면 단추 %s"%(tag,o or "모두 보임"))
            t=await E("()=>document.querySelector('#mgUI .dtL').innerText"); ok(all(x in t for x in ("다트 대회","크리켓","둘이서","9개","301 연습","날개","하루")) and not re.search("[A-Za-z]{2}",t), "① %s 글 · 영어 없음"%tag)
            FIT="""()=>{ const R=MG.run, V=(x,y)=>{ const v=new THREE.Vector3(x*.55,1.5+y*.55,-5.2).project(R.cam); return [(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]; }, m=V(0,0), e=V(1.2,0), rr=e[0]-m[0], hit=[]; [...document.querySelectorAll('#mgUI .dtP,#mgUI .dtT,#mgUI .mgX,#mgUI .spPw')].forEach(b=>{ const q=b.getBoundingClientRect(), x=Math.max(q.left,Math.min(m[0],q.right)), y=Math.max(q.top,Math.min(m[1],q.bottom)); if(q.width && Math.hypot(x-m[0],y-m[1])<rr) hit.push(b.className); }); const X=document.querySelector('#mgUI .mgX').getBoundingClientRect(), L=document.querySelector('#mgUI .dtP.l').getBoundingClientRect(); return {hit, rr:Math.round(rr), min:Math.round(Math.min(innerWidth,innerHeight)*.27), cov:X.bottom-L.top, in:[m[0]-rr,m[1]-rr,m[0]+rr-innerWidth,m[1]+rr-innerHeight].map(Math.round)}; }"""
            for k in ("cr","cup"):
                await E("(k)=>{ MG.run.menuGo('dartL'); MG.run.A.go(k); }",k); await E(STEP,4); await E("()=>MG.step(.02,true)"); c=await E(FIT)
                ok(not c["hit"] and c["rr"]>=c["min"]*.74 and c["cov"]<=6 and c["in"][0]>=0 and c["in"][1]>=0 and c["in"][2]<=0 and c["in"][3]<=0, "② %s %s 숫자까지 판 전체가 보임 · 카드가 안 가림 %s"%(tag,k,c))
            r=await E("""()=>{ const R=MG.run, h=[]; R.scene.traverse(o=>{ if(o===undefined) return; }); let v=0; const H=R.handG; if(H){ H.updateWorldMatrix(true,true); H.traverse(o=>{ if(o.isMesh && o.geometry.type==='LatheGeometry'){ const q=o.getWorldPosition(new THREE.Vector3()).project(R.cam); if(Math.abs(q.x)<1 && Math.abs(q.y)<1 && q.z<1) v++; } }); return [H.visible, v]; } return [false,0]; }"""); ok(r[0] and r[1]>=6,"② %s 내 손이 다트를 쥔 게 보임 %s"%(tag,r))
            await E("()=>{ MG.run.dt.hold=true; MG.run.dt.aimX=0; MG.run.dt.aimY=.6; }"); await E(STEP,40); await E("()=>MG.step(.02,true)"); c=await E(FIT); ok(c["rr"]>=c["min"] and c["in"][0]>=0 and c["in"][2]<=0 and "spPw" not in "".join(c["hit"]), "② %s 조준하면 다가가서 커짐(평소엔 작게) · 세기 막대가 판을 안 가림 %s"%(tag,c)); await E("()=>{ MG.run.dt.hold=false; }")
            await pg.screenshot(path=OUT+"dart777_%d.png"%W); ok(not errs,"오류 없음 %s %s"%(tag,errs[:3]))
            if W!=1180: await ctx.close(); continue
            # ③ 조준 원 = 꽂히는 범위
            r=await E("""()=>{ const R=MG.run, D=R.dt; R.A.go('nine'); const run=(mv,t)=>{ let s=R.SP.idle; for(let i=0;i<t*50;i++) s=R.spStep(s,R.spGoal(i/50,mv,false,false),.02); return +s.toFixed(3); }; return {still:run(0,1), move:run(.25,1), long:run(0,3.4), kid:(()=>{ let s=R.SP.idle; for(let i=0;i<50;i++) s=R.spStep(s,R.spGoal(i/50,0,false,true),.02); return +s.toFixed(3); })()}; }"""); ok(r["still"]<.21 and r["move"]>r["still"]*2 and r["long"]>r["still"]*1.35 and r["kid"]<r["still"],"③ 가만히 = 작아짐 · 움직이면 커짐 · 오래 끌면 다시 커짐 · 유치부는 더 작게 %s"%r)
            r=await E("""()=>{ const R=MG.run; let mx=0, inn=0; for(let i=0;i<2000;i++){ const L=R.land({ax:0,ay:.3,hold:1,t:0,ph:[0,0,0,0,0,0],pow:1,r:1}), d=Math.hypot(L.x,L.y-.3); mx=Math.max(mx,d-L.sp); if(d<=L.sp+.001) inn++; } return [+mx.toFixed(3), inn/2000]; }"""); ok(r[1]>.97,"③ 꽂힌 자리는 원 안 %s"%r)
            # ④ 더블로 끝내기 · 추천 칸
            r=await E("""()=>{ const R=MG.run, bad=[]; for(let l=2;l<=301;l++){ const g=R.sug(l,0,1), p=R.sugXY(g), s=R.scoreAt(p[0],p[1]); if(s.s>l || s.s<=0 || (s.s===l && s.k!=='d' && s.s!==50) || l-s.s===1) bad.push([l,g.k,g.n]); } return bad; }"""); ok(not r,"④ 더블 규칙 추천 칸은 늘 살아남음 %s"%r[:5])
            await E(SET,{"cupi":1}); await E("()=>{ MG.run.fast=true; MG.run.A.go('cup'); const D=MG.run.dt; D.left=20; D.t0=20; MG.run.dart(0,.8); }"); await E(STEP,3); r=await E("()=>[MG.run.dt.left, MG.run.dt.over, MG.run.dt.rnd[0].bust]"); ok(r==[20,0,1],"④ 20 남았을 때 그냥 20 = 무효 %s"%r)
            await E("()=>{ MG.run.A.go('cup'); const D=MG.run.dt; D.left=40; D.t0=40; MG.run.dart(0,.976); }"); await E(STEP,3); r=await E("()=>[MG.run.dt.left, MG.run.dt.over]"); ok(r==[0,1],"④ 더블 20 = 끝 %s"%r)
            # ⑤ 대회 다섯 판
            await E(SET,{"cupi":0,"dwin":0,"cup":0,"crw":0,"bulls":0})
            async def play(win):
                for _ in range(3000):
                    s=await E("()=>[MG.run.dt.turn, !!MG.run.dt.fly, MG.run.dt.clr, MG.run.dt.over]")
                    if s[3]: break
                    if not s[0] and not s[1] and not s[2]:
                        await E("(w)=>{ const R=MG.run; if(!w){ R.dart(1.3,1.3); return; } R.dt.b.left=Math.max(R.dt.b.left,170); const p=R.sugXY(R.goalOf(0)); R.dart(p[0],p[1]); }",win)
                    await E(STEP,2)
                await E(STEP,45); return await E("()=>{ const e=document.querySelector('#mgUI .dtE'), r=JSON.parse(localStorage.getItem('hyeng_proto_spr')); return [e.classList.contains('on'), e.innerText.replace(/\\s+/g,' '), r.cupi|0, r.cup|0, MG.run.dt.start, MG.run.dt.dbl]; }")
            await E("()=>{ MG.run.A.go('cup'); }"); r=await play(True); ok(r[0] and "이겼다" in r[1] and "16강" in r[1] and "더블" in r[1] and r[2]==1 and r[4:]==[201,0],"⑤ 32강 이김 → 다음부터 더블 안내 %s"%r)
            o=await E(OVER,"#mgUI .dtE"); ok(not o,"⑤ 끝 화면 단추 %s"%(o or "모두 보임")); await pg.locator("#mgUI .dtE [data-k=again]").click(); await E(STEP,2); r=await E("()=>[MG.run.dt.start, MG.run.dt.foe.nm, MG.run.dt.dbl, MG.run.dt.over]"); ok(r==[201,"톰",1,0],"⑤ 바로 16강 %s"%r)
            r=await play(False); ok(r[0] and "톰 승리" in r[1] and r[2]==1,"⑤ 지면 16강 그대로 %s"%r[1:3])
            # 상대가 좋은 칸을 맞혀 카메라가 다가갈 때 상대 머리가 화면을 가리지 않음
            await E("()=>{ MG.run.A.go('cup'); }"); await E(STEP,2); r=await E("""async()=>{ const R=MG.run, D=R.dt; R.fast=false; for(let i=0;i<3;i++){ R.dart(1.3,1.3); for(let k=0;k<14;k++) MG.step(.05,false); } for(let k=0;k<60 && !(D.turn===1&&!D.fly&&D.b.n<3);k++) MG.step(.05,false); let mx=0, bad=0, n=0; const p=R.sugXY({k:'t',n:20}); for(let k=0;k<200 && D.fly;k++) MG.step(.02,false); R.throwBot?0:0; const f=()=>{ R.scene.updateMatrixWorld(true); R.cam.updateMatrixWorld(true); const C=new THREE.Raycaster(), shown=o=>{ while(o){ if(!o.visible) return false; o=o.parent; } return true; }; let c=0; for(const u of [-.6,-.3,0,.3,.6]) for(const v of [-.5,-.2,.1,.4]){ C.setFromCamera(new THREE.Vector2(u,v),R.cam); if(C.intersectObjects(R.scene.children,true).some(h=>h.object.isMesh && h.object.material && !h.object.material.transparent && shown(h.object) && h.point.z>-4.5 && h.distance<1.6)) c++; } return c; }; const q=R.sugXY({k:'t',n:17}); D.zm={x:q[0]*.55,y:1.5+q[1]*.55,k:1,h:3}; for(let k=0;k<30;k++){ MG.step(.03,false); if(D.zm) D.zm.k=1; n++; if(k>20) bad=Math.max(bad,f()); } return [R.A.view, bad, n]; }"""); ok(r[0]=="side" and r[1]==0,"⑤ 상대 차례에 다가갈 때 카메라 앞이 비어 있음 %s"%r); await E("()=>{ MG.run.fast=true; }")
            await E(SET,{"cupi":1}); await E("()=>{ MG.run.A.go('cup'); }"); await E(STEP,2); r=await play(False)
            # ⑤ 라운드가 다 되면 남은 점수가 적은 쪽이 이김 (12라운드)
            await pg.locator("#mgUI .dtE [data-k=again]").click(); await E(STEP,2); h=await E("()=>{ const D=MG.run.dt; D.n=30; D.b.n=30; D.rnd=Array(30).fill({s:1,k:'s',n:1}); D.b.rnd=D.rnd.slice(); D.left=44; D.t0=44; D.b.left=171; D.b.t0=171; MG.run.A.sheet(); const a=document.querySelector('#mgUI .dtT').innerText; return [a, D.max]; }"); ok("11/12라운드" in h[0] and h[1]==36,"⑤ 몇 라운드인지 보임 %s"%h)
            r=await play(False); ok(r[0] and "이겼다" in r[1] and "남은 점수가 더 적어서" in r[1],"⑤ 12라운드 끝 → 남은 점수가 적은 쪽이 이김 %s"%r[1])
            await E(SET,{"cupi":1}); await E("()=>{ MG.run.A.go('cup'); }"); await E(STEP,2); r=await play(True)
            for i in range(3): await pg.locator("#mgUI .dtE [data-k=again]").click(); await E(STEP,2); r=await play(True)
            ok("우승" in r[1] and r[2]==0 and r[3]==1,"⑤ 다섯 판 이기면 우승 → 새 대회 %s"%r[1:4])
            # ⑥ 크리켓
            await E("()=>{ MG.run.A.go('cr'); }"); await E(STEP,2)
            for x in ([0,.605],[0,.3],[.045,.602]):
                await E("(x)=>MG.run.dart(x[0],x[1])",x); await E(STEP,2)
            r=await E("()=>{ const C=MG.run.dt.cr; return [C.m[0][20], C.p[0], C.p[1]]; }"); ok(r==[3,80,0],"⑥ 20번 셋 → 차지 · 그 뒤로 맞히면 점수(20+60) %s"%r)
            for _ in range(200):
                if await E("()=>!MG.run.dt.turn && !MG.run.dt.clr && !MG.run.dt.fly"): break
                await E(STEP,2)
            await E("()=>{ const D=MG.run.dt, C=D.cr; [19,18,17,16,15].forEach(n=>C.m[0][n]=3); C.m[0][25]=1; C.p[0]=500; MG.run.dart(0,0); }"); await E(STEP,45); r=await E("()=>[MG.run.dt.over, document.querySelector('#mgUI .dtE').innerText.replace(/\\s+/g,' '), JSON.parse(localStorage.getItem('hyeng_proto_spr')).crw]"); ok(r[0]==1 and "이겼다" in r[1] and r[2]==1,"⑥ 다 차지하고 점수도 앞서면 이김 %s"%r)
            await E("()=>{ MG.run.A.go('cr'); }"); n=0
            for n in range(900):
                s=await E("()=>[MG.run.dt.turn, !!MG.run.dt.fly, MG.run.dt.clr, MG.run.dt.over]")
                if s[3]: break
                if not s[0] and not s[1] and not s[2]: await E("()=>MG.run.dart(1.3,1.3)")
                await E(STEP,2)
            r=await E("()=>[MG.run.dt.over, MG.run.dt.b.n]"); ok(r[0]==2 and r[1]<=30,"⑥ 다 빗나가면 짐 · 열 라운드 안에 끝 %s"%r); await E(STEP,45)
            # ⑦ 날개
            await E(SET,{"d180":0})
            await pg.locator("#mgUI .dtE [data-k=lob]").click(); await E(STEP,2); await pg.locator("#mgUI .dtL [data-k=wing]").click(); r=await E("()=>[...document.querySelectorAll('#mgUI .dtL .wg [data-w]')].map(b=>b.dataset.w+(b.classList.contains('lk')?'-':'+')).join(' ')"); ok(all(x in r for x in ("red+","sky+","gold+","grape+")) and "ink-" in r,"⑦ 해낸 만큼 열림 %s"%r)
            await pg.locator("#mgUI .dtL [data-w=ink]").click(); a=await E("()=>MG.run.A.wing().k"); await pg.locator("#mgUI .dtL [data-w=gold]").click(); b=await E("()=>MG.run.A.wing().k"); ok(a=="red" and b=="gold","⑦ 잠긴 것은 안 골라짐 · 황금 고름 %s %s"%(a,b)); o=await E(OVER,"#mgUI .dtL .wg"); ok(not o,"⑦ 날개 창 단추 %s"%(o or "모두 보임")); await pg.locator("#mgUI .dtL .wg .ok").click()
            # ⑧ 둘이서
            await E("()=>{ MG.run.fast=false; }"); await pg.locator("#mgUI .dtL [data-k=duo]").click(); await E(STEP,3)
            for i in range(3): await E("(x)=>MG.run.dart(x,.3)",-.05+i*.05); await E(STEP,14)
            await E(STEP,40); r=await E("()=>[MG.run.dt.turn, MG.run.dt.b.n, MG.run.dt.clr, MG.run.dt.n]"); await E(STEP,120); r2=await E("()=>[MG.run.dt.turn, MG.run.dt.b.n]"); ok(r==[1,0,0,3] and r2==[1,0],"⑧ 친구 차례 = 기다려 줌 %s %s"%(r,r2))
            for i in range(3):
                for _ in range(30):   # 앞 다트가 다 꽂힌 뒤에 던짐 (날아가는 중엔 원래 못 던짐)
                    if await E("()=>!MG.run.dt.fly && !MG.run.dt.zm"): break
                    await E(STEP,2)
                await E("(x)=>MG.run.flick({ax:x,ay:.3,pow:1})",-.05+i*.05); await E(STEP,14)
            await E(STEP,40); r=await E("()=>[MG.run.dt.turn, MG.run.dt.b.n, MG.run.dt.b.left<201, MG.run.dt.n]"); ok(r==[0,3,True,3],"⑧ 친구가 3개 던지고 내 차례 %s"%r)
            # ⑨ 막 누르기 · 화면이 안 남음
            for i in range(60): await E("()=>{ MG.run.flick({ax:0,ay:.6,pow:1}); MG.run.dart(0,0); MG.step(.05,false); }")
            await E(STEP,80); r2=await E("()=>[!!MG.run.dt.fly, MG.run.dt.over||!MG.run.dt.clr]"); ok(r2[0] is False and r2[1],"⑨ 막 눌러도 안 멈춤 %s"%r2)
            await E("()=>{ MG.run.menuShow(); }"); await E(STEP,3); await E("()=>MG.step(.02,true)"); r=await E("()=>[document.querySelector('#mgUI .spR').classList.contains('dtOn'), document.querySelector('#mgUI').classList.contains('dtLob')]"); ok(r==[False,False],"⑨ 다트 화면이 안 남음 %s"%r)
            await E("()=>{ MG.run.menuGo('dartL'); MG.exit(); }"); await pg.wait_for_timeout(900); ok(not errs and not await E("()=>MG.on"),"⑨ 나가기 · 오류 없음 %s"%errs[:4]); await ctx.close()
        await br.close()
    print("\nBAD: %d"%len(bad)); [print("BAD",b) for b in bad]; sys.exit(1 if bad else 0)
if __name__=="__main__": asyncio.run(main())

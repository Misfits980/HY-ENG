"""(12-22) 🎳🎯🔴🍉 오락실 — 사용자: 「볼링은 스핀을 신경 안 쓰면 재미가 없고 · 다트는 진짜 다트가 아니게 돼 버렸네 · 고유성을 깨면 안 된다 · 4줄팡은 사람끼리」
   ① 다트: 비껴 튕기면 옆으로 · 곧게 튕기면 0 · 추천 칸(남은 점수) · 301 대결 = 번갈아 3개 · 내가 0 이면 이김 · 상대가 먼저 0 이면 짐 · 혼자(상대 없음)도 됨
   ② 볼링: 굴러가는 동안 옆으로 밀면 휨 · 앞쪽보다 핀 가까이서 더 휨 · 휜 공 스트라이크 > 곧은 공 · 손가락으로도
   ③ 4줄 팡 둘이서: 번갈아 색 · 세로 4개 = 그 색 승리 · 연승·이긴 판 기록 안 바뀜   ④ 과일 새 그림 11개 × 표정 오류 없음"""
import asyncio, sys, os
os.environ["HY_REAL3D"]="1"; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from draw635 import boot
from playwright.async_api import async_playwright
STEP="""async (n)=>{ for(let i=0;i<n;i++){ MG.step(.05,false); await null; await null; } }"""
bad=[]
def ok(c,m):
    print(("OK  " if c else "BAD ")+m, flush=True)
    if not c: bad.append(m)
async def lob(pg,k):
    await pg.evaluate("()=>{ try{ if(MG.on) MG.exit(); }catch(e){} }"); await pg.wait_for_timeout(700); await pg.evaluate("(k)=>MG.lobby(k)",k)
    for _ in range(80):
        if await pg.evaluate("()=>!!(MG.on && MG.run && MG.run.ready)"): break
        await pg.wait_for_timeout(200)
    await pg.wait_for_timeout(400)
THROW="""async (o)=>{ const R=MG.run, B=R.bw, g=()=>{let s=0; for(let i=0;i<3;i++) s+=Math.random()*2-1; return s;}; let st=0, sum=0; for(let n=0;n<o.n;n++){ R.menuShow(); R.menuGo('bowl'); await null; R.throwBall(o.x+g()*.05, g()*.03, 11+g()*.6); let k=0; while(B.rolls.length<1 && k++<900){ if(o.sp && B.ph==='roll' && B.ball.position.z<-1) R.spin(o.sp+g()*.06); MG.step(.02,false); if(k%60===0) await null; } const v=B.rolls[0]|0; if(v===10) st++; sum+=v; if(B.rp) B.rp.t=B.rp.t1; } return [Math.round(st/o.n*100), +(sum/o.n).toFixed(1)]; }"""
async def main():
    async with async_playwright() as p:
        br=await p.chromium.launch(args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"]); ctx,pg,errs=await boot(br,"포포","SP757",vp={"width":390,"height":844},isle=False); E=pg.evaluate
        await lob(pg,"bowl")
        r=await E("()=>{ const f=n=>{ const g=MG.run.sug(n); return g.k+(g.n||''); }; return [301,60,57,40,36,17,50,45].map(f).join(' '); }"); ok(r.split()[:7]==["t20","t20","t19","d20","d18","s17","bull"], "① 추천 칸 %s"%r)
        r=await E("()=>{ let n=0; for(let l=2;l<=301;l++){ const g=MG.run.sug(l), p=MG.run.sugXY(g), s=MG.run.scoreAt(p[0],p[1]).s; if(s>l || s<=0) n++; } return n; }"); ok(r==0, "① 추천 칸은 늘 남은 점수를 안 넘음 (어긋남 %s)"%r)
        # 비껴 튕기기 — 손가락이 지나간 자리(12ms 마다)로 계산 (느린 시험 기계는 진짜 튕김이 늦어짐)
        r=await E("()=>{ const f=dx=>{ const T=MG.run.trail, n=performance.now(); T.length=0; for(let i=0;i<=7;i++) T.push({x:200+dx*i, y:500-i*15, t:n-84+i*12}); return +MG.run.flickSide().toFixed(2); }; return [f(0), f(1), f(8), f(-8)]; }")
        ok(r[0]==0 and r[1]<.03 and .1<r[2]<.5 and r[3]==-r[2], "① 곧게 = 0 · 살짝 비뚤면 거의 그대로 · 비껴 튕기면 옆으로 %s"%r)
        # 301 대결 — 내가 이김
        async def match(pts):
            await E("()=>{ const R=MG.run; R.fast=true; R.menuShow(); R.menuGo('dartL'); const r=JSON.parse(localStorage.getItem('hyeng_proto_spr')||'{}'); r.cupi=0; localStorage.setItem('hyeng_proto_spr',JSON.stringify(r)); R.A.go('cup'); }"); await E(STEP,4); i=0; turns=set()
            for _ in range(700):
                s=await E("()=>[MG.run.dt.turn, !!MG.run.dt.fly, MG.run.dt.clr, MG.run.dt.over, MG.run.dt.left, MG.run.dt.b.left]"); turns.add(s[0])
                if s[3]: break
                if not s[0] and not s[1] and not s[2]:
                    if pts=="win": await E("()=>{ const p=MG.run.sugXY(MG.run.sug(MG.run.dt.left)); MG.run.dart(p[0],p[1]); }")
                    else: await E("()=>MG.run.dart(1.3,1.3)")
                await E(STEP,2)
            await E(STEP,40); return s, turns, await E("()=>(document.querySelector('#mgUI .dtE.on')||{innerText:''}).innerText.replace(/\\s+/g,' ')")
        s,t,txt=await match("win"); ok(s[3]==1 and s[4]==0 and t<={0,1} and "이겼다" in txt and "16강" in txt, "① 대회 32강 이김 → 다음 16강 %s %s"%(s,txt[:60]))
        s,t,txt=await match("lose"); ok(s[3]==2 or (s[3]==1 and s[5]<s[4]), "① 다 빗나가면 짐 %s %s"%(s,txt[:50])); ok("릴리 승리" in txt and "다시 도전" in txt or "이겼다" in txt, "① 진 화면 글 %s"%txt[:50])
        await E("()=>{ MG.run.fast=false; (document.querySelector('#mgUI .puR')||{remove(){}}).remove(); MG.run.SET.vs='0'; MG.run.SET.bump=0; MG.run.SET.sph=9; }")
        c=await E(THROW,{"n":80,"x":0}); po=await E(THROW,{"n":80,"x":.16}); h=await E(THROW,{"n":80,"x":.58,"sp":-.68}); ok(h[0]>po[0]+8 and h[0]>c[0]+15 and h[1]>=9, "② 스트라이크: 곧게 가운데 %s%% · 곧게 포켓 %s%% · 휘어서 %s%%"%(c[0],po[0],h[0]))
        r=await E("""()=>{ const R=MG.run, B=R.bw; R.menuShow(); R.menuGo('bowl'); R.throwBall(0,0,11); let z1=null, v1=0; R.spin(1); while(B.ball.position.z>-3.4) MG.step(.01,false); v1=B.vx; while(B.ball.position.z>-9.4) MG.step(.01,false); return [v1, B.vx, B.ball.position.x]; }"""); ok(0<r[0]<.35 and r[1]>r[0]*3 and r[2]>.15, "② 앞쪽은 덜 · 핀 가까이서 더 휨 %s"%[round(x,2) for x in r])
        r=await E("""()=>{ const R=MG.run, B=R.bw; R.menuShow(); R.menuGo('bowl'); R.throwBall(.5,0,11); const H=document.querySelector('#mgUI .spHit'), ev=(t,x)=>H.dispatchEvent(new PointerEvent(t,{pointerId:9,bubbles:true,clientX:x,clientY:500,pointerType:'touch',isPrimary:true})); MG.step(.03,false); ev('pointerdown',250); ev('pointermove',190); for(let i=0;i<26;i++) MG.step(.03,false); const v=B.vx; ev('pointerup',190); return [B.spT, v]; }"""); ok(r[0]<-.5 and r[1]<-.2, "② 손가락으로 왼쪽 밀기 = 왼쪽으로 휨 %s"%r)
        await lob(pg,"c4"); w0=await E("()=>localStorage.getItem('hyeng_proto_c4r')"); await E("()=>{ MG.run.fast=true; MG.run.menuGo('duo'); }"); await E(STEP,40)
        for c_ in (3,2,3,2,3,2,3): await E("(c)=>MG.run.play(c)",c_); await E(STEP,6)
        r=await E("()=>[MG.run.over, MG.run.win&&MG.run.win.p, MG.run.mv.length]"); await E(STEP,30); tx=await E("()=>document.querySelector('#mgUI .puR').innerText.replace(/\\s+/g,' ')"); import json
        w1=await E("()=>localStorage.getItem('hyeng_proto_c4r')"); g=lambda s: {k:v for k,v in (json.loads(s) if s else {}).items() if k in("w","s","bs")}
        ok(r[0] and r[1] in (0,1) and r[2]==7 and ("빨강 승리" in tx or "노랑 승리" in tx), "③ 둘이서 세로 4개 = 승리 %s %s"%(r,tx[:50])); ok((g(w1).get("s") or 0)==(g(w0).get("s") or 0), "③ 연승 기록 그대로")
        await lob(pg,"fruit"); ok(not errs, "④ 과일 새 그림 · 오류 없음 %s"%errs[:2]); await br.close()
    print("\nFAIL" if bad else "\nPASS", len(bad)); sys.exit(1 if bad else 0)
asyncio.run(main())

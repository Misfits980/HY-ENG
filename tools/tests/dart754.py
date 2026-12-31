"""(v754 P6-0b) 🎯 다트 새 던지기 — 사용자: 「다트는 자기가 던진 방향 그대로 가서 bull 나오니까」
   ① 봇 4종 × 300개 (land() 계산 · 실제 던지기와 같은 식):
      가운데+아무 때나(세기 보통 σ.2) → BULL 이상 20~30% (예전 80%) · 잘함(떨림 작을 때 · 띠 가운데) ÷ 대충 ≥ 2 · 유치부 떨림 0.5배 · 띠 2배
   ② 세기: 띠 안 = 조금만 움직임 · 약하면 아래로 · 세면 위로 · 튕기지 않으면 약하게(아래)
   ③ 꾹 누르면 1.2초 뒤부터 떨림이 커짐(최대 2.4배)
   ④ 실제 화면: 손가락으로 위로 튕기기 → 날아감 · 세기 띠 표시 · 꾹 고리 · 라운드 목표 칩
   ⑤ 라운드 목표 보너스(트리플 20 +30 · 더블 +20 · 정확히 7 +15) · 3개 다 트리플 이상 +25
   ⑥ 🎯 301: 버스트(넘치면 라운드 무효) · 정확히 0 → 끝 · 기록 = 가장 적은 다트 수 · 예전 기록은 「예전」
   ⑦ 🪙 평균(가운데+아무 때나 9개) 6.5~8.5 (예전 ≈ 7.5) · 사진 390/820"""
import asyncio, sys, os, json, random, math
os.environ["HY_REAL3D"] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from draw635 import boot
from playwright.async_api import async_playwright
STEP = """async (n)=>{ for(let i=0;i<n;i++){ MG.step(.05,false); await null; await null; } }"""

SIM = """(o)=>{ const R=MG.run, N=o.n||300; let bull=0, sum=0, miss=0; const rnd=()=>Math.random();
  for(let i=0;i<N;i++){ const r=i%3, ph=[rnd()*6.3,rnd()*6.3,rnd()*6.3,rnd()*6.3,rnd()*6.3,rnd()*6.3]; let ax=0, ay=0, hold=.2+rnd()*1.8, t=rnd()*100, pow=1+(rnd()+rnd()+rnd()-1.5)*.4, kid=false;
    if(o.bot==='good'){ let bt=0, bv=9; for(let k=0;k<60;k++){ const tt=t+k*.02, w=R.wobAt(tt, .3, ph, R.AMP[r]); const m=Math.hypot(w[0],w[1]); if(m<bv){ bv=m; bt=tt; } } t=bt; hold=1.2; pow=1+(rnd()-.5)*.06; }
    if(o.bot==='sloppy'){ const a=rnd()*Math.PI*2, d=rnd()*.5; ax=Math.cos(a)*d; ay=Math.sin(a)*d; pow=.5+rnd()*1.1; }
    if(o.bot==='kid'){ kid=true; }
    const L=R.land({ax, ay, hold, t, pow, kid, r, ph}); if(L.sc.k==='bull') bull++; if(L.sc.k==='miss') miss++; sum+=L.sc.s; }
  return {bull:bull/N, avg:sum/N, miss:miss/N}; }"""

async def main():
    bad = []
    def ok(c, m):
        print(("OK  " if c else "BAD ") + m, flush=True)
        if not c: bad.append(m)
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        ctx, pg, errs = await boot(br, "포포", "DT754", vp={"width": 390, "height": 844}, isle=False)
        await pg.evaluate("()=>MG.lobby('bowl')")
        for _ in range(80):
            if await pg.evaluate("()=>!!(MG.on && MG.run && MG.run.ready)"): break
            await pg.wait_for_timeout(200)
        await pg.wait_for_timeout(500)
        E = pg.evaluate
        await E("()=>{ (document.querySelector('#mgUI .puR')||{remove(){}}).remove(); MG.run.menuGo('dart'); }"); await E(STEP, 4)
        # ① 봇
        S = {}
        for b in ("center", "good", "sloppy", "kid"):
            S[b] = await E(SIM, {"bot": b, "n": 600})
        print("   봇:", json.dumps(S))
        ok(0.04 <= S["center"]["bull"] <= 0.42, "① 가운데+아무 때나 BULL 이상 %.0f%% (예전 80%%)" % (S["center"]["bull"] * 100))
        # (v777) 판은 아무 데나 맞아도 평균 12점쯤이라 점수 배수로는 솜씨가 덜 보임 → 노린 한가운데를 맞힌 비율로 봄
        ok(S["good"]["avg"] >= 1.15 * S["sloppy"]["avg"] and S["good"]["bull"] >= 6 * max(.02, S["sloppy"]["bull"]), "① 잘함 평균 %.1f · 한가운데 %.0f%% / 대충 %.1f · %.0f%%" % (S["good"]["avg"], S["good"]["bull"]*100, S["sloppy"]["avg"], S["sloppy"]["bull"]*100))
        ok(S["kid"]["bull"] > S["center"]["bull"], "① 유치부 = 떨림 반 · 띠 2배 → 더 잘 맞음 %.2f > %.2f" % (S["kid"]["bull"], S["center"]["bull"]))
        r = await E("()=>{ const R=MG.run, A=.1, P=[0,0,0,0,0,0]; let m0=0, m1=0; for(let t=0;t<20;t+=.01){ const a=R.wobAt(t, 0, P, A), b=R.wobAt(t, 3, P, A); m0=Math.max(m0, Math.hypot(a[0],a[1])); m1=Math.max(m1, Math.hypot(b[0],b[1])); } return [m0, m1]; }")
        ok(2.2 < r[1] / r[0] < 2.6, "③ 꾹 3초 = 떨림 2.4배 %s" % r)
        # ② 세기
        r = await E("()=>{ const R=MG.run; return [R.powDy(1,0), R.powDy(1.03,0), R.powDy(.7,0), R.powDy(1.4,0), R.powDy(.5,2), R.powDy(1.1,2), R.powDy(1.1,2,true)]; }")
        ok(r[0] == 0 and 0 < r[1] < .04 and r[2] < -.1 and r[3] > .1 and r[4] < -.2 and r[5] > r[1] and r[6] < r[5], "② 띠 안 조금 · 약하면 아래 · 세면 위 · 3라운드 띠 좁음 · 유치부 넓음 %s" % [round(x, 3) for x in r])
        # ④ 실제 손가락으로 튕기기
        await E("()=>{ MG.run.fast=false; }")
        c = await E("()=>{ const t=MG.run.cam; const v=new THREE.Vector3(0,1.5,-5.2).project(t); return [(v.x+1)/2*innerWidth, (1-v.y)/2*innerHeight]; }")
        x0, y0 = c[0], c[1] + 70
        await pg.mouse.move(x0, y0); await pg.mouse.down(); await E(STEP, 3)
        held = await E("()=>[MG.run.dt.hold, !document.querySelector('#mgUI .spAim').classList.contains('idle'), getComputedStyle(document.querySelector('#mgUI .dtP.r')).display, getComputedStyle(document.querySelector('#mgUI .spPw')).display, document.querySelector('#mgUI .dtP.r').innerText]")
        ok(held[0] and held[1] and held[2] != "none" and held[3] != "none" and "트리플 20" in held[4], "④ 누르는 중 = 꾹 고리 · 세기 띠 · 1라운드 목표 「트리플 20」 %s" % held)
        await pg.screenshot(path=OUT + "dart754_hold390.png")
        await pg.mouse.up(); await E(STEP, 20)
        # 손가락 튕기기 = 페이지 안에서 12ms 간격 진짜 포인터 글 (자동 시험 마우스는 한 번 움직이는 데 0.1초 넘게 걸려 튕김이 안 됨)
        await E("""async ([x,y])=>{ const H=document.querySelector('#mgUI .spHit'), ev=(t,yy)=>H.dispatchEvent(new PointerEvent(t,{pointerId:7, bubbles:true, clientX:x, clientY:yy, pointerType:'touch', isPrimary:true}));
            const sl=ms=>new Promise(z=>setTimeout(z,ms)); ev('pointerdown', y); for(let i=0;i<20;i++){ MG.step(.03,false); await sl(10); }
            for(let i=1;i<=7;i++){ ev('pointermove', y-i*15); await sl(12); } ev('pointerup', y-105); }""", [x0, y0])
        await pg.wait_for_timeout(50)
        r = await E("()=>[MG.run.dt.pw && +MG.run.dt.pw.p.toFixed(2), !!MG.run.dt.fly]")
        ok(r[0] is not None and r[1], "④ 손가락으로 떼면 날아감 · 세기 표시 %s" % r)
        fp = await E("()=>{ const T=MG.run.trail, n=performance.now(); T.length=0; for(let i=0;i<=7;i++) T.push({x:0, y:500-i*15, t:n-84+i*12}); return +(MG.run.flickPow()).toFixed(3); }")
        ok(abs(fp - 105 / 84 * 1000 / 844) < 0.05, "④ 세기 = 마지막 80ms 위로 빠르기(화면/초) %s ≈ %.3f" % (fp, 105 / 84 * 1000 / 844))
        await pg.screenshot(path=OUT + "dart754_flick390.png")
        for _ in range(120):
            if await E("()=>!MG.run.dt.fly"): break
            await E(STEP, 2)
        # 튕기지 않고 떼기 = 약하게
        await E(STEP, 30)
        await pg.mouse.move(x0, y0); await pg.mouse.down(); await E(STEP, 2); await pg.mouse.up()
        r = await E("()=>[MG.run.dt.pw && MG.run.dt.pw.p, document.querySelector('#mgUI .spSay').innerText]")
        ok(r[0] == 0.5 and "튕기" in r[1], "② 그냥 떼면 약하게 + 안내 %s" % r)
        await E("()=>{ MG.run.fast=true; }"); await E(STEP, 40)
        # ⑤ 목표 보너스: 새 판
        await E("()=>{ MG.run.menuShow(); MG.run.menuGo('dart'); }"); await E(STEP, 4)
        seq = [(0, .6), (0, .3), (.3, 0), (0, .98), (0, .3), (0, .3)]
        for (x, y) in seq:
            for _ in range(120):
                if await E("()=>!MG.run.dt.fly && !MG.run.dt.clr && !MG.run.dt.turn"): break
                await E(STEP, 2)
            await E("([x,y])=>MG.run.dart(x,y)", [x, y])
        await E(STEP, 20)
        r = await E("()=>[MG.run.dt.rb, MG.run.dt.sum]")
        ok(r[0][0] == 30 and r[0][1] == 20, "⑤ 1라운드 트리플 20 +30 · 2라운드 더블 +20 %s" % r)
        # ⑥ 301
        await E("()=>{ localStorage.setItem('hyeng_proto_spr', JSON.stringify({dt:222})); MG.run.menuShow(); }"); await E(STEP, 2)
        menu = await E("()=>[...document.querySelectorAll('#mgUI .hbL [data-m]')].map(b=>b.dataset.m+':'+b.innerText.replace(/\\s+/g,' ')).join(' | ')")
        ok("dartL" in menu, "⑥ 메뉴: 다트 칸 %s" % menu[:160])
        await E("()=>MG.run.menuGo('dartL')"); await E(STEP, 2); menu = await E("()=>document.querySelector('#mgUI .dtL').innerText.replace(/\\s+/g,' ')")
        ok("301 연습" in menu and "예전 222" in menu, "⑥ (v777) 다트 첫 화면: 301 연습 · 예전 기록 「예전 222」 %s" % menu[:160])
        await E("()=>MG.run.menuGo('d301')"); await E(STEP, 4)
        # 60·60·60 = 180 → 121 / 60·60·60 → 버스트(-59) → 121 그대로 / 60 → 61, 25 → 36, 36? 50+? 정확히: 아래 순서
        # (v757) 꽂힌 다트를 정통으로 맞히면 옆으로 튕기므로 트리플 20 안에서 자리를 조금씩 나눠 던짐
        T1, T2, T3 = (0, .605), (-.04, .604), (.04, .604)
        plan = [T1, T2, T3,         # 180 → 121
                T1, T2, T3,         # 121-60=61 → 1 → -59 버스트 → 121
                T1, T2, (0, 0)]     # 61 → 1 → (50 버스트) → 121
        for (x, y) in plan:
            for _ in range(120):
                if await E("()=>!MG.run.dt.fly && !MG.run.dt.clr && !MG.run.dt.turn"): break
                await E(STEP, 2)
            await E("([x,y])=>MG.run.dart(x,y)", [x, y])
        await E(STEP, 20)
        r = await E("()=>[MG.run.dt.left, MG.run.dt.n, MG.run.dt.rnd.filter(q=>q.bust).length]")
        ok(r[0] == 121 and r[1] == 9 and r[2] >= 2, "⑥ 301 버스트 = 라운드 무효 (남은 121) %s" % r)
        # 121 → 60(61) → 50(11) → 11 = 싱글 11
        fin = [(0, .6), (0, 0)]
        for (x, y) in fin:
            for _ in range(120):
                if await E("()=>!MG.run.dt.fly && !MG.run.dt.clr && !MG.run.dt.turn"): break
                await E(STEP, 2)
            await E("([x,y])=>MG.run.dart(x,y)", [x, y])
        a11 = await E("()=>{ const R=MG.run; for(let a=0;a<6.3;a+=.01){ const x=Math.sin(a)*.4, y=Math.cos(a)*.4; const s=R.scoreAt(x,y); if(s.k==='s' && s.n===11) return [x,y]; } return null; }")
        for _ in range(120):
            if await E("()=>!MG.run.dt.fly && !MG.run.dt.clr && !MG.run.dt.turn"): break
            await E(STEP, 2)
        await E("([x,y])=>MG.run.dart(x,y)", a11); await E(STEP, 60)
        r = await E("()=>{ const el=document.querySelector('#mgUI .dtE.on'); return [MG.run.dt.left, MG.run.dt.n, JSON.parse(localStorage.getItem('hyeng_proto_spr')||'{}').d301, el?el.innerText.replace(/\\s+/g,' ').slice(0,80):'']; }")
        ok(r[0] == 0 and r[1] == 12 and r[2] == 12 and "12" in r[3], "⑥ 301 → 0 · 다트 12개 · 기록 d301=12 %s" % r)
        await pg.screenshot(path=OUT + "dart754_301end390.png")
        # ⑦ 🪙 평균 (가운데+아무 때나 · 9개)
        coins = await E("""()=>{ const R=MG.run; let c=0; const G=400; for(let g=0;g<G;g++){ let s=0; for(let i=0;i<9;i++){ const r=Math.floor(i/3); const L=R.land({ax:0, ay:0, hold:.2+Math.random()*1.8, t:Math.random()*100, pow:1+(Math.random()+Math.random()+Math.random()-1.5)*.4, r, ph:[0,1,2,3,4,5].map(()=>Math.random()*6.3)}); s+=L.sc.s; if(r===0 && L.sc.k==='t' && L.sc.n===20) s+=0; } c+= s>=150?9:s>=85?7:s>=50?5:3; } return c/G; }""")
        ok(6.5 <= coins <= 8.5, "⑦ 🪙 평균 %.2f (예전 ≈ 7.5)" % coins)
        ok(not errs, "오류 없음 %s" % errs[:5])
        await ctx.close()
        # 패드 사진
        ctx, pg, errs = await boot(br, "포포", "DT754P", vp={"width": 820, "height": 1180}, isle=False)
        await pg.evaluate("()=>MG.lobby('bowl')")
        for _ in range(80):
            if await pg.evaluate("()=>!!(MG.on && MG.run && MG.run.ready)"): break
            await pg.wait_for_timeout(200)
        await pg.wait_for_timeout(500)
        await pg.screenshot(path=OUT + "dart754_menu820.png")
        await pg.evaluate("()=>{ (document.querySelector('#mgUI .puR')||{remove(){}}).remove(); MG.run.menuGo('dart'); }"); await pg.evaluate(STEP, 4)
        c = await pg.evaluate("()=>{ const t=MG.run.cam; const v=new THREE.Vector3(0,1.5,-5.2).project(t); return [(v.x+1)/2*innerWidth, (1-v.y)/2*innerHeight]; }")
        await pg.mouse.move(c[0] + 30, c[1] + 70); await pg.mouse.down()
        await pg.evaluate(STEP, 48)
        r = await pg.evaluate("()=>[document.querySelector('#mgUI .spAim').classList.contains('hot'), MG.run.dt.ht]")
        ok(r[0], "④ 패드: 1.9초 넘게 꾹 = 원이 빨강(손 떨림 커짐) %s" % r)
        await pg.screenshot(path=OUT + "dart754_hold820.png")
        await pg.mouse.up()
        ok(not errs, "패드 오류 없음 %s" % errs[:5])
        await ctx.close(); await br.close()
    print("\n결과:", "모두 통과 ✅" if not bad else "실패 %d개 ❌" % len(bad))
    for b in bad: print("BAD", b)
    sys.exit(1 if bad else 0)

asyncio.run(main())

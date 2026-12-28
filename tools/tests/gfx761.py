"""(v761) 사용자: 「나머지들은 좀 바꿔보고 qa까지 돌려줘」 — 과일 합치기 · 4줄 팡 · 컬러팡 · 볼링 · 다트 겉모습만 바꿈
   ① 다섯 게임이 그림 오류 없이 켜짐 (휴대폰 · 학원 아이패드) · 그리는 횟수가 크게 안 늘어남
   ② 규칙 값이 그대로 (과일 크기·상자·점수 / 판 7×6·놓이는 자리 / 핀 자리·공 / 다트 점수판)
   ③ 오렌지 안에 옛 오렌지가 또 그려지지 않음 (꼭지 별 함수가 없던 것)
   ④ 과일 상자 크기가 v760 보다 작아지지 않음 · 나무틀이 상자에 붙어 있음
   ⑤ 다트 큰 글자가 화면 밖으로 안 잘리고 안내 글과 안 겹침 (전엔 패드 4가지 · 가로 휴대폰에서 잘림)
   ⑥ 그림 도구(MGX)가 없거나 그림 한 장이 안 돼도 게임은 켜짐
   ⑦ 들어갔다 나오기를 되풀이해도 그림 메모리가 안 쌓임"""
import asyncio, sys, os
os.environ["HY_REAL3D"] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from draw635 import boot
from playwright.async_api import async_playwright
bad = []
def ok(c, m):
    print(("OK  " if c else "BAD ") + m, flush=True)
    if not c: bad.append(m)
GO = {"fruit": "()=>{ MG.run.begin(); for(let i=0;i<90;i++) MG.step(.03,false); }", "c4": "()=>{ MG.run.menuGo('easy'); for(let i=0;i<40;i++) MG.step(.03,false); }", "card": "()=>{ MG.run.menuGo('solo'); for(let i=0;i<60;i++) MG.step(.03,false); }",
      "bowl": "()=>{ MG.run.menuGo('bowl'); for(let i=0;i<40;i++) MG.step(.03,false); }", "dart": "()=>{ MG.run.menuGo('dart'); for(let i=0;i<40;i++) MG.step(.03,false); }"}
CALLS = {"fruit": 5, "c4": 330, "card": 260, "bowl": 100, "dart": 60}
BOX = {(390, 844): 350, (375, 667): 262, (360, 740): 316, (768, 954): 472, (820, 1180): 638, (1180, 820): 374, (844, 390): 228}
async def enter(pg, g):
    k = "bowl" if g == "dart" else g
    await pg.evaluate("()=>{ if(MG.on) MG.exit(); }"); await pg.wait_for_function("()=>!MG.on", timeout=20000); await pg.wait_for_timeout(300); await pg.evaluate("(k)=>{ MG.enter(k,{}); }", k)   # (v762) 다 나간 다음 들어감 (기기가 바쁘면 0.6초로 모자람)
    await pg.wait_for_function("(k)=>MG.on && MG.k===k && MG.run && MG.run.ready", arg=k, timeout=40000); await pg.wait_for_timeout(500)
async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        for vp in ((390, 844), (768, 954)):
            ctx, pg, errs = await boot(br, "포포", "GFX761", vp={"width": vp[0], "height": vp[1]}, isle=False)
            pg.on("console", lambda m: errs.append(m.text[:200]) if ("MGX" in m.text or "MG " in m.text and m.type in ("error", "warning")) else None)
            for g in GO:
                await enter(pg, g); await pg.evaluate(GO[g]); await pg.wait_for_timeout(300)
                c = await pg.evaluate("()=>{ renderer.info.autoReset=false; renderer.info.reset(); MG.step(.001,true); const n=renderer.info.render.calls; renderer.info.autoReset=true; return n; }")
                ok(not errs and c <= CALLS[g], f"① {vp[0]}×{vp[1]} {g} 켜짐 · 그리기 {c}번(≤{CALLS[g]}) · 오류 {errs[:2]}")
                if vp[0] == 768 and g == "fruit":
                    r = await pg.evaluate("()=>MG.run.FR.map(f=>f[2])"); ok(len(r) == 11 and r == sorted(r), f"② 과일 11단계 크기 {r}")
                    r = await pg.evaluate("""()=>{ const R=MG.run, cv=document.querySelector('#mgUI .frBox canvas'), g=cv.getContext('2d'), s=cv.width/600; R.B.length=0; R.B.push({id:9001,x:300,y:600,vx:0,vy:0,r:R.FR[4][2],lv:4,a:0,age:0,sc:1}); MG.step(.0001,true);
                        const r=R.FR[4][2]*s, d=g.getImageData(300*s-r*.5,600*s,r,r*.6).data; let red=0; for(let i=0;i<d.length;i+=4) if(d[i]>110&&d[i]<175&&d[i+1]<70&&d[i+2]>40&&d[i+2]<100) red++; return +(red/(d.length/4)).toFixed(3); }""")
                    ok(r > .02, f"③ 오렌지 = 새 얼굴(벌린 입) 하나 — 입 색 비율 {r}")
                if vp[0] == 768 and g == "c4":
                    r = await pg.evaluate("()=>{ const R=MG.run; for(let i=0;i<300 && (R.turn!==R.me||R.falling);i++) MG.step(.05,false); const n=R.mv.length; R.play(0); for(let i=0;i<60;i++) MG.step(.03,false); const m=R.board.children.filter(o=>o.isGroup).map(o=>[+o.position.x.toFixed(2),+o.position.y.toFixed(2)]); return [R.bd.length, R.bd[0].length>0, R.mv[n], m.some(q=>q[0]===-3 && q[1]===.9), +R.board.scale.x.toFixed(3)]; }")
                    ok(r[0] == 7 and r[1] and r[2] == 0 and r[3] and r[4] == .13, f"② 4줄 팡 판 일곱 줄 · 왼쪽 아래 칸에 놓임 {r}")
                if vp[0] == 768 and g == "bowl":
                    r = await pg.evaluate("()=>[MG.run.pins.map(p=>[+p.hx.toFixed(2),+p.hz.toFixed(2)]), MG.run.bw.ball.geometry.parameters.radius]")
                    ok(r[0] == [[0, -10.3], [-.25, -10.75], [.25, -10.75], [-.5, -11.2], [0, -11.2], [.5, -11.2], [-.75, -11.65], [-.25, -11.65], [.25, -11.65], [.75, -11.65]] and r[1] == .24, f"② 핀 10개 자리 · 공 크기 {r[1]}")
                if vp[0] == 768 and g == "dart":
                    r = await pg.evaluate("()=>[[0,0],[0,.06],[0,.605],[0,.975],[0,.8],[.9,0],[0,1.1]].map(q=>{ const s=MG.run.scoreAt(q[0],q[1]); return s?s.s:0; })"); ok(r == [50, 25, 60, 40, 20, 6, 0], f"② 다트 점수 {r}")
            await ctx.close()
        for (w, h), old in BOX.items():
            ctx, pg, errs = await boot(br, "포포", "GFX761", vp={"width": w, "height": h}, isle=False)
            await enter(pg, "fruit"); await pg.evaluate("()=>{ MG.run.begin(); for(let i=0;i<130;i++) MG.step(.03,i%4===0); }"); await pg.wait_for_timeout(300)
            r = await pg.evaluate("()=>{ for(let i=0;i<70;i++) MG.step(.02,true); const c=document.querySelector('#mgUI .frBox canvas').getBoundingClientRect(), q=document.querySelector('#mgUI .frFr').getBoundingClientRect(); return [Math.round(c.width), Math.round(Math.abs(q.left+35-c.left)+Math.abs(q.top+35-c.top)+Math.abs(q.right-35-c.right)+Math.abs(q.bottom-35-c.bottom))]; }")
            ok(r[0] >= old - 1 and r[1] <= 3, f"④ {w}×{h} 과일 상자 {r[0]} (v760 {old}) · 나무틀 어긋남 {r[1]}")
            await enter(pg, "dart"); await pg.evaluate(GO["dart"])
            r = await pg.evaluate("()=>{ const b=document.querySelector('#mgUI .spBig'), s=document.querySelector('#mgUI .spSay').getBoundingClientRect(); b.style.transition='none'; MG.run.dart(.3,.4); for(let j=0;j<24;j++) MG.step(.03,false); b.innerHTML='EIGHTEEN!<small>18점</small>'; b.classList.add('on'); const q=b.getBoundingClientRect(); return [Math.round(q.left),Math.round(q.right),Math.round(q.bottom),Math.round(s.top),Math.round(s.left)]; }")
            ok(r[0] >= 0 and r[1] <= w and (r[2] <= r[3] or r[1] <= r[4]), f"⑤ {w}×{h} 다트 큰 글자 {r[0]}~{r[1]} 아래 {r[2]} · 안내 글 위 {r[3]}")
            await ctx.close()
        for nm, brk in (("도구 없음", "()=>{ delete window.MGX; }"), ("그림 한 장 실패", "()=>{ window.MGX.planks=()=>{ throw new Error('x'); }; window.MGX.wall=()=>{ throw new Error('x'); }; }")):
            ctx, pg, errs = await boot(br, "포포", "GFX761", vp={"width": 390, "height": 844}, isle=False); await pg.evaluate("()=>MG.need('fruit')"); await pg.evaluate(brk); r = []
            for g in GO:
                try: await enter(pg, g); await pg.evaluate(GO[g]); await pg.evaluate("()=>MG.step(.02,true)"); r.append(g)
                except Exception as e: r.append("!" + g + str(e)[:80])
            er = [e for e in errs if "MGX" not in e]; ok(r == list(GO) and not er, f"⑥ {nm} → 그래도 켜짐 {r} {er[:2]}"); await ctx.close()
        ctx, pg, errs = await boot(br, "포포", "GFX761", vp={"width": 390, "height": 844}, isle=False); m = {}
        for g in ("card", "c4", "bowl", "fruit"):
            for rd in range(8):
                await enter(pg, g); await pg.evaluate(GO[g]); await pg.evaluate("()=>MG.step(.02,true)"); await pg.evaluate("()=>MG.exit()"); await pg.wait_for_function("()=>!MG.on", timeout=20000); await pg.wait_for_timeout(1500)
                m.setdefault(g, []).append(await pg.evaluate("()=>[renderer.info.memory.textures, renderer.info.memory.geometries]"))
        lo = lambda v, k: min(x[k] for x in v)   # 버리는 때가 조금씩 달라 오르내림 (v760 도 50~150) → 가장 낮은 값끼리 비교
        d = {g: [lo(v[4:], 0) - lo(v[:4], 0), lo(v[4:], 1) - lo(v[:4], 1)] for g, v in m.items()}   # (v762) 컬러팡은 50 ↔ 125 를 오르내림(v760 도) → 네 번씩 · 쌓이면(판마다 20개쯤) 80 넘게 늘어 잡힘
        ok(all(x[0] <= 4 and x[1] <= 40 for x in d.values()), f"⑦ 여덟 번 드나든 뒤 늘어난 [무늬, 도형] {d}"); await ctx.close()
        await br.close()
    print("실패", len(bad), bad)
    sys.exit(1 if bad else 0)
if __name__ == "__main__": asyncio.run(main())

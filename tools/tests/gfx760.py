"""(v760) 사용자: 「물총게임이랑 그림 그리기도 그래픽만 올리면 좋다」 — 겉모습만 바뀌고 규칙은 그대로인지
   ① 물총 맵 3개: 부딪힘 상자 · 분수 발판 · 나오는 자리 · 무기 값 = v757 과 같은 지문
   ② 무늬 · 벽화 · 바닥 그늘 · 스티커가 있음 · 그림 오류 0 · 그리는 횟수가 크게 안 늘어남
   ③ 물 쏘면 물기둥이 보이고 다 쏘면 남지 않음
   ④ 그림 맞히기: 종이(칠판)가 v757 보다 작아지지 않음 (휴대폰 · 학원 아이패드 · 큰 패드 · 가로) · 단추가 화면 안
   ⑤ 크레용이 손을 따라오고 떼면 사라짐 · 종이에 그리기는 그대로"""
import asyncio, sys, os, hashlib
os.environ["HY_REAL3D"] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from draw635 import boot, menu
from playwright.async_api import async_playwright
bad = []
def ok(c, m):
    print(("OK  " if c else "BAD ") + m, flush=True)
    if not c: bad.append(m)
SIG = {"pool": "6698aaa7e15a", "sand": "8f25344c29c1", "toy": "1f7f6b8087e0"}
PAPER = {(390, 844): 359, (375, 667): 155, (360, 740): 252, (768, 954): 658, (768, 1024): 748, (820, 1180): 800, (1180, 820): 798, (844, 390): 434}
async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        ctx, pg, errs = await boot(br, "포포", "GFX760", vp={"width": 768, "height": 954}, isle=False)
        pg.on("console", lambda m: errs.append(m.text[:160]) if ("arena gfx" in m.text or "scenery" in m.text or "WebGL" in m.text and m.type == "error") else None)
        await pg.evaluate("()=>MG.enter('arena',{md:'gun'})"); await pg.wait_for_timeout(2500)
        for m in ("pool", "sand", "toy"):
            r = await pg.evaluate("""(m)=>{ const R=MG.run; R.setMap(m); const f=x=>+x.toFixed(4); const S=JSON.stringify([R.BOX.map(b=>[b.x0,b.x1,b.y0,b.y1,b.z0,b.z1].map(f)), R.PADS, R.SPAWN, R.WP]); MG.step(.016,true);
                let tx=0, mul=0, tri=0, n=0; R.scene.traverse(o=>{ if(!o.isMesh || o.isInstancedMesh || !o.material || !o.geometry.attributes.position) return; if(o.material.blending===THREE.MultiplyBlending) mul++; if(o.material.map && o.geometry.attributes.position.count>60) tx++; });
                renderer.info.autoReset=false; let mx=0; for(let i=0;i<6;i++){ R.cam.position.set(0,6,0); R.cam.rotation.set(0,i*1.05,0); R.cam.updateMatrixWorld(); renderer.info.reset(); MG.draw(R.scene, R.cam); mx=Math.max(mx, renderer.info.render.calls); } renderer.info.autoReset=true; return {S, tx, mul, mx}; }""", m)
            sg = hashlib.md5(r["S"].encode()).hexdigest()[:12]
            ok(sg == SIG[m], f"① {m} 상자·발판·자리·무기 = v757 그대로 {sg}")
            ok(r["tx"] >= 3 and r["mul"] == 1, f"② {m} 무늬 덩어리 {r['tx']} · 바닥 그늘 {r['mul']}")
            ok(r["mx"] <= 60, f"② {m} 맵 그리는 횟수 {r['mx']} (60 아래)")
        r = await pg.evaluate("""()=>{ const R=MG.run; R.setMap('pool'); R.beginSolo(); for(let i=0;i<200 && R.phase!=='play';i++) MG.step(.05,false); for(let i=0;i<120 && R.time.cd>0;i++) MG.step(.05,false); const I=MG.I; const quiet=()=>R.ACT.forEach(a=>{ if(a.bot){ a.alive=false; a.resp=999; } }); quiet(); for(let i=0;i<40;i++) MG.step(.05,false); R.me.p.set(-6,0,13.5); R.me.yaw=-.1; R.me.pitch=0; R.me.cd=0; I.fire=1; let mx=0; for(let i=0;i<30;i++){ MG.step(.02,false); mx=Math.max(mx,R.STRN); } I.fire=0; for(let i=0;i<60;i++) MG.step(.05,false); let left=0; R.scene.traverse(o=>{ if(o.isInstancedMesh && o.geometry.type==='CylinderGeometry') left+=o.count; }); return [mx, R.STRN]; }""")
        ok(r[0] > 0 and r[1] == 0, f"③ 물기둥 나옴 · 남지 않음 {r}")
        ok(not errs, f"② 물총 오류 0 {errs[:3]}")
        await ctx.close()
        for (w, h), old in PAPER.items():
            ctx, pg, errs = await boot(br, "포포", "GFX760", vp={"width": w, "height": h}, isle=False); await menu(pg)
            await pg.evaluate("()=>{ MG.run.menuGo('sketch'); }"); await pg.evaluate("()=>document.querySelector('#mgUI [data-p=\"0\"]').click()"); await pg.wait_for_timeout(500)
            r = await pg.evaluate("""()=>{ for(let i=0;i<14;i++) MG.step(.02,false); const c=document.querySelector('#mgUI .dwBd canvas').getBoundingClientRect(); let o=[]; document.querySelectorAll('#mgUI .dwTl:not(.dwPr) button,#mgUI .dwTl:not(.dwPr) label').forEach(b=>{ const r=b.getBoundingClientRect(); if(r.width<2) return; if(r.right>innerWidth+1||r.left<-1||r.bottom>innerHeight+1) o.push(b.className); }); return [Math.round(c.width), o, c.left, c.top, c.width, c.height]; }""")
            ok(r[0] >= old - 1 and not r[1], f"④ {w}×{h} 종이 {r[0]} (v757 {old}) · 화면 밖 단추 {r[1]}")
            if (w, h) == (768, 954):
                X = lambda u: r[2] + r[4] * u; Y = lambda v: r[3] + r[5] * v
                await pg.mouse.move(X(.3), Y(.4)); await pg.mouse.down()
                for k in range(8): await pg.mouse.move(X(.3 + .05 * k), Y(.4 + .02 * k))
                q = await pg.evaluate("()=>{ const e=document.querySelector('#mgUI .dwPen'), b=e.getBoundingClientRect(); return [e.classList.contains('on'), b.left, b.bottom, getComputedStyle(e).pointerEvents, MG.run.px(400,320)]; }")
                ok(q[0] and abs(q[1] - X(.65)) < 6 and abs(q[2] - Y(.54)) < 6 and q[3] == "none", f"⑤ 크레용 끝 = 그리는 자리 {q[:3]} ({X(.65):.0f},{Y(.54):.0f})")
                await pg.mouse.up(); await pg.evaluate("()=>{ for(let i=0;i<20;i++) MG.step(.05,false); }")
                ok(await pg.evaluate("()=>!document.querySelector('#mgUI .dwPen').classList.contains('on')"), "⑤ 떼면 사라짐")
                n = await pg.evaluate("()=>{ const c=document.querySelector('#mgUI .dwBd canvas'), d=c.getContext('2d').getImageData(0,0,1000,750).data; let n=0; for(let i=0;i<d.length;i+=4) if(d[i]<120) n++; return n; }")
                ok(n > 1500, f"⑤ 종이에 그려짐 {n}")
            ok(not errs, f"④ {w}×{h} 오류 0 {errs[:2]}"); await ctx.close()
        await br.close()
    print("BAD:", len(bad)); sys.exit(1 if bad else 0)
if __name__ == "__main__": asyncio.run(main())

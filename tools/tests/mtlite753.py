"""(v753) 🐢 My Town 가볍게(0-4) — 진짜 3D
   ①~③ 친구·나 낮은 도형 · 먼 친구 테두리 (P0b-8 에서 함께 넣음)
   ④ 지금 없는 곳은 장면에서 뗌(placeShow · placeSync) — 섬에 있을 때 scene 에 방·마당·옛 마을·광산·타워 묶음 없음 · 집에 들어가면 섬 묶음 없음
      · 돌아오면 다시 붙고 바로 툰 재질(userData.toon) + 바로 맞는 자리(떨어져 있는 동안 넣은 물건도) · 타워(떨어져 있을 때 지은 것)도 바로 툰
      · visible 은 예전처럼 「지금 여기」만 · ?lite=0 이면 모두 붙어 있음(예전 그대로)
   ⑤ 가림 검사 · 이름표 = 안 움직이면 건너뜀 (P0b-6)"""
import asyncio, sys, os
os.environ["HY_REAL3D"]="1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from fakefb import fake
from playwright.async_api import async_playwright
D=OUT+"mtlite753"+os.sep; os.makedirs(D, exist_ok=True)
# 여섯 묶음이 장면에 붙어 있는지 · 보이는지 · 장면 안 같은 묶음 수(두 번 붙지 않음)
GS="""()=>{ const G={room:roomG, yard:yardG, village:villageG, mine:mineG, tower:towerG, isle:ISLE.G}, at={}, vis={}; let dup=0;
  for(const k in G){ at[k]=G[k].parent===scene; vis[k]=!!G[k].visible; if(scene.children.filter(c=>c===G[k]).length>1) dup++; }
  let nodes=0; scene.traverse(()=>nodes++); return {pl:HOUSE.place(), at, vis, dup, nodes}; }"""
# 툰이 안 된 표준 재질 수 (TOON.mat 이 고르는 것과 같은 기준)
RAW="(g)=>{ let n=0; g.traverse(o=>{ if(!o.isMesh || !o.material) return; (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{ if(m && m.isMeshStandardMaterial && !m.userData.toon) n++; }); }); return n; }"
async def main():
    bad=[]; errs=[]
    def ok(c,m):
        print(("OK  " if c else "BAD ")+m, flush=True)
        if not c: bad.append(m)
    async with async_playwright() as p:
        br=await p.chromium.launch(args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        async def kid(q="?isle=1"):
            ctx=await br.new_context(viewport={"width":820,"height":1180}, device_scale_factor=1, has_touch=True, service_workers="block")
            pg=await ctx.new_page(); pg.set_default_timeout(150000); pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
            await pg.route("**/*", fake); await pg.goto(ORIGIN+"proto/house.html"+q); await pg.wait_for_timeout(300)
            await pg.evaluate("()=>{ Object.keys(localStorage).filter(k=>k.startsWith('hyeng_')).forEach(k=>localStorage.removeItem(k)); localStorage.setItem('hyeng_proto_code', JSON.stringify('QA753')); localStorage.setItem('hyeng_nick','토토'); localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99})); }")
            await pg.reload(); await pg.wait_for_timeout(2200); return pg, ctx
        async def wait_at(pg, k):
            for _ in range(240):
                try:
                    if await pg.evaluate("(k)=>HOUSE.place()===k && !HOUSE.trip().busy", k): break
                except Exception: pass
                await pg.wait_for_timeout(250)
            await pg.wait_for_timeout(600)
        def only(r, k, key="at"):
            return [n for n,v in r[key].items() if v]==[k]
        # ── ④ 가볍게(기본) — PC 크롬
        A,ca=await kid()
        r=await A.evaluate(GS)
        ok(r["pl"]=="room" and only(r,"room") and only(r,"room","vis") and r["dup"]==0, f"④ 처음(방) = 방 묶음만 장면에 붙음 · 보이는 것도 방만 {r['at']} {r['vis']}")
        await A.evaluate("()=>{ window.__sh=[]; const o=ISLE.show; ISLE.show=function(on){ try{ if(on) window.__sh.push({at:ISLE.G.parent===scene, raw:(%s)(ISLE.G)}); }catch(e){ window.__sh.push({err:String(e)}); } return o.apply(this, arguments); }; }" % RAW)
        await A.evaluate("()=>ISLE.enter()"); await wait_at(A, "isle")
        r=await A.evaluate(GS); sh=await A.evaluate("()=>window.__sh.slice(-1)[0]||null"); nIsle=r["nodes"]
        ok(only(r,"isle") and only(r,"isle","vis") and r["dup"]==0, f"④ 섬 = 섬 묶음만 붙음(방·마당·옛 마을·광산·타워 없음) · 보이는 것도 섬만 {r['at']} {r['vis']}")
        ok(bool(sh) and sh.get("at") and sh.get("raw")==0, f"④ 섬에 들어간 바로 그때(ISLE.show) 섬 묶음 = 붙어 있고 툰 안 된 재질 0 {sh}")
        cell=await A.evaluate("()=>{ const h=HOUSE.hero(); return [h.cx, h.cz]; }")
        await A.evaluate("()=>HOUSE.go('room')"); await wait_at(A, "room")
        r=await A.evaluate(GS)
        ok(only(r,"room") and not r["at"]["isle"] and not r["vis"]["isle"] and r["dup"]==0, f"④ 집에 들어가면 섬 묶음 = 장면에서 빠짐 · 방만 {r['at']}")
        # 떨어져 있는 동안 섬에 새 물건을 넣음 → 돌아온 바로 그때 툰 + 맞는 자리
        await A.evaluate("""()=>{ const m=new THREE.Mesh(new THREE.BoxGeometry(.3,.3,.3), new THREE.MeshStandardMaterial({color:0xff00ff})); m.name='qa753probe'; m.position.set(5,.5,7); ISLE.G.add(m); window.__pb=m;
            const o=ISLE.show; ISLE.show=function(on){ try{ if(on){ const e=window.__pb.matrixWorld.elements, gp=ISLE.G.position; window.__pr={toon:window.__pb.material.userData.toon||0, x:+(e[12]-gp.x).toFixed(3), z:+(e[14]-gp.z).toFixed(3), at:ISLE.G.parent===scene, frame:TOON.n}; } }catch(err){ window.__pr={err:String(err)}; } return o.apply(this, arguments); }; }""")
        await A.evaluate("(c)=>HOUSE.go('isle', c)", cell); await wait_at(A, "isle")
        pr=await A.evaluate("()=>window.__pr||null"); r=await A.evaluate(GS)
        ok(bool(pr) and pr.get("at") and pr.get("toon")==1 and pr.get("x")==5 and pr.get("z")==7, f"④ 돌아온 바로 그때: 섬 묶음 다시 붙음 · 없을 때 넣은 물건도 툰 · 자리 맞음(5,7) {pr}")
        ok(only(r,"isle") and only(r,"isle","vis") and r["dup"]==0, f"④ 다시 섬 = 섬 묶음만 (두 번 붙지 않음) {r['at']}")
        await A.evaluate("()=>{ const m=window.__pb; ISLE.G.remove(m); m.geometry.dispose(); m.material.dispose(); }")
        # 마당 · 옛 마을 · 광산 = 그곳 묶음만 · 타워(떨어져 있을 때 지음) = 바로 툰
        for k in ["yard", "village", "mine"]:
            await A.evaluate("(k)=>HOUSE.go(k)", k); await wait_at(A, k); r=await A.evaluate(GS)
            ok(only(r,k) and only(r,k,"vis") and r["dup"]==0, f"④ {k} = {k} 묶음만 붙음 · 보임 {r['at']}")
        await A.evaluate("()=>{ HOUSE.setWx(false); HOUSE.TW.seed='2026-10-07'; const o=ISLE.show; ISLE.show=function(on){ try{ if(place===PL.tower) window.__tw={at:towerG.parent===scene, raw:(%s)(towerG), kids:towerG.children.length}; }catch(e){ window.__tw={err:String(e)}; } return o.apply(this, arguments); }; HOUSE.twEnterGo('easy'); }" % RAW)
        await wait_at(A, "tower"); r=await A.evaluate(GS); tw=await A.evaluate("()=>window.__tw")
        ok(only(r,"tower") and only(r,"tower","vis") and r["dup"]==0, f"④ 타워 = 타워 묶음만 붙음 {r['at']}")
        ok(bool(tw) and tw.get("at") and tw.get("raw")==0 and tw.get("kids",0)>0, f"④ 타워에 들어간 바로 그때 = 떨어져 있을 때 지은 타워도 툰 {tw}")
        await A.evaluate("(c)=>HOUSE.go('isle', c)", cell); await wait_at(A, "isle"); r=await A.evaluate(GS)
        ok(only(r,"isle") and not await A.evaluate("()=>HOUSE.TW.on"), f"④ 타워에서 섬으로 = 섬 묶음만 · 타워 끝남 {r['at']}")
        await A.screenshot(path=D+"isle_lite.png")
        mwA=await A.evaluate("()=>{ for(let i=0;i<5;i++) scene.updateMatrixWorld(true); const t=performance.now(); for(let i=0;i<40;i++) scene.updateMatrixWorld(true); return +((performance.now()-t)/40).toFixed(3); }")
        await ca.close()
        # ── ④ ?lite=0 = 예전 그대로(모두 붙어 있음 · visible 만)
        B,cb=await kid("?isle=1&lite=0")
        r=await B.evaluate(GS); mem=await B.evaluate("()=>({lite:HOUSE.LITE(), ls:localStorage.getItem('hyeng_lite')})")
        ok(all(r["at"].values()) and only(r,"room","vis") and not mem["lite"] and mem["ls"]=="0", f"④ ?lite=0 처음 = 여섯 묶음 모두 붙어 있음 · 보이는 것은 방만 {r['at']} {mem}")
        await B.evaluate("()=>ISLE.enter()"); await wait_at(B, "isle"); r=await B.evaluate(GS); n0=r["nodes"]
        ok(all(r["at"].values()) and only(r,"isle","vis") and r["dup"]==0, f"④ ?lite=0 섬 = 모두 붙어 있음 · 보이는 것은 섬만 {r['vis']}")
        mwB=await B.evaluate("()=>{ for(let i=0;i<5;i++) scene.updateMatrixWorld(true); const t=performance.now(); for(let i=0;i<40;i++) scene.updateMatrixWorld(true); return +((performance.now()-t)/40).toFixed(3); }")
        await cb.close()
        ok(nIsle<n0, f"④ 섬에서 장면 물건 수 ?lite=0 {n0} → 가볍게 {nIsle} (뗀 것 {n0-nIsle}개) · 행렬 계산 한 번 {mwB}ms → {mwA}ms (참고 · 효과 판정은 P0b-8)")
        await br.close()
    e=real_errs(errs); ok(not e, f"페이지 오류 없음 {e[:3]}")
    print("ALL OK" if not bad else f"BAD {len(bad)}")
asyncio.run(main())

"""(v778) 🌅 새해 마을 — 사용자(12-31): 「새해에 맞는 마을 풍경으로 변경되어야해 우리 마을이 크리스마스는 너무 잘되었어」
   ① 날짜: 2027 1/1 ~ 1/17 · 설날 2/3 ~ 2/10 만 켜짐 · 12/31 = 크리스마스 · 두 마을이 같이 켜지는 날 없음(한 해 다 봄)
   ② 켜짐: 등불 · 가로등 · 양 · 종 · 연 · 가게 문 자리와 보석 그대로 · 막힌 문 0
   ③ 종 치기: 통나무 → 종이 흔들림 → 불꽃(2027 까지) → 저절로 꺼짐 · 두 번 눌러도 한 번 · 다시 칠 수 있음
   ④ 밤 = 창문 불 · 저절로 불꽃 · 낮엔 불꽃 안 뜸 · 해님 풍선 한 번 지나감
   ⑤ 한복 · 갓 · 족두리 = 새해 동안 공짜(보석 안 줄어듦) · 새해가 아니면 목록에 없음 · 입고 있던 아이는 계속 입음
   ⑥ 무게: 꾸미기가 더하는 그리기 60번 안 · 느린 기기 길도 오류 없음 · 휴대폰/패드 오류 0
   ⑦ My Town 카드 사진: 1/2 = 새해 · 12/31 = 크리스마스 · 1/20 = 보통 때"""
import asyncio, sys, os, json
os.environ["HY_REAL3D"]="1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from draw635 import boot
from fakefb import fake
from playwright.async_api import async_playwright
bad=[]
def ok(c,m):
    print(("OK  " if c else "BAD ")+m, flush=True)
    if not c: bad.append(m)
ST="()=>({on:NYEAR.on(), xm:XMAS.on(), x:!!NYEAR.X(), xx:!!XMAS.X(), n:NYEAR.X()?NYEAR.X().n:null, shops:(ISLE.SPOT.shops||[]).map(s=>s.k+':'+s.door.map(v=>v.toFixed(1)).join('/')).join(' '), stuck:ISLE.stuckDoors().length, g:[gems, typeof coins!=='undefined'?coins:0]})"
CALLS="async ()=>{ HOUSE.setWx(false); TFAC.warp(ISLE.OX, ISLE.OZ+7); yaw=yawTo=.35; ISLE.CAM.zoom=2.4; ISLE.CAM.pitch=.45; ISLE.CAM.dragAt=performance.now()+1e6; dirty=true; await new Promise(z=>setTimeout(z,2500)); dirty=true; await new Promise(z=>setTimeout(z,600)); return renderer.info.render.calls; }"
async def isle(pg):
    await pg.evaluate("()=>HOUSE.exitRoom()")
    for _ in range(240):
        if await pg.evaluate("()=>HOUSE.place()==='isle' && !HOUSE.trip().busy"): break
        await pg.wait_for_timeout(250)
    await pg.wait_for_timeout(2500)
async def main():
    async with async_playwright() as p:
        br=await p.chromium.launch(args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"]); base={}
        for q in ("newyear=0&xmas=0","newyear=1"):
            ctx,pg,errs=await boot(br,"포포","NY778"+q[8],vp={"width":820,"height":1180},isle=False)
            await pg.goto(ORIGIN+"proto/house.html?isle=1&season=winter&"+q); await pg.wait_for_timeout(2600); await isle(pg); s=await pg.evaluate(ST); c=await pg.evaluate(CALLS); base[q]=(s,c)
            if "newyear=0" in q:
                ok(not s["on"] and not s["x"], "① ?newyear=0 = 꾸미기 없음")
                r=await pg.evaluate("()=>{ avMode='home'; avTab='wear'; delete av.style; av.style='tee'; av.hat='none'; drawAv(); const a=/hanbok/.test($('avBody').innerHTML); avTab='hat'; drawAv(); const b=/jokduri|data-v=.gat/.test($('avBody').innerHTML); avTab='wear'; av.style='hanbok'; drawAv(); const d=/hanbok skirt/.test($('avBody').innerHTML); av.style='tee'; return [a,b,d]; }")
                ok(r==[False,False,True], "⑤ 새해가 아니면 목록에 없음 · 입고 있던 아이는 계속 %s"%r); ok(not errs,"오류 없음 %s"%errs[:2]); await ctx.close(); continue
            a,b=base["newyear=0&xmas=0"][0],s
            ok(b["on"] and not b["xm"] and b["x"] and not b["xx"] and b["n"]["lan"]>150 and b["n"]["lamps"]>50, "② 새해 마을만 켜짐 %s"%b["n"])
            ok(a["shops"]==b["shops"] and len(a["shops"])>100, "② 가게 자리 · 문 = 그대로"); ok(b["stuck"]<=a["stuck"], "② 막힌 문 %d (없을 때 %d)"%(b["stuck"],a["stuck"])); ok(a["g"]==b["g"], "② 보석·코인 그대로 %s"%b["g"])
            d=await pg.evaluate("()=>{ const L=ISLE.G.children.filter(o=>o.userData.part==='xmas' && o.visible), m=()=>{ renderer.render(scene,camera); return renderer.info.render.calls; }, a=m(); L.forEach(o=>o.visible=false); const b=m(); L.forEach(o=>o.visible=true); return [a,b,a-b]; }"); ok(d[2]<=60, "⑥ 광장에서 꾸미기가 더하는 그리기 %s"%d)   # 같은 화면에서 껐다 켜서 잼 (따로 재면 손님 · 그림자로 ±40 흔들림)
            r=await pg.evaluate("""()=>{ window.tod=()=>'d'; envApply(true); const X=NYEAR.X(), L=[]; NYEAR.labels(L); for(let i=0;i<200;i++) NYEAR.tick(.05); const quiet=!X.fw.visible; const act=L.find(l=>l.k==='ny_bell').act; act(); act(); let mz=0, lx=0, seen=0, yr=0; for(let i=0;i<150;i++){ NYEAR.tick(.05); mz=Math.max(mz,Math.abs(X.bell.rotation.z)); lx=Math.min(lx,X.log.position.x); if(X.fw.visible) seen++; if(NYEAR.FU.uO.value[9].w>0) yr=1; } for(let i=0;i<80;i++) NYEAR.tick(.05); const off=!X.fw.visible, idle=X.rg==null; act(); const again=X.rg===0; for(let i=0;i<260;i++) NYEAR.tick(.05); return [quiet, L.length, mz>.03, lx<-.3, seen>60, yr, off, idle, again, X.bell.rotation.z===0]; }""")
            ok(r==[True,2,True,True,True,1,True,True,True,True], "③ 종 치기 → 불꽃 → 꺼짐 → 다시 %s"%r)
            r=await pg.evaluate("""()=>{ window.tod=()=>'n'; envApply(true); for(let i=0;i<30;i++) NYEAR.tick(.05); const X=NYEAR.X(), n=[TOON.glowV(), document.body.classList.contains('xmN')]; let s=0; for(let i=0;i<300;i++){ NYEAR.tick(.05); if(X.fw.visible) s++; } window.tod=()=>'d'; envApply(true); for(let i=0;i<140;i++) NYEAR.tick(.05); const dn=[TOON.glowV(), document.body.classList.contains('xmN'), X.fw.visible]; NYEAR.fly(); const seen=[]; for(let i=0;i<450;i++){ NYEAR.tick(.05); if(X.bal.visible) seen.push(X.bal.position.x); } return [n, s>120, dn, seen.length>250 && Math.abs(seen[0]-seen[seen.length-1])>38, X.bal.visible]; }""")
            ok(r==[[1,True],True,[0,False,False],True,False], "④ 밤 불 · 저절로 불꽃 · 낮엔 없음 · 풍선 지나감 %s"%r)
            r=await pg.evaluate("""()=>{ const g0=gems; avMode='home'; avTab='wear'; drawAv(); const has=/hanbok skirt/.test($('avBody').innerHTML) && /hanbok pants/.test($('avBody').innerHTML); const out=[]; ['hanbok','hanbokp'].forEach(s=>['none','gat','jokduri'].forEach(h=>AV_OPT.hair.forEach(q=>{ Object.assign(av,{style:s,hat:h,hair:q[0]}); makeHero(); let n=0; hero.g.traverse(o=>{ if(o.isMesh) n++; }); out.push(n>0); }))); return [has, avOwned('style','hanbok'), avOwned('hat','gat'), out.every(Boolean), out.length, gems===g0]; }""")
            ok(r[:4]==[True]*4 and r[4]==30 and r[5], "⑤ 한복 · 갓 공짜 · 머리 모양 다섯과 다 만들어짐 %s"%r)
            r=await pg.evaluate("()=>{ NYEAR.eat(); return !!NYEAR.X(); }"); ok(r,"떡국 누르기")
            r=await pg.evaluate("""()=>{ history.replaceState(null,'',location.pathname+'?isle=1'); const out={}, D=(y,m,d)=>Date.UTC(y,m-1,d,3); [[2026,12,31],[2027,1,1],[2027,1,17],[2027,1,18],[2027,2,2],[2027,2,3],[2027,2,7],[2027,2,10],[2027,2,11],[2027,7,1]].forEach(a=>{ out[a.join('/')]=NYEAR.onAt(D(...a)); }); let both=0; for(let i=0;i<730;i++){ const t=D(2026,7,1)+i*864e5; if(NYEAR.onAt(t) && XMAS.onAt(t)) both++; } return [out, both, NYEAR.onAt(Date.UTC(2026,11,31,14,59)), NYEAR.onAt(Date.UTC(2026,11,31,15,1)), XMAS.onAt(Date.UTC(2026,11,31,14,59)), XMAS.onAt(Date.UTC(2026,11,31,15,1))]; }""")
            ok([k for k,v in r[0].items() if v]==["2027/1/1","2027/1/17","2027/2/3","2027/2/7","2027/2/10"] and r[1]==0, "① 날짜 %s · 같이 켜지는 날 %d"%([k for k,v in r[0].items() if v],r[1])); ok(r[2:]==[False,True,True,False], "① 한국 시각 자정에 바뀜 %s"%r[2:])
            ok(not errs,"오류 없음 %s"%errs[:2]); await ctx.close()
        ctx,pg,errs=await boot(br,"포포","NY778L",vp={"width":390,"height":844},isle=False)
        await pg.goto(ORIGIN+"proto/house.html?isle=1&season=winter&newyear=1&low=1&perf=2"); await pg.wait_for_timeout(2600); await isle(pg)
        r=await pg.evaluate("()=>{ const X=NYEAR.X(); NYEAR.ring(); for(let i=0;i<200;i++) NYEAR.tick(.05); return [!!X, X.n]; }"); ok(r[0] and not errs, "⑥ 휴대폰 · 가벼운 길 %s %s"%(r,errs[:2])); await ctx.close()
        for t,want in (("2027-01-02T10:00:00+09:00","newyear"),("2026-12-31T10:00:00+09:00","xmas"),("2027-01-20T10:00:00+09:00","")):
            ctx=await br.new_context(viewport={"width":820,"height":1180},service_workers="block"); pg=await ctx.new_page(); await pg.route("**/*",fake); await pg.clock.install(time=t); await pg.goto(ORIGIN+"index.html"); await pg.clock.run_for(1500); await pg.evaluate("()=>{ const b=[...document.querySelectorAll('#scStart button')].filter(b=>/게임 시작/.test(b.textContent))[0]; b.click(); }"); await pg.clock.run_for(1500); r=await pg.evaluate("()=>['xmas','newyear'].filter(c=>document.getElementById('scSetup').classList.contains(c)).join(',')"); ok(r==want,"⑦ %s 카드 = %r"%(t[:10],r)); await ctx.close()
        await br.close()
    print("\nFAIL" if bad else "\nPASS", len(bad)); sys.exit(1 if bad else 0)
asyncio.run(main())

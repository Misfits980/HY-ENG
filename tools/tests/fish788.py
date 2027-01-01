"""(v788) 🎣 물고기 성격 · 되받아치기 — 사용자(01-01 16:09): 「마을 낚시도 더다듬어줘야해」
  ① 싸우는 물고기마다 성격 하나(다섯 가지) · 처음 네 번(쉬움)은 성격 없음 · 카드에 성격이 보임
  ② 날쌘돌이 = 방향을 자주 바꿈 · 힘센이 = 오래 끎 · 뺑뺑이 = 좌우 번갈아 · 점프왕 = 두 번 뜀 · 빵빵이 = 안 뛰고 부풂
  ③ 뛰었다 내려온 바로 그때 누르면 확 끌려옴 · 계속 누르고 있었거나 늦으면 그냥 감기 · 한 번만
  ④ 부풀어 있다가 잡아도 크기가 제자리 · 오류 0"""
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
SIM = """([en,cm])=>{ const R={dirs:[],leaps:0,puff:0,rush:0,k:null,len:[]}; window.requestAnimationFrame=f=>{ (window.__cb=window.__cb||[]).push(f); return 1; }; casts=20; F.fish=FISH_BY[en]; F.cm=cm; F.v=.6; F.sh=0; F.sHook=0; F.st='bite'; F.target=new THREE.Vector3(...[FISHX.W3(FISHX.S.near+1.6,.1)].map(w=>[w[0],0,w[1]])[0]); FISHX.S.pos=null; FISHX.startFight(); R.k=FG.pk;
  let t=0, d0=0, t0=0, was=false, lp=null; FG.sta=9; for(;t<24;t+=1/30){ FG.d=.2; FG.T=Math.min(FG.T,.3); FG.sta=9; F.hold=false; const wr=FG.rush; FISHX.step(1/30); if(F.st!=='fight') break; if(FG.rush && !wr){ R.rush++; } FISHX.fightPos(1/30); if(FISHX.S.leap && FISHX.S.leap!==lp){ R.leaps++; } lp=FISHX.S.leap; if(FG.rush) R.puff=Math.max(R.puff, FISHX.S.fm.q.scale.y/FISHX.S.fm.k); if(!FG.rush && FG.dir!==d0){ if(d0){ R.dirs.push(d0); R.len.push(t-t0); } d0=FG.dir; t0=t; } } F.st='idle'; R.avg=R.len.reduce((a,b)=>a+b,0)/Math.max(1,R.len.length); R.alt=R.dirs.filter((d,i)=>i&&d===-R.dirs[i-1]).length/Math.max(1,R.dirs.length-1); R.n=R.dirs.length; R.sc=FISHX.S.fm.k; return R; }"""
async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        ctx, pg, errs = await boot(br, "포포", "FPS788", vp={"width": 390, "height": 844}, isle=False); pg.set_default_timeout(90000); E = pg.evaluate
        await pg.goto(ORIGIN + "proto/house.html?isle=1&newyear=0&xmas=0"); await pg.wait_for_timeout(2600)
        await E("()=>{ window.tod=()=>'d'; HOUSE.setWx(false); HOUSE.setRush(false); store('hyeng_proto_baitok',1); casts=20; renderer.setPixelRatio(.5); IPLAY.onCatch=()=>{}; HOUSE.exitRoom(); }")
        for _ in range(200):
            if await E("()=>HOUSE.place()==='isle' && !HOUSE.trip().busy"): break
            await pg.wait_for_timeout(100)
        r = await E("()=>{ const L=FISH.filter(f=>(SPEC[f.en]||{}).fp), no=L.filter(f=>!FISHX.psOf(f.en)).map(f=>f.en), c={}; L.forEach(f=>{ const q=FISHX.psOf(f.en); if(q) c[q.nm]=(c[q.nm]||0)+1; }); return {n:L.length, no, c, junk:FISH.filter(f=>!(SPEC[f.en]||{}).fp && FISHX.psOf(f.en)).length}; }"); ok(not r["no"] and len(r["c"]) == 5 and min(r["c"].values()) >= 4 and r["junk"] == 0, "① 싸우는 물고기 %d마리 모두 성격 %s" % (r["n"], r["c"]))
        await E("()=>{ const e=ISLE.SPOT.piers[0]; TFAC.warp(e[0]+.5,e[1]+.5); setBait(20); }"); await pg.wait_for_timeout(700); await E("()=>document.getElementById('ihAct').click()"); await pg.wait_for_timeout(1200); ok(await E("()=>FISHX.on()"), "낚시 시작")
        raf = await E("()=>{ window.__raf=window.requestAnimationFrame; return 1; }"); R = {}
        for en, cm in (("trout", 50), ("carp", 70), ("eel", 70), ("salmon", 90), ("pufferfish", 35)): R[en] = await E(SIM, [en, cm])
        ok([R[k]["k"] for k in ("trout", "carp", "eel", "salmon", "pufferfish")] == ["dash", "bull", "spin", "hop", "puff"], "② 성격이 맞게 붙음")
        ok(R["trout"]["avg"] < 1.35 < 2 < R["carp"]["avg"], "② 날쌘돌이는 짧게(%.1f초) · 힘센이는 길게(%.1f초) 끎" % (R["trout"]["avg"], R["carp"]["avg"])); ok(R["eel"]["alt"] > .6 and R["eel"]["n"] >= 6, "② 뺑뺑이는 좌우 번갈아 (%.0f%%)" % (R["eel"]["alt"]*100))
        ok(R["salmon"]["leaps"] >= R["salmon"]["rush"]*1.5 and R["salmon"]["rush"] >= 2, "② 점프왕은 두 번씩 뜀 (%d번에 %d번)" % (R["salmon"]["rush"], R["salmon"]["leaps"])); ok(R["pufferfish"]["leaps"] == 0 and R["pufferfish"]["puff"] > 1.3, "② 빵빵이는 안 뛰고 부풂 (%.2f배)" % R["pufferfish"]["puff"])
        r = await E("()=>{ casts=2; F.fish=FISH_BY.salmon; F.cm=90; F.v=.6; F.st='bite'; FISHX.startFight(); const k=FG.pk; F.st='idle'; casts=20; return k; }"); ok(r == "", "① 처음 네 번은 성격 없이 쉽게")
        CT = """(how)=>{ F.fish=FISH_BY.salmon; F.cm=90; F.v=.5; F.sh=0; F.st='bite'; FISHX.startFight(); FG.sta=.9; FG.d=.3; FG.T=.3; FG.rush=true; FG.lp=0; FG.rt=.03; F.hold=how==='held'; FISHX.step(1/30); FISHX.step(1/30); const d0=FG.d, s0=FG.sta; if(how==='late') for(let i=0;i<20;i++) FISHX.step(1/30); const d1=FG.d, s1=FG.sta; const a=how==='held'?false:FISHX.counter(), b=FISHX.counter(); const o=[a,b,+(FG.d-d1).toFixed(3),+(s1-FG.sta).toFixed(3)]; F.st='idle'; return o; }"""
        a, b, c = await E(CT, "good"), await E(CT, "late"), await E(CT, "held"); ok(a == [True, False, .075, .1] and b[0] is False and b[2] == 0 and c[:2] == [False, False], "③ 내려온 때만 되받아치기 %s · 늦음 %s · 누르고 있었음 %s" % (a, b, c))
        await E("()=>{ window.requestAnimationFrame=window.__raf; (window.__cb||[]).forEach(f=>window.__raf(f)); window.__cb=[]; dirty=true; }"); await pg.wait_for_timeout(800)
        if not await E("()=>FISHX.on()"): await E("()=>FISHX.begin()"); await pg.wait_for_timeout(1500)
        ok(await E("()=>FISHX.on()"), "낚시 다시 시작")
        r = await E("()=>{ F.fish=FISH_BY.pufferfish; F.cm=35; F.v=.6; F.sh=0; F.st='bite'; FISHX.S.pos=null; FISHX.startFight(); FG.rush=true; FG.rt=2; for(let i=0;i<20;i++) FISHX.fightPos(1/30); const a=FISHX.S.fm.q.scale.y/FISHX.S.fm.k; FISHX.S.show=false; F.st='reel'; F.t=0; FISHX.jump(); return [a, FISHX.S.fm.q.scale.y/FISHX.S.fm.k]; }"); ok(r[0] > 1.3 and abs(r[1]-1) < .01, "④ 부푼 채 잡아도 크기가 제자리 (%.2f → %.2f)" % tuple(r))
        for _ in range(120):
            if await E("()=>{ dirty=true; return F.st==='quiz' && !!document.querySelector('#qRes .bPs'); }"): break
            await pg.wait_for_timeout(100)
        await pg.wait_for_timeout(500); r = await E("()=>{ const e=document.querySelector('#qRes .bPs'); return e ? e.textContent : 'F.st='+F.st; }"); ok(r and "빵빵이" in r, "① 카드에 성격 「%s」" % r)
        ok(not errs, "오류 0 " + str(errs[:3])); await ctx.close(); await br.close()
    print("\n결과:", "모두 통과" if not bad else "실패 " + str(len(bad)) + " " + str(bad)); sys.exit(1 if bad else 0)
asyncio.run(main())

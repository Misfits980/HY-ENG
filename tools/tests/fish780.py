"""(v780) 🎣 새 낚시 — 사용자(12-31): 「그래 낚시이번에 확실하게 다시해보자」
  ① 🎣 단추 = 물가에 자리 잡기(겨누기) · 다른 단추는 숨음 · 미끼 안 씀 · 그만 = 모두 제자리(카메라 · 낚싯대 · 화면)
  ② 물고기 코앞 = 바로 다가옴(별) · 몸 위 = 놀라서 달아남(미끼는 그대로 진행)
  ③ 찌 톡톡 = 가까운 물고기가 옴 · 콕콕 할 때 두 번 건드리면 도망 · 쑥 → 빨리 톡 = 완벽
  ④ 싸우기: 반대로 끌면 줄 힘 ↓ · 물고기 힘 ↓ · 뛸 때 계속 감으면 끊어짐 · 뛰는 순간 0.35초는 봐줌 · 지치면 끌려옴
  ⑤ 낚아채기 → 두 손에 든 3D 물고기 + 카드(별 · 영어 이름 · 크기) → 「한 번 더」 = 다시 겨누기 · 큰 것 = 옆에 세움
  ⑥ 미끼 0 → 안내하고 저절로 끝 · 다른 곳으로 가면 저절로 끝
  ⑦ 모형 50가지 다 만들어짐 · 도감 그림 칸 = 50 · 30번 잡아도 그림 조각(geometry)이 안 쌓임
  ⑧ 화면: 휴대폰 · 패드 · 가로에서 단추 48px 이상 · 안내 글이 단추를 안 덮음"""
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

async def town(br, code, vp):
    ctx, pg, errs = await boot(br, "포포", code, vp=vp, isle=False); pg.set_default_timeout(90000)
    await pg.goto(ORIGIN + "proto/house.html?isle=1&newyear=0&xmas=0"); await pg.wait_for_timeout(2600)
    await pg.evaluate("()=>{ window.tod=()=>'d'; HOUSE.setWx(false); HOUSE.setRush(false); store('hyeng_proto_baitok',1); casts=20; HOUSE.exitRoom(); }")
    for _ in range(240):
        if await pg.evaluate("()=>HOUSE.place()==='isle' && !HOUSE.trip().busy"): break
        await pg.wait_for_timeout(250)
    await pg.evaluate("()=>{ const e=ISLE.SPOT.dockEnd; TFAC.warp(e[0]+.5,e[1]+.5); setBait(12); }"); await pg.wait_for_timeout(1500)
    return ctx, pg, errs

async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        ctx, pg, errs = await town(br, "FT780", {"width": 820, "height": 1180}); E = pg.evaluate
        async def until(js, n=120, ms=100):
            for _ in range(n):
                if await E(js): return True
                await pg.wait_for_timeout(ms)
            return False
        # ①
        p0 = await E("()=>[hero.g.position.x, hero.g.position.z, bait]")
        await pg.evaluate("()=>document.getElementById('ihAct').click()"); await pg.wait_for_timeout(1500)
        r = await E("()=>({st:F.st, on:FISHX.on(), bait, vis:['ih','tls','coach'].map(i=>document.getElementById(i)).filter(Boolean).map(e=>getComputedStyle(e).visibility), mv:Math.hypot(hero.g.position.x-%f, hero.g.position.z-%f), wat:nextToWater(hero.cx,hero.cz)||isWater(hero.cx,hero.cz), rod:FISHX.S.rod && FISHX.S.rod.seg.length})" % (p0[0], p0[1]))
        ok(r["st"] == "aim" and r["on"] and r["bait"] == p0[2] and r["mv"] < 2.6 and r["rod"] == 8, "① 🎣 단추 = 자리 잡기 · 미끼 그대로 %s" % r)
        ok(all(v == "hidden" for v in r["vis"]), "① 다른 단추 · 이름표는 숨음 %s" % r["vis"])
        # ② 코앞 / 몸 위
        PUT = """(k)=>{ PS.slice().forEach(o=>{ if(o!==PS[0]) { o.g.parent&&o.g.parent.remove(o.g); PS.splice(PS.indexOf(o),1); } }); psT=99; const o=PS[0]||spawnShadow(); o.f=FISH_BY.carp; o.cm=60; o.v=.5; o.sh=0; o.rad=.25; o.st='swim'; o.spd=0; o.bst=1; o.a=0; const w=FISHX.W3(FISHX.S.near+1.4,.5); o.g.position.x=w[0]; o.g.position.z=w[1]; o.tx=w[0]+9; o.tz=w[1]; window._o=o; const d=k==='nose'?o.rad*1.1+.2:0; cast(w[0]+d,w[1]); }"""
        await E(PUT, "nose"); await until("()=>F.st!=='cast'")
        r = await E("()=>({st:F.st, aim:F.sAim, come:_o.st, bait})")
        ok(r["st"] in ("wait", "bite") and r["aim"] == 1 and r["come"] in ("come", "here"), "② 코앞에 던짐 → 바로 다가옴 %s" % r)
        ok(r["bait"] == p0[2] - 1, "② 미끼 하나 씀 %s" % r["bait"])
        await E("()=>{ FISHX.end('',false,true); }"); await pg.wait_for_timeout(1200)
        await E("()=>{ PS.slice().forEach(o=>shadowGone(o)); }"); await E(PUT, "body"); await until("()=>F.st!=='cast'")
        r = await E("()=>({st:F.st, aim:F.sAim, sd:!!F.sd, bst:_o.bst, tip:document.getElementById('fxTip').textContent})")
        ok(r["st"] == "wait" and not r["aim"] and not r["sd"] and r["bst"] > 1 and "코앞" in r["tip"], "② 몸 위에 떨어지면 놀람 · 코앞이라고 알려 줌 %s" % r)
        # ③ 톡톡
        await E("()=>{ _o.spd=.3; const t=F.target; _o.g.position.x=t.x+1.6; _o.g.position.z=t.z; _o.st='swim'; _o.cur=0; F.t=0; tapWhileFishing(); }"); a = await E("()=>!!F.sd"); await E("()=>tapWhileFishing()"); b = await E("()=>!!F.sd && F.sd.st")
        ok(not a and b == "come", "③ 찌를 두 번 톡톡 → 다가옴 %s %s" % (a, b))
        r = await E("()=>{ F.nibbling=true; F.miss=0; tapWhileFishing(); const a=F.st; F.nibbling=true; tapWhileFishing(); return [a, F.st]; }")
        ok(r == ["wait", "aim"], "③ 콕콕 할 때 한 번 = 봐줌 · 두 번 = 도망 %s" % r)
        # ③ 완벽한 챔질
        await E("()=>{ const a=FISHX.bestAim(); cast(a[0],a[1]); }"); await until("()=>F.st==='wait'||F.st==='bite'")
        r = await E("()=>{ if(F.st==='wait') bite(); F.fish=FISH_BY.turtle; F.cm=45; F.v=.4; F.sh=0; F.t=.2; tapWhileFishing(); return [F.st, F.sHook, +FG.sta.toFixed(2)]; }")
        ok(r[0] == "fight" and r[1] == 1 and r[2] < 1, "③ 빨리 톡 = 완벽 (물고기 힘 조금 덜) %s" % r)
        await pg.wait_for_timeout(300); await pg.screenshot(path=OUT + "fish780_fight.png")
        r = await E("()=>[document.getElementById('fxDial').classList.contains('on'), document.getElementById('fxSta').classList.contains('on'), FISHX.S.fm && FISHX.S.fm.w.visible]")
        ok(all(r), "④ 감기 다이얼 · 물고기 힘 막대 · 3D 물고기가 물 위에 %s" % r)
        # ④ 끌기 · 뛰기
        SIM = """([dir,lean,rush,sec])=>{ window._raf=window._raf||requestAnimationFrame; F.st='fight'; Object.assign(FG,{d:.2,T:.2,rush:!!rush,rt:9,rT:0,dir,d0:dir,dA:1,dT:9,sta:1,tired:false,str:.8,rs:.05,lat:0,mx:0}); F.hold=true; FISHX.S.lean=lean; const n=Math.round(sec*60); for(let i=0;i<n && F.st==='fight';i++) FISHX.step(1/60); return {T:+FG.T.toFixed(3), sta:+FG.sta.toFixed(3), st:F.st, d:+FG.d.toFixed(3)}; }"""
        g = await E(SIM, [1, -1, 0, 1]); n = await E(SIM, [1, 0, 0, 1]); w = await E(SIM, [1, 1, 0, 1])
        ok(g["T"] < n["T"] < w["T"] and g["sta"] < n["sta"] and g["d"] > n["d"] > w["d"], "④ 반대로 끌기 = 줄 힘 적게 · 물고기 힘 빨리 · 더 가까이 %s %s %s" % (g, n, w))
        e = await E(SIM, [0, 0, 1, .35]); f = await E(SIM, [0, 0, 1, 1.6])
        ok(e["st"] == "fight" and e["T"] < .35 and f["st"] == "aim", "④ 뛰는 순간 0.35초는 봐줌 · 계속 감으면 끊어짐 %s %s" % (e, f))
        # ⑤ 낚아채기 → 카드
        async def catch(en, cm, v):
            await until("()=>F.st==='aim'"); await E("()=>{ const a=FISHX.bestAim(); cast(a[0],a[1]); }"); await until("()=>F.st==='wait'||F.st==='bite'")
            await E("([n,c,v])=>{ if(F.st==='wait') bite(); F.fish=FISH_BY[n]; F.cm=c; F.v=v; F.sh=0; F.t=.1; tapWhileFishing(); winFight(); FISHX.S.pull=true; }", [en, cm, v]); q = await until("()=>F.st==='quiz'", 150); await E("()=>clearTimeout(F._qt)"); return q
        ok(await catch("carp", 70, .6), "⑤ 이기면 물 밖으로 날아와 잡음 카드"); await pg.wait_for_timeout(1200); await pg.screenshot(path=OUT + "fish780_card.png")
        r = await E("()=>{ const b=document.querySelector('#quiz .box').getBoundingClientRect(), m=FISHX.S.fm, v=m.w.position.clone().project(camera); return {star:document.querySelectorAll('.fxStar i.on').length, en:document.querySelector('#qAsk .enBig').textContent, sz:document.getElementById('qRes').innerText, k:FR.carp.k|0, vis:m.w.visible, fishAbove:(1-v.y)/2*innerHeight<b.top, act:hero.act, ok:document.getElementById('qOk').getBoundingClientRect().height, big:m.big}; }")
        ok(r["star"] >= 1 and r["en"] == "carp" and "70 cm" in r["sz"] and r["k"] == r["star"] and r["vis"] and r["fishAbove"] and r["act"] == "hold" and r["ok"] >= 48 and not r["big"], "⑤ 두 손에 든 물고기가 카드 위로 보임 · 별 · 이름 · 크기 %s" % r)
        await pg.click("#qOk"); ok(await until("()=>F.st==='aim' && !FISHX.S.fm && !document.getElementById('quiz').classList.contains('on')"), "⑤ 「한 번 더」 = 그 자리에서 다시 겨누기")
        ok(await catch("crocodile", 420, .8), "⑤ 큰 것"); r = await E("()=>FISHX.S.fm.big"); ok(r is True, "⑤ 큰 것 = 옆에 세움"); await pg.wait_for_timeout(900); await pg.screenshot(path=OUT + "fish780_big.png")
        await E("()=>closeCatch()")
        # ⑦ 새는 것
        await until("()=>F.st==='aim'"); g0 = await E("()=>{ FISH.forEach(f=>{ F.fish=f; F.cm=50; FISHX.mkFish(); FISHX.freeFish(); }); TOON.draw(); return renderer.info.memory.geometries; }")
        g1 = await E("()=>{ for(let k=0;k<3;k++) FISH.forEach(f=>{ F.fish=f; F.cm=50; FISHX.mkFish(); FISHX.S.fm.w.visible=true; FISHX.freeFish(); }); TOON.draw(); F.fish=null; return renderer.info.memory.geometries; }")
        ok(g1 <= g0 + 4, "⑦ 150번 만들고 지워도 안 쌓임 %s → %s" % (g0, g1))
        r = await E("()=>({k:Object.keys(FISHM.K).length, miss:FISH.filter(f=>!FISHM.K[f.en]).map(f=>f.en), ic:FISH.length, bg:/fish-dex/.test(getComputedStyle(Object.assign(document.body.appendChild(document.createElement('span')),{className:'fi'})).backgroundImage)})")
        ok(not r["miss"] and r["k"] == r["ic"] == 50 and r["bg"], "⑦ 모형 · 그림 50가지 %s" % r)
        # ⑥ 미끼 0
        await E("()=>{ setBait(1); }"); await catch("snail", 4, .5); await E("()=>closeCatch()"); t = await E("()=>document.getElementById('fxTip').textContent")
        ok("미끼" in t and await until("()=>F.st==='idle' && !FISHX.on()", 60), "⑥ 미끼 0 → 안내 → 저절로 끝 %s" % t); await until("()=>camera.fov===30", 60)
        r = await E("()=>({cls:document.body.classList.contains('fishing'), fov:+camera.fov.toFixed(1), ih:getComputedStyle(document.getElementById('ih')).visibility, rod:FISHX.S.rod, kids:hero.rod.children.filter(o=>o.isMesh).every(o=>o.visible), act:hero.act, ln:FISHX.kit().line.visible, bob:bobber.visible, hb:FISHX.S.hb})")
        ok(not r["cls"] and r["fov"] == 30 and r["ih"] == "visible" and r["rod"] is None and r["kids"] and r["act"] == "idle" and not r["ln"] and not r["bob"] and r["hb"] is None, "⑥ 끝나면 카메라 · 낚싯대 · 화면이 제자리 %s" % r)
        # 그만 = 미끼 돌려받음 · 다른 곳으로 = 끝
        await E("()=>{ setBait(5); ISLE.fishHere(); }"); await until("()=>F.st==='aim'"); await E("()=>{ const a=FISHX.bestAim(); cast(a[0],a[1]); }"); await until("()=>F.st==='wait'")
        await pg.click("#fxQuit"); r = await E("()=>[F.st, bait, FISHX.on()]"); ok(r == ["idle", 5, False], "① 그만 → 미끼 돌려받음 %s" % r)
        ok(not real_errs(errs), "오류 없음 %s" % real_errs(errs)[:3]); await ctx.close()
        # ⑧ 화면 크기
        # ⑨ 같이 낚시 — 앞 사람(같은 자리에 서 있던 친구)과 안 겹치고 이름표가 커지지 않음
        ctx, pg, errs = await town(br, "FT781", {"width": 820, "height": 1180}); E = pg.evaluate; await until("()=>Object.keys(VLN.peers).length>0", 80)
        r = await E("()=>{ const c=Object.values(VLN.peers)[0]; if(!c) return null; const h=hero.g.position; c.g.position.set(h.x,0,h.z); ISLE.fishHere(); return {n:Object.keys(VLN.peers).length}; }"); await pg.wait_for_timeout(2500)
        q = await E("()=>{ const h=hero.g.position, L=Object.values(VLN.peers); return L.map(c=>({d:+Math.hypot(c.g.position.x-h.x,c.g.position.z-h.z).toFixed(2), vis:c.g.visible, tag:c.tag && c.tag.userData.s0 ? +(c.tag.scale.x/c.tag.userData.s0.x).toFixed(2) : 1})); }")
        ok(bool(r) and all((not o["vis"]) or (o["d"] >= .5 and o["tag"] <= .95) for o in q), "⑨ 같은 자리 친구와 안 겹침 · 이름표 크기 그대로 %s %s" % (r, q)); await pg.screenshot(path=OUT + "fish780_friend.png")
        await E("()=>FISHX.leave()"); ok(await E("()=>Object.values(VLN.peers).every(c=>!c.tag || !c.tag.userData.s0 || Math.abs(c.tag.scale.x-c.tag.userData.s0.x)<.001)"), "⑨ 끝나면 이름표 제자리"); await ctx.close()
        for vp in ({"width": 390, "height": 844}, {"width": 1180, "height": 820}, {"width": 844, "height": 390}):
            ctx, pg, errs = await town(br, "FT%d" % vp["width"], vp); E = pg.evaluate
            await E("()=>ISLE.fishHere()"); await pg.wait_for_timeout(1800); await E("()=>{ const a=FISHX.bestAim(); cast(a[0],a[1]); }"); await until("()=>F.st==='wait'||F.st==='bite'")
            await E("()=>{ if(F.st==='wait') bite(); F.fish=FISH_BY.carp; F.cm=60; F.v=.5; F.t=.1; tapWhileFishing(); F.hold=false; FG.rush=true; FG.rt=5; }"); await until("()=>{ const a=document.getElementById('fxDial').getAnimations ? document.getElementById('fxDial').getAnimations().filter(a=>a.playState==='running') : []; return document.getElementById('fxDial').classList.contains('on') && !a.length; }", 40); await pg.wait_for_timeout(200)
            r = await E("""()=>{ const R=id=>{ const b=document.getElementById(id).getBoundingClientRect(); return [b.left,b.top,b.right,b.bottom]; }, hit=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1], q=R('fxQuit'), t=R('fxTip'), d=R('fxDial'), b=R('fxBait'), W=innerWidth, H=innerHeight, v=(FISHX.S.pos||F.target).clone().project(camera), f=[(v.x+1)/2*W,(1-v.y)/2*H];
                return {rc:[q,t,d,b].map(a=>a.map(Math.round).join(",")).join(" | "), quit:q[3]-q[1], over:[hit(t,q),hit(t,b),hit(t,d)], inside:[q,t,d,b].every(a=>a[0]>=0&&a[1]>=0&&a[2]<=W+1&&a[3]<=H+1), fish:f[0]>0&&f[0]<W&&f[1]>0&&f[1]<H, fishFree:!(f[0]>d[0]&&f[0]<d[2]&&f[1]>d[1]&&f[1]<d[3]), sx:document.documentElement.scrollWidth<=W}; }""")
            ok(r["quit"] >= 48 and not any(r["over"]) and r["inside"] and r["fish"] and r["fishFree"] and r["sx"], "⑧ %dx%d 단추 · 안내 · 다이얼 · 물고기가 서로 안 가림 %s" % (vp["width"], vp["height"], r)); await pg.screenshot(path=OUT + "fish780_%d.png" % vp["width"])
            ok(not real_errs(errs), "오류 없음 %s" % real_errs(errs)[:2]); await ctx.close()
        await br.close()
    print("\nFAIL" if bad else "\nPASS", len(bad)); sys.exit(1 if bad else 0)
asyncio.run(main())

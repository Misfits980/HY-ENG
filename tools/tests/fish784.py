"""(v784) 🎣 낚시 다듬기 — 사용자(12-31): 「낚시조금만더 개선해봐 버그도있는거같아」
  ① 낚싯대가 손에 쥐어짐(머리 뒤에서 솟지 않음) · 끝나면 팔 · 낚싯대 제자리
  ② 물가 어디서나 물 바로 앞에 섬 · 부두는 난간이 열린 끝 가운데 · 끝나면 걸을 수 있는 칸으로 돌아옴 · 물 크기(PHW) 제자리
  ③ 던질 곳 · 물고기가 남의 부두 밑으로 안 들어감 · 싸우는 물고기가 내 몸 뒤에 안 숨음 · 오리는 비킴
  ④ 놓친 뒤 0.9초는 다시 안 던져짐(미끼 안 버림) · 새로 던지면 「두 번 건드림」이 0부터
  ⑤ 손 뗀 신호를 못 받아도 다음 손가락이 눌림 · 끝낼 때 손가락이 남아도 다음 판이 됨
  ⑥ 화살표를 그냥 눌러도 끄는 것으로 침 · 지친 물고기 톡톡 = 확 끌려옴
  ⑦ 카드가 뜨자마자 안 닫힘 · 카드에서 「그만」 됨 · 가방이 꽉 차면 카드에 보임
  ⑧ 가로 휴대폰: 휙! · 대회 알림이 물고기를 안 가림 · 「한 번 더!」 글이 안 잘림"""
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
GO = """(w)=>{ if(FISHX.on()) FISHX.leave(); const S=ISLE.SPOT; setBait(30); let e=w==='dock'?S.dockEnd:w==='sea'?S.seaEnd:w[0]==='p'?S.piers[+w[1]]:null;
  if(!e){ const L=ISLE.lake(), a0=+w.slice(1)/100; for(let a=a0;a<a0+6.3 && !e;a+=.05) for(let k=1;k<1.5;k+=.04){ const x=Math.floor(L.x+Math.cos(a)*L.hw/.8*k), z=Math.floor(L.z+Math.sin(a)*L.hd/.8*k); if(!ISLE.blocked(x,z) && !ISLE.waterCell(x,z) && nextToWater(x,z)){ e=[x,z]; break; } } }
  hero.slide=null; TFAC.warp(e[0]+.5,e[1]+.5); return e; }"""

async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        async def town(code, vp):
            ctx, pg, errs = await boot(br, "포포", code, vp=vp, isle=False); pg.set_default_timeout(90000)
            await pg.goto(ORIGIN + "proto/house.html?isle=1&newyear=0&xmas=0"); await pg.wait_for_timeout(2600)
            await pg.evaluate("()=>{ window.tod=()=>'d'; HOUSE.setWx(false); HOUSE.setRush(false); store('hyeng_proto_baitok',1); casts=20; renderer.setPixelRatio(.6); IPLAY.onCatch=()=>{}; HOUSE.exitRoom(); }")
            async def until(js, n=150, ms=100):
                for _ in range(n):
                    if await pg.evaluate(js): return True
                    await pg.wait_for_timeout(ms)
                return False
            await until("()=>HOUSE.place()==='isle' && !HOUSE.trip().busy", 400); return ctx, pg, errs, until
        ctx, pg, errs, until = await town("FT784", {"width": 480, "height": 860}); E = pg.evaluate
        FISH = "()=>{ ISLE.seaHere() ? ISLE.fishSea() : ISLE.fishHere(); }"
        # ② ③ 자리 여덟 곳
        for w in (os.environ.get("HY_SPOT") or "dock,p0,p1,p2,s0,s157,s314,s471,sea").split(","):
            await E(GO, w); await pg.wait_for_timeout(400); ph0 = await E("()=>{ try{ if(PKIND!=='lake' && !ISLE.seaHere()) pondCtx('isle'); if(ISLE.seaHere()) pondCtx('isle','sea'); }catch(e){} return PHW; }")
            await E(FISH); await until("()=>F.st==='aim' && !hero.slide", 60); await pg.wait_for_timeout(500)
            r = await E("""()=>{ const S=FISHX.S, h=hero.g.position, br=(x,z)=>PKIND==='lake' && (ISLE.onBridge(x,z) || ISLE.SPOT.boats.some(b=>Math.hypot(b[0]-x,b[1]-z)<1.1)); let under=0, off=0; for(let i=0;i<120;i++){ const c=FISHX.roam(.2); if(c && br(c[0],c[1])) under++; const q=FISHX.inZone(h.x+(Math.random()-.5)*12, h.z+(Math.random()-.5)*12); if(br(q[0],q[1])) under++; const k=clampPond(q[0],q[1],.1); if(Math.hypot(k[0]-q[0],k[1]-q[1])>.05) off++; }
              const F1=ISLE.SPOT.finn; return {near:+S.near.toFixed(2), len:+(S.far-S.near).toFixed(2), under, off, finn:F1 ? +Math.hypot(F1[0]-h.x,F1[2]-h.z).toFixed(2) : 9}; }""")
            ok(r["near"] <= 1.9 and r["len"] >= 2.2 and not r["under"] and not r["off"] and r["finn"] > .7, "② ③ %s 물 앞에 섬 · 던질 물이 넓음 · 부두 밑으로 안 감 %s" % (w, r))
            # 싸우는 물고기가 화면에서 내 머리 뒤에 안 숨음 (왼쪽 · 오른쪽 끝 · 가까이 · 멀리)
            await E("()=>{ const a=FISHX.bestAim(); cast(a[0],a[1]); }"); await until("()=>F.st==='wait'||F.st==='bite'"); await E("()=>{ if(F.st==='wait') bite(); F.fish=FISH_BY.carp; F.cm=60; F.v=.5; F.sh=0; F.t=.1; tapWhileFishing(); }")
            hid = 0; vis = 0
            for lat, d in ((-9, .1), (-9, .6), (1.4, .1), (.3, .85)):
                q = await E("""async ([lat,d])=>{ lat=Math.max(lat,FISHX.S.lmin); for(let i=0;i<16;i++){ F.st='fight'; Object.assign(FG,{lat,d,dir:0,dT:9,rush:false,rt:9,T:.2,sta:.6,tired:false}); await new Promise(r=>setTimeout(r,90)); FG.lat=lat; } const P=FISHX.S.pos.clone().project(camera), h=hero.g.position.clone(); h.y+=1.0; const c=h.clone().project(camera), R=new THREE.Vector3(1,0,0).applyQuaternion(camera.quaternion).multiplyScalar(.4); const e=h.clone().add(R).project(camera), rx=Math.abs(e.x-c.x), a=camera.aspect; return {hid:Math.hypot((P.x-c.x)/rx,(P.y-c.y)/(rx*a))<.95, in:Math.abs(P.x)<.98 && P.y<.8 && P.y>-.8, wet:!(PKIND==='lake' && ISLE.onBridge(FISHX.S.pos.x,FISHX.S.pos.z))}; }""", [lat, d])
                hid += q["hid"]; vis += q["in"] and q["wet"]
            ok(hid == 0 and vis == 4, "③ %s 싸우는 물고기가 늘 보임 (숨음 %d · 보임 %d/4)" % (w, hid, vis))
            await E("()=>FISHX.leave()"); await pg.wait_for_timeout(600)
            r = await E("(p)=>({blk:!!blocked(Math.floor(hero.g.position.x),Math.floor(hero.g.position.z)), at:Math.hypot(hero.cx+.5-hero.g.position.x,hero.cz+.5-hero.g.position.z)<1.1, ph:Math.abs(PHW-p)<1e-6})", ph0)
            ok(not r["blk"] and r["at"] and r["ph"], "② %s 끝나면 걸을 수 있는 칸 · 물 크기 제자리 %s" % (w, r))
        # ① 손
        await E(GO, "dock"); await pg.wait_for_timeout(300); await E(FISH); await until("()=>F.st==='aim' && FISHX.S.T>1.6"); HAND = "()=>{ const I=hero.armL.children[0], v=new THREE.Vector3(0,-.222,.012); I.updateWorldMatrix(true,false); I.localToWorld(v); const r=new THREE.Vector3(); hero.rod.getWorldPosition(r); const s=x=>x.clone().project(camera).x, h=hero.g.position.clone(); h.y+=1; const t=new THREE.Vector3(); FISHX.S.rod.tip.getWorldPosition(t); return {d:+v.distanceTo(r).toFixed(3), right:s(r)>s(h)+.03 && s(t)>s(h)+.05, vis:hero.rod.visible}; }"
        r = await E(HAND); ok(r["d"] < .06 and r["right"] and r["vis"], "① 낚싯대를 오른손에 쥠 · 머리 오른쪽으로 보임 %s" % r)
        # ④ 놓친 뒤 마구 누르기
        box = {"x": 300, "y": 420}
        await E("()=>{ const a=FISHX.bestAim(); cast(a[0],a[1]); F.miss=1; }"); m = await E("()=>{ const m0=F.miss; F.st='aim'; const a=FISHX.bestAim(); cast(a[0],a[1]); return [m0,F.miss]; }"); ok(m == [1, 0], "④ 새로 던지면 건드린 수 0부터 %s" % m)
        await until("()=>F.st==='wait'||F.st==='bite'"); b0 = await E("()=>{ FISHX.end('놓쳤어요',false,true); return bait; }")
        for _ in range(3): await pg.mouse.click(box["x"], box["y"]); await pg.wait_for_timeout(60)
        r = await E("()=>[F.st,bait,document.getElementById('fxTip').textContent]"); ok(r[0] == "aim" and r[1] == b0 and "놓쳤" in r[2], "④ 놓친 직후 톡톡톡 = 안 던져짐 · 까닭이 보임 %s" % r)
        await until("()=>FISHX.S.T>FISHX.S.lock"); await pg.mouse.click(box["x"], box["y"]); ok(await until("()=>F.st!=='aim'", 20), "④ 조금 뒤에는 바로 던져짐")
        # ⑤ 남은 손가락
        await until("()=>F.st==='wait'||F.st==='bite'"); await E("()=>{ FISHX.end('',false,true); FISHX.S.lock=0; const pad=document.getElementById('fxPad'), ev=(t,id,prim)=>pad.dispatchEvent(new PointerEvent(t,{pointerId:id,isPrimary:prim,pointerType:'touch',clientX:300,clientY:420,bubbles:true,cancelable:true})); window._ev=ev; ev('pointerdown',71,true); }")
        r = await E("()=>{ const a=FISHX.S.P.id; _ev('pointerdown',72,true); const b=FISHX.S.P.id; _ev('pointerup',72,true); return [a,b,F.st]; }"); ok(r[1] == 72 and r[2] == "cast", "⑤ 뗀 신호를 못 받은 손가락이 있어도 다음 손가락으로 던짐 %s" % r)
        r = await E("()=>{ F.st='aim'; FISHX.S.lock=0; _ev('pointerdown',73,true); FISHX.leave(); return [FISHX.S.P.id, FISHX.S.drag, F.st]; }"); ok(r == [None, False, "idle"], "⑤ 누른 채 끝나도 손가락이 안 남음 %s" % r)
        # ⑥ 화살표 누르기 · 톡톡
        await pg.wait_for_timeout(500); await E(FISH); await until("()=>F.st==='aim'"); await E("()=>{ const a=FISHX.bestAim(); cast(a[0],a[1]); }"); await until("()=>F.st==='wait'||F.st==='bite'"); await E("()=>{ if(F.st==='wait') bite(); F.fish=FISH_BY.turtle; F.cm=45; F.v=.4; F.t=.1; tapWhileFishing(); Object.assign(FG,{dir:1,dT:9,rt:9,rush:false,T:.2,d:.2}); }"); await pg.wait_for_timeout(200)
        q = await E("()=>{ const b=document.getElementById('fxL').getBoundingClientRect(); return [b.left+b.width/2,b.top+b.height/2]; }"); await pg.mouse.move(*q); await pg.mouse.down(); await pg.wait_for_timeout(250); r = await E("()=>[FISHX.S.lean, FISHX.S.ok, F.st]"); await pg.mouse.up(); ok(r[0] == -1 and r[1], "⑥ 화살표를 그냥 눌러도 끌기로 침 %s" % r)
        r = await E("()=>{ FISHX.S.P.id=null; Object.assign(FG,{tired:true,sta:0,dir:0,dT:99,rush:false,rt:9,d:.3,T:.1}); const a=FG.d; return a; }"); d1 = None
        for _ in range(4): await pg.mouse.click(240, 700); await pg.wait_for_timeout(50)
        d1 = await E("()=>+FG.d.toFixed(3)"); ok(d1 > .5, "⑥ 지친 물고기 톡톡톡 = 확 끌려옴 .3 → %s" % d1)
        # ⑦ 카드
        async def catch():
            await until("()=>F.st==='aim'"); await E("()=>{ const a=FISHX.bestAim(); cast(a[0],a[1]); }"); await until("()=>F.st==='wait'||F.st==='bite'"); await E("()=>{ if(F.st==='wait') bite(); F.fish=FISH_BY.carp; F.cm=60; F.v=.5; F.sh=0; F.t=.1; tapWhileFishing(); winFight(); FISHX.S.pull=true; }"); return await until("()=>F.st==='quiz'")
        await E("()=>{ winFight(); FISHX.S.pull=true; }"); await until("()=>F.st==='quiz'"); r = await E("()=>{ document.getElementById('qOk').click(); const a=F.st; FISHX.S.cardT-=2000; document.getElementById('qOk').click(); return [a,F.st]; }"); ok(r == ["quiz", "aim"], "⑦ 카드가 뜨자마자는 안 닫힘 · 조금 뒤에는 닫힘 %s" % r)
        await E("()=>{ window._can=canAdd; canAdd=()=>false; }"); ok(await catch(), "⑦ 잡음"); r = await E("()=>{ const f=document.querySelector('#quiz .qFull'); return f ? [getComputedStyle(f).display, f.textContent.includes('꽉')] : null; }"); await E("()=>{ canAdd=_can; }"); ok(r == ["block", True], "⑦ 가방이 꽉 찼다고 카드에 보임 %s" % r)
        await E("()=>{ FISHX.S.cardT-=2000; }"); await pg.click("#fxQuit"); r = await E("()=>[F.st, FISHX.on(), document.getElementById('quiz').classList.contains('on')]"); ok(r == ["idle", False, False], "⑦ 카드에서 바로 「그만」 %s" % r)
        r = await E("()=>[hero.armL.rotation.z, hero.armR.rotation.z, +hero.rod.position.x.toFixed(2), hero.rod.rotation.z]"); ok(r == [0, 0, .25, 0], "① 끝나면 팔 · 낚싯대 제자리 %s" % r)
        ok(not real_errs(errs), "오류 없음 %s" % real_errs(errs)[:3]); await ctx.close()
        # ⑧ 가로 휴대폰
        ctx, pg, errs, until = await town("FT784L", {"width": 844, "height": 390}); E = pg.evaluate; await E(GO, "dock"); await pg.wait_for_timeout(400); await E(FISH); ok(await catch_l(E, until), "⑧ 가로에서 잡기까지")
        r = await E("()=>{ const o=document.getElementById('qOk'), b=o.getBoundingClientRect(); return {fit:o.scrollWidth<=o.clientWidth+1, h:b.height>=44, in:b.right<=innerWidth && b.bottom<=innerHeight}; }"); ok(all(r.values()), "⑧ 「한 번 더!」 글이 안 잘림 %s" % r)
        await E("()=>{ FISHX.S.cardT-=2000; closeCatch(); const i=document.getElementById('ipBan'); i.style.display='flex'; i.innerHTML='<i>🏆</i>낚시 대회 <b>9:59</b> <small>1등 토토 88cm · 나 2등</small>'; const a=FISHX.bestAim(); cast(a[0],a[1]); }"); await until("()=>F.st==='wait'||F.st==='bite'"); await E("()=>{ if(F.st==='wait') bite(); F.fish=FISH_BY.shark; F.cm=200; F.v=.5; F.t=.1; tapWhileFishing(); winFight(); }"); await until("()=>document.getElementById('fxUp').classList.contains('on')", 30)
        r = await E("()=>{ const f=FISHX.S.pos.clone().project(camera), x=(f.x+1)/2*innerWidth, y=(1-f.y)/2*innerHeight, hit=id=>{ const b=document.getElementById(id).getBoundingClientRect(); return x>b.left-20 && x<b.right+20 && y>b.top-20 && y<b.bottom+20; }; return {up:hit('fxUp'), ban:hit('ipBan')}; }"); ok(not r["up"] and not r["ban"], "⑧ 휙! · 대회 알림이 물고기를 안 가림 %s" % r)
        ok(not real_errs(errs), "오류 없음 %s" % real_errs(errs)[:3]); await ctx.close(); await br.close()
    print("\nFAIL" if bad else "\nPASS", len(bad)); sys.exit(1 if bad else 0)

async def catch_l(E, until):
    await until("()=>F.st==='aim'"); await E("()=>{ const a=FISHX.bestAim(); cast(a[0],a[1]); }"); await until("()=>F.st==='wait'||F.st==='bite'")
    await E("()=>{ if(F.st==='wait') bite(); F.fish=FISH_BY.carp; F.cm=60; F.v=.5; F.sh=0; F.t=.1; tapWhileFishing(); winFight(); FISHX.S.pull=true; }"); q = await until("()=>F.st==='quiz'"); await E("()=>clearTimeout(F._qt)"); return q
asyncio.run(main())

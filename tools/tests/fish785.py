"""(v785) 낚시 · 새해 마을 다듬기 — 사용자(12-31): 「둘다 조금더개선하고 버그잡은다음에 올리자」
  ① 낚시 대회 물음은 잡은 카드를 닫은 뒤에 한 번 (전엔 처음 잡은 순간 카드와 물고기를 덮었음) · 「네」 = 코인 20 · 기록
  ② 안내 글이 두 줄이어도 대회 표시와 안 겹침 · 물고기 이름 막대는 그 아래 · 눕힌 휴대폰 = 대회 표시가 왼쪽 아래 · 「한 번 더」 글자가 단추 안
  ③ 던질 물이 내 머리 · 화면 밖에 안 가림 (네 화면 8% 아래) · 경고 글은 잠깐 뒤 원래 안내로
  ④ 줄 끝 = 물고기 입 · 손바닥이 먼저 닿아 있어도 새 손가락의 톡이 들음
  ⑤ 카메라 바로 앞 갈대 · 기둥은 통째로 안 그림(토막 남지 않음) · 바다 낚시도 켜지고 꺼짐
  ⑥ 새해: 종 단추 글이 단추 안 · 한복 안내는 한 번만 · 거리 줄 기둥에 받침돌"""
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
OCC = """()=>{ const S=FISHX.S, H=new THREE.Vector3(hero.g.position.x,1.12,hero.g.position.z), f=FISHX.focus(hero.g.position); setCam(f.c, fitFor(f), f.pitch); const h=H.clone().project(camera), R=H.clone().add(new THREE.Vector3(S.Rc[0]*.47,0,S.Rc[1]*.47)).project(camera), as=innerWidth/innerHeight, hr=Math.abs(R.x-h.x)*as; let n=0,b=0;
 for(let u=S.near+.2;u<=S.far;u+=(S.far-S.near-.2)/5) for(let v=S.vc-S.wd;v<=S.vc+S.wd+.01;v+=S.wd/5){ const w=FISHX.W3(u,v), q=new THREE.Vector3(w[0],WL,w[1]).project(camera); n++; if(Math.hypot((q.x-h.x)*as,q.y-h.y)<hr || Math.abs(q.x)>1 || Math.abs(q.y)>1) b++; } return b/n; }"""

async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        ctx, pg, errs = await boot(br, "포포", "FT785", vp={"width": 390, "height": 844}, isle=False); pg.set_default_timeout(90000); E = pg.evaluate
        await pg.goto(ORIGIN + "proto/house.html?isle=1&season=winter&newyear=1&iplay=test&ft=on"); await pg.wait_for_timeout(2600)
        await E("()=>{ window.tod=()=>'d'; HOUSE.setWx(false); HOUSE.setRush(false); store('hyeng_proto_baitok',1); casts=20; window._ts=[]; const t0=toast; toast=function(h){ window._ts.push(String(h)); return t0.apply(this,arguments); }; HOUSE.exitRoom(); }")
        async def until(js, n=150, ms=100):
            for _ in range(n):
                if await E(js): return True
                await pg.wait_for_timeout(ms)
            return False
        await until("()=>HOUSE.place()==='isle' && !HOUSE.trip().busy", 240, 250)
        # ⑥ 새해
        hb = await until("()=>window._ts.some(t=>/한복이 공짜/.test(t))", 300, 150); n = await E("()=>[window._ts.filter(t=>/한복이 공짜/.test(t)).length, Object.keys(localStorage).filter(k=>/hyeng_ny_hb/.test(k)).length]")
        ok(hb and n == [1, 1], "⑥ 한복 안내 한 번 %s" % n)
        await E("()=>{ const L=[]; NYEAR.labels(L); const p=L.find(l=>l.k==='ny_bell').p, dx=ISLE.OX-p[0], dz=ISLE.OZ-p[2], m=Math.hypot(dx,dz); TFAC.warp(p[0]+dx/m*2.6,p[2]+dz/m*2.6); }")
        ok(await until("()=>document.getElementById('ihAct').classList.contains('on') && /종 치기/.test(document.getElementById('ihAct').innerText)"), "⑥ 종 앞 = 단추"); r = await E("()=>{ const s=document.querySelector('#ihAct span'); return [s.textContent, s.scrollWidth<=s.clientWidth+1]; }"); ok(r == ["종 치기", True], "⑥ 종 단추 글이 단추 안에 %s" % r)
        # 낚시
        await E("()=>{ const e=ISLE.SPOT.dockEnd; TFAC.warp(e[0]+.5,e[1]+.5); setBait(20); try{ TECO.addCoin(100); }catch(e){} }"); await pg.wait_for_timeout(1200); await E("()=>ISLE.fishHere()"); await until("()=>F.st==='aim'")
        async def catch(cm):
            await until("()=>F.st==='aim'"); await E("()=>{ const a=FISHX.bestAim(); cast(a[0],a[1]); }"); await until("()=>F.st==='wait'||F.st==='bite'")
            await E("(c)=>{ if(F.st==='wait') bite(); F.fish=FISH_BY.carp; F.cm=c; F.v=.5; F.sh=0; F.t=.1; tapWhileFishing(); }", cm)
        # ④ 줄 끝
        await catch(70); await E("()=>{ FG.rush=false; FG.rt=9; F.hold=false; FISHX.S.leap=null; }"); await pg.wait_for_timeout(900)
        r = await E("()=>{ const S=FISHX.S, f=S.fm, d=S.lineTo.clone().sub(f.w.position), a=(d.x*Math.cos(S.ha)+d.z*Math.sin(S.ha))/f.L; return +a.toFixed(2); }"); ok(.38 <= r <= .55, "④ 줄 끝이 머리 쪽 (몸 길이의 %s 앞)" % r)
        # ① 대회
        await E("()=>{ winFight(); FISHX.S.pull=true; }"); await until("()=>F.st==='quiz'", 200); await E("()=>clearTimeout(F._qt)"); await pg.wait_for_timeout(900)
        a = await E("()=>document.getElementById('ask').classList.contains('on')"); await E("()=>closeCatch()"); b = await until("()=>document.getElementById('ask').classList.contains('on') && /낚시 대회/.test(document.getElementById('ask').innerText)", 40); st = await E("()=>F.st")
        ok(not a and b and st == "aim", "① 카드 때는 안 묻고 닫은 뒤에 물음 %s %s %s" % (a, b, st))
        await E("()=>[...document.querySelectorAll('#ask button')].find(b=>/네/.test(b.textContent)).click()"); await pg.wait_for_timeout(500); ok(await E("()=>window._ts.some(t=>/대회 기록/.test(t) && /70cm/.test(t))"), "① 「네」 → 기록 70cm")
        # ② 겹침
        GAP = "()=>{ const R=i=>document.getElementById(i).getBoundingClientRect(), t=R('fxTip'), b=R('ipBan'), q=R('fxQuit'), d=R('fxDial'), hit=(a,b)=>a.width&&b.width&&a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top; return {on:document.getElementById('ipBan').classList.contains('on'), two:t.height>60, tb:hit(t,b), qb:hit(q,b), db:hit(d,b), top:FISHX.S.topY, bb:b.bottom, bt:b.top}; }"
        await until("()=>document.getElementById('ipBan').classList.contains('on')"); await E("()=>FISHX.end('줄이 끊어졌어요! <b>빨간색</b>이 되기 전에 손을 떼요',false,true)"); await pg.wait_for_timeout(700); r = await E(GAP)
        ok(r["on"] and r["two"] and not r["tb"] and r["top"] >= r["bb"] + 30, "② 두 줄 안내와 대회 표시가 안 겹침 · 이름 막대는 그 아래 %s" % r)
        ok(await until("()=>/코앞/.test(document.getElementById('fxTip').textContent)", 300), "③ 경고 글은 잠깐 뒤 원래 안내로")
        # ④ 손바닥
        await E("()=>{ const a=FISHX.bestAim(); cast(a[0],a[1]); }"); await until("()=>F.st==='wait'")
        r = await E("()=>{ const P=document.getElementById('fxPad'), ev=(t,id,x,y)=>P.dispatchEvent(new PointerEvent(t,{pointerId:id,pointerType:'touch',clientX:x,clientY:y,bubbles:true,cancelable:true})); F.nibbling=false; ev('pointerdown',11,40,780); const a=FISHX.S.tw; ev('pointerdown',12,250,500); const b=FISHX.S.tw; ev('pointerup',12,250,500); ev('pointerup',11,40,780); return [a,b,F.st]; }"); ok(r[1] == r[0] + 1 or r[2] != "wait", "④ 손바닥 뒤 새 손가락 톡이 들음 %s" % r)
        # ⑤ 가까운 물건 · 바다
        await E("()=>{ FISHX.leave(); }"); await pg.wait_for_timeout(300)
        r = await E("()=>{ FISHX.leave(); const c=ISLE.SPOT.sea; TFAC.warp(c[0],c[2]); return ISLE.seaHere(); }"); await E("()=>ISLE.fishSea()"); await pg.wait_for_timeout(1500); a = await E("()=>[FISHX.on(), TOON.nearV()>1001]"); await E("()=>FISHX.leave()"); await pg.wait_for_timeout(700); b = await E("()=>[FISHX.on(), TOON.nearV()>900]"); ok(r and a == [True, True] and b == [False, False], "⑤ 바다 낚시 켜짐 · 꺼짐 %s %s" % (a, b))
        # ③ 가림 · 눕힌 휴대폰
        await E("()=>{ const e=ISLE.SPOT.dockEnd; TFAC.warp(e[0]+.5,e[1]+.5); }")
        for vp in ((390, 844), (820, 1180), (1180, 820), (844, 390)):
            await pg.set_viewport_size({"width": vp[0], "height": vp[1]}); await pg.wait_for_timeout(500); await E("()=>{ FISHX.leave(); ISLE.fishHere(); }"); await pg.wait_for_timeout(1800); r = await E(OCC); ok(r <= .08, "③ %dx%d 가려진 물 %.0f%%" % (vp[0], vp[1], r * 100))
        await catch(60); await E("()=>{ F.hold=false; FG.rush=true; FG.rt=5; }"); await pg.wait_for_timeout(700); r = await E(GAP); ok(not r["on"] or not (r["tb"] or r["qb"] or r["db"]), "② 눕힌 휴대폰: 안내 · 대회 표시 · 이름 막대가 안 겹침 %s" % r)
        await E("()=>{ FG.rush=false; winFight(); FISHX.S.pull=true; }"); await until("()=>F.st==='quiz'", 200); await E("()=>clearTimeout(F._qt)"); await pg.wait_for_timeout(600); r = await E("()=>{ const b=document.getElementById('qOk'); return [b.scrollWidth<=b.clientWidth+1, b.getBoundingClientRect().height>=48]; }"); ok(all(r), "② 눕힌 휴대폰 「한 번 더」 글자가 단추 안 %s" % r)
        ok(not real_errs(errs), "오류 없음 %s" % real_errs(errs)[:3]); await br.close()
    print("\nFAIL" if bad else "\nPASS", len(bad)); sys.exit(1 if bad else 0)
asyncio.run(main())

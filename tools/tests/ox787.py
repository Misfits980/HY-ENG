"""(v787) ⭕❌ OX 단어 마당 무대 — 사용자(01-01): 「마이타운에 다른게임들도 업데이트된거랑 … 이번에 한번다시해줘」
  ① 전광판 · 두 판 · 동물 친구가 생기고 옛 납작한 판은 숨음 · 기둥만 막힘
  ② 이름표를 누르면 마당 안으로 걸어 들어감 → 두 판과 전광판이 모두 화면 안 (휴대폰 세로 · 가로 · 패드)
  ③ 화살표로 왼쪽 = O 판 · 오른쪽 = X 판 · 가운데 서 있으면 안 튀어나감(연속만 끊김)
  ④ 맞으면 연속 +1 · 서 있던 판 그대로 / 틀리면 그 판이 내려가고 밖으로 튀어나옴 · 잠금(F.st) 풀림 · 다시 걸을 수 있음
  ⑤ 낱말 = 답이 하나로 정해지는 것만 · 틀린 문제는 그림 · 뜻이 다 다름 · 🪙 하루 한도 그대로
  ⑥ 나가면 카메라 · 화면 글 제자리 · 오류 0"""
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
Q = "(ms)=>{ const P=12000, now=IPLAY.T(), k=Math.floor(now/P)+1; TWN8.test+=(k*P+ms)-now; return [k, IPLAY.oxQ(k).yes]; }"
AT = "([dx,dz])=>{ const c=ISLE.SPOT.oxC; hero.slide=null; hero.path=[]; hero.moving=false; hero.g.position.set(c[0]+dx,0,c[1]+dz); hero.cx=Math.floor(c[0]+dx); hero.cz=Math.floor(c[1]+dz); dirty=true; }"
async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        async def wait(pg, js, n=240):
            for _ in range(n):
                try:
                    if await pg.evaluate(js): return True
                except Exception: pass
                await pg.wait_for_timeout(80)
            return False
        ctx, pg, errs = await boot(br, "포포", "OXX787", vp={"width": 390, "height": 844}, isle=False); pg.set_default_timeout(90000); E = pg.evaluate
        await pg.goto(ORIGIN + "proto/house.html?isle=1&newyear=0&xmas=0"); await pg.wait_for_timeout(2600)
        await E("()=>{ window.tod=()=>'d'; HOUSE.setWx(false); HOUSE.setRush(false); store('hyeng_proto_snow','w2026'); renderer.setPixelRatio(.6); HOUSE.exitRoom(); }"); await wait(pg, "()=>HOUSE.place()==='isle' && !HOUSE.trip().busy && OXX.S.G")
        r = await E("()=>({pl:Object.keys(OXX.S.pl).length, fr:OXX.S.fr.length, old:['oxO','oxX'].filter(k=>ISLE.G.userData[k].visible).length, blk:[-2.35,2.35].map(u=>ISLE.blocked(Math.floor(ISLE.SPOT.oxC[0]+u),Math.floor(ISLE.SPOT.oxC[1]-4.55)))})"); ok(r["pl"] == 2 and r["fr"] >= 2 and r["old"] == 0 and all(r["blk"]), "① 무대가 생기고 옛 판은 숨음 " + str(r))
        await E("()=>{ const c=ISLE.SPOT.oxC; TFAC.warp(c[0],c[1]+5.6); }"); await pg.wait_for_timeout(900); await E("()=>LBL_DEF.isle().find(l=>l.k==='ox').act()"); g = await wait(pg, "()=>OXX.on()", 200); ok(g, "② 이름표를 누르면 마당 안으로 걸어 들어감 → 무대 카메라")
        VIS = "()=>{ const c=ISLE.SPOT.oxC, W=innerWidth, H=innerHeight, V=(x,y,z)=>{ const v=new THREE.Vector3(c[0]+x,y,c[1]+z).project(camera); return [(v.x+1)/2*W,(1-v.y)/2*H]; }; return [[-3.35,0,1.5],[3.35,0,1.5],[-3.35,0,-1.5],[3.35,0,-1.5],[-2.75,1.3,-4.5],[2.75,1.3,-4.5],[-2.75,3.6,-4.5],[2.75,3.6,-4.5]].map(q=>V(...q)).filter(q=>q[0]<2||q[0]>W-2||q[1]<50||q[1]>H-4).length; }"
        for nm, vp in (("휴대폰 세로", (390, 844)), ("휴대폰 가로", (844, 390)), ("패드", (820, 1180)), ("패드 가로", (1180, 820))):
            await pg.set_viewport_size({"width": vp[0], "height": vp[1]}); await E(AT, [0, 2.2]); await pg.wait_for_timeout(2600); n = await E(VIS); b = await E("()=>{ const a=document.querySelector('#oxH .p').getBoundingClientRect(); return [Math.round(a.left),Math.round(a.right),innerWidth]; }"); ok(n == 0 and b[0] >= 0 and b[1] <= b[2], "② %s: 두 판 · 전광판 모두 화면 안 %s" % (nm, (n, b)))
        await pg.set_viewport_size({"width": 390, "height": 844}); await pg.wait_for_timeout(1500)
        for key, want in (("ArrowLeft", "O"), ("ArrowRight", "X")):
            await E(AT, [0, .4]); await E("()=>{ IPLAY.S.ox.lastAt=null; }"); await E(Q, 1500);   # 시각을 건너뛰어 앞 문제가 뒤늦게 채점되는 것은 시험에서만 생김
            await pg.wait_for_timeout(300); await pg.keyboard.down(key); g = await wait(pg, "()=>IPLAY.oxIn()==='%s' && Math.abs(hero.g.position.x-ISLE.SPOT.oxC[0])>1" % want, 90); await pg.keyboard.up(key); ok(g, "③ %s = %s 판" % (key, want)); y = await E("()=>Math.abs(Math.atan2(Math.sin(yaw),Math.cos(yaw)))"); ok(y < .12, "③ 걸어도 카메라가 전광판 쪽 그대로 (%.2f)" % y)
        # 맞힘
        st = await E("()=>IPLAY.S.ox.st"); k, yes = await E(Q, 8200); await E(AT, [-1.9 if yes else 1.9, .3]); await wait(pg, "()=>IPLAY.S.ox.judged===%d" % k); await pg.wait_for_timeout(700)
        r = await E("()=>({st:IPLAY.S.ox.st, at:IPLAY.oxIn(), f:F.st, up:OXX.S.pl[IPLAY.oxQ(%d).yes?'O':'X'].P.visible, dn:OXX.S.pl[IPLAY.oxQ(%d).yes?'X':'O'].k})" % (k, k)); ok(r["st"] == st+1 and r["at"] == ("O" if yes else "X") and r["up"] and r["dn"] > .8 and r["f"] == "idle", "④ 맞으면 연속 +1 · 내 판 그대로 · 다른 판은 내려감 " + str(r))
        # 틀림
        k, yes = await E(Q, 8200); await E(AT, [1.9 if yes else -1.9, .3]); await wait(pg, "()=>IPLAY.S.ox.judged===%d" % k); mn = 9
        for _ in range(12): mn = min(mn, await E("()=>hero.body.position.y")); await pg.wait_for_timeout(60)
        await wait(pg, "()=>!OXX.out()", 60); await pg.wait_for_timeout(300); r = await E("()=>{ const p=hero.g.position, c=ISLE.SPOT.oxC; return {st:IPLAY.S.ox.st, at:IPLAY.oxIn(), f:F.st, d:+Math.hypot(p.x-c[0],p.z-c[1]).toFixed(2), blk:ISLE.blocked(hero.cx,hero.cz), y:+hero.body.position.y.toFixed(2)}; }"); ok(r["st"] == 0 and not r["at"] and r["f"] == "idle" and r["d"] > 3.9 and not r["blk"] and mn < -.3 and abs(r["y"]) < .12, "④ 틀리면 쑥(%.1f) → 밖으로 · 잠금 풀림 %s" % (mn, r))
        x0 = await E("()=>hero.g.position.z"); await pg.keyboard.down("ArrowDown"); await pg.wait_for_timeout(900); await pg.keyboard.up("ArrowDown"); ok(abs(await E("()=>hero.g.position.z")-x0) > .2, "④ 튀어나온 뒤 바로 걸을 수 있음")
        # 가운데
        await E("()=>{ IPLAY.S.ox.st=3; }"); k, yes = await E(Q, 8200); await E(AT, [0, .3]); await wait(pg, "()=>IPLAY.S.ox.judged===%d" % k); await pg.wait_for_timeout(500); r = await E("()=>({at:IPLAY.oxIn(), st:IPLAY.S.ox.st, f:F.st})"); ok(r == {"at": "mid", "st": 0, "f": "idle"}, "③ 가운데면 안 튀어나감 · 연속만 끊김 " + str(r))
        r = await E("()=>{ let n=0, b=0, y=0, kd=0; const em={}; IPLAY.OXW.forEach(w=>{ (em[w[2]]=em[w[2]]||[]).push(w[0]); }); for(let i=0;i<6000;i++){ const q=IPLAY.oxQ(i); n++; if(q.yes) y++; if(q.kind) kd++; if(!q.yes && (q.w[0]===q.shown[0]||q.w[1]===q.shown[1]||q.w[2]===q.shown[2])) b++; } return {len:IPLAY.OXW.length, b, y:y/n, kd:kd/n, dup:Object.values(em).filter(a=>a.length>1)}; }"); ok(r["len"] > 150 and r["b"] == 0 and .45 < r["y"] < .55 and .25 < r["kd"] < .42 and not r["dup"], "⑤ 낱말 %d개 · 그림이 겹치는 낱말 없음 · 정답 반반 %s" % (r["len"], r))
        # 5연속 코인 · 하루 한도
        r = await E("()=>{ const k='hyeng_isle_oxg_'+IPLAY.day(); localStorage.setItem(k,'0'); const a=IPLAY.oxCoin(); localStorage.setItem(k,'10'); const b=IPLAY.oxCoin(); localStorage.removeItem(k); return [a,b]; }"); ok(r == [5, 0], "⑤ 🪙 하루 5번 한도 그대로 " + str(r))
        await E(AT, [0, 7.4]); await pg.wait_for_timeout(1200); r = await E("()=>({on:OXX.on(), c:document.body.classList.contains('oxin'), h:getComputedStyle(document.getElementById('oxH')).display})"); ok(not r["on"] and not r["c"] and r["h"] == "none", "⑥ 나가면 화면 글 · 카메라 제자리 " + str(r))
        ok(not errs, "오류 0 " + str(errs[:3])); await ctx.close(); await br.close()
    print("\n결과:", "모두 통과" if not bad else "실패 " + str(len(bad)) + " " + str(bad)); sys.exit(1 if bad else 0)
asyncio.run(main())

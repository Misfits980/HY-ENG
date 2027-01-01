"""(v788) ⭕❌ OX 살아남기 — 사용자(01-01 16:09): 「ox는생각보다 재미가없어」
  ① 무대 · 전광판 · 동물 친구가 생김 · 전광판 기둥만 막힘
  ② 이름표를 누르면 걸어 들어감 → 두 판과 전광판이 모두 화면 안 (휴대폰 세로 · 가로 · 패드) · 카메라는 전광판 쪽 그대로
  ③ 한 판 = 딱 60초 · 문제 8개 · 뒤집힌 뒤 다시 걸어갈 시간이 남음 · 속임수도 있음 · 모든 기기 같은 값
  ④ 화살표로 판에 올라감 · 맞으면 연속 +1 · 틀리면 하트 -1 · 쑥 빠졌다가 무대 안으로 · 잠금 풀림
  ⑤ 판이 뒤집히면 선 자리의 글자가 바뀜 · 작아지면 가장자리는 판이 아님 · 막대: 서 있으면 밀려남 · 점프하면 안 맞음
  ⑥ 하트 0 = 유령 → 두 번 이어 맞히면 부활 · 친구를 밀 수 있음
  ⑦ 끝 = 순위 · 살아남으면 🪙10 (하루 5번까지) · 유령이면 안 줌 · 다음 판 하트 3개
  ⑧ 낱말 · 문장 = 답이 하나 · 나가면 화면 글 제자리 · 오류 0"""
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
JS = "const JL=[5600,5400,5200,4800,4600,4200,3900,4200], MS=(q,t)=>3500+JL.slice(0,q).reduce((a,b)=>a+b+1700,0)+t;"
# o = {q 번째 문제, t ms, g 방해물, real 진짜 뒤집힘, kind} → 그 시각으로 건너뜀
GO = "(o)=>{ " + JS + """ let r=Math.floor(IPLAY.T()/60000)+1; for(let k=0;k<900;k++,r++){ const a=IPLAY.oxT(r*60000+MS(o.q,20)); if(o.g!=null && a.g.join('+')!==o.g) continue; const fl=IPLAY.oxT(r*60000+MS(o.q,JL[o.q]-20)).flip!==a.flip; if(o.real!=null && fl!==o.real) continue; TWN8.test+=(r*60000+MS(o.q,o.t))-IPLAY.T(); const q=IPLAY.oxQ(a.i); return {r, i:a.i, yes:q.yes, w:q.w[0]}; } return null; }"""
TO = "([q,t])=>{ " + JS + " const r=Math.floor(IPLAY.T()/60000); TWN8.test+=(q>7?r*60000+55000+t:r*60000+MS(q,t))-IPLAY.T(); const a=IPLAY.oxT(); return {i:a.i, yes:IPLAY.oxQ(a.i).yes}; }"
AT = "([l,z])=>{ const c=ISLE.SPOT.oxC, x=l==='mid'?0:OXX.sideX(l); hero.slide=null; hero.path=[]; hero.moving=false; hero.g.position.set(c[0]+x,0,c[1]+z); hero.cx=Math.floor(c[0]+x); hero.cz=Math.floor(c[1]+z); dirty=true; }"
ST = "()=>({ph:IPLAY.oxT().ph, t:IPLAY.oxT().t, at:OXX.at(), hp:OXX.S.hp, gh:OXX.S.gh, n:OXX.S.n, ok:OXX.S.ok, st:IPLAY.S.ox.st, f:F.st, lv:OXX.alive(), jd:OXX.S.jd})"
async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        async def wait(js, n=260):
            for _ in range(n):
                try:
                    if await pg.evaluate(js): return True
                except Exception: pass
                await pg.wait_for_timeout(50)
            return False
        ctx, pg, errs = await boot(br, "포포", "OXX788", vp={"width": 390, "height": 844}, isle=False); pg.set_default_timeout(90000); E = pg.evaluate
        await pg.goto(ORIGIN + "proto/house.html?isle=1&newyear=0&xmas=0"); await pg.wait_for_timeout(2600)
        await E("()=>{ window.tod=()=>'d'; HOUSE.setWx(false); HOUSE.setRush(false); store('hyeng_proto_snow','w2026'); renderer.setPixelRatio(.5); HOUSE.exitRoom(); }"); await wait("()=>HOUSE.place()==='isle' && !HOUSE.trip().busy && !!OXX.S.pl")
        r = await E("()=>({pl:OXX.S.pl.length, fr:OXX.S.fr.length, old:['oxO','oxX'].filter(k=>ISLE.G.userData[k].visible).length, blk:[-2.35,2.35].map(u=>ISLE.blocked(Math.floor(ISLE.SPOT.oxC[0]+u),Math.floor(ISLE.SPOT.oxC[1]-4.55)))})"); ok(r["pl"] == 2 and r["fr"] >= 4 and r["old"] == 0 and all(r["blk"]), "① 무대 · 친구 %d · 옛 판 숨음" % r["fr"])
        await E("()=>{ const c=ISLE.SPOT.oxC; TFAC.warp(c[0],c[1]+5.6); }"); await pg.wait_for_timeout(900); await E("()=>LBL_DEF.isle().find(l=>l.k==='ox').act()"); ok(await wait("()=>OXX.on()"), "② 이름표를 누르면 무대로 걸어 들어감")
        VIS = "()=>{ const c=ISLE.SPOT.oxC, W=innerWidth, H=innerHeight, V=(x,y,z)=>{ const v=new THREE.Vector3(c[0]+x,y,c[1]+z).project(camera); return [(v.x+1)/2*W,(1-v.y)/2*H]; }; return [[-3.35,0,1.5],[3.35,0,1.5],[-3.35,0,-1.5],[3.35,0,-1.5],[-2.75,1.3,-4.5],[2.75,1.3,-4.5],[-2.75,3.6,-4.5],[2.75,3.6,-4.5]].map(q=>V(...q)).filter(q=>q[0]<2||q[0]>W-2||q[1]<50||q[1]>H-4).length; }"
        for nm, vp in (("휴대폰 세로", (390, 844)), ("휴대폰 가로", (844, 390)), ("패드", (820, 1180)), ("패드 가로", (1180, 820))):
            await pg.set_viewport_size({"width": vp[0], "height": vp[1]}); await E(AT, ["mid", 2.2]); await pg.wait_for_timeout(2400); n = await E(VIS); b = await E("()=>{ const a=document.querySelector('#oxH .p').getBoundingClientRect(); return [Math.round(a.left),Math.round(a.right)]; }"); ok(n == 0 and b[0] >= 0 and b[1] <= vp[0], "② %s: 두 판 · 전광판 모두 화면 안" % nm)
        await pg.set_viewport_size({"width": 390, "height": 844}); await pg.wait_for_timeout(900)
        r = await E("()=>{ " + JS + """ let bd=0, real=0, fake=0, min=9, same=true, g={}; for(let r=5000;r<5300;r++){ const s=IPLAY.oxT(r*60000), e=IPLAY.oxT(r*60000+59990); if(s.ph!=='in'||e.ph!=='end'||e.r!==r) bd++; for(let q=0;q<8;q++){ const a=IPLAY.oxT(r*60000+MS(q,10)), z=IPLAY.oxT(r*60000+MS(q,JL[q]-10)), w=IPLAY.oxT(r*60000+MS(q,JL[q]+10)); if(a.q!==q||a.ph!=='q'||w.ph!=='a'||w.i!==a.i||w.flip!==z.flip) bd++; a.g.forEach(x=>g[x]=(g[x]||0)+1); if(q<2 && a.g.length) bd++; if(a.g.includes('swap')){ if(z.flip!==a.flip){ real++; let t=JL[q]-10; while(t>0 && IPLAY.oxT(r*60000+MS(q,t)).flip===z.flip) t-=20; min=Math.min(min,(JL[q]-t)/1000); } else fake++; } else if(z.flip!==a.flip) bd++; } } return {bd, real, fake, min, g}; }"""); ok(r["bd"] == 0 and r["real"] > r["fake"] > 40 and r["min"] >= 2.2 and all(r["g"].get(k, 0) > 300 for k in ("swap", "bar", "small")), "③ 한 판 60초 · 문제 8 · 뒤집힌 뒤 %.1f초 남음 · 방해물 %s" % (r["min"], r))
        # ④ 화살표 · 맞힘 · 틀림
        k = await E(GO, {"q": 0, "t": 300}); await E(AT, ["mid", .3]); l = "O" if k["yes"] else "X"; key = "ArrowLeft" if (await E("(l)=>OXX.sideX(l)", l)) < 0 else "ArrowRight"; await pg.keyboard.down(key); g = await wait("()=>OXX.at()==='%s' && Math.abs(hero.g.position.x-ISLE.SPOT.oxC[0])>1.2" % l); await pg.keyboard.up(key); y = await E("()=>Math.abs(Math.atan2(Math.sin(yaw),Math.cos(yaw)))"); ok(g and y < .12, "④ 화살표로 맞는 판에 · 카메라 그대로 (%.2f)" % y)
        s0 = await E(ST); await E(TO, [0, 5300]); await wait("()=>OXX.S.jd===%d" % k["i"]); await pg.wait_for_timeout(300); s = await E(ST); ok(s["st"] == s0["st"]+1 and s["hp"] == 3 and s["ok"] == 1 and s["f"] == "idle" and s["at"] == l, "④ 맞으면 연속 +1 · 하트 그대로 · 내 판 그대로 %s" % {x: s[x] for x in ("st", "hp", "ok")})
        k = await E(TO, [1, 4900]); await E(AT, ["X" if k["yes"] else "O", .2]); await wait("()=>OXX.S.jd===%d" % k["i"]); mn = 9
        for _ in range(14): mn = min(mn, await E("()=>hero.body.position.y")); await pg.wait_for_timeout(40)
        await wait("()=>!OXX.out() && F.st==='idle'"); s = await E(ST); d = await E("()=>{ const c=ISLE.SPOT.oxC,p=hero.g.position; return [Math.hypot(p.x-c[0],p.z-c[1]), ISLE.blocked(hero.cx,hero.cz)]; }"); ok(s["hp"] == 2 and s["st"] == 0 and mn < -.3 and d[0] < 4 and not d[1], "④ 틀리면 하트 -1 · 쑥(%.1f) 빠졌다가 무대 안으로 · 잠금 풀림" % mn)
        # ⑤ 뒤집힘
        k = await E(GO, {"q": 3, "t": 1700, "g": "swap", "real": True}); await E(AT, ["O", .2]); a = (await E(ST))["at"]; await E(TO, [3, 4800-1900]); await pg.wait_for_timeout(250); b = (await E(ST))["at"]; ok(a == "O" and b == "X", "⑤ 판이 뒤집히면 선 자리가 %s → %s" % (a, b))
        k = await E(GO, {"q": 2, "t": 600, "g": "small"}); await E(AT, ["O", 1.4]); a = (await E(ST))["at"]; await E(TO, [2, 3200]); await pg.wait_for_timeout(300); b = (await E(ST))["at"]; ok(a == "O" and b == "mid", "⑤ 판이 작아지면 가장자리는 판 밖 (%s → %s)" % (a, b))
        k = await E(GO, {"q": 4, "t": 100, "g": "bar"}); await E(AT, ["O", .3]); x0 = await E("()=>[hero.g.position.x,hero.g.position.z]"); g = await wait("()=>F.st==='oxhit'", 90); await wait("()=>F.st==='idle'"); x1 = await E("()=>[hero.g.position.x,hero.g.position.z]"); ok(g and abs(x1[0]-x0[0])+abs(x1[1]-x0[1]) > .6, "⑤ 막대에 서 있으면 밀려남 (%.1f칸) · 잠금 풀림" % (abs(x1[0]-x0[0])+abs(x1[1]-x0[1])))
        r = await E("""()=>new Promise(res=>{ let hits=0, jumps=0, n=0; OXX.S.safe=0; const T0=IPLAY.T(); const f=()=>{ const T=IPLAY.oxT(), c=ISLE.SPOT.oxC, p=hero.g.position; if(T.ph!=='q'||T.g.indexOf('bar')<0){ res([hits,jumps]); return; } p.y=.6; if(F.st==='oxhit') hits++; n++; requestAnimationFrame(f); }; f(); })"""); ok(r[0] == 0, "⑤ 떠 있으면 막대에 안 맞음"); await E("()=>{ hero.g.position.y=0; }")
        # ⑥ 유령 · 부활 · 밀기
        k = await E(GO, {"q": 0, "t": 4700}); await pg.wait_for_timeout(120); await E("()=>{ OXX.S.hp=1; }"); await E(AT, ["X" if k["yes"] else "O", .2]); await wait("()=>OXX.S.jd===%d" % k["i"]); s = await E(ST); ok(s["gh"] and s["hp"] == 0, "⑥ 하트가 다 떨어지면 유령"); await wait("()=>!OXX.out()")
        for q in (1, 2):
            k = await E(TO, [q, 3000]); await E(AT, ["O" if k["yes"] else "X", 0]); await E(TO, [q, [0, 4900, 4700][q]]); await wait("()=>OXX.S.jd===%d" % k["i"]); await pg.wait_for_timeout(100); s = await E(ST)
            ok(s["gh"] == (q == 1) and s["hp"] == (0 if q == 1 else 1), "⑥ 유령이 %d번 이어 맞힘 → %s" % (q, "아직 유령" if q == 1 else "부활 ❤️"))
        await E(GO, {"q": 0, "t": 300}); await pg.wait_for_timeout(200); r = await E("""()=>new Promise(res=>{ const f=OXX.S.fr.find(f=>f.hp>0), c=ISLE.SPOT.oxC; f.st='idle'; f.say=null; f.x=f.tx=.9; f.z=f.tz=0; hero.g.position.set(c[0]+.2,0,c[1]); const x0=f.x; let n=0; hero.moving=true; const g=()=>{ hero.g.position.x=Math.min(c[0]+1.6,hero.g.position.x+.04); if(++n<40) requestAnimationFrame(g); else { hero.moving=false; res(f.x-x0); } }; g(); })"""); ok(r > .5, "⑥ 친구를 밀면 밀림 (%.1f칸)" % r)
        # ⑦ 끝
        await E("()=>localStorage.removeItem('hyeng_isle_oxg_'+IPLAY.day())"); k = await E(GO, {"q": 0, "t": 4800}); await pg.wait_for_timeout(150); await E(AT, ["O" if k["yes"] else "X", 0]); await wait("()=>OXX.S.jd===%d" % k["i"]); c0 = await E("()=>TECO.coins()"); await E("()=>{ OXX.S.n=7; OXX.S.ok=6; OXX.S.hp=2; OXX.S.join=0; }"); await E(TO, [8, 200]); g = await wait("()=>!!OXX.S.res"); r = await E("()=>({c:TECO.coins(), me:OXX.S.res.me, n:OXX.S.res.L.length, left:IPLAY.oxCoin(), w:document.querySelector('#oxH .w').textContent})"); ok(g and r["c"] == c0+10 and r["me"] >= 1 and r["left"] == 4 and "등" in r["w"], "⑦ 살아남으면 순위 + 🪙10 %s" % r)
        await E("()=>{ localStorage.setItem('hyeng_isle_oxg_'+IPLAY.day(),'10'); }"); c0 = await E("()=>TECO.coins()"); r = await E("()=>[IPLAY.oxPay(), IPLAY.oxCoin()]"); ok(r == [0, 0] and await E("()=>TECO.coins()") == c0, "⑦ 하루 5번이 넘으면 안 줌")
        await E("()=>{ localStorage.removeItem('hyeng_isle_oxg_'+IPLAY.day()); }"); k = await E(GO, {"q": 0, "t": 4800}); await pg.wait_for_timeout(150); await E("()=>{ OXX.S.n=4; OXX.S.ok=4; OXX.S.hp=3; OXX.S.join=0; OXX.S.jd=1; }"); c0 = await E("()=>TECO.coins()"); await E(TO, [8, 200]); await pg.wait_for_timeout(500); ok(await E("()=>TECO.coins()") == c0, "⑦ 어려운 문제를 무대 밖으로 피하면 코인 없음")
        await E("()=>{ localStorage.removeItem('hyeng_isle_oxg_'+IPLAY.day()); }"); k = await E(GO, {"q": 0, "t": 4800}); await pg.wait_for_timeout(150); s = await E(ST); ok(s["hp"] == 3 and not s["gh"] and s["ok"] == 0, "⑦ 새 판 = 하트 3개"); await E("()=>{ OXX.S.n=6; OXX.S.gh=true; OXX.S.hp=0; OXX.S.jd=1; }"); c0 = await E("()=>TECO.coins()"); await E(TO, [8, 200]); await pg.wait_for_timeout(500); ok(await E("()=>TECO.coins()") == c0, "⑦ 유령으로 끝나면 코인 없음")
        # ⑧
        r = await E("()=>{ let b=0, y=0, n=0, kd=[0,0,0]; const em={}; IPLAY.OXW.forEach(w=>{ (em[w[2]]=em[w[2]]||[]).push(w[0]); }); for(let i=8000;i<16000;i++){ const q=IPLAY.oxQ(i); n++; if(q.yes) y++; kd[q.kind]++; if(!q.w[0]||!q.w[1]||!q.w[2]) b++; if(q.kind<2 && !q.yes && (q.w[0]===q.shown[0]||q.w[1]===q.shown[1]||q.w[2]===q.shown[2])) b++; if(q.kind===2 && IPLAY.OXS[q.yes?1:0].indexOf(q.w)<0) b++; } const all=IPLAY.OXS[0].concat(IPLAY.OXS[1]).map(s=>s[0]); return {len:IPLAY.OXW.length, sen:all.length, uq:new Set(all).size, b, y:y/n, kd:kd.map(x=>+(x/n).toFixed(2)), dup:Object.values(em).filter(a=>a.length>1)}; }"); ok(r["len"] > 150 and r["sen"] == r["uq"] >= 40 and r["b"] == 0 and .45 < r["y"] < .55 and r["kd"][2] == .25 and not r["dup"], "⑧ 낱말 %d · 문장 %d · 정답 반반 %s" % (r["len"], r["sen"], r["kd"]))
        await E("()=>{ const c=ISLE.SPOT.oxC; hero.slide=null; hero.g.position.set(c[0],0,c[1]+7.4); hero.cx=Math.floor(c[0]); hero.cz=Math.floor(c[1]+7.4); }"); await pg.wait_for_timeout(900); r = await E("()=>({on:OXX.on(), c:document.body.classList.contains('oxin'), h:getComputedStyle(document.getElementById('oxH')).display, f:F.st, l:OXX.lift()})"); ok(not r["on"] and not r["c"] and r["h"] == "none" and r["f"] == "idle" and r["l"] == 0, "⑧ 나가면 모두 제자리 " + str(r))
        ok(not errs, "오류 0 " + str(errs[:3])); await ctx.close(); await br.close()
    print("\n결과:", "모두 통과" if not bad else "실패 " + str(len(bad)) + " " + str(bad)); sys.exit(1 if bad else 0)
asyncio.run(main())

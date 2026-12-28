"""(v773) 🎯 연습 = 깬 층까지 골라서 — 사용자 12-28 「연습을 하면 몇층부터 연습할지 근데 아이가 꺤곳까지는 연습을 할 수 있게 해야 기록이 나오는거지 ?」
  ① 처음 온 아이 = 20층까지 열림 · 그 위는 잠김  ② 도전에서 올라간 만큼 열림 (주가 바뀌어도) · 예전 기록에서도 찾아 줌
  ③ 고른 칸에서 시작 · 떨어지면 그 칸부터 · 방울 없음  ④ 연습은 기록·저장·최고층·칭호·코인을 안 건드림  ⑤ 열린 끝에 닿으면 「연습 끝」 → 도전 권하기  ⑥ 도전은 그대로 맨 아래부터"""
import asyncio, sys, os
os.environ["HY_REAL3D"] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from tower2_754 import boot
from playwright.async_api import async_playwright
SHOT = os.environ.get("P_SHOT")
async def main():
    bad = 0
    def ck(ok, m):
        nonlocal bad; bad += 0 if ok else 1; print(("OK  " if ok else "BAD ") + m, flush=True)
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"], proxy={"server": "http://127.0.0.1:9", "bypass": "127.0.0.1,localhost"})
        c, pg, e = await boot(br, 390, 844); E = pg.evaluate; ON = "()=>HOUSE.place()==='tower' && HOUSE.TW.on && !!HOUSE.TW.t2"; OFF = "()=>HOUSE.place()!=='tower' && !HOUSE.TW.on"
        async def fresh(rec):
            await E("r=>{ localStorage.setItem('hyeng_proto_tw2', JSON.stringify(Object.assign({rules:1,w:{},dex:{},ti:{},hj:9,ly:773},r))); T2z=1; TW2.pickZ=null; TW2.pickF=null; TW2.ask('t2p'); }", rec); await pg.wait_for_timeout(250)
            return await E("()=>({z:[...document.querySelectorAll('.t2zs button')].map(b=>b.disabled?0:1).join(''), l:[...document.querySelectorAll('.t2ls button')].map(b=>(b.disabled?'x':'')+b.innerText.replace(/\\s+/g,' ')), cta:document.getElementById('t2Go').innerText, mx:TW2.pracMax(), small:[...document.querySelectorAll('.t2zs button,.t2ls button')].filter(b=>b.getBoundingClientRect().height<48||b.getBoundingClientRect().width<48).length, over:document.documentElement.scrollWidth>innerWidth})")
        await E("()=>{ HOUSE.setWx(false); window.TW=HOUSE.TW; return TW2need(); }")
        r = await fresh({}); ck(r["z"] == "11000000" and r["mx"] == 19 and r["small"] == 0 and not r["over"], f"① 처음 온 아이 {r}")
        if SHOT: await pg.screenshot(path=SHOT + "_1.png")
        r = await fresh({"mx": 44}); ck(r["z"] == "11111000" and 44 <= r["mx"] <= 49 and "연습하기" in r["cta"], f"② 45층까지 가 본 아이 {r}")
        if SHOT: await pg.screenshot(path=SHOT + "_2.png")
        r2 = await fresh({"ti": {"0": 1, "1": 1}}); r3 = await fresh({"w": {"2026-12-21": {"t2c": {"best": 700}}}}); ck(r2["z"] == "11100000" and r3["z"] == "11111000", f"② 예전 기록에서: 20층 종 → {r2['z']} · 예전 40층 꼭대기 → {r3['z']}")
        # 고르기 → 시작
        await fresh({"mx": 44}); await pg.click(".t2zs button[data-z='4']"); await pg.wait_for_timeout(150); f0 = await E("()=>+[...document.querySelectorAll('.t2ls button')].find(b=>!b.disabled).dataset.f"); await pg.click(f".t2ls button[data-f='{f0}']"); await pg.wait_for_timeout(150)
        await E("()=>{ window.__add=[]; const o=TECO.addCoin; TECO.addCoin=n=>{ __add.push(n); return o.apply(TECO,[n]); }; }"); await pg.click("#t2Go"); await pg.wait_for_function(ON, timeout=60000); await pg.wait_for_timeout(700)
        r = await E("()=>({cp:TW.cp, n:TW.t2.n, p:TW.t2.prac, m:TW.t2.mode, y:Math.abs(TW.p.y-TW.t2.flY[TW.cp]), zn:document.getElementById('t2Zn').textContent, tm:document.getElementById('t2Tm').textContent, bub:document.getElementById('t2Bub').classList.contains('no'), z:TW.t2.cullZ})")
        ck(r["cp"] == f0 and r["n"] == 80 and r["y"] < .3 and "연습" in r["zn"] and r["bub"] and r["z"] == 4, f"③ {f0+1}층에서 시작 {r}")
        if SHOT: await pg.wait_for_timeout(700); await pg.screenshot(path=SHOT + "_3.png")
        rec0 = await E("()=>JSON.stringify([TW2.rec().w, TW2.rec().ti, TW2.rec().mx])")
        r = await E("()=>{ const T=TW.t2, L=T.lanes[T.laneOf[TW.cp]]; const go=f=>{ const g=TW.cps[f]; TW.p.set((g.min.x+g.max.x)/2,g.max.y+.001,(g.min.z+g.max.z)/2); TW.cp=f-1; TW.v.set(0,0,0); TW2.land(g,TW.p,TW.v); }; go(L.f0+1); const a=TW.cp; TW2.die('시험'); return [a, TW.cp, L.f0]; }"); ck(r[0] == r[2] + 1 and r[1] == r[2], f"③ 떨어지면 그 칸 처음부터 {r}")
        r = await E("()=>{ const T=TW.t2; const go=f=>{ const g=TW.cps[f]; TW.p.set((g.min.x+g.max.x)/2,g.max.y+.001,(g.min.z+g.max.z)/2); TW.cp=f-1; TW.v.set(0,0,0); TW2.land(g,TW.p,TW.v); }; T.bells.forEach(b=>{ if(b.zn===4){ TW.p.set(b.x,b.y,b.z); } }); const m=T.prac.max; for(let f=TW.cp+1;f<=m+1;f++) go(f); return {fin:TW.fin, cp:TW.cp, m}; }"); await pg.wait_for_timeout(1000)
        t = await E("()=>{ const o=document.getElementById('t2Res'); return o.classList.contains('on')?o.innerText:''; }"); ck(r["fin"] and "연습 끝" in t and "도전하러" in t, f"⑤ 열린 끝({r['m']+1}층) → 연습 끝 {t.split()[:12]}")
        if SHOT: await pg.screenshot(path=SHOT + "_4.png")
        rec1 = await E("()=>JSON.stringify([TW2.rec().w, TW2.rec().ti, TW2.rec().mx])"); ad = await E("()=>__add"); ck(rec0 == rec1 and ad == [], f"④ 기록·저장·칭호·최고층 그대로 · 코인 {ad}")
        # 연습 뒤 도전
        await pg.click("#t2PC"); await pg.wait_for_function("()=>HOUSE.place()==='tower' && TW.on && TW.t2 && TW.t2.mode==='t2c'", timeout=60000); await pg.wait_for_timeout(400); r = await E("()=>[TW.cp, TW.t2.prac, TW.t2.n]"); ck(r == [0, None, 80], f"⑥ 도전은 맨 아래부터 {r}")
        r = await E("()=>{ const go=f=>{ const g=TW.cps[f]; TW.p.set((g.min.x+g.max.x)/2,g.max.y+.001,(g.min.z+g.max.z)/2); TW.cp=f-1; TW.v.set(0,0,0); TW2.land(g,TW.p,TW.v); }; go(46); return TW2.rec().mx; }"); ck(r == 46, f"② 도전에서 47층에 닿으면 연습도 더 열림 (mx {r})")
        await E("()=>twLeave()"); await pg.wait_for_function(OFF, timeout=30000); e2 = [x for x in e if "ERR_" not in str(x) and "Failed to load" not in str(x)]; ck(not e2, f"오류 {e2[:2]}"); await br.close()
    print("BAD:", bad); sys.exit(1 if bad else 0)
asyncio.run(main())

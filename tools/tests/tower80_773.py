"""(v773) ☁️ 하늘 타워 도전 탑 80층 — 사용자 12-28 「40층이 아니라 최소 80층까진 있어야한다는 느낌이라」
  ① 80층 · 8구역 · 41층부터는 새 기믹 열둘만  ② 쉼터에 닿으면 적어 두고, 나갔다 와도 그 쉼터부터(시간·떨어진 횟수 이어짐) · 처음부터도 고를 수 있음
  ③ 40층 = 예전 꼭대기 상 그대로(하루 한 번 75) · 80층 = 75 더 · 다 오르면 저장 지움  ④ 규칙대로 8번 중 6번 넘게 · 달리기만/점프만은 4번 이하
  ⑤ 자동 선수가 80층 끝까지 (이번 주 · 다음 주 · 바람 있는 날)  ⑥ 오류 0"""
import asyncio, sys, os
os.environ["HY_REAL3D"] = "1"
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
from harness import *
from tower2_754 import boot
from playwright.async_api import async_playwright
OUTX = os.environ.get("T80_SHOT")
async def main():
    bad = 0
    def ck(ok, m):
        nonlocal bad; bad += 0 if ok else 1; print(("OK  " if ok else "BAD ") + m, flush=True)
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"], proxy={"server": "http://127.0.0.1:9", "bypass": "127.0.0.1,localhost"})
        c, pg, e = await boot(br, 390, 844); E = pg.evaluate; ON = "()=>HOUSE.place()==='tower' && HOUSE.TW.on && !!HOUSE.TW.t2"
        await E("()=>{ HOUSE.setWx(false); window.TW=HOUSE.TW; localStorage.setItem('hyeng_proto_tw2', JSON.stringify({rules:1,w:{},dex:{},ti:{},hj:9,ly:773})); return TW2need(); }")
        # 고르기 화면
        await E("()=>TW2.ask('t2c')"); await pg.wait_for_timeout(300); t = await E("()=>document.getElementById('t2Sel').innerText")
        ck("80층" in t and "8구역" in t and "이어" not in t.split("도전 탑 오르기")[0][-40:] and "도전 탑 오르기" in t, "① 고르기 화면 80층 · 8구역 · 저장 없으면 「도전 탑 오르기」 하나")
        if OUTX: await pg.screenshot(path=OUTX + "_ask1.png")
        await pg.click("#t2Go"); await pg.wait_for_function(ON, timeout=60000); await pg.wait_for_timeout(400)
        r = await E("()=>{ const T=TW.t2; const up=T.lanes.filter(l=>l.z>3).map(l=>l.gk||[l.k]).flat(), NW=['flip','cannon','penguin','mugung','echo','swing','snow','piano','crate','jet','ufo','moon']; return {n:T.n, z:T.zones.length, up:up.every(k=>NW.includes(k)), kinds:[...new Set(up)].length, low:T.lanes.filter(l=>l.z<4).map(l=>l.k).some(k=>NW.includes(k)), top:Math.round(T.topY), end:T.fEnd.filter(x=>x[0]>x[1]+.05).length}; }")
        ck(r["n"] == 80 and r["z"] == 8 and r["up"] and r["kinds"] == 12 and not r["low"] and r["end"] == 0, f"① 탑 {r}")
        # 30층 쉼터 → 40층 쉼터 (상 + 저장)
        coin = "()=>{ try{ return TECO.coin ? TECO.coin() : (window.BAG||{}).coin; }catch(e){ return null; } }"
        st = await E("()=>{ const T=TW.t2; window.__add=[]; const o=TECO.addCoin; TECO.addCoin=n=>{ __add.push(n); return o.apply(TECO,[n]); }; TW.t0-=300000; T.falls=2; const go=f=>{ const g=TW.cps[f]; TW.p.set((g.min.x+g.max.x)/2, g.max.y+.001, (g.min.z+g.max.z)/2); TW.cp=f-1; TW.v.set(0,0,0); TW2.land(g, TW.p, TW.v); }; for(const f of [10,20,30,40]) go(f); return {sv:TW2.svGet('t2c'), add:__add.slice()}; }")
        ck(st["sv"] and st["sv"]["z"] == 4 and st["sv"]["t"] >= 300 and st["sv"]["f"] == 2 and st["add"] == [75], f"③ 40층 = 저장 {st['sv'] and st['sv']['z']*10}층 · 코인 {st['add']}")
        await E("()=>twLeave()"); await pg.wait_for_function("()=>HOUSE.place()!=='tower' && !HOUSE.TW.on", timeout=30000); await pg.wait_for_timeout(500)
        await E("()=>TW2.ask('t2c')"); await pg.wait_for_timeout(300); t = await E("()=>document.getElementById('t2Sel').innerText"); ck("40층 쉼터부터 이어서" in t and "처음부터 다시" in t, "② 나갔다 오면 「40층 쉼터부터 이어서」 · 「처음부터 다시」")
        if OUTX: await pg.screenshot(path=OUTX + "_ask2.png")
        await pg.click("#t2Go2"); await pg.wait_for_function(ON, timeout=60000); await pg.wait_for_timeout(500)
        r = await E("()=>({cp:TW.cp, y:Math.abs(TW.p.y-TW.t2.flY[40]), t:(performance.now()-TW.t0)/1000, f:TW.t2.falls, z:TW.t2.cullZ, tm:document.getElementById('t2Tm').textContent})")
        ck(r["cp"] == 40 and r["y"] < .3 and 300 <= r["t"] < 420 and r["f"] == 2 and r["z"] == 4, f"② 이어하기 {r}")
        if OUTX: await pg.wait_for_timeout(1200); await pg.screenshot(path=OUTX + "_resume.png")
        # 꼭대기
        w = await E("()=>{ window.__add=[]; TW.cp=79; TW2.win(); const r=TW2.rec(); return {add:__add.slice(), sv:TW2.svGet('t2c'), fl:TW.rec[Object.keys(TW.rec).sort().pop()].t2c}; }"); await pg.wait_for_timeout(1500)
        ck(w["add"] == [75] and not w["sv"] and w["fl"]["fl"] == 80, f"③ 80층 = 코인 {w['add']} · 저장 지움 · 기록 {w['fl']}")
        if OUTX: await pg.screenshot(path=OUTX + "_res.png")
        t = await E("()=>document.getElementById('t2Res').innerText"); ck("80층 도착" in t and "별나라 우주" in t, "③ 결과 화면 여덟 구역")
        # 처음부터
        await E("()=>{ document.getElementById('t2Res').classList.remove('on'); T2x=1; twLeave(); }"); await pg.wait_for_function("()=>HOUSE.place()!=='tower' && !HOUSE.TW.on", timeout=30000); await pg.wait_for_timeout(400)
        await E("()=>{ HOUSE.TW.seed='2026-12-26'; HOUSE.TW.t2wind='calm'; HOUSE.twEnterGo('t2c'); }"); await pg.wait_for_function(ON, timeout=60000); ck(await E("()=>TW.cp") == 0, "② 이어하기를 안 누르면 맨 아래부터")
        await E("()=>{ window.requestAnimationFrame=()=>1; }"); [await E(open(os.path.join(D, x), encoding="utf-8").read()) for x in ("nwplay.js", "t2bot.js")]
        for z, k in ((4, "cannon"), (4, "mugung"), (4, "swing"), (5, "penguin"), (5, "snow"), (5, "piano"), (6, "echo"), (6, "flip"), (6, "crate"), (7, "jet"), (7, "ufo"), (7, "moon")):
            its = await E("([z,k])=>{ const s={}; return NWL(z,k).filter(i=>s[i.ph]?0:(s[i.ph]=1)); }", [z, k]); R = {"smart": [], "run": [], "dumb": []}
            for it in its:
                for how in R: R[how].append(await E("async([it,how])=>{ let n=0; for(let i=1;i<=8;i++) n+=(await NWP(it,{how,rnd:i,clk:i*2.37,max:how==='smart'?45:25,one:true})).ok; return n; }", [it, how]))
            ck(len(its) == 3 and min(R["smart"]) >= 6 and max(R["run"] + R["dumb"]) <= 4 and sum(R["run"] + R["dumb"]) <= 12, f"④ {k} · 규칙대로 {R['smart']} · 달리기만 {R['run']} · 점프만 {R['dumb']} (8번 중)")
        for sd, wd in (("2026-12-28", "calm"), ("2027-01-04", "side"), ("2027-01-11", "feather"), ("2027-01-18", "fast")):
            r = await E("([seed,wind])=>{ const r=T2BOT({seed,wind,from:0,max:3600}); return {ok:r.ok,t:r.t,falls:r.falls,cp:r.cp,stuck:r.stuck.slice(0,1)}; }", [sd, wd]); ck(r["ok"], f"⑤ {sd} 주 {wd} · 80층 {'완주' if r['ok'] else '막힘'} {round(r['t']/60,1)}분 · 떨어짐 {r['falls']} {r['stuck'] or ''}")
        e2 = [x for x in e if "ERR_" not in str(x) and "Failed to load" not in str(x)]; ck(not e2, f"⑥ 오류 {e2[:2]}"); await br.close()
    print("BAD:", bad); sys.exit(1 if bad else 0)
asyncio.run(main())

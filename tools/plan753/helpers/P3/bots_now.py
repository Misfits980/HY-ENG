"""P3 계획용 — 지금(v752) 💦 물총 아레나 봇 움직임 「자연스러움」 지표 (혼자 하기 · 봇 5 · 보통 · 맵 3개 × 60초 · 그림 없이 MG.step)
   · 뒤집기/분 : 달리던 방향이 0.4초 안에 120도 넘게 바뀐 횟수 (지그재그)
   · 점프/분   : 땅 → 공중 (분수 발판 제외)
   · 방향 바뀜 : 움직이는 동안 달리는 방향이 1초에 몇 도 바뀌나 (평균)
   · 고개 흔들림: 몸 방향(yaw) 1초에 몇 도 (평균)
   · 1초↑ 멈춤/분
   저장소 안 고침 · 가짜 Firebase · 죽은 프록시 · 결과 = bots_now.json"""
import asyncio, sys, os, json
os.environ["HY_REAL3D"] = "1"
sys.path.insert(0, "/home/user/HY-ENG/tools/tests")
from harness import ORIGIN, real_errs
from fakefb import fake
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
RUN = r"""([mp, df])=>{ const R=MG.run; R.setMap(mp); R.SET.diff=df; R.beginSolo(); for(let i=0;i<200 && R.phase!=='play';i++) MG.step(.05,false); for(let i=0;i<90 && R.time.cd>0;i++) MG.step(.05,false); R.D.dm=0;
  const DT=1/30, S=new Map(); R.ACT.forEach(a=>{ if(a.bot) S.set(a,{rev:0, jump:0, still:0, stillN:0, turn:0, yaw:0, mvT:0, H:[], lastG:a.onG, ly:a.yaw, lp:a.p.clone(), padT:0}); });
  let T=0; for(;T<60 && !R.time.over;T+=DT){ MG.step(DT,false);
    for(const a of R.ACT){ const s=S.get(a); if(!s || !a.alive){ if(s){ s.lastG=true; s.H.length=0; } continue; }
      const sp=Math.hypot(a.v.x,a.v.z), h=Math.atan2(a.v.z,a.v.x);
      if(sp>1.5){ s.mvT+=DT; if(s.H.length){ const L=s.H[s.H.length-1]; let d=Math.abs(h-L[1]); if(d>Math.PI) d=2*Math.PI-d; s.turn+=d; }
        s.H.push([T,h]); while(s.H.length && T-s.H[0][0]>.4) s.H.shift(); const o=s.H[0]; let d0=Math.abs(h-o[1]); if(d0>Math.PI) d0=2*Math.PI-d0; if(d0>2.1){ s.rev++; s.H.length=0; } } else s.H.length=0;
      let dy=Math.abs(a.yaw-s.ly); if(dy>Math.PI) dy=2*Math.PI-dy; s.yaw+=dy; s.ly=a.yaw;
      if(s.lastG && !a.onG && !(a.padT>0)) s.jump++; s.lastG=a.onG;
      if(a.p.distanceTo(s.lp)<.02*DT/.05){ s.still+=DT; if(Math.abs(s.still-1)<DT/2) s.stillN++; } else s.still=0; s.lp.copy(a.p); } }
  const m=T/60, L=[...S.values()], av=f=>+(L.reduce((x,s)=>x+f(s),0)/L.length).toFixed(2);
  return {map:mp, diff:df, sec:+T.toFixed(0), revPerMin:av(s=>s.rev/m), jumpPerMin:av(s=>s.jump/m), turnDegPerSecMoving:av(s=>s.mvT?s.turn/s.mvT*57.3:0), yawDegPerSec:av(s=>s.yaw/T*57.3), still1sPerMin:av(s=>s.stillN/m)}; }"""

async def main():
    errs = []; out = []
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9", "bypass": "127.0.0.1,localhost"}, args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        ctx = await br.new_context(viewport={"width": 480, "height": 360}, device_scale_factor=1, service_workers="block")
        pg = await ctx.new_page(); pg.set_default_timeout(300000); pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", fake)
        await pg.goto(ORIGIN + "proto/house.html?isle=1&perf=off"); await pg.wait_for_timeout(300)
        await pg.evaluate("()=>{ localStorage.setItem('hyeng_proto_code', JSON.stringify('TOTO7')); localStorage.setItem('hyeng_nick','토토'); localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99})); }")
        await pg.reload(); await pg.wait_for_timeout(2400)
        await pg.evaluate("()=>MG.enter('arena',{})"); await pg.wait_for_timeout(2500)
        await pg.evaluate("()=>{ renderer.render=()=>{}; try{ MG.run.render=()=>{}; }catch(e){} const el=document.querySelector('#mgUI .puR'); if(el) el.remove(); }")
        for mp in ("pool", "sand", "toy"):
            r = await pg.evaluate(RUN, [mp, "normal"]); out.append(r); print(json.dumps(r, ensure_ascii=False), flush=True)
        await br.close()
    json.dump({"runs": out, "errs": real_errs(errs)[:3]}, open(os.path.join(HERE, "bots_now.json"), "w"), ensure_ascii=False, indent=1)

asyncio.run(main())

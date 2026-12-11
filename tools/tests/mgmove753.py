"""(v753 P3-3 · S7) 🎮 오락실 움직임 — 물총 아레나 봇 · 발판 같이 하기
   ① 봇 움직임 (S7 나 · 아레나 봇): 혼자 하기 · 보통 · 봇 5 · 맵 pool/sand/toy 각 60초 · MG.step(1/30) · 그림 없이
      뒤집기(0.4초 안에 120° 넘게 방향 바뀜) ≤6/분(전 12~16) · 점프 ≤7/분(전 14~18) · 달리는 방향 바뀜 ≤75°/초(전 114~125)
      · 1초 넘게 멈춤 ≤1/분 · 4초 넘게 멈춘 봇 0 (arena731 ③ 와 같은 뜻)
   ② 난이도 그대로 (S7 나): 가만히 선 나를 봇이 맞힌 수 · 「고정 조준」(0.5초마다 본 자리에 겨눈 채 0.1~0.5초 뒤 5발)으로 봇을 맞힌 비율
      → v752(base753) 에서 잰 값의 ±20% 안 (BEFORE 표 · 같은 씨앗 · 같은 재는 법)
   ③ ④ = 발판 같이 하기 (S7 가 · 다른 줄) — 이 파일을 합칠 때 part3_* · part4_* 함수와 main() 의 부르는 줄만 더하면 됨
   (방장이 바뀌면 봇 줄 비우기 = S7 나 (d) 는 arenahost753.py 에 따로 — 두 기기 시험이라)
   가짜 Firebase · 죽은 프록시(harness) · service_workers=block · 진짜 3D(swiftshader) → 무거운 줄"""
import asyncio, sys, os, json
os.environ["HY_REAL3D"] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from fakefb import fake
from playwright.async_api import async_playwright

MAPS = ("pool", "sand", "toy")

# ── 같이 쓰는 것: 씨앗 있는 Math.random (같은 씨앗 = 같은 판) · 혼자 하기 시작
SEED = """(s)=>{ let a=s>>>0; Math.random=()=>{ a=(a+0x6D2B79F5)|0; let t=Math.imul(a^(a>>>15), 1|a); t=(t+Math.imul(t^(t>>>7), 61|t))^t; return ((t^(t>>>14))>>>0)/4294967296; }; }"""
SOLO = """([mp, df])=>{ const R=MG.run; R.setMap(mp); R.SET.diff=df; R.beginSolo(); for(let i=0;i<200 && R.phase!=='play';i++) MG.step(.05,false); for(let i=0;i<90 && R.time.cd>0;i++) MG.step(.05,false); return R.phase; }"""

# ═══════════════ ① 봇 움직임 (S7 나) ═══════════════
#   재는 법은 계획 때 bots_now.py 와 같음(뒤집기·점프·방향 바뀜·고개·1초 멈춤) + 가장 오래 멈춤(arena731 ③ 방식 · 0.05초에 0.02m 아래)
BOTMOVE = """([mp, sec])=>{ const R=MG.run; R.D.dm=0;
  const DT=1/30, S=new Map(); R.ACT.forEach(a=>{ if(a.bot) S.set(a,{rev:0, jump:0, still:0, stillN:0, turn:0, yaw:0, mvT:0, H:[], lastG:a.onG, ly:a.yaw, lp:a.p.clone(), lp2:a.p.clone(), s2:0, mx:0, k:0}); });
  let T=0; for(;T<sec && !R.time.over;T+=DT){ MG.step(DT,false);
    for(const a of R.ACT){ const s=S.get(a); if(!s || !a.alive){ if(s){ s.lastG=true; s.H.length=0; s.s2=0; s.lp2.copy(a.p); } continue; }
      const sp=Math.hypot(a.v.x,a.v.z), h=Math.atan2(a.v.z,a.v.x);
      if(sp>1.5){ s.mvT+=DT; if(s.H.length){ const L=s.H[s.H.length-1]; let d=Math.abs(h-L[1]); if(d>Math.PI) d=2*Math.PI-d; s.turn+=d; }
        s.H.push([T,h]); while(s.H.length && T-s.H[0][0]>.4) s.H.shift(); const o=s.H[0]; let d0=Math.abs(h-o[1]); if(d0>Math.PI) d0=2*Math.PI-d0; if(d0>2.1){ s.rev++; s.H.length=0; } } else s.H.length=0;
      let dy=Math.abs(a.yaw-s.ly); if(dy>Math.PI) dy=2*Math.PI-dy; s.yaw+=dy; s.ly=a.yaw;
      if(s.lastG && !a.onG && !(a.padT>0)) s.jump++; s.lastG=a.onG;
      if(a.p.distanceTo(s.lp)<.02*DT/.05){ s.still+=DT; if(Math.abs(s.still-1)<DT/2) s.stillN++; } else s.still=0; s.lp.copy(a.p);
      if(++s.k>=Math.round(.05/DT)){ s.k=0; if(a.p.distanceTo(s.lp2)<.02){ s.s2+=.05; s.mx=Math.max(s.mx, s.s2); } else s.s2=0; s.lp2.copy(a.p); } } }
  const m=T/60, L=[...S.values()], av=f=>+(L.reduce((x,s)=>x+f(s),0)/L.length).toFixed(2);
  return {map:mp, sec:+T.toFixed(0), rev:av(s=>s.rev/m), jump:av(s=>s.jump/m), turn:av(s=>s.mvT?s.turn/s.mvT*57.3:0), yaw:av(s=>s.yaw/T*57.3), still1s:av(s=>s.stillN/m), maxStill:+Math.max(...L.map(s=>s.mx)).toFixed(2)}; }"""

LIM1 = {"rev": 6, "jump": 7, "turn": 75, "still1s": 1, "maxStill": 4}


async def part1_bots(P, ok, seeds=(11, 23, 37, 41), sec=60):
    """① 봇 움직임 — 맵마다 씨앗 4개 평균 · 맵마다 기준"""
    out = []
    for mp in MAPS:
        rs = []
        for sd in seeds:
            rs.append(await P.evaluate(one(BOTMOVE), [mp, sec, sd]))
        r = {k: round(sum(x[k] for x in rs) / len(rs), 2) for k in ("rev", "jump", "turn", "yaw", "still1s")}
        r["maxStill"] = max(x["maxStill"] for x in rs); r["map"] = mp; out.append(r)
        ok(r["rev"] <= LIM1["rev"], f"① {mp}: 뒤집기 {r['rev']}/분 (≤{LIM1['rev']} · 전 12~16)")
        ok(r["jump"] <= LIM1["jump"], f"① {mp}: 점프 {r['jump']}/분 (≤{LIM1['jump']} · 전 14~18)")
        ok(r["turn"] <= LIM1["turn"], f"① {mp}: 달리는 방향 바뀜 {r['turn']}°/초 (≤{LIM1['turn']} · 전 114~125)")
        ok(r["still1s"] <= LIM1["still1s"], f"① {mp}: 1초 넘게 멈춤 {r['still1s']}/분 (≤{LIM1['still1s']})")
        ok(r["maxStill"] <= LIM1["maxStill"], f"① {mp}: 가장 오래 멈춘 봇 {r['maxStill']}초 (4초 아래)")
        print("   고개 바뀜 %s°/초 (참고 · 전 65~82)" % r["yaw"], flush=True)
    return out


# ═══════════════ ② 난이도 그대로 (S7 나) ═══════════════
#   나 = 처음 나온 자리에 가만히(젖지 않음 D.dm=0) · 봇끼리는 보통처럼 젖고 흠뻑 → 다시 나옴 · 무기는 모두 1단계 물총으로 묶음(봇이 단계를 올리면 바로 0 — 같은 무기로 비교 · 판이 일찍 안 끝남) · 보통 · 60초
#     (첫 시도는 봇끼리 안 젖게(bvb=0) 했더니 봇 둘이 끝없이 맞서며 한 곳에 머무는 판이 생겨 — 진짜 판에는 없는 일 — 워터파크에서만 35% 차이가 났음)
#   hits = 봇이 나를 맞힌 수(me.dmgBy.set 부른 수) · fix = 고정 조준 맞힌 비율 · lead = 앞질러 겨눔(참고만)
DIFFIC = """([mp, sec])=>{ const R=MG.run, me=R.me; R.D.dm=0;
  let hits=0; const M=me.dmgBy, s0=M.set; M.set=function(k,v){ if(k && k.bot) hits++; return s0.call(this,k,v); };
  const V=THREE.Vector3, HB={h:1.37,hr:.38,b:.76,br:.44,l:.26,lr:.32}, DT=1/30;
  const hitNow=(e, aim, a)=>{ const d=new V(aim.x-e.x, aim.y-e.y, aim.z-e.z).normalize(), hb=a.hb||HB, k=a.h/1.75;
    for(const [y,r] of [[hb.h*k,hb.hr],[hb.b*k,hb.br],[hb.l,hb.lr]]){ const c=new V(a.p.x, a.p.y+y, a.p.z), v=c.clone().sub(e), t=v.dot(d); if(t<=0) continue; const q=e.clone().addScaledVector(d,t); if(q.distanceTo(c)<r && R.sees(e, c)) return true; } return false; };
  const Q=[]; let fixN=0, fixH=0, leadN=0, leadH=0, lockT=0, T=0;
  for(;T<sec && !R.time.over;T+=DT){ MG.step(DT,false); me.v.set(0,0,0); for(const a of R.ACT) if(a.bot && a.wi) a.wi=0;
    const e=new V(me.p.x, me.p.y+1.48, me.p.z);
    lockT-=DT; if(lockT<=0){ lockT=.5; let best=null, bd=30;
      for(const a of R.ACT){ if(!a.bot || !a.alive) continue; const c=new V(a.p.x, a.p.y+.85*(a.h/1.75), a.p.z), L=c.distanceTo(e); if(L<bd && R.sees(e,c)){ bd=L; best={a, c}; } }
      if(best){ const a=best.a; for(let i=1;i<=5;i++) Q.push({t:T+i*.1, a, fix:best.c.clone(), lead:best.c.clone().add(new V(a.v.x*i*.1, 0, a.v.z*i*.1))}); } }
    while(Q.length && Q[0].t<=T+1e-6){ const q=Q.shift(); if(!q.a.alive) continue; fixN++; if(hitNow(e, q.fix, q.a)) fixH++; leadN++; if(hitNow(e, q.lead, q.a)) leadH++; } }
  M.set=s0;
  return {map:mp, sec:+T.toFixed(0), hits, fixN, fixH, leadH, fix:+(fixH/Math.max(1,fixN)).toFixed(3), lead:+(leadH/Math.max(1,leadN)).toFixed(3)}; }"""

# 한 번의 evaluate 안에서 씨앗 → 시작 → 재기 (사이에 화면 그리기 틱이 끼어 Math.random 을 먹지 않게)
#   봇 머리의 남은 시계(생각·옆걸음·조준 흔들림)도 0 으로 → 같은 씨앗이면 거의 같은 판 (남은 물방울 수 등은 조금 다를 수 있음)
RESET = """()=>{ for(const a of MG.run.ACT){ if(a.bot && a.brain) Object.assign(a.brain, {think:0, strT:0, eT:0, roam:null, tg:null, path:[], pathT:0, goal:null, noReach:0, stuckT:0}); } }"""
def one(js): return "([mp, sec, sd])=>{ (" + SEED + ")(sd); (" + SOLO + ")([mp, 'normal']); (" + RESET + ")(); return (" + js + ")([mp, sec]); }"

# v752(base753 · 63e9e5d6) 에서 같은 씨앗 · 같은 재는 법으로 4번 잰 값의 평균 (hits 4290·4150·4215·4693 · fix .246·.248·.243·.263 — tools/plan753/notes/S7b.md)
BEFORE = {"hits": 4337, "fix": 0.250, "lead": 0.550}
TOL2 = .20


async def part2_diff(P, ok, seeds=tuple(range(1, 21)), sec=60, before=None):
    """② 난이도 — 맵 3 × 씨앗 20 을 모두 더해 전후 비교 (판마다는 내 자리에 따라 크게 달라서 합으로)"""
    before = before if before is not None else BEFORE
    tot = {"hits": 0, "fixN": 0, "fixH": 0, "leadN": 0, "leadH": 0}; rows = []
    for mp in MAPS:
        for sd in seeds:
            r = await P.evaluate(one(DIFFIC), [mp, sec, sd]); r["seed"] = sd; rows.append(r)
            tot["hits"] += r["hits"]; tot["fixN"] += r["fixN"]; tot["fixH"] += r["fixH"]
            tot["leadN"] += r["fixN"]; tot["leadH"] += r["leadH"]
            if os.environ.get("MGMOVE_V"): print("   ② %s 씨앗 %d: 나를 맞힘 %d · 고정 조준 %d/%d=%.3f · 앞질러 %.3f" % (mp, sd, r["hits"], r["fixH"], r["fixN"], r["fix"], r["lead"]), flush=True)
    now = {"hits": tot["hits"], "fix": round(tot["fixH"] / max(1, tot["fixN"]), 3), "lead": round(tot["leadH"] / max(1, tot["leadN"]), 3)}
    if before:
        for k in ("hits", "fix"):
            b = before[k]; d = (now[k] - b) / b if b else 0
            ok(abs(d) <= TOL2, f"② {'가만히 선 나를 봇이 맞힌 수' if k == 'hits' else '고정 조준으로 봇을 맞힌 비율'}: 전 {b} → 지금 {now[k]} ({d*100:+.0f}% · ±{TOL2*100:.0f}% 안)")
        print("   ② 참고 · 앞질러 겨눔: 전 %s → 지금 %s" % (before.get("lead"), now["lead"]), flush=True)
    return now, rows


async def boot(br):
    ctx = await br.new_context(viewport={"width": 480, "height": 360}, device_scale_factor=1, service_workers="block")
    P = await ctx.new_page(); P.set_default_timeout(600000); errs = []
    P.on("pageerror", lambda e: errs.append(str(e)[:200]))
    await P.route("**/*", fake)
    await P.goto(ORIGIN + "proto/house.html?isle=1&perf=off"); await P.wait_for_timeout(300)
    await P.evaluate("()=>{ localStorage.setItem('hyeng_proto_code', JSON.stringify('TOTO7')); localStorage.setItem('hyeng_nick','토토'); localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99})); localStorage.removeItem('hyeng_proto_arenaset'); }")
    await P.reload(); await P.wait_for_timeout(2400)
    await P.evaluate("()=>MG.enter('arena',{})"); await P.wait_for_timeout(2500)
    await P.evaluate("()=>{ renderer.render=()=>{}; try{ MG.run.render=()=>{}; }catch(e){} const el=document.querySelector('#mgUI .puR'); if(el) el.remove(); }")
    return ctx, P, errs


async def main():
    bad = []
    def ok(c, m):
        print(("OK  " if c else "BAD ") + m, flush=True)
        if not c: bad.append(m)
    only = os.environ.get("MGMOVE_ONLY", "")
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        ctx, P, errs = await boot(br)
        if only in ("", "1"): await part1_bots(P, ok)
        if only in ("", "2"): await part2_diff(P, ok)
        # ③ ④ (발판 · 다른 줄) 는 여기 더함
        e = real_errs(errs); ok(not e, f"페이지 오류 없음 {e[:2]}")
        await br.close()
    print("ALL OK" if not bad else f"BAD {len(bad)}", flush=True)
    return 1 if bad else 0

if __name__ == "__main__":
    sys.exit(asyncio.run(main()))

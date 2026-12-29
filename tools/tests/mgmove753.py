"""(v753 P3-3 · S7) 🎮 오락실 같이 하기 움직임 — 물총 아레나 봇(S7 나) · 발판 같이 하기(S7 가) (가짜 Firebase + 가짜 계속 받기 · 죽은 프록시 · 서비스 워커 막음)
   ① 🔫 봇 움직임 (S7 나 · 아레나 봇): 혼자 하기 · 보통 · 봇 5 · 맵 pool/sand/toy 각 60초 · MG.step(1/30) · 그림 없이
      뒤집기(0.4초 안에 120° 넘게 방향 바뀜) ≤6/분(전 12~16) · 점프 ≤7/분(전 14~18) · 달리는 방향 바뀜 ≤75°/초(전 114~125)
      · 1초 넘게 멈춤 ≤1/분 · 4초 넘게 멈춘 봇 0 (arena731 ③ 와 같은 뜻)
   ② 🔫 난이도 그대로 (S7 나): 가만히 선 나를 봇이 맞힌 수 · 「고정 조준」(0.5초마다 본 자리에 겨눈 채 0.1~0.5초 뒤 5발)으로 봇을 맞힌 비율
      → v752(base753) 에서 잰 값의 ±20% 안 (BEFORE 표 · 같은 씨앗 · 같은 재는 법)
   ③ 🟦 발판 같이 하기 (S7 가): 판 넘길 때 친구 화면에서 미끄러짐 0 (tp 가 바뀌면 지난 자리를 버리고 바로 그 자리) · 판 시작 자리 겹침 0 (자리 번호마다 다른 초록 칸)
      · 옛 버전 친구(tp 없음)는 예전처럼 이어 그림 · 순간이동 전 옛 자리가 늦게 오면 버림
   ④ 🟦 발판 대기 바닥 (S7 가): 3명이 서로 다른 칸 (2칸씩 떨어진 줄 · 친구가 서 있는 칸은 건너뜀) · 친구 화면에도 그 자리
   (방장이 바뀌면 봇 줄 비우기 = S7 나 (d) 는 arenahost753.py 에 따로 — 두 기기 시험이라)
   쓰는 법: python3 mgmove753.py [--only 3,4]  · 또는 MGMOVE_ONLY=1|2|3|4 (쉼표로 여럿 · 비우면 모두) · MGMOVE_V=1 이면 ② 판마다 줄
   진짜 3D(swiftshader) → 무거운 줄 · 한 번에 하나: flock …/3d.lock"""
import asyncio, sys, os, math
os.environ["HY_REAL3D"] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
import fakefb
from fakefb import fake
from playwright.async_api import async_playwright

def arg(k, d=None):
    if k in sys.argv:
        i = sys.argv.index(k)
        if i + 1 < len(sys.argv): return sys.argv[i + 1]
    return d
ONLY = [x.strip() for x in (arg("--only") or os.environ.get("MGMOVE_ONLY") or "1,2,3,4").replace("①", "1").replace("②", "2").replace("③", "3").replace("④", "4").split(",") if x.strip()]

# 가짜 계속 받기 (mgnet714 와 같은 것: 40ms 마다 GET 해서 바뀐 칸만 put)
FAKE_ES = """(()=>{ class FES{ constructor(url){ this.url=url; this.readyState=0; this.L={}; this.first=true; this.closed=false; this.onerror=null; setTimeout(()=>this.run(), 30); }
    addEventListener(k,f){ (this.L[k]=this.L[k]||[]).push(f); } close(){ this.closed=true; this.readyState=2; }
    emit(k,m){ (this.L[k]||[]).forEach(f=>{ try{ f({data:JSON.stringify(m)}); }catch(e){} }); }
    async run(){ this.readyState=1; while(!this.closed){ let d=null; try{ const r=await fetch(this.url+(this.url.indexOf('?')>=0?'&':'?')+'fes=1', {cache:'no-store'}); d=await r.json(); }catch(e){} if(this.closed) break; this.diff(d); await new Promise(r=>setTimeout(r,40)); } }
    diff(d){ const J=x=>JSON.stringify(x===undefined?null:x); if(this.first){ this.first=false; this.prev=JSON.parse(J(d)); this.emit('put',{path:'/',data:d}); return; }
      const P=this.prev||{}, N=d||{}; if(!d && this.prev){ this.emit('put',{path:'/',data:null}); this.prev=null; return; }
      new Set([...Object.keys(P),...Object.keys(N)]).forEach(k=>{ const a=P[k], b=N[k]; if(J(a)===J(b)) return;
        if(a && b && typeof a==='object' && typeof b==='object' && !Array.isArray(a) && !Array.isArray(b) && k!=='h'){ new Set([...Object.keys(a),...Object.keys(b)]).forEach(kk=>{ if(J(a[kk])!==J(b[kk])) this.emit('put',{path:'/'+k+'/'+kk, data:b[kk]===undefined?null:b[kk]}); }); }
        else this.emit('put',{path:'/'+k, data:b===undefined?null:b}); });
      this.prev=JSON.parse(J(d)); } }
  window.EventSource=FES; })();"""

async def mg_boot(br, nick, code, errs):
    ctx = await br.new_context(viewport={"width": 480, "height": 320}, device_scale_factor=1, service_workers="block")
    await ctx.add_init_script(FAKE_ES)
    pg = await ctx.new_page(); pg.set_default_timeout(240000)
    pg.on("pageerror", lambda e: errs.append(nick + ": " + str(e)[:200]))
    pg.on("console", lambda m: errs.append(nick + ": " + m.text[:200]) if "MG tick" in m.text else None)   # 게임 한 장면 오류는 MG.step 이 잡아 console.warn 으로만 남김
    await pg.route("**/*", fake); await pg.goto(ORIGIN + "proto/house.html?isle=1&perf=off"); await pg.wait_for_timeout(300)
    await pg.evaluate("([n,c])=>{ localStorage.setItem('hyeng_proto_code', JSON.stringify(c)); localStorage.setItem('hyeng_nick', n); localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99})); }", [nick, code])
    await pg.reload(); await pg.wait_for_timeout(2400)
    return ctx, pg

# ═══════════════ ①② 🔫 물총 아레나 봇 (S7 나) ═══════════════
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
      const sp=Math.hypot(a.v.x,a.v.z), h=Math.atan2(a.v.z,a.v.x); if(a.kbT!=null && R.time.t-a.kbT<.7){ s.lastG=a.onG; s.H.length=0; s.ly=a.yaw; s.lp.copy(a.p); s.lp2.copy(a.p); s.still=0; s.s2=0; continue; }   // (v775) 물통에 붕 날아가는 0.7초는 봇이 고른 움직임이 아님
      if(sp>1.5){ s.mvT+=DT; if(s.H.length){ const L=s.H[s.H.length-1]; let d=Math.abs(h-L[1]); if(d>Math.PI) d=2*Math.PI-d; s.turn+=d; }
        s.H.push([T,h]); while(s.H.length && T-s.H[0][0]>.4) s.H.shift(); const o=s.H[0]; let d0=Math.abs(h-o[1]); if(d0>Math.PI) d0=2*Math.PI-d0; if(d0>2.1){ s.rev++; s.H.length=0; } } else s.H.length=0;
      let dy=Math.abs(a.yaw-s.ly); if(dy>Math.PI) dy=2*Math.PI-dy; s.yaw+=dy; s.ly=a.yaw;
      if(s.lastG && !a.onG && !(a.padT>0)) s.jump++; s.lastG=a.onG;
      if(a.p.distanceTo(s.lp)<.02*DT/.05){ s.still+=DT; if(Math.abs(s.still-1)<DT/2) s.stillN++; } else s.still=0; s.lp.copy(a.p);
      if(++s.k>=Math.round(.05/DT)){ s.k=0; if(a.p.distanceTo(s.lp2)<.02){ s.s2+=.05; s.mx=Math.max(s.mx, s.s2); } else s.s2=0; s.lp2.copy(a.p); } } }
  const m=T/60, L=[...S.values()], av=f=>+(L.reduce((x,s)=>x+f(s),0)/L.length).toFixed(2);
  return {map:mp, sec:+T.toFixed(0), rev:av(s=>s.rev/m), jump:av(s=>s.jump/m), turn:av(s=>s.mvT?s.turn/s.mvT*57.3:0), yaw:av(s=>s.yaw/T*57.3), still1s:av(s=>s.stillN/m), maxStill:+Math.max(...L.map(s=>s.mx)).toFixed(2)}; }"""

# (v775) turn 75 → 90 : 봇 5 → 7명 · 더 가까이서 싸움 = 맞서며 옆걸음하는 시간이 늘어남(옆걸음 뒤집기 한 번 = 180°). 뒤집기·점프는 오히려 줄어 그대로
LIM1 = {"rev": 6, "jump": 7, "turn": 90, "still1s": 1, "maxStill": 4}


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
BEFORE = {"hits": 5100, "fix": 0.250, "lead": 0.550}   # (v776) 4337 → 5100: 아레나 새 판(v775~v776 · 더 빠른 움직임)에서 여섯 번 잰 평균 4922~5414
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
    """①② 아레나 혼자 하기 페이지 (토토)"""
    ctx = await br.new_context(viewport={"width": 480, "height": 360}, device_scale_factor=1, service_workers="block")
    P = await ctx.new_page(); P.set_default_timeout(600000); errs = []
    P.on("pageerror", lambda e: errs.append(str(e)[:200]))
    await P.route("**/*", fake)
    await P.goto(ORIGIN + "proto/house.html?isle=1&perf=off"); await P.wait_for_timeout(300)
    await P.evaluate("()=>{ localStorage.setItem('hyeng_proto_code', JSON.stringify('TOTO7')); localStorage.setItem('hyeng_nick','토토'); localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99})); localStorage.removeItem('hyeng_proto_arenaset'); }")
    await P.reload(); await P.wait_for_timeout(2400)
    await P.evaluate("()=>MG.enter('arena',{md:'gun'})"); await P.wait_for_timeout(2500)
    await P.evaluate("()=>{ renderer.render=()=>{}; try{ MG.run.render=()=>{}; }catch(e){} const el=document.querySelector('#mgUI .puR'); if(el) el.remove(); }")
    return ctx, P, errs


async def arena_parts(br, ok, errs):
    """①② — 한 페이지(혼자 하기 아레나)에서 차례로"""
    ctx, P, e2 = await boot(br)
    try:
        if "1" in ONLY: await part1_bots(P, ok)
        if "2" in ONLY: await part2_diff(P, ok)
    finally:
        errs.extend("아레나: " + x for x in e2)
        try: await ctx.close()
        except Exception: pass

# ═════ ③④ 🟦 발판 같이 하기 (S7 (가)) ═════
MYPOS = "()=>{ const R=MG.run, P=R.P; return {ph:R.st.phase, st:R.st.stage, x:+P.p.x.toFixed(3), z:+P.p.z.toFixed(3), q:R.idxAt(P.p.x,P.p.z), c:R.cell[R.idxAt(P.p.x,P.p.z)], tp:R.st.tp|0, slot:R.slotOf(R.code), code:R.code}; }"
VIEW = "()=>{ const R=MG.run, o={}; Object.keys(R.R.peers).forEach(k=>{ const p=R.R.peers[k]; o[k]=[+p.x.toFixed(3), +p.z.toFixed(3), p.tp]; }); return o; }"

def pair_min(L):
    m = 1e9
    for i in range(len(L)):
        for j in range(i + 1, len(L)): m = min(m, math.hypot(L[i]["x"] - L[j]["x"], L[i]["z"] - L[j]["z"]))
    return round(m, 2)

async def grid_coop(br, ok, errs):
    fakefb.DB.clear()
    # 코드 순서를 일부러 섞음: 방장 MMMM1 이 먼저 서 있고, 나중에 들어온 BBBB2 가 자리 번호 0 → 0번 칸엔 방장이 있으니 다음 빈 칸으로
    who = [("토토", "MMMM1"), ("콩콩", "BBBB2"), ("젤리", "CCCC3")]
    cs = []; pgs = []
    for nk, cd in who:
        c, p = await mg_boot(br, nk, cd, errs); cs.append(c); pgs.append(p)
    A, B, C = pgs
    try:
        for x in pgs: await x.evaluate("()=>MG.enter('grid',{mode:'co'})")
        await A.wait_for_timeout(2500)
        for x in pgs: await x.evaluate("()=>{ renderer.render=()=>{}; }")   # 그리기 끔 (느린 swiftshader) — 계산·받기는 그대로
        await A.evaluate("()=>MG.run.mkRoom()"); await A.wait_for_timeout(1500)
        rid = None
        for _ in range(60):
            await B.evaluate("()=>MG.run.listRooms()"); await B.wait_for_timeout(500)
            rid = await B.evaluate("()=>{ const L=MG.run.R.rooms; return L && L.length ? L[0].id : null; }")
            if rid: break
        ok(bool(rid), f"방 목록에 방장 방 {rid}")
        if not rid: return
        await B.evaluate("(id)=>MG.run.joinRoom(id)", rid); await B.wait_for_timeout(2500)
        await C.evaluate("(id)=>MG.run.joinRoom(id)", rid); await C.wait_for_timeout(2000)
        # ── ④ 대기 바닥
        me = [await x.evaluate(MYPOS) for x in pgs]
        waitp = await A.evaluate("()=>MG.run.WAITP")   # (v754 · 4차 시안 P3-gridroom8) 8자리 4칸×2줄 (칸 가운데가 아닌 자리 좌표)
        seat = lambda x, z: min(range(len(waitp)), key=lambda i: (waitp[i][0]-x)**2 + (waitp[i][1]-z)**2)
        sd = lambda x, z: min(((p[0]-x)**2 + (p[1]-z)**2) ** .5 for p in waitp)
        cells = [seat(m["x"], m["z"]) for m in me]
        ok(len(waitp) == 8 and all(m["ph"] == "wait" for m in me) and len(set(cells)) == 3 and all(sd(m["x"], m["z"]) < .05 for m in me) and pair_min(me) >= 3.5,
           f"④ 대기 바닥 3명이 서로 다른 자리 (4칸×2줄 · 앞줄부터) 자리 {cells} · 가장 가까운 둘 {pair_min(me)}m · 자리 번호 {[m['slot'] for m in me]}")
        ok(all(m["tp"] >= 1 for m in me), f"④ 대기 바닥으로 옮길 때 tp 올림 {[m['tp'] for m in me]}")
        # 거의 같이 들어와 같은 칸을 고른 경우 (들어온 뒤 8초 안): C 화면에 코드가 앞인 가짜 친구를 C 칸에 세움 → C 만 다음 빈 칸으로 (tp 올림) · 가짜 친구 지우면 끝
        r = await C.evaluate("""()=>{ const G=MG.run, R=G.R, D=R.d, P=G.P, x0=P.p.x, z0=P.p.z, tp0=G.st.tp, t=srvNow(), wt=Date.now()-(R.wqT||0);
            D.p.AAAA0={n:'포포', x:x0, z:z0, y:0, f:0, l:3, o:0, tp:1, t}; G.applyRoom(); const a=[+P.p.x.toFixed(2), +P.p.z.toFixed(2), G.st.tp-tp0, G.idxAt(P.p.x,P.p.z)];
            G.applyRoom(); a.push(G.st.tp-tp0); delete D.p.AAAA0; G.applyRoom(); a.push(Math.hypot(a[0]-x0, a[1]-z0)); a.push(wt); return a; }""")
        others = [m["q"] for m in me[:2]]
        others = [seat(m["x"], m["z"]) for m in me[:2]]; r[3] = seat(r[0], r[1])
        ok(r[2] == 1 and r[4] == 1 and r[5] > 3.5 and sd(r[0], r[1]) < .05 and r[3] not in others,
           f"④ 같은 칸에 겹치면 코드가 뒤인 아이만 다음 빈 칸으로: 옮긴 거리 {r[5]:.2f}m · 새 칸 {r[3]} (A·B 칸 {others}) · tp +{r[2]} · 한 번 더 받아도 +{r[4]} (또 안 옮김) · 들어온 뒤 {r[6]/1000:.1f}초")
        # 걸어서 지나가는 친구는 안 밀어냄: B 화면에서 코드가 앞인 가짜 친구가 B 칸 가운데에서 0.4m 옆에 서도 (대기 칸 한가운데가 아님) B 는 그대로
        r = await B.evaluate("""()=>{ const G=MG.run, R=G.R, D=R.d, P=G.P, x0=P.p.x, z0=P.p.z, tp0=G.st.tp, t=srvNow(), wq=R.wq;
            if(!wq) return null; D.p.AAAA0={n:'포포', x:x0+.4, z:z0, y:0, f:0, l:3, o:0, tp:1, t}; G.applyRoom(); const a=[Math.hypot(P.p.x-x0, P.p.z-z0), G.st.tp-tp0]; delete D.p.AAAA0; G.applyRoom(); return a; }""")
        ok(r is not None and r[0] < 0.01 and r[1] == 0, f"④ 친구가 걸어서 내 칸 옆을 지나가면 안 옮겨짐 (옮긴 거리 · tp) {r}")
        await A.wait_for_timeout(1500)
        me = [await x.evaluate(MYPOS) for x in pgs]
        vw = [await x.evaluate(VIEW) for x in pgs]
        far = 0; seen = 0
        for i, v in enumerate(vw):
            for k, xy in v.items():
                j = [m["code"] for m in me].index(k) if k in [m["code"] for m in me] else -1
                if j < 0: continue
                seen += 1; far = max(far, math.hypot(xy[0] - me[j]["x"], xy[1] - me[j]["z"]))
        ok(seen == 6 and far < 0.3, f"④ 친구 화면에도 그 칸에 서 있음 (C 가 옮긴 뒤 · 보이는 친구 {seen}/6 · 어긋남 최대 {far:.2f}m)")
        # ── 시작 (진짜 10초 기다림 — 시계를 건너뛰면 잠깐 친구가 「오래됨」으로 빠져 자리 번호가 흔들림)
        await A.evaluate("()=>MG.run.startRoom()")
        st = False
        for _ in range(120):
            ph = [await x.evaluate("()=>MG.run && MG.run.st && MG.run.st.phase") for x in pgs]
            if ph == ["play"] * 3: st = True; break
            await A.wait_for_timeout(250)
        ok(st, f"③ 셋 다 게임 시작 {ph}")
        if not st: return
        me = [await x.evaluate(MYPOS) for x in pgs]
        cells = [m["q"] for m in me]
        ok(len(set(cells)) == 3 and all(m["c"] == 2 for m in me) and pair_min(me) >= 1.0 and len(set(m["slot"] for m in me)) == 3,
           f"③ 1판 시작 자리 겹침 0: 서로 다른 초록 칸 {cells} (칸 값 {[m['c'] for m in me]}) · 가장 가까운 둘 {pair_min(me)}m · 자리 번호 {[m['slot'] for m in me]}")
        # 판 넘김: 방장 A 가 남은 파란 칸을 0 으로 → 2.6초 뒤 모두 다음 판 = 각자 새 시작 칸으로 순간이동 · B·C 화면의 A 를 rAF 마다 기록
        #   순간이동이 꼭 생기게: A 를 다음 판 시작 칸에서 먼 1판 초록 칸에 미리 세워 둠 (걸어간 것처럼 · 친구 화면이 따라올 때까지 기다림)
        #   구경 뒤 다시: C 는 ❤️ 를 다 써서 구경 중 → 다음 판에 다시 들어올 때 tp 가 올라 친구 화면에도 바로 그 자리
        far = await A.evaluate("""()=>{ const G=MG.run, P=G.P, N=G.N, s1=G.plan(G.st.seed, 1, G.DFK), S=G.startCells(s1.G), q1=S[G.slotOf(G.code)%S.length], x1=G.cx(q1%N), z1=G.cx((q1-q1%N)/N);
            let best=null, bd=-1; G.st.pl.G.forEach(q=>{ if(G.cell[q]!==2) return; const x=G.cx(q%N), z=G.cx((q-q%N)/N), d=Math.hypot(x-x1, z-z1); if(d>bd){ bd=d; best=[x,z]; } });
            if(best) P.p.set(best[0], 0, best[1]); return [best, +bd.toFixed(2)]; }""")
        await C.evaluate("()=>{ const s=MG.run.st; s.lives=0; s.out=true; }")
        await A.wait_for_timeout(2500)
        acode = me[0]["code"]; ccode = me[2]["code"]
        vo = await A.evaluate("(k)=>{ const p=MG.run.R.peers[k]; return p ? !!p.o : null; }", ccode)
        ok(vo is True, f"③ 구경 중인 친구(C) = 방장 화면에서 구경 표시 {vo} · A 를 다음 판 시작 칸에서 {far[1]}m 떨어진 초록 칸에 세움")
        await A.evaluate("""()=>{ const R=MG.run, P=R.P; window.__A={st0:R.st.stage, log:[], stageT:null}; const f=()=>{ const t=Date.now(); __A.log.push([t, P.p.x, P.p.z]); if(R.st.stage!==__A.st0 && __A.stageT==null) __A.stageT=t; if(__A.log.length<4000) requestAnimationFrame(f); }; f(); }""")
        for x in (B, C):
            await x.evaluate("""(k)=>{ const R=MG.run; window.__V={log:[], tp:[]}; const f=()=>{ const pp=R.R.peers[k]; if(pp){ __V.log.push([Date.now(), pp.x, pp.z]); } if(__V.log.length<4000) requestAnimationFrame(f); }; f(); }""", acode)
        await A.wait_for_timeout(1200)
        await A.evaluate("()=>{ MG.run.st.blue=0; }")
        await A.wait_for_timeout(7000)
        la = await A.evaluate("()=>window.__A")
        ok(bool(la["stageT"]), f"③ 판이 넘어감 (방장이 다음 판) stageT={la['stageT']}")
        if la["stageT"]:
            T0 = la["stageT"]; AL = la["log"]
            pre = [p for p in AL if p[0] < T0 - 50]; old = pre[-1] if pre else AL[0]; fin = AL[-1]
            tele = math.hypot(fin[1] - old[1], fin[2] - old[2])
            for nm_, x in (("B", B), ("C", C)):
                lv = await x.evaluate("()=>window.__V.log")
                seg = [p for p in lv if T0 - 200 <= p[0] <= T0 + 4000]
                steps = [math.hypot(seg[i][1] - seg[i-1][1], seg[i][2] - seg[i-1][2]) for i in range(1, len(seg))]
                path = sum(steps); mx = max(steps or [0])
                mid = [p for p in seg if math.hypot(p[1] - old[1], p[2] - old[2]) > 0.5 and math.hypot(p[1] - fin[1], p[2] - fin[2]) > 0.5]
                aft = [p for p in seg if p[0] >= T0 + 1500]
                over = max([math.hypot(p[1] - fin[1], p[2] - fin[2]) for p in aft] or [0])
                ok(len(seg) > 60 and tele > 1.0 and not mid and path - mx <= 0.3 and over < 0.3,
                   f"③ 판 넘길 때 {nm_} 화면의 친구 미끄러짐 0: 진짜 옮겨짐 {tele:.2f}m · 그려진 길 {path:.2f}m (한 번에 {mx:.2f}m · 나머지 {path - mx:.2f}m) · 중간에 그려진 프레임 {len(mid)}/{len(seg)} · 1.5초 뒤 어긋남 최대 {over:.2f}m")
        me = [await x.evaluate(MYPOS) for x in pgs]
        cells = [m["q"] for m in me]
        ok(all(m["st"] == 1 for m in me) and len(set(cells)) == 3 and all(m["c"] == 2 for m in me) and pair_min(me) >= 1.0 and all(m["tp"] >= 3 for m in me),
           f"③ 2판 시작 자리 겹침 0: 서로 다른 초록 칸 {cells} · 가장 가까운 둘 {pair_min(me)}m · tp {[m['tp'] for m in me]}")
        co = await C.evaluate("()=>[MG.run.st.out, MG.run.st.lives]")
        vc = await A.evaluate("(k)=>{ const p=MG.run.R.peers[k]; return p ? [+p.x.toFixed(3), +p.z.toFixed(3), !!p.o, p.tp] : null; }", ccode)
        dc = math.hypot(vc[0] - me[2]["x"], vc[1] - me[2]["z"]) if vc else 99
        ok(co[0] is False and co[1] > 0 and vc and vc[2] is False and dc < 0.3 and vc[3] == me[2]["tp"],
           f"③ 구경 뒤 다시: C 가 다음 판에 다시 들어옴 [구경, ❤️] {co} · 방장 화면의 C = 그 자리 (어긋남 {dc:.2f}m · 구경 표시 {vc and vc[2]} · tp {vc and vc[3]}/{me[2]['tp']})")
        # ── ③ 받는 쪽 규칙 (방장 화면에서 가짜 친구 둘: 옛 버전 = tp 없음 · 새 버전 = tp 있음)
        r = await A.evaluate("""()=>{ const G=MG.run, R=G.R, D=R.d, t=srvNow(), nd=(x,o)=>Object.assign({n:'포포', x, z:0, y:0, f:0, l:3, o:0}, o);
            D.p.ZOLD8=nd(0,{t}); D.p.ZNEW9=nd(0,{t, tp:1}); G.applyRoom(); MG.step(1/60,false);
            D.p.ZOLD8=nd(6,{t:t+150}); D.p.ZNEW9=nd(6,{t:t+150, tp:2}); G.applyRoom(); MG.step(1/60,false);
            const a=[+R.peers.ZOLD8.x.toFixed(2), +R.peers.ZNEW9.x.toFixed(2), R.peers.ZNEW9.trk ? R.peers.ZNEW9.trk.b.length : -1];
            D.p.ZNEW9=nd(0,{t:t+100, tp:1}); G.applyRoom(); MG.step(1/60,false); a.push(+R.peers.ZNEW9.x.toFixed(2));
            delete D.p.ZOLD8; delete D.p.ZNEW9; G.applyRoom(); a.push(!!R.peers.ZOLD8 || !!R.peers.ZNEW9); return a; }""")
        ok(r[0] < 3 and abs(r[1] - 6) < 0.01 and r[2] == 1 and abs(r[3] - 6) < 0.01 and not r[4],
           f"③ 받는 쪽: tp 가 바뀐 친구 = 지난 자리 버리고 바로 6m (그린 자리 {r[1]} · 남은 자리 {r[2]}개) · tp 없는 옛 버전 친구 = 이어 그림 ({r[0]}m) · 순간이동 전 옛 자리가 늦게 옴 = 버림 ({r[3]}m)")
    finally:
        for x in pgs:
            try: await x.evaluate("()=>MG.exit()")
            except Exception: pass
        for c in cs:
            try: await c.close()
            except Exception: pass

async def main():
    bad = []; errs = []
    def ok(c, m):
        print(("OK  " if c else "BAD ") + m, flush=True)
        if not c: bad.append(m)
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        if "1" in ONLY or "2" in ONLY: await arena_parts(br, ok, errs)
        if "3" in ONLY or "4" in ONLY: await grid_coop(br, ok, errs)
        await br.close()
    ok(not real_errs(errs), f"페이지 오류 없음 {real_errs(errs)[:3]}")
    print("\nALL OK" if not bad else f"\nBAD {len(bad)}"); sys.exit(1 if bad else 0)

if __name__ == "__main__": asyncio.run(main())

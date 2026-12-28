"""(v769) 🎮 하늘 타워 기믹 — 사용자 12-26 「봇도 그냥 기다리는 텀 없이 점프만 하면 될 정도로 하잖아」 · 「유령 발판은 그림이 있고 그냥 넘어가지고 · 투명 발판은 투명이 아니고 · 기믹이라는 게 존재하지 않고 · 그래픽은 그거에 안 맞는 것 같아」
  ① 함정 하나씩: 안 기다리고 뛰는 봇은 거의 못 깸 · 보고 기다리는 봇은 깸 (밀기·벽 점프·문은 「점프만」 봇이 못 깸)
  ② 그림 = 규칙: 👻 눈 뜨면 못 밟고 거의 안 보임 · 🏮 번쩍할 때만 보임 · 🔥 뜨거우면 불꽃 · 🔴 켜지면 막힘 · 🚪 닫히면 막힘
  ③ 예전 탑: 투명 발판이 진짜로 안 보이다가 번쩍 · 사라지는 발판 = 자던 유령이 깸
  ④ 올라가며 발판에 걸려도 밑으로 안 빠짐 · 부서지는 조각이 검은색 아님"""
import asyncio, sys, os
os.environ["HY_REAL3D"] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from tower2_754 import boot, BOTJS
from playwright.async_api import async_playwright
BAD = 0
def ok(c, m):
    global BAD
    print(("OK  " if c else "BAD ") + m, flush=True)
    if not c: BAD += 1
RATE = """([z,k])=>{ TW2.force=k==='gate'?null:{z,k}; const seed='2026-12-26'; T2BOT({mode:'t2c',seed,from:0,to:0,max:.01}); const L=HOUSE.TW.t2.lanes.filter(l=>l.z===z)[k==='gate'?2:0];
  const one=o=>{ const r=T2BOT(Object.assign({mode:'t2c',keep:true,seed,from:L.f0,to:L.f1+1,stopFall:true,max:150},o)); return r.ok && !r.ev.length ? 1 : 0; }; let a=0,b=0,c=0; for(let i=1;i<=6;i++) a+=one({noWait:true,rnd:i,clk:i*2.9}); for(let i=1;i<=6;i++) b+=one({rnd:i,clk:i*5.1}); for(let i=1;i<=6;i++) c+=one({dumb:true,rnd:i,clk:i*3.7}); TW2.force=null; return [a,b,c,L.items.length]; }"""
TIMING = [(0,"gaps"),(0,"mover"),(0,"bounce"),(0,"beam"),(0,"steps"),(0,"gate"),(1,"spinner"),(1,"pend"),(1,"crumble"),(1,"tiptoe"),(1,"gate"),(2,"ice"),(2,"laser"),(2,"brick"),(2,"gate"),(3,"ghost"),(3,"mix"),(3,"gate")]
SKILL = [(1,"conveyor"),(2,"wall"),(3,"door")]
STATE = """()=>{ const T=HOUSE.TW, out={}; const see=(z,k,ty)=>{ TW2.force={z,k}; T2BOT({mode:'t2c',seed:'2026-12-26',wind:'calm',from:z*10,max:.02,keepBot:true}); const Q=T.t2; for(let i=0;i<4;i++) TW2.tick(1/60); return Q; };
  const pads=(Q,ty)=>Q.Sall.filter(s=>s.cy && s.cy.ty===ty && s.art && s.fl>=TW2.force.z*10 && s.fl<=Q.lanes.find(l=>l.z===TW2.force.z).f1);
  for(const [z,k,ty] of [[3,'fade','ghost'],[0,'gaps','bud'],[2,'brick','hot'],[2,'laser','curt'],[3,'door','door'],[1,'crumble','cookie']]){ const Q=see(z,k,ty); const o=out[ty]={n:0,bad:0,seen:[0,0,0],vis:[[],[],[]]}; let P=null; T.clk=1; for(let i=0;i<620;i++){ HOUSE.twStep(1/90); if(i%3===0) TW2.tick(1/30); if(!P){ P=pads(Q,ty).slice(0,2); o.n=P.length; } if(i<60) continue; P.forEach(s=>{ const st=TW2.cySt(s,T.clk); o.seen[st]++; const want=ty==='door' ? st===2 : ty==='hot'||ty==='curt' ? true : st!==2; if(!!s.on!==want) o.bad++; if(TW2.cySt(s,T.clk-0.45)===st){ const m=s.mesh; o.vis[st].push(ty==='ghost' ? m.material.opacity : ty==='curt' ? (m.visible?1:0) : ty==='door' ? m.scale.y : ty==='hot' ? (m.children[0].visible?m.children[0].scale.y:0) : ty==='bud' ? (m.children[0].visible?m.children[0].scale.x:0) : (m.children[0].visible?1:0)); } }); } o.vis=o.vis.map(v=>v.length?[+Math.min(...v).toFixed(2),+Math.max(...v).toFixed(2)]:null); }
  { const Q=see(3,'ghost'); T.clk=1; let hid=0, fl=0, bad=0, n=0; for(let i=0;i<700;i++){ HOUSE.twStep(1/90); const L=Q.lamps[0], s=L.L[1], op=s.mesh.visible?s.mesh.material.opacity:0; n++; if((L.k||0)<=0){ if(op<0.02) hid++; else bad++; } else if(L.k>.9 && op>.8) fl++; } out.lamp={n,hid,fl,bad}; } TW2.force=null; return out; }"""
async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"], proxy={"server": "http://127.0.0.1:9", "bypass": "127.0.0.1,localhost"})
        ctx, pg, errs = await boot(br, 480, 720); E = pg.evaluate
        await E("()=>{ localStorage.setItem('hyeng_proto_tw2', JSON.stringify({rules:1,w:{},dex:{},ti:{}})); HOUSE.setWx(false); HOUSE.TW.seed='2026-12-26'; HOUSE.twEnterGo('t2c'); }")
        for _ in range(100):
            if await E("()=>HOUSE.place()==='tower' && HOUSE.TW.on && !!HOUSE.TW.t2"): break
            await pg.wait_for_timeout(200)
        await pg.wait_for_timeout(600); await E(BOTJS)
        if os.environ.get("ONLY"): TIMING.clear(); SKILL.clear()
        for z, k in TIMING:
            a, b, c, n = await E(RATE, [z, k]); ok(a <= 2 and b >= 4 and c <= 2, f"① {z+1}구역 {k}: 안 기다림 {a}/6 · 보고 기다림 {b}/6 · 점프만 {c}/6 (함정 {n})")
        for z, k in SKILL:
            a, b, c, n = await E(RATE, [z, k]); ok(b >= 5 and c <= 2, f"① {z+1}구역 {k}(요령): 점프만 {c}/6 · 보고 {b}/6")
        s = await E(STATE)
        for ty, nm in [("ghost","👻 유령"),("bud","🌼 꽃"),("cookie","🍪 쿠키"),("door","🚪 문"),("hot","🔥 바닥"),("curt","🔴 커튼")]:
            o = s[ty]; ok(o["n"] > 0 and o["bad"] == 0 and o["seen"][0] > 0 and o["seen"][2] > 0, f"② {nm}: 밟힘/막힘 = 상태 그대로 {o['n']}개 어긋남 {o['bad']}")
            v = o["vis"]; good = {"ghost": v[0][0] > 0.8 and v[2][1] < 0.3, "bud": v[0][0] > 0.8 and v[2][1] < 0.3, "cookie": v[0][0] == 1 and v[2][1] == 0, "door": v[0][1] < 0.3 and v[2][0] > 0.7, "hot": v[0][1] < 0.2 and v[2][0] > 0.5, "curt": v[0][1] == 0 and v[2][0] == 1}[ty]; ok(good, f"② {nm}: 그림도 상태를 보여 줌 {v}")
        o = s["lamp"]; ok(o["bad"] == 0 and o["hid"] > 300 and o["fl"] > 60, f"② 🏮 등불 길: 평소 안 보임 {o['hid']} · 번쩍할 때 보임 {o['fl']} · 어긋남 {o['bad']}")
        # ④ 올라가며 걸침 · 조각 색
        r = await E("""()=>{ const T=HOUSE.TW; HOUSE.twBuild('t2c'); T.on=true; const s=T.t2.Sall.filter(s=>s.fl===1&&s.kind==='solid'&&s.onRt&&!s.mv2&&!s.cy)[0]||T.cps[1]; TW2.padSpawn(1,true); const c=T.cps[1]; T.p.set((c.min.x+c.max.x)/2, c.max.y-0.06, (c.min.z+c.max.z)/2); T.v.set(0,3,0); HOUSE.twStep(1/90); const y=T.p.y-c.max.y;
          const n0=towerG.children.length; const j=T.t2.Sall.find(q=>q.mesh&&q.mesh.material&&q.mesh.material.vertexColors&&q.mesh.geometry.attributes.color); twShatter(j); const sh=towerG.children.slice(n0).filter(m=>m.userData.shard); const k=sh[0]&&sh[0].material; const res=[+y.toFixed(2), sh.length, !!(k&&k.vertexColors), k&&k.color?k.color.r+k.color.g+k.color.b:0]; sh.forEach(m=>towerG.remove(m)); j.mesh.visible=true; return res; }""")
        ok(-0.2 < r[0] < 0.6, f"④ 윗면 바로 아래에서 올라가는 중 = 올라섬 (판 밑으로 안 빠짐) {r[0]}m"); ok(r[1] == 8 and not r[2] and r[3] > 0.3, f"④ 부서진 조각 색 {r[1:]}")
        # ⑤ 타워 자체 오류 (사용자 12-26 「타워자체로인해서 오류나는건없는지도확인」)
        r = await E("""()=>{ const seed='2026-12-21', o=[]; T2BOT({mode:'t2c',seed,wind:'side',from:0,to:0,max:.01}); for(let i=1;i<=4;i++){ const r=T2BOT({mode:'t2c',keep:true,seed,wind:'side',from:20,to:21,stopFall:true,max:90,rnd:i,clk:i*2.7}); o.push(r.ok&&!r.ev.length?1:0); } return [HOUSE.TW.t2.lanes[HOUSE.TW.t2.laneOf[20]].k, o.reduce((a,b)=>a+b,0)]; }""")
        ok(r[0] == "wall" and r[1] >= 3, f"⑤ 옆바람 부는 날 벽 점프 층(21층)을 넘음 {r} (전: 바람에 벽 속으로 밀려 옆으로 2m 튕겨 나가 0번)")
        r = await E("""()=>{ const seed='2027-01-11', o=[]; T2BOT({mode:'t2c',seed,wind:'side',from:0,to:0,max:.01}); const Q=HOUSE.TW.t2; for(let i=1;i<=4;i++){ const r=T2BOT({mode:'t2c',keep:true,seed,wind:'side',from:31,to:32,stopFall:true,max:60,rnd:i,clk:i*2.1}); o.push(r.ok&&!r.ev.length?1:0); }
          const T=HOUSE.TW; TW2.padSpawn(21,true); T.inp.x=T.inp.y=0; for(let i=0;i<20;i++) HOUSE.twStep(1/90); const a=[T.p.x,T.p.z]; for(let i=0;i<270;i++) HOUSE.twStep(1/90); return [Q.sur.filter(s=>s.f===31).map(s=>s.k).join(), o.reduce((a,b)=>a+b,0), +Math.hypot(T.p.x-a[0],T.p.z-a[1]).toFixed(2)]; }""")
        ok("head" in r[0] and r[1] >= 3, f"⑤ 맞바람 날 「머리 위 벽돌」을 톡 점프로 넘음 {r[:2]} (전: 틈이 넓어서 0번)"); ok(r[2] < 0.03, f"⑤ 옆바람 날 가만히 서 있으면 안 밀림 {r[2]}m")
        r = await E("""()=>{ const T=HOUSE.TW, out={tele:[], nan:0, ex:[], n:0}; let rs=313; const rnd=()=>(rs=(rs*16807)%2147483647)/2147483647; for(const [z,k,wind] of [[0,'mover','fast'],[0,'steps','side'],[1,'pend','calm'],[2,'wall','side'],[2,'ice','calm'],[3,'door','side'],[3,'mix','fast']]){ TW2.force={z,k}; T.t2wind=wind; T.seed='2027-01-06'; T.bot=true; HOUSE.twBuild('t2c'); T.on=true; T.fin=false; TW2.reset(); T.bot=false; const Q=T.t2, L=Q.lanes.filter(l=>l.z===z)[0]; for(let f=L.f0;f<=L.f1;f++){ TW2.padSpawn(f,true); const d=TW2.FR(f).d; T.yaw=Math.atan2(-d[0],-d[1]); let ix=0,iy=1,jh=0; for(let i=0;i<720;i++){ if(i%25===0){ const r=rnd(); if(r<.65){ ix=(rnd()-.5)*.9; iy=1; } else { ix=rnd()*2-1; iy=rnd()*2-1; } if(rnd()<.45){ T.buf=.16; T.jh=1; jh=6+rnd()*25; } } if(--jh<0) T.jh=0; T.inp.x=ix; T.inp.y=iy; const p=T.p, a=[p.x,p.y,p.z], dc=T.dead+T.fall+(Q.falls||0); try{ HOUSE.twStep(1/90); }catch(e){ out.ex.push(e.message); } out.n++; if(!isFinite(p.x+p.y+p.z)) out.nan++; const c=T.cps[T.cp], pad=Math.hypot(p.x-(c.min.x+c.max.x)/2,p.z-(c.min.z+c.max.z)/2)<1.6 && Math.abs(p.y-c.max.y)<.3; if(T.dead+T.fall+(Q.falls||0)===dc && !pad && (Math.hypot(p.x-a[0],p.z-a[2])>.6 || Math.abs(p.y-a[1])>.6)) out.tele.push(k+f); } } } TW2.force=null; T.bot=true; T.inp.x=T.inp.y=0; T.jh=0; return out; }""")
        ok(not r["tele"] and not r["nan"] and not r["ex"], f"⑤ 아무렇게나 누르는 아이: 순간 이동 {r['tele'][:4]} · 이상한 숫자 {r['nan']} · 오류 {r['ex'][:2]} ({r['n']}걸음)")
        r = await E("""()=>{ const bad=[], W=[]; const w=console.warn; console.warn=(...a)=>W.push(a.map(String).join(' ').slice(0,90)); for(let i=0;i<16;i++) for(const mode of ['t2c','t2p']){ const seed=new Date(Date.UTC(2026,11,28)+i*7*864e5).toISOString().slice(0,10); T2BOT({mode,seed,from:0,to:0,max:.01,wind:['calm','side','feather','fast','night'][i%5]}); const Q=HOUSE.TW.t2; for(let z=0;z<Q.n/10;z++) T2ART.zone(z); if(T2ART.err) bad.push(seed+mode+'그림'); Q.fEnd.forEach((e,f)=>{ if(e&&e[0]>e[1]+.01) bad.push(seed+mode+f); }); Q.lanes.forEach(L=>{ if(L.items.length<1||(L.strat&&L.sFace<0)) bad.push(seed+mode+L.k); }); } console.warn=w; return [bad,W.slice(0,3)]; }""")
        ok(not r[0] and not r[1], f"⑤ 앞으로 16주 탑 짓기: 넘침·빠짐·경고 없음 {r}")
        r = await E("""()=>{ const wk=TW2.wkKey(); localStorage.setItem('hyeng_proto_tw2', JSON.stringify({rules:1,w:{[wk]:{t2c:{best:400,gh:'011',zt:[1],zf:[0],st:3,n:2}}},dex:{lid:2},ti:{0:1},foot:1})); const a=JSON.parse(JSON.stringify(TW2.rec())); a.w[wk].t2c.best=300; localStorage.setItem('hyeng_proto_tw2', JSON.stringify(a)); const b=TW2.rec(); const T=HOUSE.TW; TW2.force={z:3,k:'fade'}; T2BOT({mode:'t2c',seed:'2026-12-26',from:30,to:30,max:.01,keepBot:true}); const e=T.t2.encs.filter(e=>e.f===30)[0], q=TW2.FR(30).P(e.v+1,0); T.cp=30; T.p.x=q[0]; T.p.z=q[1]; TW2.force=null; return [a.w[wk].t2c, a.dex.lid, a.foot, b.w[wk].t2c.best, TW2.whyFall()]; }""")
        ok(r[0].get("st") == 3 and "gh" not in r[0] and r[1] == 2 and r[2] == 1 and r[3] == 300, f"⑤ 이번 주 옛 모양 시간만 한 번 비움 · 별과 도감은 그대로 {r[:4]}"); ok("유령" in r[4] or "👻" in r[4], f"⑤ 떨어진 까닭 한 줄: {r[4]}")
        await E("()=>{ try{ twLeave(); }catch(e){} }"); await pg.wait_for_timeout(2500)
        # ③ 예전 탑
        await E("()=>{ HOUSE.TW.bot=false; HOUSE.TW.seed=null; HOUSE.twEnterGo('sky'); }")
        for _ in range(80):
            if await E("()=>HOUSE.place()==='tower' && HOUSE.TW.on && HOUSE.TW.mode==='sky'"): break
            await pg.wait_for_timeout(250)
        r = await E("""()=>{ const T=HOUSE.TW; T.bot=true; T.seed='2026-12-26'; HOUSE.twBuild('sky'); T.on=true; const I=T.S.filter(s=>s.inv)[0], F=T.S.filter(s=>s.kind==='fade'&&!s.crumble)[0]; let hid=0, vis=0; for(let i=0;i<640;i++){ HOUSE.twStep(1/90); if(I){ if(!I.mesh.visible) hid++; else if(I.mesh.material.opacity>.8) vis++; } } const o=[!!I, hid, vis, !!F]; if(F){ const f=()=>{ T.cz=0; T.p.y=F.max.y+1; for(let i=0;i<20;i++){ T2ART.tickOld(1/60); } return F.mesh.children.map(c=>c.visible?1:0).join('')+':'+F.mesh.material.opacity.toFixed(2); }; o.push(f()); F.ft=.5; o.push(f()); F.ft=0; F.on=false; F.gone=2; o.push(f()); } o.push(T2ART.err); return o; }""")
        ok(r[0] and r[1] > 300 and r[2] > 60, f"③ 예전 탑 투명 발판: 안 보임 {r[1]} · 번쩍 {r[2]}")
        ok(r[3] and r[4] != r[5] and r[5] != r[6] and float(r[6].split(":")[1]) < 0.3, f"③ 예전 탑 유령: 잠 {r[4]} → 깸 {r[5]} → 사라짐 {r[6]}"); ok(r[7] == 0, f"③ 그림 오류 {r[7]}")
        e2 = [e for e in errs if "ERR_" not in str(e) and "Failed to load" not in str(e)]; ok(not e2, f"오류 없음 {e2[:2]}")
        await ctx.close(); await br.close()
    print("BAD:", BAD); sys.exit(1 if BAD else 0)
asyncio.run(main())

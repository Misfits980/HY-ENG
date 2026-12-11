"""(v753 P3-2 ③) 🚪 문 봇 — 섬의 모든 문에서 「끼임 · 막힘」을 찾음 (진짜 3D · swiftshader · 가짜 Firebase · 죽은 프록시 · service_workers block)
   문 = 아이 집(lots.door) · ⭐ 내 집(SPOT.door) · 가게(SHOPIN.doorAt) · 시설(TFAC.SP[k].door) · 버섯 마을 NPC 집(n.door) · 오락실(MG.DOOR)
        · 타워·광산·시장·텃밭에서 돌아오는 자리(ISLE.backAt) · 텃밭 밭 문(SPOT.fields[].door)
        (문 목록은 시험이 원래 자료에서 따로 만듦 — 게임의 ISLE.doors() 와 수가 같은지도 봄)
   ① 모든 문의 나오는 칸 = 막힌 칸 아님 · 광장까지 걸어갈 수 있음(reachFrom)
   ② 나오는 칸 둘레 8칸 중 트인 칸 ≥3
   ③ 나오는 칸에서 조이스틱을 8방향으로 0.6초씩 → 문 안쪽(±60°, 건물로 미는 쪽)만 빼고 모두 0.5m 넘게 움직임 (막힘 0)
   ④ 🧲 문 자석: (a) 문에서 2.5m · 30° 비스듬한 자리에서 문을 보고 밀기 (b) 문 앞 1.2m 가운데 줄에서 30° 비껴 밀기
        → 3초 안에 문 앞 가운데(옆 어긋남 <0.35m)에 닿음 — 자석 끔(ISLE.MAG.off)과 비교한 숫자도
        (c) 문 앞 0.9m 를 벽과 나란히 지나가면 안 끌림(옆 밀림 <0.1m)
   ⑤ 땅 48칸이 다 찬 섬(isle528 ③ 처럼 · 가짜 서버에 48채)에서도 ①~③ · 뚫은 칸 목록(G.userData.carveWhy) 출력
   ⑥ 막힌 문 뚫기: 시설·오락실·버섯 집·텃밭·아이 집 문 하나씩 앞을 가짜 나무로 막고 ensureDoors() → 모두 뚫리고 ①②③ 다시 OK · 뚫은 칸은 작은 것만 지나감
   쓰는 법: cd tools/tests && python3 door753.py   (진짜 3D 라 무거움 — 한 번에 하나)"""
import asyncio, sys, os, json, math
os.environ["HY_REAL3D"] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from fakefb import fake
from playwright.async_api import async_playwright

# 문 목록 — 원래 자료에서 (게임 함수 ISLE.doors 를 쓰지 않음) · c = 나오는 칸 · D = 문 앞 점(월드) · f = 바깥쪽(건물 → 문) 단위 벡터
DOORS = """()=>{ const I=ISLE, S=I.SPOT, OX=I.OX, OZ=I.OZ, F=Math.floor, out=[];
  const fOf=(D, at)=>{ if(!at) return [0,0]; const x=D[0]-at[0], z=D[1]-at[1], l=Math.hypot(x,z)||1; return [x/l, z/l]; };
  /* 아이가 문 앞에 서는 칸 = 문 점 칸 · 그 칸이 막혔으면(제 건물 둘레 · 울타리) 문 앞쪽 1.6m 안의 가장 가까운 안 막힌 칸 */
  const ex=(D, at)=>{ const f=fOf(D, at), x0=F(D[0]), z0=F(D[1]); if(!I.blocked(x0,z0)) return [x0,z0]; let best=null, bd=1.6;
    for(let dx=-2;dx<=2;dx++) for(let dz=-2;dz<=2;dz++){ const x=x0+dx, z=z0+dz; if(I.blocked(x,z)) continue; const rx=x+.5-D[0], rz=z+.5-D[1], d=Math.hypot(rx,rz); if(d<bd && rx*f[0]+rz*f[1]>=-.25){ bd=d; best=[x,z]; } }
    return best || [x0,z0]; };
  const add=(k, kind, c, D, at)=>{ if(!c) return; const [fx,fz]=fOf(D, at);
    out.push({k, kind, c:[c[0],c[1]], D:[+D[0].toFixed(3), +D[1].toFixed(3)], f:[+fx.toFixed(4), +fz.toFixed(4)]}); };
  I.lots.filter(L=>L.owner).forEach(L=>{ const d=L.door||I.doorCellOf(L); add('lot_'+L.id, 'lot', d, [d[0]+.5, d[1]+.5], [L.x+OX, L.z+OZ]); });
  const my=I.myHouse(); if(S.door && my) add('home', 'home', S.door, [S.door[0]+.5, S.door[1]+.5], [my.x+OX, my.z+OZ]);
  (S.shops||[]).forEach(s=>{ const at=s.at || [s.p[0], s.p[2]], c=(window.SHOPIN && SHOPIN.has(s.k) && SHOPIN.doorAt) ? SHOPIN.doorAt(s) : ex(s.door, at); add('shop_'+s.k, 'shop', c, s.door, at); });
  if(window.TFAC) Object.keys(TFAC.SP).forEach(k=>{ const s=TFAC.SP[k]; if(s && s.door) add('fac_'+k, 'fac', ex(s.door, s.at), s.door, s.at); });
  if(window.VIL) VIL.NPC.forEach(n=>{ if(!n.door) return; const D=[n.door[0]+OX, n.door[1]+OZ], at=n.at ? [n.at[0]+OX, n.at[1]+OZ] : null; add('npc_'+n.id, 'npc', ex(D, at), D, at); });
  /* 오락실 바깥쪽 = 문 판(MG.DG[k].m)이 보는 쪽 (볼링 문은 건물 가운데에서 옆으로 비낌) */
  if(window.MG) Object.keys(MG.DOOR).forEach(k=>{ const d=MG.DOOR[k], m=MG.DG && MG.DG[k] && MG.DG[k].m, sp=MG.SPOT[k], at=m ? [d[0]-Math.sin(m.rotation.y), d[1]-Math.cos(m.rotation.y)] : sp ? [sp[0], sp[2]] : null; add('mg_'+k, 'mg', ex(d, at), d, at); });
  ['farm','market','mine','tower'].forEach(k=>{ if(!S[k]) return; const c=I.backAt ? I.backAt(k) : null; if(c) add('back_'+k, 'back', c, [c[0]+.5, c[1]+.5], [S[k][0], S[k][2]]); });
  (S.fields||[]).forEach(fd=>{ if(fd.door) add('field_'+fd.id, 'field', fd.door, [fd.door[0]+.5, fd.door[1]+.5], fd.c); });
  return out; }"""
# ①② 광장까지 · 둘레 트인 칸
CHECK = """(doors)=>{ const I=ISLE, P=I.plazaCell(), R=I.reachFrom(P[0],P[1]), N=I.N, B=I.blocked;
  doors.forEach(d=>{ const [x,z]=d.c; d.blk=B(x,z); d.reach=!d.blk && !!R[x*N+z]; let o=0; for(const [a,b] of [[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]]) if(!B(x+a,z+b)) o++; d.open=o; }); return doors; }"""
# ③ 조이스틱 8방향 × 0.6초 (yaw=0 → J.x = 월드 x · J.y = 월드 z) · 카메라 따라 돌기 끔
JOY = """(doors)=>{ const h=HOUSE.hero(), p=h.g.position, J=ISLE.J; ISLE.CAM.dragAt=performance.now()+1e9; yaw=0; yawTo=0; J.key={}; J.air=false;
  doors.forEach(d=>{ if(d.blk) return; const mv=[];
    const inn=[]; if(d.f[0]||d.f[1]) for(let i=0;i<8;i++){ const a=i*Math.PI/4; if(-(Math.sin(a)*d.f[0]+Math.cos(a)*d.f[1])>=.5) inn.push(i); }   /* 문 안쪽 ±60° 안 방향 = 건물로 미는 것 → 빼고 봄 */
    for(let i=0;i<8;i++){ const a=i*Math.PI/4; h.path=[]; h.then=null; h.slide=null; p.set(d.c[0]+.5, 0, d.c[1]+.5); h.cx=d.c[0]; h.cz=d.c[1];
      J.x=Math.sin(a); J.y=Math.cos(a); for(let t=0;t<12;t++) ISLE.tick(.05); J.x=0; J.y=0; ISLE.tick(.05);
      mv.push(+Math.hypot(p.x-d.c[0]-.5, p.z-d.c[1]-.5).toFixed(2)); }
    d.mv=mv; d.inw=inn; d.stuck=mv.map((m,i)=>inn.indexOf(i)<0 && m<=.5 ? i : -1).filter(i=>i>=0); });
  ISLE.CAM.dragAt=0; return doors; }"""
# ④ 문 자석 — (a) 2.5m · ±30° 자리에서 문 점을 보고 밀기 (b) 가운데 줄 1.2m 에서 ±30° 비껴 밀기 · 3초(60장) · 닿음 = 옆 어긋남 <0.35 · 문 점보다 바깥 0.6m 안
MAG = """([doors, on])=>{ const h=HOUSE.hero(), p=h.g.position, J=ISLE.J, B=ISLE.blocked, M=ISLE.MAG||{}; const off0=M.off; M.off=!on; ISLE.CAM.dragAt=performance.now()+1e9; yaw=0; yawTo=0; J.key={};
  const res=[]; doors.forEach(d=>{ if(d.blk || d.kind==='back' || !(d.f[0]||d.f[1])) return;   /* 돌아오는 자리(타워·광산…)는 문이 아님 */ const fx=d.f[0], fz=d.f[1], px=fz, pz=-fx, D=d.D;
    const rot=(x,z,a)=>[x*Math.cos(a)+z*Math.sin(a), -x*Math.sin(a)+z*Math.cos(a)];
    const runs=[]; [-1,1].forEach(sg=>{ const a=sg*Math.PI/6;
      { const [ux,uz]=rot(fx,fz,a), sx=D[0]+ux*2.5, sz=D[1]+uz*2.5; runs.push(['a'+sg, sx, sz, (D[0]-sx)/2.5, (D[1]-sz)/2.5]); }
      { const [ux,uz]=rot(-fx,-fz,a); runs.push(['b'+sg, D[0]+fx*1.2, D[1]+fz*1.2, ux, uz]); } });
    runs.forEach(([nm,sx,sz,ux,uz])=>{ if(B(Math.floor(sx),Math.floor(sz))){ res.push({k:d.k, nm, skip:1}); return; }
      h.path=[]; h.then=null; h.slide=null; p.set(sx,0,sz); h.cx=Math.floor(sx); h.cz=Math.floor(sz); J.x=ux; J.y=uz; let t=-1, mnE=9;
      for(let i=1;i<=60;i++){ ISLE.tick(.05); const al=(p.x-D[0])*fx+(p.z-D[1])*fz, e=Math.abs((p.x-D[0])*px+(p.z-D[1])*pz); if(al<.6) mnE=Math.min(mnE, e); if(al<.6 && e<.35){ t=i*.05; break; } }
      J.x=0; J.y=0; ISLE.tick(.05); res.push({k:d.k, nm, t:t>0 ? +t.toFixed(2) : null, e:+mnE.toFixed(2)}); }); });
  M.off=off0; ISLE.CAM.dragAt=0; return res; }"""
# ④c 지나가기 — 문 앞 0.9m 를 벽과 나란히 걸어 지나가면 자석이 안 끌어당김 (옆으로 밀린 거리)
PASS = """(doors)=>{ const h=HOUSE.hero(), p=h.g.position, J=ISLE.J, B=ISLE.blocked; ISLE.CAM.dragAt=performance.now()+1e9; yaw=0; yawTo=0; J.key={}; const res=[];
  doors.forEach(d=>{ if(d.blk || d.kind==='back' || !(d.f[0]||d.f[1])) return; const fx=d.f[0], fz=d.f[1], qx=fz, qz=-fx;
    [-1,1].forEach(sg=>{ const sx=d.D[0]+fx*.9+qx*2*sg, sz=d.D[1]+fz*.9+qz*2*sg; let ok=true; for(let s=0;s<=4;s+=.25){ const x=sx-qx*sg*s, z=sz-qz*sg*s; if(B(Math.floor(x), Math.floor(z))) ok=false;
        if(doors.some(o=>o!==d && o.kind!=='back' && Math.hypot(x-o.D[0], z-o.D[1])<1.7)) ok=false; }   /* 다른 문(오락실 문은 1.9m 사이) 앞을 지나면 그 문 쪽으로 미는 것 → 뺌 */ if(!ok) return;
      h.path=[]; h.then=null; h.slide=null; p.set(sx,0,sz); J.x=-qx*sg; J.y=-qz*sg; let dev=0; for(let i=0;i<24;i++){ ISLE.tick(.05); dev=Math.max(dev, Math.abs((p.x-sx)*fx+(p.z-sz)*fz)); }
      J.x=0; J.y=0; ISLE.tick(.05); res.push([d.k, sg, +dev.toFixed(3), +(p.x-sx).toFixed(2), +(p.z-sz).toFixed(2)]); }); });
  ISLE.CAM.dragAt=0; return res; }"""
# ⑥ 막힌 문 뚫기 — 문 앞(바깥쪽 1.2m) 반지름 2m 안 걸을 수 있는 칸에 가짜 나무(반지름 0.5)를 심고 W 를 막은 뒤 ensureDoors() → 뚫렸는지
BLOCK = """(keys)=>{ const I=ISLE, N=I.N, W=I.W, C=I.COLS(), out=[];
  keys.forEach(k=>{ const d=I.doors().find(q=>q.k===k); if(!d) return; const cx=d.D[0]+d.f[0]*1.2, cz=d.D[1]+d.f[1]*1.2; let n=0;
    for(let x=Math.floor(cx)-3;x<=Math.floor(cx)+3;x++) for(let z=Math.floor(cz)-3;z<=Math.floor(cz)+3;z++){ if(Math.hypot(x+.5-cx, z+.5-cz)>2.0 || !W[x*N+z]) continue; C.push([x+.5, z+.5, .5]); W[x*N+z]=0; n++; }
    out.push([k, n]); });
  I.G.userData.carveWhy=[]; const fixed=I.ensureDoors(); return {blk:out, fixed, why:I.G.userData.carveWhy}; }"""
FILL48 = """async ()=>{ await NET.ready(); const nm=['토토','별사탕','콩콩','몽글','뭉치','젤리','쿠키','마루','포포','방울']; let i=0;
  for(let h=1;h<=3;h++) for(let n=1;n<=16;n++){ const id=h+'-'+n, v=await NET.get('/hy/isle/lot2/'+id); if(!v) await NET.put('/hy/isle/lot2/'+id, {k:'x'+id, c:'ZZ'+String(i).padStart(3,'0'), n:nm[i%10]+(i+1), at:1}); i++; }
  await ISLE.loadLots(); ISLE.rebuild(); return {owned:ISLE.lots.filter(l=>l.owner).length, hoods:ISLE.hoodCount()}; }"""

async def main():
    bad = []; errs = []; NUM = {}
    def ok(c, m):
        print(("OK  " if c else "BAD ") + m, flush=True)
        if not c: bad.append(m)
    probe = "--probe" in sys.argv
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        ctx = await br.new_context(viewport={"width": 900, "height": 700}, device_scale_factor=1, service_workers="block")
        pg = await ctx.new_page(); pg.set_default_timeout(150000)
        pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
        await pg.route("**/*", fake)
        await pg.goto(ORIGIN + "proto/house.html?isle=1&perf=off"); await pg.wait_for_timeout(300)
        await pg.evaluate("""()=>{ Object.keys(localStorage).filter(k=>k.startsWith('hyeng_')).forEach(k=>localStorage.removeItem(k));
            localStorage.setItem('hyeng_proto_code', JSON.stringify('TOTO7')); localStorage.setItem('hyeng_nick','토토'); localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99}));
            localStorage.setItem('hyeng_proto_full', JSON.stringify({h:3, t:Date.now()})); localStorage.setItem('hyeng_isle_jz','9'); }""")   # 배부름 3 → 빠르기 ×1 · 조이스틱 안내 안 띄움
        await pg.reload(); await pg.wait_for_timeout(2200)
        await pg.evaluate("()=>ISLE.enter()")
        async def until(js, n=240):
            for _ in range(n):
                try:
                    if await pg.evaluate(js): return True
                except Exception: pass
                await pg.wait_for_timeout(250)
            return False
        ok(await until("()=>HOUSE.place()==='isle' && !HOUSE.trip().busy"), "🏝 섬에 들어감")
        await pg.wait_for_timeout(1500)
        await until("()=>{ const h=HOUSE.hero(); return !h.slide && !(h.path && h.path.length); }", 40)
        await pg.evaluate("()=>{ window.__rr0=renderer.render; renderer.render=()=>{}; }")   # 그리기 끔 (가볍게)

        async def bot(label):
            D = await pg.evaluate(DOORS)
            D = await pg.evaluate(CHECK, D)
            D = await pg.evaluate(JOY, D)
            kinds = {}
            for d in D: kinds[d["kind"]] = kinds.get(d["kind"], 0) + 1
            print(f"[{label}] 문 {len(D)}개 {kinds}")
            gd = await pg.evaluate("()=>ISLE.doors ? ISLE.doors().length : -1")
            if gd >= 0: ok(gd == len(D), f"{label} 게임 문 목록(ISLE.doors) {gd} = 시험이 모은 문 {len(D)}")
            r1 = [d["k"] for d in D if not d["reach"]]
            r2 = [(d["k"], d["open"]) for d in D if not d["blk"] and d["open"] < 3]
            r3 = [(d["k"], d["stuck"], d["mv"]) for d in D if d.get("stuck")]
            for d in D:
                if probe or not d["reach"] or d["open"] < 3 or d.get("stuck"): print("   ", json.dumps(d, ensure_ascii=False))
            ok(not r1, f"{label} ① 모든 문({len(D)})의 나오는 칸 → 광장까지 감 · 막힌 문 {r1}")
            ok(not r2, f"{label} ② 나오는 칸 둘레 트인 칸 ≥3 · 모자란 문 {r2}")
            ok(not r3, f"{label} ③ 조이스틱 8방향(문 안쪽 ±60° 빼고) 0.6초 → 모두 >0.5m · 막힌 문 {len(r3)}개 {r3[:6]}")
            NUM[label + "_문수"] = len(D); NUM[label + "_①막힘"] = len(r1); NUM[label + "_②좁음"] = len(r2); NUM[label + "_③조이막힘"] = len(r3)
            return D

        D = await bot("기본 섬")
        car = await pg.evaluate("()=>({fix:ISLE.G.userData.doorFix||[], why:ISLE.G.userData.carveWhy||[], dclr:ISLE.G.userData.dclr|0})")
        print("   뚫은 칸", json.dumps(car, ensure_ascii=False)[:1500])
        NUM["기본 섬_뚫은문"] = len(car["fix"]); NUM["기본 섬_문앞에서뺀나무"] = car["dclr"]

        # ④ 문 자석
        for on in (False, True):
            R = await pg.evaluate(MAG, [D, on])
            run = [r for r in R if not r.get("skip")]; got = [r for r in run if r["t"] is not None]
            miss = [(r["k"], r["nm"], r["e"]) for r in run if r["t"] is None]
            ts = sorted(r["t"] for r in got)
            lab = "자석 켬" if on else "자석 끔"
            NUM["④" + lab + "_닿음"] = f"{len(got)}/{len(run)}"; NUM["④" + lab + "_최대초"] = ts[-1] if ts else None
            print(f"[④ {lab}] 닿음 {len(got)}/{len(run)} · 건너뜀 {len(R)-len(run)} · 최대 {ts[-1] if ts else None}초 · 못 닿음 {miss[:12]}")
            if on: ok(len(run) > 0 and not miss and ts[-1] <= 3.0, f"④ 🧲 30° 비스듬히 밀어도 3초 안에 문 앞 가운데 — {len(got)}/{len(run)} · 최대 {ts[-1] if ts else None}초 · 못 닿음 {miss[:6]}")

        R = await pg.evaluate(PASS, D); dv = max([r[2] for r in R] or [0])
        NUM["④c지나가기_최대옆밀림m"] = dv
        print("   ④c 큰 것", sorted(R, key=lambda r: -r[2])[:6])
        ok(len(R) > 0 and dv < 0.1, f"④c 문 앞을 나란히 지나가면 안 끌림 — {len(R)}번 · 옆으로 밀린 최대 {dv}m (<0.1)")

        # ⑥ 막힌 문 뚫기 (가짜 나무로 막고 다시 ensureDoors)
        pick = []
        for kind in ("fac", "mg", "npc", "field", "lot"):
            q = [d for d in D if d["kind"] == kind]
            if q: pick.append(q[len(q) // 2]["k"])
        r6 = await pg.evaluate(BLOCK, pick)
        print("⑥ 막음", r6["blk"], "· 고친 문", r6["fixed"])
        for w in r6["why"]: print("    뚫음", w["k"], len(w["cells"]), "칸 ·", json.dumps(w["cells"][:8], ensure_ascii=False))
        D6 = [d for d in await pg.evaluate(CHECK, await pg.evaluate(DOORS)) if d["k"] in pick]
        D6 = await pg.evaluate(JOY, D6)
        wk = {w["k"] for w in r6["why"]}
        bad6 = [(d["k"], d["reach"], d["open"], d.get("stuck")) for d in D6 if not d["reach"] or d["open"] < 3 or d.get("stuck")]
        for d in D6:
            if d["k"] in [b[0] for b in bad6]: print("   ", json.dumps(d, ensure_ascii=False))
        nb = {k: n for k, n in r6["blk"]}
        ok(len(D6) == len(pick) and all(nb.get(k, 0) > 0 for k in pick) and wk and not bad6, f"⑥ 가짜 나무로 막은 문 {len(pick)}개 {nb} → 뚫은 문 {sorted(wk)} (옆 문이 같이 뚫어 준 것도 있음) · 뒤에 ①②③ 다시 · 남은 문제 {bad6}")
        ok(all(all(b and all(t[0] <= 0.55 for t in b) for (_, _, b) in w["cells"]) for w in r6["why"]), "⑥ 뚫은 칸은 작은 것(반지름 ≤0.55)만 지나감")
        NUM["⑥뚫은문"] = len(wk); NUM["⑥뚫은칸"] = sum(len(w["cells"]) for w in r6["why"])

        # ⑤ 땅 48칸이 다 찬 섬
        r = await pg.evaluate(FILL48); print("⑤", r)
        ok(r["owned"] >= 48, f"⑤ 땅 48칸 다 참 {r}")
        await pg.wait_for_timeout(600)
        D5 = await bot("48채 섬")
        car = await pg.evaluate("()=>({fix:ISLE.G.userData.doorFix||[], why:ISLE.G.userData.carveWhy||[], dclr:ISLE.G.userData.dclr|0})")
        print("   뚫은 칸", json.dumps(car, ensure_ascii=False)[:2500])
        NUM["48채 섬_뚫은문"] = len(car["fix"]); NUM["48채 섬_문앞에서뺀나무"] = car["dclr"]
        await br.close()
    e = real_errs(errs)
    ok(not e, f"오류 없음 {e[:3]}")
    print("NUM", json.dumps(NUM, ensure_ascii=False))
    print("\nALL OK" if not bad else f"\nBAD {len(bad)}"); sys.exit(1 if bad else 0)

asyncio.run(main())

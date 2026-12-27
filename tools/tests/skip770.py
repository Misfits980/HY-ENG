"""(v770) 🦘 함정을 통째로 뛰어넘을 수 없음 + ✨ 반짝 찾기 — 사용자 12-27 「근데 11층 그냥점프하면되는거구나」
  ① 모든 함정: 고정 판 → 다음 고정 판 사이(기믹 판을 안 밟고)를 달려 뛰어서 닿으면 안 됨 (전: 11층 젤리 한 줄 1.21m · 21층 깜빡 벽돌 3.15m)
  ② 떨어지면 깨진 젤리가 다 돌아오고 진짜 자리가 바뀜 · 길 차례도 새 진짜로
  ③ 가짜 젤리 가장자리(몸만 걸침)에 서도 쏙 · 진짜는 어디를 밟아도 안 깨짐
  ④ 반짝일 때만 진짜가 다르고, 안 반짝일 때는 셋이 똑같음"""
import asyncio, sys, os
os.environ["HY_REAL3D"] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from tower2_754 import boot
from playwright.async_api import async_playwright
BAD = 0
def ok(c, m):
    global BAD
    print(("OK  " if c else "BAD ") + m, flush=True)
    if not c: BAD += 1
JS="""([z,k])=>{ const seed='2026-12-26', T=HOUSE.TW, dt=1/90; TW2.force={z,k}; T.bot=true; T.seed=seed; T.t2wind='calm'; HOUSE.twBuild('t2c'); const Q=T.t2, L=Q.lanes.filter(l=>l.z===z)[0]; TW2.force=null;
  const G=s=>!!(s.cy||s.mv2||s.spk||s.t2inv||s.pop||s.fake||s.crumble||s.kind==='conv'||s.kind==='ice'||s.kind==='crumble');
  const R=Q.route.filter(r=>r.s&&r.s.min&&r.f>=L.f0&&r.f<=L.f1); const out=[];
  for(let i=0;i<R.length;i++){ if(G(R[i].s)) continue; let j=i+1; while(j<R.length && G(R[j].s)) j++; if(j===i+1||j>=R.length) continue; const a=R[i].s,b=R[j].s; if(R[i].f!==R[j].f && a.fl!==b.fl) continue;
    const gx=Math.max(b.min.x-a.max.x,a.min.x-b.max.x,0), gz=Math.max(b.min.z-a.max.z,a.min.z-b.max.z,0), gap=Math.hypot(gx,gz), rise=b.max.y-a.max.y; let hit=0,n=0;
    if(gap<4.2){ for(let q=0;q<6;q++){ n++; const F=TW2.FR(a.fl!=null?a.fl:R[i].f); TW2.reset(); T.cp=R[i].f; T.best=Math.max(T.best||0,T.cp); T.clk=q*0.9; T.fin=false; T.on=true;
        const ac=[(a.min.x+a.max.x)/2,(a.min.z+a.max.z)/2], bc=[(b.min.x+b.max.x)/2,(b.min.z+b.max.z)/2]; let dx=gx>0?Math.sign(bc[0]-ac[0]):0, dz=gz>0?Math.sign(bc[1]-ac[1]):0; if(dx&&dz) continue;
        const lat=dx?Math.max(b.min.z+.25,Math.min(b.max.z-.25,ac[1])):Math.max(b.min.x+.25,Math.min(b.max.x-.25,ac[0]));
        T.p.set(dx?ac[0]:lat, a.max.y+.02, dx?lat:ac[1]); T.v.set(dx*4.4,0,dz*4.4); T.onG=true; let ok=0; const ed=dx?(dx>0?a.max.x:a.min.x):(dz>0?a.max.z:a.min.z);
        for(let t=0;t<220;t++){ const pos=dx?T.p.x*dx:T.p.z*dz, e=ed*(dx||dz); T.inp.x=0; T.inp.y=0; T.v.x=dx*4.4; T.v.z=dz*4.4; if(T.onG && pos>e+.14 ){ T.v.y=9.3; T.onG=false; } HOUSE.twStep(dt); T.v.x=dx*4.4; T.v.z=dz*4.4;
          if(T.p.y<Math.min(a.max.y,b.max.y)-1) break; if(T.p.x>b.min.x-.24&&T.p.x<b.max.x+.24&&T.p.z>b.min.z-.24&&T.p.z<b.max.z+.24&&T.onG&&Math.abs(T.p.y-b.max.y)<.06){ ok=1; break; } } hit+=ok; } }
    out.push([R[i].f+1, +gap.toFixed(2), +rise.toFixed(2), j-i-1, hit+'/'+n]); }
  return out; }"""
JEL = """()=>{ const T=HOUSE.TW, dt=1/90; TW2.force={z:1,k:'tiptoe'}; T.bot=true; T.seed='2026-12-26'; HOUSE.twBuild('t2c'); TW2.reset(); TW2.force=null; T.on=true; T.fin=false; const Q=T.t2, L=Q.lanes.filter(l=>l.z===1)[0], o={rows:[]};
  for(let f=L.f0;f<=L.f1;f++) o.rows.push(Q.jel.filter(J=>J.f===f).length); const J=Q.jel[0], put=(v,w)=>{ const a=J.F.P(v,w); T.cp=J.f; T.p.set(a[0],J.y+.001,a[1]); T.v.set(0,0,0); T.onG=true; T.inp.x=T.inp.y=0; HOUSE.twStep(dt); HOUSE.twStep(dt); };
  const w=k=>(k-1)*.92, bad=[0,1,2].filter(k=>k!==J.ok), ok0=J.ok; const st=()=>J.c.map(s=>s.on?1:0).join('');
  put((J.v0+J.v1)/2,w(ok0)); o.realMid=st(); put(J.v0-.15,w(ok0)); o.realEdge=st(); put(J.v0-.15,w(bad[0])); o.fakeEdge=[st(),bad[0]]; put((J.v0+J.v1)/2,w(bad[1])); o.fakeMid=[st(),bad[1]];
  TW2.padSpawn(L.f0,true); o.back=st(); o.moved=[ok0,J.ok]; o.flags=J.c.map(s=>s.fake?1:0); o.route=Q.route.filter(n=>n.s===J.c[J.ok]).length+'/'+Q.route.filter(n=>J.c.indexOf(n.s)>=0).length; o.vis=J.c.map(s=>s.mesh.visible?1:0);
  const E=[]; for(let i=0;i<260;i++){ HOUSE.twStep(1/90); E.push(J.c.map(s=>+(s.spk.k||0).toFixed(2))); } o.glowReal=Math.max(...E.map(e=>e[J.ok])); o.glowFake=Math.max(...E.map(e=>Math.max(...e.filter((x,k)=>k!==J.ok)))); o.dark=E.filter(e=>e[J.ok]<.03).length/E.length; return o; }"""
async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"], proxy={"server": "http://127.0.0.1:9", "bypass": "127.0.0.1,localhost"})
        ctx, pg, errs = await boot(br, 390, 844)
        await pg.evaluate("()=>{ HOUSE.setWx(false); HOUSE.TW.seed='2026-12-26'; HOUSE.TW.t2wind='calm'; HOUSE.twEnterGo('t2c'); }")
        await pg.wait_for_function("()=>HOUSE.place()==='tower' && HOUSE.TW.on && !!HOUSE.TW.t2", timeout=60000); await pg.wait_for_timeout(400)
        for z, ks in enumerate((["gaps", "mover", "bounce", "steps", "fade"], ["crumble", "conveyor", "tiptoe"], ["ice", "brick"], ["ghost", "mix", "fade"])):
            for k in ks:
                r = await pg.evaluate(JS, [z, k]); near = [a for a in r if a[1] < 3.6 and a[2] < 1.3] if k != "conveyor" else []
                ok(bool(r) and not near and not [a for a in r if not a[4].startswith("0/")], f"① {z+1}구역 {k} 못 뛰어넘음 (가장 좁은 곳 {min([a[1] for a in r] or [0])}m · 점프 3.6m) {near[:2]}")
        o = await pg.evaluate(JEL)
        ok(o["rows"] == [1, 2, 3], f"② 11층 한 줄 · 12층 두 줄 · 13층 세 줄 {o['rows']}")
        ok(o["realMid"] == "111" and o["realEdge"] == "111", f"③ 진짜는 안 깨짐 {o['realMid']} {o['realEdge']}")
        ok(o["fakeEdge"][0][o["fakeEdge"][1]] == "0" and o["fakeMid"][0][o["fakeMid"][1]] == "0", f"③ 가짜는 가장자리도 쏙 {o['fakeEdge']} {o['fakeMid']}")
        ok(o["back"] == "111" and o["vis"] == [1, 1, 1] and o["moved"][0] != o["moved"][1] and o["flags"].count(0) == 1 and o["flags"][o["moved"][1]] == 0, f"② 다시 서면 다 돌아오고 진짜 자리 바뀜 {o['moved']} {o['flags']}")
        ok(o["route"] == "1/1", f"② 길 차례 = 새 진짜 {o['route']}"); ok(o["glowReal"] > .9 and o["glowFake"] == 0 and o["dark"] > .5, f"④ 진짜만 반짝 {o['glowReal']} · 가짜 {o['glowFake']} · 안 반짝일 때 {o['dark']:.2f}")
        e2 = [e for e in errs if "ERR_" not in str(e) and "Failed to load" not in str(e)]; ok(not e2, f"오류 없음 {e2[:2]}"); await br.close()
    print("BAD:", BAD); sys.exit(1 if BAD else 0)
asyncio.run(main())

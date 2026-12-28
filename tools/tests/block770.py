"""(v770) 🙈 앞길을 가리는 윗층 물건이 없는지 — 사용자 12-27 「확실하게 아이들이 시야를 방해하는 요소 … 그런건없어?」
  도전 탑 80층 × 자리 넷(첫머리 서기 · 첫머리 · 가운데 · 뒤에서 뛴 꼭대기): 카메라 → 화면 가운데 15점(길이 있는 쪽)을 윗층 물건(안 비치는 것)이 3점 넘게 덮으면 안 됨
  (전: 20층 · 30층 첫머리는 서 있기만 해도 25점 중 10~15점 — 윗층 쉼터 테두리)"""
import asyncio, sys, os
os.environ["HY_REAL3D"] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from tower2_754 import boot
from playwright.async_api import async_playwright
JS = """async([seed,force])=>{ const T=HOUSE.TW, V=window.__V; T.bot=true; T.seed=seed; T.t2wind='calm'; if(force) TW2.force=force; HOUSE.twBuild('t2c'); TW2.force=null; TW2.reset(); T.on=true; T.fin=false; const out=[], rc=new THREE.Raycaster(), cam=HOUSE.cam?HOUSE.cam():window.camera;
  for(let f=0;f<T.t2.n;f++){ T.cp=f; const F=TW2.FR(f), d=F.d; TW2.padSpawn(f,true); for(const [vq,h] of [[2.2,0],[2.2,1.6],[F.L*.5,1.6],[F.L*.75,1.6]]){ const q=F.P(vq,0), y=T.t2.flY[f]; T.p.set(q[0],y+h,q[1]); T.v.set(0,0,0); hero.g.position.copy(T.p); T.camY=y+h*0.75; const yaw=Math.atan2(-d[0],-d[1]); T.yaw=yaw; T.snap=0; for(let i=0;i<8;i++){ V.t+=1000/30; T.camY=y+h*0.75; T.p.set(q[0],y+h,q[1]); const cb=V.cb; V.cb=null; if(cb) cb(V.t); await 0; }
      camera.updateMatrixWorld(); let n=0, up=0, who={}; const L=[]; T.t2.flG.forEach((G,g)=>{ if(G.visible) G.traverse(o=>{ if(o.isMesh && o.visible) L.push(o); }); }); const dist=camera.position.distanceTo(T.p);
      for(const sx of [-.6,-.3,0,.3,.6]) for(const sy of [-.5,-.2,.1,.4,.7]){ rc.setFromCamera({x:sx,y:sy},camera); rc.near=.05; rc.far=dist-1.2; const hs=rc.intersectObjects(L,false).filter(h=>{ const m=Array.isArray(h.object.material)?h.object.material[0]:h.object.material; return m && (!m.transparent || m.opacity>.4) && !(h.object.userData.fl===f && h.object.position.y<T.p.y); }); if(hs.length){ n++; const g0=(()=>{ let q=hs[0].object; while(q && q.userData.flG==null) q=q.parent; return q?q.userData.flG:-1; })(); if(g0>f && Math.abs(sx)<.5) up++; const o=hs[0].object, k=(o.userData.fl==null?(o.parent&&o.parent.userData.flG):o.userData.fl); who['f'+k+(o.userData.core?'core':'')+' d'+hs[0].distance.toFixed(1)]=1; } }
      if(up>=3) out.push([f+1,vq.toFixed(1),h,n,Object.keys(who).slice(0,3).join(' | '),up]); } }
  return out; }"""
async def main():
    bad = 0
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"], proxy={"server": "http://127.0.0.1:9", "bypass": "127.0.0.1,localhost"})
        for vw, vh in ((390, 844), (820, 1180)):
            c, pg, e = await boot(br, vw, vh); E = pg.evaluate
            await E("()=>{ localStorage.setItem('hyeng_proto_tw2', JSON.stringify({rules:1,w:{},dex:{},ti:{},hj:9,ly:773})); HOUSE.setWx(false); HOUSE.TW.seed='2026-12-28'; HOUSE.TW.t2wind='calm'; HOUSE.twEnterGo('t2c'); }")
            await pg.wait_for_function("()=>HOUSE.place()==='tower' && HOUSE.TW.on && !!HOUSE.TW.t2", timeout=60000); await pg.wait_for_timeout(700)
            await E("()=>{ const V=window.__V={t:performance.now(),cb:null}; performance.now=()=>V.t; window.requestAnimationFrame=cb=>{ V.cb=cb; return 1; }; }"); await pg.wait_for_timeout(300)
            for sd in (("2026-12-28", "2027-01-04") if vw == 390 else ("2026-12-28",)):
                r = await E(JS, [sd, None]); up = [x for x in r if x[0] and x[5]]; ok = not up; bad += 0 if ok else 1
                print(("OK  " if ok else "BAD ") + f"{vw}×{vh} {sd} 주 — 윗층이 앞을 가리는 곳 {len(up)} {up[:4]}", flush=True)
            e2 = [x for x in e if "ERR_" not in str(x) and "Failed to load" not in str(x)]; bad += 1 if e2 else 0; print(("BAD " if e2 else "OK  ") + f"오류 {e2[:2]}"); await c.close()
        await br.close()
    print("BAD:", bad); sys.exit(1 if bad else 0)
asyncio.run(main())

import asyncio, sys, os, json
os.environ["HY_REAL3D"]="1"
sys.path.insert(0, "/home/claude/hy-eng/tools/tests")
from harness import *
from arena599 import boot
from playwright.async_api import async_playwright
SC=os.path.dirname(os.path.abspath(__file__))+"/"
GO = """()=>{ const R=MG.run; R.setMap('pool'); R.beginSolo(); for(let i=0;i<200 && R.phase!=='play';i++) MG.step(.05,false); for(let i=0;i<80 && R.time.cd>0;i++) MG.step(.05,false);
  const me=R.me; me.p.set(4,0,19); me.yaw=.12; me.pitch=-.03; R.ACT.forEach((a,i)=>{ if(a.bot){ a.brain.think=1e9; a.prot=0; if(i!==1){ a.alive=false; a.G.visible=false; a.resp=1e9; } } });
  const b=R.ACT[1]; b.alive=true; b.G.visible=true; b.v.set(0,0,0); b.soak=0; b.rb=true; R.D.dm=0;
  const e=new THREE.Vector3(me.p.x, me.p.y+1.48, me.p.z); let best=null;
  for(let d=7; d<=13 && !best; d+=.5) for(const off of [0,.6,-.6,1.2,-1.2,2,-2]){ const x=me.p.x-Math.sin(me.yaw)*d+Math.cos(me.yaw)*off, z=me.p.z-Math.cos(me.yaw)*d-Math.sin(me.yaw)*off; const c=new THREE.Vector3(x, R.groundY(x,z)+1.0, z); if(R.sees(e,c) && R.sees(e,new THREE.Vector3(x, R.groundY(x,z)+.3, z))){ best=[x,z]; break; } }
  if(best){ b.p.set(best[0], R.groundY(best[0],best[1]), best[1]); b.yaw=me.yaw+Math.PI; }
  return [R.phase, best]; }"""
async def main():
    tag=sys.argv[1] if len(sys.argv)>1 else "phone"
    W,H={"phone":(844,390),"pad":(1180,820)}[tag]
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        ctx, P, errs = await boot(br, W, H); E=P.evaluate
        P.on("console", lambda m: print("CON", m.text) if m.type in ("error","warning") and "FPM" in m.text else None)
        await E("()=>MG.enter('arena',{})"); await P.wait_for_timeout(2500)
        print(await E(GO)); await E("()=>{ MG.I.touch=true; MG.I.lock=false; MG.I.mouse=false; for(let i=0;i<10;i++) MG.step(.05,true); }")
        await P.add_script_tag(path=SC+"fp_inject.js")
        PO=json.loads(sys.argv[2]) if len(sys.argv)>2 else {}
        if PO.get("wi") is not None: await E("(w)=>{ const R=MG.run; R.me.wi=w; R.vmSet(w); }", PO["wi"])
        r = await E("(po)=>{ const g=FPM.buildArms(); FPM.tankWater(); FPM.pose(0, po); if(po.s) FPM.VMG.scale.setScalar(po.s); if(po.nohud) document.getElementById('mgUI').style.visibility='hidden'; for(let i=0;i<3;i++) MG.step(.016,true); return {L:g.L, H:g.H, gb:g.gb.toArray().map(v=>+v.toFixed(3)), gt:g.gt.toArray().map(v=>+v.toFixed(3)), rx:+g.gb.rx.toFixed(3), rz:+g.gb.rz.toFixed(3), fore:g.fore.toArray().map(v=>+v.toFixed(3)), bb:[g.bb.min.toArray().map(v=>+v.toFixed(3)), g.bb.max.toArray().map(v=>+v.toFixed(3))]}; }", PO)
        print(r)
        await P.wait_for_timeout(300); await P.screenshot(path=SC+f"arms_{tag}{PO.get('wi','')}.png")
        print(real_errs(errs)[:3]); await br.close()
asyncio.run(main())

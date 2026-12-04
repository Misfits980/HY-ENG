import asyncio, sys, os, json
os.environ["HY_REAL3D"]="1"
sys.path.insert(0, "/home/claude/hy-eng/tools/tests")
from harness import *
from arena599 import boot
from playwright.async_api import async_playwright
SC=os.path.dirname(os.path.abspath(__file__))+"/"
GO = """(o)=>{ const R=MG.run; R.setMap('pool'); R.beginSolo(); for(let i=0;i<200 && R.phase!=='play';i++) MG.step(.05,false); for(let i=0;i<80 && R.time.cd>0;i++) MG.step(.05,false);
  const me=R.me; me.p.set(o.mx,0,o.mz); me.yaw=o.yaw; me.pitch=-.03; R.ACT.forEach((a,i)=>{ if(a.bot){ a.brain.think=1e9; a.prot=0; if(i!==1){ a.alive=false; a.G.visible=false; a.resp=1e9; } } });
  const b=R.ACT[1]; b.alive=true; b.G.visible=true; b.v.set(0,0,0); b.soak=o.bs||0; b.rb=true; R.D.dm=0; b.p.set(o.bx, R.groundY(o.bx,o.bz), o.bz);
  const dx=b.p.x-me.p.x, dz=b.p.z-me.p.z; me.yaw=Math.atan2(-dx,-dz)+(o.off||0); me.pitch=Math.atan2((b.p.y+1.05)-(me.p.y+1.48), Math.hypot(dx,dz))+(o.poff||0); b.yaw=Math.atan2(dx,dz);
  for(let i=0;i<6;i++) MG.step(.05,false); b.p.set(o.bx, R.groundY(o.bx,o.bz), o.bz); b.alive=true; b.G.visible=true; b.G.position.copy(b.p); b.G.rotation.y=b.yaw; return [R.phase, b.G.position.toArray().map(v=>+v.toFixed(1)), b.p.toArray().map(v=>+v.toFixed(1)), R.sees(new THREE.Vector3(me.p.x,1.48,me.p.z), new THREE.Vector3(b.p.x,b.p.y+1,b.p.z))]; }"""
async def main():
    tag=sys.argv[1]; W,H={"phone":(844,390),"pad":(1180,820)}[tag]
    POSE=json.loads(sys.argv[2]); POS=json.loads(sys.argv[3]); only=sys.argv[4].split(",") if len(sys.argv)>4 else ["A","B","C"]
    icons=json.load(open(SC+"icons.json"))
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        ctx, P, errs = await boot(br, W, H); E=P.evaluate
        await E("()=>MG.enter('arena',{})"); await P.wait_for_timeout(2500)
        print("GO", await E(GO, POS)); await E("()=>{ MG.I.touch=true; MG.I.lock=false; MG.I.mouse=false; }")
        await P.add_script_tag(path=SC+"fp_inject.js"); await P.add_script_tag(path=SC+"hud_inject.js")
        await E("(ic)=>{ window.__IC=ic; }", icons)
        board=[{"nm":"루아","wi":2,"me":1},{"nm":"Tom","wi":1},{"nm":"Lily","wi":1}]
        WPJ="MG.run.WP.map(w=>({k:w.k, nm:w.nm}))"
        async def setw(w):
            await E("([w,po])=>{ const R=MG.run; R.me.wi=w; R.vmSet(w); FPM.buildArms(); FPM.tankWater(); FPM.pose(0, po); }", [w, POSE])
        async def hud(st):
            st=dict(st); return await E("(st)=>{ st.icons=window.__IC; st.WP="+WPJ+"; return MKHUD(st); }", st)
        if "Z" in only:
            await setw(0)
            await E("()=>{ for(let i=0;i<4;i++) MG.step(.016,true); }")
            await hud({"time":"5:00","wi":0,"board":[{"nm":"루아","wi":0,"me":1},{"nm":"Tom","wi":0},{"nm":"Lily","wi":0}],"soak":0,"cd":1,"count":3})
            await P.wait_for_timeout(250); await P.screenshot(path=SC+f"S_{tag}_Z.png")
        if "A" in only:
            await setw(2)
            await E("()=>{ for(let i=0;i<4;i++) MG.step(.016,true); }")
            await hud({"time":"4:12","wi":2,"board":board,"soak":20,"tips":True,"cd":1})
            await P.wait_for_timeout(250); await P.screenshot(path=SC+f"S_{tag}_A.png")
        if "B" in only:
            await setw(2)
            await E("()=>{ const R=MG.run, b=R.ACT[1]; b.prot=99; b.rb=false; b.soak=0; }")   # 시안: 한 방에 흠뻑 → 무기가 바뀌지 않게
            await E("()=>{ const R=MG.run, I=MG.I; R.me.cd=0; I.fire=1; MG.step(.016,true); I.fire=0; MG.step(.016,true); const b=R.ACT[1]; b.brain.think=1e9; }")
            await E("(o)=>{ const R=MG.run, b=R.ACT[1]; b.prot=0; b.v.set(0,0,0); b.p.set(o.bx, R.groundY(o.bx,o.bz), o.bz); b.G.position.copy(b.p); }", POS)
            await E("(po)=>{ FPM.pose(1, po); FPM.jet(true); MG.run.vmFl.visible=false; MG.run.VM.updateMatrixWorld(true); }", POSE)
            await E("()=>{ MG.step(.001,true); }")
            await hud({"time":"4:12","wi":2,"board":board,"soak":20,"hit":True,"dmg":15,"cd":.3,"fireDn":True,"spread":3,"joy":[18,-22]})
            await P.wait_for_timeout(120); await P.screenshot(path=SC+f"S_{tag}_B.png")
        if "C" in only:
            await E("()=>FPM.jet(false)")
            await setw(3)
            await E("()=>{ const R=MG.run, b=R.ACT[1]; b.soak=100; for(let i=0;i<4;i++) MG.step(.016,true); }")
            board2=[{"nm":"루아","wi":3,"me":1},{"nm":"Lily","wi":1},{"nm":"Tom","wi":1}]
            await hud({"time":"4:05","wi":3,"board":board2,"soak":35,"cd":1,"soaked":"Tom","up":3,"feed":[{"a":"루아","k":"shot","b":"Tom","me":1},{"a":"Lily","k":"pistol","b":"Joe"}],"nextTxt":"한 명 더!"})
            await P.wait_for_timeout(250); await P.screenshot(path=SC+f"S_{tag}_C.png")
        print(real_errs(errs)[:3]); await br.close()
asyncio.run(main())

import asyncio, sys, os, json, base64, io
os.environ["HY_REAL3D"]="1"
sys.path.insert(0, "/home/claude/hy-eng/tools/tests")
from harness import *
from arena599 import boot
from playwright.async_api import async_playwright
from PIL import Image
SC=os.path.dirname(os.path.abspath(__file__))+"/"
exec(open(SC+"scenes.py").read().split("async def main")[0].split("SC=os.path")[1].split("\n",1)[1])
GUNS=[("bubble",.36,0),("duck",.36,0),("pump",.56,1),("can",.42,0),("whale",.5,1),("snow",.31,0)]
def save(u, p): Image.open(io.BytesIO(base64.b64decode(u.split(",")[1]))).save(p)
async def main():
    only=sys.argv[1].split(",") if len(sys.argv)>1 else ["V","F"]
    POSE={"s":0.74,"y":0.13,"ry":0.1,"rx":-0.05}
    icons=json.load(open(SC+"icons.json"))
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        ctx, P, errs = await boot(br, 844, 390); E=P.evaluate
        await E("()=>MG.enter('arena',{})"); await P.wait_for_timeout(2500)
        await E(GO, {"mx":0,"mz":19,"yaw":0,"bx":0.3,"bz":15.2}); await E("()=>{ MG.I.touch=true; MG.I.lock=false; MG.I.mouse=false; }")
        for f in ["fp_inject.js","hud_inject.js","guns_new.js","ng_tools.js"]: await P.add_script_tag(path=SC+f)
        if "V" in only:
            for k,_,_ in GUNS:
                L = await E("(k)=>NGT.views(k)", k)
                for i,u in enumerate(L): save(u, SC+f"ng_{k}_v{i}.png")
                save(await E("(k)=>NGT.icon(k)", k), SC+f"ngi_{k}.png")
        if "F" in only:
            for k,L,lg in GUNS:
                await E("()=>{ const R=MG.run; R.me.wi=2; R.vmSet(2); }")
                await E("([k,L,lg,po])=>{ NGT.hold(k,L,lg); FPM.pose(0,po); for(let i=0;i<3;i++) MG.step(.016,true); }", [k,L,lg,POSE])
                ic=dict(icons); ic["shot"]=await E("(k)=>NGT.icon(k)", k)
                await E("(ic)=>{ MKHUD({time:'4:12', wi:2, board:[{nm:'루아',wi:2,me:1},{nm:'Tom',wi:1},{nm:'Lily',wi:1}], soak:20, cd:1, icons:ic, WP:MG.run.WP.map(w=>({k:w.k,nm:w.nm}))}); }", ic)
                await P.wait_for_timeout(200); await P.screenshot(path=SC+f"ngf_{k}.png")
        print(real_errs(errs)[:3]); await br.close()
asyncio.run(main())

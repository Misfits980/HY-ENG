import asyncio, sys, os, json, base64
os.environ["HY_REAL3D"]="1"
sys.path.insert(0, "/home/claude/hy-eng/tools/tests")
from harness import *
from arena599 import boot
from playwright.async_api import async_playwright
SC=os.path.dirname(os.path.abspath(__file__))+"/"
exec(open(SC+"mock.py").read().split("async def main")[0].split("SC=os.path")[1].split("\n",1)[1])
async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        ctx, P, errs = await boot(br, 844, 390); E=P.evaluate
        await E("()=>MG.enter('arena',{})"); await P.wait_for_timeout(2500); await E(GO)
        await P.add_script_tag(path=SC+"fp_inject.js")
        from PIL import Image
        import io
        rows=[]
        for w in [int(x) for x in sys.argv[1].split(",")]:
            await E("(w)=>{ const R=MG.run; R.me.wi=w; R.vmSet(w); FPM.buildArms(); FPM.pose(0,{}); }", w)
            L = await E("()=>FPM.views()")
            ims=[Image.open(io.BytesIO(base64.b64decode(u.split(",")[1]))) for u in L]
            row=Image.new("RGB",(420*len(ims),320),"white")
            for i,im in enumerate(ims): row.paste(im,(i*420,0))
            rows.append(row)
        out=Image.new("RGB",(rows[0].width, 320*len(rows)),"white")
        for i,r in enumerate(rows): out.paste(r,(0,i*320))
        out.save(SC+"views.png"); print(real_errs(errs)[:2]); await br.close()
asyncio.run(main())

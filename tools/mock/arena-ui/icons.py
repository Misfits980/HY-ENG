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
        L = await E("()=>FPM.icons()")
        from PIL import Image
        import io
        C={}
        for k,u in L.items():
            im=Image.open(io.BytesIO(base64.b64decode(u.split(",")[1]))).convert("RGBA"); bb=im.getchannel("A").getbbox(); im=im.crop(bb); pad=6; o=Image.new("RGBA",(im.width+pad*2, im.height+pad*2),(0,0,0,0)); o.alpha_composite(im,(pad,pad)); o.save(SC+f"ic_{k}.png")
            b=io.BytesIO(); o.save(b,"PNG"); C[k]="data:image/png;base64,"+base64.b64encode(b.getvalue()).decode()
        json.dump(C, open(SC+"icons.json","w")); L=C
        from PIL import Image
        import io
        ims=[Image.open(io.BytesIO(base64.b64decode(u.split(",")[1]))) for u in L.values()]
        out=Image.new("RGBA",(sum(i.width for i in ims)+20*len(ims),max(i.height for i in ims)),(220,230,240,255)); x=0
        for im in ims: out.alpha_composite(im,(x,0)); x+=im.width+20
        out.save(SC+"icons.png"); print(list(L.keys()), real_errs(errs)[:2]); await br.close()
asyncio.run(main())

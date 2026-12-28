#!/usr/bin/env python3
"""(v758) tools/b2/pics.js 가 그린 SVG 300장 → assets/words/b2_<단어>.webp (높이 200) — Playwright 필요
   아이콘 재료: Microsoft Fluent Emoji (MIT) — npm i @iconify-json/fluent-emoji → HY_FLUENT=…/icons.json · 있던 단어 그림(assets/words) · 직접 그린 모양"""
import asyncio, glob, json, os, re, subprocess, sys, tempfile
from playwright.async_api import async_playwright
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__)); R=os.path.join(H,"..",".."); T=tempfile.mkdtemp(); OUT=os.path.join(R,"assets","words")
only=set(sys.argv[1:])
async def main():
    subprocess.check_call(["node", os.path.join(H,"pics.js"), T])
    W=[x[0] for l in json.load(open(os.path.join(H,"words.json"),encoding="utf8")) for x in l["w"]]; n=0; kb=0
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={"width":260,"height":260}, device_scale_factor=2)
        for w in W:
            f=re.sub(r"[^A-Za-z0-9]+","_",w); s=os.path.join(T,f+".svg"); assert os.path.exists(s), w
            if only and w not in only: continue
            await pg.set_content('<body style="margin:0;background:transparent">'+open(s,encoding="utf8").read()+"</body>"); await pg.wait_for_timeout(25)
            t=os.path.join(T,f+".png"); await (await pg.query_selector("svg")).screenshot(path=t, omit_background=True)
            im=Image.open(t).convert("RGBA"); im=im.resize((round(im.width*200/im.height),200), Image.LANCZOS); o=os.path.join(OUT,"b2_"+f.lower()+".webp"); im.save(o,"WEBP",quality=84,method=6); n+=1; kb+=os.path.getsize(o)
        await b.close()
    print(n,"장", kb//1024,"KB")
asyncio.run(main())

"""지금 UI · 첫 시안 · 새 시안 — UI 가 화면을 얼마나 덮는지 (HUD 켠 사진 − 끈 사진 = 다른 점 비율) · 가운데(가로·세로 25~75%) · 글자 수"""
import asyncio, sys, os, json
os.environ["HY_REAL3D"]="1"
sys.path.insert(0, "/home/claude/hy-eng/tools/tests")
from harness import *
from arena599 import boot
from playwright.async_api import async_playwright
from PIL import Image, ImageChops
SC=os.path.dirname(os.path.abspath(__file__))+"/"
exec(open(SC+"scenes.py").read().split("async def main")[0].split("SC=os.path")[1].split("\n",1)[1])
def cover(a, b, W, H):
    A=Image.open(a).convert("RGB"); B=Image.open(b).convert("RGB"); d=ImageChops.difference(A,B).convert("L").point(lambda v:255 if v>22 else 0)
    tot=sum(1 for v in d.getdata() if v)/ (W*H)
    c=d.crop((W//4, H//4, W*3//4, H*3//4)); cen=sum(1 for v in c.getdata() if v)/((W//2)*(H//2))
    return round(tot*100,1), round(cen*100,1)
async def main():
    tag=sys.argv[1]; W,H={"phone":(844,390),"pad":(1180,820)}[tag]
    icons=json.load(open(SC+"icons.json")); out={}
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        ctx, P, errs = await boot(br, W, H); E=P.evaluate
        await E("()=>MG.enter('arena',{})"); await P.wait_for_timeout(2500)
        await E(GO, {"mx":0,"mz":19,"yaw":0,"bx":0.3,"bz":15.2}); await E("()=>{ MG.I.touch=true; MG.I.lock=false; MG.I.mouse=false; }")
        await E("()=>{ const R=MG.run; R.me.wi=2; R.vmSet(2); }")
        await E("()=>{ const h=document.querySelector('#mgUI .aHint'); if(h){ h.style.display=''; h.innerHTML='왼쪽 = 움직이기 · 오른쪽 끌기 = 둘러보기 · 💦 누른 채 끌면 조준'; } for(let i=0;i<4;i++) MG.step(.016,true); MG.run.pause(true); }")
        await P.wait_for_timeout(300)
        await P.screenshot(path=SC+"m_old_on.png")
        txt_old = await E("()=>{ const u=document.getElementById('mgUI'); let n=0; u.querySelectorAll('*').forEach(e=>{ if(e.children.length===0 && e.offsetParent!==null && getComputedStyle(e).visibility!=='hidden' && +getComputedStyle(e).opacity>0.05) n+=(e.textContent||'').replace(/\\s/g,'').length; }); return n; }")
        await E("()=>{ [...document.getElementById('mgUI').children].forEach(c=>c.style.visibility='hidden'); }"); await P.wait_for_timeout(300)
        await P.screenshot(path=SC+"m_off.png")
        out["old"]=list(cover(SC+"m_old_on.png", SC+"m_off.png", W, H))+[txt_old]
        await E("(ic)=>{ window.__IC=ic; }", icons)
        st={"time":"4:12","wi":2,"board":[{"nm":"루아","wi":2,"me":1},{"nm":"Tom","wi":1},{"nm":"Lily","wi":1}],"soak":20,"tips":True,"cd":1}
        for k, f in [("v1","hud_v1.js"),("v2","hud_inject.js")]:
            await E("()=>{ const a=document.getElementById('mk'); if(a) a.remove(); const b=document.getElementById('mkcss'); if(b) b.remove(); }")
            await P.add_script_tag(path=SC+f)
            await E("(st)=>{ st.icons=window.__IC; st.WP=MG.run.WP.map(w=>({k:w.k, nm:w.nm})); MKHUD(st); }", st); await P.wait_for_timeout(300)
            await P.screenshot(path=SC+f"m_{k}_on.png")
            t = await E("()=>document.getElementById('mk').innerText.replace(/\\s/g,'').length")
            out[k]=list(cover(SC+f"m_{k}_on.png", SC+"m_off.png", W, H))+[t]
        print(json.dumps(out)); json.dump(out, open(SC+f"measure_{tag}.json","w")); await br.close()
asyncio.run(main())

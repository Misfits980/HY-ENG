"""(v757) 🛋 가구·마당 물건 사진 만들기 — 가구 가게·창고에서 이모지 대신 진짜 모양을 보여 줌
   python3 tools/furn_thumb.py  → assets/town/furn.webp (한 장) · proto/town-thumb.js (어느 칸에 누가 있는지)
   새 가구를 넣으면 다시 돌리면 됨 (안 돌려도 새 가구는 이모지로 나옴)"""
import asyncio, sys, os, base64, io, json
os.environ["HY_REAL3D"]="1"
ROOT=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),"..")); sys.path.insert(0,ROOT+"/tools/tests")
from harness import *
from fakefb import fake
from playwright.async_api import async_playwright
from PIL import Image
S=112; COL=14
JS="""async (S)=>{ await Promise.all(['furniture','food','town','nature','isle','city','rest','hw','commerce'].map(k=>{ try{ return Promise.race([KK.load(k), new Promise(r=>setTimeout(r,9000))]); }catch(e){ return 0; } }));
  const Z=S*2, cv=document.createElement('canvas'), R=new THREE.WebGLRenderer({antialias:true, alpha:true, preserveDrawingBuffer:true}); R.setSize(Z,Z,false); R.outputEncoding=THREE.sRGBEncoding; const out=[];
  const SC=new THREE.Scene(), h=new THREE.HemisphereLight(0xfff4e0,0x8a7aa0,.74), s=new THREE.DirectionalLight(0xffe8c8,.95); s.position.set(3.2,6,4.2); SC.add(h,s); const cam=new THREE.OrthographicCamera(-1,1,1,-1,.1,60);
  const one=async(k,id,it)=>{ let o; try{ o=it.build(0); yLin(o); }catch(e){ return; } const g=new THREE.Group(); g.add(o); SC.add(g); for(let i=0;i<30;i++){ const b=new THREE.Box3().setFromObject(o); if(!b.isEmpty()) break; await new Promise(r=>setTimeout(r,80)); } try{ TOON.scan(g); }catch(e){}
    g.updateMatrixWorld(true); const b=new THREE.Box3(); o.traverse(m=>{ if(m.isMesh && m.visible && !(m.material && m.material.blending===THREE.AdditiveBlending)) b.expandByObject(m.children.length?m:m); }); if(b.isEmpty()){ SC.remove(g); return; } const c=b.getCenter(new THREE.Vector3());
    const dir=it.pet ? new THREE.Vector3(.55,.28,1) : it.wall ? new THREE.Vector3(.42,.22,1) : new THREE.Vector3(.72,.66,1); dir.normalize(); cam.position.copy(c).addScaledVector(dir,20); cam.up.set(0,1,0); cam.lookAt(c); cam.updateMatrixWorld(true); const inv=cam.matrixWorldInverse.copy(cam.matrixWorld).invert(); let mx=.01; for(let i=0;i<8;i++){ const v=new THREE.Vector3(i&1?b.max.x:b.min.x,i&2?b.max.y:b.min.y,i&4?b.max.z:b.min.z).applyMatrix4(inv); mx=Math.max(mx,Math.abs(v.x),Math.abs(v.y)); }
    mx*=1.04; cam.left=-mx; cam.right=mx; cam.top=mx; cam.bottom=-mx; cam.updateProjectionMatrix(); try{ TOON.near(0); }catch(e){} R.setClearColor(0,0); R.render(SC,cam); out.push([k,id,R.domElement.toDataURL('image/png')]); SC.remove(g); };
  for(const id of Object.keys(ITEMS)) if(!ITEMS[id].special || PRICE[id]) await one('f',id,ITEMS[id]); for(const id of Object.keys(OUT)) await one('y',id,OUT[id]); for(const p of TFAC.PETS) await one('p',p.k,{build:()=>TFAC.petMesh(p.k), pet:1}); return out; }"""
async def main():
    async with async_playwright() as p:
        br=await p.chromium.launch(args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"]); ctx=await br.new_context(viewport={"width":820,"height":1180}); pg=await ctx.new_page()
        await pg.route("**/*",fake); await pg.goto(ORIGIN+"proto/house.html?isle=1&season=spring&xmas=0&perf=0"); await pg.wait_for_timeout(3500)
        L=await pg.evaluate(JS,S); await br.close()
    n=len(L); H=(n+COL-1)//COL; im=Image.new("RGBA",(COL*S,H*S),(0,0,0,0)); K={"f":{},"y":{},"p":{}}; bad=[]
    for i,(k,id,u) in enumerate(L):
        t=Image.open(io.BytesIO(base64.b64decode(u.split(",")[1]))).convert("RGBA"); bb=t.getbbox()
        if not bb or (bb[2]-bb[0])*(bb[3]-bb[1])<400: bad.append(id); continue
        t=t.crop(bb); m=S-6; r=min(m/t.width,m/t.height); t=t.resize((max(1,int(t.width*r)),max(1,int(t.height*r))),Image.LANCZOS); im.paste(t,((i%COL)*S+(S-t.width)//2,(i//COL)*S+(S-t.height)//2)); K[k][id]=i
    im.save(ROOT+"/assets/town/furn.webp",quality=84,method=6)
    js="/* (v757) 자동으로 만든 파일 — python3 tools/furn_thumb.py · 가구(f)·마당(y) 물건이 assets/town/furn.webp 몇 번째 칸인지 */\nwindow.FTH="+json.dumps({"c":COL,"r":H,"f":K["f"],"y":K["y"],"p":K["p"]},separators=(",",":"))+";\n"
    js+="""/* 사진이 있으면 사진, 없으면 이모지 */
function fPic(id, emoji, k){ const F=window.FTH, i=F && F[k||"f"] ? F[k||"f"][id] : null; if(i==null || /[?&]fpic=0/.test(location.search)) return '<i>'+emoji+'</i>'; const x=i%F.c, y=Math.floor(i/F.c); return '<i class="fPic" aria-hidden="true" style="background-size:'+(F.c*100)+'% '+(F.r*100)+'%;background-position:'+(x/(F.c-1)*100).toFixed(3)+'% '+(y/(F.r-1)*100).toFixed(3)+'%"></i>'; }
"""
    open(ROOT+"/proto/town-thumb.js","w").write(js); print(n, "칸", im.size, os.path.getsize(ROOT+"/assets/town/furn.webp")//1024, "KB · 빈 것", bad)
asyncio.run(main())

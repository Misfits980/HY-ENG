# (v757) 캐릭터 2차 다듬기 — 사용자: 「캐릭터 좀더 다듬어줘 이번에 나쁘지않네」
# 고르는 것 전부 만들어짐 · 머리카락이 모자 밖으로 안 뚫고 나옴 · 눈 볼 입이 얼굴 곡면에 붙음 · 깜빡임 · 무게 · 예전 모습 끄기
import asyncio, os
os.environ["HY_REAL3D"]="1"
from harness import *
from fakefb import fake
from playwright.async_api import async_playwright
SETUP="""()=>{ localStorage.setItem('hyeng_proto_code', JSON.stringify('QAWN1')); localStorage.setItem('hyeng_nick','포포'); localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99})); localStorage.setItem('hyeng_isle_v5','1'); }"""
ALL="""()=>{ const HR=['short','long','spiky','pigtails','bun'], HT=['none','straw','cap','beanie','crown','santa'], ST=['tee','hoodie','overalls','dress'], AC=['none','glasses','ribbon','flower','backpack'], EX=['smile','grin','wink','wow','cat','cool'];
  const need=['g','body','head','armL','armR','legL','legR','eyes','setExpr','rod','tip']; let n=0, bad=[], nan=0;
  const one=(c,lo)=>{ const P=lo?buildAvatarLo(c):buildAvatar(c); n++; need.forEach(k=>{ if(!P[k]) bad.push(k+JSON.stringify(c)); }); P.g.traverse(m=>{ if(m.isMesh){ const a=m.geometry.attributes.position.array; for(let i=0;i<a.length;i+=7) if(!(Math.abs(a[i])<9)) nan++; } }); avFree(P); };
  HR.forEach(h=>HT.forEach(t=>{ one({hair:h,hat:t}); one({hair:h,hat:t},1); })); ST.forEach(s=>AC.forEach(a=>HR.forEach(h=>one({style:s,acc:a,hair:h,hat:'none'})))); const P=buildAvatar({}); EX.forEach(e=>{ P.setExpr(e); if(!P.eyes.children.length||!P.mouthG.children.length) bad.push('expr '+e); }); return {n,bad,nan}; }"""
# 모자(테 위) 밖으로 나온 머리카락 꼭짓점 — 머리카락 도형만 따로 만들어 잼
HAT="""()=>{ const out={}; const cl={straw:strawClip,cap:hatClip('cap'),beanie:hatClip('beanie'),santa:hatClip('santa')};
  const top={straw:v=>0.9553*(v.y-0.215)-0.2955*(v.z+0.05), cap:v=>{ const y=v.y-0.07-0.12*v.z; return y<0.05?-1:Math.hypot(v.x/0.4,(v.z+0.015)/0.3726,Math.max(0,y)/0.317)-1; }, beanie:v=>{ const y=v.y-0.13-0.27*v.z; return y<0.05?-1:Math.hypot(v.x/0.4025,(v.z+0.012)/0.378,Math.max(0,y)/0.3)-1; }, santa:v=>{ const y=v.y-0.14-0.22*v.z; return y<0.05?-1:Math.hypot(v.x/0.383,(v.z+0.012)/0.356,Math.max(0,y)/0.6)-1; }};
  for(const h in cl){ let mx=-9; [HATB.no,HATB.long,HSIDE.no,HSIDE.long,HBACK.short,HBACK.long,HBACK.bun].forEach((f,i)=>{ const p=hairG('t757'+h+i,f,cl[h]).attributes.position; for(let k=0;k<p.count;k++){ const v={x:p.getX(k),y:p.getY(k),z:p.getZ(k)}; mx=Math.max(mx, top[h](v)); } }); out[h]=+mx.toFixed(3); } return out; }"""
FACE="""()=>{ const P=buildAvatar({hat:'none'}); const g=head2Geo(), H=new THREE.Mesh(g,new THREE.MeshBasicMaterial({side:THREE.DoubleSide})); H.updateMatrixWorld(true); const rc=new THREE.Raycaster(), o=new THREE.Vector3(), d=new THREE.Vector3(0,0,-1); let lo=9, hi=-9, n=0;
  [P.eyes,P.mouthG,P.brows].forEach(G=>G.children.forEach(m=>{ const a=m.geometry.attributes.position; for(let i=0;i<a.count;i+=3){ o.set(a.getX(i),a.getY(i),1); rc.set(o,d); const q=rc.intersectObject(H)[0]; if(!q) { hi=9; continue; } const e=a.getZ(i)-q.point.z; lo=Math.min(lo,e); hi=Math.max(hi,e); n++; } }));
  P.eyes.updateMatrix(); const hiM=P.eyes.children.find(m=>m.material===EXM.hi), v0=hiM&&hiM.visible; P.eyes.scale.y=.12; P.eyes.updateMatrix(); const v1=hiM&&hiM.visible, y1=P.eyes.position.y; P.eyes.scale.y=1; P.eyes.updateMatrix(); return {lo:+lo.toFixed(4),hi:+hi.toFixed(4),n,v0,v1,y1:+y1.toFixed(3),y0:Math.abs(P.eyes.position.y)}; }"""
WT="""()=>{ const f=(c,lo)=>{ const P=lo?buildAvatarLo(c):buildAvatar(c); let t=0,n=0; P.g.traverse(m=>{ if(m.isMesh){ n++; t+=(m.geometry.index?m.geometry.index.count:m.geometry.attributes.position.count)/3; } }); return [n,Math.round(t)]; }; return [f({}),f({hair:'long',style:'dress',hat:'none'}),f({hair:'pigtails',style:'overalls',hat:'none',acc:'flower'}),f({},1)]; }"""
async def main():
    ok=True; ck=Ck()
    async with async_playwright() as p:
        br=await p.chromium.launch(args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        async def page(q=""):
            ctx=await br.new_context(viewport={"width":820,"height":1180},has_touch=True); pg=await ctx.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
            await pg.route("**/*",fake); await pg.goto(ORIGIN+"proto/house.html?isle=1&perf=0"+q); await pg.wait_for_timeout(400); await pg.evaluate(SETUP); await pg.reload(); await pg.wait_for_timeout(2400); return ctx,pg,errs
        ctx,pg,errs=await page()
        a=await pg.evaluate(ALL); ck("고르는 것 전부 만들어짐 %d벌"%a["n"], a["n"]>=160 and not a["bad"] and not a["nan"], a if a["bad"] else "")
        h=await pg.evaluate(HAT); ck("머리카락이 모자 위로 안 나옴 %s"%h, all(v<=0.03 for v in h.values()))
        f=await pg.evaluate(FACE); ck("눈·입·눈썹이 얼굴에 붙음 %s"%f, f["n"]>60 and f["lo"]>-0.002 and f["hi"]<0.014); ck("깜빡임 = 반짝임 숨김 · 눈 자리에서 감김", f["v0"] is True and f["v1"] is False and -0.07<f["y1"]<-0.03 and f["y0"]<0.001)
        w=await pg.evaluate(WT); ck("무게 %s"%w, all(x[0]<=32 for x in w) and w[0][1]<34000 and w[2][1]<40000 and w[3][1]<16000)
        ck("오류 0", not errs, errs[:2]); await ctx.close()
        ctx,pg,errs=await page("&av2=0"); a=await pg.evaluate(ALL); ck("?av2=0 예전 모습도 됨", not a["bad"] and not errs, errs[:2]); await ctx.close()
        await br.close()
    ck.end("char757")
class Ck:
    def __init__(s): s.n=s.f=0
    def __call__(s,t,c,x=""): s.n+=1; s.f+=(not c); print(("✅ " if c else "❌ ")+t+((" · "+str(x)) if (x and not c) else ""), flush=True)
    def end(s,k):
        print(f"{'✅' if not s.f else '❌'} {k} {s.n-s.f}/{s.n}"); import sys; sys.exit(1 if s.f else 0)
asyncio.run(main())

"""(v757) 🏘 마이타운 A–Z — 건물 한 그림체 · 캐릭터 · 집 안 · 창 · 가구 사진
   ① 가게 9 · 시설 5 · 오락실 7 = 같은 부품으로 지음(간판 · 꼭짓점 색 한 덩어리) · 문 앞까지 걸어감
   ② 가구·마당 물건 모두 사진 있음(새 가구를 넣고 tools/furn_thumb.py 를 안 돌리면 여기서 알려 줌) · 가구 가게 카드에 사진이 보임
   ③ 집 안: 나무 테 · 구석 그늘 · 창밖 낮/밤 · 램프 빛은 밤에만 · 물건 자리·칸은 그대로 · 여러 번 다시 지어도 안 쌓임
   ④ 창 11개: 휴대폰·패드에서 화면 안 · ✕ 가 보이고 닫힘 · 옆으로 안 넘침
   ⑤ 캐릭터: 옷 4 × 모자 6 × 머리 5 — 손이 머리에 안 묻힘 · 발이 땅에 닿음 · 오류 0
   ⑥ 끄기 스위치(?bld=0&av2=0&in=0&ui=0&fpic=0) 로도 오류 없이 켜짐"""
import asyncio, sys, os
os.environ["HY_REAL3D"]="1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from fakefb import fake
from playwright.async_api import async_playwright
bad=[]
def ok(c,t): print(("OK  " if c else "BAD ")+t); (None if c else bad.append(t))
SETUP="""()=>{ localStorage.setItem('hyeng_proto_code', JSON.stringify('AZ757')); localStorage.setItem('hyeng_nick','포포'); localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99})); localStorage.setItem('hyeng_isle_v5','1'); localStorage.setItem('hyeng_proto_snow',JSON.stringify('w2026')); }"""
ROOM="""()=>loadRoomData({rn:8,f:0,w:0,p:[['bed',0,0,0],['desk',3,0,0],['lamp',7,0,0],['rug',3,3,0],['sofa',2,6,2],['plant',0,3,0]], wl:[['window',0,2,0],['window',3,3,1],['mirror',3,1,0]]})"""
async def boot(br, vp, q="", mobile=False):
    ctx=await br.new_context(viewport=vp, has_touch=True, is_mobile=mobile); pg=await ctx.new_page(); errs=[]
    pg.on("pageerror", lambda e: errs.append(str(e)[:200])); pg.on("console", lambda m: errs.append(m.text[:200]) if m.type=="warning" and ("bld" in m.text or "INN" in m.text or "dressCity" in m.text) else None)
    await pg.route("**/*",fake); await pg.goto(ORIGIN+"proto/house.html?isle=1&v5=1&season=winter"+q); await pg.wait_for_timeout(400); await pg.evaluate(SETUP); await pg.reload(); await pg.wait_for_timeout(2600); return ctx,pg,errs
async def isle(pg):
    await pg.evaluate("()=>HOUSE.exitRoom()")
    for _ in range(200):
        if await pg.evaluate("()=>HOUSE.place()==='isle' && !HOUSE.trip().busy"): break
        await pg.wait_for_timeout(250)
    await pg.wait_for_timeout(1500)
async def main():
    async with async_playwright() as p:
        br=await p.chromium.launch(args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        ctx,pg,errs=await boot(br,{"width":820,"height":1180}); E=pg.evaluate
        # ③ 집 안
        await E("()=>{ window.tod=()=>'d'; envApply(true); }"); await E(ROOM); await pg.wait_for_timeout(300)
        q="""()=>{ let v=0,bm=0,bv=0,lg=0,lv=0,sh=0; const map=new Set(); wplaced.forEach(p=>p.obj.traverse(m=>{ if(m.userData.view){ v++; map.add(m.material.map.uuid); } if(m.userData.beam){ bm++; if(m.visible) bv++; } })); placed.forEach(p=>p.obj.traverse(m=>{ if(m.userData.lampG){ lg++; if(m.visible) lv++; } if(m.userData.sh) sh++; })); return {v,bm,bv,lg,lv,sh,map:[...map][0], tex:!!(scene.background&&scene.background.isTexture), room:roomG.children.length, cap:walls.reduce((n,w)=>n+w.children.length,0), pos:placed.map(p=>[p.id,p.x,p.z,p.r].join()).join('|')}; }"""
        d=await E(q); await E("()=>{ window.tod=()=>'n'; envApply(true); }"); n=await E(q)
        ok(d["v"]==2 and d["bv"]==2 and d["lv"]==0 and d["sh"]==5 and d["tex"], "③ 낮: 창밖 2 · 햇살 2 · 램프 빛 꺼짐 · 발밑 그늘 5(깔개 빼고) %s" % {k:d[k] for k in ("v","bv","lv","sh")})
        ok(n["bv"]==0 and n["lv"]==2 and n["map"]!=d["map"], "③ 밤: 햇살 없음 · 램프 빛 · 창밖이 밤으로")
        await E("()=>{ const p=placed.find(p=>p.id==='lamp'); p.off=true; INN.sync(); }"); ok((await E(q))["lv"]==0, "③ 램프를 끄면 빛도 꺼짐")
        for _ in range(4): await E("()=>buildShell(8)")
        r=await E(q); ok(r["room"]==n["room"] and r["cap"]==n["cap"] and r["pos"]==d["pos"], "③ 다시 지어도 안 쌓임 · 가구 자리 그대로 %s" % [n["room"],r["room"],n["cap"],r["cap"]])
        # ② 사진
        m=await E("()=>({f:Object.keys(ITEMS).filter(id=>!ITEMS[id].special && FTH.f[id]==null).concat(Object.keys(PRICE).filter(id=>ITEMS[id] && FTH.f[id]==null)), y:Object.keys(OUT).filter(id=>FTH.y[id]==null), p:TFAC.PETS.filter(p=>FTH.p[p.k]==null).map(p=>p.k)})")
        ok(not m["f"] and not m["y"] and not m["p"], "② 가구·마당·펫 모두 사진 있음 (없으면 python3 tools/furn_thumb.py) %s" % m)
        await E("()=>{ window.tod=()=>'d'; envApply(true); openFurn('furn'); }"); await pg.wait_for_timeout(700)
        c=await E("()=>{ const L=[...document.querySelectorAll('#furnBody .fGrid .sRow')], i=L.map(r=>r.querySelector('i')); const im=getComputedStyle(i[0]).backgroundImage; const W=innerWidth; return {n:L.length, pic:i.filter(x=>x.classList.contains('fPic')).length, im, out:L.filter(r=>{ const b=r.getBoundingClientRect(); return b.right>W+1||b.left<-1; }).length, col:new Set(L.map(r=>Math.round(r.getBoundingClientRect().left))).size}; }")
        ok(c["n"]>40 and c["pic"]==c["n"] and "furn.webp" in c["im"] and c["out"]==0 and c["col"]>=4, "② 가구 가게 카드 %d개 · 사진 %d · 패드 %d줄 · 화면 안" % (c["n"],c["pic"],c["col"]))
        await pg.screenshot(path=OUT+"az757_furn.png"); await E("()=>document.getElementById('furnP').classList.remove('on')")
        # ⑤ 캐릭터
        r=await E("""()=>{ const out={n:0,bad:[],foot:[]}, B=o=>new THREE.Box3().setFromObject(o); ['tee','hoodie','overalls','dress'].forEach(style=>AV_OPT.hat.forEach(([hat])=>AV_OPT.hair.forEach(([hair])=>{ try{ const P=buildAvatar({style,hat,hair}); out.n++; P.g.updateMatrixWorld(true); const b=B(P.g); if(Math.abs(b.min.y)>.03) out.foot.push([style,hat,hair,+b.min.y.toFixed(3)]);
            if(hair==='short' && hat==='none'){ P.armL.rotation.x=P.armR.rotation.x=-2.8; P.g.updateMatrixWorld(true); const hd=P.head.getWorldPosition(new THREE.Vector3()); [P.armL,P.armR].forEach(A=>{ const h=new THREE.Vector3(0,-.195*AVB.al,0); A.children[0].updateMatrixWorld(true); h.applyMatrix4(A.children[0].matrixWorld); if(h.distanceTo(hd)<.27) out.bad.push([style,+h.distanceTo(hd).toFixed(3)]); }); }
            avFree(P); }catch(e){ out.bad.push([style,hat,hair,String(e)]); } }))); return out; }""")
        ok(r["n"]==4*6*5 and not r["bad"], "⑤ 옷 4 × 모자 6 × 머리 5 = %d · 만세 때 손이 머리 밖 %s" % (r["n"], r["bad"][:3])); ok(not r["foot"], "⑤ 발바닥이 땅에 닿음 %s" % r["foot"][:3])
        # ⑦ 도구 — 캐기·물 주기·모래·흔들기·줍기에 낚싯대가 안 나옴
        r=await E("""()=>{ const o={}; HOUSE.hero().moving=false; ['hit','dig','pour','shake','pick','reel'].forEach(k=>{ act(k); updateHero(.05); const h=HOUSE.hero(); o[k]=[h.rod.visible, !!(h._tl && h._tl.g.visible)]; }); HOUSE.hero().act='idle'; updateHero(.05); o.idle=[HOUSE.hero().rod.visible, HOUSE.hero()._tl.g.visible]; return o; }""")
        ok(all(r[k]==[False,True] for k in ("hit","dig","pour")) and all(r[k]==[False,False] for k in ("shake","pick","idle")) and r["reel"]==[True,False], "⑦ ⛏ 곡괭이 · 🥄 삽 · 🚿 물뿌리개 — 낚싯대는 낚시할 때만 %s" % r)
        src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","..","proto","house.html"),encoding="utf-8").read(); n=src.count('act("reel")'); ok(n==0, "⑦ 일하는 몸짓이 낚시 몸짓을 빌려 쓰지 않음 (남은 곳 %d)" % n)
        # ① 건물
        await isle(pg); await E("()=>HOUSE.setWx(false)")
        b=await E("""()=>{ const s={shop:0,fac:0,sg:0,city:0}; ISLE.G.traverse(o=>{ if(o.userData.shopK && o.children.some(c=>c.name==='bldSign')) s.shop++; if(o.userData.fac && o.children.some(c=>c.name==='bldSign')) s.fac++; if(o.name==='bldSign') s.sg++; if(o.userData.city && o.children.length>=2) s.city++; }); return s; }""")
        ok(b["shop"]==9 and b["fac"]==5 and b["sg"]>=15 and b["city"]>=6, "① 새 몸: 가게 %(shop)d/9 · 시설 %(fac)d/5 · 간판 %(sg)d · 시내 묶음 %(city)d" % b)
        w=await E("""()=>{ const c=ISLE.plazaCell(), R=ISLE.reachFrom(c[0],c[1]), N=ISLE.N, bad=[]; const chk=(k,x,z)=>{ let f=false; for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++) if(R[(Math.floor(x)+i)*N+Math.floor(z)+j]) f=true; if(!f) bad.push(k); }; ISLE.SPOT.shops.forEach(s=>chk(s.k,s.door[0],s.door[1])); Object.values(TFAC.SP).forEach(s=>s.door&&chk(s.k,s.door[0],s.door[1])); Object.keys(MG.DOOR).forEach(k=>chk('mg_'+k,MG.DOOR[k][0],MG.DOOR[k][1])); return {bad, n:ISLE.SPOT.shops.length+Object.keys(TFAC.SP).length+Object.keys(MG.DOOR).length}; }""")
        ok(not w["bad"], "① 문 %d곳 모두 광장에서 걸어감 %s" % (w["n"], w["bad"]))
        await pg.screenshot(path=OUT+"az757_isle.png")
        ok(not errs, "오류 없음 (패드) %s" % errs[:3]); await ctx.close()
        # ④ 창
        WIN=[("teBank","TECO.openBank('ex')"),("teUpg","TECO.openUpg()"),("teBld","TECO.openBuild('free2')"),("tfPo","TFAC.openPost()"),("tfMu","TFAC.openMuseum()"),("tfLb","TFAC.openLib()"),("tfSt","TFAC.openStation()"),("tfPt","TFAC.openPet()"),("tfPh","TFAC.openPhoto()"),("tfGo","TFAC.openGoal()"),("tfMe","TFAC.openMe()")]
        for nm,vp,mb in (("휴대폰",{"width":390,"height":844},True),("작은 휴대폰",{"width":360,"height":640},True),("패드 가로",{"width":1180,"height":820},False)):
            ctx,pg,errs=await boot(br,vp,"",mb); E=pg.evaluate; await isle(pg); prob=[]
            for i,j in WIN:
                await E("()=>{ "+j+"; }"); await pg.wait_for_timeout(260)
                for _ in range(30):   # 🏗 건물 짓기는 서버 답을 받은 뒤 열림
                    if await E("(i)=>{ const d=document.getElementById(i); return !!d && d.classList.contains('on'); }", i): break
                    await pg.wait_for_timeout(150)
                r=await E("""(i)=>{ const d=document.getElementById(i), lb=d&&d.querySelector('.lb'); if(!d||!d.classList.contains('on')) return 'closed'; const b=lb.getBoundingClientRect(), x=lb.querySelector('.x').getBoundingClientRect(), W=innerWidth, H=innerHeight; const o=[]; if(b.left<-1||b.right>W+1||b.top<-1||b.bottom>H+1) o.push('창 밖 '+[b.left,b.top,b.right,b.bottom].map(Math.round)); if(x.width<38||x.right>W||x.top<0) o.push('✕ '+[x.width,x.right,x.top].map(Math.round)); if(lb.scrollWidth>lb.clientWidth+2) o.push('옆 넘침 '+(lb.scrollWidth-lb.clientWidth)); lb.scrollTop=9999; const x2=lb.querySelector('.x').getBoundingClientRect(); if(x2.top<0||x2.bottom>H) o.push('끌면 ✕ 사라짐'); lb.querySelector('.x').click(); if(d.classList.contains('on')) o.push('안 닫힘'); return o.join(' · '); }""", i)
                if r: prob.append(i+": "+r)
            ok(not prob and not errs, "④ %s 창 %d개 = 화면 안 · ✕ 늘 보임 · 닫힘 %s %s" % (nm,len(WIN),prob,errs[:2])); await ctx.close()
        # ⑥ 끄기
        ctx,pg,errs=await boot(br,{"width":820,"height":1180},"&bld=0&av2=0&in=0&ui=0&fpic=0&gfx=0&xmas=0"); await isle(pg)
        s=await pg.evaluate("()=>{ let n=0; ISLE.G.traverse(o=>{ if(o.name==='bldSign') n++; }); return [n, HOUSE.place(), document.body.classList.contains('tui')]; }")
        ok(s==[0,"isle",False] and not errs, "⑥ 끄기 스위치 = 예전 모양 · 오류 없음 %s %s" % (s,errs[:2])); await br.close()
    print("\nFAIL" if bad else "\nPASS", len(bad)); sys.exit(1 if bad else 0)
asyncio.run(main())

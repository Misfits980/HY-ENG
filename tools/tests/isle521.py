"""(v520·v521) 🏝 우리 마을 (진짜 3D · swiftshader)
   ① B 툰: 바깥 재질에 툰 표시 · 테두리 후처리 켜짐(?edge=1)
   ② 이름이 PLAYER 면 방 문을 나서도 마을에 못 들어감 (안내 창)
   ③ 이름이 있으면 🚪 → 🏝 우리 마을 · 내 집 문 앞 · 내 집 ⭐ · 걸을 수 있는 칸 1000개 넘음 · 물·집 칸은 막힘
   ④ 조이스틱으로 움직임 · 막힌 칸으로는 못 감 · 점프
   ⑤ 이름표: 내 집·시장·밭·학교·타워·광산 · 「내 집」 누르면 방으로
   ⑥ 마당(밭 섬)에서 「마을」 → 다시 🏝 · 오류 없음"""
import asyncio, sys, os
os.environ["HY_REAL3D"]="1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from playwright.async_api import async_playwright

async def page(br, nick):
    ctx=await br.new_context(viewport={"width":390,"height":700}, is_mobile=True, has_touch=True)
    await ctx.add_init_script("(()=>{ try{ localStorage.setItem('hyeng_nick','"+nick+"'); }catch(e){} })();")
    pg=await ctx.new_page(); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
    await pg.route("**/*", route); await pg.goto(ORIGIN+"proto/house.html?isle=1&edge=1"); await pg.wait_for_timeout(2500)
    await pg.evaluate("()=>{ Object.keys(localStorage).filter(k=>k.startsWith('hyeng_proto_')).forEach(k=>localStorage.removeItem(k)); localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99})); }")
    await pg.reload(); await pg.wait_for_timeout(3000)
    await pg.evaluate("()=>{ const b=document.getElementById('coachSkip'); if(b) b.click(); }")
    return ctx, pg, errs

async def main():
    bad=[]; allerr=[]
    def ok(c,m):
        print(("OK  " if c else "BAD ")+m)
        if not c: bad.append(m)
    async with async_playwright() as p:
        br=await p.chromium.launch(args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        async def until(pg, js, n=160):
            for _ in range(n):
                if await pg.evaluate(js): return True
                await pg.wait_for_timeout(250)
            return False
        # ② PLAYER
        ctx, pg, errs = await page(br, "PLAYER")
        await pg.evaluate("()=>HOUSE.exitRoom()"); await until(pg, "()=>document.getElementById('ask').classList.contains('on') || HOUSE.place()!=='room'", 120)
        r=await pg.evaluate("()=>[HOUSE.place(), document.getElementById('ask').classList.contains('on'), document.getElementById('askT').textContent]")
        print("PLAYER", r)
        ok(r[0]=="room" and r[1] and "이름" in r[2], "이름이 PLAYER 면 마을에 못 들어감 + 안내 (v684: 「이름 정할까요?」 네/아니요)")
        allerr+=errs; await ctx.close()
        # ①③
        ctx, pg, errs = await page(br, "용현")
        r=await pg.evaluate("()=>[TOON.on, TOON.edge]")
        ok(r==[True, True], f"툰 · 테두리 켜짐 {r}")
        await pg.evaluate("()=>HOUSE.exitRoom()")
        ok(await until(pg, "()=>HOUSE.place()==='isle' && !HOUSE.trip().busy"), "🚪 → 🏝 우리 마을")
        await pg.wait_for_timeout(800)
        r=await pg.evaluate("""()=>{ let w=0; for(const v of ISLE.W) w+=v; const h=HOUSE.hero(), d=ISLE.doorCell(), m=ISLE.myHouse();
            let toon=0, mats=0; ISLE.G.traverse(o=>{ if(o.isMesh && o.material && o.material.isMeshStandardMaterial){ mats++; if(o.material.userData.toon) toon++; } });
            const LK=ISLE.lake(), sea=ISLE.blocked(Math.floor(LK.x), Math.floor(LK.z));
            return {w, at:[h.cx,h.cz], d, hood:m&&m.hood, toon, mats, sea, edge:ISLE.blocked(2,2), star:!!ISLE.G.userData.star}; }""")
        print("마을", r)
        ok(r["w"]>1000, f"걸을 수 있는 칸 {r['w']}")
        ok(abs(r["at"][0]-r["d"][0])<=1 and abs(r["at"][1]-r["d"][1])<=1, f"내 집 문 앞에서 시작 {r['at']} {r['d']}")
        ok(r["hood"] in ("1동","2동","3동") and r["star"], f"내 집 = {r['hood']} ⭐")
        ok(r["sea"] and r["edge"], "호수·바다 칸은 막힘")
        ok(r["mats"]>0 and r["toon"]==r["mats"], f"마을 재질 모두 툰 {r['toon']}/{r['mats']}")
        # (v525) 화면 돌리기 · 내 뒤 카메라 · 가리는 집만 흐려짐
        r=await pg.evaluate("()=>{ const m=ISLE.myHouse(); const d=((yaw-(m.face+Math.PI))%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI; return Math.abs(d); }")
        ok(r<0.05, f"집에서 나오면 카메라가 내 뒤 (마을 쪽을 봄) {r:.3f}")
        y0=await pg.evaluate("()=>yaw")
        # (v753 S4) 카메라가 실제 시간으로 따라와서 「⭐ 내 집」 이름표가 (200,300) 에 올 수 있음 → 이름표가 아닌 빈 화면(#cv)에서 끌기 시작
        # (v753 S5) 카메라가 아직 자리 잡는 중이면 이름표가 고른 자리와 누르는 순간 사이에 옮겨 옴(전·후 모두 · probe_door) → 이름표에서 60px 넘게 떨어진 빈 화면부터
        sx, sy = await pg.evaluate("()=>{ const C=[[200,300],[120,240],[280,240],[200,200],[120,420],[280,420],[200,470]], T=[...document.querySelectorAll('.tl')].map(e=>e.getBoundingClientRect()).filter(r=>r.width), far=(x,y)=>T.every(r=>x<r.left-60 || x>r.right+60 || y<r.top-60 || y>r.bottom+60), cv=(x,y)=>{ const e=document.elementFromPoint(x,y); return e && e.id==='cv'; }; for(const [x,y] of C) if(cv(x,y) && far(x,y)) return [x,y]; for(const [x,y] of C) if(cv(x,y)) return [x,y]; return [200,300]; }")
        await pg.mouse.move(sx,sy); await pg.mouse.down(); 
        for i in range(8): await pg.mouse.move(sx+i*15,sy+i*4)
        await pg.mouse.up(); await pg.wait_for_timeout(300)
        r=await pg.evaluate("()=>[yaw, ISLE.CAM.pitch, HOUSE.place()]")
        ok(abs(r[0]-y0)>0.5 and r[1]!=0.6 and r[2]=="isle", f"화면을 끌면 돌아감 {y0:.2f} → {r}")
        r=await pg.evaluate("()=>{ ISLE.CAM.zoom=1; const W=document.getElementById('cv'); W.dispatchEvent(new WheelEvent('wheel',{deltaY:120,bubbles:true,cancelable:true})); return ISLE.CAM.zoom; }")
        ok(r>1.05, f"바퀴/두 손가락 = 확대·축소 {r}")
        r=await pg.evaluate("()=>{ let s=0, nf=0; ISLE.G.children.forEach(o=>{ if(o.userData.solo) s++; if(o.userData.noFade) nf++; }); return [s,nf]; }")
        ok(r[0]>=5 and r[1]>3, f"집·큰 건물은 따로 (흐려질 수 있음) {r}")
        r=await pg.evaluate("()=>{ const d0=ISLE.doorCell(), h0=HOUSE.hero(); for(const [zm,pt] of [[1,.6],[1,.45],[.8,.4],[1.3,.5]]){ h0.path=[]; h0.g.position.x=d0[0]+.5; h0.g.position.z=d0[1]+.5; ISLE.faceOut(); ISLE.CAM.zoom=zm; ISLE.CAM.pitch=pt; camSnap=true; updCam(0); updOcclude(1); if([...faded.keys()].some(o=>o.userData.solo)) return true; } return false; }")
        ok(r, "내 집이 나를 가리면 흐려짐 (v687: 문 앞에 세워 놓고 봄 — 나오면 길 쪽으로 걸어 나가므로)")
        # ④ 조이스틱
        await until(pg, "()=>!HOUSE.hero().slide")
        await pg.evaluate("()=>{ HOUSE.hero().g.position.set(ISLE.OX+0.5, 0, ISLE.OZ+4.6); }")   # 광장 남쪽 큰길
        a=await pg.evaluate("()=>{ const p=HOUSE.hero().g.position; return [p.x,p.z]; }")
        await pg.evaluate("()=>{ ISLE.J.x=0; ISLE.J.y=1; for(let i=0;i<20;i++) ISLE.tick(0.05); ISLE.J.y=0; ISLE.tick(0.05); }")
        b=await pg.evaluate("()=>{ const p=HOUSE.hero().g.position; return [p.x,p.z]; }")
        ok(abs(b[0]-a[0])+abs(b[1]-a[1])>1.0, f"조이스틱으로 움직임 {a} → {b}")
        r=await pg.evaluate("""()=>{ const h=HOUSE.hero(), p=h.g.position; const lk=ISLE.lake(); let sx=Math.floor(lk.x); while(sx>0 && ISLE.blocked(sx, Math.floor(lk.z))) sx--; p.set(sx+.5, 0, Math.floor(lk.z)+.5); const st=!ISLE.blocked(Math.floor(p.x), Math.floor(p.z)); let wet=false;
            for(const [jx,jy] of [[1,0],[1,-1],[1,1],[0,-1],[0,1],[-1,0]]){ p.set(sx+.5, 0, Math.floor(lk.z)+.5); yaw=-Math.PI/2; yawTo=yaw; ISLE.J.x=jx; ISLE.J.y=jy; for(let i=0;i<60;i++){ ISLE.tick(0.05); if(ISLE.blocked(Math.floor(p.x), Math.floor(p.z))) wet=true; } }
            ISLE.J.x=0; ISLE.J.y=0; ISLE.tick(0.05); return st && !wet; }""")
        ok(r, "물로는 못 들어감 (늘 걸을 수 있는 칸)")
        r=await pg.evaluate("()=>{ const d=ISLE.doorCell(); HOUSE.hero().g.position.set(d[0]+.5,0,d[1]+.5); ISLE.J.air=false; document.getElementById('ijump').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); for(let i=0;i<4;i++) ISLE.tick(0.05); const y=HOUSE.hero().g.position.y; for(let i=0;i<40;i++) ISLE.tick(0.05); return [y, HOUSE.hero().g.position.y]; }")
        ok(r[0]>0.3 and r[1]==0, f"점프 {r}")
        # ⑤ 이름표
        ks=await pg.evaluate("()=>LBL.map(L=>L.d.k)")
        V5=await pg.evaluate("()=>!!ISLE_MAP.v5")   # (v608) 새 섬 5판: 🌱 밭 = 텃밭 섬 「내 밭」·「빈 밭」 (마당 밭 이름표 없음)
        need=["home","fish","clothes","mart","school","tower","mine","lake"]+([] if V5 else ["farm"])
        ok(all(k in ks for k in need) and (not V5 or any(k=="myfield" or k.startswith("fd") for k in ks)), f"이름표 {ks}")
        vis=await pg.evaluate("()=>[getComputedStyle(document.getElementById('iUI')).display, getComputedStyle(document.getElementById('ijump')).display, document.getElementById('gIsle').classList.contains('on')]")
        ok(vis[0]!="none" and vis[1]!="none" and vis[2], f"조이스틱·점프·아래 단추 보임 {vis}")
        await pg.evaluate("()=>{ const d=ISLE.doorCell(); const h=HOUSE.hero(); h.g.position.set(d[0]+.5,0,d[1]+.5); h.cx=d[0]; h.cz=d[1]; const L=LBL.find(L=>L.d.k==='home'); L.d.act(); }")
        ok(await until(pg, "()=>HOUSE.place()==='room' && !HOUSE.trip().busy"), "⭐ 내 집 → 방")
        vis=await pg.evaluate("()=>getComputedStyle(document.getElementById('iUI')).display")
        ok(vis=="none", "방에서는 조이스틱 숨김")
        # ⑥ 밭 섬 → 마당 → 다시 섬
        await pg.evaluate("()=>HOUSE.exitRoom()"); await until(pg, "()=>HOUSE.place()==='isle' && !HOUSE.trip().busy")
        if V5: await pg.evaluate("()=>ISLE.tripTo('yard')")
        else: await pg.evaluate("()=>{ const L=LBL.find(L=>L.d.k==='farm'); L.d.act(); }")
        ok(await until(pg, "()=>HOUSE.place()==='yard' && !HOUSE.trip().busy"), "🌱 밭 섬 → 내 마당")
        await pg.evaluate("()=>HOUSE.yardToVillage()")
        ok(await until(pg, "()=>HOUSE.place()==='isle' && !HOUSE.trip().busy"), "마당 「마을」 → 🏝")
        r=await pg.evaluate("(v5)=>{ const h=HOUSE.hero(), d=ISLE.doorCell(); return !ISLE.blocked(h.cx,h.cz) && (v5 ? Math.hypot(h.cx-d[0], h.cz-d[1])<4 : Math.hypot(h.cx-ISLE.SPOT.farm[0], h.cz-ISLE.SPOT.farm[2])<9); }", V5)
        ok(r, "마당에서 나오면 " + ("내 집 문 앞" if V5 else "밭 섬 근처"))
        allerr+=errs; await ctx.close()
        await br.close()
    e=real_errs(allerr)
    ok(not e, f"오류 없음 {e[:3]}")
    print("\nFAIL" if bad else "\nPASS", len(bad)); sys.exit(1 if bad else 0)

asyncio.run(main())

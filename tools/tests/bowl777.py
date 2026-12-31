"""(v777) 🎳 볼링 새 단장 — 사용자 「하나씩 다 뜯어고치자 이번에」
   ① 고르기 화면 · 볼링 첫 화면 단추가 다 눌리고 화면 안 · 겹침 없음 · 영어 없음  ② 점수 카드가 내 핀 · 가운데 전광판을 안 가림
   ③ 공 넷: 고르면 그림 · 무게 · 휨이 바뀜 · 굴러가는 중엔 못 바꿈  ④ 스페어 도전: 정해진 핀만 서고 · 다 쓰러뜨리면 다음 모양 · 공이 다 되면 끝 · 기록
   ⑤ 스트라이크 두 번 뒤 불붙은 공 · 전광판 글  ⑥ 볼링 → 다트 → 볼링 오가도 화면이 안 섞임 · 나가도 오류 없음"""
import asyncio, sys, os, re
os.environ["HY_REAL3D"]="1"; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from draw635 import boot
from dart777 import OVER, lob
from playwright.async_api import async_playwright
STEP="""async (n)=>{ for(let i=0;i<n;i++){ MG.step(.05,false); if(i%8===7) await null; } }"""
bad=[]
def ok(c,m):
    print(("OK  " if c else "BAD ")+m, flush=True)
    if not c: bad.append(m)
async def main():
    async with async_playwright() as p:
        br=await p.chromium.launch(args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"],proxy={"server":"http://127.0.0.1:9","bypass":"127.0.0.1,localhost"})
        for (W,H) in [(1180,820),(820,1180),(390,844),(844,390)]:
            ctx,pg,errs=await boot(br,"포포","BW777%d"%W,vp={"width":W,"height":H},isle=False); E=pg.evaluate; await lob(pg); tag="%dx%d"%(W,H); await E("()=>{ window.requestAnimationFrame=()=>1; }")
            o=[x for x in await E(OVER,"#mgUI .hbL") if x!="겹침"]; ok(not o,"① %s 고르기 화면 단추 %s"%(tag,o or "모두 보임")); await pg.locator("#mgUI .hbL [data-m=bowlL]").click(position={"x":60,"y":120}); await E(STEP,4); await E("()=>MG.step(.02,true)")
            o=await E(OVER,"#mgUI .bwL"); ok(await E("()=>MG.run.mode")=="bowlL" and not o,"① %s 볼링 첫 화면 단추 %s"%(tag,o or "모두 보임")); t=await E("()=>document.querySelector('#mgUI .bwL').innerText"); ok(not re.search("[A-Za-z]{2}",t),"① %s 영어 없음"%tag)
            await E(STEP,60); r=await E("()=>MG.run.lanes.slice(1).map(L=>L.rolls.length+(L.ph!=='aim'?1:0))"); ok(sum(r)>=1,"① %s 옆 레인이 저절로 굴림 %s"%(tag,r))
            await pg.locator("#mgUI .bwL [data-k=normal]").click(); await E(STEP,3); await E("()=>MG.step(.02,true)")
            c=await E("""()=>{ const R=MG.run, V=(x,y,z)=>{ const v=new THREE.Vector3(x,y,z).project(R.cam); return [(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]; }, M=R.lanes[0].mon.position, a=V(-1.3,M.y+.4,M.z), b=V(1.3,M.y-.4,M.z), p=V(-.9,.75,-11.6), q=V(.9,0,-10.3), box=[Math.min(a[0],p[0]),a[1],Math.max(b[0],q[0]),q[1]], hit=[]; [...document.querySelectorAll('#mgUI .bwP,#mgUI .bwB,#mgUI .bwT,#mgUI .spBtn,#mgUI .mgX')].forEach(e=>{ const r=e.getBoundingClientRect(); if(r.width && r.left<box[2]-3 && r.right>box[0]+3 && r.top<box[3]-3 && r.bottom>box[1]+3) hit.push(e.className); }); return {hit, box:box.map(Math.round)}; }""")
            ok(not c["hit"] and c["box"][0]>=0 and c["box"][2]<=W,"② %s 내 전광판과 핀이 다 보임 %s"%(tag,c)); await pg.screenshot(path=OUT+"bowl777_%d.png"%W)
            # ⑦ 공 고르는 줄: 톡 = 고르기 · 거기서 밀어 올려도 공이 나감 (휴대폰 세로는 엄지가 그 줄에 놓임)
            cd=await ctx.new_cdp_session(pg); await cd.send("Emulation.setTouchEmulationEnabled",{"enabled":True}); q=await pg.locator("#mgUI .bwB [data-b=curl]").bounding_box(); x,y=q["x"]+q["width"]/2,q["y"]+q["height"]/2
            T=lambda k,pts: cd.send("Input.dispatchTouchEvent",{"type":k,"touchPoints":[{"x":a,"y":b,"id":1} for a,b in pts]})
            await T("touchStart",[(x,y)]); await pg.wait_for_timeout(40); await T("touchEnd",[]); await pg.wait_for_timeout(120); r=await E("()=>[MG.run.W.ballOf().k, MG.run.bw.ph]"); ok(r==["curl","aim"],"⑦ %s 톡 = 공만 고름 %s"%(tag,r))
            q=await pg.locator("#mgUI .bwB [data-b=rock]").bounding_box(); x,y=q["x"]+q["width"]/2,q["y"]+q["height"]/2; await T("touchStart",[(x,y)])
            for i in range(1,8): await T("touchMove",[(x-i,y-i*(20 if H<500 else 40))]); await pg.wait_for_timeout(16)
            await T("touchEnd",[]); await pg.wait_for_timeout(80); r=await E("()=>[MG.run.W.ballOf().k, MG.run.bw.ph, MG.run.bw.vz<0]"); ok(r==["curl","roll",True],"⑦ %s 공 줄에서 밀어도 굴러감 · 공은 그대로 %s"%(tag,r)); await cd.send("Emulation.setTouchEmulationEnabled",{"enabled":False}); await E("()=>{ MG.run.W.useBall('star'); MG.run.menuGo('bowl'); }"); await E(STEP,2)
            ok(not errs,"오류 없음 %s %s"%(tag,errs[:3]))
            if W!=1180: await ctx.close(); continue
            # ③ 공
            a=await E("()=>[MG.run.W.ballOf().k, MG.run.bw.ball.material.map.uuid]"); await pg.wait_for_timeout(300); await pg.locator("#mgUI .bwB [data-b=rock]").click(); b=await E("()=>[MG.run.W.ballOf().k, MG.run.bw.ball.material.map.uuid, MG.run.SET.ball]"); ok(a[0]!=b[0]=="rock" and a[1]!=b[1] and b[2]=="rock","③ 바위공으로 바꿈 %s"%b[0])
            r=await E("""()=>{ const R=MG.run, B=R.bw, out={}; R.fast=false; for(const k of ['star','rock','curl','bolt']){ R.SET.vs='0'; R.menuGo('bowl'); R.W.useBall(k); R.throwBall(0,0,10); const v=-B.vz; R.spin(1); while(B.ball.position.z>-9 && B.ph==='roll') MG.step(.01,false); out[k]=[+v.toFixed(2), +B.ball.position.x.toFixed(2)]; } return out; }"""); ok(r["curl"][1]>r["star"][1]>r["rock"][1] and r["bolt"][0]>r["star"][0]>r["rock"][0],"③ 휨: 회오리 > 별 > 바위 · 빠르기: 번개 > 별 > 바위 %s"%r)
            await E("()=>{ MG.run.menuGo('bowl'); MG.run.throwBall(0,0,10); }"); await E(STEP,2); await E("()=>{ document.querySelector('#mgUI .bwB [data-b=star]').click(); }"); r=await E("()=>MG.run.W.ballOf().k"); ok(r=="bolt","③ 굴러가는 중엔 안 바뀜 %s"%r)
            # ④ 스페어 도전
            await E("()=>{ MG.run.fast=true; MG.run.W.useBall('star'); MG.run.menuGo('bowlC'); }"); await E(STEP,2); r=await E("()=>[MG.run.bw.ch.i, MG.run.bw.ch.n, MG.run.bw.pins.filter(p=>p.up&&p.g.visible).length, MG.run.lanes.map(L=>L.on)]"); ok(r==[0,14,1,[True,False,False]],"④ 첫 모양 = 핀 하나 · 공 14 %s"%r)
            async def roll(down):
                for _ in range(200):
                    if await E("()=>MG.run.bw.ph==='aim'"): break
                    await E(STEP,2)
                await E("(d)=>{ const B=MG.run.bw, n=B.ch.n; MG.run.throwBall(-.76,0,11); for(let i=0;i<400&&B.ch.n===n;i++){ if(d) B.pins.forEach(p=>{ if(p.up) p.down=true; }); MG.step(.05,false); } }",down); await E(STEP,14)
            await roll(True); r=await E("()=>[MG.run.bw.ch.i, MG.run.bw.ch.n, MG.run.bw.pins.filter(p=>p.up&&p.g.visible).length]"); ok(r==[1,13,3],"④ 다 쓰러뜨림 → 다음 모양(핀 셋) %s"%r)
            for _ in range(8): await roll(True)
            r=await E("()=>[MG.run.bw.ch.i, MG.run.bw.pins.map((p,i)=>p.up?i:-1).filter(i=>i>=0)]"); ok(r==[9,[6,9]],"④ 열째 모양 = 맨 뒤 양 끝 %s"%r)
            for _ in range(5): await roll(False)
            await E(STEP,30); r=await E("()=>{ const e=document.querySelector('#mgUI .bwE'); return [e.classList.contains('on'), e.innerText.replace(/\\s+/g,' '), JSON.parse(localStorage.getItem('hyeng_proto_spr')).ch]; }"); ok(r[0] and "9개" in r[1] and r[2]==9,"④ 공이 다 되면 끝 · 최고 9 %s"%r); o=await E(OVER,"#mgUI .bwE"); ok(not o,"④ 끝 화면 단추 %s"%(o or "모두 보임"))
            await pg.locator("#mgUI .bwE [data-k=again]").click(); await E(STEP,2); r=await E("()=>[MG.run.bw.ch.i, MG.run.bw.ch.n]"); ok(r==[0,14],"④ 다시 도전 %s"%r)
            # ⑤ 불
            await E("()=>{ MG.run.fast=false; MG.run.SET.vs='0'; MG.run.menuGo('bowl'); MG.run.bw.rolls=[10,10]; MG.run.bw.stk=2; MG.run.throwBall(0,0,11); }"); await E(STEP,6); r=await E("()=>{ let n=0; MG.run.scene.traverse(o=>{ if(o.isGroup && o.visible && o.children.length===13 && o.children[0].geometry && o.children[0].geometry.type==='PlaneGeometry') n++; }); return [n, !MG.run.bw.ch]; }"); ok(r==[1,True],"⑤ 두 번 이어 스트라이크 → 불붙은 공 %s"%r)
            # ⑥ 오가기
            for k in ("dartL","bowlL","dart","bowl","dartL"): await E("(k)=>{ MG.run.menuShow(); MG.run.menuGo(k); }",k); await E(STEP,3); await E("()=>MG.step(.02,true)")
            r=await E("()=>{ const v=s=>{ const e=document.querySelector('#mgUI '+s); return !!e && getComputedStyle(e).display!=='none' && !!e.getBoundingClientRect().width; }; return ['.bwH','.bwL','.hbL','.bwE','.dtL','.spBtn'].filter(v); }"); ok(r==[".dtL"],"⑥ 다트 첫 화면만 보임 %s"%r)
            await E("()=>{ MG.run.menuGo('bowl'); }"); await E(STEP,3); r=await E("()=>{ const v=s=>{ const e=document.querySelector('#mgUI '+s); return !!e && getComputedStyle(e).display!=='none' && !!e.getBoundingClientRect().width; }; return ['.bwH','.bwL','.hbL','.bwE','.dtL','.dtH','.spBtn'].filter(v); }"); ok(r==[".bwH",".spBtn"],"⑥ 볼링 판만 보임 %s"%r)
            await E("()=>MG.exit()"); await pg.wait_for_timeout(900); ok(not errs and not await E("()=>MG.on"),"⑥ 나가기 · 오류 없음 %s"%errs[:4]); await ctx.close()
        await br.close()
    print("\nBAD: %d"%len(bad)); [print("BAD",b) for b in bad]; sys.exit(1 if bad else 0)
if __name__=="__main__": asyncio.run(main())

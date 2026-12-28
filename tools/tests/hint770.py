"""(v770) 👀 안내가 화면을 안 가림 — 사용자 12-27 「설명때문에 화면이 안보이는경우도많아」
  ① 새 하늘 타워: 화면 가운데(가로 18~82% · 세로 20~72%)를 가리는 글 2% 이하 · 팻말 4% 이하 (전 8.7%) · 안내는 한 줄(높이 44px 이하) · 폭은 화면 안
  ② 이미 세 번 본 함정 규칙은 다시 안 보여 줌 · 쉼터 이름판 없음(v773) · 떨어질 때 내 머리 위 얼굴 말풍선 없음
  ③ 바로 앞 발판이 내 머리에 안 가림 (카메라 0.58)
  ④ 예전 탑: 이름판이 3초 안에 사라짐 · 들어갈 때 안내 한 줄
  ⑤ 컬러팡: 배우기 말풍선이 가운데 카드를 안 가리고 한 줄"""
import asyncio, sys, os
os.environ["HY_REAL3D"] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from tower2_754 import boot
from playwright.async_api import async_playwright
BAD = 0
def ok(c, m):
    global BAD
    print(("OK  " if c else "BAD ") + m, flush=True)
    if not c: BAD += 1
MEAS="""()=>{ const VW=innerWidth,VH=innerHeight, CX=[VW*.18,VW*.82], CY=[VH*.2,VH*.72]; const R=[]; const seen=new Set(); document.querySelectorAll('body *').forEach(e=>{ if(e.tagName==='CANVAS'||e.closest('canvas')) return; const cs=getComputedStyle(e); if(cs.display==='none'||cs.visibility==='hidden') return; let o=1,p=e; while(p&&p!==document.body){ o*=+getComputedStyle(p).opacity; p=p.parentElement; } if(o<.15) return; const bg=cs.backgroundColor, has=(bg&&!/rgba\\(.*, 0\\)|transparent/.test(bg))||cs.backgroundImage!=='none'; if(!has) return; const b=e.getBoundingClientRect(); if(b.width<4||b.height<4||b.width*b.height>VW*VH*.95) return; for(const q of seen) if(q.contains(e)) return; seen.add(e); R.push([e.id||e.className||e.tagName,b.left,b.top,b.right,b.bottom]); });
 const ov=(a,x0,y0,x1,y1)=>Math.max(0,Math.min(a[3],x1)-Math.max(a[1],x0))*Math.max(0,Math.min(a[4],y1)-Math.max(a[2],y0)); const mid=R.map(a=>[String(a[0]).slice(0,22),ov(a,CX[0],CY[0],CX[1],CY[1])/((CX[1]-CX[0])*(CY[1]-CY[0]))]).filter(a=>a[1]>.004);
 const T=HOUSE.TW, sg=[]; const v=new THREE.Vector3(); (T.signs||[]).forEach(s=>{ if(!s.visible||s.material.opacity<.1) return; s.getWorldPosition(v); const d=v.distanceTo(camera.position); if(d>40) return; const q=v.clone().project(camera); if(q.z>1||Math.abs(q.x)>1.4||Math.abs(q.y)>1.4) return; const h=s.scale.y/(2*d*Math.tan(camera.fov*Math.PI/360))*VH, w=h*s.scale.x/s.scale.y; const cx=(q.x+1)/2*VW, cy=(1-q.y)/2*VH; sg.push([+(ov([0,cx-w/2,cy-h/2,cx+w/2,cy+h/2],CX[0],CY[0],CX[1],CY[1])/((CX[1]-CX[0])*(CY[1]-CY[0]))).toFixed(3),+s.material.opacity.toFixed(2),+d.toFixed(1)]); });
 return [mid.map(a=>[a[0],+a[1].toFixed(3)]), sg.filter(a=>a[0]>.004).sort((a,b)=>b[0]-a[0]).slice(0,3)]; }"""
async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"], proxy={"server": "http://127.0.0.1:9", "bypass": "127.0.0.1,localhost"})
        for vw, vh in ((390, 844), (820, 1180)):
            ctx, pg, errs = await boot(br, vw, vh); E = pg.evaluate; nm = f"{vw}×{vh}"
            await E("()=>{ localStorage.setItem('hyeng_proto_tw2', JSON.stringify({rules:1,w:{},dex:{},ti:{},ly:769})); HOUSE.setWx(false); HOUSE.TW.seed='2026-12-26'; HOUSE.TW.t2wind='calm'; HOUSE.twEnterGo('t2c'); }")
            for _ in range(100):
                if await E("()=>HOUSE.place()==='tower' && HOUSE.TW.on && !!HOUSE.TW.t2"): break
                await pg.wait_for_timeout(200)
            await pg.wait_for_timeout(2600); tx, sg, lines, wide = [], [], [], []
            CARD = "()=>{ const c=document.getElementById('t2Card'), r=c.getBoundingClientRect(); return [c.classList.contains('on'), Math.round(r.height), Math.round(r.left), Math.round(innerWidth-r.right), c.innerText.trim()]; }"
            for z, k in ((0, "gaps"), (1, "tiptoe"), (2, "brick"), (3, "fade")):
                await E("([z,k])=>{ const T=HOUSE.TW; TW2.force={z,k}; T.bot=false; T.fin=false; HOUSE.twBuild('t2c'); TW2.reset(); const L=T.t2.lanes.filter(l=>l.z===z)[0]; TW2.padSpawn(L.f0,true); T.yaw=T.yawTo; T.snap=1; TW2.force=null; }", [z, k])
                await pg.wait_for_timeout(900)
                for q in range(3):
                    m = await E(MEAS); tx.append(sum(a[1] for a in m[0] if a[0] != "toast")); sg.append(sum(a[0] for a in m[1])); await pg.wait_for_timeout(250)
                await E("()=>{ const T=HOUSE.TW, e=T.t2.encs.filter(e=>e.f===T.cp)[0]||T.t2.encs[0], F=TW2.FR(T.cp), a=F.P(e.v+1,0); T.p.x=a[0]; T.p.z=a[1]; TW2.die('앗! 떨어졌어요'); }"); await pg.wait_for_timeout(350)
                c = await E(CARD); lines.append(c[1]); wide.append(min(c[2], c[3])); m = await E(MEAS); tx.append(sum(a[1] for a in m[0])); sg.append(sum(a[0] for a in m[1]))
            ok(max(tx) <= .02 and max(sg) <= .04, f"① {nm} 가운데 가림: 글 {max(tx)*100:.1f}% · 팻말 {max(sg)*100:.1f}% (전 8.7~12%)"); ok(max(lines) <= 44 and min(wide) >= 4, f"① {nm} 안내 한 줄 높이 {lines} · 화면 안 여백 {wide}")
            r = await E("""async()=>{ const T=HOUSE.TW, w=ms=>new Promise(r=>setTimeout(r,ms)), c=document.getElementById('t2Card'); const q=TW2.rec(); q.hn={}; localStorage.setItem('hyeng_proto_tw2',JSON.stringify(q)); const o=[]; HOUSE.twBuild('t2c'); TW2.reset(); for(let i=0;i<4;i++){ c.classList.remove('on'); TW2.enter(); await w(60); o.push(c.classList.contains('on')?1:0); await w(200); } const g=(T.signs||[]).filter(s=>s.userData.goal===10)[0]; TW2.padSpawn(10,true); await w(900); return [o, !!g, g&&g.visible, +T.pit.toFixed(2)]; }""")
            ok(r[0] == [1, 1, 1, 0], f"② {nm} 같은 함정 안내는 세 번까지만 {r[0]}"); ok(not r[1] and not r[2], f"② {nm} 쉼터 이름판이 없음 (v773 — 이름은 위쪽 알약에만)"); ok(r[3] >= .55, f"③ {nm} 카메라가 조금 위에서 {r[3]}")
            await E("()=>twLeave()"); await pg.wait_for_timeout(2600)
            await E("()=>{ HOUSE.TW.seed=null; HOUSE.TW.bot=false; HOUSE.twEnterGo('sky'); }")
            for _ in range(80):
                if await E("()=>HOUSE.place()==='tower' && HOUSE.TW.on && HOUSE.TW.mode==='sky'"): break
                await pg.wait_for_timeout(200)
            await pg.wait_for_timeout(500); h = await E("()=>{ const e=document.querySelector('.twHelp'), r=e.getBoundingClientRect(); return [Math.round(r.height), document.getElementById('toast').getBoundingClientRect().height|0]; }"); await pg.wait_for_timeout(3600)
            s = await E("()=>{ const P=HOUSE.TW.p; return (HOUSE.TW.signs||[]).filter(s=>s.userData.lane && s.visible && Math.hypot(s.position.x-P.x,(s.position.y-P.y)*1.5,s.position.z-P.z)<5).length; }")
            ok(h[0] <= 32 and h[1] <= 48, f"④ {nm} 예전 탑 안내 한 줄 {h}"); ok(s == 0, f"④ {nm} 옆 이름판이 비켜남 (남은 것 {s})")
            e2 = [e for e in errs if "ERR_" not in str(e) and "Failed to load" not in str(e)]; ok(not e2, f"{nm} 오류 없음 {e2[:2]}"); await ctx.close()
        # ⑤ 컬러팡
        ctx, pg, errs = await boot(br, 390, 844)
        await pg.evaluate("async()=>{ if(MG.need) await MG.need('card'); MG.enter('card',{}); }"); await pg.wait_for_function("()=>MG.on && MG.run && (MG.run.ready!==false)", timeout=60000); await pg.wait_for_timeout(1200)
        await pg.evaluate("()=>{ const b=[...document.querySelectorAll('#mgUI button')].find(e=>/^배우기|배우기/.test(e.innerText)); if(b) b.click(); }")
        r = None
        for _ in range(60):
            r = await pg.evaluate("()=>{ const c=document.querySelector('.cpCoach'); if(!c) return null; const b=c.getBoundingClientRect(); return [Math.round(b.left),Math.round(b.top),Math.round(b.right),Math.round(b.bottom),innerWidth,innerHeight,c.innerText]; }")
            if r: break
            await pg.wait_for_timeout(400)
        ok(bool(r) and r[3] - r[1] <= 46 and r[0] >= 0 and r[2] <= r[4] and not (r[1] < r[5] * .655 and r[3] > r[5] * .5), f"⑤ 컬러팡 배우기 말풍선 = 한 줄 · 가운데 카드(세로 50~65%) 안 가림 {r}")
        await ctx.close(); await br.close()
    print("BAD:", BAD); sys.exit(1 if BAD else 0)
asyncio.run(main())

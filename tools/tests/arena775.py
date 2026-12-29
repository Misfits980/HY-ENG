"""(v775) 💦 물총 아레나 — 노는 거리 채우기 — 사용자 「생각보다 물총아레나 재미가없어보인다」 · 「뭔가 더 채워져여하는느낌」 · 「총게임인데 뭔가 많이빠지고」
   ① 💧 물 채우기: 쏠 때마다 물병이 줄고 · 다 쓰면 1초 채우기(그동안 못 쏨) · 가만히 있으면 저절로 참 · 뿅망치는 안 씀
   ② 🎈 던지는 물풍선: 단추 크기·겹침(화면 넷) · 던지면 맞음 · 6초 쉬기 · 나는 안 젖음 · E 키 (그림 맞히기에서는 E 가 글자)
   ③ 🛢️ 터지는 물통: 맵마다 14개 · 막히지 않은 땅 · 나오는 자리/분수에서 떨어짐 · 쏘면 둘레가 흠뻑 · 나는 붕 뜨기만 · 줄줄이 · 다시 생김
   ④ 🎁 보급 상자: 맵마다 자리 넷 이상 · 모든 나오는 자리에서 걸어갈 수 있음 · 주우면 🌈 8초 → 원래 물총 · 무지개·물통·물풍선으로는 우승이 안 됨
   ⑤ 🔥 연속 2·3·4명 보상 · 🫧 방패는 60 만큼 막음
   ⑥ 👑 뿅망치 = 왕관 · 화살표 · 알림
   ⑦ 마구 하기: 맵 3 × 판 여러 번 → 오류 · 숫자 깨짐 · 맵 밖 · 상자 속 없음 · 판이 끝남
   ⑧ 다시 하기를 되풀이해도 장면에 조각이 안 쌓임 · 메뉴로 가면 상자·왕관 없음
   ⑨ 같이 하기(가짜 서버 두 대): 물통 = 두 화면에서 같이 터지고 맞은 사람 화면에서 젖음 → 쏜 사람이 다음 무기 · 보급 상자 = 같은 자리 · 한 사람만 가짐"""
import asyncio, sys, os
os.environ["HY_REAL3D"] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
import arena599, arena598
from playwright.async_api import async_playwright
bad = []
def ok(c, m):
    print(("OK  " if c else "BAD ") + m, flush=True)
    if not c: bad.append(m)
START = """(m)=>{ window.requestAnimationFrame=()=>1; const R=MG.run; const el=document.querySelector('#mgUI .puR'); if(el) el.remove(); document.getElementById('mgUI').classList.remove('aEnd'); if(R.MAPK!==m) R.setMap(m); R.SET.auto=0; R.SET.map=m; R.SET.diff='normal'; R.beginSolo(); let n=0; while((R.phase!=='play'||R.time.cd>0)&&n++<400) MG.step(.05,false); R.me.prot=0; window.__hush=()=>{ R.ACT.forEach(a=>{ if(a.bot){ a.alive=false; a.resp=999; a.G.visible=false; } }); }; return [R.phase, R.time.cd<=0]; }"""
async def solo(br):
    for W, H in ((820, 1180), (1180, 820), (844, 390), (390, 844)):
        nm = f"{W}×{H}"; first = W == 820
        ctx, P, errs = await arena599.boot(br, W, H); E = P.evaluate
        await E("()=>MG.enter('arena',{md:'gun'})"); await P.wait_for_function("()=>MG.on && MG.run && MG.run.demo && MG.run.demo.bk===7", timeout=60000)
        ok(await E("()=>!!MG.run.FUN") and await E(START, "pool") == ["play", True], f"{nm} 시작 · 새 묶음이 붙음")
        # ② 단추
        await P.wait_for_timeout(250); await E("()=>MG.step(.01,true)")
        r = await E("""()=>{ const g=s=>{ const e=document.querySelector('#mgUI [data-b='+s+']'), r=e.getBoundingClientRect(); return [r.left+r.width/2, r.top+r.height/2, r.width/2, r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight]; }; const b=g('bal'), O=['fire','jump','slide'].map(g); return [Math.round(b[2]*2), b[3], O.map(o=>Math.round(Math.hypot(o[0]-b[0],o[1]-b[1])-o[2]-b[2])), Math.round(b[0]-innerWidth/2)]; }""")
        ok(r[0] >= 48 and r[1] and min(r[2]) >= 0, f"② {nm} 물풍선 단추 {r[0]}px · 화면 안 · 쏘기/점프/슬라이드와 틈 {r[2]}px")
        if not first:
            await E("()=>{ const R=MG.run, F=R.FUN; F.supCall(1,.2); F.giveSuper(R.me,8); F.shield(R.me); for(let i=0;i<3;i++) MG.step(.02,i===2); }"); await P.wait_for_timeout(450)
            r = await E("""()=>{ const q=s=>{ const e=document.querySelector(s); if(!e) return null; const r=e.getBoundingClientRect(); return r.width? [r.left,r.top,r.right,r.bottom]:null; }; const hit=(a,b)=>a&&b&&!(a[2]<=b[0]||a[0]>=b[2]||a[3]<=b[1]||a[1]>=b[3]); const ev=q('#mgUI .aEv'), st=q('#mgUI .aSt'), cx=innerWidth/2, cy=innerHeight/2, C=[cx-40,cy-40,cx+40,cy+40], so=q('#mgUI .aSoak'); const B=['fire','jump','slide','bal'].map(b=>q('#mgUI [data-b='+b+']')); return [!hit(ev,C), !hit(ev,q('#mgUI .aTop')), !!st && !hit(st,so) && !B.some(b=>hit(b,st)), !!ev && ev[0]>=0 && ev[2]<=innerWidth]; }""")
            ok(all(r), f"② {nm} 알림 띠·상태 칸이 조준점·물길·단추를 안 가림 {r}")
            e = real_errs(errs) if "real_errs" in globals() else errs; ok(not e, f"{nm} 오류 없음 {e[:2]}"); await ctx.close(); continue
        # ① 물
        r = await E("""()=>{ const R=MG.run, F=R.FUN, me=R.me, I=MG.I; __hush(); me.wt=1; me.wi=0; R.vmSet(0); I.fire=1; let n0=me.fc|0, t=0; while(F.pump<=0 && t++<400) MG.step(1/60,false); const shots=(me.fc|0)-n0; MG.step(1/60,true); const lv=R.VM.children[0].userData.wlv, bot=lv?lv.w.scale.y:null; const f1=me.fc|0; for(let i=0;i<48;i++) MG.step(1/60,false); const lock=(me.fc|0)===f1; for(let i=0;i<20;i++) MG.step(1/60,false); const again=(me.fc|0)>f1; I.fire=0; me.wt=.3; for(let i=0;i<130;i++) MG.step(1/60,false); const idle=me.wt; me.wi=7; R.vmSet(7); me.wt=1; for(let i=0;i<5;i++){ me.cd=0; const e=new THREE.Vector3(me.p.x,me.p.y+1.48,me.p.z); R.fire(me,e,new THREE.Vector3(0,0,-1)); } return [shots, bot===null?null:+bot.toFixed(2), lock, again, +idle.toFixed(2), me.wt]; }""")
        ok(r[0] == 10 and r[1] is not None and r[1] < .1 and r[2] and r[3] and r[4] == 1 and r[5] == 1, f"① 물권총 {r[0]}발 → 물병이 빔({r[1]}) · 1초 못 쏨 → 다시 쏨 · 가만히 있으면 참({r[4]}) · 뿅망치는 안 씀 {r}")
        # ② 던지기
        r = await E("""()=>{ const R=MG.run, F=R.FUN, me=R.me, b=R.ACT.find(a=>a.bot); F.BAR.forEach(x=>{ x.on=false; x.t=999; }); me.p.set(0,0,22); me.v.set(0,0,0); me.yaw=0; me.pitch=0; me.soak=0; me.wi=0; b.alive=true; b.G.visible=true; b.soak=0; b.prot=0; b.sh=0; b.brain.think=99; b.brain.path=[]; F.bcd=0; MG.I.balP=1; MG.step(1/60,false); const n1=F.balN, cd=F.bcd; for(let i=0;i<75;i++){ b.p.set(0,0,9.5); b.v.set(0,0,0); MG.step(1/60,false); } const so=b.soak, ms=me.soak; MG.I.balP=1; MG.step(1/60,false); const n2=F.balN; for(let i=0;i<300;i++){ b.p.set(0,0,9.5); MG.step(1/60,false); } MG.I.balP=1; MG.step(1/60,false); return [n1>0, +cd.toFixed(1), Math.round(so), ms, n2===n1, F.balN===n1+1]; }""")
        ok(r[0] and r[1] > 5.5 and r[2] >= 25 and r[3] == 0 and r[4] and r[5], f"② 던지면 12m 앞 상대가 젖음({r[2]}) · 6초 쉬기 동안 안 던져짐 → 다시 됨 · 나는 안 젖음 {r}")
        # ③④ 맵마다
        for m in ("pool", "sand", "toy"):
            await E(START, m); r = await E("""()=>{ const R=MG.run, F=R.FUN, V=THREE.Vector3; const bad=F.BAR.filter(b=>R.groundY(b.x,b.z)>.01 || R.BOX.some(q=>q.y0<1&&q.y1>.1&&Math.hypot(Math.max(q.x0-b.x,0,b.x-q.x1),Math.max(q.z0-b.z,0,b.z-q.z1))<.5) || R.SPAWN.some(s=>Math.hypot(s[0]-b.x,s[1]-b.z)<2) || R.PADS.some(s=>Math.hypot(s[0]-b.x,s[1]-b.z)<1.8)).length; let gap=99; F.BAR.forEach((a,i)=>F.BAR.forEach((b,j)=>{ if(j<i) gap=Math.min(gap,Math.hypot(a.x-b.x,a.z-b.z)); })); const no=[]; F.SPOT.forEach((s,k)=>R.SPAWN.forEach((q,j)=>{ const p=R.path({p:new V(q[0],0,q[1])}, s[0], s[1]); const e=p[p.length-1]; if(!e || Math.hypot(e[0]-s[0],e[1]-s[1])>1) no.push([k,j]); })); return [F.BAR.length, bad, +gap.toFixed(1), F.SPOT.length, no.length, F.crowdN, F.BALLS.length]; }""")
            ok(r[0] == 14 and r[1] == 0 and r[2] > 2.3 and r[3] >= 4 and r[4] == 0 and r[5] > 25 and r[6] == 4, f"③④ {m}: 물통 {r[0]}개(나쁜 자리 {r[1]} · 가장 가까운 둘 {r[2]}m) · 보급 자리 {r[3]}곳 모두 걸어감(못 가는 길 {r[4]}) · 관중 {r[5]} · 공 {r[6]}")
        await E(START, "pool")
        r = await E("""()=>{ const R=MG.run, F=R.FUN, me=R.me, V=THREE.Vector3; __hush(); let b=null, at=null; for(const c of F.BAR){ for(let k=0;k<16&&!at;k++){ const a=k*.3927, x=c.x+Math.sin(a)*7, z=c.z+Math.cos(a)*7; if(Math.abs(x)<23&&Math.abs(z)<23&&R.groundY(x,z)<.01&&R.sees(new V(x,1.48,z),new V(c.x,.6,c.z))) { at=[x,z]; b=c; } } if(at) break; } const [B1,B2]=R.ACT.filter(a=>a.bot); [B1,B2].forEach((t,i)=>{ t.alive=true; t.G.visible=true; t.soak=0; t.sh=0; t.prot=0; t.brain.think=99; t.p.set(b.x+(i?9:1.2),0,b.z); }); me.p.set(at[0],0,at[1]); me.v.set(0,0,0); me.wi=0; me.kills=0; R.streak=0; me.cd=0; me.wt=1; const e=new V(me.p.x,1.48,me.p.z), d=new V(b.x,.6,b.z).sub(e).normalize(); R.fire(me,e,d); const off=!b.on, so=[Math.round(B1.soak),B1.alive,Math.round(B2.soak)], wi=me.wi, ms=me.soak; for(let i=0;i<60*12;i++) MG.step(1/60,false); const off2=!b.on; for(let i=0;i<60*3;i++) MG.step(1/60,false); return [off, so, wi, ms, off2, b.on]; }""")
        ok(r[0] and r[1][1] is False and r[1][2] == 0 and r[2] == 1 and r[3] == 0 and r[4] and r[5], f"③ 물통을 쏨 → 곁의 상대 흠뻑 → 다음 무기 · 9m 밖은 안 젖음 · 나는 안 젖음 · 13초 뒤 다시 {r}")
        r = await E("""()=>{ const R=MG.run, F=R.FUN, me=R.me; __hush(); F.BAR.forEach(b=>{ b.on=true; b.k=1; }); const a=F.BAR[0], c=F.BAR[1], ox=c.x, oz=c.z; c.x=a.x+2.5; c.z=a.z; me.p.set(a.x-1.2,0,a.z); me.v.set(0,0,0); me.soak=0; me.onG=true; F.boom(0,me); const up=me.v.y; let y=0; for(let i=0;i<30;i++){ MG.step(1/60,false); y=Math.max(y,me.p.y); } const ch=!c.on; c.x=ox; c.z=oz; return [+up.toFixed(1), +y.toFixed(1), me.soak, ch]; }""")
        ok(r[0] > 6 and r[1] > 1 and r[2] == 0 and r[3], f"③ 내가 쏜 물통 곁 = {r[1]}m 붕 뜸(안 젖음) · 옆 물통도 줄줄이 {r}")
        # ④ 보급 상자
        r = await E("""()=>{ const R=MG.run, F=R.FUN, me=R.me; __hush(); me.wi=3; R.vmSet(3); me.su=0; F.supCall(5,.3); for(let i=0;i<60*4;i++) MG.step(1/60,false); const land=F.SP.st; me.p.copy(F.SP.p); me.v.set(0,0,0); MG.step(1/60,false); const su=me.su, w=R.wpn(me).nm, gun=R.VM.userData.wi; me.wt=.5; const e=new THREE.Vector3(me.p.x,me.p.y+1.48,me.p.z); me.cd=0; R.fire(me,e,new THREE.Vector3(0,.3,-1).normalize()); const free=me.wt; for(let i=0;i<60*8.3;i++) MG.step(1/60,false); return [land, +su.toFixed(1), w, gun, free, me.su, R.wpn(me).nm, R.VM.userData.wi]; }""")
        ok(r[0] == 2 and r[1] > 7.5 and r[2] == "무지개 물대포" and r[3] == 6 and r[4] == .5 and r[5] == 0 and r[6] == "연발 물총" and r[7] == 3, f"④ 3초 만에 떨어짐 → 주움 = 무지개 8초(물 안 씀) → 다시 연발 물총 {r}")
        r = await E("""()=>{ const R=MG.run, me=R.me, out=[]; const V=R.ACT.filter(a=>a.bot); [-1,-2,-3].forEach((wi,i)=>{ me.wi=7; const t=V[i]; t.alive=true; t.soak=0; t.sh=0; t.prot=0; R.hurt(t,200,me,wi,false,me.p); out.push([t.alive, me.wi, R.time.over]); }); const t=V[3]; t.alive=true; t.soak=0; t.prot=0; t.sh=0; R.hurt(t,200,me,7,false,me.p); return [out, R.time.over]; }""")
        ok(all(x == [False, 7, False] for x in r[0]) and r[1], f"④ 뿅망치 단계: 물통·물풍선·무지개로는 우승 안 됨 · 뿅망치로 맞히면 우승 {r}")
        # ⑤ 연속
        await E(START, "pool"); await P.wait_for_timeout(1900)
        await E(START, "pool"); r = await E("""()=>{ const R=MG.run, F=R.FUN, me=R.me, B=R.ACT.filter(a=>a.bot), out=[]; R.streak=0; me.sh=0; me.spT=0; F.bcd=5; for(let i=0;i<4;i++){ const t=B[i]; t.alive=true; t.soak=0; t.prot=0; t.sh=0; R.hurt(t,200,me,0,false,me.p); out.push([me.sh|0, me.spT>0, me.su>0, +F.bcd.toFixed(0), (document.querySelector('#mgUI .tMd .m')||{}).textContent||'']); } me.su=0; me.alive=true; me.prot=0; me.sh=60; me.soak=0; R.D.dm=1; R.hurt(me,40,B[5],0,false,null); const a=[me.sh,me.soak]; R.hurt(me,40,B[5],0,false,null); return [out, a, [me.sh, me.soak]]; }""")
        o = r[0]; ok(o[0][:3] == [0, False, False] and o[1][0] == 60 and "방울 방패" in o[1][4] and o[2][1] and o[2][3] == 0 and o[3][2] and "무지개" in o[3][4], f"⑤ 2명 = 방패 · 3명 = 신발+물풍선 · 4명 = 무지개 {o}")
        ok(r[1] == [20, 0] and r[2] == [0, 20], f"⑤ 방패 60 → 40 맞고 20 남음 → 또 40 = 20 만 젖음 {r[1:]}")
        # ⑥ 왕관
        r = await E("""()=>{ const R=MG.run, B=R.ACT.filter(a=>a.bot); B.forEach(a=>{ a.wi=0; }); MG.step(1/60,false); R.time.t+=3; const k=B[2]; k.alive=true; k.G.visible=true; k.wi=7; for(let i=0;i<3;i++) MG.step(1/60,i===2); const m=document.querySelectorAll('#mgUI .aMk')[1]; return [document.querySelector('#mgUI .aEv').textContent, m.classList.contains('on')]; }""")
        ok("Sam" in r[0] and "뿅망치" in r[0] and r[1], f"⑥ Sam 이 뿅망치 → 알림 · 왕관 화살표 {r}")
        # ⑦ 마구 하기
        for m in ("pool", "sand", "toy"):
            for sd in (1, 2):
                await E(START, m)
                r = await E("""(sd)=>{ const R=MG.run, I=MG.I; let s=sd*7919; const rn=()=>(s=s*16807%2147483647)/2147483647; let nan=0,out=0,ins=0,n=0,mx=0; const fin=x=>typeof x==='number'&&isFinite(x); for(let i=0;i<30*320 && !R.time.over;i++){ n++; if(i%9===0){ I.mx=rn()*2-1; I.my=rn()*1.6-.4; I.fire=rn()<.7?1:0; } I.lx=(rn()-.5)*60; I.ly=(rn()-.5)*8; if(rn()<.03) I.jumpP=1; if(rn()<.03) I.slideP=1; if(rn()<.02) I.balP=1; MG.step(1/30,i%300===0); for(const a of R.ACT){ if(!fin(a.p.x)||!fin(a.p.y)||!fin(a.p.z)||!fin(a.soak)||!fin(a.v.x)) nan++; if(!a.alive) continue; if(Math.abs(a.p.x)>25||Math.abs(a.p.z)>25||a.p.y<-.01||a.p.y>16) out++; if(R.BOX.some(b=>a.p.x>b.x0+.02&&a.p.x<b.x1-.02&&a.p.z>b.z0+.02&&a.p.z<b.z1-.02&&a.p.y+.9>b.y0&&a.p.y<b.y1-.3)) ins++; } R.FUN.BALLS.forEach(b=>{ if(!fin(b.p.x)||!fin(b.v.y)) nan++; }); mx=Math.max(mx,R.FUN.BAR.filter(b=>!b.on).length); } I.fire=0; I.mx=I.my=0; return [nan,out,ins,R.time.over,Math.round(R.time.t),mx]; }""", sd)
                ok(r[:3] == [0, 0, 0] and r[3], f"⑦ {m} 마구 {sd}: 숫자 깨짐·맵 밖·상자 속 0 · {r[4]}초에 끝남 · 한때 터져 있던 물통 {r[5]} {r}")
        # ⑧ 되풀이
        n = []
        for _ in range(4):
            await E("()=>{ MG.run.time.over=false; }"); await E(START, "pool"); n.append(await E("()=>{ const R=MG.run; for(let i=0;i<200;i++) MG.step(1/30,i===199); let c=0; R.scene.traverse(()=>c++); return c; }"))
        ok(max(n[1:]) - min(n[1:]) < 60, f"⑧ 판을 되풀이해도 장면 조각 수 {n}")
        await E("()=>{ const R=MG.run; R.FUN.supCall(9,.1); R.time.over=true; R.FUN.reset(); }"); r = await E("()=>[MG.run.FUN.SG.visible, MG.run.FUN.SP.st]"); ok(r == [False, 0], f"⑧ 새 판 = 보급 상자 치움 {r}")
        e = [x for x in errs]; ok(not e, f"{nm} 오류 없음 {e[:3]}"); await ctx.close()
async def co(br):
    cA, A, eA = await arena598.boot(br, "포포", "AAAA2"); cB, B, eB = await arena598.boot(br, "민수", "BBBB3"); P2 = [A, B]
    await A.evaluate("()=>document.querySelector('#mgUI .mgRoomP [data-mk]').click()"); await A.wait_for_timeout(600)
    for _ in range(14):
        await arena598.steps([B], 2, .8); r = await B.evaluate("()=>document.querySelectorAll('#mgUI .mgRoomP [data-j]').length")
        if r: break
    await B.evaluate("()=>document.querySelector('#mgUI .mgRoomP [data-j]').click()"); await B.wait_for_timeout(600); await arena598.steps(P2, 8)
    await A.evaluate("()=>document.querySelector('#mgUI .mgRoomP [data-st]').click()"); await A.wait_for_timeout(400); await arena598.steps(P2, 5)
    for sh in (5200, 5300):
        for x in P2: await x.evaluate("(s)=>{ TWN8.test=(TWN8.test||0)+s; }", sh)
        await arena598.steps(P2, 6)
    r = [await x.evaluate("()=>[MG.run.NETR.phase, MG.run.ACT.length, JSON.stringify(MG.run.FUN.BAR.map(b=>[b.x,b.z])), JSON.stringify(MG.run.FUN.SPOT)]") for x in P2]
    ok(r[0][0] == r[1][0] == "play" and r[0][1] == r[1][1] == 6 and r[0][2:] == r[1][2:], f"⑨ 두 화면 모두 여섯 명 · 물통·보급 자리가 똑같음 {[q[:2] for q in r]}")
    for x in P2: await x.evaluate("()=>{ const R=MG.run; R.D.dm=0; R.D.bvb=0; R.ACT.forEach(a=>{ a.bct=1e9; a.wantS=false; if(a.bot){ a.brain.abW=1e9; } }); }")
    await B.evaluate("()=>{ const R=MG.run, b=R.FUN.BAR[2]; R.me.p.set(b.x+1,0,b.z); R.me.v.set(0,0,0); R.me.prot=0; R.me.soak=0; }"); await arena598.steps(P2, 8, .02)
    await A.evaluate("()=>{ const R=MG.run; R.me.p.set(0,1.6,2); R.me.wi=0; R.me.kills=0; R.FUN.boom(2, R.me); }"); await arena598.steps(P2, 10, .05)
    r = [await A.evaluate("()=>[MG.run.FUN.BAR[2].on, MG.run.me.kills, MG.run.me.wi]"), await B.evaluate("()=>[MG.run.FUN.BAR[2].on, MG.run.me.alive, MG.run.me.deaths|0]")]
    ok(r[0] == [False, 1, 1] and r[1] == [False, False, 1], f"⑨ A 가 물통을 쏨 → B 화면에서도 터지고 B 흠뻑 → A 다음 무기 {r}")
    for x in P2: await x.evaluate("()=>{ TWN8.test=(TWN8.test||0)+14000; }")
    await arena598.steps(P2, 6, .05); r = [await x.evaluate("()=>{ const S=MG.run.FUN.SP; return [S.st, S.id, S.p.toArray()]; }") for x in P2]
    ok(r[0][0] and r[0][1:] == r[1][1:], f"⑨ 보급 상자 = 두 화면 같은 때 같은 자리 {r}")
    for x in P2: await x.evaluate("()=>{ MG.run.ACT.forEach(a=>{ if(a.bot){ a.alive=false; a.resp=99; } }); for(let i=0;i<40;i++) MG.step(.1,false); }")   # 봇이 먼저 주워 가지 않게
    await A.evaluate("()=>{ const R=MG.run; R.me.alive=true; R.me.p.copy(R.FUN.SP.p); R.me.v.set(0,0,0); MG.step(.02,false); }"); await arena598.steps(P2, 10, .03)
    r = [await A.evaluate("()=>[MG.run.me.su>0, MG.run.FUN.SP.st]"), await B.evaluate("()=>[MG.run.FUN.SP.st, MG.run.PEER['AAAA2'].su, MG.run.me.su>0]")]
    ok(r[0] == [True, 0] and r[1] == [0, 1, False], f"⑨ A 가 주움 → B 화면에서도 사라지고 A 가 무지개로 보임 {r}")
    await A.evaluate("()=>{ const R=MG.run; R.FUN.bcd=0; MG.I.balP=1; MG.step(.01,false); }"); r = 0
    for _ in range(25):   # 소식이 건너오는 시간(진짜 시계)을 기다림 — B 는 조금씩만 흘려 보냄
        await arena598.steps(P2, 1, .01); r = max(r, await B.evaluate("()=>MG.run.BAL.length"))
        if r: break
        await B.wait_for_timeout(120)
    ok(r >= 1, f"⑨ A 가 던진 물풍선이 B 화면에서도 날아감 {r}")
    ok(not eA and not eB, f"⑨ 오류 없음 {(eA + eB)[:3]}"); await cA.close(); await cB.close()
async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"], proxy={"server": "http://127.0.0.1:9", "bypass": "127.0.0.1,localhost"})
        if "co" not in sys.argv: await solo(br)
        if "solo" not in sys.argv: await co(br)
        await br.close()
    print("\nBAD: %d" % len(bad)); [print("BAD", b) for b in bad]; sys.exit(1 if bad else 0)
if __name__ == "__main__": asyncio.run(main())

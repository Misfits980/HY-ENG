"""(v776) 💦 물총 아레나 갈아엎기 — 사용자 「입장화면부터 게임UI까지 한번싹갈아엎고」 · 「잡는건 여전해야해」 · 「이거 오류가 많을거가 은데?」
   ① 입장 화면: 단추가 모두 화면 안 · 가려지지 않음 · 놀이/맵/봇 실력/장비/캐릭터를 고르면 저장되고 진짜로 바뀜 · 처음 온 아이 = 연습장 권함(한 번)
   ② 팀 대결: 4 대 4 · 우리 편은 안 젖음 · 점수 · 메달 · 뿅망치 · 필살기 두 가지 · 30명이면 끝 · 코인·기록·단계
   ③ 「한 판 더」 다섯 번 = 앞 판 것이 하나도 안 남음(크기·풍선·편·점수·멈춤) · 놀이를 바꿔도
   ④ 1 대 1 = 둘 · 먼저 다섯 번 · 무기 사다리 = 여덟 · 새 순위 화면
   ⑤ 오른쪽 단추 여섯이 어떤 화면·크기에서도 안 겹침 (전: 던지기가 쏘기를 14px 덮음) · 레이더와도
   ⑥ 화면을 돌려도 입장·끝 화면이 다시 섬 · 제목 글꼴에 빠진 글자 없음
   ⑦ 아홉 판 해도 그래픽 자원이 안 쌓임
   ⑧ 내 화면의 팔 = 고른 캐릭터 · 물은 달리든 돌든 총구에서 · 총을 거꾸로 안 듦  ⑨ 담장 밖으로 안 나감  ⑩ 30점 막대"""
import asyncio, sys, os, subprocess
os.environ["HY_REAL3D"] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from fakefb import fake
from playwright.async_api import async_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
VIS = """()=>[...document.querySelectorAll('.J button')].map(b=>{ const r=b.getBoundingClientRect(), t=document.elementFromPoint(r.left+r.width/2, r.top+r.height/2); return [b.dataset.k||b.className, r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1, !!t&&(b===t||b.contains(t)), Math.round(Math.min(r.width,r.height))]; }).filter(q=>!q[1]||!q[2]||q[3]<38)"""
GO = """()=>{ let n=0; const R=MG.run; while((R.phase!=='play'||R.time.cd>0)&&n++<600) MG.step(.05,false); MG.step(.02,true); return [R.phase, R.ACT.length, R.PT.on, R.PT.duel]; }"""
GAP = """()=>{ const B=['.mgB[data-b=fire]','.mgB[data-b=bal]','.mgB[data-b=slide]','.mgB[data-b=jump]','.pHam','.pUlt','.pMap'].map(s=>{ const e=document.querySelector('#mgUI '+s), r=e.getBoundingClientRect(); return [s,(r.left+r.right)/2,(r.top+r.bottom)/2,r.width/2, r.left>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1]; }).filter(b=>b[3]>0); let m=1e9,w=''; for(let i=0;i<B.length;i++) for(let j=0;j<i;j++){ const g=Math.hypot(B[i][1]-B[j][1],B[i][2]-B[j][2])-B[i][3]-B[j][3]; if(g<m){ m=g; w=B[i][0]+B[j][0]; } } return [Math.round(m), w, B.every(b=>b[4]), Math.round(Math.min(...B.map(b=>b[3]*2))), B.length]; }"""

async def main():
    bad = []; errs = []
    def ok(c, m):
        print(("OK  " if c else "BAD ") + m, flush=True)
        if not c: bad.append(m)
    ok(subprocess.run([sys.executable, os.path.join(ROOT, "tools", "juice-font.py"), "--check"], capture_output=True).returncode == 0, "⑥ 제목 글꼴에 빠진 글자 없음")
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        async def boot(W, H, kills=0):
            ctx = await br.new_context(viewport={"width": W, "height": H}, device_scale_factor=1, has_touch=True, service_workers="block"); P = await ctx.new_page(); P.on("pageerror", lambda e: errs.append(str(e)[:200])); P.on("console", lambda m: errs.append(m.text[:160]) if m.type == "warning" and m.text.startswith(("arena", "stage", "pod", "award", "MG")) else None)
            await P.route("**/*", fake); await P.goto(ORIGIN + "proto/house.html?isle=1&perf=off"); await P.wait_for_timeout(300)
            await P.evaluate("(k)=>{ localStorage.setItem('hyeng_proto_code', JSON.stringify('AAAA5')); localStorage.setItem('hyeng_nick','토토'); localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99})); localStorage.removeItem('hyeng_proto_arenaset'); }", kills)
            await P.reload(); await P.wait_for_timeout(1800)
            await P.evaluate("(k)=>{ if(k){ const r=store('hyeng_proto_mg')||{}; r.t=r.t||{}; r.t.arena={kills:k, play:3}; store('hyeng_proto_mg', r); } MG.enter('arena',{}); }", kills); await P.wait_for_function("()=>MG.on && MG.run && MG.run.ACT && document.querySelector('.J')", timeout=60000); await P.wait_for_timeout(900)
            await P.evaluate("()=>{ window.requestAnimationFrame=()=>1; for(let i=0;i<4;i++) MG.step(.03,i>2); }"); return ctx, P
        for W, H in ((1180, 820), (820, 1180), (390, 844), (844, 390), (740, 360)):
            ctx, P = await boot(W, H, 30); E = P.evaluate; nm = f"{W}×{H}"; C = lambda k: P.evaluate("(k)=>{ const b=document.querySelector('.J [data-k=\"'+k+'\"]'); if(!b) return 0; b.click(); for(let i=0;i<3;i++) MG.step(.03,i>1); return 1; }", k)
            bads = {}; bads["입장"] = await E(VIS)
            for k in ("kit", "look", "mode"):
                await C(k); bads[k] = await E(VIS)
                if k == "kit": await C("tab1"); bads["tab1"] = await E(VIS); await C("tab2")
                await C("back")
            ok(not any(bads.values()), f"① {nm} 단추가 모두 화면 안 · 안 가려짐 · 38px 넘음 { {k: v for k, v in bads.items() if v} }")
            await C("m-team") if await C("mode") else None; await C("go"); r = await E(GO); ok(r == ["play", 8, True, False], f"② {nm} 팀 대결 시작 {r}")
            g = [];
            for bs in (0, 1, 2):
                await E("(b)=>{ const u=document.getElementById('mgUI'); u.classList.remove('aBs0','aBs1','aBs2'); u.classList.add('aBs'+b); }", bs); g.append(await E(GAP))
            ok(all(x[0] >= 4 and x[2] and x[3] >= 48 and x[4] == 7 for x in g), f"⑤ {nm} 단추 사이 틈 {[x[0] for x in g]}px · 가장 작은 {[x[3] for x in g]}px")
            await E("()=>{ const R=MG.run; R.PT.sc[0]=0; R.time.left=.02; R.me.tpt=3; R.PT.sum(); for(let i=0;i<20;i++) MG.step(.03,false); }"); await P.wait_for_timeout(2000); await E("()=>{ for(let i=0;i<4;i++) MG.step(.03,i>2); }")
            e = await E(VIS); t = await E("()=>{ const q=s=>{ const r=document.querySelector('.J '+s).getBoundingClientRect(); return [r.left,r.top,r.right,r.bottom]; }, hit=(a,b)=>!(a[2]<=b[0]+1||a[0]>=b[2]-1||a[3]<=b[1]+1||a[1]>=b[3]-1); const L=['.hd','.scr','.cd','.bt','.ln'].map(q); let n=0; for(let i=0;i<L.length;i++) for(let j=0;j<i;j++) if(hit(L[i],L[j])) n++; return [document.querySelector('.J .hd').textContent, n, L.every(r=>r[0]>=-2&&r[2]<=innerWidth+2&&r[3]<=innerHeight+2)]; }")
            ok(t[0] == "승리!" and t[1] == 0 and t[2] and not e, f"② {nm} 끝 화면 안 겹침 · 화면 안 {t} {e}")
            await P.set_viewport_size({"width": H, "height": W}); await P.wait_for_timeout(200); r = await E("()=>{ for(let i=0;i<8;i++) MG.step(.03,true); const R=MG.run, v=R.scene.children.filter(o=>o.visible).length; const B=R.lobSp(); const c=R.cam.position; return Math.hypot(c.x-B[0], c.z-B[2]); }"); ok(r < 16, f"⑥ {nm} 돌려도 끝 무대 앞에 카메라 {r:.1f}m")
            await ctx.close()
        # ── 고르기 · 규칙 (패드 하나)
        ctx, P = await boot(1180, 820, 0); E = P.evaluate; C = lambda k: P.evaluate("(k)=>{ const b=document.querySelector('.J [data-k=\"'+k+'\"]'); if(!b) return 0; b.click(); for(let i=0;i<3;i++) MG.step(.03,i>1); return 1; }", k)
        SETV = "()=>JSON.parse(localStorage.getItem('hyeng_proto_arenaset')||'{}')"
        await C("go"); r = await E("()=>[MG.run.phase, [...document.querySelectorAll('#mgUI .aCard [data-go]')].map(b=>b.dataset.go).join()]"); ok(r == ["menu", "prac,now"], f"① 처음 온 아이 = 연습장 권함 {r}")
        await E("()=>document.querySelector('#mgUI .aCard [data-go=now]').click()"); r = await E(GO); ok(r[0] == "play", f"① 바로 시작도 됨 {r}")
        await E("()=>{ document.querySelector('#mgUI .aPzB').click(); }"); r = await E("()=>{ const t=MG.run.time.left; for(let i=0;i<20;i++) MG.step(.05,false); return [MG.run.time.left===t, MG.run.PT.hammer(), MG.run.PT.ult(MG.run.me)]; }"); ok(r == [True, False, False], f"② 멈춘 동안 시간도 뿅망치도 필살기도 안 됨 {r}")
        await E("()=>document.querySelector('#mgUI .aCard [data-go=set]').click()"); await E("()=>document.querySelector('#mgUI .aCard [data-s=tps][data-v=\"1\"]').click()"); r = await E("()=>MG.run.PT.third"); await E("()=>document.querySelector('#mgUI .aCard [data-s=tps][data-v=\"0\"]').click()"); ok(r and not await E("()=>MG.run.PT.third"), "② 판 중에 「보는 자리」를 바꾸면 바로 바뀜")
        await E("()=>document.querySelector('#mgUI .aCard [data-go=pz]').click()"); await E("()=>document.querySelector('#mgUI .aCard [data-go=menu]').click()"); await P.wait_for_timeout(700); await E("()=>{ for(let i=0;i<4;i++) MG.step(.03,i>2); }")
        await C("go"); r = await E("()=>[MG.run.phase, !!document.querySelector('#mgUI .aCardW.on')]"); ok(r == ["intro", False], f"① 권함은 한 번만 {r}"); await E(GO); await E("()=>{ document.querySelector('#mgUI .aPzB').click(); document.querySelector('#mgUI .aCard [data-go=menu]').click(); }"); await P.wait_for_timeout(700); await E("()=>{ for(let i=0;i<4;i++) MG.step(.03,i>2); }")
        await C("mode"); await C("map-toy"); await C("df-hard"); await C("m-boss"); r1 = await E("()=>!!document.querySelector('.J.Jm')"); await C("m-duel"); await C("kit"); await C("it-snipe"); await C("tab1"); await C("it-xshield"); await C("tab2"); await C("it-balloon"); await C("ok")
        s = await E(SETV); r = await E("()=>[MG.run.MAPK, document.querySelector('.J .md h2').textContent, document.querySelector('.J .md small').textContent]"); ok(r1 and [s.get(k) for k in ("map", "diff", "mode", "kit", "thr", "ult")] == ["toy", "hard", "duel", "snipe", "xshield", "balloon"] and r[0] == "toy" and "1 대 1" in r[1] and "장난감" in r[2], f"① 고른 것이 저장되고 맵도 바뀜 · 대왕 문어는 안 들어가짐 {r}")
        await C("look"); await C("sk-n"); a = await E("()=>[MG.run.me.sk, document.querySelector('.J .go').textContent.trim()]"); await C("sk-d"); b = await E("()=>[MG.run.me.sk, MG.run.skinK(MG.run.me)]"); ok(a[0] is None and "5단계" in a[1] and b == ["d", "d"], f"① 잠긴 캐릭터 = 미리 보기만 · 열린 것은 골라짐 {a} {b}"); await C("ok")
        await C("go"); r = await E(GO); q = await E("()=>{ const R=MG.run; return [R.WP[R.me.wi].k, R.ACT.map(a=>a.tm).join(), R.ACT[1].bk.k!=='d', document.querySelector('.mgB[data-b=bal] img').src.includes('xshield'), document.querySelector('.pUlt img').src.includes('balloon')]; }"); ok(r == ["play", 2, True, True] and q == ["snipe", "0,1", True, True, True], f"④ 1 대 1 = 둘 · 고른 장비로 {r} {q}")
        r = await E("""()=>{ const R=MG.run, b=R.ACT[1], o=[]; for(let i=0;i<5;i++){ b.alive=true; b.prot=0; b.soak=0; b.sh=0; R.hurt(b,150,R.me,4,false,R.me.p); o.push(R.PT.sc.join(':')); for(let k=0;k<3;k++) MG.step(.03,false); } return [o, R.time.over]; }"""); ok(r[1] and r[0][-1] in ("5:0", "7:0") , f"④ 먼저 다섯 번이면 끝 {r}")
        c0 = await E("()=>TECO.coins()"); await P.wait_for_timeout(2000); r = await E("()=>{ for(let i=0;i<3;i++) MG.step(.03,i>1); const t=(store('hyeng_proto_mg')||{}).t.arena; return [document.querySelector('.J .hd').textContent, document.querySelector('.J .ln').textContent, t.kills, t.win, t.play]; }"); ok(r[0] == "승리!" and "+15" in r[1] and r[2] == 5 and r[3] == 1, f"② 코인 · 기록 · 단계가 남음 {r}")
        await C("lob"); await P.wait_for_timeout(700); await E("()=>{ for(let i=0;i<4;i++) MG.step(.03,i>2); }"); await C("mode"); await C("m-team"); await C("go"); await E(GO)
        # ── 팀 대결 규칙
        r = await E("""()=>{ const R=MG.run, me=R.me, P=R.PT, F=R.ACT.filter(a=>a!==me&&a.tm===0), X=R.ACT.filter(a=>a.tm===1); F.forEach(f=>{ f.prot=0; R.hurt(f,200,me,3,false,me.p); }); const fr=F.every(f=>f.alive&&f.soak===0); X.forEach(x=>{ x.prot=0; x.sh=0; }); const k0=me.pg; R.hurt(X[0],150,me,3,true,me.p); return [fr, P.sc.slice(), me.kills, Object.keys(P.medals).sort().join(), me.pg>k0, X[0].fg, me.wi]; }"""); ok(r[0] and r[1] == [1, 0] and "head" in r[3] and "first" in r[3] and r[4] and r[5] == 1, f"② 우리 편은 안 젖음 · 점수 · 메달 · 필살기 칸 · 물총은 그대로 {r}")
        r = await E("""()=>{ const R=MG.run, me=R.me, P=R.PT, x=R.ACT.find(a=>a.tm===1&&a.alive); R.ACT.forEach(a=>{ if(a.bot){ a.brain.react=99; } }); x.p.set(me.p.x-Math.sin(me.yaw)*2, me.p.y, me.p.z-Math.cos(me.yaw)*2); x.prot=0; x.soak=50; x.sh=0; const h=P.hammer(), h2=P.hammer(); let n=0; while(x.alive&&n++<30) MG.step(.02,false); const k=me.kills; for(let i=0;i<40;i++) MG.step(.02,false); return [h, h2, x.alive, k, P.medals.ham, P.hamV, R.VM.visible||!me.alive]; }"""); ok(r[0] and not r[1] and not r[2] and r[4] == 1 and r[5] == 0 and r[6], f"② 뿅망치 = 젖은 상대는 바로 흠뻑 · 이어서는 못 씀 · 물총으로 돌아옴 {r}")
        r = await E("""()=>{ const R=MG.run, me=R.me, P=R.PT; me.alive=true; me.pg=1; me.su=0; const u=P.ult(me); for(let i=0;i<60;i++) MG.step(.03,false); const b=R.BAL.length; R.SET.ult='xrain'; me.alive=true; me.pg=1; const v=P.ult(me), s=me.su; return [u, v, s>5, me.pg]; }"""); ok(r[0] and r[1] and r[2], f"② 필살기 둘 다 됨 (소나기 · 무지개) {r}")
        r = await E("""()=>{ const R=MG.run, me=R.me, f=R.ACT.find(a=>a!==me&&a.tm===0), x=R.ACT.find(a=>a.tm===1); [f,x].forEach(a=>{ a.alive=true; a.G.visible=true; a.brain.think=99; a.brain.path=[]; }); me.alive=true; const O=[]; for(const d of [1.2,6]){ [f,x].forEach((a,i)=>{ a.p.set(me.p.x-Math.sin(me.yaw)*d+i*.4, me.p.y, me.p.z-Math.cos(me.yaw)*d); a.v.set(0,0,0); }); MG.step(.01,false); O.push([f.bk.mat.opacity, x.bk.mat.opacity]); } return O; }"""); ok(r[0][0] < .5 and r[0][1] == 1 and r[1] == [1, 1], f"② 눈앞의 우리 편은 비침 · 상대와 먼 우리 편은 그대로 {r}")
        # ── (12-29) 「캐릭터 손이 왜 저거야」 · 「물총이 총에서 나오는게 아닌거같은 느낌」 · 「30점 먼저따기」
        r = await E("""()=>{ const R=MG.run, me=R.me, o={}; me.alive=true; R.PT.third=false; const k0=me.sk; for(const k of R.BKS){ me.sk=k; for(const w of [0,1,2,3,4,6,7]){ me.su=0; me.wi=w; R.vmSet(w); MG.step(.02,false); const a=R.armOf(); if(a!==k) o[k+w]=a; } } me.sk=k0; me.wi=3; R.vmSet(3); MG.step(.02,false); return o; }"""); ok(r == {}, f"⑧ 여덟 캐릭터 × 일곱 물총 = 내 화면의 팔도 고른 캐릭터 {r}")
        r = await E("""()=>{ const R=MG.run, me=R.me, V=THREE.Vector3; let m=0, n=0, gap=0; R.ACT.forEach(a=>{ if(a.bot){ a.brain.react=99; a.cd=99; } }); for(const w of [0,1,3,6]) for(const run of [0,1]){ me.alive=true; me.soak=0; me.su=0; me.wi=w; R.vmA.sw=1; R.vmSet(w); R.STR.length=0; for(let i=0;i<26;i++){ me.p.set(run?-6+i*.25:0, 0, 12); me.v.set(run?8:0,0,0); me.yaw=i*.05*run; me.pitch=0; if(me.cd<=0){ me.wt=1; R.fire(me, new V(me.p.x,1.45,me.p.z), new V(-Math.sin(me.yaw),0,-Math.cos(me.yaw)), null); } MG.step(.033,i%9===0); const z=R.muzzle(me).clone().project(R.cam); let h=0; for(const s of R.STR) if(s.by===me && s.hd>0){ h=1; const a=s.a.clone().project(R.cam); m=Math.max(m, Math.hypot(a.x-z.x,a.y-z.y)); n++; } if((w===3||w===6) && i>4 && !h) gap++; } } return [+m.toFixed(3), n, gap]; }"""); ok(r[0] < .02 and r[1] > 80 and r[2] == 0, f"⑧ 서 있든 달리며 돌든 물줄기 시작 = 총구 (어긋남 {r[0]} · 잰 것 {r[1]}) · 이어 쏘면 안 끊김 {r[2]}")
        r = await E("""()=>{ const R=MG.run, V=THREE.Vector3, bad=[]; const b=R.ACT.find(a=>a.bot&&a.alive); for(const w of [0,1,2,3,4,6]){ b.alive=true; b.G.visible=true; b.wi=w; b.su=0; const g=b.gun; R.gunModel(g,w,true); for(let i=0;i<3;i++) MG.step(.02,false); const H=g.children[0]; H.updateWorldMatrix(true,false); const u=new V(0,1,0).transformDirection(H.matrixWorld), f=new V(0,0,-1).transformDirection(H.matrixWorld), d=new V(-Math.sin(b.yaw),0,-Math.cos(b.yaw)), t=R.gunTip(g,false), mz=R.muzzle(b); if(u.y<.8 || f.dot(d)<.8 || t.distanceTo(mz)>1.2 || Math.hypot(t.x-b.p.x,t.z-b.p.z)>1.6) bad.push([w,+u.y.toFixed(2),+f.dot(d).toFixed(2),+t.distanceTo(mz).toFixed(2)]); } return bad; }"""); ok(r == [], f"⑧ 남들도 물총을 똑바로(물통이 위) 앞으로 들고 총구에서 쏨 {r}")
        r = await E("""()=>{ const R=MG.run, me=R.me, o=[]; for(const [x,z,vx,vz] of [[20,0,30,0],[-20,3,-30,0],[4,20,0,30],[4,-20,0,-30]]){ me.alive=true; me.p.set(x,6,z); me.v.set(vx,9,vz); let m=0; for(let i=0;i<60;i++){ MG.step(.03,false); m=Math.max(m,Math.abs(me.p.x),Math.abs(me.p.z)); } o.push(+m.toFixed(1)); } return o; }"""); ok(all(x < 25 for x in r), f"⑨ 담장보다 높이 튀어 올라도 밖으로 안 나감 {r}")
        r = await E("""()=>{ const R=MG.run; R.ACT.forEach(a=>{ a.tpt=0; }); R.me.tpt=12; R.ACT.find(a=>a.tm===1).tpt=3; R.PT.sum(); MG.step(.05,false); const q=s=>document.querySelector('#mgUI '+s); return [q('.sB.a b').textContent, q('.sB.a .fl').style.transform, q('.sB.b .fl').style.transform, q('.sM small').textContent, q('.sB.my em').textContent, q('.sB.b em').textContent]; }"""); ok(r == ["12", "scaleX(0.4)", "scaleX(0.1)", "30점 먼저!", "우리 팀", "상대 팀"], f"⑩ 점수 막대가 30점까지 참 {r}")
        r = await E("""()=>{ const R=MG.run; R.me.tpt=29; R.PT.sum(); const x=R.ACT.find(a=>a.tm===1); x.alive=true; x.prot=0; x.sh=0; x.stkT=0; R.hurt(x,150,R.me,3,false,R.me.p); const on=x.fg; return [R.time.over, R.PT.sc[0]>=30, on, x.bk.g.scale.x]; }"""); ok(r[0] and r[1], f"② 30명이면 끝 {r}")
        await P.wait_for_timeout(2000)
        # ── 한 판 더 × 5 (끝나는 순간 날던 상대·풍선·멈춤이 다음 판에 안 남음)
        L = []
        for i in range(5):
            if i: await E("""()=>{ const R=MG.run, x=R.ACT.find(a=>a.tm===1), me=R.me; me.alive=true; me.pg=1; R.PT.ult(me); for(let i=0;i<9;i++) MG.step(.03,false); x.alive=true; x.prot=0; x.sh=0; R.PT.hammer(); R.hurt(x,200,me,3,false,me.p); for(let i=0;i<19;i++) MG.step(.03,false); R.time.left=.01; MG.step(.03,false); MG.step(.03,false); }"""); await P.wait_for_timeout(2000)
            await C("again"); r0 = await E(GO)
            L.append(await E("""()=>{ const R=MG.run, P=R.PT; return [R.ACT.length===8, R.ACT.every(a=>a.alive&&a.soak===0&&!a.fg&&(!a.bk||Math.abs(a.bk.g.scale.x-.667)<.08)), P.sc.join()==='0,0', R.BAL.length===0, R.me.pg===0, !(R.me.su>0), P.hamT<=0, R.time.left>148, !document.getElementById('mgUI').classList.contains('aEnd'), R.ACT.filter(a=>a.tm===0).length===4, !document.querySelector('.J')]; }"""))
        ok(all(all(x) for x in L), f"③ 「한 판 더」 다섯 번 · 앞 판 것이 안 남음 {[ [i for i,v in enumerate(x) if not v] for x in L]}")
        # ── 무기 사다리
        await E("()=>{ MG.run.time.left=.01; MG.step(.03,false); MG.step(.03,false); }"); await P.wait_for_timeout(2000); await C("lob"); await P.wait_for_timeout(700); await E("()=>{ for(let i=0;i<4;i++) MG.step(.03,i>2); }"); await C("mode"); await C("m-gun"); await C("go"); r = await E(GO)
        q = await E("()=>{ const R=MG.run, b=R.ACT[1]; b.prot=0; b.sh=0; R.hurt(b,150,R.me,0,false,R.me.p); const v=e=>{ const c=getComputedStyle(document.querySelector('#mgUI '+e)); return c.display!=='none'; }; return [R.me.wi, R.ACT.some(a=>a.tm!=null), v('.pHam')&&document.querySelector('.pHam').offsetWidth>0, v('.aTop')]; }"); ok(r == ["play", 8, False, False] and q == [1, False, False, True], f"④ 무기 사다리 = 여덟 · 적시면 다음 물총 · 팀 것은 안 남음 {r} {q}")
        await E("()=>{ const R=MG.run; R.me.wi=7; R.vmSet(7); const b=R.ACT.find(a=>a.bot&&a.alive); b.prot=0; b.sh=0; R.hurt(b,200,R.me,7,false,R.me.p); }"); await P.wait_for_timeout(2300); r = await E("()=>{ for(let i=0;i<4;i++) MG.step(.03,i>2); return [document.querySelector('.J .hd').textContent, document.querySelectorAll('.J .rk>div').length, MG.run.pod&&MG.run.pod.n, !document.querySelector('.puR')]; }"); ok(r == ["우승!", 6, 3 if r[2] == 3 else r[2], True] and r[2] >= 3, f"④ 새 순위 화면 + 시상대 {r}")
        # ── 쌓임
        await C("lob"); await P.wait_for_timeout(700); G = []
        for i in range(9):
            await E("(m)=>{ for(let i=0;i<4;i++) MG.step(.03,i>2); MG.run.SET.mode=m; document.querySelector('.J [data-k=go]').click(); }", ["team", "duel", "gun"][i % 3]); await E(GO); await E("()=>{ const R=MG.run; for(let i=0;i<120;i++) MG.step(.05,i%30===0); R.time.left=.01; for(let i=0;i<3;i++) MG.step(.03,false); }"); await P.wait_for_timeout(2100); await E("()=>{ for(let i=0;i<3;i++) MG.step(.03,i>1); }"); await C("lob"); await P.wait_for_timeout(500); G.append(await E("()=>{ for(let i=0;i<4;i++) MG.step(.03,true); return [renderer.info.memory.geometries, renderer.info.memory.textures]; }"))
        ok(G[-1][0] <= G[2][0] + 6 and G[-1][1] <= G[2][1] + 3, f"⑦ 아홉 판 해도 안 쌓임 {G[2]} → {G[-1]}")
        await C("exit"); await P.wait_for_timeout(900); ok(await E("()=>!MG.on && !document.querySelector('.J') && !document.getElementById('mgUI')"), "⑦ 나가면 화면이 깨끗함"); await ctx.close()
        ok(not errs, f"오류 없음 {errs[:4]}"); await br.close()
    print(("BAD %d" % len(bad)) if bad else "ALL OK"); sys.exit(1 if bad else 0)
asyncio.run(main())

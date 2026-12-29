"""(v714) 🔌 오락실 친구끼리 끊김 — 사용자: 「마이타운 물총아레나 애들끼리 할 때 서로 툭툭 끊기는 현상」 → 「고쳐 보자 오락실 안에 게임들」
   ① MG.track: 늦게 온 옛 자리 버림 · 들쭉날쭉 와도 한 프레임에 건너뛰는 양이 작음 · 서 있다 움직이기 · 튄 자리는 서서히 메움
   ② MG.liveSync / MG.room 받기: Firebase 계속 받기(put/patch/null) 그대로 맞춤 · 받기가 살아 있으면 방 전체 GET 안 함
   ③ 계속 받기가 안 되는 곳(503) → 예전 받기로 · 하나 끝나야 다음(겹친 GET 0) · 내 칸 PUT 동시에 3개까지
   ④ 물총 아레나 둘이 같이 (가짜 계속 받기): 방 만들기 → 들어가기 → 시작 → 친구 모습이 따라옴 · 오류 없음
      (v753 P3-3) 따라옴 = 「튄 거리」(B 화면의 한 프레임 움직임 − A 진짜 움직임) 최대 ≤0.2m · 95% ≤0.08m — 그림 간격(rAF)과 상관없음 · rAF 간격도 남김
   ⑤ 얼굴 사진(4줄 팡 · 컬러팡 · 그림 맞히기)은 표정이 바뀔 때만 다시 그림"""
import asyncio, sys, os, json
os.environ["HY_REAL3D"]="1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
import fakefb
from fakefb import fake
from playwright.async_api import async_playwright

CNT={"get":0, "conc":0, "maxc":0, "put":0, "pconc":0, "pmax":0, "iget":0}
async def counting(r):
    u=r.request.url
    if ("firebasedatabase.app" in u) and "/hy/day/i5" in u and "fes=1" not in u and r.request.method=="GET": CNT["iget"]+=1   # (v753) 섬 친구 2초 받기
    if ("firebasedatabase.app" in u) and "/hy/day/mgs" in u and "fes=1" not in u and "text/event-stream" not in (r.request.headers.get("accept") or ""):
        m=r.request.method
        if m=="GET" and "/p/" not in u:
            CNT["get"]+=1; CNT["conc"]+=1; CNT["maxc"]=max(CNT["maxc"], CNT["conc"])
            try:
                await asyncio.sleep(.12); return await fake(r)
            finally: CNT["conc"]-=1
        if m=="PUT" and "/p/" in u:
            CNT["put"]+=1; CNT["pconc"]+=1; CNT["pmax"]=max(CNT["pmax"], CNT["pconc"])
            try:
                await asyncio.sleep(.25); return await fake(r)
            finally: CNT["pconc"]-=1
    return await fake(r)

FAKE_ES="""(()=>{ class FES{ constructor(url){ this.url=url; this.readyState=0; this.L={}; this.first=true; this.closed=false; this.onerror=null; window.__fesN=(window.__fesN||0)+1; (window.__fesL=window.__fesL||[]).push(this); setTimeout(()=>this.run(), 30); }
    addEventListener(k,f){ (this.L[k]=this.L[k]||[]).push(f); } close(){ this.closed=true; this.readyState=2; }
    emit(k,m){ (this.L[k]||[]).forEach(f=>{ try{ f({data:JSON.stringify(m)}); }catch(e){} }); }
    async run(){ this.readyState=1; while(!this.closed){ let d=null; try{ const r=await fetch(this.url+(this.url.indexOf('?')>=0?'&':'?')+'fes=1', {cache:'no-store'}); d=await r.json(); }catch(e){} if(this.closed) break; this.diff(d); await new Promise(r=>setTimeout(r,40)); } }
    diff(d){ const J=x=>JSON.stringify(x===undefined?null:x); if(this.first){ this.first=false; this.prev=JSON.parse(J(d)); this.emit('put',{path:'/',data:d}); return; }
      const P=this.prev||{}, N=d||{}; if(!d && this.prev){ this.emit('put',{path:'/',data:null}); this.prev=null; return; }
      new Set([...Object.keys(P),...Object.keys(N)]).forEach(k=>{ const a=P[k], b=N[k]; if(J(a)===J(b)) return;
        if(a && b && typeof a==='object' && typeof b==='object' && !Array.isArray(a) && !Array.isArray(b) && k!=='h'){ new Set([...Object.keys(a),...Object.keys(b)]).forEach(kk=>{ if(J(a[kk])!==J(b[kk])) this.emit('put',{path:'/'+k+'/'+kk, data:b[kk]===undefined?null:b[kk]}); }); }
        else this.emit('put',{path:'/'+k, data:b===undefined?null:b}); });
      this.prev=JSON.parse(J(d)); } }
  window.EventSource=FES; })();"""

async def main():
    bad=[]; errs=[]
    def ok(c,m):
        print(("OK  " if c else "BAD ")+m, flush=True)
        if not c: bad.append(m)
    async with async_playwright() as p:
        br=await p.chromium.launch(args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        async def boot(nick, code, es, route=counting):
            ctx=await br.new_context(viewport={"width":480,"height":320}, device_scale_factor=1)
            if es: await ctx.add_init_script(FAKE_ES)
            pg=await ctx.new_page(); pg.set_default_timeout(150000); pg.on("pageerror", lambda e: errs.append(nick+": "+str(e)[:200]))
            await pg.route("**/*", route); await pg.goto(ORIGIN+"proto/house.html?isle=1&perf=off"); await pg.wait_for_timeout(300)
            await pg.evaluate("([n,c])=>{ localStorage.setItem('hyeng_proto_code', JSON.stringify(c)); localStorage.setItem('hyeng_nick', n); localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99})); }", [nick, code])
            await pg.reload(); await pg.wait_for_timeout(2400); return ctx, pg
        async def to_isle(pg):   # (v753 P3-1) 오락실 문은 섬에 있음 → 섬에 들어가 섬 친구 받기(VLN)가 켜진 뒤 게임에 들어감
            if await pg.evaluate("()=>HOUSE.place()") != "isle": await pg.evaluate("()=>ISLE.enter()")
            for _ in range(600):
                try:
                    if await pg.evaluate("()=>HOUSE.place()==='isle' && !HOUSE.trip().busy && VLN.on"): return True
                except Exception: pass
                await pg.wait_for_timeout(250)
            return False
        # ── ① 따라가기 (한 페이지에서 계산만)
        cT,T=await boot("시험","TT714",False)
        r=await T.evaluate("""()=>{ const out={}; let s=7; const rnd=()=>{ s=(s*9301+49297)%233280; return s/233280; };
            /* 친구가 5m/s 로 달림 · 0.1초마다 보냄 · 도착은 60~250ms + 가끔 0.7초 · 순서 바뀜도 */
            const T=MG.track(), arr=[]; for(let i=0;i<80;i++){ const st=1e6+i*100, lat=rnd()<.06?700:60+rnd()*190; arr.push([st+lat+5e5, st, [i*.5, 0, 0, 0]]); } arr.sort((a,b)=>a[0]-b[0]);
            let ai=0, last=null, maxStep=0, back=0, n=0; for(let now=arr[0][0]; now<arr[arr.length-1][0]+400; now+=16.7){ while(ai<arr.length && arr[ai][0]<=now){ T.push(arr[ai][1], arr[ai][2], arr[ai][0]); ai++; }
              const v=T.smooth(now, [0,0,0,1]); if(v && last){ const d=v[0]-last; if(ai>6){ maxStep=Math.max(maxStep, Math.abs(d)); if(d<-.02) back++; n++; } } if(v) last=v[0]; }
            out.maxStep=+maxStep.toFixed(3); out.back=back; out.n=n;
            /* 옛것 버림 */ const T2=MG.track(); T2.push(2000,[1,0,0,0],1000); T2.push(1900,[9,0,0,0],1010); out.old=T2.b.length;
            /* 서 있다 움직이기: 2초 쉬고 다시 → 사이에 「그 자리」 점 */ const T3=MG.track(); T3.push(1000,[0,0,0,0],0); T3.push(1100,[0,0,0,0],100); T3.push(3100,[1,0,0,0],2100); out.hold=T3.b.length;
            /* 달리다 늦게 온 것은 그대로 잇기 */ const T4=MG.track(); T4.push(1000,[0,0,0,0],0); T4.push(1100,[.5,0,0,0],100); T4.push(1700,[3.5,0,0,0],700); out.run=T4.b.length;
            return out; }""")
        ok(r["maxStep"]<0.3 and r["back"]<=2 and r["n"]>300, f"① 들쭉날쭉·순서 바뀜·0.7초 늦음에도 한 프레임 건너뜀 {r['maxStep']}m 아래 (5m/s = 0.083m/프레임) · 뒤로 감 {r['back']} {r}")
        ok(r["old"]==1 and r["hold"]==4 and r["run"]==3, f"① 옛것 버림 · 쉬었다 움직이면 그 자리 점 · 달리다 늦은 건 그대로 {r}")
        r=await T.evaluate("""()=>{ const R={path:'/x', d:null}, S=MG.liveSync(R,'ME'); S.setAt('/', {h:{n:'a'}, p:{A:{x:1}}}); S.setAt('/p/B', {x:2}); S.setAt('/h', {st:5}, true); S.setAt('/p/A', null); S.setAt('/b', [[1,2],[3,4]]); S.setAt('/b/1', [5,6]); S.setAt('/e/ME/q1', {k:'hit'});
            return JSON.stringify(R.d); }""")
        ok(r=='{"h":{"n":"a","st":5},"p":{"B":{"x":2}},"b":[[1,2],[5,6]],"e":{"ME":{"q1":{"k":"hit"}}}}', f"② 계속 받기 맞춤 (put · patch · 지움 · 배열) {r}")
        await cT.close()
        # ── ③ 계속 받기 없음(503) → 예전 받기 · 겹침 없음
        cA,A=await boot("포포","AAAA2",False); cB,B=await boot("민수","BBBB3",False)
        for x in (A,B): await to_isle(x)
        async def coop(A,B):
            await A.evaluate("()=>MG.enter('arena',{md:'gun',mode:'co', diff:'easy', quick:1})"); await B.evaluate("()=>MG.enter('arena',{md:'gun',mode:'co', diff:'easy', quick:1})"); await A.wait_for_timeout(1800)
            await A.evaluate("()=>document.querySelector('#mgUI .mgRoomP [data-mk]').click()"); await A.wait_for_timeout(1500)
            for _ in range(40):
                if await B.evaluate("()=>document.querySelectorAll('#mgUI .mgRoomP [data-j]').length"): break
                await B.wait_for_timeout(300)
            await B.evaluate("()=>document.querySelector('#mgUI .mgRoomP [data-j]').click()"); await B.wait_for_timeout(2500)
            await A.evaluate("()=>document.querySelector('#mgUI .mgRoomP [data-st]').click()")
            for _ in range(140):
                ph=[await x.evaluate("()=>MG.run.NETR && MG.run.NETR.phase") for x in (A,B)]
                if ph==["play","play"]: return True
                await A.wait_for_timeout(250)
            return False
        for k in CNT: CNT[k]=0
        st=await coop(A,B)
        await A.wait_for_timeout(3000)
        net=[await x.evaluate("()=>MG.run.NETR.net()") for x in (A,B)]
        ok(st and all(n["dead"] and not n["stream"] for n in net) and CNT["get"]>10 and CNT["maxc"]<=2, f"③ 계속 받기가 막힌 곳 = 예전 받기 · 겹친 GET 최대 {CNT['maxc']} (두 기기 합) · GET {CNT['get']} {net}")
        ok(CNT["pmax"]<=6 and CNT["put"]>5, f"③ 내 칸 PUT 동시에 기기마다 3개까지 (두 기기 합 최대 {CNT['pmax']}) · PUT {CNT['put']}")
        # (v753 P3-1) 오락실 게임 안 = 섬 친구 받기 멈춤 (HOUSE.vlPause) — 2초 받기도 안 함
        i0=CNT["iget"]; await A.wait_for_timeout(4500); vp=[await x.evaluate("()=>[VLN.on, VLN.paused, !!VLN.es]") for x in (A,B)]
        ok(all(v==[True,True,False] for v in vp) and CNT["iget"]-i0==0, f"③ 게임 안 = 섬 친구 받기 멈춤 (vlPause) {vp} · 섬 2초 받기 {CNT['iget']-i0}번")
        for x in (A,B): await x.evaluate("()=>MG.exit()")
        await cA.close(); await cB.close()
        # ── ④ 가짜 계속 받기 → GET 없이 같이 놀기 · 친구가 따라옴
        cA,A=await boot("포포","AAAA5",True); cB,B=await boot("민수","BBBB6",True)
        for x in (A,B): await to_isle(x)
        for k in CNT: CNT[k]=0
        st=await coop(A,B)
        g0=CNT["get"]
        for x in (A,B): await x.evaluate("()=>{ renderer.render=()=>{}; }")   # 그리기 끔 (느린 swiftshader) — 계산·받기는 그대로
        await A.wait_for_timeout(8500)   # 소개 끝
        # (v753 P3-3) A 는 x0+3·sin(πt/2) 로 왔다 갔다 (최고 4.71m/s) — 시계는 두 페이지가 같은 Date.now() (예전 performance.now() 는 페이지마다 0 이 달라 B 가 A 의 진짜 자리를 못 셈)
        #   A 는 보호(prot) 를 켜 둠: 봇 물총에 젖어 다시 나오면(spawn) 진짜 순간이동이라 B 화면에서 몇 m 건너뜀 → 「그물 때문에 튐」 과 섞이지 않게 (S7a 에서 12번 중 1번 4.9m)
        d=await A.evaluate("()=>{ const me=MG.run.me, x0=me.p.x, t0=Date.now(); window.__drv=setInterval(()=>{ me.p.x=x0+3*Math.sin((Date.now()-t0)/1000*Math.PI/2); me.v.set(0,0,0); me.prot=9; }, 16); return [x0, t0]; }")
        # 튄 거리 = B 화면에서 A 가 한 프레임에 움직인 양 − 그 프레임 동안 A 가 진짜 움직인 양(3·sin 식) → 그림 간격(rAF)과 상관없음 (예전 「한 프레임 최대 < 0.35m」 은 간격 16.7ms 면 진짜 움직임만 0.08m · 80ms 면 0.38m 라 흔들림)
        r=await B.evaluate("""([ms, x0, t0])=>new Promise(res=>{ const R=MG.run, X=t=>x0+3*Math.sin((t-t0)/1000*Math.PI/2), L=[], J=[], G=[]; let lp=null, lt=0, DN=0; const T0=performance.now();
            const f=()=>{ const a=Object.values(R.PEER)[0], now=Date.now(), pn=performance.now(); if(lt) G.push(pn-lt); lt=pn;
              if(a && a.alive){ const x=a.p.x; L.push(x); if(lp) J.push(Math.max(0, Math.abs(x-lp[0])-Math.abs(X(now)-X(lp[1])))); lp=[x, now]; } else { lp=null; DN++; }
              if(pn-T0<ms) requestAnimationFrame(f); else { const q=(A,p)=>{ if(!A.length) return null; const S=A.slice().sort((a,b)=>a-b); return S[Math.min(S.length-1, Math.floor(p*S.length))]; }, r3=v=>v==null?null:+v.toFixed(3), r1=v=>v==null?null:+v.toFixed(1);
                res({n:L.length, dead:DN, jumpMax:r3(J.length?Math.max(...J):null), jumpP95:r3(q(J,.95)), span:+(Math.max(...L)-Math.min(...L)).toFixed(2), rafMean:r1(G.reduce((a,b)=>a+b,0)/Math.max(1,G.length)), rafP95:r1(q(G,.95)), rafMax:r1(G.length?Math.max(...G):null)}); } };
            requestAnimationFrame(f); })""", [5000, d[0], d[1]])
        net=[await x.evaluate("()=>MG.run.NETR.net()") for x in (A,B)]
        ok(st and all(n["stream"] for n in net), f"④ 계속 받기로 방 만들기·들어가기·시작 {net}")
        FESN="()=>[VLN.paused, (window.__fesL||[]).filter(e=>!e.closed && /\\/hy\\/day\\/i5/.test(e.url)).length, (window.__fesL||[]).filter(e=>!e.closed).length]"
        fe=[await x.evaluate(FESN) for x in (A,B)]
        ok(all(v[0] and v[1]==0 for v in fe), f"④ (v753) 같이 하기 중 섬 친구 계속 받기 닫힘 [멈춤, 섬, 열린 것 모두] {fe}")
        ok(CNT["get"]-g0<=2, f"④ 노는 동안 방 전체 GET 안 함 (계속 받기) {CNT['get']-g0}")
        # (v753 P3-3) 기준 = 튄 거리 최대 ≤0.2m · 95% ≤0.08m (notes/S7a.md)
        #   · S1 바탕 숫자(move753 ⑤ 아레나 · 같은 식 · 10초) 최대 0.105 · 95% 0.03 → 짐작 0.12 였지만, 이 컴퓨터(다른 담당과 같이 돎)에서 5초 창 25번 재 보니 최대 0.046~0.137 (0.12 넘음 2번) → 0.12 면 열에 한 번쯤 흔들림
        #     이 시험 자체(내 칸 PUT 을 0.25초 늦춤 → 더 들쭉날쭉)는 3번 최대 0.119·0.137·0.121 · 95% 0.053·0.053·0.055
        #   · 계산 흉내(tools/plan753/helpers/P3/jump_sim.js: 진짜 MG.track vs 예전 lerp(dt×12) 「툭툭」 · 8초 × 20번) MG.track 최대 0.05~0.15 · 95% ≤0.05 / 예전 lerp 최대 0.10~0.47(가운데 0.35) · 95% 0.11~0.16
        #     → 최대 0.2 는 흔들림 없이 「툭툭」 대부분을 잡고, 95% 0.08 이 나머지(최대가 작게 나온 lerp)를 잡음 · 예전 지표 「한 프레임 최대 <0.35」 는 진짜 움직임(16.7ms 면 0.08m · 80ms 면 0.38m)이 섞여 rAF 간격 따라 흔들렸음
        ok(r["n"]>100 and r["span"]>4 and r["jumpMax"] is not None and r["jumpMax"]<=0.2 and r["jumpP95"]<=0.08, f"④ B 화면의 A 가 왔다 갔다 따라옴 · 튄 거리(한 프레임 움직임 − A 진짜 움직임) 최대 {r['jumpMax']}m ≤0.2 · 95% {r['jumpP95']}m ≤0.08 · rAF 간격 평균 {r['rafMean']}ms 95% {r['rafP95']} 최대 {r['rafMax']} {r}")
        await A.evaluate("()=>clearInterval(__drv)")
        for x in (A,B): await x.evaluate("()=>MG.exit()")
        await A.wait_for_timeout(800)
        fe=[await x.evaluate(FESN) for x in (A,B)]
        ok(all((not v[0]) and v[1]==1 for v in fe), f"④ (v753) 나오면 섬 친구 받기 다시 1개 {fe}")
        r=await A.evaluate("()=>window.__fesN")
        await cA.close(); await cB.close()
        # ── ⑤ 얼굴 사진
        cC,C=await boot("포포","CCCC7",False)
        await C.evaluate("()=>MG.enter('c4',{go:'normal'})"); await C.wait_for_timeout(2500)
        for _ in range(40):   # (v741) 봇이 먼저면 「생각 중」 표정이 바뀌어 다시 그림(정상) → 내 차례 · 떨어지는 알 없을 때부터 잼 (v740 도 3번 중 2번 실패하던 흔들림)
            if await C.evaluate("()=>{ const R=MG.run; return !!(R && R.turn===R.me && !R.falling && !R.over); }"): break
            await C.wait_for_timeout(250)
        await C.wait_for_timeout(1200)
        r=await C.evaluate("""()=>new Promise(res=>{ const rn=renderer, o=rn.render; let n=0; rn.render=function(sc){ if(sc && sc!==MG.run.scene && sc.children && sc.children.some(c=>c.isGroup)) n++; return o.apply(this, arguments); }; setTimeout(()=>{ rn.render=o; res(n); }, 1500); })""")
        ok(r<=1, f"⑤ 4줄 팡 얼굴 사진: 표정이 그대로면 다시 안 그림 (1.5초에 {r}번 · 예전 8프레임마다)")
        await C.evaluate("()=>MG.exit()"); await C.wait_for_timeout(800)
        await C.evaluate("()=>MG.enter('card',{quick:1, mode:'solo'})"); await C.wait_for_timeout(3500)
        r=await C.evaluate("""()=>new Promise(res=>{ const rn=renderer, o=rn.render; let n=0; rn.render=function(sc){ if(sc && sc!==MG.run.scene && sc.children && sc.children.some(c=>c.isGroup)) n++; return o.apply(this, arguments); }; setTimeout(()=>{ rn.render=o; res(n); }, 1500); })""")
        px=await C.evaluate("()=>{ const c=document.querySelector('#mgUI .cpPor canvas'); if(!c) return -1; const g=c.getContext('2d'), d=g.getImageData(0,0,c.width,c.height).data; let n=0; for(let i=3;i<d.length;i+=4) if(d[i]>0) n++; return n; }")
        ok(r<=1 and px>200, f"⑤ 컬러팡 얼굴 사진: 그려져 있고({px}점) 표정 그대로면 다시 안 그림 ({r}번)")
        await cC.close()
        await br.close()
    ok(not real_errs(errs), f"페이지 오류 없음 {real_errs(errs)[:3]}")
    print("\n결과:", "모두 통과" if not bad else f"{len(bad)}개 실패"); sys.exit(1 if bad else 0)
asyncio.run(main())

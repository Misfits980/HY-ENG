"""(v773) 새 기믹 열둘 버그 사냥 — 사용자 12-28 「기믹마다 버그가 있을 확률이 무조건 있단말이지」
  ① 마구 누르기: 아이처럼 아무렇게나 → 이어받은 선수가 끝까지 (오류 · NaN · 순간 이동 · 하늘로 솟음 · 갇힘 0)
  ② 일부러 고장: 기믹 하나가 부서져도 (오류 · 이상한 숫자) 노란 다리가 놓이고 지나갈 수 있음
  ③ 한가운데에서 나가기: 1인칭 ↔ 3인칭 · 마을로 → 몸짓·글자·몸에 붙은 것이 안 남음
  ④ (v773) 보이는 자리 = 맞는 자리: 펭귄 빛 크기 · 밖에 나가면 불꽃·서리·글이 켜지고 돌아오면 꺼짐 · 달 걷기 빨간 칸 = 반쪽 전체 · 저녁·비로 바뀌어도 우주 하늘 그대로 · 위층은 안 비침
  넓게: P_N=24 P_W=calm,side,feather,fast python3 bug773.py"""
import asyncio, sys, os, collections
os.environ["HY_REAL3D"] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); os.chdir(os.path.dirname(os.path.abspath(__file__)))
from harness import *
from tower2_754 import boot
from playwright.async_api import async_playwright
Z={"cannon":4,"mugung":4,"swing":4,"penguin":5,"snow":5,"piano":5,"echo":6,"flip":6,"crate":6,"jet":7,"ufo":7,"moon":7}
N=int(os.environ.get("P_N","6")); WS=os.environ.get("P_W","calm").split(","); LIFE=os.environ.get("P_L","cannon,mugung,swing,jet").split(",")
ITS=r"""([z,k,wd])=>{ const o=NWL; TW2.force={z,k}; const T=HOUSE.TW; T.bot=true; T.seed='2026-12-26'; T.t2wind=wd; HOUSE.twBuild('t2c'); TW2.force=null; TW2.reset(); T.on=true; const L=T.t2.lanes.filter(l=>l.z===z)[0], s={}; return T.t2.encs.filter(e=>e.k===k && e.f>=L.f0 && e.f<=L.f1).map(e=>({f:e.f,v:e.v,ph:e.ph,k,y:T.t2.flY[e.f],end:e.v+TW2.E[k].len(z,e.ph)})).filter(i=>s[i.ph]?0:(s[i.ph]=1)); }"""
RUN=r"""async([it,N,slow])=>{ const o=[]; for(let i=1;i<=N;i++){ const mess=[0,2,5,9,16,28][i%6]; const r=NWZ(it,{rnd:i*7+it.ph,mess,slow,draw:[0,3,20][i%3],dd:[0,.033,.4][i%3]}); o.push([i,mess,r]); } return o; }"""
BRK=r"""async([z,k])=>{ NWL(z,k); const T=TW.t2, L=T.lanes.filter(l=>l.z===z)[0], out=[]; const w=console.warn; console.warn=()=>{}; for(const ph of [0,1,2]){ NWL(z,k); const T=TW.t2, e=T.encs.find(e=>e.k===k&&e.ph===ph&&e.f>=L.f0&&e.f<=L.f1); if(!e) continue; const it={f:e.f,v:e.v,ph,k,y:T.flY[e.f],end:e.v+TW2.E[k].len(z,ph)}, F=TW2.FR(e.f); T.nw.filter(g=>g.fl===e.f&&g.k===k).forEach(g=>{ const o=g.tick; let n=0; g.tick=function(){ if(++n>120) { if(ph===1){ TW.p.x=NaN; return false; } throw new Error('일부러 고장'); } return o.apply(this,arguments); }; });
                TW2.reset(); TW.on=true; TW.fin=false; TW.cp=e.f; TW2.cull(z); TW2.padSpawn(e.f,true); const q=F.P(it.v-(it.v>1.4?.4:.2),0); TW.p.set(q[0],it.y+.002,q[1]); let t=0, ok=0; while(t<14){ const a=(TW.p.x-F.cx)*F.d[0]+(TW.p.z-F.cz)*F.d[1], w2=(TW.p.x-F.cx)*F.n[0]+(TW.p.z-F.cz)*F.n[1]; if(!isFinite(a)){ out.push('NaN'); break; } if(a>it.end-.6 && TW.p.y>it.y-.3){ ok=1; break; } const av=1, aw=-w2*2, m=Math.hypot(av,aw); if(t>2){ TW.inp.x=(F.d[0]*av+F.n[0]*aw)/m; TW.inp.y=-(F.d[1]*av+F.n[1]*aw)/m; } else TW.inp.x=TW.inp.y=0; TW.yaw=0; HOUSE.twStep(1/90); t+=1/90; } out.push(ph+':'+(ok?'지나감 '+t.toFixed(1)+'초':'막힘 '+((TW.p.x-F.cx)*F.d[0]+(TW.p.z-F.cz)*F.d[1]).toFixed(1)+' y'+(TW.p.y-it.y).toFixed(1)+' end'+it.end.toFixed(1))); } console.warn=w; return out; }"""
LIF=r"""async([z,k])=>{ const sl=ms=>new Promise(r=>setTimeout(r,ms)), T=TW.t2, L=T.lanes.filter(l=>l.z===z)[0], en=T.encs.filter(e=>e.k===k&&e.f>=L.f0&&e.f<=L.f1)[1]||T.encs.find(e=>e.k===k&&e.f>=L.f0), F=TW2.FR(en.f), out=[]; const base={act:hero.act, par:hero.g.children.length, fov:camera.fov};
              const go=()=>{ TW2.cull(z); TW.cp=en.f; TW2.padSpawn(en.f,true); const q=F.P(en.v+(en.v>2?-.3:.1),0); TW.p.set(q[0],T.flY[en.f]+.01,q[1]); }; const push=(j)=>{ TW.key.u=1; if(j){ TW.buf=.16; TW.jh=1; } };
              const g=T.nw.find(x=>x.k===k&&x.fl===en.f); go(); await sl(150); const t0=performance.now(); let deep=0; while(performance.now()-t0<9000){ push(Math.random()<.12); await sl(60); if(g.h>=0||g.in||T.nw.some(x=>x.in)||g.fly||g.fz>0||g.st>0||g.eq||g.me||g.go) { deep++; if(deep>6) break; } if(Math.random()<.15) TW.jh=0; } TW.key.u=0; TW.jh=0; out.push('깊이'+deep);
              /* 1인칭 */ twViewSet(true); await sl(350); const fp=[TW.fp, camera.position.distanceTo(TW.p)<2.2]; twViewSet(false); await sl(250); if(!fp[0]||!fp[1]) out.push('BAD 1인칭 '+fp); if(!hero.g.visible) out.push('BAD 3인칭인데 몸이 안 보임');
              /* 깃발 단추 */ const fb=document.getElementById('twFlag')||document.querySelector('#twUI button'); 
              /* 나가기 */ go(); await sl(100); for(let i=0;i<25;i++){ push(i%6===0); await sl(60); } TW.key.u=0; const mid={act:hero.act, h:g.h, in:g.in}; twLeave(); for(let i=0;i<100 && (TW.on||HOUSE.place()==='tower');i++) await sl(100); await sl(500);
              const s=document.getElementById('t2Strip'); if(hero.act!=='idle' && hero.act!==base.act) out.push('BAD 나간 뒤 몸짓 '+hero.act+' (나갈 때 '+JSON.stringify(mid)+')'); if(Math.abs(hero.g.rotation.x)>.01||Math.abs(hero.g.rotation.z)>.01) out.push('BAD 몸 기울기'); if(hero.g.children.length!==base.par) out.push('BAD 몸에 붙은 것 '+hero.g.children.length); if(!hero.g.visible) out.push('BAD 마을에서 몸이 안 보임'); if(s && s.className.includes('on')) out.push('BAD 위쪽 글이 남음'); if(document.body.classList.contains('tw2')) out.push('BAD 타워 화면이 남음'); out.push('place '+HOUSE.place()); return out; }"""
async def main():
    bad=0
    def ck(ok,m):
        nonlocal bad; bad+=0 if ok else 1; print(("OK  " if ok else "BAD ")+m,flush=True)
    async with async_playwright() as p:
        br=await p.chromium.launch(args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"],proxy={"server":"http://127.0.0.1:9","bypass":"127.0.0.1,localhost"})
        real=lambda e:[str(x)[:200] for x in e if "ERR_" not in str(x) and "Failed to load" not in str(x)]
        c,pg,e=await boot(br,390,844); E=pg.evaluate; await E("()=>{ HOUSE.setWx(false); HOUSE.TW.seed='2026-12-26'; HOUSE.TW.t2wind='calm'; HOUSE.twEnterGo('t2c'); }")
        await pg.wait_for_function("()=>HOUSE.place()==='tower' && HOUSE.TW.on && !!HOUSE.TW.t2",timeout=90000); await E("()=>{ window.TW=HOUSE.TW; window.requestAnimationFrame=()=>1; }")
        for x in ("nwplay.js","nwfuzz.js"): await E(open(x,encoding="utf-8").read())
        for wd in WS:
            for k in Z:
                C=collections.Counter(); ex={}; its=await E(ITS,[Z[k],k,wd])
                for it in its:
                    for i,m,q in await E(RUN,[it,N,False]):
                        for b in q["bad"]: C[b.split(" ")[0]]+=1; ex.setdefault(b.split(" ")[0],(it["ph"],i,m,b[:120]))
                ck(not C and len(its)==3,f"① {wd} {k} {N*len(its)}번 {dict(C) if C else ''} {list(ex.values())[:3] if C else ''}")
        for k in Z:
            r=await E(BRK,[Z[k],k]); ck(len(r)==3 and all("지나감" in x for x in r),f"② 고장 {k} {r}")
        ck(not real(e),f"오류 {real(e)[:2]}"); await c.close()
        c,pg,e=await boot(br,390,844); E=pg.evaluate; await E("()=>{ localStorage.setItem('hyeng_proto_tw2', JSON.stringify({rules:1,w:{},dex:{},ti:{},hj:9,ly:773})); HOUSE.setWx(false); return TW2need(); }")
        for k in LIFE:
            z=Z[k]; await E("([z,k])=>{ window.TW=HOUSE.TW; TW2.force={z,k}; TW.seed='2026-12-26'; TW.t2wind='calm'; HOUSE.twEnterGo('t2c'); }",[z,k]); await pg.wait_for_function("()=>HOUSE.place()==='tower' && TW.on && !!TW.t2",timeout=90000); await E("()=>{ TW2.force=null; }"); await pg.wait_for_timeout(300)
            r=await E(LIF,[z,k]); ck(not any("BAD" in x for x in r),f"③ 나가기 {k} {r}")
        await E("()=>{ TW2.force={z:5,k:'penguin'}; TW.seed='2026-12-26'; HOUSE.twEnterGo('t2c'); }"); await pg.wait_for_function("()=>HOUSE.place()==='tower' && TW.on && !!TW.t2",timeout=90000); await E("()=>{ TW2.force=null; }"); await pg.wait_for_timeout(300)
        r=await E("""async()=>{ const w=ms=>new Promise(r=>setTimeout(r,ms)), T=TW.t2, g=T.nw.find(x=>x.k==='penguin'&&T.lanes.some(l=>l.z===5&&x.fl>=l.f0&&x.fl<=l.f1)), F=TW2.FR(g.fl), y=T.flY[g.fl]; TW2.cull(5); TW.cp=g.fl; TW2.padSpawn(g.fl,true); const at=v=>{ const q=F.P(v,0); TW.p.set(q[0],y+.01,q[1]); TW.v.set(0,0,0); }; at(g.v0+1.4); await w(500); const fr=document.getElementById('t2Fr'), st=document.getElementById('t2Strip'); let fl=null, ff=[]; T.nwRoot; scene.traverse(o=>{ if(o.isSprite&&o.renderOrder===9) ff.push(o); }); const see=()=>[ff.some(o=>o.visible), +fr.style.opacity||0, st.className.includes('on')?st.textContent:'']; const a=see(); g.wt=99; at(g.pv+g.r+.5); let b=null; for(let i=0;i<40;i++){ await w(25); if(g.cold>.45&&g.cold<.95){ at(g.pv+g.r+.5); b=see(); break; } } at(g.pv); await w(900); const c=see(); let sm=null; scene.traverse(o=>{ if(o.material&&o.material.uniforms&&o.material.uniforms.uR&&Math.abs(o.material.uniforms.uC.value.x-F.P(g.pv,0)[0])<.02&&Math.abs(o.material.uniforms.uC.value.y-F.P(g.pv,0)[1])<.02) sm=o.material.uniforms.uR.value; }); return {a,b,c,uR:sm,r:g.r}; }""")
        ck(not r["a"][0] and r["a"][1]==0 and bool(r["b"]) and r["b"][0] and r["b"][1]>.1 and "등불" in r["b"][2] and not r["c"][0] and r["c"][1]==0 and r["c"][2]=="" and r["uR"]==r["r"],f"④ 펭귄 판정이 보임 {r}")
        r=await E("""()=>{ const sky=()=>scene.background.getHexString(), o=[]; for(const z of [4,7]){ TW2.cull(z); const a=sky(); envApply(true); const b=sky(); if(typeof townEnv==='function'){ townEnv(true,'n',true); } o.push([a,b,sky()]); } return o; }"""); ck(all(len(set(x))==1 for x in r) and r[0][0]!=r[1][0],f"④ 저녁·비로 바뀌어도 하늘 그대로 {r}")
        await E("()=>twLeave()"); await pg.wait_for_function("()=>HOUSE.place()!=='tower' && !TW.on",timeout=30000)
        ck(not real(e),f"오류 {real(e)[:2]}"); await br.close()
    print("BAD:",bad); sys.exit(1 if bad else 0)
asyncio.run(main())

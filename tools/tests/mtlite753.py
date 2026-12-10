"""(v753) 🐢 My Town 가볍게(0-4) — 진짜 3D
   ①~③ 친구·나 낮은 도형 · 먼 친구 테두리 (P0b-4) — 여기서는 친구 10명으로 「삼각형 절반 이하 · 먼 친구 테두리 꺼짐 · ?lite=0 은 예전 그대로」를 확인
      (나 = 낮은 도형 · 옷장은 보통 · 단계 바뀜은 lite714 ⑥ · town473 이 확인)
   ④ 지금 없는 곳은 장면에서 뗌(placeShow · placeSync) — 섬에 있을 때 scene 에 방·마당·옛 마을·광산·타워 묶음 없음 · 집에 들어가면 섬 묶음 없음
      · 돌아오면 다시 붙고 바로 툰 재질(userData.toon) + 바로 맞는 자리(떨어져 있는 동안 넣은 물건도) · 타워(떨어져 있을 때 지은 것)도 바로 툰
      · visible 은 예전처럼 「지금 여기」만 · ?lite=0 이면 모두 붙어 있음(예전 그대로)
   ⑤ 가림 검사 · 이름표 = 안 움직이면 건너뜀 (P0b-6) — 가만히 1초 = 가림 실제 검사 3번 이하 · 이름표 전체 계산 2번 이하
      · 나를 1칸 옮기면 다음 프레임에 이름표 자리가 바뀜 · 안내(hot) 켜면/옮기면 다음 프레임에 그 이름표가 보임(화면 밖이면 가장자리 화살표)
      · 걷는 이웃처럼 자리(p)가 움직이는 이름표는 건너뛰는 동안에도 다음 프레임에 따라감 · ?lite=0 = 건너뛰기 0번(예전 그대로)"""
import asyncio, sys, os
os.environ["HY_REAL3D"]="1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from fakefb import fake
from playwright.async_api import async_playwright
D=OUT+"mtlite753"+os.sep; os.makedirs(D, exist_ok=True)
# 여섯 묶음이 장면에 붙어 있는지 · 보이는지 · 장면 안 같은 묶음 수(두 번 붙지 않음)
GS="""()=>{ const G={room:roomG, yard:yardG, village:villageG, mine:mineG, tower:towerG, isle:ISLE.G}, at={}, vis={}; let dup=0;
  for(const k in G){ at[k]=G[k].parent===scene; vis[k]=!!G[k].visible; if(scene.children.filter(c=>c===G[k]).length>1) dup++; }
  let nodes=0; scene.traverse(()=>nodes++); return {pl:HOUSE.place(), at, vis, dup, nodes}; }"""
# 툰이 안 된 표준 재질 수 (TOON.mat 이 고르는 것과 같은 기준)
# ⑤ 세는 수 차이 (가만히 ms 동안)
STILL="""(ms)=>new Promise(res=>{ const o0=HOUSE.occN(), l0=HOUSE.lblN(); setTimeout(()=>{ const o1=HOUSE.occN(), l1=HOUSE.lblN();
  res({occ:o1.real-o0.real, occSkip:o1.skip-o0.skip, full:l1.full-l0.full, skip:l1.skip-l0.skip, lite:l1.lite-l0.lite}); }, ms); })"""
# ⑤ 가림 검사 · 이름표 한 프레임 시간 (감쌌다가 되돌림 · 참고)
TIME="""(ms)=>new Promise(res=>{ const T={o:0, l:0, n:0}, fo=window.updOcclude, fl=window.updLabels;
  window.updOcclude=function(){ const a=performance.now(); try{ return fo.apply(this, arguments); } finally{ T.o+=performance.now()-a; } };
  window.updLabels=function(){ const a=performance.now(); try{ return fl.apply(this, arguments); } finally{ T.l+=performance.now()-a; T.n++; } };
  setTimeout(()=>{ window.updOcclude=fo; window.updLabels=fl; res({frames:T.n, occ:+(T.o/Math.max(1,T.n)).toFixed(3), lbl:+(T.l/Math.max(1,T.n)).toFixed(3)}); }, ms); })"""
# 가만히 서서 매 프레임 그리게 (섬에 움직이는 것이 없어도 updLabels 가 불리게)
STAND="()=>{ const h=HOUSE.hero(); h.path=[]; h.moving=false; window.__fd=true; const f=()=>{ if(!window.__fd) return; dirty=true; requestAnimationFrame(f); }; requestAnimationFrame(f); }"
RAW="(g)=>{ let n=0; g.traverse(o=>{ if(!o.isMesh || !o.material) return; (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{ if(m && m.isMeshStandardMaterial && !m.userData.toon) n++; }); }); return n; }"
# ① 친구 10명 (가짜 · 지어낸 별명) — 내 둘레 2~9칸 · 0.25초마다 vlApply · 그린 삼각형 중 친구 묶음 것 · 6칸 넘는 친구의 테두리 조각이 보이는지
FRN="""()=>{ const T0=performance.now(), NM=["토토","별사탕","콩콩","몽글","뭉치","젤리","쿠키","마루","포포","방울"], AV=[{},{hair:"long",hc:2,top:3},{hat:"cap",top:5},{skin:2,hair:"bun",top:1},{style:"dress",top:6},{hair:"short",hc:4,top:2},{hat:"none",top:4,skin:1},{hair:"long",hc:1,top:7},{top:0,skin:3},{style:"overalls",top:3}];
  const tree=()=>{ const h=HOUSE.hero().g.position, o={}, t=(performance.now()-T0)/1000; for(let i=0;i<10;i++){ const r=2+i*0.75, a=i*0.63+t*0.35*(i%2?1:-1); o["F"+i]={i:{n:NM[i], av:AV[i]}, p:[+(h.x+Math.cos(a)*r).toFixed(2), +(h.z+Math.sin(a)*r).toFixed(2), a, "walk", Date.now()]}; } return o; };
  const og=HOUSE.NET.get; HOUSE.NET.get=function(p){ if(p===HOUSE.VLN.path) return Promise.resolve(tree()); return og.apply(this, arguments); };
  window.__fr=setInterval(()=>{ try{ vlApply("/", tree()); }catch(e){} }, 250); vlApply("/", tree()); return true; }"""
FRM="""()=>new Promise(res=>{ const R=renderer, o=R.renderBufferDirect, VG=HOUSE.VLN.g; let ft=0, n=0; const inV=x=>{ for(let c=x;c;c=c.parent) if(c===VG) return true; return false; };
  R.renderBufferDirect=function(cam, sc, geo, mat, obj, grp){ if(!(mat && (mat.isMeshDepthMaterial||mat.isMeshDistanceMaterial)) && inV(obj)){ const c=geo.index?geo.index.count:(geo.attributes.position?geo.attributes.position.count:0); ft+=(grp?grp.count:c)/3*(obj.isInstancedMesh?obj.count:1); } return o.apply(this, arguments); };
  const f=()=>{ dirty=true; if(++n<4) return requestAnimationFrame(f); R.renderBufferDirect=o; const h=HOUSE.hero().g.position; let far=0, farOl=0, near=0, nearOl=0, lo=0, pe=Object.values(HOUSE.VLN.peers);
    pe.forEach(c=>{ const d=Math.hypot(c.g.position.x-h.x, c.g.position.z-h.z); let ol=0; c.g.traverse(m=>{ if(m.userData && m.userData.ol && m.visible) ol++; }); if(c.lo) lo++; if(d>6.2){ far++; farOl+=ol; } else if(d<5.3){ near++; nearOl+=ol; } });
    res({tri:Math.round(ft/4), n:pe.length, lo, far, farOl, near, nearOl}); }; requestAnimationFrame(f); })"""
async def main():
    bad=[]; errs=[]
    def ok(c,m):
        print(("OK  " if c else "BAD ")+m, flush=True)
        if not c: bad.append(m)
    async with async_playwright() as p:
        br=await p.chromium.launch(args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        async def kid(q="?isle=1"):
            ctx=await br.new_context(viewport={"width":820,"height":1180}, device_scale_factor=1, has_touch=True, service_workers="block")
            pg=await ctx.new_page(); pg.set_default_timeout(150000); pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
            await pg.route("**/*", fake); await pg.goto(ORIGIN+"proto/house.html"+q); await pg.wait_for_timeout(300)
            await pg.evaluate("()=>{ Object.keys(localStorage).filter(k=>k.startsWith('hyeng_')).forEach(k=>localStorage.removeItem(k)); localStorage.setItem('hyeng_proto_code', JSON.stringify('QA753')); localStorage.setItem('hyeng_nick','토토'); localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99})); }")
            await pg.reload(); await pg.wait_for_timeout(2200); return pg, ctx
        async def wait_at(pg, k):
            for _ in range(240):
                try:
                    if await pg.evaluate("(k)=>HOUSE.place()===k && !HOUSE.trip().busy", k): break
                except Exception: pass
                await pg.wait_for_timeout(250)
            await pg.wait_for_timeout(600)
        def only(r, k, key="at"):
            return [n for n,v in r[key].items() if v]==[k]
        # ── ④ 가볍게(기본) — PC 크롬
        A,ca=await kid()
        r=await A.evaluate(GS)
        ok(r["pl"]=="room" and only(r,"room") and only(r,"room","vis") and r["dup"]==0, f"④ 처음(방) = 방 묶음만 장면에 붙음 · 보이는 것도 방만 {r['at']} {r['vis']}")
        await A.evaluate("()=>{ window.__sh=[]; const o=ISLE.show; ISLE.show=function(on){ try{ if(on) window.__sh.push({at:ISLE.G.parent===scene, raw:(%s)(ISLE.G)}); }catch(e){ window.__sh.push({err:String(e)}); } return o.apply(this, arguments); }; }" % RAW)
        await A.evaluate("()=>ISLE.enter()"); await wait_at(A, "isle")
        r=await A.evaluate(GS); sh=await A.evaluate("()=>window.__sh.slice(-1)[0]||null"); nIsle=r["nodes"]
        ok(only(r,"isle") and only(r,"isle","vis") and r["dup"]==0, f"④ 섬 = 섬 묶음만 붙음(방·마당·옛 마을·광산·타워 없음) · 보이는 것도 섬만 {r['at']} {r['vis']}")
        ok(bool(sh) and sh.get("at") and sh.get("raw")==0, f"④ 섬에 들어간 바로 그때(ISLE.show) 섬 묶음 = 붙어 있고 툰 안 된 재질 0 {sh}")
        cell=await A.evaluate("()=>{ const h=HOUSE.hero(); return [h.cx, h.cz]; }")
        await A.evaluate("()=>HOUSE.go('room')"); await wait_at(A, "room")
        r=await A.evaluate(GS)
        ok(only(r,"room") and not r["at"]["isle"] and not r["vis"]["isle"] and r["dup"]==0, f"④ 집에 들어가면 섬 묶음 = 장면에서 빠짐 · 방만 {r['at']}")
        # 떨어져 있는 동안 섬에 새 물건을 넣음 → 돌아온 바로 그때 툰 + 맞는 자리
        await A.evaluate("""()=>{ const m=new THREE.Mesh(new THREE.BoxGeometry(.3,.3,.3), new THREE.MeshStandardMaterial({color:0xff00ff})); m.name='qa753probe'; m.position.set(5,.5,7); ISLE.G.add(m); window.__pb=m;
            const o=ISLE.show; ISLE.show=function(on){ try{ if(on){ const e=window.__pb.matrixWorld.elements, gp=ISLE.G.position; window.__pr={toon:window.__pb.material.userData.toon||0, x:+(e[12]-gp.x).toFixed(3), z:+(e[14]-gp.z).toFixed(3), at:ISLE.G.parent===scene, frame:TOON.n}; } }catch(err){ window.__pr={err:String(err)}; } return o.apply(this, arguments); }; }""")
        await A.evaluate("(c)=>HOUSE.go('isle', c)", cell); await wait_at(A, "isle")
        pr=await A.evaluate("()=>window.__pr||null"); r=await A.evaluate(GS)
        ok(bool(pr) and pr.get("at") and pr.get("toon")==1 and pr.get("x")==5 and pr.get("z")==7, f"④ 돌아온 바로 그때: 섬 묶음 다시 붙음 · 없을 때 넣은 물건도 툰 · 자리 맞음(5,7) {pr}")
        ok(only(r,"isle") and only(r,"isle","vis") and r["dup"]==0, f"④ 다시 섬 = 섬 묶음만 (두 번 붙지 않음) {r['at']}")
        await A.evaluate("()=>{ const m=window.__pb; ISLE.G.remove(m); m.geometry.dispose(); m.material.dispose(); }")
        # 마당 · 옛 마을 · 광산 = 그곳 묶음만 · 타워(떨어져 있을 때 지음) = 바로 툰
        for k in ["yard", "village", "mine"]:
            await A.evaluate("(k)=>HOUSE.go(k)", k); await wait_at(A, k); r=await A.evaluate(GS)
            ok(only(r,k) and only(r,k,"vis") and r["dup"]==0, f"④ {k} = {k} 묶음만 붙음 · 보임 {r['at']}")
        await A.evaluate("()=>{ HOUSE.setWx(false); HOUSE.TW.seed='2026-10-07'; const o=ISLE.show; ISLE.show=function(on){ try{ if(place===PL.tower) window.__tw={at:towerG.parent===scene, raw:(%s)(towerG), kids:towerG.children.length}; }catch(e){ window.__tw={err:String(e)}; } return o.apply(this, arguments); }; HOUSE.twEnterGo('easy'); }" % RAW)
        await wait_at(A, "tower"); r=await A.evaluate(GS); tw=await A.evaluate("()=>window.__tw")
        ok(only(r,"tower") and only(r,"tower","vis") and r["dup"]==0, f"④ 타워 = 타워 묶음만 붙음 {r['at']}")
        ok(bool(tw) and tw.get("at") and tw.get("raw")==0 and tw.get("kids",0)>0, f"④ 타워에 들어간 바로 그때 = 떨어져 있을 때 지은 타워도 툰 {tw}")
        await A.evaluate("(c)=>HOUSE.go('isle', c)", cell); await wait_at(A, "isle"); r=await A.evaluate(GS)
        ok(only(r,"isle") and not await A.evaluate("()=>HOUSE.TW.on"), f"④ 타워에서 섬으로 = 섬 묶음만 · 타워 끝남 {r['at']}")
        await A.screenshot(path=D+"isle_lite.png")
        mwA=await A.evaluate("()=>{ for(let i=0;i<5;i++) scene.updateMatrixWorld(true); const t=performance.now(); for(let i=0;i<40;i++) scene.updateMatrixWorld(true); return +((performance.now()-t)/40).toFixed(3); }")
        # ── ⑤ 가림 검사 · 이름표 = 안 움직이면 건너뜀
        await A.evaluate(STAND); await A.wait_for_timeout(5000)   # 타워에서 돌아온 카메라가 다 따라붙을 때까지
        st=await A.evaluate(STILL, 1000)
        ok(st["occ"]<=3 and st["occSkip"]>=1, f"⑤ 가만히 1초 = 가림 실제 검사 {st['occ']}번(3번 이하) · 건너뜀 {st['occSkip']}번")
        ok(st["full"]<=2 and st["skip"]+st["lite"]>=1, f"⑤ 가만히 1초 = 이름표 전체 계산 {st['full']}번(2번 이하) · 건너뜀 {st['skip']}번 · 움직인 이름표만 {st['lite']}번")
        tA=await A.evaluate(TIME, 3000)
        mv=await A.evaluate("""()=>new Promise(res=>{ const L=HOUSE.LBL().filter(L=>L.lx!=null && L.el.style.display!=='none'); if(!L.length) return res({err:'보이는 이름표 없음'});
            const X=L[0], b=[X.el.style.left, X.el.style.top], f0=HOUSE.lblN().full, h=HOUSE.hero(); h.g.position.x+=1;
            requestAnimationFrame(()=>{ const a=[X.el.style.left, X.el.style.top], f1=HOUSE.lblN().full; h.g.position.x-=1; res({k:X.d.k, b, a, full:f1-f0}); }); })""")
        ok(not mv.get("err") and mv["a"]!=mv["b"] and mv["full"]>=1, f"⑤ 나를 1칸 옮기면 다음 프레임에 이름표 자리가 바뀜 {mv}")
        await A.wait_for_timeout(2500)
        hot=await A.evaluate("""()=>new Promise(res=>{ const L=HOUSE.LBL().filter(L=>(!L.d.show || L.d.show()) && L.el.style.display==='none'); if(L.length<2) return res({err:'화면 밖 이름표 '+L.length});
            const X=L[0], Y=L[1], T0=TUT[0].hot, S=e=>({k:e.d.k, hot:e.el.classList.contains('hot'), disp:e.el.style.display, edge:e.el.classList.contains('edge')});
            TUT[0].hot=X.d.k; tut.s=0; drawCoach(false);
            requestAnimationFrame(()=>{ const ax=S(X); setTimeout(()=>{ const f0=HOUSE.lblN().full; TUT[0].hot=Y.d.k; drawCoach(false);   /* 안내 말풍선은 그대로 · 카메라도 그대로 = 안내 자리만 바뀜 */
              requestAnimationFrame(()=>{ const ay=S(Y), ax2=S(X), full=HOUSE.lblN().full-f0; TUT[0].hot=T0; tut.s=99; drawCoach(false); res({ax, ay, ax2, full}); }); }, 1500); }); })""")
        ok(not hot.get("err") and hot["ax"]["hot"] and hot["ax"]["disp"]!="none" and hot["ax"]["edge"], f"⑤ 안내(hot) 켜면 다음 프레임에 화면 밖 이름표가 가장자리 화살표로 보임 {hot.get('ax', hot)}")
        ok(not hot.get("err") and hot["ay"]["hot"] and hot["ay"]["disp"]!="none" and hot["ay"]["edge"] and hot["ax2"]["disp"]=="none" and hot["full"]>=1, f"⑤ 카메라 그대로 안내만 옮겨도 다음 프레임에 바로 (새 곳 보임 · 예전 곳 숨음 · 전체 계산 {hot.get('full')}) {hot.get('ay')} {hot.get('ax2')}")
        await A.wait_for_timeout(1500)
        await A.evaluate("""()=>{ const h=HOUSE.hero().g.position, el=document.createElement('button'); el.className='tl'; el.dataset.k='qa6'; el.innerHTML='<i>🧪</i>QA'; document.getElementById('tls').appendChild(el);
            const p=[h.x+1.5, 1.4, h.z+0.5]; LBL.push({d:{k:'qa6', ic:'🧪', t:'QA', p, r:3, act:()=>{}}, el, v:new THREE.Vector3()}); window.__qa6={el, p}; }""")
        await A.wait_for_timeout(1800)
        wk=await A.evaluate("""()=>new Promise(res=>{ const {el, p}=window.__qa6, b=el.style.left, n0=HOUSE.lblN(); p[0]+=0.6;
            requestAnimationFrame(()=>{ const n1=HOUSE.lblN(); res({b, a:el.style.left, disp:el.style.display, lite:n1.lite-n0.lite, full:n1.full-n0.full}); }); })""")
        ok(wk["a"]!=wk["b"] and wk["disp"]!="none" and wk["lite"]+wk["full"]>=1, f"⑤ 자리가 움직이는 이름표(걷는 이웃처럼)는 건너뛰는 동안에도 다음 프레임에 따라감 {wk}")
        await A.evaluate("()=>{ window.__fd=false; drawLabels(); }")
        await ca.close()
        # ── ④ ?lite=0 = 예전 그대로(모두 붙어 있음 · visible 만)
        B,cb=await kid("?isle=1&lite=0")
        r=await B.evaluate(GS); mem=await B.evaluate("()=>({lite:HOUSE.LITE(), ls:localStorage.getItem('hyeng_lite')})")
        ok(all(r["at"].values()) and only(r,"room","vis") and not mem["lite"] and mem["ls"]=="0", f"④ ?lite=0 처음 = 여섯 묶음 모두 붙어 있음 · 보이는 것은 방만 {r['at']} {mem}")
        await B.evaluate("()=>ISLE.enter()"); await wait_at(B, "isle"); r=await B.evaluate(GS); n0=r["nodes"]
        ok(all(r["at"].values()) and only(r,"isle","vis") and r["dup"]==0, f"④ ?lite=0 섬 = 모두 붙어 있음 · 보이는 것은 섬만 {r['vis']}")
        await B.evaluate(STAND); await B.wait_for_timeout(3000)
        tB=await B.evaluate(TIME, 3000); nB=await B.evaluate("()=>({o:HOUSE.occN(), l:HOUSE.lblN()})")
        ok(nB["o"]["skip"]==0 and nB["l"]["skip"]==0 and nB["l"]["lite"]==0 and nB["o"]["real"]>0 and nB["l"]["full"]>0, f"⑤ ?lite=0 = 가림·이름표 건너뛰기 0번 (예전처럼 늘 계산) {nB}")
        mwB=await B.evaluate("()=>{ for(let i=0;i<5;i++) scene.updateMatrixWorld(true); const t=performance.now(); for(let i=0;i<40;i++) scene.updateMatrixWorld(true); return +((performance.now()-t)/40).toFixed(3); }")
        await cb.close()
        ok(True, f"⑤ 가만히 한 프레임: 가림 검사 {tB['occ']} → {tA['occ']}ms · 이름표 {tB['lbl']} → {tA['lbl']}ms (?lite=0 → 가볍게 · 프레임 {tB['frames']}/{tA['frames']} · 참고 — 효과 판정은 P0b-8)")
        ok(nIsle<n0, f"④ 섬에서 장면 물건 수 ?lite=0 {n0} → 가볍게 {nIsle} (뗀 것 {n0-nIsle}개) · 행렬 계산 한 번 {mwB}ms → {mwA}ms (참고 · 효과 판정은 P0b-8)")
        # ── ①~③ 친구 10명 · 가볍게 2단계(옛 기기 흉내) vs ?lite=0 — 낮은 도형 · 먼 친구 테두리 · 예전 그대로
        FR={}
        for nm, q in (("lite","?isle=1"), ("lite0","?isle=1&lite=0")):
            F,cf=await kid(q); await F.evaluate("()=>ISLE.enter()"); await wait_at(F, "isle")
            await F.evaluate("()=>GUARD.setLevel(2)"); await F.wait_for_timeout(800)
            await F.evaluate(FRN); await F.wait_for_timeout(4500); FR[nm]=await F.evaluate(FRM); await cf.close()
        a,b=FR["lite"],FR["lite0"]
        ok(a["n"]==10 and b["n"]==10, f"① 친구 10명이 섬에 나타남 {a['n']} · {b['n']}")
        ok(a["lo"]==10 and b["lo"]==0, f"① 가볍게 2단계 = 친구 모두 낮은 도형 · ?lite=0 = 모두 보통 {a['lo']} · {b['lo']}")
        ok(b["tri"]>0 and a["tri"]<b["tri"]*0.6, f"② 친구가 그린 삼각형 ?lite=0 {b['tri']} → 가볍게 {a['tri']} ({round(100-100.0*a['tri']/max(1,b['tri']))}% 줄음 · 6칸 넘는 친구 테두리 뺌 포함)")
        ok(a["far"]>=2 and a["farOl"]==0 and a["near"]>=1 and a["nearOl"]>0, f"③ 6칸 넘게 먼 친구 {a['far']}명 = 테두리 꺼짐 · 5칸 안 가까운 친구 {a['near']}명 = 테두리 보임 {a}")
        ok(b["far"]>=2 and b["farOl"]>0, f"③ ?lite=0 = 먼 친구도 테두리 그대로 {b}")
        await br.close()
    e=real_errs(errs); ok(not e, f"페이지 오류 없음 {e[:3]}")
    print("ALL OK" if not bad else f"BAD {len(bad)}")
asyncio.run(main())

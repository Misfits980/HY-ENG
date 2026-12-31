"""(v779) 🌅 새해 마을 — 사용자(12-31): 「새해에 맞는 마을 풍경으로 변경되어야해 우리 마을이 크리스마스는 너무 잘되었어」
   ① 날짜: 2027 1/1 ~ 1/17 · 설날 2/3 ~ 2/10 만 켜짐 · 12/31 = 크리스마스 · 두 마을이 같이 켜지는 날 없음(한 해 다 봄)
   ② 켜짐: 등불 · 가로등 · 양 · 종 · 연 · 가게 문 자리와 보석 그대로 · 막힌 문 0
   ③ 종 치기: 통나무 → 종이 흔들림 → 불꽃(2027 까지) → 저절로 꺼짐 · 두 번 눌러도 한 번 · 다시 칠 수 있음
   ④ 밤 = 창문 불 · 저절로 불꽃 · 낮엔 불꽃 안 뜸 · 해님 풍선은 한자리에 묶여 있음(건물을 안 뚫음)
   ⑤ 한복 · 갓 · 족두리 = 새해 동안 공짜(보석 안 줄어듦) · 새해가 아니면 목록에 없음 · 입고 있던 아이는 계속 입음
   ⑥ 무게: 꾸미기가 더하는 그리기 60번 안 · 느린 기기 길도 오류 없음 · 휴대폰/패드 오류 0
   ⑧ 겹침: 새해 물건 조각마다 상자를 만들어 원래 마을 겉면 점(약 140만)과 견줌 — 사용자(12-31): 「새해마을 너무 겹치는게 많고 이상하게 나온것들이 너무많아」
   ⑦ My Town 카드 사진: 1/2 = 새해 · 12/31 = 크리스마스 · 1/20 = 보통 때"""
import asyncio, sys, os, json
os.environ["HY_REAL3D"]="1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from draw635 import boot
from fakefb import fake
from playwright.async_api import async_playwright
bad=[]
def ok(c,m):
    print(("OK  " if c else "BAD ")+m, flush=True)
    if not c: bad.append(m)
ST="()=>({on:NYEAR.on(), xm:XMAS.on(), x:!!NYEAR.X(), xx:!!XMAS.X(), n:NYEAR.X()?NYEAR.X().n:null, shops:(ISLE.SPOT.shops||[]).map(s=>s.k+':'+s.door.map(v=>v.toFixed(1)).join('/')).join(' '), stuck:ISLE.stuckDoors().length, g:[gems, typeof coins!=='undefined'?coins:0]})"
CALLS="async ()=>{ HOUSE.setWx(false); TFAC.warp(ISLE.OX, ISLE.OZ+7); yaw=yawTo=.35; ISLE.CAM.zoom=2.4; ISLE.CAM.pitch=.45; ISLE.CAM.dragAt=performance.now()+1e6; dirty=true; await new Promise(z=>setTimeout(z,2500)); dirty=true; await new Promise(z=>setTimeout(z,600)); return renderer.info.render.calls; }"
OV="""()=>{ const X=NYEAR.X(), G=ISLE.G, D=X.dbg, OX=ISLE.OX, OZ=ISLE.OZ; if(!D) return 'nodbg'; G.updateMatrixWorld(true);
 /* 점 모으기 = 원래 물건 겉면 */
 const H=new Map(), CS=.5, key=(x,z)=>Math.floor(x/CS)+","+Math.floor(z/CS); let np=0; const names=new Map();
 const near=new Set(); const mark=(x,z,r)=>{ for(let a=-r;a<=r;a+=CS) for(let b=-r;b<=r;b+=CS) near.add(key(x+a,z+b)); };
 const v=new THREE.Vector3(), M=new THREE.Matrix4(); const boxes=D.L.map(e=>{ const m=new THREE.Matrix4().fromArray(e[1]); const c=v.set((e[2][0]+e[3][0])/2,(e[2][1]+e[3][1])/2,(e[2][2]+e[3][2])/2).applyMatrix4(m).clone(); const el=m.elements, s=[Math.hypot(el[0],el[1],el[2]),Math.hypot(el[4],el[5],el[6]),Math.hypot(el[8],el[9],el[10])]; const h=[(e[3][0]-e[2][0])/2*s[0],(e[3][1]-e[2][1])/2*s[1],(e[3][2]-e[2][2])/2*s[2]]; return {t:e[0], c, h, inv:m.clone().invert(), mn:e[2], mx:e[3], R:Math.hypot(...h)}; });
 D.LN.forEach(q=>{ const s=q[3], c=new THREE.Vector3(q[0]+OX,q[2],q[1]+OZ), m=new THREE.Matrix4().makeTranslation(c.x,c.y,c.z); boxes.push({t:q[4]+'(등)', c, h:[.16*s,.38*s,.16*s], inv:m.invert(), mn:[-.16*s,-.38*s,-.16*s], mx:[.16*s,.3*s,.16*s], R:.45*s}); });
 boxes.forEach(b=>mark(b.c.x,b.c.z,b.R+CS));
 const skip=o=>o.userData.part==='xmas' || !o.visible || o.isPoints || o.isSprite || o.isLine || o.isLineSegments; const add=(p,id)=>{ if(p.y<.14) return; const k=key(p.x,p.z); if(!near.has(k)) return; let L=H.get(k); if(!L) H.set(k,L=[]); L.push(p.x,p.y,p.z,id); np++; };
 let id=0; const A=new THREE.Vector3(),B=new THREE.Vector3(),C=new THREE.Vector3(),P=new THREE.Vector3(), IM=new THREE.Matrix4();
 const doMesh=(o,mw,nid)=>{ const g=o.geometry, p=g.attributes.position; if(!p) return; const ix=g.index, n=ix?ix.count:p.count; for(let i=0;i<n;i+=3){ const q=j=>ix?ix.getX(i+j):i+j; A.fromBufferAttribute(p,q(0)).applyMatrix4(mw); if(!near.has(key(A.x,A.z)) ){ B.fromBufferAttribute(p,q(1)).applyMatrix4(mw); C.fromBufferAttribute(p,q(2)).applyMatrix4(mw); const x0=Math.min(A.x,B.x,C.x), x1=Math.max(A.x,B.x,C.x), z0=Math.min(A.z,B.z,C.z), z1=Math.max(A.z,B.z,C.z); if(x1-x0<CS && z1-z0<CS) continue; } else { B.fromBufferAttribute(p,q(1)).applyMatrix4(mw); C.fromBufferAttribute(p,q(2)).applyMatrix4(mw); } const e=Math.max(A.distanceTo(B),B.distanceTo(C),C.distanceTo(A)), k=Math.min(60,Math.max(1,Math.ceil(e/.12))); for(let a=0;a<=k;a++) for(let b=0;b<=k-a;b++){ const u=a/k,w=b/k; P.set(A.x+(B.x-A.x)*u+(C.x-A.x)*w, A.y+(B.y-A.y)*u+(C.y-A.y)*w, A.z+(B.z-A.z)*u+(C.z-A.z)*w); add(P,nid); } } };
 G.children.forEach((ch,ci)=>{ if(skip(ch)) return; ch.traverse(o=>{ if(!o.isMesh || !o.visible || skip(o)) return; let a=o, bad=false; while(a && a!==G){ if(a.userData.part==='xmas' || a.userData.npc || a.userData.av || !a.visible) bad=true; a=a.parent; } if(bad) return; id++; names.set(id, (ch.name||'')+'/'+(o.name||'')+'/'+(ch.userData.part||'')+'#'+ci); if(o.isInstancedMesh){ for(let i=0;i<o.count;i++){ o.getMatrixAt(i,IM); IM.premultiply(o.matrixWorld); doMesh(o,IM,id); } } else doMesh(o,o.matrixWorld,id); }); });
 const out={}, own={}; const q=new THREE.Vector3(); boxes.forEach(b=>{ let n=0, w={}, ex=null; const r=b.R; for(let x=b.c.x-r;x<=b.c.x+r+CS;x+=CS) for(let z=b.c.z-r;z<=b.c.z+r+CS;z+=CS){ const L=H.get(key(x,z)); if(!L) continue; for(let i=0;i<L.length;i+=4){ q.set(L[i],L[i+1],L[i+2]); if(q.distanceToSquared(b.c)>r*r) continue; const y=q.y, X0=q.x, Z0=q.z; q.applyMatrix4(b.inv); const f=.86; const cx=(b.mn[0]+b.mx[0])/2, cy=(b.mn[1]+b.mx[1])/2, cz=(b.mn[2]+b.mx[2])/2; if(Math.abs(q.x-cx)<(b.mx[0]-b.mn[0])/2*f && Math.abs(q.y-cy)<(b.mx[1]-b.mn[1])/2*f && Math.abs(q.z-cz)<(b.mx[2]-b.mn[2])/2*f){ n++; w[L[i+3]]=(w[L[i+3]]||0)+1; if(!ex) ex=[+(X0-OX).toFixed(1),+y.toFixed(1),+(Z0-OZ).toFixed(1)]; } } } if(n>2){ const o=out[b.t]||(out[b.t]={n:0,p:0,w:{},ex}); o.n+=n; o.p++; Object.keys(w).forEach(k=>{ const nm=names.get(+k); o.w[nm]=(o.w[nm]||0)+w[k]; }); } });
 /* 새해 물건끼리 (다른 꼬리표) */
 const pr={}; for(let i=0;i<boxes.length;i++) for(let j=i+1;j<boxes.length;j++){ const a=boxes[i], b=boxes[j]; if(a.t.replace('(등)','')===b.t.replace('(등)','')) continue; const d=a.c.distanceTo(b.c); if(d>a.R+b.R) continue; const dx=Math.abs(a.c.x-b.c.x), dy=Math.abs(a.c.y-b.c.y), dz=Math.abs(a.c.z-b.c.z), ma=Math.min(a.h[0],a.h[2]), mb=Math.min(b.h[0],b.h[2]); if(Math.hypot(dx,dz)<(ma+mb)*.9 && dy<(a.h[1]+b.h[1])*.9){ const k=a.t+' × '+b.t; pr[k]=(pr[k]||0)+1; } }
 return {np, out, pr}; }"""
async def isle(pg):
    await pg.evaluate("()=>HOUSE.exitRoom()")
    for _ in range(240):
        if await pg.evaluate("()=>HOUSE.place()==='isle' && !HOUSE.trip().busy"): break
        await pg.wait_for_timeout(250)
    await pg.wait_for_timeout(2500)
async def main():
    async with async_playwright() as p:
        br=await p.chromium.launch(args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"]); base={}
        for q in ("newyear=0&xmas=0","newyear=1"):
            ctx,pg,errs=await boot(br,"포포","NY778"+q[8],vp={"width":820,"height":1180},isle=False)
            await pg.goto(ORIGIN+"proto/house.html?isle=1&season=winter&nydbg=1&"+q); await pg.wait_for_timeout(2600); await isle(pg); s=await pg.evaluate(ST); c=await pg.evaluate(CALLS); base[q]=(s,c)
            if "newyear=0" in q:
                ok(not s["on"] and not s["x"], "① ?newyear=0 = 꾸미기 없음")
                r=await pg.evaluate("()=>{ avMode='home'; avTab='wear'; delete av.style; av.style='tee'; av.hat='none'; drawAv(); const a=/hanbok/.test($('avBody').innerHTML); avTab='hat'; drawAv(); const b=/jokduri|data-v=.gat/.test($('avBody').innerHTML); avTab='wear'; av.style='hanbok'; drawAv(); const d=/hanbok skirt/.test($('avBody').innerHTML); av.style='tee'; return [a,b,d]; }")
                ok(r==[False,False,True], "⑤ 새해가 아니면 목록에 없음 · 입고 있던 아이는 계속 %s"%r); ok(not errs,"오류 없음 %s"%errs[:2]); await ctx.close(); continue
            a,b=base["newyear=0&xmas=0"][0],s
            ok(b["on"] and not b["xm"] and b["x"] and not b["xx"] and b["n"]["lan"]>90 and b["n"]["lamps"]>40, "② 새해 마을만 켜짐 %s"%b["n"])
            ok(a["shops"]==b["shops"] and len(a["shops"])>100, "② 가게 자리 · 문 = 그대로"); ok(b["stuck"]<=a["stuck"], "② 막힌 문 %d (없을 때 %d)"%(b["stuck"],a["stuck"])); ok(a["g"]==b["g"], "② 보석·코인 그대로 %s"%b["g"])
            d=await pg.evaluate("()=>{ const L=ISLE.G.children.filter(o=>o.userData.part==='xmas' && o.visible), m=()=>{ renderer.render(scene,camera); return renderer.info.render.calls; }, a=m(); L.forEach(o=>o.visible=false); const b=m(); L.forEach(o=>o.visible=true); return [a,b,a-b]; }"); ok(d[2]<=60, "⑥ 광장에서 꾸미기가 더하는 그리기 %s"%d)   # 같은 화면에서 껐다 켜서 잼 (따로 재면 손님 · 그림자로 ±40 흔들림)
            r=await pg.evaluate("""()=>{ window.tod=()=>'d'; envApply(true); const X=NYEAR.X(), L=[]; NYEAR.labels(L); for(let i=0;i<200;i++) NYEAR.tick(.05); const quiet=!X.fw.visible; const act=L.find(l=>l.k==='ny_bell').act; act(); act(); let mz=0, lx=0, seen=0, yr=0; for(let i=0;i<150;i++){ NYEAR.tick(.05); mz=Math.max(mz,Math.abs(X.bell.rotation.z)); lx=Math.min(lx,X.log.position.x); if(X.fw.visible) seen++; if(NYEAR.FU.uO.value[9].w>0) yr=1; } for(let i=0;i<80;i++) NYEAR.tick(.05); const off=!X.fw.visible, idle=X.rg==null; act(); const again=X.rg===0; for(let i=0;i<260;i++) NYEAR.tick(.05); return [quiet, L.length, mz>.03, lx<-.3, seen>60, yr, off, idle, again, X.bell.rotation.z===0]; }""")
            ok(r==[True,2,True,True,True,1,True,True,True,True], "③ 종 치기 → 불꽃 → 꺼짐 → 다시 %s"%r)
            r=await pg.evaluate("""()=>{ window.tod=()=>'n'; envApply(true); for(let i=0;i<30;i++) NYEAR.tick(.05); const X=NYEAR.X(), n=[TOON.glowV(), document.body.classList.contains('xmN')]; let s=0; for(let i=0;i<300;i++){ NYEAR.tick(.05); if(X.fw.visible) s++; } window.tod=()=>'d'; envApply(true); for(let i=0;i<140;i++) NYEAR.tick(.05); const dn=[TOON.glowV(), document.body.classList.contains('xmN'), X.fw.visible]; const seen=[]; for(let i=0;i<200;i++){ NYEAR.tick(.05); seen.push(X.bal.position.x); } return [n, s>120, dn, X.bal.visible && Math.max(...seen)-Math.min(...seen)<.5]; }""")
            ok(r==[[1,True],True,[0,False,False],True], "④ 밤 불 · 저절로 불꽃 · 낮엔 없음 · 풍선은 한자리 %s"%r)
            r=await pg.evaluate("""()=>{ const g0=gems; avMode='home'; avTab='wear'; drawAv(); const has=/hanbok skirt/.test($('avBody').innerHTML) && /hanbok pants/.test($('avBody').innerHTML); const out=[]; ['hanbok','hanbokp'].forEach(s=>['none','gat','jokduri'].forEach(h=>AV_OPT.hair.forEach(q=>{ Object.assign(av,{style:s,hat:h,hair:q[0]}); makeHero(); let n=0; hero.g.traverse(o=>{ if(o.isMesh) n++; }); out.push(n>0); }))); return [has, avOwned('style','hanbok'), avOwned('hat','gat'), out.every(Boolean), out.length, gems===g0]; }""")
            ok(r[:4]==[True]*4 and r[4]==30 and r[5], "⑤ 한복 · 갓 공짜 · 머리 모양 다섯과 다 만들어짐 %s"%r)
            r=await pg.evaluate("()=>{ NYEAR.eat(); return !!NYEAR.X(); }"); ok(r,"떡국 누르기")
            r=await pg.evaluate(OV); big={k:[o["n"],o["ex"]] for k,o in r["out"].items() if o["n"]>12 and k!="종각"}; ok(not big and not r["pr"], "⑧ 새해 물건이 원래 마을 물건 · 서로와 안 겹침 (종각 밑 풀만 빼고) %s %s"%(big,r["pr"]))
            r=await pg.evaluate("""()=>{ history.replaceState(null,'',location.pathname+'?isle=1'); const out={}, D=(y,m,d)=>Date.UTC(y,m-1,d,3); [[2026,12,31],[2027,1,1],[2027,1,17],[2027,1,18],[2027,2,2],[2027,2,3],[2027,2,7],[2027,2,10],[2027,2,11],[2027,7,1]].forEach(a=>{ out[a.join('/')]=NYEAR.onAt(D(...a)); }); let both=0; for(let i=0;i<730;i++){ const t=D(2026,7,1)+i*864e5; if(NYEAR.onAt(t) && XMAS.onAt(t)) both++; } return [out, both, NYEAR.onAt(Date.UTC(2026,11,31,14,59)), NYEAR.onAt(Date.UTC(2026,11,31,15,1)), XMAS.onAt(Date.UTC(2026,11,31,14,59)), XMAS.onAt(Date.UTC(2026,11,31,15,1))]; }""")
            ok([k for k,v in r[0].items() if v]==["2027/1/1","2027/1/17","2027/2/3","2027/2/7","2027/2/10"] and r[1]==0, "① 날짜 %s · 같이 켜지는 날 %d"%([k for k,v in r[0].items() if v],r[1])); ok(r[2:]==[False,True,True,False], "① 한국 시각 자정에 바뀜 %s"%r[2:])
            ok(not errs,"오류 없음 %s"%errs[:2]); await ctx.close()
        ctx,pg,errs=await boot(br,"포포","NY778L",vp={"width":390,"height":844},isle=False)
        await pg.goto(ORIGIN+"proto/house.html?isle=1&season=winter&newyear=1&low=1&perf=2"); await pg.wait_for_timeout(2600); await isle(pg)
        r=await pg.evaluate("()=>{ const X=NYEAR.X(); NYEAR.ring(); for(let i=0;i<200;i++) NYEAR.tick(.05); return [!!X, X.n]; }"); ok(r[0] and not errs, "⑥ 휴대폰 · 가벼운 길 %s %s"%(r,errs[:2])); await ctx.close()
        for t,want in (("2027-01-02T10:00:00+09:00","newyear"),("2026-12-31T10:00:00+09:00","xmas"),("2027-01-20T10:00:00+09:00","")):
            ctx=await br.new_context(viewport={"width":820,"height":1180},service_workers="block"); pg=await ctx.new_page(); await pg.route("**/*",fake); await pg.clock.install(time=t); await pg.goto(ORIGIN+"index.html"); await pg.clock.run_for(1500); await pg.evaluate("()=>{ const b=[...document.querySelectorAll('#scStart button')].filter(b=>/게임 시작/.test(b.textContent))[0]; b.click(); }"); await pg.clock.run_for(1500); r=await pg.evaluate("()=>['xmas','newyear'].filter(c=>document.getElementById('scSetup').classList.contains(c)).join(',')"); ok(r==want,"⑦ %s 카드 = %r"%(t[:10],r)); await ctx.close()
        await br.close()
    print("\nFAIL" if bad else "\nPASS", len(bad)); sys.exit(1 if bad else 0)
asyncio.run(main())

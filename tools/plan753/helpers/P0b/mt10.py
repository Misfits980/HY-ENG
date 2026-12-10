"""P0b 계획용 측정 (저장소 안 고침) — 옛 아이패드 흉내(CPU 4배 느리게 · 사파리 15 UA · 768x1024)로 섬 광장에서
   친구 0명 / 10명일 때 그리기 수 · 삼각형 · 한 프레임 JS ms 를 잼. mtperf.py 의 재는 코드(DRAWS · WRAP/UNWRAP)를 그대로 가져옴.
   바깥 연결 막기: 죽은 프록시 + 서비스 워커 막기 · 가짜 Firebase(fakefb) · 결과는 이 폴더 mt10_<tag>.json
   쓰는 법: PYTHONDONTWRITEBYTECODE=1 HY_REAL3D=1 python3 mt10.py [tag] [extra_query]"""
import asyncio, sys, os, json, time
os.environ["HY_REAL3D"] = "1"
REPO_T = "/home/user/HY-ENG/tools/tests"
sys.path.insert(0, REPO_T)
from harness import ORIGIN, real_errs
from fakefb import fake
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
TAG = sys.argv[1] if len(sys.argv) > 1 else "now"
XQ = sys.argv[2] if len(sys.argv) > 2 else ""
RATE = float(os.environ.get("HY_CPU", "4"))
NF = int(os.environ.get("HY_NF", "10"))
OLDUA = "Mozilla/5.0 (iPad; CPU OS 15_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.6 Mobile/15E148 Safari/604.1"
DRAWS = """()=>new Promise(res=>{ const R=renderer, o=R.renderBufferDirect; let m=0, s=0, t=0, n=0, fm=0, ft=0; const VG=(window.HOUSE&&HOUSE.VLN&&HOUSE.VLN.g)||null; const inV=x=>{ for(let c=x;c;c=c.parent) if(c===VG) return true; return false; };
  R.renderBufferDirect=function(cam, sc, geo, mat, obj, grp){ const sh=mat && (mat.isMeshDepthMaterial||mat.isMeshDistanceMaterial); if(sh) s++; else { m++; const c=geo.index?geo.index.count:(geo.attributes.position?geo.attributes.position.count:0), tt=(grp?grp.count:c)/3*(obj.isInstancedMesh?obj.count:1); t+=tt; if(VG && inV(obj)){ fm++; ft+=tt; } } return o.apply(this, arguments); };
  const f=()=>{ dirty=true; if(++n<4) return requestAnimationFrame(f); R.renderBufferDirect=o; res({main:m/4, shadow:s/4, tri:Math.round(t/4), friendDraws:fm/4, friendTri:Math.round(ft/4)}); }; requestAnimationFrame(f); })"""
WRAP = """()=>{ const W=window.__W={t:{}, n:0, frame:[], keep:[]};
  const wrapG=(name)=>{ const f=window[name]; if(typeof f!=='function') return; window[name]=function(){ const a=performance.now(); try{ return f.apply(this, arguments); } finally{ W.t[name]=(W.t[name]||0)+performance.now()-a; } }; W.keep.push(()=>{ window[name]=f; }); };
  const wrapO=(o, k, name)=>{ if(!o || typeof o[k]!=='function') return; const f=o[k]; o[k]=function(){ const a=performance.now(); try{ return f.apply(this, arguments); } finally{ W.t[name]=(W.t[name]||0)+performance.now()-a; } }; W.keep.push(()=>{ o[k]=f; }); };
  ['updateHero','updOcclude','updCam','vlTick','updLabels','updHud','updUI'].forEach(wrapG);
  wrapO(window.ISLE,'tick','ISLE.tick'); wrapO(window.TOON,'draw','TOON.draw'); wrapO(renderer,'render','renderer.render');
  const lb=window.loopBody; window.loopBody=function(now){ const a=performance.now(); try{ return lb.apply(this, arguments); } finally{ const d=performance.now()-a; W.n++; W.frame.push(d); } }; W.keep.push(()=>{ window.loopBody=lb; });
  const raf=[]; let last=0; W.gaps=raf; const tk=t=>{ if(!W.stop){ if(last) raf.push(t-last); last=t; requestAnimationFrame(tk); } }; requestAnimationFrame(tk);
  return true; }"""
UNWRAP = """()=>{ const W=window.__W; W.stop=1; W.keep.forEach(f=>f()); const F=W.frame.slice().sort((a,b)=>a-b), G=W.gaps.slice().sort((a,b)=>a-b), q=(A,p)=>A.length?+A[Math.min(A.length-1, Math.floor(A.length*p))].toFixed(1):null;
  const per={}; Object.keys(W.t).forEach(k=>per[k]=+(W.t[k]/Math.max(1,W.n)).toFixed(2)); return {frames:W.n, msAvg:+(F.reduce((s,x)=>s+x,0)/Math.max(1,F.length)).toFixed(2), msP50:q(F,.5), msP95:q(F,.95), fps:G.length?+(1000/(G.reduce((s,x)=>s+x,0)/G.length)).toFixed(1):null, per}; }"""
# 친구 NF 명: 내 둘레 2~9칸에 놓고 원을 그리며 걸음 · NET.get(친구 방) 을 가짜 나무로 바꿔 2초 읽기가 지우지 않게
FRIENDS = """(nf)=>{ const h=HOUSE.hero().g.position, cx=h.x, cz=h.z, T0=performance.now(); const AVS=[{},{hair:"long",hc:2,top:3},{hat:"cap",top:5},{skin:2,hair:"bun",top:1},{style:"dress",top:6},{hair:"short",hc:4,top:2},{hat:"none",top:4,skin:1},{hair:"long",hc:1,top:7},{top:0,skin:3},{style:"overalls",top:3}];
  const NM=["토토","별사탕","콩콩","몽글","뭉치","젤리","쿠키","마루","포포","방울"];
  const tree=()=>{ const o={}, t=(performance.now()-T0)/1000; for(let i=0;i<nf;i++){ const r=2+i*0.75, a=i*0.63+t*0.35*(i%2?1:-1); o["F"+i]={i:{n:NM[i%10], av:AVS[i%10]}, p:[+(cx+Math.cos(a)*r).toFixed(2), +(cz+Math.sin(a)*r).toFixed(2), a, "walk", Date.now()]}; } return o; };
  const og=NET.get; NET.get=function(p){ if(p===VLN.path) return Promise.resolve(tree()); return og.apply(this, arguments); };
  window.__fr=setInterval(()=>{ try{ vlApply("/", tree()); }catch(e){} }, 250); vlApply("/", tree()); return {path:VLN.path, on:VLN.on}; }"""

# 실험(페이지 안에서만 덮어씀 · 저장소 그대로): A 친구 낮은 도형 + 6칸 넘는 친구 테두리 숨김 · B 가림 검사·이름표 = 안 움직이면 건너뜀 · C 지금 없는 곳 장면에서 떼기
EXP_A = """()=>{ const ob=window.buildAvatar; window.buildAvatar=function(c){ const o=GEO_LO; GEO_LO=true; try{ return ob(c); } finally{ GEO_LO=o; } };
  Object.values(VLN.peers).forEach(c=>{ try{ if(c.g.parent) c.g.parent.remove(c.g); avFree(c); }catch(e){} }); VLN.peers={};
  window.__ol=setInterval(()=>{ const h=HOUSE.hero().g.position; Object.values(VLN.peers).forEach(c=>{ const far=Math.hypot(c.g.position.x-h.x, c.g.position.z-h.z)>6; if(!c.olL){ c.olL=[]; c.g.traverse(m=>{ if(m.userData && m.userData.ol) c.olL.push(m); }); } c.olL.forEach(m=>{ m.visible=!far; }); }); }, 200); return true; }"""
EXP_B = """()=>{ const oo=window.updOcclude, ol=window.updLabels; let sO="", tO=0, sL="", tL=0; const sig=()=>{ const c=camera.position, h=HOUSE.hero().g.position; return [c.x,c.y,c.z,h.x,h.z,camera.quaternion.x,camera.quaternion.y].map(v=>v.toFixed(3)).join(","); };
  window.updOcclude=function(dt){ const s=sig(), now=performance.now(); if(s===sO && now-tO<500) return false; const r=oo.apply(this, arguments); if(occT===0){ sO=s; tO=now; } return r; };
  window.updLabels=function(){ const s=sig()+innerWidth+"x"+innerHeight, now=performance.now(); if(s===sL && now-tL<1000) return; sL=s; tL=now; return ol.apply(this, arguments); }; return true; }"""
EXP_C = """()=>{ const L=[roomG,yardG,villageG,mineG,towerG].filter(g=>g!==HOUSE_PLACE_G()); L.forEach(g=>{ if(g.parent) g.parent.remove(g); }); let n=0; L.forEach(g=>g.traverse(()=>n++)); return n; }"""
async def measure(pg, nm):
    await pg.evaluate(WRAP); await pg.wait_for_timeout(3000); r = await pg.evaluate(UNWRAP)
    d = await pg.evaluate(DRAWS); r.update(d); r["at"] = nm
    r["peers"] = await pg.evaluate("()=>{ try{ return vlCount(); }catch(e){ return -1; } }")
    print("──", nm, json.dumps(r, ensure_ascii=False), flush=True)
    return r
async def main():
    t00 = time.time(); out = {"tag": TAG, "xq": XQ, "rate": RATE, "nf": NF}
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9", "bypass": "127.0.0.1,localhost"},
                                     args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--enable-precise-memory-info"])
        ctx = await br.new_context(viewport={"width": 768, "height": 1024}, device_scale_factor=2, is_mobile=True, has_touch=True, service_workers="block", user_agent=OLDUA)
        await ctx.add_init_script("Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>4});")
        pg = await ctx.new_page(); pg.set_default_timeout(240000); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        NOMG = os.environ.get("HY_NOMG")
        async def rt(r):
            u = r.request.url
            if NOMG and "/proto/mg-" in u and "/proto/mg-core.js" not in u: return await r.fulfill(status=200, body="/* lazy */", content_type="application/javascript")
            return await fake(r)
        await pg.route("**/*", rt)
        await pg.goto(ORIGIN + "proto/house.html?isle=1" + XQ); await pg.wait_for_timeout(300)
        await pg.evaluate("()=>{ Object.keys(localStorage).filter(k=>k.startsWith('hyeng_')).forEach(k=>localStorage.removeItem(k)); localStorage.setItem('hyeng_proto_code', JSON.stringify('MT753')); localStorage.setItem('hyeng_nick','토토'); localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99})); localStorage.setItem('hyeng_isle_v5','1'); }")
        cdp = await ctx.new_cdp_session(pg); await cdp.send("Performance.enable")
        if RATE > 1: await cdp.send("Emulation.setCPUThrottlingRate", {"rate": RATE})
        t0 = time.time(); await pg.reload(wait_until="load")
        for _ in range(600):
            if await pg.evaluate("()=>!!(window.HOUSE && window.ISLE && renderer && renderer.info.render.frame>2)"): break
            await pg.wait_for_timeout(100)
        out["firstFrameS"] = round(time.time() - t0, 2)
        met = {m["name"]: m["value"] for m in (await cdp.send("Performance.getMetrics"))["metrics"]}
        out["bootScriptS"] = round(met.get("ScriptDuration", 0), 2); out["bootHeapMB"] = round(met.get("JSHeapUsedSize", 0) / 1e6, 1)
        if await pg.evaluate("()=>HOUSE.place()") != "isle":
            await pg.evaluate("()=>ISLE.enter()")
            for _ in range(300):
                try:
                    if await pg.evaluate("()=>HOUSE.place()==='isle' && !HOUSE.trip().busy"): break
                except Exception: pass
                await pg.wait_for_timeout(250)
        await pg.wait_for_timeout(4000)
        out["lv"] = await pg.evaluate("()=>[GUARD.lv, renderer.getPixelRatio(), sun.castShadow, TOON.edge]")
        out["vln"] = await pg.evaluate("()=>({on:VLN.on, path:VLN.path})")
        print("── 켜기", json.dumps(out, ensure_ascii=False), flush=True)
        out["res"] = await pg.evaluate("()=>{ let js=0, n=0; performance.getEntriesByType('resource').forEach(r=>{ if(/\\.js(\\?|$)/.test(r.name)){ js+=(r.encodedBodySize||r.transferSize||0); n++; } }); return {jsKB:Math.round(js/1e3), jsN:n}; }")
        print("── 받은 JS", out["res"], flush=True)
        if os.environ.get("HY_ONLYBOOT"):
            json.dump(out, open(os.path.join(HERE, "mt10_%s.json" % TAG), "w"), ensure_ascii=False, indent=1); await ctx.close(); await br.close(); return
        out["f0"] = await measure(pg, "친구0")
        out["inj"] = await pg.evaluate(FRIENDS, NF)
        await pg.wait_for_timeout(4000)
        out["f10"] = await measure(pg, "친구%d" % NF)
        if os.environ.get("HY_EXP"):
            out["expA"] = await pg.evaluate(EXP_A); await pg.wait_for_timeout(3500); out["fA"] = await measure(pg, "A 낮은 도형+먼 테두리")
            out["expB"] = await pg.evaluate(EXP_B); await pg.wait_for_timeout(1500); out["fB"] = await measure(pg, "A+B 가림·이름표 건너뜀")
            out["expC"] = await pg.evaluate(EXP_C.replace("HOUSE_PLACE_G()", "(HOUSE.place()==='isle'?null:null)")); await pg.wait_for_timeout(1500); out["fC"] = await measure(pg, "A+B+C 장면 떼기")
        out["scene"] = await pg.evaluate("()=>{ const r={}; scene.children.forEach((c,i)=>{ let n=0; c.traverse(m=>{ if(m.isMesh) n++; }); if(n>20) r[(c.name||c.type+'#'+i)+(c.visible?'':'(숨김)')]=n; }); return r; }")
        await pg.screenshot(path=os.path.join(HERE, "mt10_%s.png" % TAG))
        if RATE > 1: await cdp.send("Emulation.setCPUThrottlingRate", {"rate": 1})
        out["errs"] = real_errs(errs)[:5]; out["wallS"] = round(time.time() - t00, 1)
        json.dump(out, open(os.path.join(HERE, "mt10_%s.json" % TAG), "w"), ensure_ascii=False, indent=1)
        print("── 끝", out["wallS"], "s · 오류", out["errs"], flush=True)
        await ctx.close(); await br.close()
asyncio.run(main())

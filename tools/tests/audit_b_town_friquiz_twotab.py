"""🎤 My Town 금요 퀴즈 쇼 — 같은 기기에서 My Town 탭 두 개로 같이 시작하면 💎 를 두 번 받는지 (audit 1차 · v742)

무엇을 보나
  아이 개인 갤럭시 탭(세로 820×1180 · 진짜 터치 · 한국 시간대) 크롬에서 My Town(proto/house.html) 탭을 두 개 연 경우.
  시계 = 금요일 2026-11-27 오후 4시(한국). 지어낸 별명 「하늘」 · 지갑 💎 50.
    ① 탭 A · 탭 B 둘 다: 「나가기」 진짜 터치 → 마을 섬 → 🎤 「금요 퀴즈 쇼!」 이름표 진짜 터치 → 「네!」 진짜 터치 → 퀴즈 10문제 창이 뜸
       (둘 다 「오늘 퀴즈 쇼를 했나」 확인은 시작할 때 통과 — 아직 아무 탭도 안 끝냄)
    ② 탭 A 에서 10문제를 모두 진짜 터치로 맞힘 → 💎 +10 (지갑 50 → 60)
    ③ 탭 B 에서도 10문제를 모두 진짜 터치로 맞힘
  그 뒤 지갑(hyeng_wallet_v1 💎)과 두 탭 HUD 💎 · 탭 B 에 뜬 알림을 본다.
  「오늘 한 번 · 맞힌 만큼 💎」 이므로 지갑은 한 번만(+10 → 60) 늘고, 탭 B 는 「다른 창에서 벌써 했어요」처럼 💎 없이 끝나야 맞음
  (2층 복습 · 꿈 카드는 v734 #24 에서 이렇게 고침).
  준비(조작 아님):
    · house.html 은 저장소의 가짜 3D(fake_three.js)만으로는 멈춤 → 이 시험 안에서만 가짜 3D 에 모자란 이름(Shape 구멍 · Box 면 묶음 ·
      geometry.index · Object3D.matrix · 「동사」 메서드 빈 대역 · 카메라가 보는 곳 둘레를 화면에 놓는 project)을 덧붙여 내어 줌
      (audit_b_town_bfcache_kid.py 의 대역 + 섬까지 가는 데 모자란 것 · 저장소 파일은 그대로 · 진짜 3D 안 씀).
    · 시험 브라우저는 navigator.webdriver=true 라서 house.html 이 옛 방 모드로 켜짐 → 아이 기기와 같게 ?isle=1 로 엶.
    · 섬에서 무대까지 걸어가기는 TFAC.warp(무대 옆) 한 번 (기차역 「마을 어디든」 과 같은 순간 이동 — 가짜 3D 라 땅을 눌러 걷기가 안 됨).
    · 정답 고르기: 문제 창의 그림·뜻을 단어표(ISLE_WORDS)에서 찾아 맞는 단추를 진짜 터치 (자동 풀이 아님).
    · 바깥 주소(Firebase · 시트)는 harness route 가 모두 막음 → 서버 시계는 못 맞춰 기기 시계(금요일)를 씀.

버그가 있으면
  proto/town-fac.js stage() 가 「오늘 했나(hyeng_proto_fri)」를 시작할 때만 보고, 퀴즈 끝 콜백에서는 다시 안 보고 store + pay(ok) →
  pay 의 gems+=n → saveBag → WAL.sync 가 바뀐 만큼 지갑에 더해서 두 탭이 각각 +10 →
  「BAD 두 탭에서 같이 시작한 금요 퀴즈 쇼로 💎 가 두 번 들어옴 — 지갑 50 → 70 (+20 · 하루 한 번이면 +10) …」 을 찍고 exit 1.
  고쳐지면(끝 콜백에서 다시 보고 💎 없이 안내) 「OK 두 탭이어도 금요 퀴즈 쇼 💎 는 한 번만 …」 을 찍고 exit 0.
  콘솔 오류는 real_errs 로 걸러 「errs [...]」. My Town 이 안 뜨거나 퀴즈 창이 안 뜨면 시험 준비 실패(exit 2) — 시험을 고쳐야 함.
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, json, re
from datetime import datetime, timezone, timedelta
from playwright.async_api import async_playwright

def fail_setup(msg):
    print("SETUP " + msg + " — 시험을 고쳐야 함", flush=True); sys.exit(2)

# ── 가짜 3D 에 모자란 이름 ① — audit_b_town_bfcache_kid.py 와 같은 대역 (그림은 안 그림 · 이 시험 안에서만) ──
PATCH3D = r"""(function(){ const T=window.THREE;
  ["MeshBasicMaterial","MeshStandardMaterial","MeshToonMaterial","MeshLambertMaterial","MeshPhongMaterial","PointsMaterial","ShaderMaterial","SpriteMaterial","LineBasicMaterial"].forEach(n=>{ const C=T[n]; T[n]=class extends C{ constructor(o){ super(o); if(!this.userData) this.userData={}; } }; });
  const any=(base)=>new Proxy(base||{}, {get(t,k){ if(k in t) return t[k]; if(typeof k==="symbol" || k==="then") return undefined; return t[k]=function(){ return this; }; }});
  const wrap=C=>class extends C{ constructor(...a){ super(...a); return any(this); } };
  const O3=T.Object3D, Geo=T.BufferGeometry;
  T.LineSegments=wrap(T.Mesh); T.Line=wrap(T.Mesh); T.SkinnedMesh=wrap(T.Mesh); T.Bone=wrap(O3);
  T.InstancedMesh=class extends T.Mesh{ constructor(g,m,n){ super(g,m); this.count=n; this.instanceMatrix={needsUpdate:false, setUsage(){ return this; }}; this.instanceColor=null; return any(this); } setMatrixAt(){} setColorAt(){} getMatrixAt(){} };
  ["Shape","Path","Matrix3","Plane","Ray","Sphere","Skeleton","AnimationClip","VectorKeyframeTrack","QuaternionKeyframeTrack","WebGLRenderTarget","DepthTexture"].forEach(n=>{ T[n]=class{ constructor(...a){ this.args=a; this.texture=new T.Texture(); return any(this); } }; });
  T.CatmullRomCurve3=class{ constructor(p){ this.points=p||[]; return any(this); } getPoints(n){ return Array.from({length:(n|0)+1}, ()=>new T.Vector3()); } getPointAt(){ return new T.Vector3(); } getPoint(){ return new T.Vector3(); } getTangentAt(){ return new T.Vector3(1,0,0); } getLength(){ return 1; } };
  T.Box3=class{ constructor(){ this.min=new T.Vector3(); this.max=new T.Vector3(); return any(this); } setFromObject(){ return this; } getSize(v){ return (v||new T.Vector3()).set(1,1,1); } getCenter(v){ return (v||new T.Vector3()); } expandByPoint(){ return this; } containsPoint(){ return false; } intersectsBox(){ return false; } };
  T.AnimationMixer=class{ constructor(){ return any(this); } clipAction(){ return any({}); } update(){} stopAllAction(){} };
  T.TubeGeometry=class extends Geo{}; T.EdgesGeometry=class extends Geo{};
  const addM=(C, o)=>{ Object.keys(o).forEach(k=>{ if(!C.prototype[k]) C.prototype[k]=o[k]; }); };
  addM(Geo, {toNonIndexed(){ return this; }, deleteAttribute(){ return this; }, computeTangents(){}, setDrawRange(){}, addGroup(){}, clearGroups(){}});
  addM(T.PerspectiveCamera, {setViewOffset(){}, clearViewOffset(){}, setFocalLength(){}});
  addM(O3, {getWorldDirection(v){ return (v||new T.Vector3()).set(0,0,-1); }, getWorldQuaternion(q){ return q||new T.Quaternion(); }, worldToLocal(v){ return v; }, localToWorld(v){ return v; }, updateWorldMatrix(){}, raycast(){},
    rotateY(a){ this.rotation.y+=a; return this; }, rotateX(a){ this.rotation.x+=a; return this; }, rotateZ(a){ this.rotation.z+=a; return this; }, translateX(){ return this; }, translateY(){ return this; }, translateZ(){ return this; }});
  Object.assign(T,{DynamicDrawUsage:35048, LoopOnce:2200, LoopRepeat:2201, UnsignedIntType:1014, LuminanceFormat:1024, GreaterDepth:6});
})();"""

# ── 가짜 3D 에 모자란 이름 ② — 마을 섬(isle.js)까지 켜지게 (그림은 안 그림) ──
EXTRA3D = r"""(function(){ const T=window.THREE;
  /* 모양(Shape·Path) — 구멍 목록 · 선 긋기 */
  const anyp=(base)=>new Proxy(base, {get(t,k){ if(k in t) return t[k]; if(typeof k==="symbol" || k==="then") return undefined; return t[k]=function(){ return this; }; }});
  T.Path=class{ constructor(){ this.curves=[]; return anyp(this); } getPoints(){ return []; } getSpacedPoints(){ return []; } };
  T.Shape=class extends T.Path{ constructor(){ super(); this.holes=[]; return anyp(this); } };
  /* 화면 위치 — 카메라가 보는 곳(lookAt) 둘레 ±R 을 화면에 (위에서 비스듬히 본 것처럼) */
  const CamP=T.PerspectiveCamera.prototype, lk=CamP.lookAt;
  CamP.lookAt=function(x,y,z){ this._t=(x && typeof x==="object") ? {x:x.x,y:x.y,z:x.z} : {x:+x||0,y:+y||0,z:+z||0}; try{ return lk && lk.apply(this, arguments); }catch(e){} };
  T.Vector3.prototype.project=function(cam){ const t=cam && cam._t; if(!t || !cam.position) return this; const R=14;
    let fx=t.x-cam.position.x, fz=t.z-cam.position.z; const L=Math.hypot(fx,fz)||1; fx/=L; fz/=L; const rx=-fz, rz=fx;
    const dx=this.x-t.x, dz=this.z-t.z, sx=(dx*rx+dz*rz)/R, sy=-(dx*fx+dz*fz)/R*0.8+(this.y-t.y)/R*0.6;
    this.x=sx; this.y=sy; this.z=(dx*fx+dz*fz)<-R*1.2 ? 1.5 : 0.5; return this; };
})();
(function(){ const T=window.THREE;
  /* 모자란 「동사」 메서드는 this 를 돌려주는 빈 대역 (set·get·apply·compute·from·make·compose …) — 값 확인용 이름(isMesh·index …)은 건드리지 않음 */
  const VERB=/^(set|get|apply|compute|from|make|compose|decompose|multiply|premultiply|invert|transpose|extract|look|copy|clone|add|sub|scale|rotate|translate|lerp|slerp|normalize|negate|identity|update|dispose|clamp|floor|ceil|round|project|unproject|reflect|cross|min|max|divide|transform|expand|union|intersect|toArray|fromArray|equals|random|premultiply|onBefore|onAfter|needs|attach|traverse)/;
  Object.keys(T).forEach(n=>{ const C=T[n]; if(typeof C!=="function" || !C.prototype) return; const P=C.prototype, base=Object.getPrototypeOf(P);
    if(!base || base.__qaStub) return;
    const px=new Proxy(base, {get(t,k,recv){ if(k==="__qaStub") return true; if(typeof k==="symbol" || k in t) return Reflect.get(t,k,recv); if(VERB.test(k)) return function(){ return this; }; return undefined; }});
    try{ Object.setPrototypeOf(P, px); }catch(e){} });
})();
(function(){ const T=window.THREE, G=T.BufferGeometry.prototype;
  /* 모양 번호(index) — 기본은 빈 36개 */
  G.setIndex=function(i){ this._ix=Array.isArray(i) ? new T.BufferAttribute(new Uint32Array(i),1) : i; return this; };
  Object.defineProperty(G, "index", {get(){ return this._ix || (this._ix=new T.BufferAttribute(new Uint32Array(36),1)); }, set(v){ this._ix=v; }, configurable:true});
})();
(function(){ const T=window.THREE;
  Object.defineProperty(T.Object3D.prototype, "matrix", {get(){ return this._qm || (this._qm=new T.Matrix4()); }, set(v){ this._qm=v; }, configurable:true});
})();
(function(){ const T=window.THREE, B=T.BoxGeometry;
  T.BoxGeometry=class extends B{ constructor(...a){ super(...a); this.groups=[0,1,2,3,4,5].map(i=>({start:i*6, count:6, materialIndex:i})); } };
})();"""
FAKE3D = open(os.path.join(HERE, "fake_three.js"), encoding="utf-8").read() + "\n" + PATCH3D + "\n" + EXTRA3D

KST = timezone(timedelta(hours=9))
FRI = datetime(2026, 11, 27, 16, 0, 0, tzinfo=KST)        # 금요일 오후 4시 (한국) — 자정과 멀리
GEM0 = 50

async def troute(r):
    if r.request.url.split("?")[0] == ORIGIN + "three.min.js":
        return await r.fulfill(status=200, body=FAKE3D, content_type="text/javascript")
    return await route(r)

SEED = """(g)=>{ localStorage.setItem('hyeng_nick','하늘'); localStorage.setItem('hyeng_proto_code', JSON.stringify('QAFR7'));
  localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99})); localStorage.setItem('hyeng_proto_epoch','536'); localStorage.setItem('hyeng_proto_gmerged','1');
  localStorage.setItem('hyeng_wallet_v1', JSON.stringify({gems:g, pts:0, owned:[], wear:{}, paid:{'town-merge':1}, earned:g})); localStorage.setItem('hyeng_proto_gems', JSON.stringify(g)); }"""
# 알림(toast) 글을 모아 둠 — 보기만 (게임 코드는 안 건드림)
TOASTS = """()=>{ if(window.__qaT) return; window.__qaT=[]; const el=document.getElementById('toast'); if(!el) return;
  new MutationObserver(()=>{ const t=el.innerText.replace(/\\s+/g,' ').trim(); if(t && window.__qaT[window.__qaT.length-1]!==t) window.__qaT.push(t); }).observe(el, {childList:true, subtree:true, characterData:true}); }"""
ST = """()=>{ let w=null; try{ w=JSON.parse(localStorage.getItem('hyeng_wallet_v1')).gems; }catch(e){}
  let hud=null; try{ hud=gems; }catch(e){}
  return {wallet:w, mem:hud, fri:(()=>{ try{ return store('hyeng_proto_fri'); }catch(e){ return null; } })(), day:(()=>{ try{ return dayKey(); }catch(e){ return null; } })(),
    place:(typeof place!=='undefined' && place) ? place.key : null, quiz:!!(document.getElementById('hqP') && document.getElementById('hqP').classList.contains('on')), toasts:(window.__qaT||[]).slice(-4)}; }"""
XY = """(sel)=>{ const el=document.querySelector(sel); if(!el) return null; const r=el.getBoundingClientRect(); const x=r.left+r.width/2, y=r.top+r.height/2;
  const top=document.elementFromPoint(x,y); return {x, y, hit: !!top && (top===el || el.contains(top)), vis: r.width>0 && r.height>0 && getComputedStyle(el).display!=='none' && getComputedStyle(el).visibility!=='hidden', top: top ? (top.id||String(top.className)||top.tagName) : null}; }"""
# 지금 문제의 정답 단추 — 문제 창의 그림(.e)·뜻(.k)을 단어표에서 찾음 (읽기만)
ANS = """()=>{ const b=document.querySelector('#hqP.on .b'); if(!b || b.dataset.lock) return null; const t=(b.querySelector('.t')||{}).innerText||'';
  const e=(b.querySelector('.e')||{}).innerText||'', k=((b.querySelector('.k')||{}).innerText||'').replace(/\\s*—\\s*영어로\\?\\s*$/,'').trim();
  const W=(typeof ISLE_WORDS!=='undefined') ? ISLE_WORDS : []; const ops=[...b.querySelectorAll('[data-w]')].map(x=>x.dataset.w);
  const hit=ops.filter(o=>W.some(w=>w[0]===o && w[2]===e && String(w[1]).trim()===k)); return {t, e, k, ops, ans: hit.length===1 ? hit[0] : null, n:hit.length}; }"""

async def tap(pg, sel, what, tries=40):
    """진짜 터치 — 덮여 있으면 비켜질 때까지 조금 기다렸다 누름"""
    c = None
    for _ in range(tries):
        c = await pg.evaluate(XY, sel)
        if c and c["vis"] and c["hit"]:
            await pg.touchscreen.tap(c["x"], c["y"]); return
        await pg.wait_for_timeout(150)
    fail_setup(f"못 누름: {what} {sel} {c}")

async def wait_js(pg, js, ms=15000):
    for _ in range(int(ms / 200)):
        try:
            if await pg.evaluate(js): return True
        except Exception: pass
        await pg.wait_for_timeout(200)
    return False

async def open_town(ctx, name, errs):
    """My Town 탭 하나 → 나가기(진짜 터치) → 섬 → 무대 옆 → 🎤 이름표 · 「네!」 진짜 터치 → 퀴즈 창"""
    pg = await ctx.new_page(); pg.set_default_timeout(30000)
    pg.on("pageerror", lambda e: errs.append(f"[{name}] " + str(e)[:200]))
    pg.on("console", lambda m: errs.append(f"[{name}] " + m.text[:200]) if m.type == "error" else None)
    await pg.route("**/*", troute)
    await pg.goto(ORIGIN + "proto/house.html?isle=1")
    if not await wait_js(pg, "()=>typeof TFAC==='object' && typeof HLIFE==='object' && typeof WAL==='object' && !!document.getElementById('bOut') && typeof place!=='undefined'", 60000):
        fail_setup(f"탭 {name}: My Town 이 안 뜸 {real_errs(errs)[:3]}")
    await pg.evaluate(TOASTS); await pg.wait_for_timeout(1500)
    await tap(pg, "#bOut", f"탭 {name} 「나가기」")
    if not await wait_js(pg, "()=>place && place.key==='isle' && Array.isArray(LBL) && LBL.some(l=>l.d.k==='f_stage')", 40000):
        fail_setup(f"탭 {name}: 섬으로 못 나감 / 무대 이름표 없음 {real_errs(errs)[:3]}")
    await pg.wait_for_timeout(1200)
    sp = await pg.evaluate("()=>{ const L=LBL.find(l=>l.d.k==='f_stage'); return [L.d.p[0], L.d.p[2], L.d.t]; }")
    if "퀴즈" not in sp[2]: fail_setup(f"탭 {name}: 무대 이름표가 금요일 것이 아님 「{sp[2]}」 (시계?)")
    if not await pg.evaluate("([x,z])=>TFAC.warp(x+2, z+2)", sp[:2]): fail_setup(f"탭 {name}: 무대 옆으로 못 감")
    if not await wait_js(pg, "()=>{ const e=document.querySelector('#tls .tl[data-k=\"f_stage\"]'); return e && e.style.display!=='none' && e.getBoundingClientRect().width>0; }", 8000):
        fail_setup(f"탭 {name}: 무대 옆인데 🎤 이름표가 화면에 안 보임")
    await pg.wait_for_timeout(400)
    await tap(pg, '#tls .tl[data-k="f_stage"]', f"탭 {name} 🎤 금요 퀴즈 쇼!")
    if not await wait_js(pg, "()=>document.getElementById('ask').classList.contains('on')", 5000):
        fail_setup(f"탭 {name}: 🎤 를 눌러도 「퀴즈 쇼?」 물음이 안 뜸 {await pg.evaluate(ST)}")
    q = await pg.evaluate("()=>document.getElementById('askT').innerText.replace(/\\s+/g,' ')")
    await tap(pg, "#askOk", f"탭 {name} 「네!」")
    if not await wait_js(pg, "()=>!!document.querySelector('#hqP.on .b [data-w]')", 5000): fail_setup(f"탭 {name}: 퀴즈 창이 안 뜸")
    print(f"① 탭 {name}: 섬 → 🎤 「{sp[2]}」 → 물음 「{q[:40]}」 → 네! → 퀴즈 창 {(await pg.evaluate(ANS) or {}).get('t')}", flush=True)
    return pg

async def solve10(pg, name):
    """퀴즈 10문제 — 문제마다 정답 단추를 진짜 터치"""
    got = 0; seen = set()
    for _ in range(400):
        if not await pg.evaluate("()=>!!(document.getElementById('hqP') && document.getElementById('hqP').classList.contains('on'))"): break
        a = await pg.evaluate(ANS)
        if not a or a["t"] in seen: await pg.wait_for_timeout(150); continue
        if not a["ans"]: fail_setup(f"탭 {name}: 정답을 못 찾음 {a}")
        seen.add(a["t"])
        await tap(pg, f'#hqP.on .b [data-w="{a["ans"]}"]', f"탭 {name} 정답 {a['ans']}")
        got += 1
        await pg.wait_for_timeout(250)
    else:
        fail_setup(f"탭 {name}: 퀴즈가 안 끝남")
    await pg.wait_for_timeout(900)
    return got

async def main():
    errs = []
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
        try:
            ctx = await br.new_context(viewport={"width": 820, "height": 1180}, device_scale_factor=1.5, is_mobile=True, has_touch=True,
                                       service_workers="block", timezone_id="Asia/Seoul", locale="ko-KR")
            await ctx.add_init_script("window.HY_TAB_LOCK=1")   # (v754 P2 2-1-0) v751 탭 덮개를 자동 브라우저에서도 켬 (audit_c_two_tab_stale 과 같게 · 판정은 그대로)
            await ctx.clock.install(time=FRI)
            pg0 = await ctx.new_page(); await pg0.route("**/*", troute)
            await pg0.goto(ORIGIN + "index.html"); await pg0.wait_for_timeout(800)
            await pg0.evaluate(SEED, GEM0); await pg0.close()

            A = await open_town(ctx, "A", errs)
            B = await open_town(ctx, "B", errs)
            s = await A.evaluate(ST)
            print(f"   두 탭 다 퀴즈 중 · 오늘 {s['day']} · 지갑 💎 {s['wallet']} · 오늘 퀴즈 쇼 기록 {s['fri']}", flush=True)
            if s["wallet"] != GEM0 or s["fri"] == s["day"]: fail_setup(f"시작 상태가 이상함 {s}")

            nA = await solve10(A, "A")
            sA = await A.evaluate(ST)
            print(f"② 탭 A {nA}문제 맞힘 → 지갑 💎 {sA['wallet']} · 탭 A 💎 {sA['mem']} · 기록 {sA['fri']} · 알림 {sA['toasts'][-2:]}", flush=True)
            if sA["wallet"] != GEM0 + nA or sA["fri"] != sA["day"]: fail_setup(f"탭 A 가 끝나도 💎 +{nA} 이 안 들어옴 {sA}")

            await B.wait_for_timeout(300)
            nB = await solve10(B, "B")
            sB = await B.evaluate(ST); sA2 = await A.evaluate(ST)
            print(f"③ 탭 B {nB}문제 맞힘 → 지갑 💎 {sB['wallet']} · 탭 B 💎 {sB['mem']} · 탭 A 💎 {sA2['mem']} · 알림 {sB['toasts'][-2:]}", flush=True)

            re_ = real_errs(errs)
            print("errs", re_[:4], flush=True)
            await B.screenshot(path=OUT + "audit_b_town_friquiz_twotab.png")
            d = sB["wallet"] - GEM0
            told = any(("다른 창" in t or "벌써" in t or "끝났" in t) for t in sB["toasts"])
            if d > nA:
                print(f"BAD 두 탭에서 같이 시작한 금요 퀴즈 쇼로 💎 가 두 번 들어옴 — 지갑 {GEM0} → {sB['wallet']} (+{d} · 하루 한 번이면 +{nA}) · 탭 B 알림 {sB['toasts'][-1:]}", flush=True)
                sys.exit(1)
            if d != nA: fail_setup(f"지갑이 이상하게 바뀜 {GEM0} → {sB['wallet']}")
            print(f"OK 두 탭이어도 금요 퀴즈 쇼 💎 는 한 번만 — 지갑 {GEM0} → {sB['wallet']} (+{d}) · 탭 B 안내 {'있음' if told else '없음'} {sB['toasts'][-1:]}", flush=True)
            sys.exit(0)
        finally:
            try: await br.close()
            except Exception: pass

asyncio.run(main())

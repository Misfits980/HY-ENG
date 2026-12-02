"""🏡 My Town 에서 한 것은 계정 서버에 안 올라감 → 다른 기기가 저장하면, 돌아왔을 때 「선생님께 맡김(park)」으로 밀려나 사라지는지 (audit 1차 · v742)

무엇을 보나
  한 아이(지어낸 별명 「토토」 · 아이디 toto)가 개인 기기 두 대를 씀 — 휴대폰 A(390×844 · 진짜 터치) · 집 태블릿 B.
  계정 서버는 tools/tests/fake_acct_srv.js (진짜 server/Code.gs + 가짜 시트 + 규칙 흉내 가짜 Firebase /kacct · /kdev) — 진짜 서버에는 안 감.
    ① 선생님이 계정을 만들고(처음 기기 승인 없이 3일) · 휴대폰 A 에서 토토가 로그인 화면(진짜 누르기)으로 로그인 → 이 기기 기록(💎100 · 🪙500)이 계정에 올라감
       (My Town 에 들어가기 전에 A 와 서버가 딱 맞게 맞춰 둠 — 판 끝 저장 누락(leave_nosave)과 섞이지 않게)
    ② A: 「게임 시작」 → 「🏡 My Town」 진짜 터치 → proto/house.html 로 넘어감
    ③ My Town 안에서 HUD 🪙 칸 → 🏦 은행 → 「💱 환전」 → 「💎 1」 사기 (모두 진짜 터치) → 이 기기 🪙 가 줄고 💎 +1
    ④ 아이가 홈 단추로 앱을 내림(화면 숨김 visibilitychange) → 3초 기다림 → 앱이 꺼짐(페이지 닫기)
       ⇒ 이때 계정 서버(/kacct/<토토>/main)에 ③ 이 들어갔는지 봄
    ⑤ 집 태블릿 B 에서 토토 로그인(진짜 누르기 · 서버 기록을 받아 옴) → 💎 +5 (준비) → 화면 숨김 = acct.js 의 진짜 저장 길 → 서버 rev 하나 오름
    ⑥ 휴대폰 A 를 다시 켬(index.html = 홈 화면 앱 start_url) → acct.js 가 켤 때 check
  준비(조작 아님): 계정 만들기 · 첫 기기 기록 넣기 · 「오늘 My Town 통과」 표시를 미리 오늘로(들어가는 순간 저장 묶음이 안 바뀌게) ·
    화면 숨김 흉내(document.hidden) · B 의 💎 +5 · house.html 이 가짜 3D(fake_three.js)로 끝까지 뜨도록 이 시험 안에서만 모자란 이름을 빈 대역으로 덧붙임
    (audit_b_town_bfcache_kid.py 와 같은 대역 · 저장소 파일은 그대로 · 진짜 3D 안 씀).

버그가 있으면
  proto/house.html 은 acct.js 를 안 실어서 My Town 에서 바꾼 hyeng_proto_* · hyeng_wallet_v1 이 계정 서버로 안 감 →
  「BAD ④ My Town 에서 산 것이 계정 서버에 안 올라감 …」
  그사이 B 가 저장하면 A 가 돌아왔을 때 conflict → My Town 에서 한 것은 park(why=conflict) 로 가고 이 기기는 서버(B) 것으로 덮임 →
  「BAD ⑥ My Town 에서 산 💎1 이 사라짐 — A 🪙 … 로 돌아감 · 선생님께 맡김(park) …」 을 찍고 exit 1.
고쳐지면
  My Town 에서 한 것이 계정에 올라가 B 도 받아 오고, A 가 돌아와도 그대로 → 「OK My Town 에서 산 것이 계정에 남음 …」 · exit 0.
  콘솔 오류는 real_errs 로 걸러 「errs [...]」. 화면이 안 뜨거나 준비가 안 되면 「SETUP …」(exit 2 — 시험을 고쳐야 함).
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, json, time, subprocess
import acct723 as A
from acct727 import login
from playwright.async_api import async_playwright

def fail_setup(msg):
    print("SETUP " + msg + " — 시험을 고쳐야 함", flush=True); raise SystemExit(2)

# ── 가짜 3D 에 모자란 이름 — house.html 이 끝까지 돌 만큼만 (그림은 안 그림 · 이 시험 안에서만 · audit_b_town_bfcache_kid.py 와 같음) ──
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
FAKE3D = open(os.path.join(HERE, "fake_three.js"), encoding="utf-8").read() + "\n" + PATCH3D

T0 = time.time()
NOW_MS = int(T0 * 1000)
# 휴대폰 A 에 처음부터 있던 토토 기록 (이것이 로그인 때 계정에 올라감)
SEED = {"hyeng_proto_code": json.dumps("QATO7"), "hyeng_proto_coin": json.dumps(500), "hyeng_proto_bag": json.dumps([]),
        "hyeng_proto_bank": json.dumps({"sv": 0, "st": 0, "svm": 0, "lk": [], "gm": []}),
        "hyeng_wallet_v1": json.dumps({"gems": 100, "pts": 0, "owned": [], "wear": {}, "paid": {"town-merge": 1}, "earned": 100}),
        "hyeng_proto_tut": json.dumps({"s": 99}), "hyeng_proto_epoch": "536", "hyeng_proto_gmerged": "1"}

async def wire(pg, log):
    """저장소 파일 = 깃허브 주소 · 시트(Apps Script) = 가짜 서버의 진짜 Code.gs · Firebase /kacct·/kdev = 가짜 서버 · 나머지 바깥 = 막음"""
    async def gs(r):
        st, out = A.http("POST", "/gs", r.request.post_data or "{}"); await r.fulfill(status=200, body=out, content_type="application/json")
    async def fbr(r):
        u = r.request.url; p = u[len(A.FBH):]
        if not (p.startswith("/kacct") or p.startswith("/kdev")): return await r.fallback()
        path, _, q = p.partition("?"); log.append((round(time.time() - T0, 1), r.request.method, path.replace(".json", "")))
        st, out = A.http(r.request.method, "/fb" + path + ("?" + q if q else ""), r.request.post_data)
        await r.fulfill(status=st, body=out, content_type="application/json")
    async def three(r): await r.fulfill(status=200, body=FAKE3D, content_type="text/javascript")
    await pg.route("**/*", route)
    await pg.route("https://script.google.com/**", gs); await pg.route(A.FBH + "/**", fbr)
    await pg.route(lambda u: u.split("?")[0] == ORIGIN + "three.min.js", three)

async def new_dev(br, vw):
    ctx = await br.new_context(viewport={"width": vw[0], "height": vw[1]}, is_mobile=True, has_touch=True, service_workers="block", timezone_id="Asia/Seoul", locale="ko-KR")
    await ctx.add_init_script("window.HY_FB_LOCAL=1")
    return ctx

async def open_page(ctx, errs, tag, log, path="index.html"):
    pg = await ctx.new_page(); pg.set_default_timeout(30000)
    pg.on("pageerror", lambda e: errs.append(tag + " " + str(e)[:200]))
    pg.on("console", lambda m: errs.append(tag + " " + m.text[:200]) if m.type == "error" else None)
    await wire(pg, log); await pg.goto(ORIGIN + path); await settle(pg)
    for _ in range(4):   # (v744) 켜자마자 다른 기기 기록을 받아 와 새로 켜질 수 있음(고친 뒤 정상) → 새로 켜진 뒤 다시
        try:
            await pg.evaluate("()=>{ const b=document.getElementById('btnNewsOk'); if(b) b.click(); try{ localStorage.setItem('hyeng_admin_ph','0'); }catch(e){} }"); break
        except Exception:
            await pg.wait_for_load_state("load"); await settle(pg)
    return pg

XY = """(sel)=>{ const el=document.querySelector(sel); if(!el) return null; const r=el.getBoundingClientRect(); const x=r.left+r.width/2, y=r.top+r.height/2;
  const top=document.elementFromPoint(x,y); return {x, y, hit: !!top && (top===el || el.contains(top)), vis: r.width>0 && r.height>0 && getComputedStyle(el).visibility!=='hidden'}; }"""
async def tap(pg, sel, what, tries=40):
    """진짜 터치 — 화면 밖이면 보이게 굴리고, 덮여 있으면 비켜질 때까지 조금 기다렸다 누름"""
    c = None
    for i in range(tries):
        try: await pg.locator(sel).first.scroll_into_view_if_needed(timeout=1000)
        except Exception: pass
        c = await pg.evaluate(XY, sel)
        if c and c["vis"] and c["hit"]:
            await pg.touchscreen.tap(c["x"], c["y"]); return
        await pg.wait_for_timeout(150)
    top = await pg.evaluate("(s)=>{ const el=document.querySelector(s); if(!el) return 'no el'; const r=el.getBoundingClientRect(); const t=document.elementFromPoint(r.left+r.width/2, r.top+r.height/2); return t ? (t.id||t.className||t.tagName) : null; }", sel)
    fail_setup(f"못 누름: {what} {sel} {c} (위에 {top})")

async def wait_js(pg, js, ms=15000):
    for _ in range(int(ms / 200)):
        try:
            if await pg.evaluate(js): return True
        except Exception: pass
        await pg.wait_for_timeout(200)
    return False

HIDE = "()=>{ Object.defineProperty(document,'hidden',{configurable:true,get:()=>true}); Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>'hidden'}); document.dispatchEvent(new Event('visibilitychange')); }"
SHOW = "()=>{ delete document.hidden; delete document.visibilityState; document.dispatchEvent(new Event('visibilitychange')); }"
SYNC = "()=>{ const S=JSON.parse(localStorage.getItem('hyeng_acct_sync')||'{}'); return {rev:S.rev|0, same:S.h===Acct.hash(JSON.stringify(Acct.pack())), busy:!!Acct.busy, on:Acct.on()}; }"
LS = """()=>{ const g=k=>{ try{ return JSON.parse(localStorage.getItem(k)); }catch(e){ return localStorage.getItem(k); } };
  return {coin:g('hyeng_proto_coin'), gems:(g('hyeng_wallet_v1')||{}).gems, exch:g('hyeng_proto_exch'), page:location.pathname.split('/').pop()}; }"""
HOUSE_UP = "()=>typeof TECO==='object' && typeof myCode==='string' && !!document.querySelector('#hCoin b') && typeof kidInfo==='function'"

def kacct():
    D = A.db()["db"].get("kacct", {}) or {}
    uid = next(iter(D), None)
    return uid, (D.get(uid) or {}) if uid else {}
def data_of(rec):
    try: return json.loads((rec or {}).get("d") or "{}").get("data", {}) or {}
    except Exception: return {}
def coin_of(rec):
    try: return json.loads(data_of(rec).get("hyeng_proto_coin", "null"))
    except Exception: return None
def gems_of(rec):
    try: return (json.loads(data_of(rec).get("hyeng_wallet_v1", "{}")) or {}).get("gems")
    except Exception: return None

async def main():
    errs = []; bad = []; logA = []; logB = []
    def BAD(m):
        print("BAD " + m, flush=True); bad.append(m)
    node = subprocess.Popen(["node", os.path.join(HERE, "fake_acct_srv.js"), str(A.PORT)], stdout=subprocess.PIPE, text=True)
    br = None
    try:
        if "READY" not in (node.stdout.readline() or ""): fail_setup("가짜 계정 서버가 안 뜸")
        async with async_playwright() as p:
            br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
            # ① 선생님: 계정 만들기 (처음 기기 승인 없이 3일 — 시험이 승인 단계를 건너뛰게)
            tctx = await new_dev(br, (1100, 900)); tp = await open_page(tctx, errs, "T", [])
            r = await tp.evaluate("()=>Online.submit({type:'acctMake', tk:'TK', list:[{rid:'r1', n:'토토', t:'t1', id:'toto', bd:'150309'}]})")
            if not (r and r.get("made") == 1): fail_setup("계정을 못 만듦 " + str(r))
            r = await tp.evaluate("()=>Online.submit({type:'acctOpen', tk:'TK', days:3})")
            if not (r and r.get("ok")): fail_setup("승인 없이 열기 실패 " + str(r))
            await tctx.close()

            # ① 휴대폰 A: 처음부터 있던 기록 → 로그인 (진짜 누르기)
            ctxA = await new_dev(br, (390, 844)); pa = await open_page(ctxA, errs, "A", logA)
            await pa.evaluate("""(o)=>FB.ready().then(()=>Promise.all([FB.set('/hy/roster', o.R), FB.set('/hy/acon', {on:1})])).then(()=>{ Object.keys(o.S).forEach(k=>localStorage.setItem(k, o.S[k])); })""", {"R": A.ROSTER, "S": SEED})
            await pa.reload(); await settle(pa, 2000)
            await login(pa, "toto", "150309"); await settle(pa, 800)
            st = await pa.evaluate(SYNC)
            uid, K = kacct(); m = K.get("main") or {}
            print(f"① A 로그인: {st} · 서버 rev {m.get('rev')} · 🪙 {coin_of(m)} · 💎 {gems_of(m)}", flush=True)
            if not st["on"] or not m or coin_of(m) != 500: fail_setup("A 로그인 · 첫 기록 올리기가 안 됨")
            # A 와 서버를 딱 맞춰 둠 (My Town 에 들어가는 순간 저장 묶음이 안 바뀌게 「오늘 통과」 표시도 미리)
            await pa.evaluate("()=>{ try{ localStorage.setItem('hyeng_town_ok', String(Study.today())); }catch(e){} }")
            for _ in range(4):
                await pa.evaluate(HIDE); await pa.wait_for_timeout(1500); await pa.evaluate(SHOW); await pa.wait_for_timeout(300)
                st = await pa.evaluate(SYNC); m = (kacct()[1].get("main") or {})
                if st["same"] and not st["busy"] and st["rev"] == (m.get("rev") or 0): break
            else: fail_setup(f"A 와 서버가 안 맞춰짐 {st} · 서버 rev {m.get('rev')}")
            rev_before = m.get("rev"); print(f"   들어가기 전 A·서버 맞음: rev {rev_before} · 🪙 {coin_of(m)} · 💎 {gems_of(m)}", flush=True)

            # ② 「게임 시작」 → 「🏡 My Town」 (진짜 터치)
            n0 = len(logA)
            await tap(pa, "#btnGo", "게임 시작")
            await pa.wait_for_timeout(700)
            await tap(pa, "#selRule [data-v=town]", "🏡 My Town 카드")
            try: await pa.wait_for_url("**/proto/house.html*", timeout=60000)
            except Exception: fail_setup("My Town 으로 안 넘어감 " + pa.url)
            if not await wait_js(pa, HOUSE_UP, 60000): fail_setup("My Town(house.html)이 끝까지 안 뜸 " + str(real_errs(errs)[:3]))
            await pa.wait_for_timeout(1500)
            print(f"② My Town 으로 넘어갈 때 A 의 /kacct 요청: {logA[n0:]}", flush=True)
            m = (kacct()[1].get("main") or {})
            if m.get("rev") != rev_before: print(f"   (넘어갈 때 저장이 돎: 서버 rev {rev_before} → {m.get('rev')})", flush=True)
            s0 = await pa.evaluate(LS); print(f"   My Town 켜짐: 이 기기 🪙 {s0['coin']} · 💎 {s0['gems']}", flush=True)

            # ③ 🪙 칸 → 🏦 은행 → 💱 환전 → 💎 1 사기 (진짜 터치)
            await tap(pa, "#hCoin", "HUD 🪙 칸")
            if not await wait_js(pa, "()=>{ const d=document.getElementById('teBank'); return !!d && d.classList.contains('on'); }", 6000): fail_setup("🪙 칸을 눌러도 은행이 안 열림")
            await pa.wait_for_timeout(400)
            await tap(pa, "#teBank [data-tb=ex]", "💱 환전 탭"); await pa.wait_for_timeout(400)
            rate = await pa.evaluate("()=>{ const e=document.querySelector('#teBank .teRate b'); const m=e && /🪙\\s*(\\d+)/.exec(e.innerText); return m ? +m[1] : null; }")
            await tap(pa, "#teBank [data-buy='1']", "💎 1 사기"); await pa.wait_for_timeout(1200)
            s1 = await pa.evaluate(LS)
            print(f"③ 은행에서 💎1 사기 (환율 🪙{rate}): 이 기기 🪙 {s0['coin']} → {s1['coin']} · 💎 {s0['gems']} → {s1['gems']}", flush=True)
            if not (isinstance(s1["coin"], int) and s1["coin"] < s0["coin"] and s1["gems"] == (s0["gems"] or 0) + 1): fail_setup("My Town 에서 💎1 사기가 안 됨 " + str(s1))
            coin1, gems1 = s1["coin"], s1["gems"]

            # ④ 홈 단추로 앱을 내림 → 3초 → 앱 꺼짐
            n1 = len(logA)
            await pa.evaluate(HIDE); await pa.wait_for_timeout(3000)
            uid, K = kacct(); m = K.get("main") or {}
            print(f"④ 앱을 내리고 3초: A 의 /kacct 요청 {logA[n1:]} · 서버 rev {m.get('rev')} · 🪙 {coin_of(m)} · 💎 {gems_of(m)}", flush=True)
            up4 = coin_of(m) == coin1
            if not up4: BAD(f"④ My Town 에서 산 것이 계정 서버에 안 올라감 — 기기 🪙{coin1}·💎{gems1} 인데 서버 main 은 rev {m.get('rev')} · 🪙{coin_of(m)}·💎{gems_of(m)} (house.html 에 계정 저장 없음)")
            await pa.close()

            # ⑤ 집 태블릿 B: 토토 로그인 (서버 기록을 받아 옴) → 💎 +5 → 화면 숨김 = 진짜 저장 길
            ctxB = await new_dev(br, (820, 1180)); pb = await open_page(ctxB, errs, "B", logB)
            await pb.evaluate("""(R)=>FB.ready().then(()=>Promise.all([FB.set('/hy/roster', R), FB.set('/hy/acon', {on:1})]))""", A.ROSTER)
            await pb.reload(); await settle(pb, 2000)
            await login(pb, "toto", "150309"); await settle(pb, 1500)
            if not await wait_js(pb, "()=>Acct.on() && !!localStorage.getItem('hyeng_wallet_v1')", 20000): fail_setup("B 로그인이 안 됨")
            sb = await pb.evaluate(LS); print(f"⑤ B 로그인 → 받아 온 기록: 🪙 {sb['coin']} · 💎 {sb['gems']}", flush=True)
            rv0 = (kacct()[1].get("main") or {}).get("rev")
            await pb.evaluate("()=>Wallet.adjust(5, '시험')")
            for _ in range(3):
                await pb.evaluate(HIDE); await pb.wait_for_timeout(1500); await pb.evaluate(SHOW)
                m = (kacct()[1].get("main") or {})
                if (m.get("rev") or 0) > (rv0 or 0): break
                await pb.wait_for_timeout(500)
            print(f"   B 저장: 서버 rev {rv0} → {m.get('rev')} · 🪙 {coin_of(m)} · 💎 {gems_of(m)}", flush=True)
            if not (m.get("rev") or 0) > (rv0 or 0): fail_setup("B 저장이 서버에 안 감")
            await ctxB.close()
            park0 = set((kacct()[1].get("park") or {}).keys())

            # ⑥ 휴대폰 A 를 다시 켬 (홈 화면 앱 start_url = index.html)
            n2 = len(logA)
            pa = await open_page(ctxA, errs, "A2", logA)
            srv_rev = (kacct()[1].get("main") or {}).get("rev")
            for _ in range(60):
                try:
                    st = await pa.evaluate(SYNC)
                    if st["rev"] == srv_rev and not st["busy"]: break
                except Exception: pass
                await pa.wait_for_timeout(250)
            await pa.wait_for_timeout(1200); await settle(pa, 600)   # 서버 기록을 받으면 0.5초 뒤 새로 켜짐
            toast = ""
            for _ in range(20):
                try: toast = await pa.evaluate("()=>{ const t=document.getElementById('hyToast'); return t ? t.innerText.replace(/\\s+/g,' ').trim() : ''; }")
                except Exception: toast = ""
                if toast: break
                await pa.wait_for_timeout(200)
            s2 = await pa.evaluate(LS)
            uid, K = kacct(); m = K.get("main") or {}
            newp = {k: v for k, v in (K.get("park") or {}).items() if k not in park0}
            pk = [(v.get("why"), coin_of(v), gems_of(v)) for v in newp.values()]
            print(f"⑥ A 다시 켬: /kacct 요청 {[x[1:] for x in logA[n2:]]}", flush=True)
            print(f"   알림 「{toast[:80]}」", flush=True)
            print(f"   A 기기 🪙 {s2['coin']} · 💎 {s2['gems']} (My Town 에서 산 뒤 🪙{coin1}·💎{gems1}) · 서버 main rev {m.get('rev')} 🪙 {coin_of(m)} 💎 {gems_of(m)} · 새 park {pk}", flush=True)

            kept_local = s2["coin"] == coin1
            kept_srv = coin_of(m) == coin1
            parked = [x for x in pk if x[1] == coin1]
            if not (kept_local and kept_srv):
                BAD(f"⑥ My Town 에서 산 💎1 이 사라짐 — A 🪙 {s2['coin']}·💎 {s2['gems']} 로 돌아감 (산 뒤 🪙{coin1}) · 서버 main 🪙 {coin_of(m)}"
                    + (f" · 산 것은 선생님께 맡김(park why={parked[0][0]})" if parked else "") + (f" · 알림 「{toast[:40]}」" if toast else ""))
            E = real_errs(errs)
            print("errs", E[:4], flush=True)
            if bad:
                print(f"BAD My Town(house.html)에서 한 것은 계정에 안 올라가 다른 기기 저장 뒤 돌아오면 맡겨져 사라짐 ({len(bad)}건)", flush=True)
                return 1
            print(f"OK My Town 에서 산 것이 계정에 남음 — A 🪙 {s2['coin']}·💎 {s2['gems']} · 서버 🪙 {coin_of(m)} · park 없음", flush=True)
            return 0
    finally:
        try:
            if br: await br.close()
        except Exception: pass
        node.kill()

if __name__ == "__main__":
    try: rc = asyncio.run(main())
    except SystemExit as e: rc = e.code if isinstance(e.code, int) else 2
    sys.exit(rc)

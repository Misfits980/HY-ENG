"""🔐 판을 끝내고 곧바로 🏡 My Town 으로 가거나 탭을 닫으면, 방금 한 것이 계정 서버에 안 올라가는지 (audit 1차 · v742)

무엇을 보나
  한 아이(지어낸 별명 「토토」 · 아이디 toto)가 휴대폰 A(390×844 · 진짜 터치)와 집 태블릿 B 를 씀.
  계정 서버는 tools/tests/fake_acct_srv.js (진짜 server/Code.gs + 가짜 시트 + 규칙 흉내 가짜 Firebase /kacct · /kdev) — 진짜 서버에는 안 감.
    ① 선생님이 계정을 만들고(처음 기기 승인 없이 3일) · A 에서 토토가 로그인 화면(진짜 누르기)으로 로그인 → A 와 서버를 딱 맞춰 둠
    ② A: ▶ 시작 → 📚 Daily 30 → 책 G3-4 → Stage 1-1 → 「★1 배우기」 끝까지 (답·확인 단추 모두 진짜 터치)
       → 끝 화면 「스테이지로」 → ✕ 메뉴로 → ▶ 시작 → 🏡 My Town 카드 (진짜 터치) → proto/house.html 로 넘어감 → 4초
       ⇒ 이때 계정 서버(/kacct/<토토>/main)에 방금 한 Stage(★)가 들어갔는지 봄
    ③ 마을의 ◀ 게임으로 단추(진짜 터치)로 돌아옴 → Stage 1-2 「★1 배우기」 끝까지 → 끝 화면에서 바로 탭 ✕ 닫기(PC·태블릿 크롬 탭 닫기)
       ⇒ 3초 뒤 계정 서버에 들어갔는지 봄
    ④ 집 태블릿 B 에서 토토 로그인(진짜 누르기 · 서버 기록을 받아 옴) ⇒ A 에서 한 Stage 들이 B 에 보이는지
  준비(조작 아님): 계정 만들기 · 「오늘 My Town 통과」 표시를 미리 오늘로(들어가는 순간 저장 묶음이 안 바뀌게) ·
    맞추기용 화면 숨김 흉내(document.hidden — acct.js 의 진짜 저장 길) · 「다음에 누를 맞는 답」 표시(data-hyt — 누르기는 진짜 터치) ·
    house.html 이 가짜 3D(fake_three.js)로 끝까지 뜨도록 이 시험 안에서만 모자란 이름을 빈 대역으로 덧붙임(audit_c_town_no_acct_save.py 와 같음).
  페이지가 내려가는 중에 나간 요청(keepalive·sendBeacon)은 Playwright route 를 건너뛰므로, 브라우저 프록시를 이 시험 안의 로컬 가짜 프록시로 둠:
    Firebase 주소의 /kacct·/kdev 만 받아 가짜 서버로 넘기고 나머지는 거절 → 진짜 Firebase 로는 절대 안 나가고, 고친 뒤 keepalive 저장도 보임.

버그가 있으면
  acct.js 의 저장은 60초 시계 · visibilitychange · pagehide 뿐이고, Acct.save 는 「GET rev → 답을 받은 뒤 PUT」 이라
  (keepalive·sendBeacon 없음) 문서가 내려가는 순간 GET 이 끊겨 PUT 까지 못 감. index.html 은 판 끝·My Town 들어가기 전에 저장을 안 부름 →
  「BAD ② 판 끝 → 바로 My Town: 계정 서버에 안 올라감 — 기기 ★Stage 1 · 서버 rev 2 ★Stage 0 …」
  「BAD ③ 판 끝 → 바로 탭 닫기: 계정 서버에 안 올라감 …」
  「BAD ④ 다른 기기(B)에 A 에서 한 Stage 가 없음 …」 을 찍고 exit 1.
고쳐지면
  두 경우 모두 서버 main 의 ★Stage 수(sm.st)가 기기와 같고, B 도 그만큼 받아 옴 → 「OK …」 · exit 0.
  ※ 한계: Playwright route 를 켜 둔 탭에서는 「같은 탭 이동(② My Town)」 중 preflight 가 필요한 keepalive PUT 이 막힘(route 없이는 나감 — 직접 확인).
     그래서 pagehide keepalive 만으로 고치면 ② 는 여기서 계속 BAD 로 보일 수 있음 — 판 끝 저장 · My Town 들어가기 전 저장으로 고치면 OK.
     ③ 탭 닫기의 keepalive 는 로컬 가짜 프록시로 들어와 보임.
  판 끝 ~ 떠나기 사이에 60초 저장 시계가 마침 돌아 이미 저장돼 있으면(관찰용 setInterval 기록으로 앎) 판정을 못 하므로 「SETUP …」.
  콘솔 오류는 real_errs 로 걸러 「errs [...]」. 화면이 안 뜨거나 준비가 안 되면 「SETUP …」(exit 2 — 시험을 고쳐야 함 / 다시 돌리기).
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, json, time, subprocess, socket, threading, ssl, tempfile, shutil
import acct723 as A
from acct727 import login
from playwright.async_api import async_playwright

def fail_setup(msg):
    print("SETUP " + msg + " — 시험을 고쳐야 함(또는 다시 돌리기)", flush=True); raise SystemExit(2)

# ── 가짜 3D 에 모자란 이름 — house.html 이 끝까지 돌 만큼만 (그림은 안 그림 · 이 시험 안에서만 · audit_c_town_no_acct_save.py 와 같음) ──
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

# ── 이 시험만의 로컬 가짜 프록시 ──
# 페이지가 내려가는 중(pagehide)에 나간 요청(keepalive · sendBeacon)은 Playwright route 를 건너뛰고 곧장 네트워크로 감(직접 확인함).
# 그래서 브라우저 프록시를 이 프록시로 두고: Firebase 주소(/kacct · /kdev)만 TLS(스스로 만든 인증서)로 받아 가짜 서버로 넘기고, 다른 주소는 모두 거절.
# → 진짜 Firebase 로는 절대 안 나가고, 「고친 뒤 keepalive 로 보낸 저장」도 가짜 서버에 들어가 OK 를 볼 수 있음.
FBHOST = A.FBH.split("//", 1)[1]
PLOG = []
def _readreq(f):
    line = f.readline()
    if not line: return None
    H = {}
    while True:
        l = f.readline()
        if not l or l in (b"\r\n", b"\n"): break
        k, _, v = l.decode("latin-1").partition(":"); H[k.strip().lower()] = v.strip()
    n = int(H.get("content-length") or 0)
    return line.decode("latin-1").strip(), H, (f.read(n) if n else b"")
CORS = "Access-Control-Allow-Origin: *\r\nAccess-Control-Allow-Methods: GET,PUT,POST,PATCH,DELETE\r\nAccess-Control-Allow-Headers: Content-Type\r\n"
def _px_conn(c, sc):
    try:
        f = c.makefile("rb"); rq = _readreq(f)
        if not rq: return
        m = rq[0].split()
        if len(m) < 2 or m[0] != "CONNECT" or m[1] != FBHOST + ":443":
            PLOG.append((round(time.time() - T0, 1), "거절", rq[0][:60])); c.sendall(b"HTTP/1.1 403 Forbidden\r\nContent-Length: 0\r\n\r\n"); return
        c.sendall(b"HTTP/1.1 200 Connection Established\r\n\r\n")
        t = sc.wrap_socket(c, server_side=True); tf = t.makefile("rb")
        while True:
            rq = _readreq(tf)
            if not rq: break
            meth, path = rq[0].split()[:2]
            if meth == "OPTIONS":
                t.sendall(("HTTP/1.1 204 No Content\r\n" + CORS + "Content-Length: 0\r\n\r\n").encode()); continue
            p0 = path.split("?")[0]
            if p0.startswith("/kacct") or p0.startswith("/kdev"):
                PLOG.append((round(time.time() - T0, 1), meth, p0.replace(".json", "").split("/", 3)[-1]))
                st, out = A.http(meth, "/fb" + path, rq[2] or None)
            else: st, out = 404, "{}"
            b = out.encode()
            t.sendall(("HTTP/1.1 %d X\r\n" % st + CORS + "Content-Type: application/json\r\nContent-Length: %d\r\n\r\n" % len(b)).encode() + b)
    except Exception: pass
    finally:
        try: c.close()
        except Exception: pass
def start_proxy():
    td = tempfile.mkdtemp(prefix="hy_leave_")
    subprocess.run(["openssl", "req", "-x509", "-newkey", "rsa:2048", "-nodes", "-keyout", os.path.join(td, "k.pem"), "-out", os.path.join(td, "c.pem"), "-days", "1", "-subj", "/CN=fake-test"], capture_output=True, check=True)
    sc = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER); sc.load_cert_chain(os.path.join(td, "c.pem"), os.path.join(td, "k.pem"))
    S = socket.socket(); S.bind(("127.0.0.1", 0)); S.listen(50)
    def acc():
        while True:
            try: c, _ = S.accept()
            except Exception: return
            threading.Thread(target=_px_conn, args=(c, sc), daemon=True).start()
    threading.Thread(target=acc, daemon=True).start()
    return S, td, S.getsockname()[1]

async def wire(pg, log):
    """저장소 파일 = 깃허브 주소 · 시트(Apps Script) = 가짜 서버의 진짜 Code.gs · Firebase /kacct·/kdev = 가짜 서버 · 나머지 바깥 = 막음"""
    async def gs(r):
        st, out = A.http("POST", "/gs", r.request.post_data or "{}"); await r.fulfill(status=200, body=out, content_type="application/json")
    async def fbr(r):
        u = r.request.url; p = u[len(A.FBH):]
        if not (p.startswith("/kacct") or p.startswith("/kdev")): return await r.fallback()
        path, _, q = p.partition("?"); log.append((round(time.time() - T0, 1), r.request.method, path.replace(".json", "").split("/", 3)[-1]))
        st, out = A.http(r.request.method, "/fb" + path + ("?" + q if q else ""), r.request.post_data)
        await r.fulfill(status=st, body=out, content_type="application/json")
    async def three(r): await r.fulfill(status=200, body=FAKE3D, content_type="text/javascript")
    await pg.route("**/*", route)
    await pg.route("https://script.google.com/**", gs); await pg.route(A.FBH + "/**", fbr)
    await pg.route(lambda u: u.split("?")[0] == ORIGIN + "three.min.js", three)

async def new_dev(br, vw):
    ctx = await br.new_context(viewport={"width": vw[0], "height": vw[1]}, is_mobile=True, has_touch=True, service_workers="block", timezone_id="Asia/Seoul", locale="ko-KR", ignore_https_errors=True)
    # 관찰만: 60초짜리 setInterval 이 돈 때를 적어 둠(acct.js 60초 저장 시계) — 판 끝에 이미 저장돼 있으면 그게 시계 때문인지 앱이 저장한 건지 가르려고
    await ctx.add_init_script("window.HY_FB_LOCAL=1;" + TICK60)
    return ctx

def on_errs(pg, errs, tag):
    pg.on("pageerror", lambda e: errs.append(tag + " " + str(e)[:200]))
    pg.on("console", lambda m: errs.append(tag + " " + m.text[:200]) if m.type == "error" else None)

async def open_page(ctx, errs, tag, log, path="index.html"):
    pg = await ctx.new_page(); pg.set_default_timeout(30000); on_errs(pg, errs, tag)
    await wire(pg, log); await pg.goto(ORIGIN + path); await settle(pg)
    await pg.evaluate("()=>{ const b=document.getElementById('btnNewsOk'); if(b) b.click(); try{ localStorage.setItem('hyeng_admin_ph','0'); StudyUI.FAST=0; }catch(e){} }")
    return pg

XY = """(sel)=>{ const el=document.querySelector(sel); if(!el) return null; el.scrollIntoView({block:'center'}); const r=el.getBoundingClientRect(); const x=r.left+r.width/2, y=r.top+r.height/2;
  const top=document.elementFromPoint(x,y); return {x, y, hit: !!top && (top===el || el.contains(top)), vis: r.width>0 && r.height>0 && getComputedStyle(el).visibility!=='hidden' && getComputedStyle(el).display!=='none'}; }"""
async def tap(pg, sel, what, tries=40):
    """진짜 터치 — 덮여 있으면 비켜질 때까지 조금 기다렸다 누름"""
    c = None
    for i in range(tries):
        try: c = await pg.evaluate(XY, sel)
        except Exception: c = None
        if c and c["vis"] and c["hit"]:
            await pg.touchscreen.tap(c["x"], c["y"]); return
        await pg.wait_for_timeout(150)
    fail_setup(f"못 누름: {what} {sel} {c}")

# 지금 문제에서 「다음에 누를 것」 하나(맞는 답)를 표시(data-hyt) — 누르기는 파이썬이 진짜 터치로 (audit_a_town_prac_count.py 와 같음)
NEXT = r"""()=>{ const U=StudyUI, $=id=>document.getElementById(id);
  document.querySelectorAll('[data-hyt]').forEach(e=>e.removeAttribute('data-hyt'));
  const mk=(el, kind)=>{ if(!el) return {kind:'none', why:kind, i:U.i, t:(U.qs[U.i]||{}).t}; el.setAttribute('data-hyt','1'); return {kind, i:U.i}; };
  const done=$('stDone'); if(done && done.style.display!=='none') return {kind:'done'};
  if(!$('stLesson') || $('stLesson').style.display==='none') return {kind:'off'};
  const ck=$('stCheck');
  if(U._brk) return mk(ck,'brk');
  const q=U.qs[U.i]; if(!q) return {kind:'noq'};
  if(U.locked) return mk(ck,'cont');
  const opt=k=>document.querySelector('#stQ .stOpt[data-k="'+k+'"]');
  if(q.t==='intro'){
    if(q.hd==='sort'){ q.pick=q.pick||{}; const w=q.ws.find(o=>!q.pick[o.en]); if(w){ const i=q.ws.indexOf(w); return mk(document.querySelector('[data-sr="'+CSS.escape(w.en)+'"][data-sv="'+(i%3===0?'s':'c')+'"]'),'sort'); } return mk(ck,'intro'); }
    return mk(ck,'intro'); }
  if(q.so) return mk(opt(q.opts.indexOf(q.ans)),'opt');
  if(q.t==='order'){ const pk=q.pk||[]; if(pk.length<q.x.ch.length){ const c=q.x.ch[pk.length]; const k=q.tiles.findIndex((ci,j)=>q.x.ch[ci]===c && pk.indexOf(j)<0); return mk(document.querySelector('.odT[data-o="'+k+'"]'),'order'); } return mk(ck,'check'); }
  if(q.t==='kdict'){ const A=q.kans||q.w.en, g=q.got||''; if(g.length<A.length) return mk(document.querySelector('.kdK[data-kk="'+CSS.escape(A[g.length])+'"]'),'key'); return mk(ck,'check'); }
  if(q.t==='match'){ q.ok=q.ok||{}; const w=q.ws.find(o=>!q.ok[o.en]); if(!w) return {kind:'wait'}; if(q.pick!==w.en) return mk(document.querySelector('.stM.en[data-en="'+CSS.escape(w.en)+'"]'),'mEn'); return mk(document.querySelector('.stM.ko[data-ko="'+CSS.escape(w.en)+'"]'),'mKo'); }
  if(q.t==='drag'){ q.done=q.done||{}; const w=q.ws.find(o=>!q.done[o.en]); if(!w) return {kind:'wait'}; if(q.pick && q.pick.dataset && q.pick.dataset.en===w.en) return mk(document.querySelector('.dgT[data-en="'+CSS.escape(w.en)+'"]'),'dgT'); return mk(document.querySelector('.dgChip[data-en="'+CSS.escape(w.en)+'"]'),'dgChip'); }
  if(q.t==='blend') return mk(opt(q.opts.indexOf(q.mid)),'opt');
  if(q.t==='sentp') return mk(opt(q.opts.indexOf(q.form)),'opt');
  if(q.t==='past') return mk(opt(q.opts.indexOf(q.w.en)),'opt');
  if(q.t==='find') return mk(opt(q.toks.findIndex(o=>o.ok)),'opt');
  if(q.t==='spell'||q.t==='dict'){ const A=q.w.en, g=q.got||''; if(g.length<A.length){ const b=[...document.querySelectorAll('#stQ .stTile')].find(x=>!x.disabled && x.textContent===A[g.length]); return mk(b,'tile'); } return mk(ck,'check'); }
  if(q.t==='ox'||q.t==='oxs') return mk(opt(q.truth?0:1),'opt');
  return mk(opt(q.opts.findIndex(o=>o.en===q.w.en)),'opt'); }"""

async def answer(pg, max_taps=1200):
    """진짜 터치로 맞는 답을 눌러 끝 화면까지"""
    last, same = None, 0
    for _ in range(max_taps):
        n = await pg.evaluate(NEXT); k = n["kind"]
        if k == "done": return "done"
        if k in ("off", "noq"): return k
        if k == "wait": await pg.wait_for_timeout(300); continue
        if k == "none": fail_setup("누를 답을 못 찾음 " + json.dumps(n, ensure_ascii=False))
        cur = (n.get("i"), k)
        same = same + 1 if cur == last and k not in ("tile", "key", "order") else 0; last = cur
        if same > 12: fail_setup("같은 문제에서 멈춤 " + json.dumps(n, ensure_ascii=False))
        await tap(pg, "[data-hyt]", k, tries=6)
        await pg.wait_for_timeout(450 if k in ("dgChip", "dgT") else 70)
    return "max"

async def stage(pg, i, label, first):
    """▶ 시작 → 📚 Daily 30 → (처음이면 책 G3-4) → Stage 동그라미 → ★1 배우기 → 끝까지 (모두 진짜 터치)"""
    await tap(pg, "#btnGo", "▶ 시작"); await pg.wait_for_timeout(600)
    await tap(pg, '#selRule [data-v="daily"]', "📚 Daily 30 카드"); await pg.wait_for_timeout(900)
    if first:
        await tap(pg, '[data-sb="book"]', "책 메뉴"); await pg.wait_for_timeout(400)
        await tap(pg, '#stTabs .stCat[data-b="g34"]', "G3-4"); await pg.wait_for_timeout(700)
    await tap(pg, '#stMap .stDot[data-i="%d"]' % i, label); await pg.wait_for_timeout(500)
    lb = await pg.evaluate("()=>{ const b=document.querySelector('#stPop.on .stGo'); return b ? b.innerText.replace(/\\s+/g,' ').trim() : ''; }")
    if "★1" not in lb: fail_setup(f"{label} 창이 ★1 배우기가 아님: 「{lb}」")
    await tap(pg, "#stPop.on .stGo", label + " ★1 배우기"); await pg.wait_for_timeout(600)
    r = await answer(pg)
    if r != "done": fail_setup(f"{label} 끝 화면까지 못 감 ({r})")

TICK60 = "(()=>{ const si=window.setInterval; window.__t60=[]; window.setInterval=function(f,ms,...a){ if(ms===60000 && typeof f==='function'){ const g=f; f=function(){ window.__t60.push(Date.now()); return g.apply(this, arguments); }; } return si.call(this,f,ms,...a); }; })();"
TICKS = "(t)=>(window.__t60||[]).filter(x=>x>=t).length"
NOW = "()=>Date.now()"
HIDE = "()=>{ Object.defineProperty(document,'hidden',{configurable:true,get:()=>true}); Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>'hidden'}); document.dispatchEvent(new Event('visibilitychange')); }"
SHOW = "()=>{ delete document.hidden; delete document.visibilityState; document.dispatchEvent(new Event('visibilitychange')); }"
SYNC = "()=>{ const S=JSON.parse(localStorage.getItem('hyeng_acct_sync')||'{}'); return {rev:S.rev|0, same:S.h===Acct.hash(JSON.stringify(Acct.pack())), busy:!!Acct.busy, on:Acct.on()}; }"
SUM = "()=>Acct.sum()"
HOUSE_UP = "()=>typeof TECO==='object' && typeof myCode==='string' && !!document.querySelector('#hCoin b') && typeof kidInfo==='function'"

def main_rec():
    D = A.db()["db"].get("kacct", {}) or {}
    uid = next(iter(D), None)
    return ((D.get(uid) or {}).get("main") or {}) if uid else {}
def srv():
    m = main_rec(); sm = m.get("sm") or {}
    return {"rev": m.get("rev"), "st": sm.get("st"), "g": sm.get("g"), "e": sm.get("e")}
def reqs(log, n0): return [x[1] + " " + x[2] for x in log[n0:]]
def preqs(q0): return [x[1] + " " + x[2] for x in PLOG[q0:] if x[1] != "거절"]

async def wait_js(pg, js, ms=15000):
    for _ in range(int(ms / 200)):
        try:
            if await pg.evaluate(js): return True
        except Exception: pass
        await pg.wait_for_timeout(200)
    return False

async def main():
    errs = []; bad = []; logA = []; logB = []
    def BAD(m):
        print("BAD " + m, flush=True); bad.append(m)
    node = subprocess.Popen(["node", os.path.join(HERE, "fake_acct_srv.js"), str(A.PORT)], stdout=subprocess.PIPE, text=True)
    br = None; PS = None; td = None
    try:
        if "READY" not in (node.stdout.readline() or ""): fail_setup("가짜 계정 서버가 안 뜸")
        try: PS, td, px = start_proxy()
        except Exception as e: fail_setup("로컬 가짜 프록시를 못 띄움 " + repr(e)[:120])
        async with async_playwright() as p:
            # route 가 못 잡은 요청(내려가는 중 keepalive 등)은 로컬 가짜 프록시로 → 진짜 바깥 주소로는 절대 안 나감
            br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:%d" % px}, args=["--ignore-certificate-errors"])
            # ① 선생님: 계정 만들기 (처음 기기 승인 없이 3일)
            tctx = await new_dev(br, (1100, 900)); tp = await open_page(tctx, errs, "T", [])
            r = await tp.evaluate("()=>Online.submit({type:'acctMake', tk:'TK', list:[{rid:'r1', n:'토토', t:'t1', id:'toto', bd:'150309'}]})")
            if not (r and r.get("made") == 1): fail_setup("계정을 못 만듦 " + str(r))
            r = await tp.evaluate("()=>Online.submit({type:'acctOpen', tk:'TK', days:3})")
            if not (r and r.get("ok")): fail_setup("승인 없이 열기 실패 " + str(r))
            await tctx.close()

            # ① 휴대폰 A: 로그인 (진짜 누르기)
            ctxA = await new_dev(br, (390, 844)); pa = await open_page(ctxA, errs, "A", logA)
            await pa.evaluate("""(R)=>FB.ready().then(()=>Promise.all([FB.set('/hy/roster', R), FB.set('/hy/acon', {on:1})]))""", A.ROSTER)
            await pa.reload(); await settle(pa, 2000)
            await login(pa, "toto", "150309"); await settle(pa, 1200)
            if not await wait_js(pa, "()=>Acct.on()", 15000): fail_setup("A 로그인이 안 됨")
            await pa.evaluate("()=>{ const b=document.getElementById('btnNewsOk'); if(b) b.click(); try{ StudyUI.FAST=0; localStorage.setItem('hyeng_town_ok', String(Study.today())); }catch(e){} }")
            st = None
            for _ in range(5):
                await pa.evaluate(HIDE); await pa.wait_for_timeout(1500); await pa.evaluate(SHOW); await pa.wait_for_timeout(300)
                st = await pa.evaluate(SYNC); s = srv()
                if st["same"] and not st["busy"] and st["rev"] == (s["rev"] or 0): break
            else: fail_setup(f"A 와 서버가 안 맞춰짐 {st} · 서버 {srv()}")
            print(f"① A 로그인 · 서버와 맞춤: {st} · 서버 {srv()}", flush=True)

            # ② Stage 1-1 끝 → 곧바로 🏡 My Town
            await stage(pa, 0, "Stage 1-1", True)
            tdone1 = await pa.evaluate(NOW) - 2000
            L1 = await pa.evaluate(SUM); st1 = await pa.evaluate(SYNC); s1 = srv()
            print(f"② Stage 1-1 끝: 기기 {L1} · 마지막 맞춤 rev {st1['rev']} (같음 {st1['same']}) · 서버 {s1}", flush=True)
            await tap(pa, "#stBack", "스테이지로"); await pa.wait_for_timeout(500)
            await tap(pa, '[data-sb="close"]', "✕ 메뉴로"); await pa.wait_for_timeout(500)
            await tap(pa, "#btnGo", "▶ 시작"); await pa.wait_for_timeout(500)
            stx = await pa.evaluate(SYNC); s1 = srv()
            if (s1["st"] or 0) >= (L1.get("st") or 0):   # 판 끝에 이미 서버에 있음 = 고쳐졌거나, 60초 시계가 마침 겹침
                if await pa.evaluate(TICKS, tdone1): fail_setup(f"판 끝 ~ My Town 사이에 60초 저장 시계가 겹쳐서 판정 못 함 {stx} · 서버 {s1}")
                print(f"   (판 끝에 이미 계정에 저장됨 — 60초 시계 아님 · 서버 {s1})", flush=True)
            n0 = len(logA); q0 = len(PLOG)
            await tap(pa, '#selRule [data-v="town"]', "🏡 My Town 카드")
            try: await pa.wait_for_url("**/proto/house.html*", timeout=30000)
            except Exception: fail_setup("My Town 으로 안 넘어감 " + pa.url)
            up = await wait_js(pa, HOUSE_UP, 30000)
            await pa.wait_for_timeout(4000)
            s2 = srv()
            print(f"   My Town 으로 넘어감 (마을 다 뜸 {up}) · 4초 뒤: A 의 /kacct 요청 {reqs(logA, n0)} · route 밖(프록시) {preqs(q0)} · 서버 {s2}", flush=True)
            if (s2["st"] or 0) < (L1.get("st") or 0):
                BAD(f"② 판 끝 → 바로 My Town: 계정 서버에 안 올라감 — 기기 ★Stage {L1.get('st')} · 💎{L1.get('g')} 인데 서버 main rev {s2['rev']} · ★Stage {s2['st']} · 💎{s2['g']} (나간 /kacct 요청 {len(logA) - n0 + len(preqs(q0))}개)")

            # ③ ◀ 게임으로 → Stage 1-2 끝 → 곧바로 탭 ✕
            await tap(pa, "a.btn.back", "◀ 게임으로")
            try: await pa.wait_for_url("**/index.html*", timeout=30000)
            except Exception: fail_setup("게임으로 안 돌아옴 " + pa.url)
            await settle(pa, 2500)
            await pa.evaluate("()=>{ const b=document.getElementById('btnNewsOk'); if(b) b.click(); try{ StudyUI.FAST=0; }catch(e){} }")
            back = await pa.evaluate(SYNC); print(f"③ 게임으로 돌아옴: {back} · 서버 {srv()}", flush=True)
            await stage(pa, 1, "Stage 1-2", False)
            tdone2 = await pa.evaluate(NOW) - 2000
            L2 = await pa.evaluate(SUM); st2 = await pa.evaluate(SYNC); s3 = srv()
            print(f"   Stage 1-2 끝: 기기 {L2} · 마지막 맞춤 rev {st2['rev']} (같음 {st2['same']}) · 서버 {s3}", flush=True)
            if (s3["st"] or 0) >= (L2.get("st") or 0):
                if await pa.evaluate(TICKS, tdone2): fail_setup(f"판 끝 ~ 탭 닫기 사이에 60초 저장 시계가 겹쳐서 판정 못 함 {st2} · 서버 {s3}")
                print(f"   (판 끝에 이미 계정에 저장됨 — 60초 시계 아님 · 서버 {s3})", flush=True)
            n1 = len(logA); q1 = len(PLOG)
            await pa.close(run_before_unload=True); await asyncio.sleep(3)
            s4 = srv()
            print(f"   끝 화면에서 탭 ✕ → 3초 뒤: A 의 /kacct 요청 {reqs(logA, n1)} · route 밖(프록시) {preqs(q1)} · 서버 {s4}", flush=True)
            if (s4["st"] or 0) < (L2.get("st") or 0):
                BAD(f"③ 판 끝 → 바로 탭 닫기: 계정 서버에 안 올라감 — 기기 ★Stage {L2.get('st')} · 💎{L2.get('g')} 인데 서버 main rev {s4['rev']} · ★Stage {s4['st']} · 💎{s4['g']} (나간 /kacct 요청 {len(logA) - n1 + len(preqs(q1))}개)")
            await ctxA.close()

            # ④ 집 태블릿 B: 토토 로그인 → 받아 온 기록
            ctxB = await new_dev(br, (820, 1180)); pb = await open_page(ctxB, errs, "B", logB)
            await pb.evaluate("""(R)=>FB.ready().then(()=>Promise.all([FB.set('/hy/roster', R), FB.set('/hy/acon', {on:1})]))""", A.ROSTER)
            await pb.reload(); await settle(pb, 2000)
            await login(pb, "toto", "150309"); await settle(pb, 1500)
            if not await wait_js(pb, "()=>Acct.on() && JSON.parse(localStorage.getItem('hyeng_acct_sync')||'{}').rev>0", 20000): fail_setup("B 로그인이 안 됨")
            await pb.wait_for_timeout(800); await settle(pb, 600)
            LB = await pb.evaluate(SUM)
            print(f"④ B 로그인 → 받아 온 기록 {LB} (A 에서 끝낸 기록 {L2}) · 서버 {srv()}", flush=True)
            if (LB.get("st") or 0) < (L2.get("st") or 0):
                BAD(f"④ 다른 기기(B)에 A 에서 한 Stage 가 없음 — A ★Stage {L2.get('st')} · 💎{L2.get('g')} → B ★Stage {LB.get('st')} · 💎{LB.get('g')}")
            await ctxB.close()

            E = real_errs(errs)
            print("errs", E[:4], flush=True)
            if bad:
                print(f"BAD 판 끝에 바로 My Town 으로 가거나 탭을 닫으면 계정 저장이 안 나감 — acct.js 저장이 GET 뒤 PUT(keepalive 없음) · 판 끝 저장 없음 ({len(bad)}건)", flush=True)
                return 1
            print(f"OK 판 끝 → 바로 My Town · 바로 탭 닫기 모두 계정에 올라감 — 서버 {srv()} · B {LB}", flush=True)
            return 0
    finally:
        try:
            if br: await br.close()
        except Exception: pass
        node.kill()
        try:
            if PS: PS.close()
        except Exception: pass
        if td: shutil.rmtree(td, ignore_errors=True)

if __name__ == "__main__":
    try: rc = asyncio.run(main())
    except SystemExit as e: rc = e.code if isinstance(e.code, int) else 2
    sys.exit(rc)

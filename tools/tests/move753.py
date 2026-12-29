"""(v753 P3-0) 🏃 My Town 움직임 재기 — 통과/실패 시험이 아니라 숫자를 남기는 도구 (perf738 · mtperf 처럼 · FAST 아님)
   고치기 전(untouched) 숫자와 고친 뒤 숫자를 같은 컴퓨터에서 나란히 비교하려고 만듦.
   게임 코드는 읽기만 함: 늘 있는 이름(VLN · vlApply · NET · HOUSE · TOON · MG · camC)에 기대고,
   새로 생기는 것(NET.putQ · window.NMOVE · vlZone · HOUSE.vlPause)은 있으면 기록만 함(없어도 됨).

   ① 친구 튐   : 페이지 하나에 가짜 친구 1명 → 두 길(원 · 곧게 2초+90도+서기) × 보내기 규칙(지금 old / 새 new) × 60장/초 · 8장/초(바쁜 기다림)
                 그물 흉내(늦음 60~250ms · 6% 는 700ms · 순서 그대로) → vlApply → 매 프레임 VLN.peers 자리
                 → 튄 거리(한 프레임 움직임 − 진짜 움직임) 최대·95%·평균 · 늦음 평균·최대 · 섰는데도 움직인 초 · 1분에 보낸 수
   ② 입력→화면 : #ijoy 누름 → 첫 움직인 그림 ms · 뗌 → 멈춘 그림 ms · 더 간 거리 · 카메라 멈출 때까지 ms (보통 CPU · CPU 4배)
                 + 섬에서 가만히 9초 / 걷기 8.5초 동안 내 자리 PUT 수(진짜 3D 그림 속도에서) + 키보드(한글 입력 상태 · w · ↑ · blur)
   ③ 옛 아이패드: 사파리 15 UA · 768×1024 · CPU 4배 · 친구 0명/10명 → fps · 한 프레임 JS ms(vlTick 따로) · 1초 걸어서 간 거리
   ④ 1시간 다운로드: 두 기기 + 가짜 계속 받기(FAKE_ES) · 걷기/서기 각 --dl-sec 초(기본 60) → PUT 수 · 계속 받기 한 번의 글 바이트(그대로 셈) → n² 로 15·30명
   ⑤ 오락실   : 아레나 둘이(튄 거리 = 한 프레임 움직임 − A 진짜 움직임(3·sin 식) · rAF 간격) · 발판 같이 하기에서 판 넘길 때 친구 미끄러짐 · 봇 지표(혼자 하기)

   쓰는 법 (3D 는 한 번에 하나만 — flock 으로 감싸기):
     flock /tmp/claude-0/-home-user-HY-ENG/df23b4ce-125e-55ff-abe7-7c90fc0ebc6b/scratchpad/b753/3d.lock python3 move753.py --tag now
     --only ①②  또는  --only 1,2,5   (번호 · ①~⑤ 모두 가능)      --tag 이름      --out 파일(기본 out/move753_<tag>.json · 태그 기본 = GAME_VER)
     --root DIR   게임을 다른 체크아웃에서 서빙 (예: 고치기 전 .wt/base753 와 합친 결과를 같은 컴퓨터에서 연달아)
     --cmp A.json B.json   전/후 표 (바뀐 %)      --merge   이미 있는 --out 파일에서 --only 부분만 바꿔 넣음(다시 잰 것 끼워 넣기)
     --dur 24 (① 초) · --dl-sec 60 (④ 초) · --bot-sec 60 (⑤ 봇 초) · --arena-sec 10 · --quick (짧게: 모든 시간 1/3 · 점검용)
   바깥으로 못 나가게: 죽은 프록시(harness 가 걸어 줌) + 서비스 워커 막기 + 가짜 Firebase(fakefb) · 이름은 지어낸 별명만"""
import sys, os, json, re, math, time, asyncio

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

def arg(name, dflt=None, cast=str):
    if name in sys.argv:
        i = sys.argv.index(name)
        if i + 1 < len(sys.argv): return cast(sys.argv[i + 1])
    return dflt

# ── 비교표 (브라우저 필요 없음) ─────────────────────────────────────────────
def flat(o, pre=""):
    r = {}
    if isinstance(o, dict):
        for k, v in o.items():
            if k in ("errs", "raw", "hooks", "samples", "bodySample"): continue
            r.update(flat(v, pre + ("." if pre else "") + str(k)))
    elif isinstance(o, bool): pass
    elif isinstance(o, (int, float)): r[pre] = o
    return r

def cmp_main(a, b):
    A, B = json.load(open(a)), json.load(open(b))
    fa, fb = flat(A.get("sections", A)), flat(B.get("sections", B))
    print("전 = %s (%s · %s)\n후 = %s (%s · %s)" % (a, A.get("ver"), A.get("tag"), b, B.get("ver"), B.get("tag")))
    print("%-62s %12s %12s %9s" % ("항목", "전", "후", "바뀜"))
    n = 0
    for k in fa:
        if k not in fb: continue
        x, y = fa[k], fb[k]
        pct = "·" if x == y else ("%+.0f%%" % ((y - x) / abs(x) * 100) if x else "(전 0)")
        print("%-62s %12s %12s %9s" % (k[:62], x, y, pct)); n += 1
    only = [k for k in fb if k not in fa][:12]
    if only: print("후에만 있는 항목(앞 12개):", ", ".join(only))
    print("(%d개 항목 비교)" % n)

if "--cmp" in sys.argv:
    i = sys.argv.index("--cmp"); cmp_main(sys.argv[i + 1], sys.argv[i + 2]); sys.exit(0)

# ── 여기서부터 재기 ────────────────────────────────────────────────────────
os.environ.setdefault("HY_REAL3D", "1")
import harness
ROOT = os.path.abspath(arg("--root", harness.SITE))
harness.SITE = ROOT                      # 게임 파일을 이 폴더에서 서빙 (fakefb.fake → harness.route 가 읽음)
from harness import ORIGIN, real_errs
import fakefb
from fakefb import fake
from playwright.async_api import async_playwright

QUICK = "--quick" in sys.argv
def tm(x): return max(4, x // 3) if QUICK else x
DUR = tm(arg("--dur", 24, int)); DL_SEC = tm(arg("--dl-sec", 60, int)); BOT_SEC = tm(arg("--bot-sec", 60, int)); ARENA_SEC = tm(arg("--arena-sec", 10, int))
RATE = float(os.environ.get("HY_CPU", "4"))
OLDUA = "Mozilla/5.0 (iPad; CPU OS 15_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.6 Mobile/15E148 Safari/604.1"
DEAD = {"server": "http://127.0.0.1:9", "bypass": "127.0.0.1,localhost"}
LAUNCH = ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--enable-precise-memory-info"]
CIRC = {"1": "①", "2": "②", "3": "③", "4": "④", "5": "⑤"}

def game_ver(root):
    try:
        m = re.search(r'const GAME_VER\s*=\s*"([^"]+)"', open(os.path.join(root, "index.html"), encoding="utf-8").read())
        return m.group(1) if m else "?"
    except Exception: return "?"
VER = game_ver(ROOT)

def parse_only(s):
    if not s: return ["1", "2", "3", "4", "5"]
    r = []
    for ch in s:
        if ch in "12345": r.append(ch)
        else:
            for k, v in CIRC.items():
                if v == ch: r.append(k)
    return sorted(set(r)) or ["1", "2", "3", "4", "5"]
ONLY = parse_only(arg("--only", "", str))
TAG = arg("--tag", "", str) or VER
OUTF = arg("--out", "", str) or os.path.join(HERE, "out", "move753_%s.json" % TAG)

def say(*a): print(*a, flush=True)

# ── 공통: 페이지 열고 섬까지 들어가기 ────────────────────────────────────
async def open_isle(br, vw=480, vh=360, code="TOTO7", nick="토토", ua=None, mobile=False, dsf=1, es=False, rt=fake, perf_off=True, cpu=1, extra_init=None):
    kw = dict(viewport={"width": vw, "height": vh}, device_scale_factor=dsf, service_workers="block")
    if ua: kw.update(user_agent=ua, is_mobile=mobile, has_touch=mobile)
    ctx = await br.new_context(**kw)
    if ua: await ctx.add_init_script("Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>4});")
    if es: await ctx.add_init_script(FAKE_ES)
    pg = await ctx.new_page(); pg.set_default_timeout(240000)
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
    await pg.route("**/*", rt)
    await pg.goto(ORIGIN + "proto/house.html?isle=1" + ("&perf=off" if perf_off else "")); await pg.wait_for_timeout(300)
    await pg.evaluate("""([c,n])=>{ Object.keys(localStorage).filter(k=>k.startsWith('hyeng_')).forEach(k=>localStorage.removeItem(k));
        localStorage.setItem('hyeng_proto_code', JSON.stringify(c)); localStorage.setItem('hyeng_nick', n); localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99})); localStorage.setItem('hyeng_isle_v5','1'); }""", [code, nick])
    cdp = None
    if cpu > 1:
        cdp = await ctx.new_cdp_session(pg); await cdp.send("Emulation.setCPUThrottlingRate", {"rate": cpu})
    await pg.reload(); await pg.wait_for_timeout(2200)
    for _ in range(900):
        try:
            if await pg.evaluate("()=>!!(window.HOUSE && window.ISLE && renderer && renderer.info.render.frame>2)"): break
        except Exception: pass
        await pg.wait_for_timeout(200)
    if await pg.evaluate("()=>HOUSE.place()") != "isle": await pg.evaluate("()=>ISLE.enter()")
    for _ in range(600):
        try:
            if await pg.evaluate("()=>HOUSE.place()==='isle' && !HOUSE.trip().busy && VLN.on"): break
        except Exception: pass
        await pg.wait_for_timeout(250)
    await pg.wait_for_timeout(1500)
    # 가짜 Firebase 의 2초 받기(GET)가 가짜 친구를 지우지 않게 (jump_now · mt10 과 같은 방법)
    await pg.evaluate("()=>{ const og=NET.get; NET.get=function(p){ if(window.__fakeTree && p===VLN.path) return Promise.resolve(window.__fakeTree()); return og.apply(this, arguments); }; }")
    return ctx, pg, errs, cdp

HOOKS = """()=>{ const h={}; try{ h.NETputQ=typeof NET!=='undefined' && typeof NET.putQ==='function'; }catch(e){}
  try{ h.NMOVE=!!window.NMOVE; }catch(e){} try{ h.vlZone=typeof window.vlZone==='function' || !!(window.VLN && VLN.zone); }catch(e){}
  try{ h.vlPause=!!(window.HOUSE && typeof HOUSE.vlPause==='function'); }catch(e){} try{ h.MGtrack=!!(window.MG && MG.track); }catch(e){}
  try{ h.camC=typeof camC!=='undefined'; }catch(e){} try{ h.GAME_VER=window.GAME_VER||null; }catch(e){} return h; }"""

# 가짜 계속 받기 (mgnet714 와 같은 것) + 글 바이트 세기: 섬 친구 경로(/hy/day/i5…)에서 온 put 마다 글자 수를 코드별로 모음
FAKE_ES = """(()=>{ window.__esLog={ev:[], init:0}; const TE=new TextEncoder();
  class FES{ constructor(url){ this.url=url; this.readyState=0; this.L={}; this.first=true; this.closed=false; this.onerror=null; window.__fesN=(window.__fesN||0)+1; this.isle=/\\/hy\\/day\\/i5/.test(url); setTimeout(()=>this.run(), 30); }
    addEventListener(k,f){ (this.L[k]=this.L[k]||[]).push(f); } close(){ this.closed=true; this.readyState=2; }
    emit(k,m){ if(this.isle){ const b=TE.encode('event: '+k+'\\ndata: '+JSON.stringify(m)+'\\n\\n').length; if(m.path==='/') window.__esLog.init+=b; else window.__esLog.ev.push([Date.now(), m.path, b]); }
      (this.L[k]||[]).forEach(f=>{ try{ f({data:JSON.stringify(m)}); }catch(e){} }); }
    async run(){ this.readyState=1; while(!this.closed){ let d=null; try{ const r=await fetch(this.url+(this.url.indexOf('?')>=0?'&':'?')+'fes=1', {cache:'no-store'}); d=await r.json(); }catch(e){} if(this.closed) break; this.diff(d); await new Promise(r=>setTimeout(r,40)); } }
    diff(d){ const J=x=>JSON.stringify(x===undefined?null:x); if(this.first){ this.first=false; this.prev=JSON.parse(J(d)); this.emit('put',{path:'/',data:d}); return; }
      const P=this.prev||{}, N=d||{}; if(!d && this.prev){ this.emit('put',{path:'/',data:null}); this.prev=null; return; }
      new Set([...Object.keys(P),...Object.keys(N)]).forEach(k=>{ const a=P[k], b=N[k]; if(J(a)===J(b)) return;
        if(a && b && typeof a==='object' && typeof b==='object' && !Array.isArray(a) && !Array.isArray(b) && k!=='h'){ new Set([...Object.keys(a),...Object.keys(b)]).forEach(kk=>{ if(J(a[kk])!==J(b[kk])) this.emit('put',{path:'/'+k+'/'+kk, data:b[kk]===undefined?null:b[kk]}); }); }
        else this.emit('put',{path:'/'+k, data:b===undefined?null:b}); });
      this.prev=JSON.parse(J(d)); } }
  window.EventSource=FES; })();"""

def q(A, p):
    if not A: return None
    S = sorted(A); return S[min(len(S) - 1, int(len(S) * p))]
def mean(A): return sum(A) / len(A) if A else None
def r3(x, n=3): return None if x is None else round(x, n)

# ═════ ① 친구 튐 ═══════════════════════════════════════════════════════════
SIM = r"""(cfg)=>new Promise(res=>{ const FPS=cfg.fps, DUR=cfg.dur, NEW=cfg.send==="new", PATH=cfg.path, K=cfg.key; let s=11; const rnd=()=>{ s=(s*9301+49297)%233280; return s/233280; };
  renderer.render=()=>{};   /* 그리기 끔 (계산·받기는 그대로) */
  let TR=null, trPrev=null; const TJ=[], TE=[]; try{ if(window.MG && MG.track) TR=MG.track({delay:0.12}); }catch(e){ TR=null; }
  const hp=HOUSE.hero().g.position, cx=hp.x+3, cz=hp.z+3, R=4, V=3.4;
  const truth=t=>{ if(PATH==="circle"){ const cyc=4.5; let walked=Math.floor(t/cyc)*3+Math.min(3, t%cyc); const a=walked*V/R, w=(t%cyc)<3; return {x:cx+Math.cos(a)*R, z:cz+Math.sin(a)*R, w, vx:w?-Math.sin(a)*V:0, vz:w?Math.cos(a)*V:0}; }
    /* 곧게 2초 → 90도 꺾어 1초 → 서기 1.5초 (한 번 가면 되돌아옴) */
    const cyc=4.5, k=Math.floor(t/cyc), u=t%cyc, sg=(k%2===0?1:-1), ox=(k%2===0?cx:cx+2*V), oz=(k%2===0?cz:cz+V); let x, z, vx=0, vz=0, w=true;
    if(u<2){ x=ox+sg*V*u; z=oz; vx=sg*V; } else if(u<3){ x=ox+sg*V*2; z=oz+sg*V*(u-2); vz=sg*V; } else { x=ox+sg*V*2; z=oz+sg*V; w=false; }
    return {x, z, w, vx, vz}; };
  VLN.tree[K]={i:{n:"콩콩", av:{}, at:Date.now()}}; VLN.seen[K]=performance.now();
  const q=[]; let sendT=9, sent=null, lastArr=0, sentN=0, sentHead=null, t0=performance.now(), lastF=t0, frames=[], prev=null, prevT=null;
  function step(now){ const t=(now-t0)/1000, dtR=(now-lastF)/1000, dt=Math.min(0.05, dtR); lastF=now;
    const T=truth(t), act=T.w?"walk":"idle";
    /* 보내는 쪽 (친구 기기도 같은 프레임 빠르기라고 봄) — old = 지금 규칙(dt 최대 0.05 로 셈) · new = 벽시계 */
    sendT+=NEW?dtR:dt; const moved=!sent || Math.abs(sent[0]-T.x)+Math.abs(sent[1]-T.z)>0.05 || sent[2]!==act, stChg=sent && sent[2]!==act;
    const head=T.w?Math.atan2(T.vx,T.vz):null; let turn=false; if(NEW && head!=null && sentHead!=null){ let d=Math.abs(head-sentHead); if(d>Math.PI) d=2*Math.PI-d; turn=d>0.52; }
    const go=NEW ? ((moved && sendT>0.5) || (stChg && sendT>0.05) || (turn && sendT>0.2) || sendT>10) : ((moved && sendT>0.25) || sendT>3);
    if(go){ sendT=0; sentN++; const v=[+T.x.toFixed(2), +T.z.toFixed(2), 0, act, Date.now()]; if(NEW){ v.push(+T.vx.toFixed(1), +T.vz.toFixed(1), 0); } sent=[v[0],v[1],act]; sentHead=head;
      const lat=(rnd()<.06?700:60+rnd()*190); const arr=Math.max(lastArr, now+lat); lastArr=arr; q.push([arr, v]); }
    while(q.length && q[0][0]<=now){ const v=q.shift()[1]; vlApply("/"+K+"/p", v, false); if(TR) TR.push(v[4], [v[0], 0, v[1]]); }
    VLN.seen[K]=performance.now();
    const c=VLN.peers[K]; if(c && c.g.visible){ const P=c.g.position; if(prev && t>2){ const st=Math.hypot(P.x-prev[0],P.z-prev[1]), trs=Math.hypot(T.x-prevT[0], T.z-prevT[1]); frames.push([st, trs, Math.hypot(P.x-T.x,P.z-T.z), T.w?1:0, dtR]); } prev=[P.x,P.z]; prevT=[T.x,T.z]; }
    if(TR && TR.b.length){ const sm=TR.smooth(now); if(sm && t>2){ if(trPrev){ const st=Math.hypot(sm[0]-trPrev[0], sm[2]-trPrev[1]), trs=Math.hypot(T.x-trPrev[2], T.z-trPrev[3]); TJ.push(Math.max(0, st-trs)); TE.push(Math.hypot(sm[0]-T.x, sm[2]-T.z)); } trPrev=[sm[0], sm[2], T.x, T.z]; } }
    if(FPS<50){ const until=performance.now()+(1000/FPS-4); while(performance.now()<until){} }   /* 느린 기기 흉내 */
    if(t<DUR) requestAnimationFrame(step); else { delete VLN.tree[K]; res({frames, sentN, dur:DUR, track:TR?{J:TJ, E:TE}:null}); } }
  requestAnimationFrame(step); })"""

def sum1(fr, fps, path, rule, sentN, dur, trk):
    J = [max(0, f[0] - f[1]) for f in fr]; E = [f[2] for f in fr]
    r = {"frames": len(fr), "jumpMax": r3(max(J) if J else None), "jumpP95": r3(q(J, .95)), "jumpMean": r3(mean(J)),
         "lagMean": r3(mean(E)), "lagMax": r3(max(E) if E else None),
         "stillMoveSec": r3(sum(f[4] for f in fr if not f[3] and f[0] > 0.01), 2), "snaps": sum(1 for f in fr if f[0] > 2),
         "stepMax": r3(max(f[0] for f in fr) if fr else None), "stillMovePerMin": r3(sum(f[4] for f in fr if not f[3] and f[0] > 0.01) / max(1e-9, sum(f[4] for f in fr)) * 60, 1), "sentPerMin": round(sentN / (dur + 0.0) * 60, 1), "sentN": sentN}
    if trk and trk.get("J"):
        r["track"] = {"jumpMax": r3(max(trk["J"])), "jumpP95": r3(q(trk["J"], .95)), "jumpMean": r3(mean(trk["J"])), "lagMean": r3(mean(trk["E"])), "lagMax": r3(max(trk["E"]))}
    return r

async def sec1(br):
    out = {}
    ctx, pg, errs, _ = await open_isle(br)
    out["hooks"] = await pg.evaluate(HOOKS)
    await pg.evaluate("()=>{ window.__fakeTree=()=>Object.assign({}, VLN.tree); }")
    n = 0
    for fps in (60, 8):
        for path in ("circle", "tee"):
            for rule in ("old", "new"):
                n += 1
                r = await pg.evaluate(SIM, {"fps": fps, "dur": DUR, "send": rule, "path": path, "key": "FRND%d" % n})
                s = sum1(r["frames"], fps, path, rule, r["sentN"], r["dur"], r["track"])
                out["%dfps_%s_%s" % (fps, path, rule)] = s
                say("  ①", fps, path, rule, json.dumps({k: s[k] for k in ("jumpMax", "jumpP95", "lagMean", "stillMoveSec", "sentPerMin")}))
                await pg.wait_for_timeout(600)
    out["errs"] = real_errs(errs)[:3]
    await ctx.close(); return out

# ═════ ② 입력 → 화면 ═══════════════════════════════════════════════════════
HOOK2 = """()=>{ const H=HOUSE.hero(), P=H.g.position; window.__L={press:[], rel:[]};
  document.addEventListener('pointerdown', e=>{ if(!e.target.closest || !e.target.closest('#ijoy')) return; __L.cur={ets:e.timeStamp, p0:[P.x,P.z], first:null}; __L.press.push(__L.cur); }, true);
  document.addEventListener('pointerup', e=>{ __L.rc={ets:e.timeStamp, p0:[P.x,P.z], stop:null, cam:null, frames:0}; __L.rel.push(__L.rc); }, true);
  const od=TOON.draw; TOON.draw=function(){ const r=od.apply(this, arguments), t=performance.now();
    const c=__L.cur; if(c && c.first==null && Math.hypot(P.x-c.p0[0],P.z-c.p0[1])>1e-4) c.first=t;
    const q=__L.rc; if(q){ q.frames++; if(q.stop==null && !H.moving){ q.stop=t; q.slide=Math.hypot(P.x-q.p0[0],P.z-q.p0[1]); }
      if(q.cam==null && typeof camC!=='undefined' && Math.hypot(camC.x-P.x, camC.z-P.z)<0.03) q.cam=t; }
    return r; }; return true; }"""

def stat(L):
    L = [x for x in L if x is not None]
    return {"n": len(L), "min": r3(min(L), 1) if L else None, "median": r3(q(L, .5), 1) if L else None, "max": r3(max(L), 1) if L else None, "mean": r3(mean(L), 1)}

async def sec2(br):
    out = {}
    puts = []
    async def counting(r):
        u = r.request.url
        if "firebasedatabase.app" in u and r.request.method in ("PUT", "PATCH", "DELETE") and "/hy/day/" in u:
            puts.append([time.time(), r.request.method, u.split(".app", 1)[1].split("?")[0], r.request.post_data or ""])
        return await fake(r)
    ctx, pg, errs, _ = await open_isle(br, 820, 1180, rt=counting)
    out["hooks"] = await pg.evaluate(HOOKS)
    await pg.evaluate(HOOK2)
    # 내 자리 보내기 (진짜 그림 속도) — 가만히 · 걷기
    idle_s = 9 if not QUICK else 4; walk_s = 8.5 if not QUICK else 4
    puts.clear(); t0 = time.time(); await pg.wait_for_timeout(int(idle_s * 1000)); t1 = time.time()
    L = [l for l in puts if l[2].endswith("/p.json")]
    out["puts_idle"] = {"sec": round(t1 - t0, 1), "puts": len(L), "perSec": round(len(L) / (t1 - t0), 2)}
    box = await pg.evaluate("()=>{ const e=document.getElementById('ijoy'); if(!e) return null; const r=e.getBoundingClientRect(); return [r.left+r.width/2, r.top+r.height/2, r.width]; }")
    if not box:
        out["note"] = "#ijoy 없음 — 입력 측정 건너뜀"; out["errs"] = real_errs(errs)[:3]; await ctx.close(); return out
    cx, cy, w = box; out["joyW"] = round(w)
    await pg.mouse.move(cx, cy); await pg.mouse.down(); puts.clear(); t0 = time.time(); k = 0
    while time.time() - t0 < walk_s:
        a = k * 0.25; await pg.mouse.move(cx + math.sin(a) * w * 0.33, cy - math.cos(a) * w * 0.33); k += 1; await pg.wait_for_timeout(100)
    t1 = time.time(); await pg.mouse.up()
    L = [l for l in puts if l[2].endswith("/p.json")]
    out["puts_walk"] = {"sec": round(t1 - t0, 1), "puts": len(L), "perSec": round(len(L) / (t1 - t0), 2), "bodyLen": round(mean([len(l[3]) for l in L]), 1) if L else None, "bodySample": [l[3] for l in L[:2]]}
    await pg.wait_for_timeout(1500)
    async def presses(n, tag):
        for i in range(n):
            await pg.mouse.move(cx + (1 if i % 2 else -1) * w * 0.33, cy - w * 0.1); await pg.wait_for_timeout(300); await pg.mouse.down()
            await pg.wait_for_timeout(1400); await pg.mouse.up(); await pg.wait_for_timeout(2600)
        Lr = await pg.evaluate("()=>({press:__L.press.slice(-%d).map(c=>c.first==null?null:+(c.first-c.ets).toFixed(1)), rel:__L.rel.slice(-%d).map(q=>({stopMs:q.stop==null?null:+(q.stop-q.ets).toFixed(1), slide:q.slide==null?null:+q.slide.toFixed(3), camMs:q.cam==null?null:+(q.cam-q.ets).toFixed(0)}))})" % (n, n))
        raf = await pg.evaluate("()=>new Promise(res=>{ const G=[]; let l=0; const f=t=>{ if(l) G.push(t-l); l=t; if(G.length<40) requestAnimationFrame(f); else res(+(G.reduce((a,b)=>a+b,0)/G.length).toFixed(1)); }; requestAnimationFrame(f); })")
        rel = Lr["rel"]
        return {"rafMs": raf, "pressMs": stat(Lr["press"]), "stopMs": stat([x["stopMs"] for x in rel]), "slideMaxM": max([x["slide"] for x in rel if x["slide"] is not None], default=None),
                "camMs": stat([x["camMs"] for x in rel]), "camNullN": sum(1 for x in rel if x["camMs"] is None), "raw": Lr}
    out["cpu1"] = await presses(5 if not QUICK else 2, "cpu1")
    cdp = await ctx.new_cdp_session(pg); await cdp.send("Emulation.setCPUThrottlingRate", {"rate": RATE})
    out["cpu4"] = await presses(4 if not QUICK else 2, "cpu4")
    await cdp.send("Emulation.setCPUThrottlingRate", {"rate": 1})
    async def key(kk, code):
        p0 = await pg.evaluate("()=>{ const P=HOUSE.hero().g.position; return [P.x,P.z]; }")
        await pg.evaluate("([k,c])=>dispatchEvent(new KeyboardEvent('keydown',{key:k, code:c, bubbles:true}))", [kk, code]); await pg.wait_for_timeout(700)
        await pg.evaluate("([k,c])=>dispatchEvent(new KeyboardEvent('keyup',{key:k, code:c, bubbles:true}))", [kk, code]); await pg.wait_for_timeout(400)
        p1 = await pg.evaluate("()=>{ const P=HOUSE.hero().g.position; return [P.x,P.z]; }")
        return round(math.hypot(p1[0] - p0[0], p1[1] - p0[1]), 3)
    out["key_ko_W_m"] = await key("ㅈ", "KeyW"); out["key_en_w_m"] = await key("w", "KeyW"); out["key_ArrowUp_m"] = await key("ArrowUp", "ArrowUp")
    p0 = await pg.evaluate("()=>{ const P=HOUSE.hero().g.position; return [P.x,P.z]; }")
    await pg.evaluate("()=>{ dispatchEvent(new KeyboardEvent('keydown',{key:'d', code:'KeyD', bubbles:true})); dispatchEvent(new Event('blur')); }"); await pg.wait_for_timeout(1500)
    p1 = await pg.evaluate("()=>{ const P=HOUSE.hero().g.position; return [P.x,P.z]; }")
    out["key_blur_keepsWalking_m"] = round(math.hypot(p1[0] - p0[0], p1[1] - p0[1]), 3)
    await pg.evaluate("()=>dispatchEvent(new KeyboardEvent('keyup',{key:'d', code:'KeyD', bubbles:true}))")
    out["errs"] = real_errs(errs)[:3]
    await ctx.close(); return out

# ═════ ③ 옛 아이패드 흉내 ══════════════════════════════════════════════════
DRAWS = """()=>new Promise(res=>{ const R=renderer, o=R.renderBufferDirect; let m=0, s=0, t=0, n=0, fm=0, ft=0; const VG=(window.HOUSE&&HOUSE.VLN&&HOUSE.VLN.g)||null; const inV=x=>{ for(let c=x;c;c=c.parent) if(c===VG) return true; return false; };
  R.renderBufferDirect=function(cam, sc, geo, mat, obj, grp){ const sh=mat && (mat.isMeshDepthMaterial||mat.isMeshDistanceMaterial); if(sh) s++; else { m++; const c=geo.index?geo.index.count:(geo.attributes.position?geo.attributes.position.count:0), tt=(grp?grp.count:c)/3*(obj.isInstancedMesh?obj.count:1); t+=tt; if(VG && inV(obj)){ fm++; ft+=tt; } } return o.apply(this, arguments); };
  const f=()=>{ dirty=true; if(++n<4) return requestAnimationFrame(f); R.renderBufferDirect=o; res({main:m/4, shadow:s/4, tri:Math.round(t/4), friendDraws:fm/4, friendTri:Math.round(ft/4)}); }; requestAnimationFrame(f); })"""
WRAP = """()=>{ const W=window.__W={t:{}, n:0, frame:[], keep:[]};
  const wrapG=(name)=>{ const f=window[name]; if(typeof f!=='function') return; window[name]=function(){ const a=performance.now(); try{ return f.apply(this, arguments); } finally{ W.t[name]=(W.t[name]||0)+performance.now()-a; } }; W.keep.push(()=>{ window[name]=f; }); };
  const wrapO=(o, k, name)=>{ if(!o || typeof o[k]!=='function') return; const f=o[k]; o[k]=function(){ const a=performance.now(); try{ return f.apply(this, arguments); } finally{ W.t[name]=(W.t[name]||0)+performance.now()-a; } }; W.keep.push(()=>{ o[k]=f; }); };
  ['updateHero','updOcclude','updCam','vlTick','updLabels','updHud','updUI'].forEach(wrapG);
  wrapO(window.ISLE,'tick','ISLE.tick'); wrapO(window.TOON,'draw','TOON.draw'); wrapO(renderer,'render','renderer.render');
  const lb=window.loopBody; if(typeof lb==='function'){ window.loopBody=function(now){ const a=performance.now(); try{ return lb.apply(this, arguments); } finally{ const d=performance.now()-a; W.n++; W.frame.push(d); } }; W.keep.push(()=>{ window.loopBody=lb; }); }
  const raf=[]; let last=0; W.gaps=raf; const tk=t=>{ if(!W.stop){ if(last) raf.push(t-last); last=t; requestAnimationFrame(tk); } }; requestAnimationFrame(tk);
  return true; }"""
UNWRAP = """()=>{ const W=window.__W; W.stop=1; W.keep.forEach(f=>f()); const F=W.frame.slice().sort((a,b)=>a-b), G=W.gaps.slice().sort((a,b)=>a-b), q=(A,p)=>A.length?+A[Math.min(A.length-1, Math.floor(A.length*p))].toFixed(1):null;
  const per={}; Object.keys(W.t).forEach(k=>per[k]=+(W.t[k]/Math.max(1,W.n||W.gaps.length)).toFixed(2)); return {frames:W.n, msAvg:F.length?+(F.reduce((s,x)=>s+x,0)/F.length).toFixed(2):null, msP50:q(F,.5), msP95:q(F,.95), fps:G.length?+(1000/(G.reduce((s,x)=>s+x,0)/G.length)).toFixed(1):null, per}; }"""
FRIENDS = """(nf)=>{ const h=HOUSE.hero().g.position, cx=h.x, cz=h.z, T0=performance.now(); const AVS=[{},{hair:"long",hc:2,top:3},{hat:"cap",top:5},{skin:2,hair:"bun",top:1},{style:"dress",top:6},{hair:"short",hc:4,top:2},{hat:"none",top:4,skin:1},{hair:"long",hc:1,top:7},{top:0,skin:3},{style:"overalls",top:3}];
  const NM=["토토","별사탕","콩콩","몽글","뭉치","젤리","쿠키","마루","포포","방울"];
  const tree=()=>{ const o={}, t=(performance.now()-T0)/1000; for(let i=0;i<nf;i++){ const r=2+i*0.75, a=i*0.63+t*0.35*(i%2?1:-1); o["F"+i]={i:{n:NM[i%10], av:AVS[i%10]}, p:[+(cx+Math.cos(a)*r).toFixed(2), +(cz+Math.sin(a)*r).toFixed(2), a, "walk", Date.now()]}; } return o; };
  window.__fakeTree=tree; window.__fr=setInterval(()=>{ try{ vlApply("/", tree()); }catch(e){} }, 250); vlApply("/", tree()); return {path:VLN.path, on:VLN.on}; }"""
WALK1S = """()=>new Promise(res=>{ const P=HOUSE.hero().g.position, p0=[P.x,P.z]; dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowUp', code:'ArrowUp', bubbles:true}));
  setTimeout(()=>{ dispatchEvent(new KeyboardEvent('keyup',{key:'ArrowUp', code:'ArrowUp', bubbles:true})); const at1=Math.hypot(P.x-p0[0],P.z-p0[1]); setTimeout(()=>res({at1s:+at1.toFixed(3), settled:+Math.hypot(P.x-p0[0],P.z-p0[1]).toFixed(3)}), 400); }, 1000); })"""

async def sec3(br):
    out = {"cpu": RATE}
    ctx, pg, errs, cdp = await open_isle(br, 768, 1024, ua=OLDUA, mobile=True, dsf=2, perf_off=False, cpu=int(RATE))
    out["hooks"] = await pg.evaluate(HOOKS)
    out["lv"] = await pg.evaluate("()=>{ try{ return [GUARD.lv, renderer.getPixelRatio(), sun.castShadow, TOON.edge]; }catch(e){ return null; } }")
    await pg.wait_for_timeout(3000)
    async def measure(tag):
        await pg.evaluate(WRAP); await pg.wait_for_timeout(4000 if not QUICK else 2000); r = await pg.evaluate(UNWRAP)
        d = await pg.evaluate(DRAWS); r.update(d)
        r["peers"] = await pg.evaluate("()=>{ try{ return vlCount(); }catch(e){ return -1; } }")
        r["vlTickMs"] = r["per"].get("vlTick"); w1 = await pg.evaluate(WALK1S); r["walk1sM"] = w1["at1s"]; r["walk1sSettledM"] = w1["settled"]
        say("  ③", tag, json.dumps({k: r[k] for k in ("fps", "msAvg", "vlTickMs", "walk1sM", "peers")}))
        return r
    out["f0"] = await measure("친구0")
    await pg.evaluate(FRIENDS, 10); await pg.wait_for_timeout(4000)
    out["f10"] = await measure("친구10")
    out["errs"] = real_errs(errs)[:3]
    await cdp.send("Emulation.setCPUThrottlingRate", {"rate": 1}); await ctx.close(); return out

# ═════ ④ 1시간 다운로드 ════════════════════════════════════════════════════
OVH = 30   # 한 번 보낼 때 포장(TLS 기록 22 + HTTP 덩어리 9 — 짐작 · calc_dl.py 와 같음)
async def sec4(br):
    out = {"walkSec": DL_SEC, "standSec": DL_SEC}
    fakefb.DB.clear()
    log = []
    CODE_A, CODE_B = "TOTO7", "KONG9"
    async def counting(r):
        u = r.request.url
        if "firebasedatabase.app" in u and r.request.method in ("PUT", "PATCH", "POST") and "/hy/day/i5" in u:
            body = r.request.post_data or ""
            log.append([time.time(), r.request.method, u.split(".app", 1)[1].split("?")[0], len(body.encode()), "print=silent" in u])
        return await fake(r)
    cA, A, eA, _ = await open_isle(br, code=CODE_A, nick="토토", es=True, rt=counting)
    cB, B, eB, _ = await open_isle(br, code=CODE_B, nick="콩콩", es=True, rt=counting)
    out["hooks"] = await A.evaluate(HOOKS)
    for x in (A, B): await x.evaluate("()=>{ renderer.render=()=>{}; }")   # 그림 끔 → 60장/초 기기처럼 (계산·보내기 그대로)
    await A.wait_for_timeout(2500)
    await A.evaluate("""()=>{ window.__wk=(on)=>{ clearInterval(window.__wki); const K=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft']; if(window.__wkc){ dispatchEvent(new KeyboardEvent('keyup',{key:window.__wkc, code:window.__wkc, bubbles:true})); window.__wkc=null; }
        if(!on) return; let i=0; const sw=()=>{ if(window.__wkc) dispatchEvent(new KeyboardEvent('keyup',{key:window.__wkc, code:window.__wkc, bubbles:true})); window.__wkc=K[i++%4]; dispatchEvent(new KeyboardEvent('keydown',{key:window.__wkc, code:window.__wkc, bubbles:true})); }; sw(); window.__wki=setInterval(sw, 1200); }; }""")
    async def phase(name, walking, sec):
        log.clear(); await B.evaluate("()=>{ window.__esLog.ev.length=0; }")
        pos0 = await A.evaluate("()=>{ const P=HOUSE.hero().g.position; return [P.x,P.z]; }")
        t0 = time.time(); await A.evaluate("(w)=>window.__wk(w)", walking); await A.wait_for_timeout(int(sec * 1000)); t1 = time.time()
        await A.evaluate("()=>window.__wk(false)")
        P = [l for l in log if l[2].endswith("/%s/p.json" % CODE_A) or l[2].endswith("/%s/p" % CODE_A)]
        evs = await B.evaluate("()=>window.__esLog.ev.slice()")
        EA = [e for e in evs if e[1] == "/%s/p" % CODE_A]
        dt = t1 - t0
        pos1 = await A.evaluate("()=>{ const P=HOUSE.hero().g.position; return [P.x,P.z]; }")
        r = {"sec": round(dt, 1), "puts": len(P), "putsPerSec": round(len(P) / dt, 3), "putBodyBytes": round(mean([l[3] for l in P]), 1) if P else None,
             "putSilent": any(l[4] for l in P), "events": len(EA), "eventsPerSec": round(len(EA) / dt, 3), "eventBytes": round(mean([e[2] for e in EA]), 1) if EA else None,
             "walkedM": round(math.hypot(pos1[0] - pos0[0], pos1[1] - pos0[1]), 1)}
        say("  ④", name, json.dumps(r)); return r
    out["walk"] = await phase("걷기", True, DL_SEC)
    await A.wait_for_timeout(2500)
    out["stand"] = await phase("서기", False, DL_SEC)
    out["initBytesAtB"] = await B.evaluate("()=>window.__esLog.init")
    # n² 로 키우기 — calc_dl.py 와 같은 식: 사람수² × (걷는 몫 × 걷기 이벤트/초 + 서는 몫 × 서기 이벤트/초) × 3600 × (바이트 + 포장 30)
    Bw = out["walk"]["eventBytes"] or 86; Bs = out["stand"]["eventBytes"] or Bw
    def hour(n, wf):
        per = wf * out["walk"]["eventsPerSec"] * (Bw + OVH) + (1 - wf) * out["stand"]["eventsPerSec"] * (Bs + OVH)
        return round(n * n * per * 3600 / 1e6, 1)
    out["MBperHour"] = {"n15_walk50": hour(15, .5), "n15_walk70": hour(15, .7), "n15_walk100": hour(15, 1.0), "n30_walk50": hour(30, .5), "overheadGuessB": OVH}
    # 받기 한 번(2초 받기 대신 계속 받기가 안 될 때) 방 전체 크기는 사람 수에 비례 — 기록 하나(i + p) 바이트도 남김
    out["recordBytes"] = await A.evaluate("()=>{ const T=VLN.tree, k=Object.keys(T).find(x=>T[x] && T[x].p); return k ? JSON.stringify(T[k]).length : null; }")
    out["errs"] = real_errs(eA + eB)[:3]
    await cA.close(); await cB.close(); return out

# ═════ ⑤ 오락실 ════════════════════════════════════════════════════════════
BOTRUN = r"""([mp, df, sec])=>{ const R=MG.run; R.setMap(mp); R.SET.diff=df; R.beginSolo(); for(let i=0;i<200 && R.phase!=='play';i++) MG.step(.05,false); for(let i=0;i<90 && R.time.cd>0;i++) MG.step(.05,false); R.D.dm=0;
  const DT=1/30, S=new Map(); R.ACT.forEach(a=>{ if(a.bot) S.set(a,{rev:0, jump:0, still:0, stillN:0, turn:0, yaw:0, mvT:0, H:[], lastG:a.onG, ly:a.yaw, lp:a.p.clone()}); });
  let T=0; for(;T<sec && !R.time.over;T+=DT){ MG.step(DT,false);
    for(const a of R.ACT){ const s=S.get(a); if(!s || !a.alive){ if(s){ s.lastG=true; s.H.length=0; } continue; }
      const sp=Math.hypot(a.v.x,a.v.z), h=Math.atan2(a.v.z,a.v.x);
      if(sp>1.5){ s.mvT+=DT; if(s.H.length){ const L=s.H[s.H.length-1]; let d=Math.abs(h-L[1]); if(d>Math.PI) d=2*Math.PI-d; s.turn+=d; }
        s.H.push([T,h]); while(s.H.length && T-s.H[0][0]>.4) s.H.shift(); const o=s.H[0]; let d0=Math.abs(h-o[1]); if(d0>Math.PI) d0=2*Math.PI-d0; if(d0>2.1){ s.rev++; s.H.length=0; } } else s.H.length=0;
      let dy=Math.abs(a.yaw-s.ly); if(dy>Math.PI) dy=2*Math.PI-dy; s.yaw+=dy; s.ly=a.yaw;
      if(s.lastG && !a.onG && !(a.padT>0)) s.jump++; s.lastG=a.onG;
      if(a.p.distanceTo(s.lp)<.02*DT/.05){ s.still+=DT; if(Math.abs(s.still-1)<DT/2) s.stillN++; } else s.still=0; s.lp.copy(a.p); } }
  const m=T/60, L=[...S.values()], av=f=>+(L.reduce((x,s)=>x+f(s),0)/L.length).toFixed(2);
  return {sec:+T.toFixed(0), bots:L.length, revPerMin:av(s=>s.rev/m), jumpPerMin:av(s=>s.jump/m), turnDegPerSecMoving:av(s=>s.mvT?s.turn/s.mvT*57.3:0), yawDegPerSec:av(s=>s.yaw/T*57.3), still1sPerMin:av(s=>s.stillN/m)}; }"""

async def mg_boot(br, nick, code, es=True):
    ctx = await br.new_context(viewport={"width": 480, "height": 320}, device_scale_factor=1, service_workers="block")
    if es: await ctx.add_init_script(FAKE_ES)
    pg = await ctx.new_page(); pg.set_default_timeout(240000); errs = []
    pg.on("pageerror", lambda e: errs.append(nick + ": " + str(e)[:200]))
    await pg.route("**/*", fake); await pg.goto(ORIGIN + "proto/house.html?isle=1&perf=off"); await pg.wait_for_timeout(300)
    await pg.evaluate("([n,c])=>{ localStorage.setItem('hyeng_proto_code', JSON.stringify(c)); localStorage.setItem('hyeng_nick', n); localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99})); }", [nick, code])
    await pg.reload(); await pg.wait_for_timeout(2400)
    return ctx, pg, errs

async def sec5(br):
    out = {}
    fakefb.DB.clear()
    # 봇 지표 (혼자 하기 · 그리기 끔)
    ctx, pg, errs = await mg_boot(br, "토토", "TOTO7", es=False)
    await pg.evaluate("()=>MG.enter('arena',{md:'gun'})"); await pg.wait_for_timeout(2500)
    await pg.evaluate("()=>{ renderer.render=()=>{}; try{ MG.run.render=()=>{}; }catch(e){} const el=document.querySelector('#mgUI .puR'); if(el) el.remove(); }")
    out["bots"] = {}
    for mp in ("pool", "sand", "toy"):
        r = await pg.evaluate(BOTRUN, [mp, "normal", BOT_SEC]); out["bots"][mp] = r; say("  ⑤ 봇", mp, json.dumps(r))
    mp_all = list(out["bots"].values())
    out["bots"]["avg"] = {k: round(mean([m[k] for m in mp_all]), 2) for k in ("revPerMin", "jumpPerMin", "turnDegPerSecMoving", "yawDegPerSec", "still1sPerMin")}
    out["errs"] = real_errs(errs)[:3]
    await ctx.close()

    # 아레나 둘이 — A 가 3·sin 으로 왔다 갔다 · B 화면의 A
    fakefb.DB.clear()
    cA, A, eA = await mg_boot(br, "포포", "AAAA5"); cB, B, eB = await mg_boot(br, "콩콩", "BBBB6")
    await A.evaluate("()=>MG.enter('arena',{md:'gun',mode:'co', diff:'easy', quick:1})"); await B.evaluate("()=>MG.enter('arena',{md:'gun',mode:'co', diff:'easy', quick:1})"); await A.wait_for_timeout(1800)
    await A.evaluate("()=>document.querySelector('#mgUI .mgRoomP [data-mk]').click()"); await A.wait_for_timeout(1500)
    for _ in range(40):
        if await B.evaluate("()=>document.querySelectorAll('#mgUI .mgRoomP [data-j]').length"): break
        await B.wait_for_timeout(300)
    await B.evaluate("()=>document.querySelector('#mgUI .mgRoomP [data-j]').click()"); await B.wait_for_timeout(2500)
    await A.evaluate("()=>document.querySelector('#mgUI .mgRoomP [data-st]').click()")
    st = False
    for _ in range(140):
        ph = [await x.evaluate("()=>MG.run && MG.run.NETR && MG.run.NETR.phase") for x in (A, B)]
        if ph == ["play", "play"]: st = True; break
        await A.wait_for_timeout(250)
    ar = {"started": st}
    if st:
        for x in (A, B): await x.evaluate("()=>{ renderer.render=()=>{}; }")
        await A.wait_for_timeout(8500 if not QUICK else 4000)   # 소개 끝
        d = await A.evaluate("()=>{ const me=MG.run.me, x0=me.p.x, t0=Date.now(); window.__drv=setInterval(()=>{ me.p.x=x0+3*Math.sin((Date.now()-t0)/1000*Math.PI/2); me.v.set(0,0,0); }, 16); return [x0, t0]; }")
        r = await B.evaluate("""([ms, x0, t0])=>new Promise(res=>{ const R=MG.run, L=[], G=[]; const X=t=>x0+3*Math.sin((t-t0)/1000*Math.PI/2); let lt=0, lp=null; const f=()=>{ const a=Object.values(R.PEER)[0], now=Date.now(), pn=performance.now(); if(lt) G.push(pn-lt); lt=pn;
              if(a){ const x=a.p.x; if(lp) L.push([Math.abs(x-lp[0]), Math.abs(X(now)-X(lp[1])), Math.abs(x-X(now))]); lp=[x, now]; } if(pn-T0<ms) requestAnimationFrame(f); else res({L, G}); }; const T0=performance.now(); requestAnimationFrame(f); })""", [ARENA_SEC * 1000, d[0], d[1]])
        J = [max(0, a - b) for a, b, c in r["L"]]; E = [c for a, b, c in r["L"]]; G = r["G"]
        ar.update({"frames": len(J), "jumpMax": r3(max(J) if J else None), "jumpP95": r3(q(J, .95)), "jumpMean": r3(mean(J)), "stepMax": r3(max([a for a, b, c in r["L"]] or [None])),
                   "lagMean": r3(mean(E)), "lagMax": r3(max(E) if E else None), "rafMsMean": r3(mean(G), 1), "rafMsP95": r3(q(G, .95), 1), "rafMsMax": r3(max(G) if G else None, 1)})
        await A.evaluate("()=>clearInterval(__drv)")
    say("  ⑤ 아레나", json.dumps(ar)); out["arena"] = ar
    out["errs_arena"] = real_errs(eA + eB)[:3]
    for x in (A, B):
        try: await x.evaluate("()=>MG.exit()")
        except Exception: pass
    await cA.close(); await cB.close()

    # 발판 같이 하기 — 판 넘길 때 친구가 미끄러지는 거리 (B 화면의 A)
    fakefb.DB.clear()
    cA, A, eA = await mg_boot(br, "포포", "AAAA7"); cB, B, eB = await mg_boot(br, "콩콩", "BBBB8")
    gr = {"started": False}
    try:
        await A.evaluate("()=>MG.enter('grid',{mode:'co'})"); await B.evaluate("()=>MG.enter('grid',{mode:'co'})"); await A.wait_for_timeout(2500)
        await A.evaluate("()=>MG.run.mkRoom()"); await A.wait_for_timeout(1500)
        rid = None
        for _ in range(60):
            await B.evaluate("()=>MG.run.listRooms()"); await B.wait_for_timeout(500)
            rid = await B.evaluate("()=>{ const L=MG.run.R.rooms; return L && L.length ? L[0].id : null; }")
            if rid: break
        if rid:
            await B.evaluate("(id)=>MG.run.joinRoom(id)", rid); await B.wait_for_timeout(2500)
            await A.evaluate("()=>MG.run.startRoom()")
            for _ in range(200):
                ph = [await x.evaluate("()=>MG.run && MG.run.st && MG.run.st.phase") for x in (A, B)]
                if ph == ["play", "play"]: gr["started"] = True; break
                await A.wait_for_timeout(300)
        if gr["started"]:
            for x in (A, B): await x.evaluate("()=>{ renderer.render=()=>{}; }")
            await A.wait_for_timeout(2500)
            # A 가 판을 넘김(남은 파란 칸을 0 으로 = 방장이 다음 판 신호) · A 는 가만히 → 새 판에서 가까운 초록 칸으로 순간이동
            await A.evaluate("""()=>{ const R=MG.run, P=R.P; window.__A={st0:R.st.stage, log:[], stageT:null}; const f=()=>{ const t=Date.now(); __A.log.push([t, P.p.x, P.p.z]); if(R.st.stage!==__A.st0 && __A.stageT==null) __A.stageT=t; requestAnimationFrame(f); }; f(); }""")
            await B.evaluate("""()=>{ const R=MG.run; window.__B={log:[]}; const f=()=>{ const k=Object.keys(R.R.peers)[0], pp=k?R.R.peers[k]:null; if(pp) __B.log.push([Date.now(), pp.x, pp.z]); requestAnimationFrame(f); }; f(); }""")
            await A.wait_for_timeout(1500)
            await A.evaluate("()=>{ MG.run.st.blue=0; }")
            await A.wait_for_timeout(7000)
            la = await A.evaluate("()=>window.__A"); lb = await B.evaluate("()=>window.__B.log")
            if la["stageT"]:
                T0 = la["stageT"]; AL = la["log"]
                tele = 0
                for i in range(1, len(AL)):
                    if AL[i][0] >= T0 - 100: tele = max(tele, math.hypot(AL[i][1] - AL[i-1][1], AL[i][2] - AL[i-1][2]))
                fin = AL[-1]; seg = [p for p in lb if T0 - 200 <= p[0] <= T0 + 4000]
                path = sum(math.hypot(seg[i][1] - seg[i-1][1], seg[i][2] - seg[i-1][2]) for i in range(1, len(seg)))
                step = max([math.hypot(seg[i][1] - seg[i-1][1], seg[i][2] - seg[i-1][2]) for i in range(1, len(seg))] or [0])
                settle = None; far = [p for p in seg if p[0] >= T0 and math.hypot(p[1] - fin[1], p[2] - fin[2]) >= 0.5]
                if far: settle = far[-1][0] - T0
                over = max([math.hypot(p[1] - fin[1], p[2] - fin[2]) for p in seg if p[0] >= T0] or [0])
                gr.update({"teleportM": r3(tele, 2), "slideDisplayedPathM": r3(path, 2), "slideMaxFrameStepM": r3(step, 2), "settleMs": settle, "farthestFromFinalM": r3(over, 2), "framesB": len(seg), "samples": {"B": [[p[0]-T0, round(p[1],2), round(p[2],2)] for p in seg[::3]][:80], "A": [[p[0]-T0, round(p[1],2), round(p[2],2)] for p in AL if abs(p[0]-T0)<600][::2][:40]}})
            else: gr["note"] = "판이 안 넘어감"
    except Exception as e:
        gr["error"] = str(e)[:200]
    say("  ⑤ 발판", json.dumps(gr)); out["grid"] = gr
    out["errs_grid"] = real_errs(eA + eB)[:3]
    await cA.close(); await cB.close()
    return out

# ═════ 본문 ═══════════════════════════════════════════════════════════════
SEC = {"1": sec1, "2": sec2, "3": sec3, "4": sec4, "5": sec5}
async def main():
    t00 = time.time()
    res = {"tool": "move753", "ver": VER, "tag": TAG, "root": ROOT, "only": ONLY, "quick": QUICK, "cpuRate": RATE, "dur": DUR, "dlSec": DL_SEC, "botSec": BOT_SEC, "arenaSec": ARENA_SEC,
           "load": os.popen("uptime").read().strip().split("load average:")[-1].strip(), "sections": {}}
    async with async_playwright() as p:
        for k in ONLY:
            say("── %s 시작 (%.0fs)" % (CIRC[k], time.time() - t00)); t0 = time.time()
            br = await p.chromium.launch(proxy=DEAD, args=LAUNCH)
            try: res["sections"][CIRC[k]] = await SEC[k](br)
            except Exception as e:
                res["sections"][CIRC[k]] = {"error": str(e)[:300]}; say("  BAD 오류", CIRC[k], str(e)[:300])
            await br.close(); say("── %s 끝 %.0fs" % (CIRC[k], time.time() - t0))
    res["wallS"] = round(time.time() - t00)
    if "--merge" in sys.argv and os.path.isfile(OUTF):
        old = json.load(open(OUTF)); old["sections"].update(res["sections"]); old.setdefault("merged", []).append({"only": ONLY, "load": res["load"], "wallS": res["wallS"]}); res = old
    os.makedirs(os.path.dirname(OUTF), exist_ok=True)
    json.dump(res, open(OUTF, "w"), ensure_ascii=False, indent=1)
    bad = [k for k, v in res["sections"].items() if isinstance(v, dict) and (v.get("error") or v.get("errs"))]
    say("저장:", OUTF, "· %ds" % res["wallS"], "· 오류/BAD 있는 부분:", bad or "없음")

asyncio.run(main())

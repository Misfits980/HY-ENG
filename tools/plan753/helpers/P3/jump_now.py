"""P3 계획용 측정 (저장소 안 고침) — 지금(v752) My Town 친구(VLN) 받는 쪽 「튀는 거리」
   페이지 하나에서 가짜 친구 1명: 걷기 3초 · 서기 1.5초 반복(3.4m/s · 원을 그림) → 지금 보내는 규칙 그대로(0.25초 + 0.05 움직임 · 3초마다)
   → 그물: 늦음 60~250ms + 6% 는 700ms · TCP 처럼 순서는 그대로(앞이 늦으면 뒤도 밀림) → vlApply 로 넣음
   → 매 프레임 내 화면의 친구 자리를 잼: 한 프레임 움직임 − 진짜 빠르기×프레임 시간 = 「튄 거리」 · 진짜 자리와 차이(늦음)
   HY_FPS=60|8 (8 = 옛 아이패드처럼 느린 프레임 흉내: 그리기 대신 바쁜 기다림) · 결과 = jump_now_<fps>.json"""
import asyncio, sys, os, json
REPO_T = "/home/user/HY-ENG/tools/tests"
sys.path.insert(0, REPO_T)
if os.environ.get("HY_REAL3D") is None: os.environ["HY_REAL3D"] = "1"
from harness import ORIGIN, real_errs
from fakefb import fake
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
FPS = int(os.environ.get("HY_FPS", "60"))
SEND = os.environ.get("HY_SEND", "old")
TDL = float(os.environ.get("HY_TDL", "0.12"))
RT = os.environ.get("HY_RT", "0")=="1"

SIM = r"""(cfg)=>new Promise(res=>{ const FPS=cfg.fps, DUR=cfg.dur, NEW=cfg.send==="new"; const TR=MG.track({delay:cfg.tdl}); let trPrev=null; const TJ=[], TE=[], SJ=[], SE=[]; let tsnap=0, spPrev=null; let s=11; const rnd=()=>{ s=(s*9301+49297)%233280; return s/233280; };
  renderer.render=()=>{};   /* 그리기 끔 (계산·받기는 그대로) */
  const hp=HOUSE.hero().g.position, cx=hp.x+3, cz=hp.z+3, R=4, V=3.4, K="FRND1";
  const truth=t=>{ /* t 초 → [x,z,걷는중] : 걷기 3초 · 서기 1.5초 */ const cyc=4.5; let walked=Math.floor(t/cyc)*3+Math.min(3, t%cyc); const a=walked*V/R; return [cx+Math.cos(a)*R, cz+Math.sin(a)*R, (t%cyc)<3]; };
  VLN.tree[K]={i:{n:"콩콩", av:{}, at:Date.now()}}; VLN.seen[K]=performance.now();
  const q=[]; let sendT=9, sent=null, lastArr=0, t0=performance.now(), lastF=t0, frames=[], prev=null, prevT=null;
  function step(now){ const t=(now-t0)/1000, dtR=(now-lastF)/1000, dt=Math.min(0.05, dtR); lastF=now;
    /* 보내는 쪽 (친구 기기도 같은 프레임 빠르기라고 봄) */
    const [x,z,w]=truth(t); sendT+=(cfg.rt?Math.min(0.5,dtR):dt); const moved=!sent || Math.abs(sent[0]-x)+Math.abs(sent[1]-z)>0.05 || sent[2]!==(w?"walk":"idle");
    const stChg=sent && sent[2]!==(w?"walk":"idle");
    if(NEW ? ((moved && sendT>0.5) || (stChg && sendT>0.05) || sendT>10) : ((moved && sendT>0.25) || sendT>3)){ sendT=0; const v=[+x.toFixed(2), +z.toFixed(2), 0, w?"walk":"idle", Date.now()]; sent=[v[0],v[1],v[3]]; const lat=(rnd()<.06?700:60+rnd()*190); const arr=Math.max(lastArr, now+lat); lastArr=arr; q.push([arr, v]); }
    while(q.length && q[0][0]<=now){ const v=q.shift()[1]; vlApply("/"+K+"/p", v, false); TR.push(v[4], [v[0], 0, v[1]]); }
    VLN.seen[K]=performance.now();
    const c=VLN.peers[K]; if(c && c.g.visible){ const P=c.g.position, tr=truth(t); if(prev && t>2){ const st=Math.hypot(P.x-prev[0],P.z-prev[1]), trs=Math.hypot(tr[0]-prevT[0], tr[1]-prevT[1]); frames.push([+(now-t0).toFixed(0), +st.toFixed(3), +trs.toFixed(3), +Math.hypot(P.x-tr[0],P.z-tr[1]).toFixed(3), tr[2]?1:0]); } prev=[P.x,P.z]; prevT=[tr[0],tr[1]]; }
    { const sm=TR.b.length?TR.smooth(now):null, tr=truth(t); if(sm && t>2){ if(trPrev){ const st=Math.hypot(sm[0]-trPrev[0], sm[2]-trPrev[1]), trs=Math.hypot(tr[0]-trPrev[2], tr[1]-trPrev[3]); TJ.push(Math.max(0, st-trs)); TE.push(Math.hypot(sm[0]-tr[0], sm[2]-tr[1])); } trPrev=[sm[0], sm[2], tr[0], tr[1]]; } }
    { const sp=TR.b.length?TR.sample(now):null, tr=truth(t); if(sp && t>2){ if(spPrev){ const st=Math.hypot(sp[0]-spPrev[0], sp[2]-spPrev[1]), trs=Math.hypot(tr[0]-spPrev[2], tr[1]-spPrev[3]); SJ.push(Math.max(0, st-trs)); SE.push(Math.hypot(sp[0]-tr[0], sp[2]-tr[1])); } spPrev=[sp[0], sp[2], tr[0], tr[1]]; } }
    if(FPS<50){ const until=performance.now()+(1000/FPS-4); while(performance.now()<until){} }   /* 느린 기기 흉내 */
    if(t<DUR) requestAnimationFrame(step); else { const J=frames.map(f=>Math.max(0,f[1]-f[2])), E=frames.map(f=>f[3]); const sortd=A=>A.slice().sort((a,b)=>a-b), q2=(A,p)=>A.length?sortd(A)[Math.min(A.length-1,Math.floor(A.length*p))]:null;
      res({fps:FPS, frames:frames.length, jumpMax:+Math.max(...J).toFixed(3), jumpP95:+q2(J,.95).toFixed(3), jumpMean:+(J.reduce((a,b)=>a+b,0)/J.length).toFixed(3), stepMax:+Math.max(...frames.map(f=>f[1])).toFixed(3),
        lagMean:+(E.reduce((a,b)=>a+b,0)/E.length).toFixed(3), lagMax:+Math.max(...E).toFixed(3), stillMoveFrames:frames.filter(f=>!f[4] && f[1]>0.01).length, snaps:frames.filter(f=>f[1]>2).length, sent:cfg.send,
        track:{jumpMax:+Math.max(...TJ).toFixed(3), jumpP95:+q2(TJ,.95).toFixed(3), jumpMean:+(TJ.reduce((a,b)=>a+b,0)/TJ.length).toFixed(3), lagMean:+(TE.reduce((a,b)=>a+b,0)/TE.length).toFixed(3), lagMax:+Math.max(...TE).toFixed(3)}, lin:{jumpMax:+Math.max(...SJ).toFixed(3), jumpP95:+q2(SJ,.95).toFixed(3), jumpMean:+(SJ.reduce((a,b)=>a+b,0)/SJ.length).toFixed(3), lagMean:+(SE.reduce((a,b)=>a+b,0)/SE.length).toFixed(3), lagMax:+Math.max(...SE).toFixed(3)}}); } }
  requestAnimationFrame(step); })"""

async def main():
    errs = []
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9", "bypass": "127.0.0.1,localhost"},
                                     args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        ctx = await br.new_context(viewport={"width": 480, "height": 360}, device_scale_factor=1, service_workers="block")
        pg = await ctx.new_page(); pg.set_default_timeout(150000)
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", fake)
        await pg.goto(ORIGIN + "proto/house.html?isle=1&perf=off"); await pg.wait_for_timeout(300)
        await pg.evaluate("""()=>{ Object.keys(localStorage).filter(k=>k.startsWith('hyeng_')).forEach(k=>localStorage.removeItem(k));
            localStorage.setItem('hyeng_proto_code', JSON.stringify('TOTO7')); localStorage.setItem('hyeng_nick','토토'); localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99})); }""")
        await pg.reload(); await pg.wait_for_timeout(2200)
        await pg.evaluate("()=>ISLE.enter()")
        for _ in range(240):
            try:
                if await pg.evaluate("()=>HOUSE.place()==='isle' && !HOUSE.trip().busy && VLN.on"): break
            except Exception: pass
            await pg.wait_for_timeout(250)
        await pg.wait_for_timeout(1500)
        # 가짜 Firebase 의 2초 받기(GET)가 가짜 친구를 지우지 않게
        await pg.evaluate("()=>{ const og=NET.get; NET.get=function(p){ if(p===VLN.path) return Promise.resolve(Object.assign({}, VLN.tree)); return og.apply(this, arguments); }; }")
        r = await pg.evaluate(SIM, {"fps": FPS, "dur": 24, "send": SEND, "tdl": TDL, "rt": RT})
        r["errs"] = real_errs(errs)[:3]
        await br.close()
    json.dump(r, open(os.path.join(HERE, "jump_%s_%d_t%s%s.json" % (SEND, FPS, TDL, "_rt" if RT else "")), "w"), ensure_ascii=False, indent=1)
    print(json.dumps(r, ensure_ascii=False))

asyncio.run(main())

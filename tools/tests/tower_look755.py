"""(v755 재기 도구) ☁️ 새 하늘 타워 — 사진 찍기 (패드 820×1180) · 시험 아님
  사용: python3 tower_look755.py 이름:시작층:초[:끝층] …   → out/tower_look755/<이름>.png
  예: pend:13:6  = 13층 칸 처음에서 똑똑한 선수가 6초 간 뒤 멈춘 자리 (카메라는 게임 그대로)
  --tune JSON = 짓기 전에 TW2 시안 값 (T2TUNE 이 있으면)"""
import asyncio, sys, os, json
os.environ["HY_REAL3D"] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from tower2_754 import boot, BOTJS
from playwright.async_api import async_playwright
args = sys.argv[1:]
def opt(k, d):
    if k in args: i = args.index(k); v = args[i+1]; del args[i:i+2]; return v
    return d
TUNE = opt("--tune", ""); T2F = opt("--t2file", ""); SEED = opt("--seed", "2026-12-18"); W = int(opt("--w", "820")); H = int(opt("--h", "1180")); PRE = opt("--js", ""); PROBE = opt("--probe", ""); DBG = opt("--dbg", ""); EXT = opt("--ext", ""); POST = opt("--post", ""); POSTA = opt("--posta", "{}"); NOHIDE = "--nohide" in args
if NOHIDE: args.remove("--nohide")
OUTD = OUT + "tower_look755/"; os.makedirs(OUTD, exist_ok=True)

PROBE_JS = """(pts)=>{ const cam=HOUSE.camera, T=HOUSE.TW, t2=T.t2; let r=towerG; while(r.parent) r=r.parent;
  const rc=new THREE.Raycaster(); const W=innerWidth, H=innerHeight, out=[];
  for(const [x,y] of pts){ rc.setFromCamera({x:x/W*2-1, y:-(y/H*2-1)}, cam); const hs=rc.intersectObjects([r], true).filter(h=>{ if(!h.object.isMesh) return false; let g=h.object; while(g){ if(!g.visible) return false; g=g.parent; } const m=Array.isArray(h.object.material)?h.object.material[0]:h.object.material; return !(m && m.opacity<0.01); }).slice(0,3);
    out.push([x,y].concat(hs.map(h=>{ const o=h.object, m=Array.isArray(o.material)?o.material[0]:o.material; let fl=null, g=o; while(g){ if(t2 && t2.flG && t2.flG.indexOf(g)>=0){ fl=t2.flG.indexOf(g); break; } g=g.parent; }
      const S=(T.S||[]).find(s=>s.mesh===o) || (t2 && t2.Sall||[]).find(s=>s.mesh===o);
      return {d:+h.distance.toFixed(1), col:m&&m.color?'#'+m.color.getHexString():'', op:m?+(+m.opacity).toFixed(2):null, tr:m?m.transparent:null, fade:!!o.userData.m0, fl, y:+h.point.y.toFixed(1), geo:o.geometry&&o.geometry.type, sh:S?S.t2sh:undefined, net:S?S.net:undefined, kind:S?S.kind||S.type:undefined, rt:S?S.rt:undefined}; }))); }
  return out; }"""
async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"], proxy={"server": "http://127.0.0.1:9", "bypass": "127.0.0.1,localhost"})
        ctx, pg, errs = await boot(br, W, H); E = pg.evaluate
        if T2F:
            async def _t2(route): await route.fulfill(path=T2F, content_type="application/javascript")
            await pg.route("**/proto/tower2.js*", _t2)
        await E("(s)=>{ localStorage.setItem('hyeng_proto_tw2', JSON.stringify({rules:1,w:{},dex:{},ti:{}})); HOUSE.setWx(false); HOUSE.TW.seed=s; HOUSE.TW.t2wind='calm'; HOUSE.twEnterGo('t2c'); }", SEED)
        for _ in range(100):
            if await E("()=>HOUSE.place()==='tower' && HOUSE.TW.on && !!HOUSE.TW.t2"): break
            await pg.wait_for_timeout(200)
        await pg.wait_for_timeout(800); await E(BOTJS)
        if TUNE: await E("(t)=>{ window.T2TUNE && T2TUNE(JSON.parse(t)); }", TUNE)
        await E("(s)=>{ T2BOT({mode:'t2c', seed:s, wind:'calm', from:0, to:0, max:0.01}); }", SEED)
        if PRE: await E(PRE)
        if not NOHIDE: await E("()=>{ document.querySelectorAll('.t2card,.t2ban').forEach(e=>e.style.display='none'); }")
        for a in args:
            nm, f, t, *rest = a.split(":"); f = int(f); t = float(t); to = int(rest[0]) if rest else f + 4
            r = await E("([s,f,t,to])=>{ const r=T2BOT({mode:'t2c', seed:s, wind:'calm', from:f, to, max:t, keep:true, keepBot:false}); const T=HOUSE.TW; T.on=true; T.fin=false; return [T.cp, +T.p.x.toFixed(1), +T.p.y.toFixed(1), +T.p.z.toFixed(1), r.ev.map(e=>e[0]+':'+e[1])]; }", [SEED, f, t, to])
            if POST: await E(open(POST).read(), json.loads(POSTA))
            if EXT: await E("""(v)=>{ const [px,py,pz,tx,ty,tz]=v; const c=HOUSE.camera, C=HOUSE.TWC; const P=new THREE.Vector3(C+px,py,C+pz), Tg=new THREE.Vector3(C+tx,ty,C+tz);
                c.far=900; c.updateProjectionMatrix(); c.updateMatrixWorld=function(f){ c.position.copy(P); c.lookAt(Tg); return THREE.Object3D.prototype.updateMatrixWorld.call(c,f); };
                const T=HOUSE.TW.t2; T.flG.forEach(G=>G.visible=true); T.cull=()=>{}; window.TW2.cull=()=>{}; T.cullZ=-1; }""", [float(v) for v in EXT.split(",")])
            await pg.wait_for_timeout(1800)
            await pg.screenshot(path=OUTD + nm + ".png"); print(nm, r, flush=True)
            if DBG: print("   dbg", await E(open(DBG).read()))
            if PROBE:
                pr = await E(PROBE_JS, [[float(v) for v in q.split(",")] for q in PROBE.split(";")])
                for q in pr: print("   ", q)
        print("오류", errs[:3])
        await ctx.close(); await br.close()
asyncio.run(main())

"""(v755 재기 도구) ☁️ 새 하늘 타워 — 「너무 쉬워」(사용자 12-18) 원인 재기 · 시험 아님(FAST 에 안 넣음)
  ① 이번 주 탑의 어려움 숫자: 칸마다 함정 · 단계(배우기0/해 보기1/꼬기2) · 작전 · 깜짝 함정 · 틈 · 발판 폭 · 사라지는 발판 시간
  ② 칸마다 한 번에 깨기: 똑똑한 선수(앞날 계산) 와 점프만 누르는 선수(dumb: 앞으로 달리며 점프만) — stopFall(떨어지거나 그물이면 실패)
  사용: python3 tower_easy755.py [주 날짜 …] [--dumb N] [--smart N] [--tune JSON]   → out/tower_easy755.json
  --tune = 짓기 전에 TW2 에 넣을 시안 값 (예: '{"GAP":[0.8,0.88,0.92,0.95]}') — 시안 비교용 (게임 파일은 안 고침)"""
import asyncio, sys, os, json, time
os.environ["HY_REAL3D"] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from tower2_754 import boot, BOTJS
from playwright.async_api import async_playwright

args = sys.argv[1:]
def opt(k, d):
    if k in args: i = args.index(k); v = args[i+1]; del args[i:i+2]; return v
    return d
ND = int(opt("--dumb", "4")); NS = int(opt("--smart", "2")); NK = int(opt("--kid", "8")); KID = opt("--kidp", '{"e":0.35,"lag":0.12,"aim":0.15}'); TUNE = opt("--tune", ""); T2F = opt("--t2file", ""); OUTF = opt("--out", OUT + "tower_easy755.json")
WEEKS = args or ["2026-12-18", "2027-01-07"]

DUMP = """(wk)=>{ T2BOT({mode:'t2c', seed:wk, from:0, to:0, max:0.01}); const Q=HOUSE.TW.t2;
  return {wk:Q.wk, wind:Q.wind.k, GAP:TW2.GAP, PAD:TW2.PAD, JMAX:TW2.JMAX,
    lanes:Q.lanes.map(L=>({id:L.id, z:L.z, k:L.k, gk:L.gk||null, f0:L.f0, f1:L.f1, items:L.items, strat:L.strat||null,
      sur:Q.sur.filter(x=>x.f>=L.f0 && x.f<=L.f1).map(x=>x.k)})),
    encs:Q.encs.map(e=>[e.f, e.k, e.ph]) }; }"""

RUN = """([wk, L, nd, ns, nk, kid])=>{ const one=(o)=>{ const r=T2BOT(Object.assign({mode:'t2c', seed:wk, from:L.f0, to:L.f1+1, stopFall:true}, o)); return {ok:!!(r.ok && !(r.ev&&r.ev.length)), t:+(r.t||0).toFixed(1), ev:(r.ev||[]).slice(0,1).map(e=>e[0]+':'+e[1])}; };
  const d=[], s=[]; for(let i=1;i<=nd;i++) d.push(one({max:150, dumb:true, rnd:i, clk:i*3.7}));
  for(let i=1;i<=ns;i++) s.push(one({max:300, rnd:i, clk:i*5.1}));
  const k=[]; for(let i=1;i<=nk;i++) k.push(one({max:300, rnd:i+20, clk:i*2.3, kid:JSON.parse(kid)}));
  const ns2=[]; for(let i=1;i<=2;i++) ns2.push(one({max:300, rnd:i+40, clk:i*4.4, noSide:true}));
  return {d, s, k, ns:ns2}; }"""

async def main():
    t0 = time.time(); res = {"weeks": [], "tune": TUNE}
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"], proxy={"server": "http://127.0.0.1:9", "bypass": "127.0.0.1,localhost"})
        ctx, pg, errs = await boot(br, 400, 600); E = pg.evaluate
        if T2F:
            async def _t2(route): await route.fulfill(path=T2F, content_type="application/javascript")
            await pg.route("**/proto/tower2.js*", _t2)
        await E("()=>{ localStorage.setItem('hyeng_proto_tw2', JSON.stringify({rules:1,w:{},dex:{},ti:{}})); HOUSE.setWx(false); HOUSE.TW.seed='2026-12-18'; HOUSE.twEnterGo('t2c'); }")
        for _ in range(100):
            if await E("()=>HOUSE.place()==='tower' && HOUSE.TW.on && !!HOUSE.TW.t2"): break
            await pg.wait_for_timeout(200)
        await pg.wait_for_timeout(600); await E(BOTJS)
        if TUNE: await E("(t)=>{ window.T2TUNE && T2TUNE(JSON.parse(t)); }", TUNE)
        for wk in WEEKS:
            d = await E(DUMP, wk); d["runs"] = {}
            for L in d["lanes"]:
                r = await E(RUN, [wk, L, ND, NS, NK, KID]); d["runs"][L["id"]] = r
                rate = lambda a: sum(1 for x in a if x["ok"]) / max(1, len(a))
                fails = {}
                for x in r["k"]:
                    if not x["ok"] and x["ev"]: fails[x["ev"][0]] = fails.get(x["ev"][0], 0) + 1
                print(f"  {wk} 구역{L['z']+1} {L['k']:8s} {L['f0']:2d}~{L['f1']:2d}층 함정 {len(L['items'])} 작전 {L['strat'] or '-':6s} 깜짝 {','.join(L['sur']) or '-':16s} | 점프만 {rate(r['d']):4.0%} · 보통아이 {rate(r['k']):4.0%} · 똑똑 {rate(r['s']):4.0%} · 옆꺾기없이 {rate(r['ns']):4.0%} · {r['s'][0]['t']}s · 보통아이 실패 {fails}", flush=True)
            res["weeks"].append(d)
        await ctx.close(); await br.close()
    res["sec"] = round(time.time() - t0)
    json.dump(res, open(OUTF, "w"), ensure_ascii=False, indent=1); print("저장", OUTF, res["sec"], "초")
asyncio.run(main())

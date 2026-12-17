"""(v754 P6-0a) 🎳 볼링 재기 — 「곧게 밀기만 해도 스트라이크가 잦은가」 (사용자: 「볼링은 그냥 곧게」 · 다트와 같은 의심)
   진짜 3D(swiftshader) · My Town 오락실 볼링 · MG.step 으로 빨리 · 첫 공(핀 10개)만 잼
   ① 가운데 곧게: x ∈ {-0.06 … 0.06} · vx 0 · 세기 7~13 → 스트라이크 비율
   ② 아무렇게(아이 손): x ±0.45 고르게 · 옆 흔들림 · 세기 6~13
   ③ 포켓(잘하는 아이): x 0.12~0.18 · vx 0 · 세기 띠 10~13 안
   ④ 레인 톡(그 자리로 곧장 · v754 손 흔들림 ±0.12 · 세기 8): 아무 핀 / 포켓
   (v754 P6-0d 전: 포켓 95% · 톡 포켓 90% → 뒤: 포켓·좋은 세기 85~95% · 포켓·너무 셈 55% · 포켓·느림 20% · 톡 30~40%)
   결과를 찍고 out/bowl754.json 에 남김 (판정 없음 — 재기 도구) · BOWL754_JUDGE=1 이면 「① 곧게 > 30% · ④ 톡 포켓 > 60% · ③ ÷ ② < 1.3」를 BAD
   쓰는 법: cd tools/tests && timeout 900 python3 bowl754.py"""
import asyncio, sys, os, json, random
os.environ["HY_REAL3D"] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from draw635 import boot
from playwright.async_api import async_playwright

ENTER = """async ()=>{ MG.lobby('bowl'); for(let i=0;i<80;i++){ if(MG.on && MG.run && MG.run.ready) break; await new Promise(r=>setTimeout(r,200)); } MG.run.menuGo('bowl'); MG.run.fast=1; return !!MG.run; }"""
FIRST = """async (T)=>{ const R=MG.run, B=R.bw, out=[];
  for(const [x,vx,vz] of T){ R.menuGo('bowl'); R.fast=1; let k=0; for(;k<400 && B.ph!=='aim';k++) MG.step(.05,false);
    R.throwBall(x,vx,vz); const r0=B.rolls.length; let n=0; while(B.rolls.length===r0 && n<5000){ MG.step(.02,false); n++; }
    out.push(B.rolls[B.rolls.length-1]); }
  return out; }"""

def rnd(seed):
    random.seed(seed)
    A = [[round(x, 3), 0, v] for x in (-0.06, -0.03, 0, 0.03, 0.06) for v in (7, 9, 11, 13)]
    B = [[round(random.uniform(-0.45, 0.45), 3), round(random.gauss(0, 0.25), 3), round(random.uniform(6, 13), 2)] for _ in range(30)]
    C = [[round(random.uniform(0.12, 0.18), 3), 0, round(random.uniform(10, 13), 2)] for _ in range(20)]
    tap = lambda tx: [0, round(tx / 10.6 * 8 + random.gauss(0, 0.12), 3), 8]
    D = [tap(random.uniform(-0.45, 0.45)) for _ in range(20)]
    E = [tap(random.uniform(0.1, 0.2)) for _ in range(20)]
    return A, B, C, D, E

async def main():
    res = {}
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        ctx, pg, errs = await boot(br, "포포", "BW754A", vp={"width": 390, "height": 844}, isle=False)
        await pg.evaluate(ENTER); await pg.wait_for_timeout(600); await pg.evaluate("()=>{ MG.run.SET.bump=0; }")
        A, B, C, D, E = rnd(754)
        for nm, T in (("곧게", A), ("아무렇게", B), ("포켓", C), ("톡 아무 핀", D), ("톡 포켓", E)):
            R = []
            for i in range(0, len(T), 5):
                R += await pg.evaluate(FIRST, T[i:i + 5])
            st = sum(1 for r in R if r == 10) / len(R); avg = sum(R) / len(R)
            res[nm] = {"n": len(R), "strike": round(st, 3), "avg": round(avg, 2), "pins": R}
            print("%s: %d공 · 스트라이크 %.0f%% · 평균 핀 %.1f · %s" % (nm, len(R), st * 100, avg, R), flush=True)
        await br.close()
    json.dump(res, open(OUT + "bowl754.json", "w"), ensure_ascii=False, indent=1)
    if os.environ.get("BOWL754_JUDGE"):
        bad = []
        if res["곧게"]["strike"] > 0.3: bad.append("가운데 곧게 밀기만 해도 스트라이크 %.0f%%" % (res["곧게"]["strike"] * 100))
        if res["톡 포켓"]["strike"] > 0.6: bad.append("레인을 포켓에 톡 하기만 해도 스트라이크 %.0f%%" % (res["톡 포켓"]["strike"] * 100))
        if res["아무렇게"]["avg"] > 0 and res["포켓"]["avg"] / res["아무렇게"]["avg"] < 1.3: bad.append("잘함÷대충 %.2f (1.3 아래면 수수함)" % (res["포켓"]["avg"] / res["아무렇게"]["avg"]))
        for b in bad: print("BAD " + b)
        if bad: sys.exit(1)
        print("OK 볼링 — 곧게만으로는 스트라이크가 드묾 · 포켓이 확실히 나음")
    sys.exit(0)

if __name__ == "__main__":
    asyncio.run(main())

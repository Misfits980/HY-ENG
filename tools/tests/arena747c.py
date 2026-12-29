"""(v747c) 💦 물총 아레나 — 사용자 「물총 아레나 물을 쏘면 물 잔상이 남는 버그」
   원인: 물줄기 꼬리를 머리에서 재서(머리가 끝에 닿으면 꼬리가 2.2m 뒤에 멈춤) 쏜 물줄기가 하나도 안 지워지고 공중에 남음 (STR 이 계속 늘어 오래 하면 느려지기도)
   ① 무기마다(물권총 · 연발 · 물대포 · 저격 · 파도 대포) 쏘는 동안은 물줄기가 보이고, 멈추고 1.6초 뒤 = 물방울 0 · 물줄기 0
   ② 발밑 바닥(1.5m)에 쏴도 남지 않음 · 오래 쏴도(10초) 물줄기 수가 늘기만 하지 않음"""
import asyncio, sys, os
os.environ["HY_REAL3D"] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from arena599 import boot
from playwright.async_api import async_playwright
GO = """()=>{ const R=MG.run; R.setMap('pool'); R.beginSolo(); for(let i=0;i<200 && R.phase!=='play';i++) MG.step(.05,false); for(let i=0;i<80 && R.time.cd>0;i++) MG.step(.05,false);
  const me=R.me; me.p.set(0,0,19); me.yaw=0; me.pitch=-.05; R.ACT.forEach(a=>{ if(a.bot){ a.brain.think=1e9; a.alive=false; a.G.visible=false; a.resp=1e9; } }); R.D.dm=0; return R.phase; }"""
FIRE = """([w,n])=>{ const R=MG.run, I=MG.I; R.me.wi=w; R.vmSet(w); R.me.cd=0; R.me.soak=0; I.fire=1; let mx=0, sx=0; for(let i=0;i<n;i++){ MG.step(.05,false); mx=Math.max(mx, R.DROPN); sx=Math.max(sx, R.STRN); } I.fire=0;
  for(let i=0;i<3;i++){ MG.step(.016,false); mx=Math.max(mx, R.DROPN); sx=Math.max(sx, R.STRN); } const s0=R.STRN; for(let i=0;i<32;i++) MG.step(.05,false); return {mx, sx, s0, s:R.STRN, d:R.DROPN, p:[+R.me.p.x.toFixed(1), +R.me.p.y.toFixed(1), +R.me.p.z.toFixed(1)], al:R.me.alive}; }"""
async def main():
    bad = []
    def ok(c, m):
        print(("OK  " if c else "BAD ") + m, flush=True)
        if not c: bad.append(m)
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        ctx, P, errs = await boot(br, 844, 390); E = P.evaluate
        await E("()=>MG.enter('arena',{md:'gun'})"); await P.wait_for_timeout(2500)
        ok(await E(GO) == "play", "판 시작")
        await E("()=>{ MG.I.touch=true; MG.I.lock=false; MG.I.mouse=false; }")
        for w, nm in [(0, "물권총"), (3, "연발 물총"), (2, "물대포"), (4, "저격 물총"), (6, "파도 대포")]:
            r = await E(FIRE, [w, 24 if w != 4 else 14])
            ok(r["sx"] > 0 and r["s"] == 0 and r["d"] == 0, "① %s — 쏠 때 물줄기 %d개 → 멈추고 1.6초 뒤 물방울 0 · 물줄기 0 %s" % (nm, r["mx"], r))
        # ② 발밑 바닥(1.5m 안)에 쏴도 — 예전엔 물줄기가 꼬리 길이(2.2m)보다 짧아 그대로 남던 곳
        await E("()=>{ const R=MG.run, me=R.me; me.p.set(0,0,19); me.v.set(0,0,0); me.yaw=0; me.pitch=-1.25; }")
        f0 = await E("()=>MG.run.me.fc|0")
        r = await E(FIRE, [3, 30]); r["shots"] = await E("()=>MG.run.me.fc|0") - f0
        ok(r["shots"] > 5 and r["s"] == 0 and r["d"] == 0, "② 발밑 바닥(1.5m)에 연발로 %d발 쏴도 물방울이 남지 않음 %s" % (r["shots"], r))
        await E(GO)
        r = await E("""()=>{ const R=MG.run, I=MG.I; R.me.wi=6; R.vmSet(6); R.me.cd=0; I.fire=1; const L=[]; for(let i=0;i<200;i++){ MG.step(.05,false); R.me.soak=0; if(i%40===39) L.push(R.STRN); } I.fire=0; return L; }""")
        ok(max(r) < 40 and r[-1] <= r[0] + 6, "② 10초 동안 파도 대포를 쏴도 물줄기 수가 쌓이지 않음 %s" % r)
        await E("()=>{ for(let i=0;i<40;i++) MG.step(.05,true); }")
        await P.screenshot(path=OUT + "arena747c_after.png")
        E1 = real_errs(errs); ok(not E1, "오류 없음 %s" % E1[:3])
        await br.close()
    print("\nFAIL" if bad else "\nPASS", len(bad)); sys.exit(1 if bad else 0)
asyncio.run(main())

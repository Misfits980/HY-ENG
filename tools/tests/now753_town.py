"""(v753 P1-B) 🟢 지금 접속 — My Town(proto/house.html) 쪽 now.js
   진짜 3D(HY_REAL3D · 무거움 — 같이 돌 때는 flock …/3d.lock) · 가짜 Firebase(fakefb) · 죽은 프록시 · HYNOW.force=1 (자동 시험에서는 원래 안 씀) · 아이 이름은 지어낸 별명만
   ① 방 → /hy/now/r1 = {n 토토, t t1, w m, d 🏠 내 집} · 섬이 아니면 p 없음
   ② 섬에 들어가면 3초(시험 0.5초 간격) 안에 d = 섬 곳 이름(isle-hud where() 와 같은 글) · p = 정수 2개(섬 지도 자리)
   ③ 가까운 친구(VLN.tree · 8칸 안 · 1분 안 소식) 이름 ≤3 → f · 먼 친구 · 오래된 친구는 안 넣음 · 선생님 이름은 「친구」
   ④ go('yard') → 3초 안에 d = 🌳 마당 (하는 곳이 바뀌면 바로 씀)
   ⑤ 선생님 말 💡 → 띠가 보석·코인 줄(#ihRes) 바로 밑 · 가운데 · 높이 26 · 받은 줄 지움 · g=5 → 마을 지갑 💎+5 (하루 3번 · 이 기기)
   ⑥ 화면 숨김 → 지움
   ⑦ 무게: 15초마다 계산(row) · 1초마다 보기(watch) JS 시간 (CPU 4배 느리게 · 친구 10명) — 숫자를 남김
   사진: out/now753/town_band_<폭>.png
   (가짜 3D(fake_three.js)로는 house.html 본 스크립트가 처음에 멈춤(「setting 'leg'」 · 이 가지 예전부터) → 섬 시험은 모두 진짜 3D 로 돎 · mtlite753 와 같음)"""
import asyncio, sys, os, json
os.environ["HY_REAL3D"] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
import fakefb
from fakefb import fake, db_get, db_put
from playwright.async_api import async_playwright

OUTD = OUT + "now753/"; os.makedirs(OUTD, exist_ok=True)
SETUP = """()=>{ Object.keys(localStorage).filter(k=>k.startsWith('hyeng_')).forEach(k=>localStorage.removeItem(k));
  localStorage.setItem('hyeng_proto_code', JSON.stringify('QA753')); localStorage.setItem('hyeng_nick','토토'); localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99}));
  localStorage.setItem('hyeng_me', JSON.stringify({id:'r1', t:'t1', at:Date.now()})); }"""
FORCE = "async ()=>{ HYNOW.force=1; Object.assign(HYNOW.C, {TICK:3000, JIT:1000, GAP:500, BAND:900}); await HYNOW.write(); return HYNOW.who(); }"
FRIENDS = """(far)=>{ const h=HOUSE.hero().g.position, now=Date.now(), NM=['별사탕','콩콩','몽글','뭉치','젤리','쿠키','마루','포포','방울','선생님'], T={};
  NM.forEach((n,i)=>{ const r=far ? 20+i : 1+i*0.6; T['F'+i]={i:{n}, p:[+(h.x+r).toFixed(2), +(h.z+0.5).toFixed(2), 0, 'idle', i===1 ? now-120000 : now]}; });
  Object.assign(HOUSE.VLN.tree, T); HOUSE.VLN.on=true; return Object.keys(T).length; }"""

def now(): return db_get("/hy/now/r1")

async def main():
    bad = []; errs = []
    def ok(c, m):
        print(("OK  " if c else "BAD ") + m, flush=True)
        if not c: bad.append(m)
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        for W, H in ((390, 844), (820, 1180)):
            fakefb.DB.clear()
            ctx = await br.new_context(viewport={"width": W, "height": H}, device_scale_factor=1, is_mobile=W < 700, has_touch=True, service_workers="block")
            pg = await ctx.new_page(); pg.set_default_timeout(150000); pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
            await pg.route("**/*", fake); await pg.goto(ORIGIN + "proto/house.html?isle=1"); await pg.wait_for_timeout(300)
            await pg.evaluate(SETUP); await pg.reload(); await pg.wait_for_timeout(2500)
            E = pg.evaluate
            async def wait_at(k):
                for _ in range(240):
                    try:
                        if await E("(k)=>HOUSE.place()===k && !HOUSE.trip().busy", k): break
                    except Exception: pass
                    await pg.wait_for_timeout(250)
                await pg.wait_for_timeout(500)
            async def until(f, ms=3000):
                for _ in range(ms // 100):
                    v = now()
                    if v and f(v): return v
                    await pg.wait_for_timeout(100)
                return now()
            me = await E(FORCE)
            if W == 390:
                ok(me and me.get("id") == "r1" and me.get("t") == "t1", "준비: My Town 내 기기 = r1 토토 · 반 t1 (mtId) %s" % me)
                r = now() or {}
                ok(r.get("n") == "토토" and r.get("t") == "t1" and r.get("w") == "m" and r.get("d") == "🏠 내 집" and "p" not in r and isinstance(r.get("at"), int),
                   "① 방 → w m · d %s · p 없음 %s" % (r.get("d"), r))
                ok(await E("()=>HYCHAT.stNow()") == "town", "① 친구 상태 stNow = town (HYNOW.mode 하나)")
            await E("()=>ISLE.enter()"); await wait_at("isle")
            await pg.wait_for_timeout(600)
            wh = await E("()=>{ const s=document.querySelector('#ihMe small'); return s ? s.textContent : ''; }")
            r = await until(lambda v: v.get("p") is not None and v.get("d") == wh)
            p_ = r.get("p") or []
            ok(r.get("w") == "m" and wh and r.get("d") == wh and len(p_) == 2 and all(isinstance(v, int) for v in p_),
               "② %d 섬 → d %s (= 화면 곳 이름 %s) · p %s 정수 2개" % (W, r.get("d"), wh, p_))
            pp = await E("()=>{ const r=HYNOW.row(), h=HOUSE.hero().g.position; return [r.p, [Math.round(h.x-ISLE.OX), Math.round(h.z-ISLE.OZ)]]; }")   # 같은 순간 (걷는 중일 수 있음)
            ok(pp[0] == pp[1], "② %d p = 섬 지도 자리(월드 − ISLE.OX/OZ) %s" % (W, pp))
            if W == 390:
                # ③ 친구
                await E(FRIENDS, False); await E("()=>HYNOW.write()"); r = now() or {}
                f = r.get("f") or []
                ok(1 <= len(f) <= 3 and "콩콩" not in f and all(x in ("별사탕", "몽글", "뭉치", "젤리", "친구") for x in f), "③ 가까운 친구 ≤3 (1분 지난 친구 빼고) f %s" % f)
                await E("()=>{ Object.keys(HOUSE.VLN.tree).filter(k=>/^F/.test(k)).forEach(k=>delete HOUSE.VLN.tree[k]); }")
                await E(FRIENDS, True); await E("()=>HYNOW.write()"); r = now() or {}
                ok("f" not in r, "③ 먼 친구만 있으면 f 없음 (%s)" % r.get("f"))
                await E("()=>{ Object.keys(HOUSE.VLN.tree).filter(k=>/^F/.test(k)).forEach(k=>delete HOUSE.VLN.tree[k]); }")
                # ⑦ 무게 (CPU 4배 느리게 · 친구 10명 가까이)
                await E(FRIENDS, False)
                cdp = await ctx.new_cdp_session(pg); await cdp.send("Emulation.setCPUThrottlingRate", {"rate": 4})
                ms = await E("""()=>{ const N=40; let a=performance.now(); for(let i=0;i<N;i++) HYNOW.row(); const row=(performance.now()-a)/N;
                    a=performance.now(); for(let i=0;i<N;i++) HYNOW._watch(); const w=(performance.now()-a)/N; return {row:+row.toFixed(3), watch:+w.toFixed(3)}; }""")
                await cdp.send("Emulation.setCPUThrottlingRate", {"rate": 1})
                per_s = ms["row"] / 15 + ms["watch"]
                ok(ms["row"] < 4 and ms["watch"] < 1, "⑦ 무게(CPU 4배 느리게 · 친구 10명): 15초마다 계산 %.3fms · 1초마다 보기 %.3fms = 1초에 %.3fms" % (ms["row"], ms["watch"], per_s))
                await E("()=>{ Object.keys(HOUSE.VLN.tree).filter(k=>/^F/.test(k)).forEach(k=>delete HOUSE.VLN.tree[k]); }")
            # ⑤ 선생님 말 — 보석·코인 줄 밑
            db_put("/hy/msg/r1/m1", {"e": "tip", "g": 0, "at": await E("()=>Date.now()")})
            await E("()=>{ HYNOW.C.BAND=3000; return HYNOW.poll(); }"); await pg.wait_for_timeout(400)   # 사진이 늦게 찍혀도 띠가 보이게 3초 (진짜와 같은 길이)
            bd = await E("""()=>{ const b=document.getElementById('hyTch'), q=b.getBoundingClientRect(), rs=document.getElementById('ihRes').getBoundingClientRect(), cs=getComputedStyle(b);
                return {t:b.textContent, on:b.classList.contains('on'), top:q.top, h:q.height, cx:(q.left+q.right)/2, rb:rs.bottom, fs:cs.fontSize, bw:cs.borderTopWidth}; }""")
            await pg.screenshot(path=OUTD + "town_band_%d.png" % W)
            want = (26, "13.5px") if W < 700 else (32, "16px")
            ok("천천히 다시 읽어 봐" in bd["t"] and bd["on"] and not db_get("/hy/msg/r1"), "⑤ %d 💡 말 → 띠 「%s」 · 받은 줄 지움" % (W, bd["t"]))
            ok(round(bd["h"]) == want[0] and bd["fs"] == want[1] and bd["bw"] == "2px", "⑤ %d 띠 높이 %s · 글 %s · 테 %s" % (W, round(bd["h"]), bd["fs"], bd["bw"]))
            ok(bd["rb"] + 4 <= bd["top"] <= bd["rb"] + 12 and abs(bd["cx"] - W / 2) <= 2, "⑤ %d 띠 자리 = 보석·코인 줄 밑(%d → %d) · 가운데" % (W, bd["rb"], bd["top"]))
            for _ in range(60):   # 3초 띠가 사라질 때까지 → 아래 💎 시험은 다시 0.9초
                if await E("()=>document.getElementById('hyTch').hidden"): break
                await pg.wait_for_timeout(100)
            await E("()=>{ HYNOW.C.BAND=900; }"); await pg.wait_for_timeout(200)
            if W == 390:
                g0 = await E("()=>(JSON.parse(localStorage.getItem('hyeng_wallet_v1')||'{}').gems|0)")
                pills = []
                for i in range(4):
                    db_put("/hy/msg/r1/g%d" % i, {"e": "clap", "g": 5, "at": await E("()=>Date.now()")})
                    await E("()=>HYNOW.poll()"); await pg.wait_for_timeout(250)
                    pills.append(await E("()=>!!document.querySelector('#hyTch .gm')"))
                    if i == 0: await pg.screenshot(path=OUTD + "town_band_gem_390.png")
                    await pg.wait_for_timeout(1300)
                g1 = await E("()=>(JSON.parse(localStorage.getItem('hyeng_wallet_v1')||'{}').gems|0)")
                ok(g1 - g0 == 15 and pills == [True, True, True, False], "⑤ g=5 → 마을 지갑 💎+5 · 하루 3번까지 (+%d · 알약 %s)" % (g1 - g0, pills))
            # ④ 곳 바꾸기 → 바로
            n0 = await E("()=>HYNOW.S.n")
            await E("()=>HOUSE.go('yard')"); await wait_at("yard")
            r = await until(lambda v: v.get("d") == "🌳 마당", 3000)
            ok(r.get("d") == "🌳 마당" and "p" not in r, "④ %d go('yard') → 3초 안에 d %s · p 없음" % (W, r.get("d")))
            # ⑥ 숨김
            await E("(h)=>{ Object.defineProperty(document, 'hidden', {configurable:true, get:()=>h}); document.dispatchEvent(new Event('visibilitychange')); }", True)
            await pg.wait_for_timeout(500)
            ok(now() is None, "⑥ %d 화면 숨김 → /hy/now/r1 지움" % W)
            await ctx.close()
        await br.close()
    e = real_errs(errs); ok(not e, "페이지 오류 없음 %s" % e[:3])
    print("ALL OK" if not bad else "BAD %d" % len(bad))

asyncio.run(main())

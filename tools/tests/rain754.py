"""(v754) 🌧 My Town 새 비 — 화면 위 줄무늬(#rain) 대신 3D 세계 안 빗줄기 · 튀는 물방울 · 겨울 섬은 ❄️ 눈
   사용자: 「마이타운날씨 비올때 진짜 그냥 줄쫙쫙 그어버리는거같아」 → 12-17 「그렇게해」(새 비 넣고 옛 비 뺌)
   ① 마당: 비 켜면 RAIN 켜짐 · 방울 수 > 0 · 옛 #rain 없음 · 위 띠 🌧 · 그림 오류 없음
   ② 비 끄면 서서히 사라짐(amt → 0)
   ③ 「가볍게」 단계 0~3: 방울 수가 단계마다 줄거나 같음 · 2단계 = 1.4 (옛 2.0)
   ④ 집 안: 비 안 보임
   ⑤ 겨울 섬(?season=winter): 눈 · 위 띠 ❄️ · 「눈」 카드
   ⑥ 움직임 줄이기(reduced-motion): 느린 비(rm)"""
import asyncio, sys, os
os.environ["HY_REAL3D"] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from fakefb import fake
from playwright.async_api import async_playwright

PREP = """()=>{ Object.keys(localStorage).filter(k=>k.startsWith('hyeng_proto_')||k.startsWith('hyeng_isle')).forEach(k=>localStorage.removeItem(k));
  localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99})); localStorage.setItem('hyeng_proto_baitok','1');
  localStorage.setItem('hyeng_proto_code', JSON.stringify('RAINA')); localStorage.setItem('hyeng_nick', '토토'); }"""

async def main():
    bad = []; errs = []
    def ok(c, m):
        print(("OK  " if c else "BAD ") + m, flush=True)
        if not c: bad.append(m)
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])

        async def open_pg(q="", rm=False, vw=390, vh=844):
            ctx = await br.new_context(viewport={"width": vw, "height": vh}, is_mobile=True, has_touch=True, reduced_motion="reduce" if rm else "no-preference")
            pg = await ctx.new_page()
            pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.on("console", lambda m: errs.append("console: " + m.text[:300]) if m.type == "error" and ("shader" in m.text.lower() or "WebGL" in m.text or "RAIN" in m.text) else None)
            await pg.route("**/*", fake); await pg.goto(ORIGIN + "proto/house.html" + q); await pg.wait_for_timeout(700)
            await pg.evaluate(PREP); await pg.reload(); await pg.wait_for_timeout(2200)
            return pg

        async def until(pg, js, n=120):
            for _ in range(n):
                try:
                    if await pg.evaluate(js): return True
                except Exception: pass
                await pg.wait_for_timeout(250)
            return False

        # ① 마당 비
        pg = await open_pg()
        E = pg.evaluate
        await E("()=>{ HOUSE.setRush(false); HOUSE.go('yard'); }"); await until(pg, "()=>HOUSE.place()==='yard'")
        ok(await E("()=>!!window.RAIN && !document.getElementById('rain')"), "① 새 비 파일 있음 · 옛 줄무늬 #rain 없음")
        ok(await E("()=>![...document.styleSheets].some(s=>{ try{ return [...s.cssRules].some(r=>/#rain\\b|rainA/.test(r.cssText)); }catch(e){ return false; } })"), "① 옛 비 CSS(#rain · rainA) 없음")
        await E("()=>HOUSE.setWx(true)")
        ok(await until(pg, "()=>RAIN.stats().amt>=0.99", 80), "① 비 켬 → 서서히 다 옴 (amt 1)")
        st = await E("()=>RAIN.stats()")
        ok(st["on"] and st["drops"] > 0 and st["key"] == "yard" and not st["snow"], "① 빗방울 %s개 · 마당 · 눈 아님 %s" % (st["drops"], {k: st[k] for k in ("on", "key", "lv", "splash")}))
        ok(await E("()=>document.body.classList.contains('rain') && /🌧/.test(document.getElementById('hEnv').innerText)"), "① 위 띠 🌧")
        await pg.wait_for_timeout(600)
        ok(await E("()=>{ const gl=renderer.getContext(); return gl.getError()===0; }"), "① 그림 오류 없음 (gl.getError 0)")
        await pg.screenshot(path=OUT + "rain754_yard390.png")
        # ③ 가볍게 단계
        D = []
        for lv in range(4):
            D.append(await E("(lv)=>{ if(!window.GUARD) window.GUARD={}; window._lv0=window._lv0!=null?window._lv0:(GUARD.lv||0); GUARD.lv=lv; RAIN.env(true, 'yard', true); for(let i=0;i<70;i++) RAIN.tick(1/60, true); const s=RAIN.stats(); return [s.lv, s.drops, s.splash]; }", lv))
        print("   단계별 [lv, drops, splash]:", D)
        ok([d[0] for d in D] == [0, 1, 2, 3] and all(D[i][1] >= D[i + 1][1] for i in range(3)), "③ 가볍게 0~3 단계마다 빗방울 같거나 적음 %s" % D)
        await E("()=>{ GUARD.lv=window._lv0||0; }")
        # ② 끄기
        await E("()=>HOUSE.setWx(false)")
        ok(await until(pg, "()=>RAIN.stats().amt<=0.001", 80), "② 비 끔 → 서서히 사라짐")
        ok(await E("()=>!document.body.classList.contains('rain')"), "② body.rain 꺼짐")
        # ④ 집 안
        await E("()=>{ HOUSE.setWx(true); HOUSE.go('room'); }"); ok(await until(pg, "()=>HOUSE.place()==='room' && !HOUSE.trip().busy"), "④ 집 안으로")
        await pg.wait_for_timeout(1500)
        ok(await until(pg, "()=>RAIN.stats().amt<=0.001 || !RAIN.stats().on", 40), "④ 집 안엔 비 안 보임 %s" % (await E("()=>[RAIN.stats().amt, RAIN.stats().on, RAIN.stats().key]")))
        await pg.context.close()

        # ⑤ 겨울 섬 = 눈
        pg = await open_pg("?isle=1&season=winter")
        E = pg.evaluate
        await E("()=>HOUSE.exitRoom()")
        ok(await until(pg, "()=>HOUSE.place()==='isle' && !HOUSE.trip().busy"), "⑤ 🏝 섬 들어감 (겨울)")
        await E("()=>HOUSE.setWx(true)")
        ok(await until(pg, "()=>RAIN.stats().snow && RAIN.stats().amt>0.5", 80), "⑤ 겨울 섬 = ❄️ 눈")
        ok(await E("()=>/❄️/.test(document.getElementById('hEnv').innerText) && !/🌧/.test(document.getElementById('hEnv').innerText)"), "⑤ 위 띠 ❄️ (🌧 아님) %s" % (await E("()=>document.getElementById('hEnv').innerText")))
        await pg.wait_for_timeout(1500)
        hud = await E("()=>{ const e=document.getElementById('ihMe'); return e ? e.innerText : document.body.innerText.slice(0, 400); }")
        ok("❄" in hud and "🌧" not in hud, "⑤ 섬 위 시계 띠도 ❄️ %r" % hud[:60])
        await pg.screenshot(path=OUT + "rain754_isle_snow390.png")
        await pg.context.close()

        # ⑥ 움직임 줄이기 · 패드 사진
        pg = await open_pg(rm=True, vw=820, vh=1180)
        E = pg.evaluate
        await E("()=>{ HOUSE.setRush(false); HOUSE.go('yard'); }"); await until(pg, "()=>HOUSE.place()==='yard'")
        await E("()=>HOUSE.setWx(true)")
        ok(await until(pg, "()=>RAIN.stats().amt>=0.99", 80) and await E("()=>RAIN.stats().rm"), "⑥ 움직임 줄이기 = 느린 비 (rm)")
        await pg.wait_for_timeout(500)
        await pg.screenshot(path=OUT + "rain754_yard820_rm.png")
        await pg.context.close()
        await br.close()

    src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "proto", "town-rain.js"), encoding="utf8").read()
    ok("dens:[3.5, 2.3, 1.4, 1.35]" in src, "③ 2단계 밀도 2.0 → 1.4 (820 패드 무게)")
    errs = [e for e in errs if "Failed to load" not in e and "GL Driver" not in e]
    ok(not errs, "오류 없음 %s" % errs[:5])
    print("\n결과:", "모두 통과 ✅" if not bad else "실패 %d개 ❌" % len(bad))
    for b in bad: print("BAD", b)
    sys.exit(1 if bad else 0)

asyncio.run(main())

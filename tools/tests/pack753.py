"""(v754 P6-4) 🤝 다 같이 채우기 → 🌉 다리 · 🐾 동물 숲 (시안 M-P6-8)
   진짜 3D(swiftshader) · 가짜 Firebase(fakefb · 한 시험 안에서 두 기기가 같은 서버) · 아이 둘(지어낸 별명 토토 · 별사탕)
   ① 상자 이름표 「다 같이 채우기」 · 창(🍎 사과 · 🐟 잉어 · ⛓ 철 · 0 / 목표)
   ② 토토: 진짜 터치로 +5 · +1 → 가방에서 정말 빠짐 · 서버 /hy/isle/pack/nw/by/<토토 코드> 에 적힘
   ③ 별사탕: 창을 열면 토토가 넣은 것까지 합계로 보임 · 넘치게는 못 넣음(목표까지만)
   ④ 다 차면 done 한 번 · 다리 이어짐(부서진 다리 → 다리) · 광장에서 안개 섬까지 걸어갈 수 있음 · 이름 판 · 「🐾 동물 숲」 이름표
   ⑤ 다른 기기도 다음에 읽으면 다리 · 이 기기 기억(다시 켜도 다리)
   ⑥ 오류 없음 · 쓰는 법: cd tools/tests && timeout 900 python3 pack753.py"""
import asyncio, sys, os, json
os.environ["HY_REAL3D"] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
import fakefb
from draw635 import boot
from playwright.async_api import async_playwright

GIVE = """(o)=>{ Object.keys(o.m||{}).forEach(k=>{ mats[k]=(mats[k]|0)+o.m[k]; }); saveFarm(); for(let i=0;i<(o.carp|0);i++) bag.push({en:'carp', at:Date.now()}); saveBag(); try{ updBagBtn(); }catch(e){} }"""
HAVE = "()=>({apple:bagCount('apple'), carp:bagCount('carp'), iron:bagCount('iron')})"

async def tap_give(pg, it, n):
    b = pg.locator('#pkP [data-give="%s:%d"]' % (it, n))
    if await b.is_disabled(): return False
    await b.tap(); await pg.wait_for_timeout(250); return True

async def main():
    bad = []; errs = []
    def ok(c, m):
        print(("OK  " if c else "BAD ") + m, flush=True)
        if not c: bad.append(m)
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        cA, A, eA = await boot(br, "토토", "PKAAA", vp={"width": 390, "height": 844})
        cB, B, eB = await boot(br, "별사탕", "PKBBB", vp={"width": 820, "height": 1180})
        for pg in (A, B): pg.set_default_timeout(150000)
        await A.evaluate(GIVE, {"m": {"apple": 25, "iron": 6}, "carp": 12})
        await B.evaluate(GIVE, {"m": {"apple": 20, "iron": 8}, "carp": 12})
        # ① 상자 · 창
        lb = await A.evaluate("()=>{ const L=[]; TPACK.labels(L); return L.map(x=>x.t); }")
        ok("다 같이 채우기" in lb, f"① 상자 이름표 {lb}")
        await A.evaluate("()=>TPACK.open('nw')"); await A.wait_for_timeout(900)
        t = await A.evaluate("()=>document.getElementById('pkP').innerText.replace(/\\s+/g,' ')")
        ok("사과 0 / 30" in t and "잉어 0 / 20" in t and "철 0 / 10" in t, f"① 창 {t[:120]}")
        await A.screenshot(path=OUT + "pack753_open.png")
        # ② 토토 넣기 (진짜 터치)
        h0 = await A.evaluate(HAVE)
        for it, n in (("apple", 5), ("apple", 5), ("apple", 5), ("apple", 1), ("carp", 5), ("carp", 5), ("iron", 5)):
            await tap_give(A, it, n)
        h1 = await A.evaluate(HAVE)
        ok(h0["apple"] - h1["apple"] == 16 and h0["carp"] - h1["carp"] == 10 and h0["iron"] - h1["iron"] == 5, f"② 가방에서 빠짐 {h0} → {h1}")
        await A.wait_for_timeout(800)
        row = fakefb.db_get("/hy/isle/pack/nw/by/PKAAA")
        ok(row and row.get("n") == "토토" and row["i"].get("apple") == 16 and row["i"].get("carp") == 10 and row["i"].get("iron") == 5, f"② 서버 줄 {row}")
        # ③ 별사탕 — 합계 · 넘치게 못 넣음
        await B.evaluate("()=>TPACK.open('nw')")
        try: await B.wait_for_function("()=>/사과 *16/.test(document.getElementById('pkP').innerText.replace(/\\s+/g,' '))", timeout=20000)   # (v762) 느린 시험 기기 — 서버 답을 기다림
        except Exception: pass
        t = await B.evaluate("()=>document.getElementById('pkP').innerText.replace(/\\s+/g,' ')")
        ok("사과 16 / 30" in t and "잉어 10 / 20" in t and "철 5 / 10" in t, f"③ 별사탕 창 = 토토 것 합계 {t[:120]}")
        hb0 = await B.evaluate(HAVE)
        for _ in range(4): await tap_give(B, "apple", 5)   # 14 남음 → 5,5,1+... 넘치게 안 들어가야
        for _ in range(3): await tap_give(B, "carp", 5)
        for _ in range(2): await tap_give(B, "iron", 5)
        hb1 = await B.evaluate(HAVE); tb = await B.evaluate("()=>TPACK.tot('nw')")
        ok(tb == {"apple": 30, "carp": 20, "iron": 10}, f"③ 합계가 목표를 안 넘음 {tb}")
        ok(hb0["apple"] - hb1["apple"] == 14 and hb0["carp"] - hb1["carp"] == 10 and hb0["iron"] - hb1["iron"] == 5, f"③ 별사탕 가방에서 필요한 만큼만 빠짐 {hb0} → {hb1}")
        await B.wait_for_timeout(1500)
        dn = fakefb.db_get("/hy/isle/pack/nw/done")
        ok(dn and dn.get("by") == "PKBBB", f"④ done 한 번 {dn}")
        # ④ 다리 · 걸어가기 · 이름 판
        await B.wait_for_timeout(2500)
        r = await B.evaluate("""()=>{ const M=ISLE_MAP, I=M.isles.find(x=>x.k==='fog'); const c=ISLE.plazaCell(), R=ISLE.reachFrom(c[0],c[1]); const fx=Math.floor(I.cx+ISLE.OX), fz=Math.floor(I.cz+ISLE.OZ); let reach=false;
            for(let a=-4;a<=4 && !reach;a++) for(let b=-4;b<=4 && !reach;b++){ const k=(fx+a)*ISLE.N+(fz+b); if(R && (R[k] || (R.has && R.has(k)))) reach=true; }
            const L=[]; TPACK.labels(L); return {broken:M.broken.length, link:M.links.some(l=>Math.abs(l[0]+22)<.01 && l[2]<-60), reach, lab:L.map(x=>x.t), sign:!!TPACK.SPOT.nw_sign}; }""")
        ok(r["broken"] == 0 and r["link"], f"④ 부서진 다리 → 다리 {r}")
        ok(r["reach"], f"④ 광장에서 안개 섬까지 걸어감 {r['reach']}")
        ok(r["sign"] and "🐾 동물 숲" in r["lab"] and "다 같이 채우기" not in r["lab"], f"④ 이름 판 · 동물 숲 이름표 · 상자 이름표 없어짐 {r['lab']}")
        await B.evaluate("()=>{ const p=TPACK.SPOT.nw_sign; if(p) TFAC.warp(p[0]-1.5, p[2]+3); }"); await B.wait_for_timeout(2500)
        await B.screenshot(path=OUT + "pack753_bridge.png")
        # ⑤ 토토 기기: 다음에 읽으면 다리 · 다시 켜도
        await A.evaluate("()=>{ document.getElementById('pkP').classList.remove('on'); return TPACK.load('nw', true); }"); await A.wait_for_timeout(2500)
        ra = await A.evaluate("()=>({done:TPACK.done('nw'), broken:ISLE_MAP.broken.length})")
        ok(ra["done"] and ra["broken"] == 0, f"⑤ 토토 기기도 다리 {ra}")
        await A.reload(); await A.wait_for_timeout(2600); await A.evaluate("()=>HOUSE.exitRoom()")
        for _ in range(160):
            if await A.evaluate("()=>HOUSE.place()==='isle' && !HOUSE.trip().busy"): break
            await A.wait_for_timeout(250)
        ra = await A.evaluate("()=>({broken:ISLE_MAP.broken.length, sign:!!TPACK.SPOT.nw_sign})")
        ok(ra["broken"] == 0 and ra["sign"], f"⑤ 다시 켜도 다리 {ra}")
        await br.close()
    E = [e for e in eA + eB if "MG" not in e]
    ok(not E, f"⑥ 오류 없음 {E[:3]}")
    if bad: print("BAD: %d" % len(bad)); sys.exit(1)
    print("OK 다 같이 채우기 → 다리 · 동물 숲"); sys.exit(0)

if __name__ == "__main__":
    asyncio.run(main())

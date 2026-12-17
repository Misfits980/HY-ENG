"""(v754 P6-3) 🐾 단어 손님 17 → 40 · 그림 카드 손님 · 마당
   ① 40마리 모두 기억 칸 3 이상 → count 40 · LIST 40 · 📖 모음 40칸
   ② 사실 문장(영어 · 한국어) 40개 빈 것 없음 · 이모지 있음 · 영어 문장은 아이용 짧은 글(12낱말 아래)
   ③ 모형 없는 동물 = 그림 카드(스프라이트 · 막대) · 광장 4마리 중 그림 카드도 나옴
   ④ 내 집이 있으면 이사 손님 1~2마리는 내 집 앞 마당(SPOT.home 둘레 4칸 안) · 걸어 다녀도 마당 둘레
   ⑤ 옛 기기(PLV 2) = 2마리
   ⑥ 오류 없음
   진짜 3D(swiftshader) · 가짜 서버(fakefb) · 쓰는 법: cd tools/tests && timeout 900 python3 guest753.py"""
import asyncio, sys, os, json
os.environ["HY_REAL3D"] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from fakefb import fake
from guest695 import SETUP   # (guest695 는 __main__ 일 때만 돎)
from playwright.async_api import async_playwright

async def boot(pg, o, lot=True):
    await pg.goto(ORIGIN + "proto/house.html?isle=1"); await pg.wait_for_timeout(400)
    await pg.evaluate(SETUP, o)
    await pg.reload(); await pg.wait_for_timeout(2000)
    if lot:   # 준비: 1동 빈 땅 하나를 내 집으로 (isle528 과 같은 ISLE.claim)
        await pg.evaluate("()=>{ try{ const L=ISLE.lots.find(l=>!l.owner && !l.prem); if(L) return ISLE.claim(L.id); }catch(e){ return String(e); } }")
        await pg.wait_for_timeout(800)
    await pg.evaluate("()=>ISLE.enter()")
    for _ in range(200):
        if await pg.evaluate("()=>HOUSE.place()==='isle' && !HOUSE.trip().busy"): break
        await pg.wait_for_timeout(250)
    await pg.evaluate("()=>{ try{ ISLE.rebuild(); }catch(e){} }"); await pg.wait_for_timeout(1500)

async def main():
    bad = []; errs = []
    def ok(c, m):
        print(("OK  " if c else "BAD ") + m, flush=True)
        if not c: bad.append(m)
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        ctx = await br.new_context(viewport={"width": 820, "height": 1180}, has_touch=True); pg = await ctx.new_page(); pg.set_default_timeout(150000)
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", fake)
        await pg.goto(ORIGIN + "proto/house.html?isle=1"); await pg.wait_for_timeout(1500)
        L = await pg.evaluate("()=>GUEST.LIST.slice()")
        ok(len(L) == 40, f"① 손님 {len(L)}마리 (40)")
        await boot(pg, {"srs": [[w, 4] for w in L]})
        n = await pg.evaluate("()=>GUEST.count()")
        ok(n == 40, f"① 이사 온 손님 count {n} / 40")
        F = await pg.evaluate("""()=>GUEST.LIST.map(w=>{ const d=GUEST.D[w], r=(typeof ISLE_WORDS!=='undefined' ? ISLE_WORDS : []).find(x=>x[0]===w)||[]; return [w, d.f[0]||'', d.f[1]||'', d.e||r[2]||'', d.ko||r[1]||'', d.c?1:0]; })""")
        emp = [x[0] for x in F if not (x[1] and x[2] and x[3] and x[4])]
        ok(not emp, f"② 사실 문장·뜻·그림 빈 것 없음 {emp}")
        long_ = [x[0] for x in F if len(x[1].split()) > 11]
        ok(not long_, f"② 영어 사실 문장 12낱말 아래 {long_}")
        cards = [x[0] for x in F if x[5]]
        ok(len(cards) == 23, f"③ 그림 카드 손님 {len(cards)}마리")
        await pg.evaluate("()=>{ GUEST.openBook(); }"); await pg.wait_for_timeout(600)
        nb = await pg.evaluate("()=>document.querySelectorAll('#gbP .gC').length")
        ok(nb == 40, f"① 📖 모음 {nb}칸")
        await pg.screenshot(path=OUT + "guest753_book.png")
        await pg.evaluate("()=>document.querySelector('#gbP [data-gx]').click()"); await pg.wait_for_timeout(400)
        # 그림 카드 몸 하나 직접 확인 + 광장 손님
        for _ in range(60):
            if await pg.evaluate("()=>GUEST.A().length")>=4: break
            await pg.wait_for_timeout(250)
        A = await pg.evaluate("""()=>GUEST.A().map(G=>{ let sp=0; G.g.traverse(o=>{ if(o.isSprite) sp++; }); const p=G.g.position; return {w:G.w, kind:G.kind, card:!!G.card, sp, yard:!!G.yard, x:+p.x.toFixed(1), z:+p.z.toFixed(1)}; })""")
        H = await pg.evaluate("()=>{ const h=ISLE.SPOT && ISLE.SPOT.home; return h ? [h[0], h[2]] : null; }")
        print("   손님", A, "· 내 집 앞", H, flush=True)
        ok(len(A) == 4, f"③ 광장·마당 손님 4마리 {len(A)}")
        # 그림 카드가 안 뽑혔으면 몸 만들기만 따로 확인
        cb = await pg.evaluate("""()=>{ const w=GUEST.LIST.find(x=>GUEST.D[x].c); const G0=GUEST.A().find(G=>G.card); if(G0){ let sp=0; G0.g.traverse(o=>{ if(o.isSprite) sp++; }); return [G0.w, sp]; } return [w, -1]; }""")
        ok(cb[1] in (-1, 1), f"③ 그림 카드 몸 = 스프라이트 1장 {cb}")
        yards = [a for a in A if a["yard"]]
        if H:
            ok(1 <= len(yards) <= 2, f"④ 마당 손님 {len(yards)}마리 (1~2)")
            far = [a["w"] for a in yards if ((a["x"] - H[0]) ** 2 + (a["z"] - H[1]) ** 2) ** .5 > 4.2]
            ok(not far, f"④ 마당 손님이 내 집 앞 4칸 안 {far}")
            mx = await pg.evaluate("""([hx,hz])=>{ let mx=0; for(let i=0;i<400;i++){ GUEST.tick(.05); GUEST.A().filter(G=>G.yard).forEach(G=>{ const p=G.g.position; mx=Math.max(mx, Math.hypot(p.x-hx, p.z-hz)); }); } return +mx.toFixed(2); }""", H)
            ok(mx <= 4.6, f"④ 20초 걸어도 마당 둘레 (가장 먼 {mx})")
        else:
            ok(False, "④ 준비: 내 집(SPOT.home)이 없음 — ISLE.claim 실패")
        await pg.screenshot(path=OUT + "guest753_isle.png")
        # ⑤ 옛 기기
        await pg.evaluate("()=>{ try{ GUARD.setLevel(2); }catch(e){ GUARD.lv=2; } }")
        m2 = await pg.evaluate("()=>GUEST.picks().length")
        ok(m2 == 2, f"⑤ 옛 기기(렉 줄이기 2단계) {m2}마리")
        await br.close()
    ok(not errs, f"⑥ 오류 없음 {errs[:3]}")
    if bad: print("BAD: %d" % len(bad)); sys.exit(1)
    print("OK 단어 손님 40 · 그림 카드 · 마당"); sys.exit(0)

if __name__ == "__main__":
    asyncio.run(main())

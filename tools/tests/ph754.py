"""(v754 P5) 파닉스 작은 것 — 사용자 시안 리뷰(12-11) 「ok」 받은 것
   ① M10 사이트 워드 ❤️: sight Stage(said · come …) 새 단어 카드의 단어에 외우는 글자만 분홍 + ❤️ (나머지 글자 그대로) · 다른 책 카드는 그대로
   ② M12 유치부 처음 틀리면 개구리(frog) + 한 줄 힌트 · 정답은 안 보여 줌 · 초등 책은 개구리 없음
   ③ P5-1 자료: u_e 판 「(유)」 cute cube use huge mule · 「(우)」 rule June tune dune tube · ie 판 die 없음 · cook/nurse 그림 문제 없음
   가짜 서버만 · 바깥 막음 · 쓰는 법: cd tools/tests && timeout 600 python3 ph754.py"""
import asyncio, sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from playwright.async_api import async_playwright

OPEN = """(o)=>{ Online.on=()=>false; const s=Study.load(); s.book=o.book; s.set=o.set; Study.save(); StudyUI.open(); const L=Study.lessons(o.set); const i=L.findIndex(x=>x.ws.some(w=>w.en===o.en)); StudyUI.start(Math.max(0,i), false); return i; }"""

async def main():
    bad = []; errs = []
    def ok(c, m):
        print(("OK  " if c else "BAD ") + m, flush=True)
        if not c: bad.append(m)
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9", "bypass": "127.0.0.1,localhost"})
        ctx = await br.new_context(viewport={"width": 820, "height": 1180}, has_touch=True, service_workers="block")
        pg = await ctx.new_page(); pg.on("pageerror", lambda e: errs.append(str(e)))
        await boot(pg); await pg.evaluate("(s)=>{ window.__solve=new Function('return ('+s+')')(); }", SOLVE)
        # ① 사이트 워드 카드
        await pg.evaluate(OPEN, {"book": "k", "set": "sight", "en": "said"}); await pg.wait_for_timeout(1200)
        found = None
        for _ in range(40):
            r = await pg.evaluate("()=>{ const q=StudyUI.qs[StudyUI.i]||{}; const h=[...document.querySelectorAll('#stLesson .wdW')].map(e=>e.innerHTML); return {t:q.t, en:q.w&&q.w.en, h}; }")
            hh = [x for x in r["h"] if 'class="hrt"' in x]
            if hh: found = (r["en"], hh[0]); break
            await pg.evaluate("()=>window.__solve(false)"); await pg.wait_for_timeout(350)
        ok(bool(found), f"① 사이트 워드 카드에 ❤️ 외우는 글자 {found}")
        hv = await pg.evaluate("()=>[swHeart('said'), swHeart('come'), swHeart('have'), swHeart('where'), swHeart('two'), swHeart('see')]")
        ok(hv == ['s<em class="hrt">ai</em>d', 'c<em class="hrt">o</em>me', 'hav<em class="hrt">e</em>', 'wh<em class="hrt">ere</em>', 't<em class="hrt">wo</em>', 'see'], f"① 외우는 글자 자리 {hv}")
        cs = await pg.evaluate("()=>{ const e=document.querySelector('#stLesson .wdW em.hrt'); if(!e) return null; const a=getComputedStyle(e,'::after'); return [getComputedStyle(e).color, a.content]; }")
        ok(cs is None or (cs[0] == "rgb(255, 63, 116)" and "❤" in (cs[1] or "")), f"① 분홍 · ❤️ {cs}")
        await pg.screenshot(path=OUT + "ph754_sight.png")
        # ② 유치부 처음 틀림 — 개구리 한 줄
        await pg.reload(); await settle(pg, 800); await pg.evaluate("(s)=>{ window.__solve=new Function('return ('+s+')')(); }", SOLVE)
        await pg.evaluate(OPEN, {"book": "k", "set": "short", "en": "cat"}); await pg.wait_for_timeout(1200)
        got = None
        for _ in range(60):
            q = await pg.evaluate("()=>{ const q=StudyUI.qs[StudyUI.i]||{}; return {t:q.t, n:(q.opts||[]).length, ok:StudyUI.try2Ok ? !!StudyUI.try2Ok(q) : false, t2:!!q.t2}; }")
            if q["t"] != "intro" and q["n"] >= 2 and not q["t2"]:
                await pg.evaluate("()=>{ const q=StudyUI.qs[StudyUI.i]; const r=q.ans!=null ? q.ans : (q.opts||[]).findIndex(o=>(o && (o.en||o))===q.w.en); const B=[...document.querySelectorAll('#stQ .stOpt')]; const k=B.findIndex((b,i)=>i!==r && !b.disabled); if(k>=0) B[k].click(); }"); await pg.wait_for_timeout(250)   # 틀린 보기 하나
                st0 = await pg.evaluate("()=>document.getElementById('stFoot').className")
                if not any(x in st0 for x in ("try", "good", "bad", "idk")):
                    await pg.evaluate("()=>{ const b=document.getElementById('stCheck'); if(b && !b.disabled) b.click(); }"); await pg.wait_for_timeout(500)
                got = await pg.evaluate("()=>{ const f=document.getElementById('stFoot'); return {cls:f.className, frog:!!f.querySelector('.frog'), txt:f.innerText.replace(/\\s+/g,' '), thK:document.getElementById('scStudy').classList.contains('thK')}; }")
                if "try" in got["cls"]: break
            await pg.evaluate("()=>window.__solve(false)"); await pg.wait_for_timeout(350)
        ok(bool(got) and "try" in got["cls"] and got["frog"] and "한 번 더" in got["txt"] and "정답" not in got["txt"], f"② 유치부 처음 틀림 = 개구리 + 한 줄 (정답 안 보임) {got}")
        await pg.screenshot(path=OUT + "ph754_try.png")
        # ④ M13 스티커북 — 단모음 World 1 🚩 를 끝까지(SOLVE · 준비) → 끝 화면 스티커 카드 → 📒 보기 → 1장
        await pg.reload(); await settle(pg, 800); await pg.evaluate("(s)=>{ window.__solve=new Function('return ('+s+')')(); }", SOLVE)
        fi = None
        for run in range(5):   # 🚩 판은 새 단어를 다 배워야 깸 → 몇 판 (준비)
            fi = await pg.evaluate("""()=>{ Online.on=()=>false; const s=Study.load(); s.book='k'; s.set='short'; s.seen=s.seen||{}; Study.lessons('short').filter(x=>x.wd===1).forEach(x=>x.ws.forEach(w=>{ s.seen[w.en]=1; })); Study.save();   /* 준비: World 1 단어는 다 만남 */ const L=Study.lessons('short'); const i=L.findIndex(x=>x.fin && x.wd===1); StudyUI.open(); StudyUI.start(i,false); return [i, L[i].n, STK.count()]; }""")
            for _ in range(500):
                if await pg.evaluate("()=>!!document.querySelector('#stDoneIn .vHero')"): break
                await pg.evaluate("()=>window.__solve(false)"); await pg.wait_for_timeout(110)
            if await pg.evaluate("(n)=>Study.lv('short', n)>0", fi[1]): break
            await pg.evaluate("()=>{ try{ StudyUI.close(); }catch(e){} }"); await pg.wait_for_timeout(300)
        await pg.wait_for_timeout(800)
        sk = await pg.evaluate("()=>{ const c=document.querySelector('#stDoneIn .stStk'); return c ? c.innerText.replace(/\\s+/g,' ') : null; }")
        ok(bool(sk) and "스티커북에 붙었어요" in sk, f"④ World 1 🚩 → 스티커 카드 {fi} {sk}")
        await pg.screenshot(path=OUT + "ph754_sticker.png")
        if sk:
            await pg.locator("#stDoneIn .stStk [data-stkbook]").click(); await pg.wait_for_timeout(500)
            bk = await pg.evaluate("()=>({got:document.querySelectorAll('#stkBook .stkC.got').length, all:document.querySelectorAll('#stkBook .stkC').length, hd:(document.querySelector('#stkBook .stkHd')||{}).innerText})")
            ok(bk["got"] == 1 and bk["all"] >= 40, f"④ 📒 스티커북 {bk}")
            await pg.screenshot(path=OUT + "ph754_book.png")
            await pg.evaluate("()=>document.querySelector('#stkBook [data-stkx]').click()")
        # ③ 자료
        d = await pg.evaluate("""()=>{ const L=Study.lessons('long').filter(x=>/u_e/.test(x.title||'')).map(x=>[x.title, x.ws.map(w=>w.en).join(' ')]);
            const ie=Study.lessons('vowel2').find(x=>x.ws.some(w=>w.en==='pie')); return {ue:L, ie:ie ? ie.ws.map(w=>w.en) : null}; }""")
        print("   u_e 판", d["ue"], flush=True)
        ok(any("(유)" in t and "mule" in w and "tube" not in w for t, w in d["ue"]) and any("(우)" in t and "tube" in w for t, w in d["ue"]), "③ u_e 유/우 나눔")
        ok(d["ie"] and "die" not in d["ie"], f"③ ie 판에 die 없음 {d['ie']}")
        await br.close()
    ok(not real_errs(errs), f"오류 없음 {real_errs(errs)[:3]}")
    if bad: print("BAD: %d" % len(bad)); sys.exit(1)
    print("OK 사이트 워드 ❤️ · 개구리 힌트 · 파닉스 자료"); sys.exit(0)

if __name__ == "__main__":
    asyncio.run(main())

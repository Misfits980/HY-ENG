"""(v754 P2 2-2 I) 성능 — 화면을 열고 닫기를 되풀이하면 setInterval · window/document 리스너 · Firebase 듣기(EventSource)가 쌓이는지

   무엇을 보나 (가짜 서버만 · 바깥은 죽은 프록시 · service worker 막음 · 진짜 서버에 안 감):
   아이 패드(820×1180) · 첫 화면에서 5초 기다린 뒤의 수 = 기준
   ① Daily 30 지도 열기(StudyUI.open) → Stage 하나 시작 → ✕ 그만두기(#stQuit 진짜 누르기) → 지도 「◀」 → 첫 화면 · 5번
   ② ⚙ 설정 열기 → 「다 했어요」(진짜 누르기) · 5번
   ③ 💬 채팅 단추가 보이면 열기 → 닫기 · 5번 (안 보이면 건너뜀)
   각 차례 뒤 살아 있는 setInterval 수 · 리스너 수 · EventSource 수를 기준과 견줌 (listen_count.py)
   버그가 있으면: 「BAD ① … 되풀이할수록 setInterval +N」 처럼 찍고 exit 1 · 고쳐지면(늘지 않거나 1~2개 안) 「OK …」 exit 0
   쓰는 법: cd tools/tests && timeout 600 python3 audit_i_timer_leak.py"""
import asyncio, sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from listen_count import COUNT_INIT, counts
from playwright.async_api import async_playwright

async def main():
    bad = []; errs = []; info = []
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9", "bypass": "127.0.0.1,localhost"})
        ctx = await br.new_context(viewport={"width": 820, "height": 1180}, has_touch=True, service_workers="block")
        await ctx.add_init_script(COUNT_INIT)
        pg = await ctx.new_page()
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
        await boot(pg); await pg.wait_for_timeout(5000)
        c0 = await counts(pg)
        print("기준(첫 화면 5초):", {k: c0[k] for k in ("iv", "es", "L")}, flush=True)
        def diff(a, b):
            return {k: b[k] - a[k] for k in ("iv", "es", "L")}
        def grow(c1, c2):
            return [k for k, v in diff(c1, c2).items() if v > 0]
        # ① Daily 30 Stage 시작 → 그만두기 × 5
        seq = []
        for i in range(5):
            await pg.evaluate("()=>{ try{ StudyUI.open(); }catch(e){} }"); await pg.wait_for_timeout(700)
            await pg.evaluate("()=>{ try{ StudyUI.start(0,false); }catch(e){} }"); await pg.wait_for_timeout(1200)
            q = await pg.locator("#stQuit").is_visible()
            if q: await pg.locator("#stQuit").click(); await pg.wait_for_timeout(700)
            await pg.evaluate("()=>{ try{ const b=document.getElementById('stBack'); if(b && b.offsetParent) b.click(); }catch(e){} }"); await pg.wait_for_timeout(500)
            await pg.evaluate("()=>{ try{ if(!document.getElementById('scStart').classList.contains('on')) show('scStart'); }catch(e){} }"); await pg.wait_for_timeout(400)   # 첫 화면으로 (지도 ◀ 가 안 보이면)
            seq.append(await counts(pg))
        d1 = [diff(c0, x) for x in seq]
        print("① Daily 30 시작·그만두기 5번 뒤 (기준과 차이):", d1, flush=True)
        # 처음 한 번은 화면이 처음 만들어지며 늘 수 있음 → 2번째와 5번째를 견줌
        g = diff(seq[1], seq[4])
        if g["iv"] > 1 or g["L"] > 2 or g["es"] > 0:
            top = {k: v for k, v in seq[4]["by"].items() if seq[1]["by"].get(k, 0) < v}
            bad.append("① Daily 30 Stage 시작·그만두기를 되풀이할수록 쌓임 (2번째 → 5번째: setInterval %+d · 리스너 %+d · 듣기 %+d) — 늘어난 것 %s" % (g["iv"], g["L"], g["es"], json.dumps(top, ensure_ascii=False)[:400]))
        # ② 설정 열고 닫기 × 5
        seq2 = []
        for i in range(5):
            await pg.evaluate("()=>{ try{ openSettings(); }catch(e){} }"); await pg.wait_for_timeout(400)
            if await pg.locator("#btnSetDone").is_visible(): await pg.locator("#btnSetDone").click(timeout=5000)
            await pg.wait_for_timeout(300); seq2.append(await counts(pg))
        g = diff(seq2[0], seq2[4])
        print("② 설정 열고 닫기: 1번째 → 5번째", g, flush=True)
        if g["iv"] > 1 or g["L"] > 2 or g["es"] > 0:
            bad.append("② ⚙ 설정을 열고 닫을수록 쌓임 %s" % g)
        # ③ 채팅
        has = await pg.evaluate("()=>{ const b=document.getElementById('hycBtn'); return !!(b && b.offsetParent); }")
        if has:
            seq3 = []
            for i in range(5):
                await pg.locator("#hycBtn").click(); await pg.wait_for_timeout(600)
                await pg.evaluate("()=>{ try{ const x=document.querySelector('#hyc [data-x], #hycX, #hyc .x'); if(x) x.click(); else HYCHAT.close && HYCHAT.close(); }catch(e){} }"); await pg.wait_for_timeout(400)
                seq3.append(await counts(pg))
            g = diff(seq3[0], seq3[4]); print("③ 채팅 열고 닫기: 1번째 → 5번째", g, flush=True)
            if g["iv"] > 1 or g["L"] > 2 or g["es"] > 0: bad.append("③ 💬 채팅을 열고 닫을수록 쌓임 %s" % g)
        else:
            info.append("③ 💬 단추가 안 보여 건너뜀 (로그인 안 한 기기)")
        cN = await counts(pg)
        info.append("끝: setInterval %d개 · 리스너 %d개 · 듣기 %d개 (기준 %d · %d · %d)" % (cN["iv"], cN["L"], cN["es"], c0["iv"], c0["L"], c0["es"]))
        info.append("살아 있는 setInterval: " + json.dumps(cN["by"], ensure_ascii=False)[:900])
        await br.close()
    for x in info: print("   " + x)
    print("errs", real_errs(errs)[:5])
    if bad:
        for b in bad: print("BAD " + b)
        sys.exit(1)
    print("OK 화면을 열고 닫기를 되풀이해도 setInterval · 리스너 · 듣기가 쌓이지 않음"); sys.exit(0)

if __name__ == "__main__":
    asyncio.run(main())

"""(v754 P2 2-2 J) 사파리 15.0~15.3 · 옛 크롬 — :has() 를 모르는 브라우저에서 해석 줄의 정답 뜻이 답하기 전에 보이는지

   무엇을 보나 (가짜 서버만 · 바깥은 죽은 프록시 · service worker 막음):
   옛 아이패드 화면(768×1024) · G5-6 Daily 30 Stage 1 을 시작 → 「📝 빈칸에 들어갈 단어는?」(sent) 문제가 나올 때까지 넘김(SOLVE · 준비)
   → 이 페이지의 CSS 에서 :has() · color-mix() 가 든 규칙을 모두 지움(그 브라우저가 못 읽고 버리는 것과 같음 · tools/tests/sf15.py 와 같은 방법)
   → 답하기 전, 해석 줄의 정답 뜻(u.koU.koH)과 「해석은 답한 뒤에 보여요」 줄(.stSentKo.koAll)이 보이는지(글자색이 투명이 아님)
   버그가 있으면: 「BAD :has 를 모르는 브라우저에서 답하기 전에 해석 속 정답 뜻 「…」이 보임」 · exit 1
   고쳐지면(규칙이 :has 없이 같은 일을 함) 「OK …」 · exit 0
   (이 컴퓨터에는 WebKit 이 없어 진짜 사파리 15 가 아니라 크롬에서 그 규칙만 빼서 봄)
   쓰는 법: cd tools/tests && timeout 600 python3 audit_j_has_answer_leak.py"""
import asyncio, sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from playwright.async_api import async_playwright

STRIP = """()=>{ let n=0; const walk=(L)=>{ for(let i=L.length-1;i>=0;i--){ const r=L[i]; if(r.cssRules && !r.selectorText){ try{ walk(r.cssRules); }catch(e){} continue; }
    const t=r.cssText||''; if(/:has\\(|color-mix\\(/.test(t)){ try{ (r.parentRule||r.parentStyleSheet).deleteRule(i); n++; }catch(e){} } } };
  for(const s of document.styleSheets){ try{ walk(s.cssRules); }catch(e){} } return n; }"""
LOOK = """()=>{ const L=document.getElementById('stLesson'); const vis=el=>{ if(!el) return null; const c=getComputedStyle(el).color; return !/rgba\\(\\s*0,\\s*0,\\s*0,\\s*0\\s*\\)|transparent/.test(c) ? c : ''; };
  const h=L && L.querySelector('u.koU.koH'), a=L && L.querySelector('.stSentKo.koAll'), f=document.getElementById('stFoot');
  return {t:(StudyUI.qs[StudyUI.i]||{}).t, foot:f ? f.className : '', koH:h ? {txt:h.textContent, vis:vis(h)} : null, koAll:a ? {txt:a.textContent.slice(0,40), vis:vis(a)} : null}; }"""

INJECT = """()=>{ const U=StudyUI; const ws=(U.les && U.les.ws || []).map(x=>typeof x==='string' ? WORD_BANK.find(y=>y.en===x) : x).filter(Boolean);
  for(const w of ws){ let st=null; try{ st=Study.sentOf(w); }catch(e){} if(!st || !st.ko || w.alt) continue; const others=ws.filter(x=>x!==w && x.en!==w.en).slice(0,3);
    const q={t:"sent", w, st, opts:[w].concat(others)}; U.qs.splice(U.i, 0, q); U.show(); if(document.querySelector('#stLesson u.koU.koH, #stLesson .stSentKo.koAll')) return w.en; U.qs.splice(U.i, 1); }
  return null; }"""

async def main():
    bad = []; errs = []; info = []
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9", "bypass": "127.0.0.1,localhost"})
        ctx = await br.new_context(viewport={"width": 768, "height": 1024}, has_touch=True, service_workers="block")
        pg = await ctx.new_page()
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
        await boot(pg)
        await pg.evaluate("(s)=>{ window.__solve=new Function('return ('+s+')')(); }", SOLVE)
        found = {}
        for st in ("g56", "mid"):
            await pg.evaluate("(st)=>{ Online.on=()=>false; const s=Study.load(); s.book=Object.keys(Study.BOOKS).find(b=>Study.BOOKS[b].sets.indexOf(st)>=0); s.set=st; Study.save(); StudyUI.open(); StudyUI.start(0,false); }", st)
            await pg.wait_for_timeout(1200)
            # 준비: 이 Stage 단어로 「📝 빈칸에 들어갈 단어는?」 문제 하나를 지금 자리에 끼움 (★2 이상 · 복습에서 나오는 것과 같은 모양 · 그리기는 게임 코드 StudyUI.show)
            w = await pg.evaluate(INJECT)
            lk = await pg.evaluate(LOOK)
            if w and lk["t"] == "sent" and (lk["koH"] or lk["koAll"]) and not any(x in lk["foot"] for x in ("good", "bad", "idk")):
                if (lk["koH"] and lk["koH"]["vis"]) or (lk["koAll"] and lk["koAll"]["vis"]):
                    print("시험 준비 실패 — 규칙을 지우기 전부터 정답 뜻이 보임 %s" % lk); await br.close(); sys.exit(2)
                found[st] = lk
            if st in found:
                n = await pg.evaluate(STRIP)
                lk = await pg.evaluate(LOOK)
                info.append("%s: :has/color-mix 규칙 %d개 지움 · 답하기 전 %s" % (st, n, lk))
                if lk["koH"] and lk["koH"]["vis"]:
                    bad.append("%s 「%s」 문제 — :has 를 모르는 브라우저에서 답하기 전에 해석 속 정답 뜻 「%s」가 보임 (색 %s)" % (st, lk["t"], lk["koH"]["txt"], lk["koH"]["vis"]))
                if lk["koAll"] and lk["koAll"]["vis"]:
                    bad.append("%s — 답하기 전에 해석 줄 전체(정답 뜻이 든 「%s…」)가 보임 (색 %s)" % (st, lk["koAll"]["txt"], lk["koAll"]["vis"]))
                await pg.reload(); await settle(pg, 800)
                await pg.evaluate("(s)=>{ window.__solve=new Function('return ('+s+')')(); }", SOLVE)
                break
        if not found:
            print("시험 준비 실패 — 정답 뜻을 가리는 해석 줄 문제를 못 찾음"); await br.close(); sys.exit(2)
        await br.close()
    for x in info: print("   " + x)
    print("errs", real_errs(errs)[:5])
    if bad:
        for b in bad: print("BAD " + b)
        sys.exit(1)
    print("OK :has 를 모르는 브라우저에서도 답하기 전에는 해석 속 정답 뜻이 가려짐"); sys.exit(0)

if __name__ == "__main__":
    asyncio.run(main())

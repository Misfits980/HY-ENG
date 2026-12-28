# v771 문법 문제 규칙 — 사람은 This is · 움직임말은 「여러 개」 문제 X · 맞는 복수 모양이 틀린 보기로 나오지 않게 · 반대말은 같은 종류끼리
import asyncio, sys, os, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
bad = []
def ok(c, m):
    print(("OK  " if c else "BAD ") + m)
    if not c: bad.append(m)
GET = """async (s)=>{ const out={}; const L=Study.load(); L.book=Study.bookOf(s); L.set=s; Study.save();
  Study.lessons(s).forEach((x,i)=>{ if(x.fin) return; for(let k=0;k<5;k++) (Study._bt(s,i,3)||[]).forEach(q=>{ let a='';
    if(q.t==='gram') a=q.st.pre+'['+q.ans+']'+q.st.post+'|'+(q.opts||[]).join(','); else if(q.t==='rel') a=q.ans+'|'+(q.opts||[]).join(','); else if(q.t==='find') a=q.toks.map(t=>t.t).join(' ')+'|'+q.fix; else return;
    out[q.t+'|'+q.w.en+'|'+q.w.ko+'|'+a]=1; }); }); return Object.keys(out); }"""
PEOPLE = "boy|girl|man|woman|teacher|doctor|nurse|cook|king|queen|baby|uncle|aunt|nephew|niece|friend|student|pilot|dentist|athlete|cashier"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={"width": 820, "height": 1180}); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await boot(pg); await pg.evaluate("async ()=>{ await Promise.all([loadEasy(), loadTalk(), loadBex(), loadRd(), DexData.load(1), DexData.load(2), DexData.load(3)]); }"); await pg.wait_for_timeout(1200)
        for s in ("basic", "basic2", "elem", "elem2"):
            r = await pg.evaluate(GET, s); G = [x.split("|") for x in r if x.startswith("gram|")]; R = [x.split("|") for x in r if x.startswith("rel|")]
            ok(len(r) > 60, f"{s}: 문법·반대말·틀린 곳 문제 {len(r)}개")
            it = [x[3] for x in G if re.search(r"\bIt \[?(is|are|am)\]? an? (" + PEOPLE + r")\b", x[3])]
            ok(not it, f"{s}: 사람에게 It is 를 쓰지 않음 {it[:3]}")
            v = [x for x in G if re.fullmatch(r"[^,;/]*다", x[2]) and not re.search(r"(바다|판다|소다|캐나다|베란다)$", x[2]) and re.search(r"\b(two|three|four|five|many) +\[", x[3])]
            ok(not v, f"{s}: 움직임말을 여러 개로 세지 않음 {v[:3]}")
            two = [x for x in G if x[1] in ("volcano", "mango", "mosquito", "scarf") and ({x[1] + "s", x[1] + "es"} <= set(x[4].split(",")))]
            ok(not two, f"{s}: 맞는 복수 모양이 둘 나오지 않음 {two[:3]}")
            rl = [x for x in R if (x[1], x[3]) in (("copy", "original"), ("reply", "question"))]
            ok(not rl, f"{s}: 베껴 쓰다 ↔ 원본 같은 짝 없음 {rl[:3]}")
        ok(not errs, f"페이지 오류 {errs[:2]}"); await b.close()
    print("=> 모두 통과" if not bad else f"=> 실패 {len(bad)}"); sys.exit(1 if bad else 0)
asyncio.run(main())

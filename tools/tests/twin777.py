#!/usr/bin/env python3
"""(v777) 👯 명단에 같은 아이가 두 번 안 생김 — 새 줄을 올린 직후, 그 전에 물어본 옛 명단이 늦게 와도
   ① 옛 명단이 와도 내 줄 번호가 그대로 · 새 줄 안 만듦  ② 10분이 지난 줄은 예전처럼(선생님이 지웠으면 다시 찾음)"""
import asyncio
from harness import *
from playwright.async_api import async_playwright
BAD=[]
def ok(c,m): print(("OK  " if c else "BAD ")+m,flush=True); (None if c else BAD.append(m))
async def main():
    async with async_playwright() as p:
        br=await p.chromium.launch(); ctx=await br.new_context(viewport={"width":820,"height":1180},has_touch=True); await ctx.add_init_script("window.HY_FB_LOCAL=true;"); pg=await ctx.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)[:200])); await pg.route("**/*",route); await pg.goto(ORIGIN+"index.html"); await pg.wait_for_function("()=>typeof Kid!=='undefined' && typeof HyBoss!=='undefined' && document.readyState==='complete'"); await pg.wait_for_timeout(1200)
        r=await pg.evaluate("""async()=>{ localStorage.setItem('hyeng_nick','몽글'); localStorage.removeItem('hyeng_me'); await FB.set('/hy/roster',{t:{a:{n:'가'}},k:{k1:{n:'토토',t:'a'},k2:{n:'별사탕',t:'a'}}}); await HyBoss.refresh(true); const old=JSON.parse(JSON.stringify(HyBoss.R));
          const sets=[]; const s0=FB.set; FB.set=function(p,v){ if(/roster\\/k\\//.test(p) && v) sets.push(p); return s0.apply(this,arguments); };
          const a=Kid.dev(); const id1=a&&a.id; HyBoss.R=JSON.parse(JSON.stringify(old)); const b=Kid.dev(), c=Kid.dev(); await HyBoss.refresh(true); const d=Kid.dev(); const n1=sets.length;
          const me=JSON.parse(localStorage.getItem('hyeng_me')); me.at-=700000; localStorage.setItem('hyeng_me',JSON.stringify(me)); HyBoss.R=JSON.parse(JSON.stringify(old)); const e=Kid.dev(); FB.set=s0; return {id1, b:b.id, c:c.id, d:d.id, n1, e:e.id, n2:sets.length, nm:b.n}; }""")
        ok(r["n1"]==1 and r["id1"]==r["b"]==r["c"]==r["d"] and r["nm"]=="몽글", f"① 옛 명단이 늦게 와도 줄 하나 {r}")
        ok(r["n2"]==2 and r["e"]!=r["id1"], f"② 10분 지난 줄이 명단에 없으면 다시 찾음 {r['n2']}")
        ok(not errs, f"오류 없음 {errs[:2]}"); await br.close()
asyncio.run(main()); print("결과:", "모두 통과" if not BAD else f"BAD {len(BAD)}"); raise SystemExit(1 if BAD else 0)
